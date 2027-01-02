// 「날씨가 바꾼 값」: 지난 기록을 보고 다음 값을 맞혀 보는 놀이. 움직임은 game.js, 모양은 game.css, 기록은 game-data.mjs
// 문제와 답은 모두 HTML 로 적어 둔다. 자바스크립트가 없으면 모든 문제가 답과 함께 차례로 보인다
// cut: 여기까지 보여 줌 / at: 맞힐 곳. 본문의 {a} {b} {x} 는 기록에서 셈해 넣는다(앞 값, 답, 몇 배). [^n] 은 src 의 n번째
import DATA1 from './game-data.mjs';import DATA2 from './game-data2.mjs';import MAPS from './game-maps.mjs';import {MORE} from './game-more.mjs';import {MORE2} from './game-more2.mjs';import {MORE3,CHAPS} from './game-more3.mjs';import {BOARD} from './game-board.mjs';
export const DATA={...DATA1,...DATA2};
const BASE=[
{id:'solar',nm:'우리나라 태양광',data:'solar',i:'sun0',topic:'태양광',when:'우리나라, 2016~2025년 평균',cut:'5월',at:'8월',atL:'8월',unit:'시간',d:2,lo:0,hi:8,yl:'하루 평균 발전시간',
 ticks:['1월','3월','5월','8월','10월','12월'],
 t:'가장 더운 8월, 태양광 발전은 늘어날까요',
 p:'우리나라 태양광 발전소가 온 힘으로 돌았다고 치면 하루에 몇 시간이나 돈 셈인지, 달마다 재어 열 해를 평균했습니다. 해가 길어지면서 5월에는 {a}까지 늘었습니다. 햇볕이 뜨거운 8월은 어떨까요.',
 path:['장마와 구름, 더위','빛은 가려지고 뜨거운 패널은 힘이 빠짐','발전시간이 줄어듦'],
 why:'한 해 가운데 태양광이 가장 많이 도는 달은 한여름이 아니라 봄입니다. 여름에는 장마와 구름이 빛을 가리고, 패널은 25도를 넘어 뜨거워질수록 효율이 떨어집니다.[^2] 그래서 7월과 8월은 4월보다도 적게 돕니다.[^1]',
 also:['해마다 다릅니다. 중부지방 장마가 54일로 가장 길었던 2020년에는 7월이 2.82시간에 그쳤습니다.[^1][^3]','가장 적은 달은 12월입니다. 겨울에는 빛 자체가 모자랍니다.[^2]','전력시장에서 거래한 전기만 셈했습니다. 지붕 위 작은 설비 가운데 많은 수는 들어 있지 않습니다.[^1]'],
 side:{data:'windkr',t:'같은 자료로 본 풍력',unit:'시간',d:2,p:'바람은 거꾸로 겨울에 많이 돌고 여름에 쉽니다. 둘을 함께 두면 서로 모자란 철을 메워 줍니다.[^1]'},
 src:[['전력거래소 전력통계정보시스템: 월별 전력거래량과 시장참여 설비용량','https://epsis.kpx.or.kr/epsisnew/selectEkmaPtdBftChart.do?menuId=040501'],['에너지경제신문: 계절별 발전시간, 태양광은 봄 풍력은 겨울(2021)','https://m.ekn.kr/view.php?key=20210203010000810'],['기상청: 2020년 기후분석 결과','https://www.kma.go.kr/kma/flexer/html/press/2021/01/13/ATC202101131354371_cf018576-18ac-4e0d-ac95-eaad1f26945c.hwp.files/Sections1.html']],
 doc:['yangsan-hottest-day','우리나라가 가장 뜨거웠던 날']},
{id:'wind',nm:'풍력발전기',data:'curve',i:'wind',topic:'풍력',when:'연구용 5,000kW 풍력발전기',cut:5,at:10,atL:'초속 10m',unit:'kW',d:0,lo:0,hi:1000,yl:'바람 세기마다 내는 전기',xu:'초속 m',
 ticks:[3,5,10,15,20,25],
 t:'바람이 두 배로 세지면 전기도 두 배일까요',
 p:'풍력발전기 한 대가 바람 세기에 따라 내는 전기입니다. 초속 5m 바람에서는 약 {a}를 냅니다. 바람이 두 배인 초속 10m가 되면 얼마나 낼까요.',
 path:['바람이 두 배','바람에 실린 힘은 여덟 배','전기는 약 {x}'],
 why:'바람에 실린 힘은 빠르기를 세 번 곱한 만큼 커집니다. 두 배면 2×2×2, 여덟 배입니다.[^2] 거꾸로 바람이 조금만 약해져도 풍력은 크게 줄어듭니다.',
 also:['끝없이 늘지는 않습니다. 초속 11.4m를 넘으면 날개를 비틀어 바람을 흘려보내며 5,000kW를 지킵니다.[^1]','초속 25m까지만 돌도록 설계했습니다. 태풍처럼 센 바람은 전기가 되지 않습니다.[^1]','파는 기계가 아니라 연구용 기준 모형입니다. 값은 보고서의 그래프에서 읽은 어림값입니다.[^1]'],
 src:[['미국 국립재생에너지연구소: 5MW 해상풍력 기준 모형 보고서 TP-500-38060(2009), 그림 9-1','https://www.osti.gov/servlets/purl/947422'],['아이오와주립대학교: Wind Power','https://meteor.geol.iastate.edu/windresearch/windpower.html']],
 doc:['beaufort-scale','바람을 0부터 12까지 세는 법']},
{id:'texas',nm:'미국 천연가스',data:'texas',i:'cold',topic:'미국 가스',when:'미국, 2021년 2월',cut:'2021-02-10',at:'2021-02-17',atL:'2월 17일',unit:'달러',d:2,lo:0,hi:8,yl:'천연가스 기준 가격(100만 BTU)',
 ticks:[['2021-01-25','1월 25일'],['2021-02-10','2월 10일'],['2021-02-17','17일'],['2021-03-01','3월 1일']],
 t:'따뜻한 텍사스에 한파가 닥쳤습니다',
 p:'2021년 2월 중순, 텍사스의 기온이 평년보다 16도 가까이 낮아졌습니다.[^2] 텍사스는 미국에서 천연가스를 가장 많이 쓰는 주입니다.[^3] 2월 10일 미국 천연가스 기준 가격은 {a}였습니다. 이레 뒤에는 얼마였을까요.',
 path:['영하의 추위','난방은 늘고 가스정은 얼어붙음','값이 {x}로 뜀'],
 why:'쓸 곳은 늘었는데 나오는 길까지 얼었습니다. 가스와 함께 올라온 물이 관 입구에서 얼어 흐름을 막았습니다. 텍사스의 하루 생산량은 며칠 사이 거의 45% 줄어든 것으로 추정합니다. 추운 지방과 달리 설비에 얼지 않게 하는 채비가 덜 되어 있었습니다.[^2]',
 also:['추위가 풀리자 값도 곧 내려왔습니다. 3월 1일에는 2.70달러였습니다.[^1]','대부분 주에서 가정의 가스 요금은 그달에 거의 그대로였습니다. 요금을 미리 정해 두는 제도 때문입니다.[^3]','이 한파로 텍사스주가 확인한 사망자는 246명입니다.[^4]'],
 src:[['미국 에너지정보청: 천연가스 기준 가격(헨리허브) 일별','https://www.eia.gov/dnav/ng/hist/rngwhhdD.htm'],['미국 에너지정보청: 한파로 텍사스 가스 생산이 거의 절반으로(2021)','https://www.eia.gov/todayinenergy/detail.php?id=46896'],['미국 에너지정보청: 2021년 2월 한파와 천연가스(2021)','https://www.eia.gov/todayinenergy/detail.php?id=47896'],['텍사스주 보건부: 2021년 2월 겨울 폭풍 사망 보고서','https://www.dshs.texas.gov/sites/default/files/news/updates/SMOC_FebWinterStorm_MortalitySurvReport_12-30-21.pdf']],
 doc:['jet-stream','찬 공기를 붙들고 있는 하늘의 강']},
{id:'europe',nm:'유럽 천연가스',data:'europe',i:'hot',topic:'유럽 가스',when:'유럽, 2022~2023년 겨울',cut:'2022-12',at:'2023-03',atL:'2023년 3월',unit:'달러',d:2,lo:0,hi:80,yl:'유럽 천연가스 가격(100만 BTU)',
 ticks:[['2022-01','2022년 1월'],['2022-08','8월'],['2023-03','2023년 3월'],['2023-12','12월']],
 t:'유럽의 겨울이 유난히 따뜻했습니다',
 p:'2022년 러시아가 유럽으로 보내는 가스를 크게 줄이자 8월의 유럽 가스값은 70.04달러까지 올랐습니다.[^1][^3] 그런데 그해 겨울은 유럽에서 기록상 두 번째로 따뜻했습니다.[^2] 12월에 {a}였던 값은 이듬해 3월 얼마가 되었을까요.',
 path:['따뜻한 겨울','난방을 덜 해 저장고에 가스가 남음','값이 내려감'],
 why:'겨울이 끝난 4월 1일, 유럽의 가스 저장고는 56%가 차 있었습니다. 난방철이 끝날 때로는 기록상 가장 높은 비율입니다. 난방에 쓸 가스가 그만큼 남았다는 뜻입니다.[^2]',
 also:['날씨만은 아닙니다. 가스를 아끼는 정책이 나왔고, 2022년 유럽연합의 가스 소비는 13% 넘게 줄었습니다.[^3]','배로 실어 온 액화천연가스도 크게 늘었습니다. 2022년에는 한 해 전보다 65% 많았습니다.[^2]','아시아의 겨울도 따뜻해서 아시아로 갈 배가 유럽으로 왔습니다.[^2]'],
 src:[['세계은행: 원자재 가격 자료(Pink Sheet) 월별','https://www.worldbank.org/en/research/commodity-markets'],['미국 에너지정보청: 유럽 가스 재고, 난방철 끝 기준 최고(2023)','https://www.eia.gov/todayinenergy/detail.php?id=56400'],['폴란드 동방연구센터: 유럽연합 가스 시장의 변화(2023)','https://www.osw.waw.pl/en/node/31560']],
 doc:['thames-frost-fair','템스강이 얼어붙던 유럽의 겨울']},
{id:'corn',nm:'미국 옥수수',data:'corn',i:'drop',topic:'옥수수',when:'미국, 2012년 여름',cut:'2012-06',at:'2012-08',atL:'2012년 8월',unit:'달러',d:1,lo:0,hi:500,yl:'국제 옥수수 가격(1톤)',
 ticks:[['2011-10','2011년 10월'],['2012-08','2012년 8월'],['2013-03','2013년 3월'],['2013-12','12월']],
 t:'미국 곡창지대에 비가 오지 않습니다',
 p:'2012년 봄, 미국은 옥수수를 일찍 심었고 출발이 좋았습니다. 그런데 6월은 몹시 메말랐고 7월은 뜨겁고 메말랐습니다.[^2] 6월에 {a}였던 국제 옥수수값은 8월에 얼마였을까요.',
 path:['덥고 메마른 여름','옥수수가 덜 여묾','값이 {x}'],
 why:'6월 가뭄에 1헥타르마다 약 1.2톤, 7월의 더위와 가뭄에 약 1.4톤을 잃은 것으로 추정합니다. 결국 1헥타르에서 7.7톤만 거두었습니다. 1995년 뒤로 가장 적은 양입니다.[^2]',
 also:['미국은 옥수수를 가장 많이 수출하는 나라여서 세계 값이 함께 움직였습니다.[^3]','옥수수는 식용유와 사료, 자동차 연료로도 쓰입니다. 모자라면 여러 곳의 값이 따라 움직입니다.[^3]','오른 값이 내내 이어지지는 않았습니다. 2013년 12월에는 197.4달러였습니다.[^1]'],
 src:[['세계은행: 원자재 가격 자료(Pink Sheet) 월별','https://www.worldbank.org/en/research/commodity-markets'],['미국 농무부 경제연구소: 2012년 가뭄과 더위가 줄인 옥수수 수확량(2013)','https://www.ers.usda.gov/data-products/charts-of-note/76883'],['크리스천 사이언스 모니터: 미국 옥수수 지대의 가뭄과 세계 식량(2012)','https://www.csmonitor.com/USA/2012/0810/Alarms-sound-over-world-food-supply-as-drought-wilts-US-Corn-Belt']],
 doc:['black-sunday-1935','같은 평원을 덮친 1935년의 먼지 폭풍']},
{id:'coffee',nm:'브라질 커피',data:'coffee',i:'cold',topic:'커피',when:'브라질, 1975년 7월',cut:'1975-06',at:'1977-04',atL:'1977년 4월',unit:'달러',d:2,lo:0,hi:3,yl:'아라비카 커피 가격(1kg)',
 ticks:[['1974-01','1974년'],['1975-06','1975년 6월'],['1977-04','1977년 4월'],['1978-06','1978년 6월']],
 t:'커피밭에 하룻밤 서리가 내렸습니다',
 p:'1975년 7월 18일 아침, 브라질 파라나주의 커피밭이 얼어붙어 있었습니다. 적어도 60%가 망가진 것으로 추정했습니다.[^2] 6월에 {a}였던 커피값은 1977년 4월에 얼마였을까요.',
 path:['하룻밤의 서리','열매와 함께 나무까지 얼어 죽음','두 해에 걸쳐 {x}로 오름'],
 why:'값은 곧바로 뛰지 않았습니다. 서리 다음 달인 8월에 1.84달러, 한 해 뒤에 3.03달러였습니다.[^1] 나무가 죽은 탓에 이듬해 브라질 수확이 서리 전 기대의 절반쯤일 것이라는 전망이 나왔고, 세계가 마실 커피가 모자란다는 셈이 퍼지면서 값이 계속 올랐습니다.[^3]',
 also:['같은 때 커피를 많이 내던 앙골라에서 내전이 났고, 1976년에는 과테말라 지진이 수확철을 덮쳤습니다.[^3]','서리가 늘 이렇게 끝나지는 않습니다. 1981년 7월 서리 때는 25% 올랐다가 도로 내려왔습니다. 쌓아 둔 커피가 넉넉했기 때문입니다.[^4]','파라나주는 이 서리를 겪고 콩과 다른 곡식을 더 심는 쪽으로 돌아섰습니다.[^2]'],
 src:[['세계은행: 원자재 가격 자료(Pink Sheet) 월별','https://www.worldbank.org/en/research/commodity-markets'],['브라질 파라나주 통신: 검은 서리 50년(2025)','https://www.parana.pr.gov.br/aen/Noticia/Ha-50-anos-geada-negra-marcava-fim-de-um-ciclo-e-diversificacao-da-economia-do-Parana'],['스프러지: 1975년 검은 서리와 커피값의 역사(2022)','https://specialprojects.sprudge.com/?p=353'],['크리스천 사이언스 모니터: 7월 서리를 견딘 브라질 커피(1981)','https://www.csmonitor.com/1981/0911/091151.html']],
 doc:['year-without-summer','여름에 서리가 내린 해, 1816년']},
{id:'harvey',nm:'미국 원유',data:'harvey',i:'eyew',topic:'원유',when:'미국, 2017년 8월',cut:'2017-08-25',at:'2017-08-30',atL:'8월 30일',unit:'달러',d:2,lo:40,hi:56,yl:'미국 원유 가격(1배럴)',
 ticks:[['2017-08-14','8월 14일'],['2017-08-25','25일'],['2017-08-30','30일'],['2017-09-15','9월 15일']],
 t:'허리케인이 정유소가 모인 바닷가를 덮쳤습니다',
 p:'2017년 8월 25일 허리케인 하비가 텍사스에 상륙했습니다. 미국 정유 시설의 절반 남짓이 이 바닷가 일대에 모여 있습니다.[^2] 큰비에 정유소가 하나둘 멈췄습니다. 25일에 {a}였던 원유값은 닷새 뒤 얼마였을까요.',
 path:['허리케인과 큰물','원유를 사 가던 정유소가 멈춤','원유는 내리고 휘발유는 오름'],
 why:'정유소는 원유를 사 가는 손님입니다. 손님이 문을 닫자 원유는 갈 곳을 잃고, 휘발유는 만드는 곳이 줄어 모자랐습니다. 멕시코만 연안 정유소가 처리한 원유는 한 주 만에 34% 줄었습니다.[^2] 같은 폭풍에 두 값이 반대로 움직인 까닭입니다.[^3]',
 also:['그때는 세계에 원유가 넉넉하던 때였습니다. 모자라던 때라면 다르게 움직였을 수 있습니다.[^3]','같은 주 미국의 원유 재고는 예상보다 많이 줄었습니다. 값이 오를 만한 소식이었는데도 내렸습니다.[^3]','내린 값은 오래가지 않았습니다. 9월 15일에는 49.90달러로 허리케인 앞보다 높았습니다.[^1]'],
 side:{data:'gasoline',t:'같은 때 휘발유 도매값',unit:'센트',d:1,lo:35,hi:60,ticks:[['2017-08-14','8월 14일'],['2017-08-31','31일'],['2017-09-15','9월 15일']],p:'멕시코만 연안 휘발유는 1리터에 43.8센트에서 엿새 만에 54.6센트로 올랐습니다.[^4]'},
 src:[['미국 에너지정보청: 서부텍사스원유 현물 가격 일별','https://www.eia.gov/dnav/pet/hist/RWTCD.htm'],['미국 에너지정보청: 허리케인 하비와 정유소, 휘발유값(2017)','https://www.eia.gov/todayinenergy/detail.php?id=32852'],['폭스 비즈니스: 원유는 내리고 휘발유는 뛰고(2017)','https://www.foxbusiness.com/features/oil-prices-fall-but-gasoline-surges-as-harvey-forces-refinery-shutdowns'],['미국 에너지정보청: 멕시코만 연안 휘발유 현물 가격 일별','https://www.eia.gov/dnav/pet/hist/eer_epmru_pf4_rgc_dpgD.htm']],
 doc:['katrina-2005','뉴올리언스를 덮친 허리케인 카트리나']},
{id:'german',nm:'독일 전기',data:'german',i:'fog',topic:'겨울 전기',when:'독일, 2024년 12월',cut:'2024-12-10',at:'2024-12-12',atL:'12월 12일',unit:'유로',d:1,lo:0,hi:300,yl:'전기 도매 가격(1MWh, 하루 평균)',
 ticks:[['2024-12-02','12월 2일'],['2024-12-10','10일'],['2024-12-12','12일'],['2024-12-20','20일']],
 t:'해가 짧은 겨울, 바람까지 멈췄습니다',
 p:'독일은 풍력을 많이 쓰는 나라입니다. 2024년 12월, 흐린 하늘에 바람까지 잦아들었습니다. 9일 하루 평균 30.7GW이던 풍력 발전은 12일에 1.4GW가 되었습니다.[^1] 10일에 {a}였던 전기 도매값은 12일에 얼마였을까요.',
 path:['흐리고 바람 없는 날','풍력과 태양광이 함께 쉼','값이 {x}로 뜀'],
 why:'독일에서는 이런 날을 「둥켈플라우테」, 어두운 무풍이라고 부릅니다. 바람과 해가 쉬면 나머지 발전소를 거의 다 돌려야 합니다. 12일 오후 5시부터 한 시간은 936유로까지 올랐습니다.[^2] 바람이 돌아온 15일에는 하루 평균 46.8유로로 내려왔습니다.[^1]',
 also:['추워서 전기를 많이 썼고, 화력발전소 11GW쯤이 그날 돌지 않고 있었습니다.[^3]','당국이 값을 일부러 올린 흔적이 있는지 조사했지만 찾지 못했습니다.[^2]','가정은 대개 값을 길게 정해 두고 써서 바로 영향을 받지 않았습니다. 그날그날 값으로 사던 제철소는 일을 멈췄습니다.[^3]'],
 side:{data:'windde',t:'같은 때 풍력 발전',unit:'GW',d:1,p:'바람이 가장 약했던 이틀과 값이 가장 비쌌던 이틀이 겹칩니다.[^1]'},
 src:[['독일 연방네트워크청 SMARD 자료(CC BY 4.0), energy-charts.info에서 받음','https://www.energy-charts.info/charts/price_spot_market/chart.htm?l=en&c=DE'],['독일 연방네트워크청: 2024년 겨울 전기값 급등 조사 결과(2025)','https://www.smard.de/en/study-of-electricity-price-peaks-completed-218346'],['클린에너지와이어: 독일의 둥켈플라우테와 전기값(2024)','https://www.cleanenergywire.org/news/short-term-power-prices-spike-amid-new-dunkelflaute-germany-most-customers-unaffected']],
 doc:['great-smog-1952','바람이 멈춘 닷새, 런던 스모그']}];
// 문제 그림(src/img/gq-<문제>.webp, 3:2)에 보이는 것. 답이 드러나는 장면은 쓰지 않는다
const ALT={solar:'푸른 산비탈에 줄지어 놓인 태양광 패널',wind:'구름 낀 하늘 아래 바닷가에 선 풍력발전기를 올려다본 모습',texas:'눈밭에 선 가스정의 관과 밸브에 고드름이 매달린 모습',europe:'눈 없는 겨울 햇살 아래 기와지붕이 이어진 유럽의 옛 마을',harvey:'검은 비구름 아래 길이 물에 잠긴 바닷가 정유소',german:'안개 낀 겨울 들판에 멈춰 선 풍력발전기들',peak:'늦은 오후 햇볕에 누렇게 달아오른 아파트 숲',corn:'갈라진 땅에 누렇게 마른 옥수수가 선 밭',coffee:'잎과 붉은 열매에 하얗게 서리가 앉은 커피나무',cocoa:'비에 젖은 나무줄기에 노란 코코아 열매가 달린 모습',apple:'안개 낀 산 앞 과수원, 가지에 사과 하나만 달린 모습',icecream:'냉동고 안에 나란히 놓인 얼음과자와 콘, 컵 빙수',panama:'물이 줄어 흙이 드러난 호수를 등지고 갑문을 지나는 컨테이너 배',plane:'더위에 마른 사막의 활주로 끝에 멀리 선 비행기',kyoto:'개울 위로 벚꽃이 활짝 늘어진 교토의 옛 골목',heat:'햇볕 아래 나무판 위에 놓인 안전모와 장갑, 물병. 뒤로 온실이 보인다',negprice:'노란 유채밭과 송전탑 너머로 햇살 드는 마을',evcold:'눈이 쌓인 차의 옆구리에 충전 선이 꽂힌 모습',river:'푸른 강가에 선 두 개의 냉각탑',hydro:'산골짜기를 막은 활 모양 댐과 청록빛 호수',katrina:'잔잔한 바다 위에 선 석유 시추 시설',qcoal:'푸른 숲 사이를 지나는 긴 석탄 열차',hdd:'논 사이에 흰 지붕의 공장들이 모인 단지',chip:'장갑 낀 손이 든 무지갯빛 반도체 원판',ruwheat:'누렇게 익은 밀밭과 멀리 보이는 콤바인',corn14:'파란 하늘 아래 푸른 옥수수밭과 농가',indrice:'모를 낸 논과 줄지어 선 야자수',sugar:'각설탕이 담긴 그릇과 사탕수수 줄기',mustard:'노란 겨자꽃밭과 붉은 헛간',olive:'그릇에 따르는 올리브기름과 올리브 가지',krice:'산골 다랑논에서 익어 가는 벼',robusta:'두 손에 가득 담은 붉은 커피 열매',orange:'과수원에 놓인 오렌지 상자와 주스 한 잔',cabbage:'산비탈에 줄지어 자라는 배추밭',grape:'검붉은 포도송이 너머로 보이는 돌집 마을',maple:'눈이 남은 숲에서 단풍나무에 걸어 둔 양동이',sprinkler:'흰 꽃이 활짝 핀 사과 과수원',suez:'사막 사이로 난 운하를 지나는 컨테이너 배',rhine:'성과 포도밭 아래 강을 지나는 화물선',barge:'넓은 강을 따라가는 바지선 묶음',jet:'구름 위를 나는 흰 여객기',rail:'들판을 곧게 가로지르는 철길',tarts:'과일 진열대 앞에 놓인 빈 장바구니 수레',taxi:'비에 젖은 도심의 노란 택시와 우산 쓴 사람들',homerun:'파란 하늘로 떠오른 야구공과 야구장',marathon:'다리 위를 달리는 사람들의 다리와 운동화',heatill:'한여름 광장에서 솟는 바닥분수',flu:'눈 내린 창가에 놓인 찻잔과 휴지, 레몬',asthma:'풀밭 너머로 높이 솟은 뭉게구름',uv:'눈 덮인 산에 꽂힌 스키와 고글',wetsnow:'눈이 두껍게 얹힌 비닐하우스들',dustmap:'벚꽃 너머로 보이는 한강과 다리',tyside:'우주에서 내려다본 태풍의 소용돌이',dawn:'풀밭에 선 흰 백엽상',lag:'하늘에서 내려다본 바닷가의 파라솔 줄',thunder:'들판 멀리 소나기구름에서 치는 번개',rainbow:'푸른 언덕 위 흰 집과 하늘에 걸린 무지개',frost:'서리가 앉은 토끼풀과 붉은 낙엽',clouds:'작은 포구 위로 여러 높이의 구름이 몰려오는 하늘',snow:'가로등만 켜진 겨울 새벽의 빈 큰길',coldmap:'마른 갈대와 갯벌이 펼쳐진 겨울 서해안',rusa:'산줄기에 먹구름이 걸리고 높은 물결이 부서지는 바닷가'};
export const QUIZ=CHAPS.flatMap(([,l])=>l.map(id=>{const q=[...BASE,...MORE,...MORE2,...MORE3].find(x=>x.id===id);if(!q)throw Error('game: 없는 문제 '+id);return q}));
if(BOARD.ids.join()!==QUIZ.map(q=>q.id).join())throw Error('game: tools/make-game-board.py 를 다시 돌린다');for(const q of QUIZ)if(!ALT[q.id])throw Error('game: 그림 설명 없음 '+q.id);
// 날씨가 닿는 여섯 갈래(마지막 화면)
const WAYS=[['쓰는 양이 바뀜','추우면 난방이, 더우면 냉방이 늘어납니다. 가게에서 나가는 물건도 달라집니다.',['texas','europe','peak','evcold','icecream','tarts']],['나는 양이 바뀜','가뭄과 서리, 지나친 비는 거둘 것을 줄입니다. 나무가 죽으면 몇 해를 갑니다.',['corn14','ruwheat','krice','olive','coffee','cocoa']],['발전량이 바뀜','해와 바람, 물은 날씨가 곧 연료입니다.',['solar','wind','german','negprice','hydro','river']],['길목이 막힘','공장과 강, 운하가 멈추면 재료는 남고 물건은 모자랍니다.',['harvey','hdd','panama','rhine','barge','plane']],['몸과 때가 바뀜','꽃이 피는 날도, 바깥에서 일하고 달릴 수 있는 시간도 날씨가 정합니다.',['kyoto','grape','heat','heatill','marathon','flu']],['미리 읽음','하늘과 일기도를 읽으면 하루 먼저 채비할 수 있습니다.',['clouds','coldmap','rusa','dustmap','thunder','frost']]];
// d 가 'apr' 이면 4월 1일을 1로 센 날짜
const f=(v,d)=>d==='apr'?(n=>n>0?`4월 ${n}일`:`3월 ${31+n}일`)(Math.round(v)):v.toLocaleString('ko-KR',{minimumFractionDigits:d,maximumFractionDigits:d}).replace('-','−');
const times=r=>r>=1.5?(r<10?r.toFixed(1).replace(/\.0$/,''):Math.round(r))+'배':r>=1?Math.round((r-1)*100)+'% 오름':Math.round((1-r)*100)+'% 내림';
const nameOf=k=>typeof k==='number'?`초속 ${k}m`:/^\d{4}-\d\d$/.test(k)?`${k.slice(0,4)}년 ${+k.slice(5)}월`:/^\d{4}-/.test(k)?`${+k.slice(5,7)}월 ${+k.slice(8)}일`:k;
export function game({L,ico,esc,docs}){
 const pack=[];
 const ART=['ci','cs','as','ns']; // 비를 앞선 구름 넷의 그림(src/img/game-*.webp). 문제의 items 와 같은 차례
 const mapSvg=q=>{const m=MAPS.at[q.map],kk=600/(50*Math.cos(37*Math.PI/180)),pt=(lo,la)=>[(lo-100)*Math.cos(37*Math.PI/180)*kk,(52-la)*kk];
  const z=q.box?q.box[2]/600:1,D=(q.dots||[['서울',126.98,37.57,1]]).map(([t,lo,la,sd,dy=0])=>[t,...pt(lo,la),sd,dy]);
  const lb=m.labels.filter(([x,y])=>D.every(([,a,b,sd,dy])=>Math.abs(x-a-sd*26*z)>50*z||Math.abs(y-b-dy)>20*z)); // 도시 이름과 겹치는 기압 숫자는 뺀다
  const[bx,by,bw,bh]=q.box||[0,0,MAPS.w,MAPS.h],pc=(o,v,t)=>t-v?(o/(t-v)*100).toFixed(2):0; // 바탕은 tools/make-map.py wx 로 만든 입체 지도. 보이는 범위만큼 키워 깐다
  return`<svg class="gvxp" style="--z:${z.toFixed(3)};background-size:${(MAPS.w/bw*100).toFixed(2)}% ${(MAPS.h/bh*100).toFixed(2)}%;background-position:${pc(bx,bw,MAPS.w)}% ${pc(by,bh,MAPS.h)}%" viewBox="${q.box?q.box.join(' '):`0 0 ${MAPS.w} ${MAPS.h}`}" role="img" aria-label="${esc(q.say)}"><path class="ld0" d="${MAPS.land}"/><path class="ib0" d="${m.lines.filter(l=>l[0]%20).map(l=>l[1]).join('')}"/><path class="ib1" d="${m.lines.filter(l=>!(l[0]%20)).map(l=>l[1]).join('')}"/>
${lb.map(([x,y,v])=>`<text class="hp${v%8?' o':''}" x="${x}" y="${(y+5*z).toFixed(1)}">${v}</text>`).join('')}${D.map(([t,x,y,sd,dy])=>`<circle class="ct" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(5.5*z).toFixed(1)}"/><text class="cn" x="${(x+sd*11*z).toFixed(1)}" y="${(y+6*z+dy).toFixed(1)}" text-anchor="${sd>0?'start':'end'}">${t}</text>`).join('')}${m.marks.map(([t,x,y])=>`<text class="${t==='고'?'hi':'lw'}" x="${x}" y="${y+9*z}">${t}</text>`).join('')}
<g class="aw"><path d="${q.arrow}" marker-end="url(#aw-${q.id})"/></g><defs><marker id="aw-${q.id}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs></svg><p class="gvxn">선은 기압이 같은 곳을 이은 등압선(hPa)입니다. 간격이 좁을수록 바람이 셉니다.<span> 화살표는 ${q.air} 들어온 길입니다.</span></p>`};
 const secs=QUIZ.map((q,n)=>{
  const ref=t=>t.replace(/((?:\[\^\d+\])+)/g,m=>`<sup>${[...m.matchAll(/\d+/g)].map(x=>{if(!q.src[x[0]-1])throw Error('game: '+q.id+' 없는 출처 '+x[0]);return`<a href="#${q.id}-s${x[0]}">${x[0]}</a>`}).join(' ')}</sup>`);
  const used=JSON.stringify([q.p,q.why,q.also,q.side]);q.src.forEach((x,i)=>{if(!used.includes(`[^${i+1}]`)&&i&&!(q.map&&i===q.src.length-1))throw Error('game: '+q.id+' 부르지 않은 출처 '+(i+1))});
  const doc=q.doc&&docs.get(q.doc[0]);if(q.doc&&!doc)throw Error('game: '+q.id+' 없는 문서 '+q.doc[0]);
  let fill=t=>ref(esc(t)),qb,tail='';
  if(!q.mode){
   const s=DATA[q.data],val=k=>{const r=s.find(x=>x[0]===k);if(!r)throw Error('game: '+q.id+' 기록에 없는 자리 '+k);return r[1]},a=val(q.cut),b=val(q.at),u=v=>f(v,q.d)+q.unit;
   fill=t=>ref(esc(t).replace('{a}',`<b>${u(a)}</b>`).replace('{x}',q.df?f(Math.abs(b-a),q.d)+q.unit+(b>a?' 높음':' 낮음'):times(b/a)));
   const tb=(rows,unit,d,cap)=>`<details class="gtb"><summary>${cap} 표로 보기</summary><div><table><tbody>${rows.map(([k,v])=>`<tr><th scope="row">${nameOf(k)}</th><td>${f(v,d)}${unit}</td></tr>`).join('')}</tbody></table></div></details>`;
   tail=tb(s,q.unit,q.d,q.yl)+(q.side?tb(DATA[q.side.data],q.side.unit,q.side.d,q.side.t):'');
   pack.push({id:q.id,s,cut:q.cut,at:q.at,atL:q.atL,unit:q.unit,d:q.d,lo:q.lo,hi:q.hi,yl:q.yl,xu:q.xu||'',df:q.df,ticks:q.ticks,nm:q.nm,side:q.side&&{s:DATA[q.side.data],unit:q.side.unit,d:q.side.d,lo:q.side.lo||0,hi:q.side.hi,ticks:q.side.ticks||q.ticks,yl:q.side.t}});
   qb=`<div class="gch" data-c></div>
<div class="gct" hidden><p class="gnow" aria-live="polite"></p><label><span class="vh">${q.atL} 예측</span><input type="range" min="0" max="1000" step="1"></label><p class="ghint">점을 위아래로 끌거나 막대를 미세요.${q.d==='apr'?'':' 끝까지 밀면 눈금이 늘어납니다.'}</p><button class="btn go" type="button" data-ok>이 값으로 맞혀 보기</button></div>
<div class="gvd"><p class="gab${q.d==='apr'?' sm':''}"><span><small>${nameOf(q.cut)}</small>${f(a,q.d)}</span><i aria-hidden="true"></i><span><small>${nameOf(q.at)}</small><b>${f(b,q.d)}<em>${q.unit}</em></b></span></p><p class="gvxe" role="status"></p></div>`;
  }else{
   const od=q.mode==='order',l=od?q.items:q.opts,mix=q.mix||l.map((_,i)=>i);if([...mix].sort().join()!==l.map((_,i)=>i).join())throw Error('game: '+q.id+' mix');
   pack.push({id:q.id,m:q.mode,nm:q.nm,yl:q.yl,how:q.how,l:l.map(x=>x[0]),ok:q.ok});
   qb=`${q.map?mapSvg(q):''}<${od?'ol':'ul'} class="gop${od?' od':''}${q.art?' art':''}" data-op>${mix.map(i=>`<li${!od&&i===q.ok?' class="y"':''} data-i="${i}"><button type="button" aria-pressed="false" disabled>${q.art?`<img src="img/game-${ART[i]}.webp" width="960" height="720" alt="" loading="lazy" decoding="async">`:''}${od?`<i class="gno"><span>${i+1}</span></i>`:''}<span><b>${esc(l[i][0])}</b><small>${esc(l[i][1])}</small>${od?`<em>${esc(l[i][2])}</em>`:''}</span></button></li>`).join('')}</${od?'ol':'ul'}>
<div class="gct" hidden><p class="gnow" aria-live="polite"></p><button class="btn go" type="button" data-ok disabled>${od?'이 차례로 맞혀 보기':'이것으로 맞혀 보기'}</button></div>
<div class="gvd">${q.res?`<p class="gab${q.res.length>1&&q.res.some(x=>x[1].length>6)?' sm':''}">${q.res.map(([t,v,un],i)=>`<span><small>${esc(t)}</small>${i===q.res.length-1?`<b>${esc(v).replace(/^-/,'−')}<em>${un}</em></b>`:esc(v).replace(/^-/,'−')+(un?`<em>${un}</em>`:'')}</span>`).join('')}</p>`:''}<p class="gvxe" role="status"></p></div>`;
  }
  return`<section class="gq${q.mode?' m-'+q.mode:''}" id="${q.id}" aria-labelledby="${q.id}-t">
<div class="gqa"><img src="img/gq-${q.id}.webp" width="1200" height="800" alt="${ALT[q.id]}"${n?' loading="lazy"':''} decoding="async">
<p class="gk0">${ico(q.i)}${q.topic} · ${q.when}</p><h2 id="${q.id}-t" tabindex="-1">${q.t}</h2><p>${fill(q.p)}</p></div>
<div class="gqb"><p class="gyl"><b>${q.yl}</b><span>${q.unit||''}</span></p>${qb}</div>
<div class="gqr"><ol class="gpt" aria-label="날씨가 닿은 길">${q.path.map(x=>`<li>${fill(x)}</li>`).join('')}</ol>
<div class="gr2"><div><h3>왜 그랬을까요</h3><p>${fill(q.why)}</p>${q.side?`<h3>${q.side.t} <small>${q.side.unit}</small></h3><div class="gch sm" data-side></div><p>${ref(esc(q.side.p))}</p>`:''}</div><div><h3>${q.mode?'':'날씨 말고 '}함께 볼 것</h3><ul>${q.also.map(x=>`<li>${ref(esc(x))}</li>`).join('')}</ul>${doc?`<p class="gdoc"><a href="${L(doc.slug)}">${esc(q.doc[1])}</a></p>`:''}</div></div>
<div class="gsr"><h3>자료</h3><ol>${q.src.map(([t,h],i)=>`<li id="${q.id}-s${i+1}"><a href="${h}" rel="noopener">${esc(t)}</a></li>`).join('')}</ol>${tail}</div></div></section>`});
 return{here:'game',url:'game',cls:'gm0',title:'날씨가 바꾼 값 | 날씨위키',og:'world-og.jpg',desc:`한파와 천연가스, 가뭄과 올리브기름, 일기도와 폭설. 실제 기록에서 고른 문제 ${QUIZ.length}개로 그다음을 맞혀 보며 날씨와 산업, 살림의 관계를 배웁니다.`,
  js:`<script>window.WWG=${JSON.stringify(pack).replace(/</g,'\\u003c')}</script><script src="game.js"></script>`,imgs:[...QUIZ.map(q=>'gq-'+q.id),'game-map','game-map-d','game-all',...['ci','cs','as','ns'].map(k=>'game-'+k)],
  body:`<link rel="stylesheet" href="game.css"><div class="wrap gvx" id="gm"><header class="gvxh"><h1>날씨가 바꾼 값</h1><p>실제로 있었던 날씨입니다. 그다음에 무슨 일이 있었을지 맞혀 보세요.</p></header>
<div class="gtl"><details class="gal"><summary>${ico('grid')}<span>전체 문제</span><small>${QUIZ.length}</small></summary><div class="gab0" style="--r:${BOARD.r}">${CHAPS.map(([t,l])=>`<section><h2>${t}</h2><ul>${l.map(id=>{const n=BOARD.ids.indexOf(id);return`<li><a href="#${id}" data-g="${n}"><i style="background-position:${(n%BOARD.c*100/(BOARD.c-1)).toFixed(3)}% ${((n/BOARD.c|0)*100/(BOARD.r-1)).toFixed(3)}%"></i><span>${QUIZ[n].topic}</span></a></li>`}).join('')}</ul></section>`).join('')}</div></details><button class="btn line" type="button" data-rnd hidden>${ico('spark')}아무 문제나</button></div>
<nav class="gst" aria-label="문제 고르기" hidden><ul class="gcp">${CHAPS.map(([t,l],i)=>`<li><a href="#${l[0]}" data-p="${i}">${t}<small></small></a></li>`).join('')}</ul>
${CHAPS.map(([t,l],i)=>`<ol data-l="${i}" aria-label="${t}">${l.map(id=>{const n=QUIZ.findIndex(x=>x.id===id),q=QUIZ[n];return`<li><a href="#${id}" data-n="${n}">${ico(q.i)}<span>${q.topic}</span></a></li>`}).join('')}</ol>`).join('')}</nav>
${secs.join('\n')}
<div class="gnx" hidden><button class="btn line" type="button" data-prev>이전</button><button class="btn go" type="button" data-next>다음 문제</button></div>
<section class="gend" id="ways" aria-labelledby="ways-t"><div class="grs" hidden></div><h2 id="ways-t" tabindex="-1">날씨가 우리에게 닿는 여섯 갈래</h2><ul class="gws">${WAYS.map(([t,p,l])=>`<li><h3>${t}</h3><p>${p}</p><p class="gwl">${l.map(id=>{const q=QUIZ.find(x=>x.id===id);return`<a href="#${id}">${ico(q.i)}${q.nm}</a>`}).join('')}</p></li>`).join('')}</ul>
<p class="fine">같은 날씨라도 쌓아 둔 양, 전쟁, 정책, 다른 나라의 사정에 따라 값은 다르게 움직입니다. 지난 일을 배우는 놀이일 뿐, 앞으로의 값을 알려 주거나 사고팔기를 권하지 않습니다.</p><p class="gag" hidden><button class="btn line" type="button" data-again>처음부터 다시</button></p></section></div>`}}
