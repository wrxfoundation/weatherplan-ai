// 총판 성과 관리(본사 화면) 시험 묶음 — node tests/run.js [--update]
//   스모크 · E2E · 특성(점수 고정) · 경계값 · 가중치 · 반응형 · 접근성 · 대비 · 키보드 · 화면 전환 · 성능
//   --update : 특성 시험 기준(scores.snapshot.json)을 지금 값으로 다시 씀(점수 규칙을 일부러 바꿨을 때만)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const SNAP = path.join(__dirname, 'scores.snapshot.json');
const UPDATE = process.argv.includes('--update');
const VIEWS = ['home', 'score', 'goal', 'quality', 'review', 'compare', 'orders', 'acts', 'promo', 'd/A', 'd/F'];
let pass = 0, fail = 0;
const t = (name, ok, info) => { if (ok) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (info !== undefined ? ' :: ' + String(JSON.stringify(info)).slice(0, 300) : '')); } };

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const open = async (vp, extra) => { const c = await b.newContext(Object.assign({ viewport: vp, deviceScaleFactor: 1 }, extra || {})); const p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); return { c, p }; };

  // 1. 스모크 + 성능 — 화면마다 그려지고, 제목이 맞고, 그리는 데 오래 걸리지 않는다
  { const { c, p } = await open({ width: 1440, height: 900 });
    for (const v of VIEWS) {
      await p.goto(URL + '#' + v); await p.waitForTimeout(150);
      const r = await p.evaluate(() => ({ h1: document.getElementById('title').textContent, n: document.querySelectorAll('#view > *').length, title: document.title }));
      t('스모크 · ' + v + ' 화면이 그려진다', r.n > 0 && r.h1.length > 0 && /총판 성과 관리/.test(r.title), r);
    }
    const ms = await p.evaluate(() => { const a = performance.now(); for (const v of ['home', 'score', 'goal', 'quality', 'review', 'compare', 'orders', 'acts', 'promo']) { location.hash = v; window.dispatchEvent(new HashChangeEvent('hashchange')); } return performance.now() - a; });
    t('성능 · 화면 9개를 다시 그리는 데 1.5초 안', ms < 1500, Math.round(ms) + 'ms');
    await c.close(); }

  // 2. 특성 시험 — 예시 자료로 낸 점수 · 등급 · 유형이 바뀌지 않았다(바꿨다면 --update)
  { const { c, p } = await open({ width: 1440, height: 900 });
    await p.goto(URL + '#score'); await p.waitForTimeout(150);
    const now = await p.evaluate(() => Object.fromEntries(window.__dc.D.map((d) => { const s = window.__dc.score(d); return [d.c, { tot: s.tot, quant: s.quant, qual: s.qual, g: s.g, quad: window.__dc.quad(s) }]; })));
    if (UPDATE || !fs.existsSync(SNAP)) { fs.writeFileSync(SNAP, JSON.stringify(now, null, 2) + '\n'); console.log('     (기준을 새로 씀: ' + path.basename(SNAP) + ')'); }
    const snap = JSON.parse(fs.readFileSync(SNAP, 'utf8'));
    t('특성 · 총판 8곳 점수 · 등급 · 유형이 기준과 같다', JSON.stringify(now) === JSON.stringify(snap), { now, snap });

  // 3. 경계값 — 등급 경계 85 · 70 · 55, 사분면 기준선 65
    const g = await p.evaluate(() => [85, 84.9, 70, 69.9, 55, 54.9, 0].map(window.__dc.gradeOf));
    t('경계값 · 85 S / 84.9 A / 70 A / 69.9 B / 55 B / 54.9 C / 0 C', g.join('') === 'SAABBCC', g);
    const qd = await p.evaluate(() => [[65, 65], [64.9, 65], [65, 64.9], [64.9, 64.9]].map(([a, b]) => window.__dc.quad({ quant: a, qual: b })));
    t('경계값 · 사분면 기준선 65(이상이면 높음)', qd.join(',') === '스타,관계형,숫자형,집중 관리', qd);

  // 4. 가중치 — 정량 비중 0 이면 순위 = 정성 순, 100 이면 정량 순, 되돌리면 기준과 같다
    const ord = await p.evaluate(() => { const D = window.__dc.D, S = window.__dc.score; window.__dc.setW({}, 0); const a = D.map((d) => [d.c, S(d).tot, S(d).qual]); window.__dc.setW({}, 100); const b = D.map((d) => [d.c, S(d).tot, S(d).quant]); window.__dc.resetW(); return { a: a.every((x) => x[1] === x[2]), b: b.every((x) => x[1] === x[2]) }; });
    t('가중치 · 정량 0 → 종합 = 정성, 정량 100 → 종합 = 정량', ord.a && ord.b, ord);
    await c.close(); }

  // 5. E2E — 한눈에 → 순위 줄 → 총판 상세 → 정성 점수 고치기 → 성과표로 돌아오기
  { const { c, p } = await open({ width: 1440, height: 900 });
    await p.goto(URL + '#home'); await p.waitForTimeout(200);
    await p.click('tr[data-d="F"]'); await p.waitForTimeout(600);
    t('E2E · 순위 줄을 누르면 그 총판 상세', await p.evaluate(() => location.hash === '#d/F' && /총판 F/.test(document.querySelector('.dhead h2').textContent)));
    const q0 = await p.evaluate(() => window.__dc.score(window.__dc.D.find((d) => d.c === 'F')).qual);
    await p.click('[data-q="F:0:5"]'); await p.waitForTimeout(150);
    const q1 = await p.evaluate(() => window.__dc.score(window.__dc.D.find((d) => d.c === 'F')).qual);
    t('E2E · 정성 점수를 고치면 다시 계산된다', q1 > q0, [q0, q1]);
    await p.click('a.back'); await p.waitForTimeout(600);
    t('E2E · 「총판 성과표」로 돌아간다', await p.evaluate(() => location.hash === '#score'));
    await p.click('th[data-sort="ops"]'); await p.waitForTimeout(100);
    const sorted = await p.evaluate(() => { const r = [...document.querySelectorAll('#view tbody tr[data-d]')].map((x) => window.__dc.D.find((d) => d.c === x.getAttribute('data-d')).ops); return r.every((v, i) => i === 0 || r[i - 1] >= v); });
    t('E2E · 가동률 머리글을 누르면 큰 순 정렬', sorted);

  // 6. 키보드 · 시트 · 대화상자 — 조치 추가 창은 Esc 로 닫히고, 추가하면 목록에 생긴다
    await p.goto(URL + '#acts'); await p.waitForTimeout(400);
    const n0 = await p.evaluate(() => document.querySelectorAll('#view tbody tr[data-d]').length);
    await p.click('[data-actadd]'); await p.waitForTimeout(400);
    t('시트 · 「조치 추가」를 누르면 아래에서 창이 올라온다', await p.evaluate(() => document.getElementById('sheet').classList.contains('on') && document.activeElement.closest('#sheet') !== null));
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    t('키보드 · Esc 로 창이 닫히고 초점이 단추로 돌아온다', await p.evaluate(() => !document.getElementById('sheet').classList.contains('on') && document.activeElement.hasAttribute('data-actadd')));
    await p.click('[data-actadd]'); await p.waitForTimeout(300);
    await p.fill('#actForm input[name=t]', '시험으로 넣은 조치'); await p.click('#actForm button[type=submit]'); await p.waitForTimeout(300);
    const n1 = await p.evaluate(() => document.querySelectorAll('#view tbody tr[data-d]').length);
    t('시트 · 추가하면 목록 맨 위에 생긴다', n1 === n0 + 1 && await p.evaluate(() => /시험으로 넣은 조치/.test(document.querySelector('#view tbody tr').textContent)), [n0, n1]);
    await p.goto(URL + '#score'); await p.waitForTimeout(400);
    await p.click('[data-reset]'); await p.waitForTimeout(300);
    t('대화상자 · 「처음 값으로」는 먼저 확인을 묻는다', await p.evaluate(() => document.getElementById('dlg').classList.contains('on')));
    await p.keyboard.press('Escape'); await p.waitForTimeout(250);
    t('대화상자 · Esc 로 닫힌다', await p.evaluate(() => !document.getElementById('dlg').classList.contains('on')));

  // 7. 화면 전환 · 카드 뒤집기 · 탭 밑 미끄럼
    await p.goto(URL + '#home'); await p.waitForTimeout(300);
    await p.click('.kpi.flip .fi'); await p.waitForTimeout(650);
    t('카드 뒤집기 · 정의 단추를 누르면 뒷면(정의)이 보인다', await p.evaluate(() => { const k = document.querySelector('.kpi.flip'); return k.classList.contains('flipped') && /이렇게 셉니다/.test(k.querySelector('.fb').textContent); }));
    await p.goto(URL + '#acts'); await p.waitForTimeout(300);
    await p.click('[data-act="지연"]'); await p.waitForTimeout(700);
    const ind = await p.evaluate(() => { const i = document.querySelector('.seg-ind'), on = document.querySelector('.seg [aria-pressed="true"]'); return i && Math.abs(i.getBoundingClientRect().left - on.getBoundingClientRect().left) < 2; });
    t('탭 밑 미끄럼 · 고른 칩 아래로 바탕이 옮겨 간다', ind);
    await p.goto(URL + '#score'); await p.waitForTimeout(300);
    await p.click('tr[data-d="A"]'); await p.waitForTimeout(100);
    t('화면 전환 · 목록 → 상세는 「밀어 넣기」 방향', await p.evaluate(() => document.documentElement.getAttribute('data-dir') === 'push'));
    await c.close(); }

  // 8. 반응형 — 375 · 768 · 1440 에서 옆으로 넘치지 않는다
  for (const [w, h, mob] of [[320, 640, true], [360, 740, true], [390, 844, true], [768, 1024, true], [1024, 768, false], [1440, 900, false]]) {
    const { c, p } = await open({ width: w, height: h }, mob ? { isMobile: true, hasTouch: true } : {});
    const bad = [];
    for (const v of VIEWS) { await p.goto(URL + '#' + v); await p.waitForTimeout(150); const pw = await p.evaluate(() => document.documentElement.scrollWidth); if (pw > w) bad.push(v + ' ' + pw); }
    t('반응형 · ' + w + 'px 에서 화면 11개 옆 넘침 없음', bad.length === 0, bad);
    if (w === 390) { await p.goto(URL + '#home'); await p.waitForTimeout(200); await p.tap('.search'); await p.waitForTimeout(250);
      t('반응형 · 390px 에서 검색 단추를 누르면 검색창이 펼쳐진다', await p.evaluate(() => document.querySelector('.search').classList.contains('open') && document.activeElement.id === 'q')); }
    await c.close(); }

  // 9. 접근성 — 단추 · 링크 · 입력에 이름, 대화 창 표시, 글자 대비(4.5:1)
  for (const scheme of ['light', 'dark']) {
    const { c, p } = await open({ width: 1440, height: 900 }, { colorScheme: scheme });
    const noName = [];
    for (const v of VIEWS) { await p.goto(URL + '#' + v); await p.waitForTimeout(120);
      noName.push(...await p.evaluate((v) => [...document.querySelectorAll('button, a[href], input, select')].filter((e) => e.offsetParent !== null && !(e.getAttribute('aria-label') || e.textContent.trim() || e.title || (e.labels && e.labels.length) || e.placeholder)).map((e) => v + ' ' + e.outerHTML.slice(0, 60)), v)); }
    if (scheme === 'light') t('접근성 · 보이는 단추 · 링크 · 입력에 모두 이름이 있다', noName.length === 0, noName.slice(0, 5));
    const cr = await p.evaluate(() => { const cs = getComputedStyle(document.documentElement), hex = (k) => cs.getPropertyValue(k).trim(); const lum = (h) => { const n = parseInt(h.slice(1), 16), rgb = [n >> 16 & 255, n >> 8 & 255, n & 255].map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]; }; const ratio = (a, b) => { const x = lum(hex(a)), y = lum(hex(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }; return { ink: ratio('--ink', '--panel'), muted: ratio('--muted', '--panel'), mutedBg: ratio('--muted', '--bg'), accent: ratio('--accent', '--panel') }; });
    t('대비 · ' + scheme + ' — 본문 · 보조 글자 4.5:1 이상', cr.ink >= 4.5 && cr.muted >= 4.5 && cr.mutedBg >= 4.5, cr);
    await c.close(); }

  // 9-2. 디자인 기준 C (DESIGN.md) — 금지 패턴 · 옐로 한 곳 · 브랜드 색 · 모서리
  { const { c, p } = await open({ width: 1440, height: 900 });
    const bad = [];
    for (const v of VIEWS) { await p.goto(URL + '#' + v); await p.waitForTimeout(150);
      const r = await p.evaluate(() => {
        const all = [...document.querySelectorAll('body *')].filter((e) => e.offsetParent !== null || e.tagName === 'svg');
        const glass = all.filter((e) => { const cs = getComputedStyle(e); return (cs.backdropFilter && cs.backdropFilter !== 'none'); }).length;
        const yellow = all.filter((e) => { const cs = getComputedStyle(e); return cs.color === 'rgb(255, 200, 61)' || cs.backgroundColor === 'rgb(255, 200, 61)'; }).length;
        const four = [...document.querySelectorAll('.kpis')].filter((k) => k.children.length === 4 && [...k.children].every((x) => x.className === k.children[0].className)).length;
        const shadow = [...document.querySelectorAll('.card,.kpi')].filter((e) => getComputedStyle(e).boxShadow !== 'none').length;
        const purple = all.filter((e) => /rgb\((7[0-9]|8[0-9]), (7[0-9]), (2[0-9][0-9])\)/.test(getComputedStyle(e).backgroundColor)).length;
        return { glass, yellow, four, shadow, purple };
      });
      if (r.glass || r.yellow > 1 || r.four || r.shadow || r.purple) bad.push(v + ' ' + JSON.stringify(r)); }
    t('디자인 C · 유리 효과 0 · 옐로 한 화면 한 곳 이하 · 통계 카드 4장 나열 0 · 카드 그림자 0 · 보라 바탕 0', bad.length === 0, bad);
    await p.goto(URL + '#home'); await p.waitForTimeout(200);
    const tok = await p.evaluate(() => { const cs = getComputedStyle(document.documentElement); const card = getComputedStyle(document.querySelector('.card')); const pnl = document.querySelector('.card > .hd:first-child'); return { blue: cs.getPropertyValue('--blue').trim(), navy: cs.getPropertyValue('--navy').trim(), cardR: card.borderTopLeftRadius, hdBg: pnl ? getComputedStyle(pnl).backgroundColor : '', banner: getComputedStyle(document.querySelector('.banner')).backgroundImage.slice(0, 15) }; });
    t('디자인 C · 브랜드 블루 #1f45d0 · 딥 네이비 #0b1640 · 패널 제목줄 네이비 · 배너 세로 그라데이션', tok.blue === '#1f45d0' && tok.navy === '#0b1640' && tok.hdBg === 'rgb(11, 22, 64)' && /linear-gradient/.test(tok.banner), tok);
    await p.evaluate(() => window.scrollTo(0, 400)); await p.waitForTimeout(1300);
    t('디자인 C · 차트가 화면에 들어오면 그려진다', await p.evaluate(() => document.querySelectorAll('svg.chart.anim.in').length > 0));
    await c.close(); }

  // 10. 움직임 줄이기 — 설정을 켜면 화면 전환 애니메이션 없이 바로 바뀐다
  { const { c, p } = await open({ width: 1440, height: 900 }, { reducedMotion: 'reduce' });
    await p.goto(URL + '#score'); await p.waitForTimeout(200); await p.click('tr[data-d="C"]'); await p.waitForTimeout(150);
    t('움직임 줄이기 · 전환 없이 상세로 바로 간다', await p.evaluate(() => location.hash === '#d/C' && !document.getElementById('view').className.includes('enter-')));
    await c.close(); }

  // 11. 그래프(v3.6) — 자료를 지어내지 않는다 · 점은 제자리 · 막대 모양 · 표로 보기 · 범례 · 색 대비 · 가리키기
  { const { c, p } = await open({ width: 1440, height: 900 });
    await p.goto(URL + '#compare'); await p.waitForTimeout(200);
    await p.selectOption('[data-cmp="b"]', 'E'); await p.waitForTimeout(200);
    const co = await p.evaluate(() => { const e = window.__dc.D.find((d) => d.c === 'E'), sv = document.querySelector('svg[aria-label="개시 뒤 주차별 누적 설치"]');
      const hl = [...sv.querySelectorAll('polyline.hl')].find((pl) => pl.getAttribute('stroke') === 'var(--c2)');
      const ticks = sv.querySelectorAll('g.hx').length;
      return { n: hl ? hl.getAttribute('points').trim().split(/\s+/).length : -1, want: e.cum.length - e.start, ticks }; });
    t('그래프 · 코호트 — 총판 E 선은 자료가 있는 주에서 끝난다(빈 주를 채우지 않음)', co.n === co.want && co.want < co.ticks, co);
    const leg = await p.evaluate(() => [...document.querySelectorAll('#view .legend')].map((l) => l.textContent));
    t('그래프 · 여러 선 · 레이더에 범례가 있다(색만으로 구분하지 않음)', leg.some((x) => /총판 A/.test(x) && /총판 E/.test(x) && /나머지/.test(x)) && leg.some((x) => /실선/.test(x) && /점선/.test(x)), leg);
    t('그래프 · 코호트 표로 보기', await p.evaluate(() => [...document.querySelectorAll('details.tview')].some((d) => /주차별/.test(d.querySelector('caption').textContent) && d.querySelectorAll('tbody tr').length === 8)));
    await p.goto(URL + '#home'); await p.waitForTimeout(200);
    const qd = await p.evaluate(() => { const sv = document.querySelector('svg.quad'), w = sv.viewBox.baseVal.width, L = 40, Rr = 16;
      return [...sv.querySelectorAll('g.qd')].map((g) => { const d = window.__dc.D.find((x) => x.c === g.dataset.d), s = window.__dc.score(d), cx = +g.querySelector('circle').getAttribute('cx'); return Math.abs(cx - (L + (w - L - Rr) * s.quant / 100)); }); });
    t('그래프 · 사분면 점은 실제 정량 점수 자리(옮기지 않음)', qd.length === 8 && Math.max(...qd) < 0.2, qd);
    const bp = await p.evaluate(() => ({ rect: document.querySelectorAll('svg.chart rect.bar').length, path: [...document.querySelectorAll('svg.chart path.bar')].filter((x) => /^M[\d.]+,[\d.]+V[\d.]+Q/.test(x.getAttribute('d'))).length, all: document.querySelectorAll('svg.chart path.bar').length, vl: document.querySelectorAll('svg.chart text.vl').length }));
    t('그래프 · 막대는 위만 둥글고 바닥은 각짐 · 이번 주 값 글자', bp.rect === 0 && bp.all > 0 && bp.path === bp.all && bp.vl >= 1, bp);
    t('그래프 · 홈 표로 보기(주 · 기준 충족 · 설치)', await p.evaluate(() => { const d = document.querySelector('details.tview'); return !!d && d.querySelectorAll('thead th').length === 3; }));
    const hx = await p.evaluate(() => document.querySelector('svg.chart.anim g.hx rect.hit') ? 1 : 0);
    if (hx) { await p.locator('svg.chart.anim g.hx rect.hit').nth(5).hover(); await p.waitForTimeout(150); }
    t('그래프 · 가리키면 세로 안내선 · 점 · 풀이', await p.evaluate(() => { const g = document.querySelectorAll('svg.chart.anim g.hx')[5]; return getComputedStyle(g.querySelector('.xh')).opacity === '1' && document.getElementById('tip').classList.contains('on'); }));
    await p.goto(URL + '#d/A'); await p.waitForTimeout(200);
    await p.locator('svg.chart.anim').first().locator('g.hx rect.hit').nth(10).hover(); await p.waitForTimeout(150);
    t('그래프 · 상세 풀이에 값과 8곳 중 순위', await p.evaluate(() => /총판 A \d+곳 · 8곳 중 \d위/.test(document.getElementById('tip').textContent)), await p.evaluate(() => document.getElementById('tip').textContent));
    t('그래프 · 상세 표로 보기(순위 칸)', await p.evaluate(() => [...document.querySelectorAll('details.tview th')].some((th) => /순위/.test(th.textContent))));
    await p.goto(URL + '#review'); await p.waitForTimeout(200);
    t('그래프 · 히트맵은 파랑 한 가지 진하기(상태색 아님) · 색 풀이', await p.evaluate(() => { const sp = [...document.querySelectorAll('table.heat td.h span')]; return sp.length > 0 && sp.every((x) => /var\(--h[1-5]\)/.test(x.getAttribute('style'))) && !!document.querySelector('.heatkey'); }));
    await c.close(); }
  for (const scheme of ['light', 'dark']) {
    const { c, p } = await open({ width: 1440, height: 900 }, { colorScheme: scheme });
    await p.goto(URL + '#review'); await p.waitForTimeout(150);
    const cr = await p.evaluate(() => { const rgb = (s) => s.match(/\d+/g).slice(0, 3).map(Number), lum = (a) => { const v = a.map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }, ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      const probe = (css) => { const e = document.createElement('i'); e.style.cssText = css; document.body.appendChild(e); const cs = getComputedStyle(e), r = { c: rgb(cs.color), b: rgb(cs.backgroundColor) }; e.remove(); return r; };
      const panel = probe('background:var(--panel)').b, out = {};
      ['--c1', '--c2', '--c3'].forEach((k) => { out[k] = +ratio(probe('background:var(' + k + ')').b, panel).toFixed(2); });
      out.heat = Math.min(...[1, 2, 3, 4, 5].map((k) => { const r = probe('background:var(--h' + k + ');color:var(--h' + k + 't)'); return ratio(r.c, r.b); })).toFixed(2);
      return out; });
    t('그래프 색 · ' + scheme + ' — 차트 색 셋 바탕 대비 3:1 이상 · 히트맵 숫자 4.5:1 이상', cr['--c1'] >= 3 && cr['--c2'] >= 3 && cr['--c3'] >= 3 && +cr.heat >= 4.5, cr);
    await c.close(); }

  t('스크립트 오류 없음', errs.length === 0, errs.slice(0, 5));
  console.log(fail ? 'FAILED ' + fail + ' / ' + (pass + fail) : 'ALL PASS ' + pass);
  await b.close(); process.exit(fail ? 1 : 0);
})();
