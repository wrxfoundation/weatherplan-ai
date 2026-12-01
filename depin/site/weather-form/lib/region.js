'use strict';
// 지역판 판정(README 4절 · 8절). 1차: x-vercel-ip-country 헤더 + 거주국 신고(쿠키 wf_res).
//   · 둘 중 하나라도 KR → 한국판
//   · 그 밖에는 두 신호 가운데 더 엄격한 판(REGION_PRECEDENCE 앞쪽). 그래서 US 판은 두 신호가 모두 US(또는 신고 없음)일 때만
//   · 아무 신호도 없으면 OTHER(날씨 층 기본, 계약 연결 없음)
// 차단만으로 면책된다고 가정하지 않는다 — 응답 자체를 판에 맞게 걸러 보낸다(lib/http.js).
const EU = new Set(['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'GB', 'IS', 'LI', 'NO', 'CH']);
const REGIONS = ['KR', 'US', 'EU', 'SG', 'OTHER'];

function bucket(cc) {
  if (!cc) return null;
  const c = String(cc).trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(c)) return null;
  if (c === 'KR' || c === 'US' || c === 'SG') return c;
  return EU.has(c) ? 'EU' : 'OTHER';
}

function resolve(ipCountry, declared, precedence) {
  const a = bucket(ipCountry), b = bucket(declared);
  if (a === 'KR' || b === 'KR') return 'KR';
  const c = [a, b].filter(Boolean);
  if (!c.length) return 'OTHER';
  const rank = (r) => { const i = precedence.indexOf(r); return i < 0 ? -1 : i; };      // 목록에 없으면 가장 엄격하게 본다
  return c.sort((x, y) => rank(x) - rank(y))[0];
}

// 판마다 열리는 층
function layers(region, cfg) {
  return {
    contract: !!cfg.CONTRACT_LAYER && region === 'US',
    // 도일 화면은 2단계(P1) — 1차 빌드에는 화면이 없다. 한국판은 KR_DEGREE_DAY 가 켜져야 열 수 있다
    degree_day_allowed: region !== 'KR' || !!cfg.KR_DEGREE_DAY,
  };
}

function parseCookies(h) {
  const out = {};
  String(h || '').split(';').forEach((p) => { const i = p.indexOf('='); if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); });
  return out;
}

module.exports = { REGIONS, EU, bucket, resolve, layers, parseCookies };
