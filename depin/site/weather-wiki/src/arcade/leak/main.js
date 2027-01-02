// 화면과 조작을 잇는 곳. 규칙은 core.js, 3D 는 view.js, 소리는 sound.js, 진짜 이야기는 facts.js
import{shell,$}from'../kit/shell.js';import{makeView}from'./view.js';import{makeSound}from'./sound.js';import*as F from'./facts.js';
import{start,step,grab,move,drop,pilot,PEOPLE,POT,SKY,DT}from'./core.js';
let V=null;try{V=makeView($('c'))}catch(e){console.error(e)}let s,bot=null,acc=0,over=0,txt='',told={},keys={l:0,r:0,u:0,d:0},pops=0;const num=n=>n.toLocaleString('ko-KR'),IDS=Object.keys(POT);
const G=shell({id:'leak',name:'비 새는 집',sub:'떨어지는 빗방울을 냄비로 받기',view:V,audio:makeSound(),facts:F,factTitle:'진짜 비 새는 이야기',
  words:{day:'오늘의 비',any:'아무 비',go:'받기 시작',again:'다시 받기',book:'빗물 받은 그릇',first:'첫 장마',pic:'마지막 방'},
  hud:'<div class="sc"><b id="sc">0</b><span id="ch"></span></div><div id="wv"><b></b><span></span></div><div id="wt" aria-hidden="true"><i></i></div>',
  count:db=>[IDS.filter(k=>db.bag[k]).length,IDS.length],
  book:db=>`<h2>빗물 받은 그릇 ${IDS.filter(k=>db.bag[k]).length}/${IDS.length}</h2><p>그릇을 끌어 새는 자리에 놓고, 차면 창밖에 쏟기. 가득 찬 그릇을 홱 끌면 넘침.</p><ul class="pl">${IDS.map(k=>`<li class="${db.bag[k]?'':'no'}"><span>${db.bag[k]?POT[k].n:'?'}<br><small>${db.bag[k]?`${num(db.bag[k])}방울`:''}</small></span></li>`).join('')}</ul>`,
  say:g=>`${num(g.score)}점. ${tops()}`,cardLine:g=>`${num(g.score)}점 · ${clock(s.t)} 버팀`,
  play(seed){V.reset();s=start(seed);bot=null;over=0;told={};hud(1);if(G.db.runs<6)G.tip('그릇을 끌어 물방울 밑에 놓기',5000)},
  demo(){V.reset();s=start(Math.random()*9e4|0);s.t=70;s.wave=5;for(const[k,x,z]of[['basin',0,2.6],['kettle',-1.6,2.4]])s.pots.push({k,...POT[k],x,z,vx:0,vz:0,w:0,id:s.pots.length,tilt:0});bot=pilot(PEOPLE.good,5)},
  down(x,y){if(bot)return;const p=V.pickAt(x,y);grab(s,...p);if(s.drag)s.off=[s.drag.x-p[0],s.drag.z-p[1]]},
  move(x,y,on){if(!bot&&on&&s.drag){const p=V.pickAt(x,y);s.off[0]*=.96;s.off[1]*=.96;move(s,p[0]+s.off[0],p[1]+s.off[1])}},
  up(){if(!bot)drop(s)},drop(){if(!bot)drop(s)},
  key(k,on){if(k==='s'){if(on)s.kb=((s.kb??-1)+1)%s.pots.length,s.drag=s.pots[s.kb],s.tx=s.drag.x,s.tz=s.drag.z}else keys[k]=on?1:0},
  tick(dt){const play=G.mode==='play',home=G.mode==='home';if(play&&!bot){const x=keys.r-keys.l,z=keys.d-keys.u;if(x||z){if(!s.drag&&s.pots.length){s.drag=s.pots[s.kb??=0];s.tx=s.drag.x;s.tz=s.drag.z}move(s,s.tx+x*dt*7,s.tz+z*dt*7)}}
    acc+=dt;let n=0;while(acc>=DT&&n++<8){acc-=DT;if(bot)bot(s);step(s);events(play,home)}if(n>7)acc=0;if(home&&s.flood>.35)s.flood=.35;V.draw(s,dt,{still:G.still,home});
    if(s.dead){over+=dt;if(play&&over>.6&&!G.pic)G.pic=V.snap();if(play&&over>1.5){for(const k in s.bag)G.db.bag[k]=(G.db.bag[k]||0)+s.bag[k];G.end(s.score,tops(),600)}if(home&&over>2)G.home()}if(play)hud();G.A.frame({mode:G.mode,sky:s.sky,flood:s.flood,dead:s.dead,big:s.leaks.some(l=>l.big&&l.age>0)})},
  test:()=>({get s(){return s},run(n,d=DT){V.dry=true;for(let i=0;i<n;i++){if(i===n-1)V.dry=false;G.tick(d)}},bot(p){bot=p?pilot(PEOPLE[p],3):null},
    scene(t=0,seed=5,o={}){if(G.mode!=='play')G.play();V.reset();s=start(seed);bot=pilot(PEOPLE.master,3);V.dry=true;let g=0;while(s.t<t&&g++<4e4){s.flood=Math.min(s.flood,.2);G.tick(1/30)}drop(s);bot=null;V.dry=false;Object.assign(s,o);hud(1);return[s.t|0,s.sky,s.leaks.length,s.pots.length]}})});
const clock=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`,tops=()=>`빗방울 ${num(s.got)}개를 받고 ${clock(s.t)} 버팀${s.best>9?`. 잇달아 ${s.best}개`:''}`;
function hud(f){const t=[s.score,s.combo>9?s.combo:0,s.sky].join();if(t!==txt||f){txt=t;$('sc').textContent=num(s.score);$('ch').textContent=s.combo>9?`${s.combo}개 잇달아${s.combo>=25?` ×${1+Math.min(4,s.combo/25|0)}`:''}`:'';$('wv').innerHTML=`<b>${SKY[s.sky].n}</b>`}$('wt').firstChild.style.transform=`scaleX(${s.flood})`;$('wt').classList.toggle('hot',s.flood>.7)}
function events(play,home){for(const[n,a,b,c,d]of s.ev){V.ev(n,a,b,c,d);if(home&&(n==='step'||n==='catch'))G.A.ev(n,n==='step'?[a,0]:[a.k,a.id,a.w/a.cap,0]);if(!play)continue;
  if(n==='step')G.A.ev('step',[a,1,s.t]);else if(n==='catch'){G.A.ev('catch',[a.k,a.id,a.w/a.cap,1]);if(s.combo%25===0){G.pop(`${s.combo}개 잇달아`,'p',V.at(b.x,b.z,1.4));V.ev('cheer')}if(a.w/a.cap>.85&&!told.full){told.full=1;G.tip('차면 안쪽 창문으로 끌어가 쏟기',4200)}}
  else if(n==='miss'){G.A.ev('miss',d);if(d==='slosh'&&!told.sl){told.sl=1;G.tip('찬 그릇은 살살 끌기',2600)}if(d==='over'&&s.t-pops>1){pops=s.t;G.pop('넘침','no',V.at(a,b,1))}}
  else if(n==='dump'){G.A.ev('dump',b);G.pop('+'+num(c),'pt',V.at(a.x,a.z,1.3));if(d)G.pop('찰랑찰랑 두 배','sm',V.at(a.x,a.z,2));G.buzz(20)}
  else if(n==='leak')G.A.ev('leak');else if(n==='item'){G.A.ev('item');if(!told.item){told.item=1;G.tip('널빤지를 새는 자리에 갖다 대면 막힘',4200)}}
  else if(n==='seal'){G.A.ev('seal');G.hit(.08);G.buzz([20,30,20]);G.pop('막음 +200','big',V.at(a.x,a.z,1.4))}
  else if(n==='paw'){G.A.ev('paw');G.buzz(25)}else if(n==='shoo'){G.A.ev('shoo');G.pop('+30','pt',V.at(a.x,a.z,1))}
  else if(n==='grab')G.A.ev('grab');else if(n==='put')G.A.ev('put',a.k);else if(n==='pot'){if(s.t>1){G.A.ev('item');G.pop(`${POT[a.k].n} 하나 더`,'p',V.at(a.x,a.z,1.4))}}
  else if(n==='sky'){const S=SKY[a];if(a!=='drizzle')G.ban('',S.n,S.h,2400);G.A.ev('sky',a)}else if(n==='dead'){G.A.ev('dead');G.slow(.4,.6);G.buzz([60,40,90])}}s.ev.length=0}
G.run();
