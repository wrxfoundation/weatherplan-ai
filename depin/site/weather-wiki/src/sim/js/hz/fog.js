// 짙은 안개. 보이는 거리보다 멈추는 거리가 길면 앞차를 들이받는다
import{clamp,lerp,smooth,RZ,coast}from'../world.js';
// 멈추는 데 필요한 거리(m): 호주 퀸즐랜드주 표. [시속, 마른 길, 젖은 길]
const STOP=[[0,0,0],[50,35,41],[80,69,85],[100,98,122]],stop=(v,wet)=>{for(let i=1;i<STOP.length;i++)if(v<=STOP[i][0]){const a=STOP[i-1],b=STOP[i],t=(v-a[0])/(b[0]-a[0]);return lerp(a[1+wet],b[1+wet],t)}return STOP[3][1+wet]};
const Z=RZ[0]+2.6,N=9,X0=-384,STOPX=-64;
export default{id:'fog',g:'sky',name:'짙은 안개',go:'안개 부르기',water:false,after:'fog',tools:['clear'],
 opts:[{k:'vis',n:'보이는 거리',type:'range',min:30,max:1000,step:10,def:60,val:v=>[v,'m'],note:v=>v<200?'도로에서는 200m 아래를 「위험」으로 봅니다.':v<500?'도로에서는 200~500m를 「주의」로 봅니다.':'1km 앞이 보이지 않으면 안개라고 합니다.'},{k:'v',n:'차의 빠르기',type:'range',min:30,max:100,step:5,def:80,val:v=>[v,'km/h'],note:v=>'앞이 100m도 보이지 않으면 제한 속도의 절반으로 줄여야 합니다.'},{k:'wet',n:'길',type:'seg',def:1,list:[[0,'마름'],[1,'젖음']]}],
 len:()=>46,gauge:{max:200,unit:'m',marks:[[0],[50],[100,'절반',1],[200]]},
 shots:[[0,[-420,120,260],[-120,10,20],3],[8,[-214,12,72],[-168,3,57],4],[16,[-40,15,72],[-80,5,56],6],[31,[-104,17,76],[-78,5,56],6]],
 start(E){const c=E.city,{o,d}=E,V=o.v/3.6;d.need=stop(o.v,o.wet);d.acc=V*V/2/Math.max(4,d.need-V*1.5);d.crash=0;d.hitV=0;
  // 앞길 한 차로를 비우고 차 아홉 대를 보낸다. 맨 앞차는 다리 위에 고장 나 멈춰 있고, 나머지는 1.3초 남짓한 사이를 두고 달려온다
  for(const k of c.cars)if(k.b&&k.type!=='container'&&Math.abs(k.z-Z)<2.4){k.b.remove(k);k.b=null}c.cars=c.cars.filter(k=>k.b);const own=[],t0=11-(STOPX-X0-d.need)/V;let at=t0;
  for(let i=0;i<N;i++){const t=i===4?'bus':'car',it={type:t,x:i?X0+V*Math.max(0,-at):STOPX,z:Z+(i%2?.25:-.2),y:i&&at>0?-60:0,ry:0,wall:c.cars[i*7+3].wall,seed:(i*.37)%1,held:1,v:i?V:0,at:i?at:0,stop:i?0:1,L:t==='bus'?11:4.6};at+=i?1.3+((i===3||i===4?7.8:4.6)+1)/V:0;if(c.B[t].add(it)){c.cars.push(it);own.push(it)}}d.own=own;E.view.sky('fog',4)},
 step(E){const{o,d,fx,U,T,dt,city,view}=E,q=smooth(0,7,T),V=o.v/3.6;
  // 화면의 흐림을 보이는 거리에 맞춘다(하늘 fog 의 바탕은 420m)
  view.mood({haze:lerp(.4,clamp(420/o.vis*.62,.4,5),q),dim:1});U.wet.value=lerp(U.wet.value,o.wet?.8:0,dt*.5);U.ws.value=1;U.wind.value.set(1,0);U.wave.value=lerp(U.wave.value,.12,dt);
  if(Math.random()<dt*4){const t=view.ctl.target,x=t.x+(Math.random()-.5)*240,z=t.z+(Math.random()-.5)*200;fx.puff({x,y:Math.max(0,city.y(x,z))+5,z,vx:1.4,s:44,g:2,l:9,a:.12*q,c:[.78,.8,.82],up:0,dr:.1})}
  // 안개 속에서 멈췄거나 느려진 차가 보이는 거리 안에 들어와야 알아차리고, 1.5초 뒤에 브레이크가 듣는다
  const n=Math.max(1,Math.ceil(dt/.02)),h=dt/n;for(let s=0;s<n;s++)for(let i=1;i<d.own.length;i++){const c=d.own[i];if(c.stop||T<c.at)continue;const lead=d.own[i-1],gap=lead.x-c.x-(lead.L+c.L)/2;
    if(c.see===undefined)for(let j=i-1;j>=0;j--){const f=d.own[j],g=f.x-c.x-(f.L+c.L)/2;if(g>o.vis)break;if(f.v<c.v-1.5&&(j===i-1&&j>0||g-13*(i-j-1)<d.need*1.1+4)){c.see=T;break}}
    if(c.see!==undefined&&T-c.see>1.5&&c.v>0)c.v=Math.max(0,c.v-d.acc*h);
    if(gap<.2&&c.v>lead.v+.4){const dv=c.v-lead.v;d.hitV=Math.max(d.hitV,dv);d.crash++;c.hit=lead.hit=1;E.shake=Math.max(E.shake,Math.min(.8,dv*.05));city.boom=Math.max(city.boom||0,Math.min(2,.4+dv*.07));for(let j=0;j<5;j++)fx.dust((c.x+lead.x)/2,c.y+1,c.z,1,.7,[.6,.6,.6],1.4);
      if(!lead.slid){lead.slid=1;lead.push=Math.min(5,dv*.22)}if(!lead.stop)lead.v=(c.v+lead.v)/2;c.v=0;c.stop=1;c.ry=(c.seed-.5)*Math.min(1.5,dv*.085);c.rx=0;c.rz=-Math.min(.12,dv*.006);c.z+=(c.seed-.5)*Math.min(2.4,dv*.13)}
    else if(c.v<=0&&c.see!==undefined)c.stop=1;c.x+=c.v*h}
  for(const c of d.own){if(c.push>0){const m=Math.min(c.push,dt*6);c.push-=m;c.x+=m}const g=city.y(c.x,c.z)+.06;d.by??=Math.max(city.y(-104,RZ[0]),city.y(20,RZ[0]))+2.75;c.y=T<c.at?-60:lerp(g,d.by,smooth(-116,-103,c.x));c.b.place(c)}
  for(const c of d.own)if(c.hit&&Math.random()<dt*1.3&&T-(c.see||T)<20)fx.puff({x:c.x+2,y:c.y+1.4,z:c.z,vy:1.1,s:1.6,g:1.3,l:3,a:.3,c:[.66,.67,.68],up:.3});
  if(T>1)E.say('땅 가까운 공기가 식어 물방울이 맺힙니다',`보이는 거리 ${o.vis}m. 1km 앞이 보이지 않으면 안개라고 합니다`);if(T>9)E.say(`시속 ${o.v}km로 달리는 차가 멈추려면 약 ${Math.round(d.need)}m가 필요합니다`,o.vis<d.need?`그런데 ${o.vis}m 앞까지만 보입니다`:`${o.vis}m 앞까지 보이니 멈출 거리가 남습니다`);if(d.crash)E.say('앞차를 보았을 때는 이미 늦었습니다',`부딪힐 때의 빠르기는 시속 약 ${Math.round(d.hitV*3.6)}km였습니다`);else if(d.own.every(c=>c.stop)&&T>12)E.say('모두 부딪히지 않고 멈췄습니다','보이는 거리 안에서 멈출 수 있는 빠르기로 달렸기 때문입니다');
  return{wind:1.5,dir:[1,0],mode:'fog',water:false}},
 read(E,r){const o=E.o,d=E.d;return[Math.min(200,o.vis),[['멈추는 데 필요한 거리',Math.round(d.need),'m',d.need>o.vis?'hot':''],['추돌',d.crash,'번',d.crash?'hot':''],['부딪힐 때 빠르기',Math.round(d.hitV*3.6),'km/h']]]},
 end(E,r){const o=E.o,d=E.d;return{label:`보이는 거리 ${o.vis}m · 시속 ${o.v}km · ${o.wet?'젖은':'마른'} 길`,head:d.crash?`차 <span class="nb">${d.crash+1}대가</span> 잇달아 부딪혔습니다`:'한 대도 부딪히지 않았습니다',rows:[['추돌',d.crash,'번'],['부딪힐 때 빠르기',Math.round(d.hitV*3.6),'km/h'],['멈추는 데 필요한 거리',Math.round(d.need),'m'],['보이는 거리',o.vis,'m',1]],sum:'얼마나 달려야 안전할까',unit:'m',parts:[['보이는 거리',o.vis],['멈추는 데 필요한 거리',d.need]],why:['멈추는 거리는 위험을 알아차리는 동안 달린 거리와, 브레이크를 밟은 뒤 미끄러진 거리를 더한 값입니다. 빠르기가 두 배가 되면 미끄러지는 거리는 네 배쯤으로 늘어납니다.','안개등을 켜고 앞차와의 거리를 넉넉히 벌립니다. 앞차가 보이지 않는다고 해서 길이 빈 것은 아닙니다.'],next:'빠르기를 절반으로 줄여 다시 달리기',tryIt:()=>{o.v=Math.max(30,Math.round(o.v/10)*5)}}},
 note:[['안개','멈추는 거리는 자료에 있는 시속 50 · 80 · 100km의 값을 이어서 셈했습니다. 차 사이의 거리와 차가 멈춘 까닭은 이 체험에서 정한 것입니다.'],['사람','차 안에 사람이 없는 것으로 그렸습니다.']],
 src:[['기상청: 안개의 뜻','https://www.kma.go.kr/down/e-learning/hands/hands_36.pdf'],['기상청: 도로 위 보이는 거리의 단계','https://www.kma.go.kr/kma/flexer/html/press/2023/12/22/ATC202312221102153_fb4188b0-7e0c-4b59-983f-19393ebbdf9d.hwp.files/Sections1.html'],['시정에 따른 감속 규정을 다룬 논문','https://koreascience.kr/article/JAKO202225753356667.pdf'],['호주 퀸즐랜드주: 빠르기와 멈추는 거리','https://www.qld.gov.au/transport/safety/road-safety/driving-safely/stopping-distances/graph']],
 docs:[['mujin-fog','무진의 안개(무진기행)'],['great-smog-1952','런던 스모그 1952']]};
