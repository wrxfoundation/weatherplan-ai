// wlbn-status 36차 — 상품판(EDITION=watch): 이용권 검증 · 요금제별 자료 걸러 내기 · 넘길 묶음 · 화면(잠금 · 요금제 창 · 이용권 적용)
//   node with_watch.js "node edition_test.js [캡처 폴더]"        서명 열쇠는 with_watch.js 가 그때그때 만든다
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const DIR = process.env.WATCH_DIR, SECRET = process.env.WATCH_SECRET, BASE = 'http://localhost:4210/', SHOT = process.argv[2] || '';
const edition = require(path.join(DIR, 'lib/edition'));
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 360) : '')); };
const now = Math.floor(Date.now() / 1000);
const tok = (p, days, secret) => edition.sign({ p, x: now + days * 86400 }, secret || SECRET);
const get = (url, key) => new Promise((res, rej) => { const r = http.get(BASE + url, { headers: key ? { authorization: 'Bearer ' + key } : {} }, (x) => { let b = ''; x.setEncoding('utf8'); x.on('data', (c) => { b += c; }); x.on('end', () => res({ status: x.statusCode, text: b, json: (() => { try { return JSON.parse(b); } catch (e) { return null; } })() })); }); r.on('error', rej); });
const ADDR = /r[1-9A-HJ-NP-Za-km-z]{24,34}/;
const walk = (v, fn) => { if (Array.isArray(v)) v.forEach((x) => walk(x, fn)); else if (v && typeof v === 'object') Object.keys(v).forEach((k) => { fn(k, v[k]); walk(v[k], fn); }); };
const hasKey = (o, key) => { let hit = false; walk(o, (k) => { if (k === key) hit = true; }); return hit; };
const shape = (d) => { const R = d.ranges.all; return { plan: d.edition.plan, st: d.edition.key_state, daily: d.daily.length, health: !!d.health, market: !!d.market, deep: !!d.deep, plan_doc: !!d.plan, unlock: !!d.unlock, weekly: !!d.weekly, lp: !!d.lpShares, trace: 'trace' in d, groups: R.groups.length, flow: !!R.flow, wallets: R.wallets.length, wd: Object.keys(d.walletDays.w).length, top: Object.keys(d.dayTop).length, impact: !!R.impact, dist: R.dist.length, accounts: R.accounts.length, custom: !!d.ranges.custom, web: !!d.web, social: !!d.social }; };
(async () => {
  // ── 이용권
  const free = await get('api/data'), dF = free.json;
  t('이용권 없이: 무료 요금제 · key_state none', dF && dF.edition.on && dF.edition.plan === 'free' && dF.edition.key_state === 'none', dF && dF.edition.plan);
  const D = {}; for (const p of ['lite', 'std', 'pro']) D[p] = (await get('api/data', tok(p, 31))).json;
  t('이용권(라이트 · 스탠더드 · 프로): 그 요금제로 열리고 끝나는 날이 실린다', ['lite', 'std', 'pro'].every((p) => D[p].edition.plan === p && D[p].edition.key_state === 'ok' && /^\d{4}-\d{2}-\d{2}$/.test(D[p].edition.exp)), ['lite', 'std', 'pro'].map((p) => D[p].edition.plan + ' ' + D[p].edition.exp));
  const good = tok('pro', 31), i = good.lastIndexOf('.');
  const forged = Buffer.from(JSON.stringify({ p: 'pro', x: now + 999 * 86400 })).toString('base64url') + good.slice(i);      // 내용만 바꾸고 서명은 그대로
  const cases = { '내용을 바꾼 것': forged, '서명 끝 글자를 바꾼 것': good.slice(0, -1) + (good.slice(-1) === 'A' ? 'B' : 'A'), '다른 열쇠로 서명한 것': tok('pro', 31, 'x'.repeat(48)), '아무 글': 'hello', '무료라고 적은 것': edition.sign({ p: 'free', x: now + 86400 }, SECRET), '없는 요금제': edition.sign({ p: 'gold', x: now + 86400 }, SECRET) };
  const bad = {}; for (const k of Object.keys(cases)) { const d = (await get('api/data', cases[k])).json; bad[k] = d.edition.plan + '/' + d.edition.key_state; }
  t('가짜 이용권 여섯 가지: 모두 무료 · key_state bad', Object.keys(bad).every((k) => bad[k] === 'free/bad'), bad);
  const exp = (await get('api/data', edition.sign({ p: 'pro', x: now - 60 }, SECRET))).json;
  t('기간이 끝난 이용권: 무료 · key_state expired · 자료는 무료만큼', exp.edition.plan === 'free' && exp.edition.key_state === 'expired' && exp.ranges.all.wallets.length === 0 && !exp.deep, exp.edition.key_state);
  // ── 요금제별 자료
  const sF = shape(dF), sL = shape(D.lite), sS = shape(D.std), sP = shape(D.pro);
  t('무료 자료: 날짜별 · 지갑 · 묶음 · 건강 · 시장 · 심층 · 설계 · 잠금 해제 · 주별 · 풀 몫이 없다', sF.daily === 0 && !sF.health && !sF.market && !sF.deep && !sF.plan_doc && !sF.unlock && !sF.weekly && !sF.lp && sF.groups === 0 && !sF.flow && sF.wallets === 0 && sF.wd === 0 && sF.top === 0 && !sF.impact && sF.dist === 0 && sF.accounts === 0, sF);
  t('라이트 자료: 날짜별 · 건강 · 설계 대조 · 잠금 해제가 열리고 지갑 · 묶음 · 시장 · 심층은 없다', sL.daily > 20 && sL.health && sL.plan_doc && sL.unlock && !sL.market && !sL.deep && sL.wallets === 0 && sL.groups === 0 && sL.wd === 0 && sL.accounts === 0 && !sL.weekly, sL);
  t('스탠더드 자료: 시장 · 묶음 · 지갑별 표 · 주별 · 풀 몫이 열리고 심층 · 회사 계정 · 분포는 없다', sS.market && sS.groups > 0 && sS.flow && sS.wallets > 50 && sS.wd > 50 && sS.weekly && sS.lp && !sS.deep && sS.accounts === 0 && sS.dist === 0, sS);
  t('프로 자료: 심층 · 회사 계정 · 분포까지 열린다', sP.deep && sP.accounts > 0 && sP.dist > 0 && sP.impact && sP.wallets > 50, sP);
  t('웹 언급은 스탠더드부터 · 소셜 지수는 프로에서만 자료가 온다', !sF.web && !sF.social && !sL.web && !sL.social && sS.web && !sS.social && sP.web && sP.social, [sF.web, sL.web, sS.web, sS.social, sP.social]);
  t('어느 요금제에도 없는 것: 자금 추적(trace) · 전체 주소 · addr 칸', [dF, D.lite, D.std, D.pro].every((d) => !('trace' in d) && !ADDR.test(JSON.stringify(Object.assign({}, d, { web: d.web ? Object.assign({}, d.web, { items: d.web.items.map((x) => Object.assign({}, x, { url: '' })) }) : undefined }))) && !hasKey(d, 'addr')));      // 기사 주소(긴 영숫자 줄)는 지갑 주소 꼴에 걸리므로 빼고 본다
  const sizes = [free.text.length, JSON.stringify(D.lite).length, JSON.stringify(D.std).length, JSON.stringify(D.pro).length];
  t('응답 크기: 무료 < 라이트 < 스탠더드 < 프로', sizes[0] < sizes[1] && sizes[1] < sizes[2] && sizes[2] < sizes[3], sizes);
  const meta = dF.edition;
  t('요금제 표(달러 · 얼리버드): 지금 값 1.99 · 3.99 · 6.99 / 정가 3.99 · 5.99 · 9.99 / 연 = 월 × 10 / 할인 50 · 33 · 30% / 항목 1 · 4 · 10 · 15', JSON.stringify(meta.plans.map((p) => [p.key, p.month, p.year, p.list_month, p.list_year, p.off, p.items])) === JSON.stringify([['free', '0.00', '0.00', '0.00', '0.00', 0, 1], ['lite', '1.99', '19.90', '3.99', '39.90', 50, 4], ['std', '3.99', '39.90', '5.99', '59.90', 33, 10], ['pro', '6.99', '69.90', '9.99', '99.90', 30, 15]]) && meta.early.on && meta.early.until === '2026-12-31' && meta.features.length === 15, meta.plans.map((p) => p.month));
  t('무료에서 잠긴 구역 14 · 내지 않는 구역 2(자금 추적 · 이전 풀 기간)', meta.locked.length === 14 && JSON.stringify(meta.hidden) === JSON.stringify(['trace', 'before']), [meta.locked.length, meta.hidden]);
  // ── 넘길 묶음
  const snap = JSON.parse(fs.readFileSync(path.join(DIR, 'public/snapshot.json'), 'utf8')), snapText = fs.readFileSync(path.join(DIR, 'public/snapshot.json'), 'utf8');
  t('묶음의 public/snapshot.json: 무료만큼만(지갑 0 · 날짜별 0 · 20KB 아래) · 전체 주소 없음', snap.edition.plan === 'free' && snap.ranges.all.wallets.length === 0 && snap.daily.length === 0 && snapText.length < 20000 && !ADDR.test(snapText), snapText.length);
  const pub = fs.readdirSync(path.join(DIR, 'public')).sort(), top = fs.readdirSync(DIR).sort();
  t('묶음 구성: README(운영 안내) · api · lib · public · scripts · package.json · vercel.json', JSON.stringify(top) === JSON.stringify(['README.md', 'api', 'lib', 'package.json', 'public', 'scripts', 'vercel.json']) && /운영 안내/.test(fs.readFileSync(path.join(DIR, 'README.md'), 'utf8').split('\n')[0]), top);
  t('묶음의 public: 화면 · d3 · 글꼴 · 무료 자료뿐', JSON.stringify(pub) === JSON.stringify(['d3.min.js', 'fonts', 'index.html', 'snapshot.json']), pub);
  const texts = ['public/index.html', 'README.md'].concat(fs.readdirSync(path.join(DIR, 'lib')).filter((f) => /\.js$/.test(f)).map((f) => 'lib/' + f), fs.readdirSync(path.join(DIR, 'api')).map((f) => 'api/' + f), fs.readdirSync(path.join(DIR, 'scripts')).map((f) => 'scripts/' + f));
  const named = texts.filter((f) => /서우/.test(fs.readFileSync(path.join(DIR, f), 'utf8')));
  t('묶음의 코드 · 안내서에 내부 사람 이름이 없다', named.length === 0, named);
  { const { execFileSync } = require('child_process'), env = Object.assign({}, process.env); delete env.EDITION;
    const on = execFileSync('node', ['-e', "process.stdout.write(String(require('./lib/edition').ON))"], { cwd: DIR, env }).toString();
    t('묶음은 환경변수 EDITION 없이도 상품판으로 돈다(표식 파일 lib/edition-on.json)', on === 'true' && JSON.parse(fs.readFileSync(path.join(DIR, 'lib/edition-on.json'), 'utf8')).watch === true, on);
    const rs = fs.readFileSync(path.join(DIR, 'scripts/refresh-snapshot.js'), 'utf8'), wr = rs.split('\n').filter((l) => /public\/snapshot\.json/.test(l) && /writeFileSync/.test(l));
    t('묶음의 자료 갱신 스크립트: public/snapshot.json 은 한 곳에서만 쓰고 상품판이면 무료만큼만', wr.length === 1 && /edition\.ON \? edition\.prune\(out, 'free'/.test(wr[0]), wr.length);
    t('이 저장소에는 표식 파일이 없다(내부 현황판은 상품판으로 돌지 않는다)', !fs.existsSync('/home/user/weatherplan-ai/depin/site/wlbn-status/lib/edition-on.json')); }
  t('묶음에 서명 열쇠가 들어 있지 않다', texts.every((f) => fs.readFileSync(path.join(DIR, f), 'utf8').indexOf(SECRET) < 0) && snapText.indexOf(SECRET) < 0);

  // ── 화면
  const b = await chromium.launch();
  const open = async (opts) => {
    const c = await b.newContext({ viewport: opts.vp || { width: 1280, height: 900 }, acceptDownloads: true });
    if (opts.key) await c.addInitScript((k) => { try { localStorage.setItem('wlbn-watch-key', k); } catch (e) {} }, opts.key);
    await c.addInitScript(() => { window.__clip = null; try { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (x) => { window.__clip = x; return Promise.resolve(); } } }); } catch (e) {} });
    const p = await c.newPage(), errs = [], reqs = [];
    p.on('pageerror', (e) => errs.push('pageerror: ' + String(e.message).slice(0, 160))); p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 160)); });
    p.on('request', (r) => { if (/\/api\//.test(r.url())) reqs.push({ url: r.url(), auth: r.headers().authorization || '' }); });
    await p.goto(BASE + (opts.hash || ''), { waitUntil: 'networkidle' }); await p.waitForTimeout(900);
    return { c, p, errs, reqs };
  };
  const state = (p) => p.evaluate(() => {
    const vis = (x) => !!x && !x.hidden && getComputedStyle(x).display !== 'none';
    const secs = Array.from(document.querySelectorAll('main .sec'));
    const locked = secs.filter((x) => x.classList.contains('lock')), odd = [];
    secs.forEach((x) => { if (x.classList.contains('lock') || !vis(x)) return; const m = (x.innerText || '').match(/[^\n]{0,24}(NaN|undefined|Infinity|\[object)[^\n]{0,24}/g); if (m) odd.push(x.id + ': ' + m[0]); });
    return {
      title: document.title, h1: (document.querySelector('.title') || {}).textContent, bar: vis(document.querySelector('[data-ed]')), chip: (document.querySelector('[data-ed-plan]') || {}).textContent,
      locked: locked.map((x) => x.id), lockedShown: locked.every(vis), cards: locked.every((x) => !!x.querySelector('.sec-b > .lock-card')), needs: locked.every((x) => /부터$/.test((x.querySelector('.h2 .ed-need') || {}).textContent || '')),
      leak: locked.map((x) => { const body = x.querySelector('.sec-b'), card = body.querySelector('.lock-card'); return (body.innerText || '').trim() === (card.innerText || '').trim() ? '' : x.id; }).filter(Boolean),
      drawn: locked.reduce((n, x) => n + Array.from(x.querySelectorAll('[data-chart]')).filter((e) => e.querySelector('svg')).length, 0),
      hiddenOk: ['trace', 'before'].every((id) => !vis(document.getElementById(id))), navHidden: Array.from(document.querySelectorAll('.nav a[href="#trace"]')).every((a) => a.hidden),
      present: Array.from(document.querySelectorAll('[data-present]')).every((x) => !vis(x)), finder: Array.from(document.querySelectorAll('[data-wf-open]')).some(vis), deck: vis(document.getElementById('deck')), wfind: vis(document.getElementById('wfind')),
      foot: (document.querySelector('[data-ed-foot]') || {}).textContent || '', footShown: vis(document.querySelector('[data-ed-foot]')), odd, overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  { // 무료
    const { c, p, errs, reqs } = await open({});
    const unfold = async () => { await p.evaluate(() => { document.querySelectorAll('.sec.lay.shut .sec-h').forEach((h) => h.click()); }); await p.waitForTimeout(500); };
    await unfold(); const s = await state(p);
    t('무료 화면: 오류 없음 · 이름 「WLBN 워치」 · 요금제 줄에 「무료」', errs.length === 0 && s.title === 'WLBN 워치' && s.h1 === 'WLBN 워치' && s.bar && s.chip === '무료', [errs.slice(0, 3), s.title, s.chip]);
    t('무료 화면: 잠긴 구역 14곳이 모두 자리와 안내 카드 · 머리의 「○○부터」 표시로 보인다', s.locked.length === 14 && s.lockedShown && s.cards && s.needs, [s.locked.length, s.lockedShown, s.cards, s.needs]);
    t('무료 화면: 잠긴 구역 안에는 안내 카드 말고 보이는 글이 없고 그림도 그리지 않는다', s.leak.length === 0 && s.drawn === 0, [s.leak, s.drawn]);
    t('무료 화면: 자금 추적 · 이전 풀 기간은 구역도 메뉴도 없다 · 발표 모드 단추 없음 · 지갑 찾기 단추 없음', s.hiddenOk && s.navHidden && s.present && !s.finder, [s.hiddenOk, s.navHidden, s.present, s.finder]);
    t('고지 줄: 운영 주체 · 공식 서비스 아님 · 매매 권유 · 가격 전망 없음 · 보상 비보장', s.footShown && /운영 점검 운영자/.test(s.foot) && /공식 서비스가 아닙니다/.test(s.foot) && /매매를 권하거나 가격을 전망하지 않습니다/.test(s.foot) && /보상의 지급량과 가치는 보장되지 않습니다/.test(s.foot), s.foot.slice(0, 80));
    t('무료 화면: 열린 구역에 깨진 글(NaN · undefined)이 없다', s.odd.length === 0, s.odd);
    await p.keyboard.press('/'); await p.waitForTimeout(250); const s2 = await state(p);
    t('무료 화면: / 를 눌러도 지갑 찾기가 열리지 않는다', !s2.wfind);
    await p.evaluate(() => document.querySelector('[data-copy]').click()); await p.waitForTimeout(250);
    const clip = await p.evaluate(() => window.__clip);
    t('무료 화면: 요약 복사 글에 깨진 값이 없고 서비스 이름 · 고지 줄이 붙는다', typeof clip === 'string' && clip.length > 80 && !/NaN|undefined|Infinity/.test(clip) && /^\[WLBN 워치 · /.test(clip) && !/운용현황/.test(clip) && /공식 서비스가 아닙니다/.test(clip) && /보장되지 않습니다/.test(clip), clip ? clip.slice(0, 40) + ' … ' + clip.slice(-70) : clip);
    const dl = p.waitForEvent('download', { timeout: 5000 }).catch(() => null);
    await p.evaluate(() => document.querySelector('[data-rpt-csv]').click()); const got = await dl; let csv = '';
    if (got) { const f = await got.path(); csv = fs.readFileSync(f, 'utf8'); }
    t('무료 화면: 보고서 CSV 가 오류 없이 나오고 깨진 값 · 전체 주소가 없다', !!got && csv.length > 100 && !/NaN|undefined/.test(csv) && !ADDR.test(csv) && errs.length === 0, [csv.length, errs.slice(0, 2)]);
    // 요금제 창
    await p.evaluate(() => document.querySelector('[data-ed-open]').click()); await p.waitForTimeout(300);
    const dlg = await p.evaluate(() => { const d = document.getElementById('ed-dlg'), one = (x) => x.replace(/\s+/g, ' ').trim(); return { open: d.open, plans: Array.from(d.querySelectorAll('.ed-plan')).map((a) => ({ key: a.getAttribute('data-plan'), name: a.querySelector('h3').textContent, pr: one(a.querySelector('.pr').innerText), struck: Array.from(a.querySelectorAll('.pr s, .yr s')).map((x) => x.textContent).join(' '), yr: one(a.querySelector('.yr').textContent), cnt: a.querySelector('.cnt').textContent, meter: a.querySelector('.ed-meter i').style.width, ico: a.querySelector('.h-ico').getAttribute('data-ico'), feats: Array.from(a.querySelectorAll('.ed-feat li')).map((x) => x.textContent), tag: (a.querySelector('.ed-tag') || {}).textContent || '', top: a.classList.contains('top'), buys: Array.from(a.querySelectorAll('[data-ep-buy]')).map((x) => x.textContent) })), early: d.querySelector('[data-ed-early]').hidden ? '' : one(d.querySelector('[data-ed-early] b').textContent + ' / ' + d.querySelector('[data-ed-early] > span').textContent), policy: Array.from(d.querySelectorAll('[data-ed-policy] li')).map((x) => x.textContent), cmp: { open: d.querySelector('[data-ed-cmpbox]').open, groups: Array.from(d.querySelectorAll('.ed-ct tr.grp')).map((x) => x.textContent), head: Array.from(d.querySelectorAll('.ed-ct thead th')).map((x) => x.textContent), tot: Array.from(d.querySelectorAll('.ed-ct tr.tot td')).map((x) => x.textContent), dots: Array.from(d.querySelectorAll('.ed-ct tbody tr:not(.grp):not(.tot)')).map((r) => Array.from(r.cells).slice(1).map((c) => (c.querySelector('.ic-check') ? 1 : 0)).join('')) }, free: d.querySelector('[data-ed-free]').textContent, pay: (d.querySelector('[data-ed-pay]') || {}).href, text: d.innerText }; });
    t('요금제 창: 세 요금제 — 정가에 줄을 긋고 얼리버드 값 · 할인율(월 $1.99 · $3.99 · $6.99 / 연 = 월 × 10)', dlg.open && JSON.stringify(dlg.plans.map((x) => [x.name, x.pr, x.yr, x.struck])) === JSON.stringify([['라이트', '$3.99 $1.99 / 월 −50%', '연 $19.90 $39.90 · 2개월 무료', '$3.99 $39.90'], ['스탠더드', '$5.99 $3.99 / 월 −33%', '연 $39.90 $59.90 · 2개월 무료', '$5.99 $59.90'], ['프로', '$9.99 $6.99 / 월 −30%', '연 $69.90 $99.90 · 2개월 무료', '$9.99 $99.90']]), dlg.plans.map((x) => x.pr));
    t('요금제 카드: 아이콘 · 항목 수와 막대(4 · 10 · 15 / 15) · 「아래 요금제의 모든 것」 + 제 항목 · 프로는 「전 구역」으로 도드라진다', JSON.stringify(dlg.plans.map((x) => [x.ico, x.cnt, x.meter, x.feats[0], x.feats.length])) === JSON.stringify([['p_lite', '4 / 15 항목', '27%', '무료의 모든 것', 4], ['p_std', '10 / 15 항목', '67%', '라이트의 모든 것', 7], ['p_pro', '15 / 15 항목', '100%', '스탠더드의 모든 것', 6]]) && dlg.plans[2].tag === '전 구역' && dlg.plans[2].top && !dlg.plans[0].top && !dlg.plans[1].top && /웹 언급 동향/.test(dlg.plans[1].feats.join()) && /소셜 지수/.test(dlg.plans[2].feats.join()), dlg.plans.map((x) => [x.ico, x.cnt, x.meter, x.feats.length]));
    t('얼리버드 띠와 정책 세 줄: 기한 · 결제한 기간은 그 값 · 끝나면 정가(주문 24시간 · 자동 결제 없음은 늘 보이는 「결제 · 이용 안내」로 옮겼다 — gap42_test)', dlg.early === '얼리버드 · 최대 50% 할인 / 12월 31일까지 만든 주문에 적용 · 그 뒤에는 정가' && dlg.policy.length === 3 && /^2026년 12월 31일\(한국 시간\)까지 만든 주문에 얼리버드 값을 적용합니다/.test(dlg.policy[0]) && /그 값 그대로 끝까지/.test(dlg.policy[1]) && /라이트 \$3\.99 · 스탠더드 \$5\.99 · 프로 \$9\.99/.test(dlg.policy[2]), [dlg.early, dlg.policy.length]);
    const colSum = [0, 1, 2, 3].map((i) => dlg.cmp.dots.reduce((n, r) => n + Number(r[i]), 0));
    t('한눈에 비교: 항목 15줄 · 묶음 넷 · 요금제마다 지금 값 · 열리는 항목 1 · 4 · 10 · 15 · 위 요금제가 아래 것을 모두 포함', dlg.cmp.open && dlg.cmp.dots.length === 15 && JSON.stringify(dlg.cmp.groups) === JSON.stringify(['요약', '시장 · 흐름', '지갑', '소셜']) && JSON.stringify(dlg.cmp.head) === JSON.stringify(['항목', '무료$0', '라이트$1.99', '스탠더드$3.99', '프로$6.99']) && JSON.stringify(dlg.cmp.tot) === JSON.stringify(['열리는 항목', '1 / 15', '4 / 15', '10 / 15', '15 / 15']) && JSON.stringify(colSum) === '[1,4,10,15]' && dlg.cmp.dots.every((r) => /^0*1+$/.test(r)), [dlg.cmp.head, dlg.cmp.tot, colSum]);
    t('요금제 창: 무료로 보는 것 · 결제 단추(1개월 · 1년, 값이 적혀 있다) · 결제 주소', /오늘 요약\(한눈에\)/.test(dlg.free) && /읽는 법/.test(dlg.free) && JSON.stringify(dlg.plans.map((x) => x.buys)) === JSON.stringify([['1개월 · $1.99', '1년 · $19.90'], ['1개월 · $3.99', '1년 · $39.90'], ['1개월 · $6.99', '1년 · $69.90']]) && dlg.pay === 'https://example.com/pay', dlg.plans.map((x) => x.buys));
    t('요금제 창: 수익 · 전망 낱말이 없고 고지 문장이 있다', !/수익률|목표가|오를|전망합니다|보장합니다/.test(dlg.text) && /보장되지 않/.test(dlg.text) && /공식 서비스가 아닙니다/.test(dlg.text), dlg.text.slice(-160));
    if (SHOT) { fs.mkdirSync(SHOT, { recursive: true }); await p.screenshot({ path: path.join(SHOT, 'ed-dialog.png') }); }
    // 이용권 적용(스탠더드) → 가짜 → 지우기
    const key = tok('std', 31);
    await p.fill('[data-ed-key]', key); await p.evaluate(() => document.querySelector('[data-ed-apply]').click());
    await p.waitForFunction(() => document.querySelector('[data-ed-plan]').textContent === '스탠더드', null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(900); const s3 = await state(p), msg3 = await p.evaluate(() => document.querySelector('[data-ed-msg]').textContent);
    t('이용권을 넣으면: 스탠더드로 열리고 잠긴 구역은 프로 다섯만 남는다', s3.chip === '스탠더드' && JSON.stringify(s3.locked.slice().sort()) === JSON.stringify(['accounts', 'deep', 'impact', 'social', 'wallets']) && /스탠더드 요금제로 열렸습니다/.test(msg3) && s3.finder, [s3.chip, s3.locked, msg3]);
    const flow = await p.evaluate(() => { const x = document.getElementById('flow'); return { lock: x.classList.contains('lock'), card: !!x.querySelector('.lock-card'), need: !!x.querySelector('.ed-need'), svg: x.querySelectorAll('[data-chart] svg').length }; });
    t('열린 구역(매매): 안내 카드와 「○○부터」 표시가 사라지고 그림이 그려진다', !flow.lock && !flow.card && !flow.need && flow.svg >= 1, flow);
    const paid = reqs.filter((r) => r.auth);
    t('이용권은 Authorization 으로만 간다 — 주소에는 이용권이 없고 짧은 꼬리표(k=)만 붙는다', paid.length >= 1 && paid.every((r) => r.auth === 'Bearer ' + key && r.url.indexOf(key) < 0 && r.url.indexOf(key.slice(0, 20)) < 0 && /[?&]k=[0-9a-z]+/.test(r.url)), paid.slice(-1).map((r) => r.url));
    await p.fill('[data-ed-key]', 'not-a-real-key'); await p.evaluate(() => document.querySelector('[data-ed-apply]').click());
    await p.waitForFunction(() => document.querySelector('[data-ed-plan]').textContent === '무료', null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(700); await unfold(); const s4 = await state(p), msg4 = await p.evaluate(() => document.querySelector('[data-ed-msg]').textContent);
    t('가짜 이용권을 넣으면: 무료로 돌아가고 읽지 못했다고 알린다 · 구역이 다시 잠긴다', s4.chip === '무료' && s4.locked.length === 14 && s4.leak.length === 0 && /읽지 못했습니다/.test(msg4), [s4.chip, s4.locked.length, msg4]);
    await p.evaluate(() => document.querySelector('[data-ed-clear]').click()); await p.waitForTimeout(1200);
    const msg5 = await p.evaluate(() => [document.querySelector('[data-ed-msg]').textContent, localStorage.getItem('wlbn-watch-key')]);
    t('이용권 지우기: 기기에서 지워지고 무료 화면', /이용권을 지웠습니다/.test(msg5[0]) && msg5[1] === null, msg5);
    t('무료 화면 전 과정: 스크립트 오류 없음', errs.length === 0, errs.slice(0, 4));
    await c.close();
  }
  for (const [plan, name, nLock] of [['lite', '라이트', 11], ['std', '스탠더드', 5], ['pro', '프로', 0]]) {
    const { c, p, errs } = await open({ key: tok(plan, 31) });
    await p.evaluate(() => { document.querySelectorAll('.sec.lay.shut .sec-h').forEach((h) => h.click()); }); await p.waitForTimeout(700);
    await p.evaluate(() => { document.querySelectorAll('.blk.shut > .blk-h').forEach((h) => h.click()); }); await p.waitForTimeout(900);
    const s = await state(p);
    t(name + ' 화면(구역 · 블록을 모두 편 상태): 오류 없음 · 잠긴 구역 ' + nLock + '곳 · 새는 글 없음 · 깨진 글 없음', errs.length === 0 && s.chip === name && s.locked.length === nLock && s.lockedShown && s.cards && s.leak.length === 0 && s.drawn === 0 && s.odd.length === 0 && s.hiddenOk && s.present, [errs.slice(0, 3), s.locked.length, s.leak, s.odd.slice(0, 3)]);
    const drShown = await p.evaluate(() => { const x = document.getElementById('board-range'); return !!x && !x.hidden && getComputedStyle(x).display !== 'none'; });
    t(name + ' 화면: 날짜 지정 칸은 ' + (plan === 'lite' ? '보이지 않는다(스탠더드부터)' : '보인다'), drShown === (plan !== 'lite'), drShown);
    for (const r of ['d30', 'd7']) { await p.evaluate((k) => document.querySelector('[data-range="' + k + '"]').click(), r); await p.waitForTimeout(700); }
    const s2 = await state(p);
    t(name + ' 화면: 기간을 바꿔도(30일 · 7일) 오류 · 깨진 글 없음', errs.length === 0 && s2.odd.length === 0 && s2.locked.length === nLock, [errs.slice(0, 3), s2.odd.slice(0, 3)]);
    if (SHOT) await p.screenshot({ path: path.join(SHOT, 'ed-' + plan + '-top.png') });
    await c.close();
  }
  { // 발표 모드 주소 · 휴대폰
    const { c, p, errs } = await open({ key: tok('pro', 31), hash: '#present' });
    const s = await state(p);
    t('주소 끝에 #present 를 붙여도 발표 화면이 열리지 않는다(프로 요금제에서도)', !s.deck && errs.length === 0, [s.deck, errs.slice(0, 2)]);
    await c.close();
    const m = await open({ vp: { width: 390, height: 844 } }); const sm = await state(m.p);
    t('휴대폰(390px) 무료 화면: 옆으로 넘치지 않는다 · 오류 없음 · 잠긴 구역 14', sm.overflow <= 0 && m.errs.length === 0 && sm.locked.length === 14 && sm.bar, [sm.overflow, m.errs.slice(0, 2)]);
    if (SHOT) await m.p.screenshot({ path: path.join(SHOT, 'ed-free-phone.png') });
    await m.p.evaluate(() => document.querySelector('[data-ed-open]').click()); await m.p.waitForTimeout(300);
    const dm = await m.p.evaluate(() => { const d = document.getElementById('ed-dlg'), r = d.getBoundingClientRect(); return { open: d.open, w: r.width, right: r.right, vw: window.innerWidth, inner: d.scrollWidth - d.clientWidth }; });
    t('휴대폰: 요금제 창이 화면 안에 들어온다', dm.open && dm.right <= dm.vw + 0.5 && dm.inner <= 1, dm);
    if (SHOT) await m.p.screenshot({ path: path.join(SHOT, 'ed-dialog-phone.png') });
    await m.c.close();
  }
  await b.close();
  console.log('\n' + (fail ? 'FAILED' : 'ALL PASS') + ' — ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
