'use strict';
// 도일(날씨 지수): 하루 식 · 관측 잠금 · 가중 · 등급 · 한국판 걸름 · 기간 단위 표본
const test = require('node:test');
const assert = require('node:assert');
const DD = require('../lib/engine/degreedays');
const views = require('../lib/views');
const { ctxFor, withEnv, call } = require('./helpers');
const sim = require('../lib/adapter/sim');

test('하루 도일 식: HDD · CDD · TDD(기준 65°F)', () => {
  assert.strictEqual(DD.ddOf('hdd', 65, 50), 15);
  assert.strictEqual(DD.ddOf('hdd', 65, 70), 0);
  assert.strictEqual(DD.ddOf('cdd', 65, 70), 5);
  assert.strictEqual(DD.ddOf('tdd', 65, 60), 5);
});

test('모든 날이 관측됐으면 합계는 하나로 정해진다 · 가중 합', () => {
  const def = { dd_kind: 'hdd', base_temp: 65, bin_width: 10, inner_bins: 6, cdf_step: 2 };
  const days = (avg) => [0, 1, 2].map((k) => ({ date: '2026-11-0' + (k + 1), mu: 40, sd: 5, observed: avg }));
  const s = DD.sample(def, [{ weight: 0.25, days: days(55) }, { weight: 0.75, days: days(45) }], { seed: 'x', n: 200 });
  assert.ok(s.every((v) => Math.abs(v - (0.25 * 30 + 0.75 * 60)) < 1e-9));
});

test('정의: 가중치 합 1 · 도일 정의는 미국 지점만', () => {
  for (const d of sim.definitions().filter((x) => x.measurement === 'degree_days')) {
    assert.ok(Math.abs(d.components.reduce((a, c) => a + c.weight, 0) - 1) < 1e-9, d.id);
    assert.strictEqual(d.country, 'US');
  }
});

test('등급: 도일 · 날씨 지수는 프로부터(오늘 · 자세히 모두 서버에서)', () => {
  const free = views.today(ctxFor(sim, { plan: 'free' })), ind = views.today(ctxFor(sim, { plan: 'individual' })), pro = views.today(ctxFor(sim, { plan: 'pro' }));
  assert.strictEqual(free.dd_cards.length, 0); assert.strictEqual(free.dd_locked, true);
  assert.strictEqual(ind.dd_cards.length, 0);
  assert.strictEqual(pro.dd_cards.length, 24);
  assert.ok(pro.dd_cards.some((c) => c.definition_id === 'us6-gas-hdd-month' && c.weights_note === 'gas'));
  const locked = views.deal(ctxFor(sim, { plan: 'free', q: { def: 'us6-gas-hdd-week' } }));
  assert.ok(locked.locked && !locked.current);
});

test('한국판: KR_DEGREE_DAY 가 꺼져 있으면 도일 정의 · 성적 · 기록 0, 켜면 보인다', () => {
  const cfg = require('../lib/config').get();
  const off = ctxFor(sim, { plan: 'pro', region: 'KR', cfg: Object.assign({}, cfg, { KR_DEGREE_DAY: false }) });
  assert.ok(!views.registry(off).definitions.some((d) => d.group === 'dd'));
  assert.ok(!views.scorecard(off).cells.some((c) => c.group === 'dd'));
  assert.strictEqual(views.today(off).dd_cards.length, 0);
  const on = ctxFor(sim, { plan: 'pro', region: 'KR', cfg: Object.assign({}, cfg, { KR_DEGREE_DAY: true }) });
  assert.ok(views.registry(on).definitions.some((d) => d.group === 'dd'));
});

test('도일 성적 칸: 표본은 서로 다른 대상 기간 수 — 한 달짜리는 「표본 적음」', () => {
  const cells = views.scorecard(ctxFor(sim, { plan: 'pro' })).cells.filter((c) => c.group === 'dd');
  const month = cells.find((c) => c.definition_id === 'newyork-knyc-hdd-month' && c.horizon === 'current');
  assert.strictEqual(month.periods, 1);
  assert.strictEqual(month.few, true);
  assert.strictEqual(month.signal.level, 'warn');
  const week = cells.find((c) => c.definition_id === 'us6-gas-hdd-week' && c.horizon === 'current');
  assert.ok(week.periods >= 8 && !week.few);
});

test('자세히: 도일 누적 확률(눈금 5)로 구간 확률을 다시 세면 발행 구간 확률과 맞다', () => {
  const d = views.deal(ctxFor(sim, { plan: 'pro', q: { def: 'us6-gas-hdd-month', date: '2026-12-31' } }));
  assert.strictEqual(d.current.cdf.step, 5);
  const last = d.history[d.history.length - 1];
  d.current.bins.forEach((b, k) => assert.ok(Math.abs(last.probs[k] - b.p) <= 0.02, `${k}: ${last.probs[k]} vs ${b.p}`));
});
