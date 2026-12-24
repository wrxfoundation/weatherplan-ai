'use strict';
// 배포 묶음 만들기
//   [ADMIN_PASSWORD='…'] node scripts/build.js <만들 폴더> --seed <출발 기록.json> [--files <파일 폴더>] [--patch <고침.json>] [--font <PretendardVariable.woff2>] [--open]
//   --open: 비밀번호 없이 누구나 보고 고치는 묶음(lib/open.json). 뒤에 Vercel 환경변수 ADMIN_PASSWORD 를 넣으면 그때부터 잠긴다
// 하는 일
//   · api · lib · public · vercel.json · package.json · README.md 를 옮긴다
//   · public/index.html 을 혼자 서는 문서로 감싸고(doctype · viewport · noindex) 화면 코드 앞에 shim.js 를 끼운다
//     (index.html 자체는 claude.ai 판과 같은 파일로 둔다 — 화면을 고치면 두 곳에 같이 쓴다)
//   · 출발 기록을 lib/seed.json 으로, 기록이 가리키는 파일을 files/ 로, 글꼴을 public/fonts/ 로 넣는다
//     파일 = 소개서 PDF(deck.blob → <id>.pdf) · 슬라이드 보기 자료(deck.view → <id>.json) · 그 자료가 부르는 그림(/_blob/<id> → <id>.jpg|.png)
//   · --patch 를 주면 lib/patch.json 으로 넣는다 — 이미 배포해 쓰는 판의 기록에 한 번만 얹는 고침(lib/patch.js)
//   · ADMIN_PASSWORD 를 주면 lib/admin-pass.json({ salt, hash })을 만든다. 주지 않으면 Vercel 환경변수 ADMIN_PASSWORD 를 꼭 넣어야 열린다
//   · 출발 기록 · PDF · 비밀번호 해시는 저장소에 넣지 않는다(.gitignore)
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), OUT = process.argv[2];
const arg = (n) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : ''; };
if (!OUT || !arg('seed')) { console.error("사용: node scripts/build.js <만들 폴더> --seed <출발 기록.json> [--files <PDF 폴더>] [--font <woff2>]"); process.exit(2); }
if (fs.existsSync(OUT) && fs.readdirSync(OUT).length) { console.error('비어 있지 않은 폴더다: ' + OUT); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
['api', 'lib', 'public', 'vercel.json', 'package.json', 'README.md'].forEach((rel) => fs.cpSync(path.join(ROOT, rel), path.join(OUT, rel), { recursive: true }));
['lib/seed.json', 'lib/admin-pass.json', 'lib/open.json', 'lib/patch.json'].forEach((rel) => { const p = path.join(OUT, rel); if (fs.existsSync(p)) fs.rmSync(p); });

const seed = JSON.parse(fs.readFileSync(arg('seed'), 'utf8'));
if (!seed.orgs || !Object.keys(seed.orgs).length) { console.error('출발 기록에 회사가 없다'); process.exit(2); }
fs.writeFileSync(path.join(OUT, 'lib/seed.json'), JSON.stringify(seed));

// 기록이 가리키는 파일이 모두 있는지 본다 — PDF · 슬라이드 보기 자료 · 그 자료가 부르는 그림
const ID = /^[0-9a-f]{32}$/, want = new Map();   // id → 받아들이는 확장자들
const need = (id, exts) => { if (ID.test(String(id || ''))) want.set(id, exts); };
Object.values(seed.orgs).forEach((o) => { if (o && o.deck) { need(o.deck.blob, ['pdf']); need(o.deck.view, ['json']); } });
Object.values(seed.files || {}).forEach((f) => { if (f) need(f.blob, ['pdf']); });
fs.mkdirSync(path.join(OUT, 'files'));
const missing = [];
const take = (id, exts) => { const ext = arg('files') ? exts.find((e) => fs.existsSync(path.join(arg('files'), id + '.' + e))) : ''; if (!ext) { missing.push(id); return ''; } const dst = path.join(OUT, 'files', id + '.' + ext); if (!fs.existsSync(dst)) fs.copyFileSync(path.join(arg('files'), id + '.' + ext), dst); return dst; };
Array.from(want.entries()).forEach(([id, exts]) => {
  const got = take(id, exts);
  if (!got || exts[0] !== 'json') return;
  const v = JSON.parse(fs.readFileSync(got, 'utf8'));   // 깨진 자료면 여기서 멈춘다
  if (!v || !Array.isArray(v.slides) || !v.slides.length) { console.error('슬라이드 보기 자료 꼴이 다르다: ' + id); process.exit(2); }
  (v.slides.join(' ').match(/\/_blob\/[0-9a-f]{32}/g) || []).forEach((u) => { const im = u.slice(7); if (!want.has(im)) { want.set(im, ['jpg', 'png']); take(im, ['jpg', 'png']); } });
});
if (!fs.readdirSync(path.join(OUT, 'files')).length) fs.writeFileSync(path.join(OUT, 'files/.keep'), '');

if (arg('patch')) { const pj = JSON.parse(fs.readFileSync(arg('patch'), 'utf8')); if (!Array.isArray(pj) || pj.some((x) => !x || typeof x.id !== 'string' || !Array.isArray(x.ops))) { console.error('고침 파일 꼴이 다르다'); process.exit(2); } fs.writeFileSync(path.join(OUT, 'lib/patch.json'), JSON.stringify(pj)); }
const font = arg('font') || path.join(ROOT, '../distributor-console/fonts/PretendardVariable.woff2');
fs.mkdirSync(path.join(OUT, 'public/fonts'), { recursive: true });
if (fs.existsSync(font)) fs.copyFileSync(font, path.join(OUT, 'public/fonts/PretendardVariable.woff2'));

const ip = path.join(OUT, 'public/index.html');
let html = fs.readFileSync(ip, 'utf8');
const at = html.lastIndexOf('<script>');
if (at < 0 || html.indexOf('shim.js') >= 0) { console.error('index.html 꼴이 예상과 다르다'); process.exit(2); }
new vm.Script(html.slice(at + 8, html.lastIndexOf('</script>')));
html = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><meta name="format-detection" content="telephone=no"></head><body>\n'
  + html.slice(0, at) + '<script src="shim.js"></script>\n' + html.slice(at) + '\n</body></html>\n';
fs.writeFileSync(ip, html);

const OPEN = process.argv.indexOf('--open') > 0;
if (OPEN) fs.writeFileSync(path.join(OUT, 'lib/open.json'), JSON.stringify({ open: true }) + '\n');
const pw = String(process.env.ADMIN_PASSWORD || '');
if (pw) fs.writeFileSync(path.join(OUT, 'lib/admin-pass.json'), JSON.stringify(require('../lib/admin').hashFile(pw)) + '\n');
console.log(JSON.stringify({ out: OUT, orgs: Object.keys(seed.orgs).length, files: want.size - missing.length, missing_files: missing, font: fs.existsSync(path.join(OUT, 'public/fonts/PretendardVariable.woff2')), admin_pass_file: !!pw, open: OPEN && !pw, patches: arg('patch') ? JSON.parse(fs.readFileSync(arg('patch'), 'utf8')).map((x) => x.id) : [] }));
