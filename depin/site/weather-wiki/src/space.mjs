// 실내 · 실외 나누기. 글마다 어디의 날씨를 다루는지 적는다
//  in   방과 건물과 동굴 안의 온도 · 습기 · 공기가 이야기의 가운데에 있다
//  both 바깥 날씨가 안까지 이어지거나, 안에서 바깥 날씨를 풀어낸다. 안이 이야기나 설명의 한 축일 때만 적는다
//  out  나머지 모두. 표에 적지 않는다
// 새 글은 문서에 space:'in' 처럼 적어도 되고, 그 칸이 없으면 이 표를 따른다. 아직 합치지 않은 글이 표에 있어도 빌드는 멈추지 않는다
export const SPACES={in:'실내',both:'안팎',out:'실외'};
export const SPACENOTE={in:'방과 건물과 동굴 안의 온도, 습기, 공기',both:'바깥 날씨가 방 안까지 따라 들어온 이야기',out:'하늘과 땅과 바다에서 벌어진 일'};
export const SPACEICO={in:'house',both:'window',out:'cloud'};
// 실내 글은 다시 넷으로 묶는다. 한 글은 한 묶음에만
export const ROOMS=[
 ['heat','온도','hot','덥히고 식혀 온 방법',['ondol','first-air-conditioner-1902','fan-death']],
 ['damp','습기','drop','물기를 다스린 집, 구름을 만든 방',['condensation-mold','janggyeong-panjeon','vab-indoor-cloud']],
 ['air','공기와 환기','wind','사람이 내쉰 숨이 남기는 것',['pettenkofer-air','lascaux-cave-air']],
 ['unseen','보이지 않는 것','loupe','냄새도 색도 없는 위험',['radon-house-1984','legionnaires-1976']],
];
const BOTH=['great-smog-1952','parasite-rain','ball-lightning','snow-crystals','vostok-1983','yun-dongju-snow-map','europe-heatwave-2003','ice-storm-1998','great-frost-1709','cloud-seeding-1946'];
export const SPACEOF=Object.fromEntries([...ROOMS.flatMap(r=>r[4].map(s=>[s,'in'])),...BOTH.map(s=>[s,'both'])]);
export const spaceOf=d=>d.space||SPACEOF[d.slug]||'out';
// 글이 아닌 자리. [쪽 이름, 나눔, 이름, 아이콘, 한 줄]. 아직 합치지 않은 쪽은 저절로 빠진다
export const PLACES=[
 ['game','both','날씨와 경제 예측게임','bars','추위와 더위가 난방비와 전기값을 얼마나 움직였는지 맞힙니다'],
 ['sim','out','재난 체험','quake','바닷가 도시에 태풍과 지진해일을 일으켜 봅니다'],
 ['lab','out','날씨 실험실','glass','천둥, 눈송이, 바람을 손으로 만들어 봅니다'],
 ['birthday-typhoon','out','내 생일의 태풍','twist','태어난 날 어느 바다에 태풍이 있었는지 찾습니다'],
 ['my','out','나의 날씨','me','태어난 날의 기온과 비를 찾습니다'],
];
// 표에 없는데 안쪽 이야기가 여러 번 나오는 글을 알려 준다(나눌지는 사람이 읽고 정한다)
export const spaceCheck=l=>l.filter(d=>!d.space&&!SPACEOF[d.slug]&&(d.body.match(/실내|방 안|집 안|환기|온돌/g)||[]).length>3).map(d=>d.slug);
