// 쇼핑몰 관리 — 상품 목록 · 고치기 · 새 상품 (2026-12-31). 화면은 /store-admin.
//
//  · 저장하면 고객 화면(보호자 · 어르신 스토어 · 컨시어지 제안 · 안전진단)과 결제 금액에 바로 반영된다.
//    그래서 저장 전에 바뀌는 것을 '전 → 후'로 한 번 더 보여 준다.
//  · 지우기는 없다 — 지난 주문과 안전진단이 상품 번호를 가리킨다. 안 팔 상품은 '판매 중지' 또는 '숨김'.
//  · 바뀐 칸만 보낸다(edits). 다른 관리자가 먼저 고쳤으면 서버가 거절하고, 새로 읽은 값 위에 내가 고친 칸만 다시 얹는다.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import StoreManagers from "./StoreManagers";
import { Btn, Confirm, Drawer, Empty, Field, Note, Panel, PanelHead, Pill } from "./ui";
import ProductSheet, { GOODS_LOOK } from "../ProductSheet";
import { Clay } from "../clay";
import { TONE as DS_TONE } from "../ds";
import { useAuth } from "../../lib/auth";
import { COMPANY } from "../../lib/company";
import { fmtWon } from "../../lib/config";
import { SAFETY_SECTIONS } from "../../lib/safety";
import { stampOf } from "../../lib/ops-records";
import { SHOP_ROLE } from "../../lib/centers";
import { EFFECT_MAX, IMAGE_MAX_CHARS, NAME_MAX, PRODUCT_FACTS, PRODUCT_LABEL, PRODUCT_STATUS, STORE_CATEGORY, checkProduct, shopItem } from "../../lib/store";
import { STORE_ERRORS, shrinkPhoto, useStoreAdmin } from "../../lib/store-client";

const NEW = "new";
const BLANK = { id: NEW, name: "", effect: "", price: null, status: "sale", image: null, contact: COMPANY.tel };
const STATUS_TONE = { sale: "ok", stopped: "warn", hidden: "muted" };
const STATUS_HINT = {
  sale: "고객 화면에 보이고 담을 수 있습니다.",
  stopped: "고객 화면에 '판매 중지'로 보이고 담을 수 없습니다.",
  hidden: "고객 화면에 나오지 않습니다.",
};
// 안전진단에서 '아니오'가 나오면 자동으로 담기는 상품
const SAFETY_IDS = new Set(SAFETY_SECTIONS.flatMap((s) => s.items.map((i) => i.fix)).filter(Boolean));
const won = (v) => (v === null || v === undefined || v === "" ? "가격 확정 전" : fmtWon(Number(v)));
const digits = (v) => String(v ?? "").replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 9);
const comma = (v) => (digits(v) ? Number(digits(v)).toLocaleString("ko-KR") : "");
const show = (k, v) => (k === "price" ? won(v) : k === "status" ? PRODUCT_STATUS[v] : k === "image" ? (v ? "사진 있음" : "사진 없음") : v || "비움");
const logSay = (l, v) => (v === null ? (l.field === "price" ? "가격 확정 전" : "비움") : l.field === "price" ? fmtWon(Number(v)) : v);

function Thumb({ p, size = 56 }) {
  const look = GOODS_LOOK[p.id] || { tone: "stone", clay: null };
  return (
    <span className="flex shrink-0 items-center justify-center overflow-hidden rounded-xl" style={{ width: size, height: size, background: DS_TONE[look.tone].bg }}>
      {p.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.image} alt="" className="h-full w-full object-cover" />
      ) : look.clay ? (
        <Clay name={look.clay} size={Math.round(size * 0.68)} />
      ) : (
        <span className="px-1 text-center text-[10px] font-bold leading-[1.3] text-muted">사진 없음</span>
      )}
    </span>
  );
}

export default function StoreAdmin() {
  const auth = useAuth();
  const { status, ready, canEdit, products, log, why, reload, send } = useStoreAdmin(auth.status === "loading" ? "wait" : auth.user?.household || auth.user?.role === SHOP_ROLE ? "user" : "guest");
  const [openId, setOpenId] = useState(null); // 고치는 상품 번호 · NEW
  const [edits, setEdits] = useState({}); // 바뀐 칸만
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState(null); // { tone, text } — 저장 결과
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(null); // "save" 저장 확인 · "leave" 고친 것 버리기 확인
  const [preview, setPreview] = useState(false);
  const fileRef = useRef(null);

  const base = openId === NEW ? BLANK : products.find((p) => p.id === openId) || null;
  const draft = base ? { ...base, ...edits } : null;
  const changed = base ? Object.keys(edits).filter((k) => (edits[k] || null) !== (base[k] || null)) : [];
  const dirty = changed.length > 0;

  // 고치던 것이 있는데 창을 닫으려 하면 브라우저가 한 번 묻는다
  useEffect(() => {
    if (!dirty) return undefined;
    const stop = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", stop);
    return () => window.removeEventListener("beforeunload", stop);
  }, [dirty]);

  const set = (k, v) => {
    setEdits((e) => ({ ...e, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const open = (id) => {
    setOpenId(id);
    setEdits({});
    setErrors({});
    setMsg(null);
  };
  const close = () => {
    setOpenId(null);
    setEdits({});
    setErrors({});
    setAsking(null);
  };

  const pickPhoto = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = ""; // 같은 파일을 다시 골라도 바뀐 것으로 잡히게
    if (!f) return;
    try {
      const url = await shrinkPhoto(f);
      if (url.length > IMAGE_MAX_CHARS) throw new Error("too-big");
      set("image", url);
    } catch (_) {
      setErrors((x) => ({ ...x, image: "이 사진은 읽지 못했습니다. JPG 나 PNG 사진으로 올려 주세요." }));
    }
  };

  // 저장 누름 → 입력 확인 → 바뀌는 것을 보여 주고 한 번 더 묻는다
  const review = () => {
    const input = Object.fromEntries((openId === NEW ? ["name", "effect", "price", "status", ...PRODUCT_FACTS.map(([k]) => k)] : changed).map((k) => [k, draft[k]]));
    const { fields } = checkProduct(input, { partial: openId !== NEW });
    setErrors(fields);
    setMsg(null);
    if (!Object.keys(fields).length) setAsking("save");
  };
  const save = async () => {
    setBusy(true);
    const isNew = openId === NEW;
    const keys = isNew ? ["name", "effect", "price", "status", "image", ...PRODUCT_FACTS.map(([k]) => k)] : changed;
    const product = Object.fromEntries(keys.map((k) => [k, draft[k] ?? null]));
    const r = isNew ? await send("POST", { product }) : await send("PATCH", { id: base.id, version: base.version, product });
    setBusy(false);
    setAsking(null);
    if (r.ok) {
      close();
      setMsg({ tone: "ok", text: `${product.name || base.name} — 저장했습니다. 고객 화면에 바로 반영됩니다.` });
      return;
    }
    if (r.fields) setErrors(r.fields);
    setMsg({ tone: "warn", text: r.message });
  };
  const move = async (i, by) => {
    const ids = products.map((p) => p.id);
    [ids[i], ids[i + by]] = [ids[i + by], ids[i]];
    setBusy(true);
    const r = await send("PATCH", { order: ids });
    setBusy(false);
    setMsg(r.ok ? { tone: "ok", text: "순서를 바꿨습니다." } : { tone: "warn", text: r.message });
  };

  if (status === "loading") return <Empty>상품을 불러오는 중입니다.</Empty>;
  if (status === "error")
    return (
      <Panel className="p-5">
        <p className="text-[14px] text-ink">{STORE_ERRORS[why] && why !== "network" ? STORE_ERRORS[why] : "상품을 불러오지 못했습니다."}</p>
        <Btn className="mt-3" onClick={reload}>다시 불러오기</Btn>
      </Panel>
    );

  const count = (s) => products.filter((p) => p.status === s).length;
  const nameOf = (id) => products.find((p) => p.id === id)?.name || id;
  const logs = openId && openId !== NEW ? log.filter((l) => l.product_id === openId) : log;

  return (
    <div className="space-y-4">
      {!canEdit && (
        <Note tone="info">
          {status === "guest"
            ? auth.user
              ? `${STORE_ERRORS[why] || "로그인이 끝났습니다. 다시 로그인해 주세요."} 지금은 고객 화면에 나가는 상품만 보입니다.`
              : "로그인하지 않은 시연 화면입니다 — 보기만 할 수 있습니다. 고치려면 센터 관리자나 쇼핑몰 담당 계정으로 로그인해 주세요."
            : !ready
              ? "아직 고칠 수 없습니다. Supabase SQL Editor 에서 products.sql 을 한 번 실행하면 여기서 바로 고칠 수 있습니다. 그때까지 고객 화면은 아래 기본 상품으로 나갑니다."
              : "보기만 할 수 있습니다. 고치기는 센터 관리자와 쇼핑몰 담당 계정이 합니다."}
        </Note>
      )}
      {msg && !openId && (
        <div role="status">
          <Note tone={msg.tone}>{msg.text}</Note>
        </div>
      )}

      <Panel className="p-4 sm:p-5">
        <PanelHead
          title="상품"
          sub={`${STORE_CATEGORY.name} · 판매 중 ${count("sale")} · 판매 중지 ${count("stopped")}${count("hidden") ? ` · 숨김 ${count("hidden")}` : ""}`}
          right={canEdit && <Btn onClick={() => open(NEW)}>새 상품 등록</Btn>}
        />
        <ul className="mt-3 space-y-2">
          {products.map((p, i) => (
            <li key={p.id} className="flex items-center gap-2 rounded-xl border border-navy/[.08] bg-white/70 p-2.5">
              {canEdit && (
                <span className="flex shrink-0 flex-col gap-1">
                  {[
                    [-1, "▲", "위로", i === 0],
                    [1, "▼", "아래로", i === products.length - 1],
                  ].map(([by, mark, label, end]) => (
                    <button
                      key={label}
                      type="button"
                      disabled={end || busy}
                      onClick={() => move(i, by)}
                      aria-label={`${p.name} ${label}`}
                      className="btn-press btn-inline flex h-[26px] w-[30px] items-center justify-center rounded-md border border-navy/15 text-[10px] text-navy disabled:opacity-30"
                    >
                      {mark}
                    </button>
                  ))}
                </span>
              )}
              <button type="button" onClick={() => open(p.id)} className="btn-press flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg p-1 text-left sm:flex-nowrap">
                <Thumb p={p} />
                <span className="min-w-0 flex-1 basis-[150px]">
                  <span className="block break-words text-[14px] font-bold leading-[1.45] text-navy">{p.name}</span>
                  <span className="block truncate text-[12px] text-muted">{p.effect || "설명 없음"}</span>
                  <span className="mt-1 flex flex-wrap gap-1">
                    {SAFETY_IDS.has(p.id) && <Pill tone="info">안전진단 자동 담기</Pill>}
                    {PRODUCT_FACTS.some(([k]) => !p[k]) && <Pill tone="muted">상품 정보 {PRODUCT_FACTS.filter(([k]) => !p[k]).length}칸 비어 있음</Pill>}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2.5">
                  <span className="font-num text-[15px] font-bold text-navy">{p.price === null && p.status !== "sale" ? "—" : won(p.price)}</span>
                  <Pill tone={STATUS_TONE[p.status]}>{PRODUCT_STATUS[p.status]}</Pill>
                  <span aria-hidden className="text-[12px] font-bold text-muted">{canEdit ? "고치기" : "보기"}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {products.length === 0 && <Empty>등록한 상품이 없습니다.</Empty>}
        <p className="mt-3 text-[12px] leading-[1.7] text-muted">
          저장하면 보호자 · 어르신 스토어, 컨시어지 제안, 안전진단, 결제 금액에 바로 반영됩니다. 배송비는 모두 무료로 나갑니다. 이미 끝난 주문과 이미 보낸 결제 부탁 · 제안은 그때 금액 그대로입니다.
        </p>
      </Panel>

      <StoreManagers />

      {ready && (
        <Panel className="p-4 sm:p-5">
          <PanelHead title="변경 이력" sub="최근 60건 — 누가 언제 무엇을 바꿨는지" />
          <LogList rows={log} nameOf={nameOf} />
        </Panel>
      )}

      <Drawer
        open={!!draft && !preview}
        onClose={() => (asking ? null : dirty ? setAsking("leave") : close())}
        title={openId === NEW ? "새 상품 등록" : canEdit ? "상품 고치기" : "상품 보기"}
        sub={openId === NEW ? STORE_CATEGORY.name : base?.updated_at ? `마지막 수정 ${stampOf(Date.parse(base.updated_at))}${base.updated_by ? ` · ${base.updated_by}` : ""}` : STORE_CATEGORY.name}
        width={560}
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Btn ghost onClick={() => setPreview(true)}>고객 화면으로 미리보기</Btn>
            {canEdit && (
              <Btn onClick={review} disabled={busy || !dirty}>
                {openId === NEW ? "등록하기" : dirty ? `저장하기 (${changed.length}칸 바뀜)` : "바뀐 것 없음"}
              </Btn>
            )}
          </div>
        }
      >
        {draft && (
          <div className="space-y-4">
            {msg && (
              <div role="alert">
                <Note tone={msg.tone}>{msg.text}</Note>
              </div>
            )}
            {SAFETY_IDS.has(draft.id) && (
              <Note tone="info">첫 방문 안전진단에서 &lsquo;아니오&rsquo;가 나오면 자동으로 담기는 상품입니다. 같은 용도의 물건으로만 바꿔 주세요. 다른 물건은 &lsquo;새 상품 등록&rsquo;으로 올립니다.</Note>
            )}

            <section aria-label="사진" className="flex items-center gap-3">
              <Thumb p={draft} size={88} />
              <div className="min-w-0">
                {canEdit && (
                  <div className="flex flex-wrap gap-2">
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pickPhoto} aria-label="상품 사진 파일" />
                    <Btn small ghost onClick={() => fileRef.current?.click()}>{draft.image ? "사진 바꾸기" : "사진 올리기"}</Btn>
                    {draft.image && <Btn small ghost tone="muted" onClick={() => set("image", null)}>사진 빼기</Btn>}
                  </div>
                )}
                <p className="mt-1.5 text-[12px] leading-[1.6] text-muted">{draft.image ? "고객 화면에 이 사진이 나갑니다." : GOODS_LOOK[draft.id] ? "사진이 없으면 지금 보이는 그림이 나갑니다." : "사진이 없으면 '사진 준비 중'으로 나갑니다."}</p>
                <Err text={errors.image} />
              </div>
            </section>

            <div>
              <Field id="sp-name" label="상품명" required value={draft.name || ""} onChange={(v) => set("name", v.slice(0, NAME_MAX + 20))} disabled={!canEdit} hint={`${(draft.name || "").length} / ${NAME_MAX}자`} />
              <Err text={errors.name} />
            </div>
            <div>
              <label htmlFor="sp-effect" className="block">
                <span className="text-[11px] font-bold text-muted">상품 설명</span>
                <textarea
                  id="sp-effect"
                  rows={5}
                  value={draft.effect || ""}
                  onChange={(e) => set("effect", e.target.value)}
                  disabled={!canEdit}
                  className="card-glass mt-1 w-full rounded-[10px] px-3 py-2 text-[13px] font-medium leading-[1.7] text-navy outline-none focus:ring-1 focus:ring-gold disabled:opacity-60"
                />
                <span className="mt-1 block text-[11px] leading-[1.6] text-muted">
                  {(draft.effect || "").length} / {EFFECT_MAX}자 · 줄을 바꾸면 고객 화면에도 줄이 바뀝니다. 병을 낫게 하거나 막아 준다는 말은 쓰지 않습니다.
                </span>
              </label>
              <Err text={errors.effect} />
            </div>
            <div>
              <label htmlFor="sp-price" className="block">
                <span className="text-[11px] font-bold text-muted">판매가</span>
                <span className="mt-1 flex items-center gap-2">
                  <input
                    id="sp-price"
                    inputMode="numeric"
                    value={comma(draft.price)}
                    onChange={(e) => set("price", digits(e.target.value) ? Number(digits(e.target.value)) : null)}
                    disabled={!canEdit}
                    className="card-glass w-[180px] rounded-[10px] px-3 py-2 text-right font-num text-[16px] font-bold text-navy outline-none focus:ring-1 focus:ring-gold disabled:opacity-60"
                  />
                  <span className="text-[13px] font-bold text-navy">원</span>
                </span>
                <span className="mt-1 block text-[11px] leading-[1.6] text-muted">비워 두면 &lsquo;가격 확정 전&rsquo;으로 보이고 담을 수 없습니다. 고객이 내는 금액 그대로 적습니다 (배송비 무료).</span>
              </label>
              <Err text={errors.price} />
            </div>

            <fieldset disabled={!canEdit}>
              <legend className="text-[11px] font-bold text-muted">판매 상태</legend>
              <div className="mt-1 grid grid-cols-3 gap-2">
                {Object.entries(PRODUCT_STATUS).map(([k, label]) => {
                  const on = draft.status === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={on}
                      onClick={() => set("status", k)}
                      className={`btn-press min-h-[44px] rounded-[10px] border text-[13px] font-bold disabled:opacity-70 ${on ? "border-navy bg-navy text-white" : "border-navy/15 bg-white text-navy"}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1 text-[11px] text-muted">{STATUS_HINT[draft.status]}</p>
              <Err text={errors.status} />
            </fieldset>

            <section aria-label="상품 정보 고시" className="space-y-3 border-t border-navy/[.08] pt-4">
              <div>
                <h4 className="text-[13px] font-bold text-navy">상품 정보 고시</h4>
                <p className="mt-0.5 text-[11px] leading-[1.6] text-muted">전자상거래법에 따라 고객에게 보여야 하는 항목입니다. 비워 두면 &lsquo;확인 중&rsquo;으로 나갑니다.</p>
              </div>
              {PRODUCT_FACTS.map(([k, label]) => (
                <div key={k}>
                  <Field id={`sp-${k}`} label={label} value={draft[k] || ""} onChange={(v) => set(k, v)} disabled={!canEdit} />
                  <Err text={errors[k]} />
                </div>
              ))}
            </section>

            {openId !== NEW && ready && (
              <section aria-label="이 상품의 변경 이력" className="border-t border-navy/[.08] pt-4">
                <h4 className="text-[13px] font-bold text-navy">이 상품의 변경 이력</h4>
                <LogList rows={logs} />
              </section>
            )}
          </div>
        )}
      </Drawer>

      <Confirm
        open={asking === "save"}
        title={openId === NEW ? "이 상품을 등록할까요?" : "이렇게 바꿀까요?"}
        body={draft?.status === "hidden" ? "저장하면 고객 화면에서는 보이지 않습니다." : "저장하면 고객 화면에 바로 반영됩니다."}
        confirmLabel={busy ? "저장하는 중" : openId === NEW ? "등록" : "저장"}
        onConfirm={() => !busy && save()}
        onCancel={() => setAsking(null)}
      >
        {draft && (
          <dl className="mt-3 max-h-[46vh] space-y-2 overflow-y-auto rounded-xl bg-navy/[.04] px-3.5 py-3 text-[13px]">
            {(openId === NEW ? ["name", "price", "status"] : changed).map((k) => (
              <div key={k}>
                <dt className="text-[11px] font-bold text-muted">{PRODUCT_LABEL[k]}</dt>
                <dd className="whitespace-pre-line break-words leading-[1.6] text-ink">
                  {openId !== NEW && <span className="text-muted">{show(k, base[k])} → </span>}
                  <b className="text-navy">{k === "image" && base.image && draft.image ? "다른 사진" : show(k, draft[k])}</b>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </Confirm>
      <Confirm open={asking === "leave"} title="고친 내용을 버릴까요?" body="아직 저장하지 않았습니다." confirmLabel="버리기" cancelLabel="계속 고치기" onConfirm={close} onCancel={() => setAsking(null)} />

      {/* 고객 화면으로 미리보기 — 고객이 보는 상품 정보 시트 그대로 (저장 전 내용) */}
      {preview &&
        draft &&
        createPortal(
          <div style={{ position: "relative", zIndex: 1250 }}>
            <ProductSheet item={{ ...shopItem(draft), name: draft.name || "상품명" }} image={draft.image} category={STORE_CATEGORY} onClose={() => setPreview(false)} />
          </div>,
          document.body
        )}
    </div>
  );
}

const Err = ({ text }) =>
  text ? (
    <p role="alert" className="mt-1 text-[12px] font-bold" style={{ color: "#8A5D12" }}>
      {text}
    </p>
  ) : null;

function LogList({ rows, nameOf }) {
  if (!rows.length) return <p className="mt-2 text-[12px] text-muted">아직 바꾼 기록이 없습니다.</p>;
  return (
    <ul className="mt-2 divide-y divide-navy/[.06]">
      {rows.map((l) => (
        <li key={l.id} className="py-2 text-[12.5px] leading-[1.6]">
          <span className="font-num text-[11px] text-muted">
            {stampOf(Date.parse(l.at))} · {l.by_name || "—"}
          </span>
          <div className="break-words text-ink">
            {nameOf && <b className="text-navy">{nameOf(l.product_id)} · </b>}
            {l.field === "created" ? (
              "새 상품으로 등록"
            ) : (
              <>
                {PRODUCT_LABEL[l.field] || l.field} <span className="text-muted">{logSay(l, l.before)}</span> → <b>{logSay(l, l.after)}</b>
              </>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
