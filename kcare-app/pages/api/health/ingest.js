// 밴드 요약 올리기 (2026-12-22) — K-CARE 안드로이드 앱이 1시간마다 부른다. 기기 토큰(Authorization: Bearer kh_…)으로만.
//   POST { status, sources, lastDataAt, appVersion, days: [...], hours: [...] } → { ok }
//   401 link-ended  연결이 끊겼다 (어르신 · 보호자 · 관제가 끊음 · 탈퇴 · 가족 옮김) — 앱은 토큰을 지우고 멈춘다
// 토큰으로는 읽을 수 없다. 말이 안 되는 값은 lib/health.js cleanIngest 가 그 칸만 버린다.
import { dbConfigured, dbErrorCode } from "../../../lib/db";
import { cleanIngest } from "../../../lib/health";
import { TOKEN_RE, eraseHealth, linkByToken, linkStillAllowed, saveIngest } from "../../../lib/health-server";
import { clientIp, makeLimiter, sameSiteJson } from "../../../lib/http";

export const config = { api: { bodyParser: { sizeLimit: "200kb" } } };
const perLink = makeLimiter({ windowMs: 60 * 60e3, max: 30 });
const perIp = makeLimiter({ windowMs: 10 * 60e3, max: 300 });

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method-not-allowed" });
  }
  if (!sameSiteJson(req)) return res.status(415).json({ error: "json-only" });
  if (!dbConfigured()) return res.status(503).json({ error: "db-not-configured" });
  if (perIp(clientIp(req))) return res.status(429).json({ error: "too-many" });
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!TOKEN_RE.test(token)) return res.status(401).json({ error: "link-ended" });
  try {
    const link = await linkByToken(token);
    if (!link) return res.status(401).json({ error: "link-ended" });
    if (perLink(link.id)) return res.status(429).json({ error: "too-many" });
    const allowed = await linkStillAllowed(link);
    if (allowed === "gone") {
      await eraseHealth(link.elder_id, link.household_id);
      return res.status(401).json({ error: "link-ended" });
    }
    if (allowed === "paused") return res.status(403).json({ error: "account-paused" }); // 정지가 풀리면 다시 받는다
    await saveIngest(link, cleanIngest(req.body));
    return res.status(200).json({ ok: true });
  } catch (e) {
    const code = dbErrorCode(e);
    console.error("[health/ingest]", code);
    return res.status(code === "schema-missing" ? 503 : 502).json({ error: code });
  }
}
