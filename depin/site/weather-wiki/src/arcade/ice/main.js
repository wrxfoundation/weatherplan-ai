// 화면과 조작을 잇는 곳. 규칙은 core.js, 3D 는 view.js, 소리는 sound.js, 진짜 이야기는 facts.js
import{shell,$}from'../kit/shell.js';import{makeView}from'./view.js';import{makeSound}from'./sound.js';import*as F from'./facts.js';
import{start,step,shoot,pilot,PEOPLE,GOAL,ROAD,WHO,LIFE,DT,VMAX,STA,clamp}from'./core.js';
let V=null;try{V=makeView($('c'))}catch(e){console.error(e)}let s,bot=null,acc=0,over=0,txt='',hold=false,grab=null,pull=null,kx=0,kp=0,kh=0,told={};const num=n=>n.toLocaleString('ko-KR'),KEY=WHO.map((_,i)=>'w'+i);
const G=shell({id:'ice',name:'빙판 출근길',sub:'사람을 밀어 버스 문 앞에 딱 세우기',view:V,audio:makeSound(),facts:F,factTitle:'진짜 빙판길은 이럼',
  words:{day:'오늘의 출근길',any:'아무 길',go:'출근 시작',again:'다시 출근',book:'태워 보낸 사람',first:'첫 출근',pic:'마지막 사람'},
  hud:'<div class="sc"><b id="sc">0</b><span id="ch"></span></div><div id="wv"><b></b><span></span></div><div id="lf" aria-hidden="true"></div><div id="st" aria-hidden="true"><i></i></div>',
  count:db=>[KEY.filter(k=>db.bag[k]).length,KEY.length],
  book:db=>`<h2>태워 보낸 사람 ${KEY.filter(k=>db.bag[k]).length}/${KEY.length}</h2><p>뒤로 당겼다 놓으면 미끄러짐. 미끄러지는 동안 꾹 누르면 펭귄이 앞을 쓸어 더 멀리, 더 곧게 감.</p><ul class="pl">${WHO.map((n,i)=>`<li class="${db.bag['w'+i]?'':'no'}"><span>${db.bag['w'+i]?n:'?'}<br><small>${db.bag['w'+i]?`${num(db.bag['w'+i])}명`:''}</small></span></li>`).join('')}</ul>`,
  say:g=>`${num(g.score)}점. ${tops()}`,cardLine:g=>`${num(g.score)}점 · ${s.ride}명 태움`,
  play(seed){V.reset();s=start(seed);bot=null;over=0;hold=false;grab=pull=null;kh=0;told={};hud(1);if(G.db.runs<6)G.tip('뒤로 당겼다 놓기. 과녁 가운데에 세우면 됨',7000)},
  demo(){V.reset();s=start(Math.random()*9e4|0);s.n=6;s.st='rest';s.g3=1;s.age=9;bot=pilot({j:.5,k:.012,w:.05,use:1,demo:1},5)},
  down(x,y){if(s.st==='aim')grab=[x,y];else hold=true},
  move(x,y){if(grab)pull=aim(x-grab[0],y-grab[1])},
  up(){if(grab&&pull&&s.st==='aim'&&pull.p>.06)shoot(s,pull.a,pull.v);grab=pull=null;hold=false},drop(){grab=pull=null;hold=false},
  key(k,on){if(k==='s'){if(s.st==='aim'){if(on){kh=1;kp=0}else if(kh){if(pull)shoot(s,pull.a,pull.v);kh=0;pull=null}}else hold=on}if(k==='l')kx=on?-1:kx<0?0:kx;if(k==='r')kx=on?1:kx>0?0:kx},
  tick(dt){const play=G.mode==='play',home=G.mode==='home';if(play&&s.st==='aim'&&!grab){if(kx)ka=clamp(ka+kx*dt*.5,-.8,.8);if(kh){kp=(kp+dt*.55)%2;const p=kp>1?2-kp:kp;pull={a:ka,p,v:vel(p)}}else if(kx)pull={a:ka,p:.35,v:vel(.35)}}
    acc+=dt;let n=0;while(acc>=DT&&n++<16){acc-=DT;step(s,bot?bot(s):play&&hold);events(play)}if(n>15)acc=0;if(home&&s.life<9)s.life=9;if(home&&bot&&s.st==='aim'&&s.age>.35&&s.best){const p=clamp((s.age-.35)*1.5,0,1);V.draw(s,dt,{still:G.still,home,pull:{a:s.best.a,p:p*pow(s.best.v),v:s.best.v}})}else V.draw(s,dt,{still:G.still,home,pull:play&&s.st==='aim'?pull:null});
    if(s.dead){over+=dt;if(play&&over>.7&&!G.pic)G.pic=V.snap();if(play&&over>1.5)G.end(s.score,tops(),600)}if(play)hud();const v=Math.hypot(s.p.vx,s.p.vz);G.A.frame({mode:G.mode,v:s.st==='go'?v:0,sw:s.sw,dead:s.dead,n:s.n,pull:pull?pull.p:0,late:s.st==='aim'&&s.time<4,wind:Math.abs(s.wind)})},
  test:()=>({get s(){return s},shoot(a,v){shoot(s,a,v)},pull(p){pull=p},hold(b){hold=b},run(n,d=1/60){V.dry=true;for(let i=0;i<n;i++){if(i===n-1)V.dry=false;G.tick(d)}},
    scene(n=0,seed=5,o={}){if(G.mode!=='play')G.play();V.reset();s=start(seed);bot=pilot(PEOPLE.master,3);V.dry=true;let g=0;while((s.n<n||s.st!=='aim')&&g++<4e4){s.life=3;s.dead=0;G.tick(1/30)}bot=null;V.dry=false;Object.assign(s,o);hud(1);return[s.n,s.road,s.g.k,s.g.z.toFixed(1),s.ppl.length,s.obs.map(q=>q.k).join()]}})});
let ka=0;const vel=p=>2.2+(VMAX-2.2)*p,pow=v=>clamp((v-2.2)/(VMAX-2.2),0,1);
function aim(dx,dy){const L=clamp(Math.min(V.cw,V.ch)*.62,190,330),d=Math.hypot(dx,dy),p=clamp(d/L,0,1);if(dy<4&&d<14)return null;const a=clamp(Math.atan2(-dx,Math.max(dy,1)),-.85,.85);return{a,p,v:vel(p)}}
const tops=()=>s.ride?`${s.ride}명을 제때 보냄${s.hit?`. 한가운데 ${s.hit}번`:''}`:'아무도 못 탐';
function hud(f){const tl=s.st==='aim'?Math.ceil(s.time):'';const t=[s.score,s.combo,s.life,s.road,s.g.k,tl].join();if(t!==txt||f){txt=t;$('sc').textContent=num(s.score);$('ch').textContent=s.combo>1?`${s.combo}번 잇달아`:'';$('wv').innerHTML=`<b>${GOAL[s.g.k].n}${tl!==''?` ${tl}초`:''}</b><span>${s.road==='plain'?'':ROAD[s.road].n}</span>`;$('wv').classList.toggle('hot',tl!==''&&tl<4);$('lf').innerHTML='<i></i>'.repeat(s.life)+'<i class="x"></i>'.repeat(Math.max(0,LIFE-s.life))}const b=$('st');b.style.opacity=s.st==='go'?1:0;b.firstChild.style.transform=`scaleX(${clamp(s.sta/STA,0,1)})`}
function events(play){for(const[n,a,b,c]of s.ev){V.ev(n,a,b,s);if(!play)continue;
  if(n==='go'){G.A.ev('go',a);G.buzz(20);if(G.db.runs<6&&s.n<3)G.tip('모자라겠으면 꾹 눌러 쓸기',2600)}
  else if(n==='wall'){G.A.ev('wall',b);G.buzz(15)}else if(n==='burst'){G.A.ev('burst');G.hit(.05);G.buzz(30)}else if(n==='hit'||n==='thud'){G.A.ev('hit',b);G.hit(.05);G.buzz(30)}else if(n==='bump'){G.A.ev('bump',b);G.hit(.06);G.buzz([20,20,20])}
  else if(n==='pick'){G.A.ev('pick',s.got);G.pop('+'+b,'pt',V.at(s))}
  else if(n==='bank')G.pop('벽 맞고 +100','sm',[V.cw/2,V.ch*.24]);else if(n==='mate')G.pop('같이 태움 +200','p',V.at(s,2.5,a))
  else if(n==='out'){const at=V.at(s,2.2);G.A.ev('out',[a,s.combo,s.g.k]);if(a){const k='w'+s.w;G.db.bag[k]=(G.db.bag[k]||0)+1;G.pop('+'+num(b),'pt',at);G.pop(a===3?'딱 문 앞':a===2?'좋음':'아슬아슬',a===3?'big':'',[at[0],at[1]-54]);if(a===3){G.hit(.08);G.slow(.45,.35);G.buzz([15,25,30])}}else{G.buzz([50,30,70]);G.pop(c===undefined?'늑장':GOAL[s.g.k].o,'no',at)}}
  else if(n==='next'){G.A.ev('next');const r=s.road;if(r!=='plain'&&!told[r]){told[r]=1;G.ban('',ROAD[r].n,ROAD[r].h,2600)}}
  else if(n==='life'){G.pop('목숨 하나 더','p',[V.cw/2,V.ch*.3]);G.A.ev('life')}else if(n==='dead')G.A.ev('dead')}s.ev.length=0}
G.run();
