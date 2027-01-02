// 「해 지기 전에」 난이도 재기: node tools/arcade-sunset-bots.mjs [날개]  (1분쯤)
// 손이 늦고 엉뚱하게 누르는 정도가 다른 조종들이 같은 하늘을 얼마나 가는지 본다. 솜씨에 따라 거리가 벌어져야 좋은 판이다
import{makeWorld,start,step,seer,PEOPLE}from'../src/arcade/sunset/core.js';import{Worker,isMainThread,workerData,parentPort}from'node:worker_threads';import{fileURLToPath}from'node:url';
const wing=process.argv[2]||'glider',N=3;
if(isMainThread){const jobs=Object.keys(PEOPLE).filter(p=>p!=='racer2').flatMap(p=>Array.from({length:N},(_,k)=>[p,k+1])),out={};
  const run=()=>{const j=jobs.shift();if(!j)return;new Worker(fileURLToPath(import.meta.url),{workerData:[...j,wing]}).on('message',r=>(out[j[0]]??=[]).push(r)).on('exit',run)};
  for(let i=0;i<4;i++)run();process.on('exit',()=>{for(const p in out)console.log(p.padEnd(8),out[p].sort((a,b)=>a.x-b.x).map(r=>`${r.x}m ${r.t}초 바람결 ${r.b}`).join(' | '))})}
else{const[p,k,w]=workerData,W=makeWorld(k*77),s=start(W,w),b=seer(PEOPLE[p],k);while(!s.over&&s.t<420){step(s,W,b(s,W));s.ev.length=0}parentPort.postMessage({x:s.x|0,t:s.t|0,b:s.best})}
