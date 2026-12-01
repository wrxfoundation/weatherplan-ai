'use strict';
const test = require('node:test');
const assert = require('node:assert');
const R = require('../lib/region');
const P = ['KR', 'SG', 'EU', 'OTHER', 'US'];

test('둘 중 하나라도 KR 이면 한국판', () => {
  assert.strictEqual(R.resolve('KR', '', P), 'KR');
  assert.strictEqual(R.resolve('US', 'KR', P), 'KR');
  assert.strictEqual(R.resolve('KR', 'US', P), 'KR');
  assert.strictEqual(R.resolve('kr', null, P), 'KR');
});

test('US 판은 두 신호가 모두 US(또는 신고 없음)일 때만 · 다르면 더 엄격한 판', () => {
  assert.strictEqual(R.resolve('US', '', P), 'US');
  assert.strictEqual(R.resolve('US', 'US', P), 'US');
  assert.strictEqual(R.resolve('US', 'GB', P), 'EU');
  assert.strictEqual(R.resolve('US', 'SG', P), 'SG');
  assert.strictEqual(R.resolve('US', 'JP', P), 'OTHER');
  assert.strictEqual(R.resolve('', '', P), 'OTHER');
  assert.strictEqual(R.resolve('XX1', 'zz', P), 'OTHER');
});

test('계약 연결 층은 CONTRACT_LAYER 가 켜진 미국판에서만', () => {
  for (const r of R.REGIONS) {
    assert.strictEqual(R.layers(r, { CONTRACT_LAYER: false }).contract, false);
    assert.strictEqual(R.layers(r, { CONTRACT_LAYER: true }).contract, r === 'US');
  }
  assert.strictEqual(R.layers('KR', { KR_DEGREE_DAY: false }).degree_day_allowed, false);
  assert.strictEqual(R.layers('KR', { KR_DEGREE_DAY: true }).degree_day_allowed, true);
});
