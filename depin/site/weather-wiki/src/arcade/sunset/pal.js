// 해의 높이마다 색. 하늘과 땅(view.js), 끝 화면의 높이 그림(main.js)이 함께 쓴다
import{clamp}from'./core.js';
export const hex=h=>[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];
export const mx=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
// [높이, 하늘 위, 가운데, 지평선, 구름 밝은 쪽, 그늘, 먼 산, 비치는 빛, 해, 햇빛 세기, 둘레 빛 세기]
const SKY=[
 [1,'2f86d6','86c6ee','eaf6fb','ffffff','a9c6e6','8fb6d6','fff6e4','fffbe8'],
 [.62,'3c8ad0','a9d6e8','ffe9b8','fffaea','b3bfe0','9db4d6','ffeec6','fff0c0'],
 [.34,'4a78c4','d9b3c8','ffbe72','ffe3ba','a48fc2','a294c8','ffcf92','ffdd98'],
 [.13,'41539e','c07fae','ff935c','ffc2a0','8068ac','7c6cae','ffab74','ffb070'],
 [0,'2a3c80','7466a8','ee8a78','dcaabc','5a5a9c','5a5a9a','c89ab0','ff8a60'],
 [-.25,'12265a','2a5288','5486a8','98b6d8','3c5a90','34568a','8fb0e0','ff7a58']].map(r=>[r[0],...r.slice(1).map(hex)]);
export function palette(day){let i=0;while(i<SKY.length-2&&day<SKY[i+1][0])i++;const A=SKY[i],B=SKY[i+1],t=clamp((A[0]-day)/(A[0]-B[0]),0,1);return A.slice(1).map((c,k)=>mx(c,B[k+1],t))}
