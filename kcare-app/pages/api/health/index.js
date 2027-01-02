// 밴드 건강 기록 보기 · 연결 끊기 (2026-12-22 · docs/HEALTH-CONNECT.md 4장)
//   GET     그 가구의 연결 상태 · 지난 30일 · 최근 48시간 — 어르신 · 보호자 · 관제 · 담당 컨시어지
//           { ready, elders: [{ elderId, name, link, days, hours }], askedAt } · 표를 아직 안 만들었으면 ready: false (화면은 예전 그대로)
//   DELETE  { elderId } 연결을 끊고 받은 기록을 모두 지운다 (동의 철회) — 그 어르신 본인 · 보호자 · 관제
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import { authConfigured } from "../../../lib/auth-server";
import { dbConfigured, dbErrorCode } from "../../../lib/db";
import { householdOf } from "../../../lib/families";
import { activityLine, memberStillValid } from "../../../lib/members";
import { eraseHealth, householdHealth } from "../../../lib/health-server";
import { askedOf } from "../../../lib/health-center";
import { sameSiteJson } from "../../../lib/http";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET" && req.method !== "DELETE") {
    res.setHeader("Allow", "GET, DELETE");
    return res.status(405).json({ error: "method-not-allowed" });
  }
  if (!authConfigured()) return res.status(401).json({ error: "login-required" });
  const user = (await getServerSession(req, res, authOptions))?.user;
  if (!user?.household) return res.status(401).json({ error: "login-required" });
  if (!dbConfigured()) return res.status(200).json({ ready: false, elders: [] });
  try {
    const still = await memberStillValid(user);
    if (!still.ok) return res.status(401).json({ error: still.reason });
    const at = await householdOf(req, user);
    if (at.error) return res.status(at.status).json({ error: at.error });

    if (req.method === "GET") {
      const elders = await householdHealth(at.household);
      // 관제가 보낸 연결 요청 — 아직 연결하지 않은 그 어르신에게만 (홈의 '밴드 연결 안내' · 2026-12-29)
      const askedAt = user.role === "elder" && !elders.some((e) => e.elderId === user.id) ? await askedOf(at.household, String(user.id)) : null;
      return res.status(200).json({ ready: true, elders, askedAt });
    }

    if (!sameSiteJson(req)) return res.status(415).json({ error: "json-only" });
    const elderId = String(req.body?.elderId || "");
    if (!elderId) return res.status(400).json({ error: "invalid-request" });
    const may = user.role === "guardian" || user.role === "ops" || (user.role === "elder" && elderId === user.id);
    if (!may) return res.status(403).json({ error: "not-allowed" });
    const n = await eraseHealth(elderId, at.household);
    if (n) await activityLine(at.household, user.id, user.role, "healthUnlink", "밴드 연결을 끊고 받은 건강 기록을 지웠습니다");
    return res.status(200).json({ ok: true, removed: n > 0 });
  } catch (e) {
    const code = dbErrorCode(e);
    if (code === "schema-missing" && req.method === "GET") return res.status(200).json({ ready: false, elders: [] });
    console.error("[health]", code);
    return res.status(code === "schema-missing" ? 503 : 502).json({ error: code });
  }
}
