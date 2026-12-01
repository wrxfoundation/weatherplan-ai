'use strict';
// 정규분포 누적확률(Abramowitz–Stegun 7.1.26) — 예시 자료의 기준선 · 예시 예보 구간 확률에 쓴다
function erf(x) {
  const s = x < 0 ? -1 : 1; x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
}
const normCdf = (x, mu, sd) => 0.5 * (1 + erf((x - mu) / (sd * Math.SQRT2)));

// 정수 포함 구간 [lo, hi] 의 확률(연속 보정 ±0.5). null = 열린 끝
function binProb(lo, hi, mu, sd) {
  const a = lo === null ? 0 : normCdf(lo - 0.5, mu, sd), b = hi === null ? 1 : normCdf(hi + 0.5, mu, sd);
  return Math.max(0, b - a);
}

// 「그 밖」 구간이 있으면 나머지 확률을 거기에 둔다
function binProbs(bins, mu, sd) {
  const ps = bins.map((b) => (b.label === 'other' ? null : binProb(b.lo, b.hi, mu, sd)));
  const known = ps.reduce((s, p) => s + (p || 0), 0);
  return ps.map((p) => (p === null ? Math.max(0, 1 - known) : p));
}

const dayOfYear = (dateStr) => { const d = new Date(dateStr + 'T00:00:00Z'); return Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5); };

module.exports = { erf, normCdf, binProb, binProbs, dayOfYear };
