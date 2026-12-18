// wlbn-status 37차 — 상품판의 RLUSD 결제: 주문 서명 · 원장에서 입금 찾기(가짜 원장) · 핸들러 · 화면(데모 결제 · 실제 입금 확인 · 이어서 하기)
//   node with_watch.js "node pay_test.js [캡처 폴더]"
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const DIR = process.env.WATCH_DIR, SECRET = process.env.WATCH_SECRET, BASE = 'http://localhost:4210/', SHOT = process.argv[2] || '';
const edition = require(path.join(DIR, 'lib/edition')), pay = require(path.join(DIR, 'lib/pay')), handler = require(path.join(DIR, 'api/pay')), { C } = require(path.join(DIR, 'lib/core'));
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 360) : '')); };
const now = Math.floor(Date.now() / 1000), RE = 946684800;
const TO = 'rrrrrrrrrrrrrrrrrrrrBZbvji';      // 점검에만 쓰는 받는 주소(아무도 열쇠를 갖지 않은 주소 — 화면 캡처 · 영상에는 쓰지 않는다)
const PAYER = C.SWEEP, ADDR = /r[1-9A-HJ-NP-Za-km-z]{24,34}/;
const mk = (o) => { const amt = { currency: o.cur || C.RL, issuer: o.iss || C.RL_ISSUER, value: String(o.value) }; return { validated: o.validated !== false, tx: Object.assign({ TransactionType: o.type || 'Payment', Account: o.from || PAYER, Destination: o.to || TO, Amount: o.amount || amt, date: (o.at || now) - RE, hash: o.hash || 'A1B2C3D4E5F60718293A4B5C6D7E8F90' }, o.tag === undefined ? {} : { DestinationTag: o.tag }), meta: { TransactionResult: o.result || 'tesSUCCESS', delivered_amount: o.delivered === undefined ? amt : o.delivered } }; };
const post = (url, body) => new Promise((res, rej) => { const d = JSON.stringify(body), r = http.request(BASE + url, { method: 'POST', headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(d) } }, (x) => { let b = ''; x.setEncoding('utf8'); x.on('data', (c) => { b += c; }); x.on('end', () => res({ status: x.statusCode, headers: x.headers, json: (() => { try { return JSON.parse(b); } catch (e) { return null; } })() })); }); r.on('error', rej); r.end(d); });
const get = (url) => new Promise((res, rej) => { http.get(BASE + url, (x) => { let b = ''; x.setEncoding('utf8'); x.on('data', (c) => { b += c; }); x.on('end', () => res({ status: x.statusCode, text: b })); }).on('error', rej); });
const call = async (req) => { const res = { h: {}, code: 0, body: null, setHeader(k, v) { this.h[k.toLowerCase()] = v; }, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } }; await handler(Object.assign({ method: 'POST', headers: {}, query: {} }, req), res); return res; };
(async () => {
  // ── 값 · 주소 · 주문(이 프로세스 안에서 묶음의 코드를 직접 부른다)
  process.env.WATCH_PAY_ADDRESS = TO; process.env.WATCH_PAY_DEMO = '0'; delete process.env.WATCH_KRW_PER_RLUSD;
  t('값(달러 = RLUSD · 얼리버드 중): 라이트 1.99 / 19.90 · 스탠더드 3.99 / 39.90 · 프로 6.99 / 69.90 — 정가 3.99 · 5.99 · 9.99', JSON.stringify(['lite', 'std', 'pro'].map((k) => { const m = edition.price(k, 'month', now), y = edition.price(k, 'year', now); return [m.cents, y.cents, m.list, y.list, m.early]; })) === JSON.stringify([[199, 1990, 399, 3990, true], [399, 3990, 599, 5990, true], [699, 6990, 999, 9990, true]]), ['lite', 'std', 'pro'].map((k) => edition.price(k, 'month', now).cents));
  t('받는 주소 검사: 실제 주소는 통과 · 한 글자 틀린 주소 · 짧은 글 · 빈 값은 걸러 낸다', [C.OPS, C.RL_ISSUER, TO].every(edition.validAddress) && !edition.validAddress(C.OPS.slice(0, 12) + (C.OPS[12] === 'x' ? 'y' : 'x') + C.OPS.slice(13)) && !edition.validAddress('rabc') && !edition.validAddress(''));
  const o1 = pay.order('std', 'month', now);
  t('주문: 스탠더드 1개월 3.99 RLUSD(얼리버드 · 정가 5.99) · 아홉 자리 태그 · 받는 주소 · RLUSD 발행 계정 · 24시간 안에 보낸 입금만', o1.amount === '3.99' && o1.list === '5.99' && o1.early === true && o1.currency === 'RLUSD' && /^\d{9}$/.test(String(o1.tag)) && o1.to === TO && o1.issuer === C.RL_ISSUER && o1.pay_by === now + 86400 && o1.live && !o1.demo && o1.days === 31, [o1.amount, o1.list, o1.tag, o1.days]);
  t('없는 요금제 · 무료 · 없는 기간은 주문이 나오지 않는다', pay.order('gold', 'month') === null && pay.order('free', 'month') === null && pay.order('std', 'week') === null);
  const r1 = pay.readOrder(o1.order, now), i1 = o1.order.lastIndexOf('.');
  const forged = Buffer.from(JSON.stringify({ o: 1, p: 'pro', t: 'year', a: 1, g: 123456789, i: now })).toString('base64url') + o1.order.slice(i1);
  t('주문 글: 서명이 맞으면 읽힌다 · 내용을 바꾸면 읽히지 않는다 · 41일 지난 주문은 「오래됨」', r1.state === 'ok' && r1.o.g === o1.tag && r1.o.a === 399 && r1.o.e === 1 && pay.readOrder(forged, now).state === 'bad' && pay.readOrder(o1.order, now + 41 * 86400).state === 'old' && pay.readOrder('', now).state === 'bad', [r1.state, pay.readOrder(forged, now).state]);
  const tok = edition.sign({ p: 'pro', x: now + 86400 }, SECRET);
  t('주문 글을 이용권으로 내밀 수 없고 이용권을 주문으로 내밀 수 없다(열쇠가 갈라져 있다)', edition.verify(o1.order, SECRET).plan === 'free' && pay.readOrder(tok, now).state === 'bad' && pay.readOrder(edition.sign({ o: 1, p: 'pro', t: 'year', a: 1, g: 123456789, i: now }, SECRET), now).state === 'bad');
  // ── 원장의 거래 읽기
  const good = mk({ value: '3.5', tag: o1.tag });
  t('거래 읽기: RLUSD 입금이면 보낸 곳 · 받는 곳 · 태그 · 시각 · 센트', JSON.stringify(pay.parse(good)) === JSON.stringify({ hash: 'A1B2C3D4E5F60718293A4B5C6D7E8F90', from: PAYER, to: TO, tag: o1.tag, at: now, cents: 350 }), pay.parse(good));
  const nots = { 'XRP 입금': mk({ value: '1', tag: o1.tag, amount: '3500000', delivered: '3500000' }), '같은 이름 · 다른 발행자': mk({ value: '3.5', tag: o1.tag, iss: C.ISSUER }), '다른 토큰': mk({ value: '3.5', tag: o1.tag, cur: C.WL, iss: C.ISSUER }), '실패한 거래': mk({ value: '3.5', tag: o1.tag, result: 'tecPATH_DRY' }), '확정 전 거래': mk({ value: '3.5', tag: o1.tag, validated: false }), '결제가 아닌 거래': mk({ value: '3.5', tag: o1.tag, type: 'OfferCreate' }), '받은 양을 알 수 없음': mk({ value: '3.5', tag: o1.tag, delivered: 'unavailable' }) };
  t('거래 읽기: RLUSD 입금이 아닌 일곱 가지는 모두 버린다', Object.keys(nots).every((k) => pay.parse(nots[k]) === null), Object.keys(nots).filter((k) => pay.parse(nots[k]) !== null));
  const partial = mk({ value: '3.5', tag: o1.tag, delivered: { currency: C.RL, issuer: C.RL_ISSUER, value: '0.01' } });
  t('부분 결제: 적어 낸 금액(3.5)이 아니라 실제로 들어온 양(0.01)으로 읽는다', pay.parse(partial).cents === 1, pay.parse(partial).cents);
  const rpcOf = (pages) => { let n = 0; const f = async (m, p) => { f.calls++; const pg = pages[n++] || { transactions: [] }; return Object.assign({ status: 'success' }, pg); }; f.calls = 0; return f; };
  const q = { to: TO, tag: o1.tag, cents: 350, since: now - 600 };
  const find = (txs) => pay.findPayment(rpcOf([{ transactions: txs }]), q);
  t('입금 찾기: 태그 · 금액이 맞으면 찾는다(더 보내도 된다)', (await find([good])).cents === 350 && (await find([mk({ value: '4', tag: o1.tag })])).cents === 400);
  const miss = { '태그가 다름': [mk({ value: '3.5', tag: o1.tag + 1 })], '태그 없음': [mk({ value: '3.5' })], '1센트 모자람': [mk({ value: '3.49', tag: o1.tag })], '부분 결제': [partial], '주문보다 오래된 거래': [mk({ value: '3.5', tag: o1.tag, at: now - 3600 })], '다른 주소로 간 것': [mk({ value: '3.5', tag: o1.tag, to: C.OPS })], '받는 주소가 보낸 것': [mk({ value: '3.5', tag: o1.tag, from: TO, to: C.OPS })], '빈 기록': [] };
  const missed = {}; for (const k of Object.keys(miss)) missed[k] = await find(miss[k]);
  t('입금 찾기: 여덟 가지 어긋난 경우는 찾지 못한다', Object.keys(missed).every((k) => missed[k] === null), Object.keys(missed).filter((k) => missed[k] !== null));
  const two = await find([mk({ value: '3.5', tag: o1.tag, at: now + 300, hash: 'LATER' }), mk({ value: '3.5', tag: o1.tag, at: now + 60, hash: 'FIRST' })]);
  t('입금이 둘이면 이른 것을 쓴다(이용권이 늘 같게)', two.hash === 'FIRST', two.hash);
  const rp = rpcOf([{ transactions: [mk({ value: '9', tag: 111111111 })], marker: { a: 1 } }, { transactions: [good, mk({ value: '1', tag: 5, at: now - 9000 })], marker: { a: 2 } }, { transactions: [mk({ value: '3.5', tag: o1.tag, at: now - 99999, hash: 'OLD' })] }]);
  const paged = await pay.findPayment(rp, q);
  t('기록이 여러 쪽이면 이어서 훑고, 주문보다 오래된 거래가 나오면 멈춘다', paged && paged.hash === good.tx.hash && rp.calls === 2, [paged && paged.hash, rp.calls]);
  // ── 확인 → 이용권
  let LEDGER = []; pay._setLedger(async () => ({ status: 'success', transactions: LEDGER }));
  const c0 = await pay.check(o1.order, now);
  t('확인: 입금이 없으면 paid false', c0.ok && c0.paid === false && c0.live === true && !c0.token, c0);
  LEDGER = [mk({ value: '3.99', tag: o1.tag, at: now + 120 })];
  const c1 = await pay.check(o1.order, now + 200), c2 = await pay.check(o1.order, now + 5000), v1 = edition.verify(c1.token, SECRET, now + 200);
  t('확인: 입금이 있으면 그 요금제의 이용권 · 끝나는 때 = 입금 시각 + 31일', c1.paid && v1.plan === 'std' && v1.state === 'ok' && v1.exp === now + 120 + 31 * 86400 && c1.got === '3.99' && c1.tx === good.tx.hash, [v1.plan, v1.exp - now]);
  t('몇 번을 물어도 같은 이용권이 나온다(서버가 기억하지 않아도 된다)', c1.token === c2.token);
  LEDGER = [mk({ value: '3.98', tag: o1.tag, at: now + 120 })]; const cLow = await pay.check(o1.order, now + 200);
  LEDGER = [mk({ value: '3.99', tag: o1.tag, at: now + 25 * 3600 })]; const cLate = await pay.check(o1.order, now + 26 * 3600);
  LEDGER = [mk({ value: '3.99', tag: o1.tag, at: now + 23 * 3600 })]; const cIn = await pay.check(o1.order, now + 26 * 3600);
  t('1센트 모자란 입금 · 주문 뒤 24시간이 지나 보낸 입금은 인정하지 않는다 · 23시간째 보낸 입금은 나중에 물어도 찾는다', cLow.paid === false && cLate.paid === false && cIn.paid === true && edition.verify(cIn.token, SECRET, now).exp === now + 23 * 3600 + 31 * 86400, [cLow.paid, cLate.paid, cIn.paid]);
  const oy = pay.order('pro', 'year', now); LEDGER = [mk({ value: '69.90', tag: oy.tag, at: now + 30 })];
  const cy = await pay.check(oy.order, now + 60), vy = edition.verify(cy.token, SECRET, now + 60);
  t('연 결제: 프로 69.90 RLUSD(얼리버드 · 정가 99.90) · 끝나는 때 = 입금 시각 + 366일', oy.amount === '69.90' && oy.list === '99.90' && cy.paid && vy.plan === 'pro' && vy.exp === now + 30 + 366 * 86400, [oy.amount, vy.plan]);
  t('남의 주문으로는 받지 못한다: 스탠더드 주문은 프로 입금(다른 태그)을 찾지 못한다', (await pay.check(o1.order, now + 60)).paid === false);
  t('데모 결제: 꺼져 있으면 거절', pay.demoPay(o1.order, now).ok === false && pay.demoPay(o1.order, now).error === 'off');
  process.env.WATCH_PAY_DEMO = '1'; const d1 = pay.demoPay(o1.order, now), vd = edition.verify(d1.token, SECRET, now);
  t('데모 결제: 켜면 30분짜리 이용권(데모 표시)', d1.ok && d1.paid && d1.demo && vd.plan === 'std' && vd.note === 'demo' && vd.exp === now + 1800 && edition.meta('std', vd).demo_key === true && edition.verify(d1.token, SECRET, now + 1801).state === 'expired', [vd.plan, vd.exp - now, vd.note]);
  t('실제 입금으로 받은 이용권은 데모 표시가 없다', edition.meta('std', v1).demo_key === false && v1.note === 'rlusd');
  // ── 핸들러
  const h405 = await call({ method: 'GET' }), h400 = await call({ body: 'not json' }), hPlan = await call({ body: { action: 'order', plan: 'gold', term: 'month' } }), hAct = await call({ body: { action: 'refund' } }), hBad = await call({ body: { action: 'check', order: 'x.y' } });
  t('핸들러: GET 405 · 본문 없음 400 · 없는 요금제 400 · 모르는 동작 400 · 가짜 주문 400 · 모두 보관 금지', h405.code === 405 && h400.code === 400 && hPlan.code === 400 && hAct.code === 400 && hBad.code === 400 && hBad.body.error === 'bad' && [h405, h400, hPlan, hAct, hBad].every((r) => r.h['cache-control'] === 'no-store'), [h405.code, h400.code, hPlan.code, hAct.code, hBad.code]);
  pay._setLedger(async () => { throw new Error('secret internal detail'); });
  const hDown = await call({ body: { action: 'check', order: o1.order } });
  t('핸들러: 원장 서버가 답하지 않으면 502 · 안쪽 사정은 내지 않는다', hDown.code === 502 && JSON.stringify(hDown.body) === '{"ok":false,"error":"ledger"}', hDown.body);
  process.env.WATCH_PAY_DEMO = '0'; process.env.WATCH_PAY_ADDRESS = C.OPS.slice(0, 12) + (C.OPS[12] === 'x' ? 'y' : 'x') + C.OPS.slice(13);
  const hOff = await call({ body: { action: 'order', plan: 'std', term: 'month' } });
  t('받는 주소가 틀렸고 데모도 꺼져 있으면 결제는 없는 주소(404) · 화면에도 결제가 안 나온다', hOff.code === 404 && edition.meta('free', {}).pay.on === false, [hOff.code, edition.meta('free', {}).pay.on]);
  process.env.WATCH_PAY_ADDRESS = TO; const sv = process.env.WATCH_SECRET; delete process.env.WATCH_SECRET;
  t('서명 열쇠가 없으면 결제를 켜지 않는다', edition.payOn() === false); process.env.WATCH_SECRET = sv;
  // 얼리버드 기한: 지난 날짜 · 끔 · 꼴이 틀린 값이면 정가로 주문이 나온다(할인 표시도 없다)
  const early = {}; for (const v of ['2026-01-01', 'off', '12/31', '']) { process.env.WATCH_EARLY_UNTIL = v; const m = edition.meta('free', {}), o = pay.order('std', 'month', now); early[v || '(빈 값)'] = [m.early.on, m.plans[2].month, m.plans[2].off, o.amount, o.early, pay.readOrder(o.order, now).o.e === undefined].join('/'); }
  t('얼리버드가 끝났거나(지난 날짜) 꺼져 있으면: 정가 5.99 로 주문이 나오고 할인 표시가 없다', Object.keys(early).every((k) => early[k] === 'false/5.99/0/5.99/false/true'), early);
  process.env.WATCH_EARLY_UNTIL = '2026-12-31'; const endSec = Math.floor(Date.parse('2026-12-31T23:59:59+09:00') / 1000);
  t('얼리버드 마지막 순간(한국 시간 12월 31일 23:59:59)까지 만든 주문은 얼리버드 값 · 1초 뒤는 정가', edition.price('pro', 'month', endSec).cents === 699 && edition.price('pro', 'month', endSec + 1).cents === 999 && pay.order('pro', 'month', endSec).amount === '6.99' && pay.order('pro', 'month', endSec + 1).amount === '9.99');
  delete process.env.WATCH_EARLY_UNTIL;

  // ── 화면(4210 · 서버 설정은 /__test/mode 로 바꾼다)
  const mode = (m) => post('__test/mode', m), ledger = (m) => post('__test/ledger', m);
  await mode({ demo: 1, addr: '', rate: 0 }); await ledger({ txs: [], fails: 0 });
  const dataDemo = JSON.parse((await get('api/data')).text);
  t('자료에 실리는 결제 정보: 켜짐 · 데모 · 값 — 받는 주소는 실리지 않는다', dataDemo.edition.pay.on && dataDemo.edition.pay.demo && !dataDemo.edition.pay.live && dataDemo.edition.plans[2].month === '3.99' && dataDemo.edition.plans[2].list_month === '5.99' && !ADDR.test(JSON.stringify(dataDemo)), dataDemo.edition.pay);
  const b = await chromium.launch();
  const open = async (vp) => { const c = await b.newContext({ viewport: vp || { width: 1280, height: 900 } }); await c.addInitScript(() => { window.__clip = null; try { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (x) => { window.__clip = x; return Promise.resolve(); } } }); } catch (e) {} }); const p = await c.newPage(), errs = [], reqs = []; p.on('pageerror', (e) => errs.push('pageerror: ' + String(e.message).slice(0, 160))); p.on('console', (m) => { if (m.type() === 'error' && !/502|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); }); p.on('request', (r) => { if (/\/api\/pay/.test(r.url())) reqs.push({ url: r.url(), method: r.method(), body: r.postData() || '' }); }); await p.goto(BASE, { waitUntil: 'networkidle' }); await p.waitForTimeout(800); return { c, p, errs, reqs }; };
  const dlgOpen = async (p) => { await p.evaluate(() => document.querySelector('[data-ed-open]').click()); await p.waitForTimeout(300); };
  const view = (p) => p.evaluate(() => { const vis = (x) => !!x && !x.hidden && getComputedStyle(x).display !== 'none', q = (s) => document.querySelector(s), tx = (s) => (q(s) || {}).textContent || ''; return { chip: tx('[data-ed-plan]'), barDemo: vis(q('[data-ed-demo]')), now: tx('[data-ed-now]'), openBtn: tx('[data-ed-open]'), note: vis(q('[data-ed-paynote]')) ? tx('[data-ed-paynote]') : '', rl: Array.from(document.querySelectorAll('.ed-plan .rl')).map((x) => x.textContent), buys: Array.from(document.querySelectorAll('[data-ep-buy]')).map((x) => x.getAttribute('data-ep-buy') + '=' + x.textContent), panel: vis(q('[data-ep]')), h: tx('[data-ep-h]'), amt: tx('[data-ep-amt]'), krw: tx('[data-ep-krw]'), to: tx('[data-ep-to]'), tag: tx('[data-ep-tag]'), demoNote: vis(q('[data-ep-demo]')), demoBtn: vis(q('[data-ep-demopay]')), checkBtn: vis(q('[data-ep-check]')), copyTo: vis(q('[data-ep-copy="to"]')), st: tx('[data-ep-st]'), msg: tx('[data-ed-msg]'), locked: document.querySelectorAll('main .sec.lock').length, stored: localStorage.getItem('wlbn-watch-order'), key: localStorage.getItem('wlbn-watch-key'), dlg: q('#ed-dlg').open, over: q('#ed-dlg').scrollWidth - q('#ed-dlg').clientWidth }; });
  { // 결제 데모(받는 주소 없음)
    const { c, p, errs, reqs } = await open(); await dlgOpen(p); const v0 = await view(p);
    t('요금제 창(결제 데모): 카드마다 1개월/1년 결제 단추(값이 적혀 있다) · 안내 줄 · 요금제 줄의 「결제 데모」 표시', v0.buys.length === 6 && v0.buys[2] === 'std:month=1개월 · $3.99' && v0.buys[5] === 'pro:year=1년 · $69.90' && /RLUSD\(XRP Ledger\)로 결제합니다 · 카드 결제는 없습니다 · 1 RLUSD 를 1달러로 칩니다/.test(v0.note) && /결제 데모/.test(v0.note) && v0.barDemo && !v0.panel, [v0.buys, v0.note]);
    await p.evaluate(() => document.querySelector('[data-ep-buy="std:month"]').click()); await p.waitForFunction(() => !document.querySelector('[data-ep]').hidden, null, { timeout: 5000 }).catch(() => {}); const v1 = await view(p);
    t('결제 단계(데모): 스탠더드 1개월 · 3.99 RLUSD(얼리버드 · 정가 5.99) · 아홉 자리 태그 · 받는 주소 없음 · 「보내지 마세요」 안내 · 데모 결제 단추', v1.panel && v1.h === '스탠더드 · 1개월 — RLUSD로 결제' && v1.amt === '3.99 RLUSD' && /^얼리버드 값\(정가 5\.99 RLUSD\) · 1 RLUSD 를 1달러로 칩니다/.test(v1.krw) && /주문은 \d+월 \d+일 \d\d:\d\d까지 보낸 입금만 인정합니다/.test(v1.krw) && /^\d{9}$/.test(v1.tag) && v1.to === '데모 — 받는 주소 없음' && !v1.copyTo && v1.demoNote && v1.demoBtn && !v1.checkBtn && /원장을 확인하지 않습니다/.test(v1.st), v1);
    await p.evaluate(() => document.querySelector('[data-ep-copy="tag"]').click()); await p.waitForTimeout(150);
    t('복사 단추: 태그가 그대로 복사된다', (await p.evaluate(() => window.__clip)) === v1.tag);
    if (SHOT) { fs.mkdirSync(SHOT, { recursive: true }); await p.screenshot({ path: path.join(SHOT, 'pay-demo-step.png') }); }
    await p.evaluate(() => document.querySelector('[data-ep-demopay]').click()); await p.waitForFunction(() => document.querySelector('[data-ed-plan]').textContent === '스탠더드', null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(900); const v2 = await view(p);
    t('데모 결제를 누르면: 스탠더드로 열리고(잠긴 구역 5) 「실제 입금 없음」이라고 알린다 · 주문은 기기에서 지워진다', v2.chip === '스탠더드' && v2.locked === 5 && /데모 결제로 처리했습니다\(실제 입금 없음 · \d\d:\d\d까지 열림\)\. 스탠더드 요금제로 열렸습니다/.test(v2.msg) && !v2.panel && v2.stored === null && !!v2.key, [v2.chip, v2.locked, v2.msg]);
    t('요금제 줄: 「데모 이용권입니다 · ○○:○○까지 열립니다」', /^데모 이용권입니다 · \d\d:\d\d까지 열립니다\.$/.test(v2.now), v2.now);
    if (SHOT) await p.screenshot({ path: path.join(SHOT, 'pay-demo-done.png') });
    t('결제 요청은 모두 POST 본문으로만 간다(주소에 주문 글 · 요금제가 붙지 않는다)', reqs.length >= 2 && reqs.every((r) => r.method === 'POST' && /\/api\/pay$/.test(r.url)), reqs.map((r) => r.method + ' ' + r.url.replace(BASE, '/')));
    t('결제 데모 전 과정: 스크립트 오류 없음', errs.length === 0, errs.slice(0, 3));
    await c.close();
  }
  { // 실제 입금 확인(가짜 원장) — 받는 주소 있음 · 데모 꺼짐
    await mode({ demo: 0, addr: TO }); await ledger({ txs: [] });
    const { c, p, errs } = await open(); await dlgOpen(p); const v0 = await view(p);
    t('실제 결제 설정: 안내 줄에 데모 말이 없고 요금제 줄에 데모 표시가 없다', !!v0.note && !/데모/.test(v0.note) && !v0.barDemo, v0.note);
    await p.evaluate(() => document.querySelector('[data-ep-buy="pro:year"]').click()); await p.waitForFunction(() => !document.querySelector('[data-ep]').hidden, null, { timeout: 5000 }).catch(() => {}); const v1 = await view(p);
    t('결제 단계(실제): 프로 1년 · 69.90 RLUSD · 받는 주소 · 태그 · 「지금 확인」 · 데모 단추 없음', v1.panel && v1.h === '프로 · 1년 — RLUSD로 결제' && v1.amt === '69.90 RLUSD' && v1.to === TO && v1.copyTo && /^\d{9}$/.test(v1.tag) && v1.checkBtn && !v1.demoBtn && !v1.demoNote && /입금을 기다리는 중입니다 · 10초마다 원장을 확인합니다/.test(v1.st), v1);
    await p.evaluate(() => document.querySelector('[data-ep-check]').click()); await p.waitForTimeout(500); const v2 = await view(p);
    t('「지금 확인」: 입금이 없으면 아직 보이지 않는다고 알리고 그대로 기다린다', /아직 입금이 보이지 않습니다 · \d\d:\d\d 확인/.test(v2.st) && v2.chip === '무료' && v2.panel, v2.st);
    await ledger({ fails: 1 }); await p.evaluate(() => document.querySelector('[data-ep-check]').click()); await p.waitForTimeout(500); const v2b = await view(p);
    t('원장 서버가 답하지 않으면: 확인하지 못했다고 알리고 주문은 그대로 둔다', /원장을 확인하지 못했습니다/.test(v2b.st) && v2b.panel && !!v2b.stored, v2b.st);
    // 이어서 하기: 창을 닫고 새로 고쳐도 주문이 남아 있다
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800); const v3 = await view(p);
    t('새로 고쳐도 주문이 남고 요금제 줄 단추가 「결제 확인 이어서 하기」로 바뀐다', v3.openBtn === '결제 확인 이어서 하기' && !!v3.stored, v3.openBtn);
    await dlgOpen(p); const v4 = await view(p);
    t('다시 열면 같은 주문(같은 태그 · 금액)이 이어진다', v4.panel && v4.tag === v1.tag && v4.amt === '69.90 RLUSD', [v4.tag, v1.tag]);
    // 모자란 입금 → 못 찾음, 맞는 입금 → 화면이 스스로 알아챈다(10초마다)
    await ledger({ txs: [mk({ value: '69.89', tag: Number(v1.tag), hash: 'SHORT00000000000' })] }); await p.evaluate(() => document.querySelector('[data-ep-check]').click()); await p.waitForTimeout(500);
    t('1센트 모자란 입금은 찾지 못한다', (await view(p)).chip === '무료');
    await ledger({ add: [mk({ value: '69.90', tag: Number(v1.tag), hash: 'FEEDC0DE12345678ABCD' })] });
    const auto = await p.waitForFunction(() => document.querySelector('[data-ed-plan]').textContent === '프로', null, { timeout: 15000 }).then(() => true).catch(() => false); await p.waitForTimeout(900); const v5 = await view(p);
    t('맞는 입금이 들어오면 누르지 않아도 화면이 알아채 프로로 연다(10초마다 확인)', auto && v5.chip === '프로' && v5.locked === 0 && /RLUSD 69\.90 입금을 확인했습니다\(거래 FEEDC0DE…\)\. 프로 요금제로 열렸습니다\(\d{4}-\d\d-\d\d까지\)/.test(v5.msg) && v5.stored === null && v5.openBtn === '요금제 · 이용권', [auto, v5.chip, v5.msg]);
    t('실제 입금으로 연 요금제: 요금제 줄에 끝나는 날(366일 뒤)이 나온다', v5.now === new Date((now + 366 * 86400) * 1000).toISOString().slice(0, 10) + '까지 이용할 수 있습니다.', v5.now);
    if (SHOT) await p.screenshot({ path: path.join(SHOT, 'pay-live-done.png') });
    // 주문 지우기
    await p.evaluate(() => document.querySelector('[data-ep-buy="lite:month"]').click()); await p.waitForFunction(() => !document.querySelector('[data-ep]').hidden, null, { timeout: 5000 }).catch(() => {});
    await p.evaluate(() => document.querySelector('[data-ep-cancel]').click()); await p.waitForTimeout(200); const v6 = await view(p);
    t('「주문 지우기」: 결제 단계가 닫히고 기기에서 지워진다 · 이미 보냈으면 운영자에게 알리라고 적는다', !v6.panel && v6.stored === null && /이미 보냈다면 운영자에게 거래 해시를 알려 주세요/.test(v6.msg), v6.msg);
    t('실제 결제 전 과정: 스크립트 오류 없음', errs.length === 0, errs.slice(0, 3));
    await c.close();
  }
  { // 휴대폰 · 결제를 끈 서버
    await mode({ demo: 1, addr: TO });
    const m = await open({ width: 390, height: 844 }); await dlgOpen(m.p); await m.p.evaluate(() => document.querySelector('[data-ep-buy="std:year"]').click()); await m.p.waitForFunction(() => !document.querySelector('[data-ep]').hidden, null, { timeout: 5000 }).catch(() => {}); const vm = await view(m.p);
    const fit = await m.p.evaluate(() => { const d = document.getElementById('ed-dlg'), r = d.getBoundingClientRect(), e = document.querySelector('[data-ep]').getBoundingClientRect(); return { right: r.right, vw: window.innerWidth, ep: e.right <= r.right + 0.5 && e.left >= r.left - 0.5 }; });
    t('휴대폰(390px): 결제 단계가 창 안에 들어온다 · 주소가 줄을 바꿔 넘치지 않는다', vm.panel && vm.over <= 1 && fit.right <= fit.vw + 0.5 && fit.ep && vm.to === TO && vm.demoBtn && vm.checkBtn && m.errs.length === 0, [vm.over, fit, m.errs.slice(0, 2)]);
    if (SHOT) await m.p.screenshot({ path: path.join(SHOT, 'pay-phone.png') });
    await m.c.close();
    await mode({ demo: 0, addr: '' });
    const n = await open(); await dlgOpen(n.p); const vn = await view(n.p), off = await post('api/pay', { action: 'order', plan: 'std', term: 'month' });
    t('결제를 켜지 않은 서버: RLUSD 값 · 결제 단추 · 안내 줄이 없고 주문 주소는 404 — 이용권 붙여 넣기는 그대로', vn.rl.length === 0 && vn.buys.length === 0 && vn.note === '' && !vn.panel && off.status === 404 && vn.dlg && n.errs.length === 0, [vn.rl.length, vn.buys.length, off.status]);
    await n.c.close();
  }
  await mode({ demo: 1, addr: '' }); await ledger({ txs: [], fails: 0 });
  await b.close();
  console.log('\n' + (fail ? 'FAILED' : 'ALL PASS') + ' — ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
