// 화면(index.html)·Vercel 집계 API·빌드 스크립트가 함께 쓰는 계산 코어.
// 빌드할 때 export만 떼고 index.html에 그대로 들어가므로 import를 쓰지 않는다.
export const COND = ["clear", "partly", "cloudy", "rain", "snow"];
const DAY_FROM = 8, DAY_TO = 20; // 여행자가 돌아다니는 현지 시간대
const WET_MM = 0.2;
const MIN_HOURS_FIRST = 6, MIN_HOURS = 12;

const r1 = (n) => Math.round(n * 10) / 10;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export function localClock(tz) {
  // tz: IANA 이름, 또는 시간대를 모르는 검색 지점이면 UTC 기준 시차(시간)
  if (typeof tz === "number") {
    return (sec) => {
      const iso = new Date((sec + tz * 3600) * 1000).toISOString();
      return { date: iso.slice(0, 10), hour: +iso.slice(11, 13), time: iso.slice(11, 16) };
    };
  }
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  });
  return (sec) => {
    const p = {};
    for (const x of f.formatToParts(new Date(sec * 1000))) p[x.type] = x.value;
    return { date: `${p.year}-${p.month}-${p.day}`, hour: +p.hour, time: `${p.hour}:${p.minute}` };
  };
}

export function addDays(date, n) {
  return new Date(Date.parse(date + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10);
}

// WorldWeather Live /api/forecast 응답 → 현지 달력 기준 일별 요약.
// 원본 daily는 '지금부터 24시간씩' 묶음이라 여행 날짜와 어긋난다. 그래서 hourly로 다시 묶는다.
// 하루 = [최저, 최고, 강수mm, COND 번호, 낮에 비 오는 시간 수, 비를 예상한 모델 비율%(낮 최대)]
export function aggregate(fc, tz) {
  const col = Object.fromEntries(fc.columns.map((c, i) => [c, i]));
  const clock = localClock(tz);
  const days = new Map();
  fc.hourly.forEach((h, i) => {
    const temp = h[col.temperature_c];
    if (temp == null) return;
    const { date, hour } = clock(h[col.time]);
    if (!days.has(date)) days.set(date, { n: 0, min: 99, max: -99, mm: 0, wet: 0, snow: 0, cloud: [], share: 0 });
    const d = days.get(date);
    const mm = h[col.precipitation_mm_h] || 0;
    d.n++;
    d.min = Math.min(d.min, temp);
    d.max = Math.max(d.max, temp);
    d.mm += mm;
    if (hour < DAY_FROM || hour >= DAY_TO) return;
    if (mm >= WET_MM) {
      d.wet++;
      if (h[col.condition] === "snow" || temp <= 0.5) d.snow++;
    }
    if (h[col.cloud_pct] != null) d.cloud.push(h[col.cloud_pct]);
    const v = fc.hourly_rain_votes && fc.hourly_rain_votes[i];
    if (v && v[1]) d.share = Math.max(d.share, v[0] / v[1]);
  });
  const list = [...days.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  if (list.length && list[0][1].n < MIN_HOURS_FIRST) list.shift();
  while (list.length && list[list.length - 1][1].n < MIN_HOURS) list.pop();
  const x = list.map(([, d]) => {
    const cloud = d.cloud.length ? d.cloud.reduce((a, b) => a + b, 0) / d.cloud.length : 60;
    let c = cloud < 30 ? 0 : cloud < 70 ? 1 : 2;
    if (d.wet >= 2) c = d.snow * 2 >= d.wet ? 4 : 3;
    return [r1(d.min), r1(d.max), r1(d.mm), c, d.wet, Math.round(d.share * 100)];
  });
  const q = (fc.quarter_hourly && fc.quarter_hourly[0]) || fc.hourly[0];
  return { n: r1(q[col.temperature_c]), s: list.length ? list[0][0] : null, x };
}

export const MOODS = {
  any: { label: "맑은 곳", lo: 17, hi: 31 },
  warm: { label: "따뜻한 곳", lo: 26, hi: 33 },
  cool: { label: "선선한 곳", lo: 11, hi: 22 },
  snow: { label: "눈 오는 곳", lo: -12, hi: 2 },
};

function tempPenalty(max, mood) {
  const m = MOODS[mood];
  return max < m.lo ? (m.lo - max) * 3 : max > m.hi ? (max - m.hi) * 4 : 0;
}

// d: { min, max, mm, c, wet, share } 예보 | { min, max, p } 평년
export function dayScore(d, mood) {
  let s = 100 - Math.min(60, tempPenalty(d.max, mood));
  if (d.clim) return clamp(Math.round(s - (mood === "snow" ? (100 - d.p) * 0.45 : d.p * 0.6 + 5)), 0, 100);
  if (mood === "snow") return clamp(Math.round(s - (d.c === 4 ? 0 : d.c === 3 ? 65 : 45)), 0, 100);
  s -= Math.min(65, d.wet * 6 + d.mm * 0.8) + [0, 3, 9, 6, 6][d.c];
  return clamp(Math.round(s), 0, 100);
}

// 월평균을 그 달 한가운데 값으로 보고 날짜 사이를 이어, 월초와 월말을 구분한다
export function climateAt(climate, date) {
  const [y, m, d] = date.split("-").map(Number);
  const len = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const f = (d - 0.5) / len - 0.5;
  const a = climate[m - 1], b = climate[(m - 1 + (f < 0 ? 11 : 1)) % 12], w = Math.abs(f);
  return a.map((v, i) => Math.round(v * (1 - w) + b[i] * w));
}

// 여행 날짜마다 예보가 있으면 예보, 없으면 그 무렵 평년값
// climate: 12달 × [평균최저, 평균최고, 비 온 날 비율%]
export function tripDays(entry, climate, start, nights) {
  const out = [];
  for (let i = 0; i <= nights; i++) {
    const date = addDays(start, i);
    const k = entry && entry.s ? Math.round((Date.parse(date) - Date.parse(entry.s)) / 86400000) : -1;
    const x = k >= 0 && entry.x[k];
    if (x) out.push({ date, lead: k, min: x[0], max: x[1], mm: x[2], c: x[3], wet: x[4], share: x[5] });
    else if (climate) {
      const [min, max, p] = climateAt(climate, date);
      out.push({ date, clim: true, min, max, p });
    }
  }
  return out;
}

export function tripScore(days, mood) {
  if (!days.length) return 0;
  const s = days.map((d) => dayScore(d, mood));
  const mean = s.reduce((a, b) => a + b, 0) / s.length;
  return Math.round(mean * 0.8 + Math.min(...s) * 0.2); // 하루를 통째로 날리는 여행은 조금 깎는다
}

export function bestMonths(climate, mood) {
  const s = climate.map(([min, max, p]) => dayScore({ clim: true, min, max, p }, mood));
  const top = Math.max(...s);
  if (top < 45) return [];
  return s.map((v, i) => [v, i + 1]).filter(([v]) => v >= top - 7).sort((a, b) => b[0] - a[0])
    .slice(0, 5).map(([, m]) => m).sort((a, b) => a - b);
}

export function packing(days) {
  if (!days.length) return [];
  const hi = Math.max(...days.map((d) => d.max)), lo = Math.min(...days.map((d) => d.min));
  const wetDays = days.filter((d) => (d.clim ? d.p >= 45 && d.max > 2 : d.c === 3)).length;
  const out = [];
  if (hi >= 26) out.push("반팔·반바지");
  else if (hi >= 19) out.push("긴팔에 얇은 겉옷");
  else if (hi >= 11) out.push("니트와 재킷");
  else if (hi >= 4) out.push("코트나 경량 패딩");
  else out.push("두꺼운 패딩");
  if (hi >= 22 && lo < 17) out.push("저녁용 겉옷");
  if (lo < 2) out.push("장갑·목도리");
  if (wetDays) out.push(wetDays >= 3 ? "우산과 방수 신발" : "접이식 우산");
  if (days.some((d) => (d.clim ? d.max <= 2 && d.p >= 30 : d.c === 4))) out.push("미끄럼 방지 신발");
  if (hi >= 26) out.push("선크림·모자");
  return out;
}

/* ---- 내 여행 ---- */
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
// 떠나기 전이면 left(남은 날), 여행 중이면 day(며칠째). 끝난 여행은 null
export function tripPhase(t, today) {
  const left = daysBetween(today, t.start), day = 1 - left;
  return left > 0 ? { left } : day <= t.nights + 1 ? { left: 0, day, last: day === t.nights + 1 } : null;
}
// 나중에 견줄 수 있게 지금 본 날씨를 줄여 둔다. 평년값뿐인 날은 null. t는 예보 시각(초)
export const seenNow = (days, on, t) => ({ on, t: t || 0, x: days.map((d) => (d.clim ? null : [Math.round(d.max), d.c])) });
// 예보가 나온 날이 늘었으면 기준을 새로 잡는다
export const betterSeen = (old, now) => (!old || (now.t >= old.t && now.x.filter(Boolean).length > old.x.filter(Boolean).length) ? now : old);
// 지난번에 본 날씨와 달라진 점 한 문장. 지금 예보가 그때보다 오래된 것이면 아무 말도 하지 않는다
export function tripNews(old, now) {
  if (!old || now.t < old.t || old.x.length !== now.x.length) return "";
  const had = old.x.filter(Boolean).length, have = now.x.filter(Boolean).length;
  if (!had && have) return have === now.x.length ? "이제 실제 예보로 보여 드려요." : "실제 예보가 " + have + "일 치 나왔어요. 나머지는 평년 날씨예요.";
  const both = now.x.map((n, i) => [old.x[i], n]).filter(([a, b]) => a && b);
  if (!both.length || now.t === old.t) return "";
  const wet = both.reduce((a, [o, n]) => a + (n[1] >= 3) - (o[1] >= 3), 0);
  const temp = Math.round(both.reduce((a, [o, n]) => a + n[0] - o[0], 0) / both.length);
  const what = both.some(([o, n]) => o[1] === 4 || n[1] === 4) ? "비나 눈 오는 날이 " : "비 오는 날이 ";
  const when = +old.on.slice(5, 7) + "월 " + +old.on.slice(8) + "일에 봤을 때";
  const a = wet && what + Math.abs(wet) + "일 " + (wet > 0 ? "늘" : "줄"), b = Math.abs(temp) >= 2 && "낮 기온이 " + Math.abs(temp) + "° " + (temp > 0 ? "올랐어요" : "내려갔어요");
  if (!a && !b) return when + "와 비슷해요.";
  return when + "보다 " + (a && b ? a + "고 " + b : a ? a + "었어요" : b) + ".";
}

/* ---- 도시 찾기 ---- */
const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
const JONG = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
const syl = (c) => { const k = c.charCodeAt(0) - 0xac00; return k >= 0 && k < 11172 ? [CHO[Math.floor(k / 588)], JUNG[Math.floor(k / 28) % 21], JONG[k % 28]] : [c]; };
const jamo = (s) => [...s].map((c) => syl(c).join("")).join(""); // 한글을 치는 중간('옷'→'오사')에도 결과가 끊기지 않게 풀어서 견준다
const initials = (s) => [...s].map((c) => syl(c)[0]).join("");
const LOOSE = { ㄲ: "ㄱ", ㅋ: "ㄱ", ㄸ: "ㄷ", ㅌ: "ㄷ", ㅃ: "ㅂ", ㅍ: "ㅂ", ㅆ: "ㅅ", ㅉ: "ㅈ", ㅊ: "ㅈ", ㅐ: "ㅔ", ㅒ: "ㅖ", ㅙ: "ㅚ", ㅞ: "ㅚ" };
const loose = (s) => [...jamo(s)].map((c) => LOOSE[c] || c).join(""); // 푸켓=푸껫, 벤쿠버=밴쿠버
const plain = (s) => s.toLowerCase().replace(/[\s·.,?!]/g, "");
function typo(a, b) { // 자모로 풀어 몇 번 고쳐야 같아지는지. 짧은 이름은 엉뚱한 도시와 섞이므로 더 엄하게 본다
  a = loose(a); b = loose(b);
  const max = b.length >= 9 ? 2 : b.length >= 5 ? 1 : 0;
  if (!max || Math.abs(a.length - b.length) > max) return false;
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length] <= max;
}
const EXTRA = /(신혼여행|자유여행|가족여행|여행지|여행|날씨|기온|항공권|휴가|관광)$/;
function trimQuery(q) {
  let s = plain(q).replace(/^\d{1,2}월(에|의)?/, "");
  while (EXTRA.test(s) && s.replace(EXTRA, "")) s = s.replace(EXTRA, "");
  return s;
}
// 결과는 [{ p, near }]. near는 앱에 없는 곳이라 가까운 도시로 대신할 때 그 이름이다.
export function findPlaces(list, query) {
  const one = (q) => {
    if (!q) return [];
    const cho = q.length > 1 && [...q].every((c) => CHO.includes(c)), jq = jamo(q), lq = loose(q), out = [];
    for (const p of list) {
      const names = [plain(p.name), ...p.name.split(" ").slice(1), ...p.aka], lands = [p.country, ...p.land];
      const near = p.near.find((x) => jamo(x).startsWith(jq) && q.length > 1);
      const rank = cho ? (names.some((x) => initials(x).startsWith(q)) ? 1 : initials(p.country).startsWith(q) ? 3 : 0)
        : names.includes(q) || p.id.toLowerCase() === q ? 1
        : names.some((x) => jamo(x).startsWith(jq)) ? 2
        : lands.some((x) => jamo(x).startsWith(jq)) ? 3
        : near ? 4
        : q.length > 1 && /[가-힣]/.test(q) && names.some((x) => x.includes(q)) ? 5
        : q.length > 1 && [...names, ...lands].some((x) => loose(x).startsWith(lq)) ? 6
        : /[가-힣]/.test(q) && [...names, ...lands].some((x) => (x.length > 1 || x === "괌") && /[가-힣]/.test(x) && q.startsWith(x)) ? 7 // '다낭리조트'
        : /[가-힣]/.test(q) && [...names, ...lands].some((x) => typo(q, x)) ? 8 : 0;
      if (rank) out.push({ p, rank, near: rank === 4 ? near : "" });
    }
    // 6부터는 짐작이라, 더 확실한 결과가 있으면 버린다
    const best = Math.min(...out.map((x) => x.rank));
    return out.filter((x) => x.rank === best || x.rank < 6).sort((a, b) => a.rank - b.rank);
  };
  const whole = one(trimQuery(query));
  if (whole.length) return whole;
  const seen = new Set(); // '발리 우붓'처럼 여러 말을 쓴 경우
  return query.trim().split(/\s+/).length < 2 ? [] : query.trim().split(/\s+/).map(trimQuery).filter((w) => w.length > 1).flatMap(one)
    .filter((x) => !seen.has(x.p.id) && seen.add(x.p.id));
}
// '유럽', '따뜻한 곳'처럼 도시가 아니라 조건을 친 경우
export function findFilter(query) {
  const q = trimQuery(query);
  const region = { 동남아: "sea", 동남아시아: "sea", 유럽: "eu", 중동: "eu", 미주: "am", 북미: "am", 중화권: "cn", 태평양: "pac", 남태평양: "pac", 오세아니아: "pac", 가까운곳: "near", 가까운: "near", 단거리: "near" }[q];
  const mood = /^눈(오는|내리는|구경|$)|설경|겨울왕국/.test(q) ? "snow" : /^(따뜻|따듯|더운)/.test(q) ? "warm" : /^(선선|시원|서늘)/.test(q) ? "cool" : /^(맑은|맑음|비(안|없|가?안))/.test(q) ? "any" : "";
  return region || mood ? { region, mood } : null;
}
export const isDomestic = (query) => /^(한국|국내|대한민국|서울|제주|부산|강릉|속초|여수|경주|전주|인천|대구|대전|광주|울산|icn|gmp|cju|jeju|seoul)/.test(trimQuery(query));
