// 갈래 · 지역 · 문서 목록(slug 는 주소라서 바꾸지 않는다)
export const CHECKED='2026-12-22';
export const CATS={record:'기록',disaster:'재해',phenomenon:'현상',forecast:'관측과 예보',history:'역사',people:'인물',culture:'문화',story:'작품 속 날씨'};
export const CATNOTE={record:'가장 덥고, 춥고, 많이 내린 곳',disaster:'하늘이 바꿔 놓은 하루',phenomenon:'왜 그런 일이 생길까',forecast:'내일 날씨를 알아내려던 사람들의 도구',history:'전쟁과 흉년을 가른 날씨',people:'하늘을 들여다본 사람들',culture:'날씨가 남긴 음식과 노래와 풍습',story:'영화와 드라마와 소설을 움직인 비와 눈과 바람'};
// 장르: 갈래(무엇에 관한 글)와 따로, 어떤 맛으로 읽히는지. 문서마다 genre:[첫 장르, 곁 장르] 하나나 둘
// odd 는 글에 적지 않는다: 「황당한 실화」 태그가 달린 글에 build.mjs 가 곁 장르로 붙인다
export const GENRES={odd:'황당한 실화',really:'정말일까',mystery:'추리',wonder:'신비',horror:'공포',suspense:'긴박',tragedy:'비극',war:'전쟁',adventure:'모험',people:'인생',discovery:'발견',folk:'풍속',crime:'범죄와 재판',love:'사랑과 감동',future:'앞으로의 날씨',home:'집과 옷',whatif:'만약에 날씨',taste:'날씨가 만든 맛',joseon:'조선의 이상한 하늘'};
export const GENRENOTE={really:'다들 그렇다던 날씨 이야기를 자료로 따져 본다',future:'다음 세대가 만날 하늘',home:'날씨에 맞춰 짓고 입은 것들',whatif:'하나만 바꾸면 하늘은 어떻게 될까',taste:'바람과 서리와 안개가 들인 맛',joseon:'옛 기록에 적힌 기이한 하늘',crime:'날씨가 증인으로 불려 나온 날',love:'비와 눈이 이어 준 사람들',odd:'지어낸 것 같지만 정말 있었던 일',mystery:'남은 단서로 그날을 되짚는다',wonder:'눈으로 보고도 믿기 어려운 하늘',horror:'등 뒤가 서늘해지는 날씨',suspense:'시간이 얼마 남지 않았다',tragedy:'막을 수 있었을까 묻게 되는 이야기',war:'날씨가 갈라놓은 싸움',adventure:'날씨를 재러 끝까지 간 사람들',people:'하늘에 한평생을 건 사람',discovery:'처음으로 까닭을 알아낸 순간',folk:'날씨가 만든 장터와 밥상과 놀이'};
// 작품 종류: 드라마 · 영화 · 소설 · 시와 희곡 · 노래(태그 「노래」가 달린 글). 새 글은 문서에 work:'drama' 처럼 하나를 적는다. 그 칸이 없던 때의 글은 여기에 적어 둔다
export const WORKS={drama:'드라마',film:'영화',novel:'소설',poem:'시와 희곡',song:'노래',game:'게임'};
export const WORKOF={'first-snow':'drama','day-after-tomorrow':'film','parasite-rain':'film','rashomon-rain':'film','singin-in-the-rain':'film','martian-storm':'novel','mujin-fog':'novel','oz-tornado':'novel','snow-country':'novel',sonagi:'novel','wuthering-heights':'novel','tempest-1609':'poem','yun-dongju-snow-map':'poem'};
export const REGIONS={kr:'한국',asia:'아시아',eu:'유럽',na:'북아메리카',sa:'중남미',af:'아프리카',oc:'오세아니아',polar:'극지방',world:'세계 전체'};
