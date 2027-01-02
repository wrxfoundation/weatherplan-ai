// 56차 점검: 「계정으로 본 고리」 그림 · 「숫자로 보기」 표 — 글씨 키움 · 보고서 인쇄 · 휴대폰
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const core = require(R + 'lib/core'); const S = require(R + 'lib/snapshot-state.json');
const { chromium } = require('playwright');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) pass += 1; else fail += 1; console.log((cond ? 'ok   ' : 'FAIL ') + name + (extra !== undefined ? ' — ' + JSON.stringify(extra) : '')); };
(async () => {
  const b = await chromium.launch();
  const mk = async (w, h) => { const cx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500 }), p = await cx.newPage(), errs = [];
    p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.route('**/api/data*', (r) => { const d = core.buildDatasets(JSON.parse(JSON.stringify(S)), {}); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(Object.assign({ ok: true, generated_at: new Date().toISOString() }, d)) }); });
    await p.goto('http://localhost:4200/', { waitUntil: 'load' }); await p.waitForFunction(() => document.querySelector('#chart-route svg')); await p.waitForTimeout(800); return { p, errs }; };
  const fit = (p) => p.evaluate(() => { const s = document.querySelector('#chart-route svg'), w = s.parentNode.getBoundingClientRect(), r = s.getBoundingClientRect(); return { box: Math.round(w.width), svg: Math.round(r.width), over: Math.round(r.right - w.right) }; });
  // PC: 글씨 기본 ~ +30% 모두 칸 폭에 맞는다
  let { p, errs } = await mk(1280, 900);
  for (let i = 0; i <= 3; i++) { if (i) { await p.locator('[data-fs-up]').click(); await p.waitForTimeout(350); } const f = await fit(p); ok('PC 글씨 +' + (i * 10) + '%: 고리 그림이 칸을 넘지 않는다 · 칸 폭 그대로', f.over <= 1 && Math.abs(f.svg - f.box) <= 1, f); }
  for (let i = 0; i < 3; i++) { await p.locator('[data-fs-down]').click(); await p.waitForTimeout(120); }
  // 보고서(펴 둔 구역): 그림이 A4 칸에 맞고 「숫자로 보기」가 펴진다 → 끝나면 다시 접힌다
  await p.evaluate(() => { window.print = () => {}; });
  const wasOpen = await p.evaluate(() => document.querySelector('.rt-num').open);
  await p.locator('[data-rpt] summary').click(); await p.locator('[data-rpt-print="open"]').click(); await p.waitForTimeout(600);
  const f2 = await fit(p), st = await p.evaluate(() => ({ open: document.querySelector('.rt-num').open, rows: document.querySelectorAll('#rt-rows tr').length, pg: Math.round(document.querySelector('main.page').getBoundingClientRect().width) }));
  ok('보고서: 고리 그림이 A4 칸에 맞는다', f2.over <= 1 && f2.svg <= st.pg, [f2, st.pg]);
  ok('보고서: 「숫자로 보기」 표를 펴서 같이 찍는다', !wasOpen && st.open && st.rows >= 8, st);
  await p.evaluate(() => window.dispatchEvent(new Event('afterprint'))); await p.waitForTimeout(500);
  ok('인쇄가 끝나면 「숫자로 보기」는 다시 접힌다', !(await p.evaluate(() => document.querySelector('.rt-num').open || document.documentElement.classList.contains('rpt'))));
  ok('오류 0(PC)', errs.length === 0, errs.slice(0, 2)); await p.close();
  // 휴대폰: 그림은 옆으로 밀고, 표는 줄마다 카드
  ({ p, errs } = await mk(390, 844));
  await p.evaluate(() => { document.querySelector('.rt-num').open = true; }); await p.waitForTimeout(200);
  const m = await p.evaluate(() => { const t = document.querySelector('.rt-tbl'), tr = t.querySelector('tbody tr'), tt = tr.querySelector('td.tt'), n = tr.querySelector('td.n'), w = document.querySelector('.rt-wrap');
    return { tcard: t.classList.contains('tcard'), grid: getComputedStyle(tr).display, title: tt ? tt.textContent : null, first: tt ? Math.round(tt.getBoundingClientRect().top) <= Math.min(...[...tr.children].map((d) => Math.round(d.getBoundingClientRect().top))) : false, label: getComputedStyle(n, '::before').content, nAlign: getComputedStyle(n).textAlign, out: [...t.querySelectorAll('td')].filter((d) => d.getBoundingClientRect().right > innerWidth + 1).length, wrap: w.scrollWidth > w.clientWidth, sw: document.documentElement.scrollWidth }; });
  ok('휴대폰: 「숫자로 보기」가 줄마다 카드로 쌓인다 · 제목은 「무엇」 · 칸 이름이 칸 위에', m.tcard && m.grid === 'grid' && m.first && /얼마/.test(m.label) && m.nAlign === 'left' && m.out === 0, m);
  ok('휴대폰: 그림은 그림 칸 안에서만 옆으로 밀린다(페이지는 넘치지 않음)', m.wrap && m.sw <= 391, [m.wrap, m.sw]);
  ok('오류 0(휴대폰)', errs.length === 0, errs.slice(0, 2));
  await b.close(); console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
