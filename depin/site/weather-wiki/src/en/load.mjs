// 영문판의 글을 읽어 한국어 글과 합친다. 영어 파일에는 글만 있고 갈래 · 그림 · 날짜 · 출처 주소는 한국어 글의 것을 쓴다
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath,pathToFileURL} from 'node:url';
const E=path.dirname(fileURLToPath(import.meta.url)),S=path.dirname(E);
const one=async f=>(await import(pathToFileURL(f).href)).default;
export const STAMPS=path.join(E,'stamps.json'),stamps=()=>fs.existsSync(STAMPS)?JSON.parse(fs.readFileSync(STAMPS,'utf8')):{};
// 한국어 글이 번역한 뒤에 바뀌었는지 보는 값
export const stamp=d=>crypto.createHash('sha256').update(JSON.stringify([d.title,d.hook,d.lead,d.place,d.alt,d.key,d.keyLabel,d.facts,d.days,d.body,d.tail,d.src])).digest('hex').slice(0,16);
// 곧은 따옴표를 둥근 따옴표로
export const curl=s=>s.replace(/(^|[\s(\[|*])"/gm,'$1“').replace(/"/g,'”').replace(/(^|[\s(\[|*“])'/gm,'$1‘').replace(/'/g,'’');
const deep=x=>typeof x==='string'?curl(x):Array.isArray(x)?x.map(deep):x;
export const slugs=()=>fs.readdirSync(path.join(E,'docs')).filter(f=>f.endsWith('.mjs')).map(f=>f.slice(0,-4)).sort();
export async function loadEn(){const out=new Map();
 for(const s of slugs()){const f=path.join(S,'docs',s+'.mjs');if(!fs.existsSync(f))throw new Error('한국어 글이 없는 번역: '+s);
  const ko=await one(f),en=await one(path.join(E,'docs',s+'.mjs')),t=Object.fromEntries(Object.entries(en).map(([k,v])=>[k,deep(v)]));
  out.set(s,{ko:{...ko,slug:s},raw:en,slug:s,...ko,...t,days:(ko.days||[]).map(([md,y],i)=>[md,y,t.days?.[i]||'']),tail:[t.tail,ko.tail[1]],src:ko.src.map(([,u],i)=>[t.src[i],u])})}
 return out}
