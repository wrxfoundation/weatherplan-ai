// 14차 점검: 날짜 지정(계산 · 화면) · 카드 두께감 · 메뉴 아이콘 · 뒤로 가기 = 홈
const fs = require('fs');
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const core = require(R + 'lib/core');
const S = require(R + 'lib/snapshot-state.json');
const { chromium } = require('playwright');
const URL0 = 'http://localhost:4200/';
const out = []; let fail = 0;
const ok = (name, cond, extra) => { if (!cond) fail += 1; out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra === undefined ? '' : ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)))); };
const build = (range) => core.buildDatasets(JSON.parse(JSON.stringify(S)), range ? { range } : {});
(async () => {
  // ── 계산
  const html = fs.readFileSync(R + 'public/index.html', 'utf8'); const m = html.match(/<script>([\s\S]*?)<\/script>/g); new Function(m[m.length - 1].replace(/^<script>|<\/script>$/g, ''));
  const base = build(), all = base.ranges.all, lo = all.from, hi = all.to;
  ok('날짜 지정이 없으면 ranges.custom 도 없다', !base.ranges.custom);
  const full = build({ from: lo, to: hi }).ranges.custom;
  ok('전체 날짜로 정하면 「전체」와 합계가 같다', JSON.stringify(full.kpi) === JSON.stringify(all.kpi) && full.wallets.length === all.wallets.length, { from: full.from, to: full.to, days: full.days });
  const a = '2026-11-05', b = '2026-11-12', cu = build({ from: a, to: b }).ranges.custom, days = base.daily.filter((r) => r.date >= a && r.date <= b);
  const sum = (f) => Math.round(days.reduce((t, r) => t + (r[f] || 0), 0));
  ok('11/5~11/12: 날짜별 값의 합과 맞는다(판 양 · 받은 양)', cu.from === a && cu.to === b && cu.days === 8 && Math.abs(cu.kpi.user_sold - sum('sell_user')) <= 2 && Math.abs(cu.kpi.user_paid - sum('paid_user')) <= 2, { sold: [cu.kpi.user_sold, sum('sell_user')], paid: [cu.kpi.user_paid, sum('paid_user')], price: [cu.kpi.price_from, cu.kpi.price_to] });
  const sw = build({ from: b, to: a }).ranges.custom, clip = build({ from: '2026-01-01', to: '2027-01-01' }).ranges.custom;
  ok('날짜가 뒤바뀌거나 범위를 넘어도 맞춰 준다', sw.from === a && sw.to === b && clip.from === lo && clip.to === hi, { sw: [sw.from, sw.to], clip: [clip.from, clip.to] });
  ok('잘못된 날짜는 무시한다', !build({ from: 'abc', to: b }).ranges.custom);

  // ── 화면
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const errs = []; let apiCalls = [], apiDown = false;
  p.on('pageerror', (x) => errs.push('ERR ' + x.message)); p.on('console', (x) => { if (x.type() === 'error' && !/Failed to load|api\/data/.test(x.text())) errs.push(x.text().slice(0, 160)); });
  await p.route('**/api/data*', (r) => {
    const u = new URL(r.request().url()); apiCalls.push(u.search);
    if (apiDown) return r.fulfill({ status: 500, body: 'down' });
    const f = u.searchParams.get('from'), t = u.searchParams.get('to');
    const d = build(f && t ? { from: f, to: t } : null);
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(Object.assign({ ok: true, generated_at: new Date().toISOString(), ledger: S.ledger, info: { storage: 'blob' } }, d)) });
  });
  const open = async (url) => { await p.goto(url || URL0, { waitUntil: 'load' }); await p.waitForFunction(() => document.querySelector('#today') && !document.querySelector('#today').hidden); await p.waitForTimeout(700); await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; }); };
  await open();
  const st = () => p.evaluate(() => ({ period: document.querySelector('#board [data-period]').textContent, from: document.querySelector('[data-dr-from]').value, to: document.querySelector('[data-dr-to]').value, min: document.querySelector('[data-dr-from]').min, max: document.querySelector('[data-dr-to]').max, pressed: Array.from(document.querySelectorAll('[data-range]')).filter((x) => x.getAttribute('aria-pressed') === 'true').map((x) => x.textContent).join(','), clear: !document.querySelector('[data-dr-clear]').hidden, msg: document.querySelector('[data-dr-msg]').textContent, flow: document.querySelector('[data-bv="flow"]').textContent, tier: document.querySelector('[data-bv="tier"]').textContent, sum: document.querySelector('#sum [data-period]') ? document.querySelector('#sum [data-period]').textContent : '', url: location.search, priceEnd: Array.from(document.querySelectorAll('[data-chart="b_price"] text')).map((t) => t.textContent).slice(-1)[0] }));
  const s0 = await st();
  ok('처음: 날짜 칸이 전체 기간으로 채워져 있다', s0.from === lo && s0.to === hi && s0.min === lo && s0.max === hi && s0.pressed === '전체' && !s0.clear, s0);
  await p.fill('[data-dr-from]', a); await p.fill('[data-dr-to]', b); await p.click('[data-dr-go]'); await p.waitForTimeout(900);
  const s1 = await st();
  ok('날짜 지정 적용: 기간 표시 · 값 · 그림 끝 날짜 · 주소가 바뀐다', /날짜 지정 · 11\/5~11\/12/.test(s1.period) && /11\/5~11\/12/.test(s1.sum) && s1.pressed === '' && s1.clear && s1.flow !== s0.flow && s1.tier !== s0.tier && s1.priceEnd === '11/12' && /p=custom&from=2026-11-05&to=2026-11-12/.test(s1.url), s1);
  ok('서버에 그 날짜로 청했다', apiCalls.some((q) => /from=2026-11-05&to=2026-11-12/.test(q)), apiCalls.slice(-2));
  const others = await p.evaluate(() => ({ imp: document.querySelector('#impact-notes li').textContent.slice(0, 40), rows: document.querySelectorAll('#tb-impact tbody tr').length, types: document.querySelectorAll('#tb-types tbody tr').length, stars: (document.body.innerText.match(/\*\*/g) || []).length }));
  ok('다른 구역도 그 날짜로 계산된다(기여 5단계 다섯 줄 · 유형 표)', others.rows === 5 && others.types >= 5 && others.stars === 0, others);
  await p.click('[data-refresh]'); await p.waitForTimeout(900);
  ok('새로 불러와도 날짜 지정이 유지된다', /11\/5~11\/12/.test((await st()).period) && /from=2026-11-05/.test(apiCalls[apiCalls.length - 1]), apiCalls[apiCalls.length - 1]);
  await p.click('.seg button:has-text("최근 7일")'); await p.waitForTimeout(500);
  const s2 = await st();
  ok('기간 단추를 누르면 날짜 지정이 풀린다', s2.pressed === '최근 7일' && !s2.clear && /최근 7일/.test(s2.period) && s2.url === '?p=d7', s2);
  await p.fill('[data-dr-from]', '2026-11-10'); await p.fill('[data-dr-to]', '2026-11-01'); await p.click('[data-dr-go]'); await p.waitForTimeout(900);
  ok('시작 · 끝이 뒤바뀌어도 바로잡아 적용한다', /11\/1~11\/10/.test((await st()).period));
  await p.click('[data-dr-clear]'); await p.waitForTimeout(400);
  ok('「날짜 지정 풀기」 → 전체', (await st()).pressed === '전체' && (await st()).url === '');
  apiDown = true; await p.fill('[data-dr-from]', a); await p.fill('[data-dr-to]', b); await p.click('[data-dr-go]'); await p.waitForTimeout(800);
  const s3 = await st(); apiDown = false;
  ok('서버가 답하지 않으면 그대로 두고 알린다', s3.pressed === '전체' && /받지 못했습니다/.test(s3.msg), s3.msg);
  await open(URL0 + '?p=custom&from=2026-11-08&to=2026-11-15');
  ok('주소의 날짜 지정으로 열린다', /날짜 지정 · 11\/8~11\/15/.test((await st()).period), (await st()).period);

  // ── 뒤로 가기 = 홈
  const p2 = await ctx.newPage(); const e2 = []; p2.on('pageerror', (x) => e2.push(x.message));
  await p2.route('**/api/data*', (r) => r.abort());
  await p2.goto('about:blank'); await p2.goto(URL0, { waitUntil: 'load' }); await p2.waitForFunction(() => document.querySelector('#today') && !document.querySelector('#today').hidden); await p2.waitForTimeout(700);
  await p2.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  const h0 = await p2.evaluate(() => history.length);
  await p2.evaluate(() => { const s = document.getElementById('pool'); s.querySelector('.sec-h').click(); document.getElementById('calc').scrollIntoView({ block: 'center' }); }); await p2.waitForTimeout(500);
  const h1 = await p2.evaluate(() => ({ len: history.length, hash: location.hash, y: Math.round(scrollY) }));
  ok('손으로 계산기까지 내려가면 기록이 하나 쌓이고 주소에 구역이 적힌다', h1.len === h0 + 1 && h1.hash === '#pool' && h1.y > 500, h1);
  await p2.evaluate(() => window.scrollTo(0, document.getElementById('deep').getBoundingClientRect().top + scrollY - 100)); await p2.waitForTimeout(400);
  await p2.evaluate(() => document.querySelector('#board .bc-h a[href="#impact"]').click()); await p2.waitForTimeout(400);
  const h2 = await p2.evaluate(() => ({ len: history.length, hash: location.hash }));
  ok('구역을 옮기거나 화면 안 링크를 눌러도 기록은 더 쌓이지 않는다', h2.len === h0 + 1 && h2.hash === '#impact', h2);
  await p2.goBack(); await p2.waitForTimeout(500);
  const h3 = await p2.evaluate(() => ({ url: location.href, y: Math.round(scrollY), cur: document.querySelector('.nav a[aria-current="true"]').textContent }));
  ok('뒤로 가기 한 번 → 사이트에 남아 맨 위(홈)로 온다', h3.url === URL0 && h3.y === 0 && h3.cur === '모아보기', h3);
  await p2.evaluate(() => { document.querySelector('.nav-c[data-go="#flow"]').click(); }); await p2.waitForTimeout(400);
  const h4 = await p2.evaluate(() => ({ hash: location.hash, y: Math.round(scrollY) }));
  await p2.goBack(); await p2.waitForTimeout(500);
  ok('장 단추로 간 뒤에도 뒤로 가기는 홈', h4.hash === '#flow' && h4.y > 300 && (await p2.evaluate(() => Math.round(scrollY))) === 0 && (await p2.evaluate(() => location.href)) === URL0, h4);
  await p2.goForward(); await p2.waitForTimeout(500);
  ok('앞으로 가기 → 그 구역으로 돌아간다', (await p2.evaluate(() => location.hash)) === '#flow' && (await p2.evaluate(() => scrollY)) > 300);
  await p2.evaluate(() => document.querySelector('.title').click()); await p2.waitForTimeout(300);
  ok('제목을 누르면 맨 위로', (await p2.evaluate(() => Math.round(scrollY))) === 0);
  await p2.goBack(); await p2.waitForTimeout(400); await p2.goBack(); await p2.waitForTimeout(600);
  ok('홈에서 한 번 더 뒤로 가면 앞 페이지로 나간다', (await p2.url()) === 'about:blank', await p2.url());
  await p2.goto(URL0 + '#deep', { waitUntil: 'load' }); await p2.waitForTimeout(1200);
  const h5 = await p2.evaluate(() => ({ shut: document.getElementById('deep').classList.contains('shut'), y: Math.round(scrollY) }));
  await p2.goBack(); await p2.waitForTimeout(500);
  ok('구역 주소(#deep)로 바로 들어와도 뒤로 가기는 홈', !h5.shut && (await p2.evaluate(() => location.href)) === URL0 && (await p2.evaluate(() => Math.round(scrollY))) === 0, h5);
  ok('오류 없음(뒤로 가기)', e2.length === 0, e2.slice(0, 3));

  // ── 두께감 · 아이콘
  await open();
  const look = await p.evaluate(() => { const cs = (sel) => { const e = document.querySelector(sel), c = getComputedStyle(e); return c.boxShadow !== 'none' && c.borderTopWidth === '1px'; }; return { bc: cs('#board .bc'), card: cs('#sum .card'), idx: cs('.idx-box'), icons: document.querySelectorAll('.nav-c svg.nav-i').length, chips: Array.from(document.querySelectorAll('.nav-c')).map((c) => c.textContent).join(' '), nav: document.querySelector('.nav').scrollWidth + '/' + document.querySelector('.nav').clientWidth, sw: document.documentElement.scrollWidth }; });
  ok('카드에 테두리 · 그림자, 메뉴 장 넷에 선 아이콘, 넘침 없음', look.bc && look.card && look.idx && look.icons === 4 && look.chips === '요약 흐름 지갑 참고' && look.sw === 1280 && look.nav.split('/')[0] === look.nav.split('/')[1], look);
  ok('오류 없음', errs.length === 0, errs.slice(0, 4));
  console.log(out.join('\n')); console.log(fail ? `\n${fail} FAILED` : `\nALL PASS (${out.length})`);
  await br.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log(out.join('\n')); console.error('FAIL', e.message); process.exit(1); });
