// 쇼핑몰 담당자 계정 (2027-01-01 "담당자 계정 만들기") — 쇼핑몰 관리 화면 안의 한 칸. 센터 관리자(ops1 · ops2 · ops3)에게만 보인다.
//
//  · 담당자는 이 화면에서 상품만 고친다. 관제 · 가족 · 건강 기록은 화면도 서버도 열리지 않는다 (lib/centers.js SHOP_ROLE).
//  · 만들면 임시 비밀번호를 한 번 보여 준다. 담당자는 처음 로그인할 때 새 비밀번호를 정한다.
//  · 서버는 회원 관리(pages/api/members.js)를 그대로 쓴다 — 관제 계정 · 권한 목록에도 같은 계정이 보인다.
import { useCallback, useEffect, useState } from "react";
import TempPassword from "./TempPassword";
import { Btn, Confirm, Empty, Field, Note, Panel, PanelHead, Pill } from "./ui";
import { useAuth } from "../../lib/auth";
import { MEMBER_STATUS, SHOP_ROLE, checkLoginId } from "../../lib/centers";
import { stampOf } from "../../lib/ops-records";
import { isCenterOwner } from "../../lib/test-accounts";

const ERR = {
  "schema-missing": "회원 표가 아직 없습니다. supabase/schema.sql 을 먼저 실행해 주세요.",
  "db-not-configured": "서버 저장이 켜져 있지 않습니다.",
  "login-required": "로그인이 끝났습니다. 다시 로그인해 주세요.",
  "bad-state": "그 사이 상태가 바뀌었습니다. 목록을 새로 불러왔습니다.",
  "not-found": "이 계정을 찾지 못했습니다. 목록을 새로 불러왔습니다.",
  invalid: "입력한 내용을 확인해 주세요.",
  taken: "이미 쓰는 아이디입니다. 다른 아이디를 적어 주세요.",
  network: "연결이 끊겨 처리하지 못했습니다. 잠시 뒤 다시 눌러 주세요.",
};
const errText = (code) => ERR[code] || "처리하지 못했습니다. 잠시 뒤 다시 눌러 주세요.";
const ASK = {
  password: {
    title: (m) => `${m.name} 님(${m.loginId})에게 임시 비밀번호를 발급할까요?`,
    body: "본인인지 먼저 확인해 주세요. 지금 비밀번호는 바로 쓸 수 없게 되고, 로그인해 있던 기기는 모두 다시 로그인해야 합니다.",
    label: "발급",
    tone: "warn",
  },
  suspend: {
    title: (m) => `${m.name} 님(${m.loginId}) 사용을 정지할까요?`,
    body: "지금 로그인해 있어도 15초 안에 상품을 고칠 수 없게 됩니다. '다시 사용'으로 되돌릴 수 있습니다.",
    label: "정지",
    tone: "warn",
  },
  activate: { title: (m) => `${m.name} 님(${m.loginId})이 다시 쓰게 할까요?`, body: "관제 로그인(/ops/login)에서 쓰던 비밀번호로 다시 들어올 수 있습니다.", label: "다시 사용", tone: "navy" },
  delete: {
    title: (m) => `${m.name} 님(${m.loginId}) 계정을 삭제할까요?`,
    body: "되돌릴 수 없습니다. 이 아이디로는 더 로그인할 수 없습니다. 이 담당자가 고친 상품과 변경 이력은 그대로 남습니다.",
    label: "삭제",
    tone: "warn",
  },
};

async function call(method, body) {
  try {
    const r = await fetch("/api/members", { method, cache: "no-store", ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}) });
    const j = await r.json().catch(() => ({}));
    return r.ok ? { ok: true, ...j } : { error: j.error || `http-${r.status}`, fields: j.fields };
  } catch (_) {
    return { error: "network" };
  }
}

export default function StoreManagers() {
  const { user } = useAuth();
  const owner = isCenterOwner(user?.id, user?.center);
  const [list, setList] = useState(null); // 쇼핑몰 담당 계정만 — null 은 읽는 중
  const [center, setCenter] = useState("");
  const [notice, setNotice] = useState(null);
  const [form, setForm] = useState(null); // { name, loginId, errors } — 만들기 칸이 열려 있을 때
  const [ask, setAsk] = useState(null); // { m, action }
  const [temp, setTemp] = useState(null); // { m, temp }
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const r = await call("GET");
    if (!r.ok) return setNotice(errText(r.error));
    setCenter(r.center?.name || "");
    return setList((r.members || []).filter((m) => m.role === SHOP_ROLE));
  }, []);
  useEffect(() => {
    if (owner) load();
  }, [owner, load]);
  if (!owner) return null;

  const create = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const loginId = form.loginId.trim().toLowerCase();
    const errors = { name: name.length < 2 ? "이름을 2자 이상 적어 주세요" : null, loginId: checkLoginId(loginId) };
    if (errors.name || errors.loginId) return setForm({ ...form, errors });
    setBusy(true);
    setNotice(null);
    const r = await call("POST", { action: "add-shop", name, loginId });
    setBusy(false);
    if (!r.ok) {
      setForm({ ...form, errors: r.fields || {} });
      return setNotice(r.fields ? null : errText(r.error));
    }
    setForm(null);
    setTemp({ m: r.member || { name, loginId }, temp: r.tempPassword });
    return load();
  };
  const act = async ({ m, action }) => {
    setAsk(null);
    setBusy(true);
    setNotice(null);
    const r = await call("PATCH", { id: m.id, action });
    setBusy(false);
    if (!r.ok) setNotice(errText(r.error));
    else if (r.tempPassword) setTemp({ m, temp: r.tempPassword });
    return load();
  };
  const actions = (m) => (m.status === "active" ? [["password", "비밀번호"], ["suspend", "정지"], ["delete", "삭제"]] : [["activate", "다시 사용"], ["delete", "삭제"]]);

  return (
    <Panel className="p-4 sm:p-5">
      <PanelHead
        title="쇼핑몰 담당자 계정"
        sub="이 화면에서 상품만 고치는 계정입니다. 고객 · 가족 · 건강 기록은 보지 못합니다."
        right={!form && <Btn disabled={busy} onClick={() => setForm({ name: "", loginId: "", errors: {} })}>담당자 계정 만들기</Btn>}
      />
      {notice && (
        <div role="alert" className="mt-3">
          <Note tone="warn">{notice}</Note>
        </div>
      )}
      {form && (
        <form onSubmit={create} noValidate className="mt-3 rounded-xl border border-navy/[.08] bg-white/70 p-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Field id="sm-name" label="이름" required value={form.name} onChange={(v) => setForm({ ...form, name: v.slice(0, 20), errors: { ...form.errors, name: null } })} hint="변경 이력에 이 이름이 남습니다." />
              <Err text={form.errors.name} />
            </div>
            <div>
              <Field id="sm-id" label="아이디" required value={form.loginId} onChange={(v) => setForm({ ...form, loginId: v.slice(0, 20), errors: { ...form.errors, loginId: null } })} hint="영문 소문자로 시작하는 4~20자" />
              <Err text={form.errors.loginId} />
            </div>
          </div>
          <p className="mt-2.5 text-[12px] leading-[1.6] text-muted">비밀번호는 만든 뒤에 임시 비밀번호로 한 번 보여 드립니다. 담당자가 처음 로그인할 때 새 비밀번호를 정합니다.</p>
          <div className="mt-3 flex justify-end gap-2">
            <Btn ghost tone="muted" disabled={busy} onClick={() => setForm(null)}>취소</Btn>
            <Btn type="submit" disabled={busy}>{busy ? "만드는 중" : "만들기"}</Btn>
          </div>
        </form>
      )}

      {list === null ? (
        !notice && <Empty>담당자 계정을 불러오는 중입니다.</Empty>
      ) : list.length === 0 ? (
        !form && <Empty>아직 만든 담당자 계정이 없습니다.</Empty>
      ) : (
        <ul className="mt-3 space-y-2">
          {list.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-navy/[.08] bg-white/70 px-3.5 py-2.5">
              <span className="min-w-0 flex-1 basis-[190px]">
                <span className="flex flex-wrap items-center gap-1.5 text-[14px]">
                  <b className="text-navy">{m.name}</b>
                  <span className="break-all font-num text-muted">{m.loginId}</span>
                  <Pill tone={MEMBER_STATUS[m.status]?.tone || "muted"}>{MEMBER_STATUS[m.status]?.label || m.status}</Pill>
                  {m.tempPassword && m.status === "active" && <Pill tone="gold">임시 비밀번호</Pill>}
                </span>
                <span className="mt-0.5 block text-[12px] text-muted">{m.lastLoginAt ? `마지막 로그인 ${stampOf(Date.parse(m.lastLoginAt))}` : "아직 로그인하지 않았습니다"}</span>
              </span>
              <span className="flex flex-wrap gap-1.5">
                {actions(m).map(([action, label]) => (
                  <Btn key={action} small ghost tone={action === "suspend" ? "warn" : action === "activate" ? "navy" : "muted"} disabled={busy} aria-label={`${m.name} ${label}`} onClick={() => setAsk({ m, action })}>
                    {label}
                  </Btn>
                ))}
              </span>
            </li>
          ))}
        </ul>
      )}
      {center && <p className="mt-3 text-[12px] leading-[1.7] text-muted">{center}에서 만든 계정만 보입니다. 담당자는 관제 로그인(/ops/login)에서 들어오고, 바로 이 화면이 열립니다.</p>}

      <Confirm
        open={!!ask}
        title={ask ? ASK[ask.action].title(ask.m) : ""}
        body={ask ? ASK[ask.action].body : ""}
        confirmLabel={ask ? ASK[ask.action].label : ""}
        tone={ask ? ASK[ask.action].tone : "navy"}
        onCancel={() => setAsk(null)}
        onConfirm={() => act(ask)}
      />
      <TempPassword who={temp?.m} temp={temp?.temp} where={temp ? `관제 로그인(/ops/login)에서 아이디 ${temp.m.loginId} 로 들어옵니다.` : null} onClose={() => setTemp(null)} />
    </Panel>
  );
}

const Err = ({ text }) =>
  text ? (
    <p role="alert" className="mt-1 text-[12px] font-bold" style={{ color: "#8A5D12" }}>
      {text}
    </p>
  ) : null;
