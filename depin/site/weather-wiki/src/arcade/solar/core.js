// 「볕 들 날」의 규칙. 화면 없이도 돈다(tools/arcade-solar-bots.mjs).
// 땅은 8×8 칸. x 는 동쪽(오른쪽), z 는 북쪽(화면 안쪽). 해는 북위 37도의 길을 그대로 돌고, 그늘은 칸마다 해 쪽으로 더듬어 잰다
export const TAU=Math.PI*2,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot;
export const N=8,DAYS=24,DT=1/30,PK=10,ix=(x,z)=>z*N+x,SE=['봄','여름','가을','겨울'];
const rnd=s=>{let t=s.r=s.r+0x6D2B79F5|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// 짓는 것: n 이름, c 값, h 그늘을 지우는 키, d 한 줄 설명
export const KIT={p:{n:'패널',c:110,h:.5,d:'남쪽을 봄. 한낮에 가장 많이'},w:{n:'서향 패널',c:110,h:.5,d:'서쪽을 봄. 저녁까지'},s:{n:'해바라기',c:230,h:1.25,d:'해를 따라 돔. 키가 커서 뒤에 그늘'},b:{n:'축전지',c:120,h:.8,d:'남는 전기를 밤까지 모음'},m:{n:'거울',c:95,h:.6,d:'탑으로 볕을 모음. 구름이 끼면 쉼'},t:{n:'태양열 탑',c:900,h:5,d:'소금을 달궈 밤새 전기를 냄'}};
export const BK=['p','w','s','b','t','m'],BAT=60,SALT=420,REACH=3.3;
export const STANCE=[['보통','33도'],['세우기','75도'],['눕히기','0도']];
// 날씨: d 곧은 볕, f 흩어진 볕, n 지나가는 구름 수
export const WX={clear:{n:'맑음',d:1,f:1,c:0},part:{n:'구름 조금',d:1,f:1.15,c:4},over:{n:'흐림',d:.12,f:2.6,c:0},rain:{n:'비',d:.03,f:1.9,c:0,t:'비가 먼지를 씻어 줌'},jang:{n:'장마',d:.02,f:1.6,c:0,t:'며칠씩 어두움. 한낮의 싼 전기를 사 두기'},shower:{n:'소나기',d:1,f:1.1,c:3,t:'오후에 한바탕'},hail:{n:'우박',d:.8,f:1.1,c:2,t:'「세우기」로 비껴 맞기'},typhoon:{n:'태풍',d:.03,f:1.2,c:0,t:'「눕히기」로 바람을 흘려 보내기'},heat:{n:'폭염',d:.97,f:1.1,c:0,t:'패널이 뜨거우면 덜 만듦. 저녁 전기가 비싸짐'},dust:{n:'황사',d:.62,f:1.5,c:0,t:'뿌옇게 덮이면 손으로 쓸어 닦기'},snow:{n:'눈',d:.06,f:1.9,c:0,t:'세우면 미끄러지고, 쌓이면 쓸어 내리기'},cold:{n:'한파',d:1,f:1,c:0,t:'찬 패널이 더 잘 만듦. 집은 더 씀'},fog:{n:'아침 안개',d:1,f:1,c:0,t:'열 시쯤 걷힘'},eclipse:{n:'부분일식',d:1,f:1,c:0,t:'한낮에 해가 잠깐 이지러짐'}};
export const CARD={glass:['두꺼운 유리','우박과 바람에 깨지는 패널이 절반으로'],mist:['물안개','패널을 식혀 더위에도 그대로 만듦'],sheep:['양 떼','패널 밑 풀을 뜯음. 패널마다 하루 5만 원'],robot:['청소 로봇','새벽마다 먼지와 눈을 모두 치움'],bif:['양면 패널','뒤로도 빛을 받음. 눈밭과 물 위에서 크게'],edge:['구름 틈 사냥','구름 가장자리에서 빛이 두 배로 더 모임'],fore:['예보관','사흘 앞까지 딱 맞는 예보'],noon:['한낮 빨래 모임','저녁에 쓸 전기를 한낮으로 옮김'],led:['밤 불빛 바꾸기','밤에 쓰는 전기가 4분의 1 줄어듦'],cell:['촘촘한 축전지','축전지마다 절반 더 담음'],deal:['공동 구매','짓고 고치는 값이 15% 싸짐'],trade:['단골 도시','내다 파는 값이 40% 오름'],feast:['마을 잔치','믿음이 가득 차고 집 여섯 채가 이사 옴'],salt:['뜨거운 소금','탑이 두 배로 담고 거울이 20% 더 모음']};
export const PLOT=[{x:2,z:2,w:4,h:4},{x:2,z:0,w:4,h:2},{x:2,z:6,w:4,h:2},{x:0,z:0,w:2,h:8},{x:6,z:0,w:2,h:8}];
export const plotOf=(x,z)=>PLOT.findIndex(p=>x>=p.x&&x<p.x+p.w&&z>=p.z&&z<p.z+p.h);
export const landCost=s=>Math.round(180*1.7**(s.land.filter(Boolean).length-1)/10)*10;
// 땅 바깥: 서쪽 언덕이 저녁 해를 가린다
export const hill=(x,z)=>x>-1.2?0:2.5*ss(-1.2,-3.4,x)*(.75+.25*Math.sin(z*1.1+1));
export const season=d=>Math.min(3,Math.floor((d%DAYS)/6));
const yearDay=d=>80+((d%DAYS)+.5)*365/DAYS;
// 해 자리: e 동, u 위, n 북
export function sun(d,h){const q=.4093*Math.sin(TAU*(yearDay(d)-80)/365),L=.6458,a=(h-12.5)*Math.PI/12;return{e:-Math.cos(q)*Math.sin(a),u:Math.sin(L)*Math.sin(q)+Math.cos(L)*Math.cos(q)*Math.cos(a),n:Math.cos(L)*Math.sin(q)-Math.sin(L)*Math.cos(q)*Math.cos(a)}}
const WINK={p:1,w:1,s:1,m:1};
function weather(s){const r=()=>rnd(s),W=[],pick=(...L)=>{let t=r()*L.reduce((a,x)=>a+x[1],0);for(const[k,w]of L)if((t-=w)<0)return k;return L[0][0]};
  for(let d=0;d<DAYS;d++){const q=season(d);W[d]=q===0?pick(['clear',3],['part',4],['over',1.4],['rain',1.6],['fog',1]):q===1?pick(['clear',2],['part',3],['heat',3],['shower',3]):q===2?pick(['clear',5],['part',4],['fog',1.6],['rain',1]):pick(['clear',3.4],['cold',3],['part',2],['over',1.4],['snow',1.6])}
  W[0]='clear';W[1]='part';W[3+(r()*3|0)]='dust';if(r()<.6)W[2]='rain';const j=6+(r()*2|0);W[j]=W[j+1]=W[j+2]='jang';W[9]=W[9]==='jang'?'jang':'heat';W[10]='heat';W[11]='typhoon';const H=13+(r()*3|0);W[H]='hail';W[16+(r()*2|0)]='eclipse';if(r()<.5)W[12]='typhoon';const n=19+(r()*2|0);W[n]='snow';W[n+1]='snow';W[22]=r()<.5?'dust':'snow';if(r()<.6&&W[5]!=='dust')W[5]='hail';W[23]='cold';
  s.wx=W.map((k,d)=>{const at=k==='hail'?(r()<.35?26.4:13.5+r()*3.5):k==='typhoon'?13+r()*4:k==='shower'?13.5+r()*2:k==='eclipse'?11.5+r()*2:12;
    // 예보는 큰 날씨를 미리 알리지만 가끔 빗나간다
    return{k,f:k,at}});for(let d=3;d<DAYS;d++)if(!['jang'].includes(W[d])&&r()<.14){const big=['hail','typhoon','snow','dust'];s.wx[d].f=big.includes(W[d])?W[d]:season(d)===3?'snow':season(d)===1?'typhoon':season(d)===0?'dust':'hail'}}
export function start(seed=1){const s={v:1,seed,r:seed*7919+13|0,d:0,h:6.2,t:0,cash:190,home:14,trust:80,bat:25,salt:0,g:Array(64).fill(null),ft:Array(64).fill(0),land:[1,0,0,0,0],st:0,tilt:0,cl:[],card:[],pick:null,ev:[],dead:0,won:0,sell:false,buy:false,evt:null,spike:null,ver:0,gen:0,use:0,lit:1,out:0,glut:0,gi:0,day:{in:0,mk:0,buy:0,made:0,lost:0,dark:0},tot:{made:0,sold:0,peak:0,br:0,clean:0,night:0},seen:{},sh:null,shk:-1};
  for(const[x,z]of[[6,2],[7,2],[6,3],[7,3],[6,4],[7,4]])s.ft[ix(x,z)]=2;weather(s);let k=0;while(k<8){const x=rnd(s)*8|0,z=rnd(s)*8|0,i=ix(x,z);if(s.ft[i]||x>2&&x<5&&z>2&&z<5)continue;s.ft[i]=1;k++}
  for(const[x,z]of[[3,3],[4,3],[3,4]])s.g[ix(x,z)]=mk('p',110);s.g[ix(4,4)]=mk('b',120);s.ver++;newDay(s,1);return s}
export const LV=[1,1.35,1.75],LVN=['','좋은','으뜸'];const mk=(k,c)=>({k,c,l:0,du:0,sn:0,br:0,o:0,lt:0});
export const has=(s,k)=>s.card.includes(k),cnt=(s,k)=>{let n=0;for(const q of s.g)if(q&&q.k===k)n++;return n};
export const cost=(s,k)=>Math.round(KIT[k].c*(1+(k==='t'?.5:.022)*cnt(s,k))*(has(s,'deal')?.85:1)/5)*5;
export const fixCost=(s,q)=>Math.round(Math.max(30,q.c*.6)*(has(s,'deal')?.85:1)/5)*5;
const sum=(s,k)=>{let n=0;for(const q of s.g)if(q&&q.k===k)n+=LV[q.l];return n};
export const batCap=s=>sum(s,'b')*BAT*(has(s,'cell')?1.5:1),saltCap=s=>sum(s,'t')*SALT*(has(s,'salt')?2:1);
export const owns=(s,x,z)=>x>=0&&z>=0&&x<N&&z<N&&!!s.land[plotOf(x,z)];
export function can(s,k,x,z){if(!owns(s,x,z))return'땅을 먼저 사기';const i=ix(x,z);if(s.g[i])return'자리가 참';if(s.ft[i]===1)return'나무가 있음';if(s.ft[i]===2&&!['p','w'].includes(k))return'물 위에는 패널만';if(s.cash<cost(s,k))return'돈이 모자람';return''}
export function build(s,k,x,z){if(can(s,k,x,z))return false;const c=cost(s,k);s.cash-=c;s.g[ix(x,z)]=mk(k,c);s.ver++;s.ev.push(['build',k,x,z,c]);return true}
export function raze(s,x,z){const i=ix(x,z),q=s.g[i];if(!q)return 0;const v=Math.round(q.c*(q.br?.2:.6)/5)*5;s.cash+=v;s.g[i]=null;s.ver++;s.bat=Math.min(s.bat,batCap(s));s.salt=Math.min(s.salt,saltCap(s));s.ev.push(['raze',q.k,x,z,v]);return v}
export const upCost=(s,q)=>q.l>1?0:Math.round(KIT[q.k].c*[1.1,1.9][q.l]*(has(s,'deal')?.85:1)/5)*5;
export function up(s,x,z){const q=s.g[ix(x,z)];if(!q||q.br||q.l>1)return false;const c=upCost(s,q);if(s.cash<c)return false;s.cash-=c;q.c+=c;q.l++;s.ver++;s.ev.push(['up',q.k,x,z,c]);return true}
export const treeCost=s=>40;
export function cut(s,x,z){const i=ix(x,z);if(!owns(s,x,z)||s.ft[i]!==1||s.cash<treeCost(s))return false;s.cash-=treeCost(s);s.ft[i]=0;s.ver++;s.ev.push(['cut',x,z]);return true}
export function buyLand(s,p){const c=landCost(s);if(s.land[p]||s.cash<c)return false;s.cash-=c;s.land[p]=1;s.ver++;s.ev.push(['land',p,c]);return true}
// 쓸기: 먼지와 눈을 치우고, 깨진 것은 돈을 내고 고친다
export function wipe(s,x,z){const q=s.g[ix(x,z)];if(!q||!WINK[q.k])return 0;if(q.br){const c=fixCost(s,q);if(s.cash<c)return 0;s.cash-=c;q.br=0;q.du=0;s.ev.push(['fix',x,z,c]);return 3}if(q.sn>.12){q.sn=0;s.tot.clean++;s.ev.push(['wipe',x,z,1]);return 2}if(q.du>.12){q.du=0;s.tot.clean++;s.ev.push(['wipe',x,z,0]);return 1}return 0}
export const stance=(s,k)=>{if(s.st===k)return;s.st=k;s.ev.push(['stance',k])};
export function choose(s,i){const c=s.pick?.[i];if(!c)return;s.card.push(c);s.pick=null;if(c==='feast'){s.trust=100;s.home+=6}s.ver++;s.ev.push(['card',c])}
// 패널이 보는 쪽. tilt 는 0 보통, 1 세우기, -1 눕히기 사이를 움직인다
const ANG=t=>t>=0?mix(.576,1.309,t):mix(.576,0,-t);
export function face(k,tl,u){if(k==='s'){if(tl<-.02){const a=-tl;return nrm(u.e*(1-a),mix(Math.max(.05,u.u),1,a),u.n*(1-a))}if(tl>.02){const a=tl,t=1.309;return nrm(mix(u.e,0,a),mix(Math.max(.05,u.u),Math.cos(t),a),mix(u.n,-Math.sin(t),a))}return u.u>0?{e:u.e,u:Math.max(.05,u.u),n:u.n}:{e:0,u:.84,n:-.54}}const a=ANG(tl),S=Math.sin(a),C=Math.cos(a);return k==='w'?{e:-S,u:C,n:0}:{e:0,u:C,n:-S}}
const nrm=(e,u,n)=>{const l=hyp(e,u,n)||1;return{e:e/l,u:u/l,n:n/l}};
// 그늘: 해 쪽으로 한 걸음씩 나아가며 키 큰 것에 막히는지 본다. 0 볕, 1 그늘
function tall(s,x,z,self){const X=Math.floor(x),Z=Math.floor(z);if(X<0||Z<0||X>=N||Z>=N)return hill(x-.5,z-.5);const i=ix(X,Z);if(i===self)return 0;if(s.ft[i]===1)return hyp(x-X-.5,z-Z-.5)<.42?1.75:0;const q=s.g[i];if(!q)return 0;if(q.k==='t')return hyp(x-X-.5,z-Z-.5)<.2?5:0;return KIT[q.k].h}
export function shade(s,x,z,u,h0=.38){if(u.u<=.01)return 1;const l=hyp(u.e,u.n)||1e-6,dx=u.e/l,dz=u.n/l,up=u.u/l,i=ix(x,z);let n=0;for(const o of[-.28,0,.28]){const px=x+.5-dz*o,pz=z+.5+dx*o;for(let t=.5;t<9;t+=.3){const y=h0+up*t;if(y>5.2)break;if(tall(s,px+dx*t,pz+dz*t,i)>y){n++;break}}}return n/3}
const direct=u=>u>.01?1.18*Math.exp(-.19/Math.pow(u,.75)):0,diff=u=>u>0?.13*Math.sqrt(u):0;
const cellT=(air,ir)=>air+27*ir,eff=(s,T)=>1-.004*((has(s,'mist')?Math.min(T,25):T)-25);
// 칸마다 하루 볕이 얼마나 드는지(짓는 동안 땅에 빛깔로 보여 준다)
export function sunmap(s,k='p'){const key=s.ver+'|'+s.d+'|'+k;if(s.mk_===key)return s.mp_;const m=new Float32Array(64),h0=k==='s'?.95:.38,nn=[];for(let h=5.5;h<20;h+=1){const u=sun(s.d,h);if(u.u<.03)continue;const f=k==='m'||k==='t'||k==='b'?{e:u.e,u:u.u,n:u.n}:face(k,0,u);nn.push([u,direct(u.u)*Math.max(0,f.e*u.e+f.u*u.u+f.n*u.n),diff(u.u)])}let tot=0;for(const a of nn)tot+=a[1]+a[2];for(let z=0;z<N;z++)for(let x=0;x<N;x++){let v=0;for(const[u,d,f]of nn)v+=(d>.02?d*(1-shade(s,x,z,u,h0)):0)+f;m[ix(x,z)]=v/tot}Object.defineProperty(s,'mk_',{value:key,writable:true,configurable:true,enumerable:false});Object.defineProperty(s,'mp_',{value:m,writable:true,configurable:true,enumerable:false});return m}
// 집 한 채가 쓰는 전기(kW). 저녁에 가장 많고, 더위와 추위에 늘어난다
export function need(s,h){const q=season(s.d),k=s.wx[s.d].k;let a=.2+.16*ss(5.5,7.5,h)*ss(10,8,h)+.1*ss(8,11,h)*ss(18,15,h)+.56*Math.exp(-(((h-19.8)/2.1)**2))+.12*ss(20,22,h);if(k==='heat')a+=.26*ss(11,15,h)*ss(24,20,h);else if(q===1)a+=.08*ss(11,15,h);if(k==='cold')a+=.15+.1*ss(16,19,h);else if(q===3)a+=.07;if(has(s,'noon')){a-=.16*Math.exp(-(((h-19.8)/2.1)**2));a+=.16*Math.exp(-(((h-12.5)/2.2)**2))}if(has(s,'led')&&(h>18||h<6))a*=.75;return a}
export const price=(s,h=s.h)=>price0(s,h)*(s.spike?3:1)*Math.exp(-(s.glut||0));
export function price0(s,h){const k=s.wx[s.d].k;let p=.5+1.15*Math.exp(-(((h-19.6)/1.9)**2))+.25*Math.exp(-(((h-7.5)/1.2)**2))-.28*Math.exp(-(((h-12.6)/2.6)**2));if(k==='heat')p*=1.6;if(k==='cold'||k==='jang')p*=1.35;if(has(s,'trade'))p*=1.4;return p}
// 한꺼번에 많이 팔면 값이 내려가고, 사면 올라간다. 몇 시간 지나면 제자리로
const DEPTH=s=>90+s.home*3.2,push=(s,a)=>{s.glut=clamp((s.glut||0)+a/DEPTH(s),-1.1,1.6)};
export const BUY=1.25;
export const air=(s,h=s.h)=>{const q=season(s.d),k=s.wx[s.d].k;return[14,28,16,0][q]+(k==='heat'?7:k==='cold'?-11:k==='typhoon'||k==='jang'?-3:0)+(k==='clear'||k==='heat'||k==='cold'||k==='part'?5:2)*Math.cos((h-14.5)*Math.PI/12)};
// 지금 하늘: 곧은 볕과 흩어진 볕에 곱할 값
export function sky(s,h=s.h){const w=s.wx[s.d],W=WX[w.k];let d=W.d,f=W.f,g=0;const near=(a,b,c,e)=>ss(a,b,h)*ss(e,c,h);if(w.k==='fog'){const a=ss(10.5,8.8,h);d*=1-.93*a;f*=1+.1*a;g=a}if(w.k==='shower'){const a=near(w.at-1,w.at-.3,w.at+1.6,w.at+2.4);d*=1-.96*a;g=a}if(w.k==='hail'){const a=near(w.at-2.4,w.at-1,w.at+1.4,w.at+2.6);d*=1-.95*a;g=a}if(w.k==='eclipse'){const a=near(w.at-1.3,w.at,w.at,w.at+1.3);d*=1-.82*a;f*=1-.7*a;g=a}if(w.k==='typhoon')g=near(w.at-6,w.at-1,w.at+2,w.at+5);return{d,f,g}}
export const value=s=>{let v=s.cash;for(const q of s.g)if(q)v+=q.c*(q.br?.3:.8);for(let p=1;p<5;p++)if(s.land[p])v+=120;return Math.round(v)};
// 예보: 앞의 n 일. p 는 맞을 확률로 보여 주는 값
export function forecast(s,n=3){const o=[];for(let a=1;a<=n&&s.d+a<DAYS;a++){const w=s.wx[s.d+a],sure=has(s,'fore'),ok=w.f===w.k;o.push({k:sure?w.k:a===1&&!ok?w.k:w.f,p:sure?100:a===1?90:ok?(a===2?80:70):(a===2?50:60),at:w.at})}return o}
function newDay(s,first){const w=s.wx[s.d];s.seen[w.k]=1;s.evt=null;s.cl=[];for(let i=0;i<WX[w.k].c;i++)s.cl.push(cloud(s,rnd(s)*16-4));s.sp_=!first&&s.d>3&&rnd(s)<.3?17+rnd(s)*4:0;
  if(!first){const y=s.day;if(y.dark<.015)s.trust=Math.min(100,s.trust+7);if(has(s,'sheep'))s.cash+=5*(cnt(s,'p')+cnt(s,'w')+cnt(s,'s'));if(has(s,'robot'))for(const q of s.g)if(q){q.du=0;q.sn=0}
    const g=s.trust>35?Math.max(1,Math.round(s.home*(.035+.075*s.trust/100))):0;s.home+=g;s.ev.push(['dawn',s.d,{...y},g])}
  s.day={in:0,mk:0,buy:0,made:0,lost:0,dark:0,need:0};if(!first&&s.d%3===0){const L=Object.keys(CARD).filter(c=>!s.card.includes(c)&&(c!=='salt'||cnt(s,'t')));const o=[];while(o.length<3&&L.length)o.push(L.splice(rnd(s)*L.length|0,1)[0]);s.pick=o;s.ev.push(['pick'])}s.ev.push(['day',s.d])}
const cloud=(s,x)=>({x,z:rnd(s)*9-.5,r:1.1+rnd(s)*1.3,v:.5+rnd(s)*.45,q:rnd(s)});
// 깨지는 비율: [보통, 세우기, 눕히기]
const RISK={hail:[.55,.03,.75],wind:[.5,.8,.03]};
export const lerpRisk=(k,t)=>t>=0?mix(RISK[k][0],RISK[k][1],t):mix(RISK[k][0],RISK[k][2],-t);
// 시간은 낮에 천천히, 밤에 빨리 흐른다. 큰일이 닥치면 더 천천히
export function pace(s){const u=sun(s.d,s.h).u;let r=u>-.02?.8:1.75;if(s.evt)r=s.evt.on?.34:.6;return r}
export function step(s,dt=DT){if(s.dead||s.won||s.pick)return;const w=s.wx[s.d],k=w.k,dh=pace(s)*dt;s.t+=dt;const h=s.h+=dh;s.tilt+=clamp(({0:0,1:1,2:-1})[s.st]-s.tilt,-dt*1.5,dt*1.5);
  const u=sun(s.d,h),K=sky(s),D=direct(u.u)*K.d,F=diff(u.u)*K.f,A=air(s);s.sun=u;
  // 큰일: 먼저 알리고, 닥치고, 지나간다
  if(k==='hail'||k==='typhoon'){const a=k==='hail'?w.at-3:w.at-4.5,L=k==='hail'?1.3:2.6;if(!s.evt&&h>=a&&h<w.at+L&&!w.done){s.evt={k,on:0,n:0};s.ev.push(['warn',k])}if(s.evt){if(!s.evt.on&&h>=w.at){s.evt.on=1;s.ev.push(['hit',k])}if(s.evt.on){const p=lerpRisk(k==='hail'?'hail':'wind',s.tilt)*(has(s,'glass')?.5:1)*dh/L;for(let i=0;i<64;i++){const q=s.g[i];if(!q||q.br||!WINK[q.k])continue;if(k==='typhoon'&&q.k==='s'?rnd(s)<p*1.3:rnd(s)<p){q.br=1;s.evt.n++;s.tot.br++;s.ev.push(['break',i%N,i/N|0,k])}}}if(h>=w.at+L){w.done=1;s.ev.push(['calm',k,s.evt.n]);if(!s.evt.n&&pan(s)>3)s.trust=Math.min(100,s.trust+8);s.evt=null}}}
  if(k==='eclipse'&&!w.done&&h>w.at-1.4){w.done=1;s.ev.push(['warn','eclipse'])}
  if(s.sp_&&!s.spike&&h>s.sp_){s.spike={end:h+1.5};s.sp_=0;s.ev.push(['spike'])}if(s.spike&&h>s.spike.end){s.spike=null;s.ev.push(['spikeend'])}
  // 구름 그림자는 서쪽에서 동쪽으로 흐른다
  for(const c of s.cl){c.x+=c.v*dh*1.6;if(c.x>13){Object.assign(c,cloud(s,-4-rnd(s)*3))}}
  if(s.shk!==s.ver*1000+(h*5|0)){s.shk=s.ver*1000+(h*5|0);s.sh=s.g.map((q,i)=>q&&WINK[q.k]&&u.u>.01?shade(s,i%N,i/N|0,u,q.k==='s'?.95:.38):0)}
  // 칸마다 만들기
  const wet=k==='rain'||k==='jang'||k==='typhoon'||k==='shower'&&K.g>.5,snowy=k==='snow',sea=season(s.d);let G=0,Q=0;const twr=[];for(let i=0;i<64;i++)if(s.g[i]?.k==='t')twr.push(i);
  for(let i=0;i<64;i++){const q=s.g[i];if(!q||!WINK[q.k])continue;const x=i%N,z=i/N|0;
    q.du=clamp(q.du+dh*(wet?-.16:k==='dust'&&h>7&&h<19?.08:sea===0?.013:.008),0,1);if(snowy&&h>5)q.sn=clamp(q.sn+dh*(s.tilt>.6?-1.2:s.tilt<-.5?.2:.13),0,1);else if(q.sn>0)q.sn=clamp(q.sn-dh*((s.tilt>.6?1.2:0)+(A>1?.3:.02)+.06*D),0,1);
    let c=1,e=0;for(const a of s.cl){const d=hyp(x+.5-a.x,(z+.5-a.z)*1.15)/a.r;if(d<1)c=Math.min(c,1-.86*ss(1,.8,d));else if(d<1.5)e=Math.max(e,ss(1.5,1.12,d))}if(c<.99)e=0;q.ed=e;const lit=D*(1-s.sh[i])*c,cov=(1-.7*q.du)*(1-q.sn);let o=0;
    if(!q.br){if(q.k==='m'){let t=-1,b=REACH;for(const j of twr){const d=hyp(x-j%N,z-(j/N|0));if(d<b){b=d;t=j}}q.to=t;if(t>=0){o=PK*.95*LV[q.l]*lit*cov*(has(s,'salt')?1.2:1)*(Math.abs(s.tilt)>.5?0:1);Q+=o}}
      else{const f=face(q.k,s.tilt,u),I=lit*Math.max(0,f.e*u.e+f.u*u.u+f.n*u.n)*(1+e*(has(s,'edge')?.44:.2))+F*(.5+.5*f.u);o=PK*LV[q.l]*I*cov*eff(s,cellT(A,I)-(s.ft[i]===2?9:0));if(has(s,'bif'))o*=1+(sea===3||s.ft[i]===2?.2:.06);o=Math.max(0,o);G+=o}}q.o=o;q.lt=lit}
  // 쓰기: 만든 전기 → 탑 → 축전지 차례로 마을에
  s.glut=(s.glut||0)*Math.exp(-dh*.3);const nd=need(s,h)*s.home,P=price(s),bc=batCap(s),sc=saltCap(s);s.salt=Math.min(sc,s.salt+Q*dh);let left=G-nd,lost=0;s.flow={b:0,t:0,m:0,w:0};
  if(left<0){const a=Math.min(-left*dh,s.salt,sum(s,'t')*60*dh);s.salt-=a;s.flow.t=a/dh;left+=a/dh;if(left<-1e-6){const b=Math.min(-left*dh,s.bat);s.bat-=b;s.flow.b=-b/dh;left+=b/dh}}
  else{const a=Math.min(left*dh*.95,bc-s.bat);s.bat+=a;s.flow.b=a/dh;const x=left-a/dh/.95;if(x>.01){const m=x*dh*P*.5;push(s,x*dh*.35);s.cash+=m;s.day.mk+=m;s.flow.w=x;s.day.lost+=x*dh}}
  const sh=Math.max(0,-left);s.out=nd>0?sh/nd:0;const inc=(nd-sh)*dh;s.cash+=inc;s.day.in+=inc;s.day.made+=(G+s.flow.t)*dh;s.tot.made+=(G+s.flow.t)*dh;s.day.need+=nd*dh;s.day.dark+=sh*dh/Math.max(1,s.home*9);s.gen=G;s.heat=Q;s.use=nd;s.tot.peak=Math.max(s.tot.peak,G);
  const was=s.lit;s.lit=1-s.out;if(was>.97&&s.lit<.9)s.ev.push(['dark']);else if(was<.9&&s.lit>.97)s.ev.push(['back']);if(s.out>.02)s.trust-=s.out*dh*Math.min(4.2,1.6+.26*s.d);
  // 내다 팔기: 누르는 동안 축전지와 탑에서 꺼낸다
  if(s.sell){const a=Math.min(s.bat,Math.max(60,bc*.5)*dt*.9);if(a>0){s.bat-=a;push(s,a);const m=a*P;s.cash+=m;s.day.mk+=m;s.tot.sold+=a;s.flow.m=a/dh}else{const b=Math.min(s.salt,90*dt);if(b>0){s.salt-=b;push(s,b);const m=b*P;s.cash+=m;s.day.mk+=m;s.tot.sold+=b;s.flow.m=b/dh}}}
  // 사 오기: 누르는 동안 바깥 전기로 축전지를 채운다
  if(s.buy&&!s.sell){const a=Math.min(bc-s.bat,Math.max(60,bc*.5)*dt*.9,s.cash/(P*BUY));if(a>1e-4){s.bat+=a;push(s,-a*1.3);const m=a*P*BUY;s.cash-=m;s.day.buy+=m;s.flow.m=-a/dh}}
  goal(s);
  if(s.trust<=0){s.trust=0;s.dead=1;s.ev.push(['dead']);return}
  // 하루는 새벽 다섯 시에 넘어간다(시각은 29시까지 셈)
  if(h>=29){s.h-=24;s.d++;if(s.d>=DAYS){s.d=DAYS-1;s.h=29;s.won=1;s.ev.push(['won']);return}newDay(s)}}
// 할 일: 차례로 하나씩. 이루면 돈을 받는다
const pan=s=>cnt(s,'p')+cnt(s,'w')+cnt(s,'s');
export const GOAL=[['패널 다섯 장 놓기',s=>pan(s),5,40],['축전지 두 개 놓기',s=>cnt(s,'b'),2,40],['먼지 앉은 패널 쓸어 닦기',s=>s.tot.clean,1,30],['저녁에 전기 내다 팔기',s=>s.tot.sold,15,40],['땅 넓히기',s=>s.land.filter(Boolean).length-1,1,80],['해바라기 세우기',s=>cnt(s,'s'),1,70],['집 서른 채 밝히기',s=>s.home,30,90],['패널 스무 장 놓기',s=>pan(s),20,160],['무엇이든 한 단계 올리기',s=>s.g.filter(q=>q&&q.l).length,1,120],['태양열 탑 세우기',s=>cnt(s,'t'),1,300],['거울 여섯 장 놓기',s=>cnt(s,'m'),6,250],['집 여든 채 밝히기',s=>s.home,80,350],['으뜸 셋 만들기',s=>s.g.filter(q=>q&&q.l>1).length,3,400],['집 백서른 채 밝히기',s=>s.home,130,600]];
const goal=s=>{const g=GOAL[s.gi];if(g&&g[1](s)>=g[2]){s.cash+=g[3];s.gi++;s.ev.push(['goal',g[0],g[3]])}};
export const RANK=[[0,'마당 발전소'],[3000,'동네 발전소'],[6000,'읍내 발전소'],[9000,'고을 발전소'],[12000,'나라가 아는 발전소'],[15000,'볕의 임자']],rank=v=>RANK.filter(r=>v>=r[0]).at(-1)[1];
// 날마다 담아 두기
export const pack=s=>JSON.stringify({...s,ev:[],sell:false,buy:false}),unpack=t=>{try{const s=JSON.parse(t);if(s.v!==1||s.g.length!==64)return null;s.ev=[];return s}catch{return null}};
