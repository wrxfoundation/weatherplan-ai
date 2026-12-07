'use strict';
// 묶음에 든 고침(lib/patch.json) — 이미 배포해 쓰고 있는 판의 기록에 한 번씩만 얹는다.
// 새 묶음을 올려도 Blob 의 기록은 그대로라서, 세션이 claude.ai 판에 넣은 고침(소개서 파일 바꿈 · 문구 정리 등)이 따라가게 하는 길이다.
//   patch.json = [ { id, ops: [ { col, id, data?, deck?, ifEmpty?, ifHas? } ] } ]
//     data    : 그 칸을 이 값으로 바꾼다(화면에서 고칠 수 없는 칸, 또는 서우가 지시한 값에만 쓴다)
//     deck    : 회사 기록의 deck 칸에 합친다(화면에서 고친 경로 · 부서 문구는 그대로 둔다)
//     ifEmpty : 지금 비어 있는 칸만 채운다
//     ifHas   : { word, data?, deck? } — 지금 값에 word 가 든 칸만 바꾼다
// 없는 문서는 건너뛴다. 얹은 고침의 id 는 기록의 patches 에 남겨 두 번 얹지 않는다.
let P = null;
try { P = require('./patch.json'); } catch (e) { P = null; }
const has = (v, w) => typeof v === 'string' && v.indexOf(w) >= 0;

function apply(state) {
  if (!Array.isArray(P) || !state) return false;
  const done = Array.isArray(state.patches) ? state.patches.slice() : [];
  let ch = false;
  for (const p of P) {
    if (!p || typeof p.id !== 'string' || done.indexOf(p.id) >= 0) continue;
    for (const o of Array.isArray(p.ops) ? p.ops : []) {
      const cur = o && state[o.col] && state[o.col][o.id];
      if (!cur || typeof cur !== 'object') continue;
      if (o.data) Object.assign(cur, o.data);
      if (o.deck) cur.deck = Object.assign({}, cur.deck || {}, o.deck);
      if (o.ifEmpty) Object.keys(o.ifEmpty).forEach((k) => { if (!cur[k]) cur[k] = o.ifEmpty[k]; });
      if (o.ifHas && o.ifHas.word) {
        Object.keys(o.ifHas.data || {}).forEach((k) => { if (has(cur[k], o.ifHas.word)) cur[k] = o.ifHas.data[k]; });
        if (cur.deck) Object.keys(o.ifHas.deck || {}).forEach((k) => { if (has(cur.deck[k], o.ifHas.word)) cur.deck[k] = o.ifHas.deck[k]; });
      }
    }
    done.push(p.id); ch = true;
  }
  if (ch) state.patches = done;
  return ch;
}
module.exports = { apply };
