// 34차 — 에스크로 목록 읽기(lib/xrpl.js fetchLive)를 가짜 원장 응답으로 확인: 하루 한 번만 받고, 못 받으면 지난 값을 둔다
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const xrpl = require(R + 'lib/xrpl'), core = require(R + 'lib/core'), C = core.C;
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? '통과 ' : '실패 ') + name + (extra !== undefined ? '  → ' + JSON.stringify(extra).slice(0, 240) : '')); };
const fresh = () => JSON.parse(JSON.stringify(require(R + 'lib/snapshot-state.json')));
const mk = (mode, calls) => async (url, init) => {
  const body = JSON.parse(init.body), m = body.method, p = body.params[0]; calls.push(m);
  let result = { status: 'success' };
  if (m === 'account_objects') {
    if (mode === 'fail') result = { status: 'error', error: 'noNetwork' };
    else result.account_objects = [
      { LedgerEntryType: 'Escrow', Destination: 'rDESTaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', FinishAfter: 900000000, Amount: { currency: C.WL, issuer: C.ISSUER, value: '12500000' } },
      { LedgerEntryType: 'Escrow', Destination: 'rDESTbbbbbbbbbbbbbbbbbbbbbbbbbbbbb', Condition: 'A0', CancelAfter: 1160000000, Amount: { currency: C.WL, issuer: C.ISSUER, value: '100000000' } },
      { LedgerEntryType: 'Escrow', Destination: 'rDESTccccccccccccccccccccccccccccc', FinishAfter: 900000000, Amount: '5000000' },                       // XRP 에스크로는 세지 않는다
      { LedgerEntryType: 'Escrow', Destination: 'rDESTddddddddddddddddddddddddddddd', FinishAfter: 900000000, Amount: { currency: 'USD', issuer: C.ISSUER, value: '1' } },
    ];
  } else if (m === 'account_lines') result.lines = [];
  else if (m === 'account_info') result.account_data = { Balance: '1000000' };
  return { json: async () => ({ result }) };
};
(async () => {
  let S = fresh(), calls = []; const had = S.live.esc.rows.length;
  await xrpl.fetchLive(S, { fetchImpl: mk('ok', calls), budgetMs: 4000 });
  t('방금 받은 목록이 있으면 다시 읽지 않는다(배포에 든 ' + had + '건 그대로)', calls.indexOf('account_objects') < 0 && S.live.esc.rows.length === had, calls.filter((x) => x === 'account_objects').length);
  S = fresh(); calls = []; S.asof = S.live.esc.at + 73000;
  const r = await xrpl.fetchLive(S, { fetchImpl: mk('ok', calls), budgetMs: 4000 });
  t('20시간이 지나면 다시 읽는다 — WLBN 에스크로만(다른 통화 · XRP 제외)', calls.indexOf('account_objects') >= 0 && S.live.esc.rows.length === 2 && r.escrows === 2 && S.live.esc.at === S.asof, [S.live.esc.rows.length, r.escrows]);
  t('줄의 꼴 = [받는 곳, 조건 여부, 풀리는 시각, 취소 시각, 수량]', S.live.esc.rows[0][1] === 0 && S.live.esc.rows[0][2] === 900000000 && S.live.esc.rows[0][4] === 12500000 && S.live.esc.rows[1][1] === 1 && S.live.esc.rows[1][2] === 0 && S.live.esc.rows[1][3] === 1160000000, S.live.esc.rows.map((x) => x.slice(1)));
  const out = core.buildDatasets(JSON.parse(JSON.stringify(S)), {});
  t('화면 자료: 시각 1건 · 조건 1건 · 주소 없음', !!out.unlock && out.unlock.time.n === 1 && out.unlock.cond.n === 1 && !/rDEST/.test(JSON.stringify(out.unlock)), out.unlock && [out.unlock.time, out.unlock.cond]);
  S = fresh(); calls = []; S.asof = S.live.esc.at + 73000;
  await xrpl.fetchLive(S, { fetchImpl: mk('fail', calls), budgetMs: 4000 });
  t('원장에서 못 읽으면 지난 목록을 그대로 둔다', S.live.esc.rows.length === had, S.live.esc.rows.length);
  S = fresh(); delete S.live.esc;
  const o2 = core.buildDatasets(JSON.parse(JSON.stringify(S)), {});
  t('목록이 없으면 달력 자료를 내지 않는다(화면은 그 블록을 숨긴다) · 다른 자료는 그대로', !o2.unlock && !!o2.plan && Array.isArray(o2.weekly));
  console.log('\n통과 ' + pass + ' · 실패 ' + fail); process.exit(fail ? 1 : 0);
})();
