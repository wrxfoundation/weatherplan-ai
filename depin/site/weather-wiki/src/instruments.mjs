// 「날씨를 재는 기구」: 재는 높이(#height) · 기상(#met) · 실외(#out) · 실내(#in) · 젖은 온도계(#wetdry) · 집에서 재기(#home) · 이야기(#story)
// 숫자는 모두 SRC 의 쪽을 열어 읽고 적었다. 문장 속 {열쇠} 가 출처 번호가 된다. 없는 출처나 부르지 않은 출처가 있으면 build 가 멈춘다
// 기구를 만드는 회사와 상품 이름은 적지 않는다
const READ='2026년 12월 28일',K='https://www.kma.go.kr/kma/biz/',P='https://data.kma.go.kr/resources/images/publication/';
const SRC={
 sfc:['기상청: 지상기상관측지침 (2026년 3월, PDF)',P+'%EC%A7%80%EC%83%81%EA%B8%B0%EC%83%81%EA%B4%80%EC%B8%A1%EC%A7%80%EC%B9%A8(2026.3.).pdf'],
 up:['기상청: 고층기상관측 업무',K+'observation03.jsp'],
 sat:['기상청: 위성기상관측 업무',K+'observation04.jsp'],
 rad:['기상청: 기상레이더관측 업무',K+'observation05.jsp'],
 argo:['국제 아르고 계획: 아르고 뜰개','https://argo.ucsd.edu/about/'],
 wet:['미국 기상청: 젖은 온도로 상대습도 셈하기 (PDF)','https://www.weather.gov/media/epz/wxcalc/rhTdFromWetBulb.pdf'],
 wbgt:['미국 기상청: 습구흑구온도','https://www.weather.gov/tsa/wbgt'],
 beta:['학술지 『한국입자에어로졸학회지』: 서울 미세먼지 실시간 측정 (2019)','https://koreascience.kr/article/JAKO201924750736414.pdf'],
 keco:['한국환경공단: 미세먼지 간이측정기 성능인증 (PDF)','https://www.keco.or.kr/doc/group/research0101_add19.pdf'],
 seoul:['서울특별시: 다중이용시설 실내공기질 측정','https://news.seoul.go.kr/env/public-indoor']};
// [띠, 높이, 이름, 무엇을 하나, 출처, 이을 문서]
const LADDER=[
 ['space','36,000km','기상위성','늘 같은 자리에 떠서 지구 전체는 10분마다, 한반도 둘레는 2분마다 찍습니다.','sat',''],
 ['high','35km','라디오존데','풍선에 매달려 올라가며 기온과 습도, 기압, 바람을 전파로 불러 줍니다.','up','radiosonde'],
 ['high','10km까지','라디오미터','공기가 스스로 내는 약한 전파를 땅에서 들어 높이마다 기온과 습도를 알아냅니다.','up',''],
 ['air','7.5km까지','운고계','레이저를 곧장 위로 쏘아, 구름에 맞고 돌아온 시간으로 구름 바닥의 높이를 잽니다.','sfc',''],
 ['air','5km까지','연직바람관측장비','전파를 위로 쏘아 바람에 흔들려 돌아오는 메아리로 높이마다 바람을 읽습니다.','up',''],
 ['low','10m','풍향풍속계','둘레 장애물 높이의 10배 넘게 떨어진 곳에 세우고, 10분 동안의 평균을 냅니다.','sfc','punggidae'],
 ['low','1.5m','온도계와 습도계','땅의 열을 피하고 사람 키에 가까운 높이입니다. 햇볕을 막는 통 안에 넣습니다.','sfc','stevenson-screen'],
 ['low','0.5~1m','강수량계','빗물이 튀어 들지 않을 만큼 높고, 바람에 비가 날리지 않을 만큼 낮게 둡니다.','sfc','cheugugi'],
 ['soil','땅속 5m까지','지중온도계','5cm부터 5m까지 여러 깊이에 묻습니다. 깊을수록 계절이 늦게 닿습니다.','sfc',''],
 ['sea','바다 밑 2,000m','아르고 뜰개','1,000m 깊이에서 떠다니다가 열흘에 한 번 2,000m까지 내려간 뒤 떠오르며 수온과 염분을 잽니다.','argo','']];
// [재는 것, 기구와 원리, 놓는 자리, 허용하는 어긋남이나 덧붙일 말, 출처, 이을 문서]
const SETS=[
 ['met','기상','관측소의 잔디밭에서','기상 관측소는 어디서 재도 견줄 수 있게 자리와 높이, 어긋나도 되는 폭까지 정해 둡니다.',['재는 것','무엇으로 어떻게','놓는 자리','허용하는 어긋남'],[
  ['기온','백금 저항 온도계. 금속은 더우면 전기가 덜 통하는 것을 씁니다','햇볕을 막고 바람을 통하게 한 통 안, 땅에서 1.2~2m','0.3도','sfc','stevenson-screen'],
  ['습도','얇은 막. 물기를 먹으면 전기를 담는 힘이 달라집니다','온도계와 같은 통 안','','sfc','hair-hygrometer'],
  ['바람','도는 컵과 꼬리 날개, 또는 소리의 빠르기','땅에서 10m. 옥상이면 바닥에서 7m 이상','방향 5도, 세기 초속 0.5m','sfc','punggidae'],
  ['비와 눈','통에 모인 무게를 잽니다. 물이 차면 기우는 작은 시소를 쓰기도 합니다','무게식은 1m 안팎, 시소식은 50~70cm','10mm보다 적을 때 0.1mm','sfc','cheugugi'],
  ['쌓인 눈','레이저로 눈까지의 거리를 재어 셈합니다','그늘진 곳을 피해 건물에서 떨어진 곳','0.5cm','sfc',''],
  ['해가 난 시간','거울이 돌며 해에서 곧장 오는 빛을 찾습니다','해가 5도 넘게 떴을 때 그늘지지 않는 곳','하루에 10분','sfc','sunshine-recorder'],
  ['보이는 거리','빛을 쏘아 안개와 먼지에 흩어지는 양을 봅니다','땅에서 1.5m, 북쪽을 보게','10km보다 가까울 때 10%','sfc','']]],
 ['out','실외','길과 일터, 마당에서','사람이 볕과 먼지 속에 서 있는 자리의 값은 관측소의 값과 다릅니다. 그래서 다른 기구가 필요합니다.',['재는 것','무엇으로 어떻게','놓는 자리','알아 둘 것'],[
  ['몸이 받는 더위','검은 공 온도계, 젖은 온도계, 보통 온도계 셋을 함께 씁니다','일하거나 운동하는 볕 아래 그 자리','기온과 습도만 보는 열지수와 달리 햇볕과 바람까지 셉니다','wbgt','wbgt-globe'],
  ['미세먼지','나라의 측정소는 먼지를 모은 필터에 베타선을 쏘아 약해진 만큼을 봅니다','도시와 길가의 측정소','값이 비싼 장비라 촘촘히 두기 어렵습니다','beta',''],
  ['내 곁의 미세먼지','작은 측정기는 빛이 먼지에 부딪혀 흩어지는 양을 봅니다','사는 곳 가까이','성능인증 1등급은 정확도를 비롯한 다섯 가지 시험을 모두 넘은 것입니다. 인증은 5년 안에 끝납니다','keco',''],
  ['길바닥','빛을 쏘아 온도와 함께 마름, 젖음, 눈, 얼음을 가립니다','길 위쪽에 매달아 닿지 않고','온도는 0.8도 안에서 맞습니다','sfc',''],
  ['다가오는 비','레이더. 빗방울에 맞고 돌아온 전파를 읽습니다','기상청의 큰 레이더 17곳, 작은 레이더 9곳','비가 어디서 얼마나 세게 오는지, 어디로 가는지 알아냅니다','rad','weather-radar']]],
 ['in','실내','방과 교실, 지하철역에서','사람이 많이 모이는 곳의 공기는 나라가 정한 방법으로 잽니다. 가운데 자리의 바닥에서 1.2~1.5m, 환기구에서 되도록 먼 곳입니다.',['재는 것','무엇으로 어떻게','어떤 값인가','알아 둘 것'],[
  ['이산화탄소','적외선을 빨아들이는 성질을 씁니다','사람의 날숨에서 나옵니다','창문을 열 때를 알려 주는 값입니다','seoul',''],
  ['일산화탄소','이산화탄소와 다른 적외선을 씁니다','불이 덜 탈 때 나옵니다','색도 냄새도 없습니다. 예전 탄광에서는 새가 대신 알려 주었습니다','seoul','mine-canary'],
  ['라돈','라돈이 내는 알파입자가 필름에 남긴 자국을 셉니다','오래 두고 평균을 냅니다','한 번 재고 끝낼 값이 아닙니다','seoul','radon-house-1984'],
  ['미세먼지','거름종이로 공기를 거르고 늘어난 무게를 잽니다','바깥 먼지가 들어오거나 안에서 생깁니다','집에서 쓰는 측정기는 빛이 흩어지는 양으로 어림합니다','seoul',''],
  ['폼알데하이드','약을 바른 통에 공기를 모아 실험실에서 가려냅니다','가구와 벽, 바닥에서 나옵니다','그 자리에서 바로 숫자가 나오는 방법이 아닙니다','seoul',''],
  ['곰팡이','공기를 영양분 위에 부딪히게 한 뒤 길러서 무리를 셉니다','축축한 곳에 많습니다','습도계가 먼저 알려 주는 셈입니다','seoul','']]]];
const HOME=[
 ['해가 닿지 않는 벽에','볕이 든 온도계는 공기가 아니라 햇볕을 잽니다. 백엽상을 희게 칠하고 문을 북쪽으로 낸 까닭입니다.','sfc','sun0'],
 ['앉은 사람의 얼굴 높이에','실내공기를 재는 정해진 높이가 바닥에서 1.2~1.5m입니다. 바닥과 천장 가까이는 온도가 다릅니다.','seoul','man'],
 ['창문과 환기구에서 멀리','찬 바람이 스치는 자리에서는 방이 아니라 바람을 잽니다. 급기구와 배기구에서도 되도록 떨어뜨립니다.','seoul','wind'],
 ['가끔 다른 것과 견주어서','관측소의 온도계와 습도계도 3년마다 검정을 다시 받습니다. 집에서는 두 개를 나란히 두고 하룻밤 뒤에 견주어 보세요.','sfc','scale']];
const TALES=['stevenson-screen','hair-hygrometer','punggidae','cheugugi','barometer','sunshine-recorder','radiosonde','weather-radar','wbgt-globe','mine-canary'];
// 마른 온도 t, 젖은 온도 w 에서 상대습도(%). SRC.wet 의 식, 기압 1013hPa. instruments.js 와 같은 식이다
export const rh=(t,w)=>{const s=x=>6.112*Math.exp(17.67*x/(x+243.5));return Math.max(0,Math.min(100,(s(w)-1013*(t-w)*.00066*(1+.00115*w))/s(t)*100))};
const SAY=[[30,'아주 메마른 공기입니다. 빨래가 금방 마르고 목이 칼칼해집니다.'],[50,'조금 메마른 공기입니다. 물이 잘 말라 젖은 쪽이 뚝 떨어졌습니다.'],[70,'메마르지도 축축하지도 않은 공기입니다.'],[95,'축축한 공기입니다. 물이 잘 마르지 않아 두 온도가 가까워졌습니다.'],[101,'공기가 물기로 가득 찼습니다. 더는 마르지 않아 두 온도가 같아집니다. 안개 속이 이렇습니다.']];
export function instruments({L,ico,esc,docs,has}){
 const no=[],num=h=>h.replace(/\{([a-z0-9]+)\}/g,(m,k)=>{if(!SRC[k])throw Error('instruments: 없는 출처 '+k);let i=no.indexOf(k);if(i<0)i=no.push(k)-1;return`<sup><a href="#s${i+1}" aria-label="출처 ${i+1}">${i+1}</a></sup>`}),ref=k=>`{${k}}`;
 const pic=(n,s,a,e='loading="lazy" ')=>`<img src="img/${n}-1600.webp" srcset="img/${n}-800.webp 800w, img/${n}-1600.webp 1600w" sizes="${s}" width="1600" height="1200" alt="${esc(a)}" ${e}decoding="async">`;
 const link=(u,t,i)=>`<a class="ki-ml" href="${u}">${ico(i)}${esc(t)}</a>`,to=(d,t)=>docs.has(d)?`<a href="${L(d)}">${t}</a>`:t;
 const ladder=`<ol class="ki-ld">${LADDER.map(([b,h,t,p,s,d])=>`<li class="${b}"><b>${h}</b><div><h3>${to(d,t)}</h3><p>${esc(p)}${ref(s)}</p></div></li>`).join('')}</ol>`;
 const icon={met:'gauge',out:'sun0',in:'house'};
 const sets=SETS.map(([id,k,sub,p,hd,rows])=>`<section class="ki-se" id="${id}"><h2>${ico(icon[id])}${k}<small>${sub}</small></h2><p class="ki-ls">${esc(p)}${ref(id==='met'?'sfc':id==='out'?'wbgt':'seoul')}</p>
<table class="ki-t"><thead><tr>${hd.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(([a,b,c,e,s,d])=>`<tr><th scope="row">${to(d,a)}</th><td data-l="${hd[1]}"><span>${esc(b)}${ref(s)}</span></td><td data-l="${hd[2]}">${esc(c)}</td><td data-l="${hd[3]}">${esc(e)||'<span class="ki-no">확인하지 못함</span>'}</td></tr>`).join('')}</tbody></table>${id==='met'?`<p class="fine">우리나라 자동기상관측장비의 표준규격입니다. 관측소의 온도계, 습도계, 기압계, 풍향풍속계, 강수량계는 3년, 일조계와 적설계는 5년마다 검정을 다시 받습니다.${ref('sfc')}</p>${has('laws.mjs')?link(L('laws')+'#kr-instrument','기상측기 검정을 정한 법','scale'):''}`:id==='out'&&has('laws.mjs')?link(L('laws')+'#kr-heat-31','더운 일터에서 온도를 재라고 한 법','scale'):id==='in'&&has('indoor.mjs')?link(L('indoor')+'#in','실내 날씨 글 모아 보기','house'):''}</section>`).join('\n');
 const T0=26,W0=20,R0=Math.round(rh(T0,W0)),say=SAY.find(x=>R0<x[0])[1],tube=(k,t,v)=>`<div class="ki-tb ${k}" style="--h:${(v/40).toFixed(3)}"><span class="ki-gl"><i></i></span><b><output data-o="${k}">${v}</output>도</b><small>${t}</small></div>`;
 const lab=`<div class="ki-lab" id="wetdry"><div class="ki-lh"><h2>온도계 두 개로 습도를 재는 법</h2><p>온도계 하나는 그냥 두고, 하나는 젖은 천으로 감쌉니다. 물이 마르면서 열을 빼앗아 젖은 쪽이 더 차갑습니다. 공기가 메마를수록 물이 빨리 마르니 두 온도가 더 벌어집니다. 막대를 밀어 보세요.</p></div>
<div class="ki-lg"><div class="ki-th" aria-hidden="true">${tube('dry','마른 온도계',T0)}<span class="ki-gap"><output data-o="d">${T0-W0}</output>도 차이</span>${tube('wet','젖은 온도계',W0)}</div>
<div class="ki-ct"><label class="ki-rg" hidden><span>마른 온도 <output data-o="t">${T0}</output>도</span><input type="range" data-i="t" min="5" max="38" step="1" value="${T0}"></label><label class="ki-rg" hidden><span>젖은 온도 <output data-o="w">${W0}</output>도</span><input type="range" data-i="w" min="0" max="38" step="0.5" value="${W0}"></label>
<p class="ki-big"><b data-o="r">${R0}</b>%<small>이 공기의 상대습도</small></p><p class="ki-say" aria-live="polite">${say}</p></div></div>
<p class="fine">바람이 젖은 온도계에 충분히 닿을 때의 셈입니다. 기압은 1,013헥토파스칼로 두었습니다. 바람이 없으면 젖은 쪽이 덜 내려가 습도가 실제보다 높게 나옵니다.${ref('wet')}</p><script type="application/json" id="kisay">${JSON.stringify(SAY)}</script></div>`;
 const home=`<ol class="ki-hm">${HOME.map(([t,p,s,i])=>`<li>${ico(i)}<h3>${t}</h3><p>${esc(p)}${ref(s)}</p></li>`).join('')}</ol>`;
 const tales=TALES.filter(s=>docs.has(s)),story=`<ul class="ki-st">${tales.map(s=>{const d=docs.get(s);return`<li><a href="${L(s)}"><span class="p">${pic(d.img,'(max-width:640px) 38vw, 220px','')}</span><span class="t"><b>${esc(d.hook)}</b>${esc(d.title)}</span></a></li>`}).join('')}</ul>`;
 const body=num(`<link rel="stylesheet" href="instruments.css"><div class="wrap kit"><header class="ki-hd"><div><h1>날씨를 재는 기구</h1><p>우주의 위성부터 방 안의 습도계까지, 날씨를 숫자로 바꾸는 기구를 한자리에 모았습니다. 무엇으로 재고, 어디에 두고, 얼마나 어긋날 수 있는지를 봅니다.</p><nav class="ki-nv" aria-label="이 쪽의 세 부분">${SETS.map(([id,k,sub])=>`<a href="#${id}">${ico(icon[id])}<b>${k}</b><small>${sub}</small></a>`).join('')}</nav></div><figure>${pic('instruments','(max-width:900px) 100vw, 560px','바닷가 언덕의 관측소. 앞에는 유리구슬 일조계와 강수량계, 하얀 백엽상이 있고 뒤로 바람을 재는 탑과 둥근 레이더가 서 있다. 하늘에는 풍선과 위성이, 바다에는 노란 부표가 보인다','fetchpriority="high" ')}</figure></header>
<section class="ki-se" id="height"><h2>얼마나 높은 데서 재나</h2><p class="ki-ls">날씨는 땅에서만 생기지 않습니다. 위로는 우주, 아래로는 바다 깊은 곳까지 기구가 놓여 있습니다.</p>
${ladder}
<p class="fine">칸의 간격은 실제 높이에 맞추지 않았습니다.</p></section>
${sets}
${lab}
<section class="ki-se" id="home"><h2>집에서 잴 때 두는 자리</h2>${home}</section>
<section class="ki-se" id="story"><h2>기구에 얽힌 이야기</h2>${story}</section>
<div class="ki-go">${has('industry.mjs')?link(L('industry')+'#gate','산업이 멈추는 기준값','gauge'):''}${link(L('docs'),'글 모두 보기','list')}</div>
`);
 const un=Object.keys(SRC).filter(k=>!no.includes(k));if(un.length)throw Error('instruments: 부르지 않은 출처 '+un.join(' '));
 return{here:'topics',url:'instruments',title:'날씨를 재는 기구 | 날씨위키',og:'instruments-og.jpg',js:'<script src="instruments.js" defer></script>',desc:'위성과 라디오존데, 백엽상, 일조계, 실내 이산화탄소 측정기까지 날씨를 재는 기구를 기상, 실외, 실내로 나누어 원리와 놓는 자리를 풀이합니다.',
  body:body+`<section class="fine src"><h2>자료</h2><ol>${no.map((k,i)=>`<li id="s${i+1}"><a href="${esc(SRC[k][1])}">${esc(SRC[k][0])}</a></li>`).join('')}</ol><p>${READ}에 열어 읽었습니다. 그림은 상상도입니다.</p></section></div>`}}
