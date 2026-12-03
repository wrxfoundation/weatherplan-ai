# DePIN 영업 현황판 (12/3)

wellbian DePIN(기기 · 데이터) 쪽 가망 리스트를 한 화면에서 — 갈래 10 × 단계 9 지도 · 회사 목록(펼치면 조사 내용 · 공식 창구 · 확인 수준 · 연락 전 다섯 가지 점검 · 단계/다음 할 일/후속일/메모 고치기) · 확인 · 결정 · **기업 제휴 제안 — 컨택 리스트**(회사별 소개서 「슬라이드 열기」 · PDF).

- 화면: https://claude.ai/artifact/LK8PsULktZY4yLFCeEUxUP (비공개 — 기록은 아티팩트 db `orgs` · `queue` · `log` · `files` 에만)
- 국내 영업 현황판(`../kr-sales-board/`)과 **같은 화면 코드**에서 갈래 · 문구만 바꾼 판이다. 국내 총판 · 대리점 · 기관 납품 · 지수 회사는 국내판에 그대로 둔다.

## 갈래

매장 · 프랜차이즈 / 방문 · 생활 인프라 · 보안 / 결제 · 포인트 · 플랫폼 / 공공 · 돌봄 / AI · 데이터 · 헬스케어 / 렌탈 · 구독 / 통신 · 스마트홈 · 아파트 / 가전 · 에너지 / 해외 유통 · DePIN / 일본

- 순서 = 기업 트랙 전략 우선순위(12/3 — 1 매장 · 2 보안 · 3 결제 단말 · 공동 4 포인트 · 공공 돌봄, `content/enterprise-strategy-matrix-1203.html`).
- **환기 · 공조 가전은 넣지 않는다** — 직접 경쟁(12/3 서우). `seed.py` 의 `DROP`(힘펠 · 경동나비엔 · 귀뚜라미 · 오텍캐리어)이 조사 노트에 있어도 건너뛴다. 이미 넣었던 4곳은 12/3 현황판 기록에서 지웠다(바뀐 기록 한 줄).

## 만드는 법

```
python3 -I scripts/from-kr.py                       # 국내판 public/index.html → 이 판 public/index.html (바꿀 자리가 사라지면 MISS 로 멈춤)
python3 -I scripts/seed.py <출력 폴더> [국내판 seed.json] [제휴 콘솔 config.json] [소개서 파일 id JSON]
```

- `seed.py` 가 읽는 것: `research_notes/DePIN 가망 리스트/`(corp5 · corp_home · data_public · coffee JSON) · `reports/DePIN 하드웨어 리셀러 유통사 리스트.md` · `reports/GEODNET Aethir 유통망과 컨택 창구.md` · `reports/WeatherXM 유럽 유통사 심층 조사.md` · `reports/일본 진출 컨택과 협업 지도.md`(3장 카드 — 3.2.1 · 3.6 기존 영업처는 넣지 않음).
- 국내판에 같은 회사가 있으면 「국내판에도 있음」(kr) 표시, 제휴 콘솔 제외 목록과 겹치면 넣지 않는다. 조사 갈래 둘에 같은 회사가 나오면 처음 것에 두 번째 각도를 「다른 갈래 조사」로 덧붙인다.
- 화면 낱말 규칙: 「본부장 확인」 → 「케이웨더 내부 확인」, 「학교장터」 → 「학교 조달」로 바꿔 넣는다(`seed.py` 의 WORDS).
- 12/3 db: 처음 75곳 + 조사 셋(대기업 · 플랫폼 · 스마트홈 40 · 데이터 · 공공 40 · 커피 8 — 같은 회사 5곳 합침) 83곳 = 158곳. 이미 있는 기록은 건드리지 않고 새 기록만 넣었다.
- 출발 기록 · 소개서 파일 id 는 저장소 밖(scratch). db 에는 `ArtifactData batch`(50건씩)로 넣었다.
- 기업 제휴 소개서: `depin/tools/enterprise-deck/` 에서 PDF · 슬라이드 보기 자료(`viewdata.py`)를 뽑아 이 아티팩트에 올리고 회사 기록 `deck.blob` · `deck.view` 로 가리킨다.

## Vercel 판

국내판 묶음 스크립트(`../kr-sales-board/scripts/build.js`)에 이 판 `public/index.html` 을 끼워 같은 방식으로 묶을 수 있다(로컬 점검 12/3 — 목록 · 소개서 카드 · 슬라이드 열기 · 화면 오류 0). 배포는 서우가 원할 때.
