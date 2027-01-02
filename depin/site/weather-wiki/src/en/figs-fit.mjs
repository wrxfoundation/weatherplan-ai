// 현상 글 원리 그림(src/figs-more)을 영어 글에 끼운다. 그림이 아직 없는 판에서는 아무것도 하지 않는다
// 한국어 글에서 그림이 들어가는 줄 번호를 찾아 영어 글의 같은 줄에 넣는다(본문은 두 말이 한 줄씩 맞는다)
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {curl} from './load.mjs';import {MORE} from './figs-more.mjs';
const SRC=path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))),'figs-more.mjs');
export const XFIG={};
for(const[s,[alt,,lab]]of Object.entries(MORE))XFIG['x-'+s]=Object.fromEntries(Object.entries(lab).map(([k,v])=>[k,curl(v.split('~')[0])])),XFIG['x-'+s].alt=curl(alt);
export async function addFigs(docs,fail){if(!fs.existsSync(SRC))return 0;const {putFigs}=await import('../figs-more.mjs'),{FIGS}=await import('../figs.mjs');let n=0;for(const k in XFIG)if(FIGS[k])XFIG[k][FIGS[k].alt]=XFIG[k].alt;
 for(const d of docs.values()){const a=d.ko.body.split('\n'),m=new Map([[d.slug,{...d.ko}]]);putFigs(m);const b=m.get(d.slug).body.split('\n');if(a.length===b.length)continue;
  const i=b.findIndex(l=>l.startsWith(`#fig x-${d.slug} `))-1,e=MORE[d.slug];if(!e)fail(`${d.slug}: 원리 그림의 영어가 src/en/figs-more.mjs 에 없다`);
  const L=d.body.split('\n');L.splice(i,0,'',`#fig x-${d.slug} | ${curl(e[1])}`,'');d.body=L.join('\n');
  // 아이콘과 그림을 세는 데 쓰는 한국어 본문도 맞춘다. 원문 기준값(stamp)은 raw 로 잰다
  d.koFig=m.get(d.slug).body;n++}
 return n}
// 영어 글자의 너비(13px 본문 글꼴에서 잰 값, 1/100em). 영어는 한국어보다 길어 이름표 바탕을 새로 재고, 그림 밖으로 나가면 안으로 민다
const W4='25 26 38 63 64 98 64 20 34 34 47 66 26 43 25 33 60 44 59 62 62 60 61 55 61 61 25 25 66 66 66 48 97 65 62 69 69 57 56 71 71 24 52 62 53 85 72 73 60 73 61 61 61 71 65 92 61 63 59 34 33 34 47 46 32 54 59 53 59 55 34 58 56 22 22 52 22 83 56 57 58 58 35 50 34 55 53 78 51 53 51 34 31 34 66'.split(' ').map(Number),
 W6='24 29 38 64 65 100 66 20 37 37 52 67 28 44 27 36 64 46 60 63 65 62 63 57 63 63 27 27 67 67 67 52 100 69 63 71 70 58 56 72 71 26 54 65 54 87 71 74 62 74 62 62 63 70 69 97 66 68 63 37 36 37 48 47 35 55 60 55 60 57 36 60 59 24 24 54 24 86 58 58 60 60 38 52 36 58 55 81 54 55 54 37 34 37 67'.split(' ').map(Number),X={'°':46,'·':26,'’':24,'‘':24,'“':40,'”':40,'−':67,'½':89,'²':40};
export const width=(s,bold,fs=13)=>[...s].reduce((w,c)=>w+(X[c]??(bold?W6:W4)[c.charCodeAt(0)-32]??60),0)/100*fs-[...s].length*fs*.01;
// 그림 하나의 글자를 바꾼 뒤 자리를 맞춘다. 사전 값 뒤의 ~ 는 그 글자만의 조정: ~s12 글자 크기 · ~x-10 옆으로 · ~y4 아래로
export function fit(svg,slug){const lab=MORE[slug]?.[2]||{},adj={};for(const v of Object.values(lab)){const[t,...o]=v.split('~');if(o.length)adj[curl(t)]=Object.fromEntries(o.map(x=>[x[0],+x.slice(1)]))}
 const V=svg.match(/viewBox="0 0 ([\d.]+) /),vw=V?+V[1]:400;
 return svg.replace(/(<rect x="[-\d.]+" y="[-\d.]+" width="[-\d.]+" height="19" rx="6" class="pp"[^>]*fill:var\(--card\);opacity:\.86[^>]*\/>)?<text x="([-\d.]+)" y="([-\d.]+)" class="([^"]*)"([^>]*)>([^<]*)<\/text>/g,(all,rect,x,y,c,rest,t)=>{
  t=t.replace(/(\d)~(\d)/g,'$1 to $2').replace(/(\d)(?=(?:Pa|km|cm|mm|m|kg|g|m\/s|km\/h)$)/,'$1 ');
  if(!/[A-Za-z]/.test(t))return all;const a=adj[t]||{},fz=a.s||13,w=width(t,/(^| )b( |$)/.test(c),fz),k=c.split(' '),mode=k.includes('m')?'m':k.includes('e')?'e':'s',pad=rect?8:4;
  x=+x+(a.x||0);y=+y+(a.y||0);let l=mode==='m'?x-w/2:mode==='e'?x-w:x;const l0=l;l=Math.max(pad,Math.min(vw-pad-w,l));x+=l-l0;
  const st=a.s?(/style="/.test(rest)?rest.replace('style="',`style="font-size:${a.s}px;`):rest+` style="font-size:${a.s}px"`):rest;
  if(rect)rect=rect.replace(/<rect x="[-\d.]+" y="[-\d.]+" width="[-\d.]+"/,`<rect x="${(l-6).toFixed(1)}" y="${y-13.5}" width="${(w+12).toFixed(1)}"`);
  return(rect||'')+`<text x="${x.toFixed(1)}" y="${y}" class="${c}"${st}>${t}</text>`})}
