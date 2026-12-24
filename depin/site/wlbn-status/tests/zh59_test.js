// 59차 점검: 그림 리포트 호라이즌 카드 — 그려짐 · 줄 최고값 = 자료 · 넘침 · 판정 없음 · 기간 · 휴대폰 · 어두운 화면
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const core = require(R + 'lib/core'); const S = require(R + 'lib/snapshot-state.json');
const { chromium } = require('playwright');
let pass = 0, fail = 0;
const t = (name, cond, extra) => { if (cond) pass += 1; else fail += 1; console.log((cond ? 'ok   ' : 'FAIL ') + name + (extra !== undefined ? ' — ' + JSON.stringify(extra).slice(0, 300) : '')); };
const KEYS = ['horizon'];
const S0 = core.buildDatasets(JSON.parse(JSON.stringify(S)), {}); const D = core.buildDatasets(JSON.parse(JSON.stringify(S)), {}), A = D.ranges.all, K = A.kpi;
const pc = (v) => (v * 100).toFixed(1) + '%';
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [w, h, sch, nm] of [[1280, 900, 'light', 'PC'], [1280, 900, 'dark', '어두운'], [390, 844, 'light', '휴대폰']]) {
    const cx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: sch, hasTouch: w < 500 }), p = await cx.newPage();
    p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.route('**/api/data*', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(Object.assign({ ok: true, generated_at: new Date().toISOString() }, core.buildDatasets(JSON.parse(JSON.stringify(S)), {}))) }));
    await p.goto('http://localhost:4200/', { waitUntil: 'load' }); await p.waitForFunction(() => document.querySelectorAll('#zc-grid .zc').length > 6); await p.waitForTimeout(1000);
    const info = () => p.evaluate((keys) => keys.map((k) => { const a = document.querySelector('#zc-grid [data-zc="' + k + '"]'); if (!a) return { k, ok: false }; const r = a.getBoundingClientRect(), s = a.querySelector('svg'); let out = 0, over = 0; const boxes = [];
      if (s) s.querySelectorAll('text').forEach((x) => { const q = x.getBoundingClientRect(); if (!q.width) return; if (q.left < r.left - 1 || q.right > r.right + 1) out++; boxes.push(q); });
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const A = boxes[i], B = boxes[j], ix = Math.min(A.right, B.right) - Math.max(A.left, B.left), iy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top); if (ix > 2 && iy > 4) over++; }
      return { k, ok: !!s, tk: a.querySelector('.zc-tk').textContent, out, over, acc: s ? [...s.querySelectorAll('*')].filter((e) => /z-accent/.test(e.getAttribute('style') || '')).length : 0 }; }), KEYS);
    const z = await info();
    t(nm + ': 호라이즌 카드가 그려진다 · 요점 한 줄', z.every((x) => x.ok && x.tk.length > 6 && x.tk.length < 60), z.map((x) => x.k + ':' + x.ok));
    t(nm + ': 글자가 카드 밖으로 나가지 않는다', z.every((x) => x.out === 0), z.map((x) => x.k + ':' + x.out));
    t(nm + ': 그림 속 글자끼리 겹치지 않는다', z.every((x) => x.over === 0), z.map((x) => x.k + ':' + x.over));
    t(nm + ': 카드마다 강조색이 있다(강조 하나 규칙)', z.every((x) => x.acc >= 1), z.map((x) => x.k + ':' + x.acc));
    if (nm === 'PC') {
      const tk = z[0].tk, days = S0.daily.filter((d) => d.date >= A.from && d.date <= A.to), mx = (f) => Math.max(...days.map(f)), pk = days[days.map((d) => +d.sell_user || 0).indexOf(mx((d) => +d.sell_user || 0))].date;
      const md = (d) => (+d.slice(5, 7)) + '/' + (+d.slice(8, 10));
      t('요점: 판 양 최고일 = 자료', tk.includes(md(pk)), [tk, pk]);
      const lab = await p.evaluate(() => [...document.querySelectorAll('[data-zc="horizon"] svg text')].map((x) => x.textContent));
      t('줄 이름 · 첫 줄은 판 양', lab[0] === '판 양' && lab.includes('받은 양') && lab.includes('bot 산 양'), lab.slice(0, 6));
      const ab = (v) => v >= 1e6 ? (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : v >= 1e3 ? Math.round(v / 1e3) + 'K' : String(Math.round(v));
      t('판 양 줄 최고값 = 자료', lab[1].replace(/\.\d/, '') === ab(mx((d) => +d.sell_user || 0)).replace(/\.\d/, '') || lab[1].startsWith(ab(mx((d) => +d.sell_user || 0)).slice(0, 2)), [lab[1], mx((d) => +d.sell_user || 0)]);
      t('판정 표시를 붙이지 않는다(신호색 · ✓ ! ✕ 없음)', await p.evaluate(() => { const a = document.querySelector('[data-zc="horizon"]'); return !a.querySelector('.st-ok, .st-warn, .st-bad, .tn, .lamp') && !/[✓✕]/.test(a.textContent); }));
      await p.locator('[data-zc="horizon"] rect.zh').nth(9).hover({ force: true }); await p.waitForTimeout(250);
      t('날짜에 올리면 풀이 상자(줄마다 값)', await p.evaluate(() => { const tp = document.querySelector('[data-zc="horizon"] .tip'); return !!tp && !tp.hidden && /판 양/.test(tp.textContent) && /판매 대금/.test(tp.textContent); }));
      for (const r of ['d7', 'd30', 'all']) { await p.click('[data-range="' + r + '"]'); await p.waitForTimeout(700); }
      const z2 = await info(); t('기간을 바꿔도 다시 그려진다', z2.filter((x) => x.ok).length >= 1, z2.map((x) => x.k + ':' + x.ok));
    }
    await cx.close();
  }
  t('스크립트 오류 없음', errs.length === 0, errs.slice(0, 3));
  await b.close(); console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
