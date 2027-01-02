// 44차 점검: 내부판 관리자 모드
//   node admin_test.js            — 점검용 묶음을 새로 만들고(점검용 비밀번호) 서버를 켜서 본다
//   스크린샷: ADMIN_SHOTS=<폴더>
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const S = (() => { const d = process.env.WLBN_TMP || require('path').join(require('os').tmpdir(), 'wlbn-tests'); require('fs').mkdirSync(d, { recursive: true }); return d; })();
const REPO = '/home/user/weatherplan-ai/depin/site/wlbn-status', SHOTS = process.env.ADMIN_SHOTS || '';
const PW = 'test-' + crypto.randomBytes(6).toString('hex');      // 점검용 비밀번호(어디에도 남기지 않는다)
let pass = 0, fail = 0;
const t = (name, ok, info) => { if (ok) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + ' :: ' + JSON.stringify(info).slice(0, 400)); } };
const req = (method, url, body, key) => new Promise((res) => { const d = body ? JSON.stringify(body) : null, h = { accept: 'application/json' }; if (d) { h['content-type'] = 'application/json'; h['content-length'] = Buffer.byteLength(d); } if (key) h.authorization = 'Bearer ' + key; const r = http.request('http://localhost:4220' + url, { method, headers: h }, (x) => { let b = ''; x.on('data', (c) => { b += c; }); x.on('end', () => { let j = null; try { j = JSON.parse(b); } catch (e) {} res({ s: x.statusCode, j, h: x.headers, len: b.length }); }); }); r.on('error', () => res({ s: 0 })); if (d) r.write(d); r.end(); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function withServer(dir, env, fn) {
  const srv = spawn('node', [__dirname + '/admin_server.js', dir, '4220'], { stdio: 'ignore', env: Object.assign({}, process.env, env) });
  for (let i = 0; i < 60; i++) { const r = await req('GET', '/'); if (r.s === 200) break; await wait(150); }
  try { await fn(); } finally { srv.kill(); await wait(300); }
}
(async () => {
  const D = S + '/admin-build-' + Date.now();
  const o = JSON.parse(execFileSync('node', [REPO + '/scripts/build-internal.js', D], { env: Object.assign({}, process.env, { ADMIN_PASSWORD: PW }) }).toString());
  t('묶음: public/snapshot.json 은 없고 lib/snapshot-view.json · lib/admin-pass.json 이 있다', !o.public_snapshot && o.snapshot_view && o.admin_pass_file, o);
  const pf = fs.readFileSync(D + '/lib/admin-pass.json', 'utf8');
  t('묶음: 비밀번호 글자는 어느 파일에도 없다(해시만)', !execFileSync('bash', ['-c', 'grep -rl -- "' + PW + '" "' + D + '" || true']).toString().trim() && /"salt"/.test(pf) && /"hash"/.test(pf), pf.slice(0, 40));
  await withServer(D, { ADMIN_PASSWORD: '' }, async () => {
    const a = await req('GET', '/api/data'), sn = await req('GET', '/snapshot.json'), ss = await req('GET', '/api/snapshot');
    t('열쇠 없이: /api/data 401(admin) · /snapshot.json 없음 · /api/snapshot 401', a.s === 401 && a.j.error === 'admin' && a.j.set === true && sn.s === 404 && ss.s === 401, [a.s, a.j, sn.s, ss.s]);
    t('열쇠 없이 받은 401 에는 자료가 없다', a.len < 80 && ss.len < 80, [a.len, ss.len]);
    const w = await req('POST', '/api/admin', { password: 'wrong' });
    t('틀린 비밀번호: 401 · 열쇠 없음', w.s === 401 && !w.j.key, w);
    const g = await req('POST', '/api/admin', { password: PW });
    t('맞는 비밀번호: 24시간 열쇠', g.s === 200 && typeof g.j.key === 'string' && g.j.exp - Date.now() / 1000 > 23.9 * 3600, [g.s, g.j && g.j.exp]);
    const d2 = await req('GET', '/api/data', null, g.j.key), s2 = await req('GET', '/api/snapshot', null, g.j.key), st = await req('GET', '/api/admin', null, g.j.key);
    t('열쇠로: 자료 · 미리 넣어 둔 자료를 받는다 · 보관본에 두지 않는다(private, no-store)', d2.s === 200 && d2.j.ranges && s2.s === 200 && s2.j.ranges && /private/.test(d2.h['cache-control']) && /no-store/.test(s2.h['cache-control']) && st.j.in === true, [d2.s, s2.s, d2.h['cache-control'], st.j]);
    const bad = await req('GET', '/api/data', null, g.j.key.slice(0, -3) + 'abc');
    t('고친 열쇠는 거절', bad.s === 401, bad.s);
    // 화면
    const b = await chromium.launch(), errs = [];
    const c = await b.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: SHOTS ? 2 : 1 }), p = await c.newPage();
    p.on('pageerror', (e) => errs.push(String(e.message).slice(0, 200)));
    await p.goto('http://localhost:4220/', { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    const v0 = await p.evaluate(() => ({ gate: !document.querySelector('[data-adm-gate]').hidden, btn: !document.querySelector('[data-adm]').hidden, rows: document.querySelectorAll('#tb-wallets tbody tr').length, focus: document.activeElement && document.activeElement.id }));
    t('화면: 처음엔 비밀번호 화면 · 단추 숨김 · 자료 없음 · 입력 칸에 초점', v0.gate && !v0.btn && v0.rows === 0 && v0.focus === 'adm-pw', v0);
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, '44차-비밀번호화면.png') });
    await p.fill('[data-adm-pw]', 'nope'); await p.click('[data-adm-go]'); await p.waitForTimeout(1300);
    const v1 = await p.evaluate(() => ({ gate: !document.querySelector('[data-adm-gate]').hidden, msg: document.querySelector('[data-adm-msg]').textContent }));
    t('화면: 틀리면 「비밀번호가 맞지 않습니다」 · 그대로 잠김', v1.gate && /맞지 않습니다/.test(v1.msg), v1);
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, '44차-틀린비밀번호.png') });
    await p.fill('[data-adm-pw]', PW); await p.click('[data-adm-go]'); await p.waitForTimeout(2500);
    const v2 = await p.evaluate(() => ({ gate: !document.querySelector('[data-adm-gate]').hidden, btn: !document.querySelector('[data-adm]').hidden, sum: (document.querySelector('[data-asof], #summary, .sum') || {}).textContent || '', rows: document.querySelectorAll('#tb-impact tbody tr').length, locked: document.documentElement.classList.contains('adm-locked'), key: !!localStorage.getItem('wlbn-admin-key') }));
    t('화면: 맞으면 열리고 자료가 그려진다 · 「관리자 · 잠그기」 단추 · 이 기기에 열쇠', !v2.gate && v2.btn && v2.rows >= 3 && !v2.locked && v2.key, v2);
    if (SHOTS) { await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500); await p.screenshot({ path: path.join(SHOTS, '44차-열린화면.png'), clip: { x: 0, y: 0, width: 1280, height: 420 } }); }
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
    const v3 = await p.evaluate(() => ({ gate: !document.querySelector('[data-adm-gate]').hidden, rows: document.querySelectorAll('#tb-impact tbody tr').length }));
    t('화면: 다시 열어도 24시간 안에는 바로 열린다', !v3.gate && v3.rows >= 3, v3);
    await p.click('[data-adm]'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(1200);
    const v4 = await p.evaluate(() => ({ gate: !document.querySelector('[data-adm-gate]').hidden, key: !!localStorage.getItem('wlbn-admin-key') }));
    t('화면: 「관리자 · 잠그기」를 누르면 열쇠를 지우고 다시 잠긴다', v4.gate && !v4.key, v4);
    // 기한이 지난 열쇠
    await p.evaluate((k) => localStorage.setItem('wlbn-admin-key', JSON.stringify({ k: k, x: Math.floor(Date.now() / 1000) + 3600 })), g.j.key.slice(0, -3) + 'abc');
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
    const v5 = await p.evaluate(() => ({ gate: !document.querySelector('[data-adm-gate]').hidden, msg: document.querySelector('[data-adm-msg]').textContent, key: !!localStorage.getItem('wlbn-admin-key') }));
    t('화면: 서버가 거절한 열쇠면 지우고 다시 묻는다', v5.gate && /기한/.test(v5.msg) && !v5.key, v5);
    // 휴대폰
    const m = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), q = await m.newPage(); q.on('pageerror', (e) => errs.push(String(e.message).slice(0, 200)));
    await q.goto('http://localhost:4220/', { waitUntil: 'networkidle' }); await q.waitForTimeout(800);
    const mv = await q.evaluate(() => { const r = document.querySelector('.adm-card').getBoundingClientRect(); return { gate: !document.querySelector('[data-adm-gate]').hidden, l: r.left, r: window.innerWidth - r.right, over: document.documentElement.scrollWidth - window.innerWidth }; });
    t('휴대폰: 비밀번호 화면이 양옆 16px 안쪽 · 넘침 없음', mv.gate && mv.l >= 15 && mv.r >= 15 && mv.over <= 0, mv);
    if (SHOTS) await q.screenshot({ path: path.join(SHOTS, '44차-휴대폰.png') });
    t('스크립트 오류 없음', errs.length === 0, errs);
    await b.close();
  });
  // 환경변수가 묶음의 비밀번호보다 먼저
  await withServer(D, { ADMIN_PASSWORD: 'env-' + PW }, async () => {
    const a = await req('POST', '/api/admin', { password: PW }), e = await req('POST', '/api/admin', { password: 'env-' + PW });
    t('ADMIN_PASSWORD 가 있으면 그것만 맞는다(묶음 비밀번호는 거절)', a.s === 401 && e.s === 200 && e.j.key, [a.s, e.s]);
  });
  // 비밀번호가 하나도 없으면 닫힌 채
  fs.renameSync(D + '/lib/admin-pass.json', D + '/lib/admin-pass.off');
  await withServer(D, { ADMIN_PASSWORD: '' }, async () => {
    const a = await req('GET', '/api/data'), l = await req('POST', '/api/admin', { password: 'x' });
    t('비밀번호가 없으면 아무도 못 연다(401 set:false · 로그인 503)', a.s === 401 && a.j.set === false && l.s === 503, [a.s, a.j, l.s]);
  });
  console.log(fail ? 'FAILED ' + fail + ' / ' + (pass + fail) : 'ALL PASS ' + pass);
})();
