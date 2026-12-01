'use strict';
// 시뮬레이션 세계 — 실제 예보지수 API · 관측 자료가 붙기 전까지 내부에서 돌리는 예시.
// 여기 숫자(평년 · 지점 차이 · 예보 오차 · 모형 편향)는 모두 「그럴듯하게 만든 가정」이다. 실제 성적의 근거가 아니다.
//   참값      : 지점마다 5분 간격 기온(평년 + 일교차 + 날씨 편차 + 지점 차이 + 잡음)
//   예보지수  : 발행 시각에 본 시간별 평균 · 표준편차(리드타임이 길수록 평년 쪽으로, 일부러 조금 자신 있게 · 지점 편향 포함)
//   관측      : 관측 정의의 측정 모형을 참값에 그대로 적용 + 사후 수정(정의마다 반영 규칙이 다름)
const { rng } = require('../engine/rng');
const { offsetAt, windowFor, H } = require('../engine/tz');
const { measure } = require('../engine/measure');

const MIN5 = 5 * 60e3;
const START = Date.parse('2026-09-25T00:00:00Z'), END = Date.parse('2026-12-20T00:00:00Z');

// 지역(같은 날씨 편차를 나누는 묶음)과 지점
const REGIONS = {
  nyc: { unit: 'F', zone: { std: -5, dst: 'US' }, lon: -74, clim: { mean: 55.0, amp: 22.0, peak: 202, diurnal: 7.0 }, anom_sd: 6.5, fine_sd: 0.45 },
  msp: { unit: 'F', zone: { std: -6, dst: 'US' }, lon: -93.2, clim: { mean: 46.0, amp: 30.0, peak: 200, diurnal: 8.0 }, anom_sd: 8.5, fine_sd: 0.5 },
  chi: { unit: 'F', zone: { std: -6, dst: 'US' }, lon: -87.9, clim: { mean: 50.0, amp: 23.0, peak: 201, diurnal: 8.0 }, anom_sd: 7.5, fine_sd: 0.5 },
  bos: { unit: 'F', zone: { std: -5, dst: 'US' }, lon: -71.0, clim: { mean: 51.5, amp: 22.0, peak: 203, diurnal: 7.0 }, anom_sd: 6.5, fine_sd: 0.45 },
  atl: { unit: 'F', zone: { std: -5, dst: 'US' }, lon: -84.4, clim: { mean: 62.5, amp: 17.0, peak: 200, diurnal: 9.0 }, anom_sd: 6.0, fine_sd: 0.45 },
  dfw: { unit: 'F', zone: { std: -6, dst: 'US' }, lon: -97.0, clim: { mean: 66.5, amp: 19.0, peak: 205, diurnal: 10.0 }, anom_sd: 7.0, fine_sd: 0.5 },
  par: { unit: 'C', zone: { std: 1, dst: 'EU' }, lon: 2.4, clim: { mean: 12.3, amp: 8.0, peak: 205, diurnal: 4.2 }, anom_sd: 3.5, fine_sd: 0.25 },
};
// 지점 차이(가정): offset = 평균 차이, day = 낮 시간 차이(일교차 모양에 곱함), amp = 일교차 배율, noise = 지점만의 잡음
const LOCATIONS = {
  knyc: { region: 'nyc', offset: 0, day: 0, amp: 1, noise: 0 },
  klga: { region: 'nyc', offset: -0.3, day: -0.8, amp: 1, noise: 0.7 },
  nyc_grid: { region: 'nyc', offset: -0.2, day: 0, amp: 0.92, noise: 0.4 },
  kmsp: { region: 'msp', offset: 0, day: 0, amp: 1, noise: 0 },
  kord: { region: 'chi', offset: 0, day: 0, amp: 1, noise: 0 },
  kbos: { region: 'bos', offset: 0, day: 0, amp: 1, noise: 0 },
  katl: { region: 'atl', offset: 0, day: 0, amp: 1, noise: 0 },
  kdfw: { region: 'dfw', offset: 0, day: 0, amp: 1, noise: 0 },
  lfpb: { region: 'par', offset: 0, day: 0, amp: 1, noise: 0 },
};
// 예보지수 시뮬레이션의 지점 편향(가정) — 보정이 배워야 할 것
// peak_miss = 낮 최고 쪽 편향, trough_miss = 밤 최저 쪽 편향(가정)
const MODEL_BIAS = { knyc: { bias: -0.6, peak_miss: -0.6, trough_miss: 0.5 }, klga: { bias: 0.9, peak_miss: 0, trough_miss: 0 }, nyc_grid: { bias: 0.2, peak_miss: 0, trough_miss: 0 }, kmsp: { bias: 0.4, peak_miss: 0, trough_miss: 0.8 }, kord: { bias: -0.5, peak_miss: 0, trough_miss: 0.4 }, kbos: { bias: 0.3, peak_miss: -0.3, trough_miss: 0 }, katl: { bias: 0.6, peak_miss: 0, trough_miss: 0.3 }, kdfw: { bias: -0.4, peak_miss: -0.5, trough_miss: 0 }, lfpb: { bias: -0.4, peak_miss: -0.3, trough_miss: 0 } };
const API_SD_FACTOR = 0.85;      // 예보지수가 내는 표준편차는 실제 오차보다 조금 작다(가정) — 퍼짐 보정이 배워야 할 것

const doy = (ms) => { const d = new Date(ms); return Math.floor((ms - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5); };
const diurnalShape = (ms, lon) => { const h = ((ms / H + lon / 15) % 24 + 24) % 24; return Math.cos((2 * Math.PI * (h - 15)) / 24) + 0.25 * Math.cos((4 * Math.PI * (h - 15)) / 24); };

function climAt(loc, ms) {
  const L = LOCATIONS[loc], R = REGIONS[L.region], c = R.clim;
  const s = diurnalShape(ms, R.lon);
  return c.mean + c.amp * Math.cos((2 * Math.PI * (doy(ms) - c.peak)) / 365) + c.diurnal * L.amp * s + L.offset + L.day * Math.max(0, s);
}

let TRUTH = null;
function truth() {
  if (TRUTH) return TRUTH;
  const n = Math.floor((END - START) / MIN5), out = {};
  const anom = {};
  for (const [rk, R] of Object.entries(REGIONS)) {      // 날씨 편차: 시간 단위 자기상관(약 3일) — 지역 안 지점이 함께 쓴다
    const r = rng('truth:' + rk), a = new Float64Array(n), phi = Math.pow(0.985, 1 / 12);
    let x = r.g() * R.anom_sd, ampf = 1;
    // 미국 지역들은 큰 날씨 흐름을 일부 함께 나눈다(가중 지수의 분산이 너무 작아지지 않게) — 공통 성분 + 지역 성분
    const cr = rk === 'par' ? 0 : 0.45, rc = rng('truth:us-common');
    let xc = 0;
    for (let i = 0; i < n; i++) { xc = phi * xc + Math.sqrt(1 - phi * phi) * rc.g(); x = phi * x + Math.sqrt(1 - phi * phi) * r.g(); a[i] = R.anom_sd * (Math.sqrt(cr) * xc + Math.sqrt(1 - cr) * x); }
    const amp = new Float64Array(n);      // 날마다 일교차가 다르다(흐린 날 · 맑은 날)
    for (let i = 0; i < n; i++) { if (i % 288 === 0) ampf = Math.max(0.5, Math.min(1.5, 0.6 * ampf + 0.4 * (1 + 0.25 * r.g()))); amp[i] = ampf; }
    anom[rk] = { a, amp };
  }
  for (const [lk, L] of Object.entries(LOCATIONS)) {
    const R = REGIONS[L.region], r = rng('truth:' + lk), v = new Float64Array(n), A = anom[L.region];
    let fine = 0, own = 0; const pf = 0.8, po = Math.pow(0.9, 1 / 12);
    for (let i = 0; i < n; i++) {
      const t = START + i * MIN5, s = diurnalShape(t, R.lon);
      fine = pf * fine + Math.sqrt(1 - pf * pf) * R.fine_sd * r.g();
      own = po * own + Math.sqrt(1 - po * po) * L.noise * r.g();
      v[i] = climAt(lk, t) + R.clim.diurnal * L.amp * s * (A.amp[i] - 1) + A.a[i] + fine + own;
    }
    out[lk] = { t0: START, step: MIN5, v };
  }
  TRUTH = { paths: out, anom };
  return TRUTH;
}

const truthAt = (loc, ms) => { const p = truth().paths[loc]; return p.v[Math.max(0, Math.min(p.v.length - 1, Math.round((ms - p.t0) / p.step)))]; };
const anomAt = (loc, ms) => { const A = truth().anom[LOCATIONS[loc].region].a; return A[Math.max(0, Math.min(A.length - 1, Math.round((ms - START) / MIN5)))]; };
const finePath = (loc) => { const p = truth().paths[loc]; return { t0: p.t0, step: p.step, v: p.v, fine: { t0: p.t0, step: p.step, v: p.v } }; };

// 예보지수(시뮬레이션) — 실제로는 케이웨더 예보 API 가 이 모양으로 넘긴다: 정시마다 평균 · 표준편차
function baseForecast(loc, issuedAt, fromMs, toMs) {
  const L = LOCATIONS[loc], R = REGIONS[L.region], M = MODEL_BIAS[loc], r = rng(`base:${loc}:${issuedAt}`);
  const t0 = Math.floor(fromMs / H) * H, n = Math.ceil((toMs - t0) / H) + 1, mean = [], sd = [];
  const unitK = R.unit === 'F' ? 1 : 5 / 9, s0 = 1.4 * unitK, s1 = 0.45 * unitK;
  let e = r.g(); const ec = r.g();
  for (let i = 0; i < n; i++) {
    const t = t0 + i * H;
    if (t <= issuedAt) { mean.push(truthAt(loc, t)); sd.push(0.3 * unitK); continue; }      // 이미 지난 시각은 관측값
    const lead = (t - issuedAt) / 864e5, rr = Math.exp(-lead / 8), se = s0 + s1 * lead;
    e = 0.93 * e + Math.sqrt(1 - 0.93 * 0.93) * r.g();
    const err = se * (0.6 * ec + 0.8 * e);
    const sh = diurnalShape(t, R.lon);
    mean.push(climAt(loc, t) + rr * (anomAt(loc, t) + err) + M.bias * unitK + M.peak_miss * unitK * Math.max(0, sh) + (M.trough_miss || 0) * unitK * Math.max(0, -sh));
    sd.push(API_SD_FACTOR * Math.sqrt((rr * se) ** 2 + (1 - rr * rr) * R.anom_sd ** 2));
  }
  return { t0, step: H, mean, sd, rho: 0.93, common: 0.6 };
}

// 기준선용 평년 예보(같은 측정 모형에 넣어 「판정 숫자의 평년 분포」를 만든다)
function climForecast(loc, fromMs, toMs) {
  const R = REGIONS[LOCATIONS[loc].region], t0 = Math.floor(fromMs / H) * H, n = Math.ceil((toMs - t0) / H) + 1, mean = [], sd = [];
  for (let i = 0; i < n; i++) { mean.push(climAt(loc, t0 + i * H)); sd.push(R.anom_sd); }
  return { t0, step: H, mean, sd, rho: 0.985, common: 0.85 };
}

// 관측(판정 자료가 찍은 숫자) — 측정 모형을 참값 5분 경로에 그대로 적용
function observe(def, date, upTo) {
  const zone = REGIONS[LOCATIONS[def.location].region].zone, win = windowFor(zone, def.day_window, date);
  const w = upTo !== undefined ? [win[0], Math.min(win[1], upTo)] : win;
  if (w[1] <= w[0]) return null;
  return measure(def, finePath(def.location), w);
}

// 사후 수정(가정): 정의의 revision 규칙에 따라 반영 여부가 갈린다
function revisions(def, date) {
  const r = rng(`rev:${def.id}:${date}`), u = r.u();
  if (def.revision === 'ignore_after_final' && u < 0.04) return { kind: 'after_final', delta: r.u() < 0.5 ? -1 : 1 };
  if (def.revision === 'count_before_next_day' && u < 0.03) return { kind: 'before_next_day', delta: r.u() < 0.5 ? -1 : 1 };
  return null;
}

// 하루 평균(도일용): 지방표준시 하루의 공식 최고 · 최저(정수 °F) 평균 — 기후보고식
const DAYMAX = { measurement: 'official_daily_max', report_chain: 'F_int' }, DAYMIN = { measurement: 'official_daily_min', report_chain: 'F_int' };
function dailyAvg(loc, date) {
  const zone = REGIONS[LOCATIONS[loc].region].zone, win = windowFor(zone, 'local_standard_time', date), p = finePath(loc);
  return (measure(DAYMAX, p, win) + measure(DAYMIN, p, win)) / 2;
}

module.exports = { dailyAvg, REGIONS, LOCATIONS, MODEL_BIAS, API_SD_FACTOR, truth, truthAt, baseForecast, climForecast, observe, revisions, zoneOf: (loc) => REGIONS[LOCATIONS[loc].region].zone, offsetAt };
