'use strict';
// 화면용 자료 만들기. 요금제 걸름(무료: 카드 3개 도시 · 하루 1회 · 6시간 지연)과 지역판 걸름은 모두 여기서, 서버에서 한다.
// 이 파일이 내는 글에는 방향 · 권유 낱말이 없다(빌드 관문이 모든 판 × 요금제의 응답을 검사한다).
const S = require('./scoring');
const { CONTRACT_UI } = require('./copy');

const VAR = { tmax: { ko: '최고기온', en: 'Daily high' }, tmin: { ko: '최저기온', en: 'Daily low' }, precip: { ko: '강수량', en: 'Precipitation' }, hdd: { ko: '난방 도일', en: 'Heating degree days' }, cdd: { ko: '냉방 도일', en: 'Cooling degree days' } };
const GLOSS = {
  local_standard_time: { ko: '지방표준시 하루', en: 'Local standard time day' },
  integer: { ko: '정수', en: 'Integer' },
  'first CLI after day end': { ko: '하루가 끝난 뒤 처음 나온 기후보고(CLI)', en: 'First CLI after the day ends' },
  'revisions after finalization ignored': { ko: '확정 뒤 수정은 반영하지 않음', en: 'Revisions after finalization are ignored' },
};
const gloss = (v) => GLOSS[v] || { ko: v, en: v };
const SOURCE_KO = { 'NWS Daily Climate Report (CLI)': 'NWS 기후보고(CLI)' };
const HOUR = 3600e3;

function index(ctx) {
  if (ctx._ix) return ctx._ix;
  const a = ctx.adapter;
  const defs = a.definitions(), defMap = new Map(defs.map((d) => [d.id, d]));
  const ver = new Map(a.verifications().map((v) => [v.issuance_id, v]));
  return (ctx._ix = { defs, defMap, ver, iss: a.issuances() });
}

// 채점 기한: 대상일(지방표준시)이 끝난 뒤 VERIFY_GRACE_HOURS. 그 전이면 「정산 전」이 아니라 「채점 전」으로 부른다
function dueAt(iss, def, cfg) {
  const dayEndUtc = Date.parse(iss.target_date + 'T00:00:00Z') + 864e5 - (def.std_utc_offset_hours || 0) * HOUR;
  return dayEndUtc + cfg.VERIFY_GRACE_HOURS * HOUR;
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
  return {
    id: d.id, city: { ko: d.city_ko || d.city, en: d.city }, station: d.station, station_name: { ko: d.station_name_ko || d.station_name, en: d.station_name },
    variable: d.variable, variable_label: v, unit: d.unit, country: d.country, utc_offset_hours: d.std_utc_offset_hours || 0,
    rounding: rnd, day_window: gloss(d.day_window), finalized_at_rule: gloss(d.finalized_at_rule), revision_rule: gloss(d.revision_rule),
    source_report: src, notes: d.notes || null,
    // 카드 한 줄: 「뉴욕 센트럴파크 · 최고기온 · NWS 기후보고(CLI) 기준 · 정수 °F」
    line: {
      ko: `${d.city_ko || d.city} ${d.station_name_ko || d.station_name}(${d.station}) · ${v.ko} · ${src.ko} 기준 · ${rnd.ko} °${d.unit}`,
      en: `${d.city} ${d.station_name} (${d.station}) · ${v.en} · per ${src.en} · ${rnd.en} °${d.unit}`,
    },
  };
}

// 지점 × 리드타임(× 계절) 칸 성적 — 낸 확률은 하나도 빼지 않는다(채점된 것 전부)
function cells(ctx, seasonKey) {
  const { iss, ver, defMap } = index(ctx);
  const groups = new Map();
  for (const i of iss) {
    const v = ver.get(i.id); if (!v) continue;
    if (seasonKey && seasonKey !== 'all' && S.season(i.target_date) !== seasonKey) continue;
    const k = i.definition_id + '|' + i.lead_days;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push({ iss: i, observed: v.observed, backfilled: !!v.backfilled, ref_probs: ctx.adapter.climatology(i.definition_id, i.target_date, i.bins) });
  }
  const out = [];
  for (const [k, entries] of groups) {
    const [defId, lead] = k.split('|');
    const d = defMap.get(defId), st = S.cellStats(entries, { few: ctx.cfg.FEW_SAMPLES }), wk = S.weeklyHalt(entries, ctx.cfg.HALT_WEEKS);
    out.push(Object.assign({ definition_id: defId, station: d.station, city: { ko: d.city_ko || d.city, en: d.city }, unit: d.unit, lead_days: Number(lead),
      reference_only: Number(lead) > ctx.cfg.MAX_LEAD_DAYS, backfilled_n: entries.filter((e) => e.backfilled).length,
      halted: wk.halted, halt_reason: wk.halted ? { ko: `기준선 대비 성적(BSS)이 ${ctx.cfg.HALT_WEEKS}주 연속 0 미만이어서 이 칸의 발행을 멈췄습니다.`, en: `Issuing paused: skill score (BSS) below 0 for ${ctx.cfg.HALT_WEEKS} weeks in a row.` } : null,
      weekly: wk.weekly }, st));
  }
  const order = new Map(index(ctx).defs.map((d, i) => [d.id, i]));
  return out.sort((a, b) => order.get(a.definition_id) - order.get(b.definition_id) || a.lead_days - b.lead_days);
}

function issuanceView(i, unit) {
  return { id: i.id, definition_id: i.definition_id, target_date: i.target_date, issued_at: i.issued_at, lead_days: i.lead_days, model_version: i.model_version,
    sample_data: !!i.sample_data, fingerprint_sha256: i.fingerprint_sha256, ledger_ref: i.ledger_ref,
    bins: i.bins.map((b) => Object.assign({}, b, { text: binLabel(b, unit) })) };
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

function today(ctx) {
  const { iss, defs, defMap } = index(ctx);
  const free = ctx.plan === 'free', delay = ctx.cfg.FREE_DELAY_HOURS * HOUR;
  const visible = iss.filter((i) => Date.parse(i.issued_at) <= ctx.now && (!free || Date.parse(i.issued_at) + delay <= ctx.now));
  if (!visible.length) return { cycle: null, cards: [], hidden: null, paused: [] };
  let cycleAt = visible.reduce((m, i) => (i.issued_at > m ? i.issued_at : m), '');
  if (free) {      // 하루 1회: 가장 최근 날의 첫 발행 회차만
    const day = cycleAt.slice(0, 10);
    cycleAt = visible.filter((i) => i.issued_at.slice(0, 10) === day).reduce((m, i) => (i.issued_at < m ? i.issued_at : m), cycleAt);
  }
  const allowed = free ? freeCities(ctx) : null;
  const scoreMap = new Map(cells(ctx, 'all').map((c) => [c.definition_id + '|' + c.lead_days, c]));
  const order = new Map(defs.map((d, i) => [d.id, i]));
  const cards = [], paused = [], hiddenCities = new Set();
  for (const i of visible.filter((x) => x.issued_at === cycleAt).sort((a, b) => order.get(a.definition_id) - order.get(b.definition_id) || a.lead_days - b.lead_days)) {
    const d = defMap.get(i.definition_id);
    if (allowed && !allowed.has(d.city)) { hiddenCities.add(d.city); continue; }
    const sc = scoreMap.get(i.definition_id + '|' + i.lead_days) || null;
    if (sc && sc.halted) { paused.push({ definition: defView(d), lead_days: i.lead_days, reason: sc.halt_reason }); continue; }
    let top = 0; i.bins.forEach((b, k) => { if (b.p > i.bins[top].p) top = k; });
    cards.push({ definition: defView(d), issuance: issuanceView(i, d.unit), top_index: top, reference_only: i.lead_days > ctx.cfg.MAX_LEAD_DAYS,
      score: sc ? { lead_days: sc.lead_days, bss: sc.bss, brier: sc.brier, brier_ref: sc.brier_ref, n: sc.n, few: sc.few, mae: sc.mae } : null });
  }
  return {
    cycle: { issued_at: cycleAt }, cards, paused,
    hidden: hiddenCities.size ? { cities: hiddenCities.size } : null,
    free_rules: free ? { city_limit: ctx.cfg.FREE_CITY_LIMIT, per_day: 1, delay_hours: ctx.cfg.FREE_DELAY_HOURS } : null,
  };
}

function registry(ctx) {
  const { defs } = index(ctx);
  const body = { definitions: defs.map(defView) };
  if (ctx.layers.contract) {      // 미국판 · CONTRACT_LAYER=on 에서만. 한국 지점 · 우리 판정값이 정산 출처인 계약은 어댑터 검사에서 이미 막았고 여기서 한 번 더 뺀다
    const ok = new Set(defs.filter((d) => !d.kr_city && d.country !== 'KR').map((d) => d.id));
    body.contract_column = { label: CONTRACT_UI.column, note: CONTRACT_UI.note, unverified: CONTRACT_UI.unverified,
      rows: ctx.adapter.contractLinks().filter((c) => ok.has(c.definition_id) && !c.settles_on_our_values)
        .map((c) => ({ definition_id: c.definition_id, venue: c.venue, series: c.series, verified_at: c.verified_at || null, sample: !!c.sample })) };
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
  const seasons = [...new Set(iss.filter((i) => ver.has(i.id)).map((i) => S.season(i.target_date)))];
  const backfilled = iss.filter((i) => ver.has(i.id) && ver.get(i.id).backfilled).map((i) => {
    const v = ver.get(i.id), d = defMap.get(i.definition_id);
    return { issuance_id: i.id, station: d.station, target_date: i.target_date, lead_days: i.lead_days, observed: v.observed, unit: d.unit, brier: v.brier, abs_error: v.abs_error };
  });
  return { season, seasons, baseline: ctx.cfg.BASELINE_NAME, few_threshold: ctx.cfg.FEW_SAMPLES, halt_weeks: ctx.cfg.HALT_WEEKS,
    cells: cells(ctx, season), backfilled, totals: totals(ctx) };
}

function archive(ctx) {
  const { iss, ver, defMap } = index(ctx);
  const { verifyFingerprint, issuanceBody } = require('./canon');
  const free = ctx.plan === 'free';
  const lim = Math.min(400, Math.max(1, Number(ctx.q.limit) || 60)), off = Math.max(0, Number(ctx.q.offset) || 0);
  const def = typeof ctx.q.def === 'string' && defMap.has(ctx.q.def) ? ctx.q.def : null;
  const list = iss.filter((i) => Date.parse(i.issued_at) <= ctx.now && (!def || i.definition_id === def)).sort((a, b) => (a.issued_at < b.issued_at ? 1 : a.issued_at > b.issued_at ? -1 : a.lead_days - b.lead_days));
  const items = list.slice(off, off + lim).map((i) => {
    const st = status(ctx, i), d = defMap.get(i.definition_id), v = ver.get(i.id);
    // 지문은 발행 즉시 공개한다. 무료판은 확률 구간을 채점이 끝난 뒤에 연다(지금 카드의 3개 도시 걸름을 우회하지 않게) — 열면 누구나 지문을 다시 계산할 수 있다
    const open = !free || st === 'scored';
    const base = issuanceView(i, d.unit);
    return Object.assign(base, { station: d.station, status: st, fingerprint_ok: verifyFingerprint(i), bins: open ? base.bins : null, withheld: open ? null : 'until_scored',
      hashed: open ? issuanceBody(i) : null,      // 지문을 다시 계산할 내용 그대로(지문 · 공개 기록 자리 뺀 것)
      verification: v ? { observed: v.observed, observed_source: v.observed_source, brier: v.brier, rps: v.rps, abs_error: v.abs_error, backfilled: !!v.backfilled } : null });
  });
  return { total: list.length, offset: off, limit: lim, definition: def, items, corrections: ctx.adapter.corrections(), ledger: { adapter: ctx.cfg.LEDGER_ADAPTER } };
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
  return { residence: ctx.residence, regions: ['KR', 'US', 'EU', 'SG', 'OTHER'], plan_keys: ctx.cfg.PLANS.map((p) => p.key), degree_day_screen: false };
}

module.exports = { today, registry, scorecard, archive, plans, session, totals, status, cells, defView, binLabel, freeCities, index };
