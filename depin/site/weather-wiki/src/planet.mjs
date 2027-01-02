// 행성 빚기(make-a-planet): 자전 · 기울기 · 바다를 돌리고 손으로 산과 바다를 빚으면 바람과 사막이 달라진다.
// 날씨는 그림이 아니라 셈이다(planet-sim.js, 가로세로 3도 칸). 그리기와 단추는 planet.js. 얼마나 맞는지는 tools/check-planet.mjs 로 다시 잰다(아래 FIT).
// 없는 출처나 부르지 않은 출처가 있으면 빌드가 멈춘다. 힉스필드는 쓰지 않았고 표지도 이 화면을 찍은 것이다.
const N='미국 항공우주국',SRC={
 ks:['캐스피 · 쇼먼(2015), 외계 행성의 대기 순환: 자전 · 햇빛 · 공기의 양을 바꾸어 본 모의','https://arxiv.org/abs/1407.6349'],
 spi:['스피겔 · 메누 · 샤프(2008), 생명이 살 만한 기후(열이 퍼지는 셈의 바탕)','https://arxiv.org/abs/0711.4856'],
 fer:['페레이라 외(2014), 많이 기운 행성의 기후','https://pog.mit.edu/src/ferreira_climate_high_obliquity_2014.pdf'],
 mit:['매사추세츠공과대학(2014.12.17), 누워서 도는 바다 행성','https://news.mit.edu/2014/titled-aquaplanet-exoplanet-habitable-1217'],
 fau:['폴크 · 미첼 · 보르도니(2017), 비구름 띠가 철마다 가는 거리와 자전','https://authors.library.caltech.edu/records/gr7kb-r7e53'],
 abe:['아베 외(2011), 물이 적은 행성의 살 만한 범위','https://vpl.uw.edu/publication/habitable-zone-limits-for-dry-planets-astrobiology-2011'],
 yan:['양 외(2014), 천천히 도는 행성의 구름','https://arxiv.org/abs/1404.4992'],
 ret:['미콜라예비치 외(2018), 거꾸로 도는 지구의 기후','https://esd.copernicus.org/articles/9/1191/2018/'],
 atm:['미국 지질조사국, 사막을 만드는 공기의 흐름','https://pubs.usgs.gov/gip/deserts/atmosphere/'],
 typ:['미국 지질조사국, 사막의 갈래','https://pubs.usgs.gov/gip/deserts/types/'],
 nas:[N+', 지구의 사실들','https://science.nasa.gov/earth/facts/'],
 sht:[N+', 지구 자료표','https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html'],
 sea:['미국 해양대기청, 바다가 덮은 넓이','https://oceanservice.noaa.gov/facts/oceanwater.html'],
 eto:['미국 해양대기청, 땅과 바다 밑의 높이 자료(ETOPO1)','https://www.ncei.noaa.gov/products/etopo-global-relief-model'],
 kot:['코텍 외(2006), 관측으로 그린 쾨펜 기후 지도','https://koeppen-geiger.vu-wien.ac.at/present.htm'],
 pee:['필 외(2007), 쾨펜 갈래를 나누는 식','https://hess.copernicus.org/articles/11/1633/2007/']};
// tools/check-planet.mjs 가 적어 준 값
export const FIT={same:54,wide:66,real:17,calc:20,desert:.194};
export const IMGS=['planet','planet-earth','planet-real','planet-calc'];
const BI=[['열대 우림','#2f8f6b','한 해 내내 덥고 비가 고르게 옵니다.'],['사바나','#a9c36a','늘 덥고, 비 오는 철과 마른 철이 갈립니다.'],['사막','#f0c987','날아가는 물이 내리는 물보다 훨씬 많습니다.'],['마른 풀밭','#dcd79a','나무가 자라기에는 비가 모자랍니다.'],['온대 숲','#6fb58a','겨울이 순하고 비가 넉넉합니다.'],['여름이 마른 땅','#b7b45f','비가 겨울에 몰리고 여름은 메마릅니다.'],['침엽수 숲','#5f9a94','여름은 짧고 겨울이 깁니다.'],['툰드라','#c4d8cf','가장 더운 달에도 10도를 넘지 못합니다.'],['얼음','#f3f8fb','한 해 내내 얼어 있습니다.']];
const WHY={
 start:'지구를 그대로 넣은 모습입니다. 적도에서 데워져 오른 공기가 남북 30도쯤에서 마른 채 내려앉고, 그 줄을 따라 큰 사막이 놓입니다{atm}.',
 fresh:'땅덩이가 부딪친 자리마다 산맥이 섰습니다. 적도에서 오른 공기는 #e도쯤에서 마른 채 내려앉습니다{atm}. 그 줄에 걸린 땅을 먼저 보세요.',
 earthday:'하루 24시간, 지구의 빠르기입니다. 적도에서 오른 공기가 #e도쯤까지 가서 내려앉습니다.',
 fast:'빨리 돌면 바람이 더 크게 휘어 남북으로 멀리 가지 못합니다. 바람 띠는 #n개로 늘고, 마른 공기는 #e도쯤에 일찍 내려앉습니다. 적도의 열도 극까지 덜 갑니다{ks}.',
 slow:'천천히 돌면 바람이 덜 휘어 멀리 갑니다. 적도에서 오른 공기가 #e도쯤까지 가고, 적도와 극의 기온 차이도 줄어듭니다{ks}.',
 one:'아주 천천히 돌면 적도에서 오른 공기가 극 가까이까지 가서 내려앉습니다. 반구마다 커다란 고리 하나만 남습니다{ks}.',
 rev:'거꾸로 돌면 바람의 동서가 뒤바뀝니다. 지구를 거꾸로 돌려 본 연구에서도 사하라가 푸르러지고 아메리카의 넓은 땅이 사막이 되었습니다{ret}.',
 fwd:'다시 지구처럼 서쪽에서 동쪽으로 돕니다. 적도 둘레에는 동풍이, 그 바깥에는 서풍이 붑니다.',
 over:'54도보다 더 누우면 한 해를 통틀어 극이 적도보다 햇빛을 더 받습니다{fer}. 극의 여름은 해가 지지 않고, 겨울은 밤이 이어집니다.',
 lean:'더 기울수록 여름과 겨울의 차이가 커집니다{nas}. 다만 지구만큼 빨리 도는 행성에서는 비구름 띠가 아열대를 잘 벗어나지 못합니다{fau}.',
 tilt:'기울기가 계절을 만듭니다{nas}. 해가 바로 위에서 비치는 곳이 철마다 남북으로 오가고, 비구름 띠도 그 뒤를 따릅니다.',
 flat:'축이 거의 바로 섰습니다. 계절이 사라져 비구름 띠가 적도에 머물고, 극은 여름이 없어 얼음이 녹지 못합니다.',
 water:'비를 막을 땅도, 마를 땅도 없습니다. 바람 띠와 비구름 띠만 가지런히 남습니다.',
 dry:'바다가 적으니 바람이 나를 물기도 적습니다. 그런데 눈과 얼음도 적어, 물이 아주 적은 행성은 바다 행성보다 약한 햇빛에서도 덜 언다는 연구가 있습니다{abe}.',
 less:'바다가 줄어 땅이 이어졌습니다. 바다에서 먼 땅은 여름과 겨울의 차이가 벌어지고 비가 줄어듭니다.',
 more:'물이 차올라 낮은 땅이 잠겼습니다. 물은 천천히 데워지고 천천히 식어, 남은 땅의 여름과 겨울이 순해집니다.',
 mount:'젖은 바람이 산을 타고 오르며 비를 떨구고, 산 너머로는 마른 바람이 내려갑니다. 산맥 뒤의 사막은 이렇게 생깁니다{typ}.',
 raise:'없던 땅이 생겼습니다. 땅은 바다보다 빨리 데워지고 빨리 식어서, 철에 따라 바람의 방향까지 바꿉니다.',
 dig:'땅이 물에 잠겼습니다. 물기를 대어 줄 바다가 가까워진 땅부터 달라집니다.',
 snow:'온 행성이 얼었습니다. 눈과 얼음은 햇빛을 되쏘아 스스로를 더 춥게 합니다{spi}.',
 cold:'얼음이 넓게 덮였습니다. 눈과 얼음은 햇빛을 되쏘아 둘레를 더 춥게 합니다{spi}.'};
const PRE={earth:{t:'지구',s:0,w:'start'},fast:{t:'하루 6시간',s:-2,w:'day'},slow:{t:'하루 16일',s:4,w:'day'},side:{t:'누운 행성',tilt:90,w:'tilt'},back:{t:'거꾸로 도는 지구',rev:1,w:'rev'},dry:{t:'바다가 적은 행성',sea:20,w:'sea'}};
const QS=[['one','바람 띠가 하나뿐인 행성','반구마다 바람 띠가 하나만 남게 해 보세요.','하루가 아주 길면 바람이 덜 휩니다.'],
 ['pole','극이 적도보다 더운 행성','극의 한 해 평균 기온을 적도보다 5도 넘게 높여 보세요.','54도를 넘겨 더 눕혀야 합니다.'],
 ['sahara','사하라에 비를','지구의 하루와 기울기, 바다는 그대로 두고 사하라의 한 해 비를 250mm 넘게 만들어 보세요.','바람이 어느 쪽 바다에서 오는지가 중요합니다.'],
 ['mount','산만으로 만드는 사막','지구의 다른 것은 그대로 두고 산만 세워서 사막을 2%포인트 늘려 보세요.','비가 많은 땅의 바닷가, 바람이 들어오는 쪽을 막아 보세요.'],
 ['green','사막이 거의 없는 행성','땅을 15% 넘게 남기고 사막을 땅의 5% 아래로 줄여 보세요.','많이 기울이고 하루를 조금 줄여 보세요.'],
 ['ice','얼음 땅','땅의 절반 넘게 얼음으로 덮어 보세요.','열이 극까지 가지 못하게, 여름도 오지 않게 해 보세요.']];

export function makePlanet({L,ico,esc,docs}){
 const no=[],cite=h=>h.replace(/([^\s>]*)\{([a-z0-9]+)\}([.,」]?)/g,(m,w,k,z)=>{if(!SRC[k])throw Error('planet: 없는 출처 '+k);let i=no.indexOf(k);if(i<0)i=no.push(k)-1;return`<span class="nb">${w}<sup><a href="#ps${i+1}" aria-label="출처 ${i+1}">${i+1}</a></sup>${z}</span>`});
 const more=l=>{const d=l.map(s=>docs.get(s)).filter(Boolean).slice(0,4);return d.length>1?`<p class="pmo">${d.map(x=>`<a href="${L(x.slug)}">${esc(x.title)}</a>`).join('')}</p>`:''};
 const why=Object.fromEntries(Object.entries(WHY).map(([k,v])=>[k,cite(v)]));
 const cfg={sim:'planet-sim.js',earth:'img/planet-earth.webp',bi:BI.map(([n,c,d])=>({n,c,d})),why,pre:PRE,desert:FIT.desert,q:QS.map(([k,t])=>({k,t})),hint:['산맥을 세울 자리를 따라 끌어 보세요.','낮은 땅을 돋울 자리를 끌어 보세요.','바다로 만들 자리를 끌어 보세요.','끌면 돌아가고, 누르면 그곳의 한 해가 나옵니다.']};
 const sl=(k,t,o,a,w0,w1)=>`<label class="psl"><span>${t}<output data-o${o}></output></span><input type="range" data-${k} ${a} aria-label="${t}"><small><i>${w0}</i><i>${w1}</i></small></label>`;
 const btn=(d,i,t,c='')=>`<button type="button" ${d}${c?` class="${c}"`:''}>${i?ico(i):''}<span>${t}</span></button>`;
 const svg=p=>`<svg viewBox="0 0 24 24" class="ic" aria-hidden="true">${p}</svg>`,T3=[svg('<path d="M3 19 9.5 7l3.6 6.4L15.5 10 21 19"/><path d="m8 9.800 1.500 1.800 1.600-1.600"/>'),svg('<path d="M3 16c3.500-5.500 14.500-5.500 18 0"/><path d="M12 8V3m-2.500 2.300L12 3l2.500 2.300"/><path d="M6 20h12"/>'),svg('<path d="M3 9c3.500 8.500 14.500 8.500 18 0"/><path d="M12 3v6.500m-2.500-2.300L12 9.500l2.500-2.300"/><path d="M5 20c1.200-.9 2.300-.9 3.500 0s2.300.9 3.500 0 2.300-.9 3.500 0 2.300.9 3.500 0"/>')];
 const stage=`<div class="pv"><canvas class="pgl" role="img" aria-label="손으로 빚은 행성. 땅과 바다, 구름과 바람이 움직임"></canvas><canvas class="pw" aria-hidden="true"></canvas><p class="phint">${cfg.hint[3]}</p><div class="pdone" aria-hidden="true"></div>
<div class="pbt"><div class="pmd" role="group" aria-label="무엇을 볼지 고르기">${[['land','땅'],['temp','기온'],['rain','비'],['wind','바람']].map(([k,t],i)=>`<button type="button" data-mode="${k}" aria-pressed="${!i}">${t}</button>`).join('')}</div><div class="pmm"><button type="button" data-play aria-pressed="true">${svg('<path class="a" d="M8.500 5.500v13M15.500 5.500v13"/><path class="b" d="M8 5.500 18.500 12 8 18.500z"/>')}<span>계절 멈추기</span></button><input type="range" data-mo min="0" max="11.99" step="0.01" value="6" aria-label="달"><output data-om></output></div>${btn('data-flat aria-pressed="false"','globe','펼쳐 보기','pfl')}</div><div class="pky" aria-hidden="true"><i></i></div></div>`;
 const left=`<div class="pp"><header><h1>행성 빚기</h1><p>하루의 길이와 기울기, 바다의 크기를 정하고 손으로 산을 세워 보세요. 바람과 사막이 따라 바뀝니다.</p><noscript><p><b>이 체험은 자바스크립트를 켜야 움직입니다.</b> 아래의 풀이는 그대로 읽을 수 있습니다.</p></noscript></header>
<div class="pss">${sl('s','하루의 길이','s','min="-2" max="4" step="0.25" value="0"','6시간','16일')}${sl('tilt','기울기','t','min="0" max="90" step="1" value="23"','바로 섬','누움')}${sl('sea','바다의 크기','o','min="0" max="100" step="1" value="71"','없음','온통 바다')}</div>
<button type="button" class="prv" data-rev aria-pressed="false"><i></i>거꾸로 돌리기</button>
<div class="phd"><h2>손으로 빚기</h2><div class="pud"><button type="button" data-undo disabled>되돌리기</button><button type="button" data-wipe disabled>지우기</button></div></div><div class="ptl" role="group" aria-label="빚는 도구">${['산 세우기','땅 돋우기','바다 파기'].map((t,i)=>`<button type="button" data-tool="${i}" aria-pressed="false">${T3[i]}<span>${t}</span></button>`).join('')}</div>
<h2>다른 행성에서 시작하기</h2><div class="ppr">${Object.entries(PRE).map(([k,v])=>`<button type="button" data-pre="${k}" aria-pressed="false">${v.t}</button>`).join('')}<button type="button" data-fresh class="pnw">새 땅 만들기</button></div></div>`;
 const right=`<div class="pq"><section class="prs"><h2 class="pnm">지구</h2><p class="psub">하루 <span class="pdy">24시간</span></p><div class="pbar" role="img" aria-label="땅의 갈래마다 차지하는 몫"></div><ul class="pleg"></ul><dl class="pst"></dl><div class="pwhy"></div><a class="pqa" href="#pq">여섯 가지 부탁 보기</a></section>
<section class="pk"><button type="button" data-close aria-label="닫기">${svg('<path d="m6 6 12 12M18 6 6 18"/>')}</button><h2></h2><div class="pkb"></div></section></div>`;
 const keep=`<section class="pks"><h2>이 행성을 간직하기</h2><div class="pkr"><label><span>행성의 이름</span><input type="text" data-name maxlength="14" autocomplete="off" placeholder="이름을 지어 주세요"></label><button type="button" data-pic>${svg('<path d="M12 4v11m-4.500-4.200L12 15l4.500-4.200M5 19.500h14"/>')}<span>그림으로 저장</span></button>${btn('data-copy','link','주소 복사')}</div><input class="pur" type="text" readonly hidden aria-label="이 행성의 주소"><p>빚은 모습은 주소에 담깁니다. 그 주소를 열면 같은 행성이 다시 나옵니다. 어디에도 따로 저장하지 않습니다.</p></section>`;
 const quest=`<section id="pq"><h2>여섯 가지 부탁<small class="pqn"></small></h2><div class="pqs">${QS.map(([k,t,d,h])=>`<details data-q="${k}"><summary><i></i>${t}</summary><p>${d}</p><p class="ph">귀띔: ${h}</p></details>`).join('')}</div></section>`;
 const fitp=[['real','관측으로 그린 지도','실제 지구의 기후를 아홉 갈래 색으로 칠한 세계 지도. 북아프리카와 아라비아, 호주 가운데가 사막 색임'],['calc','이 쪽이 셈한 지도','셈으로 얻은 세계 지도. 사하라와 아라비아, 호주의 사막과 아마존의 숲이 실제와 비슷한 자리에 있음']];
 const base=`<div class="wrap pb0">${keep}${quest}
<section><h2>손잡이 셋이 하는 일</h2><div class="p3"><div><h3>하루의 길이는 바람 띠를 나눕니다</h3><p>도는 행성에서는 바람이 옆으로 휩니다. ${cite('빨리 돌수록 더 휘어서, 적도에서 오른 공기가 멀리 못 가고 내려앉습니다{ks}.')} 그러면 바람 띠가 잘게 나뉘고, 적도의 열이 극까지 덜 갑니다.</p></div><div><h3>기울기는 철을 만듭니다</h3><p>${cite('지구는 23.4도 기울어 있어 계절이 있습니다{nas}.')} ${cite('54도를 넘기면 한 해 햇빛은 극이 적도보다 많아집니다{fer}.')} ${cite('바다가 50m쯤만 깊어도 여름의 열을 겨울까지 간직해 온 행성이 얼지 않는다는 셈이 있습니다{mit}.')}</p></div><div><h3>바다는 비의 밑천입니다</h3><p>${cite('지구는 겉면의 70% 남짓이 바다입니다{sea}.')} 비가 될 물기는 거의 바다에서 떠오르고, 바람이 땅으로 나릅니다. 바람이 닿기 전에 산이 막아서거나 바다가 너무 멀면 땅이 마릅니다.</p></div></div>${more(['earth-backwards','earth-sideways','no-mountains','no-himalaya','one-face-earth','foehn'])}</section>
<section><h2>지구를 넣어 얼마나 맞는지 재 보았습니다</h2><p>${cite('실제 땅과 산의 높이{eto}')}만 넣고 이 셈을 돌려, ${cite('관측으로 그린 기후 지도{kot}')}와 견주었습니다. 아홉 갈래로 나누어 땅 넓이의 <b>${FIT.same}%</b>가 같은 갈래로 나왔습니다. 사막은 실제가 땅의 ${FIT.real}%, 셈이 ${FIT.calc}%입니다.</p><div class="pfit">${fitp.map(([k,t,a])=>`<figure><img src="img/planet-${k}.webp" width="1120" height="482" alt="${esc(a)}" loading="lazy" decoding="async"><figcaption>${t}</figcaption></figure>`).join('')}</div><ul class="pfl2">${BI.map(([n,c])=>`<li><i style="background:${c}"></i>${n}</li>`).join('')}</ul><p>사하라와 아라비아, 호주의 사막과 아마존, 인도네시아의 숲은 제자리에 나왔습니다. 반대로 인도와 중국, 한국의 여름 장맛비는 나오지 않아 실제보다 마릅니다. 미국 남동부도 마르게, 유럽의 겨울은 춥게 나옵니다. 바닷물의 흐름을 넣지 않았고 칸이 성긴 탓으로 짐작합니다.</p></section>
<section><h2>줄이고 뺀 것</h2><p>진짜 기후 모형은 큰 컴퓨터로 며칠씩 돌립니다. 여기서는 1초 안에 끝나도록 많이 줄였습니다. 큰 그림을 보는 장난감으로 여겨 주세요.</p><ul class="plm"><li>가로세로 3도, 적도에서 330km쯤 되는 칸으로 셈합니다. 작은 섬과 좁은 산맥은 뭉개집니다.</li><li>바닷물의 흐름이 없습니다. 바다는 제자리에서 데워지고 식기만 합니다.</li><li>바람 띠의 폭과 적도와 극의 기온 차이는 ${cite('컴퓨터 모의에서 나온 값{ks}')}을 빌려 이었습니다. 그 모의는 땅이 없는 행성을 돌린 것입니다.</li><li>${cite('아주 천천히 도는 행성은 낮 쪽에 두꺼운 구름이 끼어 햇빛을 되쏜다고 합니다{yan}.')} 여기서는 넣지 않아 실제보다 따뜻할 수 있습니다.</li><li>한 해의 길이, 햇빛의 세기, 공기의 양은 지구와 같다고 놓았습니다.</li><li>셈 속의 여러 값을 지구에 맞추어 골랐습니다. 지구와 멀어질수록 덜 믿을 만합니다.</li><li>많이 기운 행성에서는 여름의 땅이 90도를 넘기도 합니다. 구름과 물기가 식혀 주는 몫이 빠져 있어 지나친 값으로 봅니다.</li><li>구름의 모양은 셈한 습도와 비로 꾸민 그림입니다. 바람 알갱이는 셈한 바람을 따르지만 훨씬 빠르게 흘립니다.</li></ul></section>
<section class="pes"><h2>이 셈은 어디서 왔나</h2><p>${cite('햇빛과 열이 퍼지는 셈{spi}')}으로 달마다의 기온을 얻고, 기온에서 기압과 바람을, 바람이 나르는 물기에서 비를 얻었습니다. 땅의 색은 ${cite('기온과 비로 기후를 나누는 쾨펜의 식{pee}')}으로 정했습니다. 지구의 하루와 기울기는 ${cite('자료표{sht}')}를 따랐습니다.</p><ol>@SRC</ol><p class="ofn">2027년 1월 2일에 모두 열어 읽었습니다.</p></section></div>`;
 const miss=Object.keys(SRC).filter(k=>!no.includes(k));if(miss.length)throw Error('planet: 부르지 않은 출처 '+miss.join(' '));
 const body=`<link rel="stylesheet" href="planet.css"><div class="pn" data-mode="land" data-cfg='${JSON.stringify(cfg).replace(/'/g,'&#39;')}'>
<div class="pst0">${stage}${left}${right}</div>${base.replace('@SRC',()=>no.map((k,i)=>`<li id="ps${i+1}"><a href="${esc(SRC[k][1])}">${esc(SRC[k][0])}</a></li>`).join(''))}<p class="vh" role="status" aria-live="polite"></p></div>`;
 return{here:'planet',url:'make-a-planet',title:'행성 빚기 | 날씨위키',og:'planet-og.jpg',cls:'pnp',js:'<script src="planet-sim.js" defer></script><script src="planet.js" defer></script>',desc:'하루의 길이, 기울기, 바다의 크기를 돌리고 손으로 산을 세워 나만의 행성을 만듭니다. 바람과 비를 그 자리에서 셈해 사막과 숲이 달라집니다.',body}}
