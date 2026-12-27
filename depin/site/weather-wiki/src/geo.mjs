// 지도 좌표. 세계: 내추럴 어스 도법 근사식(너비 1000). 한국: 위도 36도 기준 등장방형(너비 400)
export const W=1000,H=520,KW=400,KR={w:124.4,e:132.2,s:32.95,n:38.85};
export function project(lat,lon){const p=lat*Math.PI/180,l=lon*Math.PI/180,q=p*p,q2=q*q;
  const x=l*(0.8707-0.131979*q+q2*(-0.013791+q2*(0.003971*q-0.001529*q2))),y=p*(1.007226+q*(0.015085+q2*(-0.044475+0.028874*q-0.005916*q2)));
  const k=W/(2*Math.PI*0.8707);return[W/2+x*k,H/2-y*k]}
const kk=KW/((KR.e-KR.w)*Math.cos(36*Math.PI/180));
export const KH=Math.round((KR.n-KR.s)*kk);
// 좌우로 넓힌 우리나라 그림(map-krw). 가운데와 축척은 그대로다. 1.84 는 tools/make-map.py 의 WIDE 와 같은 값
const dw=(KR.e-KR.w)*.42;export const KRW={...KR,w:KR.w-dw,e:KR.e+dw},KWW=KW*1.84;
export const projectKr=(lat,lon)=>[(lon-KR.w)*Math.cos(36*Math.PI/180)*kk,(KR.n-lat)*kk];
export const inKr=(lat,lon)=>lat>KR.s&&lat<KR.n&&lon>KR.w&&lon<KR.e;
