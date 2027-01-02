// 재난 체험의 셈을 점검한다: node tools/check-sim.mjs
// 물이 터지지 않는지, 넣은 높이만큼 부두에 닿는지, 태풍의 바람과 해일이 자료의 범위에 드는지
import{readFileSync}from'node:fs';
import{gunzipSync}from'node:zlib';
import{setLand,makeBed,isRiver,cx,cz,NX,NZ}from'../src/sim/js/world.js';
import{Water}from'../src/sim/js/water.js';
import{typhoon,tsunami,tsEnd,GRADES}from'../src/sim/js/storm.js';
{const b=gunzipSync(readFileSync(new URL('../src/sim/assets/land.bin',import.meta.url)));setLand(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}
const bed=makeBed(),river=bed.map((_,k)=>isRiver(cx(k%NX),cz(k/NX|0))&&bed[k]<20?1:0);let bad=0;
const ok=(t,c,m)=>{if(!c)bad++;console.log(c?'✓':'✗',t,m)};
const quay=w=>{const k=w.at(200,150);return w.b[k]+w.h[k]};
// 1. 가만히 둔 바다는 가만히 있어야 한다
{const w=new Water(bed);w.reset(0,river);for(let i=0;i<600;i++)w.step(.17);ok('고요한 바다',Math.abs(quay(w))<.1,quay(w).toFixed(3)+'m')}
// 2. 부두 높이 맞춤표(main.js 의 FIT). 물결을 넣고 부두에서 가장 높았던 값을 잰다. 강물이 흘러드니 고요한 바다도 몇 cm 는 흔들린다
for(const[want,A]of[[1.37,.5],[4.61,2],[7.86,4]]){const w=new Water(bed);w.reset(0,river);w.inflow=45;let m=0;for(let t=0;t<tsEnd(1);t+=.17){w.inc=tsunami(A,1,t);w.step(.17);m=Math.max(m,quay(w))}
 ok(`물결 ${A}m`,Math.abs(m-want)<want*.12&&!w.h.some(Number.isNaN),`부두 ${m.toFixed(2)}m (표 ${want}m)`)}
// 3. 강도마다 가장 센 바람이 기상청 강도 범위에 들고, 오른쪽이 왼쪽보다 세다
const peak=(g,o)=>{let v=0,s=0;for(let h=-9;h<=9;h+=.05){const q=typhoon(g,o,h,0);v=Math.max(v,q.wind);s=Math.max(s,q.surge)}return[v,s]};
for(const g of[1,2,3,4,5]){const[v,s]=peak(g,-40),[a,b]=String(GRADES[g].r).split(/[~ ]/).map(parseFloat),[l,t]=peak(g,40);ok(`강도 ${g}`,v>=a-1&&(!b||v<=b+3)&&v>l&&s>t,`오른쪽 ${v.toFixed(1)}m/s 해일 ${s.toFixed(2)}m · 왼쪽 ${l.toFixed(1)}m/s 해일 ${t.toFixed(2)}m (범위 ${GRADES[g].r})`)}
console.log(bad?`${bad}가지가 어긋났습니다`:'모두 맞습니다');process.exit(bad?1:0);
