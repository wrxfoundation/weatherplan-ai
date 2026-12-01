'use strict';
// 넘길 묶음 만들기 — npm run bundle (= node tools/build.js). Vercel 의 빌드 단계가 아니다(Vercel 에는 빌드 단계가 없다)
//   1) 시험(node --test) 2) 빌드 관문(tools/gate.js) — 하나라도 실패하면 묶음을 만들지 않는다
//   3) dist/weather-form/ 에 배포에 필요한 것만 옮기고 dist/weather-form.zip 으로 묶는다(Vercel zip Redeploy 용)
//   4) zip 을 새 폴더에 풀어 연기 시험(tools/smoke-bundle.js) — 묶음만으로 함수가 도는지
// 배포는 하지 않는다(운영자가 Vercel 에서 한다).
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(DIST, 'weather-form');

function step(name, file, args, env) {
  process.stdout.write(name + ' … ');
  try { execFileSync(file, args, { cwd: ROOT, stdio: 'pipe', env: Object.assign({}, process.env, env || {}) }); console.log('통과'); }
  catch (e) { console.log('실패'); process.stderr.write(String(e.stdout || '') + String(e.stderr || '')); process.exit(1); }
}

step('시험', process.execPath, ['--test', ...fs.readdirSync(path.join(ROOT, 'test')).filter((f) => f.endsWith('.test.js')).map((f) => path.join('test', f))]);
step('빌드 관문', process.execPath, [path.join('tools', 'gate.js')]);

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const rel of ['public', 'api', 'lib', 'data', 'vercel.json', 'package.json']) fs.cpSync(path.join(ROOT, rel), path.join(OUT, rel), { recursive: true });
// 묶음에도 비밀값 · 로컬 환경 파일이 없는지 한 번 더 본다
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? walk(path.join(d, x.name)) : [path.join(d, x.name)]));
// 초기 관리자 비밀번호(선택): INITIAL_ADMIN_PASSWORD 가 있으면 묶음에만 lib/admin-pass.json(scrypt 해시, 평문 없음)을 넣는다.
// Vercel 에 ADMIN_PASSWORD 를 넣으면 그것이 이긴다. 저장소에는 이 파일을 두지 않는다(.gitignore)
const INIT = process.env.INITIAL_ADMIN_PASSWORD || '';
if (INIT) fs.writeFileSync(path.join(OUT, 'lib', 'admin-pass.json'), JSON.stringify(require('../lib/admin').hashFile(INIT)) + '\n');
const bad = walk(OUT).filter((f) => /(^|\/)\.env/.test(path.relative(OUT, f)));
if (bad.length) { console.error('묶음에 환경 파일: ' + bad.join(', ')); process.exit(1); }
execFileSync('zip', ['-qr', path.join(DIST, 'weather-form.zip'), '.'], { cwd: OUT });
// 묶음 연기 시험: zip 을 새 폴더에 풀어 그 안의 파일만으로 처리기를 돌린다(Vercel 과 같은 조건)
const CHECK = path.join(DIST, 'unzipped');
fs.mkdirSync(CHECK);
execFileSync('unzip', ['-q', path.join(DIST, 'weather-form.zip'), '-d', CHECK]);
step('묶음 연기 시험', process.execPath, [path.join('tools', 'smoke-bundle.js'), CHECK], INIT ? { SMOKE_FILE_PASSWORD: INIT } : {});
fs.rmSync(CHECK, { recursive: true, force: true });
console.log(JSON.stringify({ initial_password: INIT ? 'bundled (hash only)' : 'none — open by default (ADMIN_LOCK off; set ADMIN_LOCK=on + ADMIN_PASSWORD to lock)', out: path.relative(ROOT, path.join(DIST, 'weather-form.zip')), files: walk(OUT).length, bytes: fs.statSync(path.join(DIST, 'weather-form.zip')).size }));
