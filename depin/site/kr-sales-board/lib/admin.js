'use strict';
// 관리자 열쇠: 비밀번호를 맞힌 브라우저만 기록을 보고 고친다.
//   비밀번호는 저장소에 두지 않는다. 고르는 순서:
//     ① 환경변수 ADMIN_PASSWORD — 있으면 이것만 쓴다(Vercel 설정에서 바꾸면 다음 배포부터 바뀐다)
//     ② 배포 묶음에만 든 lib/admin-pass.json — { salt, hash }(scrypt). scripts/build.js 가 만들 때 넣는다
//     ③ 둘 다 없으면 아무도 열 수 없다(닫힌 채로 둔다)
//        — 단, 묶음을 --open 으로 만들었으면(lib/open.json) 비밀번호 없이 누구나 보고 고친다. 나중에 ADMIN_PASSWORD 를 넣으면 그때부터 잠긴다
//   열쇠는 서명한 쿠키(HttpOnly · Secure · SameSite=Strict · DAYS 일)로 준다 — 화면의 코드가 읽을 수 없고 다른 사이트에서 보낸 요청에는 붙지 않는다.
//   서명 재료가 비밀번호에서 나오므로 비밀번호를 바꾸면 옛 열쇠는 모두 무효가 된다.
//   BOARD_PUBLIC_READ=1 이면 열쇠 없이도 「보기」만 된다(고치기는 늘 열쇠가 있어야 한다). 넣지 않으면 보기도 열쇠가 있어야 한다.
const crypto = require('crypto');
let FILE = null;
try { FILE = require('./admin-pass.json'); } catch (e) { FILE = null; }
let OPENF = null;
try { OPENF = require('./open.json'); } catch (e) { OPENF = null; }
const DAYS = 14, COOKIE = 'kb';
const envPw = () => String(process.env.ADMIN_PASSWORD || '');
const hasFile = () => !!(FILE && /^[0-9a-f]{32,}$/.test(String(FILE.salt || '')) && /^[0-9a-f]{64}$/.test(String(FILE.hash || '')));
const set = () => !!envPw() || hasFile();
const material = () => (envPw() ? 'env:' + envPw() : hasFile() ? 'file:' + FILE.salt + ':' + FILE.hash : '');
const signKey = () => crypto.createHash('sha256').update('kr-sales-board-key|' + material()).digest();
const b64 = (b) => Buffer.from(b).toString('base64url');
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();
const open = () => !!(OPENF && OPENF.open === true) && !set();      // 비밀번호가 하나도 없고 묶음이 열린 묶음일 때만
const publicRead = () => open() || process.env.BOARD_PUBLIC_READ === '1';

function check(pw) {
  pw = String(pw || '');
  if (!pw || pw.length > 200) return false;
  if (envPw()) return crypto.timingSafeEqual(sha(pw), sha(envPw()));
  if (hasFile()) { const h = crypto.scryptSync(pw, Buffer.from(FILE.salt, 'hex'), 32), t = Buffer.from(FILE.hash, 'hex'); return h.length === t.length && crypto.timingSafeEqual(h, t); }
  return false;
}
function mint(now) {
  if (!set()) return null;
  const exp = Math.floor((now || Date.now()) / 1000) + DAYS * 86400, p = b64(JSON.stringify({ a: 1, x: exp }));
  return { key: p + '.' + b64(crypto.createHmac('sha256', signKey()).update(p).digest()), exp };
}
function verifyKey(k, now) {
  if (!set() || typeof k !== 'string' || !k || k.length > 400) return false;
  const i = k.indexOf('.'); if (i < 1) return false;
  const p = k.slice(0, i), sig = Buffer.from(k.slice(i + 1), 'base64url'), want = crypto.createHmac('sha256', signKey()).update(p).digest();
  if (sig.length !== want.length || !crypto.timingSafeEqual(sig, want)) return false;
  let o; try { o = JSON.parse(Buffer.from(p, 'base64url').toString('utf8')); } catch (e) { return false; }
  return !!o && o.a === 1 && typeof o.x === 'number' && o.x > Math.floor((now || Date.now()) / 1000);
}
function fromReq(req) { const m = /(?:^|;\s*)kb=([^;]+)/.exec(String((req && req.headers && req.headers.cookie) || '')); return m ? m[1] : ''; }
const verify = (req) => open() || verifyKey(fromReq(req));
// 고치는 요청은 같은 사이트에서 온 것만 받는다(쿠키의 SameSite 에 더해 한 번 더 본다)
function sameOrigin(req) {
  const h = (req && req.headers) || {}, o = String(h.origin || ''), host = String(h['x-forwarded-host'] || h.host || '');
  if (!o) return String(h['sec-fetch-site'] || 'same-origin') === 'same-origin';
  try { return new URL(o).host === host; } catch (e) { return false; }
}
const cookie = (key, age) => COOKIE + '=' + key + '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + age;
const hashFile = (pw) => { const salt = crypto.randomBytes(16); return { salt: salt.toString('hex'), hash: crypto.scryptSync(String(pw), salt, 32).toString('hex') }; };

module.exports = { DAYS, set, open, check, mint, verify, verifyKey, sameOrigin, publicRead, cookie, hashFile };
