// 「특출난 날씨 기록」: 높이로 견주기(#size) · 더위와 추위(#temp) · 비와 눈(#rain) · 바람과 소용돌이(#wind) · 번개와 우박(#bolt) · 별난 기록(#odd) · 사람을 잃은 기록(#loss) · 뒤집힌 기록(#undone)
// 값은 모두 SRC 의 쪽을 열어 읽고 적었다. 없는 출처나 부르지 않은 출처가 있으면 빌드가 멈춘다
// 문서와 이어진 줄은 chk 의 글자가 그 문서에 있어야 한다(문서만 고치고 이 표를 잊는 일을 막는다). 문서가 아직 없으면 글자만 나온다
const READ='2026년 12월 28일',W='https://wmo.int/',KP='https://www.kma.go.kr/kma/flexer/html/press/2026/09/03/ATC202609031517582_d773a312-c6eb-45b3-8904-4e32dcbe8ce8.hwp.files/Sections1.html';
const SRC={
 wmo:['세계기상기구: 날씨와 기후 극값 표 (2025년 7월 31일 기준, PDF)',W+'sites/default/files/2025-07/Table_Records_25Jul2025.pdf'],
 uah:['앨라배마대 헌츠빌: 데스밸리 기록을 다시 따진 연구 (2025)','https://www.uah.edu/news/items/uah-earth-system-science-center-researchers-question-world-record-hottest-temperature-ever-observed'],
 eu:['세계기상기구: 유럽 대륙 48.8도 확인 (2024)',W+'media/press-release/wmo-confirms-verification-of-new-continental-european-temperature-record'],
 arc:['세계기상기구: 북극권 38.0도 인정 (2021)',W+'media/press-release/wmo-recognizes-new-arctic-temperature-record-of-380c'],
 ant:['세계기상기구: 남극 18.3도 인정, 20.75도는 인정하지 않음 (2021)',W+'media/press-release/wmo-verifies-one-temperature-record-antarctic-continent-and-rejects-another'],
 grl:['세계기상기구: 그린란드 영하 69.6도 인정 (2020)',W+'media/news/wmo-verifies-696degc-greenland-temperature-northern-hemisphere-record'],
 cires:['콜로라도대 환경과학연구소: 남극의 가장 추운 눈 표면 (2018)','https://cires.colorado.edu/news/new-study-explains-antarcticas-coldest-temperatures'],
 lut:['미국기상학회보 논문 원고: 지구에서 가장 뜨겁고 차가운 땅 표면','https://par.nsf.gov/servlets/purl/10284611'],
 unr:['미국 기상청 래피드시티: 1943년 1월 22일의 기온 변화','https://www.weather.gov/unr/1943-01-22'],
 loma:['미국 국립기후자료센터: 몬태나주 로마의 기온 기록 심사 (PDF)','https://www.ncdc.noaa.gov/monitoring-content/extremes/ncec/reports/lomanwa.pdf'],
 bom:['호주 기상청: 비와 기온 기록','https://www.bom.gov.au/climate/extreme/records/about.shtml'],
 k26:['기상청 보도자료: 2026년 여름철 기후 분석',KP],
 yp:['경향신문: 기상청 관측 통계로 본 양평의 추위 (2021)','https://www.khan.co.kr/article/202101070046001'],
 rn:['호주 기상청: 지점 강수량 세계 기록','https://www.bom.gov.au/water/designRainfalls/rainfallEvents/worldRecRainfall.shtml'],
 baker:['미국 해양대기청 기후예측센터: 1999년 기후 평가','https://www.cpc.ncep.noaa.gov/products/assessments/assess_99/name.html'],
 colo:['콜로라도 기후센터: 주 날씨 기록','https://climate.colostate.edu/records.html'],
 jma:['일본 기상청: 관측 사상 전국 순위','https://www.data.jma.go.jp/stats/etrn/view/rankall.php'],
 gun:['연합뉴스 · 세계일보: 군산에 한 시간 152.2mm (2025)','https://twig24.com/news/2025/09/07/20250907500048'],
 snow:['아시아경제: 우리나라에서 가장 많이 쌓인 눈 (2023, 영문)','https://www.asiae.co.kr/en/article/2023012609504732722'],
 jang:['서울신문: 해마다 달라지는 장마 (2022)','https://m.seoul.co.kr/news/2022/05/23/20220523021013'],
 elr:['미국 기상청 노먼: 2013년 5월 31일 엘리노 토네이도','https://www.weather.gov/oun/events-20130531'],
 brc:['미국 기상청 노먼: 1999년 5월 3일 토네이도','https://www.weather.gov/oun/events-19990503'],
 fre:['세계기상기구: 사이클론 프레디 36일 인정 (2024)',W+'media/press-release/tropical-cyclone-freddy-longest-tropical-cyclone-record-36-days-wmo'],
 typ:['기상청: 태풍백서 (2025, PDF)','https://www.kma.go.kr/download_01/typhoon/typwhitebook_2025.pdf'],
 sok:['한국해양과학기술원: 2006년 10월 동해안의 높은 파도','https://sciwatch.kiost.ac.kr/handle/2020.kiost/4659'],
 jcu:['제임스쿡대: 마히나 폭풍해일을 다시 따진 논문','https://researchonline.jcu.edu.au/36162/'],
 b25:['세계기상기구: 829km 번개 인정 (2025)',W+'news/media-centre/wmo-certifies-megaflash-lightning-record-usa'],
 b22:['세계기상기구: 768km와 17.102초 번개 인정 (2022)',W+'news/media-centre/wmo-certifies-two-megaflash-lightning-records'],
 b20:['세계기상기구: 709km 번개 인정 (2020)',W+'news/media-centre/wmo-certifies-megaflash-lightning-extremes'],
 viv:['미국 기상청 애버딘: 비비언에 떨어진 우박','https://www.weather.gov/abr/vivianhailstone'],
 psu:['펜실베이니아주립대: 아르헨티나의 거대 우박 (2020)','https://www.psu.edu/news/research/story/gargantuan-hail-argentina-may-have-smashed-world-record'],
 deer:['CBC: 노르웨이에서 순록 323마리가 벼락에 쓰러짐 (2016)','https://www.cbc.ca/news/science/lightning-reindeer-1.3739505'],
 bow:['아시아타임스: 타이베이의 아홉 시간 무지개 (2017)','https://asiatimes.com/2017/12/taiwans-record-breaking-rainbow-makes-headlines/'],
 sut:['ABC 뉴스: 토네이도에 날아간 맷 수터 (2006)','https://abcnews.go.com/GMA/story?id=1749637'],
 roy:['멘탈플로스: 벼락을 일곱 번 맞은 공원 관리인','https://www.mentalfloss.com/article/66863/meet-man-struck-lightning-7-times'],
 drp:['왕립학회보 논문: 드라우프네르 파도 (2011, PDF)','https://openaccess.city.ac.uk/id/eprint/4319/6/PRSDraupner2.pdf'],
 un:['유엔 뉴스: 날씨가 앗아 간 목숨의 기록 (2017)','https://news.un.org/en/story/2017/05/557622'],
 mor:['세계기상기구 기록 보관소: 모라다바드 우박',W+'asu-map?map=Mort_076'],
 asu:['애리조나주립대: 엘아지지아 58도 취소 (2012)','https://news.asu.edu/20120913_weather_record'],
 yang:['뉴시스: 양산 42.5도 (2026년 8월 2일)','https://www.newsis.com/view/NISX20260802_0003733120'],
 y1:['뉴시스: 양산 41.6도 (2026년 8월 1일)','https://www.newsis.com/view/NISX20260801_0003732623']};
// 값의 지위. 심사는 세계기상기구 표에서 밑줄이 그어진 값과 심사 결과를 발표한 값
const ST={ok:'세계기상기구 심사',wmo:'세계기상기구 표',org:'기상 기관 기록',few:'연구 · 보도',q:'다툼 있음'};
// {k 우리나라면 1, w 무엇, v 값, u 단위, d 어디서 언제, s 지위, n 알아 둘 것, r 출처, doc 이을 문서, chk 그 문서에 있어야 하는 글자}
const SETS=[
 ['temp','hot','더위와 추위','그늘에 둔 온도계로 잰 값입니다. 위성이 본 땅과 눈의 온도는 따로 적었습니다.',[
  {w:'가장 높은 기온',v:'56.7',u:'℃',d:'미국 데스밸리, 1913년 7월 10일',s:'q',n:'공식 기록입니다. 2025년에 나온 연구는 그날 기온을 49도쯤으로 보고 기록을 취소하자고 합니다.',r:['wmo','uah'],doc:'death-valley-1913',chk:'56.7'},
  {w:'가장 낮은 기온',v:'−89.2',u:'℃',d:'남극 보스토크 기지, 1983년 7월 21일',s:'ok',n:'',r:['wmo'],doc:'vostok-1983',chk:'89.2'},
  {k:1,w:'우리나라에서 가장 높은 기온',v:'42.5',u:'℃',d:'경남 양산, 2026년 8월 2일',s:'org',n:'그 전해까지는 홍천의 41.0도(2018년)였습니다.',r:['k26'],doc:'yangsan-hottest-day',chk:'42.5'},
  {k:1,w:'우리나라에서 가장 낮은 기온',v:'−32.6',u:'℃',d:'경기 양평, 1981년 1월 5일',s:'org',n:'앞뒤 날인 1월 4일과 6일에도 영하 31도까지 내려갔습니다.',r:['yp'],doc:'yangpyeong-coldest-day',chk:'32.6'},
  {w:'아시아에서 가장 높은 기온',v:'53.9',u:'℃',d:'쿠웨이트 미트리바, 2016년 7월 21일',s:'ok',n:'온도계의 오차까지 따져 0.1도 안쪽으로 맞는 값입니다. 파키스탄 투르바트의 53.7도(2017년)는 오차가 0.4도라 나란히 올라 있습니다.',r:['wmo']},
  {w:'유럽 대륙에서 가장 높은 기온',v:'48.8',u:'℃',d:'이탈리아 시칠리아 시라쿠사, 2021년 8월 11일',s:'ok',n:'그 앞의 기록은 1977년 그리스의 48.0도였습니다.',r:['wmo','eu']},
  {w:'북극권에서 가장 높은 기온',v:'38.0',u:'℃',d:'러시아 베르호얀스크, 2020년 6월 20일',s:'ok',n:'이 마을은 1892년 2월에 영하 67.8도까지 내려간 적이 있습니다. 한 곳의 가장 더운 날과 추운 날이 105도 넘게 벌어집니다.',r:['wmo','arc'],doc:'oymyakon',chk:'38℃'},
  {w:'남극 대륙에서 가장 높은 기온',v:'18.3',u:'℃',d:'에스페란사 기지, 2020년 2월 6일',s:'ok',n:'',r:['wmo','ant']},
  {w:'북반구에서 가장 낮은 기온',v:'−69.6',u:'℃',d:'그린란드 클링크 관측소, 1991년 12월 22일',s:'ok',n:'잰 지 거의 29년이 지난 2020년에 인정되었습니다.',r:['wmo','grl'],doc:'oymyakon',chk:'69.6'},
  {w:'가장 큰 하루 사이 기온 변화',v:'57.2',u:'도',d:'미국 몬태나주 로마, 1972년 1월 14~15일',s:'org',n:'미국 기록입니다. 영하 47.8도에서 영상 9.4도로 올랐습니다. 이틀에 걸쳐 있다는 까닭으로 묻혔다가 2002년에 심사가 시작되었습니다.',r:['loma']},
  {w:'2분 만에 오른 기온',v:'27',u:'도',d:'미국 사우스다코타주 스피어피시, 1943년 1월 22일',s:'org',n:'아침 7시 32분에 영하 20도였다가 2분 뒤 영상 7도가 되었습니다.',r:['unr'],doc:'spearfish-1943',chk:'2분'},
  {w:'37.8도를 넘긴 날이 이어진 기간',v:'160',u:'일',d:'호주 마블바, 1923년 10월 31일~1924년 4월 7일',s:'org',n:'호주 기록입니다. 37.8도는 화씨로 100도입니다.',r:['bom'],doc:'marble-bar-1923',chk:'160일'},
  {w:'위성이 본 가장 뜨거운 땅',v:'80.8',u:'℃',d:'이란 루트 사막과 멕시코 소노라 사막, 18년 치 위성 자료',s:'few',n:'공기가 아니라 땅 표면의 온도라 기온 기록에는 들지 않습니다.',r:['lut']},
  {w:'위성이 본 가장 차가운 눈',v:'−98',u:'℃',d:'동남극 고원, 2018년 발표',s:'few',n:'이것도 눈 표면의 온도입니다. 다른 위성 자료를 쓴 연구는 영하 110.9도를 내놓아 값이 갈립니다.',r:['cires','lut'],doc:'vostok-1983',chk:'98도'}]],
 ['rain','rain','비와 눈','비는 짧게 셀수록 소나기의 기록이고, 길게 셀수록 산과 태풍의 기록입니다.',[
  {w:'1분에 가장 많은 비',v:'31.2',u:'mm',d:'미국 메릴랜드주 유니언빌, 1956년 7월 4일',s:'q',n:'1994년에 나온 세계기상기구 지침서에는 과들루프 바로의 38mm(1970년)가 실려 있습니다. 지금 표에는 유니언빌만 있습니다.',r:['wmo','rn']},
  {w:'한 시간에 가장 많은 비',v:'305',u:'mm',d:'미국 미주리주 홀트, 1947년 6월 22일',s:'wmo',n:'다른 표에는 42분 동안 내린 것으로 적혀 있습니다.',r:['wmo','rn']},
  {k:1,w:'우리나라에서 한 시간에 가장 많은 비',v:'152.2',u:'mm',d:'전북 군산, 2025년 9월 7일',s:'org',n:'',r:['gun'],doc:'hourly-rain-record',chk:'152.2'},
  {w:'하루에 가장 많은 비',v:'1,825',u:'mm',d:'인도양 레위니옹섬 포크포크, 1966년 1월 7~8일',s:'wmo',n:'사이클론 드니즈가 내린 비입니다.',r:['wmo'],doc:'reunion-rain',chk:'1,825'},
  {k:1,w:'우리나라에서 하루에 가장 많은 비',v:'870.5',u:'mm',d:'강원 강릉, 2002년 8월 31일',s:'org',n:'태풍 루사 때입니다. 다음은 같은 날 대관령의 712.5mm입니다.',r:['k26'],doc:'rusa-gangneung-870mm',chk:'870.5'},
  {w:'나흘 동안 가장 많은 비',v:'4,936',u:'mm',d:'인도양 레위니옹섬 코메르송, 2007년 2월 24~27일',s:'ok',n:'사이클론 가메드가 내린 비입니다.',r:['wmo'],doc:'reunion-rain',chk:'4,936'},
  {w:'열두 달 동안 가장 많은 비',v:'26.47',u:'m',d:'인도 체라푼지, 1860년 8월~1861년 7월',s:'wmo',n:'',r:['wmo'],doc:'mawsynram',chk:'26.47'},
  {k:1,w:'우리나라에서 가장 긴 장마',v:'54',u:'일',d:'중부지방, 2020년 6월 24일~8월 16일',s:'org',n:'',r:['jang'],doc:'jangma',chk:'54일'},
  {w:'비 없이 지난 가장 긴 기간',v:'172',u:'개월',d:'칠레 아리카, 1903년 10월~1918년 1월',s:'wmo',n:'14년이 넘습니다. 아리카의 한 해 평균 강수량은 0.76mm입니다.',r:['wmo'],doc:'atacama',chk:'172개월'},
  {w:'한 철에 가장 많이 내린 눈',v:'28.96',u:'m',d:'미국 워싱턴주 베이커산, 1998~1999년',s:'org',n:'미국 기록입니다. 그 앞의 기록은 이웃한 레이니어산의 28.5m였습니다.',r:['baker']},
  {w:'하루에 가장 많이 내린 눈',v:'192.5',u:'cm',d:'미국 콜로라도주 실버레이크, 1921년 4월 14~15일',s:'org',n:'콜로라도주 기록입니다. 세계 순위를 매기는 공식 표는 찾지 못했습니다.',r:['colo']},
  {k:1,w:'우리나라에서 하루에 가장 많이 내린 눈',v:'150.9',u:'cm',d:'경북 울릉도, 1955년 1월 20일',s:'org',n:'1위부터 3위까지가 모두 울릉도입니다.',r:['snow']},
  {w:'가장 깊게 쌓인 눈',v:'1,182',u:'cm',d:'일본 이부키산, 1927년 2월 14일',s:'org',n:'일본 기상청의 전국 순위 1위입니다. 2위는 아오모리현 스카유의 566cm로 두 배 넘게 벌어집니다.',r:['jma']},
  {k:1,w:'우리나라에서 가장 깊게 쌓인 눈',v:'293.6',u:'cm',d:'경북 울릉도, 1962년 1월 31일',s:'org',n:'',r:['snow']}]],
 ['wind','twist','바람과 소용돌이','순간풍속은 잠깐 몰아친 가장 센 바람입니다. 토네이도 속의 바람은 레이더로 잽니다.',[
  {w:'가장 센 순간 바람',v:'113.2',u:'m/s',d:'호주 배로섬, 1996년 4월 10일',s:'ok',n:'시속 408km쯤입니다. 사이클론 올리비아 때 불었습니다.',r:['wmo'],doc:'mount-washington-1934',chk:'113.2'},
  {w:'북반구에서 가장 센 바람',v:'103.3',u:'m/s',d:'미국 워싱턴산, 1934년 4월 12일',s:'wmo',n:'배로섬의 값이 나오기 전까지 세계 기록이었습니다.',r:['wmo'],doc:'mount-washington-1934',chk:'372km'},
  {k:1,w:'우리나라에서 태풍이 남긴 가장 센 바람',v:'66.1',u:'m/s',d:'전남 가거도, 2020년 8월',s:'org',n:'태풍 바비 때 자동 장비가 잰 값입니다. 다음은 2003년 태풍 매미 때 제주와 고산의 60.0m/s입니다.',r:['typ'],doc:'typhoon-maemi-2003',chk:'60m'},
  {k:1,w:'태풍 없이 분 우리나라의 가장 센 바람',v:'63.7',u:'m/s',d:'강원 속초, 2006년 10월 23일',s:'few',n:'동해에서 발달한 저기압이 일으켰습니다. 같은 때 속초 앞바다의 유의파고는 9.69m였습니다. 태풍 밖의 순위를 한데 모은 공식 표는 찾지 못했습니다.',r:['sok']},
  {w:'토네이도 속의 가장 센 바람',v:'135',u:'m/s',d:'미국 오클라호마주 브리지크리크, 1999년 5월 3일',s:'wmo',n:'트럭에 실은 레이더로 쟀습니다. 처음에는 142m/s로 알려졌다가 다시 살피며 낮아졌습니다.',r:['wmo','brc']},
  {w:'가장 넓은 토네이도',v:'4.18',u:'km',d:'미국 오클라호마주 엘리노, 2013년 5월 31일',s:'wmo',n:'세계기상기구 표에는 2011년으로 적혀 있지만 미국 기상청 자료로는 2013년입니다.',r:['wmo','elr']},
  {w:'가장 멀리 간 토네이도',v:'352.4',u:'km',d:'미국 미주리 · 일리노이 · 인디애나주, 1925년 3월 18일',s:'wmo',n:'세 시간 반 동안 달렸습니다.',r:['wmo'],doc:'tri-state-tornado-1925',chk:'352'},
  {w:'한꺼번에 가장 많이 생긴 토네이도',v:'209',u:'개',d:'미국 남동부, 2011년 4월 27일',s:'wmo',n:'',r:['wmo']},
  {w:'가장 오래 산 열대저기압',v:'36',u:'일',d:'프레디, 인도양, 2023년 2월 4일~3월 14일',s:'ok',n:'그 앞의 기록은 1994년 태평양의 존이 세운 29.75일입니다.',r:['wmo','fre'],doc:'freddy-2023',chk:'36일'},
  {w:'가장 멀리 간 열대저기압',v:'13,159',u:'km',d:'존, 태평양, 1994년 8월 10일~9월 10일',s:'ok',n:'프레디의 12,785km보다 조금 깁니다.',r:['wmo','fre']},
  {w:'가장 낮은 바다 위 기압',v:'870',u:'hPa',d:'태풍 팁의 눈, 1979년 10월 12일',s:'wmo',n:'',r:['wmo'],doc:'typhoon-tip-1979',chk:'870'},
  {w:'가장 높은 기압',v:'1,083.8',u:'hPa',d:'러시아 아가타, 1968년 12월 31일',s:'ok',n:'높이 750m 아래의 기록입니다. 더 높은 곳에서는 몽골 토손쳉겔의 1,089.1hPa(2004년)이 가장 높습니다. 고도에 맞춰 바다 높이의 값으로 고쳐 셈한 것이라 따로 둡니다.',r:['wmo']},
  {w:'하루 사이 가장 빠르게 세진 태풍',v:'100',u:'hPa',d:'태풍 포레스트, 1983년 9월 22~23일',s:'wmo',n:'중심기압이 976hPa에서 876hPa로 떨어졌습니다. 24시간이 채 걸리지 않았습니다.',r:['wmo']}]],
 ['bolt','bolt','번개와 우박','번개 하나의 길이와 시간은 위성으로, 우박은 저울과 자로 잽니다.',[
  {w:'가장 긴 번개',v:'829',u:'km',d:'미국 텍사스주 동부~캔자스시티 부근, 2017년 10월 22일',s:'ok',n:'위아래로 8km까지 어긋날 수 있습니다.',r:['b25'],doc:'megaflash',chk:'829'},
  {w:'가장 오래 이어진 번개',v:'17.1',u:'초',d:'우루과이와 아르헨티나 북부, 2020년 6월 18일',s:'ok',n:'정확히는 17.102초입니다.',r:['b22'],doc:'megaflash',chk:'17.102초'},
  {w:'가장 무거운 우박',v:'1.02',u:'kg',d:'방글라데시 고팔간지, 1986년 4월 14일',s:'wmo',n:'',r:['wmo']},
  {w:'자로 잰 가장 큰 우박',v:'20.3',u:'cm',d:'미국 사우스다코타주 비비언, 2010년 7월 23일',s:'org',n:'미국 기록입니다. 잴 때 879g이었습니다. 정전으로 냉동실에서 조금 녹은 뒤의 값입니다.',r:['viv'],doc:'vivian-hailstone-2010',chk:'20.3'},
  {w:'영상으로 어림한 가장 큰 우박',v:'18.8~23.7',u:'cm',d:'아르헨티나 비야카를로스파스, 2018년 2월 8일',s:'few',n:'떨어지는 모습을 찍은 영상으로 셈한 값이라 폭이 넓습니다. 위쪽 값이 맞다면 비비언의 우박보다 큽니다.',r:['psu'],doc:'villa-carlos-paz-hail-2018',chk:'23.7'}]],
 ['odd','spark','별난 기록','누가 겨루려고 한 일은 아니지만, 숫자가 남았습니다.',[
  {w:'토네이도가 가장 멀리 옮긴 물건',v:'359',u:'km',d:'미국 캔자스주 스톡턴~네브래스카주 위너툰, 1991년 4월 11일',s:'wmo',n:'수표 한 장이었습니다.',r:['wmo']},
  {w:'토네이도에 실려 간 사람',v:'398',u:'m',d:'미국 미주리주, 2006년 3월 12일',s:'few',n:'집에서 빨려 나간 맷 수터는 들판에 떨어졌고 살아남았습니다.',r:['sut'],doc:'matt-suter-2006',chk:'398m'},
  {w:'벼락을 맞은 횟수',v:'7',u:'번',d:'미국 공원 관리인 로이 설리번, 1942~1977년',s:'q',n:'일곱 번 모두 살아남았습니다. 다만 벼락이 치는 순간을 곁에서 본 사람은 없습니다.',r:['roy'],doc:'roy-sullivan',chk:'1977'},
  {w:'가장 오래 떠 있던 무지개',v:'8시간 58',u:'분',d:'대만 타이베이, 2017년 11월 30일',s:'few',n:'대학의 대기과학과 교수들이 아침 6시 57분부터 오후 3시 55분까지 지켜보며 찍었습니다.',r:['bow'],doc:'rainbow',chk:'8시간 58분'},
  {w:'벼락 한 번에 쓰러진 순록',v:'323',u:'마리',d:'노르웨이 하르당에르비다, 2016년 8월 26일',s:'few',n:'새끼 70마리도 함께였습니다.',r:['deer'],doc:'reindeer-lightning-2016',chk:'323'},
  {w:'가장 작은 태풍의 눈',v:'6.7',u:'km',d:'사이클론 트레이시, 호주 다윈, 1974년 12월 24일',s:'wmo',n:'폭풍 자체도 가장 작았습니다. 센 바람이 중심에서 50km까지만 불었습니다. 가장 큰 태풍 팁은 1,100km였습니다.',r:['wmo'],doc:'cyclone-tracy-1974',chk:'50km'},
  {w:'가장 큰 태풍의 눈',v:'90',u:'km',d:'사이클론 케리, 산호해, 1979년 2월 21일',s:'wmo',n:'',r:['wmo']},
  {w:'가장 높은 파도 무리',v:'19.0',u:'m',d:'북대서양, 2013년 2월 4일',s:'wmo',n:'떠 있는 부표가 잰 유의파고입니다. 높은 쪽에서 3분의 1에 드는 파도의 평균이라, 하나하나는 이보다 높을 수 있습니다.',r:['wmo']},
  {w:'새해 첫날의 외톨이 파도',v:'25.6',u:'m',d:'북해 드라우프네르 시설, 1995년 1월 1일',s:'few',n:'레이저로 잰 파도 하나의 높이입니다.',r:['drp'],doc:'draupner-wave-1995',chk:'25.6'}]]];
const LOSS=[
 ['열대저기압','약 30만','볼라 사이클론, 지금의 방글라데시, 1970년 11월 12~13일','bhola-1970','30만'],
 ['토네이도','약 1,300','방글라데시 마니크간지, 1989년 4월 26일'],
 ['벼락이 부른 불','469','이집트 드론카, 1994년 11월 2일. 벼락이 기름 탱크에 떨어짐'],
 ['우박','246','인도 모라다바드, 1888년 4월 30일','moradabad-hail-1888','246'],
 ['벼락 한 번','21','짐바브웨 마니카의 오두막, 1975년 12월 23일']];
const UNDONE=[
 ['x','58℃','취소','리비아 엘아지지아, 1922년','익숙하지 않은 관측자가 온도계의 바늘을 잘못 읽어 7도쯤 높게 적은 것으로 봅니다. 적은 날로부터 꼭 90년이 되는 2012년 9월 13일에 지워졌습니다.',['asu'],'el-azizia-1922','90년'],
 ['x','20.75℃','인정하지 않음','남극 시모어섬, 2020년','땅속 언 흙을 살피려고 둔 장비였습니다. 햇볕 가리개를 잃어버려 임시로 만들어 씌웠는데, 그 안의 공기가 더 데워졌습니다.',['ant']],
 ['q','56.7℃','다툼 있음','미국 데스밸리, 1913년','둘레 관측소들의 100년 치 기온에서 거꾸로 셈하면 49도쯤이 나온다는 연구가 2025년에 나왔습니다. 공식 기록은 아직 그대로입니다.',['uah'],'death-valley-1913','48.9'],
 ['q','13m','다툼 있음','호주 배서스트만의 폭풍해일, 1899년','사이클론 마히나가 밀어 올린 바닷물입니다. 뒤에 나온 계산으로는 해일이 9m를 조금 넘고, 밀물과 파도까지 더해야 13m가 됩니다.',['wmo','jcu'],'mahina-1899','13m']];
const FLASH=[[321,'2007년 6월','미국 오클라호마주','b20'],[709,'2018년 10월','브라질 남부','b20'],[768,'2020년 4월','미국 남부','b22'],[829,'2017년 10월','미국 텍사스주~캔자스시티','b25']];
const HOT=[['41.0','2018년 8월 1일','홍천'],['41.4','2026년 7월 31일','양산'],['41.6','2026년 8월 1일','양산'],['42.5','2026년 8월 2일','양산']];
/* 높이로 견주기 그림(src/img/extremes-tall-*.webp, 3:2). 실제 높이로 세운 3D 모형에서 만들어 자리가 정해져 있다.
   끝의 두 값은 상자 윗면 가운데의 자리(가로 %, 세로 %). 1m 의 높이는 그림 너비의 3.0185% */
const TALL=[['87cm','하루 비','강릉',9.77,86.36],['1.8m','하루 비','레위니옹',25.86,82.03],['2.9m','쌓인 눈','울릉도',41.95,77],['4.9m','나흘 비','레위니옹',58.05,67.95],['11.8m','쌓인 눈','일본',74.14,36.78],['19m','파도','북대서양',90.23,4.27]];
const unit=v=>v.replace(/(c?m)$/,'<small>$1</small>');
export function extremes({L,ico,esc,docs}){
 const no=[],num=h=>h.replace(/\{([a-z0-9]+)\}/g,(m,k)=>{if(!SRC[k])throw Error('extremes: 없는 출처 '+k);let i=no.indexOf(k);if(i<0)i=no.push(k)-1;return`<sup><a href="#s${i+1}" aria-label="출처 ${i+1}">${i+1}</a></sup>`}),ref=l=>l.map(k=>`{${k}}`).join('');
 const to=(d,chk,t)=>{if(!d||!docs.has(d))return t;if(!JSON.stringify(docs.get(d)).includes(chk))throw Error(`extremes: 「${chk}」가 문서 ${d} 에 없음`);return`<a href="${L(d)}">${t}</a>`};
 const all=SETS.flatMap(s=>s[4]),kr=all.filter(r=>r.k).length;
 const row=r=>`<tr data-k="${r.k?'kr':'w'} ${r.s}"><th scope="row">${esc(r.w)}</th><td class="v">${esc(r.v)}<small>${r.u}</small></td><td class="wh">${to(r.doc,r.chk,esc(r.d))}</td><td class="pv"><span class="rx-s s-${r.s}">${ST[r.s]}${r.n?'':ref(r.r)}</span>${r.n?esc(r.n)+ref(r.r):''}</td></tr>`;
 const tab=([id,i,t,p,l])=>`<section class="rx-se" id="${id}"><h2>${ico(i)}${t}</h2><p class="rx-ls">${p}</p><table class="rt"><caption class="vh">${t} 기록</caption><thead><tr><th scope="col">무엇</th><th scope="col">값</th><th scope="col">어디서, 언제</th><th scope="col">알아 둘 것</th></tr></thead><tbody>${l.map(row).join('')}</tbody></table></section>`;
 const H=170,over=Math.floor(182.5-H);
 const size=`<section class="rx-se rx-sz" id="size"><div class="rx-sh"><h2>${ico('man')}높이로 견주기</h2><p class="rx-ls">그 자리에 내린 비가 흘러가지 않고 고였다면 얼마나 높았을까요. 쌓인 눈과 파도까지 같은 자로 세웠습니다.</p></div>
<div class="rx-fg" style="--p:${H/100}"><div class="rx-ct"><label class="rx-rg" hidden><span>사람의 키 <output>${H}</output>cm</span><input type="range" min="80" max="200" value="${H}"></label><p class="rx-say" aria-live="polite" data-o="인도양 레위니옹섬에 하루 동안 내린 비는 이 사람의 머리 위로 #cm쯤 더 올라옵니다." data-u="인도양 레위니옹섬에 하루 동안 내린 비는 이 사람의 머리끝에서 #cm쯤 아래까지 찹니다." data-e="인도양 레위니옹섬에 하루 동안 내린 비는 이 사람의 머리끝까지 찹니다.">인도양 레위니옹섬에 하루 동안 내린 비는 이 사람의 머리 위로 ${over}cm쯤 더 올라옵니다.</p></div>
<div class="rx-pic"><img src="img/extremes-tall-1600.webp" srcset="img/extremes-tall-800.webp 800w,img/extremes-tall-1600.webp 1600w" sizes="(max-width:1280px) 100vw,1200px" width="1600" height="1067" loading="lazy" decoding="async" alt="투명한 상자 여섯 개를 실제 높이의 비율로 세운 그림. 왼쪽부터 ${TALL.map(([v,n,w])=>`${w} ${n} ${v}`).join(', ')}. 상자마다 물이나 눈, 파도가 담겨 있고 앞에 키를 견줄 사람이 서 있다.">
${TALL.map(([v,,,x,y])=>`<img class="rx-man" src="img/extremes-man.webp" width="120" height="240" alt="" loading="lazy" style="left:${(x-2.81).toFixed(2)}%"><b aria-hidden="true" style="left:${x}%;top:${y}%">${unit(v)}</b>`).join('')}</div>
<ol aria-hidden="true">${TALL.map(([,n,w])=>`<li><span>${n}</span>${w}</li>`).join('')}</ol></div>
<p class="fine">레위니옹은 아프리카 동쪽 인도양에 있는 프랑스 섬입니다. 강릉 870.5mm(2002년), 레위니옹 포크포크 1,825mm(1966년), 울릉도 293.6cm(1962년), 레위니옹 코메르송 4,936mm(2007년), 일본 이부키산 1,182cm(1927년), 북대서양 유의파고 19.0m(2013년). 그림 속 파도는 19m 상자 안에서 오르내립니다. 출처는 아래 표에 있습니다.</p></section>`;
 const fil=`<div class="chips rx-fl" role="group" aria-label="기록 고르기" hidden>${[['','전체',all.length],['kr','우리나라',kr],['w','세계',all.length-kr],['ok','심사를 거친 기록',all.filter(r=>r.s==='ok').length],['q','다툼 있는 기록',all.filter(r=>r.s==='q').length]].map(([k,t,n])=>`<button type="button" value="${k}" aria-pressed="${!k}">${t}<small>${n}</small></button>`).join('')}</div>`;
 const loss=`<section class="rx-se" id="loss"><h2>${ico('info')}사람을 잃은 기록</h2><p class="rx-ls">세계기상기구가 2017년에 심사해 표에 올린 숫자입니다. 지난 재해에서 배워 다음 피해를 막으려고 모은다고 밝혔습니다.${ref(['un'])}</p><table class="rt rx-lo"><caption class="vh">날씨로 숨진 사람이 가장 많았던 일</caption><thead><tr><th scope="col">무엇으로</th><th scope="col">숨진 사람</th><th scope="col">어디서, 언제</th></tr></thead><tbody>${LOSS.map(([a,v,d,s,c])=>`<tr><th scope="row">${a}</th><td class="v">${v}<small>명</small></td><td class="wh">${to(s,c,esc(d))}${ref(a==='우박'?['wmo','mor']:['wmo'])}</td></tr>`).join('')}</tbody></table><p class="fine">모라다바드의 날짜는 세계기상기구 안에서도 갈립니다. 표에는 4월 20일, 기록 보관소의 설명에는 4월 30일로 적혀 있습니다.</p></section>`;
 const un=`<section class="rx-se" id="undone"><h2>${ico('again')}뒤집힌 기록</h2><p class="rx-ls">오래된 기록도 온도계와 관측 일지를 다시 꺼내 살핍니다. 그러다 지워진 것과 아직 다투는 것을 모았습니다.</p><ul class="rx-un">${UNDONE.map(([k,v,t,w,p,r,d,c])=>`<li><p class="rx-uv">${k==='x'?`<s>${v}</s>`:v}</p><span class="rx-s s-${k}">${t}</span><h3>${to(d,c,w)}</h3><p>${p}${ref(r)}</p></li>`).join('')}</ul>
<div class="rx-ch"><div><h3>가장 긴 번개는 세 번 바뀌었습니다</h3><ol class="rx-fl0">${FLASH.map(([v,y,w,r],i)=>`<li${i===3?' class="on"':''} style="--w0:${(v/829).toFixed(3)}"><span>${y}, ${w}${ref([r])}</span><i></i><b>${v}km</b></li>`).join('')}</ol><p class="fine">위에서부터 기록이 된 차례입니다. 위성이 넓은 하늘을 쉬지 않고 볼 수 있게 되면서 자꾸 바뀌었습니다. 지금의 기록은 2017년에 친 번개인데, 처음에는 놓쳤다가 지난 자료를 다시 살피며 찾아 2025년에 인정되었습니다.</p></div>
<div><h3>우리나라 최고기온은 사흘 내리 바뀌었습니다</h3><ol class="rx-kr">${HOT.map(([v,y,w],i)=>`<li${i===3?' class="on"':''}><b>${v}℃</b><span>${y}<br>${w}</span></li>`).join('')}</ol><p class="fine">8년 동안 남아 있던 홍천의 기록을 2026년 7월 31일에 양산이 넘었고, 이튿날과 그 이튿날에 다시 넘었습니다.${ref(['y1','yang'])}</p></div></div></section>`;
 const body=num(`<link rel="stylesheet" href="extremes.css"><div class="wrap rx rec"><header class="rx-hd"><h1>특출난 날씨 기록</h1><p>가장 뜨겁고, 가장 세차고, 가장 오래간 날씨를 ${all.length}가지 모았습니다. 기상 기관의 기록과 심사 결과를 직접 찾아 읽었고, 다툼이 있는 값은 그렇다고 적었습니다.</p></header>
${size}
<div class="rx-tb"><h2 class="vh">기록 고르기</h2>${fil}<nav class="rx-nv" aria-label="갈래">${SETS.map(([id,i,t])=>`<a href="#${id}">${ico(i)}${t}</a>`).join('')}<a href="#loss">${ico('info')}사람을 잃은 기록</a><a href="#undone">${ico('again')}뒤집힌 기록</a></nav></div>
${SETS.map(tab).join('\n')}
${loss}
${un}
<section class="rx-se"><h2>${ico('scale')}기록을 읽는 법</h2><dl class="rx-dl"><div><dt>세계기상기구 심사</dt><dd>전문가들이 장비와 관측 일지까지 살펴 인정한 값입니다.</dd></div><div><dt>세계기상기구 표</dt><dd>표에는 있지만 따로 심사한 적은 없는 값입니다.</dd></div><div><dt>기상 기관 기록</dt><dd>한 나라 기상 기관의 관측과 순위입니다. 세계 순위와는 다를 수 있습니다. 보도로 확인한 값도 있습니다.</dd></div><div><dt>연구 · 보도</dt><dd>논문이나 언론에서 확인했고 공식 표는 찾지 못한 값입니다.</dd></div></dl><p class="fine">세계기상기구 표는 2025년 7월 31일에 나온 판입니다. 그 뒤에 심사가 끝난 기록이 있으면 달라질 수 있습니다. <a href="${L('records')}">움직이는 장면으로 보는 기록</a>도 있습니다.</p></section>
`);
 const x=Object.keys(SRC).filter(k=>!no.includes(k));if(x.length)throw Error('extremes: 부르지 않은 출처 '+x.join(' '));
 return{here:'records',url:'extremes',title:'특출난 날씨 기록 | 날씨위키',og:'world-og.jpg',js:'<script src="extremes.js" defer></script>',desc:`가장 뜨거운 날부터 아홉 시간 떠 있던 무지개까지, 세계와 우리나라의 특출난 날씨 기록 ${all.length}가지를 날짜, 곳, 출처와 함께 모았습니다. 다툼이 있거나 취소된 기록도 적었습니다.`,
  body:body+`<section class="fine src"><h2>자료</h2><ol>${no.map((k,i)=>`<li id="s${i+1}"><a href="${esc(SRC[k][1])}">${esc(SRC[k][0])}</a></li>`).join('')}</ol><p>${READ}에 열어 읽었습니다.</p></section></div>`}}
