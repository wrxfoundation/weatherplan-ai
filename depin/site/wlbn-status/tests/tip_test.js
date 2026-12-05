// wlbn-status 33차 — 그림 풀이(툴팁): 숫자가 상자 밖으로 넘치지 않고, 수량 · 비율 칸이 줄마다 맞는다
const { chromium } = require('playwright');
const BASE = 'http://localhost:4200/';
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 320) : '')); };
(async () => {
  const b = await chromium.launch();
  for (const [name, vp, fs] of [['넓은 화면 1280', { width: 1280, height: 900 }, 0], ['휴대폰 390', { width: 390, height: 844 }, 0], ['넓은 화면 · 글씨 30%', { width: 1280, height: 900 }, 3]]) {
    const c = await b.newContext({ viewport: vp, hasTouch: /휴대폰/.test(name) }), p = await c.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto(BASE); await p.waitForTimeout(2600);
    for (let k = 0; k < fs; k++) { await p.locator('[data-fs-up]').click(); await p.waitForTimeout(120); }
    await p.evaluate(() => { document.querySelectorAll('.sec.lay.shut .sec-h').forEach((h) => h.click()); }); await p.waitForTimeout(400);
    await p.evaluate(() => { document.querySelectorAll('.blk').forEach((x) => { const bb = x.querySelector('.blk-b'); if (bb && getComputedStyle(bb).display === 'none') x.querySelector('.blk-h').click(); }); }); await p.waitForTimeout(700);
    const charts = await p.evaluate(() => Array.from(document.querySelectorAll('.tip')).map((tp, i) => { const box = tp.parentElement; box.setAttribute('data-tipbox', i); const sec = box.closest('.sec'); return { i, sec: sec ? sec.id : '', w: Math.round(box.getBoundingClientRect().width) }; }).filter((x) => x.w > 60));
    const bad = []; let seen = 0, split = 0, deep = null;
    for (const ch of charts) {
      const loc = p.locator('[data-tipbox="' + ch.i + '"]'); await loc.scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(50);
      const bx = await loc.boundingBox(); if (!bx) continue;
      for (const fx of [0.12, 0.5, 0.97]) {
        await p.mouse.move(bx.x + bx.width * fx - 3, bx.y + bx.height * 0.5); await p.mouse.move(bx.x + bx.width * fx, bx.y + bx.height * 0.5); await p.waitForTimeout(80);
        const r = await p.evaluate((i) => { const box = document.querySelector('[data-tipbox="' + i + '"]'), tp = box.querySelector('.tip'); if (!tp || tp.hidden) return null; const q = tp.getBoundingClientRect(), W = window.innerWidth; const over = Array.from(tp.querySelectorAll('.tip-v, .tip-p, .tip-k, .tip-h')).filter((e) => { const z = e.getBoundingClientRect(); return z.right > q.right + 0.5 || z.left < q.left - 0.5; }).map((e) => e.textContent.slice(0, 24)); const rows = Array.from(tp.querySelectorAll('.tip-r')), pr = rows.filter((x) => x.querySelector('.tip-p')).map((x) => Math.round(x.querySelector('.tip-p').getBoundingClientRect().right)), vr = rows.filter((x) => x.querySelector('.tip-p')).map((x) => Math.round(x.querySelector('.tip-v').getBoundingClientRect().right)); const lap = rows.some((x) => { const k = x.querySelector('.tip-k').getBoundingClientRect(), v = x.querySelector('.tip-v').getBoundingClientRect(); return k.right > v.left + 0.5 && Math.abs(k.top - v.top) < 4 && k.bottom > v.top; }); return { over, out: q.right > W + 0.5 || q.left < -0.5, pOk: new Set(pr).size <= 1, vOk: new Set(vr).size <= 1, lap, np: pr.length, dot: rows.some((x) => / · /.test(x.querySelector('.tip-v').textContent) && !x.querySelector('.tip-p')), names: rows.map((x) => x.querySelector('.tip-k').textContent), cols: rows.map((x) => x.children.length) }; }, ch.i);
        if (!r) continue; seen++; if (r.np) split++;
        if (r.over.length || r.out || !r.pOk || !r.vOk || r.lap || r.dot) bad.push(ch.sec + ':' + JSON.stringify({ over: r.over, out: r.out, pOk: r.pOk, vOk: r.vOk, lap: r.lap }));
        if (ch.sec === 'deep' && r.names.indexOf('풀에 넣어 둔 물량') >= 0) deep = r;
      }
    }
    t(name + ': 그림 ' + charts.length + '개의 풀이 ' + seen + '개 — 글 · 숫자가 상자 밖으로 나가지 않고 이름과 숫자가 겹치지 않는다', seen >= 40 && bad.length === 0, bad.slice(0, 3));
    t(name + ': 「수량 · 비율」은 두 칸으로 나뉘어 줄마다 오른쪽 끝이 맞는다(' + split + '개 풀이)', split >= 3);
    t(name + ': 보유 기간 띠 풀이 — 줄마다 이름 · 수량 · 비율 세 칸(긴 이름 「10/26 이전부터 보유(재지급분 포함)」 포함)', !!deep && deep.cols.every((n) => n === 3) && deep.names.some((x) => /재지급분 포함/.test(x)) && deep.over.length === 0, deep && deep.names);
    t(name + ': 스크립트 오류 없음', errs.length === 0, errs.slice(0, 2));
    await c.close();
  }
  await b.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
