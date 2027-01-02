// 새로 올리거나 고친 쪽을 네이버에 알린다. 공개하고 난 뒤, 서우가 하라고 할 때만 --send 를 붙인다
// INDEXNOW_KEY=값 node tools/indexnow.mjs --since 2026-12-28   그날부터 확인한 문서(보낼 목록만 보여 준다)
// INDEXNOW_KEY=값 node tools/indexnow.mjs aurora foehn --send  적은 문서만 실제로 보낸다. 모두는 --all
import {load} from '../check.mjs';import {keyFile} from '../src/pub.mjs';import fs from 'node:fs';
const stop=m=>{console.error('멈춤: '+m);process.exit(1)};
const site=fs.readFileSync(new URL('../build.mjs',import.meta.url),'utf8').match(/CONFIG=\{site:'([^']+)'/)?.[1]||stop('build.mjs 에서 사이트 주소를 찾지 못함');
const a=process.argv.slice(2),si=a.indexOf('--since'),since=si<0?'':a[si+1],names=a.filter((x,i)=>!x.startsWith('--')&&(si<0||i!==si+1)),docs=await load();
if(si>=0&&!/^\d{4}-\d\d-\d\d$/.test(since||''))stop('--since 뒤에는 2026-12-28 꼴로 적는다');
for(const s of names)if(!docs.has(s))stop('없는 문서 '+s);
const list=(a.includes('--all')?[...docs.keys()]:since?[...docs.values()].filter(d=>d.checked>=since).map(d=>d.slug):names).map(s=>`${site}/${s}`);
if(!list.length)stop('알릴 쪽이 없음. 문서 이름이나 --since 날짜, --all 가운데 하나를 적는다');
const f=keyFile(process.env.INDEXNOW_KEY)||stop('INDEXNOW_KEY 가 없음');
console.log(list.join('\n'));console.log(`${list.length}쪽`);
if(!a.includes('--send')){console.log('보내지 않았음. 실제로 보내려면 --send');process.exit(0)}
// 확인 파일이 공개 주소에 없으면 네이버가 받아 주지 않으므로 먼저 본다
const k=await fetch(`${site}/${f[0]}`);if(!k.ok||(await k.text()).trim()!==f[1])stop(`${site}/ 에 확인 파일이 없음. INDEXNOW_KEY 를 넣어 지은 묶음을 먼저 올린다`);
const r=await fetch('https://searchadvisor.naver.com/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host:new URL(site).host,key:f[1],keyLocation:`${site}/${f[0]}`,urlList:list})});
console.log('네이버 응답',r.status,(await r.text()).slice(0,300));process.exitCode=r.ok?0:1;
