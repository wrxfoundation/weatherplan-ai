// 「비 새는 집」의 규칙. 화면을 모른다. 방바닥은 x(-RX..RX) z(-RZ..RZ), 창문은 안쪽 벽(z=-RZ) 가운데
export const DT=1/60,RX=2.8,RZ=3.9,FALL=.62,TAU=Math.PI*2;
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// 그릇: r 입 넓이, cap 담는 방울 수, sp 끄는 빠르기, nt 소리
export const POT={pan:{n:'양은 냄비',r:.56,cap:20,sp:15},cup:{n:'찻잔',r:.4,cap:10,sp:20},basin:{n:'대야',r:.86,cap:30,sp:11},kettle:{n:'무쇠솥',r:.64,cap:50,sp:9},jar:{n:'항아리',r:.52,cap:36,sp:12}};
export const SKY={drizzle:{n:'보슬비',h:''},shower:{n:'소나기',h:'새는 데가 늘어남'},wind:{n:'비바람',h:'물 새는 자리가 움직임'},cat:{n:'비 피해 온 고양이',h:'누르면 비켜 줌'},dark:{n:'정전',h:'소리와 번쩍임으로 찾기'},pour:{n:'장대비',h:'굵은 물줄기는 금방 참'}};
export const WIN={x:0,z:-RZ+.25,w:1.25};
const euclid=(k,n,o)=>Array.from({length:n},(_,i)=>((i+o)*k)%n<k);
export function start(seed){const s={r:rng(seed*7919+13),t:0,bt:0,step:-1,bpm:96,score:0,combo:0,best:0,got:0,miss:0,flood:0,leaks:[],drops:[],pots:[],ev:[],sky:'drizzle',skyT:0,wave:0,wind:0,cat:null,item:null,drag:null,tx:0,tz:0,dumps:0,nextLeak:1,won:0,seal:0,bag:{}};addPot(s,'pan',-.9,.6);addPot(s,'cup',1.2,1.2);return s}
const addPot=(s,k,x,z)=>{const p={k,...POT[k],x,z,vx:0,vz:0,w:0,id:s.pots.length,tilt:0};s.pots.push(p);s.ev.push(['pot',p]);return p};
const spot=s=>{let b=null,bd=-1;for(let i=0;i<14;i++){const x=(s.r()*2-1)*(RX-.55),z=mix(-RZ+1.15,RZ-.6,s.r());let d=9;for(const l of s.leaks)d=Math.min(d,Math.hypot(l.x-x,l.z-z));if(d>bd&&d>1.3){bd=d;b=[x,z];if(d>1.7)break}}return b};
const want=s=>{const t=s.t;let n=1+ss(4,12,t)+ss(22,40,t)+ss(40,90,t)+ss(300,500,t)*3;if(s.sky==='shower')n+=ss(0,60,t);if(s.sky==='dark')n-=.6;return Math.min(8,Math.round(n))};
const openLeak=s=>{const p=spot(s);if(!p)return;const big=s.sky==='pour'&&s.r()<.4&&!s.leaks.some(l=>l.big)||s.t>150&&s.r()<.12,k=[1,2,2,3,3,4,5][Math.min(6,s.r()*(2+s.t/45)|0)];s.leaks.push({x:p[0],z:p[1],big,pat:euclid(big?8:k,16,s.r()*16|0),age:-1.1,life:mix(6.5,6.5,ss(10,260,s.t))*(.75+s.r()*.6),f:s.r()*TAU,hit:0});s.ev.push(['leak',s.leaks.at(-1)])};
const WAVES=['shower','wind','cat','dark','pour'];
function nextSky(s){s.wave++;const k=s.wave%2===0?'drizzle':s.wave<=9?WAVES[(s.wave-1)/2|0]:WAVES[s.r()*5|0];s.sky=k;s.skyT=k==='drizzle'?mix(9,5,ss(60,240,s.t)):k==='dark'?10:mix(15,19,s.r());s.wind=0;if(k==='wind')s.wind=(s.r()<.5?-1:1)*mix(.28,.55,ss(40,240,s.t));if(k==='cat'||s.t>170&&s.r()<.4)s.cat={x:s.r()<.5?-RX-.6:RX+.6,z:s.r()*3-1,t:0,st:'walk',go:null,n:0};s.ev.push(['sky',k]);
  if(s.wave===2)addPot(s,'basin',0,RZ-.9);if(s.wave===5)addPot(s,'kettle',-1.6,RZ-.9);if(s.wave===9)addPot(s,'jar',1.6,RZ-.9)}
const spill=(s,x,z,a,why)=>{s.flood+=a*.042;s.ev.push(['miss',x,z,a,why])};
export function step(s){const dt=DT;if(s.dead)return;s.t+=dt;s.bpm=mix(96,138,ss(10,260,s.t));s.bt+=dt*s.bpm/60*4;const st=Math.floor(s.bt);
  if((s.skyT-=dt)<=0&&s.t>14)nextSky(s);s.flood=Math.max(0,s.flood-dt*.007);
  if((s.nextLeak-=dt)<=0&&s.leaks.filter(l=>l.life>1.2).length<want(s)){openLeak(s);s.nextLeak=mix(1.1,.45,ss(20,240,s.t))}
  for(const l of s.leaks){l.age+=dt;l.life-=dt;l.hit*=Math.exp(-dt*8);if(s.wind){l.x+=s.wind*dt*(.7+.5*Math.sin(s.t*1.3+l.f));l.z+=Math.sin(s.t*.9+l.f)*.18*dt;if(Math.abs(l.x)>RX-.45)l.x-=Math.sign(l.x)*(2*RX-1)}}
  s.leaks=s.leaks.filter(l=>l.life>0);
  if(st!==s.step){s.step=st;s.ev.push(['step',st]);for(const l of s.leaks)if(l.age>0&&l.pat[st%16])s.drops.push({x:l.x,z:l.z,y:1,t:0,a:l.big?1.3:1,l})}
  // 그릇 끌기: 가득 찬 채로 홱 끌면 출렁 넘친다
  for(const p of s.pots){const on=s.drag===p,full=p.w/p.cap;let ax=0,az=0;if(on){const dx=s.tx-p.x,dz=s.tz-p.z,d=Math.hypot(dx,dz),sp=p.sp*(1-.35*full),v=Math.min(sp,d*18),nx=d>1e-4?dx/d*v:0,nz=d>1e-4?dz/d*v:0;const k=1-Math.exp(-dt*(18-8*full));ax=nx-p.vx;az=nz-p.vz;p.vx+=ax*k;p.vz+=az*k}else{const k=Math.exp(-dt*12);p.vx*=k;p.vz*=k}p.x=clamp(p.x+p.vx*dt,-RX+.3,RX-.3);p.z=clamp(p.z+p.vz*dt,-RZ+.3,RZ-.3);
    const v=Math.hypot(p.vx,p.vz);p.tilt+=((v*full)-p.tilt)*(1-Math.exp(-dt*9));if(full>.55&&p.tilt>6.6){const a=dt*9*(full-.45)*(p.tilt-6.2);p.w=Math.max(0,p.w-a);p.sl=(p.sl||0)+a;if(p.sl>1){p.sl-=1;spill(s,p.x,p.z,.8,'slosh')}}
    // 서로 밀어내기
    if(!on)for(const q of s.pots)if(q!==p&&q!==s.drag){const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz),m=(p.r+q.r)*.86;if(d<m&&d>1e-4){const k=(m-d)*.5;q.x=clamp(q.x+dx/d*k,-RX+.3,RX-.3);q.z=clamp(q.z+dz/d*k,-RZ+.3,RZ-.3)}}
    // 창밖으로 쏟기
    if(on&&p.w>=1&&p.z<-RZ+.75&&Math.abs(p.x-WIN.x)<WIN.w){const a=Math.floor(p.w);p.w=0;p.tilt=0;s.dumps++;const pt=Math.round(a*5*(full>.8?2:1));s.score+=pt;s.ev.push(['dump',p,a,pt,full>.8])}}
  for(const d of s.drops){d.t+=dt/FALL;d.y=1-d.t*d.t;if(d.t>=.93&&!d.done){let b=null;for(const p of s.pots){const q=Math.hypot(p.x-d.x,p.z-d.z);if(q<p.r&&(!b||q<b.q))b={p,q}}if(b){const p=b.p;d.done=1;if(p.w>=p.cap){spill(s,d.x,d.z,d.a*.8,'over');s.combo=0}else{p.w=Math.min(p.cap,p.w+d.a);s.combo++;s.best=Math.max(s.best,s.combo);s.got++;s.bag[p.k]=(s.bag[p.k]||0)+1;const m=1+Math.min(4,s.combo/25|0),pt=10*m*d.a;s.score+=pt;p.hit=1;s.ev.push(['catch',p,d,pt,m]);if(s.got%45===0&&!s.item){const c=spot(s)||[0,1];s.item={x:c[0],z:c[1],t:0};s.ev.push(['item',s.item])}}}else if(d.t>=1){d.done=1;s.miss++;s.combo=0;spill(s,d.x,d.z,d.a,'floor')}}}
  s.drops=s.drops.filter(d=>!d.done);
  // 널빤지: 새는 자리에 갖다 대면 막힌다
  if(s.item){s.item.t+=dt;if(s.item===s.drag){const k=1-Math.exp(-dt*20);s.item.x+=(s.tx-s.item.x)*k;s.item.z+=(s.tz-s.item.z)*k;for(const l of s.leaks)if(l.age>-.3&&Math.hypot(l.x-s.item.x,l.z-s.item.z)<.55){l.life=0;s.seal++;s.score+=200;s.ev.push(['seal',l]);s.item=null;s.drag=null;break}}if(s.item&&s.item.t>16){if(s.drag===s.item)s.drag=null;s.item=null}}
  // 고양이: 그릇으로 다가가 툭 민다
  const c=s.cat;if(c){c.t+=dt;if(c.st==='walk'){if(!c.go||c.go.w===undefined){const L=s.pots.filter(p=>p!==s.drag);c.go=L[s.r()*L.length|0]}const g=c.go,dx=g.x-c.x,dz=g.z-c.z,d=Math.hypot(dx,dz);if(d>g.r+.35){const v=mix(1,1.7,ss(60,240,s.t));c.x+=dx/d*v*dt;c.z+=dz/d*v*dt;c.a=Math.atan2(dx,dz)}else{c.st='paw';c.t=0}}else if(c.st==='paw'){if(c.t>.75){const g=c.go,a=c.a+(s.r()-.5)*.8;if(g!==s.drag){g.vx=Math.sin(a)*8.5;g.vz=Math.cos(a)*8.5;s.ev.push(['paw',g])}c.n++;c.go=null;c.st=c.n>2?'leave':'walk';c.t=0}}else{const dx=Math.sign(c.x||1)*(RX+1)-c.x;c.x+=Math.sign(dx)*3.6*dt;c.a=Math.atan2(dx,0);if(Math.abs(c.x)>RX+.7)s.cat=null}}
  if(s.flood>=1){s.flood=1;s.dead=1;s.ev.push(['dead'])}}
// 누르기: 가까운 것을 잡는다
export function grab(s,x,z){if(s.dead)return;const c=s.cat;if(c&&c.st!=='leave'&&Math.hypot(c.x-x,c.z-z)<.62){c.st='leave';c.t=0;s.score+=30;s.ev.push(['shoo',c]);return}let b=null;if(s.item){const d=Math.hypot(s.item.x-x,s.item.z-z);if(d<.75)b={o:s.item,d:d-.15}}for(const p of s.pots){const d=Math.hypot(p.x-x,p.z-z)-p.r*.7;if(d<.55&&(!b||d<b.d))b={o:p,d}}if(b){s.drag=b.o;s.tx=b.o.x;s.tz=b.o.z;s.ev.push(['grab',b.o])}return s.drag}
export const move=(s,x,z)=>{s.tx=clamp(x,-RX,RX);s.tz=clamp(z,-RZ,RZ)};
export const drop=s=>{if(s.drag){s.ev.push(['put',s.drag]);if(s.drag.vx){s.drag.vx*=.15;s.drag.vz*=.15}}s.drag=null};
// 자동 조종: re 는 알아채는 데 걸리는 초, sp 손 빠르기, j 자리 어긋남, pl 미리 비우는 눈
export const PEOPLE={novice:{re:1.1,sp:4.5,j:.34,pl:1},casual:{re:.8,sp:5.6,j:.2,pl:.9},good:{re:.42,sp:8.5,j:.1,pl:.75},master:{re:.2,sp:13,j:.05,pl:.8}};
export function pilot(q,seed=1){const r=rng(seed);let job=null,wait=0;return s=>{wait-=DT;if(job){const{p}=job;if(s.drag!==p){job=null;drop(s);wait=q.re*.3;return}let gx,gz;if(job.to==='win'){gx=WIN.x+(p.x>0?.5:-.5);gz=-RZ+.5;if(p.w<1){job=null;drop(s);wait=q.re*.25;return}}else{if(job.to.life<=0){job=null;drop(s);return}gx=job.to.x+job.ox;gz=job.to.z+job.oz}const dx=gx-s.tx,dz=gz-s.tz,d=Math.hypot(dx,dz),full=p.w/p.cap||0,v=(full>.5?Math.min(q.sp,3.4+q.sp*.24):q.sp)*DT;if(d<v){move(s,gx,gz);if(Math.hypot(p.x-gx,p.z-gz)<.12&&job.to!=='win'){if(!(s.wind&&q.re<.4&&r()<.9)){job=null;drop(s);wait=q.re*(.2+r()*.5)}else if(need(s).length)job=null,drop(s)}}else move(s,s.tx+dx/d*v,s.tz+dz/d*v);return}
  if(wait>0)return;const c=s.cat;if(c&&c.st!=='leave'&&r()<.5){grab(s,c.x,c.z);wait=q.re;return}
  const go=(p,to)=>{grab(s,p.x,p.z);if(s.drag!==p){drop(s);return}job={p,to,ox:(r()-.5)*2*q.j,oz:(r()-.5)*2*q.j};wait=q.re};
  const N=need(s);if(s.item&&s.leaks.length){const l=s.leaks.filter(l=>l.life>2).sort((a,b)=>b.pat.filter(Boolean).length-a.pat.filter(Boolean).length)[0];if(l){grab(s,s.item.x,s.item.z);if(s.drag===s.item){job={p:s.item,to:l,ox:0,oz:0};return}drop(s)}}
  const calm=!N.length,F=s.pots.filter(p=>p.w/p.cap>=(calm?q.pl:.93)).sort((a,b)=>b.w/b.cap-a.w/a.cap);if(F.length){go(F[0],'win');return}
  if(N.length){const l=N.sort((a,b)=>rate(b)-rate(a))[0],idle=s.pots.filter(p=>!s.leaks.some(l=>l.life>.1&&Math.hypot(l.x-p.x,l.z-p.z)<p.r));if(idle.length){const p=idle.sort((a,b)=>Math.hypot(a.x-l.x,a.z-l.z)-Math.hypot(b.x-l.x,b.z-l.z)+(a.w/a.cap-b.w/b.cap)*2)[0];go(p,p.w/p.cap>.6?'win':l)}else if(r()<.02){const p=s.pots.map(p=>({p,v:s.leaks.filter(l=>Math.hypot(l.x-p.x,l.z-p.z)<p.r).reduce((a,l)=>a+rate(l),0)})).sort((a,b)=>a.v-b.v)[0];if(p.v<rate(l))go(p.p,l)}}}}
const rate=l=>l.pat.filter(Boolean).length*(l.big?1.3:1),need=s=>s.leaks.filter(l=>l.age>-1&&l.life>.25&&!s.pots.some(p=>Math.hypot(l.x-p.x,l.z-p.z)<p.r*.9));
