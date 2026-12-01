'use strict';
// 로컬 확인용 서버 — node tools/serve.js [포트]. Vercel 과 같게 public/ 은 정적, /api/이름 은 api/이름.js 로 보낸다.
// 지역판을 흉내 내려면 헤더 x-vercel-ip-country 를 붙이거나 환경변수 DEV_IP_COUNTRY=KR 처럼 준다. 배포에는 쓰지 않는다.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PORT = Number(process.argv[2]) || 3000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://localhost');
  if (process.env.DEV_IP_COUNTRY && !req.headers['x-vercel-ip-country']) req.headers['x-vercel-ip-country'] = process.env.DEV_IP_COUNTRY;
  const m = /^\/api\/([a-z]+)$/.exec(u.pathname);
  if (m) {
    const f = path.join(ROOT, 'api', m[1] + '.js');
    if (!fs.existsSync(f)) { res.statusCode = 404; return res.end('{}'); }
    req.query = Object.fromEntries(u.searchParams);
    return require(f)(req, res);
  }
  let p = path.normalize(decodeURIComponent(u.pathname)).replace(/^([/\\])+/, '');
  if (!p || p.endsWith('/')) p += 'index.html';
  const file = path.join(ROOT, 'public', p);
  if (!file.startsWith(path.join(ROOT, 'public')) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; return res.end('not found'); }
  res.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log('http://localhost:' + PORT));
