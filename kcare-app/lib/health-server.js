// 밴드 건강 기록 — 서버 쪽 (supabase/health.sql). API 라우트에서만 쓴다.
// 토큰 · 코드는 해시로만 둔다. 로그에는 오류 코드만 남긴다 (건강 값 · 이름을 적지 않는다).
import crypto from "crypto";
import { db, dbErrorCode, ensureHousehold } from "./db";
import { HOURLY_KEEP_DAYS } from "./health";

const sha = (s) => crypto.createHash("sha256").update(String(s)).digest("hex");
const run = async (q) => {
  const { data, error, status } = await q;
  if (error) throw Object.assign(error, { status });
  return data;
};
export const CODE_MINUTES = 10;
// 헷갈리는 글자(0 O 1 I)를 뺀 32자 — 12자리(60비트)
const ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from(crypto.randomBytes(12), (b) => ABC[b % 32]).join("");
export const CODE_RE = /^[A-HJ-NP-Z2-9]{12}$/;
export const TOKEN_RE = /^kh_[A-Za-z0-9_-]{43}$/;

// 연결 코드 — 동의한 그 어르신 · 그 가구에만 묶인다
export async function issueCode({ household, elderId, elderName, consent }) {
  const now = Date.now();
  await run(db().from("health_codes").delete().or(`elder_id.eq."${elderId.replace(/["\\]/g, "")}",expires_at.lt.${new Date(now).toISOString()}`));
  const code = newCode();
  const row = { code_hash: sha(code), household_id: household, elder_id: elderId, elder_name: elderName || null, consent, consent_at: new Date(now).toISOString(), expires_at: new Date(now + CODE_MINUTES * 60e3).toISOString() };
  try {
    await run(db().from("health_codes").insert(row));
  } catch (e) {
    if (String(e.code) !== "23503") throw e; // 가구 행이 없다 — 만들고 한 번 더
    await ensureHousehold(household);
    await run(db().from("health_codes").insert(row));
  }
  return code;
}

// 코드가 누구 것인지 — 앱이 '○○ 님 가족에 연결할까요?'를 묻기 전에 본다 (쓰지 않는다)
export const peekCode = (code) =>
  run(db().from("health_codes").select("elder_name, household_id, elder_id").eq("code_hash", sha(code)).is("used_at", null).gt("expires_at", new Date().toISOString()).maybeSingle());

// 코드를 쓰고 기기 토큰을 준다. 같은 코드로 두 번은 안 된다 (used_at 이 비어 있는 줄만 바꾼다)
export async function redeemCode(code, { device, appVersion }) {
  const now = new Date().toISOString();
  const [c] = await run(db().from("health_codes").update({ used_at: now }).eq("code_hash", sha(code)).is("used_at", null).gt("expires_at", now).select("*"));
  if (!c) return null;
  const token = `kh_${crypto.randomBytes(32).toString("base64url")}`;
  const row = {
    id: `hl_${crypto.randomBytes(12).toString("base64url")}`, household_id: c.household_id, elder_id: c.elder_id, elder_name: c.elder_name, token_hash: sha(token),
    device: device || null, app_version: appVersion || null, sources: [], status: "ok", consent: c.consent, consent_at: c.consent_at, linked_at: now, last_seen_at: null, last_data_at: null,
  };
  await run(db().from("health_links").upsert(row, { onConflict: "elder_id" })); // 폰을 바꿔 다시 연결 — 앞 폰의 토큰은 이때 끝난다
  return { token, link: row };
}

export const linkByToken = (token) => run(db().from("health_links").select("id, household_id, elder_id").eq("token_hash", sha(token)).maybeSingle());

// 연결한 뒤 계정이 지워졌거나 · 정지됐거나 · 다른 가족으로 옮겨졌으면 받지 않는다
export async function linkStillAllowed(link) {
  const a = await run(db().from("accounts").select("role, status, household_id").eq("id", link.elder_id).maybeSingle());
  if (!a || (a.role && a.role !== "elder")) return "gone";
  if (a.status && a.status !== "active") return "paused";
  return !a.household_id || a.household_id === link.household_id ? "ok" : "gone";
}

export async function saveIngest(link, c) {
  const now = new Date().toISOString();
  const base = { household_id: link.household_id, elder_id: link.elder_id, updated_at: now };
  // 걸음과 수면(심박과 산소포화도)을 따로 올린다 — 한쪽 권한만 꺼졌을 때 다른 칸을 빈 값으로 덮지 않게
  const put = (table, rows, key) => (rows.length ? run(db().from(table).upsert(rows.map((r) => ({ ...base, ...r })), { onConflict: `elder_id,household_id,${key}` })) : null);
  await put("health_daily", c.steps, "day");
  await put("health_daily", c.sleep, "day");
  await put("health_hourly", c.heart, "hour");
  await put("health_hourly", c.oxygen, "hour");
  const patch = { last_seen_at: now, status: c.status };
  if (c.sources.length) patch.sources = c.sources;
  if (c.lastDataAt) patch.last_data_at = c.lastDataAt;
  if (c.appVersion) patch.app_version = c.appVersion;
  await run(db().from("health_links").update(patch).eq("id", link.id));
  await sweepHourly();
}

// 시간별 기록은 90일만 둔다 (동의 안내 · 처리방침의 약속). 올린 어르신 것만이 아니라 모두를 훑는다 —
// 앱을 지우거나 폰을 바꿔 다시는 올리지 않는 어르신의 기록도 남지 않게. 올릴 때 · 화면이 읽을 때마다 부른다
async function sweepHourly() {
  try {
    await run(db().from("health_hourly").delete().lt("hour", new Date(Date.now() - HOURLY_KEEP_DAYS * 86400e3).toISOString()));
  } catch (e) {
    console.error("[health] 오래된 기록 정리 실패", dbErrorCode(e)); // 다음 요청 때 다시 지운다
  }
}

// 한 가구의 요약 — 어르신마다 연결 상태 · 지난 30일 · 최근 48시간
export async function householdHealth(household) {
  const links = await run(db().from("health_links").select("elder_id, elder_name, device, sources, status, linked_at, last_seen_at, last_data_at").eq("household_id", household).order("linked_at"));
  await sweepHourly();
  if (!links.length) return [];
  const from = new Date(Date.now() - 31 * 86400e3).toISOString().slice(0, 10);
  const [days, hours] = await Promise.all([
    run(db().from("health_daily").select("elder_id, day, steps, sleep_start, sleep_end, sleep_min, deep_min, light_min, rem_min, awake_min").eq("household_id", household).gte("day", from).order("day")),
    run(db().from("health_hourly").select("elder_id, hour, hr_min, hr_avg, hr_max, hr_n, o2_min, o2_avg").eq("household_id", household).gte("hour", new Date(Date.now() - 48 * 3600e3).toISOString()).order("hour")),
  ]);
  const mine = (rows, id) => rows.filter((r) => r.elder_id === id).map(({ elder_id: _e, ...r }) => r); // eslint-disable-line no-unused-vars
  return links.map((l) => ({
    elderId: l.elder_id, name: l.elder_name,
    link: { device: l.device, sources: l.sources || [], status: l.status, linkedAt: l.linked_at, lastSeenAt: l.last_seen_at, lastDataAt: l.last_data_at },
    days: mine(days, l.elder_id), hours: mine(hours, l.elder_id),
  }));
}

// 동의 철회(연결 끊기) · 탈퇴 · 계정 삭제 · 가족 옮김 — 그 어르신의 연결과 기록을 모두 지운다
export async function eraseHealth(elderId, household = null) {
  let gone = 0;
  for (const t of ["health_links", "health_codes", "health_hourly", "health_daily"]) {
    let q = db().from(t).delete().eq("elder_id", elderId);
    if (household) q = q.eq("household_id", household);
    const rows = await run(q.select("elder_id"));
    if (t === "health_links") gone = rows.length;
  }
  return gone;
}
// 계정을 다루는 곳에서 — 표를 아직 안 만든 배포에서는 지울 것도 없다
export async function eraseHealthIfAny(elderId) {
  try {
    return await eraseHealth(elderId);
  } catch (e) {
    if (dbErrorCode(e) === "schema-missing") return 0;
    throw e;
  }
}
