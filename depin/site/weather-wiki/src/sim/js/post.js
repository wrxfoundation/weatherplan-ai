// 화면 마무리: 그린 장면에 그늘 · 초점 · 번지는 빛 · 렌즈에 맺힌 물 · 색 · 가장자리 다듬기를 차례로 얹는다
// 뼈대와 번짐 · 초점 · 색 옮기기 · 가장자리 다듬기는 postprocessing(vendor/), 그늘과 렌즈와 색 손질은 여기서 만든 것
import{T,pick}from'./mat.js';import{clamp,smooth}from'./world.js';
import{EffectComposer,RenderPass,EffectPass,Pass,Effect,EffectAttribute,BlendFunction,BloomEffect,DepthOfFieldEffect,SMAAEffect,SMAAPreset,ToneMappingEffect,ToneMappingMode}from'../vendor/postprocessing.min.js';
const U1=v=>({value:v}),NEAR=2,FAR=14000;
// 깊이 그림에서 거리(m)와 자리를 되살리는 식
const LZ=d=>`float farOf(vec2 q){return ${(2*NEAR*FAR).toFixed(1)}/(${(FAR+NEAR).toFixed(1)}-${(FAR-NEAR).toFixed(1)}*(2.*textureLod(${d},q,0.).r-1.));}`;
// 산허리에 걸리는 낮은 구름: 눈에서 나간 빛줄기를 구름층 안에서 열네 번 짚어 짙기를 잰다. 앞에 산이 있으면 거기까지만 잰다
const CLOUD=`uniform sampler2D noise;uniform mat4 eyeW;uniform vec2 drift;uniform float mist;
  float n3(vec3 p){float i=floor(p.y),f=fract(p.y);f=f*f*(3.-2.*f);const vec2 o=vec2(.37,.17);return mix(texture2D(noise,p.xz+i*o).r,texture2D(noise,p.xz+(i+1.)*o).r,f);}
  float cloudAt(vec3 w){float band=smoothstep(34.,105.,w.y)*smoothstep(150.+190.*mist,120.+110.*mist,w.y),away=max(smoothstep(-210.,-430.,w.z),smoothstep(560.,860.,abs(w.x))*smoothstep(200.,-60.,w.z));if(band*away<.01)return 0.;vec2 mv=drift*.8;
   float n=texture2D(noise,w.xz/2100.+mv).g*.42+n3(vec3(w.xz/620.+mv*1.5,w.y/85.).xzy)*.38+n3(vec3(w.xz/190.+mv*3.,w.y/30.).xzy)*.2;return band*away*smoothstep(.56-.1*mist,.74-.06*mist,n);}
  float cloud(vec2 q,float z,float jit){if(mist<.01)return 0.;vec3 d=(eyeW*vec4((q*2.-1.+pj.zw)*pj.xy,-1.,0.)).xyz,o=eyeW[3].xyz;float y1=150.+190.*mist,a=(34.-o.y)/d.y,b=(y1-o.y)/d.y,t0=max(min(a,b),0.),t1=min(min(max(a,b),z),3200.);if(t1<=t0)return 0.;float dt=(t1-t0)/14.,s=0.;for(int i=0;i<14;i++)s+=cloudAt(o+d*(t0+(float(i)+jit)*dt));return 1.-exp(-s*dt*length(d)*.011);}`;
// 구석과 처마 밑, 벽과 땅이 만나는 곳에 고이는 그늘. 깊이 그림에서 셈해 반 크기로 그린 뒤 깊이가 비슷한 이웃끼리만 섞는다
class Shade extends Pass{
 constructor(cam,U){super('Shade');this.needsSwap=false;this.needsDepthTexture=true;this.eye=cam;const rt=()=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});this.a=rt();this.b=rt();this.pj=new T.Vector4();
  const mk=(f,uniforms)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,blending:T.NoBlending,uniforms,vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'precision highp float;varying vec2 u;'+f});
  this.m1=mk('uniform sampler2D dp;uniform vec4 pj;uniform vec2 px;'+LZ('dp')+`vec3 at(vec2 q){float z=farOf(q);return vec3((q*2.-1.+pj.zw)*pj.xy*z,-z);}`+CLOUD+`
   void main(){vec3 P=at(u);float jt=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))),cl=cloud(u,-P.z,jt);if(P.z<-2600.){gl_FragColor=vec4(1.,-P.z,cl,1.);return;}vec3 l=P-at(u-vec2(px.x,0.)),r=at(u+vec2(px.x,0.))-P,b=P-at(u-vec2(0.,px.y)),t=at(u+vec2(0.,px.y))-P;vec3 N=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t));
   float R=clamp(-P.z*.035,1.6,13.),rs=min(R/(-P.z)/pj.y*.5,.16),ph=6.2832*jt,o=0.;vec2 as=vec2(px.y>0.?px.x/px.y:1.,1.);
   for(int i=0;i<12;i++){float a=(float(i)+.5)/12.,g=ph+a*31.4;vec3 v=at(u+vec2(cos(g),sin(g))*as*rs*a)-P;float vv=dot(v,v),vn=dot(v,N)-(.02+.0016*-P.z);float f=max(1.-vv/(R*R),0.);o+=f*f*max(vn,0.)/(sqrt(vv)+.02);}
   gl_FragColor=vec4(clamp(1.-o*2.3/12.,0.,1.),-P.z,cl,1.);}`,{dp:U1(null),pj:U1(this.pj),px:U1(new T.Vector2()),eyeW:U1(cam.matrixWorld),...pick(U,['noise','drift','mist'])});
  this.m2=mk('uniform sampler2D c;uniform vec2 px;void main(){vec2 m=texture2D(c,u).rg;vec2 s=vec2(0.);float w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec3 k=texture2D(c,u+(vec2(x,y)+.5)*px).rgb;float g=max(0.,1.-abs(k.y-m.y)/(m.y*.03+.3));s+=k.xz*g;w+=g;}vec2 r=w>0.?s/w:texture2D(c,u).rb;gl_FragColor=vec4(r.x,m.y,r.y,1.);}',{c:U1(this.a.texture),px:U1(new T.Vector2())});this.fullscreenMaterial=this.m1}
 setDepthTexture(t){this.m1.uniforms.dp.value=t}
 getDepthTexture(){return this.m1.uniforms.dp.value}
 setSize(w,h){const a=Math.max(2,w>>1),b=Math.max(2,h>>1);this.a.setSize(a,b);this.b.setSize(a,b);this.m1.uniforms.px.value.set(1/w,1/h);this.m2.uniforms.px.value.set(1/a,1/b)}
 render(r){this.fullscreenMaterial=this.m1;r.setRenderTarget(this.a);r.render(this.scene,this.camera);this.fullscreenMaterial=this.m2;r.setRenderTarget(this.b);r.render(this.scene,this.camera)}}
// 다음 장면에서 물과 젖은 길에 비칠 그림을 남긴다: 반 크기의 색과 거리. 흐린 비침을 위해 줄인 그림도 함께 만든다
class Keep extends Pass{
 constructor(cam,U){super('Keep');this.needsSwap=false;this.needsDepthTexture=true;this.eye=cam;this.U=U;this.a=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});
  this.fullscreenMaterial=new T.ShaderMaterial({depthTest:false,depthWrite:false,blending:T.NoBlending,uniforms:{c:U1(null),dp:U1(null)},vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'precision highp float;varying vec2 u;uniform sampler2D c,dp;'+LZ('dp')+'void main(){gl_FragColor=vec4(clamp(texture2D(c,u).rgb,0.,24.),farOf(u));}'})}
 setDepthTexture(t){this.fullscreenMaterial.uniforms.dp.value=t}
 getDepthTexture(){return this.fullscreenMaterial.uniforms.dp.value}
 setSize(w,h){this.a.setSize(Math.max(2,w>>1),Math.max(2,h>>1));this.U.ssrK.value=0}
 render(r,i){this.fullscreenMaterial.uniforms.c.value=i.texture;r.setRenderTarget(this.a);r.render(this.scene,this.camera);this.U.prev.value=this.a.texture;this.U.prevM.value.multiplyMatrices(this.eye.projectionMatrix,this.eye.matrixWorldInverse);this.U.ssrK.value=1}}
// 움직임 번짐: 카메라가 움직인 만큼, 점마다 앞 장면의 자리에서 지금 자리까지를 이어 문지른다. 멈춰 있으면 아예 그리지 않는다
class Smear extends Pass{
 constructor(cam,n){super('Smear');this.needsDepthTexture=true;this.eye=cam;this.now=new T.Matrix4();this.was=new T.Matrix4();this.re=new T.Matrix4();this.p=new T.Vector4();this.has=0;
  this.fullscreenMaterial=new T.ShaderMaterial({depthTest:false,depthWrite:false,blending:T.NoBlending,uniforms:{c:U1(null),dp:U1(null),re:U1(this.re),k:U1(0)},vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}',
   fragmentShader:`precision highp float;varying vec2 u;uniform sampler2D c,dp;uniform mat4 re;uniform float k;void main(){vec4 o=textureLod(c,u,0.),q=re*vec4(u*2.-1.,textureLod(dp,u,0.).r*2.-1.,1.);vec2 v=(u-(q.xy/q.w*.5+.5))*k;float l=length(v);v*=min(1.,.035/max(l,1e-5));if(l<.0007){gl_FragColor=o;return;}float j=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));vec3 s=vec3(0.);for(int i=0;i<${n};i++)s+=min(textureLod(c,clamp(u+v*((float(i)+j)/${n}.-.5),.001,.999),0.).rgb,vec3(24.));gl_FragColor=vec4(s/${n}.,o.a);}`})}
 setDepthTexture(t){this.fullscreenMaterial.uniforms.dp.value=t}
 getDepthTexture(){return this.fullscreenMaterial.uniforms.dp.value}
 // 얼마나 움직였나 먼저 재어, 거의 멈췄거나 장면이 통째로 바뀌었으면 쉰다
 look(dt){const c=this.eye,N=this.now.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse.copy(c.matrixWorld).invert());let m=0;if(this.has){this.re.copy(N).invert().premultiply(this.was);for(const[x,y]of[[0,0],[-.8,-.6],[.8,-.6],[.8,.6]]){const p=this.p.set(x,y,.985,1).applyMatrix4(this.re);m=Math.max(m,Math.hypot(p.x/p.w-x,p.y/p.w-y))}}this.was.copy(N);this.has=1;this.fullscreenMaterial.uniforms.k.value=clamp(.55*(1/60)/Math.max(dt,.008),.1,1);return m>.0024&&m<.5}
 render(r,i,o){this.fullscreenMaterial.uniforms.c.value=i.texture;r.setRenderTarget(this.renderToScreen?null:o);r.render(this.scene,this.camera)}}
// 렌즈: 뜨거운 공기의 일렁임과 렌즈에 맺힌 물방울은 화면 자리를 비틀고, 그늘은 여기서 곱한다
class Lens extends Effect{constructor(u){super('Lens',`uniform sampler2D aoMap;uniform sampler2D noiseMap;uniform vec2 aoPx;uniform vec2 hazeQ;uniform float aoAmt;uniform float heatAmt;uniform float clock;uniform float expo;uniform float dropAmt;uniform vec3 mistC;
  ${LZ('depthBuffer')}
  vec2 shadeAt(vec2 q){float dz=farOf(q),wgt=0.;vec2 sum=vec2(0.);vec2 gq=q/aoPx-.5,fr=fract(gq);gq=(floor(gq)+.5)*aoPx;for(int i=0;i<4;i++){vec2 of=vec2(i&1,i>>1);vec3 kk=texture2D(aoMap,gq+of*aoPx).rgb;float vv=(mix(1.-fr.x,fr.x,of.x)*mix(1.-fr.y,fr.y,of.y)+.01)*max(.002,1.-abs(kk.y-dz)/(dz*.03+.3));sum+=kk.xz*vv;wgt+=vv;}sum/=wgt;return vec2(mix(1.,sum.x,exp(-pow(dz*hazeQ.x,1.35))),sum.y);}
  vec3 rnd3(vec2 cell){vec3 q3=fract(vec3(cell.xyx)*vec3(.1031,.1030,.0973));q3+=dot(q3,q3.yxz+33.33);return fract((q3.xxy+q3.yzz)*q3.zyx);}
  // 물방울: 칸마다 하나씩 맺혔다가 마른다. 가운데는 적게, 가장자리에 많이
  vec2 dropAt(vec2 uv,float cells,float rate,float seed){vec2 gp=uv*vec2(aspect,1.)*cells,cell=floor(gp);vec3 rr=rnd3(cell+seed);float ph=clock*rate+rr.z*7.,turn=floor(ph),life=fract(ph);rr=rnd3(cell+seed+turn*17.);float edge=smoothstep(.18,.62,length(uv-.5));if(rr.z>dropAmt*(.05+.34*edge))return vec2(0.);
   vec2 ctr=.3+.4*rr.xy;float rad=(.1+.17*rr.x*rr.y+.05*rr.y)*(1.-life*.45);vec2 dd=fract(gp)-ctr;dd.y+=life*life*.12;dd.x*=1.+.25*rr.x;float ll=length(dd)/rad;if(ll>1.)return vec2(0.);float bend=sqrt(1.-ll*ll);return -dd/cells*(1.1+.9*(1.-bend))*smoothstep(1.,.45,ll)*smoothstep(1.,.75,life)/vec2(aspect,1.);}
  void mainUv(inout vec2 uv){vec2 org=uv;if(heatAmt>.01){float n1=texture2D(noiseMap,vec2(org.x*5.,org.y*9.-clock*.22)).g-.5,n2=texture2D(noiseMap,vec2(org.x*11.+3.,org.y*17.-clock*.4)).r-.5;uv+=vec2(n1+n2*.5,n2)*.0032*heatAmt*smoothstep(.25,.75,org.y);}
   if(dropAmt>.01){uv+=dropAt(org,9.,.16,3.)+dropAt(org,19.,.23,41.);}}
  void mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor){vec4 cc=max(inputColor,0.);if(aoAmt>0.){vec2 sh=shadeAt(uv);float kk=1.-sh.x;kk*=min(cc.a,1.)*aoAmt*mix(1.,.62,smoothstep(.25,1.6,max(cc.r,max(cc.g,cc.b))*expo));cc.rgb*=mix(vec3(1.),vec3(0.,.02,.05),kk);cc.rgb=mix(cc.rgb,mistC,sh.y*.9*min(cc.a,1.));}outputColor=cc;}`,{blendFunction:BlendFunction.SRC,attributes:EffectAttribute.DEPTH,uniforms:new Map(Object.entries(u))})}}
// 빛의 세기를 맞춘 뒤(필름으로 옮기기 전) 가장자리를 조금 어둡게
class Expose extends Effect{constructor(u){super('Expose','uniform float expo;uniform vec3 tint;void mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor){vec2 vq=uv-.5;outputColor=vec4(max(inputColor.rgb,0.)*expo*tint*(1.-dot(vq,vq)*.24),1.);}',{blendFunction:BlendFunction.SRC,uniforms:new Map(Object.entries(u))})}}
// 필름으로 옮긴 뒤: 색의 짙기, 밝기 곡선, 아주 고운 알갱이(띠가 지지 않게)
class Finish extends Effect{constructor(u){super('Finish',`uniform sampler2D noiseMap;uniform float clock;uniform float satur;uniform vec3 loC;uniform vec3 hiC;void mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor){vec3 cc=inputColor.rgb;float lum=dot(cc,vec3(.3,.59,.11));cc=max(mix(vec3(lum),cc,satur),0.);cc=min(pow(cc,vec3(1./2.2)),1.);cc=mix(cc,cc*cc*(3.-2.*cc),.24);cc=min(cc*mix(loC,hiC,smoothstep(.12,.78,dot(cc,vec3(.3,.59,.11)))),1.);cc+=(texture2D(noiseMap,gl_FragCoord.xy/256.+fract(clock*7.3)).a-.5)*.018;outputColor=vec4(cc,1.);}`,{blendFunction:BlendFunction.SRC,uniforms:new Map(Object.entries(u))})}}
export class Post{
 constructor(view){const{r,scene,cam,opt,U}=view;this.view=view;this.opt=opt;const c=this.c=new EffectComposer(r,{multisampling:opt.msaa,frameBufferType:T.HalfFloatType});c.outputBuffer.samples=0;r.toneMappingExposure=.87;
  // 재해 파일이 만지는 값들: ex 노출 heat 일렁임 sat 색의 짙기 grade 물들임 aoK 그늘
  const S=this.uniforms={ex:U1(1),heat:U1(0),sat:U1(1.12),grade:U1(new T.Vector3(1,1,1)),aoK:U1(opt.ao?1:0),lo:U1(new T.Vector3(1,1,1)),hi:U1(new T.Vector3(1,1,1)),drop:U1(0)};this.shade=new Shade(cam,U);this.shade.enabled=opt.ao;this.apx=new T.Vector2();this.mistC=new T.Vector3();
  const lens=()=>new Lens({aoMap:U1(this.shade.b.texture),aoPx:U1(this.apx),noiseMap:U.noise,hazeQ:U.hazeP,aoAmt:S.aoK,heatAmt:S.heat,clock:U.time,expo:S.ex,dropAmt:S.drop,mistC:U1(this.mistC)}),end=()=>[new Expose({expo:S.ex,tint:S.grade}),new ToneMappingEffect({mode:ToneMappingMode.ACES_FILMIC}),new Finish({noiseMap:U.noise,clock:U.time,satur:S.sat,loC:S.lo,hiC:S.hi})];
  // 번짐: 여러 크기로 줄였다 되돌려 겹친 빛. 반짝이는 점 하나가 온 화면을 덮지 않게 밝기를 자른다
  const b=this.bloom=new BloomEffect({blendFunction:BlendFunction.ADD,luminanceThreshold:1.15,luminanceSmoothing:.6,intensity:.9,radius:.8,levels:opt.low?5:7}),m=b.luminanceMaterial;m.fragmentShader=`uniform highp sampler2D inputBuffer;uniform float threshold;varying vec2 vUv;void main(){vec2 px=1./vec2(textureSize(inputBuffer,0));vec3 s=vec3(0.);float w=0.;for(int i=0;i<5;i++){vec2 o=i==4?vec2(0.):vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);vec3 k=clamp(texture2D(inputBuffer,vUv+o*px).rgb,0.,24.);float l=max(k.r,max(k.g,k.b)),g=1./(1.+l);s+=k*g*max(0.,l-threshold)/max(l,1e-3);w+=g;}gl_FragColor=vec4(s/w,1.);}`;
  c.addPass(new RenderPass(scene,cam));this.keep=new Keep(cam,U);this.keep.enabled=!opt.low&&!view.off.reflect;c.addPass(this.keep);c.addPass(this.shade);if(!opt.low&&!opt.calm&&!view.off.smear)c.addPass(this.smear=new Smear(cam,opt.small?5:9));
  this.far=new EffectPass(cam,lens(),b,...end());c.addPass(this.far);
  // 가까이서 볼 때만 초점을 준다: 보는 곳은 또렷하게, 먼 곳은 살짝 흐리게
  if(!opt.low&&!opt.small){const d=this.dof=new DepthOfFieldEffect(cam,{focusDistance:60,focusRange:200,bokehScale:1,resolutionScale:.5});this.near=new EffectPass(cam,lens(),d,b,...end());this.near.enabled=false;c.addPass(this.near)}
  this.last=new EffectPass(cam,new SMAAEffect({preset:opt.low?SMAAPreset.LOW:opt.small?SMAAPreset.MEDIUM:SMAAPreset.HIGH}));c.addPass(this.last)}
 size(w,h){this.c.setSize(w,h,false);const s=this.shade.b;this.apx.set(1/s.width,1/s.height)}
 // 그늘과 초점은 느린 기기에서 먼저 끈다
 lighten(){if(this.view.opt.sway){this.view.opt.sway=false}if(this.smear&&!this.smear.out){this.smear.out=1;this.smear.enabled=false}if(this.keep.enabled){this.keep.enabled=false;this.view.U.ssrK.value=0;return true}if(this.shade.enabled){this.shade.enabled=false;this.uniforms.aoK.value=0;this.dof=null;return true}return false}
 render(dt=1/60){const v=this.view,S=this.uniforms,f=v.fx?.rain,want=f&&!this.opt.low&&!this.opt.calm&&f.kind.value===0&&f.size.value>=1&&!f.ice?clamp(f.amt.value):0;S.drop.value+=(want-S.drop.value)*Math.min(1,dt*.8);const e=v.cam.projectionMatrix.elements;this.shade.pj.set(1/e[0],1/e[5],e[8],e[9]);this.mistC.copy(v.U.hazeC.value).lerp(v.U.amb.value,.4).multiplyScalar(v.mistL||.92);this.bloom.luminanceMaterial.threshold=1.15/S.ex.value;
  // 어두울수록, 공기가 젖어 있을수록 불빛이 넓게 번진다
  this.bloom.intensity=1.25+v.U.lamp.value*.4+v.U.mist.value*.4;
  if(this.near){const d0=v.cam.position.distanceTo(v.ctl.target);/* 장면이 바뀌면 초점이 천천히 따라온다 */this.fd=this.opt.calm||v.off.focus||!this.fd?d0:this.fd+(d0-this.fd)*Math.min(1,dt*1.5);const d=this.fd,k=this.dof?smooth(150,70,d0):0;this.near.enabled=k>.02;this.far.enabled=!this.near.enabled;if(k>.02){const m=this.dof.cocMaterial;m.focusDistance=d;m.focusRange=Math.max(60,d*3.2);this.dof.bokehScale=1.6*k}}
  if(this.smear&&!this.smear.out)this.smear.enabled=this.smear.look(dt);this.c.render(dt)}}
