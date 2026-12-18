// wlbn-status 34차 — 새 지표 다섯(계산 · 화면)과 디자인 점검에서 고친 것
const { chromium } = require('playwright');
const BASE = 'http://localhost:4200/';
const d = require('/home/user/weatherplan-ai/depin/site/wlbn-status/public/snapshot.json');
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 320) : '')); };
const near = (a, b, e) => Math.abs(a - b) <= (e || 1);
(async () => {
  // ── 계산
  const s = d.summary[0], k = d.ranges.all.kpi, U = d.unlock, W = d.weekly || [];
  t('① bot 뺀 수요: 산 양 − bot 산 양 · 판 양으로 나눈 비율', k.buy_ex_bot === k.buy_total - k.bot_bought && near(k.buy_ex_bot_ratio, k.buy_ex_bot / k.sell_total, 0.001) && k.bot_buy_days > 0 && k.bot_buy_days <= k.range_days, [k.buy_ex_bot, k.buy_ex_bot_ratio, k.bot_buy_days, k.range_days]);
  t('① 기간마다(전체 · 30일 · 7일) 값이 있다', ['all', 'd30', 'd7'].every((r) => d.ranges[r].kpi.buy_ex_bot_ratio !== undefined));
  const full = d.daily.filter((r) => !r.partial && r.date >= s.pool_open), sum = (rows, f) => rows.reduce((x, r) => x + (r[f] || 0), 0);
  t('② 주별: 7일씩 · 합이 날짜별 값과 같다 · 마지막 주만 진행 중일 수 있다', W.length === Math.ceil(full.length / 7) && near(sum(W, 'paid'), sum(full, 'paid_user'), W.length) && near(sum(W, 'sold'), sum(full, 'sell_user'), W.length) && W.slice(0, -1).every((w) => w.days === 7 && !w.partial), W.map((w) => w.days));
  t('② 비율 = (판 양 − 도로 산 양) ÷ 받은 양', W.every((w) => w.ratio === null || near(w.ratio, w.net_sold / w.paid, 0.002)) && W.every((w) => w.net_sold === w.sold - w.bought));
  const locked = (d.positions.find((x) => x.key === 'locked') || {}).amount;
  t('③ 잠금 합계 = 「위치」의 잠금 값 · 묶음 합 = 합계 · 시각 + 조건 = 합계', !!U && near(U.total, locked, 1) && near(sum(U.groups, 'total'), U.total, U.groups.length) && near(U.time.total + U.cond.total, U.total, 1), U && [U.total, locked]);
  t('③ 해마다 합 = 시각으로 풀리는 잠금 · 다음 해제는 기준 시각 뒤 · 12개월 합', !!U && near(sum(U.years, 'qty'), U.time.total, U.years.length) && U.next.day > s.as_of.slice(0, 10) && near(sum(U.months, 'qty'), U.y1.qty, U.months.length) && U.months[0].day === U.next.day);
  t('③ 묶음마다 이름이 붙었다(「그 밖」 없음) · 조건 묶음은 달력에 없다', !!U && U.groups.every((g) => g.key !== 'etc') && U.groups.filter((g) => g.kind === 'cond').every((g) => !g.first) && U.keys.length === new Set(U.groups.filter((g) => g.kind === 'time').map((g) => g.key)).size);
  t('③ 전체 주소가 들어가지 않는다 · 판정 낱말이 없다', !!U && !/r[1-9A-HJ-NP-Za-km-z]{24,34}/.test(JSON.stringify(U)) && !/좋음|주의|위험|부담|우려/.test(JSON.stringify([U.tiles, U.notes])));
  t('④ 가진 양 가운데 풀에 넣어 둔 몫 = 풀 ÷ (풀 + 지갑)', near(s.user_pool_hold_share, s.user_pool_wlbn / (s.user_pool_wlbn + s.user_wallet_wlbn), 0.001) && s.lp_wallets > 0 && s.lp_top5_share <= 1 && s.lp_top1_share <= s.lp_top5_share, [s.user_pool_hold_share, s.lp_wallets, s.lp_top5_share]);
  t('⑤ 신뢰선 가운데 보유 = 보유 ÷ 신뢰선 · 원장 기록 지갑 = 세 구간의 합', near(s.trust_hold_share, s.holders / s.trustlines, 0.001) && s.trust_empty === s.trustlines - s.holders && s.rec_wallets === s.rec_hold + s.rec_dust + s.rec_zero, [s.trust_hold_share, s.rec_wallets]);
  // ── 화면
  const b = await chromium.launch();
  for (const [name, vp] of [['넓은 화면', { width: 1280, height: 900 }], ['휴대폰', { width: 390, height: 844 }]]) {
    const c = await b.newContext({ viewport: vp, hasTouch: name === '휴대폰' }), p = await c.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto(BASE); await p.waitForTimeout(2600);
    await p.evaluate(() => { document.querySelectorAll('.sec.lay.shut .sec-h').forEach((h) => h.click()); }); await p.waitForTimeout(400);
    await p.evaluate(() => { document.querySelectorAll('.blk').forEach((x) => { const bb = x.querySelector('.blk-b'); if (bb && getComputedStyle(bb).display === 'none') x.querySelector('.blk-h').click(); }); document.querySelectorAll('main details').forEach((x) => { x.open = true; }); }); await p.waitForTimeout(1000);
    const r = await p.evaluate(() => {
      const $ = (q) => document.querySelector(q), $$ = (q) => Array.from(document.querySelectorAll(q)), tx = (q) => ($(q) || {}).textContent || '';
      const rowsOf = (id) => $$(id + ' tbody tr').length, al = (e) => getComputedStyle(e).textAlign;
      const fourRows = $$('.tiles.four').filter((x) => x.getBoundingClientRect().height > 0).map((g) => { const by = {}; Array.from(g.children).forEach((c) => { const y = Math.round(c.getBoundingClientRect().top), big = c.querySelector('.big'); (by[y] = by[y] || []).push(big ? Math.round(big.getBoundingClientRect().top) : -1); }); return Object.values(by).every((a) => new Set(a).size === 1); });
      return {
        say: tx('#sum .say'), demand: (($('[data-bc="demand"]') || $$('.bc').filter((x) => /판 양을 누가 받아냈나/.test(x.textContent))[0] || {}).textContent || ''),
        weeklyBars: $$('#chart-weekly rect').filter((x) => !x.classList.contains('band') && x.getAttribute('fill') !== 'transparent' && Number(x.getAttribute('height')) > 0 && x.style.fill).length, weeklyRows: rowsOf('#tb-weekly'), weeklySay: tx('[data-weekly-say]'),
        poolShare: tx('#t-poolshare .big'), lpWallets: tx('#t-lpwallets .big'),
        unlockTiles: $$('#unlock-tiles .card').length, unlockRows: rowsOf('#tb-unlock'), unlockM: rowsOf('#tb-unlock-m'), unlockBars: $$('#chart-unlock rect').filter((x) => x.style.fill && Number(x.getAttribute('height')) > 0).length, unlockLegend: $$('#unlock-legend .key').length, unlockNotes: $$('#unlock-notes li').length, unlockSay: tx('[data-unlock-say]'),
        unlockSig: $$('[data-need="unlock"] .lamp, [data-need="unlock"] [class*="tn-"], [data-need="weekly"] .lamp').length,
        facts: tx('#facts .facts'), sw: document.documentElement.scrollWidth, w: window.innerWidth,
        askClip: $$('.g-ask').filter((e) => e.getBoundingClientRect().width > 0 && e.scrollWidth > e.clientWidth + 1).length, askN: $$('.g-ask').filter((e) => e.getBoundingClientRect().width > 0).length,
        fourOk: fourRows.every(Boolean), fourN: fourRows.length, planCols: (getComputedStyle($('#plan-tiles')).gridTemplateColumns || '').split(' ').length,
        unlockAlign: $$('#tb-unlock tbody tr:first-child td').map(al), calcAlign: $$('#tb-calc tbody tr:first-child td').map(al), dayAlign: $$('#tb-groups tbody tr:first-child td').map(al),
        zeroPc: $$('td').filter((td) => td.firstChild && td.firstChild.nodeType === 3 && td.firstChild.textContent.trim() === '0' && td.querySelector('.pc')).length,
        sizes: (() => { const m = {}; $$('main *').forEach((e) => { if (!e.getBoundingClientRect().width || e.closest('svg')) return; if (!Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim())) return; const f = Math.round(parseFloat(getComputedStyle(e).fontSize) * 10) / 10; if (f < 12.5) m[f] = (m[f] || 0) + 1; }); return m; })(),
      };
    });
    t(name + ': ① 「한눈에」 글과 모아보기 카드에 bot 뺀 수요', /bot을 빼면 산 양은 113,198개로 판 양의 62\.1%다/.test(r.say) && /bot 빼면 판 양의 62\.1%/.test(r.demand), [r.say.slice(-60), r.demand.slice(-70)]);
    t(name + ': ② 주별 막대 ' + W.length + '개 · 표 ' + W.length + '줄 · 글', r.weeklyBars === W.length && r.weeklyRows === W.length && /192\.2%/.test(r.weeklySay) && /진행 중/.test(r.weeklySay), [r.weeklyBars, r.weeklyRows]);
    t(name + ': ④ 풀에 넣어 둔 몫 카드 둘', r.poolShare.trim() === '82.6%' && /^18/.test(r.lpWallets.trim()), [r.poolShare, r.lpWallets]);
    t(name + ': ③ 잠금 해제 달력 — 카드 넷 · 묶음 표 · 12개월 표 · 막대 · 범례 · 풀이', r.unlockTiles === 4 && r.unlockRows === U.groups.length && r.unlockM === U.months.length && r.unlockBars >= U.years.length && r.unlockLegend === U.keys.length && r.unlockNotes === U.notes.length && /12\/2/.test(r.unlockSay), [r.unlockTiles, r.unlockRows, r.unlockM, r.unlockBars, r.unlockLegend]);
    t(name + ': ③ ② 판정 표시(신호등)가 붙지 않는다', r.unlockSig === 0, r.unlockSig);
    t(name + ': ⑤ 신뢰선 가운데 보유 39.2% · 원장 기록으로 본 지갑', /39\.2%/.test(r.facts) && /보유 0인 곳 220곳/.test(r.facts) && /327곳/.test(r.facts), r.facts.slice(0, 200));
    t(name + ': 화면이 옆으로 넘치지 않는다', r.sw <= r.w + 1, [r.sw, r.w]);
    t(name + ': 고리 카드의 질문 글이 잘리지 않는다(' + r.askN + '곳)', r.askN >= 6 && r.askClip === 0, r.askClip);
    t(name + ': 카드 넷이 나란한 줄(' + r.fourN + '곳)에서 숫자 높이가 줄마다 같다', r.fourN >= 4 && r.fourOk);
    if (name === '넓은 화면') t(name + ': 설계 대조 카드 넷이 한 줄', r.planCols === 4, r.planCols);
    if (name === '넓은 화면') t(name + ': 표 — 글 칸은 왼쪽 · 숫자 칸은 오른쪽(잠금 해제 표 · 계산기 · 묶음 표)', r.unlockAlign[1] === 'left' && r.unlockAlign[2] === 'right' && r.unlockAlign[3] === 'right' && r.unlockAlign[5] === 'left' && r.calcAlign.slice(1).every((x) => x === 'right') && r.dayAlign.slice(1).every((x) => x === 'right'), [r.unlockAlign, r.calcAlign]);
    t(name + ': 값이 0인 칸 아래에 비중(0.0%)을 적지 않는다', r.zeroPc === 0, r.zeroPc);
    t(name + ': 본문의 작은 글씨는 11.5 한 가지(11 · 12 없음 · 도움말 단추 10.5 제외)', Object.keys(r.sizes).every((x) => x === '11.5' || x === '10.5'), r.sizes);
    t(name + ': 스크립트 오류 없음', errs.length === 0, errs.slice(0, 2));
    await c.close();
  }
  // 발표 화면: 숫자가 긴 카드도 이름 줄 높이가 같다
  { const c = await b.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' }), p = await c.newPage(); await p.goto(BASE + '#present'); await p.waitForTimeout(3000);
    const r = await p.evaluate(() => { const st = Array.from(document.querySelectorAll('.dk-stat')).filter((x) => x.getBoundingClientRect().width > 0); return { n: st.length, long: st.filter((x) => x.querySelector('.dk-v.long')).length, tops: st.map((x) => Math.round(x.querySelector('.dk-l').getBoundingClientRect().top)) }; });
    t('발표 화면 첫 장: 숫자가 길어 글씨가 작아진 카드도 이름 줄이 옆 카드와 같은 높이', r.n >= 3 && r.long >= 1 && new Set(r.tops).size === 1, r); await c.close(); }
  await b.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
