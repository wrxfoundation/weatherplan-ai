// 「코가 없다」의 규칙. 눈사람에게 당근 코를 던져 꽂는다. 화면과 소리는 여기에 없다
// 자리는 미터. x 오른쪽, y 위, z 던지는 이에게서 멀어지는 쪽. 눈은 (0,1.42,0)에 있다
export const DT=1/120,TAU=Math.PI*2,EYE=[0,1.42,0],HAND=[.13,1.12,.5];
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot;
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// 눈사람의 몸(그림도 이 치수를 쓴다)
export const HEAD=.25,MID=.35,BOT=.5,Y={bot:.43,mid:1.03,head:1.5},NOSE=[0,-.02,-1];
const nl=hyp(...NOSE);for(let i=0;i<3;i++)NOSE[i]/=nl;

// ── 눈과 날씨. h 눈의 굳기(0 질척, 1 얼음), w 바람, see 보이는 정도
export const SKY={
 first:{n:'막 그친 눈',h:.45,t:-2,s:'잘 뭉치는 눈. 누르고 있다가 눈금이 알맞을 때 떼기'},
 warm:{n:'포근한 날',h:.1,t:3,s:'눈이 물렀음. 세게 던지면 뚫고 나감'},
 hard:{n:'꽁꽁 언 아침',h:.92,t:-15,s:'돌덩이처럼 굳었음. 있는 힘껏 던지기'},
 wind:{n:'옆바람',h:.5,t:-4,w:1,s:'눈발이 흐르는 쪽으로 당근도 밀림'},
 gust:{n:'돌풍',h:.5,t:-5,w:1.3,g:1,s:'바람이 세졌다 잦아짐. 잦아든 틈에 던지기'},
 sun:{n:'햇볕',h:.16,t:5,melt:1,s:'녹아내리는 중. 머리가 자꾸 내려앉음'},
 blow:{n:'눈보라',h:.6,t:-9,w:.7,see:.25,s:'눈발 사이로 잠깐씩 얼굴이 보임'},
 glaze:{n:'어는 비',h:1,t:-1,ice:1,s:'겉이 얼음으로 덮였음. 비껴 맞으면 미끄러짐'},
 fog:{n:'언 안개',h:.5,t:-3,see:.35,s:'검은 눈동자 둘이 길잡이'},
 night:{n:'별 뜬 밤',h:.8,t:-12,dark:1,s:'등불 곁만 밝음. 밤새 꽁꽁 굳었음'}};
// 눈사람이 하는 짓
export const ACT={still:'가만히 있음',sway:'휘청거림',turn:'도리도리',sled:'썰매를 탐',trio:'셋 가운데 하나만 코가 없음',hop:'깡충거림',spin:'빙글빙글 돎',peek:'숨었다 나왔다 함',far:'멀찍이 섬',giant:'아주 큼'};
const INTRO=[['first','still'],['first','sway'],['warm','still'],['hard','still'],['wind','still'],['first','turn'],['warm','hop'],['hard','sled'],['gust','sway'],['first','trio'],['sun','still'],['blow','sway'],['glaze','turn'],['first','peek'],['night','giant']];
const LATE=['first','warm','hard','wind','gust','sun','blow','glaze','fog','night'],MOVE=['sway','turn','sled','trio','hop','spin','peek','far'];

export function makeMan(seed,lv){const r=rng(seed*131+lv*977+5|0),pick=a=>a[r()*a.length|0],L=Math.min(1,lv/22);let[k,act]=INTRO[lv]||[pick(LATE),lv%15===14?'giant':pick(MOVE)];
  if(k==='fog'&&act==='trio')act='sway';const S=SKY[k],W={k,act,lv,seed,L,h:clamp(S.h+(r()-.5)*.08,0,1),t:S.t+(r()*3-1.5|0),see:S.see||1,ice:!!S.ice,dark:!!S.dark,melt:S.melt?1:0,D:act==='far'?6.2+r():act==='giant'?6.4:3.5+r()*.5+L*.7,sc:act==='giant'?1.9:1,ph:r()*TAU,sp:1+L*.5+(lv>14?r()*.25:0),dir:r()<.5?-1:1};
  W.w=S.w?(r()<.5?-1:1)*S.w*(1.5+L*1.2):(r()-.5)*.2;W.g=S.g||0;
  W.want=mix(.2,.86,W.h);W.tol=mix(.19,.125,L);          // 알맞은 세기와 봐주는 폭
  W.ok=mix(.1,.062,L)*(act==='giant'?1.2:1);W.bull=W.ok*.36; // 코로 쳐 주는 반지름, 한가운데
  W.who=act==='trio'?(r()*3|0):0;W.pat=lv<2?99:mix(20,11,L);return W}
export const wind=(W,t)=>W.w*(W.g?.25+1.15*ss(-.2,.7,Math.sin(t*1.15+W.ph)+.35*Math.sin(t*2.7)):1+.12*Math.sin(t*1.7));
export const seen=(W,t)=>W.see===1?1:W.k==='fog'?W.see:mix(W.see*.35,.95,ss(.1,.8,Math.sin(t*1.5+W.ph)*.5+.5));

// 몸가짐: 세 덩이의 자리와 머리의 돌림. i 는 셋이 섰을 때의 차례
export function pose(W,t,i=W.who){const s=W.sc,q=t*W.sp,P={x:0,z:W.D,lean:0,yaw:0,y:0,sq:0,drop:0};
  if(W.act==='sway'){P.lean=Math.sin(q*1.5+W.ph)*.2}
  if(W.act==='turn'){P.yaw=Math.sin(q*1.35+W.ph)*1.5*(.75+.25*Math.sin(q*.41));}
  if(W.act==='sled'){const u=((q*.17+W.ph)%2+2)%2,v=u<1?u:2-u;P.x=(ss(0,1,v)*2-1)*.8*W.dir;P.lean=-W.dir*(u<1?1:-1)*Math.sin(Math.PI*ss(0,1,v))*.12}
  if(W.act==='hop'){const u=(q*.95)%1;P.y=Math.max(0,Math.sin(u*Math.PI*1.35))*.26;P.sq=u>.74?Math.sin((u-.74)/.26*Math.PI)*.16:0;P.x=Math.sin(q*.5+W.ph)*.3}
  if(W.act==='spin'){P.yaw=(q*1.6*W.dir)%TAU;if(P.yaw>Math.PI)P.yaw-=TAU;if(P.yaw<-Math.PI)P.yaw+=TAU}
  if(W.act==='peek'){const u=Math.sin(q*1.2+W.ph);P.y=-1.02*(1-ss(-.25,.35,u));P.x=Math.sin(Math.floor((q*1.2+W.ph-Math.PI*1.5)/TAU)*2.4)*.42}
  if(W.act==='trio'){P.x=(i-1)*.72;P.z=W.D;P.lean=Math.sin(q*1.1+i*2)*.06}
  if(W.melt)P.drop=Math.min(.42,t*.022*W.sp);
  const c=Math.cos(P.lean),n=Math.sin(P.lean),up=(h,o=0)=>[P.x+n*h,P.y+c*h,P.z+o],k=1-P.sq;
  P.bot=up(Y.bot*s*k);P.mid=up((Y.mid-P.drop*.45)*s*k);P.head=up((Y.head-P.drop)*s*k);P.rb=BOT*s;P.rm=MID*s;P.rh=HEAD*s*(1-P.drop*.25);return P}
const toLocal=(P,d)=>{const c=Math.cos(P.yaw),s=Math.sin(P.yaw),x=d[0]*c-d[2]*s,z=d[0]*s+d[2]*c,a=Math.cos(P.lean),b=Math.sin(P.lean);return[x*a-d[1]*b,x*b+d[1]*a,z]};
export const toWorld=(P,l)=>{const a=Math.cos(P.lean),b=Math.sin(P.lean),x=l[0]*a+l[1]*b,y=-l[0]*b+l[1]*a,c=Math.cos(P.yaw),s=Math.sin(P.yaw);return[x*c+l[2]*s,y,-x*s+l[2]*c]};
export const noseAt=(W,t)=>{const P=pose(W,t),n=toWorld(P,NOSE);return P.head.map((v,i)=>v+n[i]*P.rh)};

// ── 던지기. aim 은 겨눈 곳(눈사람 거리의 판 위 x,y), p 는 세기 0~1. 떨어지는 만큼은 팔이 알아서 올려 던진다
export const speed=p=>mix(5.2,15,clamp(p,0,1)),GR=7;
export const gauge=(W,h)=>{const T=mix(1.5,1.05,W.L),u=h/T%2;return ss(0,1,u<1?u:2-u)*.97+.03*(u<1?u:2-u)}; // 누르고 있으면 오르내리는 눈금
export const shake=(W,t,h)=>{const a=(.006+.02*ss(-3,-15,W.t)+.008*W.L)*(1+ss(1.2,4,h)*2.2);return[a*(Math.sin(t*9.1)+.6*Math.sin(t*23.7+1)),a*(Math.sin(t*11.3+2)+.6*Math.sin(t*19.9))]}; // 추울수록 손이 떨린다
export function launch(W,aim,p){const v=speed(p),d=[aim[0]-HAND[0],aim[1]-HAND[1],W.D-HEAD*W.sc*.9-HAND[2]],T=hyp(...d)/v;return{p,T,x:[...HAND],v:[d[0]/T,d[1]/T+GR*T/2,d[2]/T],t:0,hit:null}}
const EYES=[[-.36,.24],[.36,.24]];
const spot=(l,W)=>l[2]>.15?'뒤통수':hyp(l[0]-EYES[0][0],l[1]-EYES[0][1])<.17?'오른쪽 눈':hyp(l[0]-EYES[1][0],l[1]-EYES[1][1])<.17?'왼쪽 눈':l[1]>.52?'이마':l[1]<-.68?'턱':l[1]<-.24&&Math.abs(l[0])<.46?'입':Math.abs(l[0])>.8?'귀':l[1]<-.1?'볼':Math.abs(l[0])<.34?'콧잔등':'볼';
// 한 걸음. 맞으면 s.hit 를 채운다
export function fly(W,s,t,dt=DT){if(s.hit)return s;s.t+=dt;const a=wind(W,t)*1.5;s.v[0]+=a*dt;s.v[1]-=GR*dt;const o=[...s.x];for(let i=0;i<3;i++)s.x[i]+=s.v[i]*dt;
  const n=W.act==='trio'?3:1;for(let i=0;i<n;i++){const me=W.act==='trio'?i:W.who,P=pose(W,t,me);
    for(const[part,c,r]of[['head',P.head,P.rh],['hat',[P.head[0]+Math.sin(P.lean)*P.rh*1.25,P.head[1]+P.rh*1.25,P.head[2]],P.rh*.62],['mid',P.mid,P.rm],['bot',P.bot,P.rb]]){const d=s.x.map((v,j)=>v-c[j]),l=hyp(...d);if(l>=r)continue;
      // 겉면까지 되돌린다
      let lo=0,hi=1;for(let q=0;q<12;q++){const m=(lo+hi)/2;if(hyp(...o.map((v,j)=>mix(v,s.x[j],m)-c[j]))<r)hi=m;else lo=m}const at=o.map((v,j)=>mix(v,s.x[j],hi)),u=at.map((v,j)=>(v-c[j])/r),L=toLocal(P,u),V=hyp(...s.v),face=-(u[0]*s.v[0]+u[1]*s.v[1]+u[2]*s.v[2])/V;
      if(part==='hat'&&d[1]<P.rh*-.1)continue;
      s.hit=judge(W,s,part,L,face,me,r);s.hit.at=at;s.hit.u=u;s.hit.P=P;return s}}
  if(W.act==='peek'&&s.x[2]>W.D-.62&&o[2]<=W.D-.62&&s.x[1]<.98){s.hit={part:'fence',where:'울타리',how:'fence',at:[...s.x],ok:false};return s}
  if(s.x[1]<.02){s.hit={part:'ground',where:s.x[2]<W.D?'눈밭':'눈사람 뒤',how:'ground',at:[...s.x],ok:false}}else if(s.x[2]>W.D+7)s.hit={part:'air',where:'저 멀리',how:'gone',at:[...s.x],ok:false};return s}
function judge(W,s,part,L,face,who,r){const need=W.want,lo=need-W.tol,hi=need+W.tol*(W.h>.85?9:1),p=s.p,h={part,L,p,who,face,ok:false,wrong:false};
  const e=part==='head'?r*Math.acos(clamp(L[0]*NOSE[0]+L[1]*NOSE[1]+L[2]*NOSE[2],-1,1)):9;h.e=e/W.sc;const near=e/W.sc<=W.ok;
  h.where=part==='head'?near?'코':spot(L,W):part==='hat'?'모자':part==='mid'?(L[1]>.72?'목도리':Math.abs(L[0])<.2?'단추':'가슴'):'배';
  const slip=W.ice?.62:.34;
  h.how=part==='hat'?'hat':face<slip?'slip':p<lo?'weak':p>hi?'through':'stick';
  if(W.act==='trio'&&who!==W.who&&near){h.wrong=true}
  h.ok=near&&h.how==='stick'&&!h.wrong;h.bull=h.ok&&h.e<=W.bull;h.close=clamp(1-h.e/W.ok,0,1);return h}
// 놓친 까닭
export const why=(h,W)=>h.wrong?'코가 이미 있는 눈사람':h.how==='weak'?h.where==='코'?'너무 약해서 떨어짐':`${h.where}에 맞고 떨어짐`:h.how==='through'?h.where==='코'?'너무 세서 뚫고 나감':`${h.where}${/[가-힣]$/.test(h.where)&&(h.where.charCodeAt(h.where.length-1)-44032)%28?'을':'를'} 뚫고 나감`:h.how==='slip'?'비껴 미끄러짐':h.how==='hat'?'모자가 날아감':h.how==='ground'||h.how==='gone'?'못 맞힘':h.how==='fence'?'울타리에 꽂힘':`${h.where}에 꽂힘`;

// ── 한 판: 당근 다섯. 꽂으면 그 당근은 돌려받고, 한가운데면 하나 더
export const CARROTS=5;
export const startRun=seed=>({seed,lv:0,left:CARROTS,score:0,chain:0,bulls:0,noses:0,log:[],anger:0});
export function settle(r,h,W){r.left--;r.log.push([W.lv,h.ok?h.bull?2:1:0,h.where,h.how]);if(!h.ok){r.chain=0;r.anger++;return 0}
  r.noses++;r.left++;if(h.bull){r.chain++;r.bulls++;r.left=Math.min(CARROTS,r.left+1)}else r.chain=0;const p=Math.round((100+100*h.close+(h.bull?100:0))*(1+Math.min(10,Math.max(0,r.chain-1))*.2)*(1+W.L));r.score+=p;r.lv++;return p}

// ── 자동 던지기(난이도 재기와 첫 화면). aim 겨눔 어긋남, tm 떼는 때의 어긋남, wd 바람을 아는 정도, rd 움직임을 내다보는 정도
export const PEOPLE={novice:{aim:.062,tm:.1,wd:.25,rd:.35},casual:{aim:.04,tm:.065,wd:.6,rd:.65},good:{aim:.024,tm:.04,wd:.85,rd:.88},master:{aim:.013,tm:.022,wd:.97,rd:.97}};
export function botPlan(P,W,t0,r){const gs=()=>(r()+r()+r()+r()-2)*.866;let best=null;for(let h=.25;h<7;h+=.02){const pw=gauge(W,h);if(Math.abs(pw-W.want)>.05)continue;const t=t0+h,T=(W.D-.7)/speed(pw),Q=pose(W,t+T),vis=seen(W,t),n=noseAt(W,t+T);let c=Math.abs(pw-W.want)*.5+h*.02+(vis<.5?.5:0)+Math.abs(Q.yaw)*1.2+(Q.y<-.15?2:0)+Math.abs(wind(W,t))*.05;if(!best||c<best.c)best={c,h,t,T,n}}
  if(!best)best={h:.5,t:t0+.5,T:.4,n:noseAt(W,t0+.9)};const h=Math.max(.05,best.h+gs()*P.tm*1.6),p=gauge(W,h),T=(W.D-.7)/speed(p),n0=noseAt(W,t0+h),n1=noseAt(W,t0+h+T),sh=shake(W,t0+h,h),dz=Math.max(1,W.D/4);
  return{h,p,aim:[mix(n0[0],n1[0],P.rd)-wind(W,t0+h)*.75*T*T*P.wd+gs()*P.aim*dz+sh[0],mix(n0[1],n1[1],P.rd)+gs()*P.aim*dz+sh[1]]}}
