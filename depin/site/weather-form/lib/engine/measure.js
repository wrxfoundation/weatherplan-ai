'use strict';
// 측정 모형 — 「판정 자료가 찍을 숫자 하나」를 만드는 규칙. 시뮬레이션의 참값에도, 예보 엔진의 표본 경로에도 같은 함수를 쓴다.
//   official_daily_max  : 연속 관측의 하루 최고(공식 기후보고). 시간별 경로만 있으면 시간 사이 최고 초과분(excess)을 더한다
//   hourly_report_max   : 정해진 분(예: 매시 51분)의 정기 관측 보고값을 보고 해상도대로 바꾼 뒤 그 하루 최고
//   grid_analysis_max   : 격자 분석(매시 정각)의 하루 최고
// 보고 해상도(report_chain)
//   F_int        : °F 정수(반올림 = 0.5 올림)
//   C_tenth_to_F_int : °C 소수 첫째 자리 → °F 로 바꿔 정수
//   C_whole      : °C 정수
//   F_tenth / C_tenth : 소수 첫째 자리
const half = (x) => Math.floor(x + 0.5);
const CHAINS = {
  F_int: (x) => half(x),
  C_tenth_to_F_int: (x) => { const c = half(((x - 32) * 5) / 9 * 10) / 10; return half(c * 9 / 5 + 32); },
  C_whole: (x) => half(x),
  F_tenth: (x) => half(x * 10) / 10,
  C_tenth: (x) => half(x * 10) / 10,
};
const chain = (name) => { const f = CHAINS[name]; if (!f) throw new Error('알 수 없는 report_chain: ' + name); return f; };

// 시간별 경로 { t0: 첫 정시(UTC ms), step: ms, v: [...] } 에서 임의 시각 값(선형 보간)
function at(path, ms) {
  const x = (ms - path.t0) / path.step, i = Math.floor(x);
  if (i < 0) return path.v[0];
  if (i >= path.v.length - 1) return path.v[path.v.length - 1];
  const f = x - i; return path.v[i] * (1 - f) + path.v[i + 1] * f;
}

// 하루 안의 보고 시각들
function reportTimes(win, minutes) {
  const out = [], H = 3600e3;
  for (let h = Math.floor(win[0] / H) * H; h < win[1]; h += H) for (const m of minutes) { const t = h + m * 60e3; if (t >= win[0] && t < win[1]) out.push(t); }
  return out;
}

// 하나의 경로 → 판정 숫자. lock = { at, so_far } 이면 그 시각 전은 이미 관측된 값(so_far)으로 본다(관측 잠금)
function measure(def, path, win, opt) {
  const o = opt || {}, f = chain(def.report_chain), lock = o.lock;
  const from = lock ? Math.max(win[0], lock.at) : win[0];
  let mx = -Infinity;
  if (def.measurement === 'official_daily_max') {
    if (path.fine) { for (let t = from; t < win[1]; t += path.fine.step) mx = Math.max(mx, at(path.fine, t)); }
    else { for (const t of reportTimes([from, win[1]], [0])) mx = Math.max(mx, at(path, t)); mx += o.excess || 0; }
  } else if (def.measurement === 'hourly_report_max') {
    for (const t of reportTimes([from, win[1]], def.report_minutes)) mx = Math.max(mx, f(at(path, t)));
  } else if (def.measurement === 'grid_analysis_max') {
    for (const t of reportTimes([from, win[1]], [0])) mx = Math.max(mx, f(at(path, t)));
  } else throw new Error('알 수 없는 measurement: ' + def.measurement);
  if (lock && Number.isFinite(lock.so_far)) mx = Math.max(mx, lock.so_far);
  return f(mx);
}

module.exports = { measure, at, reportTimes, chain, CHAINS, half };
