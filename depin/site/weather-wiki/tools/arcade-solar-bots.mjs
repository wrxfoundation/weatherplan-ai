// 「볕 들 날」의 난이도 재기: node tools/arcade-solar-bots.mjs [판 수]. 솜씨가 다른 넷에게 한 해를 맡겨 본다
import*as C from'../src/arcade/solar/core.js';
const P={first:{act:1.1,clean:.25,st:.25,sell:0,mix:.25,res:.5,fix:.5},casual:{act:.6,clean:.6,st:.6,sell:.35,mix:.6,res:.8,fix:.9},good:{act:.35,clean:.9,st:.9,sell:.75,mix:.9,res:1,fix:1},tower:{act:.35,clean:.9,st:.9,sell:.75,mix:.9,res:1,fix:1,tw:1},nost:{act:.35,clean:.9,st:0,sell:.75,mix:.9,res:1,fix:1},nocl:{act:.35,clean:0,st:.9,sell:.75,mix:.9,res:1,fix:1},nosell:{act:.35,clean:.9,st:.9,sell:0,buy:.75,mix:.9,res:1,fix:1},master:{act:.2,clean:1,st:1,sell:1,mix:1,res:1.05,fix:1,tw:1}};
export function play(p,seed,log){const s=C.start(seed);let n=0,q=seed*31+7,next=0;const r=()=>(q=(q*16807)%2147483647)/2147483647;
  while(!s.dead&&!s.won&&n++<4e5){if(s.pick){const o=p.mix<.5?r()*3|0:[...s.pick.keys()].sort((a,b)=>RK.indexOf(s.pick[a])-RK.indexOf(s.pick[b]))[0];C.choose(s,o)}
    C.step(s);for(const e of s.ev)log?.(e,s);s.ev.length=0;if(s.t<next)continue;next=s.t+p.act*(.6+r()*.8);act(s,p,r)}return s}
const RK=['trade','cell','led','robot','deal','glass','mist','noon','feast','bif','sheep','edge','salt','fore'];
function act(s,p,r){const k=s.wx[s.d].k,ev=s.evt?.k;
  const want=ev==='hail'?1:ev==='typhoon'?2:k==='snow'?1:0;if(s.st!==want&&r()<p.st)C.stance(s,want);
  // 닦고 고치기: 한 번에 몇 칸
  if(!s.evt)for(let t=0,m=0;t<64&&m<5;t++){const g=s.g[t];if(g&&(g.br&&r()<p.fix||(g.du>.25||g.sn>.3)&&r()<p.clean)){if(C.wipe(s,t%8,t/8|0))m++}}
  // 팔기: 저녁 값이 좋을 때, 밤을 넘길 만큼은 남긴다
  const H=s.h;let left=0;for(let h=H;h<31;h+=.5)left+=.5*C.need(s,Math.min(h,28.9))*s.home;const keep=left*(1.15-p.sell*.1);s.sell=p.sell>r()&&H>18&&H<21.5&&C.price(s)>1.2&&s.bat+s.salt>keep;s.buy=!s.sell&&s.bat+s.salt<keep*.9&&(p.buy??p.sell)>=r()&&H<16&&s.gen<s.use*1.5&&C.price(s)<1.1&&s.cash>30;
  // 짓기: 필요한 볕과 축전지를 어림한다
  let day=0,night=0;for(let h=5;h<29;h+=.5){const e=.5*C.need(s,h)*s.home;day+=e;if(C.sun(s.d,h).u<.15)night+=e}
  const pn=s.g.reduce((a,g)=>a+(g?({p:1,w:1,s:1.5,m:.9}[g.k]||0)*C.LV[g.l]:0),0),make=pn*42,cap=C.batCap(s)+C.saltCap(s)*.8;const needB=night*1.1*p.res*1.15,needP=day*1.25*p.res+(p.sell>.6?150:0);
  let want2=cap<needB&&make>day*.8?'b':make<needP?'p':cap<needB?'b':p.sell>.6&&s.cash>300?(r()<.5?'b':'p'):null;if(!want2)return;if(p.tw&&C.cnt(s,'t')===0&&s.d>5&&s.cash>1000)want2='t';if(p.tw&&C.cnt(s,'t')&&want2==='p'&&r()<.5)want2='m';if(p.mix>.8&&want2==='p'&&s.cash>600&&r()<.4)want2='s';
  const mp=C.sunmap(s,want2);let best=-1,bv=-9;for(let i=0;i<64;i++){const x=i%8,z=i/8|0;if(C.can(s,want2,x,z))continue;let v=(want2==='b'||want2==='t'?-mp[i]+z*.05:mp[i])+(want2==='s'?z*.06:0);if(want2==='m'){const t=s.g.findIndex(g=>g?.k==='t');if(Math.hypot(x-t%8,z-(t/8|0))>C.REACH)v-=5}v=v*p.mix+(1-p.mix)*r();if(v>bv){bv=v;best=i}}
  if(best>=0&&bv>-3){C.build(s,want2,best%8,best/8|0);return}
  let fr=0;for(let i=0;i<64;i++)if(C.owns(s,i%8,i/8|0)&&!s.g[i]&&!s.ft[i])fr++;if(fr<2){const t=s.ft.findIndex((f,i)=>f===1&&C.owns(s,i%8,i/8|0));if(t>=0&&r()<.5)C.cut(s,t%8,t/8|0);else{const ok=p.mix>.5&&s.g.findIndex(g=>g&&!g.br&&g.k===want2&&g.l<2&&s.cash>C.upCost(s,g)+80);const L=[1,2,4,3].filter(a=>!s.land[a]);if(L.length&&s.cash>C.landCost(s)+100)C.buyLand(s,L[0]);else if(ok!==false&&ok>=0&&!L.length)C.up(s,ok%8,ok/8|0)}}}
if(process.env.ONE){const k=process.env.ONE,n=40;const V=[],D=[],H=[],B=[],T=[];let w=0;for(let i=1;i<=n;i++){const s=play(P[k],i*17);V.push(C.value(s));D.push(s.d+1);H.push(s.home);B.push(s.tot.br);T.push(s.t);w+=s.won}const m=a=>a.sort((x,y)=>x-y)[a.length>>1];V.sort((a,b)=>a-b);console.log(k.padEnd(7),'넘김',(w/n*100).toFixed(0)+'%','날',m(D),'값',V[n>>3],V[n>>1],V[n-1-(n>>3)],'집',m(H),'깨짐',m(B),'초',m(T).toFixed(0))}else if(process.argv[1]?.endsWith('bots.mjs')){const n=+process.argv[2]||40;for(const k in P){const V=[],D=[],H=[],T=[],B=[];let w=0;for(let i=1;i<=n;i++){const s=play(P[k],i*17);V.push(C.value(s));D.push(s.d+1);H.push(s.home);T.push(s.t);B.push(s.tot.br);w+=s.won}const m=a=>a.sort((x,y)=>x-y)[a.length>>1];console.log(k.padEnd(7),'한 해를 넘김',(w/n*100).toFixed(0)+'%','날',m(D),'값',V.sort((a,b)=>a-b)[n>>3],m(V),V[n-1-(n>>3)],'집',m(H),'깨짐',m(B),'초',m(T).toFixed(0))}
 if(process.argv[3]){const s=play(P[process.argv[3]],17,(e,s)=>{if(['dawn','hit','calm','dead','won','card','land'].includes(e[0])||e[0]==='build'&&e[1]==='t')console.log('날',s.d,s.h.toFixed(1),JSON.stringify(e).slice(0,170),'돈',s.cash|0,'집',s.home,'믿음',s.trust|0,'패널',C.cnt(s,'p')+C.cnt(s,'s')+C.cnt(s,'w'),'축',C.cnt(s,'b'),'탑',C.cnt(s,'t'),C.cnt(s,'m'))})}}
export{P}
