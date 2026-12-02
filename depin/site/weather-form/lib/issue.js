'use strict';
// 발행 1건 만들기 — 실제 운영과 시뮬레이션이 같은 길을 쓴다.
// source 는 예보지수 쪽 어댑터: 실제로는 케이웨더 예보 API · 관측 수집, 지금은 lib/sim/world.js
//   source.zoneOf(location)                              시간대 { std, dst }
//   source.baseForecast(location, issuedAt, fromMs, toMs) 정시마다 { t0, step, mean[], sd[], rho, common }
//   source.climForecast(location, fromMs, toMs)          평년 예보(같은 모양)
//   source.observedSoFar(def, date, atMs)                 당일 발행의 「이미 관측된」 판정 숫자(없으면 null)
const { forecast } = require('./engine/forecast');
const { windowFor, addDays, localDate, H } = require('./engine/tz');
const { fingerprint } = require('./canon');

function issueOne({ def, source, issuedAt, cycleTag, lead, calib, n, modelVersion, sampleData }) {
  const zone = source.zoneOf(def.location);
  const target = addDays(localDate(zone, issuedAt), lead);
  const win = windowFor(zone, def.day_window, target), civil = windowFor(zone, 'local_civil', target);
  const from = Math.min(win[0], civil[0]) - H, to = Math.max(win[1], civil[1]) + H;
  const lockVal = issuedAt > win[0] ? source.observedSoFar(def, target, issuedAt) : null;
  const id = `iss_${def.id}_${cycleTag}_L${lead}`;
  const f = forecast(def, { base: source.baseForecast(def.location, issuedAt, from, to), clim: source.climForecast(def.location, from, to),
    win, civil_win: civil, seed: id, n, calib, lock: lockVal === null ? null : { at: issuedAt, so_far: lockVal } });
  const iss = { id, definition_id: def.id, target_date: target, issued_at: new Date(issuedAt).toISOString().replace('.000', ''), lead_days: lead, bins: f.bins, quantiles: f.quantiles, cdf: f.cdf };
  if (f.exceed) iss.exceed = f.exceed;
  Object.assign(iss, { baselines: f.baselines, method: { engine: 'settle-mc-v1', n, base: source.name, calibration: calib, lock: lockVal, pred_sd: f.diag.sd },
    model_version: modelVersion, sample_data: !!sampleData, ledger_ref: null });
  iss.fingerprint_sha256 = fingerprint(iss);
  return { iss, win, target };
}

// 도일(HDD · CDD · TDD) 발행 1건 — 기간(주: 월~일 · 달) 합계. horizon = current(오늘이 든 기간) · next(다음 기간)
//   source.observedDailyAvg(location, date) — 끝난 날의 기후보고식 하루 평균(없으면 null)
const DD = require('./engine/degreedays');
const { windowFor: winFor } = require('./engine/tz');
function periodOf(kind, today, horizon) {
  const d = new Date(today + 'T00:00:00Z');
  let start, end;
  if (kind === 'd15') { start = today; end = addDays(today, 14); }      // 앞으로 15일(오늘 포함) — 발행마다 창이 하루씩 민다
  else if (kind === 'week') { const dow = (d.getUTCDay() + 6) % 7; start = addDays(today, -dow); end = addDays(start, 6); if (horizon === 'next') { start = addDays(start, 7); end = addDays(end, 7); } }
  else { const y = d.getUTCFullYear(), m = d.getUTCMonth() + (horizon === 'next' ? 1 : 0); start = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10); end = new Date(Date.UTC(y, m + 1, 0)).toISOString().slice(0, 10); }
  return { kind, start, end };
}
function datesOf(p) { const out = []; for (let x = p.start; x <= p.end; x = addDays(x, 1)) out.push(x); return out; }
function dailyStats(base, win) {
  let m = 0, v = 0, n = 0;
  for (let i = 0; i < base.mean.length; i++) { const t = base.t0 + i * base.step; if (t >= win[0] && t < win[1]) { m += base.mean[i]; v += base.sd[i]; n++; } }
  return n ? { mu: m / n, sd: (v / n) * 0.9 } : null;
}
function issueDD({ def, source, issuedAt, cycleTag, horizon, calib, n, modelVersion, sampleData }) {
  const today = localDate(def.zone, issuedAt), period = periodOf(def.period, today, horizon), dates = datesOf(period);
  const comps = [], climComps = [];
  let remaining = 0, slope = 0;
  for (const c of def.components) {
    const zone = source.zoneOf(c.location);
    const wins = dates.map((d) => winFor(zone, 'local_standard_time', d));
    const from = Math.min(issuedAt, wins[0][0]) - H, to = wins[wins.length - 1][1] + H;
    const base = source.baseForecast(c.location, issuedAt, from, to), clim = source.climForecast(c.location, from, to);
    const days = [], cdays = [];
    dates.forEach((d, k) => {
      const done = wins[k][1] <= issuedAt, obs = done ? source.observedDailyAvg(c.location, d) : null;
      const st = dailyStats(base, wins[k]), cs = dailyStats(clim, wins[k]);
      days.push({ date: d, mu: st.mu, sd: st.sd, observed: obs });
      cdays.push({ date: d, mu: cs.mu, sd: cs.sd / 0.9 * 0.95, observed: obs });
      if (obs === null) { remaining++; slope += c.weight * (def.aggregate === 'mean' ? 1 / dates.length : def.dd_kind === 'cdd' ? 1 : -1); }
    });
    comps.push({ weight: c.weight, days }); climComps.push({ weight: c.weight, days: cdays });
  }
  const id = `iss_${def.id}_${cycleTag}_H${horizon}`;
  const f = DD.forecast(def, { comps, clim_comps: climComps, seed: id, n, calib });
  // 날짜별 기여(「남은 날」 보기): 끝난 날 = 관측으로 센 값(고정), 남은 날 = 예보 하루 평균(보정 편향 반영)으로 센 근사값. 합계 분포는 위 표본에서
  const r1 = (x) => Math.round(x * 10) / 10;
  const daily = dates.map((d, k) => {
    let v = 0, obs = true;
    for (const c of comps) { const dd = c.days[k]; if (dd.observed === null) obs = false; v += c.weight * DD.ddOf(def.dd_kind, def.base_temp, dd.observed !== null ? dd.observed : dd.mu + ((calib && calib.bias) || 0), def.cap_temp); }
    let nv = 0; for (const c of climComps) nv += c.weight * DD.ddOf(def.dd_kind, def.base_temp, c.days[k].mu, def.cap_temp);
    return { date: d, value: r1(v), normal: r1(nv), observed: obs };
  });
  const leadDays = Math.max(0, Math.round((Date.parse(period.start + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / 864e5));
  const iss = { id, definition_id: def.id, target_date: period.end, issued_at: new Date(issuedAt).toISOString().replace('.000', ''), lead_days: leadDays, horizon, period,
    bins: f.bins, quantiles: f.quantiles, cdf: f.cdf, baselines: f.baselines,
    method: { engine: 'dd-mc-v1', n, base: source.name, calibration: calib, observed_days: dates.length - remaining / def.components.length, remaining_days: remaining / def.components.length, pred_sd: f.diag.sd, daily },
    model_version: modelVersion, sample_data: !!sampleData, ledger_ref: null };
  iss.fingerprint_sha256 = fingerprint(iss);
  const lastWin = winFor(def.zone, 'local_standard_time', period.end);
  return { iss, period, due_window_end: lastWin[1], slope };
}

// 강수 발행 — 하루 발생(리드타임별) · 기간 합계(이번 · 다음 기간, 강수 또는 적설)
//   source.basePrecip(location, issuedAt, dates) → [{ date, pop, amt, past? }] · source.climPrecip(location, dates)
//   source.observedPrecip(location, date) · source.observedSnow(location, date) — 끝난 날의 기후보고식 값(미량 = 0)
const PR = require('./engine/precip');
function precipDays(def, source, issuedAt, dates) {
  const zone = source.zoneOf(def.location), base = source.basePrecip(def.location, issuedAt, dates), clim = source.climPrecip(def.location, dates);
  let tstat = null;
  if (def.precip_kind === 'snow') {      // 적설은 그날 기온 예보가 필요하다
    const wins = dates.map((d) => winFor(zone, 'local_standard_time', d));
    const tb = source.baseForecast(def.location, issuedAt, Math.min(issuedAt, wins[0][0]) - H, wins[wins.length - 1][1] + H);
    const tc = source.climForecast(def.location, Math.min(issuedAt, wins[0][0]) - H, wins[wins.length - 1][1] + H);
    tstat = wins.map((w) => ({ b: dailyStats(tb, w), c: dailyStats(tc, w) }));
  }
  const obsFn = def.precip_kind === 'snow' ? source.observedSnow : source.observedPrecip;
  const days = [], cdays = [];
  dates.forEach((d, k) => {
    const done = winFor(zone, 'local_standard_time', d)[1] <= issuedAt, obs = done ? obsFn(def.location, d) : null;
    const t = tstat ? tstat[k] : null;
    days.push({ date: d, pop: base[k].pop, amt: base[k].amt, observed: obs, t_mu: t ? t.b.mu : null, t_sd: t ? t.b.sd : null });
    cdays.push({ date: d, pop: clim[k].pop, amt: clim[k].amt, observed: obs, t_mu: t ? t.c.mu : null, t_sd: t ? t.c.sd / 0.9 : null });
  });
  return { days, cdays };
}
function finishPrecip(def, id, f, extra, issuedAt, modelVersion, sampleData, n, source, calib) {
  const iss = Object.assign({ id, definition_id: def.id }, extra, { issued_at: new Date(issuedAt).toISOString().replace('.000', ''),
    bins: f.bins, quantiles: f.quantiles, cdf: f.cdf, baselines: f.baselines,
    method: Object.assign({ engine: 'precip-mc-v1', n, base: source.name, calibration: calib, pred_sd: f.diag.sd, pred_mean: f.diag.mean }, f.diag.p_meas !== null ? { p_measurable: f.diag.p_meas } : {}, extra.method || {}),
    model_version: modelVersion, sample_data: !!sampleData, ledger_ref: null });
  delete iss.method_extra;
  iss.fingerprint_sha256 = fingerprint(iss);
  return iss;
}
function issuePrecipDay({ def, source, issuedAt, cycleTag, lead, calib, n, modelVersion, sampleData }) {
  const zone = source.zoneOf(def.location), target = addDays(localDate(zone, issuedAt), lead);
  const { days, cdays } = precipDays(def, source, issuedAt, [target]);
  const id = `iss_${def.id}_${cycleTag}_L${lead}`;
  const f = PR.forecast(def, { days, clim_days: cdays, seed: id, n, calib });
  const iss = finishPrecip(def, id, f, { target_date: target, lead_days: lead }, issuedAt, modelVersion, sampleData, n, source, calib);
  return { iss, win: winFor(zone, 'local_standard_time', target), target };
}
function issuePrecipPeriod({ def, source, issuedAt, cycleTag, horizon, calib, n, modelVersion, sampleData }) {
  const zone = source.zoneOf(def.location), today = localDate(zone, issuedAt), period = periodOf(def.period, today, horizon), dates = datesOf(period);
  const { days, cdays } = precipDays(def, source, issuedAt, dates);
  const id = `iss_${def.id}_${cycleTag}_H${horizon}`;
  const f = PR.forecast(def, { days, clim_days: cdays, seed: id, n, calib });
  const remaining = days.filter((d) => !Number.isFinite(d.observed)).length;
  // 날짜별 기여(비 · 강수량 기간만): 끝난 날 = 관측, 남은 날 = 예보 기대량(강수 확률 × 측정 가능 몫 × 비 오는 날 양 × 보정 배율) 근사. 적설은 기온 표본이 필요해 싣지 않는다
  const share = (def.model && def.model.measurable_share) || 1;
  const daily = def.precip_kind === 'snow' ? null : days.map((d, k) => ({ date: d.date, value: Number.isFinite(d.observed) ? d.observed : Math.round(d.pop * share * d.amt * ((calib && calib.spread) || 1) * 10) / 10, normal: Math.round(cdays[k].pop * share * cdays[k].amt * 10) / 10, observed: Number.isFinite(d.observed) }));
  const leadDays = Math.max(0, Math.round((Date.parse(period.start + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / 864e5));
  const iss = finishPrecip(def, id, f, { target_date: period.end, lead_days: leadDays, horizon, period, method: Object.assign({ observed_days: dates.length - remaining, remaining_days: remaining }, daily ? { daily } : {}) }, issuedAt, modelVersion, sampleData, n, source, calib);
  return { iss, period, due_window_end: winFor(zone, 'local_standard_time', period.end)[1] };
}

module.exports = { issueOne, issueDD, issuePrecipDay, issuePrecipPeriod, periodOf, datesOf };
