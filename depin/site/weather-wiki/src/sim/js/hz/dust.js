// 황사와 모래폭풍. 황사는 멀리서 떠 와 뿌옇게 가라앉고, 모래폭풍은 벽처럼 밀려온다
import{clamp,lerp,smooth,height}from'../world.js';
const SP=15; // 모래벽이 화면에서 나아가는 빠르기(m/s)
export default{id:'dust',g:'sky',name:'황사',go:'먼지 몰고 오기',water:false,after:'fair',tools:['forest','roof','house','clear'],
 opts:[{k:'kind',n:'갈래',type:'seg',def:1,list:[[0,'황사'],[1,'모래폭풍']]},{k:'pm',n:'미세먼지(PM10)',type:'range',min:100,max:3000,step:50,def:1500,val:v=>[v.toLocaleString('ko-KR'),'㎍/㎥'],note:v=>v<=150?'81부터 「나쁨」입니다.':v<800?'151부터 「매우 나쁨」입니다.':'800이 두 시간 넘게 이어지면 황사경보가 나옵니다.'}],
 len:()=>54,gauge:{max:3000,unit:'㎍/㎥',marks:[[0],[800,'경보',1],[2000],[3000]]},
 shots:o=>o.kind?[[0,[330,42,330],[-420,90,-40],3],[12,[70,58,270],[-260,45,-60],6],[24,[-120,24,150],[-250,8,-20],5],[37,[-300,220,430],[10,10,-40],6]]:[[0,[-470,300,560],[-10,0,20],3],[14,[-226,40,250],[-60,30,-60],6],[28,[330,70,330],[40,30,-60],6],[42,[-330,250,430],[10,10,-30],6]],
 start(E){Object.assign(E.d,{x:-1050,now:30});E.pk.wind=0;E.view.sky(E.o.kind?'hot':'fair',4)},
 step(E){const{o,d,fx,U,T,dt,city,view}=E,k=clamp(o.pm/3000),wall=!!o.kind;d.x=-900+T*SP*2.9;
  const cam=view.ctl.target.x*.35+view.cam.position.x*.65,over=wall?smooth(-60,130,d.x-cam):smooth(4,26,T),fade=1-smooth(44,54,T),q=over*fade;d.q=q;d.now=lerp(30,o.pm,q);
  if(wall?d.x>-420:T>3)view.sky('dust',wall?5:9);view.mood({haze:lerp(.5,wall?1.1+k*1.5:.7+k*1.2,q),dim:lerp(1,.86,q),sun:1-q*.4});const w=wall?27*smooth(-40,60,d.x-cam)*fade:9;d.w=w;E.pk.wind=Math.max(E.pk.wind,wall&&d.x>-300?27:9);
  U.ws.value=5+w*.7;U.wind.value.set(6+w*.35,2);U.wave.value=lerp(U.wave.value,.3+w*.035,dt);U.dry.value=Math.min(.42,U.dry.value+dt*.02);U.leaf.value.set(lerp(1,1.12,q*.7),lerp(1,.98,q),lerp(1,.68,q));fx.fall(3,q*(.25+k*.6),w*1.2,-3,3,1);
  // 벽: 굵은 먼지 덩이가 줄지어 말려 올라온다
  if(wall&&d.x<640)for(let i=0;i<4;i++)if(Math.random()<dt*26){const z=lerp(-620,520,Math.random()),up=i<2?Math.random()*.12:Math.random()**1.3,x=d.x-up*70+(Math.random()-.5)*50,y=Math.max(0,height(x,z));fx.puff({x,y:y+6+up*230,z,vx:SP*2.6,vy:3+Math.random()*7,vz:(Math.random()-.5)*6,s:52+up*46+Math.random()*30,g:7,l:4.2+Math.random()*1.6,a:.55*clamp(1.3-up*.5),c:[lerp(.5,.66,up),lerp(.35,.48,up),lerp(.19,.28,up)],up:.6,dr:0,gy:y-20,imp:1})}
  const at=(x,z)=>{const g=city.user.length?city.trees.some(t=>t.grove&&t.x<x&&x-t.x<60&&Math.abs(t.z-z)<16&&!t.down):0;return[(wall?27*smooth(0,60,d.x-x)*fade:9)*(g?.62:1),1,.2]};
  if(T>1)E.say(wall?'서쪽에서 먼지벽이 다가옵니다':'먼 사막에서 떠오른 먼지가 바람을 타고 옵니다',wall?'소나기구름에서 쏟아진 찬 바람이 마른 흙을 밀어 올려 생깁니다. 높이가 3km에 이르기도 합니다':'해가 뿌옇게 보이고 하늘이 누렇게 바뀝니다');if(wall&&d.x>cam-90)E.say('몇 분 만에 앞이 보이지 않습니다','차를 몰고 있다면 길 밖에 세우고 모든 등을 끕니다. 뒤차가 불빛을 따라오다 부딪히는 일을 막기 위해서입니다');if(q>.75)E.say(`미세먼지가 ${o.pm.toLocaleString('ko-KR')}㎍/㎥까지 올랐습니다`,o.pm>=800?'황사경보가 나오는 짙기입니다. 창문을 닫고 밖에 나가지 않습니다':'밖에 나갈 때는 마스크를 씁니다');if(T>45)E.say('먼지가 옅어집니다','가라앉은 먼지는 물을 뿌려 닦아 냅니다');
  return{wind:Math.max(5,w),dir:[1,.2],mode:'dust',water:false,...(wall&&{at})}},
 rest(E,dt){E.fx.rain.amt.value*=.97},
 read(E,r){const v=Math.round(5e5/Math.max(60,E.d.now)/50)*50;return[E.d.now,[['바람',Math.round(E.d.w||0),'m/s'],['보이는 거리(어림)',v>=5000?'5,000 넘음':v.toLocaleString('ko-KR'),'m',v<800?'hot':''],['쓰러진 나무',r.tree,'그루'],['일부 부서진 건물',r.part,'채','opt']]]},
 end(E,r){const o=E.o;return{label:`${o.kind?'모래폭풍':'황사'} · 미세먼지 ${o.pm.toLocaleString('ko-KR')}㎍/㎥`,head:r.gone?'':r.part?`건물 <span class="nb">${r.part}채가</span> 부서졌습니다`:'건물은 그대로지만 도시가 먼지에 덮였습니다',rows:['gone','part','roof','dark','tree','pole'],sum:'미세먼지는 얼마나 짙었을까',unit:'㎍',parts:[['「매우 나쁨」의 시작',151],['황사경보',800],['이번',o.pm]],why:[o.kind?'모래폭풍은 짧고 거셉니다. 바람이 함께 불어 지붕과 나무가 상합니다.':'황사는 부수는 힘은 약하지만 오래 떠 있고 넓게 퍼집니다. 다치는 것은 건물보다 숨 쉬는 일입니다.','먼지가 떠오르는 곳의 땅이 젖어 있거나 풀이 덮여 있으면 같은 바람에도 먼지가 적습니다.'],next:o.kind?'황사로 바꿔 견주기':'모래폭풍으로 바꿔 견주기',tryIt:()=>{o.kind=o.kind?0:1}}},
 note:[['보이는 거리','미세먼지가 짙을수록 짧아진다고 두고 어림한 값입니다. 실제로는 습도와 알갱이 크기에 따라 다릅니다.'],['모래폭풍','시속 97km의 바람을 그대로 썼지만, 높이 3km에 이르는 벽을 도시에 맞춰 낮게 그렸습니다. 우리나라에서는 보기 어려운 재난입니다.']],
 src:[['기상청: 특보 발표 기준(황사)','https://www.weather.go.kr/w/forecast/guide/standard.do'],['에어코리아: 미세먼지 등급','https://www.airkorea.or.kr/web/khaiInfo?pMENU_NO=129'],['미국 기상청: 먼지폭풍 때 운전','https://www.weather.gov/safety/wind-dust-storm'],['미국 해양대기청: 하부브','https://www.noaa.gov/stories/haboobs-phenomena-with-unusual-name-is-no-joke']],docs:[['black-sunday-1935','블랙 선데이 1935']]};
