// wlbn-status 22차 — 제목 아이콘 점검
// 쓰는 법: node ico_test.js <캡처 폴더>
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(extra).slice(0, 230) : '')); };
const SECS = ['board', 'today', 'market', 'sum', 'flow', 'daily', 'pool', 'accounts', 'impact', 'trace', 'deep', 'wallets', 'wtable', 'where', 'facts', 'before', 'notes'];
const lumJs = `(c) => { const v = (c.match(/[\\d.]+/g) || []).slice(0, 3).map((x) => { x = x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }`;
(async () => {
  const browser = await chromium.launch();
  const mk = async (w, h) => { const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }); const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e))); await page.goto('http://localhost:4200/', { waitUntil: 'networkidle' }); await page.waitForSelector('#sig .sg'); await page.waitForTimeout(500); return { page, errs, ctx }; };
  const read = (page) => page.evaluate((lumSrc) => {
    const lum = eval(lumSrc), cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const secs = Array.from(document.querySelectorAll('section.panel')).map((s) => {
      const ic = s.querySelector('.sec-h > .h-ico'), h2 = s.querySelector('.sec-h .h2'), sm = s.querySelector('.sec-h > .sec-sum'), fold = s.querySelector('.sec-h .fold'), r = ic ? ic.getBoundingClientRect() : null, hr = h2.getBoundingClientRect(), sr = sm && sm.offsetParent ? sm.getBoundingClientRect() : null, cs = ic ? getComputedStyle(ic) : null;
      return { id: s.id, hidden: s.hidden, ico: ic ? ic.getAttribute('data-ico') : null, aria: ic ? ic.getAttribute('aria-hidden') : null, shapes: ic ? ic.querySelectorAll('svg > *').length : 0, d: ic ? Array.from(ic.querySelectorAll('svg > *')).map((e) => e.tagName + (e.getAttribute('d') || e.getAttribute('cx') + ',' + e.getAttribute('x'))).join('|') : '',
        w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0, left: r ? r.left < hr.left : false, first: ic ? s.querySelector('.sec-h').firstElementChild === ic : false, title: h2.firstChild ? String(h2.firstChild.textContent).trim() : '', foldName: fold ? (fold.getAttribute('aria-label') || fold.textContent || '').trim() : '', sumUnder: sr ? Math.abs(sr.left - hr.left) < 1.5 : null, cr: cs ? +cr(cs.color, cs.backgroundColor).toFixed(1) : 0, svgW: ic ? Math.round(ic.querySelector('svg').getBoundingClientRect().width) : 0 };
    });
    const chaps = Array.from(document.querySelectorAll('.chap')).map((c) => { const ic = c.querySelector(':scope > .h-ico'), b = c.querySelector('b'), r = ic ? ic.getBoundingClientRect() : null, cs = ic ? getComputedStyle(ic) : null; return { name: b.textContent, ico: ic ? ic.getAttribute('data-ico') : null, vis: !!(ic && ic.offsetParent && r.width > 10), before: ic && r.right <= b.getBoundingClientRect().left + 1, cr: cs ? +cr(cs.color, cs.backgroundColor).toFixed(1) : 0, mid: ic ? Math.abs((r.top + r.bottom) / 2 - (b.getBoundingClientRect().top + b.getBoundingClientRect().bottom) / 2) : 99 }; });
    return { secs, chaps, over: document.documentElement.scrollWidth - window.innerWidth };
  }, lumJs);

  const A = await mk(1280, 900), a = await read(A.page), vis = a.secs.filter((s) => !s.hidden);
  t('구역 열일곱 곳 모두 제 그림이 있다(없을 때 쓰는 점이 아님)', SECS.every((id) => { const s = a.secs.filter((x) => x.id === id)[0]; return s && s.ico === id && s.shapes >= 1; }), a.secs.map((s) => s.id + ':' + s.ico).join(' '));
  t('구역 그림은 서로 다르다', new Set(a.secs.map((s) => s.d)).size === a.secs.length, new Set(a.secs.map((s) => s.d)).size + '/' + a.secs.length);
  t('그림은 제목 왼쪽 · 머리의 첫 자리 · 꾸밈(읽어 주지 않음)', vis.every((s) => s.left && s.first && s.aria === 'true'));
  t('그림 크기가 고르다(26~28px 칸 · 선 그림 16~18px)', vis.every((s) => s.w >= 26 && s.w <= 28 && s.w === s.h && s.svgW >= 16 && s.svgW <= 18), vis.map((s) => s.w + '/' + s.svgW).join(' '));
  t('제목 글자는 그대로(접기 단추가 읽는 구역 이름 포함)', a.secs.filter((s) => s.id === 'pool')[0].title === '풀 두 곳' && a.secs.filter((s) => s.id === 'board')[0].title === '지표 모아보기' && a.secs.every((s) => s.title.length > 1), a.secs.map((s) => s.title).slice(0, 4).join(' | '));
  const sums = vis.filter((s) => s.sumUnder !== null);
  t('한 줄 요약은 제목 아래에 줄을 맞춘다', sums.length >= 8 && sums.every((s) => s.sumUnder), sums.length + '곳');
  t('장 네 곳에 그림(메뉴와 같은 그림) · 제목 앞 · 세로 가운데', a.chaps.length === 4 && a.chaps.map((c) => c.ico).join(',') === 'c_sum,c_flow,c_wal,c_ref' && a.chaps.every((c) => c.vis && c.before && c.mid < 4), JSON.stringify(a.chaps.map((c) => [c.name, c.ico, Math.round(c.mid)])));
  t('밝은 화면: 그림과 바탕 대비 3 이상', vis.every((s) => s.cr >= 3) && a.chaps.every((c) => c.cr >= 3), 'sec ' + vis[0].cr + ' · chap ' + a.chaps[0].cr);
  t('가로 넘침 없음(1280)', a.over <= 0, a.over);
  const menu = await A.page.evaluate(() => Array.from(document.querySelectorAll('.nav .nav-c svg')).map((s) => Array.from(s.children).map((e) => e.getAttribute('d') || e.getAttribute('x')).join('|')));
  const chapD = await A.page.evaluate(() => Array.from(document.querySelectorAll('.chap > .h-ico svg')).map((s) => Array.from(s.children).map((e) => e.getAttribute('d') || e.getAttribute('x')).join('|')));
  t('장 그림 = 메뉴의 장 그림', menu.length === 4 && menu.every((m, i) => m === chapD[i]));
  // 접고 펴도 그림은 그대로, 누르면 접힌다
  const fold = await A.page.evaluate(async () => { const s = document.querySelector('#pool'), was = s.classList.contains('shut'); s.querySelector('.sec-h > .h-ico').dispatchEvent(new MouseEvent('click', { bubbles: true })); await new Promise((r) => setTimeout(r, 400)); const now = s.classList.contains('shut'), ic = !!s.querySelector('.sec-h > .h-ico').offsetParent; s.querySelector('.sec-h').click(); await new Promise((r) => setTimeout(r, 300)); return { was, now, ic, back: s.classList.contains('shut') }; });
  t('그림을 눌러도 구역이 접히고 펴진다 · 그림은 남는다', fold.was !== fold.now && fold.ic && fold.back === fold.was, JSON.stringify(fold));
  await A.page.evaluate(() => { const b = document.querySelector('[data-fold-all]'); if (b && b.textContent.indexOf('펴기') >= 0) b.click(); }); await A.page.waitForTimeout(700);
  await A.page.evaluate(() => { const b = document.querySelector('[data-fold-all]'); if (b && b.textContent.indexOf('접기') >= 0) b.click(); window.scrollTo(0, 0); }); await A.page.waitForTimeout(500);
  await A.page.screenshot({ path: OUT + '/v30-제목아이콘.png', clip: { x: 100, y: 240, width: 1080, height: 660 } });
  t('스크립트 오류 없음(1280)', A.errs.length === 0, A.errs.join(' | '));
  // 글씨 +30%: 그림도 같이 커진다
  await A.page.evaluate(() => { const up = document.querySelector('[data-fs-up]'); up.click(); up.click(); up.click(); }); await A.page.waitForTimeout(600);
  const big = await read(A.page), bv = big.secs.filter((s) => !s.hidden);
  t('글씨 +30%: 그림도 커지고(33~37px) 넘침 없음', bv.every((s) => s.w >= 33 && s.w <= 37) && big.over <= 0, bv[0].w + ' · over ' + big.over);
  await A.ctx.close();

  const M = await mk(390, 844), m = await read(M.page), mv = m.secs.filter((s) => !s.hidden);
  const mh = await M.page.evaluate(() => Array.from(document.querySelectorAll('.sec-h .h2')).filter((x) => x.scrollWidth > x.clientWidth + 1).length);
  t('휴대폰 390: 구역 그림 24px · 넘침 · 잘린 제목 없음', mv.every((s) => s.w === 24 && s.left) && m.over <= 0 && mh === 0, mv[0].w + ' · over ' + m.over + ' · clipped ' + mh);
  t('휴대폰 390: 장 그림이 보인다(장 설명만 숨김)', m.chaps.every((c) => c.vis && c.before), JSON.stringify(m.chaps.map((c) => c.vis)));
  await M.page.locator('.chap').first().screenshot({ path: OUT + '/ico-chap-390.png' });
  t('스크립트 오류 없음(390)', M.errs.length === 0, M.errs.join(' | '));
  await M.ctx.close();

  const D = await mk(1280, 900); await D.page.evaluate(() => document.querySelector('[data-theme-toggle]').click()); await D.page.waitForTimeout(500);
  const d = await read(D.page), dv = d.secs.filter((s) => !s.hidden);
  t('어두운 화면: 그림과 바탕 대비 3 이상', dv.every((s) => s.cr >= 3) && d.chaps.every((c) => c.cr >= 3), 'sec ' + dv[0].cr + ' · chap ' + d.chaps[0].cr);
  await D.ctx.close();

  const L = await mk(1280, 900); await L.page.emulateMedia({ media: 'print' }); await L.page.evaluate(() => window.dispatchEvent(new Event('beforeprint'))); await L.page.waitForTimeout(700);
  const p = await read(L.page), pv = p.secs.filter((s) => !s.hidden);
  t('보고서(인쇄 틀): 구역 · 장 그림이 찍힌다', pv.length >= 10 && pv.every((s) => s.w >= 20 && s.left) && p.chaps.every((c) => c.vis), pv.length + '곳 · ' + pv[0].w + 'px');
  await L.ctx.close();
  await browser.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
