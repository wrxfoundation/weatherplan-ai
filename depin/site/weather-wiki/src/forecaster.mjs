// 「그날의 예보관」: 역사 속 열 날의 자리에 앉아 예보관이 일하는 차례대로 자료를 읽고 정한 뒤, 실제 결과와 견준다
// 글은 forecaster-days.mjs, 일기도는 forecaster-maps.mjs(tools/make-forecaster-maps.py), 움직임은 forecaster.js, 모양은 forecaster.css
import {DAYS,WORK,WORKSRC} from './forecaster-days.mjs';import {MAPS} from './forecaster-maps.mjs';
const bad=m=>{throw Error('forecaster: '+m)};
// 고치다 빠뜨리기 쉬운 것을 짓는 때에 잡는다
for(const d of DAYS){const w=d.id,cards=[...d.obs,...(d.talk||[])];
 for(const[t,u]of d.src)if(!/^https:\/\//.test(u))bad('출처 주소 '+w+' '+t);
 for(const c of cards){if(c.length!==6||!'ynu-'.includes(c[3])||!c[5].length)bad('카드 꼴 '+w+' '+c[1]);if(c[3]!=='-'&&!c[4])bad('드러난 글이 없는 카드 '+w+' '+c[1])}
 for(const n of[...cards.flatMap(c=>c[5]),...(d.asks||[]).flatMap(a=>a[2])])if(!d.src[n-1])bad('없는 출처 번호 '+w+' '+n);
 if(d.map)for(const k of[d.map.k,d.map.after,d.map.pair])if(k&&!MAPS[k])bad('없는 일기도 '+w+' '+k);
 if(!d.map&&!d.nomap)bad('일기도가 없는 까닭 '+w);
 if(d.read?!d.asks||d.a||d.ask:!d.talk||!d.a||!d.b||!'ab'.includes(d.real))bad('근무 꼴 '+w)}
for(const[t,,n]of WORK)if(n.some(i=>!WORKSRC[i-1]))bad('없는 출처 번호 '+t);
export function forecaster({L,ico,esc,docs}){
 const pic=d=>docs.has(d.doc)?docs.get(d.doc).img:'';
 const D=DAYS.map(d=>({...d,img:pic(d),ia:pic(d)?docs.get(d.doc).alt:'',next:d.next.filter(s=>docs.has(s)).map(s=>[docs.get(s).title,L(s)])}));
 const sup=n=>n.map(i=>`<a href="#wfs${i}">${i}</a>`).join(', ');
 return{here:'forecaster',url:'forecaster',title:'그날의 예보관 | 날씨위키',og:(pic(DAYS[1])||'weather')+'-og.jpg',imgs:D.map(d=>d.img).filter(Boolean),
  desc:'역사 속 열 날, 그 자리의 예보관이 되어 그날 있던 자료만 보고 정해 보세요. 인수인계부터 일기도, 토의, 예보문까지 예보관이 일하는 차례를 따라갑니다.',
  js:`<script>window.WWF=${JSON.stringify({d:D,m:MAPS}).replace(/</g,'\\u003c')}</script><script src="forecaster.js"></script>`,
  body:`<link rel="stylesheet" href="forecaster.css"><div class="wrap wf" id="wf"><header class="wf-h"><h1>그날의 예보관</h1><p>역사 속 어느 날, 그 자리의 예보관이 되어 봅니다. 그때 책상에 있던 자료만 보고 정한 뒤 하늘이 실제로 어떻게 했는지 견줍니다. 점수는 없습니다.</p></header>
<noscript><p>근무는 자바스크립트를 켜야 할 수 있습니다. 아래의 예보관이 하는 일은 그대로 읽을 수 있습니다.</p></noscript>
<section class="wf-pick"><h2>근무할 날 고르기</h2><ol>${D.map(d=>`<li><a href="#${d.id}" data-d="${d.id}">${d.img?`<img src="img/${d.img}-800.webp" width="800" height="600" alt="" loading="lazy" decoding="async">`:''}<span><small>${d.y}년 ${esc(d.land)}</small><b>${esc(d.name)}</b><i>${d.read?'읽는 근무':'정하는 근무'}</i></span></a></li>`).join('')}</ol></section>
<section class="wf-desk" hidden aria-live="off"></section>
<section class="wf-done" hidden><h2>마친 근무</h2><p>그날 사람들은 예보를 믿고 움직였을까요, 하늘은 예보대로였을까요. 마친 날만 표에 놓입니다.</p><div></div></section>
<section class="wf-work"><h2>예보관은 이렇게 일합니다</h2><p>이 체험의 차례는 실제 예보관이 일하는 차례를 따랐습니다.</p><ol>${WORK.map(([t,s,n])=>`<li><h3>${t}</h3><p>${esc(s)} <small>출처 ${sup(n)}</small></p></li>`).join('')}</ol><ul class="wf-src">${WORKSRC.map(([t,u],i)=>`<li id="wfs${i+1}">${i+1}. <a href="${u}" rel="noopener">${esc(t)}</a></li>`).join('')}</ul></section>
<section class="wf-note"><h2>자료와 그림</h2><p>일기도는 그날의 지도를 옮긴 것이 아니라 지금 다시 계산한 것입니다. 유럽중기예보센터의 <a href="https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels" rel="noopener">ERA5 재분석</a>(코페르니쿠스 기후변화서비스, CC BY 4.0)에서 그 시각의 값을 뽑아 선으로 그렸습니다. 그날 사람들이 본 지도와 다르고, 작은 태풍과 뇌우는 실제보다 약하게 나올 수 있습니다. 해안선은 Natural Earth입니다.</p>
<p>자료 카드의 글은 출처에 적힌 내용을 짧게 옮긴 것이고, 두 갈래의 이름과 예보문 문장은 체험을 위해 우리가 썼습니다. 표지 그림은 생성형 AI로 만든 상상도입니다. 마친 기록은 이 브라우저에만 남습니다.</p></section></div>`}}
