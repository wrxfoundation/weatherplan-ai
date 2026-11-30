# 날씨 확률 정보 구독 서비스: 법·규제 지도 (PRD 가드레일용 리서치 노트)

- 작성일: 2026-11-30 · 대상: 한국 등록 기상사업자 + 싱가포르 법인 데이터 파트너의 "경마 예상지형" 날씨 확률 구독 서비스
- 성격: 내부 제품 기획용 리서치. **법률 자문이 아님.** 결론은 모두 "변호사 확인 전 잠정"이다.
- 표기 규칙
  - `[확인]` 직접 열어 본 페이지에서 확인 (인용은 이 경우에만)
  - `[snippet only]` 검색 결과 요약만 봤고 원문은 열지 못함
  - `[미검증]` 일반 지식·추론. 출처 확인 안 됨 → 변호사 확인 필요
  - `[차단]` 프록시·사이트가 막아 열지 못함 (우회 시도 안 함)
  - `[불확실]` 법리 자체가 정해지지 않은 영역

---

## 0. 핵심 결론 (한 화면 요약)

1. **"날씨만" 말하면 4개 관할 모두 대체로 안전, "상품+방향"을 말하는 순간 관할마다 갈린다.** 한국은 유사투자자문업 신고, 싱가포르는 라이선스 문제(가장 엄격), 미국은 등록 면제 가능(Rule 4.14(a)(9)) 하지만 사기방지 규정은 그대로, EU/UK는 MAR 투자권고 공시와 FSMA 금융판촉 문제가 생긴다.
2. **개인화·양방향은 모든 관할에서 레드라인.** 한국은 2024.8.14부터 유료 고객과 "온라인상 의견 교환"이 가능하면 유사투자자문이 아니라 투자자문업(미등록 시 3년 이하 징역 또는 1억원 이하 벌금)이 된다. 미국 4.14(a)(9)(ii), EU "personal recommendation", 싱가포르 1:1 coaching도 같은 선.
3. **한국 거주자 대상 예측시장(폴리마켓류) 콘텐츠는 사실상 금지.** 방미심위가 2026-08-18 폴리마켓 접속차단을 의결했고, 사유로 "8월 서울 강수량" **날씨 계약을 직접 예시**로 들었다. 경찰은 이용자도 수사 중이다. 정보통신망법 제44조의7 ① 6호·9호(사행행위·범죄 방조 정보) 차단 위험이 우리 페이지로 번질 수 있다.
4. **링크·제휴 수수료는 전 관할 금지 권고.** 미국 IB(소개중개인) 등록 위험, EU 바이너리옵션 소매 판매금지(ESMA 2026-07-03), 프랑스 ANJ "배당률 공유 = 불법 도박 광고"(벌금 €100,000), 싱가포르 GCA s.85(엄격책임) 등.
5. **기상법:** 우리는 기상예보업 등록자라 "예보"는 가능하지만 **"특보"(경보·주의보 성격)는 기상청장만** 할 수 있다(위반 시 3년 이하 징역 또는 3천만원 이하 벌금).
6. **구독 UX:** 한국은 2025-02-14부터 다크패턴 6유형 규제가 시행 중이다(가격 인상·유료 전환은 30일 이내 별도 동의). 미국은 FTC Click-to-Cancel 규칙이 2025년 무효화됐지만 ROSCA 집행과 캘리포니아 ARL(2025-07-01 강화)은 살아 있다.

---

## (A) 관할 × 활동 리스크 매트릭스

범례: **허용** / **조건부** / **금지**(라이선스·등록 없이는 사실상 불가 포함). 셀 형식: 판정, 한 줄 이유, 근거.

| 활동 | 한국 (KR) | 미국 (US) | EU / UK | 싱가포르 (SG) |
|---|---|---|---|---|
| **1. 일반 확률 예보** (예: "서울 일최고 ≥ X 확률 62%", 금융상품 언급 없음) | **조건부(사실상 허용)**. 등록 기상예보업자의 "예보"는 허용, "특보"는 금지. 상품 언급이 없으면 자본시장법상 "금융투자상품의 가치·투자판단 조언"이 아니라고 보는 것이 자연스럽다(유권해석은 못 찾음) `[불확실]`. 근거: 기상법 §17·§48 `[확인]`, 자본시장법 §6⑦ `[확인]` | **허용**. 날씨 정보 자체는 commodity interest에 관한 advice가 아님 `[미검증]`. 해당하더라도 publisher exclusion과 Rule 4.14(a)(9), Taucher·Lowe 법리가 있음. 근거: 7 USC §1a(12)(B)(iv) `[확인]` | **허용**. 금융상품을 명시적·묵시적으로 언급하지 않으면 MAR "investment recommendation"이 아니고, 공중 대상이면 personal recommendation도 아님. 근거: MAR Art 3(1)(35), Del. Reg. 2017/565 Art 9 `[확인]` | **허용**. investment product에 관한 analyses/reports가 아니면 FAA 제2부칙 밖. 일반적·비개인화 내용은 advice가 아님. 근거: MAS FAA FAQ Q12 `[확인]` |
| **2. 스킬 스코어·트랙레코드 공개** (Brier/CRPS/신뢰도도) | **조건부**. 예보 정확도 공개는 가능(실증 책임). 거래 수익률로 환산·누적 합산하면 위법 광고 사례에 해당. 근거: 표시광고법 §3·§5 `[확인]`, 자본시장법 §101의2②3 `[확인]`, 금융위 2026-04-22 `[확인]` | **조건부**. 정확·완전하면 허용. "거래 성과"로 표현하면 4.41(b) 가상성과 고지, 4.41(a) 증언 고지, 180.1 적용(면제 CTA에도 4.41 적용). 근거: 17 CFR 4.41(c)(2) `[확인]` | **조건부**. 권고에 딸린 예측이면 "projections… labelled… assumptions" 의무. UK 팁스터 광고는 independent proofing, 확실성 암시 금지. 근거: 2016/958 Art 3(1)(d) `[확인]`, CAP Tipsters advice (2025-05-22) `[확인]` | **조건부**. FA에 해당하면 광고 규정 적용. 아니면 일반 허위표시 법리 `[미검증]` |
| **3. 선물·티커 명시 + LONG/SHORT 방향** | **조건부(신고 필수) → PRD상 금지 권고**. 대가를 받고 불특정 다수에게 주면 유사투자자문업 신고 대상(미신고·거짓신고는 1년 이하 징역 또는 3천만원 이하 벌금). CME 선물은 "해외 파생상품시장"의 장내파생상품. 역외 행위에도 적용. 근거: 자본시장법 §101①, §5②2, §2 `[확인]`, 금융위 2024-08-13 `[확인]` | **조건부**. 개인화 없이 일반·정기 배포면 CTA 등록 면제(4.14(a)(9))지만 §4o·4.41·180.1 사기방지 규정은 적용. 시장 이벤트에 맞춘 비정기 발신(tout)은 위험. 근거: 17 CFR 4.14(a)(9) `[확인]`, Lowe (1985) `[확인]` | **조건부(고위험)**. EU 거래소 상품(TTF 가스, Euronext 밀 등)이면 MAR Art 20과 2016/958 공시(반복 권고자는 "expert" 해당). UK는 RAO art 54 주목적 테스트를 통과해야 하고, FSMA s.21 금융판촉은 인가자 승인이나 FPO art 20 필요. 근거: MAR Art 2·3·20, 2016/958 Art 1, RAO art 54, FSMA s.21, FPO art 20 `[확인]` | **금지(무면허)**. 간행물·리포트로 investment product를 조언하는 것 자체가 FA 서비스. 해외에서 인터넷으로 SG 공중을 유인하면 SG 내 영업으로 간주. 면제는 공인투자자 30인 이하 등 협소. "신문·정기간행물 발행인 면제"는 원문 확인 실패 `[차단]`. 근거: FAA 제2부칙 1·2항(A&G 2019) `[확인]`, FAQ Q11 `[확인]`, FAR reg 27(1)(d) `[확인]` |
| **4. 채팅·AI 어시스턴트 개인화 답변** | **금지(투자 주제)**. 개별성 있는 조언은 투자자문업이고, 유료 고객과 온라인 의견 교환이 가능하면 유사투자자문 예외에서 빠진다. 미등록 시 3년 이하 징역 또는 1억원 이하 벌금. 날씨 질문 응답은 허용 `[불확실]`. 근거: 자본시장법 §6⑦, §7③ 단서 `[확인]` | **금지(무등록)**. 고객 포지션·사정에 맞춘 조언은 4.14(a)(9)(ii)로 면제 상실. Lowe의 "person-to-person", Taucher의 "personal nexus" 선을 넘음. 근거: 17 CFR 4.14(a)(9)(ii) `[확인]` | **금지**. personal recommendation은 investment advice(MiFID II Art 4(1)(4)). UK는 art 54(2A)로 신문 예외에서 제외. 근거 `[확인]` | **금지**. 특정 상품 매수·매도·보유 권유나 개인 사정 맞춤 조언은 FA. 근거: MAS 국회 답변 2025-11-04 `[확인]` |
| **5. 커뮤니티 채팅·양방향 채널** | **금지(투자 주제)**. 2024-08-14 시행 개정으로 SNS·오픈채팅 유료 회원제는 투자자문업으로 규율. 근거: 자본시장법 §7③ 단서, 금융위 2024-08-13 `[확인]` | **조건부**. 채널 자체는 불법이 아님. 운영진의 개별 답변은 tailored advice가 되고, 이용자 담합·조작은 180.1 감시 대상 `[미검증]` | **조건부**. 운영진 답변은 personal recommendation 위험. FPO art 20은 non-real time 전용이라 실시간 채팅은 보호 밖. 근거: FPO art 20 `[확인]` | **조건부**. 운영진의 상품 언급은 FA 위험 `[미검증]` |
| **6. 거래소·브로커 링크, 제휴 수수료** | **금지**. 폴리마켓 링크는 도박 방조·불법정보 위험, 국민체육진흥법 §26②3(홍보·중개·알선) 유추. 해외파생 중개·권유는 투자중개업 무인가 위험 `[미검증]`. 근거: 정보통신망법 §44의7①6·9 `[확인(비공식 미러)]` | **금지(계좌·거래당 보수)**. "solicits or accepts orders"면 IB 등록 위험. CFTC는 2026-07-30 서한에서 제휴사·파트너도 같은 기준을 지키라고 요구. 근거: 7 USC §1a(31) `[확인]`, CFTC DMO/MPD 서한 `[확인]` | **금지**. 금융상품인 이벤트 계약은 바이너리옵션으로 소매 마케팅 금지. 프랑스는 미인가 사이트 광고·배당률 공유에 €100,000. UKGC는 무허가 사업자의 GB 대상 영업을 형사범죄로 봄. 근거: ESMA 2026-07-03, ANJ 2026-07-17, UKGC 2026-02-04 `[확인]` | **금지**. 불법 도박 광고(정보 제공으로 이용 증가 유도 포함, 엄격책임, S$20,000). 근거: GCA 2022 s.85 `[확인(비공식 미러)]` |
| **7. 해외 예측시장 콘텐츠를 한국 거주자에게** (다른 열: 해당 관할 거주자에게 같은 유형 제공 시) | **금지**. 방미심위가 2026-08-18 폴리마켓 접속차단 의결(도박 방조·도박장소 개설 목적 정보, 날씨 계약 예시). 이용자 수사 진행. 해외 사이트 중계는 도박공간개설죄 성립 판례 있음. 근거: wikitree·뉴스1 `[확인]`, 대법원 2017도13140(법률신문 해설) `[확인]` | **조건부**. CFTC 규제 DCM(Kalshi·ForecastEx·Polymarket US) 계약 정보는 가능 `[미검증]`. 주 정부 소송은 스포츠 계약이 대상이고 순회법원 판단이 갈림(3·9·6순회). Wire Act는 스포츠·도박업자 한정. 근거: HKLaw 2026-08-28, The Block 2026-09-26, 18 USC §1084 `[확인]` | **금지 경향**. ESMA 소매 금지, ANJ 차단·배당률 공유 처벌, 스페인·포르투갈·체코 차단 `[snippet only]`, UKGC "betting intermediary" 면허 필요 | **금지**. GRA가 2025-01 폴리마켓 차단. 이용자는 최대 $10,000·6개월, s.85 광고죄. 근거: The Block 2025-01-12, GRA `[확인]` |
| **8. 수익률·적중률 마케팅** | **금지(수익률)** / **조건부(예보정확도)**. 미실현 수익률, 손실보전 오인, 근거 없는 우월 비교 광고 금지. "목표 수익률 △△%"와 종목별 수익률 단순 합산은 위법 사례. 근거: 자본시장법 §101의2② `[확인]`, 금융위 2026-04-22 `[확인]`, 표시광고법 §3·§5·§17 `[확인]` | **조건부**. 증언은 비대표성·비보장·유료 여부 고지, 가상성과는 법정 고지. 오인 표현 금지. 근거: 17 CFR 4.41 `[확인]`, CFTC 2026-07-30 `[확인]` | **조건부**. independent proofing, 제시 배당률 실제 이용 가능성, "확실한 수익" 암시 금지, 기간 선택 조작 금지. 근거: CAP Tipsters advice `[확인]` | **조건부**. FA 광고 규정, 도박 판촉이면 s.85 `[미검증]` |

---

## (B) 제품 가드레일 권고 (PRD에 하드 룰로)

1. **날씨 변수만 출력한다.** 확률·분포·기후값은 기온, 강수, HDD/CDD로만 표현하고, 선물·이벤트 계약명, 티커, 계약가치($), 시장가 대비 "엣지", LONG/SHORT/BUY/SELL 문구는 금지한다. 이것이 KR §101와 SG FAA의 트리거를 피하는 핵심이다.
2. **degree-day를 정산지수로 환산하지 않는다.** "CME 1월 HDD 정산 예상치"처럼 상품에 매핑하거나 계약 승수를 곱한 값을 보여주지 않는다. 날씨 지표 그대로만 낸다.
3. **특보성 표현 금지.** "경보·주의보·특보" 등 기상청 특보로 오인될 용어와 서식을 쓰지 않는다. 표기는 "확률 예보(기상예보업 등록 사업자)"로 한다. 항공기상예보와 우주기상 예보는 범위에서 뺀다(기상법 §17).
4. **티어별 동일 콘텐츠, 고정 발행 스케줄.** 시장 이벤트에 맞춘 비정기 "긴급 알림"은 내지 않는다. 일반 배포와 정기성 요건을 지키기 위해서다(Lowe, CEA §1a(12)(B)(iv)).
5. **AI 어시스턴트는 날씨 질의 전용.** 포지션·계좌·상품·매매 질문은 거절하는 하드 필터를 둔다. 사용자 포트폴리오 입력 필드를 만들지 않는다. 거절 로그는 보존한다(KR §7③ 단서, 4.14(a)(9)(ii)).
6. **유료 양방향 채널 없음.** 투자·거래 주제의 커뮤니티, 댓글, DM, 오픈채팅을 두지 않는다. 기상 과학 커뮤니티만 운영하고, 모더레이션하며, 거래 언급은 삭제한다.
7. **링크·제휴·리퍼럴·수익배분·공동마케팅 전면 금지.** 거래소, 브로커, 예측시장 모두 해당한다. 배당률이나 마켓 위젯 임베드도 금지한다.
8. **한국 빌드에서 예측시장 콘텐츠 제로.** 폴리마켓·칼시 등의 마켓명, 배당, 정산 기준 매핑을 내보내지 않는다. 한국어 예측시장 콘텐츠는 어디에도 두지 않는다. 지역 차단을 하되, 차단만으로 면책된다고 가정하지 않는다.
9. **확률은 %로만 표기.** 북메이커식 "American odds" 표기는 금지한다(CFTC 2026-07-30 서한이 오인 소지로 지적).
10. **스킬 공개는 예보 검증지표만.** Brier, CRPS, 신뢰도도를 쓰고, 전체 이력, 표본 외 결과, 사전 등록(proofing), 방법론을 공개한다. 거래 손익, 적중률→수익률 환산, 누적 수익률은 금지한다.
11. **고지문은 보조 수단일 뿐.** 고지문을 넣되("확률적 정보이며 투자권유 아님, 원금 손실 가능" 등), 고지문이 실질(개인화·권유)을 치유하지 못한다는 점을 PRD에 명시한다.
12. **이해상충 정책.** 임직원과 SG 파트너의 날씨 연계 상품 거래를 제한하고, 발행 전 매매를 금지한다(자본시장법 §98①5 준용 취지, 2016/958 Art 5).
13. **SG 파트너는 B2B 데이터 처리·공급으로 한정.** 변호사 확인 전까지 SG 공중 대상 상품 연계 콘텐츠를 발행하지 않는다.
14. **EU/UK는 "날씨 인텔리전스"로 포지셔닝.** 주목적이 투자 유도가 아니어야 RAO art 54를 통과한다. EU 거래소 상품은 언급하지 않는다. 소매 대상 예측시장 콘텐츠는 차단한다.
15. **구독 UX.** 가격 인상이나 무료→유료 전환 전 30일 이내에 별도 동의를 받는다(KR). 가입 경로와 같은 채널로 해지할 수 있게 하고, 연 1회 갱신 리마인더를 보낸다(CA). 사전 체크 옵션과 해지 방해는 금지한다. 약관에 고의·중과실 면책 조항을 넣지 않는다(약관법 §7).

---

## (C) 변호사 질의 목록

1. **[KR]** 금융상품 언급 없이 도시별 HDD/CDD 분포를 제공하는 것이 CME HDD/CDD 정산지수와 사실상 같다는 이유로 "금융투자상품의 가치에 관한 조언"(§6⑦, §101①)으로 평가될 수 있는가? 금융위·금감원 비조치의견서를 신청할 실익이 있는가?
2. **[KR]** Kalshi·ForecastEx(CFTC DCM)의 날씨 이벤트 계약은 자본시장법상 "해외 파생상품시장에서 거래되는 파생상품"(§5②2)인가, 아니면 도박인가? 방미심위의 폴리마켓 결정 논리(우연성, 승자독식)가 DCM 상장 계약 정보 제공에도 미치는가?
3. **[KR]** 콘텐츠가 투자조언이 아니라면, 날씨 질의에만 답하는 AI 어시스턴트는 §7③ 단서("온라인상에서 일정한 대가를 지급한 고객과 의견을 교환할 수 있는 경우")와 무관하다고 볼 수 있는가? 반대로 콘텐츠 일부가 유사투자자문이면 날씨 채팅만으로도 투자자문업으로 넘어가는가?
4. **[KR]** 기상법 §17의 예보 제한은 해외 지점(NYC 등) 예보에도 적용되는가? SG 파트너가 직접 한국 거주자에게 예보를 내면 별도 기상예보업 등록이 필요한가? 기상청 데이터를 제3자에게 줄 때의 출처 표시 의무(§36의2③, §12의3⑤)가 내부 브랜딩 원칙("케이웨더" 외 출처 미언급)과 충돌하지 않는가?
5. **[US]** 구독형 "트레이더용 날씨" 상품이 CEA §1a(12)(B)(iv) publisher exclusion과 (C)의 "solely incidental" 요건을 충족하는가, 아니면 Rule 4.14(a)(9) 면제에 의존해야 하는가? 4.14(a)(9)은 통지 서류 없이 적용되는가 `[미검증]`?
6. **[US]** 이벤트 계약을 도박으로 보는 주(NV·OH·TN 등)에서 Kalshi 날씨 마켓과 연동된 확률을 발행하면 주 도박법상 "promoting/advancing gambling" 류 책임이 생기는가 `[미검증]`? NJ의 Flaherty v. KalshiEX 상고허가 신청(2026-09-02) 결과는?
7. **[EU/UK]** 이 서비스가 RAO art 54의 주목적 테스트와 FPO art 20(journalist, qualifying publication)을 충족하는가? FCA에 art 54(3) 인증서를 신청할 실익이 있는가? FSMA 2023에 따른 MAR·2016/958 이관 이후 UK 규칙 변화는?
8. **[EU]** EU 소매 구독자에게 이벤트 계약 관련 확률을 제공하는 것이 ESMA 2026-07-03 성명상 바이너리옵션 "marketing"에 해당하는가? TTF·Euronext 상품을 묵시적으로 언급하면 MAR Art 20이 적용되는가?
9. **[SG]** FAA에 "신문·정기간행물 발행인" 면제가 실제로 있는가(조문 확인 실패)? 있다면 범위는? CME 선물과 Kalshi 계약이 FAA "investment product"에 해당하는가? 파트너가 데이터 공급만 하면 "carrying on business"를 피할 수 있는가?
10. **[구조]** 구독 계약 주체는 KR 법인과 SG 법인 중 어디로 할 것인가? 지역 차단 기준(IP, 결제국, KYC)은? VPN 우회 이용자에 대한 책임은?
11. **[소비자]** 디지털 구독의 청약철회 제한 요건(전자상거래법)은? 약관상 책임 상한의 "상당한 이유"(약관법 §7 2호)는? CA 외 주별 자동갱신법을 어떻게 맵핑할 것인가?
12. **[이해상충]** 임직원과 파트너의 날씨 상품 거래 정책 수준은? MAR·2016/958 Art 5 공시가 필요한 상황인가?

---

## 1. 관할별 상세 노트

### 1.1 한국

#### (a) 자본시장법: 투자자문업 vs 유사투자자문업 `[확인]`
출처: law.go.kr 자본시장법 본문(lsiSeq=285957, 법률 제21647호, 시행 2026.11.13)

- **투자자문업 정의 §6⑦**: "금융투자상품, 그 밖에 대통령령으로 정하는 투자대상자산(이하 "금융투자상품등"이라 한다)의 가치 또는 금융투자상품등에 대한 투자판단(종류, 종목, 취득ㆍ처분, 취득ㆍ처분의 방법ㆍ수량ㆍ가격 및 시기 등에 대한 판단을 말한다. 이하 같다)에 관한 자문에 응하는 것을 영업으로 하는 것"
- **적용배제 §7③**: "간행물ㆍ출판물ㆍ통신물 또는 방송 등을 통하여 개별성 없는 조언(개별 투자자를 상정하지 아니하고 다수인을 대상으로 일방적으로 이루어지는 투자에 관한 조언을 말한다. 이하 같다)을 하는 경우에는 투자자문업으로 보지 아니한다. 다만, 본문의 조언과 관련하여 온라인상에서 일정한 대가를 지급한 고객과 의견을 교환할 수 있는 경우에는 그러하지 아니하다. <개정 2024. 2. 13.>"
- **유사투자자문업 §101①**: "투자자문업자 외의 자로서 고객으로부터 일정한 대가를 받고 간행물ㆍ출판물ㆍ통신물 또는 방송 등을 통하여 행하는 금융투자상품에 대한 투자판단 또는 금융투자상품의 가치에 관한 개별성 없는 조언을 하는 것을 업…으로 영위하고자 하는 자는 … 금융위원회에 신고하여야 한다."
  - 유료 구독도 조문상 명시적으로 유사투자자문업 범위에 든다("고객으로부터 일정한 대가를 받고").
- **§101의2② 금지 표시·광고**: ① 금융회사 오인 ② "손실보전 또는 이익보장이 되는 것으로 오인하게 하는 표시 또는 광고" ③ "수익률을 사실과 다르게 표시하거나 실현되지 아니한 수익률을 제시하는 표시 또는 광고" ④ 근거 없는 우월 비교 ⑤ 대통령령 위임. §101의2①은 §98①(3호 제외)을 준용하며, 그중 5호는 조언 실행 전 자기매매·제3자 권유를 금지한다(이해상충).
- **§101의3 필수 표시**: "개별적인 투자 상담과 자금운용이 불가능하다는 사항", "원금에 손실이 발생할 수 있으며 그 손실은 투자자에게 귀속된다는 사항", 정식 금융투자업자가 아니라는 사항
- **역외적용 §2**: "이 법은 국외에서 이루어진 행위로서 그 효과가 국내에 미치는 경우에도 적용한다." SG 파트너가 한국 거주자에게 제공하는 경우에도 문제된다.
- **날씨는 파생상품 기초자산이 될 수 있다 §4⑩5호**: "그 밖에 자연적ㆍ환경적ㆍ경제적 현상 등에 속하는 위험으로서 합리적이고 적정한 방법에 의하여 가격ㆍ이자율ㆍ지표ㆍ단위의 산출이나 평가가 가능한 것"
- **해외 선물 = 장내파생상품 §5②2**: "해외 파생상품시장(…)에서 거래되는 파생상품". 따라서 CME HDD/CDD, 천연가스, 곡물 선물은 금융투자상품이다.
- **2024 개정(리딩방 금지)**: 금융위 보도자료(2024-08-13 게시)에 따르면 "'24.8.14일부터 시행". "SNS·오픈채팅방 등 온라인 양방향 채널을 통해 유료 회원제로 영업하는 방식은 유사투자자문업자가 아닌 투자자문업자로 규율"한다. 미등록 투자자문업은 "3년 이하 징역 또는 1억원 이하 벌금", 거짓·부정 신고는 미신고와 같이 "1년 이하의 징역 또는 3천만원 이하의 벌금"이다. 신고 유효기간은 5년(만료 3개월 전부터 1개월 전까지 갱신)이고, 신고불수리 사유에 방문판매법·전자상거래법 위반이 추가됐다 `[snippet only: 불수리 사유 확대 부분]`.
  - 벌칙 조문 번호(§445·§446)는 law.go.kr 본문 후반부를 불러오지 못해 원문 확인 못 함. 형량은 금융위 보도자료 기준.
- **집행 동향**: 금융위 2026-04-22 "유사투자자문업 관련 투자자 피해를 예방합니다"(korea.kr)에 따르면 2025년 점검에서 위법 35건에 과태료 4억 7천만 원을 부과했다(2024년의 3.3배). 위법 사례로 "목표 수익률 △△%", "매월 △△% 수익 예상", "종목별 수익률을 단순 합산하여 누적 수익률로 제시"를 들었다 `[확인]`.
- **분석 (날씨 정보의 위치)** `[불확실]`
  - 수준 0, 날씨 확률만 제공: 금융투자상품의 가치나 투자판단에 대한 조언이 아니라고 보는 것이 문언에 맞다. 금감원 유권해석은 찾지 못함.
  - 수준 1, degree-day 분포를 상품 정산지수로 환산하거나 "공정가치"를 제시: "가치에 관한 조언"으로 볼 소지가 크다. 대가를 받으면 §101 신고 대상.
  - 수준 2, 종목·방향(LONG/SHORT): "투자판단(종목, 취득·처분)" 조언이다. 불특정 다수에 일방적으로 제공하면 유사투자자문업 신고, 개별·양방향이면 투자자문업 등록이 필요하다.
  - Kalshi 같은 이벤트 계약이 금융투자상품인지는 불명확하다. 블록미디어 칼럼(정승만 변호사, 2026-09-16)은 폴리마켓 상품이 대부분 위험회피 기능이 없고 가격이 수요·공급으로 정해져 "파생상품으로 보기 어렵다"고 보며 대법원 2015. 9. 10. 선고 2012도9660을 인용한다 `[확인]`.

#### (b) 도박: 형법·사행행위·국민체육진흥법·방미심위 차단
- **폴리마켓 국내 접속차단** `[확인]`
  - wikitree(2026-08-18 23:05): 한국 방송통신심의위원회가 "8월 18일 소위원회에서 최종적으로 접속 차단을 의결했다". 근거는 "형법 246조가 규정한 도박 방조 및 도박장 개설", "국민체육진흥법상 유사 행위 규정". "위원회는 8월 서울 강수량을 놓고 걸린 계약을 사례로 들며" 판단했다. 이용자 수사도 언급됐다("강원경찰청은 6월 지방선거와 연계된 베팅에 참여한 폴리마켓 이용자를 겨냥해 수사를 시작했는데").
  - 뉴스1(다음 게재, 2026-08-19): 기관 명칭은 "방송미디어통신심의위원회(방미심위)", 조치는 시정요구인 '접속차단'. 형법상 "도박을 방조하거나 도박장소 개설을 목적으로 하는 정보"로 판단했고, 우연성에 따른 승자독식형 손익 구조를 사유로 들었다. 폴리마켓은 한국어 서비스 중단과 원화 미지원을 근거로 반론했다. 같은 기사에 따르면 **칼시는 한국 이용자 거래를 제한하고 있다**.
  - 기관 명칭은 2025년 방송통신 조직 개편 이후 매체마다 "방송통신심의위원회"와 "방송미디어통신심의위원회"를 섞어 쓴다. 공식 명칭은 변호사 확인 필요.
- **형법** `[snippet only]` (law.go.kr 원문 접속 실패, 법률 블로그 다수 일치)
  - §246① "도박을 한 사람은 1천만원 이하의 벌금에 처한다. 다만, 일시오락 정도에 불과한 경우에는 예외로 한다." ② 상습범은 3년 이하 징역 또는 2천만원 이하 벌금.
  - §247: "영리의 목적으로 도박을 하는 장소나 공간을 개설한 사람은 5년 이하의 징역 또는 3천만원 이하의 벌금" (법률신문 판례해설에서도 같은 문언 확인 `[확인]`)
  - §32 종범(방조) `[미검증]`: 도박 정보 제공자가 방조범이 되는지는 구체적 기여 정도에 따라 판단될 것으로 보인다.
- **판례 유추: 대법원 2017. 11. 14. 선고 2017도13140** (법률신문 2017-12-22, 이태한 변호사 해설) `[확인]`. 해외 스포츠 베팅사이트 이용을 위한 중계사이트를 운영한 경우, 해외 사이트를 직접 개설하지 않았더라도 **형법 도박공간개설죄가 성립**한다. 국민체육진흥법 유사행위는 발행자와의 공모가 필요하다고 보았다. 단순 정보 제공이나 광고에 관한 기준은 해설에 없다.
- **국민체육진흥법 (스포츠 팁 사이트 유추)** `[확인]` (law.go.kr lsiSeq=286627)
  - §26②: "누구든지 다음 각 호의 어느 하나에 해당하는 행위를 하여서는 아니 된다." 2호 "유사행위를 위하여 해당 운동경기 관련 정보를 제공하는 행위", 3호 "유사행위를 홍보하거나 체육진흥투표권 또는 이와 비슷한 것의 구매를 중개 또는 알선하는 행위"
  - §49: "3년 이하의 징역이나 3천만원 이하의 벌금", 1호 "제26조제2항제2호 또는 제3호에 해당하는 행위를 한 자"
  - 함의: 날씨는 "운동경기"가 아니므로 직접 적용은 어렵다. 다만 입법자가 **"베팅을 위한 정보 제공" 자체를 처벌**하는 모델을 채택했다는 점에서, 날씨 계약 정보 제공에도 같은 논리가 유추될 위험이 있다 `[불확실]`.
- **정보통신망법 §44의7①** `[확인: korea.legal 비공식 미러, "2026년 10월 2일 시행본"]`: 6호 "법령에 따라 금지되는 사행행위에 해당하는 내용의 정보", 9호 "그 밖에 범죄를 목적으로 하거나 교사(敎唆) 또는 방조하는 내용의 정보". 우리 페이지가 예측시장 배당·마켓을 소개하면 시정요구(차단) 대상이 될 수 있다.
- **사행행위규제법**: 이번 조사에서 원문을 확인하지 못함 `[미검증]`.

#### (c) 기상법·기상산업진흥법 `[확인]`
- 기상법(law.go.kr lsiSeq=284327, 시행 2026.9.18)
  - §2 9호 "“예보”란 기상관측 결과, 수치예측 결과, 기후정보 등을 기초로 한 예상을 발표하는 것을 말한다." 10호 "“특보”란 기상현상으로 인하여 중대한 재해가 발생될 것이 예상될 때 이에 대하여 주의를 환기하거나 경고를 하는 예보를 말한다."
  - §17: "기상청장 외의 자는 예보 및 특보를 할 수 없다. 다만, 다음 각 호의 어느 하나에 해당하는 경우에는 그러하지 아니하다." 2호 "「기상산업진흥법」 제6조에 따라 기상예보업의 등록을 한 자가 예보를 제공하는 경우. 다만, 항공기상예보 및 제14조의3제1항에 따른 예보는 제외한다." (§14의3①은 우주공간 물리현상 예보)
  - §48: "제17조 각 호 외의 부분 본문을 위반하여 특보를 한 자는 3년 이하의 징역 또는 3천만원 이하의 벌금에 처한다."
  - §51①1호: 무등록 예보는 "100만원 이하의 과태료"
  - §36의2③: 제공받은 기상정보를 "제3자에게 제공하는 경우에는 그 출처를 밝혀야 한다." §12의3⑤도 기상기후데이터 출처 표시를 요구한다. 내부 원칙과 조율이 필요하다(질의 4).
  - 해외 지점 예보에 관한 명문 규정은 찾지 못함 `[불확실]`.
- 기상산업진흥법(법률 제20848호, 시행 2026.3.26): §6 등록 의무(본문은 law.go.kr에서 불러오지 못함). KMA 안내 페이지 `[확인]`: 기상예보업은 "일반·특정 수요자를 대상으로 기상예보를 하는 사업"이고, 등록 요건은 "상근의 기상예보사 1명 이상"과 "기상 정보를 수집ㆍ처리할 수 있는 컴퓨터 1대 이상"이다. 예보 공표 내용에 대한 별도 제한 조항은 확인하지 못했다.

#### (d) 소비자법
- **전자상거래법 다크패턴(2025-02-14 시행)** `[확인]`
  - 서울시 누리집(공정위 자료): 6유형은 숨은갱신, 순차공개 가격책정, 특정옵션의 사전선택, 잘못된 계층구조, 취소·탈퇴 등의 방해, 반복간섭이다. "통신판매업자는 정기결제 상품의 대금을 증액하거나 무료에서 유료로 전환하는 경우 소비자에 대한 추가적인 동의와 고지 절차를 거쳐야 하고(법 제13조 제6항)". 순차공개 가격책정(§21의2①1호)에는 6개월 계도기간을 두었다.
  - 법률신문(화우, 2025-02-13): 시행령 §20의2에 따라 "증액·유료 전환 전 30일 이내에 소비자의 동의를 받고, 동의를 취소하기 위한 조건·방법 등을 소비자에게 고지"해야 한다. 제재는 "시정조치 및 5백만원 이하의 과태료"와 "1년 이내의 영업정지(또는 영업정지에 갈음하는 과징금)"이고, 과태료는 1차 100만원, 2차 200만원, 3차 이상 500만원이다.
  - 뉴시스(2025-02-13 Q&A): 프로모션 종료 후 원래 가격으로 돌아가는 것은 실질적인 증액·유료 전환으로 보기 어렵다고 설명한다. 취소·탈퇴 절차는 단계 수와 진입 링크 접근성을 비교해 판단한다.
  - 입법예고안은 유료 전환을 14일로 정했다는 보도가 있으나, 최종 시행령은 30일 기준으로 해설된다 `[snippet only]`.
- **표시광고법** `[확인]` (lsiSeq=268659, 시행 2025.1.21)
  - §3① 금지 유형: "거짓ㆍ과장의 표시ㆍ광고", "기만적인 표시ㆍ광고", "부당하게 비교하는 표시ㆍ광고", "비방적인 표시ㆍ광고"
  - §5① "사업자등은 자기가 한 표시ㆍ광고 중 사실과 관련한 사항에 대하여는 실증(實證)할 수 있어야 한다." 정확도 수치는 실증 자료를 보관해야 한다.
  - §17 "2년 이하의 징역 또는 1억5천만원 이하의 벌금", §9 과징금은 매출액 2% 이내(매출이 없으면 5억원 이내)
- **약관규제법** `[확인]` (lsiSeq=260021)
  - §6① 신의칙 위반 조항은 무효이고, ② 부당 불리, 예상 곤란, 본질적 권리 제한 조항은 불공정으로 추정된다.
  - §7 무효: 1호 "사업자, 이행 보조자 또는 피고용자의 고의 또는 중대한 과실로 인한 법률상의 책임을 배제하는 조항", 2호 "상당한 이유 없이 사업자의 손해배상 범위를 제한하거나 사업자가 부담하여야 할 위험을 고객에게 떠넘기는 조항", 4호 품질·성능 표시에 대한 책임 배제

### 1.2 미국

- **CTA 정의 7 USC §1a(12)** `[확인]` (law.cornell.edu)
  - (A): 보수를 받고 "engages in the business of advising others", 직접 또는 간행물·전자매체를 통해 선물, **swaps** 등의 거래에 관해 조언하거나 정기적으로 분석·보고서를 내는 자
  - (B)(iv) 제외: "the publisher or producer of any print or electronic data of general and regular dissemination, including its employees;"
  - (C): "Subparagraph (B) shall apply only if the furnishing of such services by persons referred to in subparagraph (B)" … "solely incidental to the conduct of their business or profession." 날씨 사업이 본업이고 상품 관련 내용이 부수적일수록 유리하다 `[불확실]`.
- **Rule 4.14(a)(9)** `[확인]` (law.cornell.edu 17 CFR 4.14): "(9) It does not engage in any of the following activities: (i) Directing client accounts; or (ii) Providing commodity trading advice based on, or tailored to, the commodity interest or cash market positions or other circumstances or characteristics of particular clients". (a)(10)은 지난 12개월간 15인 이하이고 공중에 CTA로 표방하지 않는 경우다.
  - 주의: 4.14는 **등록 면제**일 뿐 CTA 지위에서 벗어나는 것이 아니다. 17 CFR 4.41(c)(2)는 "Regardless of whether the commodity pool operator or commodity trading advisor is exempt from registration under the Act."라고 정해 광고 사기방지 규정이 계속 적용된다 `[확인]`.
  - eCFR 원문은 unblock.federalregister.gov로 리다이렉트되어 `[차단]`. Cornell 미러를 사용했다.
- **4.41 광고** `[확인]`: (a)(3) 증언을 쓸 때는 비대표성, 미래 성과 비보장, 유료 증언 여부를 고지해야 한다. (b) 가상성과는 "These results are based on simulated or hypothetical performance results that have certain inherent limitations." 등 법정 문구를 근접 위치에 "prominently" 표시해야 한다.
- **Lowe v. SEC, 472 U.S. 181 (1985)** `[확인]` (law.cornell.edu; supreme.justia.com은 `[차단]` 403)
  - "they do not offer individualized advice attuned to any specific portfolio or to any client's particular needs."
  - "a "bona fide" publication would be genuine in the sense that it would contain disinterested commentary and analysis as opposed to promotional material disseminated by a "tout.""
  - "the two qualifications precisely differentiate "hit and run tipsters" and "touts" from genuine publishers."
  - "there is no indication that they have been timed to specific market activity"
  - "As long as the communications between petitioners and their subscribers remain entirely impersonal" … "do not develop into the kind of fiduciary, person-to-person relationships"
  - (Advisers Act 사건이다. 천연가스 ETF 등 증권 티커를 언급하면 SEC 쪽 같은 쟁점이 생긴다.)
- **Taucher v. Born, 53 F. Supp. 2d 464 (D.D.C. 1999)** (FindLaw 게재 Cadwalader 요약 `[확인]`; law.justia.com 원문 `[차단]` 403): 출판물 발행인에게 CEA §4m 등록을 적용하는 것은 수정헌법 1조 위반(사전제한)이라고 판단했다. 원고들은 고객과 개인적 접촉이 없고, 개별 추천이 없으며, 거래를 실행하지 않았다. 법원은 이를 "the selling of ideas, not the trading of commodity futures"로 표현했다. 전문가가 "takes the affairs of a client personally in hand"하는 경우에는 규제가 가능하다고 보았다. 이후 CFTC가 2000년 규칙 개정으로 대응했다는 설명이 있다 `[snippet only: Institute for Justice·DOJ 자료]`.
- **날씨 계약 = commodity interest** `[확인]`: 7 USC §1a(47)(A)(iii)(XVII)은 swap의 예로 "a weather swap"을 명시한다. (A)(ii)는 "dependent on the occurrence, nonoccurrence, or the extent of the occurrence of an event or contingency"(잠재적 금융·경제·상업적 결과와 연계)라고 정한다. CTA 정의에 swaps가 포함되므로 Kalshi 등 DCM의 날씨 이벤트 계약에도 같은 CTA 분석이 적용된다고 보는 것이 자연스럽다 `[불확실: 17 CFR 1.3 "commodity interest" 원문 미확인]`.
  - 6순회 판결(2026-09-25, The Block 2026-09-26 `[확인]`)은 swap 문언을 "associated with a potential financial, economic, or commercial consequence"로 해석하고, 스포츠 계약은 "no inherent economic significance"라고 보았다. **날씨 계약은 에너지·농업 헤지 수요가 있어 이 기준을 충족할 가능성이 높다** `[불확실]`.
  - CFTC "Prediction Markets; Public Interest Determinations" NPRM(2026-06-10 의결, 2026-06-12 관보 게재, 의견 마감 2026-07-27, Rule 40.11 개정과 Part 40 Appendix F 신설) `[snippet only]`. 확정 여부는 미확인.
- **IB(소개중개인)** `[확인]`: §1a(31)(A)는 주문을 "solicits or accepts"하지만 증거금은 받지 않는 자다. 계좌당·거래당 보수를 받는 리퍼럴은 권유(solicitation)의 징표로 평가될 위험이 크다 `[미검증: CFTC/NFA 해석례 미확인]`.
  - CFTC DMO·MPD 서한 "Misleading or Deceptive Practices"(PDF, URL상 2026-07-30) `[확인]`: 수신자는 "CFTC-Regulated Entities and Affiliates"다. "DMO and MPD also expect that DCMs will ensure that their intermediary market participants, affiliates, and partners do the same." 이벤트 계약을 "“American odds” format used by casino gambling bookmakers"로 마케팅하는 것은 오인 소지가 있다고 보았다. 2026-08-31까지 수신 확인을 요구했다.
  - Ifrah Law(2026-08-17) `[확인]`: 이 통지가 제휴 마케터에게도 사실상 적용된다는 해설이다. CPA·수익배분에 따른 IB 쟁점은 다루지 않는다.
- **주 도박법 (2025–2026 Kalshi 소송)**: 모두 **스포츠 계약**이 대상이다.
  - 3순회(NJ) 2026-04-06, 2:1로 Kalshi 승소(가처분 단계) `[snippet only]`. NJ가 2026-09-02 연방대법원에 상고허가 신청(Flaherty v. KalshiEX), Kalshi 답변 기한은 2026-11-09였고 이후 결과는 확인 못 함 `[snippet only]`.
  - 9순회(NV) 2026-08-28, Kalshi 패소. "The regulation of gambling has been and remains a matter for states and Tribes". 선거 계약 쟁점은 환송 (HKLaw `[확인]`)
  - 6순회(OH·TN) 2026-09-25, Kalshi 패소 (The Block `[확인]`). 4순회(MD)는 당시 계류 중.
  - **정보 발행자·팁스터에 대한 주 단속 사례는 찾지 못했다.** 연방 Wire Act(18 USC §1084)는 "being engaged in the business of betting or wagering"인 자가 "sporting event or contest"에 관한 베팅 정보를 전송하는 경우로 한정되고, "for use in news reporting" 예외가 있다 `[확인]`. 날씨 발행자에는 적용되기 어렵다.
- **자동갱신법**
  - FTC Click-to-Cancel 규칙: 8순회가 2025년 7월 무효화했다. "failed to conduct a preliminary regulatory analysis that was required"가 이유다. FTC는 2026-01-30 ANPRM 초안을 OIRA에 제출했고, 2026-03-11 공개 의견 요청(마감 2026-04-13)을 냈다. 그사이 ROSCA와 FTC법 §5로 집행을 계속하고 있다("clearly and conspicuously disclose all material terms", "express informed consent", "simple mechanism to stop recurring charges") (Gibson Dunn `[확인]`). 무효화 일자 2025-07-08과 사건명(Custom Communications v. FTC)은 `[snippet only/미검증]`.
  - 캘리포니아 ARL(AB 2863, 2025-07-01 시행) (Barnes & Thornburg 2025-07-07 `[확인]`): "express affirmative consent", 동의 기록 최소 3년 보관, "cancellation options through the same channel used to initiate the subscription", 연 1회 리마인더(주기, 금액, 해지 방법), 무료→유료 전환 포함.

### 1.3 EU / UK

- **날씨 파생상품은 금융상품** `[확인]` (legislation.gov.uk MiFID II Annex I): Section C(10) "Options, futures, swaps, forward rate agreements and any other derivative contracts relating to climatic variables"(이하 생략). C(5)·(6)·(7)은 상품 파생상품.
- **MiFID II 투자자문** `[확인]`: Art 4(1)(4) "‘investment advice’ means the provision of personal recommendations to a client, either upon its request or at the initiative of the investment firm, in respect of one or more transactions relating to financial instruments;". Del. Reg. 2017/565 Art 9(채택본): "A recommendation shall not be considered a personal recommendation if it is issued exclusively to the public." 즉 일반 정보와 공중 대상 권고는 투자자문이 아니다.
- **MAR 투자권고** `[확인]` (legislation.gov.uk UK 보존판. EUR-Lex 원문은 빈 페이지로 반환되어 `[차단]`. EU 원문과 문언이 같다고 보지만 변호사 확인 필요)
  - Art 3(1)(34) "information recommending or suggesting an investment strategy": (i) 애널리스트·투자회사 등이 "directly or indirectly, expresses a particular investment proposal", (ii) 그 밖의 자가 "directly proposes a particular investment decision in respect of a financial instrument"
  - Art 3(1)(35) "‘investment recommendations’ means information recommending or suggesting an investment strategy, explicitly or implicitly, concerning one or several financial instruments or the issuers, including any opinion as to the present or future value or price of such instruments, intended for distribution channels or for the public."
  - Art 20(1): "shall take reasonable care to ensure that such information is objectively presented"이고, 이해관계·이해상충을 공시해야 한다.
  - **적용범위 Art 2(1)**(EU 채택본): EU 규제시장·MTF·OTF 상품과, 이들의 가격에 의존하거나 영향을 주는 상품. Art 2(4)는 "in the Union and in a third country"의 행위를 포괄한다. 따라서 CME·Kalshi 계약만 언급하면 MAR 적용 가능성이 낮고, TTF 가스(ICE Endex)나 Euronext 밀을 언급하면 적용된다 `[불확실]`.
  - **Del. Reg. 2016/958** `[확인]`: Art 1(a) "expert"는 Art 3(1)(34)(ii)의 자로서 "who repeatedly proposes investment decisions in respect of financial instruments and who: (i) presents himself as having financial expertise or experience; or (ii) puts forward his recommendation in such a way that other persons would reasonably believe he has financial expertise or experience". 기상 전문성을 내세운 반복 권고는 해당할 위험이 있다. Art 3(1)(a) "facts are clearly distinguished from interpretations, estimates, opinions…", (d) "all projections, forecasts and price targets are clearly and prominently labelled as such, and the material assumptions made in producing or using them are indicated". Art 5(1) "Persons who produce recommendations shall disclose in their recommendations all relationships and circumstances…".
  - UK판 MAR와 2016/958에는 legislation.gov.uk에 "revoked by 2023 c. 29"(FSMA 2023)가 아직 반영 대기 중이라는 표시가 있다. FCA 규칙으로 대체되는 중이므로 시점 확인이 필요하다.
- **ESMA 공개성명(2026-07-03)** `[확인]`: "Where event contracts are financial instruments, they classify as derivatives." 기존 국가별 바이너리옵션 조치가 "prohibiting their marketing, distribution or sale to retail clients"를 정하고 있다. 비소매 대상이라도 투자회사 인가가 필요하다. 날씨는 별도로 언급하지 않았으나, C(10) 기후변수 파생상품이므로 날씨 이벤트 계약은 금융상품일 가능성이 높다 `[불확실]`.
- **회원국 도박 규제**
  - 프랑스 ANJ(2026-07-17 게시, 2026-07-16 차단 명령) `[확인]`: 폴리마켓 홈페이지의 실시간 배당 표시를 판촉 경로로 보았다. "Advertising, by any means whatsoever, for an unauthorized betting or gambling site is a criminal offense." 미인가 사이트의 배당률·환급률을 판촉 목적으로 공개 공유하는 행위에도 같은 벌금 **€100,000**이 적용된다. 정보·미디어 사업자에게 직접 관련된다.
  - 스페인(폴리마켓·칼시 일시 차단), 포르투갈·헝가리, 체코, 네덜란드(주당 €420,000 제재 경고) 등 `[snippet only]`
- **UK**
  - RAO art 54 `[확인]`: 신문·저널·정기간행물 또는 "regularly updated news or information service"의 서면 조언은 제외한다. 다만 그 간행물이나 서비스를 "taken as a whole and including any advertisements"로 보았을 때 주목적이 (a) art 53 조언이나 (b) 관련 투자를 사고팔도록 "leading or enabling persons"하는 것이 아니어야 한다. (2A) "Paragraphs (1) and (2) do not apply to advice which is a personal recommendation falling within article 53(1A)." (3)·(4) FCA 인증서는 "conclusive evidence"다.
  - FSMA s.21 `[확인]`: "A person ("A") must not, in the course of business, communicate an invitation or inducement to engage in investment activity". 인가자이거나 인가자의 승인이 있으면 예외(21(2)). 역외 커뮤니케이션도 "capable of having an effect in the United Kingdom"이면 적용된다(21(3)).
  - FPO art 20(journalists) `[확인]`: **non-real time 전용**. qualifying publication은 RAO art 54 유형이다. 작성자나 가족의 이해관계가 있으면 공시하거나 그런 시스템을 갖춰야 한다.
  - FCA Handbook PERG 7·8은 JS 렌더링 때문에 본문을 불러오지 못함 `[차단]`. 검색 요약상 PERG 7.4는 뉴스·정보 일반 제공은 advising이 아니라고 정리한다 `[snippet only]`.
  - UKGC 블로그(2026-02-04, Brad Enright) `[확인]`: 예측시장은 "current products would fall within the definition of a 'Betting Intermediary'"에 해당하고, "akin to … a 'Betting Exchange.'"라고 보았다. GB 무허가 사업자에 대해서는 "should take steps to ensure they are not targeting or transacting with consumers in Great Britain"이라고 했고, "There are criminal offences associated with operating without an appropriate licence here." 팁스터·제휴는 다루지 않는다.
  - FCA: 금융 결과형 예측시장은 2019년 4월 이후 바이너리옵션으로 소매 금지 대상이다. DP25/3과 2026년 9월 완화 검토 보도가 있다 `[snippet only]` (SBC News `[차단]` 403).
  - CAP Advice "Tipsters"(2025-05-22) `[확인]`: "must “proof” their advice with an independent body", "tipsters should make sure they can demonstrate that the odds their selections were tipped at remained available", "Opinions should not be presented as statements of fact." 수익이 보일 기간만 골라 제시하는 것은 금지된다. ASA 판정례로 Philip Murray("guaranteed" 수익 → 오인), Ian Bailey Racing, Tommo Racing(독립 검증 → 적합)이 있다 `[snippet only]`.
  - Ashurst Perkins Coie(2026-04-24) `[확인]`: 예측시장 내부정보는 Gambling Act 2005 s.42 "cheating"으로 다뤄질 가능성이 있으나 "largely untested ground"다. 발행 전 정보 유출이나 직원 거래 통제의 근거가 된다.

### 1.4 싱가포르

- **FAA 범위** (Allen & Gledhill, 2019-07-30 `[확인]`): 제2부칙 1항은 "advising others, either directly or through publications or writings"(investment product 관련), 2항은 "advising others by issuing or promulgating analyses or reports"다. **미국과 달리 비개인화 리포트도 FA 서비스 정의에 들어간다.**
- **MAS FAA FAQ (Updated 30 May 2025)** `[확인]`
  - Q11: 해외에서 인터넷으로 "intended to or likely to induce the public … in Singapore to use any financial advisory service"하면 "will be deemed to be acting as a financial adviser in Singapore" → 라이선스가 없으면 s.6(1) 위반
  - Q12(finfluencer): "general and non-personalised considerations on financial planning that are not tailored to an individual’s specific circumstances or objectives do not constitute financial advice." 2019 Guidelines의 2단계 테스트(①조언인가, ②업으로 하는가)
- **MAS 국회 답변(2025-11-04, Gan Kim Yong)** `[확인]`: 콘텐츠 크리에이터 5인의 1:1 coaching이 "recommendations to buy, sell or hold specific investment products"나 개인 맞춤 조언을 포함하면 위반 소지가 있다고 했다. 디지털광고 가이드라인은 2026년 3월 시행.
- **면제** (MAS FAQs on Exempt Persons, 2025-05-08 `[확인]`): FAR reg 27(1)(d)는 간행물·리포트를 통한 조언을 "to not more than 30 accredited investors on any occasion"으로 한정한다. 작업 전제였던 **"신문·정기간행물 발행인의 비맞춤 조언 면제"는 원문 확인 실패**다(sso.agc.gov.sg `[차단]` 403, 검색으로도 미확인). FAA §2에 "financial journalist"·"newspaper"(NPPA 준용) 정의가 있다는 점만 `[snippet only]`.
- CME 선물과 Kalshi 계약이 FAA "investment product"(SFA capital markets products 중 derivatives contracts)에 해당하는지는 원문 미확인 `[불확실]`.
- **Gambling Control Act 2022**
  - s.85 (lawplayer.com 비공식 미러 `[확인]`): "A person commits an offence if the person advertises any unlawful gambling." 벌금 $20,000 이하, "Strict liability applies". (3)항의 "advertises"에는 불법 도박이 이뤄지는 온라인 위치를 공중에게 알리는 것, 정보를 구하도록 권유하는 것, **이용 증가를 위해 정보를 주의 환기하는 것**, 이를 조장하는 활동 참여 등이 포함된다.
  - GRA 페이지 `[확인]`: "It is also an offence for any person in Singapore to participate in unlicensed remote gambling activities"(최대 $10,000·6개월). 운영자는 최대 $500,000·7년(재범 $700,000·10년). 2025-01-01부터 SPF가 차단 업무를 맡는다. 해외에서 SG 대상으로 하는 광고도 범죄라는 설명은 `[snippet only]`.
  - 폴리마켓 차단(The Block 2025-01-12 `[확인]`): GRA 경고문은 "is considered illegal", "may be subject to a $10,000 fine, 6 months in prison, or both", Singapore Pools가 "the only licensed online gambling provider"라고 안내한다.

### 1.5 교차 쟁점: 경마 예상지·팁 발행자가 합법을 유지하는 방식

- **발행자로 남는 조건 (Lowe·Taucher·KR §7③·MiFID Art 9 공통분모)**: ① 비개인화(모든 구독자 동일), ② 일방향, ③ 일반·정기 배포(시장 이벤트에 맞추지 않음), ④ 진정성(판촉·자기 포지션 홍보가 아님), ⑤ 거래 실행·주문 수령 없음.
- **발행자가 자문업자나 도박 판촉자로 바뀌는 지점**
  - 개인화: 고객 포지션·사정 반영, 1:1 답변(US 4.14(a)(9)(ii), KR §6⑦, SG 1:1 coaching, EU personal recommendation)
  - 양방향: 유료 고객과 온라인 의견 교환(KR §7③ 단서, 2024)
  - 성과 주장: 미실현·합산 수익률, "확실한 수익"(KR §101의2②, CAP Tipsters, 17 CFR 4.41)
  - 제휴 보수: 계좌·거래당 보수(US IB), 불법 도박 광고(SG s.85, FR ANJ, KR 국민체육진흥법 §26②3 유추)
  - "픽(picks)": 특정 상품·마켓 + 방향 제시(KR 유사투자자문, SG FA, EU MAR)
  - 배당 재게시: 미인가 예측시장 배당 공유(FR ANJ €100,000), 북메이커식 배당 표기(CFTC 2026-07-30)
- **고지문(disclaimer) 실무**
  - 법원·규제기관은 **실질**(개인화, 권유, 보수 구조)을 본다(Lowe, Taucher). 고지문만으로 면책된다는 판례는 이번 조사에서 확인하지 못함 `[미검증]`.
  - 다만 법정 문구는 반드시 넣어야 한다. KR 유사투자자문업자는 §101의3 3개 사항, 미국 CTA는 4.41(b) 가상성과 문구, 4.41(a)(3) 증언 고지를 따른다.
  - 약관으로 고의·중과실 책임을 면제하는 조항은 무효다(약관법 §7 1호).

---

## (D) 출처 목록

### 직접 연 페이지 `[확인]`
**한국**
- 국가법령정보센터 자본시장법 본문 (lsiSeq=285957, 시행 2026.11.13): https://www.law.go.kr/LSW/lsInfoR.do?lsiSeq=285957&chrClsCd=010202&urlMode=lsInfoP&efYd=20261113&ancYnChk=0 (본문 앞 약 20만 자만 읽음. 벌칙 조문 구간은 미확인)
- 국가법령정보센터 기상법 (lsiSeq=284327, 시행 2026.9.18): https://www.law.go.kr/LSW/lsInfoR.do?lsiSeq=284327&chrClsCd=010202&urlMode=lsInfoP&efYd=20260918&ancYnChk=0
- 국가법령정보센터 국민체육진흥법 (lsiSeq=286627): https://www.law.go.kr/LSW/lsInfoR.do?lsiSeq=286627&chrClsCd=010202&urlMode=lsInfoP&efYd=20260602&ancYnChk=0
- 국가법령정보센터 약관규제법 (lsiSeq=260021): https://www.law.go.kr/LSW/lsInfoR.do?lsiSeq=260021&chrClsCd=010202&urlMode=lsInfoP&efYd=20240807&ancYnChk=0
- 국가법령정보센터 표시광고법 (lsiSeq=268659): https://www.law.go.kr/LSW/lsInfoR.do?lsiSeq=268659&chrClsCd=010202&urlMode=lsInfoP&efYd=20250121&ancYnChk=0
- 국가법령정보센터 기상산업진흥법 메타정보만 (본문 미표시): https://www.law.go.kr/법령/기상산업진흥법
- 금융위원회 보도자료 (2024-08-13): https://www.fsc.go.kr/no010101/82887?curPage=86
- 정책브리핑, 금융위 "유사투자자문업 관련 투자자 피해를 예방합니다" (2026-04-22): https://www.korea.kr/news/policyNewsView.do?newsId=148963188
- 기상청 기상사업 등록 안내: https://www.kma.go.kr/kma/biz/biz_regist01.jsp
- 서울시 경제분야 누리집 (공정위 다크패턴 자료): https://news.seoul.go.kr/economy/archives/566114
- 뉴시스 Q&A (2025-02-13): https://www.newsis.com/view/NISX20250213_0003063585
- 법률신문, 화우 (2025-02-13): https://www.lawtimes.co.kr/news/articleView.html?idxno=205545
- 법률신문 판례해설 대법원 2017도13140 (2017-12-22, 법무법인 동인): https://www.lawtimes.co.kr/news/articleViewAmp.html?idxno=136513
- 위키트리 (2026-08-18): https://www.wikitree.co.kr/articles/1153222
- 뉴스1/다음 (2026-08-19): https://v.daum.net/v/qGHcgsqFZo
- 블록미디어 칼럼, 정승만 변호사 (2026-09-16): https://www.blockmedia.co.kr/archives/1140466
- korea.legal 정보통신망법 §44의7 (비공식 미러): https://korea.legal/wiki/%ec%a0%95%eb%b3%b4%ed%86%b5%ec%8b%a0%eb%a7%9d-%ec%9d%b4%ec%9a%a9%ec%b4%89%ec%a7%84-%eb%b0%8f-%ec%a0%95%eb%b3%b4%eb%b3%b4%ed%98%b8-%eb%93%b1%ec%97%90-%ea%b4%80%ed%95%9c-%eb%b2%95-7/

**미국**
- 7 USC §1a (Cornell LII): https://www.law.cornell.edu/uscode/text/7/1a
- 17 CFR 4.14 (Cornell LII): https://www.law.cornell.edu/cfr/text/17/4.14
- 17 CFR 4.41 (Cornell LII): https://www.law.cornell.edu/cfr/text/17/4.41
- 18 USC §1084 (Cornell LII): https://www.law.cornell.edu/uscode/text/18/1084
- Lowe v. SEC, 472 U.S. 181 (Cornell LII): https://www.law.cornell.edu/supremecourt/text/472/181
- Taucher v. Born 요약 (Cadwalader, FindLaw 게재): https://corporate.findlaw.com/litigation-disputes/cta-registration-requirement-is-unconstitutional-prior-restraint.html
- CFTC DMO/MPD "Misleading or Deceptive Practices" (2026-07-30): https://www.cftc.gov/media/14461/MisleadingDeceptivePractices073026/download
- Holland & Knight (2026-08-28), 9th Cir.: https://www.hklaw.com/en/insights/publications/2026/08/ninth-circuit-upholds-state-and-tribal-authority-over-sports-related-event-contracts
- The Block (2026-09-26), 6th Cir.: https://www.theblock.co/news/regulation/2026-09-26-kalshi-loses-appeal-over-ohio-and-tennessee-sports-betting-laws-widening-circuit-split-416937
- Ifrah Law (2026-08-17): https://www.ifrahlaw.com/ifrah-on-igaming/advertising-prediction-markets-the-cftc-just-sent-a-clear-message-to-affiliates/
- Gibson Dunn (2026-02, 2026-03-11 업데이트), FTC negative option: https://gibsondunn.com/ftc-restarts-negative-option-rulemaking-after-eighth-circuit-vacatur-enforcement-under-rosca-continues/
- Barnes & Thornburg (2025-07-07), CA ARL: https://btlaw.com/en/insights/alerts/2025/california-expands-automatic-renewal-law-new-requirements-now-in-effect

**EU / UK**
- MAR Art 2 (EU 채택본): https://www.legislation.gov.uk/eur/2014/596/article/2/adopted
- MAR Art 3 (UK판): https://www.legislation.gov.uk/eur/2014/596/article/3
- MAR Art 20 (UK판): https://www.legislation.gov.uk/eur/2014/596/article/20
- Del. Reg. 2016/958 목차·Art 1·3·5: https://www.legislation.gov.uk/eur/2016/958/contents , .../article/1 , .../article/3 , .../article/5
- Del. Reg. 2017/565 Art 9 (채택본): https://www.legislation.gov.uk/eur/2017/565/article/9/adopted
- MiFID II Art 4 · Annex I: https://www.legislation.gov.uk/eudr/2014/65/article/4 , https://www.legislation.gov.uk/eudr/2014/65/annex/I
- RAO art 54: https://legislation.gov.uk/uksi/2001/544/article/54
- FSMA s.21: https://www.legislation.gov.uk/ukpga/2000/8/section/21
- FPO art 20: https://www.legislation.gov.uk/uksi/2005/1529/article/20
- ESMA (2026-07-03): https://www.esma.europa.eu/press-news/esma-news/esma-reminds-firms-existing-rules-and-obligations-under-binary-option-measures
- ANJ (2026-07-17): https://anj.fr/promotion-illegal-gambling-services-blocking-polymarket-website
- UK Gambling Commission 블로그 (2026-02-04): https://www.gamblingcommission.gov.uk/blog/post/prediction-markets-heres-what-you-need-to-know
- Ashurst Perkins Coie (2026-04-24): https://www.ashurstperkinscoie.com/en/insights/prediction-markets-in-the-uk-gambling-and-insider-information/
- CAP AdviceOnline "Tipsters" (2025-05-22): https://asa.org.uk/advice-online/betting-and-gaming-tipsters.html

**싱가포르**
- MAS FAA FAQs (Updated 30 May 2025, PDF): https://www.mas.gov.sg/-/media/mas/regulations-and-financial-stability/regulations-guidance-and-licensing/financial-advisers/faq/faqs-on-financial-advisers-act-financial-advisers-regulations-notices-and-guidelines.pdf
- MAS FAQ 안내 페이지: https://www.mas.gov.sg/regulation/faqs/faqs-on-financial-advisers-act-financial-advisers-regulations-notices-and-guidelines
- MAS FAQs on Exempt Persons (2025-05-08, PDF): https://www.mas.gov.sg/-/media/mas-media-library/regulation/faqs/cmi/faqs-on-exempt-persons/sfa-and-faa-faqs-on-exempt-persons.pdf
- MAS 국회 답변 (2025-11-04): https://www.mas.gov.sg/news/parliamentary-replies/2025/content-creators-providing-unlicensed-financial-advice
- MAS 2025 광고 규정 개정안 Annex A (열었으나 발행인 면제 관련 내용 없음): https://www.mas.gov.sg/-/media/cp-financial-advertisement-reg-2025/annex-a--draft-financial-advisers-amendment-regulations.pdf
- Allen & Gledhill (2019-07-30): https://www.allenandgledhill.com/sg/publication/articles/12350/mas-issues-guidelines-on-provision-of-financial-advisory-service
- GRA 불법 원격도박: https://www.gra.gov.sg/harm-minimisation/unlawful-remote-gambling-activities
- GCA 2022 s.85 (lawplayer 비공식 미러): https://lawplayer.com/sg/article/GCA2022/85
- The Block (2025-01-12), SG 폴리마켓 차단: https://www.theblock.co/news/ecosystems/2025-01-12-singapore-bans-polymarket-amid-national-crackdown-on-online-gambling-sites-334175

### 검색 요약만 본 항목 `[snippet only]`
- 형법 §246·§247 문언 (로톡, albup 등 법률 블로그)
- 전자상거래법 시행령 입법예고안(유료 전환 14일) 보도
- CFTC NPRM "Prediction Markets; Public Interest Determinations" (FR 2026-06-12, https://www.govinfo.gov/content/pkg/FR-2026-06-12/html/2026-11854.htm 및 Katten·GT·Skadden 등 alert)
- 3순회 NJ 판결 (2026-04-06, The Block·Bloomberg Law), NJ 상고허가 신청 (2026-09-02, NPR 계열·Bloomberg Law)
- D.D.C. Kalshi 승소 (2026-02-06), CFTC 2024 제안 철회
- FTC 규칙 무효화 일자 2025-07-08 (Jones Day 2026-05, BCLP 등)
- FCA 바이너리옵션 금지·DP25/3·2026-09 완화 검토 보도 (gambling.com, cointelegraph 등)
- 스페인·포르투갈·헝가리·체코·네덜란드 폴리마켓 조치
- Taucher 이후 CFTC 규칙 개정 경위 (Institute for Justice, DOJ)
- SG GCA s.85 벌칙 상세 (Legal 500 가이드), MAS 2019 Guidelines 세부
- 금융위 2024 개정의 신고불수리 사유 확대 부분
- 폴리마켓의 QCX 인수 (2025-11)

### 차단·미수신 `[차단]` (재시도·우회 안 함)
- ecfr.gov: unblock.federalregister.gov로 리다이렉트 (Cornell 미러로 대체)
- supreme.justia.com, law.justia.com: 403
- sso.agc.gov.sg (FAA·GCA 원문): 403
- eur-lex.europa.eu: 빈 콘텐츠 반환 (legislation.gov.uk로 대체)
- handbook.fca.org.uk (PERG 7·8): JS 렌더링으로 본문 없음
- sbcnews.co.uk: 403
- law.go.kr: curl 경로에서 터널 끊김이 간헐적으로 발생 (WebFetch로 대체). 형법·전자상거래법·정보통신망법 원문은 미수신.
