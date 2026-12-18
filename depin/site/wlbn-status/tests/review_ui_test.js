// wlbn-status 23차 — 코드 · 문구 점검에서 고친 화면 쪽 확인
const { chromium } = require('playwright');
const fs = require('fs');
const R = '/home/user/weatherplan-ai/depin/site/wlbn-status/';
const core = require(R + 'lib/core');
const URL = 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 240) : '')); };
const S0 = JSON.parse(fs.readFileSync(R + 'lib/snapshot-state.json', 'utf8'));
const live = (mut, genAgoMs) => { const out = core.buildDatasets(JSON.parse(JSON.stringify(S0)), {}); const d = Object.assign({ ok: true, generated_at: new Date(Date.now() - (genAgoMs || 0)).toISOString(), ledger: S0.ledger, info: { storage: 'blob' } }, out); if (mut) mut(d); return d; };

(async () => {
  const browser = await chromium.launch();
  const mk = async (opts) => { const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } }); const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e))); const calls = []; if (opts && opts.api) await page.route('**/api/data*', async (route) => { calls.push({ url: route.request().url(), at: Date.now() }); const body = opts.api(calls.length); if (opts.apiDelay) await new Promise((r) => setTimeout(r, opts.apiDelay)); route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) }); }); if (opts && opts.snapDelay) await page.route('**/snapshot.json', async (route) => { await new Promise((r) => setTimeout(r, opts.snapDelay)); route.continue(); }); await page.goto(URL + ((opts && opts.path) || ''), { waitUntil: 'load' }); return { page, errs, calls, ctx }; };

  // 1. 깨진 주소 #
  let A = await mk({ path: '#100%' }); await A.page.waitForTimeout(2500);
  let chips = await A.page.locator('#sig .sg').count();
  t('깨진 주소(#100%)로 열어도 화면이 뜬다', chips >= 15 && A.errs.length === 0, { chips, errs: A.errs.slice(0, 1) });
  await A.ctx.close();
  A = await mk({ path: '#%E0%A4' }); await A.page.waitForTimeout(2500); chips = await A.page.locator('#sig .sg').count();
  t('잘린 주소(#%E0%A4)로 열어도 화면이 뜬다', chips >= 15 && A.errs.length === 0, { chips, errs: A.errs.slice(0, 1) });
  await A.ctx.close();
  A = await mk({ path: '#trace' }); await A.page.waitForTimeout(2500);
  const tr = await A.page.evaluate(() => { const s = document.querySelector('#trace'); return { shut: s.classList.contains('shut'), top: Math.round(s.getBoundingClientRect().top) }; });
  t('바른 주소(#trace)는 전처럼 그 구역을 펴고 그리로 간다', !tr.shut && tr.top >= 0 && tr.top < 300, tr);
  await A.ctx.close();

  // 2. 기준 시각이 같으면 미리 넣어 둔 자료가 방금 받은 자료를 덮지 않는다(늦게 온 쪽이 이기던 것)
  A = await mk({ api: () => live(), snapDelay: 1800 }); await A.page.waitForTimeout(4200);
  const st2 = await A.page.evaluate(() => (document.querySelector('[data-status]') || document.body).textContent.replace(/\s+/g, ' ')), stale = await A.page.evaluate(() => { const b = document.querySelector('[data-stale]'); return b ? b.hidden : null; });
  t('늦게 온 미리 넣어 둔 자료가 방금 받은 자료를 덮지 않는다', /저장소 연결됨/.test(st2) && !/미리 넣어 둔 자료\(기준 시각까지\)(?! 에서)/.test(st2.split('자료 상태')[1] || '') && stale === true, (st2.match(/자료 상태[^.]{0,60}/) || [st2.slice(-80)])[0]);
  await A.ctx.close();

  // 3. 묵은 응답: 만들어진 때로 적고, 곧 한 번 더 청한다
  A = await mk({ api: (n) => live(null, n === 1 ? 5 * 3600 * 1000 : 0) }); await A.page.waitForTimeout(2000);
  const ago1 = await A.page.evaluate(() => (document.querySelector('[data-ago]') || {}).textContent || '');
  t('다섯 시간 묵은 응답: 「방금 확인」이 아니라 「5시간 전 자료」', /5시간 전 자료/.test(ago1) && !/방금 확인/.test(ago1), ago1);
  await A.page.waitForTimeout(9500);
  const ago2 = await A.page.evaluate(() => (document.querySelector('[data-ago]') || {}).textContent || '');
  t('곧(약 8초 뒤) 한 번 더 청해 새 자료로 바꾼다', A.calls.length === 2 && A.calls[1].at - A.calls[0].at > 6000 && A.calls[1].at - A.calls[0].at < 12000 && /방금 확인/.test(ago2), { calls: A.calls.length, gap: A.calls[1] ? A.calls[1].at - A.calls[0].at : null, ago2 });
  await A.page.waitForTimeout(9000);
  t('새 자료를 받은 뒤에는 되풀이해서 청하지 않는다', A.calls.length === 2, A.calls.length);
  // 날짜 지정 요청에는 지금 자료의 기준 시각이 붙는다
  await A.page.evaluate(() => { document.querySelector('[data-dr-from]').value = '2026-11-01'; document.querySelector('[data-dr-to]').value = '2026-11-10'; document.querySelector('[data-dr-go]').click(); }); await A.page.waitForTimeout(1500);
  const cu = A.calls[A.calls.length - 1].url;
  t('날짜 지정 요청 주소에 기준 시각(v)이 붙는다', /from=2026-11-01&to=2026-11-10&v=2026-11-23/.test(decodeURIComponent(cu)), decodeURIComponent(cu).split('/api/')[1]);
  await A.ctx.close();

  // 4. 가격만 걸린 줄에는 표시가 없다
  const priceOnly = (d) => { d.health.links.forEach((l) => { if (!l.ref) l.status = l.key === 'price' ? 'bad' : 'ok'; }); d.health.comments = d.health.comments.filter((c) => !/^(막힌|지켜볼) 고리/.test(c)).concat(['막힌 고리: 가격 — 가격 −20.0%.']); };
  A = await mk({ api: () => live(priceOnly) }); await A.page.waitForTimeout(2500);
  let li = await A.page.evaluate(() => { const x = Array.from(document.querySelectorAll('#brief-list > li')).filter((l) => l.textContent.indexOf('막힌 고리') >= 0)[0]; return x ? { cls: x.className, lamp: !!x.querySelector('.tn') } : null; });
  t('「막힌 고리: 가격」만 있는 줄에는 부정 표시가 붙지 않는다', li && li.cls === '' && !li.lamp, li);
  await A.ctx.close();
  const mixed = (d) => { d.health.links.forEach((l) => { if (!l.ref) l.status = l.key === 'price' ? 'bad' : l.key === 'hold' ? 'warn' : 'ok'; }); d.health.comments = d.health.comments.filter((c) => !/^(막힌|지켜볼) 고리/.test(c)).concat(['막힌 고리: 가격 — 가격 −20.0%. 지켜볼 고리: 보유 — 받은 양의 81.2%를 팔았다.']); };
  A = await mk({ api: () => live(mixed) }); await A.page.waitForTimeout(2500);
  li = await A.page.evaluate(() => { const x = Array.from(document.querySelectorAll('#brief-list > li')).filter((l) => l.textContent.indexOf('막힌 고리') >= 0)[0]; return x ? { cls: x.className } : null; });
  t('가격은 막혔고 보유는 지켜봄인 줄: 보유 때문에 지켜봄까지만', li && li.cls === 'tn-warn', li);
  await A.ctx.close();

  // 5. 문구
  A = await mk({}); await A.page.waitForSelector('#sig .sg'); await A.page.waitForTimeout(700);
  const chipsTxt = await A.page.evaluate(() => { const o = {}; document.querySelectorAll('#sig .sg').forEach((a) => { o[a.getAttribute('data-sg')] = a.textContent.replace(/\s+/g, ' '); }); return o; });
  t('칩: 「판매」→ 기기 판매 대금(참고) · 「보유」→ 판 비율 · 최근 7일 · 「매입 재원」→ 매입 지출 ÷ 판매 대금', /^기기 판매 대금\(참고\)/.test(chipsTxt.h_sale) && /^판 비율 · 최근 7일81\.2%/.test(chipsTxt.h_hold) && /^매입 지출 ÷ 판매 대금124\.8%/.test(chipsTxt.h_cover), [chipsTxt.h_sale, chipsTxt.h_hold, chipsTxt.h_cover]);
  t('칩: 기간이 다른 같은 지표에 기간과 재지급 포함을 적는다', /^판 비율 · 고른 기간28\.7%· 10\/26 재지급 포함/.test(chipsTxt.holdP) && /^판 양 대비 산 양 · 최근 7일/.test(chipsTxt.h_demand) && /^시장 전체 판 양 대비 산 양 · 고른 기간/.test(chipsTxt.demandP), [chipsTxt.holdP, chipsTxt.h_demand, chipsTxt.demandP]);
  t('칩: 거래소는 단정하지 않는다 · 다시 산 것이 무엇인지 적는다', /^팔아서 거래소로 보이는 주소로 보낸 지갑/.test(chipsTxt.cashout) && /^기기 · AI 이용권을 다시 산 지갑/.test(chipsTxt.rebuy), [chipsTxt.cashout, chipsTxt.rebuy]);
  const intro = await A.page.evaluate(() => (document.querySelector('#board .note.intro') || {}).textContent || '');
  t('맨 위에 이 화면 · WLBN · RLUSD · 원장을 풀이하는 두 문장', /원장\(XRP Ledger의 공개 거래 기록\)/.test(intro) && /기기 운영 보상으로 지급하는 토큰/.test(intro) && /1달러에 맞춘 코인/.test(intro), intro.slice(0, 90));
  await A.page.evaluate(() => { const b = document.querySelector('[data-fold-all]'); if (b && b.textContent.indexOf('펴기') >= 0) b.click(); }); await A.page.waitForTimeout(900);
  const txt = await A.page.evaluate(() => { const g = (sel) => (document.querySelector(sel) || {}).textContent || ''; return { sums: Array.from(document.querySelectorAll('[data-sum]')).reduce((o, e) => { o[e.getAttribute('data-sum')] = e.textContent; return o; }, {}), gloss: g('#notes .gloss'), notes: g('#notes'), accounts: g('#accounts'), sumSec: g('#sum'), where: g('#where'), h2tr: g('#h-trace'), h2dp: g('#h-deep'), pats: g('#trace-pats'), tiles: g('#trace-tiles'), types: g('#type-scale'), brief: g('#brief-list'), wt: g('#wtable'), run: (document.querySelector('[data-bs="run"]') || {}).textContent || '', flow: (document.querySelector('[data-bs="flow"]') || {}).textContent || '' }; });
  t('한 줄 요약: 누구의 판 양인지(일반 사용자 · 시장 전체)', /^일반 사용자 지갑이 받은 양/.test(txt.sums.sum) && /^시장 전체 판 양/.test(txt.sums.flow), [txt.sums.sum.slice(0, 30), txt.sums.flow.slice(0, 30)]);
  const m = /지갑 (\d+)곳 · 일반 사용자 (\d+) · 사고팔기 (\d+) · 그 밖 (\d+) · Wellbian bot (\d+)/.exec(txt.sums.wtable) || [];
  t('지갑 표 한 줄 요약: 나눈 수를 더하면 전체와 같다', m.length === 6 && +m[1] === +m[2] + +m[3] + +m[4] + +m[5], txt.sums.wtable);
  t('자금 추적: 판정 다시 볼 곳이 0이면 적지 않는다 · 제목이 무엇을 보는지 말한다', !/판정 다시 볼 곳/.test(txt.sums.trace) && /어디서 받아 어디로 보냈나/.test(txt.h2tr) && /언제 얼마에 받은 물량인가/.test(txt.h2dp), txt.sums.trace.slice(0, 70));
  t('읽는 법: 기본 낱말 · 재지급 · 판매 대금/다시 산 돈 · 되돌린 돈 세 항목', /WLBN · RLUSD · XRP · 원장/.test(txt.gloss) && /재지급\(10월 26~27일\)/.test(txt.gloss) && /판매 대금 · 다시 산 돈/.test(txt.gloss) && /다른 회사 계정\(match · treasury 등\)에 넣은 XRP · RLUSD/.test(txt.gloss));
  t('읽는 법: 「최근 7일」 두 가지를 구분 · 없는 구역 이름을 가리키지 않는다', /어제까지 7일이다/.test(txt.notes) && !/「긍정 · 부정 한눈에」가 그 모음/.test(txt.notes) && /가격 고리도 점수 없이 숫자만 보여 주며 선순환 지수에 넣지 않는다/.test(txt.notes));
  t('회사 계정: 계정이 하는 일을 적는다', /operations — 보상\(WLBN\)을 지급하고/.test(txt.accounts) && /bot — 풀에서 WLBN을 사들인다/.test(txt.accounts) && /쓰임은 원장만으로 알 수 없다/.test(txt.accounts));
  t('한눈에: 산 양과 판 양이 왜 다른지 · 받은 지갑 · 도로 산 WLBN', /거래 상대가 풀이라/.test(txt.sumSec) && /받은 지갑 92곳/.test(txt.sumSec.replace(/\s+/g, ' ')) && /도로 산 WLBN/.test(txt.sumSec) && !/되산 양/.test(txt.sumSec));
  t('자금 추적 카드 · 양상: 분모와 뜻을 적는다', /\(부정 쪽의 57\.1%\)/.test(txt.pats) && /계정을 만든 첫 송금을 회사 계정이 보냈다/.test(txt.tiles) && /이 가운데 보상을 팔아 보낸 지갑 8곳/.test(txt.tiles) && /원장에서 읽은 계정/.test(txt.tiles));
  t('유형 묶음 이름 · 유형과 기여 단계가 다른 것임을 적는다', /긍정 지갑이 많은 유형/.test(txt.types) && /부정 지갑이 많은 유형/.test(txt.types) && /기여 단계는 돈과 물량을 따진 판정이라 서로 다르다/.test(txt.wt));
  t('오늘의 현황 코멘트: 머리말이 겹치지 않는다 · XRP 값의 기준을 적는다', /참고\(지수 제외\): 판매 대금 20,000 RLUSD/.test(txt.brief) && !/판매 — 판매 대금/.test(txt.brief) && /XRP 값\(두 풀의 가격으로 계산\)/.test(txt.brief), (txt.brief.match(/참고\(지수 제외\)[^.]{0,50}/) || [''])[0]);
  t('모아보기 카드: 매입 재원 → 매입 지출이 판매 대금의 · 하루 평균(재지급일 제외)', /매입 지출이 판매 대금의 124\.8%/.test(txt.run) && /하루 평균 판 양/.test(txt.flow) && /10\/26 재지급일 제외/.test(txt.flow), [txt.run, txt.flow]);
  t('그 밖: 막대 설명이 가리키는 줄 · 낱말 겹침', /아래 목록의 첫 네 줄\(잠금 · treasury · seed · staking\)/.test(txt.where) && !/계정 계정/.test(await A.page.evaluate(() => document.body.textContent)));
  // 판매 고리 도움말: 참고로만(주의라고 하지 않는다)
  const helpSale = await A.page.evaluate(async () => { const q = Array.from(document.querySelectorAll('button.q')).filter((b) => b.getAttribute('data-help') === 'loop:sale' && b.offsetParent)[0]; if (!q) return 'NO'; q.scrollIntoView({ block: 'center' }); q.click(); await new Promise((r) => setTimeout(r, 200)); const pop = document.querySelector('#help-pop'); return pop ? pop.textContent.replace(/\s+/g, ' ') : ''; });
  t('판매 고리 도움말: 「참고(지수 제외)」로만 적는다', /참고\(지수 제외\)/.test(helpSale) && !/0점 · 주의/.test(helpSale), helpSale.slice(0, 120));
  const why = await A.page.evaluate(() => { const t2 = document.querySelector('#tb-wallets, #tb-wtable, table[aria-label="지갑별 표"]'); const all = Array.from(document.querySelectorAll('[title]')).map((e) => e.title).filter((x) => /긍정 조건/.test(x)); return all[0] || ''; });
  t('매우 긍정 까닭: 채운 조건의 이름을 적는다(찾으면)', !why || /긍정 조건 \d가지\([^)]+\)를 채웠다|긍정 조건 한 가지\([^)]+\)를 채웠다/.test(why), why.slice(0, 100) || '(화면에 그 글이 없음 — 건너뜀)');
  t('스크립트 오류 없음', A.errs.length === 0, A.errs.join(' | '));
  await A.ctx.close();
  await browser.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
