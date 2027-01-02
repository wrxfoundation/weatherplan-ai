// 밴드 건강 기록 (헬스 커넥트 연동 · 2026-12-22) — 화면과 서버가 같이 쓰는 규칙. 계획은 docs/HEALTH-CONNECT.md.
//   밴드 → Mi Fitness · 삼성헬스 → 헬스 커넥트(어르신 폰) → K-CARE 앱 → /api/health/ingest → 보호자 · 관제 화면
// 진단하지 않는다 — 숫자와 받은 시각만 보여 주고 '이상'을 판정하지 않는다.

// 민감정보 동의 안내문. 글을 바꾸면 version 도 바꾼다 — 동의 기록에는 이 판 이름이 남는다.
// 보유 기간 · 문장은 회사(법률 검토)가 확정한다.
// 동의를 받은 문안 그대로 둔다: 문장 부호만 바꿔도 기록된 판(version)과 달라진다 (docs/DESIGN-RULES.md)
export const HEALTH_CONSENT = {
  version: "2026-12-22",
  title: "건강정보 수집 · 이용 동의",
  rows: [
    ["무엇을", "걸음 수 · 수면 · 심박수 · 산소포화도 (밴드가 잰 값을 시간별 · 날짜별로 줄인 요약)"],
    ["왜", "가족과 K-CARE 관제 · 담당 컨시어지가 생활 변화를 살피고 방문 때 참고하려고"],
    ["누가 보나", "내 가족(보호자) · K-CARE 관제 · 담당 컨시어지"],
    ["언제까지", "연결을 끊거나 탈퇴하면 바로 지웁니다. 시간별 심박 · 산소포화도는 90일이 지나면 지웁니다"],
  ],
  refuse: "동의하지 않아도 됩니다. 밴드 기록만 안 보이고, 다른 서비스는 그대로 쓰십니다.",
};
export const HOURLY_KEEP_DAYS = 90;

// 헬스 커넥트에 기록을 넣은 앱 — 패키지 이름을 사람 말로
const SOURCE = { "com.mi.health": "Mi Fitness", "com.xiaomi.wearable": "Mi Fitness", "com.sec.android.app.shealth": "삼성헬스", "com.google.android.apps.fitness": "Google Fit" };
// 휴대폰이 직접 센 걸음 — 2026년 6월부터 폰마다 다른 이름(com.android.healthconnect.phone.…)으로 오고, 그 전 기록은 android 다
const PHONE = /^(android|com\.android\.healthconnect\.phone(\..*)?)$/;
export const sourceName = (pkg) => SOURCE[pkg] || (PHONE.test(pkg) ? "휴대폰이 센 걸음" : pkg);

export const LINK_STATUS = {
  ok: { label: "연결됨", tone: "ok" },
  no_permission: { label: "권한 꺼짐", tone: "warn" },
  no_health_connect: { label: "헬스 커넥트 없음", tone: "warn" },
};

// ── 앱이 올린 값 거르기 — 말이 안 되는 값은 그 칸만 버린다 (한 칸 때문에 묶음 전체를 잃지 않게) ──
const HOUR = 3600e3;
const DAY = 24 * HOUR;
const int = (v, lo, hi) => {
  if (v === null || v === undefined || v === "" || typeof v === "boolean") return null;
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= lo && n <= hi ? n : null;
};
const when = (v, lo, hi) => {
  const t = typeof v === "string" ? Date.parse(v) : NaN;
  return Number.isFinite(t) && t >= lo && t <= hi ? new Date(t).toISOString() : null;
};

export function cleanIngest(body, now = Date.now()) {
  const b = body && typeof body === "object" ? body : {};
  const steps = new Map();
  const sleep = new Map();
  for (const d of (Array.isArray(b.days) ? b.days : []).slice(0, 35)) {
    const key = typeof d?.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.day) ? d.day : null;
    const t = key ? Date.parse(`${key}T00:00:00Z`) : NaN;
    // 없는 날짜(2026-02-31)는 다른 날로 넘어간다 — 되돌려 적어 같은지 본다
    if (!Number.isFinite(t) || new Date(t).toISOString().slice(0, 10) !== key || t < now - 36 * DAY || t > now + DAY) continue;
    const n = int(d.steps, 0, 150000);
    if (n !== null) steps.set(key, { day: key, steps: n });
    const start = when(d.sleepStart, now - 37 * DAY, now + HOUR);
    const end = when(d.sleepEnd, now - 37 * DAY, now + HOUR);
    const mins = int(d.sleepMin, 1, 24 * 60);
    if (start && end && mins && Date.parse(end) > Date.parse(start)) {
      sleep.set(key, {
        day: key, sleep_start: start, sleep_end: end, sleep_min: mins,
        deep_min: int(d.deepMin, 0, 1440), light_min: int(d.lightMin, 0, 1440), rem_min: int(d.remMin, 0, 1440), awake_min: int(d.awakeMin, 0, 1440),
      });
    }
  }
  const heart = new Map();
  const oxygen = new Map();
  for (const h of (Array.isArray(b.hours) ? b.hours : []).slice(0, 240)) {
    const iso = when(h?.hour, now - 10 * DAY, now + HOUR);
    if (!iso || Date.parse(iso) % HOUR !== 0) continue;
    const lo = int(h.hrMin, 25, 250), av = int(h.hrAvg, 25, 250), hi = int(h.hrMax, 25, 250);
    if (lo !== null && av !== null && hi !== null && lo <= av && av <= hi) heart.set(iso, { hour: iso, hr_min: lo, hr_avg: av, hr_max: hi, hr_n: int(h.hrN, 1, 100000) });
    const ol = int(h.o2Min, 50, 100), oa = int(h.o2Avg, 50, 100);
    if (ol !== null && oa !== null && ol <= oa) oxygen.set(iso, { hour: iso, o2_min: ol, o2_avg: oa });
  }
  return {
    status: LINK_STATUS[b.status] ? b.status : "ok",
    sources: [...new Set((Array.isArray(b.sources) ? b.sources : []).filter((s) => typeof s === "string" && /^[\w.]{3,100}$/.test(s)))].slice(0, 5),
    lastDataAt: when(b.lastDataAt, now - 37 * DAY, now + HOUR),
    appVersion: typeof b.appVersion === "string" ? b.appVersion.slice(0, 20) : null,
    steps: [...steps.values()], sleep: [...sleep.values()], heart: [...heart.values()], oxygen: [...oxygen.values()],
  };
}

// ── 화면용 ──
const DOW = ["일", "월", "화", "수", "목", "금", "토"];
export const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// 지난 n일 (오늘 포함) — 기록이 없는 날은 null 로 둔다. 0 으로 채우면 '안 걸으셨다'로 읽힌다
export function daySeries(rows, n = 30, now = new Date()) {
  const by = new Map((rows || []).map((r) => [r.day, r]));
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (n - 1 - i));
    const r = by.get(ymd(d)) || {};
    return {
      day: ymd(d), md: `${d.getMonth() + 1}/${d.getDate()}`, label: i === n - 1 ? "오늘" : DOW[d.getDay()],
      steps: r.steps ?? null, sleep: r.sleep_min ? Math.round((r.sleep_min / 60) * 10) / 10 : null, row: r.day ? r : null,
    };
  });
}
// 방문 리포트 '몸 신호' — 리포트 끝나는 날까지 7일 가운데 기록이 있는 날만 (2026-12-29).
// 값을 리포트에 복사하지 않고 볼 때마다 읽는다: 어르신이 연결을 끊으면 지난 리포트에서도 같이 사라져야 한다.
// h 는 useHealth() — 로그인한 가구가 아니면(데모) null
export function bandWeek(h, endTs) {
  if (!h?.live) return null;
  const end = new Date(Number(endTs) || Date.now());
  return {
    loading: h.loading, failed: h.failed && !h.elders.length,
    people: h.elders.map((e) => ({
      id: e.elderId, name: e.name || "어르신",
      days: daySeries(e.days, 7, end).filter((d) => d.steps !== null || d.sleep !== null).map((d) => ({ ...d, label: DOW[new Date(`${d.day}T00:00:00`).getDay()] })),
    })),
  };
}
// 한 줄 요약 — '7일 중 5일 기록'. 착용 여부는 이 경로로 오지 않아 '착용'이라 쓰지 않는다
export function bandWeekText(b) {
  if (!b) return "기록 연결 전";
  if (b.loading) return "확인 중";
  if (b.failed) return "불러오지 못함";
  if (!b.people.length) return "밴드 연결 전";
  return b.people.map((p) => `${b.people.length > 1 ? `${p.name} 님 ` : ""}7일 중 ${p.days.length}일 기록`).join(", ");
}
export const avgOf = (days, key) => {
  const v = days.map((d) => d[key]).filter((x) => x !== null && x !== undefined);
  return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
};

// 최근 24시간 심박 · 산소포화도 — 최소 · 최대와 마지막 시간
export function vitals24(hours, now = Date.now()) {
  const rows = (hours || []).filter((h) => Date.parse(h.hour) > now - DAY);
  const hr = rows.filter((h) => h.hr_avg);
  const o2 = rows.filter((h) => h.o2_avg);
  const n = hr.reduce((s, h) => s + (h.hr_n || 1), 0);
  return {
    hr: hr.length ? { min: Math.min(...hr.map((h) => h.hr_min)), max: Math.max(...hr.map((h) => h.hr_max)), avg: Math.round(hr.reduce((s, h) => s + h.hr_avg * (h.hr_n || 1), 0) / n), at: hr[hr.length - 1].hour } : null,
    o2: o2.length ? { min: Math.min(...o2.map((h) => h.o2_min)), avg: Math.round(o2.reduce((s, h) => s + h.o2_avg, 0) / o2.length), at: o2[o2.length - 1].hour } : null,
  };
}

// 휴대폰이 조용함 — 15분마다 와야 할 앱이 이만큼 아무것도 보내지 않았다 (2027-01-02 현장).
//   앱을 지우고 다시 깔면 휴대폰의 기기 토큰이 사라지는데 서버는 모른다 — '연결됨'만 믿으면 다시 연결할 길이 없다.
//   밤새 잠든 휴대폰은 몇 시간 쉬기도 해서 '끊겼다'고 단정하지 않는다
export const QUIET_HOURS = 3;
export const isQuiet = (link, now = Date.now()) => now - Date.parse(link?.lastSeenAt || link?.linkedAt || 0) > QUIET_HOURS * HOUR;

// 걸음 · 수면은 오는데 심박 · 산소포화도만 비었을 때 볼 곳 (2027-01-02 현장: Mi Fitness 에는 보이는데 K-CARE 에는 '기록 없음').
// 연결이 꺼졌거나 오래됐거나 휴대폰이 조용하면 권한 탓이 아니라 말하지 않는다. 안 찬 날일 수도 있어 고장이라 단정하지 않는다
export function vitalsHint(e, phone = "어르신 휴대폰") {
  if (!e?.link || e.link.status !== "ok" || isStale(e.link) || isQuiet(e.link)) return null;
  const v = vitals24(e.hours);
  const none = [!v.hr && "심박수", !v.o2 && "산소포화도"].filter(Boolean);
  if (!none.length) return null;
  return `최근 24시간에 들어온 ${none.join("·")} 기록이 없습니다. 밴드를 차고 계셨다면 ${phone}의 설정에서 '헬스 커넥트'를 찾아, 밴드 앱과 K-CARE 앱의 권한에 ${none.join("·")} 항목이 켜져 있는지 확인해 주세요.`;
}

export const atText = (iso) => (iso ? new Date(iso).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }) : "아직 없음");
export const clock = (iso) => (iso ? new Date(iso).toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit", hour12: false }) : "—");
// 오래 안 들어옴 — 마지막 측정이 이만큼 지나면 '최근 기록이 아닙니다'라고 같이 말한다
export const STALE_HOURS = 24;
export const isStale = (link, now = Date.now()) => !link?.lastDataAt || now - Date.parse(link.lastDataAt) > STALE_HOURS * HOUR;

// ── 관제 › 밴드 연결 (2026-12-29) — 연결이 어디까지 됐는지 · 밴드 화면과 값이 같은지 ──
export const ASK_DAYS = 7; // 관제가 보낸 연결 요청이 어르신 홈에 보이는 날수
// 값 확인 항목 — 결과(같음 · 다름 · 밴드에 없음)만 남기고 건강 숫자는 적지 않는다 (활동 기록은 연결을 끊어도 남는다)
export const CHECK_ITEMS = [
  ["steps", "걸음 수"],
  ["sleep", "수면"],
  ["hr", "심박수"],
  ["o2", "산소포화도"],
  ["app", "보호자 앱 화면"],
];
export const CHECK_RESULT = { same: "같음", diff: "다름", none: "기록 없음" };
const VALUES = ["steps", "sleep", "hr", "o2"];
// 다섯 칸을 모두 골랐고, 네 값 가운데 하나는 실제로 견준 것만 받는다. 아니면 null
export function cleanCheck(v) {
  const r = {};
  for (const [k] of CHECK_ITEMS) {
    if (typeof v?.[k] !== "string" || !Object.prototype.hasOwnProperty.call(CHECK_RESULT, v[k])) return null;
    r[k] = v[k];
  }
  return VALUES.some((k) => r[k] !== "none") ? r : null;
}
export const resultText = (k, r) => (k === "app" && r === "none" ? "안 봄" : CHECK_RESULT[r]);
export const checkText = (r) => CHECK_ITEMS.map(([k, label]) => `${label} ${resultText(k, r[k])}`).join(", ");

// 어르신 한 분의 단계 — row: { link, askedAt, check } (pages/api/health/center.js)
export function linkStage(row, now = Date.now()) {
  const l = row.link;
  if (!l) return row.askedAt ? { key: "asked", label: "연결 요청 보냄", tone: "info" } : { key: "none", label: "연결 전", tone: "muted" };
  if (l.status !== "ok") return { key: "off", ...(LINK_STATUS[l.status] || { label: "확인 필요", tone: "warn" }) };
  if (!l.lastSeenAt) return { key: "waiting", label: "첫 기록 대기", tone: "info" };
  if (!l.lastDataAt) return { key: "empty", label: "받은 기록 없음", tone: "warn" };
  if (isStale(l, now)) return { key: "stale", label: `${STALE_HOURS}시간 넘게 없음`, tone: "warn" };
  if (!row.check) return { key: "unchecked", label: "값 확인 전", tone: "gold" };
  return Object.values(row.check.result).includes("diff") ? { key: "diff", label: "다른 값 있음", tone: "warn" } : { key: "ok", label: "값 확인함", tone: "ok" };
}
