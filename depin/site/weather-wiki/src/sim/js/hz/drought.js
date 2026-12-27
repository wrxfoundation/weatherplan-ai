// 가뭄. 여섯 달을 줄여 보여 준다: 저수지와 강이 마르고, 바닥이 갈라지고, 지하수를 퍼 쓴 자리의 땅이 내려앉아 집과 길에 금이 간다
import{NX,NZ,cx,cz,ix,iz,riverX,isRiver,clamp,lerp,smooth,rng,fbm}from'../world.js';import{overlay,cracks,batch,closeUp}from'./heat.js';
// 저수지: 마을 뒤 골짜기를 둑으로 막은 자리. 가득 찼을 때의 물 높이와 바닥
const LK={x:-158,z:-276,rx:92,rz:34,full:12.4,deep:10},WEIR=-60,WELL={x:-176,z:-8,r:84};
const lakeR=(x,z)=>{const u=(x-LK.x)/LK.rx,v=(z-LK.z)/LK.rz;return Math.sqrt(Math.abs(u)**2.6+Math.abs(v)**2.6)+(fbm(x/34,z/34,2)-.5)*.22};
const LEN=68,MON=6;
// 저수율 → 물 높이. 그릇 모양이라 줄수록 빨리 낮아진다
const lvl=S=>LK.full-LK.deep*.94*(1-Math.max(0,S)**.72);
const bank=[.86,.83,.76],conc=[.7,.69,.66];
// 둑의 물 닿는 쪽에 선 취수탑과 물 높이 눈금
function tower(){const F=[],box=(x0,y0,z0,x1,y1,z1,c,m)=>{const p=(x,y,z)=>[x,y,z];F.push([[p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1)],c,m],[[p(x1,y0,z0),p(x0,y0,z0),p(x0,y1,z0),p(x1,y1,z0)],c,m],[[p(x1,y0,z1),p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1)],c,m],[[p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),p(x0,y1,z0)],c,m],[[p(x0,y1,z1),p(x1,y1,z1),p(x1,y1,z0),p(x0,y1,z0)],c,m])};
 box(-2.6,-13,-2.6,2.6,2.6,2.6,conc,11);box(-3.3,2.6,-3.3,3.3,3.1,3.3,conc,11);box(-2.2,3.1,-2.2,2.2,6,2.2,[.88,.86,.8],10);box(-2.8,6,-2.8,2.8,6.5,2.8,[.3,.42,.5],15);box(-.9,2.6,3.3,.9,2.95,22,conc,11);for(const s of[-1,1])box(s*.9-.06,2.95,3.3,s*.9+.06,3.9,22,[.75,.76,.76],20);for(let i=0;i<13;i++)box(-2.9,-10.5+i,-1.1,-2.6,-10.05+i,1.1,i%2?[.95,.95,.93]:[.75,.16,.12],20);return F}
// 물이 줄며 드러나는 둑의 앞면(돌로 덮은 비탈)과 마루
function levee(){const F=[],n=26,L=186;for(let i=0;i<n;i++){const a=(i/n-.5)*L,b=((i+1)/n-.5)*L,q=(x,y,z)=>[x,y,z];F.push([[q(a,-9,-17),q(b,-9,-17),q(b,1.7,-3.2),q(a,1.7,-3.2)].reverse(),[.62,.6,.56],4],[[q(a,1.7,3.2),q(b,1.7,3.2),q(b,1.7,-3.2),q(a,1.7,-3.2)],[.55,.54,.52],6],[[q(a,-7,12),q(b,-7,12),q(b,1.7,3.2),q(a,1.7,3.2)],[.33,.36,.22],0])}for(const s of[-1,1]){const x=s*L/2;F.push([[[x,-9,-17],[x,1.7,-3.2],[x,1.7,3.2],[x,-7,12]],[.5,.47,.4],4])}return F}
export default{id:'drought',g:'heat',name:'가뭄',go:'가뭄 시작하기',water:false,sub:'소리 없이 오는 재난입니다. 여섯 달 동안 저수지와 땅이 어떻게 바뀌는지 봅니다.',tools:['pond','clear'],
 opts:[{k:'rain',n:'여섯 달 동안 내린 비',type:'range',min:25,max:100,step:5,def:40,head:v=>v<=45?'심한 가뭄':v<=55?'보통 가뭄':v<=65?'약한 가뭄':'가뭄 아님',val:v=>['평년의 '+v,'%'],note:v=>v<=45?'여섯 달 동안 온 비가 평년의 45% 아래면 심한 가뭄, 이 상태가 20일 넘게 이어지면 극심한 가뭄으로 봅니다.':v<=65?'비가 평년의 65% 아래로 줄면 약한 가뭄, 55% 아래면 보통 가뭄으로 봅니다.':'비가 조금 적은 해입니다. 저수지가 버텨 줍니다.'},{k:'use',n:'모자란 물은',type:'seg',def:1,list:[[1,'지하수를 퍼 씀'],[0,'아껴 씀']]}],
 len:()=>LEN,gauge:{max:100,unit:'%',marks:[[0],[25],[50,'심각'],[70,'주의'],[100]]},
 shots:closeUp([[0,[-330,120,-120],[-160,4,-275],2.2],[13,[-215,34,-222],[-150,6,-282],5],[24,[-92,30,-92],[-54,-3,-190],5],[35,[-262,46,62],[-172,4,-14],5],[54,[-330,170,-20],[-140,0,-190],6]]),
 start(E){const{city,w,view,o}=E,R=rng(44),N=NX*NZ,d=E.d={S:1,t:0,sub:0,pump:0,use:0,evap:0,runoff:0,hit:0,out:0};view.sky('hot',3);
  d.pond=city.user.filter(u=>u.t==='pond').length;
  // 저수지 자리의 땅을 파고 물을 채운다. 칸의 바닥(w.b)은 물 셈에서 쓰던 것을 빌려 쓴다
  const L=d.lake=[],bed=d.bed=new Float32Array(N),df=d.df=new Float32Array(N);for(let k=0;k<N;k++){const x=cx(k%NX),z=cz(k/NX|0),h=city.bed[k];bed[k]=h;if(Math.abs(x-LK.x)>LK.rx*1.5||Math.abs(z-LK.z)>LK.rz*1.7||isRiver(x,z)&&x>-70)continue;const r=lakeR(x,z);if(r>1.32||z>-243)continue;const bowl=LK.full+.9-LK.deep*(1.09-clamp(r)**1.6*1.02),y=r<1?Math.min(h,bowl):lerp(Math.min(h,LK.full+1.2),h,smooth(1,1.32,r));bed[k]=r<1.02&&h<LK.full?Math.min(LK.full+1.2,bowl):y;if(z>-262&&Math.abs(x-LK.x)<90)bed[k]=Math.min(bed[k],LK.full-2.6);df[k]=bed[k]-h;if(bed[k]<LK.full){L.push(k);w.land[k]=0;w.block[k]=0;w.b[k]=bed[k]}else if(Math.abs(df[k])>.2)w.b[k]=bed[k]}
  for(const f of city.forest.items){if(Math.abs(f.x-LK.x)>150||Math.abs(f.z-LK.z)>70)continue;const k=iz(f.z)*NX+ix(f.x);if(lakeR(f.x,f.z)<1.12||f.z>-262&&f.z<-228&&Math.abs(f.x-LK.x)<96){f.cutH??=f.h;f.h=.01;city.forest.sync(f,1)}else if(df[k]){f.y0??=f.y}}
  batch(E,'h_dam',1,levee()).add({x:LK.x,y:LK.full-.4,z:-240,s:1,seed:.3});batch(E,'h_tower',1,tower()).add({x:LK.x+34,y:LK.full-.6,z:-262,s:1,seed:.5});
  // 둑 자리에 걸리는 집은 둑 아래로 물러난다고 보고 비운다
  for(const b of city.blds.slice())if(b.z<-222&&Math.abs(b.x-LK.x)<100&&b.b&&b.st!==2){b.b.remove(b);b.st=2;b.hid=1;for(const k of b.cells){city.occ[k]=0;w.b[k]=bed[k];w.block[k]=0}}
  city.blds=city.blds.filter(b=>!b.hid);d.lifted=0;
  // 강: 강어귀의 보 위쪽만 마른다. 아래쪽은 바닷물이 드나든다
  const wl=city.B.wall;for(let x=riverX(WEIR)-33;x<riverX(WEIR)+36;x+=6)wl.add({x,z:WEIR,y:-5,ry:0,s:1.3,sx:1,sy:6.1,seed:0});d.riv=[];for(let k=0;k<N;k++){const x=cx(k%NX),z=cz(k/NX|0);if(z<WEIR-2&&z>-430&&Math.abs(x-riverX(z))<30&&city.bed[k]<90&&!w.block[k])d.riv.push([k,Math.max(w.h[k]>.05?w.top[k]:-99,z>-215?.75:-99)])}
  for(const[k,t]of d.riv)if(t>city.bed[k]){w.land[k]=0}
  // 금: 저수지 바닥, 강바닥, 논밭, 내려앉은 자리의 둘레
  const C=[];for(let i=0;i<230;i++){const k=L[R()*L.length|0];if(k===undefined)break;const x=cx(k%NX)+R()*6-3,z=cz(k/NX|0)+R()*6-3;C.push({x,z,a:R()*6.3,l:4+R()*8,w:.09+R()*.12,t:lerp(.05,.75,1-clamp((bed[k]-2.5)/10))})}
  for(let i=0;i<70;i++){const z=lerp(-222,WEIR-8,R());C.push({x:riverX(z)+(R()-.5)*26,z,a:R()*6.3,l:3+R()*7,w:.07+R()*.1,t:.45+R()*.35})}for(let i=0;i<60;i++)C.push({x:lerp(-165,-111,R()),z:lerp(-164,-132,R()),a:R()*6.3,l:3+R()*6,w:.05+R()*.08,t:.3+R()*.4});
  if(o.use)for(let i=0;i<34;i++){const a=i/34*6.283+R()*.2,q=WELL.r*(.72+R()*.3);C.push({x:WELL.x+Math.cos(a)*q,z:WELL.z+Math.sin(a)*q*.85,a:a+1.57+(R()-.5)*.5,l:9+R()*13,w:.09+R()*.13,t:.42+R()*.4})}
  const yy=(x,z)=>{const i=clamp((x+600)/6-.5,0,NX-1.01),j=clamp((z+510)/6-.5,0,NZ-1.01),a=i|0,b=j|0,u=i-a,v=j-b,k=b*NX+a;return lerp(lerp(bed[k],bed[k+1],u),lerp(bed[k+NX],bed[k+NX+1],u),v)};d.ck=cracks(E,C.filter(c=>{const k=iz(c.z)*NX+ix(c.x);return city.occ[k]<=0}),yy,6);d.ck.color(.03,.02,.012);
  // 드러난 바닥의 빛깔
  d.pale=overlay(E);d.pale.mud(1);d.ls=-1;this.level(E);w.foam.fill(0)},
 // 저수율에 맞춰 물을 놓는다
 level(E){const{w,d,city,view}=E,y=lvl(d.S);for(const k of d.lake){const h=y-d.bed[k];w.h[k]=h>.04?h:0;w.u[k]=w.v[k]=0;w.foam[k]=0;w.mud[k]=.12+.5*(1-d.S)}const q=clamp((1-d.S)*1.6);for(const[k,t]of d.riv){const h=t-2.9*q**1.3*(t>5?.5:1.4)-city.bed[k];w.h[k]=t>-50&&h>.06?Math.max(0,h*(1-smooth(.7,1,q)*.9)):0;if(q>.12&&w.h[k]<.6)w.h[k]=0;w.foam[k]*=.96;w.u[k]*=.98;w.v[k]*=.98;w.mud[k]=.1+.3*q}w.surface();
  // 마른 자리는 진흙빛(물기) → 허연 흙빛
  if(Math.abs(d.S-d.ls)>.012||d.sub!==d.lsub){d.ls=d.S;const set=new Map;for(const k of d.lake)set.set(k,clamp((d.bed[k]-y)*.5+.1));for(const[k,t]of d.riv)if(t>-50)set.set(k,clamp((t-city.bed[k]-w.h[k])*.45));view.mark(2,k=>{const v=set.get(k);return v?235:0});d.pale.set(k=>{const v=set.get(k);if(v)return[158,148,132,255*smooth(.25,.75,v)];const x=cx(k%NX),z=cz(k/NX|0);return x>-168&&x<-108&&z>-166&&z<-130&&city.occ[k]<=0?[164,134,88,255*smooth(.45,.9,E.U.dry.value)]:[158,148,132,0]});
   d.lsub=d.sub;const s=d.sub*1.5;view.lift(k=>{let v=d.df[k];if(s>.01){const x=cx(k%NX)-WELL.x,z=(cz(k/NX|0)-WELL.z)/.85,r=Math.hypot(x,z)/WELL.r;if(r<1)v-=s*(1-smooth(.25,1,r))}return v-(city.dug.get(k)||0)})}},
 step(E){const{o,d,view,U,city,w,fx,dt}=E,m=E.T/LEN*MON,dm=dt/LEN*MON,rain=o.rain/100;d.m=m;
  // 한 달에 쓰는 물은 가득 찬 저수지의 24%. 비가 줄면 저수지로 흘러드는 물은 더 많이 준다
  const need=.235,want=o.use?1:.68,gw=o.use?.38*clamp((.74-d.S)*4)*(rain<.9?1:0):0,run=need*rain**1.35+d.pond*.012,ev=.035*(1.15-rain)*(d.S>.02?1:0),use=need*want*(1-gw);d.S=clamp(d.S+(Math.min(run,need*want+ev+.02)-use-ev)*dm,.02,1);d.use+=use*dm;d.evap+=ev*dm;d.runoff+=(need-Math.min(need,run))*dm;d.pump+=need*gw*dm;d.dry=clamp((1-d.S)*1.2);d.min=Math.min(d.min??1,d.S);
  d.sub=Math.min(1,d.pump/.3);const C=view.comp.uniforms;U.dry.value=lerp(0,1.02,smooth(.05,.82,(1-rain)*1.45*m/MON+.25*(1-d.S)));C.grade.value.set(1.04,1,.94-.06*d.dry);C.heat.value=.35*d.dry;C.sat.value=1-.08*d.dry;const l=1-.55*U.dry.value;U.leaf.value.set(1+.25*U.dry.value,.95*l+.25,.7*l);U.wave.value=.08;U.ws.value=4;view.mood({haze:1+.5*d.dry});
  d.lt=(d.lt||0)+dt;if(d.lt>.12){d.lt=0;this.level(E)}d.pale.amt(1);d.ck.grow(clamp((1-d.S)*.75+d.sub*.3)*(rain>.85?.2:1));
  // 땅이 내려앉으면 집이 기울고 금이 간다. 큰 건물은 깊은 기초가 있어 버틴다
  if(d.sub>.12)for(const b of city.blds){if(b.st===2||b.K.c==='rc'||b.K.c==='open'||b.K.c==='light')continue;const x=b.x-WELL.x,z=(b.z-WELL.z)/.85,r=Math.hypot(x,z)/WELL.r;if(r>=1.02)continue;b.y00??=b.y;const s=d.sub*1.5*(1-smooth(.25,1,r)),g=d.sub*smooth(.2,.55,r)*(1-smooth(.8,1.05,r));b.y=b.y00-s;const a=g*(.06+b.r2*.09),l=Math.hypot(x,z)||1;b.rx=-z/l*a;b.rz=x/l*a;if(b.ry){const c=Math.cos(b.ry),q=Math.sin(b.ry),p=b.rx;b.rx=p*c-b.rz*q;b.rz=p*q+b.rz*c}b.b?.place(b);
    if(g>.22+b.r3*.5&&!b.cr){b.cr=1;d.hit++;city.hurt(b,.14+b.seed*.2,2,x/l,z/l,1.2,'sink');view.shadows()}else if(b.cr===1&&g>.72&&b.r2>.42){b.cr=2;city.hurt(b,b.r2>.78&&b.K.c==='wood'?1:.42+b.seed*.1,2,x/l,z/l,1.5,'sink');view.shadows()}}
  if(d.sub>.12)for(const t of city.trees.concat(city.poles)){const x=t.x-WELL.x,z=(t.z-WELL.z)/.85,r=Math.hypot(x,z)/WELL.r;if(r>=1)continue;t.y00??=t.y;const y=t.y00-d.sub*1.5*(1-smooth(.25,1,r));if(Math.abs(y-t.y)>.05){t.y=y;t.b?t.b.place(t):city.forest.sync(t,1)}}
  // 바싹 마른 땅에서 이는 흙먼지
  if(d.dry>.55&&Math.random()<dt*3*d.dry){const L=d.lake,k=L[Math.random()*L.length|0];if(k!==undefined&&w.h[k]<.02)fx.puff({x:cx(k%NX),y:d.bed[k]+.5,z:cz(k/NX|0),vx:4,vy:.5,vz:1.5,s:5,g:3,l:6,a:.22,c:[.66,.55,.4],up:.15,dr:.7})}
  const p=d.S*100;if(E.T>.8)E.say('비가 오지 않습니다',`여섯 달 동안 온 비는 평년의 ${o.rain}%입니다`);if(E.T>8&&p<93)E.say('저수지로 들어오는 물보다 나가는 물이 많습니다','비가 모자란 데다 더위로 물이 더 많이 마르면, 땅과 저수지의 물이 빠르게 줄어듭니다');if(p<70)E.say('저수율이 평년의 70% 아래로 내려갔습니다','농사에 쓸 물을 걱정하기 시작하는 「주의」 단계입니다');if(p<50)E.say('평년의 절반도 남지 않았습니다. 「심각」 단계입니다','저수지 바닥이 드러나고, 진흙이 마르며 오그라들어 갈라집니다');
  if(o.use&&d.sub>.2&&E.T>37)E.say('지하수를 퍼 쓴 자리에서 땅이 내려앉습니다','땅속 틈을 채우던 물이 빠지면 흙이 다져집니다. 집이 기울고 벽과 길에 금이 갑니다');if(E.T>50&&U.dry.value>.7)E.say('논과 밭이 갈라졌습니다','모내기 뒤 물이 끊긴 벼는 이삭이 줄어 쌀이 40~60% 덜 났다는 시험 결과가 있습니다');
  if(p>75&&E.T>45)E.say('저수지가 버티고 있습니다','비가 조금 모자란 해에는 모아 둔 물로 넘길 수 있습니다');return{wind:3,dir:[2,.8],rain:0,mode:'drought',water:false}},
 read(E,r){const d=E.d;return[d.S*100,[['지난 때',Math.max(1,Math.min(MON,Math.ceil(d.m||.01))),'달째'],['온 비',E.o.rain,'%'],['퍼 쓴 지하수',Math.round(d.pump*100),'%','hot'],['내려앉은 땅',Math.round(d.sub*150),'cm','hot'],['금이 간 집',d.hit,'채','opt']]]},
 end(E,r){const{o,d}=E,s=Math.round(d.S*100),all=d.use+d.evap+d.runoff||1;return{label:`비 평년의 ${o.rain}% · ${o.use?'지하수를 퍼 씀':'아껴 씀'}`,head:s<50?`저수지에 물이 <span class="nb">${s}%만</span> 남았습니다`:`저수지가 <span class="nb">${s}%로</span> 버텼습니다`,
   rows:[['저수지에 남은 물(평년에 견주어)',s,'%',1],['가장 많이 내려앉은 땅',Math.round(d.sub*150),'cm'],['금이 가거나 기운 집',d.hit,'채'],['무너진 집',r.gone,'채'],['퍼 쓴 지하수(저수지 물에 견주어)',Math.round(d.pump*100),'%']],
   sum:'저수지의 물은 왜 줄었을까',unit:'%',parts:[['비가 덜 와서',d.runoff/all*100],['쓰느라',d.use/all*100],['햇볕에 말라서',d.evap/all*100]],
   why:[o.use?'지하수를 퍼 쓰면 저수지는 조금 더 버팁니다. 그 대신 물이 빠진 땅이 다져지며 내려앉아, 그 위의 집과 길에 금이 갑니다.':'물을 아껴 쓰면 땅은 내려앉지 않습니다. 같은 비에도 저수지가 더 오래 버팁니다.',d.pond?'빗물 저류지가 흘려보낼 뻔한 비를 모아 주었습니다.':'빗물을 모아 두는 곳이 있으면 적게 온 비도 덜 흘려보냅니다.'],
   next:o.use?'물을 아껴 쓰고 다시 해 보기':'빗물 저류지를 놓고 다시 해 보기',tryIt:()=>{if(o.use)o.use=0},tool:o.use?null:'pond'}},
 after:'hot',last:[[-330,150,-60],[-150,0,-230]],
 note:[['저수지','이 도시에 하나 있다고 정한 저수지입니다. 한 달에 쓰는 물, 마르는 물, 비가 줄 때 흘러드는 물이 줄어드는 정도는 이 체험에서 정한 값입니다. 여섯 달을 68초로 줄였습니다.'],['가뭄의 단계','비의 단계는 기상청의 기준을, 저수율 70%와 50%의 단계는 2015년 글에 실린 농업용수 기준을 따랐습니다. 지금 기준과 다를 수 있습니다.'],['내려앉는 땅','실제로는 여러 해에 걸쳐 넓은 땅이 천천히 내려앉습니다. 눈에 보이도록 여섯 달에 최대 1.5m로 크게 그렸습니다. 어떤 집에 금이 가는지도 이 체험에서 정했습니다.']],
 src:[['기상청: 가뭄 단계와 표준강수지수','https://www.weather.go.kr/w/repositary/xml/fct/mon/drought_mon3_fcst_kma_down_20260522.pdf'],['한국농어촌공사 강병문(2015): 농업가뭄의 발생과 극복노력. 저수율과 단계','https://koreascience.kr/article/JAKO201543340353183.pdf'],['국립식량과학원(2017): 모내기 뒤 가뭄과 쌀 수확','https://koreascience.kr/article/CFKO201734662506742.pdf'],['미국 지질조사국: 지하수와 내려앉는 땅','https://www.usgs.gov/special-topic/water-science-school/science/land-subsidence'],['영국 지질조사국: 마르면 오그라드는 진흙땅과 집의 금','https://www.bgs.ac.uk/news/maps-show-the-real-threat-of-climate-related-subsidence-to-british-homes-and-properties'],['서울신문(2025): 두 달 만에 마른 강릉의 저수지','https://m.seoul.co.kr/news/2025/09/03/20250903010004']],
 docs:[['atacama','아타카마 사막'],['cheugugi','측우기'],['black-sunday-1935','블랙 선데이 1935']]};
