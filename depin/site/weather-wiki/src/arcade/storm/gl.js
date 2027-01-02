// 「하늘이 무너져도」의 그림. 바깥 라이브러리 없이 WebGL 2 로 그린다. 세계의 y 는 아래로 자란다
import{clamp,mix,ss,rng,NN,NS,leeAt}from'./core.js';import{ATLAS}from'./art.js';
const TAU=Math.PI*2,hash=n=>{n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n)},mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const VQ=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const FGR=`#version 300 es
precision highp float;precision highp sampler2DArray;in vec2 v;out vec4 o;uniform vec2 t,z;uniform sampler2D low,nz;uniform sampler2DArray gr;uniform float water,ice,depth,dry,tm,rain,sun;uniform vec3 zap[6];uniform vec2 wind;
vec3 T(float l,vec2 w){return texture(gr,vec3(w,l)).rgb;}
float lowA(vec2 W){vec2 x=W/${NS.toFixed(1)}-.5,f=fract(x);x-=f;vec2 f2=f*f,f3=f2*f,w0=(1.-f3+3.*f2-3.*f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,h0=w1/g0-.5,h1=w3/g1+1.5;
 return g0.y*(g0.x*texture(low,(x+vec2(h0.x,h0.y))/${NN.toFixed(1)}).r+g1.x*texture(low,(x+vec2(h1.x,h0.y))/${NN.toFixed(1)}).r)+g1.y*(g0.x*texture(low,(x+vec2(h0.x,h1.y))/${NN.toFixed(1)}).r+g1.x*texture(low,(x+vec2(h1.x,h1.y))/${NN.toFixed(1)}).r);}
float h21(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){vec2 W=t+vec2(v.x,1.-v.y)*z;vec4 q=texture(nz,W/900.),q2=texture(nz,W/170.);float n=lowA(W)+(q2.r-.5)*.012;
 vec2 R=vec2(W.x*.8-W.y*.6,W.x*.6+W.y*.8);vec3 g=mix(T(0.,W/330.),T(0.,R/470.),smoothstep(.38,.62,q.r));
 g*=mix(vec3(.88,.96,.9),vec3(1.1,1.05,.94),smoothstep(.2,.8,q.g));
 vec3 e=mix(T(2.,W/360.),T(2.,R/520.),smoothstep(.4,.6,q.b));float dm=smoothstep(.0,.22,dry*1.25-q2.r*.6-q.a*.4);g=mix(g,e*vec3(1.,.97,.9),dm);
 float lev=water*.36,d=lev-n,dw=abs(d)*fwidth(W.x)/max(length(vec2(dFdx(n),dFdy(n))),1e-5);g*=1.-.2*smoothstep(13.,.0,dw)*step(.005,lev)*(1.-dm*.5);
 float sn=smoothstep(.0,.16,depth*1.3-q2.g*.55-q2.r*.25);vec3 S=mix(T(1.,W/420.),T(1.,R/600.),.4);g=mix(g,S*vec3(.97,.99,1.02),sn*(1.-smoothstep(-.02,.0,d)*(1.-ice)));
 if(lev>.004){float m=smoothstep(.0,.008,d);vec2 f=vec2(tm*.012,tm*.008);vec3 w=mix(T(3.,W/300.+f),T(3.,R/210.-f.yx),.45);w=mix(w*vec3(.8,.95,1.02),w*vec3(.5,.72,.86),smoothstep(.0,.13,d));
  float cr=1.-smoothstep(.45,.68,T(2.,W/300.).r);vec3 I=mix(vec3(.8,.91,.97),vec3(.9,.97,1.),q2.b)+cr*.16;I=mix(I,vec3(.97,.99,1.),sn*.35);w=mix(w,I,ice*.92);
  if(rain>.05){vec2 c=floor(W/24.);for(int i=0;i<2;i++){vec2 k=c+float(i)*17.;float r=h21(k),p=fract(tm*(1.1+r*.5)+r*9.);vec2 a=(c+.3+.4*vec2(h21(k+3.),h21(k+7.)))*24.;float l=length((W-a)*vec2(1,1.5));w+=(1.-ice)*rain*.3*smoothstep(1.3,.2,abs(l-p*10.))*(1.-p);}}
  w=mix(w,vec3(.96,1.,1.),smoothstep(2.2,.0,abs(dw-4.5+1.6*sin(tm*1.6+n*80.)))*.55*(1.-ice));
  for(int i=0;i<6;i++){float l=length(W-zap[i].xy);if(zap[i].z!=0.&&l<135.){float a=abs(zap[i].z);vec3 c=zap[i].z>0.?vec3(1.,.96,.62):vec3(.95,.97,1.);float vn=texture(nz,W/60.+tm*3.).r;w=mix(w,c,clamp(a*(zap[i].z>0.?.42+.2*sin(tm*16.):smoothstep(.1,.0,abs(vn-.5))*1.5+.45)*(1.-.4*l/135.),0.,1.));}}
  g=mix(g,w,m);g=mix(g,vec3(.1,.22,.3),smoothstep(2.6,.4,dw)*.5);}
 float cs=texture(nz,(W-wind*tm)/1500.).g;g*=1.-.16*sun*smoothstep(.5,.62,cs);
 o=vec4(g,1);}`;
const VSP=`#version 300 es
in vec2 p,u;in vec4 a,b;uniform vec2 s,t;out vec2 v;out vec4 A,B;void main(){v=u;A=a;B=b;gl_Position=vec4((p.x-t.x)*s.x-1.,1.-(p.y-t.y)*s.y,0,1);}`;
const FSP=`#version 300 es
precision mediump float;in vec2 v;in vec4 A,B;out vec4 o;uniform sampler2D tx;
void main(){vec4 c=texture(tx,v);if(c.a<.004)discard;vec3 q=c.rgb/c.a;float l=dot(q,vec3(.3,.5,.2));
 q=mix(q,vec3(.93,.97,1.)*(.72+.34*l),B.r*smoothstep(.1,.5,l+B.a*.6-.3));q=mix(q*A.rgb,vec3(1),B.g);o=vec4(q,1)*(c.a*A.a);o.a*=1.-B.b;}`;
const VSC=`#version 300 es
in vec2 p;in vec4 a;uniform vec2 s,t;out vec4 A;void main(){A=a;gl_Position=vec4((p.x-t.x)*s.x-1.,1.-(p.y-t.y)*s.y,0,1);}`;
const FSC=`#version 300 es
precision mediump float;in vec4 A;out vec4 o;void main(){o=A;}`;
const FLI=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec2 t,z;uniform vec3 amb;uniform vec4 L[12];uniform int n;uniform vec3 eye;
void main(){vec2 W=t+vec2(v.x,1.-v.y)*z;vec3 c=amb;for(int i=0;i<n;i++){float d=length((W-L[i].xy)*vec2(1,1.25))/L[i].z;float k=exp(-d*d*2.2)*abs(L[i].w);c+=(L[i].w>0.?vec3(1.,.84,.62):vec3(.9,.92,1.))*k;}
 o=vec4(min(c,vec3(1)),1);}`;
const FFO=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec2 t,z,pl,drift;uniform vec4 L[12];uniform int n;uniform sampler2D nz;uniform vec3 col,eye;uniform float den,hole,tm,cold,hot,low,hit,fl,eyeA;
void main(){vec2 W=t+vec2(v.x,1.-v.y)*z;vec2 q=W/620.-drift;float a=texture(nz,q).r*.55+texture(nz,q*2.3+.3-drift*.7).g*.3+texture(nz,q*5.+.1).b*.15;
 float d=length((W-pl)*vec2(1,1.1)),k=smoothstep(hole*.62,hole*1.55,d+(a-.5)*hole*.6);for(int i=0;i<n;i++){float l=length(W-L[i].xy)/L[i].z;k*=1.-.72*exp(-l*l*2.4)*min(1.,abs(L[i].w)*1.4);}
 float f=clamp(den*k*(.8+.5*a),0.,.985);vec3 c=col*(.94+.14*a);
 if(eyeA>0.){vec2 e=W-eye.xy;float r=length(e),an=atan(e.y,e.x);float s=texture(nz,vec2(an*.95-r*.0035+tm*.16,r/420.)).r*.6+texture(nz,vec2(an*1.9-r*.007+tm*.3,r/170.)).g*.4;float w=smoothstep(eye.z-6.,eye.z+90.,r+(s-.5)*46.);float g=w*eyeA*(.52+.5*s);f=max(f,clamp(g,0.,.93));c=mix(c,mix(vec3(.3,.38,.46),vec3(.72,.79,.84),s),w);c=mix(c,vec3(1.),smoothstep(9.,0.,abs(r-eye.z))*.6);f=max(f,smoothstep(7.,0.,abs(r-eye.z))*.55*eyeA);}
 vec2 e=min(v,1.-v)*z/max(z.x,z.y);float m=min(e.x,e.y)+(texture(nz,v*z/260.).r-.5)*.07;
 float i1=smoothstep(.17*cold,.0,m)*min(1.,cold*1.6);c=mix(c*f,vec3(.93,.98,1.)*i1+c*f*(1.-i1),step(.001,i1));f=max(f,i1);
 vec3 P=f>c.r?c:c;vec3 O=P;float al=f;if(i1<=0.)O=c;
 float i2=smoothstep(.2,.0,m)*hot*.75;O=mix(O,vec3(1.,.55,.2),i2);al=mix(al,1.,i2);float i3=smoothstep(.16,.0,m)*max(low*(.45+.25*sin(tm*6.)),hit*.8);O=mix(O,vec3(.72,.08,.05),i3);al=mix(al,1.,i3);
 float g=texture(nz,v*z/190.).a;O+=vec3((g-.5)*.05);o=vec4(mix(O,vec3(1),fl),mix(al,1.,fl));o.rgb=max(o.rgb,0.);}`;

export function makeView(cv){
  const gl=cv.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const prog=(v,f,at)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));at.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k.replace('[0]','')]=gl.getUniformLocation(p,k)}return{p,u}};
  const Pgr=prog(VQ,FGR,['p']),Psp=prog(VSP,FSP,['p','u','a','b']),Pc=prog(VSC,FSC,['p','a']),Pli=prog(VQ,FLI,['p']),Pfo=prog(VQ,FFO,['p']);
  const buf=n=>{const a=new ArrayBuffer(n);return{f:new Float32Array(a),u:new Uint32Array(a),b:gl.createBuffer(),n:0}};
  const vao=(b,st,at)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);at.forEach(([n,t,m,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,m,st,o)});return v};
  const quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const Vq=vao(quad,8,[[2,gl.FLOAT,false,0]]);
  const S=buf(24*6*1600),C=buf(12*3*16000),Vs=vao(S.b,24,[[2,gl.FLOAT,false,0],[2,gl.FLOAT,false,8],[4,gl.UNSIGNED_BYTE,true,16],[4,gl.UNSIGNED_BYTE,true,20]]),Vc=vao(C.b,12,[[2,gl.FLOAT,false,0],[4,gl.UNSIGNED_BYTE,true,8]]);gl.bindVertexArray(null);
  const par=(t,w,mn,mg=gl.LINEAR)=>{gl.texParameteri(t,gl.TEXTURE_WRAP_S,w);gl.texParameteri(t,gl.TEXTURE_WRAP_T,w);gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,mn);gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,mg)};
  const nz=(()=>{const N=256,o=new Uint8Array(N*N*4),r=rng(11);const oct=f=>{const g=Array.from({length:f*f},()=>r());return(x,y)=>{const X=x*f/N,Y=y*f/N,i=X|0,j=Y|0,a=X-i,b=Y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),G=(p,q)=>g[(q%f)*f+p%f];return(G(i,j)*(1-u)+G(i+1,j)*u)*(1-v)+(G(i,j+1)*(1-u)+G(i+1,j+1)*u)*v}};
    for(let c=0;c<4;c++){const L=(c===3?[32,64,128,256]:[4,8,16,32,64]).map(oct),A=c===3?[.2,.25,.3,.25]:[.42,.27,.16,.1,.05];for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;for(let k=0;k<L.length;k++)v+=A[k]*L[k](x,y);o[(y*N+x)*4+c]=clamp((v-.5)*1.5+.5,0,1)*255}}
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,o);par(gl.TEXTURE_2D,gl.REPEAT,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);return t})();
  const low=gl.createTexture();let atlas,ground,lowSeed=null;
  const V={gl,ready:false,w:0,h:0,q:1,shake:0,fl:0,hit:0,hs:0,x:0,y:0};
  V.load=async base=>{const im=async f=>{const r=await fetch(base+f);if(!r.ok)throw Error(f);const b=await r.blob();return createImageBitmap(b)};const[a,g]=await Promise.all([im('atlas.webp'),im('ground.webp')]);
    atlas=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,atlas);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,a);par(gl.TEXTURE_2D,gl.CLAMP_TO_EDGE,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    ground=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,ground);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,8,gl.RGBA8,512,512,4);const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');for(let k=0;k<4;k++){x.drawImage(g,0,-512*k);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,k,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,c)}par(gl.TEXTURE_2D_ARRAY,gl.REPEAT,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);V.ready=true};
  V.size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2)*V.q,w=Math.max(2,Math.round(r.width*d)),h=Math.max(2,Math.round(r.height*d));if(w!==cv.width||h!==cv.height){cv.width=w;cv.height=h}V.w=w;V.h=h;V.cw=r.width;V.ch=r.height;const as=r.width/r.height;V.U=clamp(Math.sqrt(345000*as)*(as>1?1.14:1),370,960);V.H=V.U/as};
  const rgba=(c,a=1)=>(clamp(c[0],0,1)*255|0)|(clamp(c[1],0,1)*255|0)<<8|(clamp(c[2],0,1)*255|0)<<16|(clamp(a,0,1)*255|0)<<24>>>0,pre=(c,a,add=0)=>rgba([c[0]*a,c[1]*a,c[2]*a],a*(1-add));
  let sx,sy,tx,ty;
  const use=p=>{gl.useProgram(p.p);gl.uniform2f(p.u.s,sx,sy);gl.uniform2f(p.u.t,tx,ty)};
  const fS=()=>{if(!S.n)return;use(Psp);gl.bindTexture(gl.TEXTURE_2D,atlas);gl.bindVertexArray(Vs);gl.bindBuffer(gl.ARRAY_BUFFER,S.b);gl.bufferData(gl.ARRAY_BUFFER,S.f.subarray(0,S.n*6),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,S.n);S.n=0};
  const fC=()=>{if(!C.n)return;use(Pc);gl.bindVertexArray(Vc);gl.bindBuffer(gl.ARRAY_BUFFER,C.b);gl.bufferData(gl.ARRAY_BUFFER,C.f.subarray(0,C.n*3),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,C.n);C.n=0};
  const sv=(x,y,u,v,a,b)=>{const i=S.n*6;S.f[i]=x;S.f[i+1]=y;S.f[i+2]=u;S.f[i+3]=v;S.u[i+4]=a;S.u[i+5]=b;S.n++};
  const W1=rgba([1,1,1]);
  // 조각: 밑변 가운데가 (x,y). o: flip, rot, sk(윗변이 옆으로 밀린 만큼), hs(높이 배율), a(색), b([눈, 번쩍임, 더하기])
  const spr=(n,x,y,w,o={})=>{const f=ATLAS.f[n];if(!f||S.n>9500)return;if(C.n)fC();const h=w*f[3]/f[2]*(o.hs||1);let u0=f[0]/ATLAS.w,u1=(f[0]+f[2])/ATLAS.w;const v0=f[1]/ATLAS.h,v1=(f[1]+f[3])/ATLAS.h;if(o.flip)[u0,u1]=[u1,u0];const a=o.a??W1,b=o.b||[0,0,0],bt=rgba([b[0],b[1],b[2]],1),bb=rgba([b[0],b[1],b[2]],0);let P;
    if(o.rot!==undefined){const c=Math.cos(o.rot),s=Math.sin(o.rot),q=(X,Y)=>[x+X*c-Y*s,y+X*s+Y*c];P=[q(-w/2,h/2),q(w/2,h/2),q(w/2,-h/2),q(-w/2,-h/2)]}else{const k=o.sk||0;P=[[x-w/2,y],[x+w/2,y],[x+w/2+k,y-h],[x-w/2+k,y-h]]}
    sv(...P[0],u0,v1,a,bb);sv(...P[1],u1,v1,a,bb);sv(...P[2],u1,v0,a,bt);sv(...P[0],u0,v1,a,bb);sv(...P[2],u1,v0,a,bt);sv(...P[3],u0,v0,a,bt)};
  const cx=(x,y,c)=>{const i=C.n*3;C.f[i]=x;C.f[i+1]=y;C.u[i+2]=c;C.n++};
  const tri=(ax,ay,bx,by,x,y,c,d=c,e=c)=>{if(C.n>47000)return;if(S.n)fS();cx(ax,ay,c);cx(bx,by,d);cx(x,y,e)};
  const line=(x0,y0,x1,y1,w0,w1,c,d=c)=>{let dx=x1-x0,dy=y1-y0;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;tri(x0-dy*w0,y0+dx*w0,x0+dy*w0,y0-dx*w0,x1-dy*w1,y1+dx*w1,c,c,d);tri(x0+dy*w0,y0-dx*w0,x1-dy*w1,y1+dx*w1,x1+dy*w1,y1-dx*w1,c,d,d)};
  const disc=(x,y,r,c,c2=c,n=18,e=1)=>{for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;tri(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r*e,x+Math.cos(b)*r,y+Math.sin(b)*r*e,c,c2,c2)}};
  const ring=(x,y,r,w,c,n=30,e=1,c2=c)=>{for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,A=[Math.cos(a),Math.sin(a)*e],B=[Math.cos(b),Math.sin(b)*e],q=r-w;tri(x+A[0]*r,y+A[1]*r,x+B[0]*r,y+B[1]*r,x+A[0]*q,y+A[1]*q,c,c,c2);tri(x+B[0]*r,y+B[1]*r,x+A[0]*q,y+A[1]*q,x+B[0]*q,y+B[1]*q,c,c2,c2)}};
  const band=(x,y,ux,uy,l0,l1,c0,c1,a,b=a)=>{const P=(l,c)=>[x+ux*l-uy*c,y+uy*l+ux*c],A=P(l0,c0),B=P(l0,c1),D=P(l1,c0),E=P(l1,c1);tri(...A,...B,...D,a,a,b);tri(...B,...D,...E,a,b,b)};
  const soft=(m,l0,l1,w,c,a)=>{const n=12,e=i=>w*(.9+.16*hash(i*3.3+m.x));for(let i=0;i<n;i++){const A=mix(l0,l1,i/n),B=mix(l0,l1,(i+1)/n),P=(l,q)=>[m.x+m.ux*l-m.uy*q,m.y+m.uy*l+m.ux*q],k=pre(c,a),z=pre(c,0);for(const d of[-1,1]){const p=P(A,0),q=P(B,0),r=P(A,d*e(i)),t=P(B,d*e(i+1)),u=P(A,d*(e(i)+16)),v=P(B,d*(e(i+1)+16));tri(...p,...q,...r,k);tri(...q,...r,...t,k);tri(...r,...t,...u,k,k,z);tri(...t,...u,...v,k,z,z)}}};
  Object.assign(V,{toScreen:(x,y)=>[(x-V.tx)/V.U*V.cw,(y-V.ty)/V.H*V.ch]});
  // 알갱이
  const sp=[];V.spark=(x,y,vx,vy,l,c,r,o={})=>{if(sp.length<420)sp.push({x,y,vx,vy,l,L:l,c,r,...o})};
  const foot=[],scarf=Array.from({length:9},()=>[0,0]);let fd=0;const falls=[];V.fall=(x,y)=>falls.push({x,y,t:0});
  V.reset=s=>{sp.length=foot.length=falls.length=0;V.x=s.x;V.y=s.y;for(const p of scarf){p[0]=s.x;p[1]=s.y-26}V.bolts=[]};
  V.bolts=[];V.bolt=(x,y)=>{const P=[[x,y]];let X=x,Y=y;for(let i=0;i<14;i++){X+=(Math.random()-.5)*44;Y-=38+Math.random()*24;P.push([X,Y])}V.bolts.push({P,t:.34,br:[3+(Math.random()*4|0),6+(Math.random()*4|0)],s:Math.random()*99})};

  // ── 한 장면
  V.draw=(W,s,o)=>{const{dt,tm,still}=o;
    if(lowSeed!==W.seed){lowSeed=W.seed;gl.bindTexture(gl.TEXTURE_2D,low);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,NN,NN,0,gl.RED,gl.UNSIGNED_BYTE,W.low);par(gl.TEXTURE_2D,gl.REPEAT,gl.LINEAR);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4)}
    const U=V.U,H=V.H,k=1-Math.exp(-dt*7);V.x+=(s.x+s.vx*.16-V.x)*k;V.y+=(s.y+s.vy*.16-V.y)*k;V.shake*=Math.exp(-dt*7);V.fl*=Math.exp(-dt*9);V.hit*=Math.exp(-dt*3.4);
    const qx=still?0:(Math.random()-.5)*V.shake,qy=still?0:(Math.random()-.5)*V.shake;tx=V.x-U/2+qx;ty=V.y-H*.52+qy;V.tx=tx;V.ty=ty;sx=2/U;sy=2/H;const px=U/V.w,cxm=V.x,cym=V.y;
    gl.viewport(0,0,V.w,V.h);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    // 땅
    const u=Pgr.u;gl.useProgram(Pgr.p);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,low);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D_ARRAY,ground);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,nz);gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(u.low,1);gl.uniform1i(u.gr,2);gl.uniform1i(u.nz,3);gl.uniform2f(u.t,tx,ty);gl.uniform2f(u.z,U,H);gl.uniform1f(u.water,s.water);gl.uniform1f(u.ice,ss(.25,.75,s.ice));gl.uniform1f(u.depth,s.depth);V.dr=(V.dr||0)+(Math.max(s.dry||0,ss(.2,1,s.temp)*.55,(s.dust||0)*.5)-(V.dr||0))*Math.min(1,dt*.5);gl.uniform1f(u.dry,V.dr);gl.uniform1f(u.tm,tm%600);gl.uniform1f(u.rain,s.rain);const sun=clamp(1-s.dark*3.5,0,1);gl.uniform1f(u.sun,sun);gl.uniform2f(u.wind,s.wx*.35+8,s.wy*.35+5);
    const zp=[];if(s.ice<.5)for(const h of s.hz)if(h.k==='bolt'&&h.wet&&zp.length<18)zp.push(h.x,h.y,h.done?-clamp((h.t+.35)*3,0,1):clamp(1-h.t/h.T,.05,1));while(zp.length<18)zp.push(0,0,0);gl.uniform3fv(u.zap,zp);gl.bindVertexArray(Vq);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    const see=(x,y,m=90)=>x>tx-m&&x<tx+U+m&&y>ty-m&&y<ty+H+m*1.6,L=[],light=(x,y,r,a)=>{if(L.length<48)L.push(x,y,r,a)},pul=.5+.5*Math.sin(tm*9);
    // 땅에 붙은 것
    for(const b of s.burnt)if(see(b.x,b.y)){const a=Math.min(1,b.t/4)*.62;disc(b.x+hash(b.y)*16-8,b.y+hash(b.x)*16-8,30+hash(b.x+b.y)*24,pre([.16,.12,.1],a*.8),pre([.16,.12,.1],0),12,.85)}
    for(const m of s.mud){const a=.62*Math.min(1,m.t/2);soft(m,-460,460,m.w,[.38,.27,.17],a)}
    for(const f of foot){f.t-=dt;disc(f.x,f.y,3.4,pre([.42,.54,.68],.42*Math.min(1,f.t/2)),pre([.42,.54,.68],.1),7,.7)}while(foot.length&&foot[0].t<=0)foot.shift();
    for(const c of s.clouds){disc(c.x,c.y,c.a*.86,pre([.08,.2,.36],.5),pre([.08,.2,.36],.42),30,c.b/c.a);ring(c.x,c.y,c.a*1.14,c.a*.28,pre([.08,.2,.36],0),30,c.b/c.a,pre([.08,.2,.36],.42))}
    for(const f of s.fires)if(see(f.x,f.y,120)){const a=Math.min(1,f.t/2);ring(f.x,f.y,66,2,pre([1,.72,.36],.5*a),36,.86);disc(f.x,f.y,66,pre([1,.66,.3],.3*a,.5),pre([1,.66,.3],.06*a,.5),24,.86);light(f.x,f.y-8,170,a*(.85+.1*Math.sin(tm*13)))}
    const wt=[.99,.97,.84],dg=[1,.42,.2];
    for(const h of s.hz){
      if(h.k==='bolt'&&!h.done&&see(h.x,h.y)){const k=1-h.t/h.T,a=.35+.65*k;disc(h.x,h.y,h.r+4,pre([1,.95,.6],.14+.34*k,.4),pre([1,.9,.45],.12+.2*k,.3),20,.8);ring(h.x,h.y,h.r+4,2.4,pre(mx(wt,dg,k),a),30,.8);ring(h.x,h.y,(h.r+4)*(1+2.1*(1-k)),1.6,pre([1,.98,.8],.25+.6*k),30,.8);light(h.x,h.y,60+20*k,-(.08+.26*k));if(Math.random()<k*.5)V.spark(h.x+(Math.random()-.5)*h.r,h.y,0,-40-Math.random()*70,.3,[1,.96,.7],1,{z:1})}
      else if(h.k==='hail'&&!h.done&&see(h.x,h.y)){const k=1-h.t/h.T;disc(h.x,h.y,h.r*(.3+.7*k),pre([.06,.12,.24],.18+.4*k),pre([.06,.12,.24],.1+.34*k),16,.72);ring(h.x,h.y,h.r+2,1.5,pre(mx(wt,dg,k),.3+.6*k),22,.72)}
      else if(h.k==='fire'&&see(h.x,h.y)){const g=h.arm>0?.5:1;disc(h.x,h.y+2,h.r*1.7,pre([1,.45,.1],.38*g,.6),pre([1,.4,.1],0),14,.8);if(h.arm<0&&L.length<40&&hash(h.x)<.4)light(h.x,h.y,90,.5)}
      else if(h.k==='lamp'){ring(h.x,h.y,30+3*pul,2,pre([1,.84,.5],.7),26,.8);light(h.x,h.y-20,135,1)}
      else if(h.k==='crack'){const op=h.t<=0,k=op?clamp(-h.t/.07,0,1)*clamp((h.t+1.1)/.5,0,1):0,a=1-Math.max(0,h.t)/h.T,n=18,ca=Math.cos(h.a),sa=Math.sin(h.a),J=i=>{const l=(i/n*2-1)*h.L,c=(hash(h.sd+i*3)-.5)*12;return[h.x+ca*l-sa*c,h.y+sa*l+ca*c]};if(!op)band(h.x,h.y,ca,sa,-h.L,h.L,-12,12,pre(dg,.1+.24*a));for(let i=0;i<n;i++){const A=J(i),B=J(i+1),f=1-Math.abs((i+.5)/n*2-1)**3;if(op){line(...A,...B,13*k*f+1,13*k*f+1,pre([.95,.78,.5],.9*k));line(...A,...B,10*k*f,10*k*f,pre([.16,.08,.05],k))}else line(...A,...B,1+1.4*a,1+1.4*a,pre([.3,.14,.06],.4+.6*a))}}
      else if(h.k==='lane'){const a=1-Math.max(0,h.t)/h.T;if(h.t>0){band(h.x,h.y,h.ux,h.uy,-700,700,-h.w,h.w,pre([.5,.3,.12],.14+.26*a));for(const c of[-h.w,h.w])band(h.x,h.y,h.ux,h.uy,-700,700,c-1.4,c+1.4,pre(mx([.9,.7,.4],dg,a),.5+.5*a));for(let i=-6;i<7;i++){const l=i*100+(tm*260)%100;for(const g of[-1,1]){const P=(l,c)=>[h.x+h.ux*l-h.uy*c,h.y+h.uy*l+h.ux*c];line(...P(l,0),...P(l-20,g*22),2.4,2.4,pre([1,.86,.6],.3+.5*a))}}}else{const f=h.go-430;soft(h,Math.max(-800,f-650),f,h.w,[.4,.28,.17],.92)}}
      else if(h.k==='wave'&&h.m!=='tsunami'){const w=h.m==='water',c=w?[.34,.62,.78]:[.86,.95,1];for(let q=-14;q<14;q++){const a=q*32,g=h.gw&&(Math.abs(a+16-h.g)<h.gw||h.g2!=null&&Math.abs(a+16-h.g2)<h.gw);if(g)continue;band(h.x,h.y,h.ux,h.uy,-110,8,a,a+32,pre(c,0),pre(c,w?.85:.8));band(h.x,h.y,h.ux,h.uy,2,11,a,a+32,pre([1,1,1],.9),pre([1,1,1],.1))}if(h.gw)for(const g of[h.g,h.g2])if(g!=null)for(const e of[-h.gw,h.gw])band(h.x,h.y,h.ux,h.uy,-20,26,g+e-1.2,g+e+1.2,pre([1,.98,.8],.6))}
      else if(h.k==='wave'){band(h.x,h.y,h.ux,h.uy,-1400,-90,-900,900,pre([.16,.36,.5],.93),pre([.26,.52,.66],.93));band(h.x,h.y,h.ux,h.uy,-90,14,-900,900,pre([.26,.52,.66],.93),pre([.62,.84,.92],.95));band(h.x,h.y,h.ux,h.uy,14,170,-900,900,pre([.1,.2,.3],.4),pre([.1,.2,.3],0))}
      else if(h.k==='deb'&&h.hold>0)for(const q of[0,.33,.66]){const f=(tm*1.6+q)%1;ring(h.x+h.vx*.55,h.y+h.vy*.55,12+52*f,2.4,pre([1,.55,.3],.9*(1-f)),26,.85)}
      else if(h.k==='puff'&&h.t>0){const k=1-h.t/h.T;ring(s.x,s.y,34+150*(1-k),3,pre([.72,.46,.2],.3+.6*k),40,.85)}
      else if(h.k==='tor'){const a=h.g||0;disc(h.x,h.y,140,pre([.25,.3,.36],.3*a),pre([.25,.3,.36],0),26,.8);ring(h.x,h.y,34,2,pre(dg,.7*a),26,.8);for(let i=0;i<14;i++){const q=tm*(3+i%3)+i*2.1,r=40+((i*37+tm*-60)%110+110)%110,x=h.x+Math.cos(q)*r,y=h.y+Math.sin(q)*r*.8;line(x,y,x+Math.sin(q)*-16,y+Math.cos(q)*13,1.3,.2,pre([1,1,1],.5*a),pre([1,1,1],0))}}}
    if(s.high){const q=s.high;if(!q.done){ring(q.x,q.y,q.R+4+5*pul,3,pre([1,.95,.6],.9),44,.86);disc(q.x,q.y,q.R,pre([1,.95,.7],.16),pre([1,.95,.7],.3),30,.86)}}
    for(const m of s.rods)ring(m.x,m.y,15,1,pre([.9,.55,.3],.5),18,.8);
    // 그림자와 서 있는 것: 아래에 있는 것이 앞에 온다
    const Z=[],sd=sun*.3+.07,shA=rgba([0,0,0],sd+(s.temp>.3?.14*clamp(s.temp,0,1):0)),am=1,snow=ss(.12,.75,s.depth);
    for(let j=Math.floor((ty-60)/260);j<=Math.floor((ty+H+170)/260);j++)for(let i=Math.floor((tx-90)/260);i<=Math.floor((tx+U+90)/260);i++)for(const p of W.cell(i,j)){if(p.down===2)continue;
      if(p.k==='rock'){const w=p.r*2.75;spr('ro'+p.v,p.x+4,p.y+p.r*.72,w,{hs:.55,sk:w*.34,a:shA});Z.push([p.y+p.r*.55,()=>spr('ro'+p.v,p.x,p.y+p.r*.74,w,{b:[snow*.95,0,0]})])}
      else if(p.k==='tree'){if(p.down)Z.push([p.y,()=>spr('stump',p.x,p.y+9,46,{b:[snow,0,0]})]);else{const w=p.c*2.15*(p.v>1?.86:1),sw=(Math.sin(tm*1.3+p.x)*1.5+s.wx*.075+Math.sin(tm*5+p.y)*s.gw*2.4),n='tr'+p.v,hid=s.y<p.y&&s.y>p.y-w*1.15&&Math.abs(s.x-p.x)<w*.42;p.f=(p.f??1)+((hid?.4:1)-(p.f??1))*Math.min(1,dt*9);spr(n,p.x+3,p.y+10,w,{hs:.5,sk:w*.42+sw,a:shA});Z.push([p.y,()=>spr(n,p.x,p.y+10,w,{sk:sw,a:rgba([1,1,1],p.f),b:[snow*.9,0,0]})])}}
      else{const t=hash(p.x),w=t<.4?40:34,sw=s.wx*.05+Math.sin(tm*3+p.x)*(.6+s.gw*1.6);Z.push([p.y,()=>spr(t<.35?'bu0':t<.55?'bu1':'tuft',p.x,p.y+8,t<.55?w+8:w-4,{sk:sw,b:[snow,0,0]})])}}
    for(const f of s.fires)Z.push([f.y,()=>{spr('camp',f.x,f.y+13,42);if(f.t>.5){const g=Math.min(1,f.t/2);spr('fl'+((tm*9|0)%2),f.x,f.y+2,24*g,{hs:1+.16*Math.sin(tm*17),sk:s.wx*.1+Math.sin(tm*11)*2,flip:(tm*6|0)%2,b:[0,0,.35]})}}]);
    for(const r of s.rods)Z.push([r.y,()=>spr('rod',r.x,r.y+8,20)]);
    if(s.high)Z.push([s.high.y-22,()=>spr('mound',s.high.x,s.high.y+42,132,{b:[snow*.6,0,0]})]);
    for(const p of s.pk)if(p.t>=0&&see(p.x,p.y,20))Z.push([p.y,()=>{const b=Math.sin(tm*5+p.x)*2;if(p.k==='o'){const r=(p.t>7?(tm*12|0)%2:1)*(3.5+.6*Math.sin(tm*8+p.x));disc(p.x,p.y-4+b,r*2.9,pre([1,.9,.45],.5,.7),pre([1,.8,.3],0),10);disc(p.x,p.y-4+b,r,pre([1,.99,.86],1),pre([1,.8,.25],1),8)}else{disc(p.x,p.y+2,18,pre([1,.96,.8],.55,.5),pre([1,.9,.6],0),14);ring(p.x,p.y+2,17+2*pul,1.4,pre([1,1,.9],.8),20,.8);spr(p.k,p.x,p.y+5+b,p.k==='tea'?27:20)}}]);
    for(const h of s.hz){
      if(h.k==='lamp')Z.push([h.y,()=>{spr('lamp',h.x+6,h.y+10,38);disc(h.x-2,h.y-18,26,pre([1,.86,.5],.5,.8),pre([1,.8,.4],0),14)}]);
      else if(h.k==='fire'&&see(h.x,h.y))Z.push([h.y+4,()=>{const a=h.arm>0?.42:Math.min(1,h.t/.5+.15),w=h.r*(1.5+.16*Math.sin(tm*14+h.x))*(h.arm>0?.7:1);spr(hash(h.x+h.y)<.5?'fl0':'fl1',h.x,h.y+9,w*1.15,{flip:(tm*7+h.x|0)%2,sk:s.wx*.09+Math.sin(tm*10+h.y)*3,hs:1+.15*Math.sin(tm*19+h.y),a:rgba([1,1,1],a),b:[0,0,.3]})}]);
      else if(h.k==='deb'&&!(h.hold>0)&&see(h.x,h.y))Z.push([h.y+6,()=>{const n=['plank','branch','bucket','tile'],m=h.sz===1?'log':h.sz===0?n[h.v]:h.sz===2?'ball':h.sz===3?'weed':h.sz===4?'log':'stone',w=h.r*(h.sz===0?3:2.6),fly=h.sz<2?12+4*Math.sin(tm*6+h.a):3;disc(h.x+2,h.y+h.r*.6+3,h.r*1.1,pre([.04,.08,.14],.34),pre([.04,.08,.14],.12),12,.5);const v=Math.hypot(h.vx,h.vy)||1;for(const q of[-.5,.5])line(h.x-h.vy/v*h.r*q,h.y-fly+h.vx/v*h.r*q,h.x-h.vx/v*46-h.vy/v*h.r*q,h.y-fly-h.vy/v*46+h.vx/v*h.r*q,1.1,.1,pre([1,1,1],.6),pre([1,1,1],0));spr(m,h.x,h.y-fly,w,{rot:h.sz===4?h.a*.3:h.a})}]);
      else if(h.k==='tor')Z.push([h.y+8,()=>{const a=(h.g||0)*.94,q=tm*9+h.ph;spr('tor',h.x+Math.sin(q*.4)*4,h.y+12,172,{sk:Math.sin(q*.33)*14,flip:(tm*5|0)%2,a:rgba([1,1,1],a)});for(let i=0;i<5;i++){const e=q*.7+i*1.26,r=48+i*7;spr(['plank','branch','tile','bucket','branch'][i],h.x+Math.cos(e)*r,h.y-30-i*17+Math.sin(e)*r*.35,13,{rot:e*2,a:rgba([1,1,1],a)})}}]);
      else if(h.k==='lane'&&h.t<=0){const f=h.go-430;for(let i=0;i<26;i++){const l=f-hash(i*3+h.x)*hash(i*5)*620,c=(hash(i*7+h.y)*2-1)*(h.w-8),x=h.x+h.ux*l-h.uy*c,y=h.y+h.uy*l+h.ux*c;if(see(x,y,40))Z.push([y+6,()=>spr(i%5?'stone':'log',x,y-Math.abs(Math.sin(tm*12+i))*9,18+hash(i)*24,{rot:tm*9+i})])}for(let i=0;i<5;i++){const c=(i/4*2-1)*h.w,x=h.x+h.ux*(f+12)-h.uy*c,y=h.y+h.uy*(f+12)+h.ux*c;if(see(x,y,60))Z.push([y+10,()=>spr('dust',x,y+16,62+10*Math.sin(tm*20+i),{flip:i%2})])}}
      else if(h.k==='wave'){const T=h.m==='tsunami',st=T?64:36,N=T?13:12;for(let q=-N;q<=N;q++){const c=q*st+hash(q)*8;if(h.gw&&(Math.abs(c-h.g)<h.gw-8||h.g2!=null&&Math.abs(c-h.g2)<h.gw-8))continue;const x=h.x-h.uy*c,y=h.y+h.ux*c;if(see(x,y,90))Z.push([y+4,()=>{const b=Math.sin(tm*9+q*1.7);h.m==='frost'?spr(q%2?'ice':'puff',x,y+10,q%2?22:46,{rot:undefined,hs:1+.1*b}):spr('splash',x,y+14,(T?118:58)+b*6,{flip:q%2,hs:(T?1.35:1)+.1*b})}])}}}
    for(const h of falls){h.t+=dt;if(h.t<.6)Z.push([h.y,()=>spr('tr0',h.x,h.y+10,90,{sk:h.t*190,hs:1-h.t,a:rgba([1,1,1],1-h.t/.6)})])}while(falls.length&&falls[0].t>.6)falls.shift();
    // 사람과 목도리. 목도리는 바람이 부는 쪽으로 날린다
    const run=Math.hypot(s.mx,s.my)>.15&&!s.over,back=(s.fy||0)<-.35,fr=run?[1,2,3,2][Math.floor(s.walk*9)%4]:0,bob=run?Math.abs(Math.sin(s.walk*14))*2.2:0,low2=s.puff&&!run?.86:1,roll=s.dash>0,fl=s.fx<0;
    const nx=s.x+(fl?4:-4),ny=s.y-22*low2-bob+(roll?8:0);scarf[0][0]=nx;scarf[0][1]=ny;for(let i=1;i<9;i++){const p=scarf[i],q=scarf[i-1];p[0]+=(s.wx*1.5-s.vx*.35+Math.sin(tm*13+i*.9)*(10+s.gw*26))*dt*(1+i*.1);p[1]+=(s.wy*1.5-s.vy*.35+30+Math.cos(tm*11+i)*(8+s.gw*20))*dt;const dx=p[0]-q[0],dy=p[1]-q[1],l=Math.hypot(dx,dy)||1,m=4.3;if(l>m){p[0]=q[0]+dx/l*m;p[1]=q[1]+dy/l*m}}
    if((fd+=Math.hypot(s.vx,s.vy)*dt)>17){fd=0;if(s.depth>.2&&foot.length<70)foot.push({x:s.x+(foot.length%2?4:-4),y:s.y+7,t:7});if(s.inP===1)for(let i=0;i<4;i++)V.spark(s.x,s.y+6,(Math.random()-.5)*60,-50-Math.random()*40,.35,[.85,.96,1],1.5,{g:260})}
    Z.push([s.y+2,()=>{disc(s.x+1,s.y+7,13,pre([.03,.07,.13],.5),pre([.03,.07,.13],.16),16,.5);const sw2=scarf.map((p,i)=>{const q=scarf[Math.max(0,i-1)],n=scarf[Math.min(8,i+1)],dx=n[0]-q[0],dy=n[1]-q[1],l=Math.hypot(dx,dy)||1,k=Math.sin(tm*(9+s.gw*7)-i*.95)*i*.62;return[p[0]-dy/l*k,p[1]+dx/l*k]});const sc=()=>{for(let i=0;i<8;i++){const a=sw2[i],b=sw2[i+1],w=3-i*.1;line(a[0],a[1],b[0],b[1],w+1,w+.9,pre([.24,.16,.13],1))}for(let i=0;i<8;i++){const a=sw2[i],b=sw2[i+1],w=3-i*.1;line(a[0],a[1],b[0],b[1],w,w-.1,pre(i>6?[.84,.22,.16]:[.98,.94,.84],1))}};
      const hurt=s.inv>.35&&s.dash<=0&&V.hit>.05,bl=s.inv>0&&s.dash<=0&&!s.over&&(tm*16|0)%2?.55:1,ic=s.rime,a=rgba(ic>.05?mx([1,1,1],[.72,.88,1],ic):[1,1,1],bl);if(!back)sc();
      if(roll){const q=1-s.dash/.27;spr(back?'b0':'f0',s.x,s.y-10,31,{rot:(s.dx<0?-1:1)*q*TAU,a})}else if(s.over)spr('f0',s.x,s.y+2,31,{rot:1.45*Math.min(1,(o.dead||0)*4)});else spr((back?'b':'f')+fr,s.x,s.y+9-bob,33*(1+(1-low2)*.5),{flip:fl,hs:low2*(1+bob*.01),a,sk:-s.wx*.03+(run?s.mx*2:0),b:[ic*.8,hurt?.7:0,0]});if(back)sc();
      if(!s.over&&s.hp<s.max-.5){const q=s.hp/s.max;line(s.x-17,s.y+17,s.x+17,s.y+17,3.4,3.4,pre([.05,.12,.2],.75));line(s.x-15.5,s.y+17,s.x-15.5+31*q,s.y+17,2.1,2.1,pre(q<.35?[1,.36,.26]:q<.6?[1,.74,.3]:[.62,.92,.5],1))}
      if(s.g.umb&&s.umb<=0)ring(s.x,s.y-14,26,1.6,pre([.4,.66,1],.5+.2*pul),28);
      if(ic>.15){ring(s.x,s.y-14,23,2.4,pre([.8,.94,1],.35+.6*ic),26)}}]);
    Z.sort((a,b)=>a[0]-b[0]);for(const z of Z)z[1]();
    // 하늘에서 떨어지는 것
    for(const h of s.hz)if(h.k==='hail'&&!h.done&&h.t<.5&&see(h.x,h.y)){const z=h.t*900,x=h.x-s.wx*h.t*.7,y=h.y-z;line(x,y-26,x,y,.2,h.r*.3,pre([1,1,1],0),pre([1,1,1],.5));h.sz===2?spr('ice',x,y+6,h.r*1.5,{rot:2.4}):h.sz===3?spr('branch',x,y,h.r*2,{rot:h.t*7}):spr('hail',x,y+4,h.r*1.7)}
    // 알갱이
    for(let i=sp.length;i--;){const p=sp[i];p.l-=dt;if(p.l<=0){sp.splice(i,1);continue}p.vy+=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const k=p.l/p.L;if(p.leaf){const a=tm*9+p.x*.1;line(p.x-Math.cos(a)*p.r,p.y-Math.sin(a)*p.r*.6,p.x+Math.cos(a)*p.r,p.y+Math.sin(a)*p.r*.6,p.r*.5,p.r*.2,pre(p.c,Math.min(1,k*3)))}else if(p.sm)disc(p.x,p.y,p.r*(1.8-k),pre(p.c,.4*k),pre(p.c,0),10);else disc(p.x,p.y,p.r*(.4+.6*k),pre(p.c,Math.min(1,k*2),p.z?.8:0),pre(p.c,Math.min(1,k*2)*.5,p.z?.8:0),7)}
    for(const b of V.bolts){b.t-=dt;const a=clamp(b.t/.2,0,1),f=(tm*40|0)%2?.7:1;if(a<=0)continue;const dr=(P,w)=>{for(let i=0;i<P.length-1;i++)line(...P[i],...P[i+1],w*3.4,w*3.4,pre([.7,.8,1],.28*a*f,.6));for(let i=0;i<P.length-1;i++)line(...P[i],...P[i+1],w,w,pre([1,1,.96],a))};dr(b.P,2.6);for(const q of b.br){const P=[b.P[q]];for(let i=1;i<5;i++)P.push([P[i-1][0]+(hash(b.s+i+q)-.3)*40*(q%2?1:-1),P[i-1][1]+12+hash(b.s+i*7+q)*22]);dr(P,1.1)}light(b.P[0][0],b.P[0][1],330,-a)}V.bolts=V.bolts.filter(b=>b.t>0);
    if(s.g.lamp||s.dark>.2)light(s.x,s.y-10,165+35*(s.g.lamp||0),.22+.1*(s.g.lamp||0));
    // 비, 눈, 바람결
    const wx=s.wx,wy=s.wy,dens=U*H/345000;
    if(s.rain>.03){const n=s.rain*120*dens|0,f=tm*60|0;for(let i=0;i<n;i++){const x=tx+hash(i*3+f*7)*(U+80)-40,y=ty+hash(i*5+f*13)*(H+60)-30,l=24+hash(i)*22,dx=wx*.15;line(x-dx,y-l,x,y,.2,.75,pre([.86,.94,1],0),pre([.9,.96,1],.5))}for(let i=0;i<n*.4;i++){const q=(tm*3+hash(i))%1,e=(tm*3+hash(i))|0,x=Math.floor((tx)/U)*U+hash(i*9+e)*U,y=Math.floor(ty/H)*H+hash(i*11+e)*H;for(const a of[0,U])for(const b of[0,H])if(see(x+a,y+b,0))ring(x+a,y+b,1+5*q,1,pre([.9,.97,1],.5*(1-q)),8,.6)}}
    if(s.snow>.03||s.temp<-.5){const n=Math.max(s.snow,.25)*150*dens|0;for(let i=0;i<n;i++){const d=.5+hash(i)*1,X=U+60,Y=H+60,x=tx+(((hash(i*3)*X+tm*(wx*1.9*d+Math.sin(i)*14)-tx*d)%X+X)%X)-30,y=ty+(((hash(i*5)*Y+tm*(wy*1.9*d+62*d)-ty*d)%Y+Y)%Y)-30;disc(x,y,(1+1.9*hash(i*7))*d,pre([1,1,1],.92),pre([1,1,1],.5),7)}}
    if(s.gw>.3){const n=s.gw*15*dens|0,w=Math.hypot(wx,wy)||1,ux=wx/w,uy=wy/w;for(let i=0;i<n;i++){const X=U+300,Y=H+300,sp2=420+hash(i)*300,x=tx+(((hash(i*3)*X+tm*ux*sp2-tx)%X+X)%X)-150,y=ty+(((hash(i*5)*Y+tm*uy*sp2-ty)%Y+Y)%Y)-150;if(leeAt(s,W,x,y)>.4)continue;const l=50+hash(i*9)*70,a=.3*Math.min(1,s.gw),c=s.dust>.4?[.86,.66,.4]:[1,1,1];line(x-ux*l,y-uy*l,x,y,.1,1.2,pre(c,0),pre(c,a+.15))}if(Math.random()<s.gw*dt*16&&!(s.snow>.3))V.spark(tx+(ux<0?U:0)*(Math.abs(ux)>.5?1:Math.random())+Math.random()*60,ty+Math.random()*H,wx*3.4,wy*3.4+10,2.2,Math.random()<.5?[.5,.66,.28]:[.8,.6,.28],3.4,{leaf:1})}
    // 가야 할 곳이 화면 밖이면 가장자리에 화살표
    const go=(x,y,c)=>{const m=26,X=clamp(x,tx+m,tx+U-m),Y=clamp(y,ty+m+70,ty+H-m);if(Math.abs(X-x)+Math.abs(Y-y)<14)return;const a=Math.atan2(y-s.y,x-s.x),P=(l,q)=>[X+Math.cos(a+q)*l,Y+Math.sin(a+q)*l];disc(X,Y,17,pre([.05,.14,.24],.72));tri(...P(11+2*pul,0),...P(10,2.5),...P(10,-2.5),pre(c,1))};
    o.arrows=go;if(s.high&&!s.high.done)go(s.high.x,s.high.y,[1,.5,.35]);for(const h of s.hz)if(h.k==='lamp')go(h.x,h.y,[1,.86,.5]);if(s.temp<-.3)for(const f of s.fires)go(f.x,f.y,[1,.62,.25]);for(const p of s.pk)if(p.k!=='o')go(p.x,p.y,p.k==='tea'?[.95,.74,.55]:[.55,.82,1]);if(s.eye&&!s.inEye)go(s.eye.x,s.eye.y,[1,1,1]);
    fS();fC();
    // 어둠과 불빛
    const dk=s.dark,am2=mx(mx([1,1,1],[.5,.58,.8],clamp(dk*1.9,0,1)),s.temp>.2?[1,.93,.8]:[1,1,1],clamp(s.temp,0,.8)),am3=mx(mx(am2,[1,.8,.55],(s.smoke||0)*.45),[.9,.96,1.05],clamp(-s.temp,0,1)*.5),nl=Math.min(12,L.length/4|0),LA=new Float32Array(48);LA.set(L.slice(0,48));
    gl.useProgram(Pli.p);gl.uniform2f(Pli.u.t,tx,ty);gl.uniform2f(Pli.u.z,U,H);gl.uniform3fv(Pli.u.amb,mx(am3,[1,1,1],clamp(V.fl*1.6,0,1)));gl.uniform4fv(Pli.u.L,LA);gl.uniform1i(Pli.u.n,nl);gl.bindVertexArray(Vq);gl.blendFunc(gl.DST_COLOR,gl.ZERO);gl.drawArrays(gl.TRIANGLES,0,3);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    // 안개, 눈보라, 흙먼지, 성에
    const pf=s.hz.find(h=>h.k==='puff'),pq=pf?(pf.t>0?ss(.5,0,pf.t)*.4:ss(-pf.d-.5,-pf.d,pf.t)):0,D=[[s.fog,[.9,.94,.96],128+34*(s.g.lamp||0)],[s.snow*.62,[.88,.93,.98],215+34*(s.g.lamp||0)],[(s.dust||0)*.26+pq*.5,[.95,.8,.53],pq>.05?mix(330,150,pq):330],[(s.smoke||0)*.24,[.55,.47,.42],250],[s.rain*.13,[.6,.7,.8],300]].sort((a,b)=>b[0]-a[0])[0];
    V.dd=(V.dd??0)+(D[0]-(V.dd??0))*Math.min(1,dt*5);V.dh=(V.dh??D[2])+(D[2]-(V.dh??D[2]))*Math.min(1,dt*4);V.dc=mx(V.dc||D[1],D[1],Math.min(1,dt*3));V.cold=(V.cold||0)+(clamp(s.chillBy==='추위'&&s.chill||0,0,4)/4*.9+s.rime*.5-(V.cold||0))*Math.min(1,dt*2.5);V.hot=(V.hot||0)+((s.chill&&(s.chillBy==='더위'||s.chillBy==='목마름')?.75:0)-(V.hot||0))*Math.min(1,dt*3);
    const f=Pfo.u;gl.useProgram(Pfo.p);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(f.nz,3);gl.uniform2f(f.t,tx,ty);gl.uniform2f(f.z,U,H);gl.uniform2f(f.pl,s.x,s.y-10);V.dfx=((V.dfx||0)+(wx*.0016+.006)*dt*(1+pq*6));V.dfy=((V.dfy||0)+(wy*.0016+.003)*dt*(1+pq*6));gl.uniform2f(f.drift,V.dfx,V.dfy);gl.uniform4fv(f.L,LA);gl.uniform1i(f.n,nl);gl.uniform3fv(f.col,mx(V.dc,mx(V.dc,[.2,.25,.34],.55),clamp(dk*1.5,0,.8)));gl.uniform1f(f.den,clamp(V.dd,0,1));gl.uniform1f(f.hole,V.dh);gl.uniform1f(f.tm,tm%900);gl.uniform1f(f.cold,V.cold);gl.uniform1f(f.hot,V.hot);gl.uniform1f(f.low,s.over?0:ss(38,10,s.hp/s.max*100));gl.uniform1f(f.hit,clamp(V.hit,0,1));gl.uniform1f(f.fl,clamp(V.fl,0,.8));V.ea=(V.ea||0)+((s.eye?ss(0,3,s.eye.age):0)-(V.ea||0))*Math.min(1,dt*2);if(s.eye)V.le=s.eye;gl.uniform1f(f.eyeA,V.le&&V.ea>.01?V.ea:0);gl.uniform3f(f.eye,V.le?.x||0,V.le?.y||0,V.le?.R||0);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null)};
  return V}
