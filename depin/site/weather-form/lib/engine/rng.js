'use strict';
// 고정 씨앗 난수(같은 입력 → 같은 발행). mulberry32 + 박스-뮬러
const crypto = require('crypto');
function seedOf(s) { return crypto.createHash('sha256').update(String(s)).digest().readUInt32LE(0); }
function rng(seed) {
  let s = (typeof seed === 'number' ? seed : seedOf(seed)) >>> 0, spare = null;
  const u = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const g = () => {
    if (spare !== null) { const v = spare; spare = null; return v; }
    let a = 0; while (a === 0) a = u();
    const r = Math.sqrt(-2 * Math.log(a)), th = 2 * Math.PI * u();
    spare = r * Math.sin(th); return r * Math.cos(th);
  };
  return { u, g, exp: (mean) => -mean * Math.log(1 - u() || 1e-12) };
}
module.exports = { rng, seedOf };
