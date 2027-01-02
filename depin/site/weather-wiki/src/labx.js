// 날씨 실험실의 그림: 사진 위에 셈을 얹는다. 눈 결정 · 물방울 · 무지개 · 노을은 셰이더로, 나머지는 2D 로 그린다
// WebGL2 를 쓰는 곳은 하나뿐이고(GL), 실험마다 있는 2D 캔버스로 옮겨 그린다. WebGL 이 없으면 바탕 사진과 글만 남는다
(function(){
'use strict';
var U=window.WWU,$=U.$,$$=U.$$,R=document.documentElement,PI=Math.PI;
var mm=matchMedia('(prefers-reduced-motion:reduce)'),still=function(){return mm.matches||R.dataset.paper==='ink'};
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))},rnd=function(a,b){return a+Math.random()*(b-a)},mix=function(a,b,k){return a+(b-a)*k},ss=function(a,b,v){v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
var num=function(v){return Math.round(v).toLocaleString('ko-KR')},deg=function(v){v=Math.round(v*10)/10;return(v<0?'영하 '+-v:v)+'도'};

/* ── 함께 쓰는 WebGL ── */
var GL=null,gc=null,PR={},gen=0;
function gl(){if(GL!==null)return GL;gc=document.createElement('canvas');gc.width=gc.height=16;GL=gc.getContext('webgl2',{premultipliedAlpha:false,antialias:false,alpha:true})||false;
  if(GL){var b=GL.createBuffer();GL.bindBuffer(GL.ARRAY_BUFFER,b);GL.bufferData(GL.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),GL.STATIC_DRAW);GL.enableVertexAttribArray(0);GL.vertexAttribPointer(0,2,GL.FLOAT,false,0,0);
    gc.addEventListener('webglcontextlost',function(e){e.preventDefault();GL=false;PR={};gen++})}
  return GL}
var HEAD='#version 300 es\nprecision highp float;in vec2 uv;out vec4 o;uniform vec2 R;uniform float T;\nfloat h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\nfloat vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}\n';
function prog(k){if(PR[k])return PR[k];var p=GL.createProgram(),add=function(t,s){var h=GL.createShader(t);GL.shaderSource(h,s);GL.compileShader(h);if(!GL.getShaderParameter(h,GL.COMPILE_STATUS))console.error(k,GL.getShaderInfoLog(h));GL.attachShader(p,h)};
  add(GL.VERTEX_SHADER,'#version 300 es\nlayout(location=0) in vec2 a;out vec2 uv;void main(){uv=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}');add(GL.FRAGMENT_SHADER,HEAD+FS[k]);GL.linkProgram(p);return PR[k]={p:p,u:{}}}
function texOf(im){if(!gl())return 0;if(im._g===gen&&im._t)return im._t;var t=GL.createTexture();GL.bindTexture(GL.TEXTURE_2D,t);GL.texImage2D(GL.TEXTURE_2D,0,GL.RGBA,GL.RGBA,GL.UNSIGNED_BYTE,im);GL.generateMipmap(GL.TEXTURE_2D);wrap(GL.LINEAR_MIPMAP_LINEAR,GL.MIRRORED_REPEAT);im._g=gen;return im._t=t}
function wrap(f,w){GL.texParameteri(GL.TEXTURE_2D,GL.TEXTURE_MIN_FILTER,f);GL.texParameteri(GL.TEXTURE_2D,GL.TEXTURE_MAG_FILTER,GL.LINEAR);GL.texParameteri(GL.TEXTURE_2D,GL.TEXTURE_WRAP_S,w);GL.texParameteri(GL.TEXTURE_2D,GL.TEXTURE_WRAP_T,w)}
function run(k,W,H,u){var P=prog(k),n=0;GL.useProgram(P.p);GL.viewport(0,0,W,H);u.R=[W,H];for(var i in u){var l=i in P.u?P.u[i]:(P.u[i]=GL.getUniformLocation(P.p,i)),v=u[i];if(l===null)continue;
    if(typeof v==='number')GL.uniform1f(l,v);else if(v instanceof WebGLTexture){GL.activeTexture(GL.TEXTURE0+n);GL.bindTexture(GL.TEXTURE_2D,v);GL.uniform1i(l,n++)}else if(v.length===2)GL.uniform2fv(l,v);else if(v.length===3)GL.uniform3fv(l,v);else GL.uniform4fv(l,v)}
  GL.drawArrays(GL.TRIANGLES,0,3)}
// 셰이더 하나를 g(2D 캔버스)에 옮겨 그린다. 그리지 못하면 false
function paint(g,k,W,H,u){if(!gl())return false;try{if(gc.width<W)gc.width=W;if(gc.height<H)gc.height=H;GL.bindFramebuffer(GL.FRAMEBUFFER,null);run(k,W,H,u);if(GL===false||GL.isContextLost())return false;g.drawImage(gc,0,gc.height-H,W,H,0,0,W,H);return true}catch(e){return false}}

/* ── 셰이더 ── */
var FS={
// 눈 결정: 높이 그림(H)의 기울기로 빛을 꺾고 모서리를 짙게
ice:'uniform sampler2D B,S;uniform float Z,N,A;float hh(vec2 p){vec2 q=p/Z;float r=q.y*1.1547;return texture(S,vec2(q.x-r*.5,r)*.5+.5).r;}\n\
void main(){vec2 p=(uv-.5)*vec2(R.x/R.y,1.)*2.;float c=cos(A),s=sin(A);p=mat2(c,s,-s,c)*p;float e=2.2/N*Z,h=hh(p);\n\
 vec2 g=vec2(hh(p+vec2(e,0))-hh(p-vec2(e,0)),hh(p+vec2(0,e))-hh(p-vec2(0,e)));vec2 g2=vec2(hh(p+vec2(e*3.,0))-hh(p-vec2(e*3.,0)),hh(p+vec2(0,e*3.))-hh(p-vec2(0,e*3.)));g=g*1.1+g2*.5;g=mat2(c,-s,s,c)*g;\n\
 vec3 b=texture(B,uv).rgb;vec3 bg=b*mix(vec3(.66,.84,1.),vec3(.93,.985,1.03),smoothstep(1.25,.1,length((uv-vec2(.5,.46))*vec2(1.3,1.))));\n\
 float sh=0.;for(int i=1;i<5;i++)sh+=smoothstep(.02,.3,hh(p-mat2(c,s,-s,c)*vec2(.012,.02)*float(i)));bg*=1.-.055*sh;\n\
 float m=smoothstep(.03,.16,h),sl=length(g);vec3 n=normalize(vec3(-g*3.0,1.));vec2 ru=uv+n.xy*.26;vec3 rf=texture(B,ru).rgb*mix(vec3(.66,.84,1.),vec3(.93,.985,1.03),smoothstep(1.25,.1,length((ru-vec2(.5,.46))*vec2(1.3,1.))));\n\
 vec3 ic=mix(rf,vec3(.97,.99,1.),.34+.34*smoothstep(.35,.95,h));ic*=1.-smoothstep(.10,1.0,sl)*vec3(.62,.46,.28);\n\
 float l=dot(n,normalize(vec3(-.55,-.65,.55)));ic+=vec3(1.)*pow(max(l,0.),10.)*.95*smoothstep(.03,.3,sl);ic+=vec3(1.,.84,.70)*pow(max(dot(n,normalize(vec3(.6,.6,.5))),0.),8.)*.30*smoothstep(.05,.4,sl);\n\
 float ed=smoothstep(.0,.05,h)*(1.-smoothstep(.10,.32,h));vec3 col=mix(bg,ic,m*.96);col=mix(col,vec3(.13,.33,.58),ed*.62);o=vec4(col,1.);}',
// 바람: 사진 속 나무 · 깃발 · 풀 · 바다 · 구름을 저마다 다르게 흔든다
wind:'uniform sampler2D A,B;uniform float K,W;float bx(vec2 p,vec4 r,float s){return smoothstep(r.x-s,r.x+s,p.x)*smoothstep(r.z+s,r.z-s,p.x)*smoothstep(r.y-s,r.y+s,p.y)*smoothstep(r.w+s,r.w-s,p.y);}\n\
vec3 look(sampler2D X,vec2 u){float w=W/12.;vec2 d=vec2(0.);\n\
 float tr=smoothstep(1.,.62,length((u-vec2(.858,.49))/vec2(.150,.175))),up=clamp((.61-u.y)/.25,0.,1.);\n\
 d.x-=tr*up*(w*.012+(.6+w)*w*.010*sin(T*(1.3+w*3.)+u.y*7.));d+=tr*w*.0052*(vec2(vn(u*38.+vec2(-T*(2.+w*9.),T)),vn(u*38.+vec2(T,-T*(2.+w*9.))))-.5)*2.;\n\
 float fl=bx(u,vec4(.689,.17,.84,.36),.008),fx=clamp((u.x-.69)/.12,0.,1.);d.y+=fl*fx*(.004+.012*min(w*1.6,1.))*sin(u.x*62.-T*(5.+w*20.))*step(.12,w);d.x+=fl*(1.-step(.12,w))*.0015*sin(T*1.2+u.y*20.);\n\
 float gr=smoothstep(.70,.80,u.y);d.x-=gr*w*.008*(vn(vec2(u.x*7.-T*(1.+w*6.),u.y*11.))-.3)*(1.+1.5*vn(u*60.));\n\
 float se=smoothstep(.635,.66,u.y)*smoothstep(.30-(u.y-.64)*1.1,.27-(u.y-.64)*1.1,u.x);d+=se*(.0010+w*.0052)*vec2(sin(u.y*150.+T*2.2+vn(u*30.)*5.),1.6*sin(u.x*42.-T*(1.4+w*2.2)+u.y*30.));\n\
 float sm=bx(u,vec4(.50,.0,.60,.49),.02)*step(u.y,.5);d.x-=sm*.010*sin(u.y*16.+T*1.3)*smoothstep(.5,.2,u.y);\n\
 float sk=max(smoothstep(.17,.10,u.y),smoothstep(.60,.50,u.y)*smoothstep(.52,.44,u.x));vec2 v=vec2(-.050*w,0.);float f=fract(T*.12),q=fract(f+.5);\n\
 vec3 a=texture(X,u+d+sk*v*(f-.5)).rgb,b=texture(X,u+d+sk*v*(q-.5)).rgb;return mix(a,b,abs(f-.5)*2.);}\n\
void main(){vec3 c=look(A,uv);if(K>0.)c=mix(c,look(B,uv),K);o=vec4(c,1.);}',
// 무지개: 해의 맞은편 점에서 잰 각도로 색을 정한다
bow:'uniform sampler2D B;uniform float S;float gs(float x,float m,float s){x=(x-m)/s;return exp(-x*x);}vec3 sp(float t){return vec3(gs(t,.88,.23)+.34*gs(t,.02,.13),gs(t,.55,.21),gs(t,.20,.18));}\n\
void main(){const float HZ=.727,V=78.;vec3 c=texture(B,uv).rgb;vec2 q=(uv-vec2(.5,HZ+S/V))*vec2(R.x/R.y,1.);float a=length(q)*V;\n\
 c*=mix(vec3(1.13,.98,.82),vec3(1.05,1.05,1.02),smoothstep(0.,25.,S));float sky=smoothstep(HZ+.075,HZ-.02,uv.y);\n\
 float in1=smoothstep(41.,38.,a)*smoothstep(5.,40.,a);c+=sky*in1*vec3(.13,.13,.12);c*=1.-sky*.10*smoothstep(42.4,43.6,a)*smoothstep(52.,49.,a);\n\
 float t=(a-39.7)/2.6;c+=sky*sp(t)*.52*(.86+.14*vn(q*9.));float t2=(53.8-a)/3.6;c+=sky*sp(t2)*.12;\n\
 for(int i=1;i<3;i++){float ts=(a-39.7+1.15*float(i))/1.3;c+=sky*sp(ts)*vec3(.35,.7,.7)*.07/float(i);}o=vec4(c,1.);}',
// 하늘빛: 공기 분자와 먼지가 햇빛을 흩는 셈(한 번 흩어진 빛만)
sky:'uniform float S;const float PI=3.14159;const vec3 BR=vec3(5.8,13.5,33.1)*1e-6;const vec3 BO=vec3(.65,1.88,.085)*1e-6;const vec3 BM=vec3(2.6,4.2,7.2)*1e-6;\n\
float hit(vec3 p,vec3 d,float r){float b=dot(p,d),c=dot(p,p)-r*r,q=b*b-c;return q<0.?-1.:-b+sqrt(q);}\n\
vec3 den(vec3 p){float h=max(length(p)-6371e3,0.);return vec3(exp(-h/8e3),exp(-h/1200.),max(0.,1.-abs(h-25e3)/15e3));}\n\
void main(){float el=(1.-uv.y)*.80,az=(uv.x-.40)*1.5*.80/.72;el=max(el,.0015);vec3 d=vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el)),s=vec3(0.,sin(S),cos(S)),p0=vec3(0.,6371e3+60.,0.);\n\
 float L=hit(p0,d,6471e3),dt=L/22.;vec3 od=vec3(0.),r=vec3(0.),m=vec3(0.);for(int i=0;i<22;i++){float a=(float(i)+.5)/22.;vec3 p=p0+d*L*a*a;float w=dt*2.*a;vec3 q=den(p)*w;od+=q;\n\
  float b=dot(p,s),c=dot(p,p)-6371e3*6371e3,k=b*b-c;float vis=b<0.?smoothstep(0.,-7e10,k):1.;if(vis<=0.)continue;float l=hit(p,s,6471e3)/8.;vec3 o2=vec3(0.);for(int j=0;j<8;j++)o2+=den(p+s*l*(float(j)+.5))*l;\n\
  vec3 t=exp(-(BR*(od.x+o2.x)+BM*(od.y+o2.y)+BO*(od.z+o2.z)))*vis;r+=q.x*t;m+=q.y*t;}\n\
 float u=dot(d,s),g=.78;vec3 c=r*BR*3./(16.*PI)*(1.+u*u)+m*BM*3./(8.*PI)*((1.-g*g)*(1.+u*u))/((2.+g*g)*pow(1.+g*g-2.*g*u,1.5));c+=r*BR*.10*(1.+vec3(.0,.02,.12));\n\
 vec3 dir=exp(-(BR*od.x+BM*od.y+BO*od.z));float an=acos(clamp(u,-1.,1.));c*=22.;c*=mix(7.,1.25,smoothstep(-.09,.22,S))*(1.+3.4*smoothstep(0.,-.07,S));float mx=max(c.r,max(c.g,c.b)),low=smoothstep(.30,.0,S);vec3 pc=1.-exp(-c),hp=c/max(mx,1e-4)*(1.-exp(-mx*.85));c=mix(pc,hp,.35+.45*low);c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.+.22*low);\n\
 float disk=smoothstep(.0135,.0105,an)*step(-.012,el-.0015+S*.0);c+=dir*(disk*2.+.30*exp(-an*30.)+.07*exp(-an*7.));o=vec4(pow(clamp(c,0.,1.),vec3(1./mix(1.55,1.30,low))),1.);}',
sea:'uniform sampler2D K,I;uniform float S,X;vec4 isl(vec2 u){vec2 q=vec2(u.x,(u.y-.2585)/.51);return q.y<0.||q.y>.955?vec4(0.):texture(I,q);}\n\
vec3 sk(vec2 u){return texture(K,vec2(u.x,clamp(u.y/.72,0.,.995))).rgb;}\n\
void main(){vec3 am=textureLod(K,vec2(.5,.45),7.).rgb,hz=textureLod(K,vec2(.3,.93),4.).rgb;float day=smoothstep(.02,.45,S);vec3 lt=mix(hz*vec3(.42,.36,.40)+am*.14,vec3(1.08),day);vec3 c;\n\
 if(uv.y<.72){c=sk(uv);}else{float d=(uv.y-.72)/.28,z=1./(d+.035);vec2 w=vec2(uv.x*z*2.6*1.5,z*7.);float n=vn(w*vec2(3.,2.)+vec2(T*.5,T*.9))-.5,n2=vn(w*vec2(9.,5.)+vec2(-T*.8,T*1.5))-.5;\n\
  vec2 r=vec2(uv.x+(n*.020+n2*.012)*(.3+d),.72-(uv.y-.72)*1.35-.01-abs(n+n2*.6)*.16*(.25+d));c=sk(r)*mix(vec3(.94),vec3(.62,.72,.80),d);c=mix(c,c*vec3(.55,.75,.9),.35*day);\n\
  float gl=exp(-pow((uv.x-.40)/(.030+.10*d),2.))*smoothstep(.10,.32,n2+n*.7)*smoothstep(-.05,.02,S)*smoothstep(.75,.25,S);vec3 sc=mix(vec3(1.,.52,.22),vec3(1.,.93,.80),smoothstep(.03,.35,S));c+=sc*gl*.75;\n\
  vec4 ir=isl(vec2(r.x,.7425-(uv.y-.7425)*1.05-abs(n)*.02));c=mix(c,ir.rgb*lt*.62,ir.a*smoothstep(.738,.748,uv.y)*.80*(1.-d*.45));}\n\
 vec4 i=isl(uv);float rim=smoothstep(.0,.6,i.a)*(1.-smoothstep(.6,1.,i.a));c=mix(c,i.rgb*lt*mix(.75,1.,day)+rim*hz*.12,i.a);o=vec4(c,1.);}',
// 빗방울: 아래가 눌린 물방울. 뒤의 정원이 거꾸로 비친다
drop:'uniform sampler2D B;uniform float Y,V;uniform vec4 D[14];uniform vec4 E[14];void main(){float as=R.x/R.y;vec3 c=vec3(0.);for(int i=0;i<9;i++){c+=textureLod(B,vec2(uv.x,uv.y*.55+.22+Y+(float(i)-4.)*V*.0045),1.5).rgb;}c/=9.;vec2 p=vec2((uv.x-.5)*as,uv.y-.5);\n\
 for(int i=0;i<14;i++){vec4 d=D[i],e=E[i];if(d.z<=0.)continue;vec2 q=p-d.xy;float a=d.z,b=q.y<0.?d.w:e.x,k=q.y<0.?2.:e.y;float ax=abs(q.x)/a,ay=abs(q.y)/b,f=pow(ax,2.)+pow(ay,k);float aa=fwidth(f)*1.2;float m=smoothstep(1.+aa,1.-aa,f);\n\
  float sd=smoothstep(1.35,.95,f);if(m<=0.)continue;float z=sqrt(max(1.-f,0.));float rr=sqrt(max(1.-z*z,0.));vec2 dir=normalize(vec2(q.x/a,sign(q.y)*pow(ay,k*.5))+1e-5);vec2 n=dir*rr;\n\
  vec2 s=vec2(.5+d.x/as,.5+d.y*.55+Y*.0)-n*vec2(.44,.46)*(.35+.65*rr);vec3 w=textureLod(B,vec2(s.x,s.y+.02),2.2).rgb;w=mix(w,w*w*1.12,.45);\n\
  w*=1.-.62*pow(rr,7.)*vec3(1.,.90,.78);w+=.20*smoothstep(.35,.95,n.y)*smoothstep(1.,.80,rr);w*=mix(1.,.80,smoothstep(-.35,-.95,n.y)*smoothstep(.98,.8,rr));\n\
  float hl=smoothstep(.17,.10,length((n-vec2(-.46,-.52))*mat2(.8,.6,-.6,.8)*vec2(1.,1.9)));w+=hl*.85;w+=.45*smoothstep(.07,.03,length(n-vec2(.50,.55)));if(e.z>0.)w=mix(c,w,1.-.80*e.z*smoothstep(.80,.55,rr));c=mix(c,w,m*e.w);}\n\
 o=vec4(c,1.);}',
// 찬 컵: 두 사진을 섞고, 겉면에 김과 물방울을 얹는다
cup:'uniform sampler2D A,B;uniform float M,P;vec3 dl(vec2 p,float s,float k){float ro=s*.37;vec2 g=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*p*s,i=floor(g),f=fract(g)-.5;float h=h1(i+s),h2=h1(i*1.7+s+9.);vec2 c=(vec2(h,h2)-.5)*.55;float r=k*(.16+.30*h1(i+3.7*s));vec2 d=(f-c)*mat2(cos(ro),sin(ro),-sin(ro),cos(ro));d.y*=mix(.80,1.,h);float l=length(d);return vec3(d/max(r,.001),smoothstep(r,r*.72,l));}\n\
void main(){vec3 c=mix(texture(A,uv).rgb,texture(B,uv).rgb,smoothstep(.35,1.,P));float v=(uv.y-.16)/.74,l=mix(.388,.402,v),r=mix(.612,.598,v);float gm=smoothstep(l-.001,l+.003,uv.x)*smoothstep(r+.001,r-.003,uv.x)*smoothstep(.265,.31,uv.y)*smoothstep(.868,.835,uv.y);\n\
 if(gm>0.&&M>0.){vec2 p=vec2(uv.x*1.5,uv.y);float x=(uv.x-l)/(r-l)*2.-1.;p.x=asin(clamp(x,-.985,.985))*.115;vec3 bl=textureLod(A,uv,4.2).rgb*.55+textureLod(A,uv,5.6).rgb*.45;float cl=0.;vec2 off=vec2(0.);\n\
  for(int i=0;i<4;i++){float s=i==0?150.:i==1?82.:i==2?44.:27.;float k=i==0?1.:i==1?smoothstep(.10,.5,P):i==2?smoothstep(.35,.8,P):smoothstep(.6,1.,P)*.9;if(k<=0.)continue;vec3 q=dl(p+float(i)*3.1,s,k);off=mix(off,q.xy,q.z);cl=max(cl,q.z*(i==0?.30:1.));}\n\
  for(int j=0;j<6;j++){float h=h1(vec2(float(j),4.)),sp=.018+.03*h,ph=fract(T*sp+h*7.),y=mix(.30,.86,ph),xx=(h1(vec2(float(j),8.))-.5)*.30+.004*sin(y*60.+h*9.);float on=smoothstep(.62,.9,P);vec2 d=vec2(p.x-xx,uv.y-y);float w=.0062;float hd=smoothstep(1.,.7,length(d/vec2(w,w*1.35)));float tl=smoothstep(w*.75,w*.45,abs(d.x))*step(d.y,0.)*smoothstep(-.30,-.02,d.y);\n\
   cl=max(cl,on*max(hd,tl*.9));off=mix(off,d/w,on*hd);}\n\
  vec3 mist=mix(c,bl*.86+.155,M*.80);vec2 su=uv-off*vec2(.020,.030);vec3 dr=textureLod(A,su,1.).rgb;float rr=clamp(length(off),0.,1.);dr*=1.-.42*pow(rr,3.)*step(.01,rr);dr+=.55*smoothstep(.34,.12,length(off-vec2(-.38,-.42)))*step(.02,rr);mist=mix(mist,dr,cl*step(.02,rr)+cl*(1.-step(.02,rr))*.85);c=mix(c,mist,gm);}\n\
 o=vec4(c,1.);}'
};

/* ── 실험 ── */
var LX={};
// 눈 한 송이: 육각 칸에서 물기가 번지고 얼어붙는 셈(라이터의 규칙). 여섯 방향이 같은 조건을 겪으니 저절로 여섯 갈래가 된다
LX.snow=function(c){
  var N=340,h=N/2,n=N*N,s=new Float32Array(n),u=new Float32Array(n),rc=new Uint8Array(n),fz=new Float32Array(n),out=new Float32Array(n),tex=null,tg=-1,st={t:'15',w:'1'},sim=null,Z=.8,A=0,t0=0,done=true,need=true;
  var SAY={'2-0':'영하 2도 부근에서 물기가 적으면 작고 얇은 판이 됩니다.','2-1':'영하 2도 부근에서 물기가 넉넉하면 판에서 가지가 뻗습니다.','6-0':'영하 6도 부근에서는 판이 아니라 가는 기둥이 자랍니다.','6-1':'영하 6도 부근에서 물기가 넉넉하면 바늘처럼 길어집니다.','15-0':'영하 15도 부근에서는 크고 얇은 판이 자랍니다.','15-1':'영하 15도 부근에서 물기가 넉넉하면 가지가 많은 별이 됩니다.'};
  var NB=[1,-1,N,-N,1-N,N-1];
  // 물기가 넉넉한 영하 15도만 셈으로 자라게 하고, 판 · 기둥 · 바늘은 모양을 본떠 만든다
  var P={'15-1':function(){return{b:rnd(.36,.47),g:[rnd(.002,.012),rnd(.0003,.002),rnd(.0004,.004)],r:160,z:.92,sp:14}}};
  function start(){var k=st.t+'-'+st.w;done=false;t0=0;A=rnd(-.10,.10);if(P[k]){sim=P[k]();s.fill(sim.b);rc.fill(0);fz.fill(-1);sim.t=0;sim.R=1;sim.f=rnd(.16,.30);sim.w=rnd(0,6);Z=sim.z;ice(h*N+h)}else{sim=null;Z=k==='2-0'?.50:k==='2-1'?.74:.92;(k[0]==='6'?prism:plate)(k)}need=true}
  function ice(i){fz[i]=sim.t;rc[i]=1;s[i]=Math.max(1,s[i]);for(var j=0;j<6;j++)rc[i+NB[j]]=1;var q=i%N-h,r=(i/N|0)-h,m=Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));if(m>sim.R)sim.R=m}
  function step(){var S=sim,M=Math.min(h-2,S.R+26),g=S.g[Math.min(S.g.length-1,S.R/S.r*S.g.length|0)],q,r,i,a,b;
    for(r=-M;r<=M;r++){a=Math.max(-M,-M-r);b=Math.min(M,M-r);i=(r+h)*N+h+a;for(q=a;q<=b;q++,i++)u[i]=rc[i]?0:s[i]}
    M--;for(r=-M;r<=M;r++){a=Math.max(-M,-M-r);b=Math.min(M,M-r);i=(r+h)*N+h+a;for(q=a;q<=b;q++,i++){var v=(u[i+1]+u[i-1]+u[i+N]+u[i-N]+u[i+1-N]+u[i+N-1])/6;s[i]=rc[i]?s[i]+g+.5*v:u[i]+.5*(v-u[i])}}
    S.t++;for(r=-M;r<=M;r++){a=Math.max(-M,-M-r);b=Math.min(M,M-r);i=(r+h)*N+h+a;for(q=a;q<=b;q++,i++)if(s[i]>=1&&fz[i]<0&&rc[i])ice(i)}
    return S.R<S.r&&S.t<6000}
  // 얼어붙은 때가 이를수록 두껍다. 자라는 빠르기가 바뀐 자리마다 테가 남는다
  function height(){var S=sim,T=Math.max(1,S.t),i,q,r;out.fill(0);for(r=-S.R;r<=S.R;r++)for(q=Math.max(-S.R,-S.R-r);q<=Math.min(S.R,S.R-r);q++){i=(r+h)*N+h+q;if(fz[i]<0)continue;var ag=1-fz[i]/T,x=q+r/2,y=r*.866,d=Math.sqrt(x*x+y*y)/S.r,an=Math.atan2(y,x)*3/PI,ax=Math.abs(an-Math.round(an))*d*S.r*1.05,D=Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))/S.r;
        out[i]=clamp(.30+.40*Math.pow(ag,.7)+.16*Math.exp(-ax*ax/4)+.075*Math.sin(S.w+D*S.f*150)*ss(0,.12,D)*ss(0,.12,ag)-.16*ss(.135,.12,D)*ss(.04,.055,D),.2,1)}
    for(r=-S.R;r<=S.R;r++)for(q=Math.max(-S.R,-S.R-r);q<=Math.min(S.R,S.R-r);q++){i=(r+h)*N+h+q;if(fz[i]>=0)u[i]=out[i]*.52+(out[i+1]+out[i-1]+out[i+N]+out[i-N]+out[i+1-N]+out[i+N-1])*.08}
    for(r=-S.R;r<=S.R;r++)for(q=Math.max(-S.R,-S.R-r);q<=Math.min(S.R,S.R-r);q++){i=(r+h)*N+h+q;if(fz[i]>=0)out[i]=u[i]}}
  // 판: 여섯모꼴 안에 갈비뼈와 테, 마주 보는 무늬를 새긴다. 한 부채꼴만 정하면 나머지 다섯이 따라온다
  function plate(k){out.fill(0);var br=k==='2-1',F=[],m=br?3:k==='2-0'?3:7,cc=k==='15-0'?rnd(-.02,.10):0,RG=[rnd(.16,.26),rnd(.40,.52),rnd(.66,.80)],ew=rnd(.23,.29),aw=rnd(.055,.085);for(var j=0;j<m;j++){var a=rnd(.12,.8),w=rnd(.06,.26);F.push([a,a+rnd(.08,.26),rnd(0,.42),w,Math.random()<.5?1:-1,rnd(-.3,.3)])}
    var deco=function(D,f,sc,x){ // D 0~1 가운데에서 변까지, f 는 변 위의 자리(0 과 1 이 꼭짓점)
      var e=Math.min(f,1-f)*D,v=.50+.17*Math.exp(-e*e*sc*2600)+.10*ss(.93,.965,D);for(var i=0;i<RG.length;i++){v+=(i%2?-.10:.10)*ss(RG[i]+.008,RG[i]-.008,D)}for(i=0;i<x.length;i++){var q=x[i],c=Math.min(f,1-f)+q[5]*(D-q[0]);v+=q[4]*.10*ss(q[0]-.006,q[0]+.006,D)*ss(q[1]+.006,q[1]-.006,D)*ss(q[2]-.012,q[2]+.012,c)*ss(q[2]+q[3]+.012,q[2]+q[3]-.012,c)}return v};
    var hexd=function(q,r){var z=-q-r,A=Math.abs(q),B=Math.abs(r),C=Math.abs(z),D=Math.max(A,B,C),f=D?(D===A?Math.abs(r)/D:D===B?Math.abs(z)/D:Math.abs(q)/D):0;return[D,f]};
    for(var r=0;r<N;r++)for(var q=0;q<N;q++){var u=(q-h)/(h*.94),w2=(r-h)/(h*.94),H1=hexd(u,w2),D=H1[0],f=H1[1],v=0;if(D>1.02)continue;
        if(!br){D*=1+cc*4*f*(1-f);v=deco(D,f,1,F)*ss(1,.985,D)}
        else{ // 한 갈래(+x)로 돌려 놓고 본다
          var x=u+w2/2,y=w2*.866,an=Math.round(Math.atan2(y,x)*3/PI)*PI/3,X=x*Math.cos(an)+y*Math.sin(an),Y=-x*Math.sin(an)+y*Math.cos(an),D0=D/.50,vc=deco(D0,f,.35,F)*ss(1,.97,D0),va=(.42+.22*Math.exp(-Y*Y*2600))*ss(aw,aw-.012,Math.abs(Y)-(X-.45)*.05)*ss(.40,.42,X)*ss(.80,.78,X),t=Y/.866,E=hexd((X-(1-ew)-t/2)/ew,t/ew),ve=deco(E[0],E[1],.16,[])*ss(1,.95,E[0]);v=Math.max(vc,va,ve)}
        out[r*N+q]=v}}
  // 기둥과 바늘: 옆으로 누운 육각기둥의 높이. 양 끝은 속이 파였다
  function prism(k){out.fill(0);var L=[],m;if(k==='6-0'){m=Math.random()<.45?2:1;for(var j=0;j<m;j++)L.push(m>1?[j?.30:-.34,j?.18:-.10,rnd(.4,1.1)+j*1.2,rnd(.40,.50),rnd(.13,.16)]:[0,0,rnd(.2,.9),rnd(.62,.74),rnd(.19,.24)])}
    else{m=2+(Math.random()*3|0);var a0=rnd(0,PI);for(j=0;j<m;j++)L.push([rnd(-.10,.10),rnd(-.10,.10),a0+j*PI/m+rnd(-.2,.2),rnd(.72,.95),rnd(.034,.05)])}
    for(var r=0;r<N;r++)for(var q=0;q<N;q++){var x=(q-h+(r-h)/2)/h,y=(r-h)*.866/h,b=0;for(j=0;j<L.length;j++){var l=L[j],dx=x-l[0],dy=y-l[1],e=dx*Math.cos(l[2])+dy*Math.sin(l[2]),w=Math.abs(-dx*Math.sin(l[2])+dy*Math.cos(l[2]))/l[4],t=l[3]-Math.abs(e)-(k==='6-1'?Math.max(0,w-.3)*l[4]*1.6:0);if(w>1.05||t<-.01)continue;
          var v=clamp((1.02-w)*2.1,0,1)*.62+.18;v*=ss(-.008,.014,t)*ss(1.04,.97,w);var cv=(l[3]*.62-t)/(l[3]*.62)*.62;v-=.24*ss(0,.10,cv-w)*ss(.0,.02,t-.01);if(k==='6-0')v-=.10*ss(.025,.012,Math.abs(w-.5));b=Math.max(b,v*(1-.12*j/L.length))}out[r*N+q]=b}}
  function up(){if(!tex||tg!==gen){tex=GL.createTexture();tg=gen}GL.activeTexture(GL.TEXTURE0);GL.bindTexture(GL.TEXTURE_2D,tex);GL.texImage2D(GL.TEXTURE_2D,0,GL.R16F,N,N,0,GL.RED,GL.FLOAT,out);wrap(GL.LINEAR,GL.CLAMP_TO_EDGE)}
  $$('[data-g]',c.f).forEach(function(b){b.addEventListener('click',function(){st[b.dataset.g]=b.value;$$('[data-g="'+b.dataset.g+'"]',c.f).forEach(function(x){x.setAttribute('aria-pressed',x===b)});say();start();c.dirty()})});
  var say=function(){c.t.textContent=SAY[st.t+'-'+st.w]+' 누를 때마다 다른 송이가 자랍니다.'};c.a('grow',function(){start();c.dirty()});start();
  return function(g,W,H,t,dt){if(!gl())return false;t0+=dt;var gz=1;if(!done){if(sim){var k=c.fast?1e9:Math.max(1,Math.round(sim.sp*(sim.R/sim.r*1.6+.45))),z=performance.now(),go=true;while(k-->0&&go&&(c.fast||performance.now()-z<11))go=step();height();done=!go}else done=true;need=true}
    if(!sim)gz=c.fast?1:ss(-.1,1.1,t0/1.6)*.94+.06;if(need||tg!==gen){up();need=false}
    c.live=!done||(!sim&&t0<1.8);return paint(g,'ice',W,H,{B:texOf(c.im[0]),S:tex,Z:Z*gz*N/2/(h),N:N/2,A:A+(sim?0:(1-gz)*.4)})}};

LX.beaufort=function(c){
  var J=JSON.parse(c.q('[data-j]').textContent),r=c.i('bf'),bf=6,w=6,cur=1,pre=1,k=0,fly=[],ln=[];var stg=function(b){return b<3?0:b<7?1:b<10?2:3};
  for(var i=0;i<26;i++)ln.push([Math.random()*1.4-.2,rnd(.06,.66),rnd(.7,1.3),Math.random()]);
  r.addEventListener('input',function(){bf=+r.value;var d=J[bf],s=stg(bf);c.o('bf',String(bf));r.setAttribute('aria-valuetext',bf+' '+d[1]);c.t.textContent='';c.t.appendChild(U.el('b','',d[1]));c.t.appendChild(document.createTextNode(' 초속 '+d[2].replace(' 이상','')+'m'+(/이상/.test(d[2])?' 이상':'')+'. '+d[3]));if(s!==cur){pre=cur;cur=s;k=c.fast?0:1}if(c.fast)w=bf;c.dirty()});
  return function(g,W,H,t,dt){w+=(bf-w)*Math.min(1,dt*3);k=Math.max(0,k-dt*2.2);if(!paint(g,'wind',W,H,{A:texOf(c.im[cur]),B:texOf(c.im[pre]),K:k,W:w,T:t%600}))return false;
    // 바람 줄기와 날리는 잎
    var sp=.05+w*.085;g.lineCap='round';ln.forEach(function(l,i){if(i>w*2.1)return;l[0]+=sp*l[2]*dt;if(l[0]>1.15){l[0]=-.2;l[1]=rnd(.06,.70)}var L=(.03+w*.011)*W,x=l[0]*W,y=l[1]*H,q=g.createLinearGradient(x,0,x+L,0);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.7,'rgba(255,255,255,'+(.10+w*.030)+')');q.addColorStop(1,'rgba(255,255,255,0)');g.strokeStyle=q;g.lineWidth=H*.0028*(1+w*.05);g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+L*.3,y-H*.008*Math.sin(t*2+i),x+L*.7,y+H*.008*Math.sin(t*2+i),x+L,y);g.stroke()});
    if(w>4&&dt&&Math.random()<dt*(w-3)*2.4)fly.push({x:w>6?rnd(.80,.96):-.02,y:w>6?rnd(.38,.55):rnd(.5,.85),v:rnd(.8,1.3),r:rnd(0,6),s:rnd(.004,.008),q:Math.random()});
    fly=fly.filter(function(o){return o.x<1.05});fly.forEach(function(o){o.x+=sp*1.25*o.v*dt;o.r+=dt*(3+w*.7);o.y+=Math.sin(o.r*.7)*.05*dt;g.save();g.translate(o.x*W,o.y*H);g.rotate(o.r);g.fillStyle=o.q<.5?'#5d7a37':'#8a7a3c';g.beginPath();g.ellipse(0,0,o.s*W*1.1,o.s*W*.45*Math.abs(Math.cos(o.r*1.3))+1,0,0,7);g.fill();g.restore()});
    if(w>9){g.fillStyle='rgba(236,243,248,'+(w-9)*.045+')';g.fillRect(0,0,W,H)}
    c.live=true;return true}};

// 푄: 산을 뒤에서 솟게 하고, 산비탈을 타는 바람을 온도로 물들인다
var PF=[.44,.434,.421,.391,.368,.34,.341,.325,.292,.264,.234,.191,.175,.209,.246,.283,.321,.341,.356,.387,.425,.441,.468,.48,.496].map(function(v){return(v-.1695)/.8305*.8307});
LX.foehn=function(c){
  var r=c.i('m'),h=2000,sh=2000,GY=.765,fg=null,PT=[],RN=[],CL=[];for(var i=0;i<30;i++)PT.push({p:Math.random(),v:rnd(.85,1.15),o:rnd(-.5,1)});for(i=0;i<90;i++)RN.push([Math.random(),Math.random(),rnd(.7,1.2)]);for(i=0;i<9;i++)CL.push([i/8,i*5%6,rnd(.85,1.2),rnd(0,6)]);
  var top=function(v){return GY-v/4000*.62},prof=function(x,v){var q=clamp(x,0,1)*24,i=Math.min(23,q|0);return top(v)+mix(PF[i],PF[i+1],q-i)};
  var lab=function(){var t=20-h/200,e=t+h/100;c.o('m',num(h)+'m');c.o('top','꼭대기 '+deg(t));c.o('end',deg(e));c.t.textContent='20도로 출발한 공기가 꼭대기에서 '+deg(t)+', 반대편 바닥에서는 '+deg(e)+'가 됩니다. '+deg(e-20)+'가 남습니다.'};
  r.addEventListener('input',function(){h=+r.value;lab();if(c.fast)sh=h;c.dirty()});
  var hue=function(T){var a=[58,140,214],b=[150,205,235],m=[250,196,120],d=[232,92,40],k,p,q;if(T<20){k=clamp(T/20,0,1);p=a;q=b}else if(T<27){k=(T-20)/7;p=b;q=m}else{k=clamp((T-27)/12,0,1);p=m;q=d}return[0,1,2].map(function(i){return Math.round(mix(p[i],q[i],k))}).join()};
  return function(g,W,H,t,dt){sh+=(h-sh)*Math.min(1,dt*7);var sky=c.im[0],mt=c.im[1],cl=c.im[2],tp=top(sh);
    if(!fg||fg.width!==W){fg=document.createElement('canvas');fg.width=W;fg.height=H;var f=fg.getContext('2d');f.drawImage(sky,0,0,W,H);f.globalCompositeOperation='destination-in';var q=f.createLinearGradient(0,H*.752,0,H*.80);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'#000');f.fillStyle=q;f.fillRect(0,0,W,H)}
    g.drawImage(sky,0,0,W,H);
    var cloud=function(o,front){var x=.06+o[0]*.44,y=prof(x,sh),up=GY-y;if(up<.03)return;var w=(.16+.30*Math.min(1,up*1.8))*o[2]*W,hh=w*.6,i=o[1];g.globalAlpha=.95*ss(.03,.12,up);g.drawImage(cl,i%3*500,(i/3|0)*350,500,350,x*W-w*.5+Math.sin(t*.25+o[3])*W*.008,(y+(front?.05:-.0)+up*(front?.12:-.02))*H-hh*.72,w,hh);g.globalAlpha=1};
    CL.forEach(function(o,i){if(i%3!==1)cloud(o,false)});
    g.drawImage(mt,0,(tp)*H-W*.554*.012,W,W*.554);
    g.drawImage(fg,0,0);
    // 내려오는 쪽 들에는 볕이 든다
    var sd=g.createLinearGradient(W*.52,0,W,0);sd.addColorStop(0,'rgba(255,170,90,0)');sd.addColorStop(1,'rgba(255,150,70,'+(.05+.17*sh/4000)+')');g.fillStyle=sd;g.fillRect(W*.5,GY*H,W*.5,H);
    CL.forEach(function(o,i){if(i%3===1)cloud(o,true)});
    // 비
    g.strokeStyle='rgba(225,240,252,.62)';g.lineWidth=Math.max(1,H*.0024);g.beginPath();RN.forEach(function(d,i){d[1]+=dt*1.9*d[2];if(d[1]>1){d[1]-=1;d[0]=Math.random()}var x=.05+d[0]*.38,y0=prof(x,sh)+.02,up=GY-y0;if(up<.06)return;var y=y0+d[1]*(up+.07);g.moveTo(x*W,y*H);g.lineTo((x-.004)*W,(y+.030)*H)});g.stroke();
    // 산을 넘는 바람
    var path=function(p,o){var x=-.08+p*1.16,a=0;for(var j=-3;j<=3;j++)a+=Math.min(GY-.035,prof(x+j*.022,sh));a/=7;return[x,a-.045-.030*o-.012*Math.sin(p*9+o*3)]};g.lineCap='round';
    PT.forEach(function(q){q.p+=dt*.105*q.v;if(q.p>1.12){q.p=-.02;q.o=rnd(-.5,1)}var M=15,P0=null;for(var j=0;j<=M;j++){var p=q.p-(1-j/M)*.17;if(p<0||p>1){P0=null;continue}var P=path(p,q.o),alt=clamp((GY-.08-P[1]+.0)/(GY-tp)*sh,0,sh),T=P[0]<.505?20-alt/200:20-sh/200+(sh-alt)/100;if(P0){g.strokeStyle='rgba('+hue(T)+','+(.95*j/M).toFixed(2)+')';g.lineWidth=H*(.004+.0095*j/M);g.beginPath();g.moveTo(P0[0]*W,P0[1]*H);g.lineTo(P[0]*W,P[1]*H);g.stroke()}P0=P}});
    c.at('top',.505,Math.max(.075,tp-.155));c.live=true;return true}};

// 나비효과: 로렌즈의 식을 두 번 푼다. 위는 나비 모양의 길, 아래는 x 값의 시간 변화
LX.lorenz=function(c){
  var V=['.5','.506','.5061','.50612','.506127'],r=c.i('dg'),N=5000,A,B,K=-1,n=0,said=0,pre=null;
  var solve=function(x0){var s=[x0,1,20],o=[],h=.0025;var F=function(v){return[10*(v[1]-v[0]),v[0]*(28-v[2])-v[1],v[0]*v[1]-8/3*v[2]]},ad=function(a,b,k){return[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]};for(var i=0;i<=N*2;i++){if(i%2===0)o.push(s);var a=F(s),b=F(ad(s,a,h/2)),d=F(ad(s,b,h/2)),e=F(ad(s,d,h));s=[0,1,2].map(function(j){return s[j]+h/6*(a[j]+2*b[j]+2*d[j]+e[j])})}return o};
  A=solve(.506127);var ca='#1f6fb8',cb='#e8662c';
  var go=function(){var v=V[r.value-1];c.o('dg',v);r.setAttribute('aria-valuetext',v);B=solve(+v);K=-1;for(var i=0;i<=N;i++)if(Math.abs(A[i][0]-B[i][0])>4){K=i;break}n=c.fast?N:0;said=0;pre=null;c.t.textContent='파란 선은 .506127, 주황 선은 '+v+'. 아직은 한 줄로 보입니다.';c.dirty()};
  var say=function(){said=1;c.t.textContent=K<0?'똑같은 숫자를 넣으면 끝까지 한 줄입니다. 진짜 날씨는 이렇게 끝자리까지 잴 수 없습니다.':'주황 선은 '+V[r.value-1]+'에서 출발했습니다. 모형 속 시간 '+(K/N*25).toFixed(1)+'에서 갈라집니다. 자리를 늘리면 늦어질 뿐 언젠가는 갈라집니다.'};
  r.addEventListener('input',go);c.a('again',go);go();
  return function(g,W,H,t,dt){n=Math.min(N,n+dt*N/11);var a=-.30+.28*Math.sin(t*.2),ca1=Math.cos(a),sa=Math.sin(a),pt=function(p){return[W*.5+(p[0]*ca1-p[1]*sa)*H*.0235,H*.685-p[2]*H*.0133]};
    g.drawImage(c.im[0],0,0,W,H);g.fillStyle='rgba(238,246,252,.46)';g.fillRect(0,0,W,H);
    // 나비의 온몸을 옅게
    g.lineJoin='round';g.lineCap='round';g.lineWidth=H*.0022;g.strokeStyle='rgba(60,120,170,.20)';g.beginPath();for(var i=0;i<=N;i+=2){var p=pt(A[i]);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.stroke();
    var tr=function(S,col,w){g.lineCap='butt';var m=Math.round(n),L=640;for(var j=Math.max(1,m-L);j<=m;j+=3){var q=1-(m-j)/L,a=pt(S[Math.max(0,j-3)]),b=pt(S[j]);g.globalAlpha=q*q;g.lineWidth=H*(.002+w*q);g.strokeStyle=col;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}g.globalAlpha=1;b=pt(S[m]);var R=H*.021,x=b[0],y=b[1],e=g.createRadialGradient(x-R*.35,y-R*.4,R*.05,x,y,R);e.addColorStop(0,'#fff');e.addColorStop(.35,col);e.addColorStop(1,col);g.fillStyle='rgba(10,40,70,.16)';g.beginPath();g.ellipse(x+R*.2,y+R*.35,R,R*.95,0,0,7);g.fill();g.fillStyle=e;g.beginPath();g.arc(x,y,R,0,7);g.fill()};tr(B,cb,.0085);tr(A,ca,.0085);
    // 시간 줄
    var Y=H*.855,xa=W*.04,xb=W*.96,s=H*.0062,ln=function(S,col,l){g.beginPath();for(var i=0,m=Math.round(n);i<=m;i+=2){var x=xa+(xb-xa)*i/N,y=Y-S[i][0]*s;i?g.lineTo(x,y):g.moveTo(x,y)}g.strokeStyle=col;g.lineWidth=l;g.stroke()};
    if(K>0&&n>=K){var x=xa+(xb-xa)*K/N,q=g.createLinearGradient(x,0,xb,0);q.addColorStop(0,'rgba(232,102,44,.20)');q.addColorStop(1,'rgba(232,102,44,0)');g.fillStyle=q;g.fillRect(x,H*.725,xb-x,H*.25);g.fillStyle='rgba(180,70,20,.75)';g.fillRect(x-H*.0015,H*.725,H*.003,H*.25);c.at('k',clamp(K/N*.92+.04,.12,.88),.70);c.q('[data-c="k"]').hidden=false}else c.q('[data-c="k"]').hidden=true;
    ln(B,cb,H*.0062);ln(A,ca,H*.0062);if(!said&&(K<0?n>=N:n>=K))say();c.live=true;return true}};

LX.rainbow=function(c){var r=c.i('s'),s=12,v=12;var say=function(){v=+r.value;var a=42-v;c.o('s',v+'도');c.o('top',a>0?'꼭대기 '+a+'도':'땅 밑');c.t.textContent=v===0?'해가 지평선에 걸리면 무지개가 가장 큽니다. 꼭대기가 42도까지 올라간 반원입니다.':a>0?'해가 '+v+'도 높이면 무지개 꼭대기는 '+a+'도에 걸립니다. 해가 오를수록 무지개는 내려갑니다.':'해가 '+v+'도까지 오르면 원이 통째로 지평선 아래로 내려갑니다. 한낮에 무지개를 보기 어려운 까닭입니다.'};
  r.addEventListener('input',function(){say();if(c.fast)s=v;c.dirty()});
  return function(g,W,H,t,dt){s+=(v-s)*Math.min(1,dt*8);if(Math.abs(v-s)<.02)s=v;if(!paint(g,'bow',W,H,{B:texOf(c.im[0]),S:s}))return false;c.at('top',.5,clamp(.727-(42-s)/78+.125,.16,.66));c.live=s!==v;return true}};

LX.sunset=function(c){var r=c.i('s'),v=4,s=4,sky=null,sg=-1,last=null,fb=null,w0=360,h0=240;
  // 햇빛이 지나는 공기의 양(머리 위 = 1): 캐스튼과 영의 식(1989)
  var am=function(a){return 1/(Math.sin(a*PI/180)+.50572*Math.pow(a+6.07995,-1.6364))};
  var say=function(){v=+r.value;c.o('s',v<0?'지평선 아래 '+-v+'도':v+'도');var m=v>=0?am(v):0,T=m<10?(Math.round(m*10)/10).toString():String(Math.round(m));c.o('am',v>=0?'공기 '+T+'배':'해 진 뒤');
    c.t.textContent=v<0?'해는 졌지만 높은 하늘에는 아직 햇빛이 닿습니다. 그 빛이 흩어져 땅거미가 됩니다.':v===0?'해가 지평선에 닿으면 햇빛은 머리 위에서 올 때보다 약 '+T+'배 많은 공기를 지나옵니다. 파란빛은 오는 길에 거의 흩어지고 붉은빛이 남습니다.':v<=12?'햇빛이 지나는 공기가 머리 위에서 올 때의 약 '+T+'배입니다. 파란빛이 먼저 흩어져 해 둘레가 누렇고 붉어집니다.':'햇빛이 지나는 공기는 머리 위에서 올 때의 약 '+T+'배입니다. 흩어진 파란빛이 온 하늘에서 눈에 들어옵니다.'};
  r.addEventListener('input',function(){say();if(c.fast)s=v;c.dirty()});say();
  return function(g,W,H,t,dt){if(!gl())return false;s+=(v-s)*Math.min(1,dt*6);if(Math.abs(v-s)<.01)s=v;var S=s*PI/180;
    if(sg!==gen){sky=GL.createTexture();GL.bindTexture(GL.TEXTURE_2D,sky);GL.texImage2D(GL.TEXTURE_2D,0,GL.RGBA,w0,h0,0,GL.RGBA,GL.UNSIGNED_BYTE,null);wrap(GL.LINEAR_MIPMAP_LINEAR,GL.CLAMP_TO_EDGE);fb=GL.createFramebuffer();GL.bindFramebuffer(GL.FRAMEBUFFER,fb);GL.framebufferTexture2D(GL.FRAMEBUFFER,GL.COLOR_ATTACHMENT0,GL.TEXTURE_2D,sky,0);sg=gen;last=null}
    if(last!==s){GL.bindFramebuffer(GL.FRAMEBUFFER,fb);run('skyf',w0,h0,{S:S});GL.activeTexture(GL.TEXTURE0);GL.bindTexture(GL.TEXTURE_2D,sky);GL.generateMipmap(GL.TEXTURE_2D);last=s}
    c.live=true;return paint(g,'sea',W,H,{K:sky,I:texOf(c.im[0]),S:S,T:t%600})}};
// 버퍼에 그릴 때는 위아래가 뒤집히지 않게 uv 를 맞춘다
FS.skyf=FS.sky.replace('(1.-uv.y)*.80','(uv.y)*.80');

LX.drop=function(c){var r=c.i('d'),D=2,d=2,Y=0,ph=0,ln=[];for(var i=0;i<34;i++)ln.push([Math.random(),Math.random(),rnd(.6,1.4)]);
  var vel=function(m){return 9.65-10.3*Math.exp(-.6*m)};
  var say=function(){D=+r.value;var v=vel(D),q=1000/v;c.o('d',D+'mm');c.o('v','초속 '+v.toFixed(1)+'m');var T=q>=60?Math.floor(q/60)+'분 '+(Math.round(q%60/5)*5?Math.round(q%60/5)*5+'초':''):Math.round(q)+'초';
    c.t.textContent=(D<2?'작은 방울은 물의 표면이 오므리는 힘이 이겨 동그랗습니다.':D<=4.5?'커질수록 아래에서 받치는 공기에 눌려 햄버거 빵처럼 납작해집니다.':'이보다 큰 방울은 바닥이 부풀어 낙하산처럼 되었다가 잔 방울로 터집니다.')+' 높이 1km에서 떨어지면 땅까지 약 '+T.trim()+' 걸립니다.'};
  r.addEventListener('input',function(){var o=D;say();if((o>4.5)!==(D>4.5))ph=0;if(c.fast)d=D;c.dirty()});say();
  return function(g,W,H,t,dt){d+=(D-d)*Math.min(1,dt*7);var v=vel(d);Y=(Y+dt*v*.055)%2;ph=D>4.5?(ph+dt)%5.2:0;if(c.fast&&D>4.5)ph=2.9;var P=new Float32Array(56),E=new Float32Array(56),put=function(i,x,y,m,al,bag,sq){var a=m*.052,ar=clamp(1.03-.062*m,.55,1)*(sq||1),q=clamp((m-1)/5,0,1),bt=a*ar*(1+.16*q),bb=a*ar*(1-.30*q);if(m<1.2)bt=bb=a;P.set([x,y,a,bt],i*4);E.set([bb,2+1.5*q,bag||0,al],i*4)};
    var wob=1+.022*d*.4*Math.sin(t*11),by=.02+.008*Math.sin(t*1.7);
    if(ph<2)put(0,0,by,d,1,0,wob);else if(ph<3.1){var k=ss(2,3.1,ph);var a=d*.052*(1+.55*k);P.set([0,by-.05*k,a,a*mix(.80,1.05,k)],0);E.set([a*mix(.5,.20,k),mix(3.2,2.4,k),k,1],0)}
    else{var q2=(ph-3.1)/2.1;for(var i=0;i<14;i++){var an=i*2.4,rr=.05+.30*Math.sqrt((i+.5)/14)*ss(0,.55,q2)*1.25,sz=[1.7,1.1,.8,1.4,.6,.9,1.2,.7,.5,1,.6,.8,.5,.7][i];put(i,Math.cos(an)*rr*1.35,by-.03+Math.sin(an)*rr*.75-(sz<1?.12*q2:0),sz,1-ss(.75,1,q2)*(i?1:0))}}
    if(!paint(g,'drop',W,H,{B:texOf(c.im[0]),Y:Y,V:v,D:P,E:E}))return false;
    // 같이 떨어지는 카메라 옆으로 스쳐 오르는 잔 방울
    g.lineCap='round';ln.forEach(function(l){l[1]-=dt*v*.16*l[2];if(l[1]<-.1){l[1]=1.1;l[0]=Math.random()}if(Math.abs(l[0]-.5)<.037*d+.01&&Math.abs(l[1]-.5)<.06*d+.05)return;var x=l[0]*W,y=l[1]*H,L=H*.0085*v*l[2],q=g.createLinearGradient(0,y,0,y+L);q.addColorStop(0,'rgba(255,255,255,.62)');q.addColorStop(1,'rgba(255,255,255,0)');g.strokeStyle=q;g.lineWidth=H*.0036*l[2];g.beginPath();g.moveTo(x,y);g.lineTo(x,y+L);g.stroke()});
    // 1mm 자
    var mmx=.104*H,x0=W*.05,y0=H*.93;g.strokeStyle='#12324a';g.lineWidth=H*.005;g.beginPath();g.moveTo(x0,y0-H*.012);g.lineTo(x0,y0);g.lineTo(x0+mmx,y0);g.lineTo(x0+mmx,y0-H*.012);g.stroke();c.at('mm',(x0+mmx/2)/W,.888);c.live=true;return true}};

// 우박: 이름표와 지름은 미국 국립재해성폭풍연구소의 견줌표, 떨어지는 빠르기도 같은 쪽의 구간
var HAIL=[['완두콩',.6],['좀약',1.3],['25센트 동전',2.5],['탁구공',3.8],['골프공',4.4],['테니스공',6.4],['야구공',7],['찻잔',7.6],['소프트볼',10.2],['자몽',11.4]];
LX.hail=function(c){var r=c.i('n'),n=4,z=4.4,cut=false,ck=0,up=[];for(var i=0;i<70;i++)up.push([Math.random(),Math.random(),rnd(.5,1.5),Math.random()]);
  var say=function(){n=+r.value;var h=HAIL[n],d=h[1],v=d<2.5?'시속 14~40km':d<=4.4?'시속 40~64km':d<=10.2?'시속 71~116km':'시속 160km가 넘을 수도 있는 빠르기';c.o('n',d+'cm');c.o('z',h[0]+'만 한 우박');r.setAttribute('aria-valuetext',h[0]+', 지름 '+d+'cm');c.t.textContent=h[0]+'만 한 우박입니다. 지름 '+d+'cm, 떨어질 때는 '+(d>10.2?v+'입니다.':v+'로 봅니다.')+' 이만큼 자라려면 그 무게를 떠받치는 오름바람이 있어야 합니다.'};
  r.addEventListener('input',function(){say();if(c.fast)z=HAIL[n][1];c.dirty()});c.a('cut',function(){cut=!cut;this.setAttribute('aria-pressed',cut);this.textContent=cut?'다시 붙이기':'쪼개 보기';if(c.fast)ck=cut?1:0;c.dirty()});say();
  return function(g,W,H,t,dt){z+=(HAIL[n][1]-z)*Math.min(1,dt*6);ck+=((cut?1:0)-ck)*Math.min(1,dt*6);var cm=.0665*H,s=c.im[1];g.drawImage(c.im[0],0,0,W,H);var v=.35+z*.10;
    g.lineCap='round';up.forEach(function(u){u[1]-=dt*v*u[2];if(u[1]<-.08){u[1]=1.05;u[0]=Math.random()}var x=u[0]*W,y=u[1]*H;if(u[3]<.55){var L=H*(.03+.05*v)*u[2],q=g.createLinearGradient(0,y,0,y+L);q.addColorStop(0,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');g.strokeStyle=q;g.lineWidth=H*.003;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+L);g.stroke()}else{var R=H*.0052*u[2]*1.4;g.globalAlpha=.85;g.drawImage(s,0,0,512,512,x-R,y-R,R*2,R*2);g.globalAlpha=1}});
    var ball=function(i,x,y,D,a,al){var R=D*cm/2;g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=al;g.drawImage(s,i*512,0,512,512,-R,-R,R*2,R*2);g.restore()};
    var x=W*.40,y=H*(.49+.012*Math.sin(t*1.6)),a=Math.sin(t*.5)*.16;ball(0,x,y,z,a,1);if(ck>.01)ball(1,x,y,z,a,ck);ball(2,W*.845,H*.70,4.4,0,1);
    c.at('z',.40,clamp(.49-z*.0665/2-.085,.075,.5));c.at('g',.845,.90);c.live=true;return true}};

// 이슬점: 매그너스 식(17.625, 243.04)
var dew=function(T,h){var g=Math.log(h/100)+17.625*T/(243.04+T);return 243.04*g/(17.625-g)};
LX.dew=function(c){var a=c.i('t'),b=c.i('h'),M=0,P=0,m=0,p=0;
  var say=function(){var T=+a.value,h=+b.value,d=dew(T,h),x=d-5;c.o('t',T+'도');c.o('h',h+'%');c.o('d','이슬점 '+deg(d));m=x<=0?0:.35+.65*ss(0,5,x);p=x<=0?0:clamp(x/15,.06,1);
    c.t.textContent='방 공기의 이슬점은 '+deg(d)+'입니다. '+(x<=0?'컵 겉이 그보다 따뜻해서 마른 채로 있습니다.':x<5?'5도인 컵 겉이 그보다 차서 김이 서리기 시작합니다.':x<11?'컵 겉에 닿은 공기가 물기를 내놓아 방울이 맺힙니다.':'물방울이 서로 붙어 흘러내리고 컵 둘레가 젖습니다.')};
  [a,b].forEach(function(e){e.addEventListener('input',function(){say();if(c.fast){M=m;P=p}c.dirty()})});say();M=m;P=p;
  return function(g,W,H,t,dt){M+=(m-M)*Math.min(1,dt*2.5);P+=(p-P)*Math.min(1,dt*2);c.live=P>.6||Math.abs(p-P)>.004||Math.abs(m-M)>.004;return paint(g,'cup',W,H,{A:texOf(c.im[0]),B:texOf(c.im[1]),M:M,P:P,T:t%900})}};

// 구름 밑 높이: 125m x (기온 - 이슬점). 가까운 구름은 높이 보이고 먼 구름은 지평선에 붙는다
LX.cloud=function(c){var a=c.i('t'),b=c.i('h'),z=1000,v=1000,HZ=.735,C=[];
  for(var i=0;i<26;i++)C.push({d:2.6+Math.pow(i/25,1.5)*36,x:(i*.618)%1,k:i*3%5,s:rnd(.8,1.25),m:i%2});C.sort(function(p,q){return q.d-p.d});
  var say=function(){var T=+a.value,h=+b.value,d=dew(T,h);v=Math.max(0,125*(T-d));var q=v<1000?Math.round(v/10)*10:Math.round(v/50)*50;c.o('t',T+'도');c.o('h',h+'%');c.o('z',q<30?'땅에 닿음':'구름 밑 약 '+num(q)+'m');
    c.t.textContent=q<30?'공기가 물기로 꽉 차면 구름 밑이 땅까지 내려옵니다. 땅에 닿은 구름이 안개입니다.':'이슬점은 '+deg(d)+'. 땅 위 공기가 약 '+num(q)+'m만 떠오르면 이슬점까지 식어 구름이 됩니다. '+(q<600?'습한 날의 낮은 구름입니다.':q<1800?'맑은 날 흔히 보는 뭉게구름의 높이입니다.':'메마른 날이라 구름 밑이 까마득합니다.')};
  [a,b].forEach(function(e){e.addEventListener('input',function(){say();if(c.fast)z=v;c.dirty()})});say();z=v;
  return function(g,W,H,t,dt){z+=(v-z)*Math.min(1,dt*3.5);g.drawImage(c.im[0],0,0,W,H);var s=c.im[1],f=.98,lo=ss(420,40,z);
    C.forEach(function(o){var x=(o.x+t*.028/o.d)%1*1.7-.35,w=1.9*o.s*f/o.d*H,hh=w*.7,y=(HZ-f*z/1000/o.d)*H,X=x*W;if(y<-H*.05)return;w=Math.max(w,W*.05);hh=w*.7;g.globalAlpha=mix(1,.62,ss(8,38,o.d));if(o.m){g.save();g.translate(X,0);g.scale(-1,1);g.translate(-X,0)}g.drawImage(s,o.k%3*500,(o.k/3|0)*350,500,350,X-w/2,y-hh,w,hh);if(o.m)g.restore()});g.globalAlpha=1;
    // 낮아지면 층이 두꺼워지고, 땅에 닿으면 안개
    if(lo>0){var yb=(HZ-.06*(1-lo))*H,q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'rgba(232,239,244,'+(.93*lo)+')');q.addColorStop(.6,'rgba(236,242,246,'+(.94*lo)+')');q.addColorStop(.80,'rgba(238,243,246,'+(.90*lo)+')');q.addColorStop(1,'rgba(238,243,246,'+(.50*lo)+')');g.fillStyle=q;g.fillRect(0,0,W,H);for(var i=0;i<7;i++){var X=((i*.31+t*.012*(1+i%3))%1.6-.3)*W,Y=(.55+.07*i)*H,R=W*.30,e=g.createRadialGradient(X,Y,0,X,Y,R);e.addColorStop(0,'rgba(255,255,255,'+.34*lo+')');e.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=e;g.fillRect(0,0,W,H)}}
    c.live=true;return true}};

/* ── 잇기: 보일 때만 돌고, 바뀐 것이 없으면 쉰다 ── */
$$('[data-lx]').forEach(function(f){var fn=LX[f.dataset.lx],box=$('.lxv',f),cv=$('canvas',box),im=$$('img',box);if(!fn||!cv)return;
  // 이름표가 그림 가장자리에 붙거나 잘리지 않게 안으로 민다
  var fit=function(e){if(e.parentNode!==box)return;var B=box.clientWidth,w=e.offsetWidth/2+8,x=parseFloat(e.style.left)/100*B;if(B&&w>8)e.style.marginLeft=(clamp(x,w,Math.max(w,B-w))-x).toFixed(1)+'px'};
  // 이 브라우저가 WebGL2 를 못 쓰면 다 그려 둔 작은 그림이라도 보인다
  var plain=function(){if($('.lxf',box))return;var i=new Image();i.className='lxf';i.alt='';i.src=im[0].getAttribute('src').replace(/lx-[^/]*$/,'lx-t-'+f.dataset.lx+'.webp');box.insertBefore(i,cv)};
  var g=cv.getContext('2d'),vis=false,id=0,last=0,T0=0,ok=false,dr=null;
  var c={f:f,im:im,live:true,fast:still(),q:function(s){return $(s,f)},t:$('[data-t]',f),i:function(n){return $('[data-i="'+n+'"]',f)},o:function(n,v){$$('[data-o="'+n+'"]',f).forEach(function(e){if(e.textContent!==v){e.textContent=v;fit(e)}})},a:function(n,h){$('[data-a="'+n+'"]',f).addEventListener('click',h)},
    at:function(n,x,y){var e=$('[data-c="'+n+'"]',f);e.style.left=x*100+'%';e.style.top=y*100+'%';fit(e)},dirty:function(){c.fast=still();kick()}};
  var size=function(){var w=Math.min(1400,Math.round(box.clientWidth*Math.min(2,devicePixelRatio||1)));if(w&&cv.width!==w){cv.width=w;cv.height=Math.round(w*2/3);$$('.lxc',box).forEach(fit)}};
  var frame=function(t){id=0;if(!vis||!ok||document.hidden)return;var dt=clamp((t-last)/1000,0,.05);if(t-last>400)dt=.016;last=t;T0+=dt;size();if(dr(g,cv.width,cv.height,T0+3,dt)!==false)box.classList.add('on');else{box.classList.remove('on');c.live=false;plain()}if(c.live&&!c.fast)id=requestAnimationFrame(frame)};
  var kick=function(){if(!id&&vis&&ok){id=requestAnimationFrame(frame)}};
  dr=fn(c);
  Promise.all(im.map(function(i){return i.complete&&i.naturalWidth?1:new Promise(function(r){i.addEventListener('load',r);i.addEventListener('error',r)})})).then(function(){ok=im.every(function(i){return i.naturalWidth});kick()});
  if('IntersectionObserver'in window)new IntersectionObserver(function(e){vis=e[e.length-1].isIntersecting;kick()},{rootMargin:'60px'}).observe(box);else vis=true;
  document.addEventListener('visibilitychange',kick);addEventListener('resize',function(){size();kick()});new MutationObserver(c.dirty).observe(R,{attributes:true,attributeFilter:['data-paper']})});
})();
