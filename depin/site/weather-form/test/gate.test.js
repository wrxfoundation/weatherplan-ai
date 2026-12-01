'use strict';
// 빌드 관문이 실제로 통과하고, 일부러 넣은 위반은 잡는지(빈 관문이 아닌지)
const test = require('node:test');
const assert = require('node:assert');
const gate = require('../tools/gate');
const adapters = require('../lib/adapter');
const { synthAdapter } = require('./helpers');

test('빌드 관문 전체 통과', async () => {
  const { fails, checked } = await gate.run();
  assert.deepStrictEqual(fails, []);
  assert.ok(checked.responses > 300);
});

test('금지어 · 배당 표기 검사가 위반을 잡는다', () => {
  for (const s of ['Buy now', 'our edge', 'WIN RATE 61%', 'profitable', 'go long', 'best odds', 'place a bet', 'storm warning']) assert.ok([...s.matchAll(gate.BAN_EN)].length, s);
  for (const s of ['betting advice', 'longitude', 'shortly', 'Brier', 'between']) assert.strictEqual([...s.matchAll(gate.BAN_EN)].length, 0, s);
  const odds = (s) => gate.ODDS.some((rx) => [...s.matchAll(rx)].length);
  assert.ok(odds('+150')); assert.ok(odds('line -200')); assert.ok(odds('2.50배'));
  assert.ok(!odds('2026-12-01T23:00:00Z')); assert.ok(!odds('BSS -0.274')); assert.ok(!odds('44~45°F 31%'));
});

test('어댑터 검사: 한국 지점 계약 · 우리 판정값 정산 계약 · 바뀐 발행값을 거부한다', () => {
  const kr = synthAdapter({ cities: ['Seoul'], kr: ['Seoul'], links: [{ definition_id: 'd0', venue: 'V', series: 'S' }] });
  assert.ok(adapters.validate(kr).some((e) => /한국 지점/.test(e)));
  const own = synthAdapter({ links: [{ definition_id: 'd0', venue: 'V', series: 'S', settles_on_our_values: true }] });
  assert.ok(adapters.validate(own).some((e) => /우리 판정값/.test(e)));
  const t = synthAdapter(); t.issuances()[0].bins[0].p = 0.5; t.issuances()[0].bins[1].p = 0.5;
  assert.ok(adapters.validate(t).some((e) => /지문/.test(e)));
  assert.deepStrictEqual(adapters.validate(synthAdapter()), []);
});
