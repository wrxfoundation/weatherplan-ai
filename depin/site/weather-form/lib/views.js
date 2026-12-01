'use strict';
// 화면용 자료 만들기. 요금제 걸름(무료: 카드 3개 도시 · 하루 1회 · 6시간 지연)과 지역판 걸름은 모두 여기서, 서버에서 한다.
// 이 파일이 내는 글에는 방향 · 권유 낱말이 없다(빌드 관문이 모든 판 × 요금제의 응답을 검사한다).
const S = require('./scoring');
const G = require('./signals');
const { CONTRACT_UI } = require('./copy');
const { verifyFingerprint, issuanceBody } = require('./canon');

const VAR = { tmax: { ko: '최고기온', en: 'Daily high' }, tmin: { ko: '최저기온', en: 'Daily low' }, precip: { ko: '강수량', en: 'Precipitation' }, hdd: { ko: '난방 도일', en: 'Heating degree days' }, cdd: { ko: '냉방 도일', en: 'Cooling degree days' } };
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
  F_int: { ko: '°F 정수', en: 'Whole °F' }, C_tenth_to_F_int: { ko: '°C 소수 첫째 자리 → °F 정수', en: '°C to one decimal → whole °F' },
  C_whole: { ko: '°C 정수', en: 'Whole °C' }, F_tenth: { ko: '°F 소수 첫째 자리', en: '°F to one decimal' }, C_tenth: { ko: '°C 소수 첫째 자리', en: '°C to one decimal' },
};
const gloss = (v) => GLOSS[v] || { ko: String(v), en: String(v) };
const SOURCE_KO = { 'NWS Daily Climate Report (CLI)': 'NWS 기후보고(CLI)', 'Wunderground daily history (KLGA)': 'Wunderground 일 이력(KLGA)', 'NOAA RTMA hourly analysis (2.5 km)': 'NOAA RTMA 시간별 분석(2.5km)', 'Daily history (LFPB)': '일 이력(LFPB)' };
const HOUR = 3600e3;
const tolOf = (d) => (Number.isFinite(d.tolerance) ? d.tolerance : d.unit === 'C' ? 1 : 2);

function index(ctx) {
  if (ctx._ix) return ctx._ix;
  const a = ctx.adapter;
  const defs = a.definitions(), defMap = new Map(defs.map((d) => [d.id, d]));
  const ver = new Map(a.verifications().map((v) => [v.issuance_id, v]));
  return (ctx._ix = { defs, defMap, ver, iss: a.issuances() });
}

// 채점 기한: 정의의 하루가 끝난 뒤 VERIFY_GRACE_HOURS
function dueAt(iss, def, cfg) {
  const { windowFor } = require('./engine/tz');
  const zone = def.zone || { std: def.std_utc_offset_hours || 0, dst: null };
  const w = def.day_window ? windowFor(zone, def.day_window, iss.target_date) : [0, Date.parse(iss.target_date + 'T00:00:00Z') + 864e5 - (def.std_utc_offset_hours || 0) * HOUR];
  return w[1] + cfg.VERIFY_GRACE_HOURS * HOUR;
}
function status(ctx, iss) {
  const { ver, defMap } = index(ctx);
  if (ver.has(iss.id)) return 'scored';
  return ctx.now < dueAt(iss, defMap.get(iss.definition_id), ctx.cfg) ? 'pending' : 'missing';
}

function binLabel(b, unit) {
  const u = '°' + unit;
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
    line: {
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
    const k = i.definition_id + '|' + i.lead_days;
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
  for (const d of defs) {
    const ok = !want.length || want.includes(d.id) || want.includes(d.city);
    if (ok && !cities.includes(d.city)) cities.push(d.city);
  }
  return new Set(cities.slice(0, ctx.cfg.FREE_CITY_LIMIT));
}

// 정의마다 보이는 가장 최근 회차(무료판: 6시간 지연 + 그날 첫 회차)
function latestCycles(ctx) {
  const { iss } = index(ctx), free = ctx.plan === 'free', delay = ctx.cfg.FREE_DELAY_HOURS * HOUR, by = new Map();
  for (const i of iss) {
    const t = Date.parse(i.issued_at);
    if (t > ctx.now || (free && t + delay > ctx.now)) continue;
    const cur = by.get(i.definition_id);
    if (!cur || i.issued_at > cur) by.set(i.definition_id, i.issued_at);
  }
  if (free) for (const [d, at] of by) {
    const day = at.slice(0, 10);
    const first = iss.filter((i) => i.definition_id === d && i.issued_at.slice(0, 10) === day && Date.parse(i.issued_at) + delay <= ctx.now).reduce((m, i) => (i.issued_at < m ? i.issued_at : m), at);
    by.set(d, first);
  }
  return by;
}

function today(ctx) {
  const { iss, defs, defMap } = index(ctx);
  const cyc = latestCycles(ctx);
  if (!cyc.size) return { cycles: [], leads: [], lead: null, groups: [], hidden: null, paused: [] };
  const current = iss.filter((i) => cyc.get(i.definition_id) === i.issued_at);
  const leads = [...new Set(current.map((i) => i.lead_days))].sort((a, b) => a - b);
  const want = Number(ctx.q.lead);
  const lead = leads.includes(want) ? want : leads.includes(1) ? 1 : leads[0];
  const allowed = ctx.plan === 'free' ? freeCities(ctx) : null;
  const scoreMap = new Map(cells(ctx, 'all').map((c) => [c.definition_id + '|' + c.lead_days, c]));
  const order = new Map(defs.map((d, i) => [d.id, i]));
  const groups = new Map(), paused = [], hiddenCities = new Set();
  for (const i of current.filter((x) => x.lead_days === lead).sort((a, b) => order.get(a.definition_id) - order.get(b.definition_id))) {
    const d = defMap.get(i.definition_id);
    if (allowed && !allowed.has(d.city)) { hiddenCities.add(d.city); continue; }
    const sc = scoreMap.get(i.definition_id + '|' + i.lead_days) || null;
    if (sc && sc.halted) { paused.push({ definition: defView(d), lead_days: i.lead_days, reason: sc.halt_reason }); continue; }
    const gk = d.city + '|' + i.target_date + '|' + d.variable;
    if (!groups.has(gk)) groups.set(gk, { city: { ko: d.city_ko || d.city, en: d.city }, target_date: i.target_date, variable_label: VAR[d.variable], unit: d.unit, lead_days: lead, cards: [], compare: [] });
    const g = groups.get(gk);
    let top = 0; i.bins.forEach((b, k) => { if (b.p > i.bins[top].p) top = k; });
    g.cards.push({ definition: defView(d), issuance: issuanceView(i, d.unit), top_index: top, reference_only: i.lead_days > ctx.cfg.MAX_LEAD_DAYS,
      score: sc ? { lead_days: sc.lead_days, bss: sc.bss, bss_raw: sc.bss_raw, brier: sc.brier, n: sc.n, few: sc.few, mae: sc.mae, signal: sc.signal, raw_signal: sc.raw_signal } : null });
    if (i.quantiles) g.compare.push({ definition_id: d.id, brief: d.brief || { ko: d.station, en: d.station }, unit: d.unit, q10: i.quantiles.q10, q50: i.quantiles.q50, q90: i.quantiles.q90 });
  }
  return {
    cycles: [...cyc.entries()].map(([definition_id, issued_at]) => ({ definition_id, issued_at })), leads, lead,
    groups: [...groups.values()], paused,
    hidden: hiddenCities.size ? { cities: hiddenCities.size } : null,
    free_rules: ctx.plan === 'free' ? { city_limit: ctx.cfg.FREE_CITY_LIMIT, per_day: 1, delay_hours: ctx.cfg.FREE_DELAY_HOURS } : null,
  };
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
  return { total: list.length, offset: off, limit: lim, definition: def, items, corrections: ctx.adapter.corrections(), ledger: { adapter: ctx.cfg.LEDGER_ADAPTER } };
}

// 내부 지표 — 내부판 관리자(미리보기 아님)에게만. 처리기(api/kpi.js)가 문맥을 확인한다
function kpi(ctx) {
  const { defMap, defs } = index(ctx), target = ctx.cfg.TARGET_HIT_RATE, metric = ctx.cfg.PRIMARY_HIT_METRIC;
  const rows = [];
  for (const [k, entries] of entriesBy(ctx, 'all')) {
    const [defId, lead] = k.split('|'), d = defMap.get(defId), h = S.hitStats(entries, tolOf(d));
    const sig = {}; for (const m of ['top', 'near', 'within_tol']) sig[m] = G.hitSignal(h[m], target);
    rows.push(Object.assign({ definition_id: defId, brief: d.brief || { ko: d.station, en: d.station }, unit: d.unit, tolerance: tolOf(d), lead_days: Number(lead), signals: sig }, h));
  }
  const order = new Map(defs.map((d, i) => [d.id, i]));
  rows.sort((a, b) => order.get(a.definition_id) - order.get(b.definition_id) || a.lead_days - b.lead_days);
  const leads = [...new Set(rows.map((r) => r.lead_days))].sort((a, b) => a - b);
  const byLead = leads.map((L) => { const rs = rows.filter((r) => r.lead_days === L), m = rs.filter((r) => r[metric] !== null && r[metric] >= target).length; return { lead_days: L, cells: rs.length, meeting: m, signal: G.allSignal(m, rs.length) }; });
  let through = null;      // 리드타임을 짧은 것부터 보며 모든 칸이 목표 이상인 마지막 리드타임
  for (const x of byLead) { if (x.cells && x.meeting === x.cells) through = x.lead_days; else break; }
  return { target, metric, rows, by_lead: byLead, all_cells_meet_through: through,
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

function session(ctx) {
  return { residence: ctx.residence, regions: ['KR', 'US', 'EU', 'SG', 'OTHER'], plan_keys: ctx.cfg.PLANS.map((p) => p.key), degree_day_screen: false,
    internal_kpi: ctx.cfg.EDITION === 'internal' && ctx.admin && !ctx.preview };
}

module.exports = { today, registry, scorecard, archive, kpi, plans, session, totals, status, cells, defView, binLabel, freeCities, index, latestCycles };
