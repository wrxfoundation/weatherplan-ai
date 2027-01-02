// 유리큐브의 규칙을 잰다: node tools/check-cube.mjs  (1초 안쪽)
// 주소에 담았다 꺼내면 같은지, 숨은 하늘 스무 가지가 저마다 나올 수 있는지, 망가진 주소에도 멈추지 않는지, 설명이 모두 있는지
import fs from'node:fs';import{LANDS,SKIES,PALS,BASES,FIND,T,MAXS,MAXP,find,pack,unpack,clean}from'../src/cube-rules.js';
let bad=0;const say=(ok,t)=>{if(!ok)bad++;console.log(ok?'✓':'✗',t)};
// 해의 높이는 화면 파일의 식을 그대로 옮겨 쓴다(그쪽은 three.js 를 불러와 노드에서 안 열린다)
const src=fs.readFileSync(new URL('../src/cube-scene.js',import.meta.url),'utf8'),PEAK=+src.match(/const PEAK=(\d+)/)[1],el=t=>Math.asin(Math.sin((t-6)/12*Math.PI)*Math.sin(PEAK*Math.PI/180))*180/Math.PI;
let s=7;const r=n=>{s=s*16807%2147483647;return s%n},pick=(l,n)=>{const o=[];while(o.length<n){const k=l[r(l.length)][0];if(!o.includes(k))o.push(k)}return o};
const names=['','비 오는 날 🐈','첫눈','서울의 밤','abc def 1234'];let ok=0;const N=4000;for(let i=0;i<N;i++){const a={land:r(8),sky:pick(SKIES,r(MAXS+1)),amt:(3+r(13))/15,wind:r(16)/15,t:r(T),base:r(5),hop:r(16),name:names[r(5)],pals:pick(PALS,r(MAXP+1)).map(id=>({id,x:r(64)/63*1.9-.95,z:r(64)/63*1.9-.95}))},b=unpack(pack(a));if(b&&b.land===a.land&&b.t===a.t&&b.base===a.base&&b.hop===a.hop&&b.name===a.name&&[...b.sky].sort().join()===[...a.sky].sort().join()&&Math.abs(b.amt-a.amt)<1e-9&&Math.abs(b.wind-a.wind)<1e-9&&b.pals.length===a.pals.length&&b.pals.every((p,k)=>p.id===a.pals[k].id&&Math.abs(p.x-a.pals[k].x)<.016))ok++}say(ok===N,`주소에 담았다 꺼내기 ${ok}/${N}`);
let thrown=0;for(let i=0;i<20000;i++){const t=Array.from({length:r(30)},()=>'ABCabc019-_.<'[r(13)]).join('');try{const u=unpack(t);if(u&&(u.land>7||u.base>4||u.t>=T||u.sky.length>MAXS||u.pals.length>MAXP||[...u.name].length>12))thrown++}catch(e){thrown++}}say(!thrown,'망가진 주소 2만 개에도 멈추지 않음');
say(clean('<b>\u202e가')==='b가'&&[...clean('가'.repeat(40))].length===12,'이름에서 태그와 방향 글자를 빼고 열두 자로 자름');
const first=new Map(),any=new Set();const combos=[[],...SKIES.map(k=>[k[0]]),...SKIES.flatMap((a,i)=>SKIES.slice(i+1).map(b=>[a[0],b[0]]))];for(let land=0;land<8;land++)for(const sky of combos)for(let t=0;t<T;t++)for(const wind of[0,1])for(const sh of[0,1])for(const pals of[[],[{id:'boat',x:0,z:0}]]){const{list}=find({land,sky,amt:.6,wind,t,pals},el(t/6),el((t/6+12)%24),sh);list.forEach(k=>any.add(k));if(list[0])first.set(list[0],(first.get(list[0])||0)+1)}
for(const[k]of FIND)say(first.has(k),`${k} 이(가) 이름을 차지하는 조합 ${first.get(k)||0}`);
const m=fs.readFileSync(new URL('../src/cube.mjs',import.meta.url),'utf8');for(const[k]of FIND)if(!new RegExp(`(^|[\\s,{])${k}:`,'m').test(m))say(false,k+' 설명이 없음');
say(LANDS.length===8&&PALS.length===12&&BASES.length===5,'땅 8 · 친구 12 · 받침 5');process.exit(bad?1:0);
