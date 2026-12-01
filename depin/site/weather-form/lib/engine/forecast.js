'use strict';
// 판정 기준 관점의 확률 엔진.
//   예보지수(기준 예보: 시간별 평균 · 표준편차) → 표본 경로 N개 → 관측 정의의 측정 모형(하루 기준 · 보고 분 · 해상도 · 잠금) → 판정 숫자 N개 → 구간 확률
// 같은 기준 예보라도 관측 정의가 다르면 확률이 달라진다. 이 엔진이 그 차이를 만든다.
const { rng } = require('./rng');
const { measure } = require('./measure');
const { normCdf } = require('../stats');

// 기준 예보 base = { t0, step, mean:[], sd:[], rho, common } — 정시마다 평균 · 표준편차, 시간 상관(rho) · 공통 성분(common)
function drawPath(base, r, calib) {
  const n = base.mean.length, v = new Array(n), c = base.common || 0.5, rho = base.rho || 0.9, b = (calib && calib.bias) || 0, s = (calib && calib.spread) || 1;
  const zc = r.g(); let e = r.g();
  for (let i = 0; i < n; i++) {
    if (i) e = rho * e + Math.sqrt(1 - rho * rho) * r.g();
    v[i] = base.mean[i] + b + s * base.sd[i] * (c * zc + Math.sqrt(1 - c * c) * e);
  }
  return { t0: base.t0, step: base.step, v };
}

function sample(def, base, win, opt) {
  const o = opt || {}, r = rng(o.seed || 'x'), N = o.n || 2000, out = new Array(N);
  for (let k = 0; k < N; k++) {
    const p = drawPath(base, r, o.calib);
    const excess = /^official_daily_/.test(def.measurement) ? r.exp(def.model.subhourly_excess) : 0;
    out[k] = measure(def, p, win, { lock: o.lock, excess });
  }
  return out.sort((a, b) => a - b);
}

const q = (s, p) => { const i = (s.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return s[lo] + (s[hi] - s[lo]) * (i - lo); };
const r1 = (x) => Math.round(x * 10) / 10;

// 구간: 정수 눈금 [lo, hi+1) — 정수 값이면 lo~hi, 소수 값이면 lo 이상 hi+1 미만. 양 끝은 열린 구간
function binsFor(def, median) {
  const w = def.bin_width, k = def.inner_bins, c = Math.round(median);
  const lo0 = w * Math.floor((c - (w * k) / 2 + w / 2) / w);
  const bins = [{ lo: null, hi: lo0 - 1 }];
  for (let i = 0; i < k; i++) bins.push({ lo: lo0 + i * w, hi: lo0 + (i + 1) * w - 1 });
  bins.push({ lo: lo0 + k * w, hi: null });
  return bins;
}
const inBin = (b, v) => (b.lo === null || v >= b.lo) && (b.hi === null || v < b.hi + 1);

// 확률을 소수 셋째 자리로, 합이 정확히 1 이 되게(가장 큰 칸에서 맞춘다)
function round3(ps) {
  const r = ps.map((p) => Math.round(p * 1000) / 1000);
  const diff = Math.round((1 - r.reduce((a, b) => a + b, 0)) * 1000) / 1000;
  const k = r.indexOf(Math.max(...r)); r[k] = Math.round((r[k] + diff) * 1000) / 1000;
  return r;
}
const probs = (bins, s) => round3(bins.map((b) => s.filter((v) => inBin(b, v)).length / s.length));

// 임계값 이상 확률(threshold 표시용)
function exceed(def, s, median) {
  const out = [], step = def.bin_width, c = Math.round(median);
  for (let x = c - 3 * step; x <= c + 3 * step; x += step) out.push({ x, p: Math.round((s.filter((v) => v >= x).length / s.length) * 1000) / 1000 });
  return out;
}

// 정의 반영 전 원본: 기준 예보의 하루(현지 시계) 최고(최저)를 정규분포로 보고 정수 반올림 구간에 나눈다(잠금 · 보정 · 보고 규칙 없음)
function rawProbs(def, base, civilWin, bins) {
  const isMin = /_min$/.test(def.measurement);
  let mu = isMin ? Infinity : -Infinity, sd = 1;
  for (let i = 0; i < base.mean.length; i++) { const t = base.t0 + i * base.step; if (t >= civilWin[0] && t < civilWin[1] && (isMin ? base.mean[i] < mu : base.mean[i] > mu)) { mu = base.mean[i]; sd = base.sd[i]; } }
  return round3(bins.map((b) => (b.hi === null ? 1 : normCdf(b.hi + 0.5, mu, sd)) - (b.lo === null ? 0 : normCdf(b.lo - 0.5, mu, sd))));
}

// 누적 확률(정수 눈금): le[i] = P(판정 숫자 < from+i+1) — 정수 값이면 P(≤ from+i). 어떤 구간이든 이것으로 다시 셀 수 있다(구간 확률 계산)
function cdfOf(s) {
  const lo = Math.floor(q(s, 0.002)), hi = Math.ceil(q(s, 0.998)), le = [];
  let j = 0;
  for (let k = lo; k <= hi; k++) { while (j < s.length && s[j] < k + 1) j++; le.push(Math.round((j / s.length) * 1000) / 1000); }
  return { from: lo, le };
}

// 발행 1건의 확률 계산. 반환: { bins(p 포함), quantiles, exceed?, baselines, diag }
function forecast(def, input) {
  const s = sample(def, input.base, input.win, { seed: input.seed, n: input.n, lock: input.lock, calib: input.calib });
  const med = q(s, 0.5), bins = binsFor(def, med), p = probs(bins, s);
  const clim = sample(def, input.clim, input.win, { seed: input.seed + ':clim', n: input.n_clim || 1500 });
  const out = {
    bins: bins.map((b, i) => ({ lo: b.lo, hi: b.hi, p: p[i] })),
    quantiles: { q10: r1(q(s, 0.1)), q25: r1(q(s, 0.25)), q50: r1(med), q75: r1(q(s, 0.75)), q90: r1(q(s, 0.9)) },
    cdf: cdfOf(s),
    baselines: { climatology: probs(bins, clim), raw: rawProbs(def, input.base, input.civil_win, bins) },
    diag: { sd: r1(Math.sqrt(s.reduce((a, v) => a + (v - med) ** 2, 0) / s.length)) },
  };
  if (def.presentation === 'thresholds') out.exceed = exceed(def, s, med);
  return out;
}

module.exports = { forecast, sample, binsFor, inBin, probs, round3, rawProbs, drawPath, q, cdfOf };
