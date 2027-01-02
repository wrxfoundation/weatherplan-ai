// 바닷물 결과 거품 그물. 결을 만드는 법과 물비늘은 재난 체험(src/sim/js/scene.js)에서 쓰던 것을 옮겨 왔다
import{T}from'../kit/stage.js';import{rng}from'./core.js';
const clamp=x=>x<0?0:x>1?1:x;
// 빨강 · 초록은 잔물결의 기울기, 파랑은 그물처럼 갈라진 거품, 투명도는 방울. 이어 붙는 그림
export function waveT(){const n=256,R=rng(8),d=new Uint8Array(n*n*4),W=[];for(let i=0;i<46;i++){const kx=Math.round((R()-.35)*22),ky=Math.round((R()-.5)*20),k=Math.hypot(kx,ky);if(k<2)continue;W.push([kx,ky,R()*6.28,1/k**1.25])}const pt=[];for(let i=0;i<150;i++)pt.push([R()*n,R()*n]);const S=new Float32Array(n);for(let i=0;i<n;i++)S[i]=Math.sin(i/n*6.28318);
  const gx=new Float32Array(n*n),gy=new Float32Array(n*n);let mx=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=0,b=0;for(const[u,v,p,m]of W){const c=S[((u*x+v*y+(p*41|0)*7)%n+n)%n]*m;a+=c*u;b+=c*v}const k=y*n+x;gx[k]=a;gy[k]=b;mx=Math.max(mx,Math.abs(a),Math.abs(b))}
  const cell=Array.from({length:256},()=>[]);for(const p of pt)cell[(p[1]>>4)*16+(p[0]>>4)].push(p);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x;let a=1e9,b=1e9;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++)for(const p of cell[(((y>>4)+j+16)%16)*16+((x>>4)+i+16)%16]){let u=Math.abs(p[0]-x),v=Math.abs(p[1]-y);u=Math.min(u,n-u);v=Math.min(v,n-v);const e=u*u+v*v;if(e<a){b=a;a=e}else if(e<b)b=e}const w=clamp(1-(Math.sqrt(b)-Math.sqrt(a))/7);d[k*4]=127.5+gx[k]/mx*127;d[k*4+1]=127.5+gy[k]/mx*127;d[k*4+2]=255*w*w;d[k*4+3]=255*clamp(1-Math.sqrt(a)/14)}
  const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
// 배의 물선(물에 닿는 테두리)까지의 거리. 조각(tools/make-arcade-sail.py)의 bhw · shw 와 같은 식을 물 높이에서 쓴 것. 물은 이 안쪽에 그리지 않고, 테두리를 따라 거품이 인다
export const HULL=`uniform vec4 shp,shl;
vec2 shipL(vec2 p){vec2 d=p-shp.xy;return vec2(dot(d,vec2(shp.z,-shp.w)),dot(d,vec2(shp.w,shp.z)))/shl.z;}
float shipW(float a){if(a>shl.x){float s=clamp((a-shl.x)/2.5,0.,1.);return 1.15*pow(1.-pow(s,2.1),.96);}if(a<shl.y){float u=clamp((shl.y-a)/4.3,0.,1.),e=4.3*(1.-u);float w=1.15*(1.-.1*smoothstep(.45,1.,u))*(1.-.19*pow(u,1.5));return w-(e<.42?.42-sqrt(max(0.,.1764-(.42-e)*(.42-e))):0.);}return 1.15;}
float shipD(vec2 q){float hi=shl.x+2.5,lo=shl.y-4.3,c=abs(q.y);if(q.x>hi)return length(vec2(c,q.x-hi));if(q.x<lo)return length(vec2(max(c-.8,0.),lo-q.x));return c-shipW(q.x);}`;

// 세 방향에서 입힌 결: 면이 어디를 보든 늘어나지 않고, 멀어지면 저절로 잦아든다
export const TRI=`uniform sampler2D nz;vec3 triW(vec3 n){vec3 w=pow(abs(inverseTransformDirection(n,viewMatrix)),vec3(4.));return w/(w.x+w.y+w.z);}
float tH(vec3 p,vec3 w){return texture2D(nz,p.zy).r*w.x+texture2D(nz,p.xz).r*w.y+texture2D(nz,p.xy).r*w.z;}
vec3 tB(vec3 n,vec3 q,float k){vec3 N=inverseTransformDirection(n,viewMatrix),w=triW(n);float h=tH(q,w);vec2 e=vec2(.006,0.);vec3 g=vec3(tH(q+e.xyy,w),tH(q+e.yxy,w),tH(q+e.yyx,w))-h;g=g/e.x;g-=N*dot(g,N);return normalize((viewMatrix*vec4(normalize(N-g*k),0.)).xyz);}`;
