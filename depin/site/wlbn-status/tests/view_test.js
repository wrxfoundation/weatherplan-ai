// 17차 점검: 글씨 크기 단계 · 어두운 화면 · 보고서(A4 인쇄 · PDF · CSV)
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const core = require(R + 'lib/core'); const S = require(R + 'lib/snapshot-state.json');
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2] || '';
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) pass += 1; else fail += 1; console.log((cond ? 'ok   ' : 'FAIL ') + name + (extra !== undefined ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); };
(async () => {
  if (OUT) fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const mk = async (w, h, scheme, dsf) => {
    const cx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme || 'light', deviceScaleFactor: dsf || 1, acceptDownloads: true }), p = await cx.newPage(), errs = [];
    p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', (e) => errs.push(String(e)));
    await p.route('**/api/data*', (r) => { const d = core.buildDatasets(JSON.parse(JSON.stringify(S)), {}); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(Object.assign({ ok: true, generated_at: new Date().toISOString(), ledger: S.ledger, info: { storage: 'blob' } }, d)) }); });
    await p.goto('http://localhost:4200/', { waitUntil: 'load' }); await p.waitForFunction(() => document.querySelector('#impact') && !document.querySelector('#impact').hidden); await p.waitForTimeout(800);
    await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
    return { p, errs, cx };
  };
  const over = (pg) => pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const fsOf = (pg, sel) => pg.evaluate((s) => parseFloat(getComputedStyle(document.querySelector(s)).fontSize), sel);
  const bg = (pg) => pg.evaluate(() => getComputedStyle(document.body).backgroundColor);

  // ── 글씨 크기
  let { p, errs, cx } = await mk(1280, 900);
  const base = { body: await fsOf(p, 'body'), note: await fsOf(p, '#impact .note'), h2: await fsOf(p, '#h-impact'), td: await fsOf(p, '#tb-impact td'), tick: await p.evaluate(() => { const t = document.querySelector('#chart-flow text, .chart svg text'); return t ? parseFloat(getComputedStyle(t).fontSize) : 0; }) };
  ok('기본: 글씨 기본 · 작게 단추는 꺼져 있다', (await p.locator('[data-fs-now]').innerText()) === '글씨 기본' && await p.locator('[data-fs-down]').isDisabled() && !(await p.locator('[data-fs-up]').isDisabled()));
  const steps = [];
  for (const pct of [10, 20, 30]) {
    await p.locator('[data-fs-up]').click(); await p.waitForTimeout(350);
    const r = { label: await p.locator('[data-fs-now]').innerText(), body: await fsOf(p, 'body'), note: await fsOf(p, '#impact .note'), td: await fsOf(p, '#tb-impact td'), over: await over(p), nav: await p.evaluate(() => { const n = document.querySelector('.nav'); return n.scrollWidth - n.clientWidth; }) };
    steps.push(r);
    ok('+' + pct + '%: 글자가 그만큼 커진다', r.label === '글씨 +' + pct + '%' && Math.abs(r.body / base.body - (1 + pct / 100)) < 0.01 && Math.abs(r.note / base.note - (1 + pct / 100)) < 0.01 && Math.abs(r.td / base.td - (1 + pct / 100)) < 0.01, r.body + 'px');
    ok('+' + pct + '%: 옆으로 넘치지 않는다', r.over <= 0, 'over ' + r.over + ' · nav ' + r.nav);
  }
  ok('+30%가 끝: 크게 단추가 꺼진다', await p.locator('[data-fs-up]').isDisabled());
  const tick30 = await p.evaluate(() => { const t = document.querySelector('.chart svg text'); return t ? parseFloat(getComputedStyle(t).fontSize) : 0; });
  ok('그림 속 글자도 커진다', base.tick > 0 && tick30 / base.tick > 1.25, base.tick + ' → ' + tick30);
  const chartOver = await p.evaluate(() => [...document.querySelectorAll('.chart svg')].filter((s) => s.getBoundingClientRect().width > 0).filter((s) => { const b2 = s.parentNode.getBoundingClientRect(), r = s.getBoundingClientRect(); return r.right > b2.right + 2; }).length);
  ok('+30%: 그림이 상자를 넘지 않는다', chartOver === 0, chartOver);
  if (OUT) { await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: OUT + '/fs30-top.png' }); await p.evaluate(() => { const e = document.querySelector('#impact'); window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 70); }); await p.waitForTimeout(200); await p.screenshot({ path: OUT + '/fs30-impact.png' }); }
  await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => document.querySelector('#impact') && !document.querySelector('#impact').hidden); await p.waitForTimeout(500);
  ok('다시 열어도 +30% 그대로', (await p.locator('[data-fs-now]').innerText()) === '글씨 +30%' && Math.abs((await fsOf(p, 'body')) / base.body - 1.3) < 0.01);
  for (let i = 0; i < 3; i++) { await p.locator('[data-fs-down]').click(); await p.waitForTimeout(120); }
  ok('작게로 기본까지 되돌린다', (await p.locator('[data-fs-now]').innerText()) === '글씨 기본' && Math.abs((await fsOf(p, 'body')) - base.body) < 0.01);

  // ── 어두운 화면
  const light = await bg(p);
  ok('처음은 밝은 화면(기기 설정 밝게)', (await p.locator('[data-theme-label]').innerText()) === '어둡게');
  await p.locator('[data-theme-toggle]').click(); await p.waitForTimeout(150);
  const dark = await bg(p);
  ok('누르면 어두운 화면', dark !== light && (await p.evaluate(() => document.documentElement.getAttribute('data-theme'))) === 'dark' && (await p.locator('[data-theme-label]').innerText()) === '밝게', light + ' → ' + dark);
  const contrast = await p.evaluate(() => { const lum = (c) => { const m = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; }; const cs = getComputedStyle(document.body), a = lum(cs.color), b2 = lum(cs.backgroundColor); return (Math.max(a, b2) + 0.05) / (Math.min(a, b2) + 0.05); });
  ok('어두운 화면에서 글자 대비', contrast >= 7, contrast.toFixed(1));
  if (OUT) { await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: OUT + '/dark-top.png' }); }
  await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => document.querySelector('#impact') && !document.querySelector('#impact').hidden); await p.waitForTimeout(400);
  ok('다시 열어도 어두운 화면', (await bg(p)) === dark);
  await p.locator('[data-theme-toggle]').click(); await p.waitForTimeout(150);
  ok('다시 누르면 밝은 화면 · 기기 설정과 같으면 따로 기억하지 않는다', (await bg(p)) === light && (await p.evaluate(() => document.documentElement.getAttribute('data-theme'))) === null);
  ok('오류 0 (밝은 기기)', errs.length === 0, errs.join(' | ').slice(0, 200));
  await p.close();
  // 기기 설정이 어두운 경우: 처음부터 어둡고, 누르면 밝게
  { const o = await mk(1280, 900, 'dark');
    ok('기기 설정이 어두우면 처음부터 어둡다', (await bg(o.p)) === dark && (await o.p.locator('[data-theme-label]').innerText()) === '밝게');
    await o.p.locator('[data-theme-toggle]').click(); await o.p.waitForTimeout(150);
    ok('어두운 기기에서도 밝게를 고를 수 있다', (await bg(o.p)) === light && (await o.p.evaluate(() => document.documentElement.getAttribute('data-theme'))) === 'light');
    ok('오류 0 (어두운 기기)', o.errs.length === 0); await o.p.close(); }

  // ── 보고서
  ({ p, errs, cx } = await mk(1280, 900));
  await p.evaluate(() => { window.__printed = 0; window.print = function () { window.__printed += 1; }; });
  await p.locator('[data-rpt] summary').click(); await p.waitForTimeout(100);
  ok('보고서 단추를 누르면 고를 것 셋', await p.locator('.menu-pop button').count() === 3 && await p.locator('.menu-pop').isVisible());
  // CSV
  const dl = p.waitForEvent('download'); await p.locator('[data-rpt-csv]').click(); const file = await dl, tmp = await file.path(), csv = fs.readFileSync(tmp, 'utf8');
  const lines = csv.replace(/^﻿/, '').split('\r\n');
  ok('CSV 파일 이름', /^wlbn-report-all-\d{4}-\d{2}-\d{2}\.csv$/.test(file.suggestedFilename()), file.suggestedFilename());
  ok('CSV 머리줄 · 줄 수', lines[0] === '구역,항목,세부,값,단위 · 비고' && lines.length > 120, lines.length + '줄');
  const secs = [...new Set(lines.slice(1).map((l) => l.split(',')[0]))];
  ok('CSV 구역', ['보고서', '지표 모아보기', '오늘의 현황', '일반 사용자 지갑', '시장 전체', '풀 · 가격', '생태계 기여 5단계', '지갑 유형별', '부정 쪽 지갑 자금 흐름'].every((x) => secs.includes(x)), secs.join(' / '));
  const d0 = core.buildDatasets(JSON.parse(JSON.stringify(S)), {}), k0 = d0.ranges.all.kpi;
  ok('CSV 값이 화면 자료와 같다(받은 양 · 판 양)', lines.includes('일반 사용자 지갑,받은 양,,' + k0.user_paid + ',WLBN') && lines.includes('일반 사용자 지갑,판 양,,' + k0.user_sold + ',WLBN'));
  ok('CSV에 ** 표시 · 전체 주소 없음', !csv.includes('**') && !/r[1-9A-HJ-NP-Za-km-z]{24,34}/.test(csv));
  ok('CSV를 받으면 메뉴가 닫힌다', !(await p.evaluate(() => document.querySelector('[data-rpt]').open)));
  if (OUT) fs.copyFileSync(tmp, OUT + '/' + file.suggestedFilename());
  // 인쇄(펴 둔 구역)
  const shutBefore = await p.evaluate(() => [...document.querySelectorAll('section.panel.shut')].map((x) => x.id));
  await p.locator('[data-rpt] summary').click(); await p.locator('[data-rpt-print="open"]').click(); await p.waitForTimeout(500);
  ok('인쇄 창을 한 번 부른다', await p.evaluate(() => window.__printed) === 1);
  const st = await p.evaluate(() => ({ rpt: document.documentElement.classList.contains('rpt'), theme: document.documentElement.getAttribute('data-theme'), w: Math.round(document.querySelector('main.page').getBoundingClientRect().width), head: document.querySelector('#rpt-head').innerText, bar: getComputedStyle(document.querySelector('.bar')).display, btns: [...document.querySelectorAll('.btn, .link, .fold, .q')].filter((e) => e.offsetParent !== null).length, shut: [...document.querySelectorAll('section.panel.shut')].map((x) => x.id) }));
  ok('보고서 틀: A4 폭 · 밝은 화면 · 단추 숨김', st.rpt && st.theme === 'light' && st.w === 706 && st.bar === 'none' && st.btns === 0, st.w + 'px · 단추 ' + st.btns);
  ok('보고서 머리: 제목 · 기준 · 기간 · 내부 현황용', st.head.includes('WLBN 운용현황 보고서') && st.head.includes('기준 ') && st.head.includes('전체') && st.head.includes('내부 현황용') && st.head.includes('펴 둔 구역'), st.head.replace(/\n/g, ' / ').slice(0, 120));
  ok('펴 둔 구역만: 접어 둔 구역은 그대로 접혀 있다', st.shut.join() === shutBefore.join(), st.shut.length + '곳');
  const fit = await p.evaluate(() => { const pg = document.querySelector('main.page').getBoundingClientRect(); const bad = [...document.querySelectorAll('main.page table, main.page svg, main.page .card, main.page .bc')].filter((e) => e.offsetParent !== null || e instanceof SVGElement).filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > pg.right + 2 || r.left < pg.left - 2); }); return bad.map((e) => (e.id || e.className.baseVal || e.className || e.tagName) + ':' + Math.round(e.getBoundingClientRect().right - pg.right)); });
  ok('표 · 그림 · 카드가 A4 폭을 넘지 않는다', fit.length === 0, fit.slice(0, 6).join(' '));
  await p.emulateMedia({ media: 'print' });
  const pdf1 = await p.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
  await p.emulateMedia({ media: 'screen' });
  const pages = (buf) => (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  ok('PDF(펴 둔 구역)가 만들어진다', pdf1.length > 50000 && pages(pdf1) >= 3, pages(pdf1) + '쪽 · ' + Math.round(pdf1.length / 1024) + 'KB');
  if (OUT) fs.writeFileSync(OUT + '/WLBN-운용현황-보고서-펴둔구역.pdf', pdf1);
  await p.evaluate(() => window.dispatchEvent(new Event('afterprint'))); await p.waitForTimeout(400);
  const back = await p.evaluate(() => ({ rpt: document.documentElement.classList.contains('rpt'), theme: document.documentElement.getAttribute('data-theme'), w: Math.round(document.querySelector('main.page').getBoundingClientRect().width), bar: getComputedStyle(document.querySelector('.bar')).display, zoom: [...document.querySelectorAll('table')].filter((t) => t.style.zoom).length, shut: [...document.querySelectorAll('section.panel.shut')].map((x) => x.id) }));
  ok('인쇄가 끝나면 화면이 되돌아온다', !back.rpt && back.theme === null && back.w > 900 && back.bar !== 'none' && back.zoom === 0 && back.shut.join() === shutBefore.join(), back.w + 'px');
  // 인쇄(전체)
  await p.locator('[data-rpt] summary').click(); await p.locator('[data-rpt-print="all"]').click(); await p.waitForTimeout(900);
  const all = await p.evaluate(() => ({ shut: document.querySelectorAll('section.panel.shut:not([hidden])').length, head: document.querySelector('#rpt-head').innerText, zoomed: [...document.querySelectorAll('table')].filter((t) => t.style.zoom).map((t) => t.id + ' ' + t.style.zoom) }));
  ok('전체: 접어 둔 구역을 모두 편다', all.shut === 0 && all.head.includes('전체 구역'), '줄인 표 ' + all.zoomed.length + '개');
  const fit2 = await p.evaluate(() => { const pg = document.querySelector('main.page').getBoundingClientRect(); return [...document.querySelectorAll('main.page table')].filter((e) => e.offsetParent !== null).filter((e) => e.getBoundingClientRect().right > pg.right + 2).map((e) => e.id + ':' + Math.round(e.getBoundingClientRect().right - pg.right)); });
  ok('전체: 넓은 표도 A4 폭에 맞춘다', fit2.length === 0, (fit2.join(' ') || all.zoomed.slice(0, 4).join(' · ')));
  await p.emulateMedia({ media: 'print' });
  const pdf2 = await p.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
  await p.emulateMedia({ media: 'screen' });
  ok('PDF(전체)가 만들어진다 · 쪽수가 더 많다', pages(pdf2) > pages(pdf1), pages(pdf2) + '쪽 · ' + Math.round(pdf2.length / 1024) + 'KB');
  if (OUT) fs.writeFileSync(OUT + '/WLBN-운용현황-보고서-전체.pdf', pdf2);
  await p.evaluate(() => window.dispatchEvent(new Event('afterprint'))); await p.waitForTimeout(400);
  ok('전체 인쇄 뒤에도 접어 둔 구역이 되돌아온다', (await p.evaluate(() => [...document.querySelectorAll('section.panel.shut')].map((x) => x.id))).join() === shutBefore.join());
  // 어두운 화면 · 큰 글씨로 보던 중에 찍어도 보고서는 밝게 · 기본 글씨, 끝나면 보던 대로
  await p.locator('[data-theme-toggle]').click(); await p.locator('[data-fs-up]').click(); await p.locator('[data-fs-up]').click(); await p.waitForTimeout(300);
  await p.evaluate(() => window.dispatchEvent(new Event('beforeprint'))); await p.waitForTimeout(300);
  const mid = await p.evaluate(() => ({ theme: document.documentElement.getAttribute('data-theme'), fs: getComputedStyle(document.documentElement).getPropertyValue('--fs').trim(), bg: getComputedStyle(document.body).backgroundColor }));
  ok('브라우저 메뉴로 인쇄해도 같은 틀(밝게 · 기본 글씨)', mid.theme === 'light' && mid.fs === '1' && mid.bg === 'rgb(255, 255, 255)', mid);
  await p.evaluate(() => window.dispatchEvent(new Event('afterprint'))); await p.waitForTimeout(300);
  const aft = await p.evaluate(() => ({ theme: document.documentElement.getAttribute('data-theme'), fs: getComputedStyle(document.documentElement).getPropertyValue('--fs').trim(), label: document.querySelector('[data-fs-now]').textContent }));
  ok('끝나면 보던 대로(어두운 화면 · +20%)', aft.theme === 'dark' && aft.fs === '1.2' && aft.label === '글씨 +20%', aft);
  ok('오류 0 (보고서)', errs.length === 0, errs.join(' | ').slice(0, 200));
  await p.close();

  // ── 휴대폰: 단추가 넘치지 않고, 가장 큰 글씨에서도 옆으로 밀리지 않는다
  for (const w of [390, 360]) {
    const o = await mk(w, 800);
    ok('휴대폰 ' + w + ': 넘침 0', await over(o.p) <= 0, String(await over(o.p)));
    for (let i = 0; i < 3; i++) { await o.p.locator('[data-fs-up]').click(); await o.p.waitForTimeout(200); }
    ok('휴대폰 ' + w + ' · +30%: 넘침 0', await over(o.p) <= 0, String(await over(o.p)));
    await o.p.locator('[data-rpt] summary').click(); await o.p.waitForTimeout(120);
    const pop = await o.p.evaluate(() => { const r = document.querySelector('.menu-pop').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), window.innerWidth]; });
    ok('휴대폰 ' + w + ': 보고서 메뉴가 화면 안에', pop[0] >= 0 && pop[1] <= pop[2], pop.join('/'));
    if (OUT && w === 390) { await o.p.evaluate(() => window.scrollTo(0, 0)); await o.p.screenshot({ path: OUT + '/phone-fs30-menu.png' }); }
    ok('휴대폰 ' + w + ': 오류 0', o.errs.length === 0, o.errs.join('|').slice(0, 120)); await o.p.close();
  }
  await b.close();
  console.log('\n통과 ' + pass + ' · 실패 ' + fail); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
