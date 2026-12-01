'use strict';
// 발행 지문: 정규화 JSON → SHA-256. 지문 자신(fingerprint_sha256)과 공개 기록 자리(ledger_ref)는 빼고 계산한다(README 9절).
const crypto = require('crypto');

const EXCLUDE = new Set(['fingerprint_sha256', 'ledger_ref']);

// 키를 사전순으로 정렬하고 공백 없이 쓴다. 숫자는 JSON 표기 그대로. undefined 는 넣지 않는다
function canonical(v) {
  if (v === null || typeof v !== 'object') {
    if (typeof v === 'number' && !Number.isFinite(v)) throw new Error('유한한 숫자만 지문에 넣는다');
    return JSON.stringify(v);
  }
  if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
  return '{' + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + canonical(v[k])).join(',') + '}';
}

function issuanceBody(iss) {
  const o = {};
  for (const k of Object.keys(iss)) if (!EXCLUDE.has(k)) o[k] = iss[k];
  return o;
}

const sha256 = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const fingerprint = (iss) => sha256(canonical(issuanceBody(iss)));
const verifyFingerprint = (iss) => typeof iss.fingerprint_sha256 === 'string' && iss.fingerprint_sha256 === fingerprint(iss);

module.exports = { canonical, issuanceBody, fingerprint, verifyFingerprint, sha256 };
