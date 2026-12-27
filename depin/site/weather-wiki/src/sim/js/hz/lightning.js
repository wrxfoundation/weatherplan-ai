// 번개. 높고 뾰족한 것이 먼저 맞고, 빛이 먼저 오고 소리는 나중에 온다
import{clamp,lerp,rng,height}from'../world.js';import{one}from'../fmt.js';
export default{id:'lightning',g:'sky',name:'번개',go:'번개 치기',water:false,after:'over',tools:['rod','forest','house','clear'],
 opts:[{k:'n',n:'도시에 떨어지는 번개',type:'range',min:3,max:30,step:1,def:14,val:v=>[v,'번']},{k:'rain',n:'비',type:'seg',def:1,list:[[1,'비가 옴'],[0,'마른 번개']]}],
 len:()=>52,gauge:{max:30,unit:'초',marks:[[0],[6,'2km'],[15,'5km'],[30,'대피',1]]},
 shots:[[0,[-470,110,440],[20,130,-60],3],[14,[-60,60,260],[110,90,-90],5],[28,[330,90,300],[90,80,-110],6],[41,[-390,170,390],[0,60,-60],6]],
 start(E){const R=E.d.R=rng(E.o.n*7+(E.city.user.length||0)+3),C=E.city,L=[];
  // 맞을 만한 곳: 높을수록 잘 맞는다. 피뢰침이 있으면 그 건물이 더 잘 받는다
  for(const b of C.blds){const h=(b.b?.box[1][1]||4)+b.y;L.push([b,h*h*(b.rod?1.7:1)*(b.K.crane?1.3:1)])}for(const t of C.trees){const h=t.y+t.h;L.push([t,h*h*.16])}const sum=L.reduce((a,l)=>a+l[1],0);
  E.d.hit=[];for(let i=0;i<E.o.n;i++){let q=R()*sum,j=0;while(j<L.length-1&&(q-=L[j][1])>0)j++;E.d.hit.push({t:7+(i+R()*.8)*(37/E.o.n),o:L[j][0]})}Object.assign(E.d,{far:2,rod:0,fire:[],late:[],gap:14,struck:0});E.view.sky('storm',5)},
 step(E){const{o,d,fx,U,T,dt,city,view}=E,cam=view.cam.position;view.mood({haze:.8,dim:.62});U.ws.value=7;U.wind.value.set(4,5);const mm=o.rain?35*clamp((T-3)/5)*clamp((52-T)/8):0;fx.fall(0,mm/75,4,-46,4);if(o.rain)U.wet.value=Math.min(1,U.wet.value+dt*.07);
  // 멀리서 치는 번개가 점점 가까워진다
  if(T>d.far&&T<48){d.far=T+1.2+d.R()*2.2;const a=-2.4+d.R()*1.7,r=lerp(2600,900,clamp(T/12)),x=Math.sin(a)*r,z=-Math.abs(Math.cos(a))*r*.8-200;if(d.R()<.55)fx.sheet(.5+d.R()*.4);else fx.strike(x,Math.max(0,height(x,z)),z,.6);d.gap=r/340}
  for(const h of d.hit){if(h.done||T<h.t)continue;h.done=1;const b=h.o,tree=b.h!==undefined&&!b.K,y=tree?b.y+b.h:b.y+(b.b?.box[1][1]||b.K.w*4)+(b.rod?4:0);fx.strike(b.x,y,b.z,1);const D=Math.hypot(cam.x-b.x,cam.y-y,cam.z-b.z);d.gap=D/340;d.late.push({t:T+D/340,s:clamp(900/(D+200),.6,3)});d.struck++;
   if(tree){if(!b.down){city.fell(b,d.R()*6.28);if(!o.rain||d.R()<.3)d.fire.push({o:b,t:T,tree:1})}}
   else if(b.rod){d.rod++}
   else if(b.st!==2){const light=b.K.c==='wood'||b.K.c==='light';city.hurt(b,light?.42:.14,2,d.R()-.5,d.R()-.5,9,'lightning');if(b.power){b.power=0;b.b?.sync(b)}city.fling(b.x,y,b.z,(d.R()-.5)*16,8,(d.R()-.5)*16,3);const p=city.poles.filter(p=>!p.down).sort((p,q)=>(p.x-b.x)**2+(p.z-b.z)**2-(q.x-b.x)**2-(q.z-b.z)**2)[0];if(p&&Math.hypot(p.x-b.x,p.z-b.z)<60&&!p.cut){p.cut=1;city.dark()}if(b.K.c==='wood'||b.type==='warehouse')d.fire.push({o:b,t:T})}}
  for(const l of d.late)if(!l.done&&T>=l.t){l.done=1;city.boom=Math.max(city.boom||0,l.s)}
  // 비가 오면 불이 번지지 못하고 꺼진다
  for(const f of d.fire){const b=f.o,a=T-f.t,max=o.rain?.34:1,q=clamp(a/(f.tree?6:15))*max;b.burn=o.rain&&a>12?Math.max(.3,b.burn||0):q;if(f.tree)city.forest.sync(b);else b.b?.sync(b);const hot=o.rain?a<12:a<26;if(hot){const y=b.y+(f.tree?b.h*.5:(b.b?.box[1][1]||6)*.9);if(Math.random()<dt*(4+q*16))fx.flame(b.x+(Math.random()-.5)*7,y,b.z+(Math.random()-.5)*7,.6+q);if(Math.random()<dt*6)fx.smoke(b.x,y+3,b.z,.9+q,.1,.45)}if(!f.tree&&!o.rain&&q>=1&&b.st!==2)city.hurt(b,1,2,.2,.3,3,'fire')}
  if(T>.8)E.say('멀리서 번쩍입니다',`소리는 1초에 약 340m를 갑니다. 번쩍인 뒤 천둥까지 센 초를 3으로 나누면 대략 몇 km인지 알 수 있습니다`);if(T>8)E.say('30초 안에 천둥이 들리면 바로 건물 안으로 들어갑니다','높은 건물, 크레인, 홀로 선 나무처럼 높고 뾰족한 것이 먼저 맞습니다');if(d.rod)E.say('피뢰침이 번개를 받아 땅으로 흘려보냈습니다','피뢰침은 번개를 막는 것이 아니라 안전한 길을 내 줍니다');if(!o.rain&&d.fire.length&&T>20)E.say('비 없이 치는 번개는 불을 남깁니다','젖지 않은 지붕과 나무에 불이 붙었습니다');if(T>43)E.say('마지막 천둥 뒤 30분은 안에서 기다립니다','비가 그쳐도 번개는 더 칠 수 있습니다');
  return{wind:7,dir:[4,5],rain:mm,mode:'lightning',water:false}},
 read(E,r){return[Math.min(30,E.d.gap),[['맞은 곳',E.d.struck,'곳'],['피뢰침이 받은 번개',E.d.rod,'번'],['부서진 건물',r.part+r.gone,'채'],['전기가 끊긴 건물',r.dark,'채']]]},
 rest(E,dt){E.d.late.length=0},
 end(E,r){const d=E.d,n=d.hit.length;return{label:`번개 ${n}번 · ${E.o.rain?'비가 옴':'마른 번개'}`,head:r.gone?'':d.struck-d.rod?`번개 ${n}번 가운데 <span class="nb">${d.struck-d.rod}번이</span> 피해를 남겼습니다`:'번개를 모두 받아 냈습니다',rows:[['피뢰침이 받은 번개',d.rod,'번',1],'gone','part','burnt','dark',['번개 맞은 나무',d.hit.filter(h=>h.o.h!==undefined&&!h.o.K).length,'그루']],sum:'번개는 어디에 떨어졌을까',unit:'번',parts:[['피뢰침이 있는 건물',d.rod],['피뢰침이 없는 건물',d.hit.filter(h=>h.o.K&&!h.o.rod).length],['나무',d.hit.filter(h=>!h.o.K).length]],why:['번개는 가장 높은 것을 고르는 것이 아니라 <b>높을수록 자주</b> 고릅니다. 낮은 집과 나무도 맞습니다.','번개 하나의 전류는 약 3만 암페어이고, 지나간 자리의 공기는 섭씨 2만 7,000도를 넘깁니다.'],next:'높은 건물에 피뢰침을 세우고 다시 해 보기',tool:'rod'}},
 note:[['번개','한 도시에 짧은 동안 이만큼 떨어지는 일은 드뭅니다. 어디에 떨어지는지는 높이의 제곱에 비례한다고 정한 단순한 셈입니다.'],['계기판','번쩍인 뒤 천둥이 들릴 때까지 걸리는 시간입니다. 지금 화면을 보고 있는 자리에서 잰 거리로 셈합니다.']],
 src:[['일본 기상청: 천둥소리로 거리 알기','https://www.jma.go.jp/jma/kids/kids/faq/a3_16.html'],['미국 기상청: 번개의 전압과 전류','https://www.weather.gov/safety/lightning-power'],['미국 기상청: 번개가 치는 과정','https://www.weather.gov/safety/lightning-science-overview'],['미국 기상청: 피뢰침이 하는 일','https://www.weather.gov/safety/lightning-rods'],['인천 연수구: 낙뢰 때 행동 요령','https://www.yeonsu.go.kr/safety/cyber/act/lightning_info.asp']],
 docs:[['megaflash','829km 번개'],['catatumbo','카타툼보 번개']]};
