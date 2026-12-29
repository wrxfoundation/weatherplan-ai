// 정보 동의 › 밴드 건강 기록 (2026-12-29) — 보호자 · 어르신 정보 동의가 같이 쓴다.
// 예전에는 예시 동의 '건강 신호 (워치)'가 이 자리에 있어, 철회해도 밴드 기록은 계속 들어왔다.
// 이제 실제 연결을 보여 주고, 철회는 연결을 끊는 것이다 — 받은 기록도 그 자리에서 지운다 (처리방침 '지체 없이 파기').
// 동의는 어르신만 한다: 다시 켜는 단추는 여기 없고 어르신 휴대폰의 밴드 연결(/band)에서 한다.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Btn, TONE, WhiteBtn } from "./ds";
import { HC_IN_STORE, hcMode } from "../lib/app-mode";
import { LINK_STATUS } from "../lib/health";
import { unlinkHealth, useHealth } from "../lib/health-client";

const md = (iso) => new Date(iso).toLocaleDateString("ko-KR", { month: "long", day: "numeric" });
const dim = { color: "#5E6270" };

// elderId — 어르신 화면에서는 본인 것만. canCut — 보호자 화면의 주 보호자
export default function BandConsent({ elderId = null, canCut = false }) {
  const h = useHealth();
  const [asking, setAsking] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const big = !!elderId;
  // 연결할 줄 아는 앱(1.1.0 ~ · 시험 앱)인지 — 스토어의 1.0 앱에서는 이유 없이 '연결 안 함'만 보여 고장으로 읽혔다 (2026-12-29 시험)
  const [canLink, setCanLink] = useState(false);
  useEffect(() => setCanLink(!!hcMode()), []);
  const t = big ? { b: "!text-[19px]", s: "!text-[16px]", v: "text-[16px]" } : { b: "", s: "", v: "text-[14px]" };
  const mine = elderId ? h.elders.filter((e) => e.elderId === elderId) : h.elders;
  const none = h.loading ? "확인 중" : h.failed ? "확인하지 못했습니다" : h.ready ? "연결 안 함" : "받지 않음";
  const cut = async (e) => {
    setBusy(true);
    const r = await unlinkHealth(e.elderId);
    await h.reload();
    setBusy(false);
    setAsking(null);
    setMsg(r.ok ? "연결을 끊고 받은 기록을 지웠습니다" : "처리하지 못했습니다. 잠시 뒤 다시 해 주세요");
  };
  const row = (key, small, right, more = null) => (
    <li key={key} className="ds-row flex-wrap">
      <span className="ds-k">
        <b className={t.b}>밴드 건강 기록</b>
        <small className={t.s}>{small}</small>
      </span>
      <span className={`flex-none text-right font-extrabold ${t.v}`} style={mine.length ? { color: TONE.blue.fg } : dim}>
        {right}
      </span>
      {more}
    </li>
  );
  const howTo =
    !big || !h.ready || h.loading || h.failed ? null : canLink ? (
      <Link href="/band" className="flex min-h-[48px] basis-full items-center justify-end text-[17px] font-extrabold underline underline-offset-2" style={{ color: TONE.blue.fg }}>
        밴드 연결하기
      </Link>
    ) : (
      <p className="m-0 basis-full pt-1 text-[16px] font-bold leading-[1.5]" style={dim}>
        K-CARE 앱 1.1.0부터 연결할 수 있어요.{HC_IN_STORE ? " Play 스토어에서 업데이트해 주세요." : " 아직 스토어에 나오지 않았어요."}
      </p>
    );
  return (
    <>
      {mine.length === 0 && row("none", big ? "걸음 · 수면 · 심박 · 산소포화도" : "걸음 · 수면 · 심박 · 산소포화도 · 어르신이 앱에서 직접 동의", none, howTo)}
      {mine.map((e) =>
        row(
          e.elderId,
          `${big ? "" : `${e.name || "어르신"} 님 · `}${md(e.link.linkedAt)} 동의 · 걸음 · 수면 · 심박 · 산소포화도`,
          LINK_STATUS[e.link.status]?.label || "확인 필요",
          big ? (
            <Link href="/band" className="flex min-h-[48px] basis-full items-center justify-end text-[17px] font-extrabold underline underline-offset-2" style={dim}>
              보기 · 연결 끊기
            </Link>
          ) : !canCut ? null : asking === e.elderId ? (
            <div role="group" aria-label={`${e.name || "어르신"} 님 밴드 연결 끊기`} className="flex basis-full flex-col gap-2.5 rounded-[18px] bg-white p-3.5">
              <p className="text-[15px] leading-[1.6]">
                연결을 끊으면 <b>받은 걸음 · 수면 · 심박 · 산소포화도 기록을 바로 지웁니다</b>. 되돌릴 수 없습니다. 다른 서비스는 그대로이고, 다시 보려면 어르신이 휴대폰에서 다시 동의하고 연결해야 합니다.
              </p>
              <div className="grid grid-cols-[1fr_2fr] gap-2">
                <WhiteBtn h={48} className="text-[15px]" onClick={() => setAsking(null)}>
                  그대로 두기
                </WhiteBtn>
                <Btn tone="navy" h={48} className="text-[15px]" disabled={busy} onClick={() => cut(e)}>
                  {busy ? "끊는 중" : "끊고 기록 지우기"}
                </Btn>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAsking(e.elderId);
                setMsg("");
              }}
              aria-label={`${e.name || "어르신"} 님 밴드 연결 끊기`}
              className="min-h-[40px] basis-full text-right text-[14px] font-extrabold underline underline-offset-2"
              style={dim}
            >
              동의 철회 · 연결 끊기
            </button>
          )
        )
      )}
      {msg && (
        <li role="status" className={`py-2 font-extrabold ${t.v}`} style={{ color: TONE.blue.fg }}>
          {msg}
        </li>
      )}
    </>
  );
}
