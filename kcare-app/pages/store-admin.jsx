import Head from "next/head";
import Link from "next/link";
import Logo from "../components/Logo";
import RoleGate from "../components/RoleGate";
import StoreAdmin from "../components/ops/StoreAdmin";
import { logout, useAuth } from "../lib/auth";
import { SHOP_ROLE } from "../lib/centers";

const NAV = "btn-press inline-flex items-center rounded-[10px] border border-white/25 px-3.5 py-2 text-[12px] font-bold text-white";
const LOGIN = "/ops/login?callbackUrl=%2Fstore-admin";

// 쇼핑몰 관리 (2026-12-31 "쇼핑몰은 관리자 기능을 따로 만들어서 상품명 · 설명 · 가격 등을 자체적으로 관리하게").
// 관제와 쇼핑몰 담당 계정(2027-01-01)이 연다. 고치기는 센터 관리자(ops1 · ops2 · ops3)와 쇼핑몰 담당만 — 서버(pages/api/store/products.js)가 같은 규칙으로 막는다.
export default function StoreAdminPage() {
  const { enabled, status, user } = useAuth();
  const shop = user?.role === SHOP_ROLE;
  return (
    <RoleGate role={["ops", SHOP_ROLE]} title="쇼핑몰 관리">
      <Head>
        <title>쇼핑몰 관리 | K-CARE</title>
      </Head>
      <div className="console-bg min-h-screen text-ink">
        <header className="flex flex-wrap items-center gap-x-4 gap-y-2 bg-navy px-5 py-3.5">
          <Logo height={26} tone="onDark" beta />
          <h1 className="text-[15px] font-bold text-white">쇼핑몰 관리</h1>
          <nav aria-label="다른 화면" className="ml-auto flex flex-wrap gap-2">
            {shop ? (
              <>
                <Link href="/account" className={NAV}>
                  내 정보
                </Link>
                <button type="button" onClick={() => logout(LOGIN)} className={NAV}>
                  로그아웃
                </button>
              </>
            ) : (
              <>
                {enabled && status === "unauthenticated" && (
                  <Link href={LOGIN} className={NAV}>
                    로그인
                  </Link>
                )}
                {status !== "loading" && (
                  <Link href="/dispatch" className={NAV}>
                    관제로
                  </Link>
                )}
              </>
            )}
          </nav>
        </header>
        <main className="mx-auto w-full max-w-[980px] px-4 py-5 sm:px-6">
          <StoreAdmin />
        </main>
      </div>
    </RoleGate>
  );
}
