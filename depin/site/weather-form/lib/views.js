'use strict';
const LEDGER = require('./ledger');
// 화면용 자료 만들기. 요금제 걸름(무료: 카드 3개 도시 · 하루 1회 · 6시간 지연)과 지역판 걸름은 모두 여기서, 서버에서 한다.
// 이 파일이 내는 글에는 방향 · 권유 낱말이 없다(빌드 관문이 모든 판 × 요금제의 응답을 검사한다).
const S = require('./scoring');
const G = require('./signals');
const { CONTRACT_UI } = require('./copy');
const { verifyFingerprint, issuanceBody } = require('./canon');

const VAR = { tanom: { ko: '전지구 기온 편차', en: 'Global temperature anomaly' }, rain: { ko: '비', en: 'Rain' }, precip: { ko: '강수량', en: 'Precipitation' }, snow: { ko: '적설', en: 'Snowfall' }, gdd: { ko: '생육 도일', en: 'Growing degree days' }, tdd: { ko: '총 도일', en: 'Total degree days' }, tmax: { ko: '최고기온', en: 'Daily high' }, tmin: { ko: '최저기온', en: 'Daily low' }, precip: { ko: '강수량', en: 'Precipitation' }, hdd: { ko: '난방 도일', en: 'Heating degree days' }, cdd: { ko: '냉방 도일', en: 'Cooling degree days' } };
const GLOSS = {
  local_standard_time: { ko: '지방표준시 하루', en: 'Local standard time day' },
  local_civil: { ko: '현지 시계 하루(0시~24시)', en: 'Local clock day (midnight to midnight)' },
  utc: { ko: 'UTC 하루', en: 'UTC day' },
  integer: { ko: '정수', en: 'Integer' }, tenth: { ko: '소수 첫째 자리', en: 'One decimal' },
  'first CLI after day end': { ko: '하루가 끝난 뒤 처음 나온 기후보고(CLI)', en: 'First CLI after the day ends' },
  'revisions after finalization ignored': { ko: '확정 뒤 수정은 반영하지 않음', en: 'Revisions after finalization are ignored' },
  'next day first data release': { ko: '다음 날 첫 자료가 나올 때', en: 'When the next day’s first data are released' },
  'revisions before next day first data counted': { ko: '다음 날 첫 자료 전 수정만 반영', en: 'Only revisions before the next day’s first data count' },
  'after the last hourly analysis of the day': { ko: '그날 마지막 시간별 분석 뒤', en: 'After the last hourly analysis of the day' },
  'no station observations or other analyses used': { ko: '관측소 값 · 다른 분석은 쓰지 않음', en: 'No station observations or other analyses are used' },
  official_daily_max: { ko: '연속 관측의 하루 최고(공식 기후값)', en: 'Daily maximum of continuous observations (official climate value)' },
  hourly_report_max: { ko: '정기 관측 보고값의 하루 최고', en: 'Daily maximum of routine observation reports' },
  grid_analysis_max: { ko: '시간별 격자 분석의 하루 최고', en: 'Daily maximum of hourly grid analyses' },
  official_daily_min: { ko: '연속 관측의 하루 최저(공식 기후값)', en: 'Daily minimum of continuous observations (official climate value)' },
  hourly_report_min: { ko: '정기 관측 보고값의 하루 최저', en: 'Daily minimum of routine observation reports' },
  precip_occurrence: { ko: '하루 측정 가능한 강수(0.01 in 이상) 여부', en: 'Measurable daily precipitation (≥ 0.01 in) or not' },
  precip_total: { ko: '기간 강수량 합계(미량 = 0)', en: 'Period precipitation total (trace = 0)' },
  snow_total: { ko: '기간 적설 합계(미량 = 0)', en: 'Period snowfall total (trace = 0)' },
  hundredth: { ko: '0.01 in', en: '0.01 in' }, hundredth_c: { ko: '0.01°C', en: '0.01°C' },
  period_mean: { ko: '달 평균 전지구 지표 기온 편차(기준 기간 대비)', en: 'Monthly global mean surface temperature anomaly (vs the baseline period)' },
  'first monthly release': { ko: '그 달 값의 첫 발표', en: 'First release for the month' }, 'later revisions of past months ignored': { ko: '뒤에 고쳐진 지난달 값은 반영하지 않음', en: 'Later revisions of past months not counted' }, 'after the national daily data for the last day': { ko: '마지막 날의 국가 일 자료가 나온 뒤', en: 'After the national daily data for the last day' },
  degree_days: { ko: '기간 도일 합계(하루 평균 = 최고 · 최저 평균)', en: 'Period degree-day total (daily mean = high/low average)' },
  'first CLI after period end': { ko: '기간이 끝난 뒤 처음 나온 기후보고(CLI)', en: 'First CLI after the period ends' },
  grid_analysis_min: { ko: '시간별 격자 분석의 하루 최저', en: 'Daily minimum of hourly grid analyses' },
  F_int: { ko: '°F 정수', en: 'Whole °F' }, C_tenth_to_F_int: { ko: '°C 소수 첫째 자리 → °F 정수', en: '°C to one decimal → whole °F' },
  C_whole: { ko: '°C 정수', en: 'Whole °C' }, F_tenth: { ko: '°F 소수 첫째 자리', en: '°F to one decimal' }, C_tenth: { ko: '°C 소수 첫째 자리', en: '°C to one decimal' },
};
const gloss = (v) => GLOSS[v] || { ko: String(v), en: String(v) };
const SOURCE_KO = { 'NWS Daily Climate Report (CLIMSP)': 'NWS 기후보고(CLIMSP)', 'NWS Daily Climate Report (CLI)': 'NWS 기후보고(CLI)', 'Wunderground daily history (KLGA)': 'Wunderground 일 이력(KLGA)', 'NOAA RTMA hourly analysis (2.5 km)': 'NOAA RTMA 시간별 분석(2.5km)', 'NWS Daily Climate Report (CLI) daily high and low': 'NWS 기후보고(CLI) 하루 최고 · 최저', 'Daily history (LFPB)': '일 이력(LFPB)', 'NWS Daily Climate Report (CLI) precipitation': 'NWS 기후보고(CLI) 강수', 'NWS Daily Climate Report (CLI) snowfall': 'NWS 기후보고(CLI) 적설' };
const HOUR = 3600e3;
const tolOf = (d) => (Number.isFinite(d.tolerance) ? d.tolerance : d.unit === 'C' ? 1 : 2);

const isDD = (d) => d && d.measurement === 'degree_days';
const RANK = { free: 0, individual: 1, pro: 2, team: 3 };
const ddOpen = (ctx) => (RANK[ctx.plan] || 0) >= RANK.pro;      // 도일 · 날씨 지수 · 농산물 산지는 프로 등급부터(PRD)
const isPeriod = (d) => !!(d && d.period);
const proOnly = (d) => isDD(d) || (d && d.tier === 'pro');
// 둘러보기 거르기(분류) — 정의의 category
const CAT = {
  tmax: { ko: '최고기온', en: 'Daily high' }, tmin: { ko: '최저기온', en: 'Daily low' }, rain_day: { ko: '비(하루)', en: 'Rain (day)' },
  rain_month: { ko: '강수량(달)', en: 'Rain (month)' }, snow_month: { ko: '적설(달)', en: 'Snow (month)' },
  climate: { ko: '전지구 기온', en: 'Global temperature' }, energy: { ko: '도일 · 에너지 지수', en: 'Degree days · energy' }, ag: { ko: '농산물 산지', en: 'Crop regions' }, asia: { ko: '동아시아 도일', en: 'East Asia degree days' },
};
const CAT_ORDER = ['tmax', 'tmin', 'rain_day', 'rain_month', 'snow_month', 'climate', 'energy', 'ag', 'asia'];
const catOf = (d) => d.category || d.variable;
// 단위: 미국 강수 = 0.01 in · 적설 = 0.1 in · 그 밖 mm — 정수로 두고 화면에서 나눈다
const UNITS = { in100: { s: 100, d: 2, l: ' in' }, in10: { s: 10, d: 1, l: ' in' }, mm: { s: 1, d: 0, l: ' mm' }, cC: { s: 100, d: 2, l: '°C' } };      // cC = 0.01°C 눈금(전지구 기온 편차)
const fmtU = (v, unit) => { const u = UNITS[unit]; return u ? (v / u.s).toFixed(u.d) + u.l : unit === 'F' || unit === 'C' ? v + '°' + unit : v + ' ' + unit; };

// 판에 따라 아예 빼는 정의: 한국판은 KR_DEGREE_DAY 가 켜지기 전 도일 0(README 4 · 8절)
function index(ctx) {
  if (ctx._ix) return ctx._ix;
  const a = ctx.adapter;
  const hideDD = ctx.region === 'KR' && !ctx.cfg.KR_DEGREE_DAY;
  const defs = a.definitions().filter((d) => !(hideDD && isDD(d))), defMap = new Map(defs.map((d) => [d.id, d]));
  const iss = a.issuances().filter((i) => defMap.has(i.definition_id)), ids = new Set(iss.map((i) => i.id));
  const ver = new Map(a.verifications().filter((v) => ids.has(v.issuance_id)).map((v) => [v.issuance_id, v]));
  return (ctx._ix = { defs, defMap, ver, iss });
}
// 성적 칸 열쇠: 기온 = 리드타임(일), 도일 = 0(이번 기간) · 1(다음 기간)
const keyOf = (i) => (i.horizon ? (i.horizon === 'current' ? 0 : 1) : i.lead_days);

// 채점 기한: 정의의 하루가 끝난 뒤 VERIFY_GRACE_HOURS
function dueAt(iss, def, cfg) {
  const { windowFor } = require('./engine/tz');
  const zone = def.zone || { std: def.std_utc_offset_hours || 0, dst: null };
  const w = def.day_window ? windowFor(zone, def.day_window, iss.target_date) : [0, Date.parse(iss.target_date + 'T00:00:00Z') + 864e5 - (def.std_utc_offset_hours || 0) * HOUR];
  return w[1] + cfg.VERIFY_GRACE_HOURS * HOUR + (def.publish_lag_days || 0) * 864e5;      // 기관 월 발표는 달이 끝나고 며칠 뒤
}
function status(ctx, iss) {
  const { ver, defMap } = index(ctx);
  if (ver.has(iss.id)) return 'scored';
  return ctx.now < dueAt(iss, defMap.get(iss.definition_id), ctx.cfg) ? 'pending' : 'missing';
}

function binLabel(b, unit) {
  const U = UNITS[unit];
  if (U) {
    const f = (v) => (v / U.s).toFixed(U.d);
    if (b.lo === null && b.hi === 0) return { ko: `0${U.l}(미량 포함 · 비 없음)`, en: `0${U.l} (incl. trace · none)` };
    if (b.lo === 1 && b.hi === null && U.s === 100) return { ko: `0.01 in 이상(측정 가능)`, en: `0.01 in or more (measurable)` };
    if (b.lo === null) return { ko: `${f(b.hi)}${U.l} 이하`, en: `${f(b.hi)}${U.l} or less` };
    if (b.hi === null) return { ko: `${f(b.lo)}${U.l} 이상`, en: `${f(b.lo)}${U.l} or more` };
    return { ko: `${f(b.lo)}~${f(b.hi)}${U.l}`, en: `${f(b.lo)}–${f(b.hi)}${U.l}` };
  }
  const u = unit === 'F' || unit === 'C' ? '°' + unit : ' ' + unit;
  if (b.label === 'other') return { ko: '그 밖', en: 'Other' };
  if (b.lo === null) return { ko: `${b.hi}${u} 이하`, en: `${b.hi}${u} or below` };
  if (b.hi === null) return { ko: `${b.lo}${u} 이상`, en: `${b.lo}${u} or above` };
  return b.lo === b.hi ? { ko: `${b.lo}${u}`, en: `${b.lo}${u}` } : { ko: `${b.lo}~${b.hi}${u}`, en: `${b.lo}–${b.hi}${u}` };
}

function defView(d) {
  const v = VAR[d.variable] || { ko: d.variable, en: d.variable };
  const src = { ko: SOURCE_KO[d.source_report] || d.source_report, en: d.source_report };
  const rnd = gloss(d.rounding);
  const mins = d.report_minutes ? { ko: '매시 ' + d.report_minutes.map((m) => m + '분').join(' · '), en: 'Minute ' + d.report_minutes.join(', ') + ' of each hour' } : null;
  return {
    id: d.id, city: { ko: d.city_ko || d.city, en: d.city }, station: d.station, station_name: { ko: d.station_name_ko || d.station_name, en: d.station_name },
    variable: d.variable, variable_label: v, unit: d.unit, country: d.country, utc_offset_hours: d.std_utc_offset_hours || 0,
    brief: d.brief || { ko: d.station, en: d.station }, presentation: d.presentation || 'bins', tolerance: tolOf(d),
    rounding: rnd, day_window: gloss(d.day_window), finalized_at_rule: gloss(d.finalized_at_rule), revision_rule: gloss(d.revision_rule),
    measurement: d.measurement ? gloss(d.measurement) : null, report_chain: d.report_chain ? gloss(d.report_chain) : null, report_minutes: mins,
    source_report: src, scoring_source: d.scoring_source || null, proxy: !!d.proxy, grid_point: d.grid_point === undefined ? undefined : d.grid_point,
    evidence: d.evidence || [], history: d.history || [], notes: d.notes || null,
    group: isPeriod(d) ? 'period' : 'daily', category: catOf(d), tier: proOnly(d) ? 'pro' : null, display: UNITS[d.unit] ? { scale: UNITS[d.unit].s, decimals: UNITS[d.unit].d, label: UNITS[d.unit].l.trim() } : null, precip_kind: d.precip_kind || null, period: d.period || null, period_label: d.period_label || null, kind_label: d.kind_label || null, base_temp: d.base_temp || null, temp_unit: d.temp_unit || (d.base_temp ? 'F' : null), cap_temp: d.cap_temp || null,
    aggregate: d.aggregate || null, baseline: d.baseline || null,
    components: d.components ? d.components.map((c) => ({ station: c.station, city: { ko: c.city_ko, en: c.city }, weight: c.weight })) : null, weights_note: d.weights_note || null, crops: d.crops || null,
    line: isDD(d) ? {
      ko: `${d.city_ko || d.city} · ${(d.kind_label || v).ko} · ${(d.period_label || {}).ko} 합계 · 기준 ${d.base_temp}°${d.temp_unit || 'F'}${d.cap_temp ? ` · 상한 ${d.cap_temp}°${d.temp_unit || 'F'}` : ''} · 하루 평균 = ${d.temp_unit === 'C' ? `${d.station_name} 일 최고 · 최저` : 'CLI 최고 · 최저'} 평균`,
      en: `${d.city} · ${(d.kind_label || v).en} · ${(d.period_label || {}).en} total · base ${d.base_temp}°${d.temp_unit || 'F'}${d.cap_temp ? ` · cap ${d.cap_temp}°${d.temp_unit || 'F'}` : ''} · daily mean = ${d.temp_unit === 'C' ? `${d.station_name} daily high/low` : 'CLI high/low'} average`,
    } : d.aggregate === 'mean' ? {
      ko: `${d.station_name_ko || d.station_name} · ${(d.period_label || {}).ko} 평균 ${v.ko} · 기준 기간 ${(d.baseline || {}).ko} · ${rnd.ko} 단위`,
      en: `${d.station_name} · ${(d.period_label || {}).en}ly mean ${v.en.toLowerCase()} · baseline ${(d.baseline || {}).en} · to ${rnd.en}`,
    } : d.precip_kind ? {
      ko: `${d.city_ko || d.city} ${d.station} · ${(d.brief || v).ko} · ${src.ko} 기준 · 미량은 0`,
      en: `${d.city} ${d.station} · ${(d.brief || v).en} · per ${src.en} · trace counts as 0`,
    } : {
      ko: `${d.city_ko || d.city} ${d.station_name_ko || d.station_name}(${d.station}) · ${v.ko} · ${src.ko} 기준 · ${d.report_chain ? gloss(d.report_chain).ko : rnd.ko + ' °' + d.unit}`,
      en: `${d.city} ${d.station_name} (${d.station}) · ${v.en} · per ${src.en} · ${d.report_chain ? gloss(d.report_chain).en : rnd.en + ' °' + d.unit}`,
    },
  };
}

function entriesBy(ctx, seasonKey) {
  const { iss, ver } = index(ctx), groups = new Map();
  for (const i of iss) {
    const v = ver.get(i.id); if (!v) continue;
    if (seasonKey && seasonKey !== 'all' && S.season(i.target_date) !== seasonKey) continue;
    const k = i.definition_id + '|' + keyOf(i);
    if (!groups.has(k)) groups.set(k, []);
    const b = i.baselines || {};
    groups.get(k).push({ iss: i, observed: v.observed, backfilled: !!v.backfilled,
      ref_probs: b.climatology || ctx.adapter.climatology(i.definition_id, i.target_date, i.bins), raw_probs: b.raw || null });
  }
  return groups;
}

// 정의 × 리드타임 칸 성적 — 낸 확률은 하나도 빼지 않는다(채점된 것 전부)
function cells(ctx, seasonKey) {
  const { defMap, defs } = index(ctx), out = [];
  for (const [k, entries] of entriesBy(ctx, seasonKey)) {
    const [defId, lead] = k.split('|'), d = defMap.get(defId);
    const st = S.cellStats(entries, { few: ctx.cfg.FEW_SAMPLES }), wk = S.weeklyHalt(entries, ctx.cfg.HALT_WEEKS);
    const c = Object.assign({ definition_id: defId, station: d.station, brief: d.brief || { ko: d.station, en: d.station }, city: { ko: d.city_ko || d.city, en: d.city }, unit: d.unit, lead_days: Number(lead),
      reference_only: Number(lead) > ctx.cfg.MAX_LEAD_DAYS, backfilled_n: entries.filter((e) => e.backfilled).length,
      halted: wk.halted, halt_reason: wk.halted ? { ko: `기준선 대비 성적(BSS)이 ${ctx.cfg.HALT_WEEKS}주 연속 0 미만이어서 이 칸의 발행을 멈췄습니다.`, en: `Issuing paused: skill score (BSS) below 0 for ${ctx.cfg.HALT_WEEKS} weeks in a row.` } : null,
      weekly: wk.weekly }, st);
    if (isPeriod(d)) {      // 기간 합계(도일 · 강수 · 적설): 표본은 「서로 다른 대상 기간 수」로 센다 — 한 달 안의 발행 서른 번은 사실상 표본 하나
      c.group = 'period'; c.category = catOf(d); c.horizon = Number(lead) === 0 ? 'current' : 'next'; c.period_kind = d.period;
      c.periods = new Set(entries.map((e) => e.iss.target_date)).size; c.few = c.periods < ctx.cfg.DD_FEW_PERIODS; c.reference_only = false;
    } else { c.group = 'daily'; c.category = catOf(d); }
    c.signal = G.scoreSignal(c, ctx.cfg); c.raw_signal = G.rawSignal(c);
    out.push(c);
  }
  const order = new Map(defs.map((d, i) => [d.id, i]));
  return out.sort((a, b) => order.get(a.definition_id) - order.get(b.definition_id) || a.lead_days - b.lead_days);
}

function issuanceView(i, unit) {
  const v = { id: i.id, definition_id: i.definition_id, target_date: i.target_date, issued_at: i.issued_at, lead_days: i.lead_days, model_version: i.model_version,
    sample_data: !!i.sample_data, fingerprint_sha256: i.fingerprint_sha256, ledger_ref: i.ledger_ref, quantiles: i.quantiles || null,
    bins: i.bins.map((b) => Object.assign({}, b, { text: binLabel(b, unit) })) };
  if (i.exceed) v.exceed = i.exceed.map((e) => ({ x: e.x, p: e.p, text: { ko: `${e.x}°${unit} 이상`, en: `${e.x}°${unit} or above` } }));
  if (i.method) v.method = { calibration: i.method.calibration || null, lock: i.method.lock === undefined ? null : i.method.lock };
  return v;
}

// 무료판에서 열리는 도시: FREE_CITIES(쉼표 목록, 정의 id 또는 도시 이름) — 비면 레지스트리 순서 앞에서 FREE_CITY_LIMIT 곳
function freeCities(ctx) {
  const { defs } = index(ctx), want = ctx.cfg.FREE_CITIES, cities = [];
  for (const d of defs.filter((x) => !proOnly(x))) {      // 프로 전용(도일 · 농산물 산지)은 무료판 도시 수에 넣지 않는다
    const ok = !want.length || want.includes(d.id) || want.includes(d.city);
    if (ok && !cities.includes(d.city)) cities.push(d.city);
  }
  return new Set(cities.slice(0, ctx.cfg.FREE_CITY_LIMIT));
}

// 정의마다 보이는 가장 최근 회차(무료판: 6시간 지연 + 그날 첫 회차)
// 하루 여러 번 발행: 「낮 회차」 = 오늘 · 내일만 다시 내는 회차(리드타임 1일 이하만 있는 회차). 저녁 정규 회차가 따로 있는 정의에만 해당한다.
// 무료판은 하루 1회(정규 회차)만 본다
function intradayCycles(ctx) {
  if (ctx._intra) return ctx._intra;
  const { iss } = index(ctx), maxLead = new Map(), hasFull = new Set();
  for (const i of iss) { if (i.horizon) continue; const k = i.definition_id + '|' + i.issued_at; maxLead.set(k, Math.max(maxLead.get(k) || 0, i.lead_days)); if (i.lead_days >= 2) hasFull.add(i.definition_id); }
  const out = new Set();
  for (const [k, m] of maxLead) if (m <= 1 && hasFull.has(k.split('|')[0])) out.add(k);
  return (ctx._intra = out);
}
function latestCycles(ctx) {
  const { iss } = index(ctx), free = ctx.plan === 'free', delay = ctx.cfg.FREE_DELAY_HOURS * HOUR, by = new Map();
  for (const i of iss) {
    const t = Date.parse(i.issued_at);
    if (t > ctx.now || (free && (t + delay > ctx.now || intradayCycles(ctx).has(i.definition_id + '|' + i.issued_at)))) continue;
    const cur = by.get(i.definition_id);
    if (!cur || i.issued_at > cur) by.set(i.definition_id, i.issued_at);
  }
  if (free) for (const [d, at] of by) {
    const day = at.slice(0, 10);
    const first = iss.filter((i) => i.definition_id === d && i.issued_at.slice(0, 10) === day && Date.parse(i.issued_at) + delay <= ctx.now && !intradayCycles(ctx).has(i.definition_id + '|' + i.issued_at)).reduce((m, i) => (i.issued_at < m ? i.issued_at : m), at);
    by.set(d, first);
  }
  return by;
}

// 누적 확률로 임의 구간 확률 — F(k) = P(판정 숫자 < k+1)
// P(X < v) — 눈금 step 이 1 이 아닌 도일 누적 확률도 같은 식으로(le[i] = P(X < from + (i+1)·step))
function pLess(cdf, v) { if (!cdf) return null; const st = cdf.step || 1; if (v <= cdf.from) return 0; const i = Math.floor((v - cdf.from) / st + 1e-9) - 1; return i < 0 ? 0 : i >= cdf.le.length ? 1 : cdf.le[i]; }
const cdfAt = (cdf, k) => pLess(cdf, k + 1);
function binFromCdf(cdf, b) {
  if (!cdf) return null;
  const hi = b.hi === null ? 1 : pLess(cdf, b.hi + 1), lo = b.lo === null ? 0 : pLess(cdf, b.lo);
  return Math.round(Math.max(0, hi - lo) * 1000) / 1000;
}
const topBins = (i, unit, n) => i.bins.map((b, k) => ({ k, p: b.p, text: binLabel(b, unit) })).sort((a, b) => b.p - a.p).slice(0, n);

// 오늘(둘러보기): 도시 한눈에(오늘 · 내일) + 확률표 카드(고른 리드타임)
function today(ctx) {
  const { iss, defs, defMap, ver } = index(ctx);
  const cyc = latestCycles(ctx);
  if (!cyc.size) return { tiles: [], cards: [], leads: [], lead: null, hidden: null, paused: [] };
  // 기간 합계(도일 · 강수량 · 적설): 정의마다 가장 최근 회차
  const current = iss.filter((i) => i.horizon && cyc.get(i.definition_id) === i.issued_at);
  // 하루 확률: 하루 여러 번 내므로 「대상일마다 가장 최근 발행」을 고른다. 「오늘 · 내일 · n일 뒤」 = 지금 그 지점의 지방 날짜 기준(발행 때 리드타임이 아니라)
  const { localDate } = require('./engine/tz');
  const freeP = ctx.plan === 'free', delayP = ctx.cfg.FREE_DELAY_HOURS * HOUR, intra = intradayCycles(ctx);
  // 무료판: 하루 1회 = 그날(UTC) 첫 정규 회차만
  const freeFirst = new Map();
  if (freeP) for (const i of iss) { if (i.horizon || intra.has(i.definition_id + '|' + i.issued_at)) continue; const k = i.definition_id + '|' + i.issued_at.slice(0, 10), c0 = freeFirst.get(k); if (!c0 || i.issued_at < c0) freeFirst.set(k, i.issued_at); }
  const eligible = (i) => { const t = Date.parse(i.issued_at); return !i.horizon && t <= ctx.now && (!freeP || (t + delayP <= ctx.now && freeFirst.get(i.definition_id + '|' + i.issued_at.slice(0, 10)) === i.issued_at)); };
  const latestByTarget = new Map();
  for (const i of iss) { if (!eligible(i)) continue; const k = i.definition_id + '|' + i.target_date, c0 = latestByTarget.get(k); if (!c0 || i.issued_at > c0.issued_at) latestByTarget.set(k, i); }
  // 묵은 발행은 싣지 않는다: 정의마다 가장 최근 정규(저녁) 회차와 그 뒤 낮 회차만
  const lastFull = new Map();
  for (const i of iss) { if (!eligible(i) || intra.has(i.definition_id + '|' + i.issued_at)) continue; const c0 = lastFull.get(i.definition_id); if (!c0 || i.issued_at > c0) lastFull.set(i.definition_id, i.issued_at); }
  const daily = [];
  for (const i of latestByTarget.values()) {
    if (i.issued_at < (lastFull.get(i.definition_id) || '')) continue;
    const d = defMap.get(i.definition_id), off = Math.round((Date.parse(i.target_date) - Date.parse(localDate(d.zone || { std: d.std_utc_offset_hours || 0, dst: null }, ctx.now))) / 864e5);
    if (off >= 0) daily.push({ i, off });
  }
  const leads = [...new Set(daily.map((x) => x.off))].sort((a, b) => a - b);
  const want = Number(ctx.q.lead);
  const lead = leads.includes(want) ? want : leads.includes(1) ? 1 : leads[0];
  const allowed = ctx.plan === 'free' ? freeCities(ctx) : null;
  const scoreMap = new Map(cells(ctx, 'all').map((c) => [c.definition_id + '|' + c.lead_days, c]));
  const order = new Map(defs.map((d, k) => [d.id, k]));
  const byDefLead = new Map(daily.map((x) => [x.i.definition_id + '|' + x.off, x.i]));
  const hiddenCities = new Set(), paused = [];
  const okCity = (d) => { if (allowed && !allowed.has(d.city)) { hiddenCities.add(d.city); return false; } return true; };

  // 도시 한눈에: 도시마다 변수(최고 · 최저)별 대표 정의 하나(레지스트리 순서 첫째)
  const tiles = [];
  for (const city of [...new Set(defs.filter((d) => ['tmax', 'tmin'].includes(d.variable)).map((d) => d.city))]) {
    const ds = defs.filter((d) => d.city === city && ['tmax', 'tmin'].includes(d.variable) && cyc.has(d.id)); if (!ds.length || !okCity(ds[0])) continue;
    const rows = [];
    for (const v of ['tmax', 'tmin']) {
      const d = ds.find((x) => x.variable === v); if (!d) continue;
      const by = {};
      for (const L of [0, 1]) {
        const i = byDefLead.get(d.id + '|' + L); if (!i) continue;
        const sc = scoreMap.get(d.id + '|' + i.lead_days);
        by[L] = { target_date: i.target_date, top: topBins(i, d.unit, 1)[0], q50: i.quantiles ? i.quantiles.q50 : null, locked: !!(i.method && i.method.lock !== null && i.method.lock !== undefined), signal: sc ? sc.signal : null };
      }
      rows.push({ variable: v, variable_label: VAR[v], definition_id: d.id, brief: d.brief || { ko: d.station, en: d.station }, unit: d.unit, by_lead: by });
    }
    if (rows.length) tiles.push({ city: { ko: ds[0].city_ko || city, en: city }, code: ds[0].station, rows });
  }

  // 확률표 카드
  const cards = [];
  for (let i of daily.filter((x) => x.off === lead).map((x) => x.i).sort((a, b) => order.get(a.definition_id) - order.get(b.definition_id))) {
    const d = defMap.get(i.definition_id);
    if (!okCity(d)) continue;
    const sc = scoreMap.get(i.definition_id + '|' + i.lead_days) || null;
    if (sc && sc.halted) { paused.push({ definition: defView(d), lead_days: i.lead_days, reason: sc.halt_reason }); continue; }
    if (d.presentation === 'occurrence') i = Object.assign({}, i, { bins: i.bins.slice().reverse() });
    cards.push({ definition_id: d.id, category: catOf(d), city: { ko: d.city_ko || d.city, en: d.city }, code: d.station, variable: d.variable, variable_label: VAR[d.variable], brief: d.brief || { ko: d.station, en: d.station },
      unit: d.unit, utc_offset_hours: d.std_utc_offset_hours || 0, country: d.country, proxy: !!d.proxy, presentation: d.presentation || 'bins',
      target_date: i.target_date, lead_days: lead, issue_lead_days: i.lead_days, issued_at: i.issued_at, top: d.presentation === 'occurrence' ? i.bins.map((b) => ({ p: b.p, text: binLabel(b, d.unit) })) : topBins(i, d.unit, 2), quantiles: i.quantiles || null,
      quantiles_text: i.quantiles ? { q50: fmtU(i.quantiles.q50, d.unit), q10: fmtU(i.quantiles.q10, d.unit), q90: fmtU(i.quantiles.q90, d.unit) } : null,
      bars: (d.presentation === 'thresholds' && i.exceed ? i.exceed.map((e) => ({ p: e.p, text: { ko: `${e.x}+`, en: `${e.x}+` } })) : i.bins.map((b) => ({ p: b.p, text: binLabel(b, d.unit) }))),
      exceed: i.exceed ? i.exceed.filter((e) => e.p > 0.02 && e.p < 0.98).slice(0, 2).map((e) => ({ x: e.x, p: e.p, text: { ko: `${e.x}°${d.unit} 이상`, en: `${e.x}°${d.unit} or above` } })) : null,
      lock: i.method && i.method.lock !== undefined ? i.method.lock : null, reference_only: i.lead_days > ctx.cfg.MAX_LEAD_DAYS,
      score: sc ? { bss: sc.bss, n: sc.n, signal: sc.signal } : null, sample_data: !!i.sample_data });
  }
  // 지난 발행 대비 변화(같은 정의 · 같은 대상일의 바로 앞 발행) — 「크게 바뀐 확률표」. 정보 그대로, 방향 제시 없음
  const prevOf = new Map();
  for (const x of iss) { if (!eligible(x)) continue; const k = x.definition_id + '|' + x.target_date; (prevOf.get(k) || prevOf.set(k, []).get(k)).push(x); }
  for (const c of cards) {
    const list = (prevOf.get(c.definition_id + '|' + c.target_date) || []).filter((x) => x.issued_at < c.issued_at).sort((a, b) => (a.issued_at < b.issued_at ? 1 : -1));
    const prev = list[0], cur = byDefLead.get(c.definition_id + '|' + c.lead_days); if (!prev || !cur) continue;
    const d = defMap.get(c.definition_id), occ = d.presentation === 'occurrence';
    let top = 0; cur.bins.forEach((b, k) => { if (b.p > cur.bins[top].p) top = k; });
    const tk = occ ? cur.bins.findIndex((b) => b.lo !== null && b.lo >= 1) : top;
    c.change = { prev_issued_at: prev.issued_at, dq50: cur.quantiles && prev.quantiles ? Math.round((cur.quantiles.q50 - prev.quantiles.q50) * 10) / 10 : null,
      dp: prev.bins[tk] ? Math.round((cur.bins[tk].p - prev.bins[tk].p) * 1000) / 1000 : null, bin: binLabel(cur.bins[tk], d.unit), p: cur.bins[tk].p, tol: tolOf(d) };
  }
  const movers = cards.filter((c) => c.change && ((c.change.dp !== null && Math.abs(c.change.dp) >= 0.05) || (c.change.dq50 !== null && Math.abs(c.change.dq50) >= c.change.tol)))
    .sort((a, b) => (Math.abs(b.change.dp || 0) + Math.abs(b.change.dq50 || 0) / (b.change.tol * 10)) - (Math.abs(a.change.dp || 0) + Math.abs(a.change.dq50 || 0) / (a.change.tol * 10))).slice(0, 6)
    .map((c) => ({ definition_id: c.definition_id, category: c.category, city: c.city, code: c.code, variable_label: c.variable_label, presentation: c.presentation, target_date: c.target_date, lead_days: c.lead_days, unit: c.unit,
      q50_text: c.quantiles_text ? c.quantiles_text.q50 : null, dq50: c.change.dq50, dq50_text: c.change.dq50 !== null ? fmtU(Math.abs(c.change.dq50), c.unit) : null, bin: c.change.bin, p: c.change.p, dp: c.change.dp, prev_issued_at: c.change.prev_issued_at }));
  // 도일 · 날씨 지수 카드(프로 등급부터): 정의마다 이번 기간 · 다음 기간
  // 기간 합계 카드(도일 · 강수량 · 적설 · 농산물 · 동아시아): 정의마다 이번 기간 · 다음 기간. 프로 전용 분류는 프로부터, 그 밖은 무료판 도시 걸름
  const ddDefs = defs.filter((d) => isPeriod(d) && cyc.has(d.id)), ddCards = [], lockedCats = new Set();
  for (const d of ddDefs) {
    if (proOnly(d) && !ddOpen(ctx)) { lockedCats.add(catOf(d)); continue; }
    if (!proOnly(d) && !okCity(d)) continue;
    for (const i of current.filter((x) => x.definition_id === d.id && x.horizon).sort((a, b) => (a.horizon === 'current' ? -1 : 1))) {
    const sc = scoreMap.get(d.id + '|' + keyOf(i)) || null;
    ddCards.push({ definition_id: d.id, city: { ko: d.city_ko || d.city, en: d.city }, code: d.components && d.components.length > 1 ? 'US6' : d.station.replace(/^K/, '').slice(0, 4), variable: d.variable, category: catOf(d), dd_kind: d.dd_kind || null, kind_label: d.kind_label || d.brief, period: i.period, period_kind: d.period, horizon: i.horizon,
      brief: d.brief, unit: d.unit, utc_offset_hours: d.std_utc_offset_hours || 0, country: d.country, target_date: i.target_date, issued_at: i.issued_at, top: topBins(i, d.unit, 2), quantiles: i.quantiles || null,
      bars: i.bins.map((b) => ({ p: b.p, text: binLabel(b, d.unit) })), presentation: d.presentation || 'bins',
      crops: d.crops || null, observed_days: i.method ? i.method.observed_days : null, remaining_days: i.method ? i.method.remaining_days : null, weights_note: d.weights_note || null, components: d.components ? d.components.length : 1, quantiles_text: i.quantiles ? { q50: fmtU(i.quantiles.q50, d.unit), q10: fmtU(i.quantiles.q10, d.unit), q90: fmtU(i.quantiles.q90, d.unit) } : null,
      score: sc ? { bss: sc.bss, n: sc.n, periods: sc.periods, signal: sc.signal } : null, sample_data: !!i.sample_data });
  }
  }
  const present = new Set(cards.map((c) => c.category).concat(ddCards.map((c) => c.category)));
  const variables = CAT_ORDER.filter((k) => present.has(k)).map((k) => ({ key: k, label: CAT[k], period: ddCards.some((c) => c.category === k) }));
  return {
    leads, lead, tiles, cards, paused, period_cards: ddCards, pro_locked: [...lockedCats].map((k) => ({ key: k, label: CAT[k] })),
    variables, movers,
    // 머리 숫자 띠: 이 판(지역 · 등급)에서 보이는 것만 센다. 채점은 공개 성적표와 같은 수(빠진 것 없이)
    stats: { definitions: defs.length, today_cards: cards.length + ddCards.length, scored: iss.filter((i) => ver.has(i.id)).length, categories: variables.length },
    cities: [...new Set(cards.map((c) => c.city.en))].map((en) => ({ en, ko: (cards.find((c) => c.city.en === en) || {}).city.ko })),
    hidden: hiddenCities.size ? { cities: hiddenCities.size } : null,
    free_rules: ctx.plan === 'free' ? { city_limit: ctx.cfg.FREE_CITY_LIMIT, per_day: 1, delay_hours: ctx.cfg.FREE_DELAY_HOURS } : null,
  };
}

// 확률표 자세히(정의 × 대상일): 중앙값과 변화 · 발행마다의 확률 흐름 · 구간표 · 누적 확률(구간 확률 계산) · 판정 규칙 · 성적 · 발행 기록 · 같은 날 다른 정의
function deal(ctx) {
  const { iss, defs, defMap, ver } = index(ctx);
  const free = ctx.plan === 'free', delay = ctx.cfg.FREE_DELAY_HOURS * HOUR;
  const cyc = latestCycles(ctx);
  let defId = typeof ctx.q.def === 'string' && defMap.has(ctx.q.def) ? ctx.q.def : null;
  if (!defId) defId = (defs.find((d) => cyc.has(d.id)) || defs[0]).id;
  const d = defMap.get(defId);
  if (proOnly(d) && !ddOpen(ctx)) return { locked: { reason: { ko: '도일 · 날씨 지수 · 농산물 산지는 프로 등급부터 열립니다.', en: 'Degree days, indices and crop regions open from the Pro plan.' } }, definition: defView(d) };
  if (free && !proOnly(d) && !freeCities(ctx).has(d.city)) return { locked: { reason: { ko: '무료판에서 열리지 않는 도시입니다.', en: 'This city is not open on the free plan.' } }, definition: defView(d) };
  const visible = (i) => { const t = Date.parse(i.issued_at); return t <= ctx.now && (!free || (t + delay <= ctx.now && !intradayCycles(ctx).has(i.definition_id + '|' + i.issued_at))); };
  const mine = iss.filter((i) => i.definition_id === defId && visible(i));
  let date = typeof ctx.q.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ctx.q.date) ? ctx.q.date : null;
  if (!date || !mine.some((i) => i.target_date === date)) {
    const cur = mine.filter((i) => i.issued_at === cyc.get(defId));
    date = (cur.find((i) => i.lead_days === 1) || cur[0] || mine[mine.length - 1] || {}).target_date || null;
  }
  let hist = mine.filter((i) => i.target_date === date).sort((a, b) => (a.issued_at < b.issued_at ? -1 : 1));
  if (free) { const seen = new Set(); hist = hist.filter((i) => { const day = i.issued_at.slice(0, 10); if (seen.has(day)) return false; seen.add(day); return true; }); }
  if (!hist.length) return { empty: true, definition: defView(d), target_date: date };
  const cur = hist[hist.length - 1], prev = hist.length > 1 ? hist[hist.length - 2] : null;
  const cs = cells(ctx, 'all').filter((c) => c.definition_id === defId);
  const cell = cs.find((c) => c.lead_days === keyOf(cur)) || null;
  const v = ver.get(cur.id);
  const compare = defs.filter((x) => x.id !== defId && x.city === d.city && x.variable === d.variable && (x.period || null) === (d.period || null)).map((x) => {
    const it = iss.filter((i) => i.definition_id === x.id && i.target_date === date && visible(i)).sort((a, b) => (a.issued_at < b.issued_at ? 1 : -1))[0];
    return it && it.quantiles ? { definition_id: x.id, brief: x.brief || { ko: x.station, en: x.station }, unit: x.unit, q10: it.quantiles.q10, q50: it.quantiles.q50, q90: it.quantiles.q90 } : null;
  }).filter(Boolean);
  if (cur.quantiles) compare.unshift({ definition_id: defId, brief: d.brief || { ko: d.station, en: d.station }, unit: d.unit, q10: cur.quantiles.q10, q50: cur.quantiles.q50, q90: cur.quantiles.q90, me: true });
  const body = {
    definition: defView(d), target_date: date,
    current: Object.assign(issuanceView(cur, d.unit), { cdf: cur.cdf || null, status: status(ctx, cur), period: cur.period || null, horizon: cur.horizon || null,
      observed_days: cur.method && cur.method.observed_days !== undefined ? cur.method.observed_days : null, remaining_days: cur.method && cur.method.remaining_days !== undefined ? cur.method.remaining_days : null }),
    change: prev && cur.quantiles && prev.quantiles ? { q50: Math.round((cur.quantiles.q50 - prev.quantiles.q50) * 10) / 10, since: prev.issued_at } : null,
    history: hist.map((i) => ({ id: i.id, issued_at: i.issued_at, lead_days: i.lead_days, horizon: i.horizon || null, q10: i.quantiles ? i.quantiles.q10 : null, q50: i.quantiles ? i.quantiles.q50 : null, q90: i.quantiles ? i.quantiles.q90 : null,
      probs: cur.bins.map((b) => binFromCdf(i.cdf, b)), fingerprint_sha256: i.fingerprint_sha256, status: status(ctx, i) })),
    score: cell ? { lead_days: cell.lead_days, horizon: cell.horizon || null, periods: cell.periods || null, bss: cell.bss, bss_raw: cell.bss_raw, brier: cell.brier, n: cell.n, mae: cell.mae, signal: cell.signal, raw_signal: cell.raw_signal } : null,
    score_row: cs.map((c) => ({ lead_days: c.lead_days, horizon: c.horizon || null, bss: c.bss, n: c.n, periods: c.periods || null, signal: c.signal })),
    verification: v ? { observed: v.observed, observed_source: v.observed_source, proxy: !!v.proxy, revision: v.revision || null, backfilled: !!v.backfilled } : null,
    compare: compare.length > 1 ? compare : [],
    compare_stats: compare.length > 1 ? diffStats(ctx, d, compare.filter((x) => !x.me).map((x) => x.definition_id)) : [],
    daily: cur.method && cur.method.daily ? cur.method.daily.map((x) => Object.assign({ text: fmtU(x.value, d.unit) }, x)) : null,
    other_dates: [...new Set(mine.filter((i) => i.issued_at === cyc.get(defId)).map((i) => i.target_date))].sort(),
  };
  if (ctx.layers.contract) {
    const cftcOnly = ctx.cfg.CONTRACT_VENUES === 'cftc';
    const rows = ctx.adapter.contractLinks().filter((c) => c.definition_id === defId && !c.settles_on_our_values && !d.kr_city && d.country !== 'KR' && (!cftcOnly || c.cftc_regulated === true));
    if (rows.length) body.contract_column = { label: CONTRACT_UI.column, note: CONTRACT_UI.note, unverified: CONTRACT_UI.unverified, rows: rows.map((c) => ({ definition_id: c.definition_id, venue: c.venue, series: c.series, verified_at: c.verified_at || null, note: c.note || '' })) };
  }
  return body;
}

function registry(ctx) {
  const { defs } = index(ctx);
  const body = { definitions: defs.map(defView) };
  if (ctx.layers.contract) {      // 미국판 · CONTRACT_LAYER=on 에서만. 한국 지점 · 우리 판정값 정산 계약은 어댑터 검사에서 막았고 여기서 한 번 더 뺀다. CONTRACT_VENUES=cftc 면 CFTC 규제 거래소 계약만
    const ok = new Set(defs.filter((d) => !d.kr_city && d.country !== 'KR').map((d) => d.id));
    const cftcOnly = ctx.cfg.CONTRACT_VENUES === 'cftc';
    body.contract_column = { label: CONTRACT_UI.column, note: CONTRACT_UI.note, unverified: CONTRACT_UI.unverified,
      rows: ctx.adapter.contractLinks().filter((c) => ok.has(c.definition_id) && !c.settles_on_our_values && (!cftcOnly || c.cftc_regulated === true))
        .map((c) => ({ definition_id: c.definition_id, venue: c.venue, series: c.series, verified_at: c.verified_at || null, sample: !!c.sample, note: c.note || '' })) };
  }
  return body;
}

function totals(ctx) {
  const { iss, ver } = index(ctx);
  const t = { issued: iss.length, scored: 0, pending: 0, missing: 0, orphan_verifications: 0 };
  const ids = new Set();
  for (const i of iss) { ids.add(i.id); t[status(ctx, i)]++; }
  for (const k of ver.keys()) if (!ids.has(k)) t.orphan_verifications++;
  return t;
}

function scorecard(ctx) {
  const season = ['DJF', 'MAM', 'JJA', 'SON'].includes(ctx.q.season) ? ctx.q.season : 'all';
  const { iss, ver, defMap } = index(ctx);
  const seasons = [...new Set(iss.filter((i) => ver.has(i.id)).map((i) => S.season(i.target_date)))].sort();
  const cs = cells(ctx, season);
  const judged = cs.filter((c) => !c.few && !c.reference_only && c.bss !== null);
  const backfilled = iss.filter((i) => ver.has(i.id) && ver.get(i.id).backfilled).map((i) => {
    const v = ver.get(i.id), d = defMap.get(i.definition_id);
    return { issuance_id: i.id, station: d.station, brief: d.brief || { ko: d.station, en: d.station }, target_date: i.target_date, lead_days: i.lead_days, observed: v.observed, unit: d.unit, brier: v.brier, abs_error: v.abs_error };
  });
  const rawAvail = cs.filter((c) => c.bss_raw !== null);
  return { season, seasons, baseline: ctx.cfg.BASELINE_NAME, raw_baseline: ctx.cfg.RAW_BASELINE_NAME, few_threshold: ctx.cfg.FEW_SAMPLES, halt_weeks: ctx.cfg.HALT_WEEKS,
    summary: {
      cells: cs.length, judged: judged.length, bss_positive: judged.filter((c) => c.bss > 0).length, target_share: ctx.cfg.BSS_POSITIVE_TARGET,
      raw_positive: rawAvail.filter((c) => c.bss_raw > 0).length, raw_cells: rawAvail.length, few: cs.filter((c) => c.few).length, halted: cs.filter((c) => c.halted).length,
      share_signal: G.shareSignal(judged.filter((c) => c.bss > 0).length, judged.length, ctx.cfg.BSS_POSITIVE_TARGET),
    },
    cells: cs, backfilled, totals: totals(ctx) };
}

function archive(ctx) {
  const { iss, ver, defMap } = index(ctx);
  const free = ctx.plan === 'free';
  const lim = Math.min(400, Math.max(1, Number(ctx.q.limit) || 60)), off = Math.max(0, Number(ctx.q.offset) || 0);
  const def = typeof ctx.q.def === 'string' && defMap.has(ctx.q.def) ? ctx.q.def : null;
  const list = iss.filter((i) => Date.parse(i.issued_at) <= ctx.now && (!def || i.definition_id === def)).sort((a, b) => (a.issued_at < b.issued_at ? 1 : a.issued_at > b.issued_at ? -1 : a.definition_id.localeCompare(b.definition_id) || a.lead_days - b.lead_days));
  const items = list.slice(off, off + lim).map((i) => {
    const st = status(ctx, i), d = defMap.get(i.definition_id), v = ver.get(i.id);
    // 지문은 발행 즉시 공개. 무료판은 확률을 채점 뒤에 연다(지금 카드의 도시 걸름을 우회하지 않게) — 열면 누구나 지문을 다시 계산할 수 있다
    const open = !free || st === 'scored';
    const base = issuanceView(i, d.unit);
    const out = Object.assign(base, { station: d.station, brief: d.brief || { ko: d.station, en: d.station }, status: st, fingerprint_ok: verifyFingerprint(i),
      withheld: open ? null : 'until_scored', hashed: open ? issuanceBody(i) : null,
      verification: v ? { observed: v.observed, observed_source: v.observed_source, proxy: !!v.proxy, brier: v.brier, rps: v.rps, abs_error: v.abs_error, backfilled: !!v.backfilled, revision: v.revision || null } : null });
    if (!open) { out.bins = null; out.quantiles = null; delete out.exceed; delete out.method; }
    return out;
  });
  // 하루 묶음 지문(머클 루트): 그날 낸 모든 발행(이 판에서 보이는 것)으로 계산 — 쪽마다 같은 값. 발행마다 포함 증명을 싣는다
  // 루트는 판(지역 · 등급)과 무관하게 「그날 낸 모든 발행」으로 계산한다 — 체인에 남기는 값과 어느 판에서 보든 같아야 한다(해시만 쓰므로 걸러진 내용은 드러나지 않는다)
  const L = LEDGER.daily(ctx.adapter.issuances().filter((i) => Date.parse(i.issued_at) <= ctx.now));
  const todayUtc = new Date(ctx.now).toISOString().slice(0, 10);
  items.forEach((it) => { const pr = L.proofs.get(it.id); if (pr) it.inclusion = pr; });
  // 블록체인 기록: 루트가 지금 계산과 같을 때만 「기록됨」(다르면 「불일치」 — 발행이 바뀌었거나 기록이 틀림)
  const anc = new Map(((ctx.adapter.anchors && ctx.adapter.anchors()) || []).map((a) => [a.date, a]));
  const days = L.days.slice(0, 14).map((d) => { const a = anc.get(d.date); return Object.assign({ memo: LEDGER.memoOf(d), closed: d.date < todayUtc }, d, a ? { anchor: { chain: a.chain, network: a.network, tx_hash: a.tx_hash, recorded_at: a.recorded_at, match: a.root === d.root } } : {}); });
  return { total: list.length, offset: off, limit: lim, definition: def, items, corrections: ctx.adapter.corrections(),
    ledger: { adapter: ctx.cfg.LEDGER_ADAPTER, chain: ctx.cfg.LEDGER_ADAPTER === 'chain' ? { name: ctx.cfg.LEDGER_CHAIN, network: ctx.cfg.LEDGER_NETWORK, account: ctx.cfg.LEDGER_ACCOUNT || null, memo_type: LEDGER.MEMO_TYPE } : null,
      published: days.some((d) => d.anchor && d.anchor.match), days, rule: { ko: '잎 = 발행 지문(발행 아이디 순), 부모 = SHA-256(왼쪽 ‖ 오른쪽), 홀수면 마지막을 한 번 더', en: 'Leaves = issue fingerprints (by issue id), parent = SHA-256(left ‖ right), last one repeated when odd' } } };
}
// 같은 도시 · 같은 변수의 다른 판정 자료와 관측값 차이(대상일이 같은 채점끼리) — 「판정 자료 차이 통계」
function diffStats(ctx, d, otherIds) {
  const { iss, ver, defMap } = index(ctx);
  const obsBy = (id) => { const m = new Map(); for (const i of iss) { if (i.definition_id !== id) continue; const v = ver.get(i.id); if (v && Number.isFinite(v.observed) && !m.has(i.target_date)) m.set(i.target_date, v.observed); } return m; };
  const me = obsBy(d.id), out = [];
  for (const id of otherIds) {
    const o = defMap.get(id); if (!o || o.unit !== d.unit) continue;
    const om = obsBy(id), diffs = [];
    for (const [date, v] of me) if (om.has(date)) diffs.push(om.get(date) - v);
    if (diffs.length < 5) continue;
    const mean = diffs.reduce((a, b) => a + b, 0) / diffs.length, sd = Math.sqrt(diffs.reduce((a, b) => a + (b - mean) ** 2, 0) / diffs.length);
    const same = diffs.filter((x) => Math.abs(x) < 0.5).length / diffs.length;
    out.push({ definition_id: id, brief: o.brief || { ko: o.station, en: o.station }, n: diffs.length, mean: Math.round(mean * 100) / 100, sd: Math.round(sd * 100) / 100, same_share: Math.round(same * 1000) / 1000, unit: d.unit });
  }
  return out;
}

// 내부 지표 — 내부판 관리자(미리보기 아님)에게만. 처리기(api/kpi.js)가 문맥을 확인한다
function kpi(ctx) {
  const { defMap, defs } = index(ctx), target = ctx.cfg.TARGET_HIT_RATE, metric = ctx.cfg.PRIMARY_HIT_METRIC;
  const rows = [];
  for (const [k, entries] of entriesBy(ctx, 'all')) {
    const [defId, lead] = k.split('|'), d = defMap.get(defId), h = S.hitStats(entries, tolOf(d));
    const sig = {}; for (const m of ['top', 'near', 'within_tol']) sig[m] = G.hitSignal(h[m], target);
    rows.push(Object.assign({ definition_id: defId, brief: d.brief || { ko: d.station, en: d.station }, unit: d.unit, tolerance: tolOf(d), lead_days: Number(lead), group: isPeriod(d) ? 'period' : 'daily', horizon: isPeriod(d) ? (Number(lead) === 0 ? 'current' : 'next') : null, period_kind: d.period || null, signals: sig }, h));
  }
  const order = new Map(defs.map((d, i) => [d.id, i]));
  rows.sort((a, b) => order.get(a.definition_id) - order.get(b.definition_id) || a.lead_days - b.lead_days);
  const leads = [...new Set(rows.filter((r) => r.group === 'daily').map((r) => r.lead_days))].sort((a, b) => a - b);
  const byLead = leads.map((L) => { const rs = rows.filter((r) => r.group === 'daily' && r.lead_days === L), m = rs.filter((r) => r[metric] !== null && r[metric] >= target).length; return { lead_days: L, cells: rs.length, meeting: m, signal: G.allSignal(m, rs.length) }; });
  let through = null;      // 리드타임을 짧은 것부터 보며 모든 칸이 목표 이상인 마지막 리드타임
  for (const x of byLead) { if (x.cells && x.meeting === x.cells) through = x.lead_days; else break; }
  // 발행 시각별(하루 여러 번 발행) — 기온 정의의 오늘 · 내일을 지방표준시 발행 시각 묶음으로: 아침에 낸 「오늘」이 진짜 시험이다(저녁 회차는 이미 관측이 거의 끝남)
  const cyc = new Map(), bucket = (h) => (h < 8 ? 6 : h < 12 ? 10 : h < 15 ? 14 : 18);
  for (const [k, entries] of entriesBy(ctx, 'all')) {
    const [defId, lead] = k.split('|'), d = defMap.get(defId);
    if (!['tmax', 'tmin'].includes(d.variable) || Number(lead) > 1) continue;
    const byH = new Map();
    for (const e of entries) { const h = bucket(((new Date(e.iss.issued_at).getUTCHours() + (d.std_utc_offset_hours || 0)) % 24 + 24) % 24); (byH.get(h) || byH.set(h, []).get(h)).push(e); }
    for (const [h, es] of byH) {
      const st = S.hitStats(es, tolOf(d)), kk = lead + '|' + h, c = cyc.get(kk) || { lead_days: Number(lead), hour: h, n: 0, within_tol: 0, top: 0, cover80: 0 };
      c.n += st.n; for (const m of ['within_tol', 'top', 'cover80']) c[m] += (st[m] || 0) * st.n;
      cyc.set(kk, c);
    }
  }
  const byCycle = [...cyc.values()].sort((a, b) => a.lead_days - b.lead_days || a.hour - b.hour).map((c) => { const r = (m) => Math.round((c[m] / c.n) * 1000) / 1000; return { lead_days: c.lead_days, hour: c.hour, n: c.n, within_tol: r('within_tol'), top: r('top'), cover80: r('cover80'), signal: G.hitSignal(r(metric === 'top' ? 'top' : 'within_tol'), target) }; });
  return { target, metric, rows, by_lead: byLead, by_cycle: byCycle, all_cells_meet_through: through,
    notes: {
      ko: ['내부 지표입니다. 공개 화면 · 메일 · API 에는 내지 않습니다(공개 성적은 채점 지표로만).', '구간 폭은 정의마다 고정 — 목표를 맞추려고 넓히지 않습니다.', 'cover80 은 80% 근처가 맞는 값입니다(넘으면 너무 넓게, 모자라면 너무 좁게 낸 것).', '시뮬레이션 값입니다. 실제 예보지수 API 를 붙인 뒤 다시 잽니다.'],
      en: ['Internal metric. Never shown on public pages, emails or API (public skill is reported with scoring metrics only).', 'Range widths are fixed per definition and never widened to reach the target.', 'cover80 should sit near 80% (above = too wide, below = too narrow).', 'Simulated values; re-measure once the real forecast API is connected.'] } };
}

function plans(ctx) {
  const c = ctx.cfg;
  return {
    plans: c.PLANS.map((p) => ({ key: p.key, name: p.name, month_usd: p.month_usd, year_usd: p.year_usd, quote: !!p.quote, items: p.items })),
    draft_label: c.EDITION === 'internal' && c.PLANS_DRAFT,      // 「(안)」 표시는 내부판만
    rules: { flat_fee_only: true, annual_months: 10, trial_days: 7, notice_before_paid: true, separate_consent_days: 30, cancel_same_channel: true, yearly_renewal_notice: true, no_prechecked_consent: true },
    payment: { connected: false },
  };
}

// 15일 전망(가스 소비 가중 난방 도일) — 날짜별 예보 평균 · 평년 · 지난 발행 대비, 15일 합계 분포, 발행마다 변화.
// 날씨 지표 그대로(정산지수 · 계약 가치로 바꾸지 않는다). 프로 등급부터 · 한국판은 KR_DEGREE_DAY 가 켜져야(도일 정의가 걸러지면 available:false)
function outlook(ctx) {
  // 한국판은 도일 화면 설정(KR_DEGREE_DAY)이 켜져야 이 화면을 연다 — 강수 15일만 따로 열지 않는다(화면 전체를 한 묶음으로)
  if (ctx.region === 'KR' && !ctx.cfg.KR_DEGREE_DAY) return { available: false };
  const { iss, defs } = index(ctx), list = defs.filter((d) => d.period === 'd15');
  if (!list.length) return { available: false };
  if (!ddOpen(ctx)) return { available: true, locked: { reason: { ko: '도일 · 날씨 지수는 프로 등급부터 열립니다.', en: 'Degree days and indices open from the Pro plan.' } } };
  const d = list.find((x) => x.id === ctx.q.def) || list[0];
  const mine = iss.filter((i) => i.definition_id === d.id && Date.parse(i.issued_at) <= ctx.now).sort((a, b) => (a.issued_at < b.issued_at ? -1 : 1));
  if (!mine.length) return { available: true, empty: true };
  const r1 = (x) => Math.round(x * 10) / 10, daysOf = (i) => (i.method && i.method.daily) || [], sum = (a, k) => r1(a.reduce((s, x) => s + x[k], 0));
  const diffCommon = (a, b) => { const pm = new Map(daysOf(b).map((x) => [x.date, x.value])), cm = daysOf(a).filter((x) => pm.has(x.date)); return { days: cm.length, total: r1(cm.reduce((s, x) => s + x.value - pm.get(x.date), 0)) }; };
  const cur = mine[mine.length - 1], prev = mine[mine.length - 2] || null, pm = prev ? new Map(daysOf(prev).map((x) => [x.date, x.value])) : new Map();
  const days = daysOf(cur).map((x, k) => ({ date: x.date, day: k + 1, value: x.value, normal: x.normal, vs_normal: r1(x.value - x.normal), prev: pm.has(x.date) ? pm.get(x.date) : null, change: pm.has(x.date) ? r1(x.value - pm.get(x.date)) : null }));
  const part = (a, b) => { const s = days.slice(a, b); return { from: s[0].date, to: s[s.length - 1].date, value: sum(s, 'value'), normal: sum(s, 'normal') }; };
  const base = Math.max(0, mine.length - 12);
  const runs = mine.slice(base).map((i, k) => { const ds = daysOf(i), tot = sum(ds, 'value'), nor = sum(ds, 'normal'), p = mine[base + k - 1];
    return { issued_at: i.issued_at, from: i.period.start, to: i.period.end, total: tot, normal: nor, vs_normal: r1(tot - nor), change: p ? diffCommon(i, p) : null, q10: i.quantiles.q10, q90: i.quantiles.q90 }; }).reverse();
  const cell = cells(ctx, 'all').find((c) => c.definition_id === d.id) || null;
  const total = sum(days, 'value'), normal = sum(days, 'normal');
  const OG = { energy: { ko: '에너지', en: 'Energy' }, asia: { ko: '동아시아', en: 'East Asia' }, ag: { ko: '농산물 산지', en: 'Crop regions' } };
  const options = list.map((x) => ({ id: x.id, group: catOf(x), group_label: OG[catOf(x)] || CAT[catOf(x)], city: { ko: x.city_ko || x.city, en: x.city }, what: x.kind_label || (x.precip_kind ? { ko: '강수량', en: 'Precipitation' } : VAR[x.variable]), weighted: !!x.weights_note }));
  return { available: true, definition: defView(d), options, issued_at: cur.issued_at, period: cur.period, unit: d.unit,
    kind: d.dd_kind || (d.precip_kind ? 'precip' : null), display: UNITS[d.unit] ? { scale: UNITS[d.unit].s, decimals: UNITS[d.unit].d, label: UNITS[d.unit].l.trim() } : null,
    total: { mean: total, normal, vs_normal: r1(total - normal), vs_normal_pct: normal > 0 ? Math.round(((total - normal) / normal) * 1000) / 10 : null, q10: cur.quantiles.q10, q50: cur.quantiles.q50, q90: cur.quantiles.q90 },
    change: prev ? Object.assign({ prev_issued_at: prev.issued_at }, diffCommon(cur, prev)) : null,
    week1: part(0, 7), week2: part(7, days.length), days, runs,
    bins: cur.bins.map((b) => ({ p: b.p, text: binLabel(b, d.unit) })),
    score: cell ? { bss: cell.bss, n: cell.n, periods: cell.periods || null, signal: cell.signal } : null, sample_data: !!cur.sample_data, issues: mine.length };
}

function session(ctx) {
  return { residence: ctx.residence, regions: ['KR', 'US', 'EU', 'SG', 'OTHER'], plan_keys: ctx.cfg.PLANS.map((p) => p.key), degree_day_screen: !(ctx.region === 'KR' && !ctx.cfg.KR_DEGREE_DAY) && index(ctx).defs.some((d) => d.period === 'd15'),
    internal_kpi: ctx.cfg.EDITION === 'internal' && ctx.admin && !ctx.preview };
}

module.exports = { outlook, deal, cdfAt, binFromCdf, today, registry, scorecard, archive, kpi, plans, session, totals, status, cells, defView, binLabel, freeCities, index, latestCycles };
