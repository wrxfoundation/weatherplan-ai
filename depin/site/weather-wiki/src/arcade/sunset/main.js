// 화면과 조작을 잇는 곳. 규칙은 core.js, 그림은 view.js, 소리는 sound.js
import{makeWorld,start,step,pilot,air,DT,LEG,clamp}from'./core.js';
import{makeView}from'./view.js';import{palette}from'./pal.js';import{makeSound}from'./sound.js';
const $=i=>document.getElementById(i),Q=new URLSearchParams(location.search),KEY='ww-arcade-sunset';
const fail=m=>{$('home').hidden=true;$('err').hidden=false;$('err').firstElementChild.textContent=m};
const db=(()=>{let d={};try{d=JSON.parse(localStorage.getItem(KEY))||{}}catch{}return Object.assign({best:0,day:{},runs:0,done:[],wing:'glider',mode:'day',snd:true,coach:0},d)})();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}};
const kst=()=>new Date(Date.now()+324e5).toISOString().slice(0,10),seedOf=d=>[...d].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
const num=n=>Math.floor(n).toLocaleString('ko-KR'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const NAME={field:'들판',ridge:'산',shower:'소나기',storm:'뇌우',sea:'바다',wave:'산 너머'};
const HINT={field:'뭉게구름 밑에는 오르는 바람이 있음',ridge:'오르막에서 들고, 마루를 넘으면 숙이기',shower:'빗줄기는 숙여서 뚫고, 빠져나오며 들기',storm:'빛이 내려온 자리에 벼락이 떨어짐',sea:'물결 가까이 붙어 물결대로 오르내리기',wave:'크고 느린 바람 물결. 길게 숙이고 길게 들기'};
const WN={glider:['활공기','고르게 잘 낢'],albatross:['앨버트로스','느긋하지만 멀리 감'],swift:['칼새','빠르고 날카롭게 돎']},NEED={glider:0,albatross:4,swift:8};
// 임무: [이름, 이번 비행이 채웠나]
const TASKS=[['바람결 3번 잇기',s=>s.best>=3],['1,500m 날기',s=>s.x>=1500],['땅에 닿을 듯 말 듯 2초 날기',s=>s.skim>=2],['소나기 마을까지 가기',s=>s.x>=LEG*2],['기러기와 나란히 3초',s=>s.draftT>=3],
 ['한 비행에 소나기 셋 뚫기',s=>s.rainN>=3],['바람결 8번 잇기',s=>s.best>=8],['뇌운을 타고 높이 250m',s=>s.maxY>=250],['벼락 맞지 않고 뇌우 지나기',s=>s.x>=LEG*4&&!s.hit],['시속 230km로 내리꽂기',s=>s.maxV>=64],
 ['바다를 건너기',s=>s.x>=LEG*5],['6,000m 날기',s=>s.x>=6000],['진 해를 다시 따라잡기',s=>s.dawn>0],['바람결 15번 잇기',s=>s.best>=15],['10,000m 날기',s=>s.x>=10000]];
const active=()=>TASKS.map((t,i)=>i).filter(i=>!db.done.includes(i)).slice(0,3);

const V=makeView($('c')),A=makeSound();let frz=false;let W,s,mode='home',hold=false,acc=0,last=0,tm=0,ap=null,ghost=null,rec=null,slow=1,deadT=0,slowN=0,frames=0,fsum=0,ctl=null,kind='field';
const today=kst();if(db.day.d!==today)db.day={d:today,best:0,path:null};
// 친구가 보낸 기록: #d=날짜.기록(오늘의 하늘) 이나 #x=기록(아무 하늘). 주소에만 있고 어디에도 저장하지 않는다
const FR=(m=>m&&{d:m[1],n:+m[2]})(location.hash.match(/^#(?:d=(\d{4}-\d\d-\d\d)|x)[.=](\d{1,7})$/)),same=FR&&FR.d===today;if(FR?.d)db.mode='day';
if(FR){const p=document.querySelector('.ttl p');p.style.textWrap='balance';p.textContent=`친구는 ${!FR.d?'':same?'오늘 하늘에서 ':`${+FR.d.slice(5,7)}월 ${+FR.d.slice(8)}일 하늘에서 `}${num(FR.n)}m 날았음. ${same?'같은':FR.d?'오늘':'다른'} 하늘에서 겨루기`}
const versus=v=>{if(FR&&!!FR.d===(db.mode==='day'))$('en').textContent+=($('en').textContent?' · ':'')+(v>FR.n?`친구보다 ${num(v-FR.n)}m 앞섬`:v<FR.n?`친구까지 ${num(FR.n-v)}m`:'친구와 똑같음')};
const world=()=>makeWorld(db.mode==='day'?seedOf(today):(Math.random()*4294967296)>>>0);

// ── 처음 화면
function home(){mode='home';document.body.dataset.m='home';$('home').hidden=false;$('hud').hidden=$('end').hidden=$('pause').hidden=true;W=makeWorld(seedOf(today));s=start(W);ap=pilot(.08,-.35,3);hold=false;ghost=null;V.reset(s);ui()}
function ui(){const n=db.done.length;$('mc').textContent=`${n}/${TASKS.length}`;const b=db.mode==='day'?db.day.best:db.best;$('bestl').textContent=b?`${db.mode==='day'?'오늘':'가장 멀리'} ${num(b)}m`:'첫 비행';
  for(const e of document.querySelectorAll('.seg button'))e.setAttribute('aria-checked',e.dataset.m===db.mode);
  $('wings').innerHTML=Object.keys(WN).map(k=>{const lock=n<NEED[k];return`<button role="radio" data-w="${k}" aria-checked="${db.wing===k}"${lock?' disabled':''}><svg viewBox="0 0 48 22" aria-hidden="true">${ICON[k]}</svg><b>${WN[k][0]}</b><span>${lock?`임무 ${NEED[k]}개를 마치면`:WN[k][1]}</span></button>`}).join('');
  for(const e of document.querySelectorAll('.snd')){e.classList.toggle('off',!db.snd);e.setAttribute('aria-pressed',db.snd);const t=e.querySelector('b');if(t)t.textContent=db.snd?'켜짐':'꺼짐'}}
const ICON={glider:'<path d="M2 9.5 24 7l22 2.5-22 2z"/><path d="M24 3v15M20.5 18h7"/>',albatross:'<path d="M1 12C8 6 15 6.5 24 9c9-2.5 16-3 23 3-8-3-14-2-23 1.5C15 10 9 9 1 12z"/><path d="M24 7v11"/>',swift:'<path d="M5 17C9 9 16 6 24 8c8-2 15 1 19 9-6-5-12-6-19-3-7-3-13-2-19 3z"/><path d="m21 20 3-6 3 6"/>'};

// ── 날기
function play(){A.start();A.set(db.snd);W=world();s=start(W,db.wing);V.reset(s);mode='play';document.body.dataset.m='play';ap=null;acc=0;deadT=0;slow=1;rec=[];ghost=db.mode==='day'&&db.day.path?{p:db.day.path,x:0,y:0,a:0}:null;
  $('home').hidden=$('end').hidden=$('pause').hidden=$('sheet').hidden=true;$('hud').hidden=false;$('dist').textContent='0';ctl={n:db.coach,seen:0,t:0,on:null};hold=false;leg('field',true);db.runs++}
let legT=0;function leg(k,first){kind=k;const e=$('leg');e.children[0].textContent=NAME[k];e.children[1].textContent=first&&db.runs<3?'해보다 늦으면 밤이 오고 바람이 잠잠해짐':HINT[k];e.className='on';clearTimeout(legT);legT=setTimeout(()=>e.className='',first?3200:3600)}
const pop=(t,c,x=s.x,y=s.y+15)=>{if(document.hidden)return;const e=document.createElement('b'),[px,py]=V.toScreen(x,y);e.textContent=t;e.className=c;e.style.left=clamp(px,60,V.cw-60)+'px';e.style.top=Math.max(90,py)+'px';$('pops').append(e);setTimeout(()=>e.remove(),1100)};
const buzz=p=>{try{navigator.vibrate&&db.snd&&navigator.vibrate(p)}catch{}};
function events(){for(const[n,a,b,c]of s.ev){if(mode==='home')continue;
  if(n==='ride'){if(a===2){A.ev('perfect',b);pop(b>1?`딱 맞음 ×${b}`:'딱 맞음',b>=3?'p g':'p');buzz(b>=3?18:10);for(let i=0;i<8+Math.min(b,10)*2;i++){const q=Math.random()*6.28,r=10+Math.random()*26;V.spark(s.x,s.y,Math.cos(q)*r+s.v*.5,Math.sin(q)*r,.5+Math.random()*.5,[1,.86,.5],.5+Math.random()*.7,18)}if(b===3)pop('바람을 탔다','t',s.x,s.y+34);if(b===9)pop('바람이 되었다','t',s.x,s.y+34)}else if(a===1){A.ev('good');pop('좋음','n')}}
  else if(n==='lost'&&a>=3){A.ev('lost');pop('바람을 놓침','l')}
  else if(n==='leg'){leg(b);A.ev('leg',b)}
  else if(n==='charge')A.ev('charge');
  else if(n==='bolt'){A.ev('bolt',a);if(a<150){V.fl=still?.06:.3*(1-a/170);V.shake=still?0:5*(1-a/150)}}
  else if(n==='hit'){pop('벼락!','l');buzz([40,30,60]);for(let i=0;i<22;i++)V.spark(s.x,s.y,(Math.random()-.5)*90,(Math.random()-.5)*90,.4+Math.random()*.4,[.85,.85,1],.8,0)}
  else if(n==='touch'){A.ev('touch',a,b);if(a>4){V.shake=still?0:Math.min(4,a*.16);buzz(Math.min(30,a*1.5))}for(let i=0;i<(b?16:7)*(a>3?1:.4);i++)V.spark(s.x-3,s.y-2,-4-Math.random()*16+s.v*.25,8+Math.random()*(b?26:14),.5+Math.random()*.4,b?[1,1,1]:[.86,.8,.62],.5+Math.random()*.6,46)}
  else if(n==='rainin')A.ev('rainin');else if(n==='rainout')pop('비를 뚫었다','n');
  else if(n==='geese'){A.ev('geese');pop('기러기 바람','n')}
  else if(n==='night'){A.ev('night');const e=$('leg');e.children[0].textContent='해가 졌다';e.children[1].textContent='따라잡으면 다시 떠오름';e.className='on';clearTimeout(legT);legT=setTimeout(()=>e.className='',3000)}
  else if(n==='dawn'){A.ev('dawn');pop('해가 다시 떴다','t')}
  else if(n==='land')A.ev('land')}s.ev.length=0}
// 처음 몇 번은 바람이 바뀌는 자리에서 시간을 늦추고 손을 알려 준다
function coach(dt){const e=$('coach'),c=ctl;if(c.n>=6||s.x>1400){e.hidden=true;slow+=(1-slow)*.2;return}
  const w=air(W,s.x+s.v*.12,s.y,s.t),alt=s.y-W.h(s.x,s.t);let want=null;if(w<-3&&alt>38&&!hold)want='down';else if(w>3.5&&hold)want='up';
  if(want&&s.t>1.2){if(c.on!==want){c.on=want;c.t=0;e.hidden=false;e.className=want;e.children[1].textContent=want==='down'?'꾹 누르기':'손 떼기';e.children[2].textContent=want==='down'?'내려가는 바람은 숙여서 빨리 지나감':'올라가는 바람에서 들면 힘을 얻음'}c.t+=dt;slow+=((c.t<2.2?.12:1)-slow)*.35}
  else{if(c.on){c.n++;db.coach=c.n;c.on=null;e.hidden=true}slow+=(1-slow)*.25}}

// ── 내려앉은 뒤
function finish(){mode='end';document.body.dataset.m='end';$('hud').hidden=true;$('coach').hidden=true;const d=s.x,daily=db.mode==='day',prev=daily?db.day.best:db.best,nb=d>prev;
  const act=active(),got=act.filter(i=>TASKS[i][1](s)),n0=db.done.length;db.done.push(...got);const un=Object.keys(NEED).filter(k=>n0<NEED[k]&&db.done.length>=NEED[k]);
  if(d>db.best)db.best=d;if(daily&&nb){db.day.best=d;db.day.path=rec.filter((_,i)=>i%2===0).map(p=>[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10,Math.round(p[2]*100)/100])}save();
  $('ek').textContent=daily?`오늘의 하늘 · ${+today.slice(5,7)}월 ${+today.slice(8)}일`:'아무 하늘';$('en').textContent=nb?(prev?`${num(d-prev)}m 더 멀리 갔음`:'첫 기록'):`${num(prev-d)}m 모자람`;versus(Math.floor(s.x));$('en').className=nb?'nb':'';
  $('es').innerHTML=[['난 시간',`${Math.floor(s.t/60)}분 ${Math.floor(s.t%60)}초`],['바람결',`${s.best}번`],['딱 맞음',`${s.perfect}/${s.lift}`],['가장 빠르게',`${Math.round(s.maxV*3.6)}km/h`]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('em').innerHTML=act.map(i=>`<li class="${got.includes(i)?'ok':''}"><i></i>${TASKS[i][0]}</li>`).join('')+un.map(k=>`<li class="un"><i></i>새 날개 「${WN[k][0]}」를 얻었음</li>`).join('');
  $('end').hidden=false;baro();let t0=performance.now();const cnt=t=>{const k=Math.min(1,(t-t0)/900);$('ed').textContent=num(d*(1-(1-k)**3));if(k<1&&mode==='end')requestAnimationFrame(cnt)};still?$('ed').textContent=num(d):requestAnimationFrame(cnt);if(nb||got.length)A.ev('best')}
// 난 높이를 하늘빛 위에 그린다
function baro(){const c=$('bar'),g=c.getContext('2d'),w=c.width,h=c.height,n=rec.length;g.clearRect(0,0,w,h);if(n<3)return;const X=i=>rec[i][0]/rec[n-1][0]*w,top=Math.max(180,...rec.map(r=>r[1]))+15,Y=y=>h-6-(y+22)/(top+22)*(h-16);
  const sky=g.createLinearGradient(0,0,w,0);for(let i=0;i<=8;i++){const p=palette(Math.max(-.25,rec[Math.min(n-1,(n-1)*i/8|0)][3]));const f=c=>`rgb(${c.map(v=>v*255|0)})`;sky.addColorStop(i/8,f(p[0].map((v,k)=>v*.55+p[1][k]*.45)))}g.fillStyle=sky;g.fillRect(0,0,w,h);
  g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=3)g.lineTo(x,Y(W.h(x/w*rec[n-1][0],0)));g.lineTo(w,h);g.fillStyle='rgba(14,40,62,.72)';g.fill();
  g.beginPath();rec.forEach((r,i)=>g.lineTo(X(i),Y(r[1])));g.strokeStyle='rgba(255,255,255,.96)';g.lineWidth=4;g.lineJoin='round';g.stroke();g.font='700 23px "Pretendard Variable",Pretendard,sans-serif';g.fillStyle='rgba(255,255,255,.95)';g.shadowColor='rgba(0,20,40,.8)';g.shadowBlur=5;
  const L=Math.floor(rec[n-1][0]/LEG);for(let i=0;i<=L;i++){const x=i*LEG/rec[n-1][0]*w,x1=Math.min(w,(i+1)*LEG/rec[n-1][0]*w);if(i){g.fillRect(x,0,1,h)}if(x1-x>60)g.fillText(NAME[W.leg(i).k],x+10,30)}g.shadowBlur=0}

// ── 시간이 흐르는 곳
function loop(t){requestAnimationFrame(loop);if(!V.ready||document.hidden||frz)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;const pause=mode==='pause';
  // 느린 기기에서는 그림의 해상도를 낮춘다
  if(dt>0&&dt<.05){fsum+=dt;if(++frames>=50){const f=fsum/frames;if(f>.0215&&V.q>.5){if(++slowN>1){V.q=Math.max(.5,V.q-.15);V.size();slowN=0}}else slowN=0;frames=fsum=0}}
  if(!pause){tm+=dt;if(mode==='play'&&!s.over)coach(dt);else slow=1;acc+=dt*slow;let n=0;
    while(acc>=DT&&n++<12){acc-=DT;if(!s.over){step(s,W,mode==='home'?(s.y>210?0:ap(s,W)):ctl.b?ctl.b(s,W):hold);if(mode==='home'){s.sx=Math.max(s.sx,s.x-640);if(s.day<.45)s.sx=s.x-640*.45;if(s.x>LEG*6)s.over=true}
        if(mode==='play'&&Math.floor(s.t*10)>rec.length-1)rec.push([s.x,s.y,s.a,s.raw])}
      else if(mode==='play'){deadT+=DT;s.v*=.97;s.x+=s.v*DT*.6;s.y=W.h(s.x,s.t)+2.2;s.a*=.95;s.t+=DT;if(deadT>1.5){finish();break}}else if(mode==='home'){home();break}else{s.t+=DT}}
    events()}
  if(ghost){const i=s.t*5,k=Math.floor(i),a=ghost.p[k],b=ghost.p[k+1];if(a&&b){const q=i-k;ghost.x=a[0]+(b[0]-a[0])*q;ghost.y=a[1]+(b[1]-a[1])*q;ghost.a=a[2]+(b[2]-a[2])*q}else ghost.x=-1e4}
  V.draw(W,s,{dt:dt*slow,tm,still,pause,ghost:mode==='play'?ghost:null,skin:s.name});
  if(mode==='play'){$('dist').textContent=num(s.x);const b=db.mode==='day'?db.day.best:db.best,g=$('goal');g.textContent=b?(s.x<b?`기록까지 ${num(b-s.x)}m`:'새 기록'):'';g.className=b&&s.x>=b?'nb':'';document.body.classList.toggle('dark',s.raw<.16)}
  A.frame(s,mode==='play'&&!s.over,kind)}

// ── 누르기
const press=v=>e=>{if(mode!=='play')return;if(e.cancelable)e.preventDefault();hold=v};
$('c').addEventListener('pointerdown',press(true));$('hud').addEventListener('pointerdown',e=>{if(!e.target.closest('button'))press(true)(e)});for(const n of['pointerup','pointercancel','blur'])addEventListener(n,press(false));
addEventListener('contextmenu',e=>e.preventDefault());addEventListener('touchmove',e=>{if(mode==='play')e.preventDefault()},{passive:false});
addEventListener('keydown',e=>{const k=e.code;if(k==='Escape'||k==='KeyP'){if(mode==='play')pause();else if(mode==='pause')resume();else $('sheet').hidden=true;return}if(mode==='play'&&(k==='Space'||k==='ArrowDown'||k==='KeyS')){e.preventDefault();hold=true}else if(k==='Space'&&!e.repeat&&e.target===document.body&&(mode==='home'||mode==='end')&&$('sheet').hidden){e.preventDefault();play()}else if(k==='KeyR'&&mode==='end')play()});
addEventListener('keyup',e=>{if(['Space','ArrowDown','KeyS'].includes(e.code))hold=false});
function pause(){if(mode!=='play'||s.over)return;mode='pause';$('pause').hidden=false;hold=false;A.hush(true);$('res').focus({preventScroll:true})}
function resume(){$('pause').hidden=true;mode='play';hold=false;A.hush(false);document.activeElement?.blur()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play')pause();else A.hush(true)}else if(mode!=='pause')A.hush(false)});
const on=(i,f)=>$(i).addEventListener('click',e=>{e.currentTarget.blur();f(e)});
on('go',play);on('again',play);on('re2',()=>{A.hush(false);play()});on('pz',pause);on('res',resume);on('qt',()=>{A.hush(false);home()});on('toh',home);
for(const e of document.querySelectorAll('.snd'))e.addEventListener('click',()=>{db.snd=!db.snd;save();A.start();A.set(db.snd);ui();if(mode==='pause')A.hush(true)});
document.querySelector('.seg').addEventListener('click',e=>{const m=e.target.dataset.m;if(m){db.mode=m;save();ui();A.ev('ui')}});
$('wings').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled){db.wing=b.dataset.w;s.name=db.wing;save();ui();A.ev('ui')}});
const sheet=h=>{$('sh').innerHTML=h;$('sheet').hidden=false;$('sheet').firstElementChild.scrollTop=0};document.querySelector('.cl').addEventListener('click',()=>$('sheet').hidden=true);$('sheet').addEventListener('click',e=>{if(e.target===$('sheet'))$('sheet').hidden=true});
on('mbtn',()=>{const a=active();sheet(`<h2>임무</h2><p>한 번에 셋씩. 마치면 다음 것이 나옴. 넷을 마치면 앨버트로스, 여덟을 마치면 칼새 날개를 얻음.</p><ul class="ts">${TASKS.map((t,i)=>{const d=db.done.includes(i),o=a.includes(i);return`<li class="${d?'ok':o?'':'lk'}"><i></i>${d||o?t[0]:'아직 잠겨 있음'}</li>`}).join('')}</ul>`)});
on('wbtn',()=>sheet(READ));
const READ=`<h2>바람 읽기</h2><p>규칙은 하나. 내려가는 바람에서는 숙이고, 올라가는 바람에서는 듦. 바람이 바뀌는 자리에 맞출수록 힘을 많이 얻음.</p>
<dl>${Object.keys(NAME).map(k=>`<dt>${NAME[k]}</dt><dd>${HINT[k]}.</dd>`).join('')}</dl>
<h3>정말 이렇게 날까</h3><p>활공기 조종사는 실제로 내려가는 바람에서 기수를 숙여 빨리 지나가고, 올라가는 바람에서 늦추며 오른다. 미국 연방항공청 활공 교본은 이것을 「돌고래 비행」이라 부르고, 오르는 바람이 촘촘히 늘어선 구름 길에서 쓴다고 적었다<sup>1</sup>. 짧은 돌풍에서도 기수를 알맞게 움직이면 힘을 얻을 수 있다는 것을 무인기 모의실험이 보였다<sup>2</sup>.</p>
<p>산등성이에서는 바람을 맞는 쪽 공기가 오르고 넘어간 쪽은 내려간다<sup>3</sup>. 앨버트로스는 오르내리기를 되풀이하며 바다 위 바람에서 힘을 얻어, 힘들이지 않고 수천 km를 난다<sup>4</sup>.</p>
<h3>게임이라서 다른 것</h3><p>실제 활공기는 뇌우 가까이 가지 않는다. 센 오르내림과 벼락, 난류 때문에 위험하다<sup>3</sup>. 바람의 세기와 거리, 지는 해의 빠르기는 재미에 맞춰 바꿨다. 물결 바로 위의 바람도 단순하게 줄인 것이다.</p>
<ol class="src"><li><a href="https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/glider_handbook/gfh_chapter_11.pdf" target="_blank" rel="noopener">미국 연방항공청, 활공 교본 11장</a></li><li><a href="https://www.aero.psu.edu/avia/pubs/LanBra08.pdf" target="_blank" rel="noopener">Langelaan · Bramesfeld, 2008, 돌풍에서 힘 얻기</a></li><li><a href="https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/glider_handbook/gfh_chapter_9.pdf" target="_blank" rel="noopener">미국 연방항공청, 활공 교본 9장</a></li><li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3434196/" target="_blank" rel="noopener">앨버트로스의 비행을 위성 위치로 잰 연구, PLoS ONE, 2012</a></li></ol><p class="cr">3D 조각은 직접 만들었고 색은 해의 높이에 맞춰 입힘. 소리는 이 쪽에서 바로 만들어 냄. 기록은 이 브라우저에만 남음.</p>`;
on('share',async()=>{const t=`해 지기 전에 · ${db.mode==='day'?`오늘의 하늘(${+today.slice(5,7)}/${+today.slice(8)})`:'아무 하늘'}\n${num(s.x)}m · 바람결 ${s.best}번 · ${Math.floor(s.t/60)}분 ${Math.floor(s.t%60)}초`,b=$('share'),u=location.href.split(/[?#]/)[0]+(db.mode==='day'?`#d=${today}.${Math.floor(s.x)}`:`#x=${Math.floor(s.x)}`);const say=x=>{b.textContent=x;setTimeout(()=>b.textContent='기록 나누기',1800)};
  if(window.WWS){WWS.open({h:'기록 보내기',u,say:[['기록',t]],only:1,card:{img:'poster.webp',label:'해 지기 전에',big:`${num(s.x)}m`,title:db.mode==='day'?'오늘의 하늘':'아무 하늘',foot:'날씨 미니게임'}});return}
  try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({text:t,url:u});return}}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(t+'\n'+u);say('복사했음')}catch{sheet(`<h2>기록</h2><pre>${t}
${u}</pre>`)}});
addEventListener('resize',()=>V&&V.size());new ResizeObserver(()=>V&&V.size()).observe($('c'));

if(!V)fail('이 브라우저에서는 게임 그림(WebGL 2)을 그릴 수 없음. 다른 브라우저에서 열어 보기.');
else{document.body.classList.add('ld');V.load('art/').then(()=>{document.body.classList.remove('ld');V.size();home();requestAnimationFrame(loop)}).catch(e=>{console.error(e);fail('그림을 받지 못했음. 연결을 확인하고 다시 열어 보기.')});
  $('c').addEventListener('webglcontextlost',e=>{e.preventDefault();save();location.reload()})}
// 점검용(주소 끝 ?test): 화면 찍기와 자동 조종
if(Q.has('test'))window.T={V,db,freeze:(v=true)=>frz=v,go:(sec=0,f)=>{const dt=1/60;for(let i=0;i<sec*60;i++){tm+=dt;acc=0;for(let k=0;k<1;k++){step(s,W,f?f(s,W):false);step(s,W,f?f(s,W):false)}if(i%6===0)rec?.push([s.x,s.y,s.a,s.raw]);events();V.dry=i<sec*60-1;V.draw(W,s,{dt,tm,still,skin:s.name})}V.dry=false;if(!sec)V.draw(W,s,{dt,tm,still,skin:s.name})},warp:(x,day,y)=>{s.x=x;s.y=y||Math.max(120,W.h(x,s.t)+60);s.sx=x-640*day;s.cleared=Math.floor(x/LEG);s.v=34;s.a=0;s.chain=0;ctl.n=9;db.coach=9;V.reset(s);leg(W.leg(s.cleared).k)},bot:f=>{const g=step;ctl.b=f},get s(){return s},get W(){return W},play,home,finish,pause,setHold:v=>hold=v,auto:f=>{mode='play';ctl.n=9;const o=f(s,W);hold=o},run:(sec,f)=>{for(let i=0;i<sec/DT&&!s.over;i++){step(s,W,f?f(s,W):hold);if(Math.floor(s.t*10)>rec.length-1)rec.push([s.x,s.y,s.a,s.raw]);if(i%40===0)events()}events();V.reset(s)},pilot};
