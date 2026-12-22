// 소리 점검: 아이폰 흉내(AudioContext 없음 · volume 고정)까지 해 본다. node tools/sound-check.cjs
const {chromium}=require('playwright'),path=require('path'),d=path.join(__dirname,'../dist');
const IOS=()=>{delete window.AudioContext;delete window.webkitAudioContext;Object.defineProperty(HTMLMediaElement.prototype,'volume',{get:()=>1,set(){}})};
const SPY=()=>{window.__a=[];const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!__a.includes(this))__a.push(this);return P.call(this)};window.__p=()=>__a.filter(a=>!a.paused&&!a.muted&&!a.ended).map(a=>(a.src.startsWith('data')?'안에 든 소리':a.src.split('/').pop())+'@'+a.currentTime.toFixed(1))};
(async()=>{const b=await chromium.launch();let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'✓':'✕',n,x)};
 await Promise.all([0,1].map(async ios=>{const w=ios?'아이폰 흉내':'보통',x=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});await x.addInitScript(SPY);if(ios)await x.addInitScript(IOS);
  const open=async i=>{const p=await x.newPage();p.on('pageerror',e=>{bad++;console.log('✕',w,i,e.message)});await p.goto('file://'+d+'/'+i+'.html');await p.waitForTimeout(500);return p},P=p=>p.evaluate(()=>__p());
  let p=await open('asmr');await p.locator('#pl').tap();await p.waitForTimeout(1500);let r=await P(p);ok(w+' ASMR 켜기',r.length===1&&r[0].startsWith('snd-eave'),r);
  await p.evaluate(()=>{const a=__a.find(a=>!a.paused);a.currentTime=119.2});await p.waitForTimeout(2200);r=await P(p);ok(w+' 이어지기(둘이 겹침)',r.length===2,r);await p.waitForTimeout(3600);r=await P(p);ok(w+' 이어진 뒤 하나',r.length===1&&+r[0].split('@')[1]>3,r);
  await p.locator('#mx button:visible').first().tap();await p.waitForTimeout(900);r=await P(p);ok(w+' 얹기',r.length===2&&r.some(v=>v.startsWith('add-')),r);
  await p.locator('#sc button').nth(5).tap();await p.waitForTimeout(1600);r=await P(p);ok(w+' 장면 바꾸기',r.length===1&&r[0].startsWith('snd-sea'),r);
  await p.locator('#pl').tap();await p.waitForTimeout(1100);r=await P(p);ok(w+' 멈추기',r.length===0,r);await p.close();
  p=await open('touch');await p.touchscreen.tap(200,500);await p.waitForTimeout(500);await p.evaluate(()=>{window.__n=0;D.addEventListener('playing',()=>__n++,true);__a.forEach(a=>a.addEventListener('playing',()=>__n++))});for(let i=0;i<4;i++){await p.touchscreen.tap(120+i*40,400);await p.waitForTimeout(120)}r=await p.evaluate(()=>__n);ok(w+' 눈 밟는 소리',r>=4,r);await p.close();
  p=await open('breath');await p.getByText('시작하기').tap();await p.waitForTimeout(3000);r=await P(p);ok(w+' 숨 바람 소리',r.length===1,r);await p.getByText('그만하기').tap();await p.waitForTimeout(1900);r=await P(p);ok(w+' 숨 멈추기',r.length===0,r);await p.close();
  p=await open('rest');await p.getByText('일 시작').tap();await p.waitForTimeout(400);await p.evaluate(()=>{S.e=Date.now()-100});await p.waitForTimeout(700);r=await P(p);ok(w+' 휴식 종',r.length===1,r);await x.close()}));
 await b.close();console.log('문제 '+bad);process.exitCode=bad?1:0})();
