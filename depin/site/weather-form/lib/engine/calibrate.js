'use strict';
// 지점 편향 · 퍼짐 보정(PRD 「지점별 과거 오차로 예보를 보정하고, 확률이 실제 빈도와 맞도록 보정 곡선을 매주 다시 맞춘다」).
// 관측 정의 × 리드타임마다, 발행 시각 전에 이미 채점이 끝난 것만 쓴다(뒤늦은 정보로 과거를 고치지 않는다).
//   bias   : 보정 전 기준으로 본 중앙값 오차의 평균(최근 WINDOW 일), 표본이 적으면 0 쪽으로 줄인다
//   spread : 보정 전 기준 오차 ÷ 예측 퍼짐의 RMS — 1 보다 크면 예보가 너무 자신 있었다는 뜻
const WINDOW_DAYS = 28, K = 10;

function fit(history, now) {
  // history: [{ due_at, observed, q50, sd, bias_applied, spread_applied }]
  const h = history.filter((x) => x.due_at <= now && x.due_at > now - WINDOW_DAYS * 864e5 && Number.isFinite(x.observed));
  if (!h.length) return { bias: 0, spread: 1, n: 0 };
  const res = h.map((x) => x.observed - (x.q50 - x.bias_applied));
  const mean = res.reduce((a, b) => a + b, 0) / h.length;
  const bias = (h.length / (h.length + K)) * mean;
  const z2 = h.map((x, i) => ((res[i] - mean) / Math.max(0.3, x.sd / x.spread_applied)) ** 2);
  const ratio = Math.sqrt(z2.reduce((a, b) => a + b, 0) / h.length);
  const w = h.length / (h.length + K);
  let spread = Math.min(1.8, Math.max(0.5, 1 + w * (ratio - 1)));
  // 80% 범위 적중률로 한 번 더 맞춘다(12/1): 판정 값이 정수 · 0.1 단위라 끝값이 범위에 포함되면 실제 포함률이 80% 를 넘는다.
  // 포함률 c 가 정규분포에서 뜻하는 퍼짐 배율 = 1.2816 ÷ Φ⁻¹((1 + c) / 2) — 지난번 적용 배율에 곱해, 표본이 많을수록 강하게
  const cov = h.filter((x) => typeof x.in80 === 'number');
  if (cov.length >= 8) {
    const c = Math.min(0.985, Math.max(0.3, cov.reduce((a, x) => a + x.in80, 0) / cov.length));
    const applied = cov.reduce((a, x) => a + x.spread_applied, 0) / cov.length;
    const target = applied * (1.2816 / zOf((1 + c) / 2)), wc = 0.5 * cov.length / (cov.length + K);      // 오차 크기(RMS)와 반반 — 계절이 바뀔 때 한쪽으로 쏠리지 않게
    spread = Math.min(1.8, Math.max(0.5, (1 - wc) * spread + wc * target));
  }
  return { bias: Math.round(bias * 100) / 100, spread: Math.round(spread * 100) / 100, n: h.length };
}
// 표준정규 분위수(Acklam 근사) — 0 < p < 1
function zOf(p) {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155211122];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const q = p < 0.5 ? p : 1 - p, s = p < 0.5 ? -1 : 1;
  if (q < 0.02425) { const r = Math.sqrt(-2 * Math.log(q)); return s * -(((((c[0] * r + c[1]) * r + c[2]) * r + c[3]) * r + c[4]) * r + c[5]) / ((((d[0] * r + d[1]) * r + d[2]) * r + d[3]) * r + 1); }
  const r = q - 0.5, t = r * r; return s * -(((((a[0] * t + a[1]) * t + a[2]) * t + a[3]) * t + a[4]) * t + a[5]) * r / (((((b[0] * t + b[1]) * t + b[2]) * t + b[3]) * t + b[4]) * t + 1);
}

module.exports = { fit, WINDOW_DAYS, zOf };

// 도일용 보정: 편향을 「하루 평균 기온(°F)」 단위로 배운다 — 남은 날 수가 다른 발행끼리도 같은 잣대로 섞인다
//   history: [{ due_at, observed, q50, sd, slope, bias_applied, spread_applied }] — slope = 하루 평균 1°F 가 합계를 바꾸는 양(HDD 는 음수)
function fitDD(history, now) {
  const h = history.filter((x) => x.due_at <= now && x.due_at > now - 42 * 864e5 && Number.isFinite(x.observed) && Math.abs(x.slope) > 0.5);
  if (!h.length) return { bias: 0, spread: 1, n: 0 };
  const res = h.map((x) => (x.observed - x.q50) / x.slope + x.bias_applied);
  const mean = res.reduce((a, b) => a + b, 0) / h.length, w = h.length / (h.length + K);
  const z2 = h.map((x) => ((x.observed - x.q50) / Math.max(0.5, x.sd / x.spread_applied)) ** 2);
  const ratio = Math.sqrt(z2.reduce((a, b) => a + b, 0) / h.length);
  return { bias: Math.round(w * mean * 100) / 100, spread: Math.round(Math.min(1.8, Math.max(0.5, 1 + w * (ratio - 1))) * 100) / 100, n: h.length };
}
module.exports.fitDD = fitDD;

// 강수용 보정: 발생은 로짓 이동(관측 빈도 대 낸 확률), 양은 배율(관측 합계 ÷ 낸 평균) — 발행 시각 전에 채점이 끝난 것만
//   history: [{ due_at, occ_obs?, occ_p?, observed?, mean_pred?, bias_applied, spread_applied }]
function fitPrecip(history, now) {
  const h = history.filter((x) => x.due_at <= now && x.due_at > now - 42 * 864e5);
  if (!h.length) return { bias: 0, spread: 1, n: 0 };
  const lg = (p) => Math.log(p / (1 - p)), cl = (p) => Math.min(0.97, Math.max(0.03, p)), w = h.length / (h.length + K);
  const occ = h.filter((x) => Number.isFinite(x.occ_obs) && Number.isFinite(x.occ_p));
  let bias = 0;
  if (occ.length) { const fo = occ.reduce((a, x) => a + x.occ_obs, 0) / occ.length, fp = occ.reduce((a, x) => a + x.occ_p, 0) / occ.length; bias = w * (lg(cl(fo)) - lg(cl(fp))) + (occ.reduce((a, x) => a + x.bias_applied, 0) / occ.length) * w; }
  const tot = h.filter((x) => Number.isFinite(x.observed) && x.mean_pred > 0);
  let spread = 1;
  if (tot.length) { const ro = tot.reduce((a, x) => a + x.observed, 0), rp = tot.reduce((a, x) => a + x.mean_pred / x.spread_applied, 0); spread = Math.min(1.6, Math.max(0.6, 1 + w * (ro / Math.max(1, rp) - 1))); }
  return { bias: Math.round(Math.max(-2, Math.min(2, bias)) * 100) / 100, spread: Math.round(spread * 100) / 100, n: h.length };
}
module.exports.fitPrecip = fitPrecip;
