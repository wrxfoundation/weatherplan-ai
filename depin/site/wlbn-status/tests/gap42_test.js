// wlbn-status 42차 — 상품판 면책과 빈틈 메우기: 면책 묶음 · 구역 순서(열린 것 먼저) · 잠금 카드의 한 줄 소개 · 결제/이용 안내 · 문의처/환불 · 이용권 복사 · 운영자용 글 숨김 · 보고서(인쇄 · CSV)
//   node with_watch.js "node gap42_test.js"          (상품판 4210)
//   node with_server.js "node gap42_test.js internal" (내부판 4200 — 달라지지 않았는지)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const MODE = process.argv[2] === 'internal' ? 'internal' : 'watch', BASE = MODE === 'watch' ? 'http://localhost:4210/' : 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + '[' + MODE + '] ' + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 420) : '')); };
const post = (url, body) => new Promise((res, rej) => { const d = JSON.stringify(body), r = http.request(BASE + url, { method: 'POST', headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(d) } }, (x) => { let b = ''; x.on('data', (c) => { b += c; }); x.on('end', () => res(b)); }); r.on('error', rej); r.end(d); });
const ORDER0 = ['board', 'today', 'market', 'web', 'social', 'sum', 'flow', 'daily', 'pool', 'accounts', 'impact', 'trace', 'deep', 'wallets', 'wtable', 'plan', 'where', 'facts', 'before', 'notes'];
const secOrder = (p) => p.evaluate(() => Array.from(document.querySelectorAll('main.page > .sec')).map((s) => s.id));
const visOrder = (p) => p.evaluate(() => Array.from(document.querySelectorAll('main.page > .sec')).filter((s) => !s.hidden && getComputedStyle(s).display !== 'none').map((s) => s.id + (s.classList.contains('lock') ? '*' : '')));
(async () => {
  const b = await chromium.launch(), errs = [];
  const open = async (key, vp, extra) => { const c = await b.newContext(Object.assign({ viewport: vp || { width: 1280, height: 900 }, acceptDownloads: true }, extra || {})); await c.addInitScript(() => { window.__clip = null; try { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (x) => { window.__clip = x; return Promise.resolve(); } } }); } catch (e) {} window.print = function () { window.__printed = (window.__printed || 0) + 1; }; }); const p = await c.newPage(); p.on('pageerror', (e) => errs.push(String(e.message).slice(0, 160))); if (key) await p.addInitScript((k) => { try { localStorage.setItem('wlbn-watch-key', k); } catch (e) {} }, key); await p.goto(BASE, { waitUntil: 'networkidle' }); await p.waitForTimeout(900); return { c, p }; };
  const csvOf = async (p) => { const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.evaluate(() => document.querySelector('[data-rpt-csv]').click())]); if (!dl) return ''; const f = path.join(require('os').tmpdir(), 'gap42-' + Date.now() + '.csv'); await dl.saveAs(f); return fs.readFileSync(f, 'utf8'); };

  if (MODE === 'internal') {
    const { c, p } = await open(null);
    const v = await p.evaluate(() => { const vis = (x) => !!x && !x.hidden && getComputedStyle(x).display !== 'none'; return { foot: vis(document.querySelector('[data-ed-foot]')), status: vis(document.querySelector('[data-status]')), statusText: (document.querySelector('[data-status]') || {}).textContent, what: document.querySelectorAll('.lock-what').length, go: Array.from(document.querySelectorAll('.nav-c')).map((x) => x.getAttribute('data-go')).join() }; });
    t('내부판: 면책 묶음은 나오지 않고 · 자료 상태 줄은 그대로 보이며 · 잠금 카드가 없다', !v.foot && v.status && /^자료 상태: /.test(v.statusText) && v.what === 0, v);
    t('내부판: 구역 순서와 장 단추가 원래 그대로다', JSON.stringify(await secOrder(p)) === JSON.stringify(ORDER0) && v.go === '#board,#flow,#accounts,#where', [await secOrder(p), v.go]);
    const csv = await csvOf(p);
    await p.evaluate(() => { document.querySelector('[data-rpt] > summary').click(); document.querySelector('[data-rpt-print="open"]').click(); }); await p.waitForTimeout(600);
    const head = await p.evaluate(() => document.querySelector('#rpt-head').innerText); await p.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    t('내부판: 보고서(인쇄 머리 · CSV 끝 줄)의 주의 글은 「내부 현황용 — 대외 인용 금지」 그대로 · CSV 에 풀 줄이 있다', /내부 현황용 — 대외 인용 금지/.test(head) && /보고서,주의,,내부 현황용 — 대외 인용 금지/.test(csv) && /전체 풀 유동성/.test(csv) && !/공식 서비스가 아닙니다/.test(head + csv), head.slice(-80));
    await c.close();
  } else {
    const DIR = process.env.WATCH_DIR, SECRET = process.env.WATCH_SECRET, edition = require(path.join(DIR, 'lib/edition')), now = Math.floor(Date.now() / 1000), tok = (pl, days) => edition.sign({ p: pl, x: now + days * 86400 }, SECRET);
    await post('__test/mode', { contact: '', refund: '', early: null });
    const TEASE = edition.meta('free', {}).tease;
    // ── 무료 화면
    { const { c, p } = await open(null);
      const f = await p.evaluate(() => { const vis = (x) => !!x && !x.hidden && getComputedStyle(x).display !== 'none', ft = document.querySelector('[data-ed-foot]'); return { shown: vis(ft), tag: ft.tagName, h: ft.querySelector('h2').textContent, li: Array.from(ft.querySelectorAll('li')).map((x) => x.textContent), who: ft.querySelector('[data-ed-who]').textContent, last: document.body.lastElementChild === ft || ft.compareDocumentPosition(document.querySelector('main')) === 2, rule: document.querySelector('[data-ed-rule]').textContent }; });
      t('면책 묶음: 화면 맨 아래 · 제목 「면책」 · 다섯 줄 · 운영 주체 줄', f.shown && f.tag === 'FOOTER' && f.h === '면책' && f.li.length === 5 && f.who === 'WLBN 워치 · 운영 점검 운영자' && f.last, [f.h, f.li.length, f.who]);
      t('면책 ①②: 공식 서비스가 아니고 운영자는 발행 · 판매 · 보상 지급의 당사자가 아니다 · 웰비안이 공개한 자료와 공개 원장을 기초로 한 자료이고 공개되지 않은 정보는 쓰지 않는다', /공식 서비스가 아닙니다/.test(f.li[0]) && /발행 · 판매 · 보상 지급의 당사자가 아닙니다/.test(f.li[0]) && /웰비안이 공개한 자료\(wellbian\.io · wellbians\.io/.test(f.li[1]) && /XRP Ledger 공개 원장/.test(f.li[1]) && /기초로 정리한 자료입니다/.test(f.li[1]) && /공개되지 않은 정보는 쓰지 않습니다/.test(f.li[1]), f.li.slice(0, 2));
      t('면책 ③④⑤: 수익 · 보상을 보장하지 않고 투자를 권유하지 않는다 · 가격 전망 없음 · 틀리거나 늦을 수 있다 · 자문이 아니며 판단의 책임은 본인', /수익이나 보상을 보장하지 않으며, 투자를 권유하지 않습니다/.test(f.li[2]) && /매매를 권하거나 가격을 전망하지 않습니다/.test(f.li[2]) && /보상의 지급량과 가치는 보장되지 않습니다/.test(f.li[2]) && /틀리거나 늦을 수 있습니다/.test(f.li[3]) && /정확성과 완전성을 보증하지 않습니다/.test(f.li[3]) && /투자 · 세무 · 법률 자문이 아닙니다/.test(f.li[4]) && /이용자 본인에게 있습니다/.test(f.li[4]), f.li.slice(2));
      t('요금제 창의 고지에도 당사자 아님 · 수익 보장/투자 권유 아님 · 구독료는 투자금이 아님이 있다', /공식 서비스가 아닙니다/.test(f.rule) && /당사자가 아닙니다/.test(f.rule) && /수익을 보장하거나 투자 · 매매를 권하지 않고/.test(f.rule) && /투자금이 아닙니다/.test(f.rule), f.rule.slice(0, 60));
      const ord = await visOrder(p), all = await secOrder(p);
      const pos = await p.evaluate(() => { const r = document.getElementById('sum').getBoundingClientRect(); return { sumTop: Math.round(r.top + window.scrollY), vh: window.innerHeight, nav1: Array.from(document.querySelectorAll('.nav-g')[0].querySelectorAll('a')).filter((a) => !a.hidden).map((a) => a.getAttribute('href') + (a.classList.contains('locked') ? '*' : '')).join(' '), nav4: Array.from(document.querySelectorAll('.nav-g')[3].querySelectorAll('a')).filter((a) => !a.hidden).map((a) => a.getAttribute('href') + (a.classList.contains('locked') ? '*' : '')).join(' '), go: Array.from(document.querySelectorAll('.nav-c')).map((x) => x.getAttribute('data-go')).join() }; });
      t('무료 화면의 구역 순서: 같은 장 안에서 열린 구역이 먼저(한눈에 → 잠긴 다섯), 잠긴 구역끼리는 원래 순서 · 참고 장은 위치 · 네트워크 · 읽는 법 다음에 설계 대조', ord.join(' ') === 'sum board* today* market* web* social* flow* daily* pool* accounts* impact* deep* wallets* wtable* where facts notes plan*', ord.join(' '));
      t('첫 화면 안에서 열린 구역(한눈에)이 시작한다(전에는 1,030px 아래였다) · 메뉴도 같은 순서 · 장 단추는 그 장의 첫 구역으로', pos.sumTop < pos.vh * 0.6 && pos.nav1 === '#sum #board* #today* #market* #web* #social*' && pos.nav4 === '#where #facts #notes #plan*' && pos.go === '#sum,#flow,#accounts,#where', pos);
      t('숨은 구역(자금 추적 · 이전 풀 기간)까지 넣어도 구역은 스무 개 그대로다(빠지거나 겹치지 않는다)', all.length === 20 && all.slice().sort().join() === ORDER0.slice().sort().join(), all.length);
      const cards = await p.evaluate(() => { return Array.from(document.querySelectorAll('main .sec.lock')).map((s) => { const c2 = s.querySelector('.lock-card'); return { id: s.id, b: c2.querySelector('b').textContent, what: c2.querySelector('.lock-what').textContent, pr: c2.querySelector('.lock-pr').textContent, btn: !!c2.querySelector('button') }; }); });
      t('잠금 카드 열넷: 제목 · 무엇이 들었나 한 줄 · 값 · 「요금제 보기」 — 한 줄 소개는 서버가 정한 글 그대로', cards.length === 14 && cards.every((x) => x.what === TEASE[x.id] && x.what.length >= 12 && /^이 구역은 (라이트|스탠더드|프로)부터 볼 수 있습니다$/.test(x.b) && /^월 \$\d+\.\d\d/.test(x.pr) && x.btn), cards.filter((x) => x.what !== TEASE[x.id]).map((x) => x.id));
      const st = await p.evaluate(() => { const e = document.querySelector('[data-status]'); return { hidden: e.hidden || getComputedStyle(e).display === 'none', text: e.textContent }; });
      t('손님 화면에 운영자용 글(「자료 상태: 저장소 …」)이 보이지 않는다', st.hidden === true && !/저장소/.test(await p.evaluate(() => document.querySelector('main').innerText)), st);
      // 요금제 창: 안내 넷 + 얼리버드 정책 셋
      await p.evaluate(() => document.querySelector('[data-ed-open]').click()); await p.waitForTimeout(400);
      const d1 = await p.evaluate(() => ({ terms: Array.from(document.querySelectorAll('[data-ed-terms] li')).map((x) => x.textContent), open: document.querySelector('[data-ed-termsbox]').open, pol: Array.from(document.querySelectorAll('[data-ed-policy] li')).map((x) => x.textContent), copy: document.querySelector('[data-ed-copykey]').hidden, note: document.querySelector('[data-ed-keynote]').hidden }));
      t('결제 · 이용 안내(늘 보임 · 펴 둠) 네 줄: 24시간 안 입금 · 기간은 입금한 때부터(1개월 31일 · 1년 366일)이고 이어 붙지 않음 · 자동 결제 없음 · 이용권은 이 브라우저에만', d1.open && d1.terms.length === 4 && /24시간 안에 보낸 입금만/.test(d1.terms[0]) && /금액이 모자라거나 태그가 다르면/.test(d1.terms[0]) && /1개월 = 31일 · 1년 = 366일\)은 입금한 때부터/.test(d1.terms[1]) && /남은 기간에 이어 붙지 않으니/.test(d1.terms[1]) && /차액 정산은 없습니다/.test(d1.terms[1]) && /자동으로 다시 결제되지 않습니다/.test(d1.terms[2]) && /이 브라우저에만 저장됩니다/.test(d1.terms[3]), d1.terms.map((x) => x.slice(0, 22)));
      t('얼리버드 정책은 얼리버드 이야기 세 줄만(기한 · 결제한 기간은 그 값 · 끝나면 정가) · 이용권이 없을 때는 복사 단추와 안내가 숨는다', d1.pol.length === 3 && /얼리버드 값을 적용합니다/.test(d1.pol[0]) && /그 값 그대로 끝까지/.test(d1.pol[1]) && /라이트 \$3\.99 · 스탠더드 \$5\.99 · 프로 \$9\.99/.test(d1.pol[2]) && d1.copy && d1.note, [d1.pol.length, d1.copy, d1.note]);
      // 무료 CSV · 인쇄 보기
      await p.evaluate(() => document.querySelector('[data-ed-close]').click());
      const csv = await csvOf(p);
      t('무료 보고서 CSV: 끝 줄이 상품판 면책(「내부 현황용」이 아니다) · 잠긴 구역의 줄(판정 모음 · 풀 유동성 · 풀별 잔액)이 없다 · 무료 구역의 값(받은 양 · 가격)은 있다', /보고서,주의,,"?WLBN 워치 — 웰비안 · 케이웨더의 공식 서비스가 아닙니다/.test(csv) && /수익 보장이나 투자 · 매매 권유가 아닙니다/.test(csv) && !/내부 현황용|대외 인용 금지/.test(csv) && !/긍정 · 부정 한눈에|전체 풀 유동성|RLUSD 풀,|XRP 풀,|풀에 넣은 지갑/.test(csv) && /일반 사용자 지갑,받은 양,/.test(csv) && /풀 · 가격,가격,/.test(csv), csv.slice(-150));
      await p.evaluate(() => { document.querySelector('[data-rpt] > summary').click(); document.querySelector('[data-rpt-print="all"]').click(); }); await p.waitForTimeout(900);
      const rp = await p.evaluate(() => { const vis = (x) => !!x && !x.hidden && getComputedStyle(x).display !== 'none'; return { rpt: document.documentElement.classList.contains('rpt'), head: document.querySelector('#rpt-head').innerText, locked: Array.from(document.querySelectorAll('main .sec.lock')).filter(vis).length, open: Array.from(document.querySelectorAll('main .sec:not(.lock)')).filter(vis).map((s) => s.id).join(), foot: vis(document.querySelector('[data-ed-foot]')), printed: window.__printed || 0 }; });
      await p.evaluate(() => window.dispatchEvent(new Event('afterprint'))); await p.waitForTimeout(400);
      t('무료 인쇄 보고서: 머리의 주의 글이 상품판 면책 · 잠긴 구역은 담지 않는다(열린 넷만) · 면책 묶음이 같이 인쇄된다', rp.rpt && rp.printed === 1 && /공식 서비스가 아닙니다/.test(rp.head) && /수익 보장이나 투자 · 매매 권유가 아닙니다/.test(rp.head) && !/내부 현황용/.test(rp.head) && rp.locked === 0 && rp.open === 'sum,where,facts,notes' && rp.foot, rp);
      await p.evaluate(() => document.querySelector('[data-copy]') && document.querySelector('[data-copy]').click()); await p.waitForTimeout(300);
      const clip = await p.evaluate(() => window.__clip);
      t('요약 복사 글의 고지: 공개한 자료를 기초로 · 수익 보장이나 투자 · 매매 권유가 아님', typeof clip === 'string' && /웰비안이 공개한 자료와 공개 원장을 기초로 정리한 자료이며, 수익 보장이나 투자 · 매매 권유가 아닙니다/.test(clip), clip ? clip.slice(-120) : clip);
      await c.close(); }
    // ── 프로: 원래 순서 · 이용권 복사 · 요금제가 바뀌면 순서가 다시 맞는다
    { const key = tok('pro', 31), { c, p } = await open(key);
      t('프로 화면: 잠긴 구역이 없으니 구역 순서와 장 단추가 원래 그대로다', JSON.stringify(await secOrder(p)) === JSON.stringify(ORDER0) && (await p.evaluate(() => Array.from(document.querySelectorAll('.nav-c')).map((x) => x.getAttribute('data-go')).join())) === '#board,#flow,#accounts,#where', (await visOrder(p)).join(' '));
      await p.evaluate(() => document.querySelector('[data-ed-open]').click()); await p.waitForTimeout(400);
      const k1 = await p.evaluate(() => ({ copy: !document.querySelector('[data-ed-copykey]').hidden, note: !document.querySelector('[data-ed-keynote]').hidden, noteText: document.querySelector('[data-ed-keynote]').textContent }));
      await p.evaluate(() => document.querySelector('[data-ed-copykey]').click()); await p.waitForTimeout(300);
      const k2 = await p.evaluate(() => ({ clip: window.__clip, msg: document.querySelector('[data-ed-msg]').textContent }));
      t('이용권이 있으면 「이용권 복사」와 간직하라는 안내가 보이고, 누르면 이용권 글이 그대로 복사된다', k1.copy && k1.note && /이 브라우저에만 저장됩니다/.test(k1.noteText) && k2.clip === key && /이용권을 복사했습니다/.test(k2.msg), [k1, k2.msg]);
      await p.evaluate(() => document.querySelector('[data-ed-clear]').click()); await p.waitForTimeout(1500);
      const o2 = await visOrder(p);
      t('이용권을 지워 무료가 되면 그 자리에서 순서가 다시 맞는다(한눈에 먼저)', o2[0] === 'sum' && o2[1] === 'board*', o2.slice(0, 4).join(' '));
      await p.evaluate((k) => { document.querySelector('[data-ed-key]').value = k; document.querySelector('[data-ed-apply]').click(); }, tok('lite', 31)); await p.waitForTimeout(1500);
      const o3 = await visOrder(p);
      t('라이트 이용권을 넣으면: 모아보기 · 현황 · 한눈에가 먼저, 잠긴 시장 · 웹 언급 · 소셜이 뒤 · 참고 장은 설계 대조가 맨 앞으로 돌아온다', o3.slice(0, 6).join(' ') === 'board today sum market* web* social*' && o3.slice(-4).join(' ') === 'plan where facts notes', o3.join(' '));
      await c.close(); }
    // ── 문의처 · 환불 · 얼리버드가 꺼졌을 때
    { await post('__test/mode', { contact: 'help@example.com', refund: '결제한 날부터 7일 안에, 유료 구역을 열어 보지 않았으면 전액 환불합니다.', early: 'off' });
      const { c, p } = await open(null);
      await p.evaluate(() => document.querySelector('[data-ed-open]').click()); await p.waitForTimeout(400);
      const d2 = await p.evaluate(() => { const li = Array.from(document.querySelectorAll('[data-ed-terms] li')), a = li.length ? li[li.length - 1].querySelector('a') : null; return { terms: li.map((x) => x.textContent), href: a ? a.getAttribute('href') : '', early: document.querySelector('[data-ed-early]').hidden, box: !document.querySelector('[data-ed-termsbox]').hidden && getComputedStyle(document.querySelector('[data-ed-termsbox]')).display !== 'none', who: document.querySelector('[data-ed-who]').textContent }; });
      t('얼리버드가 꺼져도 결제 · 이용 안내는 그대로 보인다(전에는 얼리버드 띠와 같이 사라졌다)', d2.early === true && d2.box && d2.terms.length === 6 && /24시간 안에 보낸 입금만/.test(d2.terms[0]) && /자동으로 다시 결제되지 않습니다/.test(d2.terms[2]), [d2.early, d2.terms.length]);
      t('운영자가 적은 환불 규정과 문의처가 안내에 나오고(메일은 메일 링크) 맨 아래 운영 주체 줄에도 문의처가 붙는다', d2.terms[4] === '환불: 결제한 날부터 7일 안에, 유료 구역을 열어 보지 않았으면 전액 환불합니다.' && d2.terms[5] === '문의: help@example.com' && d2.href === 'mailto:help@example.com' && d2.who === 'WLBN 워치 · 운영 점검 운영자 · 문의 help@example.com', [d2.terms.slice(4), d2.href, d2.who]);
      await c.close();
      await post('__test/mode', { contact: 'https://example.com/help', refund: '' });
      const q = await open(null); await q.p.evaluate(() => document.querySelector('[data-ed-open]').click()); await q.p.waitForTimeout(400);
      const d3 = await q.p.evaluate(() => { const li = Array.from(document.querySelectorAll('[data-ed-terms] li')), a = li[li.length - 1].querySelector('a'); return { n: li.length, href: a && a.getAttribute('href'), target: a && a.target, rel: a && a.rel }; });
      t('문의처가 https 주소면 새 창으로 여는 링크다(원래 화면을 건드리지 못하게 noopener) · 환불 글이 없으면 그 줄은 없다', d3.n === 5 && d3.href === 'https://example.com/help' && d3.target === '_blank' && /noopener/.test(d3.rel), d3);
      await q.c.close();
      await post('__test/mode', { contact: '', refund: '', early: null }); }
    // ── 서버가 싣는 값(글 다듬기)
    { const keep = { c: process.env.WATCH_CONTACT, r: process.env.WATCH_REFUND };
      process.env.WATCH_CONTACT = '  a@b.co\n<b>x</b>\u0007 ' + 'z'.repeat(300); process.env.WATCH_REFUND = 'line1\r\nline2';
      const m = edition.meta('free', {});
      t('운영자가 적은 글은 한 줄로 만들고 길이를 자른다(문의처 120자 · 환불 240자) · 한 줄 소개 열넷 · 결제 기간 날 수가 실린다', m.contact.length === 120 && !/[\n\r\u0007]/.test(m.contact) && /^a@b\.co <b>x<\/b> z+$/.test(m.contact) && m.refund === 'line1 line2' && Object.keys(m.tease).length === 14 && m.pay.days.month === 31 && m.pay.days.year === 366, [m.contact.slice(0, 24), m.refund]);
      if (keep.c === undefined) delete process.env.WATCH_CONTACT; else process.env.WATCH_CONTACT = keep.c; if (keep.r === undefined) delete process.env.WATCH_REFUND; else process.env.WATCH_REFUND = keep.r; }
    // ── 프로 CSV
    { const { c, p } = await open(tok('pro', 31)); const csv = await csvOf(p);
      t('프로 보고서 CSV: 풀 유동성 · 판정 모음 줄이 있고 끝 줄은 상품판 면책이다', /풀 · 가격,전체 풀 유동성,두 풀 · 양쪽,/.test(csv) && /긍정 · 부정 한눈에,/.test(csv) && /보고서,주의,,"?WLBN 워치 — 웰비안 · 케이웨더의 공식 서비스가 아닙니다/.test(csv) && !/내부 현황용/.test(csv), csv.slice(-120));
      await c.close(); }
    // ── 정식 구독 시작 전(미리보기): 누구나 프로 기준 · 요금제와 값은 보이고 결제는 받지 않는다
    { const getJ = (url, key) => new Promise((res, rej) => { http.get(BASE + url, { headers: key ? { authorization: 'Bearer ' + key } : {} }, (x) => { let b2 = ''; x.setEncoding('utf8'); x.on('data', (c) => { b2 += c; }); x.on('end', () => { try { res(JSON.parse(b2)); } catch (e) { res(null); } }); }).on('error', rej); });
      await post('__test/mode', { paid_from: null });
      const d = await getJ('api/data'), dk = await getJ('api/data', 'not-a-token'), txt = JSON.stringify(d);
      t('미리보기 자료: 이용권 없이도 프로 기준(잠긴 구역 0) · 상태는 open · 읽지 못하는 이용권을 붙여도 같다 · 결제는 꺼져 있다', d.edition.plan === 'pro' && d.edition.key_state === 'open' && d.edition.open.on === true && d.edition.open.from === null && d.edition.locked.length === 0 && !!d.deep && !!d.social && !!d.web && d.ranges.all.wallets.length > 50 && dk.edition.plan === 'pro' && dk.edition.key_state === 'open' && d.edition.pay.on === false, [d.edition.plan, d.edition.key_state, d.edition.locked.length, d.edition.pay.on]);
      t('미리보기에서도 상품판에 내지 않는 것은 내지 않는다: 자금 추적 자료 없음 · 전체 주소 없음 · 숨기는 구역(자금 추적 · 이전 풀 기간) 그대로', !('trace' in d) && !/"addr"/.test(txt) && !/r[1-9A-HJ-NP-Za-km-z]{24,34}/.test(txt.replace(/"url":"[^"]*"/g, '')) && d.edition.hidden.join() === 'trace,before', d.edition.hidden);
      const po = JSON.parse(await post('api/pay', { action: 'order', plan: 'std', term: 'month' }) || '{}');
      t('미리보기에서는 주문을 만들 수 없다(결제를 아직 받지 않는다)', po.ok === false && po.error === 'off', po);
      const { c, p } = await open(null);
      const v = await p.evaluate(() => { const vis = (x) => !!x && !x.hidden && getComputedStyle(x).display !== 'none'; return { chip: document.querySelector('[data-ed-plan]').textContent, now: document.querySelector('[data-ed-now]').textContent, btn: document.querySelector('[data-ed-open]').textContent, locks: document.querySelectorAll('main .sec.lock, .lock-card, .nav a.locked').length, foot: vis(document.querySelector('[data-ed-foot]')), present: Array.from(document.querySelectorAll('[data-present]')).some(vis), trace: vis(document.getElementById('trace')), go: Array.from(document.querySelectorAll('.nav-c')).map((x) => x.getAttribute('data-go')).join(), more: document.querySelectorAll('#insights li.more').length }; });
      t('미리보기 화면: 「프로 미리보기」 칩 · 시작 전이라 모두 열어 둔다는 안내 · 잠금 표시가 하나도 없다 · 단추는 「요금제 보기」 · 면책은 그대로', v.chip === '프로 미리보기' && /정식 구독을 시작하기 전이라 지금은 모든 구역을 프로 기준으로 열어 둡니다/.test(v.now) && /공개 원장에서 읽어 정리합니다/.test(v.now) && v.locks === 0 && v.btn === '요금제 보기' && v.foot && v.more === 0, v);
      t('미리보기 화면: 구역 순서는 원래 그대로이고 발표 모드 · 자금 추적 구역은 여전히 없다', JSON.stringify(await secOrder(p)) === JSON.stringify(ORDER0) && v.go === '#board,#flow,#accounts,#where' && !v.present && !v.trace, (await visOrder(p)).join(' '));
      await p.evaluate(() => document.querySelector('[data-ed-open]').click()); await p.waitForTimeout(400);
      const g = await p.evaluate(() => { const vis = (x) => !!x && !x.hidden && getComputedStyle(x).display !== 'none', q = (s2) => document.querySelector(s2); return { box: vis(q('[data-ed-openbox]')) ? q('[data-ed-openbox]').textContent : '', plans: document.querySelectorAll('.ed-plan').length, prices: Array.from(document.querySelectorAll('.ed-plan .pr b')).map((x) => x.textContent).join(), buys: document.querySelectorAll('[data-ep-buy]').length, key: vis(q('[data-ed-keyrow]')), label: vis(q('[data-ed-keylabel]')), terms: vis(q('[data-ed-termsbox]')), paynote: vis(q('[data-ed-paynote]')), nowTag: document.querySelectorAll('.ed-tag.now, .ed-plan.now, .ed-ct .now').length, early: vis(q('[data-ed-early]')) ? q('[data-ed-early] > span').textContent : '', cmp: document.querySelectorAll('.ed-ct tbody td.y .ic-check').length, rule: q('[data-ed-rule]').textContent }; });
      t('미리보기 요금제 창: 시작 전이라는 안내 · 요금제 셋과 값 · 비교표는 그대로 보이고, 결제 단추 · 이용권 칸 · 결제 안내는 없다 · 「지금 이용 중」 표시가 없다', /정식 구독을 시작하기 전입니다/.test(g.box) && /결제는 아직 받지 않습니다/.test(g.box) && /시작하는 날은 정해지면 이 자리에 알립니다/.test(g.box) && g.plans === 3 && g.prices === '$1.99,$3.99,$6.99' && g.cmp === 30 && g.buys === 0 && !g.key && !g.label && !g.terms && !g.paynote && g.nowTag === 0 && /공식 서비스가 아닙니다/.test(g.rule), g);
      t('미리보기의 얼리버드 띠는 「정식 구독을 시작하면」 적용된다고 적는다', /^정식 구독을 시작하면 12월 31일까지 만든 주문에 적용/.test(g.early), g.early);
      await c.close();
      await post('__test/mode', { paid_from: '2099-01-01' });
      const q2 = await open(null); const v2 = await q2.p.evaluate(() => ({ now: document.querySelector('[data-ed-now]').textContent, chip: document.querySelector('[data-ed-plan]').textContent })); await q2.p.evaluate(() => document.querySelector('[data-ed-open]').click()); await q2.p.waitForTimeout(300);
      const b2 = await q2.p.evaluate(() => document.querySelector('[data-ed-openbox]').textContent); await q2.c.close();
      t('시작하는 날을 정하면(아직 그 전) 미리보기 안내에 그 날이 나온다', v2.chip === '프로 미리보기' && /1월 1일부터는 요금제에 따라 열립니다/.test(v2.now) && /1월 1일부터 아래 요금제대로 열립니다/.test(b2), [v2.now.slice(-30), b2.slice(-30)]);
      await post('__test/mode', { paid_from: '2020-01-01' });
      const d3 = await getJ('api/data');
      t('시작하는 날이 지나면 요금제대로 잠긴다(무료 · 잠긴 구역 14 · 결제 켜짐)', d3.edition.plan === 'free' && d3.edition.key_state === 'none' && d3.edition.open.on === false && d3.edition.locked.length === 14 && d3.edition.pay.on === true && !d3.deep && !d3.social, [d3.edition.plan, d3.edition.locked.length, d3.edition.pay.on]);
      await post('__test/mode', { paid_from: 'on' }); }
    // ── 휴대폰
    { const { c, p } = await open(null, { width: 390, height: 844 }, { hasTouch: true, isMobile: true });
      const m = await p.evaluate(() => { const r = document.getElementById('sum').getBoundingClientRect(), ft = document.querySelector('[data-ed-foot]'); return { sumTop: Math.round(r.top + window.scrollY), over: document.documentElement.scrollWidth - window.innerWidth, footW: Math.round(ft.getBoundingClientRect().width), card: (() => { const c2 = document.querySelector('.lock-card'), cr = c2.getBoundingClientRect(); return [Math.round(cr.width), c2.scrollWidth - c2.clientWidth]; })() }; });
      t('휴대폰(390px): 열린 구역(한눈에)이 첫 화면에서 시작한다(전에는 1,295px 아래) · 옆으로 넘치지 않는다 · 잠금 카드가 화면 폭 안', m.sumTop < 844 && m.over <= 0 && m.card[0] <= 390 && m.card[1] <= 1, m);
      await c.close(); }
  }
  t('스크립트 오류 없음', errs.length === 0, errs.slice(0, 3));
  await b.close();
  console.log('\n' + (fail ? 'FAILED' : 'ALL PASS') + ' — ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
