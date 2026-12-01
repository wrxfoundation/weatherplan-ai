'use strict';
// 예시 자료 만들기 — node tools/make-sample.js
// 실제 관측 · 예보가 아니다. 고정 씨앗으로 만들어 늘 같은 결과가 나온다. 지점은 README 4절대로 뉴욕 센트럴파크(KNYC) 하나.
// 12/2 · 리드타임 2일 카드는 PRD 예시 숫자(42~43°F 12% · 44~45°F 31% · 46~47°F 27% · 48~49°F 17% · 그 밖 13%)와 같게 둔다.
// 한 번 만든 자료는 「발행값」으로 본다 — 다시 만들면 지문이 바뀐다는 것을 시험이 알려 준다.
const fs = require('fs');
const path = require('path');
const { fingerprint } = require('../lib/canon');
const { scoreIssuance } = require('../lib/scoring');
const { binProbs, dayOfYear } = require('../lib/stats');

const OUT = path.join(__dirname, '..', 'data', 'sample');
const SEED = 20261130;
const AS_OF = '2026-12-01T06:00:00Z';
const DEF_ID = 'nyc-knyc-tmax-cli';
const MODEL = 'v0.1';
const CLIM = { mean: 62.1, amp: 22.6, peak_doy: 200, sd: 7 };       // 예시 평년 근사(실제 평년값 아님)
// 리드타임별 예시 오차(σ)와 예시 예보가 낸 퍼짐(sd). 7일은 일부러 퍼짐을 좁게 — 기준선보다 못한 칸이 어떻게 보이는지 보이려고
const LEADS = { 1: [2.0, 2.0], 2: [2.6, 2.6], 3: [3.2, 3.2], 5: [4.5, 4.5], 7: [6.0, 3.0], 10: [7.5, 4.0] };
const LEAD10_FROM = '2026-11-01';                                  // 10일 칸은 늦게 시작 — 「표본 적음」
const BACKFILLED = new Set(['2026-10-18', '2026-11-07']);          // 관측값을 나중에 채운 대상일(예시)
const FIRST = '2026-10-01', LAST = '2026-11-30', VERIFIED_THROUGH = '2026-11-29';

let s = SEED >>> 0;
const rand = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gauss = () => { let u = 0; while (u === 0) u = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand()); };

const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const climMean = (d) => CLIM.mean + CLIM.amp * Math.cos((2 * Math.PI * (dayOfYear(d) - CLIM.peak_doy)) / 365);

// 「참값」(예시) — 평년 둘레의 자기상관 편차
const truth = {};
let anom = 0;
for (let d = FIRST; d <= addDays(LAST, 12); d = addDays(d, 1)) { anom = 0.6 * anom + Math.sqrt(1 - 0.36) * 6.5 * gauss(); truth[d] = climMean(d) + anom; }

function round2Sum1(ps) {
  const r = ps.map((p) => Math.round(p * 100) / 100);
  const diff = Math.round((1 - r.reduce((a, b) => a + b, 0)) * 100) / 100;
  const k = r.indexOf(Math.max(...r)); r[k] = Math.round((r[k] + diff) * 100) / 100;
  return r;
}

function makeBins(mu, sd) {
  const lo0 = 2 * Math.floor((Math.round(mu) - 4) / 2);
  const shape = [{ lo: null, hi: lo0 - 1 }, { lo: lo0, hi: lo0 + 1 }, { lo: lo0 + 2, hi: lo0 + 3 }, { lo: lo0 + 4, hi: lo0 + 5 }, { lo: lo0 + 6, hi: lo0 + 7 }, { lo: lo0 + 8, hi: null }];
  const ps = round2Sum1(binProbs(shape, mu, sd));
  return shape.map((b, i) => ({ lo: b.lo, hi: b.hi, p: ps[i] }));
}

const PRD_BINS = [{ lo: 42, hi: 43, p: 0.12 }, { lo: 44, hi: 45, p: 0.31 }, { lo: 46, hi: 47, p: 0.27 }, { lo: 48, hi: 49, p: 0.17 }, { lo: null, hi: null, label: 'other', p: 0.13 }];

const issuances = [], verifications = [];
for (let c = FIRST; c <= LAST; c = addDays(c, 1)) {
  const issuedAt = c + 'T23:00:00Z';                              // 18:00 ET(동부 표준시)
  for (const L of Object.keys(LEADS).map(Number)) {
    if (L === 10 && c < LEAD10_FROM) continue;
    const target = addDays(c, L), [sig, sd] = LEADS[L];
    const mu = truth[target] + sig * gauss();
    const bins = c === LAST && L === 2 ? PRD_BINS : makeBins(mu, sd);
    const iss = { id: `iss_${DEF_ID}_${c.replace(/-/g, '')}T2300Z_L${L}`, definition_id: DEF_ID, target_date: target, issued_at: issuedAt, lead_days: L, bins, model_version: MODEL, sample_data: true, ledger_ref: null };
    iss.fingerprint_sha256 = fingerprint(iss);
    issuances.push(iss);
    if (target <= VERIFIED_THROUGH) {
      const observed = Math.round(truth[target]);
      const sc = scoreIssuance(iss, observed);
      verifications.push({ issuance_id: iss.id, observed, observed_source: 'NWS CLI', brier: sc.brier, rps: sc.rps, abs_error: sc.abs_error, backfilled: BACKFILLED.has(target), sample_data: true });
    }
  }
}

const definitions = [{
  id: DEF_ID, city: 'New York', station: 'KNYC', station_name: 'Central Park', variable: 'tmax', unit: 'F', rounding: 'integer',
  day_window: 'local_standard_time', source_report: 'NWS Daily Climate Report (CLI)', finalized_at_rule: 'first CLI after day end',
  revision_rule: 'revisions after finalization ignored', country: 'US', kr_city: false,
  // 화면용 덧붙임(계약 밖 필드)
  city_ko: '뉴욕', station_name_ko: '센트럴파크', std_utc_offset_hours: -5,
  notes: { ko: '서머타임 중에도 지방표준시 하루(예: 01:00~익일 00:59)', en: 'Local standard time day, also during DST (e.g. 01:00 to 00:59 next day)' },
}];

// 미국판 · CONTRACT_LAYER=on 에서만 나간다. 이름 · 시리즈 기호는 research/market.md (B)에서 연 약관 기준.
// 정산 출처가 바뀌었다는 보도가 있어(같은 표의 주의) 대조 전으로 둔다 — 확인 뒤 verified_at 을 채운다
const contractLinks = [{ definition_id: DEF_ID, venue: 'Kalshi', series: 'KXHIGHNY', verified_at: null, sample: true, settles_on_our_values: false }];

fs.mkdirSync(OUT, { recursive: true });
const w = (f, v) => fs.writeFileSync(path.join(OUT, f), JSON.stringify(v, null, 1) + '\n');
w('meta.json', { as_of: AS_OF, seed: SEED, note: '예시 자료 — 실제 관측 · 예보가 아니다. tools/make-sample.js 로 만든다', made_with: 'tools/make-sample.js' });
w('definitions.json', definitions);
w('issuances.json', issuances);
w('verifications.json', verifications);
w('contract-links.json', contractLinks);
w('corrections.json', []);
w('climatology.json', { [DEF_ID]: CLIM });
console.log(JSON.stringify({ issuances: issuances.length, verifications: verifications.length, as_of: AS_OF }));
