'use strict';
// 0단계 내부판 열쇠(운용현황판 lib/admin.js 방식을 줄인 것). 비밀번호는 환경변수 ADMIN_PASSWORD 에만 둔다 — 저장소 · 로그에 넣지 않는다.
// 비밀번호가 없으면 아무도 열 수 없다(닫힌 채로 둔다). 맞히면 서버가 서명한 열쇠(24시간)를 주고, 화면은 Authorization: Bearer 로 보낸다.
const crypto = require('crypto');

const HOURS = 24;
const pw = () => String(process.env.ADMIN_PASSWORD || '');
const set = () => !!pw();
const signKey = () => crypto.createHash('sha256').update('weather-form-admin|' + pw()).digest();
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();

function check(p) {
  p = String(p || '');
  if (!set() || !p || p.length > 200) return false;
  return crypto.timingSafeEqual(sha(p), sha(pw()));
}
function mint(now) {
  if (!set()) return null;
  const exp = Math.floor((now || Date.now()) / 1000) + HOURS * 3600;
  const body = Buffer.from(JSON.stringify({ a: 1, x: exp })).toString('base64url');
  return { key: body + '.' + crypto.createHmac('sha256', signKey()).update(body).digest('base64url'), exp };
}
function verifyKey(k, now) {
  if (!set() || typeof k !== 'string' || k.length > 400) return false;
  const i = k.indexOf('.'); if (i < 1) return false;
  const body = k.slice(0, i), sig = Buffer.from(k.slice(i + 1)), want = Buffer.from(crypto.createHmac('sha256', signKey()).update(body).digest('base64url'));
  if (sig.length !== want.length || !crypto.timingSafeEqual(sig, want)) return false;
  let o; try { o = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')); } catch (e) { return false; }
  return !!o && o.a === 1 && typeof o.x === 'number' && o.x > Math.floor((now || Date.now()) / 1000);
}
function fromReq(req) {
  const m = /^Bearer\s+(\S+)$/i.exec(String((req && req.headers && (req.headers.authorization || req.headers.Authorization)) || ''));
  return !!m && verifyKey(m[1]);
}

module.exports = { HOURS, set, check, mint, verifyKey, fromReq };
