// 46차 점검: 발표 화면 위 막대 숨기기
const { chromium } = require('playwright'); const path = require('path'); const OUT = process.argv[2] || '';
let pass = 0, fail = 0; const t = (n, ok, x) => { if (ok) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + ' :: ' + JSON.stringify(x).slice(0, 300)); } };
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [nm, vp, mob] of [['desk', { width: 1280, height: 720 }, false], ['phone', { width: 390, height: 844 }, true]]) {
    const c = await b.newContext(Object.assign({ viewport: vp, deviceScaleFactor: OUT ? 2 : 1 }, mob ? { hasTouch: true, isMobile: true } : {})), p = await c.newPage();
    p.on('pageerror', (e) => errs.push(String(e.message).slice(0, 160)));
    await p.goto('http://localhost:4200/#present', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
    const st = () => p.evaluate(() => { const d = document.getElementById('deck'), top = d.querySelector('.dk-top').getBoundingClientRect(), stg = d.querySelector('[data-dk-stage]').getBoundingClientRect(), sh = d.querySelector('[data-dk-show]'), hb = d.querySelector('[data-dk-hide]'); return { open: !d.hidden, clean: d.classList.contains('dk-clean'), topH: Math.round(top.height), stageTop: Math.round(stg.top), stageH: Math.round(stg.height), show: getComputedStyle(sh).display !== 'none', hideVis: hb.getBoundingClientRect().width > 0 && getComputedStyle(d.querySelector('.dk-top')).visibility !== 'hidden', over: (() => { const st = d.querySelector('[data-dk-stage]'); return Math.max(0, st.scrollHeight - st.clientHeight); })(),      // 장 무대의 넘침(덱 전체의 scrollHeight 는 숨긴 장식 층 때문에 처음부터 크다)
 saved: localStorage.getItem('wlbn-deck-clean') }; });
    const a = await st();
    t(nm + ': 발표 화면이 열리고 위 막대 · 숨기기 단추가 보인다 · 다시 보이기 단추는 없다', a.open && !a.clean && a.topH > 20 && a.hideVis && !a.show, a);
    if (OUT && nm === 'desk') await p.screenshot({ path: path.join(OUT, '46차-막대보임.png'), clip: { x: 0, y: 0, width: 1280, height: 120 } });
    await p.click('[data-dk-hide]'); await p.waitForTimeout(500);
    const h = await st();
    t(nm + ': 숨기면 막대가 사라지고 장이 위로 넓어진다 · 오른쪽 위 단추 하나 · 넘침 없음 · 기억', h.clean && h.topH === 0 && !h.hideVis && h.show && h.stageH > a.stageH && h.over === 0 && h.saved === '1', [a.stageH, h]);
    if (OUT) await p.screenshot({ path: path.join(OUT, '46차-막대숨김-' + nm + '.png') });
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
    const r = await st();
    t(nm + ': 다시 열어도 숨긴 채(이 기기에 기억)', r.open && r.clean && r.show, r);
    await p.click('[data-dk-show]'); await p.waitForTimeout(400);
    const v = await st();
    t(nm + ': 오른쪽 위 단추로 다시 보인다', !v.clean && v.topH > 20 && !v.show && v.saved === '0', v);
    if (!mob) { await p.keyboard.press('h'); await p.waitForTimeout(300); const k1 = await st(); await p.keyboard.press('H'); await p.waitForTimeout(300); const k2 = await st(); t(nm + ': H 키로 숨기기 · 보이기', k1.clean && !k2.clean, [k1.clean, k2.clean]); }
    await c.close();
  }
  t('스크립트 오류 없음', errs.length === 0, errs);
  console.log(fail ? 'FAILED ' + fail + ' / ' + (pass + fail) : 'ALL PASS ' + pass); await b.close();
})();
