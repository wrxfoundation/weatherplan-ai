'use strict';
// 묶음 연기 시험 — node tools/smoke-bundle.js <풀어 둔 묶음 폴더>
// Vercel 이 돌리는 것과 같게: 묶음 안의 파일만으로 api/*.js 처리기를 불러 본다(이 저장소의 다른 파일은 쓰지 않는다).
const fs = require('fs');
const path = require('path');
const DIR = path.resolve(process.argv[2] || '');
const fails = [];
const must = (ok, msg) => { if (!ok) fails.push(msg); };

const pkg = JSON.parse(fs.readFileSync(path.join(DIR, 'package.json'), 'utf8'));
must(!pkg.scripts || (!pkg.scripts.build && !pkg.scripts['vercel-build']), 'package.json 에 build 스크립트가 있으면 Vercel 이 배포 때 돌린다');
must(!pkg.dependencies || !Object.keys(pkg.dependencies).length, '의존성 0 이어야 한다(설치 단계 없이 돈다)');
const vj = JSON.parse(fs.readFileSync(path.join(DIR, 'vercel.json'), 'utf8'));
must(vj.outputDirectory === 'public' && vj.framework === null, 'vercel.json: framework null · outputDirectory public');
must(JSON.stringify(vj.headers).includes('noindex, nofollow'), 'vercel.json: noindex');
for (const f of ['public/index.html', 'public/kpi.html', 'public/assets/app.js', 'public/assets/app.css', 'public/vendor/d3.min.js', 'public/vendor/fonts/PretendardVariable.woff2', 'data/sim/issuances.json'])
  must(fs.existsSync(path.join(DIR, f)), '빠진 파일: ' + f);
for (const f of ['tools', 'test', '.env', '.env.local']) must(!fs.existsSync(path.join(DIR, f)), '묶음에 넣지 않는 것: ' + f);

function call(file, { headers = {}, query = {}, method = 'GET', body } = {}) {
  const h = require(path.join(DIR, 'api', file));
  return new Promise((ok) => {
    const res = { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end(s) { ok({ status: this.statusCode, body: JSON.parse(s) }); } };
    h({ method, headers, query, url: '/', body }, res);
  });
}

(async () => {
  process.env.EDITION = 'internal';
  const FILEPW = process.env.SMOKE_FILE_PASSWORD;
  if (FILEPW) {      // 묶음에 든 초기 비밀번호(해시 파일)로 열리는지 — 환경변수 없이
    delete process.env.ADMIN_PASSWORD;
    const hp = path.join(DIR, 'lib', 'admin-pass.json');
    must(fs.existsSync(hp), '초기 비밀번호 파일이 묶음에 없다');
    must(!fs.readFileSync(hp, 'utf8').includes(FILEPW), '비밀번호 평문이 묶음에 있다');
    must((await call('admin.js', { method: 'POST', body: { password: FILEPW + 'x' } })).status === 401, '틀린 비밀번호로 열린다');
  } else process.env.ADMIN_PASSWORD = 'smoke-' + Math.random().toString(36).slice(2);
  const apis = fs.readdirSync(path.join(DIR, 'api')).filter((f) => f.endsWith('.js'));
  // 기본(잠금 꺼짐): 열쇠 없이 열린다 · 내부 지표도
  delete process.env.ADMIN_LOCK;
  const open = await call('today.js', { headers: { 'x-vercel-ip-country': 'US' } });
  must(open.status === 200 && open.body.edition.admin === true && open.body.edition.locked === false, '잠금이 꺼졌는데 내부판이 닫혀 있다');
  must((await call('kpi.js', { headers: { 'x-vercel-ip-country': 'US' } })).status === 200, '잠금 꺼짐: 내부 지표가 안 열린다');
  // 잠금 켬(ADMIN_LOCK=on): 예전처럼 비밀번호로만
  process.env.ADMIN_LOCK = 'on';
  const closed = await call('today.js', { headers: { 'x-vercel-ip-country': 'KR' } });
  must(closed.status === 401, '열쇠 없이 내부판 자료가 열린다');
  const login = await call('admin.js', { method: 'POST', body: { password: FILEPW || process.env.ADMIN_PASSWORD } });
  must(login.status === 200 && login.body.key, '관리자 열쇠 받기 실패');
  const auth = { authorization: 'Bearer ' + login.body.key, 'x-vercel-ip-country': 'KR' };
  const seen = {};
  for (const f of apis.filter((x) => x !== 'admin.js')) {
    const r = await call(f, { headers: auth });
    seen[f] = r.status;
    must(r.body && r.body.disclaimer && r.body.disclaimer.ko, f + ': 면책 필드 없음');
    must(f === 'checkout.js' ? r.status === 501 : r.status === 200, f + ': ' + r.status);
  }
  const t = await call('today.js', { headers: auth });
  must(t.body.cards && t.body.cards.length >= 1 && t.body.tiles && t.body.tiles.length >= 1, '오늘 화면 자료가 비었다(data/ 가 함수에 안 들어갔을 수 있다)');
  const dl = await call('deal.js', { headers: auth });
  must(dl.body.current && dl.body.history && dl.body.history.length >= 1 && dl.body.current.cdf, '확률표 자세히 자료가 비었다');
  const k = await call('kpi.js', { headers: auth });
  must(k.body.rows && k.body.rows.length > 0, '내부 지표가 비었다');
  if (fails.length) { console.error('묶음 연기 시험 실패:\n  ' + fails.join('\n  ')); process.exit(1); }
  console.log('묶음 연기 시험 통과 — ' + JSON.stringify(seen));
})().catch((e) => { console.error(e); process.exit(1); });
