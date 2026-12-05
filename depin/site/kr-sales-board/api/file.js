'use strict';
// GET /api/file?id=<32자> — 묶음에 든 파일(files/<id>.pdf · .json · .jpg · .png)을 열쇠가 있는 사람에게만 준다.
// 화면은 /_blob/<id> 로 부른다(vercel.json 이 이 주소로 넘긴다). 소개서 PDF, 슬라이드 보기 자료(JSON), 슬라이드 그림이 여기로 나간다.
const fs = require('fs'), path = require('path');
const admin = require('../lib/admin');
const TYPES = { pdf: 'application/pdf', json: 'application/json; charset=utf-8', jpg: 'image/jpeg', png: 'image/png' };

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET') return res.status(405).json({ ok: false });
  if (!admin.verify(req) && !admin.publicRead()) return res.status(401).json({ ok: false, error: 'admin' });
  const id = String((req.query && req.query.id) || '');
  if (!/^[0-9a-f]{32}$/.test(id)) return res.status(400).json({ ok: false, error: 'id' });
  const dir = path.join(process.cwd(), 'files');
  const ext = Object.keys(TYPES).find((e) => fs.existsSync(path.join(dir, id + '.' + e)));
  if (!ext) return res.status(404).json({ ok: false, error: 'none' });
  res.setHeader('Content-Type', TYPES[ext]);
  if (ext === 'pdf') res.setHeader('Content-Disposition', 'inline');
  if (ext === 'jpg' || ext === 'png') res.setHeader('Cache-Control', 'private, max-age=3600');   // 슬라이드 그림만 잠깐 기억해 둔다
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.status(200).send(fs.readFileSync(path.join(dir, id + '.' + ext)));
};
