// wlbn-status 32차 — 발표 대본을 읽어 주는 목소리: 기본 꺼짐 · 남자 목소리 먼저 · 재생은 읽기가 끝나면 넘어감 · 멈춤/속도/닫기
//   머리 없는 브라우저에는 목소리가 없으므로 음성 합성을 가짜로 바꿔 넣는다(무엇을 · 어떤 목소리로 · 어떤 빠르기로 읽으라고 했는지 적어 둔다)
const { chromium } = require('playwright');
const BASE = 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 340) : '')); };
const V_ALL = [{ name: 'Google 한국의', lang: 'ko-KR', localService: false }, { name: 'Microsoft Heami - Korean (Korea)', lang: 'ko-KR', localService: true }, { name: 'Microsoft InJoon Online (Natural) - Korean (Korea)', lang: 'ko-KR', localService: false }, { name: 'Samantha', lang: 'en-US', localService: true }];
const mock = (cfg) => {
  window.__spoken = []; window.__cancels = 0; window.__speakMs = cfg.ms || 1000;
  if (cfg.none) { Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true }); return; }
  window.SpeechSynthesisUtterance = function (text) { this.text = text; this.rate = 1; this.pitch = 1; this.voice = null; this.lang = ''; };
  const tts = { _cur: null, _t: 0, getVoices: () => cfg.voices, resume() {}, pause() {}, addEventListener() {},
    speak(u) { window.__spoken.push({ text: u.text, rate: u.rate, pitch: u.pitch, voice: u.voice && u.voice.name, lang: u.lang }); this._cur = u; if (cfg.silent) return; this._t = setTimeout(() => { if (this._cur === u) { this._cur = null; if (u.onend) u.onend({}); } }, window.__speakMs); },
    cancel() { window.__cancels += 1; clearTimeout(this._t); const u = this._cur; this._cur = null; if (u && u.onerror) u.onerror({ error: 'canceled' }); } };      // 진짜 브라우저처럼 끊긴 문장에 오류 신호를 준다
  Object.defineProperty(window, 'speechSynthesis', { value: tts, configurable: true });
};
const st = (page) => page.evaluate(() => { const b = document.querySelector('#deck'), vb = b.querySelector('[data-dk-voice]'); return { pg: b.querySelector('[data-dk-pg]').textContent, sub: b.querySelector('[data-dk-sub]').textContent, n: b.querySelector('[data-dk-sub-n]').textContent, play: b.querySelector('[data-dk-auto]').getAttribute('aria-pressed'), voice: vb.getAttribute('aria-pressed'), vText: vb.textContent, vHidden: vb.hidden, msg: b.querySelector('[data-dk-vmsg]').textContent, spoken: window.__spoken.slice(), cancels: window.__cancels }; });

(async () => {
  const browser = await chromium.launch();
  const mk = async (cfg, o) => { o = o || {}; const ctx = await browser.newContext({ viewport: o.vp || { width: 1280, height: 720 }, reducedMotion: 'reduce' }); const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
    await page.clock.install(); await page.addInitScript(mock, cfg); await page.goto(BASE + (o.path || ''), { waitUntil: 'load' }); await page.clock.runFor(2600); return { page, errs, ctx, run: (ms) => page.clock.runFor(ms) }; };

  // ── 1. 기본 꺼짐
  let A = await mk({ voices: V_ALL });
  await A.page.locator('[data-present]').click(); await A.run(300);
  let s = await st(A.page);
  t('기본은 꺼짐: 단추 「목소리 켜기」 · 눌림 아님 · 아무것도 읽지 않는다', s.voice === 'false' && s.vText === '목소리 켜기' && !s.vHidden && s.spoken.length === 0, s);
  await A.page.keyboard.press('ArrowDown'); await A.page.keyboard.press('ArrowRight'); await A.run(300);
  await A.page.locator('[data-dk-auto]').click(); await A.run(12000); await A.page.keyboard.press('p'); await A.run(100);
  t('꺼 둔 채로는 넘기든 재생하든 읽지 않는다', (await st(A.page)).spoken.length === 0);
  await A.page.keyboard.press('Home'); await A.run(200);

  // ── 2. 켜기 · 목소리 고르기 · 읽는 글
  await A.page.locator('[data-dk-voice]').click(); await A.run(100);
  s = await st(A.page);
  t('「목소리 켜기」를 누르면 켜지고 지금 문장을 바로 읽는다', s.voice === 'true' && s.vText === '목소리 끄기' && s.spoken.length === 1 && s.spoken[0].text === '더블유 엘 비 엔 운용 현황을 말씀드리겠습니다.', s.spoken);
  t('남자 목소리를 고른다(한국어 목소리 셋 가운데 InJoon) · 한국어 · 조금 느리고 낮게', /InJoon/.test(s.spoken[0].voice) && s.spoken[0].lang === 'ko-KR' && Math.abs(s.spoken[0].rate - 0.96) < 1e-6 && Math.abs(s.spoken[0].pitch - 0.95) < 1e-6, s.spoken[0]);
  t('어떤 목소리인지 · 온라인 목소리면 문장이 밖으로 간다는 것을 적는다', /목소리: Microsoft InJoon/.test(s.msg) && /온라인 목소리\(문장이 브라우저 회사의 음성 서버로 갑니다\)/.test(s.msg), s.msg);
  await A.run(7500);
  t('그 안내는 잠깐 뒤 사라진다', (await st(A.page)).msg === '');
  t('자막 글은 그대로다(읽는 소리만 바꾼다)', (await st(A.page)).sub === 'WLBN 운용 현황을 말씀드리겠습니다.');
  // 손으로 넘기기
  await A.page.keyboard.press('ArrowDown'); await A.run(60);
  s = await st(A.page);
  t('↓ 로 넘기면 넘긴 문장을 읽는다(재생이 아니면 혼자 다음으로 가지 않는다)', s.spoken.length === 2 && s.spoken[1].text === s.sub && /^2 \//.test(s.n), s.spoken.slice(-1));
  await A.run(6000);
  t('…읽고 나서도 그 문장에 머문다', /^2 \//.test((await st(A.page)).n) && (await st(A.page)).spoken.length === 2);
  await A.page.keyboard.press('ArrowRight'); await A.run(200);
  s = await st(A.page);
  t('→ 로 장을 넘기면 그 장의 첫 문장을 읽는다', s.spoken.length === 3 && s.spoken[2].text === '참여입니다.' && /^2 /.test(s.pg), s.spoken.slice(-1));
  await A.page.keyboard.press('Home'); await A.run(200);

  // ── 3. 재생: 읽기가 끝나면 넘어간다(시간이 아니라)
  let n0 = (await st(A.page)).spoken.length;
  await A.page.locator('[data-dk-auto]').click(); await A.run(60);
  s = await st(A.page);
  t('재생을 누르면 지금 문장을 처음부터 읽는다', s.play === 'true' && s.spoken.length === n0 + 1 && /말씀드리겠습니다/.test(s.spoken[n0].text), s.spoken.slice(-1));
  await A.run(900); const k1 = await st(A.page); await A.run(500); const k2 = await st(A.page);
  t('읽기가 끝나면(1초) 다음 문장으로 — 글자 수로 잰 시간(3.8초)을 기다리지 않는다', /^1 \//.test(k1.n) && /^2 \//.test(k2.n) && k2.spoken.length === n0 + 2, [k1.n, k2.n]);
  // 멈춤 → 읽기 끊김 → 다시 재생하면 그 문장 처음부터
  await A.run(400); const c0 = (await st(A.page)).cancels; await A.page.keyboard.press('p'); await A.run(80);
  const q0 = await st(A.page); await A.run(8000); const q1 = await st(A.page);
  t('P(멈춤): 읽기를 끊고 그 문장에 머문다', q0.play === 'false' && q0.cancels > c0 && q1.n === q0.n && q1.spoken.length === q0.spoken.length, [q0.n, q1.n, q0.cancels - c0]);
  await A.page.keyboard.press('p'); await A.run(80);
  const q2 = await st(A.page);
  t('다시 재생하면 그 문장을 처음부터 다시 읽는다', q2.spoken.length === q1.spoken.length + 1 && q2.spoken[q2.spoken.length - 1].text === q1.spoken[q1.spoken.length - 1].text, q2.spoken.slice(-1));
  // 속도
  await A.page.keyboard.press('3'); await A.run(80);
  const r2 = await st(A.page);
  t('2배속: 읽는 빠르기도 두 배(0.96 × 2) · 그 문장을 다시 읽는다', Math.abs(r2.spoken[r2.spoken.length - 1].rate - 1.92) < 1e-6 && r2.spoken.length === q2.spoken.length + 1, r2.spoken.slice(-1));
  await A.page.keyboard.press('1'); await A.run(80);
  // 장이 끝나면 다음 장으로(읽기가 끝날 때마다)
  await A.run(1400 * 9);
  const e1 = await st(A.page);
  t('그 장의 대본을 다 읽으면 다음 장으로 넘어가 이어 읽는다', /^2 /.test(e1.pg) && e1.play === 'true' && /참여입니다\./.test(e1.spoken.map((x) => x.text).join(' ')), [e1.pg, e1.n]);
  // 끄기 → 시간으로 돌아감
  const m0 = e1.spoken.length; await A.page.keyboard.press('v'); await A.run(80);
  const off = await st(A.page); await A.run(15000); const off2 = await st(A.page);
  t('V(끄기): 읽기를 끊고, 재생은 다시 글자 수로 잰 시간에 맞춰 넘어간다(읽지 않는다)', off.voice === 'false' && off.vText === '목소리 켜기' && off2.spoken.length === off.spoken.length && off2.n !== off.n && off2.play === 'true', [off.n, off2.n, off2.spoken.length - m0]);
  // 닫기
  await A.page.keyboard.press('v'); await A.run(80); const c1 = (await st(A.page)).cancels;
  await A.page.keyboard.press('Escape'); await A.run(30000);
  const z = await A.page.evaluate(() => ({ hidden: document.querySelector('#deck').hidden, cancels: window.__cancels, spoken: window.__spoken.length }));
  const zs = z.spoken; await A.run(20000);
  t('켜 둔 채 닫으면 읽기를 끊는다(닫힌 뒤에는 읽지 않는다)', z.hidden && z.cancels > c1 && (await A.page.evaluate(() => window.__spoken.length)) === zs, z);
  await A.page.locator('[data-present]').click(); await A.run(300);
  s = await st(A.page);
  t('다시 열면 목소리는 꺼진 채로 시작한다(켠 상태를 기억하지 않는다)', s.voice === 'false' && s.vText === '목소리 켜기' && s.spoken.length === zs, s.vText);
  t('스크립트 오류 없음', A.errs.length === 0, A.errs.slice(0, 2));
  await A.ctx.close();

  // ── 4. 남자 목소리가 없는 기기 · 한국어 목소리가 없는 기기 · 음성 합성이 없는 브라우저
  A = await mk({ voices: [V_ALL[0], V_ALL[1], V_ALL[3]] });
  await A.page.locator('[data-present]').click(); await A.run(300); await A.page.locator('[data-dk-voice]').click(); await A.run(80);
  s = await st(A.page);
  t('남자 목소리가 없으면: 기기에 든 한국어 목소리(Heami)를 낮은 음으로 · 그렇다고 적는다', s.voice === 'true' && /Heami/.test(s.spoken[0].voice) && s.spoken[0].pitch < 0.9 && /남자 목소리가 없어 기본 한국어 목소리로 읽습니다/.test(s.msg) && !/온라인/.test(s.msg), [s.spoken[0], s.msg]);
  await A.ctx.close();
  A = await mk({ voices: [V_ALL[3]] });
  await A.page.locator('[data-present]').click(); await A.run(300); await A.page.locator('[data-dk-voice]').click(); await A.run(2000);
  s = await st(A.page);
  t('한국어 목소리가 없으면: 켜지지 않고 까닭을 적는다(영어 목소리로 읽지 않는다)', s.voice === 'false' && s.spoken.length === 0 && /한국어 목소리가 없어 읽어 줄 수 없습니다/.test(s.msg), s);
  await A.ctx.close();
  A = await mk({ none: true });
  await A.page.locator('[data-present]').click(); await A.run(300);
  s = await A.page.evaluate(() => ({ hidden: document.querySelector('[data-dk-voice]').hidden, sub: document.querySelector('[data-dk-sub]').textContent }));
  await A.page.keyboard.press('v'); await A.page.locator('[data-dk-auto]').click(); await A.run(5000);
  t('음성 합성이 없는 브라우저: 단추를 감춘다 · 자막과 재생은 그대로', s.hidden && /말씀드리겠습니다/.test(s.sub) && /^2 \//.test(await A.page.evaluate(() => document.querySelector('[data-dk-sub-n]').textContent)) && A.errs.length === 0, [s, A.errs.slice(0, 1)]);
  await A.ctx.close();

  // ── 5. 읽기가 끝났다는 신호가 안 오는 브라우저: 넉넉한 시간 뒤에는 넘어간다
  A = await mk({ voices: V_ALL, silent: true });
  await A.page.locator('[data-present]').click(); await A.run(300); await A.page.locator('[data-dk-voice]').click(); await A.run(80); await A.page.locator('[data-dk-auto]').click(); await A.run(3900 * 2.5 + 3000);
  const w0 = await st(A.page); await A.run(2500); const w1 = await st(A.page);
  t('끝 신호가 없어도 멈춰 서지 않는다(문장 시간의 2.5배 + 4초 뒤에 다음 문장)', /^1 \//.test(w0.n) && /^2 \//.test(w1.n), [w0.n, w1.n]);
  await A.ctx.close();

  // ── 6. 화면
  A = await mk({ voices: V_ALL }, { vp: { width: 390, height: 844 } });
  await A.page.locator('[data-present]').click(); await A.run(300);
  const ph = await A.page.evaluate(() => { const W = window.innerWidth, tl = document.querySelector('.dk-tools').getBoundingClientRect(), vb = document.querySelector('[data-dk-voice]').getBoundingClientRect(); return { over: document.documentElement.scrollWidth - W, toolsIn: tl.left >= 0 && tl.right <= W, vIn: vb.left >= 0 && vb.right <= W && vb.height >= 28 }; });
  t('휴대폰 390: 목소리 단추가 들어가도 넘침 없이 다 보인다', ph.over <= 0 && ph.toolsIn && ph.vIn, ph);
  await A.ctx.close();
  await browser.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
