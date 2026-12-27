// 재난 체험: 준비 → 재난 → 결과. 셈(water · storm)과 도시(city), 그림(scene), 조작(ui)을 잇는다
import{View,loadModels,T}from'./scene.js';import{City}from'./city.js';import{Water}from'./water.js';import{UI,$,one,TOOLS}from'./ui.js';import{Sound}from'./audio.js';
import{NX,NZ,DX,W,D,cx,cz,ix,iz,makeBed,isRiver,riverX,coast,clamp,lerp,smooth,QUAY}from'./world.js';
import{lots}from'./city.js';import{typhoon,tsunami,tsEnd,TS,TY,GRADES,waveSpeed}from'./storm.js';import{COST,BUDGET,KIND}from'./rules.js';
const Q=new URLSearchParams(location.search),small=matchMedia('(max-width:860px)').matches,low=Q.has('low')||(navigator.hardwareConcurrency||8)<4,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const opt={dpr:small?1.75:2,msaa:low?0:4,shadow:small||low?2048:4096,ground:small?1.6:2.4,rain:low?1400:small?2200:4200,trees:low?1800:small?3200:5200,ink:!Q.has('noink'),...(Q.has('dpr')&&{dpr:+Q.get('dpr')})};
const S={mode:Q.get('m')||'typhoon',grade:3,off:-40,high:5,draw:1,tide:0,night:0};const TIDE=1,DT=.17,RATE=9,TYD=75,TYH=9;
const canvas=$('#c'),snd=new Sound;let view,city,w,bed,river,ui,tool=null,used=0,run=null,prev=null,t=0,last=0,calmV={wind:3,mode:'calm'},shT=0,undo=[],hold=false,ghost,sheetH=0;
// 부두에서 잰 높이 → 바깥에서 넣을 물결. tools/check-sim.mjs 로 맞춘 값
const FIT=[[0,0],[.7,.25],[1.37,.5],[2.67,1],[4.61,2],[6.3,3],[7.86,4],[10.65,6]],amp=h=>{for(let i=1;i<FIT.length;i++)if(h<=FIT[i][0]){const[a,b]=FIT[i-1],[c,d]=FIT[i];return b+(h-a)/(c-a)*(d-b)}return 6};
const fail=m=>{$('#load p').innerHTML='<b>이 기기에서는 입체 화면을 열 수 없습니다</b><span></span>';$('#load span').textContent=m||'다른 브라우저나 컴퓨터에서 열어 주세요.'};

// ── 시점
const CAMS=[['내려다보기',[-470,300,560],[-10,0,20]],['바닷가',[-226,7.5,82],[-186,3,190]],['높은 건물',[186,121,-92],[60,0,170]],['부두',[420,46,250],[190,6,110]],['하늘 위',[0,980,300],[0,0,10]]];let camI=0,fly=null;
const goCam=(p,q,s=1.8)=>{fly={a:view.cam.position.clone(),b:new T.Vector3(...p),c:view.ctl.target.clone(),d:new T.Vector3(...q),t:0,s:calm?.01:s}};
const cam=(i,s)=>{camI=i;const[,p,q]=CAMS[i];const k=view.cam.aspect<.8&&i!==1?1.32:1;goCam([p[0]*k,p[1]*k,p[2]*k],q,s)};
// 가려진 만큼 화면 한가운데를 옮긴다
const off={x:0,y:0};const offset=now=>{const W0=innerWidth,H0=innerHeight,nar=W0<=860,x=nar?0:document.body.dataset.state==='ready'?46:150,y=nar?sheetH*.42:0,dx=x-off.x,dy=y-off.y;if(!now&&Math.abs(dx)+Math.abs(dy)<.3)return;const k=now?1:.07;off.x+=dx*k;off.y+=dy*k;view.cam.setViewOffset(W0,H0,off.x,off.y,W0,H0)};

// ── 준비
async function boot(){
 try{view=new View(canvas,opt)}catch(e){console.error(e);return fail()}
 bed=makeBed();river=bed.map((_,k)=>isRiver(cx(k%NX),cz(k/NX|0))&&bed[k]<20?1:0);const models=await loadModels('assets/');$('#lp').textContent='땅과 길을 그리는 중';await new Promise(r=>setTimeout(r,20));
 await view.init('assets/',models,lots,bed);city=new City(view,models,bed);w=new Water(bed);
 ui=new UI(S,{tool:onTool,pick:onPick,change:onChange,act:onAct,sheet:h=>{sheetH=h}});
 ghost=new T.Mesh(new T.BoxGeometry(1,1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color('#1f5f9e')}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,.45);}'}));ghost.visible=false;ghost.renderOrder=30;view.scene.add(ghost);
 size();addEventListener('resize',size);const k=view.cam.aspect<.8?1.32:1;view.cam.position.set(-760*k,460*k,820*k);view.ctl.target.set(-10,0,20);calmSea();budget();cam(0,3.2);
 view.ctl.addEventListener('start',()=>{fly=null;if(run)run.auto=false});pointer();
 for(let i=0;i<2;i++)frame(performance.now(),1);ui.state('ready');if(!Q.has('still'))requestAnimationFrame(loop);window.__sim={S,view,city,w,ui,start,step:frame,get run(){return run},finish,cam,goCam,onAct,budget,rebuild}}
const size=()=>{view.size(innerWidth,innerHeight);offset(1)};
function calmSea(){city.toWater(w);w.reset(S.tide*TIDE,river);w.inflow=45;w.b0=S.tide*TIDE;w.gauge=0;for(let i=0;i<60;i++)w.step(DT);w.post(1,0);w.max.fill(0);w.flux.fill(0);view.pushWater(w);view.pushFar(()=>0);view.pushStain(w,0);view.U.sea.value=S.tide*TIDE;view.U.wet.value=0;city.closeGate(w,false)}
const rebuild=()=>{city.build();calmSea();view.shadows()};
const budget=()=>{used=city.user.reduce((a,u)=>a+u.cost,0)+(city.gate?COST.gate:0)+[...city.removed].length*COST.clear;ui.budget(used,tool,undo.length>0)};
function onChange(k){if(!w||run)return;if(k==='tide')calmSea();if(k==='night')view.look(view.lS||0,S.night,1),document.body.classList.toggle('dark',!!S.night)}
function onPick(k){tool=k===tool?null:k;if(tool==='gate'){save();city.gate=city.gate?0:1;if(city.gate&&used+COST.gate>BUDGET){city.gate=0;undo.pop();ui.toast('점수가 모자랍니다')}else{ui.toast(city.gate?'강어귀에 수문을 놓았습니다. 재난이 오면 닫힙니다':'수문을 치웠습니다');goCam([-250,120,300],[riverX(96),0,96])}tool=null;rebuild()}if(ghost)ghost.visible=false;view&&(view.ctl.enableRotate=!tool);if(city&&ui)budget()}
function onTool(k,b){if(k==='cam'){const i=(camI+1)%CAMS.length;cam(i);if(run)run.auto=false;ui.toast(CAMS[i][0])}else if(k==='depth'){const v=view.U.depthView,on=!v.value;v.value=on?1:0;b.setAttribute('aria-pressed',on);$('#lg').hidden=!on}else if(k==='snd'){if(snd.on)snd.stop();else snd.start();ui.snd(snd.on)}}
const TN=()=>['간조','물때 중간','만조'][S.tide+1];
const save=()=>{undo.push([city.user.slice(),city.gate,new Set(city.removed)]);if(undo.length>60)undo.shift()};
function onAct(a){if(a==='go'||a==='again')start();else if(a==='undo'){const u=undo.pop();if(u){[city.user,city.gate,city.removed]=u;rebuild();budget()}}else if(a==='wipe'){save();city.user=[];city.gate=0;city.removed=new Set;rebuild();budget();ui.toast('놓은 것을 모두 치웠습니다','되돌리기',()=>onAct('undo'))}else if(a==='pause'){run.pause=!run.pause;ui.pause(run.pause)}else if(a==='fast'){run.fast=!run.fast;$('[data-a=fast]').setAttribute('aria-pressed',run.fast);$('[data-a=fast]').textContent=run.fast?'보통으로':'빠르게'}else if(a==='end')finish();else if(a==='back'||a==='try'){if(a==='try'&&run?.tryIt)run.tryIt();reset()}}
function reset(){run=null;view.look(0,S.night,1);rebuild();ui.dis();ui.state('ready');ui.pan(run===null&&document.body.dataset.pan||'dis');cam(0);ui.cap();calmV={wind:3,mode:'calm'};onChange('night')}

// ── 도시에 놓기
function hit(e){const r=canvas.getBoundingClientRect(),c=view.cam,p=new T.Vector3((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1,.5).unproject(c),o=c.position,d=p.sub(o).normalize();for(let s=5,q=5;s<2600;s+=q){q=Math.max(1.5,s*.006);const x=o.x+d.x*s,y=o.y+d.y*s,z=o.z+d.z*s;if(y<Math.max(city.y(x,z),S.tide*TIDE-1))return Math.abs(x)<W/2-6&&Math.abs(z)<D/2-6?[ix(x),iz(z)]:null}return null}
const spec=k=>k==='house'?['house1',2,2]:k==='apt'?['apt1',7,3]:k==='shelter'?['shelter',3,2]:null;
const okCell=k=>{const b=bed[k];return b>-1.2&&b<40&&(city.occ[k]===0||city.occ[k]===-2&&b>-1.2&&!isRiver(cx(k%NX),cz(k/NX|0)))};
function show(c){if(!c||!tool){ghost.visible=false;return}const s=spec(tool),[i,j]=c;let n=1,m=1,h=tool.startsWith('wall')?+tool[4]:tool==='forest'?7:6;let ok;if(s){n=s[1];m=s[2];h=tool==='apt'?44:tool==='house'?6:16;ok=city.free(i-(n>>1),j-(m>>1),n,m)}else if(tool==='clear'){const o=city.occ[j*NX+i];ok=o>0||o<=-3;h=9}else ok=okCell(j*NX+i);const x=cx(i-(n>>1))-3+n*3,z=cz(j-(m>>1))-3+m*3;ghost.position.set(x,city.y(x,z)+h/2,z);ghost.scale.set(n*DX,h,m*DX);ghost.material.uniforms.c.value.set(ok?'#1f5f9e':'#b63f19');ghost.visible=true}
function place(c,path){const[i,j]=c,k=j*NX+i,s=spec(tool);if(tool==='clear'){const o=city.occ[k];if(o>0){const b=city.blds[o-1];if(b.user){city.user=city.user.filter(u=>!(u.i!==undefined&&b.cells.includes(u.j*NX+u.i)))}else if(b.id){if(used+1>BUDGET)return'점수가 모자랍니다';city.removed.add(b.id)}else return'이 건물은 치울 수 없습니다'}else if(o<=-3)city.user=city.user.filter(u=>u.k!==k);else return'치울 것을 눌러 주세요';return''}
 const cost=COST[tool];if(used+cost>BUDGET)return'점수가 모자랍니다';if(s){const a=i-(s[1]>>1),b=j-(s[2]>>1);if(!city.free(a,b,s[1],s[2]))return'평평한 빈 땅에 놓으세요. 건물이 있으면 치우기로 먼저 비웁니다';city.user.push({t:s[0],i:a,j:b,cost})}else{if(!okCell(k))return path?'':'여기에는 놓을 수 없습니다';city.user.push(tool==='forest'?{t:'forest',k,cost}:{t:'wall',k,h:+tool[4],cost});city.occ[k]=tool==='forest'?-4:-3}used+=cost;return''}
function pointer(){let down=null,lastC=null,drag=false,dirty=false;const line=(a,b,f)=>{let[x,y]=a;const[X,Y]=b;while(x!==X||y!==Y){if(Math.abs(X-x)>Math.abs(Y-y))x+=Math.sign(X-x);else y+=Math.sign(Y-y);f([x,y])}};
 const soon=()=>{if(dirty)return;dirty=true;requestAnimationFrame(()=>{dirty=false;city.build();view.shadows();budget()})};
 canvas.addEventListener('pointerdown',e=>{if(!tool||e.button||!e.isPrimary||document.body.dataset.state!=='ready')return;const c=hit(e);if(!c)return;fly=null;drag=tool.startsWith('wall')||tool==='forest';save();const m=place(c,false);if(m){undo.pop();ui.toast(m)}else soon();down=lastC=c;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!tool||!e.isPrimary)return;const c=hit(e);if(e.pointerType==='mouse'||down)show(c);if(!down||!drag||!c||(c[0]===lastC[0]&&c[1]===lastC[1]))return;let m='';line(lastC,c,q=>{if(tool==='forest'){for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])m=m||place([q[0]+a,q[1]+b],true)}else m=m||place(q,true)});lastC=c;if(m)ui.toast(m);soon()});
 const up=()=>{if(down){down=null;ghost.visible=false;calmSea();budget()}};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('pointerleave',()=>ghost.visible=false);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&tool)onPick(tool);if((e.ctrlKey||e.metaKey)&&e.key==='z'&&document.body.dataset.state==='ready')onAct('undo')})}

// ── 재난
function start(){tool=null;$('#toast').classList.remove('on');view.ctl.enableRotate=true;ghost.visible=false;rebuild();budget();const ty=S.mode==='typhoon';w.b0=S.tide*TIDE;w.gauge=0;
 run={ty,T:0,s:0,end:ty?TYD:tsEnd(S.draw)/RATE,A:ty?0:amp(S.high),caps:[],pk:{wind:0,sea:-9},auto:!calm,evac:city.evac(),acc:0,j:0,shots:ty?[[0,[-470,300,560],[-10,0,20],3],[13,[-330,26,190],[-40,8,-10],5],[30,[-420,210,430],[0,0,20],5],[43,[330,70,330],[150,10,60],5],[58,[-300,330,520],[0,0,0],6]]:S.draw?[[0,[-520,210,60],[60,0,330],3.5],[7,[-250,26,30],[-150,2,190],4],[15,[-380,120,160],[40,0,190],5],[23,[-430,230,430],[10,0,10],6],[42,[330,60,300],[80,4,20],6],[62,[-330,330,500],[0,0,-20],7]]:[[0,[-520,210,60],[60,0,330],3.5],[8,[-380,120,160],[40,0,190],5],[16,[-430,230,430],[10,0,10],6],[38,[330,60,300],[80,4,20],6],[60,[-330,330,500],[0,0,-20],7]]};
 if(ty)ui.gauge(70,'m/s',[[0],[20,'기와'],[35,'나무',1],[50],[70]]);else ui.gauge(12,'m',[[0],[1,'경보'],[2,'집',1],[5],[8,'숲'],[12]]);ui.kn=0;city.closeGate(w,true);ui.pause(false);const f=$('[data-a=fast]');f.setAttribute('aria-pressed',false);f.textContent='빠르게';ui.state('run');$('#sw').blur?.()}
const say=(k,t,s)=>{if(run.caps.includes(k))return;run.caps.push(k);ui.cap(t,s)};
const near=(x,z)=>w.top[w.at(x,z)];
function disaster(dt){const sdt=dt*RATE;run.T+=dt;run.s+=sdt;let V;
 if(run.ty){const hr=lerp(-TYH,TYH,run.T/TYD),v=typhoon(S.grade,S.off,hr,S.tide*TIDE);run.v=v;w.lift((v.sea-w.sea)*Math.min(1,sdt/25));const on=clamp(v.wy/20);w.inc=Math.min(1.15,v.wind*.03)*(.35+.65*on)*Math.sin(run.s*6.283/19)*(.7+.3*Math.sin(run.s/37));w.rain=v.rain/1000/3600*(TYH*2*3600/(TYD*RATE));w.drain=.030/3600*(TYH*2*3600/(TYD*RATE));w.inflow=45+v.rain*7;V={wind:v.wind,mode:'typhoon'};
  view.U.wind.value.set(v.wx,-v.wy);const st=clamp(smooth(3,17,v.wind)*1.05)*(1-v.eye*.6);view.look(st,S.night);if((st>.5||!!S.night)!==document.body.classList.contains('dark'))document.body.classList.toggle('dark');view.U.wave.value=lerp(view.U.wave.value,clamp(v.wind*.075,.25,3.4),dt*2);view.U.ws.value=v.wind;view.rainU.amt.value=clamp(v.rain/62)*(1-v.eye);view.rain.visible=v.rain>1.5;view.rainU.vel.value.set(v.wx*1.1,-46,-v.wy*1.1);view.windU.amt.value=smooth(9,34,v.wind);view.windU.dir.value.set(v.wx,-v.wy).normalize();view.windU.ph.value+=dt*v.wind*.0105;view.U.wet.value=Math.min(1,view.U.wet.value+dt*v.rain*.004);
  if(v.wind>run.pk.wind){run.pk.wind=v.wind}if(v.surge>(run.pk.surge??-9)){run.pk.surge=v.surge;run.pk.suck=v.suck;run.pk.push=v.push}
  const right=S.off<0;if(run.T>1)say('a',`강도 ${S.grade} 태풍이 남쪽 바다에서 올라옵니다`,`중심기압 약 ${Math.round(v.pc)}hPa. 북반구의 태풍은 시계 반대 방향으로 돕니다`);if(run.T>14)say('b',right?'도시는 태풍이 가는 길의 오른쪽에 있습니다':S.off>0?'도시는 태풍이 가는 길의 왼쪽에 있습니다':'태풍의 눈이 도시를 향해 옵니다',right?'태풍의 바람과 태풍을 밀고 가는 바람이 같은 쪽으로 불어 더 셉니다':S.off>0?'태풍의 바람이 태풍을 밀고 가는 바람과 엇갈려 조금 약해집니다':'눈 둘레의 바람이 가장 셉니다');
  if(v.surge>.8&&hr<1)say('c','바다가 부풀어 오릅니다','낮은 기압이 바닷물을 빨아올리고, 바람이 물을 만 안쪽으로 밀어 넣습니다');if(run.pk.surge>1.2&&v.surge<run.pk.surge-.08&&hr>-1)say('g',`바다가 평소보다 ${one(run.pk.surge)}m 높아졌습니다`,`낮은 기압이 ${one(run.pk.suck)}m, 뭍으로 부는 바람이 ${one(Math.max(0,run.pk.push))}m를 끌어올렸습니다`);if(v.eye>.7)say('d','바람이 갑자기 약해졌습니다. 태풍의 눈입니다','끝난 것이 아닙니다. 곧 반대쪽 바람이 붑니다');if(v.wind>35)say('e','나무와 전봇대가 쓰러지기 시작하는 바람입니다','초속 35m 이상. 밖으로 나가는 것은 매우 위험합니다');if(hr>4.5)say('f',right?'바람이 남쪽에서 서쪽으로 돌았습니다':'바람의 방향이 바뀌었습니다','태풍이 북쪽으로 지나갔다는 뜻입니다')}
 else{const A=run.A,f=s=>tsunami(A,S.draw,s);w.inc=f(run.s);w.inflow=45;V={wind:4,mode:'tsunami'};view.pushFar(d=>f(run.s-d/15)*1.05);view.U.wave.value=.28;const T0=TS.lead+(S.draw?72:18);
  if(run.T>.6)say('a','먼바다에서 큰 지진이 났습니다',`바다가 깊을수록 빨리 옵니다. 깊이 4,000m에서 시속 약 ${Math.round(waveSpeed(4000)/10)*10}km, 10m에서 시속 약 ${Math.round(waveSpeed(10))}km`);if(S.draw&&run.s>TS.lead+22)say('b','바닷물이 멀리 물러납니다','물이 갑자기 빠지면 바로 높은 곳으로 가야 합니다. 물이 빠지지 않고 바로 밀려오는 쓰나미도 있습니다');if(run.s>T0+24)say('c','물이 밀려옵니다. 파도가 아니라 바다 전체가 높아집니다','바람이 일으킨 파도와 달리 물결 하나가 수 km에서 수백 km에 이릅니다');
  if(run.s>T0+150)say('d','물이 빠지면서 부서진 것들을 바다로 끌고 갑니다','빠지는 힘도 오래 이어집니다');if(run.s>T0+TS.period+20)say('e','두 번째 물결입니다','첫 물결보다 뒤에 오는 물결이 더 높을 수 있습니다. 경보가 풀릴 때까지 돌아가지 않습니다')}
 run.acc+=sdt;let n=0;const b0=performance.now();while(run.acc>=DT&&(hold||n<4||performance.now()-b0<16)){w.step(DT);run.acc-=DT;n++}if(!hold&&run.acc>DT*3)run.acc=0;w.post(Math.max(sdt,.02),run.ty?.02:.55);
 const g=near(200,150);run.g=lerp(run.g??g,g,Math.min(1,sdt/2.5));w.gauge=Math.max(w.gauge,run.g-S.tide*TIDE);run.pk.sea=Math.max(run.pk.sea,run.g);
 run.j+=dt;if(run.j>.22){run.j=0;if(city.judge(V,{x:view.U.wind.value.x,y:view.U.wind.value.y}))shT=0;view.pushStain(w);const r=run.r=city.tally();
  if(run.ty){const v=run.v;ui.meter(v.wind,[['바다 높이',(run.g>=0?'+':'−')+one(Math.abs(run.g)),'m',run.g>2.3?'hot':''],['비',Math.round(v.rain),'mm/h'],['기압',Math.round(v.p),'hPa','opt'],['잠긴 땅',Math.round(r.area*100),'%'],['무너진 건물',r.gone,'채']],run.T/run.end)}else ui.meter(Math.max(0,run.g),[['가장 높았던 때','+'+one(Math.max(0,run.pk.sea)),'m'],['잠긴 땅',Math.round(r.area*100),'%'],['무너진 건물',r.gone,'채'],['떠내려간 차와 배',r.car+r.boat,'','opt']],run.T/run.end)}
 for(const s of run.shots)if(run.auto&&!s.d&&run.T>=s[0]){s.d=1;const k=view.cam.aspect<.8&&s[1][1]>60?1.3:1;const nar=view.cam.aspect<.8?1:0;goCam([s[1][0]*k,s[1][1]*k,s[1][2]*k],[s[2][0]-60*nar,s[2][1],s[2][2]-90*nar],s[3])}
 if(run.T>=run.end)finish();return V}
function finish(){if(!run||run.over)return;run.over=true;const r=city.tally(),pk=run.pk,ty=run.ty,tide=S.tide*TIDE;const R={...r,evac:run.evac,docs:[],why:[]};
 if(ty){const right=S.off<0;R.label=`강도 ${S.grade} 태풍 · ${right?`서쪽 ${-S.off}km`:S.off>0?`동쪽 ${S.off}km`:'도시 바로 위'}${S.tide?' · '+TN():''} · 가장 센 바람 초속 ${Math.round(pk.wind)}m`;R.parts=[['낮은 기압',pk.suck],['뭍으로 부는 바람',pk.push],['물때',tide]];
  R.why.push(right?`도시가 태풍의 <b>오른쪽</b>에 있어 바람이 바다에서 뭍으로 불었고, 바닷물이 만 안쪽에 쌓였습니다.`:S.off>0?`도시가 태풍의 <b>왼쪽</b>에 있어 바람이 뭍에서 바다로 불었습니다. 같은 태풍이라도 지나는 길에 따라 해일이 크게 달라집니다.`:'눈이 지나기 전과 뒤에 바람의 방향이 뒤집혔습니다.');if(S.tide===1)R.why.push('만조와 겹치면 그만큼 물이 더 높은 곳에서 시작합니다.');
  if(right){R.next='같은 태풍을 도시 동쪽으로 보내 보기';run.tryIt=()=>{S.off=-S.off}}else{R.next='같은 태풍을 도시 서쪽으로 보내 보기';run.tryIt=()=>{S.off=S.off?-S.off:-40}}R.docs=[['typhoon-maemi-2003','태풍 매미: 해일이 마산을 덮친 밤'],['typhoon-sarah-1959','태풍 사라'],['typhoon-hinnamnor-2022','태풍 힌남노']]}
 else{R.label=`부두 높이 ${one(S.high)}m 쓰나미 · ${S.draw?'물이 먼저 빠짐':'바로 밀려옴'}${S.tide?' · '+TN():''}`;R.parts=[['먼바다의 물결',run.A],['만에서 커진 몫',Math.max(0,pk.sea-tide-run.A)],['물때',tide]];const walls=city.user.filter(u=>u.t==='wall').length;
  R.why.push('물이 얕아지면 앞쪽이 느려지고 뒤쪽이 따라붙어 물결이 높아집니다. 만처럼 좁아지는 곳에서는 더 모입니다.');R.why.push(walls>8?'벽은 물을 막거나 늦추지만, 넘어온 물은 벽 안에 오래 고입니다. 낮은 곳과 열린 끝이 어디였는지 살펴보세요.':'강을 따라 물이 깊숙이 들어왔습니다. 강가와 낮은 땅이 먼저 잠깁니다.');
  if(R.evac<.75){R.next='대피탑을 놓고 다시 해 보기';run.tryIt=()=>{setTimeout(()=>{ui.pan('bld');onPick('shelter')},60)}}else{R.next='방조벽과 숲을 놓고 다시 해 보기';run.tryIt=()=>{setTimeout(()=>{ui.pan('bld');onPick('wall5')},60)}}R.docs=[['krakatoa-1883','크라카토아 1883: 화산이 일으킨 쓰나미'],['bhola-1970','볼라 1970: 해일이 덮친 삼각주']]}
 const key=S.mode;prev=ui.result(R,prev&&prev.key===key?prev.rows:null);prev={key,rows:prev};ui.cap();ui.state('done');$('#res').focus({preventScroll:true});if(run.auto)goCam([-360,250,430],[10,0,-10],5)}

// ── 한 장면
let slow=0;
function frame(now,force){const dt=force?(typeof force==='number'?force*.0333:.0333):Math.min(.05,(now-last)/1000||.016);last=now;t+=dt;const U=view.U;U.time.value=t;
 if(fly){fly.t+=dt/fly.s;const k=fly.t>=1?1:1-(1-fly.t)**3;view.cam.position.lerpVectors(fly.a,fly.b,k);view.ctl.target.lerpVectors(fly.c,fly.d,k);if(fly.t>=1)fly=null}
 offset();view.ctl.update();const p=view.cam.position;p.y=Math.max(p.y,city.y(p.x,p.z)+3,near(clamp(p.x,-590,590),clamp(p.z,-500,500))+3);
 let V=calmV,sdt=dt;const s=document.body.dataset.state;
 if(run&&!run.over){if(!run.pause){const n=run.fast?3:1;for(let i=0;i<n&&!run.over;i++)V=disaster(dt);sdt=dt*n*RATE}else sdt=0;run.V=V}
 else{if(run?.over){V={wind:Math.max(3,(run.V?.wind||0)*.98),mode:'calm'};run.V=V;view.look(Math.max(0,view.lS-dt*.12),S.night);view.rainU.amt.value*=.985;view.windU.amt.value*=.97;U.ws.value*=.985;w.inc*=.95;w.rain=0;w.sea=lerp(w.sea,S.tide*TIDE,dt*.1)}
  else{U.ws.value=5;U.wind.value.set(3,-2);U.wave.value=lerp(U.wave.value,.25,dt);view.rain.visible=false;view.windU.amt.value=0}
  sdt=dt*2;for(let i=0;i<Math.ceil(sdt/DT);i++)w.step(Math.min(DT,sdt/Math.ceil(sdt/DT)));w.post(sdt,0)}
 if(sdt>0){const m=city.tick(dt,Math.min(sdt,1.2),t,V);shT-=dt;if(m&&shT<=0){view.shadows();shT=.5}}
 U.sea.value=w.sea;view.pushWater(w);view.rainU.ctr.value.copy(view.cam.position).lerp(view.ctl.target,.35);
 snd.set(V.wind,run&&!run.over&&run.v?run.v.rain:0,run&&!run.over&&!run.ty?Math.abs(w.inc)*.3:0,t);view.render()}
let fps=0,fn=0;function loop(now){requestAnimationFrame(loop);if(document.hidden)return;const d=now-last;frame(now);
 // 느린 기기에서는 해상도를 낮춰 움직임을 지킨다
 if(d<200){fps+=d;if(++fn===50){const a=fps/fn;fps=fn=0;if(a>34&&opt.dpr>.8){opt.dpr=Math.max(.8,Math.min(devicePixelRatio,opt.dpr)*.8);size()}}}}
window.__hold=v=>hold=v;
boot().catch(e=>{console.error(e);fail('불러오지 못했습니다. 새로 고쳐 주세요.')});
