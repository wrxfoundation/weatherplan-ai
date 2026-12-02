'use strict';
// 시뮬레이션 발행 만들기 — node tools/make-sim.js
// 실제 운영과 같은 발행 순서를 과거 날짜로 돌린다: 회차마다 ① 그 시각까지 채점이 끝난 것만으로 주간 보정 ② 예보지수(시뮬레이션) 받기
// ③ 판정 기준 엔진 ④ 기준선(평년 · 정의 반영 전 원본)을 함께 고정 ⑤ 지문. 뒤늦게 안 정보로 과거 발행을 고치지 않는다.
// 결과는 「발행값」이므로 data/sim/ 에 고정해 둔다. 다시 만들면 지문이 바뀐다.
const fs = require('fs');
const path = require('path');
const DEFS = require('../lib/sim/definitions');
const W = require('../lib/sim/world');
const { fit, fitDD, fitPrecip } = require('../lib/engine/calibrate');
const { ddOf } = require('../lib/engine/degreedays');
const { addDays, H } = require('../lib/engine/tz');
const { issueOne, issueDD, issuePrecipDay, issuePrecipPeriod } = require('../lib/issue');
const { scoreIssuance } = require('../lib/scoring');

const OUT = path.join(__dirname, '..', 'data', 'sim');
const AS_OF = '2026-12-01T17:30:00Z', ASOF = Date.parse(AS_OF);      // 미국 동부 12:30 — 당일 회차(아침 · 오전)가 이미 나온 시각
const FIRST = '2026-10-01', LAST = '2026-12-01';
// 하루 여러 번 발행(12/1 운영자): 기온 정의는 저녁 정규 회차에 더해 지방표준시 06 · 10 · 14시에 오늘 · 내일을 다시 낸다(당일 관측 잠금 반영). 11/1 회차부터
const INTRA_FROM = '2026-11-01', INTRA_HOURS = [6, 10, 14], INTRA_LEADS = [0, 1];
const LEADS = [0, 1, 2, 3, 5, 7, 10, 15];
const ISSUE_UTC = { nyc: '23:00', msp: '23:00', par: '17:00' };       // 현지 18시(표준시) 무렵 — 회차는 하루 한 번, 정해진 시각
const MODEL = 'v0.2-sim', N = Number(process.env.SIM_N) || 2000, GRACE = 12 * H;
const BACKFILLED = new Set(['2026-10-18', '2026-11-07']);     // 관측이 늦게 들어와 나중에 채점한 대상일(예시)

// 예보지수 쪽 어댑터(시뮬레이션) — 실제 API 가 붙으면 같은 네 메서드를 가진 것으로 바꾼다
const SOURCE = { name: 'sim-forecast-v1', zoneOf: W.zoneOf, baseForecast: W.baseForecast, climForecast: W.climForecast, observedSoFar: (def, date, at) => W.observe(def, date, at), observedDailyAvg: (loc, date) => W.dailyAvg(loc, date),
  basePrecip: W.basePrecip, climPrecip: W.climPrecip, observedPrecip: W.observedPrecip, observedSnow: W.observedSnow };
// 회차 시각: 미국 = 23:00Z(기존과 같게), 그 밖 = 현지 표준시 18시
const issueAtFor = (def, c) => { const std = def.zone ? def.zone.std : -5; if (std <= -5) return Date.parse(`${c}T23:00:00Z`); const h = (18 - std + 24) % 24; return Date.parse(`${c}T${String(h).padStart(2, '0')}:00:00Z`); };
const tagOf = (ms) => new Date(ms).toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', 'T') + 'Z';
const PRECIP_LEADS = [0, 1, 2, 3, 5, 7];
const DD_N = Number(process.env.SIM_DD_N) || 2000;
const { rng } = require('../lib/engine/rng');
const ddTotal = (def, p) => { let t = 0, nd = 0; for (let x = p.start; x <= p.end; x = addDays(x, 1)) { nd++; for (const c of def.components) t += c.weight * ddOf(def.dd_kind, def.base_temp, W.dailyAvg(c.location, x)); }
  // 기간 평균 정의(전지구 기온): 일 자료 평균 + 기관 발표값과의 차이(가정) → 0.01°C 단위 정수
  if (def.aggregate === 'mean') return Math.round(t / nd + (def.report_sd || 0) * rng(`agency:${def.id}:${p.start}`).g());
  return Math.round(t * 10) / 10; };
const t0 = Date.now();
W.truth();
const issuances = [], verifications = [], hist = {};      // hist[def|lead] = 보정용 기록
const calibState = {};

for (let c = FIRST; c <= LAST; c = addDays(c, 1)) {
  const monday = new Date(c + 'T00:00:00Z').getUTCDay() === 1;
  for (const def of DEFS) {
    if (def.measurement === 'degree_days' || def.measurement === 'period_mean') {      // 도일 · 기간 평균(전지구 기온): 이번 기간 · 다음 기간, 회차는 그 지역 시각(동부 23:00Z)
      // 앞으로 15일(d15)은 하루 네 번(05 · 11 · 17 · 23Z — 예보 모델 00 · 06 · 12 · 18Z 계산 뒤), 그 밖은 저녁 한 번
      for (const issuedAt of def.period === 'd15' && def.category === 'energy' ? [5, 11, 17, 23].map((h) => Date.parse(`${c}T${String(h).padStart(2, '0')}:00:00Z`)) : [issueAtFor(def, c)]) {
      if (issuedAt > ASOF) continue;
      for (const hz of def.period === 'd15' ? ['current'] : ['current', 'next']) {
        const key = def.id + '|' + hz;
        if (monday || !calibState[key]) calibState[key] = fitDD(hist[key] || [], issuedAt);
        const calib = calibState[key];
        const { iss, period, due_window_end, slope } = issueDD({ def, source: SOURCE, issuedAt, cycleTag: tagOf(issuedAt), horizon: hz, calib: { bias: calib.bias, spread: calib.spread, n: calib.n }, n: DD_N, modelVersion: MODEL, sampleData: true });
        issuances.push(iss);
        const due = due_window_end + GRACE + (def.publish_lag_days || 0) * 864e5, observed = ddTotal(def, period);      // 기관 월 발표는 달이 끝나고 며칠 뒤
        hist[key] = hist[key] || [];
        hist[key].push({ due_at: due, observed, q50: iss.quantiles.q50, sd: iss.method.pred_sd, slope, bias_applied: calib.bias, spread_applied: calib.spread });
        if (due <= ASOF) { const sc = scoreIssuance(iss, observed); verifications.push({ issuance_id: iss.id, observed, observed_source: def.scoring_source.en, proxy: false, brier: sc.brier, rps: sc.rps, abs_error: sc.abs_error, backfilled: false, sample_data: true }); }
      }
      }
      continue;
    }
    if (def.measurement === 'precip_occurrence' || def.measurement === 'precip_total' || def.measurement === 'snow_total') {
      const issuedAt = issueAtFor(def, c), occ = def.measurement === 'precip_occurrence';
      if (issuedAt > ASOF) continue;
      for (const hz of occ ? PRECIP_LEADS : def.period === 'd15' ? ['current'] : ['current', 'next']) {
        const key = def.id + '|' + hz;
        if (monday || !calibState[key]) calibState[key] = fitPrecip(hist[key] || [], issuedAt);
        const calib = calibState[key], cal = { bias: calib.bias, spread: calib.spread, n: calib.n };
        hist[key] = hist[key] || [];
        if (occ) {
          const { iss, win, target } = issuePrecipDay({ def, source: SOURCE, issuedAt, cycleTag: tagOf(issuedAt), lead: hz, calib: cal, n: N, modelVersion: MODEL, sampleData: true });
          issuances.push(iss);
          const due = win[1] + GRACE, observed = W.observedPrecip(def.location, target);
          hist[key].push({ due_at: due, occ_obs: observed > 0 ? 1 : 0, occ_p: iss.method.p_measurable, bias_applied: calib.bias, spread_applied: calib.spread });
          if (due <= ASOF) { const sc = scoreIssuance(iss, observed); verifications.push({ issuance_id: iss.id, observed, observed_source: def.scoring_source.en, proxy: false, brier: sc.brier, rps: sc.rps, abs_error: sc.abs_error, backfilled: false, sample_data: true }); }
        } else {
          const { iss, period, due_window_end } = issuePrecipPeriod({ def, source: SOURCE, issuedAt, cycleTag: tagOf(issuedAt), horizon: hz, calib: cal, n: N, modelVersion: MODEL, sampleData: true });
          issuances.push(iss);
          const due = due_window_end + GRACE, obsFn = def.precip_kind === 'snow' ? W.observedSnow : W.observedPrecip;
          let observed = 0; for (let x = period.start; x <= period.end; x = addDays(x, 1)) observed += obsFn(def.location, x);
          hist[key].push({ due_at: due, observed, mean_pred: iss.method.pred_mean, bias_applied: calib.bias, spread_applied: calib.spread });
          if (due <= ASOF) { const sc = scoreIssuance(iss, observed); verifications.push({ issuance_id: iss.id, observed, observed_source: def.scoring_source.en, proxy: false, brier: sc.brier, rps: sc.rps, abs_error: sc.abs_error, backfilled: false, sample_data: true }); }
        }
      }
      continue;
    }
    // 회차: (11/1부터) 지방표준시 06 · 10 · 14시 = 오늘 · 내일만 → 저녁 정규 회차 = 모든 리드타임
    const cycles = [];
    if (c >= INTRA_FROM) for (const hh of INTRA_HOURS) cycles.push({ at: Date.parse(c + 'T00:00:00Z') + (hh - def.zone.std) * H, leads: INTRA_LEADS });
    cycles.push({ at: issueAtFor(def, c), leads: def.sim_leads || LEADS });
    for (const cy of cycles) {
    const issuedAt = cy.at;
    if (issuedAt > ASOF) continue;
    for (const L of cy.leads) {
      const key = def.id + '|' + L;
      // 주간 보정: 월요일 회차(또는 처음)에만 다시 맞춘다
      if (monday || !calibState[key]) calibState[key] = fit(hist[key] || [], issuedAt);
      const calib = calibState[key];
      const { iss, win, target } = issueOne({ def, source: SOURCE, issuedAt, cycleTag: tagOf(issuedAt), lead: L,
        calib: { bias: calib.bias, spread: calib.spread, n: calib.n }, n: N, modelVersion: MODEL, sampleData: true });
      const id = iss.id, f = { quantiles: iss.quantiles, diag: { sd: iss.method.pred_sd } };
      issuances.push(iss);
      // 채점(정의의 규칙대로 센 값) — 기한이 지난 것만
      const due = win[1] + GRACE, observed = W.observe(def, target), rev = W.revisions(def, target);
      hist[key] = hist[key] || [];
      hist[key].push({ due_at: due, observed, q50: f.quantiles.q50, sd: f.diag.sd, bias_applied: calib.bias, spread_applied: calib.spread, in80: observed >= iss.quantiles.q10 && observed <= iss.quantiles.q90 ? 1 : 0 });
      if (due <= ASOF) {
        const sc = scoreIssuance(iss, observed);
        const v = { issuance_id: id, observed, observed_source: def.scoring_source.en, proxy: def.proxy, brier: sc.brier, rps: sc.rps, abs_error: sc.abs_error, backfilled: BACKFILLED.has(target), sample_data: true };
        if (rev && rev.kind === 'after_final') v.revision = { later_value: observed + rev.delta, counted: false };
        if (rev && rev.kind === 'before_next_day') v.revision = { first_value: observed + rev.delta, counted: true };
        verifications.push(v);
      }
    }
    }
  }
}

// 미국판 · CONTRACT_LAYER=on 에서만 나가는 연결(research/market.md (B)). CFTC 규제 거래소 계약만 싣는다(cftc_regulated). 대조 전이면 verified_at = null
const contractLinks = [
  { definition_id: 'nyc-knyc-tmax-cli', venue: 'Kalshi', series: 'Highest temperature in New York City (KXHIGHNY)', cftc_regulated: true, verified_at: null, sample: true, settles_on_our_values: false,
    note: 'Same rule family seen 2026-12-01 (Minneapolis low): resolves on the NWS CLI value as reported by The Weather Company. NYC rules page to be re-checked.' },
  { definition_id: 'nyc-knyc-tmin-cli', venue: 'Kalshi', series: 'Lowest temperature in New York City', cftc_regulated: true, verified_at: null, sample: true, settles_on_our_values: false,
    note: 'Same rule family as above; NYC rules page to be re-checked.' },
  { definition_id: 'msp-kmsp-tmin-cli', venue: 'Kalshi', series: 'Lowest temperature in Minneapolis', cftc_regulated: true, verified_at: '2026-12-01', sample: true, settles_on_our_values: false,
    note: 'Rules page seen 2026-12-01: minimum recorded at Minneapolis (CLIMSP) according to The Weather Company; preliminary data may differ by rounding/conversion.' },
  { definition_id: 'nyc-grid-tmax-rtma', venue: 'ForecastEx', series: 'Daily Temp (NY)', cftc_regulated: true, verified_at: null, sample: true, settles_on_our_values: false,
    note: 'Self-certified 2026-11; grid point coordinates to be confirmed.' },
  { definition_id: 'nyc-klga-tmax-hourly', venue: 'Polymarket', series: 'NYC daily high', cftc_regulated: false, verified_at: null, sample: true, settles_on_our_values: false, note: 'Not CFTC-regulated — not shown.' },
  { definition_id: 'par-lfpb-tmax-hourly', venue: 'Polymarket', series: 'Paris daily high', cftc_regulated: false, verified_at: null, sample: true, settles_on_our_values: false, note: 'Not CFTC-regulated — not shown.' },
];

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const w = (f, v) => fs.writeFileSync(path.join(OUT, f), JSON.stringify(v) + '\n');
w('meta.json', { as_of: AS_OF, model_version: MODEL, leads: LEADS, n: N, note: '시뮬레이션 예시 — 실제 관측 · 예보가 아니다. tools/make-sim.js 로 만든다' });
w('definitions.json', DEFS);
w('issuances.json', issuances);
w('verifications.json', verifications);
w('contract-links.json', contractLinks);
w('corrections.json', []);
console.log(JSON.stringify({ issuances: issuances.length, verifications: verifications.length, seconds: Math.round((Date.now() - t0) / 1000) }));
