// 로컬 서버(4200)를 켜고, 받은 명령들을 차례로 돌린 뒤, 서버를 끈다.
//   node with_server.js "node a.js" "node b.js out"
const { spawn } = require('child_process');
const http = require('http');
const S = (() => { const d = process.env.WLBN_TMP || require('path').join(require('os').tmpdir(), 'wlbn-tests'); require('fs').mkdirSync(d, { recursive: true }); return d; })();
const PUB = '/home/user/weatherplan-ai/depin/site/wlbn-status/public';
const srv = spawn('node', [__dirname + '/serve.js', PUB, '4200'], { stdio: 'ignore' });
const up = () => new Promise((res) => { const r = http.get('http://localhost:4200/', (x) => { x.resume(); res(true); }); r.on('error', () => res(false)); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (cmd) => new Promise((res) => { const c = spawn('bash', ['-c', cmd], { stdio: 'inherit', cwd: __dirname }); c.on('exit', (code) => res(code)); });
(async () => {
  let ok = false;
  for (let i = 0; i < 40 && !ok; i++) { ok = await up(); if (!ok) await wait(150); }
  if (!ok) { console.log('server did not start'); srv.kill(); process.exit(2); }
  let bad = 0;
  for (const cmd of process.argv.slice(2)) { const code = await run(cmd); if (code) bad++; }
  srv.kill();
  process.exit(bad ? 1 : 0);
})();
