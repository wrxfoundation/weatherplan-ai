// 그림. 손수 쓴 WebGL2, 바깥 라이브러리 없음. 땅은 그물, 나무와 구름은 세운 그림, 날개는 그때그때 만든 면과 먹선
import{ATLAS}from'./art.js';import{ground,air,target,noise,nz,NN,mix,ss,clamp,hyp,TAU,rng,guess}from'./core.js';
const HEAD=`#version 300 es
precision highp float;`;
const NOISE=`uniform sampler2D nz;float N(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(nz,(i+f+.5)/128.).r;}`;
const FOG=`uniform vec3 eye,fogc;uniform float fogd;float fogf(vec3 p){float d=length(p-eye);return 1.-exp(-pow(d/fogd,1.7));}`;
// 하늘: 물감이 번진 빛깔, 해, 둘레의 산줄기
const FSKY=HEAD+`in vec2 v;out vec4 o;uniform vec3 F,Ri,Up,top,hor,sunc,sun,mnt;uniform vec2 tn;uniform sampler2D ridge;uniform float mh;${NOISE}
void main(){vec3 d=normalize(F+Ri*v.x*tn.x+Up*v.y*tn.y);float e=d.z,az=atan(d.y,d.x);float w=N(vec2(az*9.,e*14.))*.6+N(vec2(az*23.,e*41.))*.4;
 vec3 c=mix(hor,top,smoothstep(-.02,.62,e+(w-.5)*.13));float s=max(0.,dot(d,sun));c=mix(c,sunc,pow(s,9.)*.42);c=mix(c,vec3(1.,.99,.93),smoothstep(.9988,.9992,s)*.95+pow(s,260.)*.5);
 float u=az/6.28318*3.,q=(e+.035)/mh;if(q>0.&&q<1.&&mh>.01){vec4 m=texture(ridge,vec2(u,1.-q));float l=m.r/max(m.a,.01);vec3 k=mix(mnt*.72,mix(mnt,vec3(1),.55),smoothstep(.2,.95,l));k=mix(hor,k,smoothstep(.0,.42,q)*.8);c=mix(c,k,smoothstep(.3,.7,m.a));}
 o=vec4(mix(c,hor,smoothstep(.03,-.06,e)),1);}`;
const VQ=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0,1);}`;
const VT=`#version 300 es
in vec3 p;in vec3 n;uniform mat4 M;out vec3 w,nn;void main(){w=p;nn=n;gl_Position=M*vec4(p,1);}`;
const FT=HEAD+`precision highp sampler2DArray;in vec3 w,nn;out vec4 o;uniform sampler2DArray gr;${NOISE}${FOG}
uniform vec4 tgt,mark,glid,wood[6];uniform vec3 sun,lit,amb;uniform vec2 wd;uniform float tm,gst,snow,dry,sea,seed,w0,shade;
vec3 T(float l,vec2 u){return texture(gr,vec3(u,l)).rgb;}float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
void main(){vec2 W=w.xy;float dist=length(w-eye),far=smoothstep(60.,420.,dist),d0=length(W);vec3 n=normalize(nn);
 vec2 Rw=vec2(W.x*.8-W.y*.6,W.x*.6+W.y*.8);float q=N(W/74.+seed),q2=N(W/21.+seed*2.),q3=N(Rw/6.);
 vec3 g=mix(T(0.,W/11.),T(0.,Rw/31.),.35+.45*far);g=mix(g,T(0.,Rw/120.),.35*far);g*=mix(vec3(.84,.97,.86),vec3(1.13,1.06,.9),smoothstep(.25,.75,q))*(.93+.14*q2);
 // 밭: 어긋난 벽돌꼴 조각마다 빛깔과 이랑이 다르다
 float fa=.35+seed;vec2 P0=mat2(cos(fa),sin(fa),-sin(fa),cos(fa))*W,P=P0+(vec2(q,q2)-.5)*16.;vec2 S=vec2(104.,66.);float row=floor(P.y/S.y);P.x+=mod(row,2.)*47.+h1(vec2(row,3.))*40.;vec2 id=vec2(floor(P.x/S.x),row),f=fract(P/S);float hs=h1(id+seed*7.),hh=h1(id*1.7+9.+seed);
 float field=smoothstep(95.,128.,d0+(q2-.5)*26.)*smoothstep(.9,.965,n.z)*(1.-smoothstep(700.,1000.,d0))*step(hs,.86);
 vec3 fc=hs<.2?vec3(.93,.83,.5):hs<.36?vec3(.62,.79,.38):hs<.5?vec3(.8,.86,.5):hs<.62?vec3(.74,.6,.42):hs<.74?vec3(.5,.71,.4):vec3(.9,.88,.66);
 float ax=hh<.5?P0.x+q*5.:P0.y+q*5.,rw=smoothstep(.2,.8,abs(fract(ax/(3.+hh*3.))-.5)*2.);vec3 fl=fc*(.82+.3*dot(g,vec3(.33)))*(1.-.13*rw*(1.-smoothstep(120.,380.,dist)))*(.94+.14*q3);
 g=mix(g,fl,field*.88);vec2 e=min(f,1.-f)*S;float hg=(1.-smoothstep(.8,3.2,min(e.x,e.y)+(q3-.5)*2.6))*smoothstep(95.,128.,d0)*smoothstep(.9,.965,n.z)*(1.-smoothstep(500.,900.,d0));g=mix(g,vec3(.3,.46,.24)*(.8+.5*q3),hg*.72);
 float rk=smoothstep(.9,.78,n.z+(q2-.5)*.08);g=mix(g,mix(vec3(.62,.6,.55),vec3(.78,.75,.67),q3),rk*.75);
 for(int i=0;i<6;i++)if(wood[i].z>0.){float l=length(W-wood[i].xy)+(q3-.5)*9.;g=mix(g,vec3(.27,.42,.25)*(.85+.4*q3),smoothstep(wood[i].z+5.,wood[i].z-7.,l)*.85);}
 if(dry>0.){vec3 y=T(2.,W/22.);g=mix(g,y*vec3(1.02,.96,.86),dry*(.5+.4*q));}
 if(snow>0.)g=mix(g,T(1.,W/26.)*mix(.9,1.04,q2)*mix(vec3(1),vec3(.86,.9,.96),hg*.9+field*rw*.3),snow*(1.-rk*.6));
 // 바람이 풀을 눕히는 물결. 돌풍 덩이가 다니는 그대로
 vec2 gp=(W-wd*w0*1.9*tm)/62.;float gu=smoothstep(.5,.85,N(gp));float al=dot(W,wd),ac=dot(W,vec2(-wd.y,wd.x));float wb=(q-.5)*26.+(q2-.5)*9.,rp=N(vec2((al+wb-tm*w0*2.2)/5.2,(ac+wb)/11.))*N(vec2((al-tm*w0*2.)/17.,ac/19.))*smoothstep(520.,90.,dist);float str=clamp(w0/4.5,0.,1.);
 g*=1.+(gu*(.1+.5*rp)*gst*1.7+(rp-.25)*.26*str*smoothstep(520.,90.,dist))*(1.-.5*far)*(1.-rk);
 float lam=max(0.,dot(n,sun)),cl=smoothstep(.52,.64,N((W-wd*w0*tm*1.2)/210.+5.)*.7+q*.3)*shade;g*=amb+lit*lam*(1.-.42*cl);
 // 내려앉을 자리
 if(tgt.w>0.){vec2 a=W-tgt.xy;float l=length(a),R=tgt.z,x=l+(q3-.5)*.5,px=fwidth(l)*.8+.06;vec3 red=vec3(.9,.28,.2),wh=vec3(.99,.98,.93);float k=x/R;
  float b=k<.16?1.:k<.4?0.:k<.66?1.:0.;float ed=min(min(abs(x-R*.16),abs(x-R*.4)),min(abs(x-R*.66),abs(x-R)));vec3 rc=mix(wh,red,b);float in_=smoothstep(R+px,R-px,x);g=mix(g,rc*(.84+.2*q3)*(amb+lit*.9),in_*(.86-.12*q2));g=mix(g,vec3(.2,.14,.16),smoothstep(min(.28,dist*.0045)+px*.8,.02,ed)*.6*smoothstep(R+1.5,R+.4,x));
  float hal=R+2.2+1.4*sin(tm*2.6);g+=vec3(1.,.92,.6)*smoothstep(1.+px,.0,abs(l-hal))*.3*smoothstep(30.,140.,dist);}
 if(sea>0.){float m=smoothstep(-.9,-1.3,w.z);vec3 k=mix(T(3.,W/42.+wd*tm*.03),T(3.,Rw/23.+tm*.012),.45);k=mix(k*vec3(.86,1.,1.02),k*vec3(.36,.66,.8),smoothstep(-1.2,-3.8,w.z));k*=1.+gu*gst*.25;k+=smoothstep(.62,.7,N(vec2(al/5.-tm*.8,ac/17.)))*.16*str;k+=pow(max(0.,dot(reflect(normalize(w-eye),vec3(0,0,1)),sun)),40.)*.7;g=mix(g,k,m);float fo=abs(w.z+1.1+.22*sin(tm*1.3+q2*9.));g=mix(g,vec3(1),smoothstep(.2,.04,fo)*.75);}
 // 날개 그림자: 높이를 재는 가장 좋은 눈금
 if(glid.w>0.){vec2 a=W-glid.xy;float c=cos(glid.z),s=sin(glid.z);vec2 l=vec2(a.x*c+a.y*s,-a.x*s+a.y*c);float sp=1.+(1.-glid.w)*.6,ay=abs(l.y)/5./sp;float fr=1.6-ay*2.7,bk=-.8-ay*.35;float i=smoothstep(.0,.35,fr*sp-l.x)*smoothstep(.0,.35,l.x-bk*sp)*step(ay,1.);g*=1.-i*(.18+.34*glid.w);}
 if(mark.z>0.){vec2 a=W-mark.xy;float l=length(a),an=atan(a.y,a.x),wd2=.16+dist*.0028;float r=3.4+dist*.012;float i=smoothstep(wd2+.1,wd2*.5,abs(l-r))*step(.3,fract(an/6.28318*8.+tm*.15))+smoothstep(wd2*2.6,wd2*1.4,l);g=mix(g,mark.w>.5?vec3(1.,.93,.45):vec3(1),clamp(i,0.,1.)*mark.z);}
 o=vec4(mix(g,fogc,fogf(w)),1);}`;
const VS=`#version 300 es
in vec3 p;in vec2 u;in vec4 a,b;uniform mat4 M;out vec2 v;out vec4 A,B;out vec3 w;void main(){v=u;A=a;B=b;w=p;gl_Position=M*vec4(p,1);}`;
const FS=HEAD+`in vec2 v;in vec4 A,B;in vec3 w;out vec4 o;uniform sampler2D tx;uniform vec3 tint;${FOG}
void main(){vec4 c=texture(tx,v);if(c.a<.02)discard;vec3 q=c.rgb/c.a;q=mix(q,vec3(.97,.985,1.),B.r*smoothstep(.25,.75,dot(q,vec3(.4,.4,.2))+.2));q*=A.rgb*mix(tint,vec3(1),B.g);float f=fogf(w)*(1.-B.b);q=mix(q,fogc,f);float a=c.a*A.a;o=vec4(q*a,a*(1.-B.a));}`;
const VC=`#version 300 es
in vec3 p;in vec4 a;uniform mat4 M;out vec4 A;out vec3 w;void main(){A=a;w=p;gl_Position=M*vec4(p,1);}`;
const FC=HEAD+`in vec4 A;in vec3 w;out vec4 o;${FOG}void main(){o=vec4(A.rgb*(1.-.9*fogf(w))+fogc*A.a*.9*fogf(w),A.a);}`;

const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const LOOK={ // 하늘 위 · 지평선 · 해 빛 · 산 · 땅 빛(해, 그늘) · 안개 빛 · 안개 거리 · 해 높이 · 구름 수
 calm:{top:[.5,.73,.93],hor:[1,.91,.78],sunc:[1,.86,.6],mnt:[.6,.66,.82],lit:[.62,.5,.36],amb:[.66,.68,.72],fogd:1150,alt:.22,cl:5},
 steady:{top:[.3,.62,.93],hor:[.82,.94,.98],sunc:[1,.97,.82],mnt:[.48,.66,.82],lit:[.56,.53,.42],amb:[.64,.68,.72],fogd:1300,alt:.62,cl:9},
 cross:{top:[.26,.58,.9],hor:[.84,.94,.94],sunc:[1,.97,.82],mnt:[.5,.68,.74],lit:[.56,.53,.42],amb:[.64,.68,.72],fogd:1300,alt:.5,cl:12},
 gust:{top:[.28,.56,.86],hor:[.84,.91,.95],sunc:[1,.96,.8],mnt:[.5,.64,.74],lit:[.52,.5,.4],amb:[.65,.69,.74],fogd:1200,alt:.5,cl:15},
 thermal:{top:[.2,.56,.95],hor:[.8,.94,1],sunc:[1,.98,.85],mnt:[.46,.66,.84],lit:[.64,.59,.44],amb:[.62,.66,.7],fogd:1400,alt:.8,cl:4},
 ridge:{top:[.26,.58,.92],hor:[.88,.94,.93],sunc:[1,.95,.75],mnt:[.44,.6,.76],lit:[.62,.55,.4],amb:[.6,.65,.72],fogd:1400,alt:.42,cl:8},
 shear:{top:[.38,.6,.9],hor:[.94,.93,.9],sunc:[1,.94,.75],mnt:[.55,.64,.8],lit:[.54,.5,.4],amb:[.64,.67,.73],fogd:1250,alt:.4,cl:10},
 sea:{top:[.24,.6,.94],hor:[.84,.96,.98],sunc:[1,.98,.85],mnt:[.5,.72,.84],lit:[.6,.56,.44],amb:[.63,.68,.73],fogd:1300,alt:.6,cl:8},
 fog:{top:[.8,.89,.95],hor:[.95,.97,.96],sunc:[1,.98,.9],mnt:[.8,.86,.9],lit:[.3,.3,.27],amb:[.8,.82,.83],fogd:205,alt:.5,cl:0},
 snow:{top:[.62,.76,.9],hor:[.92,.95,.99],sunc:[1,.98,.95],mnt:[.62,.72,.86],lit:[.34,.33,.33],amb:[.72,.76,.82],fogd:430,alt:.4,cl:5,snow:1},
 rain:{top:[.42,.58,.76],hor:[.86,.92,.93],sunc:[1,.96,.8],mnt:[.5,.62,.72],lit:[.42,.41,.35],amb:[.68,.72,.76],fogd:1000,alt:.45,cl:8},
 dusk:{top:[.42,.44,.78],hor:[1,.74,.52],sunc:[1,.66,.34],mnt:[.56,.46,.68],lit:[.72,.42,.26],amb:[.62,.58,.72],fogd:1150,alt:.12,cl:9}};

export function makeView(cv){const gl=cv.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});if(!gl)return null;
  const prog=(v,f,at)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}at.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return{p,u}};
  const Ps=prog(VQ,FSKY,['p']),Pt=prog(VT,FT,['p','n']),Pb=prog(VS,FS,['p','u','a','b']),Pc=prog(VC,FC,['p','a']);
  const vao=(b,st,at)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);at.forEach(([n,t,z,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,z,st,o)});gl.bindVertexArray(null);return v};
  const qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const Vq=vao(qb,8,[[2,gl.FLOAT,false,0]]);
  const buf=n=>{const a=new ArrayBuffer(n);return{f:new Float32Array(a),u:new Uint32Array(a),b:gl.createBuffer(),n:0}};
  const S=buf(28*6*1500),C=buf(16*3*16000),Vs=vao(S.b,28,[[3,gl.FLOAT,false,0],[2,gl.FLOAT,false,12],[4,gl.UNSIGNED_BYTE,true,20],[4,gl.UNSIGNED_BYTE,true,24]]),Vc=vao(C.b,16,[[3,gl.FLOAT,false,0],[4,gl.UNSIGNED_BYTE,true,12]]);
  // 땅 그물: 가운데는 촘촘하고 바깥은 성기다
  const GN=190,tb=gl.createBuffer(),ib=gl.createBuffer(),Vt=vao(tb,24,[[3,gl.FLOAT,false,0],[3,gl.FLOAT,false,12]]);{const I=new Uint32Array(GN*GN*6);let k=0;for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const a=j*(GN+1)+i,b=a+1,c=a+GN+1,d=c+1;I.set([a,b,d,a,d,c],k);k+=6}gl.bindVertexArray(Vt);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);gl.bindVertexArray(null)}
  const par=(t,w,mn,mg=gl.LINEAR,wt=w)=>{gl.texParameteri(t,gl.TEXTURE_WRAP_S,w);gl.texParameteri(t,gl.TEXTURE_WRAP_T,wt);gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,mn);gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,mg)};
  const nt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,nt);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,NN,NN,0,gl.RED,gl.UNSIGNED_BYTE,Uint8Array.from(nz,v=>v*255));par(gl.TEXTURE_2D,gl.REPEAT,gl.LINEAR);
  const an=gl.getExtension('EXT_texture_filter_anisotropic');let atlas,gr,ridge,site=null,L=LOOK.steady,clouds=[],hedge=[];
  const V={gl,ready:false,w:0,h:0,q:1,shake:0,cam:null};
  V.load=async base=>{const im=async f=>{const r=await fetch(base+f);if(!r.ok)throw Error(f);return createImageBitmap(await r.blob())};const[a,m,g]=await Promise.all([im('atlas.webp'),im('ridge.webp'),im('../../storm/art/ground.webp')]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);const tx=(i,w)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);par(gl.TEXTURE_2D,w,gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR,gl.CLAMP_TO_EDGE);gl.generateMipmap(gl.TEXTURE_2D);return t};atlas=tx(a,gl.CLAMP_TO_EDGE);ridge=tx(m,gl.REPEAT);
    gr=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,gr);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,10,gl.RGBA8,512,512,4);const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');for(let k=0;k<4;k++){x.drawImage(g,0,-512*k);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,k,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,c)}par(gl.TEXTURE_2D_ARRAY,gl.REPEAT,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);V.ready=true};
  V.size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2)*V.q,w=Math.max(2,Math.round(r.width*d)),h=Math.max(2,Math.round(r.height*d));if(w!==cv.width||h!==cv.height){cv.width=w;cv.height=h}V.w=w;V.h=h;V.cw=r.width;V.ch=r.height};
  const rgba=(c,a=1)=>(clamp(c[0],0,1)*255|0)|(clamp(c[1],0,1)*255|0)<<8|(clamp(c[2],0,1)*255|0)<<16|(clamp(a,0,1)*255|0)<<24>>>0,pre=(c,a=1,ad=0)=>rgba([c[0]*a,c[1]*a,c[2]*a],a*(1-ad));
  const E=10,G=(W,x,y)=>ground(W,x,y);
  V.site=W=>{site=W;L=LOOK[W.k];const f=new Float32Array((GN+1)**2*6),H=new Float32Array((GN+1)**2),P=i=>{const u=i/GN*2-1;return Math.sign(u)*(Math.abs(u)**1.75*1250+Math.abs(u)*250)};for(let j=0,k=0;j<=GN;j++)for(let i=0;i<=GN;i++,k++)H[k]=G(W,P(i),P(j));
    for(let j=0,k=0;j<=GN;j++)for(let i=0;i<=GN;i++,k++){const a=Math.max(0,i-1),b=Math.min(GN,i+1),c=Math.max(0,j-1),d=Math.min(GN,j+1),nx=-(H[j*(GN+1)+b]-H[j*(GN+1)+a])/(P(b)-P(a)),ny=-(H[d*(GN+1)+i]-H[c*(GN+1)+i])/(P(d)-P(c)),l=Math.hypot(nx,ny,1);f.set([P(i),P(j),W.k==='sea'?Math.max(-4.5,H[k]):H[k],nx/l,ny/l,1/l],k*6)}
    gl.bindBuffer(gl.ARRAY_BUFFER,tb);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);
    const r=rng(W.seed+W.lv*7+3),back=Math.atan2(-W.sy,-W.sx),sa=W.k==='dusk'||W.k==='calm'?back+(r()-.5)*1.1:back+(r()<.5?-1:1)*(1+r()*1.2),e=L.alt;W.sun=nrm([Math.cos(sa)*Math.cos(e),Math.sin(sa)*Math.cos(e),Math.sin(e)]);
    clouds=[];const n=L.cl;for(let i=0;i<n;i++){const a=r()*TAU,d=900+r()*900;clouds.push({x:Math.cos(a)*d,y:Math.sin(a)*d,h:d*(.3+r()*.34),w:300+r()*340,k:r()<(W.k==='shear'||W.k==='gust'?.55:.15)?'ci0':['cu0','cu1','cu5'][r()*3|0]})}
    for(const q of W.th)if(!q.rain)clouds.push({x:q.x,y:q.y,h:132+q.r*.3,w:q.r*3.1,k:['cu0','cu5'][r()*2|0],th:1});else{clouds.push({x:q.x,y:q.y,h:120,w:330,k:'cu2',th:1})}
    smoke.length=streak.length=parts.length=0;V.cam=null;trail.length=0;V.land=null;V.smk=0};
  const smoke=[],streak=[],parts=[],trail=[];
  V.burst=(x,y,h,n,o={})=>{for(let i=0;i<n&&parts.length<160;i++){const a=Math.random()*TAU,v=(o.v||4)*(.3+Math.random());parts.push({x,y,h:h+.3,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:Math.random()*(o.up||4),t:0,T:(o.T||1)*(.6+Math.random()*.7),k:o.k,w:(o.w||2)*(.6+Math.random()*.8),c:o.c||[1,1,1]})}};

  // ── 한 장면
  let M,eye,Fv,Rv,Uv,tnx,tny;
  const sv=(p,u,v,a,b)=>{const i=S.n*7;S.f[i]=p[0];S.f[i+1]=p[1];S.f[i+2]=p[2];S.f[i+3]=u;S.f[i+4]=v;S.u[i+5]=a;S.u[i+6]=b;S.n++},Wh=rgba([1,1,1]),Z0=rgba([0,0,0],0);
  const quad=(n,p,rx,ux,a=Wh,b=Z0,flip)=>{const f=ATLAS.f[n];if(!f||S.n>8900)return;let u0=f[0]/ATLAS.w,u1=(f[0]+f[2])/ATLAS.w;const v0=f[1]/ATLAS.h,v1=(f[1]+f[3])/ATLAS.h;if(flip)[u0,u1]=[u1,u0];const A=add(p,rx,-.5),B=add(p,rx,.5),D=add(B,ux),E2=add(A,ux);sv(A,u0,v1,a,b);sv(B,u1,v1,a,b);sv(D,u1,v0,a,b);sv(A,u0,v1,a,b);sv(D,u1,v0,a,b);sv(E2,u0,v0,a,b)};
  const ratio=n=>ATLAS.f[n][3]/ATLAS.f[n][2],XY=()=>nrm([Rv[0],Rv[1],0]);
  const stand=(n,x,y,h,w,a,b,flip,lean=0)=>{const r=XY(),hh=w*ratio(n);quad(n,[x,y,h],r.map(v=>v*w),[lean,0,hh],a,b,flip)},puffy=(n,x,y,h,w,a,b,rot=0)=>{const c=Math.cos(rot),s=Math.sin(rot),r=[0,1,2].map(i=>(Rv[i]*c+Uv[i]*s)*w),u=[0,1,2].map(i=>(Uv[i]*c-Rv[i]*s)*w*ratio(n));quad(n,[x-u[0]/2,y-u[1]/2,h-u[2]/2],r,u,a,b)};
  const fB=()=>{if(!S.n)return;gl.useProgram(Pb.p);uni(Pb);gl.uniform3fv(Pb.u.tint,L.amb.map((v,i)=>Math.min(1.12,v+L.lit[i]*.72)));gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlas);gl.uniform1i(Pb.u.tx,0);gl.bindVertexArray(Vs);gl.bindBuffer(gl.ARRAY_BUFFER,S.b);gl.bufferData(gl.ARRAY_BUFFER,S.f.subarray(0,S.n*7),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,S.n);S.n=0};
  const fC=()=>{if(!C.n)return;gl.useProgram(Pc.p);uni(Pc);gl.bindVertexArray(Vc);gl.bindBuffer(gl.ARRAY_BUFFER,C.b);gl.bufferData(gl.ARRAY_BUFFER,C.f.subarray(0,C.n*4),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,C.n);C.n=0};
  const uni=p=>{gl.uniformMatrix4fv(p.u.M,false,M);gl.uniform3fv(p.u.eye,eye);gl.uniform3fv(p.u.fogc,L.hor);gl.uniform1f(p.u.fogd,V.fogd||L.fogd)};
  const cv3=(p,c)=>{const i=C.n*4;C.f[i]=p[0];C.f[i+1]=p[1];C.f[i+2]=p[2];C.u[i+3]=c;C.n++},tri=(a,b,c,x,y=x,z=x)=>{if(C.n>47900)return;cv3(a,x);cv3(b,y);cv3(c,z)};
  const seg=(a,b,w0,w1,c,d=c)=>{const m=add(add(a,b),eye,-2),u=add(b,a,-1),n=nrm(cross(u,m)),p=add(a,n,w0),q=add(a,n,-w0),r=add(b,n,w1),s=add(b,n,-w1);tri(p,q,r,c,c,d);tri(q,r,s,c,d,d)};

  // 날개: f 앞, r 오른쪽, u 위
  const INK=pre([.13,.16,.24]),glider=(s,o)=>{const pz=o.pitch,c=Math.cos(s.a),n=Math.sin(s.a),cp=Math.cos(pz),sp=Math.sin(pz),b=s.b+(o.roll||0),cb=Math.cos(b),sb=Math.sin(b);
    const f=[c*cp,n*cp,sp],r0=[n,-c,0],u0=cross(r0,f),r=[0,1,2].map(i=>r0[i]*cb-u0[i]*sb),u=[0,1,2].map(i=>u0[i]*cb+r0[i]*sb),O=[s.x,s.y,s.h+o.lift],P=(F,R,U)=>[O[0]+f[0]*F+r[0]*R+u[0]*U,O[1]+f[1]*F+r[1]*R+u[1]*U,O[2]+f[2]*F+r[2]*R+u[2]*U],sun=site.sun;
    const shade=(a,b,c,k)=>{let m=nrm(cross(add(b,a,-1),add(c,a,-1)));const v=add(a,eye,-1);if(dot(m,v)>0)m=m.map(x=>-x);const l=dot(m,sun),under=m[2]<0;return pre(k.map((x,i)=>x*(L.amb[i]*.95+L.lit[i]*Math.max(0,l)*.9+(under?.12:.06))))};
    const COL=[[.93,.27,.22],[.98,.96,.9],[1,.76,.28],[.98,.96,.9],[.93,.27,.22],[.2,.5,.72]],NI=6,NJ=3,fl=Math.sin(o.tm*17)*.03*Math.min(1,s.v/12);
    const at=(i,j,d)=>{const q=i/NI,R=q*5.05,le=1.75-q*2.75,ch=mix(2.75,.5,q**1.15)*(1-.16*Math.sin(q*Math.PI)),t=j/NJ,bl=.34*Math.sin(Math.PI*Math.min(1,q*1.06))*Math.sin(Math.PI*(.18+t*.62));return P(le-ch*t,d*R,.1+q*.34+bl*(1+fl*t)+(j===NJ?fl*q*2:0))};
    for(const d of[-1,1]){for(let i=0;i<NI;i++)for(let j=0;j<NJ;j++){const a=at(i,j,d),b=at(i+1,j,d),e=at(i+1,j+1,d),g=at(i,j+1,d),k=COL[i],x=shade(a,b,e,j===0?k.map(v=>v*.94):k);tri(a,b,e,x);tri(a,e,g,x)}}
    fC();
    const w=Math.max(.022,o.px*1.1),ink=(a,b,k=1)=>seg(a,b,w*k,w*k,INK);for(const d of[-1,1]){for(let i=0;i<NI;i++){ink(at(i,0,d),at(i+1,0,d),1.5);ink(at(i,NJ,d),at(i+1,NJ,d));}for(let i=1;i<NI;i++)for(let j=0;j<NJ;j++)ink(at(i,j,d),at(i,j+1,d),.55);ink(at(NI,0,d),at(NI,NJ,d))}
    for(let j=0;j<NJ;j++)ink(at(0,j,1),at(0,j+1,1),1.1);
    const k=P(.25,0,.1),kp=P(.15,0,1.05),bar=-1.55,sw=-o.mx*.25,px=o.my*.55+.35;for(const d of[-1,1]){ink(k,P(.35,d*.72,bar),1.5);ink(kp,at(4,1,d),.45);ink(P(.35,d*.72,bar),at(4,0,d),.45)}ink(P(.35,-.72,bar),P(.35,.72,bar),1.7);ink(k,kp,1);ink(kp,P(-1,0,.1),.45);ink(kp,P(1.75,0,.1),.45);
    if(o.man!==false){ // 매달린 사람: 몸을 옮겨 날개를 기울인다
      const X=s.mx*.55,leg=o.leg,body=(t)=>{const F=mix(.62,-1.25,t)-px*.0+(-o.my*.28),D=mix(0,-.75,leg*Math.max(0,t-.15)/.85)*1.1;return[mix(F,-.1+t*-.25,leg),X,-1.0+Math.sin(t*Math.PI)*.07+D]},rad=[.26,.35,.36,.33,.31,.26,.2,.14],cr=[.9,.2,.18],cd=[.2,.18,.22],NS=9;
      const ringAt=(t,q)=>{const a=body(t),e=body(Math.min(1,t+.05)),z=body(Math.max(0,t-.05)),g=nrm([e[0]-z[0],0,e[2]-z[2]]),up=[-g[2],0,g[0]],O2=P(a[0],a[1],a[2]),L2=(y,zv)=>add(O2,[0,1,2].map(i=>r[i]*y+(f[i]*up[0]+u[i]*up[2])*zv));return Array.from({length:NS},(_,i)=>L2(Math.cos(i/NS*TAU)*q,Math.sin(i/NS*TAU)*q))};
      const R=rad.map((q,i)=>ringAt(i/(rad.length-1),q));for(let i=0;i<R.length-1;i++)for(let j=0;j<NS;j++){const a=R[i][j],b=R[i][(j+1)%NS],e=R[i+1][(j+1)%NS],g=R[i+1][j],x=shade(a,b,e,i>4?cd:cr);tri(a,b,e,x);tri(a,e,g,x)}
      const hb=body(0),hc=P(hb[0]+.16,X,hb[2]+.17),ball=(ce,q,kc)=>{const N1=7,N2=4,pt=(i,j)=>{const a=i/N1*TAU,e=(j/N2-.5)*Math.PI;return add(ce,[0,1,2].map(z=>(f[z]*Math.cos(a)*Math.cos(e)+r[z]*Math.sin(a)*Math.cos(e)+u[z]*Math.sin(e))*q))};for(let j=0;j<N2;j++)for(let i=0;i<N1;i++){const a=pt(i,j),b=pt(i+1,j),e=pt(i+1,j+1),g=pt(i,j+1),x=shade(a,b,e,kc);tri(a,b,e,x);tri(a,e,g,x)}};ball(hc,.4,cr);ball(add(hc,f,-.2),.34,[.97,.94,.86]);
      for(const d of[-1,1])seg(P(hb[0]-.1,X+d*.2,hb[2]),P(.35,d*.42,bar),.06,.05,pre([.8,.18,.17]));seg(P(.1,0,.1),P(hb[0]-.5,X,hb[2]+.2),.02,.02,INK);
      // 목도리
      const sc=trail;let p0=add(hc,f,-.2);if(!sc.length)for(let i=0;i<8;i++)sc.push(add(p0,f,-i*.25));sc[0]=p0;for(let i=1;i<sc.length;i++){const q=sc[i],z=sc[i-1];const g=[z[0]-q[0]+f[0]*.1,z[1]-q[1]+f[1]*.1,z[2]-q[2]+.03-Math.sin(o.tm*11-i)*.05],l=Math.hypot(...g)||1;sc[i]=[z[0]-g[0]/l*.24,z[1]-g[1]/l*.24,z[2]-g[2]/l*.24]}
      for(let i=0;i<7;i++)seg(sc[i],sc[i+1],.1,.1,pre([.98,.95,.87].map(v=>v*(i%2?1:.94))))}
    return{f,r,u,P}};

  V.toScreen=(x,y,h)=>{if(!M)return[0,0,-1];const c=i=>M[i]*x+M[i+4]*y+M[i+8]*h+M[i+12],w=c(3);return[(c(0)/w*.5+.5)*V.cw,(.5-c(1)/w*.5)*V.ch,w]};
  V.draw=(s,o)=>{const W=s.W,{dt,tm,still}=o;if(site!==W)V.site(W);const d=s.done,asp=V.w/V.h,fov=asp<1?1.16:.92;tny=Math.tan(fov/2);tnx=tny*asp;
    // 카메라: 날개 뒤. 표적이 앞에 있으면 표적을 화면에 남긴다
    const dist=clamp(5.7/tnx,9.5,17.5),tx=s.tx-s.x,ty=s.ty-s.y,td=hyp(tx,ty),ta=Math.atan2(ty,tx),wr=a=>Math.atan2(Math.sin(a),Math.cos(a));let c=V.cam;const gz=G(W,s.x,s.y);
    if(!c)c=V.cam={a:s.a,p:-.2,x:s.x,y:s.y,h:s.h,r:0,z:0,d:dist};const kk=1-Math.exp(-dt*(d?1.6:3.2));let wa=s.a,wp=-.16;if(!d){const off=wr(ta-s.a),seeable=Math.abs(off)<1.25;if(seeable)wa=s.a+off*.3;const tp=-Math.atan2(s.h-G(W,s.tx,s.ty),Math.max(6,td));wp=seeable?clamp(tp*.72+.1,-.95,-.1):-.3;if(s.agl<12)wp=mix(-.13,wp,ss(4,12,s.agl))}else{c.z+=dt;wa=c.a+(still?0:.25);wp=asp<1?-.78:-.42}
    c.a+=wr(wa-c.a)*kk*(d?.6:1);c.p+=(wp-c.p)*kk;c.r+=((still?0:-s.b*.28)-c.r)*kk;c.d+=((d?dist*(asp<1?1.75:1.05):dist)-c.d)*kk;const k2=1-Math.exp(-dt*14);c.x+=(s.x-c.x)*k2;c.y+=(s.y-c.y)*k2;c.h+=(s.h-c.h)*k2;V.shake*=Math.exp(-dt*6);const sh=still?0:V.shake;
    const cp=Math.cos(c.p),sp=Math.sin(c.p);Fv=[Math.cos(c.a)*cp,Math.sin(c.a)*cp,sp];const r0=[Math.sin(c.a),-Math.cos(c.a),0],u0=cross(r0,Fv),cr=Math.cos(c.r),sr=Math.sin(c.r);Rv=[0,1,2].map(i=>r0[i]*cr+u0[i]*sr);Uv=[0,1,2].map(i=>u0[i]*cr-r0[i]*sr);
    c.u??=asp<1?.42:.34;c.u+=((d?asp<1?-.3:.05:asp<1?.42:.34)-c.u)*kk*.6;c.s=(c.s||0)+((d&&asp>1?.3:0)-(c.s||0))*kk*.6;const up=c.d*c.u,sx=c.d*c.s;eye=[c.x-Fv[0]*c.d+Rv[0]*sx+(Math.random()-.5)*sh,c.y-Fv[1]*c.d+Rv[1]*sx+(Math.random()-.5)*sh,c.h-Fv[2]*c.d+up+(Math.random()-.5)*sh];eye[2]=Math.max(eye[2],G(W,eye[0],eye[1])+2.2);
    const nr=.5,fr=3200,A=1/tnx,B=1/tny,z1=(fr+nr)/(nr-fr),z2=2*fr*nr/(nr-fr),t0=-dot(Rv,eye),t1=-dot(Uv,eye),t2=dot(Fv,eye);M=new Float32Array([Rv[0]*A,Uv[0]*B,-Fv[0]*z1,Fv[0],Rv[1]*A,Uv[1]*B,-Fv[1]*z1,Fv[1],Rv[2]*A,Uv[2]*B,-Fv[2]*z1,Fv[2],t0*A,t1*B,t2*z1+z2,-t2]);
    gl.viewport(0,0,V.w,V.h);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(Ps.p);const u=Ps.u;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,ridge);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,nt);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D_ARRAY,gr);gl.uniform1i(u.ridge,0);gl.uniform1i(u.nz,1);gl.uniform3fv(u.F,Fv);gl.uniform3fv(u.Ri,Rv);gl.uniform3fv(u.Up,Uv);gl.uniform2f(u.tn,tnx,tny);for(const k of['top','hor','sunc','mnt'])gl.uniform3fv(u[k],L[k]);gl.uniform3fv(u.sun,W.sun);gl.uniform1f(u.mh,W.k==='fog'?0:W.k==='snow'?.2:.25);gl.bindVertexArray(Vq);gl.drawArrays(gl.TRIANGLES,0,3);
    // 먼 구름
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const far=clouds.filter(c=>!c.th).map(c=>({...c,d:hyp(c.x-eye[0],c.y-eye[1])})).sort((a,b)=>b.d-a.d),cc=rgba(L.hor.map((v,i)=>mix(1,v,.12)),.97);V.fogd=L.fogd*3;for(const c of far)stand(c.k,c.x,c.y,c.h-c.w*.2,c.w,cc,rgba([0,1,0],0));fB();V.fogd=0;
    // 땅
    gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.useProgram(Pt.p);const q=Pt.u;uni(Pt);gl.uniform1i(q.gr,2);gl.uniform1i(q.nz,1);const wd=[Math.cos(W.dir),Math.sin(W.dir)];gl.uniform4f(q.tgt,s.tx,s.ty,W.R,1);const gs=o.guess&&!d?guess(s):null;gl.uniform4f(q.mark,...(gs||[0,0]),gs?ss(3,10,s.agl)*.95:0,gs&&hyp(gs[0]-s.tx,gs[1]-s.ty)<W.R?1:0);gl.uniform4f(q.glid,s.x-W.sun[0]*Math.min(4,s.agl*.1),s.y-W.sun[1]*Math.min(4,s.agl*.1),s.a,d?.9:clamp(1-s.agl/70,.12,1));
    const wo=new Float32Array(24);W.woods.forEach((w,i)=>wo.set([w.x,w.y,w.r,1],i*4));gl.uniform4fv(q.wood,wo);gl.uniform3fv(q.sun,W.sun);gl.uniform3fv(q.lit,L.lit);gl.uniform3fv(q.amb,L.amb);gl.uniform2fv(q.wd,wd);gl.uniform1f(q.tm,s.t+(d?c.z:0));gl.uniform1f(q.gst,W.gust);gl.uniform1f(q.snow,L.snow||0);gl.uniform1f(q.dry,0);gl.uniform1f(q.sea,W.k==='sea'?1:0);gl.uniform1f(q.seed,(W.seed*13+W.lv*5)%97*.37);gl.uniform1f(q.w0,W.w0);gl.uniform1f(q.shade,W.k==='fog'||W.k==='snow'?0:1);
    gl.bindVertexArray(Vt);gl.drawElements(gl.TRIANGLES,GN*GN*6,gl.UNSIGNED_INT,0);
    // 세운 것들: 먼 것부터
    gl.enable(gl.BLEND);gl.depthMask(false);const Z=[],depth=(x,y,h)=>(x-eye[0])*Fv[0]+(y-eye[1])*Fv[1]+(h-eye[2])*Fv[2],put=(x,y,h,f)=>{const z=depth(x,y,h);if(z>.6)Z.push([z,f])},sn=rgba([L.snow?.62:0,0,0],0),sway=Math.sin(tm*1.9)*.12+W.w0*.06;
    const TK=W.k==='snow'?['fir','fir','tr2','tr3','fir','tr3']:W.k==='ridge'?['pine','tr2','tr3','pine','tr3','tr2']:W.k==='calm'?['tr0','cherry','tr1','poplar','cherry','tr0']:['tr0','tr1','tr2','tr3','poplar','tr0'];
    for(const t of W.trees)put(t.x,t.y,t.h,()=>{const k=TK[t.k];stand(k,t.x,t.y,t.h-.25,11*t.s/ratio(k)*.95,Wh,k==='fir'?Z0:sn,t.k&1,Math.sin(tm*1.6+t.x)*.1*W.w0*.3)});
    const PW={house:15,barn:13,hay:6,mill:16,tower:17,boat:13,searock:12};for(const p of W.props)put(p.x,p.y,p.h,()=>stand(p.k,p.x,p.y,p.h-.3+(p.k==='boat'?Math.sin(tm*1.4+p.x)*.3:0),PW[p.k],Wh,sn));
    for(const c of clouds){const q=c.th?ss(c.w*.55,c.w*1.15,hyp(c.x-eye[0],c.y-eye[1],c.h-eye[2]))*.95:0;if(q>.02)put(c.x,c.y,c.h,()=>stand(c.k,c.x,c.y,c.h-c.w*.08,c.w,rgba([1,1,1],q),rgba([0,.8,.4],0)))}
    // 모닥불과 연기: 높이마다 바람이 어디로 가는지 보여 준다
    const fx=s.tx+wd[0]*(W.R+7)-wd[1]*5,fy=s.ty+wd[1]*(W.R+7)+wd[0]*5,fz=Math.max(G(W,fx,fy),-1);if((V.smk-=dt)<0&&smoke.length<74){V.smk=.34;smoke.push({x:fx,y:fy,h:fz+1.6,t:0,r:Math.random()*6})}
    for(const p of smoke){p.t+=dt;const a=air(W,p.x,p.y,p.h,s.t);p.x+=a[0]*dt;p.y+=a[1]*dt;p.h+=(2.1+a[2]*.5)*dt;if(p.h<G(W,p.x,p.y)+.5)p.h=G(W,p.x,p.y)+.5}for(let i=smoke.length;i--;)if(smoke[i].t>25)smoke.splice(i,1);
    put(fx,fy,fz,()=>{stand('camp',fx,fy,fz-.1,5);stand((tm*8|0)%2?'fl0':'fl1',fx,fy,fz+.5,2.8,Wh,rgba([0,1,W.k==='fog'?.75:0],0),(tm*5|0)%2);if(W.k==='fog')puffy('puff',fx,fy,fz+3,20,rgba([1,.72,.34],.34),rgba([0,1,.9],.55))});
    const sc=W.k==='snow'||W.k==='fog'?[.62,.66,.74]:[1,1,1];for(const p of smoke)put(p.x,p.y,p.h,()=>puffy('puff',p.x,p.y,p.h,2.4+p.t*.62,rgba(sc,.62*Math.min(1,p.t*1.6)*(1-p.t/25)),rgba([0,.6,W.k==='fog'?.4:0],0),p.r));
    for(let i=0;i<W.orbs.length;i++){const b=W.orbs[i];if(!s.orb[i])put(b.x,b.y,b.h,()=>{const f=Math.sin(tm*2+i)*.6,g=.5+.5*Math.sin(tm*4+i);puffy('puff',b.x,b.y,b.h+f,9+g*2,rgba([1,.86,.4],.55),rgba([0,1,.7],.5));puffy('bu1',b.x,b.y,b.h+f,4.6,rgba([1.0,1,1]),rgba([0,1,.5],0),Math.sin(tm+i)*.3)})}
    for(const p of parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.h+=p.vh*dt;p.vh-=5*dt;p.vx*=1-dt*1.4;p.vy*=1-dt*1.4;if(p.k)put(p.x,p.y,p.h,()=>puffy(p.k,p.x,p.y,Math.max(p.h,G(W,p.x,p.y)+.3),p.w*(1+p.t),rgba(p.c,.9*(1-p.t/p.T)),rgba([0,.5,0],0)))}for(let i=parts.length;i--;)if(parts[i].t>parts[i].T)parts.splice(i,1);
    if(d&&!d.bad){const px=s.x-Fv[0]*(asp<1?3:1.6)-Rv[0]*(asp<1?2.7:2.5),py=s.y-Fv[1]*(asp<1?3:1.6)-Rv[1]*(asp<1?2.7:2.5),pz=G(W,px,py);put(px,py,pz,()=>stand(d.ok?(c.z*2.2|0)%2&&c.z<3?'f1':'f0':'b0',px,py,pz+(d.ok&&!still?Math.abs(Math.sin(c.z*6.5))*.9*Math.max(0,1-c.z/2.4):0),1.9))}
    Z.sort((a,b)=>b[0]-a[0]);const gd=depth(s.x,s.y,s.h);let i=0;for(;i<Z.length&&Z[i][0]>gd;i++)Z[i][1]();fB();
    // 떠다니는 바람: 흰 줄은 옆바람, 따뜻한 줄은 오르는 바람, 푸른 줄은 내리는 바람
    if(!d||c.z<4)while(streak.length<(W.k==='calm'?34:80)){const a=Math.random()*TAU,e=8+Math.random()*64,x=s.x+Fv[0]*26+Math.cos(a)*e,y=s.y+Fv[1]*26+Math.sin(a)*e,g=G(W,x,y);streak.push({x,y,h:clamp(s.h+(Math.random()-.55)*36,g+.6,g+190),t:0,T:1.3+Math.random()*1.5})}
    for(const p of streak){p.t+=dt;const a=air(W,p.x,p.y,p.h,s.t),k=Math.sin(Math.min(1,p.t/p.T)*Math.PI);p.x+=a[0]*dt*1.2;p.y+=a[1]*dt*1.2;p.h+=a[2]*dt*2.2;const w=a[2],cc=w>.7?mixc([1,1,1],[1,.8,.3],ss(.7,2.2,w)):w<-.8?mixc([1,1,1],[.3,.55,1],ss(.8,2.4,-w)):[1,1,1],l=.55,e=[p.x-a[0]*l,p.y-a[1]*l,p.h-a[2]*l*1.8],q=Math.hypot(p.x-eye[0],p.y-eye[1],p.h-eye[2]),th=.02+q*.0012;if(q>5&&depth(p.x,p.y,p.h)>1)seg(e,[p.x,p.y,p.h],0,th,pre(cc,0),pre(cc,k*(.5+.4*Math.min(1,Math.abs(w)/2))))}for(let i=streak.length;i--;)if(streak[i].t>streak[i].T)streak.splice(i,1);
    if(W.k==='snow'||W.k==='rain'){const a=s.wind,n=W.k==='snow'?230:W.th.some(q=>hyp(s.x-q.x,s.y-q.y)<q.r*1.3)?200:24,f=W.k==='snow'?2.6:12;for(let i=0;i<n;i++){const h=j=>{const v=Math.sin((i+1)*12.9898+j*78.233)*43758.5453;return v-Math.floor(v)},S2=46,wv=(v,o)=>((v-o)%S2+S2)%S2-S2/2,x=eye[0]+Fv[0]*20+wv(h(1)*S2+a[0]*tm*1.5,eye[0]),y=eye[1]+Fv[1]*20+wv(h(2)*S2+a[1]*tm*1.5,eye[1]),z=eye[2]+wv(h(3)*S2-f*tm,eye[2]);if(depth(x,y,z)<1.5)continue;const k=W.k==='snow'?.05:.045;seg([x-a[0]*k*.6,y-a[1]*k*.6,z+f*k],[x,y,z],W.k==='snow'?.05:.006,W.k==='snow'?.05:.016,pre([1,1,1],.85))}}
    for(const q of W.th)if(q.rain){const r=XY();for(let i=0;i<26;i++){const a=(i/25*2-1)*q.r,f=(tm*1.7+i*.37)%1,x=q.x+r[0]*a,y=q.y+r[1]*a;for(let j=0;j<4;j++){const z=112-((j+f)/4)*112;seg([x,y,z],[x+2,y,z-20],.1,.5,pre([.86,.93,1],0),pre([.78,.87,.97],.4))}}}
    if(W.k==='thermal')for(const q of W.th)for(let i=0;i<3;i++){const a=tm*.5+i*2.1+q.x,R=q.r*.5+i*4,x=q.x+Math.cos(a)*R,y=q.y+Math.sin(a)*R,z=G(W,q.x,q.y)+52+i*11+Math.sin(tm*.3+i)*5,f=Math.sin(tm*5+i*2)*.5,t=[-Math.sin(a),Math.cos(a)];for(const d2 of[-1,1]){const m=[x+Math.cos(a)*d2*1.5,y+Math.sin(a)*d2*1.5,z+.5+f*.5];seg([x,y,z],m,.16,.12,INK);seg(m,[x+Math.cos(a)*d2*3-t[0],y+Math.sin(a)*d2*3-t[1],z+.1+f],.12,.02,INK)}}
    // 깃발
    {const w=air(W,s.tx,s.ty,7,s.t),l=Math.hypot(w[0],w[1])||1,bx=s.tx-wd[1]*(W.R+3),by=s.ty+wd[0]*(W.R+3),bz=G(W,bx,by),H=12;if(!(d&&hyp(bx-eye[0],by-eye[1])<26)){seg([bx,by,bz],[bx,by,bz+H+.5],.17,.12,INK);const str=ss(.3,4,l),n=8;let p=[bx,by,bz+H];for(let i=0;i<n;i++){const dr=(1-str)*.9,wv=Math.sin(tm*(4+l)-i*.9)*.5*(i/n+.2),q=[p[0]+w[0]/l*1.35*(1-dr*.7)-w[1]/l*wv*.3,p[1]+w[1]/l*1.35*(1-dr*.7)+w[0]/l*wv*.3,p[2]-dr*1.1+wv*.12],a=p,b=[p[0],p[1],p[2]-3.4+i*.2],e=q,g=[q[0],q[1],q[2]-3.2+i*.2],k=pre(i%2?[.99,.97,.91]:[.94,.28,.21]);tri(a,b,e,k);tri(b,e,g,k);seg(a,e,.07,.07,INK);seg(b,g,.07,.07,INK);if(i===n-1)seg(e,g,.07,.07,INK);p=q}}}
    gl.depthMask(true);fC();
    // 날개
    const bad=d&&d.bad,z=d?c.z:0;if(!(bad==='물에 빠짐'&&z>1.2)){const pxw=c.d*tny*2/V.h;glider(s,{pitch:bad?mix(s.vp||0,-.9,ss(0,.35,z)):d?mix(s.vp||0,.12,ss(0,.6,z)):s.vp=clamp(-(s.v-10)*.055+(s.my>0?s.my*.3:0),-.55,.5),roll:bad?ss(0,.5,z)*.7:0,lift:1.95*(bad?1-ss(0,.4,z)*.7:1),tm:s.t,px:pxw,mx:s.mx,my:s.my,leg:d?1:ss(9,3,s.agl),man:!d})}
    fC();gl.depthMask(false);for(;i<Z.length;i++)Z[i][1]();fB();
    if(d&&!d.bad&&d.d>1.2&&z>.35){const k=ss(.35,1,z),a=[s.tx,s.ty,G(W,s.tx,s.ty)+.35],b=[mix(s.tx,s.x,k),mix(s.ty,s.y,k),gz+.35];gl.disable(gl.DEPTH_TEST);seg(a,b,.1,.1,pre([1,1,1],.95));fC()}gl.depthMask(true)};
  const mixc=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  return V}
