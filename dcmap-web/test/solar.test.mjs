// 태양광 자원 — 격자 조회와 범위
import test from 'node:test'
import assert from 'node:assert/strict'
import { SOLAR_CELLS, SOLAR_MEAN, solarAt, solarOpacity } from '../src/data/solarResource.js'
import { NEWS, NEWS_CATS, NEWS_ASOF } from '../src/data/newsFeed.js'
import { readFileSync } from 'node:fs'

test('일사량: 국내 값은 3~5kWh/㎡/일 범위, 연평균이 월평균과 어긋나지 않는다', () => {
  assert.ok(SOLAR_CELLS.length >= 15 && SOLAR_MEAN > 3.5 && SOLAR_MEAN < 4.5)
  for (const c of SOLAR_CELLS) {
    assert.ok(c.ghi > 3 && c.ghi < 5)
    assert.ok(Math.abs(c.monthly.reduce((a, b) => a + b, 0) / 12 - c.ghi) < 0.05)
    assert.ok(solarOpacity(c.ghi) > 0 && solarOpacity(c.ghi) < 0.5)
  }
})

test('일사량: 주요 지점은 값이 있고 범위 밖은 null', () => {
  for (const [lat, lng] of [[37.57, 126.98], [35.18, 129.08], [34.57, 126.6], [33.5, 126.53], [37.48, 129.13]]) assert.ok(solarAt(lat, lng)?.ghi)
  assert.equal(solarAt(20, 100), null)
})

test('뉴스 피드: 날짜순·출처 URL·분류·시설 연결이 온전하다', () => {
  const ids = new Set(JSON.parse(readFileSync(new URL('../data/dc_centers.json', import.meta.url), 'utf8')).facilities.map((f) => f.id))
  NEWS.forEach((n, i) => {
    assert.match(n.date, /^\d{4}-\d{2}-\d{2}$/)
    assert.ok(n.date <= NEWS_ASOF && (i === 0 || NEWS[i - 1].date >= n.date), n.ko)
    assert.ok(NEWS_CATS[n.cat] && n.url.startsWith('https://') && n.ko && n.en && n.src)
    assert.ok(!n.fac || ids.has(n.fac), n.fac)
  })
  assert.equal(new Set(NEWS.map((n) => n.url)).size, NEWS.length)
})
