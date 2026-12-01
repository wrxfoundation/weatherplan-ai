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

module.exports = { issueOne };
