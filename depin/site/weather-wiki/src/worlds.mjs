// 지구 밖 일기예보(other-worlds): 일곱 곳에 내려 그곳의 날씨를 보고, 가방 속 물건 넷을 꺼내 써 본다.
// 값마다 m 이 0 이면 기계가 가서 재거나 망원경으로 잰 것, 1 이면 모형 · 실험 · 이치로 짐작한 것이다. 없는 출처나 부르지 않은 출처가 있으면 빌드가 멈춘다.
// 떨어지는 시간과 「지구의 바람으로 치면」은 아래 fall · wind 로 셈한다(worlds.js 도 같은 식). 풍경은 힉스필드로 그린 상상도(img/ow-*), ow-p-* 는 실제 사진.
import {REMS} from './worlds-data.mjs';
const N='미국 항공우주국',SRC={
 vf:[N+', 금성 자료표','https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html'],
 ven:[N+', 금성의 사실들','https://science.nasa.gov/venus/venus-facts/'],
 aer:['벨기에 왕립 우주항공연구소, 금성의 산성비는 증발한다','https://aeronomy.be/en/encyclopedia/acid-rain-venus-evaporates'],
 v13:['퓌튀라, 금성에서 127분을 버틴 탐사선','https://www.futura-sciences.com/en/a-soviet-probe-built-to-last-about-30-minutes-on-venus-landed-in-1982-it-survived-for-127_901800/'],
 rems:[N+' · 스페인 우주생물학센터, 큐리오시티가 날마다 잰 날씨','https://mars.nasa.gov/rss/api/?feed=weather&category=msl&feedtype=json'],
 mf:[N+', 화성 자료표','https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html'],
 mar:[N+', 화성의 사실들','https://science.nasa.gov/mars/facts/'],
 dust:[N+', 화성 먼지 폭풍의 사실과 허구','https://www.nasa.gov/solar-system/the-fact-and-fiction-of-martian-dust-storms/'],
 snow:[N+', 화성의 겨울','https://www.nasa.gov/solar-system/nasa-explores-a-winter-wonderland-on-mars/'],
 set:[N+' 제트추진연구소, 게일 분화구의 해넘이 (2015)','https://www.jpl.nasa.gov/images/pia19400-sunset-in-mars-gale-crater/'],
 eos:['이오스, 화성의 먼지 회오리 소리 (2022)','https://eos.org/articles/nasas-perseverance-rover-records-the-first-sounds-of-a-dust-devil-on-mars'],
 cur:[N+', 가장 오래 일한 화성 탐사차 (2026년 12월)','https://www.nasa.gov/missions/mars-science-laboratory/curiosity-rover/nasas-curiosity-mars-rover-becomes-longest-operating-surface-mission'],
 jf:[N+', 목성 자료표','https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html'],
 jup:[N+', 목성의 사실들','https://science.nasa.gov/jupiter/jupiter-facts/'],
 gal:[N+', 목성에 들어간 갈릴레오 탐사선','https://science.nasa.gov/mission/galileo-jupiter-atmospheric-probe/'],
 gal2:[N+' 제트추진연구소, 갈릴레오 탐사선의 첫 분석 (1996)','https://www.jpl.nasa.gov/news/galileo-probe-suggests-planetary-science-reappraisal/'],
 mush:[N+' 제트추진연구소, 목성의 얕은 번개와 머시볼 (2020)','https://www.jpl.nasa.gov/news/shallow-lightning-and-mushballs-reveal-ammonia-to-nasas-juno-scientists/'],
 hasi:['유럽우주국, 하위헌스가 잰 타이탄의 기온과 기압','https://sci.esa.int/web/cassini-huygens/-/55210-fulchignoni-et-al-2005'],
 tw:[N+', 타이탄에서 바람이 부는 방식','https://science.nasa.gov/solar-system/the-way-the-wind-blows-on-titan/'],
 tit:[N+', 타이탄의 사실들','https://science.nasa.gov/saturn/moons/titan/facts/'],
 drop:['애스트로노미, 타이탄의 메탄 빗방울은 얼마나 클까','https://www.astronomy.com/science/how-big-would-methane-raindrops-be-on-titan/'],
 sat:[N+', 토성의 위성 자료표','https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturniansatfact.html'],
 huy:[N+', 하위헌스 탐사선','https://science.nasa.gov/mission/cassini/spacecraft/huygens-probe/'],
 nf:[N+', 해왕성 자료표','https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptunefact.html'],
 nep:[N+', 해왕성의 사실들','https://science.nasa.gov/neptune/neptune-facts/'],
 nc:[N+', 해왕성의 사라지는 구름과 태양 (2023)','https://science.nasa.gov/missions/hubble/neptunes-disappearing-clouds-linked-to-the-solar-cycle'],
 dia:['미국 스탠퍼드 선형가속기센터, 다이아몬드 비 실험 (2022)','https://www6.slac.stanford.edu/news/2022-09-02-diamond-rain-giant-icy-planets-could-be-more-common'],
 pf:[N+', 명왕성 자료표','https://nssdc.gsfc.nasa.gov/planetary/factsheet/plutofact.html'],
 plu:[N+', 명왕성의 사실들','https://science.nasa.gov/dwarf-planets/pluto/facts/'],
 gl:['글래드스톤 외, 뉴허라이즌스가 본 명왕성의 공기 (2016)','https://arxiv.org/pdf/1604.05356'],
 hz:[N+' 제트추진연구소, 명왕성의 푸른 안개 띠 (2016)','https://www.jpl.nasa.gov/images/pia20362-plutos-haze-in-bands-of-blue/'],
 agu:['미국지구물리학회, 명왕성의 얼음 심장이 바람을 일으킨다 (2020)','https://news.agu.org/press-release/plutos-icy-heart-makes-winds-blow/'],
 pk:[N+' 지구관측소, 명왕성 산꼭대기의 메탄 얼음 (2020)','https://science.nasa.gov/earth/earth-observatory/snowy-and-icy-peaks-with-very-different-origins-147424'],
 hd:[N+', 허블이 찾은 진짜 푸른 행성 (2013)','https://www.nasa.gov/news-release/nasa-hubble-finds-a-true-blue-planet/'],
 war:['영국 워릭대학교, 태양계 밖 행성의 바람을 재다 (2015)','https://warwick.ac.uk/newsandevents/pressreleases/5400mph_winds_discovered/'],
 sci:['사이언티픽 아메리칸, 지구를 닮지 않은 푸른 행성 (2016)','https://www.scientificamerican.com/article/this-blue-alien-planet-is-not-at-all-earth-like/'],
 exo:[N+' 외계 행성 자료실, HD 189733 b','https://exoplanetarchive.ipac.caltech.edu/overview/HD%20189733%20b'],
 nist:['미국 표준기술연구소, 물의 성질','https://webbook.nist.gov/cgi/cbook.cgi?ID=C7732185&Mask=4']};

// ── 셈. 공은 야구공(145g, 지름 7.3cm)으로 치고 공기의 저항과 뜨는 힘을 함께 넣는다
const BALL={m:.145,r:.0366,c:.47};
export function fall(g,rho,H=10){const{m,r,c}=BALL,A=Math.PI*r*r,V=4/3*Math.PI*r**3;let v=0,y=0,t=0;const d=5e-4;while(y<H&&t<60){v+=(g-rho*V*g/m-.5*rho*c*A*v*v/m)*d;y+=v*d;t+=d}return t}
// 같은 힘으로 미는 지구의 바람: 미는 힘은 공기의 짙기 × 바람 빠르기의 제곱
const wind=(v,rho)=>v*Math.sqrt(rho/1.225),f1=x=>(Math.round(x*10)/10).toFixed(1),near=x=>x<10?Math.round(x):Math.round(x/5)*5;
const E0=fall(9.82,1.225);

// 화성에서 잰 기온의 한 해 범위
const deg=t=>(t<0?'영하 ':t?'영상 ':'')+Math.abs(t)+'도',ext=(a,b)=>[Math.min(...REMS.t.map(r=>r[a])),Math.max(...REMS.t.map(r=>r[b]))],span=(a,b)=>ext(a,b).map(deg).join('에서 ');

// ── 일곱 곳. g 중력, rho 공기의 짙기(kg/m³), v 견줄 바람, c 대표 빛깔 둘, u·w·b·k 는 우산·물·공·연의 글, wa 물의 움직임(steam·freeze·both)
const W=[
 {k:'venus',n:'금성',s:'갈라진 바위 벌판',g:8.87,rho:65,v:1,c:['#e9b04a','#8c5523'],fx:.55,wa:'steam',a:'누런 구름이 가득한 하늘 아래 갈라진 바위가 넓게 깔린 금성의 벌판. 멀리 빗줄기가 땅에 닿기 전에 흐려져 사라짐',
  h:'종일 흐림. 황산 비가 내리지만 땅에는 닿지 않겠습니다.',
  r:[['기온','464도','밤낮이 거의 같음{vf}',0],['기압','지구의 90배 남짓','바닷속 930m와 맞먹음{ven}',0],['바람','초속 1m','땅 위에서 0.3에서 1m{vf}',0],['하늘','황산 구름','높이 48에서 58km{aer}',0],['비','30km에서 증발','열기로 따져 본 것{aer}',1],['낮 길이','117일','해는 서쪽에서 뜸{ven}',0]],
  u:'비는 30km 높이에서 모두 말라 버려 우산을 펼 일이 없습니다{aer}. 땅은 납이 녹을 만큼 뜨거우니 우산이 먼저 망가질 것입니다{ven}.',
  w:'곧바로 김이 됩니다. 물은 374도를 넘으면 아무리 세게 눌러도 액체로 있지 못하는데{nist}, 이곳은 464도입니다.',
  b:(t)=>`지구보다 늦게 떨어집니다. 중력은 지구의 90%쯤인데{vf}, 공기가 50배 넘게 짙어 물속처럼 공을 붙잡습니다.`,
  kt:e=>`초속 1m는 지구에서라면 깃발도 흔들지 못합니다. 그런데 공기가 워낙 짙어 지구의 초속 ${e}m 바람처럼 밉니다. 종이가 열을 견딘다면 연은 잘 뜹니다.`,
  d:['venus-acid-rain','death-valley-1913']},
 {k:'mars',n:'화성',s:'게일 분화구',g:3.73,rho:.016,v:30,c:['#e8a071','#9c4a2c'],fx:.68,wa:'both',a:'붉은 모래벌판과 층층이 쌓인 산. 작고 하얀 해 둘레가 푸르스름하고 멀리 먼지 회오리 하나가 서 있음',
  h:'맑고 먼지 조금. 낮과 밤의 차이가 50도를 넘겠습니다.',
  r:[['낮 기온',`<i data-hi>${span(3,5)}</i>`,'<i data-sn>한 해 동안</i> 잰 값{rems}',0],['밤 기온',`<i data-lo>${span(0,2)}</i>`,'같은 탐사차가 잼{rems}',0],['기압',`${f1(REMS.p[0]/100)}~${f1(REMS.p[1]/100)}hPa`,'지구의 100분의 1 남짓{rems}',0],['바람','초속 2~10m','먼지 폭풍 때는 17~30m{mf}',0],['눈','드라이아이스 눈','극지방의 밤에만{snow}',0],['눈송이','주사위 모양','찍은 사진은 아직 없음{snow}',1]],
  u:'이곳에 비는 내리지 않습니다. 대신 먼지가 쌓입니다. 알갱이가 작고 정전기를 띠어 닿는 곳마다 달라붙습니다{dust}.',
  w:'끓으면서 업니다. 공기가 너무 옅어 물이 오래 물로 있지 못합니다{mar}. 이 기압이면 물은 5도 안팎에서 끓는데, 둘레가 그보다 훨씬 차가워 남은 물은 얼음이 됩니다.',
  b:(t)=>'중력이 지구의 38%라 느긋하게 떨어집니다{mf}. 공기는 거의 걸리적거리지 않습니다.',
  kt:e=>`먼지 폭풍 때 잰 가장 센 바람, 초속 30m로 셈했습니다{mf}. 숫자만 보면 태풍인데 공기가 옅어 지구의 초속 ${e}m 산들바람처럼 밉니다. 연은 겨우 떠오릅니다.`,
  d:['mars-blue-sunset','martian-storm']},
 {k:'jupiter',n:'목성',s:'1기압 높이의 구름 사이',sky:1,g:25.92,rho:.16,v:150,c:['#eac7a2','#a8613d'],fx:.5,wa:'freeze',a:'크림빛과 붉은빛 구름이 절벽처럼 솟은 목성의 하늘. 구름 사이로 깊은 골짜기가 이어지고 땅은 보이지 않음',
  h:'구름 많고 거센 바람. 얕은 번개가 치겠습니다. 내릴 땅은 없습니다.',
  r:[['기온','영하 108도','1기압 높이에서{jf}',0],['바람','초속 150m까지','적도 둘레에서{jf}',0],['번개','높은 구름의 번쩍임','탐사선 주노가 봄{mush}',0],['구름','암모니아 얼음','세 겹일 것으로 봄{jup}',1],['우박','암모니아 섞인 머시볼','질척한 얼음덩이{mush}',1],['하루','10시간','자전이 빠름{jup}',0]],
  u:'우산을 받칠 땅이 없어 우산도 함께 떨어집니다. 곁으로는 물과 암모니아가 섞인 질척한 우박, 머시볼이 지나갈 것으로 짐작합니다{mush}.',
  w:'영하 108도이니 얼음이 됩니다{jf}. 더 깊이 내려가면 다시 녹을 것입니다. 1995년에 들어간 탐사선은 기압이 지구의 22배를 넘는 곳에서 소식이 끊겼습니다{gal}.',
  b:(t)=>'처음 10m는 눈 깜짝할 사이입니다. 당기는 힘이 지구의 2.6배나 됩니다{jf}. 그다음도 계속 떨어집니다. 닿을 바닥이 없습니다{jup}.',
  kt:e=>`초속 150m 바람입니다{jf}. 공기가 지구보다 옅은데도 지구의 초속 ${e}m와 맞먹습니다. 연줄을 매어 둘 땅이 없으니 연도 사람도 바람과 함께 흘러갑니다.`,
  d:['great-red-spot','jet-stream']},
 {k:'titan',n:'타이탄',s:'토성의 위성, 메탄 호숫가',g:1.354,rho:5.28,v:.3,c:['#eeaa5c','#7d5836'],fx:.72,wa:'freeze',a:'주황빛 안개가 낀 하늘 아래 잔잔하고 어두운 호수와 둥근 얼음 자갈이 깔린 물가',
  h:'안개 짙음. 아주 드물게 메탄 비가 느릿느릿 내리겠습니다.',
  r:[['기온','영하 179.5도','탐사선이 내려서 잼{hasi}',0],['기압','1,467hPa','지구의 1.4배 남짓{hasi}',0],['바람','초속 0.3m','땅 위에서{tw}',0],['비의 자취','젖어 짙어진 땅','몇 번밖에 못 봄{drop}',0],['빗방울','지름 1cm 가까이','초속 1.6m로 떨어짐{drop}',1],['하루','지구의 16일','토성을 도는 동안{tw}',0]],
  u:'우산이 가장 쓸모 있는 곳입니다. 메탄 방울은 지구의 굵은 비보다 거의 두 배 크지만 눈송이 빠르기로 내려옵니다{drop}. 다만 비 오는 날은 아주 드뭅니다.',
  w:'돌처럼 얼어붙습니다. 이곳에서는 물얼음이 바위 노릇을 합니다{tit}. 발밑의 둥근 자갈도 얼음입니다.',
  b:(t)=>'일곱 곳 가운데 손꼽히게 느긋합니다. 당기는 힘은 지구의 7분의 1쯤이고{sat}, 공기는 지구보다 네 배 넘게 짙습니다{hasi}.',
  kt:e=>`바람이 초속 0.3m뿐입니다{tw}. 공기가 짙어 조금 더 세게 밀어도 지구의 초속 ${e}m쯤이라 연은 뜨지 않습니다. 120km 위로 올라가면 초속 120m가 붑니다{tw}.`,
  d:['titan-methane-rain','mawsynram']},
 {k:'neptune',n:'해왕성',s:'1기압 높이의 하늘',sky:1,g:11.27,rho:.45,v:580,c:['#9ad3d6','#2f6299'],fx:.6,wa:'freeze',a:'청록빛 하늘을 가로질러 길게 뻗은 흰 구름과 아래쪽의 짙푸른 소용돌이. 해는 작은 점으로 빛남',
  h:'초속 수백 m의 바람. 구름은 몇 해째 뜸합니다.',
  r:[['기온','영하 201도','1기압 높이에서{nf}',0],['바람','초속 580m까지','소리보다 빠른 바람{nf}',0],['구름','언 메탄 구름{nep}','2019년부터 줄었음{nc}',0],['햇빛','지구의 0.1%','태양에서 멂{nc}',0],['깊은 곳','다이아몬드 비','실험실에서 흉내 내 봄{dia}',1],['한 계절','40년 남짓','기울기는 지구와 비슷{nep}',0]],
  u:'펴자마자 날아갑니다. 다이아몬드가 내린다는 이야기는 이 하늘이 아니라 행성의 아주 깊은 속 이야기입니다. 플라스틱에 센 레이저를 쏘아 비슷한 조건을 만들었더니 아주 작은 다이아몬드가 생겼습니다{dia}.',
  w:'영하 201도이니 바로 얼음입니다{nf}.',
  b:(t)=>'처음 10m는 지구와 거의 같습니다. 당기는 힘이 지구의 1.15배입니다{nf}. 물론 바닥이 없어 멈추지 않습니다{nep}.',
  kt:e=>`자료에 적힌 가장 센 바람, 초속 580m입니다{nf}. 공기가 지구의 3분의 1쯤으로 옅은데도 지구의 초속 ${e}m처럼 밉니다. 지구에는 없는 바람입니다.`,
  d:['jet-stream','great-red-spot']},
 {k:'pluto',n:'명왕성',s:'질소 얼음 벌판',g:.62,rho:9.3e-5,v:100,c:['#efe3da','#27405f'],fx:.66,wa:'both',a:'별이 총총한 남색 하늘과 지평선의 푸른 안개 띠. 눈 덮인 산 옆으로 다각형 금이 간 하얀 얼음 벌판이 펼쳐짐',
  h:'맑고 푸른 안개. 한낮에도 별이 보일 만큼 어둑하겠습니다.',
  r:[['기온','영하 247~233도','땅의 온도{pf}',0],['기압','지구의 10만분의 1','11마이크로바 안팎{gl}',0],['하늘','푸른 안개 띠','200km 위까지 층층이{hz}',0],['산꼭대기','메탄 서리','구름 없이 바로 엶{pk}',1],['바람','질소 얼음이 일으킴','컴퓨터로 흉내 낸 것{agu}',1],['한낮 밝기','지구의 900분의 1','보름달의 300배{plu}',0]],
  u:'우산에 떨어질 만한 것이 없습니다. 아주 고운 안개 알갱이가 천천히 가라앉을 뿐입니다{hz}.',
  w:'순식간에 끓어오르며 얼어붙습니다. 지구의 166분의 1보다 낮은 기압에서는 물이 액체로 있지 못하는데{nist}, 이곳은 그보다 훨씬 낮습니다.',
  b:(t)=>'한참을 떠 있는 듯합니다. 당기는 힘이 지구의 6%이고{pf} 막아서는 공기도 거의 없습니다.',
  kt:e=>`이곳의 바람은 아직 재지 못했습니다. 공기가 지구의 만분의 1도 안 되게 옅어서, 초속 100m 바람이 분다고 쳐도 지구의 초속 ${e}m만큼도 밀지 못합니다.`,
  d:['titan-methane-rain','orbital-typhoon']},
 {k:'hd',n:'HD 189733 b',s:'63광년 밖의 푸른 행성',sky:1,g:21.9,rho:0,v:0,c:['#f08a3c','#1d3c80'],fx:.42,wa:'steam',a:'짙푸른 구름이 옆으로 길게 찢겨 날리고 커다란 주황빛 별이 바로 곁에서 타오르는 외계 행성의 하늘',
  h:'유리 비가 옆으로 날리겠습니다. 이 예보는 거의 짐작입니다.',
  r:[['낮 기온','1,100도쯤','적외선으로 잼{hd}',0],['바람','초속 2km 넘음','별빛의 빛깔로 잼{war}',0],['빛깔','짙은 파랑','허블 망원경으로 잼{hd}',0],['비','녹은 유리 방울','옆으로 날릴지도{hd}',1],['구름','유리 성분의 알갱이','푸른빛을 풀이한 것{hd}',1],['낮과 밤','늘 한쪽만 낮','가까이 돌아서 그럴 것{sci}',1]],
  u:'우산을 옆으로 들어도 소용이 없을 것입니다. 바람이 지구에서 소리가 가는 빠르기의 일곱 배이고{war}, 날아오는 것은 유리 방울로 짐작하기 때문입니다{hd}.',
  w:'컵을 꺼내는 순간 김이 됩니다. 낮 쪽은 1,100도쯤입니다{hd}.',
  b:(t)=>'질량과 크기로 셈하면 당기는 힘은 지구의 2.2배쯤입니다{exo}. 이 높이의 공기가 얼마나 짙은지 몰라 공기의 저항은 빼고 떨어뜨렸습니다.',
  kt:e=>'바람의 빠르기는 쟀지만{war} 그 자리의 공기가 얼마나 짙은지는 모릅니다. 그래서 지구의 바람으로 바꾸어 적을 수 없습니다. 연이 남아나지 않으리라는 것만 짐작합니다.',
  d:['exoplanet-glass-rain','mars-blue-sunset']}];
export const IMGS=['ow-items',...W.flatMap(w=>['ow-'+w.k,...(w.k==='hd'?[]:['ow-p-'+w.k])])];

// ── 화성의 한 해: 낮과 밤 기온의 가운데 80%
const year=()=>{const X=i=>44+i*9.6,Y=t=>20+(10-t)*2.35,T=REMS.t,p=(a,f)=>a.map((t,i)=>`${i?'L':'M'}${X(i+.5).toFixed(1)} ${Y(t[f])}`).join(''),
 band=(lo,hi,id,c)=>`<path d="${p(T,hi)}${[...T.keys()].reverse().map(i=>`L${X(i+.5).toFixed(1)} ${Y(T[i][lo])}`).join('')}Z" class="yb ${c}"/><path d="${p(T,(lo+hi)/2)}" class="yl ${c}"/>`;
 return`<svg viewBox="0 0 400 300" role="img" aria-label="화성 게일 분화구의 낮 기온과 밤 기온이 한 해 동안 바뀌는 모습. 낮 기온의 가운데 값은 ${ext(4,4).map(deg).join('에서 ')}, 밤은 ${ext(1,1).map(deg).join('에서 ')} 사이를 오르내림" data-year>${[0,-40,-80].map(t=>`<line x1="44" x2="390" y1="${Y(t)}" y2="${Y(t)}" class="yg"/><text x="38" y="${Y(t)+5}" text-anchor="end">${t?'−'+-t:0}도</text>`).join('')}${band(3,5,'d','hi')}${band(0,2,'n','lo')}
${['가을','겨울','봄','여름'].map((s,i)=>`<text x="${X(i*9+4.5)}" y="270" text-anchor="middle">${s}</text>${i?`<line x1="${X(i*9)}" x2="${X(i*9)}" y1="250" y2="276" class="yg"/>`:''}`).join('')}<text x="390" y="${Y(-27)}" text-anchor="end" class="yv">낮</text><text x="390" y="${Y(-62)}" text-anchor="end" class="yv">밤</text><g class="ynow" hidden><line y1="14" y2="250"/><text y="292" text-anchor="middle">오늘</text></g></svg>`};

export function otherWorlds({L,ico,esc,docs}){
 const no=[],cite=h=>h.replace(/([^\s>]*)\{([a-z0-9]+)\}([.,」]?)/g,(m,w,k,z)=>{if(!SRC[k])throw Error('worlds: 없는 출처 '+k);let i=no.indexOf(k);if(i<0)i=no.push(k)-1;return`<span class="nb">${w}<sup><a href="#ws${i+1}" aria-label="출처 ${i+1}">${i+1}</a></sup>${z}</span>`});
 const more=l=>{const d=l.map(s=>docs.get(s)).filter(Boolean).slice(0,2);return d.length?`<p class="wm">${d.map(x=>`<a href="${L(x.slug)}">${esc(x.title)}</a>`).join('')}</p>`:''};
 const mk=m=>`<i class="omk"></i><span class="vh">${m?'짐작한 값':'잰 값'}</span>`;
 const say=w=>{const t=fall(w.g,w.rho),e=w.rho?wind(w.v,w.rho):0,es=e<2?f1(e):near(e);
  return[['u','우산을 폈습니다',w.u],['w','물 한 컵을 내놓았습니다',w.w],['b',`10m에서 떨어뜨리면 <b>${f1(t)}초</b>, 지구는 ${f1(E0)}초`,w.b(t)],['k',w.rho?(w.k==='pluto'?`초속 100m라도 지구의 <b>초속 ${es}m</b> 바람만 못합니다`:`지구의 바람으로 치면 <b>초속 ${es}m</b>`):'지구의 바람으로 바꿀 수 없습니다',w.kt(es)]].map(([k,h,x])=>`<div class="wq" data-q="${k}"><h3>${h}</h3><p>${cite(x)}</p></div>`).join('')};
 const arts=W.map((w,i)=>`<article class="wa" id="${w.k}" data-w="${w.k}"><img class="im" src="img/ow-${w.k}-800.webp" width="800" height="600" alt="${esc(w.a)}" loading="lazy" decoding="async"><div class="wp"><h2>${w.n}<small>${w.s}</small></h2><p class="owf">${w.h}</p><dl>${w.r.map(([a,b,c,m])=>`<div class="m${m}"><dt>${mk(m)}${a}</dt><dd><b>${cite(b)}</b><span>${cite(c)}</span></dd></div>`).join('')}</dl>${more(w.d)}</div><div class="ws">${say(w)}</div></article>`).join('\n');
 const nav=`<nav class="wn" aria-label="내릴 곳 고르기">${W.map((w,i)=>`<a href="#${w.k}" data-go="${w.k}"${i?'':' aria-current="true"'}><i style="--a:${w.c[0]};--b:${w.c[1]}"></i>${w.n}</a>`).join('')}</nav>`;
 const dock=`<div class="wd" role="group" aria-label="가방 속 물건">${[['u','우산',0],['w','물 한 컵',1],['b','공',4],['k','연',5]].map(([k,t,n])=>`<button type="button" data-use="${k}" aria-pressed="false"><i style="--n:${n}"></i>${t}</button>`).join('')}<button type="button" data-snd hidden aria-pressed="false">${ico('wind')}<span>회오리 소리</span></button></div>`;
 const cfg=W.map(w=>({k:w.k,n:w.n,g:w.g,rho:w.rho,e:w.rho?+wind(w.v,w.rho).toFixed(2):500,sky:w.sky?1:0,fx:w.fx,wa:w.wa,c:w.c,a:w.a}));
 const tbl=W.map(w=>{const p=i=>{const[a,b,,m]=w.r[i];return`<td class="m${m}">${mk(m)}${b.replace(/<[^>]+>|\{\w+\}/g,'')}</td>`},x={venus:[0,2,4],mars:[0,3,4],jupiter:[0,1,4],titan:[0,2,4],neptune:[0,1,4],pluto:[0,4,3],hd:[0,1,3]}[w.k];return`<tr><th scope="row"><a href="#${w.k}" data-go="${w.k}">${w.n}</a></th>${x.map(p).join('')}</tr>`}).join('');
 const PH=[['venus','우주에서 본 금성','1974년 매리너 10호. 보이는 것은 모두 구름','NASA/JPL-Caltech','온통 흰 구름에 덮여 둥글게 빛나는 금성'],['mars','화성의 해넘이','2015년 4월 15일 탐사차 큐리오시티, 게일 분화구{set}','NASA/JPL-Caltech/MSSS/Texas A&M Univ.','어둑한 산등성이로 지는 작고 하얀 해와 그 둘레의 푸르스름한 하늘'],['jupiter','목성의 큰 소용돌이','1979년 2월 25일 보이저 1호','NASA/JPL','주황빛 타원 소용돌이와 그 옆으로 물결치는 구름 띠'],['titan','타이탄의 땅','2005년 1월 14일 탐사선 하위헌스','NASA/JPL/ESA/University of Arizona','주황빛 땅 위에 흩어진 둥근 얼음 자갈'],['neptune','해왕성','1989년 보이저 2호. 실제보다 파랗게 손본 사진{nep}','NASA/JPL','짙푸른 공 모양의 해왕성과 가운데의 어두운 소용돌이'],['pluto','명왕성의 안개','2015년 뉴허라이즌스, 해를 등지고 찍음','NASA/JHUAPL/SwRI','검은 원 둘레로 가늘게 빛나는 푸른 고리 모양 안개']];
 const photos=`<ul class="wg">${PH.map(([k,t,x,c,a])=>`<li><img src="img/ow-p-${k}.webp" width="560" height="560" alt="${esc(a)}" loading="lazy" decoding="async"><b>${t}</b><span>${cite(x)}</span><small lang="en">${c.replace('&','&amp;')}</small></li>`).join('')}<li class="ono"><i>찍은 사진이 없음</i><b>HD 189733 b</b><span>별의 앞과 뒤를 지날 때 달라지는 빛으로만 압니다.</span></li></ul>`;
 const LIVED=[['목성','갈릴레오 탐사선','1995년','58분','떨어지며 잰 시간. 기압이 지구의 22배를 넘는 곳에서 끊김{gal}'],['타이탄','하위헌스','2005년','72분','내려앉은 뒤의 시간. 내려오는 데는 2시간 27분{huy}'],['금성','베네라 13호','1982년','127분','32분을 버티게 지은 몸이었음{v13}'],['화성','큐리오시티','2012년','5,112일 넘게','화성의 날로 셈. 2026년 12월에도 일하고 있음{cur}']];
 const base=`<div class="wrap wb"><section><h2>일곱 곳의 예보를 한 장에</h2><div class="owt fc"><table><thead><tr><th scope="col">곳</th><th scope="col">기온</th><th scope="col">바람</th><th scope="col">내리거나 맺히는 것</th></tr></thead><tbody>${tbl}</tbody></table></div><p class="olg">${mk(0)}잰 값 ${mk(1)}짐작한 값</p></section>
<section><h2>화성에는 진짜 날씨 기록이 있습니다</h2><div class="ow2">${year()}<div><p>탐사차 큐리오시티는 ${cite('2012년{cur}')}부터 게일 분화구에서 날씨를 재고 있습니다. 위 화면의 화성 기온은 ${REMS.from.slice(0,4)}년 8월부터 ${REMS.to.slice(0,4)}년 8월까지 잰 ${REMS.n.toLocaleString('ko-KR')}일 가운데 <b>오늘과 같은 철의 날들</b>을 모아 적은 것입니다.</p><p>화성의 한 해는 지구 날로 ${cite('687일{mf}')}입니다. 그림의 철은 게일 분화구가 있는 남반구를 따랐습니다. 날마다 재는 시각이 달라 튀는 값이 있어서 가운데 80%만 색으로 칠했습니다.</p></div></div></section>
<section><h2>먼저 가 본 기계들은 얼마나 버텼나</h2><div class="owt"><table class="olv"><tbody>${LIVED.map(([p,n,y,t,x])=>`<tr><th scope="row">${p}</th><td>${n}<small>${y}</small></td><td class="otm">${t}</td><td>${cite(x)}</td></tr>`).join('')}</tbody></table></div><p>해왕성과 명왕성에는 아직 아무것도 내려가지 않았습니다. 곁을 스쳐 지나간 탐사선이 한 대씩 있을 뿐입니다. 그래서 이 두 곳의 예보에는 짐작이 더 섞입니다.</p></section>
<section><h2>진짜로 찍은 모습</h2><p>위 화면의 풍경은 모두 상상도입니다. 사람이 만든 기계가 실제로 찍은 모습은 이렇습니다.</p>${photos}</section>
<section class="es"><h2>이 값은 어디서 왔나</h2><p>「잰 값」은 기계가 가서 재거나 망원경으로 잰 것이고, 「짐작한 값」은 컴퓨터 모형, 실험, 물리의 이치로 미루어 본 것입니다. 오늘 이 순간의 관측은 아닙니다. 목성과 해왕성은 땅이 없어 기압이 지구의 땅과 비슷한 높이를 골랐습니다. 탐사선이 들어간 자리의 목성에서는 짐작하던 세 겹 구름이 ${cite('보이지 않았습니다{gal2}.')} 짐작은 이렇게 바뀌기도 합니다.</p>
<p>공이 떨어지는 시간은 야구공(145g, 지름 7.3cm)에 그곳의 중력과 공기의 저항을 넣어 셈했습니다. 바람은 미는 힘이 같아지는 지구의 바람으로 바꾸었습니다. 금성과 화성, 목성, 해왕성의 공기 짙기는 자료표의 값이고, 타이탄과 명왕성은 기온과 기압으로 셈했습니다. 화면 속 공과 연의 움직임은 이 값을 따르지만 크기는 보기 좋게 키웠습니다.</p>
<p>화성의 회오리 소리는 탐사차 퍼서비어런스가 2021년 9월 27일에 녹음한 ${cite('진짜 소리입니다{eos}.')} 바람 소리 사이의 조용한 대목은 회오리의 한가운데가 지나가는 때입니다.</p>
<ol>@SRC</ol><p class="ofn">2027년 1월 2일에 모두 열어 읽었습니다.</p></section></div>`;
 const miss=Object.keys(SRC).filter(k=>!no.includes(k));if(miss.length)throw Error('worlds: 부르지 않은 출처 '+miss.join(' '));
 const body=`<link rel="stylesheet" href="worlds.css"><div class="ow" data-cfg='${JSON.stringify(cfg).replace(/'/g,'&#39;')}' data-rems='${JSON.stringify(REMS.t)}'>
<div class="wv"><img class="obg" src="img/ow-venus-1600.webp" srcset="img/ow-venus-800.webp 800w, img/ow-venus-1600.webp 1600w" sizes="(max-width:820px) 130vw, 100vw" width="1600" height="1200" alt="${esc(W[0].a)}" fetchpriority="high"><canvas class="gl" aria-hidden="true"></canvas><canvas class="ofx" aria-hidden="true"></canvas>${nav}${dock}</div>
<div class="owx"><header class="owh"><h1>지구 밖 일기예보</h1><p>내릴 곳을 고르고, 가방에서 물건을 꺼내 그곳의 날씨를 겪어 보세요.</p></header>
${arts}<div class="wo"><p>${mk(0)}잰 값 ${mk(1)}짐작한 값</p><button type="button" data-only aria-pressed="false">잰 값만 보기</button></div></div><p class="vh" role="status" aria-live="polite"></p></div>
${base.replace('@SRC',()=>no.map((k,i)=>`<li id="ws${i+1}"><a href="${esc(SRC[k][1])}">${esc(SRC[k][0])}</a></li>`).join(''))}`;
 return{here:'worlds',url:'other-worlds',title:'지구 밖 일기예보 | 날씨위키',og:'ow-titan-og.jpg',cls:'owp',js:'<script src="worlds.js" defer></script>',desc:'금성, 화성, 목성, 타이탄, 해왕성, 명왕성과 63광년 밖의 행성에 내려 그곳의 날씨를 겪어 봅니다. 잰 값과 짐작한 값을 나누어 적었습니다.',body}}
