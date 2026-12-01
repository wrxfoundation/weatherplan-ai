'use strict';
// 고정 문구. 면책 줄은 README 3절 11 그대로 — 한 글자도 바꾸지 않는다(빌드 관문이 정확히 같은지 본다).

const DISCLAIMER = {
  ko: '이 정보는 날씨 확률 정보입니다. 투자 · 거래 · 베팅 권유가 아니며, 과거 성적은 미래를 보장하지 않습니다. 이 정보를 써서 내린 판단과 그 결과는 이용자 본인의 책임입니다.',
  en: 'Weather probability information only. Not investment, trading or betting advice. Past skill does not guarantee future results. You are responsible for decisions you make with this information.',
};

// 표기(기상법): 「확률 예보(기상예보업 등록 사업자)」 — 운영 법인이 정해지면 확정
const LABEL = {
  ko: '확률 예보(기상예보업 등록 사업자)',
  en: 'Probabilistic forecast (registered weather forecasting business)',
};

// 계약 연결 층 글(미국판 · CONTRACT_LAYER=on 에서만 서버가 실어 보낸다). 정적 파일에는 이 낱말들이 없다
const CONTRACT_UI = {
  column: 'Contract link (US edition)',
  note: 'Links an exchange contract name to the observation definition it settles on. No direction, price or advice.',
  unverified: 'sample · not yet checked against exchange rules',
};

// 예측시장 관련 낱말 — 계약 연결 층이 닫힌 판의 응답에 하나라도 있으면 서버가 응답을 막는다(관문 5 와 같은 목록)
const MARKET_TERMS = [/kalshi/i, /polymarket/i, /forecastex/i, /예측\s*시장/, /이벤트\s*계약/, /계약\s*연결/,
  /prediction\s*market/i, /event\s*contract/i, /contract\s*link/i];

module.exports = { DISCLAIMER, LABEL, CONTRACT_UI, MARKET_TERMS };
