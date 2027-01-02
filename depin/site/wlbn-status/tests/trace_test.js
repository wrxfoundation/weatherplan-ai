// 15차 점검: 부정 쪽 지갑 자금 흐름 구역(유입 전 · 행선지) — 그리기 · 줄 누르기 · 메뉴 · 넘침 · 주소 미노출
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const core = require(R + 'lib/core'); const S = require(R + 'lib/snapshot-state.json');
const { chromium } = require('playwright');
const SHOT = process.argv[2] || '';
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) pass += 1; else { fail += 1; } console.log((cond ? 'ok   ' : 'FAIL ') + name + (extra !== undefined ? ' — ' + extra : '')); };
(async () => {
  const b = await chromium.launch();
  const mk = async (w, h, dark, opts) => {
    const cx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: dark ? 'dark' : 'light' }), p = await cx.newPage(), errs = [];
    p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', (e) => errs.push(String(e)));
    await p.route('**/api/data*', (r) => { const u = new URL(r.request().url()), f = u.searchParams.get('from'), t = u.searchParams.get('to'); const d = core.buildDatasets(JSON.parse(JSON.stringify(S)), Object.assign({}, opts || {}, f && t ? { range: { from: f, to: t } } : {})); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(Object.assign({ ok: true, generated_at: new Date().toISOString(), ledger: S.ledger, info: { storage: 'blob' } }, d)) }); });
    await p.goto('http://localhost:4200/', { waitUntil: 'load' }); await p.waitForFunction(() => document.querySelector('#impact') && !document.querySelector('#impact').hidden); await p.waitForTimeout(700);
    await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
    return { p, errs, cx };
  };
  // ── PC
  let { p, errs } = await mk(1280, 900);
  const d = core.buildDatasets(JSON.parse(JSON.stringify(S)), {}), T = d.trace;
  ok('구역이 보인다', await p.evaluate(() => { const s = document.querySelector('#trace'); return !!s && !s.hidden; }));
  ok('숫자 카드 4장', await p.locator('#trace-tiles .card').count() === 4);
  const tiles = await p.locator('#trace-tiles .big').allTextContents();
  ok('카드 값: 따라간 지갑 수', tiles[0].replace(/\D/g, '') === String(T.sum.roots), tiles.join(' | '));
  ok('카드 값: 회사 계정이 열어 준 지갑', tiles[2].replace(/\D/g, '') === String(T.sum.funder_company));
  ok('요약 글 ' + T.notes.length + '줄', await p.locator('#trace-notes li').count() === T.notes.length);
  ok('글에 ** 가 남지 않는다', !(await p.locator('#trace').innerText()).includes('**'));
  ok('굵은 글씨가 있다', await p.locator('#trace-notes li b').count() >= T.notes.length);
  ok('비중 막대 4줄', await p.locator('#trace-shares .sh-row').count() === 4);
  ok('지갑 표 ' + T.rows.length + '줄', await p.locator('#tb-trace tbody tr').count() === T.rows.length);
  ok('표 머리 8칸', await p.locator('#tb-trace thead th').count() === 8);
  const fit = await p.evaluate(() => { const t = document.querySelector('#tb-trace'); return [t.scrollWidth, t.parentNode.clientWidth]; });
  ok('지갑별 표가 PC 폭에 다 들어온다', fit[0] <= fit[1], fit.join('/'));
  ok('지갑 칸 아래에 유형', (await p.locator('#tb-trace tbody tr').first().locator('td').first().locator('.pc').innerText()) === T.rows[0].type_name);
  const chips = await p.locator('#tb-trace tbody tr td:nth-child(2) .ichip').allTextContents();
  ok('기여 칩이 부정 · 매우 부정', chips.length === T.rows.length && chips.every((c) => c === '부정' || c === '매우 부정'), [...new Set(chips)].join(','));
  ok('갱신 날짜 표시', (await p.locator('[data-tr-day]').innerText()).includes('갱신'));
  // 양상(패턴) 코멘트
  const PT = T.sum.patterns;
  ok('총평 ' + T.comment.length + '줄 · 굵은 글씨', await p.locator('#trace-comment li').count() === T.comment.length && await p.locator('#trace-comment li b').count() >= T.comment.length);
  ok('양상 ' + PT.length + '묶음', await p.locator('#trace-pats li').count() === PT.length);
  ok('양상 지갑 수의 합 = 따라간 지갑 수', PT.reduce((x, q) => x + q.wallets, 0) === T.rows.length && T.rows.every((r) => r.pattern && r.pattern_name));
  ok('양상 가져간 돈의 합 = 전체', Math.abs(PT.reduce((x, q) => x + q.took, 0) - T.sum.took) <= PT.length);
  ok('판정 다시 보기 칩 ' + PT.filter((q) => q.review).length + '개', await p.locator('#trace-pats .ichip.rv').count() === PT.filter((q) => q.review).length);
  ok('양상 코멘트에 굵은 글씨', await p.locator('#trace-pats .tp-c b').count() >= PT.length);
  const pick1 = Math.max(0, PT.findIndex((q) => q.key === 'linked'));      // 16차부터 「판정 다시 보기」 묶음은 없을 수 있다
  await p.locator('#trace-pats li').nth(pick1).locator('.link').click(); await p.waitForTimeout(300);
  ok('양상을 누르면 그 지갑들만', await p.locator('#tb-trace tbody tr').count() === PT[pick1].wallets, PT[pick1].name + ' ' + PT[pick1].wallets);
  ok('거르는 중 표시 · 고른 묶음 표시', (await p.locator('[data-tr-fil]').innerText()).includes(PT[pick1].name) && await p.locator('#trace-pats li.on').count() === 1);
  const ids1 = await p.locator('#tb-trace tbody tr td:first-child').evaluateAll((tds) => tds.map((td) => td.childNodes[1] ? td.childNodes[1].textContent : td.textContent));
  ok('보이는 지갑이 그 양상의 지갑', ids1.every((id) => PT[pick1].ids.includes(id)), ids1.join(','));
  await p.locator('#tb-trace tbody tr').first().click(); await p.waitForTimeout(150);
  ok('풀이 머리에 양상 이름 · 판정 다시 보기', (await p.locator('#trace-detail .tr-head').innerText()).includes(PT[pick1].name) && await p.locator('#trace-detail .tr-head .ichip.rv').count() === (PT[pick1].review ? 1 : 0));
  await p.locator('[data-tr-all]').click(); await p.waitForTimeout(200);
  ok('전체 보기로 되돌린다', await p.locator('#tb-trace tbody tr').count() === T.rows.length && await p.evaluate(() => document.querySelector('[data-tr-all]').hidden && document.querySelector('#trace-detail').hidden));
  ok('표의 지갑마다 양상 색 점', await p.locator('#tb-trace tbody tr td:first-child .dot').count() === T.rows.length);
  ok('풀이는 처음에 숨어 있다', await p.evaluate(() => document.querySelector('#trace-detail').hidden));
  // 줄 누르기 → 풀이
  const sendIx = T.rows.findIndex((r) => r.chains.length && r.reach >= 2);
  await p.locator('#tb-trace tbody tr').nth(sendIx).click(); await p.waitForTimeout(150);
  ok('줄을 누르면 풀이가 열린다', await p.evaluate(() => !document.querySelector('#trace-detail').hidden));
  ok('풀이 머리에 그 지갑', (await p.locator('#trace-detail .tr-head b').innerText()) === T.rows[sendIx].wallet);
  ok('나간 길 ' + T.rows[sendIx].chains.length + '줄', await p.locator('#trace-detail .tr-paths li').count() === T.rows[sendIx].chains.length);
  ok('2단계 이상 길이 보인다', await p.locator('#trace-detail .tr-paths .arr').count() >= 1);
  ok('유입 전 항목(출처 · 계정을 만든 곳)', await p.locator('#trace-detail .tr-dl > div').count() >= 2);
  ok('직접 보낸 곳 표', await p.locator('#tb-trace-out tbody tr').count() === T.rows[sendIx].hop1.length);
  ok('고른 줄 표시', await p.locator('#tb-trace tbody tr.on').count() === 1);
  await p.locator('#tb-trace tbody tr').nth(sendIx).click(); await p.waitForTimeout(100);
  ok('다시 누르면 닫힌다', await p.evaluate(() => document.querySelector('#trace-detail').hidden));
  // 보내지 않은 지갑
  const quietIx = T.rows.findIndex((r) => !r.sent);
  if (quietIx >= 0) { await p.locator('#tb-trace tbody tr').nth(quietIx).click(); await p.waitForTimeout(100); ok('보내지 않은 지갑: 안내 글', (await p.locator('#trace-detail').innerText()).includes('밖으로 보낸 송금이 없다')); await p.locator('#trace-detail .tr-head .link', { hasText: '닫기' }).click(); await p.waitForTimeout(80); ok('닫기 단추', await p.evaluate(() => document.querySelector('#trace-detail').hidden)); }
  // 우리 표의 지갑 칩 → 지갑 따라가 보기
  const linkIx = T.rows.findIndex((r) => r.hop1.some((h) => h.kind === 'ours'));
  if (linkIx >= 0) {
    await p.locator('#tb-trace tbody tr').nth(linkIx).click(); await p.waitForTimeout(120);
    const btn = p.locator('#trace-detail button.who').first(), want = T.rows[linkIx].hop1.find((h) => h.kind === 'ours').id;
    ok('우리 표의 지갑은 단추 + 기여 칩', await btn.count() === 1 && await btn.locator('.ichip').count() === 1);
    await btn.click(); await p.waitForTimeout(400);
    ok('누르면 「지갑 따라가 보기」가 그 지갑', (await p.locator('#wallet-panel').innerText()).includes(want), want);
  }
  // 메뉴
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(100);
  await p.locator('.nav-c[data-go="#accounts"]').click(); await p.waitForTimeout(250);
  await p.locator('.nav a[href="#trace"]').click(); await p.waitForTimeout(400);
  const top = await p.evaluate(() => Math.round(document.querySelector('#trace').getBoundingClientRect().top));
  ok('메뉴 「자금 추적」으로 이동', top > 40 && top < 160, 'top ' + top);
  ok('메뉴에 지금 위치 표시', await p.locator('.nav a[href="#trace"][aria-current="true"]').count() === 1);
  // 접기 → 한 줄 요약
  await p.locator('#trace > .sec-h .fold').click(); await p.waitForTimeout(150);
  const sum = await p.locator('#trace .sec-sum').innerText();
  ok('접으면 한 줄 요약', sum.includes('밖으로 보낸 지갑') && !sum.includes('**'), sum.slice(0, 60));
  await p.locator('#trace > .sec-h .fold').click(); await p.waitForTimeout(150);
  // 도움말
  await p.locator('#h-trace .q').click(); await p.waitForTimeout(120);
  ok('도움말 풍선', await p.evaluate(() => { const h = document.querySelector('#help-pop'); return !!h && !h.hidden && h.textContent.includes('유입 전'); }));
  await p.keyboard.press('Escape');
  // 주소 미노출 · 넘침 · 오류
  const html = await p.evaluate(() => document.body.innerHTML);
  ok('전체 주소가 화면에 없다', !/r[1-9A-HJ-NP-Za-km-z]{24,34}/.test(html.replace(/[a-zA-Z0-9+\/=]{200,}/g, '')));
  const over = async (pg) => pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok('넘침 0 (1280)', await over(p) <= 0, String(await over(p)));
  const nav = await p.evaluate(() => { const n = document.querySelector('.nav'); return [n.scrollWidth, n.clientWidth]; });
  ok('메뉴가 넘치지 않는다(1280)', nav[0] <= nav[1] + 1, nav.join('/'));
  ok('오류 0 (1280)', errs.length === 0, errs.join(' | ').slice(0, 200));
  if (SHOT) { const y = await p.evaluate(() => document.querySelector('#trace').getBoundingClientRect().top + window.scrollY - 70); await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(200); await p.screenshot({ path: SHOT + '-pc.png', fullPage: false }); }
  await p.close();
  // ── 다른 폭 · 어두운 화면
  for (const [w, h, dark] of [[820, 900, false], [390, 844, false], [390, 844, true], [1280, 900, true], [360, 780, false]]) {
    const o = await mk(w, h, dark);
    await o.p.evaluate(() => { const s = document.querySelector('#trace'); window.scrollTo(0, s.getBoundingClientRect().top + window.scrollY - 140); }); await o.p.waitForTimeout(200);
    await o.p.locator('#tb-trace tbody tr').nth(sendIx).click(); await o.p.waitForTimeout(200);
    const ov = await over(o.p), nv = await o.p.evaluate(() => { const n = document.querySelector('.nav'); return [n.scrollWidth, n.clientWidth]; });
    ok('넘침 0 · 오류 0 (' + w + (dark ? ' 어두운' : '') + ')', ov <= 0 && o.errs.length === 0, 'over ' + ov + ' errs ' + o.errs.length + ' nav ' + nv.join('/'));
    const inside = await o.p.evaluate(() => { const d = document.querySelector('#trace-detail').getBoundingClientRect(); return [...document.querySelectorAll('#trace-detail .tr-paths li, #trace-detail .tr-dl > div')].every((e) => { const r = e.getBoundingClientRect(); return r.right <= d.right + 1 && r.left >= d.left - 1; }); });
    ok('풀이 안 내용이 상자를 넘지 않는다 (' + w + (dark ? ' 어두운' : '') + ')', inside);
    if (SHOT) await o.p.screenshot({ path: SHOT + '-' + w + (dark ? 'd' : '') + '.png', fullPage: false });
    await o.p.close();
  }
  // ── 전체 주소를 켠 응답(SHOW_ADDR=1): 탐색기 링크
  { const o = await mk(1280, 900, false, { showAddr: true });
    await o.p.locator('#tb-trace tbody tr').nth(sendIx).click(); await o.p.waitForTimeout(200);
    const hrefs = await o.p.locator('#trace-detail a.who').evaluateAll((as) => as.map((a) => a.href));
    ok('전체 주소가 있으면 탐색기 링크', hrefs.length >= 1 && hrefs.every((h) => /^https:\/\/xrpscan\.com\/account\/r/.test(h)), String(hrefs.length));
    await o.p.close(); }
  // ── 추적 자료가 없는 응답: 구역이 숨는다
  { const cx = await b.newContext({ viewport: { width: 1280, height: 900 } }), q = await cx.newPage(), e2 = [];
    q.on('pageerror', (e) => e2.push(String(e)));
    await q.route('**/snapshot.json', (r) => r.abort());
    await q.route('**/api/data*', (r) => { const S2 = JSON.parse(JSON.stringify(S)); delete S2.trace; const dd = core.buildDatasets(S2, {}); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(Object.assign({ ok: true, generated_at: new Date().toISOString(), ledger: S.ledger, info: {} }, dd)) }); });
    await q.goto('http://localhost:4200/', { waitUntil: 'load' }); await q.waitForFunction(() => document.querySelector('#impact') && !document.querySelector('#impact').hidden); await q.waitForTimeout(400);
    ok('추적 자료가 없으면 구역을 숨긴다 · 오류 0', await q.evaluate(() => document.querySelector('#trace').hidden) && e2.length === 0, e2.join('|').slice(0, 120));
    await q.close(); }
  await b.close();
  console.log('\n통과 ' + pass + ' · 실패 ' + fail); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
