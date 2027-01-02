// node tools/check-thatday.mjs            「오늘, 그날의 날씨」의 날짜를 글과 맞춰 본다
// node tools/check-thatday.mjs 2027 out.json   그해 날마다 앞에 나오는 이야기를 JSON 으로도 적는다(SNS 소재용)
import fs from 'node:fs';import {load} from '../check.mjs';import {events,MORE,SEEN,ML,plain,mentions} from '../src/thatday.mjs';
const docs=await load(),{out,drop}=events(docs),by={},bad=[];for(const e of out)(by[e.md]??=[]).push(e);
const ok=md=>{const[m,d]=md.split('-').map(Number);return m>0&&m<13&&d>0&&d<=ML[m-1]};
for(const e of out){const x=docs.get(e.s);if(!ok(e.md))bad.push(`없는 날짜 ${e.s} ${e.md}`);
 if(e.y&&!plain(x).includes(String(Math.abs(e.y)))&&!SEEN.has(e.s+' '+e.md))console.log(`살필 것: 글에 ${e.y}년이 없음 ${e.s} ${e.md}`)}
for(const[s,md,,,src]of MORE)if(docs.has(s)&&!src&&!mentions(plain(docs.get(s))).has(md.split('-').map(Number).join('-')))bad.push(`글에 날짜가 없음 ${s} ${md}`);
const all=ML.flatMap((n,i)=>Array.from({length:n},(_,k)=>String(i+1).padStart(2,'0')+'-'+String(k+1).padStart(2,'0'))),none=all.filter(k=>!by[k]);
console.log(`문서 ${docs.size}편 · 사건 ${out.length}가지 · ${366-none.length}일`);console.log('빈 날 '+none.length+(none.length<40?': '+none.join(' '):''));
if(drop.length)console.log('날짜를 확인하지 못해 뺀 것 '+drop.length+'\n  '+drop.map(x=>x[0]+' '+x[1]+(x[2]==='달력'?' (음력인지 모름)':'')).join('\n  '));
const[Y,f]=[+process.argv[2],process.argv[3]];
if(Y&&f){ // thatday.js 의 main 과 같은 차례
 const main=k=>{const l=by[k];if(!l)return null;let h=l.filter(e=>!e.soft);if(!h.length)h=l;for(const n of[100,50]){const a=h.find(e=>e.y>0&&Y>e.y&&(Y-e.y)%n===0);if(a)return a}return h[(Y+ +k.slice(3))%h.length]};
 const row=e=>({year:e.y||null,event:e.t,slug:e.s,title:docs.get(e.s).title,hook:docs.get(e.s).hook,img:docs.get(e.s).img,genre:docs.get(e.s).genre});
 fs.writeFileSync(f,'['+all.map(k=>JSON.stringify({day:k,main:by[k]?row(main(k)):null,others:(by[k]||[]).filter(e=>e!==main(k)).map(row)})).join(',\n')+']\n');console.log('적음 '+f)}
if(bad.length){console.error(bad.join('\n'));process.exit(1)}console.log('✓');
