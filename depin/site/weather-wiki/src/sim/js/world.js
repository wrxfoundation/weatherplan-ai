// 도시가 놓인 땅. 길이는 모두 m, 높이 0은 평균 바다 높이. x는 동쪽, z는 바다(남쪽)로 갈수록 커진다
export const NX=200,NZ=170,DX=6,W=NX*DX,D=NZ*DX;
export const ix=x=>Math.floor((x+W/2)/DX),iz=z=>Math.floor((z+D/2)/DX),cx=i=>(i+.5)*DX-W/2,cz=j=>(j+.5)*DX-D/2;
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export const vnoise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)};
export const fbm=(x,y,n=4)=>{let s=0,a=.5,t=0;for(let k=0;k<n;k++){s+=a*vnoise(x,y);t+=a;a*=.5;x=x*2.03+17.1;y=y*2.03+9.2}return s/t};
export const riverX=z=>-44+13*Math.sin(z/95)+9*Math.sin(z/41+1)*smooth(-40,-240,z)-60*smooth(-300,-560,z)-120*smooth(-700,-1500,z);
export const QUAY={x0:30,x1:374,z:138,h:2.4};
const beach=x=>104+10*Math.sin(x/70)-16*smooth(-330,-420,x);
// 물가의 자리: 이보다 z가 작으면 뭍
export const coast=x=>x>QUAY.x0-14?lerp(beach(QUAY.x0-14),QUAY.z,smooth(QUAY.x0-14,QUAY.x0,x)):beach(x);
// 산의 높이: tools/make-sim-land.py 가 실제 산줄기의 높이 자료로 빚어 둔 세 겹의 격자. [왼쪽, 뒤쪽, 간격, 칸 수, 줄 수, 높이 한 단계]
const GRID=[[-900,-1140,3,601,521,.05],[-3000,-3840,12,501,361,.1],[-9000,-9000,60,301,161,.2]];
export const LAND=[];
export function setLand(buf){const u=new Uint8Array(buf);let o=0;for(const[x0,z0,c,w,h,s]of GRID){const n=w*h,q=new Int32Array(n),H=new Float32Array(n);for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k++){const v=u[o+k]|u[o+n+k]<<8,d=v&1?-(v+1>>1):v>>1;q[k]=d+(i&&j?q[k-1]+q[k-w]-q[k-w-1]:i?q[k-1]:j?q[k-w]:0);H[k]=q[k]*s}o+=n*2;LAND.push({x0,z0,c,w,h,H})}
 for(const[L,K]of[[0,'rock'],[1,'rock'],[0,'ao'],[1,'ao']]){const g=LAND[L],n=g.w*g.h,a=g[K]=new Float32Array(n);for(let k=0;k<n;k++)a[k]=(k%g.w?u[o+k]+a[k-1]*31+.5&255:u[o+k])/31;o+=n}}
export async function loadLand(url,say=()=>{}){const r=await fetch(url),b=await r.arrayBuffer();say(b.byteLength/1024);setLand(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
const bil=(g,A,x,z)=>{const u=(x-g.x0)/g.c,v=(z-g.z0)/g.c,i=Math.min(g.w-2,u|0),j=Math.min(g.h-2,v|0),a=u-i,b=v-j,k=j*g.w+i;return lerp(lerp(A[k],A[k+1],a),lerp(A[k+g.w],A[k+g.w+1],a),b)};
const has=(g,x,z)=>x>=g.x0&&z>=g.z0&&x<=g.x0+(g.w-1)*g.c&&z<=g.z0+(g.h-1)*g.c;
export function landH(x,z){for(const g of LAND)if(has(g,x,z))return bil(g,g.H,x,z);return 0}
// 바위가 드러난 정도(0~1)
export function rockAt(x,z){for(const g of LAND)if(g.rock&&has(g,x,z))return bil(g,g.rock,x,z);return 0}
export function height(x,z){
 const d=coast(x)-z,quay=x>QUAY.x0-8&&x<QUAY.x1;
 // 도시가 앉은 낮은 땅 → 뒤로 갈수록 천천히 오른다
 let h=2.1+1.6*smooth(10,170,d)+4.6*smooth(170,360,d)+7*smooth(330,470,d);
 // 바다 바닥
 const off=-d,dock=quay?1:smooth(QUAY.x0-120,QUAY.x0-10,x)*(1-smooth(QUAY.x1,QUAY.x1+70,x))*smooth(4,60,off),bed=lerp(-.032*off-1.2*smooth(0,60,off)-9*smooth(120,420,off),-7.5-13*smooth(60,420,off),dock);
 if(quay)h=d>0?h+.3:bed;else h=d>0?lerp(-.1,h,smooth(-6,40,d)):bed;
 // 그 위에 산과 곶을 얹는다
 const H=landH(x,z);if(H>0)h=h>=0?h+H:lerp(h,H,smooth(0,10,H));
 // 강
 const r=Math.abs(x-riverX(z)),w=15+9*smooth(-60,110,z),near=1-smooth(w-5,w+7,r);
 if(near>0&&z<150){const bedR=Math.min(h-3.2,lerp(-3.4,h-4.2,smooth(-120,-420,z)));h=lerp(h,bedR,near)}
 return h}
export const isRiver=(x,z)=>z<112&&Math.abs(x-riverX(z))<26;
// 격자 땅 높이(물 셈에 쓰는 것과 같은 값)
export function makeBed(){const b=new Float32Array(NX*NZ);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)b[j*NX+i]=height(cx(i),cz(j));return b}
// 길: 가운뎃줄. 폭 12m
export const RX=[-390,-318,-246,-174,-102,18,90,162,234,306,372],RZ=[54,-6,-66,-126,-186],BRIDGE=[54,-66,-186];
export const LANDX=[-396,378],roadTop=z=>z===54?62:0;
