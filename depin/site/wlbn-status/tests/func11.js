// 운용현황판 11차 동작 점검: 접힌 상태에서의 이동 · 다시 그리기 · 기억 · 도움말 · 요약 복사 · 인쇄
const { chromium } = require('playwright');
const URL = 'http://localhost:4200/';
(async () => {
  const b = await chromium.launch(); const R = []; let fail = 0;
  const ok = (name, cond, extra) => { if (!cond) fail += 1; R.push((cond ? 'PASS ' : 'FAIL ') + name + (extra === undefined ? '' : ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)))); };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (x) => errs.push('ERR ' + x.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load|api\/data/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await p.route('**/api/data', (r) => r.abort());
  const open = async (url) => { await p.goto(url || URL, { waitUntil: 'load' }); await p.waitForFunction(() => document.querySelector('#today') && !document.querySelector('#today').hidden); await p.waitForTimeout(600); };
  const nav = async (id) => { await p.evaluate((id) => { document.documentElement.style.scrollBehavior = 'auto'; const a = document.querySelector('.nav a[href="#' + id + '"]'); if (a.offsetParent === null) a.parentNode.querySelector('.nav-c').click(); }, id); await p.waitForTimeout(250); await p.click('.nav a[href="#' + id + '"]'); };
  const shut = (id) => p.evaluate((id) => document.getElementById(id).classList.contains('shut'), id);
  const chart = (name) => p.evaluate((name) => { const el = document.querySelector('[data-chart="' + name + '"]'), s = el.querySelector('svg'); return { vis: el.offsetParent !== null, svg: !!s, fit: s ? Math.abs(+s.getAttribute('viewBox').split(' ')[2] - el.clientWidth) <= 2 : false }; }, name);
  await open();
  ok('기본: 요약 장(모아보기 포함) + 매매 + 기여 5단계가 펴 있다', !(await shut('board')) && (await chart('b_tier')).svg && !(await shut('today')) && !(await shut('market')) && !(await shut('sum')) && !(await shut('flow')) && !(await shut('impact')) && (await shut('daily')) && (await shut('pool')) && (await shut('deep')) && (await shut('notes')) && (await chart('flow')).fit);
  ok('접힌 구역의 그림은 그리지 않는다', !(await chart('price')).svg && !(await chart('ages')).svg);
  // 1. 메뉴 → 분포 → 점 누르기 → 지갑 표 구역이 펴지고 따라가 보기 그림이 그려진다
  await nav('wallets'); await p.waitForTimeout(700);
  ok('메뉴 「분포」: 구역이 펴지고 분포도가 그려진다', !(await shut('wallets')) && (await chart('scatter')).fit, await chart('scatter'));
  const t0 = await p.evaluate(() => document.querySelector('[data-w-title]').textContent);
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector('#chart-scatter').scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(400);
  const db = await p.locator('#chart-scatter circle.dot').nth(40).boundingBox(); await p.mouse.move(db.x + db.width / 2, db.y + db.height / 2); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(600);
  const dotOk = await p.evaluate(() => document.querySelectorAll('#chart-scatter circle.dot').length);
  ok('분포도 점 누르기 → 지갑 표 구역이 펴지고 따라가 보기 그림', !(await shut('wtable')) && (await chart('wallet')).fit, { dots: dotOk, wallet: await chart('wallet'), before: t0, title: await p.evaluate(() => document.querySelector('[data-w-title]').textContent) });
  // 2. 도움 · 부담 표 줄 → 지갑 표로
  await p.evaluate(() => { localStorage.clear(); }); await open();
  await nav('impact'); await p.waitForTimeout(700);
  await p.click('#tb-impact tbody tr:nth-child(5)'); await p.waitForTimeout(900);
  const chip = await p.evaluate(() => ({ top: Math.round(document.querySelector('[data-wi="all"]').getBoundingClientRect().top), on: document.querySelector('[data-wi="vn"]').getAttribute('aria-pressed'), tiers: Array.from(document.querySelectorAll('#tb-impact tbody tr')).length, chips: Array.from(new Set(Array.from(document.querySelectorAll('#tb-wallets tbody .ichip')).map((x) => x.textContent))).join(','), rows: document.querySelectorAll('#tb-wallets tbody tr').length }));
  ok('매우 부정 줄 누르기 → 지갑 표 구역이 펴지고 거르기 칩으로 간다', !(await shut('wtable')) && chip.top > 60 && chip.top < 140 && chip.on === 'true' && chip.tiers === 5 && chip.chips === '매우 부정', chip);
  await p.click('#tb-impact-load tbody tr:nth-child(1)'); await p.waitForTimeout(700);
  ok('부담 지갑 줄 → 따라가 보기 글에 굵은 꼬리표', await p.evaluate(() => { const x = document.querySelector('[data-w-ins]'); return !!x.querySelector('b') && x.offsetParent !== null && !/\*\*/.test(x.textContent); }), await p.evaluate(() => document.querySelector('[data-w-ins]').textContent.slice(0, 70)));
  // 3. 날짜별: 막대 누르기 → 하루 상세
  await nav('daily'); await p.waitForTimeout(700);
  ok('메뉴 「날짜별」: 첫 그림만 그려진다(둘째 블록은 접힘)', (await chart('user')).fit && !(await chart('market')).vis, { user: await chart('user'), market: await chart('market') });
  const box = await p.locator('#chart-user svg').boundingBox();
  await p.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.4); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(400);
  ok('막대 누르기 → 하루 상세가 보인다', await p.evaluate(() => { const d = document.querySelector('#day-panel'); return !d.hidden && d.offsetParent !== null; }), await p.evaluate(() => document.querySelector('[data-day-title]').textContent));
  // 4. 블록 펴기 → 그림 · 기억 · 다시 열어도 그대로
  await p.click('#daily .blk:has(#chart-market) .blk-h'); await p.waitForTimeout(500);
  ok('블록 「시장 전체」 펴기 → 그림이 그려진다', (await chart('market')).fit, await chart('market'));
  const stored = await p.evaluate(() => localStorage.getItem('wlbn-fold-1'));
  ok('펴고 접은 것은 기억한다(메뉴로 편 것은 기억하지 않는다)', /"daily:2":0/.test(stored) && !/"daily":/.test(stored), stored);
  await open();
  ok('다시 열면: 구역은 기본대로 접혀 있고 블록 상태는 남는다', (await shut('daily')) && await p.evaluate(() => !document.querySelector('#chart-market').closest('.blk').classList.contains('shut')));
  // 5. 기간 전환(접힌 채) → 요약 줄이 바뀌고, 펴면 맞는 폭으로 그린다
  const s0 = await p.evaluate(() => document.querySelector('#daily .sec-sum').textContent + document.querySelector('#flow .sec-sum').textContent);
  await p.click('.seg button:has-text("최근 7일")'); await p.waitForTimeout(600);
  const s1 = await p.evaluate(() => document.querySelector('#daily .sec-sum').textContent + document.querySelector('#flow .sec-sum').textContent);
  ok('기간을 바꾸면 접힌 구역의 요약 줄도 바뀐다', s0 !== s1 && s1.length > 10, s1);
  await p.setViewportSize({ width: 820, height: 900 }); await p.waitForTimeout(500);
  await p.click('#pool .sec-h'); await p.waitForTimeout(600);
  ok('폭을 바꾼 뒤 펴도 그림 폭이 맞는다', (await chart('price')).fit && (await chart('flow')).fit, await chart('price'));
  ok('머리를 눌러 편 것은 기억한다', /"pool":0/.test(await p.evaluate(() => localStorage.getItem('wlbn-fold-1'))));
  await p.setViewportSize({ width: 1280, height: 900 }); await p.click('.seg button:has-text("전체")'); await p.waitForTimeout(600);
  // 6. 자판: 접기 단추에 Enter
  await p.focus('#flow .sec-h .fold'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  ok('자판 Enter 로 접는다(펴 있던 매매 구역)', await shut('flow'), await p.evaluate(() => { const f = document.querySelector('#flow .sec-h .fold'); return f.getAttribute('aria-expanded') + ' · ' + f.getAttribute('aria-label') + ' · ' + f.getAttribute('aria-controls'); }));
  // 7. 장 단추 · 모두 펴기
  await p.click('.chap:nth-of-type(1) .chap-fold'); await p.waitForTimeout(300);
  if (!(await shut('board'))) { await p.click('.chap:nth-of-type(1) .chap-fold'); await p.waitForTimeout(300); }      // 접힌 구역이 있으면 첫 누름은 「펴기」다(웹 언급 · 소셜은 처음에 접혀 있다) — 한 번 더 눌러 접는다
  const chapBtn = await p.evaluate(() => Array.from(document.querySelectorAll('.chap')).map((c) => c.querySelector('b').textContent + ':' + c.querySelector('.chap-fold').textContent).join(' '));
  ok('장 단추: 요약 장 접기', (await shut('board')) && (await shut('today')) && (await shut('web')) && (await shut('social')) && (await shut('sum')), chapBtn);
  await p.click('[data-fold-all]'); await p.waitForTimeout(1000);
  const all = await p.evaluate(() => ({ shut: document.querySelectorAll('.panel.lay.shut:not([hidden]), .blk.shut:not([hidden])').length, charts: Array.from(document.querySelectorAll('[data-chart]')).filter((el) => el.offsetParent !== null && !el.querySelector('svg')).map((el) => el.getAttribute('data-chart')), label: document.querySelector('[data-fold-all]').textContent, sw: document.documentElement.scrollWidth }));
  ok('모두 펴기: 접힌 곳 0 · 안 그려진 그림 0 · 넘침 없음', all.shut === 0 && all.charts.length === 0 && all.sw === 1280 && all.label === '모두 접기', all);
  // 8. 도움말: 보이는 (?) 를 모두 눌러 본다
  const qs = await p.evaluate(() => Array.from(document.querySelectorAll('.q[data-help]')).filter((x) => x.offsetParent !== null).length);
  let opened = 0, toggled = 0; const keys = new Set();
  for (let i = 0; i < qs; i++) {
    const r = await p.evaluate((i) => { const list = Array.from(document.querySelectorAll('.q[data-help]')).filter((x) => x.offsetParent !== null), q = list[i]; if (!q) return null; const sec = q.closest('.panel.lay'), was = sec.classList.contains('shut'), blk = q.closest('.blk'), wasB = blk ? blk.classList.contains('shut') : null; q.scrollIntoView({ block: 'center' }); q.click(); const pop = document.getElementById('help-pop');
      return { key: q.getAttribute('data-help'), open: !!pop && !pop.hidden && pop.textContent.length > 20, moved: sec.classList.contains('shut') !== was || (blk ? blk.classList.contains('shut') !== wasB : false), stars: pop ? /\*\*/.test(pop.textContent) : false }; }, i);
    if (r && r.open && !r.stars) opened += 1; if (r && r.moved) toggled += 1; if (r) keys.add(r.key);
    await p.keyboard.press('Escape');
  }
  ok('(?) 도움말: 모두 열리고, 누를 때 구역 · 블록이 접히지 않는다', opened === qs && toggled === 0, { 보이는단추: qs, 열림: opened, 종류: keys.size, 접힘: toggled });
  // 9. 요약 복사: 강조 표시가 남지 않는다
  await p.evaluate(() => scrollTo(0, 0)); await p.click('[data-copy]'); await p.waitForTimeout(400);
  const clip = await p.evaluate(() => navigator.clipboard.readText().catch((x) => 'ERR ' + x));
  ok('요약 복사: ** 표시 없음 · 꼬리표 포함', !/\*\*/.test(clip) && /분포: 지갑/.test(clip) && clip.length > 800, clip.split('\n').filter((l) => /정리:|분포:|취득가:|같은 방향:/.test(l)).map((l) => l.slice(0, 90)));
  // 10. 화면 글에 ** 가 남지 않는다 · 굵은 글 수
  const txt = await p.evaluate(() => ({ stars: (document.body.innerText.match(/\*\*/g) || []).length, bold: { headline: document.querySelectorAll('[data-h-headline] b').length, take: document.querySelectorAll('[data-h-takeaway] b').length, brief: document.querySelectorAll('#brief-list b').length, gins: document.querySelectorAll('.g-ins b').length, market: document.querySelectorAll('#m-notes b').length, deep: document.querySelectorAll('#d-notes b').length, impact: document.querySelectorAll('#impact-notes b').length, insights: document.querySelectorAll('#insights b').length, wconc: document.querySelectorAll('#wconc b').length, notes: document.querySelectorAll('p.note b').length, sums: document.querySelectorAll('.sec-sum b').length } }));
  ok('화면 글: ** 0 · 굵은 글이 구역마다 있다', txt.stars === 0 && Object.values(txt.bold).every((v) => v > 0), txt);
  // 11. 인쇄: 모두 펴고, 끝나면 되돌린다
  await p.click('[data-fold-all]'); await p.waitForTimeout(300);
  const pr = await p.evaluate(() => { const cnt = () => document.querySelectorAll('.panel.lay.shut:not([hidden])').length, before = cnt(); window.dispatchEvent(new Event('beforeprint')); const mid = cnt(), drawn = !!document.querySelector('#chart-ages svg'); window.dispatchEvent(new Event('afterprint')); return { before, mid, after: cnt(), drawn }; });
  ok('브라우저 메뉴로 인쇄하면 펴 둔 구역만 찍고(접힌 곳은 그대로) 끝나면 되돌린다', pr.before > 0 && pr.mid === pr.before && pr.after === pr.before && pr.drawn, pr);      // 17차: 전체는 「보고서 → 전체를 펴서」
  // 12. 주소의 # 로 열기
  await p.evaluate(() => localStorage.clear()); await open(URL + '#deep');
  ok('주소 #deep 로 열면 그 구역이 펴져 있다', !(await shut('deep')) && (await shut('pool')) && (await chart('ages')).fit, await chart('ages'));
  await open(URL + '#wallet-panel');
  ok('주소가 구역 안의 것을 가리켜도 감싼 구역이 펴진다', !(await shut('wtable')));
  // 13. 눈여겨볼 점이 비면 블록째 숨긴다(자료를 비워 확인하지는 않고 구조만)
  ok('눈여겨볼 점 목록이 블록 안에 있다', await p.evaluate(() => !!document.querySelector('#insights').closest('.blk')));
  // 14. 지표 모아보기: 열두 장이 그려지고, 제목을 누르면 접힌 구역이 펴진다 · 기간을 바꾸면 값이 바뀐다
  await p.evaluate(() => localStorage.clear()); await open();
  const bd = await p.evaluate(() => Array.from(document.querySelectorAll('#board .bc')).map((c) => ({ t: c.querySelector('.bc-h a').textContent, v: c.querySelector('.bc-v').textContent, svg: !!c.querySelector('svg'), hidden: c.hidden })));
  ok('모아보기: 카드 12장 모두 그림과 값이 있다', bd.length === 12 && bd.every((c) => c.svg && !c.hidden && c.v !== '—'), bd.map((c) => c.t + '=' + c.v).join(' | '));
  const v0 = await p.evaluate(() => document.querySelector('[data-bv="flow"]').textContent + document.querySelector('[data-bv="tier"]').textContent);
  await p.click('.seg button:has-text("최근 7일")'); await p.waitForTimeout(600);
  const v1 = await p.evaluate(() => document.querySelector('[data-bv="flow"]').textContent + document.querySelector('[data-bv="tier"]').textContent);
  ok('모아보기: 기간을 바꾸면 값이 바뀐다', v0 !== v1, v0 + ' → ' + v1);
  await p.click('.seg button:has-text("전체")'); await p.waitForTimeout(500);
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; }); await p.click('#board .bc-h a[href="#pool"]'); await p.waitForTimeout(700);
  ok('모아보기: 카드 제목을 누르면 접힌 구역이 펴진다', !(await shut('pool')) && (await chart('price')).fit, { top: await p.evaluate(() => Math.round(document.querySelector('#pool').getBoundingClientRect().top)) });
  const t5 = await p.evaluate(() => { const rows = Array.from(document.querySelectorAll('#tb-impact tbody tr')).map((r) => r.cells[0].textContent.trim() + ':' + r.cells[1].firstChild.textContent.trim()); return rows.join(' '); });
  ok('기여 5단계: 다섯 줄 · 지갑 수 합이 맞는다', /매우 긍정:\d+ 긍정:\d+ 보통:\d+ 부정:\d+ 매우 부정:\d+/.test(t5) && t5.match(/\d+/g).map(Number).reduce((a, b) => a + b, 0) === await p.evaluate(() => { const m = /지갑 ([\d,]+)곳 가운데/.exec(document.querySelector('#impact-notes li').textContent); return m ? +m[1].replace(/,/g, '') : -1; }), t5);
  // 15. 유형별 생태계 기여 척도
  await p.evaluate(() => { location.hash = ''; }); await nav('wtable'); await p.waitForTimeout(700);
  const ty = await p.evaluate(() => Array.from(document.querySelectorAll('#tb-types tbody tr')).map((r) => ({ name: r.cells[0].textContent, chip: r.cells[1].querySelector('.ichip') ? r.cells[1].querySelector('.ichip').textContent : '', score: r.cells[1].querySelector('small') ? +r.cells[1].querySelector('small').textContent.replace('−', '-') : null, segs: r.cells[1].querySelectorAll('.tsc-bar i').length })));
  const sc = ty.filter((r) => r.score !== null).map((r) => r.score);
  ok('유형 표: 척도 칩 · 분포 막대가 있고 긍정 → 부정 순이다', ty.length >= 10 && sc.length >= 9 && sc.every((v, i) => i === 0 || v <= sc[i - 1]) && ty.filter((r) => r.chip).every((r) => r.segs >= 1) && ty[ty.length - 1].chip === '', ty.map((r) => r.name.replace(' 지갑', '') + ' ' + (r.chip || '—') + (r.score === null ? '' : ' ' + r.score)).join(' | '));
  const tn = await p.evaluate(() => Array.from(document.querySelectorAll('#type-scale li')).map((l) => ({ lead: l.querySelector('b') ? l.querySelector('b').textContent : '', t: l.textContent })));
  ok('유형 표 위: 긍정 쪽 · 보통 · 부정 쪽 세 줄', tn.length === 3 && /^긍정 지갑이 많은 유형:/.test(tn[0].lead) && /^부정 지갑이 많은 유형:/.test(tn[2].lead) && tn.every((x) => !/\*\*/.test(x.t)), tn.map((x) => x.t.slice(0, 60)));
  await p.click('#tb-types tbody tr:nth-child(1)'); await p.waitForTimeout(400);
  ok('유형 줄을 누르면 지갑 표가 그 유형만 보여 준다', await p.evaluate(() => { const want = document.querySelector('#tb-types tbody tr.on td').firstChild.textContent; const rows = Array.from(document.querySelectorAll('#tb-wallets tbody tr')); return rows.length > 0 && rows.every((r) => r.textContent.indexOf(want) >= 0); }));
  // 16. 메뉴(GNB): 장 넷만 늘 보이고 지금 있는 장만 구역 이름을 펼친다
  await p.evaluate(() => localStorage.clear()); await open(); await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 0); }); await p.waitForTimeout(300);
  const g0 = await p.evaluate(() => ({ chips: Array.from(document.querySelectorAll('.nav-c')).map((c) => c.textContent + (c.parentNode.classList.contains('on') ? '*' : '')).join(' '), links: Array.from(document.querySelectorAll('.nav a')).filter((a) => a.offsetParent !== null).map((a) => a.textContent).join(' '), fit: document.querySelector('.nav').scrollWidth <= document.querySelector('.nav').clientWidth, w: Math.round(document.querySelector('.nav').lastElementChild.getBoundingClientRect().right - document.querySelector('.nav').getBoundingClientRect().left) }));
  ok('메뉴: 맨 위에서는 요약 장만 펼쳐 있고 넘치지 않는다', g0.chips === '요약* 흐름 지갑 참고' && g0.links === '모아보기 현황 시장 웹 언급 소셜 한눈에' && g0.fit, g0);
  await p.click('.nav-c[data-go="#accounts"]'); await p.waitForTimeout(500);
  const g1 = await p.evaluate(() => ({ chips: Array.from(document.querySelectorAll('.nav-c')).map((c) => c.textContent + (c.parentNode.classList.contains('on') ? '*' : '')).join(' '), links: Array.from(document.querySelectorAll('.nav a')).filter((a) => a.offsetParent !== null).map((a) => a.textContent).join(' '), top: Math.round(document.querySelectorAll('.chap')[2].getBoundingClientRect().top), exp: document.querySelector('.nav-c[data-go="#accounts"]').getAttribute('aria-expanded'), w: Math.round(document.querySelector('.nav').lastElementChild.getBoundingClientRect().right - document.querySelector('.nav').getBoundingClientRect().left) }));
  ok('메뉴: 「지갑」을 누르면 그 장 머리로 가고 구역 여섯이 펼쳐진다', g1.chips === '요약 흐름 지갑* 참고' && g1.links === '회사 계정 기여 5단계 자금 추적 심층 분포 지갑 표' && g1.top >= 60 && g1.top <= 76 && g1.exp === 'true', g1);
  await p.mouse.move(640, 500); await p.mouse.wheel(0, -40); await p.waitForTimeout(200);      // 손으로 움직인다(바퀴) — 메뉴로 간 구역에 붙잡아 둔 표시를 놓는다
  await p.evaluate(() => scrollTo(0, document.querySelector('#daily').getBoundingClientRect().top + scrollY - 80)); await p.waitForTimeout(700);
  ok('메뉴: 손으로 내려가도 지금 있는 장이 펼쳐진다', await p.evaluate(() => document.querySelector('.nav-g.on .nav-c').textContent + ':' + (document.querySelector('.nav a[aria-current="true"]') || {}).textContent) === '흐름:날짜별');
  ok('오류 없음', errs.length === 0, errs.slice(0, 4));
  // 17. 파일이 빠진 배포: 조용히 멈추지 않고 알린다
  const p2 = await ctx.newPage(); const e2 = []; p2.on('pageerror', (x) => e2.push(x.message));
  await p2.route('**/d3.min.js', (r) => r.fulfill({ status: 404, body: 'not found' })); await p2.route('**/api/data', (r) => r.abort());
  await p2.goto(URL, { waitUntil: 'load' }); await p2.waitForTimeout(700);
  const m1 = await p2.evaluate(() => { const b = document.querySelector('[data-stale]'); return { shown: !b.hidden, t: b.textContent }; });
  ok('d3.min.js 가 없으면 무엇이 빠졌는지 화면에 적고 오류 없이 멈춘다', m1.shown && /d3\.min\.js/.test(m1.t) && e2.length === 0, m1.t.slice(0, 60));
  await p2.close();
  const p3 = await ctx.newPage(); const e3 = []; p3.on('pageerror', (x) => e3.push(x.message));
  await p3.route('**/snapshot.json', (r) => r.fulfill({ status: 404, body: 'not found' })); await p3.route('**/api/data', (r) => r.fulfill({ status: 404, body: 'not found' }));
  await p3.goto(URL, { waitUntil: 'load' }); await p3.waitForTimeout(900);
  const m2 = await p3.evaluate(() => { const b = document.querySelector('[data-stale]'); return { shown: !b.hidden, t: b.textContent }; });
  ok('자료 파일이 둘 다 없으면 그렇게 적는다', m2.shown && /snapshot\.json/.test(m2.t) && e3.length === 0, m2.t.slice(0, 60));
  await p3.close();
  const st = await p.evaluate(() => document.querySelector('[data-stale]').textContent);
  ok('자료가 있을 때의 알림 글은 그대로', /미리 넣어 둔 자료/.test(st), st.slice(0, 40));
  console.log(R.join('\n')); console.log(fail ? `\n${fail} FAILED` : '\nALL PASS (' + R.length + ')');
  await b.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
