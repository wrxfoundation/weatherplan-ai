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
  const spread = Math.min(1.8, Math.max(0.5, 1 + w * (ratio - 1)));
  return { bias: Math.round(bias * 100) / 100, spread: Math.round(spread * 100) / 100, n: h.length };
}

module.exports = { fit, WINDOW_DAYS };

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
