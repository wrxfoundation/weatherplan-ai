// 「날씨로 일하는 산업」: 날씨가 어떤 값을 넘으면 무슨 일이 멈추는지(GATES · REST)와 산업마다 날씨를 어디에 쓰는지(WORK)
// 숫자는 모두 SRC 의 쪽을 열어 읽고 적었다. 문장 속 {열쇠} 가 출처 번호가 된다. 값을 고치면 그 출처의 날짜도 다시 본다
import {CHAPS} from './game-more3.mjs';
const LAW='https://www.law.go.kr/LSW/flDownload.do?flSeq=';
const SRC={
 osh:['산업안전보건기준에 관한 규칙 제37조 · 제140조 · 제154조 · 제383조 · 제559조 · 제560조 (2026년 3월 2일 시행본)','https://www.law.go.kr/%EB%B2%95%EB%A0%B9/%EC%82%B0%EC%97%85%EC%95%88%EC%A0%84%EB%B3%B4%EA%B1%B4%EA%B8%B0%EC%A4%80%EC%97%90%EA%B4%80%ED%95%9C%EA%B7%9C%EC%B9%99'],
 road:['도로교통법 시행규칙 제19조 (2026년 12월 3일 시행본)','https://www.law.go.kr/%EB%B2%95%EB%A0%B9/%EB%8F%84%EB%A1%9C%EA%B5%90%ED%86%B5%EB%B2%95%EC%8B%9C%ED%96%89%EA%B7%9C%EC%B9%99'],
 boat:['어선안전조업 및 어선원의 안전 · 보건 증진 등에 관한 법률 시행규칙 별표 1 (2026년 6월 30일 개정)',LAW+'166346499'],
 kma:['기상청 날씨누리: 특보 발표기준','https://www.weather.go.kr/w/forecast/guide/standard.do'],
 conc:['국토교통부 고시 제2024-879호: 콘크리트 설계기준과 표준시방서 개정',LAW+'148098945'],
 rain3:['비즈워치: 비 오는 날의 콘크리트 (2025년 5월 16일)','https://news.bizwatch.co.kr/article/industry/2025/05/16/0015'],
 nuri:['YTN: 누리호 5차 발사의 기상 조건 (2026년 10월 6일)','https://www.ytn.co.kr/_ln/0108_202610062234124197'],
 nasa:['NASA: 유인 우주선 발사 기상 기준 (2020년 5월, PDF)','https://www.nasa.gov/wp-content/uploads/2021/07/falcon9_crewdragon_launch_weather_criteria_fact_sheet.pdf'],
 turb:['미국 에너지부: 풍력발전기는 폭풍을 어떻게 견디나','https://www.energy.gov/eere/articles/how-do-wind-turbines-survive-severe-weather-and-storms'],
 bridge:['YTN: 태풍 링링에 통제된 서해안 다리 (2019년 9월 7일)','https://www.ytn.co.kr/_ln/0103_201909072149136647'],
 ktx:['비즈워치: 고속열차의 눈 · 바람 감속 규정 (2023년 2월 3일)','https://news.bizwatch.co.kr/article/real_estate/2023/02/01/0017'],
 railt:['서울신문: 폭염에 고속열차 첫 서행 (2018년 7월 23일)','https://m.go.seoul.co.kr/news/2018/07/23/20180723500144'],
 kbo:['KBO: 기상 상황으로 인한 경기취소 결정','https://koreabaseball.com/Main/PopRainCancel.aspx'],
 kboh:['머니투데이: 프로야구 폭염 경기 기준 세분화 (2026년 8월 4일)','https://www.mt.co.kr/sports/2026/08/04/2026080412053931074'],
 server:['미국 에너지스타: 서버로 들어가는 공기의 온도','https://www.energystar.gov/products/raise_temperature'],
 warm:['해양수산부: 남해 고수온 경보 대체 발표 (2023년 8월 22일)','https://m.korea.kr/briefing/pressReleaseView.do?newsId=156586341'],
 frost:['펜실베이니아주립대 농업지도국: 과수의 서리 피해 온도','https://extension.psu.edu/orchard-frost-critical-temperatures-for-various-fruits'],
 snow:['제설기 제조사의 습구온도 계산표','https://www.technoalpin.com/en/wet-bulb-calculator/'],
 vax:['범미보건기구(PAHO): 백신 콜드체인','https://www.paho.org/en/immunization/cold-chain'],
 icn:['인천국제공항공사: 활주로 운영등급','https://airport.kr/co_ko/723/subview.do'],
 p18:['문화일보: 하루 앞 최대 전력을 맞히기 어려운 까닭 (2018년 7월 25일)','https://www.munhwa.com/article/11094953'],
 p26:['세계일보: 2026년 여름 전력수급 전망 (2026년 6월 25일)','https://www.segye.com/newsView/20260625516020'],
 p26b:['MTN: 2026년 여름 최대전력 95.3GW (2026년 9월 19일)','https://news.mtn.co.kr/news-detail/2026091916081631523'],
 jet:['영국 레딩대: 뉴욕과 런던 사이의 바람길 (2021년 1월)','https://www.reading.ac.uk/news/2021/research-news/PR853376'],
 thi:['뉴시스: 가축 더위지수와 생산성 (2021년 7월 14일)','https://mobile.newsis.com/view/NISX20210714_0001512580'],
 wear:['복식문화연구 25권 2호: 기상요인이 의류제품 판매량에 미치는 영향 (2017)','https://koreascience.kr/article/JAKO201717234703282.pdf'],
 wear2:['한국의류산업학회지 19권 4호: 기상요인, 가격할인 및 주말효과가 의류상품 판매량에 미치는 영향 (2017)','https://koreascience.kr/article/JAKO201726869300381.pdf'],
 hdd:['시카고상품거래소: 날씨 옵션 풀이','https://www.cmegroup.com/education/articles-and-reports/weather-options-overview.html'],
 wb:['세계은행: 지수형 날씨 파생상품 안내 (2015, PDF)','https://thedocs.worldbank.org/en/doc/414271507314973952-0340022017/original/productnoteindexbasedweatherderivative2015.pdf'],
 malawi:['아프리카개발은행: 말라위 가뭄 보험금 1,120만 달러 (2024년 8월)','https://reliefweb.int/report/malawi/african-development-bank-group-and-african-risk-capacity-group-issue-112-million-insurance-payout-government-malawi'],
 museum:['영국 국립박물관장협의회: 비조 그린 프로토콜 (2023, PDF)','https://nationalmuseums.org.uk/media/uk_museum_cop/bizot_green_protocol_2023.pdf'],
 year:['기상청: 2025 기상연감, 기상산업 실태조사 (PDF)','https://www.kma.go.kr/kma/resources/introduce/yearbook_2025.pdf'],
 wmo:['세계기상기구: 기상 관측의 사회 · 경제적 이익','https://wmo.int/media/news/new-study-shows-socio-economic-benefits-of-weather-observations'],
};
// 그림 위의 자리(가로 %, 세로 %, 말이 붙는 쪽: l 왼쪽 · u 위 · d 아래). 그림을 바꾸면 다시 잰다
const SPOT={crane:[47.5,43.5],steel:[54.3,59],boat:[36.500,71],bridge:[33.8,41,'l'],train:[80,55,'d'],rocket:[63.4,44.5,'u'],mill:[74.5,43],apple:[69,14,'l']};
// [값, 넘었는지(> 초과 · = 이상이나 이하), 아이콘, 무엇, 어떻게, 재는 법, 짧은 상태, 그림 자리, 출처, go(멈춤이 아니라 시작)]
export const GATES=[
 {id:'wind',nm:'바람',ic:'wind',pre:'초속 ',u:'m',lo:0,hi:40,at:12,step:.5,run:'바람 올리기',list:[
  [10,'=','gear','철골작업','뼈대를 올리는 일을 멈춘다','풍속','멈춤','steel','osh'],
  [10,'>','gear','타워크레인','세우기, 고치기, 허물기를 멈춘다','순간풍속','조립 멈춤','crane','osh'],
  [13.4,'>','play','미국의 유인 로켓','쏘지 않는다','발사대 49m 높이의 이어지는 바람','발사 안 함','','nasa'],
  [14,'=','boat','15톤 미만 어선','나가지 못한다','풍랑주의보. 3시간 넘게 이어지거나 물결 3m','작은 배 묶임','boat','kma,boat'],
  [15,'>','gear','타워크레인','운전까지 멈춘다','순간풍속','운전 멈춤','crane','osh'],
  [15,'>','play','누리호','쏘지 않는다','땅 위 바람의 평균','발사 안 함','rocket','nuri'],
  [21,'=','boat','모든 어선','나가지 못한다','풍랑경보. 3시간 넘게 이어지거나 물결 5m','모두 묶임','boat','kma,boat'],
  [21,'=','me','프로야구','경기를 취소할지 따진다','강풍경보. 또는 순간풍속 26m','','','kbo'],
  [24.6,'>','twist','풍력발전기','날개를 눕히고 스스로 멈춘다','기종마다 조금씩 다름','멈춤','mill','turb'],
  [25,'=','link','바다 위 큰 다리','차를 막는다','10분 넘게 불 때. 2019년 보도','통행 막음','bridge','bridge'],
  [30,'=','next','고속열차','시속 170km 아래로 달린다','2023년 보도','시속 170km','train','ktx'],
  [30,'>','gear','바깥의 주행 크레인','떠밀리지 않게 붙들어 맨다','순간풍속','','','osh'],
  [35,'>','gear','공사장 승강기','무너지지 않게 받침을 더한다','순간풍속','받침 더함','steel','osh']]},
 {id:'heat',nm:'더위',ic:'hot',pre:'',u:'도',lo:20,hi:70,at:32,step:.5,run:'더위 올리기',list:[
  [27,'>','grid','서버실','권하는 온도의 위쪽 끝을 넘는다','서버로 들어가는 공기','','','server'],
  [28,'=','drop','바다 양식장','고수온 특보가 나온다','바닷물 온도','고수온','boat','warm'],
  [31,'=','me','더운 일터','냉방, 시간 바꾸기, 쉬는 시간 가운데 하나를 해야 한다','체감온도','폭염작업','steel','osh'],
  [33,'=','me','더운 일터','2시간마다 20분 넘게 쉬어야 한다','체감온도','20분 쉼','steel','osh'],
  [35,'>','play','누리호','쏠 수 있는 온도를 벗어난다','기온','발사 안 함','rocket','nuri'],
  [35,'=','me','프로야구','경기를 늦게 시작할 수 있다','폭염경보. 체감온도','','','kma,kboh'],
  [38,'=','me','프로야구','경기를 취소할 수 있다','폭염중대경보. 체감온도, 또는 기온 39도','','','kma,kboh'],
  [55,'=','next','고속열차','시속 230km 아래로 달린다','레일 온도','시속 230km','train','railt'],
  [60,'=','next','고속열차','시속 70km 아래로 달린다','레일 온도','시속 70km','train','railt'],
  [64,'=','next','고속열차','모두 멈춘다','레일 온도','멈춤','train','railt']]},
 {id:'cold',nm:'추위',ic:'cold',pre:'',u:'도',lo:8,hi:-14,at:-1,step:.5,run:'추위 내리기',list:[
  [4,'=','gear','콘크리트','강도를 더 얹어 배합한다','하루 평균기온','추위용 배합','steel','conc'],
  [2,'>','bowl','얼면 안 되는 백신','보관 온도의 아래쪽 끝을 벗어난다','냉장고 안','','','vax'],
  [-2.2,'=','drop','활짝 핀 사과꽃','30분이면 열에 하나가 죽는다','꽃 둘레의 온도','꽃 10% 피해','apple','frost'],
  [-2.5,'=','cold','스키장','인공눈을 만들기 시작한다','습구온도. 젖은 천으로 감싼 온도계의 값','','','snow',1],
  [-3.9,'=','drop','활짝 핀 사과꽃','30분이면 열에 아홉이 죽는다','꽃 둘레의 온도','꽃 90% 피해','apple','frost'],
  [-10,'>','play','누리호','쏠 수 있는 온도를 벗어난다','기온','발사 안 함','rocket','nuri']]}];
const REST=[ // 비 · 눈 · 안개 · 번개: 값이 몇 개뿐이라 표로 둔다
 ['rain','비',[['시간당 1mm','철골작업을 멈춘다','osh'],['시간당 3mm 넘게','콘크리트를 붓지 않는다. 그보다 약해도 비 오는 날은 붓지 않는 것이 원칙','rain3,conc'],['젖은 길','자동차는 최고속도를 20% 줄인다','road']]],
 ['cold','눈',[['시간당 1cm','철골작업을 멈춘다','osh'],['쌓인 눈 2cm','자동차는 최고속도를 절반으로. 그보다 얇으면 20%를 줄인다','road'],['하루 5cm','고속열차는 시속 230km 아래로 달린다','ktx']]],
 ['fog','안개',[['100m 앞까지','자동차는 최고속도를 절반으로 줄인다','road'],['활주로 75m','인천공항에 비행기가 내릴 수 있다고 정한 끝','icn']]],
 ['bolt','번개',[['약 19km 안','미국의 유인 로켓은 30분을 기다린다','nasa']]]];
// id 는 다른 쪽에서 industry#build 처럼 부른다(법령 쪽과 맞춤). sp: in 실내 · out 실외 · both 안팎(src/space.mjs 와 같은 뜻)
const SP={in:'실내',out:'실외',both:'안팎'};
// 법령 쪽(src/laws.mjs)이 있을 때만 칸에 붙는 연결: 산업 id → [laws 의 앵커, 보일 말]
const LAWTO={build:[['kr-steel','철골작업 규칙'],['kr-crane','타워크레인 규칙'],['kr-heat-rest','더위 휴식 규칙']],road:[['kr-road','비와 안개의 감속 규칙']],sea:[['kr-ship','여객선이 묶이는 값']],inside:[['kr-aircon','냉난방 온도 규칙']],biz:[['kr-business','기상사업 등록']]};
export const WORK=[
 {id:'power',nm:'전기',ic:'bolt',sp:'both',see:'기온, 구름, 바람',h:'구름 한 장이 전기를 부른다',p:['날씨가 하루 치 전기를 정합니다. 2018년 여름 신문은 기온이 1도 달라질 때 전력수요가 예년에는 70만~80만kW, 그즈음에는 150만~200만kW까지 움직인다고 전했습니다.{p18}','요즘은 구름도 봅니다. 태양광으로 버티던 건물과 공장이 흐린 날에는 전력망의 전기를 쓰기 때문입니다.{p26} 2026년 여름 전기를 가장 많이 쓴 때는 8월 7일 저녁 7시, 95.3GW였습니다.{p26b}'],doc:['blackout-2011','texas-freeze-2021','summer-1994','heatwave-2018'],game:[['peak','무더운 하루의 차례'],['solar','태양광이 가장 많이 나는 달'],['wind','바람이 두 배면 전기는']]},
 {id:'build',nm:'건설',ic:'gear',sp:'out',see:'바람, 비, 눈, 기온',h:'가랑비에도 멈추는 일',p:['철골을 짜는 일은 바람 초속 10m, 비 시간당 1mm, 눈 시간당 1cm 가운데 하나만 닿아도 멈춰야 합니다.{osh}','콘크리트는 굳는 동안의 날씨를 탑니다. 비 오는 날은 붓지 않는 것이 원칙이고, 추운 날에는 모자랄 강도를 미리 더해 배합합니다.{conc}'],doc:['tacoma-narrows-1940','beaufort-scale','typhoon-maemi-2003'],game:[['heat','더위와 일터']]},
 {id:'road',nm:'도로',ic:'link',sp:'out',see:'비, 눈, 얼음, 안개, 바람',h:'제한속도는 날씨를 탄다',p:['표지판의 숫자는 맑은 날의 속도입니다. 젖은 길에서는 20%를, 길이 얼었거나 앞이 100m도 보이지 않으면 절반을 줄여야 합니다. 시속 100km 도로라면 50km가 됩니다.{road}','바다 위의 큰 다리는 바람을 봅니다. 초속 25m 바람이 10분 넘게 불면 차를 막습니다. 2019년 9월 태풍 링링이 지나던 날 인천대교는 차 한 대 없이 비었고, 영종대교 윗길도 2012년 태풍 볼라벤 뒤 7년 만에 막혔습니다.{bridge}'],doc:['mujin-fog'],game:[['snow','새해 첫 출근 날']]},
 {id:'rail',nm:'철도',ic:'next',sp:'out',see:'레일 온도, 바람, 눈',h:'기온보다 뜨거운 레일을 잰다',p:['쇠는 더우면 늘어납니다. 그래서 고속철도는 기온과 따로 레일의 온도를 잽니다. 2018년 7월 23일 오후 천안아산과 오송 사이의 레일이 61.4도까지 올랐고, 열차는 시속 70km 아래로 달렸습니다.{railt}','눈은 하루 5cm만 쌓여도 속도를 시속 230km 아래로 내리게 합니다.{ktx}'],doc:['wrong-snow-1991','tay-bridge-1879'],game:[]},
 {id:'air',nm:'항공',ic:'wind',sp:'out',see:'높은 하늘의 바람, 안개, 더위',h:'등 뒤의 바람은 공짜 연료',p:['영국 레딩대 연구진이 2019년 겨울 뉴욕과 런던을 오간 비행 3만 5천 편쯤을 다시 셈했습니다. 바람길을 더 잘 탔다면 연료가 런던으로 갈 때 2.5%, 뉴욕으로 갈 때 1.7% 덜 들었을 것이라고 합니다.{jet}','내릴 때는 안개를 봅니다. 인천공항은 활주로에서 75m 앞까지만 보여도 내릴 수 있는 등급입니다.{icn}'],doc:['eyjafjallajokull-2010','jet-stream','erebus-1979'],game:[['plane','더위에 묶인 비행기']]},
 {id:'sea',nm:'바다와 어업',ic:'boat',sp:'out',see:'바람, 물결, 태풍',h:'특보 한 줄에 배가 묶인다',p:['풍랑주의보가 내리면 15톤 미만 어선은 나가지 못합니다. 풍랑경보나 태풍특보가 내리면 어선은 크기와 상관없이 모두 묶입니다.{boat}','풍랑주의보는 바다의 바람이 초속 14m 넘게 3시간 이어지거나 물결이 3m를 넘을 것으로 보일 때 나옵니다.{kma}'],doc:['ever-given-2021','fitzroy','perfect-storm-1991','edmund-fitzgerald-1975'],game:[['panama','가뭄과 운하']]},
 {id:'farm',nm:'농사',ic:'drop',sp:'out',see:'늦서리, 비, 가뭄',h:'30분의 추위가 한 해를 정한다',p:['사과나무는 겨울눈일 때는 추위를 잘 견디다가 꽃이 피면서 약해집니다. 싹이 막 은빛으로 트일 때는 영하 9도쯤에서 열에 하나가 죽지만, 활짝 핀 꽃은 영하 2.2도에서 30분만 지나도 그만큼 죽습니다. 영하 3.9도면 열에 아홉입니다.{frost}'],doc:['florida-freeze-1895','black-frost-1975','great-frost-1709','budori-cold-summer'],game:[['apple','사과값이 뛴 봄'],['corn','가뭄과 옥수수'],['coffee','서리와 커피'],['cocoa','비와 코코아']]},
 {id:'stock',nm:'축산과 양식',ic:'bowl',sp:'both',see:'온도와 습도, 바닷물 온도',h:'젖소에게도 체감온도가 있다',p:['가축 더위지수는 기온과 습도를 섞어 다섯 단계로 나눕니다. 젖소는 가운데인 경고 단계에서 우유가 10% 줄었고, 축사에 송풍기를 달자 산유량이 15% 늘었다는 조사가 있습니다.{thi}','바다의 양식장은 물의 온도를 봅니다. 28도에 닿으면 고수온 주의보, 사흘 넘게 이어지면 경보입니다.{warm}'],doc:['big-die-up-1887'],game:[]},
 {id:'shop',nm:'옷과 장사',ic:'scale',sp:'both',see:'기온, 비, 미세먼지',h:'기온을 타는 것은 겉옷',p:['한 의류 회사의 가을 · 겨울 판매를 세 해 동안 살핀 연구에서 가장 센 힘은 주말이었고, 미세먼지와 기온이 뒤를 이었습니다. 옷마다 달라서 겉옷은 기온을 탔지만 윗옷은 뚜렷하지 않았습니다.{wear}','비 오는 날 장사가 안된다는 말도 늘 맞지는 않습니다. 2015~2016년 판매를 본 다른 연구에서는 비의 영향이 확인되지 않았습니다.{wear2}'],doc:['ice-king-tudor','rubber-summer','rain-and-jeon'],game:[['icecream','33도에 더 팔리는 쪽']]},
 {id:'money',nm:'보험과 금융',ic:'bars',sp:'both',see:'쌓인 추위와 더위, 비의 양',h:'추위에 값을 매기다',p:['시카고의 거래소는 1999년 9월 날씨 선물을 처음 올렸습니다. 하루 평균기온이 화씨 65도(약 18도)보다 화씨로 1도 낮을 때마다 난방도일을 하나씩 쌓고, 그 합에 값을 매깁니다.{hdd}','비의 양으로 셈하는 계약도 있습니다. 비가 정한 선보다 적으면 미리 약속한 돈이 나갑니다.{wb} 2024년 가뭄 때 말라위 정부는 아프리카의 재해보험 기구에서 1,120만 달러를 받았습니다.{malawi}'],doc:['thales-olive-press','cat-bond-jamaica','el-nino'],game:[['texas','한파와 천연가스'],['europe','따뜻한 겨울과 가스']]},
 {id:'space',nm:'우주 발사',ic:'play',sp:'out',see:'바람, 번개, 구름의 두께',h:'맑은 날에도 못 쏜다',p:['누리호는 땅 위 바람의 평균이 초속 15m, 순간 최대가 21m를 넘으면 쏘지 않습니다.{nuri}','미국의 유인 우주선은 발사대나 비행길에서 약 19km 안에 번개가 치면 30분을 기다립니다. 비상 탈출한 우주선이 내려앉을 바다까지 보느라 북대서양을 따라 50곳이 넘는 날씨를 살핍니다.{nasa}'],doc:['challenger-1986','megaflash','thunder'],game:[]},
 {id:'sport',nm:'경기와 나들이',ic:'medal',sp:'out',see:'더위, 비, 먼지, 습구온도',h:'더위로도 취소되는 야구',p:['프로야구는 2026년 8월 폭염 기준을 잘게 나눴습니다. 체감온도 38도나 기온 39도에 이르는 폭염중대경보가 내리면 경기를 취소할 수 있습니다.{kboh}','스키장은 기온만 보지 않습니다. 공기가 메마르면 물방울이 빨리 식으므로, 습도까지 셈한 습구온도가 영하 2.5도에 닿을 때 인공눈을 만듭니다.{snow}'],doc:['childrens-day','sydney-hobart-1998'],game:[['kyoto','당겨지는 벚꽃']]},
 {id:'inside',nm:'안쪽 날씨를 지키는 곳',ic:'grid',sp:'in',see:'온도, 습도',h:'바깥을 잊게 만드는 일',p:['서버실은 18~27도를 권합니다. 들어가는 공기를 화씨 1도 올릴 때마다 에너지 비용이 4~5% 준다고 하니, 너무 차게 두는 것도 낭비입니다.{server} 얼면 안 되는 백신은 2~8도에 둡니다.{vax}','박물관은 습도까지 붙듭니다. 큰 박물관들이 함께 정한 기준에서 그림이나 옷감은 16~25도, 습도 40~60%이고, 하루 동안 습도가 10% 넘게 흔들리지 않아야 합니다.{museum}'],doc:[],game:[]}];
const GAMES=new Set(CHAPS.flatMap(c=>c[1]));
// 날씨가 산업을 바꾼 날의 이야기. 문서가 있는 것만 카드로 나온다
const TALE=[['날씨로 번 사람들','남이 못 본 날씨를 먼저 본 사람, 겨울을 배에 실어 판 사람, 얼지 않은 것을 쥐고 있던 사람.',['thales-olive-press','ice-king-tudor','florida-freeze-1895','texas-freeze-2021']],
 ['날씨에 멈추고 무너진 날','더위에 녹은 장화부터 바람에 비틀린 다리까지. 예보가 있었던 날도 많았습니다.',['rubber-summer','big-die-up-1887','tacoma-narrows-1940','black-frost-1975','challenger-1986','wrong-snow-1991','eyjafjallajokull-2010','blackout-2011','ever-given-2021']]];
export function industry({L,ico,esc,docs,has,card:it}){
 const no=[],ref=ks=>`<sup>${ks.split(',').map(k=>{if(!SRC[k])throw Error('industry: 없는 출처 '+k);let i=no.indexOf(k);if(i<0)i=no.push(k)-1;return`<a href="#s${i+1}" aria-label="출처 ${i+1}">${i+1}</a>`}).join(' ')}</sup>`,tx=t=>esc(t).replace(/\{([a-z0-9,]+)\}/g,(m,k)=>ref(k));
 const num=(g,v)=>`${g.pre}${String(v).replace('-','영하 ')}${g.u}`,word=(g,o)=>o==='>'?(g.hi<g.lo?'아래':'초과'):(g.hi<g.lo?'이하':'이상');
 const pic='<img src="img/industry-1600.webp" srcset="img/industry-800.webp 800w, img/industry-1600.webp 1600w" sizes="(max-width:900px) 100vw, 700px" width="1600" height="900" alt="바람 부는 바닷가 마을. 사과꽃 가지 아래 주황색 바람자루가 옆으로 누웠고, 어선이 뜬 작은 항구와 빨간 타워크레인, 짓다 만 철골 건물, 긴 다리, 고속열차, 먼 언덕의 풍력발전기와 로켓이 보인다" fetchpriority="high" decoding="async">';
 const spots=(g,n)=>`<div class="ids" data-s="${g.id}"${n?' hidden':''} aria-hidden="true">${Object.entries(SPOT).filter(([k])=>g.list.some(r=>r[7]===k)).map(([k,[x,y,c='']])=>`<span class="${c}" data-k="${k}" style="left:${x}%;top:${y}%"><i>${ico(g.list.find(r=>r[7]===k)[2])}</i><b></b></span>`).join('')}</div>`;
 const rows=g=>g.list.map(([v,o,i,w,t,m,s,k,src,go])=>`<li data-v="${v}" data-o="${o}"${k?` data-k="${k}" data-t="${esc(s)}"`:''}${go?' class="go"':''}><span class="v">${num(g,v)}<small>${word(g,o)}</small></span><span class="w"><b>${esc(w)}</b>${esc(t)}${ref(src)}<small>${esc(m)}</small></span></li>`).join('');
 for(const g of GATES)g.list.forEach((r,i,l)=>{if(i&&(r[0]-l[i-1][0])*(g.hi-g.lo)<0)throw Error('industry: '+g.id+' 차례가 어긋남 '+r[3])});
 const board=`<section class="idb" id="gate" aria-labelledby="gt"><h2 id="gt">날씨를 올리면 무엇이 먼저 멈출까요</h2><p>막대를 밀어 보세요. 정해 둔 값에 닿는 일부터 하나씩 멈춥니다.</p>
<div class="idg"><div class="idl"><div class="idt" role="group" aria-label="날씨 고르기" hidden>${GATES.map((g,n)=>`<button type="button" data-g="${g.id}" aria-pressed="${!n}">${ico(g.ic)}${g.nm}</button>`).join('')}</div>
<figure class="idp">${pic}${GATES.map(spots).join('')}</figure>
<div class="idc" hidden><output></output><button class="btn line" type="button" data-run></button><input type="range" min="0" aria-label="날씨 값"><p aria-live="polite"></p></div></div>
<div class="idr">${GATES.map((g,n)=>`<div data-l="${g.id}"><h3>${g.nm}</h3><ol>${rows(g)}</ol></div>`).join('')}</div></div>
<p class="fine">값마다 재는 법이 다릅니다. 순간풍속은 잠깐의 가장 센 바람이고, 풍속은 보통 10분 평균이라 같은 날에도 순간풍속이 더 큽니다. 체감온도, 레일, 바닷물의 온도도 기온과 다릅니다. 여기서는 숫자의 크기만 나란히 놓았습니다. 현장에서는 이 표가 아니라 지금의 규정과 특보를 따르세요.</p>
<div class="idx">${REST.map(([i,n,l])=>`<div><h3>${ico(i)}${n}</h3><dl>${l.map(([v,t,s])=>`<div><dt>${esc(v)}</dt><dd>${esc(t)}${ref(s)}</dd></div>`).join('')}</dl></div>`).join('')}</div></section>`;
 const laws=has('laws.mjs'),lawOf=id=>laws?(LAWTO[id]||[]).map(([a,t])=>[L('laws')+'#'+a,t,'scale']):[],links=go=>go.length?`<p class="g">${go.map(([u,t,i])=>`<a href="${u}">${ico(i)}${esc(t)}</a>`).join('')}</p>`:'',card=w=>{for(const[g]of w.game)if(!GAMES.has(g))throw Error('industry: 없는 게임 문제 '+g);
  const go=[...w.doc.filter(s=>docs.has(s)).map(s=>[L(s),docs.get(s).title,'doc']),...w.game.map(([g,t])=>[L('game')+'#'+g,t,'bars']),...lawOf(w.id),...(w.id==='money'&&has('money.mjs')?[[L('money')+'#finance','날씨를 사고파는 금융','bars'],[L('money')+'#carbon','탄소 배출권','bars']]:[])];
  return`<article id="${w.id}" data-p="${w.sp}"><header>${ico(w.ic)}<h3>${esc(w.nm)}</h3><span>${SP[w.sp]}</span></header><p class="h">${esc(w.h)}</p>${w.p.map(t=>`<p>${tx(t)}</p>`).join('')}<p class="s"><b>보는 날씨</b>${esc(w.see)}</p>${links(go)}</article>`};
 const cards=WORK.map(card).join('');
 const tale=!it?'':TALE.map(([h,p,l])=>[h,p,l.filter(s=>docs.has(s))]).filter(x=>x[2].length).map(([h,p,l],i)=>`${i?'':'<section class="idy" id="story" aria-labelledby="st"><h2 id="st">날씨가 뒤집은 장사</h2><p>실제로 있었던 일을 이야기로 풀었습니다.</p>'}<h3>${h}</h3><p>${p}</p><div class="grid">${l.map(s=>it(docs.get(s))).join('')}</div>`).join('');
 const Y=[['2022년','9,785억 원',9785],['2023년','1조 1,364억 원',11364],['2024년','1조 2,911억 원',12911]];
 const biz=`<article class="idz" id="biz" data-p="both"><header>${ico('cloud')}<h3>기상산업</h3><span>${SP.both}</span></header><p class="h">날씨 자체를 파는 사람들</p><p>관측 장비를 만들고, 예보를 다듬어 팔고, 날씨로 위험을 셈하는 회사들도 있습니다. 2024년 말 우리나라의 기상산업 사업체는 1,527곳, 일하는 사람은 6,619명이었습니다. 매출은 한 해 사이 13.6% 늘었습니다.${ref('year')}</p><p>더 나은 예보의 값은 이 산업 밖에서 더 큽니다. 세계은행과 세계기상기구의 보고서는 지금의 과학으로 닿을 수 있는 만큼 예보가 좋아지면 농업, 에너지, 교통, 건설과 재해 대비에서 한 해 1,600억 달러가 넘는 이익이 생길 수 있다고 셈했습니다.${ref('wmo')}</p>
<figure><figcaption>기상산업 매출${ref('year')}</figcaption>${Y.map(([k,t,v],i)=>`<div${i===2?' class="on"':''}><span>${k}</span><i style="width:${(v/12911*100).toFixed(1)}%"></i><b>${t}</b></div>`).join('')}</figure>${links(lawOf('biz'))}</article>`;
 const work=`<section class="idw" id="work"><div class="idh"><div><h2>산업마다 보는 날씨가 다릅니다</h2><p>같은 비를 두고도 누구는 양을, 누구는 시각을, 누구는 온도를 봅니다.${laws?` 규정의 자세한 풀이는 <a href="${L('laws')}">날씨 법령</a>에 있습니다.`:''}</p></div><div class="idf" role="group" aria-label="실내 · 실외로 거르기" hidden>${[['','전체'],['out','실외'],['both','안팎'],['in','실내']].map(([k,t])=>`<button type="button" data-f="${k}" aria-pressed="${!k}">${t}</button>`).join('')}</div></div><div class="ida">${cards}${biz}</div></section>`;
 const unused=Object.keys(SRC).filter(k=>!no.includes(k));if(unused.length)throw Error('industry: 부르지 않은 출처 '+unused.join(' '));
 return{here:'topics',url:'industry',title:'날씨로 일하는 산업 | 날씨위키',og:'industry-og.jpg',js:'<script src="industry.js" defer></script>',desc:'바람이 초속 몇 m면 크레인이 멈추고, 몇 도면 일을 쉬고, 몇 도에서 사과꽃이 죽을까. 열네 산업이 보는 날씨와 기준값을 모았습니다.',
  body:`<link rel="stylesheet" href="industry.css"><div class="wrap ind"><header class="idq"><h1>날씨로 일하는 산업</h1><p>바람이 몇 m면 크레인이 멈추고, 몇 도면 일을 쉬고, 몇 도에서 사과꽃이 죽을까요. 산업마다 보는 날씨와 정해 둔 값을 모았습니다.</p>${tale?`<p class="idk"><a href="#story">${ico('book')}날씨로 벌고 잃은 이야기 ${TALE.flatMap(x=>x[2]).filter(s=>docs.has(s)).length}편</a></p>`:''}</header>
${board}
${tale?tale+'</section>':''}
${work}
<section class="fine src"><h2>자료</h2><ol>${no.map((k,i)=>`<li id="s${i+1}"><a href="${esc(SRC[k][1])}">${esc(SRC[k][0])}</a></li>`).join('')}</ol><p>2026년 12월 28일에 열어 읽었습니다. 화씨와 마일로 적힌 값은 섭씨와 초속으로 바꾸어 소수 첫째 자리까지 적었습니다. 그림은 상상도입니다.</p></section></div>`}}
