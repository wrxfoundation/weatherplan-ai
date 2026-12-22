// 밴드 연결 코드 (2026-12-22) — 어르신이 웹에서 동의하고 받는 1회용 코드(10분). 웹이 이 코드를 주소에 실어 앱의 연결 화면을 연다.
//   POST { agree: 동의한 안내문 판 } → { code, minutes }
// 어르신 본인 로그인에서만 준다 — 민감정보 동의는 본인이 한다 (보호자 대리 동의는 회사 · 법률 검토 전이라 두지 않았다).
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import { authConfigured } from "../../../lib/auth-server";
import { dbConfigured, dbErrorCode } from "../../../lib/db";
import { memberStillValid } from "../../../lib/members";
import { HEALTH_CONSENT } from "../../../lib/health";
import { CODE_MINUTES, issueCode } from "../../../lib/health-server";
import { makeLimiter, sameSiteJson } from "../../../lib/http";

const tries = makeLimiter({ windowMs: 10 * 60e3, max: 10 });

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method-not-allowed" });
  }
  if (!sameSiteJson(req)) return res.status(415).json({ error: "json-only" });
  if (!authConfigured()) return res.status(401).json({ error: "login-required" });
  const user = (await getServerSession(req, res, authOptions))?.user;
  if (!user?.household) return res.status(401).json({ error: "login-required" });
  if (user.role !== "elder") return res.status(403).json({ error: "elder-only" });
  if (!dbConfigured()) return res.status(503).json({ error: "db-not-configured" });
  if (req.body?.agree !== HEALTH_CONSENT.version) return res.status(400).json({ error: "consent-required" });
  if (tries(String(user.id))) return res.status(429).json({ error: "too-many" });
  try {
    const still = await memberStillValid(user);
    if (!still.ok) return res.status(401).json({ error: still.reason });
    const code = await issueCode({ household: user.household, elderId: String(user.id), elderName: user.name, consent: HEALTH_CONSENT.version });
    return res.status(201).json({ code, minutes: CODE_MINUTES });
  } catch (e) {
    const code = dbErrorCode(e);
    console.error("[health/code]", code);
    return res.status(code === "schema-missing" ? 503 : 502).json({ error: code });
  }
}
