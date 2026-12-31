// 스토어 카탈로그 — kcare팀 실무자 피드백 엑셀 2건 (2026-08-09) 그대로.
//
// 분류는 '쇼핑몰 제안' 시트의 설계에서 출발했다: 원래 약국(구매대행)·영양제·
// 일상용품 + 생활안전용품 4개 축이었으나, 약국 축은 2026-08-28 자로 뺐다
// (일반의약품 앱 결제 구매대행 불가 확인 — 아래 STORE_CATEGORY 주석 참고).
// 2026-10-02 운영 결정으로 지금은 생활안전용품 한 축만 판다. 배송비는 모두 무료다 (같은 날 결정).
//
// 가격은 시트의 판매가만 싣는다. 원가는 내부 정보라 데이터에 넣지 않는다
// (화면에 실수로 노출되는 사고를 원천 차단). 시트에 가격이 없는 항목은
// pending 으로 표기만 하고 담기지 않게 한다 — 없는 숫자를 지어내지 않는다.
//
// 2026-12-31 — 상품은 '쇼핑몰 관리'(/store-admin)에서 관리한다. 이름 · 설명 · 가격 · 판매 상태 · 사진이 서버 표
// (supabase/products.sql 의 store_products)에 있고, 화면(lib/store-client.js)과 결제 서버(lib/store-server.js)가 같은 표를 읽는다.
// 아래 SAFETY_GOODS 는 그 표를 아직 만들지 않은 배포 · 로그인 없는 시연에서만 쓰는 기본 목록이고, 표를 처음 만들 때 그대로 옮겨진다.

import { COMPANY } from "./company";

// ── 생활안전용품 — 첫 방문 안전진단(lib/safety.js)의 fix 가 이 id 를 가리킨다 ──
// ship 은 0 — 배송비는 모두 무료 (2026-10-02 결정). 칸은 남겨 두어 주문 기록 형식이 바뀌지 않게 한다.
//
// 상품 정보 고시 (maker · origin · volume · contact) — 회사 전달본 '스토어 상품 정보 고시 (개발자 전달본)' 2026-12-02 에 적힌 그대로.
//   · '상세페이지 참고' · '확인 중' 칸은 넣지 않는다 — 이 앱에는 그 상세페이지가 없다. 상품 정보 시트에 '확인 중'으로 보인다 (ProductSheet).
//   · 판매 링크(공급처)는 내부 정보라 넣지 않는다.
//   · 전달본의 배송비 · 배송 안내(택배비 별도 등)는 공급처 조건이다 — 이 앱의 '배송비 무료' 결정과 달라 회사 확인 전까지 반영하지 않는다.
//   · stopped — 전달본에 '판매중지'로 적힌 상품. 화면에 '판매 중지'로 보이고 담기 · 결제가 안 된다 (catalogOf 가 price 를 비운다).
//     안전진단 자동 담기 · 케어 제안에서도 빠진다.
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

// ── 상품 한 줄의 모양 — 서버 표 · 화면 · 관리 화면이 같이 쓴다 ─────────────────────
// status: sale 판매 중 · stopped 판매 중지(목록에 보이지만 담기지 않는다) · hidden 숨김(고객 화면에 나오지 않는다)
export const PRODUCT_STATUS = { sale: "판매 중", stopped: "판매 중지", hidden: "숨김" };
// 상품 정보 고시 — 전자상거래법 표시 항목 (components/ProductSheet.jsx 의 생활안전용품 줄과 같은 칸)
export const PRODUCT_FACTS = [
  ["maker", "제조사 · 수입자"],
  ["origin", "원산지"],
  ["volume", "규격 · 재질"],
  ["usage", "설치 · 사용 방법"],
  ["caution", "주의사항"],
  ["contact", "소비자상담"],
];
export const PRODUCT_LABEL = { name: "상품명", effect: "상품 설명", price: "판매가", status: "판매 상태", image: "사진", ...Object.fromEntries(PRODUCT_FACTS) };

// 서버 표가 없을 때의 목록 — 위 SAFETY_GOODS 를 같은 모양으로
export const DEFAULT_PRODUCTS = SAFETY_GOODS.map((g) => ({
  id: g.id,
  name: g.name,
  effect: g.effect,
  price: g.price,
  status: g.stopped ? "stopped" : "sale",
  image: null,
  ...Object.fromEntries(PRODUCT_FACTS.map(([k]) => [k, g[k] || null])),
}));

// ── 전체 카탈로그 ───────────────────────────────────────────────────────────
// 스토어는 생활안전용품만 판다 (2026-10-02 운영 결정 — QA 체크리스트 '운영 결정 미반영').
// 영양제 · 일상용품 분류는 뺐다. 그 전에 약국 분류(일반의약품 구매대행)도 2026-08-28 에 뺐다 —
// 앱 결제가 붙는 구매대행은 경계를 넘는다. 건강식품을 다시 사다 드리는 일은 해주세요(심부름)의 영역이다.
export const STORE_CATEGORY = {
  id: "safety",
  name: "생활안전용품",
  icon: "shield",
  badge: "안전진단 연동",
  note: "첫 방문 홈 안전진단에서 '아니오'가 나온 항목의 용품이 자동으로 담깁니다.",
  group: "낙상 예방 · 생활 안전",
};

// 상품 한 줄 → 고객 화면이 쓰는 모양.
// 살 수 없는 상품(판매 중지 · 가격 없음)은 price 를 비운다 — 세 화면(보호자 · 어르신 · 컨시어지)이 price 가 없으면 담기를 막고,
// orderTotal 이 null 을 돌려 결제 서버도 그 장바구니를 받지 않는다 (예전에 담아 둔 것이 남아 있어도)
export function shopItem(p) {
  const price = Number(p?.price);
  const sale = p?.status === "sale" && Number.isInteger(price) && price > 0;
  return {
    id: p.id,
    name: p.name,
    price: sale ? price : null,
    pending: sale ? undefined : p.status === "stopped" ? PRODUCT_STATUS.stopped : "가격 확정 전",
    stopped: p.status === "stopped",
    ship: 0, // 배송비는 모두 무료 (2026-10-02 결정)
    effect: p.effect || "",
    image: p.image || null,
    ...Object.fromEntries(PRODUCT_FACTS.map(([k]) => [k, p[k] || undefined])),
  };
}

// 상품 목록 → { category, items, index(id → 상품), onSale(지금 살 수 있는 것) }
export function catalogOf(products) {
  const items = (Array.isArray(products) ? products : []).filter((p) => p && p.id && p.status !== "hidden").map(shopItem);
  return { category: STORE_CATEGORY, items, index: Object.fromEntries(items.map((i) => [i.id, i])), onSale: items.filter((i) => i.price) };
}

// 담은 물건(결제 전 장바구니)의 주인 — 어르신 · 보호자가 한 가구 기록을 같이 써서, 한 칸이면 거의 같이 결제할 때 서로의 장바구니를
// 덮었다 (2026-10-26 점검). 로그인한 가구는 계정 id(결제 서버도 세션 계정 id 로 찾는다), 데모는 화면 역할(elder · guardian)로 나눈다
export const cartOwner = (user, role) => (user?.household && user?.id ? `u:${user.id}` : role === "elder" ? "elder" : "guardian");
// 그 주인의 장바구니 — 없으면 예전 화면이 남긴 한 칸
export const pendingFor = (state, owner) => (state?.pendingOrders || {})[owner] || state?.pendingOrder || null;

// ── 장바구니 셈 ──────────────────────────────────────────────────────────────
const qtyOf = (it) => Math.max(1, Math.min(10, Math.round(Number(it?.qty) || 1)));
const cartOk = (items) => Array.isArray(items) && items.length > 0 && items.length <= 50;

// 주문 합계 — 카탈로그(index) 가격으로만 계산한다 (결제 금액은 서버가 이 값으로 정한다 · pages/api/payments/order.js).
// 카탈로그에 없는 상품이 하나라도 있으면 null — 가격을 모르는 물건은 결제하지 않는다.
export function orderTotal(items, index) {
  if (!cartOk(items) || !index) return null;
  let sum = 0;
  for (const it of items) {
    const g = Object.prototype.hasOwnProperty.call(index, String(it?.id)) ? index[it.id] : null;
    if (!g || !Number.isFinite(g.price)) return null;
    sum += g.price * qtyOf(it) + (g.ship || 0);
  }
  return sum;
}

// 담을 때 적힌 가격으로 셈한 합계 — 결제를 주문으로 세울 때 견준다 (lib/state.js commitPendingOrder)
export function cartSum(items) {
  if (!cartOk(items)) return null;
  const sum = items.reduce((n, it) => n + Number(it?.price) * qtyOf(it), 0);
  return Number.isFinite(sum) ? sum : null;
}

// 무엇을 몇 개 담았나 — 'mat.1_slippers.2'. 결제를 시작할 때 서버가 이 값을 금액과 함께 서명한다 (2026-12-31).
// 가격을 관리 화면에서 언제든 바꿀 수 있게 되면서, 결제창에 있는 사이 값이 바뀌어도 시작할 때의 금액으로 끝나고
// (다시 셈하면 어긋나 환불 대기로 갔다), 담은 물건을 바꿔치기한 결제는 이 값이 달라 주문으로 서지 않는다.
export function cartKey(items) {
  if (!cartOk(items)) return "";
  return items
    .map((it) => `${String(it?.id || "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 40)}.${qtyOf(it)}`)
    .sort()
    .join("_");
}

// 담아 둔 장바구니를 지금 이름 · 가격으로 맞춘다 — 담은 뒤에 관리 화면에서 값이 바뀌었을 수 있다.
// changes: 가격이 바뀐 것 [{ name, before, after }] · gone: 지금 살 수 없는 것의 이름
export function repriceCart(po, index) {
  const list = Array.isArray(po?.items) ? po.items : [];
  const changes = [];
  const gone = [];
  let renamed = false;
  const items = list.map((it) => {
    const g = Object.prototype.hasOwnProperty.call(index || {}, String(it?.id)) ? index[it.id] : null;
    if (!g || !g.price) {
      gone.push(it?.name || "이름 없는 상품");
      return it;
    }
    if (g.price !== it.price) changes.push({ name: g.name, before: Number(it.price) || 0, after: g.price });
    if (g.name !== it.name) renamed = true;
    return { ...it, name: g.name, price: g.price };
  });
  const same = !changes.length && !renamed;
  return { changes, gone, cart: same || gone.length ? po : { ...po, items, total: cartSum(items) } , same: same || gone.length > 0 };
}

// ── 관리 화면 · 서버가 같이 쓰는 입력 확인 ───────────────────────────────────────
export const PRICE_MIN = 100; // 결제 서버가 받는 가장 작은 · 큰 금액 (pages/api/payments/order.js)
export const PRICE_MAX = 10_000_000;
export const NAME_MAX = 60;
export const EFFECT_MAX = 500;
export const FACT_MAX = 200;
export const IMAGE_MAX_CHARS = 400_000; // 줄인 JPEG(base64) — 화면이 640px 로 줄여 보낸다

const clean = (v, multi = false) =>
  String(v ?? "")
    .replace(/\r\n?/g, "\n")
    // eslint-disable-next-line no-control-regex
    .replace(multi ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

// 화면 입력 → { value, fields(칸별 오류 말) }. 보낸 칸만 본다 (partial — 고치기는 바뀐 칸만 보낸다)
export function checkProduct(input, { partial = false } = {}) {
  const b = input && typeof input === "object" ? input : {};
  const has = (k) => Object.prototype.hasOwnProperty.call(b, k);
  const value = {};
  const fields = {};
  if (has("name") || !partial) {
    value.name = clean(b.name);
    if (!value.name) fields.name = "상품명을 적어 주세요.";
    else if (value.name.length > NAME_MAX) fields.name = `상품명은 ${NAME_MAX}자까지 적을 수 있습니다.`;
  }
  if (has("effect") || !partial) {
    value.effect = clean(b.effect, true) || null;
    if (value.effect && value.effect.length > EFFECT_MAX) fields.effect = `상품 설명은 ${EFFECT_MAX}자까지 적을 수 있습니다.`;
  }
  if (has("price") || !partial) {
    const raw = b.price;
    if (raw === null || raw === undefined || String(raw).trim() === "") value.price = null;
    else {
      const t = String(raw).replace(/[,\s원]/g, "");
      const n = /^\d{1,9}$/.test(t) ? Number(t) : NaN;
      if (!Number.isInteger(n) || n < PRICE_MIN || n > PRICE_MAX) fields.price = `판매가는 ${PRICE_MIN.toLocaleString("ko-KR")}원부터 ${PRICE_MAX.toLocaleString("ko-KR")}원까지 숫자로 적어 주세요.`;
      else value.price = n;
    }
  }
  if (has("status") || !partial) {
    value.status = has("status") ? String(b.status) : "hidden";
    if (!Object.prototype.hasOwnProperty.call(PRODUCT_STATUS, value.status)) fields.status = "판매 상태를 골라 주세요.";
  }
  for (const [k, label] of PRODUCT_FACTS) {
    if (!has(k)) continue;
    value[k] = clean(b[k]) || null;
    if (value[k] && value[k].length > FACT_MAX) fields[k] = `${label}은(는) ${FACT_MAX}자까지 적을 수 있습니다.`;
  }
  if (has("image")) {
    if (b.image === null) value.image = null;
    else if (typeof b.image === "string" && b.image.length <= IMAGE_MAX_CHARS && /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(b.image)) value.image = b.image;
    else fields.image = "사진을 읽지 못했습니다. 다른 사진으로 다시 올려 주세요.";
  }
  return { value, fields };
}
