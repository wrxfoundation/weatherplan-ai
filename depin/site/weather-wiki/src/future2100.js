// 2100년의 일기예보. 위쪽 F2 는 셈(빌드 때 future2100.mjs 도 같은 것을 쓴다), 아래쪽은 화면
const F2=(()=>{
 const A=Array.from({length:92},(_,i)=>String.fromCharCode(35+i)).filter(c=>!'\\`<&'.includes(c)).join(''),L=A.length,ML=[31,28,31,30,31,30,31,31,30,31,30,31],SN=['봄','여름','가을','겨울'];
 const two=(s,i)=>s[i]==='!'?null:A.indexOf(s[i])*L+A.indexOf(s[i+1]);
 // 날마다의 값: 값은 모두 10배 한 정수(도 · mm). 365일 × 20년
 const dec=([X,N,R])=>{const x=[],n=[],r=[];for(let i=0;i<7300;i++){const a=two(X,i*2),b=two(N,i*2);x.push(a===null?null:a-400);n.push(b===null?null:b-400)}for(let i=0;i<R.length;)if(R[i]===' '){r.push(null);i++}else{const v=two(R,i);r.push(v<1000?v:(v-1000)*10+1000);i+=2}return{x,n,r}};
 const md=k=>{let m=0;while(k>=ML[m])k-=ML[m++];return[m+1,k+1]},doy=(m,d)=>{let k=d-1;for(let i=0;i<m-1;i++)k+=ML[i];return k},say=k=>md(k).join('월 ')+'일';
 const day=(d,k)=>Array.from({length:20},(_,i)=>({y:2000+i,x:d.x[k*20+i],n:d.n[k*20+i],r:d.r[k*20+i]})).filter(o=>o.x!==null&&o.n!==null);
 const avg=l=>l.reduce((a,b)=>a+b,0)/l.length;
 // 스무 해의 평균에 가장 가까운 해
 const usual=l=>{const a=avg(l.map(o=>o.x)),b=avg(l.map(o=>o.n));return l.reduce((p,o)=>Math.hypot(o.x-a,o.n-b)<Math.hypot(p.x-a,p.n-b)?o:p).y};
 // 그날의 계절과 며칠째인지. s 는 [봄, 여름, 가을, 겨울] 시작일이고 겨울이 없으면 null
 const season=(s,k)=>{let b=-1,g=999;s.forEach((v,i)=>{if(v===null)return;const d=(k-v+365)%365;if(d<g){g=d;b=i}});return[b,g+1]};
 const span=s=>s.map((v,i)=>{if(v===null)return 0;let j=(i+1)%4;while(s[j]===null)j=(j+1)%4;return(s[j]-v+365)%365||365});
 // 요즘 달력에서 낮 기온의 평균이 그만큼 되는 가장 가까운 날(앞뒤 이레를 고르게 평균)
 const curve=d=>{const a=Array.from({length:365},(_,k)=>avg(day(d,k).map(o=>o.x)));return a.map((_,k)=>avg(Array.from({length:15},(_,j)=>a[(k+j-7+365)%365])))};
 const twin=(c,k,up)=>{const t=c[k]+up;for(let g=1;g<183;g++)for(const q of[(k+g)%365,(k-g+365)%365])if(c[q]>=t)return q;return-1};
 const pic=(b,o,up,k)=>{const x=o.x+up,m=(x+o.n+up)/2;if(b===2&&(k>=344||k<59))b=3;return b===1?(x>=330?'hot':'green'):b===3?(m<0?'snow':'bare'):m<(b?70:40)?(m<-10?'snow':'bare'):b?'autumn':'spring'};
 const t=v=>{v=Math.round(v)/10;return(v<0?'−':'')+Math.abs(v).toFixed(1)};
 // 그날을 한두 문장으로
 const words=(o,up,tw)=>{const x=o.x+up,n=o.n+up,w=[];if(x>=350)w.push('35도 이상으로 덥습니다.');else if(x>=330)w.push('폭염일로 세는 더위입니다.');if(n>=250)w.push('밤에도 25도 아래로 내려가지 않습니다.');if(x<0)w.push('종일 영하입니다.');else if(n<0)w.push('아침에는 영하로 내려갑니다.');
  if(up)w.push(tw<0?'요즘 달력에는 낮 평균이 이만큼 더운 날이 없습니다.':`낮은 요즘의 ${say(tw)}쯤과 비슷합니다.`);else if(!w.length)w.push(x>=300?'한낮에는 덥습니다.':x>=250?'낮에는 조금 덥습니다.':n>=100?'아침저녁으로 선선합니다.':x>=150?'아침은 쌀쌀하고 낮은 포근합니다.':'얼음이 얼 만큼 춥지는 않습니다.');return w};
 return{dec,md,doy,say,day,avg,usual,season,span,curve,twin,pic,t,words,SN,ML}})();

if(typeof document!=='undefined')(()=>{
 const R=document.querySelector('.y21');if(!R)return;const $=(s,r=R)=>r.querySelector(s),$$=(s,r=R)=>[...r.querySelectorAll(s)];
 const C=JSON.parse($('#y21-d').textContent),UP=C.up,P=C.pl,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
 const D={[C.st]:F2.dec(C.days)},Q={};let all=null,pl=0,k=0,yr=0,mt='h',d,l,o;
 const now=new Date(),wide=matchMedia('(min-width:821px)');
 const load=st=>D[st]?Promise.resolve(D[st]):(all=all||fetch('future2100-days.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{all=null;throw e})).then(j=>D[st]=F2.dec(j[st]));
 const say=$('[role=status]'),pad=v=>(v<10?'0':'')+v,set=(e,h)=>{if(e&&e.innerHTML!==h)e.innerHTML=h};
 // 그림 바꾸기: 새 그림이 다 오면 위에 얹어 서서히 드러낸다
 const scene=(i,name)=>{const b=$(`[data-v="${i}"] .y-im`);if(b.dataset.p===name)return;b.dataset.p=name;const g=new Image(),two=wide.matches;g.alt='';g.decoding='async';g.src=`img/f21-${name}-${two?1600:800}.webp`;
  g.decode().catch(()=>{}).then(()=>{if(b.dataset.p!==name)return;const old=[...b.children];b.append(g);if(calm)old.forEach(e=>e.remove());else g.animate([{opacity:0},{opacity:1}],{duration:500,easing:'ease-out'}).onfinish=()=>old.forEach(e=>e.remove())})};
 const draw=(keep)=>{const p=P[pl],s=F2.say(k);l=F2.day(d,k);if(!keep||!l.some(v=>v.y===yr))yr=F2.usual(l);o=l.find(v=>v.y===yr);const c=Q[p.st]=Q[p.st]||F2.curve(d),usual=F2.usual(l)===yr;
  $('#y-pl').value=pl;$('#y-rg').value=k;$('#y-rg').setAttribute('aria-valuetext',s);set($('.y-dt'),s);$$('[data-nm]').forEach(e=>set(e,p.n));$$('[data-dd]').forEach(e=>set(e,s));
  UP.forEach((u,i)=>{const[b,g]=F2.season(p.s[i],k),a=$(`[data-v="${i}"]`);scene(i,F2.pic(b,o,u,k));set($('.y-se',a),`${F2.SN[b]} <span>${g}일째</span>`);set($('.y-hi',a),F2.t(o.x+u)+'<small>도</small>');set($('.y-lo b',a),F2.t(o.n+u)+'도');set($('.y-say',a),`<i>${C.nm[i]}</i>`+F2.words(o,u,u?F2.twin(c,k,u):0).join(' '))});
  set($('.y-src p'),`<b>${yr}년 ${s}</b> ${p.b?p.b+'에서':p.n+'에서'} 실제로 잰 날씨입니다. ${o.r===null||o.r===0?'비나 눈은 오지 않았습니다.':`비나 눈이 ${(o.r/10).toFixed(1)}mm 내렸습니다.`}${usual?' 스무 해 가운데 가장 평범했던 해를 먼저 골랐습니다.':''}`);
  // 같은 날 스무 해
  const xs=l.map(v=>v.x),lo=Math.floor((Math.min(...xs)-10)/50)*50,hi=Math.ceil((Math.max(...xs)+UP[3]+10)/50)*50,X=v=>((v-lo)/(hi-lo)*100).toFixed(2)+'%';
  const kind=[['폭염이던 해',v=>v.x>=330,0],['아침이 영하이던 해',v=>v.n<0,1],['열대야이던 해',v=>v.n>=250,0]].map(q=>[q[0],UP.map(u=>l.filter(v=>q[1]({x:v.x+u,n:v.n+u})).length)]).find(q=>q[1].some(Boolean));
  set($('.y-ax'),Array.from({length:(hi-lo)/50+1},(_,i)=>lo+i*50).filter((v,i,a)=>wide.matches||a.length<8||i%2===0).map(v=>`<i style="left:${X(v)}">${v/10}</i>`).join('')+(lo<330&&hi>330?`<u style="left:${X(330)}"></u>`:''));
  UP.forEach((u,i)=>{const r=$(`[data-l="${i}"]`);let dots=$$('.y-tr i',r);if(dots.length!==l.length){$('.y-tr',r).innerHTML=l.map(()=>'<i></i>').join('');dots=$$('.y-tr i',r)}l.forEach((v,j)=>{dots[j].style.left=X(v.x+u);dots[j].className=v.y===yr?'on':''});set($('.y-ct',r),kind?`${kind[1][i]}<small>번</small>`:F2.t(F2.avg(xs)+u)+'<small>도</small>')});
  set($('.y-kh'),kind?kind[0]:'평균');
  // 달력
  p.s.forEach((s,i)=>{const r=$(`[data-c="${i}"]`);if(r.dataset.k===p.st+'')return;r.dataset.k=p.st;r.innerHTML=C.bar[pl][i]});$('.y-nd').style.left=(k+.5)/3.65+'%';
  // 한 해를 세어 보면
  for(const q of'htf'){const m=Math.max(...p[q],1);p[q].forEach((v,i)=>{const r=$(`[data-n="${q}${i}"]`);$('i',r).style.width=v/m*100+'%';set($('b',r),v.toFixed(1)+'일')})}
  // 다른 셈
  const Z=$$('.y-ot [data-u]'),zs=Z.flatMap(e=>(e.dataset.g||e.dataset.u).split(',').map(Number)),z0=Math.min(0,...zs),z1=Math.max(...zs),W=v=>(v-z0)/(z1-z0)*100;
  Z.forEach(e=>{const u=+e.dataset.u,g=e.dataset.g&&e.dataset.g.split(',').map(Number);set($('.y-ov',e),F2.t(o.x+u*10)+'<small>도</small>');$('.y-ob',e).style.cssText=`--a:${W(g?g[0]:u)}%;--b:${W(g?g[1]:u)}%;--m:${W(u)}%`});set($('.y-o0'),F2.t(o.x)+'도');
  $$('.y-nt tbody tr').forEach((e,i)=>e.toggleAttribute('data-on',i===pl));
  $$('[data-q]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.q==='t'?F2.doy(now.getMonth()+1,Math.min(now.getDate(),F2.ML[now.getMonth()])):+b.dataset.q)===k)));
  const[m,dd]=F2.md(k);try{history.replaceState(null,'',`?place=${encodeURIComponent(p.n)}&day=${pad(m)}-${pad(dd)}&year=${yr}`+location.hash)}catch(e){}};
 const tell=()=>{say.textContent=`${P[pl].n} ${F2.say(k)}. `+UP.map((u,i)=>`${C.nm[i]} 낮 ${F2.t(o.x+u)}도`).join(', ')};
 let tm;const go=(keep,quiet)=>{draw(keep);clearTimeout(tm);if(!quiet)tm=setTimeout(tell,500)};
 const place=i=>{const e=$('.y-er');e.hidden=true;R.toggleAttribute('data-wait',!D[P[i].st]);return load(P[i].st).then(v=>{d=v;pl=i;store.set('ww-y21',P[i].n);go(1)}).catch(()=>{e.hidden=false;$('#y-pl').value=pl}).finally(()=>R.removeAttribute('data-wait'))};
 const move=v=>{k=(v+365)%365;go(0)};
 $('#y-pl').onchange=e=>place(+e.target.value);$('#y-rg').oninput=e=>move(+e.target.value);
 R.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.q)move(b.dataset.q==='t'?F2.doy(now.getMonth()+1,Math.min(now.getDate(),F2.ML[now.getMonth()])):+b.dataset.q);
  else if(b.dataset.s)move(k+ +b.dataset.s);
  else if('r'in b.dataset){const c=l.filter(v=>v.y!==yr);yr=c[Math.random()*c.length|0].y;go(1)}
  else if(b.dataset.g!==undefined&&b.closest('.y-nt')){place(+b.dataset.g).then(()=>$('.y-vw').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'}))}
  else if(b.dataset.m){mt=b.dataset.m;$$('[data-m]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('.y-nt').dataset.t=mt}});
 // 처음: 주소에 적힌 곳 · 날짜, 아니면 지난번에 고른 곳과 오늘
 const U=new URLSearchParams(location.search),q=(U.get('day')||'').match(/^(\d\d)-(\d\d)$/),find=n=>P.findIndex(p=>p.n===n);let i=find(U.get('place'));if(i<0)i=find(store.get('ww-y21'));if(i<0)i=0;
 k=q&&+q[1]>0&&+q[1]<13&&+q[2]>0?F2.doy(+q[1],Math.min(+q[2],F2.ML[q[1]-1])):F2.doy(now.getMonth()+1,Math.min(now.getDate(),F2.ML[now.getMonth()]));yr=+U.get('year')||0;
 d=D[C.st];R.classList.add('go');const y0=yr;if(P[i].st===C.st){pl=i;go(1,1)}else{go(0,1);yr=y0;place(i)}
 wide.addEventListener('change',()=>draw(1));
})();
