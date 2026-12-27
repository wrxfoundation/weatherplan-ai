// 도시가 놓인 땅. 길이는 모두 m, 높이 0은 평균 바다 높이. x는 동쪽, z는 바다(남쪽)로 갈수록 커진다
export const NX=200,NZ=170,DX=6,W=NX*DX,D=NZ*DX;
export const ix=x=>Math.floor((x+W/2)/DX),iz=z=>Math.floor((z+D/2)/DX),cx=i=>(i+.5)*DX-W/2,cz=j=>(j+.5)*DX-D/2;
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export const vnoise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)};
export const fbm=(x,y,n=4)=>{let s=0,a=.5,t=0;for(let k=0;k<n;k++){s+=a*vnoise(x,y);t+=a;a*=.5;x=x*2.03+17.1;y=y*2.03+9.2}return s/t};
export const riverX=z=>-44+13*Math.sin(z/95)+9*Math.sin(z/41+1)*smooth(-40,-240,z)-60*smooth(-300,-560,z);
export const QUAY={x0:30,x1:374,z:138,h:2.4};
const beach=x=>104+10*Math.sin(x/70)-16*smooth(-330,-420,x);
// 물가의 자리: 이보다 z가 작으면 뭍
export const coast=x=>x>QUAY.x0-14?lerp(beach(QUAY.x0-14),QUAY.z,smooth(QUAY.x0-14,QUAY.x0,x)):beach(x);
export function height(x,z){
 const d=coast(x)-z,quay=x>QUAY.x0-8&&x<QUAY.x1;
 // 도시가 앉은 낮은 땅 → 뒤로 갈수록 천천히 오르고, 그 뒤는 산
 let h=2.1+1.6*smooth(10,170,d)+4.6*smooth(170,360,d)+7*smooth(330,470,d);
 const n=fbm(x/150+7,z/150+3,5),m=fbm(x/60,z/60,3);
 h+=smooth(300,620,d+(n-.5)*150)*(26+105*n+16*m);
 // 바다 바닥
 const off=-d,dock=quay?1:smooth(QUAY.x0-120,QUAY.x0-10,x)*(1-smooth(QUAY.x1,QUAY.x1+70,x))*smooth(4,60,off),bed=lerp(-.032*off-1.2*smooth(0,60,off)-9*smooth(120,420,off),-7.5-13*smooth(60,420,off),dock);
 if(quay)h=d>0?h+.3:bed;else h=d>0?lerp(-.1,h,smooth(-6,40,d)):bed;
 // 만을 감싸는 두 곶
 const cape=(s,x0,len)=>{const e=(x*s-x0-20*(n-.5))/170,t=smooth(0,1,e),u=1-smooth(len-120,len+50,z+(m-.5)*70);return t*u*(34+62*n+12*m)};
 const c=Math.max(cape(-1,392,330),cape(1,392,372));if(c>0)h=Math.max(h,lerp(h,Math.max(h,0)+c,smooth(0,10,c)));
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
