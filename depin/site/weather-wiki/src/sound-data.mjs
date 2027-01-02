// 날씨 소리 자료: 소리 30가지(모두 실제 녹음)와 악기 조각. 소리 파일은 src/snd/<id>.mp3 · .webp, 굽는 도구는 tools/make-sounds.py
// 소리 한 줄: [id, 이음 길이(초), 이름, 곳, 녹음한 날, 녹음한 사람, 출처 주소, 들을 거리]
const A='https://archive.org/details/aporee_',Y='https://www.nps.gov/yell/learn/photosmultimedia/soundlibrary.htm',IOWA='https://www.nasa.gov/missions/mms/nasa-listens-in-as-electrons-whistle-while-they-work/';
export const GROUPS=[
{id:'rain',ic:'rain',sky:'rain',t:'비',why:'똑 소리를 내는 것은 물방울이 아니라 물속에 갇힌 작은 공기 방울입니다. 방울이 떨면서 수면을 피스톤처럼 흔들고, 그 떨림이 공기를 타고 귀에 닿습니다.',src:[['케임브리지대','https://www.cam.ac.uk/research/news/what-causes-the-sound-of-a-dripping-tap-and-how-do-you-stop-it']],rel:['singin-in-the-rain','rain-and-jeon','rashomon-rain'],s:[
['eaves',20,'처마 끝 낙숫물','강원 동해 무릉계곡 삼화사','2017-10-06','abyssence',A+'38289_43788','돌바닥에 떨어지는 방울이 하나씩 들립니다.'],
['tinroof',18,'양철 지붕을 두드리는 폭우','페루 우카얄리 야리나코차','2026-04-02','3gatti',A+'71524_83443','아마존의 비가 지붕을 통째로 울립니다.'],
['umbrella',20,'우산 속에서 듣는 비','벨기에 브뤼셀 생질','2025-12-07','Flavien Gillié',A+'70476_82176','천에 튀는 소리가 머리 바로 위에서 납니다.'],
['sahel',22,'차드에 쏟아지는 비와 천둥','차드 로곤오리앙탈','2026-09-25','Oddfeel',A+'73575_85987','빗소리 뒤에서 천둥이 낮게 굴러갑니다.']]},
{id:'thunder',ic:'bolt',sky:'storm',t:'천둥과 우박',why:'번개가 지나간 길의 공기는 순식간에 뜨거워져 부풀었다가 식습니다. 그 충격이 천둥입니다. 가까우면 날카롭게 찢어지고, 몇 킬로미터 떨어지면 길게 우르릉거립니다. 빛을 본 뒤 5초가 지날 때마다 1.6km쯤 떨어진 셈입니다. 지름 2.5cm가 안 되는 우박은 시속 14~40km로 떨어집니다.',src:[['미국 기상청','https://www.weather.gov/safety/lightning-science-thunder'],['미국 국립악기상연구소','https://www.nssl.noaa.gov/education/svrwx101/hail/']],rel:['ball-lightning','catatumbo'],s:[
['pagoda',26,'산을 돌아 나오는 밤 천둥','강원 춘천호','2020-08-07','abyssence',A+'50981_58164','비가 이어지던 8월의 밤, 산에 부딪힌 천둥이 늦게 돌아옵니다.'],
['drythunder',20,'비 없이 우는 산 위의 천둥','이탈리아 몰리세 카스텔누오보 알 볼투르노','2024-03-08','raphael.malfliet',A+'65219_75316','빗소리가 없어 천둥의 꼬리까지 들립니다.'],
['haillake',20,'언 호수에 튀는 우박','리투아니아 슐라반타스','2021-03-19','Marius Paulikas',A+'52684_60195','얼음판이 북처럼 받아칩니다.'],
['hailpane',20,'천창을 때리는 우박','프랑스 트레가스텔','2019-04','Yponomeutaneko !',A+'45001_51131','유리에 부딪히는 알갱이가 또렷합니다.']]},
{id:'wind',ic:'wind',sky:'clear',t:'바람',why:'바람이 전깃줄을 지나면 줄 뒤에 소용돌이가 번갈아 생기며 줄을 위아래로 밉니다. 미는 횟수는 바람의 빠르기를 줄 굵기로 나눈 값을 따라갑니다. 그래서 가는 줄은 웅웅 울고, 눈이 붙어 굵어진 줄은 소리 대신 1초에 한 번쯤 출렁입니다.',src:[['알래스카대 지구물리연구소','https://www.gi.alaska.edu/alaska-science-forum/aeolian-harp']],rel:['foehn','yangganjipung'],s:[
['pines',20,'나무 사이를 지나는 센 바람','미국 옐로스톤 로어 가이저 베이슨','2015-03-21','NPS / Peter Comley',Y,'가지가 흔들리는 소리가 좌우로 번집니다.'],
['wires',22,'우는 전깃줄','리투아니아 가이주나이','2026-04-26','alas23/sala',A+'71909_83976','줄마다 다른 높이로 울립니다.'],
['tube',22,'빈 관이 부는 노래','볼리비아 차칼타야','2014-02-16','Felix BLUME',A+'41780_47631','해발 5,300m, 2009년에 빙하가 사라진 옛 스키장에서 관 하나가 피리처럼 웁니다.',['phys.org','https://phys.org/news/2021-11-world-highest-resort-bolivian-memory.html']],
['fence',20,'태풍 앞에서 휘파람 부는 울타리','일본 나가사키 노자키섬','2019-10-23','thmsntt',A+'52728_60240','사람이 떠난 섬에 태풍이 다가올 무렵입니다.'],
['bells',24,'산사의 풍경','녹음 제목에 「산속의 절」이라고만 적힘','2021-01-24','abyssence',A+'51964_59337','바람이 세질수록 종이 자주 부딪힙니다.'],
['dune',22,'사구의 마른 덤불','아랍에미리트 리와','2015-09-02','Chris Weaver',A+'33709_38779','모래 언덕 위에서 마른 가지가 사각거립니다.']]},
{id:'typhoon',ic:'typhoon',sky:'storm',t:'태풍',why:'한옥 녹음은 2016년 10월 5일 태풍 차바가 지나던 경주입니다. 그날 경주의 순간 최대 풍속은 초속 23.8m, 제주 고산은 초속 56.5m였습니다. 창문 녹음은 2019년 10월 2일 허리케인 로렌수가 지나던 아조레스 제도입니다. 같은 도시의 관측소는 초속 20m, 더 가까이 지나간 코르부섬은 초속 45m의 돌풍을 쟀습니다.',src:[['기상청 태풍분석보고서','https://www.kma.go.kr/download_01/typhoon/typeffect_2016.pdf'],['미국 국립허리케인센터','https://www.nhc.noaa.gov/data/tcr/AL132019_Lorenzo.pdf']],rel:['typhoon-maemi-2003','typhoon-name'],s:[
['hanok',24,'태풍 속의 한옥','경북 경주','2016-10-05','abyssence',A+'33809_38891','기와와 창호가 함께 덜컹거립니다.'],
['lorenzo',22,'허리케인이 흔드는 창문','포르투갈 아조레스 앙그라두에로이즈무','2019-10-02','ursulabravocuevas',A+'47087_53492','방 안에서 듣는 바깥의 폭풍입니다.']]},
{id:'ice',ic:'snow',sky:'snow',t:'눈과 얼음',why:'갓 내린 눈은 방음판처럼 소리를 빨아들입니다. 영하 10도보다 추우면 밟은 눈이 녹지 않고 얼음 알갱이째 부서져 뽀드득거립니다. 호수 얼음을 타고 번지는 떨림은 높은 음이 낮은 음보다 빠릅니다. 그래서 멀리서 들으면 높은 소리부터 닿아 「피융」 하고 떨어집니다.',src:[['위스콘신대 CIMSS','https://cimss.ssec.wisc.edu/wxwise/squeak.html'],['라이브사이언스','https://livescience.com/48309-acoustics-of-ice-skipping-rocks.html']],rel:['first-snow','snow-crystals'],s:[
['snowwalk',20,'언 저수지 위를 걷는 발소리','미국 알래스카 피터즈버그','2026-02-18','isaiahbowenkarlyn',A+'70982_82777','화씨 18도, 영하 8도쯤 되는 날입니다.'],
['sleet',20,'진눈깨비 몰아치는 산등성이','노르웨이 트롬쇠 트롬스달스틴덴','2024-10-09','anguscarlyle',A+'65561_75722','젖은 눈이 바람에 실려 부딪힙니다.'],
['icicle',18,'고드름이 녹는 소리','폴란드 시렘','2025-02-16','maciej janasik',A+'66599_77006','방울 사이가 조금씩 어긋납니다.'],
['lakesong',17,'노래하는 호수','미국 옐로스톤 호수','2013-12-17','NPS / Jennifer Jerrett','https://www.nps.gov/yell/learn/photosmultimedia/sounds-singinglake.htm','기온이 바뀌며 얼음이 웁니다.'],
['iceboom',22,'갈라지는 얼음, 물속에서','미국 미주리 오거스타','2020-12-26','Pierrot Desperes',A+'51900_59267','물속 마이크로 들은 소리입니다. 높은 소리부터 떨어집니다.']]},
{id:'water',ic:'fog',sky:'fog',t:'안개와 물',why:'리저드곶 등대는 1878년부터 압축 공기로 나팔을 불었습니다. 지금은 습도가 기준을 넘으면 저절로 울리는 전기 고동이 그 일을 합니다. 파도 소리의 대부분은 물이 부서지며 생기고 터지는 공기 방울 수백만 개의 소리입니다.',src:[['콘월 걷기 안내','https://www.iwalkcornwall.co.uk/pi/lizard_foghorn'],['뉴질랜드 헤럴드','https://www.nzherald.co.nz/nz/bubbling-with-ideas-on-sound-of-surf/ZUZJKVDWLAVAPERAZEZRXZSCVI/']],rel:['mujin-fog'],s:[
['foghorn',20,'안개 고동','영국 콘월 리저드곶','2016-03-08','chase_lynn',A+'33206_38180','빗속에서 30초쯤마다 한 번씩 울립니다.'],
['stream',16,'장맛비 뒤의 개울','서울 양재천','2019-07-27','pyha.bamseom',A+'46792_53138','불어난 물이 돌 사이를 빠르게 지나갑니다.'],
['waves',24,'긴 모래밭의 파도','방글라데시 콕스바자르','2019-06-11','Sukanta Majumdar',A+'55131_63018','부서지고, 쓸려 가고, 다시 옵니다.']]},
{id:'summer',ic:'sun',sky:'clear',t:'더위가 부르는 소리',why:'귀뚜라미의 몸은 바깥 기온을 따라갑니다. 더울수록 날개를 빨리 비벼 자주 웁니다. 15초 동안 운 횟수에 40을 더하면 화씨 기온과 비슷합니다. 장작이 탁탁 튀는 것은 나무 속에 갇힌 물이 김이 되어 터지는 소리입니다.',src:[['미국 해양대기청','https://www.noaa.gov/office-of-education/explainers/can-crickets-tell-temperature-answer-is-in-their-chirp'],['한국환경생태학회지','https://koreascience.kr/article/JAKO202107547765343.page?lang=ko'],['더 컨버세이션','https://theconversation.com/curious-kids-why-does-wood-crackle-in-a-fire-126346']],rel:[],s:[
['cicada',20,'초여름의 소요산매미','경기 양평 서종','2025-07-01','oolongradio',A+'69400_80781','한 조사에서는 6월 26일부터 8월 2일까지 울었습니다.'],
['frog',22,'장마철 습지의 개구리','강원 춘천 상중도','2018-07-04','abyssence',A+'40693_46465','비가 이어지던 여름밤입니다.'],
['cricket',18,'사막의 귀뚜라미','미국 캘리포니아 모하비 국립보호구역','날짜 없음','NPS','https://www.nps.gov/subjects/sound/sounds-crickets.htm','높고 고른 울음이 이어집니다.'],
['fire',26,'산불이 나무를 삼키는 소리','미국 옐로스톤 메이플 산불','2016-08-14','NPS / Jennifer Jerrett',Y,'5m쯤 앞에서 녹음했습니다. 중간에 나무 무더기가 확 타오릅니다.']]},
{id:'space',ic:'spark',sky:'aurora',t:'우주의 날씨',why:'귀로는 들을 수 없는 전파를 탐사선이 받아 소리로 바꾼 것입니다. 번개가 만든 전파 가운데 일부는 대기 밖으로 빠져나가는데, 높은 진동수가 먼저 도착해 휘파람처럼 떨어집니다. 언 호수의 얼음과 같은 이유입니다.',src:[['NASA',IOWA]],rel:['aurora'],s:[
['whistler',24,'번개가 보낸 휘파람','지구 둘레, 반앨런 탐사선','날짜 없음','NASA / 아이오와대',IOWA,'위에서 아래로 미끄러지는 소리가 겹칩니다.'],
['chorus',10.4,'새 떼 같은 전파','지구 둘레, 반앨런 탐사선','날짜 없음','NASA / 아이오와대',IOWA,'전자가 밤 쪽으로 밀려올 때 생깁니다. 음이 짧게 튀어 올라갑니다.']]}
];
// 이용 조건: 녹음 쪽에 적힌 그대로. by 가 1 이면 출처를 꼭 적어야 한다
export const lic=s=>/archive\.org/.test(s[6])?['퍼블릭 도메인',0]:/nasa\.gov/.test(s[6])?['출처 표시',1]:['퍼블릭 도메인',0];
// 악기: id:[이름, 갈래, 파일들[[파일, 뿌리음, 이음 길이]], 어느 녹음에서(소리 id 또는 x·)]
export const INST={
thunder:['천둥 북','k',[['thunder']],['drythunder','iceboom']],icedrum:['얼음 북','k',[['icedrum']],['iceboom']],
snow:['눈 밟기','s',[['snow']],['x-step','tinroof']],spray:['소나기','s',[['spray']],['tinroof']],ember:['장작불','s',[['ember']],['x-stove','tinroof']],
hail:['우박','h',[['hail']],['hailpane','tinroof']],spark:['불티','h',[['ember']],['x-stove','tinroof']],chirp:['귀뚜라미','h',[['chirp']],['cricket']],
drip:['낙숫물','x',[['drip']],['eaves']],bead:['고드름','x',[['bead']],['icicle']],croak:['개구리','x',[['croak']],['frog']],pew:['얼음 갈라짐','x',[['pew']],['iceboom']],
lakebass:['호수 얼음','b',[['lakebass',36,6]],['lakesong']],foghorn:['안개 고동','b',[['foghorn',35.23,3.196938775510204]],['foghorn']],
marimba:['물방울 막대','l',[['marimba60',60],['marimba76',76]],['eaves']],bell:['풍경','l',[['bell',77.076]],['bells']],tube:['빈 관','l',[['tube',57.956,4.198004535147392]],['tube']],
pines:['솔바람','p',[['pines48',48,6],['pines60',60,6]],['pines']],wires:['전깃줄','p',[['wires48',48,6],['wires60',60,6]],['wires']]};
export const EXTRA={'x-step':['마른 눈 발자국','독일 베를린, 2008/09 겨울','qubodup','https://opengameart.org/content/4-dry-snow-steps','CC0'],'x-stove':['장작 난로','미국 옐로스톤, 2016-09-14','NPS / Jennifer Jerrett',Y,'퍼블릭 도메인']};
