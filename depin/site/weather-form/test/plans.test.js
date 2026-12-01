'use strict';
// 무료판 걸름(카드 3개 도시 · 하루 1회 · 6시간 지연)은 서버에서 한다
const test = require('node:test');
const assert = require('node:assert');
const views = require('../lib/views');
const { synthAdapter, ctxFor } = require('./helpers');

test('무료판: 3개 도시까지, 나머지는 응답에 아예 없다', () => {
  const a = synthAdapter();
  const free = views.today(ctxFor(a, { plan: 'free' }));
  const cards = free.groups.flatMap((g) => g.cards);
  const cities = new Set(cards.map((c) => c.definition.city.en));
  assert.deepStrictEqual([...cities], ['A', 'B', 'C']);
  assert.strictEqual(free.hidden.cities, 2);
  assert.ok(!JSON.stringify(free).includes('"D"') && !JSON.stringify(free).includes('"E"'));
  const pro = views.today(ctxFor(a, { plan: 'pro' }));
  assert.strictEqual(new Set(pro.groups.flatMap((g) => g.cards).map((c) => c.definition.city.en)).size, 5);
});

test('무료판: 6시간이 안 된 발행은 보이지 않는다', () => {
  const a = synthAdapter({ now: '2026-12-01T03:00:00Z' });      // 11/30 23:00 발행은 4시간 전
  const free = views.today(ctxFor(a, { plan: 'free' }));
  assert.ok(free.cycles.every((c) => c.issued_at === '2026-11-29T23:00:00Z'));
  const pro = views.today(ctxFor(a, { plan: 'pro' }));
  assert.ok(pro.cycles.every((c) => c.issued_at === '2026-11-30T23:00:00Z'));
});

test('무료판: 하루 1회 — 같은 날 두 회차면 첫 회차만', () => {
  const a = synthAdapter({ cycles: ['2026-11-30T06:00:00Z', '2026-11-30T18:00:00Z'], now: '2026-12-01T06:00:00Z' });
  assert.ok(views.today(ctxFor(a, { plan: 'free' })).cycles.every((c) => c.issued_at === '2026-11-30T06:00:00Z'));
  assert.ok(views.today(ctxFor(a, { plan: 'pro' })).cycles.every((c) => c.issued_at === '2026-11-30T18:00:00Z'));
});

test('무료판 발행 기록: 지문은 바로, 구간 확률은 채점 뒤에', () => {
  const a = synthAdapter();
  const free = views.archive(ctxFor(a, { plan: 'free' }));
  assert.ok(free.items.length > 0);
  for (const x of free.items) { assert.match(x.fingerprint_sha256, /^[0-9a-f]{64}$/); assert.strictEqual(x.bins, null); assert.strictEqual(x.hashed, null); }
  const pro = views.archive(ctxFor(a, { plan: 'pro' }));
  for (const x of pro.items) assert.ok(Array.isArray(x.bins) && x.hashed);
});

test('오늘: 도시 · 대상일로 묶고, 같은 날 다른 관측 정의를 나란히 · 리드타임 고르기', () => {
  const sim = require('../lib/adapter/sim');
  const t = views.today(ctxFor(sim, { plan: 'pro' }));
  const nyc = t.groups.find((g) => g.city.en === 'New York');
  assert.strictEqual(nyc.cards.length, 3);
  assert.strictEqual(nyc.compare.length, 3);
  for (const c of nyc.cards) { let m = 0; c.issuance.bins.forEach((b, k) => { if (b.p > c.issuance.bins[m].p) m = k; }); assert.strictEqual(c.top_index, m); }
  assert.ok(t.leads.includes(0) && t.leads.includes(15));
  const t3 = views.today(ctxFor(sim, { plan: 'pro', q: { lead: '3' } }));
  assert.strictEqual(t3.lead, 3);
  const grid = nyc.cards.find((c) => c.definition.presentation === 'thresholds');
  assert.ok(grid && grid.issuance.exceed.length > 3);
});

test('요금제: 「(안)」 표시는 내부판만 · 결제는 연결하지 않음', () => {
  const a = synthAdapter();
  const cfg = require('../lib/config').get();
  const pub = views.plans(ctxFor(a, { cfg: Object.assign({}, cfg, { EDITION: 'public' }) }));
  const int = views.plans(ctxFor(a, { cfg: Object.assign({}, cfg, { EDITION: 'internal' }) }));
  assert.strictEqual(pub.draft_label, false);
  assert.strictEqual(int.draft_label, true);
  assert.strictEqual(pub.payment.connected, false);
  const ind = pub.plans.find((p) => p.key === 'individual');
  assert.strictEqual(ind.year_usd, ind.month_usd * pub.rules.annual_months);
});
