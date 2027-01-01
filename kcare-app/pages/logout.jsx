// 로그아웃 — 모든 역할이 같이 쓰는 화면 (2027-01-01 요청).
// 앱 아이콘을 길게 누르면 나오는 메뉴(public/manifest.webmanifest · android/app/build.gradle 의 shortcuts)와 보호자 마이가 연다.
//
// 열자마자 끊지 않고 한 번 묻는다 — 아이콘 메뉴에서 'SOS 도움 요청'과 나란히 있어서, 어르신이 잘못 누르면
// 로그인이 풀려 SOS 를 못 보낸다. 로그인하지 않은 채 열면 그렇다고 말하고 로그인 화면을 잇는다 (lib/auth-server.js PUBLIC_PATHS).
// ?back= — '취소'하면 돌아갈 화면 (없으면 자기 역할 홈)
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import Logo from "../components/Logo";
import { logout, safeCallback, useAuth } from "../lib/auth";
import { AREAS, areaOfRole } from "../lib/centers";
import { useSync } from "../lib/state";
import { ROLE_HOME, ROLE_LABEL } from "../lib/test-accounts";

const MAIN = "btn-press btn-dark flex min-h-[60px] w-full items-center justify-center rounded-2xl bg-navy text-[18px] font-bold text-white";

export default function LogoutPage() {
  const router = useRouter();
  const auth = useAuth();
  const sync = useSync();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const u = auth.user;
  const home = ROLE_HOME[u?.role] || "/";

  const leave = async () => {
    setBusy(true);
    setFailed(false);
    try {
      // 모아 둔 것을 다 보낸 뒤에 나간다 — 로그아웃하면 세션이 끊겨 더는 못 보낸다
      await sync.flush?.();
      // 나간 뒤에는 자기 입구로 — 이용자 · 현장 · 영업 · 관제가 입구가 다르고, 테스트 계정은 내부 주소를 쓴다
      await logout(["test", "google-sim"].includes(u.provider) ? "/login/test" : AREAS[areaOfRole(u.role)]?.login || "/login");
    } catch (_) {
      setFailed(true); // 인터넷이 끊겼다 — 로그인은 그대로 남아 있다
    }
    setBusy(false);
  };

  return (
    <>
      <Head>
        <title>로그아웃 — K-CARE</title>
        <meta name="theme-color" content="#F8F7F4" />
      </Head>
      <main className="flex min-h-screen items-center justify-center bg-[#F8F7F4] px-4 py-10">
        <div className="w-full max-w-[420px] rounded-[26px] bg-white p-6 shadow-[0_18px_44px_-24px_rgba(10,31,60,.4)]">
          <Logo height={30} />
          {auth.status === "loading" ? (
            <h1 className="mt-5 text-[22px] font-black text-navy">로그인을 확인하고 있습니다</h1>
          ) : u ? (
            <>
              <h1 className="mt-5 text-[26px] font-black leading-[1.35] text-navy">로그아웃할까요?</h1>
              <p className="mt-2 text-[17px] leading-[1.65] text-ink">
                지금 <b>{u.name || "이 계정"}</b>
                {ROLE_LABEL[u.role] ? ` (${ROLE_LABEL[u.role]})` : ""} 계정으로 로그인되어 있습니다. 다시 쓰려면 로그인해야 합니다.
              </p>
              {u.role === "elder" && (
                <p className="mt-4 rounded-2xl border border-amber/30 bg-[#FFF7E8] px-4 py-3.5 text-[17px] font-bold leading-[1.6] text-amber">로그아웃하면 이 휴대전화에서 SOS 도움 요청과 방문 요청을 보낼 수 없습니다.</p>
              )}
              {failed && (
                <p role="alert" className="mt-4 text-[16px] font-bold leading-[1.6] text-amber">
                  로그아웃하지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.
                </p>
              )}
              <button type="button" onClick={leave} disabled={busy} className={`${MAIN} mt-6 disabled:opacity-60`}>
                {busy ? "로그아웃하는 중…" : "로그아웃"}
              </button>
              <Link href={safeCallback(router.query.back, home)} className="btn-press mt-3 flex min-h-[60px] w-full items-center justify-center rounded-2xl border border-navy/20 text-[18px] font-bold text-navy">
                취소
              </Link>
            </>
          ) : (
            <>
              <h1 className="mt-5 text-[26px] font-black leading-[1.35] text-navy">로그인되어 있지 않습니다</h1>
              <p className="mt-2 text-[17px] leading-[1.65] text-ink">이미 로그아웃된 상태입니다. 다시 쓰려면 아이디와 비밀번호로 로그인해 주세요.</p>
              <Link href="/login" className={`${MAIN} mt-6`}>
                로그인 화면으로
              </Link>
            </>
          )}
        </div>
      </main>
    </>
  );
}
