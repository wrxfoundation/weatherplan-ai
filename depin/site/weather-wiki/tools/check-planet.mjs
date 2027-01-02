// 행성 빚기의 셈(src/planet-sim.js)을 다시 재어 본다
//   node tools/check-planet.mjs                          자전 · 기울기 · 바다를 바꾸었을 때 이치대로 움직이는지
//   node tools/check-planet.mjs <높이> <갈래> [그림폴더]   진짜 지구를 넣어 관측 지도와 견준다. 그림폴더를 주면 지도 둘을 ppm 으로 적는다
// <높이> ETOPO1 을 0.5도로 줄인 것. 720×360 int16, 남극부터, 서경 180도부터 (미국 해양대기청 ERDDAP 의 etopo180)
// <갈래> 코텍 외(2006)의 0.5도 표를 아홉 갈래로 묶은 것. 720×360 uint8, 같은 차례, 바다는 255
//   Af Am 0 · Aw As 1 · BW 2 · BS 3 · Cf Cw 4 · Cs 5 · D 6 · ET 7 · EF 8
import fs from'node:fs';import path from'node:path';await import('../src/planet-sim.js');
const S=globalThis.PlanetSim,{NX,NY,N,COS,LAT}=S,[,,fz,fk,out]=process.argv;let bad=0;
const say=(ok,t)=>{if(!ok)bad++;console.log(ok?'✓':'✗',t)},mean=(f,a=0,b=90)=>{let s=0,c=0;for(let n=0;n<N;n++){const w=COS[n/NX|0],d=Math.abs(LAT[n/NX|0]*180/Math.PI);if(d>=a&&d<=b){s+=w*f[n];c+=w}}return s/c};
const sea=(o,l=0)=>S.run({land:new Float32Array(N).fill(l),high:new Float32Array(N),...o});
{const a=sea({day:6}),b=sea({}),c=sea({day:384});say(a.bands>b.bands&&b.bands>c.bands,`빨리 돌수록 바람 띠가 늘어남: ${[a,b,c].map(r=>r.bands.toFixed(1)).join(' > ')}`);const d=r=>mean(r.MAT,0,10)-mean(r.MAT,80,90);say(d(a)>d(b)&&d(b)>d(c),`빨리 돌수록 적도와 극의 차이가 커짐: ${[a,b,c].map(r=>d(r).toFixed(0)).join(' > ')}도`);
 const e=sea({day:-24}),u=mean(b.U[6],0,15),v=mean(e.U[6],0,15);say(u<0&&v>0,`거꾸로 돌면 적도의 동풍이 서풍이 됨: ${u.toFixed(1)}, ${v.toFixed(1)}`);
 const t=sea({tilt:75});say(d(t)<0,`75도로 누우면 극이 더 더움: ${(-d(t)).toFixed(0)}도`);const g=sea({},1);say(mean(g.MAP)<1,`바다가 없으면 비도 없음: ${mean(g.MAP).toFixed(2)}mm`)}
if(fz&&fk){const b=fs.readFileSync(fz),k=fs.readFileSync(fk),z=Float32Array.from(k,(c,i)=>c<255?Math.max(b.readInt16LE(i*2),10):Math.min(b.readInt16LE(i*2),-1)),g=S.grid(z,720,360),o=S.run(g);
 const obs=new Uint8Array(N).fill(255);for(let n=0;n<N;n++){const j=n/NX|0,i=n%NX,c=new Array(9).fill(0);let q=0;for(let y=0;y<6;y++)for(let x=0;x<6;x++){const v=k[(j*6+y)*720+i*6+x];if(v<255){c[v]++;q++}}if(q>=18)obs[n]=c.indexOf(Math.max(...c))}
 const G=[0,0,1,1,2,2,3,4,4];let ok=0,wide=0,t=0,r=0,c=0;for(let n=0;n<N;n++)if(obs[n]<255){const w=COS[n/NX|0];t+=w;if(obs[n]===o.K[n])ok+=w;if(G[obs[n]]===G[o.K[n]])wide+=w;if(obs[n]===2)r+=w;if(o.K[n]===2)c+=w}
 const p=x=>(x/t*100).toFixed(1)+'%';console.log(`아홉 갈래 일치 ${p(ok)} · 다섯으로 묶으면 ${p(wide)} · 사막 실제 ${p(r)} 셈 ${p(c)} · 평균 기온 ${mean(o.MAT).toFixed(1)}도 · 비 ${mean(o.MAP).toFixed(0)}mm`);
 if(out){const col=['2f8f6b','a9c36a','f0c987','dcd79a','6fb58a','b7b45f','5f9a94','c4d8cf','f3f8fb'].map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))),draw=(f,K)=>{const M=2,W=720*M,H=360*M,px=Buffer.alloc(W*H*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=359-(y/M|0),e=x/M|0;let q=[176,214,224];if(k[a*720+e]<255){let n=(a/6|0)*NX+(e/6|0);if(obs[n]===255){const j=a/6|0,i=e/6|0;let d=99;for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){const J=j+v,I=(i+u+NX)%NX;if(J>=0&&J<NY&&obs[J*NX+I]<255&&u*u+v*v<d){d=u*u+v*v;n=J*NX+I}}}q=obs[n]===255?[200,205,200]:col[K[n]]}px.set(q,(y*W+x)*3)}fs.writeFileSync(path.join(out,f),Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`),px]))};draw('planet-real.ppm',obs);draw('planet-calc.ppm',o.K)}}
process.exit(bad?1:0);
