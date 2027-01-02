// 행성 빚기: 땅을 만들고(높이 자료), planet-sim.js 에 날씨를 물어 공 모양 행성에 그린다(WebGL2). 바람 알갱이는 위에 겹친 2D 캔버스
(()=>{
const O=document.querySelector('.pn');if(!O)return;
const $=s=>O.querySelector(s),$$=s=>[...O.querySelectorAll(s)],C=JSON.parse(O.dataset.cfg),BI=C.bi,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,D=Math.PI/180;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.paper==='ink';
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-44032;return w+(c>=0&&c%28?a:b)};
const S=globalThis.PlanetSim,{NX,NY,N,COS}=S,W=512,H=256,WH=W*H;

// ── 지금 행성. s 는 자전(log2, 0 이 하루 24시간), dabs 는 손으로 빚은 자국
const DEF={s:0,rev:0,tilt:23.4,sea:71,seed:0,dabs:[],name:''};let P={...DEF,dabs:[]},base=null,sorted=null,Z=new Float32Array(WH),R=null,prevR=null,last='start',busy=false,want=false;
const day=()=>24*2**P.s*(P.rev?-1:1),dayT=s=>{const h=24*2**s;return h<36?Math.round(h)+'시간':(h/24<4&&h%24?(h/24).toFixed(1):Math.round(h/24))+'일'};

// ── 땅 만들기
let sd=1;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const PT=new Uint8Array(512);function mix(seed){sd=(seed*7919+13)%2147483646+1;const p=[...Array(256).keys()];for(let i=255;i;i--){const j=Math.floor(rnd()*(i+1));[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)PT[i]=p[i&255]}
const G3=(h,x,y,z)=>{h&=15;const u=h<8?x:y,v=h<4?y:h===12||h===14?x:z;return(h&1?-u:u)+(h&2?-v:v)},fd=t=>t*t*t*(t*(t*6-15)+10);
function ns(x,y,z){const X=Math.floor(x),Y=Math.floor(y),q=Math.floor(z);x-=X;y-=Y;z-=q;const u=fd(x),v=fd(y),w=fd(z),a=PT[(X&255)]+(Y&255),b=PT[(X+1)&255]+(Y&255),A=PT[a&255]+(q&255),B=PT[(a+1)&255]+(q&255),c=PT[b&255]+(q&255),d=PT[(b+1)&255]+(q&255),L=(a,b,t)=>a+t*(b-a);
 return L(L(L(G3(PT[A&255],x,y,z),G3(PT[c&255],x-1,y,z),u),L(G3(PT[B&255],x,y-1,z),G3(PT[d&255],x-1,y-1,z),u),v),L(L(G3(PT[(A+1)&255],x,y,z-1),G3(PT[(c+1)&255],x-1,y,z-1),u),L(G3(PT[(B+1)&255],x,y-1,z-1),G3(PT[(d+1)&255],x-1,y-1,z-1),u),v),w)}
const fb=(x,y,z,o)=>{let a=0,k=.5;for(let i=0;i<o;i++){a+=k*ns(x,y,z);x*=2.03;y*=2.03;z*=2.03;k*=.5}return a};
const XYZ=new Float32Array(WH*3);for(let j=0;j<H;j++){const f=(-90+(j+.5)*180/H)*D,c=Math.cos(f);for(let i=0;i<W;i++){const l=(-180+(i+.5)*360/W)*D,k=(j*W+i)*3;XYZ[k]=c*Math.sin(l);XYZ[k+1]=Math.sin(f);XYZ[k+2]=c*Math.cos(l)}}
// 판 열두 장이 떠다니다 부딪친 자리에 산맥이 선다
function grow(seed){mix(seed);const pl=Array.from({length:13},(_,i)=>{const y=rnd()*1.8-.9,a=rnd()*6.283,c=Math.sqrt(1-y*y),m=[rnd()-.5,rnd()-.5,rnd()-.5];return{p:[c*Math.sin(a),y,c*Math.cos(a)],m,h:i<5?1:0}});
 const z=new Float32Array(WH);for(let n=0;n<WH;n++){const x=XYZ[n*3],y=XYZ[n*3+1],q=XYZ[n*3+2],wx=x+.55*fb(x*1.7+9,y*1.7,q*1.7,3),wy=y+.55*fb(x*1.7,y*1.7+31,q*1.7,3),wz=q+.55*fb(x*1.7,y*1.7,q*1.7+57,3);
  let a=-9,b=-9,A=pl[0],B=pl[0];for(const t of pl){const d=wx*t.p[0]+wy*t.p[1]+wz*t.p[2];if(d>a){b=a;B=A;a=d;A=t}else if(d>b){b=d;B=t}}
  const e=cl((a-b)/.16),push=(A.m[0]-B.m[0])*(B.p[0]-A.p[0])+(A.m[1]-B.m[1])*(B.p[1]-A.p[1])+(A.m[2]-B.m[2])*(B.p[2]-A.p[2]);
  const bl=.5+.5*e,hc=A.h*bl+B.h*(1-bl),f=fb(x*2.3+5,y*2.3,q*2.3,5),rg=1-Math.abs(fb(x*5,y*5+8,q*5,4))*3.2;
  z[n]=-3400+3900*hc+2600*f+(push>.05?cl(push*3.2)*Math.exp(-(((a-b)/.05)**2))*(900+3600*cl(rg))*(hc*.75+.25):0)}return z}
let earth=null;const loadEarth=()=>earth?Promise.resolve(earth):new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,W,H).data,z=new Float32Array(WH);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=(d[((H-1-j)*W+i)*4]-128)/127;z[j*W+i]=Math.sign(v)*v*v*8000-(v?0:5)}ok(earth=z)};im.onerror=no;im.src=C.earth});
// 바다의 몫을 맞추는 높이를 넓이로 재어 찾는다
function rank(){const k=new Uint32Array(WH).map((_,i)=>i).sort((a,b)=>base[a]-base[b]);let t=0;const c=new Float32Array(WH);for(let n=0;n<WH;n++){t+=Math.cos((-90+((k[n]/W|0)+.5)*180/H)*D);c[n]=t}sorted={k,c,t}}
const level=f=>{if(f<=0)return base[sorted.k[0]]-50;if(f>=1)return base[sorted.k[WH-1]]+200;let a=0,b=WH-1;while(a<b){const m=(a+b)>>1;sorted.c[m]<f*sorted.t?a=m+1:b=m}return base[sorted.k[a]]};
// 도구: 0 산 세우기, 1 땅 돋우기, 2 바다 파기
const TOOL=[{r:4.2,to:4300},{r:10,to:520},{r:10,to:-2600}];
function dab(z,d){const t=TOOL[d[2]],cr=Math.cos(t.r*1.35*D),la=d[1]*D,lo=d[0]*D,x=Math.cos(la)*Math.sin(lo),y=Math.sin(la),q=Math.cos(la)*Math.cos(lo),j0=Math.max(0,Math.floor((d[1]-t.r*1.4+90)/180*H)),j1=Math.min(H-1,Math.ceil((d[1]+t.r*1.4+90)/180*H));
 for(let j=j0;j<=j1;j++)for(let i=0;i<W;i++){const n=j*W+i,k=n*3,c=XYZ[k]*x+XYZ[k+1]*y+XYZ[k+2]*q;if(c<cr)continue;const a=Math.acos(Math.min(1,c))/D/t.r,e=a+.55*fb(XYZ[k]*7,XYZ[k+1]*7,XYZ[k+2]*7,3),w=cl(1.25-e*1.05);if(w<=0)continue;const to=t.to*(d[2]===0?w*(.72+.9*Math.abs(ns(XYZ[k]*22,XYZ[k+1]*22,XYZ[k+2]*22))):1);
  if(d[2]===2){if(z[n]>to)z[n]+=(to-z[n])*Math.min(1,w*1.6)}else if(z[n]<to)z[n]+=(to-z[n])*Math.min(1,w*1.6)}}
function shape(){const l=level(P.sea/100);for(let n=0;n<WH;n++)Z[n]=base[n]-l;for(const d of P.dabs)dab(Z,d);if(GL)GL.land(Z)}
// 셈 칸으로 모으기. 바다가 줄면 공기도 낮은 곳에 고이므로 높이는 온 행성의 평균 높이에서 잰다
function cells(){const land=new Float32Array(N),high=new Float32Array(N);let m=0,c=0,sea=0;for(let j=0;j<H;j++){const w=Math.cos((-90+(j+.5)*180/H)*D);for(let i=0;i<W;i++){const v=Z[j*W+i];c+=w;if(v>0)m+=w*v;else sea+=w}}const ref=Math.max(0,m/c-240);
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const y0=Math.floor(j*H/NY),y1=Math.max(y0+1,Math.ceil((j+1)*H/NY)),x0=Math.floor(i*W/NX),x1=Math.max(x0+1,Math.ceil((i+1)*W/NX));let a=0,b=0,q=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const v=Z[y*W+x%W];q++;if(v>0){a++;b+=v}}land[j*NX+i]=a/q;high[j*NX+i]=a?Math.max(0,b/a-ref):0}
 return{land,high,sea:sea/c,ref}}

// ── 셈은 뒤에서 돌린다. 안 되는 브라우저에서는 여기서 바로
let wk=null;try{wk=new Worker(C.sim);wk.onerror=()=>{wk=null;busy=false;ask()}}catch(e){}
let job=0,geo=null;
function ask(){if(busy){want=true;return}busy=true;want=false;geo=cells();const m={...geo,day:day(),tilt:P.tilt,id:++job},g=geo,done=r=>{busy=false;if(r.id!==job)return;got(r,g);if(want)ask()};O.classList.add('calc');
 if(wk){wk.onmessage=e=>done(e.data);wk.postMessage(m)}else setTimeout(()=>done({...S.run(m),id:m.id}),30)}
let from=null,mixT=1;
function got(r,g){O.classList.remove('calc');r.land=g.land;r.high=g.high;r.sea=g.sea;r.sum=sum(r);if(R){from=view.map(a=>a.slice());mixT=still?1:0}prevR=R;R=r;aim=field(r);if(!from||still){view=aim;from=null;mixT=1}report();pinned();quest();dirty=true;if(!raf)frame(performance.now())}

// ── 요약
function sum(r){const a=new Float64Array(9);let la=0,T=0,AR=0,hot=-99,cold=99,ice=0,pole=0,eq=0,pa=0,ea=0,lp=0;for(let n=0;n<N;n++){const j=n/NX|0,w=COS[j],f=r.land[n]>.5?1:0,d=Math.abs(S.LAT[j]/D);AR+=w;T+=w*r.MAT[n];if(f){a[r.K[n]]+=w;la+=w;lp+=w*r.MAP[n]}if(r.HOT[n]>hot)hot=r.HOT[n];if(r.COLD[n]<cold)cold=r.COLD[n];if(d>75){pole+=w*r.MAT[n];pa+=w}if(d<15){eq+=w*r.MAT[n];ea+=w}if(f?r.K[n]===8:r.MAT[n]<-4)ice+=w}
 return{bi:Array.from(a,x=>la?x/la:0),land:la/AR,T:T/AR,hot,cold,ice:ice/AR,pole:pole/pa,eq:eq/ea,bands:Math.max(1,Math.round(r.bands)),edge:r.edge,rain:la?lp/la:0}}

// ── 그릴 값: [갈래 빛깔 RGB ×3, 기온 ×12, 비 ×12, 습도 ×12, 바람 U ×12, V ×12, 한 해 비, 한 해 기온, 한 해 동서바람]
const PAL=BI.map(b=>hex(b.c));let view=null,aim=null;
function field(r){const f=[0,1,2].map(q=>Float32Array.from(r.K,k=>PAL[k][q]));for(const k of['T','P','RH','U','V'])for(let m=0;m<12;m++)f.push(r[k][m]);const u=new Float32Array(N);for(let m=0;m<12;m++)for(let n=0;n<N;n++)u[n]+=r.U[m][n]/12;f.push(r.MAP,r.MAT,u);
 // 기온은 바다 높이의 값으로 되돌려 둔다(그릴 때 산의 높이를 다시 뺀다)
 for(let m=0;m<12;m++){const t=new Float32Array(N);for(let n=0;n<N;n++)t[n]=r.T[m][n]+6.5e-3*r.high[n]*r.land[n];f[3+m]=t}return f}

// ── 화면. 가운데 경도 · 위도와 기운 각
const V=$('.pv'),cv=$('.pgl'),c2=$('.pw'),g2=c2.getContext('2d');let yaw=10,pit=14,roll=-23.4,spin=!still,flat=0,mode='land',mo=6,play=!still,X=0,Y=0,Dp=1,cx=0,cy=0,Rd=1,dirty=true,tool=-1,pin=null;
const phone=()=>innerWidth<=900;
function fit(){X=V.clientWidth;Y=V.clientHeight;Dp=Math.min(devicePixelRatio||1,phone()?2:1.75);cv.width=X*Math.min(Dp,1.5)*qk;cv.height=Y*Math.min(Dp,1.5)*qk;c2.width=X*Dp;c2.height=Y*Dp;
 const pl=phone()?0:O.querySelector('.pp').getBoundingClientRect().right-V.getBoundingClientRect().left,pr=phone()?X:O.querySelector('.pq').getBoundingClientRect().left-V.getBoundingClientRect().left,w=pr-pl,top=phone()?6:20,bot=phone()?56:86;
 cx=pl+w/2;cy=top+(Y-top-bot)/2;Rd=flat?Math.min(w*(phone()?.245:.24),(Y-top-bot)*.46):Math.min(w*.45,(Y-top-bot)*.455);dirty=true}
// 경위도 → 화면. 뒤쪽이면 null
function put(lo,la){if(flat){let x=((lo-yaw+540)%360+360)%360-180;return[cx+x/180*Rd*2,cy-la/90*Rd,1]}const a=(lo-yaw)*D,f=la*D,c=Math.cos(f),x=c*Math.sin(a),y=Math.sin(f),z=c*Math.cos(a),b=pit*D,y1=y*Math.cos(b)-z*Math.sin(b),z1=y*Math.sin(b)+z*Math.cos(b),r=roll*D;return[cx+(x*Math.cos(r)-y1*Math.sin(r))*Rd,cy-(x*Math.sin(r)+y1*Math.cos(r))*Rd,z1]}
function pick(px,py){if(flat){const x=(px-cx)/Rd/2*180,y=-(py-cy)/Rd*90;return Math.abs(x)<=180&&Math.abs(y)<=90?[((x+yaw+540)%360+360)%360-180,y]:null}let x=(px-cx)/Rd,y=-(py-cy)/Rd;const q=x*x+y*y;if(q>=1)return null;const r=roll*D,X1=x*Math.cos(r)+y*Math.sin(r),Y1=-x*Math.sin(r)+y*Math.cos(r),z=Math.sqrt(1-q),b=pit*D,y0=Y1*Math.cos(b)+z*Math.sin(b),z0=-Y1*Math.sin(b)+z*Math.cos(b);return[((Math.atan2(X1,z0)/D+yaw+540)%360+360)%360-180,Math.asin(cl(y0,-1,1))/D]}

const GL=(()=>{const g=cv.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'low-power'});if(!g)return null;
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.warn(g.getShaderInfoLog(o));return o},Q=g.createProgram();
 g.attachShader(Q,sh(g.VERTEX_SHADER,'#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}'));
 g.attachShader(Q,sh(g.FRAGMENT_SHADER,`#version 300 es
precision highp float;precision highp sampler3D;out vec4 o;uniform sampler2D tz,tb,tm,ta;uniform sampler3D tn;uniform vec3 c;uniform vec2 res;uniform vec3 v;uniform float flt,t,md,dk,sun;uniform vec3 ink,sd,vw;uniform float wet,hq;
const float PI=3.14159265;
float n(vec3 p){return texture(tn,p*.0625).r;}
float f3(vec3 p){return n(p)*.55+n(p*2.03+7.)*.28+n(p*4.1+3.)*.17;}
float rdg(vec3 p){float a=1.-abs(n(p)*2.-1.),b=1.-abs(n(p*2.3+5.)*2.-1.);return a*a*.7+b*b*.3;}
float dec(float e){e=(e*255.-128.)/127.;return e;}
// 네 번 읽어 매끈하게(3차 B 스플라인). 바닷가가 계단으로 보이지 않게
vec4 bic(vec2 u){vec2 s=vec2(512.,256.);u=u*s-.5;vec2 f=fract(u);u-=f;vec2 a=f*f,b=a*f,w0=(1.-3.*f+3.*a-b)/6.,w1=(4.-6.*a+3.*b)/6.,w2=(1.+3.*f+3.*a-3.*b)/6.,w3=b/6.,g0=w0+w1,g1=w2+w3,h0=(u-.5+w1/g0)/s,h1=(u+1.5+w3/g1)/s;return mix(mix(texture(tz,vec2(h1.x,h1.y)),texture(tz,vec2(h0.x,h1.y)),g0.x),mix(texture(tz,vec2(h1.x,h0.y)),texture(tz,h0),g0.x),g0.y);}
vec3 ramp(vec3 a,vec3 b,vec3 m,float x){return x<.5?mix(a,m,x*2.):mix(m,b,x*2.-1.);}
void main(){vec2 q=(gl_FragCoord.xy-c.xy)/c.z;float la,lo,al=1.,r=length(q),nz=1.,px=1./c.z;vec3 L;
 if(flt>.5){if(abs(q.x)>2.||abs(q.y)>1.){o=vec4(0);return;}lo=q.x*.5*PI+v.x;la=q.y*.5*PI;}
 else{if(r>1.34){o=vec4(0);return;}
  if(r>1.){float a=(1.-smoothstep(1.,1.16,r));a*=a*.5;vec2 su=vec2(dot(sd,vec3(cos(v.x),0.,-sin(v.x))),dot(sd,vec3(-sin(v.y)*sin(v.x),cos(v.y),-sin(v.y)*cos(v.x))));su=vec2(su.x*cos(v.z)-su.y*sin(v.z),su.x*sin(v.z)+su.y*cos(v.z));a*=.62+.55*smoothstep(-.8,.7,dot(q/r,su));vec3 h=mix(vec3(.45,.72,.86),vec3(.35,.62,.82),dk);o=vec4(h*a,a);al=1.-smoothstep(1.,1.+px*1.6,r);if(al<=0.)return;q/=r*1.0005;r=.9995;}
  float cr=cos(v.z),sr=sin(v.z);vec2 w=vec2(q.x*cr+q.y*sr,-q.x*sr+q.y*cr);nz=sqrt(max(0.,1.-dot(q,q)));float cb=cos(v.y),sb=sin(v.y);float y=w.y*cb+nz*sb,z=-w.y*sb+nz*cb;la=asin(clamp(y,-1.,1.));lo=atan(w.x,z)+v.x;}
 vec2 uv=vec2(lo/(2.*PI)+.5,la/PI+.5);vec3 p=vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo));
 vec3 w3=vec3(f3(p*9.),f3(p*9.+19.),f3(p*9.+41.))-.5;vec2 wb=uv+vec2(w3.x*.045/max(.2,cos(la)),w3.y*.06);
 vec2 wz=uv+w3.zx*vec2(.006/max(.25,cos(la)),.008);
 vec4 tz0=bic(wz);float e=dec(tz0.r)+(f3(p*26.)-.5)*.055;float km=sign(e)*e*e*8.;
 vec4 m=texture(tm,uv+w3.xy*.012);float T=m.r*120.-60.-6.5*max(0.,km-sun);
 float co=tz0.a-.502+(f3(p*26.)-.5)*.045;float fw=max(fwidth(co),.007);float land=smoothstep(-fw,fw,co);if(land>.5)km=max(km,0.);else km=0.;
 vec3 bi=texture(tb,wb).rgb,lc=bi;float gr=f3(p*13.)*.7+n(p*60.)*.3;
 vec3 E=vec3(cos(lo),0.,-sin(lo)),Nn=vec3(-sin(la)*sin(lo),cos(la),-sin(la)*cos(lo));vec2 sh=flt>.5?vec2(-.72,.7):normalize(vec2(dot(sd,E),dot(sd,Nn))+vec2(-.16,.22));
 vec2 gd=(tz0.gb-.5)*vec2(1.,-1.);float rg=0.;if(hq>.5){vec3 hd=E*sh.x+Nn*sh.y;float k=smoothstep(.15,1.6,km)+.16*land;rg=(rdg(p*34.+w3*1.4+hd*.34)-rdg(p*34.+w3*1.4-hd*.34))*k*-.42;}
 float hs=-dot(gd,sh)*3.1+rg*(1.+.9*smoothstep(1.2,4.,km));hs*=smoothstep(.02,.38,cos(la));hs=hs<0.?hs/(1.-hs*2.1):hs/(1.+hs*1.5);
 lc=mix(lc,vec3(.80,.68,.60),smoothstep(1.6,4.4,km-sun)*.55);lc*=hs<0.?mix(vec3(1.),vec3(.34,.42,.6),-hs*1.25):vec3(1.)+hs*vec3(.84,.78,.62);lc*=.86+.28*gr;
 float dp=sqrt(clamp(-e,0.,1.));vec3 oc=mix(vec3(.70,.885,.88),vec3(.235,.525,.69),smoothstep(.08,.9,dp));oc*=.93+.15*f3(p*7.+3.);oc=mix(oc,vec3(.78,.92,.9),(1.-smoothstep(0.,.2,-e))*.5);
 if(md>.5){vec4 a=texture(ta,uv);vec3 k;if(md<1.5){k=ramp(vec3(.16,.33,.6),vec3(.78,.27,.14),vec3(.97,.94,.85),clamp(a.r,0.,1.));}else if(md<2.5)k=ramp(vec3(.97,.92,.78),vec3(.07,.2,.42),vec3(.35,.68,.72),clamp(a.g,0.,1.));else k=ramp(vec3(.965,.70,.40),vec3(.33,.65,.80),vec3(.97,.965,.93),clamp(a.b,0.,1.));
  lc=k*(1.+hs*.42)*(.95+.1*gr);oc=mix(k,oc,.18)*(.97+.06*gr);}
 vec3 col=mix(oc,lc,land);
 if(md<.5){float sn=smoothstep(-1.,-7.,T+(gr-.5)*9.);col=mix(col,vec3(.965,.98,.99)*(hs<0.?mix(vec3(1.),vec3(.42,.56,.8),-hs*1.15):vec3(1.+hs*.16)),land*sn*.94*wet);float si=smoothstep(-3.5,-8.,T+(gr-.5)*8.);col=mix(col,vec3(.9,.95,.965),(1.-land)*si*.93);}
 float si0=md<.5?smoothstep(-3.5,-8.,T):0.;float li=1.-smoothstep(.2,1.35,abs(co)/fw);float wk=(1.-smoothstep(0.,.05,-co))*step(co,0.);col*=1.-wk*.1;col=mix(col,ink,li*.58*(flt>.5?1.:smoothstep(.0,.3,nz)));
 if(md<.5){vec2 wd=(m.ba-.5);float a=fract(t*.055),b=fract(a+.5);vec3 dx=vec3(cos(lo),0.,-sin(lo))*wd.x+vec3(-sin(la)*sin(lo),cos(la),-sin(la)*cos(lo))*wd.y;
  vec3 s=p*vec3(3.4,5.2,3.4);float c0=f3(s-dx*a*2.6+t*.004),c1=f3(s-dx*b*2.6+11.+t*.004);float cn=mix(c0,c1,abs(a*2.-1.));float cv=m.g;
  float lw=.69-.36*cv,hw=.84-.3*cv,am=.25+.72*cv;if(hq>.5)cn+=(n(s*9.+t*.01)-.5)*.085+(n(s*19.)-.5)*.04;float cd=smoothstep(lw,hw,cn)*am,sf=0.,lt=1.;
  if(hq>.5){vec3 tl=flt>.5?E*-.7+Nn*.7:normalize(sd-p*dot(sd,p)+.001);vec3 s2=(p+tl*.03)*vec3(3.4,5.2,3.4);float c2=mix(f3(s2-dx*a*2.6+t*.004),f3(s2-dx*b*2.6+11.+t*.004),abs(a*2.-1.));sf=smoothstep(lw+.02,hw+.02,c2)*am;lt=1.-clamp((c2-cn)*3.4+sf*.24,0.,.55);}
  col*=mix(vec3(1.),vec3(.52,.63,.78),sf*(1.-cd)*.62*wet);
  // 바다에 비친 해: 바람이 센 곳은 넓고 흐리게
  if(flt<.5){vec3 nn=normalize(p+(vec3(n(p*48.+t*.06),n(p*48.+31.-t*.05),n(p*48.+57.))-.5)*.07);float hh=max(dot(nn,normalize(sd+vw)),0.),wv=clamp(length(wd)*3.,0.,1.);col+=vec3(1.,.95,.83)*(pow(hh,mix(230.,90.,wv))*.5+pow(hh,18.)*.13)*(1.-land)*(1.-si0)*(1.-cd)*smoothstep(0.,.25,dot(p,sd));}
  col=mix(col,mix(vec3(.66,.74,.85),vec3(1.,.997,.99),lt),cd*.9*wet);}
 // 밤과 낮의 경계: 해가 낮아질수록 따뜻하게, 넘어가면 남색으로
 if(flt<.5){float nl=dot(p,sd),dy=smoothstep(-.3,.34,nl),w0=exp(-pow((nl-.06)/.13,2.));col*=mix(md<.5?vec3(.34,.43,.66):vec3(.66,.67,.7),vec3(1.),dy);col+=vec3(.16,.07,.0)*w0*.55*(md<.5?1.:.3);
  float fr=pow(1.-nz,2.6);col=mix(col,mix(vec3(.16,.27,.5),vec3(.66,.86,.98),dy),fr*(md<.5?.62:.16));}
 o=mix(o,vec4(col,1.),al);
}`));
 g.bindAttribLocation(Q,0,'p');g.linkProgram(Q);if(!g.getProgramParameter(Q,g.LINK_STATUS)){console.warn(g.getProgramInfoLog(Q));return null}g.useProgram(Q);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 const U={};for(const k of['tz','tb','tm','ta','tn','c','res','v','flt','t','md','dk','sun','ink','wet','sd','vw','hq'])U[k]=g.getUniformLocation(Q,k);
 const tex=(u,t3)=>{const x=g.createTexture(),T=t3?g.TEXTURE_3D:g.TEXTURE_2D;g.activeTexture(g.TEXTURE0+u);g.bindTexture(T,x);g.texParameteri(T,g.TEXTURE_WRAP_S,g.REPEAT);g.texParameteri(T,g.TEXTURE_WRAP_T,t3?g.REPEAT:g.CLAMP_TO_EDGE);if(t3)g.texParameteri(T,g.TEXTURE_WRAP_R,g.REPEAT);g.texParameteri(T,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(T,g.TEXTURE_MAG_FILTER,g.LINEAR);return x};
 const tz=tex(0),tb=tex(1),tm=tex(2),ta=tex(3),tn=tex(4,1);g.pixelStorei(g.UNPACK_ALIGNMENT,1);
 {const M=32,d=new Uint8Array(M**3);let s=1;for(let i=0;i<d.length;i++){s=(s*16807)%2147483647;d[i]=s%256}// 이웃과 섞어 부드럽게
  const e=new Uint8Array(M**3);for(let z=0;z<M;z++)for(let y=0;y<M;y++)for(let x=0;x<M;x++){let a=0;for(const[u,v,w]of[[0,0,0],[1,0,0],[0,1,0],[0,0,1]])a+=d[((z+w)%M*M+(y+v)%M)*M+(x+u)%M];e[(z*M+y)*M+x]=cl((a/4-127.5)*1.75+127.5,0,255)}g.texImage3D(g.TEXTURE_3D,0,g.R8,M,M,M,0,g.RED,g.UNSIGNED_BYTE,e)}
 ['tz','tb','tm','ta','tn'].forEach((k,i)=>g.uniform1i(U[k],i));g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
 let lost=false;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
 const up=(u,w,h,d)=>{g.activeTexture(g.TEXTURE0+u);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,d)};
 const sm=new Float32Array(WH),bz=new Uint8Array(WH*4),b1=new Uint8Array(N*4),b2=new Uint8Array(N*4),b3=new Uint8Array(N*4);
 return{land(z){for(let n=0;n<WH;n++)sm[n]=z[n]/(300+Math.abs(z[n]));for(let j=0;j<H;j++){const c=Math.max(.15,Math.cos((-90+(j+.5)*180/H)*D)),jn=Math.min(H-1,j+1)*W,js=Math.max(0,j-1)*W;for(let i=0;i<W;i++){const n=j*W+i,v=z[n],s=Math.sqrt(Math.min(1,Math.abs(v)/8000));bz[n*4]=128+Math.round((v>0?s:-s)*127);const gx=(Math.max(0,z[j*W+(i+1)%W])-Math.max(0,z[j*W+(i+W-1)%W]))/c,gy=Math.max(0,z[jn+i])-Math.max(0,z[js+i]);bz[n*4+1]=cl(127.5+gx/2200*127.5,0,255);bz[n*4+2]=cl(127.5-gy/2200*127.5,0,255);const l=j*W+(i+W-1)%W,q=j*W+(i+1)%W,U=(a)=>sm[jn+a]+sm[js+a];bz[n*4+3]=cl(.5+(sm[n]*4+2*(sm[l]+sm[q]+U(i))+U((i+W-1)%W)+U((i+1)%W))/32,0,1)*255}}up(0,W,H,bz)},
  year(f){for(let n=0;n<N;n++){const k=n*4;b1[k]=f[0][n];b1[k+1]=f[1][n];b1[k+2]=f[2][n];b1[k+3]=255;b3[k]=cl((f[64][n]+30)/60)*255;b3[k+1]=Math.sqrt(cl(f[63][n]/3000))*255;b3[k+2]=cl(.5+f[65][n]/15)*255;b3[k+3]=255}up(1,NX,NY,b1);up(3,NX,NY,b3)},
  month(f,m){const a=Math.floor(m)%12,b=(a+1)%12,k=m-Math.floor(m),L=(q,n)=>f[q+a][n]*(1-k)+f[q+b][n]*k;for(let n=0;n<N;n++){const i=n*4;b2[i]=cl((L(3,n)+60)/120)*255;b2[i+1]=cl(Math.sqrt(L(15,n)/260)*.75+(L(27,n)-.35)*.55)*255;b2[i+2]=cl(.5+L(39,n)/24)*255;b2[i+3]=cl(.5+L(51,n)/24)*255}up(2,NX,NY,b2)},
  draw(t){if(lost)return;const k=cv.width/X;g.viewport(0,0,cv.width,cv.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.uniform3f(U.c,cx*k,(Y-cy)*k,Rd*k);g.uniform2f(U.res,cv.width,cv.height);g.uniform3f(U.v,yaw*D,pit*D,roll*D);g.uniform1f(U.flt,flat);g.uniform1f(U.t,t%4000);g.uniform1f(U.md,{land:0,temp:1,rain:2,wind:3}[mode]);g.uniform1f(U.dk,dark()?1:0);g.uniform1f(U.sun,geo?geo.ref/1000:0);g.uniform3f(U.ink,.09,.2,.3);{const a=(yaw-38)*D,d=decl()*D,e=yaw*D,f=pit*D;g.uniform3f(U.sd,Math.cos(d)*Math.sin(a),Math.sin(d),Math.cos(d)*Math.cos(a));g.uniform3f(U.vw,Math.cos(f)*Math.sin(e),Math.sin(f),Math.cos(f)*Math.cos(e));g.uniform1f(U.hq,hq)}g.uniform1f(U.wet,geo?1-Math.exp(-geo.sea/.03):1);g.drawArrays(g.TRIANGLES,0,3)}}})();
const dark=()=>{const c=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();return c[1]==='1'||c[1]==='0'};
if(!GL){O.classList.add('nogl');flat=1;yaw=0}

// ── 바람 알갱이
let pt=[];const seedPt=p=>{p.lo=Math.random()*360-180;p.la=Math.asin(Math.random()*2-1)/D;p.h=[];p.l=30+Math.random()*60};
const at=(q,lo,la,m)=>{const x=(lo+180)/360*NX-.5,y=cl((la+90)/180*NY-.5,0,NY-1),i=Math.floor(x),j=Math.min(NY-2,Math.floor(y)),u=x-i,v=y-j,a=Math.floor(m)%12,b=(a+1)%12,k=m-Math.floor(m),F=n=>view[q+a][n]*(1-k)+view[q+b][n]*k,I=(i+NX)%NX,J=(i+1+NX)%NX;return(F(j*NX+I)*(1-u)+F(j*NX+J)*u)*(1-v)+(F(j*NX+NX+I)*(1-u)+F(j*NX+NX+J)*u)*v};
function wind(dt){const n=Math.round(cl(Rd*Rd/(flat?55:95),260,1500));while(pt.length<n){const p={};seedPt(p);pt.push(p)}pt.length=n;g2.lineCap='round';const wm=mode==='wind';
 for(const p of pt){const u=at(39,p.lo,p.la,mo),v=at(51,p.lo,p.la,mo),k=dt*(wm?3:1.9);p.h.push(p.lo,p.la);if(p.h.length>(wm?34:22))p.h.splice(0,2);p.la+=v*k;p.lo+=u*k/Math.max(.12,Math.cos(p.la*D));if(p.lo>180)p.lo-=360;if(p.lo<-180)p.lo+=360;if(--p.l<0||Math.abs(p.la)>89){seedPt(p);continue}
  let a=null;for(let i=0;i<p.h.length;i+=2){const b=put(p.h[i],p.h[i+1]);if(a&&b[2]>.06&&a[2]>.06&&Math.abs(a[0]-b[0])<Rd*.3){const q=i/p.h.length;g2.strokeStyle=`rgba(255,255,255,${q*(wm?.95:.72)*Math.min(1,p.l/12)})`;g2.lineWidth=.5+q*1.25;g2.beginPath();g2.moveTo(a[0],a[1]);g2.lineTo(b[0],b[1]);g2.stroke()}a=b}}}

// ── 겹쳐 그리는 것: 낮밤, 자전축, 적도, 바람 띠, 핀, 붓
function decl(){return Math.asin(Math.sin(P.tilt*D)*Math.sin(2*Math.PI*(mo-2.2)/12))/D}
function arc(la,st,w,ds){g2.strokeStyle=st;g2.lineWidth=w;g2.setLineDash(ds||[]);g2.beginPath();let on=false;for(let k=-180;k<=180;k+=4){const q=put(yaw+k,la);if(q[2]>.02){on?g2.lineTo(q[0],q[1]):g2.moveTo(q[0],q[1]);on=true}else on=false}g2.stroke();g2.setLineDash([])}
const lbl=(x,y,t,al='left')=>{g2.font='600 14px Pretendard Variable,Pretendard,system-ui,sans-serif';const w=g2.measureText(t).width,x0=al==='left'?x:x-w;g2.fillStyle=dark()?'rgba(16,24,32,.82)':'rgba(255,255,255,.86)';g2.beginPath();g2.roundRect?g2.roundRect(x0-7,y-12,w+14,24,7):g2.rect(x0-7,y-12,w+14,24);g2.fill();g2.fillStyle=dark()?'#e8f0f6':'#10263a';g2.textBaseline='middle';g2.fillText(t,x0,y+1)};
function over(){const ink=dark()?'232,240,246':'16,38,58';
 if(!flat){
  const A=(y,z)=>{const r=roll*D;return[cx-y*Math.sin(r)*Rd*Math.cos(pit*D),cy-y*Math.cos(r)*Rd*Math.cos(pit*D)]};g2.strokeStyle=`rgba(${ink},.75)`;g2.lineWidth=1.6;for(const q of[1,-1]){const front=q*Math.sin(pit*D)>0,a=A(q*(front?1:1/Math.cos(pit*D)*Math.max(.01,1))),b=A(q*1.17/Math.cos(pit*D));g2.beginPath();g2.moveTo(a[0],a[1]);g2.lineTo(b[0],b[1]);g2.stroke()}
  g2.strokeStyle=`rgba(${ink},.55)`;g2.lineWidth=.8;g2.beginPath();g2.arc(cx,cy,Rd,0,6.2832);g2.stroke()}
 else{g2.strokeStyle=`rgba(${ink},.5)`;g2.lineWidth=1.2;g2.strokeRect(cx-Rd*2,cy-Rd,Rd*4,Rd*2)}
 arc(0,'rgba(255,255,255,.62)',1.2,[2,5]);
 if(mode==='wind'&&R){const n=R.sum.bands,e=R.edge;arc(e,'rgba(16,38,58,.7)',1.4,[6,4]);arc(-e,'rgba(16,38,58,.7)',1.4,[6,4]);const q=put(yaw+(flat?-176:-30),e),t='마른 공기가 내려앉는 줄 '+Math.round(e)+'도';if(q[2]>.1&&e<82)lbl(flat?cx-Rd*2+12:cx-Math.min(Rd*.5,g2.measureText(t).width/2+20),q[1]-(flat?0:4),t)}
 if(pin){const q=put(pin[0],pin[1]);if(q[2]>.04){g2.fillStyle='#fff';g2.strokeStyle='#a84a08';g2.lineWidth=3.2;g2.beginPath();g2.arc(q[0],q[1],6.5,0,6.2832);g2.fill();g2.stroke()}}
 if(tool>=0&&hov){const q=pick(hov[0],hov[1]);if(q){g2.strokeStyle='#fff';g2.lineWidth=2.4;g2.beginPath();g2.arc(hov[0],hov[1],Math.max(9,Rd*Math.sin(TOOL[tool].r*D)*(flat?.64:1)),0,6.2832);g2.stroke();g2.strokeStyle='rgba(16,38,58,.8)';g2.lineWidth=1;g2.stroke()}}}
const T0=/[?&]test\b/.test(location.search);let qk=1,hq=1,fn=0,ft=0,hov=null,raf=0,pv=0,seen=true,mT=0,TT=0;
function frame(n){raf=0;const dt=Math.min(.05,(n-pv)/1000||.016);pv=n;if(!view||!X){return next()}TT+=dt;if(qk===1&&!T0){ft+=dt;if(++fn===50){if(ft/50>.03){if(hq)hq=0;else{qk=.66;fit()}}fn=ft=0}}
 if(from&&mixT<1){mixT=Math.min(1,mixT+dt/.7);const k=mixT*mixT*(3-2*mixT);view=aim.map((a,q)=>{const b=from[q],o=new Float32Array(N);for(let i=0;i<N;i++)o[i]=b[i]+(a[i]-b[i])*k;return o});if(mixT>=1){from=null;view=aim}dirty=true;mT=0}
 if(spin&&!flat&&!drag&&tool<0)yaw-=dt*9*(P.rev?-1:1)*2**(-P.s*.8);
 if(play&&!drag){mo=(mo+dt*.42)%12;if(Math.abs(mo-+mr.value)>.06){mr.value=mo;month()}}
 const r=-P.tilt;if(Math.abs(roll-r)>.05)roll+=(r-roll)*Math.min(1,dt*7);
 if(GL){if(dirty)GL.year(view);if(dirty||(mT-=dt)<0){GL.month(view,mo);mT=.12}GL.draw(TT)}else flat2();dirty=false;
 g2.setTransform(Dp,0,0,Dp,0,0);g2.clearRect(0,0,X,Y);if(mode==='wind'||mode==='land')wind(still?0.016:dt);over();next()}
function next(){if(!still&&seen&&!document.hidden&&!raf)raf=requestAnimationFrame(frame)}
const redraw=()=>{dirty=true;if(!raf)raf=requestAnimationFrame(frame)};
// WebGL2 가 없으면 펼친 그림으로만
function flat2(){flat=1;const c=cv.getContext('2d');if(!c)return;const im=c.createImageData(W,H);for(let n=0;n<WH;n++){const j=n/W|0,q=((H-1-j)*W+n%W)*4,k=Math.floor(j*NY/H)*NX+Math.floor((n%W)*NX/W),l=Z[n]>0;im.data[q]=l?view[0][k]:120;im.data[q+1]=l?view[1][k]:180;im.data[q+2]=l?view[2][k]:200;im.data[q+3]=255}const t=document.createElement('canvas');t.width=W;t.height=H;t.getContext('2d').putImageData(im,0,0);const s=cv.width/X;c.clearRect(0,0,cv.width,cv.height);yaw=0;c.drawImage(t,(cx-Rd*2)*s,(cy-Rd)*s,Rd*4*s,Rd*2*s)}

// ── 손으로 빚기 · 돌리기 · 살펴보기
let drag=null,pts=new Map(),undo=[];
V.addEventListener('pointerdown',e=>{if(e.target.closest('button,input,label,a'))return;const b=V.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,q=pick(x,y);if(!q&&tool>=0)return;V.setPointerCapture(e.pointerId);drag={x,y,x0:x,y0:y,yaw,pit,paint:tool>=0,mv:0,n:0};if(drag.paint){undo.push(P.dabs.length);paint(x,y);e.preventDefault()}});
V.addEventListener('pointermove',e=>{const b=V.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;hov=e.pointerType==='touch'&&!drag?null:[x,y];if(!drag){if(tool>=0)redraw();return}drag.mv=Math.max(drag.mv,Math.hypot(x-drag.x0,y-drag.y0));
 if(drag.paint){if(Math.hypot(x-drag.x,y-drag.y)>Math.max(7,Rd*.045)){drag.x=x;drag.y=y;paint(x,y)}}else{const r=roll*D,dx=x-drag.x0,dy=y-drag.y0,k=flat?90/Rd:57/Rd;if(flat)yaw=drag.yaw-dx*k;else{yaw=drag.yaw-(dx*Math.cos(r)-dy*Math.sin(r))*k;pit=cl(drag.pit+(dx*Math.sin(r)+dy*Math.cos(r))*k,-85,85)}redraw()}});
const endDrag=e=>{if(!drag)return;const d=drag;drag=null;if(e.pointerType==='touch')hov=null;if(d.paint){if(d.n){given=false;last=['mount','raise','dig'][tool];ask();save()}else undo.pop()}else if(d.mv<6&&e.type==='pointerup'){const q=pick(d.x0,d.y0);if(q){pin=q;pinned();say($('.pk h2').textContent+'. '+($('.pk .pkt')||{}).textContent);$('.pk').classList.add('new');setTimeout(()=>$('.pk').classList.remove('new'),900)}}redraw()};
V.addEventListener('pointerup',endDrag);V.addEventListener('pointercancel',endDrag);V.addEventListener('pointerleave',()=>{hov=null;redraw()});
function paint(x,y){const q=pick(x,y);if(!q||P.dabs.length>=700)return;const d=[+q[0].toFixed(1),+q[1].toFixed(1),tool];P.dabs.push(d);drag.n++;dab(Z,d);if(GL)GL.land(Z);undoB();redraw()}
const undoB=()=>{$('[data-undo]').disabled=!undo.length;$('[data-wipe]').disabled=!P.dabs.length};

// ── 글: 결과 · 까닭 · 한 곳의 한 해
const st=$('[role=status]'),say=t=>st.textContent=t,pc=x=>Math.round(x*100),deg=t=>{t=Math.round(t);return t<0?'영하 '+-t+'도':t+'도'};
const dl=(a,b,u)=>{const d=a-b;return d?`<i class="${d>0?'up':'dn'}">${d>0?'+':'−'}${Math.abs(d)}${u}</i>`:''};
let was=null;
function report(){const s=R.sum,o=was&&was!==s?was:null;
 $('.pbar').innerHTML=s.land<.004?'<span class="none">땅이 없는 바다 행성</span>':BI.map((b,i)=>s.bi[i]>.004?`<span style="flex:${s.bi[i]};background:${b.c}" title="${b.n} ${pc(s.bi[i])}%"></span>`:'').join('');
 $('.pleg').innerHTML=s.land<.004?'':BI.map((b,i)=>[i,s.bi[i],b]).filter(x=>x[1]>.004||(o&&o.bi[x[0]]>.01)).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([i,v,b])=>`<li><i style="background:${b.c}"></i>${b.n}<b>${pc(v)}%</b>${o?dl(pc(v),pc(o.bi[i]),''):''}</li>`).join('');
 const row=(k,v,d)=>`<div><dt>${k}</dt><dd>${v}${d||''}</dd></div>`;
 $('.pst').innerHTML=row('평균 기온',deg(s.T),o?dl(Math.round(s.T),Math.round(o.T),'도'):'')+row('바람 띠','반구마다 '+s.bands+'개',o?dl(s.bands,o.bands,'개'):'')+row('바다',pc(R.sea)+'%',o?dl(pc(R.sea),pc(o.sea||R.sea),''):'')+row('더운 달, 추운 달',`${deg(s.hot)}, ${deg(s.cold)}`);
 s.sea=R.sea;$('.pwhy').innerHTML=why(s,o);was=s;say(`셈을 마쳤습니다. 땅 가운데 사막 ${pc(s.bi[2])}%, 평균 기온 ${deg(s.T)}, 바람 띠 반구마다 ${s.bands}개.`);$('.pdy').textContent=dayT(P.s)+(P.rev?', 거꾸로':'')}
function why(s,o){const W=C.why,e=Math.round(s.edge),f=t=>t.replace('#n',s.bands).replace('#e',e).replace('#d',pc(s.bi[2])),L=[];
 if(s.T<-20)L.push(W.snow);else if(s.T<4&&s.ice>.35)L.push(W.cold);
 if(last==='day')L.push(s.bands<=1?W.one:P.s<0?W.fast:P.s>0?W.slow:W.earthday);
 else if(last==='rev')L.push(P.rev?W.rev:W.fwd);
 else if(last==='tilt')L.push(P.tilt>=54?W.over:P.tilt<8?W.flat:P.tilt>30?W.lean:W.tilt);
 else if(last==='sea')L.push(R.sea>.97?W.water:R.sea<.25?W.dry:o&&R.sea<(o.sea||0)?W.less:W.more);
 else if(last==='mount')L.push(W.mount);else if(last==='raise')L.push(W.raise);else if(last==='dig')L.push(W.dig);
 else L.push(last==='new'?W.fresh:W.start);return L.slice(0,2).map(t=>`<p>${f(t)}</p>`).join('')}
function pinned(){const k=$('.pk');if(!pin||!R){k.classList.remove('on');return}k.classList.add('on');const i=Math.floor((pin[0]+180)/360*NX)%NX,j=Math.min(NY-1,Math.floor((pin[1]+90)/180*NY)),n=j*NX+i,zi=Math.min(H-1,Math.floor((pin[1]+90)/180*H))*W+Math.floor((pin[0]+180)/360*W)%W,sea=Z[zi]<=0,b=BI[R.K[n]],T=R.T.map(a=>a[n]),Q=R.P.map(a=>a[n]),h=Math.max(0,Math.round(Z[zi]/100)*100),la=Math.round(pin[1]);
 const t0=Math.min(...T),t1=Math.max(...T),pm=Math.max(200,...Q),lo=Math.min(0,Math.floor(t0/10)*10),hi=Math.max(20,Math.ceil(t1/10)*10),x=m=>14+m*23.4,y=t=>14+(hi-t)/(hi-lo)*72,u=R.U.reduce((a,c)=>a+c[n],0)/12,v=R.V.reduce((a,c)=>a+c[n],0)/12,sp=R.U.reduce((a,c,m)=>a+Math.hypot(c[n],R.V[m][n]),0)/12,dir=['남','남서','서','북서','북','북동','동','남동'][Math.round(((Math.atan2(u,v)/D+360)%360)/45)%8],mx=Q.indexOf(Math.max(...Q)),sum=Math.round(Q.reduce((a,c)=>a+c)/10)*10;
 k.querySelector('h2').textContent=sea?(R.MAT[n]<-4?'얼어붙은 바다':'바다 한가운데'):b.n;
 k.querySelector('.pkb').innerHTML=`<p class="pkt">${la?(la>0?'북위 ':'남위 ')+Math.abs(la)+'도':'적도'}${sea?'':h?', 높이 '+h.toLocaleString('ko-KR')+'m쯤':', 바닷가 낮은 땅'}. ${sea?'':b.d+' '}한 해에 비와 눈 ${sum.toLocaleString('ko-KR')}mm, ${sp<1?'바람은 잔잔합니다.':'바람은 주로 '+dir+'쪽에서 붑니다.'}</p>
<svg viewBox="0 0 300 200" role="img" aria-label="달마다의 기온과 비. 기온은 ${deg(t0)}에서 ${deg(t1)}, 비가 가장 많은 달은 ${mx+1}월"><line x1="8" x2="292" y1="${y(0)}" y2="${y(0)}" class="g"/><path d="${T.map((t,m)=>(m?'L':'M')+(x(m)+10).toFixed(1)+' '+y(t).toFixed(1)).join('')}" class="tl"/>${[T.indexOf(t1),T.indexOf(t0)].map((m,q)=>`<circle cx="${x(m)+10}" cy="${y(T[m])}" r="3.4" class="td"/><text x="${cl(x(m)+10,26,270)}" y="${q?y(T[m])+(y(T[m])>74?-8:18):y(T[m])+(y(T[m])<24?18:-8)}" text-anchor="middle" class="tv">${Math.round(T[m])}도</text>`).join('')}
<line x1="8" x2="292" y1="176" y2="176" class="g"/>${Q.map((p,m)=>`<rect x="${x(m)+1}" y="${(176-p/pm*62).toFixed(1)}" width="18" height="${(p/pm*62).toFixed(1)}" class="pb${m===mx?' m':''}"/>`).join('')}<text x="${cl(x(mx)+10,30,266)}" y="${(170-Q[mx]/pm*62).toFixed(1)}" text-anchor="middle" class="tv">${Math.round(Q[mx])}mm</text>${[0,3,6,9].map(m=>`<text x="${x(m)+10}" y="194" text-anchor="middle">${m+1}월</text>`).join('')}</svg>`}

// ── 부탁 여섯
let Qn=[],given=true;// 골라 온 행성은 부탁을 이룬 것으로 치지 않는다
try{Qn=JSON.parse(localStorage.getItem('ww-planet-q')||'[]')}catch(e){}
function quest(){const s=R.sum,def=!P.seed&&!P.s&&!P.rev&&P.tilt===23.4&&P.sea===71,t={green:s.land>.15&&s.bi[2]<.05,one:s.bands===1,pole:s.pole>s.eq+5,ice:s.land>.15&&s.bi[8]>.5,sahara:!P.seed&&!P.s&&P.tilt===23.4&&P.sea===71&&!P.dabs.some(d=>d[2]===2)&&box(15,30,-15,30)>250,mount:def&&P.dabs.length>0&&P.dabs.every(d=>!d[2])&&s.bi[2]-C.desert>=.02};let hit=null;for(const q of C.q){if(t[q.k]&&!given&&!Qn.includes(q.k)){Qn.push(q.k);hit=q}}if(hit){try{localStorage.setItem('ww-planet-q',JSON.stringify(Qn))}catch(e){}const c=$(`[data-q="${hit.k}"]`);c.open=true;say(hit.t+' 부탁을 이루었습니다.');const b=$('.pdone');b.innerHTML=`<b>부탁 하나를 이루었습니다</b><span>${hit.t}</span>`;b.classList.add('on');clearTimeout(quest.t);quest.t=setTimeout(()=>b.classList.remove('on'),5200)}marks()}
// 그 네모 안 땅의 한 해 비
function box(a,b,c,d){let s=0,t=0;for(let j=0;j<NY;j++){const la=S.LAT[j]/D;if(la<a||la>b)continue;for(let i=0;i<NX;i++){const lo=-180+(i+.5)*3,n=j*NX+i;if(lo<c||lo>d||R.land[n]<.5)continue;s+=COS[j]*R.MAP[n];t+=COS[j]}}return t?s/t:0}
function marks(){for(const q of C.q)$(`[data-q="${q.k}"]`).classList.toggle('ok',Qn.includes(q.k));$('.pqn').textContent=`${C.q.length}개 가운데 ${Qn.filter(k=>C.q.some(q=>q.k===k)).length}개`}

// ── 주소에 담기: #p=자전.거꾸로.기울기.바다.씨앗.자국.이름
const B='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const pack=()=>{let d='';for(const[a,b,t]of P.dabs){let v=(Math.round((a+180)/360*2047)*1024+Math.round((b+90)/180*1023))*4+t;let s='';for(let i=0;i<4;i++){s=B[v%64]+s;v=Math.floor(v/64)}d+=s}return[Math.round((P.s+2)*4),P.rev?1:0,Math.round(P.tilt*10),P.sea,P.seed,d,encodeURIComponent(P.name)].join('.')};
const unpack=h=>{const a=h.split('.');if(a.length<6)return null;const f=(v,x,y,d)=>{v=+v;return Number.isFinite(v)?cl(v,x,y):d},p={s:f(a[0],0,24,8)/4-2,rev:a[1]==='1'?1:0,tilt:f(a[2],0,900,234)/10,sea:Math.round(f(a[3],0,100,71)),seed:Math.floor(f(a[4],0,999999,0)),dabs:[],name:''};const d=(a[5]||'').slice(0,2800);for(let i=0;i+4<=d.length;i+=4){let v=0;for(let k=0;k<4;k++){const c=B.indexOf(d[i+k]);if(c<0)return p;v=v*64+c}const t=v%4;v=Math.floor(v/4);if(t<3)p.dabs.push([+(Math.floor(v/1024)/2047*360-180).toFixed(1),+(v%1024/1023*180-90).toFixed(1),t])}try{p.name=decodeURIComponent(a.slice(6).join('.')).slice(0,14)}catch(e){}return p};
let sv;const save=()=>{clearTimeout(sv);sv=setTimeout(()=>{const same=!P.s&&!P.rev&&P.tilt===23.4&&P.sea===71&&!P.seed&&!P.dabs.length&&!P.name;try{history.replaceState(history.state,'',same?location.pathname+location.search:'#p='+pack())}catch(e){}},300)};

// ── 단추
const rs=$('[data-s]'),rt=$('[data-tilt]'),ro=$('[data-sea]'),mr=$('[data-mo]'),nm=$('[data-name]');
const fill=r=>r.style.setProperty('--f',(r.value-r.min)/(r.max-r.min)*100+'%');
function show(){rs.value=P.s;rt.value=P.tilt;ro.value=P.sea;[rs,rt,ro].forEach(fill);$('[data-os]').textContent=dayT(P.s);rs.setAttribute('aria-valuetext',dayT(P.s));$('[data-ot]').textContent=(P.tilt%1?P.tilt.toFixed(1):P.tilt)+'도';$('[data-oo]').textContent=P.sea+'%';$('[data-rev]').setAttribute('aria-pressed',!!P.rev);nm.value=P.name;title();undoB();$$('[data-pre]').forEach(b=>{const q=C.pre[b.dataset.pre];b.setAttribute('aria-pressed',String(!P.dabs.length&&P.s===(q.s||0)&&P.tilt===(q.tilt??23.4)&&P.sea===(q.sea??71)&&!!P.rev===!!q.rev&&!P.seed))})}
const title=()=>$('.pnm').textContent=P.name||(P.seed||P.dabs.length||P.s||P.tilt!==23.4||P.sea!==71||P.rev?'이름 없는 행성':'지구');
const month=()=>{$('[data-om]').textContent=Math.floor(mo+.5)%12+1+'월';mr.setAttribute('aria-valuetext',Math.floor(mo+.5)%12+1+'월');fill(mr)};
let tm;const later=(f,w=60)=>{clearTimeout(tm);tm=setTimeout(f,w)};
rs.oninput=()=>{given=false;P.s=+rs.value;last='day';show();later(ask);save()};rt.oninput=()=>{let v=+rt.value;if(Math.abs(v-23.4)<.8)v=23.4;given=false;P.tilt=v;last='tilt';show();later(ask);save();redraw()};ro.oninput=()=>{given=false;P.sea=+ro.value;last='sea';show();shape();redraw();later(ask,90);save()};
mr.oninput=()=>{mo=+mr.value%12;if(play)pl(false);month();mT=0;redraw()};nm.oninput=()=>{P.name=nm.value.slice(0,14);title();save()};
function pl(v){play=v;const b=$('[data-play]');b.setAttribute('aria-pressed',v);b.querySelector('span').textContent=v?'계절 멈추기':'계절 흘리기'}
async function load(p,why='new'){const n={...DEF,...p,dabs:p.dabs||[]};if(!base||n.seed!==P.seed||!sorted){if(n.seed){base=grow(n.seed)}else{base=await loadEarth();mix(1)}rank()}given=true;P=n;undo=[];last=why;was=null;pin=null;shape();if(n.seed&&!p.keep){let a=0,b=0;for(let i=0;i<WH;i+=3)if(Z[i]>0){a+=XYZ[i*3];b+=XYZ[i*3+2]}yaw=Math.atan2(a,b)/D}show();ask();save();redraw()}
O.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('rev'in d){given=false;P.rev=P.rev?0:1;last='rev';show();ask();save()}
 if('tool'in d){const t=+d.tool;tool=tool===t?-1:t;$$('[data-tool]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.tool===tool)));O.classList.toggle('brush',tool>=0);$('.phint').textContent=tool<0?C.hint[3]:C.hint[tool];redraw()}
 if('undo'in d&&undo.length){P.dabs.length=undo.pop();last='raise';shape();undoB();ask();save();redraw()}
 if('wipe'in d&&P.dabs.length){undo=[];P.dabs=[];last='new';shape();show();ask();save();redraw()}
 if('mode'in d){mode=d.mode;$$('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));O.dataset.mode=mode;redraw()}
 if('flat'in d){flat=flat?0:1;b.setAttribute('aria-pressed',!!flat);b.querySelector('span').textContent=flat?'공으로 보기':'펼쳐 보기';pt.forEach(p=>p.h=[]);fit();redraw()}
 if('play'in d){pl(!play);redraw()}
 if('pre'in d)load({...C.pre[d.pre]},C.pre[d.pre].w||'new');
 if('fresh'in d)load({...P,dabs:[],name:'',seed:1+Math.floor(Math.random()*99998)},'new');
 if('close'in d){pin=null;pinned();redraw()}
 if('copy'in d){save();setTimeout(()=>{const u=location.href.split('#')[0]+'#p='+pack(),ok=()=>{b.querySelector('span').textContent='주소를 복사했습니다';say('주소를 복사했습니다.');setTimeout(()=>b.querySelector('span').textContent='주소 복사',2400)},no=()=>{const i=$('.pur');i.hidden=false;i.value=u;i.focus();i.select()};navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(u).then(ok,no):no()},0)}
 if('pic'in d)photo(b)});
// 지금 모습을 그림 한 장으로
function photo(b){const w=1200,h=1200,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),keep=[cx,cy,Rd,X,Y,Dp];if(GL){GL.draw(TT)}g.fillStyle=dark()?'#101820':'#f7f4ea';g.fillRect(0,0,w,h);const s=(flat?560/(Rd*2):430/Rd);for(const q of[cv,c2]){const k=q.width/X;g.drawImage(q,(cx-w/2/s)*k,(cy-540/s)*k,w/s*k,h/s*k,0,0,w,h)}
 g.fillStyle=dark()?'rgba(16,24,32,1)':'#f7f4ea';g.fillRect(0,1062,w,138);g.fillStyle=dark()?'#e8f0f6':'#10263a';g.textAlign='center';g.font='600 46px Pretendard Variable,Pretendard,sans-serif';g.fillText($('.pnm').textContent,w/2,1112);g.font='400 27px Pretendard Variable,Pretendard,sans-serif';g.fillText(`하루 ${dayT(P.s)}${P.rev?'(거꾸로)':''}, 기울기 ${Math.round(P.tilt*10)/10}도, 바다 ${pc(R.sea)}%, 땅의 사막 ${pc(R.sum.bi[2])}%   날씨위키`,w/2,1158);
 c.toBlob(l=>{if(!l)return;const a=document.createElement('a');a.href=URL.createObjectURL(l);a.download='행성 '+$('.pnm').textContent.replace(/[\\/:*?"<>|]+/g,' ').trim()+'.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);say('그림을 저장했습니다.')},'image/png')}
addEventListener('hashchange',()=>{const m=location.hash.match(/^#p=(.+)/);if(m){const p=unpack(m[1]);if(p)load(p,'new')}});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(V.clientWidth!==X||V.clientHeight!==Y){fit();redraw()}},120)});
new IntersectionObserver(l=>{seen=l[0].isIntersecting;pv=performance.now();next()}).observe(V);document.addEventListener('visibilitychange',()=>{pv=performance.now();next()});
new MutationObserver(redraw).observe(document.documentElement,{attributes:true});
if(T0)window.PN={get R(){return R},get P(){return P},load,set(o){for(const k in o)({yaw:v=>yaw=v,pit:v=>pit=v,mo:v=>{mo=v;mr.value=v;mT=0;month()},spin:v=>spin=v,play:v=>pl(!!v),pin:v=>{pin=v;pinned()},roll:v=>roll=v})[k](o[k]);redraw()},box,ready:()=>!!R&&!busy&&mixT>=1};
pl(play);mr.value=mo;month();fit();marks();{const m=location.hash.match(/^#p=(.+)/),p=m&&unpack(m[1]);load(p||{},p?'new':'start').catch(()=>load({seed:7},'new'))}
})();
