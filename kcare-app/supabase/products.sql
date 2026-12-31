-- 쇼핑몰 상품 표 (2026-12-31) — '쇼핑몰 관리'(/store-admin)에서 상품명 · 설명 · 가격 · 판매 상태 · 사진을 직접 고친다.
-- 이미 schema.sql 을 실행한 프로젝트는 이 파일만 한 번 실행하면 된다 (여러 번 실행해도 된다 — 고쳐 둔 상품은 그대로 둔다).
-- 새 프로젝트는 schema.sql 에 같은 내용이 들어 있으니 따로 실행하지 않아도 된다.
--
-- 이 표가 생기면 고객 화면(보호자 · 어르신 스토어 · 컨시어지 제안 · 안전진단)과 결제 금액이 모두 이 표를 따른다.
-- 원가 · 공급처 링크 칸은 두지 않는다 (내부 정보 — 고객 화면으로 나가는 표다).
create table if not exists public.store_products (
  id          text primary key,                    -- 처음 6개는 예전 상품 번호 그대로 (mat · slippers · grabBar · sensorLight 는 안전진단과 이어진다)
  name        text not null check (char_length(name) between 1 and 60),
  effect      text,                                -- 상품 설명
  price       integer check (price is null or price between 100 and 10000000),   -- 판매가(원) · 비우면 '가격 확정 전'
  status      text not null default 'hidden' check (status in ('sale', 'stopped', 'hidden')),   -- 판매 중 · 판매 중지 · 숨김
  sort        integer not null default 0,          -- 보이는 순서 (작은 것이 먼저)
  maker       text,                                -- 상품 정보 고시 — 비우면 화면에 '확인 중'
  origin      text,
  volume      text,
  usage       text,
  caution     text,
  contact     text,
  image       text,                                -- 줄인 사진 (JPEG · base64)
  version     integer not null default 1,          -- 두 사람이 같이 고칠 때 서로 덮지 않게
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  updated_by  text                                 -- 마지막으로 고친 관리자
);

-- 변경 이력 — 누가 언제 무엇을 얼마에서 얼마로
create table if not exists public.store_product_log (
  id          bigint generated always as identity primary key,
  at          timestamptz not null default now(),
  product_id  text not null,
  by_name     text,
  field       text not null,                       -- name · effect · price · status · image · maker … · created
  before      text,
  after       text
);
create index if not exists store_product_log_idx on public.store_product_log (product_id, id desc);

-- 지금까지 앱에 있던 6개 — 처음 한 번만 옮긴다
insert into public.store_products (id, name, effect, price, status, sort, maker, origin, volume, contact) values
  ('mat', '논슬립 욕실 미끄럼 방지 매트 (2.3m × 2.3m)', '욕실 바닥 미끄럼 · 낙상 예방', 80000, 'sale', 10, '수지매트', '대한민국', '2.3m × 2.3m · 20피스 (재질 확인 중)', '02-2135-7751'),
  ('slippers', '논슬립 실내 안전 슬리퍼', '실내 이동 시 미끄러짐 예방', 25000, 'sale', 20, '만잠', '대한민국', null, '02-2135-7751'),
  ('grabBar', '다용도 보조 안전바', '샤워 · 목욕 시 균형 유지, 이동 보조', 120000, 'sale', 30, '더 카리브', '중국(믿음제조사)', null, '02-2135-7751'),
  ('sensorLight', '동작 인식 LED 센서등 (1m)', '야간 화장실 이동 시 시야 확보', 20000, 'stopped', 40, null, null, null, null),
  ('magnifier', 'LED 확대경', '작은 글씨 · 약 봉투 확인 시력 보조', 40000, 'sale', 50, '아이루페', '대만', null, '02-2135-7751'),
  ('swivel', '회전 좌석 쿠션', '차량 · 의자 회전 시 허리 · 무릎 부담 감소', 20000, 'stopped', 60, null, null, null, null)
on conflict (id) do nothing;

-- 잠그기 — 서버 비밀 키만 읽고 쓴다 (브라우저용 키로는 못 본다)
alter table public.store_products    enable row level security;
alter table public.store_product_log enable row level security;
revoke all on table public.store_products, public.store_product_log from anon, authenticated;

-- 확인용 (따로 실행):
--   select id, name, price, status, sort, updated_at, updated_by from public.store_products order by sort, id;
--   select at, product_id, by_name, field, before, after from public.store_product_log order by id desc limit 50;
