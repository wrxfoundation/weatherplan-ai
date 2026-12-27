// 전력계통영향평가 공식 배점(고시 제2026-284호 별표) — 경계값·합계·데이터 무결성
import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as P from '../src/score/psiaOfficial.js'
import { BACKWARDNESS, backwardnessOf } from '../src/data/regionBackwardness.js'

const item = (r, k) => r.items.find((x) => x.key === k)

test('지역낙후도지수: 167개 시군(특별·광역시 본청 포함), 값 중복·누락 없이 범위 안', () => {
  const all = Object.values(BACKWARDNESS).flatMap((m) => Object.values(m))
  assert.equal(all.length, 167)
  assert.ok(all.every((v) => Number.isFinite(v) && v > -3 && v < 4))
  assert.equal(Object.keys(BACKWARDNESS).length, 17)
})

test('지역낙후도 조회: 일반구는 시로, 자치구는 광역시 본청 값으로', () => {
  assert.equal(backwardnessOf('경기', '수원시 영통구'), BACKWARDNESS.경기.수원시)
  assert.equal(backwardnessOf('서울', '강남구'), BACKWARDNESS.서울._)
  assert.equal(backwardnessOf('경기', '없는시'), null)
})

test('별표 2 통과선: 데이터센터 수도권 75 / 비수도권 70, 그 밖 70, 수요유치형 분산특구 28', () => {
  assert.equal(P.passLine({ sido: '경기' }), 75)
  assert.equal(P.passLine({ sido: '전남' }), 70)
  assert.equal(P.passLine({ sido: '경기', isDC: false }), 70)
  assert.equal(P.passLine({ sido: '울산', demandZone: true }), 28)
})

test('별표 6·9·15 구간 경계', () => {
  assert.deepEqual([50, 49, 30, 20, 19].map((v) => P.selfGenPoint(v, true)), [6, 4.5, 3, 1.5, 0])
  assert.deepEqual([50, 40, 19].map((v) => P.selfGenPoint(v, false)), [2, 1.5, 0])
  assert.deepEqual([10, 8, 6, 4, 2, 1].map(P.essPoint), [2, 1.6, 1.2, 0.8, 0.4, 0])
  assert.deepEqual([200, 150, 100, 50, 49].map(P.selfSufficiencyPoint), [10, 8, 6, 4, 2])
  assert.deepEqual([150, 140, 135, 120, 100, 80, 60, 40, 35].map(P.dispersionPoint), [15, 15, 10, 10, 5, 0, -5, -10, -15])
})

test('별표 7 적정전압: 구간별 적정·신청불가, 부적정 신청은 −15', () => {
  assert.deepEqual(P.properVoltages(40), [22.9, 154])
  assert.deepEqual(P.properVoltages(41), [154])
  assert.deepEqual(P.properVoltages(500), [154, 345])
  assert.deepEqual(P.properVoltages(700), [345])
  assert.deepEqual(P.blockedVoltages(100), [22.9])
  assert.equal(item(P.psiaOfficial({ sido: '전남', mw: 100, voltage: 345 }), 'voltage').min, -15)
  assert.equal(item(P.psiaOfficial({ sido: '전남', mw: 100, voltage: 154 }), 'voltage').max, 0)
})

test('별표 16 이용밀도: 수도권만 기준값 초과로 −5', () => {
  const { by, base } = P.usageDensity()
  assert.deepEqual(Object.keys(by).filter((k) => by[k] > base), ['수도권'])
  assert.equal(item(P.psiaOfficial({ sido: '경기', mw: 50 }), 'usage').max, -5)
  assert.equal(item(P.psiaOfficial({ sido: '충남', mw: 50 }), 'usage').max, 0)
})

test('항목 만점 합: 기술 55 · 비기술 45 · 가점 10 · 분산효과 15', () => {
  const r = P.psiaOfficial({ sido: '전남', mw: 100 })
  const cap = (f) => r.items.filter(f).reduce((a, x) => a + x.cap, 0)
  assert.equal(cap((x) => x.group === 'tech'), 55)
  assert.equal(cap((x) => x.group === 'nontech' && !x.bonus && x.key !== 'dispersion'), 45)
  assert.equal(cap((x) => x.bonus), 10)
  assert.ok(r.items.every((x) => x.min <= x.max && x.max <= x.cap && x.min >= (x.floor ?? 0)))
})

test('정보를 채울수록 범위는 좁아지기만 한다(기존 범위 밖으로 나가지 않음)', () => {
  const base = P.psiaOfficial({ sido: '경기', sigungu: '포천시', mw: 60 })
  const more = P.psiaOfficial({ sido: '경기', sigungu: '포천시', mw: 60, density: 170, fiscal: 22, load: '110', overload: '2', reinforce: 'tr154', xems: true, essPct: 5, selfGenPct: 0, capitalOk: true, creditOk: false, taxPt: 2, valuePt: 1.5, jobPt: 0, residentPt: 1, localPt: 1, nationalPt: 5, specialLaw: false })
  assert.ok(more.min >= base.min && more.max <= base.max)
  assert.equal(more.min, more.max) // 경기 자립도는 구간이 갈리지 않으므로 전부 입력하면 한 값
})

test('판정: 10MW 미만 비대상 · 최대가 통과선 미달이면 통과 불가 · 특구는 기술평가만', () => {
  assert.equal(P.psiaOfficial({ sido: '경기', mw: 9 }).status, 'na')
  const hard = P.psiaOfficial({ sido: '서울', sigungu: '강남구', mw: 100, density: 13000, fiscal: 60, reinforce: 'new154' })
  assert.equal(hard.status, 'impossible')
  assert.match(P.psiaVerdict(hard).label, /통과 불가/)
  const zone = P.psiaOfficial({ sido: '울산', mw: 100, demandZone: true })
  assert.ok(zone.items.every((x) => x.group === 'tech'))
  assert.equal(zone.pass, 28)
})

test('수도권 전용 제약: 지원사업 6점·부지제공 가점 없음', () => {
  const r = P.psiaOfficial({ sido: '경기', sigungu: '용인시', mw: 50, supportPt: 6, landOffer: true })
  assert.equal(item(r, 'policy').max, 4)
  assert.equal(item(r, 'land').max, 0)
})

test('주소 해석: 신·구 명칭과 전남광주통합특별시', async () => {
  const { parseRegion } = await import('../src/data/addrRegion.js')
  assert.deepEqual(parseRegion('경기도 수원시 영통구 이의동 1'), { sido: '경기', sigungu: '수원시' })
  assert.deepEqual(parseRegion('서울특별시 강남구 역삼동 1'), { sido: '서울', sigungu: '강남구' })
  assert.deepEqual(parseRegion('전남광주통합특별시 해남군 산이면 1'), { sido: '전남', sigungu: '해남군' })
  assert.deepEqual(parseRegion('전남광주통합특별시 북구 오룡동 1'), { sido: '광주', sigungu: '북구' })
  assert.deepEqual(parseRegion('세종특별자치시 집현동 1'), { sido: '세종', sigungu: null })
  assert.deepEqual(parseRegion('전북특별자치도 군산시 오식도동'), { sido: '전북', sigungu: '군산시' })
  assert.deepEqual(parseRegion(''), { sido: null, sigungu: null })
})

test('전남·광주 자립도: 분리값과 통합특별시 합산값을 모두 범위에 담는다', () => {
  const jn = item(P.psiaOfficial({ sido: '전남', mw: 100 }), 'selfsuff')
  assert.deepEqual([jn.min, jn.max], [6, 10])
  const gj = item(P.psiaOfficial({ sido: '광주', mw: 100 }), 'selfsuff')
  assert.deepEqual([gj.min, gj.max], [2, 8])
})
