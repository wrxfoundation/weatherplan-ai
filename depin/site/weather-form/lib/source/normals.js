'use strict';
// 평년(기준선) 만들기 — 실제 API 를 붙이면 시뮬레이션 평년 대신 관측 기록으로 만든다(README 30절 1).
// 입력: 지점의 하루 기록 [{ date: 'YYYY-MM-DD', value }](여러 해). 출력: 그 날짜 앞뒤 ±window 일(해 무관) 값의 평균 · 표준편차 · 표본 수.
// 기록이 minYears 해 미만이면 null — 화면은 그 정의의 기준선을 「확인 필요」로 둔다(지어내지 않는다).
const doy = (d) => { const t = Date.parse(d + 'T00:00:00Z'), y = new Date(t).getUTCFullYear(); return Math.floor((t - Date.UTC(y, 0, 1)) / 864e5); };
function build(records, { window = 7, minYears = 10 } = {}) {
  const years = new Set(records.map((r) => r.date.slice(0, 4)));
  if (years.size < minYears) return null;
  const byDoy = Array.from({ length: 366 }, () => []);
  for (const r of records) if (Number.isFinite(r.value)) byDoy[doy(r.date)].push(r.value);
  return {
    years: years.size,
    at(date) {
      const c = doy(date), xs = [];
      for (let k = -window; k <= window; k++) xs.push(...byDoy[(c + k + 366) % 366]);
      if (xs.length < minYears) return null;
      const mean = xs.reduce((a, b) => a + b, 0) / xs.length, sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (xs.length - 1));
      return { mean: Math.round(mean * 100) / 100, sd: Math.round(sd * 100) / 100, n: xs.length };
    },
    // 강수: 측정 가능한 날 비율 · 비 오는 날 평균 양
    precipAt(date) {
      const c = doy(date), xs = [];
      for (let k = -window; k <= window; k++) xs.push(...byDoy[(c + k + 366) % 366]);
      if (xs.length < minYears) return null;
      const wet = xs.filter((v) => v > 0);
      return { pop: Math.round((wet.length / xs.length) * 1000) / 1000, amt: wet.length ? Math.round((wet.reduce((a, b) => a + b, 0) / wet.length) * 100) / 100 : 0, n: xs.length };
    },
  };
}
module.exports = { build };
