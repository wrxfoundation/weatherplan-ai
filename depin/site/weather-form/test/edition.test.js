'use strict';
// 지역판 · 판 처리 — 실제 처리기를 불러 본다
const test = require('node:test');
const assert = require('node:assert');
const { call, withEnv } = require('./helpers');
const { DISCLAIMER, MARKET_TERMS } = require('../lib/copy');
const admin = require('../lib/admin');

const noMarket = (body) => MARKET_TERMS.every((rx) => !rx.test(JSON.stringify(body)));

test('한국판: 계약층을 켜도 계약 칸 · 예측시장 낱말 0(서버 응답에서)', () => withEnv({ EDITION: 'public', CONTRACT_LAYER: 'on' }, async () => {
  for (const h of [{ 'x-vercel-ip-country': 'KR' }, { 'x-vercel-ip-country': 'US', cookie: 'wf_res=KR' }]) {
    const r = await call('registry.js', { headers: h });
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.edition.region, 'KR');
    assert.strictEqual(r.body.contract_column, undefined);
    assert.ok(noMarket(r.body));
  }
}));

test('미국판: 계약층 off 면 계약 칸 없음, on 이면 칸만 실린다(방향 낱말 없이)', () => withEnv({ EDITION: 'public' }, async () => {
  await withEnv({ CONTRACT_LAYER: 'off' }, async () => {
    const r = await call('registry.js', { headers: { 'x-vercel-ip-country': 'US' } });
    assert.strictEqual(r.body.contract_column, undefined);
  });
  await withEnv({ CONTRACT_LAYER: 'on' }, async () => {
    const r = await call('registry.js', { headers: { 'x-vercel-ip-country': 'US' } });
    assert.ok(r.body.contract_column && r.body.contract_column.rows.length === 4, 'CFTC 규제 거래소 계약만(4줄)');
    assert.ok(r.body.contract_column.rows.some((x) => x.verified_at === null));
    assert.ok(!JSON.stringify(r.body).includes('Polymarket'), 'CFTC 규제 밖 거래소는 싣지 않는다');
    const eu = await call('registry.js', { headers: { 'x-vercel-ip-country': 'GB' } });
    assert.strictEqual(eu.body.contract_column, undefined);
  });
}));

test('서버 걸름: 닫힌 판의 응답에 예측시장 낱말이 섞이면 응답 자체를 막는다', () => {
  const { respond } = require('../lib/http');
  let out;
  const res = { statusCode: 0, setHeader() {}, end(s) { out = JSON.parse(s); } };
  respond(res, { layers: { contract: false }, cfg: { EDITION: 'public', BRAND_NAME: '', OPERATOR: '' }, adapter: { sample_data: true }, region: 'KR', plan: 'free', admin: false, preview: null }, 200, { note: 'see Kalshi' });
  assert.strictEqual(res.statusCode, 500);
  assert.strictEqual(out.error, 'edition_filter');
  assert.deepStrictEqual(out.disclaimer, DISCLAIMER);
  assert.ok(!JSON.stringify(out).includes('Kalshi'));
});

test('모든 응답에 disclaimer 필드 — 오류 · 결제 자리 포함', () => withEnv({ EDITION: 'public' }, async () => {
  const c = await call('checkout.js', { method: 'POST' });
  assert.strictEqual(c.status, 501);
  assert.deepStrictEqual(c.body.disclaimer, DISCLAIMER);
  for (const f of ['today.js', 'registry.js', 'scorecard.js', 'archive.js', 'plans.js', 'session.js']) {
    const r = await call(f, { headers: { 'x-vercel-ip-country': 'US' } });
    assert.deepStrictEqual(r.body.disclaimer, DISCLAIMER, f);
    assert.strictEqual(r.headers['cache-control'], 'private, no-store');
  }
}));

test('내부 지표: 공개판 · 열쇠 없는 요청에는 없다', () => withEnv({ EDITION: 'public' }, async () => {
  assert.strictEqual((await call('kpi.js', { headers: { 'x-vercel-ip-country': 'US' } })).status, 404);
}));

test('0단계 내부판: 열쇠 없으면 닫힘 · 비밀번호 없으면 아무도 못 연다 · 미리보기는 손님 응답과 같게 거른다', () => withEnv({ EDITION: 'internal', ADMIN_PASSWORD: undefined, ADMIN_LOCK: 'on' }, async () => {
  const closed = await call('today.js', {});
  assert.strictEqual(closed.status, 401);
  assert.strictEqual(closed.body.admin_set, false);
  assert.strictEqual((await call('admin.js', { method: 'POST', body: { password: '' } })).status, 503);
  await withEnv({ ADMIN_PASSWORD: 'test-pw', CONTRACT_LAYER: 'on' }, async () => {
    assert.strictEqual((await call('admin.js', { method: 'POST', body: { password: 'nope' } })).status, 401);
    const ok = await call('admin.js', { method: 'POST', body: { password: 'test-pw' } });
    assert.ok(ok.body.key);
    const auth = { authorization: 'Bearer ' + ok.body.key };
    const kr = await call('registry.js', { headers: auth, query: { region: 'KR' } });
    assert.strictEqual(kr.body.edition.region, 'KR');
    assert.strictEqual(kr.body.contract_column, undefined);
    const free = await call('today.js', { headers: auth, query: { as: 'free', region: 'US' } });
    assert.strictEqual(free.body.edition.plan, 'free');
    assert.ok(free.body.free_rules);
    assert.ok(!admin.verifyKey(ok.body.key + 'x'));
    const kpi = await call('kpi.js', { headers: auth });
    assert.strictEqual(kpi.status, 200);
    assert.ok(kpi.body.rows.length > 0 && kpi.body.target === 0.7);
    assert.strictEqual((await call('kpi.js', { headers: auth, query: { as: 'pro' } })).status, 404, '미리보기에는 내부 지표 없음');
  });
}));

test('0단계 내부판 잠금 꺼짐(기본): 열쇠 없이 열린다 · 내부 지표 · 미리보기 걸름은 그대로 · 공개판은 영향 없음', () => withEnv({ EDITION: 'internal', ADMIN_LOCK: undefined, ADMIN_PASSWORD: undefined, CONTRACT_LAYER: 'on' }, async () => {
  const t = await call('today.js', { headers: { 'x-vercel-ip-country': 'KR' } });
  assert.strictEqual(t.status, 200);
  assert.strictEqual(t.body.edition.admin, true);
  assert.strictEqual(t.body.edition.locked, false);
  assert.strictEqual((await call('kpi.js', { headers: {} })).status, 200);
  const kr = await call('registry.js', { query: { region: 'KR' } });
  assert.strictEqual(kr.body.edition.region, 'KR');
  assert.strictEqual(kr.body.contract_column, undefined);
  assert.strictEqual((await call('kpi.js', { query: { as: 'pro' } })).status, 404, '미리보기에는 내부 지표 없음');
  await withEnv({ EDITION: 'public' }, async () => {
    assert.strictEqual((await call('kpi.js', { headers: { 'x-vercel-ip-country': 'US' } })).status, 404);
    assert.strictEqual((await call('today.js', { headers: { 'x-vercel-ip-country': 'US' } })).body.edition.admin, false);
  });
}));

test('내부판 기본 지역판(ADMIN_DEFAULT_REGION): 관리자만 · 미리보기가 아니므로 내부 지표도 · 공개판 손님에게는 영향 없음', () => withEnv({ EDITION: 'internal', ADMIN_PASSWORD: 'pw', ADMIN_DEFAULT_REGION: 'US', CONTRACT_LAYER: 'on' }, async () => {
  const key = admin.mint().key;
  const r = await call('registry.js', { headers: { authorization: 'Bearer ' + key, 'x-vercel-ip-country': 'KR' } });
  assert.strictEqual(r.body.edition.region, 'US');
  assert.strictEqual(r.body.edition.preview, null);
  assert.ok(r.body.contract_column);
  assert.strictEqual((await call('kpi.js', { headers: { authorization: 'Bearer ' + key, 'x-vercel-ip-country': 'KR' } })).status, 200);
  await withEnv({ EDITION: 'public' }, async () => {
    const pub = await call('registry.js', { headers: { 'x-vercel-ip-country': 'KR' } });
    assert.strictEqual(pub.body.edition.region, 'KR');
    assert.strictEqual(pub.body.contract_column, undefined);
  });
}));
