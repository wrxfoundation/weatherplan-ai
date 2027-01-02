// 그리는 쪽. 힉스필드로 그린 수채 조각(art/)을 밝기만 쓰고, 색은 해의 높이에 맞춰 여기서 입힌다
import{ATLAS}from'./art.js';
import{clamp,ss,mix,LEG,CEIL,air,rng}from'./core.js';
const hex=h=>[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];
const mx=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],mul=(a,b)=>[a[0]*b[0],a[1]*b[1],a[2]*b[2]];
const hash=n=>{let t=Math.imul(n^0x9e3779b9,0x85ebca6b);t^=t>>>13;t=Math.imul(t,0xc2b2ae35);return((t^t>>>16)>>>0)/4294967296};
// 해의 높이마다 색: [높이, 하늘 위, 가운데, 지평선, 구름 밝은 쪽, 그늘, 먼 산 그늘, 밝은 쪽, 언덕 그늘, 밝은 쪽, 물건에 비치는 빛, 해]
const SKY=[
 [1,'4d9ad0','9fd0e8','fdf0da','ffffff','a6c4e2','86abc9','eef4f5','6f9f98','dcebcf','ffffff','fffbe8'],
 [.62,'5599cb','bcdae0','ffdfa8','fffaea','b0b9da','93a5c8','fbe8d2','7f9d88','f3e2b4','fff3dc','fff0c0'],
 [.34,'5a7fc0','dcb0be','ffb970','ffe3ba','a088b8','8d82b4','f9c2a0','72708f','e9b48c','ffd6ae','ffdd98'],
 [.13,'43569d','b47aa6','ff8f5f','ffc0a0','745f9c','6a5f9a','e29a98','524f7e','b98491','e2a8a2','ffb070'],
 [0,'273a78','66609c','e5837a','d0a2b8','4e4f88','4c4e88','9c779f','383d70','706894','a096c0','ff8a60'],
 [-.25,'0e1f49','20426e','43708f','86a5ca','2f4a7a','274672','4b719a','1f385f','3b5f86','7d9dc8','ff7a58']].map(r=>[r[0],...r.slice(1).map(hex)]);
const GND={field:['a9cc6c','3f8370'],ridge:['93b489','4b6a84'],shower:['84bd86','2f7478'],storm:['a2b56e','3d6272'],sea:['6bbcd6','1a5a92'],wave:['f4f8fb','8db3d4']};
for(const k in GND)GND[k]=GND[k].map(hex);
export function palette(day){let i=0;while(i<SKY.length-2&&day<SKY[i+1][0])i++;const A=SKY[i],B=SKY[i+1],t=clamp((A[0]-day)/(A[0]-B[0]),0,1);return A.slice(1).map((c,k)=>mx(c,B[k+1],t))}

const VS2=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const FSKY=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec3 z,m,h,sc;uniform vec2 sun,res;uniform float hy,dk,tm,st,par;uniform sampler2D nz;
void main(){vec2 px=v*res/res.y;float y=(v.y-hy)/(1.-hy);
 float n=texture(nz,px*.55+vec2(par*.3,0)).r*.6+texture(nz,px*1.7+vec2(par*.3,.3)).g*.4;
 float yy=clamp(y+(n-.5)*.22,0.,1.);vec3 c=mix(h,m,smoothstep(0.,.42,yy));c=mix(c,z,smoothstep(.3,1.,yy));
 c*=.965+.075*texture(nz,px*.9+vec2(par*.3,.7)).b;
 vec2 d=(v-sun)*vec2(res.x/res.y,1.);float r=length(d);
 float gw=(.3*exp(-r*3.4)+.34*exp(-r*r*48.))*(1.-.35*dk);c=mix(c,sc,clamp(gw,0.,.8));
 float w=.006*(texture(nz,v*2.3).g-.5);
 float R=.047;c=mix(c,mix(sc,vec3(1.18,1.05,.85),.84),smoothstep(R+.0035+w,R-.0035+w,r));c=mix(c,c*vec3(.96,.86,.74),smoothstep(.0045,.0,abs(r-R-w-.001))*.3);c+=vec3(.16,.13,.05)*smoothstep(.11,.045,r)*step(R,r);
 float sh=dk*smoothstep(.95,.0,v.x+(n-.5)*.18+.1*(1.-v.y));c=mix(c,z*.55+vec3(.0,.01,.05),sh*.72);
 if(st>.01){vec2 g=px*38.;vec2 id=floor(g);float q=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5);vec2 f=fract(g)-.5-.3*vec2(fract(q*91.)-.5,fract(q*37.)-.5);c+=st*step(.9,q)*smoothstep(.1+.07*fract(q*17.),.0,length(f))*(.65+.35*sin(tm*1.6+q*60.))*smoothstep(.1,.5,y);}
 o=vec4(c,1);}`;
const VSP=`#version 300 es
in vec2 p,u;in vec4 a,b;uniform vec2 s,t;out vec2 v;out vec4 A,B;void main(){v=u;A=a;B=b;gl_Position=vec4((p-t)*s-1.,0,1);}`;
const FSP=`#version 300 es
precision mediump float;in vec2 v;in vec4 A,B;out vec4 o;uniform sampler2D tx;
void main(){vec4 c=texture(tx,v);if(c.a<.004)discard;vec3 q=c.rgb/c.a;float l=clamp((q.g-.16)/.8,0.,1.);l=l*l*(1.6-.6*l);
 vec3 g=l<.32?mix(A.rgb*.42,A.rgb,l/.32):mix(A.rgb,B.rgb,(l-.32)/.68);vec3 r=mix(g,q*B.rgb,B.a);o=vec4(r,1)*(c.a*A.a);}`;
const VSC=`#version 300 es
in vec2 p;in vec4 a;uniform vec2 s,t;out vec4 A;void main(){A=a;gl_Position=vec4((p-t)*s-1.,0,1);}`;
const FSC=`#version 300 es
precision mediump float;in vec4 A;out vec4 o;void main(){o=A;}`;
const VSG=`#version 300 es
in vec3 p;in vec3 a,b;uniform vec2 s,t;out vec2 W;out float d;out vec3 A,B;void main(){W=p.xy;d=p.z;A=a;B=b;gl_Position=vec4((p.xy-t)*s-1.,0,1);}`;
const FSG=`#version 300 es
precision highp float;in vec2 W;in float d;in vec3 A,B;out vec4 o;uniform sampler2D nz,gr;uniform vec3 ink,hi;uniform float sea,tm,px,off;
void main(){vec2 w=vec2(W.x+off,W.y);float n=texture(nz,w*vec2(.006,.011)).r,n2=texture(nz,w*vec2(.021,.05)).g,n3=texture(nz,w*.09).b;
 float k=clamp(d/100.+(n-.5)*.5,0.,1.);vec3 c=mix(A,B,smoothstep(.0,1.,k));
 vec2 u=vec2(w.x/235.,.006+clamp(pow(d/118.,.86),0.,1.)*.488);float gl=texture(gr,u).r,gs=texture(gr,vec2((w.x-tm*7.)/210.,.507+clamp((d+1.5*sin(w.x*.09-tm*1.3))/120.,0.,1.)*.486)).r;
 float l=mix(gl,gs,sea);vec3 dk=c*mix(vec3(.5,.58,.68),vec3(.52,.64,.78),sea),lt=mix(c,hi,.42);
 c=l<.74?mix(dk,c,smoothstep(.22,.74,l)):mix(c,lt,smoothstep(.74,1.,l)*mix(.8,1.5,sea));
 c*=.93+.14*n2;c=mix(c,hi,.3*smoothstep(8.,0.,d+n2*5.));
 if(sea>.01)c=mix(c,vec3(1),sea*smoothstep(1.9,.4,d+n3*1.4)*.8);
 float e=.45+.55*n3;c=mix(c,ink,smoothstep(e+px,e-px*.5,d)*(1.-sea*.6)*.85);
 o=vec4(c,smoothstep(-px,px*.3,d));o.rgb*=o.a;}`;
const FPP=`#version 300 es
precision mediump float;in vec2 v;out vec4 o;uniform sampler2D nz;uniform vec2 res;uniform float ice,fl;
void main(){vec2 q=v*res/420.;float g=texture(nz,q*2.1).a*.6+texture(nz,q*.8).a*.4;vec2 e=v*(1.-v);float vg=pow(clamp(16.*e.x*e.y,0.,1.),.16);
 float f=.955+.075*g;vec3 c=vec3(f)*mix(vec3(.9,.91,.96),vec3(1),vg);o=vec4(c,1.);}`;
const FICE=`#version 300 es
precision mediump float;in vec2 v;out vec4 o;uniform sampler2D nz;uniform vec2 res;uniform float ice,fl;
void main(){vec2 q=v*res/res.y;vec2 e=min(v,1.-v)*res/res.y;float m=min(e.x,e.y);float n=texture(nz,q*1.3).r*.55+texture(nz,q*4.).g*.45;
 float a=smoothstep(.0,.26,ice*.34-m+(n-.5)*.24)*(.55+.4*n);o=vec4(vec3(.93,.97,1.)*a+fl,a);}`;

export function makeView(cv){
  const gl=cv.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const prog=(v,f,at)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));at.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}};
  const Psky=prog(VS2,FSKY,['p']),Psp=prog(VSP,FSP,['p','u','a','b']),Pc=prog(VSC,FSC,['p','a']),Pg=prog(VSG,FSG,['p','a','b']),Ppp=prog(VS2,FPP,['p']),Pice=prog(VS2,FICE,['p']);
  const buf=(bytes)=>{const a=new ArrayBuffer(bytes);return{f:new Float32Array(a),u:new Uint32Array(a),b:gl.createBuffer(),n:0}};
  const vao=(b,stride,at)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);at.forEach(([n,t,norm,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,norm,stride,o)});return v};
  const quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const Vq=vao(quad,8,[[2,gl.FLOAT,false,0]]);
  const S=buf(24*6*1400),C=buf(12*3*26000),T=buf(36*2*420);
  const Vs=vao(S.b,24,[[2,gl.FLOAT,false,0],[2,gl.FLOAT,false,8],[4,gl.UNSIGNED_BYTE,true,16],[4,gl.UNSIGNED_BYTE,true,20]]);
  const Vc=vao(C.b,12,[[2,gl.FLOAT,false,0],[4,gl.UNSIGNED_BYTE,true,8]]);
  const Vg=vao(T.b,36,[[3,gl.FLOAT,false,0],[3,gl.FLOAT,false,12],[3,gl.FLOAT,false,24]]);
  gl.bindVertexArray(null);
  const tex=(src,rep,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!(src instanceof Uint8Array));
    if(src instanceof Uint8Array)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,src);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,rep?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,rep===1?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(mip)gl.generateMipmap(gl.TEXTURE_2D);return t};
  // 종이 결과 물감 번짐에 쓰는 무늬
  const nz=(()=>{const N=256,o=new Uint8Array(N*N*4),r=rng(11);const oct=(f)=>{const g=Array.from({length:f*f},()=>r());return(x,y)=>{const X=x*f/N,Y=y*f/N,i=X|0,j=Y|0,a=X-i,b=Y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),G=(p,q)=>g[(q%f)*f+p%f];return(G(i,j)*(1-u)+G(i+1,j)*u)*(1-v)+(G(i,j+1)*(1-u)+G(i+1,j+1)*u)*v}};
    for(let c=0;c<4;c++){const L=(c===3?[32,64,128,256]:[4,8,16,32,64]).map(oct),A=c===3?[.2,.25,.3,.25]:[.42,.27,.16,.1,.05];for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;for(let k=0;k<L.length;k++)v+=A[k]*L[k](x,y);v=(v-.5)*1.5+.5;o[(y*N+x)*4+c]=clamp(v,0,1)*255}}return tex(o,1,true)})();
  let atlas=null,land=null,ground=null;
  const V={gl,ready:false,w:0,h:0,q:1,U:150,cx:0,cy:-46,fl:0,shake:0};
  V.load=async base=>{const im=async f=>{const r=await fetch(base+f);if(!r.ok)throw Error(f);const b=await r.blob();return createImageBitmap(b,{premultiplyAlpha:'premultiply'}).catch(()=>createImageBitmap(b))};
    const[a,l,g]=await Promise.all([im('atlas.webp'),im('land.webp'),im('ground.webp')]);ground=tex(g,2,true);atlas=tex(a,0,true);land=tex(l,2,true);V.ready=true};
  V.size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2.25)*V.q,w=Math.max(2,Math.round(r.width*d)),h=Math.max(2,Math.round(r.height*d));if(w!==cv.width||h!==cv.height){cv.width=w;cv.height=h}V.w=w;V.h=h;V.cw=r.width;V.ch=r.height};
  const rgba=(c,a=1)=>(clamp(c[0],0,1)*255|0)|(clamp(c[1],0,1)*255|0)<<8|(clamp(c[2],0,1)*255|0)<<16|(clamp(a,0,1)*255|0)<<24>>>0;
  const pre=(c,a,add=0)=>rgba([c[0]*a,c[1]*a,c[2]*a],a*(1-add));
  let sx,sy,tx,ty,cur=null;
  const useT=(p,s0,s1,t0,t1)=>{gl.useProgram(p.p);gl.uniform2f(p.u.s,s0,s1);gl.uniform2f(p.u.t,t0,t1)};
  const flushS=(t=atlas)=>{if(!S.n)return;useT(Psp,sx,sy,tx,ty);gl.bindTexture(gl.TEXTURE_2D,t);gl.bindVertexArray(Vs);gl.bindBuffer(gl.ARRAY_BUFFER,S.b);gl.bufferData(gl.ARRAY_BUFFER,S.f.subarray(0,S.n*6),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,S.n);S.n=0};
  const flushC=()=>{if(!C.n)return;useT(Pc,sx,sy,tx,ty);gl.bindVertexArray(Vc);gl.bindBuffer(gl.ARRAY_BUFFER,C.b);gl.bufferData(gl.ARRAY_BUFFER,C.f.subarray(0,C.n*3),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,C.n);C.n=0};
  const sv=(x,y,u,v,a,b)=>{const i=S.n*6;S.f[i]=x;S.f[i+1]=y;S.f[i+2]=u;S.f[i+3]=v;S.u[i+4]=a;S.u[i+5]=b;S.n++};
  const quadS=(x0,y0,x1,y1,u0,v0,u1,v1,a,b)=>{if(S.n>S.f.length/6-8)return;sv(x0,y0,u0,v1,a,b);sv(x1,y0,u1,v1,a,b);sv(x1,y1,u1,v0,a,b);sv(x0,y0,u0,v1,a,b);sv(x1,y1,u1,v0,a,b);sv(x0,y1,u0,v0,a,b)};
  // 조각 하나: 밑변 가운데가 (x,y), 너비 w. flip 은 좌우 뒤집기
  const spr=(n,x,y,w,a,b,flip,hs=1)=>{const f=ATLAS.f[n],h=w*f[3]/f[2]*hs,u0=f[0]/ATLAS.w,u1=(f[0]+f[2])/ATLAS.w;quadS(x-w/2,y,x+w/2,y+h,flip?u1:u0,f[1]/ATLAS.h,flip?u0:u1,(f[1]+f[3])/ATLAS.h,a,b)};
  const cvx=(x,y,c)=>{const i=C.n*3;if(i>C.f.length-4)return;C.f[i]=x;C.f[i+1]=y;C.u[i+2]=c;C.n++};
  const tri=(ax,ay,bx,by,x,y,c,d=c,e=c)=>{cvx(ax,ay,c);cvx(bx,by,d);cvx(x,y,e)};
  const line=(x0,y0,x1,y1,w0,w1,c,d=c)=>{let dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;tri(x0-dy*w0,y0+dx*w0,x0+dy*w0,y0-dx*w0,x1-dy*w1,y1+dx*w1,c,c,d);tri(x0+dy*w0,y0-dx*w0,x1-dy*w1,y1+dx*w1,x1+dy*w1,y1-dx*w1,c,d,d)};
  const disc=(x,y,r,c,c2,n=14)=>{for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;tri(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(b)*r,y+Math.sin(b)*r,c,c2,c2)}};
  Object.assign(V,{line,tri,disc,pre});

  // ── 바람 알갱이
  const PN=64,PT=9,pt=Array.from({length:PN},()=>({l:-1,h:new Float32Array(PT*2)}));
  const sp=[];V.spark=(x,y,vx,vy,l,c,r,g=0)=>{if(sp.length<260)sp.push({x,y,vx,vy,l,L:l,c,r,g})};
  const trail=[];let grid=null,gi=0;
  V.reset=s=>{trail.length=0;sp.length=0;for(const p of pt)p.l=-1;grid=null;V.cx=s.x-V.U*.27;V.first=true;V.roll=0;V.flex=1};

  // ── 한 장면
  V.draw=(W,s,o)=>{
    const{dt,tm,still}=o,day=s.fade<1?s.raw:s.day,Pk=palette(Math.max(-.25,s.raw>0?s.day:s.raw));
    const ar=V.w/V.h,tall=clamp((1.25-ar)/.6,0,1);
    let U=mix(Math.max(222*ar,205),152,tall);U*=1+.2*ss(34,70,s.v)*(still?0:1);V.U+=(U-V.U)*(V.first?1:.025);U=V.U;
    const VH=U/ar,px=U/V.w;
    const bx=s.x-U*mix(.3,.25,tall)+Math.cos(s.a)*s.v*mix(.16,.05,tall);V.cx+=(bx-V.cx)*(V.first?1:.14);
    const lo=-44-12*tall;let by=Math.max(lo,Math.min(s.y-VH*.6+Math.sin(s.a)*s.v*.25,CEIL+40-VH*.9));if(VH>300)by=Math.max(lo,s.y-VH*.8);V.cy+=(by-V.cy)*(V.first?1:.055);V.first=false;
    V.shake*=.9;const shx=still?0:(Math.random()-.5)*V.shake,shy=still?0:(Math.random()-.5)*V.shake,cx=V.cx+shx,cy=V.cy+shy;
    sx=2/U;sy=2/VH;tx=cx;ty=cy;V.px=px;V.VH=VH;
    V.toScreen=(x,y)=>[(x-cx)/U*V.cw,(1-(y-cy)/VH)*V.ch];
    const mo={storm:W.mixAt(s.x+40,'storm'),shower:W.mixAt(s.x+40,'shower'),sea:W.mixAt(s.x+40,'sea'),wave:W.mixAt(s.x+40,'wave'),ridge:W.mixAt(s.x+40,'ridge')};
    let[zen,mid,hor,cl,cs,fl,fh,hl,hh,amb,sun]=Pk;const gloom=mo.storm*.34+mo.shower*.14,lum=.35+.65*clamp(day+.15,0,1);
    zen=mx(zen,mul([.3,.34,.62],[lum,lum,lum]),gloom);mid=mx(mid,mul([.55,.58,.8],[lum,lum,lum]),gloom*.8);hor=mx(hor,mul([.82,.8,.92],[lum,lum,lum]),gloom*.45);
    const ink=mx([.08,.13,.24],[.04,.07,.16],1-clamp(day,0,1));
    gl.viewport(0,0,V.w,V.h);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0);
    const hy=clamp((22-cy)/VH,.02,.5),suny=mix(hy-.04,.8,Math.pow(clamp(day,0,1),.8))-(day<0?.06:0),sunx=mix(.8,.74,tall);
    gl.useProgram(Psky.p);gl.bindVertexArray(Vq);gl.bindTexture(gl.TEXTURE_2D,nz);
    gl.uniform3fv(Psky.u.z,zen);gl.uniform3fv(Psky.u.m,mid);gl.uniform3fv(Psky.u.h,hor);gl.uniform3fv(Psky.u.sc,sun);gl.uniform2f(Psky.u.sun,sunx,suny);gl.uniform2f(Psky.u.res,V.w,V.h);gl.uniform1f(Psky.u.hy,hy);gl.uniform1f(Psky.u.dk,ss(.55,0,day));gl.uniform1f(Psky.u.tm,tm);gl.uniform1f(Psky.u.st,ss(.2,-.1,day));gl.uniform1f(Psky.u.par,cx*.0005);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    V.sunAt=[sunx*V.cw,(1-suny)*V.ch];
    // 먼 구름(새털구름과 뭉게구름)
    const back=(par,step,yb,yr,w0,w1,al,names,seed)=>{const ox=cx*(1-par),a=Math.floor((cx-ox-90)/step)-1;for(let i=a;(i*step+ox)<cx+U+120;i++){const r1=hash(i*7+seed),r2=hash(i*13+seed+5),r3=hash(i*29+seed+9);if(r3<.25)continue;const w=mix(w0,w1,r2);spr(names[(r1*99|0)%names.length],i*step+ox+r1*step*.7,cy+VH*(yb+yr*r2),w,rgba(mx(cs,mid,.35),al),rgba(mx(cl,hor,.12),0),r3>.6)}};
    back(.03,120,.66,.24,90,170,.5*(1-gloom),['ci0','ci1'],3);back(.07,95,.4,.2,40,74,.55,['cu0','cu2','cu4','cu5'],40);back(.13,120,.33,.22,58,96,.72,['cu1','cu3','cu0'],80);flushS();
    const groundGo=(sea,il,hi,off)=>{gl.useProgram(Pg.p);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,ground);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,nz);gl.uniform1i(Pg.u.nz,0);gl.uniform1i(Pg.u.gr,1);gl.uniform2f(Pg.u.s,sx,sy);gl.uniform2f(Pg.u.t,tx,ty);gl.uniform3fv(Pg.u.ink,mx(ink,mid,1.12-il));gl.uniform3fv(Pg.u.hi,hi);gl.uniform1f(Pg.u.sea,sea);gl.uniform1f(Pg.u.tm,tm);gl.uniform1f(Pg.u.px,px*1.3);gl.uniform1f(Pg.u.off,off);
      gl.bindVertexArray(Vg);gl.bindBuffer(gl.ARRAY_BUFFER,T.b);gl.bufferData(gl.ARRAY_BUFFER,T.f.subarray(0,T.n*9),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLE_STRIP,0,T.n)};
    // 먼 산, 언덕
    const strip=(row,par,base,hh2,rep,a,b)=>{const u0=cx*par/rep,u1=u0+U/rep,v0=(row*512+3)/1024,v1=(row*512+509)/1024;quadS(cx,base,cx+U,base+hh2,u0,v0,u1,v1,a,b)};
    const sink=mo.sea*70,g0=Math.max(cy,-60);
    strip(0,.055,g0+16-sink*.7,128,500,rgba(mx(fl,mid,.42),1),rgba(mx(fh,hor,.35),0));strip(0,.12,g0-8-sink,112+18*mo.ridge,360,rgba(mx(fl,mid,.12),1),rgba(mx(fh,hor,.1),0));flushS(land);
    if(mo.sea>.02){const y=mix(g0-60,cy+VH*hy*.98,mo.sea),b=GND.sea;T.n=0;const ca=mx(mul(b[0],amb),hor,.42),cb=mx(mul(b[1],amb),mid,.3);for(const x of[cx-2,cx+U+2])for(const d of[0,y-cy+40]){const i=T.n*9;T.f[i]=x;T.f[i+1]=y-d;T.f[i+2]=d;T.f.set(ca,i+3);T.f.set(cb,i+6);T.n++}groundGo(1,.35,hor,cx*-.55);
      const sxw=cx+sunx*U;for(let i=0;i<34;i++){const a=hash(i*7+(tm*1.6+hash(i)*9|0)*131),yy=y-1-hash(i*3)*Math.min(52,y-cy),w=(1.2+(y-yy)*.16)*(.5+a),x=sxw+(a-.5)*(8+(y-yy)*.9);line(x-w,yy,x+w,yy,.12+px*.5,.05,pre(mx(sun,[1,1,1],.5),.75*clamp(day*2+.3,0,1)))}flushC()}
    strip(1,.3,g0-22-sink*1.4,100,310,rgba(hl,1),rgba(hh,0));flushS(land);
    // 바람의 결: 오르는 곳은 밝고 따뜻하게, 내리는 곳은 푸르게 번진다
    const NX=46,NY=13,gx0=Math.floor(cx/(U/40))*(U/40)-U/40;if(!grid||(gi++&1)===0||Math.abs(grid.x0-gx0)>.01){grid??={a:new Float32Array(NX*NY)};grid.x0=gx0;grid.dx=U/40;for(let i=0;i<NX;i++){const x=gx0+i*grid.dx,h=W.h(x,s.t);for(let j=0;j<NY;j++){const y=h+2+(j/(NY-1))**1.35*(CEIL-h);grid.a[j*NX+i]=air(W,x,y,s.t,s.li,s.fade)}grid['h'+i]=h}}
    const up=mx([1,.95,.72],sun,.35),dn=mx([.24,.36,.72],zen,.25),gc=w=>w>0?pre(up,clamp((w-1)*.027,0,.34),.12):pre(dn,clamp((-w-2)*.04,0,.42));
    for(let i=0;i<NX-1;i++)for(let j=0;j<NY-1;j++){const a=grid.a,A=a[j*NX+i],B=a[j*NX+i+1],c=a[(j+1)*NX+i],D=a[(j+1)*NX+i+1];if(Math.max(Math.abs(A),Math.abs(B),Math.abs(c),Math.abs(D))<1.6)continue;const x0=gx0+i*grid.dx,x1=x0+grid.dx,h0=grid['h'+i],h1=grid['h'+(i+1)],f=(j/(NY-1))**1.35,f2=((j+1)/(NY-1))**1.35,y=(h,q)=>h-1+q*(CEIL-h);
      tri(x0,y(h0,f),x1,y(h1,f),x1,y(h1,f2),gc(A),gc(B),gc(D));tri(x0,y(h0,f),x1,y(h1,f2),x0,y(h0,f2),gc(A),gc(D),gc(c))}
    flushC();
    // 날씨마다 구름
    const A1=rgba(cs,.97),B1=rgba(cl,0),Ar=rgba(mx(cs,zen,.45),.98),Br=rgba(mx(cl,mid,.3),0);
    W.leg(Math.floor((cx+U+400)/LEG));const near=W.cells.filter(c=>c.t==='lenti'||c.t==='swell'||(c.x>cx-260&&c.x<cx+U+260));
    for(const c of near){const bob=Math.sin(tm*.5+c.x)*1.2;
      if(c.t==='therm')spr('cu'+(c.v%6),c.x,c.top-5+bob,c.r*3.1*c.s,A1,B1,c.v&1);
      if(c.t==='cb')spr('cb',c.x+34,168,330,Ar,Br,0,1.02);
      if(c.t==='lenti'){const k=6.2832/c.l,a=Math.ceil((k*(cx-70-c.x)+c.ph-3.1416)/6.2832);for(let i=a;;i++){const x=(i*6.2832+3.1416-c.ph)/k+c.x;if(x>cx+U+70)break;if(x<c.x-c.r||x>c.x+c.r)continue;spr('le'+(i&1),x-8,214+hash(i)*26+bob,118,A1,B1,i&2);spr('le'+(i+1&1),x+4,262+hash(i+9)*20,84,rgba(cs,.7),B1,i&1)}}}
    flushS();
    for(const c of near){const R=c.t==='rain'?[c.x,c.r,c.top+4]:c.t==='cb'?[c.rain,46,186]:null;if(!R)continue;const[x,r,top]=R,v=mx(mid,[.22,.36,.66],.62),n=8;
      for(let i=0;i<n;i++){const q0=i/n*2-1,q1=(i+1)/n*2-1,e=q=>.4*(1-Math.abs(q)**3),x0=x+q0*r,x1=x+q1*r,h0=W.h(x0,s.t),h1=W.h(x1,s.t),sl=-9;tri(x0+sl,h0,x1+sl,h1,x1,top,pre(v,e(q0)*.75),pre(v,e(q1)*.75),pre(v,e(q1)));tri(x0+sl,h0,x1,top,x0,top,pre(v,e(q0)*.75),pre(v,e(q1)),pre(v,e(q0)))}
      const m=Math.round(r*1.5),li=mx(cl,[.8,.9,1],.4);for(let i=0;i<m;i++){const a=hash(i*17+(c.x|0)),b=hash(i*31+5),sp2=150+b*70,L=9+b*9,yy=top-((tm*sp2+a*977)%(top+16)),xx=x+(a*2-1)*r*.97-(top-yy)*.05;const hh3=W.h(xx,s.t);if(yy<hh3)continue;line(xx,yy,xx-L*.05,yy-L,.16+px*.35,.05+px*.2,pre(li,.16+.4*b))}}
    flushC();
    for(const c of near){if(c.t==='rain')spr('ra'+c.v,c.x,c.top-9,c.r*3.3,Ar,Br,c.v)}flushS();
    // 번개
    if(s.bolt){const b=s.bolt,h=W.h(b.x,s.t),t=1-Math.max(0,b.t)/b.T;if(!b.done){const a=.1+.3*t*(.6+.4*Math.sin(tm*34)),w=mix(15,8,t);tri(b.x-w,h,b.x+w,h,b.x+w*.7,196,pre([.86,.84,1],a,.5),pre([.86,.84,1],a,.5),pre([.9,.9,1],a*.8,.5));tri(b.x-w,h,b.x+w*.7,196,b.x-w*.7,196,pre([.86,.84,1],a,.5),pre([.9,.9,1],a*.8,.5),pre([.9,.9,1],a*.8,.5));for(let i=0;i<4;i++){const y=mix(192,h+4,(t*1.6+i/4)%1);line(b.x-w,y,b.x,y-5,.5,.5,pre([1,1,1],a*1.5));line(b.x,y-5,b.x+w,y,.5,.5,pre([1,1,1],a*1.5))}}
      else{const k=clamp(1+b.t*2.2,0,1),r=rng(b.x|0);let x=b.x+(r()-.5)*16,y=200;while(y>h){const ny=y-9-r()*9,nx=mix(x,b.x,.3)+(r()-.5)*13;line(x,y,nx,ny,3.2,3,pre([.72,.7,1],.3*k,.7));line(x,y,nx,ny,.95,.85,pre([1,1,1],k));if(r()<.3){let bx2=nx,by2=ny;for(let i=0;i<4;i++){const ex=bx2+(r()<.5?-1:1)*r()*11,ey=by2-7*r()-3;line(bx2,by2,ex,ey,.5-.1*i,.35-.08*i,pre([.9,.9,1],.8*k));bx2=ex;by2=ey}}x=nx;y=ny}disc(b.x,h+2,14*k+4,pre([1,.95,1],.7*k,.6),pre([.8,.8,1],0))}flushC()}
    // 땅
    const L0=W.leg(Math.max(0,Math.floor((cx)/LEG))),gcol=x=>{const i=Math.max(0,Math.floor(x/LEG)),a=W.leg(i),t=ss(a.x1-130,a.x1+130,x),t0=ss(a.x0-130,a.x0+130,x);let c=GND[a.k];if(i&&t0<1){const p=GND[W.leg(i-1).k];return[mx(p[0],c[0],t0),mx(p[1],c[1],t0)]}if(t>0){const n=GND[W.leg(i+1).k];return[mx(c[0],n[0],t),mx(c[1],n[1],t)]}return c};
    T.n=0;const gs=Math.max(1.6,U/150);for(let x=Math.floor(cx/gs)*gs-gs;x<cx+U+gs*2;x+=gs){const h=W.h(x,s.t),[a,b]=gcol(x);const ca=mul(mx(a,amb,.1),amb),cb=mul(b,mx(amb,[1,1,1],.1));for(const d of[-1.5,h-cy+6]){const i=T.n*9;T.f[i]=x;T.f[i+1]=h-d;T.f[i+2]=d;T.f.set(ca,i+3);T.f.set(cb,i+6);T.n++}}
    // 땅 위의 것들
    const put=(front)=>{const st=13;for(let i=Math.floor((cx-24)/st);i*st<cx+U+24;i++){const r1=hash(i*3+W.seed),r2=hash(i*5+W.seed+2),r3=hash(i*11+W.seed+4),x=i*st+r1*7;if(x<0)continue;const k=W.leg(Math.floor(x/LEG)).k,sea=W.mixAt(x,'sea');let n,w,dy=.4;
        if(k==='sea'){if(sea<.96)continue;if(r2>.1)continue;n=r3<.55?'boat':r3<.8?'searock':'light';w=n==='boat'?17:n==='light'?21:13;dy=n==='boat'?1.2:2.4}
        else{if(sea>.1)continue;const g=hash((i/9|0)*71+W.seed);if(r2>(g>.5?.85:.36))continue;
          const q={field:['oak','poplar','cherry','house','hay','mill','oak','barn','cherry','tower'],ridge:['pine','fir','pine','rock','pine','rock'],shower:['oak','poplar','reed','oak','house','reed'],storm:['hay','oak','reed','barn','poplar','mill'],wave:['fir','fir','rock','fir','barn']}[k];n=q[r3*q.length|0];w={oak:17,poplar:8,cherry:14,house:15,hay:8,mill:18,barn:14,tower:17,pine:15,fir:13,rock:8,reed:8}[n]*(.8+r1*.4)}
        if((r1<.5)!==front)continue;const y=W.h(x,s.t);const sl=Math.abs(W.h(x+3,s.t)-y)/3;if(sl>.55&&k!=='sea')continue;spr(n,x,y-dy-(front?1.6:.2),w*(front?1.12:.92),rgba([0,0,0],1),rgba(mx(amb,front?[1,1,1]:mid,front?.05:.22),1),r1>.25&&r1<.75&&n!=='light');
        if(!front&&day<.2&&/house|tower|light|barn|mill/.test(n))glow.push([x,y+(n==='light'?17:n==='tower'?7:3.2),n==='light'?16:5.5])}};
    const glow=[];put(false);flushS();
    groundGo(mo.sea,1,mx(amb,hor,.35),0);
    put(true);flushS();const gk=ss(.22,-.05,day);for(const g of glow)disc(g[0],g[1],g[2],pre([1,.82,.5],.62*gk,.6),pre([1,.7,.4],0,0),12);
    // 바람 알갱이
    if(!o.pause)for(const p of pt){if(p.l<=0){for(let k=0;k<4;k++){const x=cx+Math.random()*U*1.1,y=Math.max(W.h(x,s.t)+3,cy)+Math.random()*Math.min(CEIL-10,VH*.92),w=air(W,x,y,s.t,s.li,s.fade);if(Math.abs(w)>3.2||k===3&&Math.random()<.12){p.x=x;p.y=y;p.l=p.L=1+Math.random()*.9;p.w=w;for(let i=0;i<PT;i++){p.h[i*2]=x;p.h[i*2+1]=y}p.c=0;break}}continue}
      p.l-=dt;const w=air(W,p.x,p.y,s.t,s.li,s.fade);p.w+=(w-p.w)*.2;const sw=Math.sin(tm*3+p.L*20)*3;p.x+=(7+sw)*dt;p.y+=p.w*2.5*dt;if(p.y<W.h(p.x,s.t)+1)p.l=0;if((p.c+=dt)>.045){p.c=0;p.h.copyWithin(2,0,PT*2-2)}p.h[0]=p.x;p.h[1]=p.y}
    for(const p of pt){if(p.l<=0||p.x<cx-5)continue;const k=Math.sin(Math.PI*clamp(p.l/p.L,0,1)),a=k*clamp(Math.abs(p.w)*.075,.1,.85),c=p.w>0?mx([1,.98,.86],sun,.2):mx([.36,.52,.92],cl,.25);for(let i=0;i<PT-1;i++){const q=1-i/(PT-1),q1=1-(i+1)/(PT-1);const b=(.1+px*.95)*Math.sin(3.14*Math.min(1,q*.96+.04)),b1=(.1+px*.95)*Math.sin(3.14*Math.min(1,q1*.96+.04));line(p.h[i*2],p.h[i*2+1],p.h[i*2+2],p.h[i*2+3],b,b1,pre(c,a*Math.min(1,q*1.6)),pre(c,a*Math.min(1,q1*1.6)))}}
    // 기러기
    for(const f of W.flocks){if(f.t0===undefined||f.x<cx-60||f.x>cx+U+60||s.t-f.t0<.02)continue;const c=mx([.12,.17,.3],mid,.15);for(let i=0;i<f.n;i++){const row=(i+1>>1),sd=i&1?1:-1,bx2=f.x-row*6.2,by2=f.yy+sd*row*3.1+(sd<0?0:.5),fp=Math.sin(tm*7.5-row*.7+f.ph)*.9;const sz=1.5;line(bx2-2.2*sz,by2,bx2+1.9*sz,by2+.25,.2,.42,pre(c,1));line(bx2+1.9*sz,by2+.25,bx2+2.9*sz,by2+.5,.2,.12,pre(c,1));tri(bx2-.6*sz,by2+.1,bx2+.9*sz,by2+.15,bx2-.7*sz,by2+fp*2.5*sz,pre(mx(c,cl,.45),1));tri(bx2-.3*sz,by2+.1,bx2+.8*sz,by2+.15,bx2-.2*sz+.5,by2+fp*2*sz-.6,pre(mx(c,cl,.2),1))}}
    // 지난 기록의 그림자
    if(o.ghost){const g=o.ghost;if(g.x>cx-10&&g.x<cx+U+10)glider(g.x,g.y,g.a,1,0,.34,cl,cs,ink,px,true)}
    // 날개 끝 자국
    if(!o.pause&&!s.over){trail.unshift([s.x-Math.cos(s.a)*3,s.y-Math.sin(s.a)*3,s.chain]);if(trail.length>58)trail.pop()}
    const gold=s.chain>=3,tc=gold?mx([1,.78,.3],sun,.3):[1,1,1];for(let i=0;i<trail.length-1;i++){const k=1-i/58,a=trail[i],b=trail[i+1],w=(gold?1.15:.55)*k+px*.3;line(a[0],a[1],b[0],b[1],w,w*.97,pre(tc,(gold?.75:.42)*k,gold?.35:0))}
    // 글라이더
    V.flex+=(clamp(s.n,-.8,4.5)-V.flex)*.16;V.roll+=(clamp(s.w*.022+Math.sin(tm*1.3)*.05,-.3,.3)-V.roll)*.06;
    if(s.chain>=3)disc(s.x,s.y,16+Math.sin(tm*5),pre([1,.86,.5],.3,.7),pre([1,.8,.4],0),18);
    glider(s.x,s.y,s.a,V.flex,V.roll+s.draft*.1,1,mx([1,1,1],amb,.45),mx(cs,zen,.25),ink,px,false,o.skin);
    // 튀는 것들
    for(let i=sp.length-1;i>=0;i--){const q=sp[i];if(!o.pause){q.l-=dt;q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt}if(q.l<=0){sp.splice(i,1);continue}const k=q.l/q.L;disc(q.x,q.y,q.r*(.4+.6*k),pre(q.c,k),pre(q.c,k*.35),8)}
    flushC();
    // 종이 결, 성에, 번쩍임
    gl.bindVertexArray(Vq);gl.bindTexture(gl.TEXTURE_2D,nz);gl.useProgram(Ppp.p);gl.blendFunc(gl.DST_COLOR,gl.ZERO);gl.uniform2f(Ppp.u.res,V.w,V.h);gl.drawArrays(gl.TRIANGLES,0,3);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    V.fl*=.86;if(s.ice>.02||V.fl>.01){gl.useProgram(Pice.p);gl.uniform2f(Pice.u.res,V.w,V.h);gl.uniform1f(Pice.u.ice,s.ice);gl.uniform1f(Pice.u.fl,V.fl);gl.drawArrays(gl.TRIANGLES,0,3)}
    gl.bindVertexArray(null);
  };
  // 글라이더는 그림이 아니라 셈으로 그린다. 당기는 힘만큼 날개가 휘어 손에 힘이 보인다
  const SKIN={glider:[[1,1,1],[.95,.42,.14]],albatross:[[1,1,1],[.13,.2,.34]],swift:[[.2,.34,.6],[.98,.62,.22]]};
  function glider(x,y,a,flex,roll,al,light,dark,ink,px,ghost,skin='glider'){
    const k=2.25,ca=Math.cos(a)*k,sa=Math.sin(a)*k,[bd,ac]=SKIN[skin],cr=Math.cos(roll),sr=Math.sin(roll);
    const P=(X,Y,Z)=>{const y1=Y*cr-Z*sr*.6,z1=Z*cr+Y*sr;const u=X-z1*.3,v=y1-z1*.27;return[x+u*ca-v*sa,y+u*sa+v*ca]};
    const col=(c,l,A=1)=>pre(ghost?[1,1,1]:mul(c,mx(dark,light,l)),al*A),ik=pre(ink,al*(ghost?.25:.95)),lw=.07+px*.3;
    const span=skin==='albatross'?10.2:skin==='swift'?7.2:8.8,sw=skin==='swift'?2.1:skin==='albatross'?.9:.35;
    const wing=sd=>{const n=7,F=[],B=[];for(let i=0;i<=n;i++){const t=i/n,z=sd*t*span,yy=.55+t*t*(flex*.5+.25)+t*.25,ch=mix(1.75,.6,t),x0=.9-sw*t*t;F.push(P(x0,yy,z));B.push(P(x0-ch,yy-.06,z))}
      for(let i=0;i<n;i++){const tip=i>=n-2,c=col(tip?ac:bd,sd>0?.98-.1*flex*.2:.5);tri(...F[i],...F[i+1],...B[i+1],c);tri(...F[i],...B[i+1],...B[i],c);line(...F[i],...F[i+1],lw,lw*(i===n-1?.6:1),ik);line(...B[i],...B[i+1],lw*.7,lw*.6,ik)}line(...F[n],...B[n],lw*.7,lw*.7,ik)};
    wing(-1);
    // 꼬리
    const t0=P(-4.1,.15,0),t1=P(-4.9,1.75,0),t2=P(-5.35,1.75,0),t3=P(-5.1,.1,0);tri(...t0,...t1,...t2,col(ac,.85));tri(...t0,...t2,...t3,col(ac,.7));line(...t0,...t1,lw*.8,lw*.7,ik);line(...t1,...t2,lw*.7,lw*.7,ik);line(...t2,...t3,lw*.7,lw*.8,ik);
    for(const sd of[-1,1]){const a0=P(-4.75,1.72,0),a1=P(-5.3,1.72,0),b0=P(-4.95,1.72,sd*1.9),b1=P(-5.35,1.72,sd*1.9);tri(...a0,...b0,...b1,col(bd,sd>0?.95:.55));tri(...a0,...b1,...a1,col(bd,sd>0?.95:.55));line(...a0,...b0,lw*.6,lw*.5,ik)}
    // 몸통
    const pr=[[3.3,.02,-.06],[3,.3,-.3],[2.2,.55,-.5],[1.1,.66,-.56],[0,.5,-.45],[-1.4,.3,-.2],[-3,.2,-.04],[-5.05,.16,.02]].map(([X,t,b])=>[P(X,t,0),P(X,b,0),P(X,(t+b)/2-.02,0)]);
    for(let i=0;i<pr.length-1;i++){const[a0,b0,m0]=pr[i],[a1,b1,m1]=pr[i+1],c=col(i<1?ac:bd,1),d=col(i<1?ac:bd,.45);tri(...a0,...a1,...m1,c);tri(...a0,...m1,...m0,c);tri(...m0,...m1,...b1,d);tri(...m0,...b1,...b0,d);line(...a0,...a1,lw,lw,ik);line(...b0,...b1,lw,lw,ik)}
    const c0=P(2.55,.42,0),c1=P(1.75,.82,0),c2=P(.95,.78,0),c3=P(.7,.55,0);tri(...c0,...c1,...c2,col([.42,.62,.8],.95));tri(...c0,...c2,...c3,col([.35,.52,.72],.8));line(...c0,...c1,lw*.7,lw*.7,ik);line(...c1,...c2,lw*.7,lw*.7,ik);line(...c2,...c3,lw*.7,lw*.7,ik);
    wing(1)}
  return V}
