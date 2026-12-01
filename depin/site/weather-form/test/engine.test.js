'use strict';
// 판정 기준 엔진: 하루 기준 · 보고 해상도 · 관측 잠금 · 같은 입력 → 같은 발행
const test = require('node:test');
const assert = require('node:assert');
const tz = require('../lib/engine/tz');
const M = require('../lib/engine/measure');
const F = require('../lib/engine/forecast');
const { fit } = require('../lib/engine/calibrate');
const S = require('../lib/scoring');
const NY = { std: -5, dst: 'US' }, PAR = { std: 1, dst: 'EU' };
const iso = (ms) => new Date(ms).toISOString();

test('하루 기준: 서머타임 중 지방표준시 하루 = 01:00~익일 00:59 EDT, 현지 시계 하루는 0시부터', () => {
  const lst = tz.windowFor(NY, 'local_standard_time', '2026-10-15'), civ = tz.windowFor(NY, 'local_civil', '2026-10-15');
  assert.strictEqual(iso(lst[0]), '2026-10-15T05:00:00.000Z');
  assert.strictEqual(iso(civ[0]), '2026-10-15T04:00:00.000Z');
  const end = tz.windowFor(NY, 'local_civil', '2026-11-01');      // 서머타임 끝나는 날 = 25시간
  assert.strictEqual((end[1] - end[0]) / 3600e3, 25);
  const p = tz.windowFor(PAR, 'local_civil', '2026-10-25');
  assert.strictEqual((p[1] - p[0]) / 3600e3, 25);
  assert.strictEqual(tz.offsetAt(NY, Date.parse('2026-07-01T12:00:00Z')), -4);
  assert.strictEqual(tz.offsetAt(NY, Date.parse('2026-12-01T12:00:00Z')), -5);
});

test('보고 해상도: °C 소수 첫째 → °F 정수 · °C 정수 · 반올림은 0.5 올림', () => {
  assert.strictEqual(M.CHAINS.F_int(44.5), 45);
  assert.strictEqual(M.CHAINS.C_whole(15.5), 16);
  assert.strictEqual(M.CHAINS.C_tenth_to_F_int(45.0), 45);
  for (let f = 0; f <= 100; f++) assert.strictEqual(M.CHAINS.C_tenth_to_F_int(f), f, '정수 °F 는 그대로 돌아온다');
  assert.strictEqual(M.CHAINS.F_tenth(47.66), 47.7);
});

test('측정: 정시 보고 최고는 그 사이의 더 높은 값을 놓친다 · 공식 최고는 시간 사이 초과분을 더한다 · 잠금은 지금까지 최고 아래로 내려가지 않는다', () => {
  const win = [Date.parse('2026-11-30T05:00:00Z'), Date.parse('2026-12-01T05:00:00Z')];
  const path = { t0: win[0] - 3600e3, step: 3600e3, v: Array.from({ length: 27 }, (_, i) => 40 + 8 * Math.sin((i / 24) * Math.PI)) };
  const off = M.measure({ measurement: 'official_daily_max', report_chain: 'F_int' }, path, win, { excess: 1.2 });
  const hr = M.measure({ measurement: 'hourly_report_max', report_chain: 'F_int', report_minutes: [51] }, path, win);
  assert.ok(off >= hr, `${off} ≥ ${hr}`);
  const locked = M.measure({ measurement: 'hourly_report_max', report_chain: 'F_int', report_minutes: [51] }, path, win, { lock: { at: win[1] - 3600e3, so_far: 60 } });
  assert.strictEqual(locked, 60);
});

const DEF = { measurement: 'official_daily_max', report_chain: 'F_int', model: { subhourly_excess: 0.75 }, presentation: 'bins', bin_width: 2, inner_bins: 6 };
function inputs(seed, lock) {
  const win = [Date.parse('2026-11-30T05:00:00Z'), Date.parse('2026-12-01T05:00:00Z')];
  const n = 27, base = { t0: win[0] - 3600e3, step: 3600e3, mean: Array.from({ length: n }, (_, i) => 42 + 6 * Math.sin((i / 24) * Math.PI)), sd: Array(n).fill(2.5), rho: 0.93, common: 0.6 };
  const clim = Object.assign({}, base, { sd: Array(n).fill(6.5), rho: 0.985, common: 0.85 });
  return { base, clim, win, civil_win: win, seed, n: 1500, calib: { bias: 0, spread: 1 }, lock };
}

test('엔진: 확률 합 1 · 같은 입력이면 같은 결과 · 기준선 둘을 같은 구간으로 함께 낸다', () => {
  const a = F.forecast(DEF, inputs('s1')), b = F.forecast(DEF, inputs('s1'));
  assert.deepStrictEqual(a, b);
  assert.ok(Math.abs(a.bins.reduce((s, x) => s + x.p, 0) - 1) < 1e-9);
  assert.strictEqual(a.baselines.climatology.length, a.bins.length);
  assert.strictEqual(a.baselines.raw.length, a.bins.length);
  assert.ok(a.quantiles.q10 <= a.quantiles.q50 && a.quantiles.q50 <= a.quantiles.q90);
});

test('엔진: 관측 잠금이면 지금까지 최고보다 낮은 구간의 확률은 0', () => {
  const r = F.forecast(DEF, inputs('s2', { at: Date.parse('2026-11-30T23:00:00Z'), so_far: 52 }));
  for (const b of r.bins) if (b.hi !== null && b.hi < 52) assert.strictEqual(b.p, 0, JSON.stringify(b));
  assert.ok(r.quantiles.q10 >= 52);
});

test('엔진: 같은 기준 예보라도 관측 정의가 다르면 분포가 다르다(공식 최고 > 정시 보고 최고)', () => {
  const off = F.sample(DEF, inputs('s3').base, inputs('s3').win, { seed: 's3', n: 1500 });
  const hr = F.sample(Object.assign({}, DEF, { measurement: 'hourly_report_max', report_minutes: [51] }), inputs('s3').base, inputs('s3').win, { seed: 's3', n: 1500 });
  assert.ok(F.q(off, 0.5) > F.q(hr, 0.5), `${F.q(off, 0.5)} > ${F.q(hr, 0.5)}`);
});

test('주간 보정: 발행 시각 전에 채점이 끝난 것만 쓰고, 편향 방향을 배운다', () => {
  const now = Date.parse('2026-11-30T00:00:00Z');
  const hist = Array.from({ length: 20 }, (_, i) => ({ due_at: now - (i + 1) * 864e5, observed: 50, q50: 48, sd: 2, bias_applied: 0, spread_applied: 1 }));
  const f = fit(hist.concat([{ due_at: now + 864e5, observed: 0, q50: 48, sd: 2, bias_applied: 0, spread_applied: 1 }]), now);
  assert.strictEqual(f.n, 20, '아직 채점 전인 것은 쓰지 않는다');
  assert.ok(f.bias > 1 && f.bias < 2, String(f.bias));
});

test('내부 지표: 가장 높은 구간 · ±1 · 허용 오차 · 80% 범위', () => {
  const iss = { bins: [{ lo: null, hi: 41, p: 0.1 }, { lo: 42, hi: 43, p: 0.5 }, { lo: 44, hi: null, p: 0.4 }], quantiles: { q10: 40, q50: 43, q90: 46 } };
  const h = S.hitStats([{ iss, observed: 43, raw_probs: [0.6, 0.2, 0.2] }, { iss, observed: 47, raw_probs: [0.6, 0.2, 0.2] }], 2);
  assert.deepStrictEqual([h.top, h.near, h.within_tol, h.cover80, h.raw_top], [0.5, 1, 0.5, 0.5, 0]);
});

test('발행은 입력에서 다시 만들 수 있다: 같은 회차를 다시 돌리면 같은 지문', () => {
  const W = require('../lib/sim/world');
  const { issueOne } = require('../lib/issue');
  const sim = require('../lib/adapter/sim');
  const stored = sim.issuances().find((i) => i.id === 'iss_nyc-knyc-tmax-cli_20261001T2300Z_L0');
  const def = sim.definitions().find((d) => d.id === stored.definition_id);
  const SOURCE = { name: 'sim-forecast-v1', zoneOf: W.zoneOf, baseForecast: W.baseForecast, climForecast: W.climForecast, observedSoFar: (d, date, at) => W.observe(d, date, at) };
  const { iss } = issueOne({ def, source: SOURCE, issuedAt: Date.parse(stored.issued_at), cycleTag: '20261001T2300Z', lead: 0, calib: stored.method.calibration, n: stored.method.n, modelVersion: stored.model_version, sampleData: true });
  assert.strictEqual(iss.fingerprint_sha256, stored.fingerprint_sha256);
});

test('하루 최저: 공식 최저는 시간 사이 더 낮은 값을 반영 · 잠금이면 지금까지 최저 위로 못 올라감', () => {
  const win = [Date.parse('2026-11-30T06:00:00Z'), Date.parse('2026-12-01T06:00:00Z')];
  const path = { t0: win[0] - 3600e3, step: 3600e3, v: Array.from({ length: 27 }, (_, i) => 20 - 6 * Math.sin((i / 24) * Math.PI)) };
  const off = M.measure({ measurement: 'official_daily_min', report_chain: 'F_int' }, path, win, { excess: 1.0 });
  const hr = M.measure({ measurement: 'hourly_report_min', report_chain: 'F_int', report_minutes: [53] }, path, win);
  assert.ok(off <= hr, `${off} ≤ ${hr}`);
  const locked = M.measure({ measurement: 'official_daily_min', report_chain: 'F_int' }, path, win, { lock: { at: win[1] - 3600e3, so_far: 5 }, excess: 0 });
  assert.strictEqual(locked, 5);
});
