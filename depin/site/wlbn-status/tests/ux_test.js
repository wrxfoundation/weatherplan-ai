// wlbn-status 26차 — UX 점검에서 고친 것 확인
const { chromium } = require('playwright');
const fs = require('fs');
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const core = require(R + 'lib/core');
const BASE = 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 260) : '')); };
const S0 = JSON.parse(fs.readFileSync(R + 'lib/snapshot-state.json', 'utf8'));
const live = (o) => Object.assign({ ok: true, generated_at: new Date().toISOString(), ledger: S0.ledger, info: { storage: 'blob' } }, core.buildDatasets(JSON.parse(JSON.stringify(S0)), o || {}));

(async () => {
  const browser = await chromium.launch();
  const mk = async (opts) => { opts = opts || {}; const ctx = await browser.newContext({ viewport: opts.vp || { width: 1280, height: 900 }, hasTouch: !!opts.touch }); const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e))); if (opts.fs) await page.addInitScript((v) => { try { localStorage.setItem('wlbn-view-1', JSON.stringify({ fs: v, theme: '' })); } catch (e) {} }, opts.fs); if (opts.route) await opts.route(page); await page.goto(BASE, { waitUntil: 'load' }); await page.waitForTimeout(2500); if (opts.openAll) { await page.evaluate(() => { const fa = document.querySelector('[data-fold-all]'); if (fa && /펴기/.test(fa.textContent)) fa.click(); }); await page.waitForTimeout(1500); } return { page, errs, ctx }; };
  const vis = (page, sel) => page.evaluate((s) => { const el = document.querySelector(s); if (!el || el.hidden || !el.offsetParent) return { ok: false, why: 'hidden' }; const r = el.getBoundingClientRect(), bar = document.querySelector('.bar'), off = bar ? bar.getBoundingClientRect().height : 0; return { ok: r.top >= off - 6 && r.top < window.innerHeight * 0.6, top: Math.round(r.top), off: Math.round(off), y: Math.round(window.scrollY) }; }, sel);

  // 1. 기간을 바꿔도 보던 자리가 밀리지 않는다
  let A = await mk({ openAll: true });
  for (const [sel, name] of [['#h-flow', '매매 구역'], ['#tb-wallets', '지갑별 표'], ['#h-where', '위치 구역']]) {
    await A.page.evaluate((s) => { const el = document.querySelector(s); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 200, behavior: 'instant' }); }, sel); await A.page.waitForTimeout(250);
    const top0 = await A.page.evaluate((s) => Math.round(document.querySelector(s).getBoundingClientRect().top), sel);
    await A.page.evaluate(() => document.querySelector('[data-range="d7"]').click()); await A.page.waitForTimeout(500);
    const top1 = await A.page.evaluate((s) => Math.round(document.querySelector(s).getBoundingClientRect().top), sel);
    await A.page.evaluate(() => document.querySelector('[data-range="all"]').click()); await A.page.waitForTimeout(500);
    const top2 = await A.page.evaluate((s) => Math.round(document.querySelector(s).getBoundingClientRect().top), sel);
    t('기간을 7일 → 전체로 바꿔도 ' + name + '이 제자리(밀림 24px 이하)', Math.abs(top1 - top0) <= 24 && Math.abs(top2 - top0) <= 24, [top0, top1, top2]);
  }
  await A.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await A.page.waitForTimeout(150);
  await A.page.evaluate(() => document.querySelector('[data-range="d30"]').click()); await A.page.waitForTimeout(400);
  t('맨 위에서 기간을 바꾸면 맨 위 그대로', await A.page.evaluate(() => window.scrollY) === 0);
  await A.page.evaluate(() => document.querySelector('[data-range="all"]').click()); await A.page.waitForTimeout(400);

  // 2. 누른 결과가 화면 안에 온다
  await A.page.evaluate(() => { const c = document.querySelector('[data-chart="scatter"]'); window.scrollTo({ top: c.getBoundingClientRect().top + window.scrollY - 120, behavior: 'instant' }); }); await A.page.waitForTimeout(300);
  const dot = await A.page.evaluate(() => { const ds = Array.from(document.querySelectorAll('[data-chart="scatter"] circle')).filter((c) => +c.getAttribute('r') >= 3); const d = ds[Math.floor(ds.length / 2)]; if (!d) return null; const r = d.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, n: ds.length }; });
  if (dot) { await A.page.mouse.move(dot.x, dot.y); await A.page.mouse.down(); await A.page.mouse.up(); await A.page.waitForTimeout(500); }
  const v1 = await vis(A.page, '#wallet-panel');
  t('분포도의 점을 누르면 「지갑 따라가 보기」가 화면에 온다', !!dot && v1.ok, v1);
  await A.page.evaluate(() => { const tb = document.querySelector('#tb-wallets'); window.scrollTo({ top: tb.getBoundingClientRect().top + window.scrollY - 150, behavior: 'instant' }); }); await A.page.waitForTimeout(250);
  await A.page.locator('#tb-wallets tbody tr').nth(3).click(); await A.page.waitForTimeout(500);
  const v2 = await vis(A.page, '#wallet-panel'), ttl = await A.page.evaluate(() => (document.querySelector('[data-w-title]') || {}).textContent);
  t('지갑 표의 줄을 누르면 「지갑 따라가 보기」가 화면에 온다', v2.ok && /^r/.test(ttl || ''), Object.assign(v2, { ttl }));
  await A.page.evaluate(() => { const tb = document.querySelector('#tb-types'); window.scrollTo({ top: tb.getBoundingClientRect().top + window.scrollY - 150, behavior: 'instant' }); }); await A.page.waitForTimeout(250);
  await A.page.locator('#tb-types tbody tr').nth(1).click(); await A.page.waitForTimeout(500);
  const v3 = await vis(A.page, '[data-search]'), clr = await A.page.evaluate(() => { const b = document.querySelector('[data-wt-clear]'), r = b.getBoundingClientRect(); return !b.hidden && r.top > 0 && r.bottom < window.innerHeight; });
  t('유형 줄을 누르면 걸러진 지갑 표로 옮겨 가고 「유형 거르기 풀기」가 보인다', v3.ok && clr, v3);
  await A.page.locator('[data-wt-clear]').click(); await A.page.waitForTimeout(300);
  // 이미 보이는 것은 옮기지 않는다
  await A.page.evaluate(() => { const p = document.querySelector('#wallet-panel'); window.scrollTo({ top: p.getBoundingClientRect().top + window.scrollY - 140, behavior: 'instant' }); }); await A.page.waitForTimeout(250);
  const yb = await A.page.evaluate(() => window.scrollY);
  await A.page.evaluate(() => { const b = document.querySelector('#tb-impact-help tbody tr'); if (b) b.click(); }); await A.page.waitForTimeout(400);
  t('결과가 이미 화면 위쪽에 보이면 자리를 옮기지 않는다', Math.abs(await A.page.evaluate(() => window.scrollY) - yb) <= 2, yb);
  // 하루 상세
  const bar = await A.page.evaluate(() => { const c = document.querySelector('[data-chart="user"]'); if (!c) return null; window.scrollTo({ top: c.getBoundingClientRect().top + window.scrollY - 140, behavior: 'instant' }); const r = c.querySelector('svg').getBoundingClientRect(); return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 }; });
  await A.page.waitForTimeout(250);
  if (bar) { const b2 = await A.page.evaluate(() => { const r = document.querySelector('[data-chart="user"] svg').getBoundingClientRect(); return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 }; }); await A.page.mouse.click(b2.x, b2.y); await A.page.waitForTimeout(500); }
  const v4 = await vis(A.page, '#day-panel');
  t('날짜별 그림의 하루를 누르면 「하루 상세」가 화면에 온다', !!bar && v4.ok, v4);
  t('스크립트 오류 없음(1280)', A.errs.length === 0, A.errs.slice(0, 2));

  // 3. 지갑별 표: 옆으로 넘겨도 지갑 이름 · 길어도 머리글
  await A.page.evaluate(() => { const b = document.querySelector('[data-top="100"]'); if (b) b.click(); }); await A.page.waitForTimeout(400);
  const tb = await A.page.evaluate(() => { const box = document.querySelector('#tb-wallets').closest('.scroll'), th = document.querySelectorAll('#tb-wallets thead th'); box.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy({ top: -80, behavior: 'instant' }); box.scrollLeft = 400; box.scrollTop = 600; const br = box.getBoundingClientRect(), td = document.querySelector('#tb-wallets tbody tr:nth-child(18) td:nth-child(2)').getBoundingClientRect(), h2 = th[1].getBoundingClientRect(), h5 = th[5].getBoundingClientRect(); return { names: Array.from(th).slice(0, 2).map((x) => x.textContent.replace('?', '')), canX: box.scrollWidth > box.clientWidth, canY: box.scrollHeight > box.clientHeight, sl: box.scrollLeft, st: box.scrollTop, nameLeft: Math.round(td.left - br.left), headTop: Math.round(h5.top - br.top), cornerTop: Math.round(h2.top - br.top), cornerLeft: Math.round(h2.left - br.left), maxH: Math.round(br.height), vh: window.innerHeight, corner: (function () { var e = document.elementFromPoint(br.left + 24, br.top + 12), th = e && e.closest('th'); return th ? th.textContent.replace('?', '') : (e ? e.tagName : ''); })(), nameCell: (function () { var e = document.elementFromPoint(br.left + 24, br.top + 200), td = e && e.closest('td'); return td ? td.cellIndex : -1; })() }; });
  t('지갑별 표: 둘째 칸이 「지갑」이고 표가 옆 · 아래로 넘어간다', tb.names[1] === '지갑' && tb.canY && tb.st > 0, tb);
  t('옆 · 아래로 넘긴 채 왼쪽 위 모서리에 보이는 것은 「지갑」 머리글, 그 아래는 지갑 칸', tb.corner === '지갑' && tb.nameCell === 1, [tb.corner, tb.nameCell]);
  t('옆으로 400px 넘겨도 지갑 이름 칸이 왼쪽에 붙어 있다', !tb.canX || (tb.sl > 0 && tb.nameLeft <= 2 && tb.cornerLeft <= 2), [tb.sl, tb.nameLeft, tb.cornerLeft]);
  t('아래로 600px 넘겨도 머리글이 위에 붙어 있다 · 표 높이는 화면 안', tb.headTop <= 2 && tb.cornerTop <= 2 && tb.maxH <= tb.vh * 0.8, [tb.headTop, tb.cornerTop, tb.maxH]);
  const prt = await (async () => { await A.page.emulateMedia({ media: 'print' }); await A.page.evaluate(() => document.documentElement.classList.add('rpt')); const o = await A.page.evaluate(() => { const box = document.querySelector('#tb-wallets').closest('.scroll'), cs = getComputedStyle(box), th = getComputedStyle(document.querySelector('#tb-wallets thead th:nth-child(2)')); return { mh: cs.maxHeight, ov: cs.overflowY, pos: th.position }; }); await A.page.evaluate(() => document.documentElement.classList.remove('rpt')); await A.page.emulateMedia({ media: 'screen' }); return o; })();
  t('보고서(인쇄 틀)에서는 표를 끝까지 편다(높이 제한 · 붙잡기 없음)', prt.mh === 'none' && prt.ov === 'visible' && prt.pos === 'static', prt);
  await A.ctx.close();

  // 4. 휴대폰 · 글씨 +30%: 넘침 없음 · (?) 누르는 자리
  A = await mk({ vp: { width: 390, height: 844 }, fs: 30, openAll: true, touch: true });
  const ph = await A.page.evaluate(() => { const vw = document.documentElement.clientWidth, out = []; document.querySelectorAll('main *').forEach((el) => { if (!el.offsetParent || el.closest('.scroll, svg, .plot')) return; const r = el.getBoundingClientRect(); if (r.width > 0 && r.right > vw + 1) out.push((el.className || el.tagName) + ' +' + Math.round(r.right - vw)); }); return { page: document.documentElement.scrollWidth - window.innerWidth, out: out.slice(0, 5) }; });
  t('휴대폰 390 · 글씨 +30%: 화면 밖으로 나가는 것이 없다(보유 기간 띠 범례 포함)', ph.page <= 0 && ph.out.length === 0, ph);
  const q = await A.page.evaluate(() => { const b = Array.from(document.querySelectorAll('button.q')).filter((x) => x.offsetParent)[0]; if (!b) return null; const a = getComputedStyle(b, '::after'), r = b.getBoundingClientRect(); return { w: Math.round(r.width), hit: Math.round(r.width - parseFloat(a.left) - parseFloat(a.right)), content: a.content, coarse: matchMedia('(pointer: coarse)').matches }; });
  t('(?) 단추: 손가락으로 누르는 자리 36px 이상(보이는 크기는 그대로)', q && (!q.coarse || q.hit >= 36), q);
  t('스크립트 오류 없음(390 · +30%)', A.errs.length === 0, A.errs.slice(0, 2));
  await A.ctx.close();

  // 5. 대비: 흐린 글자 · 상태 글자
  A = await mk({ openAll: true });
  const cr = await A.page.evaluate(() => { const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; }; const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const b = getComputedStyle(e).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; } return 'rgb(255,255,255)'; }; const cr = (el) => { const x = lum(getComputedStyle(el).color), y = lum(bgOf(el)); return Math.round((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) * 100) / 100; }; const pick = (sel) => { const els = Array.from(document.querySelectorAll(sel)).filter((e) => e.offsetParent && e.textContent.trim()); return els.length ? Math.min.apply(null, els.map(cr)) : null; }; return { asof: pick('.asof'), note: pick('.note'), th: pick('main th'), link: pick('main .link'), sub: pick('.bc-s'), sigN: pick('.sig-h b'), bcv: pick('.bc-v[class*="st-"]'), gread: pick('.g-read') }; });
  t('밝은 화면: 흐린 글자(기준 시각 · 설명 · 표 머리글 · 링크 · 카드 아랫줄) 대비 4.5 이상', ['asof', 'note', 'th', 'link', 'sub', 'gread'].every((k) => cr[k] === null || cr[k] >= 4.5), cr);
  t('밝은 화면: 상태 색 글자(칩 개수 · 모아보기 카드 값) 대비 4.5 이상', (cr.sigN === null || cr.sigN >= 4.5) && (cr.bcv === null || cr.bcv >= 4.5), [cr.sigN, cr.bcv]);
  await A.ctx.close();

  // 6. 「새로 불러오기」 · 날짜 지정 알림
  A = await mk();      // 로컬에는 /api/data 가 없다 → 받지 못한다
  await A.page.locator('[data-refresh]').click(); await A.page.waitForTimeout(900);
  const rf1 = await A.page.evaluate(() => { const b = document.querySelector('[data-refresh]'); return { text: b.textContent, dis: b.disabled }; });
  t('눌러서 받지 못하면 단추에 바로 적는다', /받지 못했습니다/.test(rf1.text) && !rf1.dis, rf1);
  await A.page.waitForTimeout(4300);
  t('잠시 뒤 단추 글이 제자리로', await A.page.evaluate(() => document.querySelector('[data-refresh]').textContent) === '새로 불러오기');
  await A.page.evaluate(() => { document.querySelector('[data-dr-from]').value = '2026-11-01'; document.querySelector('[data-dr-to]').value = '2026-11-10'; document.querySelector('[data-dr-go]').click(); }); await A.page.waitForTimeout(900);
  const dr1 = await A.page.evaluate(() => { const m = document.querySelector('[data-dr-msg]'); return { text: m.textContent, bad: m.classList.contains('bad'), live: m.getAttribute('aria-live'), color: getComputedStyle(m).color }; });
  t('날짜 지정을 받지 못하면 알림 글이 눈에 띄는 색 · 읽어 주는 자리', /받지 못했습니다/.test(dr1.text) && dr1.bad && dr1.live === 'polite' && !/104, 101, 132/.test(dr1.color), dr1);
  await A.ctx.close();
  A = await mk({ route: async (page) => { await page.route('**/api/data*', (route) => { const u = new URL(route.request().url()), f = u.searchParams.get('from'), to = u.searchParams.get('to'); route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(live(f && to ? { range: { from: f, to: to } } : {})) }); }); } });
  await A.page.locator('[data-refresh]').click(); await A.page.waitForTimeout(1500);
  t('눌러서 받으면 「새로 받았습니다」', /새로 받았습니다/.test(await A.page.evaluate(() => document.querySelector('[data-refresh]').textContent)));
  await A.page.evaluate(() => { document.querySelector('[data-dr-from]').value = '2026-09-01'; document.querySelector('[data-dr-to]').value = '2026-11-10'; document.querySelector('[data-dr-go]').click(); }); await A.page.waitForTimeout(1800);
  const dr2 = await A.page.evaluate(() => { const m = document.querySelector('[data-dr-msg]'); return { from: document.querySelector('[data-dr-from]').value, to: document.querySelector('[data-dr-to]').value, text: m.textContent, bad: m.classList.contains('bad') }; });
  t('자료가 없는 날짜(9/1)를 넣으면 세기 시작한 날로 고쳐 칸에 되적는다 · 알림 글은 보통 색', dr2.from === '2026-10-26' && dr2.to === '2026-11-10' && /10\/26~11\/10/.test(dr2.text) && !dr2.bad, dr2);
  t('스크립트 오류 없음(자료 응답)', A.errs.length === 0, A.errs.slice(0, 2));
  await A.ctx.close();
  await browser.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
