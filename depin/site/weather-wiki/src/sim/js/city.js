// 도시: 건물 · 나무 · 배 · 차를 놓고, 물과 바람을 받아 부서지고 떠내려가게 한다
import{T,C,pick}from'./scene.js';
import{NX,NZ,DX,W,D,cx,cz,ix,iz,height,coast,isRiver,riverX,QUAY,RX,RZ,BRIDGE,LANDX,fbm,clamp,lerp,smooth,rng}from'./world.js';
import{KIND,FLOOD,roofP,fallP,treeP,poleP,craneP}from'./rules.js';
const WALLS=['#fbf6ea','#fdf0d8','#f6e3cf','#eef0ea','#e3ecec','#fff6dd','#f4e6e0'].map(C),ROOFS=['#ffffff','#e79a78','#8fb6c9','#b9c7a0','#d8b08a','#9fb3b8'].map(C),SEAL=['#c8604a','#3f7f9c','#d9a648','#5f927a','#d9d3c4','#7c6f94'].map(C),CARS=['#ffffff','#e9e4d8','#4d5a66','#b54a3b','#4b7d9c','#d8b04c'].map(C);
const LEAVES=['#ffffff','#fff0c0','#dff0b8','#cfe6cf','#f4e2a8','#c4dccb'].map(C);
const M4=new T.Matrix4(),Q=new T.Quaternion(),EU=new T.Euler(),P3=new T.Vector3(),S3=new T.Vector3();
class Batch{
 constructor(city,name,cap,sway,shadow=1){this.n=0;this.cap=cap;const g=city.models[name].clone();g.userData=city.models[name].userData;this.box=g.userData.box;const a=k=>{const t=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);t.setUsage(T.DynamicDrawUsage);g.setAttribute(k,t);return t};this.iW=a('iW');this.iR=a('iR');this.iS=a('iS');
  this.m=new T.InstancedMesh(g,sway?city.matSway:city.mat,cap);this.m.instanceMatrix.setUsage(T.DynamicDrawUsage);this.m.frustumCulled=false;this.m.castShadow=!!shadow;this.m.receiveShadow=true;this.m.count=0;city.group.add(this.m);this.items=[]}
 add(o){if(this.n>=this.cap)return null;o.b=this;o.i=this.n++;this.items[o.i]=o;this.m.count=this.n;this.sync(o);return o}
 remove(o){const l=--this.n,x=this.items[l];if(x!==o){this.items[o.i]=x;x.i=o.i;this.sync(x)}this.items.length=l;this.m.count=l;o.b=null}
 clear(){this.n=0;this.items=[];this.m.count=0}
 sync(o){this.place(o);const i=o.i,w=o.wall||WHITE,r=o.roof||WHITE;this.iW.setXYZW(i,w.r,w.g,w.b,o.off||0);this.iR.setXYZW(i,r.r,r.g,r.b,o.power??1);this.iS.setXYZW(i,o.seed||0,o.mud||0,o.bend??1,0);this.iW.needsUpdate=this.iR.needsUpdate=this.iS.needsUpdate=true}
 place(o){EU.set(o.rx||0,o.ry||0,o.rz||0,'YXZ');Q.setFromEuler(EU);const s=o.s||1;M4.compose(P3.set(o.x,o.y,o.z),Q,S3.set(o.sx||s,o.sy||s,s));this.m.setMatrixAt(o.i,M4);this.m.instanceMatrix.needsUpdate=true}}
const WHITE=C('#ffffff');

function material(U,sway){const m=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,pick(U,['time','wind','ws','night','noise','sky0','sky1','storm','wet']));
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
 attribute vec4 aCol,iW,iR,iS;varying vec4 vC,vW,vR,vS;varying vec3 vL,vQ;uniform float time,ws;uniform vec2 wind;`)
 .replace('#include <project_vertex>',`vC=aCol;vW=iW;vR=iR;vS=iS;vL=position;vec4 wp=instanceMatrix*vec4(transformed,1.);
 ${sway?`float hh=max(0.,wp.y-instanceMatrix[3].y);float gu=.55+.45*sin(time*2.1+instanceMatrix[3].x*.021+instanceMatrix[3].z*.017)+.25*sin(time*5.3+iS.x*40.+position.y);float bd=min(ws/48.,1.25)*gu*iS.z;wp.xz+=(ws>.5?normalize(wind):vec2(0.))*hh*hh*.055*bd;wp.y-=hh*bd*bd*.12;`:''}
 vQ=wp.xyz;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec4 vC,vW,vR,vS;varying vec3 vL,vQ;uniform float time,night,storm,wet;uniform vec3 sky0,sky1;uniform sampler2D noise;float flg;float lit;`)
 .replace('#include <color_fragment>',`flg=floor(vC.a*255.+.5);lit=0.;vec3 bc=pow(vC.rgb,vec3(2.2));vec4 nz=texture2D(noise,(vQ.xz+vQ.y*vec2(.7,.4))/19.);
 if(flg==3.){if(vW.a>0.){float hh=texture2D(noise,(floor(vL.xz/1.15)*1.15+vS.x*77.)/41.).g;if(hh*.8+.1<vW.a)discard;}bc*=vR.rgb;}
 if(flg==2.)bc*=vW.rgb;
 if(flg==1.){vec3 V=normalize(cameraPosition-vQ);float on=step(vC.r,.5+.12*sin(vS.x*30.))*vR.a;vec3 gl=mix(vec3(.10,.17,.21),vec3(.55,.48,.34),vC.b);vec3 sk=mix(sky1,sky0,.4+.5*vC.g);gl=mix(gl,sk,.34+.18*vC.g);bc=gl;lit=on*(night*.95+storm*.28)*(.55+.6*vC.g);}
 if(flg==4.)lit=vR.a*(.25+1.2*night+.7*storm);
 bc*=.9+.2*nz.r;float mk=smoothstep(vS.y+.5,vS.y-.3,vL.y+nz.g*.8)*step(.05,vS.y);bc=mix(bc,vec3(.25,.19,.12)*(.8+.4*nz.g),mk*.7);bc*=1.-wet*.14;diffuseColor.rgb=bc;`)
 .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=flg==4.?bc*lit*1.6:vec3(1.,.72,.36)*lit;`)};return m}
// 상자 여럿을 한 덩어리로. [x,y,z,가로,높이,세로,색,기울기]
function slabs(L){const p=[],n=[],c=[],id=[];for(const[x,y,z,w,h,d,col,ry=0,tw=w,td=d]of L){const k=C(col).convertLinearToSRGB(),co=Math.cos(ry),si=Math.sin(ry),v=[[-1,0,1],[1,0,1],[1,1,1],[-1,1,1],[-1,0,-1],[1,0,-1],[1,1,-1],[-1,1,-1]].map(([a,b,e])=>{const X=a*(b?tw:w)/2,Z=e*(b?td:d)/2;return[x+X*co+Z*si,y+b*h,z-X*si+Z*co]});
  for(const f of[[0,1,2,3],[5,4,7,6],[1,5,6,2],[4,0,3,7],[3,2,6,7]]){const o=p.length/3,A=new T.Vector3(...v[f[0]]),e1=new T.Vector3(...v[f[1]]).sub(A),e2=new T.Vector3(...v[f[3]]).sub(A),N=e1.cross(e2).normalize();for(const i of f){p.push(...v[i]);n.push(N.x,N.y,N.z);const s=N.y>.5?1.06:v[i][1]<y+.01?.72:1;c.push(k.r*s,k.g*s,k.b*s,0)}id.push(o,o+1,o+2,o,o+2,o+3)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('aCol',new T.Float32BufferAttribute(c.map(v=>Math.min(1,v)),4));g.setIndex(id);return g}

export const lots={};{const w=[['shops','houses','houses','houses'],['houses','houses','park','houses'],['school','apt','houses','shops'],['apt','houses','apt','houses']],e=[['port','port','shops','port','port'],['shops','office','office','shops','houses'],['houses','hospital','tower','apt','apt'],['houses','apt','houses','park','houses']];
 for(let b=0;b<4;b++){w[b].forEach((v,a)=>lots[a+','+b]=v);e[b].forEach((v,a)=>lots[(a+5)+','+b]=v)}}

export class City{
 constructor(view,models,bed){this.view=view;this.models=models;this.bed=bed;this.group=new T.Group();view.scene.add(this.group);this.mat=material(view.U,0);this.matSway=material(view.U,1);this.occ=new Int32Array(NX*NZ);this.B={};
  const b=(n,c,s,sh)=>this.B[n]=new Batch(this,n,c,s,sh);for(const[n,c]of[['house1',260],['house2',160],['hanok',60],['shop1',60],['shop2',50],['office',14],['tower',6],['apt1',40],['apt2',30],['school',3],['hospital',2],['warehouse',12],['tank',10],['crane',5],['container',150],['lighthouse',2],['boat',40],['ship',2],['car',170],['bus',14],['turbine',6],['rotor',6],['wall',420],['tetra',260],['shelter',14],['gate',1],['gatedoor',1],['rubble',320],['parasol',40]])b(n,c);
  b('pole',160);b('pine1',900,1);b('pine2',900,1);b('tree1',420,1);b('tree2',420,1);b('bush',view.opt.trees,1,0);b('plank',500,0,0);
  this.user=[];this.gate=0;this.removed=new Set;this.fixed();this.hills();this.build()}
 y(x,z){const i=clamp((x+W/2)/DX-.5,0,NX-1.01),j=clamp((z+D/2)/DX-.5,0,NZ-1.01),a=i|0,b=j|0,u=i-a,v=j-b,k=b*NX+a,B=this.bed;return lerp(lerp(B[k],B[k+1],u),lerp(B[k+NX],B[k+NX+1],u),v)}
 // 움직이지 않는 것: 다리, 부두 벽, 방파제 몸통
 fixed(){const L=[];for(const z of BRIDGE){const y=Math.max(this.y(-104,z),this.y(20,z))+.3;L.push([-42,y+1.1,z,126,1.3,13,'#cfc8b6']);for(const s of[-1,1])L.push([-42,y+2.4,z+s*6.2,126,1,.4,'#efe8d8']);for(const x of[-78,-54,-30,-6])L.push([x,-4,z,3.4,y+5.2,11,'#b9b2a1']);for(const[x,s]of[[-108,1],[24,-1]])L.push([x,y-1.4,z,14,2.7,12.6,'#bdb7a8',0,2,12.6]);
   L.push([-42,y+2.42,z,122,.06,.35,'#f4ecd6'])}
  const q=QUAY;L.push([(q.x0+q.x1)/2,-9,q.z-1.4,q.x1-q.x0+4,q.h+9.15,5,'#c6bfae'],[q.x0-1,-6,q.z-22,5,q.h+6.1,46,'#c0b9a8']);for(let x=q.x0+6;x<q.x1;x+=12)L.push([x,-1.2,q.z+1.4,1.5,2.4,.8,'#46505a']);
  // 방파제: 만 한가운데
  this.bw=[];const A=[[96,268],[190,292],[300,300]];for(let i=0;i<2;i++){const[a,b]=A[i],[c,d]=A[i+1],l=Math.hypot(c-a,d-b),n=Math.ceil(l/3);for(let k=0;k<=n;k++)this.bw.push([lerp(a,c,k/n),lerp(b,d,k/n)]);const ry=-Math.atan2(d-b,c-a);L.push([(a+c)/2,-13,(b+d)/2,l+4,16.2,9,'#cbc4b3',ry,l+4,7],[(a+c)/2,3.2,(b+d)/2+2.4,l+4,1.6,1.4,'#e2dccb',ry])}
  const g=slabs(L),n=1,m=new T.InstancedMesh(g,this.mat,1);for(const[k,v]of[['iW',[1,1,1,0]],['iR',[1,1,1,1]],['iS',[0,0,1,0]]])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(v),4));m.setMatrixAt(0,new T.Matrix4());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;this.view.scene.add(m);
  this.walls=new Float32Array(NX*NZ);for(const[x,z]of this.bw)for(const o of[-3,3]){const k=iz(z+o)*NX+ix(x);this.walls[k]=4.6}
  this.wire=new T.LineSegments(new T.BufferGeometry(),new T.ShaderMaterial({transparent:true,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.12,.14,.17,.55);}'}));this.wire.frustumCulled=false;this.view.scene.add(this.wire)}
 // 산의 숲
 hills(){const R=rng(21),B=this.B.bush;let n=0,t=0;while(n<B.cap&&t<B.cap*14){t++;const far=R()<.42,x=(R()-.5)*(far?3000:1180),z=far?lerp(-1500,330,R()):lerp(-508,330,R());if(far&&Math.abs(x)<600&&z>-510)continue;const h=height(x,z);if(h<13||(Math.abs(x)<388&&z>-205))continue;const s=Math.hypot(height(x+4,z)-h,height(x,z+4)-h)/4;if(s>.95||(fbm(x/60,z/60,3)<.4&&R()<.7))continue;
   const k=1+R()*1.1,v=.82+R()*.4;B.add({x,y:h-.6,z,ry:R()*6.3,s:k*(far?1.75:1.25),sy:k*(far?1.6:1.3)*(.85+R()*.5),wall:LEAVES[fbm(x/110+9,z/110,2)*5.99|0].clone().multiplyScalar(.8+R()*.45),roof:WHITE,seed:R()});n++}
 }
 rand(a,R){return a[R()*a.length|0]}
 free(i0,j0,w,d,relax){for(let j=j0;j<j0+d;j++)for(let i=i0;i<i0+w;i++){if(i<1||j<1||i>=NX-1||j>=NZ-1)return false;const k=j*NX+i;if(this.occ[k]!==0)return false;if(!relax&&this.bed[k]<1)return false}return true}
 // 건물 하나. i0, j0 는 왼쪽 위 칸
 put(type,i0,j0,rot,R,o={}){const K=KIND[type],odd=rot&1,w=odd?K.d:K.w,d=odd?K.w:K.d;let y=1e9,ym=-1e9;const cells=[];for(let j=j0;j<j0+d;j++)for(let i=i0;i<i0+w;i++){const k=j*NX+i;cells.push(k);y=Math.min(y,this.bed[k]);ym=Math.max(ym,this.bed[k])}
  const x=(i0+w/2)*DX-W/2,z=(j0+d/2)*DX-D/2,big=type==='tank'||type==='crane'||type==='turbine',b={type,K,x,z,y:lerp(y,ym,.35)-.05,ry:rot*Math.PI/2,cells,seed:R(),r2:R(),r3:R(),wall:this.rand(WALLS,R),roof:this.rand(ROOFS,R),off:0,power:1,mud:0,st:0,maxD:0,...o};
  if(type==='tank'||type==='warehouse')b.wall=WHITE;if(type==='house1')b.roof=this.rand([ROOFS[0],ROOFS[0],ROOFS[2],ROOFS[3],ROOFS[1]],R);if(type==='hanok')b.roof=WHITE;const id=this.blds.push(b);for(const k of cells)this.occ[k]=id;this.B[type].add(b);return b}
 build(){for(const k in this.B)if(k!=='bush')this.B[k].clear();this.blds=[];this.trees=[];this.cars=[];this.boats=[];this.poles=[];this.drift=[];this.bits=[];this.rubs=[];const o=this.occ;o.fill(0);const R=rng(77),B=this.B;
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=cx(i),z=cz(j),k=j*NX+i,b=this.bed[k];let v=0;if(isRiver(x,z)||b<.8)v=-2;for(const r of RZ)if(Math.abs(z-r)<6.1&&x>LANDX[0]-4&&x<LANDX[1]+4)v=-1;for(const r of RX)if(Math.abs(x-r)<6.1&&z<RZ[0]+6&&z>RZ[4]-7)v=-1;o[k]=v}
  // 구획 채우기
  for(let a=0;a<RX.length-1;a++)for(let b=0;b<RZ.length-1;b++){const l=lots[a+','+b];if(!l)continue;const i0=ix(RX[a]+7),j0=iz(RZ[b+1]+7),nw=Math.floor((RX[a+1]-RX[a]-12)/DX),nd=8,P=(t,i,j,r)=>this.key(t,i0+i,j0+j,r,R);
   if(l==='houses'){for(const[j,r]of[[0,2],[3,R()<.5?1:3],[6,0]]){let i=0;while(i<nw-1){const h=R()<.13?'hanok':R()<.62?'house1':'house2',w=KIND[h].w;if(i+w>nw)break;if(R()<.94)P(h,i,j,h==='hanok'?(r&2):KIND[h].w===2?r:0);i+=w+(R()<.45?1:0)}}}
   else if(l==='shops'){for(const[j,r]of[[0,2],[5,0]]){let i=0;while(i<nw-2){P(R()<.5?'shop1':'shop2',i,j,r);i+=3+(R()<.4?1:0)}}}
   else if(l==='office'){P('office',0,0,2);P('shop2',5,0,2);P('office',5,4,0);P('shop1',0,5,0)}
   else if(l==='tower'){P('tower',2,1,0);P('shop1',0,5,0)}
   else if(l==='apt'){P('apt1',1,0,0);P(R()<.5?'apt2':'apt1',R()<.5?2:1,5,0)}
   else if(l==='school')P('school',1,0,0);else if(l==='hospital')P('hospital',1,1,0);
   else if(l==='port'){if(a===9){for(const[i,j]of[[0,0],[4,0],[0,4],[4,4]])P('tank',i,j,0)}else{P('warehouse',2,0,0);P('warehouse',2,4,0)}}}
  // 산비탈 마을
  for(let t=0,n=0;t<900&&n<46;t++){const i=ix(lerp(-384,372,R())),j=iz(lerp(-236,-196,R())),k=j*NX+i;if(this.bed[k]>19)continue;const s=Math.abs(this.bed[k+2]-this.bed[k])+Math.abs(this.bed[k+NX*2]-this.bed[k]);if(s>2.6||!this.free(i-1,j-1,4,4))continue;if(this.key(R()<.7?'house1':'house2',i,j,0,R))n++}
  // 부두
  for(const x of[84,168,252])this.put('crane',ix(x)-1,iz(QUAY.z-16)-1,0,R);
  const C0=(x,z,n,m)=>{for(let a=0;a<n;a++)for(let b=0;b<m;b++){const h=1+(R()*3|0);for(let c=0;c<h;c++){const it={type:'container',x:x+a*13,z:z+b*2.9,y:this.y(x,z)+c*2.62,ry:0,wall:this.rand(SEAL,R),seed:R(),lift:c};B.container.add(it);this.cars.push(it)}}};C0(60,76,3,5);C0(134,76,3,5);C0(214,76,3,6);C0(292,78,2,4);
  // 배
  const boat=(t,x,z,ry,s)=>{const it={type:t,x,z,x0:x,z0:z,y:0,ry,ry0:ry,s:s||1,wall:t==='ship'?WHITE:this.rand([WALLS[0],WALLS[4],C('#9fc1c9'),C('#e6d3b8')],R),seed:R(),hold:1};B[t].add(it);this.boats.push(it)};boat('ship',206,QUAY.z+15,Math.PI,.92);
  for(let i=0;i<7;i++)boat('boat',44+i*7.5-(i%2),QUAY.z+7.5+i%2,Math.PI/2+.1*(R()-.5));for(let i=0;i<6;i++){const z=-28+i*21,s=i%2?1:-1;boat('boat',riverX(z)+s*13,z,Math.PI/2+.12*(R()-.5))}for(let i=0;i<5;i++)boat('boat',-300+i*62+R()*20,190+R()*50,R()*6.3);
  // 방파제 끝 등대와 네발 블록
  const e=this.bw[this.bw.length-1];B.lighthouse.add({x:this.bw[2][0],y:3.1,z:this.bw[2][1],s:.95,seed:.2});for(const[x,z]of this.bw)for(let r=0;r<2;r++)B.tetra.add({x:x+R(),y:-1.6+(1-r)*1.7+R()*.5,z:z+6+r*3.1+R(),ry:R()*6,rx:R()*2,s:1.05,seed:R()});
  // 차와 전봇대
  for(let t=0;t<130;t++){const h=R()<.6,s=R()<.5?1:-1,x=h?lerp(LANDX[0],LANDX[1],R()):this.rand(RX,R)+s*2.6,z=h?this.rand(RZ,R)+s*2.6:lerp(RZ[4],RZ[0],R());if(x>-98&&x<14)continue;const bus=t%16===0,it={type:bus?'bus':'car',x,z,y:this.y(x,z)+.03,ry:h?(s>0?0:Math.PI):(s>0?-Math.PI/2:Math.PI/2),wall:bus?WHITE:this.rand(CARS,R),seed:R()};B[it.type].add(it);this.cars.push(it)}
  for(const z of RZ)for(let x=LANDX[0]+4;x<LANDX[1];x+=36){if(x>-100&&x<16)continue;const X=x,Z=z-7.1,it={x:X,y:this.y(X,Z),z:Z,ry:0,seed:R(),r:R(),row:z};B.pole.add(it);this.poles.push(it)}
  // 나무: 바닷가 솔숲, 가로수, 공원, 학교
  const tr=(n,x,z,s,big)=>{const it={x,z,y:this.y(x,z)-.1,ry:R()*6.3,s,seed:R(),r:R(),big,bend:.85+R()*.3,wall:LEAVES[R()*6|0].clone().multiplyScalar(.86+R()*.3)};if(B[n].add(it))this.trees.push(it);return it};
  for(let t=0;t<260;t++){const x=lerp(-384,-108,R()),z=coast(x)-lerp(36,43,R());if(z<RZ[0]+9)continue;tr(R()<.5?'pine1':'pine2',x,z,.75+R()*.35)}
  for(const z of RZ)for(let x=LANDX[0]+12;x<LANDX[1]-4;x+=12){if(x>-104&&x<20)continue;let c=0;for(const r of RX)if(Math.abs(x-r)<11)c=1;if(c||R()<.25)continue;tr(R()<.6?'tree1':'tree2',x,z+7.4,.5+R()*.22)}
  for(const x of RX)for(let z=RZ[4]+14;z<RZ[0]-6;z+=11){let c=0;for(const r of RZ)if(Math.abs(z-r)<11)c=1;if(c||R()<.5)continue;tr('tree2',x+7.2,z,.5+R()*.2)}
  for(const key in lots)if(lots[key]==='park'||lots[key]==='school'){const[a,b]=key.split(',').map(Number);for(let t=0;t<34;t++){const x=lerp(RX[a]+9,RX[a+1]-9,R()),z=lerp(RZ[b+1]+9,RZ[b]-9,R()),mx=(RX[a]+RX[a+1])/2,mz=(RZ[b]+RZ[b+1])/2;if(lots[key]==='park'?Math.hypot((x-mx-10)/13,(z-mz+6)/9)<1:z>RZ[b+1]+22&&Math.abs(x-mx)<25)continue;if(o[iz(z)*NX+ix(x)]>0)continue;tr(this.rand(['tree1','tree2','pine2'],R),x,z,.65+R()*.4)}}
  for(let t=0,n=0;t<3000&&n<520;t++){const x=lerp(-560,560,R()),z=lerp(-330,340,R());if(Math.abs(x)<384&&z>-196)continue;const h=height(x,z);if(h<4||h>42)continue;const k=iz(z)*NX+ix(x);if(o[k]>0||Math.hypot(height(x+4,z)-h,height(x,z+4)-h)>3.6)continue;tr(R()<.6?'pine1':'tree1',x,z,.9+R()*.6,1);n++}
  for(let i=0;i<26;i++){const x=lerp(-372,-120,R()),z=coast(x)-lerp(9,24,R());B.parasol.add({x,y:this.y(x,z)+.05,z,ry:R()*6,wall:this.rand(SEAL,R),seed:R()})}
  for(const[x,z]of[[-520,20],[-508,130],[-496,240],[516,-20]]){const y=height(x,z);this.put('turbine',ix(x),iz(z),0,R,{y});B.rotor.add({x,y:y+59.2,z:z+4.6,rz:R()*6,seed:R(),spin:0})}
  this.walls.fill(0);for(const[x,z]of this.bw)for(const q of[-3,3])this.walls[iz(z+q)*NX+ix(x)]=4.6;
  // 사용자가 놓은 것(방재 시설과 새 건물)
  this.wallCells=new Map;for(const u of this.user)if(u.t==='wall')this.wallCells.set(u.k,u.h);
  for(const u of this.user){if(u.t==='wall'){o[u.k]=-3}else if(u.t==='forest'){o[u.k]=-4;const q=rng(u.k);for(let n=0;n<2;n++){const it={x:cx(u.k%NX)+(q()-.5)*5,z:cz(u.k/NX|0)+(q()-.5)*5,ry:q()*6,s:.8+q()*.35,seed:q(),r:q(),bend:.9,grove:u.k};it.y=this.y(it.x,it.z)-.1;if(B[n?'pine2':'pine1'].add(it))this.trees.push(it)}}else this.put(u.t,u.i,u.j,u.r||0,rng(u.i*131+u.j),{user:1})}
  for(const[k,h]of this.wallCells){const i=k%NX,j=k/NX|0,y=this.bed[k];let any=0;for(const[di,dj]of[[1,0],[0,1]]){const l=k+di+dj*NX;if(this.wallCells.has(l)){this.seg(i,j,di,dj,h,this.wallCells.get(l));any=1}}if(!any&&![k-1,k-NX].some(l=>this.wallCells.has(l)))this.seg(i,j,0,0,h,h)}
  const gx=riverX(96);B.gate.clear();B.gatedoor.clear();if(this.gate){B.gate.add({x:gx,y:-1,z:96,sx:1.62,s:1,seed:0});this.door=B.gatedoor.add({x:gx,y:6.5,z:96,sx:1.62,s:1,seed:0});this.doorY=6.5}else this.door=null;
  this.wires();this.view.shadows()}
 key(t,i,j,r,R){const id=t+i+'_'+j;const K=KIND[t],w=r&1?K.d:K.w,d=r&1?K.w:K.d;if(this.removed.has(id)||!this.free(i,j,w,d)){R();R();R();R();R();return null}return this.put(t,i,j,r,R,{id})}
 seg(i,j,di,dj,h,h2){const x=cx(i)+di*3,z=cz(j)+dj*3,k=j*NX+i,y=Math.min(this.bed[k],this.bed[k+di+dj*NX])-.4;this.B.wall.add({x,z,y,ry:dj?Math.PI/2*(x<0?1:-1):0,s:1,sy:Math.max(h,h2)+.4,seed:0});const o=this.B.wall.items[this.B.wall.n-1];o.sz=1.2}
 wires(){const p=[],P=this.poles;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];if(a.row!==b.row||a.down||b.down||Math.abs(a.x-b.x)>40)continue;for(const o of[-1,1])for(const h of[8.5,7.5]){let q=null;for(let k=0;k<=5;k++){const t=k/5,v=[lerp(a.x,b.x,t),lerp(a.y,b.y,t)+h-4*t*(1-t)*.9,a.z+o*.0+(h>8?o*.0:0)+o*.35];if(q)p.push(...q,...v);q=v}}}this.wire.geometry.dispose();const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));this.wire.geometry=g}
 // 물 셈에 땅 모양을 넘긴다: 건물과 벽은 높은 바닥, 숲은 거친 바닥
 toWater(w){const N=NX*NZ;for(let k=0;k<N;k++){w.b[k]=this.bed[k];const x=cx(k%NX),z=cz(k/NX|0);w.n[k]=this.bed[k]<.8?.024:.055;if(this.occ[k]===-4)w.n[k]=.16;if(this.walls[k])w.b[k]=Math.max(w.b[k],this.walls[k])}
  w.block.fill(0);for(const b of this.blds)if(b.K.c!=='open')for(const k of b.cells){w.b[k]=this.bed[k]+45;w.block[k]=1}for(const[k,h]of this.wallCells)w.b[k]=this.bed[k]+h;this.w=w;w.range()}
 closeGate(w,on){if(!this.gate)return;const j=iz(96);for(let i=ix(riverX(96)-30);i<=ix(riverX(96)+30);i++){const k=j*NX+i;if(on&&this.bed[k]<4)w.b[k]=Math.max(this.bed[k],4.6);else w.b[k]=this.bed[k]}this.gateOn=on}
 drop(b,st){b.st=st;if(b.K.c!=='open')for(const k of b.cells){this.w.b[k]=this.bed[k];this.w.block[k]=0}}
 // 한 장면마다: 떠다니는 것과 쓰러지는 것
 tick(dt,sdt,t,V){const w=this.w,B=this.B;let moved=0;const fl=(o,draft,mass)=>{const k=w.at(o.x,o.z),H=w.h[k];if(H>draft){const f=1-Math.exp(-sdt*mass);o.vx=lerp(o.vx||0,w.u[k],f);o.vz=lerp(o.vz||0,w.v[k],f)}else{o.vx=(o.vx||0)*Math.exp(-sdt*1.2);o.vz=(o.vz||0)*Math.exp(-sdt*1.2)}
   const nx=o.x+o.vx*sdt,nz=o.z+o.vz*sdt;const ok=(x,z)=>{const l=w.at(x,z);return w.b[l]-this.bed[l]<20&&(w.b[l]<w.top[k]+.3)};if(ok(nx,o.z))o.x=clamp(nx,-590,590);else o.vx*=-.2;if(ok(o.x,nz))o.z=Math.min(nz,900);else o.vz*=-.2;return k};
  for(const c of this.cars){const k=w.at(c.x,c.z),H=w.h[k];if(!c.fl&&H>FLOOD.drift+.12*(c.lift||0)+(c.lift||0)*2.4&&Math.hypot(w.u[k],w.v[k])>.35){c.fl=1;c.spin=(c.seed-.5)*.5}
   if(c.fl){const k=fl(c,.4,.5),H=w.h[k],on=H>.45,ty=on?w.top[k]-(c.type==='container'?1.1:.62)+Math.sin(t*2+c.seed*20)*.12:this.bed[k]+.05;c.y+=(ty-c.y)*Math.min(1,dt*3);if(on){c.ry+=c.spin*sdt*.12*Math.hypot(c.vx,c.vz);c.rx=Math.sin(t*1.3+c.seed*9)*.1;c.rz=Math.cos(t*1.1+c.seed*7)*.1}c.b.place(c);moved=1}}
  for(const o of this.boats){const k=w.at(o.x,o.z),big=o.type==='ship',H=w.h[k],lvl=w.top[k],sp=Math.hypot(w.u[k],w.v[k]);if(o.hold&&!big&&(sp>2.4||lvl-w.b0>3.2+o.seed*2)){o.hold=0;o.free=1}
   if(o.sunk){o.y+=((this.bed[k]-.3)-o.y)*Math.min(1,dt*.5);o.rx+=(1.1-o.rx)*Math.min(1,dt*.4);o.b.place(o);continue}
   if(!o.hold){fl(o,1,.3);o.ry+=(o.seed-.5)*sdt*.05*Math.min(4,Math.hypot(o.vx,o.vz))}
   const a=this.view.U.wave.value*(big?.12:.4),wet=H>1;o.y=lerp(o.y,wet?lvl+Math.sin(t*1.7+o.seed*30)*a-(big?.4:0):this.bed[k]+.75,Math.min(1,dt*4));o.rx=wet?Math.sin(t*1.5+o.seed*20)*.05*Math.min(4,a*2+.4)*(big?.15:1):lerp(o.rx||0,.38,Math.min(1,dt));o.rz=wet?Math.cos(t*1.2+o.seed*10)*.03*Math.min(4,a*2+.3)*(big?.15:1):0;o.b.place(o)}
  for(const d of[...this.drift]){d.age+=sdt;const k=fl(d,.7,.35),H=w.h[k],on=H>.8;d.y+=((on?w.top[k]-1.5-Math.min(1.8,d.age*.012):this.bed[k]-.9)-d.y)*Math.min(1,dt*2.5);if(on){d.ry+=(d.seed-.5)*.06*sdt*Math.hypot(d.vx,d.vz);d.rx=lerp(d.rx||0,(d.r2-.5)*.5+Math.sin(t+d.seed*9)*.05,dt);d.rz=lerp(d.rz||0,(d.r3-.5)*.5,dt)}
   d.b.place(d);if(d.age>60+d.seed*90||(!on&&d.age>12)){const{x,z,ry}=d;d.b.remove(d);this.drift.splice(this.drift.indexOf(d),1);if(!on&&this.bed[k]>-1)this.rubble(x,z,ry,.75);this.chips(x,z,d.y+1.5,4)}}
  for(const p of this.bits){const k=fl(p,.12,1.4);p.y+=((w.h[k]>.15?w.top[k]-.05:this.bed[k]+.05)-p.y)*Math.min(1,dt*4);p.ry+=(p.seed-.5)*.1*sdt;p.b.place(p)}
  for(const o of this.trees)if(o.down&&o.lean<1){o.lean=Math.min(1,o.lean+dt*(o.lean*2.2+.12));const g=o.lean*1.45;o.ry=o.fd;o.rx=g;o.rz=0;o.bend=1-o.lean;o.b.sync(o);moved=1}
  for(const o of this.poles)if(o.down&&o.lean<1){o.lean=Math.min(1,o.lean+dt*(o.lean*2.4+.15));o.ry=o.fd;o.rx=o.lean*1.35;o.b.place(o);moved=1}
  for(const o of this.blds)if(o.K.crane&&o.st&&o.lean<1){o.lean=Math.min(1,o.lean+dt*(o.lean*1.5+.08));o.rx=-o.lean*.62;o.rz=o.lean*.35;o.y=o.y0-o.lean*3;o.b.place(o);moved=1}
  const sp=V.wind<3?0:V.wind>25?.05:Math.min(1.9,.35+V.wind*.09);for(const r of B.rotor.items){r.spin=lerp(r.spin,sp,Math.min(1,dt*.6));r.rz-=r.spin*dt;B.rotor.place(r)}
  if(this.door){const y=this.gateOn?-3.4:6.5;this.doorY+=clamp(y-this.doorY,-dt*3,dt*3);this.door.y=this.doorY;B.gatedoor.place(this.door)}
  return moved}
 rubble(x,z,ry,s=1){const o=this.B.rubble.add({x,y:this.y(x,z)-.05,z,ry,s,seed:Math.abs(x*.37%1)});if(o)this.rubs.push(o)}
 chips(x,z,y,n){for(let i=0;i<n;i++){const a=i*2.4+x,o=this.B.plank.add({x:x+Math.cos(a)*3.5,y,z:z+Math.sin(a)*3.5,ry:a,s:.8+.5*((i*.37)%1),seed:(i*.618+x*.01)%1});if(o){o.vx=o.vz=0;this.bits.push(o)}}}
 // 피해 판정: 몇 번에 한 번씩
 judge(V,dir){const w=this.w;let ch=0,pw=0;const wd=Math.atan2(dir.x,dir.y);
  const near=b=>{let d=0,v=0;const i0=b.cells[0]%NX-1,j0=(b.cells[0]/NX|0)-1,odd=Math.round(b.ry/(Math.PI/2))&1,ww=odd?b.K.d:b.K.w,dd=odd?b.K.w:b.K.d;for(let j=j0;j<=j0+dd+1;j++)for(let i=i0;i<=i0+ww+1;i++){const k=j*NX+i;if(w.b[k]-this.bed[k]>2)continue;if(w.h[k]>d&&this.bed[k]>-.5)d=w.h[k];const s=w.u[k]**2+w.v[k]**2;if(s>v&&w.h[k]>.3)v=s}return[d,Math.sqrt(v)]};
  for(const b of this.blds){if(b.st===2||b.K.crane||b.type==='turbine')continue;const ex=1.08-.2*smooth(0,260,coast(b.x)-b.z)+(b.y>12?.08:0),u=V.wind*ex;let sy=0;
   const[d,v]=near(b);if(d>b.maxD+.05){b.maxD=d;b.maxV=Math.max(b.maxV||0,v);const m=Math.min(d,b.K.c==='rc'?30:6);if(m>b.mud+.15&&d>.25){b.mud=m;sy=1}}
   const p=d>.6?0:1;if(d>.5&&b.power){b.power=0;sy=1}
   if(b.K.tile){const P=roofP(u);if(b.seed<P){const off=clamp(.18+(P-b.seed)*1.1,0,.8);if(off>b.off+.03){b.off=off;sy=1}}if(b.K.c==='wood'&&b.r2<fallP(u)){this.break(b,'wind');ch=1;continue}}
   const F=FLOOD[b.K.c];if(F&&v>.9){if(d>=F[1]){this.break(b,'flood');ch=1;continue}if(d>=F[0]&&!b.st){b.st=1;if(b.K.tile)b.off=Math.max(b.off,.12);sy=1}}
   if(sy&&b.b)b.b.sync(b)}
  for(const b of this.blds)if(b.K.crane&&!b.st&&b.r2*.98<craneP(V.wind*1.08)){b.st=2;b.lean=0;b.y0=b.y;ch=1}
  for(const t of this.trees){if(t.down)continue;const k=w.at(t.x,t.z),H=w.h[k],u=V.wind*(1.08-.2*smooth(0,260,coast(t.x)-t.z));if(t.r<treeP(u)*(t.grove?.45:1)||(H>FLOOD.tree[0]&&(H>FLOOD.tree[1]||t.r<.4)&&Math.hypot(w.u[k],w.v[k])>.8)){t.down=1;t.lean=.02;t.fd=(H>1?Math.atan2(w.u[k],w.v[k]):wd)+(t.seed-.5)*.5;if(t.grove)w.n[k]=.08}}
  for(const p of this.poles){if(p.down)continue;const k=w.at(p.x,p.z),H=w.h[k];if(p.r<poleP(V.wind)||(H>2&&p.r<.5&&Math.hypot(w.u[k],w.v[k])>1.2)){p.down=1;p.lean=.02;p.fd=(H>1?Math.atan2(w.u[k],w.v[k]):wd)+(p.seed-.5)*.6;pw=1}}
  if(pw){this.wires();const dn=this.poles.filter(p=>p.down);for(const b of this.blds)if(b.power&&b.b&&dn.some(p=>(p.x-b.x)**2+(p.z-b.z)**2<46*46)){b.power=0;b.b.sync(b)}for(const p of this.poles)if(p.b&&p.down){p.power=0;p.b.sync(p)}}
  // 배: 해안 물 높이에 따라 피해 비율이 정해진다
  const lvl=w.gauge??0;if(lvl>FLOOD.boat[0]&&V.mode==='tsunami'){const P=lvl<4?lerp(.08,.5,(lvl-2)/2):lvl<8?lerp(.5,1,(lvl-4)/4):1;for(const o of this.boats)if(o.type==='boat'&&!o.sunk&&o.seed<P&&!o.hold&&w.h[w.at(o.x,o.z)]>1.5&&Math.hypot(w.u[w.at(o.x,o.z)],w.v[w.at(o.x,o.z)])>2){o.sunk=1;o.rx=0}}
  return ch}
 break(b,why){b.why=why;this.drop(b,2);const wet=this.w.h[w0(this.w,b)]>.9||why==='flood';const c=b.cells;for(const k of c)this.occ[k]=0;if(why==='flood'&&b.K.c==='wood'){const d={...b,age:0,vx:0,vz:0};b.b.remove(b);d.b=null;d.off=Math.max(.2,b.off);const B=this.B[b.type];B.add(d);this.drift.push(d);this.chips(b.x,b.z,b.y+1.5,3)}else{b.b.remove(b);this.rubble(b.x,b.z,b.ry,b.type==='house1'?1:1.3);if(wet)this.chips(b.x,b.z,b.y+1.5,3)}}
 // 200m 안에 높은 땅(15m 이상)이나 대피탑이 있는 낮은 집의 몫. 아파트는 위층으로 오를 수 있어 뺀다
 evac(){const S=[];for(let j=30;j<NZ;j+=2)for(let i=1;i<NX;i+=2)if(this.bed[j*NX+i]>=15)S.push([cx(i),cz(j)]);for(const b of this.blds)if(b.type==='shelter')S.push([b.x,b.z]);let n=0,a=0;for(const b of this.blds){if(!b.K.home||b.K.c==='rc'||b.y>=15)continue;a+=b.K.home;if(S.some(([x,z])=>(x-b.x)**2+(z-b.z)**2<4e4))n+=b.K.home}return a?n/a:1}
 tally(){const w=this.w;let f=0,t=0,mx=0,mk=0;for(let j=52;j<NZ;j++)for(let i=ix(-396);i<ix(384);i++){const k=j*NX+i;if(!w.land[k]||this.bed[k]<.8||cz(j)>QUAY.z)continue;t++;if(w.max[k]>.3){f++;if(w.max[k]>mx&&w.b[k]-this.bed[k]<2){mx=w.max[k];mk=k}}}
  const h=this.blds.filter(b=>b.K.home||b.K.c==='rc'||b.K.c==='stone');const wood=this.blds.filter(b=>b.K.home&&b.K.home<9);
  return{area:t?f/t:0,deep:mx,deepAt:[cx(mk%NX),cz(mk/NX|0)],all:h.length,houses:wood.length,gone:h.filter(b=>b.st===2).length,part:h.filter(b=>b.st===1).length,roof:this.blds.filter(b=>b.off>.05&&b.st!==2).length,wet:h.filter(b=>b.maxD>.3).length,dark:h.filter(b=>!b.power||b.st===2).length,tree:this.trees.filter(o=>o.down).length,trees:this.trees.length,car:this.cars.filter(c=>c.fl).length,boat:this.boats.filter(o=>o.free||o.sunk).length,crane:this.blds.filter(b=>b.K.crane&&b.st).length,pole:this.poles.filter(p=>p.down).length}}
}
const w0=(w,b)=>w.at(b.x,b.z);
