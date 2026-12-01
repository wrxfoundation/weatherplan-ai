'use strict';
// 발행 지문을 남길 「공개 기록」 어댑터 자리. 방식은 개발 쪽과 협의 중(README 4절) — 1차 빌드는 SHA-256 을 계산 · 저장 · 표시만 하고
// 기록은 남기지 않는다(ledger_ref = null). 방식이 정해지면 LEDGER_ADAPTER 로 고르고 record() 를 채운다.
const ADAPTERS = {
  none: { name: 'none', record: async () => null },
};
function get(name) {
  const a = ADAPTERS[name];
  if (!a) throw new Error('알 수 없는 LEDGER_ADAPTER: ' + name);
  return a;
}
module.exports = { get, ADAPTERS };
