// 내부판(관리자 모드) 점검용 서버(4220): 내부판 묶음의 public 을 내주고, /api/data · /api/admin · /api/snapshot 은 묶음의 실제 핸들러를 부른다
//   원장은 받지 않는다 — lib/run 을 묶음의 미리 넣어 둔 자료로 바꿔 끼운다
//   node admin_server.js <묶음 폴더> [포트]
const http = require('http'), fs = require('fs'), path = require('path');
const DIR = process.argv[2], PORT = Number(process.argv[3] || 4220);
delete process.env.EDITION;
const SNAP = JSON.parse(fs.readFileSync(path.join(DIR, 'lib/snapshot-view.json'), 'utf8'));
const runPath = require.resolve(path.join(DIR, 'lib/run.js'));
require.cache[runPath] = { id: runPath, filename: runPath, loaded: true, exports: { run: async () => ({ out: SNAP, ledger: SNAP.ledger, info: { storage: 'bundled' }, persistent: false }) } };
const H = { '/api/data': require(path.join(DIR, 'api/data')), '/api/admin': require(path.join(DIR, 'api/admin')), '/api/snapshot': require(path.join(DIR, 'api/snapshot')) };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2', '.css': 'text/css; charset=utf-8' };
const readBody = (req) => new Promise((res) => { let b = ''; req.setEncoding('utf8'); req.on('data', (c) => { b += c; if (b.length > 1e5) req.destroy(); }); req.on('end', () => res(b)); req.on('error', () => res('')); });
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), h = H[u.pathname];
  if (h) {
    const raw = req.method === 'POST' ? await readBody(req) : '', out = { code: 200, h: {} };
    const shim = { setHeader(k, v) { out.h[k.toLowerCase()] = v; }, status(c) { out.code = c; return this; }, json(o) { res.writeHead(out.code, Object.assign({ 'content-type': 'application/json; charset=utf-8' }, out.h)); res.end(JSON.stringify(o)); return this; } };
    return h({ method: req.method, headers: req.headers, query: Object.fromEntries(u.searchParams), body: raw }, shim);
  }
  const f = path.join(DIR, 'public', u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
  if (!f.startsWith(path.join(DIR, 'public')) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(PORT, () => console.log('admin server', PORT));
