// wlbn-status 27차 — 남겨 둔 UX 항목 + 발표 화면의 아이콘 · 핵심 한 줄
const { chromium } = require('playwright');
const fs = require('fs');
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const core = require(R + 'lib/core');
const BASE = 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 280) : '')); };
const S0 = JSON.parse(fs.readFileSync(R + 'lib/snapshot-state.json', 'utf8'));
const live = (mut) => { const d = Object.assign({ ok: true, generated_at: new Date().toISOString(), ledger: S0.ledger, info: { storage: 'blob' } }, core.buildDatasets(JSON.parse(JSON.stringify(S0)), {})); if (mut) mut(d); return d; };

(async () => {
  const browser = await chromium.launch();
  const mk = async (opts) => { opts = opts || {}; const ctx = await browser.newContext({ viewport: opts.vp || { width: 1280, height: 900 }, hasTouch: !!opts.touch, reducedMotion: opts.rm ? 'reduce' : 'no-preference' }); const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e))); if (opts.fs) await page.addInitScript((v) => { try { if (!localStorage.getItem('wlbn-view-1')) localStorage.setItem('wlbn-view-1', JSON.stringify({ fs: v, theme: '' })); } catch (e) {} }, opts.fs); if (opts.api) { await page.route('**/api/data*', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(opts.api()) })); await page.route('**/snapshot.json', (route) => route.fulfill({ status: 404, body: '' })); } await page.goto(BASE + (opts.path || ''), { waitUntil: 'load' }); await page.waitForTimeout(2500); if (opts.openAll) { await page.evaluate(() => { const fa = document.querySelector('[data-fold-all]'); if (fa && /펴기/.test(fa.textContent)) fa.click(); }); await page.waitForTimeout(1500); } return { page, errs, ctx }; };
  const top = (page, sel) => page.evaluate((s) => { const el = document.querySelector(s); if (!el || el.hidden || !el.offsetParent) return null; return Math.round(el.getBoundingClientRect().top); }, sel);
  const scrollTo = (page, sel, off) => page.evaluate((a) => { const el = document.querySelector(a[0]); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - a[1], behavior: 'instant' }); }, [sel, off || 150]);

  // ── 1. 자판: 표의 줄 · 날짜 그림
  let A = await mk({ openAll: true });
  await scrollTo(A.page, '#tb-wallets', 200); await A.page.waitForTimeout(200);
  const row = await A.page.evaluate(() => { const tr = document.querySelector('#tb-wallets tbody tr:nth-child(2)'); tr.focus(); return { tab: tr.tabIndex, focused: document.activeElement === tr, id: tr.cells[1].textContent.slice(0, 6) }; });
  await A.page.keyboard.press('Enter'); await A.page.waitForTimeout(500);
  const k1 = await A.page.evaluate(() => { const p = document.querySelector('#wallet-panel'), r = p.getBoundingClientRect(); return { top: Math.round(r.top), shown: !p.hidden, title: (document.querySelector('[data-w-title]') || {}).textContent, focus: document.activeElement === p || p.contains(document.activeElement) }; });
  t('지갑 표의 줄: Tab 으로 고르고 Enter 로 누르면 「지갑 따라가 보기」가 열리고 초점도 그리로', row.tab === 0 && row.focused && k1.shown && k1.top >= 40 && k1.top < 500 && (k1.title || '').slice(0, 6) === row.id && k1.focus, Object.assign(row, k1));
  await scrollTo(A.page, '#tb-types', 200); await A.page.waitForTimeout(200);
  await A.page.evaluate(() => document.querySelector('#tb-types tbody tr:nth-child(1)').focus()); await A.page.keyboard.press(' '); await A.page.waitForTimeout(500);
  const k2 = await A.page.evaluate(() => ({ clear: !document.querySelector('[data-wt-clear]').hidden, on: document.querySelectorAll('#tb-types tbody tr.on').length, act: document.activeElement.tagName + '.' + document.activeElement.className }));
  t('유형 표의 줄: Space 로도 눌린다(지갑 표가 걸러진다) · 초점이 사라지지 않는다', k2.clear && k2.on === 1 && k2.act !== 'BODY.', k2);
  await A.page.evaluate(() => document.querySelector('[data-wt-clear]').click()); await A.page.waitForTimeout(300);
  await scrollTo(A.page, '[data-chart="user"]', 160); await A.page.waitForTimeout(200);
  const pl = await A.page.evaluate(() => { const b = document.querySelector('[data-chart="user"] .plot'); b.focus(); return { tab: b.tabIndex, label: b.getAttribute('aria-label'), focused: document.activeElement === b }; });
  await A.page.keyboard.press('ArrowLeft'); await A.page.keyboard.press('ArrowLeft'); await A.page.keyboard.press('ArrowLeft'); await A.page.waitForTimeout(150);
  const tip1 = await A.page.evaluate(() => { const tp = document.querySelector('[data-chart="user"] .tip'); return { shown: !tp.hidden, head: (tp.querySelector('.tip-h') || {}).textContent }; });
  await A.page.keyboard.press('ArrowRight'); await A.page.waitForTimeout(100);
  const tip2 = await A.page.evaluate(() => (document.querySelector('[data-chart="user"] .tip .tip-h') || {}).textContent);
  await A.page.keyboard.press('Enter'); await A.page.waitForTimeout(500);
  const day = await A.page.evaluate(() => { const p = document.querySelector('#day-panel'), r = p.getBoundingClientRect(); return { shown: !p.hidden && !!p.offsetParent, top: Math.round(r.top), title: (document.querySelector('[data-day-title]') || {}).textContent, focus: document.activeElement === p || p.contains(document.activeElement) }; });
  t('날짜 그림: 초점을 두고 ← → 로 날짜를 옮기면 풀이가 따라온다', pl.tab === 0 && pl.focused && /좌우 화살표/.test(pl.label || '') && tip1.shown && !!tip1.head && tip2 !== tip1.head, [tip1.head, tip2]);
  t('날짜 그림: Enter 로 그날의 「하루 상세」가 열리고 초점도 그리로', day.shown && day.top >= 40 && day.top < 500 && day.focus && (tip2 || '').indexOf(day.title) >= 0, day);
  await A.page.evaluate(() => { const b = document.querySelector('[data-chart="user"] .plot'); b.focus(); }); await A.page.keyboard.press('ArrowLeft'); await A.page.keyboard.press('Escape'); await A.page.waitForTimeout(100);
  t('날짜 그림: Esc 로 풀이가 닫힌다', await A.page.evaluate(() => document.querySelector('[data-chart="user"] .tip').hidden));

  // ── 2. 화면 안 이동 뒤 초점 · 메뉴 자리 표시
  await A.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await A.page.waitForTimeout(200);
  await A.page.locator('.nav-c[data-go="#where"]').click(); await A.page.waitForTimeout(400);
  await A.page.locator('.nav a[href="#where"]').click(); await A.page.waitForTimeout(1300);
  const n1 = await A.page.evaluate(() => ({ cur: Array.from(document.querySelectorAll('.nav a[aria-current="true"]')).map((a) => a.textContent).join(','), focus: document.activeElement.id, top: Math.round(document.querySelector('#where').getBoundingClientRect().top), atBottom: Math.round(document.documentElement.scrollHeight - window.innerHeight - window.scrollY) }));
  t('메뉴에서 「위치」로 가면 자리 표시도 「위치」(맨 아래쪽이라 「읽는 법」에 붙던 것) · 초점은 그 구역', n1.cur === '위치' && n1.focus === 'where', n1);
  await A.page.locator('.nav a[href="#facts"]').click(); await A.page.waitForTimeout(1300);
  const n2 = await A.page.evaluate(() => Array.from(document.querySelectorAll('.nav a[aria-current="true"]')).map((a) => a.textContent).join(','));
  t('「네트워크」로 가면 자리 표시도 「네트워크」', n2 === '네트워크', n2);
  await A.page.mouse.wheel(0, -1600); await A.page.waitForTimeout(700);
  const n3 = await A.page.evaluate(() => Array.from(document.querySelectorAll('.nav a[aria-current="true"]')).map((a) => a.getAttribute('href')).join(','));
  t('손으로 움직이면 붙잡아 둔 표시를 놓는다(지나는 구역을 따라간다)', n3 !== '#facts' && n3.length > 1, n3);

  // ── 3. 「긍정 · 부정 한눈에」: 칩 → 그 지표 자리 · 판정 기준 목록
  await A.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await A.page.waitForTimeout(200);
  const why = await A.page.evaluate(() => { const d = document.querySelector('#sig .sig-why'); const chips = document.querySelectorAll('#sig .sg').length; d.querySelector('summary').click(); return { chips, items: d.querySelectorAll('li').length, open: d.open, sample: (d.querySelector('li') || {}).textContent, note: document.querySelector('#sig .sig-note').textContent }; });
  t('판정 기준 보기: 칩 수만큼 기준이 글로 나온다(가리키지 않아도 보인다)', why.open && why.items === why.chips && why.items >= 15 && / — /.test(why.sample || '') && /그 지표가 있는 자리로 간다/.test(why.note), [why.chips, why.items, why.sample]);
  await A.page.evaluate(() => document.querySelector('[data-range="d7"]').click()); await A.page.waitForTimeout(500);
  t('기간을 바꿔 다시 그려도 펼쳐 둔 기준 목록은 그대로 펴져 있다', await A.page.evaluate(() => document.querySelector('#sig .sig-why').open));
  await A.page.evaluate(() => document.querySelector('[data-range="all"]').click()); await A.page.waitForTimeout(500);
  for (const [key, want, name] of [['h_payrun', '지급 여력', '지급 여력 칩 → 운용 점검의 지급 여력 카드'], ['h_hold', '보유', '판 비율 칩 → 보유 고리 카드'], ['holdP', '일반 사용자 지갑은', '판 비율(고른 기간) 칩 → 한눈에 구역에서 그 숫자가 든 문장']]) {
    await A.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await A.page.waitForTimeout(150);
    await A.page.locator('#sig .sg[data-sg="' + key + '"]').click(); await A.page.waitForTimeout(500);
    const g = await A.page.evaluate(() => { const f = document.querySelector('.flash'); if (!f) return { flash: false, y: window.scrollY, cur: Array.from(document.querySelectorAll('.nav a[aria-current="true"]')).map((a) => a.textContent).join(',') }; const r = f.getBoundingClientRect(); return { flash: true, top: Math.round(r.top), vh: window.innerHeight, text: f.textContent.replace(/\s+/g, ' ').slice(0, 40), cur: Array.from(document.querySelectorAll('.nav a[aria-current="true"]')).map((a) => a.textContent).join(',') }; });
    t('칩을 누르면 그 지표 자리로: ' + name, g.flash && g.top >= 40 && g.top < g.vh * 0.6 && (!want || g.text.indexOf(want) >= 0), g);
  }
  await A.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await A.page.waitForTimeout(150);
  await A.page.locator('#sig .sg[data-sg="posW"]').click(); await A.page.waitForTimeout(500);
  const gp = await A.page.evaluate(() => ({ flash: document.querySelectorAll('.flash').length, top: Math.round(document.querySelector('#impact').getBoundingClientRect().top), cur: Array.from(document.querySelectorAll('.nav a[aria-current="true"]')).map((a) => a.textContent).join(','), focus: document.activeElement.id }));
  t('따로 카드가 없는 지표(긍정 쪽 지갑)는 그 구역 머리로 · 앞서 붙인 자리 표시는 지운다', gp.flash === 0 && gp.top >= 40 && gp.top < 200 && gp.cur === '기여 5단계' && gp.focus === 'impact', gp);
  t('스크립트 오류 없음(1280)', A.errs.length === 0, A.errs.slice(0, 2));

  // ── 4. 모아보기 카드의 그림 풀이가 그림을 가리지 않는다
  const nCards = await A.page.evaluate(() => document.querySelectorAll('#board .bchart').length);
  let covered = [], shown = 0;
  for (let i = 0; i < nCards; i++) {
    const c = await A.page.evaluate((k) => { const el = document.querySelectorAll('#board .bchart')[k], s2 = el.querySelector('svg'); if (!s2 || !el.offsetParent) return null; el.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = s2.getBoundingClientRect(); return { x: r.left + r.width * 0.6, y: r.top + r.height * 0.5, name: el.getAttribute('data-chart') }; }, i);
    if (!c) continue; await A.page.mouse.move(c.x - 6, c.y); await A.page.mouse.move(c.x, c.y); await A.page.waitForTimeout(110);
    const o = await A.page.evaluate((k) => { const c2 = document.querySelectorAll('#board .bchart')[k], tp = c2.querySelector('.tip'), s2 = c2.querySelector('svg'); if (!tp || tp.hidden) return null; const a = tp.getBoundingClientRect(), b = s2.getBoundingClientRect(); const ix = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)), iy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)); let seen = a.width > 20 && a.height > 20 && getComputedStyle(tp).visibility !== 'hidden'; for (let e = tp.parentElement; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') { const r = e.getBoundingClientRect(); if (a.top < r.top - 1 || a.bottom > r.bottom + 1 || a.left < r.left - 1 || a.right > r.right + 1) seen = false; } } return { cover: Math.round(ix * iy), seen }; }, i);
    if (o) { shown++; if (o.cover > 60) covered.push(c.name + ':' + o.cover); if (!o.seen) covered.push(c.name + ':안 보임'); }
  }
  t('모아보기 카드: 풀이가 뜨는 그림 ' + shown + '곳 모두 풀이가 그림 밖에 놓이고 실제로 보인다(잘리지 않는다)', shown >= 5 && covered.length === 0, covered);
  await A.ctx.close();

  // ── 5. 메뉴 장 이름: 자리가 남으면 이름을 다 보인다 · 모자라면 그림만
  for (const [w, fsz, name] of [[1280, 0, '1280'], [1100, 30, '1100 · 글씨 +30%'], [820, 0, '820'], [820, 30, '820 · 글씨 +30%'], [600, 0, '600']]) {
    A = await mk({ vp: { width: w, height: 900 }, fs: fsz || undefined });
    const nv = await A.page.evaluate(() => { const nav = document.querySelector('.nav'), cs = Array.from(document.querySelectorAll('.nav-g:not(.on) .nav-c')); const tight = nav.classList.contains('tight'); const shownNames = cs.every((c) => parseFloat(getComputedStyle(c).fontSize) > 0); nav.classList.remove('tight'); const wouldFit = nav.scrollWidth <= nav.clientWidth + 1; if (tight) nav.classList.add('tight'); return { tight, shownNames, wouldFit, over: document.documentElement.scrollWidth - window.innerWidth, navOver: nav.scrollWidth - nav.clientWidth }; });
    t('메뉴 ' + name + ': 이름이 다 들어가면 이름을 보이고(' + (nv.wouldFit ? '들어감' : '안 들어감') + '), 아니면 그림만', nv.wouldFit ? (!nv.tight && nv.shownNames) : (nv.tight && !nv.shownNames), nv);
    await A.ctx.close();
  }

  // ── 6. 휴대폰: 붙어 다니는 줄
  A = await mk({ vp: { width: 390, height: 844 }, touch: true });
  const vb = () => A.page.evaluate(() => { const b = document.querySelector('.bar').getBoundingClientRect(); return { vis: Math.round(b.bottom), h: Math.round(b.height), min: document.documentElement.classList.contains('bar-min'), y: Math.round(window.scrollY), cur: (document.querySelector('.nav a[aria-current="true"]') || {}).textContent, curTop: (function () { const a = document.querySelector('.nav a[aria-current="true"]'); return a ? Math.round(a.getBoundingClientRect().top) : null; })() }; });
  const b0 = await vb();
  for (let i = 0; i < 6; i++) { await A.page.mouse.wheel(0, 260); await A.page.waitForTimeout(90); }
  await A.page.waitForTimeout(450); const b1 = await vb();
  t('휴대폰: 아래로 내려가면 붙어 다니는 줄이 구역 이름 한 줄(60px 이하)로 줄고, 지금 구역 이름은 보인다', b0.h >= 110 && !b0.min && b1.min && b1.vis <= 60 && b1.vis >= 30 && b1.curTop !== null && b1.curTop >= 0 && !!b1.cur, [b0, b1]);
  const yBefore = b1.y; await A.page.waitForTimeout(400); const b1b = await vb();
  t('줄어든 뒤 글이 밀리거나 깜박이지 않는다(자리 그대로 · 줄어든 채)', b1b.y === yBefore && b1b.min, [yBefore, b1b.y]);
  await A.page.mouse.wheel(0, -60); await A.page.waitForTimeout(500); const b2 = await vb();
  t('위로 조금 올리면 기간 · 장 줄이 다시 다 보인다', !b2.min && b2.vis >= 110, b2);
  await A.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await A.page.waitForTimeout(400);
  t('맨 위에서는 늘 다 보인다', !(await vb()).min);
  t('스크립트 오류 없음(390)', A.errs.length === 0, A.errs.slice(0, 2));
  await A.ctx.close();

  // ── 7. 새로고침해도 보던 자리 · 접어 둔 구역은 접힌 채
  A = await mk();
  await A.page.evaluate(() => { const s = document.querySelector('#impact'); if (!s.classList.contains('shut')) s.querySelector('.sec-h').click(); }); await A.page.waitForTimeout(300);
  await A.page.evaluate(() => { const s = document.querySelector('#impact'); window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY - 300, behavior: 'instant' }); }); await A.page.waitForTimeout(900);
  const r0 = await A.page.evaluate(() => ({ shut: document.querySelector('#impact').classList.contains('shut'), top: Math.round(document.querySelector('#impact').getBoundingClientRect().top), y: Math.round(window.scrollY), hash: location.hash, saved: sessionStorage.getItem('wlbn-pos-1') }));
  await A.page.reload({ waitUntil: 'load' }); await A.page.waitForTimeout(3200);
  const r1 = await A.page.evaluate(() => ({ shut: document.querySelector('#impact').classList.contains('shut'), top: Math.round(document.querySelector('#impact').getBoundingClientRect().top), y: Math.round(window.scrollY), hash: location.hash }));
  t('새로고침: 보던 자리로 돌아온다(구역 높이 차 30px 이하)', !!r0.saved && r0.y > 500 && Math.abs(r1.top - r0.top) <= 30, [r0, r1]);
  t('새로고침: 접어 둔 구역은 접힌 채로', r0.shut && r1.shut, [r0.shut, r1.shut]);
  await A.page.evaluate(() => { const s = document.querySelector('#flow'); window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY + 380, behavior: 'instant' }); }); await A.page.waitForTimeout(900);
  const r2 = await A.page.evaluate(() => ({ top: Math.round(document.querySelector('#flow').getBoundingClientRect().top), hash: location.hash }));
  await A.page.reload({ waitUntil: 'load' }); await A.page.waitForTimeout(3200);
  const r3 = await A.page.evaluate(() => ({ top: Math.round(document.querySelector('#flow').getBoundingClientRect().top), hash: location.hash }));
  t('새로고침: 구역 한가운데를 보고 있었으면 구역 머리가 아니라 그 자리로', r2.top < -200 && Math.abs(r3.top - r2.top) <= 30, [r2, r3]);
  await A.ctx.close();
  A = await mk({ path: '#deep' });
  const lk = await A.page.evaluate(() => { const s = document.querySelector('#deep'); return { shut: s.classList.contains('shut'), top: Math.round(s.getBoundingClientRect().top) }; });
  t('남이 준 주소(#deep)로 처음 열 때는 전처럼 그 구역을 펴고 그리로 간다', !lk.shut && lk.top >= 0 && lk.top < 300, lk);
  await A.ctx.close();

  // ── 8. 발표 화면: 장마다 상징 아이콘 하나 · 핵심 한 줄
  A = await mk({ vp: { width: 1280, height: 720 }, rm: true });
  await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(400);
  const n = await A.page.locator('[data-dk-dots] button').count(), sl = [];
  for (let i = 0; i < n; i++) { sl.push(await A.page.evaluate(() => { const st = document.querySelector('[data-dk-stage]'), s = st.querySelector('.dk-slide'), ic = s.querySelectorAll('.dk-ico'), ins = s.querySelectorAll('.dk-ins'); const ir = ic[0] ? ic[0].getBoundingClientRect() : null; return { key: s.getAttribute('data-dk-slide'), icons: ic.length, ico: ic[0] ? ic[0].getAttribute('data-dk-ico') : '', shapes: ic[0] ? ic[0].querySelectorAll('svg > *').length : 0, icoPx: ir ? Math.round(ir.width) : 0, insN: ins.length, ins: ins[0] ? ins[0].querySelector('.dk-ins-t').textContent : '', tag: ins[0] ? ins[0].querySelector('.dk-ins-k').textContent : '', lines: ins[0] ? Math.round(ins[0].getBoundingClientRect().height / parseFloat(getComputedStyle(ins[0]).lineHeight)) : 0, over: st.scrollHeight - st.clientHeight, order: Array.from(s.children).map((c) => c.className.split(' ')[0]).join('>') }; })); await A.page.keyboard.press('ArrowRight'); await A.page.waitForTimeout(260); }
  t('장마다 아이콘이 하나씩 · 장마다 다른 그림', sl.length === 7 && sl.every((x) => x.icons === 1 && x.ico === x.key && x.shapes >= 2 && x.icoPx >= 50) && new Set(sl.map((x) => x.ico)).size === 7, sl.map((x) => x.ico + ':' + x.icoPx).join(' '));
  t('장마다 핵심 한 줄(1280 폭에서 한 줄) · 머리 바로 아래', sl.every((x) => x.insN === 1 && x.tag === '핵심' && x.ins.length >= 12 && x.ins.length <= 64 && x.lines === 1 && /^dk-hd>dk-ins>/.test(x.order)), sl.map((x) => x.ins.length + '/' + x.lines).join(' '));
  const allIns = sl.map((x) => x.ins).join(' ## ');
  t('핵심 한 줄에 가격 · 전망 · 수익 낱말이 없다', !/가격|시세|값이|오를|전망|예상|수익|기대|될 것|할 것/.test(allIns), (allIns.match(/.{8}(가격|시세|값이|오를|전망|예상|수익|기대|될 것|할 것).{8}/) || [''])[0]);
  const D = JSON.parse(fs.readFileSync(R + 'public/snapshot.json', 'utf8')), fx = D.health.facts, kp = D.ranges.all.kpi;
  t('핵심 한 줄의 숫자가 자료와 같다(처음 받은 비율 · 일반 사용자 몫 · 순매수)', sl[1].ins.indexOf((fx.new_wallets / fx.paid_wallets * 100).toFixed(1) + '%') >= 0 && sl[2].ins.indexOf((D.summary[0].lp_user_share * 100).toFixed(1) + '%') >= 0 && sl[3].ins.indexOf(kp.net_bought_total.toLocaleString('en-US') + '개') >= 0, [sl[1].ins, sl[2].ins, sl[3].ins]);
  t('1280×720: 아이콘 · 한 줄을 넣고도 장이 화면 안에 들어온다', sl.every((x) => x.over <= 0), sl.map((x) => x.over).join(' '));
  console.log(sl.map((x) => '   · ' + x.key + ': ' + x.ins).join('\n'));
  await A.ctx.close();
  A = await mk({ vp: { width: 1280, height: 720 }, rm: true, api: () => live((d) => { const hh = d.health; hh.links.find((l) => l.key === 'pay').status = 'warn'; hh.links.find((l) => l.key === 'demand').status = 'bad'; d.ranges.all.kpi.buy_total = d.ranges.all.kpi.sell_total * 0.4; d.ranges.all.kpi.net_bought_total = -1000; d.summary[0].lp_user_share = 0.02; }) });
  await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(400);
  const m = []; const n2c = await A.page.locator('[data-dk-dots] button').count();
  for (let i = 0; i < n2c; i++) { m.push(await A.page.evaluate(() => { const s = document.querySelector('.dk-slide'); return { key: s.getAttribute('data-dk-slide'), ins: (s.querySelector('.dk-ins-t') || {}).textContent || '', head: s.querySelector('.dk-h').textContent }; })); await A.page.keyboard.press('ArrowRight'); await A.page.waitForTimeout(220); }
  const mi = m.map((x) => x.ins).join(' ## ');
  t('판정이 바뀐 자료: 맞지 않는 한 줄은 나오지 않는다(받는 지갑이 늘 · 모두 소화 · 사용자 몫 · 순매수 문장 없음)', !/받는 지갑이 늘|모두 소화|함께 채운다|더 많이 사들여졌다|처음 받은 지갑/.test(mi) && m.every((x) => x.ins.length >= 8), m.map((x) => x.key + ': ' + x.ins).join(' | '));
  t('스크립트 오류 없음(발표 화면)', A.errs.length === 0, A.errs.slice(0, 2));
  await A.ctx.close();
  await browser.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
