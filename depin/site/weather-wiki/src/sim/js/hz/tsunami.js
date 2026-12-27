// 쓰나미. 날씨가 아니라 지진이 일으키지만, 폭풍해일과 견주어 보라고 함께 둔다
import{tsunami,tsEnd,TS,waveSpeed}from'../storm.js';import{one}from'../fmt.js';
// 부두에서 잰 높이 → 바깥에서 넣을 물결. tools/check-sim.mjs 로 맞춘 값
const FIT=[[0,0],[.7,.25],[1.37,.5],[2.67,1],[4.61,2],[6.3,3],[7.86,4],[10.65,6]],amp=h=>{for(let i=1;i<FIT.length;i++)if(h<=FIT[i][0]){const[a,b]=FIT[i-1],[c,d]=FIT[i];return b+(h-a)/(c-a)*(d-b)}return 6};
export default{id:'tsunami',g:'water',name:'쓰나미',go:'쓰나미 일으키기',sea:1,rate:9,sub:'날씨가 아니라 바다 밑 지진이 일으키는 재난입니다. 폭풍해일과 견주어 보세요.',tools:['wall3','wall5','wall8','forest','gate','shelter','house','apt','clear'],
 opts:[{k:'high',n:'부두에 닿는 높이',type:'range',min:.5,max:10,step:.5,def:5,val:v=>[one(v),'m'],note:v=>v<1?'0.5m부터 지진해일주의보가 나옵니다.':v<2?'1m부터 지진해일경보가 나옵니다. 나무로 지은 집은 1m쯤 잠기면 부서지기 시작합니다.':v<5?'나무로 지은 집은 2m쯤 잠기면 완전히 부서집니다.':v<8?'철근 콘크리트 건물도 5m부터는 안심할 수 없습니다.':'8m면 바닷가 숲이 힘을 쓰지 못하고, 묶어 둔 고기잡이배도 거의 다 부서집니다.'},{k:'draw',n:'첫 움직임',type:'seg',def:1,list:[[1,'물이 먼저 빠짐'],[0,'바로 밀려옴']]}],
 len:o=>tsEnd(o.draw)/9,gauge:{max:12,unit:'m',marks:[[0],[1,'경보'],[2,'집',1],[5],[8,'숲'],[12]]},
 shots:o=>o.draw?[[0,[-520,210,60],[60,0,330],3.5],[7,[-250,26,30],[-150,2,190],4],[15,[-380,120,160],[40,0,190],5],[23,[-430,230,430],[10,0,10],6],[42,[330,60,300],[80,4,20],6],[62,[-330,330,500],[0,0,-20],7]]:[[0,[-520,210,60],[60,0,330],3.5],[8,[-380,120,160],[40,0,190],5],[16,[-430,230,430],[10,0,10],6],[38,[330,60,300],[80,4,20],6],[60,[-330,330,500],[0,0,-20],7]],
 start(E){E.A=amp(E.o.high);E.gate(true);E.view.sky('fair',5)},
 step(E){const{o,w,A}=E,f=s=>tsunami(A,o.draw,s);w.inc=f(E.s);w.inflow=45;E.view.pushFar(d=>f(E.s-d/15)*1.05);E.U.wave.value=.28;E.U.wind.value.set(2,-3);E.U.ws.value=4;const T0=TS.lead+(o.draw?72:18),T=E.s;
  if(E.T>.6)E.say('먼바다에서 큰 지진이 났습니다',`바다가 깊을수록 빨리 옵니다. 깊이 4,000m에서 시속 약 ${Math.round(waveSpeed(4000)/10)*10}km, 10m에서 시속 약 ${Math.round(waveSpeed(10))}km`);if(o.draw&&T>TS.lead+22)E.say('바닷물이 멀리 물러납니다','물이 갑자기 빠지면 바로 높은 곳으로 가야 합니다. 물이 빠지지 않고 바로 밀려오는 쓰나미도 있습니다');if(T>T0+24)E.say('물이 밀려옵니다. 파도가 아니라 바다 전체가 높아집니다','바람이 일으킨 파도와 달리 물결 하나가 수 km에서 수백 km에 이릅니다');
  if(T>T0+150)E.say('물이 빠지면서 부서진 것들을 바다로 끌고 갑니다','빠지는 힘도 오래 이어집니다');if(T>T0+TS.period+20)E.say('두 번째 물결입니다','첫 물결보다 뒤에 오는 물결이 더 높을 수 있습니다. 경보가 풀릴 때까지 돌아가지 않습니다');return{wind:4,dir:[0,-1],mode:'tsunami',muddy:.55,surf:Math.abs(w.inc)*.3}},
 read(E,r){return[Math.max(0,E.g),[['가장 높았던 때','+'+one(Math.max(0,E.pk.sea)),'m'],['잠긴 땅',Math.round(r.area*100),'%'],['무너진 건물',r.gone,'채'],['떠내려간 차와 배',r.car+r.boat,'','opt']]]},
 end(E,r){const{o}=E,walls=E.city.user.filter(u=>u.t==='wall').length,why=['물이 얕아지면 앞쪽이 느려지고 뒤쪽이 따라붙어 물결이 높아집니다. 만처럼 좁아지는 곳에서는 더 모입니다.',walls>8?'벽은 물을 막거나 늦추지만, 넘어온 물은 벽 안에 오래 고입니다. 낮은 곳과 열린 끝이 어디였는지 살펴보세요.':'강을 따라 물이 깊숙이 들어왔습니다. 강가와 낮은 땅이 먼저 잠깁니다.'],low=E.evac<.75;
  return{label:`부두 높이 ${one(o.high)}m 쓰나미 · ${o.draw?'물이 먼저 빠짐':'바로 밀려옴'}${E.tideName}`,rows:['area','deep','gone','part','dark','tree','pole','car','boat','evac'],sum:'바다는 왜 이만큼 높아졌을까',unit:'m',parts:[['먼바다의 물결',E.A],['만에서 커진 몫',Math.max(0,E.pk.sea-E.tide-E.A)],['물때',E.tide]],why,next:low?'대피탑을 놓고 다시 해 보기':'방조벽과 숲을 놓고 다시 해 보기',tool:low?'shelter':'wall5'}},
 note:[['쓰나미','실제 물결은 산에서 산까지 10분이 넘게 걸리는 일이 많습니다. 여기서는 4분쯤으로 줄이고 다시 9배 빠르게 보여 줍니다.']],
 src:[['일본 기상청: 지진해일 자주 묻는 질문. 물 깊이와 피해의 관계(슈토 1993 고침), 바람 물결과 다른 점','https://www.jma.go.jp/jma/kishou/know/faq/faq26.html'],
  ['일본 기상청: 지진해일이 생기고 퍼지는 원리','https://www.jma.go.jp/jma/kishou/know/jishin/tsunami/generation.html'],
  ['기상청: 우리나라 지진해일 사례','https://www.weather.go.kr/w/tsunami/archive/korea.do'],
  ['기상청: 지진해일 특보 기준(주의보 0.5m, 경보 1m)','https://www.weather.go.kr/eqk_pub/data/file/contents/earthQuakeMaterial.pdf'],
  ['Suppasri 외(2013): 2011년 동일본 지진해일의 건물 피해','https://link.springer.com/article/10.1007/s11069-012-0487-8'],
  ['홋카이도 임업시험장: 바닷가 숲이 지진해일의 힘을 줄이는 정도','https://www.hro.or.jp/upload/3411/kbousairin.pdf']],
 docs:[['krakatoa-1883','크라카토아 1883: 화산이 일으킨 쓰나미'],['bhola-1970','볼라 1970: 해일이 덮친 삼각주']]};
