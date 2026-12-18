// 43차 점검: 보유 비중별 긍정 · 부정 (내부판 4200)
const { chromium } = require('playwright');
let pass = 0, fail = 0;
const t = (name, ok, info) => { if (ok) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + ' :: ' + JSON.stringify(info).slice(0, 400)); } };
(async () => {
  const b = await chromium.launch(), errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 900 } }), p = await c.newPage();
  p.on('pageerror', (e) => errs.push(String(e.message).slice(0, 200)));
  await p.goto('http://localhost:4200/', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
  const read = () => p.evaluate(() => {
    const rows = Array.from(document.querySelectorAll('#tb-impact-hold tbody tr')).map((tr) => { const n = (i) => +tr.cells[i].childNodes[0].textContent.replace(/[^\d]/g, ''); return { name: tr.cells[0].textContent, wallets: n(1), bal: n(2), pos: +tr.cells[3].textContent.replace(/[^\d]/g, ''), mid: +tr.cells[4].textContent.replace(/[^\d]/g, ''), neg: +tr.cells[5].textContent.replace(/[^\d]/g, ''), verdict: tr.cells[7].textContent.trim(), lamp: !!tr.cells[0].querySelector('svg.lamp') }; });
    const t5 = Array.from(document.querySelectorAll('#tb-impact tbody tr')).map((tr) => ({ name: tr.cells[0].textContent.trim(), wallets: +tr.cells[1].childNodes[0].textContent.replace(/[^\d]/g, '') }));
    const chips = Array.from(document.querySelectorAll('*')).filter((x) => x.children.length < 4 && /^(큰 보유|중간 보유|작은 보유|잔액 없음) 지갑\(/.test(x.textContent.trim())).length;
    return { rows, t5, notes: document.querySelectorAll('#impact-hold-notes li').length, chips, help: !!document.querySelector('[data-help="c:hold"]') };
  });
  for (const rk of ['all', 'd30', 'd7']) {
    if (rk !== 'all') { await p.evaluate((k) => { const bt = document.querySelector('[data-range="' + k + '"]'); bt && bt.click(); }, rk); await p.waitForTimeout(900); }
    const v = await read(), by = {}; v.t5.forEach((r) => { by[r.name] = r.wallets; });
    const sum = (f) => v.rows.reduce((a, r) => a + r[f], 0), posT = (by['매우 긍정'] || 0) + (by['긍정'] || 0), negT = (by['부정'] || 0) + (by['매우 부정'] || 0), all = v.t5.reduce((a, r) => a + r.wallets, 0);
    t(rk + ': 구간 줄이 있고 줄마다 신호 등 · 판정', v.rows.length >= 2 && v.rows.every((r) => r.lamp && /^(긍정|부정|지켜봄)$/.test(r.verdict)), v.rows);
    t(rk + ': 구간 합 = 5단계 합(지갑 · 긍정 쪽 · 부정 쪽)', sum('wallets') === all && sum('pos') === posT && sum('neg') === negT && sum('pos') + sum('mid') + sum('neg') === all, { w: [sum('wallets'), all], pos: [sum('pos'), posT], neg: [sum('neg'), negT] });
    t(rk + ': 판정 = 긍정 쪽 vs 부정 쪽 지갑 수', v.rows.every((r) => r.verdict === (r.pos > r.neg ? '긍정' : r.neg > r.pos ? '부정' : '지켜봄')), v.rows.map((r) => [r.pos, r.neg, r.verdict]));
    t(rk + ': 잔액 없음 구간의 잔액은 0 · 구간 순서는 큰 보유부터', (!v.rows.some((r) => /잔액 없음/.test(r.name)) || v.rows.filter((r) => /잔액 없음/.test(r.name))[0].bal === 0) && /큰 보유|중간 보유/.test(v.rows[0].name), v.rows.map((r) => r.name));
    t(rk + ': 요약 줄 = 구간 수 · 모아보기 칩 · 도움말', v.notes === v.rows.length && v.chips >= v.rows.length && v.help, [v.notes, v.chips, v.help]);
  }
  // 보고서 CSV 에 들어가나
  const csv = await p.evaluate(async () => { const btn = Array.from(document.querySelectorAll('button')).filter((x) => /CSV/.test(x.textContent) && x.closest('[data-rpt], .rpt-menu, details'))[0]; return !!btn; });
  t('보고서 CSV 단추가 있다(내용은 코드 점검)', csv, csv);
  // 휴대폰
  const m = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), q = await m.newPage(); q.on('pageerror', (e) => errs.push(String(e.message).slice(0, 200)));
  await q.goto('http://localhost:4200/', { waitUntil: 'networkidle' }); await q.waitForTimeout(1200);
  const mv = await q.evaluate(() => { document.getElementById('tb-impact-hold').scrollIntoView(); const t = document.getElementById('tb-impact-hold'); return { over: document.documentElement.scrollWidth - window.innerWidth, card: t.classList.contains('tcard'), w: t.getBoundingClientRect().width }; });
  t('휴대폰: 가로 넘침 없음 · 줄마다 카드', mv.over <= 0 && mv.card && mv.w <= 390, mv);
  t('스크립트 오류 없음', errs.length === 0, errs);
  console.log(fail ? 'FAILED ' + fail + ' / ' + (pass + fail) : 'ALL PASS ' + pass);
  await b.close();
})();
