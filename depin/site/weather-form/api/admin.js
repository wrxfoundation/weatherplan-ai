'use strict';
// POST /api/admin { password } — 0단계 내부판 열쇠 받기. 비밀번호는 환경변수 ADMIN_PASSWORD(저장소에 두지 않는다)
const admin = require('../lib/admin');
const config = require('../lib/config');
const { respond } = require('../lib/http');

function readBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  return new Promise((ok) => { let s = ''; req.on('data', (c) => { s += c; if (s.length > 2000) req.destroy(); }); req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch (e) { ok({}); } }); req.on('error', () => ok({})); });
}

module.exports = async function handler(req, res) {
  if (config.get().EDITION !== 'internal') return respond(res, null, 404, { error: 'not_found' });
  if (req.method !== 'POST') return respond(res, null, 405, { error: 'method' });
  const b = await readBody(req);
  if (!admin.set()) return respond(res, null, 503, { error: 'admin_not_set' });
  if (!admin.check(b && b.password)) return respond(res, null, 401, { error: 'wrong' });
  const k = admin.mint();
  return respond(res, null, 200, { key: k.key, exp: k.exp });
};
