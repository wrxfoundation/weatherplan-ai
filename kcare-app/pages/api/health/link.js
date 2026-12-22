// 밴드 연결 (2026-12-22) — K-CARE 안드로이드 앱이 부른다. 로그인 쿠키를 쓰지 않는다 (앱 코드는 웹 로그인을 볼 수 없다).
//   POST { code }                                → { name }   누구 가족에 연결되는지 — 앱이 먼저 묻는다
//   POST { code, confirm: true, device, app }    → { token }  기기 토큰 — 이 어르신의 요약을 '올리기만' 할 수 있다
// 먼저 묻는 이유: 다른 사람이 만든 코드가 담긴 주소를 눌러도, 모르는 이름이 뜨면 멈출 수 있어야 한다.
import { dbConfigured, dbErrorCode } from "../../../lib/db";
import { activityLine } from "../../../lib/members";
import { CODE_RE, peekCode, redeemCode } from "../../../lib/health-server";
import { clientIp, makeLimiter, sameSiteJson } from "../../../lib/http";

const tries = makeLimiter({ windowMs: 10 * 60e3, max: 20 });
const short = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n) : ""); // eslint-disable-line no-control-regex

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method-not-allowed" });
  }
  if (!sameSiteJson(req)) return res.status(415).json({ error: "json-only" });
  if (!dbConfigured()) return res.status(503).json({ error: "db-not-configured" });
  if (tries(clientIp(req))) return res.status(429).json({ error: "too-many" });
  const code = String(req.body?.code || "");
  if (!CODE_RE.test(code)) return res.status(400).json({ error: "bad-code" });
  try {
    if (req.body.confirm !== true) {
      const c = await peekCode(code);
      return c ? res.status(200).json({ name: c.elder_name || "어르신" }) : res.status(404).json({ error: "code-expired" });
    }
    const made = await redeemCode(code, { device: short(req.body.device, 60), appVersion: short(req.body.app, 20) });
    if (!made) return res.status(404).json({ error: "code-expired" });
    await activityLine(made.link.household_id, made.link.elder_id, "elder", "healthLink", `밴드 연결 — 건강정보 동의(${made.link.consent}) · ${made.link.device || "휴대폰"}`);
    return res.status(201).json({ token: made.token });
  } catch (e) {
    const c = dbErrorCode(e);
    console.error("[health/link]", c);
    return res.status(c === "schema-missing" ? 503 : 502).json({ error: c });
  }
}
