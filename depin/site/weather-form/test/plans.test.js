'use strict';
// 무료판 걸름(카드 3개 도시 · 하루 1회 · 6시간 지연)은 서버에서 한다
const test = require('node:test');
const assert = require('node:assert');
const views = require('../lib/views');
const { synthAdapter, ctxFor } = require('./helpers');

test('무료판: 3개 도시까지, 나머지는 응답에 아예 없다', () => {
  const a = synthAdapter();
  const free = views.today(ctxFor(a, { plan: 'free' }));
  const cities = new Set(free.cards.map((c) => c.definition.city.en));
  assert.deepStrictEqual([...cities], ['A', 'B', 'C']);
  assert.strictEqual(free.hidden.cities, 2);
  assert.ok(!JSON.stringify(free).includes('"D"') && !JSON.stringify(free).includes('"E"'));
  const pro = views.today(ctxFor(a, { plan: 'pro' }));
  assert.strictEqual(new Set(pro.cards.map((c) => c.definition.city.en)).size, 5);
});

test('무료판: 6시간이 안 된 발행은 보이지 않는다', () => {
  const a = synthAdapter({ now: '2026-12-01T03:00:00Z' });      // 11/30 23:00 발행은 4시간 전
  const free = views.today(ctxFor(a, { plan: 'free' }));
  assert.strictEqual(free.cycle.issued_at, '2026-11-29T23:00:00Z');
  const pro = views.today(ctxFor(a, { plan: 'pro' }));
  assert.strictEqual(pro.cycle.issued_at, '2026-11-30T23:00:00Z');
});

test('무료판: 하루 1회 — 같은 날 두 회차면 첫 회차만', () => {
  const a = synthAdapter({ cycles: ['2026-11-30T06:00:00Z', '2026-11-30T18:00:00Z'], now: '2026-12-01T06:00:00Z' });
  assert.strictEqual(views.today(ctxFor(a, { plan: 'free' })).cycle.issued_at, '2026-11-30T06:00:00Z');
  assert.strictEqual(views.today(ctxFor(a, { plan: 'pro' })).cycle.issued_at, '2026-11-30T18:00:00Z');
});

test('무료판 발행 기록: 지문은 바로, 구간 확률은 채점 뒤에', () => {
  const a = synthAdapter();
  const free = views.archive(ctxFor(a, { plan: 'free' }));
  assert.ok(free.items.length > 0);
  for (const x of free.items) { assert.match(x.fingerprint_sha256, /^[0-9a-f]{64}$/); assert.strictEqual(x.bins, null); assert.strictEqual(x.hashed, null); }
  const pro = views.archive(ctxFor(a, { plan: 'pro' }));
  for (const x of pro.items) assert.ok(Array.isArray(x.bins) && x.hashed);
});

test('카드: 가장 높은 구간 하나만 강조 · 성적 한 줄 · 관측 정의 한 줄', () => {
  const t = views.today(ctxFor(require('../lib/adapter/sample'), { plan: 'pro' }));
  const prd = t.cards.find((c) => c.issuance.target_date === '2026-12-02');
  assert.strictEqual(prd.top_index, 1);
  assert.deepStrictEqual(prd.issuance.bins.map((b) => b.p), [0.12, 0.31, 0.27, 0.17, 0.13]);
  assert.strictEqual(prd.issuance.issued_at, '2026-11-30T23:00:00Z');
  assert.ok(prd.score && prd.score.n > 0);
  assert.match(prd.definition.line.ko, /센트럴파크\(KNYC\) · 최고기온 · NWS 기후보고\(CLI\) 기준 · 정수 °F/);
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
