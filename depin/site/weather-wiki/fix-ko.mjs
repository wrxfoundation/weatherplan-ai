// node fix-ko.mjs          한국어 글에서 사실과 다른 곳을 고친다(src/docs 를 그 자리에서 바꿈)
// node fix-ko.mjs --dry    바꾸지 않고 세어만 본다
// 글이 여러 PR 에 흩어져 있어 글 파일을 바로 고치면 부딪친다. 글 PR 이 모두 합쳐진 뒤 한 번 돌려 커밋하고 이 파일은 지운다.
// 한 줄 = [글, 원래 글자, 고친 글자, 근거]. 원래 글자가 정확히 한 번 나올 때만 바꾼다.
import fs from 'node:fs';import {fileURLToPath} from 'node:url';
const DIR=fileURLToPath(new URL('./src/docs/',import.meta.url)),dry=process.argv.includes('--dry');
const mark=(slug,row,note='')=>[slug,`${row} | 강조`,`${row} |${note&&' '+note}`,'막대 이름표 자리에 「강조」가 글자로 보임'];
export const FIX=[
 ['el-nino','노르웨이에서 태어나 미국에서 일하던','미국에서 일하던 노르웨이 사람','NASA Earth Observatory: Vilhelm Bjerknes(1897년 아들이 태어날 때 스톡홀름에 살았음) https://earthobservatory.nasa.gov/features/Bjerknes'],
 mark('augustus-thunder','# 아주 무섭다 | 10'),
 mark('beanball-heat','# 32도 넘음 | 27','더운 날'),
 mark('california-happiness','# 겨울 날씨 만족 | 4.03'),
 mark('rain-voter-turnout','# 2012년 | 75.8'),
 mark('suneung-cold','# 2024년 | 13.2','가장 포근함'),
 mark('tromso-winter','# 스발바르 | 4.01'),
 mark('weather-personality','# 끄떡없음 | 48','가장 많음'),
 mark('windowless-hotel-tips','# 맑음 | 29'),
 mark('winter-depression-1984','# 뉴햄프셔 | 9.4'),
 ['ball-lightning',`불덩이는 딱 한 번, '몇몇은 말하기를'이라는 꼬리표를 달고 나옵니다. 나머지는`,`불덩이는 본문에 딱 한 번, '몇몇은 말하기를'이라는 꼬리표를 달고 나옵니다. 뒤에 덧붙인 글에서는 목사와 여러 사람이 보았다는 말로 한 번 더 나오고요. 나머지는`,'1638년 소책자의 덧붙임(Addition): Master Lyde, with many persons … did see … a great ball of fire https://widecombe-in-the-moor.com/?p=722'],
 ['shout-avalanche','「뱅 애벌랜치 작전」','「뱅애벌랜치스 작전」(Operation Bangavalanches)','PowderGuide 원문의 이름'],
 ['min-min-light','불타 없어진 여관의 무덤에서','불타 없어진 여관 옆 묘지에서','Skeptoid 133 에 실린 1937년 글: burnt it to the ground … out of that graveyard'],
 ['phoenix-horn-1984','|| 사고 11만 건 ||','|| 사고 118,489건 ||','미국 심리과학회: 118,489 motor vehicle crashes(본문과 맞춤)'],
 ['citicorp-1978','주인은 화를 내는 대신 노란 종이철을 달라고 했습니다.','주인은 화를 내는 대신 글을 쓰겠다고 했고, 누군가 노란 종이철을 건넸습니다.','뉴요커(1995): someone handed him a yellow pad https://people.duke.edu/~hpgavin/cee421/citicorp1.htm'],
 ['flying-ant-radar-2019','6월 초부터 9월 초까지 100일 가운데 96일은','6월 초부터 9월 초까지 많게는 96%의 날에','유로뉴스: as many as 96 per cent of days'],
 ['cyanometer-1789',`'산', '기구', '스위스'`,`'산', '관측 기구', '스위스'`,'다른 글에서 「기구」는 하늘을 나는 기구. 재는 도구는 「관측 기구」'],
 ['aguas-de-marco','비 내리는 아마존의 번개는 [[catatumbo|카타툼보]]에서','남미 북쪽 호수의 번개는 [[catatumbo|카타툼보]]에서','카타툼보는 베네수엘라 마라카이보 호수(catatumbo 글)'],
 ['sikazwe-2022','심판이 휘슬을 불었어요. 짧게 한 번, 그리고 길게.','심판이 휘슬을 불었어요. 더 짧게 또 한 번, 마지막은 길게.','스포츠 일러스트레이티드: a blast … another shorter blast and then a final long one(첫머리의 「세 번」과 맞춤)'],
 ['inexpressible-island-1912','한 수병은 지옥에','군의관 레빅은 지옥에','쿨 안타르티카: 인용문 아래 Levick 의 이름'],
 ['weather-ship-enigma-1941','열 달쯤 뒤인 10월 30일','아홉 달쯤 뒤인 10월 30일','같은 글의 1942년 2월 1일에서 셈함'],
 ['drought-minister-1976','석 달 뒤 의회에서','석 달이 채 안 된 11월, 의회에서','의회 의사록 1976-11-16, 임명은 8월 말'],
 ['muotathal-prophets','사슴 사냥꾼, 자연인','아이벡스 사냥꾼, 자연인','스위스인포: nicknamed Steinbockjäger, the ibex hunter'],
 ['li-force-field','역장이 아직 살아 있느냐고 물었다','역장이 이번에도 버텨 주겠느냐고 물었다','SCMP 독자 편지: whether his “force field” will hold good'],
 ['marathon-temperature','[[yangsan-hottest-day|양산의 41.6도]]','[[yangsan-hottest-day|양산의 42.5도]]','뉴시스 2026-08-02(yangsan-hottest-day 글의 5번 출처)'],
 ['typhoon-louise-1945','석 주만 늦게 끝났다면 역사에서 가장 큰 함대가 그 자리에 있었다','전쟁이 더 이어졌다면 거대한 상륙 함대가 그 자리에 있었을지 모른다','상륙 예정일 11월 1일은 태풍(10월 9일)보다 석 주 뒤라 「석 주만 늦게」가 맞지 않음'],
 ['tuvalu-2100','150년 전부터 과학자들의','130년 전부터 과학자들의','NASA Earth Observatory: 1896–1898'],
 ['white-friday-1916','대위 루돌프 슈미트는','대위 루돌프 슈미드는','일 돌로미티: Il capitano Rudolf Schmid'],
 ['white-friday-1916','슈미트 대위만','슈미드 대위만','위와 같음'],
 ['north-pole-1-1937','|| 약 200m × 300m ||','|| 약 180m × 270m(200 × 300야드) ||','타임(1938): 200 yards by 300'],
 ['north-pole-1-1937','|| 약 50m × 70m라는 보도 ||','|| 약 45m × 65m(50 × 70야드)라는 보도 ||','타임(1938): 50 yards by 70'],
 ['weather-exile-2020','비가 많았던 그해 여름의 다른 얼굴은 [[hourly-rain-record|한 시간에 쏟아진 비]] 이야기에 있다.','여름비의 다른 얼굴은 [[hourly-rain-record|한 시간에 쏟아진 비]] 이야기에 있다.','이어지는 글은 1998년과 2025년의 비'],
 ['dyrenforth-1891','상원의원 찰스 파월이','상원의원 찰스 파웰(Charles B. Farwell)이','스미스소니언 매거진 · 캔자스 역사협회: Farwell'],
 ['paris-balloon-norway-1870','땅에서라면 나무가 흔들리고 걷기 힘든 [[beaufort-scale|센바람]]이다.','땅에서라면 지붕 기와가 떨어지는 [[beaufort-scale|큰센바람]]이다.','시속 80km = 초속 22.2m, 풍력 9(20.8~24.4)'],
 ['mount-washington-1934','사흘 앞의 일지에는','이틀 앞의 일지에는','4월 10일과 4월 12일'],
 ['codell-tornado','한 번에 가장 많은 목숨을 앗은 토네이도는','미국에서 한 번에 가장 많은 목숨을 앗은 토네이도는','세계 기록은 1989년 방글라데시(tri-state-tornado-1925 글의 8번 출처)'],
 ['blizzard-1888','예보하는 곳이 바뀌고 열두 해 뒤','예보하는 곳이 바뀌고 열 해 뒤','미국 기상청: 1890년 10월 1일 법 서명, 갤버스턴은 1900년'],
 ['big-die-up-1887','(조지프 킨지 하워드, 「몬태나','(조지프 킨지 하워드가 그 겨울 첫 눈보라를 두고 쓴 글, 「몬태나','몬태나대: It began November 16 …'],
 ['evegroen-1953','같은 둑에 매달려 밤새 물을 막고 있었거든요[^2].','같은 둑에 매달려 밤새 물을 막고 있었거든요. 2008년에는 다른 두 사공 코르 회벨만과 하네스 판 플리트가 그날 키를 넘겨받아 배를 둑에 댔다는 이야기도 알려졌고, 두 사람은 이듬해 메달을 받았습니다[^2].','1953년 홍수 기록 모음 369~370쪽: het roer en de regie van schipper Evegroen over te nemen'],
 ['memorial-heat-2005','**겨우 몇십 센티미터 위**','**겨우 1m 안팎 위**','프로퍼블리카: only a few feet above ground level'],
 ['dusty-old-dust','그는 살아 본 곳 가운데','그는 이제껏 본 곳 가운데','텍사스 하이웨이스에 실린 거스리의 말: spots I’d ever seen'],
 ['project-hail-mary-sun','햇빛이 정말로 줄었던 여름, 유럽에는 6월에 눈이 왔습니다','햇빛이 정말로 줄었던 여름, 미국 북동부에는 6월에 눈이 왔습니다','year-without-summer 글의 1816년 6월 버몬트'],
 ['chernobyl-wind-rain','먼 곳의 먼지가 섞인 붉은 비는','작은 포자가 물들였다는 붉은 비는','kerala-red-rain 글의 2 · 3번 출처(조류의 포자라는 결론)'],
 ['hajj-heat','옮겨 가 2042년에야 여름으로 돌아온다[^3].','옮겨 가고, 2042년부터 다시 더운 철 쪽으로 움직인다[^3].','해마다 11일쯤 앞당겨지므로 2042년은 11월 무렵, 한여름은 2050년쯤(셈함). 걸프뉴스는 2042년부터 아홉 해를 따뜻한 철로 묶음'],
 ['hajj-heat',`['다시 여름이 되는 해', '2042년']`,`['다시 더운 철로 가는 때', '2042년부터']`,'위와 같음'],
 ['hajj-heat','@ 2042 :: 다시 여름으로[^3]','@ 2042 :: 다시 더운 철 쪽으로[^3]','위와 같음'],
 ['manod-quarry-1941','광산 안에서 다섯 해 동안 지킨 온도','전쟁이 끝날 때까지 광산 안에서 지킨 온도','같은 글의 기간은 1941년 여름~1945년'],
 ['tube-heat','[[mammoth-cave-1842|매머드 동굴]]이나 [[manod-quarry-1941|매노드 채석장]]에서는 이 성질이 도움이 됐다.','[[manod-quarry-1941|매노드 채석장]]에서는 이 성질이 그림을 지켰고, [[mammoth-cave-1842|매머드 동굴]]에서는 환자를 고치지 못했다.','mammoth-cave-1842 글: 동굴 병원은 다섯 달을 넘기지 못함'],
 ['guangzhou-restaurant-2020','창 없는 식당의 3층에서','창을 열 수 없는 식당의 3층에서','PMC7954773: 바깥 유리창이 있고 환풍기가 달림(CDC 의 첫 글은 창이 없는 건물로 적음)'],
 ['guangzhou-restaurant-2020','광저우의 창 없는 식당 3층','광저우의 한 식당 3층','위와 같음'],
 ['long-tan-rain-1966','베트남의 고무나무 숲에서 오스트레일리아 병사 108명이','베트남의 고무나무 숲에서 오스트레일리아와 뉴질랜드 병사 108명이','같은 글의 본문'],
 ['early-latter-rain','석회암 조각 하나이 나왔습니다','석회암 조각 하나가 나왔습니다','글자 잘못'],
 ['red-sea-wind','드루스는 자신이 신앙인이며 관련 누리집을 꾸린다는 사실을','드루스는 기독교 신앙을 다루는 누리집을 꾸린다는 사실을','논문 이해관계 칸: the lead author has a website that addresses Christian faith'],
 ['joshua-long-day','밤새 산길을 걸어온 군대가 새벽에 들이닥칩니다.','밤새 산길을 걸어온 군대가 갑자기 들이닥칩니다.','여호수아 10:9 은 밤새 올라와 갑자기 쳤다고만 적음'],
 ['joshua-long-day','여호수아의 군대는 밤새 산을 올라 새벽에 들이쳤습니다[^1].','여호수아의 군대는 밤새 산을 올라 갑자기 들이쳤습니다[^1].','위와 같음'],
 ['joseph-seven-years','1968년 수학자 망델브로와 월리스는','1968년 망델브로와 월리스는','월리스는 수학자가 아니라 수문학자'],
 ['egypt-locust-wind','2013년의 떼는 학자들 눈에 작은 편이었다. 2004년에는','2013년의 떼는 2004년의 큰 떼와 견주면 작은 편이었다[^2]. 그해에는','스미스소니언: a measly 30 to 120 million insects, 2004년은 mega-swarm'],
];
let done=0,already=0,none=0;const bad=[];
for(const [slug,a,b] of FIX){const f=DIR+slug+'.mjs';
 if(!fs.existsSync(f)){none++;continue}
 const s=fs.readFileSync(f,'utf8');
 // 원래 글자가 남아 있으면 아직 안 고친 것이다. 고친 글자가 원래 글자를 품은 줄만 예외
 const n=s.split(a).length-1;
 if(s.includes(b)&&(!n||b.includes(a))){already++;continue}
 if(n!==1){bad.push(`✗ ${slug}: 원래 글자가 ${n?n+'번 나옴':'없음'} 「${a.slice(0,40)}」`);continue}
 if(!dry)fs.writeFileSync(f,s.replace(a,()=>b));done++}
if(bad.length)console.log(bad.join('\n'));
console.log(`${dry?'바꿀 곳':'바꿈'} ${done} · 이미 고쳐짐 ${already} · 못 바꿈 ${bad.length} · 글 파일이 없음 ${none}`);
if(bad.length)process.exitCode=1;
