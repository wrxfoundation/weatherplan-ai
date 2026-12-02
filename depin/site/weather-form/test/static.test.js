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

test('시뮬레이션 자료: 기온 여섯 · 도일 서른넷 · 강수 · 적설(한국 지점 없음) · 근거 표기 · 예시 표시 · 기준선을 발행 때 고정', () => {
  const a = require('../lib/adapter/sim');
  const d = a.definitions();
  const temps = d.filter((x) => ['tmax', 'tmin'].includes(x.variable));
  assert.deepStrictEqual(temps.map((x) => x.id).slice(0, 6), ['nyc-knyc-tmax-cli', 'nyc-knyc-tmin-cli', 'nyc-klga-tmax-hourly', 'nyc-grid-tmax-rtma', 'msp-kmsp-tmin-cli', 'par-lfpb-tmax-hourly']);
  assert.strictEqual(temps.length, 40);      // 미국 15개 도시는 최고 · 최저 모두(최저 17곳)
  assert.strictEqual(temps.filter((x) => x.variable === 'tmin').length, 17);
  // 확대한 도시는 지점 · 규칙 근거가 「확인 필요」로 시작한다
  assert.ok(temps.slice(6).every((x) => x.evidence[0].status === 'unverified' && x.evidence[1].status === 'unverified'));
  assert.strictEqual(d.filter((x) => x.measurement === 'degree_days').length, 34);
  assert.strictEqual(d.filter((x) => x.period === 'd15').length, 13);     // 앞으로 15일: 에너지 2 · 동아시아 3 · 농산물 산지 8
  // 농산물 산지: 옥수수 · 대두 주산지 표시가 모두 붙고, 프로 등급(도일 또는 tier pro)이며, 주산지 근거는 「확인 필요」
  const ag = d.filter((x) => x.category === 'ag');
  assert.ok(ag.length >= 10 && ag.every((x) => x.crops && x.crops.ko && (x.measurement === 'degree_days' || x.tier === 'pro')));
  assert.ok(ag.every((x) => x.evidence.some((e) => /주산지/.test(e.rule.ko) && e.status === 'unverified')));
  assert.ok(['desmoines-kdsm-precip-month', 'peoria-kpia-precip-month', 'cordoba-saco-gdd-month', 'londrina-sblo-gdd-month', 'sorriso-a904-gdd-month', 'poltava-plt33506-precip-month', 'harbin-hrb50953-precip-month', 'changchun-cch54161-precip-month'].every((id) => d.some((x) => x.id === id)));
  assert.ok(d.every((x) => x.category), '모든 정의에 분류');
  assert.ok(d.every((x) => !x.kr_city && x.country !== 'KR' && x.evidence.length && x.evidence.every((e) => ['opened', 'snippet', 'unverified'].includes(e.status))));
  const knyc = d[0];
  assert.deepStrictEqual([knyc.station, knyc.source_report, knyc.day_window, knyc.revision_rule], ['KNYC', 'NWS Daily Climate Report (CLI)', 'local_standard_time', 'revisions after finalization ignored']);
  assert.ok(a.sample_data && a.issuances().every((i) => i.sample_data === true && i.ledger_ref === null && i.baselines && i.baselines.climatology && i.baselines.raw));
});

test('색 대비: 글자 색은 바탕 · 패널 · 카드 위에서 4.5:1 이상(밝은 · 어두운 화면) · 신호 칩 글자도', () => {
  const css = fs.readFileSync(path.join(ROOT, 'public', 'assets', 'app.css'), 'utf8');
  const block = (sel) => { const i = css.indexOf(sel + ' {'); const s = css.slice(i, css.indexOf('}', i)); return Object.fromEntries([...s.matchAll(/--([a-z0-9-]+):(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]])); };
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  for (const [name, t] of [['light', block(':root')], ['dark', block(':root[data-theme="dark"]')]]) {
    for (const fg of ['fg', 'muted', 'faint', 'accent']) for (const bg of ['bg', 'panel', 'soft']) assert.ok(cr(t[fg], t[bg]) >= 4.5, `${name} ${fg} on ${bg} = ${cr(t[fg], t[bg]).toFixed(2)}`);
    for (const k of ['ok', 'warn', 'bad']) assert.ok(cr(t[k], t['c-' + k + '-bg']) >= 4.5, `${name} ${k} chip = ${cr(t[k], t['c-' + k + '-bg']).toFixed(2)}`);
    assert.ok(cr(t['accent-fg'], t.accent) >= 4.5, `${name} accent button`);
  }
});
