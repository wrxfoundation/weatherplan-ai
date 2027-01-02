// 「날씨 나비효과」: 날씨 하나가 흉년이 되고 소설이 되는 사슬을 눌러서 따라가는 지도. 사건과 고리는 butterfly-data.mjs, 자리와 출처는 butterfly-map.mjs(tools/make-butterfly.mjs 가 구움), 움직임은 butterfly.js, 모양은 butterfly.css
import {NODES,EDGES,ROUTES} from './butterfly-data.mjs';
import M from './butterfly-map.mjs';
import {ico} from './icons.mjs';
export const butterflyFiles=['butterfly.js','butterfly.css','img/butterfly-kit.webp'];
const rows=t=>t.trim().split('\n').map(l=>l.split('|'));
const ERA=[[1700,'1700년보다 앞'],[1800,'1700년대'],[1900,'1800년대'],[1945,'1900년부터 1944년까지'],[1980,'1945년부터 1979년까지'],[9999,'1980년부터']];
export function butterfly({L,esc,docs}){
 const bad=m=>{throw Error('butterfly: '+m)},ic={};
 const N=rows(NODES).map(([id,slug,icon,y,when,t,line])=>{if(!M.pos[id])bad('지도에 없는 사건 '+id+'. tools/make-butterfly.mjs 를 다시 돌린다');const k=slug==='-'?-1:M.kit.indexOf(slug),d=slug==='-'?null:docs.get(slug);ic[icon]??=ico(icon);
  return{id,y:+y,w:when,t,l:line,p:M.pos[id],k,c:icon,s:M.nref[id]||[],d:d?{t:d.title,h:L(slug),i:d.img||slug,a:d.alt||''}:0}});
 const at=Object.fromEntries(N.map((n,i)=>[n.id,i]));
 const R=rows(EDGES);if(R.length!==M.eref.length)bad('고리 수가 지도와 다르다. tools/make-butterfly.mjs 를 다시 돌린다');
 const E=R.map(([p,k,q,why],i)=>{const[a,b]=p.split('>');return{a:at[a],b:at[b],k,q,y:why,s:M.eref[i]}});
 const Q=rows(ROUTES).map(([p,q])=>({p:p.split('>').map(i=>at[i]),q}));
 const json=JSON.stringify({W:M.W,H:M.H,iso:M.iso,N,E,Q,S:M.src,C:M.kit.length,I:ic}).replace(/</g,'\\u003c');
 const be=docs.get('butterfly-effect'),n=k=>E.filter(e=>e.k===k).length,wr=N.filter(x=>x.k>=0).length,S=[...N].sort((a,b)=>a.y-b.y);let lo=-9999;
 const tl=ERA.map(([hi,t])=>{const l=S.filter(x=>x.y>=lo&&x.y<hi);lo=hi;return l.length?`<details><summary><span>${t}</span><small>${l.length}개</small></summary><ul>${l.map(x=>`<li><span>${esc(x.w)}</span><div><button type="button" data-n="${x.id}">${esc(x.t)}</button><p>${esc(x.l)}</p>${x.d?`<a href="${x.d.h}">${esc(x.d.t)}</a>`:''}</div></li>`).join('')}</ul></details>`:''}).join('');
 return{here:'butterfly',url:'butterfly',title:'날씨 나비효과 | 날씨위키',og:'butterfly-og.jpg',imgs:['butterfly'],
  desc:`화산 하나가 여름을 지우고, 비에 갇힌 사람들은 괴물 이야기를 씁니다. 날씨에서 시작한 사건 ${N.length}개와 고리 ${E.length}개를 지도에서 하나씩 눌러 따라가 보세요.`,
  js:`<script type="application/json" id="bf-d">${json}</script><script src="butterfly.js"></script>`,
  body:`<link rel="stylesheet" href="butterfly.css"><div class="wrap bf" id="bf"><header class="bf-h"><h1>날씨 나비효과</h1><p>비 한 번, 바람 한 줄기는 어디까지 이어졌을까요? 물음을 고르면 나비가 다음 사건으로 날아갑니다.</p></header>
<noscript><p>지도는 자바스크립트를 켜야 움직입니다. 아래 연표에서 사건을 모두 읽을 수 있습니다.</p></noscript>
<div class="bf-g" hidden>
<div class="bf-m" id="bf-m"><div class="bf-w"></div>
<p class="bf-n"></p><div class="bf-z"><button type="button" data-z="in" aria-label="지도 크게">${'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'}</button><button type="button" data-z="out" aria-label="지도 작게">${'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>'}</button><button type="button" data-z="all">전체</button><button type="button" data-z="full" aria-pressed="false">크게 보기</button></div><div class="bf-f" hidden></div></div>
<div class="bf-u"><ul class="bf-k"><li><i class="S"></i>근거 있음</li><li><i class="D"></i>학자들이 다툼</li><li><i class="X"></i>아닌 것으로 봄</li></ul><button type="button" class="bf-a" aria-pressed="false">모두 펼치기</button></div>
<div class="bf-c" id="bf-c" tabindex="-1"></div>
<section class="bf-t" hidden></section></div><p class="vh" role="status" id="bf-live"></p>
<section class="bf-l"><h2>연표로 보기</h2><p>이름을 누르면 지도에서 그 사건부터 시작합니다.</p>${tl}</section>
<section class="bf-o"><h2>고리를 나눈 기준</h2><p>앞일이 뒷일에 영향을 줬다는 설명이 글의 출처에 있으면 「근거 있음」으로 적었습니다(${n('S')}개). 학자마다 말이 다르거나 시기만 맞고 기록이 모자라면 「학자들이 다툼」(${n('D')}개), 널리 퍼졌지만 연구나 기록이 아니라고 본 이야기는 「아닌 것으로 봄」(${n('X')}개)입니다. 근거가 있다는 말은 그것만이 원인이라는 뜻이 아닙니다.</p>
<p>날씨위키의 글 가운데 앞뒤가 이어지는 ${wr}편과 아직 글이 없는 사건 ${N.length-wr}개를 엮었습니다. 지도의 자리는 땅 위의 위치가 아니라 앞뒤 차례를 따릅니다. 왼쪽이 먼저입니다.</p><p>기상학에서 말하는 ${be?`<a href="${L('butterfly-effect')}">나비효과</a>`:'나비효과'}는 처음의 작은 차이가 뒤의 예보를 크게 바꾸는 일입니다. 여기서는 사건에서 사건으로 이어지는 사슬을 부르는 이름으로 빌렸습니다.</p><p>지나온 고리는 이 브라우저에만 남습니다.</p></section></div>`}}
