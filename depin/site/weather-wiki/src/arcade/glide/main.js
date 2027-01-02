// 화면과 조작을 잇는 곳. 규칙은 core.js, 그림은 view.js(three.js), 소리는 sound.js, 진짜 이야기는 facts.js
import{makeSite,startFlight,step,startRun,settle,pilot,PEOPLE,SKY,DT,LIVES,clamp,target,ground}from'./core.js';
import{makeView}from'./view.js';import{makeSound}from'./sound.js';import{FACT,SRC,SPORT}from'./facts.js';
const $=i=>document.getElementById(i),Q=new URLSearchParams(location.search),KEY='ww-arcade-glide',KS=Object.keys(SKY),FAST=1.35;
const fail=m=>{$('home').hidden=true;$('err').hidden=false;$('err').firstElementChild.textContent=m};
const db=(()=>{let d={};try{d=JSON.parse(localStorage.getItem(KEY))||{}}catch{}return Object.assign({best:0,day:{},runs:0,fl:0,seen:{},near:0,mode:'day',snd:true},d)})();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}};
const kst=()=>new Date(Date.now()+324e5).toISOString().slice(0,10),seedOf=d=>[...d].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
const num=n=>Math.round(n).toLocaleString('ko-KR'),far=d=>d<10?d.toFixed(1):Math.round(d).toLocaleString('ko-KR'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
const V=makeView($('c')),A=makeSound();let run,W,s,mode='home',acc=0,tm=0,last=0,bot=null,after=0,landed=false,frames=0,fsum=0,slowN=0,hint=0,joy=null,hit=0;const keys=new Set;
const today=kst();if(db.day.d!==today)db.day={d:today,best:0};
// 친구가 보낸 기록: #d=날짜.기록(오늘의 하늘) 이나 #x=기록(아무 하늘). 주소에만 있고 어디에도 저장하지 않는다
const FR=(m=>m&&{d:m[1],n:+m[2]})(location.hash.match(/^#(?:d=(\d{4}-\d\d-\d\d)|x)[.=](\d{1,7})$/)),same=FR&&FR.d===today;if(FR?.d)db.mode='day';
if(FR){const p=document.querySelector('.ttl p');p.style.textWrap='balance';p.textContent=`친구는 ${!FR.d?'':same?'오늘 하늘에서 ':`${+FR.d.slice(5,7)}월 ${+FR.d.slice(8)}일 하늘에서 `}${num(FR.n)}점을 얻었음. ${same?'같은':FR.d?'오늘':'다른'} 하늘에서 겨루기`}
const versus=v=>{if(FR&&!!FR.d===(db.mode==='day'))$('en').textContent+=($('en').textContent?' · ':'')+(v>FR.n?`친구보다 ${num(v-FR.n)}점 앞섬`:v<FR.n?`친구까지 ${num(FR.n-v)}점`:'친구와 똑같음')};

// ── 처음 화면: 뒤에서 자동 조종이 난다
function home(){mode='home';document.body.dataset.m='home';$('home').hidden=false;for(const i of['hud','end','pause','land'])$(i).hidden=true;demo();ui()}
function demo(){const q=Math.random()*9e4|0;W=makeSite(q,[1,2,4,5,8][Math.random()*5|0]);if(W.k==='fog'||W.k==='snow')W=makeSite(q,1);s=startFlight(W);bot=pilot(PEOPLE.good,q);for(let i=0;i<60*(8+Math.random()*9);i++)step(s,...bot(s));after=0;V.site(W)}
function ui(){$('bc').textContent=`${KS.filter(k=>db.seen[k]).length}/${KS.length}`;const b=db.mode==='day'?db.day.best:db.best;$('bestl').textContent=b?`${db.mode==='day'?'오늘':'최고'} ${num(b)}점`:'첫 비행';
  for(const e of document.querySelectorAll('.seg button'))e.setAttribute('aria-checked',e.dataset.m===db.mode);for(const e of document.querySelectorAll('.snd')){e.classList.toggle('off',!db.snd);e.setAttribute('aria-pressed',db.snd);const t=e.querySelector('b');if(t)t.textContent=db.snd?'켜짐':'꺼짐'}}
// ── 한 판
function play(){A.start();A.set(db.snd);run=startRun(db.mode==='day'?seedOf(today)%1e6:Math.random()*1e6|0);db.runs++;for(const i of['home','end','pause','sheet','land'])$(i).hidden=true;$('hud').hidden=false;fly()}
function fly(){W=makeSite(run.seed,run.lv);s=startFlight(W);V.site(W);bot=null;mode='play';document.body.dataset.m='play';after=0;landed=false;acc=0;hint=0;joy=null;keys.clear();$('land').hidden=true;$('pops').innerHTML='';score();
  const mv=W.move?' 표적이 움직임.':'';ban(run.lv?`${run.lv+1}번째 자리`:'첫 자리',SKY[W.k].n,SKY[W.k].h+'.'+mv,4200);A.ev('go');document.activeElement?.blur()}
const score=()=>{$('sc').textContent=num(run.score);$('ch').textContent=run.chain?`${run.chain}번 잇달아`:'';$('lf').innerHTML=Array.from({length:LIVES},(_,i)=>`<i class="${i<run.lives?'':'x'}"></i>`).join('');$('wv').innerHTML=`<b>${SKY[W.k].n}</b><span>${run.lv+(mode==='land'?0:1)}번째 자리</span>`};
let banT=0;function ban(a,b,c,t=3000){const e=$('ban');e.children[0].textContent=a;e.children[1].textContent=b;e.children[2].textContent=c;e.className='on';clearTimeout(banT);banT=setTimeout(()=>e.className='',t)}
const pop=(t,c)=>{if(document.hidden)return;const e=document.createElement('b'),[x,y]=V.toScreen(s.x,s.y,s.h+5);e.textContent=t;e.className=c;e.style.left=clamp(x,60,V.cw-60)+'px';e.style.top=Math.max(110,y)+'px';$('pops').append(e);setTimeout(()=>e.remove(),1100)},buzz=p=>{try{navigator.vibrate&&db.snd&&navigator.vibrate(p)}catch{}};
function events(){for(const[n,a,b]of s.ev){if(mode==='home'){if(n!=='land')continue}
  if(n==='orb'){A.ev('orb',a);pop(`기러기 떼 ${a}`,'p');V.burst(s.x,s.y,s.h,10,{k:'puff',w:1.2,c:[1,.9,.5],v:7,up:5,T:.8})}
  else if(n==='stall'){A.ev('stall');buzz(40);if(db.fl<12)ban('','너무 느림','위로 밀어 속도를 되찾기',1500)}
  else if(n==='land'){const d=s.done,g=ground(W,s.x,s.y),k=b==='물에 빠짐'?'splash':'dust';V.burst(s.x,s.y,Math.max(g,-1.2),d.bad?16:d.soft?3:8,{k:W.k==='snow'&&k==='dust'?'puff':k,w:d.bad?1.9:1.3,v:d.bad?7:3.5,up:d.bad?6:2,T:1.2});hit=d.bad?.1:d.bull?.06:0;if(d.bad&&!still)V.shake=.9;if(mode==='play'){A.ev(d.bad?'crash':d.ok?d.bull?'bull':'ok':'miss',d.soft);buzz(d.bad?[60,40,80]:20)}}}s.ev.length=0}
const TIP={'곤두박질':'발이 닿기 바로 앞에서 아래로 당기면 가라앉기가 늦춰짐. 너무 일찍 당기면 떠올랐다가 떨어짐','너무 빨라 구름':'바람을 안고 내려앉으면 땅에 닿는 속도가 줄어듦','나무에 걸림':'나무 뒤에서는 공기가 가라앉음. 넉넉히 높게 넘기','물에 빠짐':'물 쪽에서 불어오는 바람을 생각하고 더 높이 들어가기','날개 끝이 걸림':'땅 가까이에서는 날개를 수평으로','멀리 떠내려감':'바람을 등지면 생각보다 멀리 감'};
function result(){landed=true;const d=s.done,r0=run.chain,p=settle(run,d,W);db.fl++;if(d.ok){db.seen[W.k]=(db.seen[W.k]||0)+1;if(!db.near||d.d<db.near)db.near=d.d}save();mode='land';score();document.body.dataset.m='land';
  const miss=!d.bad&&!d.ok;$('lk').textContent=`${run.lv}번째 자리 · ${SKY[W.k].n}`;$('ld').className=d.bad?'w':'';$('ld').innerHTML=d.bad?d.bad:`${far(d.d)}<i>m</i>`;
  const L=d.ok?[['가운데에서 벗어난 거리',d.base],d.bull&&['한가운데',200],d.soft&&['사뿐히 내려앉음',300],d.got&&[`기러기 떼 ${d.got}번`,d.got*150]].filter(Boolean):[];$('lp').innerHTML=L.map(([a,b])=>`<li>${a}<b>${num(b)}</b></li>`).join('')+(d.ok&&r0?`<li>${r0}번 잇달아<b>×${(1+Math.min(10,r0)*.1).toFixed(1)}</b></li>`:'')+(d.ok?`<li class="sum">이번 자리<b>${num(p)}점</b></li>`:'');
  $('lt').textContent=d.bad?TIP[d.bad]+'.':miss?`원의 가장자리까지 ${far(d.d-W.R)}m 모자랐음.`:d.soft?'':d.gs>6.4?'발이 닿기 바로 앞에서 아래로 당겨 속도를 죽이면 사뿐히 내려앉음.':'너무 일찍 당겨 떠올랐다가 떨어졌음. 조금만 늦게 당기면 사뿐히 내려앉음.';
  $('next').textContent=run.lives?'다음 자리로':'기록 보기';$('land').hidden=false}
const next=()=>{if(mode!=='land')return;run.lives?fly():finish()};
function finish(){mode='end';document.body.dataset.m='end';$('hud').hidden=$('land').hidden=true;const p=run.score,daily=db.mode==='day',prev=daily?db.day.best:db.best,best=p>prev;if(p>db.best)db.best=p;if(daily&&best)db.day.best=p;save();
  $('ek').textContent=daily?`오늘의 하늘 · ${+today.slice(5,7)}월 ${+today.slice(8)}일`:'아무 하늘';$('ed').textContent=num(p);$('en').textContent=best?prev?`${num(p-prev)}점 더 올렸음`:'첫 기록':prev?`기록까지 ${num(prev-p)}점`:'';versus(Math.round(run.score));$('en').className=best?'nb':'';
  $('er').innerHTML=run.log.map((l,i)=>`<li class="${l.ok?'ok':''}"><span>${i+1}. ${SKY[l.k].n}</span><b>${l.ok?`${far(l.d)}m · ${num(l.pts)}점`:l.bad||`${far(l.d)}m`}</b></li>`).join('');$('end').hidden=false;if(best&&p)A.ev('bull')}

// ── 시간
const dirs=()=>{if(keys.size)return[(keys.has('r')?1:0)-(keys.has('l')?1:0),(keys.has('d')?1:0)-(keys.has('u')?1:0)];if(!joy)return[0,0];const f=v=>{const a=Math.max(0,Math.abs(v)-5)/46;return Math.sign(v)*Math.min(1,a)**1.15};return[f(joy.x-joy.ox),f(joy.y-joy.oy)]};
function loop(t){requestAnimationFrame(loop);if(!V.ready||document.hidden)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(dt>0&&dt<.05){fsum+=dt;if(++frames>=50){const f=fsum/frames;if(f>.0215&&V.q>.5){if(++slowN>1){V.q=Math.max(.5,V.q-.15);V.size();slowN=0}}else slowN=0;frames=fsum=0}}
  const on=mode!=='pause';if(on){tm+=dt;acc+=dt*(mode==='home'?1:FAST);let n=0;while(acc>=DT&&n++<6){acc-=DT;if(!s.done){step(s,...(bot?bot(s):dirs()));events()}}if(n>6)acc=0;
    if(s.done){after+=dt;if(mode==='play'&&!landed&&after>(s.done.bad?2.1:1.9))result();if(mode==='home'&&after>4.5)demo()}}
  if(hit>0)hit-=dt;V.draw(s,{dt:on&&hit<=0?dt*(s.done?s.done.bad&&after<.75?.62:1:mode==='home'?1:FAST):0,tm,still,guess:mode==='play'});if(mode==='play')hud();A.frame(s,mode==='play'&&!s.done,mode)}
function hud(){const a=Math.max(0,s.agl),f=db.fl<5;$('al').textContent=a<10?a.toFixed(1):Math.round(a);const v=s.vz,z=$('vz');z.textContent=s.done?'':v>.3?`오름 ${v.toFixed(1)}`:`내림 ${Math.max(0,-v).toFixed(1)}`;z.className=v>.3?'u':v<-2.4?'d':'';
  const w=s.wind,l=Math.hypot(w[0],w[1]);$('ws').textContent=`바람 ${l.toFixed(1)}`;const c=V.cam?V.cam.a:s.a;$('wa').style.transform=`rotate(${(c-Math.atan2(w[1],w[0]))*180/Math.PI}deg)`;$('wa').style.opacity=l<.4?.25:1;
  const T=$('tg'),gz=ground(W,s.tx,s.ty),[x,y,q]=V.toScreen(s.tx,s.ty,gz+3),d=Math.hypot(s.tx-s.x,s.ty-s.y),m=46,vis=q>0&&x>m&&x<V.cw-m&&y>90&&y<V.ch-120;T.lastElementChild.textContent=`${Math.round(d)}m`;T.className=vis?'on':'';T.hidden=!!s.done||vis&&d<45;
  if(vis)T.style.transform=`translate(${x}px,${y}px) translate(-50%,-190%)`;else{let dx=x-V.cw/2,dy=y-V.ch/2;if(q<=0){dx=-dx;dy=Math.abs(dy)+V.ch*.4}const k=Math.min((V.cw/2-m)/Math.abs(dx||1),(V.ch/2-170)/Math.abs(dy||1));T.style.transform=`translate(${V.cw/2+dx*k}px,${V.ch/2+dy*k}px) translate(-50%,-50%)`;T.firstElementChild.style.transform=`rotate(${Math.atan2(dy,dx)*180/Math.PI+90}deg)`}
  if(run.lv===0&&f&&!s.done){if(hint===0&&s.t>6){hint=1;ban('','끌어서 몸을 기울이기',touch?'옆으로 끌면 돌고, 위로 밀면 빠르게, 아래로 당기면 느리게':'화살표나 WASD, 또는 마우스로 끌기. 위는 빠르게, 아래는 느리게',5200)}else if(hint===1&&s.t>16){hint=2;ban('','흰 동그라미가 닿을 자리','동그라미를 빨간 원에 맞추면 그리로 내려감',4800)}}
  $('fl').hidden=!(f&&!s.done&&s.agl<2.1&&s.my<.55);
  const e=$('st');if(joy&&Math.hypot(joy.x-joy.ox,joy.y-joy.oy)>5){e.hidden=false;e.style.transform=`translate(${joy.ox}px,${joy.oy}px)`;const dx=joy.x-joy.ox,dy=joy.y-joy.oy,k=Math.min(1,36/(Math.hypot(dx,dy)||1));e.firstElementChild.style.transform=`translate(${dx*k}px,${dy*k}px)`}else e.hidden=true}

// ── 손: 누른 자리가 막대의 가운데가 된다
const KM={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'},at=e=>{const r=$('c').getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
$('hud').addEventListener('pointerdown',e=>{if(mode!=='play'||joy||e.target.closest('button'))return;if(e.cancelable)e.preventDefault();const[x,y]=at(e);joy={id:e.pointerId,ox:x,oy:y,x,y}});
addEventListener('pointermove',e=>{if(!joy||joy.id!==e.pointerId)return;[joy.x,joy.y]=at(e);const dx=joy.x-joy.ox,dy=joy.y-joy.oy,l=Math.hypot(dx,dy);if(l>76){joy.ox=joy.x-dx/l*76;joy.oy=joy.y-dy/l*76}});
const up=e=>{if(joy&&joy.id===e.pointerId)joy=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('blur',()=>{joy=null;keys.clear()});addEventListener('contextmenu',e=>e.preventDefault());addEventListener('touchmove',e=>{if(mode==='play')e.preventDefault()},{passive:false});
addEventListener('keydown',e=>{const k=e.code;if(k==='Escape'||k==='KeyP'){if(mode==='play')pause();else if(mode==='pause')resume();else $('sheet').hidden=true;return}if(mode==='play'&&KM[k]){keys.add(KM[k]);e.preventDefault()}
  else if((k==='Space'||k==='Enter')&&!e.repeat&&(e.target===document.body)&&$('sheet').hidden){e.preventDefault();if(mode==='land')next();else if(mode==='home'||mode==='end')play()}else if(k==='KeyR'&&mode==='end'&&!document.querySelector('dialog[open]'))play()});addEventListener('keyup',e=>{if(KM[e.code])keys.delete(KM[e.code])});
function pause(){if(mode!=='play')return;mode='pause';$('pause').hidden=false;joy=null;keys.clear();A.hush(true);$('res').focus({preventScroll:true})}
function resume(){$('pause').hidden=true;mode='play';last=performance.now();A.hush(false);document.activeElement?.blur()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play')pause();else A.hush(true)}else if(mode!=='pause')A.hush(false)});
const on=(i,f)=>$(i).addEventListener('click',e=>{e.currentTarget.blur();f(e)});on('go',play);on('again',play);on('next',next);on('re2',()=>{A.hush(false);play()});on('pz',pause);on('res',resume);on('qt',()=>{A.hush(false);home()});on('toh',home);
for(const e of document.querySelectorAll('.snd'))e.addEventListener('click',()=>{db.snd=!db.snd;save();A.start();A.set(db.snd);ui();if(mode==='pause')A.hush(true)});
document.querySelector('.seg').addEventListener('click',e=>{const m=e.target.dataset.m;if(m){db.mode=m;save();ui();A.ev('ui')}});
const sheet=h=>{$('sh').innerHTML=h;$('sheet').hidden=false;$('sheet').firstElementChild.scrollTop=0};document.querySelector('.cl').addEventListener('click',()=>$('sheet').hidden=true);$('sheet').addEventListener('click',e=>{if(e.target===$('sheet'))$('sheet').hidden=true});
on('bk',()=>sheet(`<h2>겪은 바람 ${KS.filter(k=>db.seen[k]).length}/${KS.length}</h2><p>그 바람 속에서 원 안에 내려앉으면 여기에 남음.${db.near?` 지금까지 가장 가까이 앉은 것은 가운데에서 ${far(db.near)}m.`:''}</p><ul class="bk">${KS.map(k=>`<li class="${db.seen[k]?'ok':''}"><h3>${SKY[k].n}<span>${db.seen[k]?`${db.seen[k]}번 안착`:'아직'}</span></h3><p>${SKY[k].h}.</p>${FACT[k]?`<p class="f">${FACT[k]}</p>`:''}</li>`).join('')}</ul><h3>바람을 읽는 것들</h3><p>깃발과 모닥불 연기는 바람이 가는 쪽으로 눕고, 연기는 높이마다 어디로 꺾이는지도 보여 줌. 둘레를 떠다니는 노란 줄은 오르는 바람, 푸른 줄은 가라앉는 바람.</p><h3>정말로 있는 겨루기</h3><p>${SPORT}</p><ol class="src">${SRC.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ol><p class="cr">그림은 힉스필드로 만들었음. 소리는 이 쪽에서 바로 만들어 냄. 기록은 이 브라우저에만 남음.</p>`));
on('share',async()=>{const ok=run.log.filter(l=>l.ok),b=$('share'),u=location.href.split(/[?#]/)[0]+(db.mode==='day'?`#d=${today}.${Math.round(run.score)}`:`#x=${Math.round(run.score)}`),t=`사뿐히 · ${db.mode==='day'?`오늘의 하늘(${+today.slice(5,7)}/${+today.slice(8)})`:'아무 하늘'}\n${num(run.score)}점 · ${ok.length}번 안착${ok.length?` · 가장 가까이 ${far(Math.min(...ok.map(l=>l.d)))}m`:''}`,say=x=>{b.textContent=x;setTimeout(()=>b.textContent='기록 나누기',1800)};
  if(window.WWS){WWS.open({h:'기록 보내기',u,say:[['기록',t]],only:1,card:{img:'poster.webp',label:'사뿐히',big:`${num(run.score)}점`,title:db.mode==='day'?'오늘의 하늘':'아무 하늘',foot:'날씨 미니게임'}});return}
  try{if(navigator.share&&touch){await navigator.share({text:t,url:u});return}}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(t+'\n'+u);say('복사했음')}catch{sheet(`<h2>기록</h2><pre>${t}
${u}</pre>`)}});
addEventListener('resize',()=>V&&V.size());new ResizeObserver(()=>V&&V.size()).observe($('c'));

if(!V)fail('이 브라우저에서는 게임 그림(WebGL 2)을 그릴 수 없음. 다른 브라우저에서 열어 보기.');
else{document.body.classList.add('ld');V.load('art/3d/').then(()=>{document.body.classList.remove('ld');V.size();home();requestAnimationFrame(loop)}).catch(e=>{console.error(e);fail('그림을 받지 못했음. 연결을 확인하고 다시 열어 보기.')});$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();save();location.reload()})}
if(Q.has('test')){const C=await import('./core.js');window.T={V,C,db,get s(){return s},get W(){return W},get mode(){return mode},get run(){return run},play,home,finish,pause,next,bot:b=>bot=b,
  scene(k,lv,sec,seed=5,p='good'){let w=makeSite(seed,lv);for(let q=seed;q<seed+400&&k&&w.k!==k;q++)w=makeSite(q,lv);if(run)run.lv=lv;W=w;s=startFlight(W);bot=pilot(PEOPLE[p],3);V.site(W);landed=false;after=0;for(let i=0;i<sec*60&&!s.done;i++){step(s,...bot(s));s.ev.length=0}for(let i=0;i<7;i++)V.draw(s,{dt:.5,tm:i*.5,guess:true});if(run)score();return[W.k,s.agl,s.t,s.done]}}}
