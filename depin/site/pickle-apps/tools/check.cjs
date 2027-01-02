// 모든 앱을 휴대폰 크기로 열어 눌러 본다: node tools/check.cjs [dist] [화면을 남길 폴더]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const d=path.resolve(process.argv[2]||path.join(__dirname,'../dist')),out=process.argv[3];
const W={ok:true,t:-2,condition:'Snow',hi:1,lo:-6};
const c=(p,s,n=0)=>p.locator(s).nth(n).click({timeout:3000});
const T={
 asmr:async p=>{await c(p,'#pl');await c(p,'#sc button',2);await p.waitForTimeout(900);await c(p,'#mx button:visible',3);await p.waitForTimeout(300)},
 touch:async p=>{for(let i=0;i<4;i++){await c(p,'[role=radio],nav button,.tab button,button >> visible=true',i).catch(()=>{});await p.mouse.click(200,420);await p.mouse.move(120,300);await p.mouse.down();await p.mouse.move(300,520,{steps:8});await p.mouse.up()}},
 breath:async p=>{await p.getByText('시작하기').click();await p.waitForTimeout(2600)},
 thunder:async p=>{await c(p,'#b');await p.waitForTimeout(700);await c(p,'#b')},
 feel:async p=>{await p.getByText('여름').first().click();await p.waitForTimeout(900)},
 rest:async p=>{await p.getByText('일 시작').click();await p.waitForTimeout(500)},
 wear:async p=>{await p.locator('input[type=range]').first().fill('30');await p.waitForTimeout(700)},
 out:async p=>{await p.getByText('비',{exact:true}).first().click().catch(()=>{});await p.waitForTimeout(500)},
 date:async p=>{await p.getByText('이 날짜 넣기').click()},
 guess:async p=>{await c(p,'#go');await p.waitForTimeout(300);await p.locator('#game button').last().click()},
 type:async p=>{await p.getByText('시작하기').click();for(let i=0;i<9;i++){await p.waitForTimeout(260);await p.locator('.op button, button.op').first().click()}await p.waitForTimeout(2600)},
 diary:async p=>{await p.getByText('맑음').first().click();await p.locator('textarea').fill('볕이 좋았다');await p.getByText('남기기').click()},
 jeolgi:async p=>{await p.getByText('다음 절기').click()},
 card:async p=>{await p.locator('#to').fill('민지');await p.locator('#go').click();await p.waitForTimeout(500)},
 sun:async p=>{await p.locator('select').selectOption('jeju');await p.mouse.wheel(0,820);await p.waitForTimeout(300)},
 cloud:async p=>{await c(p,'.pin',6);await p.waitForTimeout(1000)},
 lunch:async p=>{await c(p,'#go');await p.waitForTimeout(2600)},
 shop:async p=>{await c(p,'#nx');await p.locator('#nm').fill('모퉁이빵집');await p.locator('#ev').fill('우산 가져오시면 쿠키 하나');await p.getByText('단골 문자').click();await c(p,'#pi');await p.waitForTimeout(400)},
 quiz:async p=>{await p.getByText('오늘 문제 풀기').click();for(let i=0;i<10;i++){await c(p,'.ox button',i%2);if(i===4&&out)await p.screenshot({path:`${out}/quiz-mid.png`});await c(p,'.btn')}},
 story:async p=>{for(let k=0;k<8;k++){await c(p,'#li button',k);for(let i=0;i<9;i++){const q=p.locator('.qs button:not(.hit):not(.mis)');if(await q.count())await q.first().click();if(k===1&&i===1&&out)await p.screenshot({path:`${out}/story-mid.png`});const n=p.locator('.nv .btn').last(),t=await n.textContent();if(t!=='다음')break;await n.click()}if(k<7)await p.locator('.bar button').click()}},
 bingo:async p=>{for(let i=0;i<4;i++)await c(p,'#gd button',i);await p.waitForTimeout(600);if(out)await p.screenshot({path:`${out}/bingo-mid.png`});await c(p,'#sh');await p.waitForTimeout(400)},
 pack:async p=>{await p.getByText('등산').click();await p.getByText('해외').click();await c(p,'#go');await p.waitForTimeout(500);await c(p,'.gp input',0);await p.locator('#nw').fill('안경');await c(p,'#ad')},
 monsoon:async p=>{await c(p,'#st');await c(p,'.tool',0);await p.evaluate(()=>{const m=__md;m.act(2,10);m.act(4,9);m.tool('levee');m.act(6,9)});await c(p,'.sw');await c(p,'#go');await p.waitForTimeout(500);if(out)await p.screenshot({path:`${out}/monsoon-mid.png`});for(let i=0;i<5;i++){await p.evaluate(()=>__md.speed(60));await p.waitForFunction(()=>__md.G.phase!=='rain',null,{timeout:9000});if(i<4){await c(p,'#go');await c(p,'#go')}}if(await p.evaluate(()=>__md.G.phase)!=='final')throw Error('끝까지 못 감')},
 eye:async p=>{await c(p,'#st');await c(p,'.tool.L');await p.locator('#cT').scrollIntoViewIfNeeded();const r=await p.locator('#cT').boundingBox();await p.mouse.click(r.x+r.width*.93,r.y+r.height*.66);await p.waitForTimeout(300);if(await p.evaluate(()=>__eye.S.placed.length)!==1)throw Error('저기압이 안 놓임');if(out)await p.screenshot({path:`${out}/eye-mid.png`});await c(p,'#go');await p.evaluate(()=>__eye.speed(60));await p.waitForFunction(()=>__eye.S.phase==='done',null,{timeout:9000});await c(p,'#nx');await c(p,'.lv button',4)},
 which:async p=>{await c(p,'#st');for(let i=0;i<5;i++){if(i===1)await c(p,'#hc');else if(i===2){await c(p,'#hg');await c(p,'#go')}else await c(p,'#go');await p.waitForTimeout(150);const r=await p.locator('#glo').boundingBox();await p.mouse.click(r.x+r.width*.45,r.y+r.height*.45);await c(p,'#go');if(!await p.evaluate(()=>__sky.S.done))throw Error('핀이 안 꽂힘');if(i===2&&out)await p.screenshot({path:`${out}/which-mid.png`});await c(p,'#go')}if(await p.evaluate(()=>__sky.S.scores.length)!==5)throw Error('다섯 번이 안 끝남')}
};
(async()=>{
 const sv=http.createServer((q,r)=>{if(q.url.startsWith('/n/api/')){r.statusCode=404;return r.end()}q.url=q.url.replace(/^\/n\//,'/');if(q.url.startsWith('/api/weather')){r.setHeader('content-type','application/json');return r.end(JSON.stringify(W))}const f=path.join(d,q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{html:'text/html;charset=utf-8',webp:'image/webp',mp3:'audio/mpeg'}[f.split('.').pop()]);setTimeout(()=>r.end(fs.readFileSync(f)),f.endsWith('.html')?0:80)}).listen(0);
 const P=sv.address().port,b=await chromium.launch(),ids=fs.readdirSync(d).filter(f=>f.endsWith('.html')).map(f=>f.slice(0,-5));let bad=0;
 const one=async(id,dark,api)=>{const x=await b.newContext({viewport:{width:360,height:780},colorScheme:dark?'dark':'light',hasTouch:true,isMobile:true,reducedMotion:dark?'reduce':'no-preference'}),p=await x.newPage(),e=[];p.on('pageerror',v=>e.push('! '+v.message));p.on('console',m=>m.type()==='error'&&!/api\/|404/.test(m.text())&&e.push(m.text().slice(0,120)));p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://localhost:'+P))e.push('바깥 '+r.url().slice(0,70))});
  p.on('response',r=>r.status()>399&&!r.url().includes('/api/')&&e.push('없는 파일 '+r.url().split('/').pop()));await p.goto(`http://localhost:${P}/${api?'':'n/'}${id}.html`);await p.waitForTimeout(700);
  const n=id+(dark?'-d':'');const wide=async w=>{const s=await p.evaluate(()=>document.documentElement.scrollWidth);if(s>361)e.push(w+' 가로 '+s)};await wide('처음');if(out)await p.screenshot({path:`${out}/${n}-0.png`});
  if(T[id])try{await T[id](p)}catch(v){e.push('✕ '+v.message.split('\n')[0])}await p.waitForTimeout(250);await wide('뒤');if(out)await p.screenshot({path:`${out}/${n}-1.png`});
  if(e.length){bad++;console.log(n,[...new Set(e)].slice(0,5).join(' | '))}await x.close()};
 const jobs=ids.flatMap(i=>[[i,false,true],[i,true,false]]);await Promise.all([0,1,2,3].map(async()=>{let j;while(j=jobs.shift())await one(...j)}));
 await b.close();sv.close();console.log(ids.length+'개 확인, 문제 '+bad);process.exitCode=bad?1:0})();
