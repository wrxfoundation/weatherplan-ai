// 화면과 조작을 잇는 곳. 규칙은 core.js, 3D 는 view.js, 소리는 sound.js, 진짜 이야기는 facts.js
import{makeMan,startRun,settle,launch,fly,gauge,shake,wind,why,noseAt,botPlan,PEOPLE,SKY,CARROTS,HEAD,DT,clamp,rng}from'./core.js';
import{makeView}from'./view.js';import{makeSound}from'./sound.js';import{FACT,SRC,MORE}from'./facts.js';
const $=i=>document.getElementById(i),Q=new URLSearchParams(location.search),KEY='ww-arcade-nose',KS=Object.keys(SKY);
const fail=m=>{$('home').hidden=$('hud').hidden=true;document.body.classList.remove('ld');$('err').hidden=false;$('err').firstElementChild.textContent=m};
// 당근이 꽂혀 본 곳. 코 말고도 모으는 재미
const PL=['코 한가운데','코','이마','왼쪽 눈','오른쪽 눈','콧잔등','볼','입','턱','귀','뒤통수','모자','목도리','단추','가슴','배','울타리','눈밭'];
const db=(()=>{let d={};try{d=JSON.parse(localStorage.getItem(KEY))||{}}catch{}return Object.assign({best:0,day:{},runs:0,th:0,pl:{},sky:{},mode:'day',snd:true},d)})();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}};
const kst=()=>new Date(Date.now()+324e5).toISOString().slice(0,10),seedOf=d=>[...d+'nose'].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
const num=n=>Math.round(n).toLocaleString('ko-KR'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
let V=null;try{V=makeView($('c'))}catch(e){console.error(e)}
const A=makeSound();let run,W,mode='home',t=0,tm=0,last=0,acc=0,aim=[0,1.3],hold=null,shot=null,hit=null,after=0,swing=9,empty=false,hide=true,focus=null,slow=0,bot=null,botT=1,stuck=0,pic=null,warned=false,ending=0,frames=0,fsum=0,slowN=0,drag=null;
const today=kst();if(db.day.d!==today)db.day={d:today,best:0};
// 친구가 보낸 기록: #d=날짜.기록(오늘의 눈밭) 이나 #x=기록(아무 눈밭). 주소에만 있고 어디에도 저장하지 않는다
const FR=(m=>m&&{d:m[1],n:+m[2]})(location.hash.match(/^#(?:d=(\d{4}-\d\d-\d\d)|x)[.=](\d{1,7})$/)),same=FR&&FR.d===today;if(FR?.d)db.mode='day';
if(FR){const p=$('fr');p.hidden=false;p.textContent=`친구는 ${!FR.d?'':same?'오늘 눈밭에서 ':`${+FR.d.slice(5,7)}월 ${+FR.d.slice(8)}일 눈밭에서 `}${num(FR.n)}점`}
const versus=v=>FR&&!!FR.d===(db.mode==='day')?v>FR.n?`친구보다 ${num(v-FR.n)}점 앞섬`:v<FR.n?`친구까지 ${num(FR.n-v)}점`:'친구와 똑같음':'';

// ── 처음 화면: 뒤에서 누군가 대신 던지고 있다
function home(){mode='home';document.body.dataset.m='home';$('home').hidden=false;for(const i of['hud','end','pause','spl'])$(i).hidden=true;V.clear();demo(0);ui()}
function demo(lv){W=makeMan(Math.random()*9e4|0,0);W.act=lv?['still','sway','turn','hop'][Math.random()*4|0]:'still';hide=true;V.lift=.17;begin();V.size();botT=2.2}
function ui(){$('bc').textContent=`${PL.filter(k=>db.pl[k]).length}/${PL.length}`;const b=db.mode==='day'?db.day.best:db.best;$('bestl').textContent=b?`${db.mode==='day'?'오늘':'최고'} ${num(b)}점`:'첫 당근';
  for(const e of document.querySelectorAll('.seg button'))e.setAttribute('aria-checked',e.dataset.m===db.mode);for(const e of document.querySelectorAll('.snd')){e.classList.toggle('off',!db.snd);e.setAttribute('aria-pressed',db.snd);const b=e.querySelector('b');if(b)b.textContent=db.snd?'켜짐':'꺼짐'}}
// ── 한 판
function play(){A.start();A.set(db.snd);run=startRun(db.mode==='day'?seedOf(today)%1e6:Math.random()*1e6|0);db.runs++;stuck=0;pic=null;for(const i of['home','end','pause','sheet','spl'])$(i).hidden=true;$('hud').hidden=false;V.lift=0;mode='play';document.body.dataset.m='play';hide=false;V.clear();aim=[.3,1.1];next();document.activeElement?.blur()}
// 새 눈사람 앞에 선다
function begin(){t=0;pat0=0;acc=0;shot=hit=null;after=0;focus=null;V.zoom=1;slow=0;hold=null;drag=null;warned=false;ending=0;V.sky(W.k);V.man(W);$('pops').innerHTML=''}
function next(){const big=W?.sc||1;W=makeMan(run.seed,run.lv);run.anger=0;begin();if(W.sc!==big)aim=[0,W.sc>1?2.3:1.25];if(run.lv===0)aim=[.3,1.1];band();score();
  const S=SKY[W.k],ex={giant:'아주 큰 눈사람',trio:'셋 가운데 하나만 코가 없음',sled:'썰매 타는 눈사람',peek:'울타리 뒤의 눈사람',far:'멀찍이 선 눈사람',turn:'도리도리하는 눈사람',hop:'깡충거리는 눈사람',spin:'빙글빙글 도는 눈사람',sway:'휘청거리는 눈사람'}[W.act];ban(ex||`${run.lv+1}번째 눈사람`,S.n,S.s+'.',3400);A.ev('new')}
const score=()=>{$('sc').textContent=num(run.score);$('ch').textContent=run.chain>1?`한가운데 ${run.chain}번 잇달아`:'';$('lf').innerHTML=Array.from({length:CARROTS},(_,i)=>`<img src="art/carrot.webp" alt="" class="${i<run.left?'':'x'}">`).join('');$('lf').setAttribute('aria-label',`남은 당근 ${run.left}개`)};
let banT=0;function ban(a,b,c,ms=3000){const e=$('ban');e.children[0].textContent=a;e.children[1].textContent=b;e.children[2].textContent=c;e.className='on';clearTimeout(banT);banT=setTimeout(()=>e.className='',ms)}
const pop=(s,c,at,dy=0)=>{const e=document.createElement('b'),[x,y]=V.toScreen(...at);e.textContent=s;e.className=c;$('pops').append(e);const w=e.offsetWidth/2+10;e.style.left=clamp(x,w,Math.max(w,V.cw-w))+'px';e.style.top=clamp(y+dy,150,V.ch-40)+'px';setTimeout(()=>e.remove(),1100)},buzz=p=>{try{navigator.vibrate&&db.snd&&navigator.vibrate(p)}catch{}};

// ── 세기 눈금: 아래가 트인 둥근 자
const ARC=(()=>{const p=a=>[Math.cos(a*Math.PI/180)*55,Math.sin(a*Math.PI/180)*55].map(v=>v.toFixed(2)).join(' ');return`M${p(135)}A55 55 0 1 1 ${p(45)}`})(),rt=$('rt'),[bg,bd,pw]=['.bg','.bd','.pw'].map(s=>rt.querySelector(s));for(const p of[bg,bd,pw])p.setAttribute('d',ARC);
const lim=()=>[clamp(W.want-W.tol,0,1),clamp(W.want+W.tol*(W.h>.85?9:1),0,1)];
function band(){const[a,b]=lim();bd.setAttribute('stroke-dasharray',`${(b-a)*100} 200`);bd.setAttribute('stroke-dashoffset',-a*100)}
function ring(){const on=mode==='play'&&!shot&&!hit&&run.left>0;rt.style.display=on?'':'none';if(!on)return;const sh=hold?hold.sh:shake(W,t,0),[x,y]=V.toScreen(aim[0]+sh[0],aim[1]+sh[1],W.D-HEAD*W.sc*.9);rt.style.transform=`translate(${x}px,${y}px)`;rt.setAttribute('class',hold?hold.p>=lim()[0]&&hold.p<=lim()[1]?'h in':'h':'');if(hold){pw.setAttribute('stroke-dasharray',`${Math.max(.01,hold.p*100)} 200`);$('nd').setAttribute('transform',`rotate(${-135+hold.p*270})`)}}

// ── 던지기와 맞히기
function throwIt(p,at){shot={s:launch(W,at,p),d:-1,deep:0};hold=null;swing=0;db.th++;A.ev('throw',p);if(mode==='play'){$('tip').hidden=true}}
function land(){const s=shot.s,h=s.hit,play_=mode==='play';hit=h;after=0;shot=null;const soft=W.h<.3,hard=W.h>.8;let pts=0;if(play_)pts=settle(run,h,W);else h.ok=h.ok&&true;
  const body=h.part!=='ground'&&h.part!=='air'&&h.part!=='fence'&&h.part!=='hat';
  if(body){if(h.how==='stick'||h.how==='through'){const out=V.hit(s,h,h.ok?.07:hard?.055:soft?.11:.08);V.puff(h.at,h.how==='through'?22:12,{s:.15,v:1.1,a:.42});V.chunk(h.at,h.how==='through'?20:hard?16:10,{s:hard?.013:.018});if(Array.isArray(out)){V.puff(out,24,{z:-1.6,v:1.6});V.chunk(out,16,{z:-2});V.pass(s,out)}else if(!h.ok)stuck++}else{V.hit(s,{...h,how:'bump'},0);V.drop(s,h);V.puff(h.at,7,{s:.1,a:.35});V.chunk(h.at,5,{s:.012})}}
  else if(h.part==='hat'){V.hatOff(s);V.pass(s,h.at);V.puff(h.at,10,{s:.14})}else if(h.part!=='air'){V.drop(s,h);V.puff(h.at,h.part==='ground'?14:5,{up:1,s:.16})}
  A.ev(h.ok?h.bull?'bull':'ok':h.how,h.ok?run?.chain||0:W.h);if(!still&&body)V.shake=h.ok?.25:.5;if(play_)buzz(h.ok?h.bull?[25,40,60]:30:12);
  if(h.ok){V.mood({mood:1.4,anger:0,raise:0});if(!play_)return;if(h.bull){slow=.55;if(!still){V.zoom=.5;focus=h.at}}pop(h.bull?'쏙!':'꽂힘!','big',h.at,-96);pop(`+${num(pts)}`,'pt',h.at,-58);note(h.bull?'코 한가운데':'코');note('코');db.sky[W.k]=(db.sky[W.k]||0)+1;if(h.bull&&run.left<=CARROTS)setTimeout(()=>mode==='play'&&ban('','','한가운데라 당근 하나 더',1100),350)}
  else{if(play_){const w=h.how==='ground'?'눈밭':h.how==='fence'?'울타리':h.part==='hat'?'모자':h.part==='air'?'':h.where;if(h.how==='stick'||h.how==='through'||h.how==='ground'||h.how==='fence'||h.how==='hat')note(w);pop(why(h,W),'no',h.at,-60);if(db.th<14||run.lv<3){const m=h.how==='weak'?'더 세게. 눈금이 노란 띠에 들 때 떼기':h.how==='through'?'더 살살. 눈금이 노란 띠에 들 때 떼기':h.wrong?'코 없는 눈사람을 찾기':Math.abs(wind(W,t))>.8?'바람에 밀리는 만큼 빗겨서 겨누기':'';if(m)tip(m,2600)}}
    if(body||h.part==='hat')A.ev('grr',run?run.anger:1)}
  score_()}
const score_=()=>{if(mode==='play'){score();save()}},note=p=>{if(!p||!PL.includes(p))return;if(!db.pl[p]&&p!=='코'&&db.th>3)setTimeout(()=>mode==='play'&&ban('처음 꽂아 본 곳',p,'',1500),hit?.ok?900:500);db.pl[p]=(db.pl[p]||0)+1};
let tipT=0;function tip(s,ms=3e3){const e=$('tip');e.textContent=s;e.hidden=false;clearTimeout(tipT);tipT=setTimeout(()=>e.hidden=true,ms)}
function splat(stay){const e=$('spl');e.hidden=false;e.className='';void e.offsetWidth;e.className=stay?'stay':'go1';A.ev('splat');if(!still)V.shake=1;buzz([70,30,40]);clearTimeout(splat.t);splat.t=setTimeout(()=>e.hidden=true,stay?2600:1500)}
// 기다리다 못한 눈사람이 눈을 던진다
function snowball(){run.left--;run.chain=0;run.log.push([W.lv,0,'눈 맞음','late']);hold=null;drag=null;splat(false);pat0=t;score();if(run.left>0)ban('',`당근 하나를 놓침`,'오래 세워 두면 눈사람이 눈을 던짐',2200)}
let pat0=0,froz=false;
function finish(){mode='end';document.body.dataset.m='end';$('hud').hidden=true;const p=run.score,daily=db.mode==='day',prev=daily?db.day.best:db.best,best=p>prev;if(p>db.best)db.best=p;if(daily&&best)db.day.best=p;save();
  $('ek').textContent=daily?`오늘의 눈밭 · ${+today.slice(5,7)}월 ${+today.slice(8)}일`:'아무 눈밭';$('ed').textContent=num(p);$('en').textContent=[best&&p?prev?`${num(p-prev)}점 더 올렸음`:'첫 기록':prev?`기록까지 ${num(prev-p)}점`:'',versus(p)].filter(Boolean).join(' · ');$('en').className=best&&p?'nb':'';
  const miss=run.log.filter(l=>!l[1]&&(l[3]==='stick'||l[3]==='through')).map(l=>l[2]),top=Object.entries(miss.reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{})).sort((a,b)=>b[1]-a[1])[0];
  $('es').textContent=`코 ${run.noses}개를 찾아 주었음${run.bulls?`. 한가운데는 ${run.bulls}번`:''}.${top?` 가장 많이 빗나간 곳은 ${top[0]}.`:''}`;$('pic').src=pic?pic.toDataURL('image/jpeg',.86):'';setTimeout(()=>{if(mode==='end'){$('end').hidden=false;if(best&&p)A.ev('best')}},still?300:900)}

// ── 시간
function step(dt){t+=dt;if(shot){fly(W,shot.s,t,dt);if(shot.s.hit)land()}}
function loop(now){requestAnimationFrame(loop);if(!V.ready||document.hidden)return;const dt=Math.min(.05,(now-last)/1000||0);last=now;if(dt>0&&dt<.05){fsum+=dt;if(++frames>=50){const f=fsum/frames;if(f>.0215&&V.q>.45){if(++slowN>1){V.q=Math.max(.45,V.q-.15);V.size();slowN=0}}else slowN=0;frames=fsum=0}}
  if(mode==='pause'||froz)return;tick(dt)}
function tick(dt){tm+=dt;let k=1;if(slow>0){slow-=dt;k=.16}const g=dt*k;
  // 짧은 걸음으로 나눠 나아간다
  acc+=g;while(acc>=DT){acc-=DT;step(DT)}
  swing+=g;if(hold){hold.h+=dt;hold.p=gauge(W,hold.h);hold.sh=shake(W,t,hold.h)}
  if(mode==='play'){empty=run.left<=(shot?1:0)&&!hit||run.left<=0;
    if(hit){after+=g;if(hit.ok){if(after>(hit.bull?1.05:.95))next()}else if(after>.75&&run.left>0){hit=null}else if(run.left<=0)over(g)}
    else if(!shot){if(run.left<=0)over(g);else{const w=t-pat0,a=Math.max(run.anger*.3,clamp(w/W.pat,0,1)**2),r=ss(W.pat-3,W.pat,w);V.mood({anger:a,raise:r});if(r>0&&!warned){warned=true;ban('','눈을 뭉치기 시작함','얼른 던지기',1400);A.ev('grr',3)}if(w>W.pat){snowball();warned=false}}}
    hud()}
  else if(mode==='home'){if(hit){after+=g;if(after>1.5){const ok=hit.ok;hit=null;botT=1.4;if(ok||V.men[0]?.stuck.length>6)demo(1)}}else if(!shot&&!hold&&(botT-=dt)<0){const b=botPlan(PEOPLE.casual,W,t,Math.random);throwIt(W.want+(b.p-gauge(W,b.h))+(Math.random()-.5)*.06,[noseAt(W,t+.35)[0]+(Math.random()-.5)*.24,noseAt(W,t+.35)[1]+(Math.random()-.5)*.24])}V.mood({anger:Math.min(1,(V.men[0]?.stuck.length||0)/8)})}
  V.draw({W,t,hold,aim,shot,swing,empty,hide,focus,still,landed},dt*(slow>0?.2:1));if(wantPic){wantPic=false;pic=V.snap(840,1050)}ring();A.frame({mode,wind:W?wind(W,t):0,hold,see:W?.see??1,n:run?.noses||0})}
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},landed=m=>{V.puff([m.mid.position.x,.05,W.D],16,{s:.22,v:1.5,up:.5,a:.4});if(!still)V.shake=Math.max(V.shake,.18);A.ev('land')};
let wantPic=false;
// 당근이 떨어지면: 눈사람이 팔을 들고, 사진 한 장, 그리고 눈덩이
function over(g){const o=ending;ending+=g;V.mood({anger:1,raise:ss(.5,1.3,ending)});hide=ending>.25;if(o<1.35&&ending>=1.35)wantPic=true;if(o===0)A.ev('grr',5);if(o<1.55&&ending>=1.55){splat(true);finish()}}
function hud(){const w=wind(W,t),S=SKY[W.k],a=Math.abs(w);$('wv').innerHTML=`<b>${S.n}</b><span>${W.t<0?'영하 '+-W.t:W.t}도${a>.5?` · 바람 ${w>0?'':'← '}${a.toFixed(1)}${w>0?' →':''}`:''}</span>`}

// ── 손: 끌어서 겨누고, 누르는 동안 세기가 오르내리고, 떼면 던진다
const at=e=>{const r=$('c').getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},zp=()=>W.D-HEAD*W.sc*.9,cl=()=>{aim[0]=clamp(aim[0],-1.9,1.9);aim[1]=clamp(aim[1],.15,W.sc>1?3.6:2.3)};
const can=()=>mode==='play'&&!shot&&run.left>0&&(!hit||!hit.ok&&after>.35)&&t>.3,grab=()=>{if(hit&&!hit.ok)hit=null;hold={h:0,p:0,sh:[0,0]};A.start()},letgo=()=>{if(!hold)return;const h=hold;if(h.h<.07){hold=null;if(run.lv<2)tip('누르고 있다가 떼기');return}throwIt(h.p,[aim[0]+h.sh[0],aim[1]+h.sh[1]])};
$('hud').addEventListener('pointerdown',e=>{if(drag||e.target.closest('button'))return;if(e.cancelable)e.preventDefault();const[x,y]=at(e);drag={id:e.pointerId,x,y,m:e.pointerType==='mouse'};if(drag.m&&mode==='play'){aim=V.toPlane(x,y,zp());cl()}if(can())grab()});
addEventListener('pointermove',e=>{if(mode!=='play'||!W)return;const[x,y]=at(e);if(e.pointerType==='mouse'){aim=V.toPlane(x,y,zp());cl();return}if(!drag||drag.id!==e.pointerId)return;const k=1.15/V.scale(zp());aim[0]+=(x-drag.x)*k;aim[1]-=(y-drag.y)*k;drag.x=x;drag.y=y;cl();if(!hold&&can())grab()});
addEventListener('pointerup',e=>{if(drag&&drag.id===e.pointerId){drag=null;letgo()}});const drop=()=>{drag=null;hold=null;keys.clear()};addEventListener('pointercancel',drop);addEventListener('blur',drop);addEventListener('contextmenu',e=>e.preventDefault());addEventListener('touchmove',e=>{if(mode==='play')e.preventDefault()},{passive:false});
const keys=new Set,KM={ArrowUp:[0,1],KeyW:[0,1],ArrowDown:[0,-1],KeyS:[0,-1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};setInterval(()=>{if(mode!=='play'||!keys.size)return;for(const k of keys){aim[0]+=KM[k][0]*.012;aim[1]+=KM[k][1]*.012}cl()},16);
addEventListener('keydown',e=>{const k=e.code;if(k==='Escape'||k==='KeyP'){if(mode==='play')pause();else if(mode==='pause')resume();else $('sheet').hidden=true;return}if(mode==='play'&&KM[k]){keys.add(k);e.preventDefault()}else if((k==='Space'||k==='Enter')&&e.target===document.body&&$('sheet').hidden){e.preventDefault();if(e.repeat)return;if(mode==='play'){if(!hold&&can())grab()}else if(mode==='home'||mode==='end'&&!$('end').hidden)play()}});
addEventListener('keyup',e=>{keys.delete(e.code);if((e.code==='Space'||e.code==='Enter')&&mode==='play'&&!drag)letgo()});
function pause(){if(mode!=='play')return;mode='pause';$('pause').hidden=false;drop();A.hush(true);$('res').focus({preventScroll:true})}
function resume(){$('pause').hidden=true;mode='play';last=performance.now();A.hush(false);document.activeElement?.blur()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play')pause();else A.hush(true)}else if(mode!=='pause')A.hush(false)});
const on=(i,f)=>$(i).addEventListener('click',e=>{e.currentTarget.blur();f(e)});on('go',play);on('again',play);on('re2',()=>{A.hush(false);play()});on('pz',pause);on('res',resume);on('qt',()=>{A.hush(false);home()});on('toh',home);
for(const e of document.querySelectorAll('.snd'))e.addEventListener('click',()=>{db.snd=!db.snd;save();A.start();A.set(db.snd);ui();if(mode==='pause')A.hush(true)});
document.querySelector('.seg').addEventListener('click',e=>{const m=e.target.dataset.m;if(m){db.mode=m;save();ui();A.ev('ui')}});
const sheet=h=>{$('sh').innerHTML=h;$('sheet').hidden=false;$('sheet').firstElementChild.scrollTop=0};document.querySelector('.cl').addEventListener('click',()=>$('sheet').hidden=true);$('sheet').addEventListener('click',e=>{if(e.target===$('sheet'))$('sheet').hidden=true});
on('bk',()=>sheet(`<h2>꽂아 본 곳 ${PL.filter(k=>db.pl[k]).length}/${PL.length}</h2><p>코가 아닌 곳도 꽂으면 여기에 남음.</p><ul class="pl">${PL.map(k=>`<li class="${db.pl[k]?'':'no'}"><span>${k}<br><small>${db.pl[k]?`${num(db.pl[k])}번`:'아직'}</small></span></li>`).join('')}</ul><h3>눈은 정말 이럼</h3><ul class="fx">${KS.filter(k=>FACT[k]).map(k=>`<li><h3>${SKY[k].n}</h3><p>${FACT[k]}</p></li>`).join('')}</ul>${MORE}<ol class="src">${SRC.map(([a,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${a}</a></li>`).join('')}</ol><p class="cr">눈사람과 눈밭은 3D 도구로 직접 만들었고, 화면은 three.js(MIT)로 그림. 소리는 이 쪽에서 바로 만들어 냄. 기록은 이 브라우저에만 남음.</p>`));
// 나누기: 사진에 이름과 점수를 얹어 보낸다
async function card(){const c=document.createElement('canvas');c.width=840;c.height=1050;const x=c.getContext('2d');if(pic)x.drawImage(pic,0,0);const g=x.createLinearGradient(0,760,0,1050);g.addColorStop(0,'rgba(10,30,56,0)');g.addColorStop(1,'rgba(10,30,56,.78)');x.fillStyle=g;x.fillRect(0,760,840,290);x.fillStyle='#fff';x.textBaseline='alphabetic';x.font="600 84px 'Hahmlet Variable',serif";x.fillText('코가 없다',48,962);x.font="700 40px 'Pretendard Variable',Pretendard,sans-serif";x.fillText(`${num(run.score)}점 · 코 ${run.noses}개`,52,1016);return new Promise(r=>c.toBlob(r,'image/jpeg',.9))}
on('share',async()=>{const b=$('share'),u=location.href.split(/[?#]/)[0]+(db.mode==='day'?`#d=${today}.${run.score}`:`#x=${run.score}`),s=`코가 없다 · ${db.mode==='day'?`오늘의 눈밭(${+today.slice(5,7)}/${+today.slice(8)})`:'아무 눈밭'}\n${num(run.score)}점 · 눈사람 ${run.noses}명에게 코를 찾아 주었음`,say=x=>{b.textContent=x;setTimeout(()=>b.textContent='기록 나누기',1800)};
  if(window.WWS){WWS.open({h:'기록 보내기',u,say:[['기록',s]],only:1,card:{img:'poster.webp',label:'코가 없다',big:`${num(run.score)}점`,title:db.mode==='day'?'오늘의 눈밭':'아무 눈밭',foot:'날씨 미니게임'}});return}
  try{if(navigator.share&&touch){const f=pic&&new File([await card()],'nose.jpg',{type:'image/jpeg'});await navigator.share(f&&navigator.canShare?.({files:[f]})?{files:[f],text:s+'\n'+u}:{text:s,url:u});return}}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(s+'\n'+u);say('복사했음')}catch{sheet(`<h2>기록</h2><pre>${s}\n${u}</pre>`)}});

if(!V)fail('이 브라우저에서는 게임 그림(WebGL 2)을 그릴 수 없음. 다른 브라우저에서 열어 보기.');
else{new ResizeObserver(()=>V.size()).observe($('c'));V.load('art/').then(()=>{V.late();document.body.classList.remove('ld');V.size();home();requestAnimationFrame(loop)}).catch(e=>{console.error(e);fail('그림을 받지 못했음. 연결을 확인하고 다시 열어 보기.')});$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();save();location.reload()})}
if(Q.has('test')){const C=await import('./core.js');window.T={V,C,db,card,home,finish,pause,play,tick,get W(){return W},get run(){return run},get mode(){return mode},get t(){return t},get hit(){return hit},get st(){return{hold,shot,swing,ending,aim,after}},
  // 그 하늘 그 몸짓의 눈사람 앞에 서고, 놓을 것을 놓고, n 장면 뒤를 그린다
  scene(k,act,o={}){if(mode!=='play')play();run.lv=o.lv??16;if(o.score)run.score=o.score;let s=o.seed||1;for(;s<4000;s++){const w=makeMan(s,run.lv);if(w.k===k&&w.act===act)break}W=makeMan(s,run.lv);begin();band();score();$('ban').className='';t=o.t||1;pat0=t;for(let i=0;i<24;i++)V.draw({W,t,aim,hide,landed},1/30);for(const[x,y,p,f]of o.stick||[]){const q=launch(W,[x,y],p);let u=t;while(!q.hit)fly(W,q,u);if(f)q.hit.how=f;if(q.hit.how==='stick'||q.hit.how==='through')V.hit(q,q.hit,.07);else V.drop(q,q.hit)}if(o.mood)V.mood(o.mood);if(o.aim)aim=o.aim;if(o.hold){hold={h:o.hold,p:gauge(W,o.hold),sh:[0,0]}}for(let i=0;i<(o.n??12);i++)V.draw({W,t,hold,aim,hide:o.hide},1/30);hud();ring();return W},
  // 겨눔 p 로 바로 던지고 sec 초 나아간다
  toss(x,y,p,sec=1){throwIt(p,[x,y]);for(let i=0;i<sec*30;i++)tick(1/30)},nose:(u=.35)=>noseAt(W,t+u),freeze(b=true){froz=b}}}
