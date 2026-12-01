'use strict';
// 예시 자료 어댑터. data/sample/*.json 은 tools/make-sample.js 가 고정 씨앗으로 만든 것이다(실제 관측 · 예보가 아니다).
// 화면 · 응답에는 늘 「예시 자료」 띠가 붙는다.
const path = require('path');
const fs = require('fs');
const { binProbs, dayOfYear } = require('../stats');

const DIR = path.join(__dirname, '..', '..', 'data', 'sample');
const read = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));

const meta = read('meta.json');
const defs = read('definitions.json');
const iss = read('issuances.json');
const ver = read('verifications.json');
const links = read('contract-links.json');
const corr = read('corrections.json');
const clim = read('climatology.json');

module.exports = {
  name: 'sample',
  sample_data: true,
  now: () => Date.parse(meta.as_of),
  definitions: () => defs,
  issuances: () => iss,
  verifications: () => ver,
  contractLinks: () => links,
  corrections: () => corr,
  // 예시 기준선: 날짜별 평년 최고기온(코사인 근사) 둘레의 정규분포. 실제 평년값이 아니다
  climatology(defId, date, bins) {
    const c = clim[defId]; if (!c) throw new Error('예시 기준선 없음: ' + defId);
    const mu = c.mean + c.amp * Math.cos((2 * Math.PI * (dayOfYear(date) - c.peak_doy)) / 365);
    return binProbs(bins, mu, c.sd);
  },
};
