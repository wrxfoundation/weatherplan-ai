// 신고 — 받은 음성 · AI 답변이 불쾌하거나 이상할 때 관제에 알리는 길 (2026-12-01 구글 플레이 출시 준비).
//
// 구글 플레이 정책: 이용자가 만든 내용(음성 메시지)을 주고받는 앱은 앱 안에서 신고하는 길이 있어야 하고,
// 1:1 연락에는 상대를 막는(차단) 길이 있어야 한다. AI 가 만든 답변도 앱 안에서 신고할 수 있어야 한다.
//
// 신고는 따로 표를 만들지 않고 '관제 연락'(state.opsMessages · kind "report")으로 보낸다 —
// 관제 '지금 처리할 일'에 '신고'로 올라오고, 관제가 확인 · 답장하면 신고한 사람 화면에 '관제 확인'이 보인다.
// 차단은 화면이 혼자 하지 않는다 — 관제가 확인한 뒤 계정 · 권한에서 그 사람을 사용 정지한다 (가족 빼기 요청과 같은 길).
export const REPORT_KIND = "report";

export const REPORT_REASONS = [
  { k: "offensive", label: "불쾌하거나 부적절한 내용" },
  { k: "harass", label: "괴롭힘 · 위협" },
  { k: "fraud", label: "사칭 · 사기 의심" },
  { k: "wrong", label: "틀리거나 위험한 안내" },
  { k: "other", label: "기타" },
];

const reasonLabel = (k) => REPORT_REASONS.find((r) => r.k === k)?.label || "기타";

// 관제 연락 한 줄 — addOpsMessage 의 payload. what 은 '무엇을'(예: "아들 민수 님이 보낸 목소리 · 12월 1일 08:10")
// block 은 그 사람의 음성을 더 받지 않게 해 달라는 요청 (AI 답변에는 없다)
export function reportPayload({ who, role, ref, what, reason, block = false }) {
  const parts = [`신고 — ${String(what || "내용").slice(0, 80)}`, reasonLabel(reason)];
  if (block) parts.push("이 사람의 음성 그만 받기(차단) 요청");
  return {
    from: String(who || "이용자").slice(0, 60),
    role: role || null,
    kind: REPORT_KIND,
    ref: String(ref || "").slice(0, 80) || null,
    text: parts.join(" · ").slice(0, 200),
  };
}

// 같은 것을 이미 신고했는지 — 관제가 확인하기 전에는 다시 보내지 않게 화면이 보여 준다
export const reportOf = (opsMessages, ref) => (ref ? (opsMessages || []).find((m) => m.kind === REPORT_KIND && m.ref === ref) || null : null);
