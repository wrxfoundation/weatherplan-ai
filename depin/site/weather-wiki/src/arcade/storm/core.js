// 「하늘이 무너져도」의 규칙. 그림도 소리도 모른다. 같은 씨앗이면 같은 하늘
// 날씨끼리 얽힌다: 비가 고이면 벼락이 물을 타고 번지고, 추위가 오면 그 물이 얼어 미끄럽고, 젖은 몸은 더 빨리 식는다
export const DT=1/60,CH=260,R0=10;
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hyp=Math.hypot,TAU=Math.PI*2;

// ── 땅: 물이 고이는 자리(낮은 곳)를 0~1 로 고르게 편 결. 그림 쪽도 이 표를 그대로 쓴다
export const NN=256,NS=7;
function field(seed){const r=rng(seed^77),F=new Float32Array(NN*NN);for(const[n,a]of[[8,1],[16,.55],[32,.2]]){const g=Array.from({length:n*n},r),q=NN/n;for(let y=0;y<NN;y++)for(let x=0;x<NN;x++){const u=x/q,v=y/q,i=u|0,j=v|0,f=ss(0,1,u-i),h=ss(0,1,v-j),G=(a,b)=>g[(b%n)*n+a%n];F[y*NN+x]+=a*mix(mix(G(i,j),G(i+1,j),f),mix(G(i,j+1),G(i+1,j+1),f),h)}}
  const o=[...F.keys()].sort((a,b)=>F[a]-F[b]),O=new Uint8Array(NN*NN);o.forEach((i,k)=>O[i]=Math.floor(k/o.length*256));return O}
export function makeWorld(seed=1){const W={seed,low:field(seed)},C=new Map;
  W.n=(x,y)=>{const u=x/NS-.5,v=y/NS-.5,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,P=(a,b)=>W.low[((b%NN+NN)%NN)*NN+((a%NN+NN)%NN)];return mix(mix(P(i,j),P(i+1,j),f),mix(P(i,j+1),P(i+1,j+1),f),g)/255};
  // 바위는 바람과 물을 막고, 나무는 우박과 볕을 막지만 벼락을 부른다
  W.cell=(i,j)=>{const k=i+','+j;let a=C.get(k);if(!a){const r=rng(seed*31+i*7919+j*104729|0);a=[];const n=i||j?1+(r()*2.3|0):1;for(let q=0;q<n;q++){const t=r(),x=(i+.12+.76*r())*CH,y=(j+.12+.76*r())*CH;if(hyp(x-60,y-60)<70)continue;if(a.some(b=>hyp(b.x-x,b.y-y)<78))continue;
      a.push(t<.46?{k:'rock',x,y,r:20+r()*15,v:r()*4|0}:t<.84?{k:'tree',x,y,r:7,c:44+r()*12,v:r()*4|0,hp:9}:{k:'bush',x,y,r:0,v:r()*4|0})}C.set(k,a)}return a};
  W.near=(x,y,R,f)=>{for(let j=Math.floor((y-R)/CH);j<=Math.floor((y+R)/CH);j++)for(let i=Math.floor((x-R)/CH);i<=Math.floor((x+R)/CH);i++)for(const p of W.cell(i,j))if(f(p))return p;return null};
  return W}
export const puddle=(s,W,x,y)=>s.water>.01&&W.n(x,y)<s.water*.36;

// ── 날씨: [이름, 한마디, 비, 바람, 추위(-)·더위(+), 어둠, 눈]
export const SKY={
 thunder:{n:'벼락',h:'빛이 모이는 자리에서 벗어나기. 나무 밑과 물웅덩이는 위험',rain:.8,wind:.25,temp:0,dark:.34},
 gust:{n:'돌풍',h:'바위 뒤로 숨기. 바람을 등지고 날아오는 것 피하기',rain:0,wind:1,temp:0,dark:.06},
 hail:{n:'우박',h:'그림자가 커지면 떨어짐. 나무가 몇 번은 막아 줌',rain:.25,wind:.2,temp:-.15,dark:.22},
 blizzard:{n:'폭설',h:'모닥불에서 모닥불로. 바위 뒤는 덜 추움',rain:0,wind:.75,temp:-1,dark:.4,snow:1},
 tornado:{n:'회오리',h:'끌려가기 전에 옆으로 빠지기',rain:.35,wind:.35,temp:0,dark:.26},
 heat:{n:'폭염',h:'그늘에서 그늘로. 물웅덩이도 몸을 식힘',rain:0,wind:.3,temp:1,dark:0},
 flood:{n:'큰물',h:'물마루의 빈틈으로 빠지거나 바위 뒤에 붙기',rain:1,wind:.3,temp:0,dark:.3},
 cold:{n:'한파',h:'고인 물이 얼어 미끄러움. 서리가 밀려오면 구르기',rain:0,wind:.5,temp:-.7,dark:.1},
 dust:{n:'황사',h:'흙바람이 몰려올 때는 멈춰서 숨을 참기',rain:0,wind:.6,temp:.1,dark:.12,dust:1},
 fog:{n:'짙은 안개',h:'등불에 닿으면 안개가 걷힘. 쿵 소리가 나면 무언가 굴러옴',rain:0,wind:.05,temp:0,dark:.05,fog:1},
 icerain:{n:'얼음비',h:'몸에 얼음이 붙음. 굴러서 털어 내기. 나무에서는 가지가 부러져 떨어짐',rain:.7,wind:.2,temp:-.3,dark:.28},
 drought:{n:'가뭄',h:'금이 간 자리에서 비키기. 목이 마르니 물방울 찾기',rain:0,wind:.1,temp:.3,dark:0,dry:1},
 slide:{n:'산사태',h:'흙빛 띠가 보이면 옆으로 벗어나기. 바위도 막아 주지 못함',rain:.9,wind:.15,temp:0,dark:.3},
 fire:{n:'산불',h:'이미 탄 땅은 안전함. 불길이 얇은 곳을 굴러서 넘기',rain:0,wind:.6,temp:.15,dark:.2,smoke:1},
 tsunami:{n:'쓰나미',h:'물이 빠지면 깃발 꽂힌 높은 곳으로 달리기',rain:0,wind:.2,temp:0,dark:.16},
 typhoon:{n:'태풍',h:'태풍의 눈 안에 머물기. 눈은 움직임',rain:1,wind:1.25,temp:0,dark:.38}};
// 첫 해는 쉬운 것, 가운데, 센 것 차례로 뽑고 태풍으로 끝난다. 그다음 해부터는 둘이 겹친다
const TIER=[['thunder','gust','hail','dust'],['blizzard','tornado','heat','flood','icerain','fog','drought'],['cold','slide','fire','tsunami']],TAKE=[3,3,2];
export const WT=22,LT=5;

// ── 장비: 하나를 셋까지 겹친다. f(s.g, 겹)
export const GEAR={
 shoes:['징 박은 신발','바람에 덜 밀리고 얼음에서 덜 미끄러짐'],coat:['양털 외투','추위를 덜 탐'],rain:['기름 먹인 비옷','덜 젖고 물살에 덜 다침'],hat:['챙 넓은 모자','더위와 목마름을 덜 탐. 우박에 덜 아픔'],
 rod:['피뢰침','지나온 길에 막대를 세움. 벼락이 그리로 떨어지고 관측값을 더 남김'],umb:['튼튼한 우산','다칠 일을 한 번 막고 얼마 뒤 다시 펴짐'],jar:['유리병','관측값을 더 멀리서 끌어옴'],pack:['가벼운 가방','걸음이 빨라짐'],
 roll:['무릎 보호대','구르기가 더 빨리 돌아옴'],baro:['기압계','벼락과 우박을 더 일찍 알아챔'],flask:['보온병','관측값을 모으면 기운이 조금씩 돌아옴'],kite:['연','센 바람 속에 있으면 관측값이 쌓임'],
 mask:['방진 마스크','흙먼지와 연기를 덜 마심'],lamp:['손등불','안개와 어둠 속에서 더 멀리 보임. 등불과 모닥불이 오래 감'],
 glove:['고무장갑','물을 타고 온 벼락을 견딤. 가까이 친 벼락이 걸음을 빠르게 함'],heart:['두툼한 도시락','기운의 끝이 늘고 그만큼 채움']};
export const MAXG=3;
export const need=l=>10+l*4.5|0;

export function start(W,seed=W.seed){return{t:0,x:60,y:60,vx:0,vy:0,hp:100,max:100,wet:0,inv:0,dash:0,cd:0,dx:1,dy:0,fx:1,mx:0,my:0,walk:0,still:0,
  wave:0,wt:-3,kind:null,sub:null,wx:0,wy:0,wa:0,wa2:0,gw:0,rain:0,snow:0,depth:0,water:0,ice:0,temp:0,dark:0,burn:0,lee:0,shade:0,warm:0,
  hz:[],pk:[],fires:[],rods:[],clouds:[],eye:null,high:null,burnt:[],mud:[],order:null,up:null,fog:0,clear:0,rime:0,puff:0,smoke:0,dry:0,beat:{},log:[],xp:0,lv:0,got:0,near:0,hits:0,g:{},pick:null,umb:0,rodT:0,fast:0,teaT:9,sp:{},over:false,why:'',ev:[],r:rng(seed*7+5|0),year:1}}
const G=(s,k)=>s.g[k]||0;
export function hurt(s,d,why,x=s.x,y=s.y,force){if(s.over||(s.inv>0&&!force))return false;
  if(G(s,'umb')&&s.umb<=0&&!force){s.umb=[0,13,9,6][G(s,'umb')];s.inv=.7;s.ev.push(['block',x,y]);return false}
  s.hp-=d;if(!force){s.inv=.9;s.hits++;const q=hyp(s.x-x,s.y-y)||1;s.vx+=(s.x-x)/q*190;s.vy+=(s.y-y)/q*190;s.ev.push(['hurt',d,why])}
  if(s.hp<=0){s.hp=0;s.over=true;s.why=why;s.ev.push(['over',why])}return true}
const drop=(s,x,y,n,v=1)=>{for(let i=0;i<n;i++){const a=s.r()*TAU,d=8+s.r()*26;s.pk.push({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d*.8,v,t:0,k:'o'})}};
const graze=(s,x,y,n)=>{s.near++;drop(s,(x+s.x)/2,(y+s.y)/2,n);s.ev.push(['near',x,y])};
// 바람을 등진 바위 뒤
export function leeAt(s,W,x,y){const w=hyp(s.wx,s.wy);if(w<8)return 0;const ux=s.wx/w,uy=s.wy/w;let m=0;W.near(x,y,190,p=>{if(p.k!=='rock')return;const ax=x-p.x,ay=y-p.y,l=ax*ux+ay*uy,c=Math.abs(ax*uy-ay*ux);if(l>-4&&l<p.r*4.6)m=Math.max(m,(1-ss(p.r*.75,p.r*1.25,c))*(1-ss(p.r*3,p.r*4.6,l)))});return m}
export function shadeAt(s,W,x,y){if(W.near(x,y,90,p=>(p.k==='tree'&&!p.down&&hyp(x-p.x-14,(y-p.y-12))<p.c*.95)||(p.k==='rock'&&hyp(x-p.x-p.r*.8,y-p.y-p.r*.5)<p.r*1.05)))return 1;for(const c of s.clouds)if(hyp((x-c.x)/c.a,(y-c.y)/c.b)<1)return 1;return 0}

// ── 날씨가 걸어오는 싸움
const aim=(s,lead,sp)=>{const a=s.r()*TAU,d=Math.sqrt(s.r())*sp;return[s.x+s.vx*lead+Math.cos(a)*d,s.y+s.vy*lead+Math.sin(a)*d]};
const every=(s,k,dt,gap)=>{s.sp[k]=(s.sp[k]??gap*.5)-dt;if(s.sp[k]<=0){s.sp[k]+=gap*(.8+s.r()*.4);return true}return false};
function bolt(s,W,x,y,T){ // 가까운 피뢰침이나 나무로 끌린다
  let b=null,bd=1e9;for(const p of s.rods){const d=hyp(p.x-x,p.y-y);if(d<150+40*G(s,'rod')&&d<bd){bd=d;b=p}}if(!b)W.near(x,y,74,p=>{if(p.k==='tree'&&!p.down){const d=hyp(p.x-x,p.y-y);if(d<74&&d<bd){bd=d;b=p}}});
  if(b){x=b.x;y=b.y}const wet=puddle(s,W,x,y)&&s.ice<.5;s.hz.push({k:'bolt',x,y,r:b?38:30,t:T+.22*G(s,'baro'),T:T+.22*G(s,'baro'),wet,rod:b&&b.rod?b:null,tree:b&&!b.rod?b:null})}
function spawn(s,W,k,d,dt){const L=s.lvl,bar=.22*G(s,'baro'); // L 은 세기(0~)
  if(k==='thunder'){if(every(s,'b',dt,1.25/(1+L*.34))){bolt(s,W,...aim(s,.75,60+s.r()*60),1.05)}
    if(every(s,'b2',dt,4.6/(1+L*.2))){const q=s.r();if(q<.5){const a=s.r()*TAU,n=5+(L|0);for(let i=0;i<n;i++)bolt(s,W,s.x+Math.cos(a)*(i-(n-1)/2)*74,s.y+Math.sin(a)*(i-(n-1)/2)*74,1.15+i*.09)}else{const a=s.r()*TAU,n=7;for(let i=1;i<n;i++)bolt(s,W,s.x+Math.cos(a+i/n*TAU)*125,s.y+Math.sin(a+i/n*TAU)*125,1.1+i*.05);bolt(s,W,s.x,s.y,1.7)}}}
  if(k==='gust'){if(every(s,'gw',dt,6.5)){s.wa2=s.wa+(s.r()<.5?-1:1)*(.8+s.r()*1.2);s.ev.push(['shift'])}
    if(every(s,'d',dt,.46/(1+L*.36))&&s.gw>.35){const u=[Math.cos(s.wa),Math.sin(s.wa)],o=(s.r()-.5)*560,f=520,big=s.r()<.16+L*.03;s.hz.push({k:'deb',x:s.x+s.vx*.9-u[0]*f-u[1]*o,y:s.y+s.vy*.9-u[1]*f+u[0]*o,vx:u[0]*(250+L*22+s.r()*80),vy:u[1]*(250+L*22+s.r()*80),r:big?19:10,d:big?24:15,sz:big?1:0,a:s.r()*6,w:(s.r()-.5)*9,v:s.r()*4|0,t:5})}}
  if(k==='hail'){if(every(s,'h',dt,.15/(1+L*.34))){const big=s.r()<.1+L*.025,[x,y]=aim(s,.55,s.r()<.35?55:250);s.hz.push({k:'hail',x,y,r:big?27:12,d:big?24:10,t:(big?1.25:.95)+bar,T:(big?1.25:.95)+bar,sz:big?1:0})}
    if(every(s,'h2',dt,5)){const a=s.r()*TAU;for(let i=-4;i<=4;i++)s.hz.push({k:'hail',x:s.x+Math.cos(a)*i*44,y:s.y+Math.sin(a)*i*44,r:19,d:16,t:1.1+Math.abs(i)*.08+bar,T:1.1+Math.abs(i)*.08+bar,sz:1})}}
  if(k==='blizzard'){if(every(s,'gw',dt,8))s.wa2=s.wa+(s.r()-.5)*2;if(s.fires.length<2&&every(s,'f',dt,2.2)){const a=s.r()*TAU;s.fires.push({x:s.x+Math.cos(a)*(230+s.r()*70),y:s.y+Math.sin(a)*(230+s.r()*70),t:9.5-Math.min(3,L*.6)+2*G(s,'lamp'),T:9.5})}
    if(every(s,'d',dt,1.5/(1+L*.3))){const u=[Math.cos(s.wa),Math.sin(s.wa)],o=(s.r()-.5)*360;s.hz.push({k:'deb',x:s.x+s.vx*.9-u[0]*460-u[1]*o,y:s.y+s.vy*.9-u[1]*460+u[0]*o,vx:u[0]*240,vy:u[1]*240,r:15,d:15,sz:2,a:0,w:5,v:0,t:5})}}
  if(k==='tornado'){const n=1+(L>1.2)+(L>2.6),c=s.hz.filter(h=>h.k==='tor').length;if(c<n&&every(s,'t',dt,1.6)){const a=s.r()*TAU;s.hz.push({k:'tor',x:s.x+Math.cos(a)*380,y:s.y+Math.sin(a)*380,a:a+Math.PI,t:13+s.r()*4,age:0,R:26,sp:88+L*9,ph:s.r()*6})}
    if(every(s,'d',dt,1.1/(1+L*.3))){const T=s.hz.find(h=>h.k==='tor');if(T&&T.age>1.5){const a=Math.atan2(s.y+s.vy*.6-T.y,s.x+s.vx*.6-T.x)+(s.r()-.5)*.5;s.hz.push({k:'deb',x:T.x,y:T.y,vx:Math.cos(a)*225,vy:Math.sin(a)*225,r:10,d:14,sz:0,a:0,w:8,v:s.r()*4|0,t:3.2,own:1})}}}
  if(k==='heat'){if(s.clouds.length<3&&every(s,'c',dt,2.4)){const a=s.wa+Math.PI+(s.r()-.5)*2.2;s.clouds.push({x:s.x+Math.cos(a)*420,y:s.y+Math.sin(a)*420,a:95+s.r()*45,b:64+s.r()*25,vx:Math.cos(s.wa)*46,vy:Math.sin(s.wa)*46,t:20})}
if(every(s,'f',dt,4.4/(1+L*.3))){const[x,y]=aim(s,.8,150);if(!puddle(s,W,x,y))s.hz.push({k:'fire',x,y,r:13,t:5,T:5,arm:1,g:1})}}
  if(k==='flood'){if(every(s,'w',dt,4.3/(1+L*.22))){const a=s.fa=(s.fa??s.r()*TAU)+(s.r()<.3?Math.PI/2:0)+(s.r()-.5)*.5,g=(s.r()-.5)*170;wave(s,a,'water',g,s.r()<.4?g+(g>0?-1:1)*230:null,58-Math.min(16,L*4))}}
  if(k==='cold'){if(every(s,'w',dt,5.4/(1+L*.2)))wave(s,s.r()*TAU,'frost',null,null,0);if(every(s,'i',dt,.5/(1+L*.3))){const[x,y]=aim(s,.7,s.r()<.4?40:200);s.hz.push({k:'hail',x,y,r:15,d:13,t:1.05+bar,T:1.05+bar,sz:2})}
    if(s.fires.length<1&&every(s,'f',dt,3)){const a=s.r()*TAU;s.fires.push({x:s.x+Math.cos(a)*230,y:s.y+Math.sin(a)*230,t:8,T:9.5})}}
  if(k==='dust'){if(every(s,'p',dt,4.6/(1+L*.18))){s.hz.push({k:'puff',t:1.25+bar,T:1.25+bar,d:1.5+L*.16,x:s.x,y:s.y});s.ev.push(['puff'])}
    if(every(s,'d',dt,1.25/(1+L*.3)))roller(s,s.r()*TAU,1,0)}
  if(k==='fog'){if(!s.hz.some(h=>h.k==='lamp')){const a=s.r()*TAU;s.hz.push({k:'lamp',x:s.x+Math.cos(a)*(190+L*12),y:s.y+Math.sin(a)*(190+L*12),t:30})}
    if(every(s,'d',dt,1.5/(1+L*.32)))roller(s,s.r()*TAU,2,1)}
  if(k==='icerain'){if(every(s,'i',dt,.42/(1+L*.3))){const[x,y]=aim(s,.6,s.r()<.4?45:210);s.hz.push({k:'hail',x,y,r:14,d:12,t:1+bar,T:1+bar,sz:2})}
    if(every(s,'br',dt,.9/(1+L*.2)))W.near(s.x,s.y,150,p=>{if(p.k==='tree'&&!p.down&&s.r()<.6){const a=s.r()*TAU;s.hz.push({k:'hail',x:p.x+Math.cos(a)*p.c*.7,y:p.y+Math.sin(a)*p.c*.7,r:24,d:20,t:1.1+bar,T:1.1+bar,sz:3});return true}})}
  if(k==='drought'){if(every(s,'c',dt,1.9/(1+L*.28))){const n=s.r()<.35?3:1,a=s.r()*Math.PI,[x,y]=aim(s,.7,30);for(let i=0;i<n;i++)crack(s,x,y,n>1?a+i*Math.PI/3:a,1.15)}
    if(every(s,'c2',dt,5.2)){const a=s.r()*Math.PI;for(let i=-2;i<=2;i++)crack(s,s.x-Math.sin(a)*(i*92+30),s.y+Math.cos(a)*(i*92+30),a,1.25+.12*(i+2))}
    if(every(s,'o',dt,3.4)){const a=s.r()*TAU;s.pk.push({x:s.x+Math.cos(a)*200,y:s.y+Math.sin(a)*200,t:0,k:'water'})}}
  if(k==='slide'){if(every(s,'l',dt,3.1/(1+L*.24))){s.fa??=s.r()*TAU;const w=62+L*7,o=(s.r()-.5)*40;lane(s,s.fa,o,w);if(s.r()<.3+L*.12)lane(s,s.fa,o+(s.r()<.5?-1:1)*(w*2+70),w)}
    if(every(s,'d',dt,1.1/(1+L*.25)))roller(s,s.fa??0,3,0)}
  if(k==='fire'){if(every(s,'l',dt,5.6/(1+L*.2))){const a=s.wa+(s.r()-.5)*1.2,u=[Math.cos(a),Math.sin(a)];for(let i=-5;i<=5;i++){if(s.r()<.12)continue;s.hz.push({k:'fire',x:s.x-u[0]*(165+s.r()*16)-u[1]*i*38,y:s.y-u[1]*(165+s.r()*16)+u[0]*i*38,r:13,t:3.4,T:3.4,arm:.9+s.r()*.2,g:7,g0:7,a,wild:1})}s.ev.push(['blaze'])}}
  if(k==='tsunami'){if(!s.high&&s.wt<s.long-9){const a=s.r()*TAU,d=250+L*16;s.high={x:s.x+Math.cos(a)*d,y:s.y+Math.sin(a)*d,R:50,t:0,w:null};W.near(s.high.x,s.high.y,120,p=>{if(hyp(p.x-s.high.x,p.y-s.high.y)<75+p.r&&!p.down)p.down=2});const b=a+Math.PI+(s.r()-.5)*2;s.high.w={k:'wave',m:'tsunami',x:s.x-Math.cos(b)*(235*(5.1-Math.min(.9,L*.25))),y:s.y-Math.sin(b)*(235*(5.1-Math.min(.9,L*.25))),ux:Math.cos(b),uy:Math.sin(b),sp:235,t:8.4,g:0,arm:0,hit:0};s.hz.push(s.high.w);s.ev.push(['tsunami'])}
    if(every(s,'d',dt,1.3/(1+L*.25)))roller(s,s.r()*TAU,1,0)}
  if(k==='typhoon'){if(!s.eye){const a=s.r()*TAU;s.eye={x:s.x,y:s.y,R:215,a,age:0};}
    if(every(s,'b',dt,1.5/(1+L*.16)))bolt(s,W,...aim(s,.7,90),1.1);if(every(s,'d',dt,.95/(1+L*.16))){const a=s.r()*TAU,e=s.eye;const x=e.x+Math.cos(a)*430,y=e.y+Math.sin(a)*430,b=Math.atan2(s.y-y,s.x-x)+(s.r()-.5)*.5;s.hz.push({k:'deb',x,y,vx:Math.cos(b)*215,vy:Math.sin(b)*215,r:10,d:14,sz:0,a:0,w:8,v:s.r()*4|0,t:4,own:1})}}}
// 굴러오는 것: 1 덤불 2 통나무(안개, 소리로 먼저 알림) 3 돌
function roller(s,a,v,ping){const u=[Math.cos(a),Math.sin(a)],o=(s.r()-.5)*(ping?50:300),f=ping?330:430,sp=ping?250:v===3?265:150+s.r()*50,x=s.x+s.vx*.7-u[0]*f-u[1]*o,y=s.y+s.vy*.7-u[1]*f+u[0]*o;s.hz.push({k:'deb',x,y,vx:u[0]*sp,vy:u[1]*sp,r:v===2?18:v===3?15:13,d:v===1?10:18,sz:2+v,a:0,w:sp/22,v:0,t:5,own:1,hold:ping?.7:0});if(ping)s.ev.push(['ping',x,y])}
function crack(s,x,y,a,T){s.hz.push({k:'crack',x,y,a,L:330,t:T,T,sd:s.r()*99})}
function lane(s,a,o,w){const u=[Math.cos(a),Math.sin(a)];s.hz.push({k:'lane',x:s.x+s.vx*.5-u[1]*o,y:s.y+s.vy*.5+u[0]*o,ux:u[0],uy:u[1],w,t:1.45,T:1.45,go:0});s.ev.push(['rumble'])}
function wave(s,a,m,g,g2,gw){const u=[Math.cos(a),Math.sin(a)];s.hz.push({k:'wave',m,x:s.x-u[0]*430,y:s.y-u[1]*430,ux:u[0],uy:u[1],sp:m==='water'?205:235,t:4.6,g:g??0,g2,gw,arm:.9,hit:0});s.ev.push(['wave',a,m])}

const PAIR=[['thunder','gust'],['hail','tornado'],['blizzard','cold'],['flood','thunder'],['fire','tornado'],['gust','hail'],['icerain','thunder'],['slide','flood'],['fog','gust'],['drought','heat'],['tsunami','thunder'],['dust','tornado'],['fog','hail'],['fire','drought'],['icerain','cold'],['slide','thunder']];
const draw=(r,a,n)=>{a=[...a];const o=[];while(o.length<n&&a.length)o.push(a.splice(r()*a.length|0,1)[0]);return o};
export const YEAR=TAKE.reduce((a,b)=>a+b)+1;
// 다음에 올 날씨를 미리 정해 쉬는 동안 알려 준다
function plan(s){const i=s.wave,j=i%YEAR;if(!j||!s.order){const y=i/YEAR|0;s.order=y?[...draw(s.r,PAIR,YEAR-1),['typhoon',y>1?'thunder':null]]:[...TIER.flatMap((t,k)=>draw(s.r,t,TAKE[k])).map(k=>[k,null]),['typhoon',null]]}if(!i&&s.order[0][0]==='dust')[s.order[0],s.order[2]]=[s.order[2],s.order[0]];s.up=s.order[j]}
function next(s){const i=s.wave++,y=Math.floor(i/YEAR);s.year=y+1;s.lvl=i<YEAR?.1+i*.17:1.5+(i-YEAR)*.28;[s.kind,s.sub]=s.up;s.wt=0;s.sp={};s.wa2=s.wa=s.r()*TAU;s.long=s.kind==='typhoon'?32:s.kind==='tsunami'?26:WT;s.ev.push(['wave0',s.kind,s.sub,i])}

// 한 걸음. mx,my 는 가고 싶은 쪽(길이 1까지), roll 은 구르기를 누른 순간
export function step(s,W,mx,my,roll){const dt=DT;if(s.over||s.pick)return s;s.t+=dt;s.wt+=dt;
  if(s.kind===null){if(!s.up)plan(s);if(s.wt>=0)next(s)}else if(s.wt>s.long){s.ev.push(['calm',s.kind,s.sub]);s.last=s.kind;s.kind=s.sub=null;s.up=null;plan(s);s.wt=-LT;s.eye=null;s.high=null;for(const h of s.hz)if(h.k==='tor')h.t=Math.min(h.t,1.2)}
  const A=s.kind&&SKY[s.kind],B=s.sub&&SKY[s.sub],E=(k,c=0)=>A?Math.abs(B?.[k]||0)>Math.abs(A[k]||0)?B[k]:A[k]||0:c,ap=(v,t,q)=>v+(t-v)*(1-Math.exp(-dt*q));
  s.rain=ap(s.rain,E('rain'),.9);s.snow=ap(s.snow,E('snow'),.8);s.temp=ap(s.temp,E('temp'),.7);s.dark=ap(s.dark,E('dark'),.7);s.smoke=ap(s.smoke,E('smoke'),.6);s.dry=ap(s.dry,E('dry'),.6);s.dust=ap(s.dust||0,E('dust'),.8);s.fog=ap(s.fog,E('fog')*(s.clear>0?.15:1),s.clear>0?3:.55);s.clear-=dt;if(s.puff)s.puff=Math.max(0,s.puff-dt);
  const pul=.72+.28*Math.sin(s.t*1.1)+.16*Math.sin(s.t*2.7+1);s.gw=ap(s.gw,E('wind')*pul,1.3);let da=s.wa2-s.wa;da=Math.atan2(Math.sin(da),Math.cos(da));s.wa+=da*dt*1.1;s.wx=Math.cos(s.wa)*s.gw*100;s.wy=Math.sin(s.wa)*s.gw*100;
  s.water=clamp(s.water+(s.rain*.032-(s.temp>.25?.06:.0085)-(s.rain<.1?.008:0))*dt,0,1);s.ice=clamp(s.ice+(s.temp<-.25?.22:-.2)*dt,0,1);s.depth=clamp(s.depth+(s.snow*.05-(s.temp>-.1?.05:0)-(s.temp>.3?.15:0)-s.rain*.05)*dt,0,1);
  if(s.kind){if(s.wt>1.6&&s.wt<s.long-1.2){spawn(s,W,s.kind,0,dt);if(s.sub)spawn(s,W,s.sub,1,dt)}}
  // 몸
  s.lee=leeAt(s,W,s.x,s.y);const ex=1-s.lee*.9,wet=puddle(s,W,s.x,s.y),ic=wet&&s.ice>.5;s.inP=wet?(ic?2:1):0;
  const ml=hyp(mx,my);if(ml>1){mx/=ml;my/=ml}s.mx=mx;s.my=my;
  s.rime=clamp(s.rime+(s.kind==='icerain'||s.sub==='icerain'?(.13+s.lvl*.02)*(1-.25*G(s,'coat')):-.3)*dt-(s.warm?.8:0)*dt-(s.dash>0?3.2:0)*dt,0,1);s.muddy=s.mud.some(m=>{const ax=s.x-m.x,ay=s.y-m.y;return Math.abs(-ax*m.uy+ay*m.ux)<m.w&&Math.abs(ax*m.ux+ay*m.uy)<420})?1:0;
  let v=152*(1-.5*s.rime**1.5)*(1-.32*s.muddy*(1-.3*G(s,'shoes')))*(1+.1*G(s,'pack'))*(1+(s.fast>0?.3:0))*(wet&&!ic?.8:1)*(1-.24*s.depth);s.fast-=dt;
  const grip=ic?1.15+1.9*G(s,'shoes'):11,wf=(1-.27*G(s,'shoes'))*ex*(s.eye&&s.inEye?0.15:1);
  if(roll&&s.cd<=0&&s.dash<=0){const q=ml>.15?[mx/Math.max(ml,1e-6),my/Math.max(ml,1e-6)]:[s.fx,s.fy||0],l=hyp(...q)||1;s.dx=q[0]/l;s.dy=q[1]/l;s.dash=.27;s.cd=2.1*(1-.2*G(s,'roll'));s.inv=Math.max(s.inv,.32);s.ev.push(['roll'])}
  if(s.dash>0){s.dash-=dt;s.vx=s.dx*400;s.vy=s.dy*400;if(s.dash<=0){s.vx*=.4;s.vy*=.4}}
  else{const tx=mx*v+s.wx*.78*wf,ty=my*v+s.wy*.78*wf,k=1-Math.exp(-dt*grip);s.vx+=(tx-s.vx)*k;s.vy+=(ty-s.vy)*k}
  if(ml>.15){s.fx=mx/ml;s.fy=my/ml;s.walk+=dt;s.still=0}else s.still+=dt;
  s.cd-=dt;s.inv-=dt;s.umb-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
  W.near(s.x,s.y,50,p=>{if(p.r&&!p.down){const q=hyp(s.x-p.x,(s.y-p.y)),m=p.r+R0-2;if(q<m){s.x=p.x+(s.x-p.x)/(q||1)*m;s.y=p.y+(s.y-p.y)/(q||1)*m}}});
  // 젖고 마르고, 식고 데워진다
  s.warm=0;for(const f of s.fires){f.t-=dt;if(hyp(f.x-s.x,f.y-s.y)<66)s.warm=1}s.fires=s.fires.filter(f=>f.t>0);
  s.wet=clamp(s.wet+((s.rain*.11+(wet&&!ic?.3:0))*(1-.3*G(s,'rain'))-(s.warm?.45:.045)-(s.temp>.4?.2:0))*dt,0,1);
  s.shade=s.temp>.3?shadeAt(s,W,s.x,s.y):0;
  let dr=0,why='';if(s.temp<-.2&&!s.warm){dr=-s.temp*3.1*(.34+.66*ex)*(1+.7*s.wet)*(1-.24*G(s,'coat'));why='추위'}if(s.temp>.45&&!s.shade&&!(wet&&!ic)){dr=s.temp*4.2*(1-.24*G(s,'hat'));why='더위'}
  if(s.dry>.5){dr=2.1*(1-.24*G(s,'hat'));why='목마름'}if(s.rime>.85){dr=5*(s.rime-.6);why='얼음비'}if(s.smoke>.5&&s.hz.some(h=>h.k==='fire'&&h.arm<0&&hyp(h.x-s.x,h.y-s.y)<95)){dr=3.4*(1-.28*G(s,'mask'));why='연기'}
  const pf=s.hz.find(h=>h.k==='puff'&&h.t<=0);s.puff=pf?1:0;if(pf&&hyp(s.vx,s.vy)>58){dr=19*(1-.27*G(s,'mask'));why='황사'}
  s.chill=dr;s.chillBy=why;if(dr)hurt(s,dr*dt*(1+(s.lvl||0)*.16),why,0,0,true);if(s.warm)s.hp=Math.min(s.max,s.hp+5.5*dt);else if(s.shade&&s.temp>.4||wet&&!ic&&s.temp>.4)s.hp=Math.min(s.max,s.hp+1.5*dt);
  // 태풍의 눈
  if(s.eye){const e=s.eye;e.age+=dt;const T=ss(0,4,e.age);e.R=mix(330,142-Math.min(30,s.lvl*5),ss(1,11,e.age));if(every(s,'e',dt,3.4))e.a2=(e.a2??e.a)+(s.r()-.5)*2.6;e.a+=Math.atan2(Math.sin((e.a2??e.a)-e.a),Math.cos((e.a2??e.a)-e.a))*dt*1.6;const sp=(62+s.lvl*7)*T;e.x+=Math.cos(e.a)*sp*dt;e.y+=Math.sin(e.a)*sp*dt;
    const dx=s.x-e.x,dy=s.y-e.y,q=hyp(dx,dy);s.inEye=q<e.R;const a=Math.atan2(dy,dx)+Math.PI*.62;s.wa2=s.wa=a;if(!s.inEye&&e.age>2.5)hurt(s,13*dt,'태풍의 벽',0,0,true)}else s.inEye=false;
  // 위험들
  for(const h of s.hz){h.t-=dt;const d=hyp(h.x-s.x,h.y-s.y);
    if(h.k==='bolt'){if(!h.done&&h.t<=0){h.done=1;s.ev.push(['bolt',h.x,h.y,h.wet,d]);const z=h.wet&&s.inP===1&&d<135&&G(s,'glove')<1;let hit=false;if(d<h.r+R0*.5)hit=hurt(s,32,'벼락',h.x,h.y);else if(z)hit=hurt(s,20,'물을 타고 온 벼락',h.x,h.y);if(d<150&&G(s,'glove'))s.fast=1.2+G(s,'glove')*.8;if(!hit&&d<h.r+46&&d>=h.r)graze(s,h.x,h.y,2);drop(s,h.x,h.y,h.rod?3+G(s,'rod'):2);if(h.rod){h.rod.n=(h.rod.n||0)+1}if(h.tree){h.tree.hp-=4;if(h.tree.hp<=0)h.tree.down=1,s.ev.push(['tree',h.x,h.y])}}}
    else if(h.k==='hail'){if(!h.done&&h.t<=0){h.done=1;const c=h.sz<2&&W.near(h.x,h.y,70,p=>p.k==='tree'&&!p.down&&hyp(p.x-h.x,p.y-h.y)<p.c);if(c){c.hp-=h.sz?2:.5;s.ev.push(['leaf',h.x,h.y]);if(c.hp<=0){c.down=1;s.ev.push(['tree',c.x,c.y])}}else{let hit=false;if(d<h.r+R0*.45)hit=hurt(s,h.d*(1-.2*G(s,'hat')),h.sz===2?'얼음 조각':h.sz===3?'부러진 가지':'우박',h.x,h.y);s.ev.push(['hail',h.x,h.y,h.sz,d]);if(!hit&&d<h.r+20&&h.sz)graze(s,h.x,h.y,1);if(h.sz||s.r()<.13)drop(s,h.x,h.y,1)}}}
    else if(h.k==='deb'&&h.hold>0){h.hold-=dt}
    else if(h.k==='deb'){h.x+=h.vx*dt;h.y+=h.vy*dt;h.a+=h.w*dt;if(!h.own){const q=s.sub==='tornado'||s.kind==='typhoon'?0:1,w=hyp(h.vx,h.vy);if(q){h.vx=mix(h.vx,Math.cos(s.wa)*w,dt*.5);h.vy=mix(h.vy,Math.sin(s.wa)*w,dt*.5)}}
      if(d<h.r+R0*.7){if(hurt(s,h.d,h.sz===2?'눈덩이':h.sz===3?'굴러온 덤불':h.sz===4?'통나무':h.sz===5?'굴러온 돌':'날아온 것',h.x,h.y))h.t=0}else if(!h.gz&&d<h.r+30&&s.inv<=0){h.gz=1;graze(s,h.x,h.y,1)}
      if(W.near(h.x,h.y,60,p=>p.k==='rock'&&h.sz!==5&&hyp(p.x-h.x,p.y-h.y)<p.r+h.r*.4)){h.t=0;s.ev.push(['crack',h.x,h.y,h.sz]);if(h.sz)drop(s,h.x,h.y,1)}}
    else if(h.k==='tor'){h.age+=dt;const a=Math.atan2(s.y-h.y,s.x-h.x);h.a+=Math.atan2(Math.sin(a-h.a),Math.cos(a-h.a))*dt*.75+Math.sin(s.t*1.3+h.ph)*dt*.9;const g=ss(0,1,h.age)*Math.min(1,h.t/1.2);h.x+=Math.cos(h.a)*h.sp*g*dt;h.y+=Math.sin(h.a)*h.sp*g*dt;h.g=g;
      if(d<190&&s.dash<=0){const f=g*(1-d/190)**1.2*235*(1-.16*G(s,'shoes')),ux=(h.x-s.x)/d,uy=(h.y-s.y)/d;s.x+=(ux*f*.75-uy*f*.6)*dt;s.y+=(uy*f*.75+ux*f*.6)*dt}if(d<h.R+8&&g>.6)hurt(s,30,'회오리',h.x,h.y);if(d<115&&d>h.R+8){h.gt=(h.gt||0)+dt;if(h.gt>.5){h.gt=0;graze(s,h.x,h.y,1)}}}
    else if(h.k==='fire'){h.arm-=dt;h.r=h.arm>0?13:mix(13,27,ss(0,1.6,-h.arm));if(h.arm<(h.wild?-.35:-1.1)&&h.g>0){h.g--;h.arm=-.2;const a=(h.a??s.wa)+(s.r()-.5)*(h.wild?.5:1.3),x=h.x+Math.cos(a)*42,y=h.y+Math.sin(a)*42;if(h.wild)h.g=0;if(!puddle(s,W,x,y)&&!s.burnt.some(b=>hyp(b.x-x,b.y-y)<20)&&s.hz.filter(q=>q.k==='fire').length<60)s.hz.push({k:'fire',x,y,r:13,t:h.wild?2.9:4.6,T:h.wild?2.9:4.6,arm:h.wild?.3:.55,g:h.wild?h.g0-1||0:h.g,g0:h.g0-1,a:h.a,wild:h.wild});if(h.wild||s.burnt.length<90)s.burnt.push({x:h.x,y:h.y,t:14})}if(h.arm<0&&h.t>.4&&d<h.r+4)hurt(s,18,'들불',h.x,h.y);if(h.t<=0&&s.r()<.4)drop(s,h.x,h.y,1)}
    else if(h.k==='puff'){if(h.t<=0&&!h.on){h.on=1;s.ev.push(['gustwall'])}if(h.t<-h.d)h.end=1}
    else if(h.k==='lamp'){if(d<34){h.t=-1;s.clear=4.6+1.6*G(s,'lamp');drop(s,h.x,h.y,4);s.ev.push(['lamp',h.x,h.y])}}
    else if(h.k==='crack'){const ax=s.x-h.x,ay=s.y-h.y,l=ax*Math.cos(h.a)+ay*Math.sin(h.a),c=Math.abs(-ax*Math.sin(h.a)+ay*Math.cos(h.a));if(h.t<=0){if(!h.on){h.on=1;s.ev.push(['crackopen',h.x,h.y]);if(c<40&&c>17&&Math.abs(l)<h.L)graze(s,s.x,s.y,2)}if(h.t>-.55&&c<12&&Math.abs(l)<h.L)hurt(s,22,'갈라진 땅',s.x+Math.sin(h.a)*9*(-Math.sign(-ax*Math.sin(h.a)+ay*Math.cos(h.a))||1)*-1,s.y)}}
    else if(h.k==='lane'){if(h.t<=0){if(!h.on){h.on=1;s.ev.push(['slide'])}h.go+=dt*760;const ax=s.x-h.x,ay=s.y-h.y,l=ax*h.ux+ay*h.uy,c=-ax*h.uy+ay*h.ux;if(l<h.go-430&&l>h.go-1080&&Math.abs(c)<h.w+4)hurt(s,30,'산사태',s.x+h.uy*Math.sign(c||1)*-9,s.y-h.ux*Math.sign(c||1)*-9);else if(!h.gz&&l<h.go-430&&Math.abs(c)<h.w+34){h.gz=1;graze(s,s.x,s.y,2)}if(h.go>1100&&!h.m){h.m=1;s.mud.push({x:h.x,y:h.y,ux:h.ux,uy:h.uy,w:h.w,t:7})}}}
    else if(h.k==='wave'&&h.m==='tsunami'){h.x+=h.ux*h.sp*dt;h.y+=h.uy*h.sp*dt;const H=s.high,l=(s.x-h.x)*h.ux+(s.y-h.y)*h.uy;if(l<14&&!h.hit){h.hit=1;if(H&&hyp(H.x-s.x,H.y-s.y)<H.R+6){drop(s,s.x,s.y,9);s.ev.push(['safe'])}else if(hurt(s,45,'쓰나미',s.x-h.ux*9,s.y-h.uy*9,false)){s.vx+=h.ux*330;s.vy+=h.uy*330}else drop(s,s.x,s.y,3);s.water=Math.max(s.water,.8);if(H)H.done=1}}
    else if(h.k==='wave'){h.arm-=dt;h.x+=h.ux*h.sp*dt;h.y+=h.uy*h.sp*dt;const ax=s.x-h.x,ay=s.y-h.y,l=ax*h.ux+ay*h.uy,c=-ax*h.uy+ay*h.ux;if(Math.abs(l)<13&&!h.hit){const gap=h.gw&&(Math.abs(c-h.g)<h.gw||(h.g2!=null&&Math.abs(c-h.g2)<h.gw)),rk=W.near(s.x,s.y,90,p=>{if(p.k!=='rock')return;const bx=s.x-p.x,by=s.y-p.y,q=bx*h.ux+by*h.uy,e=Math.abs(-bx*h.uy+by*h.ux);return q>0&&q<p.r*2.6&&e<p.r*.95});
        if(!gap&&!rk){if(h.m==='water'){if(hurt(s,26*(1-.2*G(s,'rain')),'큰물',s.x-h.ux*9,s.y-h.uy*9)){s.wet=1;s.vx+=h.ux*200;s.vy+=h.uy*200}}else if(hurt(s,22*(1-.18*G(s,'coat')),'서릿바람',s.x-h.ux*9,s.y-h.uy*9)){}if(s.dash>0||s.inv>0)graze(s,s.x-h.ux*30,s.y-h.uy*30,3);h.hit=1}else if(Math.abs(l)<4){h.hit=1;graze(s,s.x-h.ux*30,s.y-h.uy*30,2)}}
      if(h.m==='frost')s.ice=Math.min(1,s.ice+.1*dt)}}
  s.hz=s.hz.filter(h=>h.t>(h.k==='bolt'?-.35:h.k==='hail'?-.5:h.k==='puff'?-9:h.k==='crack'?-1.1:h.k==='lane'?-2.2:0)&&!h.end&&(h.k!=='deb'||hyp(h.x-s.x,h.y-s.y)<900));
  s.mud=s.mud.filter(m=>(m.t-=dt)>0);s.burnt=s.burnt.filter(b=>(b.t-=dt)>0);if(s.high?.done&&(s.high.t+=dt)>1.3)s.high=null;
  s.clouds=s.clouds.filter(c=>{c.x+=c.vx*dt;c.y+=c.vy*dt;c.t-=dt;return c.t>0&&s.temp>.1&&hyp(c.x-s.x,c.y-s.y)<700});
  // 장비가 하는 일
  if(G(s,'rod')&&(s.rodT-=dt)<0){s.rodT=[0,7,5.5,4][G(s,'rod')];s.rods.push({x:s.x,y:s.y+2,rod:1});if(s.rods.length>2+G(s,'rod'))s.rods.shift()}
  if(G(s,'kite')&&s.gw>.3&&s.lee<.5&&every(s,'k',dt,[0,2.4,1.5,1][G(s,'kite')]/s.gw))gain(s,1);
  // 관측값과 따뜻한 차
  const R=44+34*G(s,'jar');for(const p of s.pk){p.t+=dt;const d=hyp(p.x-s.x,p.y-s.y);if(d<R&&p.t>.25||p.m){p.m=1;const k=Math.min(1,dt*(6+p.t*3));p.x+=(s.x-p.x)*k;p.y+=(s.y-p.y)*k}if(d<15&&p.t>.2){p.done=1;if(p.k!=='o'){s.hp=Math.min(s.max,s.hp+(p.k==='tea'?20:9));s.ev.push([p.k])}else gain(s,p.v)}}
  s.pk=s.pk.filter(p=>!p.done&&p.t<(p.k==='tea'?16:p.k==='water'?7:9)&&hyp(p.x-s.x,p.y-s.y)<800);
  if((s.teaT-=dt)<0){s.teaT=15+s.r()*4;const a=s.r()*TAU;s.pk.push({x:s.x+Math.cos(a)*220,y:s.y+Math.sin(a)*220,t:0,k:'tea'})}
  if(!s.kind&&every(s,'o',dt,1.5)){const a=s.r()*TAU,c=(s.r()-.5)*.5,x=s.x+s.vx*.5+Math.cos(a)*95,y=s.y+s.vy*.5+Math.sin(a)*95;let q=a,px=x,py=y;for(let i=0;i<6;i++){s.pk.push({x:px,y:py,v:1,t:-i*.07,k:'o'});q+=c;px+=Math.cos(q)*27;py+=Math.sin(q)*27}} // 쉬는 동안에는 관측값이 줄지어 놓임
  return s}
function gain(s,v){s.xp+=v;s.got+=v;s.ev.push(['get',s.xp/need(s.lv)]);if(G(s,'flask'))s.hp=Math.min(s.max,s.hp+.45*G(s,'flask'));
  if(s.xp>=need(s.lv)&&!s.pick){s.xp-=need(s.lv);s.lv++;const P=Object.keys(GEAR).filter(k=>G(s,k)<MAXG),o=[];while(o.length<3&&P.length)o.push(P.splice(s.r()*P.length|0,1)[0]);if(o.length){s.pick=o;s.ev.push(['level'])}}}
export function choose(s,k){if(!s.pick)return;s.g[k]=G(s,k)+1;s.pick=null;s.inv=Math.max(s.inv,.8);if(k==='heart'){s.max+=25;s.hp=Math.min(s.max,s.hp+35)}if(k==='umb')s.umb=0}

// ── 난이도를 재는 조종. 보이는 예고만 본다
export function risk(s,W,x,y,f){let c=0;for(const h of s.hz){if(s.fog>.45&&h.k==='deb'&&hyp(h.x-s.x,h.y-s.y)>150+50*G(s,'lamp'))continue;
  if(h.k==='bolt'&&!h.done){const e=h.t-f;if(e>-.1&&e<.35){const d=hyp(h.x-x,h.y-y);if(d<h.r+14)c+=32;else if(h.wet&&d<135&&!G(s,'glove')&&puddle(s,W,x,y)&&s.ice<.5)c+=20}}
  else if(h.k==='hail'&&!h.done){const e=h.t-f;if(e>-.08&&e<.25&&hyp(h.x-x,h.y-y)<h.r+10)c+=h.d}
  else if(h.k==='deb'){if(hyp(h.x+h.vx*f-x,h.y+h.vy*f-y)<h.r+17)c+=h.d}
  else if(h.k==='tor'){const d=hyp(h.x+Math.cos(h.a)*h.sp*f-x,h.y+Math.sin(h.a)*h.sp*f-y);c+=d<48?34:d<130?(130-d)*.09:0}
  else if(h.k==='fire'){if(hyp(h.x-x,h.y-y)<h.r+20&&h.arm<f+.1)c+=18}
  else if(h.k==='crack'){if(h.t-f<.1&&h.t-f>-.6){const ax=x-h.x,ay=y-h.y;if(Math.abs(-ax*Math.sin(h.a)+ay*Math.cos(h.a))<20&&Math.abs(ax*Math.cos(h.a)+ay*Math.sin(h.a))<h.L)c+=22}}
  else if(h.k==='lane'){if(h.t-f<.7){const a=Math.abs(-(x-h.x)*h.uy+(y-h.y)*h.ux);if(a<h.w+14&&!h.m)c+=18+(h.w-a)*.12}}
  else if(h.k==='wave'&&h.m==='tsunami');
  else if(h.k==='wave'&&!h.hit){const ax=x-h.x-h.ux*h.sp*f,ay=y-h.y-h.uy*h.sp*f,l=ax*h.ux+ay*h.uy,q=-ax*h.uy+ay*h.ux;if(Math.abs(l)<26&&!(h.gw&&(Math.abs(q-h.g)<h.gw-8||h.g2!=null&&Math.abs(q-h.g2)<h.gw-8)))c+=26}}
  if(s.eye){const e=s.eye,d=hyp(e.x+Math.cos(e.a)*62*f-x,e.y+Math.sin(e.a)*62*f-y);if(d>e.R-25)c+=7+(d-e.R+25)*.05}return c}
export const person=({late=.2,see=1,slip=.1,greed=1,roll=1}={},seed=1)=>{const r=rng(seed*99+1),q=[];let a=[0,0],left=0,hx=0;
  return(s,W)=>{if((left-=DT)<=0){left=.1+late*.5;let b=1e9,B=[0,0];const want=s.pk.filter(p=>hyp(p.x-s.x,p.y-s.y)<260),sp=150;
    for(let i=0;i<17;i++){const d=i?[Math.cos(i/16*TAU),Math.sin(i/16*TAU)]:[0,0];let c=i?0:.4;for(let f=.12;f<=see;f+=.12){const x=s.x+(d[0]*sp+s.wx*.7)*f,y=s.y+(d[1]*sp+s.wy*.7)*f;c+=risk(s,W,x,y,f)*(1.3-f*.5)*.5}
      const x=s.x+d[0]*110,y=s.y+d[1]*110;let g=0;for(const p of want){const e=hyp(p.x-x,p.y-y),o=hyp(p.x-s.x,p.y-s.y);g+=(o-e)/110*(p.k!=='o'?(1-s.hp/s.max)*6:.9)*60/(40+o)}c-=g*greed;
      if(s.temp<-.25){let f=0;for(const k of s.fires)f=Math.max(f,(hyp(k.x-s.x,k.y-s.y)-hyp(k.x-x,k.y-y))/110*(s.warm?0:4));c-=f;c-=leeAt(s,W,x,y)*1.5;if(s.warm&&!i)c-=1}
      if(s.temp>.4&&!s.shade)c-=shadeAt(s,W,x,y)*3+(W.near(s.x,s.y,260,p=>p.k==='tree')?0:0);if(s.temp>.4&&s.shade&&!i)c-=1.5;
      if(s.high&&!s.high.done){const H=s.high,e=hyp(H.x-x,H.y-y),o=hyp(H.x-s.x,H.y-s.y);c-=o<30?(i?-4:4):(o-e)/110*9}
      for(const h of s.hz)if(h.k==='lamp')c-=(hyp(h.x-s.x,h.y-s.y)-hyp(h.x-x,h.y-y))/110*2.5;
      if(i&&s.hz.some(h=>h.k==='puff'&&h.t<.12))c+=12;
      W.near(x,y,40,p=>{if(p.r>12&&hyp(p.x-x,p.y-y)<p.r+14)c+=2});
      if(c<b){b=c;B=d}}
    if(r()<slip){const t=r()*TAU;B=[Math.cos(t),Math.sin(t)]}B=[...B,(b>9||s.rime>.5)&&s.cd<=0&&r()<roll];q.push([s.t+late,B])}
   while(q.length&&q[0][0]<=s.t)a=q.shift()[1];const o=a;if(a[2])a=[a[0],a[1],false];return o}};
export const PEOPLE={novice:{late:.42,see:.5,slip:.3,roll:.15,greed:1.4},casual:{late:.3,see:.75,slip:.15,roll:.5},good:{late:.2,see:1,slip:.06},master:{late:.12,see:1.1,slip:.02}};
