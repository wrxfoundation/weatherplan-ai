// 「세계의 날씨기업」: 태어난 이야기(#born) · 회사 표(#list) · 주인이 바뀐 회사(#owner) · 블록체인 쪽(#chain)
// 회사 이름을 적는 쪽은 여기뿐이다. 순위를 매기지 않고, 회사가 스스로 한 말(c)과 밖에서 확인한 것(o)을 갈라 적는다
// 숫자는 모두 SRC 의 쪽을 열어 읽고 적었다. 문장 속 {열쇠} 가 출처 번호가 된다. 블록체인 쪽은 몇 달 만에도 바뀌니 고칠 때 READ 도 다시 적는다
// REL 은 만드는 사람과 관계있는 곳. 빼려면 false 로 바꾼다(케이웨더 · 웰비안 랩스 줄과 밝힘 글이 함께 사라진다)
const READ='2026년 12월 28일',REL=true;
const SRC={
 wn1:['웨더뉴스: 1970년 1월의 폭탄저기압과 회사의 시작 (2026년 1월 31일, 일본어)','https://weathernews.jp/news/202601/310156/'],
 wn2:['도요게이자이: 웨더뉴스 사장 이야기 (일본어)','https://toyokeizai.net/articles/-/810241'],
 wn3:['웨더뉴스: 회사 개요','https://global.weathernews.com/corporate-outline/'],
 di1:['벤처스퀘어: 디아이랩 대표 이야기 (2026년 1월 31일)','https://www.venturesquare.net/1035535/'],
 di2:['더브이씨: 디아이랩','https://thevc.kr/dilab'],
 di3:['에너지경제: 기상산업대상 수상 (2025년 8월)','https://m.ekn.kr/view.php?key=20250827027460908'],
 wc1:['기업 백과: 날씨 방송 회사의 역사','https://www.encyclopedia.com/books/politics-and-business-magazines/weather-channel-companies'],
 wc2:['웨더 언더그라운드: 존 콜먼을 기억하며','https://www.wunderground.com/cat6/weather-channel-founder-john-coleman-dies'],
 wc3:['테크크런치: 웨더컴퍼니 매각 완료 (2016년 1월 29일)','https://techcrunch.com/2016/01/29/ibm-watson-weather-company-sale/'],
 wc4:['프란시스코 파트너스: 웨더컴퍼니 인수 완료 (2024년 2월)','https://www.franciscopartners.com/media/francisco-partners-completes-acquisition-of-the-weather-company'],
 vai:['바이살라: 회사 이야기','https://www.vaisala.com/en/vaisala-company/our-story'],
 acc:['아큐웨더: 회사 소개','https://corporate.accuweather.com/company/about-us/'],
 cl1:['브라질 저널: 클리마템포를 세운 부부 (포르투갈어)','https://braziljournal.com/o-casal-do-climatempo-voltou-com-um-canal-de-tv-o-conteudo-e-preocupante'],
 cl2:['수노: 스톰지오, 클리마템포 인수 (2019년, 포르투갈어)','https://www.suno.com.br/noticias/lider-stormgeo-compra-climatempo/amp/'],
 kw:['시대: 케이웨더 코스닥 상장 (2024년 2월)','https://www.sidae.com/article/2024022115352253319'],
 sky:['쿼츠: 인도 몬순을 두고 갈린 두 예보 (2023)','https://qz.com/imd-and-skymet-are-still-figuring-out-indias-weather-1850326414'],
 ubi:['유비멧: 회사 소개','https://www.ubimet.com/en/company/about-ubimet/'],
 mb1:['메테오블루: 회사 소개','https://content.meteoblue.com/en/about-us'],
 mb2:['메테오블루: 윈디와 손잡다 (2024년 6월 12일)','https://www.meteoblue.com/en/blog/article/show/40369'],
 moj:['모지톈치: 회사 소개 (중국어)','https://www.moji.com/zh-CN/about/'],
 mm1:['테크크런치: 메테오매틱스 (2025년 1월 29일)','https://techcrunch.com/2025/01/29/meteomatics-eyes-u-s-expansion-for-its-enterprise-focused-weather-forecasting-tools/'],
 mm2:['메테오매틱스: 회사 소개','https://www.meteomatics.com/en/about-us/'],
 tm1:['투모로우아이오: 회사 소개','https://www.tomorrow.io/company/'],
 tm2:['새틀라이트 투데이: 투모로우아이오의 다음 위성 (2026년 9월 10일)','https://www.satellitetoday.com/imagery-and-sensing/2026/09/10/york-space-to-build-tomorrow-ios-next-gen-deepsky-constellation/'],
 ig1:['세계식량계획: 이그니티아','https://innovation.wfp.org/project/ignitia'],
 ig2:['미국 대기과학대학연합: 서아프리카 농부에게 가는 예보 (2015)','https://news.ucar.edu/17896/saving-farmers-money-tropical-west-africa'],
 om:['오픈메테오: 소개','https://open-meteo.com/en/about'],
 wi:['웨더아이: 회사 소개','https://weatheri.co.kr/company/company_01.php'],
 cam:['캠벨 사이언티픽: 회사 소개','https://www.campbellsci.com/about'],
 net:['테크크런치: 르그랑, 넷아트모 인수 (2018년 11월 14일)','https://techcrunch.com/2018/11/14/legrand-acquires-smart-home-startup-netatmo/'],
 nes:['넷아트모: 날씨 측정기','https://www.netatmo.com/en-gb/smart-weather-station'],
 spi:['스파이어 글로벌: 첫 화면','https://spire.com/'],
 wb1:['테크크런치: 윈드본의 풍선 예보 (2026년 6월 1일)','https://techcrunch.com/2026/06/01/this-ai-weather-startup-is-out-forecasting-government-agencies/'],
 wb2:['IEEE 스펙트럼: 풍선과 부표로 하는 AI 예보','https://spectrum.ieee.org/ai-weather-forecasting-balloons-buoys'],
 sd1:['미국 해양대기청: 허리케인 안에서 찍은 영상 (2021년 9월 30일)','https://www.noaa.gov/news-release/world-first-ocean-drone-captures-video-from-inside-hurricane'],
 sd2:['세일드론: 회사 소개','https://www.saildrone.com/about'],
 des:['데카르트 언더라이팅: 회사 소개','https://descartesunderwriting.com/about/descartes-underwriting'],
 de2:['데카르트 언더라이팅: 첫 화면','https://descartesunderwriting.com/'],
 aw:['한국기상산업기술원: 기상산업대상 수상 사례집 (2025년 12월, PDF)','https://www.kmiti.or.kr/_img/web/kmitipdf251230.pdf'],
 wal:['월드에어라이브: 자료의 출처','https://worldairlive.com/sources.html'],
 st:['충남일보: 2025년 기상산업 실태조사 (2026)','https://www.chungnamilbo.co.kr/news/articleView.html?idxno=917913'],
 wx1:['웨더엑스엠: 회사 소개','https://weatherxm.com/company/'],
 wx2:['웨더엑스엠: 관측망','https://weatherxm.com/network/'],
 wx3:['디핀 빌더스: 웨더엑스엠 보고서 (2026년 6월 5일)','https://depin.builders/reports/weatherxm'],
 wx4:['웨더엑스엠: 다음 시기를 준비하며 (2026년 5월 20일)','https://weatherxm.com/blog/weatherxm-community-update-preparing-for-the-next-era-of-wxm-7376910c1ca4/'],
 nu1:['누빌라: 첫 화면','https://nubila.ai/'],
 nu3:['누빌라: 관측기 안내','https://dashboard.nubila.ai/'],
 nu2:['루트데이터: 누빌라 소식 (2026년 10월 29일)','https://www.rootdata.com/news/807163'],
 sx:['피크: 스카이엑스 합류 (2024년 10월 1일)','https://www.peaq.xyz/blog/skyx-joins-the-peaqosystem'],
 dc1:['나스닥 기고: 디클라이밋','https://www.nasdaq.com/articles/dclimate:-smart-contracts-for-the-warming-world'],
 dc2:['디클라이밋: 첫 화면','https://www.dclimate.net/'],
 ar1:['코인데스크: 아볼의 재보험 플랫폼 (2023년 6월 20일)','https://www.coindesk.com/business/2023/06/20/climate-risk-firm-arbol-launches-ai-and-blockchain-powered-reinsurance-platform'],
 ar2:['아볼: 회사 소개','https://www.arbol.io/about'],
 et1:['이더리스크: 첫 화면','https://etherisc.com/'],
 et2:['재보험 뉴스: 케냐 농부 7천 명 (2023년 3월 29일)','https://www.reinsurancene.ws/lemonade-crypto-climate-coalition-protects-nearly-7000-kenyan-farmers/'],
 pw1:['디크립트: 공기를 재는 프랑스 새 회사 (2020)','https://decrypt.co/17452/this-french-startup-aims-to-fight-air-pollution-using-blockchain'],
 pw2:['프랑스 기업 등기 정보: 플래닛워치 (프랑스어)','https://www.societe.com/societe/planetwatch-880415724.html'],
 ac1:['아큐웨더: 체인링크 노드 가동 (2021년 12월)','https://corporate.accuweather.com/newsroom/blog/the-accuweather-chainlink-node-is-now-live-making-weather-based-blockchain-applications-possible/'],
 we1:['국민일보: 케이웨더 「웰비안」 출시 (2026년 9월 8일)','https://www.kmib.co.kr/article/20260908500930'],
 we2:['이투데이: 웰비안 랩스 대표 인터뷰 (2026년 11월 17일)','https://www.etoday.co.kr/news/view/2649346'],
 we3:['웨더마켓: 이용약관 1.2판 (2026년 11월 11일)','https://weathermarket.io/terms'],
 we4:['웨더마켓: 자료와 증명','https://weathermarket.io/proof'],
 we5:['웨더파이: 모의 거래소 약관 (2026년 11월 25일)','https://weatherfi.io/terms']};
// [해, 회사, 제목, 이야기]
const BORN=[
 ['1931','바이살라','핀란드 숲에 떨어진 작은 기계','한겨울 핀란드의 소나무 숲에서 작은 쇳덩이가 발견됐습니다. 풍선에 매달려 하늘을 재던 라디오존데였습니다. 기계는 기상학자 빌호 바이살라 교수의 손에 들어갔고, 그는 뜯어본 뒤 생각은 좋은데 솜씨가 서툴다고 했다고 합니다. 직접 고쳐 만든 기계는 1936년 바다를 건너 매사추세츠 공과대학으로 갔습니다. 회사의 첫 주문이었습니다.{vai}'],
 ['1970','웨더뉴스','뱃사람 열다섯 명을 잃은 바다','1월 31일 일본 오나하마항 앞바다에서 화물선이 가라앉아 선원 15명이 숨졌습니다. 하루 만에 기압이 32hPa이나 떨어진 폭탄저기압이었습니다.{wn1} 상사 직원이던 이시바시 히로요시는 뱃사람의 목숨을 지키고 싶다며 기상 일로 옮겼고, 1986년 회사를 세웠습니다.{wn2}'],
 ['1982','웨더컴퍼니','벽장이라 불린 방송국','날씨만 내보내겠다는 방송이 5월 2일 미국에서 시작됐습니다. 첫 스튜디오는 가로세로 4.6m쯤이었고, 사람들은 그 방을 날씨 벽장이라고 불렀습니다.{wc1,wc2} 26년 뒤 이 회사는 35억 달러에 팔립니다.{wc3}'],
 ['2007','디아이랩','산에 닿지 못한 낙뢰 경보','북한산에 벼락이 떨어지던 날, 공군 기상장교 명광민은 강한 낙뢰가 다가오는 것을 알고 부대에 경보를 냈습니다. 산을 오르던 사람들에게는 알릴 길이 없었습니다. 그 일이 오래 남아, 2020년 날씨 자료를 다루는 회사를 세웠다고 합니다.{di1,di2}']];
// 지역: kr 우리나라 · as 아시아 · eu 유럽 · na 북미 · sg 중남미와 아프리카
const REG=[['all','모두'],['kr','우리나라'],['as','아시아'],['eu','유럽'],['na','북미'],['sg','중남미 · 아프리카']];
const KIND={c:'회사가 밝힌 것',o:'밖에서 확인',b:'둘 다'};
// 묶음마다 [이름, 원래 이름, 나라, 지역, 세운 해('' 는 확인 못 함), 누리집, 글, 근거, 연표에 넣는 짧은 이름]
const LIST=[
 ['make','재는 곳','loupe','하늘과 땅, 바다에 기구를 놓고 값을 얻습니다.',[
  ['바이살라','Vaisala','핀란드','eu','1936','https://www.vaisala.com/','라디오존데와 습도계 같은 관측기를 만듭니다. 일하는 사람은 2,400명이 넘고, 150개 넘는 나라에 기기를 보낸다고 합니다. 세운 해 자리에는 첫 주문을 받은 해를 적었습니다.{vai}','c'],
  ['캠벨 사이언티픽','Campbell Scientific','미국','na','1974','https://www.campbellsci.com/','유타주 로건에서 관측값을 모아 적는 기록 장치를 만듭니다. 사람이 없는 관측소의 두뇌 같은 기계입니다.{cam}','c'],
  ['넷아트모','Netatmo','프랑스','eu','','https://www.netatmo.com/','집 안팎의 온도와 습도, 공기를 재는 가정용 측정기를 팝니다.{nes} 2018년 전기설비 회사 르그랑이 사들였습니다.{net}','b'],
  ['스파이어 글로벌','Spire Global','미국','na','','https://spire.com/','위성을 직접 만들고 띄워 하늘에서 날씨를 살피고 비행기의 움직임을 읽습니다.{spi}','c'],
  ['세일드론','Saildrone','미국','na','','https://www.saildrone.com/','사람 없는 돛배로 바다를 잽니다.{sd2} 2021년 9월에는 한 척이 4등급 허리케인 샘 안으로 들어갔습니다. 물결은 15m쯤, 바람은 시속 193km를 넘었고 영상까지 찍어 보냈습니다.{sd1}','b'],
  ['윈드본','WindBorne Systems','미국','na','2019','https://windbornesystems.com/','스탠퍼드 대학 학생들이 세웠습니다. 오래 떠 있는 풍선을 15곳에서 띄워 하늘을 재고 그 값으로 예보합니다. 떠 있는 풍선은 약 400개라는 보도와 약 600개라는 보도가 있습니다.{wb1,wb2}','o'],
  ['솔탑','','우리나라','kr','','','천리안위성 2A호 지상국의 기술을 살려 배에서 쓰는 기상방송 수신기를 만들었습니다. 2020년 기상산업대상 국무총리상을 받았습니다.{aw}','o'],
  ['웨덱스','','우리나라','kr','','','라디오존데를 만듭니다. 인도에 34,400대를 보냈고, 태국과 캄보디아에도 관측 장비를 놓았습니다. 2022년 기상산업대상 기상청장상을 받았습니다.{aw}','o'],
  ['에스이랩','','우리나라','kr','','','태양의 흑점을 저절로 찾아내 우주 날씨를 살피는 기술로 2021년 기상산업대상 기상청장상을 받았습니다.{aw}','o'],
  ['딥비전스','','우리나라','kr','','','길가의 카메라 영상만 보고 미세먼지 농도를 읽습니다. 2025년 기상산업대상 환경부장관상을 받았습니다.{aw}','o'],
  ['월드에어라이브','World Air Live','적혀 있지 않음','','','https://worldairlive.com/','여러 나라가 공개한 실내외 공기질 값을 세계지도 하나에 모은 누리집입니다.{wal} 누가 운영하는지는 쪽에 적혀 있지 않습니다.','c']]],
 ['tell','내다보는 곳','cloud','모은 값으로 내일을 계산하고, 쓸 사람에게 맞춰 다시 적습니다.',[
  ['아큐웨더','AccuWeather','미국','na','1962','https://www.accuweather.com/','조엘 마이어스가 펜실베이니아주 스테이트칼리지에서 시작했습니다. 1972년부터 라디오와 텔레비전 방송국에 예보를 댔습니다.{acc}','c'],
  ['웨더컴퍼니','The Weather Company','미국','na','1982','https://www.weathercompany.com/','날씨만 내보내는 방송에서 출발했습니다. 방송은 떼어 내고 지금은 앱과 기업용 예보를 만듭니다. 주인이 여러 번 바뀌었습니다.{wc3,wc4}','b'],
  ['웨더뉴스','Weathernews','일본','as','1986','https://global.weathernews.com/','배가 지날 길을 골라 주는 바다 예보가 뿌리입니다. 21개 나라 31곳에서 1,105명이 일하고, 2026년 5월까지 한 해 매출은 약 245억 엔입니다.{wn3}','c'],
  ['클리마템포','Climatempo','브라질','sg','1988','https://www.climatempo.com.br/','나라의 기상기관에서 일하던 부부가 상파울루에 세웠습니다.{cl1} 2019년 노르웨이의 스톰지오가 지분 51퍼센트를 사들였습니다.{cl2}','o'],
  ['케이웨더','KWeather','우리나라','kr','1997','https://www.kweather.co.kr/','기업에 맞춤 예보를 하고, 실내외 3만여 곳에서 공기를 잽니다. 2024년 2월 22일 코스닥에 올랐습니다.{kw}','o','rel'],
  ['스카이멧','Skymet','인도','as','2003','https://www.skymetweather.com/','언론인이던 자틴 싱이 방송용 날씨 그림을 만들며 시작했고 2012년부터 예보를 냈습니다. 2023년에는 몬순을 두고 인도 기상청과 다른 전망을 내놓았습니다.{sky}','o'],
  ['유비멧','UBIMET','오스트리아','eu','2004','https://www.ubimet.com/','화학을 하던 사람과 기상을 하던 사람이 빈 대학의 물리 강의에서 만나 세웠습니다.{ubi}','c'],
  ['메테오블루','meteoblue','스위스','eu','2006','https://www.meteoblue.com/','바젤 대학에서 만든 날씨 모형이 회사가 됐습니다.{mb1} 2024년 윈디를 운영하는 회사가 절반 넘는 지분을 샀습니다.{mb2}','c'],
  ['모지톈치','墨迹天气','중국','as','2010','https://www.moji.com/','휴대폰 날씨 앱에서 출발했습니다. 199개 나라 20만 도시의 날씨를 볼 수 있다고 합니다.{moj}','c'],
  ['메테오매틱스','Meteomatics','스위스','eu','2012','https://www.meteomatics.com/','날씨를 재는 드론을 땅 위 6km까지 올립니다.{mm2} 그 값을 110곳 넘는 자료와 합쳐 예보합니다.{mm1}','b'],
  ['윈디','Windy','체코','eu','2014','https://www.windy.com/','바람이 흐르는 모습을 지도 위에 그려 보여 줍니다. 프라하에 있습니다.{mb2}','c'],
  ['투모로우아이오','Tomorrow.io','미국','na','2016','https://www.tomorrow.io/','세 사람이 세웠습니다.{tm1} 예보 회사이면서 위성도 띄웁니다. 비를 보는 마이크로파 위성 11기를 돌리고 있습니다.{tm2}','b'],
  ['디아이랩','','우리나라','kr','2020','https://dilab.kr/','비가 어디에 얼마나 올지 촘촘히 셈합니다. 2025년 기상산업대상 국무총리상을 받았습니다.{di3}','o'],
  ['이그니티아','Ignitia','가나','sg','','https://www.ignitia.info/','열대의 소나기를 내다보아 농부에게 문자로 보냅니다.{ig2} 아프리카 11개 나라에서 소농 300만 명 넘게 받았다고 합니다.{ig1}','b'],
  ['오픈메테오','Open-Meteo','스위스','eu','','https://open-meteo.com/','누구나 가져다 쓸 수 있게 코드를 열어 둔 날씨 자료 창구입니다. 돈벌이가 아니면 거저 씁니다.{om} 날씨위키의 지난 날씨 값도 여기에서 받았습니다.','c'],
  ['웨더아이','','우리나라','kr','','https://weatheri.co.kr/','날씨 정보와 읽을거리를 만들어 여러 매체로 기업과 개인에게 보냅니다.{wi}','c'],
  ['식스티헤르츠','','우리나라','kr','','','전국 재생에너지 발전소 8만여 곳이 내일 낼 전기를 내다봅니다. 2023년 기상산업대상 환경부장관상을 받았습니다.{aw}','o'],
  ['에스케이플래닛','','우리나라','kr','','','차가 달리는 소리를 듣고 길이 얼었는지 가려냅니다. 2023년 기상산업대상 국무총리상을 받았습니다.{aw}','o']]],
 ['bear','위험을 떠안는 곳','scale','정한 날씨가 오면 정한 돈을 내주기로 약속합니다.',[
  ['아볼','Arbol','미국','na','2018','https://www.arbol.io/','농가와 에너지 회사에 비나 기온을 잣대로 삼는 보험을 팝니다.{ar2} 블록체인을 앞세우던 때도 있었습니다. 아래에서 다시 나옵니다.','c'],
  ['데카르트 언더라이팅','Descartes Underwriting','프랑스','eu','2019','https://descartesunderwriting.com/','허리케인과 우박, 산불처럼 큰 재해의 지수형 보험을 다룹니다.{des} 60개 넘는 나라에 상품을 낸다고 합니다.{de2}','c']]]];
// 연표에만 더하는 곳(블록체인 표에 있는 회사)
const PLUS=[['플래닛워치',2020],['웨더엑스엠',2022]];
const OWN=[
 ['2008','웨더컴퍼니','투자회사들이 함께 35억 달러에 샀습니다.','wc3'],
 ['2016','웨더컴퍼니','IBM이 방송만 빼고 샀습니다.','wc3'],
 ['2018','넷아트모','전기설비 회사 르그랑이 샀습니다.','net'],
 ['2019','클리마템포','노르웨이의 스톰지오가 51퍼센트를 샀습니다.','cl2'],
 ['2024','웨더컴퍼니','투자회사 프란시스코 파트너스가 샀습니다. 다시 홀로 선 회사가 됐습니다.','wc4'],
 ['2024','메테오블루','윈디를 운영하는 회사가 절반 넘게 샀습니다.','mb2']];
const STEP=[['house','기계를 삽니다','지붕이나 방에 작은 관측기를 놓습니다.'],['cloud','값을 보냅니다','온도와 비, 공기의 값이 쉬지 않고 올라갑니다.'],['mark','맞는지 봅니다','둘레의 값과 견주어 이상한 값을 거르고 기록을 남깁니다.'],['scale','토큰을 받습니다','값을 보탠 만큼 디지털 표를 받습니다. 이 표의 시세는 늘 오르내립니다.']];
const ST={on:'돌아간다고 밝힘',beta:'시험 단계',half:'고쳐 짜는 중',gone:'블록체인이 뒤로 물러남',end:'문 닫음',unk:'지금 상태 확인 못 함'};
// [이름, 원래 이름, 나라, 상태, 스스로 한 말, 밖에서 확인한 것, rel]
const CHAIN=[
 ['웨더엑스엠','WeatherXM','스위스 · 그리스','half','집집마다 놓은 관측기 9,500대 이상이 85개 넘는 나라에 있고, 6,000대 이상이 움직인다고 합니다(2026년 11월).{wx1,wx2} 5월에는 보상 방식을 다시 짜고 있고, 한 거래소에서 토큰을 내린다고 알렸습니다.{wx4}','조사 보고서는 놓인 9,787대 가운데 6,079대가 움직인다고 적었습니다. 나라는 81개입니다(2026년 6월).{wx3}'],
 ['누빌라','Nubila','적혀 있지 않음','on','햇빛으로 도는 관측기를 내놓고{nu3}, 모은 값을 AI와 예측시장에 댄다고 합니다.{nu1}','2026년 10월 관측기 2만 대 넘게 이어졌다는 소식이 실렸는데, 회사가 밝힌 수를 옮긴 것입니다.{nu2} 따로 센 자료는 찾지 못했습니다.'],
 ['스카이엑스','SkyX','확인 못 함','unk','공식 누리집을 열지 못했습니다.','2024년 10월 한 블록체인에 들어간다는 발표가 있었습니다.{sx} 그 뒤는 확인하지 못했습니다.'],
 ['이더리스크','Etherisc','확인 못 함','unk','블록체인 위에서 도는 보험의 틀을 만듭니다. 첫 화면의 새 소식은 2025년 5월에 멈춰 있습니다.{et1}','이곳이 함께 세운 보험 연합에 케냐 농부 7천 명 가까이가 들었습니다. 2022년 10월부터 이듬해 1월까지의 짧은 우기가 끝나자, 조건에 맞은 농부에게 신청 없이 돈이 나갔습니다.{et2}'],
 ['아볼','Arbol','미국','gone','지금 회사 소개에는 블록체인이라는 말이 한 번도 나오지 않습니다.{ar2}','2023년 6월에는 AI와 블록체인으로 도는 재보험 장터를 열었다고 보도됐습니다.{ar1}'],
 ['디클라이밋','dClimate','확인 못 함','gone','지금 첫 화면은 AI로 기후 위험을 셈해 주는 제품입니다. 블록체인도 토큰도 나오지 않습니다.{dc2}','처음에는 기후 자료를 나눠 갖고 사고파는 장터로 소개됐습니다.{dc1}'],
 ['플래닛워치','PlanetWatch','프랑스','end','유럽입자물리연구소에서 갈라져 나온 회사로, 공기질을 재면 토큰을 준다고 했습니다.{pw1}','2026년 2월 18일 법원이 남은 재산이 모자란다며 청산을 끝냈고, 이튿날 등기에서 지워졌습니다.{pw2}'],
 ['아큐웨더','AccuWeather','미국','unk','2021년 12월, 서명한 날씨 값을 블록체인으로 보내는 창구를 열었습니다.{ac1}','지금도 도는지는 확인하지 못했습니다.'],
 ['웰비안 랩스','Wellbian Labs','싱가포르','beta','도시 172곳의 날씨 값을 내는 웨더마켓을 운영합니다. 일부는 아직 시험망이니 적은 돈으로만 사라고 스스로 적었습니다.{we4} 웨더파이는 가상의 돈으로만 하는 모의 거래소입니다.{we5}','집 안의 공기를 재는 기기가 2026년 9월 나왔습니다. 값을 보내면 디지털 자산을 줍니다.{we1} 실외형은 이르면 연말로 보도됐습니다.{we2}','rel']];
const DEMO=[20.8,21,21.2,21.4],LIE=38,LO=10,HI=45;
export function companies({L,ico,esc,docs,has}){
 const no=[],num=h=>h.replace(/\{([a-z0-9,]+)\}/g,(m,ks)=>`<sup>${ks.split(',').map(k=>{if(!SRC[k])throw Error('companies: 없는 출처 '+k);let i=no.indexOf(k);if(i<0)i=no.push(k)-1;return`<a href="#s${i+1}" aria-label="출처 ${i+1}">${i+1}</a>`}).join(' ')}</sup>`);
 const list=LIST.map(([k,t,i,n,r])=>[k,t,i,n,r.filter(x=>REL||x[8]!=='rel').sort((a,b)=>(+a[4]||9999)-(+b[4]||9999))]),chain=CHAIN.filter(x=>REL||x[6]!=='rel');
 const all=list.flatMap(g=>g[4]),id=n=>'c-'+n.replace(/ /g,'-');
 all.forEach(x=>{if(!KIND[x[7]]||(x[3]&&!REG.some(r=>r[0]===x[3])))throw Error('companies: 표 '+x[0])});
 const born=`<div class="co-bn">${BORN.map(([y,c,t,p])=>`<article><span class="y">${y}</span><div><h3>${t}</h3><p>${esc(p)}</p><a href="#${id(c)}">${c}</a></div></article>`).join('')}</div>`;
 const cnt=k=>k==='all'?all.length:all.filter(x=>x[3]===k).length;
 const filt=`<div class="co-ft" role="group" aria-label="지역 고르기" hidden>${REG.map(([k,t],i)=>`<button type="button" data-r="${k}" aria-pressed="${!i}">${t}<small>${cnt(k)}</small></button>`).join('')}</div>`;
 const row=([n,o,c,r,y,u,p,b])=>`<tr id="${id(n)}" data-r="${r}"><th scope="row">${u?`<a href="${u}" rel="nofollow noopener">${n}</a>`:`<b>${n}</b>`}${o?`<small lang="${/[一-鿿]/.test(o)?'zh':'en'}">${o}</small>`:''}</th><td class="w">${c}${y?`<small>${y}년</small>`:''}</td><td class="p"><p>${esc(p)}</p></td><td class="b k-${b}"><span>${KIND[b]}</span></td></tr>`;
 const table=`<table class="co-t"><caption>세계의 날씨기업 ${all.length}곳: 이름, 나라와 세운 해, 하는 일, 근거</caption><thead><tr><th scope="col">이름</th><th scope="col">나라와 세운 해</th><th scope="col">하는 일</th><th scope="col">근거</th></tr></thead>${list.map(([k,t,i,n,r])=>`<tbody id="${k}"><tr class="g"><th colspan="4" scope="colgroup"><span>${ico(i)}${t}</span><small>${n}</small></th></tr>${r.map(row).join('')}</tbody>`).join('')}</table>`;
 const yr=[...all.filter(x=>x[4]).map(x=>[x[0],+x[4],id(x[0])]),...PLUS.map(([n,y])=>[n,y,'chain'])].sort((a,b)=>a[1]-b[1]),dec=[];for(let d=1930;d<=2020;d+=10)dec.push([d,yr.filter(x=>x[1]>=d&&x[1]<d+10)]);
 const era=`<h3 class="co-h3" id="era">언제 태어났을까요</h3><ol class="co-er">${dec.map(([d,l])=>`<li class="${l.length?'':'z'}"><span class="d">${d}<small>년대</small></span><div>${l.map(([n,y,h])=>`<a href="#${h}"><b>${n}</b><small>${y}</small></a>`).join('')}</div></li>`).join('')}</ol><p class="fine">세운 해를 확인한 ${yr.length}곳만 놓았습니다. 이 쪽에 실은 회사만 센 것이라 산업 전체의 모습은 아닙니다.</p>`;
 const own=`<ol class="co-ow">${OWN.map(([y,c,p,s])=>`<li><span>${y}</span><b>${c}</b><p>${p}{${s}}</p></li>`).join('')}</ol>`;
 const step=`<ol class="co-st">${STEP.map(([i,t,p])=>`<li>${ico(i)}<b>${t}</b><p>${p}</p></li>`).join('')}</ol>`;
 const at=v=>((v-LO)/(HI-LO)*100).toFixed(2),five=[...DEMO,LIE],mean=(five.reduce((a,b)=>a+b)/5).toFixed(1),med=[...five].sort((a,b)=>a-b)[2].toFixed(1);
 const demo=`<div class="co-dm" id="five"><div><h3>관측기 다섯 대 가운데 하나가 햇볕에 달궈졌습니다</h3><p>네 대는 21도 안팎을 가리킵니다. 막대를 밀어 나머지 한 대를 엉뚱하게 만들어 보세요. 이 동네의 기온은 몇 도라고 해야 할까요?</p></div>
<figure class="co-ax" style="--e:${at(LIE)};--a:${at(mean)};--m:${at(med)}"><figcaption>관측기 다섯 대의 값(도)</figcaption><div class="x"><s class="a"></s><s class="m"></s>${DEMO.map(v=>`<i style="--v:${at(v)}"></i>`).join('')}<i class="e"></i></div><div class="k" aria-hidden="true">${[10,20,30,40].map(v=>`<span style="--v:${at(v)}">${v}</span>`).join('')}</div></figure>
<label class="co-rg" hidden><span>다섯째 관측기 <output>${LIE.toFixed(1)}</output>도</span><input type="range" min="${LO}" max="${HI}" step="0.5" value="${LIE}"></label>
<dl><div class="a"><dt>다섯을 더해 나눈 평균</dt><dd><b data-o="a">${mean}</b>도</dd></div><div class="m"><dt>줄 세워 고른 가운데 값</dt><dd><b data-o="m">${med}</b>도</dd></div></dl>
<p>평균은 한 대가 틀려도 끌려가지만, 가운데 값은 잘 버팁니다. 그래서 여럿의 값을 모으는 곳은 가운데 값을 즐겨 씁니다. 다만 블록체인은 적힌 값을 나중에 못 고치게 지킬 뿐, 처음부터 틀린 값을 바로잡지는 못합니다.</p><p class="fine">셈을 보이려고 꾸민 값입니다.</p></div>`;
 const phx=REL?`<div class="co-px"><h3>가운데 값도 속은 날</h3><p>2026년 10월 21일 미국 피닉스의 공항 관측기는 맑은 하늘 아래 32.8도를 쟀습니다. 그런데 예보 모형 일곱 개는 소나기가 식힌 공기를 내다보고 있었습니다. 숫자를 모으던 웨더마켓의 가운데 값은 26.5도로 끌려갔고, 한 시간 동안은 진짜 관측값이 오히려 이상한 값으로 몰렸습니다. 이곳은 모형의 다수결이 관측기를 이기면 안 된다며 규칙을 고치고, 그 까닭을 약관에 적었습니다.{we3}</p></div>`:'';
 const ch=`<table class="co-t co-c"><caption>블록체인을 쓰는 날씨 사업 ${chain.length}곳</caption><thead><tr><th scope="col">이름과 지금 상태</th><th scope="col">스스로 한 말</th><th scope="col">밖에서 확인한 것</th></tr></thead><tbody>${chain.map(([n,o,c,s,a,b])=>`<tr><th scope="row"><b>${n}</b><small lang="en">${o}</small><span class="st ${s}">${ST[s]}</span></th><td data-h="스스로 한 말"><p>${esc(a)}</p></td><td data-h="밖에서 확인한 것"><p>${esc(b)}</p></td></tr>`).join('')}</tbody></table>`;
 const rel=REL?`<p class="co-rl">${ico('link')}<span>케이웨더와 웰비안 랩스는 날씨위키를 만드는 사람이 함께 일하는 곳입니다. 두 회사는 서로도 관계가 깊습니다. 케이웨더의 대표가 웰비안 랩스의 대주주라고 약관에 적혀 있습니다.{we3} 다른 곳과 같은 기준으로 적었습니다.</span></p>`:'';
 const link=(u,t,i)=>`<a class="co-l" href="${u}">${ico(i)}${esc(t)}</a>`;
 const go=[['industry','날씨로 일하는 산업','gauge'],['money','날씨와 돈','bars'],['instruments','날씨를 재는 기구','loupe']].filter(x=>has(x[0]+'.mjs')).map(([u,t,i])=>link(L(u),t,i)).join('')+(docs.has('fitzroy')?link(L('fitzroy'),docs.get('fitzroy').title,'doc'):'');
 const body=num(`<link rel="stylesheet" href="companies.css"><div class="wrap cmp"><header class="co-q"><div><h1>세계의 날씨기업</h1><p>날씨는 공짜인데 날씨를 파는 회사가 있습니다. 재는 곳, 내다보는 곳, 위험을 떠안는 곳, 그리고 블록체인에 날씨를 적는 곳까지 모았습니다.</p><nav class="co-nv" aria-label="이 쪽의 네 부분"><a href="#born">${ico('book')}<b>태어난 이야기</b><small>배와 숲과 벽장에서</small></a><a href="#list">${ico('list')}<b>회사 표</b><small>${all.length}곳이 하는 일</small></a><a href="#owner">${ico('again')}<b>바뀐 주인</b><small>사고팔린 날씨회사</small></a><a href="#chain">${ico('link')}<b>블록체인 날씨</b><small>한 말과 확인한 것</small></a></nav></div><figure><img src="img/companies-1600.webp" srcset="img/companies-800.webp 800w, img/companies-1600.webp 1600w" sizes="(max-width:900px) 100vw, 620px" width="1600" height="1200" alt="바다가 보이는 언덕 마을의 돌길에 나무 가게 셋이 나란히 서 있다. 구름이 든 유리병, 하얀 풍선과 놋쇠 계기, 구리 우량계를 늘어놓았고 앞에는 구름이 담긴 바구니가 있다" fetchpriority="high" decoding="async"></figure></header>
<section class="co-se" id="born"><h2>날씨회사는 어디에서 태어났을까요</h2>${born}</section>
<section class="co-se" id="list"><h2>무엇을 파는 곳일까요</h2><p class="co-ld">순위가 아닙니다. 하는 일로 셋으로 나누고, 그 안에서는 먼저 세운 곳부터 놓았습니다. 세운 해가 비어 있으면 확인하지 못한 곳입니다. 줄마다 그 말이 회사가 밝힌 것인지, 보도나 기관 자료로 확인한 것인지 적었습니다.</p>${filt}${table}${rel}${era}</section>
<section class="co-se" id="owner"><h2>주인이 바뀐 날씨회사</h2><p class="co-ld">웨더컴퍼니 하나만 세 번 팔렸습니다. 투자회사에서 컴퓨터 회사로, 다시 투자회사로 옮겨 갔습니다.</p>${own}</section>
<section class="co-se" id="chain"><h2>블록체인에 날씨를 적는 사람들</h2><p class="co-ld">관측소를 세우는 데는 돈이 많이 듭니다. 그래서 여러 사람이 작은 관측기를 하나씩 맡고, 보상으로 토큰을 나누어 갖자는 생각이 나왔습니다. 돈을 내주는 약속까지 컴퓨터에 맡긴 보험도 있습니다.</p>
${step}${demo}${phx}
<h3 class="co-h3">지금은 어떻게 됐을까요</h3><p class="co-ld">이 분야는 말이 앞서기 쉬워 두 칸으로 갈랐습니다. 문을 닫은 곳과 방향을 바꾼 곳도 그대로 적었습니다.</p>${ch}
<p class="co-wa">${ico('info')}<span>투자를 권하는 글이 아닙니다. 토큰의 시세와 벌이는 일부러 적지 않았습니다. 표는 ${READ}에 확인한 것이고, 이 분야는 몇 달 만에도 바뀝니다.</span></p></section>
<section class="co-se" id="korea"><h2>우리나라의 날씨 산업</h2><dl class="co-fg"><div><dt>2025년 매출</dt><dd>1조 3,907<small>억 원</small></dd></div><div><dt>한 해 전보다</dt><dd>7.7<small>% 늘어남</small></dd></div><div><dt>조사한 사업체</dt><dd>1,703<small>곳</small></dd></div></dl><p class="fine">예보 말고도 장비를 만들고 파는 곳, 상담하는 곳을 모두 합친 수입니다. 예보만 하는 업종의 매출은 약 131억 원으로 한 해 사이 두 배 넘게 늘었습니다.{st}</p></section>
<div class="co-go">${go}</div>
`);
 const unused=Object.keys(SRC).filter(k=>!no.includes(k));if(REL&&unused.length)throw Error('companies: 부르지 않은 출처 '+unused.join(' '));
 return{here:'topics',url:'companies',title:'세계의 날씨기업 | 날씨위키',og:'companies-og.jpg',js:'<script src="companies.js" defer></script>',desc:`날씨를 재고, 내다보고, 위험을 떠안는 세계의 회사 ${all.length}곳과 블록체인에 날씨를 적는 사업을 회사가 한 말과 확인한 사실로 갈라 적었습니다.`,
  body:body+`<section class="fine src"><h2>자료</h2><ol>${no.map((k,i)=>`<li id="s${i+1}"><a href="${esc(SRC[k][1])}" rel="nofollow noopener">${esc(SRC[k][0])}</a></li>`).join('')}</ol><p>${READ}에 열어 읽었습니다. 고칠 것이 있거나 빠진 곳이 있으면 자료와 함께 알려 주세요. 그림은 상상도입니다.</p></section></div>`}}
