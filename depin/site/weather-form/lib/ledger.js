'use strict';
// 하루 묶음 지문(머클 루트) — 그날(UTC) 낸 모든 발행의 SHA-256 지문을 하나의 루트로 묶는다.
// 잎 = 발행 지문(16진 → 바이트), 발행 아이디 순. 부모 = SHA-256(왼쪽 바이트 ‖ 오른쪽 바이트). 홀수면 마지막을 한 번 더 쓴다.
// 루트 하나만 바깥(공개 원장 등)에 남기면, 그날의 어떤 발행이든 「포함 증명」(형제 해시 목록)으로 나중에 바꾸지 않았음을 누구나 확인할 수 있다.
// 어디에 남길지는 LEDGER_ADAPTER(README 4절 · 미정) — 지금은 계산 · 표시만 한다.
const crypto = require('crypto');
const H = (buf) => crypto.createHash('sha256').update(buf).digest();
const hex = (b) => b.toString('hex');

function build(leavesHex) {
  let level = leavesHex.map((h) => Buffer.from(h, 'hex'));
  const levels = [level];
  while (level.length > 1) {
    const next = [];
    for (let i = 0; i < level.length; i += 2) next.push(H(Buffer.concat([level[i], level[i + 1] || level[i]])));
    levels.push(next); level = next;
  }
  return { root: level.length ? hex(level[0]) : null, levels };
}
function proof(levels, index) {
  const out = [];
  for (let k = 0; k < levels.length - 1; k++) {
    const lv = levels[k], sib = index ^ 1, h = lv[sib] || lv[index];
    out.push({ side: index % 2 ? 'L' : 'R', hash: hex(h) });
    index = Math.floor(index / 2);
  }
  return out;
}
function verify(leafHex, steps, rootHex) {
  let h = Buffer.from(leafHex, 'hex');
  for (const s of steps) h = H(s.side === 'L' ? Buffer.concat([Buffer.from(s.hash, 'hex'), h]) : Buffer.concat([h, Buffer.from(s.hash, 'hex')]));
  return hex(h) === rootHex;
}
// 발행 목록 → 날짜별 { date, root, count } 와 발행마다 { date, index, proof }
function daily(issuances) {
  const by = new Map();
  for (const i of issuances) { const d = i.issued_at.slice(0, 10); if (!by.has(d)) by.set(d, []); by.get(d).push(i); }
  const days = [], proofs = new Map();
  for (const [date, list] of [...by.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1))) {
    list.sort((a, b) => a.id.localeCompare(b.id));
    const t = build(list.map((i) => i.fingerprint_sha256));
    days.push({ date, root: t.root, count: list.length });
    list.forEach((i, k) => proofs.set(i.id, { date, index: k, proof: proof(t.levels, k) }));
  }
  return { days, proofs };
}
// 블록체인 메모(하루 한 건): 사람이 읽을 수 있는 한 줄 — 「WF1|날짜|발행 수|루트」. 누구나 체인 탐색기에서 메모를 열어 화면의 루트와 맞춰 볼 수 있다
const MEMO_TYPE = 'weatherform/daily-root';
const memoOf = (day) => `WF1|${day.date}|${day.count}|${day.root}`;
const toHex = (s) => Buffer.from(s, 'utf8').toString('hex').toUpperCase();
// XRPL: 서명 전 거래(AccountSet — 계정 설정은 바꾸지 않고 메모만 싣는다). 서명 · 제출은 운영자 지갑에서
function xrplTx(day, account) {
  return { TransactionType: 'AccountSet', Account: account || '<LEDGER_ACCOUNT>', Memos: [{ Memo: { MemoType: toHex(MEMO_TYPE), MemoFormat: toHex('text/plain'), MemoData: toHex(memoOf(day)) } }] };
}
module.exports = { build, proof, verify, daily, memoOf, xrplTx, MEMO_TYPE };
