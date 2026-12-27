// 얼음비(어는비). 닿는 대로 얼어붙은 비가 전선과 가지를 무겁게 만들어 전봇대가 이어서 넘어진다
import{RX,RZ,clamp,smooth}from'../world.js';import{line,later,run,icicles,patches,wires,powder,treeDown,skid,skids}from'./ice.js';
const LEN=68,LIM=6.4; // 둘레 얼음 6.4mm(4분의 1인치)면 가지가 부러지고 전선이 끊어질 수 있다
export default{id:'icestorm',g:'cold',name:'얼음비',go:'얼음비 내리기',sub:'영하의 땅에 닿는 순간 얼어붙는 비입니다. 기상청은 「어는비」라고 부릅니다.',water:false,tools:['cable','house','apt','clear'],
 opts:[{k:'mm',n:'전선에 붙는 얼음 두께',type:'range',min:2,max:40,step:1,def:16,val:v=>[v,'mm'],note:v=>v<7?'둘레의 얼음이 6.4mm만 되어도 가지가 부러지고 전선이 끊어질 수 있습니다.':v<20?'얼음이 13mm 두께로 붙으면 전선에 약 230kg이 더 실릴 수 있습니다.':'1998년 1월 캐나다 퀘벡 남서부에는 얼음이 78mm까지 쌓였습니다.'},{k:'wind',n:'바람',type:'range',min:0,max:13,step:1,def:5,val:v=>[v,'m/s']}],
 len:()=>LEN,gauge:{max:40,unit:'mm',marks:[[0],[LIM,'가지',1],[13],[20],[30],[40]]},
 shots:[[0,[-420,170,300],[-90,0,0],3],[9,[-388,6.5,56],[-330,6,46],4],[24,[330,11,-122],[262,3,-134],5],[35,[-300,14,66],[-215,2,46],4],[44,[-300,16,-4],[-236,2,-14],4],[54,[-330,220,330],[-10,0,-20],6]],
 start(E){const{d,city:c}=E;d.w=wires(E);d.ic=icicles(E,{eaves:1});d.mm=0;d.pt=patches(E,150,.2);d.gl=[];for(const z of RZ)for(let i=0;i<RX.length;i++){const x=RX[i];d.gl.push([d.pt.add(x+((i*7)%5-2)*2,z+((i*3)%5-2),15+((i*5)%7)),(i*.618+z*.013+9)%1]);if(i<RX.length-1&&x!==-102)d.gl.push([d.pt.add(x+36,z+((i*3)%5-2),13+((i*3)%6)),(i*.37+z*.017+9)%1])}
  // 전봇대마다 견디는 얼음(mm). 이 체험에서 정한 값
  for(const p of c.poles)p.cap=9.5+p.r*46;E.view.sky('over',5);if(E.view.comp){E.view.comp.uniforms.grade.value.set(.95,.99,1.06);E.view.comp.uniforms.sat.value=.9}},
 step(E){const{o,d,dt,U,fx,city:c,T}=E,p=T/LEN,mm=d.mm=o.mm*smooth(-.05,.82,p),wf=1+o.wind/13*.7,eff=mm*wf,rain=clamp(1.15-Math.abs(p-.4)*1.7),wx=o.wind*.9,wz=-o.wind*.5,g=clamp(mm/14);
  U.wet.value=Math.min(.95,U.wet.value+dt*.09);U.ice.value=.2*g;U.dry.value=Math.max(U.dry.value,.5*smooth(0,4,T));U.leaf.value.set(1+.9*g,1+.65*g,1+1.6*g);for(const[q,s]of d.gl)d.pt.grow(q,clamp(mm/7-s*.7)*.78);U.ws.value=o.wind*(1-g*.6);U.wind.value.set(wx||.1,wz);U.wave.value=.3+o.wind*.05;E.view.mood({haze:1.5,dim:.94});fx.fall(0,.2+.45*rain,wx,-26,wz);
  d.w.thick.value=mm*.0017;d.w.sag.value=Math.min(1.5,mm*.055);d.ic.grow.value=clamp(mm/20,0,1);
  if((d.t=(d.t||0)+dt)>.18){d.t=0;const now=E.T;
   // 옆 전봇대가 넘어지면 줄이 끌어당겨 버티는 힘이 뚝 떨어진다
   const P=c.poles;let n=0;for(let i=0;i<P.length;i++){const q=P[i];if(q.down)continue;let pull=0;for(const k of[-1,1]){const v=P[i+k];if(v&&v.row===q.row&&Math.abs(v.x-q.x)<40&&v.down&&v.lean>.55)pull=Math.sign(v.x-q.x)}const cap=q.cap*(pull?.52:1);if(eff>cap&&(pull||n<1&&now>(d.nx||0))){const s=pull?-pull:q.seed<.5?1:-1;c.pole(q,s*(1.12+q.seed*.3));if(!pull){n++;d.nx=now+1.1}fx.sheet(.1);E.shake=Math.max(E.shake,.12);later(E,1.1,()=>{powder(E,q.x+s*6,q.y+.5,q.z,3,.6);for(const v of c.cars)if((v.type==='car')&&Math.abs(v.x-(q.x+s*6))<4&&Math.abs(v.z-q.z)<3)fx.dust(v.x,v.y+1,v.z,3,.6)})}}
   const R=line(eff,[[4,0],[LIM,.025],[13,.12],[25,.34],[40,.55]]);let k=0;for(const t of c.trees)if(!t.down&&k<4&&t.r<R){treeDown(E,t);k++}
   // 길이 얼면 차가 미끄러진다
   if(mm>1.5){d.cars??=c.cars.filter(v=>v.type==='car'||v.type==='bus').sort((a,b)=>a.seed-b.seed);const want=Math.min(d.cars.length*.6*clamp(mm/7),(T-6)*.9);while((d.ci||0)<want){skid(E,d.cars[d.ci=(d.ci||0)]);d.ci++}}}
  skids(E,dt);run(E);d.w.step();d.ic.sweep();
  E.say('비가 닿는 곳마다 얼어붙습니다','따뜻한 공기층에서 내린 비가 땅 가까운 영하의 공기를 지나며 차갑게 식은 물방울이 됩니다');if(mm>2.2)E.say('길이 얼음판이 되었습니다','시속 30km로 달리던 승용차가 빙판에서 멈추는 데 10.7m가 걸렸습니다. 마른 길의 약 7배입니다');if(eff>LIM&&c.trees.some(t=>t.down))E.say('얼음을 두른 나뭇가지가 부러집니다','둘레에 6.4mm만 붙어도 가지와 전선이 끊어질 수 있고, 바람이 불면 더 얇아도 위험합니다');const dn=c.poles.filter(q=>q.down).length;if(dn>2)E.say('전봇대가 이어서 넘어집니다','하나가 넘어지면 이어진 전선이 옆 전봇대까지 끌어당깁니다');if(dn>9&&T>46)E.say('도시의 전기가 끊겼습니다','1998년 캐나다 퀘벡의 얼음비는 전봇대 2만 4천 개를 쓰러뜨렸습니다');
  return{wind:o.wind,dir:[wx||.1,wz],rain:4*rain,water:false}},
 rest(E,dt){run(E,dt);skids(E,dt);E.d.w.step();E.d.ic.sweep()},
 read(E,r){return[E.d.mm,[['쓰러진 전봇대',r.pole,'개',r.pole>9?'hot':''],['전기 끊긴 건물',r.dark,'채'],['쓰러진 나무',r.tree,'그루'],['미끄러진 차',E.pk.skid||0,'대'],['바람',E.o.wind,'m/s','opt']]]},
 end(E,r){const{o}=E,bur=E.city.user.some(u=>u.t==='cable');return{label:`얼음 ${o.mm}mm · 바람 초속 ${o.wind}m`,head:r.pole?`전봇대 <span class="nb">${r.pole}개가</span> 넘어졌습니다`:'넘어진 전봇대는 없습니다',rows:['pole','dark','tree','part',['미끄러진 차',E.pk.skid||0,'대']],sum:'얼음은 얼마나 두껍게 붙었을까',unit:'mm',parts:[['가지와 전선이 끊길 수 있는 두께',LIM],['이번에 붙은 두께',o.mm]],
  why:['얼음은 눈보다 단단히 붙어 떨어지지 않습니다. 가지의 무게는 얼음 때문에 10배에서 100배까지 늘 수 있습니다.',bur?'전선을 땅에 묻은 길에서는 전봇대가 넘어질 일이 없어 불이 덜 꺼졌습니다.':'전봇대는 줄로 이어져 있어 하나가 넘어지면 옆으로 번집니다. 약한 하나가 길 전체의 전기를 끊습니다.'],next:bur?'바람을 더해 다시 해 보기':'전선을 땅에 묻고 다시 해 보기',tryIt:bur?()=>{o.wind=Math.min(13,o.wind+4)}:null,tool:bur?null:'cable'}},
 after:'fair',last:[[-330,200,320],[-40,0,-10]],
 note:[['얼음비','전선 둘레에 붙은 두께를 바로 고르게 했습니다. 얼음이 6.4mm가 되는 때부터 부러지기 시작하는 것은 자료를 따랐고, 그보다 두꺼울 때 몇 개가 넘어지는지, 바람이 얼마나 보태는지, 옆 전봇대를 끌어당기는 힘은 이 체험에서 정한 값입니다. 화면의 얼음은 멀리서도 보이게 실제보다 두껍게 그렸습니다.'],['미끄러지는 차','시속 30km에서 10.7m를 미끄러지도록 셈했습니다. 어떤 차가 미끄러지는지는 정해 두었습니다.']],
 src:[['미국 국립기상청: 둘레 얼음 4분의 1인치면 가지가 부러지고 전선이 끊어진다','https://www.weather.gov/news/260110-get-ready-for-winter'],['미국 중서부 지역기후센터: 얼음비가 생기는 까닭','https://mrcc.purdue.edu/living_wx/icestorms'],['NPR: 얼음이 전선과 가지에 얹는 무게','https://www.npr.org/2026/01/23/nx-s1-5685421/winter-storm-ice-hazards'],['하이드로퀘벡: 1998년 얼음비. 얼음 78mm, 전봇대 24,000개, 송전탑 1,500기','https://www.hydroquebec.com/history-electricity-in-quebec/great-periods/1998-an-exceptional-response-to-a-crisis.html'],['세계일보: 빙판길 제동거리(교통안전공단 2021년 실험)','https://www.segye.com/newsView/20251204518525']],docs:[]};
