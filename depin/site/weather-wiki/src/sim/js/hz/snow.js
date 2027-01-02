// 폭설. 눈의 깊이보다 무게가 지붕을 무너뜨린다
import{TOOLS}from'../rules.js';import{NX,RX,RZ,LANDX,cx,cz,ix,iz,clamp,lerp,smooth}from'../world.js';import{TREE}from'../trees.js';import{line,run,wires,roofSnow,treeDown,powder,bareRoad}from'./ice.js';
const LEN=64,KG={1:3,0:1.5}; // 1cm 가 1㎡에 얹는 무게(kg): 습설 50cm 에 약 150kg, 건설 1m 에 약 150kg
const PLOW=16;
// 길의 칸과 제설차가 도는 길
const roads=()=>{const s=new Set;for(const z of RZ)for(let x=LANDX[0];x<LANDX[1];x+=6)if(x<-98||x>14)for(const o of[-3,3])s.add(iz(z+o)*NX+ix(x));for(const x of RX)for(let z=RZ[4];z<RZ[0];z+=6)for(const o of[-3,3])s.add(iz(z)*NX+ix(x+o));return s};
const loop=(x,z)=>{const L=x<-40?RX.slice(0,5):RX.slice(5),a=clamp(L.findIndex(v=>v>x)-1,0,L.length-3),X=L.slice(a,a+3),b=clamp(RZ.findIndex(v=>v<z)-1,0,RZ.length-3),Z=RZ.slice(b,b+3);return[[X[0],Z[0]],[X[2],Z[0]],[X[2],Z[1]],[X[0],Z[1]],[X[0],Z[2]],[X[2],Z[2]],[X[2],Z[1]],[X[1],Z[1]],[X[1],Z[0]],[X[1],Z[2]],[X[0],Z[2]]]};
export default{id:'snow',g:'cold',name:'폭설',go:'눈 내리기',water:false,tools:[...(TOOLS.prop?['prop']:[]),'plow','cable','house','apt','clear'],
 opts:[{k:'cm',n:'하루 동안 쌓이는 눈',type:'range',min:5,max:100,step:5,def:50,val:v=>[v,'cm'],note:v=>v<20?'하루에 5cm 넘게 쌓일 것 같으면 대설주의보가 나옵니다.':v<50?'하루에 20cm 넘게 쌓일 것 같으면 대설경보가 나옵니다.':'한 연구가 살펴본 비닐하우스 규격 셋은 쌓인 눈 41~55cm에 맞춰 설계되었습니다. 젖은 눈이면 더 얕아도 위험합니다.'},
  {k:'wet',n:'눈의 종류',type:'seg',def:1,list:[[1,'젖은 눈(습설)'],[0,'마른 눈(건설)']]}],
 len:()=>LEN,gauge:{max:100,unit:'cm',marks:[[0],[20,'경보',1],[50],[75],[100]]},
 shots:[[0,[-430,190,250],[-130,0,-90],3],[9,[-104,17,-124],[-152,1,-170],6],[27,[30,34,86],[92,6,24],5],[41,[-236,26,-20],[-190,4,-96],5],[52,[-330,210,300],[-40,0,-40],6]],
 start(E){const{d,city:c}=E;d.w=wires(E,{col:[.84,.88,.93],spikes:0});d.r=roofSnow(E);d.road=roads();d.clr=new Map;d.cm=0;
  // 지붕마다 견디는 무게(kg/㎡). 규격과 낡은 정도가 다 달라 이 체험에서 정한 값
  for(const b of c.blds){const s=b.seed;b.cap=(b.type==='green'?48+s*42:b.type==='warehouse'?105+s*160:b.K.c==='wood'?205+s*330:1e9)*(b.prop?1.9:1)}
  d.pl=c.user.filter(u=>u.t==='plow').map(u=>{const x=cx(u.i)+3,z=cz(u.j),it=c.B.bus.items.find(o=>Math.abs(o.x-x)<.1&&Math.abs(o.z-z)<.1);return{it,p:loop(x,z),i:0,k:0}}).filter(q=>q.it);
  E.view.sky('snow',6)},
 step(E){const{o,d,dt,U,fx,city:c,T}=E,r=o.wet?KG[1]:KG[0],p=T/LEN,cm=o.cm*smooth(-.08,.9,p),rate=clamp(1-Math.abs(p-.42)/.5)*clamp(o.cm/45,.35,1);d.cm=cm;const load=d.load=cm*r;E.pk.load=Math.max(E.pk.load||0,load);
  U.snow.value=1-Math.exp(-cm/26);const wx=o.wet?5:8,wz=-3;U.ws.value=o.wet?5:9;U.wind.value.set(wx,wz);E.view.mood({haze:1+rate*(o.cm>40?1.1:.5),sun:.8});fx.fall(1,.25+.75*rate,wx,o.wet?-7:-3.6,wz,o.wet?1.7:.9);
  d.w.thick.value=(o.wet?.001:.0003)*Math.min(cm,70);d.w.sag.value=(o.wet?.014:.003)*Math.min(cm,80);d.w.step();d.r.depth.value=cm*.0125;
  // 제설차: 길을 돌며 치우고, 치운 뒤에 또 쌓인다
  for(const q of d.pl){let go=PLOW*dt;while(go>0){const a=q.p[q.i],b=q.p[(q.i+1)%q.p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(q.k+go<l){q.k+=go;go=0}else{go-=l-q.k;q.k=0;q.i=(q.i+1)%q.p.length;continue}const t=q.k/l,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,it=q.it;it.x=x;it.z=z;it.y=c.y(x,z)+.1;it.ry=Math.atan2(-uz,ux);it.b.place(it);
    for(const e of[-3,3])for(const g of[-3,3]){const k=iz(z+uz*g+ux*e)*NX+ix(x+ux*g-uz*e);if(d.road.has(k))d.clr.set(k,cm)}
    if(cm>2&&Math.random()<dt*14)fx.puff({x:x+ux*6,y:it.y+.8,z:z+uz*6,vx:-uz*5+ux*4,vy:2.6,vz:ux*5+uz*4,s:2.4,g:3.4,l:1.3,a:.5,c:[.92,.95,1],up:-5,dr:.4})}}
  if((d.t=(d.t||0)+dt)>.25){d.t=0;if(d.pl.length)(d.bare??=bareRoad(E,d.road))(k=>d.clr.has(k)?clamp(1-(cm-d.clr.get(k))/14):0);
   for(const b of c.blds){if(b.st===2||load<b.cap*.72)continue;const wh=()=>powder(E,b.x,b.y+4,b.z,b.K.w*2,1.5);
    if(load>=b.cap&&(b.K.c!=='wood'||load>b.cap*1.45)){if(c.hurt(b,1,2,0,1,2,'snow')){wh();E.w.surface()}}else if(!b.lv||load>=b.cap*.86&&b.lv<2){b.lv=(b.lv||0)+1;if(c.hurt(b,b.lv>1?.4:.2,2,0,1,2,'snow')){b.roofOff=1;wh()}}}
   const P=line(load,[[40,0],[90,.05],[150,.12],[300,.34]])*(o.wet?1:.3);let n=0;for(const t of c.trees)if(!t.down&&n<7&&t.r<P*(t.k===TREE.pine?1.7:t.k===TREE.young?.7:1)){treeDown(E,t);n++}
   const Q=line(load,[[120,0],[300,.07]])*(o.wet?1:.2);for(const p of c.poles)if(!p.down&&p.r<Q)c.pole(p,p.seed<.5?0:Math.PI)}
  run(E);d.r.sweep();
  E.say(o.wet?'물기를 머금은 무거운 눈이 내립니다':'차고 가벼운 마른 눈이 내립니다',o.wet?'기온이 0도에 가까울 때 내리는 습설입니다. 50cm가 쌓이면 1㎡에 약 150kg이 얹힙니다':'건설은 1m가 쌓여야 1㎡에 약 150kg입니다. 습설은 그 두 배가 넘습니다');
  if(cm>8&&T>9)E.say('비닐하우스 위에 눈이 쌓입니다','규격 하나는 쌓인 눈 50cm를 1㎡에 약 50kg으로 셈해 설계했습니다');if(c.blds.some(b=>b.type==='green'&&b.st===2))E.say('비닐하우스가 눈 무게에 내려앉았습니다',`지금 지붕에는 1㎡에 약 ${Math.round(load/5)*5}kg이 얹혀 있습니다`);
  if(T>28&&c.blds.some(b=>b.type==='warehouse'&&b.st))E.say('기둥 사이가 넓은 창고 지붕이 휘어집니다','무거운 눈이 한곳에 몰리면 지붕이 크게 휘고 무너질 위험이 커집니다');if(T>41&&c.trees.some(t=>t.down))E.say('눈 덮인 나무가 전선 위로 쓰러집니다','2024년 11월 경기도에서도 쓰러진 나무가 전봇대를 덮쳐 정전이 났습니다');
  return{wind:o.wet?5:9,dir:[wx,wz],water:false}},
 rest(E,dt){run(E,dt);E.d.w.step();E.d.r.sweep()},
 read(E,r){const d=E.d;return[d.cm,[['지붕 위의 눈 무게',Math.round(d.load),'kg/㎡',d.load>50?'hot':''],['내린 시간',Math.round(E.p*24),'시간','opt'],['내려앉은 건물',r.gone,'채'],['쓰러진 나무',r.tree,'그루'],['전기 끊긴 건물',r.dark,'채']]]},
 end(E,r){const{o,d}=E;let ok=0;for(const k of d.road)if(d.clr.has(k)&&d.cm-d.clr.get(k)<14)ok++;const w=Math.round(E.pk.load);
  return{label:`하루 ${o.cm}cm ${o.wet?'습설':'건설'} · 지붕 1㎡에 약 ${w}kg`,head:r.gone?`지붕 <span class="nb">${r.gone}곳이</span> 눈 무게에 무너졌습니다`:'무너진 지붕은 없습니다',rows:['gone','part','dark','tree','pole',['제설차가 치워 둔 길',Math.round(ok/d.road.size*100),'%',1]],sum:'지붕은 얼마나 무거웠을까',unit:'kg',parts:[['설계가 셈한 눈',51],['이번에 쌓인 눈',w]],
   why:['두 값 모두 1㎡에 얹힌 무게입니다. 설계가 셈한 눈은 비닐하우스 규격 하나(쌓인 눈 50cm)의 값입니다.',o.wet?'같은 깊이라도 습설은 건설보다 두 배 넘게 무겁습니다. 그래서 깊이만 보고 안심할 수 없습니다.':'마른 눈은 가벼워서 같은 깊이라도 지붕이 더 오래 버팁니다. 비로 쓸면 쓸려 나갈 만큼 잘 뭉치지도 않습니다.'],next:o.wet?'같은 깊이를 마른 눈으로 다시 해 보기':'같은 깊이를 젖은 눈으로 다시 해 보기',tryIt:()=>{o.wet=o.wet?0:1}}},
 after:'fair',last:[[-330,190,240],[-90,0,-80]],
 note:[['폭설','하루 동안 내리는 눈을 64초로 줄였습니다. 눈 1cm의 무게는 습설 1㎡에 3kg, 건설 1.5kg으로 잡았고 다져지거나 녹는 것은 뺐습니다. 실제 눈의 무게는 날마다 다릅니다.'],['지붕과 나무','지붕마다 견디는 무게와 나무 · 전봇대가 쓰러지는 몫은 이 체험에서 정한 값입니다. 비닐하우스가 가장 먼저, 창고가 다음, 나무로 지은 집이 마지막이 되게 두었습니다. 화면의 지붕 눈은 알아보기 쉽게 실제보다 조금 두껍게 그렸습니다.']],
 src:[['기상청: 특보 발표 기준(대설주의보 5cm, 경보 20cm)','https://www.weather.go.kr/w/forecast/guide/standard.do'],['대한민국 정책브리핑: 눈의 무게 예보(습기를 머금은 눈 50cm에 1㎡ 약 150kg)','https://www.korea.kr/news/customizedNewsView.do?newsId=148923712'],['YTN: 습설과 건설의 무게(2024년 11월)','https://www.ytn.co.kr/_ln/0105_202411290102578572'],['백신원(2019): 비닐하우스의 적설하중 안전성 검토. 설계 적설심 41 · 50 · 55cm','https://koreascience.kr/article/JAKO201917659636710.pdf'],['한국화재보험협회: 2024년 11월 경기도 대설의 시설 피해(비닐하우스, 기둥 사이가 넓은 지붕)','https://www.kfpa.or.kr/webzine/202601/disaster7.html'],['뉴시스: 2024년 11월 경기도 폭설의 붕괴 · 정전 피해','https://www.newsis.com/view/NISX20241128_0002976747']],
 docs:[['snow-country','소설 『설국』의 눈'],['first-snow','첫눈'],['snow-crystals','눈 결정']]};
