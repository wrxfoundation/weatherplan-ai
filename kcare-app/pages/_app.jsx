import "leaflet/dist/leaflet.css";
import "../styles/globals.css";
import Head from "next/head";
import { useEffect } from "react";
import { AppStateProvider } from "../lib/state";
import { AuthProvider, useAuth } from "../lib/auth";
import Boundary from "../components/Boundary";
import { APP_PARAM, HC_PARAM, rememberAppMode } from "../lib/app-mode";

// 검색에 여는 화면 — 서비스 소개와 상담 신청 둘뿐이다 (2026-11-06 랜딩 요청 1장). 나머지는 전부 noindex.
// 같은 목록이 세 군데 더 있다: public/robots.txt · public/sitemap.xml · next.config.js 의 X-Robots-Tag.
const INDEXABLE = new Set(["/", "/consult"]);

// 임시 비밀번호(관제 발급)로 로그인한 사람 — 새 비밀번호를 정할 때까지 내 정보 관리로 보낸다 (2026-11-18).
// 서버도 그때까지 기록을 주지 않는다 (lib/members.js memberStillValid). 로그인 · 가입 · 공개 문서 화면은 그대로 둔다
const FREE = /^\/(account|logout|login(\/.*)?|join|partner\/(login|join)|ops\/(login|join)|terms|refund|privacy|location|delete-account|consult)?$/;
function MustChangeGate({ router }) {
  const { user } = useAuth();
  const must = !!user?.mustChange;
  const path = router.pathname;
  useEffect(() => {
    if (must && !FREE.test(path)) router.replace("/account?must=1");
  }, [must, path, router]);
  return null;
}

export default function App({ Component, pageProps, router }) {
  // 서비스 워커 — 인터넷이 끊겼을 때 '연결 안내'를 보여 주는 일만 한다 (public/sw.js · 2026-11-26 구글 플레이 준비).
  // 개발 서버에서는 켜지 않는다 (화면을 고칠 때 헷갈리지 않게). 등록에 실패해도 앱은 평소대로 돈다.
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  // 구글 플레이 앱으로 열렸다는 표시(?app=android)를 적어 두고 주소에서 지운다 (lib/app-mode.js — 지금은 표시만)
  const appFlag = router.isReady ? router.query[APP_PARAM] : undefined;
  useEffect(() => {
    if (appFlag === undefined) return;
    rememberAppMode(appFlag, router.query[HC_PARAM]);
    const { [APP_PARAM]: _drop, [HC_PARAM]: _drop2, ...rest } = router.query; // eslint-disable-line no-unused-vars
    router.replace({ pathname: router.pathname, query: rest }, undefined, { shallow: true, scroll: false });
  }, [appFlag, router]);
  const page = <Component {...pageProps} />;
  return (
    <>
      {/*
        Head는 AppStateProvider "밖"에 둔다 —
        프로바이더는 하이드레이션 불일치를 막으려고 마운트 전까지 children을 렌더하지 않는데,
        그 안에 있으면 서버 HTML에 메타 태그가 아예 실리지 않는다 (모바일에서 첫 페인트가 기본 배율로 뜬다).
      */}
      <Head>
        {/* 확대는 막지 않는다 — 어르신 · 보호자 접근성 (maximum-scale=1 금지) */}
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        {!INDEXABLE.has(router.pathname) && <meta key="robots" name="robots" content="noindex, nofollow" />}
        <meta name="theme-color" content="#0A1F3C" />
        {/* 파비콘이 없어 모든 화면에서 /favicon.ico 404 가 났다 (스모크가 잡음).
            임시 마크이므로 정식 로고를 받으면 교체한다. */}
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <meta name="color-scheme" content="light" />
        <meta name="format-detection" content="telephone=no" />
        {/* 홈 화면에 추가했을 때 앱처럼 보이게 */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="K-CARE" />
        <meta name="mobile-web-app-capable" content="yes" />
        {/* 기본 제목 — 각 페이지의 Head가 하이드레이션 후 덮어쓴다 */}
        <title>K-CARE</title>
      </Head>
      {/* 한 화면이 터져도 흰 화면 대신 안내가 뜨게 — 시연 사고 방지 */}
      <Boundary>
        {/* 구글 로그인 세션 — 로그인 설정이 없으면 아무것도 감싸지 않는다 (lib/auth.js) */}
        <AuthProvider>
          <MustChangeGate router={router} />
          {/* 대외 화면(서비스 소개 · 상담 신청)은 가구 기록을 쓰지 않는다 — 프로바이더 밖에서 그려서 서버가 본문과
              메타 태그(설명 · 공유 이미지)까지 실어 보내게 한다. 프로바이더 안에 두면 저장소를 읽을 때까지 빈 화면이라
              검색엔진과 메신저 미리보기가 아무것도 못 읽는다. 화면 파일에서 `화면.standalone = true` 로 표시한다. */}
          {Component.standalone ? page : <AppStateProvider>{page}</AppStateProvider>}
        </AuthProvider>
      </Boundary>
    </>
  );
}
