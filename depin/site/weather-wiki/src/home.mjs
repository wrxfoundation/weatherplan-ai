// 첫 화면과 기록 쪽의 목록. v 의 숫자는 그 문서의 key 와 같아야 하고 다르면 빌드가 멈춘다(alt:1 은 눈으로 확인한 예외)
export const WORLD=[
 {slug:'death-valley-1913',i:'hot',what:'가장 높은 기온',v:'56.7℃',where:'미국 데스밸리, 1913년 7월 10일',note:'기록을 의심하는 연구가 있습니다'},
 {slug:'vostok-1983',i:'cold',what:'가장 낮은 기온',v:'−89.2℃',where:'남극 보스토크 기지, 1983년 7월 21일',note:'땅 위에서 잰 값입니다'},
 {slug:'mawsynram',i:'rain',alt:1,what:'한 해 비가 가장 많은 곳',v:'약 11,870mm',where:'인도 마우신람, 연평균',note:'바로 옆 체라푼지와 다툽니다'},
 {slug:'megaflash',i:'bolt',what:'가장 긴 번개',v:'829km',where:'미국 대평원, 2017년 10월 22일',note:''},
 {slug:'typhoon-tip-1979',i:'gauge',what:'가장 낮은 바다 위 기압',v:'870hPa',where:'태풍 팁, 1979년 10월 12일',note:''},
 {slug:'tri-state-tornado-1925',i:'twist',alt:1,what:'가장 멀리 간 토네이도',v:'약 352km',where:'미국 세 개 주, 1925년 3월 18일',note:''}];
export const KOREA=[
 {slug:'yangsan-hottest-day',i:'hot',what:'가장 높은 기온',v:'42.5℃',where:'양산, 2026년 8월 2일',note:'그 전해까지는 홍천 41.0℃(2018년)'},
 {slug:'yangpyeong-coldest-day',i:'cold',what:'가장 낮은 기온',v:'−32.6℃',where:'양평, 1981년 1월 5일',note:''},
 {slug:'rusa-gangneung-870mm',i:'rain',what:'하루에 가장 많은 비',v:'870.5mm',where:'강릉, 2002년 8월 31일',note:'태풍 루사'},
 {slug:'hourly-rain-record',i:'rain',what:'한 시간에 가장 많은 비',v:'152.2mm',where:'군산, 2025년 9월 7일',note:'오래 1위로 통한 값은 순천 145mm(1998년)'}];
// 「처음 오셨다면 이 이야기부터」
export const STARTERS=['fish-rain','parasite-rain','great-smog-1952','bermuda-triangle','first-snow','year-without-summer','cheugugi','aurora','butterfly-effect'];
// 「오늘」 칸에 같은 이야기가 나온 날, 겹친 카드 자리에 대신 들어간다
export const SPARE='sailing-stones';
// 찾기 상자 아래 바로가기
export const TRY=[['fish-rain','물고기 비'],['parasite-rain','기생충의 폭우'],['aurora','오로라'],['krakatoa-1883','크라카타우']];
// 첫 화면 머리의 열한 장면(여섯 + 12/29 다섯): 이름, 그림 설명, 좁은 화면에서 보일 가로 자리. 날씨 · 장소 · 보는 눈높이를 모두 다르게 한다
export const HEROES=[
 ['coast','억새가 핀 바닷가 언덕의 풍향계 너머로, 맑은 하늘 한쪽의 큰 구름이 바다에 비를 뿌리는 그림','74%'],
 ['snow','감이 몇 개 남은 감나무 아래 기와집과 초가집에 눈이 내리는 산골 마을 그림','74%'],
 ['typhoon','우주에서 내려다본 태풍. 하얀 구름 띠가 작은 눈을 감아 도는 그림','74%'],
 ['city','해 질 녘 옥상에서 본 도시. 높은 건물 뒤로 큰 소나기구름이 서고 멀리 번개가 치는 그림','74%'],
 ['aurora','눈 덮인 피오르의 빨간 오두막 위로 초록빛 오로라가 일렁이고 물에 비치는 그림','74%'],
 ['dew','안개 낀 아침 풀숲에서 이슬이 맺힌 거미줄과 토끼풀을 가까이 들여다본 그림','74%'],
 ['terrace','비가 갠 산비탈의 계단 논 너머로 무지개가 걸리고 앞쪽 대나무 잎에 빗방울이 맺힌 그림','74%'],
 ['dunes','바람 부는 사막. 모래언덕 등에서 모래가 연기처럼 날리고 멀리 가는 회오리가 선 그림','80%'],
 ['cloudsea','해 뜰 무렵 높은 산에서 내려다본 구름바다. 산봉우리가 섬처럼 떠 있고 바위에 소나무 한 그루가 선 그림','78%'],
 ['window','비 오는 날 방 안에서 본 창. 유리에 빗방울이 흐르고 창턱에 김이 오르는 찻잔과 고사리 화분이 놓인 그림','84%'],
 ['blossom','벚꽃이 활짝 핀 개울가. 꽃잎이 바람에 날려 물 위로 떠가고 멀리 돌다리가 놓인 그림','74%']];
// 첫 화면 문구. 열 때마다 하나씩, 다 돌 때까지 겹치지 않게 나온다(12/28 서우). 첫 줄은 스크립트가 없을 때 보이는 문구
// [윗줄, 아랫줄, 설명 앞머리, 앞머리에 나온 문서들]. 문서에 적힌 것만 쓰고, 문서가 없으면 그 문구는 빠진다
export const COPY=[
 ['그날 하늘에서는','무슨 일이 있었을까요','가장 뜨거웠던 하루부터 이름을 잃은 태풍까지.',[]],
 ['첫눈이 온 날은','누가 정할까요','첫눈을 지켜보는 관측소부터 눈송이 5천 장을 남긴 농부까지.',['first-snow','wilson-bentley']],
 ['비는 그쳐도','이야기는 남습니다','빗물을 재던 측우기부터 여름이 없던 해까지.',['cheugugi','year-without-summer']],
 ['바람은 산을 넘으며','무엇을 얻었을까요','2분 만에 영상으로 오른 아침부터 하늘 10km 높이를 달리는 바람까지.',['foehn','jet-stream']],
 ['물고기가 비처럼','내린 마을이 있습니다','사막 마을에 떨어진 물고기부터 아무도 못 본 사이 움직인 돌까지.',['fish-rain','sailing-stones']],
 ['밤마다 번개가 치는','호수가 있습니다','뱃사람의 등대가 된 번개부터 창문으로 들어온 불덩이까지.',['catatumbo','ball-lightning']],
 ['하늘 때문에','하루를 미뤘습니다','상륙 날짜를 바꾼 일기예보부터 얼어붙은 템스강의 장터까지.',['d-day-forecast','thames-frost-fair']],
 ['그 땅은 지도에만','있었습니다','북극에 떠오른 신기루부터 고려의 밤하늘에 뜬 붉은 기운까지.',['fata-morgana','aurora']],
 ['눈송이 하나에','하늘이 적혀 있습니다','눈 모양으로 읽는 구름의 온도부터 드라마 속 첫눈까지.',['snow-crystals','first-snow']],
 ['오늘의 하늘도','이야기가 됩니다','비를 기다리는 아타카마 사막부터 뜨거운 골짜기 데스밸리까지.',['atacama','death-valley-1913']]];
// 처음부터 있던 예순여섯 편. 여기에 없는 문서가 「새로 올라온 글」이 된다(문서를 고칠 때 확인한 날이 바뀌어도 새 글로 보이지 않게)
export const FIRST=new Set('atacama aurora ball-lightning barometer beaufort-scale bermuda-triangle bhola-1970 black-sunday-1935 brocken-spectre butterfly-effect catatumbo cheugugi d-day-forecast day-after-tomorrow death-valley-1913 dongji-patjuk el-azizia-1922 el-nino fata-morgana first-snow fish-rain fitzroy foehn fujita great-flood-1925 great-smog-1952 groundhog-day hourly-rain-record jet-stream kamikaze katrina-2005 kerala-red-rain krakatoa-1883 martian-storm mawsynram megaflash mujin-fog napoleon-1812 oz-tornado parasite-rain rain-and-jeon rashomon-rain rusa-gangneung-870mm sailing-stones singin-in-the-rain snow-country snow-crystals sonagi st-elmos-fire summer-1994 tempest-1609 ten-clouds thames-frost-fair tri-state-tornado-1925 typhoon-hinnamnor-2022 typhoon-maemi-2003 typhoon-names typhoon-sarah-1959 typhoon-tip-1979 vostok-1983 wilson-bentley wuthering-heights yangpyeong-coldest-day yangsan-hottest-day year-without-summer yun-dongju-snow-map'.split(' '));

// 황당한 실화: 장르 책장의 첫 칸. 묶는 것은 태그 하나다. 새 글은 tags 에 이 말을 직접 적고, 앞서 쓴 글 가운데 어울리는 것은 여기에 적는다(사람이 크게 다친 이야기는 넣지 않는다)
export const ODD='황당한 실화',ODDDOCS=['fish-rain','sailing-stones','kerala-red-rain','wrong-snow-1991','vab-indoor-cloud','paris-thermometer-2026','ice-king-tudor','haudegen-1945','rubber-summer','el-azizia-1922','spearfish-1943'];
