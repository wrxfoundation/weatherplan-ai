// 어르신 상세 14탭 (요청서 7절 순서 그대로). 김순자는 채워진 예시, 나머지는 명부 요약.
// 정서·건강은 관찰 내용 · 변화 징후 · 추가 확인 필요로만 쓴다 — 진단명·점수 없음.
import { useState } from "react";
import { KV, Pill, Table, Tabs, Stamp, FeedPill, SevPill, Note, Empty, Btn, useOperator } from "../ui";
import { useAppState } from "../../../lib/state";
import { healthOf, medSummary, supplementLine } from "../../../lib/meds";
import { useAuth } from "../../../lib/auth";
import { STAFF_LIVE, VIEW_ONLY_NOTE, canEditPeople, historyRows, staffKeyOf } from "../../../lib/ops-records";
import { LIVE_ELDER } from "../../../lib/ops-health";
import { centerNow } from "../../../lib/people-store";
import { HealthEditor } from "../../HealthInfo";
import { VISITS, VISIT_STATE, visitPill, sevOf, demoTel, stampNow, OPERATOR } from "../../../lib/ops-mgmt";
import { HistoryTable } from "./EditLog";
import { askDoneText, asksOf, isOpenAsk } from "../../../lib/elder-asks";
import PhoneLink from "../PhoneLink";
import OpsBand from "../OpsBand";

const RANGES = ["최근 1시간", "오늘", "최근 7일", "최근 30일"];
const docTone = (s) => (s.startsWith("서명") ? "ok" : s.startsWith("갱신") || s.startsWith("확인") || s.startsWith("미서명") ? "warn" : "muted");
const roleTone = (r) => (r.startsWith("주") ? "navy" : r.startsWith("비상") ? "gold" : "info");
const input = "card-glass min-w-0 flex-1 rounded-[10px] px-3 py-2 text-[13px] text-navy outline-none focus:ring-1 focus:ring-gold";

function Sec({ title, right, children }) {
  return (
    <div className="mt-4 first:mt-0">
      <div className="flex items-center justify-between">
        <h3 className="text-[13px] font-bold text-navy">{title}</h3>
        {right}
      </div>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

const num = (k, label) => ({ k, label, render: (r) => <span className="font-num">{r[k]}</span> });

// 어르신 수정이력 — 공용 기록(건강 정보 · 담당 컨시어지 · 가구 기록)이 위, 이 화면의 예시 이력이 아래.
// 이 가구의 어르신(데모에서는 김순자)은 건강 정보 기록(STAFF_LIVE)도 같이 본다
export const elderHistory = (state, e) => [...historyRows(state, "elder", e.name, e.name === LIVE_ELDER ? [STAFF_LIVE, staffKeyOf(e)] : [staffKeyOf(e)]), ...(e.history || [])];

// 메모 한 줄 — 고치기(이전 글은 아래 '이전 글'로 남는다) · 지우기(확인 한 번 · 감사로그에 글이 남는다)
function NoteRow({ n, ops }) {
  const [mode, setMode] = useState(null); // null | "edit" | "remove"
  const [text, setText] = useState(n.text);
  return (
    <li className="rounded-xl bg-navy/[.04] px-3 py-2 text-[12px]">
      <div className="flex justify-between gap-2 text-[11px] text-muted">
        <span>{n.who}</span>
        <span className="font-num">{n.at}{n.edited ? ` · 고침 ${n.edited}` : ""}</span>
      </div>
      {mode === "edit" ? (
        <div className="mt-1.5 flex flex-col gap-1.5">
          <input aria-label="메모 고치기" value={text} onChange={(ev) => setText(ev.target.value)} className={input} />
          <div className="flex justify-end gap-1.5">
            <Btn small ghost tone="muted" onClick={() => setMode(null)}>그만두기</Btn>
            <Btn small disabled={!text.trim() || text.trim() === n.text} onClick={() => { ops?.edit(n, text.trim()); setMode(null); }}>고친 메모 저장</Btn>
          </div>
        </div>
      ) : (
        <div className="mt-0.5 text-ink">{n.text}</div>
      )}
      {n.prev?.length > 0 && mode !== "edit" && (
        <details className="mt-1 text-[11px] text-muted">
          <summary className="cursor-pointer">이전 글 {n.prev.length}개</summary>
          <ul className="mt-1 space-y-0.5">
            {n.prev.map((p, i) => (
              <li key={i} className="line-through decoration-navy/30">{p.text}</li>
            ))}
          </ul>
        </details>
      )}
      {mode === "remove" && (
        <div className="mt-1.5 flex flex-wrap items-center justify-end gap-1.5">
          <span className="mr-auto text-[11.5px] text-ink">이 메모를 지울까요? 감사로그에는 글이 남습니다.</span>
          <Btn small ghost tone="muted" onClick={() => setMode(null)}>그대로 두기</Btn>
          <Btn small tone="navy" onClick={() => { ops?.remove(n); setMode(null); }}>지우기</Btn>
        </div>
      )}
      {!mode && ops && (
        <div className="mt-1 flex justify-end gap-1.5">
          <Btn small ghost onClick={() => { setText(n.text); setMode("edit"); }}>수정</Btn>
          <Btn small ghost tone="muted" onClick={() => setMode("remove")}>삭제</Btn>
        </div>
      )}
    </li>
  );
}

export default function ElderTabs({ e, tab, onChange }) {
  const [range, setRange] = useState(1);
  // 김순자 님(테스트 가구)의 복용약 · 질환 · 알레르기는 가구 상태 한 벌을 쓴다 — 여기서 고치면
  // 어르신 복약 미션 · 보호자 마이 · 컨시어지 · SOS 119 신고 정보가 같이 바뀐다 (2026-10-02 QA)
  const app = useAppState();
  const operator = useOperator();
  // 관제 관리자 이상만 고친다 — 일반 관제 회원은 보기만 (2026-10-28 요청 공통 원칙 · lib/ops-records.js)
  const canEdit = canEditPeople(useAuth().user);
  const [healthEdit, setHealthEdit] = useState(false);
  const shared = e.name === LIVE_ELDER && app?.state ? healthOf(app.state) : null;
  const [memo, setMemo] = useState("");
  const visits = VISITS.filter((v) => v.name === e.name);
  // 지난 방문 예시 — 관제 센터 공간의 어르신(e.live · 새로 시작)에게는 지어낸 이력을 붙이지 않는다 (2026-10-06 점검)
  const past = centerNow() ? [] : [{ id: "past-1", when: "08-19 14:00", team: `${e.branch} 팀`, memo: "8월 정기방문 · 21/21 · 검수 완료 · 보호자 열람", status: "done", followup: false }];

  switch (tab) {
    case "기본정보":
      return (
        <div>
          <KV k="이름" v={`${e.name} (${e.sex} · ${e.age}세 · ${e.born}년생)`} />
          {e.appliedName && <KV k="가입 상담 이름" v={e.appliedName} />}
          <KV k="휴대폰" v={<PhoneLink phone={e.phone} source={e.phoneSource} />} />
          <KV k="지점" v={e.branch} />
          <KV k="주소" v={e.addr} />
          <KV k="거주형태" v={e.loc === "hospital" ? "요양병원" : "자택"} />
          <KV k="장애 정도" v={e.disability} />
          <KV k="보훈" v={e.veteran} />
          <KV k="장기요양" v={e.ltc} />
          <KV k="등록 · 서비스 시작" v={`${e.regDate} · ${e.service.since}`} mono />
          <KV k="서비스 상품" v={e.service.product} />
          <KV k="결제상태" v={e.service.pay} tone={e.service.pay.startsWith("정상") ? "ok" : "warn"} />
          <KV k="월 방문일정" v={`${e.service.visitDay} · ${e.service.cycle}`} />
          <KV k="긴급연락 우선순위" v={<ol className="list-decimal pl-4">{e.priority.map((p) => <li key={p}>{p}</li>)}</ol>} />
        </div>
      );
    case "건강·질환":
      if (shared && healthEdit)
        return (
          <HealthEditor
            health={shared}
            requireReason
            onCancel={() => setHealthEdit(false)}
            onSave={(payload, reason) => {
              // 관제가 고친 것은 사유와 함께 어르신 수정이력에 (2026-10-28 요청 6 · lib/state.js setHealth)
              app.dispatch({ type: "setHealth", payload, by: operator.includes("관제") ? operator : `${operator} (관제)`, reason, role: "ops", elder: e.name });
              app.dispatch({ type: "pushEvent", payload: { kind: "건강", text: `건강 정보 수정 — ${e.name} · 복용 ${payload.meds.length}번 · 건강식품 ${payload.supplements.length}가지 · 질환 ${payload.conditions.length}가지`, color: "#8FA9CC" } });
              setHealthEdit(false);
            }}
          />
        );
      return (
        <div>
          {shared && (
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[12px] text-muted">
                어르신 · 보호자 · 컨시어지 · SOS 신고 정보와 같은 값
                {shared.custom && shared.at ? ` · 마지막 수정 ${new Date(shared.at).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}${shared.by ? ` · ${shared.by}` : ""}` : " · 첫 안심방문 등록값"}
              </span>
              {canEdit ? <Btn small onClick={() => setHealthEdit(true)}>복용약 · 질환 · 건강식품 수정</Btn> : <span className="text-[11px] text-muted">{VIEW_ONLY_NOTE}</span>}
            </div>
          )}
          <KV k="주요 질환" v={<span className="flex flex-wrap gap-1">{(shared ? shared.conditions : e.health.dx).map((d) => <Pill key={d} tone="info">{d}</Pill>)}{shared && !shared.conditions.length && "등록 없음"}</span>} />
          <KV k="복용약" v={shared ? (shared.meds.length ? <span className="block">{medSummary(shared.meds).map((m) => <span key={m} className="block">{m}</span>)}</span> : "등록 없음") : e.health.meds.join(" · ")} />
          {shared && <KV k="건강식품" v={shared.supplements.length ? <span className="block">{shared.supplements.map((x) => <span key={x.id} className="block">{supplementLine(x)}{x.expiry ? ` · 유통기한 ${x.expiry}` : ""}</span>)}</span> : "등록 없음"} />}
          <KV k="알레르기" v={shared ? shared.allergies.join(" · ") || "등록 없음" : e.health.allergy} />
          <KV k="주 이용 병원" v={e.health.hospital} />
          <KV k="관찰 메모" v={e.health.note} />
          <div className="mt-3"><Note>건강·센서 데이터는 참고자료이며 의료진의 진단을 대신하지 않습니다. 기록은 관찰 내용 · 변화 징후 · 추가 확인 필요로만 씁니다.</Note></div>
        </div>
      );
    case "보호자":
      return (
        <div>
          <Table
            dense
            cols={[
              { k: "name", label: "이름", render: (g) => <span className="font-bold text-navy">{g.name}</span> },
              { k: "rel", label: "관계" },
              { k: "role", label: "역할", render: (g) => <Pill tone={roleTone(g.role)}>{g.role}</Pill> },
              { k: "region", label: "거주" },
              { k: "tel", label: "연락", render: (g) => <PhoneLink phone={g.tel} source={g.live ? "가입 상담" : null} /> },
              { k: "consent", label: "수신동의", render: (g) => <span className="text-[11px] text-muted">{[g.consent.call && "전화", g.consent.sms && "문자", g.consent.push && "앱 푸시"].filter(Boolean).join(" · ") || "—"}</span> },
            ]}
            rows={e.guardians}
            rowKey={(g) => g.name}
            empty="연결된 보호자가 없습니다 — 상단 [보호자 연결]"
          />
          <div className="mt-2 text-[11px] text-muted">복수 보호자 연결 · 주·부·비상 우선순위 · 결제 권한 상세는 보호자 관리에서. 연결·변경은 상단 [보호자 연결] (확인 절차 · 이력 기록).</div>
        </div>
      );
    case "담당 컨시어지":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {[["주 담당", e.pri], ["부 담당", e.sub]].map(([r, n]) => (
            <div key={r} className="rounded-xl bg-navy/[.04] p-3">
              <div className="text-[11px] font-bold text-muted">{r}</div>
              <div className="mt-1 text-[15px] font-bold text-navy">{n === "—" ? <span className="text-gold">미배정</span> : n}</div>
              {n !== "—" && <div className="font-num text-[11px] text-muted">연락 {demoTel(n)} · {e.branch}</div>}
            </div>
          ))}
          <div className="text-[11px] text-muted sm:col-span-2">2인 1가구 짝 원칙 — 부 담당이 없으면 주 담당 부재 시 대체가 안 됩니다. 변경은 상단 [담당 컨시어지 변경] (확인 절차 · 이력 기록).</div>
        </div>
      );
    case "워치·센서": {
      const w = e.devices.watch;
      return (
        <div>
          {/* 이 가족이 연결한 밴드의 실제 기록 (2026-12-22) — 예시 어르신에게는 붙이지 않는다 */}
          {(e.live || centerNow()) && <OpsBand />}
          {/* 실제 가구에는 관제가 등록한 실시간 워치가 없다 — 바로 위 밴드 기록과 '워치 없음'이 같이 보이던 것을 뺐다 (2026-12-29) */}
          {!(e.live || centerNow()) && <Sec title="워치" right={<FeedPill feed={w.feed} />}>
            <KV k="기기" v={`${w.model} · ${w.id}`} />
            <KV k="마지막 수신" v={<Stamp at={w.at} />} />
            <KV k="배터리 · 착용" v={`${w.battery} · ${w.worn}`} />
            <KV k="경보 임계값" v={w.threshold} tone={w.threshold.startsWith("개별") ? "info" : undefined} />
          </Sec>}
          <Sec title="센서">
            <Table
              dense
              cols={[{ k: "type", label: "기기" }, { k: "place", label: "설치장소" }, { k: "at", label: "마지막 작동", render: (s) => <Stamp at={s.at} prefix="확인" /> }, { k: "state", label: "상태", render: (s) => <Pill tone={s.state === "정상" ? "ok" : "device"}>{s.state}</Pill> }]}
              rows={e.devices.sensors}
              rowKey={(s, i) => `${s.place}-${i}`}
              empty="설치된 센서가 없습니다."
            />
          </Sec>
          <div className="mt-2 text-[11px] text-muted">기기 등록 · 교체 · 장애이력은 웨어러블·센서 관리에서. 워치·센서 연결 변경은 [정보 수정] (사유 필수).</div>
        </div>
      );
    }
    case "건강 변화":
      return (
        <div>
          <Tabs tabs={RANGES.map((r, i) => [i, r])} value={range} onChange={setRange} />
          <div className="mt-2">
            <Table
              dense
              cols={[{ k: "m", label: "항목" }, { k: "v", label: RANGES[range], render: (r) => <span className="font-num font-bold text-navy">{r.vals[range]}</span> }, { k: "s", label: "수신", render: () => <Stamp at={e.devices.watch.at} /> }]}
              rows={e.trend.map((t) => ({ m: t[0], vals: t.slice(1) }))}
              rowKey={(r) => r.m}
              empty={e.live || centerNow() ? "실시간 워치 · 센서가 없습니다. 연결한 밴드의 걸음 · 수면 · 심박은 워치·센서 탭에서 봅니다." : "워치 · 센서 수신이 없어 건강 변화 기록이 없습니다."}
            />
          </div>
          <div className="mt-2"><Note>변화 그래프 연동 대기 — 최근 1시간 · 오늘 · 최근 7일 · 최근 30일 단위. 값은 참고자료이며 의료진의 진단을 대신하지 않습니다.</Note></div>
        </div>
      );
    case "방문관리":
      return (
        <div>
          <KV k="방문 주기 · 일정" v={`${e.service.cycle} · ${e.service.visitDay}`} />
          <KV k="담당 2인 1조" v={`주 ${e.pri} · 부 ${e.sub === "—" ? "미배정" : e.sub}`} />
          <div className="mt-2">
            <Table
              dense
              cols={[
                { k: "when", label: "일시", render: (v) => <span className="font-num">{v.when || `09-22 ${v.time}`}</span> },
                { k: "team", label: "팀" },
                { k: "memo", label: "메모" },
                { k: "st", label: "상태", render: (v) => <Pill tone={VISIT_STATE[visitPill(v)].tone}>{VISIT_STATE[visitPill(v)].label}</Pill> },
              ]}
              rows={[...visits, ...past]}
              rowKey={(v) => v.id}
            />
          </div>
          <div className="mt-2 text-[11px] text-muted">21항목 점검 · 사진 · 보호자 리포트 · 관제 검수는 방문관리 메뉴에서 이어집니다.</div>
        </div>
      );
    case "해주세요":
      return e.requests.length ? (
        <Table dense cols={[num("at", "일자"), { k: "name", label: "서비스" }, { k: "price", label: "가격 (메뉴 기준)" }, { k: "state", label: "상태", render: (r) => <Pill tone="ok">{r.state}</Pill> }]} rows={e.requests} rowKey={(r, i) => `${r.at}-${i}`} />
      ) : (
        <Empty>최근 90일 해주세요 요청이 없습니다. 방문 중 발견한 일은 방문관리에서 서비스 전환으로 접수됩니다.</Empty>
      );
    case "함께해요": {
      const t = e.together;
      return (
        <div>
          <KV k="전담 케어매니저" v={t.manager} />
          <KV k="최근 대화" v={t.lastTalk} />
          <KV k="고객 관심사" v={t.interests} />
          <KV k="관찰된 정서상태" v={<ul className="list-disc pl-4">{t.observed.map((o) => <li key={o}>{o}</li>)}</ul>} />
          <KV k="약속사항" v={t.promise} />
          <KV k="다음 확인일" v={t.nextCheck} mono />
          <KV k="보호자 공유" v={t.shared} />
          <KV k="내부 비공개 메모" v={<span className="text-muted">{t.memo}</span>} />
          <div className="mt-3"><Note>정서상태는 진단이 아닙니다 — 관찰 내용 · 변화 징후 · 추가 확인 필요로만 기록합니다.</Note></div>
        </div>
      );
    }
    case "SOS·이상징후":
      return (
        <div>
          <KV k="현재 수신 상태" v={<span className="inline-flex items-center gap-2"><FeedPill feed={e.devices.watch.feed} /><Stamp at={e.devices.watch.at} /></span>} />
          <KV k="위험도" v={<SevPill sev={sevOf(e.risk)} />} />
          <div className="mt-2">
            {e.sos.length ? (
              <Table dense cols={[{ k: "no", label: "사건번호", render: (s) => <span className="font-num font-bold text-navy">{s.no}</span> }, num("at", "발생"), { k: "cause", label: "발생원인 · 측정값 · 기준값" }, { k: "result", label: "결과" }]} rows={e.sos} rowKey={(s) => s.no} />
            ) : (
              <Empty>최근 90일 SOS · 이상징후 사건이 없습니다.</Empty>
            )}
          </div>
        </div>
      );
    case "복지혜택":
      return <Table dense cols={[{ k: "name", label: "혜택" }, { k: "state", label: "상태", render: (w) => <Pill tone={w.state.includes("이용") ? "ok" : "info"}>{w.state}</Pill> }]} rows={e.welfare} rowKey={(w) => w.name} />;
    case "동의서·서류":
      return (
        <div>
          <Table dense cols={[{ k: "name", label: "서류" }, num("at", "일자"), { k: "state", label: "상태", render: (d) => <Pill tone={docTone(d.state)}>{d.state}</Pill> }]} rows={e.docs} rowKey={(d) => d.name} />
          <div className="mt-2 text-[11px] text-muted">긴급조치(119 신고 · 병원 이송) · 출입(도어락) 동의가 없으면 SOS 대응 시 현장 진입이 지연됩니다.</div>
        </div>
      );
    case "상담·관제메모": {
      // 실제 가구(e.live)는 가구 기록(opsNotes)에 — 관제 기기끼리 같이 보고 새로고침해도 남는다. 예시 어르신은 이 화면에서만 (2026-10-18)
      const who = e.live ? operator : `${OPERATOR.name} (${OPERATOR.role})`;
      const ops = e.live
        ? app?.dispatch && {
            add: (text) => app.dispatch({ type: "addOpsNote", payload: { text, who } }),
            edit: (n, text) => app.dispatch({ type: "editOpsNote", id: n.id, text, by: who }),
            remove: (n) => app.dispatch({ type: "removeOpsNote", id: n.id, by: who, text: n.text }),
          }
        : {
            add: (text) => onChange((x) => ({ ...x, notes: [{ id: `n-${Date.now()}`, at: stampNow().slice(5), who, text }, ...x.notes] })),
            edit: (n, text) => onChange((x) => ({ ...x, notes: x.notes.map((m) => (m === n || (n.id && m.id === n.id) ? { ...m, text, edited: `${stampNow().slice(5)} ${who}`, prev: [{ text: m.text, at: m.at }, ...(m.prev || [])] } : m)) })),
            remove: (n) => onChange((x) => ({ ...x, notes: x.notes.filter((m) => m !== n && !(n.id && m.id === n.id)) })),
          };
      return (
        <div>
          <div className="flex gap-2">
            <input id={`memo-${e.name}`} aria-label="상담 · 관제메모" value={memo} onChange={(ev) => setMemo(ev.target.value)} placeholder="상담 · 관제 메모 (관찰 사실만)" className={input} />
            <Btn small disabled={!memo.trim() || !ops} onClick={() => { ops?.add(memo.trim()); setMemo(""); }}>메모 추가</Btn>
          </div>
          <p className="mt-1.5 text-[11px] text-muted">고치면 이전 글이 아래에 남고, 지우면 목록에서 빠지되 감사로그에 글이 남습니다.</p>
          <ul className="mt-3 space-y-2">
            {e.notes.length === 0 && <li><Empty>상담 · 관제 메모가 없습니다.</Empty></li>}
            {e.notes.map((n, i) => (
              <NoteRow key={n.id || `${n.at}-${i}`} n={n} ops={ops} />
            ))}
          </ul>
          {/* 어르신 부탁 — 미팅 리포트 '부탁하신 것' 한 줄 = 한 건. 컨시어지 해결 · 어르신 해결 · 취소가 같은 기록으로 보인다 (2026-10-28 요청 1) */}
          {e.live && (
            <Sec title={`어르신 부탁 (미팅 리포트) · 열림 ${asksOf(app?.state).filter(isOpenAsk).length}건`}>
              {asksOf(app?.state).length === 0 ? (
                <Empty>미팅 리포트로 받은 부탁이 없습니다.</Empty>
              ) : (
                <Table
                  dense
                  cols={[
                    { k: "text", label: "부탁" },
                    { k: "by", label: "받은 컨시어지", render: (a) => a.by || "—" },
                    { k: "status", label: "처리", render: (a) => (isOpenAsk(a) ? <Pill tone="warn">{a.shownAt ? "열림 · 어르신 앱에 보임" : "열림 · 발송 전"}</Pill> : <span className="text-[12px] text-muted">{askDoneText(a)}</span>) },
                  ]}
                  rows={asksOf(app?.state)}
                  rowKey={(a) => a.id}
                />
              )}
            </Sec>
          )}
        </div>
      );
    }
    case "수정이력":
      // 실제 가구 — 관제 · 컨시어지가 고친 것(공용 수정이력)이 위에, 이 화면에서 바꾼 것이 아래에 (2026-10-28 요청 6)
      return <HistoryTable rows={elderHistory(app?.state, e)} />;
    default:
      return null;
  }
}
