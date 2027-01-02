# 영문판 쓰는 법

영문판은 한국어 글을 그대로 둔 채 옆에 얹는다. 영어 글은 `src/en/docs/<slug>.mjs` 하나씩이고, 갈래 · 장르 · 그림 · 날짜 · 출처 주소는 한국어 글(`src/docs/<slug>.mjs`)의 것을 그대로 쓴다. 영어 파일에는 글만 적는다.

## 만들기

```
node build.mjs --html && node build-en.mjs --html   # preview/en/
node build.mjs && node build-en.mjs                 # www/en/ (주소는 /en, /en/<slug>)
node show-en.mjs <slug> …         # 옮길 글을 영어 파일 차례로 짧게 보여 준다
node check-en.mjs [slug]          # 한국어 글과 한 줄씩 맞는지
node check-en.mjs --nums [slug]   # 숫자가 다르게 적힌 줄을 뽑아 준다. 읽고 가린다
node check-en.mjs --stamp         # 다 옮긴 뒤, 지금의 한국어 글을 기준으로 적어 둔다
```

`build-en.mjs` 는 `build.mjs` 가 만든 결과에 `en/` 폴더를 더하고, 한국어 쪽에 EN 단추와 검색용 언어 표시(hreflang)를 끼운다. 원본 파일은 고치지 않는다. 한국어 글이 나중에 바뀌면 「옮긴 뒤에 한국어 글이 바뀜」이라고 알려 준다. 그때 영어 글을 맞추고 `--stamp` 를 다시 돌린다.

영어로 없는 쪽(지도 · 달력 · 예측게임 · 재난 체험 · 기록 따위)의 EN 단추는 영어 첫 화면으로 간다.

## 파일 꼴

`title hook lead tags place names alt key keyLabel facts days body tail src`, `--stamp` 가 적는 `stamp` 와, 따온 말(`>`)이 있으면 `quotes`.

- `facts` `days` `src` 는 한국어 글과 수와 차례가 같다. `days` 는 글만, `tail` 도 글만 적는다.
- `body` 는 **빈 줄을 뺀 줄 수, 줄의 종류, 줄마다의 각주 번호가 한국어 글과 같다.** 문장은 영어답게 다시 쓰되 줄을 넘나들지 않는다. 막대 값과 그림 이름도 같다.
- `tags` 는 한국어 글과 수와 차례가 같다. 두 편이 넘게 쓰는 꼬리표는 `src/en/tags.mjs` 에 영어가 정해져 있다.
- `#bars 제목 | 단위` 의 단위도 영어로(`명` people, `편` articles, `도` °C). `#cmp` `#lab` `#fig` 의 첫 이름은 그대로 두고 이름표와 설명만 옮긴다.
- 연결은 늘 이름표를 붙인다: `[[slug|label]]`. 아직 영어로 없는 글이면 저절로 글자만 남고, 그 글이 영어로 생기면 이어진다.
- `#fig` 그림의 글자는 `src/en/figs.mjs` 에 더한다. 빠뜨리면 빌드가 멈춘다.
- 현상 글의 원리 그림(`src/figs-more`, 이름이 `x-` 로 시작)은 `src/en/figs-more.mjs` 에 더한다. 영어가 길어 겹치면 글자 뒤에 `~s11`(크기) · `~x8`(옆으로) · `~y-4`(아래위로)를 붙인다. 이름표 바탕과 그림 밖으로 나가는 글자는 `figs-fit.mjs` 가 맞춘다.
- 소제목: 개요 Overview · 이야기 The story · 여담 Side notes · 연표 Timeline · 논란 Open questions · 숫자로 보기 By the numbers.

## 말투

- 미국 영어. 개요와 설명은 담담하게, 「이야기」는 옆에서 들려주듯이. 짧은 문장, 쉬운 낱말.
- 한국 독자가 아는 것을 모르는 사람이 읽는다. 왕조 · 지명 · 물건은 처음 나올 때 한마디로 풀어 준다. 푸는 말은 사실이 확실한 것만 짧게.
- 단위는 미터법 먼저, 괄호에 야드파운드법: `560 km (350 miles)`. 날짜는 `June 3, 1944`.
- 긴 줄표(—, –)와 부풀리는 말은 쓰지 않는다. 「가장 · 최초」는 한국어 글과 출처에 있는 만큼만.
- 사람이 숨진 대목은 한국어 글처럼 담담하게.
- 성별을 글이나 출처에서 알 수 없는 사람은 they 로 적는다.
- 한국어 이름은 널리 쓰는 영어 적기를 따른다(Jang Yeong-sil, Bong Joon-ho). 원어는 꼭 필요할 때만 괄호에 한 번.

## 따온 말

`quotes` 에 영어 원문 그대로면 `'original'`, 다른 말에서 옮겼으면 `'translated'`, 섞였으면 `'mixed'` 라고 적는다.

영어로 말했거나 쓴 것은 **한국어에서 되옮기지 않는다.** 출처를 열어 원문 그대로 적는다. 원문을 확인하지 못하면 따옴표를 떼고 `>` 줄 안에서 간접 화법으로 풀어 쓴다(He said that …). 다른 말에서 옮긴 것은 말한 사람 뒤에 `(translated)` 를 단다. 줄인 자리는 […]. 한국어로 한 말은 옮겨도 되지만 뜻을 넘지 않는다. 작품의 대사와 가사는 옮기지 않는다.

## 출처 이름

영어 출처는 원래 제목으로, 한국어 출처는 제목을 영어로 풀고 끝에 `(in Korean)`.

## 자주 나오는 말

| 한국어 | 영어 |
|---|---|
| 기상청(한국) | Korea Meteorological Administration, 다시 나오면 KMA |
| 세계기상기구 | World Meteorological Organization, WMO |
| 조선 · 고려 · 신라 | Joseon period (1392 to 1910) · Goryeo period (918 to 1392) · Silla. 괄호는 처음 한 번만 |
| 『조선왕조실록』 · 『세종실록』 | Annals of the Joseon Dynasty · Annals of King Sejong |
| 장마 | the summer rainy season (jangma) |
| 꽃샘추위 · 삼한사온 | 뜻을 먼저 쓰고 괄호에 로마자 |
| 미세먼지 · 황사 | fine dust (PM10, PM2.5) · yellow dust |
| 열대야 | tropical night |
| 온돌 · 한옥 · 마당 | ondol underfloor heating · hanok, a traditional Korean house · courtyard |
| 동해 · 서해 · 남해 | East Sea · Yellow Sea · the south coast 또는 South Sea |
| 임진왜란 · 병자호란 | Japanese invasion of 1592 · Manchu invasion of 1636 |
| 초속 30m | 30 m/s (67 mph) |
| 음력 | lunar calendar |
| 리 · 자 · 치 | 한국어 글이 미터로 푼 값을 쓰고 원래 단위는 ri, ja, chi |

사람 이름은 본인이 쓰거나 언론이 널리 쓰는 적기를 먼저, 없으면 국어의 로마자 표기법. 성을 앞에 둔다. 외국 이름과 땅 이름, 작품 이름은 음을 되살리지 말고 출처에서 원래 철자를 찾아 적는다.

## 틀리기 쉬운 것

- 조 · 억 · 만: 1조 trillion, 1억 100 million, 1만 10,000. `--nums` 로 꼭 본다.
- 나이는 한국어 글이 적은 대로. 세는나이라고 적혀 있으면 by Korean reckoning.
- 한국어 글은 주어를 자주 뺀다. 누가 했는지 모르겠으면 앞 문장과 출처를 보고, 그래도 모르면 수동태로 둔다. 짐작으로 채우지 않는다.
- 「~라고 한다」 「~로 보인다」의 거리를 살린다: is said to, appears to. 단정으로 바꾸지 않는다.
- 낱말 놀이로 된 제목은 뜻이 통하는 다른 제목으로 바꾼다.
- 옮기다가 한국어 글이 틀린 것 같으면 영어만 다르게 쓰지 말고 적어 두었다가 알린다.
