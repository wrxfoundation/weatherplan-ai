// 2100년의 일기예보(forecast-2100): 내 고장의 실제 하루에 세기말까지의 기온 상승폭을 더해 네 세상을 나란히 보여 준다.
// 날마다의 값과 곳마다의 계절 · 세는 날은 tools/make-future2100.py 가 만든다. 셈은 future2100.js 의 F2 한 벌을 빌드와 화면이 같이 쓴다.
// 없는 출처를 부르거나 부르지 않은 출처가 있으면 빌드가 멈춘다. 그림(img/f21-*)은 힉스필드로 같은 자리를 여섯 번 그린 상상도이다.
import fs from'node:fs';import{D,CHK,PLACES}from'./future2100-data.mjs';
const rd=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8'),F2=new Function(rd('./future2100.js')+';return F2')(),DAYS=JSON.parse(rd('./future2100-days.json'));
const SRC={
 k26:['기상청, 500m로 나눈 기후변화 전망 (2026년 7월)','https://www.kma.go.kr/kma/flexer/html/press/2026/07/09/ATC202607091424182_4f1b1311-0470-4f3e-9ca0-0b324bec9ddd.hwp.files/Sections1.html'],
 obs:['기상청 날씨누리, 지난 관측 자료','https://www.weather.go.kr/w/weather/land/past-obs/obs-by-element.do'],
 ipcc:['기후변화에 관한 정부 간 협의체, 제6차 평가보고서 낱말 풀이','https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_AnnexVII.pdf'],
 uu:['위트레흐트대학교, 새 배출 시나리오의 맨 위와 맨 아래가 바뀌었다 (2026년 5월)','https://www.uu.nl/en/news/new-global-emission-scenarios-changes-in-the-highest-and-lowest-scenarios'],
 eu:['유럽연합 집행위원회, 기후 시나리오에 대해 알아야 할 다섯 가지 (2026년 6월)','https://climate.ec.europa.eu/news-other-reads/news/5-things-you-should-know-about-climate-scenarios-2026-06-05_en'],
 sea:['기상청, 계절 시작일을 정하는 법 (2021년 3월)','https://www.kma.go.kr/kma/flexer/html/press/2021/03/25/ATC202103250932093_863521e7-fd31-4f26-bfce-04a9e14ffb33.hwp.files/Sections1.html'],
 k22:['기상청, 열일곱 시도의 기후변화 전망 (2022년 12월)','https://www.kma.go.kr/kma/flexer/html/press/2022/12/28/ATC202212280914493_2126e065-9ff5-4605-afa0-5ca35e16a08d.hwp.files/Sections1.html'],
 rep:['환경부 · 기상청, 한국 기후위기 평가보고서 2025','https://www.kma.go.kr/kma/flexer/html/press/2025/09/18/ATC202509180917262_1084c563-5577-4c4d-8be6-2ee6ffe84882.hwp.files/Sections1.html'],
 wb:['세계은행 기후변화 지식 창구, 한국의 기온 전망 자료','https://cckpapi.worldbank.org/cckp/v1/cmip6-x0.25_climatology_tas_anomaly_annual_2080-2099_median,p10,p90_ssp126,ssp245,ssp370,ssp585_ensemble_all_mean/KOR?_format=json'],
 wbd:['세계은행, 기후 자료 설명서','https://worldbank.github.io/climateknowledgeportal/README.html'],
 jccr:['김진욱 외, 남한상세 기후변화 시나리오와 온난화 수준별 전망 (2023)','https://jccr.re.kr/xml/37747/37747.pdf'],
 mon:['허지나 외, 한반도의 평균 기온 변화 (2024)','https://j-komes.or.kr/xml/40782/40782.pdf']};
const NM=['요즘','크게 줄인 길','가운데 길','많이 내보낸 길'],SSP=['','SSP1-2.6','SSP2-4.5','SSP3-7.0'],UP=D.map(v=>Math.round(v*10));
const PIC={snow:'눈 덮인 마을과 잎 없는 느티나무',bare:'마른 풀밭과 잎 없는 느티나무',spring:'연둣빛 새잎이 돋은 느티나무와 분홍 꽃',green:'푸른 잎이 무성한 느티나무',hot:'누렇게 마른 풀과 뜨거운 햇빛 아래의 느티나무',autumn:'주황빛으로 물든 느티나무와 누런 논'};
export const IMGS=['f21-cover',...Object.keys(PIC).map(k=>'f21-'+k)];
export const FILES=['future2100.js','future2100.css','future2100-days.json'];
// 견줄 셈: 길마다 누가 셈한 몇 도인지. g 는 모델 열 가운데 여덟이 드는 폭
const OT=[['크게 줄인 길','SSP1-2.6',[['기상청',2.3,,'k26'],['한국 기후위기 평가보고서',2.3,,'rep'],['세계은행, 서른 개쯤의 모델',1.7,[.9,2.5],'wb']]],['가운데 길','SSP2-4.5',[['기상청',3.6,,'k26'],['세계은행, 서른 개쯤의 모델',2.7,[1.9,3.3],'wb']]],['많이 내보낸 길','SSP3-7.0',[['기상청',5.4,,'k26'],['세계은행, 서른 개쯤의 모델',3.4,[2.4,4.9],'wb']]],['예전의 맨 위 길','SSP5-8.5',[['기상청',6.4,,'k26'],['한국 기후위기 평가보고서',7,,'rep'],['세계은행, 서른 개쯤의 모델',4.9,[3.1,6.8],'wb']]]];
const bar=s=>{const L=F2.span(s),seg=[];s.forEach((v,i)=>{if(v===null)return;const a=v,b=v+L[i];if(b<=365)seg.push([i,a,b,1]);else seg.push([i,a,365,365-a>=b-365],[i,0,b-365,365-a<b-365])});return seg.sort((a,b)=>a[1]-b[1]).map(([i,a,b,t])=>{const w=(b-a)/3.65;return w<=0?'':`<i class="s${i}" style="width:${w.toFixed(3)}%">${t&&w>7?`<span>${w>13?F2.SN[i]+' ':''}${L[i]}</span>`:''}</i>`}).join('')};
const win=s=>F2.span(s)[3];

export function forecast2100({L,ico,esc,docs}){
 const no=[],cite=h=>h.replace(/([^\s>]*)\{([a-z0-9]+)\}([가-힣.,」]*)/g,(m,w,k,z)=>{if(!SRC[k])throw Error('future2100: 없는 출처 '+k);let i=no.indexOf(k);if(i<0)i=no.push(k)-1;return`<span class="y-nb">${w}<sup><a href="#fs${i+1}" aria-label="출처 ${i+1}">${i+1}</a></sup>${z}</span>`});
 const p=PLACES[0],k=F2.doy(8,1),d=F2.dec(DAYS[p.st]),l=F2.day(d,k),yr=F2.usual(l),o=l.find(v=>v.y===yr),cv=F2.curve(d),s=F2.say(k);
 const cols=UP.map((u,i)=>{const[b,g]=F2.season(p.s[i],k),n=F2.pic(b,o,u,k);return`<article data-v="${i}" class="c${i}"><div class="y-im" data-p="${n}" style="--i:${i}"><img src="img/f21-${n}-800.webp" alt="" decoding="async"></div><div class="y-tp"><h2>${NM[i]}<small>${i?`+${D[i].toFixed(1)}도`:'2000~2019년'}</small></h2><p class="y-se">${F2.SN[b]} <span>${g}일째</span></p><p class="y-hi">${F2.t(o.x+u)}<small>도</small></p><p class="y-lo">아침 <b>${F2.t(o.n+u)}도</b></p></div><p class="y-say"><i>${NM[i]}</i>${F2.words(o,u,u?F2.twin(cv,k,u):0).join(' ')}</p></article>`}).join('');
 const lanes=UP.map((u,i)=>`<div class="y-ln c${i}" data-l="${i}"><span>${NM[i]}</span><div class="y-tr"></div><b class="y-ct"></b></div>`).join('');
 const cal=UP.map((u,i)=>`<div class="y-cr"><span>${NM[i]}</span><div class="y-cb" data-c="${i}" data-k="${p.st}">${bar(p.s[i])}</div></div>`).join('');
 const CNT=[['h','폭염일','낮에 33도 이상인 날'],['t','열대야','밤에도 25도 아래로 내려가지 않은 날'],['f','영하의 아침','아침 기온이 0도 아래인 날']];
 const cnt=CNT.map(([q,t,x])=>{const m=Math.max(...p[q],1);return`<div><h3>${t}</h3><p>${x}</p>${p[q].map((v,i)=>`<div class="y-br c${i}" data-n="${q}${i}"><span>${NM[i]}</span><div><i style="width:${(v/m*100).toFixed(1)}%"></i></div><b>${v.toFixed(1)}일</b></div>`).join('')}</div>`}).join('');
 const MT=[['h','폭염일',120],['t','열대야',110],['f','영하의 아침',125],['w','겨울 길이',120]];
 const nt=PLACES.map((q,i)=>`<tr><th scope="row"><button type="button" data-g="${i}">${q.n}</button></th>${UP.map((u,j)=>`<td>${MT.map(([m,,x])=>{const v=m==='w'?win(q.s[j]):q[m][j];return`<span class="m-${m}" style="--p:${Math.round(Math.min(1,v/x)*100)}%">${m==='w'?v:Math.round(v)}</span>`}).join('')}</td>`).join('')}</tr>`).join('');
 const ot=OT.map(([a,b,r],i)=>`<div class="y-og c${i+1}"><h3>${a}<small>${b}</small></h3>${r.map(([w,u,g,c])=>`<div class="y-or" data-u="${u}"${g?` data-g="${g}"`:''}><span>${cite(`${w}{${c}}`)}</span><em>+${u.toFixed(1)}도${g?` <small>(${g[0].toFixed(1)}~${g[1].toFixed(1)})</small>`:''}</em><div class="y-ob"></div><b class="y-ov"></b></div>`).join('')}</div>`).join('');
 const RD=[['korea-calendar-2100','계절 달력이 이렇게 바뀐 까닭'],['forecast-for-2050','방송국들이 2050년 예보를 미리 해 본 적이 있다'],['spring-flowers-2090','봄꽃은 언제 필까'],['sleep-2099','더운 밤은 잠을 얼마나 가져갈까'],['apple-map-2070','사과밭은 어디로 올라갈까'],['typhoon-2100','태풍은 어떻게 달라질까']].filter(([g])=>docs.get(g));
 const read=RD.length?`<section><h2>앞으로의 날씨, 더 읽기</h2><ul class="y-rd">${RD.map(([g,t])=>{const x=docs.get(g);return`<li><a href="${L(g)}"><img src="img/${x.img}-800.webp" width="800" height="600" alt="" loading="lazy" decoding="async"><b>${esc(x.title)}</b><span>${t}</span></a></li>`}).join('')}</ul></section>`:'';
 const MN=[1,3,5,7,9,11].map(m=>`<i style="left:${(F2.doy(m,1)/3.65).toFixed(2)}%">${m}월</i>`).join('');
 const Q=[['t','오늘'],[F2.doy(4,5),'식목일'],[F2.doy(5,5),'어린이날'],[F2.doy(8,1),'한여름'],[F2.doy(10,9),'한글날'],[F2.doy(12,25),'성탄절']];
 const data={st:p.st,nm:NM,up:UP,days:DAYS[p.st],pl:PLACES.map(q=>({n:q.n,st:q.st,s:q.s,h:q.h,t:q.t,f:q.f,...(q.n==='세종'?{b:'대전'}:{})})),bar:PLACES.map(q=>q.s.map(bar))};
 const top=`<header class="y-h"><div><h1>2100년의 일기예보</h1><p>그날 날씨를 맞히는 예보가 아닙니다. <b>실제로 있었던 하루</b>에 세기말까지 오를 기온을 더해, 같은 날이 얼마나 달라지는지 견줍니다.</p></div>
<div class="y-ctl"><label class="y-pk"><span class="vh">내 고장</span><select id="y-pl">${PLACES.map((q,i)=>`<option value="${i}">${q.n}</option>`).join('')}</select></label><div class="y-da"><button type="button" data-s="-1" aria-label="하루 전">${ico('next')}</button><b class="y-dt">${s}</b><button type="button" data-s="1" aria-label="하루 뒤">${ico('next')}</button></div><div class="chips y-q">${Q.map(([v,t])=>`<button type="button" data-q="${v}" aria-pressed="${v===k}">${t}</button>`).join('')}</div></div></header><p class="y-er" role="alert" hidden>그 고장의 자료를 받지 못했습니다. 잠시 뒤에 다시 골라 주세요.</p>`;
 const vw=`<div class="y-vw" role="group" aria-label="같은 날, 네 가지 세상">${cols}</div>
<div class="y-src"><p><b>${yr}년 ${s}</b> ${p.n}에서 실제로 잰 날씨입니다.</p><button type="button" class="btn" data-r>${ico('again')}다른 해 뽑기</button></div>`;
 const body=`<link rel="stylesheet" href="future2100.css"><div class="wrap y21">${top}
${vw}
<section class="y-cl"><h2>달력을 밀어 날짜를 옮겨 보세요</h2><div class="y-cw">${cal}<div class="y-ov2"><div class="y-nd" aria-hidden="true"></div><input type="range" id="y-rg" min="0" max="364" value="${k}" aria-label="날짜" aria-valuetext="${s}"></div><div class="y-mn" aria-hidden="true">${MN}</div></div>
<p class="y-nt1">칸 안의 숫자는 <span data-nm>${p.n}</span>의 계절이 이어지는 날수입니다. 기상청이 계절을 나누는 기온, 그러니까 5도와 20도를 ${cite('썼습니다{sea}.')}</p></section>
<section><h2><span data-nm>${p.n}</span>의 <span data-dd>${s}</span>, 스무 해를 한꺼번에</h2><p>점 하나가 한 해의 낮 최고기온입니다. 진한 점이 위에서 보고 있는 해입니다. 하루의 날씨는 이만큼 들쭉날쭉해서, 2100년의 그날이 어느 점일지는 아무도 모릅니다. 전망이 말해 주는 것은 점 무리가 통째로 얼마나 옮겨 가는가입니다.</p><div class="y-dots"><div class="y-ln y-hd"><span></span><div></div><b class="y-kh"></b></div>${lanes}<div class="y-ln y-al"><span></span><div class="y-ax"></div><b></b></div></div></section>
<section><h2><span data-nm>${p.n}</span>의 한 해를 세어 보면</h2><div class="y-cn">${cnt}</div></section>
<section><h2>같은 하루를 다른 계산에 넣으면</h2><p>상승폭은 누가 셈했는지에 따라 다릅니다. 그해 그날의 낮 기온 <b class="y-o0">${F2.t(o.x)}도</b>에 저마다의 값을 더했습니다. 막대는 모델 열 가운데 여덟이 드는 폭입니다.</p><div class="y-ot">${ot}</div>
<div class="y-tw"><p>기상청은 영국의 지구 모델 하나(UKESM1)를 지역 모델 다섯으로 잘게 ${cite('나누어{jccr}')} 셈했고, 세계은행 자료는 서른 개쯤 되는 모델을 모은 ${cite('것입니다{wbd}.')} 견주는 기준 기간도 기상청은 2000~2019년, 세계은행은 1995~2014년으로 다릅니다. 평가보고서의 값은 한반도 전체의 평균입니다.</p><p>맨 아래의 예전 맨 위 길은 이제 덜 쓰입니다. 2026년에 연구자들이 시나리오를 새로 짜면서, 이만큼 내보내는 세상은 더는 그럴듯하지 않다고 보고 ${cite('뺐기 때문입니다{eu}.')} 최근 몇 해의 배출은 대체로 가운데 길을 ${cite('따라왔습니다{uu}.')} 그래도 새로 정한 맨 위 길 역시 지구가 산업화 이전보다 3.5도쯤 더워지고, 4도를 넘을 가능성도 ${cite('남아 있습니다{uu}.')}</p></div></section>
<section><h2>스물한 곳을 한 장에</h2><div class="chips y-mt">${MT.map(([m,t],i)=>`<button type="button" data-m="${m}" aria-pressed="${!i}">${t}</button>`).join('')}</div><div class="y-nt" data-t="h"><table><thead><tr><th scope="col">곳</th>${NM.map(n=>`<th scope="col">${n}</th>`).join('')}</tr></thead><tbody>${nt}</tbody></table></div><p class="y-nt1">한 해 평균 날수입니다. 겨울 길이가 0이면 일평균기온이 5도 아래로 이어지는 철이 사라졌다는 뜻입니다. 곳의 이름을 누르면 위의 화면이 그곳으로 바뀝니다.</p></section>
<section><h2>일기예보와 기후 전망은 묻는 것이 다릅니다</h2><div class="y-2c"><div><h3>일기예보</h3><dl><dt>어디서 시작하나</dt><dd>지금 이 순간의 하늘</dd><dt>무엇을 답하나</dt><dd>내일, 모레 그곳에 비가 올지</dd><dt>언제 맞춰 보나</dt><dd>그날이 지나면 바로</dd></dl></div><div><h3>기후 전망</h3><dl><dt>어디서 시작하나</dt><dd>온실가스를 얼마나 내보낼지에 대한 가정</dd><dt>무엇을 답하나</dt><dd>그 가정대로라면 스무 해 평균이 어디로 가는지</dd><dt>언제 맞춰 보나</dt><dd>가정이 이루어지지 않으면 맞춰 볼 수 없음</dd></dl></div></div><p>그래서 기후를 다루는 국제기구는 예측과 전망을 다른 낱말로 나눕니다. 전망은 앞으로의 배출과 사회에 대한 가정에 기대고, 그 가정은 이루어질 수도 아닐 수도 ${cite('있다고 적었습니다{ipcc}.')}</p></section>
${read}
<section class="y-es"><h2>이렇게 셈했습니다</h2>
<p>재료는 기상청이 2000년부터 2019년까지 스무 지점에서 날마다 잰 최고기온, 최저기온, ${cite('강수량입니다{obs}.')} 거기에 기상청이 2026년 7월에 낸 남한 평균 ${cite('상승폭{k26}')} +2.3도, +3.6도, +5.4도를 그대로 더했습니다. 모두 2081~2100년의 평균이라, 「2100년」은 그 무렵을 가리키는 말입니다.</p>
<p>한 해 평균값을 여름에도 겨울에도 똑같이 더한 것은 줄여서 셈한 것입니다. 모델 열여덟 개를 모은 연구에서도 달마다의 상승폭은 가장 높은 길에서 5.7도에서 6.9도 사이로 크게 벌어지지 ${cite('않았습니다{mon}.')}</p>
<p>이 셈이 얼추 맞는지는 기상청이 따로 낸 ${cite('시도별 전망{k22}과')} 견주어 보았습니다. 일곱 대도시에서 폭염일은 기상청 전망이 평균 ${CHK[0]}일(크게 줄인 길)과 ${CHK[1]}일(예전의 맨 위 길) 늘고, 이 셈은 ${CHK[4]}일과 ${CHK[5]}일 늘었습니다. 열대야는 ${CHK[2]}일과 ${CHK[3]}일에 ${CHK[6]}일과 ${CHK[7]}일로, 대체로 조금 적게 나옵니다. 기상청 전망에서도 한 해 가장 더운 날의 기온은 평균보다 더 많이 ${cite('오릅니다{k26}.')}</p>
<p>비는 옮겨 셈하지 않았습니다. 세기말 강수량은 4~15%쯤 느는 것으로 ${cite('전망되지만{k26},')} 어느 날에 더 올지는 더하기로 알 수 없습니다. 세종은 2000년대의 관측이 없어 가까운 대전의 값을 빌렸습니다. 그림은 계절과 기온에 맞춰 고른 상상도이고, 눈이 왔다는 뜻은 아닙니다.</p>
<ol>@SRC</ol><p class="y-fn">2027년 1월 2일에 모두 열어 읽었습니다.</p></section>
<p class="vh" role="status" aria-live="polite"></p><script type="application/json" id="y21-d">${JSON.stringify(data).replace(/</g,'\\u003c')}</script></div>`;
 const miss=Object.keys(SRC).filter(q=>!no.includes(q));if(miss.length)throw Error('future2100: 부르지 않은 출처 '+miss.join(' '));
 return{here:'future',url:'forecast-2100',title:'2100년의 일기예보 | 날씨위키',og:'f21-cover-og.jpg',cls:'y21p',js:'<script src="future2100.js" defer></script>',desc:'내 고장과 날짜를 고르면 실제로 있었던 그날의 날씨에 세기말까지의 기온 상승폭을 더해, 온실가스를 줄인 세상과 많이 내보낸 세상을 나란히 보여 줍니다. 맞히는 예보가 아니라 견주어 보는 셈입니다.',body:body.replace('@SRC',()=>no.map((q,i)=>`<li id="fs${i+1}"><a href="${esc(SRC[q][1])}">${esc(SRC[q][0])}</a></li>`).join(''))}}
