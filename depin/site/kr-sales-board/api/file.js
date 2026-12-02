'use strict';
// GET /api/file?id=<32자> — 묶음에 든 PDF(files/<id>.pdf)를 열쇠가 있는 사람에게만 준다. 화면은 /_blob/<id> 로 부른다(vercel.json 이 이 주소로 넘긴다).
const fs = require('fs'), path = require('path');
const admin = require('../lib/admin');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET') return res.status(405).json({ ok: false });
  if (!admin.verify(req) && !admin.publicRead()) return res.status(401).json({ ok: false, error: 'admin' });
  const id = String((req.query && req.query.id) || '');
  if (!/^[0-9a-f]{32}$/.test(id)) return res.status(400).json({ ok: false, error: 'id' });
  const p = path.join(process.cwd(), 'files', id + '.pdf');
  if (!fs.existsSync(p)) return res.status(404).json({ ok: false, error: 'none' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'inline');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.status(200).send(fs.readFileSync(p));
};
