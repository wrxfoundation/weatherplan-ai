'use strict';
// 도일(HDD · CDD · TDD) 엔진 — 한 지점 또는 여러 지점 가중(가스 소비 가중 HDD · 전력 수요 가중 TDD 등)의 기간 합계 분포.
//   하루 도일 = HDD: max(0, 기준 − 하루 평균) · CDD: max(0, 하루 평균 − 기준) · TDD: 둘의 합
//   하루 평균 = 기후보고식 (하루 최고 + 최저) ÷ 2 (지방표준시 하루). 이미 끝난 날은 관측값으로 고정(관측 잠금)
//   남은 날: 예보지수의 하루 평균 · 퍼짐 → 날끼리 자기상관 + 기간 공통 성분 + 지점끼리 상관
// 날씨 지표 그대로 낸다. 정산지수 · 계약 가치로 바꾸지 않는다(README 3절 2).
const { rng } = require('./rng');
const { binsFor, probs, round3, q } = require('./forecast');
const { normCdf } = require('../stats');

// gdd = 생육 도일(평균법, 상한 cap): max(0, min(평균, 상한) − 기준)
// anom = 편차 그대로(평균 − 기준): 전지구 기온처럼 기간 「평균」을 내는 정의(aggregate: 'mean')에 쓴다
const ddOf = (kind, base, avg, cap) => (kind === 'anom' ? avg - base : kind === 'hdd' ? Math.max(0, base - avg) : kind === 'cdd' ? Math.max(0, avg - base) : kind === 'gdd' ? Math.max(0, Math.min(avg, cap === undefined ? Infinity : cap) - base) : Math.abs(avg - base));

// comps: [{ weight, days: [{ date, mu, sd, observed }] }] — observed 가 수이면 그날은 고정
function sample(def, comps, opt) {
  const o = opt || {}, r = rng(o.seed || 'dd'), N = o.n || 2000, out = new Float64Array(N);
  const rho = o.rho_day || 0.7, c = o.common || 0.5, corr = o.city_corr || 0.45, b = (o.calib && o.calib.bias) || 0, sp = (o.calib && o.calib.spread) || 1;
  const mean = def.aggregate === 'mean';
  for (let k = 0; k < N; k++) {
    const zg = r.g(); let total = 0;
    for (const cp of comps) {
      const zc = Math.sqrt(corr) * zg + Math.sqrt(1 - corr) * r.g(); let e = r.g(), sum = 0;
      for (let i = 0; i < cp.days.length; i++) {
        const d = cp.days[i];
        if (i) e = rho * e + Math.sqrt(1 - rho * rho) * r.g();
        const avg = Number.isFinite(d.observed) ? d.observed : d.mu + b + sp * d.sd * (Math.sqrt(c) * zc + Math.sqrt(1 - c) * e);
        sum += ddOf(def.dd_kind, def.base_temp, avg, def.cap_temp);
      }
      total += cp.weight * (mean ? sum / cp.days.length : sum);
    }
    out[k] = total + (def.report_sd ? def.report_sd * r.g() : 0);      // 발표 기관 값과 일 자료 평균의 차이(가정)
  }
  return Array.from(out).sort((x, y) => x - y);
}

// 누적 확률(눈금 step): le[i] = P(합계 < from + (i+1)·step)
function cdfStep(s, step) {
  const lo = step * Math.floor(q(s, 0.002) / step), hi = step * Math.ceil(q(s, 0.998) / step), le = [];
  let j = 0;
  for (let v = lo + step; v <= hi + step; v += step) { while (j < s.length && s[j] < v) j++; le.push(Math.round((j / s.length) * 1000) / 1000); }
  return { from: lo, step, le };
}

const r1 = (x) => Math.round(x * 10) / 10;

// 정의 반영 전 원본: 24시간 평균으로 하루 도일을 계산해 더하고, 관측된 날도 원본 예보 그대로 · 지점 · 날 사이 상관 없이 정규분포로 본다(보정 없음)
function rawProbs(def, comps, bins) {
  let mu = 0, v = 0;
  for (const cp of comps) for (const d of cp.days) { mu += cp.weight * ddOf(def.dd_kind, def.base_temp, d.mu_raw !== undefined ? d.mu_raw : d.mu, def.cap_temp); v += (cp.weight * d.sd) ** 2; }
  if (def.aggregate === 'mean') { const nd = comps[0].days.length; mu /= nd; v /= nd * nd; }
  const sd = Math.max(1, Math.sqrt(v));
  return round3(bins.map((bb) => (bb.hi === null ? 1 : normCdf(bb.hi + 1, mu, sd)) - (bb.lo === null ? 0 : normCdf(bb.lo, mu, sd))));
}

function forecast(def, input) {
  const s = sample(def, input.comps, { seed: input.seed, n: input.n, calib: input.calib });
  // 구간 폭: 정의의 기본 폭에서 ×1 · ×2 · ×4 가운데 가운데 구간들이 5~95% 범위를 덮는 가장 작은 것(다음 달처럼 넓은 분포에서 양 끝에 확률이 몰리지 않게)
  const span = q(s, 0.95) - q(s, 0.05);
  const mult = [1, 2, 4].find((m) => def.bin_width * m * def.inner_bins >= span) || 4;
  const med = q(s, 0.5);
  // 도일은 0 아래가 없다 — 0 아래만 덮는 구간은 빼고, 첫 구간이 0 이하에서 시작하면 「~이하」로 둔다
  const bins = binsFor(Object.assign({}, def, { bin_width: def.bin_width * mult }), med).filter((bb) => !(bb.hi !== null && bb.hi < 0));
  if (bins[0].lo !== null && bins[0].lo <= 0) bins[0] = { lo: null, hi: bins[0].hi };
  const p = probs(bins, s);
  const clim = sample(def, input.clim_comps, { seed: input.seed + ':clim', n: input.n_clim || 1500, rho_day: 0.75, common: 0.4 });
  return {
    bins: bins.map((bb, i) => ({ lo: bb.lo, hi: bb.hi, p: p[i] })),
    quantiles: { q10: r1(q(s, 0.1)), q25: r1(q(s, 0.25)), q50: r1(med), q75: r1(q(s, 0.75)), q90: r1(q(s, 0.9)) },
    cdf: cdfStep(s, def.cdf_step || 1),
    baselines: { climatology: probs(bins, clim), raw: rawProbs(def, input.comps, bins) },
    diag: { sd: r1(Math.sqrt(s.reduce((a, x) => a + (x - med) ** 2, 0) / s.length)) },
  };
}

module.exports = { forecast, sample, ddOf, cdfStep, rawProbs };
