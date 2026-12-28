// 「실내와 실외」 쪽: 하늘의 날씨와 방 안의 날씨를 한자리에 모은다. 나누는 표는 space.mjs
import{SPACES,SPACENOTE,SPACEICO,ROOMS,PLACES,spaceOf}from'./space.mjs';
export function indoorPage({all,cats,catico,L,ico,card,docsUrl,treemap,simu,ready}){
 const by=k=>all.filter(d=>spaceOf(d)===k),inn=by('in'),both=by('both'),out=by('out'),room=d=>ROOMS.findIndex(r=>r[4].includes(d.slug));
 const go=(k,l)=>`<p class="all0"><a class="btn line" href="${docsUrl('p='+k)}">${ico(SPACEICO[k])}${SPACES[k]} 글 ${l.length}편 모두 보기</a></p>`;
 // 맨 위 칸: 실내 네 묶음과 안팎. 글이 없는 묶음은 나오지 않는다. 누르면 아래의 그 자리로 간다
 const rooms=[...ROOMS.map(([k,t,i,n])=>({t,i,n,h:'#r-'+k,d:inn.filter(d=>ROOMS[room(d)]?.[0]===k)})),{t:SPACES.both,i:SPACEICO.both,n:SPACENOTE.both,h:'#r-both',d:both}];
 const cat=Object.entries(cats).map(([k,v])=>({t:v,i:catico[k],n:'',h:docsUrl('p=out&c='+k),d:out.filter(d=>d.cat===k)}));
 const todo=PLACES.filter(([k])=>ready(k)).map(([k,s,t,i,n])=>`<a class="ip" href="${k==='sim'?simu():L(k)}">${ico(i)}<b>${t}</b><small>${SPACES[s]}</small><span>${n}</span></a>`).join('');
 const head=(k,t,p)=>`<div class="head"><h2 class="hi">${ico(SPACEICO[k]||ROOMS.find(r=>r[0]===k)?.[2]||'bulb')}${t}</h2><p>${p}</p></div>`,grid=l=>`<div class="grid ig ig${l.length}">${l.map(card).join('')}</div>`;
 const sec=(k,t,p,b)=>`<section class="blk" id="r-${k}"><div class="wrap">${head(k,t,p)}${b}</div></section>`;
 // 글이 두 편뿐인 묶음은 넓은 화면에서 둘씩 나란히 놓아 빈자리를 줄인다
 const full=ROOMS.map(([k,t,,n])=>[k,t,n,inn.filter(d=>ROOMS[room(d)]?.[0]===k)]).filter(x=>x[3].length),pair=full.filter(x=>x[3].length<3),big=full.filter(x=>x[3].length>2);
 return{here:'topics',url:'indoor',title:'실내와 실외 | 날씨위키',og:(inn[0]||both[0]).img+'-og.jpg',desc:'방 안의 온도와 습기와 공기부터 하늘의 태풍과 번개까지, 날씨위키의 글을 실내와 실외로 나누어 보여 줍니다.',
  body:`<section class="blk idx tpc ind"><div class="wrap"><div class="head"><h1>실내와 실외</h1><p>날씨는 하늘에만 있지 않습니다. 방 안에도 온도와 습기와 바람이 있습니다.</p></div>${inn.length?treemap(rooms,[1120,430],[350,760],'실내와 안팎의 글'):''}</div></section>
${big.map(([k,t,n,l])=>sec(k,t,n,grid(l))).join('')}
${pair.length?`<section class="blk"><div class="wrap duo">${pair.map(([k,t,n,l])=>`<div id="r-${k}">${head(k,t,n)}${grid(l)}</div>`).join('')}</div></section>`:''}
${both.length?sec('both','안팎',SPACENOTE.both,grid(both)):''}
${sec('out','실외',SPACENOTE.out,treemap(cat,[1120,400],[350,720],'실외 글의 갈래')+go('out',out))}
${sec('do','해 보기','읽는 대신 손으로 해 보는 자리입니다.',`<div class="ips">${todo}</div>`)}`}}
