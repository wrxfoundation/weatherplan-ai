// 길가의 물건: 실외기 · 배전함 · 의자 · 상자 · 드럼통 · 부표 · 바위. 실물을 스캔한 CC0 자료를 줄여 담았다(tools/make-sim-props.py)
// 가까이 있는 것만 그린다. 바람이 세지면 날아가고, 물이 차면 뜨거나 넘어진다. 도시가 다 뜬 뒤에 따로 받아 와서 여는 시간을 늘리지 않는다
import{T,SKY,SKYU,STATE,pick,fogOut,loadTex,alive}from'./mat.js';
import{NX,W,D,cx,cz,ix,iz,coast,height,riverX,QUAY,RX,RZ,LANDX,clamp,lerp,rng}from'./world.js';
// 이름: [날아가기 시작하는 바람 m/s, 뜨는 물 깊이 m(0 이면 뜨지 않고 넘어진다), 물에 잠기는 깊이 m]. 값은 이 체험에서 어림해 정했다. 0 은 움직이지 않는 것
const K={ac:[44,0],acr:[44,0],boxb:[52,0],boxg:[56,0],barr:[0,0],barr2:[0,0],hyd:[0,0],can:[19,.35,.4],bag:[15,.15,.2],carton:[12,.08,.1],crate:[16,.12,.1],ccar:[70,.5,.55],tyre:[34,.4,.45],chair:[15,.2,.25],table:[21,.3,.5],picnic:[38,.35,.4],planter:[33,.4,.3],drum:[26,.35,.5],buoy:[0,0],rock1:[0,0],rock2:[0,0],rock3:[0,0]};
const M4=new T.Matrix4(),Q=new T.Quaternion(),EU=new T.Euler(),P3=new T.Vector3(),S3=new T.Vector3();
export async function loadProps(base){
 const[man,buf,d,n]=await Promise.all([fetch(base+'props.json').then(r=>r.json()),fetch(base+'props.bin').then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),loadTex(base+'prop-d.webp'),loadTex(base+'prop-n.webp')]),g={};
 for(const t of[d,n]){t.colorSpace=T.NoColorSpace;t.flipY=false;t.anisotropy=4;t.needsUpdate=true}
 for(const[k,m]of Object.entries(man)){const v=new Int16Array(buf,m.v,m.nv*8),b=new Int8Array(buf,m.v,m.nv*16),u=new Uint16Array(buf,m.v,m.nv*8),N=m.nv,p=new Float32Array(N*3),q=new Int8Array(N*4),t=new Uint16Array(N*2);for(let i=0;i<N;i++){for(let a=0;a<3;a++){p[i*3+a]=v[i*8+a]*m.s;q[i*4+a]=b[i*16+8+a]}t[i*2]=u[i*8+6];t[i*2+1]=u[i*8+7]}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('normal',new T.BufferAttribute(q,4,true));G.setAttribute('aUv',new T.BufferAttribute(t,2,true));G.setIndex(new T.BufferAttribute(new Uint16Array(buf,m.i,m.ni),1));G.userData=m;g[k]=G}
 return{g,d,n}}
function material(U,d,n){const m=new T.MeshStandardMaterial({color:0xffffff,roughness:1,side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,pick(U,[...SKYU,...STATE]),{pD:{value:d},pN:{value:n}});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aUv;attribute vec4 iS;varying vec2 vU;varying vec4 vS;varying vec3 vWp,vWn;varying float vY;').replace('#include <begin_vertex>','vec3 transformed=position;vU=aUv;vS=iS;vWp=(instanceMatrix*vec4(position,1.)).xyz;vWn=normalize(mat3(instanceMatrix)*normal);vY=vWp.y;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 uniform sampler2D pD,pN,noise;uniform float wet,snow,dry,time;varying vec2 vU;varying vec4 vS;varying vec3 vWp,vWn;varying float vY;${SKY}float gR;vec2 gN;`)
 .replace('#include <color_fragment>',`{vec3 n=texture2D(pN,vU).rgb;gN=n.rg*2.-1.;gR=max(n.b,.2);vec3 bc=pow(texture2D(pD,vU).rgb,vec3(2.2))*mix(.78,1.12,vS.x);vec4 nz=texture2D(noise,vWp.xz/3.+vWp.y*.3+vS.x);float up=smoothstep(.45,.8,normalize(vWn).y);
 float mk=smoothstep(vS.y+.12,vS.y-.1,vY+nz.g*.25)*step(.05,vS.z);bc=mix(bc,vec3(.135,.105,.07)*(.8+.4*nz.g),mk*.8);gR=mix(gR,.8,mk);
 bc*=mix(.62,1.,smoothstep(0.,.35,vY-vS.w));float w=wet*(.4+.6*up);bc*=1.-w*.34;gR=mix(gR,.18+.4*nz.g,w*.7);
 float sn=smoothstep(.12,.3,snow*2.2*up+(nz.g-.5)*.22*step(.01,snow));bc=mix(bc,vec3(.8,.84,.9),sn);gR=mix(gR,.85,sn);gN*=1.-sn;bc=mix(bc,bc*vec3(1.08,.98,.8)+vec3(.05,.036,.016),dry*.3*(.4+.6*up));diffuseColor.rgb=bc;}`)
 .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*glowAt(vWp.xz+vWn.xz*.5);')
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;')
 .replace('#include <normal_fragment_maps>',`{vec3 e0=dFdx(-vViewPosition),e1=dFdy(-vViewPosition);vec2 a=dFdx(vU),b=dFdy(vU);vec3 p1=cross(e1,normal),p0=cross(normal,e0);vec3 t=p1*a.x+p0*b.x,u=p1*a.y+p0*b.y;float l=max(dot(t,t),dot(u,u));if(l>0.){float k=inversesqrt(l);normal=normalize(t*k*gN.x-u*k*gN.y+normal*sqrt(max(.05,1.-dot(gN,gN))));}}`)
 .replace('#include <opaque_fragment>','#include <opaque_fragment>\n'+fogOut).replace('#include <fog_fragment>','').replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','');alive(s,U)};m.customProgramCacheKey=()=>'prop';return m}
export class Props{
 constructor(city,set){this.city=city;this.view=city.view;this.sets={};this.items=[];this.live=[];this.at=[1e9,0,0];const mat=material(city.view.U,set.d,set.n);
  for(const k in set.g){const g=set.g[k],cap=k==='barr'?90:64,m=new T.InstancedMesh(g,mat,cap),s=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);s.setUsage(T.DynamicDrawUsage);g.setAttribute('iS',s);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.count=0;m.visible=false;city.group.add(m);const b=g.userData.box;this.sets[k]={m,s,cap,box:b,r:Math.max(b[1][0],b[1][1],b[1][2])}}}
 add(k,x,z,ry=0,o={}){const c=this.city,b=this.sets[k].box,s=o.s||1,it={k,x,z,y:(o.y??c.y(x,z))-(o.sink||0)*s,rx:0,ry,rz:0,s,seed:this.R(),r:this.R(),mud:-99,...o};it.g=it.y;it.half=Math.min(b[1][0],b[1][2])*s;this.items.push(it);return it}
 // 바위가 비탈에 떠 보이지 않게, 둘레에서 가장 낮은 땅에 맞춘다
 low(x,z,r){let m=9e9;for(const[a,b]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]])m=Math.min(m,this.view.meshY(x+a,z+b));return m}
 // 도시를 지을 때마다 같은 자리에 놓는다
 place(){const c=this.city,R=this.R=rng(501),few=this.view.opt.small?.6:1,yes=p=>R()<p*few;this.items=[];this.live=[];const A=(...a)=>this.add(...a);
  for(const b of c.blds){const q=b.b?.box;if(!q||b.K.crane||b.y>30)continue;const X=q[1][0],Z=q[1][2],co=Math.cos(b.ry),si=Math.sin(b.ry),L=(k,x,z,ry=0,o)=>{const wx=b.x+x*co+z*si,wz=b.z-x*si+z*co,n=c.occ[iz(wz)*NX+ix(wx)];if(n<-1||n>0&&c.blds[n-1]!==b||RZ.some(r=>Math.abs(wz-r)<5.95)||RX.some(r=>Math.abs(wx-r)<5.95))return null;return A(k,wx,wz,b.ry+ry,{own:b,...o})},s=R()<.5?1:-1,H=Math.PI/2;
   if(b.K.home&&b.K.c!=='rc'){if(yes(.55))L(R()<.6?'ac':'acr',s*(X+.3),lerp(-Z*.6,Z*.5,R()),s*H);if(yes(.3)){const z=Z+.7,x=-s*X*.7;L('bag',x,z,R()*6);if(R()<.6)L('bag',x+.55,z+.1,R()*6,{s:.85});if(R()<.5)L('carton',x-.7,z,R()*6)}if(yes(.22)){const z=lerp(-Z*.5,Z*.3,R());L('crate',-s*(X+.45),z,H);if(R()<.6)L('crate',-s*(X+.45),z,H+.1,{lift:.26})}if(yes(.16))L('planter',s*X*.4,Z+.5);if(yes(.12))L('chair',-s*X*.3,Z+.8,R()-.5);if(yes(.1))L('can',s*X*.85,Z+.5,R()*6)}
   else if(b.type==='shop1'||b.type==='shop2'){if(yes(.6)){L('table',s*X*.45,Z+.45,H)}if(yes(.5))for(let i=0;i<3;i++)L('chair',-s*X*(.2+.25*i),Z+.45,(R()-.5)*1.2);if(yes(.45))L('planter',s*X*.8,Z+.35);for(let i=0;i<2;i++)if(yes(.6))L('ac',s*(X+.3),-Z*.6+i*1.1,s*H);if(yes(.5)){L('bag',-s*X*.7,-Z-.6,R()*6);L('bag',-s*X*.7+.6,-Z-.5,R()*6);L('carton',-s*X*.7-.7,-Z-.5,R()*6);L('can',-s*X*.7+1.4,-Z-.6,R()*6)}if(yes(.25))L('crate',s*X*.2,-Z-.5,R())}
   else if(b.type==='warehouse'){for(let i=0;i<5;i++)if(yes(.8))L('drum',-X+1+i*.72,Z+.6+(i%2)*.5,R()*6);for(let i=0;i<4;i++)if(yes(.7)){const x=X-1.2-(i>>1)*.62;L('tyre',x,Z+.6,R()*6,{lie:1,lift:(i%2)*.19})}for(let i=0;i<6;i++)if(yes(.8))L('crate',X*.2+(i%3)*.56,Z+.6,0,{lift:(i/3|0)*.26})}
   else if(b.type==='office'||b.type==='hospital'||b.type==='tower'||b.type==='school'||b.type.startsWith('apt')){for(let i=0;i<3;i++)if(yes(.5))L('planter',(i-1)*X*.5,Z+1);if(b.type.startsWith('apt')){if(yes(.8))L('boxg',s*(X-1),Z+1.3);for(let i=0;i<4;i++)if(yes(.6))L('bag',-s*(X-1-i*.6),Z+1.6,R()*6)}}}
  // 큰길가: 배전함과 소화전
  for(const z of RZ)for(let x=LANDX[0]+20;x<LANDX[1]-6;x+=31){if(x>-106&&x<22)continue;if(RX.some(r=>Math.abs(x-r)<9))continue;const u=R();if(u<.42)A(R()<.5?'boxg':'boxb',x,z-7.5);else if(u<.68)A('hyd',x,z-7);else if(u<.8)A('bag',x,z-7.3,R()*6)}
  // 「가게 앞」 시점에서 보이는 길가
  for(const[k,x,z,r]of[['boxg',-344,47.6,0],['planter',-337.5,48.1,0],['planter',-334.6,48.1,0],['table',-341,48.1,1.57],['bag',-345.6,47.9,1],['bag',-346.3,48,3],['carton',-347.1,48,.4],['can',-328.5,48,2]])A(k,x,z,r);
  // 골목에 세워 둔, 덮개 씌운 차
  for(let t=0,n=0;t<500&&n<18*few;t++){const i=ix(lerp(LANDX[0]+10,LANDX[1]-10,R())),j=iz(lerp(RZ[4],RZ[0],R()));if(!c.free(i,j,1,1)||c.bed[j*NX+i]>16)continue;A('ccar',cx(i),cz(j),R()<.5?0:Math.PI/2);n++}
  // 부두: 콘크리트 막이, 낡은 타이어, 상자
  for(let x=QUAY.x0+8;x<QUAY.x1-6;x+=1.62){if(Math.sin(x*.045)>.35)A(R()<.82?'barr':'barr2',x,QUAY.z-6.5+(R()-.5)*.12,(R()-.5)*.06)}
  for(let i=0;i<16*few;i++){const x=lerp(44,100,R());A(['crate','drum','tyre','crate'][i%4],x,QUAY.z-9-R()*3,R()*6,i%4===2?{lie:1}:{})}
  // 바닷가 쉼터
  for(let i=0;i<9*few;i++){const x=lerp(-366,-126,R()),z=coast(x)-lerp(30,40,R());if(z<RZ[0]+9)continue;A('picnic',x,z,R()*3)}
  for(let i=0;i<12*few;i++){const x=lerp(-370,-122,R());A('chair',x,coast(x)-lerp(10,22,R()),R()*6)}
  // 갯바위와 강가의 돌
  for(let t=0,n=0;t<6000&&n<110*few;t++){const x=lerp(-585,585,R()),z=lerp(60,420,R());if(Math.abs(x)<388)continue;const h=height(x,z);if(h<-1.6||h>3.2)continue;const k=['rock2','rock3','rock1'][n%3],s=(k==='rock1'?9:k==='rock2'?1.6:2.4)*(.6+R()*R()*2.6);A(k,x,z,R()*6,{s,y:this.low(x,z,s*(k==='rock1'?.13:.6)),sink:k==='rock1'?.03:.2});n++}
  for(let i=0;i<46*few;i++){const z=lerp(-300,40,R()),x=riverX(z)+(R()<.5?-1:1)*lerp(17,24,R()),h=c.y(x,z);if(h>4||[54,-66,-186].some(b=>Math.abs(b-z)<10))continue;A(i%2?'rock2':'rock3',x,z,R()*6,{s:.7+R()*1.5,y:this.low(x,z,.9),sink:.2})}
  for(const[x,z]of[[34,322],[152,348],[-150,300],[-300,270]])A('buoy',x,z,R()*6,{s:1.7,moor:1,y:-1.1});
  for(const p of this.items){if(p.lift){p.y+=p.lift;p.g=p.y}if(p.lie){p.rx=Math.PI/2;p.y+=.09;p.g=p.y-.09}}
  this.at[0]=1e9}
 wall(x,y,z){const c=this.city,n=c.occ[iz(z)*NX+ix(x)];if(!(n>0))return false;const b=c.blds[n-1],q=b.b?.box;if(!q||b.st===2||y>b.y+q[1][1])return false;const co=Math.cos(b.ry),si=Math.sin(b.ry),dx=x-b.x,dz=z-b.z;return Math.abs(dx*co-dz*si)<q[1][0]&&Math.abs(dx*si+dz*co)<q[1][2]}
 loose(p,dx,dz,v,up){if(!p.on){p.on=1;this.live.push(p)}p.vx=dx*v;p.vz=dz*v;p.vy=up;p.air=1;p.fl=0;p.sp=(1+p.seed*4)*(p.k==='ccar'?.5:1)}
 tip(p,dx,dz){if(p.tip)return;p.tip=.01;p.fd=Math.atan2(dx,dz)-p.ry;if(!p.on){p.on=1;this.live.push(p)}}
 // 피해 판정: 1초에 다섯 번쯤
 judge(V,at){const w=this.city.w,wet=V.water!==false,windy=V.wind>10||V.at;for(const p of this.items){const[wd,dr]=K[p.k];if(p.moor)continue;if(!wd&&!p.own)continue;
   if(p.own&&p.own.st===2&&!p.on&&(p.own.K.c!=='wood'||!wet||p.r<.6)){const a=p.r*6.28;wd&&dr?this.loose(p,Math.cos(a),Math.sin(a),2,2):this.tip(p,Math.cos(a),Math.sin(a))}
   if(wet){const k=w.at(p.x,p.z),H=w.h[k],v=Math.hypot(w.u[k],w.v[k]);if(H>.1){const m=w.top[k];if(m>p.mud){p.mud=m;p.muddy=1}}if(!p.fl&&!p.air&&dr&&H>dr&&(v>.25||p.on)){p.fl=1;p.vx??=0;p.vz??=0;if(!p.on){p.on=1;this.live.push(p)}}else if(!dr&&wd&&H>.7&&v>2)this.tip(p,w.u[k],w.v[k]);if(H>.3)continue}
   if(windy&&wd&&!p.air){const[u,dx,dz]=at(p.x,p.z),t=wd*(.88+.3*p.seed);if(u>t){if(dr){if(!p.on||p.r<.5||u>t*1.25)this.loose(p,dx,dz,u*.22,2+Math.min(7,(u-t)*.3)+p.seed*2)}else this.tip(p,dx,dz)}}}}
 tick(dt,sdt,t,V){if(this.live.length){const c=this.city,w=c.w,dir=V.dir||[0,-1],l=Math.hypot(...dir)||1;for(const p of this.live){const[wd,dr,sink]=K[p.k];
    if(p.tip&&p.tip<1){p.tip=Math.min(1,p.tip+dt*(p.tip*3+.3));p.rx=Math.cos(p.fd)*1.5*p.tip;p.rz=-Math.sin(p.fd)*1.5*p.tip;p.y=p.g+p.tip*p.half;continue}
    if(p.air){let u,dx,dz;if(V.at)[u,dx,dz]=V.at(p.x,p.z);else{u=V.wind;dx=dir[0]/l;dz=dir[1]/l}const f=Math.min(1,dt*9/wd);p.vx+=(dx*u*.7-p.vx)*f;p.vz+=(dz*u*.7-p.vz)*f;p.vy-=9.8*dt;if(V.at&&V.mode==='tornado'&&u>wd)p.vy+=11*dt*(wd<30?1:.6);const x=p.x+p.vx*dt,z=p.z+p.vz*dt;if(Math.abs(x)>590||Math.abs(z)>500){p.air=0;p.y=-60;p.dead=1;continue}
     if(this.wall(x,p.y,z)){p.vx*=-.25;p.vz*=-.25;p.sp*=.6}else{p.x=x;p.z=z}p.y+=p.vy*dt;p.rx+=p.sp*dt;p.rz+=p.sp*.7*dt;p.ry+=p.sp*.4*dt;const k=w.at(p.x,p.z),H=V.water===false&&c.bed[k]>0?0:w.h[k],g=c.y(p.x,p.z);
     if(H>.3&&p.y<w.top[k]){p.air=0;p.fl=1}else if(p.y<g+p.half*.6&&p.vy<0){p.y=g+p.half*.6;if(p.vy<-2.5){p.vy*=-.32;p.vx*=.6;p.vz*=.6;p.sp*=.6}else{p.air=0;const H=Math.PI/2;p.rx=Math.round(p.rx/H)*H;p.rz=Math.round(p.rz/H)*H;const up=Math.abs(Math.cos(p.rx)*Math.cos(p.rz))>.5,ups=Math.cos(p.rx)*Math.cos(p.rz)>.5;p.y=g+(ups?0:up?this.sets[p.k].box[1][1]*p.s:p.half);p.g=p.y}}continue}
    if(p.fl){const k=w.at(p.x,p.z),H=w.h[k],g=c.bed[k];if(H>dr){const f=1-Math.exp(-sdt*1.1);p.vx=lerp(p.vx||0,w.u[k],f);p.vz=lerp(p.vz||0,w.v[k],f)}else{p.vx*=Math.exp(-sdt*2);p.vz*=Math.exp(-sdt*2)}const x=clamp(p.x+p.vx*sdt,-590,590),z=p.z+p.vz*sdt,k2=w.at(x,z);if(!this.wall(x,p.y,z)&&w.b[k2]-c.bed[k2]<20&&w.b[k2]<w.top[k]+.3){p.x=x;p.z=Math.min(z,880)}else{p.vx*=-.2;p.vz*=-.2}const on=H>dr;p.y+=((on?w.top[k]-sink*p.s+Math.sin(t*2.2+p.seed*20)*.05:c.y(p.x,p.z))-p.y)*Math.min(1,dt*5);if(on){p.ry+=(p.seed-.5)*.3*sdt*Math.min(3,Math.hypot(p.vx,p.vz));p.rx+=((p.lie?1.57:0)+Math.sin(t*1.4+p.seed*9)*.22-p.rx)*Math.min(1,dt*2);p.rz+=(Math.cos(t*1.2+p.seed*7)*.22-p.rz)*Math.min(1,dt*2)}}}}
  const w=this.city.w;for(const p of this.items)if(p.moor&&w){const k=w.at(p.x,p.z);p.y=w.top[k]-1.15+Math.sin(t*1.3+p.seed*9)*.12*this.view.U.wave.value;p.rx=clamp(w.v[k]*.09,-.7,.7)+Math.sin(t*1.1+p.seed*6)*.07*Math.min(3,this.view.U.wave.value);p.rz=clamp(-w.u[k]*.09,-.7,.7)+Math.cos(t*.9+p.seed*5)*.07*Math.min(3,this.view.U.wave.value)}
  const f=this.live.length>0||this.move>0;this.move=0;return this.draw(f)}
 // 보는 자리에서 가까운 것만 그린다. 작은 물건일수록 가까워야 나온다
 draw(force){const c=this.view.cam.position,a=this.at,mv=Math.hypot(c.x-a[0],c.y-a[1],c.z-a[2])>5;this.n=(this.n||0)+1;if(!mv&&!force&&this.n%4)return false;if(mv)this.at=[c.x,c.y,c.z];for(const k in this.sets){const s=this.sets[k];s.l=[];s.far=(50+s.r*85)**2}
  for(const p of this.items){const s=this.sets[p.k],d=(p.x-c.x)**2+(p.y-c.y)**2+(p.z-c.z)**2;if(!p.dead&&d<s.far*p.s*p.s){p.d=d;s.l.push(p)}}
  for(const k in this.sets){const s=this.sets[k];if(s.l.length>s.cap){s.l.sort((x,y)=>x.d-y.d);s.l.length=s.cap}s.l.forEach((p,i)=>{EU.set(p.rx,p.ry,p.rz,'YXZ');M4.compose(P3.set(p.x,p.y,p.z),Q.setFromEuler(EU),S3.setScalar(p.s));s.m.setMatrixAt(i,M4);s.s.setXYZW(i,p.seed,p.mud,p.muddy&&!p.fl?1:0,p.air||p.fl?-99:p.g)});s.m.count=s.l.length;s.m.visible=s.l.length>0;s.m.instanceMatrix.needsUpdate=s.s.needsUpdate=true}
  return mv||force}}
