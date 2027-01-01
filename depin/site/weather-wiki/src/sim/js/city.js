// 도시: 건물 · 나무 · 배 · 차를 놓고, 물과 바람과 불을 받아 부서지고 떠내려가게 한다
import{T,C,solid,solidDepth,SKY,SKYU,pick}from'./mat.js';
import{Forest,TREE}from'./trees.js';
import{NX,NZ,DX,W,D,cx,cz,ix,iz,height,landH,rockAt,coast,isRiver,riverX,QUAY,RX,RZ,BRIDGE,LANDX,fbm,clamp,lerp,smooth,rng}from'./world.js';
import{KIND,TOOLS,FLOOD,roofP,fallP,treeP,poleP,craneP,glassP}from'./rules.js';
const WALLS=['#f3f1ec','#e9e4d8','#dcd6ca','#cfccc4','#e6dccb','#c9b9a4','#b9aa9a','#d9dcdb'].map(C),APTW=['#f4f3ef','#ece9e1','#e4e7e8','#efe6d8'].map(C),ROOFS=['#d3c8c1','#94796c','#7d8890','#808a78','#b09a88','#6a7076'].map(C),SEAL=['#b8452f','#2f6b8f','#c98f2c','#4d7f66','#c9c6bd','#5a6473'].map(C),CARS=['#f2f2f0','#dcdcda','#23272c','#51565c','#8f959a','#8a2f27','#27465f'].map(C);
const M4=new T.Matrix4(),Q=new T.Quaternion(),EU=new T.Euler(),P3=new T.Vector3(),S3=new T.Vector3();
class Batch{
 constructor(city,name,cap,shadow=1,fx){this.n=0;this.cap=cap;this.fx=fx;const src=city.models[name],g=new T.BufferGeometry();for(const k in src.attributes)g.setAttribute(k,src.attributes[k]);g.setIndex(src.index);this.box=src.userData.box;const a=k=>{const t=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);t.setUsage(T.DynamicDrawUsage);g.setAttribute(k,t);return t};this.iW=a('iW');this.iR=a('iR');this.iS=a('iS');let mat=city.mat;
  if(fx){this.iD=a('iD');this.iF=a('iF');const b=this.box,H={value:new T.Vector3(Math.max(-b[0][0],b[1][0]),b[1][1],Math.max(-b[0][2],b[1][2]))};mat=solid(city.view.U,city.view.T,H);this.dm=solidDepth(city.view.U,H)}
  this.m=new T.InstancedMesh(g,mat,cap);if(fx)this.m.customDepthMaterial=this.dm;this.m.instanceMatrix.setUsage(T.DynamicDrawUsage);this.m.frustumCulled=false;this.m.castShadow=!!shadow;this.m.receiveShadow=true;this.m.count=0;this.m.visible=false;city.group.add(this.m);this.items=[]}
 add(o){if(this.n>=this.cap)return null;o.b=this;o.i=this.n++;this.items[o.i]=o;this.m.count=this.n;this.m.visible=true;this.sync(o);return o}
 remove(o){const l=--this.n,x=this.items[l];if(x!==o){this.items[o.i]=x;x.i=o.i;this.sync(x)}this.items.length=l;this.m.count=l;this.m.visible=l>0;o.b=null}
 clear(){this.n=0;this.items=[];this.m.count=0;this.m.visible=false}
 sync(o){this.place(o);const i=o.i,w=o.wall||WHITE,r=o.roof||WHITE;this.iW.setXYZW(i,w.r,w.g,w.b,0);this.iR.setXYZW(i,r.r,r.g,r.b,o.power??1);this.iS.setXYZW(i,o.seed||0,o.mud||0,o.burn||0,o.glass||0);this.iW.needsUpdate=this.iR.needsUpdate=this.iS.needsUpdate=true;if(this.fx&&o.D){this.iD.setXYZW(i,...o.D);this.iF.setXYZW(i,...o.F);this.iD.needsUpdate=this.iF.needsUpdate=true}}
 place(o){EU.set(o.rx||0,o.ry||0,o.rz||0,'YXZ');Q.setFromEuler(EU);const s=o.s||1;M4.compose(P3.set(o.x,o.y,o.z),Q,S3.set(o.sx||s,o.sy||s,s));this.m.setMatrixAt(o.i,M4);this.m.instanceMatrix.needsUpdate=true}}
const WHITE=C('#ffffff');
// 한꺼번에 조각난 모습으로 둘 수 있는 수. 넘치면 가장 오래된 잔해를 가벼운 더미로 바꾼다
const XCAP={house1:60,house2:44,hanok:18,shop1:20,shop2:16,office:5,tower:2,apt1:6,apt2:6,school:1,hospital:1,warehouse:7,tank:4,green:8,boat:24,lighthouse:1};
// 상자 여럿을 한 덩어리로. [x,y,z,가로,높이,세로,색,기울기]
function slabs(L){const p=[],n=[],c=[],id=[];for(const[x,y,z,w,h,d,col,ry=0,tw=w,td=d]of L){const k=C(col).convertLinearToSRGB(),co=Math.cos(ry),si=Math.sin(ry),v=[[-1,0,1],[1,0,1],[1,1,1],[-1,1,1],[-1,0,-1],[1,0,-1],[1,1,-1],[-1,1,-1]].map(([a,b,e])=>{const X=a*(b?tw:w)/2,Z=e*(b?td:d)/2;return[x+X*co+Z*si,y+b*h,z-X*si+Z*co]});
  for(const f of[[0,1,2,3],[5,4,7,6],[1,5,6,2],[4,0,3,7],[3,2,6,7]]){const o=p.length/3,A=new T.Vector3(...v[f[0]]),e1=new T.Vector3(...v[f[1]]).sub(A),e2=new T.Vector3(...v[f[3]]).sub(A),N=e1.cross(e2).normalize();for(const i of f){p.push(...v[i]);n.push(N.x,N.y,N.z);const s=N.y>.5?1.06:v[i][1]<y+.01?.72:1;c.push(k.r*s,k.g*s,k.b*s,0)}id.push(o,o+1,o+2,o,o+2,o+3)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('aCol',new T.Float32BufferAttribute(c.map(v=>Math.min(1,v)),4));g.setAttribute('aMat',new T.BufferAttribute(new Uint8Array(p.length/3).fill(11),1));g.setIndex(id);return g}

export const lots={};{const w=[['shops','houses','houses','houses'],['houses','houses','park','houses'],['school','apt','houses','shops'],['apt','houses','apt','farm']],e=[['port','port','shops','port','port'],['shops','office','office','shops','houses'],['houses','hospital','tower','apt','apt'],['houses','apt','houses','park','houses']];
 for(let b=0;b<4;b++){w[b].forEach((v,a)=>lots[a+','+b]=v);e[b].forEach((v,a)=>lots[(a+5)+','+b]=v)}}

export class City{
 constructor(view,models,bed){this.view=view;this.models=models;this.bed=bed;this.group=new T.Group();view.scene.add(this.group);this.mat=solid(view.U,view.T);this.X={};this.occ=new Int32Array(NX*NZ);this.B={};
  const b=(n,c,sh)=>this.B[n]=new Batch(this,n,c,sh);for(const[n,c]of[['house1',260],['house2',160],['hanok',60],['shop1',60],['shop2',50],['office',14],['tower',6],['apt1',40],['apt2',30],['school',3],['hospital',2],['warehouse',12],['tank',10],['green',12],['crane',5],['container',150],['lighthouse',2],['boat',40],['ship',2],['car',170],['bus',14],['turbine',6],['rotor',6],['wall',420],['tetra',260],['shelter',14],['gate',1],['gatedoor',1],['rubble',320],['parasol',40]])b(n,c);
  b('pole',160);b('plank',700,1);const lo=view.opt.low||view.opt.small?.45:1;for(const n in XCAP)this.X[n]=new Batch(this,n+'_x',Math.max(1,Math.round(XCAP[n]*lo)),1,1);this.forest=new Forest(view,view.opt.trees+1500,view.trees);
  this.user=[];this.gate=0;this.removed=new Set;this.fixed();this.hills();this.build()}
 y(x,z){const i=clamp((x+W/2)/DX-.5,0,NX-1.01),j=clamp((z+D/2)/DX-.5,0,NZ-1.01),a=i|0,b=j|0,u=i-a,v=j-b,k=b*NX+a,B=this.bed;return lerp(lerp(B[k],B[k+1],u),lerp(B[k+NX],B[k+NX+1],u),v)}
 // 움직이지 않는 것: 다리, 부두 벽, 방파제 몸통
 fixed(){const L=[];for(const z of BRIDGE){const y=Math.max(this.y(-104,z),this.y(20,z))+.3;L.push([-42,y+1.1,z,126,1.3,13,'#8f8e8a']);for(const s of[-1,1])L.push([-42,y+2.4,z+s*6.2,126,1,.4,'#b9b8b2']);for(const x of[-78,-54,-30,-6])L.push([x,-4,z,3.4,y+5.2,11,'#8d8b85']);for(const[x,s]of[[-108,1],[24,-1]])L.push([x,y-1.4,z,14,2.7,12.6,'#84827d',0,2,12.6]);
   L.push([-42,y+2.42,z,122,.06,.35,'#d8b13a'])}
  const q=QUAY;L.push([(q.x0+q.x1)/2,-9,q.z-1.4,q.x1-q.x0+4,q.h+9.15,5,'#8f8d87'],[q.x0-1,-6,q.z-22,5,q.h+6.1,46,'#8a8882']);for(let x=q.x0+6;x<q.x1;x+=12)L.push([x,-1.2,q.z+1.4,1.5,2.4,.8,'#46505a']);
  // 방파제: 만 한가운데
  this.bw=[];const A=[[96,268],[190,292],[300,300]];for(let i=0;i<2;i++){const[a,b]=A[i],[c,d]=A[i+1],l=Math.hypot(c-a,d-b),n=Math.ceil(l/3);for(let k=0;k<=n;k++)this.bw.push([lerp(a,c,k/n),lerp(b,d,k/n)]);const ry=-Math.atan2(d-b,c-a);L.push([(a+c)/2,-13,(b+d)/2,l+4,16.2,9,'#8b8983',ry,l+4,7],[(a+c)/2,3.2,(b+d)/2+2.4,l+4,1.6,1.4,'#a3a19b',ry])}
  const g=slabs(L),n=1,m=new T.InstancedMesh(g,this.mat,1);for(const[k,v]of[['iW',[1,1,1,0]],['iR',[1,1,1,1]],['iS',[0,0,0,0]]])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(v),4));m.setMatrixAt(0,new T.Matrix4());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;this.view.scene.add(m);
  this.walls=new Float32Array(NX*NZ);for(const[x,z]of this.bw)for(const o of[-3,3]){const k=iz(z+o)*NX+ix(x);this.walls[k]=4.6}
  this.wire=new T.LineSegments(new T.BufferGeometry(),new T.ShaderMaterial({transparent:true,uniforms:pick(this.view.U,SKYU),vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:`varying vec3 p;${SKY}void main(){float l=length(cameraPosition-p);gl_FragColor=vec4(mix(vec3(.03,.032,.036),hazeC,hazeF(l,p.y)),.7*(1.-smoothstep(300.,900.,l)));}`}));this.wire.frustumCulled=false;this.view.scene.add(this.wire)}
 // 산의 숲: 아래는 넓은잎나무, 위는 소나무와 전나무
 // 도시에 가까운 나무부터 그려서, 뒤에 가리는 나무는 빛깔을 셈하지 않게 한다
 hills(){const R=rng(21),F=this.forest,L=[],cap=this.view.opt.trees;let n=0,t=0;while(n<cap&&t<cap*9){t++;const q=R(),far=q<.36,x=(R()-.5)*(far?2100:1300),z=far?lerp(-1180,360,R()**.8):lerp(-600,372,R());if(Math.abs(x)<388&&z>-205)continue;if(Math.max(landH(x,z),(-z-290)*.06)<1.5)continue;const h=height(x,z);if(h<5)continue;const s=Math.hypot(height(x+5,z)-h,height(x,z+5)-h)/5,rk=rockAt(x,z);if(rk>.3&&R()>.06||s>1.25||isRiver(x,z))continue;
   const a=fbm(x/120+9,z/120,3)+(R()-.5)*.35-smooth(90,230,h)*.16-rk*.3,k=a>.55?TREE.zelk:a>.45?TREE.oak:a>.35?TREE.pine:TREE.fir;L.push({k,x,y:this.view.meshY(x,z)-(far?.8:.4),z,h:(k===TREE.oak?8:k===TREE.zelk?11:12)*(.7+R()*.55)*(rk>.3?.6:1),ry:R(),seed:R(),tint:clamp(fbm(x/40,z/40,2)+(R()-.5)*.4),r:R(),far:Math.abs(x)>=597||z<-507,wild:1});n++}const q=o=>Math.max(Math.abs(o.x)-380,-200-o.z,0);L.sort((a,b)=>q(a)-q(b));for(const o of L)F.add(o);this.nWild=n}
 // 그 자리에 선 건물의 꼭대기 높이. 둘레 6m까지 본다
 roof(x,z){let m=-99;for(const[a,c]of[[0,0],[6,0],[-6,0],[0,6],[0,-6]]){const X=x+a,Z=z+c;if(Math.abs(X)>W/2-1||Math.abs(Z)>D/2-1)continue;const o=this.occ[iz(Z)*NX+ix(X)],b=o>0?this.blds[o-1]:null;if(b&&b.st!==2)m=Math.max(m,b.y+(b.b?.box?.[1][1]||8))}return m}
 rand(a,R){return a[R()*a.length|0]}
 free(i0,j0,w,d,relax){for(let j=j0;j<j0+d;j++)for(let i=i0;i<i0+w;i++){if(i<1||j<1||i>=NX-1||j>=NZ-1)return false;const k=j*NX+i;if(this.occ[k]!==0)return false;if(!relax&&this.bed[k]<1)return false}return true}
 // 건물 하나. i0, j0 는 왼쪽 위 칸
 put(type,i0,j0,rot,R,o={}){const K=KIND[type],odd=rot&1,w=odd?K.d:K.w,d=odd?K.w:K.d;let y=1e9,ym=-1e9;const cells=[];for(let j=j0;j<j0+d;j++)for(let i=i0;i<i0+w;i++){const k=j*NX+i;cells.push(k);y=Math.min(y,this.bed[k]);ym=Math.max(ym,this.bed[k])}
  const x=(i0+w/2)*DX-W/2,z=(j0+d/2)*DX-D/2,big=type==='tank'||type==='crane'||type==='turbine',b={type,K,x,z,y:lerp(y,ym,.35)-.05,ry:rot*Math.PI/2,cells,seed:R(),r2:R(),r3:R(),wall:this.rand(type.startsWith('apt')?APTW:WALLS,R),roof:this.rand(ROOFS,R),power:1,mud:0,burn:0,glass:0,st:0,maxD:0,...o};
  if(type==='tank'||type==='warehouse'||type==='green')b.wall=WHITE;if(type==='house1')b.roof=this.rand([ROOFS[0],ROOFS[4],ROOFS[4],ROOFS[1],ROOFS[2]],R);if(['hanok','green','house2'].includes(type))b.roof=WHITE;const id=this.blds.push(b);for(const k of cells)this.occ[k]=id;this.B[type].add(b);return b}
 build(){for(const k in this.B)this.B[k].clear();for(const k in this.X)this.X[k].clear();this.forest.cut(this.nWild);for(const f of this.forest.items)if(f.burn||f.lean){f.burn=f.lean=0;f.down=0;this.forest.sync(f)}this.view.fx?.clear();this.blds=[];this.trees=[];this.cars=[];this.boats=[];this.poles=[];this.drift=[];this.bits=[];this.rubs=[];const o=this.occ;o.fill(0);const R=rng(77),B=this.B;
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=cx(i),z=cz(j),k=j*NX+i,b=this.bed[k];let v=0;if(isRiver(x,z)||b<.8)v=-2;for(const r of RZ)if(Math.abs(z-r)<6.1&&x>LANDX[0]-4&&x<LANDX[1]+4)v=-1;for(const r of RX)if(Math.abs(x-r)<6.1&&z<RZ[0]+6&&z>RZ[4]-7)v=-1;o[k]=v}
  // 구획 채우기
  for(let a=0;a<RX.length-1;a++)for(let b=0;b<RZ.length-1;b++){const l=lots[a+','+b];if(!l)continue;const i0=ix(RX[a]+7),j0=iz(RZ[b+1]+7),nw=Math.floor((RX[a+1]-RX[a]-12)/DX),nd=8,P=(t,i,j,r)=>this.key(t,i0+i,j0+j,r,R);
   if(l==='houses'){for(const[j,r]of[[0,2],[3,R()<.5?1:3],[6,0]]){let i=0;while(i<nw-1){const h=R()<.13?'hanok':R()<.62?'house1':'house2',w=KIND[h].w;if(i+w>nw)break;if(R()<.94)P(h,i,j,h==='hanok'?(r&2):KIND[h].w===2?r:0);i+=w+(R()<.45?1:0)}}}
   else if(l==='shops'){for(const[j,r]of[[0,2],[5,0]]){let i=0;while(i<nw-2){P(R()<.5?'shop1':'shop2',i,j,r);i+=3+(R()<.4?1:0)}}}
   else if(l==='office'){P('office',0,0,2);P('shop2',5,0,2);P('office',5,4,0);P('shop1',0,5,0)}
   else if(l==='tower'){P('tower',2,1,0);P('shop1',0,5,0)}
   else if(l==='apt'){P('apt1',1,0,0);P(R()<.5?'apt2':'apt1',R()<.5?2:1,5,0)}
   else if(l==='farm'){for(const j of[0,2,4,6])P('green',0,j,0);P('green',7,0,1);P('green',7,6>nd?6:1,1)}else if(l==='school')P('school',1,0,0);else if(l==='hospital')P('hospital',1,1,0);
   else if(l==='port'){if(a===9){for(const[i,j]of[[0,0],[4,0],[0,4],[4,4]])P('tank',i,j,0)}else{P('warehouse',2,0,0);P('warehouse',2,4,0)}}}
  // 산비탈 마을
  for(let t=0,n=0;t<900&&n<46;t++){const i=ix(lerp(-384,372,R())),j=iz(lerp(-236,-196,R())),k=j*NX+i;if(this.bed[k]>19)continue;const s=Math.abs(this.bed[k+2]-this.bed[k])+Math.abs(this.bed[k+NX*2]-this.bed[k]);if(s>2.6||!this.free(i-1,j-1,4,4))continue;if(this.key(R()<.7?'house1':'house2',i,j,0,R))n++}
  // 부두
  for(const x of[84,168,252])this.put('crane',ix(x)-1,iz(QUAY.z-16)-1,0,R);
  const C0=(x,z,n,m)=>{for(let a=0;a<n;a++)for(let b=0;b<m;b++){const h=1+(R()*3|0);for(let c=0;c<h;c++){const it={type:'container',x:x+a*13,z:z+b*2.9,y:this.y(x,z)+c*2.62,ry:0,wall:this.rand(SEAL,R),seed:R(),lift:c};B.container.add(it);this.cars.push(it)}}};C0(60,76,3,5);C0(134,76,3,5);C0(214,76,3,6);C0(292,78,2,4);
  // 배
  const boat=(t,x,z,ry,s,v)=>{const it={type:t,v,x,z,x0:x,z0:z,y:0,ry,ry0:ry,s:s||1,wall:t==='ship'?WHITE:this.rand([WALLS[0],WALLS[4],C('#9fc1c9'),C('#e6d3b8')],R),seed:R(),hold:1};B[t].add(it);this.boats.push(it)};boat('ship',206,QUAY.z+15,Math.PI,.92);
  for(let i=0;i<7;i++)boat('boat',44+i*7.5-(i%2),QUAY.z+7.5+i%2,Math.PI/2+.1*(R()-.5),1,['trawl','seiner','cutter','dragger','coaster','tug','trawl'][i]);for(let i=0;i<6;i++){const z=-28+i*21,s=i%2?1:-1;boat('boat',riverX(z)+s*13,z,Math.PI/2+.12*(R()-.5),1,['motor','skiff','cutter','skiff','motor','coaster'][i])}for(let i=0;i<5;i++)boat('boat',-300+i*62+R()*20,190+R()*50,R()*6.3,1,['yacht','seiner','yacht','dragger','trawl'][i]);this.liner();
  // 방파제 끝 등대와 네발 블록
  const e=this.bw[this.bw.length-1];B.lighthouse.add({x:this.bw[2][0],y:3.1,z:this.bw[2][1],s:.95,seed:.2});for(const[x,z]of this.bw)for(let r=0;r<2;r++)B.tetra.add({x:x+R(),y:-1.6+(1-r)*1.7+R()*.5,z:z+6+r*3.1+R(),ry:R()*6,rx:R()*2,s:1.05,seed:R()});
  // 차와 전봇대
  for(let t=0;t<130;t++){const h=R()<.6,s=R()<.5?1:-1,x=h?lerp(LANDX[0],LANDX[1],R()):this.rand(RX,R)+s*2.6,z=h?this.rand(RZ,R)+s*2.6:lerp(RZ[4],RZ[0],R());if(x>-98&&x<14)continue;const bus=t%16===0,it={type:bus?'bus':'car',x,z,y:this.y(x,z)+.03,ry:h?(s>0?0:Math.PI):(s>0?-Math.PI/2:Math.PI/2),wall:bus?WHITE:this.rand(CARS,R),seed:R()};B[it.type].add(it);this.cars.push(it)}
  for(const z of RZ)for(let x=LANDX[0]+4;x<LANDX[1];x+=36){if(x>-100&&x<16)continue;const X=x,Z=z-7.1,it={x:X,y:this.y(X,Z),z:Z,ry:0,seed:R(),r:R(),row:z};B.pole.add(it);this.poles.push(it)}
  // 나무: 바닷가 솔숲, 가로수, 공원, 학교
  const F=this.forest,tr=(k,x,z,h,big)=>{const it={k,x,z,y:this.y(x,z)-.12,h,ry:R(),seed:R(),r:R(),big,tint:R()};if(F.add(it))this.trees.push(it);return it};
  for(let t=0;t<280;t++){const x=lerp(-384,-108,R()),z=coast(x)-lerp(36,45,R());if(z<RZ[0]+9)continue;tr(TREE.pine,x,z,8+R()*4.5)}
  for(const z of RZ)for(let x=LANDX[0]+12;x<LANDX[1]-4;x+=9.5){if(x>-104&&x<20)continue;let c=0;for(const r of RX)if(Math.abs(x-r)<11)c=1;if(c||R()<.2)continue;tr(R()<.75?TREE.zelk:TREE.young,x,z+6.7,5.4+R()*2.2)}
  for(const x of RX)for(let z=RZ[4]+14;z<RZ[0]-6;z+=10){let c=0;for(const r of RZ)if(Math.abs(z-r)<11)c=1;if(c||R()<.4)continue;tr(TREE.young,x+6.7,z,5+R()*2)}
  for(const key in lots){const l=lots[key];if(!['park','school','apt','hospital','houses'].includes(l))continue;const[a,b]=key.split(',').map(Number),n={park:46,school:22,apt:30,hospital:14,houses:12}[l];for(let t=0;t<n;t++){const x=lerp(RX[a]+9,RX[a+1]-9,R()),z=lerp(RZ[b+1]+9,RZ[b]-9,R()),mx=(RX[a]+RX[a+1])/2,mz=(RZ[b]+RZ[b+1])/2;if(l==='park'?Math.hypot((x-mx-10)/13,(z-mz+6)/9)<1:l==='school'?z>RZ[b+1]+22&&Math.abs(x-mx)<25:l==='apt'?Math.abs(z-RZ[b+1]-30)<6:0)continue;if(o[iz(z)*NX+ix(x)]>0)continue;tr(this.rand(l==='houses'?[TREE.young,TREE.oak,TREE.pine]:[TREE.zelk,TREE.zelk,TREE.oak,TREE.pine],R),x,z,l==='houses'?4+R()*2:6.5+R()*3.5)}}
  for(let t=0,n=0;t<3000&&n<520;t++){const x=lerp(-560,560,R()),z=lerp(-330,340,R());if(Math.abs(x)<384&&z>-196||z<120&&Math.abs(x-riverX(z))<34)continue;const h=height(x,z);if(h<4||h>42)continue;const k=iz(z)*NX+ix(x);if(o[k]>0||Math.hypot(height(x+4,z)-h,height(x,z+4)-h)>3.6)continue;tr(R()<.5?TREE.pine:R()<.5?TREE.zelk:TREE.oak,x,z,8+R()*5,1);n++}
  for(let i=0;i<26;i++){const x=lerp(-372,-120,R()),z=coast(x)-lerp(9,24,R());B.parasol.add({x,y:this.y(x,z)+.05,z,ry:R()*6,wall:this.rand(SEAL,R),seed:R()})}
  for(const[x,z]of[[-520,20],[-508,130],[-496,240],[516,-20]]){const y=height(x,z);this.put('turbine',ix(x),iz(z),0,R,{y});B.rotor.add({x,y:y+59.2,z:z+4.6,rz:R()*6,seed:R(),spin:0})}
  this.walls.fill(0);for(const[x,z]of this.bw)for(const q of[-3,3])this.walls[iz(z+q)*NX+ix(x)]=4.6;
  // 사용자가 놓은 것(방재 시설과 새 건물)
  this.wallCells=new Map;for(const u of this.user)if(u.t==='wall'||u.t==='dam')this.wallCells.set(u.k,u.h);
  this.dug=new Map;for(const u of this.user){if(u.t==='wall'||u.t==='dam')o[u.k]=-3;else if(u.t==='fbreak'){o[u.k]=-5}else if(u.t==='forest'){o[u.k]=-4;const q=rng(u.k);for(let n=0;n<2;n++){const it={k:TREE.pine,x:cx(u.k%NX)+(q()-.5)*5,z:cz(u.k/NX|0)+(q()-.5)*5,ry:q(),h:8+q()*3.5,seed:q(),r:q(),tint:q(),grove:u.k};it.y=this.y(it.x,it.z)-.1;if(F.add(it))this.trees.push(it)}}
   else if(u.t==='pond'){for(let b=0;b<3;b++)for(let a=0;a<4;a++){const k=(u.j+b)*NX+u.i+a;o[k]=-6;this.dug.set(k,3.4)}}
   else if(u.t==='plow'){const x=cx(u.i)+3,z=cz(u.j);for(let a=0;a<2;a++)o[u.j*NX+u.i+a]=-7;B.bus.add({x,z,y:this.y(x,z)+.03,ry:0,wall:C('#d99a1c'),seed:.3})}
   else if(u.flag){const b=this.blds.find(b=>b.cells.includes(u.k));if(b){b[u.t==='roof'?'roof1':u.t]=1;if(u.t==='cool'){b.roof=C('#ffffff');b.wall=C('#ffffff');b.b.sync(b)}if(u.t==='rod'){const h=B[b.type].box[1][1];B.pole.add({x:b.x,y:b.y+h-1,z:b.z,s:1.1,seed:.5})}}}
   else if(u.t==='cable'){for(const p of this.poles)if(p.row===u.row&&p.b){p.b.remove(p);p.gone=1}this.poles=this.poles.filter(p=>!p.gone)}
   else if(TOOLS[u.t]?.b||u.t==='shelter')this.put(TOOLS[u.t].b||u.t,u.i,u.j,u.r||0,rng(u.i*131+u.j),{user:1})}
  if(this.user.some(u=>u.t==='fbreak')){const cut=new Set(this.user.filter(u=>u.t==='fbreak').map(u=>u.k));for(const f of F.items){const k=iz(f.z)*NX+ix(f.x);if(cut.has(k)){f.down=1;f.cutH??=f.h;f.h=.01;F.sync(f,1)}}}else for(const f of F.items)if(f.cutH){f.h=f.cutH;delete f.cutH;F.sync(f,1)}
  this.view.lift(this.dug.size?k=>-(this.dug.get(k)||0):null);
  for(const[k,h]of this.wallCells){const i=k%NX,j=k/NX|0,y=this.bed[k];let any=0;for(const[di,dj]of[[1,0],[0,1]]){const l=k+di+dj*NX;if(this.wallCells.has(l)){this.seg(i,j,di,dj,h,this.wallCells.get(l));any=1}}if(!any&&![k-1,k-NX].some(l=>this.wallCells.has(l)))this.seg(i,j,0,0,h,h)}
  const gx=riverX(96);B.gate.clear();B.gatedoor.clear();if(this.gate){B.gate.add({x:gx,y:-1,z:96,sx:1.62,s:1,seed:0});this.door=B.gatedoor.add({x:gx,y:6.5,z:96,sx:1.62,s:1,seed:0});this.doorY=6.5}else this.door=null;
  this.props?.place();this.wires();this.shade();this.view.shadows()}
 // 건물 둘레 땅에 옅은 그늘을 깐다
 shade(){const a=new Float32Array(NX*NZ),b=new Float32Array(NX*NZ);for(const q of this.blds)if(q.K.c!=='open'&&q.st!==2)for(const k of q.cells)a[k]=1;for(let p=0;p<2;p++){for(let k=NX+1;k<NX*(NZ-1)-1;k++)b[k]=(a[k]*2+a[k-1]+a[k+1]+a[k-NX]+a[k+NX])/6;a.set(b)}this.view.mark(3,k=>Math.min(255,a[k]*330))}
 // 먼바다에 닻을 내린 여객선. 새 모델을 받은 뒤에만 나온다
 liner(){const B=this.B.cruise;if(!B||B.n)return;const it={type:'ship',x:-40,z:330,x0:-40,z0:330,y:0,ry:.35,ry0:.35,s:1,wall:WHITE,seed:.37,hold:1};B.add(it);this.boats.push(it)}
 key(t,i,j,r,R){const id=t+i+'_'+j;const K=KIND[t],w=r&1?K.d:K.w,d=r&1?K.w:K.d;if(this.removed.has(id)||!this.free(i,j,w,d)){R();R();R();R();R();return null}return this.put(t,i,j,r,R,{id})}
 seg(i,j,di,dj,h,h2){const x=cx(i)+di*3,z=cz(j)+dj*3,k=j*NX+i,y=Math.min(this.bed[k],this.bed[k+di+dj*NX])-.4;this.B.wall.add({x,z,y,ry:dj?Math.PI/2*(x<0?1:-1):0,s:1,sy:Math.max(h,h2)+.4,seed:0});const o=this.B.wall.items[this.B.wall.n-1];o.sz=1.2}
 wires(){const p=[],P=this.poles;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];if(a.row!==b.row||a.down||b.down||Math.abs(a.x-b.x)>40)continue;for(const o of[-1,1])for(const h of[8.5,7.5]){let q=null;for(let k=0;k<=5;k++){const t=k/5,v=[lerp(a.x,b.x,t),lerp(a.y,b.y,t)+h-4*t*(1-t)*.9,a.z+o*.0+(h>8?o*.0:0)+o*.35];if(q)p.push(...q,...v);q=v}}}this.wire.geometry.dispose();const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));this.wire.geometry=g}
 // 물 셈에 땅 모양을 넘긴다: 건물과 벽은 높은 바닥, 숲은 거친 바닥
 toWater(w){const N=NX*NZ;for(let k=0;k<N;k++){w.b[k]=this.bed[k]-(this.dug.get(k)||0);const x=cx(k%NX),z=cz(k/NX|0);w.n[k]=this.bed[k]<.8?.024:.055;if(this.occ[k]===-4)w.n[k]=.16;if(this.walls[k])w.b[k]=Math.max(w.b[k],this.walls[k])}
  w.block.fill(0);for(const b of this.blds)if(b.K.c!=='open')for(const k of b.cells){w.b[k]=this.bed[k]+45;w.block[k]=1}for(const[k,h]of this.wallCells)w.b[k]=this.bed[k]+h;this.w=w;w.range()}
 closeGate(w,on){if(!this.gate)return;const j=iz(96);for(let i=ix(riverX(96)-30);i<=ix(riverX(96)+30);i++){const k=j*NX+i;if(on&&this.bed[k]<4)w.b[k]=Math.max(this.bed[k],4.6);else w.b[k]=this.bed[k]}this.gateOn=on}
 drop(b,st){b.st=st;if(b.K.c!=='open')for(const k of b.cells){this.w.b[k]=this.bed[k];this.w.block[k]=0;if(this.w.h[k]<.02)this.w.top[k]=this.bed[k]-1.2}}
 // ── 부서짐. L: 0~1 얼마나 부서졌나, mode: 0 바람 1 물 2 내려앉음 3 휩쓸림, (dx, dz): 미는 쪽, F: 튕겨 나가는 빠르기 m/s
 // 조각이 날아가고 떨어지는 길은 셰이더(mat.js 의 shatter)가 셈한다. 여기서는 언제 얼마나 부서졌는지만 적는다
 shat(b,L,mode,dx=0,dz=1,F=5){const X=this.X[b.type],now=this.view.U.ft.value;if(!X||!b.b)return false;if(b.b.fleet){if(b.D)return false;b.D=[now,L,now,0];this.chips(b.x,b.z,b.y+1.2,5);return true}const D=b.D;if(D){const cur=Math.max(D[1],D[3]);if(L<=cur+.025)return false;if(L<.95&&now-Math.max(D[0],D[2])<1.6)return false;if(D[3]>0){D[1]=D[3]}D[2]=now;D[3]=L;b.b.sync(b)}
  else{if(X.n>=X.cap){const old=X.items.filter(o=>o.st===2&&!o.age).sort((p,q)=>p.D[0]-q.D[0])[0];if(!old)return false;X.remove(old);this.rubble(old.x,old.z,old.ry,Math.min(2.2,.8+old.K.w*.18))}b.D=[now,L,now,0];b.F=[dx,dz,F,mode];b.b.remove(b);X.add(b)}return true}
 // 건물이 부서질 때는 이 함수 하나만 부른다. L 이 1 이면 무너진다
 hurt(b,L,mode,dx,dz,F,why){if(b.st===2)return false;const full=L>=.95,ok=this.shat(b,full?1.01:L,mode,dx,dz,F);if(!ok&&!full)return false;b.why=why||b.why;b.power=full?0:b.power;b.glass=Math.max(b.glass,Math.min(1,L*1.5));const fx=this.view.fx,dc=this.view.U.wet.value>.4?[.3,.265,.22]:undefined,h=(b.b?.box||this.X[b.type]?.box||[[0,0,0],[0,6,0]])[1][1],s=clamp(b.K.w*.22+h*.02,.7,3.2),wet=this.w&&this.w.h[this.w.at(b.x,b.z)]>.9;
  if(full){this.drop(b,2);for(const k of b.cells)this.occ[k]=0;if(!ok&&b.b){b.b.remove(b);this.rubble(b.x,b.z,b.ry,1.2)}else b.b&&b.b.sync(b);if(wet){this.chips(b.x,b.z,b.y+1.5,4);for(let i=0;i<3;i++)fx.spray(b.x,b.y+3,b.z,s)}else{fx.dust(b.x,b.y+1,b.z,Math.round(5+s*5),s,dc);if(h>25)for(let i=1;i<4;i++)fx.dust(b.x,b.y+h*i/4,b.z,5,s,dc)}}
  else{b.st=1;b.b.sync(b);if(!wet)fx.dust(b.x,b.y+h*.75,b.z,2+Math.round(L*5),s*.6,dc)}{const q=full?s:.4*s,c=this.view.cam.position;if(q>(this.boom||0)){this.boom=q;this.bd=Math.hypot(c.x-b.x,c.y-b.y,c.z-b.z)}}return true}
 // 나무집은 물에 뜬 채 떠내려가다 부서진다
 float(b,dx,dz,why){if(b.st===2)return;b.why=why||'flood';b.power=0;this.drop(b,2);for(const k of b.cells)this.occ[k]=0;if(!this.shat(b,.34,1,dx,dz,2.5)&&!b.D&&b.b){b.b.remove(b);this.rubble(b.x,b.z,b.ry,1);return}b.age=.01;b.vx=b.vz=0;this.drift.push(b);b.b?.sync(b);this.chips(b.x,b.z,b.y+1.5,3)}
 // 한 장면마다: 떠다니는 것과 쓰러지는 것
 tick(dt,sdt,t,V){const w=this.w,B=this.B;let moved=0;const fl=(o,draft,mass)=>{const k=w.at(o.x,o.z),H=w.h[k];if(H>draft){const f=1-Math.exp(-sdt*mass);o.vx=lerp(o.vx||0,w.u[k],f);o.vz=lerp(o.vz||0,w.v[k],f)}else{o.vx=(o.vx||0)*Math.exp(-sdt*1.2);o.vz=(o.vz||0)*Math.exp(-sdt*1.2)}
   const nx=o.x+o.vx*sdt,nz=o.z+o.vz*sdt;const ok=(x,z)=>{const l=w.at(x,z);return w.b[l]-this.bed[l]<20&&(w.b[l]<w.top[k]+.3)};o.hit=0;if(ok(nx,o.z))o.x=clamp(nx,-590,590);else{o.hit=Math.abs(o.vx);o.vx*=-.2}if(ok(o.x,nz))o.z=Math.min(nz,900);else{o.hit=Math.max(o.hit,Math.abs(o.vz));o.vz*=-.2}return k};
  for(const c of this.cars){if(!c.b)continue;if(c.air){c.vy-=9.8*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.rx+=c.sp*dt;c.ry+=c.sp*.6*dt;const g=this.y(c.x,c.z);if(c.y<g+.4&&c.vy<0){c.y=g+.3;if(c.vy<-7){c.vy*=-.24;c.vx*=.5;c.vz*=.5;c.sp*=.5;this.view.fx.dust(c.x,g,c.z,2,.5)}else{c.air=0;c.rx=Math.round(c.rx/Math.PI)*Math.PI;c.rz=(c.seed-.5)*.3;c.y=g+(Math.abs(Math.cos(c.rx))>.5&&Math.cos(c.rx)<0?1.55:.05)}}c.b.place(c);moved=1;continue}
   if(c.held)continue;const k=w.at(c.x,c.z),H=w.h[k];if(!c.fl&&H>FLOOD.drift+.12*(c.lift||0)+(c.lift||0)*2.4&&Math.hypot(w.u[k],w.v[k])>.35){c.fl=1;c.spin=(c.seed-.5)*.5}
   if(c.fl){const k=fl(c,.4,.5),H=w.h[k],on=H>.45,ty=on?w.top[k]-(c.type==='container'?1.1:.62)+Math.sin(t*2+c.seed*20)*.12:this.bed[k]+.05;c.y+=(ty-c.y)*Math.min(1,dt*3);if(on){c.ry+=c.spin*sdt*.12*Math.hypot(c.vx,c.vz);c.rx=Math.sin(t*1.3+c.seed*9)*.1;c.rz=Math.cos(t*1.1+c.seed*7)*.1}c.b.place(c);moved=1}}
  for(const o of this.boats){if(!o.b)continue;const k=w.at(o.x,o.z),big=o.type==='ship',H=w.h[k],lvl=w.top[k],sp=Math.hypot(w.u[k],w.v[k]);if(o.hold&&!big&&(sp>2.4||lvl-w.b0>3.2+o.seed*2)){o.hold=0;o.free=1}
   // 부두 벽에 반쯤 걸친 배는 가까운 쪽으로 밀어낸다
   if(!o.hold&&!big&&(o.sunk||lvl<QUAY.h+1.2)&&o.x>QUAY.x0-6&&o.x<QUAY.x1+4){const e=Math.abs(Math.sin(o.ry))*7+Math.abs(Math.cos(o.ry))*2.4,d=o.z-QUAY.z;if(Math.abs(d)<e)o.z+=Math.min(e-Math.abs(d),dt*3)*(d>-3.5-o.seed*2?1:-1)}
   if(o.sunk){o.y+=(Math.max(this.bed[k]-.3,lvl-1-o.seed*2.6)-o.y)*Math.min(1,dt*.5);o.rx+=(1.1-o.rx)*Math.min(1,dt*.4);o.b.place(o);continue}
   if(!o.hold){fl(o,1,.3);o.ry+=(o.seed-.5)*sdt*.05*Math.min(4,Math.hypot(o.vx,o.vz));if(o.hit>2.6&&!o.D){o.sunk=1;this.shat(o,.6,3,o.vx,o.vz,3);this.view.fx.spray(o.x,o.y+1,o.z,1.2)}}if(!o.b)continue;
   const a=this.view.U.wave.value*(big?.12:.4)*(1-this.view.U.ice.value),wet=H>1;o.y=lerp(o.y,wet?lvl+Math.sin(t*1.7+o.seed*30)*a-(big?.4:0):this.bed[k]+.75,Math.min(1,dt*4));o.rx=wet?Math.sin(t*1.5+o.seed*20)*.05*Math.min(4,a*2+.4)*(big?.15:1):lerp(o.rx||0,.38,Math.min(1,dt));o.rz=wet?Math.cos(t*1.2+o.seed*10)*.03*Math.min(4,a*2+.3)*(big?.15:1):0;o.b.place(o)}
  for(let i=this.drift.length-1;i>=0;i--){const d=this.drift[i];if(!d.b){this.drift.splice(i,1);continue}d.age+=sdt;const k=fl(d,.7,.35),H=w.h[k],on=H>.8;if(d.end){d.end+=dt;d.y+=(this.bed[k]-.1-d.y)*Math.min(1,dt*2);d.rx*=1-Math.min(1,dt*2);d.rz*=1-Math.min(1,dt*2);if(d.end>4){this.drift.splice(i,1);d.age=0}}
   else{d.y+=((on?w.top[k]-1.5-Math.min(1.8,d.age*.012):this.bed[k]-.3)-d.y)*Math.min(1,dt*2.5);if(on){d.ry+=(d.seed-.5)*.06*sdt*Math.hypot(d.vx,d.vz);d.rx=lerp(d.rx||0,(d.r2-.5)*.5+Math.sin(t+d.seed*9)*.05,dt);d.rz=lerp(d.rz||0,(d.r3-.5)*.5,dt)}if(d.hit>1.6||d.age>60+d.seed*90||(!on&&d.age>12)){d.end=.01;const l=Math.hypot(d.vx,d.vz)+.01;this.shat(d,1.01,1,d.vx/l,d.vz/l,3);this.chips(d.x,d.z,d.y+1.5,4)}}
   d.b.place(d);moved=1}
  for(const p of this.bits){if(p.air){p.vy-=(9.8-(p.up||0))*dt;p.up=Math.max(0,(p.up||0)-dt*6);p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rx=(p.rx||0)+dt*5*(p.seed-.3);p.ry+=dt*4*(p.seed-.5);const g=this.y(p.x,p.z);if(p.y<g+.1&&p.vy<0){p.air=0;p.y=g+.05;p.rx=0}p.b.place(p);continue}const k=fl(p,.12,1.4);p.y+=((w.h[k]>.15?w.top[k]-.05:this.bed[k]+.05)-p.y)*Math.min(1,dt*4);p.ry+=(p.seed-.5)*.1*sdt*(w.h[k]>.15?1:0);p.b.place(p)}
  for(const o of this.trees)if(o.down&&o.lean<1){o.lean=Math.min(1,o.lean+dt*(o.lean*2.2+.12));this.forest.sync(o);moved=1}
  for(const o of this.poles)if(o.down&&o.lean<1){o.lean=Math.min(1,o.lean+dt*(o.lean*2.4+.15));o.ry=o.fd;o.rx=o.lean*1.35;o.b.place(o);moved=1}
  for(const o of this.blds)if(o.K.crane&&o.st&&o.lean<1){o.lean=Math.min(1,o.lean+dt*(o.lean*1.5+.08));o.rx=-o.lean*.62;o.rz=o.lean*.35;o.y=o.y0-o.lean*3;o.b.place(o);moved=1;if(o.lean>=1)this.view.fx.dust(o.x,o.y+3,o.z,12,2.2)}
  if(this.props?.tick(dt,sdt,t,V))moved=1;
  const now=this.view.U.ft.value;for(const k in this.X)for(const o of this.X[k].items)if(o.D&&now-Math.max(o.D[0],o.D[2])<7){moved=1;break}
  const sp=V.wind<3?0:V.wind>25?.05:Math.min(1.9,.35+V.wind*.09);for(const r of B.rotor.items){r.spin=lerp(r.spin,sp,Math.min(1,dt*.6));r.rz-=r.spin*dt;B.rotor.place(r)}
  if(this.door){const y=this.gateOn?-3.4:6.5;this.doorY+=clamp(y-this.doorY,-dt*3,dt*3);this.door.y=this.doorY;B.gatedoor.place(this.door)}
  return moved}
 rubble(x,z,ry,s=1){const o=this.B.rubble.add({x,y:this.y(x,z)-.05,z,ry,s,seed:Math.abs(x*.37%1)});if(o)this.rubs.push(o)}
 chips(x,z,y,n){for(let i=0;i<n;i++){const a=i*2.4+x,o=this.B.plank.add({x:x+Math.cos(a)*3.5,y,z:z+Math.sin(a)*3.5,ry:a,s:.8+.5*((i*.37)%1),seed:(i*.618+x*.01)%1});if(o){o.vx=o.vz=0;this.bits.push(o)}}}
 // 바람에 날아가는 조각
 fling(x,y,z,vx,vy,vz,n=1){for(let i=0;i<n;i++){const s=Math.random(),o=this.B.plank.add({x:x+(Math.random()-.5)*6,y:y+Math.random()*3,z:z+(Math.random()-.5)*6,ry:s*6,s:.5+s*.7,seed:s});if(!o)return;o.air=1;o.up=4;o.vx=vx*(.7+s*.6);o.vy=vy*(.5+s);o.vz=vz*(.7+s*.6);this.bits.push(o)}}
 fell(t,fd){if(t.down)return;t.down=1;t.lean=.02;t.fd=fd+(t.seed-.5)*.5;this.forest.sync(t)}
 // 전기가 끊긴 전봇대 둘레의 건물은 불이 꺼진다
 dark(){this.wires();const dn=this.poles.filter(p=>p.down||p.cut);for(const b of this.blds)if(b.power&&b.b&&dn.some(p=>(p.x-b.x)**2+(p.z-b.z)**2<46*46)){b.power=0;b.b.sync(b)}for(const p of this.poles)if(p.b&&(p.down||p.cut)&&p.power!==0){p.power=0;p.b.sync(p)}}
 pole(p,fd){if(p.down)return;p.down=1;p.lean=.02;p.fd=fd+(p.seed-.5)*.6;this.pw=1}
 // 건물에 닿은 물: 깊이와 빠르기, 흐르는 쪽
 near(b){const w=this.w;let d=0,v=0,vx=0,vz=0;const i0=b.cells[0]%NX-1,j0=(b.cells[0]/NX|0)-1,odd=Math.round(b.ry/(Math.PI/2))&1,ww=odd?b.K.d:b.K.w,dd=odd?b.K.w:b.K.d;for(let j=j0;j<=j0+dd+1;j++)for(let i=i0;i<=i0+ww+1;i++){const k=j*NX+i;if(w.b[k]-this.bed[k]>2)continue;if(w.h[k]>d&&this.bed[k]>-.5)d=w.h[k];const s=w.u[k]**2+w.v[k]**2;if(s>v&&w.h[k]>.3){v=s;vx=w.u[k];vz=w.v[k]}}return[d,Math.sqrt(v),vx,vz]}
 // 피해 판정: 몇 번에 한 번씩. V.at(x, z) 가 있으면 자리마다 다른 바람 [빠르기, x, z] 을 쓴다
 judge(V){const w=this.w,dir=V.dir||[0,-1];let ch=0;const wl=Math.hypot(...dir)||1,WD=[dir[0]/wl,dir[1]/wl],at=(x,z,k=1)=>{if(V.at)return V.at(x,z);return[V.wind*(1.08-.2*smooth(0,260,coast(x)-z))*k,WD[0],WD[1]]};
  if(V.water!==false)for(const b of this.blds){if(b.st===2||b.K.crane||b.type==='turbine')continue;let sy=0;const[d,v,vx,vz]=this.near(b);if(d>b.maxD+.05){b.maxD=d;b.maxV=Math.max(b.maxV||0,v);const m=Math.min(d,b.K.c==='rc'?30:6);if(m>b.mud+.15&&d>.25){b.mud=m;sy=1}}
   if(d>.5&&b.power){b.power=0;sy=1}const F=FLOOD[b.K.c];if(F&&v>.9){const l=v+.01;if(d>=F[1]){b.K.c==='wood'?this.float(b,vx/l,vz/l):this.hurt(b,1,1,vx/l,vz/l,Math.min(9,v*1.2),'flood');ch=1;continue}if(d>=F[0]&&this.hurt(b,.12+.3*clamp((d-F[0])/(F[1]-F[0])),1,vx/l,vz/l,Math.min(6,v),'flood'))ch=1}if(sy&&b.b)b.b.sync(b)}
  if(V.wind>14||V.at){for(const b of this.blds){if(b.st===2||b.type==='turbine')continue;const[u,dx,dz]=at(b.x,b.z,b.y>12?1.08:1);if(b.K.crane){if(!b.st&&b.r2*.98<craneP(u)){b.st=2;b.lean=0;b.y0=b.y;ch=1}continue}
    if(b.K.tile||b.K.c==='light'){const P=b.K.c==='light'?roofP(u+9-(b.roof1?8:0)):roofP(u-(b.roof1?14:0));if(b.seed<P){const L=clamp(.1+(P-b.seed)*.62,0,.5);if(this.hurt(b,L,0,dx,dz,u*.34,'wind')){b.roofOff=1;ch=1;if(!b.flg){b.flg=1;this.fling(b.x,b.y+5,b.z,dx*u*.4,6,dz*u*.4,2)}}}if((b.K.c==='wood'||b.K.c==='light')&&b.r2<fallP(u-(b.roof1?10:0))*(b.K.c==='light'?2.4:1)&&this.hurt(b,1,0,dx,dz,u*.3,'wind')){ch=1;continue}}
    else{const g=glassP(u)*(.5+b.r2);if(g>b.glass+.04){b.glass=g;b.b?.sync(b);if(b.r3<.4)this.fling(b.x,b.y+10,b.z,dx*u*.3,2,dz*u*.3,1)}}}}
  for(const t of this.trees){if(t.down)continue;const k=w.at(t.x,t.z),H=V.water===false?0:w.h[k],[u,dx,dz]=at(t.x,t.z);if(t.r<treeP(u)*(t.grove?.45:1)||(H>FLOOD.tree[0]&&(H>FLOOD.tree[1]||t.r<.4)&&Math.hypot(w.u[k],w.v[k])>.8)){this.fell(t,H>1?Math.atan2(w.u[k],w.v[k]):Math.atan2(dx,dz));if(t.grove)w.n[k]=.08}}
  for(const p of this.poles){if(p.down)continue;const k=w.at(p.x,p.z),H=V.water===false?0:w.h[k],[u,dx,dz]=at(p.x,p.z);if(p.r<poleP(u)||(H>2&&p.r<.5&&Math.hypot(w.u[k],w.v[k])>1.2))this.pole(p,H>1?Math.atan2(w.u[k],w.v[k]):Math.atan2(dx,dz))}
  for(const p of this.B.parasol.items){if(p.loose)continue;const[u,dx,dz]=at(p.x,p.z),k=w.at(p.x,p.z);if(u>15+p.seed*8||V.water!==false&&w.h[k]>.4){p.loose=1;p.vx=dx*u*.45;p.vz=dz*u*.45;p.vy=u>15?5+p.seed*4:0;p.air=u>15;p.up=5;this.bits.push(p)}}
  this.props?.judge(V,at);
  if(this.pw){this.pw=0;this.dark()}
  const lvl=w.gauge??0;if(lvl>FLOOD.boat[0]&&V.mode==='tsunami'){const P=lvl<4?lerp(.08,.5,(lvl-2)/2):lvl<8?lerp(.5,1,(lvl-4)/4):1;for(const o of this.boats)if(o.type==='boat'&&o.b&&!o.sunk&&o.seed<P&&!o.hold){const k=w.at(o.x,o.z);if(w.h[k]>1.5&&Math.hypot(w.u[k],w.v[k])>2){o.sunk=1;o.rx=0}}}
  return ch}
 // 200m 안에 높은 땅(15m 이상)이나 대피탑이 있는 낮은 집의 몫. 아파트는 위층으로 오를 수 있어 뺀다
 evac(){const S=[];for(let j=30;j<NZ;j+=2)for(let i=1;i<NX;i+=2)if(this.bed[j*NX+i]>=15)S.push([cx(i),cz(j)]);for(const b of this.blds)if(b.type==='shelter')S.push([b.x,b.z]);let n=0,a=0;for(const b of this.blds){if(!b.K.home||b.K.c==='rc'||b.y>=15)continue;a+=b.K.home;if(S.some(([x,z])=>(x-b.x)**2+(z-b.z)**2<4e4))n+=b.K.home}return a?n/a:1}
 tally(){const w=this.w;let f=0,t=0,mx=0;for(let j=52;j<NZ;j++)for(let i=ix(-396);i<ix(384);i++){const k=j*NX+i;if(!w.land[k]||this.bed[k]<.8||cz(j)>QUAY.z)continue;t++;if(w.max[k]>.3){f++;if(w.max[k]>mx&&w.b[k]-this.bed[k]<2)mx=w.max[k]}}
  const h=this.blds.filter(b=>b.K.home||b.K.c==='rc'||b.K.c==='stone'||b.K.c==='light');
  return{area:t?f/t:0,deep:mx,all:h.length,gone:h.filter(b=>b.st===2).length,part:h.filter(b=>b.st===1).length,roof:h.filter(b=>b.roofOff&&b.st!==2).length,glass:h.filter(b=>b.glass>.05&&b.st!==2).length,burnt:h.filter(b=>b.burn>.25).length,wet:h.filter(b=>b.maxD>.3).length,dark:h.filter(b=>!b.power||b.st===2).length,tree:this.trees.filter(o=>o.down).length,trees:this.trees.length,car:this.cars.filter(c=>c.fl||c.thrown).length,boat:this.boats.filter(o=>o.free||o.sunk).length,crane:this.blds.filter(b=>b.K.crane&&b.st).length,pole:this.poles.filter(p=>p.down).length}}
}
