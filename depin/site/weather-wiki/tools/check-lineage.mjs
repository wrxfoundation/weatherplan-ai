// 기상과학 계보도 자료 검사: node tools/check-lineage.mjs
import fs from 'node:fs';
import * as D from '../src/lineage-data.mjs';
const{WHO,TIE,STEM,KIND,WAY,SRC}=D,bad=[],say=(c,m)=>{if(!c)bad.push(m)};
const PAT=/[—…]|\p{Extended_Pictographic}|위키|세계 최|국내 최|조회수/u,has=new Set(),used=new Set(),deg={};
const text=(s,w)=>say(!PAT.test(String(s||'')),`쓰지 않는 글자나 말: ${w}: ${s}`);
const src=(s,w)=>{say(s,`출처 없음: ${w}`);for(const k of String(s||'').split(/[,\s]+/).filter(Boolean)){used.add(k);say(SRC[k],`없는 출처 열쇠: ${w} ${k}`)}};
for(const p of WHO){say(/^[a-z0-9]+$/.test(p.id),`id 꼴: ${p.id}`);say(!has.has(p.id),`id 겹침: ${p.id}`);has.add(p.id);say(STEM[p.st],`없는 줄기: ${p.id}`);say(p.y>1400&&p.y<2030,`해: ${p.id} ${p.y}`);
 if(p.a)say(fs.existsSync(new URL(`../src/docs/${p.a}.mjs`,import.meta.url)),`없는 글: ${p.id} ${p.a}`);src(p.r,p.id);for(const v of Object.values(p))if(typeof v==='string')text(v,p.id)}
const pair=new Map();for(const t of TIE){const w=`${t.a}>${t.b}`,k=[t.a,t.b].sort().join();say(has.has(t.a)&&has.has(t.b)&&t.a!==t.b,`없는 사람: ${w}`);say(!pair.has(k),`선 겹침: ${w}`);pair.set(k,t);say(KIND[t.k],`없는 갈래: ${w}`);src(t.r,w);text(t.t,w);deg[t.a]=deg[t.b]=1}
for(const p of WHO)say(deg[p.id],`선이 없는 사람: ${p.id}`);
for(const w of WAY){const l=w.p||w.l||w[0];text(w.t||w.q||w[1],'물음');for(let i=1;i<l.length;i++)say(pair.has([l[i-1],l[i]].sort().join()),`길에 선이 없음: ${l[i-1]}>${l[i]}`)}
for(const[k,s]of Object.entries(SRC)){const[t,u]=Array.isArray(s)?s:[s.t,s.u];say(used.has(k),`안 쓰는 출처: ${k}`);say(/^https:\/\//.test(u||''),`https 주소가 아님: ${k}`);text(t,k)}
console.log(bad.length?bad.join('\n')+`\n✗ ${bad.length}곳`:`✓ 사람 ${WHO.length}명, 선 ${TIE.length}개, 물음 ${WAY.length}개, 출처 ${Object.keys(SRC).length}곳`);process.exit(bad.length?1:0);
