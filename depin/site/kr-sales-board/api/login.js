'use strict';
// /api/login
//   GET            → { set: 비밀번호가 설정됐나, in: 지금 열쇠가 맞나, open: 열쇠 없이 보기가 되나 }
//   POST {password} → 맞으면 열쇠 쿠키를 준다 · 틀리면 401(조금 늦게 답한다 — 마구 넣어 보기를 늦춘다)
//   POST {logout:true} → 열쇠 쿠키를 지운다
const admin = require('../lib/admin');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ ok: true, set: admin.set(), in: admin.verify(req), open: admin.open(), read: admin.publicRead() });
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  if (!admin.sameOrigin(req)) return res.status(403).json({ ok: false, error: 'origin' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  if (b.logout) { res.setHeader('Set-Cookie', admin.cookie('', 0)); return res.status(200).json({ ok: true }); }
  if (!admin.set()) return res.status(503).json({ ok: false, error: 'unset' });
  if (!admin.check(b.password)) { await new Promise((r) => setTimeout(r, 800)); return res.status(401).json({ ok: false, error: 'wrong' }); }
  const m = admin.mint();
  res.setHeader('Set-Cookie', admin.cookie(m.key, admin.DAYS * 86400));
  return res.status(200).json({ ok: true, exp: m.exp });
};
