// 화면: 하늘 · 땅 · 물 · 빛. 셈은 water.js 와 재해 파일(hz/)이 하고 여기서는 그리기만 한다
import{T,C,pick,loadTex,loadArray,noiseTex,SKY,SKYU,STATE,MEANS,LAYERS,CRAG,fogOut,alive,LIVE,LIVEU}from'./mat.js';
import{Post}from'./post.js';
import{NX,NZ,DX,W,D,cx,cz,height,landH,rockAt,LAND,coast,QUAY,RX,RZ,LANDX,fbm,clamp,lerp,smooth,rng}from'./world.js';
export{T,C,pick};
// 해 그림자는 두 겹: 도시 전체를 덮는 성근 것과, 지금 보는 자리만 촘촘히 덮는 것. 둘째 빛은 밝기 없이 그림자만 준다
{const K=T.ShaderChunk,a=K.lights_fragment_begin,i=a.indexOf('#pragma unroll_loop_start',a.indexOf('DirectionalLightShadow directionalLightShadow;')),j=a.indexOf('#pragma unroll_loop_end',i);K.lights_fragment_begin=a.slice(0,i)+`
 directionalLight=directionalLights[0];getDirectionalLightInfo(directionalLight,directLight);
 #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
 if(receiveShadow){directionalLightShadow=directionalLightShadows[0];float sh=1.,nk=0.;
  #if NUM_DIR_LIGHT_SHADOWS>1
  vec3 nq=vDirectionalShadowCoord[1].xyz;vec2 ne=min(nq.xy,1.-nq.xy);nk=smoothstep(0.,.06,min(ne.x,ne.y))*step(nq.z,1.);
  if(nk>0.)sh=getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,1.,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]);
  #endif
  if(nk<1.)sh=mix(getShadow(directionalShadowMap[0],directionalLightShadow.shadowMapSize,1.,directionalLightShadow.shadowBias,directionalLightShadow.shadowRadius,vDirectionalShadowCoord[0]),sh,nk);directLight.color*=sh;}
 #endif
 #ifdef SUNSHADE
 directLight.color*=SUNSHADE;
 #endif
 RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
`+a.slice(j+24)}
// 하늘 그림마다: 밝기, 안개색, 안개 짙기(1/m), 해의 세기와 색, 노출, 산허리 구름의 짙기와 밝기
const SKIES={
 clear:{g:[.94,.99,1.06,1.03,1,.96],k:.3,e:1.5,h:[.52,.76,1.12],d:1/12500,s:7.4,c:[1,.89,.72],x:.94,m:0},fair:{g:[.92,.99,1.08,1.02,1,.975],k:.55,e:1.25,h:[.56,.7,.86],d:1/7800,s:4.6,c:[1,.92,.8],x:1,m:0},hot:{g:[1,.97,.97,1.05,1,.92],e:1.45,h:[1,.95,.82],d:1/4200,s:7.8,c:[1,.86,.64],x:.84,m:0},
 over:{g:[.93,.99,1.06,1.01,1,.98],e:.95,h:[.42,.46,.5],d:1/3000,s:.7,c:[.9,.95,1],x:1.15,m:.45},storm:{g:[.9,1,1.06,1,1.01,.99],e:.95,h:[.34,.375,.405],d:1/2600,s:.3,c:[.85,.93,1],x:1.7,m:.7},fog:{e:1.1,h:[.6,.62,.64],d:1/420,s:.45,c:[1,.98,.94],x:1.02,m:0},
 snow:{e:.84,h:[.5,.56,.64],d:1/1500,s:1.7,c:[1,.95,.87],x:1.06,m:.16,g:[.9,.98,1.1,1.02,1,.98]},cell:{g:[.88,1.01,1.03,1,1.01,.96],e:1,h:[.3,.35,.355],d:1/2300,s:.7,c:[.9,.96,.9],x:1.2,m:.55,w:.6},smoke:{g:[.97,.95,1.06,1.05,1,.92],e:.75,h:[.5,.3,.15],d:1/1050,s:1.1,c:[1,.55,.28],x:1.05,m:.28},dust:{e:.95,h:[.72,.52,.25],d:1/560,s:.9,c:[1,.8,.5],x:.95,m:0},night:{e:.05,h:[.022,.034,.062],d:1/5200,s:.42,c:[.62,.76,1],x:2.6,m:0}};
// 자연 땅의 갈래: 모래 · 숲
function nature(x,z,h){const a=fbm(x/46+3,z/46,3),b=fbm(x/13,z/13,2),d=coast(x)-z;let sand=0;if(h<0)sand=1;else if(d<48&&d>-10&&x>-404&&x<QUAY.x0-4&&h<4)sand=1-smooth(26,42,d+(b-.5)*12);return[sand,h<1?0:smooth(1,7,Math.max(landH(x,z),(-z-290)*.09)+(a-.5)*5)*smooth(1.5,6,h),0]}
// 산의 기울기 · 바위 · 하늘이 트인 정도를 담은 그림 두 장(가까운 산 · 둘레 산)
const LW=601,LH=521;function landTex(){const d=new Uint8Array(LW*LH*8),q=new Float32Array(LW*LH);for(let l=0;l<2;l++){const g=LAND[l],X=(g.w-1)*g.c,Z=(g.h-1)*g.c,a=X/(LW-1),b=Z/(LH-1);for(let j=0,k=0;j<LH;j++)for(let i=0;i<LW;i++,k++)q[k]=height(g.x0+i*a,g.z0+j*b);
  const at=(A,i,j)=>A[Math.min(g.h-1,Math.round(j*b/g.c))*g.w+Math.min(g.w-1,Math.round(i*a/g.c))];
  for(let j=0,k=0;j<LH;j++)for(let i=0;i<LW;i++,k++){const u=(q[i?k-1:k]-q[i<LW-1?k+1:k])/(2*a),v=(q[j?k-LW:k]-q[j<LH-1?k+LW:k])/(2*b),m=1/Math.hypot(u,1,v),o=(l*LW*LH+k)*4;d[o]=127.5+127.5*u*m;d[o+1]=127.5+127.5*v*m;d[o+2]=255*at(g.rock,i,j);d[o+3]=255*at(g.ao,i,j)}}
 const t=new T.DataArrayTexture(d,LW,LH,2);t.format=T.RGBAFormat;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}

// 부서지는 판까지 한꺼번에 읽는다. 점마다 16바이트, 부서지는 판은 24바이트
export async function loadModels(base,say=()=>{}){
 const[man,buf]=await Promise.all([fetch(base+'models.json').then(r=>r.json()),fetch(base+'models.bin').then(r=>new Response(r.body.pipeThrough(new TransformStream({transform(c,o){say(c.length/1024);o.enqueue(c)}})).pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())]),out={};
 for(const[k,m]of Object.entries(man)){const g=new T.BufferGeometry(),S=m.x?24:16,v=new Int16Array(buf,m.v,m.nv*S/2),n8=new Int8Array(buf,m.v,m.nv*S),u8=new Uint8Array(buf,m.v,m.nv*S),N=m.nv,p=new Float32Array(N*3),n=new Int8Array(N*4),c=new Uint8Array(N*4),t=new Uint8Array(N),q=m.x?new Float32Array(N*4):null;
  for(let i=0;i<N;i++){const o=i*S;for(let a=0;a<3;a++)p[i*3+a]=v[o/2+a]*m.s;for(let a=0;a<3;a++)n[i*4+a]=n8[o+8+a];t[i]=u8[o+11];for(let a=0;a<4;a++)c[i*4+a]=u8[o+12+a];if(q)for(let a=0;a<4;a++)q[i*4+a]=v[o/2+8+a]*m.s}
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,4,true));g.setAttribute('aCol',new T.BufferAttribute(c,4,true));g.setAttribute('aMat',new T.BufferAttribute(t,1));if(q)g.setAttribute('aPiv',new T.BufferAttribute(q,4));g.setIndex(new T.BufferAttribute(m.w===4?new Uint32Array(buf,m.i,m.ni):new Uint16Array(buf,m.i,m.ni),1));g.userData=m;out[k]=g}
 return out}

// 잔물결의 기울기와 거품 무늬. 이음매 없이 되풀이된다
function waveTex(){const n=256,R=rng(8),d=new Uint8Array(n*n*4),W=[];for(let i=0;i<46;i++){const kx=Math.round((R()-.35)*22),ky=Math.round((R()-.5)*20),k=Math.hypot(kx,ky);if(k<2)continue;W.push([kx,ky,R()*6.28,1/k**1.25])}const pt=[];for(let i=0;i<150;i++)pt.push([R()*n,R()*n]);const S=new Float32Array(n);for(let i=0;i<n;i++)S[i]=Math.sin(i/n*6.28318);
 const gx=new Float32Array(n*n),gy=new Float32Array(n*n);let mx=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=0,b=0;for(const[u,v,p,m]of W){const c=S[((u*x+v*y+(p*41|0)*7)%n+n)%n]*m;a+=c*u;b+=c*v}const k=y*n+x;gx[k]=a;gy[k]=b;mx=Math.max(mx,Math.abs(a),Math.abs(b))}
 const cell=Array.from({length:256},()=>[]);for(const p of pt)cell[(p[1]>>4)*16+(p[0]>>4)].push(p);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x;let a=1e9,b=1e9;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++)for(const p of cell[(((y>>4)+j+16)%16)*16+((x>>4)+i+16)%16]){let u=Math.abs(p[0]-x),v=Math.abs(p[1]-y);u=Math.min(u,n-u);v=Math.min(v,n-v);const e=u*u+v*v;if(e<a){b=a;a=e}else if(e<b)b=e}const w=clamp(1-(Math.sqrt(b)-Math.sqrt(a))/7);d[k*4]=127.5+gx[k]/mx*127;d[k*4+1]=127.5+gy[k]/mx*127;d[k*4+2]=255*w*w;d[k*4+3]=255*clamp(1-Math.sqrt(a)/14)}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}

// ── 도시 바닥: 무엇으로 덮였나(가림 그림)와 빛깔(물들임 그림)을 나눠 그린다. 빛깔은 가운데 회색이 그대로, 아주 밝으면 페인트
export function paintGround(S,lots){const cw=Math.round(W*S),ch=Math.round(D*S),mk=k=>{const c=document.createElement('canvas');c.width=Math.round(cw*k);c.height=Math.round(ch*k);const g=c.getContext('2d');g.setTransform(S*k,0,0,S*k,c.width/2,c.height/2);return[c,g]};
 const[tc,t]=mk(1),[mc,m]=mk(.5),R=rng(3),K={a:'#f00',p:'#0f0',s:'#00f',g:'#000'};t.fillStyle='#808080';t.fillRect(-W/2,-D/2,W,D);m.fillStyle='#000';m.fillRect(-W/2,-D/2,W,D);
 const both=(k,c,f)=>{m.fillStyle=m.strokeStyle=K[k];t.fillStyle=t.strokeStyle=c;f(m);f(t)},rc=(x0,z0,x1,z1,k,c='#808080')=>both(k,c,g=>g.fillRect(x0,z0,x1-x0,z1-z0)),ln=(x0,z0,x1,z1,w,c,dash)=>{t.strokeStyle=c;t.lineWidth=w;t.setLineDash(dash||[]);t.beginPath();t.moveTo(x0,z0);t.lineTo(x1,z1);t.stroke();t.setLineDash([])};
 const[L0,L1]=LANDX,rivL=-96,rivR=12,zN=RZ[RZ.length-1],WH='#fbfbf6',YE='#ffbe2e';
 for(let a=0;a<RX.length-1;a++)for(let b=0;b<RZ.length-1;b++){if(RX[a]===-102)continue;const x0=RX[a]+6,x1=RX[a+1]-6,z1=RZ[b]-6,z0=RZ[b+1]+6,l=lots[a+','+b];rc(x0,z0,x1,z1,'p','#8a8a88');const X0=x0+2,Z0=z0+2,X1=x1-2,Z1=z1-2;
  if(l==='houses'){rc(X0,Z0,X1,Z1,'p','#7d7a74');for(let i=0;i<16;i++){const x=lerp(X0,X1-8,R()),z=lerp(Z0,Z1-6,R());rc(x,z,x+4+R()*8,z+3+R()*4,R()<.55?'g':'s',R()<.5?'#7c8478':'#86807a')}}
  else if(l==='apt'){rc(X0,Z0,X1,Z1,'g','#7f8a78');rc(X0+2,z0+20,X1-2,z0+28,'a','#8c8c8c');for(let x=X0+4;x<X1-4;x+=2.6)ln(x,z0+20.4,x,z0+24.6,.14,WH);rc(X0+2,Z1-3,X1-2,Z1,'p','#94867a')}
  else if(l==='school'){rc(X0,Z0,X1,Z1,'p','#7d7d7c');both('s','#a07a62',g=>{g.beginPath();g.roundRect(x0+6,z0+21,x1-x0-12,z1-z0-27,9);g.fill()});both('g','#6f8a66',g=>{g.beginPath();g.roundRect(x0+11,z0+26,x1-x0-22,z1-z0-37,5);g.fill()});t.strokeStyle=WH;t.lineWidth=.16;for(const o of[7.5,9]){t.beginPath();t.roundRect(x0+o,z0+15+o,x1-x0-2*o,z1-z0-15-2*o,8);t.stroke()}}
  else if(l==='park'){rc(X0,Z0,X1,Z1,'g','#7a8a70');both('p','#9a8c78',g=>{g.lineWidth=2.6;g.beginPath();g.moveTo(X0,z0+6);g.bezierCurveTo(x0+30,z0+8,x0+20,z1-10,X1,z1-8);g.stroke()});both('p','#5a7078',g=>{g.beginPath();g.ellipse((x0+x1)/2+10,(z0+z1)/2-6,11,7,.3,0,7);g.fill()})}
  else if(l==='farm'){rc(X0,Z0,X1,Z1,'s','#8a7c6a');for(let i=0;i<3;i++)rc(X0+2,Z0+19+i*8.6,X1-2,Z0+26+i*8.6,'g',['#7aa052','#86a850','#74984e'][i]);for(let i=0;i<3;i++)for(let z=Z0+19.5+i*8.6;z<Z0+26+i*8.6;z+=.9)ln(X0+2.4,z,X1-2.4,z,.3,'#5c7a44')}
  else if(l==='port')rc(X0,Z0,X1,Z1,'p','#74736f');else{rc(X0,Z0,X1,Z1,'p','#828180');rc(X0+2,Z1-13,X1-2,Z1-2,'a','#929292');for(let x=X0+4;x<X1-4;x+=2.7)ln(x,Z1-13,x,Z1-8,.14,WH)}}
 rc(QUAY.x0,RZ[0]+6,QUAY.x1,QUAY.z,'p','#767571');for(let x=QUAY.x0;x<QUAY.x1;x+=12)ln(x,RZ[0]+6,x,QUAY.z,.16,'#4c4b48');for(let z=RZ[0]+18;z<QUAY.z;z+=12)ln(QUAY.x0,z,QUAY.x1,z,.16,'#4c4b48');ln(QUAY.x0,QUAY.z-2.2,QUAY.x1,QUAY.z-2.2,.5,YE);for(const z of[QUAY.z-6,QUAY.z-24])ln(QUAY.x0+6,z,QUAY.x1-4,z,.5,'#3a3936');
 const sides=[[L0,rivL],[rivR,L1]];for(const z of RZ)for(const[a,b]of sides)rc(a,z-7.6,b,z+7.6,'p','#8c8b88');for(const x of RX)rc(x-7.6,zN-7.6,x+7.6,RZ[0]+7.6,'p','#8c8b88');for(const z of RZ)for(const[a,b]of sides)rc(a,z-5.4,b,z+5.4,'a');for(const x of RX)rc(x-5.4,zN-5.4,x+5.4,RZ[0]+5.4,'a');
 // 때운 자국과 기름때
 for(let i=0;i<520;i++){const h=R()<.5,x=h?lerp(L0,L1,R()):RX[R()*RX.length|0]+(R()-.5)*8,z=h?RZ[R()*RZ.length|0]+(R()-.5)*8:lerp(zN,RZ[0],R());if(x>rivL&&x<rivR)continue;t.globalAlpha=.1+R()*.3;t.fillStyle=R()<.7?'#4a4a4a':'#9c9c9a';if(R()<.4)t.fillRect(x,z,h?3+R()*9:1.2,h?1.2:3+R()*9);else{t.beginPath();t.ellipse(x,z,h?2+R()*7:.5,h?.5:2+R()*7,0,0,7);t.fill()}}t.globalAlpha=1;
 for(const z of RZ)for(const[a,b]of sides){ln(a,z-.16,b,z-.16,.13,YE);ln(a,z+.16,b,z+.16,.13,YE);for(const o of[-5,5])ln(a,z+o,b,z+o,.13,WH);for(const o of[-2.6,2.6])ln(a,z+o,b,z+o,.13,WH,[3,4])}for(const x of RX){ln(x,zN,x,RZ[0],.16,YE);for(const o of[-5,5])ln(x+o,zN,x+o,RZ[0],.13,WH)}
 for(const x of RX)for(const z of RZ){t.fillStyle='#808080';t.fillRect(x-5.4,z-5.4,10.8,10.8);t.fillStyle='#f2f2ec';/* 길이 이어지는 쪽에만 횡단보도를 긋는다 */const way=q=>sides.some(([a,b])=>a<=q-1.5&&q+1.5<=b),n=z>zN,s=z<RZ[0],w=way(x-7.5),e=way(x+7.5);for(let k=-4.7;k<4.8;k+=1.1){n&&t.fillRect(x+k,z-9,.55,3);s&&t.fillRect(x+k,z+6,.55,3);w&&t.fillRect(x-9,z+k,3,.55);e&&t.fillRect(x+6,z+k,3,.55)}}
 // 화소에 흠집을 내어 페인트가 닳아 보이게
 const tx=(c,s)=>{const X=new T.CanvasTexture(c);X.colorSpace=s?T.SRGBColorSpace:T.NoColorSpace;X.anisotropy=8;X.flipY=false;X.minFilter=T.LinearMipmapLinearFilter;return X};return[tx(tc,1),tx(mc,0)]}

// 도시와 앞산은 6m 칸, 뒤로 갈수록 성글게
const steps=(a,end,s,k,cap,big)=>{const o=[];for(let v=a+s;v<end;v+=s){o.push(v);s=Math.min(s*k,v>3000?big:cap)}o.push(end);return o};
let XS,ZT;function grid(lo){const f=lo?1.7:1,e=steps(597,9000,9*f,lo?1.06:1.022,34*f,900),n=steps(507,9000,8*f,lo?1.06:1.02,30*f,900);XS=[...e.map(v=>-v).reverse(),...Array.from({length:NX},(_,i)=>cx(i)),...e];ZT=[...n.map(v=>-v).reverse(),...Array.from({length:NZ},(_,j)=>cz(j)),...steps(507,12000,16*f,1.25,900,1600)]}
function gridGeo(xs,zs,yf){const n=xs.length,m=zs.length,p=new Float32Array(n*m*3),id=[];for(let j=0;j<m;j++)for(let i=0;i<n;i++){const k=(j*n+i)*3;p[k]=xs[i];p[k+1]=yf?yf(xs[i],zs[j]):0;p[k+2]=zs[j]}
 for(let j=0;j<m-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i,b=a+1,c=a+n,d=c+1;(i+j)&1?id.push(a,c,b,b,c,d):id.push(a,c,d,a,d,b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(new Uint32Array(id),1));return g}
const fl=()=>{const t=new T.DataTexture(new Float32Array(NX*NZ*4),NX,NZ,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t};
const v3=a=>new T.Vector3(...a),grey=(v=174)=>{const t=new T.DataTexture(new Uint8Array([v,v,v,255]),1,1);t.needsUpdate=true;return t};

export class View{
 constructor(canvas,opt){this.opt=opt;this.off=Object.fromEntries((opt.off||'').split(',').map(k=>[k,1]));const r=this.r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;
  this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(36,1,2,14000);
  this.ctl=new T.OrbitControls(this.cam,canvas);Object.assign(this.ctl,{enableDamping:true,dampingFactor:.08,maxPolarAngle:1.52,minPolarAngle:.2,minDistance:26,maxDistance:1700,screenSpacePanning:false,zoomSpeed:.8});
  const u=v=>({value:v});this.U={time:u(0),ft:u(0),wind:u(new T.Vector2()),ws:u(0),night:u(0),lamp:u(0),noise:u(noiseTex()),signs:u(grey()),shopIn:u(grey()),glow:u(grey(0)),depthView:u(0),wave:u(.25),sea:u(0),wet:u(0),snow:u(0),dry:u(0),ice:u(0),leaf:u(v3([1,1,1])),amb:u(v3([.6,.65,.7])),
   skyA:u(null),skyB:u(null),skyMix:u(0),skyAz:u(0),skyTA:u(v3([1,1,1])),skyTB:u(v3([1,1,1])),hazeC:u(v3([.6,.7,.9])),drift:u(new T.Vector2()),cloudK:u(0),rainK:u(0),ssrK:u(0),glint:u(0),prev:u(grey(0)),prevM:u(new T.Matrix4()),hazeP:u(new T.Vector2(1/6000,.0016)),sunV:u(v3([-520,760,430]).normalize()),sunC:u(v3([4,4,4])),flash:u(0),mist:u(0)};
  this.sun=new T.DirectionalLight(0xffffff,3);this.sun.position.set(-520,760,430);this.sun.castShadow=true;const s=this.sun.shadow;s.mapSize.set(opt.shadow,opt.shadow);Object.assign(s.camera,{left:-640,right:640,top:540,bottom:-540,near:100,far:2600});s.bias=-.0005;s.normalBias=.9;s.radius=1.5;s.autoUpdate=false;this.scene.add(this.sun,this.sun.target);
  const n=this.sun2=new T.DirectionalLight(0,0);n.castShadow=true;n.shadow.mapSize.set(opt.near,opt.near);Object.assign(n.shadow.camera,{near:100,far:2600});n.shadow.bias=-.0004;n.shadow.autoUpdate=false;this.scene.add(n,n.target);this.fit=[0,0,0];
  // 하늘 그림의 해(왼쪽에서 0.595)가 빛의 방향과 맞도록 돌린다
  this.U.skyAz.value=.595-(Math.atan2(-520,-430)/6.28318+.5);this.P={haze:1,dim:1,sun:1};this.night=0;this.tex={}}
 async init(base,lots,bed,say){this.base=base;const s=this.opt.tex,hi=this.opt.aniso;const raw=t=>{t.colorSpace=T.NoColorSpace;t.anisotropy=hi},L=(n,f=raw)=>loadTex(base+n,f),z=(kb,p)=>p.then(r=>(say?.(kb),r));
  const[d,n,rk,td,tn,pf,fr]=await Promise.all([z(607,loadArray(base+'tex-d.webp',1,s)),z(850,loadArray(base+'tex-n.webp',0,s)),z(1546,loadArray(base+'rock.webp',0,s*2,8)),z(1266,L('tree-d.webp')),z(349,L('tree-n.webp')),z(91,L('puff.webp')),z(74,L('fire.webp')),z(36,this.getSky('clear'))]);
  this.T={d,n,r:rk};this.trees={d:td,n:tn};this.fxT={puff:pf,fire:fr};this.cur=this.nxt='clear';this.k=1;this.makeSky();this.makeTerrain(lots,bed);this.makeWater();this.comp=new Post(this);this.sky('clear',0)}
 async getSky(n){if(this.tex[n]?.image)return this.tex[n];return this.tex[n]=await loadTex(this.base+`sky-${n}.webp`,t=>{t.colorSpace=T.NoColorSpace;t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=false;t.minFilter=T.LinearFilter})}
 makeSky(){const mk=env=>new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:pick(this.U,SKYU),vertexShader:env?'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}':'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
   fragmentShader:`varying vec3 d;${SKY}void main(){vec3 n=normalize(d);${env?'vec3 c=n.y>0.?min(skyCol(n),vec3(4.)):hazeC*mix(vec3(1.),vec3(.4,.35,.28)+sunC*.03,smoothstep(0.,-.25,n.y));':'vec3 c=min(skyCol(n),vec3(14.));'}gl_FragColor=vec4(c,1.);}`});
  const s=this.dome=new T.Mesh(new T.SphereGeometry(100,48,24),mk(0));s.frustumCulled=false;s.renderOrder=-10;this.scene.add(s);this.envS=new T.Scene();this.envS.add(new T.Mesh(new T.SphereGeometry(50,32,16),mk(1)));this.pm=new T.PMREMGenerator(this.r)}
 // 하늘을 바꾼다. sec 초에 걸쳐 서서히. 밤에는 맑은 하늘이 별 하늘로 바뀐다
 sky(name,sec=4){if(sec&&(this.want??this.nxt)===name)return;this.want=name;const go=()=>{if(this.want!==name)return;if(sec){if(this.k>=1)this.cur=this.nxt;this.nxt=name;this.k=0;this.ks=1/sec}else{this.cur=this.nxt=name;this.k=1}this.light(1)};
  const need=[name,...(this.night?['night']:[])].filter(n=>!this.tex[n]?.image);need.length?Promise.all(need.map(n=>this.getSky(n))).then(go):go()}
 res(n){const q=SKIES[n];if(!this.night)return{t:n,e:q.e,h:q.h,d:q.d,s:q.s,c:q.c,x:q.x,m:q.m,w:q.w,k:q.k,g:q.g};if(['clear','fair','hot'].includes(n))return{...SKIES.night,t:'night'};const l=.05;return{t:n,e:q.e*l,h:q.h.map((v,i)=>v*l*[.8,.95,1.25][i]),d:q.d,s:.12,c:[.62,.76,1],x:2.7,m:q.m,w:q.w,g:q.g}}
 light(force){const a=this.res(this.cur),b=this.res(this.nxt),k=smooth(0,1,this.k),U=this.U,P=this.P,m=(p,q)=>lerp(p,q,k);if(!this.tex[a.t]?.image||!this.tex[b.t]?.image)return;U.skyA.value=this.tex[a.t];U.skyB.value=this.tex[b.t];U.skyMix.value=k;
  U.skyTA.value.setScalar(a.e*P.dim);U.skyTB.value.setScalar(b.e*P.dim);U.hazeC.value.set(m(a.h[0],b.h[0]),m(a.h[1],b.h[1]),m(a.h[2],b.h[2])).multiplyScalar(P.dim);U.hazeP.value.set(m(a.d,b.d)*P.haze,.0016);const si=m(a.s,b.s)*P.sun*P.dim;
  this.sun.color.setRGB(m(a.c[0],b.c[0]),m(a.c[1],b.c[1]),m(a.c[2],b.c[2]));this.sun.intensity=si;U.sunC.value.set(this.sun.color.r,this.sun.color.g,this.sun.color.b).multiplyScalar(si);U.night.value=this.night;U.lamp.value=Math.max(this.night,smooth(1.12,1.5,m(a.x,b.x))*.24);U.mist.value=m(a.m,b.m);this.mistL=m(a.w||.92,b.w||.92);U.cloudK.value=this.off.shade?0:m(a.k||0,b.k||0);this.exp=m(a.x,b.x);if(this.comp){const S=this.comp.uniforms,o=[1,1,1,1,1,1],p=a.g||o,q=b.g||o;S.ex.value=this.exp;S.lo.value.set(m(p[0],q[0]),m(p[1],q[1]),m(p[2],q[2]));S.hi.value.set(m(p[3],q[3]),m(p[4],q[4]),m(p[5],q[5]))}
  const h=U.hazeC.value,e=m(a.e,b.e)*P.dim;U.amb.value.set(lerp(h.x,.52*e,.5),lerp(h.y,.58*e,.5),lerp(h.z,.68*e,.5));const key=k+P.dim*3+(this.night?9:0)+this.nxt.length*20+P.sun;if(force||Math.abs(key-(this.ek??-1))>.45||(this.ek!==key&&this.et>1.5)){this.ek=key;this.et=0;const o=this.env;this.env=this.pm.fromScene(this.envS,0,1,100);this.scene.environment=this.env.texture;o?.dispose()}}
 // 하늘빛 지도는 굽는 값이 비싸서 크게 바뀌었을 때나 1.5초에 한 번만 새로 굽는다
 skyStep(dt){this.et=(this.et||0)+dt;if(this.k<1){this.k=Math.min(1,this.k+dt*this.ks);if(this.k>=1)this.cur=this.nxt;this.light()}else if(this.dirty){this.dirty=0;this.light()}}
 mood(o){for(const k in o)if(Math.abs(this.P[k]-o[k])>.004){this.P[k]=o[k];this.dirty=1}}
 setNight(n){this.night=n?1:0;(n?this.getSky('night'):Promise.resolve()).then(()=>this.light(1))}
 // 먼 땅은 성글게 그려서 식의 높이와 다르다. 나무는 그려진 땅에 맞춰 세운다
 meshY(x,z){const f=(a,v)=>{let l=0,r=a.length-1;while(r-l>1){const m=l+r>>1;a[m]<=v?l=m:r=m}return[l,clamp((v-a[l])/(a[l+1]-a[l]))]},[i,u]=f(XS,x),[j,v]=f(ZT,z),h=(a,b)=>height(XS[a],ZT[b]);return Math.min(lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v),u+v<1?h(i,j)+(h(i+1,j)-h(i,j))*u+(h(i,j+1)-h(i,j))*v:h(i+1,j+1)+(h(i,j+1)-h(i+1,j+1))*(1-u)+(h(i+1,j)-h(i+1,j+1))*(1-v))}
 makeTerrain(lots,bed){grid(this.opt.small||this.opt.low);const g=gridGeo(XS,ZT,(x,z)=>height(x,z)),p=g.attributes.position,n=p.count,c=new Float32Array(n*3);for(let i=0;i<n;i++)c.set(nature(p.getX(i),p.getZ(i),p.getY(i)),i*3);
  g.setAttribute('gk',new T.BufferAttribute(c,3));g.computeVertexNormals();
  // stain: r 흙탕물이 닿은 자리 · g 불탄 자리 · b 쏟아진 흙 · a 건물 둘레의 그늘 / disp: 땅이 깎이거나 쌓인 높이
  this.stain=new T.DataTexture(new Uint8Array(NX*NZ*4),NX,NZ);this.stain.minFilter=this.stain.magFilter=T.LinearFilter;this.stain.needsUpdate=true;this.disp=fl();
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:1}),[tint,mask]=paintGround(this.opt.ground,lots),TX=this.T;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,pick(this.U,[...SKYU,...STATE,'leaf']),{windV:this.U.wind,tint:{value:tint},mask:{value:mask},stain:{value:this.stain},disp:{value:this.disp},tD:{value:TX.d},tN:{value:TX.n},tR:{value:TX.r},tL:{value:landTex()}});
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nprecision highp sampler2D;uniform sampler2D disp;uniform float snow;attribute vec3 gk;varying vec3 vG,vWp,vNw;').replace('#include <begin_vertex>',`vec3 transformed=position;ivec2 ci=ivec2(floor(position.xz/${DX}.+vec2(${NX/2}.,${NZ/2}.)));if(ci.x>=0&&ci.y>=0&&ci.x<${NX}&&ci.y<${NZ})transformed.y+=texelFetch(disp,ci,0).r;transformed.y+=min(snow,.8)*.45;vG=gk;vWp=transformed;vNw=normal;`);
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    precision highp sampler2DArray;varying vec3 vG,vWp,vNw;uniform sampler2D tint,mask,stain,noise;uniform sampler2DArray tD,tN,tR,tL;uniform vec3 leaf;uniform vec2 windV;uniform float wet,snow,dry,time,night,ice;${SKY}${MEANS}float gR,mW,mA,gPd,gWt,gSn;vec2 gRg;vec3 gN,gW;${CRAG}
    // 눈길: 차가 지나간 두 줄. x 는 파인 깊이, y 는 타이어 무늬
    const float QX[11]=float[11](${RX.map(v=>v.toFixed(1)).join(',')}),QZ[5]=float[5](${RZ.map(v=>v.toFixed(1)).join(',')});
    vec2 rut1(float o,float l,float s){float wob=(texture2D(noise,vec2(l/190.,s*.13)).r-.5)*1.1+(texture2D(noise,vec2(l/47.,s*.31+.5)).r-.5)*.35,a=abs(abs(o)-2.6+wob),e=abs(a-.76),r=smoothstep(.27,.13,e);return vec2(r,r*smoothstep(-.3,.3,sin(l*26.+sign(a-.76)*e*22.)));}
    vec2 ruts(vec2 w){vec2 r=vec2(0.);for(int i=0;i<11;i++){float d=w.x-QX[i];if(abs(d)<5.)r=max(r,rut1(d,w.y,float(i)));}for(int i=0;i<5;i++){float d=w.y-QZ[i];if(abs(d)<5.)r=max(r,rut1(d,w.x,float(i)+20.));}return r;}
    const vec3 TG[10]=vec3[10](vec3(.082,.115,.036),vec3(.27,.205,.105),vec3(.062,.068,.028),vec3(.46,.38,.27),vec3(.2,.18,.155),vec3(.078,.077,.078),vec3(.27,.258,.24),vec3(.13,.095,.06),vec3(.8,.84,.9),vec3(.4,.3,.2));
    const float SC[10]=float[10](.23,.2,.17,.12,.06,.16,.31,.14,.1,.12);`)
   .replace('#include <color_fragment>',`{vec2 w=vWp.xz;vec2 uv=w/vec2(${W}.,${D}.)+.5;vec2 e=min(uv,1.-uv);float inn=smoothstep(0.,.012,min(e.x,e.y));vec2 cu=clamp(uv,0.,1.);vec3 mk=texture2D(mask,cu).rgb*inn;vec3 ti=mix(vec3(.2159),texture2D(tint,cu).rgb,inn);vec4 st=texture2D(stain,cu)*inn;
    vec4 n1=texture2D(noise,w/93.),n2=texture2D(noise,w/17.),n3=texture2D(noise,w/410.);vec2 lf=(w-vec2(-900.,-1140.))/vec2(1800.,1560.),lm=(w-vec2(-3000.,-3840.))/vec2(6000.,4320.),lq=min(lf,1.-lf),lr=min(lm,1.-lm);const vec2 LS=vec2(601.,521.);vec4 lt=vec4(.5,.5,0.,1.);mW=0.;mA=1.;mN=normalize(vNw);RX=dFdx(vWp);RY=dFdy(vWp);float core=step(abs(w.x),386.)*step(-204.,w.y),fi=smoothstep(0.,.02,min(lq.x,lq.y)),mi=smoothstep(0.,.03,min(lr.x,lr.y));if(core<.5&&mi>0.){vec4 a=texture(tL,vec3((lf*(LS-1.)+.5)/LS,0.)),b=texture(tL,vec3((lm*(LS-1.)+.5)/LS,1.));lt=mix(b,a,fi);vec2 q=lt.rg*2.-1.;mN=normalize(mix(mN,vec3(q.x,sqrt(max(.02,1.-dot(q,q))),q.y),mi));mW=1.;mA=mix(1.,lt.a,mi);lt.b*=mi;}float slope=1.-mN.y,vd=length(cameraPosition-vWp);
    float P[10];float sand=smoothstep(.3,.7,vG.x+(n2.g-.5)*.5),rk=lt.b+(n2.g-.5)*.42+(n1.g-.5)*.35+smoothstep(.3,.42,slope)*.35,rock=smoothstep(.42,.58,rk)*step(.02,lt.b+smoothstep(.3,.36,slope)),fo=smoothstep(.35,.65,vG.y+(n2.r-.5)*.5),cv=smoothstep(170.,520.,vd+(n2.g-.5)*120.)*(1.-smoothstep(.62,.9,snow)*.3);float art=max(mk.r,max(mk.g,mk.b));float nat=1.-art;
    float dr=smoothstep(.25,.75,dry*1.25+(n1.r-.5)*.5)*step(.01,dry);
    P[3]=nat*sand;float r1=nat*(1.-sand);P[4]=r1*rock;r1*=1.-rock;P[2]=r1*fo;r1*=1.-fo;float dg=max(smoothstep(.62,.8,n1.r+n3.g*.3-.1)*.5,dr);P[9]=r1*smoothstep(.55,1.,dry)*smoothstep(.45,.6,n1.g+n2.r*.2)+mk.b*smoothstep(.5,.9,dry);P[1]=max(0.,r1*dg-P[9]*nat);P[0]=max(0.,r1-P[1]-P[9]*nat);P[5]=mk.r;P[6]=mk.g;P[7]=mk.b*.8*(1.-smoothstep(.5,.9,dry));P[3]+=mk.b*.2;
    float ring=smoothstep(.2,.4,rk)*(1.-rock)*step(.05,lt.b);float md=smoothstep(.02,.22,st.r+(n2.g-.5)*.14*step(.01,st.r)),so=smoothstep(.12,.4,st.b+(n2.g-.5)*.18*step(.01,st.b));float cov=max(md*.85,so);for(int i=0;i<10;i++)P[i]*=1.-cov;P[7]+=cov;
    float sn=smoothstep(.02,.28,snow*(1.-smoothstep(.17,.42,slope+(n2.r-.5)*.16))+(mix(n2.g,n1.r*.5+n1.g*.5,smoothstep(130.,480.,length(cameraPosition-vWp)))-.5+(n2.a-.5)*.7)*.34*step(.01,snow)-mk.r*.02)*(1.-so)*(1.-.5*P[2]*cv);vec2 rt=vec2(0.);float snH=0.;if(snow>.01){if(mk.r>.04&&vd<420.)rt=ruts(w)*smoothstep(.1,.6,mk.r)*(.55+.6*n1.g)*smoothstep(420.,260.,vd);float sl2=rt.x*smoothstep(.95,.5,snow)*.8;sn*=1.-sl2;
     // 쌓인 눈의 높낮이(m): 바람이 쓸고 간 결, 길가로 밀린 둑, 파인 자국
     vec2 wr=vec2(w.x*.8+w.y*.6,w.y*.8-w.x*.6);float nr=smoothstep(130.,40.,vd);snH=(n1.r-.5)*1.1+(n2.g-.5)*.3+(texture2D(noise,wr/vec2(21.,6.5)).r-.5)*.34+(texture2D(noise,wr/vec2(4.6,1.5)).g-.5)*.075*nr+(n2.a-.5)*.012*nr;float ed=mk.r*(1.-mk.r)*4.;snH+=ed*(.2+.45*n2.r)*art-mk.r*.16-rt.x*.17+rt.y*.03*nr;}
    for(int i=0;i<10;i++)P[i]*=1.-sn;P[8]=sn;gSn=sn;
    int a=0,b=0,c=0;float va=-1.,vb=-1.,vc=-1.;for(int i=0;i<10;i++){float v=P[i];if(v>va){vc=vb;c=b;vb=va;b=a;va=v;a=i;}else if(v>vb){vc=vb;c=b;vb=v;b=i;}else if(v>vc){vc=v;c=i;}}
    vec2 gx=dFdx(w),gy=dFdy(w);vec2 sw=vec2((w.x+w.y)*.7,vWp.y);vec2 sx=dFdx(sw),sy=dFdy(sw);float far=smoothstep(90.,600.,length(cameraPosition-vWp));vec3 col=vec3(0.),nn=vec3(0.);float ro=0.,sum=0.;
    gW=vec3(0.);
    #define LAY(I,V) if(V>.015){float sc=SC[I];vec2 p=w,X=gx,Y=gy;vec3 q=vec3(p*sc,float(I));vec3 t=textureGrad(tD,q,X*sc,Y*sc).rgb/MEAN[I];if(I!=5&&I!=6)t=mix(t,textureGrad(tD,vec3(p.yx*sc*.23+.37,float(I)),X*sc*.23,Y*sc*.23).rgb/MEAN[I],.35+.3*far);t=mix(t,vec3(1.),I==8?.5+.4*far:far*.45);vec3 k=t*TG[I];vec3 h=textureGrad(tN,q,X*sc,Y*sc).rgb;vec3 hn=vec3(h.rg-.5,0.);if(I==4){rockLook(slope,vd,n1,n2,k,hn);gW+=hn*V;hn=vec3(0.);h.b=.92;}else if(I==2&&cv>.01){vec3 ct=pow(textureGrad(tR,vec3(w/62.,6.),gx/62.,gy/62.).rgb,vec3(2.2)),cn=textureGrad(tR,vec3(w/62.,7.),gx/62.,gy/62.).rgb,cb=pow(textureGrad(tR,vec3(w.yx/211.+.3,6.),gx.yx/211.,gy.yx/211.).rgb,vec3(2.2));vec3 cc=mix(ct/RM[3],vec3(1.),.15+.35*smoothstep(700.,2600.,vd))*mix(vec3(1.),cb/RM[3],.35)*vec3(.07,.089,.025)*leaf*mix(vec3(.66,.8,.94),vec3(1.12,1.07,.86),smoothstep(.2,.8,n1.r*.3+n3.g*.7-smoothstep(120.,330.,vWp.y)*.2));cc=mix(cc,vec3(.17,.12,.05)*(.6+.8*n2.r),dry*.5);k=mix(k,cc,cv);hn=mix(hn,vec3((cn.rg-.5)*1.5,0.),cv);h.b=mix(h.b,.95,cv);}col+=k*V;nn+=hn*V*(I==8?.5:1.);ro+=V*h.b;sum+=V;}
    LAY(a,va)LAY(b,vb)LAY(c,vc)col/=max(sum,.01);gW/=max(sum,.01);if(ring>.03){vec3 rc=vec3(0.),rn=vec3(0.);vec3 bl=pow(abs(mN),vec3(5.));bl/=bl.x+bl.y+bl.z;crag(2,.045,bl,1.,rc,rn);float q=ring*(1.-sn)*(1.-cov)*.85*(1.-.6*fo*cv);col=mix(col,rc*vec3(.135,.128,.075),q);nn*=1.-q;gW+=rn*1.6*q;}nn/=max(sum,.01);ro/=max(sum,.01);
    if(sn>.01){
     // 눈의 겉: 낮은 곳과 자국에는 하늘빛 그늘이 고이고, 다져진 자국은 매끈하다
     float det=gx.x*gy.y-gx.y*gy.x,hx=dFdx(snH),hy=dFdy(snH);vec2 gr=abs(det)>1e-9?vec2(hx*gy.y-hy*gx.y,hy*gx.x-hx*gy.x)/det:vec2(0.);float gl=length(gr);gr*=min(1.,.9/max(gl,1e-4))*smoothstep(620.,120.,vd)*min(1.,snow*2.2);gW.xz-=gr*sn*.9;
     float hol=smoothstep(.45,-.4,snH+rt.x*-.2);col=mix(col,col*mix(vec3(1.05,1.04,1.02),vec3(.7,.8,.94),hol),sn);col=mix(col,vec3(.5,.56,.64)*(.75+.5*n2.g),rt.x*sn*.55*(1.-.5*rt.y));ro=mix(ro,.5,rt.x*sn*.7);
     // 낮게 깔려 길을 가로지르는 눈발
     vec2 wd=normalize(windV+1e-4),dq=vec2(dot(w,wd)/46.-time*.22,dot(w,vec2(-wd.y,wd.x))/7.);float sw=smoothstep(.6,.82,texture2D(noise,dq).r*.75+texture2D(noise,dq*2.3+.4).g*.35)*smoothstep(3.,10.,length(windV))*sn;col=mix(col,vec3(.9,.93,.97),sw*.5);}
    float lum=max(ti.r,max(ti.g,ti.b));float pa=smoothstep(.62,.8,lum)*art*step(.32,n2.a+n2.g*.4)*(1.-sn)*(1.-cov);vec3 tn=ti/.2159;col*=mix(vec3(1.),tn,(1.-sn)*(1.-cov)*step(lum,.62));col=mix(col,ti*.68,pa*.88);
    col*=.82+.36*n1.r;col*=mix(vec3(1.),vec3(1.85,1.35,.98),so*(1.-sn)*.85);col*=mix(1.,.8+.4*n3.g,nat);col*=mix(1.,.78+.3*smoothstep(.3,.62,texture2D(noise,w/3100.+.21).r),mW*smoothstep(500.,1100.,vd));
    float bu=smoothstep(.1,.5,st.g+(n2.g-.5)*.3*step(.01,st.g));col=mix(col,vec3(.02,.018,.016)*(.7+n2.r),bu*.94);
    float pud=wet*art*smoothstep(.5,.72,n1.g*.6+n2.r*.45)*(1.-sn);col*=1.-wet*.42*(1.-sn);ro=mix(ro,.5,wet*.6);ro=mix(ro,.04,pud);nn*=1.-pud*.95;gWt=max(wet*art*(1.-sn),md*.5*(1.-sn));ro=mix(ro,.42,md*.5*(1.-wet));gPd=max(pud,md*smoothstep(.5,.66,n1.g*.5+n2.r*.5)*.8*(1.-sn));gRg=gPd>.02?rings(w,vd):vec2(0.);gW.xz+=gRg*.35*gPd;float under=smoothstep(.05,-.5,vWp.y);col*=1.-under*.35;
    col*=1.-.5*st.a;gR=clamp(ro,.04,1.);gN=nn;diffuseColor.rgb=col;}`)
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*glowAt(vWp.xz);if(gSn>.02)totalEmissiveRadiance+=gSn*snowGlow(vWp,normalize(mat3(transpose(viewMatrix))*normal),length(cameraPosition-vWp));').replace('#include <aomap_fragment>',`reflectedLight.indirectDiffuse*=mA;reflectedLight.directDiffuse*=.72+.28*mA;reflectedLight.indirectSpecular*=1.-.85*smoothstep(.25,.7,gR);reflectedLight.directSpecular*=1.-.6*smoothstep(.3,.8,gR);
    {float q=max(gPd,gWt*.7),d=length(cameraPosition-vWp);if(q>.03&&ssrK>.01&&d<620.){vec3 V=(cameraPosition-vWp)/d,N=normalize(vec3(gRg.x*.3+gN.x*.16*(1.-gPd),1.,gRg.y*.3-gN.y*.16*(1.-gPd)));float F=.03+.97*pow(1.-clamp(dot(N,V),0.,1.),5.);if(F*q>.012){vec3 R=reflect(-V,N);R.y=abs(R.y)+.002;vec4 h=mirror(vWp+vec3(0.,.06,0.),R,mix(3.4,.6,gPd));reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,h.rgb*F*mix(.55,.95,gPd),h.a*q*(1.-smoothstep(380.,620.,d)));}}}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <normal_fragment_maps>','if(mW>.5)normal=normalize((viewMatrix*vec4(mN,0.)).xyz);normal=normalize(normal+(viewMatrix*vec4(vec3(gN.x*1.5,0.,-gN.y*1.5)+gW,0.)).xyz);')
   .replace('#include <opaque_fragment>','#include <opaque_fragment>\n'+fogOut).replace('#include <fog_fragment>','').replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','');alive(s,this.U)};
  const t=this.terrain=new T.Mesh(g,m);t.receiveShadow=true;t.frustumCulled=false;t.renderOrder=2;this.scene.add(t)}
 makeWater(){const zs=ZT.filter(z=>z>-420),g=gridGeo(XS,zs);this.sA=fl();this.sB=fl();this.far=new T.DataTexture(new Float32Array(512*4),512,1,T.RGBAFormat,T.FloatType);this.far.minFilter=this.far.magFilter=T.NearestFilter;this.far.needsUpdate=true;
  const m=this.water=new T.ShaderMaterial({transparent:true,uniforms:{sA:{value:this.sA},sB:{value:this.sB},far:{value:this.far},wv:{value:waveTex()},...pick(this.U,[...SKYU,'amb','time','wind','ws','night','noise','depthView','wave','sea','ice','snow',...LIVEU,'glint'])},
  vertexShader:`precision highp float;precision highp sampler2D;uniform sampler2D sA,sB,far;uniform float time,ws,wave,sea,ice;uniform vec2 wind;varying vec3 vP;varying vec4 vS,vV;varying vec3 vN;varying float vCr;
  const vec2 G=vec2(${NX}.,${NZ}.);float farH(float z){float u=clamp((z-${(D/2).toFixed(1)})/6.,0.,510.);int i=int(u);return mix(texelFetch(far,ivec2(i,0),0).r,texelFetch(far,ivec2(i+1,0),0).r,fract(u));}
  void main(){vec3 p=position;vec2 q=(p.xz/${DX}.)+G*.5-.5;ivec2 c=ivec2(floor(q+.5));bool in_=c.x>=0&&c.y>=0&&c.x<${NX}&&c.y<${NZ};ivec2 k=clamp(c,ivec2(0),ivec2(${NX-1},${NZ-1}));vec4 s=texelFetch(sA,k,0),v=texelFetch(sB,k,0);vec2 gr;
   if(in_){float l=texelFetch(sA,max(k-ivec2(1,0),ivec2(0)),0).r,r=texelFetch(sA,min(k+ivec2(1,0),ivec2(${NX-1},${NZ-1})),0).r,u=texelFetch(sA,max(k-ivec2(0,1),ivec2(0)),0).r,d=texelFetch(sA,min(k+ivec2(0,1),ivec2(${NX-1},${NZ-1})),0).r;gr=vec2(r-l,d-u)/12.;}
   else{float e=farH(p.z),e2=farH(p.z+6.),f=max(0.,(e-farH(p.z+12.))/12.);s=vec4(sea+e,24.,clamp(f*8.-.4,0.,.75),0.);v=vec4(0.);gr=vec2(0.,(e2-e)/6.);}
   p.y=s.r;float open=max(smoothstep(1.5,11.,s.g)*(1.-v.z),v.z*smoothstep(.6,2.5,s.g)*.55*smoothstep(.3,2.5,length(v.xy)))*(1.-ice);vec2 w=ws>.5?normalize(wind):vec2(0.,-1.);
   float H=0.;vec2 dH=vec2(0.);float cr=0.;for(int i=0;i<4;i++){float f=float(i);float a=(f-1.4)*.42;vec2 d=vec2(w.x*cos(a)-w.y*sin(a),w.x*sin(a)+w.y*cos(a));float L=mix(26.,92.,clamp(wave/3.,0.,1.))/(1.+f*.62);float kk=6.2832/L;float ph=dot(d,p.xz)*kk-time*sqrt(9.8*kk)*1.15+f*1.9;float A=wave*(.46-.09*f)*(.75+.5*sin(dot(d.yx,p.xz)*.013+f*2.+time*.1));float sn=sin(ph),h=exp(1.1*(sn-1.));H+=A*(h*2.-.8);dH+=d*kk*A*2.2*h*cos(ph);cr+=h*A;}
   float fade=1.-smoothstep(700.,2600.,length(p.xz-cameraPosition.xz));H*=open*fade;dH*=open*fade;p.y+=H;vCr=cr*open*fade;vN=vec3(-gr.x-dH.x,1.,-gr.y-dH.y);vS=s;vV=v;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`precision highp float;uniform sampler2D noise,wv;uniform float time,ws,night,depthView,wave,ice,snow;uniform vec2 wind;uniform vec3 amb;varying vec3 vP;varying vec4 vS,vV;varying vec3 vN;varying float vCr;uniform float glint;${SKY}${LIVE}
  void main(){float dep=vS.g;if(vS.r<-60.||dep<.015)discard;float dist=length(vP-cameraPosition);vec2 x=vP.xz,fl=vV.xy;float t=time*.35,a=fract(t),b=fract(t+.5),mx=abs(a*2.-1.);vec2 dr=fl*.9+wind*.03+vec2(.12,.2);
   vec4 s1=mix(texture2D(wv,x/31.-dr*a*.09),texture2D(wv,x/31.+.37-dr*b*.09),mx),s2=texture2D(wv,x.yx/11.+vec2(time*.035,time*.02)),s3=texture2D(wv,x/113.+wind*time*.0006);vec4 n=texture2D(noise,x/37.),big=texture2D(noise,x/260.);
   float stm=smoothstep(9.,30.,ws);float rough=.05+.012*min(ws,40.)+.10*vS.a*min(length(fl),3.)+.1*min(vS.a,1.);float nf=1.-smoothstep(500.,2600.,dist)*.8;vec2 sl=((s1.rg-.5)*1.1+(s2.rg-.5)*.55*(1.-smoothstep(60.,420.,dist))+(s3.rg-.5)*.6)*rough*4.6*nf;vec2 rg=rings(x,dist)*.16;if(dist<160.){vec2 s4=texture2D(wv,x/4.7+wind*time*.006).rg-.5;sl+=s4*(.35+.05*min(ws,30.))*.55*smoothstep(160.,30.,dist);}vec3 N=normalize(vN+vec3(sl.x+rg.x,0.,sl.y+rg.y));vec3 V=normalize(cameraPosition-vP);{float d=dot(N,V);N=normalize(N+V*.5*(sqrt(d*d+.035+.05*stm)-d));}
   float F=.02+.98*pow(clamp(1.-dot(N,V),0.,1.),5.);F*=1./(1.+rough*1.6);
   float ab=1.-exp(-dep*.3);vec3 body=mix(vec3(.05,.185,.17),vec3(.006,.048,.078),ab);body=mix(body,vec3(dot(body,vec3(.3,.5,.2)))*vec3(.78,1.03,1.06),stm*.72);float md=clamp(vS.a*1.25*(.72+.56*big.g)+(n.g-.5)*.35*smoothstep(.02,.4,vS.a),0.,.95)*mix(1.,.55,smoothstep(4.,12.,dep));body=mix(body,mix(vec3(.078,.056,.034),vec3(.135,.1,.063),clamp(n.g*.6+big.r*.5,0.,1.)),md);float cs=cloudSh(vP);vec3 L=amb*1.15+sunC*cs*.3*max(sunV.y,.1);body*=L*mix(1.,clamp(dot(N,sunV)/max(sunV.y,.2),.35,1.7),md);
   body+=body*pow(max(dot(-V,sunV)*.5+.5,0.),2.)*max(vCr,0.)*.25;
   vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sk=skyCol(normalize(R));if(F>.03&&ssrK>.01&&dist<1500.){vec3 R2=reflect(-V,normalize(mix(vec3(0.,1.,0.),N,.55)));R2.y=abs(R2.y)+.002;vec4 h=mirror(vP+vec3(0.,.1,0.),R2,clamp(rough*9.,.5,3.2));sk=mix(sk,h.rgb,h.a*(1.-smoothstep(900.,1500.,dist)));}vec3 c=mix(body,sk,F*(1.-md*.12));
   vec3 Hv=normalize(V+sunV);float sp=pow(max(dot(N,Hv),0.),mix(900.,180.,clamp(rough*3.,0.,1.)));c+=sunC*cs*sp*mix(2.6,.6,clamp(rough*3.,0.,1.))*(1.-md*.3);
   // 물비늘: 잔물결 하나하나가 거울처럼 해를 비추는 순간. 칸의 크기를 거리에 맞춰, 멀리서도 점 하나가 점 하나로 보이게 한다
   if(glint>.01){float lv=exp2(floor(log2(max(dist*.0027,.2))+.5));vec2 gp=x/lv+dr*.2,gc=floor(gp);vec3 gh=fract(sin(vec3(dot(gc,vec2(127.1,311.7)),dot(gc,vec2(269.5,183.3)),dot(gc,vec2(419.2,371.9))))*43758.5453);float tw=max(0.,sin(time*(1.6+3.*gh.z)+gh.x*40.)),gs=pow(max(dot(normalize(vN+vec3(sl.x,0.,sl.y)*.6),Hv),0.),70.);c+=sunC*cs*glint*gs*step(.86,gh.y)*tw*tw*tw*smoothstep(.42,.1,length(fract(gp)-.3-.4*gh.xz))*7.*(1.-min(md,1.))*smoothstep(950.,300.,dist);}
   // 거품은 그물처럼 갈라지며 흐른다
   vec2 fd=length(fl)>.3?normalize(fl):vec2(0.,1.);vec2 fx=vec2(dot(x,fd)*.55,dot(x,vec2(-fd.y,fd.x)));vec4 la=mix(texture2D(wv,fx/22.-vec2(length(fl)*a*.05,0.)),texture2D(wv,fx/22.+.31-vec2(length(fl)*b*.05,0.)),mx),lb=texture2D(wv,x/8.3+wind*time*.002);float lace=la.b*.7+lb.b*.3;
   float fo=vS.b*(1.-.55*smoothstep(4.,12.,vP.y)),edge=(1.-smoothstep(0.,.5,dep))*.6*(1.-vV.z*.6),cap=smoothstep(.5,1.1,vCr/(wave+.4))*smoothstep(.5,2.,wave);vec2 wd=normalize(wind+.001);float st=texture2D(wv,vec2(dot(x,wd)*.25,dot(x,vec2(-wd.y,wd.x)))/26.-vec2(time*.02,0.)).b*smoothstep(16.,38.,ws)*.5*smoothstep(3.,12.,dep);
   // 바람이 세지면 물마루가 부서져 희게 뒤집히고, 그 거품이 바람 쪽으로 길게 끌린다
   float wc=0.;if(stm>.01&&dep>1.2){vec2 wq=vec2(dot(x,wd)-time*(3.+ws*.16),dot(x,vec2(-wd.y,wd.x)));float pa=texture2D(noise,wq/vec2(190.,105.)).r*.62+texture2D(noise,wq/vec2(61.,27.)).r*.38,cr=vCr/(wave*1.15+.3),q=pa*.72+cr*.42,th=mix(1.,.66,stm);float tail=texture2D(noise,wq/vec2(88.,9.)+.3).r*.6+pa*.4;wc=smoothstep(th,th+.1,q)*smoothstep(.16,.5,lace+.34*smoothstep(th+.04,th+.2,q))+smoothstep(.56,.7,tail)*smoothstep(.2,.55,lace)*.38*stm;wc*=mix(1.,.5,smoothstep(500.,1800.,dist))*smoothstep(1.2,4.,dep);}
   float fm=wc+smoothstep(.62,1.05,fo*.85+lace*.45)*step(.02,fo)+smoothstep(.5,1.,fo)*.45*(.4+lace)+smoothstep(.62,.95,edge+lace*.4)*.8+cap*smoothstep(.25,.75,lace+cap*.45)+st*lace;fm=clamp(fm,0.,1.);vec3 fc=mix(vec3(.86,.88,.88),vec3(.34,.28,.205),clamp(md*1.1,0.,.9))*(amb*1.05+sunC*.3*max(dot(N,sunV),0.));c=mix(c,fc,fm*(.93-.38*md));
   float al=mix(.35,.985,1.-exp(-dep*(.75+md*5.)));al=max(al,max(fm*.95,F));
   if(ice>.01){float nr=vV.z>.5?1.:smoothstep(20.,2.,dep)*.75+smoothstep(-20.,-170.,vP.z)*.6;float cr=texture2D(wv,x/46.).b,ic=smoothstep(.4,.6,ice*1.25*nr+(big.g-.5)*.6);vec3 k=mix(vec3(.42,.5,.55),vec3(.78,.83,.88),clamp(n.g*.8+snow*.8,0.,1.));k=mix(k,vec3(.16,.24,.28),smoothstep(.72,.95,cr)*.8);vec3 Ni=normalize(vec3((n.r-.5)*.12,1.,(n.g-.5)*.12));vec3 Ri=reflect(-V,Ni);Ri.y=abs(Ri.y);k=k*(amb*1.05+sunC*.3*sunV.y)+skyCol(Ri)*(.04+.6*pow(1.-max(dot(Ni,V),0.),5.));c=mix(c,k,ic);al=max(al,ic);}
   if(depthView>.5&&vV.z>.5){vec3 k=dep<.5?vec3(.96,.86,.5):dep<1.?vec3(.95,.68,.34):dep<2.?vec3(.88,.42,.26):dep<5.?vec3(.68,.2,.28):vec3(.38,.12,.32);c=pow(k,vec3(2.2))*(.94+.12*n.g)*(amb.g*1.6+sunC.g*.2);al=.9;}
   float hz=hazeF(dist,vP.y);c=mix(c,hazeC,hz);gl_FragColor=vec4(c,max(al,hz));}`});
  const w=this.waterMesh=new T.Mesh(g,m);w.frustumCulled=false;w.renderOrder=5;this.scene.add(w)}
 pushWater(w){const a=this.sA.image.data,b=this.sB.image.data,N=NX*NZ;for(let k=0,q=0;k<N;k++,q+=4){const H=w.h[k];a[q]=w.top[k];a[q+1]=H>(w.land[k]?.06:.03)?H:w.top[k]>w.b[k]?.02:0;a[q+2]=w.foam[k];a[q+3]=w.mud[k];b[q]=w.u[k];b[q+1]=w.v[k];b[q+2]=w.land[k]}this.sA.needsUpdate=true;this.sB.needsUpdate=true}
 pushFar(f){const d=this.far.image.data;for(let i=0;i<512;i++)d[i*4]=f(i*6);this.far.needsUpdate=true}
 // 땅에 남는 자국. 채널마다 따로 고친다: 0 흙탕물 1 불 2 쏟아진 흙 3 그늘
 mark(ch,f){const d=this.stain.image.data;for(let k=0;k<NX*NZ;k++)d[k*4+ch]=f(k);this.stain.needsUpdate=true}
 pushStain(w,on=1){this.mark(0,k=>on&&w.land[k]&&w.max[k]>.12?Math.min(255,40+w.max[k]*60):0)}
 lift(f){const d=this.disp.image.data;for(let k=0;k<NX*NZ;k++)d[k*4]=f?f(k):0;this.disp.needsUpdate=true}
 size(w,h){const p=Math.min(devicePixelRatio||1,this.opt.dpr);this.r.setPixelRatio(p);this.r.setSize(w,h,false);this.comp.size(w,h);this.cam.aspect=w/h;this.cam.fov=w/h<.8?48:36;this.cam.updateProjectionMatrix()}
 // 구름이 바람을 따라 흘러간 거리. 바람이 바뀌어도 튀지 않게 조금씩 더한다
 blow(dt){const U=this.U,w=U.wind.value,k=dt*(.0016+.00006*U.ws.value)/(w.length()||1);U.drift.value.x-=w.x*k;U.drift.value.y-=w.y*k}
 render(dt=1/60){this.aim();const U=this.U,f=this.fx?.rain,O=this.off,d=this.cam.position.distanceTo(this.ctl.target),hot=this.sun.intensity;U.rainK.value=f&&!O.ring&&f.kind.value===0?clamp(f.amt.value*1.6):0;U.glint.value=O.glint||this.opt.low?0:smooth(1.5,5,hot);
  // 해가 나고 바람이 불 때 가까이서 보면, 흔들리는 나무를 따라 촘촘한 그림자도 다시 굽는다
  if(this.opt.sway&&!O.sway&&d<190&&hot>1.2&&U.ws.value>1.5&&(this.sw=(this.sw||0)+dt)>.075){this.sw=0;this.sun2.shadow.needsUpdate=true;this.r.shadowMap.needsUpdate=true}
  this.comp.uniforms.ex.value=this.exp*(1-.2*U.snow.value*smooth(1.4,4,hot));this.comp.render(dt)}
 // 도시가 바뀌면 둘 다 다시 굽는다. 움직이는 동안에는 먼 그림자를 세 번에 한 번만 굽는다
 shadows(moving){this.fn=(this.fn||0)+1;if(!moving||this.fn%3===0)this.sun.shadow.needsUpdate=true;this.sun2.shadow.needsUpdate=true;this.r.shadowMap.needsUpdate=true}
 // 촘촘한 그림자를 지금 보는 자리에 맞춘다. 자리와 크기를 칸으로 끊어서, 칸이 바뀔 때만 다시 굽는다
 aim(){const c=this.cam.position,t=this.ctl.target,d=Math.max(30,c.distanceTo(t)),l=Math.ceil(Math.log(clamp(d*.62,48,620)/48)/Math.log(1.5)),h=Math.min(620,48*1.5**l),st=h*.22,k=clamp(h*.95/Math.max(1,Math.hypot(t.x-c.x,t.z-c.z)),0,1),low=c.y<h*.8?k:1,x=Math.round(clamp(lerp(c.x,t.x,low),-560,560)/st)*st,z=Math.round(clamp(lerp(c.z,t.z,low),-480,480)/st)*st;if(this.fit[0]===x&&this.fit[1]===z&&this.fit[2]===h)return;this.fit=[x,z,h];
  const n=this.sun2,q=n.shadow;n.target.position.set(x,0,z);n.position.set(x-520,760,z+430);n.target.updateMatrixWorld();Object.assign(q.camera,{left:-h,right:h,top:h,bottom:-h});q.camera.updateProjectionMatrix();q.normalBias=2.6*h/this.opt.near;q.radius=clamp(260/h,1,3.2);q.needsUpdate=true;this.r.shadowMap.needsUpdate=true}
}
