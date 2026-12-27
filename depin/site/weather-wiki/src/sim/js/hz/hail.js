// 우박. 클수록 빨리 떨어지고, 크기에 따라 부서지는 것이 달라진다
import{clamp,lerp}from'../world.js';import{one}from'../fmt.js';
// 크기(cm) → 떨어지는 빠르기(시속 km). 미국 국립강한폭풍연구소의 범위에서 가운데 값
const FALL=[[.5,14],[2.5,40],[4.4,64],[5.1,71],[10,116]],spd=c=>{for(let i=1;i<FALL.length;i++)if(c<=FALL[i][0]){const[a,b]=FALL[i-1],[x,y]=FALL[i];return lerp(b,y,(c-a)/(x-a))}return 116};
const what=c=>c<1?'콩알':c<2?'구슬':c<3?'밤':c<4.6?'탁구공':c<6?'달걀':c<8?'야구공':'자몽';
export default{id:'hail',g:'sky',name:'우박',go:'우박 쏟기',water:false,after:'fair',tools:['net','house','clear'],
 opts:[{k:'cm',n:'우박 지름',type:'range',min:.5,max:10,step:.5,def:5.5,head:v=>what(v)+'만 함',val:v=>[one(v),'cm'],note:v=>v<2.5?'지름 5mm가 넘는 얼음덩어리를 우박이라고 합니다.':v<3.8?'2.5cm부터는 심한 우박으로 봅니다.':v<5?'차와 양철 지붕이 찌그러지는 크기입니다.':v<7.6?'차 유리에 금이 가는 크기입니다.':'지붕을 뚫을 수 있는 크기입니다.'},{k:'min',n:'얼마나 쏟아지나',type:'seg',def:2,list:[[1,'잠깐'],[2,'보통'],[3,'오래']]}],
 len:()=>44,gauge:{max:120,unit:'km/h',marks:[[0],[40,'2.5cm'],[64,'차'],[71,'유리',1],[120]]},
 shots:[[0,[-400,190,390],[-10,30,-60],3],[9,[-60,26,120],[60,8,-60],5],[20,[270,34,-110],[345,4,-190],5],[31,[-330,240,400],[20,10,-40],6]],
 start(E){Object.assign(E.d,{v:spd(E.o.cm),car:0,panes:0,q:0});E.view.sky('cell',4)},
 step(E){const{o,d,fx,U,T,dt,city,view}=E,k=clamp((T-5)/3)*clamp((36-T)/5),v=d.v/3.6;E.d.k=k;view.mood({haze:1+k*.5,dim:.94});U.ws.value=6;U.wind.value.set(5,3);U.wet.value=Math.min(.8,U.wet.value+dt*k*.05);U.snow.value=Math.min(.02+o.min*.017,U.snow.value+dt*k*(.002+o.cm*.0005)*o.min);U.leaf.value.setScalar(lerp(1,.8,clamp(d.q*.2)));
  fx.fall(2,k*(.35+.2*o.min),4,-Math.max(9,v*1.25),3,clamp(.6+o.cm*.22,.6,2.8));d.q+=dt*k*o.min*.12;
  // 한 장면에 몇 채씩 맞았는지 본다. 오래 쏟아질수록 많은 건물이 맞는다
  if(k>.1){const n=Math.random()<dt*20?7:0;for(let i=0;i<n;i++){const b=city.blds[Math.random()*city.blds.length|0];if(!b||b.st===2||b.net||b.K.crane||b.type==='turbine')continue;const c=o.cm*(.75+Math.random()*.4),y=(b.b?.box[1][1]||5)+b.y;b.ht=(b.ht||0)+.1*o.min*Math.random();
     if(b.type==='green'&&c>1.8){city.hurt(b,clamp(b.ht*(c-1)*.55,.06,c>4.4&&b.ht>.6?1:.8),2,.3,.3,3,'hail')}else if(b.K.tile&&c>3.8){const L=clamp((c-3.4)*.05*Math.min(2,b.ht*3)+.05,.05,c>7.6?.52:.24);if(city.hurt(b,L,2,Math.random()-.5,Math.random()-.5,4,'hail'))b.roofOff=c>7.6?1:b.roofOff}else if(!b.K.tile&&c>7.2)city.hurt(b,.1,2,.3,.2,3,'hail');
     if(c>5&&b.x*7.3%1*(b.x<0?-1:1)<.16*(c-4.2)&&b.glass<.45&&Math.random()<.3){b.glass=Math.min(.45,b.glass+(c-4.5)*.05);b.b?.sync(b);d.panes++;if(Math.random()<.25)fx.dust(b.x+(Math.random()-.5)*10,y*.6,b.z+(Math.random()-.5)*10,1,.35,[.8,.85,.88],1.4)}}
   for(let i=0;i<(Math.random()<dt*16?4:0);i++){const c=city.cars[Math.random()*city.cars.length|0];if(c&&c.type!=='container'&&!c.dent&&o.cm*(.8+Math.random()*.35)>3.8){c.dent=1;d.car++}}
   if(o.cm>3)for(const t of city.trees)if(!t.torn&&Math.random()<dt*.04*o.cm){t.torn=1;t.tint=Math.max(0,(t.tint||.5)-.2);if(o.cm>6&&Math.random()<.12)city.fell(t,Math.random()*6.28)}
   // 바닥에서 튀는 얼음
   if(Math.random()<dt*40*k){const t=view.ctl.target,x=t.x+(Math.random()-.5)*150,z=t.z+(Math.random()-.5)*150;fx.puff({x,y:city.y(x,z)+.4,z,vy:3+v*.12,vx:(Math.random()-.5)*4,vz:(Math.random()-.5)*4,s:.9+o.cm*.12,g:2,l:.5,a:.5,c:[.9,.93,.96],up:-9})}E.shake=Math.max(E.shake,k*o.cm*.004)}
  if(T>1)E.say('소나기구름 안에서 얼음이 자랍니다','오르는 바람이 얼음 알갱이를 되풀이해 밀어 올리는 동안 물방울이 달라붙어 커집니다');if(T>8)E.say(`지름 ${one(o.cm)}cm, 시속 약 ${Math.round(d.v)}km로 떨어집니다`,'우박은 클수록 빨리 떨어집니다. 크기가 조금만 커져도 부서지는 것이 달라집니다');if(T>19)E.say(o.cm<2?'이 크기로는 건물이 부서지지 않습니다':o.cm<3.8?'비닐하우스와 농작물이 먼저 다칩니다':o.cm<7.6?'차가 찌그러지고 유리가 깨집니다':'지붕이 뚫리기 시작합니다','창문에서 떨어진 안쪽으로 들어갑니다');if(T>37)E.say('몇 분 만에 그쳤습니다','길에 쌓인 얼음은 미끄럽습니다');
  return{wind:6,dir:[5,3],rain:k*55,mode:'hail',water:false}},
 rest(E){E.fx.fall(2,0,0,-10,0,1)},
 read(E,r){return[E.d.k>.05?E.d.v*Math.min(1,E.d.k*2):0,[['망가진 비닐하우스',E.city.blds.filter(b=>b.type==='green'&&b.st).length,'동'],['찌그러진 차',E.d.car,'대',E.d.car?'hot':''],['유리창이 깨진 건물',r.glass,'채'],['지붕이 상한 건물',r.part+r.gone,'채','opt']]]},
 end(E,r){const o=E.o,G=E.city.blds.filter(b=>b.type==='green'),g=G.filter(b=>b.st).length;return{label:`지름 ${one(o.cm)}cm 우박 · ${['','잠깐','보통','오래'][o.min]}`,head:r.gone>1?'':g+E.d.car+r.part?`차 <span class="nb">${E.d.car}대가</span> 찌그러졌습니다`:'부서진 것이 거의 없습니다',rows:[['망가진 비닐하우스',g,'동'],['찌그러진 차',E.d.car,'대'],'glass','part','gone',['잎이 찢긴 나무',E.city.trees.filter(t=>t.torn).length,'그루']],sum:'크기마다 떨어지는 빠르기',unit:'km/h',parts:[['2.5cm',40],['4.4cm',64],[`이번 ${one(o.cm)}cm`,E.d.v]],why:['지름이 두 배가 되면 무게는 여덟 배가 됩니다. 떨어지는 빠르기까지 더해져 부딪히는 힘은 훨씬 크게 늘어납니다.',G.some(b=>b.net)?'그물을 씌운 비닐하우스는 얼음이 비닐에 닿지 않았습니다.':'그물을 씌우면 얼음이 비닐에 바로 닿지 않습니다.'],next:'비닐하우스에 그물을 씌우고 다시 해 보기',tool:'net'}},
 note:[['우박','떨어지는 빠르기는 자료에 적힌 범위의 가운데를 이은 값입니다. 크기마다 몇 채가 상하는지는 이 체험에서 정한 값입니다.']],
 src:[['기상청: 우박의 뜻','https://www.kma.go.kr/down/e-learning/hands/hands_34.pdf'],['미국 국립강한폭풍연구소: 우박의 크기와 떨어지는 빠르기','https://www.nssl.noaa.gov/education/svrwx101/hail/'],['미국 기상청 탬파베이: 우박 크기와 피해','https://www.weather.gov/tbw/ghwo-hail']],docs:[['ten-clouds','구름 10종']]};
