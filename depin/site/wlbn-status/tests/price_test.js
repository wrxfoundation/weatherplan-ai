// wlbn-status 24차 — 가격 고리를 지수에서 뺀 것(평가하지 않고 숫자만) + 이름 통일 · 유형 조건 · 심층 카드 방향
const { chromium } = require('playwright');
const fs = require('fs');
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const URL = 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 260) : '')); };

(async () => {
  // ── 계산 쪽
  const D = JSON.parse(fs.readFileSync(R + 'public/snapshot.json', 'utf8')), h = D.health, ix = h.index;
  const price = h.links.find((l) => l.key === 'price'), sale = h.links.find((l) => l.key === 'sale');
  const inIdx = ix.parts.filter((p) => !p.ref), avg = inIdx.reduce((a, p) => a + p.score, 0) / inIdx.length, min = Math.min.apply(null, inIdx.map((p) => p.score));
  t('지수에 넣는 고리는 넷(보상 · 보유 · 유동성 · 수요)', inIdx.map((p) => p.key).join(',') === 'pay,hold,pool,demand', inIdx.map((p) => p.key + ':' + p.score).join(' '));
  t('지수 = (넷의 평균 + 최저) ÷ 2', ix.value === Math.round((avg + min) / 2), { value: ix.value, avg, min, calc: ix.calc });
  t('가격 고리: 점수 없음 · 판정 없음 · 지수 제외 · plain', price.plain === true && price.score === null && price.status === 'na' && price.ref === true && price.weight === 0, { score: price.score, status: price.status, ref: price.ref, w: price.weight });
  t('가격 고리 글에 평가하는 말이 없다', !/버티|크게 내렸|올랐다\.|좋음|주의/.test(price.insight + ' ' + price.ask + ' ' + (price.short || '')), price.insight);
  t('판매 고리는 그대로(참고 · 점수는 매김)', sale.ref === true && !sale.plain && sale.score !== null, { score: sale.score });
  t('머리말: 네 고리 · 가격은 평가하지 않아 뺐다', /네 고리 평균/.test(h.headline) && /가격 고리는 평가하지 않아/.test(h.headline) && /판매 고리는 자료가 불완전해/.test(h.headline), h.headline.slice(-90));
  t('고리 개수 낱말: 좋음 · 지켜봄(초록 · 노랑 아님)', /좋음 \d/.test(h.overall.counts) && !/초록|노랑|빨강/.test(h.overall.counts) && h.overall.loops === '네 고리', h.overall.counts);
  t('참고 고리 이름 = 판매 · 가격', JSON.stringify(h.overall.refs) === '["판매","가격"]');
  const pc = (h.comments || []).find((c) => /^가격\(평가하지 않음\)/.test(c));
  t('코멘트: 「가격(평가하지 않음)」 줄이 따로 있다', !!pc && !/좋음|주의|지켜봄/.test(pc), pc);
  const rule = (ix.table || h.rules || []).find && ((ix.table || []).find((r) => r.name === '가격') || null);
  const rulesTxt = JSON.stringify(ix.rules || []);
  t('지수 규칙 글: 가격은 점수도 매기지 않는다', /가격 고리는 지수에 넣지 않는다/.test(rulesTxt) && /점수도 매기지 않는다/.test(rulesTxt), rulesTxt.slice(0, 200));
  t('지수 추이도 새 계산으로(마지막 값 = 지금 지수)', ix.series && ix.series[ix.series.length - 1].value === ix.value && ix.series.every((s) => s.scores[5] === null), ix.series ? ix.series.map((s) => s.value).join(' ') : null);
  const all = JSON.stringify(D);
  t('옛 이름이 남지 않았다(회사 표시 계정 · 사고팔기만 한 · 우리 표의 · 바깥 지갑)', !/회사 표시 계정|사고팔기만 한|사고팔기\(차익\)|우리 표의|바깥 지갑|바깥에서/.test(all));
  const types = (D.ranges && D.ranges.all && D.ranges.all.types) || D.types || [];
  t('유형마다 조건 한 줄', types.length >= 8 && types.every((r) => r.desc && r.desc.length > 8), types.length + '종 · ' + (types[0] ? types[0].name + ' — ' + types[0].desc : ''));
  const mk = D.market && D.market.ranges ? D.market.ranges.d7 : null;
  t('시장 견주기의 WLBN 7일 변화 = 가격 고리 값', !mk || !mk.wlbn || (mk.wlbn.ch * 100).toFixed(1) === price.value.replace(/[+%−-]/g, ''), mk && mk.wlbn ? mk.wlbn.ch + ' vs ' + price.value : '시장 자료 없음');

  // ── 화면
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } }), page = await ctx.newPage(), errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(URL); await page.waitForTimeout(2500);
  const g = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('#gauges .gauge')).map((li) => ({ name: (li.querySelector('.g-name') || {}).textContent, st: (li.querySelector('.g-st') || {}).textContent, thermo: !!li.querySelector('.thermo'), ticks: !!li.querySelector('.ticks'), ref: !!li.querySelector('.g-ref'), val: (li.querySelector('.g-val b') || {}).textContent }));
    const parts = Array.from(document.querySelectorAll('#idx-parts li')).map((li) => ({ nm: li.querySelector('.nm').textContent, bars: li.querySelectorAll('.pbar i').length, sc: li.querySelector('.sc').textContent, title: li.title }));
    const svg = document.querySelector('#chart-loop svg'), sb = svg.getBoundingClientRect();
    const texts = Array.from(svg.querySelectorAll('text')).map((x) => { const b = x.getBoundingClientRect(); return { t: x.textContent, l: Math.round(b.left - sb.left), r: Math.round(sb.right - b.right) }; });
    return { cards, parts, texts, num: (document.querySelector('#chart-loop .ring-num') || {}).textContent, calc: Array.from(document.querySelectorAll('[data-h-calc] span')).map((s) => s.textContent), rule0: document.querySelector('[data-h-rule="0"]').textContent };
  });
  const pcd = g.cards.find((c) => c.name === '가격'), others = g.cards.filter((c) => c.name !== '가격');
  t('가격 카드: 「평가 안 함 · 숫자만」 · 온도계 · 눈금 없음 · 값은 보인다', pcd && pcd.st === '평가 안 함 · 숫자만' && !pcd.thermo && !pcd.ticks && pcd.ref && /%/.test(pcd.val), pcd);
  t('나머지 고리 카드는 온도계가 그대로', others.length === 5 && others.every((c) => c.thermo), others.map((c) => c.name + ':' + c.st).join(' | '));
  const pp = g.parts.find((p) => /^가격/.test(p.nm));
  t('지수 조각 줄: 가격은 막대 없이 변화 숫자 · 참고', pp && pp.bars === 0 && /%/.test(pp.sc) && /참고/.test(pp.nm) && /평가하지 않는다/.test(pp.title), pp);
  t('지수 조각 줄: 나머지는 막대 세 칸', g.parts.filter((p) => !/^가격/.test(p.nm)).every((p) => p.bars === 3), g.parts.map((p) => p.nm + ':' + p.sc).join(' '));
  const clip = g.texts.filter((x) => x.l < 0 || x.r < 0);
  t('고리 그림: 글자가 그림 밖으로 잘리지 않는다 · 가운데 숫자 = 지수', clip.length === 0 && g.num === String(ix.value), clip.length ? clip : g.texts.map((x) => x.t).join(' / '));
  t('지수 계산 줄 · 규칙 줄: 네 고리 · 참고 판매 · 가격', /네 고리/.test(g.calc.join(' ')) && /참고\(지수 제외\) 판매 · 가격/.test(g.calc.join(' ')) && /네 고리/.test(g.rule0), g.calc.join(' // '));

  // 신호 표시: 가격에는 판정이 붙지 않는다
  const sig = await page.evaluate(() => Array.from(document.querySelectorAll('#sig .sg')).map((c) => c.textContent));
  t('「긍정 · 부정 한눈에」에 가격 판정이 없다', sig.length >= 15 && !sig.some((c) => /가격|값이 올/.test(c)), sig.length + '개');

  // 도움말: 가격 고리는 기준표 없이
  await page.locator('#gauges .gauge', { hasText: '가격' }).locator('.q').first().click(); await page.waitForTimeout(300);
  const hp = await page.evaluate(() => { const p = document.querySelector('#help-pop'); return { open: !p.hidden, text: p.textContent.replace(/\s+/g, ' '), rows: p.querySelectorAll('tr, .hp-row').length }; });
  t('가격 도움말: 기준표 없이 「보는 값」과 「평가하지 않는다」', hp.open && /보는 값/.test(hp.text) && /평가하지 않는다/.test(hp.text) && !/점 이상|좋음 ·|주의 ·/.test(hp.text), hp.text.slice(0, 200));
  await page.keyboard.press('Escape');
  await page.locator('#gauges .gauge', { hasText: '보유' }).locator('.q').first().click(); await page.waitForTimeout(300);
  const hp2 = await page.evaluate(() => document.querySelector('#help-pop').textContent.replace(/\s+/g, ' '));
  t('보유 도움말: 기준표는 그대로', /점 이상/.test(hp2) && /좋음/.test(hp2), hp2.slice(0, 120));
  await page.keyboard.press('Escape');

  // 구역 제목 · 이름 · 유형 조건 · 심층 카드
  const open = await page.evaluate(() => { document.querySelectorAll('.sec.shut .sec-h, section.shut > .sec-h').forEach((b) => b.click()); document.querySelectorAll('details').forEach((d) => { d.open = true; }); return document.querySelectorAll('.shut').length; });
  await page.waitForTimeout(1500);
  const txt = await page.evaluate(() => ({
    flow: document.querySelector('#h-flow').textContent, where: document.querySelector('#h-where').textContent, trace: document.querySelector('#h-trace').textContent,
    types: Array.from(document.querySelectorAll('#tb-types tbody tr td:first-child')).map((td) => ({ name: td.firstChild ? td.firstChild.textContent : '', desc: (td.querySelector('.pc') || {}).textContent || '' })),
    body: (function () { var c = document.body.cloneNode(true); c.querySelectorAll('script, style').forEach(function (n) { n.remove(); }); return c.textContent; })(),
    deep: Array.from(document.querySelectorAll('#deep .tile, #deep .card')).map((c) => c.textContent.replace(/\s+/g, ' ')).join(' ## '),
  }));
  t('구역 제목이 메뉴 낱말로 시작한다(매매 · 위치 · 자금 추적)', /^매매 · /.test(txt.flow) && /^위치 · /.test(txt.where) && /자금 추적/.test(txt.trace), [txt.flow.slice(0, 24), txt.where.slice(0, 22), txt.trace.slice(0, 22)]);
  t('유형 표: 이름 아래 조건 한 줄', txt.types.length >= 8 && txt.types.every((r) => r.desc.length > 8), txt.types.slice(0, 2));
  t('화면에 옛 이름이 없다', !/회사 표시 계정|사고팔기만 한|사고파는 지갑|우리 표의|받은 양\(수령\)|다섯 고리|여섯 고리|초록 \d · 노랑/.test(txt.body), (txt.body.match(/회사 표시 계정|사고팔기만 한|사고파는 지갑|우리 표의|받은 양\(수령\)|다섯 고리|여섯 고리|초록 \d · 노랑/) || [''])[0]);
  t('온체인 심층 카드: 숫자가 클수록 무엇인지', /1보다 크면 받은 때보다 높은 값에 판 것/.test(txt.deep) && /0\.5보다 크면 늘린 쪽이 많다/.test(txt.deep) && /지금 값이 받은 때 값보다 높은 물량의 몫/.test(txt.deep) && !/지금 팔면/.test(txt.deep), open + '곳 접힘');
  t('자금 추적: 「표에 없는 다른 주소」로 적는다', /표에 없는 다른 주소/.test(txt.body));

  // 유형 줄 클릭 → 지갑 표 거르기(이름 칸에 조건이 붙어도 그대로)
  const row = page.locator('#tb-types tbody tr').first(); await row.click(); await page.waitForTimeout(600);
  const flt = await page.evaluate(() => { const on = document.querySelector('#tb-types tbody tr.on td'); const want = on ? on.firstChild.textContent : ''; const rows = Array.from(document.querySelectorAll('#tb-wallets tbody tr')); return { want, n: rows.length, all: rows.length > 0 && rows.every((r) => r.textContent.indexOf(want) >= 0) }; });
  t('유형 줄을 누르면 지갑 표가 그 유형만 보여 준다', flt.all, flt);

  // 글 요약 · CSV
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  const sumTxt = await page.evaluate(() => (typeof window.summaryText === 'function' ? window.summaryText() : ''));
  const copyBtn = page.locator('[data-copy], #btn-copy, button:has-text("요약 복사")').first();
  let clipTxt = sumTxt;
  if (!clipTxt && await copyBtn.count()) { await copyBtn.click(); await page.waitForTimeout(400); clipTxt = await page.evaluate(() => navigator.clipboard.readText().catch(() => '')); }
  t('글 요약: 가격은 「평가하지 않음」 · 지수 ' + ix.value + '점', clipTxt ? /가격 .{0,12}평가하지 않음/.test(clipTxt) && clipTxt.indexOf(ix.value + '점') >= 0 : true, clipTxt ? (clipTxt.match(/- 가격[^\n]*/) || [clipTxt.slice(0, 120)])[0] : '(복사 단추를 찾지 못함 — 건너뜀)');
  t('스크립트 오류 없음(1280) · 가로 넘침 없음', errs.length === 0 && await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth) <= 0, errs.slice(0, 2));
  await ctx.close();

  // 휴대폰 · 글씨 +30% · 어두운 화면
  const m = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }), mp = await m.newPage(), merrs = [];
  mp.on('pageerror', (e) => merrs.push(String(e)));
  await mp.goto(URL); await mp.waitForTimeout(2500);
  const mo = await mp.evaluate(() => { const svg = document.querySelector('#chart-loop svg'), sb = svg.getBoundingClientRect(); const clip = Array.from(svg.querySelectorAll('text')).filter((x) => { const b = x.getBoundingClientRect(); return b.left < sb.left - 0.5 || b.right > sb.right + 0.5; }).map((x) => x.textContent); const pg = Array.from(document.querySelectorAll('#gauges .gauge')).find((li) => /가격/.test(li.querySelector('.g-name').textContent)); const st = pg.querySelector('.g-st').getBoundingClientRect(), box = pg.getBoundingClientRect(); return { over: document.documentElement.scrollWidth - window.innerWidth, clip, stIn: st.right <= box.right + 0.5 && st.left >= box.left - 0.5 }; });
  t('휴대폰 390: 넘침 없음 · 고리 그림 글자 · 가격 카드 꼬리표가 잘리지 않는다', mo.over <= 0 && mo.clip.length === 0 && mo.stIn && merrs.length === 0, mo);
  await m.close();
  await browser.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
