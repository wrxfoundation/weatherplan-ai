// 대표 주소 — 폐기된 주소가 canonical로 나가지 않게
import test from 'node:test'
import assert from 'node:assert/strict'
import { siteOrigin, DEFAULT_ORIGIN } from '../src/data/siteOrigin.js'

test('대표 주소: 비었거나 폐기된 값이면 기본 주소, 아니면 끝 슬래시만 정리', () => {
  for (const v of [undefined, '', ' ', 'https://myeongdang-ai.vercel.app', 'https://myeongdang-ai.vercel.app/']) assert.equal(siteOrigin(v), DEFAULT_ORIGIN)
  assert.equal(siteOrigin('https://example.com/'), 'https://example.com')
})
