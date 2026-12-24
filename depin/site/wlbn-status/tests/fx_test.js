// wlbn-status 35차 — 움직임(숫자 · 그림 · 계기판) + 남긴 넷(굵기 · 매매 흐름 글 바탕 · 한눈에 카드 · 휴대폰 표 카드)
const { chromium } = require('playwright');
const BASE = 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 320) : '')); };
const openAll = async (p) => { await p.evaluate(() => { document.querySelectorAll('.sec.lay.shut .sec-h').forEach((h) => h.click()); }); await p.waitForTimeout(400); await p.evaluate(() => { document.querySelectorAll('.blk').forEach((x) => { const bb = x.querySelector('.blk-b'); if (bb && getComputedStyle(bb).display === 'none') x.querySelector('.blk-h').click(); }); document.querySelectorAll('main details').forEach((d) => { d.open = true; }); }); await p.waitForTimeout(1000); };
(async () => {
  const b = await chromium.launch();
  // ── 움직임: 열자마자
  { const c = await b.newContext({ viewport: { width: 1280, height: 900 } }), p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto(BASE, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => document.querySelectorAll('.bc-v > span').length > 3 && document.querySelector('.bchart svg'), null, { timeout: 15000 });
    const top = await p.evaluate(() => ({ chips: document.querySelectorAll('.sig .sg.fx-rise').length, all: document.querySelectorAll('.sig .sg').length }));
    t('열자마자(스크롤 전): 맨 위 칩이 차례로 떠오른다', top.all >= 10 && top.chips === top.all, top);
    await p.evaluate(() => window.scrollTo(0, 430)); await p.waitForFunction(() => document.querySelectorAll('.fx-num').length >= 3 && document.querySelectorAll('.fx-in').length >= 3, null, { timeout: 4000 }).catch(() => {});
    const early = await p.evaluate(() => { const n = document.querySelector('.bc-v > span.fx-num'); return { fx: document.documentElement.classList.contains('fx'), nums: document.querySelectorAll('.fx-num').length, charts: document.querySelectorAll('.fx-in').length, text: n ? n.textContent : null, shown: n ? n.getAttribute('data-fx') : null, fill: n ? getComputedStyle(n).webkitTextFillColor : null, bars: document.querySelectorAll('.fx-up, .fx-dn, .fx-rt, .fx-lt').length, lines: document.querySelectorAll('.fx-line').length }; });
    t('카드가 화면에 들어오면: 숫자가 올라가는 중 · 그림이 그려지는 중', early.fx && early.nums >= 3 && early.charts >= 3 && early.bars >= 5 && early.lines >= 2, early);
    t('올라가는 숫자: 원래 글은 끝 값 그대로 · 덧그린 값만 다르다 · 원래 글은 비쳐 보이지 않는다', !!early.text && !!early.shown && early.text !== early.shown && /^[\d,.+\-−%]+/.test(early.text) && /rgba\(0, 0, 0, 0\)|transparent/.test(early.fill), [early.text, early.shown, early.fill]);
    await p.waitForTimeout(2600);
    const late = await p.evaluate(() => ({ left: document.querySelectorAll('.fx-in, .fx-num, .fx-rise, [data-fx], [pathLength], .fx-up, .fx-line, .fx-dot, .fx-area').length, price: (document.querySelector('[data-bv="price"]') || {}).textContent }));
    t('끝나면 흔적이 남지 않는다(덧그린 숫자 · 움직임 표시 · 선 길이 속성)', late.left === 0 && /0\.4219/.test(late.price), late);
    // 계기판
    await p.evaluate(() => { const s = document.querySelector('#today'); if (s.classList.contains('shut')) s.querySelector('.sec-h').click(); }); await p.waitForTimeout(500);
    await p.evaluate(() => { document.querySelector('[data-chart="index"]').scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(2300);
    const g0 = await p.evaluate(() => { const e = document.querySelector('[data-chart="index"]'); return { num: e.querySelector('.idx-num').textContent, ptr: e.querySelector('.idx-ptr').getAttribute('transform'), ticks: e.querySelectorAll('.idx-tick').length, major: e.querySelectorAll('.idx-tick.major').length, halo: getComputedStyle(e.querySelector('.idx-halo')).animationName, aria: e.getAttribute('aria-label') }; });
    t('지수 게이지: 눈금 21개(굵은 눈금 11) · 바늘 · 손잡이 둘레 빛', g0.ticks === 21 && g0.major === 11 && /rotate\(/.test(g0.ptr) && g0.halo === 'fxPulse' && /선순환 지수 66점/.test(g0.aria), g0);
    await p.evaluate(() => { const bt = document.querySelector('[data-fx-toggle]'); bt.click(); bt.click(); }); await p.waitForTimeout(330);
    const g1 = await p.evaluate(() => { const e = document.querySelector('[data-chart="index"]'); return { num: +e.querySelector('.idx-num').textContent, ptr: +(/rotate\(([-\d.]+)/.exec(e.querySelector('.idx-ptr').getAttribute('transform')) || [])[1] }; });
    await p.waitForTimeout(1700);
    const g2 = await p.evaluate(() => { const e = document.querySelector('[data-chart="index"]'); return { num: +e.querySelector('.idx-num').textContent, ptr: +(/rotate\(([-\d.]+)/.exec(e.querySelector('.idx-ptr').getAttribute('transform')) || [])[1] }; });
    t('계기판: 바늘과 숫자가 0에서 제 값까지 돈다(도중 값 < 끝 값) · 끝은 66점 · 바늘 각도 = −90 + 1.8 × 66', g1.num < g2.num && g1.ptr < g2.ptr && g2.num === 66 && Math.abs(g2.ptr - (-90 + 1.8 * 66)) < 0.02, [g1, g2]);
    // 같은 그림은 다시 움직이지 않는다 · 값이 바뀌면 다시 움직인다
    await p.evaluate(() => window.scrollTo(0, 420)); await p.waitForTimeout(2200);
    await p.setViewportSize({ width: 1180, height: 900 }); await p.waitForTimeout(260);
    const rs = await p.evaluate(() => document.querySelectorAll('.fx-in, .fx-num').length);
    t('창 크기를 바꿔 다시 그릴 때는 움직이지 않는다', rs === 0, rs);
    await p.waitForTimeout(600);
    await p.evaluate(() => document.querySelector('[data-range="d7"]').click()); await p.waitForFunction(() => document.querySelectorAll('.fx-num').length >= 1 && document.querySelectorAll('.fx-in').length >= 1, null, { timeout: 3000 }).catch(() => {});
    const rg = await p.evaluate(() => ({ nums: document.querySelectorAll('.fx-num').length, charts: document.querySelectorAll('.fx-in').length, from: (document.querySelector('.bc-v > span.fx-num') || {}).getAttribute ? document.querySelector('.bc-v > span.fx-num').getAttribute('data-fx') : null }));
    t('기간을 바꾸면 바뀐 숫자 · 그림만 다시 움직인다(앞 값에서 새 값으로)', rg.nums >= 1 && rg.charts >= 1 && rg.from !== null, rg);
    await p.waitForTimeout(2200);
    // 끄기
    await p.locator('[data-fx-toggle]').click(); await p.waitForTimeout(200);
    await p.evaluate(() => document.querySelector('[data-range="all"]').click()); await p.waitForTimeout(160);
    const off = await p.evaluate(() => ({ fx: document.documentElement.classList.contains('fx'), moving: document.querySelectorAll('.fx-in, .fx-num, .fx-rise').length, label: document.querySelector('[data-fx-toggle]').textContent.trim(), pressed: document.querySelector('[data-fx-toggle]').getAttribute('aria-pressed'), saved: JSON.parse(localStorage.getItem('wlbn-view-1') || '{}').fx }));
    t('「움직임 끄기」: 더는 움직이지 않는다 · 단추 글 · 기기에 기억', !off.fx && off.moving === 0 && off.label === '움직임 켜기' && off.pressed === 'false' && off.saved === 0, off);
    await p.reload(); await p.waitForFunction(() => document.querySelectorAll('.bc-v > span').length > 3, null, { timeout: 15000 }); await p.waitForTimeout(150);
    const re = await p.evaluate(() => ({ fx: document.documentElement.classList.contains('fx'), moving: document.querySelectorAll('.fx-in, .fx-num, .fx-rise').length }));
    t('끈 채 다시 열어도 꺼져 있다', !re.fx && re.moving === 0, re);
    t('스크립트 오류 없음(넓은 화면)', errs.length === 0, errs.slice(0, 2)); await c.close(); }
  // ── 모아보기 카드 순서 바꾸기
  { const c = await b.newContext({ viewport: { width: 1280, height: 900 } }), p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto(BASE); await p.waitForTimeout(2600);
    const order = () => p.evaluate(() => Array.from(document.querySelectorAll('#board-grid > .bc')).map((x) => x.querySelector('[data-bv]').getAttribute('data-bv')));
    const o0 = await order(), grips = await p.locator('#board-grid .bc-grip').count();
    t('모아보기: 카드마다 손잡이 · 처음에는 「처음 순서로」가 숨어 있다', grips === o0.length && o0.length === 12 && await p.evaluate(() => document.querySelector('[data-bord-reset]').hidden), [grips, o0.length]);
    await p.evaluate(() => document.querySelector('#board-grid').scrollIntoView({ block: 'center' })); await p.waitForTimeout(1500);
    const box = async (i) => p.evaluate((k) => { const q = document.querySelectorAll('#board-grid > .bc')[k].getBoundingClientRect(), g = document.querySelectorAll('#board-grid > .bc')[k].querySelector('.bc-grip').getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height, gx: g.left + g.width / 2, gy: g.top + g.height / 2 }; }, i);
    const a = await box(0), dst = await box(2);
    await p.mouse.move(a.gx, a.gy); await p.mouse.down(); await p.mouse.move(a.gx + 40, a.gy + 5, { steps: 4 });
    const mid = await p.evaluate(() => ({ drag: document.querySelectorAll('#board-grid > .bc.drag').length, sorting: document.querySelector('#board-grid').classList.contains('sorting') }));
    await p.mouse.move(dst.x + dst.w * 0.8, dst.y + dst.h * 0.5, { steps: 10 }); await p.waitForTimeout(120);
    const o1mid = await order(); await p.mouse.up(); await p.waitForTimeout(400);
    const o1 = await order(), st1 = await p.evaluate(() => ({ saved: JSON.parse(localStorage.getItem('wlbn-board-1') || 'null'), reset: document.querySelector('[data-bord-reset]').hidden, drag: document.querySelectorAll('.bc.drag').length, charts: Array.from(document.querySelectorAll('#board-grid .bchart')).filter((x) => x.querySelector('svg')).length }));
    t('끄는 동안: 끌리는 카드 표시 · 놓기 전에 이미 자리가 바뀌어 보인다', mid.drag === 1 && mid.sorting && o1mid.join() !== o0.join(), [mid, o1mid.slice(0, 4)]);
    t('첫 카드를 셋째 자리 뒤로 끌면 순서가 [둘째, 셋째, 첫째, …] · 기기에 기억 · 그림은 그대로', o1.slice(0, 3).join() === [o0[1], o0[2], o0[0]].join() && o1.slice(3).join() === o0.slice(3).join() && st1.saved && st1.saved.join() === o1.join() && !st1.reset && st1.drag === 0 && st1.charts >= 10, [o1.slice(0, 4), st1.charts]);
    await p.locator('#board-grid > .bc').nth(0).locator('.bc-grip').focus(); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(350);
    const o2 = await order(), foc = await p.evaluate(() => document.activeElement && document.activeElement.classList.contains('bc-grip') && document.activeElement.closest('.bc') === document.querySelectorAll('#board-grid > .bc')[1]);
    t('자판: 손잡이에서 → 를 누르면 한 칸 뒤로 · 초점은 그 손잡이에 남는다', o2[0] === o1[1] && o2[1] === o1[0] && foc, o2.slice(0, 3));
    await p.reload(); await p.waitForTimeout(2600);
    const o3 = await order(), vals = await p.evaluate(() => Array.from(document.querySelectorAll('#board-grid .bc-v')).filter((x) => /\d/.test(x.textContent)).length);
    t('다시 열어도 바꾼 순서 그대로 · 값은 다 들어 있다', o3.join() === o2.join() && vals >= 10, [o3.slice(0, 4), vals]);
    await p.evaluate(() => document.querySelector('[data-bord-reset]').click()); await p.waitForTimeout(450);
    const o4 = await order(), st4 = await p.evaluate(() => ({ saved: localStorage.getItem('wlbn-board-1'), reset: document.querySelector('[data-bord-reset]').hidden }));
    t('「처음 순서로」: 처음 순서 · 기억 지움 · 단추 숨김', o4.join() === o0.join() && st4.saved === null && st4.reset, [o4.slice(0, 4), st4]);
    t('스크립트 오류 없음(카드 순서)', errs.length === 0, errs.slice(0, 2)); await c.close(); }
  // ── 기기의 「움직임 줄이기」
  { const c = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' }), p = await c.newPage();
    await p.goto(BASE, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => document.querySelectorAll('.bc-v > span').length > 3 && document.querySelector('.bchart svg'), null, { timeout: 15000 });
    const r = await p.evaluate(() => ({ fx: document.documentElement.classList.contains('fx'), moving: document.querySelectorAll('.fx-in, .fx-num, .fx-rise').length, dis: document.querySelector('[data-fx-toggle]').disabled, halo: (() => { const h = document.querySelector('.idx-halo'); return h ? getComputedStyle(h).animationName : 'none'; })() }));
    t('기기 설정이 「움직임 줄이기」면 움직이지 않고 단추는 눌리지 않는다', !r.fx && r.moving === 0 && r.dis === true && r.halo === 'none', r); await c.close(); }
  // ── 남긴 넷
  { const c = await b.newContext({ viewport: { width: 1280, height: 900 } }), p = await c.newPage(); await p.goto(BASE); await p.waitForTimeout(2600); await openAll(p); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const w = {}; document.querySelectorAll('body *').forEach((e) => { if (!e.getBoundingClientRect().width) return; if (!Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim())) return; const x = getComputedStyle(e).fontWeight; w[x] = (w[x] || 0) + 1; });
      const plates = Array.from(document.querySelectorAll('#chart-flow g.labm')).map((g) => { const pl = g.querySelector('rect.flow-plate'), tx = g.querySelector('text'); if (!pl || !tx) return false; const a = pl.getBBox(), bb = tx.getBBox(); return g.firstElementChild === pl && a.x <= bb.x && a.x + a.width >= bb.x + bb.width && a.y <= bb.y; });
      const cash = document.querySelector('#t-cash .big.two'), spans = cash ? Array.from(cash.children).map((x) => Math.round(x.getBoundingClientRect().top)) : [], row = ['#t-paid', '#t-sold', '#t-cash'].map((q) => Math.round(document.querySelector(q).getBoundingClientRect().height)), nat = (() => { const e = document.querySelector('#t-paid'), kids = Array.from(e.children), last = kids[kids.length - 1].getBoundingClientRect(); return Math.round(e.getBoundingClientRect().bottom - last.bottom); })();
      return { w, plates, spans, row, blank: nat }; });
    t('굵기: 600 · 900 이 없다(반굵은 글씨는 650 한 가지)', !r.w['600'] && !r.w['900'] && r.w['650'] > 100, r.w);
    t('매매 흐름: 풀 이름 · 수량 뒤에 바탕(셋 다 글을 다 덮는다)', r.plates.length === 3 && r.plates.every(Boolean), r.plates);
    t('한눈에: 「팔아서 받은 대금」의 두 값이 한 줄 · 옆 카드 아래 빈 자리 60px 이하(전에는 90px 안팎)', r.spans.length === 2 && r.spans[0] === r.spans[1] && r.blank <= 60, [r.spans, r.row, r.blank]); await c.close(); }
  { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e))); await p.goto(BASE); await p.waitForTimeout(2600); await openAll(p); await p.waitForTimeout(1200);
    const r = await p.evaluate(() => { const vis = (e) => e.getBoundingClientRect().width > 0; const tbs = Array.from(document.querySelectorAll('table')).filter(vis);
      const scrollers = Array.from(document.querySelectorAll('.scroll')).filter((s) => vis(s) && s.scrollWidth > s.clientWidth + 1).map((s) => (s.querySelector('table') || {}).id);
      const out = tbs.filter((t) => Array.from(t.querySelectorAll('td')).some((d) => { const q = d.getBoundingClientRect(); return q.width > 0 && (q.left < -1 || q.right > window.innerWidth + 1); })).map((t) => t.id);
      const tw = document.querySelector('#tb-wallets'), row = tw.querySelector('tbody tr'), tt = row.querySelector('td.tt'), first = row.querySelector('td:not(.tt)');
      const dr = document.querySelector('#tb-daily tbody tr');
      return { n: tbs.length, tcard: tbs.filter((t) => t.classList.contains('tcard') || t.classList.contains('plan')).length, scrollers, out, sw: document.documentElement.scrollWidth, title: tt ? tt.textContent.slice(0, 20) : null, titleFirst: tt ? Math.round(tt.getBoundingClientRect().top) <= Math.round(first.getBoundingClientRect().top) : false, label: getComputedStyle(first, '::before').content, hiddenCols: Array.from(dr.querySelectorAll('td.x-rpt')).every((d) => getComputedStyle(d).display === 'none'), xrpt: dr.querySelectorAll('td.x-rpt').length, thead: Math.round(tw.tHead.getBoundingClientRect().width), sort: (() => { const s = document.querySelector('.tb-sort'); return s ? { shown: getComputedStyle(s).display !== 'none', opts: s.querySelectorAll('option').length, val: s.querySelector('select').value } : null; })(), firstWallet: row.querySelector('td.tt').textContent };
    });
    t('휴대폰: 표 ' + r.n + '개가 모두 줄마다 쌓인다 — 옆으로 미는 표 없음 · 화면 밖으로 나간 칸 없음', r.n >= 20 && r.tcard === r.n && r.scrollers.length === 0 && r.out.length === 0 && r.sw <= 391, [r.n, r.tcard, r.scrollers, r.out, r.sw]);
    t('휴대폰: 줄의 제목은 지갑 이름(순위가 아니라) · 칸 이름이 칸 위에 · 머리글은 숨김', /^r/.test(r.title || '') && r.titleFirst && /순위/.test(r.label) && r.thead <= 2, [r.title, r.label, r.thead]);
    t('휴대폰: 부가 칸(' + r.xrpt + '개)은 뺀다', r.xrpt > 0 && r.hiddenCols);
    t('휴대폰: 지갑별 표 위에 정렬을 고르는 줄', !!r.sort && r.sort.shown && r.sort.opts >= 10, r.sort);
    await p.selectOption('.tb-sort select', 'sold'); await p.waitForTimeout(700);
    const s2 = await p.evaluate(() => { const rows = Array.from(document.querySelectorAll('#tb-wallets tbody tr')).slice(0, 6).map((tr) => { const td = Array.from(tr.querySelectorAll('td')).filter((d) => d.getAttribute('data-th') === '판 양')[0]; return td ? parseFloat(td.firstChild.textContent.replace(/,/g, '')) : NaN; }); return { rows, val: document.querySelector('.tb-sort select').value, btn: document.querySelector('.tb-sort button').textContent }; });
    t('휴대폰: 「판 양」으로 고르면 큰 것부터 다시 놓인다', s2.val === 'sold' && s2.rows.length >= 3 && s2.rows.every((v, i) => i === 0 || v <= s2.rows[i - 1]) && /큰 것부터/.test(s2.btn), s2);
    t('스크립트 오류 없음(휴대폰)', errs.length === 0, errs.slice(0, 2)); await c.close(); }
  await b.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
