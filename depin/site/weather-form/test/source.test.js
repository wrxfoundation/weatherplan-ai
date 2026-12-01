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

test('블록체인 기록: 메모 형식 · XRPL 서명 전 거래 · 기록이 루트와 맞을 때만 「기록됨」', () => {
  const L = require('../lib/ledger');
  const day = { date: '2026-11-30', count: 3, root: 'ab'.repeat(32) };
  assert.strictEqual(L.memoOf(day), 'WF1|2026-11-30|3|' + 'ab'.repeat(32));
  const tx = L.xrplTx(day, 'rTESTACCOUNT');
  assert.strictEqual(tx.TransactionType, 'AccountSet');
  assert.strictEqual(Buffer.from(tx.Memos[0].Memo.MemoData, 'hex').toString(), L.memoOf(day));
  assert.ok(!JSON.stringify(tx).match(/secret|seed|Sign/i), '서명 · 열쇠 없음');
  // 보기: 가짜 어댑터로 기록 하나는 맞고 하나는 틀리게
  const views = require('../lib/views');
  const sim = require('../lib/adapter/sim');
  const days = L.daily(sim.issuances().filter((i) => Date.parse(i.issued_at) <= sim.now())).days;
  const adapter = Object.assign({}, sim, { anchors: () => [{ date: days[0].date, root: days[0].root, chain: 'xrpl', network: 'testnet', tx_hash: 'A'.repeat(64) }, { date: days[1].date, root: 'f'.repeat(64), chain: 'xrpl', network: 'testnet', tx_hash: 'B'.repeat(64) }] });
  const cfg = require('../lib/config').get();
  const out = views.archive({ cfg, q: {}, adapter, now: sim.now(), region: 'US', plan: 'pro', admin: true, layers: {} });
  assert.strictEqual(out.ledger.chain.name, 'xrpl');
  assert.strictEqual(out.ledger.days[0].anchor.match, true);
  assert.strictEqual(out.ledger.days[1].anchor.match, false);
  assert.ok(!out.ledger.days[2].anchor && out.ledger.days[2].memo.startsWith('WF1|'));
  assert.strictEqual(out.ledger.published, true);
  // 판(지역 · 등급)이 달라도 루트는 같다 — 체인에 남기는 값은 하나
  const kr = views.archive({ cfg, q: {}, adapter: sim, now: sim.now(), region: 'KR', plan: 'free', admin: false, layers: {} });
  const us = views.archive({ cfg, q: {}, adapter: sim, now: sim.now(), region: 'US', plan: 'pro', admin: true, layers: {} });
  assert.deepStrictEqual(kr.ledger.days.map((d) => d.root), us.ledger.days.map((d) => d.root));
  assert.ok(us.ledger.days.every((d) => d.closed === (d.date < new Date(sim.now()).toISOString().slice(0, 10))));
  // 포함 증명도 그 루트로 맞는다(한국판에서 보이는 발행)
  const it = kr.items.find((x) => x.inclusion); const root = kr.ledger.days.find((d) => d.date === it.inclusion.date).root;
  assert.ok(L.verify(it.fingerprint_sha256, it.inclusion.proof, root));
});
