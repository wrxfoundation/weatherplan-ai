// 해안선 path 만들기(한 번만). npm pack world-atlas@2.0.2 topojson-client@3.1.0 을 풀어 둔 폴더를 인자로 준다
// 자료: Natural Earth(퍼블릭 도메인). node tools/make-land.mjs <폴더> → src/land.mjs
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';import {project,projectKr,KW,KH} from '../src/geo.mjs';
const A=path.resolve(process.argv[2]),tj=createRequire(import.meta.url)(path.join(A,'x-topojson-client-3.1.0/package/dist/topojson-client.js'));
const rings=f=>{const t=JSON.parse(fs.readFileSync(path.join(A,'x-world-atlas-2.0.2/package',f)));return tj.feature(t,t.objects.land).features.flatMap(f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).flat()};
const area=r=>{let s=0;for(let i=0;i<r.length-1;i++)s+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];return Math.abs(s/2)};
const dp=(p,e)=>{if(p.length<3)return p;const a=p[0],b=p[p.length-1];let m=0,k=0;const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);for(let i=1;i<p.length-1;i++){const q=L?Math.abs(dy*p[i][0]-dx*p[i][1]+b[0]*a[1]-b[1]*a[0])/L:Math.hypot(p[i][0]-a[0],p[i][1]-a[1]);if(q>m){m=q;k=i}}return m>e?[...dp(p.slice(0,k+1),e).slice(0,-1),...dp(p.slice(k),e)]:[a,b]};
const clip=(r,x0,y0,x1,y1)=>{for(const[ax,v,s]of[[0,x0,1],[0,x1,-1],[1,y0,1],[1,y1,-1]]){const o=[];for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],ia=(a[ax]-v)*s>=0,ib=(b[ax]-v)*s>=0;if(ia)o.push(a);if(ia!==ib){const t=(v-a[ax])/(b[ax]-a[ax]);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}r=o;if(!r.length)return r}return r};
function make(rs,min,eps){let d='';for(let r of rs){if(r.length<4||area([...r,r[0]])<min)continue;const h=r.length>>1;r=[...dp(r.slice(0,h+1),eps).slice(0,-1),...dp(r.slice(h),eps)];if(r.length<3)continue;let px=0,py=0;r.forEach(([x,y],i)=>{const X=Math.round(x*10),Y=Math.round(y*10);if(i&&X===px&&Y===py)return;d+=i?`l${X-px} ${Y-py}`:`M${X} ${Y}`;px=X;py=Y});d+='z'}return d.replace(/ -/g,'-')}
// 날짜변경선을 넘는 고리: 경도를 이어 편 뒤 −180~180 으로 잘라 양쪽에 나눠 놓는다. 남극은 극점까지 닫는다
const dense=r=>r.flatMap((a,i)=>{const b=r[(i+1)%r.length],n=Math.ceil(Math.abs(b[1]-a[1])/3)||1,m=Math.max(n,Math.ceil(Math.abs(b[0]-a[0])/6));return Array.from({length:m},(_,k)=>[a[0]+(b[0]-a[0])*k/m,a[1]+(b[1]-a[1])*k/m])});
const flat=rings('land-50m.json').flatMap(r=>{const o=[[...r[0]]];for(let i=1;i<r.length;i++){let x=r[i][0];const p=o[i-1][0];while(x-p>180)x-=360;while(x-p<-180)x+=360;o.push([x,r[i][1]])}
  const turn=o[o.length-1][0]-o[0][0];if(Math.abs(turn)>300)o.push([o[o.length-1][0],-90],[o[0][0],-90]);else o.pop();
  return[-360,0,360].map(s=>clip(o.map(([x,y])=>[x+s,y]),-180,-90,180,90)).filter(r=>r.length>3)});
const world=make(flat.map(r=>dense(r).map(([x,y])=>project(y,x))),.55,.32);
const kr=make(rings('land-10m.json').map(r=>clip(r.slice(0,-1).map(([x,y])=>projectKr(y,x)),-2,-2,KW+2,KH+2)),.5,.35);
fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)),'../src/land.mjs'),`// tools/make-land.mjs 가 만든 파일. 자료 Natural Earth(퍼블릭 도메인). 좌표는 10배 정수\nexport const LAND=${JSON.stringify(world)};\nexport const LAND_KR=${JSON.stringify(kr)};\n`);
console.log(world.length,kr.length,KW,KH);
