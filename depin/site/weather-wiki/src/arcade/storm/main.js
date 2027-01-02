// 화면과 조작을 잇는 곳. 규칙은 core.js, 그림은 gl.js, 소리는 sound.js, 진짜 이야기는 facts.js
import{makeWorld,start,step,choose,person,PEOPLE,SKY,GEAR,MAXG,need,LT,DT,YEAR,clamp}from'./core.js';
import{makeView}from'./gl.js';import{makeSound}from'./sound.js';import{FACT,SRC}from'./facts.js';
const $=i=>document.getElementById(i),Q=new URLSearchParams(location.search),KEY='ww-arcade-storm',KS=Object.keys(SKY),GS=['shoes','coat','rain','hat','rod','umb','jar','pack','roll','baro','flask','kite','mask','lamp','glove','heart'];
const fail=m=>{$('home').hidden=true;$('err').hidden=false;$('err').firstElementChild.textContent=m};
const db=(()=>{let d={};try{d=JSON.parse(localStorage.getItem(KEY))||{}}catch{}return Object.assign({best:0,day:{},runs:0,beat:{},seen:{},sg:null,mode:'day',snd:true},d)})();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}};
const kst=()=>new Date(Date.now()+324e5).toISOString().slice(0,10),seedOf=d=>[...d].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const name=(k,b)=>b?`${SKY[k].n} + ${SKY[b].n}`:SKY[k].n,icon=k=>{const i=GS.indexOf(k);return`<i class="gi" style="background-position:${i%4/3*100}% ${(i>>2)/3*100}%"></i>`},pips=(n,a)=>`<u>${Array.from({length:MAXG},(_,i)=>`<s class="${i<n?'on':i<a?'up':''}"></s>`).join('')}</u>`;
const V=makeView($('c')),A=makeSound();let W,s,mode='home',acc=0,last=0,tm=0,bot=null,dead=0,stop=0,slow=1,frames=0,fsum=0,slowN=0,roll=false,won=0;
const today=kst();if(db.day.d!==today)db.day={d:today,best:0};
// 친구가 보낸 기록: #d=날짜.기록(오늘의 하늘) 이나 #x=기록(아무 하늘). 주소에만 있고 어디에도 저장하지 않는다
const FR=(m=>m&&{d:m[1],n:+m[2]})(location.hash.match(/^#(?:d=(\d{4}-\d\d-\d\d)|x)[.=](\d{1,7})$/)),same=FR&&FR.d===today;if(FR?.d)db.mode='day';
if(FR){const p=document.querySelector('.ttl p');p.style.textWrap='balance';p.textContent=`친구는 ${!FR.d?'':same?'오늘 하늘에서 ':`${+FR.d.slice(5,7)}월 ${+FR.d.slice(8)}일 하늘에서 `}${mmss(FR.n)} 견뎠음. ${same?'같은':FR.d?'오늘':'다른'} 하늘에서 겨루기`}
const versus=v=>{if(FR&&!!FR.d===(db.mode==='day'))$('en').textContent+=($('en').textContent?' · ':'')+(v>FR.n?`친구보다 ${mmss(v-FR.n)} 앞섬`:v<FR.n?`친구까지 ${mmss(FR.n-v)}`:'친구와 똑같음')};
const nb=()=>KS.filter(k=>db.beat[k]).length,canStart=()=>nb()>=4;

// ── 처음 화면: 뒤에서 자동 조종이 견디고 있다
function home(){mode='home';document.body.dataset.m='home';$('home').hidden=false;for(const i of['hud','end','pause','lv'])$(i).hidden=true;W=makeWorld(seedOf(today)%9999);s=start(W,Math.random()*1e9|0);s.wt=-1;const K=['thunder','gust','tornado','blizzard','fire','flood'];s.up=[K[Math.random()*K.length|0],null];bot=person({late:.1,see:1.1,slip:.02},2);for(let i=0;i<420;i++){step(s,W,...bot(s,W));s.hp=s.max;if(s.pick)choose(s,s.pick[0]);s.ev.length=0}V.reset(s);ui()}
function ui(){$('bc').textContent=`${nb()}/16`;const b=db.mode==='day'?db.day.best:db.best;$('bestl').textContent=b?`${db.mode==='day'?'오늘':'가장 오래'} ${mmss(b)}`:'첫 외출';
  for(const e of document.querySelectorAll('.seg button'))e.setAttribute('aria-checked',e.dataset.m===db.mode);
  $('sg').innerHTML=canStart()?db.sg?`${icon(db.sg)}<span>처음 챙길 것<b>${GEAR[db.sg][0]}</b></span>`:'<span>처음 챙길 것<b>고르기</b></span>':`<span>처음 챙길 것<b class="lk">재난 넷을 견디면 고를 수 있음</b></span>`;$('sg').disabled=!canStart();
  for(const e of document.querySelectorAll('.snd')){e.classList.toggle('off',!db.snd);e.setAttribute('aria-pressed',db.snd);const t=e.querySelector('b');if(t)t.textContent=db.snd?'켜짐':'꺼짐'}}

// ── 견디기
function play(){A.start();A.set(db.snd);const sd=db.mode==='day'?seedOf(today):(Math.random()*4294967296)>>>0;W=makeWorld(sd%1e6);s=start(W,sd);if(db.runs<2)s.wt=-7;if(canStart()&&db.sg){s.pick=[db.sg];choose(s,db.sg);s.ev.length=0;s.inv=0}V.reset(s);mode='play';document.body.dataset.m='play';bot=null;acc=dead=stop=0;slow=1;won=0;roll=false;joy=null;keys.clear();
  for(const i of['home','end','pause','sheet','lv'])$(i).hidden=true;$('hud').hidden=false;$('gr').innerHTML='';gear();db.runs++;$('xp').firstElementChild.style.width='0';
  if(db.runs<4)ban('','끌어서 움직이기',matchMedia('(pointer:coarse)').matches?'톡 치거나 오른쪽 아래 단추로 구르기. 구르는 동안은 다치지 않음':'화살표나 WASD 로 움직이고 스페이스로 구르기',3600)}
let banT=0;function ban(a,b,c,t=3000){const e=$('ban');e.children[0].textContent=a;e.children[1].textContent=b;e.children[2].textContent=c;e.className='on';clearTimeout(banT);banT=setTimeout(()=>e.className='',t)}
const pop=(t,c,x=s.x,y=s.y-52)=>{if(document.hidden)return;const e=document.createElement('b'),[px,py]=V.toScreen(x,y);e.textContent=t;e.className=c;e.style.left=clamp(px,50,V.cw-50)+'px';e.style.top=Math.max(100,py)+'px';$('pops').append(e);setTimeout(()=>e.remove(),1100)};
const buzz=p=>{try{navigator.vibrate&&db.snd&&navigator.vibrate(p)}catch{}},shake=v=>{if(!still)V.shake=Math.max(V.shake,v)};
const gear=()=>$('gr').innerHTML=GS.filter(k=>s.g[k]).map(k=>`<span>${icon(k)}${pips(s.g[k])}</span>`).join('');
const R=()=>Math.random()-.5,burst=(x,y,n,v,c,r,o)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,q=v*(.4+Math.random()*.8);V.spark(x,y,Math.cos(a)*q,Math.sin(a)*q*.7-(o?.up||0),.3+Math.random()*.4,c,r*(.6+Math.random()*.8),o)}};
function events(){const on=mode==='play';for(const[n,a,b,c,d]of s.ev){const q=Math.max(0,1-(d??0)/420);
  if(n==='bolt'){V.bolt(a,b);V.fl=still?.12:Math.max(V.fl,.34*q);shake(7*q);burst(a,b,16,190,[1,.95,.65],2,{z:1,up:40,g:260});burst(a,b,6,40,[.5,.45,.4],9,{sm:1});if(on)A.ev('bolt',d)}
  else if(n==='hail'){burst(a,b,c?8:4,c?110:70,[.94,.98,1],c?2.4:1.6,{g:240,up:50});if(c)shake(2.4*q);if(on&&(c||Math.random()<.5))A.ev('hail',c,d)}
  else if(n==='leaf')burst(a,b-30,5,60,[.45,.64,.28],3,{leaf:1});
  else if(n==='tree'){V.fall(a,b);burst(a,b-30,22,120,[.45,.64,.28],4,{leaf:1,g:80});shake(4);if(on)A.ev('tree')}
  else if(n==='crack'){burst(a,b,c?12:7,110,[.66,.5,.32],2.4,{g:200,up:40});if(on)A.ev('thud')}
  else if(n==='crackopen'){shake(5);if(on)A.ev('quake')}
  else if(n==='slide'||n==='rumble'){shake(n==='slide'?9:3);if(on)A.ev(n)}
  if(!on)continue;
  if(n==='wave0'){ban(s.year>1?`${s.year}년째`:c?`${c+1}번째 재난`:'첫 재난',name(a,b),b?'두 가지가 함께 옴':SKY[a].h,3800);A.ev('wave',a);$('st').hidden=true;buzz(20)}
  else if(n==='calm'){const nw=[a,b].filter(k=>k&&!db.beat[k]);for(const k of[a,b])if(k)db.beat[k]=(db.beat[k]||0)+1;save();won++;A.ev('calm');const[u,v]=s.up;ban(nw.length?`${nw.map(k=>SKY[k].n).join(' · ')} 처음 견딤`:a==='typhoon'?'한 해를 견뎌 냄':'견뎌 냄',`다음은 ${name(u,v)}`,v?'두 가지가 함께 옴':SKY[u].h,LT*1000-300)}
  else if(n==='hurt'){V.hit=1;shake(6);stop=.07;pop(`-${Math.round(a)}`,'l');burst(s.x,s.y-20,8,130,[1,.5,.4],2.2,{});A.ev('hurt');buzz([30,20,40]);$('hp').classList.remove('hit');void $('hp').offsetWidth;$('hp').classList.add('hit')}
  else if(n==='block'){pop('우산이 막음','n');burst(s.x,s.y-20,12,120,[.5,.72,1],2.4,{});A.ev('block');stop=.05}
  else if(n==='near'){pop('아슬아슬','p');A.ev('near')}
  else if(n==='roll'){A.ev('roll');burst(s.x,s.y+6,6,50,s.depth>.3?[1,1,1]:[.8,.74,.56],6,{sm:1})}
  else if(n==='get'){A.ev('get',a);$('xp').firstElementChild.style.width=Math.min(100,a*100)+'%'}
  else if(n==='level'){level();A.ev('level')}
  else if(n==='tea'||n==='water'){pop(n==='tea'?'따뜻함':'시원함','g');A.ev('tea');burst(s.x,s.y-20,10,70,[1,.9,.6],2.4,{up:40})}
  else if(n==='lamp'){pop('안개가 걷힘','g');A.ev('tea')}
  else if(n==='puff'){ban('','흙바람이 몰려옴','멈춰서 숨 참기',1200);A.ev('puff')}
  else if(n==='gustwall')A.ev('gustwall');else if(n==='safe'){pop('높은 곳이라 살았음','g');A.ev('calm')}
  else if(n==='tsunami'){ban('','물이 빠짐','깃발 꽂힌 높은 곳으로',2600);A.ev('tsunami')}
  else if(n==='wave')A.ev('surge',b);else if(n==='ping')A.ev('ping');else if(n==='blaze')A.ev('blaze');else if(n==='shift')A.ev('gustwall');
  else if(n==='over'){A.ev('over');shake(10);stop=.25}}s.ev.length=0}
// ── 장비 고르기
function level(){mode='pick';$('ban').className='';document.body.dataset.m='pick';joy=null;keys.clear();$('lv').hidden=false;$('cards').innerHTML=s.pick.map((k,i)=>`<button data-k="${k}"><kbd>${i+1}</kbd>${icon(k)}<div><b>${GEAR[k][0]}</b><span>${GEAR[k][1]}</span>${pips(s.g[k]||0,(s.g[k]||0)+1)}</div></button>`).join('');lvT=performance.now()}
let lvT=0;function take(k){if(mode!=='pick'||performance.now()-lvT<320||!s.pick?.includes(k))return;choose(s,k);db.seen[k]=1;$('lv').hidden=true;mode='play';document.body.dataset.m='play';last=performance.now();A.ev('take');gear();pop(GEAR[k][0],'g');$('xp').firstElementChild.style.width=s.xp/need(s.lv)*100+'%'}
$('cards').addEventListener('click',e=>{const b=e.target.closest('button');if(b)take(b.dataset.k)});

// ── 끝
const TIP=w=>{const t={'벼락':'thunder','물을 타고 온 벼락':'thunder','날아온 것':s.kind==='tornado'||s.kind==='typhoon'?s.kind:'gust','우박':'hail','추위':s.kind==='cold'?'cold':'blizzard','눈덩이':'blizzard','회오리':'tornado','더위':'heat','들불':'fire','연기':'fire','큰물':'flood','서릿바람':'cold','얼음 조각':s.kind==='icerain'?'icerain':'cold','부러진 가지':'icerain','얼음비':'icerain','태풍의 벽':'typhoon','황사':'dust','굴러온 덤불':s.kind==='tsunami'?'tsunami':'dust','통나무':'fog','갈라진 땅':'drought','목마름':'drought','산사태':'slide','굴러온 돌':'slide','쓰나미':'tsunami'}[w];return t||'thunder'};
function finish(){mode='end';document.body.dataset.m='end';$('hud').hidden=true;const d=s.t,daily=db.mode==='day',prev=daily?db.day.best:db.best,best=d>prev;if(d>db.best)db.best=d;if(daily&&best)db.day.best=d;save();const k=TIP(s.why);
  $('ek').textContent=daily?`오늘의 하늘 · ${+today.slice(5,7)}월 ${+today.slice(8)}일`:'아무 하늘';$('ed').textContent=mmss(d);$('en').textContent=best?prev?`${mmss(d-prev)} 더 견뎠음`:'첫 기록':`기록까지 ${mmss(prev-d)}`;versus(Math.floor(s.t));$('en').className=best?'nb':'';
  $('ew').innerHTML=`<b>${s.why}</b>에 쓰러짐. ${SKY[k].h}.`;$('er').innerHTML=s.log.map(([a,b,o])=>`<li class="${o?'ok':''}">${name(a,b)}</li>`).join('');$('eg').innerHTML=GS.filter(g=>s.g[g]).map(g=>`<span>${icon(g)}${pips(s.g[g])}</span>`).join('');$('end').hidden=false;if(best)A.ev('level')}

// ── 시간이 흐르는 곳
const dirs=()=>{let x=0,y=0;if(keys.size){x=(keys.has('r')?1:0)-(keys.has('l')?1:0);y=(keys.has('d')?1:0)-(keys.has('u')?1:0);const l=Math.hypot(x,y)||1;return[x/l,y/l]}
  if(joy){if(joy.mouse){const[px,py]=V.toScreen(s.x,s.y-12),dx=joy.x-px,dy=joy.y-py,l=Math.hypot(dx,dy);return l<14?[0,0]:[dx/l,dy/l]}const dx=joy.x-joy.ox,dy=joy.y-joy.oy,l=Math.hypot(dx,dy);return l<7?[0,0]:[dx/l*Math.min(1,l/30),dy/l*Math.min(1,l/30)]}return[0,0]};
function loop(t){requestAnimationFrame(loop);if(!V.ready||document.hidden)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(dt>0&&dt<.05){fsum+=dt;if(++frames>=50){const f=fsum/frames;if(f>.0215&&V.q>.5){if(++slowN>1){V.q=Math.max(.5,V.q-.15);V.size();slowN=0}}else slowN=0;frames=fsum=0}}
  const run=mode==='play'||mode==='home'||mode==='end';if(run){tm+=dt;if(stop>0)stop-=dt;else{acc+=dt;let n=0;while(acc>=DT&&n++<5){acc-=DT;
      if(mode==='home'||bot){const a=bot(s,W);if(mode==='home'){s.hp=s.max;if(s.pick)choose(s,s.pick[0])}step(s,W,...a)}else if(mode==='play'){const[x,y]=dirs();step(s,W,x,y,roll);roll=false}
      if(mode==='play'&&!s.over){const g=s.log[s.log.length-1];if(s.kind&&(!g||g[3]!==s.wave))s.log.push([s.kind,s.sub,0,s.wave]);else if(!s.kind&&g)g[2]=1}
      events();if(mode==='pick')break}if(n>5)acc=0}
    if(s.over&&mode==='play'){dead+=dt;if(dead>1.25)finish()}}
  V.draw(W,s,{dt:run&&stop<=0?dt:dt*.1,tm,still,dead});
  if(mode==='play')hud();A.frame(s,mode==='play'&&!s.over,dt)}
let hv='';function hud(){$('tm').textContent=mmss(s.t);const b=db.mode==='day'?db.day.best:db.best,g=$('goal');g.textContent=b?(s.t<b?`기록 ${mmss(b)}`:'새 기록'):'';g.className=b&&s.t>=b?'nb':'';$('hp').firstElementChild.style.width=s.hp/s.max*100+'%';$('hp').style.width=Math.round(s.max*1.25)+'px';$('hp').className=($('hp').className.includes('hit')?'hit ':'')+(s.hp<s.max*.35?'low':'');
  const w=$('wv'),k=s.kind?name(s.kind,s.sub):s.up?`곧 ${name(...s.up)}`:'';if(k!==hv)w.firstElementChild.textContent=hv=k;w.lastElementChild.firstElementChild.style.width=(s.kind?100-clamp(s.wt/s.long,0,1)*100:clamp(1+s.wt/LT,0,1)*100)+'%';$('rl').style.setProperty('--p',100-clamp(s.cd/2.1,0,1)*100);$('rl').classList.toggle('no',s.cd>0);
  const e=$('st');if(joy&&!joy.mouse&&Math.hypot(joy.x-joy.ox,joy.y-joy.oy)>7){e.hidden=false;e.style.transform=`translate(${joy.ox}px,${joy.oy}px)`;const dx=joy.x-joy.ox,dy=joy.y-joy.oy,l=Math.hypot(dx,dy)||1,m=Math.min(l,34);e.firstElementChild.style.transform=`translate(${dx/l*m}px,${dy/l*m}px)`}else e.hidden=true}

// ── 손: 끌면 움직이고, 톡 치면 구른다. 둘째 손가락이 닿아도 구른다
let joy=null;const keys=new Set,KM={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
const H=$('hud'),at=e=>{const r=$('c').getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const down=e=>{if(mode!=='play'||e.target.closest('button'))return;if(e.cancelable)e.preventDefault();const[x,y]=at(e);if(joy){roll=true;return}joy={id:e.pointerId,ox:x,oy:y,x,y,t:performance.now(),far:0,mouse:e.pointerType==='mouse'}};
H.addEventListener('pointerdown',down);addEventListener('pointermove',e=>{if(!joy||joy.id!==e.pointerId)return;const[x,y]=at(e);joy.x=x;joy.y=y;const dx=x-joy.ox,dy=y-joy.oy,l=Math.hypot(dx,dy);joy.far=Math.max(joy.far,l);if(l>58){joy.ox=x-dx/l*58;joy.oy=y-dy/l*58}});
const up=e=>{if(joy&&joy.id===e.pointerId){if(mode==='play'&&joy.far<12&&performance.now()-joy.t<230)roll=true;joy=null}};addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('blur',()=>{joy=null;keys.clear()});
$('rl').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(mode==='play')roll=true});
addEventListener('contextmenu',e=>e.preventDefault());addEventListener('touchmove',e=>{if(mode==='play')e.preventDefault()},{passive:false});
addEventListener('keydown',e=>{const k=e.code;if(k==='Escape'||k==='KeyP'){if(mode==='play')pause();else if(mode==='pause')resume();else $('sheet').hidden=true;return}
  if(mode==='pick'){const i='123'.indexOf(e.key);if(i>=0&&e.key&&s.pick[i])take(s.pick[i]);return}
  if(mode==='play'){if(KM[k]){keys.add(KM[k]);e.preventDefault()}else if((k==='Space'||k.startsWith('Shift'))&&!e.repeat){roll=true;e.preventDefault()}}
  else if(k==='Space'&&!e.repeat&&e.target===document.body&&(mode==='home'||mode==='end')&&$('sheet').hidden){e.preventDefault();play()}else if(k==='KeyR'&&mode==='end')play()});
addEventListener('keyup',e=>{if(KM[e.code])keys.delete(KM[e.code])});
function pause(){if(mode!=='play'||s.over)return;mode='pause';$('pause').hidden=false;joy=null;keys.clear();A.hush(true);$('res').focus({preventScroll:true})}
function resume(){$('pause').hidden=true;mode='play';last=performance.now();A.hush(false);document.activeElement?.blur()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play')pause();else A.hush(true)}else if(mode!=='pause')A.hush(false)});
const on=(i,f)=>$(i).addEventListener('click',e=>{e.currentTarget.blur();f(e)});
on('go',play);on('again',play);on('re2',()=>{A.hush(false);play()});on('pz',pause);on('res',resume);on('qt',()=>{A.hush(false);home()});on('toh',home);
for(const e of document.querySelectorAll('.snd'))e.addEventListener('click',()=>{db.snd=!db.snd;save();A.start();A.set(db.snd);ui();if(mode==='pause')A.hush(true)});
document.querySelector('.seg').addEventListener('click',e=>{const m=e.target.dataset.m;if(m){db.mode=m;save();ui();A.ev('ui')}});
const sheet=h=>{$('sh').innerHTML=h;$('sheet').hidden=false;$('sheet').firstElementChild.scrollTop=0};document.querySelector('.cl').addEventListener('click',()=>$('sheet').hidden=true);$('sheet').addEventListener('click',e=>{if(e.target===$('sheet'))$('sheet').hidden=true});
on('sg',()=>{sheet(`<h2>처음 챙길 것</h2><p>한 번이라도 골라 본 장비를 하나 들고 나갈 수 있음.</p><div class="gl">${GS.map(k=>`<button data-g="${k}"${db.seen[k]?'':' disabled'} aria-pressed="${db.sg===k}">${icon(k)}<b>${db.seen[k]?GEAR[k][0]:'아직 모름'}</b></button>`).join('')}</div>`)});
$('sh').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b){db.sg=db.sg===b.dataset.g?null:b.dataset.g;save();ui();$('sheet').hidden=true;A.ev('ui')}});
on('bk',()=>sheet(`<h2>견딘 재난 ${nb()}/16</h2><p>재난 하나를 끝까지 견디면 여기에 남음. 아래에는 게임에서 견디는 법과 정말은 어떤지를 적었음.</p><ul class="bk">${KS.map(k=>`<li class="${db.beat[k]?'ok':''}"><h3>${SKY[k].n}<span>${db.beat[k]?`${db.beat[k]}번 견딤`:'아직'}</span></h3><p>${SKY[k].h}.</p>${FACT[k]?`<p class="f">${FACT[k]}</p>`:''}</li>`).join('')}</ul><h3>게임이라서 다른 것</h3><p>실제 재난에서는 밖에서 견디는 것보다 미리 튼튼한 건물로 들어가는 것이 먼저다. 불길을 굴러서 넘거나 벼락 가까이 가는 일은 게임에서만 된다.</p><ol class="src">${SRC.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ol><p class="cr">그림은 힉스필드로 만들었음. 소리는 이 쪽에서 바로 만들어 냄. 기록은 이 브라우저에만 남음.</p>`));
on('share',async()=>{const t=`하늘이 무너져도 · ${db.mode==='day'?`오늘의 하늘(${+today.slice(5,7)}/${+today.slice(8)})`:'아무 하늘'}\n${mmss(s.t)} 견딤 · ${s.log.filter(l=>l[2]).map(l=>name(l[0],l[1])).join(', ')||'첫 재난에서'} · ${s.why}에 쓰러짐`,b=$('share'),u=location.href.split(/[?#]/)[0]+(db.mode==='day'?`#d=${today}.${Math.floor(s.t)}`:`#x=${Math.floor(s.t)}`);const say=x=>{b.textContent=x;setTimeout(()=>b.textContent='기록 나누기',1800)};
  if(window.WWS){WWS.open({h:'기록 보내기',u,say:[['기록',t]],only:1,card:{img:'poster.webp',label:'하늘이 무너져도',big:mmss(s.t),title:db.mode==='day'?'오늘의 하늘':'아무 하늘',foot:'날씨 미니게임'}});return}
  try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({text:t,url:u});return}}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(t+'\n'+u);say('복사했음')}catch{sheet(`<h2>기록</h2><pre>${t}
${u}</pre>`)}});
addEventListener('resize',()=>V&&V.size());new ResizeObserver(()=>V&&V.size()).observe($('c'));

if(!V)fail('이 브라우저에서는 게임 그림(WebGL 2)을 그릴 수 없음. 다른 브라우저에서 열어 보기.');
else{document.body.classList.add('ld');V.load('art/').then(()=>{document.body.classList.remove('ld');V.size();home();requestAnimationFrame(loop)}).catch(e=>{console.error(e);fail('그림을 받지 못했음. 연결을 확인하고 다시 열어 보기.')});
  $('c').addEventListener('webglcontextlost',e=>{e.preventDefault();save();location.reload()})}
// 점검용(주소 끝 ?test): 화면 찍기와 자동 조종
if(Q.has('test')){const C=await import('./core.js');window.T={V,C,db,get s(){return s},get W(){return W},get mode(){return mode},play,home,finish,pause,level,take,bot:b=>bot=b,
  scene(k,sub,sec,seed=5,p='good'){W=makeWorld(seed);s=start(W);const b=person(PEOPLE[p],3);s.up=[k,sub||null];s.lvl=1;s.wt=-.1;s.wave=5;V.reset(s);for(const q of['dd','dh','ea','le','cold','hot','dr','dc'])V[q]=undefined;s.water={thunder:.5,flood:.35,cold:.7,icerain:.3}[k]||0;if(k==='cold')s.ice=.6;const o=mode;mode='test';for(let i=0;i<sec*60;i++){step(s,W,...b(s,W));s.hp=s.max;s.over=false;if(s.pick)choose(s,s.pick[0]);if(i>sec*60-300){if(i>sec*60-7)events();if(i%4===0)V.draw(W,s,{dt:4/60,tm:i/60,still})}s.ev.length=0}tm=sec;mode=o;bot=b;s.log=[];acc=0}}}
