/**
 * 스모크 테스트 — 실행 중인 서버(기본 :3100)에 붙어 모든 화면을 실제로 연다.
 *
 *   npm run build && npm start &   # 또는 CI 가 띄운 서버
 *   npm run smoke
 *
 * 왜 필요한가: `next build` 는 이 프로젝트에서 다음을 못 잡는다.
 *   · 정의 안 된 식별자 (렌더 시점에야 터진다)
 *   · Tailwind 클래스 충돌 (예: .collapse 는 visibility:collapse 와 부딪혀
 *     내용이 통째로 사라지는데 빌드는 통과한다)
 *   · 접근성 회귀 (랜드마크·버튼 이름·제목 계층)
 *   · 터치 타깃 축소
 * 전부 화면을 실제로 열어 봐야 드러나는 것들이라 여기서 확인한다.
 *
 * 브라우저: PLAYWRIGHT_CHROMIUM 환경변수로 실행 파일 경로를 넘길 수 있다.
 */
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const BASE = process.env.SMOKE_BASE || "http://localhost:3100";
const EXEC = process.env.PLAYWRIGHT_CHROMIUM || undefined;

const ROUTES = [
  // 대외 화면 — 서비스 소개(/) · 상담 신청(/consult). 2026-11-06 랜딩 요청으로 /service 는 / 로, /onboarding 은 /consult 로
  // 옮겨 주는 주소(301)가 됐다 (화면이 아니라서 여기 넣지 않는다). 시연 허브는 /demo, 예전 가입 상담 화면은 /demo-onboarding.
  "/", "/consult", "/demo", "/demo-onboarding", "/elder", "/care-profile",
  // 공개 문서 — 이용약관 · 환불규정 · 개인정보 처리방침 (2026-11-10) · 위치정보이용약관 (2026-11-17).
  // 가입 화면 동의 칸과 서비스 소개 바닥글이 잇는다
  "/terms", "/refund", "/privacy", "/location", "/delete-account",
  "/family", "/family/calendar", "/family/requests", "/family/my",
  "/family/store", "/family/watch", "/family/hospitals",
  // 보호자 홈 네 칸의 세부 화면 — 2026-10-15 디자인 시안
  "/family/sleep", "/family/activity", "/family/meds", "/family/outing",
  // 마이 세부 화면 — 2026-10-15 디자인 시안 (건강 · 방문 영상 · 가족 · 정보 동의 · 멤버십 · 방문 리포트)
  "/family/health", "/family/videos", "/family/members", "/family/consent", "/family/membership", "/family/report",
  "/concierge", "/concierge-onboarding", "/safety-check", "/dispatch", "/admin",
  // 쇼핑몰 관리 — 상품명 · 설명 · 가격 (2026-12-31). 로그인 전이면 보기만
  "/store-admin",
  // 영업자 (회원 유치) — 2026-09-23 신설. 보호자·어르신처럼 별도 역할 화면이다.
  "/sales",
  // 구글 로그인 — 2026-09-30. 키가 없으면 '설정 전' 안내, 있으면 로그인 버튼이 뜬다.
  "/login",
  "/login/test",
  "/login/google",
  // 회원가입 · 영역별 로그인 입구 — 2026-10-06 (이용자 · 현장 · 영업 · 관제)
  "/join", "/partner/join", "/partner/login", "/ops/join", "/ops/login",
  // 내 정보 관리 — 비밀번호 바꾸기 · 회원 탈퇴 (2026-11-18). 로그인 전이면 로그인 안내가 뜬다
  "/account",
  // 로그아웃 — 앱 아이콘 메뉴가 여는 공통 화면 (2027-01-01). 로그인 전이면 '로그인되어 있지 않습니다'
  "/logout",
  // 밴드 연결 — 헬스 커넥트 연동 동의 · 연결 (2026-12-22). 로그인 전이면 로그인 안내가 뜬다
  "/band",
  // 리포트 3종은 고객에게 나가는 문서다 — 화면보다 오히려 더 봐야 한다.
  // 그동안 verify 만 돌고 있어서 본문 리포트의 회귀를 못 잡았다.
  "/report/verify", "/report/care", "/report/visit", "/report/escort", "/report/exec",
];

// 뷰포트 — 모바일만 돌면 데스크톱 콘솔(관제·경영)의 회귀를 못 잡는다.
// 실제로 24px 미만 터치 타깃이 데스크톱에만 남아 있었다.
const VIEWPORTS = [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 900 },
];

// 이 규칙들은 한 번 고쳐 놓은 것이라 다시 늘어나면 실패로 본다.
// color-contrast 는 유지하기로 한 골드 토큰 때문에 제외한다 (별도 과제).
const MUST_BE_ZERO = [
  "button-name", "image-alt", "link-name", "label",
  "landmark-one-main", "landmark-unique", "landmark-banner-is-top-level",
  "page-has-heading-one", "region", "aria-required-attr", "aria-valid-attr-value",
];

// 샌드박스/외부 의존으로 어쩔 수 없는 것 — 실패로 세지 않는다.
// 콘솔 문구와 요청 주소 양쪽에 쓴다 (아래 console·response 훅).
const IGNORE_ERR = /favicon|fonts\.googleapis|fonts\.gstatic|ERR_CONNECTION_RESET|ERR_TUNNEL_CONNECTION_FAILED|tile\.openstreetmap|basemaps\.cartocdn/;

// 눌러야 보이는 화면 — 탭 · 상세 · 시트. 처음 화면만 보면 그 안의 접근성 · 터치 타깃 · 가로 넘침은 한 번도 검사되지 않는다.
// 차례대로 누르고(앞 단계 위에서 이어서) 단계마다 같은 규칙으로 본다 (2026-10-24 컨시어지 화면설계서 v3 — 고객 상세 · 미팅 리포트 · 발행 전 미리보기)
const STEPS = {
  "/concierge": [
    { label: "고객 상세", clicks: [["button", "고객"], ["button", /^김순자 \(/]] },
    { label: "방문 리포트 · 자택", clicks: [["button", "방문 · 리포트"]] },
    { label: "방문 리포트 · 미팅", clicks: [["button", "미팅"]] },
    { label: "발행 전 미리보기", clicks: [["button", "미리보기"]] },
    { label: "미리보기 · 관제", clicks: [["button", "관제"]] },
  ],
};

// 지금 화면 그대로 — 접근성(반드시 0 인 규칙 · critical) · 터치 타깃 24px · 가로 넘침
async function auditNow(page) {
  const out = [];
  const found = await page.evaluate(async () => {
    const r = await window.axe.run(document, { resultTypes: ["violations"] });
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length }));
  });
  for (const v of found) {
    if (MUST_BE_ZERO.includes(v.id)) out.push(`a11y ${v.id} (${v.impact}) ${v.n}건`);
    if (v.impact === "critical") out.push(`a11y critical ${v.id} ${v.n}건`);
  }
  const tiny = await page.evaluate(() => {
    const t = [];
    for (const el of document.querySelectorAll('button,a[href],input,select,[role="button"]')) {
      if (el.closest(".leaflet-container")) continue;
      const b = el.getBoundingClientRect();
      if (b.width < 1 || b.height < 1) continue;
      if (b.height < 24 || b.width < 24) t.push(`${el.tagName}"${(el.textContent || "").trim().slice(0, 12)}" ${Math.round(b.width)}x${Math.round(b.height)}`);
    }
    return t;
  });
  for (const t of tiny) out.push(`터치 타깃 24px 미만: ${t}`);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (overflow > 1) out.push(`가로 넘침 ${overflow}px`);
  return out;
}

const fails = [];
const note = (m) => console.log(m);

const browser = await chromium.launch({
  executablePath: EXEC,
  args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"],
});

for (const vp of VIEWPORTS) {
for (const route of ROUTES) {
  const where = `${route} (${vp.name})`;
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(`JS: ${String(e).slice(0, 140)}`));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const t = m.text();
    if (IGNORE_ERR.test(t)) return;
    // 리소스 로드 실패의 콘솔 문구에는 주소가 없다 —
    // "Failed to load resource: the server responded with a status of 404 ()".
    // 그래서 IGNORE_ERR 로 걸러지지 않는다. 주소가 있는 response 훅에서 따로 세고,
    // 여기서는 중복으로 담지 않는다.
    if (/Failed to load resource/.test(t)) return;
    errors.push(`console: ${t.slice(0, 140)}`);
  });
  // 실패한 요청은 주소와 함께 기록한다 — 무엇이 깨졌는지 알아야 고칠 수 있다
  page.on("response", (r) => {
    const s = r.status();
    if (s < 400) return;
    const url = r.url();
    if (IGNORE_ERR.test(url)) return;
    if (url === BASE + route) return; // 문서 자체의 상태는 아래에서 따로 본다
    errors.push(`HTTP ${s} ${url.replace(BASE, "")}`);
  });

  let status = 0;
  try {
    const res = await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 45000 });
    status = res ? res.status() : 0;
    await page.waitForTimeout(700);
  } catch (e) {
    fails.push(`${where} — 열리지 않음: ${String(e).slice(0, 100)}`);
    await ctx.close();
    continue;
  }

  if (status >= 400) fails.push(`${where} — HTTP ${status}`);
  for (const e of errors) fails.push(`${where} — ${e}`);

  // 화면에 실제로 내용이 그려졌는가 (클래스 충돌로 통째로 사라지는 경우를 잡는다)
  const text = await page.evaluate(() => document.body.innerText.replace(/\s+/g, " ").trim().length);
  if (text < 60) fails.push(`${where} — 본문이 비어 있음 (보이는 글자 ${text}자)`);

  // 접근성
  await page.addScriptTag({ content: AXE });
  const { violations } = await page.evaluate(async () => window.axe.run(document, { resultTypes: ["violations"] }));
  for (const v of violations) {
    if (MUST_BE_ZERO.includes(v.id)) fails.push(`${where} — a11y ${v.id} (${v.impact}) ${v.nodes.length}건`);
    if (v.impact === "critical") fails.push(`${where} — a11y critical ${v.id} ${v.nodes.length}건`);
  }

  // 터치 타깃 — WCAG 2.2 AA(2.5.8) 최소 24x24.
  // Leaflet 기본 컨트롤은 서드파티라 제외한다.
  const tiny = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('button,a[href],input,select,[role="button"]')) {
      if (el.closest(".leaflet-container")) continue;
      const b = el.getBoundingClientRect();
      if (b.width < 1 || b.height < 1) continue;
      if (b.height < 24 || b.width < 24) out.push(`${el.tagName}"${(el.textContent || "").trim().slice(0, 12)}" ${Math.round(b.width)}x${Math.round(b.height)}`);
    }
    return out;
  });
  for (const t of tiny) fails.push(`${where} — 터치 타깃 24px 미만: ${t}`);

  // 바텀시트·모달은 눌러야 열린다 — 안 열면 그 안의 접근성은 한 번도 검사되지 않는다.
  // 실제로 시트 안 입력에 라벨 연결이 빠진 채로 오래 있었다.
  const SHEET_OPENERS = {
    "/family/calendar": "일정 등록하기",
    "/family/requests": "직접 적어서 부탁하기",
    "/family/my": "내 정보",
    "/family/health": "바꾸기",
    // 이용료 결제 방법 (누가 · 어떻게) — 2026-10-22. 결제 권한 바꾸기 시트는 없앴다
    "/family/membership": "결제 방법 정하기",
  };
  const opener = SHEET_OPENERS[route];
  if (opener) {
    try {
      await page.getByRole("button", { name: opener, exact: true }).first().click({ timeout: 3000 });
      await page.waitForTimeout(400);
      const sheet = await page.evaluate(async () => {
        const r = await window.axe.run(document, { resultTypes: ["violations"] });
        return r.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length }));
      });
      for (const v of sheet) {
        if (MUST_BE_ZERO.includes(v.id)) fails.push(`${where} [시트] — a11y ${v.id} (${v.impact}) ${v.n}건`);
        if (v.impact === "critical") fails.push(`${where} [시트] — a11y critical ${v.id} ${v.n}건`);
      }
    } catch (_) {
      fails.push(`${where} — 시트를 여는 버튼("${opener}")을 못 찾음`);
    }
  }

  // 가로 스크롤 — 좁은 화면에서 화면이 옆으로 밀리면 UI 가 깨진 것이다
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  if (overflow > 1) fails.push(`${where} — 가로 넘침 ${overflow}px`);

  for (const step of STEPS[route] || []) {
    try {
      for (const [role, name] of step.clicks) {
        await page.getByRole(role, { name, exact: typeof name === "string" }).last().click({ timeout: 3000 });
        await page.waitForTimeout(400);
      }
    } catch (_) {
      fails.push(`${where} — ${step.label}: 누를 버튼을 못 찾음`);
      break;
    }
    for (const f of await auditNow(page)) fails.push(`${where} [${step.label}] — ${f}`);
  }

  note(`  ${status === 200 ? "OK " : "!! "} ${where}`);
  await ctx.close();
}
}

await browser.close();

if (fails.length) {
  console.error(`\n스모크 실패 ${fails.length}건:`);
  for (const f of fails) console.error("  ✗ " + f);
  process.exit(1);
}
const stepN = Object.values(STEPS).reduce((n, x) => n + x.length, 0);
console.log(`\n스모크 통과 — ${ROUTES.length}개 화면 × ${VIEWPORTS.length}개 폭 = ${ROUTES.length * VIEWPORTS.length}회 · 눌러서 여는 화면 ${stepN}개 × ${VIEWPORTS.length}개 폭`);
