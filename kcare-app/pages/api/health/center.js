// 관제 › 밴드 연결 (2026-12-29) — 관제만.
//   GET                                      { ready, elders: [{ elderId, name, household, family, link, askedAt, check }] } 건강 숫자는 싣지 않는다
//   GET ?view=vitals                         { ready, total, elders: [{ …, link, days, hr, o2 }] } 관제 › 생체정보 — 연결한 어르신의 최근 값 (2026-12-31)
//   POST { action: "ask", elderId }          어르신 앱 홈에 '밴드 연결' 안내를 띄운다. 연결 · 동의 · 권한은 어르신이 자기 휴대폰에서 한다
//   POST { action: "check", elderId, result }  밴드 화면과 견준 결과 (같음 · 다름 · 기록 없음)
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import { authConfigured } from "../../../lib/auth-server";
import { dbConfigured, dbErrorCode } from "../../../lib/db";
import { cleanCheck } from "../../../lib/health";
import { bandList, bandVitals, elderFor, hasLink, noteAsk, noteCheck } from "../../../lib/health-center";
import { memberStillValid } from "../../../lib/members";
import { makeLimiter, sameSiteJson } from "../../../lib/http";

const writes = makeLimiter({ windowMs: 10 * 60e3, max: 120 });

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method-not-allowed" });
  }
  if (!authConfigured()) return res.status(401).json({ error: "login-required" });
  const user = (await getServerSession(req, res, authOptions))?.user;
  if (!user?.household) return res.status(401).json({ error: "login-required" });
  if (user.role !== "ops") return res.status(403).json({ error: "ops-only" });
  if (!dbConfigured()) return res.status(200).json({ ready: false, elders: [] });
  try {
    const still = await memberStillValid(user);
    if (!still.ok) return res.status(401).json({ error: still.reason });
    if (req.method === "GET") return res.status(200).json({ ready: true, ...(req.query.view === "vitals" ? await bandVitals(user) : { elders: await bandList(user) }) });

    if (!sameSiteJson(req)) return res.status(415).json({ error: "json-only" });
    const { action, elderId, result } = req.body || {};
    if (typeof elderId !== "string" || !elderId || !["ask", "check"].includes(action)) return res.status(400).json({ error: "invalid-request" });
    const clean = action === "check" ? cleanCheck(result) : null;
    if (action === "check" && !clean) return res.status(400).json({ error: "invalid-check" });
    if (writes(String(user.id))) return res.status(429).json({ error: "too-many" });
    // 다른 센터 · 정지된 계정 · 어르신이 아닌 계정은 여기서 없는 사람이다
    const e = await elderFor(user, elderId);
    if (!e) return res.status(404).json({ error: "elder-not-found" });
    const linked = await hasLink(e);
    if (action === "ask" && linked) return res.status(409).json({ error: "already-linked" });
    if (action === "check" && !linked) return res.status(409).json({ error: "not-linked" });
    if (action === "ask") await noteAsk(user, e);
    else await noteCheck(user, e, clean);
    return res.status(201).json({ ok: true });
  } catch (e) {
    const code = dbErrorCode(e);
    if (code === "schema-missing" && req.method === "GET") return res.status(200).json({ ready: false, elders: [] });
    console.error("[health/center]", code);
    return res.status(code === "schema-missing" ? 503 : 502).json({ error: code });
  }
}
