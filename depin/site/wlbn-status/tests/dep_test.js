// 16차 점검: 회사 계정에 넣은 돈 = 되돌린 돈 · 받은 기록이 없는 지갑은 가진 양 가운데 판 비율 · 따라갈 지갑이 날마다 흔들리지 않는지
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const core = require(R + 'lib/core'); const S = require(R + 'lib/snapshot-state.json');
const { chromium } = require('playwright');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) pass += 1; else fail += 1; console.log((cond ? 'ok   ' : 'FAIL ') + name + (extra !== undefined ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); };
const clone = (x) => JSON.parse(JSON.stringify(x));
(async () => {
  const d = core.buildDatasets(clone(S), { showAddr: true }), A = d.ranges.all, im = A.impact, W = A.wallets;
  const tx = Object.keys(S.trace.dep.tx).map((h) => S.trace.dep.tx[h]);
  // ── 계산
  const deps = W.filter((w) => w.dep_rlusd >= 1);
  ok('넣은 돈이 있는 지갑이 있다', deps.length >= 2, deps.length + '곳');
  ok('넣은 돈은 되돌린 돈에 들어 있다', deps.every((w) => w.back_rlusd === w.spent_rlusd + w.rebuy_rlusd + w.dep_rlusd));
  ok('되돌린 돈 합 = 지갑 합', Math.abs(im.total.back_rlusd - W.filter((w) => w.g !== 'bot').reduce((t, w) => t + w.back_rlusd, 0)) <= 3, im.total.back_rlusd);
  ok('넣은 돈 합 = 지갑 합', Math.abs(im.total.dep_rlusd - deps.filter((w) => w.g !== 'bot').reduce((t, w) => t + w.dep_rlusd, 0)) <= 3, im.total.dep_rlusd);
  const sumX = {}; for (const e of tx) sumX[e[1]] = (sumX[e[1]] || 0) + e[3];
  ok('지갑의 XRP 개수 = 회사 계정 쪽 기록의 합', deps.every((w) => Math.abs(w.dep_xrp - Math.round(sumX[w.addr] || 0)) <= 1));
  ok('operations 계정의 RLUSD 는 넣은 돈에 없다(다시 산 돈과 겹치지 않게)', tx.every((e) => !(e[2] === 'operations' && e[4] > 0)));
  ok('회사 계정끼리 옮긴 것은 없다', tx.every((e) => !S.labels[e[1]]));
  const cd = im.cleared.filter((c) => c.why === 'dep'), cp = im.cleared.filter((c) => c.why === 'part');
  ok('부담에서 빠진 지갑: 넣은 돈 ' + cd.length + '곳 · 일부만 판 ' + cp.length + '곳', cd.length >= 1 && cp.length >= 1 && im.cleared.every((c) => c.impact !== 'load'));
  ok('넣은 돈으로 빠진 지갑은 넣은 돈이 가져간 돈의 10% 이상', cd.every((c) => c.dep_rlusd >= 0.1 * c.took_rlusd), cd.map((c) => [c.dep_rlusd, c.took_rlusd]));
  ok('일부만 팔아 빠진 지갑은 가진 양의 90% 미만을 팔았다', cp.every((c) => c.sold / (c.sold + c.moved_out + c.balance) < 0.9), cp.map((c) => Math.round(c.sold / (c.sold + c.moved_out + c.balance) * 1000) / 10));
  const loadNoPaid = W.filter((w) => w.impact === 'load' && w.paid < 1);
  ok('받은 기록 없이 부담인 지갑은 가진 양의 90% 이상을 팔았다', loadNoPaid.every((w) => w.sold / (w.sold + w.moved_out + w.balance) >= 0.9), loadNoPaid.length + '곳');
  ok('글에 회사 계정에 넣은 돈', im.notes.join(' ').includes('회사 계정에 넣은 돈'));
  // ── 따라갈 지갑(뿌리)이 추적 기록에 기대지 않는다 → 날마다 흔들리지 않는다
  const r1 = core.traceRoots(clone(S)), S2 = clone(S); S2.trace.nodes = {}; S2.trace.roots = [];
  const r2 = core.traceRoots(S2);
  ok('따라갈 지갑은 추적 기록(nodes)과 무관하다', r1.join() === r2.join(), r1.length + '곳');
  ok('빠진 지갑은 따라갈 지갑에 없다', im.cleared.every((c) => !r1.some((a) => a.slice(0, 6) + '…' + a.slice(-4) === c.id)));
  ok('추적 표 = 지금 부담 지갑', d.trace.rows.length === im.rows.find((r) => r.key === 'load').wallets && d.trace.rows.every((r) => r.impact === 'load'), d.trace.rows.length);
  const S3 = clone(S); delete S3.trace.dep; const d3 = core.buildDatasets(S3, {});
  ok('넣은 돈 기록이 없으면 전 기준 그대로(오류 없이)', d3.ranges.all.impact.total.dep_rlusd === 0 && d3.ranges.all.impact.cleared.every((c) => c.why === 'part'));
  // ── 날짜를 정한 기간: 그 기간에 넣은 돈만
  const days = tx.map((e) => e[0]).sort(), first = days[0], dayBefore = new Date(Date.parse(first + 'T00:00:00Z') - 86400000).toISOString().slice(0, 10);
  if (dayBefore >= core.C.NOW_FROM) { const c1 = core.buildDatasets(clone(S), { range: { from: core.C.NOW_FROM, to: dayBefore } }).ranges.custom; ok('넣기 전 기간에는 넣은 돈 0', c1.impact.total.dep_rlusd === 0, first); }
  const c2 = core.buildDatasets(clone(S), { range: { from: first, to: days[days.length - 1] } }).ranges.custom;
  // 그 기간에 WLBN 움직임이 없어 표에 안 나오는 지갑의 넣은 돈은 그 기간 합계에도 없다 → 표에 있는 지갑끼리 견준다
  const allDep = {}; for (const w of W) allDep[w.id] = w.dep_rlusd;
  ok('넣은 날들을 다 덮는 기간: 표에 있는 지갑의 넣은 돈은 전체 기간과 같다', c2.wallets.filter((w) => w.dep_rlusd >= 1).length >= 1 && c2.wallets.every((w) => w.dep_rlusd === (allDep[w.id] || 0)) && c2.impact.total.dep_rlusd <= im.total.dep_rlusd, c2.impact.total.dep_rlusd + ' / ' + im.total.dep_rlusd);
  // ── 화면
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.route('**/api/data*', (r) => { const dd = core.buildDatasets(clone(S), {}); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(Object.assign({ ok: true, generated_at: new Date().toISOString(), ledger: S.ledger, info: {} }, dd)) }); });
  await p.goto('http://localhost:4200/', { waitUntil: 'load' }); await p.waitForFunction(() => document.querySelector('#impact') && !document.querySelector('#impact').hidden); await p.waitForTimeout(700);
  const notes = await p.locator('#impact-notes').innerText();
  ok('기여 구역 글: 회사 계정에 넣은 돈 · 부정 쪽에서 뺀 지갑', notes.includes('회사 계정에 넣은 돈이') && notes.includes('부정 쪽에서 뺀 지갑') && !notes.includes('**'));
  const heads = await p.locator('#tb-impact thead th').allTextContents();
  ok('5단계 표에 「회사 계정에 넣은 돈」 열', heads.some((h) => h.includes('회사에 넣은 돈')), heads.length + '열');
  const col = heads.findIndex((h) => h.includes('회사에 넣은 돈'));
  const cells = await p.locator('#tb-impact tbody tr td:nth-child(' + (col + 1) + ')').evaluateAll((tds) => tds.map((td) => Number(td.firstChild.textContent.replace(/[^0-9.-]/g, '')) || 0));
  ok('열의 합 = 넣은 돈 합', Math.abs(cells.reduce((t, v) => t + v, 0) - im.total.dep_rlusd) <= 5, cells.join('+'));
  const negNow = (await p.locator('#tb-impact tbody tr').evaluateAll((trs) => trs.map((tr) => [tr.cells[0].textContent.trim(), Number(tr.cells[1].firstChild.textContent.replace(/\D/g, ''))]))).filter((x) => x[0] === '부정' || x[0] === '매우 부정').reduce((t, x) => t + x[1], 0);
  ok('화면의 부정 + 매우 부정 = 부담 지갑 수', negNow === im.rows.find((r) => r.key === 'load').wallets, negNow);
  const one = cd[0];
  const tier = await p.evaluate((id) => { const tb = document.querySelector('#tb-wallets'); return tb ? null : null; }, one.id);
  const help = await p.locator('#impact .crit').innerText();
  ok('기준 설명: 가진 양 · 회사 계정에 넣은 돈', help.includes('가진 양') && (await p.locator('#impact > .sec-b > .note').first().innerText()).includes('회사 계정'));
  ok('추적 구역: 판정에서 뺀 지갑 줄', (await p.locator('#trace-comment').innerText()).includes('판정에서 뺀 지갑'));
  ok('오류 0 · 넘침 0', errs.length === 0 && await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) <= 0, errs.join('|').slice(0, 160));
  await b.close();
  console.log('\n통과 ' + pass + ' · 실패 ' + fail); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
