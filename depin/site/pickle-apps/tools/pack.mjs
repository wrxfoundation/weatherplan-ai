// 앱마다 폴더 하나로 묶고 피클 규격을 확인한다: node tools/pack.mjs <묶음 폴더> <미리보기 화면 폴더> [앱 ... (낼 순서대로)]
// 폴더 안: index.html · (날씨 조회를 쓰는 앱만) app.py · (날씨 ASMR 만) mp3 · 미리보기.jpg · 등록글.txt
import fs from 'fs';import path from 'path';import {LIST,LIMIT,verify,say} from '../store.mjs';
const R=path.join(import.meta.dirname,'..'),[O,SH,...only]=process.argv.slice(2),OK=/\.(css|gif|jpg|js|m4a|mp3|png|svg|ttf|webp|woff)$/;
const e=verify(),L=only.length?only.map((id,i)=>({...LIST.find(a=>a.id===id),n:i+1})):LIST;
for(const a of L){
  const d=path.join(O,String(a.n).padStart(2,'0')+' '+a.name.replace('?','')),app=path.join(d,'앱 파일');fs.mkdirSync(app,{recursive:true});
  fs.copyFileSync(path.join(R,'dist',a.id+'.html'),path.join(app,'index.html'));
  if(a.w)fs.copyFileSync(path.join(R,'app.py'),path.join(app,'app.py'));
  // HTML 이 이름을 부르는 그림과 소리만 담는다. ASMR 의 snd · add 는 이름을 이어 붙여 부르므로 모두
  const src=fs.readFileSync(path.join(app,'index.html'),'utf8');
  for(const f of fs.readdirSync(path.join(R,'dist')))if(/\.(webp|mp3)$/.test(f)&&(src.includes(f)||a.id==='asmr'&&/^(snd|add)-/.test(f)))fs.copyFileSync(path.join(R,'dist',f),path.join(app,f));
  fs.copyFileSync(path.join(SH,a.id+'.jpg'),path.join(d,'미리보기.jpg'));fs.writeFileSync(path.join(d,'등록글.txt'),say(a)+'\n');
  const h=fs.readFileSync(path.join(app,'index.html'),'utf8'),side=fs.readdirSync(app).filter(f=>f!=='index.html'&&f!=='app.py'),size=f=>fs.statSync(path.join(app,f)).size,sum=side.reduce((s,f)=>s+size(f),0);
  if(size('index.html')>100*1024)e.push(a.id+' HTML 이 100KB 를 넘음(자동 심사)');
  if(side.length>LIMIT.files||sum>LIMIT.sum||side.some(f=>size(f)>LIMIT.file||!OK.test(f)))e.push(a.id+' 부속 파일 규격');
  const no=h.match(/AudioContext|getUserMedia|(?<![\w.])(?:alert|confirm|prompt)\(|(?:src|href)=["']https?:/);if(no)e.push(a.id+' 못 쓰는 기능 '+no[0]);
}
console.log(e.length?'✕ '+e.join('\n✕ '):L.length+'개 묶음, 규격 통과');process.exitCode=e.length?1:0;
