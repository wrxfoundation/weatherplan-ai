'use strict';
// 예보지수 쪽 어댑터 계약 — 실제 API(케이웨더 예보지수 · 관측 수집)를 붙일 때 이 모양만 맞추면 발행 · 채점 길(lib/issue.js)은 그대로 쓴다.
// 시뮬레이션(tools/make-sim.js 의 SOURCE)도 같은 계약을 따른다. check(source, probe) 로 붙이기 전에 모양을 확인한다.
const METHODS = {
  zoneOf: '(location) → { std: 시간, dst: "US" | "EU" | null }',
  baseForecast: '(location, issuedAtMs, fromMs, toMs) → { t0, step(ms), mean[], sd[], rho?, common? } — 정시 기온 평균 · 표준편차(지점 단위 °F/°C)',
  climForecast: '(location, fromMs, toMs) → baseForecast 와 같은 모양 — 평년(기준선). lib/source/normals.js 로 관측 기록에서 만들 수 있다',
  observedSoFar: '(def, date, atMs) → 판정 숫자 | null — 당일 발행 때 이미 관측된 값(관측 잠금)',
  observedDailyAvg: '(location, date) → 하루 평균(기후보고식) | null — 도일',
  basePrecip: '(location, issuedAtMs, dates[]) → [{ date, pop(0~1), amt(비 오는 날 평균 양) }]',
  climPrecip: '(location, dates[]) → basePrecip 와 같은 모양 — 평년',
  observedPrecip: '(location, date) → 하루 강수(미량 = 0) | null',
  observedSnow: '(location, date) → 하루 적설(미량 = 0) | null',
};
const H = 36e5;
function check(source, probe) {
  const errs = [];
  if (!source || typeof source.name !== 'string' || !source.name) errs.push('name(문자열)이 없다 — 발행 method.base 에 남는다');
  for (const m of Object.keys(METHODS)) if (typeof (source && source[m]) !== 'function') errs.push(`${m} 가 없다: ${METHODS[m]}`);
  if (errs.length || !probe) return errs;
  // 모양 확인(한 지점 · 한 시점): 배열 길이 · 값 범위
  try {
    const { location, at } = probe, z = source.zoneOf(location);
    if (!z || typeof z.std !== 'number') errs.push('zoneOf: std(숫자)가 없다');
    for (const k of ['baseForecast', 'climForecast']) {
      const f = k === 'baseForecast' ? source.baseForecast(location, at, at, at + 48 * H) : source.climForecast(location, at, at + 48 * H);
      if (!f || !Array.isArray(f.mean) || !Array.isArray(f.sd) || f.mean.length !== f.sd.length || !f.mean.length) errs.push(`${k}: mean[] · sd[] 길이가 같아야 한다`);
      else if (f.sd.some((x) => !(x > 0))) errs.push(`${k}: sd 는 0 보다 커야 한다`);
      else if (!(f.step > 0) || !Number.isFinite(f.t0)) errs.push(`${k}: t0 · step 이 없다`);
    }
    const day = new Date(at).toISOString().slice(0, 10), pr = source.basePrecip(location, at, [day]);
    if (!Array.isArray(pr) || pr.length !== 1 || !(pr[0].pop >= 0 && pr[0].pop <= 1) || !(pr[0].amt >= 0)) errs.push('basePrecip: [{ pop 0~1, amt ≥ 0 }] 가 아니다');
  } catch (e) { errs.push('시험 호출 실패: ' + e.message); }
  return errs;
}
module.exports = { METHODS, check };
