// 날씨 배움터: 들머리(learn) · 유아(learn-play) · 초등(learn-exp) · 청소년(learn-data) · 생각 꺼내기(learn-ask) · 수업 자료실(learn-teach) 여섯 쪽
// 파일: learn.mjs(쪽) · learn-teach.mjs(생각 꺼내기 · 수업 자료실 · 어른용 안내) · learn-data.mjs(글 · 자료) · learn-play.js · learn-exp.js · learn-inq.js · learn-chart.js · learn.css. 이름은 모두 ln- 로 시작한다
// 아이들이 쓰는 쪽이라 이름 · 나이를 묻지 않고, 적은 것은 그 브라우저에만 남으며, 바깥으로 보내는 요청이 없다
import fs from'node:fs';import path from'node:path';import{fileURLToPath}from'node:url';
import{PLAY,EXP,INQ,STDSRC,SEOUL,TAMPERE,FINLEY,CLIM}from'./learn-data.mjs';
import{teachPage,askPage,guide}from'./learn-teach.mjs';
const HERE=path.dirname(fileURLToPath(import.meta.url));
// 소리는 「날씨 소리 듣기」의 파일을 함께 쓴다. 네 파일이 다 있을 때만 소리 놀이가 나온다
const SND=Object.values(PLAY.snd).every(s=>fs.existsSync(path.join(HERE,s[0])))?PLAY.snd:null;
export const learnFiles=['learn.css','learn-chart.js','learn-play.js','learn-exp.js','learn-inq.js','learn-teach.css','learn-teach.js'];
export const learnSounds=SND?Object.values(SND).map(s=>s[0]):[];
export const learnImgs=['ln-play','ln-play-clear','ln-play-rain','ln-play-snow','learn-exp','learn-data',...['umbrella','boots','mittens','scarf','hat','fan','sun','puff','cloud','pin'].map(x=>'ln-'+x),...EXP.map(e=>'ln-e-'+e.id),...['rain','wind','thunder','snow'].map(x=>'ln-s-'+x)];
const CSS='<link rel="stylesheet" href="learn.css"><link rel="stylesheet" href="learn-teach.css">',WHEN={rain:'비 오는 날',snow:'눈 오는 날',sun:'맑은 날',in:'집 안에서'},WHO=['혼자서','어른과 함께'];
const AGE=[['learn-play','유아','3~6세','날씨 놀이터','그림을 눌러 비와 눈과 무지개를 불러요.','ln-play','기와집 마당과 큰 나무, 빨랫줄이 있는 맑은 들판'],['learn-exp','초등','7~12세','집에서 하는 날씨 실험','컵과 병과 솔방울로 재고, 적고, 그래프로 봐요.','learn-exp','창가 책상에 놓인 유리병과 얼음컵, 솔방울, 펼친 공책'],['learn-data','청소년','13~18세','날씨 탐구실','진짜 관측 자료를 만지며 숫자에 속지 않는 법을 익힙니다.','learn-data','노을 진 도시 옥상의 백엽상과 풍속계, 기록지를 펼친 책상']];
const json=o=>JSON.stringify(o).replace(/</g,'\\u003c');
// 나이대마다 이어 볼 쪽과 글. 있는 것만 나온다
const MORE=[
 ['유아','어른이 읽어 주며 함께 보세요',[['that-day','오늘, 그날의 날씨'],['emoji','날씨 이모티콘'],['sounds','날씨 소리 듣기']],['fish-rain','snow-crystals','rainbow','snow-monkey-onsen','snow-carrot']],
 ['초등','실험을 마친 뒤에 이어 가세요',[['forecaster','그날의 예보관'],['trial','날씨 속설 재판'],['lab','날씨 실험실'],['other-bodies','다른 몸으로 겪는 날씨'],['sky-elevator','하늘 엘리베이터'],['words','날씨 단어 사전']],['cheugugi','raindrop-shape','wilson-bentley','petrichor','sailing-stones','ten-clouds']],
 ['청소년','자료와 까닭을 더 깊이 보세요',[['detective','날씨 탐정'],['space-day','우주에서 본 그날'],['forecast-2100','2100년의 일기예보'],['make-a-planet','행성 빚기'],['butterfly','날씨 나비효과'],['money','날씨와 돈']],['ai-forecast','d-day-forecast','michael-fish-1987','cloud-chamber-1911','urban-heat-island','forecast-for-2050']]];
const crumb=(L,t)=>`<p class="crumb"><a href="${L('learn')}">날씨 배움터</a> · ${t}</p>`;
const ages=(L,me)=>`<nav class="ln-ag" aria-label="나이대 바꾸기">${AGE.map(a=>`<a href="${L(a[0])}"${a[0]===me?' aria-current="page"':''}><b>${a[1]}</b> ${a[3]}</a>`).join('')}${[['learn-ask','생각 꺼내기'],['learn-teach','수업 자료']].map(([u,t])=>`<a href="${L(u)}"${u===me?' aria-current="page"':''}><b>${t}</b></a>`).join('')}</nav>`;
const srcs=(l,h='확인한 자료')=>`<div class="ln-src"><h3>${h}</h3><ul>${l.map(([n,u])=>`<li><a href="${u}" rel="noopener">${n}</a></li>`).join('')}</ul></div>`;
const ld=(site,url,name,desc,age,level,more={})=>({'@context':'https://schema.org','@type':'LearningResource',name,description:desc,url:site+'/'+url,inLanguage:'ko',isAccessibleForFree:true,typicalAgeRange:age,educationalLevel:level,...more});

export function learnPage({L,esc,docs,site='',has=()=>false}){
 const D=s=>docs.get(s),desc='유아는 그림을 눌러 날씨를 만들고, 초등학생은 집에서 재고 적고, 청소년은 진짜 관측 자료를 따져 봅니다. 가르치는 분을 위한 지도안과 활동지도 있습니다.';
 return{here:'do',url:'learn',title:'날씨 배움터 | 날씨위키',og:'learn-exp-og.jpg',desc,
 ld:ld(site,'learn','날씨 배움터',desc,'3-18','유아 · 초등 · 중등',{hasPart:AGE.map(a=>({'@type':'LearningResource',name:a[3],url:site+'/'+a[0]}))}),
 body:`${CSS}<div class="wrap ln"><header class="ln-h"><h1>날씨 배움터</h1><p>나이에 맞는 문으로 들어가세요. 누르며 놀고, 재며 적고, 자료로 따집니다.</p></header>
<div class="ln-do">${AGE.map(([u,a,y,t,s,i,alt])=>`<a href="${L(u)}"><img src="img/${i}-800.webp" srcset="img/${i}-800.webp 800w, img/${i}-1600.webp 1600w" sizes="(max-width:760px) 94vw, 400px" width="800" height="600" alt="${alt}"><span><small>${a} · ${y}</small><b>${t}</b>${s}</span></a>`).join('')}</div>
<section class="ln-s"><h2>이어서 볼 것</h2><div class="ln-mo">${MORE.map(([a,s,p,g])=>{const P=p.filter(x=>has(x[0])),G=g.filter(D);return P.length+G.length?`<div><h3>${a}</h3><p>${s}</p>${P.length?`<ul class="ln-mp">${P.map(([u,t])=>`<li><a href="${L(u)}">${t}</a></li>`).join('')}</ul>`:''}${G.length?`<ul>${G.map(x=>`<li><a href="${L(x)}">${esc(D(x).title)}</a></li>`).join('')}</ul>`:''}</div>`:''}).join('')}</div></section>
<section class="ln-s" id="std"><h2>가르치는 분께</h2><div class="ln-hw3">${[['learn-teach','수업 지도안과 활동지','차시마다 물음과 시간, 아이들이 흔히 가진 생각, 평가 기준표를 적었습니다. 활동지는 따로 인쇄됩니다.'],['learn-ask','생각 꺼내기 물음','가르치기 전에 아이가 무엇을 어떻게 알고 있는지 묻는 열여덟 가지입니다.'],['learn-teach#std','교육과정 표','2019 개정 누리과정과 2022 개정 과학과 성취기준 가운데 날씨와 닿는 것을 원문으로 모았습니다.']].map(([h,t,s])=>{const[u,x]=h.split('#');return`<div><h3><a href="${L(u)}${x?'#'+x:''}">${t}</a></h3><p>${s}</p></div>`}).join('')}</div></section>
<section class="ln-s ln-pv"><h2>아이들이 쓰는 쪽입니다</h2><ul><li>이름, 나이, 학교, 사진을 묻지 않습니다. 가입도 없습니다.</li><li>실험 기록과 적은 글은 지금 쓰는 기기의 브라우저에만 남습니다. 다른 곳으로 보내지 않습니다.</li><li>점수와 순위, 시간 제한이 없습니다.</li><li>어른이 함께해야 하는 실험에는 「어른과 함께」라고 적었습니다.</li></ul></section></div>`}}

export function playPage({L,esc,docs,site=''}){
 const desc='해, 비구름, 바람, 추위를 눌러 마당의 날씨를 바꿔 보세요. 챙길 물건 고르기와 소리 맞히기도 있습니다. 점수와 시간 제한이 없습니다.',P=PLAY;
 return{here:'do',url:'learn-play',title:'날씨 놀이터, 유아 | 날씨위키',og:'ln-play-og.jpg',desc,ld:ld(site,'learn-play','날씨 놀이터',desc,'3-6','유아',{learningResourceType:'놀이'}),js:'<script src="learn-play.js"></script>',
 body:`${CSS}<div class="wrap ln ln-p" id="lnp">${crumb(L,'유아')}${ages(L,'learn-play')}<h1 class="vh">날씨 놀이터</h1>
<section class="ln-mk1" aria-label="날씨 만들기"><div class="ln-sc"><img src="img/ln-play-clear-800.webp" srcset="img/ln-play-clear-800.webp 800w, img/ln-play-clear-1600.webp 1600w" sizes="(max-width:900px) 94vw, 840px" width="800" height="600" alt="큰 나무와 기와집, 빨랫줄과 바람개비가 있는 마당"><canvas aria-hidden="true"></canvas></div>
<div class="ln-side"><div class="ln-cap" aria-live="polite"><p class="ln-big">무엇을 불러 볼까요?</p><p class="ln-gr">그림 단추를 누르면 날씨가 바뀝니다.</p></div>
<div class="ln-on" hidden><div class="ln-k" role="group" aria-label="날씨 부르기">${P.k.map(([k,n,i])=>`<button type="button" data-k="${k}" aria-pressed="${k==='sun'}"><img src="img/ln-${i}.webp" alt="" width="96" height="72">${n}</button>`).join('')}</div>
<ul class="ln-qs">${P.q.map(([k,t])=>`<li data-q="${k}">${t}<span></span></li>`).join('')}</ul>
<div class="ln-tg">${SND?'<button type="button" class="ln-so" aria-pressed="true"><span>소리 켜짐</span></button>':''}<button type="button" class="ln-vo" aria-pressed="false" hidden>말로 읽어 주기</button></div></div></div></section>
<noscript><p class="ln-l">이 놀이는 자바스크립트를 켜야 움직입니다. 아래 「밖에 나가면」은 그대로 쓸 수 있습니다.</p></noscript>
<section class="ln-pk" hidden aria-labelledby="ln-pk"><h2 id="ln-pk">무엇을 챙길까요</h2><div class="ln-pt" role="group" aria-label="날씨 고르기">${P.pack.map(p=>`<button type="button" aria-pressed="false">${p.n}</button>`).join('')}</div>
<div class="ln-pw"><div class="ln-pv1"><p class="ln-pq"></p><div class="ln-bag"></div></div><div><div class="ln-it">${Object.entries(P.item).map(([k,v])=>`<button type="button" data-i="${k}"><img src="img/ln-${k}.webp" alt="" loading="lazy">${v[0]}</button>`).join('')}</div><p class="ln-pa" aria-live="polite"></p><button type="button" class="btn ln-nx" hidden>다음 날씨로</button></div></div></section>
${SND?`<section class="ln-hq" hidden aria-labelledby="ln-hq"><h2 id="ln-hq">무슨 소리일까요</h2><div class="ln-ht"><button type="button" class="ln-hb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15 9a4.200 4.200 0 0 1 0 6M17.500 6.500a8 8 0 0 1 0 11"/></svg><span>소리 듣기</span></button><p class="ln-ha" aria-live="polite">그림을 누르면 그 소리가 나요. 준비되면 「소리 듣기」를 눌러 맞혀 보세요.</p></div>
<div class="ln-hg">${P.ear.map(([k,n])=>`<button type="button" data-e="${k}"><img src="img/ln-s-${k}-800.webp" width="800" height="600" alt="" loading="lazy">${{rain:'빗물',wind:'바람',thunder:'천둥',snow:'눈 밟기'}[k]}</button>`).join('')}</div>
<p class="ln-l">모두 실제 녹음입니다. 녹음한 사람: ${Object.entries(SND).map(([k,s])=>`<a href="${s[3]}" rel="noopener">${{rain:'빗물',wind:'바람',thunder:'천둥',snow:'눈'}[k]}, ${s[2]}</a>`).join(' · ')}</p></section>`:''}
<section class="ln-s"><h2>밖에 나가면</h2><p class="ln-l">화면을 끄고 나가서 하는 여섯 가지입니다. 답을 알려 주기보다 물음을 건네고 기다려 주세요.</p><dl class="ln-od">${P.out.map(([a,b,c])=>`<div><dt>${a}</dt><dd><b>${b}</b>「${c}」</dd></div>`).join('')}</dl>
<p class="ln-wn">천둥이 들리면 놀이를 멈추고 바로 집 안으로 들어갑니다. 마지막 천둥이 들린 뒤 30분은 기다립니다. 해는 맨눈으로 보지 않습니다.</p>${srcs([STDSRC[0],['번개 안전(미국 기상청)','https://www.weather.gov/safety/lightning-tips']])}</section>
<script type="application/json" id="lnp-d">${json({say:P.say,tap:P.tap,item:P.item,pack:P.pack,ear:P.ear,snd:SND&&Object.fromEntries(Object.entries(SND).map(([k,s])=>[k,s.slice(0,2)]))})}</script></div>`}}

// 기록판: 표의 칸이 곧 입력 칸이다
const rec=(e,esc)=>{const r=e.rec,inp=(n,l)=>`<input class="ln-in" name="${n}" type="number" inputmode="${r.neg?'text':'decimal'}" step="any"${r.neg?'':' min="0"'} aria-label="${l}">`;
 if(r.k==='thunder')return`<button type="button" class="btn go ln-tb" hidden>번쩍 (번개를 봤어요)</button><p class="ln-to" aria-live="polite">번개를 보면 단추를 누르고, 소리가 들리면 다시 눌러요. 걸린 초를 3으로 나누면 거리(km)예요.</p>`;
 if(r.k==='color')return`<table class="ln-rt"><thead><tr><th scope="col">우유</th><th scope="col">${r.n}</th></tr></thead><tbody>${r.x.map((x,i)=>`<tr><th scope="row">${x}</th><td><select class="ln-in" name="a${i}" aria-label="${x} 때의 빛깔"><option value="">고르기</option>${r.c.map((c,j)=>`<option value="${j}">${c[0]}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table>`;
 const cols=r.k==='two'?[`그림자(${r.u})`,`기온(${r.u2})`]:r.s?r.s.map(s=>`${s}(${r.u})`):[`${r.n}(${r.u})`];
 return`<table class="ln-rt"><thead><tr><th scope="col">${r.xl||'자리'}</th>${cols.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${r.x.map((x,i)=>`<tr><th scope="row">${x}</th>${cols.map((c,k)=>`<td>${inp('ab'[k]+i,x+' '+c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`};
const stdOf=s=>/^\d과/.test(s)?'성취기준 '+s:s;

export function expPage({L,esc,docs,site=''}){
 const D=s=>docs.get(s),desc=`찬 컵의 물방울, 검은 종이에 받은 눈송이, 바람이 말린 사과, 페트병 우량계까지. 집에 있는 것으로 하는 날씨 실험 ${EXP.length}가지와 기록장입니다.`;
 const one=e=>{const dl=e.docs.filter(D);return`<article class="ln-e" id="${e.id}"><a class="ln-bk" href="#list">모든 실험</a><header><h2>${e.t}</h2><p>${e.s}</p></header>
<div class="ln-e1"><img src="img/ln-e-${e.id}-800.webp" width="800" height="600" alt="${e.alt}" loading="lazy"><div><p class="ln-mt"><span>${WHO[e.who]}</span><span>${e.time}</span><span>${e.when.map(w=>WHEN[w]).join(', ')}</span><span>${stdOf(e.std)}</span></p>
<div class="ln-ho"><h3>먼저 예상해요</h3><p>${e.h[0]}</p><div role="group" aria-label="예상 고르기">${e.h[1].map(o=>`<button type="button" aria-pressed="false">${o}</button>`).join('')}</div><p class="ln-hs" aria-live="polite"></p></div></div></div>
${e.safe?`<p class="ln-wn">${e.safe}</p>`:''}
<div class="ln-e2"><div><h3>준비물</h3><ul class="ln-nd">${e.need.map(x=>`<li>${x}</li>`).join('')}</ul></div><div><h3>이렇게 해요</h3><ol class="ln-hw">${e.how.map(x=>`<li>${x}</li>`).join('')}</ol></div></div>
<div class="ln-rec" data-r='${json(e.rec).replace(/'/g,'&#39;')}'><h3>적고 그려요</h3><div class="ln-r2"><div>${rec(e,esc)}</div><div class="ln-g"></div></div><div class="ln-cr" hidden><h3>내 말로 써 봐요</h3>${[['알아낸 것','실험으로 알게 된 것을 한 문장으로'],['그것을 보여 주는 숫자나 모습','내가 잰 것, 본 것'],['그게 왜 까닭이 되나요','숫자와 알아낸 것을 이어 주는 말']].map(([t,p],i)=>`<label>${t}<textarea rows="2" data-i="${i}" placeholder="${p}"></textarea></label>`).join('')}</div><p class="ln-rb"><button type="button" class="ln-pr">활동지 인쇄</button><button type="button" class="ln-cl">기록 지우기</button><small>적은 것은 이 기기에만 남아요.</small></p></div>
<details class="ln-wy"><summary>왜 그럴까요 <small>실험을 마친 뒤에 펴 보세요</small></summary>${e.why.map(x=>`<p>${x}</p>`).join('')}</details>
${guide(e.id,L)}
<div class="ln-e3"><div><h3>바꿔서 또 해 봐요</h3><ul>${e.more.map(x=>`<li>${x}</li>`).join('')}</ul></div>${dl.length?`<div><h3>이어서 읽어요</h3><ul>${dl.map(s=>`<li><a href="${L(s)}">${esc(D(s).title)}</a></li>`).join('')}</ul></div>`:''}${srcs(e.src)}</div></article>`};
 return{here:'do',url:'learn-exp',title:'집에서 하는 날씨 실험, 초등 | 날씨위키',og:'learn-exp-og.jpg',desc,js:'<script src="learn-chart.js"></script><script src="learn-exp.js"></script>',
 ld:ld(site,'learn-exp','집에서 하는 날씨 실험',desc,'7-12','초등',{learningResourceType:'실험',hasPart:EXP.map(e=>({'@type':'LearningResource',name:e.t,url:`${site}/learn-exp#${e.id}`}))}),
 body:`${CSS}<div class="wrap ln" id="lne">${crumb(L,'초등')}${ages(L,'learn-exp')}
<div class="ln-eh"><header class="ln-h"><h1>집에서 하는 날씨 실험</h1><p>부엌에 있는 것으로 재고, 적고, 까닭을 찾아요. 적은 숫자는 바로 그래프가 됩니다.</p></header><div class="ln-fl" role="group" aria-label="실험 고르기" hidden><button type="button" data-f="" aria-pressed="true">모두</button>${Object.entries(WHEN).map(([k,n])=>`<button type="button" data-f="${k}" aria-pressed="false">${n}</button>`).join('')}</div></div>
<div class="ln-list" id="list"><div class="ln-li">${EXP.map(e=>`<a href="#${e.id}" data-e="${e.id}" data-w="${e.when.join(' ')}"><img src="img/ln-e-${e.id}-800.webp" width="800" height="600" alt="${e.alt}" loading="lazy"><small>${WHO[e.who]} · ${e.time}<i class="ln-mk" hidden></i></small><b>${e.t}</b></a>`).join('')}</div></div>
${EXP.map(one).join('\n')}</div>`}}

export function dataPage({L,esc,docs,site=''}){
 const D=s=>docs.get(s),desc='서울 기온 119년, 1884년의 토네이도 예보, 비 올 확률 348일치. 진짜 자료를 만지며 그래프와 확률에 속지 않는 법을 익히는 탐구 여섯 가지입니다.';
 const q=(x,i)=>{const dl=x.docs.filter(D);return`<section class="ln-q" id="${x.id}"><header><h2>${x.t}</h2><p>${x.s}</p></header><p class="ln-l">${x.lead}</p>
<div class="ln-lab" data-l="${x.id}" hidden><div class="ln-ctl"></div><p class="ln-out" aria-live="polite"></p><div class="ln-plot"></div></div>${x.note?`<p class="ln-nt">${x.note}</p>`:''}
<div class="ln-q2"><div class="ln-ak"><h3>따져 볼 물음</h3>${x.ask.map(([a,b])=>`<details><summary>${a}</summary><p>${b}</p></details>`).join('')}</div>
<div class="ln-wr" data-n="${x.id}" hidden><h3>내 글로 정리하기</h3>${[['주장','물음에 바로 답하는 한 문장을 적습니다.',0],['근거','어떤 숫자를 어디에서 봤는지 적습니다.',1],['추론','그 숫자가 왜 주장의 근거가 되는지 이어 줍니다.',3],['한계','이 자료로는 말할 수 없는 것을 적습니다.',2]].map(([t,p,k])=>`<label>${t}<textarea rows="2" data-i="${k}" data-t="${t}" placeholder="${p}"></textarea></label>`).join('')}<p class="ln-rb"><button type="button" class="ln-cp">복사하기</button>${x.id==='century'?'':`<button type="button" class="ln-csv" data-n="${x.id}" hidden>자료 내려받기(CSV)</button>`}<small>이 기기에만 남습니다.</small></p></div></div>
<div class="ln-e3">${srcs(x.src,'자료')}${dl.length?`<div><h3>이어서 읽기</h3><ul>${dl.map(s=>`<li><a href="${L(s)}">${esc(D(s).title)}</a></li>`).join('')}</ul></div>`:''}</div></section>`};
 return{here:'do',url:'learn-data',title:'날씨 탐구실, 청소년 | 날씨위키',og:'learn-data-og.jpg',desc,js:'<script src="learn-chart.js"></script><script src="learn-inq.js"></script>',
 ld:ld(site,'learn-data','날씨 탐구실',desc,'13-18','중등',{learningResourceType:'탐구',hasPart:INQ.map(e=>({'@type':'LearningResource',name:e.t,url:`${site}/learn-data#${e.id}`}))}),
 body:`${CSS}<div class="wrap ln" id="lnq">${crumb(L,'청소년')}${ages(L,'learn-data')}
<header class="ln-h"><h1>날씨 탐구실</h1><p>실제로 잰 자료를 직접 움직여 봅니다. 같은 숫자로 서로 다른 말을 할 수 있다는 것을 알면, 기사와 그래프가 다르게 보입니다.</p></header>
<nav class="ln-toc" aria-label="탐구 여섯 가지">${INQ.map(x=>`<a href="#${x.id}"><b>${x.t}</b>${x.s}</a>`).join('')}</nav>
${INQ.map(q).join('\n')}
<script type="application/json" id="lnq-d">${json({ids:INQ.map(x=>x.id),seoul:SEOUL,tam:TAMPERE,finley:FINLEY,clim:CLIM})}</script></div>`}}

const H={crumb,ages,ld};
export const learnPages=o=>[learnPage(o),playPage(o),expPage(o),dataPage(o),askPage(o,H),teachPage(o,H)];
