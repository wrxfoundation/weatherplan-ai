'use strict';
const test = require('node:test');
const assert = require('node:assert');
const S = require('../lib/engine/stationcal');
const Wd = require('../lib/source/wdm');
const { rng } = require('../lib/engine/rng');

// 가짜 지점: 참값 + 출처마다 다른 편향 · 크기 · 서로 닮은 오차(공통 성분)
function world(days = 90, seed = 'sc') {
  const r = rng(seed), out = [], SRC = { a: { b: -0.9, s: 0.8 }, b: { b: -0.4, s: 1.1 }, c: { b: 0.6, s: 1.4 } };
  for (let i = 0; i < days; i++) {
    const obs = 20 + 5 * Math.sin(i / 9) + r.g() * 2, common = r.g(), f = {};
    for (const [k, v] of Object.entries(SRC)) f[k] = obs + v.b + v.s * (0.6 * common + 0.8 * r.g());
    out.push({ date: new Date(Date.UTC(2026, 9, 1) + i * 864e5).toISOString().slice(0, 10), obs, f });
  }
  return out;
}

test('σ 어림: 정규 가정의 MAE · 편향 → σ 를 되돌린다 · 오차가 한쪽뿐이면 보수적으로(보정 효과 0)', () => {
  for (const [s, mu] of [[1, 0], [1.2, -0.6], [0.7, 0.4]]) {
    const mae = s * Math.sqrt(2 / Math.PI) * Math.exp(-mu * mu / (2 * s * s)) + mu * (1 - 2 * S.phi(-mu / s));
    assert.ok(Math.abs(S.sigmaFromMae(mae, mu) - s) < 1e-3, `${s},${mu}`);
  }
  const e = S.estimateFromAggregates([{ mae: 1.0, bias: -1.0 }])[0];
  assert.ok(Math.abs(e.mae_corrected - 1.0) < 1e-9, 'MAE ≤ |편향| 이면 보정 뒤에도 MAE 그대로로 본다(12/7 바로잡음)');
  const f = S.estimateFromAggregates([{ mae: 1.23, bias: -0.41 }])[0];
  assert.ok(f.mae_corrected < 1.23 && f.within_corrected > f.within_raw, '편향을 빼면 좋아진다 — 같은 어림끼리 견준다');
});

test('지점 보정: 표본이 적으면 네트워크 값 쪽으로 당긴다 · 섞은 값의 퍼짐은 상관을 넣어 가장 좋은 출처보다 조금만 좁다', () => {
  const rows = [{ f: 21, obs: 20 }, { f: 22, obs: 21 }];
  const few = S.fit(rows, { bias: 0, sigma: 1 }, 10), many = S.fit(Array(40).fill(0).map((_, i) => ({ f: 20 + i * 0.1 + 1, obs: 20 + i * 0.1 })), { bias: 0, sigma: 1 }, 10);
  assert.ok(few.bias > 0 && few.bias < 0.3 && many.bias > 0.75, '2일이면 편향 1 을 조금만 · 40일이면 거의 그대로');
  const m = S.combine({ a: 20, b: 21, c: 21 }, { a: { bias: -1, sigma: 0.8 }, b: { bias: 0, sigma: 1.1 }, c: { bias: 0, sigma: 1.4 } }, 0.6);
  assert.ok(m.weights.a > m.weights.b && m.weights.b > m.weights.c, '오차가 작은 출처가 무겁다');
  assert.ok(Math.abs(m.weights.a + m.weights.b + m.weights.c - 1) < 1e-3);
  assert.ok(m.sd < 0.8 && m.sd > 0.6, `상관 0.6 이면 섞어도 많이 좁아지지 않는다(${m.sd.toFixed(2)})`);
  assert.ok(Math.abs(m.mean - 21) < 1e-9, '출처 a 의 편향(−1)을 빼면 셋이 같은 값');
  const split = S.combine({ a: 20, b: 23, c: 18 }, { a: { bias: -1, sigma: 0.8 }, b: { bias: 0, sigma: 1.1 }, c: { bias: 0, sigma: 1.4 } }, 0.6);
  assert.ok(split.sd > m.sd, '그날 출처끼리 크게 엇갈리면 넓힌다');
  assert.ok(Math.abs(S.binP(20, 1, null, null) - 1) < 1e-12 && Math.abs(S.binP(20, 1, 20, 20) - (S.phi(0.5) - S.phi(-0.5))) < 1e-12);
});

test('밀어 가며 검증: 지난 날짜로만 보정한 섞은 값이 가장 좋은 출처 하나보다 잘 맞고, 80% 범위가 대략 80% 를 덮는다', () => {
  const r = S.backtest(world(120), { window: 28, minN: 7 });
  assert.strictEqual(r.best_raw.source, 'a');
  assert.ok(r.sources.a.corrected.mae < r.sources.a.raw.mae, '편향 −0.9 를 빼면 좋아진다');
  assert.ok(r.blend.mae < r.best_raw.mae, `섞은 값 ${r.blend.mae} < 가장 좋은 출처 ${r.best_raw.mae}`);
  assert.ok(r.blend.within > r.sources.a.raw.within);
  assert.ok(r.blend.cover80 > 68 && r.blend.cover80 < 92, `80% 범위 덮음 ${r.blend.cover80}%`);
  assert.ok(r.blend.n >= 100 && r.blend.n <= 113, '처음 7일은 표본 부족으로 빠진다');
  // 그날 관측을 그날 예측에 쓰면 안 된다: 마지막 날 관측을 크게 바꿔도 그 전 날들의 결과는 그대로
  const w = world(60), w2 = w.map((d, i) => (i === 59 ? Object.assign({}, d, { obs: d.obs + 30 }) : d));
  const a1 = S.backtest(w.slice(0, 59)), a2 = S.backtest(w2.slice(0, 59));
  assert.deepStrictEqual(a1, a2);
});

test('Weather Data Market 연결: 주소 · 인증 머리(환경변수에서만) · 공개 보고서 → 출처별 prior · 한 달 자료 비용', () => {
  assert.strictEqual(Wd.urls.daily('kmia'), 'https://weathermarket.io/api/v1/station/KMIA/daily');
  assert.strictEqual(Wd.urls.report('KMIA'), 'https://weathermarket.io/api/v1/forecast-watch/report?icao=KMIA');
  assert.strictEqual(Wd.urls.forecast('new york'), 'https://weathermarket.io/api/v1/forecast?city=new%20york');
  assert.deepStrictEqual(Wd.authHeaders({}), { Accept: 'application/json' });
  assert.strictEqual(Wd.authHeaders({ WDM_API_KEY: 'k' })['x-api-key'], 'k');
  assert.strictEqual(Wd.authHeaders({ WDM_SUB_TOKEN: 't', WDM_API_KEY: 'k' }).Authorization, 'Bearer t');
  assert.strictEqual(Wd.mode({}), 'none');
  const rep = { sources: [
    { source: 'x', label: 'X', status: 'scored', leads: [{ lead: 1, n: 30, maeTmax: 1.2, biasTmax: -0.5, within1Tmax: 50, maeTmin: 1.5, biasTmin: 0.6 }] },
    { source: 'y', label: 'Y', status: 'pending_access', leads: [] },
  ] };
  const sk = Wd.skillOf(rep); assert.deepStrictEqual(Object.keys(sk), ['x']); assert.ok(sk.x.sigma > 1 && sk.x.bias === -0.5);
  assert.strictEqual(Wd.skillOf(rep, { kind: 'Tmin' }).x.bias, 0.6);
  const pr = Wd.priorsFor({ sources: [] }, rep); assert.strictEqual(pr.x.n, 0, '지점 표본이 없으면 네트워크 값');
  const c = Wd.monthlyCost({ cities: 10, cyclesPerDay: 4 }); assert.deepStrictEqual(c, { calls_per_day: 51, calls_per_month: 1530, usd_per_month: 61.2 });
  assert.deepStrictEqual(Wd.dailyRows({ days: [{ date: '2026-12-01', actual: { tmax: 28.1, tmin: 22 }, finality: { settleable: true } }, { date: '2026-12-02' }] }),
    [{ date: '2026-12-01', tmax: 28.1, tmin: 22, settleable: true }]);
});
