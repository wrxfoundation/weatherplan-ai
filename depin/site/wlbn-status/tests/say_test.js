// wlbn-status 31차 — 발표 대본 · 하단 자막 · 재생/멈춤 · 속도 · 자막 켜기/끄기
const { chromium } = require('playwright');
const fs = require('fs');
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const BASE = 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 320) : '')); };
const D = JSON.parse(fs.readFileSync(R + 'public/snapshot.json', 'utf8'));
const dur = (x) => Math.max(2200, Math.min(9000, 700 + String(x).replace(/\s/g, '').length * 170));
const st = (page) => page.evaluate(() => { const b = document.querySelector('#deck'), sub = b.querySelector('[data-dk-sub]'), pg = b.querySelector('[data-dk-prog]'), m = getComputedStyle(pg).transform; return { pg: b.querySelector('[data-dk-pg]').textContent, sub: sub.textContent, hidden: sub.hidden, n: b.querySelector('[data-dk-sub-n]').textContent, play: b.querySelector('[data-dk-auto]').getAttribute('aria-pressed'), playText: b.querySelector('[data-dk-auto]').textContent, rate: Array.from(b.querySelectorAll('[data-dk-rate]')).filter((x) => x.getAttribute('aria-pressed') === 'true').map((x) => x.textContent).join(), subBtn: b.querySelector('[data-dk-subbtn]').textContent, subOn: b.classList.contains('sub-on'), bar: m && m !== 'none' ? +m.replace(/^matrix\(/, '').split(',')[0] : 0 }; });
const allLines = async (page) => { const out = []; const n = await page.locator('[data-dk-dots] button').count(); await page.keyboard.press('Home'); await page.waitForTimeout(120); for (let i = 0; i < n; i++) { const cnt = +(await page.evaluate(() => document.querySelector('[data-dk-sub-n]').textContent)).split('/')[1]; const lines = []; for (let k = 0; k < cnt; k++) { lines.push(await page.evaluate(() => document.querySelector('[data-dk-sub]').textContent)); if (k < cnt - 1) await page.keyboard.press('ArrowDown'); } out.push({ key: await page.evaluate(() => document.querySelector('.dk-slide').getAttribute('data-dk-slide')), lines }); if (i < n - 1) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(120); } } await page.keyboard.press('Home'); await page.waitForTimeout(120); return out; };

(async () => {
  const browser = await chromium.launch();
  const live = (mut) => { const d = JSON.parse(JSON.stringify(D)); mut(d); return d; };
  const mk = async (o) => { o = o || {}; const ctx = await browser.newContext({ viewport: o.vp || { width: 1280, height: 720 }, reducedMotion: o.rm === false ? 'no-preference' : 'reduce', hasTouch: !!o.touch }); const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
    if (o.api) await page.route('**/snapshot.json*', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(o.api()) }));
    if (o.clock) await page.clock.install();
    await page.goto(BASE + (o.path || ''), { waitUntil: 'load' }); if (o.clock) await page.clock.runFor(2600); else await page.waitForTimeout(2500); return { page, errs, ctx }; };

  // ── 1. 대본 내용
  let A = await mk();
  await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(300);
  let s0 = await st(A.page);
  t('발표 화면을 열면 아랫줄에 자막이 보인다(첫 줄 · 1 / n)', !s0.hidden && s0.subOn && s0.sub === 'WLBN 운용 현황을 말씀드리겠습니다.' && /^1 \/ \d+$/.test(s0.n) && s0.play === 'false' && s0.playText === '재생', s0);
  const S = await allLines(A.page), flat = S.reduce((a, x) => a.concat(x.lines), []);
  t('일곱 장 모두 대본이 있다(장마다 세 줄 이상 · 46차 총평 포함)', S.length === 7 && S.every((x) => x.lines.length >= 3), S.map((x) => x.key + ':' + x.lines.length).join(' '));
  t('모든 줄이 높임말로 끝나거나(…니다.) 다음 줄로 이어진다(쉼표 · 「는」)', flat.every((x) => /니다\.$/.test(x) || /[,는]$/.test(x)), flat.filter((x) => !(/니다\.$/.test(x) || /[,는]$/.test(x))).slice(0, 3));
  t('한 줄은 42자 이하(넓은 화면에서 한 줄 자막)', flat.every((x) => x.length <= 42), flat.filter((x) => x.length > 42));
  t('가격 · 전망 · 수익 낱말이 없다', !/가격|시세|오를|오른|상승|하락|전망|수익|투자|저평가|목표/.test(flat.join(' ')), (flat.join(' ').match(/가격|시세|오를|오른|상승|하락|전망|수익|투자|저평가|목표/) || [''])[0]);
  t('여는 말: 기준 시각과 원장 기록 집계임을 말한다', S[0].lines[0] === 'WLBN 운용 현황을 말씀드리겠습니다.' && /^11월 23일 20시 12분 기준, 원장 기록을 집계한 값입니다\.$/.test(S[0].lines[1]), S[0].lines.slice(0, 2));
  const last = S.filter((x) => x.key === 'list')[0].lines;      // 46차: 모아 보기는 이제 끝에서 둘째 장(끝은 총평)
  { const end = S[S.length - 1].lines; t('맺는 말: 긍정 지표만 모은 화면 · 지급량과 가치는 보장되지 않는다(끝 장 — 46차부터 총평)', end.indexOf('이 화면은 긍정으로 판정된 지표만 모은 것입니다.') >= 0 && end.indexOf('보상의 지급량과 가치는 보장되지 않습니다.') >= 0 && end[end.length - 1] === '감사합니다.', end.slice(-4)); }
  t('모아 보기: 지켜볼 지표 · 부정 지표 개수도 말한다(좋은 것만 있는 것처럼 말하지 않는다)', last.indexOf('지켜볼 지표 9개와 부정 지표 2개는') >= 0 && last.indexOf('전체 화면에서 같은 기준으로 확인하실 수 있습니다.') >= 0, last.slice(0, 4));
  const dem = S.find((x) => x.key === 'demand').lines.join(' '), fx = D.health.facts;
  t('수요: 산 양 가운데 Wellbian bot 매입분을 밝힌다(숫자는 자료와 같다)', dem.indexOf('산 양 가운데 ' + fx.bot_buy.toLocaleString('en-US') + '개는 Wellbian bot의 매입이고,') >= 0 && dem.indexOf(fx.buy_out.toLocaleString('en-US') + '개는 밖의 지갑이 샀습니다.') >= 0 && /Wellbian bot의 매입이 포함된 수치입니다\./.test(S[0].lines.join(' ')), dem.slice(0, 120));
  t('참여: 숫자가 자료와 같다(보상을 받은 지갑 · 처음 받은 지갑 · 지급 여력)', S.find((x) => x.key === 'pay').lines.join(' ').indexOf('최근 7일 동안 ' + fx.paid_wallets + '곳의 지갑이 보상을 받았습니다. 그 가운데 ' + fx.new_wallets + '곳은 처음 보상을 받은 지갑입니다.') >= 0 && new RegExp('지금 속도로 ' + Math.round(fx.payrun) + '일 치 지급을 감당합니다').test(S.find((x) => x.key === 'pay').lines.join(' ')));
  t('보유 · 기여: 부정 쪽 지갑 수도 말한다', /부정 쪽은 \d+곳입니다\. 다섯 단계 모두 그림에 있습니다\./.test(S.find((x) => x.key === 'impact').lines.join(' ')));

  // ── 2. 자막 손으로 넘기기 · 켜기/끄기 · 속도 단추
  await A.page.keyboard.press('ArrowDown'); await A.page.waitForTimeout(80);
  let s1 = await st(A.page);
  t('↓ 로 다음 문장 · ↑ 로 이전 문장', s1.sub === S[0].lines[1] && /^2 \//.test(s1.n) && (await (async () => { await A.page.keyboard.press('ArrowUp'); await A.page.waitForTimeout(80); return (await st(A.page)).sub; })()) === S[0].lines[0]);
  await A.page.locator('[data-dk-sub]').click(); await A.page.waitForTimeout(80);
  t('자막을 누르면 다음 문장', (await st(A.page)).sub === S[0].lines[1]);
  for (let k = 0; k < S[0].lines.length - 1; k++) await A.page.keyboard.press('ArrowDown'); await A.page.waitForTimeout(200);      // 둘째 줄에서 끝 줄까지 가고 한 번 더
  s1 = await st(A.page);
  t('끝 문장에서 ↓ 를 더 누르면 다음 장의 첫 문장', /^2 /.test(s1.pg) && s1.sub === S[1].lines[0] && /^1 \//.test(s1.n), s1);
  await A.page.keyboard.press('ArrowRight'); await A.page.waitForTimeout(150);
  t('→ 로 장을 넘기면 그 장의 첫 문장부터', (await st(A.page)).sub === S[2].lines[0]);
  await A.page.locator('[data-dk-subbtn]').click(); await A.page.waitForTimeout(80);
  s1 = await st(A.page);
  t('「자막 끄기」 → 자막이 사라지고 단추는 「자막 켜기」', s1.hidden && !s1.subOn && s1.subBtn === '자막 켜기' && s1.n === '', s1);
  await A.page.keyboard.press('c'); await A.page.waitForTimeout(80);
  t('C 로 다시 켠다', !(await st(A.page)).hidden && (await st(A.page)).subBtn === '자막 끄기');
  await A.page.locator('[data-dk-rate="1.5"]').click(); await A.page.waitForTimeout(60);
  const r15 = (await st(A.page)).rate; await A.page.keyboard.press('3'); await A.page.waitForTimeout(60);
  const r2 = (await st(A.page)).rate;
  t('속도 단추 1× · 1.5× · 2×(자판 1 · 2 · 3)', r15 === '1.5×' && r2 === '2×', [r15, r2]);
  const pref = await A.page.evaluate(() => localStorage.getItem('wlbn-deck-1'));
  await A.page.keyboard.press('Escape'); await A.page.waitForTimeout(150); await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(250);
  t('속도 · 자막 설정은 이 기기에 기억된다(다시 열어도 2×)', /"rate":2/.test(pref) && (await st(A.page)).rate === '2×', pref);
  await A.page.keyboard.press('1'); await A.page.waitForTimeout(60);
  t('스크립트 오류 없음(자막)', A.errs.length === 0, A.errs.slice(0, 2));
  await A.ctx.close();

  // ── 3. 재생 · 멈춤 · 속도(시계를 손으로 돌린다)
  A = await mk({ clock: true });
  await A.page.locator('[data-present]').click(); await A.page.clock.runFor(300);
  await A.page.locator('[data-dk-auto]').click(); await A.page.clock.runFor(50);
  let p0 = await st(A.page);
  t('「재생」을 누르면 「멈춤」으로 바뀐다 · 첫 문장부터', p0.play === 'true' && p0.playText === '멈춤' && p0.sub === S[0].lines[0], p0);
  const d0 = dur(S[0].lines[0]);
  await A.page.clock.runFor(d0 - 400); const pA = (await st(A.page)).sub; await A.page.clock.runFor(500); const pB = (await st(A.page)).sub;
  t('1배속: 한 줄을 (0.7초 + 글자 수 × 0.17초) 동안 보여 주고 다음 줄로', pA === S[0].lines[0] && pB === S[0].lines[1], [d0, pA, pB]);
  // 멈춤 → 시간이 지나도 그대로 → 이어서
  await A.page.keyboard.press('p'); await A.page.clock.runFor(50);
  const q0 = await st(A.page); await A.page.clock.runFor(20000); const q1 = await st(A.page);
  t('P(멈춤): 20초가 지나도 그 문장 그대로 · 단추는 「재생」', q0.play === 'false' && q0.playText === '재생' && q1.sub === S[0].lines[1] && q1.pg === q0.pg, [q0.playText, q1.sub]);
  await A.page.keyboard.press('p'); await A.page.clock.runFor(dur(S[0].lines[1]) + 300);
  t('다시 재생하면 멈춘 자리에서 이어 간다', (await st(A.page)).sub === S[0].lines[2], (await st(A.page)).sub);
  // 2배속: 그 장의 남은 줄이 절반 시간에 끝나고 다음 장으로
  await A.page.locator('[data-dk-rate="2"]').click(); await A.page.clock.runFor(30);
  const rest = S[0].lines.slice(2).reduce((a, x) => a + dur(x), 0) / 2;
  await A.page.clock.runFor(rest - 1500); const h0 = await st(A.page); await A.page.clock.runFor(1900); const h1 = await st(A.page);
  t('2배속: 남은 줄이 절반 시간에 끝나고 다음 장의 첫 문장으로', /^1 /.test(h0.pg) && /^2 /.test(h1.pg) && h1.sub === S[1].lines[0] && h1.rate === '2×', [h0.pg, h1.pg, h1.sub]);
  // 끝 장 → 처음으로
  await A.page.keyboard.press('End'); await A.page.clock.runFor(100);
  const endMs = S[S.length - 1].lines.reduce((a, x) => a + dur(x), 0) / 2;
  await A.page.clock.runFor(endMs + 600);
  const e1 = await st(A.page);
  t('끝 장의 대본이 끝나면 첫 장으로 돌아가 이어 간다 · 손으로 넘겨도 재생은 이어진다', /^1 /.test(e1.pg) && e1.play === 'true' && e1.sub === S[0].lines[0], e1);
  // 자막을 꺼도 재생은 대본 속도로
  await A.page.keyboard.press('c'); await A.page.clock.runFor(S[0].lines.reduce((a, x) => a + dur(x), 0) / 2 + 600);
  const c1 = await st(A.page);
  t('자막을 꺼도 재생은 대본 길이에 맞춰 넘어간다', c1.hidden && /^2 /.test(c1.pg) && c1.play === 'true', c1);
  await A.page.keyboard.press('c'); await A.page.keyboard.press('Escape'); await A.page.clock.runFor(60000);
  const z = await A.page.evaluate(() => ({ hidden: document.querySelector('#deck').hidden, play: document.querySelector('[data-dk-auto]').getAttribute('aria-pressed') }));
  t('재생 중에 닫으면 멈춘다(닫힌 뒤 혼자 넘어가지 않는다)', z.hidden && z.play === 'false', z);
  t('스크립트 오류 없음(재생)', A.errs.length === 0, A.errs.slice(0, 2));
  await A.ctx.close();

  // ── 4. 위쪽 줄(그 장의 대본이 얼마나 지났는지) — 움직임이 있는 기기
  A = await mk({ rm: false });
  await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(2600);
  const b0 = (await st(A.page)).bar; await A.page.locator('[data-dk-auto]').click(); await A.page.waitForTimeout(1500);
  const b1 = (await st(A.page)).bar; await A.page.keyboard.press('p'); await A.page.waitForTimeout(150); const b2 = (await st(A.page)).bar; await A.page.waitForTimeout(900); const b3 = (await st(A.page)).bar;
  t('재생하면 위쪽 줄이 차오르고, 멈추면 그 자리에 선다', b0 === 0 && b1 > 0.01 && b1 < 0.2 && Math.abs(b3 - b2) < 0.002 && b2 >= b1, [b0, b1, b2, b3]);
  await A.ctx.close();

  // ── 5. 판정이 바뀌면 그 문장도 빠진다
  A = await mk({ api: () => live((d) => { const hh = d.health; hh.links.find((l) => l.key === 'pay').status = 'warn'; hh.links.find((l) => l.key === 'demand').status = 'bad'; hh.reserves.find((l) => l.key === 'payrun').status = 'warn'; }) });
  await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(300);
  const S2 = await allLines(A.page), f2 = S2.reduce((a, x) => a.concat(x.lines), []).join(' ');
  t('보상 · 수요 · 지급 여력이 긍정이 아니면 그 문장들이 대본에서 빠진다', !/보상을 받은 지갑은|보상을 받았습니다|지급을 감당합니다|매수됐습니다|Wellbian bot의 매입이 포함/.test(f2) && S2.every((x) => x.key !== 'pay'), S2.map((x) => x.key + ':' + x.lines.length).join(' '));
  t('그때도 여는 말 · 맺는 말은 남는다', S2[0].lines[0] === 'WLBN 운용 현황을 말씀드리겠습니다.' && S2[S2.length - 1].lines.indexOf('보상의 지급량과 가치는 보장되지 않습니다.') >= 0);
  await A.ctx.close();

  // ── 6. 화면: 1280×720 에서 자막을 켠 채 넘침 없음 · 휴대폰
  A = await mk();
  await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(300);
  const fit = []; for (let i = 0; i < 6; i++) { fit.push(await A.page.evaluate(() => { const s = document.querySelector('[data-dk-stage]'), sub = document.querySelector('[data-dk-sub]').getBoundingClientRect(), foot = document.querySelector('[data-dk-foot]').getBoundingClientRect(); return (s.scrollHeight - s.clientHeight) + '/' + (s.scrollWidth - s.clientWidth) + '/' + (sub.bottom <= foot.top + 1 && sub.height < 50); })); await A.page.keyboard.press('ArrowRight'); await A.page.waitForTimeout(120); }
  t('1280×720: 자막을 켠 채 여섯 장 모두 화면 안에 들어온다 · 자막은 한 줄', fit.every((x) => x === '0/0/true'), fit);
  t('맨 아랫줄(긍정 지표만 · 가치 비보장)은 그대로 보인다', /긍정으로 판정된 지표만 모은 발표용 화면/.test(await A.page.evaluate(() => document.querySelector('[data-dk-foot]').textContent)));
  await A.ctx.close();
  A = await mk({ vp: { width: 390, height: 844 }, touch: true });
  await A.page.locator('[data-present]').click(); await A.page.waitForTimeout(300);
  const ph = await A.page.evaluate(() => { const W = window.innerWidth, q = (s) => document.querySelector(s).getBoundingClientRect(), tl = q('.dk-tools'), br = q('.dk-brand'), sub = q('[data-dk-sub]'), pv = q('[data-dk-prev]'), nx = q('[data-dk-next]'); return { over: document.documentElement.scrollWidth - W, toolsIn: tl.left >= 0 && tl.right <= W, apart: tl.top >= br.bottom - 1 || br.right <= tl.left + 1, subW: Math.round(sub.width), subAbove: sub.bottom <= pv.top + 1, navRow: Math.abs(pv.top - nx.top) < 2, btns: ['[data-dk-auto]', '[data-dk-rate="2"]', '[data-dk-subbtn]', '[data-dk-close]'].every((s) => !!document.querySelector(s).offsetParent) }; });
  t('휴대폰 390: 단추 줄이 제목 아래로 내려가 겹치지 않고, 자막은 이전 · 다음 단추 위에 한 줄을 다 쓴다', ph.over <= 0 && ph.toolsIn && ph.apart && ph.subW > 300 && ph.subAbove && ph.navRow && ph.btns, ph);
  await A.ctx.close();

  // ── 7. 주소 끝 #present=auto → 열자마자 재생
  A = await mk({ path: '#present=auto' });
  const u = await st(A.page);
  t('주소 끝 #present=auto → 열자마자 재생(자막과 함께)', u.play === 'true' && !u.hidden && u.playText === '멈춤', u);
  await A.ctx.close();
  await browser.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
