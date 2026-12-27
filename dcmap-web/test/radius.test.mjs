// 반경 변전소 조회 — 거리·이름 매칭·요약
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { SUBSTATION_POINTS } from '../src/data/substationPoints.js'
import { entriesOf } from '../src/data/headroomLogic.js'
import { substBase, substationsWithin, attachHeadroom, countNames, radiusSummary } from '../src/data/radiusSubstations.js'

test('이름 정규화: 변전소·S/S·건설중 표기를 떼어 낸다', () => {
  assert.equal(substBase('신포항 변전소'), '신포항')
  assert.equal(substBase('전곡2S/S(건설중)'), '전곡2')
  assert.equal(substBase(''), '')
})

test('반경: 가까운 순으로 정렬하고 maxKm 밖은 뺀다', () => {
  const rows = substationsWithin(37.5665, 126.978, SUBSTATION_POINTS, 5)
  assert.ok(rows.length > 5)
  assert.ok(rows.every((r, i) => r.km <= 5 && (i === 0 || rows[i - 1].km <= r.km)))
  assert.equal(substationsWithin(38.9, 124.0, SUBSTATION_POINTS, 10).length, 0)
})

test('여유 연결: 다른 권역의 같은 이름은 잇지 않는다', () => {
  const rows = [{ name: '중앙변전소', lat: 0, lng: 0, kv: 154, km: 1 }]
  const entries = [{ name: '중앙', sido: '서울', supply: [100, 200] }]
  const years = [2026, 2027]
  const once = new Map([['중앙', 1]])
  const twice = new Map([['중앙', 2]])
  assert.equal(attachHeadroom(rows, entries, years, { sido: '경기', nameCount: once })[0].nowMw, 100)
  assert.equal(attachHeadroom(rows, entries, years, { sido: '부산', nameCount: once })[0].supply, null)
  assert.equal(attachHeadroom(rows, entries, years, { sido: '경기', nameCount: twice })[0].supply, null)
  assert.equal(attachHeadroom([{ ...rows[0], name: '' }], entries, years, { sido: '서울', nameCount: once })[0].supply, null)
})

test('요약: 반경이 커질수록 수가 줄지 않고, 값 없는 곳은 여유로 세지 않는다', () => {
  const dir = new URL('../data/headroom_snapshots/', import.meta.url)
  const snap = JSON.parse(readFileSync(new URL(readdirSync(dir).sort().at(-1), dir), 'utf8'))
  const near = substationsWithin(37.4783, 126.8829, SUBSTATION_POINTS, 10)
  const rows = attachHeadroom(near, entriesOf(snap), snap.years, { sido: '서울', nameCount: countNames(SUBSTATION_POINTS) })
  const s = radiusSummary(rows)
  assert.deepEqual(s.map((x) => x.km), [1, 3, 5, 10])
  assert.ok(s.every((x, i) => (i === 0 || s[i - 1].count <= x.count) && x.nowCount <= x.known && x.known <= x.count))
  assert.ok(s[3].known > 0)
})
