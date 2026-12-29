// 밴드 건강 기록 — 화면 쪽 (2026-12-22). 서버는 pages/api/health/*, 규칙은 lib/health.js.
// 표를 아직 만들지 않았거나(ready: false) 연결한 어르신이 없으면 elders 가 비고, 화면은 예전처럼 '연결하지 않았어요'를 보인다.
import { useCallback, useEffect, useState } from "react";
import { withFamily } from "./scope";
import { useAuth } from "./auth";

const AGAIN_MS = 5 * 60e3; // 켜 둔 화면(관제)이 다시 읽는 간격 — 앱은 15분마다 올린다

export function useHealth({ on = true } = {}) {
  const user = useAuth().user;
  const live = !!user?.household && on;
  // seen — 지금 조건(live)으로 한 번이라도 읽었는지. 로그인 확인이 늦게 끝날 때 '연결 안 함'이 잠깐 비치지 않게
  const [s, setS] = useState({ seen: null, ready: false, elders: [], askedAt: null, failed: false });
  const load = useCallback(async () => {
    if (!live) return setS({ seen: live, ready: false, elders: [], askedAt: null, failed: false });
    try {
      const r = await fetch(withFamily("/api/health"), { cache: "no-store" });
      const j = await r.json().catch(() => ({}));
      // 못 읽은 것을 '연결 안 함'으로 보이면 안 된다 — 이미 받은 값은 두고 실패만 적는다
      setS((p) => (r.ok ? { seen: live, ready: !!j.ready, elders: Array.isArray(j.elders) ? j.elders : [], askedAt: j.askedAt || null, failed: false } : { ...p, seen: live, failed: true }));
    } catch (_) {
      setS((p) => ({ ...p, seen: live, failed: true }));
    }
    return undefined;
  }, [live]);
  useEffect(() => {
    load();
    // 앱의 연결 화면에서 돌아왔을 때 · 화면을 다시 켰을 때 새로 읽는다
    const again = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", again);
    const t = live ? setInterval(again, AGAIN_MS) : null;
    return () => {
      document.removeEventListener("visibilitychange", again);
      clearInterval(t);
    };
  }, [load, live]);
  return { ...s, loading: s.seen !== live, live, reload: load };
}

async function send(url, method, body) {
  try {
    const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return { ok: r.ok, j: await r.json().catch(() => ({})) };
  } catch (_) {
    return { ok: false, j: { error: "network" } };
  }
}
export const askLinkCode = (agree) => send("/api/health/code", "POST", { agree });
export const unlinkHealth = (elderId) => send(withFamily("/api/health"), "DELETE", { elderId });

// ── 관제 › 밴드 연결 (2026-12-29 · pages/api/health/center.js) — 센터 어르신 모두의 연결 단계 ──
const CENTER_MS = 60e3; // 연결을 돕는 동안 보는 화면이라 1분마다
export function useBandCenter() {
  const [s, setS] = useState({ status: "loading", elders: [], error: null });
  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/health/center", { cache: "no-store" });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return setS((p) => ({ ...p, status: p.status === "ready" ? "ready" : "error", error: j.error || `http-${r.status}` }));
      return setS({ status: j.ready ? "ready" : "off", elders: Array.isArray(j.elders) ? j.elders : [], error: null });
    } catch (_) {
      return setS((p) => ({ ...p, status: p.status === "ready" ? "ready" : "error", error: "network" }));
    }
  }, []);
  useEffect(() => {
    load();
    const t = setInterval(() => !document.hidden && load(), CENTER_MS);
    return () => clearInterval(t);
  }, [load]);
  return { ...s, reload: load };
}
export const askBand = (elderId) => send("/api/health/center", "POST", { action: "ask", elderId });
export const saveBandCheck = (elderId, result) => send("/api/health/center", "POST", { action: "check", elderId, result });
// 한 가족의 실제 값 — 목록에는 값을 싣지 않고, 어르신을 열었을 때만 읽는다
export async function readBand(household, elderId) {
  try {
    const r = await fetch(`/api/health?hh=${encodeURIComponent(household)}`, { cache: "no-store" });
    if (!r.ok) return { failed: true };
    return { me: (await r.json()).elders?.find((e) => e.elderId === elderId) || null };
  } catch (_) {
    return { failed: true };
  }
}
