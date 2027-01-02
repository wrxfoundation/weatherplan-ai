// 「사뿐히」의 규칙. 행글라이더로 바람을 읽고 정한 자리에 내려앉는다. 화면과 소리는 여기에 없다
// x 는 동쪽, y 는 북쪽, h 는 높이(m). 표적은 늘 (0,0)
export const DT=1/60,G=9.81,TAU=Math.PI*2;
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot;
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// 잔물결 결: 128칸이 되풀이되는 결 하나를 땅의 굴곡과 돌풍에 함께 쓴다(그림도 이 결로 풀밭의 물결을 그린다)
export const NN=128;const NZ=(()=>{const r=rng(77),a=new Float32Array(NN*NN);for(let i=0;i<a.length;i++)a[i]=r();return a})();
export const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),q=(a,b)=>NZ[(b&127)*NN+(a&127)];return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v)};
export const nz=NZ;

// ── 날씨: 이름과 읽는 법
export const SKY={
 calm:{n:'고요한 아침',h:'바람이 거의 없음. 발이 닿기 바로 앞에서 몸을 뒤로 젖히기'},
 steady:{n:'한결같은 바람',h:'깃발을 보고 맞바람으로 내려앉기'},
 cross:{n:'옆바람',h:'밀리는 만큼 바람 쪽으로 머리를 돌리기'},
 gust:{n:'돌풍',h:'풀밭을 훑는 물결이 바람. 물결이 닿기 전에 속도를 내 두기'},
 thermal:{n:'뭉게구름 한낮',h:'구름 밑은 오르고 그 둘레는 가라앉음'},
 ridge:{n:'산바람',h:'바람 받는 비탈은 오르고 산 뒤는 가라앉음'},
 shear:{n:'층층 바람',h:'높이마다 바람이 다름. 떠 있는 연기의 꺾임을 보기'},
 sea:{n:'바닷바람',h:'물 위에서 뭍으로 붊. 바람이 들어오는 금을 살피기'},
 fog:{n:'안개',h:'표적은 가까이 가야 보임. 불빛을 따라가기'},
 snow:{n:'눈보라',h:'흩날리는 눈이 바람의 길'},
 rain:{n:'소나기 앞',h:'비기둥 밑은 세게 가라앉고 찬 바람이 밀려 나옴'},
 dusk:{n:'해 질 녘',h:'땅이 식어 아래쪽 바람이 잦아듦. 낮은 데서 갑자기 느려짐'}};
const ORDER=[['calm'],['steady'],['cross','thermal'],['gust','ridge'],['sea','dusk'],['shear','rain','fog','snow']];

// 한 자리(표적 하나)를 만든다. lv 는 몇 번째 비행인지
export function makeSite(seed,lv){const r=rng(seed*131+lv*977+9|0),pick=a=>a[r()*a.length|0];
  const k=lv<ORDER.length?pick(ORDER[lv]):pick(['cross','gust','thermal','ridge','shear','sea','fog','snow','rain','dusk']),L=Math.min(1,lv/12),hard=Math.max(0,lv-12);
  const a=r()*TAU,D=350+r()*100+L*120,H=D/(7.1+r()*.7)-9; // 산꼭대기까지의 거리와 높이
  const W={k,seed,lv,D,H,sx:Math.cos(a)*D,sy:Math.sin(a)*D,R:Math.max(7,26-lv*1.25-hard*.2),amp:7+r()*6,ox:r()*128,oy:r()*128,th:[],woods:[],orbs:[],move:0};
  W.w0={calm:.6,steady:3.4,cross:3.6,gust:3.6,thermal:2,ridge:4.6,shear:4.2,sea:4,fog:1.6,snow:5,rain:3.2,dusk:4.6}[k]*(1+L*.25+Math.min(.35,hard*.03));
  // 바람이 불어 가는 쪽. 첫 바람은 맞바람(산꼭대기 쪽으로), 옆바람은 비스듬히
  const back=a+Math.PI;W.dir=k==='steady'?a+(r()-.5)*.7:k==='cross'?a+(r()<.5?1:-1)*(1.2+r()*.5):k==='calm'?r()*TAU:k==='ridge'?back+Math.PI+(r()-.5)*.8:lv<4?a+(r()-.5)*2.4:r()*TAU;
  W.turn=k==='shear'?(r()<.5?-1:1)*(1.6+r()*1.2):(r()-.5)*.3;W.gust={gust:.62,snow:.5,rain:.42,ridge:.25,thermal:.3}[k]??.12;W.gust*=1+L*.2;
  W.grad=k==='dusk'?1:.5;W.top=D; // 높이에 따라 바람이 세지는 정도
  if(k==='thermal'){for(let i=0;i<5;i++){const q=r()*TAU,d=90+r()*330;W.th.push({x:W.sx*.45+Math.cos(q)*d,y:W.sy*.45+Math.sin(q)*d,r:46+r()*22,w:3+r()*1.6})}W.th=W.th.filter(t=>hyp(t.x,t.y)>110)}
  if(k==='rain'){const s=r()<.5?1:-1;W.th.push({x:W.sx*.5-W.sy/D*s*150,y:W.sy*.5+W.sx/D*s*150,r:90,w:-4.6,rain:1})}
  if(k==='sea'){W.sea=W.dir;W.front=-40+r()*80} // 바다는 바람이 불어오는 쪽
  const nw=k==='calm'?1:2+(r()*3|0);for(let i=0;i<nw;i++){const q=r()*TAU,d=140+r()*170;const x=Math.cos(q)*d,y=Math.sin(q)*d;if(hyp(x-W.sx,y-W.sy)>220)W.woods.push({x,y,r:24+r()*26})}
  if(lv>7&&r()<.3)W.move=3+r()*3; // 움직이는 표적(뗏목 · 수레)
  W.ma=r()*TAU;
  for(let i=0;i<3;i++){const t=.28+i*.2+r()*.06,o=(r()-.5)*(150+L*60),x=W.sx*(1-t)-W.sy/D*o,y=W.sy*(1-t)+W.sx/D*o;W.orbs.push({x,y,h:mix(H+2,0,t*1.02)+10+r()*9})}
  for(const o of W.orbs)o.h=Math.max(o.h,ground(W,o.x,o.y)+9);
  // 나무와 집(그림에도 쓰고, 나무는 부딪힌다)
  W.trees=[];const put=(x,y,s)=>{if(!isSea(W,x,y))W.trees.push({x,y,s,r:3.2*s,k:r()*6|0,h:ground(W,x,y)})};
  for(const q of W.woods){const n=q.r*q.r/62|0;for(let i=0;i<n;i++){const b=r()*TAU,d=q.r*Math.sqrt(r());put(q.x+Math.cos(b)*d,q.y+Math.sin(b)*d,.85+r()*.4)}}
  for(let i=0;i<190;i++){const b=r()*TAU,d=98+r()**.7*610,x=Math.cos(b)*d,y=Math.sin(b)*d;if(hyp(x-W.sx,y-W.sy)>70&&noise(x/70+31,y/70)>.42)put(x,y,.7+r()*.5)}
  W.props=[];for(let i=0;i<9;i++){const b=r()*TAU,d=150+r()*330,x=Math.cos(b)*d,y=Math.sin(b)*d;if(hyp(x-W.sx,y-W.sy)>150&&!W.woods.some(q=>hyp(q.x-x,q.y-y)<q.r+12)){const sea=isSea(W,x,y);W.props.push({x,y,h:sea?-1.2:ground(W,x,y),k:sea?(r()<.6?'boat':'searock'):['house','house','barn','hay','mill','tower','hay'][i%7]})}}
  return W}
// 땅의 높이: 표적 둘레는 평평하고, 떠나는 산과 잔굴곡
export function ground(W,x,y){const d=hyp(x,y),q=ss(60,210,d),hx=x-W.sx,hy=y-W.sy,e=hyp(hx,hy),hill=W.H*Math.exp(-e*e/(2*84*84))+W.H*.42*Math.exp(-(((hx*W.sy-hy*W.sx)/W.D)**2)/(2*330*330)-(((hx*W.sx+hy*W.sy)/W.D-90)**2)/(2*120*120));
  let b=(noise(x/95+W.ox,y/95+W.oy)-.35)*W.amp*2.2+(noise(x/33+W.oy,y/33+W.ox)-.5)*W.amp*.5;if(W.k==='sea'){const u=-(x*Math.cos(W.dir)+y*Math.sin(W.dir));b=mix(b,-4,ss(70,130,u))}return q*b*ss(50,210,e)+hill*ss(60,260,d)}
export const isSea=(W,x,y)=>W.k==='sea'&&ground(W,x,y)<-1.2;
// 바람: [동, 북, 위]
export function air(W,x,y,h,t){const a=Math.max(0,h-ground(W,x,y)),f=mix(1,.38+.62*ss(0,1,(a/34)**.7),W.grad===1?1:.72)*(1+.25*Math.min(1,a/110)),dir=W.dir+W.turn*ss(12,70,a),c=Math.cos(dir),s=Math.sin(dir);
  let w=W.w0*f;const gx=(x-Math.cos(W.dir)*W.w0*1.9*t)/62,gy=(y-Math.sin(W.dir)*W.w0*1.9*t)/62,g=noise(gx,gy);w*=1+W.gust*(ss(.5,.85,g)*1.9-.45);
  if(W.k==='sea'){const u=-(x*Math.cos(W.dir)+y*Math.sin(W.dir));w*=mix(.15,1,ss(-60,10,u-W.front+40+t*1.1))}
  let wx=c*w,wy=s*w,wz=0;
  const e=14,sl=(ground(W,x+c*e,y+s*e)-ground(W,x-c*e,y-s*e))/(2*e);wz+=clamp(sl*w*1.05,-3.4,3.4)*Math.exp(-a/46);
  for(const q of W.th){const d=hyp(x-q.x,y-q.y)/q.r,up=q.w>0?ss(2,26,a):1;if(d<2.6){wz+=q.w*up*(Math.exp(-d*d*1.1)-(q.w>0?.34*Math.exp(-((d-1.6)**2)*5):0));if(q.rain){const o=Math.exp(-((d-1)**2)*2)*4.2*(1-ss(30,80,a));wx+=(x-q.x)/q.r/d*o;wy+=(y-q.y)/q.r/d*o}}}
  for(const q of W.woods){const dx=x-q.x,dy=y-q.y,l=dx*c+dy*s,m=Math.abs(-dx*s+dy*c);if(l>0&&l<q.r+95&&m<q.r)wz-=w*.3*(1-ss(q.r,q.r+95,l))*Math.exp(-a/16)}
  wz+=(noise(gx*2.1+9,gy*2.1+3)-.5)*W.gust*w*.7*ss(1,14,a);return[wx,wy,wz]}

// ── 날개
export const V0=10,sinkOf=(v,b)=>{const c=Math.cos(b);return(.011*v*v*.55+4.4/Math.max(v,3.2)+(v<7?(7-v)**2*.55:0)+(v>12?(v-12)**2*.032:0))/c**1.5};
export function startFlight(W){const back=Math.atan2(-W.sy,-W.sx),h=ground(W,W.sx,W.sy)+13;return{W,t:0,x:W.sx,y:W.sy,h,v:11,a:back,b:0,mx:0,my:0,dv:0,vf:-1,vz:0,gs:9,gx:0,gy:0,tx:0,ty:0,wind:[0,0,0],hw:null,got:0,orb:W.orbs.map(()=>0),done:null,ev:[],agl:4}}
export function target(W,t){return W.move?[Math.cos(W.ma)*Math.sin(t*.16)*W.move*6,Math.sin(W.ma)*Math.sin(t*.16)*W.move*6]:[0,0]}
// mx: 몸을 옆으로(-1 왼쪽, 1 오른쪽). my: -1 막대를 당겨 빠르게, 1 밀어서 느리게
export function step(s,mx,my){const W=s.W,dt=DT;if(s.done)return s;s.t+=dt;s.mx+=(clamp(mx,-1,1)-s.mx)*Math.min(1,dt*7);s.my+=(clamp(my,-1,1)-s.my)*Math.min(1,dt*9);
  const w=air(W,s.x,s.y,s.h,s.t),c=Math.cos(s.a),n=Math.sin(s.a),hw=-(w[0]*c+w[1]*n);if(s.hw!==null)s.v+=clamp((hw-s.hw)*.75,-.25,.25);s.hw=hw; // 바람이 바뀌면 날개가 받는 바람도 바뀐다
  const soft=Math.min(1,s.v/8);s.b+=(s.mx*.82*soft-s.b)*Math.min(1,dt*3.1);s.a-=Math.tan(s.b)*G/Math.max(6,s.v)*dt*1.15;
  const vt=s.my<0?V0-s.my*9:V0-s.my*5.6,dv=clamp((vt-s.v)*(s.my>.3?2.1:1.25),-6.4,4.6);s.v+=s.dv*dt;
  s.dv+=(dv-s.dv)*Math.min(1,dt*6);const ge=s.agl<6?.55+.45*s.agl/6:1; // 땅 가까이에서는 덜 가라앉는다
  const sk=sinkOf(s.v,s.b);const vt2=-Math.min(sk,s.agl<5?6.2:9)*ge;s.vf+=(vt2-s.vf)*Math.min(1,dt*(s.agl<5?3.2:5));s.vz=s.vf-s.v*s.dv/G*(s.dv<0?mix(.2,.62,ss(2.5,10,s.agl)):.8)+w[2]*ss(0,5,s.agl);s.gx=c*s.v+w[0];s.gy=n*s.v+w[1];s.gs=hyp(s.gx,s.gy);s.x+=s.gx*dt;s.y+=s.gy*dt;s.h+=s.vz*dt;s.wind=w;[s.tx,s.ty]=target(W,s.t);
  const g=ground(W,s.x,s.y);s.agl=s.h-g;if(s.v<6.6&&s.agl>4&&!s.stall){s.stall=1;s.ev.push(['stall'])}else if(s.v>7.6)s.stall=0;
  for(let i=0;i<W.orbs.length;i++){const o=W.orbs[i];if(!s.orb[i]&&hyp(o.x-s.x,o.y-s.y,(o.h-s.h)*1.2)<11){s.orb[i]=1;s.got++;s.ev.push(['orb',s.got])}}
  for(const q of W.woods)if(s.agl<9.5&&hyp(s.x-q.x,s.y-q.y)<q.r)return land(s,'나무에 걸림');if(s.agl<8)for(const q of W.trees)if(hyp(s.x-q.x,s.y-q.y)<q.r&&s.agl<7.5*q.s)return land(s,'나무에 걸림');
  if(s.agl<=.0){s.h=g;const wet=isSea(W,s.x,s.y);return land(s,wet?'물에 빠짐':s.vz<-3.3?'곤두박질':s.gs>9.5?'너무 빨라 구름':Math.abs(s.b)>.5?'날개 끝이 걸림':'')}
  if(hyp(s.x,s.y)>1100||s.t>200)return land(s,'멀리 떠내려감');return s}
function land(s,bad){const W=s.W,d=hyp(s.x-s.tx,s.y-s.ty),R=W.R,ok=!bad&&d<=R,soft=!bad&&s.vz>-1.9&&s.gs<6.4,
  p=ok?Math.round(300+700*(1-d/R)):0,bull=ok&&d<Math.max(1.6,R*.16);s.done={bad,d,ok,soft,bull,base:p,gs:s.gs,vz:s.vz,got:s.got,pts:ok?p+(soft?300:0)+(bull?200:0)+s.got*150:0};s.ev.push(['land',ok,bad]);return s}
// 이대로 가면 닿을 자리(지금 이 높이의 바람이 이어진다고 보고)
export function guess(s){let x=s.x,y=s.y,h=s.h;const w=s.wind,vz=-sinkOf(s.v,0)+Math.min(0,w[2])*.3,c=Math.cos(s.a)*s.v+w[0],n=Math.sin(s.a)*s.v+w[1];for(let i=0;i<400;i++){x+=c*.25;y+=n*.25;h+=vz*.25;if(h<ground(s.W,x,y))break}return[x,y]}

// ── 이어 가기: 세 번 놓치면 끝. 잇달아 앉을수록 점수가 커진다
export const LIVES=3;
export function startRun(seed){return{seed,lv:0,lives:LIVES,score:0,chain:0,best:1e9,log:[]}}
export function settle(r,d,site){const m=1+Math.min(10,r.chain)*.1,p=Math.round(d.pts*m);r.score+=p;if(d.ok){r.chain++;r.best=Math.min(r.best,d.d)}else{r.chain=0;r.lives--}r.log.push({k:site.k,d:d.d,ok:d.ok,bad:d.bad,pts:p});r.lv++;return p}

// ── 자동 조종(난이도 재기와 첫 화면)
export const PEOPLE={novice:{ramp:2,lag:.45,wob:.5,wind:.1,flare:.9,err:9},casual:{ramp:1.3,lag:.28,wob:.25,wind:.5,flare:.5,err:5},good:{ramp:1.1,lag:.16,wob:.1,wind:.9,flare:.22,err:2.2},master:{ramp:1,lag:.08,wob:.03,wind:1,flare:.08,err:.7}};
export function pilot(P,seed=1){const r=rng(seed*53+1);let fm=.15,left=0,A=[0,0],fl=0,base=null,side=r()<.5?-1:1,sw=0;const fh=1.5+(r()-.5)*2*P.flare,bias=(r()-.5)*2*P.err,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  return s=>{if((left-=DT)>0)return A;const el=P.lag*(.7+r()*.6);left=el;const W=s.W,[tx,ty]=target(W,s.t+3),g=Math.max(0,s.agl),lw=air(W,tx,ty,9,s.t),wu=hyp(lw[0],lw[1]),K=P.wind;
    if(fl||g<fh){fl||=s.t;left=.04;fm=clamp(fm+(s.vz<-.5?P.ramp:-P.ramp*.5)*.04*1.5,.1,1);A=[0,fm];return A}
    // 바람이 세면 표적에서 바람 불어 가는 쪽에 모퉁이를 잡고, 거기서 맞바람으로 돌아 들어간다
    if(base===null)base=wu*K>1.6&&(W.sx*lw[0]+W.sy*lw[1])/W.D/wu<.75?[tx+lw[0]/wu*62,ty+lw[1]/wu*62]:0;if(base&&(hyp(base[0]-s.x,base[1]-s.y)<20||g<9))base=0;
    const leg=(x0,y0,x1,y1)=>{const d=hyp(x1-x0,y1-y0)||1,ux=(x1-x0)/d,uy=(y1-y0)/d,al=lw[0]*ux+lw[1]*uy;return d/Math.max(3,V0+al*K)*1.02},need=(base?leg(s.x,s.y,...base)+leg(...base,tx,ty)+2.2:leg(s.x,s.y,tx,ty))*(1+K*({ridge:.13,rain:.1,dusk:.12,gust:.07,snow:.07}[W.k]||0))-4.6,over=g-need+bias*Math.min(1,g/22);
    const[ax,ay]=base||[tx,ty];let want=Math.atan2(ay-s.y,ax-s.x),my=0;const d=hyp(ax-s.x,ay-s.y);if(d<14&&!base)want=s.a;
    if(over>5&&g>11){if((sw-=el)<0){sw=4.2;side=-side}want+=side*Math.min(1.5,over/9)}else if(over>.6)my=-clamp(over/6,0,.95);else if(over<-2)my=.06;
    want-=Math.asin(clamp((-s.wind[0]*Math.sin(want)+s.wind[1]*Math.cos(want))/Math.max(7,s.v),-.7,.7))*K;if(s.wind[2]<-1.6)my=Math.min(my,-.25);if(g<7)my=Math.max(my,-.1-g*.06);
    A=[clamp(-wrap(want-s.a)*1.7+(r()-.5)*P.wob,-1,1)*(g<4?.6:1),clamp(my+(r()-.5)*P.wob*.4,-1,1)];return A}}
