'use strict';
// Forecast Watch 공개 보고서(weathermarket.io)에서 출처별 하루 최고 · 최저 오차를 읽어 「지점 편향을 빼면」을 어림한다.
//   node tools/fw-skill.js                 → 공개 보고서를 한 번 읽는다(쌓지 않는다 — 무료 응답을 모아 기록으로 만드는 것은 이용 조건 위반)
//   node tools/fw-skill.js 경로.json       → 손에 든 보고서 파일로
//   node tools/fw-skill.js --icao KMIA     → 지점 하나
// 날짜별 값이 없어 오차를 정규분포로 보고, 편향을 같은 기간에서 재므로 실제보다 좋게 나온다(낙관적). 진짜 검증은 lib/engine/stationcal.js backtest().
const fs = require('fs');
const W = require('../lib/source/wdm');
const { estimateFromAggregates } = require('../lib/engine/stationcal');
(async () => {
  const a = process.argv.slice(2), icao = a.includes('--icao') ? a[a.indexOf('--icao') + 1] : null, file = a.find((x) => x.endsWith('.json'));
  const rep = file ? JSON.parse(fs.readFileSync(file, 'utf8')) : await W.get(W.urls.report(icao));
  console.log(`기간 ${rep.windowStart} ~ ${rep.windowEnd} · 지점 ${rep.stationsScored} · 지점-일 ${rep.stationDaysScored}${icao ? ' · ' + icao : ''}`);
  for (const kind of ['Tmax', 'Tmin']) {
    const sk = W.skillOf(rep, { kind });
    const rows = estimateFromAggregates(Object.entries(sk).map(([source, s]) => ({ source, mae: s.mae, bias: s.bias, within1: s.within1, n: s.n }))).sort((x, y) => x.mae - y.mae);
    console.log(`\n하루 ${kind === 'Tmax' ? '최고' : '최저'} · 하루 전 예보`);
    console.log('출처            표본   MAE   편향  ±1°C 실제 | 편향 뺀 뒤 MAE  ±1°C 어림: 그대로 → 뺀 뒤');
    for (const r of rows) console.log(`${r.source.padEnd(14)} ${String(r.n).padStart(5)} ${r.mae.toFixed(2).padStart(5)} ${r.bias.toFixed(2).padStart(6)} ${r.within1 == null ? '      — ' : r.within1.toFixed(1).padStart(8)}  | ${r.mae_corrected.toFixed(2).padStart(13)} ${r.within_raw.toFixed(1).padStart(13)} → ${r.within_corrected.toFixed(1)}`);
    if (!icao) console.log('(네트워크 전체 편향만 뺀 값 — 지점마다 다른 편향을 빼는 효과는 --icao 로 지점별로 본다)');
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
