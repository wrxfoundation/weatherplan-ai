// 임시 비밀번호를 한 번만 보여 주는 창 — 계정 · 권한(CenterMembers)과 쇼핑몰 담당자 계정(StoreManagers)이 같이 쓴다 (2027-01-01).
// 값은 화면에만 있고 저장하지 않는다. 닫으면 다시 볼 수 없다.
import { useEffect, useState } from "react";
import { Confirm } from "./ui";

// who: { name } · temp: 임시 비밀번호(없으면 창을 열지 않는다) · where: 로그인 안내 한 줄(있을 때만)
export default function TempPassword({ who, temp, where, onClose }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <Confirm
      open={!!temp}
      title={temp ? `${who.name} 님의 임시 비밀번호` : ""}
      body=""
      confirmLabel={copied ? "복사됨" : "복사"}
      cancelLabel="닫기"
      tone="navy"
      onCancel={onClose}
      onConfirm={() => {
        try {
          navigator.clipboard?.writeText(temp);
        } catch (_) {
          /* 권한이 없으면 화면의 글을 직접 복사한다 */
        }
        setCopied(true);
      }}
    >
      {temp && (
        <>
          <p className="mt-3 select-all rounded-xl bg-navy/[.05] px-4 py-3 text-center font-num text-[24px] font-bold tracking-[.14em] text-navy" aria-label="임시 비밀번호">
            {temp}
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-4 text-[13px] leading-[1.6] text-ink">
            <li>
              <b>이 창을 닫으면 다시 볼 수 없습니다.</b> 잘못 닫았으면 다시 발급해 주세요.
            </li>
            <li>전화로 불러 주세요 — 문자 · 메신저로 보내면 기록이 남습니다.</li>
            {where && <li>{where}</li>}
            <li>이 비밀번호로 로그인하면 새 비밀번호를 정하는 화면이 먼저 뜹니다.</li>
          </ul>
        </>
      )}
    </Confirm>
  );
}
