// 화면과 조작을 잇는 곳. 규칙은 core.js, 3D 는 view.js, 소리는 sound.js, 진짜 이야기는 facts.js
import{shell,$}from'../kit/shell.js';import{makeView}from'./view.js';import{makeSound}from'./sound.js';import*as F from'./facts.js';
import{start,step,pilot,PEOPLE,FOOD,NOPE,WANT,SKY,LIFE,DT}from'./core.js';
let V=null;try{V=makeView($('c'))}catch(e){console.error(e)}let s,bot=null,acc=0,down=false,over=0,txt='';const num=n=>n.toLocaleString('ko-KR'),IDS=Object.keys(FOOD);
const G=shell({id:'toast',name:'번개 토스트',sub:'먹구름을 눌러 노릇하게 굽기',view:V,audio:makeSound(),facts:F,factTitle:'진짜 번개는 이럼',
  words:{day:'오늘의 주문',any:'아무 주문',go:'굽기 시작',again:'다시 굽기',book:'구워 본 것',first:'첫 번개',pic:'마지막 접시'},
  hud:'<div class="sc"><b id="sc">0</b><span id="ch"></span></div><div id="wv"><b></b><span></span></div><div id="lf" aria-hidden="true"></div>',
  count:db=>[IDS.filter(k=>db.bag[k]).length,IDS.length],
  book:db=>`<h2>구워 본 것 ${IDS.filter(k=>db.bag[k]).length}/${IDS.length}</h2><p>누르는 동안 번개가 내리고, 떼면 멈춤. 떼고 나서도 남은 열로 조금 더 익음.</p><ul class="pl">${IDS.map(k=>`<li class="${db.bag[k]?'':'no'}"><span>${db.bag[k]?FOOD[k].n:'?'}<br><small>${db.bag[k]?`${num(db.bag[k])}개`:''}</small></span></li>`).join('')}</ul>`,
  say:g=>`${num(g.score)}점. ${tops()}`,cardLine:g=>`${num(g.score)}점 · ${s.n}개 구움`,
  play(seed){V.reset();s=start(seed);bot=null;over=0;down=false;hud(1);if(G.db.runs<5)G.tip('꾹 눌러 굽다가, 칠판의 본보기 빛깔이 되면 떼기',6500)},
  demo(){V.reset();s=start(Math.random()*9e4|0);s.line=12;s.cur.w='mid';s.cur.t=1;for(const q of s.q)q.k=['croissant','corn','marsh','pizza'][Math.random()*4|0];bot=pilot({j:.02,slip:0},5)},
  down(){down=true},up(){down=false},drop(){down=false},key(k,on){if(k==='s')down=on},
  tick(dt){const play=G.mode==='play',home=G.mode==='home';acc+=dt;let n=0;while(acc>=DT&&n++<5){acc-=DT;step(s,bot?bot(s):play&&down);events(play)}if(n>5)acc=0;V.draw(s,dt,{still:G.still,home,demo:home});
    if(s.dead){over+=dt;if(play&&over>.5&&!G.pic)G.pic=V.snap();if(play&&over>1.3){for(const k in s.got)G.db.bag[k]=(G.db.bag[k]||0)+s.got[k];G.end(s.score,tops(),600)}if(home&&over>2)G.home()}if(play)hud();const c=s.cur;G.A.frame({mode:G.mode,on:s.on,p:c.nope?0:(c.p+(FOOD[c.k]?.c||0))/c.t,nope:!!c.nope,wet:c.wet>0,dead:s.dead,n:s.done,rain:s.sky==='rain'})},
  test:()=>({get s(){return s},run(n,d=DT){V.dry=true;for(let i=0;i<n;i++){if(i===n-1)V.dry=false;G.tick(d)}},hold(b){down=b},bot(p='master'){bot=p&&pilot(PEOPLE[p],3)},
    scene(n=0,seed=5,o={}){if(G.mode!=='play')G.play();V.reset();s=start(seed);bot=pilot({j:0,slip:0},3);V.dry=true;let g=0;while(s.done<n&&g++<2e5){s.life=3;G.tick(1/30)}bot=null;V.dry=false;Object.assign(s,o);hud(1);return[s.done,s.cur.k,s.sky]}})});
const tops=()=>{const L=Object.entries(s.got).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,n])=>`${FOOD[k].n} ${n}`);return L.length?`${L.join(', ')}개를 구움${s.perf?`. 딱 맞게 ${s.perf}번`:''}`:'하나도 못 구움'};
function hud(f){const t=s.score+'|'+s.combo+'|'+s.life+'|'+s.sky;if(t===txt&&!f)return;txt=t;$('sc').textContent=num(s.score);$('ch').textContent=s.combo>1?`${s.combo}번 잇달아`:'';$('wv').innerHTML=`<b>${SKY[s.sky].n}</b>`;$('lf').innerHTML='<i></i>'.repeat(s.life)+'<i class="x"></i>'.repeat(Math.max(0,LIFE-s.life))}
let told={};function events(play){for(const[n,a,b,c]of s.ev){if(n==='out')V.out(a,b,s);if(!play)continue;
  if(n==='next'){G.A.ev('slide');if(!G.db.bag['_'+a.k]&&(a.nope||a.w!=='mid')&&!told[a.nope?'nope':a.w]&&G.db.runs<6){told[a.nope?'nope':a.w]=1;G.tip(a.nope?`${NOPE[a.k].n}${/[가-힣]$/.test(NOPE[a.k].n)&&(NOPE[a.k].n.charCodeAt(NOPE[a.k].n.length-1)-44032)%28?'은':'는'} 굽지 말고 그냥 보내기`:`이번 것은 ${WANT[a.w].n}`,2600)}}
  else if(n==='zap'){G.A.ev('zap');G.buzz(15)}else if(n==='dry')G.A.ev('dry')
  else if(n==='out'){const at=V.at(2.1);G.A.ev('out',[b,a.k,s.combo,!!a.nope]);if(b>0){if(c)G.pop('+'+num(c),'pt',at);if(a.nope)G.pop('잘 참음','sm',[at[0],at[1]-46]);else{G.pop(b===3?'딱 맞음':b===2?'좋음':'아슬아슬',b===3?'big':'',[at[0],at[1]-54]);if(b===3){G.hit(.07);G.buzz([15,25,30]);G.flash(.18,120,'#ffe9a8')}}}else{G.hit(.09);G.flash(.35,160,a.nope?'#fff':'#40302a');G.buzz([50,30,70]);G.pop(a.nope?NOPE[a.k].o:b===-2?(a.p<.05?'날것 그대로':'덜 익음'):'숯','no',at)}}
  else if(n==='sky'){const S=SKY[a];if(a!=='clear')G.ban('',S.n,S.h,2400);G.A.ev('sky')}
  else if(n==='life'){G.pop('목숨 하나 더','p',[V.cw/2,V.ch*.3]);G.A.ev('life')}else if(n==='dead'){G.A.ev('dead');G.slow(.4,.6)}}s.ev.length=0}
G.run();
