// wlbn-status 29차 — 발표 화면의 움직임: 장 전환 · 낱말씩 뜨는 제목 · 숫자 올라가기 · 그림 그려지기 · 배경 빛 · 자동 넘김 · 움직임 줄이기
const { chromium } = require('playwright');
const BASE = 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 300) : '')); };

(async () => {
  const browser = await chromium.launch();
  const mk = async (opts) => { opts = opts || {}; const ctx = await browser.newContext({ viewport: opts.vp || { width: 1280, height: 720 }, reducedMotion: opts.rm ? 'reduce' : 'no-preference' }); const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e))); await page.goto(BASE + (opts.path || ''), { waitUntil: 'load' }); await page.waitForTimeout(2500); return { page, errs, ctx }; };
  const an = (page, sel, pseudo) => page.evaluate((a) => { const el = document.querySelector(a[0]); if (!el) return null; const cs = getComputedStyle(el, a[1] || undefined); return { name: cs.animationName, dur: cs.animationDuration, iter: cs.animationIterationCount }; }, [sel, pseudo || '']);

  let A = await mk();
  await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(90);
  // 1. 여는 순간: 움직임 묶음이 붙고 숫자는 0에서 올라간다
  const o0 = await A.page.evaluate(() => { const s = document.querySelector('.dk-slide'); return { cls: s.className, words: s.querySelectorAll('.dk-h .dk-w').length, head: s.querySelector('.dk-h').textContent, label: s.querySelector('.dk-h').getAttribute('aria-label'), vals: Array.from(s.querySelectorAll('.dk-v')).map((v) => ({ now: v.firstChild.nodeValue, to: v.getAttribute('aria-label') })), sweep: document.querySelector('[data-dk-sweep]').classList.contains('run') }; });
  t('열면 장에 움직임 묶음(dk-anim · dk-open)이 붙고 빛 띠가 지나간다', /dk-anim/.test(o0.cls) && /dk-open/.test(o0.cls) && o0.sweep, o0.cls);
  t('제목은 낱말씩 나뉘어 뜬다(글 · 읽어 주는 글은 한 문장 그대로)', o0.words >= 3 && o0.head === o0.label && o0.head.split(' ').length === o0.words, [o0.words, o0.head]);
  t('숫자는 0 쪽에서 시작한다(큰 숫자가 아직 제 값이 아니다)', o0.vals.length === 4 && o0.vals.some((v) => v.to.indexOf(v.now) !== 0) && o0.vals.every((v) => /^[+\-−]?[\d.,]+$/.test(v.now)), o0.vals.map((v) => v.now + '→' + v.to).join(' '));
  await A.page.waitForTimeout(600);
  const o1 = await A.page.evaluate(() => Array.from(document.querySelectorAll('.dk-slide .dk-v')).map((v) => v.firstChild.nodeValue));
  await A.page.waitForTimeout(1700);
  const o2 = await A.page.evaluate(() => Array.from(document.querySelectorAll('.dk-slide .dk-v')).map((v) => ({ now: v.textContent, to: v.getAttribute('aria-label') })));
  t('올라가는 동안 자릿수 꼴(쉼표 · 소수 자리)을 지킨다', o1.length === 4 && /^\d{1,3}(,\d{3})*$/.test(o1[1]) && /^\d+\.\d$/.test(o1[2]), o1);
  t('2.4초 뒤에는 모든 숫자가 제 값 그대로', o2.every((v) => v.now === v.to), o2.map((v) => v.now).join(' '));
  const ic = await A.page.evaluate(() => { const sh = Array.from(document.querySelectorAll('.dk-slide .dk-ico svg > *')); return { n: sh.length, pl: sh.every((e) => e.getAttribute('pathLength') === '1'), draw: getComputedStyle(sh[0]).animationName, off: getComputedStyle(sh[sh.length - 1]).strokeDashoffset, float: getComputedStyle(document.querySelector('.dk-slide .dk-ico svg')).animationName, shine: getComputedStyle(document.querySelector('.dk-ins-k')).animationName }; });
  t('아이콘: 선이 그려지고(끝나면 다 그려진 채) 그 뒤로 살짝 떠 있다 · 「핵심」 꼬리표에 빛', ic.n >= 2 && ic.pl && ic.draw === 'dk-draw' && parseFloat(ic.off) === 0 && ic.float === 'dk-float' && ic.shine === 'dk-shine', ic);
  const bg = [await an(A.page, '#deck', '::before'), await an(A.page, '#deck', '::after')];
  t('뒤에서 빛 덩이 둘이 늘 천천히 떠다닌다', bg[0].name === 'dk-blob-a' && bg[1].name === 'dk-blob-b' && bg[0].iter === 'infinite' && parseFloat(bg[0].dur) >= 15, bg);

  // 2. 넘기는 방향 · 그림
  await A.page.keyboard.press('ArrowRight'); await A.page.waitForTimeout(120);
  const n1 = await A.page.evaluate(() => { const s = document.querySelector('.dk-slide'); const bars = s.querySelectorAll('.dk-bar'); return { cls: s.className, key: s.getAttribute('data-dk-slide'), bars: bars.length, barAnim: bars[0] ? getComputedStyle(bars[0]).animationName : '', stagger: bars.length > 3 ? [getComputedStyle(bars[0]).animationDelay, getComputedStyle(bars[bars.length - 1]).animationDelay] : [], stat: getComputedStyle(s.querySelector('.dk-stat')).animationName, statDelays: Array.from(s.querySelectorAll('.dk-stat')).map((x) => getComputedStyle(x).animationDelay) }; });
  t('다음 장은 오른쪽에서 들어온다(dk-next) · 숫자 카드는 차례로 올라온다', /dk-next/.test(n1.cls) && n1.key === 'pay' && n1.stat === 'dk-rise' && new Set(n1.statDelays).size === n1.statDelays.length, n1.statDelays);
  t('막대 그림: 막대가 밑에서 차례로 자란다', n1.bars >= 10 && n1.barAnim === 'dk-bar' && parseFloat(n1.stagger[1]) > parseFloat(n1.stagger[0]), [n1.bars, n1.stagger]);
  await A.page.keyboard.press('ArrowRight'); await A.page.waitForTimeout(150);
  const n2 = await A.page.evaluate(() => { const s = document.querySelector('.dk-slide'), ln = s.querySelector('.dk-line'); return { key: s.getAttribute('data-dk-slide'), line: ln ? getComputedStyle(ln).animationName : '', off0: ln ? parseFloat(getComputedStyle(ln).strokeDashoffset) : null, ping: s.querySelector('.dk-ping') ? getComputedStyle(s.querySelector('.dk-ping')).animationIterationCount : '', area: s.querySelector('.dk-area') ? getComputedStyle(s.querySelector('.dk-area')).animationName : '' }; });
  await A.page.waitForTimeout(2400);
  const n2b = await A.page.evaluate(() => { const ln = document.querySelector('.dk-slide .dk-line'); return ln ? parseFloat(getComputedStyle(ln).strokeDashoffset) : null; });
  t('선 그림: 선이 왼쪽에서부터 그려지고 끝점이 깜박인다', n2.key === 'pool' && n2.line === 'dk-draw' && n2.off0 > 0.3 && n2b === 0 && n2.ping === 'infinite' && n2.area === 'dk-fade', [n2.off0, n2b]);
  await A.page.keyboard.press('ArrowLeft'); await A.page.waitForTimeout(120);
  t('앞 장은 왼쪽에서 들어온다(dk-prev)', /dk-prev/.test(await A.page.evaluate(() => document.querySelector('.dk-slide').className)));
  await A.page.keyboard.press('End'); await A.page.waitForTimeout(150); await A.page.keyboard.press('ArrowLeft'); await A.page.waitForTimeout(150);      // 46차: 끝 장은 총평 — 모아 보기는 그 앞
  const ls = await A.page.evaluate(() => { const li = Array.from(document.querySelectorAll('.dk-slide .dk-list li')); return { n: li.length, anim: li[0] ? getComputedStyle(li[0]).animationName : '', d: li.length > 2 ? [getComputedStyle(li[0]).animationDelay, getComputedStyle(li[li.length - 1]).animationDelay] : [] }; });
  t('모아 보기: 목록이 차례로 올라온다', ls.n >= 8 && ls.anim === 'dk-rise' && parseFloat(ls.d[1]) > parseFloat(ls.d[0]), ls);

  // 3. 다시 그릴 때(화면 크기 · 자료)는 놀지 않는다 · 움직임이 화면을 넘치게 하지 않는다
  await A.page.keyboard.press('Home'); await A.page.waitForTimeout(2600);
  await A.page.setViewportSize({ width: 1200, height: 700 }); await A.page.waitForTimeout(500);
  const rs = await A.page.evaluate(() => { const s = document.querySelector('.dk-slide'); return { cls: s.className, vals: Array.from(s.querySelectorAll('.dk-v')).every((v) => v.textContent === v.getAttribute('aria-label')), sweep: document.querySelector('[data-dk-sweep]').classList.contains('run') }; });
  t('화면 크기가 바뀌어 다시 그릴 때는 움직임 없이 바로 제 값', !/dk-anim/.test(rs.cls) && rs.vals && !rs.sweep, rs.cls);
  await A.page.setViewportSize({ width: 1280, height: 720 }); await A.page.waitForTimeout(400);
  let overs = [];
  for (let i = 0; i < 6; i++) { await A.page.keyboard.press(i ? 'ArrowRight' : 'Home'); for (const w of [60, 400, 2100]) { await A.page.waitForTimeout(w); overs.push(await A.page.evaluate((last) => { const st = document.querySelector('[data-dk-stage]'), cs = getComputedStyle(st), dy = st.scrollHeight - st.clientHeight, bar = st.offsetWidth - st.clientWidth; const doc = document.documentElement.scrollWidth - window.innerWidth; return (doc <= 0 && bar === 0 && cs.overflowX === 'hidden' && (dy <= 0 || cs.overflowY === 'hidden') && (!last || (dy <= 0 && cs.overflowY === 'auto'))) ? 'ok' : [doc, bar, dy, cs.overflowY].join('/'); }, w === 2100)); } }
  t('움직이는 동안 스크롤 막대가 생기지 않고(여섯 장 × 세 시점), 끝나면 넘침 없이 평소대로', overs.every((o) => o === 'ok'), Array.from(new Set(overs)));

  // 4. 재생(31차에 「자동 넘김」이 대본 재생으로 바뀌었다 — 줄 · 장이 넘어가는 시간은 say_test 가 본다)
  await A.page.keyboard.press('Home'); await A.page.waitForTimeout(300);
  const ab = A.page.locator('[data-dk-auto]');
  const bar = () => A.page.evaluate(() => { const m = getComputedStyle(document.querySelector('[data-dk-prog]')).transform; return m && m !== 'none' ? +m.replace(/^matrix\(/, '').split(',')[0] : 0; });
  await ab.click(); await A.page.waitForTimeout(900);
  const a0 = await A.page.evaluate(() => ({ pressed: document.querySelector('[data-dk-auto]').getAttribute('aria-pressed'), text: document.querySelector('[data-dk-auto]').textContent, pg: document.querySelector('[data-dk-pg]').textContent })), a0bar = await bar();
  t('「재생」을 누르면 켜지고 위쪽 줄이 차오른다', a0.pressed === 'true' && a0.text === '멈춤' && a0bar > 0 && /^1 /.test(a0.pg), [a0, a0bar]);
  await A.page.keyboard.press('ArrowRight'); await A.page.waitForTimeout(700);
  const a1 = await A.page.evaluate(() => ({ pg: document.querySelector('[data-dk-pg]').textContent, cls: document.querySelector('.dk-slide').className, pressed: document.querySelector('[data-dk-auto]').getAttribute('aria-pressed') }));
  t('재생 중에 손으로 넘겨도 재생은 이어진다(움직임과 함께)', /^2 /.test(a1.pg) && /dk-next/.test(a1.cls) && a1.pressed === 'true', a1);
  await A.page.keyboard.press('p'); await A.page.waitForTimeout(200);
  const b1 = await bar(); await A.page.waitForTimeout(900); const b2 = await bar();
  const a2 = await A.page.evaluate(() => ({ pressed: document.querySelector('[data-dk-auto]').getAttribute('aria-pressed'), text: document.querySelector('[data-dk-auto]').textContent }));
  t('P 로 멈추면 위쪽 줄도 그 자리에 선다', a2.pressed === 'false' && a2.text === '재생' && Math.abs(b2 - b1) < 0.002, [a2, b1, b2]);
  await ab.click(); await A.page.waitForTimeout(200); await A.page.keyboard.press('Escape'); await A.page.waitForTimeout(600);
  const a3 = await A.page.evaluate(() => ({ hidden: document.querySelector('#deck').hidden, pressed: document.querySelector('[data-dk-auto]').getAttribute('aria-pressed') }));
  t('켜 둔 채 닫으면 재생도 꺼진다(닫힌 뒤 혼자 넘어가지 않는다)', a3.hidden && a3.pressed === 'false', a3);
  t('스크립트 오류 없음(움직임)', A.errs.length === 0, A.errs.slice(0, 2));
  await A.ctx.close();

  // 5. 주소 끝 #present=auto
  A = await mk({ path: '#present=auto' });
  const u = await A.page.evaluate(() => ({ open: !document.querySelector('#deck').hidden, pressed: document.querySelector('[data-dk-auto]').getAttribute('aria-pressed') }));
  await A.page.keyboard.press('Escape'); await A.page.waitForTimeout(200);
  t('주소 끝 #present=auto → 열자마자 재생 · 닫으면 주소에서 빠진다', u.open && u.pressed === 'true' && await A.page.evaluate(() => location.hash) === '', u);
  await A.ctx.close();

  // 6. 움직임 줄이기 설정
  A = await mk({ rm: true });
  await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(120);
  const r = await A.page.evaluate(() => { const s = document.querySelector('.dk-slide'); return { cls: s.className, vals: Array.from(s.querySelectorAll('.dk-v')).every((v) => v.textContent === v.getAttribute('aria-label')), blob: getComputedStyle(document.querySelector('#deck'), '::before').animationName, float: getComputedStyle(s.querySelector('.dk-ico svg')).animationName, shine: getComputedStyle(s.querySelector('.dk-ins-k')).animationName, sweep: document.querySelector('[data-dk-sweep]').classList.contains('run'), off: parseFloat(getComputedStyle(s.querySelector('.dk-ico svg > *')).strokeDashoffset) }; });
  t('「움직임 줄이기」를 켠 기기: 움직임 없이 바로 다 보인다(숫자 · 아이콘 · 배경 고정)', !/dk-anim/.test(r.cls) && r.vals && r.blob === 'none' && r.float === 'none' && r.shine === 'none' && !r.sweep && r.off === 0, r);
  await A.page.locator('[data-dk-auto]').click(); await A.page.waitForTimeout(500); await A.page.keyboard.press('ArrowRight'); await A.page.waitForTimeout(300);
  const rmA = await A.page.evaluate(() => ({ pressed: document.querySelector('[data-dk-auto]').getAttribute('aria-pressed'), pg: document.querySelector('[data-dk-pg]').textContent, cls: document.querySelector('.dk-slide').className, tr: getComputedStyle(document.querySelector('[data-dk-prog]')).transitionDuration, sub: getComputedStyle(document.querySelector('[data-dk-sub]')).animationName }));
  t('그 기기에서도 재생은 된다(전환 · 위쪽 줄 · 자막의 움직임만 없다)', rmA.pressed === 'true' && /^2 /.test(rmA.pg) && !/dk-anim/.test(rmA.cls) && rmA.tr === '0s' && rmA.sub === 'none', rmA);
  t('스크립트 오류 없음(움직임 줄이기)', A.errs.length === 0, A.errs.slice(0, 2));
  await A.ctx.close();

  // 7. 휴대폰
  A = await mk({ vp: { width: 390, height: 844 } });
  await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(2500);
  const ph = await A.page.evaluate(() => { const tl = document.querySelector('.dk-tools').getBoundingClientRect(), br = document.querySelector('.dk-brand').getBoundingClientRect(); return { over: document.documentElement.scrollWidth - window.innerWidth, toolsIn: tl.right <= window.innerWidth && tl.left >= 0, noOverlap: tl.top >= br.bottom - 1 || br.right <= tl.left + 1, auto: !!document.querySelector('[data-dk-auto]').offsetParent, vals: Array.from(document.querySelectorAll('.dk-v')).every((v) => v.textContent === v.getAttribute('aria-label')) }; });
  t('휴대폰 390: 재생 · 속도 · 자막 단추가 들어가도 윗줄이 겹치지 않고 넘침 없음', ph.over <= 0 && ph.toolsIn && ph.noOverlap && ph.auto && ph.vals, ph);
  await A.ctx.close();
  await browser.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
