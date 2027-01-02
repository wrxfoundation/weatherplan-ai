// 바위 덩어리: CC0 로 스캔한 바위 여섯 가지를 산등성이 · 벼랑 · 바닷가에 심는다. 무늬는 땅의 벼랑과 같은 것을 쓴다
import{T,SKY,SKYU,STATE,CRAG,pick,fogOut,alive}from'./mat.js';
import{height,rockAt,isRiver,clamp,lerp,rng}from'./world.js';
async function load(url){const b=await fetch(url).then(r=>r.arrayBuffer()),a=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(a).getUint32(0,true),man=JSON.parse(new TextDecoder().decode(new Uint8Array(a,4,n)).trim());let o=4+n;const out={};
 for(const[k,m]of Object.entries(man)){const v=new Int16Array(a,o,m.nv*3);o+=m.nv*6;const N=new Int8Array(a,o,m.nv*3);o+=m.nv*3+m.nv%2;const I=new Uint16Array(a.slice(o,o+m.ni*2));o+=m.ni*2;const p=new Float32Array(m.nv*3),q=new Int8Array(m.nv*4);for(let i=0;i<m.nv;i++)for(let c=0;c<3;c++){p[i*3+c]=v[i*3+c]/32000;q[i*4+c]=N[i*3+c]}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,4,true));g.setIndex(new T.BufferAttribute(I,1));g.userData=m;out[k]=g}
 return out}
function stuff(view){const U=view.U,m=new T.MeshStandardMaterial({color:0xffffff,roughness:.92,side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,pick(U,[...SKYU,...STATE]),{tR:{value:view.T.r}});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vNw;varying float vUp;').replace('#include <begin_vertex>','vec3 transformed=position;vWp=(instanceMatrix*vec4(position,1.)).xyz;vNw=mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)));vUp=position.y*length(instanceMatrix[1].xyz);');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
  precision highp sampler2DArray;varying vec3 vWp,vNw;varying float vUp;uniform sampler2D noise;uniform sampler2DArray tR;uniform float wet,snow,ice,time;${SKY}vec3 gW;${CRAG}`)
 .replace('#include <color_fragment>',`{RX=dFdx(vWp);RY=dFdy(vWp);mN=normalize(vNw);vec4 n1=texture2D(noise,vWp.xz/93.),n2=texture2D(noise,vWp.xz/17.);vec3 k;rockLook(1.-abs(mN.y),length(cameraPosition-vWp),n1,n2,k,gW);
  float moss=smoothstep(.55,.9,mN.y+(n2.r-.5)*.5)*.45+smoothstep(2.4,0.,vUp+n2.g*1.6)*.55;k=mix(k,vec3(.075,.082,.034)*(.7+.6*n2.r),moss*step(4.,vWp.y));
  k*=1.-.42*wet;k*=mix(.62,1.,smoothstep(0.,2.6,vUp));k=mix(k,vec3(.8,.84,.9),smoothstep(.05,.4,snow*1.6*clamp(mN.y+.25,0.,1.)-.12+(n2.g-.5)*.3*step(.01,snow)));diffuseColor.rgb=k;}`)
 .replace('#include <normal_fragment_maps>','normal=normalize(normal+(viewMatrix*vec4(gW,0.)).xyz);').replace('#include <aomap_fragment>','reflectedLight.indirectSpecular*=.2;reflectedLight.directSpecular*=.4;')
 .replace('#include <opaque_fragment>','#include <opaque_fragment>\n'+fogOut).replace('#include <fog_fragment>','').replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','');alive(s,view.U)};return m}
export async function plantCrags(view,url){const G=await load(url),R=rng(77),L={};for(const k in G)L[k]=[];const cap=view.opt.low?110:view.opt.small?240:560;let n=0;
 const put=(k,x,z,s,ry,sy=1,sink=.12)=>{const b=G[k].userData.box,r=s*Math.min(b[0],b[2])*.45,c=Math.cos(ry),q=Math.sin(ry);let y=9e9;for(const[u,v]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]])y=Math.min(y,height(x+u*c+v*q,z-u*q+v*c));L[k].push([x,y-s*b[1]*sy*sink,z,s,sy,ry]);n++};
 for(let t=0;t<60000&&n<cap;t++){const near=R()<.55,x=(R()-.5)*(near?1240:1780),z=near?lerp(-560,405,R()):lerp(-1130,-420,R());if(Math.abs(x)<400&&z>-222||isRiver(x,z))continue;const rk=rockAt(x,z),h=height(x,z);if(h<-1.5)continue;
  const e=9,a=height(x+e,z),b=height(x-e,z),c=height(x,z+e),d=height(x,z-e),gx=(b-a)/(2*e),gz=(d-c)/(2*e),sl=Math.hypot(gx,gz),cv=h-(a+b+c+d)/4,dn=Math.atan2(gx,gz),big=.75+R()*.7;
  if(z>150&&h<5&&sl>.12){if(R()<.35)put(R()<.5?'block':R()<.6?'dome':'stack',x,z,(3+R()*R()*9),R()*6.3,1,.25)}
  else if(rk>.6&&cv>1.1)put(R()<.62?'pillar':'spire',x,z,(R()<.5?17:24)*big,Math.abs(a+b)>Math.abs(c+d)?R()*.6:1.57+R()*.6,1.5+R()*.8,.2);
  else if(rk>.6&&sl>.75){if(R()<.5)put('cliff',x+gx/sl*2,z+gz/sl*2,(20+R()*16),dn+(R()-.5)*.5,1.15,.22)}
  else if(rk>.12&&rk<.55&&sl>.3&&R()<.4)put(['block','dome','stack','pillar'][R()*4|0],x,z,2.2+R()*R()*7,R()*6.3,1,.3)}
 const mat=stuff(view),M=new T.Matrix4,P=new T.Vector3,Q=new T.Quaternion,S=new T.Vector3,Y=new T.Vector3(0,1,0),out=[];
 for(const k in L){const m=new T.InstancedMesh(G[k],mat,L[k].length||1);m.count=L[k].length;L[k].forEach(([x,y,z,s,sy,ry],i)=>m.setMatrixAt(i,M.compose(P.set(x,y,z),Q.setFromAxisAngle(Y,ry),S.set(s,s*sy,s))));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;view.scene.add(m);out.push(m)}
 view.crags=out;return n}
