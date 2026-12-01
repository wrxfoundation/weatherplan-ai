'use strict';
// 강수 · 적설 엔진 — 판정 기준대로: 기후보고는 「미량(T)」을 0 으로 센다. 예보지수의 강수 확률은 미량까지 「강수 있음」으로 본다(가정)
//   하루 발생(occurrence): P(측정 가능한 강수 ≥ 1 단위) — 미량 몫을 빼고, 주간 보정의 로짓 이동을 더한다
//   기간 합계(total): 남은 날마다 발생 × 감마 양, 달 공통 배율(날끼리 이어지는 비 많은 달 · 적은 달), 끝난 날은 관측값 고정
//   적설(snow): 그날 기온 표본이 낮을 때만 강수를 눈으로(33°F 이하 10:1, 33~36°F 5:1), 0.1 in 단위
const { rng } = require('./rng');
const { binsFor, probs, round3, q } = require('./forecast');
const { cdfStep } = require('./degreedays');
const { normCdf } = require('../stats');

const logit = (p) => Math.log(p / (1 - p)), sigm = (x) => 1 / (1 + Math.exp(-x));
const clip = (p) => Math.min(0.995, Math.max(0.005, p));
// 미량 몫을 뺀 측정 가능 강수 확률
function measurableP(def, pop, calib) { return clip(sigm(logit(clip(pop * (def.model.measurable_share || 0.8))) + ((calib && calib.bias) || 0))); }

function gamma(r, k, mean) {
  const kk = k < 1 ? k + 1 : k, d = kk - 1 / 3, c = 1 / Math.sqrt(9 * d);
  let v, x; for (;;) { do { x = r.g(); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = r.u(); if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) break; }
  let g = d * v; if (k < 1) g *= Math.pow(r.u(), 1 / k);
  return (g * mean) / k;
}

// days: [{ date, pop, amt, observed, t_mu, t_sd }] (단위: 정의의 측정 단위 정수, 적설은 강수 단위 → 0.1 in 로 바꿈)
function sample(def, days, opt) {
  const o = opt || {}, r = rng(o.seed || 'p'), N = o.n || 2000, out = new Float64Array(N), sp = (o.calib && o.calib.spread) || 1, snow = def.precip_kind === 'snow';
  for (let k = 0; k < N; k++) {
    const month = Math.exp(0.25 * r.g() - 0.03125); let tot = 0;
    for (const d of days) {
      if (Number.isFinite(d.observed)) { tot += d.observed; continue; }
      if (r.u() >= measurableP(def, d.pop, o.calib)) continue;
      const a = Math.max(1, Math.round(gamma(r, 0.8, d.amt * sp * month)));
      if (snow) { const tf = d.t_mu + d.t_sd * r.g(), ratio = tf <= 33 ? 10 : tf <= 36 ? 5 : 0; tot += Math.round((a / 10) * ratio); }
      else tot += a;
    }
    out[k] = tot;
  }
  return Array.from(out).sort((x, y) => x - y);
}

const r1 = (x) => Math.round(x * 10) / 10;

// 정의 반영 전 원본: 미량까지 강수로 본 확률 · 양을 그대로(발생은 pop, 합계는 Σ pop·양의 정규 근사), 보정 · 적설 기온 판정 없음
function rawProbs(def, days, bins) {
  if (def.presentation === 'occurrence') { const p = days[0].observed !== undefined && Number.isFinite(days[0].observed) ? (days[0].observed > 0 ? 1 : 0) : days[0].pop; return round3([1 - p, p]); }
  let mu = 0, v = 0;
  for (const d of days) { mu += d.pop * d.amt; v += d.pop * d.amt ** 2 * 2.25 - (d.pop * d.amt) ** 2; }      // 감마(모양 0.8)의 E[X²] = 2.25·평균²
  const sd = Math.max(1, Math.sqrt(v));
  return round3(bins.map((bb) => (bb.hi === null ? 1 : normCdf(bb.hi + 1, mu, sd)) - (bb.lo === null ? 0 : normCdf(bb.lo, mu, sd))));
}

function forecast(def, input) {
  const s = sample(def, input.days, { seed: input.seed, n: input.n, calib: input.calib });
  const clim = sample(def, input.clim_days, { seed: input.seed + ':clim', n: input.n_clim || 1500 });
  let bins;
  if (def.presentation === 'occurrence') bins = [{ lo: null, hi: 0 }, { lo: 1, hi: null }];
  else {
    const span = q(s, 0.95) - q(s, 0.05), mult = [1, 2, 4].find((m) => def.bin_width * m * def.inner_bins >= span) || 4;
    bins = binsFor(Object.assign({}, def, { bin_width: def.bin_width * mult }), q(s, 0.5)).filter((bb) => !(bb.hi !== null && bb.hi < 0));
    if (bins[0].lo !== null && bins[0].lo <= 0) bins[0] = { lo: null, hi: Math.max(0, bins[0].hi) };
  }
  const p = probs(bins, s), med = q(s, 0.5);
  return {
    bins: bins.map((bb, i) => ({ lo: bb.lo, hi: bb.hi, p: p[i] })),
    quantiles: { q10: r1(q(s, 0.1)), q25: r1(q(s, 0.25)), q50: r1(med), q75: r1(q(s, 0.75)), q90: r1(q(s, 0.9)) },
    cdf: cdfStep(s, def.cdf_step || 1),
    baselines: { climatology: probs(bins, clim), raw: rawProbs(def, input.days, bins) },
    diag: { sd: r1(Math.sqrt(s.reduce((a, x) => a + (x - med) ** 2, 0) / s.length)), p_meas: def.presentation === 'occurrence' ? p[1] : null, mean: r1(s.reduce((a, x) => a + x, 0) / s.length) },
  };
}

module.exports = { forecast, sample, measurableP, rawProbs, logit, sigm };
