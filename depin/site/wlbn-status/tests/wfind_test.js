// wlbn-status 28차 — 지갑 찾기: 주소로 찾고, 결과에 유형이 한눈에
const { chromium } = require('playwright');
const fs = require('fs');
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const BASE = 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 300) : '')); };
const D = JSON.parse(fs.readFileSync(R + 'public/snapshot.json', 'utf8'));
const ALL = D.ranges.all.wallets, D7 = D.ranges.d7.wallets;

(async () => {
  const browser = await chromium.launch();
  const mk = async (opts) => { opts = opts || {}; const ctx = await browser.newContext({ viewport: opts.vp || { width: 1280, height: 900 } }); const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e))); await page.goto(BASE, { waitUntil: 'load' }); await page.waitForTimeout(2500); return { page, errs, ctx }; };
  const rows = (page) => page.evaluate(() => Array.from(document.querySelectorAll('#wfind .wf-row')).map((b) => ({ id: b.getAttribute('data-wf-id'), name: b.querySelector('.wf-id').textContent, g: b.querySelector('.wf-g').textContent, type: (b.querySelector('.ichip.ty') || {}).textContent, tier: Array.from(b.querySelectorAll('.wf-chips .ichip:not(.ty)')).map((c) => c.textContent + '/' + c.className.replace('ichip ', '')).join(','), desc: (b.querySelector('.wf-d') || {}).textContent || '', nums: b.querySelector('.wf-n').textContent })));
  const say = (page) => page.evaluate(() => document.querySelector('[data-wf-say]').textContent);
  const type = async (page, q) => { await page.locator('[data-wf-in]').fill(q); await page.waitForTimeout(200); };

  let A = await mk();
  // 1. 여는 곳 · 처음 모습
  const ob = A.page.locator('[data-wf-open]');
  t('붙어 다니는 줄에 「지갑 찾기」 단추가 있다(기간 단추 옆)', await ob.count() === 1 && await A.page.evaluate(() => { const b = document.querySelector('[data-wf-open]'), s = document.querySelector('.bar .seg'); return !!b.closest('.bar') && Math.abs(b.getBoundingClientRect().top - s.getBoundingClientRect().top) < 12 && document.querySelector('#wfind').hidden; }));
  await ob.click(); await A.page.waitForTimeout(300);
  const st = await A.page.evaluate(() => ({ open: !document.querySelector('#wfind').hidden, focus: document.activeElement.hasAttribute('data-wf-in'), inert: document.querySelector('main.page').hasAttribute('inert') && document.querySelector('.bar').hasAttribute('inert'), lock: document.documentElement.classList.contains('wf-on'), say: document.querySelector('[data-wf-say]').textContent, types: Array.from(document.querySelectorAll('[data-wf-types] button')).map((b) => ({ k: b.getAttribute('data-wf-type'), n: +b.querySelector('b').textContent, t: b.textContent, title: b.title })), rows: document.querySelectorAll('.wf-row').length }));
  t('누르면 찾기 창이 뜨고 글 칸에 초점 · 뒤 화면은 빠진다', st.open && st.focus && st.inert && st.lock, st.say);
  t('처음에는 지갑 수와 유형 칩(지갑 수 합 = 전체)', new RegExp('지갑 ' + ALL.length + '곳').test(st.say) && st.rows === 0 && st.types.length >= 8 && st.types.reduce((a, x) => a + x.n, 0) === ALL.length && st.types.every((x) => x.title.length > 5), st.types.map((x) => x.t).join(' '));

  // 2. 앞 글자로 찾기 · 결과 한 줄의 내용
  const w0 = ALL.find((w) => w.g === 'user' && w.sold > 0 && w.paid > 0), head = w0.id.split('…')[0], tail = w0.id.split('…')[1];
  await type(A.page, head.slice(0, 4));
  const r1 = await rows(A.page), hit = r1.find((x) => x.id === w0.id), exp1 = ALL.filter((w) => w.id.toLowerCase().indexOf(head.slice(0, 4).toLowerCase()) >= 0).length;
  t('앞 네 글자(' + head.slice(0, 4) + ')로 찾으면 그 지갑이 나온다 · 결과 수 = 자료에서 센 수(' + exp1 + ')', !!hit && r1.length === Math.min(30, exp1), r1.length);
  t('결과 한 줄: 유형 칩 · 기여 단계 칩 · 유형의 조건 · 숫자', !!hit && hit.type === w0.type_name && /매우 긍정|긍정|보통|부정|매우 부정/.test(hit.tier) && hit.desc.length > 8 && hit.nums.indexOf('받은 양 ' + w0.paid.toLocaleString('en-US')) >= 0 && hit.nums.indexOf('판 양 ' + w0.sold.toLocaleString('en-US')) >= 0 && /일반 사용자/.test(hit.g), hit);
  const s1 = await say(A.page);
  t('위 줄에 찾은 수와 유형별 수가 한눈에', new RegExp('찾은 지갑 ' + exp1 + '곳').test(s1) && s1.indexOf(w0.type_name) >= 0 === r1.some((x) => x.type === w0.type_name) && /지갑 \d+/.test(s1.split('—')[1] || ''), s1);
  const tiers = { vp: '매우 긍정', p: '긍정', n: '보통', ng: '부정', vn: '매우 부정' };
  t('기여 단계 칩의 색 갈래가 낱말과 맞는다', r1.every((x) => !x.tier || x.tier.split(',').every((c) => { const p = c.split('/'); return tiers[p[1]] === p[0]; })), r1.slice(0, 3).map((x) => x.tier));

  // 3. 뒤 글자 · 줄인 주소 · 전체 주소 붙여 넣기 · 없는 주소
  await type(A.page, tail); const r2 = await rows(A.page);
  t('뒤 글자(' + tail + ')로 찾기', r2.some((x) => x.id === w0.id), r2.length);
  await type(A.page, w0.id); const r3 = await rows(A.page);
  await type(A.page, head + '...' + tail); const r3b = await rows(A.page);
  t('줄인 주소 그대로(… 나 ... 로 이은 꼴)로 찾으면 그 지갑 하나', r3.length === 1 && r3[0].id === w0.id && r3b.length === 1 && r3b[0].id === w0.id, [r3.length, r3b.length]);
  const full = head + 'ABCDEFGHJKLMNPQRSTUVWXYZ' + tail;
  await type(A.page, '  ' + full + ' '); const r4 = await rows(A.page);
  t('전체 주소를 붙여 넣으면(앞 · 뒤가 모두 맞는) 그 지갑 하나 · 앞뒤 빈칸은 무시', r4.length === 1 && r4[0].id === w0.id, r4.map((x) => x.id));
  await type(A.page, head + 'ABCDEFGHJKLMNPQRSTUVWXYZ' + 'zzzz'); const r5 = await rows(A.page), s5 = await say(A.page);
  t('앞만 맞고 뒤가 다른 전체 주소는 찾지 않는다 · 없으면 그렇게 적는다', r5.length === 0 && /맞는 지갑이 없다/.test(s5) && /앞 6자 · 뒤 4자/.test(s5), s5);

  // 4. 유형으로 고르기
  await type(A.page, '');
  const tk = st.types.find((x) => x.n >= 3 && x.n <= 25) || st.types[0];
  await A.page.locator('[data-wf-types] button[data-wf-type="' + tk.k + '"]').click(); await A.page.waitForTimeout(200);
  const r6 = await rows(A.page), s6 = await say(A.page), tyName = ALL.find((w) => w.type === tk.k).type_name;
  t('유형 칩(' + tk.t + ')을 누르면 그 유형의 지갑만 · 수가 칩과 같다', r6.length === Math.min(30, tk.n) && r6.every((x) => x.type === tyName) && new RegExp('찾은 지갑 ' + tk.n + '곳').test(s6) && await A.page.evaluate((k) => document.querySelector('[data-wf-types] button[data-wf-type="' + k + '"]').getAttribute('aria-pressed') === 'true', tk.k), s6);
  const acts = r6.map((x) => (ALL.find((w) => w.id === x.id) || {}).act || 0);
  t('결과는 활동량이 큰 순', acts.every((v, i) => i === 0 || acts[i - 1] >= v), acts.slice(0, 5));
  await A.page.locator('[data-wf-types] button[data-wf-type="' + tk.k + '"]').click(); await A.page.waitForTimeout(150);
  t('유형 칩을 한 번 더 누르면 풀린다', (await rows(A.page)).length === 0 && /주소를 적거나/.test(await say(A.page)));

  // 5. 고르면 「지갑 따라가 보기」로
  await type(A.page, w0.id); await A.page.locator('.wf-row').first().click(); await A.page.waitForTimeout(600);
  const pk = await A.page.evaluate(() => { const p = document.querySelector('#wallet-panel'), r = p.getBoundingClientRect(); return { closed: document.querySelector('#wfind').hidden, inert: document.querySelectorAll('[inert]').length, lock: document.documentElement.classList.contains('wf-on'), title: (document.querySelector('[data-w-title]') || {}).textContent, top: Math.round(r.top), shown: !p.hidden, ins: (document.querySelector('[data-w-ins]') || {}).textContent.slice(0, 60), focus: document.activeElement === p || p.contains(document.activeElement) }; });
  t('결과를 누르면 창이 닫히고 그 지갑의 「지갑 따라가 보기」가 화면에 온다(유형 · 기여가 풀이 머리에)', pk.closed && pk.inert === 0 && !pk.lock && pk.shown && pk.title === w0.id && pk.top >= 40 && pk.top < 500 && pk.ins.indexOf(w0.type_name) >= 0 && pk.focus, pk);

  // 6. 자판: / 로 열기 · ↓ ↑ · Enter · Esc
  await A.page.evaluate(() => { window.scrollTo({ top: 0, behavior: 'instant' }); document.activeElement.blur(); }); await A.page.waitForTimeout(150);
  await A.page.keyboard.press('/'); await A.page.waitForTimeout(250);
  const k1 = await A.page.evaluate(() => ({ open: !document.querySelector('#wfind').hidden, val: document.querySelector('[data-wf-in]').value, focus: document.activeElement.hasAttribute('data-wf-in') }));
  t('「/」 로 어디서든 연다(앞서 적은 글이 남아 있고 골라져 있다)', k1.open && k1.focus && k1.val === w0.id, k1);
  await A.page.keyboard.type(head.slice(0, 2)); await A.page.waitForTimeout(250);
  await A.page.keyboard.press('ArrowDown'); await A.page.keyboard.press('ArrowDown'); await A.page.waitForTimeout(80);
  const k2 = await A.page.evaluate(() => Array.from(document.querySelectorAll('.wf-row')).indexOf(document.activeElement));
  await A.page.keyboard.press('ArrowUp'); await A.page.keyboard.press('ArrowUp'); await A.page.waitForTimeout(80);
  const k3 = await A.page.evaluate(() => document.activeElement.hasAttribute('data-wf-in'));
  t('↓ 로 결과를 내려가고 ↑ 로 글 칸까지 돌아온다', k2 === 1 && k3, [k2, k3]);
  const first = (await rows(A.page))[0];
  await A.page.keyboard.press('Enter'); await A.page.waitForTimeout(500);
  t('글 칸에서 Enter = 맨 위 결과 고르기', await A.page.evaluate(() => document.querySelector('#wfind').hidden && (document.querySelector('[data-w-title]') || {}).textContent) === first.id, first.id);
  await A.page.evaluate(() => document.activeElement.blur()); await A.page.keyboard.press('/'); await A.page.waitForTimeout(200); await A.page.keyboard.press('Escape'); await A.page.waitForTimeout(200);
  t('Esc 로 닫힌다 · 뒤 화면이 다시 쓰인다', await A.page.evaluate(() => document.querySelector('#wfind').hidden && document.querySelectorAll('[inert]').length === 0));
  await A.page.locator('[data-search]').focus().catch(() => {}); await A.page.evaluate(() => { const i = document.querySelector('[data-search]'); if (i && i.offsetParent) i.focus(); });
  const inInput = await A.page.evaluate(() => document.activeElement.tagName === 'INPUT');
  if (inInput) { await A.page.keyboard.type('/'); await A.page.waitForTimeout(150); }
  t('다른 글 칸에 적는 중에는 「/」 가 찾기 창을 열지 않는다', !inInput || await A.page.evaluate(() => document.querySelector('#wfind').hidden), inInput);
  t('스크립트 오류 없음(1280)', A.errs.length === 0, A.errs.slice(0, 2));
  await A.ctx.close();

  // 7. 고른 기간에 기록이 없는 지갑: 전체 기간 기준으로 보여 주고, 고르면 기간을 전체로
  A = await mk();
  const only = ALL.find((w) => !D7.some((x) => x.id === w.id));
  await A.page.evaluate(() => document.querySelector('[data-range="d7"]').click()); await A.page.waitForTimeout(500);
  await A.page.locator('[data-wf-open]').click(); await A.page.waitForTimeout(250);
  const s7a = await say(A.page); await type(A.page, only.id);
  const r7 = await rows(A.page), s7 = await say(A.page);
  t('최근 7일을 고른 채: 지갑 수는 그 기간 것(' + D7.length + '곳)', new RegExp('지갑 ' + D7.length + '곳').test(s7a) && /최근 7일/.test(s7a), s7a);
  t('그 기간에 기록이 없는 지갑도 찾아 주고 「전체 기간 기준」이라고 적는다', r7.length === 1 && r7[0].id === only.id && /전체 기간 기준/.test(s7) && /전체 기간 기준/.test(r7[0].nums) && r7[0].type === only.type_name, s7);
  await A.page.locator('.wf-row').first().click(); await A.page.waitForTimeout(700);
  const p7 = await A.page.evaluate(() => ({ range: document.querySelector('[data-range="all"]').getAttribute('aria-pressed'), title: (document.querySelector('[data-w-title]') || {}).textContent, shown: !document.querySelector('#wallet-panel').hidden }));
  t('그 지갑을 고르면 기간이 전체로 바뀌고 「지갑 따라가 보기」가 뜬다', p7.range === 'true' && p7.shown && p7.title === only.id, p7);
  // 표 위의 찾기 칸도 같은 규칙
  const w1 = ALL.find((w) => w.g === 'user'), f1 = w1.id.split('…')[0] + 'ABCDEFGHJKLMNPQRSTUVWXYZ' + w1.id.split('…')[1];
  await A.page.evaluate(() => { const fa = document.querySelector('[data-fold-all]'); if (fa && /펴기/.test(fa.textContent)) fa.click(); }); await A.page.waitForTimeout(1200);
  await A.page.locator('[data-search]').fill(f1); await A.page.waitForTimeout(400);
  const tb = await A.page.evaluate(() => Array.from(document.querySelectorAll('#tb-wallets tbody tr')).map((tr) => tr.cells[1] ? tr.cells[1].textContent : tr.textContent));
  t('지갑별 표 위의 찾기 칸: 전체 주소를 붙여 넣어도 그 지갑 하나', tb.length === 1 && tb[0].indexOf(w1.id) === 0, tb.slice(0, 2));
  t('스크립트 오류 없음(기간 바꿈)', A.errs.length === 0, A.errs.slice(0, 2));
  await A.ctx.close();

  // 8. 휴대폰 · 어두운 화면 · 발표 화면과 겹치지 않음
  A = await mk({ vp: { width: 390, height: 844 } });
  const mb = await A.page.evaluate(() => { const b = document.querySelector('[data-wf-open]').getBoundingClientRect(), s = document.querySelector('.bar .seg').getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height), sameRow: Math.abs(b.top - s.top) < 10, over: document.documentElement.scrollWidth - window.innerWidth, barH: Math.round(document.querySelector('.bar').getBoundingClientRect().height), label: getComputedStyle(document.querySelector('[data-wf-open] span')).display }; });
  t('휴대폰 390: 찾기 단추가 기간 줄에 같이 있고(34px 이상) 줄 수는 그대로 · 넘침 없음', mb.sameRow && mb.h >= 34 && mb.w >= 34 && mb.over <= 0 && mb.barH <= 135 && mb.label === 'none', mb);
  await A.page.locator('[data-wf-open]').click(); await A.page.waitForTimeout(250); await type(A.page, 'r');
  const mo = await A.page.evaluate(() => { const box = document.querySelector('.wf-box').getBoundingClientRect(), rows = Array.from(document.querySelectorAll('.wf-row')); return { n: rows.length, over: document.documentElement.scrollWidth - window.innerWidth, boxIn: box.left >= 0 && box.right <= window.innerWidth && box.bottom <= window.innerHeight, clip: rows.filter((r) => r.scrollWidth > r.clientWidth + 1 || r.getBoundingClientRect().right > box.right + 0.5).length + (document.querySelector('.wf-types').getBoundingClientRect().right > box.right + 0.5 ? 1 : 0), typesH: Math.round(document.querySelector('.wf-types').getBoundingClientRect().height), listScroll: document.querySelector('.wf-list').scrollHeight > document.querySelector('.wf-list').clientHeight }; });
  t('휴대폰: 찾기 창이 화면 안에 들어오고 결과 줄이 잘리지 않는다(목록은 창 안에서 넘긴다)', mo.n === 30 && mo.over <= 0 && mo.boxIn && mo.clip === 0 && mo.listScroll && mo.typesH <= 44, mo);
  await A.page.keyboard.press('Escape'); await A.page.waitForTimeout(150);
  await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(300); await A.page.keyboard.press('/'); await A.page.waitForTimeout(200);
  t('발표 화면을 연 동안에는 찾기 창이 열리지 않는다', await A.page.evaluate(() => document.querySelector('#wfind').hidden && !document.querySelector('#deck').hidden));
  await A.page.emulateMedia({ media: 'print' });
  t('인쇄 틀에는 찾기 창 · 단추가 섞이지 않는다', await A.page.evaluate(() => getComputedStyle(document.querySelector('#wfind')).display === 'none'));
  t('스크립트 오류 없음(390)', A.errs.length === 0, A.errs.slice(0, 2));
  await A.ctx.close();
  await browser.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
