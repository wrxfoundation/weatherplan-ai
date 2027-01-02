// wlbn-status 30차 — 설계 대조: 토크노믹스 · 백서의 약속 ↔ 원장의 지금(판정 없이 나란히 — 확인이 필요한 대조는 넣지 않는다)
const { chromium } = require('playwright');
const fs = require('fs');
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const BASE = 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 300) : '')); };
const D = JSON.parse(fs.readFileSync(R + 'public/snapshot.json', 'utf8'));
const P = D.plan, S = D.summary[0], pos = (k) => (D.positions.find((x) => x.key === k) || {}).amount;
const core = fs.readFileSync(R + 'lib/core.js', 'utf8'), html = fs.readFileSync(R + 'public/index.html', 'utf8');
const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);
const openBlocks = (page) => page.evaluate(() => { const s = document.querySelector('#plan'); if (s.classList.contains('shut')) s.querySelector('.sec-h').click(); document.querySelectorAll('#plan .blk').forEach((x) => { const bb = x.querySelector('.blk-b'); if (bb && getComputedStyle(bb).display === 'none') x.querySelector('.blk-h').click(); }); });

(async () => {
  // ── 계산 쪽
  t('자료에 plan 이 있다', !!P && Array.isArray(P.rows) && Array.isArray(P.alloc) && Array.isArray(P.gates));
  t('배분표 9줄 · 합 100억 · 비율 합 100%', P.alloc.length === 9 && P.alloc.reduce((x, a) => x + a.qty, 0) === 1e10 && near(P.alloc.reduce((x, a) => x + a.share, 0), 1));
  t('배분표 글(v2): 10억 · 36억 · 15억 · 10억 · 8억 · 6억 · 5억 · 5억 · 5억', P.alloc.map((a) => a.qty_text).join(' ') === '10억 36억 15억 10억 8억 6억 5억 5억 5억', P.alloc.map((a) => a.qty_text).join(' '));
  t('소각 누계 = 100억 − 총 공급', near(P.burned, 1e10 - S.total_supply, 0.01), [P.burned, S.total_supply]);
  t('잠금 = 위치의 에스크로 · 풀린 양 = 백서 11/1 잠금 − 지금', P.locked === pos('locked') && P.freed === 7951900000 - pos('locked'), [P.locked, P.freed]);
  t('활성 기기 비율 = 활성 ÷ 등록', near(P.uptime, S.devices_active / S.devices_total), P.uptime);
  const nx = P.gates.find((g) => g.next), want = P.gates.find((g) => g.n && S.devices_total < g.n);
  t('다음 공급 조건 = 등록 기기 수가 아직 못 미친 첫 게이트', !!nx && nx.g === want.g && P.next.g === want.g && near(P.next.pct, Math.round(S.devices_total / want.n * 1000) / 1000), P.next);
  t('게이트 11줄(G0~G10) · 숫자 조건 8줄', P.gates.length === 11 && P.gates[0].g === 'G0' && P.gates[10].g === 'G10' && P.gates.filter((g) => g.n).length === 8);
  t('약속과 지금 6줄(지급 원칙 · 하루 예산 · 가동률 · 소각 · 잠금 · 유통 · 유동성 공개)', P.rows.map((r) => r.key).join() === 'fixed,budget,uptime,burn,lock,pool', P.rows.map((r) => r.key).join());
  const recs = []; Object.keys(D.walletDays.w).forEach((id) => D.walletDays.w[id].forEach((r) => { if (r[0] >= 1 && r[1] > 0) recs.push(r[1]); }));
  const small = recs.filter((v) => v < 24), mix = small.filter((v) => { for (let a = 0; 7 * a <= v; a++) if ((v - 7 * a) % 5 === 0) return true; return false; }).length;
  t('지급 원칙 줄: 기기 7개 · AI 이용권 5개를 그대로 지급 중(약속 칸에도 둘 다)', /한 대당 하루 7개/.test(P.rows[0].policy) && /AI 이용권은 한 장당 하루 5개/.test(P.rows[0].policy) && /그대로 지급 중이다 — 기기 한 대당 하루 7개 · AI 이용권 한 장당 하루 5개/.test(P.rows[0].now), P.rows[0].now.slice(0, 80));
  t('지급 원칙 줄: 공시 배분을 기기 수로 나눈 값이 없다(「한 대당 3.3개」)', !/한 대당 3\.\d개|→ 한 대당/.test(JSON.stringify(P)), (JSON.stringify(P).match(/한 대당 3\.\d개/) || [''])[0]);
  t('원장 근거: 24개 미만 건수 · 7과 5의 조합 건수가 자료에서 다시 센 값과 같다', P.rows[0].pay_recs === small.length && P.rows[0].pay_mix === mix && small.length > 100 && mix / small.length > 0.8 && P.rows[0].now.indexOf(small.length.toLocaleString('en-US') + '건을 보면 ' + mix.toLocaleString('en-US') + '건') > 0, [small.length, mix, P.rows[0].pay_recs, P.rows[0].pay_mix]);
  t('원장 근거: 7개 · 14개 · 12개 · 5개 건수가 자료와 같다', [7, 14, 12, 5].every((v) => new RegExp(v + '개(\\(7 \\+ 5\\))? ' + recs.filter((x) => x === v).length + '건').test(P.rows[0].now)), P.rows[0].now.slice(-60));
  t('하루 예산 줄: 사이트 공시 값만(나눈 값 · 견준 값 없음)', /공시 하루 예산 175,000개 · 공시 하루 배분 [\d,]+개\(\d+\/\d+\)$/.test(P.rows[1].now) && !/%|활성 기기 기준/.test(P.rows[1].now), P.rows[1].now);
  const allText = JSON.stringify(P);
  t('판정 표시가 없다(줄 · 카드 어디에도 tone 없음)', P.rows.every((r) => !r.tone) && P.tiles.every((x) => !x.tone));
  t('확인이 필요하던 대조는 넣지 않았다(bot 매입 ↔ 정책 재원 · 「확인 필요」 글 · buy_* 값)', !/확인 필요|정책 재원|bot 매입|bot이 산/.test(allText) && !('buy_ratio' in P) && !('buy_spend' in P) && !('sales' in P) && !('uptime_min' in P), (allText.match(/확인 필요|정책 재원|bot 매입|bot이 산/) || [''])[0]);
  t('가동률 줄: 문서 조건(80%)은 약속 칸에만 · 견주어 판정하지 않는다고 적는다', /3개월 가동률 80%/.test(P.rows[2].policy) && /84\.5%/.test(P.rows[2].now) && /판정하지 않는다/.test(P.rows[2].note), P.rows[2].note);
  t('소각 줄: 매출 연동 매입 소각 비율(10 · 10 · 50%)과 「첫 집행 전」은 문서 그대로', /기기 판매액 10% · 이용권 판매액 10% · 데이터 매출 50%/.test(P.rows[3].policy) && /첫 집행 전/.test(P.rows[3].note), P.rows[3].note);
  t('가격 · 수익 판정 낱말이 없다(가격은 평가하지 않는다)', !/상승|하락|오른다|오를|수익률이|저평가|고평가|목표가/.test(allText));
  t('거래소 상장 검토 줄은 옮기지 않았다', !/거래소 검토|상장/.test(allText));
  t('지갑 전체 주소가 없다', !/r[1-9A-HJ-NP-Za-km-z]{24,34}/.test(allText));
  t('출처 · 기준일 · 읽은 날 · 주의 넷', /배분표 v2 · 2026-10-02/.test(P.src.tk) && /v1\.1/.test(P.src.wp) && P.src.read === '2026-11-24' && P.limits.length === 4 && /초안/.test(P.limits[0]) && /판정하지 않는다/.test(P.limits[3]));
  t('문서 값은 계산 쪽 PLAN 한 곳에만(화면 코드에 배분 숫자를 다시 적지 않음)', /const PLAN = \{/.test(core) && !/3\.6e9|4568000000|7951900000/.test(html));
  t('화면 · 계산 코드에 뺀 것의 흔적이 없다(buyPolicy · uptime 판정)', !/buyPolicy|buy_ratio|uptime_min/.test(html + core) && !/add\('uptime'/.test(html));

  // ── 화면
  const browser = await chromium.launch();
  const mk = async (opts) => { opts = opts || {}; const ctx = await browser.newContext(Object.assign({ viewport: opts.vp || { width: 1280, height: 900 } }, opts.ctx || {})); const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e))); await page.goto(BASE + (opts.hash || ''), { waitUntil: 'load' }); await page.waitForTimeout(2500); return { page, errs, ctx }; };
  const A = await mk();
  let r = await A.page.evaluate(() => { const s = document.querySelector('#plan'); return { has: !!s, hidden: s && s.hidden, shut: s && s.classList.contains('shut'), ico: !!(s && s.querySelector('.sec-h svg')), sum: (document.querySelector('[data-sum="plan"]') || {}).textContent || '', marks: s.querySelectorAll('.sec-h .tn, .sec-h [data-sig-n]').length, nav: Array.from(document.querySelectorAll('.nav a')).map((a) => a.getAttribute('href')), sig: document.querySelector('#sig').textContent.replace(/\s+/g, ' ') }; });
  t('구역 「설계 대조」가 있고 처음엔 접혀 있다 · 아이콘', r.has && !r.hidden && r.shut && r.ico, r);
  t('접힌 줄 요약: 소각 누계 · 활성 기기 비율(숫자만) · 다음 공급 조건', /소각 누계 126개/.test(r.sum) && /활성 기기 비율 84\.5%/.test(r.sum) && /G3까지 72\.2%/.test(r.sum) && !/정책 재원|확인 필요/.test(r.sum), r.sum);
  t('메뉴 「참고」에 설계 대조가 위치 앞에', r.nav.indexOf('#plan') >= 0 && r.nav.indexOf('#plan') === r.nav.indexOf('#where') - 1);
  const head = (name) => { const m = r.sig.match(new RegExp(name + ' (\\d+)')); return m ? +m[1] : null; };
  t('칩은 30차 전 그대로 + 43차 보유 비중별 넷(긍정 3 · 지켜봄 1): 긍정 15 · 지켜볼 것 10 · 부정 2(이 구역은 칩을 만들지 않는다)', head('긍정 요소') === 15 && head('지켜볼 것') === 10 && head('부정 요소') === 2 && !/활성 기기 비율|정책 재원/.test(r.sig), [head('긍정 요소'), head('지켜볼 것'), head('부정 요소')]);
  await openBlocks(A.page); await A.page.waitForTimeout(400);
  r = await A.page.evaluate(() => { const s = document.querySelector('#plan'), cells = (id) => Array.from(s.querySelectorAll(id + ' tbody tr')).map((tr) => Array.from(tr.cells).map((c) => c.textContent.trim())); return { tiles: Array.from(s.querySelectorAll('#plan-tiles .card')).map((c) => c.querySelector('.card-h').textContent + '=' + c.querySelector('.big').textContent.trim()), toned: s.querySelectorAll('.tn, .tn-ok, .tn-warn, .tn-bad, .t-ok, .t-warn, .t-bad').length, plan: cells('#tb-plan'), alloc: cells('#tb-alloc'), gates: cells('#tb-gates'), heads: Array.from(s.querySelectorAll('#tb-plan thead th')).map((x) => x.textContent), nextRow: (s.querySelector('#tb-gates tr.gate-next') || {}).textContent || '', bars: s.querySelectorAll('#tb-gates .gate-b i').length, limits: s.querySelectorAll('#plan-limits li').length, say: s.querySelector('[data-plan-say]').textContent, text: s.textContent }; });
  t('카드 넷: 소각 누계 · 잠금 · 활성 기기 비율 · 다음 공급 조건', r.tiles.length === 4 && /소각 누계=126/.test(r.tiles[0]) && /79\.4%/.test(r.tiles[1]) && /활성 기기 비율=84\.5%/.test(r.tiles[2]) && /G3 수요 입증=72\.2%/.test(r.tiles[3]), r.tiles);
  t('구역 안에 판정 표시가 하나도 없다 · 「확인 필요」 글도 없다', r.toned === 0 && !/확인 필요|정책 재원/.test(r.text), r.toned);
  t('약속과 지금 표: 머리글 넷 · 6줄 · 글이 자료와 같다', r.heads.join('|') === '항목|토크노믹스 · 백서|원장에서 보이는 지금|비고' && r.plan.length === 6 && r.plan.every((row, i) => row[0] === P.rows[i].topic && row[1] === P.rows[i].policy && row[2] === P.rows[i].now && row[3] === P.rows[i].note), r.plan.map((x) => x[0]).join(' '));
  t('배분표: 9줄 + 합계 · 비율 글', r.alloc.length === 10 && r.alloc[0][1] === '10억' && r.alloc[0][2] === '10%' && r.alloc[1][2] === '36%' && r.alloc[9][0] === '합계' && r.alloc[9][1] === '100억' && r.alloc[9][2] === '100%');
  t('게이트 표: 11줄 · 다음 공급 조건 줄이 칠해져 있고 막대 8개', r.gates.length === 11 && /G3 수요 입증/.test(r.nextRow) && /다음 공급 조건/.test(r.nextRow) && r.bars === 8 && r.gates[0][4] === '숫자 조건 없음', [r.nextRow.slice(0, 60), r.bars]);
  t('안내 글 · 주의 넷', /약속한 것을 원장에서 보이는 지금 값과 나란히/.test(r.say) && /판매 완료 · 가동률 · 데이터 매출/.test(r.say) && r.limits === 4);
  await A.page.locator('#plan [data-help="t:plan"]').click(); await A.page.waitForTimeout(300);
  r = await A.page.evaluate(() => { const h = document.querySelector('#help-pop'); return { open: !!h && !h.hidden, text: h ? h.textContent : '' }; });
  t('(?) 도움말: 정본이 어디인지 · 이 구역은 판정하지 않는다', r.open && /정본은 토크노믹스 정책 페이지/.test(r.text) && /판정하지 않는다/.test(r.text), r.text.slice(0, 80));
  await A.page.keyboard.press('Escape');
  r = await A.page.evaluate(() => { const dt = Array.from(document.querySelectorAll('#notes dt')).find((x) => x.textContent === '토크노믹스의 원칙과 이 화면'); return dt ? dt.nextElementSibling.textContent : ''; });
  t('읽는 법: 토크노믹스의 원칙(정해진 수량 · 지켜보는 지표 · 소각은 수량으로만)', /정해진 수량을 준다/.test(r) && /판매 완료 · 가동률 · 데이터 매출/.test(r) && /수량으로만/.test(r));
  t('화면 오류 없음', A.errs.length === 0, A.errs.slice(0, 2));
  await A.ctx.close();

  // ── 휴대폰
  const M = await mk({ vp: { width: 390, height: 844 }, hash: '#plan', ctx: { hasTouch: true } });
  r = await M.page.evaluate(() => ({ open: !document.querySelector('#plan').classList.contains('shut') }));
  t('휴대폰: 주소 끝 #plan 으로 열면 구역이 펴져 있다', r.open, r);
  await openBlocks(M.page); await M.page.waitForTimeout(400);
  r = await M.page.evaluate(() => { const W = window.innerWidth, out = []; ['#tb-plan', '#tb-alloc', '#tb-gates'].forEach((id) => { const tds = Array.from(document.querySelectorAll(id + ' tbody tr:nth-child(4) td')); out.push(id + ':' + tds.filter((d) => d.getBoundingClientRect().width > 0).every((d) => { const q = d.getBoundingClientRect(); return q.left >= 0 && q.right <= W + 1; }) + '/' + tds.length); }); const c3 = document.querySelector('#tb-plan tbody tr td:nth-child(3)'); return { doc: document.documentElement.scrollWidth, win: W, cells: out, label: getComputedStyle(c3, '::before').content, scrolls: Array.from(document.querySelectorAll('#plan .scroll')).filter((s) => s.querySelector('table.plan')).map((s) => s.scrollWidth > s.clientWidth + 1) }; });
  t('휴대폰: 화면이 옆으로 넘치지 않는다', r.doc === r.win, r);
  t('휴대폰: 표 셋이 줄마다 쌓여 모든 칸이 화면 안에 있다 · 칸 이름이 칸 위에', r.cells.every((x) => /:true\//.test(x)) && /원장에서 보이는 지금/.test(r.label) && r.scrolls.every((x) => !x), r);
  await M.ctx.close();
  const N = await mk({ vp: { width: 320, height: 640 }, hash: '#plan', ctx: { hasTouch: true } });
  await openBlocks(N.page); await N.page.waitForTimeout(400);
  r = await N.page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  t('좁은 휴대폰(320px)에서도 옆으로 넘치지 않는다', r.doc === r.win, r);
  await N.ctx.close();

  // ── 발표 화면: 판정하지 않는 값은 숫자 카드로 올리지 않는다
  const K = await mk({ ctx: { reducedMotion: 'reduce' }, vp: { width: 1280, height: 720 } });
  await K.page.locator('[data-present]').click(); await K.page.waitForTimeout(500);
  const d1 = await K.page.evaluate(() => document.querySelector('#deck').textContent.replace(/\s+/g, ' '));
  t('발표 첫 장 아랫줄: 등록 기기 수 대신 활성 기기(3,050 / 3,611대 · 84.5%) — 참고 글로만', /활성 기기 3,050 \/ 3,611대\(84\.5%\)/.test(d1) && !/등록 기기 3,611대/.test(d1), (d1.match(/좋음인 고리[^‹]*/) || [''])[0]);
  await K.page.keyboard.press('ArrowRight'); await K.page.waitForTimeout(400);
  const d2 = await K.page.evaluate(() => ({ text: document.querySelector('#deck').textContent.replace(/\s+/g, ' '), stats: Array.from(document.querySelectorAll('#deck .dk-stat .dk-l')).map((x) => x.textContent) }));
  t('발표 참여 장: 숫자 카드는 판정된 셋뿐(활성 기기 비율 카드 없음)', d2.stats.length === 3 && d2.stats.indexOf('활성 기기 비율') < 0, d2.stats);
  t('발표 화면 맨 아랫줄은 그대로', /긍정으로 판정된 지표만 모은 발표용 화면/.test(d2.text) && /보상 지급량 · 가치 비보장/.test(d2.text));
  t('발표 화면에 가격 · 정책 재원 숫자는 없다', !/정책 재원/.test(d1 + d2.text) && !/WLBN 값|가격/.test((d1 + d2.text).replace(/가치 비보장/g, '')));
  t('발표 화면 오류 없음', K.errs.length === 0, K.errs.slice(0, 2));
  await K.ctx.close();
  await browser.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
