// 피클 미니앱: src/<앱>.html 에 바탕 · 그림 · 자료를 끼워 dist/<앱>.html 한 파일로 만든다. 바깥 주소를 부르지 않는다.
// node build.mjs [앱 이름 ...]   소리는 먼저 tools/sound.mjs 로 구워 둔다. 날씨 ASMR 만 mp3 를 곁에 둔다(dist/*.mp3)
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
import {APPS,GAMES} from './apps.mjs';
const R=path.dirname(new URL(import.meta.url).pathname),S=path.join(R,'src'),O=path.join(R,'dist'),AU=path.join(R,'audio'),W=path.join(R,'../weather-wiki/src');
const T=path.join(process.env.TMPDIR||'/tmp','pickle-img');
fs.mkdirSync(O,{recursive:true});fs.mkdirSync(T,{recursive:true});
const rd=f=>fs.readFileSync(f,'utf8');
// {{img:이름[@자르기]:폭[:품질]}}  자르기: 3x3x4 = 3칸 3줄의 넷째부터 0 · 10_20_50_40 = 왼쪽 위 너비 높이(%)
const img=(k,w,q='58')=>{
  w=Math.round(w*1.45/2)*2;q=Math.min(82,+q+20);   // 한 파일 20MB 까지라 휴대폰 화면(3배)에 맞춰 또렷하게
  const [n,c]=k.split('@'),o=path.join(T,`${k}-${w}-${q}.webp`);
  const f=[path.join(S,'art',n+'.webp'),path.join(W,'img',n+'-1600.webp')].find(fs.existsSync);
  if(!f)throw new Error('그림 없음 '+n);
  if(!fs.existsSync(o)||fs.statSync(o).mtimeMs<fs.statSync(f).mtimeMs){let v='';
    if(c&&c.includes('x')){const [a,b,i]=c.split('x').map(Number),m=.012;v=`crop=iw/${a}*${1-m*2}:ih/${b}*${1-m*2}:iw/${a}*${i%a+m}:ih/${b}*${Math.floor(i/a)+m},`}
    else if(c){const [a,b,d,e]=c.split('_').map(z=>z/100);v=`crop=iw*${d}:ih*${e}:iw*${a}:ih*${b},`}
    execFileSync('ffmpeg',['-v','error','-y','-i',f,'-vf',`${v}scale='min(iw,${w})':-2:flags=lanczos`,'-quality',String(q),'-compression_level','6',o])}
  return 'data:image/webp;base64,'+fs.readFileSync(o).toString('base64')};
const only=process.argv.slice(2).filter(a=>!a.startsWith('--')),want=a=>!only.length||only.includes(a.id);
let bad=0;
const put=(a,h)=>{
  const ext=[...h.matchAll(/(?:src|href)=["']https?:[^"']+|url\(["']?https?:[^)]+|@import[^;]+|(?<![\w.])(?:alert|confirm|prompt)\(/g)].map(m=>m[0]);
  if(ext.length){bad++;console.log('✕',a.id,ext.slice(0,4))}
  if(!h.includes(`<title>${a.name}</title>`)){bad++;console.log('✕',a.id,'이름이 apps.mjs 와 다름')}
  h=h.replace(/<html([^>]*)>/,(m,x)=>x.includes('data-wide')?m:`<html${x} data-wide>`);
  fs.writeFileSync(path.join(O,a.id+'.html'),h);console.log(a.id.padEnd(10),String(Math.round(Buffer.byteLength(h)/1024)).padStart(5)+'KB',a.name)};
for(const a of APPS.filter(want)){
  put(a,rd(path.join(S,a.id+'.html')).replace('/*base.css*/',()=>rd(path.join(S,'base.css'))).replace(/\/\*js:([\w.-]+)\*\//g,(_,n)=>rd(path.join(S,n))).replace(/\{\{img:([\w@.-]+):(\d+)(?::(\d+))?\}\}/g,(_,k,w,q)=>img(k,w,q)).replace(/\{\{snd:([\w-]+)\}\}/g,(_,k)=>'data:audio/mpeg;base64,'+fs.readFileSync(path.join(AU,k+'.mp3')).toString('base64')).replace(/\{\{json:([\w-]+)\}\}/g,(_,k)=>rd(path.join(AU,k+'.json'))));
  if(a.id==='asmr')for(const f of fs.readdirSync(AU))if(/^(snd|add)-.*mp3$/.test(f))fs.copyFileSync(path.join(AU,f),path.join(O,f))}
// 먼저 만든 게임: 바깥 글꼴을 빼고, 바깥 스크립트를 쓰는 것은 안에 넣는다
for(const a of GAMES.filter(want)){
  let h=rd(path.join(R,'..',a.from,'index.html')).replace(/<link[^>]+(?:fonts\.googleapis|fonts\.gstatic)[^>]*>\s*/g,'').replace(/<title>[^<]*<\/title>/,`<title>${a.name}</title>`).replace(/wellbian 날씨 미니게임 · 프로토타입 — /g,'').replace(/코인/g,'동전').replace('실제 돈·토큰과','실제 돈과');
  if(a.three){const t=rd(path.join(S,'three.module.min.js'));h=h.replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/build\/three\.module\.min\.js/,()=>'data:text/javascript;base64,'+Buffer.from(t).toString('base64'))}
  put(a,h)}
if(bad)process.exitCode=1;
