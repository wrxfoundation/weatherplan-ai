// 46차 점검: 「모아 보기」가 자막 켠 채 잘리지 않음(여러 화면 크기) · 끝 장 「총평」(긍정 숫자로만 · 결론 · 맺는 말) — 캡처는 인자 폴더
const { chromium } = require('playwright'); const path = require('path'); const OUT = process.argv[2] || '';
let pass = 0, fail = 0; const t = (n, ok, x) => { if (ok) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + ' :: ' + JSON.stringify(x).slice(0, 400)); } };
const BAN = /가격|전망|오를|상승|수익|보장합니다|약속|목표가/;
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [nm, vp, mob] of [['1280x720', { width: 1280, height: 720 }, false], ['2000x1026', { width: 2000, height: 1026 }, false], ['1440x900', { width: 1440, height: 900 }, false], ['phone', { width: 390, height: 844 }, true]]) {
    const c = await b.newContext(Object.assign({ viewport: vp, deviceScaleFactor: OUT ? 2 : 1 }, mob ? { hasTouch: true, isMobile: true } : {})), p = await c.newPage();
    p.on('pageerror', (e) => errs.push(String(e.message).slice(0, 160)));
    await p.addInitScript(() => { try { localStorage.removeItem('wlbn-deck-clean'); } catch (e) {} });
    await p.goto('http://localhost:4200/#present', { waitUntil: 'networkidle' }); await p.waitForTimeout(1300);
    const keys = await p.evaluate(() => Array.from(document.querySelectorAll('[data-dk-dots] button')).map((x) => x.title));
    const go = async (i) => { await p.evaluate((k) => document.querySelectorAll('[data-dk-dots] button')[k].click(), i); await p.waitForTimeout(2700); };
    const li = keys.indexOf('모아 보기'), bi = keys.indexOf('총평');
    if (li >= 0) { await go(li); const v = await p.evaluate(() => { const st = document.querySelector('[data-dk-stage]'), sub = document.querySelector('[data-dk-sub]'); return { over: st.scrollHeight - st.clientHeight, sub: !sub.hidden, cls: (document.querySelector('.dk-list') || {}).className }; });
      t(nm + ': 모아 보기 — 자막을 켠 채 잘리지 않는다(무대 넘침 0)', v.sub && v.over <= 2, v);
      if (OUT && nm === '2000x1026') await p.screenshot({ path: path.join(OUT, '46차-모아보기-자막.png') }); }
    else t(nm + ': 모아 보기 장이 있다', false, keys);
    t(nm + ': 총평은 끝 장', bi === keys.length - 1 && bi > 0, keys);
    await go(bi);
    const r = await p.evaluate(() => { const w = document.querySelector('.dk-slide'), st = document.querySelector('[data-dk-stage]'); return { head: w.querySelector('.dk-h').getAttribute('aria-label'), ins: (w.querySelector('.dk-ins-t') || {}).textContent || '', n: w.querySelectorAll('.dk-stat').length, over: st.scrollHeight - st.clientHeight, foot: document.querySelector('[data-dk-foot]').textContent }; });
    t(nm + ': 총평 — 제목(세 마디) · 숫자 카드 2~3 · 결론 · 넘침 없음', /,/.test(r.head) && r.n >= 2 && r.n <= 3 && /^결론 — /.test(r.ins) && r.over <= 2, r);
    t(nm + ': 총평 — 가격 · 전망 · 약속 낱말 없음 · 맨 아랫줄 비보장 그대로', !BAN.test(r.head + r.ins) && /보상 지급량 · 가치 비보장/.test(r.foot), r);
    if (nm === '1280x720') {
      const lines = await p.evaluate(() => { const out = []; for (let k = 0; k < 20; k++) { const s = document.querySelector('[data-dk-sub]'); out.push(s.textContent); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })); } return Array.from(new Set(out)); });
      t('총평 대본: 정리 · 결론 · 맺는 말(비보장 · 감사합니다) · 한 줄 42자 이하 · 금지 낱말 없음', lines[0] === '마지막으로, 한 줄로 정리하겠습니다.' && lines.indexOf('결론은 분명합니다.') > 0 && lines.indexOf('보상의 지급량과 가치는 보장되지 않습니다.') > 0 && lines[lines.length - 1] === '감사합니다.' && lines.every((x) => x.length <= 42) && !lines.some((x) => BAN.test(x)), lines);
      console.log('   대본: ' + lines.join(' / '));
    }
    if (OUT && (nm === '2000x1026' || nm === 'phone')) await p.screenshot({ path: path.join(OUT, '46차-총평-' + nm + '.png') });
    await c.close();
  }
  t('스크립트 오류 없음', errs.length === 0, errs);
  console.log(fail ? 'FAILED ' + fail + ' / ' + (pass + fail) : 'ALL PASS ' + pass); await b.close();
})();
