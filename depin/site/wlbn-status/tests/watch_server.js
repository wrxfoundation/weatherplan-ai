// 상품판 점검용 서버(4210): 만든 묶음의 public 을 내주고, /api/data 는 묶음의 lib/edition 으로 요금제만큼 걸러 준다(원장은 받지 않는다 — 묶음에 든 상태로 계산)
//   /api/pay 는 묶음의 실제 핸들러(api/pay.js)를 부른다. 원장은 가짜를 끼운다(점검이 /__test/ledger 로 거래를 넣는다)
//   /__test/mode   POST { demo: 0|1, addr: '' | 'r…', rate: 숫자 }  → 결제 설정을 바꾼다
//   /__test/ledger POST { txs: [...] }                              → 가짜 원장의 거래 목록(account_tx 응답 꼴)
//   node watch_server.js <묶음 폴더> [포트]      환경변수 WATCH_SECRET 필요
const http = require('http'), fs = require('fs'), path = require('path');
const DIR = process.argv[2], PORT = Number(process.argv[3] || 4210);
process.env.EDITION = 'watch'; process.env.WATCH_OPERATOR = process.env.WATCH_OPERATOR || '점검 운영자'; process.env.WATCH_PAY_URL = process.env.WATCH_PAY_URL || 'https://example.com/pay';
if (process.env.WATCH_PAY_DEMO === undefined) process.env.WATCH_PAY_DEMO = '1';
const core = require(path.join(DIR, 'lib/core')), edition = require(path.join(DIR, 'lib/edition'));
const hasPay = fs.existsSync(path.join(DIR, 'api/pay.js'));
const pay = hasPay ? require(path.join(DIR, 'lib/pay')) : null, payHandler = hasPay ? require(path.join(DIR, 'api/pay')) : null;
const S = JSON.parse(fs.readFileSync(path.join(DIR, 'lib/snapshot-state.json'), 'utf8'));
const full = core.buildDatasets(JSON.parse(JSON.stringify(S)), {});
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2', '.css': 'text/css; charset=utf-8' };
let LEDGER = [], CALLS = 0, FAILS = 0;
if (pay) pay._setLedger(async (method, params) => { CALLS++; if (FAILS > 0) { FAILS--; throw new Error('node down'); } return { status: 'success', transactions: LEDGER.filter((t) => { const x = t.tx || {}; return x.Account === params.account || x.Destination === params.account; }) }; });
const readBody = (req) => new Promise((res) => { let b = ''; req.setEncoding('utf8'); req.on('data', (c) => { b += c; if (b.length > 1e6) req.destroy(); }); req.on('end', () => res(b)); req.on('error', () => res('')); });
const json = (res, code, o, h) => { res.writeHead(code, Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, h || {})); res.end(JSON.stringify(o)); };
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/api/data') { const ed = edition.who(req); return json(res, 200, Object.assign({ ok: true, generated_at: new Date().toISOString(), ledger: S.ledger, info: { storage: 'bundled' } }, edition.prune(full, ed.plan, ed))); }
  if (u.pathname === '/api/pay' && payHandler) {
    const raw = req.method === 'POST' ? await readBody(req) : '', out = { code: 200, h: {} };
    let body; try { body = raw ? JSON.parse(raw) : undefined; } catch (e) { body = raw; }
    const shim = { setHeader(k, v) { out.h[k.toLowerCase()] = v; }, status(c) { out.code = c; return this; }, json(o) { json(res, out.code, o, out.h); return this; } };
    return payHandler({ method: req.method, headers: req.headers, query: Object.fromEntries(u.searchParams), body }, shim);
  }
  if (u.pathname === '/__test/mode' && req.method === 'POST') { const b = JSON.parse((await readBody(req)) || '{}'); if ('demo' in b) process.env.WATCH_PAY_DEMO = b.demo ? '1' : '0'; if ('addr' in b) process.env.WATCH_PAY_ADDRESS = b.addr || ''; if ('paid_from' in b) { if (b.paid_from) process.env.WATCH_PAID_FROM = b.paid_from; else delete process.env.WATCH_PAID_FROM; } if ('contact' in b) { if (b.contact) process.env.WATCH_CONTACT = b.contact; else delete process.env.WATCH_CONTACT; } if ('refund' in b) { if (b.refund) process.env.WATCH_REFUND = b.refund; else delete process.env.WATCH_REFUND; } if ('early' in b) { if (b.early) process.env.WATCH_EARLY_UNTIL = b.early; else delete process.env.WATCH_EARLY_UNTIL; } if ('rate' in b) { if (b.rate) process.env.WATCH_KRW_PER_RLUSD = String(b.rate); else delete process.env.WATCH_KRW_PER_RLUSD; } return json(res, 200, { ok: true, demo: edition.payDemo(), addr: !!edition.payAddr(), on: edition.payOn() }); }
  if (u.pathname === '/__test/ledger' && req.method === 'POST') { const b = JSON.parse((await readBody(req)) || '{}'); if (b.txs) LEDGER = b.txs; if (b.add) LEDGER = LEDGER.concat(b.add); if ('fails' in b) FAILS = b.fails; return json(res, 200, { ok: true, n: LEDGER.length, calls: CALLS }); }
  const f = path.join(DIR, 'public', u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
  if (!f.startsWith(path.join(DIR, 'public')) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(PORT, () => console.log('watch server', PORT));
