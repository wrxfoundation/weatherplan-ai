// 58차 점검: 그림 리포트 새 카드 다섯(폭포 · 누적 영역 · 리텐션 커브 · 발산형 막대 · 퍼널) — 그려짐 · 숫자 = 자료 · 넘침 · 판정 없음 · 기간 · 휴대폰 · 어두운 화면
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const core = require(R + 'lib/core'); const S = require(R + 'lib/snapshot-state.json');
const { chromium } = require('playwright');
let pass = 0, fail = 0;
const t = (name, cond, extra) => { if (cond) pass += 1; else fail += 1; console.log((cond ? 'ok   ' : 'FAIL ') + name + (extra !== undefined ? ' — ' + JSON.stringify(extra).slice(0, 300) : '')); };
const KEYS = ['fall', 'starea', 'keep', 'diverge', 'funnel'];
const D = core.buildDatasets(JSON.parse(JSON.stringify(S)), {}), A = D.ranges.all, K = A.kpi;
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
    t(nm + ': 새 카드 다섯이 모두 그려진다 · 요점 한 줄', z.every((x) => x.ok && x.tk.length > 6 && x.tk.length < 60), z.map((x) => x.k + ':' + x.ok));
    t(nm + ': 글자가 카드 밖으로 나가지 않는다', z.every((x) => x.out === 0), z.map((x) => x.k + ':' + x.out));
    t(nm + ': 그림 속 글자끼리 겹치지 않는다', z.every((x) => x.over === 0), z.map((x) => x.k + ':' + x.over));
    t(nm + ': 카드마다 강조색이 있다(강조 하나 규칙)', z.every((x) => x.acc >= 1), z.map((x) => x.k + ':' + x.acc));
    if (nm === 'PC') {
      const by = Object.fromEntries(z.map((x) => [x.k, x.tk]));
      t('폭포: 팔지 않은 몫 = 1 − 순매도 ÷ 받은 양(모아보기와 같은 셈)', by.fall.includes(pc(1 - K.user_net_sold / K.user_paid)), [by.fall, pc(1 - K.user_net_sold / K.user_paid)]);
      const U = A.wallets.filter((x) => x.g === 'user' && x.paid > 0), S1 = U.filter((x) => x.sold > 0), S2 = S1.filter((x) => x.rebuy_rlusd > 0);
      t('퍼널: 판 지갑 · 다시 산 지갑 수 = 자료', by.funnel.includes(S1.length + '곳') && by.funnel.includes(S2.length + '곳'), [by.funnel, S1.length, S2.length]);
      t('발산형 막대: bot 은 빼고 일반 지갑 유형만', await p.evaluate(() => !/bot/.test(document.querySelector('[data-zc="diverge"] svg').textContent)));
      t('리텐션 커브: 몫은 100% 이하에서 내려가기만 한다', /7일 뒤 \d+\.\d% · \d+일 뒤 \d+\.\d%/.test(by.keep) && (() => { const m = by.keep.match(/(\d+\.\d)%.*?(\d+\.\d)%/); return +m[1] <= 100 && +m[2] <= +m[1]; })(), by.keep);
      t('판정 표시를 붙이지 않는다(신호색 · ✓ ! ✕ 없음)', await p.evaluate((keys) => keys.every((k) => { const a = document.querySelector('[data-zc="' + k + '"]'); return !a.querySelector('.st-ok, .st-warn, .st-bad, .tn, .lamp') && !/[✓✕]/.test(a.textContent); }), KEYS));
      await p.hover('[data-zc="funnel"] g.z-mark'); await p.waitForTimeout(250);
      t('퍼널에 올리면 풀이 상자', await p.evaluate(() => { const tp = document.querySelector('[data-zc="funnel"] .tip'); return !!tp && !tp.hidden && /지갑/.test(tp.textContent); }));
      for (const r of ['d7', 'd30', 'all']) { await p.click('[data-range="' + r + '"]'); await p.waitForTimeout(700); }
      const z2 = await info(); t('기간을 바꿔도 다시 그려진다', z2.filter((x) => x.ok).length >= 4, z2.map((x) => x.k + ':' + x.ok));
    }
    await cx.close();
  }
  t('스크립트 오류 없음', errs.length === 0, errs.slice(0, 3));
  await b.close(); console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
