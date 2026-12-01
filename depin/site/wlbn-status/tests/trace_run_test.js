// 서버 쪽 흐름 점검: 저장소가 있는 것처럼 꾸며(가짜 store) run() 이 하루 한 번만 새로 받는지 본다. 원장은 실제로 읽는다(읽기만)
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const bundled = require(R + 'lib/snapshot-state.json');
const storePath = require.resolve(R + 'lib/store');
let state = null, saves = 0, enabled = true;
require.cache[storePath] = { id: storePath, filename: storePath, loaded: true, exports: { enabled: () => enabled, load: async () => (state ? JSON.parse(JSON.stringify(state)) : null), save: async (S) => { state = JSON.parse(JSON.stringify(S)); saves += 1; return true; } } };
const { run } = require(R + 'lib/run');
const core = require(R + 'lib/core');
const today = core.kday(Math.floor(Date.now() / 1000) - 946684800);
const shift = (k, n) => new Date(Date.parse(k + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) pass += 1; else fail += 1; console.log((c ? 'ok   ' : 'FAIL ') + n + (x !== undefined ? ' — ' + (typeof x === 'string' ? x : JSON.stringify(x)) : '')); };
const fresh = (day) => { const s = JSON.parse(JSON.stringify(bundled)); s.trace.day = day; s.trace.job = null; return s; };
(async () => {
  let r, t0;
  // A. 어제 받은 기록 + 화면 요청 → 새로 시작하지 않는다
  state = fresh(shift(today, -1)); bundled.trace.day = shift(today, -1);      // 배포에 든 기록도 어제 것으로 본다
  t0 = Date.now(); r = await run({});
  ok('A 화면 요청: 어제 기록이면 새로 받지 않는다', r.info.trace && r.info.trace.fetched === 0 && !r.info.trace.done, r.info.trace);
  ok('A 그래도 화면에는 어제 기록이 나간다', !!r.out.trace && r.out.trace.day === shift(today, -1), (r.out.trace || {}).day);
  ok('A 걸린 시간', Date.now() - t0 < 30000, (Date.now() - t0) + 'ms');
  // B. 예약 실행 → 새로 받고 저장
  const before = saves; t0 = Date.now(); r = await run({ daily: true });
  ok('B 예약 실행: 새로 받아 끝낸다', r.info.trace && r.info.trace.done && r.info.trace.fetched > 20, r.info.trace);
  ok('B 저장했다 · 날짜가 오늘', saves > before && state.trace.day === today && !state.trace.job, state.trace.day);
  ok('B 화면 자료의 날짜도 오늘', r.out.trace.day === today);
  ok('B 걸린 시간(60초 한도 안)', Date.now() - t0 < 45000, (Date.now() - t0) + 'ms');
  // C. 같은 날 다시(예약 실행이든 화면이든) → 다시 받지 않는다
  r = await run({ daily: true }); ok('C 같은 날 예약 실행을 또 불러도 다시 받지 않는다', r.info.trace.fetched === 0 && r.info.trace.done, r.info.trace);
  r = await run({}); ok('C 같은 날 화면 요청도 다시 받지 않는다', r.info.trace.fetched === 0 && r.info.trace.done, r.info.trace);
  // D. 사흘 묵은 기록 + 화면 요청 → 대신 시작한다(예약 실행이 빠진 경우). 몇 번에 걸쳐 끝난다
  state = fresh(shift(today, -3)); bundled.trace.day = shift(today, -3);
  let calls = 0; do { r = await run({}); calls += 1; } while (r.info.trace && !r.info.trace.done && calls < 8);
  ok('D 사흘 묵으면 화면 요청이 대신 받아 끝낸다', r.info.trace.done && state.trace.day === today, { calls, trace: r.info.trace });
  // E. 저장소가 없으면 받지 않고 배포에 든 기록을 쓴다
  enabled = false; state = null; bundled.trace.day = shift(today, -3);
  r = await run({ daily: true });
  ok('E 저장소가 없으면 받지 않는다(배포에 든 기록)', !r.info.trace && r.out.trace && r.out.trace.day === shift(today, -3), { info: r.info.trace, day: r.out.trace && r.out.trace.day });
  // F. 저장된 상태에 기록이 없으면 배포에 든 기록부터
  enabled = true; state = JSON.parse(JSON.stringify(bundled)); delete state.trace; bundled.trace.day = today;
  r = await run({});
  ok('F 저장된 상태에 기록이 없으면 배포에 든 기록을 쓴다', r.out.trace && r.out.trace.day === today && r.info.trace.fetched === 0, r.info.trace);
  console.log('\n통과 ' + pass + ' · 실패 ' + fail); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
