'use strict';
// 무료판 걸름(카드 3개 도시 · 하루 1회 · 6시간 지연)은 서버에서 한다
const test = require('node:test');
const assert = require('node:assert');
const views = require('../lib/views');
const { synthAdapter, ctxFor } = require('./helpers');

test('무료판: 3개 도시까지, 나머지는 응답에 아예 없다', () => {
  const a = synthAdapter();
  const free = views.today(ctxFor(a, { plan: 'free' }));
  const cards = free.cards;
  const cities = new Set(cards.map((c) => c.city.en));
  assert.deepStrictEqual([...cities], ['A', 'B', 'C']);
  assert.strictEqual(free.hidden.cities, 2);
  assert.ok(!JSON.stringify(free).includes('"D"') && !JSON.stringify(free).includes('"E"'));
  const pro = views.today(ctxFor(a, { plan: 'pro' }));
  assert.strictEqual(new Set(pro.cards.map((c) => c.city.en)).size, 5);
});

test('무료판: 6시간이 안 된 발행은 보이지 않는다', () => {
  const a = synthAdapter({ now: '2026-12-01T03:00:00Z' });      // 11/30 23:00 발행은 4시간 전
  const free = views.today(ctxFor(a, { plan: 'free' }));
  assert.ok(free.cards.length && free.cards.every((c) => c.issued_at === '2026-11-29T23:00:00Z'));
  const pro = views.today(ctxFor(a, { plan: 'pro' }));
  assert.ok(pro.cards.length && pro.cards.every((c) => c.issued_at === '2026-11-30T23:00:00Z'));
});

test('무료판: 하루 1회 — 같은 날 두 회차면 첫 회차만', () => {
  const a = synthAdapter({ cycles: ['2026-11-30T06:00:00Z', '2026-11-30T18:00:00Z'], now: '2026-12-01T06:00:00Z' });
  assert.ok(views.today(ctxFor(a, { plan: 'free' })).cards.every((c) => c.issued_at === '2026-11-30T06:00:00Z'));
  assert.ok(views.today(ctxFor(a, { plan: 'pro' })).cards.every((c) => c.issued_at === '2026-11-30T18:00:00Z'));
});

test('무료판 발행 기록: 지문은 바로, 구간 확률은 채점 뒤에', () => {
  const a = synthAdapter();
  const free = views.archive(ctxFor(a, { plan: 'free' }));
  assert.ok(free.items.length > 0);
  for (const x of free.items) { assert.match(x.fingerprint_sha256, /^[0-9a-f]{64}$/); assert.strictEqual(x.bins, null); assert.strictEqual(x.hashed, null); }
  const pro = views.archive(ctxFor(a, { plan: 'pro' }));
  for (const x of pro.items) assert.ok(Array.isArray(x.bins) && x.hashed);
});

test('오늘: 도시 한눈에(오늘 · 내일) · 확률표 카드는 가장 높은 구간 둘 · 리드타임 고르기', () => {
  const sim = require('../lib/adapter/sim');
  const t = views.today(ctxFor(sim, { plan: 'pro' }));
  assert.deepStrictEqual(t.tiles.map((x) => x.city.en), ['New York', 'Minneapolis', 'Paris']);
  const ny = t.tiles[0];
  assert.deepStrictEqual(ny.rows.map((r) => r.variable), ['tmax', 'tmin']);
  assert.ok(ny.rows[0].by_lead[0] && ny.rows[0].by_lead[1]);
  for (const c of t.cards) { assert.strictEqual(c.top.length, 2); if (c.presentation !== 'occurrence') assert.ok(c.top[0].p >= c.top[1].p); }
  const rain = t.cards.find((c) => c.category === 'rain_day');
  assert.ok(rain && rain.top[0].text.ko.includes('0.01 in 이상'), '비 카드는 측정 가능 쪽을 먼저');
  assert.strictEqual(views.today(ctxFor(sim, { plan: 'pro', q: { lead: '3' } })).lead, 3);
});

test('확률표 자세히: 발행마다의 흐름을 지금 구간으로 다시 셈 · 누적 확률로 구간 확률이 맞음 · 같은 날 다른 정의', () => {
  const sim = require('../lib/adapter/sim');
  const d = views.deal(ctxFor(sim, { plan: 'pro', q: { def: 'nyc-knyc-tmax-cli', date: '2026-12-02' } }));
  assert.strictEqual(d.target_date, '2026-12-02');
  assert.ok(d.history.length >= 3);
  const last = d.history[d.history.length - 1];
  d.current.bins.forEach((b, k) => assert.ok(Math.abs(last.probs[k] - b.p) <= 0.011, `${k}: ${last.probs[k]} vs ${b.p}`));
  assert.ok(d.compare.length >= 3, '뉴욕 최고: CLI · KLGA · 격자');
  assert.ok(d.current.cdf && d.current.cdf.le.every((v, k, a) => k === 0 || v >= a[k - 1]), '누적 확률은 줄지 않는다');
  const free = views.deal(ctxFor(sim, { plan: 'free', q: { def: 'nyc-knyc-tmax-cli', date: '2026-12-02' } }));
  assert.ok(free.history.every((h) => Date.parse(h.issued_at) + 6 * 3600e3 <= sim.now()));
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
