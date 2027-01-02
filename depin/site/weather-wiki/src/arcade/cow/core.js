// 「소 돌리기」의 규칙. 회오리에 빙빙 도는 짐승을 놓아 제자리에 내려 준다. 화면과 소리는 여기에 없다
// 회오리는 (0,0), 들판은 +z 쪽. 누르고 있으면 힘이 차올랐다 빠졌다 하고, 떼면 그 순간 가던 쪽으로 날아간다
export const DT=1/60,TAU=Math.PI*2,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot;
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// 짐승: 이름, 내릴 곳, 멀리 가는 정도, 떠 있는 정도, 바람 타는 정도
export const BEAST={cow:{n:'소',at:'hay',k:1,air:1,w:1},pig:{n:'돼지',at:'mud',k:.86,air:.9,w:.7},duck:{n:'오리',at:'pond',k:1.08,air:1.5,w:1.7},sheep:{n:'양',at:'hay',k:.9,air:1,w:1,hop:6.5},hen:{n:'닭',at:'nest',k:.95,air:1.25,w:1.5},man:{n:'농부',at:'bed',k:1,air:1,w:1}};
export const SPOT={hay:{n:'건초 더미',r:2.7},mud:{n:'진흙탕',r:3},pond:{n:'연못',r:3.3},nest:{n:'둥지',r:2.3},bed:{n:'침대',r:2.3},wagon:{n:'건초 수레',r:2.5},tramp:{n:'트램펄린',r:2.1}};
export const SKY={clear:{n:'마른 회오리',h:''},gust:{n:'옆바람',h:'바람자루가 부는 쪽으로 밀림'},rev:{n:'거꾸로 도는 회오리',h:'반대쪽에서 놓기'},sway:{n:'비틀거리는 회오리',h:'회오리가 옆으로 오감'},rain:{n:'소나기',h:'내릴 자리가 흐리게 보임'}};
export const LV=[[0,'첫 회오리'],[4,'EF0'],[9,'EF1'],[15,'EF2'],[22,'EF3'],[30,'EF4'],[40,'EF5']];
export const LIFE=3;
export function start(seed){const s={seed,r:rng(seed*6151+7|0),t:0,th:-2.6,dir:1,pw:0,hold:0,ht:0,life:LIFE,score:0,combo:0,best:0,n:0,lv:0,turn:0,clock:12,cmax:12,spots:[],sky:'clear',wind:0,cx:0,fly:null,rest:.6,who:'cow',cnt:{},bulls:0,ev:[],dead:0,swayP:0,skyN:0};field(s,true);next(s,true);return s}
const X=z=>clamp(1.6+z*.235,2,9.5); // 세로 화면에서도 보이는 옆 너비
function put(s,k,o={}){const r=s.r,R=SPOT[k].r*mix(1.42,1,Math.min(1,s.n/14))*(1-Math.min(.25,Math.max(0,s.n-14)*.01));for(let i=0;i<50;i++){const z=o.z??(12+r()*22),x=(r()*2-1)*(X(z)-.5);if(s.spots.some(q=>hyp(q.x-x,q.z-z)<q.r+R+.9))continue;const q={k,x,z,r:R,vx:0,a:r()*TAU,id:s.turn+'-'+i+k,born:s.t};if(k==='wagon'){q.vx=(r()<.5?-1:1)*(1.3+Math.min(1.6,s.n*.05));q.W=X(z)}s.spots.push(q);return q}return null}
const pool=n=>n<3?['cow']:n<6?['cow','pig']:n<10?['cow','pig','duck']:n<15?['cow','pig','duck','sheep']:n<20?['cow','pig','duck','sheep','hen']:['cow','pig','duck','sheep','hen','man'];
// 들판을 새로 편다: 지금 나와 있는 짐승마다 내릴 곳이 하나는 있게
function field(s){s.spots=[];const P=pool(s.n);for(const k of new Set(P.map(p=>BEAST[p].at)))put(s,k);if(s.n<5)put(s,'hay');if(s.n>7&&s.r()<.6)put(s,'wagon');if(s.n>=6)put(s,'tramp',{z:13+s.r()*9})}
function next(s,first){const r=s.r,P=pool(s.n);s.turn++;let w;do w=P[r()*P.length|0];while(P.length>2&&w===s.who&&r()<.7);if(s.n===3&&!s.cnt.pig)w='pig';if(s.n===6&&!s.cnt.duck)w='duck';s.who=first?'cow':w;{const k=BEAST[s.who].at;if(!s.spots.some(q=>q.k===k)){if(!put(s,k)){s.spots=[];put(s,k)}}if(s.spots.length>6){const i=s.spots.findIndex(q=>q.k!==k);s.spots.splice(i,1)}}s.pw=0;s.hold=0;s.ht=0;s.cmax=s.clock=Math.max(5.2,12-s.n*.17);s.fly=null;
  // 하늘: 네 마리마다 바뀐다
  if(s.n>=5&&s.n%4===1&&s.skyAt!==s.n){s.skyAt=s.n;const L=s.sky==='clear'||s.n>24?['gust','rev','sway','rain'].filter(k=>k!==s.sky):['clear'];s.sky=L[r()*L.length|0];s.ev.push(['sky',s.sky]);s.wind=s.sky==='gust'?(r()<.5?-1:1)*(1.6+Math.min(2.4,s.n*.07)):0;s.dir=s.sky==='rev'?-1:1}
  s.ev.push(['next',s.who])}
export const pace=s=>.68+Math.min(.34,s.n*.03)+Math.min(.7,s.n*.014);
export const speed=s=>(1.85+s.pw*1.05)*pace(s);
export const rho=p=>4.4-p*1.1,high=p=>3.4+p*3.6;
// 지금 놓으면 어디로 가나(바람은 빼고)
export function shot(s,wind=0){const b=BEAST[s.who],ro=rho(s.pw),x=s.cx+Math.sin(s.th)*ro,z=Math.cos(s.th)*ro,dx=Math.cos(s.th)*s.dir,dz=-Math.sin(s.th)*s.dir,D=(5+s.pw*29)*b.k,T=(1.05+.75*s.pw)*b.air,w=wind*b.w*T*T*.5;return{x,z,h:high(s.pw),dx,dz,D,T,w,tx:x+dx*D+w,tz:z+dz*D}}
export function step(s,down,dt=DT){if(s.dead){s.t+=dt;return s}s.t+=dt;s.lv=LV.findLastIndex(l=>s.n>=l[0]);
  for(const q of s.spots)if(q.vx){q.x+=q.vx*dt;if(Math.abs(q.x)>q.W)q.vx=-Math.sign(q.x)*Math.abs(q.vx)}
  s.swayP+=dt*(.9+s.n*.01);const cw=s.sky==='sway'?Math.sin(s.swayP)*2.6:0;s.cx+=(cw-s.cx)*Math.min(1,dt*3);
  if(s.fly){const f=s.fly;f.t+=dt;if(f.t>=f.T)land(s);return s}
  s.th+=speed(s)*s.dir*dt;if(s.rest>0){s.rest-=dt;s.was=down;return s}
  s.clock-=dt;
  if(down&&(s.hold||!s.was)){if(!s.hold)s.ev.push(['hold']);s.hold=1;s.ht+=dt;const u=(s.ht/2.3)%2;s.pw=u<1?u:2-u}
  s.was=down;
  if(s.hold&&!down||s.clock<=0){const a=shot(s,s.wind);if(s.clock<=0&&!s.hold)s.late=1;s.fly={...a,t:0,hops:0,y0:a.h};s.hold=0;s.ev.push(['go',s.late?1:0]);s.late=0}
  return s}
export const flyAt=(f,t=f.t)=>{const u=clamp(t/f.T,0,1);return{x:f.x+f.dx*f.D*u+f.w*u*u,z:f.z+f.dz*f.D*u,y:f.h*(1-u)+4*(f.up??(1.6+f.D*.13))*u*(1-u)}};
function land(s){const f=s.fly,b=BEAST[s.who],x=f.tx,z=f.tz;let q=null,qd=9;for(const p of s.spots){const d=hyp(p.x-x,p.z-z)/p.r;if(d<1&&d<qd){q=p;qd=d}}
  const fits=q&&(q.k===b.at||q.k==='wagon'&&b.at==='hay');
  const again=(D,T,up,why)=>{s.fly={x,z,h:.6,dx:f.dx,dz:f.dz,D,T,w:0,tx:x+f.dx*D,tz:z+f.dz*D,t:0,up,hops:f.hops+1,tr:f.tr||why==='tramp'};s.ev.push(['hop',why,x,z,q])};
  if(q&&q.k==='tramp'&&f.hops<2){q.hit=s.t;return again(9.5,1.25,5,'tramp')}
  if(b.hop&&!f.hops&&!fits)return again(b.hop,.85,2.4,'wool');
  if(fits){const g=qd<.34?3:qd<.68?2:1,far=hyp(x,z)>27;s.combo++;s.best=Math.max(s.best,s.combo);const pts=Math.round([0,100,200,350][g]*(1+Math.min(12,s.combo-1)*.25)*(far?1.5:1)*(f.tr?2:1)/10)*10;s.score+=pts;s.n++;if(g===3)s.bulls++;s.cnt[s.who]=(s.cnt[s.who]||0)+1;q.hit=s.t;s.ev.push(['in',g,pts,q,x,z,{far,tr:f.tr,who:s.who}]);if(g===3&&s.bulls%5===0&&s.life<LIFE){s.life++;s.ev.push(['life'])}
    s.spots=s.spots.filter(p=>p!==q);if(s.n%4===0||LV.some(l=>l[0]===s.n))field(s);else put(s,q.k);const lv=LV.findIndex(l=>l[0]===s.n);if(lv>0)s.ev.push(['lv',lv])}
  else{if(!s.n&&!s.free){s.free=1}else s.life--;s.combo=0;s.ev.push(['out',q?q.k:'ground',x,z,s.who]);if(s.life<=0){s.dead=1;s.ev.push(['dead']);s.fly=null;return}}
  s.rest=.85;next(s)}
export const PEOPLE={novice:{j:.17,see:.25,aim:.9},casual:{j:.095,see:.6,aim:.6},good:{j:.05,see:.9,aim:.4},master:{j:.022,see:1,aim:.25}};
// 자동 조종: 언제 누르고 뗄지 앞을 내다보고, 손이 그만큼 어긋난다
export function pilot(P,seed=1){const r=rng(seed*97+3),g=()=>(r()+r()+r()+r()-2)*1.0;let turn=-1,t0=0,a=0,b=0,down=false;return s=>{if(s.fly||s.rest>0){return false}if(s.turn!==turn){turn=s.turn;t0=s.t;const B=BEAST[s.who];let best=null,bd=1;for(let w=.15;w<3.2&&bd>P.aim;w+=.2)for(let h=.35;h<Math.min(8,s.clock-w-.3);h+=.03){const q={...s,th:s.th,pw:0};let th=s.th;const k=pace(s);th+=1.85*k*s.dir*w;const n=Math.ceil(h/.03);let pw=0;for(let i=0;i<n;i++){const u=(i*.03/2.3)%2;pw=u<1?u:2-u;th+=(1.85+pw*1.05)*k*s.dir*.03}q.th=th;q.pw=pw;if(s.sky==='sway')q.cx=Math.sin(s.swayP+(w+h)*(.9+s.n*.01))*2.6*P.see;const e=shot(q,s.wind*P.see);let X=e.tx,Z=e.tz;const T=w+h+e.T;for(const p of s.spots){if(p.k!==B.at&&!(p.k==='wagon'&&B.at==='hay'))continue;let px=p.x+p.vx*T*P.see;if(Math.abs(px)>(p.W||99))px=Math.sign(px)*(2*p.W-Math.abs(px));const d=hyp(px-X,p.z-Z)/p.r;if(d<bd){bd=d;best=[w,h]}}if(bd<P.aim)break}const[w,h]=best||[.3,1.2];a=w;b=w+h+g()*P.j*(s.sky==='rain'?1.3:1)}
    const t=s.t-t0;return t>a&&t<b}}
