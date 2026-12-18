// wlbn-status 18차 — 전체 풀 유동성(두 풀 · 양쪽, RLUSD 환산) 점검
// 쓰는 법: node liq_test.js <캡처 폴더>
const { chromium } = require('playwright');
const fs = require('fs');
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const core = require(R + 'lib/core');
const OUT = process.argv[2] || '/tmp';
const URL = 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + extra : '')); };
const num = (x) => Number(String(x).replace(/[^0-9.\-]/g, ''));

(async () => {
  const S = JSON.parse(fs.readFileSync(R + 'lib/snapshot-state.json', 'utf8'));
  const data = core.buildDatasets(JSON.parse(JSON.stringify(S)), {});
  const s = data.summary[0], d = data.daily, last = d[d.length - 1];

  // ── 계산
  t('요약: 전체 = 풀별 합', s.pool_liq === s.pool_liq_r + s.pool_liq_x, s.pool_liq + ' = ' + s.pool_liq_r + ' + ' + s.pool_liq_x);
  t('요약: WLBN/RLUSD 풀 = 풀의 RLUSD × 2', s.pool_liq_r === s.pool_r_rlusd * 2, s.pool_liq_r);
  t('요약: WLBN/XRP 풀 ≈ 풀의 XRP × XRP 값 × 2', Math.abs(s.pool_liq_x - s.pool_x_xrp * s.xrp_rate_rlusd * 2) < s.pool_liq_x * 0.0002, s.pool_liq_x + ' vs ' + Math.round(s.pool_x_xrp * s.xrp_rate_rlusd * 2));
  t('요약: RLUSD · XRP 쪽 = 전체의 절반', Math.abs(s.pool_side_rlusd * 2 - s.pool_liq) <= 1, s.pool_side_rlusd);
  t('요약: WLBN 쪽(가격으로 환산)도 전체의 절반', Math.abs((s.pool_r_wlbn + s.pool_x_wlbn) * s.price_rlusd - s.pool_liq / 2) < s.pool_liq * 0.001, Math.round((s.pool_r_wlbn + s.pool_x_wlbn) * s.price_rlusd));
  t('사이트가 알려 준 값과 0.1% 안', s.pool_value_rlusd > 0 && Math.abs(s.pool_liq / s.pool_value_rlusd - 1) < 0.001, s.pool_liq + ' vs 사이트 ' + s.pool_value_rlusd);
  t('마지막 날 줄 = 요약', last.pool_liq === s.pool_liq && last.pool_liq_r === s.pool_liq_r && last.pool_liq_x === s.pool_liq_x, last.pool_liq);
  const withLiq = d.filter((r) => r.pool_liq !== null);
  t('날짜별: 값이 있는 날은 전체 = 풀별 합', withLiq.length > 20 && withLiq.every((r) => r.pool_liq === r.pool_liq_r + r.pool_liq_x), withLiq.length + '일');
  t('날짜별: 풀이 없던 날은 빈 값', d.filter((r) => r.pool_r_rlusd === null).every((r) => r.pool_liq === null));
  t('유동성 고리 점수는 그대로', (data.health.links.filter((l) => l.key === 'pool')[0] || {}).value === '+69.3%', (data.health.links.filter((l) => l.key === 'pool')[0] || {}).value);

  // ── 화면
  const browser = await chromium.launch();
  const mk = async (w, h, scale) => { const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale || 1 }); const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e))); await page.goto(URL, { waitUntil: 'networkidle' }); await page.waitForSelector('[data-bv="pool"]'); await page.waitForTimeout(500); return { page, errs, ctx }; };
  const A = await mk(1280, 900, 2), page = A.page;
  const card = await page.evaluate(() => { const v = document.querySelector('[data-bv="pool"]'), c = v.closest('.bc'); return { title: c.querySelector('.bc-h a').textContent.replace(/^(긍정|지켜봄|부정) — /, ''), val: v.childNodes[0].textContent, unit: v.querySelector('small').textContent, sub: c.querySelector('.bc-s').textContent, svg: !!c.querySelector('svg path'), order: Array.from(document.querySelectorAll('#board .bc:not([hidden]) [data-bv]')).map((e) => e.getAttribute('data-bv')).slice(0, 4).join(',') }; });
  t('카드 제목이 「전체 풀 유동성」', card.title === '전체 풀 유동성', card.title);
  t('카드 값 = 전체 풀 유동성', num(card.val) === s.pool_liq && card.unit === 'RLUSD 환산', card.val + ' ' + card.unit);
  t('카드 아랫줄에 풀별 값 두 개', card.sub.indexOf(s.pool_liq_r.toLocaleString('en-US')) >= 0 && card.sub.indexOf(s.pool_liq_x.toLocaleString('en-US')) >= 0, card.sub);
  t('카드에 그림이 있다', card.svg);
  t('카드 자리는 그대로(둘째)', card.order === 'price,pool,demand,run', card.order);
  t('화면에 「풀 깊이」가 남아 있지 않다', !(await page.evaluate(() => document.body.textContent.indexOf('풀 깊이') >= 0)));

  await page.evaluate(() => { location.hash = '#pool'; }); await page.waitForTimeout(700);
  const sec = await page.evaluate(() => {
    const q = (x) => document.querySelector(x), sp = q('#pool .card.span');
    const subs = Array.from(document.querySelector('#pool .tiles').querySelectorAll('.card')).map((c) => c.textContent.replace(/\s+/g, ' ').trim());
    const fig = q('#chart-liq'), paths = fig ? fig.querySelectorAll('svg path[fill="none"]').length : 0, ends = fig ? Array.from(fig.querySelectorAll('svg text.end')).map((e) => e.textContent) : [];
    const note = Array.from(document.querySelectorAll('#pool .note')).map((n) => n.textContent).filter((x) => x.indexOf('전체 풀 유동성') >= 0)[0] || '';
    const r = sp.getBoundingClientRect(), tr = q('#pool .tiles').getBoundingClientRect();
    return { hidden: sp.hidden, big: sp.querySelector('.big').textContent.replace(/\s+/g, ' '), subs, paths, ends, note, spanFull: Math.abs(r.width - tr.width) < 2, cards: document.querySelector('#pool .tiles').querySelectorAll('.card').length, over: document.documentElement.scrollWidth - window.innerWidth };
  });
  t('풀 구역 맨 위 카드에 전체 값', !sec.hidden && num(sec.big) === s.pool_liq, sec.big);
  t('맨 위 카드에 풀별 값과 RLUSD · XRP 쪽', sec.subs[0].indexOf(s.pool_liq_r.toLocaleString('en-US')) >= 0 && sec.subs[0].indexOf(s.pool_liq_x.toLocaleString('en-US')) >= 0 && sec.subs[0].indexOf(s.pool_side_rlusd.toLocaleString('en-US')) >= 0, sec.subs[0]);
  t('맨 위 카드는 한 줄을 다 쓴다 · 카드 셋', sec.spanFull && sec.cards === 3);
  t('풀별 카드에 「양쪽 합쳐」', sec.subs[1].indexOf('양쪽 합쳐 ' + s.pool_liq_r.toLocaleString('en-US')) >= 0 && sec.subs[2].indexOf('양쪽 합쳐 ' + s.pool_liq_x.toLocaleString('en-US')) >= 0, sec.subs[1] + ' | ' + sec.subs[2]);
  t('흐름 그림: 선 셋 · 끝 값 셋', sec.paths === 3 && sec.ends.length === 3 && num(sec.ends[0]) === s.pool_liq, sec.paths + ' · ' + sec.ends.join(' / '));
  t('기준 설명에 사이트와 같은 기준 · 사이트 값', sec.note.indexOf('같은 기준') >= 0 && sec.note.indexOf(s.pool_value_rlusd.toLocaleString('en-US')) >= 0 && sec.note.indexOf('절반은 WLBN') >= 0, sec.note.slice(0, 120));
  t('가로 넘침 없음(1280)', sec.over <= 0, sec.over);
  await page.locator('#pool').screenshot({ path: OUT + '/liq-pool-1280.png' });
  await page.evaluate(() => { location.hash = '#board'; window.scrollTo(0, 0); }); await page.waitForTimeout(500);
  await page.locator('#board').screenshot({ path: OUT + '/liq-board-1280.png' });

  // 그림 위에 마우스: 풀별 값이 같이 나온다
  const cb = page.locator('[data-chart="b_pool"]'); await cb.scrollIntoViewIfNeeded(); const bb = await cb.boundingBox();
  await page.mouse.move(bb.x + bb.width * 0.5, bb.y + bb.height * 0.5); await page.mouse.move(bb.x + bb.width * 0.9, bb.y + bb.height * 0.5); await page.waitForTimeout(250);
  const tip = await page.evaluate(() => { const tp = Array.from(document.querySelectorAll('.tip')).filter((x) => !x.hidden)[0]; return tp ? tp.textContent.replace(/\s+/g, ' ') : ''; });
  await page.locator('#board .bc', { has: page.locator('[data-bv="pool"]') }).screenshot({ path: OUT + '/liq-card-tip.png' }); await page.mouse.move(5, 5);
  t('카드 그림 풀이에 풀별 값', tip.indexOf('WLBN/XRP 풀') >= 0 && tip.indexOf('WLBN/RLUSD 풀') >= 0, tip.slice(0, 120));

  // 기간을 바꿔도 값이 맞는다(7일)
  const b7 = await page.evaluate(async () => { const b = Array.from(document.querySelectorAll('[data-range]')).filter((x) => x.getAttribute('data-range') === 'd7')[0]; if (b) b.click(); await new Promise((z) => setTimeout(z, 500)); const v = document.querySelector('[data-bv="pool"]'); return { has: !!b, val: v.childNodes[0].textContent, sub: v.closest('.bc').querySelector('.bc-s').textContent }; });
  t('기간 7일: 카드 값 그대로 · 첫날 대비 배수', b7.has && num(b7.val) === s.pool_liq && /첫날의 [0-9.]+배/.test(b7.sub), b7.val + ' · ' + b7.sub);

  // 글 요약 · 보고서 CSV · 날짜별 표
  await page.evaluate(() => { window.scrollTo(0, 0); const m = document.querySelector('details[data-rpt]'); m.open = true; }); await page.waitForTimeout(200);
  const dl = page.waitForEvent('download'); await page.locator('[data-rpt-csv]').click(); const file = await dl, txt = fs.readFileSync(await file.path(), 'utf8');
  fs.writeFileSync(OUT + '/' + file.suggestedFilename(), txt);
  t('보고서 CSV에 전체 풀 유동성 네 줄', (txt.match(/전체 풀 유동성/g) || []).length >= 5 && txt.indexOf(String(s.pool_liq)) >= 0 && txt.indexOf('이 가운데 RLUSD · XRP 쪽') >= 0, (txt.match(/전체 풀 유동성/g) || []).length + '곳');
  const daily = await page.evaluate(async () => { const dt = document.querySelector('#tb-daily').closest('details'); dt.open = true; dt.dispatchEvent(new Event('toggle')); await new Promise((z) => setTimeout(z, 300)); const hs = Array.from(document.querySelectorAll('#tb-daily thead th')).map((x) => x.textContent); const i = hs.indexOf('전체 풀 유동성'); const row = document.querySelector('#tb-daily tbody tr'); return { i, n: hs.length, cell: i >= 0 && row ? row.cells[i].textContent : '', rpt: i >= 0 ? document.querySelectorAll('#tb-daily thead th')[i].classList.contains('x-rpt') : null }; });
  t('날짜별 표에 전체 풀 유동성 열(보고서에서는 뺌)', daily.i >= 0 && num(daily.cell) === s.pool_liq && daily.rpt === true, daily.i + '/' + daily.n + ' · ' + daily.cell);
  t('스크립트 오류 없음(1280)', A.errs.length === 0, A.errs.join(' | '));
  await A.ctx.close();

  // 휴대폰 · 어두운 화면 · 큰 글씨
  const B = await mk(390, 844, 2);
  await B.page.evaluate(() => { location.hash = '#pool'; }); await B.page.waitForTimeout(700);
  const mob = await B.page.evaluate(() => ({ over: document.documentElement.scrollWidth - window.innerWidth, cards: Array.from(document.querySelector('#pool .tiles').querySelectorAll('.card')).map((c) => Math.round(c.getBoundingClientRect().width)), clip: Array.from(document.querySelector('#pool .tiles').querySelectorAll('.card *')).filter((e) => e.scrollWidth > e.clientWidth + 1 && e.children.length === 0).length }));
  t('휴대폰 390: 가로 넘침 · 잘림 없음', mob.over <= 0 && mob.clip === 0, JSON.stringify(mob));
  await B.page.locator('#pool .tiles').first().screenshot({ path: OUT + '/liq-pool-390.png' });
  await B.page.evaluate(() => { location.hash = '#board'; }); await B.page.waitForTimeout(500);
  const mc = await B.page.evaluate(() => { const c = document.querySelector('[data-bv="pool"]').closest('.bc'); c.scrollIntoView({ block: 'center' }); const s2 = c.querySelector('.bc-s'); return { over: s2.scrollWidth - s2.clientWidth, h: Math.round(s2.getBoundingClientRect().height) }; });
  t('휴대폰 390: 카드 아랫줄이 잘리지 않는다', mc.over <= 1, JSON.stringify(mc));
  await B.page.locator('#board .bc', { has: B.page.locator('[data-bv="pool"]') }).screenshot({ path: OUT + '/liq-card-390.png' });
  t('스크립트 오류 없음(390)', B.errs.length === 0, B.errs.join(' | '));
  await B.ctx.close();

  const D = await mk(1280, 900, 2);
  await D.page.evaluate(() => { document.querySelector('[data-theme-toggle]').click(); const up = document.querySelector('[data-fs-up]'); up.click(); up.click(); up.click(); location.hash = '#pool'; }); await D.page.waitForTimeout(900);
  const dk = await D.page.evaluate(() => ({ theme: document.documentElement.getAttribute('data-theme'), fs: getComputedStyle(document.documentElement).getPropertyValue('--fs').trim(), over: document.documentElement.scrollWidth - window.innerWidth, ends: Array.from(document.querySelectorAll('#chart-liq svg text.end')).map((e) => e.textContent).length }));
  t('어두운 화면 · 글씨 +30%: 넘침 없음 · 그림 그려짐', dk.theme === 'dark' && dk.over <= 0 && dk.ends === 3, JSON.stringify(dk));
  await D.page.locator('#pool').screenshot({ path: OUT + '/liq-pool-dark-fs30.png' });
  await D.ctx.close();

  await browser.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
