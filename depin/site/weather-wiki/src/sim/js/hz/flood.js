// 집중호우와 홍수. 빗물이 빠지는 양보다 많이 오면 낮은 곳부터 고이고, 강이 둑을 넘는다
import{clamp,lerp,smooth,riverX}from'../world.js';import{one}from'../fmt.js';
const LEN=66;
// 도시의 하수도가 한 시간에 빼내는 비(mm)는 이 체험에서 정한 값
const DRAIN=30,word=v=>v<30?'세찬 비':v<50?'도로가 강처럼 변하는 비':v<80?'앞이 보이지 않는 비':'숨이 막힐 듯한 비';
export default{id:'flood',g:'water',name:'홍수',go:'비 퍼붓기',sea:1,rate:9,tools:['pond','wall3','wall5','forest','shelter','house','apt','clear'],
 opts:[{k:'mm',n:'한 시간에 내리는 비',type:'range',min:20,max:150,step:5,def:90,val:v=>[v,'mm'],note:v=>word(v)+(v<50?'입니다.':'입니다. 차를 모는 것은 위험합니다.')},{k:'h',n:'이어지는 시간',type:'seg',def:3,list:[[1,'1시간'],[3,'3시간'],[6,'6시간']]}],
 len:()=>LEN,gauge:{max:160,unit:'mm/h',marks:[[0],[30],[50],[80,'위험',1],[120],[160]]},
 shots:[[0,[-420,260,430],[-30,0,-10],3],[12,[-150,34,210],[-60,4,40],5],[26,[-40,120,300],[-90,0,-50],6],[40,[-350,60,120],[-230,3,-60],6],[54,[-360,300,430],[-30,0,-40],6]],
 start(E){E.view.sky('storm',5);E.pk.riv=0;E.d.sum=0;const w=E.w;w.froth=.3;for(let k=0;k<w.n.length;k++)if(!w.land[k]&&w.b[k]>-6)w.n[k]=.075},
 step(E){const{o,w,U,view,fx,dt,T,d}=E,q=smooth(1,9,T)*(1-smooth(44,56,T)),mm=o.mm*q*(.86+.14*Math.sin(T*.9)),k=o.h*3600/(46*9);d.mm=mm;d.sum+=mm*dt/46*o.h;d.hr=T/46*o.h;
  // 비를 그대로 넣고, 산에서 모인 물은 강으로 온다. 모이는 넓이는 이 체험에서 정한 값
  d.run=lerp(d.run||0,mm,1-Math.exp(-dt/6));w.rain=mm/3.6e6*k;w.drain=DRAIN/3.6e6*k;w.soak=.15;w.inflow=45+d.run*(16+o.h*4);w.inc=0;
  view.mood({haze:1+clamp(mm/70)*1.2,dim:1-clamp(mm/140)*.14});U.wind.value.set(5,-4);U.ws.value=6;U.wave.value=.4;U.wet.value=Math.min(1,U.wet.value+dt*mm*.003);fx.fall(0,clamp(mm/75),4,-46,-3);if(mm>50&&Math.random()<dt*.12)fx.sheet(.45);
  const z=-20,i=E.w.at(riverX(z),z);d.riv=w.h[i];E.pk.riv=Math.max(E.pk.riv,d.riv);
  if(T>1)E.say(`한 시간에 ${o.mm}mm. ${word(o.mm)}입니다`,o.mm<30?'와이퍼를 빨리 움직여도 앞이 잘 보이지 않습니다':'시간당 30mm를 넘으면 하수도로 다 빠지지 못합니다');if(T>16)E.say(d.riv>4.2?'강이 둑을 넘기 시작합니다':'산에 내린 비가 강으로 모입니다','비가 그친 뒤에도 물은 한동안 더 불어납니다');if(T>28)E.say('물이 30cm만 되어도 흐름이 빠르면 차가 떠내려갑니다','지하실 문은 앞에 물이 26cm만 차도 바깥으로 열리지 않을 수 있습니다');if(T>45)E.say('비가 잦아듭니다','낮은 곳의 물은 천천히 빠집니다');
  return{wind:6,dir:[5,-4],rain:mm,mode:'flood',muddy:.6,surf:clamp((d.riv-2)/6)*.8}},
 read(E,r){return[E.d.mm||0,[['지금까지 내린 비',Math.round(E.d.sum),'mm'],['강물 깊이',one(E.d.riv||0),'m',E.d.riv>4.5?'hot':''],['잠긴 땅',Math.round(r.area*100),'%'],['떠내려간 차',r.car,'대'],['무너진 건물',r.gone,'채','opt']]]},
 end(E,r){const o=E.o,all=E.d.sum,dr=Math.min(all,DRAIN*o.h);return{label:`시간당 ${o.mm}mm · ${o.h}시간${E.tideName} · 모두 ${Math.round(all)}mm`,rows:['area','deep',['물이 든 건물',r.wet,'채'],'gone','part','dark','car','tree','pole'],sum:'내린 비는 어디로 갔을까',unit:'mm',parts:[['하수도로 빠진 몫(많아야)',dr],['땅에 남거나 강으로 간 몫',Math.max(0,all-dr)]],why:['땅이 포장된 도시에서는 빗물이 스며들지 못하고 한꺼번에 낮은 곳으로 모입니다.','만조와 겹치면 강물이 바다로 잘 빠지지 못해 더 높아집니다.'],next:'낮은 곳에 저류지를 파고 다시 해 보기',tool:'pond'}},
 note:[['홍수','몇 시간의 비를 46초로 줄였습니다. 하수도가 한 시간에 30mm를 빼낸다는 것과 산에서 강으로 모이는 물의 양은 이 체험에서 정한 값입니다.']],
 src:[['기상청: 특보 발표 기준(호우)','https://www.weather.go.kr/w/forecast/guide/standard.do'],['일본 기상청: 비의 세기와 내리는 모습','https://www.jma.go.jp/jma/kishou/know/yougo_hp/amehyo.html'],['일본 국토교통성: 지하 공간에서 빠져나올 수 있는 물 깊이','https://www.mlit.go.jp/river/basic_info/jigyo_keikaku/saigai/tisiki/chika/pdf/g-11_g-14.pdf'],['미국 기상청: 물에 잠긴 길과 자동차','https://www.weather.gov/safety/flood-turn-around-dont-drown'],['정책브리핑: 집중호우 때 대처','https://m.korea.kr/news/policyNewsView.do?newsId=148875496']],
 docs:[['great-flood-1925','을축년 대홍수(1925)'],['hourly-rain-record','군산 한 시간 152.2mm(2025)'],['rusa-gangneung-870mm','태풍 루사와 강릉 870.5mm(2002)']]};
