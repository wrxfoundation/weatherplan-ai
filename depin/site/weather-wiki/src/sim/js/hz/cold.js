// 한파. 물이 얼면서 집의 수도, 물탱크, 땅속 수도관이 차례로 터진다
import{RX,RZ,clamp,lerp,smooth}from'../world.js';import{line,later,run,icicles,patches,skid,skids}from'./ice.js';
const DAY=11,LEAD=7;
// 하루의 기온: 해 뜰 무렵이 가장 낮다
const temp=(o,T)=>{const d=(T-LEAD)/DAY,low=-o.low,mid=low+4.5,base=lerp(4,mid,smooth(-.6,.35,d));return base-4.5*Math.cos((d-.5)*6.2832)*smooth(-.4,.3,d)};
// 며칠째인가에 따라 동파가 늘어나는 정도. 서울시: 영하 10도 아래가 이틀 넘으면 늘기 시작하고 영하 15도에서 급격히
const burstP=(low,d)=>line(low,[[7,0],[10,.05],[13,.13],[15,.27],[20,.5],[25,.72]])*line(d,[[0,0],[.45,.06],[1,.28],[2,.7],[3,1],[5,1.25]]);
export default{id:'cold',g:'cold',name:'한파',go:'찬 공기 내려보내기',water:false,tools:['cover','house','apt','clear'],
 opts:[{k:'low',n:'아침 최저기온',type:'range',min:8,max:25,step:1,def:16,val:v=>['영하 '+v,'도'],note:v=>v<10?'바닷물은 소금기 때문에 약 영하 2도에서 업니다.':v<12?'영하 10도 아래가 이틀 넘게 이어지면 수도 계량기 동파가 늘기 시작합니다.':v<15?'영하 12도 이하가 이틀 넘게 이어질 것 같으면 한파주의보가 나옵니다.':'영하 15도 이하가 이틀 넘게 이어질 것 같으면 한파경보가 나옵니다. 이때부터 동파가 급격히 늘어납니다.'},
  {k:'days',n:'이어지는 날',type:'range',min:1,max:5,step:1,def:3,val:v=>[v,'일']},{k:'drip',n:'밤사이 수돗물',type:'seg',def:0,list:[[0,'잠가 두기'],[1,'가늘게 틀기']]}],
 len:o=>LEAD+DAY*o.days+7,gauge:{max:30,unit:'도(영하)',marks:[[0],[5],[10,'동파'],[15,'경보',1],[20],[25],[30]]},
 shots:o=>[[0,[-430,170,330],[-60,0,20],3],[7,[-223,8.5,60],[-233,3.5,46],5],...(o.days>1?[[7+DAY*1.2,[290,20,58],[326,4,14],4],[7+DAY*1.66,'main',0,4]]:[]),...(o.days>2?[[7+DAY*2.25,[-150,60,150],[-46,0,30],6]]:[]),[7+DAY*o.days-1,[-340,220,380],[10,0,0],6]].map(s=>s[1]==='main'?[s[0],[-262,12,14],[-244,1,-5],s[3]]:s),
 start(E){const{d,o,city:c,pk}=E;d.ic=icicles(E,{cap:3000});d.pt=patches(E,110,.62);d.pipe=0;d.jet=[];const tk=c.blds.filter(b=>b.type==='tank').sort((a,b)=>Math.hypot(a.x-290,a.z-58)-Math.hypot(b.x-290,b.z-58));d.tk=new Map(tk.map((b,i)=>[b,.125+i*.16]));pk.low=9;pk.pipe=pk.main=pk.tank=0;
  // 땅속 수도관이 지나는 네거리. 약한 곳부터 터진다
  d.main=[];for(const x of RX)for(const z of RZ)if(c.y(x,z)>1&&c.y(x,z)<14)d.main.push({x:x+2,z:z+1,r:(Math.abs(Math.sin(x*12.9+z*78.2))*4375.5)%1});d.main.sort((a,b)=>a.r-b.r);const f=d.main.findIndex(m=>m.x===-244&&m.z===-5);if(f>0)d.main.unshift(...d.main.splice(f,1));d.main.forEach((m,i)=>m.at=.17+i*.115);
  E.view.sky('clear',3);if(E.view.comp){E.view.comp.uniforms.grade.value.set(.93,.985,1.09);E.view.comp.uniforms.sat.value=.94}E.U.leaf.value.set(1.1,.92,.8)},
 step(E){const{o,d,dt,U,fx,city:c,T,pk}=E,D=(T-LEAD)/DAY,t=d.temp=temp(o,T),dd=clamp(D,0,o.days+.4);pk.low=Math.min(pk.low,t);const P=d.P=Math.max(d.P||0,burstP(o.low,Math.min(dd,o.days))),day=.5-.5*Math.cos((D-.5)*6.2832+3.1416);
  // 바다와 강: 얕고 막힌 물부터 언다
  U.ice.value=Math.max(U.ice.value,.72*clamp((o.low-5)/20)*smooth(.15,2.6,dd));U.dry.value=Math.max(U.dry.value,.53*smooth(-.6,.4,D));U.ws.value=6;U.wind.value.set(3,4);U.wave.value=.2;E.view.mood({dim:lerp(.8,1.05,day),sun:lerp(.55,1,day),haze:1.2});d.ic.grow.value=Math.max(d.ic.grow.value,smooth(.3,2.4,dd)*.9);
  // 차가운 바다 위의 김, 굴뚝의 흰 연기
  if(t<-6&&Math.random()<dt*7){const x=-340+Math.random()*660,z=170+Math.random()*150;fx.puff({x,y:1.5,z,vx:1.5,vy:.8,vz:2,s:14,g:4,l:7,a:.2,c:[.86,.92,1],dr:.3,up:.25,gy:-1})}
  if(Math.random()<dt*9){const h=d.hs??=c.blds.filter(b=>b.type==='house1'),b=h[Math.random()*h.length|0];if(b&&!b.st){const s=Math.sin(b.ry),q=Math.cos(b.ry);fx.puff({x:b.x-3.4*q-1.2*s,y:b.y+7,z:b.z+3.4*s-1.2*q,vy:2.2,s:1.8,g:1.5,l:6,a:.42,c:[.9,.93,.97],up:.9,dr:.35})}}
  if((d.t=(d.t||0)+dt)>.2){d.t=0;let n=0;
   for(const b of c.blds){if(b.st===2)continue;if(b.K.home&&!b.pipe&&n<5&&b.r3<P*(o.drip?.3:1)*(b.cover?.2:1)*(b.K.c==='rc'?.8:1)){b.pipe=1;pk.pipe++;n++;const fx1=(b.K.c==='rc'?b.K.d*2:b.type==='house2'?4.9:4.4),sd=b.r2<.5?-1:1,lx=(b.seed-.5)*5,s=Math.sin(b.ry),q=Math.cos(b.ry),x=b.x+lx*q+sd*fx1*s,z=b.z-lx*s+sd*fx1*q,nx=sd*s,nz=sd*q;d.jet.push({x,y:b.y+.8,z,nx,nz,t:0,l:5+b.seed*4,p:d.pt.add(x+nx*2.6,z+nz*2.6,3.4+b.seed*2.2)});for(let i=0;i<9;i++)d.ic.add(x+(q*(i-4)*.32),b.y+2.75,z-(s*(i-4)*.32),.8+((i*.37)%1)*1.3,.16,.55+((i*.61)%1)*.3,b)}
    if(b.type==='tank'&&!b.brk&&o.low>=13&&d.tk.get(b)<P*(b.cover?.4:1)){b.brk=1;pk.tank++;const a=d.tk.get(b)<.2?Math.atan2(290-b.x,58-b.z)+.35:b.r2*6.28,nx=Math.sin(a),nz=Math.cos(a);c.hurt(b,.42,1,nx,nz,4,'frozen');d.jet.push({x:b.x+nx*8,y:b.y+2.5,z:b.z+nz*8,nx,nz,t:0,l:9,big:1,p:d.pt.add(b.x+nx*11,b.z+nz*11,15)});for(let i=0;i<34;i++){const w=(i/33-.5)*1.7+a;d.ic.add(b.x+Math.sin(w)*9.2,b.y+8.4,b.z+Math.cos(w)*9.2,2+((i*.618)%1)*4.6,.34,.35+((i*.37)%1)*.5)}}}
   for(const m of d.main)if(!m.on&&m.at<P*.95){m.on=1;pk.main++;const y=c.y(m.x,m.z);d.dip??=new Map;const k=Math.round(m.x/6+99.5)+Math.round(m.z/6+84.5)*200;d.dip.set(k,1.15);d.dip.set(k+1,.55);d.dip.set(k-200,.5);E.view.lift(k=>-((d.dip.get(k)||0)+(c.dug.get(k)||0)));const mk=d.mk??=new Map;for(const[a,v]of[[k,110],[k+1,84],[k-200,84],[k-1,64],[k+200,64]])mk.set(a,v);E.view.mark(2,k=>mk.get(k)||0);E.shake=Math.max(E.shake,.5);
     fx.dust(m.x,y+1,m.z,9,1.5,[.36,.31,.26]);c.fling(m.x,y+1,m.z,2,9,2,2);d.jet.push({x:m.x,y:y-.4,z:m.z,nx:0,nz:0,up:1,t:0,l:12,p:d.pt.add(m.x+3,m.z+2,19)});for(let i=0;i<26;i++){const a=i*2.4,r=2.6+((i*.618)%1)*3.6;d.ic.add(m.x+Math.cos(a)*r,y-.5,m.z+Math.sin(a)*r,-(.3+((i*.37)%1)*.8)*(1.25-r/8),1.5,.6+((i*.71)%1)*.3)}
     for(const q of c.cars)if((q.type==='car'||q.type==='bus')&&Math.hypot(q.x-m.x,q.z-m.z)<44)later(E,2.5+q.seed*7,()=>skid(E,q));
     // 땅이 꺼지며 가까운 집 한 채의 벽이 갈라진다
     const h=c.blds.filter(b=>!b.st&&(b.K.c==='wood'||b.K.c==='stone')&&b.type!=='tank').map(b=>[Math.hypot(b.x-m.x,b.z-m.z),b]).sort((a,b)=>a[0]-b[0])[0];if(h&&h[0]<26)later(E,3.2,()=>c.hurt(h[1],.3,1,(m.x-h[1].x)/h[0],(m.z-h[1].z)/h[0],1.4,'sink'))}
   // 전기를 많이 쓰는 밤에 변압기가 멈춘다
   const Q=line(o.low,[[11,0],[15,.05],[20,.16],[25,.3]])*line(dd,[[.6,0],[1.4,.6],[3,1],[5,1.2]]);let ch=0;for(const p of c.poles)if(!p.cut&&p.r<Q){p.cut=1;ch=1;fx.dust(p.x,p.y+7,p.z,2,.4,[.2,.2,.22]);E.fx.sheet(.12)}if(ch)c.dark()}
  for(const j of d.jet){j.t+=dt;const k=clamp(1-(j.t-j.l*.55)/(j.l*.45));if(j.p)d.pt.grow(j.p,smooth(0,1,j.t/(j.l*.9))*.86);if(k<=0)continue;const s=j.up?1.5:j.big?1.5:.42;if(Math.random()<dt*(j.up||j.big?16:7)*k)fx.puff({x:j.x+j.nx*s,y:j.y,z:j.z+j.nz*s,vx:j.nx*5*s+(Math.random()-.5)*2*s,vy:j.up?(9+Math.random()*7)*k:1.5+Math.random()*2,vz:j.nz*5*s+(Math.random()-.5)*2*s,s:s*1.7,g:s*2.6,l:j.up?1.9:1.1,a:.62,c:[.86,.92,.97],up:-9,dr:.15,gy:j.y-3})}
  skids(E,dt);run(E);d.ic.sweep();
  E.say('북쪽의 찬 공기가 내려옵니다',`아침 최저기온이 영하 ${o.low}도까지 떨어지고 ${o.days}일 동안 이어집니다`);if(pk.pipe>2)E.say('집집마다 수도가 얼어 터집니다',o.drip?'물을 가늘게 흘려 둔 덕분에 훨씬 적은 집에서만 터집니다':'영하 10도 아래가 이틀 넘게 이어지면 늘기 시작하고 영하 15도에서는 급격히 늘어납니다');if(pk.tank)E.say('물탱크가 갈라졌습니다','쏟아진 물은 그대로 얼어붙습니다');if(pk.main)E.say('땅속 수도관이 터졌습니다','흙 속의 물이 얼면 땅이 관을 더 세게 누릅니다. 깊이 얼수록 누르는 힘도 커집니다');
  if(U.ice.value>.27&&D>1.6)E.say('강과 항구 안쪽이 얼어붙습니다','바닷물은 소금기 때문에 약 영하 2도에서 업니다');if(c.poles.some(p=>p.cut)&&D>1.9)E.say('전기가 끊긴 동네가 생깁니다','2023년 1월 한파 때도 변압기 고장으로 아파트가 여러 시간 정전됐습니다');
  return{wind:6,dir:[3,4],water:false}},
 rest(E,dt){run(E,dt);skids(E,dt)},
 read(E,r){const d=E.d;return[Math.max(0,-d.temp),[['지금 기온',(d.temp<0?'−':'')+Math.abs(d.temp).toFixed(1),'℃',d.temp<=-15?'hot':''],['이어진 날',clamp(Math.ceil((E.T-LEAD)/DAY),0,E.o.days),'일째','opt'],['얼어 터진 수도',E.pk.pipe,'곳'],['터진 땅속 수도관',E.pk.main,'곳'],['전기 끊긴 건물',r.dark,'채']]]},
 end(E,r){const{o,pk}=E,cv=E.city.blds.filter(b=>b.cover).length;return{label:`아침 영하 ${o.low}도 · ${o.days}일 · 수돗물 ${o.drip?'가늘게 틀기':'잠가 두기'}`,head:pk.pipe?`수도 <span class="nb">${pk.pipe}곳이</span> 얼어 터졌습니다`:'얼어 터진 수도는 없습니다',rows:[['얼어 터진 수도',pk.pipe,'곳'],['터진 땅속 수도관',pk.main,'곳'],['갈라진 물탱크',pk.tank,'개'],'part','dark',['빙판에 미끄러진 차',pk.skid||0,'대']],sum:'물은 왜 관을 터뜨릴까',
  why:['추위의 세기만큼 <b>얼마나 이어지느냐</b>가 중요합니다. 영하 10도 아래가 이틀 넘게 이어지면 계량기 동파가 늘고, 영하 15도에서는 급격히 늘어납니다.','땅속 수도관은 언 흙이 누르는 힘 때문에 깨지기도 합니다. 한 도시의 수도 회사는 땅이 얼면 관을 누르는 힘이 두 배쯤 커진다고 설명합니다.',o.drip||cv>9?'물이 고여 있지 않게 하고 계량기를 감싸면 같은 추위에서도 터지는 곳이 크게 줄어듭니다.':'계량기 통을 보온재로 채우고, 밤사이 수돗물을 가늘게 틀어 두면 동파를 막는 데 도움이 됩니다.'],
  next:o.drip?'수돗물을 잠그고 견주어 보기':'수돗물을 가늘게 틀고 다시 해 보기',tryIt:()=>{o.drip=o.drip?0:1},tool:o.drip?null:'cover'}},
 after:'clear',last:[[-330,190,330],[0,0,10]],
 note:[['한파','하루를 11초로 줄였습니다. 터지기 시작하는 추위와 날수는 서울시가 밝힌 기준을 따랐고, 몇 곳이 터지는지와 수돗물 · 보온재가 줄여 주는 몫은 이 체험에서 정한 값입니다.'],['정전과 땅속 수도관','변압기가 멈추는 추위, 수도관이 터지는 자리와 수, 둘레의 집이 상하는 정도는 이 체험에서 정한 값입니다. 바다와 강이 어는 넓이도 셈이 아니라 그림입니다.']],
 src:[['기상청: 특보 발표 기준(한파주의보 영하 12도, 경보 영하 15도)','https://www.weather.go.kr/w/forecast/guide/standard.do'],['서울시: 수도계량기 동파 예방(영하 10도 이틀, 영하 15도)','https://mediahub.seoul.go.kr/archives/2012846'],['클리블랜드 수도국: 겨울에 땅속 수도관이 더 터지는 까닭','https://www.clevelandwater.com/node/160'],['미국 해양대기청: 바닷물이 어는 온도','https://oceanservice.noaa.gov/facts/oceanfreeze.html'],['뉴시스: 2023년 1월 한파의 동파와 정전','https://mobile.newsis.com/view/NISX20230125_0002168272'],['서울신문: 2013년 1월 한파의 동파와 빙판길 사고','https://seoul.co.kr/news/society/2013/01/03/20130103800048']],
 docs:[['yangpyeong-coldest-day','양평 영하 32.6도(1981)'],['thames-frost-fair','템스강 서리 장터'],['vostok-1983','보스토크 기지 영하 89.2도']]};
