'use strict';
// 데이터 어댑터 인터페이스(README 9절 데이터 계약). 판정지수 · 예보 API 경로는 이 저장소 밖에 있으므로
// 1차 빌드는 예시 자료 어댑터(sample)만 있다. 실제 어댑터는 같은 메서드를 채워 DATA_ADAPTER 로 고른다.
//
//   name                         어댑터 이름
//   sample_data                  true 면 모든 화면 · 응답에 「예시 자료」 표시
//   now()                        기준 시각(ms). 예시 자료는 고정 시각을 쓴다(시간이 지나도 채점 상태가 흔들리지 않게)
//   definitions()                ObservationDefinition[]
//   issuances()                  Issuance[]      — 고치지 않는다
//   verifications()              Verification[]
//   corrections()                정정 공지[]      — { id, issuance_id, published_at, note:{ko,en} }
//   contractLinks()              ContractLink[]  — 미국판 · CONTRACT_LAYER=on 에서만 밖으로 나간다
//   climatology(defId, date, bins)  기준선 확률(구간마다)
//   (실제 운영의 발행 쪽 — lib/issue.js 가 쓴다) baseForecast(location, issuedAt, from, to) · climForecast(location, from, to) · observedSoFar(def, date, at)
const { verifyFingerprint } = require('../canon');
const { sumP } = require('../scoring');

const ADAPTERS = {
  sim: () => require('./sim'),
  // live: 라이브 코드 저장소 쪽에서 채운다. 1차 빌드에서는 만들지 않는다
};

function validate(a) {
  const errs = [];
  const defs = new Map(a.definitions().map((d) => [d.id, d]));
  for (const d of defs.values()) {
    for (const k of ['id', 'city', 'station', 'variable', 'unit', 'rounding', 'day_window', 'source_report', 'finalized_at_rule', 'revision_rule', 'country']) if (d[k] === undefined) errs.push(`정의 ${d.id}: ${k} 없음`);
    if (d.measurement && !['degree_days', 'period_mean', 'precip_occurrence', 'precip_total', 'snow_total'].includes(d.measurement) && !require('../engine/measure').MEASUREMENTS.includes(d.measurement)) errs.push(`정의 ${d.id}: 측정 방식 ${d.measurement}`);
    if ((d.measurement === 'degree_days' || d.measurement === 'period_mean') && (!Array.isArray(d.components) || Math.abs(d.components.reduce((x, c) => x + c.weight, 0) - 1) > 1e-9)) errs.push(`정의 ${d.id}: 도일 구성 지점 가중치 합 ≠ 1`);
    if (typeof d.kr_city !== 'boolean') errs.push(`정의 ${d.id}: kr_city 는 true/false`);
    if (d.country === 'KR' && !d.kr_city) errs.push(`정의 ${d.id}: 한국 지점인데 kr_city=false`);
  }
  for (const i of a.issuances()) {
    if (!defs.has(i.definition_id)) errs.push(`발행 ${i.id}: 없는 정의 ${i.definition_id}`);
    if (i.baselines) for (const k of Object.keys(i.baselines)) if (i.baselines[k].length !== i.bins.length || Math.abs(i.baselines[k].reduce((x, y) => x + y, 0) - 1) > 1e-9) errs.push(`발행 ${i.id}: 기준선 ${k} 모양이 다름`);
    if (Math.abs(sumP(i.bins) - 1) > 1e-9) errs.push(`발행 ${i.id}: 확률 합 ≠ 1`);
    if (i.bins.some((b) => !(b.p >= 0 && b.p <= 1))) errs.push(`발행 ${i.id}: 확률은 0~1`);
    if (!verifyFingerprint(i)) errs.push(`발행 ${i.id}: 지문이 내용과 맞지 않음(발행값이 바뀌었다)`);
  }
  // 우리 판정값이 정산 출처인 계약 · 한국 지점 계약은 싣지 않는다(README 3절 6 · 14)
  for (const c of a.contractLinks()) {
    const d = defs.get(c.definition_id);
    if (!d) errs.push(`계약 연결: 없는 정의 ${c.definition_id}`);
    else if (d.kr_city || d.country === 'KR') errs.push(`계약 연결: 한국 지점 ${d.id} 는 실을 수 없다`);
    if (c.settles_on_our_values) errs.push(`계약 연결: ${c.definition_id} 는 우리 판정값이 정산 출처 — 싣지 않는다`);
  }
  return errs;
}

function load(name) {
  const f = ADAPTERS[name];
  if (!f) throw new Error('알 수 없는 DATA_ADAPTER: ' + name);
  const a = f();
  const errs = validate(a);
  if (errs.length) throw new Error('어댑터 자료 검사 실패:\n  ' + errs.join('\n  '));
  return a;
}

module.exports = { load, validate, ADAPTERS };
