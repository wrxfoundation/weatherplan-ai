// 「번개 토스트」의 규칙. 벨트에 실려 오는 먹을 것을 번개로 굽는다. 누르는 동안 번개가 내리고, 떼면 멈춘다. 화면과 소리는 여기에 없다
// p 는 익은 정도: 0 날것, 1 노릇노릇, 1.5 숯. 뗀 뒤에도 남은 열로 조금 더 익는다
export const DT=1/60,TAU=Math.PI*2,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// 먹을 것: 이름, 노릇해지기까지 걸리는 초, 남은 열
export const FOOD={bread:{n:'식빵',s:1.05,c:.07},marsh:{n:'마시멜로',s:.5,c:.1},croissant:{n:'크루아상',s:.85,c:.07},corn:{n:'옥수수',s:1.35,c:.09},egg:{n:'달걀',s:.95,c:.1},potato:{n:'고구마',s:1.8,c:.12},pizza:{n:'피자',s:1.25,c:.07},fish:{n:'생선',s:1.5,c:.08}};
// 굽지 말고 보내야 하는 것
export const NOPE={cone:{n:'아이스크림',o:'녹아 버림'},balloon:{n:'풍선',o:'터짐'},rocket:{n:'폭죽',o:'날아가 버림'},ice:{n:'얼음 조각',o:'녹아 버림'}};
// 주문: 굽는 정도. 옆에 놓인 본보기 빛깔로 알려 준다
export const WANT={mid:{n:'노릇하게',t:1},light:{n:'살짝',t:.72},dark:{n:'바싹',t:1.27}};
export const SKY={clear:{n:'마른번개',h:''},rain:{n:'소나기',h:'젖은 것은 마른 뒤에야 익음'},strong:{n:'센 번개',h:'훨씬 빨리 익음'},flick:{n:'깜빡이는 번개',h:'세졌다 약해졌다 함'},cold:{n:'한파',h:'꽁꽁 언 것이 섞여 옴'}};
export const LIFE=3,W_PERF=.075,W_GOOD=.17;
export function start(seed){const s={seed,r:rng(seed*4241+19|0),t:0,life:LIFE,score:0,combo:0,best:0,n:0,done:0,sky:'clear',skyN:0,cur:null,q:[],got:{},perf:0,on:false,was:false,beat:0,ev:[],dead:0,line:0,fever:0};for(let i=0;i<4;i++)push(s);begin(s);return s}
const pool=n=>n<3?['bread']:n<6?['bread','bread','croissant']:n<10?['bread','croissant','marsh']:n<15?['bread','croissant','marsh','corn','egg']:n<22?['bread','croissant','marsh','corn','egg','potato']:Object.keys(FOOD);
function push(s){const r=s.r,n=s.line++,nope=n>7&&r()<Math.min(.27,.12+n*.003)&&!(s.q.at(-1)?.nope);if(nope){const K=Object.keys(NOPE),k=K[r()*(n<14?2:4)|0];s.q.push({k,nope:1,id:n,p:0,wet:0,t:1});return}
  const P=pool(n);let k=P[r()*P.length|0];if(n===3)k='croissant';if(n===6)k='marsh';if(n===10)k='corn';const w=n<9?'mid':r()<Math.min(.55,.25+n*.006)?(r()<.5?'light':'dark'):'mid';s.q.push({k,w,t:WANT[w].t,id:n,p:0,wet:0})}
// 한 칸 나아간다: 다음 것이 번개 밑에 온다
function begin(s){const c=s.cur=s.q.shift();push(s);c.age=0;c.heat=0;c.st='in';const n=c.id;
  if(n>=9&&n%7===2){const K=s.sky==='clear'||n>40?['rain','strong','flick','cold'].filter(k=>k!==s.sky):['clear'];s.sky=K[s.r()*K.length|0];s.ev.push(['sky',s.sky])}
  if(!c.nope){if(s.sky==='rain')c.wet=c.wet0=.26;if(s.sky==='cold'&&s.r()<.6){c.wet=c.wet0=.42;c.ice=1}}
  const need=c.nope?1.15:(FOOD[c.k].s*c.t/pace(s)+(c.wet||0)*1.1);c.max=need+Math.max(.62,2.6-n*.045)*(c.nope?.55:1);c.slide=Math.max(.3,.62-n*.006);s.was=true;s.ev.push(['next',c])}
export const pace=s=>(s.sky==='strong'?1.75:1)*(1+Math.min(2.6,s.line*.014));
export const power=s=>s.sky==='flick'?.95+.62*Math.sin(s.t*7.3)*Math.sin(s.t*2.9+1):1;
export function step(s,down,dt=DT){s.t+=dt;if(s.dead)return s;const c=s.cur;c.age+=dt;s.on=false;
  if(c.st==='in'){if(c.age>=c.slide){c.st='on';c.age=0}s.was=down&&s.was;if(!down)s.was=false;return s}
  if(c.st==='on'){const can=down&&!s.was;if(!down)s.was=false;
    if(can){if(!c.hit){c.hit=1;s.ev.push(['zap',c])}s.on=true;const w=power(s)*pace(s);if(c.nope){c.p+=dt*2.4*w;if(c.p>.22){c.bad=1;return finish(s)}}else if(c.wet>0){c.wet-=dt*w;if(c.wet<=0)s.ev.push(['dry',c])}else{c.p+=dt*w/FOOD[c.k].s;c.heat=w;if(c.p>c.t+.62){return finish(s)}}}
    else if(c.hit&&!c.nope){c.st='rest';c.age=0;c.p0=c.p;return s}
    if(c.age>c.max){if(c.hit&&!c.nope&&s.on){c.st='rest';c.age=0;c.p0=c.p;s.was=true}else return finish(s)}return s}
  if(c.st==='rest'){const h=FOOD[c.k].c*(c.wet>0?0:1)*Math.min(1,pace(s));c.p=c.p0+h*(1-Math.exp(-c.age*9));if(c.age>.34)finish(s);return s}
  return s}
function finish(s){const c=s.cur;let g,pts=0;s.done++;if(c.nope){g=c.bad?-1:2;if(c.bad)s.life--,s.combo=0;else{pts=50;s.combo++}}
  else{const d=c.p-c.t,a=Math.abs(d),F=s.done<5?1.6:1-Math.min(.5,Math.max(0,s.done-25)*.006);g=a<W_PERF*F?3:a<W_GOOD*F?2:a<W_GOOD*F+.1?1:d<0?-2:-3;if(g>0){s.n++;s.combo++;s.got[c.k]=(s.got[c.k]||0)+1;pts=[0,60,120,250][g]*(c.w==='mid'?1:1.3)*(c.wet0?1.3:1)}else{s.combo=0;s.life--}if(g===3){s.perf++;s.run=(s.run||0)+1;if(s.run%6===0&&s.life<LIFE){s.life++;s.ev.push(['life'])}}else s.run=0}
  s.best=Math.max(s.best,s.combo);pts=Math.round(pts*(1+Math.min(20,Math.max(0,s.combo-1))*.1)/10)*10;s.score+=pts;s.ev.push(['out',c,g,pts]);if(s.life<=0){s.dead=1;s.ev.push(['dead',c]);return s}begin(s);return s}
export const PEOPLE={novice:{j:.17,slip:.3},casual:{j:.1,slip:.14},good:{j:.052,slip:.05},master:{j:.024,slip:.012}};
// 자동 조종: 얼마나 눌러야 하는지 알고, 떼는 손이 그만큼 어긋난다
export function pilot(P,seed=1){const r=rng(seed*53+11),g=()=>r()+r()+r()+r()-2;let id=-1,off=0,wait=0,mis=0;return s=>{const c=s.cur;if(c.id!==id){id=c.id;off=g()*P.j*1.4;wait=.12+r()*.15;mis=r()<P.slip}if(c.st!=='on'||c.age<wait)return false;if(c.nope)return !!mis&&c.age<wait+.3;const h=FOOD[c.k].c*Math.min(1,pace(s)),w=pace(s)/FOOD[c.k].s;return c.wet>0||c.p+h-off*w<c.t}}
