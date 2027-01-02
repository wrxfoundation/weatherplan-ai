// 「날씨가 바꾼 값」의 움직임. 문제와 해설은 game.mjs 가 HTML 로 적어 두고, 여기서는 그래프와 고르기, 차례 맞히기, 예측 기억만 맡는다
(function(){
const Q=window.WWG,G=document.getElementById('gm');if(!Q||!G)return;
const $=(s,e)=>(e||G).querySelector(s),$$=(s,e)=>[...(e||G).querySelectorAll(s)],still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.paper==='ink';
const KEY='ww-game',save=()=>{try{localStorage.setItem(KEY,JSON.stringify(got))}catch(e){}};let got={};
try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');for(const q of Q){const v=o[q.id];if(q.m==='order'?Array.isArray(v)&&[...v].sort().join()===q.l.map((_,i)=>i).join():q.m?Number.isInteger(v)&&!!q.l[v]:Number.isFinite(v)&&(v>=0||q.d==='apr'||q.lo<0))got[q.id]=v}}catch(e){}
// d 가 'apr' 이면 4월 1일을 1로 센 날짜
const apr=v=>{const n=Math.round(v);return n>0?`4월 ${n}일`:`3월 ${31+n}일`};
const fm=(v,d)=>d==='apr'?apr(v):v.toLocaleString('ko-KR',{minimumFractionDigits:d,maximumFractionDigits:d}).replace(/^-(0(\.0+)?)$/,'$1').replace('-','−');
// 가로 자리: 달 이름, 바람 세기, 연-월, 연-월-일을 모두 수로
const px=k=>{if(typeof k==='number')return k;let m;if((m=/^(\d+)월$/.exec(k))||(m=/^(\d+)[~시년]/.exec(k)))return+m[1];const p=k.split('-').map(Number);return p.length===2?p[0]*12+p[1]:Date.UTC(p[0],p[1]-1,p[2])/864e5};
const nm=k=>typeof k==='number'?`초속 ${k}m`:/^\d{4}-\d\d$/.test(k)?`${k.slice(0,4)}년 ${+k.slice(5)}월`:/^\d{4}-/.test(k)?`${+k.slice(5,7)}월 ${+k.slice(8)}일`:k;
const step=s=>{const p=Math.pow(10,Math.floor(Math.log10(s))),r=s/p;return(r<=1?1:r<=2?2:r<=2.5?2.5:r<=5?5:10)*p};
const grid=(lo,hi)=>{const s=step((hi-lo)/4),o=[];for(let v=Math.ceil(lo/s-1e-9)*s;v<=hi+s*1e-6;v+=s)o.push(+v.toFixed(6));return o};
// 오르내림을 말로. 2% 안쪽은 거의 그대로로 본다
// df 는 값이 0 아래로 가거나 기온이라 몇 배 대신 차이로 말하는 문제
const dir=(a,b,d,df)=>df?(Math.abs(b-a)<df*.01?0:b>a?1:-1):d==='apr'?(Math.round(a)===Math.round(b)?0:b>a?1:-1):Math.abs(b/a-1)<.02?0:b>a?1:-1;
const chg=(a,b,d,df,u)=>{if(df)return dir(a,b,d,df)===0?'거의 그대로':`${fm(Math.abs(b-a),d)}${u} ${b>a?'오름':'내림'}`;if(d==='apr'){const n=Math.round(b)-Math.round(a);return n?`${Math.abs(n)}일 ${n<0?'이름':'늦음'}`:'그대로'}const r=b/a;return dir(a,b)===0?'거의 그대로':r>=1.5?`${r<10?r.toFixed(1).replace(/\.0$/,''):Math.round(r)}배로 오름`:r>1?`${Math.round((r-1)*100)}% 오름`:`${Math.round((1-r)*100)}% 내림`};

const DF=q=>q.df?q.hi-q.lo:0;
function chart(el,q,o){ // o: {quiz, get()} 
 const xs=q.s.map(r=>px(r[0])),x0=xs[0],x1=xs[xs.length-1],ci=o.quiz?q.s.findIndex(r=>r[0]===q.cut):q.s.length-1,ti=o.quiz?q.s.findIndex(r=>r[0]===q.at):-1,a=q.s[ci][1],mx=Math.max(...q.s.map(r=>r[1])),mn=Math.min(...q.s.map(r=>r[1]));
 const S={lo:q.lo,hi:q.hi||mx*1.12,g:a,done:!o.quiz,p:1,hov:-1};let W=0,H=0,M;
 const X=v=>M.l+(v-x0)/(x1-x0)*(W-M.l-M.r),Y=v=>M.t+(1-(v-S.lo)/(S.hi-S.lo))*(H-M.t-M.b);
 const id='c'+Math.random().toString(36).slice(2,8);
 function draw(){
  W=el.clientWidth;if(!W)return;H=o.quiz?(W<520?270:340):170;const gs=grid(S.lo,S.hi),big=gs[gs.length-1],lab=v=>q.d==='apr'?apr(v):v.toLocaleString('ko-KR',{maximumFractionDigits:2}).replace('-','−');
  M={l:Math.max(...gs.map(v=>lab(v).length))*7.6+12,r:18,t:o.quiz?30:14,b:30};
  let h=`<defs><clipPath id="${id}"><rect x="0" y="-9" width="${S.done?M.l+(X(xs[ci])-M.l)+(W-X(xs[ci]))*S.p:W}" height="${H+18}"/></clipPath><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="f0"/><stop offset="1" class="f1"/></linearGradient><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="m0"/><stop offset="1" class="m1"/></linearGradient></defs>`;
  const zero=S.lo<0?Y(0):0,base=zero||H-M.b,area=(p,l,r)=>`${p}L${r.toFixed(1)} ${base}L${l.toFixed(1)} ${base}Z`;
  if(o.quiz&&!S.done)h+=`<rect class="zn" x="${X(xs[ci])}" y="${M.t}" width="${X(xs[ti])-X(xs[ci])}" height="${H-M.b-M.t}"/>`;
  for(const v of gs)h+=`<line class="g" x1="${M.l}" x2="${W-M.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="y" x="${M.l-8}" y="${Y(v)+4.5}">${lab(v)}</text>`;
  if(zero)h+=`<line class="z0" x1="${M.l}" x2="${W-M.r}" y1="${zero}" y2="${zero}"/>`;
  // 가로 눈금: 서로 붙으면 뒤의 것을 뺀다
  const tk=q.ticks.map(t=>Array.isArray(t)?t:[t,t]).map(([k,t])=>({x:X(px(k)),t:String(t),w:[...String(t)].reduce((n,c)=>n+(/[가-힣]/.test(c)?12.4:7.4),0),must:k===q.at}));
  const put=[];for(const t of[...tk].sort((m,n)=>n.must-m.must)){let c=Math.min(W-t.w/2-2,Math.max(t.w/2+2,t.x));if(put.some(z=>Math.abs(z.c-c)<(z.w+t.w)/2+8))continue;put.push({...t,c});}
  for(const t of put)h+=`<text class="x${t.must?' on':''}" x="${t.c}" y="${H-8}">${t.t}</text>`;
  const path=(i,j)=>{let d='';for(let k=i;k<=j;k++)d+=(k>i?'L':'M')+X(xs[k]).toFixed(1)+' '+Y(q.s[k][1]).toFixed(1);return d};
  if(o.quiz)h+=`<line class="at" x1="${X(xs[ti])}" x2="${X(xs[ti])}" y1="${M.t}" y2="${H-M.b}"/>`;
  const last=S.done?q.s.length-1:ci,ld=path(0,last);h+=`<path class="ar" fill="url(#${id}f)" clip-path="url(#${id})" d="${area(ld,X(xs[0]),X(xs[last]))}"/>`;
  h+=`<path class="ln" clip-path="url(#${id})" d="${ld}"/>`;
  if(o.quiz){const tx=X(xs[ti]),gy=Y(S.g),cx=X(xs[ci]),cy=Y(a);
   if(!S.done)h+=`<path fill="url(#${id}g)" d="${area(`M${cx.toFixed(1)} ${cy.toFixed(1)}L${tx.toFixed(1)} ${gy.toFixed(1)}`,cx,tx)}"/>`;
   h+=`<line class="gs" x1="${cx}" y1="${cy}" x2="${tx}" y2="${gy}"/><circle class="dt" cx="${cx}" cy="${cy}" r="4.5"/>`;
   const b=q.s[ti][1],by=Y(b),shown=S.done&&S.p>=1,wide=q.d==='apr'?1.35:1,vw=fm(b,q.d).length*10*wide+4,pt=q.s.map((r,i)=>[X(xs[i]),Y(r[1])]);
   // 네모 안을 지나는 선의 토막 수
   const cross=(l,r,t,u,p=pt)=>{let n=0;for(let i=1;i<p.length;i++)for(let k=0;k<=24;k++){const x=p[i-1][0]+(p[i][0]-p[i-1][0])*k/24,z=p[i-1][1]+(p[i][1]-p[i-1][1])*k/24;if(x>l&&x<r&&z>t&&z<u){n++;break}}return n};
   let side=tx>W-110?-1:1,vy=by+5;
   if(shown){let best=99;for(const[g,y]of[[side,by+5],[-side,by+5],[side,by-13],[-side,by-13],[side,by+24]]){const l=g>0?tx+13:tx-13-vw,n=l<M.l||l+vw>W?99:cross(l-2,l+vw+2,y-15,y+3);if(n<best){best=n;side=g;vy=y}}}
   let ly=gy+5;
   if(shown&&Math.abs(vy-ly)<19)ly=gy>=by?vy+19:vy-19;
   if(shown)h+=`<circle class="dt a" cx="${tx}" cy="${by}" r="6"/><text class="v" x="${tx+side*13}" y="${vy}" text-anchor="${side>0?'start':'end'}">${fm(b,q.d)}</text>`;
   if(!S.done&&!S.hot)h+=`<circle class="pu" cx="${tx}" cy="${gy}" r="16"/>`;
   h+=`<circle class="${S.done?'gd':'gkb'}" cx="${tx}" cy="${gy}" r="${S.done?6:16}"/>${S.done?'':`<path class="ga" d="M${tx-3.5} ${gy-2.5}l3.5-3.500 3.500 3.500M${tx-3.5} ${gy+2.5}l3.500 3.500 3.500-3.500"/>`}`;
   let lx=tx+side*(S.done?13:20),an=side>0?'start':'end';
   if(shown){ // 예측 글자가 기록 선이나 실제 값 글자에 닿으면 빈자리로 옮긴다
    const w=fm(S.g,q.d).length*8*wide+32,vl=side>0?tx+6:tx-19-vw;
    const bad=(l,y)=>{const t=y-15,u=y+5,r=l+w;return l<M.l||r>W-2||t<0||u>H-M.b-2?99:cross(l-3,r+3,t-2,u+2)+(l<vl+vw+13&&r>vl&&t<vy+4&&u>vy-17?9:0)+cross(l,r,t,u,[[cx,cy],[tx,gy]])};
    const near=[[side,ly]];for(const d of[0,20,-20,36,-36])for(const g of[side,-side])near.push([g,gy+5+d]);
    let best=99;for(const[g,y]of near)for(const e of[13,30,48,66]){const l=g>0?tx+e:tx-e-w,n=bad(l,y);if(n<best){best=n;lx=g>0?l:l+w;an=g>0?'start':'end';ly=y}}
   }
   h+=`<text class="gv" x="${lx}" y="${ly}" text-anchor="${an}">${S.done?'예측 ':''}${fm(S.g,q.d)}</text>`;
   if(!S.done)h+=`<rect class="hit" x="${tx-34}" y="0" width="68" height="${H}"/>`;
  }
  if(S.hov>=0&&S.done){const k=S.hov,hx=X(xs[k]),t=`${nm(q.s[k][0])} ${fm(q.s[k][1],q.d)}${q.unit}`,w=[...t].reduce((n,c)=>n+(/[가-힣]/.test(c)?12.6:7.6),0)+18,lx=Math.min(W-w-2,Math.max(2,hx-w/2));
   h+=`<line class="hv" x1="${hx}" x2="${hx}" y1="${M.t}" y2="${H-M.b}"/><circle class="dt" cx="${hx}" cy="${Y(q.s[k][1])}" r="4.5"/><rect class="tp" x="${lx}" y="0" width="${w}" height="26" rx="6"/><text class="tt" x="${lx+w/2}" y="18">${t}</text>`}
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('width',W);svg.setAttribute('height',H);svg.innerHTML=h;
 }
 el.innerHTML='<svg role="img"></svg>';const svg=el.firstChild;
 svg.setAttribute('aria-label',o.quiz?`${q.yl} 그래프. ${nm(q.cut)} ${fm(a,q.d)}${q.unit}까지 보입니다.`:`${q.yl} 그래프`);
 new ResizeObserver(()=>{if(el.clientWidth!==W)draw()}).observe(el);
 const near=e=>{const r=svg.getBoundingClientRect(),v=x0+(e.clientX-r.left-M.l)/(W-M.l-M.r)*(x1-x0);let b=0;xs.forEach((x,i)=>{if(Math.abs(x-v)<Math.abs(xs[b]-v))b=i});return b};
 svg.addEventListener('pointermove',e=>{if(!S.done||S.p<1)return;const n=near(e);if(n!==S.hov){S.hov=n;draw()}});svg.addEventListener('pointerdown',e=>{if(S.done&&S.p>=1){S.hov=near(e);draw()}});
 svg.addEventListener('pointerleave',()=>{if(S.hov>=0){S.hov=-1;draw()}});
 return{S,draw,a,ti,mx,mn,Y:e=>{const r=svg.getBoundingClientRect(),y=e.clientY-r.top;return S.lo+(1-(y-M.t)/(H-M.t-M.b))*(S.hi-S.lo)},svg};
}

const secs=$$('.gq'),nav=$('.gst'),nx=$('.gnx'),end=$('.gend'),C={};let cur=-1;
const tween=(ms,f,done)=>{if(still()){f(1);done&&done();return}const t0=performance.now();(function go(t){const k=Math.min(1,Math.max(0,(t-t0)/ms));f(k);k<1?requestAnimationFrame(go):done&&done()})(t0)};
const ease=k=>1-Math.pow(1-k,3);

// 골라 맞히기(pick · map)와 차례 맞히기(order). 차례는 다시 누르면 풀린다
function choose(n){
 const q=Q[n],el=secs[n],box=$('.gct',el),now=$('.gnow',box),ok=$('[data-ok]',box),op=$('[data-op]',el),li=[...op.children],bt=li.map(x=>$('button',x)),id=li.map(x=>+x.dataset.i),od=q.m==='order';let sel=[];
 const say=()=>{
  li.forEach((x,k)=>{const at=sel.indexOf(id[k]);x.classList.toggle('on',at>=0);bt[k].setAttribute('aria-pressed',at>=0);if(od){$('.gno',x).textContent=at<0?'':at+1;bt[k].setAttribute('aria-label',q.l[id[k]]+(at<0?'':`, ${at+1}번째로 고름`))}});
  ok.disabled=sel.length<(od?q.l.length:1);
  now.textContent=od?(!sel.length?(q.how||'이른 것부터 차례로 누르세요.'):sel.length<q.l.length?`${sel.length}개를 골랐습니다. 다시 누르면 풀립니다.`:'네 개를 모두 골랐습니다.'):(sel.length?`고른 답: ${q.l[sel[0]]}`:'하나를 고르세요.')};
 const done=live=>{
  const g=got[q.id],hit=od?g.filter((v,i)=>v===i).length:+(g===q.ok);el.classList.add('done');box.hidden=true;
  if(od)[...li].sort((a,b)=>a.dataset.i-b.dataset.i).forEach(x=>op.appendChild(x));
  li.forEach((x,k)=>{const i=id[k],b=bt[k];b.disabled=true;x.classList.remove('on');
   if(od){const m=g.indexOf(i),y=m===i;$('.gno',x).textContent=i+1;x.classList.add(y?'y':'n');b.setAttribute('aria-label',`${i+1}번째 ${q.l[i]}${y?', 맞힘':`, 내 답은 ${m+1}번째`}`);if(!y)$('button>span',x).insertAdjacentHTML('beforeend',`<small class="gmy">내 답은 ${m+1}번째</small>`)}
   else{x.classList.toggle('my',i===g);x.classList.toggle('n',i===g&&i!==q.ok);b.setAttribute('aria-label',q.l[i]+(i===q.ok?', 정답':'')+(i===g?', 내 답':''))}});
  $('.gvxe',el).innerHTML=od?(hit===q.l.length?'<b>네 자리를 모두 맞혔습니다.</b>':`<b>${hit?`네 자리 가운데 ${hit}자리를 맞혔습니다.`:'모두 다른 자리였습니다.'}</b> <span>위에 바른 차례로 다시 놓았습니다.</span>`):`내 예측 <b>${q.l[g]}</b> <span>${hit?'맞혔습니다.':`실제로는 「${q.l[q.ok]}」 쪽이었습니다.`}</span>`;
  mark();bar();if(live)$('.gvd',el).scrollIntoView({block:'nearest',behavior:still()?'auto':'smooth'})};
 bt.forEach((b,k)=>{b.disabled=false;b.addEventListener('click',()=>{const i=id[k],at=sel.indexOf(i);if(od){if(at<0)sel.push(i);else sel.splice(at,1)}else sel=[i];say()})});
 ok.addEventListener('click',()=>{got[q.id]=od?[...sel]:sel[0];save();done(1)});
 box.hidden=false;if(q.id in got)done(0);else say();
 return{draw(){}};
}
function setup(n){
 const q=Q[n],el=secs[n];if(C[q.id])return C[q.id];
 if(q.m)return C[q.id]=choose(n);
 const c=C[q.id]=chart($('[data-c]',el),q,{quiz:1}),S=c.S,box=$('.gct',el),r=$('input',box),now=$('.gnow',box);let drag=0;
 const put=v=>{if(v!==S.g)S.hot=1;S.g=Math.min(S.hi,Math.max(S.lo,v));r.value=Math.round((S.g-S.lo)/(S.hi-S.lo)*1000);{const a=Math.min(100,Math.max(0,(c.a-S.lo)/(S.hi-S.lo)*100)),b=r.value/10;r.style.setProperty('--a',Math.min(a,b)+'%');r.style.setProperty('--b',Math.max(a,b)+'%')}say();c.draw()};
 const say=()=>{const t=`${fm(S.g,q.d)}${q.unit}`;now.innerHTML=`${q.atL} 예측 <b>${t}</b> <span>${chg(c.a,S.g,q.d,DF(q),q.unit)}</span>`;r.setAttribute('aria-valuetext',`${t}, ${chg(c.a,S.g,q.d,DF(q),q.unit)}`)};
 // 끝에 닿은 채 손을 떼면 눈금을 늘려 더 멀리 갈 수 있게 한다
 const grow=()=>{if(q.d==='apr')return;const w=S.hi-S.lo;let lo=S.lo,hi=S.hi;if(S.g>=S.hi-w*.015)hi=S.lo+w*1.8;else if(S.g<=S.lo+w*.015&&S.lo<0)lo=S.lo-w*.8;else if(S.g<=S.lo+w*.015&&S.lo>0)lo=Math.max(0,S.lo-w*.8);else return;const a=S.lo,b=S.hi;tween(320,k=>{S.lo=a+(lo-a)*ease(k);S.hi=b+(hi-b)*ease(k);put(S.g)})};
 r.addEventListener('input',()=>put(S.lo+r.value/1000*(S.hi-S.lo)));r.addEventListener('change',grow);
 c.svg.addEventListener('pointerdown',e=>{if(S.done||!e.target.classList.contains('hit'))return;drag=1;c.svg.setPointerCapture(e.pointerId);put(c.Y(e));e.preventDefault()});
 c.svg.addEventListener('pointermove',e=>{if(drag)put(c.Y(e))});
 for(const t of['pointerup','pointercancel'])c.svg.addEventListener(t,()=>{if(drag){drag=0;grow()}});
 $('[data-ok]',box).addEventListener('click',()=>{got[q.id]=q.d==='apr'?Math.round(S.g):+S.g.toFixed(q.d);save();show(n,1)});
 c.box=box;box.hidden=false;
 if(q.id in got){S.g=got[q.id];show(n,0)}else put(S.g);
 return c;
}
// 답 보이기: 눈금을 답까지 넓히고, 선을 이어 그린 뒤 해설을 편다
function show(n,live){
 const q=Q[n],el=secs[n],c=C[q.id],S=c.S,g=S.g,b=q.s[c.ti][1],lo=S.lo,hi=S.hi;
 const top=Math.max(c.mx,g),low=Math.min(c.mn,g),HI=q.d==='apr'?hi:top>hi||top<q.hi*.6&&q.lo>=0||hi>q.hi*1.05?top*1.1:hi,LO=q.d==='apr'?S.lo:q.lo<0?Math.min(q.lo,low*1.1):S.lo>0?Math.min(q.lo,low):0;
 c.box.hidden=true;S.done=true;S.p=0;
 const da=dir(c.a,b,q.d,DF(q)),dg=dir(c.a,g,q.d,DF(q)),off=q.df?(Math.abs(g-b)<=(q.hi-q.lo)*.04?0:1):q.d==='apr'?(Math.abs(g-b)<=1.5?0:1):Math.abs(g-b)/b,say=da!==dg?(dg===0?`실제로는 ${q.d==='apr'?(da>0?'늦어졌습니다':'빨라졌습니다'):da>0?'올랐습니다':'내렸습니다'}.`:da===0?'실제로는 거의 그대로였습니다.':'방향이 반대였습니다.'):off<=.1?'거의 맞혔습니다.':`방향을 맞혔습니다. 실제로는 ${(da>0)===(b>g)?'더 크게':'더 작게'} 움직였습니다.`;
 const fin=()=>{el.classList.add('done');$('.gvxe',el).innerHTML=`내 예측 <b>${fm(g,q.d)}${q.unit}</b> <span>${say}</span>`;const s=$('[data-side]',el);if(s&&!s.firstChild)chart(s,q.side,{quiz:0}).draw();mark();bar();c.svg.setAttribute('aria-label',`${q.yl} 그래프. ${nm(q.cut)} ${fm(c.a,q.d)}${q.unit}, ${nm(q.at)} ${fm(b,q.d)}${q.unit}`)};
 if(!live||still()){S.lo=LO;S.hi=HI;S.p=1;c.draw();fin();if(live)$('.gvd',el).scrollIntoView({block:'nearest'});return}
 tween(450,k=>{S.lo=lo+(LO-lo)*ease(k);S.hi=hi+(HI-hi)*ease(k);c.draw()},()=>tween(1300,k=>{S.p=k*(2-k);c.draw()},()=>{S.p=1;c.draw();fin();$('.gvd',el).scrollIntoView({block:'nearest',behavior:'smooth'})}));
}
const gal=$('.gal'),cards=$$('.gal [data-g]'),rnd=$('[data-rnd]');
// 옆으로 미는 줄에서 고른 것을 가운데로
const mid=a=>{const u=a&&a.closest('ul,ol');if(u&&u.scrollWidth>u.clientWidth+1){const r=a.getBoundingClientRect(),b=u.getBoundingClientRect();u.scrollLeft+=r.left-b.left-(b.width-r.width)/2}};
const tabs=$$('.gst [data-n]'),chs=$$('.gst [data-p]'),lists=$$('.gst [data-l]');
const mark=()=>{const p=cur<Q.length?lists.findIndex(l=>$(`[data-n="${cur}"]`,l)):-1;
 tabs.forEach(a=>{const i=+a.dataset.n;a.classList.toggle('ok',Q[i].id in got);if(i===cur)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')});
 lists.forEach((l,i)=>{l.hidden=i!==p});
 cards.forEach(a=>{const i=+a.dataset.g;a.classList.toggle('ok',Q[i].id in got);if(i===cur)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')});
 const k=Q.filter(q=>q.id in got).length;$('.gal summary small').textContent=`${k}/${Q.length}`;
 chs.forEach((a,i)=>{const l=$$('[data-n]',lists[i]).map(x=>Q[x.dataset.n].id),k=l.filter(x=>x in got).length;$('small',a).textContent=`${k}/${l.length}`;a.href='#'+(l.find(x=>!(x in got))||l[0]);if(i===p)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
 mid($('.gcp [aria-current]'));if(p>=0)mid($('[aria-current]',lists[p]))};
const ask=Object.assign(document.createElement('button'),{type:'button',className:'btn line',textContent:'친구에게 내기'});ask.dataset.ask='';nx.insertBefore(ask,$('[data-next]',nx));
const bar=()=>{const fin=cur===Q.length;nx.hidden=fin;if(fin)return;ask.hidden=!(Q[cur].id in got);$('[data-prev]',nx).hidden=cur===0;const b=$('[data-next]',nx),ok=Q[cur].id in got;b.textContent=cur===Q.length-1?'결과 보기':ok?'다음 문제':'건너뛰기';b.className='btn '+(ok?'go':'line')};
function result(){
 const l=Q.filter(q=>q.id in got),box=$('.grs',end);box.hidden=!l.length;$('.gag',end).hidden=!l.length;if(!l.length)return;
 const v=(q,k)=>q.s.find(r=>r[0]===k)[1],hit=q=>q.m==='order'?got[q.id].every((x,i)=>x===i):q.m?got[q.id]===q.ok:dir(v(q,q.cut),v(q,q.at),q.d,DF(q))===dir(v(q,q.cut),got[q.id],q.d,DF(q)),ok=l.filter(hit);
 const row=q=>{const g=got[q.id];if(q.m==='order')return[`${g.filter((x,i)=>x===i).length}자리 맞힘<small>${g.map(i=>q.l[i]).join(', ')}</small>`,`네 자리<small>${q.l.join(', ')}</small>`];if(q.m)return[q.l[g],q.l[q.ok]];
  const a=v(q,q.cut),b=v(q,q.at);return[`${fm(g,q.d)}${q.unit}<small>${chg(a,g,q.d,DF(q),q.unit)}</small>`,`${fm(b,q.d)}${q.unit}<small>${chg(a,b,q.d,DF(q),q.unit)}</small>`]};
 box.innerHTML=`<h2 tabindex="-1">내 예측과 실제</h2><p class="gsc"><b>${ok.length}</b><span>${l.length}문제 가운데 맞힌 문제. 그래프 문제는 오르내린 방향이 맞으면 맞힌 것으로 셉니다.</span>${FR?`<span>친구는 ${FR[1]}문제 가운데 ${FR[0]}문제를 맞혔습니다.</span>`:''}<button class="btn go gsh" type="button" data-share="${ok.length}/${l.length}">결과 보내기</button></p><table><thead><tr><th scope="col">문제</th><th scope="col">내 예측</th><th scope="col">실제</th></tr></thead><tbody>${l.map(q=>{const[x,y]=row(q);return`<tr${ok.includes(q)?' class="y"':''}><th scope="row"><a href="#${q.id}">${q.nm}</a></th><td>${x}</td><td>${y}</td></tr>`}).join('')}</tbody></table>`;
}
// 결과 나누기: 맞힌 수와 주소만 보낸다. 휴대폰에서는 나누기 창, PC 에서는 복사
function share(b){
 const[k,n]=b.dataset.share.split('/');
 WWS.open({h:'결과 보내기',u:WWS.here()+`#f=${k}.${n}`,say:[['도전',`날씨가 바꾼 값 ${n}문제 가운데 ${k}문제를 맞혔습니다. 몇 문제나 맞힐 수 있을까요?`]]})
}
// 친구가 보낸 결과: #f=맞힌 수.푼 수
const FR=(m=>m&&+m[1]<=+m[2]&&+m[2]<=Q.length?[+m[1],+m[2]]:null)(location.hash.match(/^#f=(\d{1,3})\.(\d{1,3})$/));
if(FR)nav.parentNode.insertBefore(WWS.note(`친구는 ${FR[1]}문제를 풀어 ${FR[0]}문제를 맞혔습니다. 다 풀지 않아도 결과에서 견줘 볼 수 있습니다.`),nav);
function go(n,focus){
 cur=n;secs.forEach((s,i)=>s.classList.toggle('on',i===n));end.classList.toggle('on',n===Q.length);
 if(n<Q.length)setup(n).draw();else result();mark();bar();
 if(focus){const h=$('h2',n<Q.length?secs[n]:end);h.focus({preventScroll:true});scrollTo({top:Math.max(0,(innerWidth>900?$('.gtl'):nav).getBoundingClientRect().top+scrollY-(innerWidth>900?84:64)),behavior:'instant'})}
}
const at=()=>{const h=location.hash.slice(1),i=Q.findIndex(q=>q.id===h);return h==='ways'?Q.length:i};
const move=n=>{gal.open=false;const h='#'+(n===Q.length?'ways':Q[n].id);if(location.hash!==h)try{history.pushState(null,'',h)}catch(e){}go(n,1)};
G.classList.add('live');nav.hidden=rnd.hidden=false;
G.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a){const h=a.getAttribute('href').slice(1),i=h==='ways'?Q.length:Q.findIndex(q=>q.id===h);if(i>=0){e.preventDefault();move(i)}return}
 const b=e.target.closest('button');if(!b)return;if('ask'in b.dataset){const q=Q[cur];WWS.open({h:'이 문제 보내기',u:WWS.here()+'#'+q.id,say:[['문제','날씨가 바꾼 값\n'+$('h2',secs[cur]).textContent.trim()]]});return}if('share'in b.dataset)share(b);else if('next'in b.dataset)move(cur+1);else if('prev'in b.dataset)move(cur-1);else if('rnd'in b.dataset){const l=Q.map((q,i)=>i).filter(i=>i!==cur),r=l.filter(i=>!(Q[i].id in got)),m=r.length?r:l;move(m[Math.random()*m.length|0])}else if('again'in b.dataset){got={};save();location.hash=Q[0].id;location.reload()}});
addEventListener('popstate',()=>{const i=at();go(i<0?0:i,1)});
const i=at(),first=Q.findIndex(q=>!(q.id in got));go(i>=0?i:first<0?Q.length:first);
})();
