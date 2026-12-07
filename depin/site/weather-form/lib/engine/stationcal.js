'use strict';
// 지점별 출처 보정 · 섞기 — 「모든 모델이 판정 지점의 하루 최고를 낮게, 최저를 높게 본다」(12/6 · 12/7 Forecast Watch 공개 자료,
// research/market-check-1201.md 13절)를 고치는 층. 하루 최고 · 최저 「점 예보」(출처마다 숫자 하나)를 받아
//   ① 지점 × 출처마다 편향(예보 − 관측의 평균)을 지난 날짜로만 재서 빼고
//   ② 남은 오차 크기(σ)로 가중해 섞고(서로 닮은 오차 — 상관 rho — 를 넣어 퍼짐을 너무 좁히지 않는다)
//   ③ 섞은 값의 평균 · 표준편차를 낸다 → lib/issue.js 의 baseForecast(정시 평균 · 퍼짐)로 넘기거나 구간 확률로 바로 바꾼다.
// 표본이 적은 지점은 출처 전체(네트워크) 값 쪽으로 당긴다(n/(n+K)). 같은 날의 관측은 그날 예측에 쓰지 않는다(밀어 가며 검증).
// 숫자는 °C · °F 어느 쪽이든 한 단위로만 넣는다.

const SQ2PI = Math.sqrt(2 / Math.PI);
function phi(z) { // 표준정규 누적(Abramowitz–Stegun 7.1.26 · 오차 1.5e-7)
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2);
  return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}

// MAE · 편향만 알 때 오차의 σ(정규 가정): E|X| = σ√(2/π)·e^(−μ²/2σ²) + μ(1 − 2Φ(−μ/σ)) 를 σ 에 대해 푼다
function sigmaFromMae(mae, bias) {
  const mu = Math.abs(bias || 0);
  // MAE ≤ |편향| = 그 기간 오차가 모두 한쪽(정규로는 설명 안 됨). σ 를 모르므로 「편향을 빼도 MAE 그대로」로 보수적으로 둔다
  //   (12/7 바로잡음 — 처음 어림은 여기서 σ 를 0 가까이 둬서 보정 효과를 크게 잡았다)
  if (!(mae > mu)) return Math.max(0.05, (mae || 0.05) / SQ2PI);
  let lo = 1e-3, hi = 50;
  for (let i = 0; i < 80; i++) {
    const s = (lo + hi) / 2, e = s * SQ2PI * Math.exp(-mu * mu / (2 * s * s)) + mu * (1 - 2 * phi(-mu / s));
    if (e < mae) lo = s; else hi = s;
  }
  return (lo + hi) / 2;
}

// 지점 × 출처 하나의 편향 · σ. rows = [{ f, obs }] (지난 날짜만). prior = 네트워크 { bias, sigma } (없으면 0 · 표본 σ)
function fit(rows, prior, K = 10) {
  const ok = rows.filter((r) => Number.isFinite(r.f) && Number.isFinite(r.obs)), n = ok.length;
  const pb = prior && Number.isFinite(prior.bias) ? prior.bias : 0, ps = prior && prior.sigma > 0 ? prior.sigma : null;
  if (!n) return { n: 0, bias: pb, sigma: ps || 2, shrink: 0 };
  const e = ok.map((r) => r.f - r.obs), mean = e.reduce((a, b) => a + b, 0) / n, w = n / (n + K);
  const bias = w * mean + (1 - w) * pb;
  const sd = n > 1 ? Math.sqrt(e.reduce((a, x) => a + (x - mean) ** 2, 0) / (n - 1)) : (ps || 2);
  const sigma = ps ? Math.sqrt(w * sd * sd + (1 - w) * ps * ps) : sd;
  return { n, bias, sigma: Math.max(0.2, sigma), shrink: w };
}

// 출처마다 보정한 값을 섞는다. forecasts = { src: 값 }, stats = { src: { bias, sigma } }, rho = 출처끼리 오차 상관(모델들은 같은 관측 · 비슷한 물리를 쓴다)
//   가중치 = Σ⁻¹·1 / (1ᵀΣ⁻¹1)(오차 상관이 모두 같다고 본 최소 분산 가중), 분산 = wᵀΣw
function combine(forecasts, stats, rho = 0.6) {
  const src = Object.keys(forecasts).filter((s) => Number.isFinite(forecasts[s]) && stats[s] && stats[s].sigma > 0);
  if (!src.length) return null;
  const x = src.map((s) => forecasts[s] - (stats[s].bias || 0)), sg = src.map((s) => stats[s].sigma), k = src.length;
  // 같은 상관 Σ = D(ρ11ᵀ + (1−ρ)I)D — 역행렬을 닫힌 꼴로: (ρ11ᵀ + (1−ρ)I)⁻¹ = (I − ρ/(1−ρ+kρ)·11ᵀ)/(1−ρ)
  const u = sg.map((s) => 1 / s), su = u.reduce((a, b) => a + b, 0), c = rho / (1 - rho + k * rho);
  // 음수 가중(상관이 크면 나쁜 출처를 「빼는」 꼴)은 0 으로 자르고 나머지로 다시 나눈다 — 다 0 이면 σ⁻²
  let w = rho > 0 ? u.map((ui) => Math.max(0, ui * (ui - c * su))) : sg.map((s) => 1 / (s * s));
  if (!w.some((v) => v > 0)) w = sg.map((s) => 1 / (s * s));
  const sw = w.reduce((a, b) => a + b, 0); w = w.map((v) => v / sw);
  const mean = w.reduce((a, wi, i) => a + wi * x[i], 0);
  let v = 0;
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) v += w[i] * w[j] * sg[i] * sg[j] * (i === j ? 1 : rho);
  // 출처끼리 벌어진 정도가 σ 로 본 것보다 크면 그만큼 넓힌다(그날만 유난히 엇갈리는 날)
  const disp = k > 1 ? Math.sqrt(w.reduce((a, wi, i) => a + wi * (x[i] - mean) ** 2, 0)) : 0;
  const sd = Math.sqrt(v + Math.max(0, disp * disp - v * 0.5) * 0.5);
  return { mean, sd, weights: Object.fromEntries(src.map((s, i) => [s, Math.round(w[i] * 1000) / 1000])), used: src };
}

// 구간 확률(정수 판정 숫자): P(판정 = v) = P(v − 0.5 ≤ X < v + 0.5). 구간 폭이 넓으면 lo..hi 로
const binP = (mean, sd, lo, hi) => (hi === null ? 1 : phi((hi + 0.5 - mean) / sd)) - (lo === null ? 0 : phi((lo - 0.5 - mean) / sd));

// 밀어 가며 검증: days = [{ date, obs, f: { src: 값 } }] (한 지점 · 날짜 순). 그날 예측에는 그 전 window 일만 쓴다.
//   돌려주는 것: 출처마다 원래 값 · 보정 값의 MAE · ±1 비율, 섞은 값의 MAE · ±1 · 80% 범위 적중 · 구간 Brier(1단위 구간 이웃 셋)
function backtest(days, { window = 28, minN = 7, K = 10, rho = 0.6, priors = {}, tol = 1 } = {}) {
  const d = days.slice().sort((a, b) => (a.date < b.date ? -1 : 1)), srcs = [...new Set(d.flatMap((x) => Object.keys(x.f || {})))];
  const acc = (o) => ({ n: 0, ae: 0, w1: 0, ...o });
  const raw = Object.fromEntries(srcs.map((s) => [s, acc()])), cor = Object.fromEntries(srcs.map((s) => [s, acc()])), mix = acc({ in80: 0, brier: 0 });
  for (let i = 0; i < d.length; i++) {
    const day = d[i]; if (!Number.isFinite(day.obs)) continue;
    const past = d.slice(Math.max(0, i - window), i).filter((x) => Number.isFinite(x.obs));
    const stats = {};
    for (const s of srcs) {
      const v = day.f && day.f[s]; if (!Number.isFinite(v)) continue;
      raw[s].n++; raw[s].ae += Math.abs(v - day.obs); raw[s].w1 += Math.abs(v - day.obs) <= tol ? 1 : 0;
      const rows = past.map((x) => ({ f: x.f && x.f[s], obs: x.obs }));
      if (rows.filter((r) => Number.isFinite(r.f)).length < minN && !priors[s]) continue;
      stats[s] = fit(rows, priors[s], K);
      const c = v - stats[s].bias; cor[s].n++; cor[s].ae += Math.abs(c - day.obs); cor[s].w1 += Math.abs(c - day.obs) <= tol ? 1 : 0;
    }
    const m = combine(day.f || {}, stats, rho); if (!m) continue;
    const err = m.mean - day.obs; mix.n++; mix.ae += Math.abs(err); mix.w1 += Math.abs(err) <= tol ? 1 : 0;
    mix.in80 += Math.abs(err) <= 1.2816 * m.sd ? 1 : 0;
    // 구간 Brier: 관측이 든 정수 구간과 이웃 둘(세 칸)만 — 전체 합을 쓰는 RPS 는 lib/scoring.js 의 일
    const ob = Math.round(day.obs), c0 = Math.round(m.mean); let b = 0;
    for (let v = c0 - 3; v <= c0 + 3; v++) { const p = binP(m.mean, m.sd, v, v); b += (p - (v === ob ? 1 : 0)) ** 2; }
    mix.brier += b;
  }
  const out = (a) => (a.n ? { n: a.n, mae: Math.round(a.ae / a.n * 100) / 100, within: Math.round(a.w1 / a.n * 1000) / 10 } : { n: 0 });
  const r = { sources: Object.fromEntries(srcs.map((s) => [s, { raw: out(raw[s]), corrected: out(cor[s]) }])), blend: Object.assign(out(mix), mix.n ? { cover80: Math.round(mix.in80 / mix.n * 1000) / 10, brier: Math.round(mix.brier / mix.n * 1000) / 1000 } : {}) };
  const best = srcs.filter((s) => raw[s].n).sort((a, b) => raw[a].ae / raw[a].n - raw[b].ae / raw[b].n)[0];
  r.best_raw = best ? { source: best, mae: out(raw[best]).mae } : null;
  return r;
}

// 공개 집계(MAE · 편향만, 날짜별 값 없음)에서 「지점 편향을 빼면」의 어림 — 같은 기간에서 잰 값이라 실제보다 좋게 나온다(낙관적)
function estimateFromAggregates(rows, tol = 1) {
  // within_raw = 같은 정규 어림으로 본 「그대로」의 ±tol 비율 — 보정 뒤 값과는 이것끼리 견준다(실제 비율과 어림 사이 차이를 지우려고)
  return rows.map((r) => { const s = sigmaFromMae(r.mae, r.bias), b = r.bias || 0; return Object.assign({}, r, { sigma: s, mae_corrected: s * SQ2PI, within_raw: 100 * (phi((tol - b) / s) - phi((-tol - b) / s)), within_corrected: 100 * (2 * phi(tol / s) - 1) }); });
}

module.exports = { phi, sigmaFromMae, fit, combine, binP, backtest, estimateFromAggregates };
