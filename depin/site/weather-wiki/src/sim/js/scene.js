// 화면: 하늘 · 땅 · 물 · 빛. 셈은 water.js 와 재해 파일(hz/)이 하고 여기서는 그리기만 한다
import{T,C,pick,loadTex,loadArray,noiseTex,SKY,SKYU,STATE,MEANS,LAYERS,fogOut}from'./mat.js';
import{NX,NZ,DX,W,D,cx,cz,height,coast,QUAY,RX,RZ,LANDX,fbm,clamp,lerp,smooth,rng}from'./world.js';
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
 RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
`+a.slice(j+24)}
// 하늘 그림마다: 밝기, 안개색, 안개 짙기(1/m), 해의 세기와 색, 노출
const SKIES={
 clear:{e:1.5,h:[.52,.76,1.12],d:1/12500,s:7.4,c:[1,.89,.72],x:.94},fair:{e:1.25,h:[.56,.7,.86],d:1/7800,s:4.6,c:[1,.92,.8],x:1},hot:{e:1.45,h:[1,.95,.82],d:1/4200,s:7.8,c:[1,.86,.64],x:.84},
 over:{e:.95,h:[.42,.46,.5],d:1/3000,s:.7,c:[.9,.95,1],x:1.15},storm:{e:.95,h:[.34,.375,.405],d:1/2600,s:.3,c:[.85,.93,1],x:1.5},fog:{e:1.1,h:[.6,.62,.64],d:1/420,s:.45,c:[1,.98,.94],x:1.02},
 snow:{e:.95,h:[.55,.58,.62],d:1/1150,s:.55,c:[.94,.97,1],x:1},cell:{e:1,h:[.3,.35,.355],d:1/2300,s:.7,c:[.9,.96,.9],x:1.2},smoke:{e:.75,h:[.5,.3,.15],d:1/1050,s:1.1,c:[1,.55,.28],x:1.05},dust:{e:.95,h:[.72,.52,.25],d:1/560,s:.9,c:[1,.8,.5],x:.95},night:{e:.05,h:[.022,.034,.062],d:1/5200,s:.42,c:[.62,.76,1],x:2.6}};
// 자연 땅의 갈래: 모래 · 숲 · 바위가 될 만한 정도
function nature(x,z,h,slope){const a=fbm(x/46+3,z/46,3),b=fbm(x/13,z/13,2),d=coast(x)-z;let sand=0;if(h<0)sand=1;else if(d<48&&d>-10&&x>-404&&x<QUAY.x0-4&&h<4)sand=1-smooth(26,42,d+(b-.5)*12);return[sand,smooth(7,17,h+(a-.5)*8),smooth(.5,1,slope+(b-.5)*.35)]}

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
 for(const x of RX)for(const z of RZ){t.fillStyle='#808080';t.fillRect(x-5.4,z-5.4,10.8,10.8);t.fillStyle='#f2f2ec';for(let k=-4.7;k<4.8;k+=1.1){t.fillRect(x+k,z-9,.55,3);t.fillRect(x+k,z+6,.55,3);t.fillRect(x-9,z+k,3,.55);t.fillRect(x+6,z+k,3,.55)}}
 // 화소에 흠집을 내어 페인트가 닳아 보이게
 const tx=(c,s)=>{const X=new T.CanvasTexture(c);X.colorSpace=s?T.SRGBColorSpace:T.NoColorSpace;X.anisotropy=8;X.flipY=false;X.minFilter=T.LinearMipmapLinearFilter;return X};return[tx(tc,1),tx(mc,0)]}

const outer=(s,list)=>list.map(v=>s*v);
const XS=[...outer(-1,[9000,5200,3000,2000,1450,1150,980,860,770,700,650,615]),...Array.from({length:NX},(_,i)=>cx(i)),...outer(1,[615,650,700,770,860,980,1150,1450,2000,3000,5200,9000])];
const ZN=[-9000,-5200,-3200,-2200,-1600,-1250,-1050,-900,-780,-690,-620,-570,-530],ZS=[];{let z=523,s=14;while(z<9000){ZS.push(z);s*=z<1500?1.02:1.25;z+=s}ZS.push(12000)}
const ZT=[...ZN,...Array.from({length:NZ},(_,j)=>cz(j)),...ZS];
function gridGeo(xs,zs,yf){const n=xs.length,m=zs.length,p=new Float32Array(n*m*3),id=[];for(let j=0;j<m;j++)for(let i=0;i<n;i++){const k=(j*n+i)*3;p[k]=xs[i];p[k+1]=yf?yf(xs[i],zs[j]):0;p[k+2]=zs[j]}
 for(let j=0;j<m-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i,b=a+1,c=a+n,d=c+1;(i+j)&1?id.push(a,c,b,b,c,d):id.push(a,c,d,a,d,b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(new Uint32Array(id),1));return g}
const fl=()=>{const t=new T.DataTexture(new Float32Array(NX*NZ*4),NX,NZ,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t};
const v3=a=>new T.Vector3(...a),grey=(v=174)=>{const t=new T.DataTexture(new Uint8Array([v,v,v,255]),1,1);t.needsUpdate=true;return t};

export class View{
 constructor(canvas,opt){this.opt=opt;const r=this.r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;
  this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(36,1,2,14000);
  this.ctl=new T.OrbitControls(this.cam,canvas);Object.assign(this.ctl,{enableDamping:true,dampingFactor:.08,maxPolarAngle:1.52,minPolarAngle:.2,minDistance:26,maxDistance:1700,screenSpacePanning:false,zoomSpeed:.8});
  const u=v=>({value:v});this.U={time:u(0),ft:u(0),wind:u(new T.Vector2()),ws:u(0),night:u(0),lamp:u(0),noise:u(noiseTex()),signs:u(grey()),shopIn:u(grey()),glow:u(grey(0)),depthView:u(0),wave:u(.25),sea:u(0),wet:u(0),snow:u(0),dry:u(0),ice:u(0),leaf:u(v3([1,1,1])),amb:u(v3([.6,.65,.7])),
   skyA:u(null),skyB:u(null),skyMix:u(0),skyAz:u(0),skyTA:u(v3([1,1,1])),skyTB:u(v3([1,1,1])),hazeC:u(v3([.6,.7,.9])),hazeP:u(new T.Vector2(1/6000,.0016)),sunV:u(v3([-520,760,430]).normalize()),sunC:u(v3([4,4,4])),flash:u(0)};
  this.sun=new T.DirectionalLight(0xffffff,3);this.sun.position.set(-520,760,430);this.sun.castShadow=true;const s=this.sun.shadow;s.mapSize.set(opt.shadow,opt.shadow);Object.assign(s.camera,{left:-640,right:640,top:540,bottom:-540,near:100,far:2600});s.bias=-.0005;s.normalBias=.9;s.radius=1.5;s.autoUpdate=false;this.scene.add(this.sun,this.sun.target);
  const n=this.sun2=new T.DirectionalLight(0,0);n.castShadow=true;n.shadow.mapSize.set(opt.near,opt.near);Object.assign(n.shadow.camera,{near:100,far:2600});n.shadow.bias=-.0004;n.shadow.autoUpdate=false;this.scene.add(n,n.target);this.fit=[0,0,0];
  // 하늘 그림의 해(왼쪽에서 0.595)가 빛의 방향과 맞도록 돌린다
  this.U.skyAz.value=.595-(Math.atan2(-520,-430)/6.28318+.5);this.P={haze:1,dim:1,sun:1};this.night=0;this.tex={}}
 async init(base,lots,bed,say){this.base=base;const s=this.opt.tex,hi=this.opt.aniso;const raw=t=>{t.colorSpace=T.NoColorSpace;t.anisotropy=hi},L=(n,f=raw)=>loadTex(base+n,f),z=(kb,p)=>p.then(r=>(say?.(kb),r));
  const[d,n,td,tn,pf,fr]=await Promise.all([z(607,loadArray(base+'tex-d.webp',1,s)),z(850,loadArray(base+'tex-n.webp',0,s)),z(1266,L('tree-d.webp')),z(349,L('tree-n.webp')),z(91,L('puff.webp')),z(74,L('fire.webp')),z(36,this.getSky('clear'))]);
  this.T={d,n};this.trees={d:td,n:tn};this.fxT={puff:pf,fire:fr};this.cur=this.nxt='clear';this.k=1;this.makeSky();this.makeTerrain(lots,bed);this.makeWater();this.makePost();this.sky('clear',0)}
 async getSky(n){if(this.tex[n]?.image)return this.tex[n];return this.tex[n]=await loadTex(this.base+`sky-${n}.webp`,t=>{t.colorSpace=T.NoColorSpace;t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=false;t.minFilter=T.LinearFilter})}
 makeSky(){const mk=env=>new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:pick(this.U,SKYU),vertexShader:env?'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}':'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
   fragmentShader:`varying vec3 d;${SKY}void main(){vec3 n=normalize(d);${env?'vec3 c=n.y>0.?min(skyCol(n),vec3(4.)):hazeC*mix(vec3(1.),vec3(.4,.35,.28)+sunC*.03,smoothstep(0.,-.25,n.y));':'vec3 c=min(skyCol(n),vec3(14.));'}gl_FragColor=vec4(c,1.);}`});
  const s=this.dome=new T.Mesh(new T.SphereGeometry(100,48,24),mk(0));s.frustumCulled=false;s.renderOrder=-10;this.scene.add(s);this.envS=new T.Scene();this.envS.add(new T.Mesh(new T.SphereGeometry(50,32,16),mk(1)));this.pm=new T.PMREMGenerator(this.r)}
 // 하늘을 바꾼다. sec 초에 걸쳐 서서히. 밤에는 맑은 하늘이 별 하늘로 바뀐다
 sky(name,sec=4){if(sec&&(this.want??this.nxt)===name)return;this.want=name;const go=()=>{if(this.want!==name)return;if(sec){if(this.k>=1)this.cur=this.nxt;this.nxt=name;this.k=0;this.ks=1/sec}else{this.cur=this.nxt=name;this.k=1}this.light(1)};
  const need=[name,...(this.night?['night']:[])].filter(n=>!this.tex[n]?.image);need.length?Promise.all(need.map(n=>this.getSky(n))).then(go):go()}
 res(n){const q=SKIES[n];if(!this.night)return{t:n,e:q.e,h:q.h,d:q.d,s:q.s,c:q.c,x:q.x};if(['clear','fair','hot'].includes(n))return{...SKIES.night,t:'night'};const l=.05;return{t:n,e:q.e*l,h:q.h.map((v,i)=>v*l*[.8,.95,1.25][i]),d:q.d,s:.12,c:[.62,.76,1],x:2.7}}
 light(force){const a=this.res(this.cur),b=this.res(this.nxt),k=smooth(0,1,this.k),U=this.U,P=this.P,m=(p,q)=>lerp(p,q,k);if(!this.tex[a.t]?.image||!this.tex[b.t]?.image)return;U.skyA.value=this.tex[a.t];U.skyB.value=this.tex[b.t];U.skyMix.value=k;
  U.skyTA.value.setScalar(a.e*P.dim);U.skyTB.value.setScalar(b.e*P.dim);U.hazeC.value.set(m(a.h[0],b.h[0]),m(a.h[1],b.h[1]),m(a.h[2],b.h[2])).multiplyScalar(P.dim);U.hazeP.value.set(m(a.d,b.d)*P.haze,.0016);const si=m(a.s,b.s)*P.sun*P.dim;
  this.sun.color.setRGB(m(a.c[0],b.c[0]),m(a.c[1],b.c[1]),m(a.c[2],b.c[2]));this.sun.intensity=si;U.sunC.value.set(this.sun.color.r,this.sun.color.g,this.sun.color.b).multiplyScalar(si);U.night.value=this.night;U.lamp.value=Math.max(this.night,smooth(1.12,1.5,m(a.x,b.x))*.24);this.exp=m(a.x,b.x);if(this.comp)this.comp.uniforms.ex.value=this.exp;
  const h=U.hazeC.value,e=m(a.e,b.e)*P.dim;U.amb.value.set(lerp(h.x,.52*e,.5),lerp(h.y,.58*e,.5),lerp(h.z,.68*e,.5));const key=k+P.dim*3+(this.night?9:0)+this.nxt.length*20+P.sun;if(force||Math.abs(key-(this.ek??-1))>.45||(this.ek!==key&&this.et>1.5)){this.ek=key;this.et=0;const o=this.env;this.env=this.pm.fromScene(this.envS,0,1,100);this.scene.environment=this.env.texture;o?.dispose()}}
 // 하늘빛 지도는 굽는 값이 비싸서 크게 바뀌었을 때나 1.5초에 한 번만 새로 굽는다
 skyStep(dt){this.et=(this.et||0)+dt;if(this.k<1){this.k=Math.min(1,this.k+dt*this.ks);if(this.k>=1)this.cur=this.nxt;this.light()}else if(this.dirty){this.dirty=0;this.light()}}
 mood(o){for(const k in o)if(Math.abs(this.P[k]-o[k])>.004){this.P[k]=o[k];this.dirty=1}}
 setNight(n){this.night=n?1:0;(n?this.getSky('night'):Promise.resolve()).then(()=>this.light(1))}
 // 먼 땅은 성글게 그려서 식의 높이와 다르다. 나무는 그려진 땅에 맞춰 세운다
 meshY(x,z){const f=(a,v)=>{let l=0,r=a.length-1;while(r-l>1){const m=l+r>>1;a[m]<=v?l=m:r=m}return[l,clamp((v-a[l])/(a[l+1]-a[l]))]},[i,u]=f(XS,x),[j,v]=f(ZT,z),h=(a,b)=>height(XS[a],ZT[b]);return Math.min(lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v),u+v<1?h(i,j)+(h(i+1,j)-h(i,j))*u+(h(i,j+1)-h(i,j))*v:h(i+1,j+1)+(h(i,j+1)-h(i+1,j+1))*(1-u)+(h(i+1,j)-h(i+1,j+1))*(1-v))}
 makeTerrain(lots,bed){const g=gridGeo(XS,ZT,(x,z)=>height(x,z)),p=g.attributes.position,n=p.count,c=new Float32Array(n*3);for(let i=0;i<n;i++){const x=p.getX(i),z=p.getZ(i),h=p.getY(i),e=4,s=Math.hypot(height(x+e,z)-h,height(x,z+e)-h)/e;c.set(nature(x,z,h,s),i*3)}
  g.setAttribute('gk',new T.BufferAttribute(c,3));g.computeVertexNormals();
  // stain: r 흙탕물이 닿은 자리 · g 불탄 자리 · b 쏟아진 흙 · a 건물 둘레의 그늘 / disp: 땅이 깎이거나 쌓인 높이
  this.stain=new T.DataTexture(new Uint8Array(NX*NZ*4),NX,NZ);this.stain.minFilter=this.stain.magFilter=T.LinearFilter;this.stain.needsUpdate=true;this.disp=fl();
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:1}),[tint,mask]=paintGround(this.opt.ground,lots),TX=this.T;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,pick(this.U,[...SKYU,...STATE]),{tint:{value:tint},mask:{value:mask},stain:{value:this.stain},disp:{value:this.disp},tD:{value:TX.d},tN:{value:TX.n}});
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nprecision highp sampler2D;uniform sampler2D disp;uniform float snow;attribute vec3 gk;varying vec3 vG,vWp,vNw;').replace('#include <begin_vertex>',`vec3 transformed=position;ivec2 ci=ivec2(floor(position.xz/${DX}.+vec2(${NX/2}.,${NZ/2}.)));if(ci.x>=0&&ci.y>=0&&ci.x<${NX}&&ci.y<${NZ})transformed.y+=texelFetch(disp,ci,0).r;transformed.y+=min(snow,.8)*.45;vG=gk;vWp=transformed;vNw=normal;`);
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    precision highp sampler2DArray;varying vec3 vG,vWp,vNw;uniform sampler2D tint,mask,stain,noise;uniform sampler2DArray tD,tN;uniform float wet,snow,dry,time,night,ice;${SKY}${MEANS}float gR;vec3 gN;
    const vec3 TG[10]=vec3[10](vec3(.082,.115,.036),vec3(.27,.205,.105),vec3(.062,.068,.028),vec3(.46,.38,.27),vec3(.2,.18,.155),vec3(.078,.077,.078),vec3(.27,.258,.24),vec3(.13,.095,.06),vec3(.8,.84,.9),vec3(.4,.3,.2));
    const float SC[10]=float[10](.23,.2,.17,.12,.06,.16,.31,.14,.1,.12);`)
   .replace('#include <color_fragment>',`{vec2 w=vWp.xz;vec2 uv=w/vec2(${W}.,${D}.)+.5;vec2 e=min(uv,1.-uv);float inn=smoothstep(0.,.012,min(e.x,e.y));vec2 cu=clamp(uv,0.,1.);vec3 mk=texture2D(mask,cu).rgb*inn;vec3 ti=mix(vec3(.2159),texture2D(tint,cu).rgb,inn);vec4 st=texture2D(stain,cu)*inn;
    vec4 n1=texture2D(noise,w/93.),n2=texture2D(noise,w/17.),n3=texture2D(noise,w/410.);float slope=1.-normalize(vNw).y;
    float P[10];float sand=smoothstep(.3,.7,vG.x+(n2.g-.5)*.5),rock=smoothstep(.28,.6,vG.z+(n1.g-.5)*.6)*(1.-.8*smoothstep(620.,860.,max(abs(w.x),-w.y))),fo=smoothstep(.35,.65,vG.y+(n2.r-.5)*.5);float art=max(mk.r,max(mk.g,mk.b));float nat=1.-art;
    float dr=smoothstep(.25,.75,dry*1.25+(n1.r-.5)*.5)*step(.01,dry);
    P[3]=nat*sand;float r1=nat*(1.-sand);P[4]=r1*rock;r1*=1.-rock;P[2]=r1*fo;r1*=1.-fo;float dg=max(smoothstep(.62,.8,n1.r+n3.g*.3-.1)*.5,dr);P[9]=r1*smoothstep(.55,1.,dry)*smoothstep(.45,.6,n1.g+n2.r*.2)+mk.b*smoothstep(.5,.9,dry);P[1]=max(0.,r1*dg-P[9]*nat);P[0]=max(0.,r1-P[1]-P[9]*nat);P[5]=mk.r;P[6]=mk.g;P[7]=mk.b*.8*(1.-smoothstep(.5,.9,dry));P[3]+=mk.b*.2;
    float md=smoothstep(.02,.22,st.r+(n2.g-.5)*.14*step(.01,st.r)),so=smoothstep(.12,.4,st.b+(n2.g-.5)*.18*step(.01,st.b));float cov=max(md*.85,so);for(int i=0;i<10;i++)P[i]*=1.-cov;P[7]+=cov;
    float sn=smoothstep(.02,.28,snow*(1.-smoothstep(.35,.75,slope))+(mix(n2.g,n1.r*.5+n1.g*.5,smoothstep(130.,480.,length(cameraPosition-vWp)))-.5+(n2.a-.5)*.7)*.34*step(.01,snow)-mk.r*.02)*(1.-so);for(int i=0;i<10;i++)P[i]*=1.-sn;P[8]=sn;
    int a=0,b=0,c=0;float va=-1.,vb=-1.,vc=-1.;for(int i=0;i<10;i++){float v=P[i];if(v>va){vc=vb;c=b;vb=va;b=a;va=v;a=i;}else if(v>vb){vc=vb;c=b;vb=v;b=i;}else if(v>vc){vc=v;c=i;}}
    vec2 gx=dFdx(w),gy=dFdy(w);vec2 sw=vec2((w.x+w.y)*.7,vWp.y);vec2 sx=dFdx(sw),sy=dFdy(sw);float far=smoothstep(90.,600.,length(cameraPosition-vWp));vec3 col=vec3(0.),nn=vec3(0.);float ro=0.,sum=0.;
    #define LAY(I,V) if(V>.015){float sc=SC[I];bool v=I==4;vec2 p=v?sw+(textureLod(noise,w/93.,4.).rg-.5)*11.:w,X=v?sx:gx,Y=v?sy:gy;vec3 q=vec3(p*sc,float(I));vec3 t=textureGrad(tD,q,X*sc,Y*sc).rgb/MEAN[I];if(I!=5&&I!=6)t=mix(t,textureGrad(tD,vec3(p.yx*sc*.23+.37,float(I)),X*sc*.23,Y*sc*.23).rgb/MEAN[I],I==4?.62:.35+.3*far);t=mix(t,vec3(1.),I==8?.72:far*.45);vec3 k=t*TG[I];vec3 h=textureGrad(tN,q,X*sc,Y*sc).rgb;col+=k*V;nn+=vec3(h.rg-.5,0.)*V*(I==4?1.6:I==8?.5:1.);ro+=V*h.b;sum+=V;}
    LAY(a,va)LAY(b,vb)LAY(c,vc)col/=max(sum,.01);nn/=max(sum,.01);ro/=max(sum,.01);
    float lum=max(ti.r,max(ti.g,ti.b));float pa=smoothstep(.62,.8,lum)*art*step(.32,n2.a+n2.g*.4)*(1.-sn)*(1.-cov);vec3 tn=ti/.2159;col*=mix(vec3(1.),tn,(1.-sn)*(1.-cov)*step(lum,.62));col=mix(col,ti*.68,pa*.88);
    col*=.82+.36*n1.r;col*=mix(vec3(1.),vec3(1.85,1.35,.98),so*(1.-sn)*.85);col*=mix(1.,.8+.4*n3.g,nat);
    float bu=smoothstep(.1,.5,st.g+(n2.g-.5)*.3*step(.01,st.g));col=mix(col,vec3(.02,.018,.016)*(.7+n2.r),bu*.94);
    float pud=wet*art*smoothstep(.5,.72,n1.g*.6+n2.r*.45)*(1.-sn);col*=1.-wet*.42*(1.-sn);ro=mix(ro,.5,wet*.6);ro=mix(ro,.04,pud);nn*=1.-pud*.95;float under=smoothstep(.05,-.5,vWp.y);col*=1.-under*.35;
    col*=1.-.5*st.a;gR=clamp(ro,.04,1.);gN=nn;diffuseColor.rgb=col;}`)
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*glowAt(vWp.xz);').replace('#include <aomap_fragment>','reflectedLight.indirectSpecular*=1.-.85*smoothstep(.25,.7,gR);reflectedLight.directSpecular*=1.-.6*smoothstep(.3,.8,gR);').replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <normal_fragment_maps>','normal=normalize(normal+(viewMatrix*vec4(gN.x*1.5,0.,-gN.y*1.5,0.)).xyz);')
   .replace('#include <opaque_fragment>','#include <opaque_fragment>\n'+fogOut).replace('#include <fog_fragment>','').replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','')};
  const t=this.terrain=new T.Mesh(g,m);t.receiveShadow=true;t.frustumCulled=false;this.scene.add(t)}
 makeWater(){const zs=ZT.filter(z=>z>-420),g=gridGeo(XS,zs);this.sA=fl();this.sB=fl();this.far=new T.DataTexture(new Float32Array(512*4),512,1,T.RGBAFormat,T.FloatType);this.far.minFilter=this.far.magFilter=T.NearestFilter;this.far.needsUpdate=true;
  const m=this.water=new T.ShaderMaterial({transparent:true,uniforms:{sA:{value:this.sA},sB:{value:this.sB},far:{value:this.far},wv:{value:waveTex()},...pick(this.U,[...SKYU,'amb','time','wind','ws','night','noise','depthView','wave','sea','ice','snow'])},
  vertexShader:`precision highp float;precision highp sampler2D;uniform sampler2D sA,sB,far;uniform float time,ws,wave,sea,ice;uniform vec2 wind;varying vec3 vP;varying vec4 vS,vV;varying vec3 vN;varying float vCr;
  const vec2 G=vec2(${NX}.,${NZ}.);float farH(float z){float u=clamp((z-${(D/2).toFixed(1)})/6.,0.,510.);int i=int(u);return mix(texelFetch(far,ivec2(i,0),0).r,texelFetch(far,ivec2(i+1,0),0).r,fract(u));}
  void main(){vec3 p=position;vec2 q=(p.xz/${DX}.)+G*.5-.5;ivec2 c=ivec2(floor(q+.5));bool in_=c.x>=0&&c.y>=0&&c.x<${NX}&&c.y<${NZ};ivec2 k=clamp(c,ivec2(0),ivec2(${NX-1},${NZ-1}));vec4 s=texelFetch(sA,k,0),v=texelFetch(sB,k,0);vec2 gr;
   if(in_){float l=texelFetch(sA,max(k-ivec2(1,0),ivec2(0)),0).r,r=texelFetch(sA,min(k+ivec2(1,0),ivec2(${NX-1},${NZ-1})),0).r,u=texelFetch(sA,max(k-ivec2(0,1),ivec2(0)),0).r,d=texelFetch(sA,min(k+ivec2(0,1),ivec2(${NX-1},${NZ-1})),0).r;gr=vec2(r-l,d-u)/12.;}
   else{float e=farH(p.z),e2=farH(p.z+6.),f=max(0.,(e-farH(p.z+12.))/12.);s=vec4(sea+e,24.,clamp(f*8.-.4,0.,.75),0.);v=vec4(0.);gr=vec2(0.,(e2-e)/6.);}
   p.y=s.r;float open=max(smoothstep(1.5,11.,s.g)*(1.-v.z),v.z*smoothstep(.6,2.5,s.g)*.55*smoothstep(.3,2.5,length(v.xy)))*(1.-ice);vec2 w=ws>.5?normalize(wind):vec2(0.,-1.);
   float H=0.;vec2 dH=vec2(0.);float cr=0.;for(int i=0;i<4;i++){float f=float(i);float a=(f-1.4)*.42;vec2 d=vec2(w.x*cos(a)-w.y*sin(a),w.x*sin(a)+w.y*cos(a));float L=mix(26.,92.,clamp(wave/3.,0.,1.))/(1.+f*.62);float kk=6.2832/L;float ph=dot(d,p.xz)*kk-time*sqrt(9.8*kk)*1.15+f*1.9;float A=wave*(.46-.09*f)*(.75+.5*sin(dot(d.yx,p.xz)*.013+f*2.+time*.1));float sn=sin(ph),h=exp(1.1*(sn-1.));H+=A*(h*2.-.8);dH+=d*kk*A*2.2*h*cos(ph);cr+=h*A;}
   float fade=1.-smoothstep(700.,2600.,length(p.xz-cameraPosition.xz));H*=open*fade;dH*=open*fade;p.y+=H;vCr=cr*open*fade;vN=vec3(-gr.x-dH.x,1.,-gr.y-dH.y);vS=s;vV=v;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`precision highp float;uniform sampler2D noise,wv;uniform float time,ws,night,depthView,wave,ice,snow;uniform vec2 wind;uniform vec3 amb;varying vec3 vP;varying vec4 vS,vV;varying vec3 vN;varying float vCr;${SKY}
  void main(){float dep=vS.g;if(vS.r<-60.||dep<.015)discard;float dist=length(vP-cameraPosition);vec2 x=vP.xz,fl=vV.xy;float t=time*.35,a=fract(t),b=fract(t+.5),mx=abs(a*2.-1.);vec2 dr=fl*.9+wind*.03+vec2(.12,.2);
   vec4 s1=mix(texture2D(wv,x/31.-dr*a*.09),texture2D(wv,x/31.+.37-dr*b*.09),mx),s2=texture2D(wv,x.yx/11.+vec2(time*.035,time*.02)),s3=texture2D(wv,x/113.+wind*time*.0006);vec4 n=texture2D(noise,x/37.),big=texture2D(noise,x/260.);
   float rough=.05+.012*min(ws,40.)+.10*vS.a*min(length(fl),3.)+.1*min(vS.a,1.);float nf=1.-smoothstep(500.,2600.,dist)*.8;vec2 sl=((s1.rg-.5)*1.1+(s2.rg-.5)*.55*(1.-smoothstep(60.,420.,dist))+(s3.rg-.5)*.6)*rough*4.6*nf;vec3 N=normalize(vN+vec3(sl.x,0.,sl.y));vec3 V=normalize(cameraPosition-vP);{float d=dot(N,V);N=normalize(N+V*.5*(sqrt(d*d+.035)-d));}
   float F=.02+.98*pow(clamp(1.-dot(N,V),0.,1.),5.);F*=1./(1.+rough*1.6);
   float ab=1.-exp(-dep*.3);vec3 body=mix(vec3(.05,.185,.17),vec3(.006,.048,.078),ab);float md=clamp(vS.a*1.25*(.72+.56*big.g)+(n.g-.5)*.35*smoothstep(.02,.4,vS.a),0.,.95)*mix(1.,.55,smoothstep(4.,12.,dep));body=mix(body,mix(vec3(.078,.056,.034),vec3(.135,.1,.063),clamp(n.g*.6+big.r*.5,0.,1.)),md);vec3 L=amb*1.15+sunC*.3*max(sunV.y,.1);body*=L*mix(1.,clamp(dot(N,sunV)/max(sunV.y,.2),.35,1.7),md);
   body+=body*pow(max(dot(-V,sunV)*.5+.5,0.),2.)*max(vCr,0.)*.25;
   vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 c=mix(body,skyCol(normalize(R)),F*(1.-md*.12));
   vec3 Hv=normalize(V+sunV);float sp=pow(max(dot(N,Hv),0.),mix(900.,180.,clamp(rough*3.,0.,1.)));c+=sunC*sp*mix(2.6,.6,clamp(rough*3.,0.,1.))*(1.-md*.3);
   // 거품은 그물처럼 갈라지며 흐른다
   vec2 fd=length(fl)>.3?normalize(fl):vec2(0.,1.);vec2 fx=vec2(dot(x,fd)*.55,dot(x,vec2(-fd.y,fd.x)));vec4 la=mix(texture2D(wv,fx/22.-vec2(length(fl)*a*.05,0.)),texture2D(wv,fx/22.+.31-vec2(length(fl)*b*.05,0.)),mx),lb=texture2D(wv,x/8.3+wind*time*.002);float lace=la.b*.7+lb.b*.3;
   float fo=vS.b*(1.-.55*smoothstep(4.,12.,vP.y)),edge=(1.-smoothstep(0.,.5,dep))*.6*(1.-vV.z*.6),cap=smoothstep(.5,1.1,vCr/(wave+.4))*smoothstep(.5,2.,wave);vec2 wd=normalize(wind+.001);float st=texture2D(wv,vec2(dot(x,wd)*.25,dot(x,vec2(-wd.y,wd.x)))/26.-vec2(time*.02,0.)).b*smoothstep(16.,38.,ws)*.5*smoothstep(3.,12.,dep);
   float fm=smoothstep(.62,1.05,fo*.85+lace*.45)*step(.02,fo)+smoothstep(.5,1.,fo)*.45*(.4+lace)+smoothstep(.62,.95,edge+lace*.4)*.8+cap*smoothstep(.25,.75,lace+cap*.45)+st*lace;fm=clamp(fm,0.,1.);vec3 fc=mix(vec3(.86,.88,.88),vec3(.34,.28,.205),clamp(md*1.1,0.,.9))*(amb*1.05+sunC*.3*max(dot(N,sunV),0.));c=mix(c,fc,fm*(.93-.38*md));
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
 makePost(){this.rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:this.opt.msaa});this.rt.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);this.ao=[0,1].map(()=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}));const q=()=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false});this.b=[q(),q(),q(),q()];const v='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(f,un)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:un,vertexShader:v,fragmentShader:'precision highp float;varying vec2 u;'+f});
  this.mDn=mk('uniform sampler2D c;uniform vec2 px;uniform float th;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);vec3 k=clamp(texture2D(c,u+o*px).rgb,vec3(0.),vec3(24.));float l=max(k.r,max(k.g,k.b));s+=k*max(0.,l-th)/max(l,1e-3);}gl_FragColor=vec4(s*.25,1.);}',{c:{value:null},px:{value:new T.Vector2()},th:{value:1.1}});
  this.mBl=mk('uniform sampler2D c;uniform vec2 px;void main(){vec3 s=texture2D(c,u).rgb*.227;s+=(texture2D(c,u+px*1.385).rgb+texture2D(c,u-px*1.385).rgb)*.316;s+=(texture2D(c,u+px*3.231).rgb+texture2D(c,u-px*3.231).rgb)*.0702;gl_FragColor=vec4(s,1.);}',{c:{value:null},px:{value:new T.Vector2()}});
  // 구석과 처마 밑, 벽과 땅이 만나는 곳에 고이는 그늘. 깊이 그림에서 셈해 반 크기로 그린 뒤 깊이가 비슷한 이웃끼리만 섞는다
  const Z='uniform sampler2D dp;uniform vec4 pj;float lz(vec2 q){float d=textureLod(dp,q,0.).r;return 28000./(14000.-13998.*d);}vec3 at(vec2 q){float z=lz(q);return vec3((q*2.-1.+pj.zw)*pj.xy*z,-z);}';this.proj=new T.Vector4();
  this.mAo=mk(Z+`uniform vec2 px;void main(){vec3 P=at(u);if(P.z<-2600.){gl_FragColor=vec4(1.,-P.z,0.,1.);return;}vec3 l=P-at(u-vec2(px.x,0.)),r=at(u+vec2(px.x,0.))-P,b=P-at(u-vec2(0.,px.y)),t=at(u+vec2(0.,px.y))-P;vec3 N=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t));
   float R=clamp(-P.z*.035,1.6,13.),rs=min(R/(-P.z)/pj.y*.5,.16),ph=6.2832*fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))),o=0.;vec2 as=vec2(px.y>0.?px.x/px.y:1.,1.);
   for(int i=0;i<12;i++){float a=(float(i)+.5)/12.,g=ph+a*31.4;vec3 v=at(u+vec2(cos(g),sin(g))*as*rs*a)-P;float vv=dot(v,v),vn=dot(v,N)-(.02+.0016*-P.z);float f=max(1.-vv/(R*R),0.);o+=f*f*max(vn,0.)/(sqrt(vv)+.02);}
   gl_FragColor=vec4(clamp(1.-o*2.3/12.,0.,1.),-P.z,0.,1.);}`,{dp:{value:this.rt.depthTexture},pj:{value:this.proj},px:{value:new T.Vector2()},c:{value:null}});
  this.mAb=mk('uniform sampler2D c;uniform vec2 px;void main(){vec2 m=texture2D(c,u).rg;float s=0.,w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 k=texture2D(c,u+(vec2(x,y)+.5)*px).rg;float g=max(0.,1.-abs(k.y-m.y)/(m.y*.03+.3));s+=k.x*g;w+=g;}gl_FragColor=vec4(w>0.?s/w:m.x,m.y,0.,1.);}',{c:{value:null},px:{value:new T.Vector2()}});
  this.comp=mk(Z+`uniform sampler2D ao;uniform vec2 apx,hazeP;uniform float aoK;
   float shade(vec2 q){float z=lz(q),s=0.,w=0.;vec2 g=q/apx-.5,f=fract(g);g=(floor(g)+.5)*apx;for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1);vec2 k=texture2D(ao,g+o*apx).rg;float v=(mix(1.-f.x,f.x,o.x)*mix(1.-f.y,f.y,o.y)+.01)*max(.002,1.-abs(k.y-z)/(z*.03+.3));s+=k.x*v;w+=v;}return mix(1.,s/w,exp(-pow(z*hazeP.x,1.35)));}
   uniform sampler2D c,b1,b2,noise;uniform float ex,time,heat,sat;uniform vec3 grade;vec3 aces(vec3 x){mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(B*x,0.,1.);}
   void main(){vec2 q=u;if(heat>.01){float n=texture2D(noise,vec2(u.x*5.,u.y*9.-time*.22)).g-.5,m=texture2D(noise,vec2(u.x*11.+3.,u.y*17.-time*.4)).r-.5;q+=vec2(n+m*.5,m)*.0032*heat*smoothstep(.25,.75,u.y);}
   vec4 s0=max(texture2D(c,q),0.);if(aoK>0.){float k=1.-shade(q);k*=min(s0.a,1.)*aoK*mix(1.,.62,smoothstep(.25,1.6,max(s0.r,max(s0.g,s0.b))*ex));s0.rgb*=mix(vec3(1.),vec3(.0,.02,.05),k);}vec3 s=s0.rgb+texture2D(b1,q).rgb*.3+texture2D(b2,q).rgb*.35;s*=ex*1.45;vec2 v=u-.5;s*=1.-dot(v,v)*.24;s=aces(s*grade);float L=dot(s,vec3(.3,.59,.11));s=max(mix(vec3(L),s,sat),0.);s=min(pow(s,vec3(1./2.2)),1.);s=mix(s,s*s*(3.-2.*s),.24);s+=(texture2D(noise,gl_FragCoord.xy/256.+fract(time*7.3)).a-.5)*.018;gl_FragColor=vec4(s,1.);}`,{c:{value:this.rt.texture},b1:{value:this.b[0].texture},b2:{value:this.b[2].texture},ex:{value:1},dp:{value:this.rt.depthTexture},pj:{value:this.proj},ao:{value:this.ao[1].texture},apx:{value:new T.Vector2()},aoK:{value:this.opt.ao?1:0},heat:{value:0},sat:{value:1.12},grade:{value:v3([1,1,1])},...pick(this.U,['noise','time','hazeP'])});
  this.ps=new T.Scene();this.qm=new T.Mesh(new T.PlaneGeometry(2,2),this.comp);this.qm.frustumCulled=false;this.ps.add(this.qm);this.pc=new T.OrthographicCamera(-1,1,1,-1,0,1)}
 size(w,h){const p=Math.min(devicePixelRatio||1,this.opt.dpr);this.r.setPixelRatio(p);this.r.setSize(w,h,false);const a=Math.round(w*p),b=Math.round(h*p);this.rt.setSize(a,b);this.ao.forEach(r=>r.setSize(Math.max(2,a>>1),Math.max(2,b>>1)));this.comp.uniforms.apx.value.set(1/(a>>1),1/(b>>1));this.b.forEach((r,i)=>r.setSize(Math.max(2,a>>(i<2?2:4)),Math.max(2,b>>(i<2?2:4))));this.cam.aspect=w/h;this.cam.fov=w/h<.8?48:36;this.cam.updateProjectionMatrix()}
 pass(m,src,dst,x,y){m.uniforms.c.value=src.texture;m.uniforms.px?.value.set(x,y);this.qm.material=m;this.r.setRenderTarget(dst);this.r.render(this.ps,this.pc)}
 render(){const r=this.r,[a,b,c,d]=this.b;this.aim();r.setRenderTarget(this.rt);r.render(this.scene,this.cam);const w=this.rt.width,h=this.rt.height;if(this.opt.ao){const e=this.cam.projectionMatrix.elements;this.proj.set(1/e[0],1/e[5],e[8],e[9]);this.pass(this.mAo,this.rt,this.ao[0],1/w,1/h);this.pass(this.mAb,this.ao[0],this.ao[1],2/w,2/h)}this.mDn.uniforms.th.value=1.15/(this.exp||1);this.pass(this.mDn,this.rt,a,1/w,1/h);this.pass(this.mBl,a,b,1/a.width,0);this.pass(this.mBl,b,a,0,1/a.height);this.mDn.uniforms.th.value=0;this.pass(this.mDn,a,c,1/a.width,1/a.height);for(let i=0;i<2;i++){this.pass(this.mBl,c,d,(1+i)/c.width,0);this.pass(this.mBl,d,c,0,(1+i)/c.height)}
  this.qm.material=this.comp;r.setRenderTarget(null);r.render(this.ps,this.pc)}
 // 도시가 바뀌면 둘 다 다시 굽는다. 움직이는 동안에는 먼 그림자를 세 번에 한 번만 굽는다
 shadows(moving){this.fn=(this.fn||0)+1;if(!moving||this.fn%3===0)this.sun.shadow.needsUpdate=true;this.sun2.shadow.needsUpdate=true;this.r.shadowMap.needsUpdate=true}
 // 촘촘한 그림자를 지금 보는 자리에 맞춘다. 자리와 크기를 칸으로 끊어서, 칸이 바뀔 때만 다시 굽는다
 aim(){const c=this.cam.position,t=this.ctl.target,d=Math.max(30,c.distanceTo(t)),l=Math.ceil(Math.log(clamp(d*.62,48,620)/48)/Math.log(1.5)),h=Math.min(620,48*1.5**l),st=h*.22,k=clamp(h*.95/Math.max(1,Math.hypot(t.x-c.x,t.z-c.z)),0,1),low=c.y<h*.8?k:1,x=Math.round(clamp(lerp(c.x,t.x,low),-560,560)/st)*st,z=Math.round(clamp(lerp(c.z,t.z,low),-480,480)/st)*st;if(this.fit[0]===x&&this.fit[1]===z&&this.fit[2]===h)return;this.fit=[x,z,h];
  const n=this.sun2,q=n.shadow;n.target.position.set(x,0,z);n.position.set(x-520,760,z+430);n.target.updateMatrixWorld();Object.assign(q.camera,{left:-h,right:h,top:h,bottom:-h});q.camera.updateProjectionMatrix();q.normalBias=2.6*h/this.opt.near;q.radius=clamp(260/h,1,3.2);q.needsUpdate=true;this.r.shadowMap.needsUpdate=true}
}
