# 효용성 점검 — 예측시장 · 날씨 연동 원자재 투자자에게 쓸모가 있는가 (2026-12-01)

운영자 질문: 「실제로 예측마켓이나 날씨 관련 원자재 투자자에게 효용성이 있는지 외부 비슷한 마켓 · 툴 · 시장을 점검해 봐」.

> **읽기 전에** — 전부 12/1 웹 검색 요약 기준이다. 원문을 열어 대조하지 않았다. 숫자는 회사 발표 · 2차 보도가 섞여 있고 집계 기준(누적 · 연환산 · 하루 평균)이 서로 다르다. **내부 판단용 — 대외 인용 금지.** 앞선 조사는 `market.md`(11/30)에 있고, 여기는 그 뒤 바뀐 것과 「우리 물건이 실제로 쓸모 있나」에 집중한다.

## 1. 결론 먼저

| 누구에게 | 지금 물건의 효용 | 이유 |
|---|---|---|
| 예측시장 **하루 기온** 이용자 | **있다 — 단, 조건 셋이 붙는다** | 수요와 유료 도구 시장이 이미 있다. 우리 강점(판정 규칙 · 공개 성적)은 경쟁 도구에 드물다. 하지만 ① 도시 수 ② 갱신 속도 ③ 판정 자료 변경 추적이 지금은 모자란다 |
| 천연가스 등 **에너지** 투자자 | **지금은 약하다** | 이쪽은 값을 더 치르지만(월 $69~119) 기대하는 것이 다르다 — 모델이 돌 때마다의 변화 · 15일 가스 가중 도일 · 평년 대비. 우리는 달 · 주 합계 분포를 하루 한 번 낸다 |
| **농산물** 투자자 | **약하다** | 이쪽 도구는 날씨 → 수확량 영향까지 준다. 생육 도일 · 강수 분포만으로는 판단 재료가 모자란다 |
| CME 날씨 선물 | **구독 상품으로는 맞지 않는다** | 거래가 대부분 기관 사이 블록 거래다. 개인 구독 시장이 아니다 |

한 줄로: **예측시장 기온 쪽에 집중하는 것이 맞고, 원자재 쪽은 지금 형태로는 돈 내고 쓸 이유가 약하다.**

## 2. 수요 — 시장은 실제로 커졌나

- **Kalshi 날씨**: 7월까지 누적 거래 $564M(이미 2025년 한 해를 넘음), 전년 대비 약 500% 증가, 연환산 $1.1B 속도라고 회사가 밝힘. 연초(1/1~4/20) 하루 평균 약 $3.06M. 도시별 하루 기온 시장 하나가 $11K~$719K. 그래도 전체에서는 작은 몫 — 스포츠가 절반쯤이다. [Insurance Journal(블룸버그)](https://www.insurancejournal.com/news/international/2026/08/28/883211.htm) · [CasinoBeats](https://casinobeats.com/2026/04/23/weather-markets-ufc-generate-similar-trading-volumes-kalshi-sports-still-dominate/) · [Rotowire](https://www.rotowire.com/prediction-markets/climate)
- **Polymarket 날씨**: 하루 약 $2M 규모라는 보도, 30개 넘는 도시(6개 대륙)의 하루 최고기온, 인기 도시는 24시간에 $100K~$400K. 월 이용자 수는 찾지 못했다. [KuCoin 뉴스](https://www.kucoin.com/news/flash/polymarket-turns-weather-forecasts-into-2m-daily-trading-market) · [DEV 글](https://dev.to/cryptodeploy/how-polymarket-weather-markets-actually-work-50nb)
- **유입 경로가 넓어짐**: 8월 말 Kalshi × The Weather Company 제휴 — Kalshi 확률이 Weather Channel 앱 · weather.com(전 세계 3억 3천만 명 도달)에 실린다. 일반인이 날씨 앱에서 바로 들어오는 길이 생겼다. [Kalshi 발표](https://news.kalshi.com/p/kalshi-weather-company-partnership) · [Action Network](https://www.actionnetwork.com/news/inside-the-boom-weather-prediction-markets)
- **누가 하나**: 기상학자부터 아마추어까지. 예보 회사 대표가 자기 모델로 참여하고, 개발자들이 봇을 돌린다. [Claims Journal(블룸버그)](https://www.claimsjournal.com/news/national/2026/04/15/336839.htm)

→ 수요는 진짜다. 다만 「큰 시장」은 아니다 — 연 $1B 거래에서 정보 구독으로 떼어 낼 수 있는 몫은 작다(아래 6절).

## 3. 이용자가 실제로 돈을 버는 지점 — 그리고 우리가 거기 닿는가

보도와 이용자 글이 공통으로 꼽는 것 셋:

| 이기는 지점 | 내용 | 우리 물건 |
|---|---|---|
| **① 판정 규칙을 아는 것** | 「공식 지점 + 반올림 버릇이 규칙을 정확히 아는 사람에게 유리함을 준다」「지점이나 반올림을 틀리면 그대로 손실」 | **가장 강한 부분.** 관측 정의 레지스트리 · 측정 모형(하루 기준 · 보고 분 · 해상도) · 판정 자료끼리 차이 통계 · 근거 표시. 경쟁 도구에서 이만큼 정리한 곳을 찾지 못했다 |
| **② 속도** | 가격이 새 예보를 늦게 따라간다 → 봇이 2분마다 훑어 예보와 비교 | **약하다.** 하루 한 번 발행(무료는 6시간 지연). 이 싸움에는 못 낀다 |
| **③ 당일 관측** | 이미 찍힌 최고기온을 1분 단위로 본다 | **부분.** 관측 잠금이 있지만 발행 시각에만 반영된다. 경쟁 도구(Wethr)는 1분 관측 |

- **시장을 이기기는 어렵다**: Interactive Brokers 는 자사 시장이 내포한 예보가 미 기상청보다 정확했다고 주장한다(도시별 20~66% 우위 — 자사 홍보 분석). Kalshi 자체 연구는 하루 전 Brier 0.115. 즉 「우리 확률이 시장보다 낫다」는 말은 실제 자료로 채점해 보기 전에는 할 수 없다. [블룸버그](https://www.bloomberg.com/news/articles/2026-04-10/what-are-weather-prediction-markets-and-do-they-work) · [Kalshi 연구](https://kalshi.com/research/publications/calibration) · [UT 오스틴 학생 분석](https://www.cs.utexas.edu/~kavish/blog/kalshi-weather-calibration.html)
- **우리 차별점은 「검증」**: 낸 것을 빠짐없이 채점해 공개하고(기준선 못 이긴 칸도), 발행을 지문으로 고정하고, 체인에 남긴다. 조사한 경쟁 도구는 「모델 확률 vs 시장 가격」 화면이 중심이고, 자기 성적을 이렇게 공개하는 곳은 보지 못했다(없다고 단정할 근거는 아님).

## 4. 경쟁 도구 — 무엇을 얼마에 파나

| 도구 | 내용 | 값 | 우리와 다른 점 |
|---|---|---|---|
| Wethr | 16개 넘는 예보 모델 · 지점 1분 관측 · Kalshi/Polymarket 대상 | 확인 못 함 | 모델 폭 · 속도가 넓다. 판정 규칙 정리 · 공개 성적은 안 보임 |
| TruestEdge | 비교 사이트에 무료 + Pro | **$19/월** | — |
| Kalshi Weather Edge | 앙상블 vs 실시간 가격, 20개 도시 | **$9/월**(11/30 조사) | 가격 비교(「엣지」)가 핵심 — 우리는 규칙상 하지 않는다 |
| Apify 수집기들 | 구간마다 「공정 확률」 + 판정 지점 예보 + 오늘 관측 | 사용량 과금 | 개발자용 원자료 |
| Weather Edge MCP | 기상청 예보 + GFS 31개 앙상블, 5개 도시 | 공개 | AI 도구에 붙여 쓰는 형태 |
| 봇 만들기 글 다수 | 예보 확률 − 가격 차이로 자동 주문 | 무료 글 · 유료 봇 | 우리와 반대편(자동매매 — 우리는 안 함) |

출처: [pm.wiki Wethr](https://pm.wiki/uk/projects/wethr) · [pm.wiki 비교](https://pm.wiki/ko/compare/truestedge-vs-wethr) · [Apify rowfeed](https://apify.com/rowfeed/kalshi-weather-odds) · [Weather Edge MCP](https://mcpservers.org/ru/servers/rjw34/weather-edge-mcp) · [DEV 봇 글](https://dev.to/benjamin_cup/how-top-traders-are-making-thousands-on-polymarket-weather-markets-and-how-you-can-build-a-bot-to-1i4h)

읽을 것 둘:
1. **값이 싸다** — 월 $9~19. 우리 개인 $19(안)는 맨 위쪽이다. 프로 $99 는 이 고객에게는 비싸다.
2. **경쟁 도구의 핵심 기능은 「가격과 비교」** 다. 우리는 가격 · 방향 · 「엣지」를 싣지 않기로 했다(README 3절). 즉 이용자는 우리 확률을 들고 가서 가격과 직접 견줘야 한다. 「구간 확률 계산」이 그 다리 노릇을 한다 — 이 불편을 감수할 만큼 확률이 믿을 만해야 한다.

## 5. 판정 자료가 움직이고 있다 — 기회이자 가장 큰 위험

- **Kalshi → The Weather Company**: 8월 제휴 뒤 TWC 가 판정용 관측 자료를 공급한다. 「뉴욕 오늘 최고기온」 같은 시장에 「8/14부터 기상청 대신 TWC 자료로 판정」 안내가 붙었다는 보도(한 매체). 한편 Kalshi 도움말은 하루 최고 · 최저는 기상청 기후보고(CLI), 시간별 시장은 TWC 라고 적어 서로 어긋난다. TWC 는 값을 주변 지점 · 모델 분석과 견줘 이상값을 거른다. [Gizmodo](https://gizmodo.com/kalshi-teams-up-with-the-weather-co-on-markets-that-are-nearly-impossible-to-insider-trade-2000803871) · [Kalshi 도움말](https://help.kalshi.com/markets/popular-markets/weather-markets) · [Artemis](https://artemis.bm/news/prediction-market-kalshi-partners-with-the-weather-company-for-weather-hedge-settlements)
- **Polymarket**: Wunderground 지점 페이지로 판정. 5월에 설정 오류로 기온 시장이 통째로 내려가고 환불된 일, 4월 파리 공항 관측 장비 조작 의혹(두 계정 약 $37K · 프랑스 당국 조사)이 있었다. [autodidacts](https://www.autodidacts.io/polymarket-temperature-markets-dissappear/) · [Cointelegraph](https://cointelegraph.com/news/suspicion-rises-after-polymarket-traders-win-37k-on-paris-weather-data-glitch)

우리에게 뜻하는 것:
- **기회**: 규칙이 자주 바뀌고 사고가 나는 곳일수록 「지금 이 지점은 어떤 규칙인가 · 언제 바뀌었나」를 정리한 레지스트리가 값지다. 파리 지점 변경은 이미 변경 이력에 있다.
- **위험**: 판정 자료가 TWC · Wunderground 로 넘어가면, 우리가 채점에 쓰는 공개 기후보고는 **대체 채점**이 된다. README 는 라이선스 전 TWC · Wunderground 자료 사용을 막아 두었다. → **TWC 자료 라이선스를 받을지, 「공개 자료 기준 대체 채점」을 분명히 표시하고 갈지 결정이 필요하다.** (이번에 뉴욕 정의 둘에 이 보도를 「검색 요약」 근거로 붙였다.)

## 6. 원자재 쪽 — 값은 더 치르지만 원하는 것이 다르다

- **천연가스**: NatGasWeather 일일 보고서 $69/월 · 실시간 HDD/CDD 모델 통계 $99/월 · 둘 다 $119/월 · 고급 묶음 6개월 $900. Bespoke(Interactive Brokers 안에서 판매)는 15일 가스 가중 도일 예보 + 이른 아침 문자. 기관용(Commodity Weather Group · Atmospheric G2 · DTN Frontier 등)은 견적제. [NatGasWeather](https://natgasweather.com/natgasweather-com-subscription) · [IBKR](https://institutions.interactivebrokers.com/en/index.php?f=32098) · [DTN Frontier](https://dtn.com/weather/utilities/frontier-weather)
  - 이 고객이 사는 것: **모델이 새로 돌 때마다(하루 여러 번) 15일 가스 가중 도일이 얼마나 바뀌었나 · 평년 · 작년 대비 · 해설.** 우리가 내는 것: 달 · 주 합계의 확률 분포, 하루 한 번, 가중치는 예시. → 같은 줄에 서지 못한다.
  - 우리가 다를 수 있는 점: 분포(확률)와 공개 채점. 기존 서비스는 대개 숫자 하나 + 해설이다. 하지만 이것만으로 갈아탈 이유가 되는지는 미지수.
- **CME 날씨 선물 · 옵션**: 2023년 하루 평균 약 2천 계약 · 미결제 약 13.6만, 2024년 9월 하루 1.7천 · 미결제 10.1만. 대부분 ClearPort 블록 거래(기관 사이). 2025~26년 기록은 찾지 못했다. [CME](https://www.cmegroup.com/openmarkets/energy/2024/Weather-Derivatives-Grow-as-Risks-Intensify.html) → 개인 구독 시장이 아니다. 도일 분포는 B2B 데이터(견적)로만 뜻이 있다.
- **농산물**: CropProphet 은 연 단위 라이선스(견적), DTN 농업 앱은 $22.99/월. 이쪽은 날씨 → 수확량까지 준다. [Datarade](https://datarade.ai/data-providers/cropprophet/profile) → 생육 도일 · 강수 분포만으로는 부족하다.

## 7. 그래서 무엇을 할까 (우선순위)

1. **기온 도시를 거래되는 곳으로 넓힌다** — 지금 기온 정의는 뉴욕 · 미니애폴리스 · 파리뿐인데, Kalshi 는 미국 24개 도시, Polymarket 은 30개 넘는 도시다. 실제 예보 API 가 붙을 때 가장 먼저 할 일. (한국 도시는 계속 뺀다 — Polymarket 에 서울 기온 시장이 있지만 우리 규칙은 그대로.)
2. **하루 여러 번 낸다** — 예보 모델이 도는 시각마다 + 당일 관측이 들어올 때마다(관측 잠금 갱신). 하루 한 번으로는 ②③(3절)에서 못 쓴다. 무료 6시간 지연은 이 시장에서는 사실상 못 쓰는 수준이라 유료 전환 지렛대는 된다.
3. **판정 자료 변경을 추적하고 TWC 문제를 정한다** (5절).
4. **가스 쪽은 「15일 가스 가중 도일 · 발행 간 변화 · 평년 대비」 화면부터** — 이것이 이 고객의 기본 화면이다. 실제 가중치와 하루 2~4회 발행이 전제. 그 전에는 원자재 쪽을 앞세우지 않는다.
5. **가격(안) 다시 보기** — 예측시장 개인은 $9~19 대, 가스 개인은 $69~119 대. 지금 개인 $19 · 프로 $99 는 범위 안이지만, 프로($99)가 「도일 · 지수」를 묶은 것은 가스 고객 기대(4번)를 채워야 성립한다.
6. **「우리 확률 vs 시장」 성적은 내부에서만 먼저** — 시장을 이기는지 모르는 채로 팔 수 없다. 실제 자료로 내부 70% 지표와 함께 「시장 내포 확률 대비」를 재 보는 것이 성패를 가른다(단, 가격 자료 수집 금지 규칙과 부딪힌다 — 법무 확인 필요).

## 8. 못 찾은 것 · 주의

- Wethr 의 값 · 이용자 수, Polymarket 날씨 월 이용자 수, 2025~26년 CME 날씨 선물 기록, Commodity Weather Group · Atmospheric G2 · Maxar 가격.
- Kalshi 판정 자료 전환(8/14)은 한 매체 보도이고 Kalshi 도움말과 어긋난다 — 계약 규칙 원문 대조가 필요하다.
- 봇 · 「상위 이용자」 수익 글은 대부분 개인 블로그이고 유료 봇 홍보가 섞여 있다. 성과 주장은 믿지 않았다.
- 경쟁 도구가 성적을 공개하지 않는다는 것은 「이번 검색에서 못 봤다」는 뜻이다.

## 9. 추가 질문 — 「TWC 에서 예보 라이선스를 받는 곳이 있나 · Kalshi 가 TWC 기반이면 TWC 예보가 계속 쓰이지 않나」(12/1)

- **TWC 는 예보 · 관측 자료를 기업에 판다.** 기업용 「Weather Data APIs」 — 예보 · 현재 관측 · 과거 자료를 묶은 Standard / Premium 연 단위 계약, 가격은 견적제, 고객사 약 2,000곳이라고 밝힘. 30일 무료 체험이 있다. 즉 우리도 계약하면 받을 수 있다. [TWC 패키지 · 가격](https://www.weathercompany.com/weather-data-apis/weather-data-apis-packages-pricing/) · [개발자 문서](https://developer.weather.com/docs/standard-weather-data-package)
- **판정에 쓰이는 것은 「예보」가 아니라 「관측」이다.** Kalshi 도움말: 하루 최고 · 최저 시장은 기상청 기후보고(CLI), 시간별 기온 시장은 「그 시각 그 지점 좌표의 TWC 값」으로 판정. 예보 앱(AccuWeather · iOS 날씨 · 구글 날씨)은 참고일 뿐 결과를 정하지 않는다고 적혀 있다. [Kalshi 도움말](https://help.kalshi.com/markets/popular-markets/weather-markets)
- 그래서 **TWC 예보가 다른 예보보다 구조적으로 유리하지는 않다.** 맞혀야 하는 것은 「TWC 가 찍을 관측값」이고, 어느 예보든 그 값을 잘 맞히면 된다. 다만 둘은 생각해 둘 만하다:
  1. **시간별 시장의 TWC 값은 「지점 좌표의 값」** 이다 — 공항 관측을 그대로 쓰는지, 주변 지점 · 모델 분석으로 다듬은 값인지에 따라 공개 METAR 와 어긋날 수 있다. 여기서 필요한 것은 TWC **예보**가 아니라 TWC **관측(현재 날씨) 자료**다 — 그 값으로 채점 · 보정해야 정확해진다.
  2. **대중은 TWC 예보를 보고 들어온다.** Kalshi 확률이 Weather Channel 앱에 실리므로 일반 이용자는 같은 화면의 TWC 예보에 기댄다 → 시장 가격에 TWC 예보가 이미 반영되기 쉽다. 그러면 「TWC 예보를 받아 그대로 보여 주는 것」은 값이 없고, **TWC 예보가 판정 값과 체계적으로 어긋나는 지점 · 조건**(편향)을 아는 쪽이 값이 있다 — 우리 「판정 자료 차이 통계」 · 지점 편향 보정이 바로 그 일이다.
- **제안**: 예보는 케이웨더 예보지수로 가고, TWC 는 (계약한다면) **판정 지점의 관측 · 과거 자료**만 받는다 — 채점을 「대체」에서 「판정 자료 그대로」로 바꾸는 용도. 30일 무료 체험으로 공개 METAR · 기후보고와 얼마나 어긋나는지부터 재 본다. 재배포 조건(화면에 TWC 값을 보여 줘도 되는지)은 계약서 확인 필요.

## 10. 케이웨더 날씨 API(api.kweather.co.kr)를 예보 입력으로 쓰면 — 12/1 문서 열람

운영자 「그럴 바에 이건 어때 — 이미 구축돼 있는 것 · 유무료」. 공개 문서 · 가이드 · 요금 · 라이선스 쪽을 읽고(12/1) 우리 엔진의 어댑터 계약(`lib/source/contract.js`)에 대 봤다. **결론: 예보 입력으로 맞는다. TWC 예보를 살 이유가 없다.** 다만 이 API 가 주지 않는 넷은 따로 채워야 한다.

**맞는 것**
- **모델 예보(위경도 한 점)** `kw-point-{gfs|g512|ifs}` — GFS(10일 · 5일까지 1시간, 그 뒤 3시간 · 하루 4회), KIM 전지구(10일 · 3시간 · 하루 4회), ECMWF IFS(약 15일 · 6일까지 3시간, 그 뒤 6시간 · 하루 2회). 변수에 기온 · 강수량 · 강수 확률 · 바람. 응답에 모델 계산 시각(`issuedAt`). [가이드](https://api.kweather.co.kr/guides/numerical-model-forecast-api) · [GFS 상품](https://api.kweather.co.kr/data/kw-point-gfs)
  - 판정 지점 좌표로 부르면 된다(도시 단위가 아니라 한 점) → 관측 정의마다 지점이 다른 우리 구조에 맞다.
  - 하루 4회 계산 = 이번에 넣은 「하루 네 번 발행」과 같은 박자. IFS 15일 = 「가스 15일 전망」 창을 덮는다(11~15일째는 IFS 하나뿐이라 범위를 넓게 잡아야 한다).
  - 모델 셋을 함께 쓰면 「모델끼리 벌어진 정도」가 불확실성의 재료가 된다.
- **AI 예보 8종**(FourCastNet v3 · Atlas · CorrDiff — 준비 중) → 열리면 모델이 더 늘어난다.
- **자사 API** — 라이선스 협상이 필요 없다. 화면 · 보고서에 출처 줄을 적어야 한다(가공해도): 「자료: NOAA GFS · 케이웨더 가공」 · 「Contains modified ECMWF data (CC BY 4.0) · 케이웨더 가공」 · 「자료: 기상청 · 케이웨더 가공」. [출처 · 라이선스](https://api.kweather.co.kr/licenses)
- AI 도구 연결(MCP) `https://apigw.kweather.co.kr/kw-mcp` — 별도 요금 없이 호출 수에서 차감. [MCP 가이드](https://api.kweather.co.kr/guides/weather-mcp)

**비용 어림**(문서의 정가 · 오픈 할인 전 — 붙여 주신 화면은 국내 실황이 50% 할인 중이라 모델 예보도 절반일 수 있다. 확인 필요) [요금](https://api.kweather.co.kr/pricing)
- 모델 예보는 상품(모델)마다 따로: Starter 하루 200회 ₩25,000 · Pro 하루 2,000회 ₩99,000 · Business 하루 10,000회 ₩290,000. 가입하면 상품마다 월 20회 무료(모양 확인용).
- 우리 호출 수: 한 번 부르면 그 모델의 전체 기간이 온다 → **지점 수 × 하루 계산 횟수**. 지금 정의는 약 45개 지점 → GFS 180 · KIM 180 · IFS 90회/일 → **셋 다 Starter 로 충분(정가 합 ₩75,000/월)**. 지점이 50개를 넘으면 GFS · KIM 을 Pro 로.
- 세계 날씨(5,479개 도시 · GFS 기반 · 48시간 시간별 + 10일 일별)는 도시 단위라 우리 용도에는 모델 예보가 낫다.

**이 API 가 주지 않는 것 — 따로 채운다**
| 빠진 것 | 왜 필요한가 | 채우는 길 |
|---|---|---|
| 앙상블 · 불확실성 값 | 구간 확률을 내려면 퍼짐이 있어야 한다 | 모델 셋의 벌어짐 + 리드타임별 바닥값으로 시작하고, 주간 보정이 실제 오차 크기를 배운다(`lib/source/kweather.js` 의 `blend` — 이번에 작성 · 시험) |
| 평년(기후값) | 기준선 · 평년 대비 | 공개 평년 자료 또는 관측 기록 10년 이상에서 계산(`lib/source/normals.js`) |
| 미국 등 판정 지점의 관측 | 채점 · 당일 관측 잠금 | 공개 기후보고(CLI) · METAR 를 직접 받는다(이 API 의 세계 실황은 도시 단위) |
| 지난 예보 보관분 | 과거로 돌려 보는 검증(70% 지표) | **지금부터 모델 계산마다 저장을 시작해야 한다** — 쌓인 기간만큼만 검증할 수 있다 |

**다음 한 걸음**: API 열쇠 하나(상품 셋: gfs · g512 · ifs)를 받으면 ① 실제 응답 모양으로 `seriesOf` 를 맞추고 ② 판정 지점 45곳을 하루 4회 받아 저장하기 시작하고 ③ 시뮬레이션 대신 이 예보로 발행을 돌려 본다. 열쇠는 환경변수 `KWEATHER_API_KEY` 로만 넣는다(저장소 · 대화에 적지 않는다).

## 11. AI 예보(FourCastNet v3 등)는 어떤가 — 12/1 운영자가 붙여 준 문서 기준

`kw-point-fcn3-gfs` 문서: NVIDIA Earth-2 FourCastNet v3 **앙상블 평균**, GFS 분석장으로 시작, 전지구 0.25°, **60일 예보 · 6시간 간격 · 하루 1회**. 응답 `data.{timeZone, tm[YYYYMMDDHH], tmp[], apcp[], ws[], wd[], wIcon[]}`. Starter(하루 200회) 정가 ₩69,000 → 출시 할인 ₩34,500(모든 API 월정액 50% · 2027.10.19까지 결제분). 문서에 「2026-10-22 현재 원본에 이 모델의 데이터가 없습니다」라고 적혀 있다 — 아직 자료가 안 나오는 것으로 보인다.

| 쓰임 | 맞나 | 이유 |
|---|---|---|
| 하루 최고 · 최저(예측시장 기온) | **안 맞음** | 6시간 간격이라 하루 중 가장 높은 · 낮은 때를 못 잡는다. 하루 1회라 낮 회차(하루 네 번)에도 못 쓴다 |
| 15일 가스 가중 도일 | 보조 | 도일은 하루 평균이면 되므로 6시간 값 넷의 평균으로 쓸 수 있다. 수치 모델 셋에 모델 하나를 더하는 효과 |
| **16~60일**(다음 달 도일 · 달 강수 · 산지) | **맞음 — 여기가 값진 곳** | 수치 모델은 10~15일까지뿐이다. 지금 「다음 달」 발행은 평년에 가깝게 내는데, 60일 예보가 있으면 그 구간에 실제 예보 재료가 생긴다 |

주의: ① 앙상블 **평균**만 온다 — 퍼짐(불확실성)은 여전히 없고, 평균이라 먼 날짜일수록 평년 쪽으로 눕는다(극값을 못 본다). ② 강수 확률이 없다(강수량만). ③ 값이 수치 모델의 약 2.8배. ④ 20일 이후의 실력은 일반적으로 낮다 — 쌓아서 채점해 보기 전에는 믿을 근거가 없다. ⑤ 모델 라이선스는 출처 쪽에 「확인 중」으로 적혀 있었다.

**정리**: 주 입력은 수치 모델 셋(GFS · KIM · IFS — 할인 적용 시 Starter 합 약 ₩37,500/월), AI 예보는 **자료가 실제로 나오기 시작하면 한 종(fcn3-gfs)을 16~60일 구간용으로** 더한다(지점 45곳 × 하루 1회 = 45회 → Starter). 연결 모듈에 응답 꼴과 하루 평균 계산을 넣어 두었다(`lib/source/kweather.js` `seriesOf` · `dailyMeans`).

## 12. 갈래를 더 넓힐 만한 것(12/2 · 운영자 「갈래 더 추가할 게 있는지 찾아봐」)

지금 갈래는 여덟(최고기온 · 최저기온 · 비(하루) · 강수량(달) · 적설(달) · 에너지 · 농산물 산지 · 동아시아). 예측시장 두 곳의 날씨 · 기후 묶음을 검색 요약으로 훑어 **아직 우리에게 없는 것**을 추렸다. 출처가 대부분 안내 · 모음 사이트라 상장 목록과 판정 규칙은 **원문 확인 전**이다(내부용 · 대외 인용 금지).

| 후보 갈래 | 판정 숫자(검색 요약 기준) | 우리 초점과의 거리 | 걸림돌 |
|---|---|---|---|
| 전지구 기온(달 · 해 편차, 「가장 더운 해」) | NOAA NCEI · NASA GISS · 코페르니쿠스 ERA5 월 · 연 편차(시장마다 다름) | 가깝다 — 숫자 하나를 맞히는 일, 달 후반에는 공개 일자료로 범위가 빨리 좁아진다 | 기관마다 값이 달라 정의를 기관별로 따로 세워야 함 |
| 열대저기압 시즌 건수(이름 붙은 폭풍 · 주요 허리케인 수) | 미국 허리케인센터 권고문 · 사후 최적 경로 | 중간 — 점 예보가 아니라 건수 확률(계절 통계 + 진행 중 집계) | 「경보 · 특보」로 읽히지 않게 건수만. 상륙 · 강도는 다루지 않는 편이 안전 |
| 토네이도 달 건수(미국) | 폭풍예측센터 잠정 보고 | 중간 — 건수 확률, 계절성 뚜렷 | 잠정 집계가 뒤에 바뀜(어느 시점 값으로 판정하는지 원문 확인) |
| 시간별 기온 | TWC 관측 | 아주 가깝다(거래가 잦음) | **TWC 자료 라이선스 전에는 금지** — 지금은 못 한다 |
| 북극 해빙 최소 면적 | NSIDC 위성 자료 | 멀다 — 1년에 한 번 | 표본이 적어 성적표를 못 쌓음 |
| 지진 · 화산 · 감염병 | — | 날씨가 아님 | 넣지 않는다 |

**권고 순서**: ① 전지구 기온(달 · 해) — 새 갈래 「기후 지표」로, 공개 자료만으로 채점까지 닫힌다 ② 열대저기압 시즌 건수 ③ 토네이도 달 건수. 시간별 기온은 라이선스 결정이 난 뒤. 원자재 쪽에서는 바람 · 일사(풍력 · 태양광 발전 날씨)가 남아 있지만 초점(예측시장 숫자 맞히기)에서는 뒤다.

지금 여덟 갈래 안에서 먼저 채울 것도 있다: 달 강수량 · 적설 도시가 기온 도시(28곳)보다 적고, 최저기온은 5곳뿐이다 — 새 갈래보다 **있는 갈래의 도시를 맞추는 편이 초점에 더 가깝다**.

출처(검색 요약): kalshi.com/category/climate · help.kalshi.com/markets/popular-markets/weather-markets · kalshi.com/research/insights/hedging-climate-risk · polymarket.com/weather · rotowire.com/prediction-markets/climate
