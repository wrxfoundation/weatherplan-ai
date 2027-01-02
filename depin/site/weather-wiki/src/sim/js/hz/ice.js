// 눈과 얼음 묶음이 같이 쓰는 것: 고드름 · 얼음 자국 · 언(눈 덮인) 전선 · 지붕의 눈 · 쓰러지는 나무 · 미끄러지는 차
// 여기서 만든 그림은 도시를 새로 지으면(city.build) 스스로 사라진다
import{T,SKY,SKYU,pick}from'../mat.js';import{NX,NZ,DX,W,D,cx,cz,lerp,clamp,rng}from'../world.js';
export const line=(v,p)=>{if(v<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(v<p[i][0])return lerp(p[i-1][1],p[i][1],(v-p[i-1][0])/(p[i][0]-p[i-1][0]));return p[p.length-1][1]};
export const later=(E,s,f)=>(E.d.q??=[]).push([E.T+s,f]);
export const run=(E,dt=0)=>{const q=E.d.q;if(!q)return;E.d.qt=dt?(E.d.qt||E.T)+dt:0;const t=E.d.qt||E.T;for(let i=q.length-1;i>=0;i--)if(q[i][0]<=t)q.splice(i,1)[0][1]()};
// 눈가루: 흙먼지와 달리 희고, 조각마다 빛깔이 갈리지 않는다
export const powder=(E,x,y,z,n,s=1,a=.55)=>{for(let i=0;i<n;i++){const t=Math.random()*6.28,q=Math.random(),k=.86+Math.random()*.1;E.fx.puff({x:x+Math.cos(t)*s*4*q,y:y+Math.random()*s*2,z:z+Math.sin(t)*s*4*q,vx:Math.cos(t)*s*2.4,vy:(.6+Math.random()*1.5)*s,vz:Math.sin(t)*s*2.4,s:s*(4+Math.random()*4),g:s*2.4,l:3.5+Math.random()*3,a,c:[k*.96,k*.99,k*1.03],up:-.2,dr:.5,gy:y-1})}};
const own=(E,m,bye)=>{const c=E.city,B=c.blds;m.frustumCulled=false;m.onBeforeRender=()=>{if(c.blds!==B&&!m.out){m.out=1;setTimeout(()=>{m.parent?.remove(m);m.geometry.dispose();m.material.dispose();bye?.()})}};c.group.add(m);return m};
const LOOK=`uniform vec3 amb;uniform sampler2D noise;varying vec3 vP,vN;${SKY}
vec3 iceCol(vec3 k,vec3 N,float gl){vec3 V=normalize(cameraPosition-vP);N*=sign(dot(N,V)+1e-4);vec3 R=reflect(-V,N);R.y=abs(R.y);float f=.05+.75*pow(1.-max(dot(N,V),0.),4.);return k*(amb*1.05+sunC*.3*max(dot(N,sunV),0.))+min(skyCol(R),vec3(3.))*f*gl+sunC*pow(max(dot(N,normalize(V+sunV)),0.),120.)*gl;}`;
const un=(E,o)=>({...pick(E.U,[...SKYU,'amb','noise']),...o});
const at=(b,x,z)=>{const c=Math.cos(b.ry),s=Math.sin(b.ry);return[b.x+x*c+z*s,b.z-x*s+z*c]};
// 처마의 높이와 끝: [높이, 앞뒤로 나온 길이, 옆으로 절반 길이]
const EAVE={house1:[3,4.6,5.2],house2:[6.5,4.65,5],hanok:[3.55,5.75,6.6],warehouse:[7,11.3,18],shop1:[3.6,6.7,7]};

// ── 고드름과 솟은 얼음 기둥. grow 0~1 에 따라 자란다
export function icicles(E,{eaves=0,cap=3400}={}){if(E.view.opt.small||E.view.opt.low)cap=Math.round(cap*.5);const g=new T.InstancedBufferGeometry(),cp=[],cn=[],ci=[];for(let i=0;i<5;i++){const t=i*1.2566,x=Math.cos(t),z=Math.sin(t),k=(i+1)%5;cp.push(x*.5,0,z*.5,x*.03,-1,z*.03);cn.push(x,.25,z,x,.25,z);ci.push(i*2,k*2,i*2+1,k*2,k*2+1,i*2+1)}g.setIndex(ci);g.setAttribute('position',new T.Float32BufferAttribute(cp,3));g.setAttribute('normal',new T.Float32BufferAttribute(cn,3));const A=new T.InstancedBufferAttribute(new Float32Array(cap*4),4),S=new T.InstancedBufferAttribute(new Float32Array(cap*3),3);g.setAttribute('a',A);g.setAttribute('s',S);g.instanceCount=0;const grow={value:0};
 const m=own(E,new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:un(E,{grow}),vertexShader:'attribute vec4 a;attribute vec3 s;uniform float grow;varying vec3 vP,vN;void main(){float k=clamp(grow*1.7-s.z*.7,0.,1.);vP=a.xyz+vec3(position.x*s.y*(.4+.6*k),position.y*a.w*k,position.z*s.y*(.4+.6*k));vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);if(k<.02)gl_Position=vec4(2.,2.,2.,0.);}',
  fragmentShader:LOOK+'void main(){vec3 c=iceCol(vec3(.55,.68,.76),normalize(vN),1.);gl_FragColor=vec4(mix(c,hazeC,hazeF(length(cameraPosition-vP),vP.y)),1.);}'})));
 const o={grow,n:0,own:new Map,add(x,y,z,len,r,seed,b){if(o.n>=cap)return;const i=o.n++;A.setXYZW(i,x,y,z,len);S.setXYZ(i,r,r,seed);A.needsUpdate=S.needsUpdate=true;g.instanceCount=o.n;if(b)(o.own.get(b)||o.own.set(b,[]).get(b)).push(i)},
  // 부서진 집의 고드름은 떨어진다
  sweep(){for(const[b,L]of o.own)if(b.st){for(const i of L)A.setW(i,0),S.setY(i,0);A.needsUpdate=S.needsUpdate=true;o.own.delete(b)}}};
 if(eaves){const R=rng(5),B=E.city.blds.filter(b=>EAVE[b.type]),per=Math.max(3,Math.floor(cap*.9/B.length/2));for(const b of B){const[h,d,w]=EAVE[b.type];for(const s of[-1,1])for(let i=0;i<per;i++){const[x,z]=at(b,(i+.2+R()*.6)/per*2*w-w,s*(d-.05));o.add(x,b.y+h,z,(.35+R()**2*1.1)*eaves,.09+R()*.1,R(),b)}}}
 return o}

// ── 얼음 자국: 물이 흘러 얼어붙은 자리
// tone 이 낮으면 바닥이 비치는 맑은 얼음, 높으면 물이 겹겹이 얼어 흐려진 얼음
export function patches(E,cap=90,tone=.5){const g=new T.InstancedBufferGeometry(),n=10,p=[],id=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)p.push(i/n*2-1,0,j/n*2-1);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;id.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}
 // 땅의 높낮이를 따라가게 점마다 높이를 따로 넘긴다
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);const N=p.length/3,H=new T.DataTexture(new Float32Array(N*cap),N,cap,T.RedFormat,T.FloatType);const A=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);g.setAttribute('a',A);g.instanceCount=0;const L=[];
 own(E,new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,uniforms:un(E,{hh:{value:H},tone:{value:tone}}),vertexShader:'precision highp sampler2D;attribute vec4 a;uniform sampler2D hh;varying vec3 vP,vN;varying vec3 q;void main(){float y=texelFetch(hh,ivec2(gl_VertexID,gl_InstanceID),0).r;q=vec3(position.xz,a.w);vP=vec3(a.x+position.x*a.z,y+.1,a.y+position.z*a.z);vN=vec3(0.,1.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}',
  fragmentShader:LOOK+'varying vec3 q;uniform float tone;void main(){vec4 n=texture2D(noise,vP.xz/23.),m=texture2D(noise,vP.xz/6.);float r=length(q.xy)+(n.g-.5)*.9;float e=smoothstep(q.z,q.z-.22,r)*step(.01,q.z)*smoothstep(1.,.9,length(q.xy));if(e<.01)discard;float mk=smoothstep(.4,.8,m.g*.6+n.r*.5)*tone;vec3 k=mix(vec3(.2,.28,.33),vec3(.62,.7,.77),mk);k=mix(k,vec3(.66,.73,.8),smoothstep(q.z-.4,q.z-.08,r)*(.25+.5*tone));vec3 c=iceCol(k,normalize(vec3((m.r-.5)*.16,1.,(m.g-.5)*.16)),1.6);gl_FragColor=vec4(mix(c,hazeC,hazeF(length(cameraPosition-vP),vP.y)),e*mix(.5,.86,max(mk,tone*.7)));}'}))).renderOrder=2;
 return{L,add(x,z,r,dip){if(L.length>=cap)return null;const i=L.length,o={i,x,z,r,k:0};L.push(o);for(let v=0;v<N;v++){const X=x+p[v*3]*r,Z=z+p[v*3+2]*r;H.image.data[i*N+v]=E.city.y(X,Z)-(dip?dip(X,Z):0)}H.needsUpdate=true;A.setXYZW(i,x,z,r,0);A.needsUpdate=true;g.instanceCount=L.length;return o},
  grow(o,k){if(k<=o.k)return;o.k=k;A.setW(o.i,Math.min(.86,k));A.needsUpdate=true}}}

// ── 눈을 치운 길: 길 칸마다 0~1 로 얼마나 걷혔는지 받아 젖은 아스팔트를 드러낸다. 땅은 쌓인 눈만큼 솟으므로 같이 올린다
export function bareRoad(E,cells){const p=[],id=[],y=E.city.y.bind(E.city),h=DX/2;for(const k of cells){const x=cx(k%NX),z=cz(k/NX|0),v=p.length/3;for(const[a,b]of[[-h,-h],[h,-h],[-h,h],[h,h]])p.push(x+a,y(x+a,z+b),z+b);id.push(v,v+2,v+1,v+1,v+2,v+3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);const m=new T.DataTexture(new Uint8Array(NX*NZ),NX,NZ,T.RedFormat);m.minFilter=m.magFilter=T.LinearFilter;m.unpackAlignment=1;m.needsUpdate=true;
 own(E,new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,uniforms:{...un(E,{m:{value:m}}),snow:E.U.snow},vertexShader:'uniform float snow;varying vec3 vP,vN;void main(){vP=position;vP.y+=min(snow,.8)*.45+.07;vN=vec3(0.,1.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}',
  fragmentShader:LOOK+`uniform sampler2D m;void main(){float k=texture2D(m,vP.xz/vec2(${W}.,${D}.)+.5).r;vec4 n=texture2D(noise,vP.xz/17.),q=texture2D(noise,vP.xz/5.);float e=smoothstep(.3,.62,k+(n.g-.5)*.35)*step(.01,k);if(e<.01)discard;float s=smoothstep(.5,.78,q.g*.7+n.r*.4)*(1.2-k)*.8;vec3 c=iceCol(mix(vec3(.045,.05,.056)*(.75+.5*q.r),vec3(.6,.64,.7),s),vec3(0.,1.,0.),.35);gl_FragColor=vec4(mix(c,hazeC,hazeF(length(cameraPosition-vP),vP.y)),e);}`}))).renderOrder=1;
 return f=>{for(const k of cells)m.image.data[k]=f(k)*255;m.needsUpdate=true}}

// ── 얼음이나 눈이 두른 전선. 전봇대가 기울면 따라 내려앉는다. thick 은 둘레에 붙은 두께(m), sag 는 더 처진 길이(m)
export function wires(E,{col=[.6,.72,.8],spikes=1}={}){const c=E.city,P=c.poles,W=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];if(a.row===b.row&&Math.abs(a.x-b.x)<=40)for(const o of[-.35,.35])for(const h of[8.5,7.5])W.push({a,b,o,h})}
 const K=8,SP=spikes?(E.view.opt.small?8:16):0,vn=(K+1)*2+SP*3,n=W.length*vn,p=new Float32Array(n*3),d=new Float32Array(n*3),e=new Float32Array(n*3),id=[],R=rng(12);W.forEach((w,l)=>{const v=l*vn;for(let k=0;k<K;k++){const a=v+k*2;id.push(a,a+1,a+2,a+1,a+3,a+2)}for(let k=0;k<SP;k++){const a=v+(K+1)*2+k*3;id.push(a,a+1,a+2)}w.r=Array.from({length:SP},(_,k)=>[(k+.2+R()*.6)/SP,.15+R()*R()*.85])});
 const g=new T.BufferGeometry(),ap=new T.BufferAttribute(p,3),ad=new T.BufferAttribute(d,3),ae=new T.BufferAttribute(e,3);g.setAttribute('position',ap);g.setAttribute('dir',ad);g.setAttribute('e',ae);g.setIndex(id);const thick={value:0},sag={value:0};
 // 전봇대 꼭대기의 자리: city.tick 이 기울이는 식과 같다
 const tip=(q,h)=>{const a=(q.lean||0)*1.35,f=q.fd||0;return q.down?[q.x+h*Math.sin(a)*Math.sin(f),q.y+h*Math.cos(a),q.z+h*Math.sin(a)*Math.cos(f)]:[q.x,q.y+h,q.z]};
 const lay=(w,l)=>{const A=tip(w.a,w.h),B=tip(w.b,w.h),L=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],u=Math.hypot(...L)||1,low=w.a.down||w.b.down;let v=l*vn;const put=(t,sd,tp,ln)=>{const s=4*t*(1-t),x=A[0]+L[0]*t,z=A[2]+L[2]*t+w.o,G=c.y(x,z)+.12;let y=A[1]+L[1]*t-s*.9*(low?2.4:1);if(y<G)y=G;const f=low?0:s;p[v*3]=x;p[v*3+1]=y;p[v*3+2]=z;for(let a=0;a<3;a++)d[v*3+a]=L[a]/u;e[v*3]=sd;e[v*3+1]=f;e[v*3+2]=y<G+.6?0:tp*ln;v++};
  for(let k=0;k<=K;k++)for(const s of[-1,1])put(k/K,s,0,0);for(const[t,ln]of w.r){const q=.07/u;put(t-q,0,0,0);put(t+q,0,0,0);put(t,0,1,ln)}};
 W.forEach(lay);c.wire.visible=false;own(E,new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:un(E,{thick,sag,col:{value:new T.Vector3(...col)}}),vertexShader:'attribute vec3 dir,e;uniform float thick,sag;varying vec3 vP,vN;varying float vT;void main(){vP=position;vP.y-=e.y*sag+e.z*min(1.,thick*34.);vec3 V=normalize(cameraPosition-vP),S=normalize(cross(dir,V)+1e-5);float d=length(cameraPosition-vP);vP+=S*e.x*(max(.022,d*.0002)+thick);vN=normalize(V+S*e.x*.8+vec3(0.,.4,0.));vT=clamp(thick*60.,0.,1.);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}',
  fragmentShader:LOOK+'uniform vec3 col;varying float vT;void main(){float n=texture2D(noise,vP.xy/2.3).g;vec3 c=mix(vec3(.03),iceCol(col*(.8+.4*n),normalize(vN),.8),vT);gl_FragColor=vec4(mix(c,hazeC,hazeF(length(cameraPosition-vP),vP.y)),1.);}'})),()=>{if(!c.group.children.some(m=>m.wires))c.wire.visible=true}).wires=1;
 return{thick,sag,step(){let on=0;W.forEach((w,l)=>{const k=(w.a.lean||0)+(w.b.lean||0);if(k!==(w.k||0)){w.k=k;lay(w,l);on=1}});if(on)ap.needsUpdate=ad.needsUpdate=ae.needsUpdate=true}}}

// ── 지붕에 쌓이는 눈. 지붕의 옆모습을 길게 밀어 만든 덮개가 depth(m) 만큼 두꺼워진다
const arc=(n,r,y,h,pw=1)=>Array.from({length:n+1},(_,i)=>[-r*Math.cos(Math.PI*i/n),y+h*Math.sin(Math.PI*i/n)**pw]);
const ROOF={green:[34,arc(14,3.55,.62,2.95,.8).slice(1,-1)],warehouse:[36.8,arc(14,11.4,7.02,3.42)],house1:[10.8,[[-4.55,3],[-2.3,4.45],[0,5.95],[2.3,4.45],[4.55,3]]]};
export function roofSnow(E){const depth={value:0},all=[];for(const t in ROOF){const B=E.city.blds.filter(b=>b.type===t);if(!B.length)continue;const[L,pf]=ROOF[t],nx=t==='house1'?4:14,p=[],k=[],id=[],n=pf.length;
  for(let i=0;i<=nx;i++)for(let j=0;j<n;j++){const ex=Math.min(1,Math.min(i,nx-i)*.55+.25),ez=Math.min(1,Math.min(j,n-1-j)*.5+.3);const a=pf[Math.max(0,j-1)],b=pf[Math.min(n-1,j+1)],sl=Math.abs(b[1]-a[1])/Math.hypot(b[0]-a[0],b[1]-a[1]);p.push((i/nx-.5)*L,pf[j][1],pf[j][0]);k.push(ex*ez*Math.max(.12,1-sl*sl*.85),(b[0]-a[0]),(b[1]-a[1]))}
  for(let i=0;i<nx;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+n;id.push(a,a+1,b,b,a+1,b+1)}
  // 처마 쪽 두께가 보이게 가장자리를 아래로 접는다
  const rim=(l)=>{const o=p.length/3;l.forEach(v=>{for(const s of[1,0]){p.push(p[v*3],p[v*3+1],p[v*3+2]);k.push(k[v*3]*s,k[v*3+1],k[v*3+2])}});for(let i=0;i<l.length-1;i++){const a=o+i*2;id.push(a,a+1,a+2,a+1,a+3,a+2)}};rim(Array.from({length:nx+1},(_,i)=>i*n));rim(Array.from({length:nx+1},(_,i)=>i*n+n-1));rim(Array.from({length:n},(_,j)=>j));rim(Array.from({length:n},(_,j)=>nx*n+j));
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('k',new T.Float32BufferAttribute(k,3));g.setIndex(id);const A=new T.InstancedBufferAttribute(new Float32Array(B.length*4),4),S=new T.InstancedBufferAttribute(new Float32Array(B.length*2),2);B.forEach((b,i)=>{A.setXYZW(i,b.x,b.y,b.z,b.ry);S.setXY(i,1,b.seed);all.push([b,S,i])});g.setAttribute('a',A);g.setAttribute('s',S);g.instanceCount=B.length;
  own(E,new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:un(E,{depth}),vertexShader:`attribute vec4 a;attribute vec3 k;attribute vec2 s;uniform float depth;uniform sampler2D noise;varying vec3 vP,vN;void main(){float c=cos(a.w),d=sin(a.w);vec3 q=position;float n=texture2D(noise,q.xz/29.+s.y).g;q.y+=.03+k.x*depth*(.72+.56*n);vec3 m=normalize(vec3((n-.5)*.3,max(k.y,.05),-k.z));vP=a.xyz+vec3(q.x*c+q.z*d,q.y,-q.x*d+q.z*c);vN=vec3(m.x*c+m.z*d,m.y,-m.x*d+m.z*c);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);if(s.x<.5||depth<.02)gl_Position=vec4(2.,2.,2.,0.);}`,
   fragmentShader:LOOK+'void main(){float n=texture2D(noise,vP.xz/7.).g;vec3 N=normalize(vN);vec3 c=vec3(.8,.84,.9)*(.9+.16*n)*(amb*(.72+.33*N.y)+sunC*.3*max(dot(N,sunV),0.));gl_FragColor=vec4(mix(c,hazeC,hazeF(length(cameraPosition-vP),vP.y)),1.);}'})))}
 return{depth,sweep(){for(let i=all.length-1;i>=0;i--){const[b,S,k]=all[i];if(b.st){S.setX(k,0);S.needsUpdate=true;all.splice(i,1)}}}}}

// ── 무게를 못 이긴 나무. 닿는 자리에 집이나 전봇대가 있으면 그쪽으로 넘어져 부순다
export function treeDown(E,t){if(t.down)return;const c=E.city,h=t.h;let best=null,bd=h*.95;for(const b of c.blds){if(b.st===2||b.K.c==='open'||b.K.c==='rc')continue;const d=Math.max(0,Math.hypot(b.x-t.x,b.z-t.z)-b.K.d*2.4);if(d<bd){bd=d;best=b}}let pl=null,pd=h*.8;for(const p of c.poles){if(p.down)continue;const d=Math.hypot(p.x-t.x,p.z-t.z);if(d<pd&&d<bd){pd=d;pl=p}}
 const g=pl||(t.seed<.75?best:null),fd=g?Math.atan2(g.x-t.x,g.z-t.z):t.ry*6.28;c.fell(t,fd);t.fd=fd;c.fling(t.x,t.y+h*.6,t.z,Math.sin(fd)*2,1,Math.cos(fd)*2,1);E.pk.hitT=(E.pk.hitT||0);
 later(E,1.15,()=>{powder(E,t.x+Math.sin(fd)*h*.6,t.y+.6,t.z+Math.cos(fd)*h*.6,3,.7,.4);if(pl)c.pole(pl,fd);else if(g&&c.hurt(g,.16+.2*t.r,2,Math.sin(fd),Math.cos(fd),2,'tree'))E.pk.hitT++})}

// ── 미끄러지는 차: 시속 30km 에서 멈추려다 10.7m 를 미끄러진다
const V0=30/3.6,ACC=V0*V0/2/10.7;
export function skid(E,c){if(c.sk||!c.b||c.fl)return;c.sk={t:0,v:0,s:c.seed<.5?-1:1,a:c.ry};E.pk.skid=(E.pk.skid||0)+1;(E.d.sk??=[]).push(c)}
export function skids(E,dt){const C=E.city;for(const c of E.d.sk||[]){const k=c.sk;if(k.end)continue;k.t+=dt;if(k.t<1.4)k.v=V0*Math.min(1,k.t/.9);else{k.v-=ACC*dt;c.ry+=k.s*dt*k.v*.22}if(k.v<=0){k.end=1;continue}
  const x=c.x+Math.cos(k.a)*k.v*dt,z=c.z-Math.sin(k.a)*k.v*dt+(k.t>1.4?k.s*.12*k.v*dt:0),o=C.occ[Math.floor(z/6+85)*200+Math.floor(x/6+100)],hit=C.cars.find(q=>q!==c&&q.b&&Math.abs(q.x-x)<3.4&&Math.abs(q.z-z)<2.6&&(q.x-c.x)**2+(q.z-c.z)**2<30&&Math.abs(q.y-c.y)<2),pl=C.poles.find(q=>!q.down&&(q.x-x)**2+(q.z-z)**2<3.2);
  if(o>0||hit||pl){k.end=1;powder(E,x,c.y+.6,z,2,.35,.4);if(hit&&!hit.sk){hit.ry+=.35*k.s;hit.x+=Math.cos(k.a)*1.1;hit.z-=Math.sin(k.a)*1.1;hit.b.place(hit)}continue}c.x=x;c.z=z;c.y=C.y(x,z)+.03;c.b.place(c);E.d.moved=1}}
