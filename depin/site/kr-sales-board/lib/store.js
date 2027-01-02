'use strict';
// 현황판 기록을 Vercel Blob 에 둔다(프로젝트에 Blob 저장소가 연결돼 있을 때만). 없으면 묶음에 든 출발 기록만 보여 주고 고친 것은 남기지 못한다.
//   시험용: KB_LOCAL_STORE=<파일> 을 주면 그 파일에 둔다(로컬 점검 때만 쓴다).
const PATHNAME = 'kr-sales-board/state.json';
const LOCAL = () => String(process.env.KB_LOCAL_STORE || '');
const enabled = () => !!process.env.BLOB_READ_WRITE_TOKEN || !!LOCAL();
let access = null;   // 저장소 종류(private · public)는 처음 성공한 쪽으로 기억한다

async function load() {
  if (LOCAL()) { const fs = require('fs'); return fs.existsSync(LOCAL()) ? JSON.parse(fs.readFileSync(LOCAL(), 'utf8')) : null; }
  if (!enabled()) return null;
  const { get } = require('@vercel/blob');
  let lastErr = null;
  for (const a of access ? [access] : ['private', 'public']) {
    try {
      const r = await get(PATHNAME, { access: a, useCache: false });
      if (!r) continue;                           // 이 종류로는 없다(아직 저장한 적 없음)
      access = a;
      return JSON.parse(await new Response(r.stream).text());
    } catch (e) { lastErr = e; }
  }
  // 파일이 있는데 못 읽은 것은 실패로 알린다 — 「저장한 적 없음」으로 알고 고쳐 둔 기록을 출발 기록으로 덮어쓰지 않게
  if (lastErr && !/not.?found/i.test(String(lastErr.message || lastErr))) {
    let exists = null;
    try { const { list } = require('@vercel/blob'); const r = await list({ prefix: PATHNAME, limit: 1 }); exists = !!(r && r.blobs && r.blobs.length); } catch (e) { exists = null; }
    if (exists !== false) throw lastErr;
  }
  return null;
}
async function save(state) {
  if (LOCAL()) { require('fs').writeFileSync(LOCAL(), JSON.stringify(state)); return true; }
  if (!enabled()) return false;
  const { put } = require('@vercel/blob');
  let lastErr = null;
  for (const a of access ? [access] : ['private', 'public']) {
    try {
      await put(PATHNAME, JSON.stringify(state), { access: a, allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json' });
      access = a;
      return true;
    } catch (e) { lastErr = e; }
  }
  throw lastErr;
}
// 고치기 전 기록 한 벌(kr-sales-board/backup-<날짜>.json). 같은 날짜는 한 번만 남긴다
async function backup(day, state) {
  const name = 'kr-sales-board/backup-' + String(day).replace(/[^0-9a-z-]/gi, '') + '.json';
  if (LOCAL()) { const fs = require('fs'), p = LOCAL() + '.' + name.split('/').pop(); if (!fs.existsSync(p)) fs.writeFileSync(p, JSON.stringify(state)); return true; }
  if (!enabled()) return false;
  const { put, list } = require('@vercel/blob');
  const r = await list({ prefix: name, limit: 1 });
  if (r && r.blobs && r.blobs.length) return true;
  await put(name, JSON.stringify(state), { access: access || 'private', allowOverwrite: false, addRandomSuffix: false, contentType: 'application/json' });
  return true;
}
module.exports = { enabled, load, save, backup };
