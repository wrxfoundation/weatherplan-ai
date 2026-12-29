// 라이브 날씨: 평균 속도로 셈한 추정(위)과 지금 받아 오는 값(아래). 움직임은 live.js, 모양은 live.css
// 속도는 모두 아래 RATE 와 SRC 에서만 나온다. 값을 고치면 셈법 표와 화면이 함께 바뀐다
const D=365,GT=1e9;
// 이름: [한 해 몫, 화면 단위로 나누는 수, 단위, 소수 자리, 출처 번호들]
export const RATE={
 bolt:[44*86400*D,1,'번',0,[1]],storm:[16e6,1,'개',0,[2]],
 rain:[520e3*GT,1e8,'억 톤',2,[3]],seaup:[449.5e3*GT,1e8,'억 톤',2,[3]],landup:[70.6e3*GT,1e8,'억 톤',2,[3]],searain:[403.5e3*GT,1e8,'억 톤',2,[3]],landrain:[116.5e3*GT,1e8,'억 톤',2,[3]],
 glac:[273*GT,1,'톤',0,[4]],green:[264*GT,1,'톤',0,[5]],antar:[135*GT,1,'톤',0,[5]],
 sahara:[182e6,1,'톤',0,[6]],amazon:[27.7e6,1,'톤',0,[6]],space:[5200e3,1,'kg',0,[7]],
 sun:[2778e9,1e4,'만 kWh',0,[8]],wind:[2715e9,1e4,'만 kWh',0,[9]],co2:[38.2*GT,1,'톤',0,[10]],
 light:[173e12*24*D,1e12,'조 kWh',2,[11]]};// 173,000TW = 1,730억 MW 를 하루 24시간씩 한 해
export const SRC=[
 ['미국 항공우주국: 번개 관측 위성 OTD 로 본 세계 번개 분포','https://ntrs.nasa.gov/citations/20020051098'],
 ['미국 국립악천후연구소: 뇌우 기초','https://www.nssl.noaa.gov/education/svrwx101/thunderstorms/'],
 ['미국 항공우주국: 위성으로 맞춘 지구의 물 순환','https://science.nasa.gov/science-research/earth-science/water-energy-cycle/satellites-track-earths-water-movements-to-help-complete-climate-picture'],
 ['미국 지질조사국: 2000~2023년 세계 빙하의 질량 변화','https://www.usgs.gov/publications/community-estimate-global-glacier-mass-changes-2000-2023'],
 ['미국 항공우주국: 빙상','https://science.nasa.gov/earth/explore/earth-indicators/ice-sheets'],
 ['미국 항공우주국: 아마존을 먹이는 사하라의 먼지','https://www.nasa.gov/missions/calipso/nasa-satellite-reveals-how-much-saharan-dust-feeds-amazons-plants'],
 ['프랑스 국립과학연구원: 해마다 떨어지는 우주 먼지','https://www.cnrs.fr/en/press/more-5000-tons-extraterrestrial-dust-fall-earth-each-year'],
 ['엠버: 세계 전력 보고서 2026, 2025년 돌아보기','https://ember-energy.org/latest-insights/global-electricity-review-2026/2025-in-review/'],
 ['엠버: 세계 전력 보고서 2026, 전력 수요와 공급','https://ember-energy.org/latest-insights/global-electricity-review-2026/electricity-demand-and-supply-trends/'],
 ['세계 탄소 프로젝트: 2026년 세계 탄소 수지','https://www.eurekalert.org/news-releases/1150611'],
 ['매사추세츠공대: 세계가 쓰는 에너지와 햇빛','https://news.mit.edu/2011/energy-scale-part3-1026']];
const LIVE=[
 ['미국 해양대기청 우주기상예보센터: 실시간 태양풍','https://www.swpc.noaa.gov/products/real-time-solar-wind'],
 ['미국 해양대기청 우주기상예보센터: 행성 K지수','https://www.swpc.noaa.gov/products/planetary-k-index'],
 ['미국 국립기상청: 공개 자료 창구','https://www.weather.gov/documentation/services-web-api'],
 ['미국 해양대기청 지구감시연구소: 세계 이산화탄소 흐름','https://gml.noaa.gov/ccgg/trends/global.html'],
 ['미국 해양대기청 우주기상예보센터: 위성이 잰 태양의 엑스선','https://www.swpc.noaa.gov/products/goes-x-ray-flux'],
 ['미국 해양대기청 우주기상예보센터: 흑점과 태양 주기','https://www.swpc.noaa.gov/phenomena/sunspotssolar-cycle'],
 ['미국 항공우주국: 태양 폭발의 등급','https://science.nasa.gov/sun/solar-storms-and-flares/'],
 ['미국 항공우주국 SDO 위성과 AIA · EVE · HMI 연구팀: 태양 사진','https://sdo.gsfc.nasa.gov/data/'],
 ['워싱턴산 관측소: 1934년의 바람','https://www.mountwashington.org/about-us/history/world-record-wind.aspx']];
const nf=(v,d=0)=>v.toLocaleString('ko-KR',{minimumFractionDigits:d,maximumFractionDigits:d});
// 비유: [무엇에 견주었나, 셈, 출처 이름, 출처 주소]. 화면의 비유 문장(Y)과 셈법 표가 함께 쓴다
const SOY=2.9e9,CUP=3,CAR=4.6,ONE=10748,AU=149.6e6,SB=325;// 소양호 물(톤), 한 사람이 하루 마시는 물(L), 승용차 한 대가 한 해 내뿜는 양(톤), 한 사람이 한 해 쓰는 전기(kWh), 해까지와 서울에서 부산까지의 거리(km)
const sec=k=>RATE[k][0]/D/86400,man=v=>nf(Math.round(v/1e4))+'만';
const Y={bolt:'가만히 앉아 있을 때 심장이 한 번 뛰는 사이, 지구 어딘가에서 번개가 서른 번쯤 칩니다.',storm:'숨을 한 번 쉬는 사이에 두 개쯤 생깁니다.',
 rain:`${nf(SOY/sec('rain')/60)}분이면 소양호 하나가 가득 찹니다.<span data-lvsoy="${sec('rain')/SOY}" hidden></span>`,
 glac:'한 해 몫이면 온 세계 사람이 30년 동안 마실 물입니다.',green:`1초마다 ${man(sec('green')*1000/CUP)} 명이 하루 마실 물이 됩니다.`,antar:`1초마다 ${man(sec('antar')*1000/CUP)} 명이 하루 마실 물이 됩니다.`,
 sahara:'한 해 몫을 실으려면 대형 트럭 68만 9,290대가 필요합니다. 날마다 1,900대쯤이 떠나는 셈입니다.',space:'가로세로 1km 땅에 한 해 10g쯤 내려앉습니다. 500원 동전 하나보다 조금 무겁습니다.',
 sun:`1초마다 우리나라 사람 ${nf(sec('sun')/ONE)}명이 한 해 쓸 전기가 나옵니다.`,wind:`이쪽도 1초에 ${nf(sec('wind')/ONE)}명의 한 해 몫입니다.`,co2:`1초마다 승용차 ${nf(sec('co2')/CAR)}대가 한 해 내내 내뿜는 만큼 나옵니다.`};
const YS=[['심장이 한 번 뛰는 사이','쉴 때의 맥박 1분 60~100번에서 한 번은 0.6~1초, 번개는 26~44번','미국 심장협회: 쉴 때의 맥박','https://www.heart.org/en/health-topics/high-blood-pressure/the-facts-about-high-blood-pressure/all-about-heart-rate-pulse'],
 ['숨을 한 번 쉬는 사이','어른이 쉴 때 1분에 12~18번이라 한 번은 3.3~5초, 뇌우는 1.7~2.5개','클리블랜드 클리닉: 활력 징후','https://my.clevelandclinic.org/health/articles/10881-vital-signs'],
 ['소양호','총저수량 29억 톤을 1초에 1,649만 톤으로 나누면 176초','한국민족문화대백과사전: 소양강댐','https://encykorea.aks.ac.kr/Article/E0030190'],
 ['마실 물','한 사람이 하루 3L를 마신다고 침','유럽우주국: 빨라지는 빙하의 녹음','https://www.esa.int/Applications/Observing_the_Earth/FutureEO/CryoSat/Glacier_melt_intensifying_freshwater_loss_and_accelerating_sea-level_rise'],
 ['대형 트럭','기관이 직접 견준 값. 하루 몫은 365로 나눔',SRC[5][0],SRC[5][1]],
 ['500원 동전','한 해 5,200톤을 지구 겉넓이 5억 1,006만㎢로 나누면 1㎢에 10.2g, 동전은 7.7g','한국은행: 지금 쓰는 주화','https://www.bok.or.kr/portal/main/contents.do?menuNo=200367'],
 ['한 사람이 쓰는 전기','2025년 우리나라 1인당 1만 748kWh. 공장과 가게에서 쓴 것까지 사람 수로 나눈 값','뉴시스: 한국전력 통계로 본 1인당 전기 사용량','https://www.newsis.com/view/NISX20260708_0003700240'],
 ['승용차','한 대가 한 해 4.6톤. 미국의 보통 휘발유차 기준','미국 환경보호청: 승용차의 온실가스','https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle']];
// 사람의 목숨을 적은 칸: 공식 추정만 쓰고, 초마다 올리지 않으며, 비유와 그림을 붙이지 않는다
const LOST=[
 [4.5e6/D,'1만 2,300','바깥 공기의 미세먼지','한 해 450만 명, 2023년의 추정','초미세먼지는 심장과 핏줄, 폐를 상하게 합니다. 이렇게 일찍 숨진 사람의 68%는 심장병과 뇌졸중이었습니다. 2023년에 세계 인구의 99%가 세계보건기구의 기준에 못 미치는 공기를 마셨습니다.',['great-smog-1952'],'세계보건기구: 바깥 공기 오염','https://www.who.int/news-room/fact-sheets/detail/ambient-(outdoor)-air-quality-and-health'],
 [2.9e6/D,'7,900','집 안에 찬 연기','한 해 290만 명, 2021년의 추정','나무나 숯, 석탄을 때서 밥을 짓는 집에서 생깁니다. 아직 21억 명이 이렇게 밥을 짓습니다. 숨진 사람 가운데 30만 9,000명이 넘는 수가 다섯 살이 안 된 아이였습니다.',[],'세계보건기구: 집 안 공기 오염','https://www.who.int/news-room/fact-sheets/detail/household-air-pollution-and-health'],
 [489e3/D,'1,300','더위','한 해 48만 9,000명, 2000년에서 2019년까지의 추정','45%가 아시아에서, 36%가 유럽에서 숨졌습니다.',['summer-1994'],'세계보건기구: 더위와 건강','https://www.who.int/news-room/fact-sheets/detail/climate-change-heat-and-health'],
 [115,'115','폭풍과 홍수, 가뭄 같은 재해','1970년에서 2019년까지 기록된 재해의 평균','1970년대와 80년대에는 하루 170명이었습니다. 2010년대에는 40명으로 줄었습니다. 재해는 늘었지만, 미리 알리는 경보와 대비가 사람을 살렸습니다.',['bhola-1970'],'세계기상기구: 50년의 날씨 재해','https://wmo.int/media/press-release/weather-related-disasters-increase-over-past-50-years-causing-more-damage-fewer-deaths']];
const day=k=>{const[y,q,u,d]=RATE[k];return nf(y/D/q,d)+u};
// 숫자 하나: 자바스크립트가 없으면 하루 평균이 그대로 읽힌다. 화면 낭독기에는 늘 하루 평균을 읽어 준다
const num=(k,c='')=>{const[y,q,u,d]=RATE[k];return`<p class="lv-v ${c}"><span class="vh">하루 평균 ${day(k)}</span><b aria-hidden="true" data-lv="${y/D/86400/q}" data-d="${d}">${nf(y/D/q,d)}</b><small aria-hidden="true">${u}</small></p>`};
const per='<span data-lvp>하루 평균</span>',ref=k=>`<a class="lv-r" href="#how" aria-label="셈법과 출처">${RATE[k][4].join(' ')}</a>`;
// ── 그림
// 바탕 없이 떠 있는 되풀이 영상: src/live-loop/<이름>.mp4(위 절반은 색, 아래 절반은 비치는 정도)와 멈춘 그림 <이름>.webp. 얹는 일은 live.js
const ALT={bolt:'먹구름 아래로 번개가 친다',rain:'구름 왼쪽에서는 비가, 오른쪽에서는 눈이 내린다',glac:'빙하 덩어리 아래로 녹은 물이 떨어진다',wind:'해에서 나온 빛줄기가 지구를 비켜 흐른다',
 storm:'높이가 다른 뭉게구름 여럿이 한데 솟아 있다',green:'하얀 얼음판 위로 푸른 물길이 굽이쳐 끝에서 떨어진다',antar:'윗면이 평평한 빙산에서 눈가루가 바람에 날린다',
 sahara:'모래언덕 마루에서 먼지가 바람에 길게 날린다',space:'잔 알갱이가 엉겨 붙은 우주 먼지 하나가 떠 있다',sun:'태양광 판 위로 햇빛이 훑고 지나간다',mill:'풍력 발전기 세 대가 돌아간다',
 co2:'굴뚝 두 개에서 잿빛 연기가 피어오른다',kp:'초록빛과 보랏빛 오로라가 커튼처럼 일렁인다',alert:'접시를 겹친 듯한 짙은 먹구름이 돌며 비를 쏟는다',
 ray:'왼쪽 위에서 온 노란 빛줄기가 지구에 닿는다',balloon:'상자를 줄에 매단 하얀 기상 풍선이 흔들린다',peak:'눈과 얼음에 덮인 바위 봉우리에서 눈가루가 바람에 날린다'};
const pic=k=>`<div class="lv-m" data-lvloop="live-loop/${k}.mp4"><img src="live-loop/${k}.webp" alt="${ALT[k]}" width="640" height="424" loading="lazy" decoding="async"></div>`;
const STOP='<button type="button" class="lv-re" data-lvstop hidden>그림 멈추기</button>';
const DEP=520e3/(4*Math.PI*6371**2)*1e6/D;// 지구 겉면에 고르게 폈을 때의 하루 깊이(mm)
// 녹은 물을 담을 정육면체 상자의 한 변. 1톤을 물 1세제곱미터로 쳤다
const side=k=>`녹은 물을 상자 하나에 담으면 <span data-lvside="${RATE[k][0]/D/86400}">한 변 ${nf((RATE[k][0]/D)**(1/3))}m</span>`;
// 태양풍 눈금: 200에서 800km/s
const gauge=`<div class="lv-mt" aria-hidden="true"><i><em data-lvneedle></em></i><p><span>200</span><span>500</span><span>800</span></p></div>`;
const say=k=>`<p class="lv-y">${Y[k]}</p>`;
const wait='<b data-out>받는 중</b>';
const windV=`<p class="lv-v" data-lvget="wind" aria-live="off">${wait}<small>km/s</small></p>`;
const EST='<span class="lv-t">추정</span>',GOT='<span class="lv-t on">받아 온 값</span>';
const NOJS='<noscript><style>[data-lvget] small,[data-lvneedle]{display:none}.lv-v b[data-out]{font-size:0!important}.lv-v b[data-out]::after{content:"자바스크립트를 켜면 받아 옵니다";font-size:15px;color:var(--ink-3)}</style></noscript>';
// ── 첫 화면 조각: 열일곱 가지를 옆으로 넘겨 본다. 차례는 들어올 때마다 live.js 가 섞는다(받아 온 값이 네 칸마다 하나쯤 나오게)
// 숨진 사람의 추정(LOST)은 여기에 넣지 않는다
export function liveHome({L,ico}){
 const got=(k,u)=>`<p class="lv-v" data-lvget="${k}" aria-live="off">${wait}<small>${u}</small></p>`,at=(k,t)=>`<span data-lvat="${k}">${t}</span>`,pw=k=>`1초에 ${nf(sec(k)/ONE)}명의 한 해 몫`,cup=k=>`1초마다 ${man(sec(k)*1000/CUP)} 명의 하루 마실 물`;
 // [그림, 아이콘, 제목, 숫자, 한 줄, 받아 온 값인가(1) 시각까지 남은 시간인가(0)]
 const C=[['bolt','bolt','오늘 친 번개',num('bolt'),'맥박 한 번에 서른 번쯤'],['rain','rain','오늘 내린 비와 눈',num('rain'),`${nf(SOY/sec('rain')/60)}분에 소양호 하나`],['glac','glac','오늘 녹아 없어진 빙하',num('glac'),'나흘에 소양호 하나'],
  ['wind','swind','지금 부는 태양풍',windV,`<span data-lvtrip></span>${at('wind','미국 해양대기청')}`,1],['storm','storm','오늘 새로 생긴 뇌우',num('storm'),'숨 한 번에 두 개쯤'],['sahara','dune','오늘 사하라를 떠난 먼지',num('sahara'),'하루에 대형 트럭 1,900대쯤'],
  ['green','cap','오늘 줄어든 그린란드 얼음',num('green'),cup('green')],['sun','panel','오늘 햇빛으로 만든 전기',num('sun'),pw('sun')],['kp','aur','지금 지구 자기장의 흔들림',got('kp','Kp'),`5부터 지자기 폭풍 · ${at('kp','미국 해양대기청')}`,1],
  ['space','meteor','오늘 땅에 닿은 우주 먼지',num('space'),'1㎢에 한 해 10g쯤'],['mill','mill','오늘 바람으로 만든 전기',num('wind'),pw('wind')],['antar','berg','오늘 줄어든 남극 얼음',num('antar'),cup('antar')],
  ['alert','warn','지금 미국의 특보와 안내',got('alert','건'),at('alert','미국 국립기상청'),1],['co2','stack','오늘 화석연료가 낸 이산화탄소',num('co2'),`1초에 승용차 ${nf(sec('co2')/CAR)}대의 한 해 몫`],
  ['ray','ray','오늘 지구에 닿은 햇빛',num('light'),'1초에 480억 kWh'],['balloon','balloon','온 세계가 함께 띄우는 풍선','<p class="lv-v"><span class="vh">하루 두 번</span><b aria-hidden="true" data-lvnext="m">하루 두 번</b></p>','다음 관측 시각까지',0],['peak','peak','지금 워싱턴산 꼭대기의 바람',got('peak','km/h'),at('peak','미국 국립기상청'),1]];
 return`<section class="blk lvh" id="live"><div class="wrap"><div class="head"><h2 class="hi">${ico('clock')}지금 이 순간의 날씨</h2><p>열일곱 가지를 옆으로 넘겨 보세요. <a href="${L('live')}">라이브 날씨 모두 보기</a> ${STOP}<span class="lv-nv" hidden><button type="button" value="-1" aria-label="앞의 주제">${ico('next')}</button><button type="button" value="1" aria-label="다음 주제">${ico('next')}</button></span></p></div>
<ul class="lv-g4" tabindex="0" aria-label="지금 이 순간의 날씨 열일곱 가지">
${C.map(([k,i,t,v,s,g])=>`<li class="lv-c"${g?' data-got':''}>${pic(k)}<h3>${ico(i)}${t}</h3>${v}<p class="lv-s">${g?GOT:g===0?'':EST} ${s}</p></li>`).join('\n')}
</ul>${NOJS}</div></section>`}
// ── 물의 흐름: 왼쪽은 오른 물, 오른쪽은 내린 물. 굵기는 한 해 몫
function water(ico){const H=300,k=(H-24)/520.1,sea=449.5*k,land=70.6*k,sr=403.5*k,lr=116.5*k,x=(449.5-403.5)*k,y2=sr+24,ly=sea+24;
 // 면은 CSS 배경(색면과 끝선)으로 깔고 띠 모양(점의 S 곡선과 같은 식)으로 오려 낸다. SVG 로 그리면 늘어나면서 끝선 굵기가 달라진다
 const cv=t=>[400*(1.5*t*(1-t)+t*t*t),t*t*(3-2*t)],T=Array.from({length:25},(_,i)=>i/24),pt=(t,a,b)=>{const[x,k]=cv(t);return`${(x/4).toFixed(2)}% ${((a+(b-a)*k)/H*100).toFixed(2)}%`};
 const rib=(a,b,h,c)=>`<i class="${c}" style="clip-path:polygon(${[...T.map(t=>pt(t,a,b)),...[...T].reverse().map(t=>pt(t,a+h,b+h))].join()})"></i>`,mid=(a,b,h,c)=>`<path class="d ${c}" d="M0 ${(a+h/2).toFixed(1)}C200 ${(a+h/2).toFixed(1)} 200 ${(b+h/2).toFixed(1)} 400 ${(b+h/2).toFixed(1)}"/>`;
 const lab=(top,h,i,t,k2)=>`<div style="top:${((top+h/2)/H*100).toFixed(1)}%"><h4>${ico(i)}${t}</h4>${num(k2)}</div>`;
 return`<figure class="lv-w"><div class="lv-wl">${lab(0,sea,'up','바다에서 오른 물','seaup')}${lab(ly,land,'upl','땅에서 오른 물','landup')}</div><div class="lv-wf">${rib(0,0,sr,'s')}${rib(sr,y2,x,'x')}${rib(ly,y2+x,land,'l')}<svg viewBox="0 0 400 ${H}" preserveAspectRatio="none" role="img" aria-label="바다에서 오른 물은 대부분 바다에 다시 내리고, 일부가 땅으로 건너간다. 땅에서 오른 물은 땅에 내린다">${mid(0,0,sr*.5,'s')}${mid(sr*.5,sr*.5,sr*.5,'s')}${mid(sr,y2,x,'x')}${mid(ly,y2+x,land,'l')}</svg></div><div class="lv-wl r">${lab(0,sr,'dns','바다에 내린 비와 눈','searain')}${lab(y2,lr,'dnl','땅에 내린 비와 눈','landrain')}</div></figure>`}
const link=(L,docs,esc,l)=>{const a=l.filter(s=>docs.has(s));return a.length?`<p class="lv-l">${a.map(s=>`<a class="wl" href="${L(s)}">${esc(docs.get(s).title)}</a>`).join('')}</p>`:''};
// ── 뒤에 더한 것: 세는 숫자 둘(햇빛 · 기상 풍선)과 받아 온 값 셋(태양의 엑스선 · 흑점 · 산꼭대기 바람)
const BAL=[['미국 국립기상청 내슈빌: 고층 관측','https://www.weather.gov/ohx/upperair'],['미국 국립기상청: 라디오존데','https://www.weather.gov/upperair/factsheet']];
const moreSum=({ico},go)=>`<div class="lv-g2"><div class="lv-blk">${pic('ray')}<h3>${ico('ray')}지구에 닿은 햇빛</h3>${num('light')}<p class="lv-s">${per} · 1초에 480억 kWh ${ref('light')}</p><p class="lv-y">온 세계가 2025년 한 해 동안 햇빛으로 만든 전기는, 지구에 햇빛이 ${nf(RATE.sun[0]/sec('light'))}초 동안 닿은 만큼입니다.</p><p class="lv-x">온 세계가 쓰는 에너지의 1만 배가 넘는 햇빛이 쉬지 않고 옵니다. 구름에 되비쳐 나가는 몫까지 더한 값입니다.</p>${go(['greenhouse-effect'])}</div>
<div class="lv-blk">${pic('balloon')}<h3>${ico('balloon')}온 세계가 함께 띄우는 기상 풍선</h3><p class="lv-v"><span class="vh">하루 두 번</span><b aria-hidden="true" data-lvnext>하루 두 번</b></p><p class="lv-s">다음 관측 시각까지 <a class="lv-r" href="#how" aria-label="셈법과 출처">12</a></p><div class="lv-dy" aria-hidden="true"><i data-lvday><u style="left:37.5%"></u><u style="left:87.5%"></u><em></em></i><p><span>0시</span><span>낮 12시</span><span>24시</span></p></div><p class="lv-y">세계 900곳 가까이에서 같은 시각에 풍선을 띄웁니다. 우리 시각으로 아침 9시와 밤 9시입니다.</p><p class="lv-x">풍선은 관측 시각보다 길게는 한 시간 먼저 떠오릅니다. 모두 때를 맞추는 까닭은 하늘 전체를 한순간의 사진처럼 담기 위해서입니다.</p>${go(['radiosonde'])}</div></div>`;
// 해 사진은 live.js 가 SDO 위성의 최신 사진으로 채운다. 못 받으면 사진 자리를 접는다
const sun=(f,alt,cap)=>`<figure class="lv-sn" hidden><img data-lvsun="${f}" alt="${alt}" width="512" height="512" decoding="async" referrerpolicy="no-referrer"><figcaption class="lv-s">${cap}</figcaption></figure>`;
const moreGot=({ico},go)=>`<div class="lv-g2 lv-su"><div class="lv-blk" data-lvget="spot">${sun('HMIIF','위성이 찍은 해. 주황빛 둥근 면에 검은 점이 보이면 그것이 흑점이다','나사 위성이 가장 최근에 찍은 해')}<div><h3>${ico('spot')}태양의 흑점 수</h3><p class="lv-v">${wait}</p><p class="lv-s" data-lvat="spot">미국 해양대기청</p><svg viewBox="0 0 480 120" preserveAspectRatio="none" aria-hidden="true"></svg><p class="lv-y">검어 보여도 3,900도쯤으로 뜨겁습니다. 둘레가 5,500도쯤이라 어두워 보일 뿐입니다.</p><p class="lv-x">점의 무리 하나를 10으로, 그 안의 점 하나를 1로 쳐서 더한 수입니다. 그래서 0 다음은 11입니다. 11년쯤을 두고 늘었다 줄기를 되풀이합니다.</p></div></div>
<div class="lv-blk" data-lvget="flare">${sun('0131','위성이 찍은 해. 청록빛 둥근 면에서 폭발이 잦은 자리가 밝게 빛난다','폭발한 자리가 밝게 보이는 파장으로 찍은 해')}<div><h3>${ico('flare')}태양이 내뿜는 엑스선</h3><p class="lv-v">${wait}<small>급</small></p><p class="lv-s" data-lvat="flare">미국 해양대기청</p><div class="lv-mt lv-fx" aria-hidden="true"><i><em></em></i><p><span>A</span><span>B</span><span>C</span><span>M</span><span>X</span></p></div><p class="lv-y" data-lvx></p><p class="lv-x">태양에서 폭발이 일어나면 이 값이 치솟습니다. A, B, C, M, X의 차례로 한 글자마다 열 배씩 세집니다.</p>${go(['solar-storm-1972'])}</div></div></div>
<div class="lv-blk lv-pk" data-lvget="peak"><div class="lv-wh"><div><h3>${ico('peak')}워싱턴산 꼭대기의 바람</h3><p class="lv-v">${wait}<small>km/h</small></p><p class="lv-s" data-lvat="peak">미국 국립기상청</p><div class="lv-mt" aria-hidden="true"><i><u></u><em></em></i><p><span>0</span><span>1934년의 372</span></p></div><p class="lv-y" data-lvx></p><p class="lv-x">미국 북동부의 산입니다. 1934년 4월 12일 이 꼭대기에서 시속 372km의 바람을 쟀습니다. 줄의 오른쪽 끝이 그 값입니다.</p>${go(['mount-washington-1934','mount-washington-cat'])}</div>${pic('peak')}</div></div>`;
const moreRow=(row,esc,ico)=>`${row('햇빛','17만 3,000테라와트가 쉬지 않고 닿음','1초에 480억 kWh. 햇빛으로 만든 전기 2,778TWh를 이것으로 나누면 58초','light','ray')}
<tr><th scope="row">${ico('balloon')}기상 풍선</th><td>900곳 가까이에서 하루 두 번, 세계 표준시 0시와 12시</td><td>곳의 수는 자료에 따라 800곳 남짓으로도 적힘. 풍선 수를 센 값이 아니라 시각까지 남은 시간</td><td>12 ${BAL.map(([t,u])=>`<a href="${u}">${esc(t)}</a>`).join('<br>')}</td></tr>`;
export function livePage({L,ico,esc,docs}){
 const go=l=>link(L,docs,esc,l);
 const row=(t,v,how,k,i=k)=>`<tr><th scope="row">${ico(i)}${t}</th><td>${v}</td><td>${how}</td><td>${RATE[k][4].map(n=>`<a href="${SRC[n-1][1]}">${esc(SRC[n-1][0])}</a>`).join('<br>')}</td></tr>`;
 const PL=[['PABR','알래스카 우트키아비크','북극해 바닷가','cold'],['DEVC1','미국 데스밸리','사막','cact'],['PHNL','하와이 호놀룰루','태평양 섬','isle'],['PGUM','괌','열대 섬','palm']];
 return{here:'live',url:'live',title:'라이브 날씨 | 날씨위키',og:'world-og.jpg',js:'<script src="live.js"></script>',desc:'오늘 지구에 친 번개, 내린 비, 녹은 얼음을 평균 속도로 세어 보여 주고, 태양풍과 기온은 지금 값을 받아 옵니다. 미세먼지와 더위로 숨지는 사람의 공식 추정도 함께 적었습니다.',
 body:`<link rel="stylesheet" href="live.css"><div class="wrap lvp">
<header class="lv-h"><h1>라이브 날씨</h1><p>지구의 하늘이 지금 얼마나 바쁜지 세어 봅니다. 위쪽 숫자는 여러 해의 평균 속도로 셈한 추정이고, 아래쪽은 관측 기관에서 지금 받아 온 값입니다.</p>
<div class="lv-sw" role="group" aria-label="어디서부터 셀까요" hidden><button type="button" value="day" aria-pressed="true">오늘 0시부터</button><button type="button" value="year" aria-pressed="false">올해 1월 1일부터</button><button type="button" value="open" aria-pressed="false">이 쪽을 연 뒤로</button></div></header>
<section class="lv-sec" aria-labelledby="lv-a"><div class="lv-sh"><h2 id="lv-a" class="hi">${ico('bars')}세고 있는 숫자</h2><p>${EST} 실제로 하나씩 센 값이 아닙니다. 평균 속도에 흐른 시간을 곱했습니다. ${STOP}</p></div>
<div class="lv-lead"><div><h3>${ico('bolt')}지구에 친 번개</h3>${num('bolt','big')}<p class="lv-s">${per} · 1초에 44번쯤, 구름 속 번개까지 ${ref('bolt')}</p>${say('bolt')}${go(['catatumbo','thunder'])}</div>${pic('bolt')}</div>
<div class="lv-lead two">${pic('storm')}<div><h3>${ico('storm')}새로 생긴 뇌우</h3>${num('storm')}<p class="lv-s">${per} · 2초에 하나꼴 ${ref('storm')}</p>${say('storm')}<p class="lv-x">어느 순간에나 지구에는 뇌우 2,000개쯤이 떠 있습니다.</p></div></div>
<div class="lv-blk"><div class="lv-wh"><div><h3>${ico('drop')}하늘을 오르내린 물</h3><p class="lv-s">${per} · 1초에 1,649만 톤이 내립니다 ${ref('rain')}</p>${say('rain')}<p class="lv-x">바다에서 오른 물 열에 하나는 바람을 타고 땅으로 건너와 비가 되고, 강을 따라 바다로 돌아갑니다. 하루에 내리는 비와 눈을 지구에 고르게 펴면 깊이가 ${nf(DEP,1)}mm입니다.</p></div>${pic('rain')}</div>${water(ico)}${go(['mawsynram','monsoon','monsoon-malabar'])}</div>
<div class="lv-blk"><h3>${ico('cold')}녹아 없어진 얼음</h3><p class="lv-s">${per}</p><div class="lv-g3">${[['glac','glac','산의 빙하'],['green','cap','그린란드 빙상'],['antar','berg','남극 빙상']].map(([k,i,t])=>`<div class="lv-c">${pic(k)}<h4>${ico(i)}${t}</h4>${num(k)}<p class="lv-s">${side(k)} ${ref(k)}</p>${say(k)}</div>`).join('')}</div><p class="lv-x">산의 빙하와 두 빙상은 잰 방법과 기간이 서로 달라서 더하지 않고 따로 적었습니다.</p></div>
<div class="lv-g2"><div class="lv-blk">${pic('sahara')}<h3>${ico('dune')}사하라를 떠난 먼지</h3>${num('sahara')}<p class="lv-s">${per} · 1초에 5.8톤 ${ref('sahara')}</p>${say('sahara')}
<ol class="lv-du"><li>${ico('dune')}<b>1억 8,200만 톤</b>한 해에 사하라를 떠남</li><li>${ico('sea')}<b>1억 3,200만 톤</b>남아메리카 앞바다에 닿음</li><li>${ico('tree')}<b>2,770만 톤</b>아마존 숲에 내려앉음</li></ol>${go(['bodele-dust','darwin-dust-1832','hwangsa'])}</div>
<div class="lv-blk">${pic('space')}<h3>${ico('meteor')}땅에 닿은 우주 먼지</h3>${num('space')}<p class="lv-s">${per} · 한 해 5,200톤 ${ref('space')}</p>${say('space')}<p class="lv-x">혜성과 소행성에서 온 부스러기입니다. 남극의 눈에서 골라낸 알갱이로 지구 전체의 양을 어림했습니다.</p></div></div>
<div class="lv-blk"><h3>${ico('plug')}날씨가 만든 전기</h3><p class="lv-s">${per} · 2025년의 속도 ${ref('sun')} ${ref('wind')}</p><div class="lv-el">${[['sun','sun','panel','햇빛'],['mill','wind','mill','바람']].map(([p,k,i,t])=>`<div>${pic(p)}<div><h4>${ico(i)}${t}</h4>${num(k)}${say(k)}</div></div>`).join('')}</div><p class="lv-x">2025년에는 햇빛으로 만든 전기가 바람으로 만든 전기를 앞질렀습니다.</p></div>
${moreSum({ico},go)}
<div class="lv-blk"><div class="lv-wh"><div><h3>${ico('stack')}화석연료가 내뿜은 이산화탄소</h3>${num('co2')}<p class="lv-s">${per} · 1초에 1,211톤, 2026년 전망치의 속도 ${ref('co2')}</p>${say('co2')}<div data-lvget="co2" class="lv-co"><h4>${ico('co2')}그래서 지금 공기에는 ${GOT}</h4><p class="lv-v">${wait}<small>ppm</small></p><svg viewBox="0 0 480 120" preserveAspectRatio="none" aria-hidden="true"></svg><p class="lv-s" data-lvat="co2">공기 알갱이 백만 개 가운데 이산화탄소의 수</p></div>${go(['keeling-curve','greenhouse-effect'])}</div>${pic('co2')}</div></div></section>
<section class="lv-sec" aria-labelledby="lv-b"><div class="lv-sh"><h2 id="lv-b" class="hi">${ico('dish')}지금 받아 온 값</h2><p>${GOT} 이 쪽을 여는 순간 관측 기관에서 받아 옵니다. 못 받으면 못 받았다고 적습니다. <button type="button" class="lv-re" data-lvre hidden>${ico('again')}다시 받기</button></p></div>
<div class="lv-g3 lv-got"><div class="lv-c">${pic('wind')}<h3>${ico('swind')}태양풍</h3>${windV}${gauge}<p class="lv-s"><span data-lvat="wind">미국 해양대기청</span></p><p class="lv-y" data-lvtrip="long"></p><p class="lv-x">지구로 불어오는 해의 바람입니다. 흔히 초속 400km쯤이고, 빠른 바람은 500에서 800km로 붑니다.</p></div>
<div class="lv-c" data-lvget="kp">${pic('kp')}<h3>${ico('aur')}지구 자기장의 흔들림</h3><p class="lv-v">${wait}<small>Kp</small></p><div class="lv-kp" aria-hidden="true">${Array.from({length:9},(_,i)=>`<i style="--h:${20+i*10}%"${i>3?' class="g"':''}></i>`).join('')}</div><p class="lv-s"><span data-lvat="kp">미국 해양대기청</span></p><p class="lv-x">0에서 9까지입니다. 5부터 지자기 폭풍이라 부르고, 그만큼 오로라도 넓게 번집니다.</p>${go(['aurora','joseon-aurora'])}</div>
<div class="lv-c" data-lvget="alert">${pic('alert')}<h3>${ico('warn')}미국에 내려진 특보와 안내</h3><p class="lv-v">${wait}<small>건</small></p><div class="lv-al" aria-hidden="true"><i class="a"></i><i class="b"></i></div><p class="lv-s"><span data-lvat="alert">미국 국립기상청</span></p><p class="lv-x">경보와 주의보, 알림을 모두 센 수입니다. 바다 구역의 것도 들어 있습니다.</p></div></div>
${moreGot({ico},go)}
<div class="lv-blk"><h3>${ico('hot')}같은 순간, 네 곳의 기온</h3><ul class="lv-tp">${PL.map(([id,t,n,i])=>`<li data-lvget="t" data-id="${id}"><span class="lv-ri">${ico(i)}<b>${t}</b><small>${n}</small></span><i aria-hidden="true"><em></em></i><p class="lv-v">${wait}<small>℃</small></p><small data-lvat="t">미국 국립기상청</small></li>`).join('')}</ul><p class="lv-x" id="lv-ax">줄의 왼쪽 끝은 영하 50도, 오른쪽 끝은 영상 50도이고 가운데 금이 0도입니다. 관측소가 한 시간쯤에 한 번 보내는 값입니다.</p><p class="lv-y" data-lvgap></p>${go(['death-valley-1913','oymyakon'])}</div></section>
<section class="lv-sec" aria-labelledby="lv-c"><div class="lv-sh"><h2 id="lv-c" class="hi">${ico('man')}날씨와 공기가 앗아간 목숨</h2><p>한 해의 추정을 365일로 나눈 하루 몫입니다. 지금 세고 있는 숫자가 아닙니다.</p></div>
<ul class="lv-lo">${LOST.map(([v,n,t,y,x,l,sn,su],i)=>`<li><div><h3>${ico(['smog','pot','hot','flood'][i])}${t}</h3><p class="lv-v"><small>하루</small><b>${n}</b><small>명</small></p><i aria-hidden="true" style="--w:${(v/(4.5e6/D)*100).toFixed(1)}%"></i><p class="lv-s">${y}</p></div><div><p class="lv-x">${x}</p><p class="lv-s"><a href="${su}">${esc(sn)}</a></p>${go(l)}</div></li>`).join('')}</ul>
<p class="lv-x">앞의 두 가지는 겹치는 사람이 있어 더하면 안 됩니다. 세계보건기구는 둘을 합쳐 한 해 670만 명으로 봅니다. 마지막 줄은 재해로 기록된 것만 센 값이라 위의 더위와 셈하는 방법이 다릅니다.</p></section>
<section class="lv-sec" id="how"><div class="lv-sh"><h2 class="hi">${ico('list')}이렇게 셌습니다</h2><p>한 해 몫을 365일로 나누어 1초의 속도를 구했습니다. 철마다 다르고 해마다 달라지는 것은 담지 못합니다.</p></div>
<div class="lv-tw"><table class="lv-tb"><thead><tr><th scope="col">무엇</th><th scope="col">바탕이 된 값</th><th scope="col">알아 둘 것</th><th scope="col">출처</th></tr></thead><tbody>
${row('번개','1초에 44번(±5)','1995년에 올라간 위성이 낮과 밤에 본 번개로 셈함','bolt')}
${row('뇌우','한 해 1,600만 개','어느 순간에나 2,000개쯤','storm')}
${row('비와 눈, 오른 물','한 해 비와 눈 52만㎦, 바다에서 44만 9,500㎦, 땅에서 7만 600㎦가 오름','물 1㎦를 10억 톤으로, 지구 반지름을 6,371km로 셈함','rain')}
${row('산의 빙하','한 해 2,730억 톤(±160억)','2000년에서 2023년까지의 평균','glac')}
${row('빙상','한 해 그린란드 2,640억 톤, 남극 1,350억 톤','2002년에서 2025년까지의 평균','green','cap')}
${row('사하라 먼지','한 해 1억 8,200만 톤','2007년에서 2013년까지의 평균. 많은 해와 적은 해가 크게 다름','sahara','dune')}
${row('우주 먼지','한 해 5,200톤','남극에서 거둔 알갱이로 어림함','space','meteor')}
${row('햇빛 전기','2025년 2,778TWh','낮과 밤, 철의 차이는 담지 못함','sun','panel')}
${row('바람 전기','2025년 2,715TWh','바람이 센 날과 약한 날의 차이는 담지 못함','wind','mill')}
${row('이산화탄소','2026년 382억 톤(전망)','화석연료와 시멘트만. 숲을 없애며 나온 것은 빠짐','co2','stack')}
${moreRow(row,esc,ico)}
</tbody></table></div>
<h3 class="lv-h3">${ico('scale')}비유는 이렇게 셌습니다</h3><div class="lv-tw"><table class="lv-tb"><thead><tr><th scope="col">무엇에 견주었나</th><th scope="col">셈</th><th scope="col">출처</th></tr></thead><tbody>${YS.map(([a,b,c,d],i)=>`<tr><th scope="row">${ico(['pulse','wind','dam','cup','truck','coin','plug','car'][i])}${a}</th><td>${b}</td><td><a href="${d}">${esc(c)}</a></td></tr>`).join('')}<tr><th scope="row">${ico('road')}서울에서 부산까지</th><td>두 시청 사이의 직선거리 ${SB}km를 지금 받은 태양풍의 속도로 나눔. 해까지는 1억 4,960만 km</td><td>위도와 경도로 셈함</td></tr></tbody></table></div>
<p class="fine">받아 온 값의 출처: ${LIVE.map(([t,u])=>`<a href="${u}">${t}</a>`).join(', ')}. 받아 오는 동안 읽는 분의 브라우저가 이 기관들의 서버에 바로 묻습니다. 날씨위키는 그 기관들과 관계가 없습니다. 급한 판단에는 각 기관의 공식 발표를 보세요.</p></section>${NOJS}</div>`}}
