// 「해 지기 전에」의 규칙. 화면과 따로 떨어져 있어 node 에서 그대로 돌려 난이도를 잰다(tools/arcade-sunset-bots.mjs).
// 길이 단위는 미터쯤, 시간은 초. x 가 커지는 쪽이 서쪽(남쪽을 보고 서면 오른쪽이 서쪽이다).
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const bell=q=>Math.exp(-q*q);

export const G=15,DT=1/100,LEG=1400,LEAD=640,CEIL=345;
// 날개 셋: v0 편한 속도, cd 공기 저항, k 당길 때 드는 저항, cl 당기는 힘, turn 머리를 돌리는 빠르기
export const WINGS={
  glider:{v0:24,cd:.031,k:.030,cl:1.75,turn:6},
  albatross:{v0:22,cd:.026,k:.027,cl:1.45,turn:4.2},
  swift:{v0:27,cd:.034,k:.027,cl:2.15,turn:8.5}};
export const REGIONS=['field','ridge','shower','storm','sea','wave'];

// 땅 모양과 바람 덩어리는 씨앗 하나에서 나온다. 같은 씨앗이면 누구에게나 같은 하늘이다
export function makeWorld(seed){
  const r=rng(seed),p=[r()*9,r()*9,r()*9,r()*9],W={seed,cells:[],legs:[],flocks:[],end:0,p};
  const bag=[];
  W.leg=i=>{while(W.legs.length<=i)grow();return W.legs[i]};
  const add=c=>W.cells.push(c);
  function grow(){
    const i=W.legs.length,x0=i*LEG;let k;
    if(i<6)k=REGIONS[i];else{if(!bag.length)bag.push(...REGIONS);k=bag.splice(r()*bag.length|0,1)[0];if(k===W.legs[i-1].k){bag.push(k);k=bag.shift()}}
    const d=Math.min(1,i/9),L={k,x0,x1:x0+LEG,d,i};W.legs.push(L);
    let x=x0+(i?90:130);const end=L.x1-60;
    const therm=(m=1)=>{const rad=24+r()*12+(i?0:5);add({t:'therm',x,r:rad,k:i?.56:.36,w:13*(.85+r()*.4)*m*(i?1:1.12),top:165+r()*55,v:r()*6|0,s:.85+r()*.4})};
    if(k==='field')while(x<end){therm();x+=150*(.8+r()*.55+d*.45)}
    if(k==='ridge')while(x<end){const h=38+r()*44;add({t:'ridge',x:x+80,r:72+r()*22,h,w:17+r()*4});x+=205+r()*60;if(r()<.3&&x<end){therm(.8);x+=130}}
    if(k==='shower')while(x<end){if(r()<.34){therm();x+=150}else{const rad=33+r()*14+d*8;add({t:'rain',x:x+rad+30,r:rad,w:14+r()*4+d*3,top:190,v:r()*2|0});x+=rad*2+150+r()*60}}
    if(k==='storm'){therm();x+=190;while(x<end-260){add({t:'cb',x:x+90,r:62,w:22+r()*4,top:CEIL-25,rain:x+205});x+=430;therm(.9);x+=170+r()*50}}
    if(k==='sea'){add({t:'swell',x:(x0+L.x1)/2,r:LEG/2,w:15.5,l:118});while(x<end){x+=310+r()*190;if(x<end)therm(.72)}}
    if(k==='wave'){add({t:'lenti',x:(x0+L.x1)/2,r:LEG/2,w:16.5,l:200+r()*30,ph:r()*6});}
    if(i>0&&i%2===1||r()<.35)W.flocks.push({x0:x0+300+r()*900,y:110+r()*50,n:5+(r()*5|0),ph:r()*6});
    W.cells.sort((a,b)=>a.x-b.x);W.end=L.x1;
  }
  const cache={i:-9,a:[]};
  W.near=x=>{const i=Math.floor(x/120);if(cache.i!==i){W.leg(Math.max(0,Math.floor((x+900)/LEG)));cache.i=i;cache.a=W.cells.filter(c=>{const s=c.t==='rain'?c.r*2+150:c.t==='cb'?330:c.r*3.4+150;return Math.abs(c.x-x)<s})}return cache.a};
  W.mixAt=(x,k)=>{let m=0;for(const i of[Math.floor((x-130)/LEG),Math.floor((x+130)/LEG)])if(i>=0){const L=W.leg(i);if(L.k===k)m=Math.max(m,ss(L.x0-130,L.x0+130,x)*(1-ss(L.x1-130,L.x1+130,x)))}return m};
  W.swell=(x,t)=>{const k=6.2832/118;return 5.2*Math.sin(k*(x-9*t)+p[3])+1.3*Math.sin(k*2.7*(x-5*t)+p[1])};
  W.h=(x,t)=>{const sea=W.mixAt(x,'sea');let g=11*Math.sin(x/96+p[0])+6*Math.sin(x/43+p[1])+5*Math.sin(x/190+p[2]);
    const A=W.leg(Math.max(0,Math.floor(x/LEG)));if(A.k==='wave'||A.k==='storm')g*=1.25;
    for(const c of W.near(x))if(c.t==='ridge'){const q=(x-c.x)/c.r;if(Math.abs(q)<2.4)g=Math.max(g,-12+(c.h+12)*Math.exp(-q*q*1.5)*(1+.045*Math.sin(x/9+p[2])+.03*Math.sin(x/4.1)))}
    return sea?mix(g,-14+W.swell(x,t),sea):g};
  return W;
}
// 그 자리의 공기가 오르내리는 빠르기. li 는 햇빛(해가 지면 바람도 죽는다)
export function air(W,x,y,t,li=1,f=1){
  let w=-1.3,wet=0;const h=W.h(x,t),alt=y-h,low=ss(-4,22,alt);
  for(const c of W.near(x)){
    const q=(x-c.x)/c.r;
    if(c.t==='therm'){if(Math.abs(q)<3.6)w+=c.w*li*low*(1-ss(c.top-8,c.top+22,y))*(bell(q)-c.k*(Math.exp(-((q+1.95)**2)*1.9)+.55*Math.exp(-((q-1.95)**2)*1.9)))}
    else if(c.t==='ridge'){if(Math.abs(q)<2.6)w+=c.w*mix(.35,1,li)*f*Math.exp(-Math.max(0,y-h-8)/130)*(Math.exp(-((q+.72)**2)*3.2)-.92*Math.exp(-((q-.85)**2)*2.6))}
    else if(c.t==='rain'){const b=(1-ss(c.top,c.top+20,y)),e=c.w*mix(.5,1,li)*f*b;if(Math.abs(q)<3){const inn=(1-ss(.8,1.08,Math.abs(q)));w+=e*(-.82*inn+.95*low*(Math.exp(-((q+1.42)**2)*11)+1.15*Math.exp(-((q-1.42)**2)*11)));wet=Math.max(wet,inn*b)}}
    else if(c.t==='cb'){if(Math.abs(q)<3.4)w+=c.w*mix(.55,1,li)*f*low*(1-ss(c.top-20,c.top+15,y))*(bell(q)-.3*Math.exp(-((q+2)**2)*2));
      const z=(x-c.rain)/46;if(Math.abs(z)<2.6&&y<215){const inn=1-ss(.75,1.1,Math.abs(z));w+=-15*inn+13*low*Math.exp(-((z-1.5)**2)*9);wet=Math.max(wet,inn)}}
    else if(c.t==='swell'){const e=W.mixAt(x,'sea');if(e)w+=e*c.w*f*Math.cos(6.2832/c.l*(x-9*t)+W.p[3])*Math.exp(-Math.max(0,alt-3)/42)}
    else if(c.t==='lenti'){const e=W.mixAt(x,'wave');if(e)w+=e*c.w*mix(.45,1,li)*f*Math.sin(6.2832/c.l*(x-c.x)+c.ph)*ss(2,34,alt)+e*.9}
  }
  air.wet=wet;return w;
}
export const pace=t=>28+10*(1-Math.exp(-t/50))+t*.027;

export function start(W,wing='glider'){
  return{x:0,y:W.h(0,0)+112,v:34,a:.12,t:0,sx:-LEAD,day:1,li:1,w:0,n:1,wet:0,ice:0,chain:0,best:0,perfect:0,inl:null,lift:0,cleared:0,over:false,night:false,raw:1,fade:1,dawn:0,back:0,
    wing:WINGS[wing],name:wing,bolt:null,boltT:0,hit:0,touch:0,skim:0,maxY:0,maxV:0,rainN:0,wasWet:false,flock:null,draft:0,draftT:0,ev:[],r:rng(W.seed^0x5bd1)}}
// 한 걸음. hold = 누르고 있나
export function step(s,W,hold){
  const dt=DT,g=s.wing;s.t+=dt;s.sx+=pace(s.t)*dt;
  s.raw=(s.x-s.sx)/LEAD;s.day=clamp(s.raw,0,1);if(s.raw>1)s.sx=s.x-LEAD;s.li=ss(.02,.42,s.day);s.fade=ss(-.22,0,s.raw);
  if(!s.night&&s.raw<=0){s.night=true;s.ev.push(['night'])}else if(s.night&&s.raw>.05){s.night=false;s.dawn++;s.ev.push(['dawn'])}
  const q=(s.v/g.v0)**2,Q=Math.max(q,.06);
  const want=hold?-.84:clamp((s.v-g.v0)*.07-.09,-.16,.98);
  let cl=Math.cos(s.a)/Q+(want-s.a)*g.turn*s.v/(G*Q);cl=clamp(cl,-.95,g.cl);
  const n=cl*q;s.n+=(n-s.n)*.2;
  const w=air(W,s.x,s.y,s.t,s.li,s.fade);s.w=w;s.wet=air.wet;
  // 얼음: 아주 높은 구름 속에서만 붙고 내려오면 녹는다
  const alt0=s.y;s.ice=clamp(s.ice+(alt0>250&&W.near(s.x).some(c=>c.t==='cb'&&Math.abs(s.x-c.x)<c.r*1.5)?.3:-.16)*dt,0,1);
  const flow=s.chain>=9?.68:s.chain>=3?.82:1,ge=1-.35*(1-ss(4,20,s.y-W.h(s.x,s.t)));
  // 떼 지어 나는 새 곁에서는 저항이 준다
  let dr=0;for(const f of W.flocks){if(f.t0===undefined&&s.x>f.x0-170&&!s.sim)f.t0=s.t;if(f.t0!==undefined&&s.x<f.x0+900){const ft=s.t-f.t0;f.x=f.x0+29*ft;f.yy=f.y+16*Math.sin(ft*.55+f.ph);if(Math.abs(f.x-s.x-4)<30&&Math.abs(f.yy-s.y)<17)dr=1}}
  s.draft+=(dr-s.draft)*.04;if(dr)s.draftT+=dt;if(dr&&!s.wasDraft)s.ev.push(['geese']);s.wasDraft=dr;
  const D=(g.cd*q*ge+g.k*cl*cl*q)*(1+s.ice*1.6)*flow*(1-.55*s.draft);
  // 오르는 공기에서 당기면 힘을 얻고, 내리는 공기에서 밀면 덜 잃는다(실제 활공에서도 그렇다)
  s.v+=(-G*Math.sin(s.a)-G*D+1.02*G*clamp(n-1,-2.4,2.6)*w/Math.max(s.v,13))*dt;s.v=clamp(s.v,6,92);
  s.a+=(G*n-G*Math.cos(s.a))/s.v*dt;s.a=clamp(s.a,-1.2,1.25);
  const u=s.y*.026;s.x+=(s.v*Math.cos(s.a)+u)*dt;s.y+=(s.v*Math.sin(s.a)+w)*dt;
  if(s.y>CEIL){s.y=CEIL;s.a=Math.min(s.a,0)}
  s.maxY=Math.max(s.maxY,s.y);s.maxV=Math.max(s.maxV,s.v);
  // 바람결: 오르는 바람 한 덩어리를 얼마나 잘 당겨 탔나
  if(w>2.6){s.inl??={e:0,p:0,pk:0};s.inl.e+=Math.max(0,n)*w*dt;s.inl.p+=w*dt;s.inl.pk=Math.max(s.inl.pk,w)}
  else if(s.inl&&w<1.2){const I=s.inl,k=I.e/I.p;s.inl=null;if(I.p>3.2){s.lift++;
    if(k>4.2){s.chain++;s.perfect++;s.best=Math.max(s.best,s.chain);s.back=3+6*Math.min(s.chain,8);s.sx-=s.back;s.ev.push(['ride',2,s.chain,k])}
    else if(k>2){s.ev.push(['ride',1,s.chain,k])}else{if(s.chain)s.ev.push(['lost',s.chain]);s.chain=0;s.ev.push(['ride',0,0,k])}}}
  // 비를 뚫고 나옴
  const wet=s.wet>.5;if(s.wasWet&&!wet){s.rainN++;s.ev.push(['rainout'])}if(!s.wasWet&&wet)s.ev.push(['rainin']);s.wasWet=wet;
  // 번개: 떨어질 자리가 먼저 빛나고 한 호흡 뒤에 친다
  const cb=W.near(s.x+60).find(c=>c.t==='cb'&&s.x>c.x-230&&s.x<c.rain+70);
  if(s.bolt){s.bolt.t-=dt;if(s.bolt.t<=0&&!s.bolt.done){s.bolt.done=1;const z=Math.abs(s.x-s.bolt.x);s.ev.push(['bolt',z]);if(z<9&&s.y<228){s.v*=.62;s.hit++;s.ev.push(['hit']);if(s.chain)s.ev.push(['lost',s.chain]);s.chain=0}}if(s.bolt.t<-.5)s.bolt=null}
  else if(cb&&(s.boltT-=dt)<0){s.boltT=1.3+s.r()*1.5;const o=(s.r()-.5)*2;s.bolt={x:s.x+(s.v*Math.cos(s.a)+u)*1.45+o*30,t:1.45,T:1.45,c:cb};s.ev.push(['charge'])}
  // 땅과 물
  const h=W.h(s.x,s.t),gap=s.y-h-2.2,sea=W.mixAt(s.x,'sea')>.5;
  if(gap<11&&s.v>25&&!s.over){s.skim+=dt}
  if(gap<0){const sl=Math.atan(W.h(s.x+1,s.t)-W.h(s.x,s.t)),vn=s.v*Math.sin(s.a-sl)+w*.5;s.y=h+2.2;
    if(!s.down||s.t-s.down>.35)s.ev.push(['touch',-vn,sea]);s.down=s.t;s.touch++;
    s.v*=vn<-15?.7:vn<-6?.9:1;s.v-=(5+(sea?4:0))*dt;s.a=Math.max(sl,-.2)+(vn<-5?.24:.03);
    if(vn<-15&&s.chain){s.ev.push(['lost',s.chain]);s.chain=0}
    if(s.v<14.5){s.over=true;s.ev.push(['land',sea])}}
  const leg=Math.floor(s.x/LEG);if(leg>s.cleared){s.cleared=leg;s.ev.push(['leg',leg,W.leg(leg).k])}
  return s}
// 저절로 나는 조종(첫 화면의 배경과 난이도 재기에 쓴다). jit 은 박자가 어긋나는 정도(초)
export const pilot=(jit=.1,lead=-.35,seed=7)=>{const m={r:rng(seed),j:0,p:false};return(s,W)=>{
  const h0=W.h(s.x+s.v*.6,s.t),safe=s.y-h0>9+s.v*Math.max(0,-Math.sin(s.a))*.85+(s.a<-.3?4:10);
  const w=air(W,s.x+s.v*(lead+m.j),s.y,s.t,1);const h=w<-1.9&&safe;if(h!==m.p){m.p=h;m.j=(m.r()-.5)*2*jit}return h}};
// 앞을 내다보고 고르는 조종. see 내다보는 걸음, every 다시 고르는 간격, late 손이 늦는 걸음, slip 엉뚱하게 누르는 비율. 느리니 난이도 잴 때만 쓴다
export const seer=(o={},seed=3)=>{const{see=260,every=14,late=0,slip=0,go=.35}=o,r=rng(seed),P=[],q=[];let hold=false,left=0;for(const d of[0,.35,.8])for(const h of[0,.35,.8,1.4])if(h||!d)P.push([d,h]);
  return(s,W)=>{if(left--<=0){left=every;let b=-1e9;
  for(const[d,h]of P){const c={...s,sim:1,ev:[],bolt:s.bolt&&{...s.bolt},inl:s.inl&&{...s.inl},r:()=>.5};let i=0;for(;i<see&&!c.over;i+=1)step(c,W,i*DT>=d&&i*DT<d+h);const e=c.y-W.h(c.x,c.t)*.3+c.v*c.v/2/G+(c.x-s.x)*go-(c.over?500:0)-(c.touch-s.touch)*4-(c.hit-s.hit)*40;if(e>b){b=e;hold=d===0&&h>0}}
  if(r()<slip)hold=r()<.5}q.push(hold);return q.length>late?q.shift():q[0]}};
export const PEOPLE={novice:{see:110,every:32,late:22,slip:.3},casual:{see:150,every:26,late:14,slip:.16},good:{see:200,every:18,late:8,slip:.06},master:{},racer:{go:1.6},racer2:{go:3}};
