// 차와 배: 사람들이 만들어 나눠 쓰게 내놓은 모델을 줄여 담았다(tools/make-sim-fleet.py). 도시가 뜬 뒤에 따로 받아 와서, 처음에 놓인 단순한 모델과 바꾼다
// 쓰는 법은 city.js 의 Batch 와 같다. 물건마다 어느 모델인지 정하고, 가까운 것은 촘촘한 것으로 먼 것은 성근 것으로 그린다
import{T,C,SKY,SKYU,STATE,pick,fogOut,loadTex,alive}from'./mat.js';
const M4=new T.Matrix4(),Q=new T.Quaternion(),EU=new T.Euler(),P3=new T.Vector3(),S3=new T.Vector3(),WHITE=C('#ffffff');
// 갈래마다 [모델, 나올 몫]. 배는 놓을 때 정한 모델(o.v)을 쓴다
const MIX={car:[['sedan',.34],['wagon',.24],['hatch',.22],['kei',.13],['jeep',.07]],bus:[['bus',.62],['lorry',.24],['refuse',.14]],boat:[['trawl',.12],['cutter',.12],['seiner',.12],['dragger',.11],['tug',.11],['coaster',.11],['motor',.11],['skiff',.1],['yacht',.1]],cruise:[['cruise',1]]};
const NEAR={car:75,bus:95,boat:135,cruise:420},LIVERY=['#1d5fae','#2f8a4e','#1d5fae','#c9ccd0','#b5452f','#2f8a4e'].map(C),SEAT=['#8f1f1c','#1f3a63','#e3e4e2','#b9bcc0','#2b2d31','#5c6268','#0f3f3a','#d8d2c2','#7a2f22','#3a5f86'].map(C);
export async function loadFleet(base){
 const[man,buf,d]=await Promise.all([fetch(base+'fleet.json').then(r=>r.json()),fetch(base+'fleet.bin').then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),loadTex(base+'fleet.webp')]),g={};d.colorSpace=T.NoColorSpace;d.flipY=false;d.anisotropy=8;d.needsUpdate=true;
 for(const[k,m]of Object.entries(man)){const N=m.nv,v=new Int16Array(buf,m.v,N*10),b=new Int8Array(buf,m.v,N*20),u=new Uint16Array(buf,m.v,N*10),c8=new Uint8Array(buf,m.v,N*20),p=new Float32Array(N*4),n=new Int8Array(N*4),t=new Uint16Array(N*2),c=new Uint8Array(N*4);
  for(let i=0;i<N;i++){for(let a=0;a<3;a++)p[i*4+a]=v[i*10+a]*m.s;p[i*4+3]=v[i*10+3];for(let a=0;a<4;a++){n[i*4+a]=b[i*20+8+a];c[i*4+a]=c8[i*20+16+a]}t[i*2]=u[i*10+6];t[i*2+1]=u[i*10+7]}
  const G=new T.BufferGeometry(),ib=new T.InterleavedBuffer(p,4);G.setAttribute('position',new T.InterleavedBufferAttribute(ib,3,0));G.setAttribute('aKind',new T.InterleavedBufferAttribute(ib,1,3));G.setAttribute('normal',new T.BufferAttribute(n,4,true));G.setAttribute('aUv',new T.BufferAttribute(t,2,true));G.setAttribute('aCol',new T.BufferAttribute(c,4,true));G.setIndex(new T.BufferAttribute(new Uint16Array(buf,m.i,m.ni),1));G.userData=m;g[k]=G}
 return{g,d}}
function material(U,d){const m=new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:1,side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,pick(U,[...SKYU,...STATE,'lamp']),{pD:{value:d}});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aKind;attribute vec2 aUv;attribute vec4 aCol,iW,iS;varying vec2 vU;varying vec4 vC,vW,vS;varying vec3 vWp,vWn,vL;varying float vK,vR;').replace('#include <begin_vertex>','vec3 transformed=position;vU=aUv;vC=aCol;vW=iW;vS=iS;vK=aKind;vL=position;vR=normal4.w;vWp=(instanceMatrix*vec4(position,1.)).xyz;vWn=normalize(mat3(instanceMatrix)*normal);').replace('attribute vec4 aCol','attribute float aR;attribute vec4 aCol').replace('normal4.w','aR');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 uniform sampler2D pD,noise;uniform float wet,snow,dry,time,lamp;varying vec2 vU;varying vec4 vC,vW,vS;varying vec3 vWp,vWn,vL;varying float vK,vR;${SKY}float gR,gM,gA;vec3 gE;`)
 .replace('#include <color_fragment>',`{int k=int(vK+.5);vec3 bc=pow(texture2D(pD,vU).rgb*vC.rgb,vec3(2.2));gR=clamp(vR,.05,1.);gM=0.;gE=vec3(0.);gA=vC.a;vec4 nz=texture2D(noise,vL.xz/3.1+vL.y*.37+vS.x*7.);float up=smoothstep(.45,.8,normalize(vWn).y);
 if(k==1){bc=vW.rgb;gR=.24+.1*nz.g;bc=mix(bc,vec3(.2,.17,.13),.2*smoothstep(.75,.2,vL.y)*(.4+nz.g));}else if(k==0)bc*=mix(vec3(1.),vW.rgb,vW.a);else if(k==5)gM=.85;
 bool gl=k==2||k==7;if(gl){vec3 V=normalize(cameraPosition-vWp),N=normalize(vWn);N*=sign(dot(V,N)+1e-5);vec3 r=reflect(-V,N);float f=.06+.94*pow(clamp(1.-dot(V,N),0.,1.),4.);float sk=.03+.2*texture2D(noise,vec2(atan(r.x,r.z)*.7,.37)).r;gE+=mix(hazeC*.24,skyCol(vec3(r.x,max(r.y,.02),r.z)),smoothstep(sk-.03,sk+.03,r.y))*min(f,.8)*gA;gR=.5;if(k==7)gE+=vec3(1.,.66,.36)*lamp*.55*step(.35,fract(vS.x*7.3+floor(vL.x*.5)*.37));}
 float dead=step(.05,vS.y)+step(.05,vS.z);if(k==3)gE+=vec3(1.,.93,.78)*smoothstep(.3,.8,lamp)*3.2*(1.-min(dead,1.));if(k==4)gE+=vec3(1.,.05,.03)*smoothstep(.3,.8,lamp)*.9*(1.-min(dead,1.));
 float bu=smoothstep(0.,.5,vS.z*1.4-nz.g*.4)*step(.01,vS.z);bc=mix(bc,vec3(.02,.018,.016),bu*.93);gR=mix(gR,1.,bu);gM*=1.-bu;gE*=1.-bu;
 float mk=smoothstep(vS.y+.25,vS.y-.12,vL.y+nz.g*.45)*step(.05,vS.y);bc=mix(bc,vec3(.135,.105,.07)*(.8+.4*nz.g),mk*.85);gR=mix(gR,.8,mk);gM*=1.-mk;gE*=1.-mk;
 float w=wet*(.4+.6*up);if(!gl){bc*=1.-w*.22;gR=mix(gR,.1+.3*nz.g,w*.6);}
 float sn=smoothstep(.12,.3,snow*2.2*up+(nz.g-.5)*.22*step(.01,snow));bc=mix(bc,vec3(.8,.84,.9),sn);gR=mix(gR,.85,sn);gM*=1.-sn;gE*=1.-sn;gA=mix(gA,1.,sn*.5);
 bc=mix(bc,bc*vec3(1.08,.98,.8)+vec3(.05,.036,.016),dry*.3*(.4+.6*up));gE+=bc*glowAt(vWp.xz+vWn.xz*.8)*(.35+.65*max(vWn.y,0.));diffuseColor.rgb=bc*mix(.55,1.,gA);}`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=clamp(gE,0.,8.);')
 .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=gA;reflectedLight.indirectSpecular*=mix(gA*gA,1.,.15);')
 .replace('#include <opaque_fragment>','#include <opaque_fragment>\n'+fogOut).replace('#include <fog_fragment>','').replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','');alive(s,U)};m.customProgramCacheKey=()=>'fleet';return m}
const own=(src,cap)=>{const g=new T.BufferGeometry();for(const k in src.attributes)g.setAttribute(k,src.attributes[k]);g.setIndex(src.index);for(const k of['iW','iS']){const a=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a)}return g};
class Fleet{
 constructor(city,set,kind,cap,mat){this.city=city;this.kind=kind;this.road=kind==='car'||kind==='bus';this.fleet=1;this.cap=cap;this.n=0;this.items=[];this.mix=MIX[kind];this.S={};this.at=[1e9,0,0];const small=city.view.opt.small?.62:1;this.nr=NEAR[kind]*small;
  for(const[k]of this.mix){const L=[k,k+'_'].map((n,l)=>{const c=l?cap:Math.min(cap,40),m=new T.InstancedMesh(own(set.g[n],c),mat,c);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.count=0;m.visible=false;city.group.add(m);return m});this.S[k]=L}
  this.box=set.g[this.mix[0][0]].userData.box}
 which(o){if(o.v&&this.S[o.v])return o.v;if(this.kind==='bus'&&o.wall&&o.wall.r<.99&&o.wall.b<.3*o.wall.r)return'refuse';let a=(o.seed||0)*7.31%1;for(const[k,w]of this.mix)if((a-=w)<0)return k;return this.mix[0][0]}
 add(o){if(this.n>=this.cap)return null;o.b=this;o.i=this.n++;this.items[o.i]=o;o.v=this.which(o);if(!o.fc){const h=(o.seed||0)*13.7%1;o.fc=this.kind==='car'?SEAT[h*SEAT.length|0]:this.kind==='bus'?LIVERY[h*LIVERY.length|0]:WHITE;o.fa=this.kind==='boat'?.0:0}this.dirty=1;return o}
 remove(o){const l=--this.n,x=this.items[l];if(x!==o){this.items[o.i]=x;x.i=o.i}this.items.length=l;o.b=null;this.dirty=1}
 clear(){this.n=0;this.items=[];for(const k in this.S)for(const m of this.S[k]){m.count=0;m.visible=false}this.dirty=1}
 sync(){this.dirty=1}
 place(){this.dirty=1}
 // 비탈길에 세운 차는 길의 기울기를 따라 눕힌다
 lie(o){const k=o.x+o.z*7+o.ry;if(o.lk!==k){const l=this.kind==='bus'?3.6:1.3,a=Math.cos(o.ry||0)*l,b=-Math.sin(o.ry||0)*l,C=this.city,f=C.y(o.x+a,o.z+b),r=C.y(o.x-a,o.z-b);o.lk=k;o.lv=[Math.atan2(f-r,2*l),(f+r)/2-C.y(o.x,o.z)]}return o.lv}
 draw(){const c=this.city.view.cam.position,a=this.at,mv=Math.hypot(c.x-a[0],c.y-a[1],c.z-a[2])>4;if(!mv&&!this.dirty)return;if(mv)this.at=[c.x,c.y,c.z];this.dirty=0;const N={};for(const k in this.S)N[k]=[0,0];
  for(const o of this.items){const s=o.s||1,l=(o.x-c.x)**2+(o.y-c.y)**2+(o.z-c.z)**2<(this.nr*Math.max(1,s))**2&&N[o.v][0]<40?0:1,m=this.S[o.v][l],i=N[o.v][l]++,A=m.geometry.attributes,w=o.fc;const g=this.road&&!o.fl&&!o.air&&!o.rx&&!o.rz&&!o.held?this.lie(o):0;EU.set(o.rx||0,o.ry||0,g?g[0]:o.rz||0,'YXZ');M4.compose(P3.set(o.x,g?o.y+g[1]:o.y,o.z),Q.setFromEuler(EU),S3.set(o.sx||s,o.sy||s,s));m.setMatrixAt(i,M4);A.iW.setXYZW(i,w.r,w.g,w.b,o.fa);A.iS.setXYZW(i,o.seed||0,o.mud||0,o.burn||0,0)}
  for(const k in this.S)this.S[k].forEach((m,l)=>{m.count=N[k][l];m.visible=m.count>0;if(m.count){m.instanceMatrix.needsUpdate=true;m.geometry.attributes.iW.needsUpdate=m.geometry.attributes.iS.needsUpdate=true}})}}
// 처음에 놓인 단순한 모델을 새 모델로 바꾼다. 자리 · 움직임 · 부서짐은 그대로 이어진다
export function enlist(city,set){const mat=material(city.view.U,set.d);for(const g of Object.values(set.g)){const n=g.attributes.normal,r=new Uint8Array(n.count);for(let i=0;i<n.count;i++)r[i]=Math.max(0,n.array[i*4+3]*2);g.setAttribute('aR',new T.BufferAttribute(r,1,true))}
 city.fleets=[];for(const[k,cap]of[['car',170],['bus',14],['boat',40],['cruise',2]]){const old=city.B[k],f=new Fleet(city,set,k,cap,mat),L=old?old.items.slice():[];old?.clear();city.B[k]=f;for(const o of L)f.add(o);city.fleets.push(f)}city.liner?.();for(const f of city.fleets)f.draw()}
