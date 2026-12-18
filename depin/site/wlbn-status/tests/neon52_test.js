// 52차 점검: 네온 모드 — 단추 · 3D(WebGL) · 블록 이름표 · 읽음표 숫자가 화면과 같음 · HUD/멈춤/Esc · 다시 열기 · #neon · 기간 · 휴대폰 · 움직임 줄이기 · 상품판에는 없음
//   node neon52_test.js            (4200 내부판 정적 서버 · 4210 상품판 서버가 켜져 있어야 한다 — run_all 이 둘 다 켠다)
const { chromium } = require('playwright'); const fs = require('fs');
const S = (() => { const d = process.env.WLBN_TMP || require('path').join(require('os').tmpdir(), 'wlbn-tests'); require('fs').mkdirSync(d, { recursive: true }); return d; })();
const WATCH = process.argv[2] || '';
let pass = 0, fail = 0; const t = (n, ok, x) => { if (ok) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + ' :: ' + String(JSON.stringify(x)).slice(0, 400)); } };
const snap = JSON.parse(fs.readFileSync('/home/user/weatherplan-ai/depin/site/wlbn-status/public/snapshot.json', 'utf8')), K = snap.ranges.all.kpi, SM = snap.summary[0];
const flow = snap.ranges.all.flow, nSell = flow.sell.filter((x) => x.R + x.X + x.O > 0).length, nBuy = flow.buy.filter((x) => x.R + x.X + x.O > 0).length;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [];
  const page = async (vp, mob, extra) => { const c = await b.newContext(Object.assign({ viewport: vp }, mob ? { hasTouch: true, isMobile: true } : {}, extra || {})), p = await c.newPage(); p.on('pageerror', (e) => errs.push(String(e.message).slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text().slice(0, 200)); }); return { c, p }; };
  const st = (p) => p.evaluate(() => { const n = document.querySelector('.nx'); return n ? { open: true, gl: n.getAttribute('data-nx-gl'), labs: Array.from(document.querySelectorAll('.nx-lab')).map((x) => x.getAttribute('data-nx-lab')), read: Object.fromEntries(Array.from(document.querySelectorAll('[data-nx-read]')).map((x) => [x.getAttribute('data-nx-read'), x.querySelector('strong').firstChild.textContent])), big: Object.fromEntries(Array.from(document.querySelectorAll('[data-nx-big]')).map((x) => [x.getAttribute('data-nx-big'), x.querySelector('strong').textContent])), meta: (document.querySelector('.nx-meta') || {}).textContent || '', hudOff: n.classList.contains('hud-off'), pauseT: document.querySelector('[data-nx-pause]').title, canvas: !!document.querySelector('.nx canvas'), stream: document.querySelectorAll('.nx-logi div').length, foot: (document.querySelector('.nx-foot') || {}).textContent || '', over: document.documentElement.scrollWidth - innerWidth, lamp: !!document.querySelector('.nx .lamp, .nx [data-judge]') } : { open: false, focus: document.activeElement && document.activeElement.hasAttribute('data-neon'), cls: document.documentElement.classList.contains('neon-on') }; });

  // PC
  { const { c, p } = await page({ width: 1440, height: 900 }); await p.goto('http://localhost:4200/', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
    t('PC: 머리에 「네온 모드」 단추', await p.evaluate(() => { const x = document.querySelector('[data-neon]'); return !!x && !x.hidden && x.offsetWidth > 0; }), 0);
    await p.click('[data-neon]'); await p.waitForSelector('.nx', { timeout: 20000 }); await p.waitForTimeout(3500);
    const a = await st(p);
    t('PC: 3D 그림(WebGL)이 그려진다', a.open && a.gl === '1' && a.canvas, a);
    t('PC: 블록 이름표 = 판 쪽 ' + nSell + ' + 풀 + 산 쪽 ' + nBuy, a.labs.length >= nSell + nBuy + 2 && a.labs.indexOf('Wellbian bot') >= 0, a.labs);
    const dem = (K.buy_total / K.sell_total * 100).toFixed(1) + '%';
    t('PC: 읽음표 숫자가 화면 자료와 같다(가격 · 판 양 대비 산 양 · 유동성)', a.read.price === SM.price_rlusd.toFixed(4) && a.read.demand === dem && a.read.pool === SM.pool_liq.toLocaleString('en-US'), [a.read, dem]);
    t('PC: 큰 숫자 = 산 양 · 판 양 합계', a.big.buy === K.buy_total.toLocaleString('en-US') && a.big.sell === K.sell_total.toLocaleString('en-US'), a.big);
    const lit = await p.evaluate(() => { const c = document.querySelector('.nx-bars'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; return { n, w: c.width, cw: c.clientWidth }; });
    t('PC: 날마다 막대(ACTIVITY)가 실제로 그려진다', lit.n > 2000 && lit.w >= lit.cw, lit);
    t('PC: 데이터 흐름 줄 · 비보장 문장 · 판정 표시 없음 · 옆 넘침 없음', a.stream > 10 && /보장되지 않습니다/.test(a.foot) && !a.lamp && a.over <= 0, [a.stream, a.foot, a.lamp, a.over]);
    await p.keyboard.press('h'); await p.waitForTimeout(300); const h1 = await st(p); await p.keyboard.press('h'); await p.waitForTimeout(300); const h2 = await st(p);
    t('PC: H 로 HUD 숨기기 · 보이기', h1.hudOff && !h2.hudOff, [h1.hudOff, h2.hudOff]);
    await p.keyboard.press(' '); await p.waitForTimeout(200); const s1 = await st(p);
    t('PC: Space 로 움직임 멈추기(단추 설명이 「다시」로)', /다시/.test(s1.pauseT), s1.pauseT);
    await p.keyboard.press('Escape'); await p.waitForTimeout(500); const x = await st(p);
    t('PC: Esc 로 닫힌다(그림 · 3D 비움 · 초점은 단추로)', !x.open && x.focus && !x.cls, x);
    await p.click('[data-neon]'); await p.waitForSelector('.nx', { timeout: 20000 }); await p.waitForTimeout(1500); const r2 = await st(p);
    t('PC: 다시 열어도 그려진다', r2.open && r2.gl === '1', r2.gl);
    await p.click('[data-nx-close]'); await p.waitForTimeout(400);
    await p.click('[data-range="d7"]'); await p.waitForTimeout(600); await p.click('[data-neon]'); await p.waitForSelector('.nx', { timeout: 20000 }); await p.waitForTimeout(1200); const d7 = await st(p);
    t('PC: 고른 기간(최근 7일)을 따른다', /최근 7일/.test(d7.meta) && d7.big.buy !== a.big.buy, [d7.meta, d7.big.buy]);
    await c.close(); }
  // #neon 으로 바로
  { const { c, p } = await page({ width: 1280, height: 800 }); await p.goto('http://localhost:4200/#neon', { waitUntil: 'networkidle' }); await p.waitForTimeout(3500); const a = await st(p);
    t('주소 끝 #neon 으로 열면 바로 네온 모드', a.open && a.gl === '1', a.open); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    t('닫으면 주소에서 #neon 이 빠진다', await p.evaluate(() => location.hash === ''), 0); await c.close(); }
  // 휴대폰
  { const { c, p } = await page({ width: 390, height: 844 }, true); await p.goto('http://localhost:4200/', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
    await p.click('[data-neon]'); await p.waitForSelector('.nx', { timeout: 20000 }); await p.waitForTimeout(3000); const a = await st(p);
    const lay = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); return { stageH: Math.round(r('.nx-stage').height), readTop: Math.round(r('.nx-read').top), w: Math.round(r('.nx-read').width), zone: getComputedStyle(document.querySelector('.nx-flowlg')).display === 'none' ? 'x' : 'none', pt: document.querySelector('.nx').classList.contains('pt') }; });
    t('휴대폰: 3D 위 · 패널은 아래로 쌓임 · 옆 넘침 없음 · 세로 배치(흐름 위 → 아래)', a.gl === '1' && lay.readTop >= lay.stageH - 2 && lay.w <= 390 && a.over <= 0 && lay.pt && lay.zone === 'none', [lay, a.over]);
    await p.click('[data-nx-close]'); await p.waitForTimeout(400); t('휴대폰: 닫기 단추', !(await st(p)).open, 0); await c.close(); }
  // 움직임 줄이기
  { const { c, p } = await page({ width: 1280, height: 800 }, false, { reducedMotion: 'reduce' }); await p.goto('http://localhost:4200/', { waitUntil: 'networkidle' }); await p.waitForTimeout(1000);
    await p.click('[data-neon]'); await p.waitForSelector('.nx', { timeout: 20000 }); await p.waitForTimeout(1500); const a = await st(p);
    t('움직임 줄이기: 멈춘 채 열린다(단추가 「켜기」)', a.gl === '1' && /켜기/.test(a.pauseT), a.pauseT); await c.close(); }
  // 상품판
  if (WATCH) { const { c, p } = await page({ width: 1280, height: 800 }); await p.goto(WATCH + '#neon', { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
    const w = await p.evaluate(() => ({ btn: (() => { const x = document.querySelector('[data-neon]'); return !!x && !x.hidden && x.offsetWidth > 0; })(), nx: !!document.querySelector('.nx') }));
    const f = await p.evaluate(() => fetch('neon/neon.js').then((r) => r.status).catch(() => 0));
    t('상품판: 네온 단추 없음 · #neon 으로도 안 열림 · neon.js 파일 없음', !w.btn && !w.nx && f === 404, [w, f]); await c.close(); }
  t('스크립트 오류 없음', errs.length === 0, errs);
  console.log(fail ? 'FAILED ' + fail + ' / ' + (pass + fail) : 'ALL PASS ' + pass); await b.close();
})();
