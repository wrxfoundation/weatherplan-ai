// 스토어 카탈로그 — kcare팀 실무자 피드백 엑셀 2건 (2026-08-09) 그대로.
//
// 분류는 '쇼핑몰 제안' 시트의 설계에서 출발했다: 원래 약국(구매대행)·영양제·
// 일상용품 + 생활안전용품 4개 축이었으나, 약국 축은 2026-08-28 자로 뺐다
// (일반의약품 앱 결제 구매대행 불가 확인 — 아래 STORE_CATALOG 주석 참고).
// 2026-10-02 운영 결정으로 지금은 생활안전용품 한 축만 판다. 배송비는 모두 무료다 (같은 날 결정).
//
// 가격은 시트의 판매가만 싣는다. 원가는 내부 정보라 데이터에 넣지 않는다
// (화면에 실수로 노출되는 사고를 원천 차단). 시트에 가격이 없는 항목은
// pending 으로 표기만 하고 담기지 않게 한다 — 없는 숫자를 지어내지 않는다.

import { COMPANY } from "./company";

// ── 생활안전용품 — 첫 방문 안전진단(lib/safety.js)의 fix 가 이 id 를 가리킨다 ──
// ship 은 0 — 배송비는 모두 무료 (2026-10-02 결정). 칸은 남겨 두어 주문 기록 형식이 바뀌지 않게 한다.
//
// 상품 정보 고시 (maker · origin · volume · contact) — 회사 전달본 '스토어 상품 정보 고시 (개발자 전달본)' 2026-12-02 에 적힌 그대로.
//   · '상세페이지 참고' · '확인 중' 칸은 넣지 않는다 — 이 앱에는 그 상세페이지가 없다. 상품 정보 시트에 '확인 중'으로 보인다 (ProductSheet).
//   · 판매 링크(공급처)는 내부 정보라 넣지 않는다.
//   · 전달본의 배송비 · 배송 안내(택배비 별도 등)는 공급처 조건이다 — 이 앱의 '배송비 무료' 결정과 달라 회사 확인 전까지 반영하지 않는다.
//   · stopped — 전달본에 '판매중지'로 적힌 상품. 화면에 '판매 중지'로 보이고 담기 · 결제가 안 된다 (STORE_CATALOG 의 price 를 비운다).
//     안전진단 자동 담기 · 케어 제안에서도 빠진다. 다시 팔게 되면 stopped 를 지우면 된다.
const CS = COMPANY.tel; // 소비자상담 — 전달본 6건 모두 회사 고객센터
export const SAFETY_GOODS = [
  {
    id: "mat",
    name: "논슬립 욕실 미끄럼 방지 매트 (2.3m × 2.3m)",
    price: 80000,
    ship: 0,
    effect: "욕실 바닥 미끄럼 · 낙상 예방",
    maker: "수지매트",
    origin: "대한민국",
    volume: "2.3m × 2.3m · 20피스 (재질 확인 중)",
    contact: CS,
  },
  {
    id: "slippers",
    name: "논슬립 실내 안전 슬리퍼",
    price: 25000,
    ship: 0,
    effect: "실내 이동 시 미끄러짐 예방",
    maker: "만잠",
    origin: "대한민국",
    contact: CS,
  },
  {
    id: "grabBar",
    name: "다용도 보조 안전바",
    price: 120000,
    ship: 0,
    effect: "샤워 · 목욕 시 균형 유지, 이동 보조",
    maker: "더 카리브",
    origin: "중국(믿음제조사)",
    contact: CS,
  },
  {
    id: "sensorLight",
    name: "동작 인식 LED 센서등 (1m)",
    price: 20000,
    ship: 0,
    effect: "야간 화장실 이동 시 시야 확보",
    stopped: true,
  },
  {
    id: "magnifier",
    name: "LED 확대경",
    price: 40000,
    ship: 0,
    effect: "작은 글씨 · 약 봉투 확인 시력 보조",
    maker: "아이루페",
    origin: "대만",
    contact: CS,
  },
  {
    id: "swivel",
    name: "회전 좌석 쿠션",
    price: 20000,
    ship: 0,
    effect: "차량 · 의자 회전 시 허리 · 무릎 부담 감소",
    stopped: true,
  },
];

// 지금 팔고 있는 생활안전용품 — 안전진단 자동 담기 · 케어 제안은 이것만 쓴다
export const SAFETY_GOODS_ON_SALE = SAFETY_GOODS.filter((g) => !g.stopped);
export const STOPPED_LABEL = "판매 중지";

// ── 전체 카탈로그 ───────────────────────────────────────────────────────────
export const STORE_CATALOG = [
  // 스토어는 생활안전용품만 판다 (2026-10-02 운영 결정 — QA 체크리스트 '운영 결정 미반영').
  // 영양제 · 일상용품 분류는 뺐다. 그 전에 약국 분류(일반의약품 구매대행)도 2026-08-28 에 뺐다 —
  // 앱 결제가 붙는 구매대행은 경계를 넘는다. 건강식품을 다시 사다 드리는 일은 해주세요(심부름)의 영역이다.
  {
    id: "safety",
    name: "생활안전용품",
    icon: "shield",
    badge: "안전진단 연동",
    note: "첫 방문 홈 안전진단에서 '아니오'가 나온 항목의 용품이 자동으로 담깁니다.",
    groups: [
      {
        name: "낙상 예방 · 생활 안전",
        // 판매 중지 상품은 price 를 비운다 — 세 화면(보호자 · 어르신 · 컨시어지)이 price 가 없으면 담기를 막고,
        // orderTotal 이 null 을 돌려 결제 서버도 그 장바구니를 받지 않는다 (예전에 담아 둔 것이 남아 있어도)
        items: SAFETY_GOODS.map((g) => ({
          id: g.id,
          name: g.name,
          price: g.stopped ? null : g.price,
          pending: g.stopped ? STOPPED_LABEL : undefined,
          stopped: !!g.stopped,
          ship: g.ship,
          note: g.effect,
          effect: g.effect,
          maker: g.maker,
          origin: g.origin,
          volume: g.volume,
          usage: g.usage,
          caution: g.caution,
          contact: g.contact,
        })),
      },
    ],
  },
];

// id → 상품 (장바구니 자동 담기 · 합계 계산)
export const STORE_INDEX = Object.fromEntries(
  STORE_CATALOG.flatMap((c) => c.groups.flatMap((g) => g.items.map((i) => [i.id, i])))
);


// 담은 물건(결제 전 장바구니)의 주인 — 어르신 · 보호자가 한 가구 기록을 같이 써서, 한 칸이면 거의 같이 결제할 때 서로의 장바구니를
// 덮었다 (2026-10-26 점검). 로그인한 가구는 계정 id(결제 서버도 세션 계정 id 로 찾는다), 데모는 화면 역할(elder · guardian)로 나눈다
export const cartOwner = (user, role) => (user?.household && user?.id ? `u:${user.id}` : role === "elder" ? "elder" : "guardian");
// 그 주인의 장바구니 — 없으면 예전 화면이 남긴 한 칸
export const pendingFor = (state, owner) => (state?.pendingOrders || {})[owner] || state?.pendingOrder || null;

// 주문 합계 — 카탈로그 가격으로만 계산한다 (결제 금액은 서버가 이 값으로 정한다 · pages/api/payments/order.js).
// 카탈로그에 없는 상품이 하나라도 있으면 null — 가격을 모르는 물건은 결제하지 않는다.
export function orderTotal(items) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) return null;
  let sum = 0;
  for (const it of items) {
    const g = STORE_INDEX[it && it.id];
    if (!g || !Number.isFinite(g.price)) return null;
    const qty = Math.max(1, Math.min(10, Math.round(Number(it.qty) || 1)));
    sum += g.price * qty + (g.ship || 0);
  }
  return sum;
}
