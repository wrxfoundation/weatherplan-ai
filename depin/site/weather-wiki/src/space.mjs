// 기상 · 실외 · 실내 나누기. 글 하나는 한 곳에만. 이야기의 가운데가 어디인지로 정한다
//  met 하늘에서 일어나는 일과 그것을 재고 알리는 일. 구름과 오로라, 기록과 관측, 예보
//  out 사람이 바깥에서 겪은 날씨. 폭염과 홍수, 농사와 항해, 전쟁과 경기
//  in  건물이나 동굴 안의 온도 · 습기 · 공기
// 따로 적지 않은 글은 갈래로 정한다. 현상과 예보는 기상, 나머지는 실외. 거기서 벗어나는 글만 아래 표에 적는다
// 새 글은 문서에 space:'in' 처럼 적어도 되고 그 칸이 표보다 앞선다. 아직 합치지 않은 글이 표에 있어도 빌드는 멈추지 않는다
export const SPACES={met:'기상',out:'실외',in:'실내'};
export const SPACENOTE={met:'하늘에서 일어나는 일과 그것을 재고 알리는 일',out:'사람이 바깥에서 겪은 날씨',in:'건물과 동굴 안의 온도, 습기, 공기'};
export const SPACEICO={met:'cloud',out:'sun0',in:'house'};
// 실내 글은 다시 넷으로 묶는다. 한 글은 한 묶음에만
export const ROOMS=[
 ['heat','온도','hot','덥히고 식혀 온 방법',['ondol','first-air-conditioner-1902','fan-death','dummy-thermostat']],
 ['damp','습기','drop','물기를 다스린 집, 구름을 만든 방',['condensation-mold','janggyeong-panjeon','vab-indoor-cloud']],
 ['air','공기와 환기','wind','사람이 내쉰 숨이 남기는 것',['pettenkofer-air','lascaux-cave-air','mine-canary']],
 ['unseen','보이지 않는 것','loupe','냄새도 색도 없는 위험',['radon-house-1984','legionnaires-1976']],
];
// 갈래는 역사 · 인물 · 기록 · 문화 · 작품이지만 하늘과 관측이 가운데인 글
const MET=`bergen-fronts cheugugi cloud-seeding-1946 franklin-kite-1752 gwansanggam haudegen-1945 hurricane-hunters-1943 ozone-hole seoul-observatory-1907 tiros-1 tunguska-1908
 celsius-1742 fitzroy fujita glaisher-1862 keeling-curve milankovitch wilson-bentley
 death-valley-1913 el-azizia-1922 korea-century-warming megaflash mount-washington-1934 reunion-rain spearfish-1943 typhoon-tip-1979 vostok-1983 yangpyeong-coldest-day yangsan-hottest-day
 groundhog-day scream-sky
 hair-hygrometer punggidae radiosonde stevenson-screen sunshine-recorder weather-radar
 blue-moment-2024 daehongsu-2025 day-after-tomorrow dune-arrakis frozen-snow martian-storm orbital-typhoon project-hail-mary-sun snowpiercer-cw7 three-body-chaotic-era twister-1996 twisters-2024 westeros-long-winter`;
// 갈래는 현상 · 예보지만 바깥에 있던 사람과 땅이 가운데인 글
const OUT='dzud erebus-1979 fine-dust reindeer-lightning-2016 sailing-stones thunderstorm-asthma-2016 typhoon-cobra-1944';
const mark=(l,k)=>l.trim().split(/\s+/).map(s=>[s,k]);
export const SPACEOF=Object.fromEntries([...mark(MET,'met'),...mark(OUT,'out'),...ROOMS.flatMap(r=>r[4].map(s=>[s,'in']))]);
export const spaceOf=d=>d.space||SPACEOF[d.slug]||(d.cat==='phenomenon'||d.cat==='forecast'?'met':'out');
// 글이 아닌 자리. [쪽 이름, 나눔, 이름, 아이콘, 한 줄]. 아직 합치지 않은 쪽은 저절로 빠진다
export const PLACES=[
 ['lab','met','날씨 실험실','glass','천둥, 눈송이, 바람을 손으로 만들어 봅니다'],
 ['birthday-typhoon','met','내 생일의 태풍','twist','태어난 날 어느 바다에 태풍이 있었는지 찾습니다'],
 ['my','met','나의 날씨','me','태어난 날의 기온과 비를 찾습니다'],
 ['sim','out','재난 체험','quake','바닷가 도시에 태풍과 지진해일을 일으켜 봅니다'],
 ['game','out','날씨와 경제 예측게임','bars','추위와 더위가 난방비와 전기값을 얼마나 움직였는지 맞힙니다'],
];
// 실내로 나누지 않았는데 안쪽 이야기가 여러 번 나오는 글을 알려 준다(나눌지는 사람이 읽고 정한다)
export const spaceCheck=l=>l.filter(d=>!d.space&&!SPACEOF[d.slug]&&(d.body.match(/실내|방 안|집 안|환기|온돌/g)||[]).length>3).map(d=>d.slug);
