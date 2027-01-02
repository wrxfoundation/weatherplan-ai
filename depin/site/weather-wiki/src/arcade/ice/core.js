// 「빙판 출근길」의 규칙. 화면을 모른다. 길은 z 로 뻗고 x 는 좌우, 단위는 미터와 초
export const DT=1/120,LIFE=3,W=3.3,RW=.4,VMAX=11,A=2.3,STA=1.5,TAU=Math.PI*2;
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// 가는 곳: 버스는 오른쪽, 수레는 왼쪽, 지하철 어귀는 가운데
export const GOAL={bus:{n:'버스',side:1,o:'버스 놓침'},cart:{n:'붕어빵 수레',side:-1,o:'붕어빵 다 팔림'},metro:{n:'지하철 어귀',side:0,o:'열차 떠남'}};
export const WHO=['직장인','학생','요리사','간호사','우체부','산타'];
export const ROAD={plain:{n:'반질반질한 얼음',h:''},salt:{n:'염화칼슘 뿌린 길',h:'하얀 데서는 덜 미끄러짐'},wind:{n:'옆바람',h:'느려질수록 더 밀림'},slope:{n:'내리막',h:'살살 밀어도 멀리 감'},melt:{n:'살짝 녹은 얼음',h:'물기가 있으면 더 미끄러움'},bank:{n:'막다른 줄',h:'눈 둑에 튕겨 돌아가기'},plow:{n:'눈 치우는 차',h:'지나간 다음에 가기'}};
// 한 사람 몫의 물리: o {x,z,vx,vz}
const slide=(s,o,dt,sw)=>{const v=Math.hypot(o.vx,o.vz);if(v<.001){o.vx=o.vz=0;return}let a=A;for(const p of s.pat)if(Math.abs(o.x-p.x)<p.w/2&&Math.abs(o.z-p.z)<p.l/2)a*=p.k;if(sw)a*=.48;a-=0;const d=Math.max(0,v-a*dt);const wx=s.wind*(sw?.3:1)*ss(.25,1.2,v)*(1.25-.75*ss(1,8,v));o.vx=o.vx/v*d+wx*dt;o.vz=o.vz/v*d+s.slope*ss(.15,.8,v)*dt;if(d<.12){o.vx=o.vz=0}o.x+=o.vx*dt;o.z+=o.vz*dt};
const bounce=(a,nx,nz,e)=>{const k=a.vx*nx+a.vz*nz;if(k<0){a.vx-=(1+e)*k*nx;a.vz-=(1+e)*k*nz}return-k};
function phys(s,o,dt,sw,ev){slide(s,o,dt,sw);if(Math.abs(o.x)>W-RW){const d=Math.sign(o.x);o.x=d*(W-RW);const k=bounce(o,-d,0,.82);if(k>.4){o.bk=(o.bk||0)+1;ev&&ev('wall',o,k)}}
  if(s.g.k==='metro'&&Math.abs(o.x-s.g.x)<1.2&&o.z>s.g.z+.95&&o.z<s.g.z+2.4&&o.vz>0){o.z=s.g.z+.95;const k=bounce(o,0,-1,.3);if(k>.3)ev&&ev('thud',o,k)}
  for(const q of s.obs){if(q.gone)continue;const dx=o.x-q.x,dz=o.z-q.z,r=q.r+RW,d=Math.hypot(dx,dz);if(d>=r||d<1e-6)continue;const nx=dx/d,nz=dz/d;if(q.k==='snow'){q.gone=1;o.vx*=.62;o.vz*=.62;ev&&ev('burst',q);continue}
    o.x=q.x+nx*r;o.z=q.z+nz*r;const k=bounce({get vx(){return o.vx-(q.vx||0)},set vx(v){o.vx=v+(q.vx||0)},get vz(){return o.vz},set vz(v){o.vz=v}},nx,nz,.68);if(k>.3)ev&&ev('hit',q,k)}}
const pair=(a,b,ev)=>{const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>=RW*2||d<1e-6)return;const nx=dx/d,nz=dz/d,p=(RW*2-d)/2;a.x-=nx*p;a.z-=nz*p;b.x+=nx*p;b.z+=nz*p;const k=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;if(k<=0)return;const j=k*.94;a.vx-=j*nx;a.vz-=j*nz;b.vx+=j*nx;b.vz+=j*nz;ev&&ev('bump',b,k)};
const mover=(s,t)=>{for(const q of s.obs)if(q.k==='plow'){q.x=Math.sin(t*q.w+q.f)*(W-.75);q.vx=Math.cos(t*q.w+q.f)*(W-.75)*q.w}};
// 한 번 밀면 어디에 서는지 미리 굴려 본다(길이 풀리는지 보는 데와 자동 조종에 쓴다)
export function trace(s,a,v,t0,{sweep=0,dt=1/60,path=null,max=9}={}){const obs=s.obs.map(q=>({...q})),ppl=s.ppl.map(q=>({...q,vx:0,vz:0})),S={...s,obs,ppl},o={x:0,z:0,vx:Math.sin(a)*v,vz:Math.cos(a)*v};let st=sweep,t=0,near=9;for(;t<max;t+=dt){mover(S,t0+t);const sw=st>0&&t>.5;if(sw)st-=dt;phys(S,o,dt,sw);for(const q of ppl){if(q.vx||q.vz)phys(S,q,dt,0);pair(o,q)}path&&path(o.x,o.z,t);if(!o.vx&&!o.vz)break}return{x:o.x,z:o.z,t,bk:o.bk||0,d:Math.hypot(o.x-s.g.x,o.z-s.g.z),ppl}}
export const radii=s=>{const f=s.n<3?1.25:1-.45*ss(4,36,s.n);return[.62*f,1.3*f,2.3*f]};
function make(s,n){const r=s.r;for(let tr=0;tr<40;tr++){const L=mix(9,13,Math.min(1,n/4))+r()*mix(2,9,ss(2,18,n)),kinds=n<2?['bus']:['bus','cart','metro','bus'],gk=kinds[r()*kinds.length|0],G=GOAL[gk],g={k:gk,x:G.side*(W-1.15)||(r()-.5)*2.4,z:L};
    const R=['plain'];if(n>2)R.push('salt');if(n>4)R.push('wind','wind');if(n>7)R.push('slope','melt');if(n>9)R.push('bank','bank');if(n>12)R.push('plow','plow');let rd=R[r()*R.length|0];const first={3:'salt',5:'wind',8:'slope',10:'bank',13:'plow'}[n];if(first)rd=first;if(rd===s.road&&n>6&&tr<8)continue;
    s.g=g;s.road=rd;s.pat=[];s.obs=[];s.ppl=[];s.pick=[];s.wind=0;s.slope=0;const hard=ss(6,40,n);
    if(rd==='salt'||(n>14&&r()<.4)){const k=1+(r()<hard?1:0);for(let i=0;i<k;i++)s.pat.push({t:'salt',x:(r()-.5)*3.2,z:L*(.3+.4*r()),w:2+r()*2.4,l:1.4+r()*1.8,k:2.6})}
    if(rd==='melt'||(n>18&&r()<.3))s.pat.push({t:'melt',x:(r()-.5)*2.4,z:L*(.3+.4*r()),w:2.4+r()*2,l:2.5+r()*2.5,k:.35});
    if(rd==='wind'||(n>20&&r()<.35))s.wind=(r()<.5?-1:1)*mix(.55,1.35,r()*.6+hard*.4);if(rd==='slope')s.slope=mix(.45,1,r());
    const free=(x,z,q)=>z>2.6&&Math.hypot(x-g.x,z-g.z)>q+1.1&&[...s.obs,...s.ppl].every(o=>Math.hypot(o.x-x,o.z-z)>q+(o.r||RW)+.95);const put=(k,q,f)=>{for(let i=0;i<12;i++){const x=f?f():(r()-.5)*(W*2-1.4),z=mix(3.4,L-.6,r());if(free(x,z,q)){s.obs.push({k,r:q,x,z,a:r()*TAU});return}}};
    if(rd==='bank'){const z=L*(.5+.15*r()),c=g.x*.5;for(let i=-1;i<=1;i++){const x=c+i*.86;if(Math.abs(x)<W-.5)s.obs.push({k:'cone',r:.34,x,z,a:r()*TAU})}}
    else if(n>1){const m=Math.min(5,(1+ss(1,20,n)*3.2+r())|0);for(let i=0;i<m;i++)put(['bin','lamp','cone','snow','snow'][r()*5|0],.38)}
    if(rd==='plow')s.obs.push({k:'plow',r:.72,x:0,z:L*(.4+.25*r()),w:mix(1,1.7,hard),f:r()*TAU,vx:0});
    if(n>3&&r()<.55){const k=1+(r()<.4);for(let i=0;i<k;i++)for(let j=0;j<12;j++){const near=r()<.6,x=near?clamp(g.x+(r()-.5)*2.6,-W+.6,W-.6):(r()-.5)*4.6,z=near?g.z-1.4-r()*2.4:mix(4,L-1.5,r());if(free(x,z,RW)){s.ppl.push({x,z,vx:0,vz:0,w:r()*6|0,a:r()*TAU});break}}}
    // 풀리는 길인지 굴려 본다
    let best=null;const rr=radii(s);for(let i=0;i<46;i++)for(let j=0;j<9;j++){const a=(i/45-.5)*1.5,b=Math.sqrt(2*A*Math.hypot(g.x,g.z))*(.72+j*.085);if(b>VMAX)continue;const q=trace(s,a,b,0,{dt:1/40});if(!best||q.d<best.d)best={a,v:b,d:q.d,bk:q.bk}}
    if(best&&best.d<rr[1]*.8){s.best=best;const P=[];trace(s,best.a,best.v,0,{dt:1/40,path:(x,z)=>P.push([x,z])});if(n>0){const k=2+(r()*2|0);for(let i=0;i<k;i++){const p=P[P.length*(.16+.17*i)|0];if(p&&p[1]>2&&Math.hypot(p[0]-g.x,p[1]-g.z)>1.5)s.pick.push({x:clamp(p[0]+(r()-.5)*.7,-W+.5,W-.5),z:p[1],k:r()<.5?'fish':'cup'})}}s.time=s.tmax=mix(14,7.5,ss(4,40,n));return s}}
  s.obs=[];s.ppl=[];s.pat=[];s.wind=s.slope=0;s.road='plain';s.best={a:Math.atan2(s.g.x,s.g.z),v:Math.sqrt(2*A*Math.hypot(s.g.x,s.g.z)),d:0};s.time=s.tmax=14}
export function start(seed){const s={r:rng(seed*7919+11),n:0,z0:0,score:0,life:LIFE,combo:0,t:0,ev:[],st:'aim',age:0,ride:0,hit:0,w:0,p:{x:0,z:0,vx:0,vz:0},sta:STA,sw:0,got:0,late:0};make(s,0);return s}
// 밀기: a 방향(0 이 앞), v 빠르기. 쓸기: sw 참이면 앞을 쓸어 준다
export function shoot(s,a,v){if(s.st!=='aim')return;v=clamp(v,1.5,VMAX);Object.assign(s.p,{x:0,z:0,vx:Math.sin(a)*v,vz:Math.cos(a)*v,bk:0});s.st='go';s.age=0;s.sta=STA;s.got=0;s.ev.push(['go',v])}
export function step(s,sw){const dt=DT;s.t+=dt;s.age+=dt;s.sw=0;if(s.dead){return}mover(s,s.t);const ev=(...e)=>s.ev.push(e);
  if(s.st==='aim'){s.time-=dt;if(s.time<=0){s.time=0;over(s,0)}return}
  const P=s.p;if(s.st==='go'){if(sw&&s.sta>0&&s.age>.12){s.sw=1;s.sta-=dt}phys(s,P,dt,s.sw,ev);for(const q of s.ppl){if(q.vx||q.vz){phys(s,q,dt,0,ev);for(const u of s.ppl)if(u!==q)pair(q,u)}pair(P,q,ev)}for(const c of s.pick)if(!c.got&&Math.hypot(c.x-P.x,c.z-P.z)<.75){c.got=1;s.got++;s.score+=50*s.got;ev('pick',c,50*s.got)}
    if(!P.vx&&!P.vz||s.age>10){const d=Math.hypot(P.x-s.g.x,P.z-s.g.z),R=radii(s);over(s,d<R[0]?3:d<R[1]?2:d<R[2]?1:0,d)}return}
  for(const q of s.ppl)if(q.vx||q.vz)phys(s,q,dt,0);
  if(s.st==='rest'&&s.age>(s.g3?1.9:1.7)){s.z0+=s.g.z+9;s.n++;s.w=(s.w+1+(s.r()*4|0))%6;make(s,s.n);s.st='aim';s.age=0;Object.assign(s.p,{x:0,z:0,vx:0,vz:0,bk:0});s.sta=STA;ev('next')}}
function over(s,g,d){s.st='rest';s.age=0;s.g3=g;const ev=(...e)=>s.ev.push(e);if(!g){s.combo=0;s.life--;ev('out',0,0,d);if(s.life<=0){s.dead=1;ev('dead')}return}
  s.ride++;if(g===3)s.hit++;s.combo=g>1?s.combo+1:0;const m=1+Math.min(9,Math.max(0,s.combo-1))*.25;let p=Math.round([0,60,150,300][g]*(1+Math.min(1.5,s.n*.04))*m/10)*10;const R=radii(s),fr=s.ppl.filter(q=>(q.mv=Math.hypot(q.x-s.g.x,q.z-s.g.z))<R[1]&&s.st==='rest');let x=0;if(s.p.bk){x+=100;ev('bank')}for(const q of fr){q.in=1;s.ride++;x+=200;ev('mate',q)}s.score+=p+x;ev('out',g,p,d);if(s.hit&&s.hit%8===0&&g===3&&s.life<LIFE){s.life++;ev('life')}}
// 자동 조종: 솜씨 j 는 방향(도), k 는 힘, w 는 쓸 때를 보는 눈
export const PEOPLE={novice:{j:5,k:.11,w:.9,use:.3},casual:{j:2.6,k:.065,w:.5,use:.7},good:{j:1.1,k:.03,w:.2,use:1},master:{j:.5,k:.014,w:.08,use:1}};
export function pilot(q,seed=1){const r=rng(seed),g=()=>{let x=0;for(let i=0;i<6;i++)x+=r();return(x-3)*1.41};let n=-1,plan=null,wait=0,err=0,sweep=0,chk=0;return(s)=>{if(s.st==='aim'){if(n!==s.n){n=s.n;wait=q.demo?1.1:1;plan=null}if(s.age>wait){const plow=s.obs.some(o=>o.k==='plow');let b=null;const R=radii(s),base=s.best;const C=(a,v)=>{const t=trace(s,a,v,s.t,{dt:1/40,sweep:q.use>.5?.35:0});const sc=t.d+(t.bk?.15:0);if(!b||sc<b.d)b={a,v,d:sc}};if(plow){for(let i=-7;i<=7;i++)for(let j=-3;j<=3;j++)C(base.a+i*.05,base.v*(1+j*.05))}for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++)C(base.a+i*.02,base.v*(1+j*.03));if(plow&&b.d>R[1]&&s.time>1.2){wait+=.25;return 0}err=g()*q.w;sweep=0;plan=b;shoot(s,b.a+g()*q.j*Math.PI/180,b.v*(1+g()*q.k))}return 0}
  if(s.st==='go'&&q.use&&s.age>.5){if((chk-=DT)<=0){chk=.12;const o=s.p,v=Math.hypot(o.vx,o.vz);let z=0;const S={...s,obs:s.obs.map(x=>({...x})),ppl:[]},c={...o};for(let t=0;t<6&&(c.vx||c.vz);t+=1/40)phys(S,c,1/40,0);const d0=Math.hypot(c.x-s.g.x,c.z-s.g.z),short=c.z<s.g.z+err*.5-.05;sweep=short&&d0>.2&&r()<q.use+.2&&v>.3}return sweep}return 0}}
