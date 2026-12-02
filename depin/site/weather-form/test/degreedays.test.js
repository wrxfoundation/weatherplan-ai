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

test('정의: 가중치 합 1 · 한국 지점 없음', () => {
  for (const d of sim.definitions().filter((x) => x.measurement === 'degree_days')) {
    assert.ok(Math.abs(d.components.reduce((a, c) => a + c.weight, 0) - 1) < 1e-9, d.id);
    assert.notStrictEqual(d.country, 'KR');
  }
});

test('등급: 도일 · 날씨 지수는 프로부터(오늘 · 자세히 모두 서버에서)', () => {
  const free = views.today(ctxFor(sim, { plan: 'free' })), ind = views.today(ctxFor(sim, { plan: 'individual' })), pro = views.today(ctxFor(sim, { plan: 'pro' }));
  assert.ok(!free.period_cards.some((c) => ['energy', 'ag', 'asia'].includes(c.category))); assert.deepStrictEqual(free.pro_locked.map((x) => x.key).sort(), ['ag', 'asia', 'energy']);
  assert.ok(!ind.period_cards.some((c) => ['energy', 'ag', 'asia'].includes(c.category)));
  assert.strictEqual(pro.period_cards.filter((c) => c.category === 'energy').length, 26);      // 12개 정의 × 이번 · 다음 + 앞으로 15일 둘(가스 · 전력)
  // 15일 전망: 프로부터 · 한국판에는 없음 · 날짜별 합 = 합계 · 지난 발행 대비는 겹치는 날만
  const o = views.outlook(ctxFor(sim, { plan: 'pro' }));
  assert.ok(o.available && o.days.length === 15 && o.runs.length >= 4);
  assert.ok(Math.abs(o.days.reduce((a, x) => a + x.value, 0) - o.total.mean) < 0.06);
  assert.ok(Math.abs(o.week1.value + o.week2.value - o.total.mean) < 0.11);
  assert.ok(o.total.q10 <= o.total.q50 && o.total.q50 <= o.total.q90 && o.change.days <= 15);
  assert.ok(views.outlook(ctxFor(sim, { plan: 'free' })).locked && !views.outlook(ctxFor(sim, { plan: 'individual' })).days);
  assert.strictEqual(views.outlook(ctxFor(sim, { plan: 'pro', region: 'KR' })).available, false);
  // 15일 전망은 가스 말고도 고를 수 있다: 에너지 둘 · 동아시아 셋 · 농산물 산지 여덟(생육 도일 넷 + 강수 넷). 고른 정의마다 같은 약속이 성립한다
  assert.deepStrictEqual(['energy', 'asia', 'ag'].map((g) => o.options.filter((x) => x.group === g).length), [2, 3, 8]);
  assert.strictEqual(o.kind, 'hdd'); assert.strictEqual(o.definition.id, 'us6-gas-hdd-15d');
  for (const x of o.options) {
    const v = views.outlook(ctxFor(sim, { plan: 'pro', q: { def: x.id } }));
    assert.strictEqual(v.definition.id, x.id); assert.strictEqual(v.days.length, 15, x.id);
    assert.ok(Math.abs(v.days.reduce((a, y) => a + y.value, 0) - v.total.mean) < (v.kind === 'precip' ? 0.8 : 0.3), x.id + ' 날짜별 합 = 합계');
    assert.ok(v.days.every((y) => Number.isFinite(y.normal)) && v.total.q10 <= v.total.q90, x.id);
    assert.ok(['hdd', 'cdd', 'tdd', 'gdd', 'precip'].includes(v.kind), x.id);
  }
  assert.strictEqual(views.outlook(ctxFor(sim, { plan: 'pro', q: { def: 'no-such' } })).definition.id, 'us6-gas-hdd-15d');     // 모르는 id는 첫 전망으로
  assert.ok(pro.period_cards.some((c) => c.definition_id === 'us6-gas-hdd-month' && c.weights_note === 'gas'));
  const locked = views.deal(ctxFor(sim, { plan: 'free', q: { def: 'us6-gas-hdd-week' } }));
  assert.ok(locked.locked && !locked.current);
});

test('한국판: KR_DEGREE_DAY 가 꺼져 있으면 도일 정의 · 성적 · 기록 0, 켜면 보인다', () => {
  const cfg = require('../lib/config').get();
  const off = ctxFor(sim, { plan: 'pro', region: 'KR', cfg: Object.assign({}, cfg, { KR_DEGREE_DAY: false }) });
  // 전지구 기온(기간 평균)은 도일이 아니다 — 한국판에도 보인다(날씨 · 기후 지표)
  assert.ok(!views.registry(off).definitions.some((d) => d.components && d.category !== 'climate'), '도일 정의 0');
  assert.ok(views.registry(off).definitions.some((d) => d.category === 'climate'));
  assert.ok(views.registry(off).definitions.some((d) => d.precip_kind), '강수 · 적설은 한국판에도 보인다(날씨 예보)');
  assert.ok(!views.scorecard(off).cells.some((c) => ['energy', 'asia'].includes(c.category)));
  assert.ok(!views.today(off).period_cards.some((c) => c.dd_kind && c.category !== 'climate'));
  const on = ctxFor(sim, { plan: 'pro', region: 'KR', cfg: Object.assign({}, cfg, { KR_DEGREE_DAY: true }) });
  assert.ok(views.registry(on).definitions.some((d) => d.components && d.category !== 'climate'));
});

test('도일 성적 칸: 표본은 서로 다른 대상 기간 수 — 한 달짜리는 「표본 적음」', () => {
  const cells = views.scorecard(ctxFor(sim, { plan: 'pro' })).cells.filter((c) => c.group === 'period');
  const month = cells.find((c) => c.definition_id === 'newyork-knyc-hdd-month' && c.horizon === 'current');
  assert.strictEqual(month.periods, 2);      // 10월 · 11월(11월은 12/1 낮에 채점됨)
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

test('강수: 미량은 0 — 발생 확률은 측정 가능(0.01 in 이상)만 · 기간 합계는 끝난 날 관측 고정 · 단위 표기', () => {
  const PR = require('../lib/engine/precip');
  const def = { presentation: 'bins', precip_kind: 'rain', model: { measurable_share: 0.8 }, bin_width: 50, inner_bins: 6, cdf_step: 5 };
  assert.ok(Math.abs(PR.measurableP(def, 0.5, { bias: 0 }) - 0.4) < 1e-9);
  const done = [1, 2, 3].map((k) => ({ date: '2026-11-0' + k, pop: 0.5, amt: 30, observed: 25 }));
  assert.ok(PR.sample(def, done, { seed: 's', n: 100 }).every((v) => v === 75));
  assert.deepStrictEqual(views.binLabel({ lo: 50, hi: 99 }, 'in100'), { ko: '0.50~0.99 in', en: '0.50–0.99 in' });
  assert.strictEqual(views.binLabel({ lo: 1, hi: null }, 'in100').ko, '0.01 in 이상(측정 가능)');
  assert.strictEqual(views.binLabel({ lo: 25, hi: 49 }, 'mm').ko, '25~49 mm');
});

test('농산물 · 동아시아: 프로 전용 · 로사리오 생육 도일은 °C 10/30', () => {
  const d = sim.definitions().find((x) => x.id === 'rosario-saar-gdd-month');
  assert.deepStrictEqual([d.dd_kind, d.base_temp, d.cap_temp, d.category], ['gdd', 10, 30, 'ag']);
  assert.strictEqual(DD.ddOf('gdd', 10, 35, 30), 20);
  const free = views.deal(ctxFor(sim, { plan: 'free', q: { def: 'cuiaba-sbcy-precip-month' } }));
  assert.ok(free.locked);
  const pro = views.deal(ctxFor(sim, { plan: 'pro', q: { def: 'tokyo-tyo47662-hdd-month' } }));
  assert.ok(pro.current && pro.definition.tier === 'pro');
});

test('하루 비: 누적 확률로 다시 센 「측정 가능」 확률 = 발행 확률(흐름 그림이 같은 값을 그린다)', () => {
  const d = views.deal(ctxFor(sim, { plan: 'pro', q: { def: 'dallas-kdfw-rain-day', date: '2026-12-01' } }));
  for (const h of d.history) {
    const it = sim.issuances().find((x) => x.id === h.id);
    assert.ok(Math.abs(h.probs[1] - it.bins[1].p) <= 0.002, `${h.id}: ${h.probs[1]} vs ${it.bins[1].p}`);
  }
});

// 전지구 기온(달 평균 편차): 기관별 정의 셋 — 기간 「평균」 · 0.01°C 눈금 · 발표 지연 · 프로 전용 아님 · 무료판 도시에는 없음
test('전지구 기온: 기관별 달 평균 편차 — 평균 집계 · 발표 지연 뒤 채점 · 한국판에도 보이고 무료판에는 없음', () => {
  const defs = sim.definitions().filter((d) => d.category === 'climate');
  assert.deepStrictEqual(defs.map((d) => d.id), ['global-giss-anom-month', 'global-noaa-anom-month', 'global-era5-anom-month']);
  assert.ok(defs.every((d) => d.measurement === 'period_mean' && d.aggregate === 'mean' && d.unit === 'cC' && d.publish_lag_days >= 5 && d.evidence[0].status === 'unverified' && !d.kr_city));
  const iss = sim.issuances().filter((i) => i.definition_id === 'global-giss-anom-month');
  assert.ok(iss.length >= 100 && iss.every((i) => i.quantiles.q10 <= i.quantiles.q50 && i.quantiles.q50 <= i.quantiles.q90 && i.quantiles.q50 > 80 && i.quantiles.q50 < 200));     // +0.8 ~ +2.0°C 안(가정한 수준)
  // 달이 지날수록 범위가 좁아진다(관측 잠금): 11월 첫날 발행 대 끝 무렵 발행
  const nov = iss.filter((i) => i.horizon === 'current' && i.period.start === '2026-11-01').sort((a, b) => (a.issued_at < b.issued_at ? -1 : 1));
  const w = (i) => i.quantiles.q90 - i.quantiles.q10;
  assert.ok(w(nov[nov.length - 1]) < w(nov[0]) * 0.6, '끝 무렵 범위 < 첫날 범위');
  // 채점: 10월 값은 발표 지연 뒤 채점됐고, 11월 값은 아직 발표 전(대기) — 빠짐이 아니다
  const ver = new Map(sim.verifications().map((v) => [v.issuance_id, v]));
  assert.ok(iss.filter((i) => i.period.start === '2026-10-01').every((i) => ver.has(i.id)) && !nov.some((i) => ver.has(i.id)));
  const pro = views.today(ctxFor(sim, { plan: 'pro' })), kr = views.today(ctxFor(sim, { plan: 'pro', region: 'KR' })), free = views.today(ctxFor(sim, { plan: 'free' })), ind = views.today(ctxFor(sim, { plan: 'individual' }));
  assert.strictEqual(pro.period_cards.filter((c) => c.category === 'climate').length, 6);
  assert.strictEqual(kr.period_cards.filter((c) => c.category === 'climate').length, 6);
  assert.strictEqual(ind.period_cards.filter((c) => c.category === 'climate').length, 6);
  assert.strictEqual(free.period_cards.filter((c) => c.category === 'climate').length, 0);
  const c = pro.period_cards.find((x) => x.definition_id === 'global-giss-anom-month');
  assert.match(c.quantiles_text.q50, /^\d\.\d\d°C$/); assert.match(c.bars[2].text.ko, /°C/);
});
