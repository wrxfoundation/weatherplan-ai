'use strict';
// 정적 화면 · 예시 자료 · 약관 · 색 대비
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { ROOT } = require('./helpers');
const { DISCLAIMER } = require('../lib/copy');

test('public/*.html 은 tools/pages.js 틀과 같다(손으로 고친 화면 없음)', () => {
  const built = require('../tools/pages').build();
  for (const [f, html] of Object.entries(built)) assert.strictEqual(fs.readFileSync(path.join(ROOT, 'public', f), 'utf8'), html, f + ' — node tools/pages.js 로 다시 만든다');
});

test('모든 화면 하단에 고정 면책 줄(한 · 영) · noindex', () => {
  for (const f of fs.readdirSync(path.join(ROOT, 'public')).filter((x) => x.endsWith('.html'))) {
    const s = fs.readFileSync(path.join(ROOT, 'public', f), 'utf8');
    const foot = s.slice(s.indexOf('<footer'));
    assert.ok(foot.includes(DISCLAIMER.ko) && foot.includes(DISCLAIMER.en), f);
    assert.ok(s.includes('<meta name="robots" content="noindex, nofollow">'), f);
  }
  const v = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  assert.ok(JSON.stringify(v.headers).includes('noindex, nofollow'));
});

test('약관: 고의 · 중과실 면책 조항 없음', () => {
  const s = fs.readFileSync(path.join(ROOT, 'public', 'terms.html'), 'utf8').replace(/<[^>]+>/g, ' ');
  assert.ok(!/고의[^.。]{0,40}중과실[^.。]{0,60}(면책|책임을?\s*지지\s*않|책임이\s*없)/.test(s));
  assert.ok(!/gross negligence[^.]{0,80}(not liable|no liability|exclude)/i.test(s));
});

test('예시 자료: README 9절 관측 정의 그대로 · PRD 예시 카드 · 예시 표시', () => {
  const a = require('../lib/adapter/sample');
  const d = a.definitions()[0];
  assert.deepStrictEqual({ id: d.id, city: d.city, station: d.station, station_name: d.station_name, variable: d.variable, unit: d.unit, rounding: d.rounding, day_window: d.day_window,
    source_report: d.source_report, finalized_at_rule: d.finalized_at_rule, revision_rule: d.revision_rule, country: d.country, kr_city: d.kr_city },
  { id: 'nyc-knyc-tmax-cli', city: 'New York', station: 'KNYC', station_name: 'Central Park', variable: 'tmax', unit: 'F', rounding: 'integer', day_window: 'local_standard_time',
    source_report: 'NWS Daily Climate Report (CLI)', finalized_at_rule: 'first CLI after day end', revision_rule: 'revisions after finalization ignored', country: 'US', kr_city: false });
  assert.strictEqual(a.definitions().length, 1, '지점 추가는 확인 뒤(README 4절)');
  assert.ok(a.sample_data && a.issuances().every((i) => i.sample_data === true && i.ledger_ref === null));
});

test('색 대비: 글자 색은 바탕 · 카드 위에서 4.5:1 이상(밝은 · 어두운 화면)', () => {
  const css = fs.readFileSync(path.join(ROOT, 'public', 'assets', 'app.css'), 'utf8');
  const block = (sel) => { const i = css.indexOf(sel + ' {'); const s = css.slice(i, css.indexOf('}', i)); return Object.fromEntries([...s.matchAll(/--([a-z0-9]+):(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]])); };
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  for (const [name, t] of [['dark', block(':root')], ['light', block(':root[data-theme="light"]')]]) {
    for (const fg of ['ink', 'muted', 'gold', 'cyan', 'red', 'green']) for (const bg of ['bg', 'surface', 'surface2']) {
      assert.ok(cr(t[fg], t[bg]) >= 4.5, `${name} ${fg} on ${bg} = ${cr(t[fg], t[bg]).toFixed(2)}`);
    }
  }
  assert.ok(!/color:var\(--faint\)/.test(css), '--faint 는 글자에 쓰지 않는다');
});
