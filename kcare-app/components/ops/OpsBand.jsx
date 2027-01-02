// 관제 어르신 상세 › 워치·센서 — 이 가족이 연결한 밴드의 실제 기록 (2026-12-22 · 헬스 커넥트 연동).
// 추이만 보인다 — 이상 판정 · 알림은 없다 (docs/HEALTH-CONNECT.md 5장). 응급은 센서 · SOS 로 본다.
// 심박 · 산소포화도 · 걸음 · 수면은 민감정보다: 어르신이 앱에서 동의한 것만 오고, 동의를 거두면 여기서도 사라진다.
import { useState } from "react";
import { Btn, Confirm, KV, Note, Pill, Table } from "./ui";
import { LINK_STATUS, STALE_HOURS, atText, clock, daySeries, isStale, sourceName, vitals24, vitalsHint } from "../../lib/health";
import { unlinkHealth, useHealth } from "../../lib/health-client";
import { useAuth } from "../../lib/auth";

const hm = (m) => (m ? `${Math.floor(m / 60)}시간 ${m % 60}분` : "—");

// 관제 › 생체정보의 상세도 이것을 쓴다 (onCut 없이 — 끊기는 어르신 상세에서만)
export function BandRecord({ e, onCut }) {
  const v = vitals24(e.hours);
  const hint = vitalsHint(e);
  const stale = e.link.lastSeenAt && isStale(e.link);
  const st = LINK_STATUS[e.link.status] || LINK_STATUS.ok;
  return (
    <div className="mt-3 first:mt-0">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[14px] font-bold text-navy">{e.name || "어르신"}</span>
        <Pill tone={st.tone}>{st.label}</Pill>
        {stale && <Pill tone="warn">{STALE_HOURS}시간 넘게 새 기록 없음</Pill>}
      </div>
      <KV k="마지막 측정·받은 때" v={`${atText(e.link.lastDataAt)}, ${e.link.lastSeenAt ? atText(e.link.lastSeenAt) : "첫 기록 대기"}`} />
      <KV k="기록한 앱, 휴대폰" v={`${[...new Set(e.link.sources.map(sourceName))].join(", ") || "—"}, ${e.link.device || "—"}`} />
      <KV k="심박 (24시간)" v={v.hr ? `평균 ${v.hr.avg}, 범위 ${v.hr.min}–${v.hr.max} bpm` : "기록 없음"} />
      <KV k="산소포화도 (24시간)" v={v.o2 ? `평균 ${v.o2.avg}%, 가장 낮을 때 ${v.o2.min}%` : "기록 없음"} />
      {hint && <div className="mt-2"><Note tone="info">{hint}</Note></div>}
      <div className="mt-2">
        <Table
          dense
          cols={[
            { k: "md", label: "날짜", render: (d) => <span className="font-num">{d.md} {d.label}</span> },
            { k: "steps", label: "걸음", render: (d) => <span className="font-num">{d.steps === null ? "없음" : d.steps.toLocaleString("ko-KR")}</span> },
            { k: "sleep", label: "수면", render: (d) => <span className="font-num">{d.row?.sleep_min ? hm(d.row.sleep_min) : "없음"}</span> },
            { k: "bed", label: "잠든·일어난 때", render: (d) => <span className="font-num">{d.row?.sleep_min ? `${clock(d.row.sleep_start)}, ${clock(d.row.sleep_end)}` : "—"}</span> },
          ]}
          rows={daySeries(e.days, 7).reverse()}
          rowKey={(d) => d.day}
        />
      </div>
      {onCut && (
        <div className="mt-1.5 flex justify-end">
          <Btn small ghost tone="muted" onClick={() => onCut(e)}>연결 끊기, 기록 삭제</Btn>
        </div>
      )}
    </div>
  );
}

export default function OpsBand() {
  const h = useHealth();
  const ops = useAuth().user?.role === "ops";
  const [cut, setCut] = useState(null);
  const [msg, setMsg] = useState("");
  if (h.loading || (!h.ready && !h.failed)) return null;
  return (
    <section className="mb-4" aria-label="밴드 기록">
      <h3 className="text-[13px] font-bold text-navy">밴드 기록: 실제</h3>
      <div className="mt-1.5">
        {h.failed ? (
          <Note tone="warn">밴드 기록을 불러오지 못했습니다. 새로 고쳐 주세요.</Note>
        ) : h.elders.length ? (
          <>
            {h.elders.map((e) => <BandRecord key={e.elderId} e={e} onCut={ops ? setCut : () => setMsg("관제에서만 끊을 수 있습니다")} />)}
            <Note>헬스 커넥트에서 15분쯤마다 받은 요약입니다. 실시간이 아니고 이상 여부를 판정하지 않습니다. 응급은 센서, SOS 로 확인하세요.</Note>
          </>
        ) : (
          <Note>연결한 밴드가 없습니다. 어르신 휴대폰의 K-CARE 앱 › 마이 › 밴드 연결에서 어르신이 동의하면 여기에 보입니다. 연결을 도울 때는 왼쪽 메뉴의 밴드 연결을 여세요.</Note>
        )}
        {msg && <p role="status" className="mt-1.5 text-[12px] font-bold text-navy">{msg}</p>}
      </div>
      <Confirm
        open={!!cut}
        title="밴드 연결 끊기"
        body={`${cut?.name || "어르신"} 님의 연결을 끊고 받은 건강 기록을 모두 지웁니다. 되돌릴 수 없습니다. 어르신·보호자가 요청했을 때만 누르세요.`}
        confirmLabel="끊고 지우기"
        tone="warn"
        onConfirm={async () => {
          const r = await unlinkHealth(cut.elderId);
          setCut(null);
          setMsg(r.ok ? "연결을 끊고 기록을 지웠습니다" : "처리하지 못했습니다. 다시 해 주세요");
          h.reload();
        }}
        onCancel={() => setCut(null)}
      />
    </section>
  );
}
