// 「사라진 날씨 박물관」: 유리장이 늘어선 전시실을 옆으로 걸으며, 해를 골라 전시품이 사라지는 것을 보는 쪽. 글과 값은 museum-data.mjs, 움직임은 museum.js, 모양은 museum.css
// img/museum-<전시>.webp 는 위에서 아래로 [있을 때 | 없어진 뒤 | 사라지는 차례(회색)] 를 쌓은 한 장이다. 처음에는 맨 위 정사각형만 보인다. 만드는 법은 tools/make-museum.py
import {EX,ROOMS,HAN,MELT} from './museum-data.mjs';
const STACK=new Set(['han','ok','ski','sphinx','island','toad','pollock','ship','smog','winter']);
export const museumFiles=['museum.js','museum.css',...[...STACK,'case','flag','horn','aral'].map(n=>`img/museum-${n}.webp`)];
const WIND=[['북풍','#f7f9f8'],['동풍','#1f7a4d'],['남풍','#c2342b'],['서풍','#24569c']],SKY=[['맑음','#f7f9f8'],['흐림','#c2342b'],['비','#24569c'],['눈','#1f7a4d']];
export function museum({L,esc,docs}){
 const bad=m=>{throw Error('museum: '+m)},ids=new Set();
 if(HAN.length!==119||HAN.some(x=>!/^(0|x|\d{4}\?|\d{8})$/.test(x)))bad('한강 날짜표');
 for(const e of EX){if(ids.has(e.id))bad('이름이 겹친다 '+e.id);ids.add(e.id);if(!ROOMS[e.room])bad('모르는 방 '+e.id);
  for(const[t,u]of e.src)if(!/^https:\/\//.test(u))bad('출처 주소 '+t);if(e.id!=='mine'&&!e.src.length)bad('출처가 없다 '+e.id);
  for(const s of e.st||[])if(e.id!=='aral'&&!(s[3]>=0&&s[3]<=1))bad('남길 몫 '+e.id+' '+s[0])}
 const pic=(e,i)=>{const n=e.pic||e.id,tall=STACK.has(e.id);
  return`<li class="mu-i" data-id="${e.id}"><div class="mu-v"><img src="img/museum-${n}.webp" width="1280" height="${tall?3200:1280}" alt="${esc(e.alt)}"${i>1?' loading="lazy"':''} decoding="async">${e.id==='aral'?'<div class="mu-slab"><i></i><i></i></div>':''}${e.id==='flag'?'<svg class="mu-flags" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="mu-fold" spreadMethod="reflect" x1="0" x2=".34" y1="0" y2=".06"><stop stop-color="#0b2030" stop-opacity=".3"/><stop offset=".5" stop-color="#0b2030" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity=".26"/></linearGradient></defs><path class="tri"/><path class="sq"/><path class="sh1" fill="url(#mu-fold)"/><path class="sh2" fill="url(#mu-fold)"/></svg>':''}${e.id==='mine'?'<p class="mu-word"></p>':''}</div></li>`};
 const ctl=e=>{
  if(e.id==='han'||e.id==='sphinx')return`<div class="mu-strip" data-strip="${e.id}"></div>`;
  if(e.id==='aral')return`<div class="mu-range"></div>`;
  if(e.ctl==='flag')return[['바람','wind',WIND],['하늘','sky',SKY]].map(([t,k,l])=>`<fieldset class="mu-seg" data-k="${k}"><legend>${t}</legend>${l.map(([n,c],i)=>`<label><input type="radio" name="mu-${k}" value="${i}" data-c="${c}"${i===(k==='sky'?1:0)?' checked':''}><span><i style="background:${c}"></i>${n}</span></label>`).join('')}</fieldset>`).join('');
  if(e.ctl==='horn')return`<button class="btn line mu-blow" type="button" aria-pressed="false">고동 울리기</button><div class="mu-beat" aria-hidden="true"><i></i></div><p class="mu-sm"></p>`;
  if(e.ctl==='mine')return`<form class="mu-form"><label for="mu-w">사라진 날씨 한 줄</label><div><input id="mu-w" type="text" maxlength="30" autocomplete="off" placeholder="처마 끝 고드름"><button class="btn line" type="submit">유리장에 넣기</button></div><button class="mu-clear" type="button" hidden>비우기</button></form>`;
  return`<div class="mu-steps"></div>${e.id==='toad'?'<canvas class="mu-dots" width="900" height="300" role="img"></canvas>':''}${e.ctl==='winter'?'<div class="mu-win"></div>':''}`};
 // 자바스크립트가 없어도 값은 표로 읽힌다
 const table=e=>e.st?`<table class="mu-tb"><caption class="vh">${esc(e.t)}: 해마다의 값</caption><tbody>${e.st.filter(s=>s[1]||s[2]).map(s=>`<tr><th scope="row">${esc(s[0])}</th><td>${esc(s[1])}</td><td>${esc(s[2]||'')}</td></tr>`).join('')}</tbody></table>`:'';
 const art=(e,i)=>`<article class="mu-a" id="mu-${e.id}" data-i="${i}"><div class="mu-c"><p class="mu-r" aria-live="polite"></p>${ctl(e)}${table(e)}</div>
<div class="mu-l"><p class="mu-no">${ROOMS[e.room]} · ${i+1} / ${EX.length}</p><h2 tabindex="-1">${esc(e.t)}</h2><p class="mu-was">${esc(e.was)}</p>${e.p.map(p=>`<p class="mu-p">${esc(p)}</p>`).join('')}
${e.why?`<dl><dt>왜 사라졌나</dt><dd><b>${esc(e.why[0])}</b> ${esc(e.why[1])}</dd><dt>지금은</dt><dd>${esc(e.now)}</dd></dl>`:''}${e.note?`<p class="mu-n">${esc(e.note)}</p>`:''}
${e.doc.filter(s=>docs.has(s)).length?`<p class="mu-d">함께 읽기 ${e.doc.filter(s=>docs.has(s)).map(s=>`<a href="${L(s)}">${esc(docs.get(s).title)}</a>`).join('')}</p>`:''}
${e.src.length?`<details class="mu-src"><summary>출처 ${e.src.length}</summary><ul>${e.src.map(([t,u])=>`<li><a href="${u}" rel="noopener" target="_blank">${esc(t)}</a></li>`).join('')}</ul></details>`:''}</div></article>`;
 const json=JSON.stringify({ex:EX.map(e=>({id:e.id,t:e.t,st:e.st,tall:STACK.has(e.id)?1:0})),han:HAN,melt:MELT}).replace(/</g,'\\u003c');
 return{here:'museum',url:'museum',title:'사라진 날씨 박물관 | 날씨위키',og:'museum-og.jpg',imgs:['museum'],
  desc:'한강에서 캐던 얼음, 비탈에서 사라진 스키장, 안개 숲의 황금두꺼비. 지금은 없는 날씨와 그 날씨에 기대 살던 것 열세 가지를 유리장에 모았습니다.',
  js:`<script type="application/json" id="mu-d">${json}</script><script src="museum.js"></script>`,
  body:`<link rel="stylesheet" href="museum.css"><div class="mu" id="mu"><header class="wrap mu-h"><h1>사라진 날씨 박물관</h1><p>지금은 없는 날씨와 그 날씨에 기대 살던 것들입니다. 해를 고르면 유리장 안의 것이 그해만큼만 남습니다.</p></header>
<div class="mu-w"><ul class="mu-hall" tabindex="0" aria-label="전시실. 왼쪽과 오른쪽 화살표로 옆 전시로 갑니다">${EX.map(pic).join('')}</ul><button class="mu-go prev" type="button" hidden aria-label="앞 전시"></button><button class="mu-go next" type="button" hidden aria-label="다음 전시"></button></div>
<div class="wrap mu-arts">${EX.map(art).join('')}</div><p class="vh" role="status" id="mu-live"></p>
<nav class="wrap mu-map" aria-label="전시 목록"><h2>전시 목록</h2><div>${ROOMS.map((r,k)=>`<section><h3>${r}</h3><ul>${EX.map((e,i)=>e.room===k?`<li><a href="#mu-${e.id}" data-i="${i}">${esc(e.t)}</a></li>`:'').join('')}</ul></section>`).join('')}</div></nav>
<section class="wrap mu-note"><p>유리장과 전시품 그림은 생성형 AI로 만들었습니다. 아랄해의 위성사진만 나사가 찍은 진짜 사진입니다. 전시는 사라진 것을 모두 담은 목록이 아니라 출처를 확인할 수 있었던 것 가운데 우리가 고른 것입니다.</p></section></div>`}}
