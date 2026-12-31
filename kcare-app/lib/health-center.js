// 관제 › 밴드 연결 — 서버 쪽 (2026-12-29). API 라우트에서만 쓴다.
// 센터의 어르신 모두가 어디까지 연결됐는지 모은다. 새 표는 없다 — 연결 요청 · 값 확인은 활동 기록(activity)에 한 줄로 남기고 거기서 읽는다.
// 연결 목록(bandList)에는 건강 숫자를 싣지 않는다: 연결 상태와 받은 시각만, 값 확인에는 '같음 · 다름 · 기록 없음'만 남긴다.
// 숫자는 '생체정보' 메뉴를 열었을 때만 bandVitals 로 읽는다 (2026-12-31).
import { CENTERS, centerOfHousehold, familyTitle } from "./centers";
import { db, ensureHousehold } from "./db";
import { familyNames } from "./families";
import { ASK_DAYS, checkText, cleanCheck, vitals24 } from "./health";

const run = async (q) => {
  const { data, error, status } = await q;
  if (error) throw Object.assign(error, { status });
  return data || [];
};
const askFrom = () => new Date(Date.now() - ASK_DAYS * 86400e3).toISOString();

// 관제가 돌보는 어르신 — 센터 관제는 그 센터의 모든 가족, 테스트 가구의 관제는 그 가구만. 사용 중인 계정만 (승인 대기 · 정지 제외)
async function eldersOf(user) {
  const center = CENTERS[user.center] || null;
  let q = db().from("accounts").select("id, name, status, household_id, center_id, created_at").eq("role", "elder").order("created_at", { ascending: true }).limit(1000);
  q = center ? q.eq("center_id", center.id).not("password_hash", "is", null) : q.eq("household_id", user.household);
  const [rows, names] = await Promise.all([run(q), center ? familyNames(center.id) : []]);
  const title = new Map(names.map((f) => [f.id, f.title]));
  return rows
    .filter((a) => !a.status || a.status === "active")
    .map((a) => {
      const household = center ? (centerOfHousehold(a.household_id)?.id === center.id ? a.household_id : center.household) : user.household;
      return { elderId: a.id, name: String(a.name || "").trim() || "어르신", household, family: title.get(household) || familyTitle({ elderName: a.name }) };
    });
}
export const elderFor = async (user, elderId) => (await eldersOf(user)).find((e) => e.elderId === elderId) || null;

export async function bandList(user) {
  const elders = await eldersOf(user);
  if (!elders.length) {
    await run(db().from("health_links").select("id").limit(1)); // 표가 있는지 — 어르신이 없어도 '준비 전'과 구분한다
    return [];
  }
  const homes = [...new Set(elders.map((e) => e.household))];
  const [links, notes] = await Promise.all([
    run(db().from("health_links").select("elder_id, household_id, device, app_version, sources, status, linked_at, last_seen_at, last_data_at").in("household_id", homes)),
    run(db().from("activity").select("household_id, account_id, type, created_at, elder:payload->>elderId, result:payload->result").in("household_id", homes).in("type", ["healthAsk", "healthCheck"]).order("id", { ascending: false }).limit(1000)),
  ]);
  const from = Date.parse(askFrom());
  return elders.map((e) => {
    const l = links.find((x) => x.elder_id === e.elderId && x.household_id === e.household);
    const mine = notes.filter((n) => n.elder === e.elderId && n.household_id === e.household);
    const ask = mine.find((n) => n.type === "healthAsk" && Date.parse(n.created_at) > from);
    // 다시 연결하면(폰 교체) 앞 연결의 확인은 치지 않는다
    const check = l && mine.find((n) => n.type === "healthCheck" && Date.parse(n.created_at) >= Date.parse(l.linked_at));
    const result = check && cleanCheck(check.result);
    return {
      ...e,
      link: l ? { device: l.device, appVersion: l.app_version, sources: l.sources || [], status: l.status, linkedAt: l.linked_at, lastSeenAt: l.last_seen_at, lastDataAt: l.last_data_at } : null,
      askedAt: ask?.created_at || null,
      check: result ? { at: check.created_at, by: check.account_id, result } : null,
    };
  });
}

// 관제 › 생체정보 (2026-12-31) — 밴드를 연결한 어르신마다 최근 걸음 · 수면과 24시간 심박 · 산소포화도 요약.
// 동의 안내문(HEALTH_CONSENT)이 'K-CARE 관제'가 본다고 알린 네 가지뿐이다. 연결을 끊으면 줄도 숫자도 함께 사라진다
const PAGE = 1000; // Supabase 는 한 번에 1,000줄까지만 준다 — 어르신이 많으면 뒤가 말없이 잘리므로 나눠 읽는다
async function everyRow(make) {
  const all = [];
  for (let at = 0; ; at += PAGE) {
    const rows = await run(make().range(at, at + PAGE - 1));
    all.push(...rows);
    if (rows.length < PAGE) return all;
  }
}
export async function bandVitals(user) {
  const elders = await bandList(user);
  const linked = elders.filter((e) => e.link);
  if (!linked.length) return { total: elders.length, elders: [] };
  const homes = [...new Set(linked.map((e) => e.household))];
  const day = new Date(Date.now() - 4 * 86400e3).toISOString().slice(0, 10);
  const hour = new Date(Date.now() - 86400e3).toISOString();
  const [days, hours] = await Promise.all([
    everyRow(() => db().from("health_daily").select("elder_id, household_id, day, steps, sleep_start, sleep_end, sleep_min").in("household_id", homes).gte("day", day).order("elder_id").order("household_id").order("day")),
    everyRow(() => db().from("health_hourly").select("elder_id, household_id, hour, hr_min, hr_avg, hr_max, hr_n, o2_min, o2_avg").in("household_id", homes).gt("hour", hour).order("elder_id").order("household_id").order("hour")),
  ]);
  const mine = (rows, e) => rows.filter((r) => r.elder_id === e.elderId && r.household_id === e.household);
  return {
    total: elders.length,
    elders: linked.map((e) => ({
      elderId: e.elderId, name: e.name, household: e.household, family: e.family, link: e.link,
      days: mine(days, e).map(({ day: d, steps, sleep_start, sleep_end, sleep_min }) => ({ day: d, steps, sleep_start, sleep_end, sleep_min })),
      ...vitals24(mine(hours, e)),
    })),
  };
}

// 활동 기록 한 줄 — 화면이 이 줄을 다시 읽으므로, 실패를 삼키는 activityLine 과 달리 던진다
async function note(user, e, type, summary, payload) {
  await ensureHousehold(e.household);
  await run(db().from("activity").insert({ household_id: e.household, account_id: String(user.id), role: user.role, type, summary, payload: { elderId: e.elderId, ...payload } }).select("id"));
}
export const noteAsk = (user, e) => note(user, e, "healthAsk", `밴드 연결 요청 — ${e.name} 님 앱 홈에 안내`);
export const noteCheck = (user, e, result) => note(user, e, "healthCheck", `밴드 값 확인 — ${e.name} 님 · ${checkText(result)}`, { result });

export const hasLink = async (e) => (await run(db().from("health_links").select("id").eq("elder_id", e.elderId).eq("household_id", e.household))).length > 0;

// 그 어르신에게 보낸 연결 요청 — 없거나 오래됐으면 null
export async function askedOf(household, elderId) {
  const [r] = await run(db().from("activity").select("created_at").eq("household_id", household).eq("type", "healthAsk").eq("payload->>elderId", elderId).gt("created_at", askFrom()).order("id", { ascending: false }).limit(1));
  return r?.created_at || null;
}
