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
    BRAND_NAME: env('BRAND_NAME', '날씨예측 에이전트'),   // 운영자 결정(12/1). 정보 제공 전용 — 주문 · 자동매매 기능이 아니다(화면에 함께 적는다)
    OPERATOR: env('OPERATOR', ''),                     // 운영 법인 미정 — 면책 · 약관 머리에 들어간다
    PLANS: plans(),
    PLANS_DRAFT: !onOff('PLANS_FINAL', '0'),           // 가격이 확정 전이면 내부판에 「(안)」 표시
    PAYMENT_CONNECTED: false,                          // 1차 빌드: 결제는 막아 둔 자리만. 실결제 연결 금지(코드로 켜지 않는다)
    CONTRACT_LAYER: onOff('CONTRACT_LAYER', 'off'),    // 계약 연결 층 — 켜도 region=US 에만
    KR_DEGREE_DAY: onOff('KR_DEGREE_DAY', 'off'),      // 한국판 도일 화면 — 법률 의견 뒤
    DATA_ADAPTER: env('DATA_ADAPTER', 'sim'),          // 예보지수 API 가 붙기 전에는 시뮬레이션(예시 자료)
    LEDGER_ADAPTER: env('LEDGER_ADAPTER', 'chain'),    // 운영자 결정(12/1): 블록체인에 하루 묶음 지문(머클 루트)을 남긴다. none = 계산 · 표시만
    LEDGER_CHAIN: env('LEDGER_CHAIN', 'xrpl'),         // 운영자 결정(12/1): XRPL — 메모가 붙은 AccountSet 한 건 = 하루 한 번
    LEDGER_NETWORK: env('LEDGER_NETWORK', 'mainnet'),  // 운영자 결정(12/1): 본망. 거래마다 소액 수수료(XRP)가 기록 계정에서 나간다 · testnet 으로 시험 가능
    LEDGER_ACCOUNT: env('LEDGER_ACCOUNT', ''),         // 기록하는 계정 주소(공개 값). 서명 열쇠는 저장소 · 서버에 두지 않는다 — 운영자 지갑에서 서명
    // 지역 판정: x-vercel-ip-country 헤더 + 거주국 신고(쿠키). 둘 중 하나라도 KR 이면 한국판.
    // 두 신호가 다르면 더 엄격한 판을 쓴다(아래 순서 앞쪽이 엄격). US 판은 두 신호가 모두 US(또는 신고 없음)일 때만.
    REGION_PRECEDENCE: list('REGION_PRECEDENCE', 'KR,SG,EU,OTHER,US'),
    // 무료판 걸름(PRD 무료 등급)
    FREE_CITY_LIMIT: Number(env('FREE_CITY_LIMIT', '3')) || 3,
    FREE_CITIES: list('FREE_CITIES', ''),              // 비어 있으면 레지스트리 순서 앞 3곳
    FREE_DELAY_HOURS: Number(env('FREE_DELAY_HOURS', '6')),
    // 채점
    FEW_SAMPLES: 30,                                   // 표본이 이보다 적으면 「표본 적음」
    DD_FEW_PERIODS: 8,                                 // 도일: 서로 다른 대상 기간이 이보다 적으면 「표본 적음」
    HALT_WEEKS: 4,                                     // BSS 가 이 주 수만큼 연속 0 미만이면 그 칸 발행을 멈춘다
    MAX_LEAD_DAYS: 15,                                 // 16일 이후는 「참고」
    VERIFY_GRACE_HOURS: Number(env('VERIFY_GRACE_HOURS', '12')),   // 대상일(지방표준시)이 끝난 뒤 이 시간 안에 채점이 없으면 「빠짐」
    BASELINE_NAME: { ko: '기후 평년 빈도', en: 'climatological frequency' },
    RAW_BASELINE_NAME: { ko: '정의 반영 전 원본(같은 예보, 판정 기준 변환 · 보정 없음)', en: 'raw forecast (same input, no settlement-rule transform or calibration)' },
    ADMIN_PASSWORD_SET: !!env('ADMIN_PASSWORD', ''),
    // 내부판 잠금: 기본 꺼짐(운영자 12/1 「암호 없애」) — 주소를 아는 사람은 누구나 내부판 전체(내부 지표 · 미리보기 포함)를 본다.
    // 다시 잠그려면 ADMIN_LOCK=on + ADMIN_PASSWORD. 공개판(EDITION=public)에는 영향 없음
    ADMIN_LOCK: onOff('ADMIN_LOCK', 'off'),
    // 내부판 관리자가 미리보기 없이 볼 기본 지역판(예: US). 비우면 접속 위치대로. 미리보기(?region=)가 아니므로 내부 지표도 함께 보인다
    ADMIN_DEFAULT_REGION: env('ADMIN_DEFAULT_REGION', ''),
    // 내부 지표(맞힘 비율) — 내부판 관리자 화면에만. 공개 성적은 채점 지표로만 낸다(README 3절 9)
    TARGET_HIT_RATE: Number(env('TARGET_HIT_RATE', '0.7')) || 0.7,
    PRIMARY_HIT_METRIC: env('PRIMARY_HIT_METRIC', 'within_tol'),   // top · near · within_tol · cover80
    BSS_POSITIVE_TARGET: 0.6,                                      // PRD 관문 2: 지점 · 리드타임 칸 가운데 BSS > 0 비율
    CONTRACT_VENUES: env('CONTRACT_VENUES', 'cftc'),               // 계약 연결 층에 싣는 거래소: cftc = CFTC 규제 거래소 계약만
  };
}

module.exports = { get, DEFAULT_PLANS };
