# 덱 그림 표준 — Recraft 판 (12/4 · 샘플 단계)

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

## 다음

서우가 톤을 고르면 코웨이 덱 그림 전부(표지 · 요약 · 세 갈래 · 시장 · 원칙 · 시범 · 부탁)를 이 표준으로 다시 뽑아 바꾼다. 소개 덱 · 업체별 제안까지 넓힐지는 따로 정한다. 샘플 파일은 저장소 밖.
