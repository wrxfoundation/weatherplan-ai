// 피클 미니앱: src/<앱>.html 에 바탕과 자료를 끼워 dist/<앱>.html 을 만들고, 그림(webp)과 소리(mp3)는 dist/ 에 따로 둔다. 바깥 주소를 부르지 않는다.
// ONE=<폴더> node build.mjs … 이면 예전처럼 한 파일로 만든다(미리보기 쪽 전용, 스토어에 내지 않는다)
// 그림을 HTML 안에 넣지 않는 까닭: 13~19MB 한 파일 앱이 「용량이 커서 자동 심사가 다 못 읽음」으로 반려됨(12/22). HTML 은 100KB 아래로.
// node build.mjs [앱 이름 ...]   소리는 먼저 tools/sound.mjs 로 구워 둔다.
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
import {APPS,GAMES} from './apps.mjs';
const R=path.dirname(new URL(import.meta.url).pathname),S=path.join(R,'src'),ONE=process.env.ONE,O=ONE||path.join(R,'dist'),AU=path.join(R,'audio'),W=path.join(R,'../weather-wiki/src');
const T=path.join(process.env.TMPDIR||'/tmp','pickle-img');
fs.mkdirSync(O,{recursive:true});fs.mkdirSync(T,{recursive:true});
const rd=f=>fs.readFileSync(f,'utf8');
// {{img:이름[@자르기]:폭[:품질]}}  자르기: 3x3x4 = 3칸 3줄의 넷째부터 0 · 10_20_50_40 = 왼쪽 위 너비 높이(%)
const img=(k,w,q='58')=>{
  w=Math.round(w*1.45/2)*2;q=Math.min(82,+q+20);   // 휴대폰 화면(3배)에 맞춰 또렷하게
  const [n,c]=k.split('@'),o=path.join(T,`${k}-${w}-${q}.webp`);
  const f=[path.join(S,'art',n+'.webp'),path.join(W,'img',n+'-1600.webp')].find(fs.existsSync);
  if(!f)throw new Error('그림 없음 '+n);
  if(!fs.existsSync(o)||fs.statSync(o).mtimeMs<fs.statSync(f).mtimeMs){let v='';
    if(c&&c.includes('x')){const [a,b,i]=c.split('x').map(Number),m=.012;v=`crop=iw/${a}*${1-m*2}:ih/${b}*${1-m*2}:iw/${a}*${i%a+m}:ih/${b}*${Math.floor(i/a)+m},`}
    else if(c){const [a,b,d,e]=c.split('_').map(z=>z/100);v=`crop=iw*${d}:ih*${e}:iw*${a}:ih*${b},`}
    execFileSync('ffmpeg',['-v','error','-y','-i',f,'-vf',`${v}scale='min(iw,${w})':-2:flags=lanczos`,'-quality',String(q),'-compression_level','6',o])}
  if(ONE)return 'data:image/webp;base64,'+fs.readFileSync(o).toString('base64');
  const n2=`${k.replace('@','-')}-${w}.webp`;fs.copyFileSync(o,path.join(O,n2));return n2};
const snd=k=>{if(ONE)return 'data:audio/mpeg;base64,'+fs.readFileSync(path.join(AU,k+'.mp3')).toString('base64');fs.copyFileSync(path.join(AU,k+'.mp3'),path.join(O,'s-'+k+'.mp3'));return 's-'+k+'.mp3'};
const only=process.argv.slice(2).filter(a=>!a.startsWith('--')),want=a=>!only.length||only.includes(a.id);
let bad=0;
const put=(a,h)=>{
  const ext=[...h.matchAll(/(?:src|href)=["']https?:[^"']+|url\(["']?https?:[^)]+|@import[^;]+|(?<![\w.])(?:alert|confirm|prompt)\(/g)].map(m=>m[0]);
  if(!ONE&&(/data:(image|audio)\/|;base64,/.test(h)||Buffer.byteLength(h)>100*1024)){bad++;console.log('✕',a.id,'HTML 에 그림 · 소리가 들어 있거나 100KB 를 넘음')}
  if(ext.length){bad++;console.log('✕',a.id,ext.slice(0,4))}
  h=h.replace(/<title>[^<]*<\/title>/,`<title>${a.name}</title>`);   // 이름 정본은 apps.mjs
  h=h.replace(/<html([^>]*)>/,(m,x)=>x.includes('data-wide')?m:`<html${x} data-wide>`);
  fs.writeFileSync(path.join(O,a.id+'.html'),h);console.log(a.id.padEnd(10),String(Math.round(Buffer.byteLength(h)/1024)).padStart(5)+'KB',a.name)};
// 게임 셋은 화면만 여기 것이고, 규칙 계산과 지도 자료는 처음 만든 곳(../<게임>/src)의 것을 그대로 끼운다: /*raw:폴더/파일*/
const raw=f=>rd(path.join(R,'..',f)).trim();
for(const a of [...APPS,...GAMES].filter(want)){
  put(a,rd(path.join(S,a.id+'.html')).replace('/*base.css*/',()=>rd(path.join(S,'base.css'))).replace(/\/\*js:([\w.-]+)\*\//g,(_,n)=>rd(path.join(S,n))).replace(/\/\*raw:([\w./-]+)\*\//g,(_,f)=>raw(f)).replace(/\{\{img:([\w@.-]+):(\d+)(?::(\d+))?\}\}/g,(_,k,w,q)=>img(k,w,q)).replace(/\{\{snd:([\w-]+)\}\}/g,(_,k)=>snd(k)).replace(/\{\{json:([\w-]+)\}\}/g,(_,k)=>rd(path.join(AU,k+'.json'))));
  if(a.id==='asmr')for(const f of fs.readdirSync(AU))if(/^(snd|add)-.*mp3$/.test(f))fs.copyFileSync(path.join(AU,f),path.join(O,f))}
if(bad)process.exitCode=1;
