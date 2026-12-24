// wlbn-status 25차 — 발표 모드: 긍정으로 판정된 지표만 · 핵심만
const { chromium } = require('playwright');
const fs = require('fs');
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const core = require(R + 'lib/core');
const URL = 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 260) : '')); };
const S0 = JSON.parse(fs.readFileSync(R + 'lib/snapshot-state.json', 'utf8'));
const live = (mut) => { const out = core.buildDatasets(JSON.parse(JSON.stringify(S0)), {}); const d = Object.assign({ ok: true, generated_at: new Date().toISOString(), ledger: S0.ledger, info: { storage: 'blob' } }, out); if (mut) mut(d); return d; };

(async () => {
  const browser = await chromium.launch();
  const mk = async (opts) => { opts = opts || {}; const ctx = await browser.newContext({ viewport: opts.vp || { width: 1280, height: 720 }, colorScheme: opts.dark ? 'dark' : 'light', reducedMotion: 'reduce' }); const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e))); if (opts.api) await page.route('**/api/data*', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(opts.api()) })); if (opts.api) await page.route('**/snapshot.json', (route) => route.fulfill({ status: 404, body: '' })); await page.goto(URL + (opts.path || ''), { waitUntil: 'load' }); await page.waitForTimeout(2500); return { page, errs, ctx }; };
  // 장을 차례로 넘기며 글을 모은다
  const walk = async (page) => { const out = []; const n = await page.locator('[data-dk-dots] button').count(); await page.keyboard.press('Home'); await page.waitForTimeout(150); for (let i = 0; i < n; i++) { out.push(await page.evaluate(() => { const st = document.querySelector('[data-dk-stage]'), sl = st.querySelector('.dk-slide'); return { key: sl.getAttribute('data-dk-slide'), head: sl.querySelector('.dk-h').textContent, stats: Array.from(sl.querySelectorAll('.dk-stat')).map((x) => ({ v: x.querySelector('.dk-v').textContent, l: x.querySelector('.dk-l').textContent, s: (x.querySelector('.dk-s') || {}).textContent || '' })), list: Array.from(sl.querySelectorAll('.dk-list li')).map((x) => x.textContent), text: sl.textContent, fig: !!sl.querySelector('.dk-fig svg, .dk-pair, .dk-tiers'), over: st.scrollHeight - st.clientHeight, clip: Array.from(sl.querySelectorAll('.dk-stat, .dk-list li, .dk-h')).filter((x) => x.scrollWidth > x.clientWidth + 1).length, wide: document.documentElement.scrollWidth - window.innerWidth }; })); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(260); } return out; };

  // 1. 단추 · 열기 · 뒤 화면
  let A = await mk();
  const btn = A.page.locator('[data-present]');
  t('머리에 「발표 모드」 단추가 있다', await btn.count() === 1 && /발표 모드/.test(await btn.textContent()));
  t('처음에는 발표 화면이 닫혀 있다', await A.page.evaluate(() => document.querySelector('#deck').hidden && !document.documentElement.classList.contains('deck-on')));
  await btn.click(); await A.page.waitForTimeout(400);
  const st1 = await A.page.evaluate(() => ({ open: !document.querySelector('#deck').hidden, lock: document.documentElement.classList.contains('deck-on'), inert: document.querySelector('header.head').hasAttribute('inert') && document.querySelector('main, .page').hasAttribute('inert'), focusIn: !!document.activeElement.closest('#deck'), role: document.querySelector('#deck').getAttribute('role'), pg: document.querySelector('[data-dk-pg]').textContent, asof: document.querySelector('[data-dk-asof]').textContent, foot: document.querySelector('[data-dk-foot]').textContent }));
  t('누르면 발표 화면이 뜨고 뒤 화면은 초점 · 스크롤에서 빠진다', st1.open && st1.lock && st1.inert && st1.focusIn && st1.role === 'dialog', st1);
  t('맨 아래에 「긍정으로 판정된 지표만 모은 화면」임을 적는다 · 가치 비보장', /긍정으로 판정된 지표만 모은 발표용 화면/.test(st1.foot) && /보상 지급량 · 가치 비보장/.test(st1.foot) && /원장 기록 집계/.test(st1.foot), st1.foot);
  t('기준 시각 · 장 번호', /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(st1.asof) && /^1 \/ \d+$/.test(st1.pg), st1.asof + ' · ' + st1.pg);

  // 2. 장 구성: 핵심만(장마다 제목 하나 · 숫자 넷 이하 · 그림 하나)
  const sl = await walk(A.page);
  t('장은 5~7장 · 순서 = 한눈에 → 참여 → 유동성 → 수요 → 보유 · 기여 → 모아 보기 → 총평(46차)', sl.map((x) => x.key).join(',') === 'top,pay,pool,demand,impact,list,brief', sl.map((x) => x.key).join(','));
  t('장마다 숫자는 넷 이하 · 제목은 한 문장(40자 이하)', sl.every((x) => x.stats.length <= 4 && x.head.length > 3 && x.head.length <= 40), sl.map((x) => x.stats.length + ':' + x.head.length).join(' '));
  t('가운데 네 장에는 그림이 하나씩 있다', sl.slice(1, 5).every((x) => x.fig), sl.map((x) => x.fig));
  t('1280×720: 장이 화면 안에 다 들어온다(세로 넘침 · 잘림 없음)', sl.every((x) => x.over <= 0 && x.clip === 0 && x.wide <= 0), sl.map((x) => x.over + '/' + x.clip).join(' '));

  // 3. 내용: 긍정만 · 가격 없음 · 숫자는 전체 화면과 같다
  const D = JSON.parse(fs.readFileSync(R + 'public/snapshot.json', 'utf8')), h = D.health, fx = h.facts, all = sl.map((x) => x.text).join(' ## ');
  t('가격 · 시세를 올리지 않는다', !/가격|시세|값이 오|값은|시가총액|주요 10종/.test(all), (all.match(/.{12}(가격|시세|값이 오|값은|시가총액|주요 10종).{12}/) || [''])[0]);
  t('지켜봄 · 부정인 지표를 숫자 카드로 올리지 않는다(매입 여력 · 판매 대금 · 선순환 지수 점수 · 쏠림 · 거래소)', !/매입 여력|판매 대금|매입 지출|쏠림|거래소|평균 보유|\d+점/.test(sl.map((x) => x.stats.map((s) => s.l + ' ' + s.v + ' ' + s.s).join(' ') + ' ' + x.head).join(' ## ')), '');
  const payS = sl[1].stats[0], liqS = sl[2].stats[0], demS = sl[3].stats[0];
  t('참여: 보상을 받은 지갑 = 계산 쪽 값(' + fx.paid_wallets + '곳) · 직전 7일 대비', payS.v === fx.paid_wallets + '곳' && payS.s.indexOf('직전 7일 ' + fx.paid_wallets_prev + '곳') >= 0 && /최근 7일\(11\/16~11\/22\)/.test(payS.s), payS);
  t('유동성: 전체 풀 유동성 = 요약 값', liqS.v === D.summary[0].pool_liq.toLocaleString('en-US') && /RLUSD/.test(liqS.l), liqS);
  t('수요: 배수 = 산 양 ÷ 판 양 · bot 매입 포함을 밝힌다', demS.v === (fx.buy_all / fx.sell_x).toFixed(1) + '배' && /Wellbian bot 매입 포함/.test(demS.s) && /Wellbian bot/.test(sl[3].text) && /밖의 지갑/.test(sl[3].text), demS);
  t('보유 · 기여: 5단계 띠에 다섯 단계가 모두 나온다(부정 쪽도 숨기지 않는다)', /매우 긍정 \d+곳/.test(sl[4].text) && /매우 부정 \d+곳/.test(sl[4].text) && /기기 · 이용권 값으로 본다/.test(sl[4].text), sl[4].text.slice(-90));
  const chips = await A.page.evaluate(() => Array.from(document.querySelectorAll('#sig .sig-row[data-sig="ok"] .sg')).filter((x) => !/^(큰 보유|중간 보유|작은 보유|잔액 없음) 지갑/.test(x.textContent.trim())).length);      // 43차: 보유 비중별 칩은 같은 지갑을 다시 센 것이라 발표에서 세지 않는다
  t('모아 보기: 전체 화면의 긍정 요소와 같은 개수(' + chips + ')', sl[5].list.length === chips && sl[5].head === '긍정으로 판정된 지표 ' + chips + '개', sl[5].head);
  t('모아 보기: 기간을 「전체 기간」 · 「최근 7일」로 적는다(「고른 기간」 없음)', sl[5].list.every((x) => /전체 기간|최근 7일|지금/.test(x)) && !/고른 기간/.test(sl[5].text), sl[5].list.filter((x) => !/전체 기간|최근 7일|지금/.test(x)).slice(0, 2));

  // 4. 넘기기 · 닫기
  await A.page.keyboard.press('Home'); await A.page.waitForTimeout(150);
  const pgOf = () => A.page.evaluate(() => document.querySelector('[data-dk-pg]').textContent);
  await A.page.keyboard.press('ArrowRight'); await A.page.waitForTimeout(150); const p2 = await pgOf();
  await A.page.keyboard.press('PageDown'); await A.page.waitForTimeout(150); const p3 = await pgOf();
  await A.page.keyboard.press('ArrowLeft'); await A.page.waitForTimeout(150); const p2b = await pgOf();
  await A.page.keyboard.press('End'); await A.page.waitForTimeout(150); const pE = await pgOf();
  await A.page.keyboard.press('ArrowRight'); await A.page.waitForTimeout(150); const pE2 = await pgOf();
  t('자판: → · PageDown · ← · End, 끝에서는 더 넘어가지 않는다', /^2 /.test(p2) && /^3 /.test(p3) && /^2 /.test(p2b) && /^7 \/ 7$/.test(pE) && pE2 === pE, [p2, p3, p2b, pE, pE2]);
  const dis = await A.page.evaluate(() => ({ next: document.querySelector('[data-dk-next]').disabled, prev: document.querySelector('[data-dk-prev]').disabled }));
  t('끝 장에서는 「다음」이 꺼진다', dis.next && !dis.prev, dis);
  await A.page.locator('[data-dk-dots] button').nth(2).click(); await A.page.waitForTimeout(200);
  t('점을 누르면 그 장으로 · 지금 장 표시', /^3 /.test(await pgOf()) && await A.page.evaluate(() => document.querySelectorAll('[data-dk-dots] button[aria-current="true"]').length === 1 && document.querySelectorAll('[data-dk-dots] button')[2].getAttribute('aria-current') === 'true'));
  await A.page.locator('[data-dk-prev]').click(); await A.page.waitForTimeout(200); const pb = await pgOf();
  await A.page.locator('[data-dk-next]').click(); await A.page.waitForTimeout(200);
  t('이전 · 다음 단추', /^2 /.test(pb) && /^3 /.test(await pgOf()));
  const y0 = await A.page.evaluate(() => window.scrollY);
  await A.page.keyboard.press('Escape'); await A.page.waitForTimeout(300);
  const st2 = await A.page.evaluate(() => ({ hidden: document.querySelector('#deck').hidden, lock: document.documentElement.classList.contains('deck-on'), inert: document.querySelectorAll('[inert]').length, focus: document.activeElement.hasAttribute('data-present'), y: window.scrollY }));
  t('Esc 로 닫으면 전체 화면으로 돌아오고 초점은 단추로 · 보던 자리 그대로', st2.hidden && !st2.lock && st2.inert === 0 && st2.focus && st2.y === y0, st2);
  await btn.click(); await A.page.waitForTimeout(300); await A.page.locator('[data-dk-close]').click(); await A.page.waitForTimeout(200);
  t('「나가기」 단추로도 닫힌다 · 다시 열면 1장부터', await A.page.evaluate(() => document.querySelector('#deck').hidden));
  // 기간 단추를 바꿔도 발표 화면의 숫자는 그대로(기간 고정)
  await A.page.locator('[data-range="d7"]').first().click(); await A.page.waitForTimeout(700); await btn.click(); await A.page.waitForTimeout(300);
  const sl7 = await walk(A.page);
  t('위쪽 기간을 「최근 7일」로 바꿔도 발표 화면 숫자는 같다(기간 고정)', JSON.stringify(sl7.map((x) => x.stats)) === JSON.stringify(sl.map((x) => x.stats)) && sl7[5].list.length === sl[5].list.length, sl7[4].stats.map((s) => s.v).join(' '));
  t('스크립트 오류 없음', A.errs.length === 0, A.errs.slice(0, 2));
  await A.ctx.close();

  // 5. 판정이 바뀌면 그 숫자 · 장이 빠진다(좋지 않은 것을 좋게 말하지 않는다)
  A = await mk({ api: () => live((d) => { const hh = d.health; hh.links.find((l) => l.key === 'pay').status = 'warn'; hh.links.find((l) => l.key === 'demand').status = 'bad'; hh.reserves.find((l) => l.key === 'payrun').status = 'warn'; }) });
  await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(400);
  const m1 = await walk(A.page), m1t = m1.map((x) => x.stats.map((s) => s.l).join('|') + ' ' + x.head).join(' ## ');
  t('보상 · 수요 · 지급 여력이 긍정이 아니면: 참여 장이 빠지고 그 숫자들이 사라진다', m1.every((x) => x.key !== 'pay') && !/보상을 받은 지갑|지급 여력|처음 보상/.test(m1t) && !/시장에 나온 물량을 모두 받아냈다/.test(m1t) && !/^판 양 대비 산 양/.test((m1.find((x) => x.key === 'demand') || { stats: [{ l: '' }] }).stats[0].l), m1.map((x) => x.key + ':' + x.stats.length).join(' '));
  t('그때 첫 장 제목도 좋음인 고리 수에 맞게 바뀐다', /4곳 가운데 1곳이 좋음/.test(m1[0].head) || m1[0].key !== 'top', m1[0].head);
  await A.ctx.close();
  A = await mk({ api: () => live((d) => { const hh = d.health; hh.links.forEach((l) => { if (!l.plain) l.status = 'bad'; }); hh.reserves.forEach((l) => { l.status = 'bad'; }); if (hh.index) hh.index.status = 'bad'; const a = d.ranges.all; a.kpi.user_sold_share = 0.95; a.kpi.buy_total = a.kpi.sell_total * 0.3; d.daily.forEach((r, i) => { if (r.pool_liq) r.pool_liq = 1000000 - i * 20000; }); a.wallets.forEach((w) => { w.impact = 'load'; }); a.conc.rebuyers = 0; if (d.deep) { d.deep.acc.score = 0.3; d.deep.week.movers = 1; d.deep.week.prev_movers = 9; } }) });
  await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(400);
  const m2 = await A.page.evaluate(() => ({ head: (document.querySelector('.dk-h') || {}).textContent, stats: document.querySelectorAll('.dk-stat').length, dots: document.querySelectorAll('[data-dk-dots] button').length, text: document.querySelector('[data-dk-stage]').textContent }));
  t('긍정이 거의 없을 때: 남은 것만 보여 주거나 「긍정으로 판정된 지표가 없습니다」', (m2.dots === 0 && /긍정으로 판정된 지표가 없습니다/.test(m2.head)) || (m2.dots >= 1 && m2.dots <= 3), m2);
  t('스크립트 오류 없음(판정을 바꾼 자료)', A.errs.length === 0, A.errs.slice(0, 2));
  await A.ctx.close();

  // 6. 주소로 바로 열기
  A = await mk({ path: '#present' });
  const u1 = await A.page.evaluate(() => ({ open: !document.querySelector('#deck').hidden, hash: location.hash }));
  await A.page.keyboard.press('Escape'); await A.page.waitForTimeout(250);
  const u2 = await A.page.evaluate(() => ({ open: !document.querySelector('#deck').hidden, hash: location.hash, y: window.scrollY }));
  t('주소 끝에 #present → 바로 발표 화면, 닫으면 주소에서 빠지고 맨 위', u1.open && u1.hash === '#present' && !u2.open && u2.hash === '' && u2.y === 0, [u1, u2]);
  await A.ctx.close();

  // 7. 휴대폰 · 어두운 화면 · 큰 화면
  A = await mk({ vp: { width: 390, height: 844 } });
  await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(400);
  const ph = await walk(A.page);
  t('휴대폰 390: 가로 넘침 · 잘린 글 없음(긴 장은 세로로 넘겨 본다)', ph.every((x) => x.wide <= 0 && x.clip === 0) && ph.slice(0, 5).every((x) => x.over <= 0), ph.map((x) => x.over + '/' + x.clip).join(' '));
  const hit = await A.page.evaluate(() => Array.from(document.querySelectorAll('#deck button')).filter((b) => !b.hidden && b.offsetParent).map((b) => { const r = b.getBoundingClientRect(); return Math.round(Math.min(r.width, r.height)); }));
  t('휴대폰: 단추 · 점의 누르는 자리가 28px 이상', hit.length >= 8 && hit.every((v) => v >= 28), hit.join(' '));
  // 옆으로 밀어 넘기기
  await A.page.keyboard.press('Home'); await A.page.waitForTimeout(150);
  await A.page.evaluate(() => { const st = document.querySelector('[data-dk-stage]'), r = st.getBoundingClientRect(); const ev = (type, x) => st.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'touch', clientX: x, clientY: r.top + 200 })); ev('pointerdown', 300); ev('pointerup', 120); });
  await A.page.waitForTimeout(250);
  t('손가락으로 왼쪽으로 밀면 다음 장', /^2 /.test(await A.page.evaluate(() => document.querySelector('[data-dk-pg]').textContent)));
  t('스크립트 오류 없음(390)', A.errs.length === 0, A.errs.slice(0, 2));
  await A.ctx.close();
  A = await mk({ dark: true, vp: { width: 1920, height: 1080 } });
  await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(400);
  const dk = await walk(A.page);
  const col = await A.page.evaluate(() => { const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; }; const cr = (a, b) => { const x = lum(a), y = lum(b); return Math.round((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) * 10) / 10; }; const bg = getComputedStyle(document.querySelector('#deck')).backgroundColor, hd = getComputedStyle(document.querySelector('.dk-h')), ft = getComputedStyle(document.querySelector('.dk-foot')); return { bg, head: cr(hd.color, bg), foot: cr(ft.color, bg), hpx: parseFloat(hd.fontSize) }; });
  t('1920×1080 · 어두운 화면: 넘침 없음 · 제목 60px 이상 · 글자 대비(제목 7 · 아랫줄 4.5 이상)', dk.every((x) => x.over <= 0 && x.clip === 0) && col.hpx >= 60 && col.head >= 7 && col.foot >= 4.5, col);
  await A.ctx.close();

  // 8. 인쇄 틀에는 발표 화면이 섞이지 않는다 · 전체 화면 판정은 그대로
  A = await mk();
  await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(300); await A.page.emulateMedia({ media: 'print' });
  t('발표 화면을 연 채 인쇄해도 발표 화면은 찍히지 않는다', await A.page.evaluate(() => getComputedStyle(document.querySelector('#deck')).display === 'none' && getComputedStyle(document.documentElement).overflow !== 'hidden'));
  await A.ctx.close();
  await browser.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
