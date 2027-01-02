// 태풍. 바람과 해일의 식은 storm.js
import{typhoon,GRADES,TY}from'../storm.js';import{clamp,lerp,smooth,NX,NZ,cx,cz}from'../world.js';import{one,sgn}from'../fmt.js';
const LEN=75,H=9,near=(w,x,z)=>w.top[w.at(x,z)];
export default{id:'typhoon',g:'wind',name:'태풍',go:'태풍 일으키기',sea:1,rate:9,tools:['wall3','wall5','wall8','forest','gate','shelter','roof','cable','house','apt','clear'],
 opts:[{k:'grade',n:'강도',type:'range',min:1,max:5,step:1,def:3,head:v=>String(v),val:v=>[GRADES[v].r,'m/s']},{k:'off',type:'path',def:-40}],
 len:()=>LEN,gauge:{max:70,unit:'m/s',marks:[[0],[20,'기와'],[35,'나무',1],[50],[70]]},
 shots:[[0,[-470,300,560],[-10,0,20],3],[13,[-330,26,190],[-40,8,-10],5],[30,[-420,210,430],[0,0,20],5],[43,[330,70,330],[150,10,60],5],[58,[-300,330,520],[0,0,0],6]],
 start(E){E.pk.wind=0;E.pk.surge=-9;E.gate(true);E.view.sky('over',7);/* 파도가 부딪히는 벽: 바로 앞 바다가 깊은 자리 */const{b,land}=E.w,L=E.d.wall=[];for(let k=NX;k<NX*(NZ-2);k++)if(land[k]&&b[k]>.8&&!land[k+NX]&&b[k+NX]<-3)L.push([cx(k%NX),b[k],cz((k/NX|0)+1)])},
 step(E){const{o,w,dt,sdt,view,U,pk}=E,hr=lerp(-H,H,E.T/LEN),v=E.d.v=typhoon(o.grade,o.off,hr,E.tide);w.lift((v.sea-w.sea)*Math.min(1,sdt/25));const on=clamp(v.wy/20),k=H*2*3600/(LEN*9);
  w.inc=Math.min(1.15,v.wind*.03)*(.35+.65*on)*Math.sin(E.s*6.283/19)*(.7+.3*Math.sin(E.s/37));w.rain=v.rain/3.6e6*k;w.drain=.030/3600*k;w.inflow=45+v.rain*7;
  view.sky(v.eye>.75?'fair':v.wind>15||hr>-2&&hr<5?'storm':'over',v.eye>.75?2.5:5);const st=clamp(smooth(8,40,v.wind));view.mood({haze:1+st*.75*(1-v.eye),dim:1-st*.12*(1-v.eye)});
  U.wind.value.set(v.wx,-v.wy);U.ws.value=v.wind;U.wave.value=lerp(U.wave.value,clamp(v.wind*.075,.25,3.4),dt*2);U.wet.value=Math.min(1,U.wet.value+dt*v.rain*.005);E.fx.fall(0,clamp(v.rain/55)*(1-v.eye),v.wx*1.1,-46,-v.wy*1.1);
  // 바람에 흩날리는 물보라
  if(v.wind>24&&Math.random()<dt*(v.wind-20)*.7){const x=-380+Math.random()*750,z=100+Math.random()*60;E.fx.puff({x,y:3+Math.random()*8,z,vx:v.wx*.6,vy:1,vz:-v.wy*.6,s:9,g:14,l:3.2,a:.16,c:[.8,.84,.86],dr:.8,up:0})}
  // 방파제와 부두에 부딪혀 솟는 물보라. 파도가 벽을 넘나드는 높이일 때만
  if(E.d.wall.length&&!view.off.spray&&U.wave.value>1.1){const q=clamp((U.wave.value-1)/2.2);if(Math.random()<dt*(3+q*11)){const[x,h,z]=E.d.wall[Math.random()*E.d.wall.length|0],y=Math.max(near(w,x,z),h-2.5);if(y<h+1.5)for(let i=0;i<2+q*3;i++)E.fx.spray(x+(Math.random()-.5)*7,y,z-2,.9+q*(1+Math.random()),v.wx*.25,-v.wy*.25)}}
  pk.wind=Math.max(pk.wind,v.wind);if(v.surge>pk.surge){pk.surge=v.surge;pk.suck=v.suck;pk.push=v.push}
  const R=o.off<0;if(E.T>1)E.say(`강도 ${o.grade} 태풍이 남쪽 바다에서 올라옵니다`,`중심기압 약 ${Math.round(v.pc)}hPa. 북반구의 태풍은 시계 반대 방향으로 돕니다`);if(E.T>14)E.say(R?'도시는 태풍이 가는 길의 오른쪽에 있습니다':o.off>0?'도시는 태풍이 가는 길의 왼쪽에 있습니다':'태풍의 눈이 도시를 향해 옵니다',R?'태풍의 바람과 태풍을 밀고 가는 바람이 같은 쪽으로 불어 더 셉니다':o.off>0?'태풍의 바람이 태풍을 밀고 가는 바람과 엇갈려 조금 약해집니다':'눈 둘레의 바람이 가장 셉니다');
  if(v.surge>.8&&hr<1)E.say('바다가 부풀어 오릅니다','낮은 기압이 바닷물을 빨아올리고, 바람이 물을 만 안쪽으로 밀어 넣습니다');if(pk.surge>1.2&&v.surge<pk.surge-.08&&hr>-1&&!E.d.g){E.d.g=1;E.say(`바다가 평소보다 ${one(pk.surge)}m 높아졌습니다`,`낮은 기압이 ${one(pk.suck)}m, 뭍으로 부는 바람이 ${one(Math.max(0,pk.push))}m를 끌어올렸습니다`)}if(v.eye>.7)E.say('바람이 갑자기 약해졌습니다. 태풍의 눈입니다','끝난 것이 아닙니다. 곧 반대쪽 바람이 붑니다');if(v.wind>35)E.say('나무와 전봇대가 쓰러지기 시작하는 바람입니다','초속 35m 이상. 밖으로 나가는 것은 매우 위험합니다');if(hr>4.5)E.say(R?'바람이 남쪽에서 서쪽으로 돌았습니다':'바람의 방향이 바뀌었습니다','태풍이 북쪽으로 지나갔다는 뜻입니다');
  return{wind:v.wind,dir:[v.wx,-v.wy],rain:v.rain,mode:'typhoon'}},
 read(E,r){const v=E.d.v;return[v.wind,[['바다 높이',sgn(E.g),'m',E.g>2.3?'hot':''],['비',Math.round(v.rain),'mm/h'],['기압',Math.round(v.p),'hPa','opt'],['잠긴 땅',Math.round(r.area*100),'%'],['무너진 건물',r.gone,'채']]]},
 end(E,r){const{o,pk}=E,R=o.off<0,why=[R?'도시가 태풍의 <b>오른쪽</b>에 있어 바람이 바다에서 뭍으로 불었고, 바닷물이 만 안쪽에 쌓였습니다.':o.off>0?'도시가 태풍의 <b>왼쪽</b>에 있어 바람이 뭍에서 바다로 불었습니다. 같은 태풍이라도 지나는 길에 따라 해일이 크게 달라집니다.':'눈이 지나기 전과 뒤에 바람의 방향이 뒤집혔습니다.'];if(E.S.tide===1)why.push('만조와 겹치면 그만큼 물이 더 높은 곳에서 시작합니다.');
  return{label:`강도 ${o.grade} 태풍 · ${R?`서쪽 ${-o.off}km`:o.off>0?`동쪽 ${o.off}km`:'도시 바로 위'}${E.tideName} · 가장 센 바람 초속 ${Math.round(pk.wind)}m`,rows:['area','deep','gone','part','roof','dark','tree','pole','car','boat','crane','evac'],sum:'바다는 왜 이만큼 높아졌을까',unit:'m',parts:[['낮은 기압',pk.suck||0],['뭍으로 부는 바람',pk.push||0],['물때',E.tide]],why,next:R?'같은 태풍을 도시 동쪽으로 보내 보기':'같은 태풍을 도시 서쪽으로 보내 보기',tryIt:()=>{o.off=R?-o.off:o.off?-o.off:-40}}},
 note:[['태풍','중심에서 45km 떨어진 곳의 바람이 가장 세고 시속 38km로 북쪽을 향한다고 정했습니다. 열여덟 시간을 75초로 줄였습니다.'],
  ['해일','1hPa에 1cm씩 부푸는 몫과 바람의 제곱에 비례하는 몫을 더했습니다. 바람의 몫은 2003년 매미 때 마산항의 높이에 맞춘 값이라 다른 바다에서는 다릅니다.']],
 src:[['일본 기상청: 바람의 세기와 부는 모습(풍속별 피해표)','https://www.jma.go.jp/jma/kishou/know/yougo_hp/kazehyo.pdf'],
  ['일본 기상청: 태풍에 따르는 바람(오른쪽 반원)','https://www.jma.go.jp/jma/kishou/know/typhoon/2-1.html'],
  ['일본 기상청: 태풍에 따르는 해일(기압과 바람의 몫)','https://www.jma.go.jp/jma/kishou/know/typhoon/4-1.html'],
  ['기상청: 태풍 강도와 최대풍속','https://www.kma.go.kr/wnuri_help/html/typhoon/report.jsp'],
  ['김차겸 외(2010): 태풍 매미 때 마산 연안의 침수 셈. 마산항 해일 관측값 230cm','https://koreascience.kr/article/JAKO201001039068363.page?lang=ko']],
 docs:[['typhoon-maemi-2003','태풍 매미: 해일이 마산을 덮친 밤'],['typhoon-sarah-1959','태풍 사라'],['typhoon-hinnamnor-2022','태풍 힌남노']]};
