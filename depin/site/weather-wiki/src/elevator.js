// 하늘 엘리베이터: 화면 가운데가 닿은 자리로 높이를 셈하고, 그 높이의 표준대기 값과 날씨를 보여 준다
(()=>{
const E=document.querySelector('.ev');if(!E)return;
const $=s=>E.querySelector(s),A=JSON.parse(E.dataset.air),P0=A[0][2],still=matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.paper==='ink';
const cab=$('.cab'),out={};E.querySelectorAll('[data-o]').forEach(b=>out[b.dataset.o]=b);
const pins=[...E.querySelectorAll('[data-h]')].map(e=>({e,h:+e.dataset.h,k:e.dataset.k})),floors=pins.filter(p=>p.k).sort((a,b)=>a.h-b.h);let pts=[],top0=0,VH=innerHeight;
const nf=(x,d=0)=>x.toLocaleString('ko-KR',{minimumFractionDigits:d,maximumFractionDigits:d});
function measure(){VH=innerHeight;const s=scrollY;top0=E.offsetTop;pts=pins.map(p=>({...p,y:p.e.getBoundingClientRect().top+s})).sort((a,b)=>b.y-a.y);pts.forEach(p=>{const f=floors.find(q=>q.k&&q.k===p.k);if(f)f.y=p.y})}
// 층 사이는 높이의 자릿수가 달라 로그로 잇는다
const at=y=>{if(y>=pts[0].y)return pts[0].h;for(let i=1;i<pts.length;i++)if(y>=pts[i].y){const a=pts[i-1],b=pts[i],t=(a.y-y)/(a.y-b.y||1);return Math.exp(Math.log(a.h+1)*(1-t)+Math.log(b.h+1)*t)-1}return pts.at(-1).h};
function air(h){for(let i=1;i<A.length;i++)if(h<=A[i][0]){const a=A[i-1],b=A[i],t=(h-a[0])/(b[0]-a[0]);return[a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}return null}
const n1=x=>x.toLocaleString('ko-KR',{maximumFractionDigits:x<10?1:0}),near=x=>{const m=10**Math.max(0,Math.floor(Math.log10(x))-1);return Math.round(x/m)*m};
const big=x=>x<1e4?nf(near(x)):x<1e8?n1(near(x)/1e4)+'만':x<1e12?n1(near(x)/1e8)+'억':n1(near(x)/1e12)+'조';
let H=0,cur='',vel=0,lastY=0,ok=false;
function show(){
 const y=scrollY+VH/2,sn=pts.find(p=>Math.abs(p.y-y)<7);H=sn?sn.h:Math.max(0,at(y));// 층 가까이에서는 그 층의 높이로 맞춘다
 const v=air(H);
 out.h.textContent=H<10?nf(Math.round(H*1000))+'m':(sn?H.toLocaleString('ko-KR'):nf(H,H<100?1:0))+'km';
 if(v){const[t,l]=v,p=Math.exp(l),q=Math.exp(P0-l),a=(1-1/q)*100;
  out.t.textContent=(t<-.05?'−':'')+nf(Math.abs(t),Math.abs(t)<100?1:0)+'도';
  out.p.textContent=p>=1?nf(p,p<100?1:0)+'hPa':'땅의 '+big(q)+'분의 1';
  out.a.textContent=a>99.9?'거의 모두':nf(a,a?1:0)+'%';
  cab.style.setProperty('--fr',Math.max(0,Math.min(1,(-t-2)/42)).toFixed(2))}
 else{out.t.textContent='없음';out.p.textContent='거의 진공';out.a.textContent='거의 모두';cab.style.setProperty('--fr',0)}
 cab.style.setProperty('--lt',Math.max(0,Math.min(1,(H-9)/8)).toFixed(2));
 rail(y);
 let f=floors[0],d=1e9;for(const p of floors){const e=Math.abs(p.y-y);if(e<d){d=e;f=p}}
 if(f.k!==cur){cur=f.k;E.querySelectorAll('.ef a').forEach(a=>a.dataset.f===cur?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  const i=floors.indexOf(f);$('[data-go="1"]').disabled=i>floors.length-2;$('[data-go="-1"]').disabled=i<1;
  // 글로 넘어갔다 돌아오면 그 층에서 다시 시작한다. 땅은 주소를 비워 둔다
  if(ok)try{history.replaceState(history.state,'',i?'#f-'+cur:location.pathname+location.search)}catch(e){}}
}
// ── 오른쪽 높이 줄: 화면은 툭툭 끊겨 굴러도 작은 엘리베이터는 미끄러지듯 따라간다
const nav=$('.ef'),bead=$('.rb'),las=floors.map(f=>nav.querySelector(`[data-f="${f.k}"]`)),darks=floors.map(f=>f.e.closest('.fl').classList.contains('dk'));let R=0,r=-1,rr=0,rt=0;
const lift=y=>{for(let i=1;i<floors.length;i++)if(y>=floors[i].y)return Math.max(0,i-1+(floors[i-1].y-y)/(floors[i-1].y-floors[i].y||1));return floors.length-1};
function put(v){const h=nav.clientHeight,n=floors.length-1;nav.style.setProperty('--r',(r/n).toFixed(4));bead.style.setProperty('--v',v.toFixed(2));bead.style.transform=`translateY(${(-r/n*h).toFixed(2)}px)`;las.forEach((a,i)=>{const d=Math.abs(i-r);a.style.setProperty('--o',Math.max(0,1-d*.36).toFixed(2));a.style.setProperty('--s',(1+.3*Math.max(0,1-d)).toFixed(3))})}
function follow(t){const dt=Math.min(.05,(t-rt)/1000||.016);rt=t;const d=R-r;r+=d*(1-Math.exp(-dt*7));if(Math.abs(d)<.002){r=R;rr=0;put(0)}else{put(Math.min(1,Math.abs(d)*3));rr=requestAnimationFrame(follow)}}
function rail(y){R=lift(y);nav.classList.toggle('dk',darks[Math.round(R)]);if(still||r<0||!ok){r=R;put(0)}else if(!rr){rt=performance.now();rr=requestAnimationFrame(follow)}}
// ── 층으로 가기: 천천히 떠나 천천히 멎는다. 멀수록 조금 더 걸린다
let gl=0;const halt=()=>{cancelAnimationFrame(gl);gl=0},ease=u=>u<.5?4*u*u*u:1-(2-2*u)**3/2;
const goto=(k,b)=>{const p=floors.find(f=>f.k===k);window.elMoved=1;halt();const a=scrollY,z=p.y-VH/2;if(still||b==='instant')return scrollTo({top:z,behavior:'instant'});const T=Math.min(3200,900+Math.abs(z-a)/VH*170);let t0;gl=requestAnimationFrame(function f(t){t0??=t;const u=Math.min(1,(t-t0)/T);scrollTo({top:a+(z-a)*ease(u),behavior:'instant'});gl=u<1?requestAnimationFrame(f):0})};
let tick=0;addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;show()})},{passive:true});
let rs;const re=()=>{clearTimeout(rs);rs=setTimeout(()=>{const k=cur,w=E.clientWidth!==re.w;re.w=E.clientWidth;const d=scrollY+VH/2-(floors.find(f=>f.k===k)||floors[0]).y;measure();if(w&&ok&&scrollY<E.offsetTop+E.offsetHeight-VH/2)scrollTo({top:(floors.find(f=>f.k===k)||floors[0]).y+d-VH/2,behavior:'instant'});show()},120)};re.w=E.clientWidth;addEventListener('resize',re);
E.addEventListener('click',e=>{const g=e.target.closest('[data-go]'),a=e.target.closest('.ef a'),b=e.target.closest('[data-floors]');stop();
 if(g){const i=floors.findIndex(f=>f.k===cur)+ +g.dataset.go;if(floors[i])goto(floors[i].k)}
 if(a){e.preventDefault();$('.ef').classList.remove('on');$('[data-floors]').setAttribute('aria-expanded','false');goto(a.dataset.f)}
 if(b){const o=$('.ef').classList.toggle('on');b.setAttribute('aria-expanded',o)}
 if(e.target.closest('[data-ride]'))ride()});
addEventListener('keydown',e=>{if(/^(Arrow(Up|Down)|Page|Home|End| )/.test(e.key))stop();if(e.key==='Escape'){stop();$('.ef').classList.remove('on')}});
// ── 저절로 올라가기: 층마다 잠깐 머문다. 만지거나 굴리면 멈춘다
let rid=0;const stop=()=>{cancelAnimationFrame(rid);rid=0;halt()};
function ride(){let i=Math.max(0,floors.findIndex(f=>f.k===cur));window.elMoved=1;const leg=()=>{if(++i>=floors.length)return stop();const a=scrollY,b=floors[i].y-VH/2;let t0;const f=t=>{t0??=t;const u=Math.min(1,(t-t0)/3600),s=ease(u);scrollTo({top:a+(b-a)*s,behavior:'instant'});rid=u<1?requestAnimationFrame(f):requestAnimationFrame(function w(q){t0=q;rid=requestAnimationFrame(function z(r){rid=r-t0<4200?requestAnimationFrame(z):(leg(),rid)})})};rid=requestAnimationFrame(f)};leg()}
for(const n of['wheel','touchstart','pointerdown'])addEventListener(n,()=>{window.elMoved=1;stop()},{passive:true});
if(!still)$('[data-ride]').hidden=false;
// ── 영상: 가까이 오면 받아서 틀고, 벗어나면 멈춘다
const save=navigator.connection&&navigator.connection.saveData;
if(!still&&!save){const o=new IntersectionObserver(l=>l.forEach(({target:v,isIntersecting:s})=>{if(s){if(!v.src){v.src=v.dataset.src;v.addEventListener('playing',()=>v.classList.add('on'),{once:true})}v.play().catch(()=>{})}else v.pause()}),{rootMargin:'25% 0px'});E.querySelectorAll('video').forEach(v=>o.observe(v))}
// ── 날씨 알갱이
const cv=$('canvas'),g=cv.getContext('2d');let W=0,Hh=0,D=1,N=[],on=false,raf=0,prev=0,met=null,nextMet=0;
const mid=(x,a,b,c,d)=>x<=a||x>=d?0:x<b?(x-a)/(b-a):x<=c?1:(d-x)/(d-c);
function fit(){W=cv.clientWidth;Hh=cv.clientHeight;D=Math.min(devicePixelRatio||1,1.5);cv.width=W*D;cv.height=Hh*D;const n=Math.round(Math.min(230,W*Hh/4800));N=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*Hh,z:.35+Math.random()*.65,s:Math.random()*6.28}))}
function draw(t){raf=requestAnimationFrame(draw);const dt=Math.min(.05,(t-prev)/1000||0);prev=t;const dy=scrollY-lastY;lastY=scrollY;vel+=(dy-vel)*.25;
 g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,Hh);
 const rain=mid(H,-1,0,.35,1.05)+mid(H,1.75,2,2.2,2.6)*.55,snow=mid(H,2,2.7,4.4,6.8),gale=mid(H,6,8.2,9.6,11.4),T=t/1000;
 cab.style.setProperty('--sw',(Math.sin(T*.9)*.35+gale*(1.4+Math.sin(T*2.3)*1.1)).toFixed(2)+'deg');
 cab.style.setProperty('--by',Math.max(-16,Math.min(16,vel*.3)).toFixed(1)+'px');// 오를 때 살짝 앞서 뜬다
 const drift=-vel*.45;// 엘리베이터가 오르면 알갱이는 더 빨리 내려간다
 if(rain>.01||snow>.01||gale>.01)for(const p of N){let vx=0,vy=0;
  if(gale>.3){vx=760*p.z;vy=30}else if(snow>rain){vx=Math.sin(T+p.s)*16;vy=52*p.z+12}else{vx=-46*p.z;vy=780*p.z}
  p.x+=vx*dt;p.y+=vy*dt+drift*p.z;if(p.y>Hh+24)p.y-=Hh+48;if(p.y<-24)p.y+=Hh+48;if(p.x>W+40)p.x-=W+80;if(p.x<-40)p.x+=W+80;
  if(gale>.3){g.strokeStyle=`rgba(255,255,255,${.5*gale*p.z})`;g.lineWidth=1.3*p.z;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-46*p.z,p.y-2);g.stroke()}
  else if(snow>rain){g.fillStyle=`rgba(255,255,255,${.92*snow*p.z})`;g.beginPath();g.arc(p.x,p.y,3.1*p.z,0,6.3);g.fill()}
  else{g.strokeStyle=`rgba(74,104,124,${.42*rain*p.z})`;g.lineWidth=1.2*p.z;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x+1.2,p.y-20*p.z);g.stroke()}}
 // 별똥별: 중간권에서 이따금 하나씩, 천천히 밝아졌다 사라진다
 if(H>72&&H<108){if(!met&&t>nextMet)met={x:W*(.35+Math.random()*.55),y:Hh*(.08+Math.random()*.25),t};if(met){const u=(t-met.t)/1500;if(u>=1){met=null;nextMet=t+2600+Math.random()*3200}else{const a=Math.sin(u*Math.PI)*.85,x=met.x-W*.16*u,y=met.y+Hh*.15*u,q=g.createLinearGradient(x,y,x+W*.09,y-Hh*.085);q.addColorStop(0,`rgba(255,226,160,${a})`);q.addColorStop(1,'rgba(255,226,160,0)');g.strokeStyle=q;g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+W*.09,y-Hh*.085);g.stroke()}}}
}
if(!still){fit();addEventListener('resize',fit);const run=()=>{const r=on&&!document.hidden;if(r&&!raf){prev=performance.now();lastY=scrollY;raf=requestAnimationFrame(draw)}else if(!r){cancelAnimationFrame(raf);raf=0}};new IntersectionObserver(l=>{on=l[0].isIntersecting;run()}).observe(E);document.addEventListener('visibilitychange',run)}
measure();show();
const start=()=>{measure();const k=location.hash.startsWith('#f-')&&location.hash.slice(3);if(k&&!window.elMoved&&floors.some(f=>f.k===k)){goto(k,'instant');window.elMoved=0}ok=true;show()};
document.readyState==='complete'?start():addEventListener('load',start);
})();
