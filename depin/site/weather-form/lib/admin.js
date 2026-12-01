'use strict';
// 0단계 내부판 열쇠(운용현황판 lib/admin.js 방식). 비밀번호를 고르는 순서:
//   ① 환경변수 ADMIN_PASSWORD — 있으면 이것만 쓴다(Vercel 에서 바꾸면 바로 바뀐다)
//   ② 배포 묶음에만 든 lib/admin-pass.json — { salt, hash }(scrypt, 평문 없음). tools/build.js 가 INITIAL_ADMIN_PASSWORD 로 만든다. 저장소에는 없다
//   ③ 둘 다 없으면 아무도 열 수 없다(닫힌 채로 둔다)
// 맞히면 서버가 서명한 열쇠(24시간)를 주고, 화면은 Authorization: Bearer 로 보낸다. 서명 재료가 비밀번호에서 나오므로 비밀번호를 바꾸면 옛 열쇠는 모두 무효.
const crypto = require('crypto');

const HOURS = 24;
let FILE = null;
try { FILE = require('./admin-pass.json'); } catch (e) { FILE = null; }
const pw = () => String(process.env.ADMIN_PASSWORD || '');
const hasFile = () => !!(FILE && /^[0-9a-f]{32,}$/.test(String(FILE.salt || '')) && /^[0-9a-f]{64}$/.test(String(FILE.hash || '')));
const set = () => !!pw() || hasFile();
const material = () => (pw() ? 'env:' + pw() : hasFile() ? 'file:' + FILE.salt + ':' + FILE.hash : '');
const signKey = () => crypto.createHash('sha256').update('weather-form-admin|' + material()).digest();
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();

function check(p) {
  p = String(p || '');
  if (!set() || !p || p.length > 200) return false;
  if (pw()) return crypto.timingSafeEqual(sha(p), sha(pw()));
  const h = crypto.scryptSync(p, Buffer.from(FILE.salt, 'hex'), 32), t = Buffer.from(FILE.hash, 'hex');
  return h.length === t.length && crypto.timingSafeEqual(h, t);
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

// 묶음 만들 때 쓴다: 비밀번호 → { salt, hash }
function hashFile(p) { const salt = crypto.randomBytes(16); return { salt: salt.toString('hex'), hash: crypto.scryptSync(String(p), salt, 32).toString('hex') }; }

module.exports = { HOURS, set, check, mint, verifyKey, fromReq, hashFile };
