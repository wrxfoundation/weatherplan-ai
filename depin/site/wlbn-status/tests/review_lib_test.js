// wlbn-status 23차 — 코드 점검에서 고친 서버 · 계산 쪽 확인(원장은 읽기만 한다)
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const fs = require('fs');
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) pass += 1; else fail += 1; console.log((c ? 'ok   ' : 'FAIL ') + n + (x !== undefined ? ' — ' + (typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 200) : '')); };
const bundled = JSON.parse(fs.readFileSync(R + 'lib/snapshot-state.json', 'utf8'));
const clone = (o) => JSON.parse(JSON.stringify(o));

(async () => {
  // ── 1. store.load: 못 읽은 것과 저장한 적 없는 것을 가린다(@vercel/blob 을 꾸민다)
  process.env.BLOB_READ_WRITE_TOKEN = 'x';
  const fake = { mode: '', get: async (p, o) => { if (fake.mode === 'ok') return { stream: new Response(JSON.stringify({ v: 1, hello: 1 })).body }; if (o.access === 'private') throw new Error('fetch failed: timeout'); return null; }, list: async () => { if (fake.listMode === 'throw') throw new Error('list failed'); return { blobs: fake.listMode === 'has' ? [{ pathname: 'wlbn-status/state.json' }] : [] }; }, put: async () => ({}) };
  const Module = require('module'), origLoad = Module._load;
  Module._load = function (request) { if (request === '@vercel/blob') return fake; return origLoad.apply(this, arguments); };      // 로컬에는 이 모듈이 없어 흉내 낸 것을 돌려준다
  const freshStore = () => { delete require.cache[require.resolve(R + 'lib/store')]; return require(R + 'lib/store'); };
  let st = freshStore(), r, err;
  fake.mode = 'fail'; fake.listMode = 'has'; err = null; try { r = await st.load(); } catch (e) { err = e; }
  ok('저장소: 파일이 있는데 못 읽으면 실패로 알린다', !!err && /timeout/.test(err.message), err ? err.message : r);
  st = freshStore(); fake.listMode = 'none'; err = null; try { r = await st.load(); } catch (e) { err = e; }
  ok('저장소: 파일이 정말 없으면 「저장한 적 없음」', !err && r === null, err ? err.message : r);
  st = freshStore(); fake.listMode = 'throw'; err = null; try { r = await st.load(); } catch (e) { err = e; }
  ok('저장소: 목록도 못 보면 실패로 알린다(덮어쓰지 않게)', !!err, err ? err.message : r);
  st = freshStore(); fake.mode = 'ok'; err = null; try { r = await st.load(); } catch (e) { err = e; }
  ok('저장소: 읽히면 그대로 돌려준다', !err && r && r.hello === 1);
  delete process.env.BLOB_READ_WRITE_TOKEN;

  // ── 2. run(): 저장소를 못 읽었으면 저장하지 않는다
  const storePath = require.resolve(R + 'lib/store'); let saves = 0, loadMode = 'throw', state = null;
  require.cache[storePath] = { id: storePath, filename: storePath, loaded: true, exports: { enabled: () => true, load: async () => { if (loadMode === 'throw') throw new Error('blob get timeout'); return state ? clone(state) : null; }, save: async (S) => { saves += 1; state = clone(S); return true; } } };
  delete require.cache[require.resolve(R + 'lib/run')];
  const { run } = require(R + 'lib/run');
  let t0 = Date.now(); r = await run({});
  ok('저장소 읽기 실패: 화면 자료는 나가고 저장은 하지 않는다', saves === 0 && !!r.out && !!r.out.summary && /timeout/.test(r.info.storage_error || ''), { saves, err: r.info.storage_error, ms: Date.now() - t0 });
  loadMode = 'null'; saves = 0; r = await run({});
  ok('저장한 적 없음: 받아서 저장한다', saves >= 1 && r.info.saved === true, { saves });

  // ── 3. /api/data: 실제 날짜가 아니면 범위를 버리고 200, 오류는 500 JSON
  process.env.ADMIN_PASSWORD = 'test-' + require('crypto').randomBytes(6).toString('hex');      // 44차: 내부판은 관리자 열쇠가 있어야 자료를 준다
  delete require.cache[require.resolve(R + 'lib/admin')];
  const AKH = { authorization: 'Bearer ' + require(R + 'lib/admin').mint().key };
  delete require.cache[require.resolve(R + 'api/data')];
  const handler = require(R + 'api/data');
  const call = async (q) => { const res = { code: 0, body: null, h: {}, setHeader(k, v) { this.h[k] = v; }, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } }; await handler({ query: q, headers: AKH }, res); return res; };
  let a = await call({ from: '2026-10-99', to: '2026-11-20' });
  ok('없는 날짜(2026-10-99): 500 이 아니라 범위 없이 200', a.code === 200 && a.body.ok && !a.body.ranges.custom, { code: a.code, custom: !!(a.body.ranges || {}).custom });
  a = await call({ from: '2026-02-30', to: '2026-11-20' });
  ok('없는 날짜(2월 30일)도 버린다', a.code === 200 && !a.body.ranges.custom);
  a = await call({ from: '2026-11-01', to: '2026-11-10' });
  ok('바른 날짜: 그 범위 합계가 온다', a.code === 200 && a.body.ranges.custom && a.body.ranges.custom.from === '2026-11-01', (a.body.ranges.custom || {}).from);
  loadMode = 'null'; const runPath = require.resolve(R + 'lib/run'), keep = require.cache[runPath].exports.run; require.cache[runPath].exports.run = async () => { throw new Error('boom'); };
  delete require.cache[require.resolve(R + 'api/data')]; const h2 = require(R + 'api/data');
  const res2 = { code: 0, body: null, h: {}, setHeader(k, v) { this.h[k] = v; }, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } }; await h2({ query: {}, headers: AKH }, res2);
  ok('안에서 오류가 나면 500 JSON · 캐시하지 않는다', res2.code === 500 && res2.body.ok === false && res2.h['Cache-Control'] === 'no-store', res2.body);
  require.cache[runPath].exports.run = keep;

  // ── 4. 계산
  const core = require(R + 'lib/core');
  const base = core.buildDatasets(clone(bundled), {}), sale0 = base.health.links.filter((l) => l.key === 'sale')[0];
  const S2 = clone(bundled); for (const k of Object.keys(S2.fund.day)) if (k >= base.health.prev_from) delete S2.fund.day[k];
  const z = core.buildDatasets(S2, {}), sale = z.health.links.filter((l) => l.key === 'sale')[0];
  ok('판매 대금이 두 주 모두 0: 「100% 줄었다」가 아니라 견주지 않음', sale.status === 'na' && sale.value === '—' && /두 주/.test(sale.insight || '') && !/줄었/.test(z.health.takeaway.split('매입 재원')[1] || ''), { status: sale.status, value: sale.value, insight: (sale.insight || '').slice(0, 60) });
  ok('판매 대금이 있을 때는 전과 같다', sale0.status === 'bad' && sale0.value === '−82.8%', sale0.value);
  const S3 = clone(bundled), root = S3.trace.roots[0], ISS = core.C.ISSUER, n0 = S3.trace.nodes[root];
  n0.out[ISS] = [5000, 1, 0, 0, 0, 12000]; n0.tot[0] += 5000; n0.tot[1] += 1;
  const tr = core.buildDatasets(S3, { showAddr: true }).trace, row = tr.rows.filter((x) => x.addr === root)[0] || tr.rows[0];
  const hop = (row.hop1 || []).map((x) => x.kind + ':' + x.name).join(' | ');
  ok('자금 추적: 발행 계정으로 보낸 것은 회사 계정으로 치지 않는다', /issuer:/.test(hop) && row.pattern !== 'company' && !(row.to_company >= 5000), { hop: hop.slice(0, 120), pattern: row.pattern, to_company: row.to_company });
  const same = JSON.stringify(core.buildDatasets(clone(bundled), {})) === JSON.stringify(base);
  ok('지금 자료의 화면 값은 그대로(되풀이해도 같다)', same);

  // ── 5. 추적: 화면 요청은 어제 하다 만 일이 있어도 새 날의 일을 시작하지 않는다
  delete require.cache[require.resolve(R + 'lib/trace')]; const trace = require(R + 'lib/trace');
  const S4 = clone(bundled); S4.trace.day = '2026-01-01'; S4.trace.job = { day: '2026-01-02', roots: [root], nodes: {}, queue: [[root, 0]], seen: [root], cnt: [1, 0, 0], fseen: [] };
  let calls = 0; const u = await trace.update(S4, { budgetMs: 3000, start: false, fetchImpl: async () => { calls += 1; throw new Error('must not fetch'); } });
  ok('화면 요청(start: false): 원장을 읽지 않고 기다린다', u.waiting === true && calls === 0 && S4.trace.job.day === '2026-01-02', { waiting: u.waiting, calls });

  console.log('\n통과 ' + pass + ' · 실패 ' + fail);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
