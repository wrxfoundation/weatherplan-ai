// wlbn-status 19차 — 신호 표시(긍정 · 지켜봄 · 부정) 점검
// 쓰는 법: node tone_test.js <캡처 폴더>
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp';
const URL = 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(extra).slice(0, 220) : '')); };
const snap = JSON.parse(fs.readFileSync('/home/user/weatherplan-ai/depin/site/wlbn-status/public/snapshot.json', 'utf8'));

(async () => {
  const browser = await chromium.launch();
  const mk = async (w, h, scale) => { const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale || 1, acceptDownloads: true }); const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e))); await page.goto(URL, { waitUntil: 'networkidle' }); await page.waitForSelector('#sig .sg'); await page.waitForTimeout(500); return { page, errs, ctx }; };
  const A = await mk(1280, 900, 2), page = A.page;
  const openAll = () => page.evaluate(() => { const a = document.querySelector('[data-fold-all]'); if (a && a.textContent.indexOf('펴기') >= 0) a.click(); });

  // ── 한눈에
  const sig = await page.evaluate(() => Array.from(document.querySelectorAll('#sig .sig-row')).map((r) => ({ t: r.getAttribute('data-sig'), n: +r.querySelector('.sig-h b').textContent, lamp: (r.querySelector('.sig-h .lamp').getAttribute('class') || ''), items: Array.from(r.querySelectorAll('.sg')).map((a) => ({ key: a.getAttribute('data-sg'), text: a.textContent, href: a.getAttribute('href'), title: a.title })) })));
  t('한눈에: 세 줄(긍정 · 지켜봄 · 부정) 순서', sig.map((r) => r.t).join(',') === 'ok,warn,bad');
  t('한눈에: 줄마다 개수 = 칩 수', sig.every((r) => r.n === r.items.length), sig.map((r) => r.t + ' ' + r.n).join(' · '));
  t('한눈에: 줄 머리의 등이 그 신호 색', sig.every((r) => r.lamp.indexOf('st-' + r.t) >= 0));
  const all = [].concat(...sig.map((r) => r.items.map((x) => Object.assign({ t: r.t }, x)))), by = {}; all.forEach((x) => { by[x.key] = x; });
  t('한눈에: 칩마다 가는 구역 · 기준 설명', all.length >= 15 && all.every((x) => /^#[a-z]+$/.test(x.href) && x.title.length > 10), all.length + '개');
  const h = snap.health, st = (k) => { const l = h.links.concat(h.reserves).filter((x) => x.key === k)[0]; return l ? (l.ref && l.status === 'bad' ? 'warn' : l.status) : null; };
  t('고리 판정을 그대로(보상 · 보유 · 유동성 · 수요)', ['pay', 'hold', 'pool', 'demand'].every((k) => by['h_' + k] && by['h_' + k].t === st(k)), ['pay', 'hold', 'pool', 'demand'].map((k) => k + ':' + (by['h_' + k] || {}).t).join(' '));
  t('운용 점검 판정을 그대로', ['payrun', 'buyrun', 'cover'].every((k) => by['h_' + k] && by['h_' + k].t === st(k)));
  t('지수에서 뺀 고리(판매)는 지켜봄까지만', by.h_sale && by.h_sale.t === 'warn' && by.h_sale.text.indexOf('(참고)') >= 0, by.h_sale && by.h_sale.t + ' ' + by.h_sale.text);
  t('선순환 지수 = 종합 판정', by.idx && by.idx.t === h.index.status, by.idx && by.idx.t);
  t('가격은 평가하지 않는다: 가격 고리 · 가격 변화 · 시장 대비 칩이 없다', !by.h_price && !by.priceP && !by.mkt7 && !by.mktOpen && !all.some((x) => /가격|시장 대비/.test(x.text) || x.href === '#market'), all.filter((x) => /가격|시장/.test(x.text)).map((x) => x.text).join(' | ') || '없음');
  const k = snap.ranges.all.kpi;
  t('받은 양 가운데 판 비율 28.7% → 긍정(50% 이하)', k.user_sold_share <= 0.5 && by.holdP && by.holdP.t === 'ok', by.holdP && by.holdP.text);
  t('bot 비중 60.7% → 지켜봄', by.botP && by.botP.t === 'warn', by.botP && by.botP.text);
  t('부정 쪽 지갑 · 거래소로 보낸 지갑 → 부정', by.negW && by.negW.t === 'bad' && by.cashout && by.cashout.t === 'bad', (by.negW || {}).text + ' / ' + (by.cashout || {}).text);
  t('기준이 없는 지표는 넣지 않는다(판 물량 비율 카드 · 회사 계정 등)', !by.deepSopr && !all.some((x) => x.href === '#accounts' || x.href === '#where' || x.href === '#facts'));

  // ── 지갑 수는 비율과 같이(21차)
  const im = snap.ranges.all.impact, wAll = snap.ranges.all.wallets.length;
  t('부정 쪽 지갑 칩: 수 + 지갑 비율 + 가져간 돈 비율', /24곳\(12\.6%\)/.test(by.negW.text) && /가져간 돈의 4\.5%/.test(by.negW.text), by.negW.text);
  t('거래소로 보낸 지갑 칩: 수 + 지갑 비율 + 가져간 돈 비율', /8곳\(4\.2%\)/.test(by.cashout.text) && /가져간 돈의 2\.6%/.test(by.cashout.text), by.cashout.text);
  t('긍정 쪽 지갑 칩도 같은 꼴(수 + 비율 + 잔액 비율)', /79곳\(41\.4%\)/.test(by.posW.text) && /잔액의 99\.6%/.test(by.posW.text), by.posW.text);
  const sumTxt = await page.evaluate(() => { const o = {}; document.querySelectorAll('[data-sum]').forEach((e) => { o[e.getAttribute('data-sum')] = e.textContent; }); return o; });
  t('한 줄 요약(모아보기): 긍정 쪽 · 부정 쪽 지갑 수에 비율', /긍정 쪽 지갑 79곳\(41\.4%\)/.test(sumTxt.board) && /부정 쪽 24곳\(12\.6%\)/.test(sumTxt.board), sumTxt.board);
  t('한 줄 요약(기여 5단계): 부정 쪽 비율 · 가져간 돈 비율', /매우 부정 5곳\(부정 쪽 12\.6% · 가져간 돈의 4\.5%\)/.test(sumTxt.impact) && /긍정 39곳\(긍정 쪽 41\.4%\)/.test(sumTxt.impact), sumTxt.impact);
  t('한 줄 요약(자금 추적): 부정 쪽 24곳에 지갑 · 돈 비율', /부정 쪽 24곳\(지갑의 12\.6% · 가져간 돈의 4\.5%\)/.test(sumTxt.trace), sumTxt.trace.slice(0, 80));

  // ── 구역 머리 개수
  const secs = await page.evaluate(() => { const o = {}; document.querySelectorAll('section.panel').forEach((s) => { const b = s.querySelector('.sec-h .sec-tn'); o[s.id] = b ? Array.from(b.children).map((x) => x.className.replace('st-', '') + x.textContent).join(' ') : null; }); return o; });
  const cnt = (sec, tt) => all.filter((x) => x.href === '#' + sec && x.t === tt).length, want = (sec) => ['ok', 'warn', 'bad'].map((tt) => (cnt(sec, tt) ? tt + cnt(sec, tt) : '')).filter(Boolean).join(' ');
  t('구역 머리: 구역마다 그 구역 신호 개수', ['today', 'market', 'sum', 'flow', 'daily', 'pool', 'impact', 'trace', 'deep', 'wallets'].every((id) => secs[id] === want(id)), Object.keys(secs).map((id) => id + '[' + secs[id] + ']').join(' '));
  t('구역 머리: 모아보기에는 전체 개수', secs.board === sig.map((r) => r.t + r.n).join(' '), secs.board);
  t('구역 머리: 신호가 없는 구역은 비움', secs.accounts === '' && secs.where === '' && secs.notes === '');
  const folded = await page.evaluate(() => { const s = document.querySelector('#deep'); return { shut: s.classList.contains('shut'), vis: !!s.querySelector('.sec-h .sec-tn').offsetParent }; });
  t('접어 둔 구역에서도 개수가 보인다', folded.shut && folded.vis, JSON.stringify(folded));

  // ── 모아보기 카드
  const cards = await page.evaluate(() => { const o = {}; document.querySelectorAll('#board .bc').forEach((c) => { const key = c.querySelector('[data-bv]').getAttribute('data-bv'), l = c.querySelector('.bc-h .tn .lamp'); o[key] = { lamp: l ? l.getAttribute('class').replace('lamp st-', '') : '', val: c.querySelector('.bc-v').className.replace('bc-v', '').trim().replace('st-', ''), sub: Array.from(c.querySelectorAll('.bc-s [class^="t-"]')).map((x) => x.className + ':' + x.textContent).join('|'), vh: (c.querySelector('.bc-h .vh') || {}).textContent || '' }; }); return o; });
  t('카드: 제목 앞 등과 값의 색이 같다', Object.keys(cards).every((key) => cards[key].lamp === cards[key].val), Object.keys(cards).map((key) => key + ':' + (cards[key].lamp || '-')).join(' '));
  t('카드: 유동성 긍정 · 수요 긍정 · 되돌린 돈 긍정', cards.pool.lamp === 'ok' && cards.demand.lamp === 'ok' && cards.money.lamp === 'ok');
  t('카드: 가격 카드에는 등도 값의 색도 숫자 색도 없다', cards.price.lamp === '' && cards.price.val === '' && cards.price.sub === '' && cards.price.vh === '', JSON.stringify(cards.price));
  t('카드: 판정이 없는 카드에는 등이 없다(하루 받은 양 · 5단계)', cards.flow.lamp === '' && cards.tier.lamp === '');
  t('카드 아랫줄: 숫자에 신호 색(bot 비중 · 유동성 배수)', cards.demand.sub.indexOf('t-warn:bot 60.7%') >= 0 && cards.pool.sub.indexOf('t-ok:4.6배') >= 0, cards.demand.sub + ' / ' + cards.pool.sub);
  t('카드 아랫줄: 긍정 쪽 · 부정 쪽 낱말에 색', cards.tier.sub.indexOf('t-bad:부정 쪽') >= 0 && cards.tier.sub.indexOf('t-ok:긍정 쪽') >= 0, cards.tier.sub);
  t('카드: 등 옆에 읽어 주는 말(색만으로 가리지 않음)', cards.idx.vh.indexOf('지켜봄') >= 0 && cards.pool.vh.indexOf('긍정') >= 0, cards.idx.vh + '/' + cards.pool.vh);

  // ── 구역 한 줄 요약 · 코멘트 목록 · 글 속 숫자
  const sums = await page.evaluate(() => { const o = {}; document.querySelectorAll('[data-sum]').forEach((e) => { o[e.getAttribute('data-sum')] = Array.from(e.querySelectorAll('[class^="t-"]')).map((x) => x.className.replace('t-', '') + ':' + x.textContent).join('|'); }); return o; });
  t('한 줄 요약: 지수 · 상태 이름에 색', sums.today.indexOf('warn:66점') >= 0 && sums.today.indexOf('warn:지켜봄') >= 0 && sums.today.indexOf('warn:보유 46점') >= 0, sums.today);
  t('한 줄 요약: 5단계 낱말(매우 긍정 … 매우 부정)에 색', ['ok:매우 긍정', 'ok:긍정', 'bad:부정', 'bad:매우 부정'].every((x) => ('|' + sums.impact + '|').indexOf('|' + x + '|') >= 0) && sums.impact.indexOf('보통') < 0, sums.impact);
  t('한 줄 요약: 판 비율 · bot 비중 · 쏠림에 색, 시장 · 가격 숫자에는 색 없음', sums.market === '' && sums.pool.indexOf('%') < 0 && sums.sum.indexOf('ok:28.7%') >= 0 && sums.flow.indexOf('warn:60.7%') >= 0 && sums.wallets.indexOf('warn:66.9%') >= 0, [sums.market, sums.sum, sums.flow, sums.wallets].join(' / '));
  await openAll(); await page.waitForTimeout(900);
  const lists = await page.evaluate(() => { const o = {}; ['brief-list', 'm-notes', 'insights', 'flow-cap', 'impact-notes', 'trace-comment', 'trace-notes', 'd-notes', 'wconc', 'type-scale'].forEach((id) => { o[id] = Array.from(document.querySelectorAll('#' + id + ' > li')).map((li) => ({ t: li.className.replace('tn-', ''), lamp: !!li.querySelector(':scope > .tn .lamp'), head: (li.querySelector(':scope > b') || {}).textContent || '', col: li.querySelector(':scope > b') ? getComputedStyle(li.querySelector(':scope > b')).color : '', mark: getComputedStyle(li).listStyleType })); }); return o; });
  const tn = (id, head) => (lists[id].filter((x) => x.head.indexOf(head) === 0)[0] || {}).t;
  t('코멘트(오늘): 참고 지켜봄 · 지켜볼 고리 · 운용 점검, 시장 줄은 가르지 않는다', tn('brief-list', '시장과 견주면') === '' && tn('brief-list', '참고(지수 제외)') === 'warn' && tn('brief-list', '지켜볼 고리') === 'warn' && tn('brief-list', '운용 점검') === 'warn', lists['brief-list'].map((x) => x.t || '·').join(''));
  t('코멘트(오늘): 섞인 줄(하루 · 최근 7일 · XRP 값)은 가르지 않는다', tn('brief-list', '11/22 하루') === '' && tn('brief-list', '최근 7일') === '' && tn('brief-list', 'XRP 값') === '');
  t('코멘트(기여 · 추적 · 심층), 시장 코멘트는 가르지 않는다', lists['m-notes'].every((x) => x.t === '') && tn('impact-notes', '되돌린 돈') === 'ok' && tn('impact-notes', '부정 쪽:') === 'bad' && tn('impact-notes', '부정 쪽에서 뺀 지갑') === '' && tn('trace-comment', '돈의 방향') === 'bad' && tn('d-notes', '판 물량') === 'warn' && tn('d-notes', '움직임') === 'ok');
  t('코멘트(화면에서 만든 줄): 쏠림 · 풀의 변화 · 다시 산 지갑 · 유형', tn('insights', '쏠림') === 'warn' && tn('insights', '풀의 변화') === 'ok' && tn('wconc', '판 쪽 쏠림') === 'warn' && tn('wconc', '다시 산 지갑') === 'ok' && tn('type-scale', '긍정 지갑이 많은 유형') === 'ok' && tn('type-scale', '부정 지갑이 많은 유형') === 'bad' && tn('type-scale', '보통 지갑이 많은 유형') === '');
  const anyTone = [].concat(...Object.keys(lists).map((id) => lists[id])).filter((x) => x.t);
  t('신호가 붙은 줄: 등이 있고 점 대신 등을 쓴다', anyTone.length >= 14 && anyTone.every((x) => x.lamp && x.mark === 'none'), anyTone.length + '줄');
  const rgb = (c) => (c.match(/\d+/g) || []).slice(0, 3).map(Number), isG = (c) => { const v = rgb(c); return v[1] > v[0] + 40; }, isR = (c) => { const v = rgb(c); return v[0] > v[1] + 60 && v[0] > v[2] + 60; };
  const g1 = lists['impact-notes'].filter((x) => x.head.indexOf('되돌린 돈') === 0)[0], r1 = lists['impact-notes'].filter((x) => x.head.indexOf('부정 쪽:') === 0)[0];
  t('신호가 붙은 줄: 굵은 글씨에 그 색(긍정 초록 · 부정 빨강)', g1 && isG(g1.col) && r1 && isR(r1.col), (g1 || {}).col + ' / ' + (r1 || {}).col);
  const txt = await page.evaluate(() => { const li = Array.from(document.querySelectorAll('#impact-notes > li')).filter((x) => x.textContent.indexOf('분포') >= 0)[0]; return Array.from(li.querySelectorAll('[class^="t-"]')).map((x) => x.className.replace('t-', '') + ':' + x.textContent).join('|'); });
  t('글 속 낱말: 「매우 긍정 40곳 … 매우 부정 5곳」에 색', txt.indexOf('ok:매우 긍정') >= 0 && txt.indexOf('bad:매우 부정') >= 0, txt);
  const inl = await page.evaluate(() => Array.from(document.querySelectorAll('[data-tone]')).map((e) => e.getAttribute('data-tone') + ':' + (Array.from(e.classList).filter((c) => c.indexOf('t-') === 0)[0] || '-') + ':' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 18)));
  t('글 속 숫자(고정 문장): 판 비율 · 산 양이 더 많다 · bot · 매도 변화(가격 변화에는 없음)', ['holdP:t-ok', 'demandP:t-ok', 'botP:t-warn', 'sell7:t-warn'].every((p) => inl.some((x) => x.indexOf(p) === 0)) && !inl.some((x) => x.indexOf('priceP') === 0), inl.join(' | '));
  const tiles = await page.evaluate(() => Array.from(document.querySelectorAll('.card')).filter((c) => /tn-/.test(c.className)).map((c) => c.className.replace('card', '').trim() + ':' + (c.querySelector('.card-h').textContent || '').slice(0, 26) + ':' + !!c.querySelector('.card-h .tn .lamp')));
  t('구역 카드: 늘린 물량 긍정 · 거래소 닿은 지갑 부정, 시장 카드에는 표시 없음', !tiles.some((x) => x.indexOf('WLBN · 최근 7일') >= 0 || x.indexOf('풀이 열린 뒤') >= 0) && tiles.some((x) => x.indexOf('tn-ok') === 0 && x.indexOf('늘린 물량') >= 0) && tiles.some((x) => x.indexOf('tn-bad') === 0 && x.indexOf('거래소') >= 0) && tiles.every((x) => /:true$/.test(x)), tiles.join(' | '));
  t('구역 카드: 큰 숫자와 판정 대상이 다른 카드는 표시 없음(판 값 ÷ 받은 때 값)', !tiles.some((x) => x.indexOf('판 값') >= 0));
  const trTiles = await page.evaluate(() => Array.from(document.querySelectorAll('#trace-tiles .card')).map((c) => c.textContent.replace(/\s+/g, ' ')));
  t('자금 추적 카드: 부정 쪽 지갑 수 · 거래소에 닿은 지갑 수에 전체 지갑 대비 비율', trTiles.some((x) => /따라간 부정 쪽 지갑.*전체 지갑의 12\.6%.*전체의 4\.5%/.test(x)) && trTiles.some((x) => /거래소 입금으로 보이는 주소에 닿은 지갑.*전체 지갑의 5\.8%/.test(x)), trTiles.join(' | ').slice(0, 260));
  const wd = await page.evaluate(() => Array.from(document.querySelectorAll('#wdist > li')).map((li) => (li.querySelector('.where .lamp') ? li.querySelector('.where .lamp').getAttribute('class').replace('lamp st-', '') : '-') + ':' + li.querySelector('.where').textContent.replace(/^(긍정|지켜봄|부정) — /, '').slice(0, 10)).join(' | '));
  t('지갑 분포 줄에는 표시를 붙이지 않는다(「부정」은 기여 5단계 한 가지 기준으로만)', !/ok:|warn:|bad:/.test(wd) && wd.indexOf('-:팔지 않은') >= 0 && wd.indexOf('-:거의 다 판') >= 0, wd);
  const pats = await page.evaluate(() => Array.from(document.querySelectorAll('#trace-pats > li')).map((li) => (li.querySelector('.tp-h > .tn .lamp') ? li.querySelector('.tp-h > .tn .lamp').getAttribute('class').replace('lamp st-', '') : '-') + ':' + li.querySelector('.tp-h .nm').textContent.slice(0, 12)).join(' | '));
  t('양상 카드: 거래소로 보내는 지갑만 부정 표시', pats.indexOf('bad:팔아서 거래소로') >= 0 && (pats.match(/bad:/g) || []).length === 1, pats);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  t('가로 넘침 없음(1280 · 모두 편 상태)', over <= 0, over);

  // ── 칩을 누르면 그 구역으로(접혀 있으면 펴진다)
  await page.evaluate(() => { const a = document.querySelector('[data-fold-all]'); if (a && a.textContent.indexOf('접기') >= 0) a.click(); window.scrollTo(0, 0); }); await page.waitForTimeout(500);
  await page.evaluate(() => { const b = document.querySelector('#board'); if (b.classList.contains('shut')) b.querySelector('.sec-h').click(); }); await page.waitForTimeout(400);
  await page.locator('#sig [data-sg="cashout"]').click(); await page.waitForTimeout(700);
  const went = await page.evaluate(() => { const s = document.querySelector('#trace'), r = s.getBoundingClientRect(); return { shut: s.classList.contains('shut'), top: Math.round(r.top) }; });
  t('칩을 누르면 그 구역이 펴지고 그리로 간다', !went.shut && went.top >= 0 && went.top < 400, JSON.stringify(went));

  // ── 받아 적기
  await page.evaluate(() => { window.scrollTo(0, 0); document.querySelector('details[data-rpt]').open = true; }); await page.waitForTimeout(200);
  const dl = page.waitForEvent('download'); await page.locator('[data-rpt-csv]').click(); const file = await dl, csv = fs.readFileSync(await file.path(), 'utf8'); fs.writeFileSync(OUT + '/' + file.suggestedFilename(), csv);
  const rowsCsv = csv.split('\n').filter((l) => l.indexOf('긍정 · 부정 한눈에') >= 0);
  t('보고서 CSV: 신호 줄 수 = 칩 수 · 구분 낱말', rowsCsv.length === all.length && rowsCsv.some((l) => l.indexOf(',긍정,') >= 0) && rowsCsv.some((l) => l.indexOf(',부정,') >= 0) && rowsCsv.some((l) => l.indexOf(',지켜봄,') >= 0), rowsCsv.length + ' / ' + all.length);
  t('보고서 CSV: 부정 쪽 지갑 줄에 비율', rowsCsv.some((l) => /부정 쪽 지갑,부정,24곳\(12\.6%\),"?가져간 돈의 4\.5%/.test(l)), (rowsCsv.filter((l) => l.indexOf('부정 쪽 지갑') >= 0)[0] || '').slice(0, 120));
  t('보고서 CSV: 코멘트 머리에 [긍정] [부정], 표시 기호는 남지 않는다', /\[긍정\] 되돌린 돈:/.test(csv) && /\[부정\] 부정 쪽:/.test(csv) && !csv.split('\n').some((l) => l.indexOf('시장과 견주기') === 0 && /\[(긍정|부정|지켜봄)\]/.test(l)) && csv.indexOf('{+') < 0 && csv.indexOf('{-') < 0 && csv.indexOf('{!') < 0 && csv.indexOf('**') < 0);
  t('보고서 CSV: 카드 제목은 그대로 · 비고 머리에 판정', /지표 모아보기,전체 풀 유동성,고른 기간,[^\n]*\[긍정\]/.test(csv) && /지표 모아보기,가격,고른 기간,/.test(csv) && !/지표 모아보기,가격,고른 기간,[^\n]*\[/.test(csv), (csv.split('\n').filter((l) => l.indexOf('지표 모아보기,가격') === 0)[0] || '').slice(0, 120));
  const copy = await page.evaluate(() => { let got = ''; const o = navigator.clipboard; try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: (x) => { got = x; return Promise.resolve(); } }, configurable: true }); } catch (e) { return 'ERR'; } const b = Array.from(document.querySelectorAll('button')).filter((x) => x.textContent.trim() === '요약 복사')[0]; if (b) b.click(); return new Promise((res) => setTimeout(() => res(got), 300)); });
  t('글 요약 복사: 「긍정 · 부정 한눈에」 세 줄', copy.indexOf('■ 긍정 · 부정 한눈에') >= 0 && /- \[긍정 \d+\] /.test(copy) && /- \[지켜봄 \d+\] /.test(copy) && /- \[부정 \d+\] 부정 쪽 지갑 24곳\(12\.6%\) — 가져간 돈의 4\.5%/.test(copy) && copy.indexOf('{+') < 0, copy.slice(0, 160).replace(/\n/g, ' ⏎ '));
  t('스크립트 오류 없음(1280)', A.errs.length === 0, A.errs.join(' | '));
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
  await page.locator('#sig').screenshot({ path: OUT + '/tone-sig-1280.png' });
  await A.ctx.close();

  // ── 기간을 바꾸면 판정이 따라간다 · 휴대폰 · 어두운 화면 · 인쇄
  const B = await mk(390, 844, 2);
  const m0 = await B.page.evaluate(() => ({ over: document.documentElement.scrollWidth - window.innerWidth, chips: document.querySelectorAll('#sig .sg').length, clip: Array.from(document.querySelectorAll('#sig .sg')).filter((a) => a.getBoundingClientRect().right > window.innerWidth + 1).length, h2: Array.from(document.querySelectorAll('.sec-h .h2')).filter((x) => x.scrollWidth > x.clientWidth + 1).length }));
  t('휴대폰 390: 넘침 · 잘린 칩 없음', m0.over <= 0 && m0.clip === 0 && m0.h2 === 0 && m0.chips >= 15, JSON.stringify(m0));
  await B.page.locator('#sig').screenshot({ path: OUT + '/tone-sig-390.png' });
  const before = await B.page.evaluate(() => (document.querySelector('#sig [data-sg="holdP"]') || {}).textContent || '');
  await B.page.evaluate(() => { const b = Array.from(document.querySelectorAll('[data-range]')).filter((x) => x.getAttribute('data-range') === 'd7')[0]; b.click(); }); await B.page.waitForTimeout(700);
  const after = await B.page.evaluate(() => { const a = document.querySelector('#sig [data-sg="holdP"]'); return { text: a ? a.textContent : '', row: a ? a.closest('.sig-row').getAttribute('data-sig') : '', card: (document.querySelector('#board .bc [data-bv="hold"]').closest('.bc').querySelector('.bc-h .lamp') || { getAttribute() { return ''; } }).getAttribute('class') }; });
  const k7 = snap.ranges.d7.kpi.user_sold_share, w7 = k7 <= 0.5 ? 'ok' : k7 < 0.9 ? 'warn' : 'bad';
  t('기간을 7일로 바꾸면 판 비율 판정이 그 기간 값으로 바뀐다', before !== after.text && after.row === w7 && after.card.indexOf('st-' + w7) >= 0, before + ' → ' + after.text + ' (' + after.row + ')');
  t('스크립트 오류 없음(390)', B.errs.length === 0, B.errs.join(' | '));
  await B.ctx.close();

  const D = await mk(1280, 900, 2);
  await D.page.evaluate(() => { document.querySelector('[data-theme-toggle]').click(); const up = document.querySelector('[data-fs-up]'); up.click(); up.click(); up.click(); }); await D.page.waitForTimeout(800);
  const dk = await D.page.evaluate(() => { const lum = (c) => { const v = (c.match(/[\d.]+/g) || []).slice(0, 3).map((x) => { x = x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }, cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const bg = getComputedStyle(document.querySelector('.sec-h')).backgroundColor, panel = getComputedStyle(document.querySelector('#board')).backgroundColor, o = {};
    ['t-ok', 't-warn', 't-bad'].forEach((c) => { const e = document.querySelector('.sec-sum .' + c + ', .bc-s .' + c); if (e) o[c] = +cr(getComputedStyle(e).color, panel).toFixed(1); });
    return { theme: document.documentElement.getAttribute('data-theme'), over: document.documentElement.scrollWidth - window.innerWidth, cr: o, panel }; });
  t('어두운 화면 · 글씨 +30%: 넘침 없음 · 신호 글자 대비 4.5 이상', dk.theme === 'dark' && dk.over <= 0 && Object.keys(dk.cr).length === 3 && Object.keys(dk.cr).every((c) => dk.cr[c] >= 4.5), JSON.stringify(dk));
  await D.page.locator('#board').screenshot({ path: OUT + '/tone-board-dark-fs30.png' });
  await D.ctx.close();
  const L = await mk(1280, 900, 1);
  const lc = await L.page.evaluate(() => { const lum = (c) => { const v = (c.match(/[\d.]+/g) || []).slice(0, 3).map((x) => { x = x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }, cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const o = {}; ['t-ok', 't-warn', 't-bad'].forEach((c) => { const e = document.querySelector('.sec-sum .' + c + ', .bc-s .' + c); if (e) o[c] = +cr(getComputedStyle(e).color, 'rgb(255,255,255)').toFixed(1); }); const sg = document.querySelector('#sig .sig-row.st-warn .sg'); o.chip = +cr(getComputedStyle(sg).color, getComputedStyle(sg).backgroundColor).toFixed(1); return o; });
  t('밝은 화면: 신호 글자 · 칩 글자 대비 4.5 이상', Object.keys(lc).length === 4 && Object.keys(lc).every((c) => lc[c] >= 4.5), JSON.stringify(lc));
  await L.page.emulateMedia({ media: 'print' });
  await L.page.evaluate(() => window.dispatchEvent(new Event('beforeprint'))); await L.page.waitForTimeout(700);
  const pr = await L.page.evaluate(() => { const g = document.querySelector('#sig'), r = g.getBoundingClientRect(); return { rpt: document.documentElement.classList.contains('rpt'), vis: !!g.offsetParent, w: Math.round(r.width), chips: g.querySelectorAll('.sg').length, tn: !!document.querySelector('#board .sec-h .sec-tn').offsetParent }; });
  t('보고서(인쇄 틀): 한눈에 · 구역 머리 개수가 찍힌다', pr.rpt && pr.vis && pr.chips >= 15 && pr.tn && pr.w <= 706, JSON.stringify(pr));
  await L.page.pdf({ path: OUT + '/tone-report.pdf', format: 'A4', printBackground: true });
  await L.ctx.close();

  await browser.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
