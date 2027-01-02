// 미니게임 코너만 따로 묶는다: node tools/pack-arcade.mjs <놓을 폴더>
// 코너 첫 화면이 맨 위 index.html 이 되고, 쓰인 글자가 든 글꼴 조각만 싣는다. 사이트로 가는 줄은 뺀다(따로 볼 때는 갈 곳이 없다)
import fs from'node:fs';import path from'node:path';import{fileURLToPath}from'node:url';
const S=path.join(path.dirname(fileURLToPath(import.meta.url)),'../src'),O=process.argv[2];if(!O)throw Error('놓을 폴더를 적어 주세요');
if(fs.existsSync(O)&&!fs.existsSync(path.join(O,'.arcade')))throw Error('이미 있는 폴더입니다: '+O);
fs.rmSync(O,{recursive:true,force:true});fs.cpSync(path.join(S,'arcade'),O,{recursive:true});fs.writeFileSync(path.join(O,'.arcade'),'');fs.mkdirSync(path.join(O,'fonts'));for(const f of['share.js','share.css'])if(fs.existsSync(path.join(S,f)))fs.copyFileSync(path.join(S,f),path.join(O,f));
const all=[],walk=d=>{for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);f.isDirectory()?walk(p):all.push(p)}};walk(O);
let text='';for(const f of all)if(/\.(html|js|css)$/.test(f)){let t=fs.readFileSync(f,'utf8');if(f.endsWith('.html'))t=t.replace('../../fonts.css','../fonts.css').replace('href="../fonts.css"',f===path.join(O,'index.html')?'href="fonts.css"':'href="../fonts.css"')
.replace('src="../../share.js"','src="../share.js"').replace('src="../share.js"',f===path.join(O,'index.html')?'src="share.js"':'src="../share.js"').replace(/<a class="bk"[^>]*>.*?<\/a>/,'');fs.writeFileSync(f,t);text+=t}
const cps=[...new Set([...text].map(c=>c.codePointAt(0)))];let css='';
for(const b of fs.readFileSync(path.join(S,'fonts/pretendard/source.css'),'utf8').match(/@font-face\s*{[^}]*}/g)){const rg=b.match(/unicode-range:\s*([^;]+);/)[1].split(',').map(r=>{const[a,z]=r.trim().slice(2).split('-');return[parseInt(a,16),parseInt(z||a,16)]});
  if(!cps.some(c=>rg.some(([a,z])=>c>=a&&c<=z)))continue;const f=b.match(/url\(([^)]+)\)/)[1].split('/').pop();fs.copyFileSync(path.join(S,'fonts/pretendard',f),path.join(O,'fonts',f));css+=b.replace(/url\([^)]+\)/,`url(fonts/${f})`)+'\n'}
fs.writeFileSync(path.join(O,'fonts.css'),css);fs.copyFileSync(path.join(S,'fonts/pretendard/LICENSE.txt'),path.join(O,'fonts/LICENSE.txt'));
console.log(O,fs.readdirSync(path.join(O,'fonts')).length+'개 글꼴 조각');
