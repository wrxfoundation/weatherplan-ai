'use strict';
// 넘길 묶음 만들기 — node tools/build.js
//   1) 시험(node --test) 2) 빌드 관문(tools/gate.js) — 하나라도 실패하면 묶음을 만들지 않는다
//   3) dist/weather-form/ 에 배포에 필요한 것만 옮기고 dist/weather-form.zip 으로 묶는다(Vercel zip Redeploy 용)
// 배포는 하지 않는다(운영자가 Vercel 에서 한다).
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(DIST, 'weather-form');

function step(name, file, args) {
  process.stdout.write(name + ' … ');
  try { execFileSync(file, args, { cwd: ROOT, stdio: 'pipe' }); console.log('통과'); }
  catch (e) { console.log('실패'); process.stderr.write(String(e.stdout || '') + String(e.stderr || '')); process.exit(1); }
}

step('시험', process.execPath, ['--test', ...fs.readdirSync(path.join(ROOT, 'test')).filter((f) => f.endsWith('.test.js')).map((f) => path.join('test', f))]);
step('빌드 관문', process.execPath, [path.join('tools', 'gate.js')]);

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const rel of ['public', 'api', 'lib', 'data', 'vercel.json', 'package.json']) fs.cpSync(path.join(ROOT, rel), path.join(OUT, rel), { recursive: true });
// 묶음에도 비밀값 · 로컬 환경 파일이 없는지 한 번 더 본다
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? walk(path.join(d, x.name)) : [path.join(d, x.name)]));
const bad = walk(OUT).filter((f) => /(^|\/)\.env/.test(path.relative(OUT, f)));
if (bad.length) { console.error('묶음에 환경 파일: ' + bad.join(', ')); process.exit(1); }
execFileSync('zip', ['-qr', path.join(DIST, 'weather-form.zip'), '.'], { cwd: OUT });
console.log(JSON.stringify({ out: path.relative(ROOT, path.join(DIST, 'weather-form.zip')), files: walk(OUT).length, bytes: fs.statSync(path.join(DIST, 'weather-form.zip')).size }));
