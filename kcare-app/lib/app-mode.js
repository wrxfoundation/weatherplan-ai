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

// 밴드 연결을 할 줄 아는 앱인지 (2026-12-22 · 앱 1.1.0 부터) — 시작 주소가 /start?app=android&hc=1 이다.
//   1.0.0 앱(표시 없음)에서는 '밴드 연결'을 보이지 않는다 — 눌러도 열 화면이 없다. 시험용 앱은 hc=test (패키지가 다르다).
// 1.1.0 이 Play 스토어(프로덕션)에 나왔는지. 나오기 전에 '업데이트하세요'라고 하면 스토어에 업데이트가 없어 막다른 길이 된다 (2026-12-29 시험에서 확인).
//   1.1.0 이 출시되면 true 로 바꿔 웹을 배포한다 — 어르신 안내(/band · 정보 동의)와 관제 › 밴드 연결 문구가 같이 바뀐다.
export const HC_IN_STORE = false;
const HC_KEY = "kcare-app-hc";
export const HC_PARAM = "hc";
const HC_PACKAGE = { 1: "com.kcarelife.app", test: "com.kcarelife.app.test" };
export const isHcMode = (v) => typeof v === "string" && Object.prototype.hasOwnProperty.call(HC_PACKAGE, v);
export function hcMode() {
  if (typeof window === "undefined") return null;
  try {
    const v = window.sessionStorage.getItem(HC_KEY);
    return isHcMode(v) ? v : null;
  } catch (_) {
    return null;
  }
}
// 앱의 연결 화면을 여는 주소 — 그 화면이 없는 앱이면 크롬이 fallback 주소로 보낸다
export const linkAppUrl = (code, mode, origin) =>
  `intent://health-link?code=${encodeURIComponent(code)}#Intent;scheme=kcare;package=${HC_PACKAGE[mode] || HC_PACKAGE[1]};S.browser_fallback_url=${encodeURIComponent(`${origin}/band?update=1`)};end`;

export function rememberAppMode(value, hc) {
  if (value !== APP_ANDROID || typeof window === "undefined") return false;
  try {
    window.sessionStorage.setItem(KEY, APP_ANDROID);
    if (isHcMode(hc)) window.sessionStorage.setItem(HC_KEY, hc);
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
