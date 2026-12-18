// 앱으로 열렸는지 (2026-11-30 구글 플레이 준비) — 구글 플레이 앱(TWA)은 시작 주소 /start?app=android 로 연다.
//   middleware.js 가 그 표시(app=android)만 첫 화면 주소로 넘기고, pages/_app.jsx 가 rememberAppMode() 로 여기에 적은 뒤 주소에서 지운다.
//
// 쿠키가 아니라 sessionStorage 에 두는 이유: TWA 는 휴대전화 크롬과 쿠키 · 로그인을 같이 쓴다.
//   쿠키로 두면 크롬에서 연 웹도 '앱'으로 보인다. sessionStorage 는 그 앱 화면에만 남는다.
//   앱을 껐다 다시 열면 시작 주소로 또 들어오므로 다시 적힌다.
//
// 지금은 표시만 한다 — 화면은 아무것도 바꾸지 않는다.
// 쓰일 곳(예정): 웹에 나이스페이 결제를 붙일 때 앱에서는 결제를 숨길지(docs/GOOGLE-PLAY.md '결제와 앱').
// 이 표시는 화면을 고르는 데만 쓴다 — 권한 · 금액 판단에 쓰지 않는다 (누구나 주소에 붙일 수 있다).
const KEY = "kcare-app";

export const APP_PARAM = "app";
export const APP_ANDROID = "android";

export function rememberAppMode(value) {
  if (value !== APP_ANDROID || typeof window === "undefined") return false;
  try {
    window.sessionStorage.setItem(KEY, APP_ANDROID);
    return true;
  } catch (_) {
    return false; // 저장소를 막은 브라우저 — 웹과 같게 보인다
  }
}

export function isAndroidApp() {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(KEY) === APP_ANDROID;
  } catch (_) {
    return false;
  }
}
