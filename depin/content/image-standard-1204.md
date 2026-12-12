# 덱 그림 표준 — Recraft 판 (12/4 · 샘플 2 채택)

서우 12/4: 「이미지가 표준화해 주고, 이미지가 너무 사이버틱해서 리크래프트 사용해서 재제작해 볼래? 샘플 3개만 뽑아 보고」.
지금까지 덱 그림(GPT Image 2.6 · 은색 금속 + 남보라 빛 띠)은 빛나는 선 · 금속 광택 때문에 「사이버틱」하다는 판단 → 같은 덱 색(흰색 · 옅은 하늘 · 페리윙클 · 파랑 #2F45D0) 안에서 빛 · 금속을 빼고 낮빛 · 무광 파스텔로.

## 표준(모든 그림에 같게)

| 항목 | 값 |
|---|---|
| 모델 | Higgsfield `recraft_v4_1` · `model_type: utility`(정돈 · 예측 가능) · 2k |
| 비율 · 구도 | **1:1 · 가운데 · 사방 넓은 여백 · 둥근 옅은 받침 위 아이소메트릭 3/4 시점** — 표지 · 카드 · 배경 장식 어디든 같은 그림을 배치만 바꿔 씀(표지는 16:9 판에 오른쪽으로 앉힘) |
| 색 | `colors` = #FFFFFF · #EEF2FB · #D6DFF5 · #A9BBEC · #6F86DE · #2F45D0 (짙은 남색은 빼서 대비를 낮춤) |
| 빛 · 재질 | 부드러운 낮빛(diffuse daylight) · 옅은 그림자 · 무광 |
| 바탕 | 흰 바탕으로 뽑은 뒤 슬라이드 바탕색 #F3F5FB 를 곱해 맞춤(Recraft `background_color` 는 반영되지 않았음) |
| 넣지 않는 것 | 빛 · 네온 · 빛 띠 · SF 느낌 · 글자 · 로고 · 사람 · **우리 측정기**(기업 덱 규칙) |
| 문구 틀 | 「Soft pastel 3D illustration, centered, entire subject fully inside the frame with wide empty margin on all sides, plain white background. ⟨장면⟩. Isometric three-quarter view, gentle diffuse daylight, soft ambient occlusion shadows, matte materials in white, pale blue and periwinkle. Calm and friendly. No glow, no neon, no sci-fi, no text, no logos, no people.」 |

## 샘플 셋(3차에 고름)

1. 동네 — 가정(거실 단면 · 청정기) · 가게(줄무늬 차양) · 2층 사무실, 점선 길 → 표지 · 세 갈래 장
2. 렌탈 관리 — 정수기 · 원통 청정기 · 침대(매트리스) + 점검표 → 시장 · 코웨이가 가진 것 장
3. 집 안 공기 — 거실 상자 단면 · 소파 · 화분 · 청정기 · 살짝 연 창으로 들어오는 바람 → 빈칸 · 고객 혜택 장(3번만 선이 있는 그림체 — 전부 바꿀 때 「no outlines」를 넣어 맞춤)

거친 것: 1차 `standard` + 짙은 남색 포함 → 대비가 세고 표지 장면 잘림. 2차 색만 옅게 → 여전히 잘림 · 가전 모양 어색. 3차 `utility` + 1:1 가운데 고정 → 채택 후보. 크레딧 약 72(9장 × 8).

## 채택 — 샘플 2(12/4 서우 「이 샘플 질감이 좋다」)

서우가 샘플 2(렌탈 관리)를 골랐다 → 그 그림체를 표준으로: **가는 짙은 외곽선 + 부드러운 그라데이션 음영**. 위 문구 틀의 첫 구절을 바꿔 쓴다.

- 문구 틀(채택판): 「Soft pastel 3D illustration with fine thin dark outlines on every edge and smooth soft gradient shading, centered, entire subject fully inside the frame with wide empty margin on all sides, plain white background. ⟨장면⟩. Isometric three-quarter view, gentle diffuse daylight, matte materials in white, pale blue and periwinkle. Calm and friendly. No glow, no neon, no sci-fi, no text, no logos, no people.」(숫자가 생길 만한 장면은 「no numbers」 추가)
- 모델 · 비율 · 색 · 바탕 곱하기 · 넣지 않는 것은 위 표 그대로
- 코웨이 덱(https://claude.ai/artifact/8ReegDkWHAZo9kfWMF1Yzn)에 적용: 새로 뽑은 여섯 — 표지(두 층 집 단면 · 16:9 판 오른쪽) · 요약(이어진 집들과 데이터) · 세 갈래(가정 · 매장 · 사업장 길) · 원칙(방패) · 시범(계단과 깃발) · 부탁(집 단면) + 샘플에서 그대로 둘 — 시장(샘플 2 렌탈 관리) · 빈칸(샘플 3 집 안 공기)
- 그림 파일 · 작업 ID 는 저장소 밖(덱 자산)

## 강조 패널 질감 — 그레인(12/4 시도 → 같은 날 뺌)

**쓰지 않는다**(12/4 서우 「그레인 효과는 별로네 · 롤백 제거하자」 → 코웨이 덱 Slides 13판에서 그림 태그 · CSS 를 모두 걷어 원래 단색으로). 다시 꺼낼 때를 위해 시도한 값만 남김 — 서우가 보낸 참고(달빛 안개 그라데이션 + 입자감)를 덱 색 그대로 옮긴 것. 그레인 자산 한 장은 덱 자산에 남아 있음(지우지 않음).

| 칸 | 값 |
|---|---|
| 파란 카드(`.card.blue`) | 세로 그라데이션 #283CB8 → #3E56DA → #2A3DB8 |
| 머리띠(`.bar`) | 가로 #0B1332 → #1C2659 → #0B1332 · 그레인 55% |
| 아래 띠(`.band`) | 가로 #10173F → #252F6B → #10173F |
| 그레인 | 512×512 투명 PNG(흰 · 검은 점, 알파 = min(60, |가우스|×20)) 한 장을 자산으로 올리고, 패널 여는 태그 바로 뒤에 `<img class="grain">`(절대 위치 · 패널 가득 · `object-fit: cover`) — Slides 는 CSS `url()` 배경을 버리므로 그림 태그로 얹는다 |

## 패널 뒤 블러(12/4 채택)

서우 12/4 「뒤에 배경과 겹쳐지는 패널은 뒤 배경 이미지가 좀 뭉개지게 블러 효과로」. Slides 는 `backdrop-filter` 를 버리므로(형식 문서) **그림에 미리 굽는다**.

| 칸 | 값 |
|---|---|
| 도구 | `tools/enterprise-deck/deco_rects.js`(intro.py 로 만든 한 장짜리 HTML 에서 `.deco` 와 반투명 카드 · 칩 자리를 잼 → `img/deco-rects.json`) → `deco_blur.py`(→ `img/out/deco-<장>.jpg` · `img/deco-blur.json` 에 원본 이름 · 새 자산 id) |
| 블러 | 가우스 14px(표시 기준) · 파일은 표시 크기 × 1.5 · 패널 둥근 모서리 그대로 마스크 · 패널 밖은 원본 그대로 |
| 대상 | `.deco ~ .row/.grid3/.grid2/.flow > .card` · `.chips > .chip` 가운데 배경이 반투명(rgba)인 것 — 겹치지 않는 장은 0장(그대로) |
| 순서 | 구운 그림을 덱 자산으로 올리고 `.deco` src 만 바꾼다. 다시 구울 때는 `deco-blur.json` 의 원본으로 돌아가 다시 잰다 |
| 한계 | 패널 자리는 브라우저 배치 기준 — Slides 화면과 몇 px 어긋날 수 있음 |

적용: 토스페이먼츠 · 요아정 · 디저트39 · 골프존 덱(각 요약 · 세 가지 방식 · 원칙 · 시범) · 외식인 덱(요약 · 세 방식 · 원칙 · 시범) · 코웨이 덱(요약 · 시장 · 세 갈래 · 원칙 · 시범) · 소개 덱(요약 · 이미 일상 · 흐름 · 쓰임 · 원칙 · 네 걸음, Slides 28판) · 기업 마스터 덱(9장, Slides 26판).
- 업체별 제안 7곳은 그림(`.pic`)이 패널과 겹치지 않아 그대로(겹침 0).
- 마스터 덱의 회사별 5판: `build.py` 가 `img/deco-blur.json` 의 새 자산 id 를 읽고, `node deco_rects.js <덱> <판> img/deco-rects-<판>.json` → `deco_blur.py <덱> <판>` 이 패널 자리가 마스터와 다른 장(회사별 요약 · 04 맞춤 장)만 `deco-<판>-<장>.jpg` 로 따로 구워 회사별 HTML 에 넣는다 → `pdf.js` → `viewdata.py`(한글 파일 이름 허용). 현황판(LK8P)에 그림 16장 · PDF 5 · 보기 5를 올리고 회사 기록 5곳의 deck.blob · view 를 바꿈.

## 표지 포인트 색(12/4 밤 채택)

서우 12/4: (요아정 · 골프존 표지를 보고) 「약간의 포인트로 컬러감이 배합되는 게 좋네 · KTis 랑 외식인 FC다움 먼저 적용해 봐」 → 「좋네 · 다른 표지들도 이렇게 넣어 봐」.

| 칸 | 값 |
|---|---|
| 방법 | 확정 Recraft 원본(1:1 · 2k)을 **Seedream 5.5 편집**(`seedream_5_5` · 2k · 1:1)에 넣어 구도 · 선 · 음영 · 바탕은 그대로, 작은 물건 2~3곳에만 색을 얹는다(편집 2장 뽑아 고름) |
| 색 | 잎 초록 · 테라코타 · 토마토 빨강 · 겨자 노랑 · 코럴 · 황금빛 갈색(빵) — 장면 안 물건의 제 색만. 벽 · 바닥 · 받침 · 건물은 흰색 · 옅은 하늘 · 페리윙클 그대로 |
| 문구 틀 | 「Edit this illustration. Keep everything exactly the same: composition, camera angle, every shape and object, fine dark outlines, soft gradient shading, plain white background and the white / pale blue / periwinkle palette. Do not move, add or remove anything except what is described here. Add just a few small accent colors, like a calm children's picture book: (1) ⟨…⟩ (2) ⟨…⟩ (3) ⟨…⟩. Everything else stays white, pale blue and periwinkle. Matte, soft daylight. No glow, no neon, no text, no logos, no numbers, no people.」 |
| 앉히기 | 같은 자리 · 크기(860px · (1040,125), 곱하기 #F3F5FB) — 바탕 가까운 화소(차이 4~12)는 슬라이드 바탕색으로 부드럽게 눌러 이음매를 없앰. 코웨이는 1040px · (840,20) · 곱하기 없음(원본 바탕이 이미 #F3F5FB) |
| 넣은 것 | KTis(화분 초록 · 테라코타 화분 · 선반 그릇에 빨강 · 노랑 음식 · 식탁 샐러드 · 주황 접시) · 외식인(빵 황금빛 · 문 옆 작은 화분 둘 · 식당 식탁 빨강 · 주황 음식) · 토스플레이스(옷걸이 옷 코럴 · 겨자 · 카페 화분과 주황 컵 · 계산대 사과 · 오렌지 바구니) · 디저트39(케이크 위 딸기 · 크림 · 분홍 케이크 · 선반 파스텔 마카롱 · 화분 초록) · 코웨이(집 안 화분 · 코럴 깔개 · 가게 문 옆 화분 · 진열창 과일) |
| 그대로 | 요아정(과일 그릇) · 골프존(초록 화면)은 처음부터 포인트 색이 있어 그대로 — 이번 기준의 본보기 |
| 소개 · 마스터 덱(같은 날 서우 「소개 덱 · 마스터 덱도」) | 예전 은빛 그림체(16:9 통짜 배경)라 Seedream 5.5 에 16:9 로 넣고, 결과를 원본에 **바뀐 곳만** 얹음(원본과 차이 > 18 인 화소 → 15px 넓혀 6px 흐리게 한 가면) — 구름 · 점 지도 · 빛은 원본 그대로. 소개(동네 나무 초록 · 가게 차양 코럴 · 창가 꽃상자) · 마스터(층마다 화분 · 코럴 안락의자와 둥근 깔개 · 위층 탁자에 오렌지). 마스터는 회사별 5판 PDF · 보기를 다시 만들어 현황판(LK8P)에 올리고 회사 기록 5곳 deck.blob · deck.view 를 바꿈 |

## 표지 큰 글자 「아끼고 − · 벌고 +」(12/5 채택)

업체별 전용 덱 표지는 말풍선 대신 조형물 뒤 큰 글자 — 조형물만 오린 투명 PNG(`tools/enterprise-deck/cut.py`) 위에 그림을 두고, 그 뒤 층에 「아끼고 −」(위) · 「벌고 +」(아래, 조형물 아래 끝과 살짝 겹침) 236px · #DCE2F6 한 톤(`tools/enterprise-deck/cover_typo.py`). 아이콘은 쓰지 않는다(서우 「마이너스 플러스로 심플하게」). 기록 `content/four-pitch-1204.md` 끝.

## 다음

새 덱을 만들 때 표준 순서: intro.py(또는 build.py) → deco_rects.js → deco_blur.py → 구운 그림 올리고 `.deco` src 교체 → pdf.js. 샘플 파일은 저장소 밖.
