// 쇼핑몰 상품 — 화면 쪽 (2026-12-31 쇼핑몰 관리). 보호자 · 어르신 스토어 · 컨시어지 제안 · 안전진단 · 결제가 같은 목록을 쓴다.
import { useCallback, useEffect, useMemo, useState } from "react";
import { catalogOf } from "./store";

const FRESH_MS = 30 * 1000; // 화면을 옮겨 다닐 때 다시 묻지 않는 시간
let memo = null; // { at, source, products } — 마지막으로 읽은 목록
let inflight = null;

async function fetchCatalog() {
  const r = await fetch("/api/store/products", { cache: "no-store" });
  if (!r.ok) throw new Error(`http-${r.status}`);
  const j = await r.json();
  if (!Array.isArray(j.products)) throw new Error("bad-answer");
  memo = { at: Date.now(), source: j.source, products: j.products };
  return memo;
}
const read = () => {
  inflight = inflight || fetchCatalog().finally(() => (inflight = null));
  return inflight;
};

// status: loading 처음 읽는 중 · ready · error 한 번도 못 읽음. 가격은 읽은 뒤에만 보인다 — 옛 가격을 잠깐 보였다 바꾸지 않는다.
// active 가 켜질 때마다 (탭을 열 때) 새로 읽는다. fresh 는 결제 화면용 — 앞 화면이 읽어 둔 목록을 쓰지 않고 지금 값을 기다린다. 사진은 상품 표의 것, 표가 없는 배포는 예전에 이 가구에 올린 것(legacy)
export function useStoreCatalog({ active = true, fresh = false, legacyImages } = {}) {
  const [snap, setSnap] = useState(fresh ? null : memo);
  const [failed, setFailed] = useState(false);
  const load = useCallback(async (force = false) => {
    if (!force && memo && Date.now() - memo.at < FRESH_MS) return setSnap(memo);
    try {
      setSnap(await read());
      return setFailed(false);
    } catch (_) {
      return setFailed(true); // 앞에 읽은 목록이 있으면 그대로 둔다 — 결제 금액은 어차피 서버가 다시 정한다
    }
  }, []);
  useEffect(() => {
    if (active) load(fresh);
  }, [active, fresh, load]);
  const shop = useMemo(() => {
    const c = catalogOf(snap?.products || []);
    const old = snap?.source === "db" ? null : legacyImages;
    return { ...c, images: Object.fromEntries(c.items.map((i) => [i.id, i.image || old?.[i.id] || null])) };
  }, [snap, legacyImages]);
  const reload = useCallback(() => load(true), [load]);
  return { ...shop, status: snap ? "ready" : failed ? "error" : "loading", reload };
}

// ── 관리 화면 (/store-admin) ────────────────────────────────────────────────
export const STORE_ERRORS = {
  "login-required": "로그인이 끝났습니다. 다시 로그인해 주세요.",
  "ops-only": "관제 계정이나 쇼핑몰 담당 계정으로 로그인해야 합니다.",
  "owner-only": "고치기는 센터 관리자 계정(ops1 · ops2 · ops3)과 쇼핑몰 담당 계정만 할 수 있습니다.",
  "account-suspended": "이 계정은 사용이 정지되었습니다. 센터 관리자에게 문의해 주세요.",
  "account-removed": "이 계정은 더 쓸 수 없습니다. 센터 관리자에게 문의해 주세요.",
  "password-changed": "비밀번호가 바뀌었습니다. 로그아웃한 뒤 새 비밀번호로 다시 로그인해 주세요.",
  "password-temp": "임시 비밀번호로 로그인했습니다. 새 비밀번호를 정한 뒤에 쓸 수 있습니다.",
  "schema-missing": "상품 표가 아직 없습니다. Supabase SQL Editor 에서 products.sql 을 실행해 주세요.",
  "db-not-configured": "서버 저장이 켜져 있지 않습니다.",
  "not-found": "이 상품을 찾지 못했습니다. 목록을 새로 불러왔습니다.",
  changed: "그 사이 다른 관리자가 고쳤습니다. 최신 내용을 불러왔으니 확인하고 다시 저장해 주세요.",
  invalid: "입력한 내용을 확인해 주세요.",
  network: "연결이 끊겨 저장하지 못했습니다. 잠시 뒤 다시 눌러 주세요.",
};
const storeError = (code) => STORE_ERRORS[code] || "저장하지 못했습니다. 잠시 뒤 다시 눌러 주세요.";

// status: loading · ready · guest(로그인 전 — 고객용 목록만 본다) · error
// who: "wait" 로그인 확인 중 · "guest" 로그인 없음 · "user"
export function useStoreAdmin(who = "user") {
  const [s, setS] = useState({ status: "loading", ready: false, canEdit: false, products: [], log: [] });
  const load = useCallback(async () => {
    if (who === "wait") return undefined;
    const asGuest = async (why) => {
      const pub = await read();
      return setS({ status: "guest", ready: false, canEdit: false, products: pub.products, log: [], why });
    };
    try {
      if (who === "guest") return await asGuest("login-required");
      const r = await fetch("/api/store/products?manage=1", { cache: "no-store" });
      const j = await r.json().catch(() => ({}));
      if (r.ok) return setS({ status: "ready", ...j });
      if (r.status === 401 || r.status === 403) return await asGuest(j.error);
      return setS((p) => ({ ...p, status: p.status === "ready" ? "ready" : "error", why: j.error }));
    } catch (_) {
      return setS((p) => ({ ...p, status: p.status === "ready" ? "ready" : "error", why: "network" }));
    }
  }, [who]);
  useEffect(() => {
    load();
  }, [load]);
  // 저장 → { ok, id } 또는 { error, message, fields }. 저장하면 이 브라우저의 고객 화면도 새 목록을 읽는다
  const send = useCallback(
    async (method, body) => {
      try {
        const r = await fetch("/api/store/products", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        const j = await r.json().catch(() => ({}));
        if (r.ok) {
          memo = null;
          setS({ status: "ready", ready: j.ready, canEdit: j.canEdit, products: j.products, log: j.log });
          return { ok: true, id: j.id };
        }
        if (r.status === 409 || r.status === 404) await load();
        return { error: j.error || `http-${r.status}`, message: storeError(j.error), fields: j.fields };
      } catch (_) {
        return { error: "network", message: storeError("network") };
      }
    },
    [load]
  );
  return { ...s, reload: load, send };
}

// 고른 사진을 줄인 JPEG 로 — 긴 쪽 640px. 투명한 그림은 흰 바탕을 깐다(그대로 두면 검게 나온다). 읽지 못하면 던진다
export function shrinkPhoto(file, side = 640) {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, side / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(img.width * k));
      c.height = Math.max(1, Math.round(img.height * k));
      const g = c.getContext("2d");
      g.fillStyle = "#FFFFFF";
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      no(new Error("unreadable"));
    };
    img.src = url;
  });
}
