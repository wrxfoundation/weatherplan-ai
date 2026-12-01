'use strict';
const test = require('node:test');
const assert = require('node:assert');
const S = require('../lib/scoring');

const ordered = [{ lo: null, hi: 41, p: 0.1 }, { lo: 42, hi: 43, p: 0.2 }, { lo: 44, hi: 45, p: 0.4 }, { lo: 46, hi: null, p: 0.3 }];
const withOther = [{ lo: 42, hi: 43, p: 0.12 }, { lo: 44, hi: 45, p: 0.31 }, { lo: 46, hi: 47, p: 0.27 }, { lo: 48, hi: 49, p: 0.17 }, { lo: null, hi: null, label: 'other', p: 0.13 }];

test('관측값이 든 구간: 열린 끝 · 「그 밖」', () => {
  assert.strictEqual(S.binIndex(ordered, 30), 0);
  assert.strictEqual(S.binIndex(ordered, 45), 2);
  assert.strictEqual(S.binIndex(ordered, 99), 3);
  assert.strictEqual(S.binIndex(withOther, 45), 1);
  assert.strictEqual(S.binIndex(withOther, 51), 4);
  assert.strictEqual(S.binIndex(withOther, 40), 4);
});

test('Brier · RPS 손 계산과 같다', () => {
  // 관측 44 → 세 번째 구간. Brier = (0.01 + 0.04 + 0.36 + 0.09)/4 = 0.125
  const sc = S.scoreIssuance({ bins: ordered }, 44);
  assert.strictEqual(sc.brier, 0.125);
  // 누적 P = .1 .3 .7, O = 0 0 1 → (.01 + .09 + .09)/3 = 0.0633
  assert.strictEqual(sc.rps, 0.0633);
  assert.ok(Math.abs(S.median(ordered) - 44.5) < 1e-9);
  assert.strictEqual(sc.abs_error, 0.5);
});

test('「그 밖」 구간이 있으면 RPS · 오차를 지어내지 않는다', () => {
  assert.strictEqual(S.isOrdered(withOther), false);
  const sc = S.scoreIssuance({ bins: withOther }, 45);
  assert.strictEqual(sc.rps, null);
  assert.strictEqual(sc.abs_error, null);
  assert.ok(sc.brier > 0);
});

test('BSS: 기준선보다 나으면 양수, 못하면 음수 · 표본 적음 표시', () => {
  const sharp = { iss: { bins: [{ lo: null, hi: 49, p: 0.9 }, { lo: 50, hi: null, p: 0.1 }], target_date: '2026-11-02' }, observed: 40, ref_probs: [0.5, 0.5] };
  const wrong = { iss: sharp.iss, observed: 60, ref_probs: [0.5, 0.5] };
  assert.ok(S.cellStats([sharp]).bss > 0);
  assert.ok(S.cellStats([wrong]).bss < 0);
  assert.strictEqual(S.cellStats([sharp], { few: 30 }).few, true);
});

test('신뢰도 그림: 낸 확률을 10% 구간으로 묶는다', () => {
  const e = { iss: { bins: [{ lo: null, hi: 49, p: 0.25 }, { lo: 50, hi: null, p: 0.75 }], target_date: '2026-11-02' }, observed: 60, ref_probs: [0.5, 0.5] };
  const rel = S.cellStats([e]).reliability;
  assert.strictEqual(rel[2].n, 1); assert.strictEqual(rel[2].freq, 0);
  assert.strictEqual(rel[7].n, 1); assert.strictEqual(rel[7].freq, 1);
});

test('BSS 가 4주 연속 0 미만이면 그 칸 발행을 멈춘다', () => {
  const bad = (d) => ({ iss: { bins: [{ lo: null, hi: 49, p: 0.9 }, { lo: 50, hi: null, p: 0.1 }], target_date: d }, observed: 60, ref_probs: [0.5, 0.5] });
  const good = (d) => Object.assign(bad(d), { observed: 40 });
  const four = ['2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23'].map(bad);
  assert.strictEqual(S.weeklyHalt(four, 4).halted, true);
  assert.strictEqual(S.weeklyHalt(four.slice(1), 4).halted, false);
  assert.strictEqual(S.weeklyHalt(four.concat([good('2026-11-30')]), 4).halted, false);
});
