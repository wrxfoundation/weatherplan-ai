'use strict';
// Weather Data Market(weathermarket.io) API → 예보 · 판정 관측 입력. 12/7 공개 응답 · 402 안내문 기준(실제 유료 응답은 열쇠를 받은 뒤 확인).
//   GET /api/v1/forecast?city=            무료 3일(합의값 · nSources) · 유료면 16일 + 시간별
//   GET /api/v1/station/{icao}/daily      유료 — 지점의 지방 하루 확정 기록(METAR 극값 · finality.settleable)
//   GET /api/v1/forecast-watch/report     공개 — 출처별 · 지점별 오차(MAE · 편향 · ±1°C 비율) = 보정의 출발값(prior)
// 인증(둘 중 하나 · 환경변수에만): WDM_SUB_TOKEN → 'Authorization: Bearer wdm_sub_…'(산 도시는 무제한) · WDM_API_KEY → 'x-api-key: wdm_key_…'(호출당 과금)
// 이용 조건(402 안내 · /terms 7-a 요지 — 계약 전에 원문 확인):
//   무료 응답을 모아 기록으로 쌓거나 · 피드 · API · 자료로 재배포 · 판정값처럼 보이게 하는 것은 안 된다 → 무료 자리로는 운영하지 않는다.
//   호출당 과금 열쇠는 「자기 고객에게 다시 내보내는 용도」로 안내돼 있다. 그래도 우리는 원자료를 그대로 넘기지 않고 확률(가공물)만 낸다.
// 열쇠 · 토큰은 저장소 · 로그 · 응답에 남기지 않는다.
const BASE = 'https://weathermarket.io/api/v1';
const PRICE_PER_CALL_USD = 0.04;      // 402 안내문(12/7) — 바뀌면 여기 한 곳

const urls = {
  forecast: (city) => `${BASE}/forecast?city=${encodeURIComponent(city)}`,
  daily: (icao) => `${BASE}/station/${encodeURIComponent(String(icao).toUpperCase())}/daily`,
  report: (icao) => `${BASE}/forecast-watch/report${icao ? `?icao=${encodeURIComponent(String(icao).toUpperCase())}` : ''}`,
};

function authHeaders(env = process.env) {
  const h = { Accept: 'application/json' };
  if (env.WDM_SUB_TOKEN) h.Authorization = `Bearer ${env.WDM_SUB_TOKEN}`;
  else if (env.WDM_API_KEY) h['x-api-key'] = env.WDM_API_KEY;
  return h;
}
const mode = (env = process.env) => (env.WDM_SUB_TOKEN ? 'subscription' : env.WDM_API_KEY ? 'metered' : 'none');

// Forecast Watch 보고 → 출처별 { n, bias, mae, within1, sigma } (lead 별). kind = 'Tmax' | 'Tmin'
function skillOf(report, { lead = 1, kind = 'Tmax' } = {}) {
  const { sigmaFromMae } = require('../engine/stationcal');
  const out = {};
  for (const s of (report && report.sources) || []) {
    if (s.status !== 'scored') continue;
    const L = (s.leads || []).find((x) => x.lead === lead); if (!L || !L.n) continue;
    const mae = L['mae' + kind], bias = L['bias' + kind]; if (!Number.isFinite(mae)) continue;
    out[s.source] = { label: s.label, n: L.n, mae, bias: Number.isFinite(bias) ? bias : 0, within1: L['within1' + kind] == null ? null : L['within1' + kind], sigma: sigmaFromMae(mae, bias || 0) };
  }
  return out;
}

// 지점 보고(?icao=)의 출처별 값 → combine() 의 prior 꼴 { src: { bias, sigma } }. 지점 표본이 없는 출처는 네트워크 값으로
function priorsFor(stationReport, networkReport, opt) {
  const st = skillOf(stationReport, opt), net = networkReport ? skillOf(networkReport, opt) : {};
  const out = {};
  for (const s of new Set([...Object.keys(net), ...Object.keys(st)])) out[s] = st[s] ? { bias: st[s].bias, sigma: st[s].sigma, n: st[s].n } : { bias: net[s].bias, sigma: net[s].sigma, n: 0 };
  return out;
}

// 유료 일 기록 응답 → [{ date, tmax, tmin, settleable }] — 실제 꼴은 열쇠를 받은 뒤 확인한다(여러 꼴을 받아 둔다)
function dailyRows(json) {
  const arr = (json && (json.days || json.daily || json.rows || json.data || (Array.isArray(json) ? json : null))) || [];
  return arr.map((x) => ({ date: x.date || x.day || x.stationDay, tmax: num(x.tmax ?? (x.actual && x.actual.tmax)), tmin: num(x.tmin ?? (x.actual && x.actual.tmin)),
    settleable: x.settleable ?? (x.finality ? x.finality.settleable : undefined) }))
    .filter((r) => r.date && (Number.isFinite(r.tmax) || Number.isFinite(r.tmin)));
}
const num = (v) => (v == null || v === '' ? NaN : Number(v));

// 한 달 자료 비용(호출당 과금 기준). 도시 × 하루 회차 × 회차마다 부르는 길 수 × 30
function monthlyCost({ cities, cyclesPerDay = 4, callsPerCycle = 1, dailyCallsPerCity = 1, reportCallsPerDay = 1, price = PRICE_PER_CALL_USD } = {}) {
  const perDay = cities * (cyclesPerDay * callsPerCycle + dailyCallsPerCity) + reportCallsPerDay;
  return { calls_per_day: perDay, calls_per_month: perDay * 30, usd_per_month: Math.round(perDay * 30 * price * 100) / 100 };
}

async function get(url, env = process.env) {
  const r = await fetch(url, { headers: authHeaders(env) });
  if (r.status === 402) throw new Error('weathermarket 402 — 유료 자료(열쇠 · 구독 필요)');
  if (!r.ok) throw new Error(`weathermarket ${r.status}`);
  return r.json();
}

module.exports = { BASE, PRICE_PER_CALL_USD, urls, authHeaders, mode, skillOf, priorsFor, dailyRows, monthlyCost, get };
