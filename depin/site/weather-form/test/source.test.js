'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { check, METHODS } = require('../lib/source/contract');
const N = require('../lib/source/normals');
const W = require('../lib/sim/world');

test('예보지수 어댑터 계약: 시뮬레이션 어댑터가 계약을 만족 · 빠진 메서드는 이름으로 알려 준다', () => {
  const SOURCE = { name: 'sim-forecast-v1', zoneOf: W.zoneOf, baseForecast: W.baseForecast, climForecast: W.climForecast, observedSoFar: (def, date, at) => W.observe(def, date, at), observedDailyAvg: (loc, date) => W.dailyAvg(loc, date),
    basePrecip: W.basePrecip, climPrecip: W.climPrecip, observedPrecip: W.observedPrecip, observedSnow: W.observedSnow };
  assert.deepStrictEqual(check(SOURCE, { location: 'knyc', at: Date.parse('2026-11-20T23:00:00Z') }), []);
  const broken = Object.assign({}, SOURCE); delete broken.climPrecip;
  const e = check(broken);
  assert.strictEqual(e.length, 1); assert.ok(e[0].startsWith('climPrecip'));
  assert.strictEqual(Object.keys(METHODS).length, 9);
});

test('평년 만들기: 해가 모자라면 null(지어내지 않음) · 날짜 창 평균 · 강수 비율', () => {
  const rec = [];
  for (let y = 2010; y < 2016; y++) for (let d = 0; d < 365; d++) rec.push({ date: new Date(Date.UTC(y, 0, 1 + d)).toISOString().slice(0, 10), value: 50 });
  assert.strictEqual(N.build(rec), null, '6년 < 10년');
  for (let y = 2016; y < 2026; y++) for (let d = 0; d < 365; d++) rec.push({ date: new Date(Date.UTC(y, 0, 1 + d)).toISOString().slice(0, 10), value: d % 4 === 0 ? 2 : 0 });
  const n = N.build(rec, { minYears: 10 });
  assert.strictEqual(n.years, 16);
  const p = n.precipAt('2026-07-01');
  assert.ok(p.pop > 0.05 && p.pop < 0.6 && p.amt > 0 && p.n > 100);
});

test('하루 묶음 지문(머클 루트): 포함 증명이 맞고, 한 글자라도 바꾸면 틀린다', () => {
  const L = require('../lib/ledger');
  const leaves = Array.from({ length: 7 }, (_, i) => require('crypto').createHash('sha256').update('x' + i).digest('hex'));
  const t = L.build(leaves);
  for (let i = 0; i < leaves.length; i++) assert.ok(L.verify(leaves[i], L.proof(t.levels, i), t.root));
  const bad = leaves[3].slice(0, -1) + (leaves[3].endsWith('0') ? '1' : '0');
  assert.ok(!L.verify(bad, L.proof(t.levels, 3), t.root));
});
