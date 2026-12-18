// wlbn-status 36차 — 내부 현황판은 상품판 전환의 영향을 받지 않는다(EDITION 을 켜지 않은 배포 · 4200)
const { chromium } = require('playwright');
const path = require('path'), { execFileSync } = require('child_process');
const ROOT = '/home/user/weatherplan-ai/depin/site/wlbn-status', BASE = 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 320) : '')); };
(async () => {
  const env = Object.assign({}, process.env); delete env.EDITION; delete env.WATCH_SECRET;
  const on = execFileSync('node', ['-e', "const e=require('./lib/edition');process.stdout.write(JSON.stringify({on:e.ON,who:e.who({headers:{authorization:'Bearer x'}}).plan}))"], { cwd: ROOT, env }).toString();
  t('EDITION 을 켜지 않으면 상품판 전환이 꺼져 있다', JSON.parse(on).on === false, on);
  const snap = require(path.join(ROOT, 'public/snapshot.json'));
  t('내부 배포의 자료에는 edition 이 없고 지갑 · 날짜별 자료가 그대로 있다', !snap.edition && snap.ranges.all.wallets.length > 50 && snap.daily.length > 20, [snap.ranges.all.wallets.length, snap.daily.length]);
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1280, height: 900 } }), p = await c.newPage(), errs = [], reqs = [];
  p.on('pageerror', (e) => errs.push(String(e.message).slice(0, 160))); p.on('request', (r) => { if (/api\/data/.test(r.url())) reqs.push({ url: r.url(), auth: r.headers().authorization || '' }); });
  await c.addInitScript(() => { try { localStorage.setItem('wlbn-watch-key', 'left-over-key'); } catch (e) {} });      // 이용권이 남아 있어도 내부 화면은 그대로
  await p.goto(BASE, { waitUntil: 'networkidle' }); await p.waitForTimeout(900);
  const s = await p.evaluate(() => { const vis = (x) => !!x && !x.hidden && getComputedStyle(x).display !== 'none'; return { title: document.title, h1: document.querySelector('.title').textContent, bar: vis(document.querySelector('[data-ed]')), foot: vis(document.querySelector('[data-ed-foot]')), ed: document.documentElement.classList.contains('ed'), lock: document.querySelectorAll('.sec.lock, .lock-card, .ed-need, .nav a.locked').length, present: Array.from(document.querySelectorAll('[data-present]')).some(vis), finder: Array.from(document.querySelectorAll('[data-wf-open]')).some(vis), trace: vis(document.getElementById('trace')), dlg: document.getElementById('ed-dlg').open }; });
  t('내부 화면: 이름 「WLBN 운용현황」 · 요금제 줄 · 고지 줄 · 잠금 표시가 없다', s.title === 'WLBN 운용현황' && s.h1 === 'WLBN 운용현황' && !s.bar && !s.foot && !s.ed && s.lock === 0 && !s.dlg, s);
  t('내부 화면: 발표 모드 · 지갑 찾기 · 자금 추적 구역이 그대로 있다', s.present && s.finder && s.trace, [s.present, s.finder, s.trace]);
  const p2 = await c.newPage(); p2.on('pageerror', (e) => errs.push(String(e.message).slice(0, 160)));
  await p2.goto(BASE + '#present', { waitUntil: 'networkidle' }); await p2.waitForTimeout(900);
  const deck = await p2.evaluate(() => !document.getElementById('deck').hidden);
  t('내부 화면: 주소 끝 #present 로 발표 화면이 열린다', deck);
  t('내부 화면: 스크립트 오류 없음', errs.length === 0, errs.slice(0, 3));
  await b.close();
  console.log('\n' + (fail ? 'FAILED' : 'ALL PASS') + ' — ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
