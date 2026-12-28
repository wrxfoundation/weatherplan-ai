// 라이브 날씨: 평균 속도로 셈한 추정(위)과 지금 받아 오는 값(아래). 움직임은 live.js, 모양은 live.css
// 속도는 모두 아래 RATE 와 SRC 에서만 나온다. 값을 고치면 셈법 표와 화면이 함께 바뀐다
const D=365,GT=1e9;
// 이름: [한 해 몫, 화면 단위로 나누는 수, 단위, 소수 자리, 출처 번호들]
export const RATE={
 bolt:[44*86400*D,1,'번',0,[1]],storm:[16e6,1,'개',0,[2]],
 rain:[520e3*GT,1e8,'억 톤',2,[3]],seaup:[449.5e3*GT,1e8,'억 톤',2,[3]],landup:[70.6e3*GT,1e8,'억 톤',2,[3]],searain:[403.5e3*GT,1e8,'억 톤',2,[3]],landrain:[116.5e3*GT,1e8,'억 톤',2,[3]],
 glac:[273*GT,1,'톤',0,[4]],green:[264*GT,1,'톤',0,[5]],antar:[135*GT,1,'톤',0,[5]],
 sahara:[182e6,1,'톤',0,[6]],amazon:[27.7e6,1,'톤',0,[6]],space:[5200e3,1,'kg',0,[7]],
 sun:[2778e9,1e4,'만 kWh',0,[8]],wind:[2715e9,1e4,'만 kWh',0,[9]],co2:[38.2*GT,1,'톤',0,[10]]};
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
 ['세계 탄소 프로젝트: 2026년 세계 탄소 수지','https://www.eurekalert.org/news-releases/1150611']];
const LIVE=[
 ['미국 해양대기청 우주기상예보센터: 실시간 태양풍','https://www.swpc.noaa.gov/products/real-time-solar-wind'],
 ['미국 해양대기청 우주기상예보센터: 행성 K지수','https://www.swpc.noaa.gov/products/planetary-k-index'],
 ['미국 국립기상청: 공개 자료 창구','https://www.weather.gov/documentation/services-web-api'],
 ['미국 해양대기청 지구감시연구소: 세계 이산화탄소 흐름','https://gml.noaa.gov/ccgg/trends/global.html']];
const nf=(v,d=0)=>v.toLocaleString('ko-KR',{minimumFractionDigits:d,maximumFractionDigits:d});
const day=k=>{const[y,q,u,d]=RATE[k];return nf(y/D/q,d)+u};
// 숫자 하나: 자바스크립트가 없으면 하루 평균이 그대로 읽힌다. 화면 낭독기에는 늘 하루 평균을 읽어 준다
const num=(k,c='')=>{const[y,q,u,d]=RATE[k];return`<p class="lv-v ${c}"><span class="vh">하루 평균 ${day(k)}</span><b aria-hidden="true" data-lv="${y/D/86400/q}" data-d="${d}">${nf(y/D/q,d)}</b><small aria-hidden="true">${u}</small></p>`};
const per='<span data-lvp>하루 평균</span>',ref=k=>`<a class="lv-r" href="#how" aria-label="셈법과 출처">${RATE[k][4].join(' ')}</a>`;
// ── 그림
const dots=`<svg class="lv-dots" viewBox="0 0 220 80" aria-hidden="true">${Array.from({length:44},(_,i)=>`<circle cx="${10+(i%11)*20}" cy="${10+Math.floor(i/11)*20}" r="6" style="--i:${(i*17)%44}"/>`).join('')}</svg>`;
const many=`<svg class="lv-many" viewBox="0 0 1000 200" role="img" aria-label="점 2,000개. 지금 이 순간 지구에 떠 있는 뇌우의 수"><defs><pattern id="lv-pt" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="3"/></pattern></defs><rect width="1000" height="200" fill="url(#lv-pt)"/></svg>`;
const DEP=520e3/(4*Math.PI*6371**2)*1e6/D;// 지구 겉면에 고르게 폈을 때의 하루 깊이(mm)
const tube=`<svg class="lv-tube" viewBox="0 0 220 120" aria-hidden="true" data-lvtube="${DEP}"><defs><linearGradient id="lv-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="a"/><stop offset="1" class="b"/></linearGradient></defs>${[0,1,2,3].map(v=>`<path class="g" d="M${v%1?66:58} ${114-v*34}H150"/><text x="50" y="${118.5-v*34}" text-anchor="end">${v}${v===3?'mm':''}</text>`).join('')}<svg x="65" y="0" width="78" height="114"><g class="f" style="transform:translateY(${(-DEP*34).toFixed(1)}px)"><rect y="114" width="78" height="114" fill="url(#lv-w)"/><path class="e" d="M0 114H78"/></g></svg><path class="o" d="M64 4V114H144V4"/></svg>`;
const cube=(c,x)=>{const a=c*.866,b=c/2;return`<path class="t" d="M${x} ${114-c*2}l${a} ${b}l${-a} ${b}l${-a} ${-b}z"/><path class="l" d="M${x-a} ${114-c*1.5}l${a} ${b}v${c}l${-a} ${-b}z"/><path class="r" d="M${x+a} ${114-c*1.5}l${-a} ${b}v${c}l${a} ${-b}z"/>`};
const hull=(c,x)=>{const a=(c*.866).toFixed(1),b=c/2;return`M${x} 114l${-a} ${-b}v${-c}l${a} ${-b}l${a} ${b}v${c}z`};
const S0=(RATE.glac[0]/D)**(1/3);
// 정육면체: 바깥 점선은 하루치, 안쪽은 지금까지. 1톤을 물 1세제곱미터로 쳤다
const ice=k=>{const s=(RATE[k][0]/D)**(1/3)/S0*54;return`<svg class="lv-ice" viewBox="0 0 220 120" aria-hidden="true"><path class="o" d="${hull(s,110)}"/><g class="c" data-lvcube="${RATE[k][0]/D/86400}">${cube(s,110)}</g></svg>`};
const side=k=>`<span data-lvside="${RATE[k][0]/D/86400}">한 변 ${nf((RATE[k][0]/D)**(1/3))}m</span>`;
// 태양풍 바늘: 200~800km/s 를 반원에 편다
const ang=v=>(v-200)/600*180-90,pt=(v,r)=>{const t=(ang(v)-90)*Math.PI/180;return`${(110+Math.cos(t)*r).toFixed(1)} ${(108+Math.sin(t)*r).toFixed(1)}`};
const gauge=`<svg class="lv-ga" viewBox="0 0 220 124" aria-hidden="true"><path class="a" d="M${pt(200,88)}A88 88 0 0 1 ${pt(800,88)}"/><path class="h" d="M${pt(500,88)}A88 88 0 0 1 ${pt(800,88)}"/>${[300,400,500,600,700].map(v=>`<path class="g" d="M${pt(v,80)}L${pt(v,74)}"/>`).join('')}${[[200,22,122],[500,110,50],[800,198,122]].map(([v,x,y])=>`<text x="${x}" y="${y}" text-anchor="middle">${v}</text>`).join('')}<g class="n" data-lvneedle><path d="M110 108V36"/></g><circle cx="110" cy="108" r="5"/></svg>`;
const wait='<b data-out>받는 중</b>';
const windV=`<p class="lv-v" data-lvget="wind" aria-live="off">${wait}<small>km/s</small></p>`;
const EST='<span class="lv-t">추정</span>',GOT='<span class="lv-t on">받아 온 값</span>';
const NOJS='<noscript><style>[data-lvget] small,[data-lvneedle]{display:none}.lv-v b[data-out]{font-size:0!important}.lv-v b[data-out]::after{content:"자바스크립트를 켜면 받아 옵니다";font-size:15px;color:var(--ink-3)}</style></noscript>';
// ── 첫 화면 조각
export function liveHome({L,ico}){
 const cell=(i,t,fig,v,s,tag)=>`<div class="lv-c">${fig}<h3>${ico(i)}${t}</h3>${v}<p class="lv-s">${tag} ${s}</p></div>`;
 return`<section class="blk lvh" id="live"><div class="wrap"><div class="head"><h2 class="hi">${ico('clock')}지금 이 순간의 날씨</h2><p>평균 속도로 셈한 오늘의 추정 셋과 방금 받아 온 값 하나입니다. <a href="${L('live')}">라이브 날씨 모두 보기</a></p></div><div class="lv-g4">
${cell('bolt','오늘 친 번개',dots,num('bolt'),'점 44개가 1초 몫',EST)}
${cell('rain','오늘 내린 비와 눈',tube,num('rain'),`<span data-lvdep="${DEP}">지구 전체에 하루 ${nf(DEP,2)}mm</span>`,EST)}
${cell('cold','오늘 녹아 없어진 빙하',ice('glac'),num('glac'),side('glac'),EST)}
${cell('wind','지금 부는 태양풍',gauge,windV,'<span data-lvat="wind">미국 해양대기청</span>',GOT)}
</div>${NOJS}</div></section>`}
// ── 물의 흐름: 왼쪽은 오른 물, 오른쪽은 내린 물. 굵기는 한 해 몫
function water(){const H=300,k=(H-24)/520.1,sea=449.5*k,land=70.6*k,sr=403.5*k,lr=116.5*k,x=(449.5-403.5)*k,y2=sr+24,ly=sea+24;
 const rib=(a,b,h,c)=>`<path class="${c}" d="M0 ${a.toFixed(1)}C200 ${a.toFixed(1)} 200 ${b.toFixed(1)} 400 ${b.toFixed(1)}v${h.toFixed(1)}C200 ${(b+h).toFixed(1)} 200 ${(a+h).toFixed(1)} 0 ${(a+h).toFixed(1)}z"/>`,mid=(a,b,h)=>`<path class="d" d="M0 ${(a+h/2).toFixed(1)}C200 ${(a+h/2).toFixed(1)} 200 ${(b+h/2).toFixed(1)} 400 ${(b+h/2).toFixed(1)}"/>`;
 const lab=(top,h,t,k2)=>`<div style="top:${((top+h/2)/H*100).toFixed(1)}%"><h4>${t}</h4>${num(k2)}</div>`;
 return`<figure class="lv-w"><div class="lv-wl">${lab(0,sea,'바다에서 오른 물','seaup')}${lab(ly,land,'땅에서 오른 물','landup')}</div><svg viewBox="0 0 400 ${H}" preserveAspectRatio="none" role="img" aria-label="바다에서 오른 물은 대부분 바다에 다시 내리고, 일부가 땅으로 건너간다. 땅에서 오른 물은 땅에 내린다">${rib(0,0,sr,'s')}${rib(sr,y2,x,'x')}${rib(ly,y2+x,land,'l')}${mid(0,0,sr*.5)}${mid(sr*.5,sr*.5,sr*.5)}${mid(sr,y2,x)}${mid(ly,y2+x,land)}</svg><div class="lv-wl r">${lab(0,sr,'바다에 내린 비와 눈','searain')}${lab(y2,lr,'땅에 내린 비와 눈','landrain')}</div></figure>`}
const link=(L,docs,esc,l)=>{const a=l.filter(s=>docs.has(s));return a.length?`<p class="lv-l">${a.map(s=>`<a class="wl" href="${L(s)}">${esc(docs.get(s).title)}</a>`).join('')}</p>`:''};
export function livePage({L,ico,esc,docs}){
 const go=l=>link(L,docs,esc,l),bar=(k,c)=>`<div class="lv-b ${c}" style="--h:${(RATE[k][0]/2778e9*100).toFixed(1)}%"><i></i></div>`;
 const row=(t,v,how,k)=>`<tr><th scope="row">${t}</th><td>${v}</td><td>${how}</td><td>${RATE[k][4].map(n=>`<a href="${SRC[n-1][1]}">${esc(SRC[n-1][0])}</a>`).join('<br>')}</td></tr>`;
 const PL=[['PABR','알래스카 우트키아비크','북극해 바닷가'],['DEVC1','미국 데스밸리','사막'],['PHNL','하와이 호놀룰루','태평양 섬'],['PGUM','괌','열대 섬']];
 return{here:'live',url:'live',title:'라이브 날씨 | 날씨위키',og:'world-og.jpg',js:'<script src="live.js"></script>',desc:'오늘 지구에 친 번개, 내린 비, 녹은 얼음을 평균 속도로 세어 보여 주고, 태양풍과 기온은 지금 값을 받아 옵니다. 숫자마다 셈법과 출처를 적었습니다.',
 body:`<link rel="stylesheet" href="live.css"><div class="wrap lvp">
<header class="lv-h"><h1>라이브 날씨</h1><p>지구의 하늘이 지금 얼마나 바쁜지 세어 봅니다. 위쪽 숫자는 여러 해의 평균 속도로 셈한 추정이고, 아래쪽은 관측 기관에서 지금 받아 온 값입니다.</p>
<div class="lv-sw" role="group" aria-label="어디서부터 셀까요" hidden><button type="button" value="day" aria-pressed="true">오늘 0시부터</button><button type="button" value="year" aria-pressed="false">올해 1월 1일부터</button><button type="button" value="open" aria-pressed="false">이 쪽을 연 뒤로</button></div></header>
<section class="lv-sec" aria-labelledby="lv-a"><div class="lv-sh"><h2 id="lv-a">세고 있는 숫자</h2><p>${EST} 실제로 하나씩 센 값이 아닙니다. 평균 속도에 흐른 시간을 곱했습니다.</p></div>
<div class="lv-lead"><div><h3>${ico('bolt')}지구에 친 번개</h3>${num('bolt','big')}<p class="lv-s">${per} · 1초에 44번쯤, 구름 속 번개까지 ${ref('bolt')}</p>${go(['catatumbo','thunder'])}</div><figure>${dots}<figcaption>점 44개가 1초 몫입니다</figcaption></figure></div>
<div class="lv-lead two"><figure>${many}<figcaption>점 하나가 뇌우 하나. 어느 순간에나 2,000개쯤이 떠 있습니다</figcaption></figure><div><h3>${ico('storm')}새로 생긴 뇌우</h3>${num('storm')}<p class="lv-s">${per} · 2초에 하나꼴 ${ref('storm')}</p></div></div>
<div class="lv-blk"><h3>${ico('drop')}하늘을 오르내린 물</h3><p class="lv-s">${per} · 1초에 1,649만 톤이 내립니다 ${ref('rain')}</p>${water()}<p class="lv-x">바다에서 오른 물 열에 하나는 바람을 타고 땅으로 건너와 비가 되고, 강을 따라 바다로 돌아갑니다. 하루에 내리는 비와 눈을 지구에 고르게 펴면 깊이가 ${nf(DEP,1)}mm입니다.</p>${go(['mawsynram','monsoon','monsoon-malabar'])}</div>
<div class="lv-blk"><h3>${ico('cold')}녹아 없어진 얼음</h3><p class="lv-s">${per} · 점선은 <span data-lvcap>하루</span>치. 녹은 물을 정육면체로 모은 크기입니다</p><div class="lv-g3">${[['glac','산의 빙하'],['green','그린란드 빙상'],['antar','남극 빙상']].map(([k,t])=>`<div class="lv-c">${ice(k)}<h4>${t}</h4>${num(k)}<p class="lv-s">${side(k)} ${ref(k)}</p></div>`).join('')}</div><p class="lv-x">산의 빙하와 두 빙상은 잰 방법과 기간이 서로 달라서 더하지 않고 따로 적었습니다.</p></div>
<div class="lv-g2"><div class="lv-blk"><h3>${ico('wind')}사하라를 떠난 먼지</h3>${num('sahara')}<p class="lv-s">${per} · 1초에 5.8톤 ${ref('sahara')}</p>
<svg class="lv-dust" viewBox="0 0 480 120" preserveAspectRatio="none" role="img" aria-label="사하라를 떠난 먼지 1억 8,200만 톤 가운데 1억 3,200만 톤이 남아메리카 앞바다까지 가고 2,770만 톤이 아마존에 내린다"><path class="a" d="M0 10C160 10 160 22.3 300 22.3V87.6C160 87.6 160 100 0 100z"/><path class="b" d="M300 22.3C400 22.3 400 73.900 480 73.900V87.6H300z"/></svg><ol class="lv-du"><li><b>1억 8,200만 톤</b>한 해에 사하라를 떠남</li><li><b>1억 3,200만 톤</b>남아메리카 앞바다에 닿음</li><li><b>2,770만 톤</b>아마존 숲에 내려앉음</li></ol>${go(['bodele-dust','darwin-dust-1832','hwangsa'])}</div>
<div class="lv-blk"><h3>${ico('spark')}땅에 닿은 우주 먼지</h3>${num('space')}<p class="lv-s">${per} · 한 해 5,200톤 ${ref('space')}</p><svg class="lv-sp" viewBox="0 0 480 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${Array.from({length:26},(_,i)=>`<circle cx="${(i*181)%470+5}" cy="6" r="${1.6+(i*7%5)*.5}" style="--i:${(i*11)%26}"/>`).join('')}<path d="M0 116C120 108 360 108 480 116"/></svg><p class="lv-x">혜성과 소행성에서 온 부스러기입니다. 남극의 눈에서 골라낸 알갱이로 지구 전체의 양을 어림했습니다.</p></div></div>
<div class="lv-g2"><div class="lv-blk"><h3>${ico('hot')}날씨가 만든 전기</h3><div class="lv-el"><div>${bar('sun','s')}<h4>햇빛</h4>${num('sun')}</div><div>${bar('wind','w')}<h4>바람</h4>${num('wind')}</div></div><p class="lv-s">${per} · 2025년의 속도 ${ref('sun')} ${ref('wind')}</p><p class="lv-x">2025년에는 햇빛으로 만든 전기가 바람으로 만든 전기를 앞질렀습니다.</p></div>
<div class="lv-blk"><h3>${ico('cloud')}화석연료가 내뿜은 이산화탄소</h3>${num('co2')}<p class="lv-s">${per} · 1초에 1,211톤, 2026년 전망치의 속도 ${ref('co2')}</p><div data-lvget="co2" class="lv-co"><h4>그래서 지금 공기에는 ${GOT}</h4><p class="lv-v">${wait}<small>ppm</small></p><svg viewBox="0 0 480 120" preserveAspectRatio="none" aria-hidden="true"></svg><p class="lv-s" data-lvat="co2">공기 알갱이 백만 개 가운데 이산화탄소의 수</p></div>${go(['keeling-curve','greenhouse-effect'])}</div></div></section>
<section class="lv-sec" aria-labelledby="lv-b"><div class="lv-sh"><h2 id="lv-b">지금 받아 온 값</h2><p>${GOT} 이 쪽을 여는 순간 관측 기관에서 받아 옵니다. 못 받으면 못 받았다고 적습니다. <button type="button" class="lv-re" data-lvre hidden>${ico('again')}다시 받기</button></p></div>
<div class="lv-g3 lv-got"><div class="lv-c">${gauge}<h3>${ico('wind')}태양풍</h3>${windV}<p class="lv-s"><span data-lvat="wind">미국 해양대기청</span></p><p class="lv-x">지구로 불어오는 해의 바람입니다. 흔히 초속 400km쯤이고, 빠른 바람은 500에서 800km로 붑니다.</p></div>
<div class="lv-c" data-lvget="kp"><div class="lv-kp" aria-hidden="true">${Array.from({length:9},(_,i)=>`<i style="--h:${20+i*10}%"${i>3?' class="g"':''}></i>`).join('')}</div><h3>${ico('spark')}지구 자기장의 흔들림</h3><p class="lv-v">${wait}<small>Kp</small></p><p class="lv-s"><span data-lvat="kp">미국 해양대기청</span></p><p class="lv-x">0에서 9까지입니다. 5부터 지자기 폭풍이라 부르고, 그만큼 오로라도 넓게 번집니다.</p>${go(['aurora','joseon-aurora'])}</div>
<div class="lv-c" data-lvget="alert"><div class="lv-al" aria-hidden="true"><i class="a"></i><i class="b"></i></div><h3>${ico('warn')}미국에 내려진 특보와 안내</h3><p class="lv-v">${wait}<small>건</small></p><p class="lv-s"><span data-lvat="alert">미국 국립기상청</span></p><p class="lv-x">경보와 주의보, 알림을 모두 센 수입니다. 바다 구역의 것도 들어 있습니다.</p></div></div>
<div class="lv-blk"><h3>${ico('hot')}같은 순간, 네 곳의 기온</h3><ul class="lv-tp">${PL.map(([id,t,n])=>`<li data-lvget="t" data-id="${id}"><span><b>${t}</b><small>${n}</small></span><i aria-hidden="true"><em></em></i><p class="lv-v">${wait}<small>℃</small></p><small data-lvat="t">미국 국립기상청</small></li>`).join('')}</ul><p class="lv-x" id="lv-ax">줄의 왼쪽 끝은 영하 50도, 오른쪽 끝은 영상 50도이고 가운데 금이 0도입니다. 관측소가 한 시간쯤에 한 번 보내는 값입니다.</p>${go(['death-valley-1913','oymyakon'])}</div></section>
<section class="lv-sec" id="how"><div class="lv-sh"><h2>이렇게 셌습니다</h2><p>한 해 몫을 365일로 나누어 1초의 속도를 구했습니다. 철마다 다르고 해마다 달라지는 것은 담지 못합니다.</p></div>
<div class="lv-tw"><table class="lv-tb"><thead><tr><th scope="col">무엇</th><th scope="col">바탕이 된 값</th><th scope="col">알아 둘 것</th><th scope="col">출처</th></tr></thead><tbody>
${row('번개','1초에 44번(±5)','1995년에 올라간 위성이 낮과 밤에 본 번개로 셈함','bolt')}
${row('뇌우','한 해 1,600만 개','어느 순간에나 2,000개쯤','storm')}
${row('비와 눈, 오른 물','한 해 비와 눈 52만㎦, 바다에서 44만 9,500㎦, 땅에서 7만 600㎦가 오름','물 1㎦를 10억 톤으로, 지구 반지름을 6,371km로 셈함','rain')}
${row('산의 빙하','한 해 2,730억 톤(±160억)','2000년에서 2023년까지의 평균','glac')}
${row('빙상','한 해 그린란드 2,640억 톤, 남극 1,350억 톤','2002년에서 2025년까지의 평균','green')}
${row('사하라 먼지','한 해 1억 8,200만 톤','2007년에서 2013년까지의 평균. 많은 해와 적은 해가 크게 다름','sahara')}
${row('우주 먼지','한 해 5,200톤','남극에서 거둔 알갱이로 어림함','space')}
${row('햇빛 전기','2025년 2,778TWh','낮과 밤, 철의 차이는 담지 못함','sun')}
${row('바람 전기','2025년 2,715TWh','바람이 센 날과 약한 날의 차이는 담지 못함','wind')}
${row('이산화탄소','2026년 382억 톤(전망)','화석연료와 시멘트만. 숲을 없애며 나온 것은 빠짐','co2')}
</tbody></table></div>
<p class="fine">받아 온 값의 출처: ${LIVE.map(([t,u])=>`<a href="${u}">${t}</a>`).join(', ')}. 받아 오는 동안 읽는 분의 브라우저가 이 기관들의 서버에 바로 묻습니다. 날씨위키는 그 기관들과 관계가 없습니다. 급한 판단에는 각 기관의 공식 발표를 보세요.</p></section>${NOJS}</div>`}}
