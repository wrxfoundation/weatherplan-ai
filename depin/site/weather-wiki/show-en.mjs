// node show-en.mjs <slug> …  옮길 글을 영어 파일의 차례로 짧게 보여 준다. 정해진 꼬리표는 영어로 나온다
import fs from 'node:fs';import {TAG} from './src/en/tags.mjs';
const one=async f=>(await import(new URL(f,import.meta.url).href)).default,ex=f=>fs.existsSync(new URL(f,import.meta.url));
for(const s of process.argv.slice(2)){const d=await one(`./src/docs/${s}.mjs`),j=x=>JSON.stringify(x),ln=[];
 for(const k of new Set([...d.body.matchAll(/\[\[([a-z0-9-]+)/g)].map(m=>m[1]))){const f=`./src/docs/${k}.mjs`,e=`./src/en/docs/${k}.mjs`;ln.push(`${k} = ${ex(f)?(await one(f)).title:'?'}${ex(e)?' / '+(await one(e)).title:''}`)}
 console.log(`##### ${s}\ntitle ${d.title}\nhook ${d.hook}\nlead ${d.lead}\ntags(${d.tags.length}) ${d.tags.map(t=>TAG[t]?`${t}=${[TAG[t]].flat().join(' 또는 ')}`:t+'=?').join(', ')}\nplace ${d.place||'(없음)'}\nnames ${d.names.join(', ')}\nalt ${d.alt}\nkey ${j(d.key)} keyLabel ${d.keyLabel||''}\nfacts ${j(d.facts)}\ndays ${j(d.days||[])}\nbody${d.body.trimEnd()}\ntail ${d.tail[0]} (→ ${d.tail[1]})\nsrc\n${d.src.map(([n,u],i)=>`${i+1}. ${n} ${u}`).join('\n')}\n연결 ${ln.join(' | ')||'없음'}\n`)}
