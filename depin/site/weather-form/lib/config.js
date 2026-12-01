'use strict';
// 설정값 한 곳. README 4절 「정해지지 않은 것」은 모두 여기서 환경변수로 받는다 — 코드 안에서 값을 정하지 않는다.
// 비밀값(ADMIN_PASSWORD)은 저장소에 두지 않는다. 이름만 README 에 적는다.

const env = (k, d) => (process.env[k] === undefined || process.env[k] === '' ? d : String(process.env[k]));
const onOff = (k, d) => /^(1|on|true|yes)$/i.test(env(k, d));
const list = (k, d) => env(k, d).split(',').map((s) => s.trim()).filter(Boolean);

// 가격(안) — README 4절 · PRD 「구독 모델」. PLANS_JSON 으로 통째로 바꾼다(한 곳)
const DEFAULT_PLANS = [
  { key: 'free', name: { ko: '무료', en: 'Free' }, month_usd: 0, year_usd: null, quote: false,
    items: { ko: ['공개 성적표 전체', '관측 정의 레지스트리', '확률 카드 3개 도시 · 하루 1회 · 6시간 지연'],
             en: ['Full public scorecard', 'Observation definition registry', 'Probability cards for 3 cities · once a day · 6-hour delay'] } },
  { key: 'individual', name: { ko: '개인', en: 'Individual' }, month_usd: 19, year_usd: 190, quote: false,
    items: { ko: ['확률 카드 전 도시', '지연 없음', '주간 해설(2단계)'], en: ['Probability cards for all cities', 'No delay', 'Weekly notes (phase 2)'] } },
  { key: 'pro', name: { ko: '프로', en: 'Pro' }, month_usd: 99, year_usd: 990, quote: false,
    items: { ko: ['개인 등급 전부', '도일 분포 · 관측 이상 노트 · 아카이브 API(2단계)'], en: ['Everything in Individual', 'Degree-day distributions · observation anomaly notes · archive API (phase 2)'] } },
  { key: 'team', name: { ko: '팀 · 기업', en: 'Team' }, month_usd: null, year_usd: null, quote: true,
    items: { ko: ['다중 사용자 · 사내 사용 라이선스(재배포 불가)'], en: ['Multiple seats · internal-use licence (no redistribution)'] } },
];

function plans() {
  const raw = env('PLANS_JSON', '');
  if (!raw) return DEFAULT_PLANS;
  try { const p = JSON.parse(raw); if (Array.isArray(p) && p.length && p.every((x) => x && typeof x.key === 'string')) return p; } catch (e) { /* 잘못된 값이면 기본값 */ }
  return DEFAULT_PLANS;
}

function get() {
  return {
    // 판: internal = 0단계 내부판(관리자 비밀번호로만 열림, 미리보기 ?as= · ?region=) / public = 1단계 무료판
    EDITION: env('EDITION', 'internal') === 'public' ? 'public' : 'internal',
    BRAND_NAME: env('BRAND_NAME', ''),                 // 상품 이름 미정 — 비어 있으면 화면은 「(이름 미정)」
    OPERATOR: env('OPERATOR', ''),                     // 운영 법인 미정 — 면책 · 약관 머리에 들어간다
    PLANS: plans(),
    PLANS_DRAFT: !onOff('PLANS_FINAL', '0'),           // 가격이 확정 전이면 내부판에 「(안)」 표시
    PAYMENT_CONNECTED: false,                          // 1차 빌드: 결제는 막아 둔 자리만. 실결제 연결 금지(코드로 켜지 않는다)
    CONTRACT_LAYER: onOff('CONTRACT_LAYER', 'off'),    // 계약 연결 층 — 켜도 region=US 에만
    KR_DEGREE_DAY: onOff('KR_DEGREE_DAY', 'off'),      // 한국판 도일 화면 — 법률 의견 뒤
    DATA_ADAPTER: env('DATA_ADAPTER', 'sample'),       // 판정지수 · 예보 API 경로는 이 저장소 밖 — 1차는 예시 자료만
    LEDGER_ADAPTER: env('LEDGER_ADAPTER', 'none'),     // 공개 기록 방식 미정 — SHA-256 만 계산 · 저장 · 표시
    // 지역 판정: x-vercel-ip-country 헤더 + 거주국 신고(쿠키). 둘 중 하나라도 KR 이면 한국판.
    // 두 신호가 다르면 더 엄격한 판을 쓴다(아래 순서 앞쪽이 엄격). US 판은 두 신호가 모두 US(또는 신고 없음)일 때만.
    REGION_PRECEDENCE: list('REGION_PRECEDENCE', 'KR,SG,EU,OTHER,US'),
    // 무료판 걸름(PRD 무료 등급)
    FREE_CITY_LIMIT: Number(env('FREE_CITY_LIMIT', '3')) || 3,
    FREE_CITIES: list('FREE_CITIES', ''),              // 비어 있으면 레지스트리 순서 앞 3곳
    FREE_DELAY_HOURS: Number(env('FREE_DELAY_HOURS', '6')),
    // 채점
    FEW_SAMPLES: 30,                                   // 표본이 이보다 적으면 「표본 적음」
    HALT_WEEKS: 4,                                     // BSS 가 이 주 수만큼 연속 0 미만이면 그 칸 발행을 멈춘다
    MAX_LEAD_DAYS: 15,                                 // 16일 이후는 「참고」
    VERIFY_GRACE_HOURS: Number(env('VERIFY_GRACE_HOURS', '12')),   // 대상일(지방표준시)이 끝난 뒤 이 시간 안에 채점이 없으면 「빠짐」
    BASELINE_NAME: { ko: '기후 평년 빈도', en: 'climatological frequency' },
    ADMIN_PASSWORD_SET: !!env('ADMIN_PASSWORD', ''),
  };
}

module.exports = { get, DEFAULT_PLANS };
