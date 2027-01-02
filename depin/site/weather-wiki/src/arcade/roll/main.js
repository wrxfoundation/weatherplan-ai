// 화면과 조작을 잇는 곳. 규칙은 core.js, 3D 는 view.js, 소리는 sound.js, 진짜 이야기는 facts.js
import{shell,$}from'../kit/shell.js';import{makeView}from'./view.js';import{makeSound}from'./sound.js';import*as F from'./facts.js';
import{start,step,pilot,PEOPLE,THING,IDS,SKY,DT,clamp,far,R0}from'./core.js';
let V=null;try{V=makeView($('c'))}catch(e){console.error(e)}
let s,bot=null,acc=0,u=0,drag=null,keys={l:0,r:0},over=0,bounce=0;const cm=v=>far(v/100);
const G=shell({id:'roll',name:'눈덩이가 커진다',sub:'저보다 작은 것은 모두 붙이기',view:V,audio:makeSound(),facts:F,fmt:cm,factTitle:'눈은 정말 이렇게 불어남',
  words:{day:'오늘의 비탈',any:'아무 비탈',go:'굴리기',again:'다시 굴리기',book:'붙여 본 것',first:'첫 눈덩이',pic:'온갖 것이 붙은 눈덩이'},
  count:db=>[IDS.filter(k=>db.bag[k]).length,IDS.length],
  book:db=>`<h2>붙여 본 것 ${IDS.filter(k=>db.bag[k]).length}/${IDS.length}</h2><p>눈덩이가 그것보다 커야 붙음.</p><ul class="pl">${IDS.map(k=>`<li class="${db.bag[k]?'':'no'}"><span>${db.bag[k]?THING[k][0]:'?'}<br><small>${db.bag[k]?`${db.bag[k].toLocaleString('ko-KR')}번`:far(THING[k][1]*2)}</small></span></li>`).join('')}</ul>`,
  say:g=>`지름 ${cm(g.score)}까지 굴렸음. ${tops()}`,cardLine:g=>`지름 ${cm(g.score)}`,
  play(seed){V.reset();s=start(seed);bot=null;over=0;u=0;drag=null;keys={l:0,r:0};hud(1);if(G.db.runs<4)G.tip(G.touch?'손가락을 대고 좌우로 끌기':'좌우로 끌거나 화살표 글쇠',4200)},
  demo(){V.reset();s=start(Math.random()*9e4|0);s.R=s.top=.6+Math.random()*3;while(s.rank<20&&s.R*2>=[.5,1,2,5,12][s.rank])s.rank++;s.z=0;bot=pilot(PEOPLE.good,7);for(let i=0;i<420;i++){step(s,bot(s));V.got=0;for(const e of s.ev)if(e[0]==='got'){}s.ev.length=0}s.h=1;over=0},
  down(x){drag={x,c:x}},move(x,y,d){if(d&&drag){drag.c=x;const m=V.cw*.16;if(Math.abs(drag.c-drag.x)>m)drag.x=drag.c-Math.sign(drag.c-drag.x)*m}},up(){drag=null},drop(){drag=null;keys={l:0,r:0}},key(k,on){if(k in keys)keys[k]=on?1:0},
  tick(dt){const play=G.mode==='play';if(play){const m=Math.min(70,V.cw*.15),w=keys.l||keys.r?keys.r-keys.l:drag?clamp((drag.c-drag.x)/m,-1,1):0;u+=(w-u)*Math.min(1,dt*18)}
    acc+=dt;let n=0;while(acc>=DT&&n++<5){acc-=DT;step(s,bot?bot(s):u);events(play)}if(n>5)acc=0;V.draw(s,dt,{still:G.still,home:G.mode==='home',demo:!play});
    if(s.dead){over+=dt;if(play&&over>1.5){for(const k in s.cnt)G.db.bag[k]=(G.db.bag[k]||0)+s.cnt[k];G.end(Math.round(s.top*200),`${s.n.toLocaleString('ko-KR')}개를 붙였음. ${tops()}`,700)}if(G.mode==='home'&&over>2.4)c_demo()}
    if(play)hud();G.A.frame({mode:G.mode,v:s.v,on:s.on,gust:Math.abs(s.gust),sky:s.sky,dead:s.dead,lv:Math.log2(s.R/R0)})},
  test:g=>({get s(){return s},far,
    // 그 크기의 눈덩이로 sec 초 굴린 뒤의 모습
    scene(R=1,sec=6,sky='clear',seed=5,o={}){if(g.mode!=='play')g.play();V.reset();s=start(seed);s.R=s.top=R;s.t=o.t??60;s.rank=99;s.sky=sky;s.skyT=-sec;bot=pilot(PEOPLE[o.p||'good'],3);for(let i=0;i<sec*60&&!s.dead;i++){step(s,bot(s));if(o.h)s.h=o.h;V.dry=true;if(i%2)V.draw(s,DT*2);for(const e of s.ev)if(e[0]==='got')V.stick(s,e[1]);s.ev.length=0}for(let i=0;i<8;i++){V.dry=i<7;V.draw(s,.02,{})}hud(1);return[far(s.R*2),s.v,s.h,s.n]},die(){s.h=0}})});
const c_demo=()=>{G.home()};
const tops=()=>{const L=Object.entries(s.cnt).sort((a,b)=>THING[b[0]][1]-THING[a[0]][1]).slice(0,3).map(([k,n])=>`${THING[k][0]} ${n}`);return L.length?`${L.join(', ')}까지 붙었음.`:'아무것도 못 붙였음.'};
let lastTxt='';function hud(f){const t=far(s.R*2);if(t!==lastTxt||f){$('sc').textContent=lastTxt=t}$('ch').textContent=s.combo>2?`${s.combo}개 잇달아`:'';const S=SKY[s.sky],g=s.gust;$('wv').innerHTML=`<b>${S.n}</b><span>${Math.abs(g)>.3?(g>0?'바람 →':'← 바람'):s.h<.35?'금이 많이 갔음':''}</span>`}
function events(play){for(const[n,a,b]of s.ev){
  if(n==='got'){V.stick(s,a);if(play){G.A.ev('got',[Math.min(14,b),a.s/s.R,a.id]);const k=!G.db.bag[a.id]&&s.cnt[a.id]===1,at=V.toScreen(s.x/s.R,2.4,0);if(a.s>s.R*.55||k)G.pop(THING[a.id]?.[0]||'','sm',at);if(a.s>s.R*.6){G.buzz(14);G.hit(.035)}}}
  else if(n==='hit'){V.bonk(s,a);if(play){G.A.ev('hit',s.h);G.hit(.09);G.flash(.45,160);G.buzz([50,30,60]);G.pop('쿵','big',V.toScreen(s.x/s.R,2.6,0));if(G.db.runs<4)G.tip('저보다 큰 것은 피하기. 금이 가면 새로 쌓인 눈밭에서 메우기',3200)}}
  else if(n==='graze'){V.graze(s,a);if(play){G.pop('스침','p',V.toScreen(s.x/s.R,2.2,0));G.A.ev('graze')}}
  else if(n==='rank'&&play){G.ban(far(s.R*2),a,'',2000);G.A.ev('rank',s.rank)}
  else if(n==='sky'&&play){const S=SKY[a];if(a!=='clear'){G.ban('',S.n,S.h,2200);G.A.ev('sky')}}
  else if(n==='dead'){if(play){G.pic=V.photo();G.A.ev('dead');G.slow(.35,.9);G.flash(.8,260);G.buzz([90,40,120])}V.burst(s)}}s.ev.length=0}
G.run();
