// 하늘 엘리베이터(sky-elevator): 화면을 위로 올리면 땅에서 기상위성까지 올라간다.
// 높이 · 기온 · 기압은 「미국 표준대기 1976」, 층마다 붙인 사실은 SRC 의 쪽을 열어 읽고 적었다. 없는 출처나 부르지 않은 출처가 있으면 빌드가 멈춘다.
// 그림은 모두 힉스필드로 그린 상상도(src/img/el-*.webp, src/video/el-*.mp4). 높이와 값은 그림에 굽지 않는다.
const SRC={
 std:['미국 해양대기청 · 항공우주국 · 공군, 미국 표준대기 1976 (표 I)','https://www.ngdc.noaa.gov/stp/space-weather/online-publications/miscellaneous/us-standard-atmosphere-1976/us-standard-atmosphere_st76-1562_noaa.pdf'],
 cloud:['미국 지질조사국, 구름의 무게','https://www.usgs.gov/water-science-school/science/how-much-does-a-cloud-weigh'],
 wmo:['세계기상기구 국제구름도감, 구름이 뜨는 높이','https://cloudatlas.wmo.int/en/clouds-definitions.html'],
 rain:['미국 해양대기청, 비와 눈이 만들어지는 과정','https://www.noaa.gov/jetstream/atmosphere/precipitation'],
 half:['미국 해양대기청, 공기의 압력','https://www.noaa.gov/jetstream/atmosphere/air-pressure'],
 peak:['VOA, 네팔과 중국이 함께 발표한 에베레스트 높이 (2020년 12월)','https://www.voanews.com/a/east-asia-pacific_china-nepal-agree-mt-everests-height/6199311.html'],
 jet:['미국 해양대기청, 제트기류','https://www.noaa.gov/jetstream/global/jet-stream'],
 lay:['미국 해양대기청, 대기의 층','https://www.noaa.gov/jetstream/atmosphere/layers-of-atmosphere'],
 cake:['미국 항공우주국, 지구 대기의 여러 층','https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/'],
 sonde:['미국 국립기상청, 라디오존데 관측','https://www.weather.gov/upperair/factsheet'],
 oz:['미국 항공우주국 오존 감시, 오존이란','https://ozonewatch.gsfc.nasa.gov/facts/SH.html'],
 sprite:['미국 항공우주국 지구관측소, 우주정거장에서 찍은 스프라이트','https://earthobservatory.nasa.gov/images/78487/elusive-sprite-captured-from-the-international-space-station'],
 ng:['내셔널 지오그래픽, 뇌우 위의 번개','https://www.nationalgeographic.com/science/article/lightning-sprites-transient-luminous-events-thunderstorms'],
 nlc:['미국 항공우주국 지구관측소, 야광운','https://science.nasa.gov/earth/earth-observatory/noctilucent-clouds-8366/'],
 ucar:['미국 대기과학연구대학연합, 지구 대기의 층','https://scied.ucar.edu/learning-zone/atmosphere/layers-earths-atmosphere'],
 aur:['미국 우주날씨예측센터, 오로라','https://www.swpc.noaa.gov/phenomena/aurora'],
 aur2:['미국 우주날씨예측센터, 오로라의 색과 높이','https://www.swpc.noaa.gov/content/aurora-tutorial'],
 iss:['미국 항공우주국, 국제우주정거장','https://www.nasa.gov/reference/international-space-station/'],
 iss2:['미국 항공우주국, 우주정거장의 숫자들','https://www.nasa.gov/international-space-station/space-station-facts-and-figures/'],
 kma:['기상청, 위성기상관측','https://www.kma.go.kr/kma/biz/observation04.jsp'],
 osc:['세계기상기구 위성 목록, 천리안위성 2A호','https://space.oscar.wmo.int/satellites/view/geo_kompsat_2a']};

// ── 표준대기: 86km 까지는 정한 식으로 셈하고, 그 위는 표 I 의 값을 옮겨 적었다. [km, ℃, 밀리바]
const UP=[[90,-86.28,1.8359e-3],[95,-84.73,7.5966e-4],[100,-78.07,3.2011e-4],[105,-64.31,1.4477e-4],[110,-33.15,7.1042e-5],[115,26.85,4.0096e-5],[120,86.85,2.5382e-5],[130,196.12,1.2505e-5],[140,286.48,7.2028e-6],[150,361.24,4.5422e-6],[160,423.14,3.0395e-6],[180,516.92,1.5271e-6],[200,581.41,8.4736e-7],[220,625.86,5.0149e-7],[250,668.18,2.4767e-7],[300,702.86,8.7704e-8],[350,716.91,3.4498e-8],[400,722.68,1.4518e-8],[1000,726.85,7.5138e-11]];
export function air(z){
 const G=34.1632,L=[[0,-6.5],[11,0],[20,1],[32,2.8],[47,0],[51,-2.8],[71,-2]],H=6356.766*z/(6356.766+z);let T=288.15,P=1013.25;
 for(let i=0;i<L.length;i++){const[b,l]=L[i],t=Math.min(H,i+1<L.length?L[i+1][0]:99)-b;if(t<=0)break;const N=T+l*t;P*=l?Math.pow(T/N,G/l):Math.exp(-G*t/T);T=N}
 return[T-273.15,P]}
const R1=(x,k)=>+x.toPrecision(k);
const TABLE=[...[0,.5,1,1.5,2,2.3,3,4,5,5.6,7,8.849,10,11.019,12,14,16,18,20.063,23,26,29,32.162,35,38,41,44,47.35,50,51.413,55,60,65,70,71.802,75,80,82,86].map(z=>{const[t,p]=air(z);return[z,R1(z<86?t:-86.28,4),R1(Math.log(p),6)]}),...UP.map(([z,t,p])=>[z,t,R1(Math.log(p),6)])];

// ── 층. h 높이(km), t 이름, c 하늘빛 [아래, 위], d 어두우면 1, a 그림 설명, x 글, r 이을 문서 후보
const F=[
 {k:'rain',h:0,t:'비 내리는 골목',c:['#9a9279','#c9d6d8'],a:'비에 젖은 기와집 골목. 돌길에 물이 고이고 감나무에 감이 달려 있으며 뒤로 안개 낀 산이 겹쳐 보임'},
 {k:'cumulus',h:1.5,t:'뭉게구름 옆',c:['#ccd8da','#99c0d7'],a:'들판과 강 위에 떠 있는 커다란 뭉게구름. 밑은 평평하고 위는 꽃양배추처럼 부풀어 있음',
  x:'뭉게구름은 밑바닥이 땅에서 2km 안쪽에 뜹니다{wmo}. 솜처럼 가벼워 보여도 가로세로와 높이가 1km인 구름 하나에 물방울이 500톤쯤 들어 있습니다{cloud}. 그래도 뜨는 것은 구름이 둘레의 마른 공기보다 조금 가볍기 때문입니다.',r:['ten-clouds','cloud-seeding-1946']},
 {k:'snow',h:3,t:'비가 아직 눈인 곳',c:['#a9b6c1','#b5c7cf'],a:'구름 속을 떠다니는 커다란 눈 결정들. 아래쪽에서는 녹아 빗방울이 되어 떨어짐',
  x:'구름 위쪽에서 자란 얼음 알갱이는 무거워지면 떨어집니다. 내려가는 길이 따뜻하면 녹아서 비가 되고, 땅까지 추우면 눈으로 닿습니다{rain}. 골목에 내리던 비도 이 높이에서는 눈이었을 수 있습니다.',r:['snow-crystals','hail','first-snow']},
 {k:'everest',h:8.849,t:'가장 높은 산과 가장 센 바람',c:['#c6cdcf','#6092bf'],a:'구름바다 위로 솟은 에베레스트. 꼭대기에서 눈보라가 깃발처럼 옆으로 날림',
  x:'에베레스트 꼭대기는 8,848.86m입니다{peak}. 바로 이 언저리, 9,100m쯤에 제트기류가 붑니다{jet}. 관측 풍선이 센 제트기류에 들면 시속 400km 넘게 떠내려가기도 합니다{sonde}.',r:['jet-stream','everest-1977','glaisher-1862']},
 {k:'anvil',h:12,t:'구름이 천장에 닿는 곳',v:1,d:1,c:['#3d4766','#233b64'],a:'위가 모루처럼 넓게 퍼진 거대한 소나기구름. 기둥 속이 은은하게 빛나고 아래로 작은 구름들이 깔려 있음',
  x:'날씨가 일어나는 대류권은 평균 12km에서 끝납니다{cake}. 여기서부터는 위쪽 공기가 더 따뜻해서 구름이 더 솟지 못하고 옆으로 퍼집니다. 소나기구름의 머리가 모루처럼 납작한 까닭입니다{lay}.',r:['megaflash','catatumbo','thunder','hail']},
 {k:'balloon',h:32,t:'풍선이 닿는 마지막 하늘',d:1,c:['#17305c','#0c1420'],a:'짙푸른 하늘에 뜬 크고 투명한 관측 풍선. 줄 끝에 작은 상자가 매달려 있고 아래로 둥근 지평선이 보임',
  x:'땅에서 지름 1.5m로 띄운 기상관측 풍선은 오를수록 부풀어 6에서 8m가 되고, 35km를 넘기도 합니다{sonde}. 오존이 가장 짙게 섞인 곳도 30에서 35km 사이입니다{oz}. 오존이 햇빛의 자외선을 삼켜 열로 바꾸니, 올라갈수록 오히려 따뜻해집니다{ucar}.',r:['radiosonde','ozone-hole']},
 {k:'sprite',h:70,t:'거꾸로 솟은 붉은 번개',d:1,c:['#1a2431','#101824'],a:'먼 뇌우 위의 밤하늘에 해파리처럼 떠 있는 붉은 빛 무리. 아래로 가는 빛줄기가 늘어짐',
  x:'센 번개가 땅을 치면 뇌우보다 훨씬 위, 50에서 90km 하늘이 붉게 번쩍일 때가 있습니다{ng}. 스프라이트라고 부릅니다. 해파리처럼 늘어진 빛줄기는 20에서 30km에 이릅니다{sprite}.',r:['megaflash','ball-lightning','st-elmos-fire']},
 {k:'nlc',h:82,t:'가장 높은 구름, 가장 추운 하늘',v:1,d:1,c:['#16232f','#0f1623'],a:'어두운 하늘에 물결처럼 퍼진 은빛 푸른 구름과 금빛 별똥별 두 줄기. 지평선에 주황빛 노을 띠가 남아 있음',
  x:'여름밤 극지방에서는 80km쯤에 뜬 얼음 구름이 해가 진 뒤에도 빛납니다{nlc}. 지구에서 가장 높은 구름, 야광운입니다. 대기를 통틀어 가장 추운 곳도 이 언저리이고, 별똥별도 대부분 이쯤에서 타 버립니다{cake}.',r:['noctilucent-clouds','leonids-1833']},
 {k:'aurora',h:150,t:'오로라의 커튼 사이',v:1,d:1,c:['#1a2730','#0e111c'],a:'둥근 지구 위로 선 초록빛 오로라 커튼. 위쪽 끝은 붉게 물들어 있음',
  x:'오로라는 80에서 500km 사이에서 빛납니다{aur}. 흔한 초록빛은 120에서 400km, 드문 붉은빛은 300km 위에서 나옵니다{aur2}. 온도계의 숫자는 수백 도로 치솟지만 공기가 너무 성겨서, 살갗에 닿으면 얼어붙을 듯 차갑게 느껴질 것입니다{ucar}.',r:['aurora','joseon-aurora','maultsby-aurora-1962']},
 {k:'iss',h:400,t:'하루에 해가 열여섯 번 뜨는 곳',d:1,c:['#14243a','#0b111c'],a:'지구 가장자리로 해가 떠오르는 순간, 금빛 태양 전지판을 펼친 우주정거장이 떠 있음',
  x:'국제우주정거장은 370에서 460km 사이를 돕니다{iss}. 90분에 한 바퀴씩, 하루에 해돋이와 해넘이를 열여섯 번 지납니다{iss2}. 아주 옅은 공기가 아직 남아 있어 조금씩 떨어지기 때문에, 이따금 엔진을 켜서 다시 올려 줍니다{iss}.',r:['orbital-typhoon','space-weather','carrington-1859']},
 {k:'earth',h:35786,t:'날씨 지도가 찍히는 꼭대기',d:1,c:['#090d14','#0a0f17'],a:'검은 우주에 떠 있는 둥근 지구. 동아시아와 호주가 보이고 태평양에 태풍이 돌고 있으며 앞에 작은 기상위성이 있음',
  x:'천리안위성 2A호가 있는 곳입니다{osc}. 지구가 도는 빠르기로 함께 돌기 때문에 늘 같은 쪽을 내려다봅니다. 지구 전체를 10분마다, 한반도 둘레를 2분마다 찍습니다{kma}. 여기까지 올라와야 골목에 비를 뿌리던 구름이 한눈에 들어옵니다.',r:['tiros-1','secret-weather-satellite','typhoon-names']}];
// 층과 층 사이에 지나는 높이
const M=[[2.3,'여기서 기온이 0도 아래로 내려감','std'],[5.6,'공기의 절반이 발밑으로 내려감','half'],[50,'다시 영하 2.5도까지 따뜻해짐','std'],[100,'흔히 우주의 시작으로 치는 카르만선','ucar'],[1000,'표준대기 표가 끝나는 높이','std']];
const km=h=>h<1&&h>0?`${Math.round(h*1000)}m`:h===0?'땅':h===8.849?'8,849m':`${h.toLocaleString('ko-KR')}km`;
export const IMGS=['el-cab','el-frost',...F.map(f=>'el-'+f.k)];

// ── 아래층 그림 둘: 높이에 따른 기온, 100층 건물로 세운 하늘
const tempFig=()=>{const X=t=>30+(t+100)*1.5,Y=z=>388-z*3.1,p=TABLE.filter(r=>r[0]<=116).map(r=>[r[0],r[1]]).filter(r=>r[1]<=60);
 const l=p.map(([z,t],i)=>`${i?'L':'M'}${X(t).toFixed(1)} ${Y(z).toFixed(1)}`).join('');
 return`<svg viewBox="0 0 400 420" role="img" aria-label="땅에서 115km까지 기온이 내려갔다가 오르고, 다시 내려갔다가 오르는 그래프"><defs><linearGradient id="eg"><stop offset="0" stop-color="var(--sky)" stop-opacity="0"/><stop offset="1" stop-color="var(--sky)" stop-opacity=".3"/></linearGradient></defs>
${[[0,12,'대류권'],[12,50,'성층권'],[50,85,'중간권'],[85,115,'열권']].map(([a,b,n])=>`<line x1="30" x2="370" y1="${Y(a)}" y2="${Y(a)}" class="g"/><text x="370" y="${(Y(a)+Y(b))/2+5}" text-anchor="end" class="n">${n}</text>`).join('')}
<path d="${l}L30 ${Y(p.at(-1)[0])}L30 388Z" fill="url(#eg)"/><path d="${l}" class="l"/>
<line x1="${X(0)}" x2="${X(0)}" y1="24" y2="388" class="z"/><text x="${X(0)}" y="408" text-anchor="middle">0도</text><text x="${X(-80)}" y="408" text-anchor="middle">−80도</text>
${[[0,15,'땅 15도',8,-8],[12,-56.5,'−56.5도',-9,5],[50,-2.5,'−2.5도',10,5],[88,-86.28,'−86.3도',9,5]].map(([z,t,s,a,b])=>`<circle cx="${X(t)}" cy="${Y(z)}" r="3.5" class="d"/><text x="${X(t)+a}" y="${Y(z)+b}" class="v"${a<0?' text-anchor="end"':''}>${s}</text>`).join('')}</svg>`};
const B=[[400,'옥상','우주정거장'],[150,'38층','오로라'],[82,'21층','야광운'],[35,'9층','관측 풍선'],[8.849,'3층','에베레스트']];
const tower=`<div class="et" role="img" aria-label="400km를 100층 건물로 세우면 날씨는 아래 3개 층에만 있음"><i class="w"></i>${B.map(([h,f,n])=>`<span style="--y:${h/4}%"><b>${f}</b> ${n}</span>`).join('')}</div>`;

export function skyElevator({L,ico,esc,docs}){
 const no=[],cite=h=>h.replace(/([^\s>]*)\{([a-z0-9]+)\}([.」]?)/g,(m,w,k,z)=>{if(!SRC[k])throw Error('elevator: 없는 출처 '+k);let i=no.indexOf(k);if(i<0)i=no.push(k)-1;return`<span class="nb">${w}<sup><a href="#es${i+1}" aria-label="출처 ${i+1}">${i+1}</a></sup>${z}</span>`});
 const more=l=>{const d=(l||[]).map(s=>docs.get(s)).filter(Boolean).slice(0,2);return d.length?`<p class="em">${d.map(x=>`<a href="${L(x.slug)}">${esc(x.title)}</a>`).join('')}</p>`:''};
 const pic=(f,i)=>`<div class="ep"><img src="img/el-${f.k}-1600.webp" srcset="img/el-${f.k}-800.webp 800w, img/el-${f.k}-1600.webp 1600w" sizes="(max-width:820px) 160vw, 100vw" width="1600" height="1200" alt="${esc(f.a)}"${i?' loading="lazy" decoding="async"':' fetchpriority="high"'}>${f.v?`<video muted loop playsinline preload="none" data-src="video/el-${f.k}.mp4" aria-hidden="true"></video>`:''}</div>`;
 const intro=`<h1>하늘 엘리베이터</h1><p>화면을 위로 올려 보세요. 비 내리는 골목에서 출발해 구름과 눈, 오로라를 지나 기상위성이 있는 곳까지 올라갑니다.</p><p class="eg"><button type="button" class="btn" data-ride hidden>${ico('wind')}저절로 올라가기</button></p>`;
 const secs=F.map((f,i)=>{const lo=i?F[i-1].c[1]:f.c[0],hi=f.c[1],mk=M.filter(([h])=>h>f.h&&h<(F[i+1]||{h:1e9}).h);
  return`<section class="fl${f.d?' dk':''}${i?'':' g0'}" style="--lo:${lo};--cb:${f.c[0]};--ct:${hi}"${i?` aria-labelledby="ft-${f.k}"`:''}><div class="sc s-${f.k}" id="f-${f.k}">${pic(f,i)}<i class="pin0" data-h="${f.h}" data-k="${f.k}"></i>
<div class="ex">${i?`<p class="eh">${km(f.h)}</p><h2 id="ft-${f.k}">${f.t}</h2><p>${cite(f.x)}</p>${more(f.r)}`:intro}</div></div>${mk.map(([h,t,s],j)=>`<p class="mk1" data-h="${h}" style="--p:${(j+1)/(mk.length+1)}"><span><b>${km(h)}</b> ${cite(`${t}{${s}}`)}</span></p>`).join('')}</section>`}).join('\n');
 const btns=[...F].reverse().map((f,i)=>`<li style="--y:${(i/(F.length-1)*100).toFixed(2)}%"><a href="#f-${f.k}" data-f="${f.k}"><span>${f.t}</span><b>${km(f.h)}</b></a></li>`).join('');
 const base=`<div class="wrap eb"><section><h2>날씨는 거의 아래 세 층에서 일어납니다</h2><div class="e2">${tower}<div><p>층과 층 사이는 보기 좋게 줄여 놓은 것입니다. 우주정거장까지 400km를 100층 건물로 세우면 한 층이 4km이고, 날씨가 거의 모두 일어나는 ${cite('대류권{lay}')}은 평균 12km, 곧 3층에서 ${cite('끝납니다{cake}.')} 에베레스트 꼭대기도 3층을 넘지 못합니다.</p><p>기상위성은 같은 건물로 8,947층에 있습니다.</p></div></div></section>
<section><h2>오를수록 추워지기만 하지는 않습니다</h2><div class="e2">${tempFig()}<div><p>산에 오르면 추워지지만 그 규칙은 11km에서 멈춥니다. 오존이 있는 성층권에서는 다시 따뜻해져 50km에서는 영하 2.5도까지 오르고, 그 위로 다시 내려가 90km 언저리에서 가장 춥습니다. 그다음부터는 태양의 센 빛을 바로 받아 숫자가 가파르게 오릅니다.</p><p>엘리베이터 유리에 낀 성에도 이 기온을 따라 얼고 녹습니다.</p></div></div></section>
<section class="es"><h2>이 값은 어디서 왔나</h2><p>아래쪽에 보이는 높이, 기온, 기압은 중위도의 1년 평균에 가깝게 정해 둔 ${cite('「표준대기」{std}')}의 값입니다. 오늘 이 순간의 관측값이 아니고, 실제 하늘은 계절과 위도에 따라 많이 다릅니다. 50km 언저리의 기온은 자료에 따라 영하 15도로 적기도 ${cite('합니다{lay}.')} 「발밑의 공기」는 땅의 기압과 그 높이의 기압을 견주어 셈했습니다. 1,000km 위는 표준대기가 다루지 않아 기온을 비워 두었습니다. 기상위성의 높이는 세계기상기구 목록의 35,786km를 따랐습니다. 그림은 모두 상상도입니다.</p>
<ol>${no.map((k,i)=>`<li id="es${i+1}"><a href="${SRC[k][1]}">${esc(SRC[k][0])}</a></li>`).join('')}</ol><p class="fine">2026년 12월 29일에 모두 열어 읽었습니다.</p></section></div>`;
 const x=Object.keys(SRC).filter(k=>!no.includes(k));if(x.length)throw Error('elevator: 부르지 않은 출처 '+x.join(' '));
 return{here:'elevator',url:'sky-elevator',title:'하늘 엘리베이터 | 날씨위키',og:'el-anvil-og.jpg',cls:'elv',js:'<script src="elevator.js" defer></script>',desc:'비 내리는 골목에서 구름, 에베레스트, 오존층, 오로라, 우주정거장을 지나 기상위성까지. 화면을 올리면 높이마다 날씨와 기온, 기압이 바뀝니다.',
 body:`<link rel="stylesheet" href="elevator.css"><noscript><p class="wrap"><a href="#f-rain">땅에서 시작하기</a></p></noscript>
<div class="ev" data-air='${JSON.stringify(TABLE)}'><div class="efs">${secs}</div>
<div class="er" aria-hidden="true"><div class="ers"><canvas></canvas><div class="cab"><i class="cb"></i><i class="lt"></i><img src="img/el-cab.webp" width="396" height="740" alt=""><img class="fr" src="img/el-frost.webp" width="396" height="740" alt=""></div></div></div>
<div class="eu"><div class="eus"><nav class="ef" id="ef" aria-label="층 고르기"><i class="rl"></i><ol>${btns}</ol><i class="rb"><img src="img/el-cab.webp" width="396" height="740" alt=""></i></nav>
<div class="ed"><p class="e-h"><small>높이</small><b data-o="h">0m</b></p><p><small>기온</small><b data-o="t">15.0도</b></p><p class="e-p"><small>기압</small><b data-o="p">1,013hPa</b></p><p><small>발밑의 공기</small><b data-o="a">0%</b></p>
<div class="eb2"><button type="button" class="ef0" data-floors aria-expanded="false" aria-controls="ef">층</button><button type="button" data-go="1" aria-label="위층으로"><svg viewBox="0 0 24 24" class="i" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button><button type="button" data-go="-1" aria-label="아래층으로"><svg viewBox="0 0 24 24" class="i" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></div></div></div></div></div>
<script>(function(){try{history.scrollRestoration='manual'}catch(e){}var e=document.querySelector('.ev');function g(){scrollTo({top:e.offsetTop+e.offsetHeight-innerHeight,behavior:'instant'})}if(!location.hash){g();addEventListener('load',function(){if(!window.elMoved)g()})}})()</script>
${base}`}}
