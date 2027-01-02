// 화면과 조작을 잇는 곳. 규칙은 core.js, 3D 는 view.js, 소리는 sound.js, 진짜 이야기는 facts.js
import{shell,$}from'../kit/shell.js';import{makeView}from'./view.js';import{makeSound}from'./sound.js';import*as F from'./facts.js';
import{start,step,pilot,PEOPLE,BEAST,SPOT,SKY,LV,LIFE,DT}from'./core.js';
let V=null;try{V=makeView($('c'))}catch(e){console.error(e)}let s,bot=null,acc=0,down=false,over=0,txt='';const num=n=>n.toLocaleString('ko-KR'),IDS=Object.keys(BEAST);
const obj=w=>{const c=w.charCodeAt(w.length-1)-44032;return w+(c%28?'을':'를')},to=w=>{const c=(w.charCodeAt(w.length-1)-44032)%28;return w+(c&&c!==8?'으로':'로')};
const G=shell({id:'cow',name:'소 돌리기',sub:'회오리에 빙빙 도는 소, 제자리에 내려 주기',view:V,audio:makeSound(),facts:F,factTitle:'회오리는 정말 이럼',
  words:{day:'오늘의 들판',any:'아무 들판',go:'내려 주기',again:'다시 내려 주기',book:'내려 준 짐승',first:'첫 회오리',pic:'마지막으로 떨어진 순간'},
  hud:'<div class="sc"><b id="sc">0</b><span id="ch"></span></div><div id="wv"><b></b><span></span></div><div id="lf" aria-hidden="true"></div>',
  count:db=>[IDS.filter(k=>db.bag[k]).length,IDS.length],
  book:db=>`<h2>내려 준 짐승</h2><p>짐승마다 내릴 곳이 다름. 빛나는 테두리가 그 자리임.</p><ul class="pl">${IDS.map(k=>`<li class="${db.bag[k]?'':'no'}"><span>${db.bag[k]?BEAST[k].n:'?'}<br><small>${db.bag[k]?`${SPOT[BEAST[k].at].n} ${num(db.bag[k])}번`:''}</small></span></li>`).join('')}</ul>`,
  say:g=>`${num(g.score)}점. ${tops()}`,cardLine:g=>`${num(g.score)}점 · ${s.n}마리`,
  play(seed){V.reset();s=start(seed);bot=null;over=0;down=false;hud(1);if(G.db.runs<5)G.tip('꾹 누르고 있다가, 동그라미가 건초 더미에 올 때 떼기',6500)},
  demo(){V.reset();s=start(Math.random()*9e4|0);bot=null;over=0;s.who=['cow','cow','pig','sheep'][Math.random()*4|0]},
  down(){down=true},up(){down=false},drop(){down=false},key(k,on){if(k==='s')down=on},
  tick(dt){const play=G.mode==='play',home=G.mode==='home';acc+=dt;let n=0;while(acc>=DT&&n++<5){acc-=DT;if(home){s.clock=9;s.pw=.5+.4*Math.sin(s.t*.8);s.rest=0;step(s,false)}else if(play||s.dead)step(s,bot?bot(s):down);events(play)}if(n>5)acc=0;V.draw(s,dt,{still:G.still,home,demo:home});
    if(s.dead){over+=dt;if(play&&over>.12&&!G.pic)G.pic=V.photo();if(play&&over>1.5){for(const k in s.cnt)G.db.bag[k]=(G.db.bag[k]||0)+s.cnt[k];G.end(s.score,tops(),600)}}if(play)hud();G.A.frame({mode:G.mode,pw:s.pw,hold:s.hold,fly:!!s.fly,dead:s.dead,n:s.n,ok:V.aimOk,rain:s.sky==='rain'})},
  test:()=>({get s(){return s},run(n,d=DT){V.dry=true;for(let i=0;i<n;i++){if(i===n-1)V.dry=false;G.tick(d)}},hold(b){down=b},bot(p='master'){bot=pilot(PEOPLE[p],3)},
    // n 마리를 내려 준 뒤의 들판
    scene(n=0,seed=5,o={}){if(G.mode!=='play')G.play();V.reset();s=start(seed);bot=pilot({...PEOPLE.master,j:0},3);let g=0;while(s.n<n&&!s.dead&&g++<4e5){s.life=3;step(s,bot(s));s.ev.length=0}bot=null;V.dry=true;for(let i=0;i<50;i++)V.draw(s,.05);V.dry=false;Object.assign(s,o);hud(1);return[s.n,s.who,s.sky]}})});
const tops=()=>{const L=Object.entries(s.cnt).map(([k,n])=>`${BEAST[k].n} ${n}`);return L.length?`${L.join(', ')}마리 무사히 내림${s.bulls?`. 한가운데 ${s.bulls}번`:''}`:'아무도 제자리에 못 내림'};
function hud(f){const t=s.score+'|'+s.combo+'|'+s.life+'|'+s.sky+'|'+s.who;if(t===txt&&!f)return;txt=t;$('sc').textContent=num(s.score);$('ch').textContent=s.combo>1?`${s.combo}마리 잇달아`:'';$('wv').innerHTML=`<b>${SKY[s.sky].n}</b><span>${s.wind?(s.wind>0?'바람 →':'← 바람'):''}</span>`;$('lf').innerHTML='<i></i>'.repeat(s.life)+'<i class="x"></i>'.repeat(Math.max(0,LIFE-s.life))}
function events(play){for(const e of s.ev){const[n,a]=e;if(!play&&n!=='dead')continue;
  if(n==='next'){if(s.n<20&&!G.db.bag[a]&&!s.cnt[a]&&s.turn>1)G.tip(`${BEAST[a].n}는 ${to(SPOT[BEAST[a].at].n)}`.replace('소는','소는').replace('양는','양은').replace('닭는','닭은'),3600);G.A.ev('next',a)}
  else if(n==='go'){G.A.ev('go',s.who);G.buzz(12)}
  else if(n==='hop'){V.hop(e[2],e[3],s.who);G.A.ev('hop',a);G.hit(.05);if(a==='tramp')G.pop('튀었다','p',V.spotAt(e[2],e[3]))}
  else if(n==='in'){const[,g,pts,q,x,z,i]=e;V.land(1,e,s);G.A.ev('in',[q.k,g,i.who,s.combo]);G.hit(g===3?.12:.07);G.buzz(g===3?[20,30,50]:25);if(g===3){G.flash(.35,160);G.slow(.4,.35)}const at=V.toScreen(x,2.5,-z);G.pop('+'+num(pts),'pt',at);G.pop(g===3?'한가운데':i.tr?'튀어서 쏙':i.far?'멀리서 쏙':g===2?'쏙':'간신히',g===3?'big':'',[at[0],at[1]-54])}
  else if(n==='out'){V.land(0,e,s);G.A.ev('out',[a,e[4]]);G.hit(.09);G.buzz([40,30,70]);G.pop(a==='ground'?(s.free&&!s.n?'괜찮음, 한 번 더':'맨땅'):'거기가 아님','no',V.toScreen(e[2],2.5,-e[3]))}
  else if(n==='sky'){const S=SKY[a];if(a!=='clear')G.ban('',S.n,S.h,2600);G.A.ev('sky');if(a==='rain')V.bolt()}
  else if(n==='lv'){G.ban('',LV[a][1],a===1?'이제부터 빨라짐':'회오리가 더 세짐',2200);G.A.ev('lv',a)}
  else if(n==='life'){G.pop('목숨 하나 더','p',[V.cw/2,V.ch*.3]);G.A.ev('life')}
  else if(n==='dead'&&play){G.A.ev('dead')}}s.ev.length=0}
G.run();
