'use strict';
// /api/state — 현황판 기록(회사 orgs · 확인/결정 queue · 바뀐 기록 log · 파일 files)
//   GET  → { can, store, v, state }   열쇠가 있어야 준다(BOARD_PUBLIC_READ=1 이면 보기는 누구나)
//   POST { ops:[{ op:'update'|'set'|'add', col, id, data }] } → 고친 문서들을 돌려준다(열쇠 필수)
//   POST { import:{ orgs, queue, log, files } } → 기록 전체를 바꾼다(가져오기 · 열쇠 필수)
// 기록은 Blob 의 파일 하나다. 아직 저장한 적이 없으면 묶음에 든 출발 기록(lib/seed.json)에서 시작한다.
// 읽을 때마다 묶음에 든 고침(lib/patch.json)을 아직 얹지 않았으면 얹는다 — 다음에 고칠 때 같이 저장된다(lib/patch.js).
const admin = require('../lib/admin');
const store = require('../lib/store');
const patch = require('../lib/patch');
let SEED = null;
try { SEED = require('../lib/seed.json'); } catch (e) { SEED = null; }
const COLS = ['orgs', 'queue', 'log', 'files'];
const ID = /^[A-Za-z0-9_.:-]{1,80}$/;
const plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const blank = () => ({ v: 0, at: '', patches: [], orgs: {}, queue: {}, log: {}, files: {} });
function shape(s) { const o = blank(); if (!plain(s)) return o; o.v = +s.v || 0; o.at = String(s.at || ''); if (Array.isArray(s.patches)) o.patches = s.patches.filter((x) => typeof x === 'string').slice(-200); COLS.forEach((c) => { if (plain(s[c])) o[c] = s[c]; }); return o; }
async function current() { const s = shape((await store.load()) || JSON.parse(JSON.stringify(SEED || blank()))); patch.apply(s); return s; }
const newId = (col) => col.slice(0, 1) + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const inn = admin.verify(req);
  if (req.method === 'GET') {
    if (!inn && !admin.publicRead()) return res.status(401).json({ ok: false, error: 'admin', set: admin.set() });
    let s; try { s = await current(); } catch (e) { return res.status(500).json({ ok: false, error: 'load' }); }
    return res.status(200).json({ ok: true, can: inn, open: admin.open(), store: store.enabled(), set: admin.set(), v: s.v, at: s.at, state: { orgs: s.orgs, queue: s.queue, log: s.log, files: s.files } });
  }
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  if (!inn) return res.status(401).json({ ok: false, error: 'admin', set: admin.set() });
  if (!admin.sameOrigin(req)) return res.status(403).json({ ok: false, error: 'origin' });
  if (!store.enabled()) return res.status(503).json({ ok: false, error: 'no_store' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!plain(b)) return res.status(400).json({ ok: false, error: 'body' });
  // prev = 저장소에 있던 그대로(묶음의 고침을 얹기 전) — 고치기 전 기록 한 벌은 이것으로 남긴다
  let s, prev;
  try { prev = shape((await store.load()) || JSON.parse(JSON.stringify(SEED || blank()))); s = JSON.parse(JSON.stringify(prev)); patch.apply(s); } catch (e) { return res.status(500).json({ ok: false, error: 'load' }); }
  const changed = [];
  if (plain(b.import)) {
    const im = b.import;
    if (!plain(im.orgs) || !Object.keys(im.orgs).length) return res.status(400).json({ ok: false, error: 'import' });
    for (const c of COLS) { if (im[c] !== undefined && !plain(im[c])) return res.status(400).json({ ok: false, error: 'import' }); for (const k of Object.keys(im[c] || {})) if (!ID.test(k) || !plain(im[c][k])) return res.status(400).json({ ok: false, error: 'import' }); }
    COLS.forEach((c) => { s[c] = im[c] || {}; });
    s.patches = [];   // 가져온 기록에는 묶음의 고침을 다시 얹는다(옛 내보내기 파일을 가져와도 소개서 파일 연결이 맞게)
    patch.apply(s);
  } else {
    const ops = Array.isArray(b.ops) ? b.ops : null;
    if (!ops || !ops.length || ops.length > 50) return res.status(400).json({ ok: false, error: 'ops' });
    for (const o of ops) {
      if (!plain(o) || COLS.indexOf(o.col) < 0 || !plain(o.data) || JSON.stringify(o.data).length > 64000) return res.status(400).json({ ok: false, error: 'op' });
      if (o.op === 'add') { const id = newId(o.col); s[o.col][id] = o.data; changed.push({ col: o.col, id, data: o.data }); continue; }
      if (!ID.test(String(o.id || ''))) return res.status(400).json({ ok: false, error: 'id' });
      if (o.op === 'update') { s[o.col][o.id] = Object.assign({}, s[o.col][o.id] || {}, o.data); }
      else if (o.op === 'set') { s[o.col][o.id] = o.data; }
      else return res.status(400).json({ ok: false, error: 'op' });
      changed.push({ col: o.col, id: o.id, data: s[o.col][o.id] });
    }
  }
  // 바뀐 기록(log)은 최근 1,000건만 둔다
  const lk = Object.keys(s.log);
  if (lk.length > 1000) lk.sort((x, y) => String((s.log[x] || {}).at).localeCompare(String((s.log[y] || {}).at))).slice(0, lk.length - 1000).forEach((k) => { delete s.log[k]; });
  // 날이 바뀐 뒤 처음 고칠 때, 고치기 전 기록을 날짜 이름으로 한 벌 남긴다(잘못 고쳤을 때 되돌릴 거리)
  const now = new Date().toISOString(), day = String(prev.at || '').slice(0, 10) || 'start';
  if (day !== now.slice(0, 10)) { try { await store.backup(day, prev); } catch (e) { /* 남기지 못해도 고치기는 계속한다 */ } }
  s.v += 1; s.at = now;
  try { await store.save(s); } catch (e) { return res.status(500).json({ ok: false, error: 'save' }); }
  return res.status(200).json(b.import ? { ok: true, v: s.v, state: { orgs: s.orgs, queue: s.queue, log: s.log, files: s.files } } : { ok: true, v: s.v, changed });
};
