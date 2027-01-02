// 나무: 실사 나무를 스물네 방향에서 찍어 둔 그림을 보는 쪽에 맞춰 세운다. 한 그루가 사각형 하나라 수천 그루를 그릴 수 있다
import{T,SKY,SKYU,STATE,pick,fogOut,alive}from'./mat.js';
// [키/그림 크기, 반지름/그림 크기, 실제 키 m]
const KINDS=[[.9832,.2097,11],[.9826,.1673,14],[.4873,.4388,9],[.7205,.448,10],[.7243,.4444,7]],NK=KINDS.length;
export const TREE={pine:0,fir:1,oak:2,zelk:3,young:4};
const VERT=`attribute vec4 iP,iT,iL;uniform float ws;uniform vec2 wind;uniform float time;varying vec2 vU;varying vec3 vT3,vB3,vV3,vWp;varying vec4 vI;varying float vH;
const vec2 KD[${NK}]=vec2[${NK}](${KINDS.map(k=>`vec2(${k[0]},${k[1]})`).join(',')});
vec3 tree(){int k=int(iT.x+.5);float hs=KD[k].x,S=iP.w/hs,a=iL.x;vec3 A=normalize(vec3(iL.y*sin(a),cos(a),iL.z*sin(a)));vec3 c=iP.xyz+A*iP.w*.5;
 vec3 V=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):normalize(cameraPosition-c);vec3 R=normalize(cross(A,V)+vec3(1e-4,0.,0.)),U=cross(V,R);
 float el=degrees(asin(clamp(dot(V,A),-1.,1.)))+(iT.z-.5)*8.;float e=el<18.?0.:el<46.?1.:2.;float az=atan(V.x,V.z)/6.2831853+iT.y;float f=mod(floor(az*8.+.5),8.);
 vec2 q=position.xy;vU=vec2((f+q.x+.5)/8.,1.-(float(k)*3.+e+.5-q.y)/${NK*3}.);vec3 p=c+(R*q.x+U*q.y)*S;float h=clamp((q.y+hs*.5)/hs,0.,1.);vH=h*cos(a);
 float gu=.6+.4*sin(time*2.1+iP.x*.021+iP.z*.017)+.22*sin(time*5.3+iT.z*40.+q.y*3.)+.1*sin(time*11.+iT.z*90.+q.x*14.);float bd=min(ws/46.,1.3)*gu*(1.-clamp(a,0.,1.));vec2 wd=ws>.5?normalize(wind):vec2(0.);p.xz+=wd*h*h*iP.w*.17*bd;p.y-=h*h*iP.w*.045*bd*bd;
 vT3=R;vB3=U;vV3=V;vI=vec4(iT.w,iL.w,iT.z,iT.x);return p;}`;
export class Forest{
 constructor(view,cap,texs){this.cap=cap;this.n=0;this.items=[];const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));g.setIndex([0,1,2,0,2,3]);
  const a=k=>{const t=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);t.setUsage(T.DynamicDrawUsage);g.setAttribute(k,t);return t};this.iP=a('iP');this.iT=a('iT');this.iL=a('iL');g.instanceCount=0;this.g=g;const U=view.U,ex={aD:{value:texs.d},aN:{value:texs.n}};
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:1,side:T.DoubleSide});m.alphaToCoverage=view.opt.msaa>0;Object.assign(m,{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});m.onBeforeCompile=s=>{Object.assign(s.uniforms,ex,pick(U,[...SKYU,...STATE,'ws','wind','leaf']));
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 sunV;'+VERT).replace('#include <begin_vertex>','vec3 transformed=tree();vWp=transformed;')
   // 그림자는 빛 쪽으로 나무 반 그루쯤 나간 자리에서 살핀다. 그러지 않으면 제 그림자가 제 앞면을 비스듬히 가른다
   .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n#ifdef USE_SHADOWMAP\nworldPosition.xyz+=sunV*iP.w*.62;\n#endif');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   uniform sampler2D aD,aN,noise;uniform float time,wet,snow,dry,night,ice;uniform vec3 leaf;varying vec2 vU;varying vec3 vT3,vB3,vV3,vWp;varying vec4 vI;varying float vH;${SKY}vec3 tN3;float tLf,lfD=1.;`)
   .replace('#include <color_fragment>',`{vec4 d=texture2D(aD,vU);vec4 nz=texture2D(noise,vU*vec2(16.,30.)+vI.z*7.);float a=d.a;vec3 n=texture2D(aN,vU).rgb;tLf=n.b;float bu=vI.y;
    float mg=length(fwidth(vU))*900.,nl=smoothstep(.9,.16,mg);if(nl>.01){vec2 lu=vU*vec2(150.,290.)+vI.z*9.;vec4 l1=texture2D(noise,lu/7.),l2=texture2D(noise,lu/2.6);a+=tLf*nl*((l1.g-.5)*1.7+(l2.a-.5)*.9)*smoothstep(1.02,.5,abs(a-.45)*2.);lfD=mix(1.,.25+1.55*(l1.g*.6+l2.a*.4),nl*tLf);}a*=1.-smoothstep(.3,.75,bu)*tLf*step(.25,nz.g);a=clamp((a-.42)/max(fwidth(a),.002)+.5,0.,1.);if(a<.03)discard;diffuseColor.a=a;
    vec3 c=pow(d.rgb,vec3(2.2))*lfD;c*=mix(vec3(1.),leaf*(vec3(.75+.5*vI.x,.86+.28*vI.x,.8+.3*fract(vI.x*7.3))),tLf);c=mix(c,mix(vec3(.17,.12,.05),vec3(.24,.17,.07),vI.x),dry*tLf*(.35+.5*fract(vI.z*5.7)));
    c=mix(c,vec3(.012,.01,.009),smoothstep(0.,.45,bu));vec2 e=n.rg*2.-1.;tN3=vec3(e,sqrt(max(.05,1.-dot(e,e))));vec3 wn=normalize(vT3*tN3.x+vB3*tN3.y+vV3*tN3.z);float up=clamp(wn.y*.8+.35,0.,1.);
    c=mix(c,mix(vec3(.6,.7,.86),vec3(.84,.87,.92),clamp(up*1.2+(nz.r-.5)*.6,0.,1.))*mix(1.,lfD,.35),smoothstep(.25,.6,snow*1.8*up+(nz.g-.5)*.5*step(.01,snow)));c=mix(c,vec3(.5,.56,.62),ice*wet*.5*step(.35,nz.g));c*=1.-wet*.25;c*=mix(.5,1.,smoothstep(0.,.45,vH));diffuseColor.rgb=c;}`)
   .replace('#include <normal_fragment_begin>','vec3 normal=normalize((viewMatrix*vec4(vT3*tN3.x+vB3*tN3.y+vV3*tN3.z,0.)).xyz);vec3 nonPerturbedNormal=normal;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectSpecular*=.25+.75*wet;')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*glowAt(vWp.xz)*exp(-max(vH,0.)*1.1)*.8;')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.95,.35,ice*wet);')
   // 잎을 비쳐 나오는 빛과, 타는 나무의 붉은 불씨
   .replace('#include <emissivemap_fragment>',`{float bk=pow(max(dot(-vV3,sunV),0.),3.)*.5+max(dot(vT3*tN3.x+vB3*tN3.y+vV3*tN3.z,-sunV),0.)*.16;totalEmissiveRadiance+=diffuseColor.rgb*sunC*bk*tLf*vec3(1.1,1.25,.5);float bu=vI.y;totalEmissiveRadiance+=vec3(3.2,.8,.1)*smoothstep(.04,.18,bu)*smoothstep(.62,.35,bu)*step(.55,texture2D(noise,vU*vec2(24.,46.)+vec2(0.,-time*.35)).g);}`)
   .replace('#include <opaque_fragment>','#include <opaque_fragment>\n'+fogOut).replace('#include <fog_fragment>','').replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','');alive(s,U)};
  const dm=new T.MeshDepthMaterial({side:T.DoubleSide});dm.onBeforeCompile=s=>{Object.assign(s.uniforms,ex,pick(U,['ws','wind','time']));s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VERT).replace('#include <begin_vertex>','vec3 transformed=tree();vWp=transformed;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D aD;varying vec2 vU;varying vec4 vI;').replace('#include <alphatest_fragment>','if(texture2D(aD,vU).a<.5-.2*vI.y)discard;')};
  this.m=new T.Mesh(g,m);this.m.customDepthMaterial=dm;this.m.frustumCulled=false;this.m.castShadow=true;this.m.receiveShadow=true;view.scene.add(this.m)}
 // o: x y z, k 종류, h 키 m, ry 0~1, seed, tint 0~1, lean, fd, burn
 add(o){if(this.n>=this.cap)return null;o.h??=KINDS[o.k][2]*(o.s||1);o.i=this.n++;this.items[o.i]=o;this.g.instanceCount=this.n;this.sync(o,1);return o}
 // 뒤쪽(도시 나무)만 비운다. 산의 숲은 그대로 둔다
 cut(n){this.n=n;this.items.length=n;this.g.instanceCount=n}
 sync(o,all){const i=o.i;if(all){this.iP.setXYZW(i,o.x,o.y,o.z,o.h);this.iT.setXYZW(i,o.k,o.ry||0,o.seed||0,o.tint??.5);this.iP.needsUpdate=this.iT.needsUpdate=true}const a=(o.lean||0)*1.5,f=o.fd||0;this.iL.setXYZW(i,a,Math.sin(f),Math.cos(f),o.burn||0);this.iL.needsUpdate=true}
}
