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
const START = Date.parse('2026-09-25T00:00:00Z'), END = Date.parse('2027-01-10T00:00:00Z');

// 지역(같은 날씨 편차를 나누는 묶음)과 지점
const REGIONS = {
  nyc: { unit: 'F', zone: { std: -5, dst: 'US' }, lon: -74, clim: { mean: 55.0, amp: 22.0, peak: 202, diurnal: 7.0 }, anom_sd: 6.5, fine_sd: 0.45 },
  msp: { unit: 'F', zone: { std: -6, dst: 'US' }, lon: -93.2, clim: { mean: 46.0, amp: 30.0, peak: 200, diurnal: 8.0 }, anom_sd: 8.5, fine_sd: 0.5 },
  chi: { unit: 'F', zone: { std: -6, dst: 'US' }, lon: -87.9, clim: { mean: 50.0, amp: 23.0, peak: 201, diurnal: 8.0 }, anom_sd: 7.5, fine_sd: 0.5 },
  bos: { unit: 'F', zone: { std: -5, dst: 'US' }, lon: -71.0, clim: { mean: 51.5, amp: 22.0, peak: 203, diurnal: 7.0 }, anom_sd: 6.5, fine_sd: 0.45 },
  atl: { unit: 'F', zone: { std: -5, dst: 'US' }, lon: -84.4, clim: { mean: 62.5, amp: 17.0, peak: 200, diurnal: 9.0 }, anom_sd: 6.0, fine_sd: 0.45 },
  dfw: { unit: 'F', zone: { std: -6, dst: 'US' }, lon: -97.0, clim: { mean: 66.5, amp: 19.0, peak: 205, diurnal: 10.0 }, anom_sd: 7.0, fine_sd: 0.5 },
  par: { unit: 'C', zone: { std: 1, dst: 'EU' }, lon: 2.4, clim: { mean: 12.3, amp: 8.0, peak: 205, diurnal: 4.2 }, anom_sd: 3.5, fine_sd: 0.25 },
  tyo: { unit: 'C', zone: { std: 9, dst: null }, lon: 139.7, clim: { mean: 16.3, amp: 10.5, peak: 215, diurnal: 3.8 }, anom_sd: 2.8, fine_sd: 0.25 },
  sha: { unit: 'C', zone: { std: 8, dst: null }, lon: 121.4, clim: { mean: 17.0, amp: 11.5, peak: 205, diurnal: 3.8 }, anom_sd: 2.8, fine_sd: 0.25 },
  ros: { unit: 'C', zone: { std: -3, dst: null }, lon: -60.8, clim: { mean: 17.5, amp: 7.0, peak: 20, diurnal: 6.0 }, anom_sd: 3.0, fine_sd: 0.3 },
  cba: { unit: 'C', zone: { std: -4, dst: null }, lon: -56.1, clim: { mean: 26.5, amp: 1.8, peak: 290, diurnal: 5.5 }, anom_sd: 1.5, fine_sd: 0.3 },
  // 옥수수 · 대두 주산지(가정) — 미국 콘벨트 둘(북반구 겨울: 강수만) · 남미 여름 산지 둘
  dsm: { unit: 'F', zone: { std: -6, dst: 'US' }, lon: -93.7, clim: { mean: 50.5, amp: 25.0, peak: 200, diurnal: 9.0 }, anom_sd: 8.0, fine_sd: 0.5 },
  pia: { unit: 'F', zone: { std: -6, dst: 'US' }, lon: -89.7, clim: { mean: 51.0, amp: 24.0, peak: 200, diurnal: 8.5 }, anom_sd: 7.5, fine_sd: 0.5 },
  cor: { unit: 'C', zone: { std: -3, dst: null }, lon: -64.2, clim: { mean: 18.0, amp: 6.5, peak: 20, diurnal: 7.0 }, anom_sd: 3.0, fine_sd: 0.3 },
  lon: { unit: 'C', zone: { std: -3, dst: null }, lon: -51.1, clim: { mean: 21.0, amp: 3.5, peak: 30, diurnal: 5.5 }, anom_sd: 2.0, fine_sd: 0.3 },
  // 마투그로수 북부(소히주) · 우크라이나 중부(폴타바) · 중국 동북(하얼빈 · 창춘) — 가정
  sor: { unit: 'C', zone: { std: -4, dst: null }, lon: -55.7, clim: { mean: 25.5, amp: 1.5, peak: 290, diurnal: 6.0 }, anom_sd: 1.5, fine_sd: 0.3 },
  plt: { unit: 'C', zone: { std: 2, dst: 'EU' }, lon: 34.5, clim: { mean: 8.0, amp: 13.0, peak: 200, diurnal: 4.5 }, anom_sd: 4.0, fine_sd: 0.3 },
  hrb: { unit: 'C', zone: { std: 8, dst: null }, lon: 126.6, clim: { mean: 4.5, amp: 21.0, peak: 200, diurnal: 5.0 }, anom_sd: 3.5, fine_sd: 0.3 },
  cch: { unit: 'C', zone: { std: 8, dst: null }, lon: 125.2, clim: { mean: 6.0, amp: 19.0, peak: 200, diurnal: 5.5 }, anom_sd: 3.3, fine_sd: 0.3 },
  // 기온 도시 확대(12/1) — 하루 기온이 실제로 거래되는 도시들(가정한 기후값)
  mia: { unit: 'F', zone: { std: -5, dst: 'US' }, lon: -80.3, clim: { mean: 77.0, amp: 7.5, peak: 215, diurnal: 5.5 }, anom_sd: 3.5, fine_sd: 0.4 },
  aus: { unit: 'F', zone: { std: -6, dst: 'US' }, lon: -97.7, clim: { mean: 69.0, amp: 16.5, peak: 205, diurnal: 10.0 }, anom_sd: 6.5, fine_sd: 0.5 },
  lax: { unit: 'F', zone: { std: -8, dst: 'US' }, lon: -118.4, clim: { mean: 63.5, amp: 6.5, peak: 235, diurnal: 6.0 }, anom_sd: 4.0, fine_sd: 0.4 },
  den: { unit: 'F', zone: { std: -7, dst: 'US' }, lon: -104.7, clim: { mean: 51.0, amp: 22.0, peak: 200, diurnal: 13.0 }, anom_sd: 9.0, fine_sd: 0.6 },
  phl: { unit: 'F', zone: { std: -5, dst: 'US' }, lon: -75.2, clim: { mean: 56.5, amp: 22.0, peak: 202, diurnal: 8.0 }, anom_sd: 6.5, fine_sd: 0.45 },
  hou: { unit: 'F', zone: { std: -6, dst: 'US' }, lon: -95.3, clim: { mean: 71.0, amp: 14.5, peak: 205, diurnal: 9.0 }, anom_sd: 5.5, fine_sd: 0.45 },
  phx: { unit: 'F', zone: { std: -7, dst: null }, lon: -112.0, clim: { mean: 75.5, amp: 19.5, peak: 200, diurnal: 12.0 }, anom_sd: 4.5, fine_sd: 0.45 },
  sea: { unit: 'F', zone: { std: -8, dst: 'US' }, lon: -122.3, clim: { mean: 53.0, amp: 12.5, peak: 210, diurnal: 7.0 }, anom_sd: 4.5, fine_sd: 0.4 },
  sfo: { unit: 'F', zone: { std: -8, dst: 'US' }, lon: -122.4, clim: { mean: 58.0, amp: 5.5, peak: 250, diurnal: 6.0 }, anom_sd: 4.0, fine_sd: 0.4 },
  dca: { unit: 'F', zone: { std: -5, dst: 'US' }, lon: -77.0, clim: { mean: 59.0, amp: 21.5, peak: 202, diurnal: 8.0 }, anom_sd: 6.5, fine_sd: 0.45 },
  las: { unit: 'F', zone: { std: -8, dst: 'US' }, lon: -115.2, clim: { mean: 70.0, amp: 21.5, peak: 200, diurnal: 11.0 }, anom_sd: 5.0, fine_sd: 0.45 },
  ldn: { unit: 'C', zone: { std: 0, dst: 'EU' }, lon: 0.05, clim: { mean: 11.8, amp: 6.8, peak: 205, diurnal: 3.5 }, anom_sd: 2.8, fine_sd: 0.25 },
  muc: { unit: 'C', zone: { std: 1, dst: 'EU' }, lon: 11.8, clim: { mean: 9.5, amp: 9.5, peak: 200, diurnal: 4.5 }, anom_sd: 3.8, fine_sd: 0.3 },
  bjs: { unit: 'C', zone: { std: 8, dst: null }, lon: 116.5, clim: { mean: 13.0, amp: 15.5, peak: 200, diurnal: 5.5 }, anom_sd: 3.2, fine_sd: 0.3 },
  osa: { unit: 'C', zone: { std: 9, dst: null }, lon: 135.5, clim: { mean: 17.0, amp: 11.0, peak: 215, diurnal: 4.0 }, anom_sd: 2.6, fine_sd: 0.25 },
  yyz: { unit: 'C', zone: { std: -5, dst: 'US' }, lon: -79.6, clim: { mean: 8.8, amp: 13.5, peak: 202, diurnal: 4.5 }, anom_sd: 4.5, fine_sd: 0.3 },
  // 전지구 기온 편차(가정) — 눈금 0.01°C: 평균 +0.62°C(1991~2020 기준 꼴), 일교차 · 계절 없음, 하루하루 변동 0.09°C · 기억이 길다(mem), 예보는 평년 쪽으로 천천히(fc_tau)
  glb: { unit: 'C', zone: { std: 0, dst: null }, lon: 0, clim: { mean: 62, amp: 0, peak: 0, diurnal: 0 }, anom_sd: 9, fine_sd: 0.3, mem: 0.998, fc_tau: 20 },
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
  tyo47662: { region: 'tyo', offset: 0, day: 0, amp: 1, noise: 0 },
  sha58367: { region: 'sha', offset: 0, day: 0, amp: 1, noise: 0 },
  saar: { region: 'ros', offset: 0, day: 0, amp: 1, noise: 0 },
  sbcy: { region: 'cba', offset: 0, day: 0, amp: 1, noise: 0 },
  kdsm: { region: 'dsm', offset: 0, day: 0, amp: 1, noise: 0 },
  kpia: { region: 'pia', offset: 0, day: 0, amp: 1, noise: 0 },
  saco: { region: 'cor', offset: 0, day: 0, amp: 1, noise: 0 },
  sblo: { region: 'lon', offset: 0, day: 0, amp: 1, noise: 0 },
  a904: { region: 'sor', offset: 0, day: 0, amp: 1, noise: 0 },
  plt33506: { region: 'plt', offset: 0, day: 0, amp: 1, noise: 0 },
  hrb50953: { region: 'hrb', offset: 0, day: 0, amp: 1, noise: 0 },
  cch54161: { region: 'cch', offset: 0, day: 0, amp: 1, noise: 0 },
  kmdw: { region: 'chi', offset: 0.6, day: 0.3, amp: 1, noise: 0.5 },
  bjs54511: { region: 'bjs', offset: 0, day: 0, amp: 1, noise: 0 }, osa47772: { region: 'osa', offset: 0, day: 0, amp: 1, noise: 0 },
  kmia: { region: 'mia', offset: 0, day: 0, amp: 1, noise: 0 }, kaus: { region: 'aus', offset: 0, day: 0, amp: 1, noise: 0 }, klax: { region: 'lax', offset: 0, day: 0, amp: 1, noise: 0 },
  kden: { region: 'den', offset: 0, day: 0, amp: 1, noise: 0 }, kphl: { region: 'phl', offset: 0, day: 0, amp: 1, noise: 0 }, khou: { region: 'hou', offset: 0, day: 0, amp: 1, noise: 0 },
  kphx: { region: 'phx', offset: 0, day: 0, amp: 1, noise: 0 }, ksea: { region: 'sea', offset: 0, day: 0, amp: 1, noise: 0 }, ksfo: { region: 'sfo', offset: 0, day: 0, amp: 1, noise: 0 },
  kdca: { region: 'dca', offset: 0, day: 0, amp: 1, noise: 0 }, klas: { region: 'las', offset: 0, day: 0, amp: 1, noise: 0 },
  eglc: { region: 'ldn', offset: 0, day: 0, amp: 1, noise: 0 }, rjtt: { region: 'tyo', offset: 0.5, day: 0.2, amp: 0.95, noise: 0.3 }, eddm: { region: 'muc', offset: 0, day: 0, amp: 1, noise: 0 }, cyyz: { region: 'yyz', offset: 0, day: 0, amp: 1, noise: 0 },
  glb_era5: { region: 'glb', offset: 0, day: 0, amp: 1, noise: 0.6 }, glb_giss: { region: 'glb', offset: 66, day: 0, amp: 1, noise: 0.8 }, glb_noaa: { region: 'glb', offset: 69, day: 0, amp: 1, noise: 0.8 },
};
// 예보지수 시뮬레이션의 지점 편향(가정) — 보정이 배워야 할 것
// peak_miss = 낮 최고 쪽 편향, trough_miss = 밤 최저 쪽 편향(가정)
const MODEL_BIAS = { knyc: { bias: -0.6, peak_miss: -0.6, trough_miss: 0.5 }, klga: { bias: 0.9, peak_miss: 0, trough_miss: 0 }, nyc_grid: { bias: 0.2, peak_miss: 0, trough_miss: 0 }, kmsp: { bias: 0.4, peak_miss: 0, trough_miss: 0.8 }, kord: { bias: -0.5, peak_miss: 0, trough_miss: 0.4 }, kbos: { bias: 0.3, peak_miss: -0.3, trough_miss: 0 }, katl: { bias: 0.6, peak_miss: 0, trough_miss: 0.3 }, kdfw: { bias: -0.4, peak_miss: -0.5, trough_miss: 0 }, lfpb: { bias: -0.4, peak_miss: -0.3, trough_miss: 0 }, tyo47662: { bias: 0.2, peak_miss: 0, trough_miss: 0.3 }, sha58367: { bias: -0.3, peak_miss: -0.2, trough_miss: 0 }, saar: { bias: 0.3, peak_miss: -0.4, trough_miss: 0 }, sbcy: { bias: -0.2, peak_miss: -0.3, trough_miss: 0.2 }, kdsm: { bias: 0.5, peak_miss: 0, trough_miss: 0.6 }, kpia: { bias: -0.3, peak_miss: -0.2, trough_miss: 0.3 }, saco: { bias: 0.4, peak_miss: -0.3, trough_miss: 0 }, sblo: { bias: -0.3, peak_miss: -0.2, trough_miss: 0.2 }, a904: { bias: -0.2, peak_miss: -0.3, trough_miss: 0.2 }, plt33506: { bias: 0.4, peak_miss: 0, trough_miss: 0.5 }, hrb50953: { bias: -0.5, peak_miss: 0, trough_miss: 0.7 }, cch54161: { bias: 0.3, peak_miss: -0.2, trough_miss: 0.4 } };
Object.assign(MODEL_BIAS, { glb_era5: { bias: 0.6, peak_miss: 0, trough_miss: 0 }, glb_giss: { bias: 0.9, peak_miss: 0, trough_miss: 0 }, glb_noaa: { bias: -0.7, peak_miss: 0, trough_miss: 0 }, bjs54511: { bias: -0.4, peak_miss: 0, trough_miss: 0.5 }, osa47772: { bias: 0.2, peak_miss: 0, trough_miss: 0.2 }, kmdw: { bias: -0.4, peak_miss: 0, trough_miss: 0.4 }, kmia: { bias: 0.3, peak_miss: -0.2, trough_miss: 0 }, kaus: { bias: -0.5, peak_miss: -0.4, trough_miss: 0 }, klax: { bias: 0.6, peak_miss: 0.5, trough_miss: 0 },
  kden: { bias: -0.7, peak_miss: -0.5, trough_miss: 0.6 }, kphl: { bias: 0.4, peak_miss: 0, trough_miss: 0.3 }, khou: { bias: -0.3, peak_miss: -0.3, trough_miss: 0 }, kphx: { bias: 0.5, peak_miss: 0.4, trough_miss: 0 },
  ksea: { bias: -0.4, peak_miss: 0, trough_miss: 0.3 }, ksfo: { bias: 0.7, peak_miss: 0.6, trough_miss: 0 }, kdca: { bias: 0.3, peak_miss: -0.3, trough_miss: 0 }, klas: { bias: -0.4, peak_miss: -0.3, trough_miss: 0.4 },
  eglc: { bias: 0.3, peak_miss: 0.2, trough_miss: 0 }, rjtt: { bias: -0.2, peak_miss: 0, trough_miss: 0.2 }, eddm: { bias: -0.4, peak_miss: -0.2, trough_miss: 0.3 }, cyyz: { bias: 0.3, peak_miss: 0, trough_miss: 0.4 } });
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
    const r = rng('truth:' + rk), a = new Float64Array(n), phi = Math.pow(R.mem || 0.985, 1 / 12);
    let x = r.g() * R.anom_sd, ampf = 1;
    // 미국 지역들은 큰 날씨 흐름을 일부 함께 나눈다(가중 지수의 분산이 너무 작아지지 않게) — 공통 성분 + 지역 성분
    const cr = ['nyc', 'msp', 'chi', 'bos', 'atl', 'dfw'].includes(rk) ? 0.45 : 0, rc = rng('truth:us-common');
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
    const lead = (t - issuedAt) / 864e5, rr = Math.exp(-lead / (R.fc_tau || 8)), se = s0 + s1 * lead;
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
const DAYX = { F: ['F_int', 'F_int'], C: ['C_tenth', 'C_tenth'] };
function dailyAvg(loc, date) {
  const R = REGIONS[LOCATIONS[loc].region], win = windowFor(R.zone, 'local_standard_time', date), p = finePath(loc), ch = DAYX[R.unit][0];
  return Math.round(((measure({ measurement: 'official_daily_max', report_chain: ch }, p, win) + measure({ measurement: 'official_daily_min', report_chain: ch }, p, win)) / 2) * 100) / 100;
}

// ── 강수 · 적설(가정) ── 비 오는 날 확률 · 비 오는 날 평균 양은 계절 코사인(단위: 미국 = 0.01 in, 그 밖 = mm)
// 비 온 날끼리 이어지는 경향(지속 0.3), 양은 감마(모양 0.8), 마른 날의 일부는 「미량」(기후보고는 0 으로 셈)
const PRECIP = {
  nyc: { unit: 'in100', wet: [0.33, 0.02, 120], amt: [30, 6, 230] }, chi: { unit: 'in100', wet: [0.31, 0.04, 150], amt: [26, 8, 200] },
  msp: { unit: 'in100', wet: [0.28, 0.08, 170], amt: [20, 12, 200] }, bos: { unit: 'in100', wet: [0.34, 0.02, 120], amt: [32, 4, 230] },
  atl: { unit: 'in100', wet: [0.30, 0.04, 200], amt: [42, 6, 60] }, dfw: { unit: 'in100', wet: [0.21, 0.05, 130], amt: [50, 15, 140] },
  ros: { unit: 'mm', wet: [0.24, 0.07, 20], amt: [11, 4, 20] }, cba: { unit: 'mm', wet: [0.33, 0.30, 15], amt: [11, 3, 15] },
  dsm: { unit: 'in100', wet: [0.24, 0.06, 170], amt: [30, 10, 180] }, pia: { unit: 'in100', wet: [0.28, 0.05, 150], amt: [32, 8, 170] },
  cor: { unit: 'mm', wet: [0.20, 0.13, 15], amt: [12, 4, 15] }, lon: { unit: 'mm', wet: [0.35, 0.12, 15], amt: [12, 3, 15] },
  sor: { unit: 'mm', wet: [0.36, 0.30, 15], amt: [12, 3, 15] }, plt: { unit: 'mm', wet: [0.38, 0.02, 200], amt: [4, 1, 190] },
  hrb: { unit: 'mm', wet: [0.25, 0.17, 200], amt: [5, 4, 200] }, cch: { unit: 'mm', wet: [0.26, 0.17, 200], amt: [6, 5, 200] },
};
const seas = (a, d) => a[0] + a[1] * Math.cos((2 * Math.PI * (d - a[2])) / 365);
const P_START = '2026-09-01', P_DAYS = 140;
let PRCP = null;
function gamma(r, k, mean) {      // Marsaglia–Tsang(모양 < 1 은 끌어올림)
  const kk = k < 1 ? k + 1 : k, d = kk - 1 / 3, c = 1 / Math.sqrt(9 * d);
  let v; for (;;) { let x; do { x = r.g(); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = r.u(); if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) break; }
  let g = d * v; if (k < 1) g *= Math.pow(r.u(), 1 / k);
  return (g * mean) / k;
}
function precipTruth() {
  if (PRCP) return PRCP;
  PRCP = {};
  for (const [rk, P] of Object.entries(PRECIP)) {
    const r = rng('prcp:' + rk), days = {}; let wetPrev = false;
    for (let i = 0; i < P_DAYS; i++) {
      const date = new Date(Date.parse(P_START + 'T00:00:00Z') + i * 864e5).toISOString().slice(0, 10), dy = doy(Date.parse(date));
      const p = Math.min(0.95, Math.max(0.01, seas(P.wet, dy))), pww = p + 0.3 * (1 - p), pdw = (p * (1 - pww)) / (1 - p);
      const wet = r.u() < (wetPrev ? pww : pdw); wetPrev = wet;
      const amt = wet ? Math.max(1, Math.round(gamma(r, 0.8, Math.max(1, seas(P.amt, dy))))) : 0;
      days[date] = { wet, amt, trace: !wet && r.u() < 0.25, clim_p: p, clim_amt: Math.max(1, seas(P.amt, dy)) };
    }
    PRCP[rk] = { unit: P.unit, days };
  }
  return PRCP;
}
const regionOf = (loc) => LOCATIONS[loc].region;
// 기후보고식 하루 강수(측정 단위 정수, 미량 = 0) · 하루 적설(0.1 in 단위, 하루 평균 33°F 이하 = 10:1, 33~36°F = 5:1)
function observedPrecip(loc, date) { const d = precipTruth()[regionOf(loc)].days[date]; return d ? d.amt : null; }
function snowRatio(avgF) { return avgF <= 33 ? 10 : avgF <= 36 ? 5 : 0; }
function observedSnow(loc, date) { const a = observedPrecip(loc, date); if (a === null) return null; return Math.round((a / 10) * snowRatio(dailyAvg(loc, date))); }

// 강수 예보지수(시뮬레이션): 날마다 「강수 있음(미량 포함) 확률」과 비 오는 날 예상 양 — 리드타임이 길수록 기후값 쪽으로
// 지난 날은 관측(pop 0/1, 양 = 관측)
const logit = (p) => Math.log(p / (1 - p)), sigm = (x) => 1 / (1 + Math.exp(-x));
function basePrecip(loc, issuedAt, dates) {
  const T = precipTruth()[regionOf(loc)], r = rng(`bprcp:${loc}:${issuedAt}`), zone = REGIONS[regionOf(loc)].zone;
  return dates.map((date) => {
    const d = T.days[date], end = windowFor(zone, 'local_standard_time', date)[1];
    if (!d) return { date, pop: 0.3, amt: 20 };
    if (end <= issuedAt) return { date, pop: d.wet || d.trace ? 1 : 0, amt: Math.max(1, d.amt), past: true };
    const lead = Math.max(0, (Date.parse(date + 'T12:00:00Z') - issuedAt) / 864e5), rr = Math.exp(-lead / 2.5);
    const anyClim = d.clim_p + 0.25 * (1 - d.clim_p);
    const z = rr * ((d.wet || d.trace) ? 2.4 : -2.4) + 0.8 * r.g();
    const amt = Math.exp(rr * Math.log(Math.max(1, d.wet ? d.amt : d.clim_amt)) + (1 - rr) * Math.log(d.clim_amt) + 0.35 * r.g());
    return { date, pop: Math.min(0.99, Math.max(0.01, sigm(logit(anyClim) + z))), amt: Math.max(1, amt) };
  });
}
function climPrecip(loc, dates) {
  const T = precipTruth()[regionOf(loc)];
  return dates.map((date) => { const d = T.days[date] || { clim_p: 0.3, clim_amt: 20 }; return { date, pop: d.clim_p + 0.25 * (1 - d.clim_p), amt: d.clim_amt }; });
}

module.exports = { dailyAvg, observedPrecip, observedSnow, basePrecip, climPrecip, snowRatio, precipUnit: (loc) => precipTruth()[regionOf(loc)].unit, REGIONS, LOCATIONS, MODEL_BIAS, API_SD_FACTOR, truth, truthAt, baseForecast, climForecast, observe, revisions, zoneOf: (loc) => REGIONS[LOCATIONS[loc].region].zone, offsetAt };
