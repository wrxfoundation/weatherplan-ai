// 50차 점검: 내부판 안 상품판 미리보기(관리자만) — 서버 걸름 · 화면 단추/줄 · 요금제 바꾸기 · 내부판으로 · 휴대폰
//   스크린샷: PV_SHOTS=<폴더>
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const http = require('http'), path = require('path'), crypto = require('crypto');
const S = (() => { const d = process.env.WLBN_TMP || require('path').join(require('os').tmpdir(), 'wlbn-tests'); require('fs').mkdirSync(d, { recursive: true }); return d; })();
const REPO = '/home/user/weatherplan-ai/depin/site/wlbn-status', SHOTS = process.env.PV_SHOTS || '';
const PW = 'test-' + crypto.randomBytes(6).toString('hex');      // 점검용 비밀번호(어디에도 남기지 않는다)
let pass = 0, fail = 0;
const t = (name, ok, info) => { if (ok) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + ' :: ' + JSON.stringify(info).slice(0, 400)); } };
const req = (method, url, body, key) => new Promise((res) => { const d = body ? JSON.stringify(body) : null, h = { accept: 'application/json' }; if (d) { h['content-type'] = 'application/json'; h['content-length'] = Buffer.byteLength(d); } if (key) h.authorization = 'Bearer ' + key; const r = http.request('http://localhost:4220' + url, { method, headers: h }, (x) => { let b = ''; x.on('data', (c) => { b += c; }); x.on('end', () => { let j = null; try { j = JSON.parse(b); } catch (e) {} res({ s: x.statusCode, j, h: x.headers, raw: b }); }); }); r.on('error', () => res({ s: 0 })); if (d) r.write(d); r.end(); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const D = S + '/pv-build-' + Date.now();
  execFileSync('node', [REPO + '/scripts/build-internal.js', D], { env: Object.assign({}, process.env, { ADMIN_PASSWORD: PW }) });
  const env = Object.assign({}, process.env); delete env.ADMIN_PASSWORD; delete env.EDITION;
  const srv = spawn('node', [__dirname + '/admin_server.js', D, '4220'], { stdio: 'ignore', env });
  for (let i = 0; i < 60; i++) { const r = await req('GET', '/'); if (r.s === 200) break; await wait(150); }
  const errs = [];
  try {
    // 서버
    const n0 = await req('GET', '/api/data?as=lite');
    t('서버: 열쇠 없이 ?as= 는 401(자료 없음)', n0.s === 401 && !n0.j.ranges, n0.s);
    const K = (await req('POST', '/api/admin', { password: PW })).j.key;
    const base = await req('GET', '/api/data', null, K);
    t('서버: ?as= 없으면 내부판 자료 그대로(edition 없음)', base.s === 200 && !base.j.edition && base.j.ranges, Object.keys(base.j || {}).slice(0, 6));
    for (const as of ['free', 'lite', 'std', 'pro']) {
      const r = await req('GET', '/api/data?as=' + as, null, K), E = r.j && r.j.edition;
      t('서버 ' + as + ': 그 요금제로 걸러진 손님 자료 · 보관본 금지 · 전체 주소 · 자금 추적 · 이전 풀 없음', r.s === 200 && E && E.on && E.plan === as && E.preview && E.preview.as === as && /private/.test(r.h['cache-control']) && /no-store/.test(r.h['cache-control']) && !/"addr"/.test(r.raw) && !r.j.trace && !r.j.before && E.hidden.indexOf('trace') >= 0, [r.s, E && E.plan, r.h['cache-control'], /"addr"/.test(r.raw), !!r.j.trace]);
      if (as === 'free') t('서버 free: 잠긴 구역 자료는 오지 않는다(시장 · 모아보기 날짜 자료)', !r.j.market && r.j.daily.length === 0 && E.locked.indexOf('board') >= 0, [!!r.j.market, r.j.daily && r.j.daily.length]);
      if (as === 'pro') t('서버 pro: 소셜 · 깊이 자료가 온다', !!r.j.social && E.locked.length === 0, E.locked);
    }
    const op = await req('GET', '/api/data?as=open', null, K);
    t('서버 open: 정식 구독 전 화면(누구나 프로) · 미리보기여도 보관본 금지', op.s === 200 && op.j.edition.plan === 'pro' && op.j.edition.open.on && /no-store/.test(op.h['cache-control']), [op.j.edition && op.j.edition.open, op.h['cache-control']]);
    const bg = await req('GET', '/api/data?as=admin', null, K);
    t('서버: 모르는 as 값은 무시(내부판 자료)', bg.s === 200 && !bg.j.edition, bg.s);

    // 화면
    const b = await chromium.launch();
    for (const [nm, vp, mob] of [['desk', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 844 }, true]]) {
      const c = await b.newContext(Object.assign({ viewport: vp, deviceScaleFactor: SHOTS ? 2 : 1, reducedMotion: 'reduce' }, mob ? { hasTouch: true, isMobile: true } : {})), p = await c.newPage();
      p.on('pageerror', (e) => errs.push(nm + ': ' + String(e.message).slice(0, 200)));
      await p.goto('http://localhost:4220/', { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
      const st = () => p.evaluate(() => ({ url: location.search, pv: !document.querySelector('[data-pv]').hidden, bar: !document.querySelector('[data-pv-bar]').hidden, edbar: !document.querySelector('[data-ed]').hidden, ed: document.documentElement.classList.contains('ed'), title: document.title, locks: document.querySelectorAll('.sec.lock').length, pressed: (document.querySelector('[data-pv-as][aria-pressed="true"]') || {}).textContent || '', chip: (document.querySelector('[data-ed-plan]') || {}).textContent || '', over: document.documentElement.scrollWidth - window.innerWidth, gate: !document.querySelector('[data-adm-gate]').hidden, foot: !document.querySelector('[data-ed-foot]').hidden, present: !!document.querySelector('[data-present]:not([hidden])') }));
      const g0 = await st();
      t(nm + ': 열쇠 없으면 미리보기 단추 · 줄 없음(비밀번호 화면)', g0.gate && !g0.pv && !g0.bar, g0);
      await p.fill('[data-adm-pw]', PW); await p.click('[data-adm-go]'); await p.waitForTimeout(2500);
      const a = await st();
      t(nm + ': 관리자로 열면 머리에 미리보기 단추 · 줄은 없음 · 내부판 화면', a.pv && !a.bar && !a.ed && !a.edbar && a.present, a);
      await p.click('[data-pv]'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(2500);
      const f = await st();
      t(nm + ': 단추 → 무료 미리보기(주소 ?as=free · 위 줄 · 요금제 줄 · 잠긴 구역 · 면책 · 발표 단추 없음 · 상품판 이름)', /as=free/.test(f.url) && f.bar && f.ed && f.edbar && f.locks >= 5 && f.foot && !f.present && !f.pv && f.pressed === '무료' && /워치/.test(f.title) && f.over <= 0, f);
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, '50차-미리보기-무료-' + nm + '.png'), clip: { x: 0, y: 0, width: vp.width, height: mob ? 760 : 560 } });
      await p.click('[data-pv-as="lite"]'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(2500);
      const l = await st();
      t(nm + ': 라이트로 바꾸면 주소 · 눌림 · 요금제 칩 · 잠긴 구역 수가 바뀐다', /as=lite/.test(l.url) && l.pressed === '라이트' && /라이트/.test(l.chip) && l.locks < f.locks && l.locks > 0, [l.url, l.pressed, l.chip, l.locks, f.locks]);
      await p.click('[data-range="d7"]'); await p.waitForTimeout(600);
      const r7 = await st();
      t(nm + ': 기간을 바꿔도 주소에 미리보기(as)가 남는다', /p=d7/.test(r7.url) && /as=lite/.test(r7.url), r7.url);
      await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
      const rl = await st();
      t(nm + ': 새로 열어도 같은 미리보기', rl.bar && rl.pressed === '라이트' && /라이트/.test(rl.chip), rl);
      await p.click('[data-pv-as="open"]'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(2500);
      const o = await st();
      t(nm + ': 「지금(구독 전)」 = 손님이 지금 보는 화면(프로 미리보기 · 잠긴 구역 없음)', /as=open/.test(o.url) && o.locks === 0 && /프로 미리보기/.test(o.chip) && o.pressed.indexOf('지금') === 0, [o.url, o.locks, o.chip]);
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, '50차-미리보기-지금-' + nm + '.png'), clip: { x: 0, y: 0, width: vp.width, height: mob ? 760 : 560 } });
      await p.click('[data-pv-exit]'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(2500);
      const x = await st();
      t(nm + ': 「내부판으로」 → 주소에서 as 가 빠지고 내부판 그대로(요금제 줄 · 잠김 · 상품판 이름 없음)', !/as=/.test(x.url) && /p=d7/.test(x.url) && !x.bar && !x.ed && !x.edbar && x.locks === 0 && !/워치/.test(x.title) && x.pv && x.present, x);
      if (SHOTS && nm === 'desk') { await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: path.join(SHOTS, '50차-내부판-단추.png'), clip: { x: 0, y: 0, width: vp.width, height: 160 } }); }
      await c.close();
    }
    await b.close();
  } finally { srv.kill(); await wait(300); }
  t('스크립트 오류 없음', errs.length === 0, errs);
  console.log(fail ? 'FAILED ' + fail + ' / ' + (pass + fail) : 'ALL PASS ' + pass);
})();
