// 「기상 · 실외 · 실내」 쪽: 하늘의 날씨, 바깥에서 겪은 날씨, 방 안의 날씨를 한자리에 모은다. 나누는 표는 space.mjs
import{SPACES,SPACENOTE,SPACEICO,ROOMS,PLACES,spaceOf}from'./space.mjs';
export function indoorPage({all,cats,catico,L,ico,card,docsUrl,treemap,simu,ready}){
 const by=k=>all.filter(d=>spaceOf(d)===k),inn=by('in'),keys=Object.keys(SPACES).filter(k=>by(k).length),name=keys.map(k=>SPACES[k]).join(' · '),in4=ROOMS.map(([k,t,i,n,l])=>({k,t,i,n,h:'#r-'+k,d:inn.filter(d=>l.includes(d.slug))})).filter(r=>r.d.length);
 const head=(i,t,p)=>`<div class="head"><h2 class="hi">${ico(i)}${t}</h2><p>${p}</p></div>`,grid=l=>`<div class="grid ig ig${l.length}">${l.map(card).join('')}</div>`;
 const sec=(k,i,t,p,b)=>`<section class="blk" id="r-${k}"><div class="wrap">${head(i,t,p)}${b}</div></section>`;
 const go=k=>`<p class="all0"><a class="btn line" href="${docsUrl('p='+k)}">${ico(SPACEICO[k])}${SPACES[k]} 글 ${by(k).length}편 모두 보기</a></p>`;
 // 기상과 실외는 갈래로, 실내는 네 묶음으로 나눈 칸. 실내 칸을 누르면 아래의 그 묶음으로 간다
 const byCat=k=>treemap(Object.entries(cats).map(([c,v])=>({t:v,i:catico[c],n:'',h:docsUrl('p='+k+'&c='+c),d:by(k).filter(d=>d.cat===c)})),[1120,400],[350,720],SPACES[k]+' 글의 갈래')+go(k);
 const tile=(h,i,t,s,n)=>`<a class="ip" href="${h}">${ico(i)}<b>${t}</b><small>${s}</small><span>${n}</span></a>`;
 const todo=PLACES.filter(([k])=>ready(k)).map(([k,s,t,i,n])=>tile(k==='sim'?simu():L(k),i,t,SPACES[s],n)).join('');
 // 글이 두 편뿐인 묶음은 넓은 화면에서 둘씩 나란히 놓아 빈자리를 줄인다
 const big=in4.filter(r=>r.d.length>2),pair=in4.filter(r=>r.d.length<3);
 return{here:'topics',url:'indoor',title:name+' | 날씨위키',og:(inn[0]||all[0]).img+'-og.jpg',desc:'하늘에서 일어나는 일, 사람이 바깥에서 겪은 날씨, 건물 안의 온도와 습기와 공기. 날씨위키의 글을 '+keys.map(k=>SPACES[k]).join(', ')+'로 나누어 보여 줍니다.',
  body:`<section class="blk idx tpc ind"><div class="wrap"><div class="head"><h1>${name}</h1><p>날씨는 하늘에만 있지 않습니다. 사람이 선 땅에도, 방 안에도 있습니다.</p></div><nav class="ips" aria-label="나눔">${keys.map(k=>tile('#r-'+k,SPACEICO[k],SPACES[k],by(k).length+'편',SPACENOTE[k])).join('')}</nav></div></section>
${keys.filter(k=>k!=='in').map(k=>sec(k,SPACEICO[k],SPACES[k],SPACENOTE[k],byCat(k))).join('\n')}
${inn.length?sec('in',SPACEICO.in,SPACES.in,SPACENOTE.in,treemap(in4,[1120,330],[350,620],'실내 글의 묶음')+go('in')):''}
${big.map(r=>sec(r.k,r.i,r.t,r.n,grid(r.d))).join('\n')}
${pair.length?`<section class="blk"><div class="wrap duo">${pair.map(r=>`<div id="r-${r.k}">${head(r.i,r.t,r.n)}${grid(r.d)}</div>`).join('')}</div></section>`:''}
${sec('do','glass','해 보기','읽는 대신 손으로 해 보는 자리입니다.',`<div class="ips">${todo}</div>`)}`}}
