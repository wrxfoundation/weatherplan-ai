'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { canonical, fingerprint, verifyFingerprint } = require('../lib/canon');
const sample = require('../lib/adapter/sim');

test('정규화 JSON 은 키 순서와 무관하다', () => {
  assert.strictEqual(canonical({ b: 1, a: [2, { d: null, c: 'x' }] }), canonical({ a: [2, { c: 'x', d: null }], b: 1 }));
  assert.strictEqual(canonical({ b: 1, a: 2 }), '{"a":2,"b":1}');
});

test('지문은 fingerprint_sha256 · ledger_ref 를 빼고 계산한다', () => {
  const i = { id: 'x', bins: [{ lo: 1, hi: 2, p: 1 }], ledger_ref: null };
  const f = fingerprint(i);
  assert.strictEqual(fingerprint(Object.assign({}, i, { ledger_ref: 'tx123', fingerprint_sha256: 'zzz' })), f);
  assert.match(f, /^[0-9a-f]{64}$/);
});

test('시뮬레이션 자료의 모든 발행 지문이 맞고, 값 하나만 바꿔도 깨진다', () => {
  for (const i of sample.issuances()) assert.ok(verifyFingerprint(i), i.id);
  const i = JSON.parse(JSON.stringify(sample.issuances()[0]));
  i.bins[0].p += 0.01;
  assert.ok(!verifyFingerprint(i));
});
