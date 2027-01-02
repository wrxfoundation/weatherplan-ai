// 「뱃길」의 규칙. 항구에서 짐을 고르고, 바람과 해류와 파도를 읽어 다음 항구에 댄다. 화면과 소리는 여기에 없다
// 바다는 x(오른쪽 +)와 p(목적지 쪽 +). 목적지는 늘 앞(p=L)이다. 벌이는 하나의 수로, 시간과 기름과 잃은 짐만큼 줄어든다
import{PORT,SEA,CARGO}from'./world.js';
export const DT=1/60,TAU=Math.PI*2,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot,wrap=a=>{a=(a+Math.PI)%TAU;return(a<0?a+TAU:a)-Math.PI};
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const VOY=5,HALF=64,GEAR=[4,8,11.5,15],GN=['천천히','알맞게','빠르게','한껏'];
// 배에 다는 것. 값은 살 때마다 뱃길 수에 따라 조금 오른다
export const UP={
  hold:{n:'배 늘리기',h:'짐칸 하나 더. 운임이 늘고 조금 둔해짐',c:260,max:3},
  bulb:{n:'둥근 뱃머리',h:'기름을 덜 씀',c:170},
  rotor:{n:'바람 기둥',h:'뒤바람과 옆바람을 밀어 주는 힘으로 바꿈',c:210},
  keel:{n:'옆지느러미',h:'옆으로 덜 흔들림',c:150},
  lash:{n:'단단히 묶기',h:'흔들려도 짐이 덜 떨어짐',c:120},
  bow:{n:'두꺼운 뱃머리',h:'부딪혀도 덜 다침. 얼음을 가르고 감',c:150},
  engine:{n:'큰 엔진',h:'모든 빠르기가 올라감',c:230},
  rudder:{n:'큰 키',h:'빨리 돎',c:120},
  radar:{n:'레이더',h:'안개 속 것과 폭풍 갈 길이 해도에 보임',c:130}};
const gs=(d,w)=>Math.exp(-d*d/(w*w));
// ── 바다 한 자락을 짠다. lv 는 0(첫 뱃길)~4
export function makeSea(edge,rev,seed,lv){const r=rng(seed*7919+13|0),E=SEA[edge],U=(a,b)=>a+(b-a)*r(),k=E.k,hard=lv/4,w={edge,rev,L:E.L*(1+lv*.03),cur:[],st:[],fog:[],ob:[],rg:[],base:{wx:0,wp:0,A:E.A||.14},sh:!!E.sh,canal:null,lv,t:0,nr:E.rogue?U(9,14):1e9,rogue:E.rogue||0,gate:0,G:E};
  const L=w.L,s=rev?-1:1;w.gate=U(-22,22);
  if(E.wind){w.base.wx=E.wind[0]*s;w.base.wp=E.wind[1]*s}
  // 해류 띠: 세기의 부호는 가는 쪽. 되돌아 흐르는 띠가 곁에 하나 더 있다
  const ribbon=(x,f,o={})=>w.cur.push({x,f,w:o.w||U(8,11),a:o.a??U(7,15),l:o.l||U(70,110),q:U(0,6),p0:o.p0??-40,p1:o.p1??L+40});
  if(E.cur){const side=r()<.5?-1:1;ribbon(side*U(18,34),E.cur*s);ribbon(-side*U(24,40),-E.cur*.55*s)}else{ribbon(U(-38,38),(r()<.65?1:-1)*U(2.2,3.2),{p0:L*U(.1,.3),p1:L*U(.6,.9)})}
  const storm=(o)=>w.st.push({x:0,p:0,r:50,V:20,A:.9,vx:0,vp:0,k:'ty',spin:w.sh?-1:1,...o});
  if(E.ty)for(let i=0;i<E.ty+(lv>2?1:0);i++){const side=r()<.5?-1:1;storm({x:side*U(4,26),p:L*((i+.95)/(E.ty+1+(lv>2?1:0))+.08),r:U(46,56)+lv*3,V:U(18,21)+lv*1.6,A:.82+hard*.18,vx:-side*U(.2,.9),vp:-U(.2,1.3)})}
  if(E.low)for(let i=0;i<E.low;i++)storm({k:'low',x:U(-30,30),p:L*(i+1)/(E.low+1)+U(-20,20),r:U(52,66),V:U(13,16)+lv*1.5,A:.62+hard*.25,vx:U(-.8,.8),vp:-U(.3,1.4)});
  if(E.sq)for(let i=0;i<E.sq+Math.round(hard*2);i++)storm({k:'sq',x:U(-46,46),p:U(70,L-50),r:U(17,24),V:U(9,12),A:.5+hard*.2,vx:U(-2.4,2.4),vp:U(-1.6,.4),spin:0});
  if(E.fog)for(let i=0;i<E.fog;i++)w.fog.push({p:L*(i+.8)/(E.fog+.6),r:U(45,65),d:.85+hard*.15});
  const ob=(kk,x,p,R,o={})=>{w.ob.push({k:kk,x,p,r:R,vx:0,vp:0,a:U(0,TAU),s:r(),...o})},free=(x,p,R)=>p>45&&p<L-34&&!w.ob.some(o=>hyp(o.x-x,o.p-p)<o.r+R+5);
  const scat=(n,kk,f)=>{for(let i=0,g=0;i<n&&g++<400;){const x=U(-HALF,HALF),p=U(48,L-36),o=f(),R=o.r;if(!free(x,p,R))continue;ob(kk,x,p,R,o);i++}};
  if(E.canal){w.canal={a:U(5,9),l:U(60,85),q:U(0,6),w:mix(17,13.5,hard)};w.gate=0;w.cur=[];w.gust=1}
  if(E.ice){scat(Math.round(E.ice*(1+hard*.5)),'berg',()=>({r:U(3.6,7.5)}));scat(Math.round(E.ice*1.6),'floe',()=>({r:U(1.5,2.6)}))}
  if(E.reef)for(let i=0;i<E.reef+lv;i++){const p=U(75,L-55),x=U(-46,46),n=2+r()*3|0,d=U(-.7,.7);for(let j=0;j<n;j++){const a=x+Math.cos(d)*(j-n/2)*9,b=p+Math.sin(d)*(j-n/2)*9;if(free(a,b,3)||j)if(b>48&&b<L-36)ob('reef',a,b,U(3.2,5.4))}}
  if(E.boat)scat(E.boat+Math.round(hard*3),'boat',()=>{const v=U(1.2,2.6)*(r()<.5?-1:1);return{r:2,vx:v,a:v>0?Math.PI/2:-Math.PI/2}});
  if(E.whale)scat(E.whale,'whale',()=>({r:3,vx:U(-1,1),vp:U(.4,1.4)}));
  if(!w.canal){scat(2+(r()*2|0),'box',()=>({r:1.6}));if(lv>0&&r()<.6)scat(1,'raft',()=>({r:2.2}));if(r()<.25)scat(1,'duck',()=>({r:2.2}))}
  if(!w.canal)w.ob=w.ob.filter(o=>!(o.p>L-60&&Math.abs(o.x-w.gate)<16&&o.k!=='box'));
  return w}
export const canalX=(w,p)=>{const c=w.canal,e=ss(20,70,p)*ss(w.L-20,w.L-80,p);return c.a*Math.sin(p/c.l+c.q)*e},canalW=(w,p)=>mix(HALF,w.canal.w,ss(18,55,p));
export const curX=(c,p)=>c.x+c.a*Math.sin(p/c.l+c.q);
// 그 자리의 바람(wx,wp) · 해류(cx,cp) · 물결(A) · 비 · 안개
const O={};export function env(w,x,p,o=O){let wx=w.base.wx,wp=w.base.wp,A=w.base.A,cx=0,cp=0,rain=0,eye=0,dark=0;
  for(const c of w.cur){const e=ss(c.p0,c.p0+40,p)*ss(c.p1,c.p1-40,p);if(!e)continue;const d=x-curX(c,p);if(Math.abs(d)>c.w*2.4)continue;const g=gs(d,c.w)*e*c.f,sl=c.a/c.l*Math.cos(p/c.l+c.q),n=1/hyp(1,sl);cx+=g*sl*n;cp+=g*n}
  for(const s of w.st){const dx=x-s.x,dp=p-s.p,d=hyp(dx,dp)||.01;if(d>s.r*1.25)continue;const edge=ss(s.r*1.2,s.r*.8,d);
    if(s.k==='sq'){const g=ss(0,s.r*.5,d)*edge*s.V;wx+=dx/d*g;wp+=dp/d*g;A+=(s.A)*edge*(1-A);rain=Math.max(rain,ss(s.r,s.r*.7,d));dark=Math.max(dark,edge*.8);continue}
    const c=s.r*.3,f=(d<c?ss(0,1,d/c):(c/d)**.62)*edge,v=f*s.V,q=s.spin;
    // 도는 바람에 안으로 끌리는 바람을 조금, 폭풍이 움직이는 빠르기를 조금 보탠다
    wx+=-dp/d*v*q-dx/d*v*.28+s.vx*f*2;wp+=dx/d*v*q-dp/d*v*.28+s.vp*f*2;const e=s.k==='ty'?ss(s.r*.16,s.r*.07,d):0;eye=Math.max(eye,e);A+=f*s.A*(1-A)*(1-e*.55);rain=Math.max(rain,ss(.35,.75,f)*(1-e));dark=Math.max(dark,ss(.2,.8,f)*(1-e))}
  let fog=0;for(const f of w.fog)fog=Math.max(fog,f.d*ss(f.r,f.r*.55,Math.abs(p-f.p)));
  const calm=ss(w.L-34,w.L-16,p);A=mix(Math.min(1.05,A),.05,Math.max(calm,ss(26,6,p)));if(w.canal)A*=.25;
  o.wx=wx;o.wp=wp;o.cx=cx;o.cp=cp;o.A=A;o.rain=rain;o.eye=eye;o.dark=dark;o.fog=fog;o.w=hyp(wx,wp);return o}
// ── 한 철
export function start(seed,o={}){const r=rng(seed*6151+7|0),ids=Object.keys(PORT),s={seed,r,money:200,port:o.port||ids[r()*ids.length|0],voy:0,hull:100,up:{},ph:'port',log:[],ev:[],t:0,dead:0,done:0,seen:{},sum:{fuel:0,time:0,lost:0,pay:0}};s.ports=[s.port];offers(s);return s}
export const fuelPrice=s=>mix(.72,1.45,rng(s.seed*31+s.voy*977+5|0)());
export const size=s=>1+(s.up.hold||0)*.26;
function offers(s){const r=rng(s.seed*131+s.voy*7907+3|0),all=[];for(const e in SEA){const[a,b]=SEA[e].at;if(a===s.port)all.push([e,b,false]);else if(b===s.port)all.push([e,a,true])}for(let i=all.length;i-->1;){const j=r()*(i+1)|0;[all[i],all[j]]=[all[j],all[i]]}
  const ck=Object.keys(CARGO).filter(k=>s.voy||!CARGO[k].late),fp=fuelPrice(s);for(let i=ck.length;i-->1;){const j=r()*(i+1)|0;[ck[i],ck[j]]=[ck[j],ck[i]]}
  const easy=e=>(SEA[e].risk||1)<2;if(!s.voy)all.sort((a,b)=>easy(b[0])-easy(a[0]));
  s.offers=[0,1,2].map(i=>{const[e,to,rev]=all[i%all.length],S=SEA[e],c=CARGO[ck[i%ck.length]],head=(S.cur||0)*(rev?-1:1)*12+(S.wind?S.wind[1]*(rev?-1:1)*3.2:0),risk=S.risk||1,pay=Math.round((S.L*.62+risk*75-head*1.1)*c.k*(1+s.voy*.07)*mix(.9,1.14,r())/5)*5;return{sea:e,to,rev,cargo:ck[i%ck.length],pay,risk,seed:(s.seed*37+s.voy*101+i*17)%1e6}});
  // 조선소: 고치기와 두 가지
  const left=Object.keys(UP).filter(k=>(s.up[k]||0)<(UP[k].max||1));const pick=[];while(pick.length<3&&left.length)pick.push(left.splice(r()*left.length|0,1)[0]);if(s.voy&&!pick.includes('hold')&&(s.up.hold||0)<3&&r()<.55)pick[2]='hold';s.shop=pick;s.fp=fp}
export const price=(s,k)=>Math.round(UP[k].c*(1+.14*s.voy)*(k==='hold'?1+.35*(s.up.hold||0):1)/5)*5,fixCost=s=>Math.ceil((100-s.hull)*2.6);
export const buy=(s,k)=>{const c=price(s,k);if(s.ph!=='port'||s.money<c||!s.shop.includes(k))return false;s.money-=c;s.up[k]=(s.up[k]||0)+1;s.shop=s.shop.filter(x=>x!==k);return true};
// 돈이 모자라면 되는 만큼만 고친다
export const fix=s=>{const c=Math.min(s.money,fixCost(s));if(c<=0||s.ph!=='port')return 0;s.hull=Math.min(100,s.hull+c/2.6);if(s.hull>99.5)s.hull=100;s.money-=c;return c};
// 출항: 짐 하나를 싣고 바다로
export function sail(s,i){const o=s.offers[i],c=CARGO[o.cargo],h=s.up.hold||0,n=Math.round((c.q||12)*(1+h*.34));s.o=o;s.c=c;s.w=makeSea(o.sea,o.rev,o.seed,s.voy);s.ph='sea';s.t=0;
  s.x=0;s.p=4;s.hd=0;s.want=0;s.om=0;s.v=3;s.gear=1;s.roll=0;s.tilt=0;s.N=n;s.n=n;s.cut=0;s.gain=Math.round(o.pay*(1+h*.26));s.pay0=s.gain;s.fuel=0;s.late=0;s.extra=0;s.lostv=0;s.cool=0;s.slam=0;s.stun=0;s.shake=0;s.surf=0;s.rt=rng(o.seed*13+1|0);s.rage=0;s.hint=null;s.near={};s.out=null;s.sick=0;s.vx=0;s.vp=0;s.start=s.hull;
  s.K={burn:.9*(1+h*.14)*s.fp*(s.up.bulb?.76:1)*(c.burn||1),tau:(c.tau||2.3)*(1+h*.1),turn:(c.turn||1)*(s.up.rudder?1.32:1)*(1-h*.08),spd:s.up.engine?1.12:1,wind:c.wind||1,roll:(c.roll||1)*(s.up.keel?.58:1),lose:(s.up.lash?.5:1),hit:s.up.bow?.5:1,leak:o.pay*(1+h*.26)*(c.leak||.0042)};s.ev.push(['sail',o]);return s}
// 지금 1초에 새는 돈: [시간, 기름]
export const leak=s=>[s.K.leak,burn(s,s.v)];
const burn=(s,v)=>s.K.burn*(.12+(v/11.5)**3*2.35);
const lose=(s,k,why)=>{k=Math.min(s.n,Math.max(1,Math.round(k)));if(s.n<=0||k<=0)return;s.n-=k;const d=s.pay0*.82*k/s.N;s.gain-=d;s.lostv+=d;s.ev.push(['lose',k,why,Math.round(d)])};
const hurt=(s,d,why,o)=>{d*=s.K.hit;s.hull-=d;s.shake=1;s.ev.push(['hurt',d,why,o]);if(s.c.shock&&d>2)lose(s,d*s.c.shock,'shock');if(s.c.spill&&d>3){const q=s.pay0*Math.min(.3,d*.011);s.gain-=q;s.lostv+=q;s.ev.push(['spill',Math.round(q)])}if(s.hull<=0){s.hull=0;s.dead=1;s.ph='sunk';s.ev.push(['sunk'])}};
export function step(s,dt=DT){if(s.ph!=='sea')return s;const w=s.w,K=s.K,e=env(w,s.x,s.p,s.e||(s.e={}));s.t+=dt;w.t+=dt;s.cool-=dt;
  for(const q of w.st){q.x+=q.vx*dt;q.p+=q.vp*dt}
  if(w.gust){w.gt=(w.gt||3)-dt;if(w.gt<0){w.gd=w.gd?0:(s.rt()<.5?-1:1);w.gt=w.gd?2.6+s.rt()*1.6:2.2+s.rt()*2;if(w.gd)s.ev.push(['gust',w.gd])}w.base.wx+=(((w.gd||0)*(15+w.lv*1.6))-w.base.wx)*Math.min(1,dt*1.6)}
  const ch=Math.cos(s.hd),sh=Math.sin(s.hd),al=e.wx*sh+e.wp*ch,ac=e.wx*ch-e.wp*sh,wind=e.w;
  // 물결은 바람을 따라 간다. rel 0 이면 뒤에서 오는 물결
  const wd=wind>1?Math.atan2(e.wx,e.wp):0,rel=wrap(s.hd-wd),beam=wind>1?Math.sin(rel)**2:0,head=wind>1?Math.max(0,-Math.cos(rel)):0;s.rel=rel;s.beam=beam;
  // 키: 바라는 쪽으로 천천히 돈다. 센 물결은 뱃머리를 흔든다
  const dh=wrap(s.want-s.hd),wob=Math.sin(s.t*1.7)*.34*ss(.45,1,e.A)+(s.surf>0?Math.sin(s.t*5)*.2:0),om=clamp(dh*2.2,-1,1)*.95*K.turn*(.34+.66*Math.min(1,s.v/10));s.om+=(om+wob*.5-s.om)*Math.min(1,dt*3.2);s.hd=wrap(s.hd+s.om*dt);
  // 빠르기: 엔진 + 바람이 미는 힘 - 물결이 붙드는 힘
  const push=al*(al>0?(s.up.rotor?.34:.15):.15)+(s.up.rotor?Math.abs(ac)*.1:0);let tv=(GEAR[s.gear]*K.spd+push)*(1-.42*ss(.25,1,e.A)*head);if(s.stun>0){s.stun-=dt;tv*=.15}if(s.surf>0){s.surf-=dt;tv+=7}tv=Math.max(1.2,tv);s.v+=(tv-s.v)*Math.min(1,dt/(tv<s.v?K.tau*.9:K.tau));
  const dr=ac*.085*K.wind;s.vx=sh*s.v+ch*dr+e.cx;s.vp=ch*s.v-sh*dr+e.cp;s.x+=s.vx*dt;s.p+=s.vp*dt;
  // 돈이 샌다
  const b=burn(s,s.v<4?s.v:Math.max(GEAR[s.gear]*K.spd,4));s.fuel+=b*dt;const lk=K.leak*(s.c.hot&&!e.rain?1:1);s.late+=lk*dt;s.gain-=(b+lk)*dt;
  // 옆 물결은 배를 눕히고, 맞받는 물결은 빠를수록 세게 때린다
  const sea=Math.max(0,e.A-.3);s.roll+=(sea*beam*1.75*K.roll-s.roll*.85)*dt;s.roll=clamp(s.roll,0,1.5);
  if(s.roll>.5&&!s.c.spill){s.rage+=dt*(s.roll-.4)*2.1*K.lose;if(s.rage>1){s.rage=0;lose(s,s.N*.09,'roll')}}
  if(s.c.spill&&s.roll>.75){s.rage+=dt;if(s.rage>1.4){s.rage=0;hurt(s,4,'roll')}}
  s.slam-=dt;const hit=head*e.A*(s.v/11.5)**1.5;if(hit>.5&&s.slam<0){s.slam=1.5;s.v*=.8;s.ev.push(['slam',hit]);hurt(s,(hit-.42)*17,'slam')}
  if(s.c.sick){s.sick+=dt*(s.roll+hit*.8+Math.max(0,e.A-.45)*.5);if(s.sick>1.3){s.sick=0;lose(s,1,'sick')}}
  if(s.c.wet&&e.rain>.4){s.wet=(s.wet||0)+dt*e.rain;if(s.wet>1.5){s.wet=0;lose(s,1,'wet')}}
  if(e.eye>.6&&!s.near.eye){s.near.eye=1;const g=Math.round(s.pay0*.12);s.gain+=g;s.extra+=g;s.ev.push(['eye',g])}
  if(al>11&&!s.near.ride){s.rideT=(s.rideT||0)+dt;if(s.rideT>2.4){s.near.ride=1;s.ev.push(['ride'])}}
  // 물마루 하나: 뱃머리로 받으면 넘고, 옆으로 맞으면 눕고, 뒤에서 받으면 탄다
  w.nr-=dt;if(w.nr<0&&s.p<w.L-90){w.nr=mix(13,8,w.lv/4)+s.rt()*6;const a=w.rgd??(w.rgd=(s.rt()-.5)*2.4+(s.rt()<.6?Math.PI:0)),D=72;w.rg.push({x:s.x+s.vx*3-Math.sin(a)*D,p:s.p+s.vp*3-Math.cos(a)*D,a:a+(s.rt()-.5)*.5,l:30,v:10.5,h:1,hit:0,t:0});w.rgd=wrap(w.rgd+(s.rt()-.5)*1.6);s.ev.push(['rogue',w.rg.at(-1)])}
  for(const q of w.rg){q.t+=dt;const sx=Math.sin(q.a),sp=Math.cos(q.a);q.x+=sx*q.v*dt;q.p+=sp*q.v*dt;const dx=s.x-q.x,dp=s.p-q.p,al2=dx*sx+dp*sp,si=dx*sp-dp*sx;if(!q.hit&&Math.abs(al2)<2.4&&Math.abs(si)<q.l){q.hit=1;const rl=Math.abs(wrap(s.hd-q.a));if(rl>2.25){s.ev.push(['over',q]);if(s.gear>1)hurt(s,7,'slam');s.v*=.7}else if(rl<.75){s.surf=2.4;s.ev.push(['surf',q])}else{s.roll=1.35;s.tilt=Math.sign(Math.sin(s.hd-q.a))||1;s.ev.push(['broad',q]);lose(s,s.N*.2*K.lose+1,'broad');hurt(s,11,'broad');s.x+=sx*3;s.p+=sp*3}}}
  w.rg=w.rg.filter(q=>q.t<20);
  // 부딪힘과 건짐
  for(const o of w.ob){if(o.gone)continue;o.x+=o.vx*dt;o.p+=o.vp*dt;if(Math.abs(o.x)>HALF&&o.vx*o.x>0){o.vx*=-1;o.a=-o.a}if(Math.abs(o.p-s.p)>20||Math.abs(o.x-s.x)>20)continue;const dx=s.x-o.x,dp=s.p-o.p,d=dist(s,o),R=o.r+.95;
    if(o.k==='whale'&&d<11&&!o.met&&d>R+1.2){o.met=1;const g=Math.round(s.pay0*.03);s.gain+=g;s.extra+=g;s.ev.push(['whale',g,o])}
    if(d>R+(o.k==='box'||o.k==='raft'||o.k==='duck'?1.2:0))continue;
    if(o.k==='box'||o.k==='duck'){o.gone=1;const g=Math.round(s.pay0*.06);s.gain+=g;s.extra+=g;s.ev.push([o.k,g,o])}
    else if(o.k==='raft'){if(s.v<9.2){o.gone=1;const g=Math.round(s.pay0*.16);s.gain+=g;s.extra+=g;s.ev.push(['raft',g,o])}else if(!o.miss){o.miss=1;s.ev.push(['miss',0,o])}}
    else if(o.k==='floe'){o.gone=1;if(s.up.bow)s.ev.push(['crush',0,o]);else{s.v*=.72;hurt(s,2.4,'floe',o);s.ev.push(['crush',1,o])}}
    else if(s.cool<0){s.cool=1.1;const n=hyp(dx,dp)||1,v=s.v;bounce(s,dx/n,dp/n,R-d+.6);if(o.k==='whale'){const g=Math.round(s.pay0*.1);s.gain-=g;s.lostv+=g;hurt(s,4,'whale',o);s.ev.push(['whalehit',g,o])}else hurt(s,7+v*1.25,o.k,o);if(o.k==='boat'){o.vx=0;o.gone=1}}}
  // 물길의 가장자리와 방파제
  if(w.canal){const c=canalX(w,s.p),W=canalW(w,s.p)-2.2,d=s.x-c;if(Math.abs(d)>W){const g=Math.sign(d);s.x=c+g*W;if(s.cool<0){s.cool=1.6;hurt(s,5+s.v*.55,'bank',{x:s.x+g*4,p:s.p+2,r:3});s.v*=.25;s.stun=1.1;s.ev.push(['bank',g])}s.hd=wrap(s.hd-g*dt*1.4)}}
  else if(Math.abs(s.x)>HALF){s.x=Math.sign(s.x)*HALF;if(!s.hint)s.hint=s.ev.push(['edge'])}
  const bw=w.L-18,gw=w.canal?30:13;if(!w.canal&&s.p>bw-2&&s.p<bw+2.4&&Math.abs(s.x-w.gate)>gw-1.4){const v=s.v;s.p=bw-2.2;s.v*=.2;s.stun=.8;if(s.cool<0){s.cool=1.4;hurt(s,6+v*1.1,'wall',{x:s.x,p:bw+5,r:2})}s.x+=Math.sign(w.gate-s.x)*dt*5}
  if(s.p>bw+2.4&&!w.canal)s.x=clamp(s.x,w.gate-gw-6,w.gate+gw+6);
  if(s.p<1){s.p=1}
  if(s.p>=w.L&&s.ph==='sea')dock(s);return s}
// 배는 길쭉하니 뱃머리에서 뱃고물까지 일곱 곳에서 잰다. 짐칸을 늘리면 뒤로 길어진다(view.js 의 배 길이와 같다)
const dist=(s,o)=>{let m=99;const b=-5.2-(s.up.hold||0)*1.3;for(let i=0;i<7;i++){const k=b+(4.8-b)*i/6, d=hyp(s.x+Math.sin(s.hd)*k-o.x,s.p+Math.cos(s.hd)*k-o.p);if(d<m)m=d}return m};
const bounce=(s,nx,np,k)=>{s.x+=nx*k;s.p+=np*k;s.v*=.3;s.stun=.5;s.roll=Math.max(s.roll,.5)};
function dock(s){const v=s.v,g=v<5.6?2:v<9.2?1:0;let bonus=0;if(g===2){bonus=Math.round(s.pay0*.08);s.gain+=bonus;s.extra+=bonus}else if(g===1)hurt(s,4,'dock');else{const q=s.pay0*.1;s.gain-=q;s.lostv+=q;hurt(s,(v-5)*(s.voy?2.4:1.3),'dock')}if(s.dead)return;
  s.ph='home';s.v=0;s.gain=Math.round(s.gain);s.money=Math.max(0,s.money+s.gain);s.out={g,v,bonus,gain:s.gain,pay:Math.round(s.pay0),fuel:Math.round(s.fuel),late:Math.round(s.late),lost:Math.round(s.lostv),extra:Math.round(s.extra),t:s.t,n:s.n,N:s.N,to:s.o.to,from:s.port,sea:s.o.sea,cargo:s.o.cargo,hull:s.hull};s.log.push(s.out);s.sum.fuel+=s.fuel;s.sum.time+=s.t;s.sum.lost+=s.lostv;s.ports.push(s.o.to);s.ev.push(['dock',g,s.out])}
// 항구에 든 뒤 다음 뱃길로. 다섯 번을 마치면 끝
export function next(s){if(s.ph!=='home')return;s.port=s.o.to;s.voy++;if(s.voy>=VOY){s.ph='end';s.done=1;s.ev.push(['end']);return}s.ph='port';offers(s)}
// ── 자동 조종. 솜씨는 내다보는 초, 흔들림, 빠르기 고르는 법으로 갈린다
export const PEOPLE={first:{h:1.6,j:.5,g:'full',every:.7,buy:0,pick:'rand'},some:{h:3,j:.22,g:'mid',every:.45,buy:1,pick:'pay'},good:{h:5,j:.1,g:'eco',every:.3,buy:1,pick:'net'},master:{h:7.5,j:0,g:'eco',every:.2,buy:2,pick:'net'}};
export function pilot(P,seed=1){const r=rng(seed*99+5),o={};let clock=0,n={};
  return s=>{clock-=DT;if(clock>0)return;clock=P.every;const w=s.w,left=w.L-s.p;
    const G=s.K;let gear=P.g==='full'?3:P.g==='mid'?2:0;if(P.g==='eco'){let b=-1e9;for(let g=1;g<4;g++){const v=GEAR[g]*G.spd,c=-(s.K.leak+burn(s,v))/v;if(c>b){b=c;gear=g}}}
    let best=-1e9,bh=0;const goal=Math.atan2(w.gate-s.x,Math.max(30,left-20));for(let i=-9;i<=9;i++){const a=i*.16;let x=s.x,p=s.p,hd=s.hd,v=s.v,sc=0,T=P.h,rr=s.roll;const q=.25;for(let t=0;t<T;t+=q){hd+=clamp(wrap(a-hd)*2.2,-1,1)*.8*G.turn*q;const e=env(w,x,p,o),ch=Math.cos(hd),sh=Math.sin(hd),al=e.wx*sh+e.wp*ch,ac=e.wx*ch-e.wp*sh;v+=(GEAR[gear]*G.spd+al*.15-v)*q/G.tau;x+=(sh*v+ch*ac*.085*G.wind+e.cx)*q;const dp=(ch*v-sh*ac*.085*G.wind+e.cp)*q;p+=dp;sc+=dp;
        if(P.h>2){const wd=Math.atan2(e.wx,e.wp),rl=wrap(hd-wd),bm=e.w>1?Math.sin(rl)**2:0,hh=e.w>1?Math.max(0,-Math.cos(rl)):0;rr+=(Math.max(0,e.A-.3)*bm*1.75*G.roll-rr*.85)*q;if(rr>.45)sc-=(rr-.4)*26*q;const k=hh*e.A*(v/11.5)**1.5;if(k>.45)sc-=(k-.4)*40*q;if(s.c.wet&&e.rain>.4)sc-=9*q}
        for(const ob of w.ob){if(ob.gone)continue;const ox=ob.x+ob.vx*t,op=ob.p+ob.vp*t,d=hyp(ox-x,op-p),good=ob.k==='box'||ob.k==='duck'||ob.k==='raft';if(good){if(d<3.5&&P.h>4)sc+=5*q/.25*(t<T-q?1:.5)/3}else if(d<ob.r+4.2)sc-=(ob.k==='floe'?7:26)*(1-t/T*.5)}
        for(const g of w.rg){const gx=g.x+Math.sin(g.a)*g.v*t,gp=g.p+Math.cos(g.a)*g.v*t,al2=(x-gx)*Math.sin(g.a)+(p-gp)*Math.cos(g.a);if(Math.abs(al2)<3&&P.h>2){const rl=Math.abs(wrap(hd-g.a));if(rl>.75&&rl<2.25)sc-=30}}
        if(w.canal){const d=Math.abs(x-canalX(w,p)),W=canalW(w,p)-3;if(d>W*.55)sc-=(d-W*.55)*3*q/.25}else{if(Math.abs(x)>HALF-3)sc-=20*q;if(p>w.L-24&&p<w.L-10&&Math.abs(x-w.gate)>10.5)sc-=40}}
      sc-=Math.abs(wrap(a-goal))*(left<130?16*(1-left/150):1.2);if(sc>best){best=sc;bh=a}}
    s.want=bh+(r()-.5)*2*P.j;
    // 물결을 맞받으면 늦추고, 항구 앞에서는 미리 늦춘다
    if(P.h>4){const e=env(w,s.x+Math.sin(s.hd)*s.v*1.2,s.p+Math.cos(s.hd)*s.v*1.2,o),wd=Math.atan2(e.wx,e.wp),hh=Math.max(0,-Math.cos(wrap(s.hd-wd)));while(gear>0&&hh*e.A*(GEAR[gear]/11.5)**1.5>.48)gear--;for(const g of w.rg)if(!g.hit&&hyp(g.x-s.x,g.p-s.p)<20&&gear>1)gear=1;const stop=(s.v-4)*G.tau*1.5+6;if(left<stop+4)gear=0}else if(P.h>2&&left<22)gear=0;s.gear=gear}}
// 항구에서 고르는 법
export function shopping(s,P,r){if(P.buy){if(s.hull<(P.buy>1?55:70))fix(s);const want=P.buy>1?['hold','bulb','rotor','keel','engine','lash','bow']:Object.keys(UP);if(s.voy<4)for(const k of want)if(s.shop.includes(k)&&price(s,k)<s.money*(P.buy>1?(s.voy<3?.95:.35):.6))buy(s,k)}
  let b=0,bv=-1e9;s.offers.forEach((o,i)=>{const S=SEA[o.sea],c=CARGO[o.cargo],v=P.pick==='rand'?r():P.pick==='pay'?o.pay:o.pay*(1-.05*o.risk)-S.L/11*o.pay*(c.leak||.0042)-S.L*.2*s.fp;if(v>bv){bv=v;b=i}});return b}
