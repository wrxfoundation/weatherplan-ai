# 어디맑음 — 피클 미니앱

여행 날짜를 넣으면 그 기간에 날씨 좋은 해외 여행지 55곳을 순위로 보여 준다.
데이터는 자사 서비스 [WorldWeather Live](https://worldweatherlive.io/?lang=ko)(웰비안랩스·케이웨더) 공개 API다.

- 웹: `https://weatherplan-ai.vercel.app/pickle/index.html`
- 피클 설치: 위 웹 화면 맨 아래 문장을 복사해 피클 채팅에 붙여넣기

## 데이터가 오는 순서

1. **실시간 예보**: `app.py` → `/api/travel-weather?part=0..6`(Vercel, 엣지 캐시 30분) → WorldWeather Live
2. **앱에 담긴 예보**: 빌드할 때 넣은 15일 예보. 백엔드나 인터넷이 막힌 곳에서 쓴다.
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
| `src/digest.mjs` | 예보 수집. `pages/api/travel-weather.js`가 쓴다 |
| `app.py` | 피클 백엔드(Flask). 비밀 키 없음 |
| `public/pickle/` | 빌드 결과. 직접 고치지 않는다 |

```bash
node pickle-miniapp/scripts/build.mjs --refresh   # 예보를 새로 담아 빌드 (스토어 제출 직전에)
node pickle-miniapp/scripts/fetch-climate.mjs     # 여행지를 추가했을 때만
node --test pickle-miniapp/test/core.test.mjs
python -m pytest pickle-miniapp/test              # flask, pytest 필요
```

## 피클 규칙

공식 개발 문서를 열람하지 못해, 공개된 커뮤니티 스토어 앱의 코드와 설명으로 파악한 내용이다. 실기기 확인이 필요하다.

- 화면은 외부 주소를 부를 수 없다. 자기 백엔드 `api/...`만 가능
- `GET /api/load` 결과가 `window.initialData`로 들어온다(64KB). 요청·응답 192KB, 요청당 10초
- `prompt:` 링크는 HTML 원본에 처음부터 있어야 한다. 도시별 링크를 빌드할 때 만들어 두는 이유다
- `alert`, 새 창, 클립보드는 동작하지 않는다. `localStorage`는 같은 미니앱 멤버가 함께 쓴다
- 스토어 공개판은 인터넷이 막힌다는 설명이 있다. 그 경우 2·3번 데이터로 동작하므로 15일 안에 다시 제출해야 예보가 이어진다

## 스토어 등록 문구

- 이름: 어디맑음
- 한 줄: 여행 날짜에 날씨 좋은 해외 여행지부터 보여 줘요
- 설명: 출발일과 며칠 갈지만 고르면 55개 여행지를 날씨 좋은 순으로 줄 세워요. 15일 예보, 서울과의 기온 차, 챙길 것, 가기 좋은 달까지 한 화면에서 보고 피클에게 일정까지 맡기세요.
