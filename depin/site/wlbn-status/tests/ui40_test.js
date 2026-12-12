// wlbn-status 40차 — 아이콘 통일(얇은 선 SVG) · 맨 위로 단추 · 휴대폰 화면
//   node with_server.js "node ui40_test.js internal"      (내부판 4200)
//   node with_watch.js  "node ui40_test.js watch"         (상품판 4210)
const { chromium } = require('playwright');
const fs = require('fs');
const MODE = process.argv[2] || 'internal', BASE = MODE === 'watch' ? 'http://localhost:4210/' : 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + '[' + MODE + '] ' + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 340) : '')); };
(async () => {
  const b = await chromium.launch(), errs = [];
  const open = async (vp, mobile) => { const c = await b.newContext(Object.assign({ viewport: vp }, mobile ? { hasTouch: true, isMobile: true } : {})); const p = await c.newPage(); p.on('pageerror', (e) => errs.push(String(e.message).slice(0, 160))); await p.goto(BASE, { waitUntil: 'networkidle' }); await p.waitForTimeout(800); return { c, p }; };
  // ── 글에 박힌 아이콘 글자가 없다(파일 자체)
  const html = fs.readFileSync(MODE === 'watch' ? process.env.WATCH_DIR + '/public/index.html' : '/home/user/weatherplan-ai/depin/site/wlbn-status/public/index.html', 'utf8');
  const css = html.split('<style>')[1].split('</style>')[0];
  t('글자 꼴 아이콘이 없다: 자물쇠 이모지 · 이모지 글꼴 지정 · 「보고서 ▾」 · 「‹ 이전 / 다음 ›」 · 정렬 ▲▼ · 비교표 ●', !/1F512/.test(html) && !/Apple Color Emoji/.test(html) && !/보고서 ▾/.test(html) && !/‹ 이전|다음 ›/.test(html) && !/content: "[▲▼✓●]"/.test(css) && !/content: "\\2713"/.test(css) && !/'●'/.test(html) && !/작은 것부터 ▲/.test(html), '');
  { const { c, p } = await open({ width: 1280, height: 900 });
    const m = await p.evaluate(() => {
      const st = (e, pe) => getComputedStyle(e, pe || null), q = (s) => document.querySelector(s), mask = (s2) => (s2.maskImage && s2.maskImage !== 'none' ? s2.maskImage : s2.webkitMaskImage) || '';
      const strokes = Array.from(new Set(Array.from(document.querySelectorAll('.h-ico svg, .nav-i, .btn.ico svg, .wf-open svg')).map((e) => st(e).strokeWidth))), n = document.querySelectorAll('.h-ico svg, .nav-i, .btn.ico svg, .wf-open svg').length;
      const rpt = q('[data-rpt] > summary'), ic = rpt.querySelector('.ic'), tt = q('[data-totop]'), ts = st(tt), tr = tt.getBoundingClientRect();
      return { strokes, n, chev: st(q('.fold .chev')).strokeWidth, rpt: rpt.textContent.trim(), rptIc: !!ic && /svg\+xml/.test(mask(st(ic))) && ic.getBoundingClientRect().width > 8, grip: !!q('.bord-tools svg.grip-i') || !q('.bord-tools'), dk: [q('[data-dk-prev]').textContent.trim(), !!q('[data-dk-prev] .ic-left'), q('[data-dk-next]').textContent.trim(), !!q('[data-dk-next] .ic-right')],
        top: { on: tt.classList.contains('on'), op: ts.opacity, pe: ts.pointerEvents, pos: ts.position, right: Math.round(window.innerWidth - tr.right), bottom: Math.round(window.innerHeight - tr.bottom), w: Math.round(tr.width), bg: ts.backgroundColor, blur: ts.backdropFilter || ts.webkitBackdropFilter || '', label: tt.getAttribute('aria-label'), ic: /svg\+xml/.test(mask(st(tt.querySelector('.ic')))) } }; });
    t('선 아이콘의 굵기는 하나(1.25) — 구역 · 메뉴 · 단추 · 찾기 아이콘 ' + m.n + '개, 접기 화살표는 1.4', m.strokes.length === 1 && m.strokes[0] === '1.25px' && m.n >= 20 && m.chev === '1.4px', [m.strokes, m.n, m.chev]);
    t('「보고서」 단추의 화살표 · 발표 화면의 이전/다음 · 카드 손잡이 설명은 SVG 아이콘이다(글자는 낱말만)', m.rpt === '보고서' && m.rptIc && m.grip && m.dk[0] === '이전' && m.dk[1] && m.dk[2] === '다음' && m.dk[3], [m.rpt, m.dk]);
    t('맨 위로 단추: 맨 위에서는 보이지 않고 눌리지 않는다 · 오른쪽 아래에 붙어 있다 · 얇은 화살표 · 이름 「맨 위로」', !m.top.on && m.top.op === '0' && m.top.pe === 'none' && m.top.pos === 'fixed' && m.top.right === 18 && m.top.w === 44 && m.top.label === '맨 위로' && m.top.ic, m.top);
    await p.evaluate(() => window.scrollTo(0, 1500)); await p.waitForTimeout(500);
    const t2 = await p.evaluate(() => { const e = document.querySelector('[data-totop]'), s2 = getComputedStyle(e), m2 = /([\d.]+)\)$/.exec(s2.backgroundColor.replace(/\s/g, '')) || /\/([\d.]+)\)/.exec(s2.backgroundColor.replace(/\s/g, '')); const r2 = e.getBoundingClientRect(); return { on: e.classList.contains('on'), right: Math.round(window.innerWidth - r2.right), bottom: Math.round(window.innerHeight - r2.bottom), op: s2.opacity, pe: s2.pointerEvents, bg: s2.backgroundColor, alpha: m2 ? Number(m2[1]) : 1, blur: s2.backdropFilter || s2.webkitBackdropFilter || '' }; });
    t('내려가면 오른쪽 아래 18px 자리에 나타난다 · 바탕은 반투명(뒤가 비치고 흐려진다)', t2.on && t2.right === 18 && t2.bottom === 18 && t2.op === '1' && t2.pe === 'auto' && t2.alpha > 0.3 && t2.alpha < 0.8 && /blur\(/.test(t2.blur), t2);
    await p.evaluate(() => document.querySelector('[data-totop]').click()); await p.waitForFunction(() => window.scrollY === 0, null, { timeout: 4000 }).catch(() => {}); await p.waitForTimeout(300);
    const t3 = await p.evaluate(() => [window.scrollY, document.querySelector('[data-totop]').classList.contains('on')]);
    t('누르면 맨 위로 가고 단추는 다시 숨는다', t3[0] === 0 && t3[1] === false, t3);
    // 정렬 표시(표 머리글)
    await p.evaluate(() => { const s = document.getElementById('wtable'); if (s && !s.hidden && s.classList.contains('shut')) s.querySelector('.sec-h').click(); }); await p.waitForTimeout(500);
    const so = await p.evaluate(() => { const th = document.querySelector('th[aria-sort] button:not(.q)'); if (!th) return null; const s2 = getComputedStyle(th, '::after'); return { content: s2.content, mask: /svg\+xml/.test((s2.maskImage && s2.maskImage !== 'none' ? s2.maskImage : s2.webkitMaskImage) || ''), w: parseFloat(s2.width) }; });
    t('표 머리글의 정렬 표시도 선 아이콘이다(잠긴 요금제면 표가 없어 건너뛴다)', so === null ? MODE === 'watch' : so.content === '""' && so.mask && so.w > 6, so);
    if (MODE === 'watch') {
      const lk = await p.evaluate(() => { const g = (sel, pe) => { const e = document.querySelector(sel); if (!e) return null; const s2 = getComputedStyle(e, pe); return [s2.content, /svg\+xml/.test((s2.maskImage && s2.maskImage !== 'none' ? s2.maskImage : s2.webkitMaskImage) || ''), Math.round(parseFloat(s2.width))]; }; return { nav: g('.nav a.locked', '::after'), need: g('.ed-need', '::before'), card: g('.lock-card', '::before') }; });
      t('자물쇠 셋(메뉴 · 구역 머리 · 안내 카드)은 이모지가 아니라 선 아이콘이다', [lk.nav, lk.need, lk.card].every((x) => x && x[0] === '""' && x[1] && x[2] >= 9), lk);
      await p.evaluate(() => document.querySelector('[data-ed-open]').click()); await p.waitForTimeout(400);
      const dg = await p.evaluate(() => { const g = (sel, pe) => { const e = document.querySelector(sel); if (!e) return null; const s2 = getComputedStyle(e, pe); return [s2.content, ((s2.maskImage && s2.maskImage !== 'none' ? s2.maskImage : s2.webkitMaskImage) || '').replace(/^.*?%3E/, '').slice(0, 26)]; }; return { feat: g('.ed-feat li:not(.inh)', '::before'), inh: g('.ed-feat li.inh', '::before'), sum: g('.ed-cmp > summary', '::before'), pol: g('.ed-policy > summary', '::before'), cells: [document.querySelectorAll('.ed-ct td.y .ic-check').length, document.querySelectorAll('.ed-ct td.n .ic-dash').length, Array.from(document.querySelectorAll('.ed-ct tbody td')).filter((x) => /[●–✓]/.test(x.textContent)).length], marker: getComputedStyle(document.querySelector('.ed-cmp > summary')).listStyleType }; });
      t('요금제 창: 항목 체크 · 「아래 요금제의 모든 것」 더하기 · 접는 화살표가 선 아이콘이고, 비교표 칸은 체크 30 · 줄 30(글자 없음)', dg.feat[0] === '""' && /path/.test(dg.feat[1]) && dg.inh[0] === '""' && dg.feat[1] !== dg.inh[1] && dg.sum[0] === '""' && dg.pol[0] === '""' && dg.cells[0] === 30 && dg.cells[1] === 30 && dg.cells[2] === 0 && dg.marker === 'none', dg);
    }
    await c.close(); }
  // ── 휴대폰(390 × 844)
  { const { c, p } = await open({ width: 390, height: 844 }, true);
    const h = await p.evaluate(() => { const r = document.querySelector('.head-r'), rr = r.getBoundingClientRect(), kids = Array.from(r.querySelectorAll('.btn, .fsz, .menu')).filter((e) => e.offsetParent !== null), tops = Array.from(new Set(kids.map((e) => Math.round(e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2)))), lab = document.querySelector('[data-theme-label]'), lr = lab.getBoundingClientRect();
      return { h: Math.round(rr.height), rows: tops.length, n: kids.length, scroll: r.scrollWidth > r.clientWidth, pageOver: document.documentElement.scrollWidth - window.innerWidth, label: [Math.round(lr.width), lab.textContent], first: Math.round(document.querySelector('main .sec:not([hidden])').getBoundingClientRect().top + window.scrollY), wb: getComputedStyle(document.querySelector('main')).wordBreak, bar: Math.round(document.querySelector('.bar').getBoundingClientRect().height) }; });
    t('휴대폰 머리: 단추가 한 줄(옆으로 민다) · 화면은 옆으로 넘치지 않는다 · 어둡게/움직임 단추는 아이콘만 보이고 이름은 남아 있다', h.rows === 1 && h.h <= 60 && h.n >= 6 && h.scroll && h.pageOver <= 0 && h.label[0] <= 2 && h.label[1].length > 0, h);
    t('휴대폰: 첫 구역이 ' + (MODE === 'watch' ? '520' : '430') + 'px 안에서 시작한다(전에는 533px) · 낱말 가운데서 줄이 끊기지 않는다 · 붙어 다니는 줄은 140px 안', h.first <= (MODE === 'watch' ? 520 : 430) && h.wb === 'keep-all' && h.bar <= 140, [h.first, h.wb, h.bar]);
    await p.evaluate(() => { const r = document.querySelector('.head-r'); r.scrollLeft = r.scrollWidth; }); await p.waitForTimeout(200);
    const rp = await p.evaluate(() => { const s = document.querySelector('[data-rpt] > summary'), r = s.getBoundingClientRect(); s.click(); const pop = document.querySelector('.menu-pop'), pr = pop.getBoundingClientRect(), vis = document.elementFromPoint(pr.left + pr.width / 2, pr.top + 20); const o = { sumIn: r.right <= window.innerWidth + 1 && r.left >= 0, popIn: pr.left >= 0 && pr.right <= window.innerWidth + 1 && pr.height > 60, seen: !!vis && !!vis.closest('.menu-pop') }; s.click(); return o; });
    t('휴대폰: 줄 끝의 「보고서」를 눌러도 메뉴가 잘리지 않고 화면 안에 뜬다', rp.sumIn && rp.popIn && rp.seen, rp);
    await p.evaluate(() => window.scrollTo(0, 1600)); await p.waitForTimeout(500);
    const tb = await p.evaluate(() => { const e = document.querySelector('[data-totop]'), r = e.getBoundingClientRect(); return { on: e.classList.contains('on'), right: Math.round(window.innerWidth - r.right), bottom: Math.round(window.innerHeight - r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; });
    t('휴대폰: 맨 위로 단추가 오른쪽 아래(12px)에 44px 로 뜬다', tb.on && tb.right === 12 && tb.bottom === 12 && tb.w === 44 && tb.h === 44, tb);
    await p.evaluate(() => document.querySelector('[data-totop]').click()); await p.waitForFunction(() => window.scrollY === 0, null, { timeout: 4000 }).catch(() => {});
    if (MODE === 'watch') {
      const nv = await p.evaluate(() => { const links = Array.from(document.querySelectorAll('.nav-g.on a')).filter((a) => !a.hidden && a.offsetParent !== null), tops = Array.from(new Set(links.map((a) => Math.round(a.getBoundingClientRect().top)))), eb = document.querySelector('[data-ed]').getBoundingClientRect(), ob = document.querySelector('[data-ed-open]').getBoundingClientRect(), ch = document.querySelector('[data-ed-plan]').getBoundingClientRect(); return { links: links.length, rows: tops.length, locked: links.filter((a) => a.classList.contains('locked')).length, sameRow: Math.abs((ob.top + ob.height / 2) - (ch.top + ch.height / 2)) < 8, edH: Math.round(eb.height) }; });
      t('휴대폰 상품판: 자물쇠가 붙어도 구역 이름 줄이 한 줄 · 요금제 칩과 「요금제 · 이용권」 단추가 한 줄', nv.links === 6 && nv.locked === 5 && nv.rows === 1 && nv.sameRow && nv.edH <= 112, nv);      // 42차: 요금제 줄에 서비스 소개 한 문장이 들어가 설명이 한 줄 늘었다
      await p.evaluate(() => document.querySelector('[data-ed-open]').click()); await p.waitForTimeout(500);
      const d = await p.evaluate(() => { const g = document.getElementById('ed-dlg'), r = g.getBoundingClientRect(), hd = g.querySelector('.ed-in > .tools.between'); g.scrollTop = 600; const hr = hd.getBoundingClientRect(), cl = g.querySelector('[data-ed-close]').getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), bottom: Math.round(window.innerHeight - r.bottom), h: Math.round(r.height), over: g.scrollWidth - g.clientWidth, headTop: Math.round(hr.top - r.top), closeSeen: cl.top >= r.top && cl.bottom <= r.bottom, buyH: Math.round(g.querySelector('[data-ep-buy]').getBoundingClientRect().height) }; });
      t('휴대폰 요금제 창: 화면 아래에 붙어 가로를 다 쓰는 판 · 내려도 「닫기」가 붙어 다닌다 · 결제 단추 높이 40px 이상', d.left === 0 && d.right === 390 && d.bottom === 0 && d.h <= 844 * 0.95 && d.over <= 1 && d.headTop <= 2 && d.closeSeen && d.buyH >= 40, d);
    }
    await c.close(); }
  t('스크립트 오류 없음', errs.length === 0, errs.slice(0, 3));
  await b.close();
  console.log('\n' + (fail ? 'FAILED' : 'ALL PASS') + ' — ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
