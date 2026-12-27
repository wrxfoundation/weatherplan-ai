// 돌풍(다운버스트). 구름에서 쏟아진 공기가 땅에 부딪혀 사방으로 퍼진다
import{clamp,lerp,height,smooth}from'../world.js';
const AT={town:['마을',-250,-40],mid:['도심',110,-60],port:['항구',215,100]};
export default{id:'gust',g:'wind',name:'돌풍',go:'돌풍 일으키기',water:false,rate:1,after:'fair',tools:['roof','cable','forest','house','clear'],
 opts:[{k:'v',n:'순간풍속',type:'range',min:20,max:60,step:2,def:54,val:v=>[v,'m/s'],note:v=>v<26?'순간풍속 20m/s부터 강풍주의보가 나옵니다.':v<45?'순간풍속 26m/s부터 강풍경보가 나옵니다.':'초속 45m가 넘는 다운버스트도 있습니다.'},{k:'at',n:'떨어지는 곳',type:'seg',def:'town',list:Object.entries(AT).map(([k,v])=>[k,v[0]])}],
 len:()=>40,gauge:{max:70,unit:'m/s',marks:[[0],[20,'주의보'],[26],[45,'크레인',1],[70]]},
 shots:o=>{const[,x,z]=AT[o.at];return[[0,[x-430,120,z+470],[x,90,z],3],[9,[x-190,42,z+240],[x,14,z],5],[20,[x-330,190,z+360],[x+20,5,z-20],6],[31,[-330,280,440],[20,10,-20],6]]},
 start(E){const[,x,z]=AT[E.o.at];Object.assign(E.d,{x,z,y:Math.max(0,height(x,z))});E.pk.wind=0;E.view.sky('storm',5)},
 step(E){const{d,fx,U,T,dt,o,city}=E,hit=T-8,f=Math.max(0,hit)*16,s=hit<0?0:smooth(0,1.2,hit)*Math.exp(-Math.max(0,hit-9)/8),V=o.v*s;E.pk.wind=Math.max(E.pk.wind,V);d.f=f;
  E.view.mood({haze:1+.5*smooth(3,9,T),dim:1-.12*smooth(2,8,T)});U.ws.value=5+V*.5;U.wave.value=lerp(U.wave.value,.3+V*.03,dt);U.wet.value=Math.min(1,U.wet.value+(hit>-2?dt*.08:0));fx.fall(0,clamp((hit+3)/4)*Math.exp(-Math.max(0,hit-13)/7),0,-46-V*.4,0);
  // 구름에서 쏟아지는 비 기둥
  if(T>2.5&&hit<13)for(let i=0;i<2;i++)if(Math.random()<dt*22){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*85;fx.puff({x:d.x+Math.cos(a)*r,y:d.y+330-Math.random()*40,z:d.z+Math.sin(a)*r,vy:-62,s:80,g:8,l:4.6,a:.17,c:[.56,.58,.6],up:-14,dr:0,gy:d.y-30})}
  // 땅에 부딪혀 바깥으로 말려 나가는 먼지 고리
  if(hit>0&&hit<17)for(let i=0;i<3;i++)if(Math.random()<dt*24){const a=Math.random()*6.28,r=f*(.86+Math.random()*.2),x=d.x+Math.cos(a)*r,z=d.z+Math.sin(a)*r,y=height(x,z);if(Math.abs(x)<590&&Math.abs(z)<480)fx.puff({x,y:Math.max(0,y)+3,z,vx:Math.cos(a)*V*.45,vy:4+Math.random()*4,vz:Math.sin(a)*V*.45,s:11+f*.03,g:8,l:3.4,a:.42*clamp(1.2-f/420),c:y>.5?[.5,.45,.37]:[.72,.76,.78],up:1.5,dr:0,gy:y-1})}
  // 처음 닿은 곳 둘레가 가장 세고, 퍼질수록 약해진다. 한가운데에서는 옆으로 부는 바람이 약하다
  const at=(X,Z)=>{const rx=X-d.x,rz=Z-d.z,r=Math.hypot(rx,rz)+.1,go=clamp((f-r+25)/25),v=V*go*(r<34?.3+.7*r/34:Math.pow(Math.min(1,110/r),.32));return[v,rx/r,rz/r]};
  U.wind.value.set(3,4);if(Math.random()<dt*.18&&T>2)fx.sheet(.35);
  if(T>1)E.say('소나기구름이 무거워집니다','오르는 바람이 약해지면 떠 있던 비와 우박이 한꺼번에 떨어집니다');if(hit>-.5)E.say('차가운 공기가 땅에 부딪혀 사방으로 퍼집니다','처음 닿은 곳의 바람이 가장 셉니다. 소용돌이가 아니라 한 점에서 바깥으로 붑니다');if(hit>10)E.say('몇 분 만에 끝났습니다','3분에서 7분쯤이면 지나갑니다. 짧아서 미리 알기 어렵습니다');
  // 표는 10분 평균 바람이라 순간풍속을 1.15로 나눠 넘긴다
  return{wind:Math.max(4,V*.55),dir:[1,.4],rain:clamp((hit+3)/4)*60*Math.exp(-Math.max(0,hit-13)/7),mode:'gust',water:false,at:(X,Z)=>{const a=at(X,Z);return[a[0]/1.15,a[1],a[2]]}}},
 read(E,r){return[E.pk.wind*(E.T<8?0:Math.exp(-Math.max(0,E.T-17)/8)),[['바람이 퍼진 거리',Math.round(E.d.f||0),'m'],['일부 부서진 건물',r.part,'채'],['쓰러진 나무',r.tree,'그루'],['쓰러진 크레인',r.crane,'대',r.crane?'hot':'']]]},
 end(E,r){const o=E.o;return{label:`순간풍속 ${o.v}m/s 다운버스트 · ${AT[o.at][0]}에 떨어짐`,head:r.gone?'':r.part?`건물 <span class="nb">${r.part}채가</span> 부서졌습니다`:'크게 부서진 건물은 없습니다',rows:['gone','part','roof','dark','tree','pole','crane'],sum:'도시의 건물 가운데',unit:'%',parts:[['부서짐',(r.gone+r.part)/r.all*100],['전기 끊김',r.dark/r.all*100]],why:['넘어진 나무와 지붕 조각이 <b>한 점에서 바깥쪽</b>으로 향해 있으면 다운버스트이고, 빙 돌아가며 흩어져 있으면 토네이도입니다.','크레인처럼 키가 크고 받치는 곳이 좁은 것이 먼저 넘어집니다.'],next:'다른 곳에 떨어뜨려 보기',tryIt:()=>{const k=Object.keys(AT);o.at=k[(k.indexOf(o.at)+1)%3]}}},
 note:[['돌풍','실제로 3~7분 이어지는 바람을 30초쯤으로 줄였습니다. 지름은 4km까지 커질 수 있지만 도시에 맞춰 작게 그렸습니다.']],
 src:[['기상청: 특보 발표 기준(강풍)','https://www.weather.go.kr/w/forecast/guide/standard.do'],['미국 기상청: 마이크로버스트가 생기는 과정','https://www.weather.gov/bmx/outreach_microbursts'],['미국 기상청: 다운버스트','https://www.weather.gov/spotterguide/downbursts'],['일본 기상청: 바람의 세기와 부는 모습(풍속별 피해표)','https://www.jma.go.jp/jma/kishou/know/yougo_hp/kazehyo.pdf']],docs:[['sonagi','소나기(황순원)'],['beaufort-scale','보퍼트 풍력 계급']]};
