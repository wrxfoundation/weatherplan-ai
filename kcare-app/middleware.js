// 0) 앱 시작 주소(/start) — 홈 화면에 깐 앱 · 구글 플레이 앱(TWA)이 여는 주소 (public/manifest.webmanifest start_url).
//    로그인한 사람은 자기 역할 홈으로, 아니면 로그인 화면으로 보낸다. 앱을 열었는데 서비스 소개(광고 화면)가 뜨지 않게 한다 (2026-11-26).
// 1) 맨 처음 화면(/) — 로그인한 사람은 서비스 소개가 아니라 자기 역할 홈으로 보낸다 (2026-11-06 랜딩 요청 1장).
// 2) 베타 잠금 — BETA_REQUIRE_LOGIN=1 이면 로그인(테스트 계정 또는 구글)을 해야 화면이 열린다.
//    기본은 꺼져 있다 (토스 심사·시연처럼 누구나 봐야 하는 때가 있어서).
//    로그인 설정(NEXTAUTH_SECRET + 테스트 비밀번호 또는 구글 키)이 없으면 잠그지 않는다 — 잠그면 아무도 못 들어온다.
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { betaGateOn, isAllowedToken, isPublicPath, sessionConfigured } from "./lib/auth-server";
import { ROLE_HOME } from "./lib/roles";
import { isHcMode } from "./lib/app-mode";

export async function middleware(req) {
  const { pathname, search } = req.nextUrl;

  if (pathname === "/start") {
    const url = req.nextUrl.clone();
    // 구글 플레이 앱(TWA)은 /start?app=android 로 연다 — 그 표시만 다음 화면으로 넘기고 다른 값은 버린다 (lib/app-mode.js)
    // hc 는 밴드 연결을 할 줄 아는 앱(1.1.0 ~)의 표시다 — 아는 값일 때만 같이 넘긴다
    const hc = req.nextUrl.searchParams.get("hc");
    url.search = req.nextUrl.searchParams.get("app") === "android" ? `?app=android${isHcMode(hc) ? `&hc=${hc}` : ""}` : "";
    // 로그인 설정이 없는 배포(시연)는 예전 시작 화면 그대로 — 어르신 화면
    if (!sessionConfigured()) {
      url.pathname = "/elder";
      return NextResponse.redirect(url);
    }
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET }).catch(() => null);
    url.pathname = (isAllowedToken(token) && ROLE_HOME[token.role]) || "/login";
    return NextResponse.redirect(url);
  }

  if (pathname === "/") {
    // ?intro=1 — 로그인한 채로 서비스 소개를 봐야 하는 사람(파트너의 '서비스 소개 열기')은 그대로 연다
    if (!sessionConfigured() || req.nextUrl.searchParams.has("intro")) return NextResponse.next();
    // 세션을 읽다 실패해도 소개 화면은 열려야 한다
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET }).catch(() => null);
    const home = isAllowedToken(token) ? ROLE_HOME[token.role] : null;
    if (!home) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = home;
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (!betaGateOn()) return NextResponse.next();
  if (isPublicPath(pathname)) return NextResponse.next();

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const ok = isAllowedToken(token);
  if (ok) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "login-required" }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = `?callbackUrl=${encodeURIComponent(pathname + search)}${token ? "&error=NotAllowed" : ""}`;
  return NextResponse.redirect(url);
}

// 정적 파일·Next 내부 경로는 검사하지 않는다 (public 의 이미지·영상·지도 타일·manifest 등)
export const config = {
  matcher: [
    "/((?!_next/|favicon|brand/|demo/|hero/|bg/|tiles/|.*\\.(?:svg|png|jpg|jpeg|webp|gif|mp4|webm|wav|mp3|ico|txt|xml|json|webmanifest|woff2?|css|js|map)$).*)",
  ],
};
