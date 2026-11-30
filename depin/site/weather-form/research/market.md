# 날씨 확률 정보 구독 서비스("a racing form for weather") — 시장·비즈니스 모델 리서치 노트

- 작성 기준일: 2026-11-30 · 용도: PRD 작성자용 근거 노트 (포지셔닝·가격·시장규모·비교 서비스)
- 서비스 전제: 정보 제공만 한다. 주문 집행, 베팅 링크, 제휴 수수료, 개인 맞춤 자문은 모두 없음.
- 표기 규칙
  - **(opened)**: 실제로 열어 본 페이지에서 확인한 수치·인용.
  - **(snippet only)**: 검색 요약만 본 것. 원문으로 확인되지 않음.
  - **(blocked)**: 403/429 등으로 접근이 막힌 것.
  - **(secondary)**: 열어 봤지만 1차 출처가 아닌 페이지(블로그·가이드·리셀러 등).
- 상품명·인용문·URL은 원문 그대로 두었다. 개인 연락처(이메일·전화)는 넣지 않았다.

---

## (A) 비교 서비스 표

### A-1. 트레이더·에너지·농업용 날씨 예보 구독

| 이름 | 세그먼트 | 구매자 | 판매하는 것 | 가격 | 전달 방식 | 면책·포지셔닝 문구 | URL |
|---|---|---|---|---|---|---|---|
| WeatherBELL (Premium / EnergyPro) | 개인·준전문가용 예보 + 기업 서비스 | Premium: 일반·열성 구독자 / EnergyPro: 천연가스 수요 이해관계자 / Agriculture: "commodity investors and traders" | Premium: "in-depth written and video weather content from our team of meteorologists as well as the industry's leading weather model maps". EnergyPro: 단기~계절 전망, 시각화, 의사결정 도구, 예보팀 접근 | **Premium $29.99/월 또는 $300/년**, 3일 무료체험 (opened). EnergyPro·Ag는 문의 후 견적 | 웹(모델 지도·영상), 상담 | 홈·Premium·Energy 페이지에 투자 면책 문구 없음. 쿠키 고지만 있음 (opened) | https://www.weatherbell.com/premium · https://www.weatherbell.com/commercial/energy |
| Atmospheric G2 (AG2) | 엔터프라이즈 날씨 인텔리전스 | 에너지 트레이더, 자산운용사, 원자재·날씨파생 업체, 보험·재보험. 고객 구성: 에너지·유틸리티 46%, 상업·날씨민감 43%, 금융·보험·리스크 9% | 고해상도 글로벌 예보, 디그리데이, "probabilistic analytics"·"probabilistic data stream", 풍력·태양광 발전량, 천연가스 사용량(Bcf), AI/ML 부하 예측. 상품명: AG2 Trader, AG2 Data, Snowflake, Probabilistic & FRisk Index, ForecastEdge 등 | 공개 가격 없음. 데모 예약 | 웹 GUI(트레이딩 플로어 모니터용 Trader 홈), API, Snowflake | 일반 면책 문구 없음. 대신 제3자 검증을 내세움: "2026 ForecastWatch Most Accurate Forecast Award" (opened) | https://www.atmosphericg2.com/ |
| WeatherDesk (Vaisala Xweather, 구 Maxar) | 엔터프라이즈(에너지·원자재 트레이딩) | "customers involved in commodity and energy trading, as well as energy demand planning" | "rapid access to reliable global weather forecasts and observations", AI 기반 예보, 이메일 리포트, ClimateDesk | 공개 가격 없음. 사업 규모 참고: **2023년 매출 USD 13M(반복 매출), 인수가 USD 70M**, 미국 인력 34명 이전, 2025-03-24 Xweather에 완전 통합 (opened) | 웹(weatherdesk.xweather.com), 이메일 리포트 | 공개 면책 문구 확인 안 됨 | https://www.xweather.com/blog/weatherdesk-now-part-of-xweather |
| DTN — Frontier Weather (에너지) / MyDTN (농업) | 엔터프라이즈 + 생산자 | Frontier: 에너지·유틸리티 트레이더 / MyDTN: 농업 생산자 | Frontier: "forecasts ranging from hourly to twelve months", 가중 디그리데이(하루 2회 갱신), GFS·ECMWF·캐나다 앙상블을 섞은 기본 예보, 기상학자 일일 리포트, 24x7 상담. MyDTN: 매시간 갱신 예보, 지역 곡물 시세, 알림 | 공개 가격 없음("for one cost", 체험 요청). MyDTN도 문의 | ProphetX SSO, API·웹서비스, PDF 샘플 리포트 | 면책 문구 없음. 일 예보 정확도 통계는 "available for access with an account" (로그인 뒤에만 공개). 농업 쪽 문구: "Independent and conflict-free insights" (opened) | https://www.dtn.com/weather/utilities-and-renewable-energy/frontier-weather/ · https://www.dtn.com/agriculture/producer/mydtn/ |
| Speedwell Climate | 데이터·정산·평가(날씨파생 인프라) | 날씨·기후 리스크 이전 시장의 헤저·트레이더, 재생에너지 사업자 | 9만여 지점 관측(200여 출처), 품질관리 데이터셋, GFS/ECMWF 다운스케일·앙상블, 인구가중·농업가중 지수, CME 온도 데이터셋, 장외(OTC)·거래소 상장 계약용 정산 데이터, weatherXchange | 가격표 없음(온라인 스토어 존재) | FTP, API, 웹 플랫폼 | 홈에 면책 문구 없음. "Speedwell Settlement"는 FCA 규제를 받는 Benchmark Administrator (opened) | https://www.speedwellclimate.com/ |
| Commodity Weather Group (CWG) | 엔터프라이즈(농업·에너지 전문) | "exclusive focus on the agriculture and energy markets" | "Gas-weighted degree days", "ISO-weighted degree day demand", 작물가중 데이터, 농업 피해 알림, 단·중·장기 전망, 영상 브리핑, 기상학자 직접 상담(채팅·전화·이메일), API | "Competitive & Flexible Pricing". 영업 문의, 무료 체험 있음 | 데이터 피드, 기사, 영상, 라이브챗, API, 맞춤 리포트 | 홈에 면책 문구 없음. ToS는 별도 페이지 (opened) | https://www.commoditywx.com/ |
| World Climate Service (Prescient Weather) | 엔터프라이즈(확률형 중기~계절) | "built solely for energy meteorologists on power, gas, and weather trading desks", 퀀트 | Medium-Range, Subseasonal, Seasonal, U.S. Trading Markets, UK Gas Demand 도구. "Calibrated Probabilistic Forecasts". API: Point-in-Time Forecast, Weather Regime, Trading Markets HDD/CDD | 공개 가격 없음. 무료 체험 | 웹 로그인, API("archived runs for research and backtests, and each new run as it lands") | 면책 문구 없음. "Verify the Skill"을 표방하지만 페이지에 점수는 없음 (opened) | https://www.worldclimateservice.com/ |
| NatGasWeather | 개인·소규모 데스크 | "natural gas traders and energy companies" | 15일 집중 일일 리포트 + 2~3개월 전망, 낮 패턴 업데이트, 실시간 HDD/CDD 모델 통계(30·10년 평년 대비, 12·24시간 추세; GFS·ECMWF·CFS), EIA 저장량 예측, ISO(ERCOT·SPP·MISO·CAISO·PJM) 풍력·태양광 | **$69/월**(리포트), **$99/월**(실시간 HDD/CDD), **$119/월**(둘 다), **$199/월**(Advanced). 6개월: $325 / $500 / $900. Energy Package $149. 메뉴에 1년 $790~$850, 그룹 $2,000 표기도 있음(가격 페이지 일부는 lorem ipsum 상태라 불일치) (opened) | 웹 회원 로그인 | "not trading advice"류 문구 없음. 다만 "If you are not satisfied at any time you can cancel without fee." (opened) | https://www.natgasweather.com/ · https://natgasweather.com/pricing/ |
| Weather Trader (Dr. Ryan Maue, weathertrader.com + Substack) | 개인~준전문가. **가장 가까운 비교 대상** | 무료: 일반인 / Pro: "weather watchers, forecasters, and market or energy users" | 약 2,400개 미국 지점 모델 블렌드(MOS Consensus), 10–90% 범위, 디그리데이, "odds and prediction-market comparisons", Venues·Screen·Lead Board, 데이터 아카이브·API. "every forecast is saved the moment it is issued and graded" | "Pages marked PRO are part of Weather Trader Pro, included with a Weather Trader Substack subscription". **Substack 가격은 확인 못 함** (opened, 가격은 미표시) | 웹, Substack 이메일, API | **"Positions on this site are paper. No money is traded, and nothing here is advice."** 시장 기록은 "not a verdict" (opened) | https://www.weathertrader.com/ · https://www.weathertrader.com/method · https://weather.substack.com/about |
| NOAA CPC (무료 기준선) | 공공 무료 | 누구나 | 6–10일·8–14일 기온·강수 확률 지도(매일 15–16시 ET), 90일 전망(월 1회, 매월 중순 08:30 ET), 초과확률 계산기, GIS, 디그리데이 데이터(일·주·월, NDFD 기반 7일 예측. 다만 "in development"·레거시 표기), 검증(Heidke·ranked probability skill) | 무료(미 정부 사이트. 페이지에 비용 표기는 없음) | 웹 지도·GIS·텍스트 토론 | — (opened) | https://www.cpc.ncep.noaa.gov/products/predictions/814day/ · https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/cdus/degree_days/ |
| ECMWF Open Data (무료 기준선) | 공공 무료(상업 이용 가능) | 누구나(개발자·벤더) | IFS 0.25°(2026-10-20부터 0.1° 추가), AIFS Single·AIFS ENS 0.25°, 앙상블 확률·평균·표준편차, 열대저기압 트랙. 하루 4회, 최대 360시간 | 무료, **CC-BY-4.0**(출처 표기 조건으로 상업 재배포 가능). 아카이브는 최근 12회분만 보관, 그 이상은 Service Agreement 필요 | 포털, AWS·Azure·GCP 미러 | 라이선스 조건 (opened) | https://www.ecmwf.int/en/forecasts/datasets/open-data |
| ICE Weather Newsletter | 거래소 무료 뉴스레터 | ICE 사용자 | 일일 날씨 뉴스레터 | 무료, ICE Chat으로 배포 (snippet only) | ICE Chat | — | https://www.theice.com/weather-newsletter-registration |

### A-2. 예측시장 날씨·일반 분석 도구 (서드파티)

| 이름 | 세그먼트 | 구매자 | 판매하는 것 | 가격 | 전달 방식 | 면책·제휴 여부 | URL |
|---|---|---|---|---|---|---|---|
| Wethr | 예측시장 날씨 실시간 분석 | "people who trade weather prediction markets" | 74개 추적 지점(Kalshi·Polymarket·Robinhood·IBKR), 대부분 미국 지점 1분 관측, GFS·HRRR·NAM·NBM·ECMWF-IFS·ICON 등 15개 이상 모델, 확률 밴드, **정산 로직 전환(NWS 기후보고 / Weather Underground / METAR)** | Free $0(광고, **3분 지연**) / Basic **$14.99/월** / Professional **$24.99/월**(API 60rpm, 5,000/일, 최대 5개 지점) / Developer **$99/월**(300rpm, 10만/일). 연간 결제 시 2개월 무료 (opened, PolyMart 디렉터리 기준) | 웹·PWA, REST·push API | 거래소 제휴 링크 없음. 디렉터리 측 문구: "Nothing here is financial advice: only put in money you can afford to lose." (opened, secondary) | https://polymart.app/wethr |
| Weather Edge (predictionmarketspicks.com) | 무료 확률 도구 + 제휴 미디어 | Kalshi 일 최고기온 트레이더 | NWS 격자 예보에 지점별 30일 편차·오차를 반영한 확률. 공식: P(high > K) = 1 − Φ((K + 0.5 − μ)/σ). 13개 도시. 원격 MCP 서버(무료, 읽기 전용) | 도구 무료("no signup and no paywall"). 별도 Pro $14.99/월 또는 $111 첫해 → $150/년 | 웹, JSON API, MCP | **자기 성적 공개**: 정산 257건 중 승률 35%, 액면 기준 손익 −$8.97, "did not beat the price after fees". 제휴 있음: Mercury 추천 링크, "PolymarketPartner" 표기, 프로모 코드 페이지, Affiliate Disclosure. 사용자 안내: "Most weather positions are lost on the rules, not the forecast" (opened) | https://predictionmarketspicks.com/tools/weather |
| Kalshi Weather Edge (.net) | 저가 엣지 스캐너 | Kalshi 개인 | NWS·GFS·ICON 앙상블과 실시간 가격 비교, 20개 도시, 이상치 스캐너 | Free / **Pro $9/월** (snippet only. 페이지 본문이 비어 있었음) | 웹 | 미확인 | https://kalshiweatheredge.net/ |
| Oddpool | 예측시장 데이터·대시보드(크로스 거래소) | 트레이더·빌더 | 750개 이상 이벤트 대시보드, 차익 스캐너, 고래 추적, Historical/Search/Arbitrage API, WebSocket | Free / **Pro $30/월** / **Premium $100/월** / Enterprise 맞춤. 단 **"Oddpool is no longer accepting new subscriptions."** (opened) | 웹, REST·WS API, S3 덤프(Enterprise) | **"Aggregated market probabilities. Informational only — not financial advice."** 거래소 제휴 링크 없음 (opened) | https://www.oddpool.com/pricing |
| OddsJam (Prediction Traders 티어) | 스포츠 +EV 도구가 예측시장으로 확장 | 스포츠·예측시장 트레이더 | Trends $19.99, Fantasy $59.99, Sharp Money $199.99, **Prediction Traders $449.99/월**, Platinum $499.99/월. 플랜마다 7일 무료체험 | 앱스토어 등재가 기준 (opened, SmartStake 2026-07-24 기사, secondary. oddsjam.com은 blocked) | 웹·iOS·Android | "None of them places bets for you" (비교 기사 문구) | https://www.smartstake.app/learn/oddsjam-vs-unabated |
| Polymarket Analytics / Polysights / Unusual Predictions(구 Hashdive) | 일반 예측시장 분석 | Polymarket 사용자 | 지갑·고래 추적, 분석 | Polymarket Analytics 무료 + $20/월. Polysights Premium $4,000/년(검증 안 됨). Hashdive는 2026-01 Unusual Whales에 합병 (모두 snippet only) | 웹 | 미확인 | (검색 요약) https://coingape.com/best-prediction-market-tools/ |
| Predict & Profit 3.0 | 셀프호스트 봇 번들 | 개인 | 날씨 봇·대시보드·Python 소스, 텔레그램 알림 | $99 1회 (snippet only) | 다운로드 | 미확인 | https://predictandprofit.io/ |
| polymarkets.co.il (가이드·제휴 사이트) | 제휴 미디어 | Polymarket 신규 사용자 | 날씨 카테고리 가이드("lowest-competition category") | 무료 | 웹 | 제휴 있음: "We may receive compensation when readers register, deposit, or trade at Polymarket through links on this site." / "not affiliated with Polymarket and does not constitute investment advice." (opened, secondary) | https://polymarkets.co.il/en/guide/weather-guide/ |
| The PM Pulse (Substack) | 무료 뉴스레터 | 예측시장 일반 | 일일 뉴스(Kalshi 기온시장 vs NBM 논문 소개 등) | 무료. 스폰서 배너 있음 | 이메일 | 제휴 표기 없음 (opened) | https://pmpulse.substack.com/p/the-pm-pulse-055 |
| Interactive Brokers "Fair Value Weather & Climate" 기사 | 브로커가 내는 무료 콘텐츠 | IBKR ForecastTrader 이용자 | 날씨·기후 계약 공정가치 일일 기사, Kalshi와 ForecastEx 가격 비교 | 무료 | 웹 | (blocked. 내용은 snippet only) | https://www.interactivebrokers.com/campus/traders-insight/ibkr-climate-energy/ |
| 오픈소스 봇 (GitHub) | DIY | 개발자 | 31개 멤버 GFS 앙상블과 켈리 사이징(KXHIGH), NBM·HRRR·GFS 블렌드 + 지점별 편향 보정(EdgeCast) | 무료 | 코드 | — (snippet only) | https://github.com/suislanchez/polymarket-kalshi-weather-bot · https://github.com/SBasineni1/EdgeCast |

### A-3. 경마 정보지·팁스터·스포츠 분석 (베팅 창구 옆의 정보 발행자 모델)

| 이름 | 세그먼트 | 구매자 | 판매하는 것 | 가격 | 전달 방식 | 책임도박 고지·정보/베팅 분리 | URL |
|---|---|---|---|---|---|---|---|
| Daily Racing Form (DRF) | 경마 PP(과거 성적) 데이터·픽 | 미국 경마 핸디캐퍼 | Classic·Formulator PP, Beyer Speed Figures, TimeformUS Pace, 리플레이, Clocker Reports, Wizard/DRF Picks, DRF Newbie | Formulator: **1카드 $5.50**, 일 무제한 $15, **월 무제한 $180**, 분기 무제한 $539.95, **연 무제한 $1,650**. 카드 팩 $19.95~$888.83 (페이지 표기가 일부 불일치) (opened) | 웹·태블릿, 디지털 신문 | 홈·상품 페이지에 책임도박 문구 없음. 홈에 "DRF Recommends" 제3자 ADW **"Iron Bets $300 Deposit Bonus"** 링크가 있음. 즉 데이터는 팔고, 베팅은 제휴로 연결 (opened) | https://shop.drf.com/drf-formulator-pps · https://www.drf.com/ |
| Timeform | 레이팅·플래그·팁 | 영국·아일랜드 펀터 | "racing's best ratings, unique flags and symbols, plus expert tips and the best bookmaker offers", B2B·API | Race Pass **£30/월**(그 밖에 £10/£15/£20/£50 옵션) (snippet only. race-passes 페이지는 blocked) | 웹·앱 | **"Timeform are a wholly-owned subsidiary of Flutter Entertainment plc."** 페이지 안에 Sky Bet·Paddy Power·Betfair 추적 링크. 18세 이상, National Gambling Helpline, BeGambleAware·GamCare (opened) | https://www.timeform.com/ |
| Racing Post (Racing Post+ / Members' Club) | 신문·팁·레이팅 | 영국 경마 독자 | 디지털 신문, Pro Card, 리플레이, Horse Tracker, 매일 18시 프리미엄 팁, 뉴스레터 | "Ultimate Monthly", 첫 3개월 50% 할인(2021 기사, INTRO50) (opened). 정가 £32.47/월 (snippet only, 날짜 불명) | 웹·앱·이메일 | "Bookmaker Offers" 섹션에 Bet365·Betfair·Coral·Ladbrokes·Paddy Power·SkyBet·Tote·William Hill 링크. GamStop·GamCare·IBAS 링크 (opened) | https://www.racingpost.com/news/why-should-you-subscribe-to-the-racing-post-arVjF4M4rRVT |
| Equibase | 미국 서러브레드 공식 데이터 | 핸디캐퍼 | Premium PPs, TrackMaster, 차트 | 10카드 $22.95, 월 무제한 $99.95, 연 무제한 $999 (snippet only) | 웹·앱 | (blocked) | https://www.equibase.com/ |
| Action Network | 스포츠 베팅 미디어 + 유료 데이터 | 스포츠 베터 | PRO: 베팅·머니 비율, PRO Report, Projections, Systems. EDGE | PRO $19.99~$29.99/월, 3개월 $59.99, 연 **$119.99**. EDGE $29.99/월, 연 $99.99 (opened, App Pricing Lab 2026-04-24 스냅샷) | 앱·웹 | actionnetwork.com은 blocked. Kalshi refer-a-friend 프로모 기사 운영 (snippet only) | https://apppricinglab.com/iap/apple/1083677479 |
| Unabated | 샤프 베터용 도구 | 고급 스포츠 베터 | Props+(프롭 오즈 스크린·시뮬레이터), Premium(Unabated Line·인게임), Concierge(Edge Rusher 등) | Props+ **$99/월**, Premium **$199/월**, Concierge **$799/월**, NBA add-on $99. 월 결제는 14일 환불 보장 (opened, SmartStake 2026-07-24, secondary) | 웹 | 셀프 디스크립션: "Smarter Bets. Bigger Profits." 베팅을 대신 넣지 않음 | https://www.smartstake.app/learn/oddsjam-vs-unabated |
| OddsJam | +EV·차익 도구 | 스포츠·예측시장 | 위 A-2 참조 | $19.99~$499.99/월 | 웹·앱 | (oddsjam.com blocked) | 위와 같음 |
| Pickswise | 무료 픽 + 제휴 | 일반 스포츠 베터 | "Expert Sports Picks & Predictions" | 무료 | 웹 | **"When you click our links to visit an operator and sign up, we may receive a commission at no extra cost to you."** / "GAMBLING PROBLEM? CALL 1-800-GAMBLER" / "21+ only. Please gamble responsibly." / "Bets placed are the responsibility of the bettor." "Bet Now"은 `/offer-redirect/` 경유 (opened) | https://www.pickswise.com/ |

### A-4. 규제·약관 참고 (정보 제공 전용 포지셔닝에 직접 관련)

- **CFTC 17 CFR 4.14(a)(9)** (opened, Cornell LII): CTA 등록 면제 조건.
  - 원문: "It does not engage in any of the following activities: (i) Directing client accounts; or (ii) Providing commodity trading advice based on, or tailored to, the commodity interest or cash market positions or other circumstances or characteristics of particular clients".
  - 의미: 비개인화(impersonal) 정보만 내면 이 조건에 맞는다. https://www.law.cornell.edu/cfr/text/17/4.14
- **Taucher v. Born** (D.D.C. 1999) (snippet only. Justia·IJ 페이지는 blocked)
  - 판시: 개인 맞춤 접촉, 개별 추천, 주문 집행이 없는 출판업자에게 CTA 등록을 요구하는 것은 수정헌법 1조 위반.
  - 이후 CFTC가 뉴스레터·웹 운영자 면제를 마련했다고 전해짐.
- **Kalshi Developer Agreement v1.1** (opened, 날짜 미표기)
  - 원문: "Use of Kalshi APIs is expressly limited to facilitating a members own trading on the Exchange; all other usages are disallowed".
  - 원문: "You may not share such data or content with third parties in any manner without prior written authorization from Kalshi."
  - 결론: 시장가격을 자사 확률 옆에 다시 게시하려면 별도 데이터 라이선스가 필요할 가능성이 높다. 현행 "Kalshi Data Terms of Service"는 확인하지 못함.
  - https://kalshi-public-docs.s3.amazonaws.com/Kalshi-Developer-Agreement.pdf
- **Polymarket Referral Program** (opened, 2026-05-28 시행). 우리가 포기하는 수익 모델의 기준점.
  - 조건: 누적 거래 $10,000 이상인 사용자.
  - 보상: 직접 추천 순수수료의 10%, 간접 추천 5%. 30일 또는 Platinum 도달 시 종료.
  - "Third-party integrations using omnibus wallets are not eligible."
  - https://docs.polymarket.com/programs/referral-program
- **Kalshi refer-a-friend**: 양측 $25, 상한 $1,000~$2,000 (snippet only, 제휴 미디어 출처).

---

## (B) 예측시장 날씨 계약 표

| 거래소 | 계약 유형 | 대상(도시·지점) | 정산 출처·규칙 | 거래량·비중 | 출처 |
|---|---|---|---|---|---|
| **Kalshi** | 일 최고기온(바이너리, 구간·이상·이하 "brackets") — 예: KXHIGHNY | NYC = **Central Park(KNYC)**. 이 밖에 시카고·마이애미·오스틴·LA·SF·휴스턴·덴버·애틀랜타·미니애폴리스 등 (secondary) | NHIGH 약관 기준 아래와 같다 (opened).<br>• "maximum temperature … published in the National Weather Service's ('NWS') Daily Climate Report for Central Park"<br>• "Revisions made to the Underlying made after Expiration will not be taken into account"<br>• 행사가: −30~130°F, 1°F 간격<br>• 만기: 데이터 공개 뒤 첫 07:00 또는 08:00 ET<br>• 포지션 책임 한도 $25,000<br>• 틱 $0.01 | 상위 개별 시장(2021–2025): NYC 48–49°F(2024-11-13) $517,209, 시카고 <38°F(2025-11-09) $517,350 등. 상위 8개 중 4개가 NYC (secondary, Lychee 대시보드) | https://kalshi-public-docs.s3.amazonaws.com/contract_terms/NHIGH.pdf |
| Kalshi | (같은 계약의 현행 운영 규칙) | — | 도움말 센터 기준 (opened):<br>• 일 계약은 "settle based on the final climate report issued by the National Weather Service (NWS)"<br>• 판정을 미룰 수 있는 경우: 최고기온이 METAR 6·24시간 최고와 맞지 않을 때, 또는 최종값이 예비값보다 낮을 때<br>• DST 중에는 지방표준시 기준이므로 01:00~익일 00:59<br>**주의 (secondary)**: 2026-08-14부터 일 기온 계약이 The Weather Company(TWC) 데이터로 바뀌었다는 보도가 있음 | — | https://help.kalshi.com/markets/popular-markets/weather-markets · https://nextpredict.io/prediction-markets/weather/kalshi-weather-markets/ |
| Kalshi | NYC 일수 카운트 스칼라 계약(신규, 2026-11-13 CFTC 자기인증) | KNYC. "temperatures recorded at any other station … do not count" | **Source Agency 우선순위: ① The Weather Company(weather.com/kalshi 일 기후값), ② NWS(Daily Climate Report CLI)**. 월 단위 반복 상장, payout curve(Directional / Proximity) (opened) | — | https://www.cftc.gov/filings/ptc/ptc11132652329.pdf |
| Kalshi | 시간별 기온(방향성 바이너리) | 시장 규칙에 지점 좌표 명시(예: KORD) | "settle on readings from The Weather Company", "The Weather Company's reported value is official and final", 마감 후 약 25–35분에 정산 (opened) | — | 위 도움말 링크 |
| Kalshi | 일·월 강수, 월 강설, 스키장 적설, 허리케인(시즌 개수·개별 폭풍 강도), 기록 월("Will Jan 2025 be the hottest Jan ever?") | 강수 30여 개 도시 등 | 월 강수: NWS 기후보고. 월 강설: NWS NOWData(trace는 0). 개별 허리케인: TWC 다음 NHC (모두 secondary). 시즌 허리케인 개수는 NHC 아카이브 (snippet only, CFTC 필링) | KXHMONTH-25JAN $882,092 (secondary) | nextpredict 링크 · https://lycheedata.com/misterrpink/dashboards/kalshi-historical-weather-data |
| Kalshi — 카테고리 합계 | — | — | 2026-08-27 TWC 파트너십 (opened):<br>• TWC가 정산 관측 데이터를 공급<br>• Kalshi 확률을 The Weather Channel 앱·weather.com에 노출<br>• TWC는 자체 QC 적용(인근 지점·모델 분석과 비교해 비물리적 값 제거, 40만여 개인 기상관측소 포함) | **"grown 500% year over year … pacing toward $1.1 billion in annualized volume"** (Kalshi, opened). 2026년 7월까지 $564M, 3월에 2025년 연간치를 넘김 (WSJ 인용, snippet only). **30일(2026-10-30~11-28) Weather $104M = 전체의 <0.1%**. 스포츠 16.2%, 멀티레그 콤보가 지급액의 33% (DeFi Rate, opened) | https://news.kalshi.com/p/kalshi-weather-company-partnership · https://www.insurancejournal.com/news/international/2026/08/28/883211.htm · https://defirate.com/prediction-markets/volume/kalshi/ |
| **Polymarket** | 일 최고기온(도시별 다중 구간, 예: NYC 2°F 구간 11개) + 도쿄 최저기온 | 2026-11-30 스냅샷 기준 파리·마드리드·**서울(인천)**·애틀랜타·웰링턴·런던·암스테르담·시애틀·시카고·NYC·상파울루·홍콩·부에노스아이레스·LA·타이베이·마이애미·도쿄 | NYC 해결 출처: **Wunderground KLGA(LaGuardia)** 일 이력 (opened). Kalshi(Central Park)와 **지점이 다르다**. 수정 반영 규칙은 시장마다 다름(익일 첫 데이터 공개 전까지의 수정만 반영 등, snippet only) | 시장별(같은 스냅샷): **서울(인천) 12-01 $97.0K**(최대), 파리 $49.6K, 홍콩 $41.0K, NYC $23.2K. NYC 2026-07-15 시장 누적 $163,040. 날씨 페이지 FAQ: "500 active markets for Weather" (opened) | https://polymarket.com/predictions/weather · https://polymarket.com/event/highest-temperature-in-nyc-on-july-15-2026 |
| Polymarket | 파리 일 최고기온 — 조작 사건 | 원래 **Météo-France CDG(LFPG)** 자동관측소 → **2026-04-19부터 Paris-Le Bourget**로 변경 | 4/6·4/15 저녁에 4°C·5°C 급등(4/15에 12분 만에 16.9→21.9°C). Météo-France가 자동처리시스템 침해로 고소, 수사 중. 두 계약에 약 $1.4M이 몰려 평소의 2배 이상. 한 계정이 약 $21K 이익 (opened) | — | https://www.insurancejournal.com/news/international/2026/04/23/867026.htm |
| Polymarket | 월 전지구 기온 상승(°C 구간), 연간 최고기온 기록, 허리케인, ENSO, 계절 적설·강수 | 전지구 | 가이드 기준 NOAA NCEI·NASA GISS·Berkeley Earth·ERA5·NHC/HURDAT2·CPC (secondary). 개별 페이지에는 규칙 본문이 표시되지 않았음 | 2026년 2월 기온 시장 $220,989 (opened). 허리케인 호가 깊이 $5K–$50K, 기록 시장 $5K–$40K (secondary) | https://polymarket.com/event/february-2026-temperature-increase-c · polymarkets.co.il 가이드 |
| Polymarket — 카테고리 합계 | — | — | — | **30일 Weather $61M = 1.1%**, 직전 30일 대비 −24.0%. 스포츠 65.0% (DeFi Rate, opened) | https://defirate.com/prediction-markets/volume/polymarket/ |
| **ForecastEx** (IBKR ForecastTrader) | 현재 markets 페이지: "Global Temperature (GT)" | — | 페이지에 정산 출처 표기 없음 (opened) | 수치 없음 | https://forecastex.com/markets |
| ForecastEx | **신규 자기인증(2026-11)**: Daily Temp(11-17), Daily Temperature Extreme(11-11), Hourly Temperature Value(11-13) | Daily Temp: NY·LA·시카고·댈러스·휴스턴·마이애미 등 **미국 67개 도시** | **관측소가 아니라 격자로 정산한다** (opened):<br>• 원문: "Each place settles at one grid point of NOAA's 2.5 km analysis grid"<br>• NOAA NWS **RTMA** 시간별 분석의 일 최고·최저를 씀<br>• "No station observation, forecast, or other analysis … shall be used"<br>• Source Agency: Daily Temp는 NOAA, 나머지 두 계약은 Mecone(mecone.trade/benchmarks에 공개)<br>• 바이너리 $1/$0, 임계값 일치 시 "Yes" | — | https://www.cftc.gov/filings/ptc/ptc11172654796.pdf · https://www.cftc.gov/filings/ptc/ptc11112651129.pdf · https://www.cftc.gov/filings/ptc/ptc11132652806.pdf |
| ForecastEx (과거) | 미국 10개 도시 일 최고기온, 허리케인 개수 | — | Weather Underground Daily Observations 기반 약관, 수수료는 YES/NO 한 쌍당 1센트 (snippet only, IBKR는 blocked) | — | (IBKR campus, blocked) |
| 기타 유통 | Coinbase Predictions(날씨), Robinhood, IBKR가 날씨 시장을 중개·노출 | — | — | (snippet only) | https://www.coinbase.com/predictions/weather/Daily%20temperature |

**거래소별 정산 정의 차이 (Weather Trader 방법론, opened)**
- 거래소별 정산 기준:
  - Kalshi: 공식 기후값.
  - Polymarket: 공항 시간별 보고의 최고·최저값.
  - ForecastEx: 시간별 보고를 행사가와 비교. 이후 RTMA 격자로 이동.
- 공식 최고값은 시간별 보고 최고값보다 평균 약 0.75°F 높고, 공식 최저값은 약 0.55°F 낮다.
- 따라서 같은 "NYC 최고기온"이라도 계약마다 확률이 달라진다.

---

## (C) 시장 규모 표

| 지표 | 값 | 연도 | 출처(URL) |
|---|---|---|---|
| 날씨파생 미결제 명목가치(OTC 포함) | "as much as **$25 billion**", 상장(거래소) 비중은 "as little as 10%" | 2024-05 기사 | Bloomberg 기사 재게재(Insurance Journal), opened — https://www.insurancejournal.com/news/international/2024/05/08/773370.htm |
| CME 날씨파생 거래량 증가 | 상장 상품 평균 거래량 **+260%**(2023, 2022 대비), 미결제약정 **+48% YoY**(2024-05 기준) | 2023–2024 | 위와 같음 + Artemis 2024-09-27, opened — https://www.artemis.bm/news/weather-and-climate-derivatives-market-forecast-to-keep-growing-cme/ |
| 기후 리스크 이전(CRT) 파생시장 | "well over $25 billion" (Speedwell 창업자 추정, 날씨 외 포함) | 2024 | Artemis, opened (위 URL) |
| CME 날씨 상품 범위 | 미국 13개 도시 + 유럽 4개(Essen·London·Amsterdam·Paris). 미국 계약 단위 $20 × HDD/CDD 지수 | 현행 | (snippet only, CME 교육 페이지. cmegroup.com은 blocked) |
| CME 날씨 2025 거래량·OI 절대치 | **확인 못 함** | 2025 | cmegroup.com blocked. FIA는 상품별 날씨 분리치 없음 (snippet only) |
| 날씨 연동 선물(참고) | Henry Hub 천연가스 OI 신기록 1,807,497계약(2026-09-01). 2025년 Henry Hub 선물·옵션 ADV 904,000 | 2025–2026 | (snippet only, CME 보도자료. blocked) |
| CME 전체 ADV | 2025년 28.1M 계약(+6%) | 2025 | (snippet only) |
| 날씨예보 서비스 시장 | **USD 2.50B(2025) → 4.70B(2034), CAGR 6.9%**. 북미 28.9% | 2025 | IMARC, opened — https://www.imarcgroup.com/weather-forecasting-services-market |
| 날씨예보 서비스 시장(다른 추정) | Fortune Business Insights USD 2.77B(2025). Grand View USD 2,911.6M(2025) → 4,997.7M(2033) | 2025 | (snippet only, 유료 보고서. 리셀러 페이지 403) |
| 트레이더용 날씨 B2B 단일 사업 규모(벤치마크) | WeatherDesk 2023 매출 USD 13M, 인수가 USD 70M(약 5.4배. 배수는 계산값) | 2023–2025 | Vaisala Xweather, opened — https://www.xweather.com/blog/weatherdesk-now-part-of-xweather |
| 예측시장 2025 거래량(양강 합산) | Kalshi + Polymarket "**more than $44 billion**", 11월 합산 $10B 이상 | 2025 | The Block 2025-12-31, opened — https://www.theblock.co/post/383733/prediction-markets-kalshi-polymarket-duopoly-2025 |
| Kalshi 2025 거래량 | **$23.8B (+1,108% YoY)**, 12월 $6.38B | 2025 | KalshiData 인용(KuCoin 재게재), opened·secondary — https://www.kucoin.com/news/flash/kalshi-2025-trading-volume-hits-23-8-billion-surges-1108-year-on-year |
| Kalshi 2026 YTD | 액면 기준 **$461.2B**(11-30까지). 실제 지급액 기준 11월 $26.9B. 2026-11 월간 액면 $123.1B | 2026 | DeFi Rate, opened — https://defirate.com/prediction-markets/volume/kalshi/ ("volume" = 계약 액면 $1, "dollars paid" = 실제 지출액. 기준이 달라 다른 출처와 단순 비교하면 안 됨) |
| Polymarket 2026 YTD | 액면 **$82.1B**(지급액 $37.9B) | 2026 | DeFi Rate, opened — https://defirate.com/prediction-markets/volume/polymarket/ |
| Kalshi 날씨 카테고리 | 연환산 **$1.1B** 페이스, **+500% YoY** | 2026-08 | Kalshi 뉴스룸, opened — https://news.kalshi.com/p/kalshi-weather-company-partnership |
| Kalshi 날씨(YTD) | $564M(2026년 7월까지) | 2026 | WSJ 인용 2차 보도 (snippet only) |
| Kalshi 날씨 30일 | **$104M**(<0.1%, 2026-10-30~11-28). 연환산 약 $1.25B(계산값) | 2026 | DeFi Rate, opened |
| Polymarket 날씨 30일 | **$61M**(1.1%), 전월 대비 −24% | 2026 | DeFi Rate, opened |
| Polymarket 날씨 시장 수 | "500 active markets for Weather" | 2026-11-30 | Polymarket 날씨 페이지, opened |
| 단일 날씨 시장 규모 | NYC 일 최고기온 $23K~$163K. 파리 조작 의심 2개 계약 합계 약 $1.4M | 2026 | Polymarket·Insurance Journal, opened |
| 배포 채널 규모 | The Weather Channel 앱 사용자 "more than 330 million people worldwide"(Kalshi 확률 노출 예정) | 2026-09 | gambling.com, opened·secondary — https://www.gambling.com/news/weather-betting-grows-fast-on-kalshi-and-polymarket |

---

## (D) PRD를 위한 교훈 (12개)

1. **정산 정의가 곧 상품이다.** "도시"가 아니라 "계약 정의" 단위로 확률을 내야 한다.
   - 지점과 출처가 거래소마다 다르다. NYC 기준으로 Kalshi = Central Park(KNYC, NWS CLI → TWC 우선), Polymarket = LaGuardia(KLGA, Wunderground), ForecastEx = RTMA 2.5 km 격자.
   - 공식 최고값과 시간별 최고값도 약 0.75°F 차이가 난다 (Weather Trader).
   - 무료 도구조차 "Most weather positions are lost on the rules, not the forecast"라고 쓴다.
   - PRD 요구사항 제안: (a) 계약별 정산 메타데이터 레지스트리(지점·출처·DST·수정 반영 규칙), (b) 하루 2회 이상 규칙 변경 감시. Weather Trader가 "Rules are re-checked against settled contracts twice a day"를 실제로 운영한다.
2. **익일 최고기온 시장은 이미 효율적이다. "엣지"를 팔지 말고 "폼(form)"을 팔아야 한다.**
   - Crosier(arXiv 2609.23969, 2026-09): Kalshi 시장 내재 예보가 NBM보다 RMSE 기준 약 10% 우수(7개 도시 중 6곳). 최적 블렌드와 비교하면 3–4%(PM Pulse 요약).
   - 무료 도구 Weather Edge는 자기 신호가 "did not beat the price after fees"라고 공개했다.
   - 따라서 차별점은 다음에서 나와야 한다: ① 보정된 전체 분포(구간별 확률), ② 시장이 얇은 기간(주·월 디그리데이 분포, 월 강수·강설, 계절), ③ 크로스 거래소 계약 매핑, ④ 해설과 교육. 경마 정보지의 과거 성적표와 같은 역할이다.
3. **가격대(관찰된 밴드)**
   - 개인 리테일: **$9–$30/월**. Kalshi Weather Edge $9(snippet), Wethr $14.99/$24.99, Polymarket Analytics $20(snippet), Action PRO $19.99–$29.99, WeatherBELL Premium $29.99($300/년).
   - 준전문가·소규모 데스크: **$69–$199/월**. NatGasWeather $69–$199, Oddpool $30–$100, Unabated $99–$199, OddsJam Sharp Money $199.99.
   - 프로·API: **$99–$800/월**. Wethr Developer $99, OddsJam Prediction Traders $449.99, Unabated Concierge $799.
   - 엔터프라이즈: **견적제**. AG2, CWG, WCS, WeatherDesk, DTN, Speedwell. 참고로 WeatherDesk 단일 사업 매출이 연 $13M.
   - 제안 구조: Free(지연·도시 제한) / Individual $19–29 / Pro $99–199(API·히스토리·알림) / Team·Enterprise 견적.
   - 연간 할인은 두 곳 모두 약 17%다: Wethr는 "2개월 무료", WeatherBELL은 $300 vs 월 결제 12개월 $359.88.
4. **프리미엄을 정당화하는 기능**
   - 지연 해제: Wethr 무료는 3분 지연.
   - API 한도: rpm·일 쿼터, 지점 수(Wethr·Oddpool).
   - 백테스트용 과거 "as-issued" 아카이브: WCS "archived runs for research and backtests", ECMWF 무료본은 최근 12회분만 보관.
   - 지점·도시 수 확대, 알림.
   - 기상학자 해설·상담: CWG, DTN Frontier 24x7.
   - 다중 사용자 라이선스: NatGasWeather 그룹 $2,000.
   - 정산 로직 시뮬레이션: Wethr의 NWS/WU/METAR 전환.
5. **검증 공개는 마케팅이자 해자다.**
   - 관찰된 스펙트럼, 약한 것부터:
     - "Verify the Skill" 문구만 있고 수치 없음(WCS)
     - 계정 뒤에만 공개(DTN Frontier)
     - 제3자 시상(AG2, ForecastWatch 2026)
     - 공공 검증 페이지(CPC, Heidke·RPSS)
     - 발행 즉시 아카이브 + 무후견(no-hindsight) 채점 + 백필 행 구분 표기(Weather Trader)
     - 손실 성적까지 공개(Weather Edge, 승률 35%, −$8.97)
   - 제안: 지점별 Brier·CRPS·신뢰도 다이어그램을 "발행 시점 그대로" 공개하고, NBM과 시장 내재확률을 기준선으로 함께 표시한다.
   - Weather Trader처럼 "시장 기록은 not a verdict" 같은 표본 한계 문구도 넣는다.
6. **정보 전용 포지셔닝의 법적 근거와 문구**
   - CFTC 4.14(a)(9): 계좌를 지시하지 않고 개인 맞춤 조언을 하지 않으면 CTA 등록 면제 조건에 맞는다. Taucher v. Born(snippet)도 비개인 출판물을 보호한다.
   - 참고 문구:
     - "Informational only — not financial advice." (Oddpool)
     - "Positions on this site are paper. No money is traded, and nothing here is advice." (Weather Trader)
   - 기관용 벤더(AG2·CWG·WeatherBELL)는 홈에 면책 문구를 두지 않고 약관에 둔다. 리테일용은 화면 하단 고정 문구와 ToS를 함께 두는 것을 권장한다.
   - 개인 포지션을 입력받는 기능(포트폴리오 맞춤 추천)은 4.14(a)(9)(ii) 조건을 깨므로 PRD에서 배제한다.
7. **데이터 라이선스 리스크(중대)**
   - Kalshi Developer Agreement v1.1은 API 데이터를 "facilitating a members own trading" 외 용도로 쓰는 것과 제3자에게 공유하는 것을 금지한다(서면 승인 없이는 불가).
   - "우리 확률 vs 시장가" 화면을 만들려면 거래소 데이터 라이선스부터 확인해야 한다(현행 Data ToS는 미확인).
   - 대안: 자사 확률만 게시하고 사용자가 직접 비교하게 하거나, 라이선스를 체결한다.
   - 기상 데이터: NOAA는 공공 데이터. ECMWF는 CC-BY-4.0(출처 표기 의무). TWC·Wunderground 관측은 상용이므로 정산 출처와 같은 데이터를 쓰려면 별도 계약이 필요할 수 있다.
8. **"제휴 없음"은 신뢰 차별점이지만 수익원 하나를 포기하는 것이다.**
   - 경마·스포츠 정보 미디어는 대부분 베팅 창구 제휴로 돈을 번다.
     - Timeform: Flutter 자회사, Sky Bet·Betfair 추적 링크
     - Racing Post: Bookmaker Offers
     - Pickswise: "we may receive a commission"
     - DRF: Iron Bets $300 보너스
     - 예측시장 쪽도 Polymarket 추천 10%/5%, Kalshi refer-a-friend가 있다.
   - 우리는 DRF의 PP 판매처럼 데이터 상품만 남기고 베팅 창구 링크를 없앤 형태가 된다. "베팅 창구 없는 경마 정보지"를 신뢰 신호로 전면에 내세우고, 이해상충이 없다는 점을 명시한다(DTN의 "Independent and conflict-free insights" 참고).
   - 부수 효과: 도박 제휴사 등록·광고 규제 부담이 줄어든다(세부 주별 규정은 미검증).
9. **정산 무결성·조작 리스크를 상품 기능으로 만든다.**
   - 파리 CDG 센서 조작 의심(2026-04) 이후 Polymarket은 지점을 Le Bourget로 바꿨다.
   - Kalshi는 TWC의 QC 데이터로 옮겼고, ForecastEx는 아예 관측소가 아닌 RTMA 격자 정산으로 갔다.
   - 제안: "정산 리스크 노트"(지점 이상치, 인근 지점과의 괴리, 규칙 변경 알림)를 Pro 기능으로 제공한다. 정산 지점 관측값이 인근 지점들과 갑자기 벌어지면 경보를 띄우는 식이다.
10. **무료 확률이 대중 채널로 쏟아진다. 단일 숫자로는 못 이긴다.**
    - Kalshi 확률이 Weather Channel 앱·weather.com(3억 3천만 명 이상)에 노출되고, IBKR는 무료 공정가치 기사를 낸다.
    - NWS·CPC·ECMWF 확률 상품도 무료다.
    - 유료 가치는 다음에 둔다: 분포 전체, 디그리데이 누적(주·월·계절) 분포, 지점 편향 보정, 거래소 간 정의 차이 해설, 검증 이력.
11. **예측시장만으로는 구독 기반이 얇다. 에너지·농업 수요와 묶어야 한다.**
    - 날씨는 Kalshi 30일 거래량의 0.1% 미만, Polymarket의 1.1%다. 개별 시장은 $10K–$160K 규모이고, Polymarket 날씨는 한 달 새 24% 감소했다(계절성).
    - 반면 NatGas·HDD/CDD 트레이더는 월 $69–$199를 이미 내고 있다(NatGasWeather).
    - 제안: 같은 확률 엔진으로 ① 예측시장 일·월 계약 확률, ② CME HDD/CDD 도시 디그리데이 분포(월·계절 스트립), ③ 가스·전력 가중 디그리데이를 함께 제공한다. "레이싱 폼" 하나를 두 시장에 판다.
12. **커버리지 우선순위는 거래량이 실제로 몰리는 곳을 따른다. 한국 사업자에게는 아시아 도시에 기회가 있다.**
    - Kalshi는 NYC·시카고가 상위를 독점한다.
    - Polymarket은 글로벌 도시를 다루며, 2026-11-30 스냅샷에서 **서울(인천) 최고기온 시장이 $97.0K로 최대**였다. 홍콩·타이베이·도쿄도 상장돼 있다.
    - 케이웨더가 아시아 지점(인천 RKSI 등)의 편향 보정과 관측 해석에서 우위를 가질 수 있다. 다만 Polymarket 해결 출처(Wunderground 지점)를 시장별로 확인해야 한다.
    - 사내 프롬프트 규칙("케이웨더" 외 외부 출처 언급 금지)은 wellbian AI 챗봇 시스템 프롬프트에만 적용된다. 이 서비스의 공개 검증 페이지는 정산 출처(NWS·TWC·Wunderground)를 반드시 명시해야 하므로, 별도 제품 정책으로 분리해 검토해야 한다.

---

## (E) 차단·미확인 목록

### 차단(blocked) — 재시도·우회하지 않음
- **cmegroup.com**: curl 403("IP address is blocked due to suspected web scraping"), WebFetch 503. CME 날씨 거래량·OI, 상품 목록, 보도자료를 1차 출처로 확인하지 못했다.
- **benzinga.com** 403: Kalshi·TWC 기사.
- **actionnetwork.com** 403: 날씨 시장 붐 기사, Action PRO 가격 페이지.
- **interactivebrokers.com/campus** 403: ForecastEx 일 최고기온 기사, Fair Value Weather & Climate, NYC/MIA/CHI 급증 기사.
- **oddsjam.com/subscribe** 403. **equibase.com** 403. **timeform.com/horse-racing/race-passes** 403(홈은 열림). **help.drf.com** 403.
- **betwatch.io** 403. **bloomberg.com** 403(2026-04-10 날씨 예측시장 기사). **marketresearch.com** 403(Grand View 리셀러).
- **weathertrader.com/edge** 403(시장 대비 성적 페이지).
- **law.justia.com**, **ij.org** 403(Taucher v. Born).
- **kalshi.com 개별 시장 페이지** 429(Aug 14 정산 출처 변경 공지 확인 불가).
- **ecfr.gov**: unblock 페이지로 리디렉트됨. 대신 Cornell LII를 사용.

### 검색 요약만 본 수치·사실 (snippet only)
- Kalshi 날씨 $564M(2026년 7월까지, WSJ 인용). 2026-08-14 TWC 정산 전환(2차 가이드만 열람).
- Timeform Race Pass £30/월. Racing Post £32.47/월(날짜 불명). Equibase $22.95/$99.95/$999.
- Kalshi Weather Edge Pro $9/월. Polymarket Analytics $20/월. Polysights $4,000/년. Predict & Profit $99.
- Henry Hub OI 1,807,497, 2025 Henry Hub ADV 904,000, CME 2025 ADV 28.1M.
- Fortune Business Insights USD 2.77B, Grand View USD 2,911.6M.
- ICE 무료 날씨 뉴스레터. Bespoke Weather Services(IBKR 경유) 티어 존재.
- ForecastEx 초기 10개 도시·쌍당 1센트 수수료·허리케인 계약.
- Kalshi refer-a-friend 조건. Taucher v. Born 판시 요약. 오픈소스 봇 성능 주장.

### 확인하지 못한 항목 (unverified)
- **Weather Trader Substack 유료 가격**: about·subscribe 페이지에 미표시. 구독자 수는 페이지에 따라 "Over 6,000"과 약 902(Reletter)로 불일치.
- **CME 날씨 선물 2025–2026 절대 거래량·미결제약정**: 2024 기사(+260%, +48%) 이후 1차 수치 없음.
- **Kalshi 현행 일 기온 계약 정산 출처**: 도움말은 NWS CLI, 2026-11 신규 필링은 TWC 우선, 2차 보도는 8/14 TWC 전환. 시장별 규칙 확인이 필요하다.
- **Kalshi·Polymarket 시장 데이터 재배포 약관**: Developer Agreement v1.1만 확인. 현행 Data ToS와 Polymarket API 약관은 미확인.
- **ForecastEx 현재 상장 날씨 계약**: markets 페이지는 GT만 표시. 11월 신규 필링 계약의 실제 상장 여부 미확인.
- **Polymarket 날씨 카테고리 2025–2026 누적 거래량**: 공식치 없음. DeFi Rate 30일 수치만 있음.
- **Unabated 공식 가격 페이지**: JS 렌더링이라 본문이 비어 있었음. 2차 기사 기준.
- **Kalshi Weather Edge(.net) 본문**: 비어 있음.
- **DeFi Rate 카테고리 비중 정의**: Kalshi 비중 합계가 100%가 안 되는데, 멀티레그 콤보를 별도로 집계했기 때문으로 보인다.
