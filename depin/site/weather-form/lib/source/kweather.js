'use strict';
// 케이웨더 날씨 API(api.kweather.co.kr) → 예보지수 어댑터의 「예보」 부분. 문서(12/1 열람) 기준:
//   모델 예보(위경도 한 점): GET https://apigw.kweather.co.kr/kw-point-{gfs|g512|ifs}?lat=&lon=   헤더 Kweather-Api-Key
//     gfs  = NOAA GFS 0.25° · 10일(5일까지 1시간, 그 뒤 3시간) · 하루 4회
//     g512 = 기상청 KIM 전지구 · 10일 3시간 · 하루 4회
//     ifs  = ECMWF IFS · 약 15일(6일까지 3시간, 그 뒤 6시간) · 하루 2회
//   변수: temperature · precipitation · precipitationProbability · windSpeed … / 응답에 issuedAt(모델 계산 시각)
// 이 API 가 주지 않는 것(따로 구한다): 앙상블 · 불확실성(→ 모델끼리 벌어진 정도 + 우리 보정으로 만든다) · 평년(→ lib/source/normals.js) · 판정 지점 관측(→ 공개 기후보고 · METAR).
// 열쇠는 환경변수 KWEATHER_API_KEY(저장소 · 로그에 두지 않는다). 응답의 정확한 시간 필드 이름은 실제 응답으로 확인한 뒤 seriesOf 를 맞춘다.
const H = 36e5;
const MODELS = { gfs: { days: 10, runs: 4 }, g512: { days: 10, runs: 4 }, ifs: { days: 15, runs: 2 },
  // AI 예보(NVIDIA Earth-2 FourCastNet v3 앙상블 평균 · 전지구 0.25° · 60일 · 6시간 간격 · 하루 1회 — 12/1 문서. 6시간 간격이라 하루 최고 · 최저에는 못 쓰고, 하루 평균 · 기간 합계(도일)의 16~60일 구간에 쓴다)
  'fcn3-gfs': { days: 60, runs: 1, stepH: 6, daily_mean_only: true }, 'fcn3-kim': { days: 60, runs: 1, stepH: 6, daily_mean_only: true } };
const BASE = 'https://apigw.kweather.co.kr';
const pointUrl = (model, lat, lon) => `${BASE}/kw-point-${model}?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`;
const headers = (key) => ({ 'Kweather-Api-Key': key, Accept: 'application/json' });

// 응답 → [{ t(ms), temperature(°C), pop(0~1), precip }]
// ① 포인트 예보 문서의 꼴(12/1 kw-point-fcn3-gfs 문서): { error:"0", data:{ timeZone:9, tm:["YYYYMMDDHH",…], tmp:[…], apcp:[…], ws:[…], wd:[…] } } — tm 은 timeZone 시각(9 = 한국 시간)
// ② 가이드 예시의 꼴(timelines.hourly[] 등)도 받아 둔다 — 실제 응답으로 확인되면 안 쓰는 쪽을 지운다
function seriesOf(json) {
  const d = json && json.data;
  if (d && Array.isArray(d.tm) && Array.isArray(d.tmp)) {
    const tz = Number.isFinite(d.timeZone) ? d.timeZone : 9;
    return d.tm.map((s, k) => ({ t: Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +s.slice(8, 10)) - tz * H, temperature: Number(d.tmp[k]), pop: null, precip: d.apcp && d.apcp[k] != null ? Number(d.apcp[k]) : null }))
      .filter((x) => Number.isFinite(x.t) && Number.isFinite(x.temperature));
  }
  const arr = (json && ((json.timelines && (json.timelines.hourly || json.timelines.steps)) || json.forecast || json.data || json.items)) || [];
  return arr.map((x) => ({ t: Date.parse(x.time || x.validAt || x.validTime || x.datetime || x.startTime), temperature: Number(x.temperature),
    pop: x.precipitationProbability == null ? null : Number(x.precipitationProbability) / (Number(x.precipitationProbability) > 1 ? 100 : 1), precip: x.precipitation == null ? null : Number(x.precipitation) }))
    .filter((x) => Number.isFinite(x.t) && Number.isFinite(x.temperature));
}

// 한 모델 시계열(1 · 3 · 6시간 간격)을 정시 값으로(선형 보간)
function hourly(series, fromMs, toMs) {
  const s = series.slice().sort((a, b) => a.t - b.t), out = [];
  let k = 0;
  for (let t = fromMs; t <= toMs; t += H) {
    while (k < s.length - 2 && s[k + 1].t < t) k++;
    const a = s[k], b = s[k + 1];
    if (!a || !b || t < a.t || t > b.t) { out.push(a && Math.abs(a.t - t) < 1 ? a.temperature : null); continue; }
    out.push(a.temperature + ((b.temperature - a.temperature) * (t - a.t)) / (b.t - a.t));
  }
  return out;
}

// 여러 모델 → 발행 엔진이 받는 모양 { t0, step, mean[], sd[] }.
//   mean = 그 시각에 값이 있는 모델의 (가중) 평균
//   sd   = max(리드타임별 바닥값, 모델끼리 벌어진 정도 × spreadFactor) — 앙상블이 없으므로 바닥값이 주가 되고, 실제 오차 크기는 주간 보정(calibrate.js)이 배운다
//   unit 'F' 면 °C → °F 로 바꾼다(미국 정의)
function blend(models, { issuedAt, fromMs, toMs, unit = 'C', weights = {}, floor = (leadH) => 0.9 + 0.012 * leadH, spreadFactor = 1.3 } = {}) {
  const names = Object.keys(models).filter((m) => models[m] && models[m].length), grids = names.map((m) => hourly(models[m], fromMs, toMs));
  const n = Math.floor((toMs - fromMs) / H) + 1, mean = [], sd = [], used = [];
  const conv = (c) => (unit === 'F' ? c * 1.8 + 32 : c), scale = unit === 'F' ? 1.8 : 1;
  for (let i = 0; i < n; i++) {
    let sw = 0, sx = 0; const vals = [];
    names.forEach((m, j) => { const v = grids[j][i]; if (v === null || !Number.isFinite(v)) return; const w = weights[m] || 1; sw += w; sx += w * v; vals.push(v); });
    if (!vals.length) { mean.push(null); sd.push(null); used.push(0); continue; }
    const mu = sx / sw, spread = vals.length > 1 ? Math.sqrt(vals.reduce((a, v) => a + (v - mu) ** 2, 0) / (vals.length - 1)) : 0;
    const leadH = Math.max(0, (fromMs + i * H - issuedAt) / H);
    mean.push(Math.round(conv(mu) * 100) / 100); sd.push(Math.round(Math.max(floor(leadH), spread * spreadFactor) * scale * 100) / 100); used.push(vals.length);
  }
  return { t0: fromMs, step: H, mean, sd, models: names, used };
}

// 하루 호출 수 어림: 지점 수 × 모델마다 하루 계산 횟수(한 번 부르면 그 모델의 전체 기간이 온다)
const callsPerDay = (points, models = ['gfs', 'g512', 'ifs']) => Object.fromEntries(models.map((m) => [m, points * MODELS[m].runs]));

async function fetchPoint(model, lat, lon, key = process.env.KWEATHER_API_KEY) {
  if (!key) throw new Error('KWEATHER_API_KEY 가 없다');
  const r = await fetch(pointUrl(model, lat, lon), { headers: headers(key) });
  if (!r.ok) throw new Error(`kw-point-${model} ${r.status}`);
  const j = await r.json();
  if (j && j.error !== undefined && String(j.error) !== '0') throw new Error(`kw-point-${model}: ${j.message || j.error}`);      // error 1 = 「해당 좌표 주변에 데이터가 없습니다」 등
  return { issuedAt: j.issuedAt || null, series: seriesOf(j) };
}
// 6시간 간격 예보 → 지방 날짜별 하루 평균(도일용). 하루에 값이 3개 미만이면 뺀다
function dailyMeans(series, stdOffsetH) {
  const by = new Map();
  for (const x of series) { const day = new Date(x.t + stdOffsetH * H).toISOString().slice(0, 10); (by.get(day) || by.set(day, []).get(day)).push(x.temperature); }
  return [...by.entries()].filter(([, v]) => v.length >= 3).map(([date, v]) => ({ date, mean: Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 100) / 100, n: v.length }));
}
module.exports = { MODELS, pointUrl, headers, seriesOf, hourly, blend, callsPerDay, fetchPoint, dailyMeans };
