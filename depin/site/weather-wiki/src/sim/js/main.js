// 재난 체험: 준비 → 재난 → 결과. 재해마다 다른 것은 hz/ 에 있고, 여기서는 시간을 돌리고 도시 · 물 · 그림 · 조작을 잇는다
import{View,loadModels,T}from'./scene.js';import{City,lots}from'./city.js';import{Props,loadProps}from'./props.js';import{loadFleet,enlist}from'./fleet.js';import{signTex}from'./signs.js';import{Glow}from'./glow.js';import{loadTex}from'./mat.js';import{Water}from'./water.js';import{FX}from'./fx.js';import{UI,$}from'./ui.js';import{Sound}from'./audio.js';
import{plantCrags}from'./crag.js';import{loadLand,NX,NZ,DX,W,D,cx,cz,ix,iz,makeBed,isRiver,riverX,clamp,lerp,coast}from'./world.js';import{HZ,byId}from'./hz/index.js';import{TOOLS,BUDGET}from'./rules.js';
const Q=new URLSearchParams(location.search),small=matchMedia('(max-width:860px)').matches,low=Q.has('low')||(navigator.hardwareConcurrency||8)<4,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const opt={small,low,calm,off:Q.get('off')||'',sway:!small&&!low,dpr:small?1.6:1.75,msaa:low?0:4,shadow:small||low?1536:2560,near:low?1536:small?2048:4096,ao:!low,ground:small?1.7:3,tex:small||low?256:512,aniso:small?2:4,rain:low?2600:small?4200:9000,puffs:low?240:small?420:900,trees:low?2600:small?5600:14000,...(Q.has('dpr')&&{dpr:+Q.get('dpr')})};
const S={mode:byId[Q.get('m')]?Q.get('m'):'typhoon',tide:0,night:0,o:Object.fromEntries(HZ.map(h=>[h.id,Object.fromEntries(h.opts.map(o=>[o.k,o.def]))]))};const DT=.17,TIDE=1;
const canvas=$('#c'),snd=new Sound;let view,city,w,fx,bed,river,ui,E=null,tool=null,used=0,prev=null,t=0,last=0,shT=0,undo=[],hold=false,ghost,glow,sheetH=0;const REST={wind:4,dir:[3,-2]};
const mod=()=>byId[S.mode],fail=(t='이 기기에서는 입체 화면을 열 수 없습니다',m='다른 브라우저나 컴퓨터에서 열어 주세요.')=>{$('#lt').textContent=t;$('#lp').textContent=m;$('#lb').hidden=true};

// ── 시점
const CAMS=[['내려다보기',[-455,172,572],[8,66,-24]],['바닷가',[-226,7.5,82],[-186,3,190]],['골목',[-256,9,34],[-330,5,-60]],['가게 앞',[-318,3.4,57],[-352,2.6,46],1],['높은 건물',[186,121,-92],[60,0,170]],['부두',[420,46,250],[190,6,110]],['하늘 위',[0,980,300],[0,0,10]]];let camI=0,fly=null;
// 카메라가 건물 속에 들어가거나 바로 앞 건물에 가리지 않게 자리를 올린다
const clearCam=(p,q)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d)||1;let y=p[1];for(let n=0;n<14;n++){let bad=0;for(const r of[0,9,18,30,44])if(r<l*.6&&city.roof(p[0]+d[0]*r/l,p[2]+d[2]*r/l)>y+(q[1]-y)*r/l-2)bad=1;if(!bad)break;y+=6}return[p[0],y,p[2]]};
const goCam=(p,q,s=1.8,raw)=>{if(city&&!raw)p=clearCam(p,q);fly={a:view.cam.position.clone(),b:new T.Vector3(...p),c:view.ctl.target.clone(),d:new T.Vector3(...q),t:0,s:calm?.01:s}};
const cam=(i,s)=>{camI=i;const[,p,q,raw]=CAMS[i];const k=view.cam.aspect<.8&&p[1]>30?1.32:1;goCam([p[0]*k,p[1]*k,p[2]*k],q,s,raw)};
const off={x:0,y:0};const offset=now=>{const W0=innerWidth,H0=innerHeight,nar=W0<=860,x=nar?0:document.body.dataset.state==='ready'?46:150,y=nar?sheetH*.42:0,dx=x-off.x,dy=y-off.y;if(!now&&Math.abs(dx)+Math.abs(dy)<.3)return;const k=now?1:.07;off.x+=dx*k;off.y+=dy*k;view.cam.setViewOffset(W0,H0,off.x,off.y,W0,H0)};

// ── 준비
// 진행 막대: 받은 파일의 크기만큼 찬다. 뒤의 한 칸은 도시를 짓는 몫
let got=0;const say=kb=>{got+=kb;const p=Math.min(.9,got/9450*.9);$('#lb').style.setProperty('--p',Math.max(.03,p));$('#lb').setAttribute('aria-valuenow',Math.round(p*100))};
async function boot(){
 try{view=new View(canvas,opt)}catch(e){console.error(e);return fail()}
 await loadLand('assets/land.bin',say);bed=makeBed();river=bed.map((_,k)=>isRiver(cx(k%NX),cz(k/NX|0))&&bed[k]<20?1:0);const[models]=await Promise.all([loadModels('assets/',say),new Promise(r=>setTimeout(r,20)).then(()=>view.init('assets/',lots,bed,say))]);$('#lp').textContent='집과 나무를 놓는 중. 거의 다 됐습니다';$('#lb').style.setProperty('--p',.97);$('#lb').setAttribute('aria-valuenow',97);await new Promise(r=>setTimeout(r,20));
 fx=view.fx=new FX(view,opt,view.fxT);glow=new Glow(view);city=new City(view,models,bed);w=new Water(bed);
 ui=new UI(S,{tool:onTool,pick:onPick,change:onChange,act:onAct,sheet:h=>{sheetH=h}});
 ghost=new T.Mesh(new T.BoxGeometry(1,1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color('#1f5f9e')}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c*1.6,.5);}'}));ghost.visible=false;ghost.renderOrder=30;view.scene.add(ghost);
 size();addEventListener('resize',size);const k=view.cam.aspect<.8?1.32:1;view.cam.position.set(-300*k,60*k,520*k);view.ctl.target.set(40,62,-20);calmSea();budget();cam(0,3.2);
 view.ctl.addEventListener('start',()=>{fly=null;if(E)E.auto=false});pointer();
 for(let i=0;i<2;i++)frame(performance.now(),1);ui.state('ready');if(!Q.has('still'))requestAnimationFrame(loop);loadProps('assets/').then(p=>{city.props=new Props(city,p);city.props.place();city.props.draw(true);view.shadows()}).catch(e=>console.warn(e));signTex(small).then(t=>view.U.signs.value=t);loadTex('assets/shop.webp',t=>{t.colorSpace=T.NoColorSpace;t.flipY=false;t.anisotropy=4;t.needsUpdate=true}).then(t=>view.U.shopIn.value=t).catch(e=>console.warn(e));plantCrags(view,'assets/crags.bin').then(()=>view.shadows()).catch(e=>console.warn(e));loadFleet('assets/').then(f=>{enlist(city,f);view.shadows()}).catch(e=>console.warn(e));window.__sim={S,view,city,w,fx,ui,start,step:frame,get run(){return E},finish,cam,goCam,onAct,budget,rebuild}}
const size=()=>{view.size(innerWidth,innerHeight);offset(1)};
function calmSea(){city.toWater(w);w.reset(S.tide*TIDE,river);w.inflow=45;w.rain=w.drain=w.inc=0;w.b0=S.tide*TIDE;w.gauge=0;for(let i=0;i<60;i++)w.step(DT);w.post(1,0);w.max.fill(0);w.flux.fill(0);view.pushWater(w);view.pushFar(()=>0);for(const c of[0,1,2])view.mark(c,()=>0);const U=view.U;U.sea.value=S.tide*TIDE;U.wet.value=U.snow.value=U.dry.value=U.ice.value=0;U.leaf.value.set(1,1,1);if(view.comp){view.comp.uniforms.heat.value=0;view.comp.uniforms.sat.value=1.12;view.comp.uniforms.grade.value.set(1,1,1)}city.closeGate(w,false)}
const rebuild=()=>{city.build();calmSea();view.shadows()};
const costOf=u=>u.free?0:u.cost,budget=()=>{used=city.user.reduce((a,u)=>a+costOf(u),0)+(city.gate?TOOLS.gate.c:0)+[...city.removed].length*TOOLS.clear.c;ui.budget(used,tool,undo.length>0)};
function onChange(k){if(!w||E)return;if(k==='tide')calmSea();if(k==='night')view.setNight(S.night)}
function onPick(k){tool=k===tool?null:k;if(tool==='gate'){save();city.gate=city.gate?0:1;if(city.gate&&used+TOOLS.gate.c>BUDGET){city.gate=0;undo.pop();ui.toast('점수가 모자랍니다')}else{ui.toast(city.gate?'강어귀에 수문을 놓았습니다. 재난이 오면 닫힙니다':'수문을 치웠습니다');goCam([-250,120,300],[riverX(96),0,96])}tool=null;rebuild()}if(tool&&TOOLS[tool].hill&&!E)goCam([-330,150,60],[-250,20,-260]);if(ghost)ghost.visible=false;view&&(view.ctl.enableRotate=!tool);if(city&&ui)budget()}
function onTool(k,b){if(k==='cam'){const i=(camI+1)%CAMS.length;cam(i);if(E)E.auto=false;ui.toast(CAMS[i][0])}else if(k==='depth'){const v=view.U.depthView,on=!v.value;v.value=on?1:0;b.setAttribute('aria-pressed',on);$('#lg').hidden=!on}else if(k==='snd'){if(snd.on)snd.stop();else snd.start();ui.snd(snd.on)}}
const save=()=>{undo.push([city.user.slice(),city.gate,new Set(city.removed)]);if(undo.length>60)undo.shift()};
function onAct(a){if(a==='go'||a==='again')start();else if(a==='undo'){const u=undo.pop();if(u){[city.user,city.gate,city.removed]=u;rebuild();budget()}}else if(a==='wipe'){save();city.user=[];city.gate=0;city.removed=new Set;rebuild();budget();ui.toast('놓은 것을 모두 치웠습니다','되돌리기',()=>onAct('undo'))}else if(a==='pause'){E.pause=!E.pause;ui.pause(E.pause)}else if(a==='fast'){E.fast=!E.fast;$('[data-a=fast]').setAttribute('aria-pressed',E.fast);$('[data-a=fast]').textContent=E.fast?'보통으로':'빠르게'}else if(a==='end')finish();else if(a==='back'||a==='try'){const r=E?.res;if(a==='try')r?.tryIt?.();reset();if(a==='try'&&r?.tool)setTimeout(()=>{ui.pan('bld');onPick(r.tool)},60)}}
function reset(){E=null;view.mood({haze:1,dim:1,sun:1});view.sky('clear',1.6);rebuild();ui.dis();ui.state('ready');cam(0);ui.cap();view.setNight(S.night)}

// ── 도시에 놓기
function hit(e){const r=canvas.getBoundingClientRect(),c=view.cam,p=new T.Vector3((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1,.5).unproject(c),o=c.position,d=p.sub(o).normalize(),bl=tool&&TOOLS[tool].how==='bld';for(let s=5,q=5;s<2600;s+=q){q=Math.max(bl?1:1.5,s*(bl?.004:.006));const x=o.x+d.x*s,y=o.y+d.y*s,z=o.z+d.z*s;if(Math.abs(x)<W/2-6&&Math.abs(z)<D/2-6&&bl){const n=city.occ[iz(z)*NX+ix(x)],b=n>0?city.blds[n-1]:null;if(b&&y<b.y+(b.b?.box[1][1]||4))return[ix(x),iz(z)]}if(y<Math.max(city.y(x,z),S.tide*TIDE-1))return Math.abs(x)<W/2-6&&Math.abs(z)<D/2-6?[ix(x),iz(z)]:null}return null}
const okCell=(k,u)=>{const b=bed[k],o=city.occ[k];if(u.hill)return b>7&&(o===0||o===-4);return b>-1.2&&b<40&&(o===0||o===-2&&!isRiver(cx(k%NX),cz(k/NX|0)))};
const poleAt=(i,j)=>{const x=cx(i),z=cz(j);return city.poles.filter(p=>!p.gone).map(p=>[Math.hypot(p.x-x,p.z-z),p]).sort((a,b)=>a[0]-b[0])[0]},bldAt=(i,j)=>{const n=city.occ[j*NX+i];return n>0?city.blds[n-1]:null};
const fits={roof:b=>b.K.tile||b.K.c==='light',cool:b=>b.K.c!=='open',prop:b=>b.K.tile||b.K.c==='light',cover:b=>b.K.home,net:b=>b.K.c==='light'||b.K.c==='wood',rod:b=>b.K.c!=='open'};
function show(c){if(!c||!tool){ghost.visible=false;return}const u=TOOLS[tool],[i,j]=c;let n=1,m=1,h=u.h||(tool==='forest'?8:tool==='fbreak'?12:5),ok,x,z;if(u.how==='foot'){[n,m]=u.f;h=tool==='apt'?44:tool==='pond'?1:tool==='shelter'?16:6;ok=city.free(i-(n>>1),j-(m>>1),n,m)}else if(u.how==='bld'){if(u.pole){const q=poleAt(i,j);ok=q&&q[0]<16;if(ok){x=q[1].x;z=q[1].z;h=10}}else{const b=bldAt(i,j);ok=b&&fits[tool](b);if(b){x=b.x;z=b.z;n=(b.b?.box[1][0]||5)/3;m=(b.b?.box[1][2]||5)/3;h=(b.b?.box[1][1]||6)+.6}}}else if(u.how==='clear'){const o=city.occ[j*NX+i];ok=o>0||o<=-3;h=9}else ok=okCell(j*NX+i,u);x??=cx(i-(n>>1))-3+n*3;z??=cz(j-(m>>1))-3+m*3;ghost.position.set(x,city.y(x,z)+h/2,z);ghost.scale.set(n*DX,h,m*DX);ghost.material.uniforms.c.value.set(ok?'#1f5f9e':'#b63f19');ghost.visible=true}
function place(c,path){const[i,j]=c,k=j*NX+i,u=TOOLS[tool];if(u.how==='clear'){const o=city.occ[k];if(o>0){const b=city.blds[o-1];if(b.user)city.user=city.user.filter(u=>!(u.i!==undefined&&b.cells.includes(u.j*NX+u.i)));else if(b.id){if(used+1>BUDGET)return'점수가 모자랍니다';city.removed.add(b.id)}else return'이 건물은 치울 수 없습니다'}else if(o<=-3)city.user=city.user.filter(u=>u.k!==k&&!(u.i!==undefined&&i>=u.i&&i<u.i+4&&j>=u.j&&j<u.j+3));else return'치울 것을 눌러 주세요';return''}
 const cost=u.c;if(used+cost>BUDGET)return'점수가 모자랍니다';if(u.how==='foot'){const a=i-(u.f[0]>>1),b=j-(u.f[1]>>1);if(!city.free(a,b,...u.f))return'평평한 빈 땅에 놓으세요. 건물이 있으면 치우기로 먼저 비웁니다';city.user.push({t:tool,i:a,j:b,cost})}
 else if(u.how==='bld'){if(u.pole){const q=poleAt(i,j);if(!q||q[0]>16)return path?'':'전봇대를 눌러 주세요';city.user.push({t:tool,row:q[1].row,cost})}else{const b=bldAt(i,j);if(!b||!fits[tool](b))return path?'':'이 건물에는 쓸 수 없습니다';if(city.user.some(v=>v.flag&&v.t===tool&&b.cells.includes(v.k)))return'';city.user.push({t:tool,k,flag:1,cost})}}
 else{if(!okCell(k,u))return path?'':u.hill?'산비탈을 눌러 주세요':'여기에는 놓을 수 없습니다';city.user.push(u.h?{t:tool==='dam'?'dam':'wall',k,h:u.h,cost}:{t:tool,k,cost});city.occ[k]=tool==='forest'?-4:-3}used+=cost;return''}
function pointer(){let down=null,lastC=null,drag=false,dirty=false;const line=(a,b,f)=>{let[x,y]=a;const[X,Y]=b;while(x!==X||y!==Y){if(Math.abs(X-x)>Math.abs(Y-y))x+=Math.sign(X-x);else y+=Math.sign(Y-y);f([x,y])}};
 const soon=()=>{if(dirty)return;dirty=true;requestAnimationFrame(()=>{dirty=false;city.build();view.shadows();budget()})};
 canvas.addEventListener('pointerdown',e=>{if(!tool||e.button||!e.isPrimary||document.body.dataset.state!=='ready')return;const c=hit(e);if(!c)return;fly=null;drag=TOOLS[tool].how==='cell'||TOOLS[tool].how==='bld';save();const m=place(c,false);if(m){undo.pop();ui.toast(m)}else soon();down=lastC=c;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!tool||!e.isPrimary)return;const c=hit(e);if(e.pointerType==='mouse'||down)show(c);if(!down||!drag||!c||(c[0]===lastC[0]&&c[1]===lastC[1]))return;let m='';line(lastC,c,q=>{if(tool==='forest'||tool==='fbreak'){for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])m=m||place([q[0]+a,q[1]+b],true)}else m=m||place(q,true)});lastC=c;if(m)ui.toast(m);soon()});
 const up=()=>{if(down){down=null;ghost.visible=false;calmSea();budget()}};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('pointerleave',()=>ghost.visible=false);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&tool)onPick(tool);if((e.ctrlKey||e.metaKey)&&e.key==='z'&&document.body.dataset.state==='ready')onAct('undo')})}

// ── 재난
function start(){tool=null;$('#toast').classList.remove('on');view.ctl.enableRotate=true;ghost.visible=false;rebuild();budget();const H=mod(),o=S.o[H.id];w.b0=S.tide*TIDE;w.gauge=0;
 E={H,o,S,T:0,s:0,p:0,dt:0,sdt:0,len:H.len(o),rate:H.rate||1,city,w,view,fx,U:view.U,pk:{sea:-9},d:{},tide:H.sea?S.tide*TIDE:0,tideName:H.sea&&S.tide?' · '+(S.tide<0?'간조':'만조'):'',caps:new Set,auto:!calm,evac:city.evac(),acc:0,j:0,g:0,cam:goCam,gate:on=>city.closeGate(w,on),say(t,s){if(E.caps.has(t))return;E.caps.add(t);ui.cap(t,s)},shake:0,shots:(typeof H.shots==='function'?H.shots(o):H.shots).map(s=>[...s])};
 ui.gauge(H.gauge);ui.kn=0;ui.pause(false);const f=$('[data-a=fast]');f.setAttribute('aria-pressed',false);f.textContent='빠르게';H.start?.(E);ui.state('run');$('#sw').blur?.()}
const near=(x,z)=>w.top[w.at(x,z)];
function disaster(dt){const H=E.H,sdt=dt*E.rate;E.dt=dt;E.sdt=sdt;E.T+=dt;E.s+=sdt;E.p=clamp(E.T/E.len);const V=H.step(E)||REST;
 if(H.water!==false){E.acc+=sdt;let n=0;const b0=performance.now();while(E.acc>=DT&&(hold||n<4||performance.now()-b0<16)){w.step(DT);E.acc-=DT;n++}if(!hold&&E.acc>DT*3)E.acc=0;w.post(Math.max(sdt,.02),V.muddy??.02)}
 const g=near(200,150);E.g=lerp(E.T<.1?g:E.g,g,Math.min(1,sdt/2.5));w.gauge=Math.max(w.gauge,E.g-E.tide);E.pk.sea=Math.max(E.pk.sea,E.g);
 E.j+=dt;if(E.j>.2){E.j=0;if(H.water===false)V.water=false;if(city.judge(V))shT=0;if(H.water!==false)view.pushStain(w);const r=E.r=city.tally(),[v,rows]=H.read(E,r);ui.meter(v,rows,E.T/E.len)}
 for(const s of E.shots)if(E.auto&&!s.d&&E.T>=s[0]){s.d=1;const k=view.cam.aspect<.8&&s[1][1]>60?1.3:1,nar=view.cam.aspect<.8?Math.min(1,Math.hypot(s[1][0]-s[2][0],s[1][1]-s[2][1],s[1][2]-s[2][2])/420)**2:0;goCam([s[1][0]*k,s[1][1]*k,s[1][2]*k],[s[2][0]-60*nar,s[2][1],s[2][2]-90*nar],s[3])}
 if(E.T>=E.len)finish();return V}
function finish(){if(!E||E.over)return;E.over=true;const r={...city.tally(),evac:E.evac},R=E.res=E.H.end(E,r);R.docs=E.H.docs||[];const key=E.H.id;prev=ui.result(R,r,prev&&prev.key===key?prev.rows:null);prev={key,rows:prev};ui.cap();ui.state('done');$('#res').focus({preventScroll:true});if(E.auto)goCam(E.H.last?.[0]||[-360,250,430],E.H.last?.[1]||[10,0,-10],5)}

// ── 들리는 자리: 바다 · 회오리 · 불까지의 거리와, 그것이 화면의 왼쪽에 있는지 오른쪽에 있는지
const hear=p=>{const a=view.ctl.target,l=Math.hypot(a.x-p.x,a.z-p.z)||1,rx=-(a.z-p.z)/l,rz=(a.x-p.x)/l,side=(x,z)=>{const q=Math.hypot(x-p.x,z-p.z)+20;return((x-p.x)*rx+(z-p.z)*rz)/q*.8},sz=Math.max(p.z,coast(p.x)+20),T=fx.tw,c=T.ctr.value;let f=0,fs=0;for(const q of fx.P)if(q.k){const g=260/(q.d+500);f+=g;fs+=g*side(q.x,q.z)}
 return{sea:Math.hypot(sz-p.z,p.y),seaP:side(p.x,sz+60),tw:T.amt.value>.02?T.amt.value/(1+Math.hypot(c.x-p.x,p.y,c.z-p.z)/170):0,twP:side(c.x,c.z),fire:Math.min(1,f),fireP:f?fs/f:0}};

// ── 한 장면
function frame(now,force){const dt=force?(typeof force==='number'?force*.0333:.0333):Math.min(.05,(now-last)/1000||.016);last=now;t+=dt;const U=view.U;U.time.value=t;
 if(fly){fly.t+=dt/fly.s;const k=fly.t>=1?1:1-(1-fly.t)**3;view.cam.position.lerpVectors(fly.a,fly.b,k);view.ctl.target.lerpVectors(fly.c,fly.d,k);const y=city.roof(view.cam.position.x,view.cam.position.z)+3;if(view.cam.position.y<y)view.cam.position.y=y;if(fly.t>=1)fly=null}
 offset();view.ctl.update();const p=view.cam.position;p.y=Math.max(p.y,city.y(p.x,p.z)+2.4,near(clamp(p.x,-590,590),clamp(p.z,-500,500))+2.4);
 let V=REST,sdt=dt,pd=dt;
 if(E&&!E.over){if(!E.pause){const n=E.fast?3:1;pd=dt*n;for(let i=0;i<n&&!E.over;i++)V=disaster(dt);sdt=dt*n*E.rate}else sdt=pd=0;E.V=V}
 else{if(E?.over){V={...E.V,wind:Math.max(3,(E.V?.wind||0)*.98),at:null,rain:0};E.V=V;if(!E.eased){E.eased=1;view.sky(E.H.after||'over',6)}view.mood({haze:lerp(view.P.haze,1,dt*.5),dim:lerp(view.P.dim,1,dt*.5),sun:lerp(view.P.sun,1,dt*.5)});E.H.rest?.(E,dt);fx.rain.amt.value*=.98;fx.tw.amt.value*=.95;if(fx.tw.amt.value<.02)fx.tm.visible=false;U.ws.value*=.985;w.inc*=.95;w.rain=0;w.sea=lerp(w.sea,S.tide*TIDE,dt*.1)}
  else{U.ws.value=5;U.wind.value.set(3,-2);U.wave.value=lerp(U.wave.value,.25,dt)}
  if(!E||E.H.water!==false){sdt=dt*2;for(let i=0;i<Math.ceil(sdt/DT);i++)w.step(Math.min(DT,sdt/Math.ceil(sdt/DT)));w.post(sdt,0)}}
 U.ft.value+=pd;if(pd>0){const m=city.tick(pd,Math.min(sdt,1.2),t,V);shT-=dt;if(m&&shT<=0){view.shadows(1);shT=small?.5:.22}const l=Math.hypot(...(V.dir||[0,1]))||1,k=V.wind*.55/l;fx.step(pd,{x:(V.dir?.[0]||0)*k,y:(V.dir?.[1]||0)*k});fx.fallStep(pd,p,view.ctl.target)}
 view.skyStep(dt);U.sea.value=w.sea;view.pushWater(w);if(city.boom){snd.boom?.(city.boom,city.bd||0);if(E)E.shake=Math.max(E.shake,city.boom*.25/(1+(city.bd||0)/600));city.boom=city.bd=0}
 if(snd.on)snd.set(V.wind,V.rain||0,V.surf||0,t,hear(p));let sh=0;if(E&&E.shake>.01&&!calm){sh=E.shake;E.shake*=Math.exp(-dt*4);p.x+=Math.sin(t*61)*sh*.4;p.y+=Math.sin(t*53)*sh*.4}view.cam.updateMatrixWorld();city.fleets?.forEach(f=>f.draw());glow.step(city,t);view.blow(dt);view.render(dt);if(sh){p.x-=Math.sin(t*61)*sh*.4;p.y-=Math.sin(t*53)*sh*.4}}
let fps=0,fn=0;function loop(now){requestAnimationFrame(loop);if(document.hidden)return;const d=now-last;frame(now);
 // 느린 기기에서는 해상도를 낮춰 움직임을 지킨다
 if(d<200){fps+=d;if(++fn===50){const a=fps/fn;fps=fn=0;if(a>34&&opt.dpr<1.3&&view.comp.lighten());else if(a>34&&opt.dpr>.75){opt.dpr=Math.max(.75,Math.min(devicePixelRatio,opt.dpr)*.8);size()}}}}
window.__hold=v=>hold=v;
boot().catch(e=>{console.error(e);fail('불러오지 못했습니다','새로 고침을 눌러 주세요.')});
