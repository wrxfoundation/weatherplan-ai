# 어디맑음 — 피클 미니앱

여행 날짜를 넣으면 그 기간에 날씨 좋은 해외 여행지 80곳을 순위로 보여 준다.
데이터는 자사 서비스 [WorldWeather Live](https://worldweatherlive.io/?lang=ko)(웰비안랩스·케이웨더) 공개 API다.

- 웹: `https://weatherplan-ai.vercel.app/pickle/index.html`
- 피클 설치: 위 웹 화면 맨 아래 문장을 복사해 피클 채팅에 붙여넣기

## 데이터가 오는 순서

1. **실시간 예보**: `app.py` → `/api/travel-weather?part=0..10`(Vercel, 엣지 캐시 30분) → WorldWeather Live
2. **앱에 담긴 예보**: 빌드할 때 넣은 15일 예보. 백엔드나 인터넷이 막힌 곳에서 4일 동안만 쓴다.
3. **월별 평년값**: 예보가 없는 날짜(15일 이후)와 '언제 가면 좋은지'에 쓴다. NASA POWER 2015–2024.

WorldWeather Live의 `/api/forecast`는 동시 3건부터 503을 돌려준다(2026-12-22 측정).
그래서 여행지 예보는 반드시 Vercel 집계 API를 거치고, 그 안에서도 한 건씩만 부른다.
검색으로 연 도시만 `app.py`가 원본을 직접 부른다.

## 파일

| 파일 | 역할 |
|---|---|
| `src/template.html` | 화면. 고친 뒤 빌드해야 반영된다 |
| `src/core.mjs` | 일별 요약·점수·추천 달. 화면과 서버가 함께 쓴다 |
| `src/destinations.mjs` | 여행지 목록. 추가하면 평년값과 예보를 다시 받는다 |
| `src/art/` | 날씨별 상단 이미지(힉스필드 nano_banana_3)와 숫자용 Montserrat(OFL) |
| `src/digest.mjs` | 예보 수집. `pages/api/travel-weather.js`가 쓴다 |
| `app.py` | 피클 백엔드(Flask). 비밀 키 없음 |
| `public/pickle/` | 빌드 결과. 직접 고치지 않는다 |

```bash
node pickle-miniapp/scripts/build.mjs --refresh   # 예보를 새로 담아 빌드 (스토어 제출 직전에)
node pickle-miniapp/scripts/fetch-climate.mjs     # 여행지를 추가했을 때만
node --test pickle-miniapp/test/*.test.mjs
python -m pytest pickle-miniapp/test              # flask, pytest 필요
```

## 스토어판과 설치판

`index.html` 하나로 둘 다 쓴다. 백엔드가 있는지 보고 화면이 스스로 바뀐다.

| | 설치판 (`index.html` + `app.py`) | 스토어판 (`index.html`만) |
|---|---|---|
| 예보 | 실시간 | 담긴 예보(4일까지) → 이후 평년값 |
| 전 세계 도시 찾기 | 됨 | 안 됨 (80곳만) |
| 도시 화면 버튼 | 일정 부탁하기 | 실제 예보 물어보기, 일정 부탁하기 |

스토어판 예보를 살리려면 제출 직전에 `build.mjs --refresh`를 돌린다.
등록 정보는 `store.json`에 있고 `test/store.test.mjs`가 아래 규격을 검사한다.

## 내 여행

`localStorage`에 `eodi_trips`(최대 10개, 끝난 여행은 다음 저장 때 지워짐)와 `eodi_set`(고른 조건)을 둔다. 피클에서는 같은 미니앱을 쓰는 사람끼리 저장 공간을 나눠 쓰므로 함께 쓰는 앱이면 여행도 같이 보인다.
달라진 날씨는 저장할 때 본 예보와 견준다. 새 예보를 받을 수 있는 설치판과 웹에서만 나오고, 스토어판에서는 D-day만 나온다.

## 도시 늘리기

`src/destinations.mjs` 맨 끝에 한 줄을 붙이고 `node scripts/fetch-climate.mjs`, `node scripts/build.mjs --refresh`를 돌린다. 묶음 수가 바뀌면 `app.py`의 `PARTS`도 고친다(테스트가 알려 준다).

## 도시 찾기

다른 이름은 `src/destinations.mjs`의 `AKA`에 적는다. 앞은 같은 곳을 부르는 말, 뒤는 그 도시 예보로 대신 보여 줄 가까운 곳이다. 오타와 뒤에 붙은 말은 `src/core.mjs`의 `findPlaces`가 알아서 처리한다.

## 디자인

Content Studio 디자인 시스템을 따른다. 색은 그 토큰만 쓴다. 날씨 앱이라 다르게 둔 것은 셋이다.

- 상단 이미지는 1위 도시(상세에서는 그 도시)의 여행 기간 날씨를 따라 맑음·구름·비·눈으로 바뀐다
- 날씨 아이콘은 해 `gold`, 비·눈 `mark`, 구름 `muted`
- 기온 막대만 `mark`에서 `gold`로 이어지는 두 색이다. 나머지 막대 규칙(6px, `surface-2` 트랙)은 같다

## 피클 규격 (2026-12-22 피클 답변)

- 메인 HTML 20MB, 부속 파일 80개(각 5MB, 합계 30MB). 빌드는 600KB를 넘으면 실패한다. 커뮤니티 스토어는 피클 안에서 115KB까지만 받으므로 웹 주소에서 올린다
- 화면은 외부 인터넷 차단. `alert`·`confirm`·`prompt`, `getUserMedia` 불가
- 스토어 앱의 `app.py`는 외부 인터넷 차단, 날씨·지도·택배 조회만 가능. **날씨 조회를 부르는 방법은 아직 모른다.** 알게 되면 스토어판도 실제 예보로 바꿀 수 있다
- 이름 60자, 소개 80자, 미리보기 3장(kicker 24 / title 40 / body 80자), 예시 데이터 100개 키·64KB
- 전화번호·이메일·주민번호 모양(7번째가 1~8인 13자리 숫자, ms 타임스탬프 포함)이 있으면 거부

아래는 공개된 커뮤니티 앱 코드로 파악한 내용이라 실기기 확인이 필요하다.

- `GET /api/load` 결과가 `window.initialData`로 들어온다(64KB). 요청·응답 192KB, 요청당 10초
- `prompt:` 링크는 HTML 원본에 처음부터 있어야 한다. 도시별 링크를 빌드할 때 만들어 두는 이유다
- `localStorage`는 같은 미니앱 멤버가 함께 쓴다
