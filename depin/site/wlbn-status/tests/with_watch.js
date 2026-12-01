// 상품판 점검용 서버(4210)를 켜고, 받은 명령들을 차례로 돌린 뒤, 서버를 끈다. 서명 열쇠는 이 실행 동안만 쓰는 무작위 값(어디에도 적지 않는다)
//   node with_watch.js "node ed_probe.js" ...        묶음 폴더는 watch_dir.txt 에서 읽는다
const { spawn } = require('child_process');
const http = require('http'), fs = require('fs'), crypto = require('crypto');
const S = (() => { const d = process.env.WLBN_TMP || require('path').join(require('os').tmpdir(), 'wlbn-tests'); require('fs').mkdirSync(d, { recursive: true }); return d; })();
const DIR = fs.readFileSync(S + '/watch_dir.txt', 'utf8').trim();
const env = Object.assign({}, process.env, { WATCH_SECRET: crypto.randomBytes(24).toString('hex'), WATCH_DIR: DIR, WATCH_PORT: '4210', WATCH_PAID_FROM: process.env.WATCH_PAID_FROM || 'on' });      // 점검은 유료 구독을 시작한 상태에서 한다(미리보기는 점검이 그때그때 바꾼다)
const srv = spawn('node', [__dirname + '/watch_server.js', DIR, '4210'], { stdio: 'ignore', env });
const up = () => new Promise((res) => { const r = http.get('http://localhost:4210/', (x) => { x.resume(); res(true); }); r.on('error', () => res(false)); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (cmd) => new Promise((res) => { const c = spawn('bash', ['-c', cmd], { stdio: 'inherit', cwd: __dirname, env }); c.on('exit', (code) => res(code)); });
(async () => {
  let ok = false;
  for (let i = 0; i < 80 && !ok; i++) { ok = await up(); if (!ok) await wait(150); }
  if (!ok) { console.log('watch server did not start'); srv.kill(); process.exit(2); }
  let bad = 0;
  for (const cmd of process.argv.slice(2)) { const code = await run(cmd); if (code) bad++; }
  srv.kill();
  process.exit(bad ? 1 : 0);
})();
