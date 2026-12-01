'use strict';
// 하루 묶음 지문(머클 루트)을 블록체인에 남기는 도구 — 서명 열쇠는 다루지 않는다(운영자 지갑에서 서명 · 제출).
//   node tools/anchor.js prepare [YYYY-MM-DD]       그날 루트 · 메모 · 서명 전 거래(JSON) 출력 — 지갑(예: XRPL 지갑)에 붙여 서명 · 제출
//   node tools/anchor.js record YYYY-MM-DD <tx해시>  제출이 끝난 거래 해시를 data/anchors.json 에 남긴다(루트가 지금 계산과 같아야 함)
//   node tools/anchor.js list                       남긴 기록과 지금 루트 대조
// 설정: LEDGER_CHAIN(xrpl) · LEDGER_NETWORK(testnet|mainnet) · LEDGER_ACCOUNT(기록 계정 주소, 공개 값)
const fs = require('fs');
const path = require('path');
const cfg = require('../lib/config').get();
const L = require('../lib/ledger');
const A = require('../lib/adapter/sim');
const FILE = path.join(__dirname, '..', 'data', 'anchors.json');
const load = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { return []; } };
const days = () => L.daily(A.issuances().filter((i) => Date.parse(i.issued_at) <= A.now())).days;
const [cmd, a1, a2] = process.argv.slice(2);
const die = (m) => { console.error(m); process.exit(1); };

if (cmd === 'prepare') {
  const today = new Date(A.now()).toISOString().slice(0, 10), ds = days(), d = a1 ? ds.find((x) => x.date === a1) : ds.find((x) => x.date < today);
  if (!d) die('그 날짜의 발행이 없다');
  if (d.date >= new Date(A.now()).toISOString().slice(0, 10)) die(`${d.date} 는 아직 끝나지 않은 날(UTC)이다 — 발행이 더 나오면 루트가 바뀐다. 하루가 끝난 뒤 남긴다`);
  if (cfg.LEDGER_CHAIN !== 'xrpl') die(`LEDGER_CHAIN=${cfg.LEDGER_CHAIN} 은 아직 준비하지 않았다(지금은 xrpl)`);
  console.log(JSON.stringify({ chain: cfg.LEDGER_CHAIN, network: cfg.LEDGER_NETWORK, date: d.date, count: d.count, root: d.root, memo: L.memoOf(d), unsigned_tx: L.xrplTx(d, cfg.LEDGER_ACCOUNT) }, null, 2));
} else if (cmd === 'record') {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a1 || '')) die('날짜(YYYY-MM-DD)가 필요하다');
  if (!/^[0-9A-Fa-f]{64}$/.test(a2 || '')) die('거래 해시(16진 64자)가 필요하다');
  const d = days().find((x) => x.date === a1); if (!d) die('그 날짜의 발행이 없다');
  const list = load().filter((x) => x.date !== a1);
  list.push({ date: a1, count: d.count, root: d.root, memo: L.memoOf(d), chain: cfg.LEDGER_CHAIN, network: cfg.LEDGER_NETWORK, account: cfg.LEDGER_ACCOUNT || null, tx_hash: a2.toUpperCase(), recorded_at: new Date().toISOString().replace(/\.\d+Z$/, 'Z') });
  list.sort((x, y) => (x.date < y.date ? 1 : -1));
  fs.writeFileSync(FILE, JSON.stringify(list, null, 1) + '\n');
  console.log('기록함', a1, a2.toUpperCase());
} else if (cmd === 'list') {
  const now = new Map(days().map((x) => [x.date, x.root]));
  for (const x of load()) console.log(x.date, x.chain, x.network, x.tx_hash, now.get(x.date) === x.root ? '루트 일치' : '불일치');
} else die('사용: prepare [날짜] | record 날짜 거래해시 | list');
