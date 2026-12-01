'use strict';
// 시뮬레이션 어댑터 — data/sim/*.json 은 tools/make-sim.js 가 실제 운영과 같은 발행 순서로 만든 것(예보지수 · 관측은 시뮬레이션).
// 실제 예보지수 API 가 붙으면 같은 메서드를 가진 live 어댑터로 바꾼다(lib/adapter/index.js). 화면 · 응답에는 늘 「예시 자료」 표시가 붙는다.
const path = require('path');
const fs = require('fs');
const DIR = path.join(__dirname, '..', '..', 'data', 'sim');
const read = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const meta = read('meta.json'), defs = read('definitions.json'), iss = read('issuances.json'), ver = read('verifications.json'), links = read('contract-links.json'), corr = read('corrections.json');
module.exports = {
  name: 'sim', sample_data: true, meta,
  now: () => Date.parse(meta.as_of),
  definitions: () => defs, issuances: () => iss, verifications: () => ver, contractLinks: () => links, corrections: () => corr,
  // 기준선은 발행 때 함께 고정했다(issuance.baselines). 없을 때만 쓰는 예비 — 고르게 나눈다
  climatology: (id, date, bins) => bins.map(() => 1 / bins.length),
  // 블록체인에 남긴 하루 묶음 지문 기록(tools/anchor.js record 가 쓴다). 없으면 빈 목록
  anchors: () => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'anchors.json'), 'utf8')); } catch (e) { return []; } },
};
