// wlbn-status 36차 — 실제 핸들러(api/data.js · api/refresh.js)를 상품판으로 불러 본다. 원장은 받지 않는다(lib/run 을 묶음에 든 상태로 계산한 것으로 바꿔 끼운다)
//   node ed_handler_test.js            (스스로 EDITION=watch 와 그때만 쓰는 서명 열쇠를 넣고 자식 프로세스로 다시 돈다)
const path = require('path'), fs = require('fs'), crypto = require('crypto'), { spawnSync } = require('child_process');
const S = (() => { const d = process.env.WLBN_TMP || require('path').join(require('os').tmpdir(), 'wlbn-tests'); require('fs').mkdirSync(d, { recursive: true }); return d; })();
if (!process.env.ED_CHILD) {
  const out = [];
  for (const mode of ['watch', 'internal']) {
    const env = Object.assign({}, process.env, { ED_CHILD: mode, WATCH_SECRET: crypto.randomBytes(24).toString('hex'), SHOW_ADDR: '1', SHOW_BEFORE: '1' });
    if (mode === 'internal') env.ADMIN_PASSWORD = 'test-' + crypto.randomBytes(6).toString('hex');      // 44차: 내부판은 관리자 열쇠가 있어야 자료를 준다
    if (mode === 'watch') { env.EDITION = 'watch'; env.WATCH_PAID_FROM = 'on'; env.WATCH_PAY_DEMO = '1'; } else delete env.EDITION;      // 기존 점검은 유료 구독을 시작한 상태에서 한다
    const r = spawnSync('node', [__filename], { env, encoding: 'utf8' }); process.stdout.write(r.stdout); if (r.stderr) process.stdout.write(r.stderr.split('\n').slice(0, 6).join('\n')); out.push(r.status);
  }
  process.exit(out.some((x) => x) ? 1 : 0);
}
const MODE = process.env.ED_CHILD, ROOT = MODE === 'watch' ? fs.readFileSync(S + '/watch_dir.txt', 'utf8').trim() : '/home/user/weatherplan-ai/depin/site/wlbn-status';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + '[' + MODE + '] ' + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 300) : '')); };
const core = require(path.join(ROOT, 'lib/core')), edition = require(path.join(ROOT, 'lib/edition'));
const state = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/snapshot-state.json'), 'utf8'));
const calls = [];
// lib/run 대신: 받은 옵션을 적어 두고, run.js 가 상품판에서 넘기는 것과 같은 옵션으로 계산한다
require.cache[require.resolve(path.join(ROOT, 'lib/run'))] = { id: 'run', filename: 'run', loaded: true, exports: { run: async (opts) => { calls.push(opts || {}); const out = core.buildDatasets(JSON.parse(JSON.stringify(state)), { showBefore: !edition.ON, showAddr: !edition.ON, noTrace: edition.ON, range: opts && opts.range }); return { ledger: state.ledger, info: { storage: 'blob', saved: true, live: 1, trace: { fetched: 3 } }, out, persistent: true }; } } };
const data = require(path.join(ROOT, 'api/data')), refresh = require(path.join(ROOT, 'api/refresh'));
const call = async (fn, req) => { const res = { h: {}, code: 0, body: null, setHeader(k, v) { this.h[k.toLowerCase()] = v; }, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } }; await fn(Object.assign({ query: {}, headers: {} }, req), res); return res; };
const now = Math.floor(Date.now() / 1000), tok = (p) => edition.sign({ p, x: now + 31 * 86400 }, process.env.WATCH_SECRET);
const ADDR = /r[1-9A-HJ-NP-Za-km-z]{24,34}/;
(async () => {
  if (MODE === 'watch') {
    const f = await call(data, {});
    t('무료 요청: 200 · 무료 자료 · 함께 쓰는 보관본(public) · Vary: Authorization', f.code === 200 && f.body.edition.plan === 'free' && f.body.ranges.all.wallets.length === 0 && /^public/.test(f.h['cache-control']) && f.h.vary === 'Authorization', [f.h['cache-control'], f.h.vary]);
    t('상품판 응답의 info 는 저장 방식 하나뿐(서버 안쪽 기록 없음)', JSON.stringify(f.body.info) === '{"storage":"blob"}', f.body.info);
    const p = await call(data, { headers: { authorization: 'Bearer ' + tok('pro') } });
    t('유료 요청: 프로 자료 · 보관하지 않음(private, no-store)', p.body.edition.plan === 'pro' && p.body.ranges.all.wallets.length > 50 && p.h['cache-control'] === 'private, no-store' && p.h.vary === 'Authorization', p.h['cache-control']);
    t('SHOW_ADDR=1 · SHOW_BEFORE=1 을 켜 두어도: 전체 주소 · 이전 풀 기간 · 자금 추적이 응답에 없다', !ADDR.test(JSON.stringify(Object.assign({}, p.body, { web: undefined }))) && !('trace' in p.body) && !p.body.before && !!p.body.web && !!p.body.social, Object.keys(p.body).join(' '));
    calls.length = 0;
    await call(data, { query: { from: '2026-11-01', to: '2026-11-10' } }); await call(data, { query: { from: '2026-11-01', to: '2026-11-10' }, headers: { authorization: 'Bearer ' + tok('lite') } });
    const s = await call(data, { query: { from: '2026-11-01', to: '2026-11-10' }, headers: { authorization: 'Bearer ' + tok('std') } });
    t('날짜 지정: 무료 · 라이트는 범위 없이 계산하고 스탠더드부터 범위가 넘어간다', calls[0].range === null && calls[1].range === null && calls[2].range && calls[2].range.from === '2026-11-01' && !!s.body.ranges.custom, calls.map((c) => c.range));
    const q = await call(data, { query: { key: tok('pro'), token: tok('pro') } });
    t('주소에 붙인 이용권은 읽지 않는다(무료)', q.body.edition.plan === 'free' && q.body.edition.key_state === 'none', q.body.edition.key_state);
    const r = await call(refresh, {});
    t('예약 실행 응답: 상태만 · info 는 저장 방식 하나뿐', r.code === 200 && r.body.ok && JSON.stringify(r.body.info) === '{"storage":"blob"}' && !r.body.ranges, r.body);
    // ── 정식 구독 시작 전(미리보기): WATCH_PAID_FROM 이 없으면 누구나 프로 기준
    const pay = require(path.join(ROOT, 'api/pay')); const po1 = await call(pay, { method: 'POST', body: { action: 'order', plan: 'std', term: 'month' } });
    delete process.env.WATCH_PAID_FROM;
    const o = await call(data, {}), ok2 = await call(data, { headers: { authorization: 'Bearer ' + tok('lite') } }), ot = JSON.stringify(Object.assign({}, o.body, { web: undefined }));
    t('미리보기(시작하는 날이 없다): 이용권 없이 프로 자료 · 상태 open · 잠긴 구역 0 · 라이트 이용권을 붙여도 프로', o.code === 200 && o.body.edition.plan === 'pro' && o.body.edition.key_state === 'open' && o.body.edition.open.on === true && o.body.edition.locked.length === 0 && o.body.ranges.all.wallets.length > 50 && !!o.body.deep && ok2.body.edition.plan === 'pro', [o.body.edition.plan, o.body.edition.key_state]);
    t('미리보기 응답: 누구에게나 같아 함께 쓰는 보관본에 짧게(10분) 두고 묵은 것은 내주지 않는다 · 전체 주소 · 자금 추적 · 이전 풀 기간은 여전히 없다', o.h['cache-control'] === 'public, max-age=0, s-maxage=600' && o.h.vary === 'Authorization' && !ADDR.test(ot) && !('trace' in o.body) && !o.body.before, o.h['cache-control']);
    const po2 = await call(pay, { method: 'POST', body: { action: 'order', plan: 'std', term: 'month' } });
    t('결제 창구: 시작한 뒤에는 주문이 만들어지고, 미리보기에서는 닫혀 있다(404)', po1.code === 200 && po1.body.ok === true && !!po1.body.order && po2.code === 404 && po2.body.ok === false, [po1.code, po2.code]);
    calls.length = 0; await call(data, { query: { from: '2026-11-01', to: '2026-11-10' } });
    t('미리보기: 날짜 지정도 누구에게나 된다(프로 기준)', calls[0].range && calls[0].range.from === '2026-11-01', calls[0].range);
    process.env.WATCH_PAID_FROM = '2099-01-01'; const o3 = await call(data, {}); process.env.WATCH_PAID_FROM = '2020-01-01'; const o4 = await call(data, {});
    t('시작하는 날: 그 전이면 미리보기(그 날이 실린다) · 지나면 요금제대로 잠긴다', o3.body.edition.plan === 'pro' && o3.body.edition.open.from === '2099-01-01' && o4.body.edition.plan === 'free' && o4.body.edition.open.on === false && o4.body.edition.locked.length === 14, [o3.body.edition.open, o4.body.edition.plan]);
    process.env.WATCH_PAID_FROM = 'on';
  } else {
    const admin = require(path.join(ROOT, 'lib/admin')), AK = { authorization: 'Bearer ' + admin.mint().key };
    const f0 = await call(data, { headers: { authorization: 'Bearer ' + tok('pro') } });
    t('EDITION 없이(44차): 관리자 열쇠가 없으면 401 · 상품판 이용권은 열쇠가 아니다', f0.code === 401 && f0.body.error === 'admin' && !f0.body.ranges, [f0.code, f0.body]);
    const f = await call(data, { headers: AK });
    t('EDITION 없이: 요금제를 보지 않고 모든 자료 · edition 없음 · Vary 없음 · 보관본에 두지 않음(private, no-store — 44차)', f.code === 200 && !f.body.edition && f.body.ranges.all.wallets.length > 50 && !!f.body.trace && f.h.vary === undefined && /^private, no-store/.test(f.h['cache-control']), [f.h['cache-control'], f.h.vary]);
    t('EDITION 없이: info 는 예전 그대로(서버 기록 포함)', f.body.info.saved === true && !!f.body.info.trace, f.body.info);
    calls.length = 0; await call(data, { query: { from: '2026-11-01', to: '2026-11-10' }, headers: AK });
    t('EDITION 없이: 날짜 지정은 관리자에게 그대로', calls[0].range && calls[0].range.to === '2026-11-10', calls[0].range);
  }
  console.log((fail ? 'FAILED' : 'ALL PASS') + ' — ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
