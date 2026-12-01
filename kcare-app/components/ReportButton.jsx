import { useState } from "react";
import { useAppState } from "../lib/state";
import { REPORT_REASONS, reportOf, reportPayload } from "../lib/report";
import { TONE, MUTE } from "./ds";

// 신고 단추 — 받은 음성 · AI 답변 옆에 둔다 (lib/report.js · 2026-12-01 구글 플레이 출시 준비).
// 누르면 그 자리에서 사유를 고르고(차단 요청은 고를 수 있을 때만) '관제에 신고'를 보낸다. 시트를 띄우지 않는다 —
// 목록 한가운데서 무엇을 신고하는지 눈에서 놓치지 않게.
//   ref        신고 대상의 고유값 (같은 것을 거듭 신고하지 않게)
//   what       관제가 읽을 '무엇을' 한 줄
//   who, role  신고한 사람 (관제 연락의 보낸 사람)
//   canBlock   '이 사람의 음성 그만 받기' 를 함께 고를 수 있는가 (사람이 보낸 것에만)
//   big        어르신 화면 — 글자 · 단추를 크게
export default function ReportButton({ refId, what, who, role, canBlock = false, big = false, label = "신고" }) {
  const { state, dispatch } = useAppState();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(null);
  const [block, setBlock] = useState(false);
  const done = reportOf(state.opsMessages, refId);
  // 사람이 보낸 음성에는 '틀린 안내'가 맞지 않고, AI 답변에는 괴롭힘 · 사칭이 맞지 않는다
  const reasons = REPORT_REASONS.filter((r) => (canBlock ? r.k !== "wrong" : ["offensive", "wrong", "other"].includes(r.k)));
  const fs = big ? "text-[16px]" : "text-[13px]";
  const h = big ? "min-h-[44px]" : "min-h-[32px]";

  if (done) {
    return (
      <span className={`inline-flex items-center ${h} ${fs} font-bold`} style={{ color: done.ackAt ? TONE.green.title : TONE.gold.fg }}>
        {done.ackAt ? "신고 · 관제 확인함" : "신고함 · 관제 확인 전"}
      </span>
    );
  }
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${what} ${label}하기`}
        className={`inline-flex ${h} items-center px-2 ${fs} font-bold underline underline-offset-[3px]`}
        style={{ color: MUTE }}
      >
        {label}
      </button>
    );
  }
  const send = () => {
    if (!reason) return;
    const payload = reportPayload({ who, role, ref: refId, what, reason, block: canBlock && block });
    dispatch({ type: "addOpsMessage", payload });
    dispatch({ type: "pushEvent", payload: { kind: "신고", text: `${payload.from} — ${payload.text}`, color: "#B08D57" } });
    setOpen(false);
  };
  return (
    <div role="group" aria-label={`${what} 신고`} className={`flex w-full flex-col gap-2 rounded-[16px] p-3 ${fs}`} style={{ background: TONE.stone.bg }}>
      <p className="font-extrabold leading-[1.45]" style={{ color: TONE.stone.title }}>
        관제에 신고합니다 — 무엇이 문제인가요?
      </p>
      <div className="flex flex-wrap gap-1.5">
        {reasons.map((r) => (
          <button
            key={r.k}
            type="button"
            onClick={() => setReason(r.k)}
            aria-pressed={reason === r.k}
            className={`${h} rounded-full px-3 font-bold`}
            style={reason === r.k ? { background: TONE.navy.bg, color: TONE.navy.fg } : { background: "#FFFFFF", color: TONE.stone.title, boxShadow: `0 2px 0 ${TONE.stone.sh}` }}
          >
            {r.label}
          </button>
        ))}
      </div>
      {canBlock && (
        <label className={`flex ${h} items-center gap-2 font-bold`} style={{ color: TONE.stone.title }}>
          <input type="checkbox" checked={block} onChange={(e) => setBlock(e.target.checked)} className="h-5 w-5 flex-none" />이 사람의 음성 그만 받기 (차단 요청)
        </label>
      )}
      <p className="leading-[1.5]" style={{ color: MUTE }}>
        관제가 확인한 뒤 연락드립니다. 차단은 관제가 확인하고 처리합니다.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={send}
          disabled={!reason}
          className={`${big ? "min-h-[52px]" : "min-h-[40px]"} flex-1 rounded-[14px] font-extrabold disabled:opacity-50`}
          style={{ background: TONE.navy.bg, color: TONE.navy.fg }}
        >
          관제에 신고
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setReason(null);
            setBlock(false);
          }}
          className={`${big ? "min-h-[52px]" : "min-h-[40px]"} rounded-[14px] bg-white px-4 font-bold`}
          style={{ color: TONE.stone.title, boxShadow: `0 2px 0 ${TONE.stone.sh}` }}
        >
          취소
        </button>
      </div>
    </div>
  );
}
