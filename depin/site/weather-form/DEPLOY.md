# Vercel 배포 — 0단계 내부판(풀버전)

지금 묶음은 **완전 내부용 풀버전**이다. 관리자 비밀번호로 연 사람만 자료를 받고, 내부 지표(목표 70%) 화면까지 보인다.
빌드 단계가 없다. Vercel 은 `public/` 을 그대로 내고 `api/*.js` 를 함수로 돌린다(의존성 0, Node 22).

## 1. 묶음 만들기

```bash
cd depin/site/weather-form && npm run bundle
```

시험 → 빌드 관문 → zip → 연기 시험을 모두 통과해야 `dist/weather-form.zip` 이 나온다.
연기 시험은 zip 을 새 폴더에 풀어, 그 안의 파일만으로 모든 API 를 불러 본다.

## 2. Vercel 프로젝트

둘 중 하나로 올린다. 설정은 `vercel.json` 이 정하므로 화면에서 바꿀 것이 없다.

| 항목 | 값 | 어디서 |
|---|---|---|
| Framework Preset | Other | `vercel.json` `framework: null` |
| Build Command | 없음 | `package.json` 에 build 스크립트를 두지 않는다 |
| Output Directory | `public` | `vercel.json` |
| 함수 | `api/*.js` · 10초 · `data/**` 포함 | `vercel.json` `functions` |
| 색인 | 막음(`X-Robots-Tag: noindex, nofollow`) | `vercel.json` `headers` |

- **zip 재배포(지금까지 하던 방식)**: `dist/weather-form.zip` 을 풀어 그 폴더를 올린다.
- **Git 연결**: Root Directory 를 `depin/site/weather-form` 으로 둔다(저장소 맨 위는 Next.js 사이트라 그대로 두면 다른 것이 올라간다).

## 3. 환경변수(Vercel → Settings → Environment Variables)

| 이름 | 값 | 필수 | 뜻 |
|---|---|---|---|
| `ADMIN_LOCK` | `off`(기본) / `on` | 선택 | **기본 꺼짐(운영자 12/1 「암호 없애」)** — 주소를 아는 사람은 누구나 내부판 전체(내부 지표 · 미리보기 포함)를 본다. 다시 잠그려면 `on` + `ADMIN_PASSWORD` |
| `ADMIN_PASSWORD` | 직접 정한 긴 비밀번호 | `ADMIN_LOCK=on` 일 때만 | 잠글 때 쓰는 비밀번호. 저장소 · 메신저에 적지 않는다 |
| `EDITION` | `internal` | 권장 | 기본값도 `internal` — 명시해 두면 실수로 공개판이 되지 않는다 |
| `ADMIN_DEFAULT_REGION` | `US` | 선택 | 관리자가 미리보기 없이 보는 기본 지역판. 비우면 접속 위치대로(한국에서 열면 한국판 걸름이 걸린다) |
| `CONTRACT_LAYER` | `on` | 선택 | 미국판에서 계약 연결 칸까지(CFTC 규제 거래소만). 기본 꺼짐 |
| `TARGET_HIT_RATE` · `PRIMARY_HIT_METRIC` | `0.7` · `within_tol` | 선택 | 내부 지표 목표 · 기준 지표 |
| `BRAND_NAME` · `OPERATOR` | — | 선택 | 정해지면 |

잠금이 꺼진 지금은 비밀값이 없다. 잠그면 비밀값은 `ADMIN_PASSWORD` 하나 — 바꾸면 이미 나간 관리자 열쇠(24시간)는 모두 무효가 된다.
주소가 퍼지는 것이 걱정되면 Vercel 의 Deployment Protection(Vercel 로그인 · 비밀번호 보호)을 대신 켜는 방법도 있다(코드 변경 없음).

**초기 비밀번호를 묶음에 넣기(선택)**: `INITIAL_ADMIN_PASSWORD=… npm run bundle` 로 만들면 묶음에만 `lib/admin-pass.json`(scrypt 해시 · 평문 없음)이 들어가, 환경변수 없이도 그 비밀번호로 열린다. 저장소에는 이 파일을 두지 않는다(.gitignore).
Vercel 에 `ADMIN_PASSWORD` 를 넣으면 그 값이 이기고 초기 비밀번호는 더는 먹지 않는다 — **첫 배포 뒤 바로 바꾼다.**

## 4. 배포 뒤 확인

1. `/` 를 연다 → 비밀번호 창 없이 바로 오늘 · 성적표 · 관측 정의 · 발행 기록 · **내부 지표** 장이 보인다(잠금 꺼짐 · 기본).
2. 머리에 열쇠 단추가 없다(잠금이 켜졌을 때만 보인다).
3. `ADMIN_LOCK=on` 으로 잠갔다면: 비밀번호 창이 뜨고, `/api/today` · `/api/kpi` 를 열쇠 없이 열면 `401` 이다.
4. 맨 위에 「예시 자료 · 시뮬레이션」 띠가 있다(예보지수 API 를 붙이기 전까지).
5. 응답 머리에 `X-Robots-Tag: noindex, nofollow` 가 있다.

추가로 막고 싶으면 Vercel 의 Deployment Protection(팀 로그인 · 비밀번호)을 함께 켠다. 화면 비밀번호와 겹쳐도 문제없다.

## 5. 나중에 바꿀 것

- **공개 무료판(1단계)**: `EDITION=public`. 관리자 기능 · 내부 지표가 사라지고 무료판 걸름이 걸린다. 법률 의견(관문 1) 전에는 하지 않는다.
- **실제 예보지수 API**: `DATA_ADAPTER` 에 실제 어댑터를 더하고(README 16절 「실제 예보지수 API 붙이는 법」), 발행 저장소 · 정시 발행을 붙인다.
