// 「눈덩이가 커진다」의 규칙. 산비탈을 굴러 내려가며 저보다 작은 것을 붙이고 저보다 큰 것을 피한다. 화면과 소리는 여기에 없다
// x 는 옆, z 는 내려온 거리, 길이는 모두 진짜 미터. 눈덩이가 커지면 세상이 그만큼 작아 보인다
export const DT=1/60,TAU=Math.PI*2,R0=.2,HALF=5.4; // 길의 반너비는 눈덩이 반지름의 5.4배
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot;
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// 붙는 것: [이름, 반지름(m), 몸짓]. 몸짓 flee 는 달아남, ski 는 갈지자, go 는 길을 가로지름
export const THING={cone:['솔방울',.05],carrot:['당근',.08],mitten:['장갑',.1],hat:['털모자',.14],bucket:['양동이',.2],cat:['고양이',.3,'flee'],shovel:['눈삽',.42],penguin:['펭귄',.5,'flee'],sled:['썰매',.62],sheep:['양',.75,'flee'],snowman:['눈사람',1.1],skier:['스키 타는 사람',1.25,'ski'],bench:['벤치',1.4],deer:['순록',1.7,'flee'],fence:['울타리',2],igloo:['이글루',2.3],car:['자동차',2.7,'go'],snowfir:['전나무',4],plow:['눈 치우는 차',4.2,'go'],cabin:['오두막',5.4],bus:['버스',6.5,'go'],boat:['돛단배',8],mill:['풍차',10],whale:['고래',13,'flee'],church:['교회',16],light:['등대',20],wheel:['관람차',27],plane:['비행기',35,'go'],castle:['성',50],berg:['빙산',85,'go'],cloud:['구름',160,'go'],mount:['산',260],volcano:['화산',480],island:['섬',800],moon:['달',1700],star:['별',3400,'go']};
export const IDS=Object.keys(THING),SZ=IDS.map(k=>THING[k][1]);
// 바위는 어느 크기에나 있다
// 날씨: 굴러가는 동안 바뀌고, 바닥과 바람이 달라진다
export const SKY={
 clear:{n:'맑은 아침',h:'저보다 작은 것만 붙음'},
 fresh:{n:'함박눈',h:'새로 쌓인 눈밭을 지나면 금이 메워짐'},
 sun:{n:'봄볕',h:'눈 녹은 맨땅에서는 녹음'},
 glaze:{n:'언 비',h:'빙판에서는 빠르고 잘 안 꺾임'},
 gust:{n:'돌풍',h:'깃발이 펄럭이는 쪽으로 밀림'},
 blow:{n:'눈보라',h:'앞이 가까이만 보임'}};
const TURN=['fresh','sun','glaze','gust','blow'];
// 크기 이름표
export const RANK=[[.5,'사람 머리보다 큼'],[1,'의자보다 큼'],[2,'사람보다 큼'],[5,'자동차보다 큼'],[12,'집보다 큼'],[35,'교회보다 큼'],[100,'성보다 큼'],[320,'구름에 닿음'],[1000,'산보다 큼'],[3400,'달을 붙일 만함'],[7000,'별을 붙일 만함']];
export const dia=s=>s.R*2,far=v=>v<1?`${Math.round(v*100)}cm`:v<10?`${v.toFixed(2)}m`:v<100?`${v.toFixed(1)}m`:v<1000?`${Math.round(v)}m`:`${(v/1000).toFixed(2)}km`;

// 처음은 너그럽게: 0 에서 시작해 아흔 초쯤에 1 이 된다. 빠르기 · 막는 것 · 부딪힘 · 날씨가 모두 이 값을 따라 차츰 오른다
export const warm=t=>ss(4,90,t);
export function start(seed){return{seed,r:rng(seed*7919+13|0),R:R0,top:R0,x:0,z:0,vx:0,v:1.4,h:1,t:0,u:0,ob:[],pa:[],row:3,got:[],cnt:{},n:0,sky:'clear',skyT:0,skyN:0,wind:0,gust:0,ev:[],dead:0,gr:.008,rank:0,combo:0,ct:0,inv:0,slow:0,on:'snow',lane:0,turnD:0}}
const pickBy=(s,a,b)=>{const L=[];for(let i=0;i<SZ.length;i++)if(SZ[i]>=a&&SZ[i]<=b)L.push(i);return L.length?IDS[L[s.r()*L.length|0]]:null};
const add=(s,id,x,z,sz,big)=>{const m=THING[id]?.[2];s.ob.push({id,x,z,s:sz,a:s.r()*TAU,m,d:s.r()<.5?-1:1,p:s.r()*TAU,big,vx:0,near:9})};
// 한 줄을 놓는다. 앞으로 이만큼 커질 것을 내다보고 고른다
function row(s){const r=s.r,wm=warm(s.t),lv=Math.log2(s.R/R0),hard=clamp(lv/11,0,1)+Math.max(0,s.t-80)/80,F=s.R*Math.exp(clamp(s.gr*46*.6,.1,.6)),B=s.R*Math.exp(clamp(s.gr*46*.95,.2,1.3)),z=s.rowZ+s.R*46,W=s.R*HALF*1.12,q=r();
  const small=()=>{const id=pickBy(s,F*.2,F*.74)||pickBy(s,F*.1,F*.86)||(F>500?'star':'cone');return[id,clamp(THING[id][1],F*.2,F*.76)*(.9+r()*.2)]},large=()=>{const id=r()<.3?'rock':pickBy(s,B*1.15,B*3.1)||'rock';const mx=mix(1.7,2.9,wm);return[id,id==='rock'?B*(1.1+r()*(mx-1.8)):clamp(THING[id][1],B*1.15,B*mx)]};
  s.lane+=(r()-.5)*W*1.3;s.lane=clamp(s.lane,-W*.8,W*.8);
  // 길을 그리는 줄: 작은 것들이 굽은 줄로 놓인다
  const n=q<.55?4:q<.8?2:1,[id,sz]=small(),bend=(r()-.5)*s.R*2.2;for(let i=0;i<n;i++)add(s,id,clamp(s.lane+bend*i,-W,W),z+i*s.R*2.4,sz);
  if(r()<.55){const[i2,z2]=small();add(s,i2,(r()*2-1)*W,z+s.R*(2+r()*6),z2)}
  // 막는 것
  const nb=z<s.R*70?0:(r()<(.42+hard*.5)*mix(.3,1,wm)?1:0)+(r()<hard*.62*wm?1:0)+(r()<hard*hard*.45*wm?1:0)+(r()<hard-1?1:0)+(r()<(hard-1.4)*2?1:0);for(let i=0;i<nb;i++){const[b,bs]=large();let x=(r()*2-1)*W;const sp=mix(1.1,0,wm);if(Math.abs(x-s.lane)<bs*.8+s.R*(1.3+sp))x=s.lane+(x<s.lane?-1:1)*(bs*.85+s.R*(1.5+sp+r()));add(s,b,x,z+s.R*(1+r()*6),bs,1)}
  if(r()<(.16+hard*.1)*wm){ // 값진 것: 큰 것들 사이에 낀, 겨우 붙일 만한 것
    const id=pickBy(s,F*.62,F*.84);if(id){const x=(r()*2-1)*W*.8,zz=z+s.R*7.5;add(s,id,x,zz,clamp(THING[id][1],F*.66,F*.8));const[b,bs]=large();add(s,b,x+(r()<.5?-1:1)*(bs*.9+s.R*1.75),zz,bs,1)}}
  const k=s.sky,p=(t,pr)=>{if(r()<pr){const w=s.R*(2.2+r()*2.2);s.pa.push({t,x:(r()*2-1)*W*.85,z:z+s.R*r()*8,w,l:w*(1.6+r()*1.4),a:r()*9})}};p('fresh',k==='fresh'?.75:mix(.3,.17,wm));p('bare',k==='sun'?.7:(.05+hard*.14)*wm);p('ice',k==='glaze'?.75:(.03+hard*.1)*wm);}
// 바닥: 발밑이 무엇인지
// 붙일 수 있는가: 길에 놓인 것은 조금 커도 붙고, 막는 것은 확실히 커진 뒤에야 붙는다
export const eats=(s,o)=>o.s<=s.R*(o.big?.92:1.16);
export const floor=(s,x,z)=>{for(const p of s.pa){const a=(x-p.x)/p.w,b=(z-p.z)/p.l;if(a*a+b*b<1)return p.t}return'snow'};
export function step(s,u,dt=DT){if(s.dead){s.t+=dt;return s}s.t+=dt;const r=s.r,lv=Math.log2(s.R/R0);s.u=u;const Ro=s.R;s.inv=Math.max(0,s.inv-dt);s.ct-=dt;if(s.ct<0)s.combo=0;
  // 하늘이 바뀐다
  s.skyT+=dt;if(s.skyT>(s.sky==='clear'?mix(16,8,warm(s.t)):13)){s.skyT=0;if(s.sky==='clear'){let k;do k=TURN[r()*(s.t<30?1:s.t<60?3:TURN.length)|0];while(k===s.last);s.sky=s.last=k;if(k==='gust')s.gd=r()<.5?-1:1}else s.sky='clear';s.skyN++;s.ev.push(['sky',s.sky])}
  if(s.sky==='gust'){const q=s.skyT%3.4;if(s.skyT%6.8>3.4&&q<dt)s.gd*=-1;s.gust=ss(.9,1.5,q)*(1-ss(2.5,3.2,q))*s.gd}else s.gust*=1-dt*3;
  s.on=floor(s,s.x,s.z);const ice=s.on==='ice',wm=warm(s.t),base=(mix(4,5.2,wm)+Math.min(6.4,lv*.52)*mix(.55,1,wm)+Math.min(12,s.t*.02+Math.max(0,s.t-75)*.085))*(ice?1.45:1)*(s.on==='bare'?.82:1);
  s.slow=Math.max(0,s.slow-dt*1.5);s.v+=(base*(1-s.slow*.6)-s.v)*Math.min(1,dt*(ice?2.2:1.6));
  s.vx+=(u*(6.6+s.v*.16)+s.gust*3.4-s.vx)*Math.min(1,dt*(ice?1.5:6.5));const R=s.R;s.x+=s.vx*R*dt;s.z+=s.v*R*dt;const W=R*HALF;if(Math.abs(s.x)>W){s.x=Math.sign(s.x)*W;if(Math.abs(s.vx)>3)s.ev.push(['wall']);s.vx*=-.35}
  // 눈이 붙고 녹는다
  let g=.012;if(s.on==='fresh'){g=.045;s.h=Math.min(1,s.h+dt*.15)}else if(s.on==='bare'){g=-.055;s.h-=dt*.12}else if(ice)g=0;s.R*=1+g*dt*s.v/6;
  while(s.z>s.rowZ||s.rowZ===undefined){s.rowZ=(s.rowZ??s.z-R*37);row(s);s.rowZ+=R*mix(7.6,5.9,clamp(lv/11,0,1))}
  for(const o of s.ob){if(o.gone)continue;const dz=o.z-s.z,dx=o.x-s.x;
    if(dz<R*26&&dz>-R*3){if(o.m==='ski'){o.p+=dt*1.7;o.vx=Math.cos(o.p)*R*2.1;o.x+=o.vx*dt;o.z+=R*2.2*dt}else if(o.m==='go'){o.vx=o.d*R*1.5;o.x+=o.vx*dt;if(Math.abs(o.x)>W*1.1)o.d=-Math.sign(o.x)}else if(o.m==='flee'&&dz<R*9&&!o.big){o.fl=1;o.vx+=((dx>0?1:-1)*R*2.3-o.vx)*Math.min(1,dt*4);o.x+=o.vx*dt;o.z+=R*2.4*dt;o.x=clamp(o.x,-W,W)}}
    const l=hyp(dx,dz);
    // 나는 것 말고는 바닥에서 만난다. 붙일 수 있는 것은 넉넉히, 부딪히는 것은 박하게 잰다
    if(eats(s,o)){if(l<R*.98+o.s*.72){o.gone=1;s.R=Math.cbrt(s.R**3+Math.max(.1,1.12-lv*.064)*Math.min(o.s,R*.9)**3);s.n++;s.cnt[o.id]=(s.cnt[o.id]||0)+1;s.combo=s.ct>0?s.combo+1:1;s.ct=.85;s.h=Math.min(1,s.h+.006);s.got.push(o.id);s.ev.push(['got',o,s.combo])}}
    else{const gap=l-(R*.86+o.s*.66);if(gap<0&&!s.inv){s.h-=mix(.13,.34,wm)+Math.max(0,s.t-95)*.004;s.R*=mix(.97,.92,wm);s.inv=1.1;s.slow=1;s.v*=.35;s.vx=-Math.sign(dx||1)*6.5;s.combo=0;o.hit=1;s.ev.push(['hit',o])}else if(!o.hit){if(gap<o.near)o.near=gap;if(dz<-R*.6&&!o.ps){o.ps=1;if(o.near<R*.55&&o.big){s.R*=1.022;s.h=Math.min(1,s.h+.03);s.ev.push(['graze',o])}}}}}
  s.ob=s.ob.filter(o=>!o.gone&&o.z>s.z-s.R*9);s.pa=s.pa.filter(p=>p.z>s.z-s.R*9-p.l);s.top=Math.max(s.top,s.R);s.gr+=(Math.log(s.R/Ro)/(s.v*dt)-s.gr)*Math.min(1,s.v*dt/30);
  while(s.rank<RANK.length&&s.R*2>=RANK[s.rank][0]){s.ev.push(['rank',RANK[s.rank][1]]);s.rank++}
  if(s.h<=0){s.dead=1;s.ev.push(['dead'])}return s}

// ── 솜씨가 다른 사람들: 눈에 보이는 만큼 앞을 보고, 늦게 알아채고, 손이 떨린다
export const PEOPLE={novice:{see:7,lag:.34,wob:.55,greed:.4,care:.6},casual:{see:11,lag:.22,wob:.3,greed:.8,care:.85},good:{see:16,lag:.13,wob:.12,greed:1,care:1},master:{see:24,lag:.07,wob:.04,greed:1.25,care:1.15}};
export function pilot(P,seed=1){const r=rng(seed*31+7);let u=0,want=0,t=0,w=0;return s=>{t-=DT;if(t<=0){t=P.lag;w=(r()-.5)*2*P.wob;let best=-1e9,bx=s.x;const R=s.R,W=R*HALF;
    for(let i=-6;i<=6;i++){const x=clamp(s.x+i*R*.9,-W,W);let v=-Math.abs(i)*.05-(Math.abs(x)>W*.9?.3:0);for(const o of s.ob){const dz=o.z-s.z;if(dz<-R||dz>R*P.see)continue;const tt=Math.max(.05,dz/(s.v*R)),reach=Math.min(1,tt*7/(Math.abs(x-s.x)/R+.01)),xx=mix(s.x,x,reach),ox=o.x+o.vx*Math.min(tt,.8),d=Math.abs(ox-xx)/R,wt=1/(1+dz/R*.12);if(!eats(s,o)){const need=.86+o.s/R*.66+.35;if(d<need)v-=6*P.care*wt*(1-d/need*.5)}else if(d<.9+o.s/R*.5)v+=P.greed*wt*(.3+1.6*(o.s/R)**2)}
      for(const p of s.pa){const dz=p.z-s.z;if(dz>-p.l&&dz<R*P.see&&Math.abs(x-p.x)<p.w)v+=(p.t==='bare'?-1.1*P.care:p.t==='fresh'?.5+(1-s.h)*1.6:-.12)/(1+Math.abs(dz)/R*.1)}if(v>best){best=v;bx=x}}want=clamp((bx-s.x)/R*.9-s.gust*.45*P.care,-1,1)}u+=(clamp(want+w,-1,1)-u)*Math.min(1,DT*12);return u}}
