// 토네이도. 등급(EF)은 잰 바람이 아니라 피해로 어림한 바람이다. 눈금은 미국 기상청 표(시속)를 초속으로 바꿨다
import{clamp,lerp,height}from'../world.js';
export const EF=[['EF0',29,38,'지붕 겉이 벗겨집니다'],['EF1',38,49,'이동식 집이 뒤집힙니다'],['EF2',49,61,'지붕이 통째로 뜯깁니다'],['EF3',61,74,'집의 층이 통째로 부서집니다'],['EF4',74,90,'잘 지은 집도 주저앉고 차가 날아갑니다'],['EF5',90,105,'집이 바닥만 남고 쓸려 갑니다']];
const ROAD={town:['마을',[-440,215],[-215,-250]],mid:['도심',[-250,250],[265,-245]],port:['항구',[20,330],[360,-215]]},SPD=13;
// 부서지기 시작하는 바람(초속): [지붕, 뼈대, 완전히]. 집은 표의 말, 더 튼튼한 건물은 이 체험에서 뒤로 미룬 값
const BR={light:[26,34,44],wood:[32,50,68],stone:[38,60,80],rc:[52,82,112]};
export default{id:'tornado',g:'wind',name:'토네이도',go:'토네이도 일으키기',water:false,after:'fair',tools:['roof','cable','house','apt','clear'],
 opts:[{k:'ef',n:'등급',type:'range',min:0,max:5,step:1,def:3,head:v=>EF[v][0],val:v=>[v>4?'90 이상':`${EF[v][1]}~${EF[v][2]}`,'m/s'],note:v=>EF[v][3]+'.'},{k:'road',n:'지나는 길',type:'seg',def:'mid',list:Object.entries(ROAD).map(([k,v])=>[k,v[0]])}],
 len:o=>{const[,a,b]=ROAD[o.road];return 12+Math.hypot(b[0]-a[0],b[1]-a[1])/SPD},gauge:{max:110,unit:'m/s',marks:[[0],[29,'지붕'],[49,'EF2'],[74,'차',1],[90,'EF5'],[110]]},
 shots:o=>{const[,a,b]=ROAD[o.road],s=o.road==='port'?-1:1;return[[0,[a[0]+(o.road==='port'?-330:-60),70,a[1]+290],[lerp(a[0],b[0],.2),70,lerp(a[1],b[1],.2)],3],[14,[lerp(a[0],b[0],.32)-150*s,34,lerp(a[1],b[1],.32)+170],[lerp(a[0],b[0],.5),36,lerp(a[1],b[1],.5)],5],[26,[lerp(a[0],b[0],.6)-210*s,95,lerp(a[1],b[1],.6)+230],[lerp(a[0],b[0],.78),42,lerp(a[1],b[1],.78)],6],[42,[-330,250,410],[30,20,-60],6]]},
 start(E){const[,a,b]=ROAD[E.o.road],L=Math.hypot(b[0]-a[0],b[1]-a[1]);Object.assign(E.d,{a,b,L,dx:(b[0]-a[0])/L,dz:(b[1]-a[1])/L,R:15+E.o.ef*4.2,V:lerp(EF[E.o.ef][1],EF[E.o.ef][2],.75),thrown:0});E.pk.wind=0;E.view.sky('cell',5)},
 step(E){const{d,fx,U,T,dt,city,o}=E,q=(T-5)*SPD,g=clamp((T-3)/5),out=clamp((E.len-T)/4),pow=g*Math.min(1,out*1.3),wob=Math.sin(T*.7)*13+Math.sin(T*.33+1)*9,x=d.a[0]+d.dx*q-d.dz*wob,z=d.a[1]+d.dz*q+d.dx*wob,y=Math.max(0,height(x,z)),land=height(x,z)>.6,V=d.V*pow;d.x=x;d.z=z;E.pk.wind=Math.max(E.pk.wind,V);
  E.view.mood({haze:1+g*.35,dim:1-g*.16,sun:1-g*.4});U.ws.value=7+V*.12;U.wind.value.set(-d.dx*4+(x>0?5:-5),-d.dz*6);U.wave.value=lerp(U.wave.value,.6,dt);U.wet.value=Math.min(.35,U.wet.value+dt*.02);
  fx.tw.dcol.value.set(...(land?[.33,.27,.2]:[.6,.64,.66]));fx.funnel(x,y-1,z,d.R*.62*(.45+.55*pow),clamp(pow*1.25),-d.dx*.22,-d.dz*.22,350);
  if(pow>.2&&Math.random()<dt*(land?13:7)){const a=Math.random()*6.28,r=d.R*(.7+Math.random()*.9);(land?fx.dust(x+Math.cos(a)*r,y+1,z+Math.sin(a)*r,1,1.5+o.ef*.25,[.36,.3,.22],2):fx.spray(x+Math.cos(a)*r,1,z+Math.sin(a)*r,1.7,-Math.sin(a)*10,Math.cos(a)*10))}
  // 소용돌이에 휘말려 도는 조각
  if(land&&o.ef>0&&Math.random()<dt*(2+o.ef*2)){const a=Math.random()*6.28,r=d.R*(.6+Math.random()*.8);city.fling(x+Math.cos(a)*r,y+4+Math.random()*24,z+Math.sin(a)*r,-Math.sin(a)*V*.45+d.dx*SPD,8+Math.random()*8,Math.cos(a)*V*.45+d.dz*SPD,1)}
  // 자리마다 다른 바람: 가장자리(R)에서 가장 세고 바깥으로 갈수록 약해진다. 나아가는 빠르기도 더한다
  const at=(X,Z)=>{const rx=X-x,rz=Z-z,r=Math.hypot(rx,rz)+.1,v=V*(r<d.R?.35+.65*r/d.R:Math.pow(d.R/r,1.15)),tx=(rz/r-rx/r*.35),tz=(-rx/r-rz/r*.35),l=Math.hypot(tx,tz);return[v,tx/l,tz/l]};d.at=at;d.k=(d.k||0)+dt;
  if(d.k>.12&&pow>.1){d.k=0;for(const b of city.blds){if(b.st===2||b.type==='turbine'||b.K.crane)continue;const[v,tx,tz]=at(b.x,b.z),B=BR[b.K.c]||BR.rc,add=(b.roof1?7:0)+(b.seed-.5)*9,[p,m,f]=B.map(q=>q+add);if(v<p)continue;const L=v>=f?1:v>=m?lerp(.4,.72,(v-m)/(f-m)):lerp(.1,.34,(v-p)/(m-p));if(city.hurt(b,L,L>=1?0:0,tx,tz,v*(b.K.c==='rc'?.16:.42),'wind')){if(b.K.tile)b.roofOff=1;if(L>.3)city.fling(b.x,b.y+7,b.z,tx*v*.5,11,tz*v*.5,3)}}
   if(V>=60)for(const c of city.cars){if(c.air||c.done||!c.b)continue;const[v,tx,tz]=at(c.x,c.z);if(v>(c.type==='car'?70:78)-c.seed*8){c.air=1;c.done=1;c.held=0;c.thrown=1;c.vx=tx*v*.3;c.vz=tz*v*.3;c.vy=9+v*.12;c.sp=4+c.seed*6;d.thrown++}}}
  E.shake=Math.max(E.shake,.1*pow*clamp(1-Math.hypot(E.view.cam.position.x-x,E.view.cam.position.z-z)/260));
  if(T>1)E.say('먹구름 밑에서 깔때기가 내려옵니다','소용돌이가 땅에 닿아야 토네이도입니다. 실제로는 5분에서 10분쯤 이어지는 일이 많습니다');if(T>10)E.say(`${EF[o.ef][0]}. ${EF[o.ef][3]}`,'등급은 바람을 재서가 아니라 지나간 자리의 피해를 보고 어림합니다');if(T>E.len*.5)E.say('길 하나를 사이에 두고 피해가 갈립니다','소용돌이가 지나는 폭은 보통 46m쯤입니다. 바로 옆 동네는 멀쩡하기도 합니다');if(T>E.len*.8)E.say('창문에서 먼 안쪽 방이나 지하로 피합니다','날아다니는 조각이 가장 위험합니다');
  // 나무와 전봇대 표는 10분 평균 바람이라 짧은 바람을 줄여서 넘긴다
  return{wind:Math.max(4,V*.4),dir:[d.dx,d.dz],mode:'tornado',water:false,at:(X,Z)=>{const a=at(X,Z);return[a[0]/1.45,a[1],a[2]]}}},
 read(E,r){return[E.d.V*clamp((E.T-3)/5)*clamp((E.len-E.T)/3),[['무너진 건물',r.gone,'채',r.gone?'hot':''],['일부 부서진 건물',r.part,'채'],['날아간 차와 컨테이너',E.d.thrown,'개'],['쓰러진 나무',r.tree,'그루','opt']]]},
 end(E,r){const o=E.o,n=ROAD[o.road][0];return{label:`${EF[o.ef][0]} 토네이도 · ${n} 쪽을 지남 · 가장 센 바람 초속 ${Math.round(E.pk.wind)}m`,rows:['gone','part','roof','dark',['날아간 차와 컨테이너',E.d.thrown,'개'],'pole','tree','crane'],sum:'도시의 건물 가운데',unit:'%',parts:[['무너짐',r.gone/r.all*100],['일부 부서짐',r.part/r.all*100],['그대로',(r.all-r.gone-r.part)/r.all*100]],why:['태풍은 도시 전체를 흔들지만 토네이도는 <b>좁은 길</b>만 지나갑니다. 대신 그 안의 바람은 훨씬 셉니다.','지붕을 기초까지 단단히 이으면 약한 등급에서는 버티지만, 강한 등급 앞에서는 차이가 줄어듭니다.'],next:o.road==='port'?'마을로 지나가게 해 보기':'항구로 지나가게 해 보기',tryIt:()=>{o.road=o.road==='port'?'town':'port'}}},
 note:[['토네이도','길이 1.6~3.2km에 폭 46m쯤이 흔하지만, 여기서는 등급이 높을수록 굵게 그렸습니다. 시속 47km로 나아간다고 정했습니다.'],['건물','집이 어느 바람에서 부서지는지는 등급표의 설명에 맞췄고, 돌집과 철근 콘크리트 건물이 더 버티는 정도는 이 체험에서 정한 값입니다.']],
 src:[['미국 기상청: 토네이도 등급과 피해','https://www.weather.gov/spotterguide/tor_basics'],['미국 기상청: 토네이도의 폭과 길이, 이어지는 시간','https://www.weather.gov/lmk/tornadoesfaq'],['미국 기상청: EF 등급은 피해로 어림한 바람','https://www.weather.gov/oun/efscale'],['미국 기상청: 토네이도 때 피하는 곳','https://www.weather.gov/safety/tornado-during']],
 docs:[['tri-state-tornado-1925','트라이스테이트 토네이도 1925'],['fujita','후지타 데쓰야']]};
