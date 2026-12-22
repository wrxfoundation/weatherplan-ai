-- K-CARE — 밴드 건강 기록 표 추가 (헬스 커넥트 연동 · 2026-12-22)
--
-- 이미 supabase/schema.sql 을 돌린 프로젝트에 이것만 더한다. 여러 번 돌려도 된다.
-- 쓰는 법: Supabase 대시보드 → SQL Editor → New query → 이 파일 전체(Ctrl+A)를 붙여 넣고 Run.
-- 돌리기 전에는 앱에 '밴드 연결'이 나오지 않는다 (예전 화면 그대로).
--
-- 어르신 폰의 K-CARE 앱이 헬스 커넥트에서 읽은 걸음 · 수면 · 심박 · 산소포화도를 시간별 · 날짜별 요약으로만 둔다.
-- 원 측정값은 올리지도 두지도 않는다. 건강정보(민감정보)라 어르신이 앱에서 동의한 뒤에만 쌓이고,
-- 연결을 끊거나(동의 철회) 탈퇴하면 그 어르신의 줄을 모두 지운다 (lib/health-server.js eraseHealth).

-- 1회용 연결 코드 — 웹(로그인한 어르신)이 받아 앱 화면에 넘긴다. 10분 · 한 번. 코드 원문은 두지 않는다(해시)
create table if not exists public.health_codes (
  code_hash     text primary key,
  household_id  text not null references public.households(id) on delete cascade,
  elder_id      text not null,                 -- 어르신 계정 (accounts.id)
  elder_name    text,
  consent       text not null,                 -- 동의한 안내문 판 (lib/health.js HEALTH_CONSENT.version)
  consent_at    timestamptz not null default now(),
  expires_at    timestamptz not null,
  used_at       timestamptz
);

-- 연결된 폰 — 어르신 한 분에 하나 (다시 연결하면 앞의 것은 지운다). 토큰은 '올리기만' 할 수 있고 해시로만 둔다
create table if not exists public.health_links (
  id            text primary key,              -- hl_…
  household_id  text not null references public.households(id) on delete cascade,
  elder_id      text not null unique,
  elder_name    text,
  token_hash    text not null unique,
  device        text,                          -- 폰 모델
  app_version   text,
  sources       text[] not null default '{}',  -- 헬스 커넥트에 기록을 넣은 앱 (Mi Fitness · 삼성헬스)
  status        text not null default 'ok' check (status in ('ok', 'no_permission', 'no_health_connect')),
  consent       text not null,
  consent_at    timestamptz not null,
  linked_at     timestamptz not null default now(),
  last_seen_at  timestamptz,                   -- 앱이 마지막으로 올린 때
  last_data_at  timestamptz                    -- 받은 기록 가운데 가장 최근 측정 시각
);
create index if not exists health_links_household_idx on public.health_links (household_id);

create table if not exists public.health_daily (
  household_id  text not null references public.households(id) on delete cascade,
  elder_id      text not null,
  day           date not null,                 -- 어르신 폰의 날짜. 수면은 '일어난 날'
  steps         integer,
  sleep_start   timestamptz,
  sleep_end     timestamptz,
  sleep_min     integer,                       -- 깬 시간을 뺀 잠든 분
  deep_min      integer,
  light_min     integer,
  rem_min       integer,
  awake_min     integer,
  updated_at    timestamptz not null default now(),
  primary key (elder_id, household_id, day)
);

create table if not exists public.health_hourly (
  household_id  text not null references public.households(id) on delete cascade,
  elder_id      text not null,
  hour          timestamptz not null,
  hr_min        smallint,
  hr_avg        smallint,
  hr_max        smallint,
  hr_n          integer,
  o2_min        smallint,
  o2_avg        smallint,
  updated_at    timestamptz not null default now(),
  primary key (elder_id, household_id, hour)
);
create index if not exists health_hourly_hour on public.health_hourly (hour); -- 90일 지난 것 지우기용

-- 잠그기 — 서버 비밀 키만 읽고 쓴다 (브라우저용 키로는 못 본다)
alter table public.health_codes  enable row level security;
alter table public.health_links  enable row level security;
alter table public.health_daily  enable row level security;
alter table public.health_hourly enable row level security;
revoke all on table public.health_codes, public.health_links, public.health_daily, public.health_hourly from anon, authenticated;

-- 확인 (따로 실행 · 줄 수만 본다):
--   select elder_name, status, last_seen_at, last_data_at from public.health_links;
