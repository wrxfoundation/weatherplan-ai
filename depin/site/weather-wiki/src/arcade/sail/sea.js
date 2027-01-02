// 바다의 높이. 화면(GLSL)과 배(JS)가 같은 식을 쓴다. 폭풍 둘레의 물결은 바람을 따라 돌고, 소나기구름 밑의 물결은 밖으로 퍼진다
import{ss}from'./core.js';
export const NS=6,NR=3;
export const GLSL=`uniform float tm,bA,bk,sL,cal;uniform vec2 bd;uniform vec4 st[${NS}],sv[${NS}],rg[${NR}];
float sw(float x){float s=.5+.5*sin(x);return s*sqrt(s)*2.-.85;}
float calmAt(float p){return cal*mix(1.,.05,max(smoothstep(sL-34.,sL-16.,p),1.-smoothstep(6.,26.,p)));}
float hgt(vec2 q){float a=dot(q,bd),c=dot(q,vec2(-bd.y,bd.x)),h=bA*(1.15*sw(a*.42-tm*1.9+.5*sin(c*.13))+.45*sin(a*.83+c*.5-tm*2.7)+.35*sin(a*.6-c*.9-tm*2.2));
for(int i=0;i<${NS};i++){if(sv[i].y<=0.)continue;vec2 d=q-st[i].xy;float R=st[i].z,r=length(d)+.01;if(r>R*1.2)continue;float e=smoothstep(R*1.2,R*.8,r);if(sv[i].x==0.)h+=e*st[i].w*(.95*sw(r*.55-tm*2.6)+.35*sin(q.x*.9+tm*2.)*sin(q.y*.8));
else{float k=R*.3,f=(r<k?smoothstep(0.,1.,r/k):pow(k/r,.62))*e,th=atan(d.y,d.x);h+=f*st[i].w*(1.5*sw(-th*sv[i].x*16.+log(r)*3.-tm*2.6)+.42*sin(r*.7+th*5.-tm*2.));}}
for(int i=0;i<${NR};i++){if(rg[i].w<=0.)continue;vec2 d=q-rg[i].xy,n=vec2(sin(rg[i].z),-cos(rg[i].z));float al=dot(d,n),si=abs(d.x*n.y-d.y*n.x);h+=rg[i].w*exp(-al*al/(al<0.?22.:6.))*smoothstep(31.,20.,si);}
return h*calmAt(-q.y);}`;
const sw=x=>{const s=.5+.5*Math.sin(x);return s*Math.sqrt(s)*2-.85};
export function hgt(u,x,z){const t=u.tm.value,[bx,bz]=[u.bd.value.x,u.bd.value.y],a=x*bx+z*bz,c=-x*bz+z*bx;let h=u.bA.value*(1.15*sw(a*.42-t*1.9+.5*Math.sin(c*.13))+.45*Math.sin(a*.83+c*.5-t*2.7)+.35*Math.sin(a*.6-c*.9-t*2.2));
  for(let i=0;i<NS;i++){const S=u.st.value[i],V=u.sv.value[i];if(V.y<=0)continue;const dx=x-S.x,dz=z-S.y,R=S.z,r=Math.hypot(dx,dz)+.01;if(r>R*1.2)continue;const e=ss(R*1.2,R*.8,r);if(V.x===0)h+=e*S.w*(.95*sw(r*.55-t*2.6)+.35*Math.sin(x*.9+t*2)*Math.sin(z*.8));else{const k=R*.3,f=(r<k?ss(0,1,r/k):(k/r)**.62)*e,th=Math.atan2(dz,dx);h+=f*S.w*(1.5*sw(-th*V.x*16+Math.log(r)*3-t*2.6)+.42*Math.sin(r*.7+th*5-t*2))}}
  for(let i=0;i<NR;i++){const g=u.rg.value[i];if(g.w<=0)continue;const dx=x-g.x,dz=z-g.y,nx=Math.sin(g.z),nz=-Math.cos(g.z),al=dx*nx+dz*nz,si=Math.abs(dx*nz-dz*nx);if(al*al<160)h+=g.w*Math.exp(-al*al/(al<0?22:6))*ss(31,20,si)}
  const p=-z,L=u.sL.value;return h*u.cal.value*(1-.95*Math.max(ss(L-34,L-16,p),ss(26,6,p)))}
