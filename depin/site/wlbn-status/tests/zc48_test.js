// 48차 점검: 그림 리포트(ztd 형식 카드 일곱) — 그려짐 · 요점 줄 · 넘침 · 글자 겹침 · 어두운 화면 강조 칸 글자 · 휴대폰 두 단 생키 · 기간 바꿔도 오류 없음
const { chromium } = require('playwright');
let pass = 0, fail = 0; const t = (n, ok, x) => { if (ok) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + ' :: ' + JSON.stringify(x).slice(0, 400)); } };
const KEYS = ['sankey', 'waffle', 'donut', 'pareto', 'cal', 'dumbbell', 'tree'];
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [nm, vp, mob, dark] of [['desk', { width: 1440, height: 900 }, false, false], ['dark', { width: 1280, height: 800 }, false, true], ['phone', { width: 390, height: 844 }, true, false], ['phone-dark', { width: 360, height: 780 }, true, true]]) {
    const c = await b.newContext(Object.assign({ viewport: vp, colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce' }, mob ? { hasTouch: true, isMobile: true } : {})), p = await c.newPage();
    p.on('pageerror', (e) => errs.push(nm + ': ' + String(e.message).slice(0, 160)));
    await p.goto('http://localhost:4200/', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
    const info = () => p.evaluate(() => {
      const g = document.getElementById('zc-grid'), cards = Array.from(g.querySelectorAll('.zc'));
      const ov = (a, b) => !(a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1);
      return {
        keys: cards.map((a) => a.getAttribute('data-zc')),
        tk: cards.map((a) => (a.querySelector('.zc-tk') || {}).textContent || ''),
        svg: cards.map((a) => !!a.querySelector('.zc-plot svg')),
        wide: cards.map((a) => { const r = a.getBoundingClientRect(), bad = []; a.querySelectorAll('.zc-plot svg text, .zc-lg span, .zc-h *').forEach((e) => { const q = e.getBoundingClientRect(); if (q.width && (q.left < r.left - 1 || q.right > r.right + 1)) bad.push(e.textContent.slice(0, 20)); }); return bad; }),
        hit: cards.map((a) => { const ts = Array.from(a.querySelectorAll('.zc-plot svg text')).filter((e) => e.textContent.trim() && getComputedStyle(e).display !== 'none').map((e) => ({ s: e.textContent.slice(0, 16), r: e.getBoundingClientRect() })), bad = []; for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) if (ov(ts[i].r, ts[j].r)) bad.push(ts[i].s + '×' + ts[j].s); return bad; }),
        page: document.documentElement.scrollWidth - window.innerWidth,
        cols: (() => { const s = g.querySelector('[data-zc="sankey"] svg'); if (!s) return 0; const xs = new Set(); s.querySelectorAll('rect').forEach((r) => { if (+r.getAttribute('width') <= 12) xs.add(Math.round(+r.getAttribute('x'))); }); return xs.size; })(),
        treeOn: (() => { const s = g.querySelector('[data-zc="tree"] svg'); if (!s) return null; const t = s.querySelector('text.z-in'); return t ? getComputedStyle(t).fill : null; })()
      };
    });
    const a = await info();
    t(nm + ': 카드 일곱이 모두 그려진다(그림 · 요점 한 줄)', KEYS.every((k) => a.keys.indexOf(k) >= 0) && a.svg.every(Boolean) && a.tk.every((x) => x.length > 6 && x.length < 60), a);
    t(nm + ': 카드 밖으로 나간 글자 없음 · 화면 옆 넘침 없음', a.wide.every((x) => !x.length) && a.page <= 0, [a.wide, a.page]);
    t(nm + ': 그림 안 글자끼리 겹치지 않는다', a.hit.every((x) => !x.length), a.hit);
    t(nm + ': 생키 단 수(넓으면 셋 · 좁으면 둘)', a.cols === (mob ? 2 : 3), a.cols);
    const pc = await p.evaluate(() => { const s = document.querySelector('#zc-grid [data-zc="sankey"] svg'); return Array.from(s.querySelectorAll('text.z-lab')).map((t) => t.textContent); });
    const sums = pc.map((x) => parseFloat((/· ([\d.]+)%$/.exec(x) || [])[1]));
    t(nm + ': 생키 — 모든 칸에 숫자 옆 비중(%)', pc.length >= 6 && sums.every((v) => v >= 0 && v <= 100), pc);
    if (dark) t(nm + ': 어두운 화면 — 트리맵 강조 칸 글자는 강조색 위 글자색', /rgb\(12, 10, 34\)/.test(a.treeOn || ''), a.treeOn);
    t(nm + ': 판정 표시(좋음 · 나쁨 등불)를 붙이지 않는다', await p.evaluate(() => !document.querySelector('#zc-grid .lamp, #zc-grid [data-judge]')), 0);
    if (nm === 'desk') {
      for (const r of ['d30', 'd7', 'all']) { await p.click('[data-range="' + r + '"]'); await p.waitForTimeout(700); }
      const z = await info(); t(nm + ': 기간을 바꿔도 다시 그려지고 오류 없음', z.svg.every(Boolean) && z.keys.length >= 7, z.keys);
      await p.hover('#zc-grid [data-zc="pareto"] rect.z-mark'); await p.waitForTimeout(300);
      t(nm + ': 표시에 올리면 설명 풍선', await p.evaluate(() => { const tp = document.querySelector('#zc-grid [data-zc="pareto"] .tip'); return !!tp && !tp.hidden && /1번째|번째/.test(tp.textContent + '') || (!!tp && !tp.hidden && tp.textContent.length > 4); }), 0);
    }
    await c.close();
  }
  t('스크립트 오류 없음', errs.length === 0, errs);
  console.log(fail ? 'FAILED ' + fail + ' / ' + (pass + fail) : 'ALL PASS ' + pass); await b.close();
})();
