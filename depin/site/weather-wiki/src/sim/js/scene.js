// 화면: 땅 · 물 · 하늘 · 비바람 · 먹선. 셈은 water.js 와 storm.js 가 하고 여기서는 그리기만 한다
import*as T from'../vendor/three.min.js';
import{NX,NZ,DX,W,D,cx,cz,height,coast,isRiver,riverX,QUAY,RX,RZ,LANDX,fbm,vnoise,clamp,lerp,smooth,rng}from'./world.js';
export const C=s=>new T.Color(s);
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
// 땅의 바탕색(sRGB 0~255). 종이에 번진 듯한 얼룩을 같이 넣는다
const SAND=[236,219,181],GRASS=[172,186,122],WOODS=[112,142,98],WOODS2=[82,118,92],ROCK=[186,172,150],BED=[176,170,140],DEEP=[92,120,118],TOWN=[226,217,196];
export function ground(x,z,h,slope){
 const a=fbm(x/46+3,z/46,3),b=fbm(x/13,z/13,2),d=coast(x)-z;let c;
 if(h<-.2)c=mixc(SAND,mixc(BED,DEEP,smooth(-6,-18,h)),smooth(-.2,-5,h));
 else{c=mixc(GRASS,WOODS,smooth(6,16,h+(a-.5)*8));c=mixc(c,WOODS2,smooth(.42,.7,a)*smooth(10,40,h));
  if(d<44&&d>-10&&x>-404&&x<QUAY.x0-4&&h<4)c=mixc(c,SAND,1-smooth(26,40,d+(b-.5)*10));
  c=mixc(c,ROCK,smooth(.55,1,slope+(b-.5)*.35)*(z>20||h<26?1:.35))}
 const m=1+(a-.5)*.2+(b-.5)*.13;return[c[0]*m,c[1]*m,c[2]*(m*.6+.4)]}
const loadTex=(u,f)=>new Promise((r,j)=>new T.TextureLoader().load(u,t=>{f&&f(t);r(t)},undefined,j));

// ── 점마다 16바이트로 묶은 모델을 읽는다
export async function loadModels(base,onp){
 const man=await(await fetch(base+'models.json')).json(),buf=await(await fetch(base+'models.bin')).arrayBuffer(),out={};
 for(const[k,m]of Object.entries(man)){const g=new T.BufferGeometry(),v=new Int16Array(buf,m.v,m.nv*8),n8=new Int8Array(buf,m.v,m.nv*16),u8=new Uint8Array(buf,m.v,m.nv*16);
  const p=new Float32Array(m.nv*3),n=new Int8Array(m.nv*4),c=new Uint8Array(m.nv*4);for(let i=0;i<m.nv;i++){for(let a=0;a<3;a++)p[i*3+a]=v[i*8+a]*m.s;for(let a=0;a<4;a++){n[i*4+a]=n8[i*16+8+a];c[i*4+a]=u8[i*16+12+a]}}
  g.setAttribute('position',new T.BufferAttribute(p,3));const nn=new Float32Array(m.nv*3);for(let i=0;i<m.nv;i++)for(let a=0;a<3;a++)nn[i*3+a]=n[i*4+a]/127;g.setAttribute('normal',new T.BufferAttribute(nn,3));
  g.setAttribute('aCol',new T.BufferAttribute(c,4,true));g.setIndex(new T.BufferAttribute(m.w===4?new Uint32Array(buf,m.i,m.ni):new Uint16Array(buf,m.i,m.ni),1));g.userData=m;out[k]=g}
 return out}

// 되풀이해도 이음매가 없는 얼룩 무늬. r 큰 얼룩 · g 잔 얼룩 · b 붓결 · a 종이결
function noiseTex(){const n=256,d=new Uint8Array(n*n*4),r=rng(5);
 const layer=(f,seed)=>{const g=new Float32Array(f*f);const q=rng(seed);for(let i=0;i<f*f;i++)g[i]=q();return(x,y)=>{const X=x*f/n,Y=y*f/n,i=Math.floor(X),j=Math.floor(Y),a=X-i,b=Y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),G=(p,q)=>g[((q+f)%f)*f+(p+f)%f];return lerp(lerp(G(i,j),G(i+1,j),u),lerp(G(i,j+1),G(i+1,j+1),u),v)}};
 const mk=(f,s,o)=>{const L=[...Array(o)].map((_,i)=>layer(f<<i,s+i));return(x,y)=>{let v=0,a=.5,t=0;for(const l of L){v+=a*l(x,y);t+=a;a*=.55}return v/t}};
 const A=mk(4,1,5),B=mk(16,20,4),R=mk(8,40,4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4,rd=1-Math.abs(2*R(x,y)-1);d[k]=255*clamp((A(x,y)-.5)*1.7+.5);d[k+1]=255*clamp((B(x,y)-.5)*1.8+.5);d[k+2]=255*rd**3;d[k+3]=255*clamp(.5+(r()-.5)*.6+(B(y,x)-.5)*.7)}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}

// ── 도시 바닥 그림: 길, 구획, 모래, 부두
export function paintGround(q,lots){
 const S=q,cw=Math.round(W*S),ch=Math.round(D*S),c=document.createElement('canvas');c.width=cw;c.height=ch;const g=c.getContext('2d');
 const lw=300,lh=255,im=new ImageData(lw,lh);for(let j=0;j<lh;j++)for(let i=0;i<lw;i++){const x=(i+.5)/lw*W-W/2,z=(j+.5)/lh*D-D/2,h=height(x,z),s=Math.hypot(height(x+3,z)-h,height(x,z+3)-h)/3,k=(j*lw+i)*4,o=ground(x,z,h,s);im.data[k]=o[0];im.data[k+1]=o[1];im.data[k+2]=o[2];im.data[k+3]=255}
 const t=document.createElement('canvas');t.width=lw;t.height=lh;t.getContext('2d').putImageData(im,0,0);g.imageSmoothingQuality='high';g.drawImage(t,0,0,cw,ch);
 g.setTransform(S,0,0,S,cw/2,ch/2);const rc=(x0,z0,x1,z1,f)=>{g.fillStyle=f;g.fillRect(x0,z0,x1-x0,z1-z0)},R=rng(3);
 const [L0,L1]=LANDX,rivL=-102+6,rivR=18-6;
 // 구획
 for(let a=0;a<RX.length-1;a++)for(let b=0;b<RZ.length-1;b++){if(RX[a]===-102)continue;const x0=RX[a]+6,x1=RX[a+1]-6,z1=RZ[b]-6,z0=RZ[b+1]+6,l=lots[a+','+b];
  const f={houses:'#ddd6b4',shops:'#ddd0b4',office:'#d9d2c0',apt:'#c9cfa6',school:'#cdd0a2',hospital:'#d5d6bd',park:'#aebf83',port:'#cfc8b6'}[l]||'#cfd0a8';rc(x0,z0,x1,z1,'#ece4d0');rc(x0+2,z0+2,x1-2,z1-2,f);
  g.globalAlpha=.18;for(let i=0;i<26;i++){g.fillStyle=R()<.5?'#fff8e4':'#8f9a68';g.beginPath();g.ellipse(lerp(x0+4,x1-4,R()),lerp(z0+4,z1-4,R()),2+R()*6,1.5+R()*4,R()*3,0,7);g.fill()}g.globalAlpha=1;
  if(l==='apt'){g.fillStyle='#b9b4a6';g.fillRect(x0+4,z0+20,x1-x0-8,7);g.strokeStyle='#f3eddb';g.lineWidth=.3;for(let x=x0+5;x<x1-4;x+=2.6){g.beginPath();g.moveTo(x,z0+20);g.lineTo(x,z0+24);g.stroke()}}
  if(l==='school'){g.fillStyle='#d9b98a';g.beginPath();g.roundRect(x0+6,z0+21,x1-x0-12,z1-z0-27,9);g.fill();g.strokeStyle='#fbf3df';g.lineWidth=.5;g.stroke();g.beginPath();g.roundRect(x0+10,z0+25,x1-x0-20,z1-z0-35,6);g.stroke()}
  if(l==='park'){g.strokeStyle='#e9dcba';g.lineWidth=2.4;g.beginPath();g.moveTo(x0+2,z0+6);g.bezierCurveTo(x0+30,z0+8,x0+20,z1-10,x1-2,z1-8);g.stroke();g.fillStyle='#8fb9b4';g.beginPath();g.ellipse((x0+x1)/2+10,(z0+z1)/2-6,11,7,.3,0,7);g.fill()}}
 // 부두
 rc(QUAY.x0,RZ[0]+6,QUAY.x1,QUAY.z,'#d3cdbd');g.strokeStyle='rgba(120,110,95,.35)';g.lineWidth=.3;for(let x=QUAY.x0;x<QUAY.x1;x+=12){g.beginPath();g.moveTo(x,RZ[0]+6);g.lineTo(x,QUAY.z);g.stroke()}rc(QUAY.x0,QUAY.z-3,QUAY.x1,QUAY.z-1.6,'#d9a24a');g.strokeStyle='#8c8778';g.lineWidth=.7;for(const z of[QUAY.z-6,QUAY.z-24]){g.beginPath();g.moveTo(QUAY.x0+6,z);g.lineTo(QUAY.x1-4,z);g.stroke()}
 // 길
 const road=(x0,z0,x1,z1)=>{const v=x0===x1;if(v){rc(x0-7.6,z0,x0+7.6,z1,'#e6dfcd');rc(x0-5.4,z0,x0+5.4,z1,'#a9a69d')}else{rc(x0,z0-7.6,x1,z0+7.6,'#e6dfcd');rc(x0,z0-5.4,x1,z0+5.4,'#a9a69d')}};
 const zN=RZ[RZ.length-1],sides=[[L0,rivL],[rivR,L1]];
 for(const p of[0,1]){for(const z of RZ)for(const[a,b]of sides)p?rc(a,z-5.4,b,z+5.4,'#a9a69d'):road(a,z,b,z);for(const x of RX)p?rc(x-5.4,zN,x+5.4,RZ[0],'#a9a69d'):road(x,zN-7,x,RZ[0]+7)}
 g.globalAlpha=.12;for(let i=0;i<700;i++){const h=R()<.5,x=h?lerp(L0,L1,R()):RX[R()*RX.length|0]+(R()-.5)*9,z=h?RZ[R()*RZ.length|0]+(R()-.5)*9:lerp(zN,RZ[0],R());if(x>rivL&&x<rivR)continue;g.fillStyle=R()<.5?'#6d6a63':'#fff7e6';g.beginPath();g.ellipse(x,z,h?2+R()*7:.8,h?.8:2+R()*7,0,0,7);g.fill()}g.globalAlpha=1;
 g.strokeStyle='#f4ecd6';g.lineWidth=.35;g.setLineDash([3,3]);for(const z of RZ)for(const[a,b]of sides){g.beginPath();g.moveTo(a,z);g.lineTo(b,z);g.stroke()}for(const x of RX){g.beginPath();g.moveTo(x,zN);g.lineTo(x,RZ[0]);g.stroke()}g.setLineDash([]);
 for(const x of RX)for(const z of RZ){rc(x-5.4,z-5.4,x+5.4,z+5.4,'#a9a69d');g.fillStyle='#f4ecd6';for(let k=-4.6;k<5;k+=1.6){g.fillRect(x+k,z-8.4,.8,2.4);g.fillRect(x+k,z+6,.8,2.4);g.fillRect(x-8.4,z+k,2.4,.8);g.fillRect(x+6,z+k,2.4,.8)}}
 // 가는 먹선으로 길 가장자리를 한 번 긋는다
 g.strokeStyle='rgba(66,72,84,.38)';g.lineWidth=.28;const J=()=> (R()-.5)*.5;
 for(let a=0;a<RX.length-1;a++)for(let b=0;b<RZ.length-1;b++){if(RX[a]===-102)continue;const x0=RX[a]+5.4,x1=RX[a+1]-5.4,z1=RZ[b]-5.4,z0=RZ[b+1]+5.4;for(const o of[0,2.2]){g.beginPath();g.moveTo(x0+o+J(),z0+o+J());g.lineTo(x1-o+J(),z0+o+J());g.lineTo(x1-o+J(),z1-o+J());g.lineTo(x0+o+J(),z1-o+J());g.closePath();g.stroke()}}
 g.setTransform(1,0,0,1,0,0);const X=new T.CanvasTexture(c);X.colorSpace=T.SRGBColorSpace;X.anisotropy=8;X.flipY=false;X.minFilter=T.LinearMipmapLinearFilter;return X}

// 안쪽은 물 셈 격자와 똑같이, 바깥은 멀어질수록 성기게
const outer=(s,list)=>list.map(v=>s*v);
const XS=[...outer(-1,[9000,5200,3000,2000,1450,1150,980,860,770,700,650,615]),...Array.from({length:NX},(_,i)=>cx(i)),...outer(1,[615,650,700,770,860,980,1150,1450,2000,3000,5200,9000])];
const ZN=[-9000,-5200,-3200,-2200,-1600,-1250,-1050,-900,-780,-690,-620,-570,-530],ZS=[];{let z=523,s=14;while(z<9000){ZS.push(z);s*=z<1500?1.02:1.25;z+=s}ZS.push(12000)}
const ZT=[...ZN,...Array.from({length:NZ},(_,j)=>cz(j)),...ZS];
function gridGeo(xs,zs,yf){const n=xs.length,m=zs.length,p=new Float32Array(n*m*3),id=[];for(let j=0;j<m;j++)for(let i=0;i<n;i++){const k=(j*n+i)*3;p[k]=xs[i];p[k+1]=yf?yf(xs[i],zs[j]):0;p[k+2]=zs[j]}
 for(let j=0;j<m-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i,b=a+1,c=a+n,d=c+1;(i+j)&1?id.push(a,c,b,b,c,d):id.push(a,c,d,a,d,b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(new Uint32Array(id),1));return g}

export class View{
 constructor(canvas,opt){this.opt=opt;const r=this.r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;
  this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(36,1,4,14000);this.scene.fog=new T.Fog(0xe9e6d8,1500,6500);
  this.ctl=new T.OrbitControls(this.cam,canvas);Object.assign(this.ctl,{enableDamping:true,dampingFactor:.08,maxPolarAngle:1.5,minPolarAngle:.25,minDistance:45,maxDistance:1700,screenSpacePanning:false,zoomSpeed:.8});
  this.U={time:{value:0},wind:{value:new T.Vector2()},ws:{value:0},night:{value:0},storm:{value:0},noise:{value:noiseTex()},sun:{value:new T.Vector3(.5,.7,.5).normalize()},sunC:{value:C('#fff3dc')},sky0:{value:C('#cfe3ee')},sky1:{value:C('#7fb2dc')},fogC:{value:this.scene.fog.color},depthView:{value:0},wave:{value:.25},sea:{value:0},wet:{value:0}};
  this.sun=new T.DirectionalLight(0xffffff,3);this.sun.castShadow=true;const s=this.sun.shadow;s.mapSize.set(opt.shadow,opt.shadow);Object.assign(s.camera,{left:-620,right:620,top:520,bottom:-520,near:100,far:2600});s.bias=-.0006;s.normalBias=1.1;s.radius=2;this.scene.add(this.sun,this.sun.target);
  this.hemi=new T.HemisphereLight(0xffffff,0xffffff,1.6);this.scene.add(this.hemi)}
 async init(base,models,lots,bed){const[a,b]=await Promise.all([loadTex(base+'sky.webp'),loadTex(base+'storm.webp')]);for(const t of[a,b]){t.colorSpace=T.SRGBColorSpace;t.wrapS=T.MirroredRepeatWrapping;t.wrapT=T.ClampToEdgeWrapping}
  this.models=models;this.makeSky(a,b);this.makeTerrain(lots,bed);this.makeWater();this.makeRain();this.makePost();this.look(0,0,1)}
 makeSky(a,b){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:{a:{value:a},b:{value:b},...pick(this.U,['time','storm','night','fogC','wind'])},
  vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:`varying vec3 d;uniform sampler2D a,b;uniform float time,storm,night;uniform vec3 fogC;uniform vec2 wind;
  void main(){vec3 n=normalize(d);float az=atan(n.x,-n.z)/3.14159265+.35,el=max(n.y,0.);float v=pow(clamp(el/.92,0.,1.),.72);
   vec3 A=texture2D(a,vec2(az*1.+time*.0006,.02+v*.96)).rgb;float sp=time*.006;vec3 B=mix(texture2D(b,vec2(az+sp,.02+v*.96)).rgb,texture2D(b,vec2(az+sp*1.7+.37,.06+v*.9)).rgb,.35+.15*sin(time*.07));
   vec3 c=mix(A,B*vec3(.86,.9,.92),storm);c=mix(c,c*vec3(.16,.2,.34)+vec3(.006,.012,.03),night);c=mix(fogC,c,smoothstep(.0,.13,el));gl_FragColor=vec4(c,1.);}`});
  const s=new T.Mesh(new T.SphereGeometry(100,48,24),m);s.frustumCulled=false;s.renderOrder=-10;this.scene.add(s)}
 makeTerrain(lots,bed){const g=gridGeo(XS,ZT,(x,z)=>height(x,z)),p=g.attributes.position,n=p.count,c=new Float32Array(n*3);
  for(let i=0;i<n;i++){const x=p.getX(i),z=p.getZ(i),h=p.getY(i),e=4,s=Math.hypot(height(x+e,z)-h,height(x,z+e)-h)/e,o=ground(x,z,h,s);for(let a=0;a<3;a++)c[i*3+a]=(clamp(o[a]/255))**2.2}
  g.setAttribute('gcol',new T.BufferAttribute(c,3));g.computeVertexNormals();this.stain=new T.DataTexture(new Uint8Array(NX*NZ*4),NX,NZ);this.stain.minFilter=this.stain.magFilter=T.LinearFilter;this.stain.needsUpdate=true;
  const m=new T.MeshLambertMaterial({color:0xffffff}),map=paintGround(this.opt.ground,lots),U=pick(this.U,['noise','wet','depthView']);
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{gmap:{value:map},stain:{value:this.stain}});
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 gcol;varying vec3 vG;varying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=gcol;vW=position;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vG;varying vec3 vW;uniform sampler2D gmap,stain,noise;uniform float wet,depthView;')
   .replace('#include <color_fragment>',`vec2 uv=vW.xz/vec2(${W.toFixed(1)},${D.toFixed(1)})+.5;vec2 e=min(uv,1.-uv);float inn=smoothstep(.0,.03,min(e.x,e.y));vec3 gc=mix(vG,texture2D(gmap,clamp(uv,0.,1.)).rgb,inn);
    vec4 nz=texture2D(noise,vW.xz/74.);vec4 n2=texture2D(noise,vW.xz/13.);gc*=.9+.16*nz.r+.08*n2.g;vec4 st=texture2D(stain,clamp(uv,0.,1.))*inn;
    float md=smoothstep(.02,.2,st.r+(n2.g-.5)*.12*step(.01,st.r))*step(.5,st.g+.2);gc=mix(gc,vec3(.27,.2,.125)*(.75+.5*n2.r),md*.62);gc*=1.-wet*.28;diffuseColor.rgb=gc;`)};
  const t=this.terrain=new T.Mesh(g,m);t.receiveShadow=true;t.castShadow=false;t.frustumCulled=false;this.scene.add(t)}
 makeWater(){const zs=ZT.filter(z=>z>-420),g=gridGeo(XS,zs);const mk=ch=>{const t=new T.DataTexture(new Float32Array(NX*NZ*4),NX,NZ,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t};
  this.sA=mk();this.sB=mk();this.far=new T.DataTexture(new Float32Array(512*4),512,1,T.RGBAFormat,T.FloatType);this.far.minFilter=this.far.magFilter=T.NearestFilter;this.far.needsUpdate=true;
  const m=this.water=new T.ShaderMaterial({transparent:true,uniforms:{sA:{value:this.sA},sB:{value:this.sB},far:{value:this.far},...pick(this.U,['time','wind','ws','night','storm','noise','sun','sunC','sky0','sky1','fogC','depthView','wave','sea']),fogR:{value:new T.Vector2(1500,6500)}},
  vertexShader:`precision highp float;precision highp sampler2D;uniform sampler2D sA,sB,far;uniform float time,ws,wave,sea;uniform vec2 wind;
  varying vec3 vP;varying vec4 vS;varying vec4 vV;varying vec3 vN;varying float vCr;
  const vec2 G=vec2(${NX}.,${NZ}.);
  float farH(float z){float u=clamp((z-${(D/2).toFixed(1)})/6.,0.,510.);int i=int(u);return mix(texelFetch(far,ivec2(i,0),0).r,texelFetch(far,ivec2(i+1,0),0).r,fract(u));}
  void main(){vec3 p=position;vec2 q=(p.xz/${DX}.)+G*.5-.5;ivec2 c=ivec2(floor(q+.5));bool in_=c.x>=0&&c.y>=0&&c.x<${NX}&&c.y<${NZ};
   ivec2 k=clamp(c,ivec2(0),ivec2(${NX-1},${NZ-1}));vec4 s=texelFetch(sA,k,0),v=texelFetch(sB,k,0);vec2 gr;
   if(in_){float l=texelFetch(sA,max(k-ivec2(1,0),ivec2(0)),0).r,r=texelFetch(sA,min(k+ivec2(1,0),ivec2(${NX-1},${NZ-1})),0).r,u=texelFetch(sA,max(k-ivec2(0,1),ivec2(0)),0).r,d=texelFetch(sA,min(k+ivec2(0,1),ivec2(${NX-1},${NZ-1})),0).r;gr=vec2(r-l,d-u)/12.;}
   else{float e=farH(p.z),e2=farH(p.z+6.),f=max(0.,(e-farH(p.z+12.))/12.);s=vec4(sea+e,24.,clamp(f*8.-.4,0.,.75),0.);v=vec4(0.);gr=vec2(0.,(e2-e)/6.);}
   p.y=s.r;float open=max(smoothstep(1.5,11.,s.g)*(1.-v.z),v.z*smoothstep(.6,2.5,s.g)*.55*smoothstep(.3,2.5,length(v.xy)));vec2 w=ws>.5?normalize(wind):vec2(0.,-1.);
   // 바람이 일으키는 물결 네 겹
   float H=0.;vec2 dH=vec2(0.);float cr=0.;for(int i=0;i<4;i++){float f=float(i);float a=(f-1.4)*.42;vec2 d=vec2(w.x*cos(a)-w.y*sin(a),w.x*sin(a)+w.y*cos(a));float L=mix(26.,92.,clamp(wave/3.,0.,1.))/(1.+f*.62);float kk=6.2832/L;float ph=dot(d,p.xz)*kk-time*sqrt(9.8*kk)*1.15+f*1.9;float A=wave*(.46-.09*f)*(.75+.5*sin(dot(d.yx,p.xz)*.013+f*2.+time*.1));
    float sn=sin(ph),h=exp(1.1*(sn-1.));H+=A*(h*2.-.8);dH+=d*kk*A*2.2*h*cos(ph);cr+=h*A;}
   float fade=1.-smoothstep(700.,2600.,length(p.xz-cameraPosition.xz));H*=open*fade;dH*=open*fade;p.y+=H;vCr=cr*open*fade;
   vN=vec3(-gr.x-dH.x,1.,-gr.y-dH.y);vS=s;vV=v;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`precision highp float;uniform sampler2D noise;uniform float time,ws,night,storm,depthView,wave;uniform vec2 wind,fogR;uniform vec3 sun,sunC,sky0,sky1,fogC;varying vec3 vP;varying vec4 vS;varying vec4 vV;varying vec3 vN;varying float vCr;
  void main(){float dep=vS.g;if(vS.r<-60.||(dep<.015))discard;float dist=length(vP-cameraPosition);vec2 x=vP.xz;vec2 fl=vV.xy;
   float t=time*.35,a=fract(t),b=fract(t+.5);vec2 dr=fl*.9+wind*.02+vec2(.12,.2);
   vec4 n1=texture2D(noise,x/37.-dr*a*.07),n2=texture2D(noise,x/37.+.37-dr*b*.07);vec4 n=mix(n1,n2,abs(a*2.-1.));vec4 big=texture2D(noise,x/210.+vec2(time*.002,0.));vec4 fin=texture2D(noise,x/9.+vec2(time*.03,time*.021));
   // 물살을 따라 길게 늘어난 그물 무늬
   vec2 fd=length(fl)>.3?normalize(fl):vec2(0.,1.);vec2 fx=vec2(dot(x,fd)*.42,dot(x,vec2(-fd.y,fd.x)));vec4 la=mix(texture2D(noise,fx/46.-vec2(length(fl)*a*.02,0.)),texture2D(noise,fx/46.+.31-vec2(length(fl)*b*.02,0.)),abs(a*2.-1.));float flow=smoothstep(.6,3.5,length(fl));
   float nf=1.-smoothstep(300.,1800.,dist);vec3 N=normalize(vN+vec3((n.r-.5),0.,(n.g-.5))*(.22+.25*storm)*nf+vec3(fin.g-.5,0.,fin.r-.5)*(.16+.3*vS.a)*nf);
   vec3 V=normalize(cameraPosition-vP);float fr=.03+.6*pow(1.-max(dot(N,V),0.),4.);
   // 얕을수록 옥빛, 깊을수록 짙은 청록. 흙탕물은 갈색
   vec4 la0=texture2D(noise,x/88.+fl*.0-vec2(time*.004,time*.003));float ab=1.-exp(-dep*.23);vec3 sh=mix(vec3(.38,.62,.54),vec3(.33,.47,.43),storm),dp=mix(vec3(.045,.2,.27),vec3(.055,.15,.17),storm);vec3 c=mix(sh,dp,ab);c*=.84+.34*big.r;
   vec3 mud=mix(vec3(.20,.175,.12),vec3(.40,.35,.235),clamp(la0.r*.9+n.g*.35-.1,0.,1.));float md=clamp(vS.a*1.25,0.,.93);c=mix(c,mud,md);
   float dif=.62+.5*max(dot(N,sun),0.)+(la.b-.32)*.55*flow*(1.-.8*smoothstep(4.,12.,dep))+(n.b-.35)*.28*vS.a;c*=mix(dif,.8,storm*.5);vec3 sk=mix(sky0,sky1,clamp(reflect(-V,N).y*1.5,0.,1.));c=mix(c,sk,fr*(1.-md*.55));
   vec3 Hv=normalize(V+sun);float sp=pow(max(dot(N,Hv),0.),140.);c+=sunC*smoothstep(.18,.5,sp*(.5+fin.b))*.8*(1.-storm)*(1.-night);
   // 거품: 붓으로 남긴 흰 종이처럼
   float fo=vS.b;float edge=(1.-smoothstep(.0,.55,dep))*.55*(1.-vV.z*.6);float cap=smoothstep(.55,1.15,vCr/(wave+.4))*smoothstep(.6,2.2,wave)*.9;
   float st=texture2D(noise,vec2(dot(x,normalize(wind+.001)),dot(x,normalize(vec2(-wind.y,wind.x)+.001))*4.)/120.-vec2(time*.01,0.)).b*smoothstep(18.,40.,ws)*.42*smoothstep(3.,12.,dep);
   float br=n.g*.55+n.b*.5+fin.g*.2;float lace=la.b*.62+la.g*.3+fin.g*.16;float fm=smoothstep(1.02,1.24,fo*.74+lace)*.95*step(.02,fo)+smoothstep(.55,1.,fo)*.22*la.r+smoothstep(.7,.86,edge+br*.5)*.8+smoothstep(.72,.95,cap+br*.42)+st*smoothstep(.4,.6,n.g);fm=clamp(fm,0.,1.);
   vec3 fc=mix(vec3(.93,.93,.88),vec3(.74,.69,.58),clamp(md*.8,0.,.6))*(.8+.25*max(dot(N,sun),0.));c=mix(c,fc,fm*.93);
   c*=mix(1.,.2,night)*mix(vec3(1.),vec3(.8,.95,1.25),night);
   float al=mix(.42,.97,1.-exp(-dep*(.55+md*4.)));al=max(al,fm*.95);
   if(depthView>.5&&vV.z>.5){vec3 k=dep<.5?vec3(.96,.86,.5):dep<1.?vec3(.95,.68,.34):dep<2.?vec3(.88,.42,.26):dep<5.?vec3(.68,.2,.28):vec3(.38,.12,.32);c=pow(k,vec3(2.2))*(.94+.12*n.g);al=.9;}
   float fg=smoothstep(fogR.x,fogR.y,dist);c=mix(c,fogC,fg);gl_FragColor=vec4(c,max(al,fg));}`});
  const w=this.waterMesh=new T.Mesh(g,m);w.frustumCulled=false;w.renderOrder=5;this.scene.add(w)}
 // 물 셈의 결과를 그림 자료로 옮긴다
 pushWater(w){const a=this.sA.image.data,b=this.sB.image.data,N=NX*NZ;for(let k=0,q=0;k<N;k++,q+=4){const H=w.h[k];a[q]=w.top[k];a[q+1]=H>(w.land[k]?.06:.03)?H:w.top[k]>w.b[k]?.02:0;a[q+2]=w.foam[k];a[q+3]=w.mud[k];b[q]=w.u[k];b[q+1]=w.v[k];b[q+2]=w.land[k]}
  this.sA.needsUpdate=true;this.sB.needsUpdate=true}
 pushFar(f){const d=this.far.image.data;for(let i=0;i<512;i++)d[i*4]=f(i*6);this.far.needsUpdate=true}
 pushStain(w,on=1){const d=this.stain.image.data;for(let k=0;k<NX*NZ;k++){d[k*4]=on&&w.land[k]&&w.max[k]>.12?Math.min(255,40+w.max[k]*60):0;d[k*4+1]=255}this.stain.needsUpdate=true}
 makeRain(){const n=this.opt.rain,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);const o=new Float32Array(n*4),R=rng(9);for(let i=0;i<n*4;i++)o[i]=R();g.setAttribute('o',new T.InstancedBufferAttribute(o,4));g.instanceCount=n;
  const u=this.rainU={amt:{value:0},box:{value:new T.Vector3(420,220,420)},ctr:{value:new T.Vector3()},vel:{value:new T.Vector3(0,-60,0)},...pick(this.U,['time','night'])};
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:`attribute vec4 o;uniform float time,amt;uniform vec3 box,ctr,vel;varying float vA;varying float vy;
   void main(){vec3 s=o.xyz*box+vel*time*(.85+.3*o.w);vec3 p=mod(s-ctr+box*.5,box)+ctr-box*.5;float d=length(p-cameraPosition);vec3 dir=normalize(vel);float len=mix(3.,8.,o.w)*(.4+d/260.);vec3 side=normalize(cross(dir,cameraPosition-p));float w=max(.03,d*.00085);
    p+=dir*len*(position.y-.5)+side*w*(position.x-.5);vA=step(o.w*.98+.01,amt)*smoothstep(8.,40.,d)*.42;vy=position.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`varying float vA;varying float vy;uniform float night;void main(){if(vA<.01)discard;gl_FragColor=vec4(mix(vec3(.86,.9,.9),vec3(.36,.44,.56),night),vA*smoothstep(0.,.4,vy)*smoothstep(1.,.7,vy));}`});
  this.rain=new T.Mesh(g,m);this.rain.frustumCulled=false;this.rain.renderOrder=20;this.rain.visible=false;this.scene.add(this.rain);
  // 바람결: 도시 위를 훑고 지나가는 흰 붓자국
  const k=70,w=new T.InstancedBufferGeometry(),pp=[],ii=[];for(let i=0;i<=16;i++)pp.push(i/16,-.5,0,i/16,.5,0);for(let i=0;i<16;i++){const a=i*2;ii.push(a,a+1,a+2,a+1,a+3,a+2)}w.setAttribute('position',new T.Float32BufferAttribute(pp,3));w.setIndex(ii);const q=new Float32Array(k*4);for(let i=0;i<k*4;i++)q[i]=R();w.setAttribute('o',new T.InstancedBufferAttribute(q,4));w.instanceCount=k;
  this.windU={amt:{value:0},dir:{value:new T.Vector2(1,0)},ph:{value:0},...pick(this.U,['time','night'])};
  this.gust=new T.Mesh(w,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:this.windU,vertexShader:`attribute vec4 o;uniform float ph,time;uniform vec2 dir;varying float vx;varying float vs;varying float vA;
   void main(){float pr=fract(o.z+ph*(.7+.6*o.w));float L=120.+180.*o.w;vec2 sd=vec2(-dir.y,dir.x);vec2 c=dir*((pr-.5)*1500.)+sd*((o.x-.5)*1100.);float s=position.x;vec2 p=c-dir*L*s+sd*sin(s*5.+o.y*20.+time*.8)*7.*s;float h=14.+o.y*95.+sin(s*4.+o.x*9.+time)*4.;
    vec3 P=vec3(p.x,h,p.y);vec3 V=normalize(cameraPosition-P);vec3 side=normalize(cross(vec3(dir.x,0.,dir.y),V));float ww=(1.2+2.4*o.y)*sin(3.1416*pow(s,.6));P+=side*ww*position.y;vx=s;vs=position.y;vA=sin(pr*3.1416);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
   fragmentShader:`varying float vx;varying float vs;varying float vA;uniform float amt,night;void main(){float a=(1.-vx)*(1.-abs(vs)*2.)*vA*amt;gl_FragColor=vec4(mix(vec3(.95,.95,.92),vec3(.5,.56,.66),night),a*.5);}`}));
  this.gust.frustumCulled=false;this.gust.renderOrder=21;this.scene.add(this.gust)}
 makePost(){this.rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:this.opt.msaa});this.rt.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);
  this.pm=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{c:{value:this.rt.texture},d:{value:this.rt.depthTexture},px:{value:new T.Vector2()},nf:{value:new T.Vector2(4,14000)},ink:{value:this.opt.ink?1:0},...pick(this.U,['noise','night','storm','time']),asp:{value:1},drop:{value:0},ln:{value:1}},
  vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`precision highp float;varying vec2 u;uniform highp sampler2D d;uniform sampler2D c,noise;uniform vec2 px,nf;uniform float ink,night,storm,time,asp,ln;
  float D(vec2 o){return texture2D(d,u+o).r;}float lin(float z){return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}
  void main(){vec4 nz=texture2D(noise,gl_FragCoord.xy/512.);vec2 wb=(texture2D(noise,u*vec2(asp,1.)*1.6).rg-.5)*px*1.6;vec3 col=texture2D(c,u).rgb;float z0=D(vec2(0.));float e=0.;
   if(ink>.5&&z0<.99999){vec2 p=px*ln;float z=lin(z0);float a=D(wb+vec2(p.x,0.)),b=D(wb-vec2(p.x,0.)),f=D(wb+vec2(0.,p.y)),g=D(wb-vec2(0.,p.y)),m=D(wb);float l=(abs(a+b-2.*m)+abs(f+g-2.*m))*z/nf.x;float th=.0011+z*1.1e-6;e=smoothstep(th,th*7.,l)*(1.-smoothstep(420.,1900.,z)*.86);}
   col=max(col,0.);col=col/(1.+max(col-.82,0.)*.75);vec3 s=pow(col,vec3(1./2.2));
   float L=dot(s,vec3(.3,.59,.11));s=mix(vec3(L),s,1.1);vec3 ik=mix(vec3(.17,.2,.27),vec3(.02,.03,.07),night);s=mix(s,mix(s*.36,ik,.45),e*.5*(.65+.6*nz.g));
   s*=1.+(nz.a-.5)*.075;s+=(nz.r-.5)*.022;vec2 q=u-.5;s*=1.-dot(q,q)*(.22+.35*storm);gl_FragColor=vec4(s,1.);}`});
  this.ps=new T.Scene();const m=new T.Mesh(new T.PlaneGeometry(2,2),this.pm);m.frustumCulled=false;this.ps.add(m);this.pc=new T.OrthographicCamera(-1,1,1,-1,0,1)}
 size(w,h){const p=Math.min(devicePixelRatio||1,this.opt.dpr);this.r.setPixelRatio(p);this.r.setSize(w,h,false);const a=Math.round(w*p),b=Math.round(h*p);this.rt.setSize(a,b);this.pm.uniforms.px.value.set(1/a,1/b);this.pm.uniforms.ln.value=p>1.4?1.35:1;this.pm.uniforms.asp.value=w/h;this.cam.aspect=w/h;this.cam.fov=w/h<.8?48:36;this.cam.updateProjectionMatrix()}
 // 날씨와 밤낮에 맞춰 빛을 바꾼다. storm 0~1, night 0~1
 look(storm,night,force){if(!force&&Math.abs(storm-this.lS)<.004&&this.lN===night)return;this.lS=storm;this.lN=night;const U=this.U,l=(a,b,t)=>C(a).lerp(C(b),t);U.storm.value=storm;U.night.value=night;
  const f=l('#efe9d8','#b7c3bf',storm).lerp(l('#2b3a55','#161f2c',storm),night);this.scene.fog.color.copy(f);U.fogC.value=this.scene.fog.color;this.scene.fog.near=lerp(1400,420,storm);this.scene.fog.far=lerp(7200,2700,storm);if(this.water)this.water.uniforms.fogR.value.set(this.scene.fog.near,this.scene.fog.far);
  U.sky0.value.copy(l('#dfe9e6','#9caaa8',storm).lerp(C('#26344c'),night));U.sky1.value.copy(l('#7db0dc','#566a75',storm).lerp(C('#0f1a30'),night));
  this.sun.position.set(-520,760,430);U.sun.value.copy(this.sun.position).normalize();this.sun.color.copy(l('#fff0d2','#cfd9da',storm).lerp(C('#8fa8dc'),night));this.sun.intensity=lerp(lerp(3.3,1.15,storm),lerp(.55,.12,storm),night);U.sunC.value.copy(this.sun.color);
  this.hemi.color.copy(l('#dce9f4','#c3d0d2',storm).lerp(C('#5a6f9c'),night));this.hemi.groundColor.copy(l('#d8c9a4','#7d8478',storm).lerp(C('#20283c'),night));this.hemi.intensity=lerp(lerp(1.75,2.15,storm),.62,night)}
 render(){const r=this.r;r.setRenderTarget(this.rt);r.render(this.scene,this.cam);r.setRenderTarget(null);r.render(this.ps,this.pc)}
 shadows(){this.r.shadowMap.needsUpdate=true}
}
export const pick=(o,k)=>Object.fromEntries(k.map(n=>[n,o[n]]));
export{T};
