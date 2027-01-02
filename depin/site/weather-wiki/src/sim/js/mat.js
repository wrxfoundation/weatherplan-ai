// 재질: 실사 사진에서 온 무늬(assets/tex-*.webp) · 하늘 · 안개를 모든 셰이더가 같이 쓴다. 부서지는 건물의 움직임도 여기 있다
import*as T from'../vendor/three.min.js';
import{lerp,rng,clamp,W,D}from'./world.js';
export{T};
export const C=s=>new T.Color(s);
export const pick=(o,k)=>Object.fromEntries(k.map(n=>[n,o[n]]));
export const loadTex=(u,f)=>new Promise((r,j)=>new T.TextureLoader().load(u,t=>{f&&f(t);r(t)},undefined,j));
// 무늬 순서: 풀 · 마른 풀 · 숲 바닥 · 모래 · 바위 · 아스팔트 · 보도 · 진흙 · 눈 · 갈라진 땅 · 회벽 · 콘크리트 · 벽돌 · 기와(붉은) · 기와(잿빛) · 골함석 · 널
const MEAN=[[.2331,.1713,.0742],[.3348,.2388,.157],[.187,.1135,.0339],[.215,.1634,.101],[.2068,.0862,.0287],[.075,.0738,.0651],[.1735,.1423,.1077],[.0596,.046,.0291],[.2066,.2064,.2118],[.4793,.3073,.1731],[.3934,.354,.3395],[.0734,.0558,.0403],[.1163,.07,.0571],[.2561,.0687,.0187],[.118,.1225,.1221],[.0832,.0817,.0685],[.1901,.0961,.0367]];
export const LAYERS=MEAN.length;
const g3=a=>`vec3(${a.map(v=>v.toFixed(4)).join(',')})`;
export const MEANS=`const vec3 MEAN[${LAYERS}]=vec3[${LAYERS}](${MEAN.map(g3).join(',')});`;
// 세로로 이어 붙인 그림을 층층이 쌓인 무늬로
export async function loadArray(url,srgb,size,n=LAYERS){const im=new Image();im.src=url;await im.decode();const c=document.createElement('canvas');c.width=size;c.height=size;const g=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(size*size*4*n),s=im.width;for(let i=0;i<n;i++){g.drawImage(im,0,i*s,s,s,0,0,size,size);d.set(g.getImageData(0,0,size,size).data,i*size*size*4)}
 const t=new T.DataArrayTexture(d,size,size,n);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
// 되풀이해도 이음매가 없는 얼룩. r 큰 얼룩 · g 잔 얼룩 · b 결 · a 고운 알갱이
export function noiseTex(){const n=256,d=new Uint8Array(n*n*4),r=rng(5);
 const layer=(f,seed)=>{const g=new Float32Array(f*f),q=rng(seed);for(let i=0;i<f*f;i++)g[i]=q();return(x,y)=>{const X=x*f/n,Y=y*f/n,i=Math.floor(X),j=Math.floor(Y),a=X-i,b=Y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),G=(p,q)=>g[((q+f)%f)*f+(p+f)%f];return lerp(lerp(G(i,j),G(i+1,j),u),lerp(G(i,j+1),G(i+1,j+1),u),v)}};
 const mk=(f,s,o)=>{const L=[...Array(o)].map((_,i)=>layer(f<<i,s+i));return(x,y)=>{let v=0,a=.5,t=0;for(const l of L){v+=a*l(x,y);t+=a;a*=.55}return v/t}},A=mk(4,1,5),B=mk(16,20,4),R=mk(8,40,4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4,rd=1-Math.abs(2*R(x,y)-1);d[k]=255*clamp((A(x,y)-.5)*1.7+.5);d[k+1]=255*clamp((B(x,y)-.5)*1.8+.5);d[k+2]=255*rd**3;d[k+3]=255*clamp(.5+(r()-.5)*.6+(B(y,x)-.5)*.7)}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}

// 하늘 · 안개. 하늘 그림은 밝기 x 를 x/(1+x) 로 눌러 담았다
export const SKY=`uniform sampler2D skyA,skyB;uniform float skyMix,skyAz;uniform vec3 skyTA,skyTB,hazeC;uniform vec2 hazeP;uniform vec3 sunV,sunC;uniform float flash;uniform sampler2D glow;
vec3 glowAt(vec2 w){vec3 g=texture2D(glow,w/vec2(${W}.,${D}.)+.5).rgb;return g*g*1.9;}
vec3 skyOne(sampler2D s,vec2 uv){vec3 y=pow(textureLod(s,uv,0.).rgb,vec3(2.2));return y/max(1.-y,.02);}
vec3 skyCol(vec3 d){vec2 uv=vec2(atan(d.x,-d.z)*.15915494+.5+skyAz,asin(clamp(d.y,0.,1.))*.63661977);vec3 c=skyOne(skyA,uv)*skyTA;if(skyMix>.001)c=mix(c,skyOne(skyB,uv)*skyTB,skyMix);c=mix(hazeC,c,smoothstep(0.,clamp(hazeP.x*620.,.16,.75),d.y+.02));return c+flash*vec3(.5,.55,.8);}
float hazeF(float dist,float y){return 1.-exp(-pow(dist*hazeP.x,1.35)*exp(-max(y,0.)*hazeP.y));}`;
// 바위: 땅의 벼랑과 바위 덩어리가 같은 무늬를 쓴다. 쓰기 앞에 mN(면이 보는 쪽)과 RX · RY(자리의 바뀜)를 채운다
export const CRAG=`vec3 mN,RX,RY;const vec3 RM[4]=vec3[4](vec3(.2349,.1831,.1302),vec3(.1754,.1344,.0991),vec3(.1285,.0941,.0426),vec3(.0608,.0752,.0211));
    // 바위: 서 있는 면마다 앞 · 옆 · 위에서 비춘 그림을 섞는다. 가까이는 잔 결, 멀리는 큰 덩어리
    void crag(int l,float s,vec3 b,float v,inout vec3 c,inout vec3 n){for(int i=0;i<3;i++){float w=b[i];if(w<.04)continue;vec2 p=i==0?vWp.zy:i==1?vWp.xz:vWp.xy,X=i==0?RX.zy:i==1?RX.xz:RX.xy,Y=i==0?RY.zy:i==1?RY.xz:RY.xy;p+=float(l)*.37+(textureLod(noise,vWp.xz/210.+vWp.y/330.,4.5).rg-.5)*vec2(22.,28.);c+=pow(textureGrad(tR,vec3(p*s,float(l*2)),X*s,Y*s).rgb,vec3(2.2))/RM[l]*w*v;vec3 h=textureGrad(tR,vec3(p*s,float(l*2+1)),X*s,Y*s).rgb-.5;h.y=-h.y;n+=(i==0?vec3(0.,-h.y,h.x):i==1?vec3(h.x,0.,h.y):vec3(h.x,-h.y,0.))*w*v;}}
    void rockLook(float slope,float vd,vec4 n1,vec4 n2,out vec3 k,out vec3 g){vec3 bl=pow(abs(mN),vec3(5.));bl/=bl.x+bl.y+bl.z;float st0=smoothstep(.16,.36,slope+(n2.r-.5)*.2),fr=smoothstep(60.,380.,vd);vec3 c1=vec3(0.),m1=vec3(0.),c2=vec3(0.),m2=vec3(0.);if(fr<.98){if(st0>.02)crag(0,.085,bl,st0,c1,m1);if(st0<.98)crag(1,.11,bl,1.-st0,c1,m1);}else c1=vec3(1.);crag(st0>.5?0:1,.0215,bl,1.,c2,m2);k=mix(c1,vec3(1.),fr*.8)*mix(c2,vec3(1.),.25-.2*fr)*vec3(.262,.246,.22)*(.74+.52*n1.r)*mix(vec3(1.),vec3(.62,.64,.6),smoothstep(.55,.85,n2.b*.6+n1.g*.6));g=m1*(1.-fr)*2.2+m2*(1.2+fr);}`;
export const SKYU=['skyA','skyB','skyMix','skyAz','skyTA','skyTB','hazeC','hazeP','sunV','sunC','flash','glow'];
export const STATE=['time','noise','wet','snow','dry','night','ice','hail'];
// 살아 있는 빛: 땅을 지나가는 구름 그림자(cloudSh), 물과 젖은 길에 비치는 둘레(mirror), 비가 떨어진 자리의 물결(rings)
// 비치는 모습은 바로 앞 장면의 그림(prev: 색과 거리)에서 찾는다. 눈길이 튕겨 나간 쪽으로 열여덟 번 나아가며 무엇에 닿는지 본다
export const LIVEU=['drift','cloudK','rainK','ssrK','prev','prevM'];
export const LIVE=`uniform vec2 drift;uniform float cloudK,rainK,ssrK;uniform highp sampler2D prev;uniform mat4 prevM;
float cloudSh(vec3 p){if(cloudK<.01)return 1.;vec2 q=(p.xz-sunV.xz/sunV.y*p.y)/1700.+drift;float n=textureLod(noise,q,0.).r*.72+textureLod(noise,q*2.7+.31,0.).g*.28;return 1.-cloudK*smoothstep(.46,.6,n);}
vec4 mirror(vec3 P,vec3 R,float lod){vec2 sz=vec2(textureSize(prev,0));float d0=length(P-cameraPosition),s=.35+d0*.018,t=s*(.35+.65*fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))),t0=0.;
 for(int i=0;i<18;i++){vec4 c=prevM*vec4(P+R*t,1.);if(c.w<2.)break;vec2 u=c.xy/c.w*.5+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;float e=c.w-texelFetch(prev,ivec2(u*sz),0).a;
  if(e>0.&&e<s*1.5+c.w*.012){float a=t0,b=t;for(int j=0;j<5;j++){float m=(a+b)*.5;c=prevM*vec4(P+R*m,1.);u=c.xy/c.w*.5+.5;if(c.w>texelFetch(prev,ivec2(u*sz),0).a)b=m;else a=m;}c=prevM*vec4(P+R*b,1.);u=c.xy/c.w*.5+.5;vec2 g=min(u,1.-u);return vec4(min(textureLod(prev,u,lod).rgb,vec3(9.)),smoothstep(0.,.07,min(g.x,g.y))*(1.-smoothstep(12.,18.,float(i)))*ssrK);}
  t0=t;s*=1.24;t+=s;}return vec4(0.);}
vec2 ring1(vec2 p,float k){vec2 c=floor(p);float h=fract(sin(dot(c,vec2(127.1,311.7))+k)*43758.5453),q=time*(1.1+.5*h)+h*7.,l=fract(q);vec2 r=fract(sin(vec2(dot(c,vec2(269.5,183.3)),dot(c,vec2(113.5,271.9)))+floor(q)*3.7+k)*43758.5453);if(r.x*.6+r.y*.4>.25+rainK*.9)return vec2(0.);vec2 d=fract(p)-.5-(r-.5)*.4;float n=length(d)+1e-4;return d/n*sin(clamp((n-l*.32)*70.,-3.1416,3.1416))*(1.-l)*(1.-l)*smoothstep(.5,.4,n);}
vec2 rings(vec2 p,float dist){float f=rainK*(1.-smoothstep(25.,75.,dist));return f<.01?vec2(0.):(ring1(p/.62,0.)+ring1(p/.38+7.3,2.1)*.8)*f;}`;
export const alive=(s,U)=>{Object.assign(s.uniforms,pick(U,LIVEU));s.fragmentShader=s.fragmentShader.replace('void main() {',LIVE+SNOW+'\n#define SUNSHADE cloudSh(vWp)\nvoid main() {')};
// 눈의 빛: 눈 속으로 번져 그늘까지 스미는 푸른 빛, 등진 해가 비쳐 나오는 가장자리, 알갱이 하나하나가 반짝이는 순간
export const SNOW=`uniform float hail;
// 바닥에 구르는 우박: 크기가 다른 얼음 알을 두 겹으로 흩는다. xyz 는 알의 둥근 면, w 는 덮인 만큼
vec4 ballz(vec2 x,float cv,float sz,vec3 v){vec2 g=floor(x/sz);vec3 n=vec3(0.);float a=9.;for(int i=0;i<9;i++){vec2 o=g+vec2(float(i%3),float(i/3))-1.;vec3 h=fract(sin(vec3(dot(o,vec2(127.1,311.7)),dot(o,vec2(269.5,183.3)),dot(o,vec2(113.5,271.9))))*43758.5453);if(h.z>cv)continue;vec2 d=o+.2+.6*h.xy-x/sz;float r=.17+.23*fract(h.z*37.);vec3 c=vec3(d.x,r*.8,d.y);float b=dot(c,v),q=dot(c,c)-b*b;if(q<r*r){float t=-b-sqrt(r*r-q);if(t<a){a=t;n=(v*(b+sqrt(r*r-q))-c)/r;}}}return vec4(n,step(a,8.));}
vec4 stones(vec2 x,float cv,float d,vec3 P){vec3 v=normalize(cameraPosition-P);v=normalize(vec3(v.x,max(v.y,.42),v.z));if(d+14.*sin(x.x*3.1)*sin(x.y*2.7)>48.)return ballz(x+7.3,cv*.7,.42,v);vec4 s=ballz(x,cv*.85,.13,v);return s.w>.5?s:ballz(x+3.1,cv*.35,.24,v);}
vec3 snowGlow(vec3 P,vec3 N,float dist){vec3 V=normalize(cameraPosition-P);float nl=dot(N,sunV),cs=cloudSh(P);vec3 c=sunC*cs*(max(nl*.62+.38,0.)-max(nl,0.))*vec3(.075,.125,.21);c+=sunC*cs*pow(max(dot(-V,sunV),0.),4.)*pow(1.-max(dot(N,V),0.),2.)*vec3(.2,.16,.13);
 if(dist<150.){float lv=exp2(floor(log2(max(dist*.0022,.012))+.5));vec3 g=floor(P/lv),h=fract(sin(vec3(dot(g,vec3(127.1,311.7,74.7)),dot(g,vec3(269.5,183.3,246.1)),dot(g,vec3(113.5,271.9,124.6))))*43758.5453);vec3 n=normalize(N+(h-.5)*1.5);float s=pow(max(dot(n,normalize(V+sunV)),0.),90.)*step(.8,h.z)*smoothstep(.5,.1,length(fract(P.xz/lv)-.5));c+=(sunC*cs*1.1+hazeC*.5)*s*smoothstep(150.,70.,dist);}return c;}`;
// three 의 안개 대신 우리 안개를 쓰게 한다
const fogOut='gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeC,hazeF(length(cameraPosition-vWp),vWp.y));';

// 덩어리가 떨어지는 길. 부서진 때와 센 정도만 넘기면 모든 조각의 자리가 식 하나로 나온다
// iD: 첫 번째로 부서진 때 · 정도, 두 번째 때 · 정도 / iF: 미는 방향 x · z, 힘, 꼴(0 바람 1 물 2 내려앉음 3 휩쓸림)
export const SHATTER=`attribute vec4 aPiv,iD,iF;uniform float ft;uniform vec3 half3;varying float vBrk;
float h11(float n){return fract(sin(n)*43758.5453);}
float gone;mat3 brR;vec3 brC;
void shatter(){vec3 c=aPiv.xyz;float s=dot(floor(c*7.),vec3(1.27,3.1,.77))+iS.x*91.7;float r1=h11(s),r2=h11(s+1.7),r3=h11(s+4.1),r4=h11(s+8.3);
 vec2 D=normalize((transpose(mat3(instanceMatrix))*vec3(iF.x,0.,iF.y)).xz+1e-4);float H=half3.y,y=clamp(c.y/H,0.,1.),ex=max(half3.x,half3.z);float side=dot(c.xz,D)/ex;float m=iF.w,o;
 if(m<.5)o=.56*(1.-y)+.14*(side*.5+.5)+.3*r1;else if(m<1.5||m>2.5)o=.42*y+.3*(side*.5+.5)+.28*r1;else o=.45*(1.-y)+.3*length(c.xz)/ex+.25*r1;
 o=clamp(o,.004,.996);float du=m<.5?1.6+H*.05:m<1.5?3.:m<2.5?2.2+H*.05:1.8;float t=-1.;
 if(o<iD.y)t=ft-iD.x-o/max(iD.y,.01)*du;else if(o<iD.w)t=ft-iD.z-(o-iD.y)/max(iD.w-iD.y,.01)*du;
 brR=mat3(1.);brC=vec3(0.);gone=0.;vBrk=t;if(t<=0.)return;gone=1.;
 float F=iF.z;vec3 v;vec2 out2=c.xz/ex;if(m<.5)v=vec3(D.x,0.,D.y)*F*(.25+r2*.9)+vec3(out2.x,0.,out2.y)*2.*r3+vec3(0.,F*.42*r3*y,0.);else if(m<1.5)v=vec3(D.x,0.,D.y)*F*(.3+r2*.8)+vec3(0.,.6*r3,0.);else if(m<2.5)v=vec3(-out2.x,0.,-out2.y)*1.6*r2+vec3(out2.y,0.,-out2.x)*.8*(r3-.5);else v=vec3(D.x,0.,D.y)*F*(.5+r2)+vec3(0.,F*.2*r3,0.);
 float g=9.8,pile=clamp(H*.13,.4,5.5),R=aPiv.w*.7+.05;float vy=v.y,h0=max(c.y-R,0.);float tl=(vy+sqrt(vy*vy+2.*g*h0))/g;vec2 xz=c.xz+v.xz*tl;float dn=length(xz)/ex;float up=pile*r4*exp(-dn*dn*1.4);h0=max(c.y-R-up,0.);tl=(vy+sqrt(vy*vy+2.*g*h0))/g;
 float tt=min(t,tl),ta=max(0.,t-tl);vec3 p=c+v*tt;p.y=c.y>R+up?max(R+up,c.y+vy*tt-.5*g*tt*tt):c.y;p.xz+=v.xz*.22*(1.-exp(-3.*ta));
 float bo=exp(-ta*5.)*step(tl,t)*min(.5,h0*.05)*abs(sin(ta*9.));p.y+=bo;
 vec3 ax=normalize(vec3(D.y,0.,-D.x)*(m>1.5&&m<2.5?.2:1.)+vec3(r2-.5,r3-.5,r4-.5)*1.3);float w=(m<.5?1.:.7)*(.5+r3*1.8)*(1.+3./(1.+aPiv.w*3.));float an=w*tt;an=mix(an,floor(an/3.14159+.5)*3.14159+(r4-.5)*.7,smoothstep(0.,.35,ta));if(h0<.4)an*=smoothstep(0.,1.5,h0*3.);
 float k=cos(an),q=sin(an);vec3 a=ax;brR=mat3(k+a.x*a.x*(1.-k),a.y*a.x*(1.-k)+a.z*q,a.z*a.x*(1.-k)-a.y*q,a.x*a.y*(1.-k)-a.z*q,k+a.y*a.y*(1.-k),a.z*a.y*(1.-k)+a.x*q,a.x*a.z*(1.-k)+a.y*q,a.y*a.z*(1.-k)-a.x*q,k+a.z*a.z*(1.-k));brC=p;}`;

// ── 건물 · 배 · 차가 같이 쓰는 재질
export function solid(U,tex,fx){const m=new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,side:T.DoubleSide});if(fx)m.defines={...m.defines,FX:1};
 const H=fx||{value:new T.Vector3(1,1,1)};m.onBeforeCompile=s=>{Object.assign(s.uniforms,pick(U,[...SKYU,...STATE,'ft','lamp','signs','shopIn']),{tD:{value:tex.d},tN:{value:tex.n},half3:H});
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
 attribute vec4 aCol,iW,iR,iS;attribute float aMat;varying vec4 vC,vW,vR,vS;varying vec3 vL,vLn,vWp,vWn;varying float vM;varying vec3 vRd;
 #ifdef FX
 ${SHATTER}
 #endif`)
 .replace('#include <beginnormal_vertex>',`vec3 objectNormal=normal;vLn=normal;vL=position;
 #ifdef FX
 shatter();objectNormal=brR*objectNormal;
 #endif`)
 .replace('#include <begin_vertex>',`vec3 transformed=position;
 #ifdef FX
 if(gone>.5)transformed=brR*(position-aPiv.xyz)+brC;
 #endif
 vC=aCol;vW=iW;vR=iR;vS=iS;vM=aMat;vWp=(instanceMatrix*vec4(transformed,1.)).xyz;vWn=normalize(mat3(instanceMatrix)*objectNormal);vRd=transpose(mat3(instanceMatrix))*(vWp-cameraPosition);`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 precision highp sampler2DArray;varying vec4 vC,vW,vR,vS;varying vec3 vL,vLn,vWp,vWn;varying float vM;varying vec3 vRd;uniform float time,night,wet,snow,dry,lamp;uniform sampler2D noise,signs,shopIn;uniform sampler2DArray tD,tN;
 const int IN[21]=int[21](0,1,2,3,4,5,6,7,4,4,6,3,1,4,6,5,1,6,7,3,6);
 #ifdef FX
 varying float vBrk;
 #endif
 ${SKY}${MEANS}float gRough,gSn=0.;vec3 gBump;vec3 gEmit;
 float hh(float n){return fract(sin(n*91.7)*4375.85);}
 float dirt(vec2 p,float s){return texture2D(noise,vec2(p.x/3.+s*9.,p.y/40.)).b;}
 // 유리 너머: 창마다 방 하나를 상자로 두고 눈길이 닿는 벽 · 바닥 · 천장 · 가구를 셈한다. q 창 안의 자리(m), wh 창 크기, rd 눈길(오른쪽 · 위 · 안쪽)
 vec4 room(vec2 q,vec2 wh,vec3 rd,float rn,float day){float fl=wh.y>2.2?0.:-.85,ce=max(wh.y+.35,fl+2.5),wd=max(wh.x+1.2,2.8),x0=(wh.x-wd)*.5,dp=3.4+1.8*hh(rn+3.);vec3 iv=1./max(abs(rd),vec3(1e-4));
  float tx=((rd.x>0.?x0+wd-q.x:q.x-x0))*iv.x,ty=((rd.y>0.?ce-q.y:q.y-fl))*iv.y,tz=dp*iv.z,t=max(min(tx,min(ty,tz)),0.);vec3 p=vec3(q,0.)+rd*t;float h=hh(rn+7.);vec3 w=mix(vec3(.62,.58,.5),h<.5?vec3(.5,.55,.55):vec3(.6,.5,.4),.6),c;
  if(t==ty)c=rd.y>0.?vec3(.7)+vec3(.7)*smoothstep(.5,.3,length(vec2(p.x-wh.x*.5,(p.z-dp*.5)*.8)))*step(.5,1.-day):vec3(.3,.2,.13);
  else if(t==tz){c=w;float fx=(p.x-x0)/wd,k=hh(rn+floor(fx*3.)*1.7+1.);float top=fl+.5+k*1.6;if(k>.35&&p.y<top)c=mix(vec3(.25,.17,.1),vec3(.3,.32,.34),hh(k+rn))*(.8+.3*step(.5,fract(p.y*2.5)));if(k<.2&&abs(p.y-fl-1.6)<.35&&abs(fract(fx*3.)-.5)<.28)c=vec3(.12,.16,.2);}
  else c=w*.82;
  float e=min(min(p.x-x0,x0+wd-p.x),min(p.y-fl,ce-p.y));c*=.55+.45*smoothstep(0.,.5,t==tz?e:min(e+.3,dp-p.z));return vec4(c*mix(1.,exp(-p.z*.5)*(.75+.25*smoothstep(ce,fl,p.y)),day),p.z);}`)
 .replace('#include <color_fragment>',`{float flg=floor(vC.a*255.+.5);int mt=int(vM+.5);vec3 bc=pow(max(vC.rgb,0.),vec3(2.2));gRough=.62;gBump=vec3(0.);gEmit=vec3(0.);vec3 an=abs(vLn);
 vec2 uv=an.y>an.x&&an.y>an.z?vec2(vL.x,vL.z):an.x>an.z?vec2(vL.z,vL.y):vec2(vL.x,vL.y);vec4 nz=texture2D(noise,uv/9.+vS.x);vec4 big=texture2D(noise,(vWp.xz+vWp.y*vec2(.7,.4))/31.);
 if(flg==3.)bc*=vR.rgb;if(flg==2.)bc*=vW.rgb;
 bool gls=mt>=255;
 if(mt<${LAYERS}){float sc=mt==10?.28:mt==11?.3:mt==13?.36:mt==14?.42:mt==15?.3:mt==16?.42:.4;vec3 q=vec3(uv*sc+vS.x*3.7,float(mt));vec3 a=texture(tD,q).rgb/MEAN[mt];a=mix(vec3(dot(a,vec3(.4,.4,.2))),a,mt==13?.22:.6);float st=mt==10?.55:mt==11?.7:.85;bc*=mix(vec3(1.),clamp(a,0.,3.),st);vec3 n=texture(tN,q).rgb;gRough=mix(.55,1.,n.b);gBump=vec3((n.rg-.5)*(mt==13||mt==14||mt==15?1.5:.8),1.);
  // 벽을 타고 내린 물때와 바닥의 흙때
  float dr=texture2D(noise,vec2(uv.x/5.+vS.x*9.,uv.y/60.)).b;bc*=1.-(mt==10||mt==11?.15:.08)*dr*(1.-an.y);if(an.y<.5)bc*=mix(.74,1.,smoothstep(0.,1.6,vL.y+nz.g*.8));}
 else if(!gls){gRough=.42+.25*nz.r;}
 float along=an.x>an.z?vL.z:vL.x;vec2 g=clamp(vC.gb,0.,1.),dA=vec2(dFdx(along),dFdy(along)),dG=vec2(dFdx(g.x),dFdy(g.x));float lU=length(dG),lV=length(vec2(dFdx(g.y),dFdy(g.y))),lY=length(vec2(dFdx(vL.y),dFdy(vL.y)));
 if(gls){float rnd=floor(vC.r*255.+.5)/255.,rn=rnd*57.+floor(vS.x*999.+.5)*.013,day=1.-lamp;bool paper=rnd>.985;float on=step(paper?.3:rnd,.42+.16*sin(vS.x*30.))*vR.a;vec3 V=normalize(cameraPosition-vWp);vec3 N=normalize(vWn)*sign(dot(V,vWn)+1e-5);
  vec2 wh=clamp(vec2(length(dA)/max(lU,1e-6),lY/max(lV,1e-6)),.4,16.);vec2 q=g*wh;
  float br=step(fract(rnd*7.31+vS.x),vS.w);
  #ifdef FX
  if(vBrk>0.)br=1.;
  #endif
  // 창살: 넓은 창은 여러 짝으로 나뉜다. 멀어서 한 점보다 가늘면 옅게
  float nm=max(1.,floor(wh.x/1.35+.5)),cw=wh.x/nm,ex=min(fract(q.x/cw)*cw,(1.-fract(q.x/cw))*cw);float ey=min(q.y,wh.y-q.y);if(wh.y>2.)ey=min(ey,abs(q.y-wh.y*.72)*.999+.02);float px=max(abs(dA.x)+abs(dA.y),.004),fr=paper?0.:max(1.-smoothstep(.035,.035+px,ex),1.-smoothstep(.04,.04+px,ey))*clamp(.09/px,0.,1.);
  if(paper){float a=abs(fract(q.x/.24)-.5),b=abs(fract(q.y/.3)-.5);bc=vec3(.62,.55,.42)*mix(1.,.45,max(step(.44,a),step(.45,b)));gRough=.95;gEmit+=vec3(1.,.6,.28)*on*lamp*.5*(1.-max(step(.44,a),step(.45,b))*.7);gls=false;}
  else{vec3 rd=normalize(vRd);vec3 tn=an.x>an.z?vec3(0.,0.,1.):vec3(1.,0.,0.);vec3 r3=vec3(dot(rd,tn),rd.y,abs(dot(rd,vLn))+.02);vec2 qr=q;if(dot(dA,dG)<0.)r3.x=-r3.x;
   vec4 rm=room(qr,wh,r3,rn,day);vec3 in0=rm.rgb;float shut=0.;
   // 가게 유리: 가게 안 사진을 뒷벽 · 옆벽의 깊이에 맞춰 비춘다. 넷에 하나쯤은 셔터가 내려져 있다
   if(flg==5.){float bay=floor(vC.r*10.),sd=floor(vS.x*997.),kd=hh(sd*.37+bay*3.1);int id=int(kd*20.99);shut=step(hh(sd*.71+bay*1.7),.2);vec3 cq=vec3(q.x-wh.x*.5,q.y-1.35,0.),R=r3;float dp=3.1,tw=min(dp/R.z,min((R.x>0.?2.5-cq.x:2.5+cq.x)/max(abs(R.x),1e-3),(R.y>0.?1.55-cq.y:1.5+cq.y)/max(abs(R.y),1e-3)));vec3 h=cq+R*max(tw,0.);vec2 u2=h.xy*(2.6/(2.6+h.z))/vec2(4.6,3.1)+vec2(.5,.47);int ii=IN[id];u2=(clamp(u2,.01,.99)+vec2(float(ii%2),0.))*vec2(.5,.25);u2.y=.25*float(ii/2)+.25-u2.y;in0=pow(textureLod(shopIn,u2,clamp(log2(length(dFdx(q))*105.),0.,5.)).rgb,vec3(2.2))*1.15;rm.rgb=in0;}
   // 커튼과 블라인드
   float k=hh(rn+1.),k2=hh(rn+2.);if(flg==5.){k=.9;k2=.8;}float cu=0.;vec3 cc=mix(vec3(.62,.58,.5),k2<.5?vec3(.42,.46,.5):vec3(.58,.5,.42),.5);if(k<.42){float s=wh.x*(.12+.3*k2);cu=max(step(q.x,s),step(wh.x-q.x,s*(.4+k)));cc*=.72+.28*sin(q.x*38.+sin(q.x*9.)*2.);}else if(k<.66){cu=step(wh.y*(1.-.75*k2),q.y);cc=vec3(.6,.6,.57)*(.72+.28*smoothstep(.15,.5,abs(fract(q.y*14.)-.5)));}
   in0=mix(in0,cc*mix(1.,.62,day),cu);
   // 벽 두께만큼 드리운 그늘
   float sh=mix(.35,1.,smoothstep(0.,.32,wh.y-q.y))*mix(.7,1.,smoothstep(0.,.14,min(q.x,wh.x-q.x)));
   if(br>.5){float cr=texture2D(noise,uv/1.7+rnd).g,rim=smoothstep(.0,.3,min(ex,ey));gls=cr<.5-.24*rim;in0=rm.rgb*.8;sh*=.8;}
   vec3 fc=vS.x<.55?vec3(.62,.63,.62):vS.x<.8?vec3(.1,.11,.12):vec3(.3,.26,.22);
   bc=mix(in0*.5*sh*mix(.3,1.,day),fc*(.55+.45*sh),fr);gRough=gls?.24:1.;
   if(gls&&fr<.6){vec3 r=reflect(-V,normalize(N+vec3(nz.r-.5,nz.g-.5,nz.b-.5)*.022*(1.+rnd)));float f=.13+.87*pow(clamp(1.-dot(V,N),0.,1.),4.5);float az=atan(r.x,r.z);float sk=.015+.17*texture2D(noise,vec2(az*.8,.31)).r*step(.42,texture2D(noise,vec2(az*2.1,.7)).g);vec3 ho=hazeC*vec3(.28,.29,.3),sc=skyCol(vec3(r.x,max(r.y,.02),r.z));gEmit+=mix(ho,sc,smoothstep(sk-.012,sk+.012,r.y))*min(f,.85)*sh*(1.-fr);bc*=1.-f*.8;}
   if(flg==5.){float lit=vR.a*(1.-shut)*(1.-fr)*mix(1.,.0,step(.5,br));gEmit+=in0*lit*(.34*sh+vec3(1.25,1.12,.92)*lamp*.62);bc*=.55;}
   else gEmit+=vec3(1.,.64,.34)*on*lamp*min(in0,.9)*(.55+.6*k2)*(1.-fr)*mix(1.,.5,step(.5,br));
   if(shut>.5&&br<.5){float sl=fract(q.y/.115),jt=smoothstep(.0,.03,min(q.x,wh.x-q.x));float hu=hh(floor(vS.x*997.)+3.);vec3 pc=hu<.4?vec3(.42,.44,.45):hu<.6?vec3(.2,.3,.36):hu<.8?vec3(.45,.42,.34):vec3(.17,.24,.2);bc=pc*(.55+.45*smoothstep(0.,.5,sl)*smoothstep(1.02,.8,sl))*mix(.4,1.,jt)*(.8+.35*nz.g)*mix(.8,1.,smoothstep(0.,.9,q.y));gEmit=vec3(0.);gRough=.55;gls=false;}}}
 // 간판과 차양
 if(flg>=6.&&flg<=9.){float sd=floor(vS.x*997.),bay=floor(vC.r*10.),hd=hh(sd*.37+bay*3.1),pw=vR.a;
  #ifdef FX
  if(vBrk>0.)pw=0.;
  #endif
  if(flg==9.){float h2=hh(sd*.53+bay),st=step(.5,fract(vC.g*(4.+floor(h2*3.))+.25));vec3 ca=h2<.22?vec3(.42,.07,.05):h2<.44?vec3(.06,.2,.12):h2<.62?vec3(.05,.12,.27):h2<.8?vec3(.5,.42,.3):vec3(.2,.2,.21);bc=mix(ca,vec3(.62,.6,.55),st*step(.3,hh(sd*.91+bay)))*(.75+.35*nz.g);gRough=.92;}
  else{vec2 u2;if(flg==6.){float id=bay>=7.?21.+floor(hd*5.99):floor(hd*20.99);u2=(vec2(mod(id,3.),floor(id/3.))+vec2(vC.g,1.-vC.b))*vec2(.25,.1110);}else{float id=floor(hd*7.99);u2=vec2(.75,0.)+(vec2(mod(id,4.),floor(id/4.))+vec2(vC.g,1.-vC.b))*vec2(.0625,.5);}
   bc=pow(texture2D(signs,u2).rgb,vec3(2.2));float gd=.86+.2*nz.g-.18*dirt(uv,vS.x);gEmit+=bc*pw*(.04+.95*lamp);bc*=gd*.86;gRough=.38;}}
 if(flg==4.)gEmit+=bc*vR.a*(.15+3.*lamp);
 // 불에 그을린 자리와 남은 불씨
 float bu=vS.z;if(bu>.01){float c=smoothstep(0.,.55,bu*1.5-nz.g*.6);bc=mix(bc,vec3(.018,.016,.015),c*.93);gRough=mix(gRough,1.,c);gEmit*=1.-c;if(gls||flg==1.||flg==5.)gEmit+=vec3(2.6,.75,.12)*smoothstep(.05,.3,bu)*smoothstep(1.,.75,bu)*(.6+.4*sin(time*9.+vC.r*40.));gEmit+=vec3(1.6,.32,.04)*smoothstep(.62,.8,nz.b*.6+big.g*.4)*smoothstep(.15,.4,bu)*smoothstep(1.02,.8,bu);}
 // 물이 찼던 높이까지 남은 흙
 float mk=smoothstep(vS.y+.4,vS.y-.2,vL.y+nz.g*.7)*step(.05,vS.y);bc=mix(bc,vec3(.135,.105,.07)*(.8+.4*nz.g),mk*.82);gRough=mix(gRough,.8,mk);
 float up=smoothstep(.45,.8,normalize(vWn).y);
 #ifdef FX
 if(gone2()>.5)up*=.6;
 #endif
 float w2=wet*(.4+.6*up);bc*=1.-w2*.34;gRough=mix(gRough,.16+.4*nz.g,w2*(up>.5?.85:.4));
 float sn=smoothstep(.12,.3,snow*2.2*up+(nz.g-.5)*.22*step(.01,snow));
 // 벽 아래로 날려 쌓인 눈
 sn*=1.-hail;if(snow>.01&&hail<.5){vec4 nf=texture2D(noise,vec2(uv.x/2.7+vS.x,uv.y/1.9));float skirt=smoothstep(.1,-.12,vL.y-snow*(.42+1.1*nf.r*nz.r*2.)+.06);sn=max(sn,skirt*(1.-up));bc=mix(bc,mix(vec3(.66,.75,.9),vec3(.84,.87,.91),smoothstep(.2,.75,nz.g*.5+nf.r*.5)),sn);gSn=sn;}
 if(hail>.5){float cv=clamp(snow*4.,0.,.8)*up*(.45+.9*nz.g),d=length(cameraPosition-vWp),f=smoothstep(60.,170.,d);vec4 b=stones(vWp.xz,cv,d,vWp);sn=mix(b.w*up,cv*.7,f);bc=mix(bc,vec3(.74,.79,.83)*mix(.55+.5*b.y,.85,f),sn);gSn=0.;}
 gRough=mix(gRough,.85,sn);gBump*=1.-sn;gEmit*=1.-sn;
 bc=mix(bc,bc*vec3(1.08,.98,.8)+vec3(.05,.036,.016),dry*.35*(.4+.6*up));gEmit+=bc*glowAt(vWp.xz+vWn.xz*1.4)*exp(-max(vL.y,0.)*.24);diffuseColor.rgb=bc;}`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=gRough;')
 .replace('#include <normal_fragment_maps>',`if(gBump.z>.5){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 t1=normalize(abs(vLn.x)>abs(vLn.z)&&abs(vLn.x)>abs(vLn.y)?cross(vec3(0.,1.,0.),vLn):vec3(1.,0.,0.));vec3 tw=(viewMatrix*vec4(t1,0.)).xyz;normal=normalize(normal+tw*gBump.x*.55+(viewMatrix*vec4(0.,1.,0.,0.)).xyz*gBump.y*.55*(1.-abs(vLn.y)));}`)
 .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=clamp(gEmit,0.,8.);if(gSn>.02)totalEmissiveRadiance+=gSn*snowGlow(vWp,normalize(vWn),length(cameraPosition-vWp));')
 .replace('#include <aomap_fragment>','reflectedLight.indirectSpecular*=1.-.75*smoothstep(.3,.7,gRough);')
 .replace('#include <opaque_fragment>','#include <opaque_fragment>\n'+fogOut).replace('#include <fog_fragment>','').replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','');
 s.fragmentShader=s.fragmentShader.replace('void main() {',`
 #ifdef FX
 float gone2(){return step(0.,vBrk);}
 #endif
 void main() {`);alive(s,U)};m.customProgramCacheKey=()=>'solid'+(fx?1:0);return m}
// 그림자에도 부서진 모습이 나오게
export function solidDepth(U,H){const m=new T.MeshDepthMaterial({side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,pick(U,['ft']),{half3:H});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 iS;\n'+SHATTER).replace('#include <begin_vertex>','shatter();vec3 transformed=gone>.5?brR*(position-aPiv.xyz)+brC:position;')};return m}
export{fogOut};
