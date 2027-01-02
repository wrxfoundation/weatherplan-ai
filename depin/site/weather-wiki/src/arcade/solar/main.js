// 화면과 조작을 잇는 곳. 규칙은 core.js, 3D 는 view.js, 소리는 sound.js, 진짜 이야기는 facts.js
import{shell,$}from'../kit/shell.js';import{makeView,SG}from'./view.js';import{makeSound}from'./sound.js';import*as F from'./facts.js';import*as C from'./core.js';
const{KIT,BK,WX,CARD,SE,STANCE,PLOT,GOAL,N,DT,ix,clamp}=C;
let V=null;try{V=makeView($('c'))}catch(e){console.error(e)}
let s,demo=null,tool=null,fast=0,acc=0,over=0,pid=0,drag=null,ins=null,hover=null,ht=0,coin=0,shown=0,combo=0,wipeT=0,fresh=false,ready=false,sellK=false;
const num=n=>Math.round(n).toLocaleString('ko-KR'),won=n=>num(n)+'만',sv=(d,w=24)=>`<svg viewBox="0 0 ${w} 24" aria-hidden="true">${d}</svg>`,CL='<path d="M7 15.5h10a3.6 3.6 0 0 0 .4-7.2A5.4 5.4 0 0 0 7.2 7.4 4.1 4.1 0 0 0 7 15.5z"/>',SU='<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>';
const IC={clear:SU,part:'<path d="M8.5 4v1.5M3.6 6l1.1 1M2.5 11H4M13 6l-1 1"/><path d="M5.6 11.6a3.4 3.4 0 0 1 6-3"/><path d="M9 19h8.6a3.2 3.2 0 0 0 .3-6.4 4.8 4.8 0 0 0-9-.8A3.6 3.6 0 0 0 9 19z"/>',over:CL+'<path d="M6 19.5h12"/>',rain:CL+'<path d="M8 18.5l-1 2.5M12.5 18.5l-1 2.5M17 18.5l-1 2.5"/>',jang:CL+'<path d="M6.5 18l-1.6 4M10.5 18l-1.6 4M14.5 18l-1.6 4M18.5 18l-1.6 4"/>',shower:CL+'<path d="M12.5 13.5 10 18h3.4l-2 4"/>',hail:CL+'<circle cx="7.5" cy="19.5" r="1.3"/><circle cx="12.3" cy="21" r="1.3"/><circle cx="17" cy="19" r="1.3"/>',typhoon:'<circle cx="12" cy="12" r="2.3"/><path d="M12 6a6 6 0 0 1 6 6c0 4-3 7.5-7.5 8.500M12 18a6 6 0 0 1-6-6c0-4 3-7.5 7.5-8.5"/>',heat:'<path d="M9.5 13.800V5a2.5 2.5 0 0 1 5 0v8.800a4.5 4.5 0 1 1-5 0z"/><path d="M12 8v9"/><path d="M18 5h3M18 9h3"/>',dust:'<path d="M3 8h11a2.6 2.6 0 1 0-2.5-3.300M3 12h15.500a2.6 2.6 0 1 1-2.5 3.300M3 16h8a2.3 2.3 0 1 1-2.2 3"/>',snow:'<path d="M12 3v18M4.2 7.500l15.6 9M19.8 7.500l-15.6 9M9.5 4.5 12 7l2.5-2.500M9.5 19.5 12 17l2.5 2.5"/>',cold:'<path d="M9.5 13.800V5a2.5 2.5 0 0 1 5 0v8.800a4.5 4.5 0 1 1-5 0z"/><path d="M19 4v6M16.5 5.500l5 3M21.5 5.500l-5 3"/>',fog:'<path d="M4 7h16M6 11h12M3 15h18M7 19h10"/>',eclipse:'<circle cx="12" cy="12" r="7.5"/><path d="M15.5 5.400a7.5 7.5 0 0 0 0 13.2"/>'};
const CI={glass:'<path d="M5 4h14v16H5zM8 4v16M5 9h3M5 15h3M12 8l4 4"/>',mist:CL+'<path d="M8 19h.01M12 19h.01M16 19h.01M10 21.500h.01M14 21.500h.01"/>',sheep:'<path d="M6 14a4 4 0 0 1 1-7.5 4.5 4.5 0 0 1 8-.5 4 4 0 0 1 2 7.5 3 3 0 0 1-3 2.500H9a3 3 0 0 1-3-2zM9 16v4M14 16v4"/><circle cx="19" cy="10" r="2"/>',robot:'<path d="M5 9h14v9H5zM12 9V5M9 13h.01M15 13h.01M3 20h18"/><circle cx="12" cy="4" r="1"/>',bif:'<path d="M4 16 9 6h11l-5 10zM12 20v-4M4 20h6M14 20h6"/>',edge:CL+'<path d="M19 3l-1.5 2M21.5 7H19M6 19l-1 2M12 19v2M18 19l1 2"/>',fore:'<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 6 6M10 7v3l2 2"/>',noon:SU,led:'<path d="M9 17h6M10 20h4M8 14a6 6 0 1 1 8 0c-.8.8-1 1.8-1 3H9c0-1.2-.2-2.2-1-3z"/>',cell:'<path d="M5 8h13v9H5zM18 11h2.500v3H18M8 11v3M11.5 11v3M15 11v3"/>',deal:'<path d="M4 12 12 4h7v7l-8 8z"/><path d="M15.5 8.500h.01"/>',trade:'<path d="M4 9h14l-3-3M20 15H6l3 3"/>',feast:'<path d="M4 20 9 8l7 7zM14 4v3M19 6l-2 2M20 11h-3"/>',salt:'<path d="M8 4h8v3l2 3v9H6v-9l2-3zM9 15c1-1.5 2 .5 3-1s2 .5 3-1"/>'};
const TIP={p:'칸을 누르거나 끌어서 놓기',w:'늦은 오후에 많이 만듦',s:'키가 커서 뒤쪽 칸에 그늘이 짐',b:'그늘진 자리에 놓아도 됨',t:'가까운 거울이 볕을 모아 줌',m:'탑에서 세 칸 안에 놓기'};
const hud=`<div class="sc"><b id="sc">0</b><span id="ch"></span><div id="tr"><span>믿음</span><i></i></div></div><button id="sp" class="rb" aria-label="빠르게">1배</button><div id="dy"><b></b><span></span><ul id="fc" aria-label="앞날 예보"></ul></div><p id="goal"></p><div id="warn" hidden></div><div id="lots"></div><div id="ins" hidden></div>
<div id="dock"><div id="fl2"><div class="f"></div><div id="bt"><i></i><i></i><span></span></div><canvas id="pr" width="208" height="68" aria-label="오늘 전기값"></canvas></div><div id="bk2" role="group" aria-label="짓기"></div><div id="ac"><div id="pose" role="radiogroup" aria-label="패널 자세">${STANCE.map(([a,b],i)=>`<button role="radio" data-s="${i}" aria-checked="${!i}">${a}<small>${b}</small></button>`).join('')}</div><div id="tg"><button id="by">사 오기<small></small></button><button id="sl">팔기<small></small></button></div></div></div><div id="pick" hidden></div>`;
const KEYS=Object.keys(WX);
const G=shell({id:'solar',name:'볕 들 날',sub:'빈 들판에서 시작하는 태양 발전소',view:V,audio:makeSound(),facts:F,factTitle:'진짜 태양광은 이럼',hud,fmt:v=>num(v)+'만 원',
  words:{day:'오늘의 들판',any:'아무 들판',go:'발전소 짓기',again:'다시 짓기',book:'겪은 날씨',first:'한 해에 10분쯤',pic:'마지막 저녁의 발전소'},
  count:db=>[KEYS.filter(k=>db.bag[k]).length,KEYS.length],
  book:db=>`<h2>겪은 날씨</h2><ul class="wl">${KEYS.filter(k=>db.bag[k]).map(k=>`<li>${sv(IC[k])}<div><b>${WX[k].n}</b><span>${WX[k].t||({clear:'볕이 가장 고른 날',part:'구름 그림자가 지나가고, 가장자리는 더 밝음',over:'곧은 볕은 없어도 조금은 만듦'}[k]||'')}</span></div></li>`).join('')}</ul>${KEYS.some(k=>!db.bag[k])?`<p class="wn">아직 못 만난 날씨 ${KEYS.filter(k=>!db.bag[k]).map(k=>sv(IC[k])).join('')}</p>`:''}`,
  say:g=>`${C.rank(g.score)}, ${num(g.score)}만 원. ${line()}`,cardLine:g=>`${C.rank(g.score)} · ${num(g.score)}만 원`,
  play(seed){ui0();V.reset();close();const r=!fresh&&saved();fresh=false;s=r||C.start(seed);if(!r)clear();demo=null;tool=null;over=0;fast=0;speed(0);shown=s.cash;$('pick').hidden=true;$('goal').dataset.k='';lastD=-1;paint(true);if(s.pick)showPick();if(!r&&G.db.runs<4)G.tip('아래에서 패널을 고르고, 밭의 빈칸을 누르기',6500)},
  demo(){V.reset();close();demo=show();s=demo;homeUi()},
  down(x,y,mouse){if(!s||s.pick)return;close();const p=V.pick(x,y);if(!p)return;drag={x,y,p:null,did:0,moved:0,tool};touch(p,1)},
  move(x,y,held){if(!s||s.pick)return;if(!held){hover=V.pick(x,y);return}if(!drag)return;const d=Math.hypot(x-drag.x,y-drag.y),n=Math.max(1,Math.ceil(d/12));for(let i=1;i<=n;i++){const p=V.pick(drag.x+(x-drag.x)*i/n,drag.y+(y-drag.y)*i/n);if(p&&(!drag.p||p[0]!==drag.p[0]||p[1]!==drag.p[1])){drag.moved++;touch(p,0)}}drag.x=x;drag.y=y},
  up(){if(drag&&!drag.did&&!drag.moved&&drag.p)inspect(drag.p);drag=null},drop(){drag=null;if(s){s.sell=s.buy=false}press('sl',0);press('by',0)},
  key(k,on){if(k==='s')hold('sl',on)},
  tick(dt,raw){const play=G.mode==='play',home=G.mode==='home'||demo;
    if(demo){acc+=dt;while(acc>=DT){acc-=DT;demoStep(s)}}else if(s&&!s.dead&&!s.won&&play){acc+=dt*[1,2,3][fast];let n=0;while(acc>=DT&&n++<14&&!s.pick){acc-=DT;C.step(s)}if(n>=14)acc=0;events()}
    if(!s)return;const u=C.sun(s.d,s.h);V.draw(s,dt,{still:G.still,home,tool:play?tool:null});if(play){const p=G.touch?null:hover;V.cursor(tool&&p&&!s.pick?p:null,tool&&p&&!C.can(s,tool,p[0],p[1]));ht-=raw;if(ht<0){ht=.1;paint()}shown+=(s.cash-shown)*Math.min(1,raw*9);money();place()}
    if(s.dead||s.won){over+=raw;if(play&&over>.25&&!G.pic)G.pic=V.photo(s);if(play&&over>1.1){clear();G.end(C.value(s),s.won?`${C.rank(C.value(s))}. ${line()}`:`${SE[C.season(s.d)]} ${s.d%6+1}일째, 마을이 다른 데서 전기를 받기로 했음`,500)}}
    if(V.boom){V.boom=0;G.A.ev('boom')}if(s.evt?.on&&s.evt.k==='hail')G.A.ev('ice');const K=C.sky(s),k=s.wx[s.d].k,wet=k==='rain'||k==='jang'||k==='typhoon'||k==='shower'&&K.g>.5;G.A.frame({mode:G.mode,night:u.u<-.06,gen:s.gen||0,wind:k==='typhoon'?.25+.75*K.g:k==='dust'?.35:.06,rain:wet?1:0,hail:s.evt?.on&&s.evt.k==='hail',fast,bad:s.out>.2})},
  test:()=>({get s(){return s},C,step(n=1){for(let i=0;i<n;i++)C.step(s)},run(n,d=DT){V.dry=true;for(let i=0;i<n;i++){if(i===n-1)V.dry=false;G.tick(d)}},tool(k){setTool(k)},close,
    // 아무 날 아무 때의 발전소: lay(밭을 얼마나 채웠나 0~1)
    scene(d=2,h=12,k=null,lay=1,o={}){if(G.mode!=='play'){fresh=true;G.play()}V.reset();demo=null;s=lay?show(lay):C.start(5);s.d=d;s.h=h;if(k){s.wx[d].k=k;s.cl=[];for(let i=0;i<WX[k].c;i++)s.cl.push({x:1+i*2.3,z:1.5+(i*2.7)%6,r:1.5,v:.6,q:.5})}s.ver++;Object.assign(s,o);V.dry=true;for(let i=0;i<40;i++){const q=s.h;if(!s.pick)C.step(s);s.h=q}s.ev.length=0;for(let i=0;i<60;i++)V.draw(s,.05,{tool});V.dry=false;shown=s.cash;lastD=-1;paint(true);place();G.tick(.001);return[s.gen,s.use,s.bat]}})});
const line=()=>s?`집 ${num(s.home)}채의 밤을 밝힘${s.tot.sold>1?`. 내다 판 전기 ${num(s.tot.sold)}kWh`:''}`:'';
// ── 담아 두기
const today=()=>new Date(Date.now()+324e5).toISOString().slice(0,10),key=()=>G.db.mode==='day'?today():'any';
function saved(){const r=G.db.run;if(!r||r.k!==key())return null;return C.unpack(r.s)}
const keep=()=>{G.db.run={k:key(),s:C.pack(s)};G.save()},clear=()=>{delete G.db.run;G.save()};
// ── 처음 화면의 발전소
function show(lay=1){const q=C.start(7);q.land=[1,1,1,1,1];q.ft=q.ft.map(f=>f===2?2:0);q.g.fill(null);q.cash=1e7;const L=[];const at=(k,x,z,l=0)=>L.push([k,x,z,l]);at('t',3,6);for(const[x,z]of[[1,7],[2,7],[4,7],[5,7],[1,6],[2,6],[4,6],[5,6],[2,5],[3,5],[4,5]])at('m',x,z);for(const[x,z]of[[6,7],[7,7],[6,6],[7,6],[0,7]])at('b',x,z,1);for(let x=0;x<8;x++)for(let z=0;z<5;z++){if(x>5&&z>1)at('p',x,z);else if(z===4&&x<6)at('s',x,z,x%3===1?2:1);else if(z<3)at(x===0?'w':'p',x,z,z===2?1:0)}q.ft[ix(0,3)]=q.ft[ix(5,3)]=1;for(const[k,x,z,l]of L.slice(0,Math.ceil(L.length*lay))){if(C.build(q,k,x,z))q.g[ix(x,z)].l=l}q.cash=1840;q.home=Math.round(20+120*lay);q.trust=92;q.bat=C.batCap(q)*.7;q.salt=C.saltCap(q)*.6;q.card=['sheep'];q.ev=[];q.d=2;q.h=10.2;q.wx[2].k='part';q.cl=[{x:2,z:3,r:1.7,v:.6,q:.5},{x:7,z:6,r:1.9,v:.5,q:.2}];return q}
function demoStep(q){const c=q.cash;C.step(q,DT*.9);q.ev.length=0;q.cash=c;q.trust=92;q.pick=null;q.bat=Math.max(q.bat,60);for(const g of q.g)if(g)g.du=Math.min(g.du,.1);if(q.d!==2){q.d=2;q.wx[2].k='part'}if(q.h>27)q.h=5.3}
function homeUi(){let b=$('nw');if(!b){b=document.createElement('button');b.id='nw';b.textContent='새로 시작';$('go').after(b);b.addEventListener('click',()=>{fresh=true;G.play()});$('re2').addEventListener('click',()=>{fresh=true},true);$('again').addEventListener('click',()=>{fresh=true},true);document.querySelector('.seg').addEventListener('click',()=>homeUi())}const r=saved();b.hidden=!r;$('go').textContent=r?`이어 하기 · ${SE[C.season(r.d)]} ${r.d%6+1}일`:'발전소 짓기'}
// ── 판
let lastD=-1,dockH=0;
function ui0(){if(ready)return;ready=true;$('bk2').innerHTML=BK.map(k=>`<button data-k="${k}"><img alt="" src="${V.thumb(k)}"><span>${KIT[k].n}</span><b></b></button>`).join('');
  $('bk2').addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.k;if(k)setTool(tool===k?null:k)});$('pose').addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.s;if(k!==undefined&&s&&!s.pick)C.stance(s,+k);e.target.closest('button')?.blur()});$('sp').addEventListener('click',()=>{speed((fast+1)%3);$('sp').blur()});
  for(const id of['sl','by']){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);G.A.start();hold(id,1)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>hold(id,0))}
  addEventListener('keydown',e=>{if(G.mode!=='play'||!s||e.repeat)return;if(s.pick){if(/^Digit[123]$/.test(e.code))take(+e.code.slice(5)-1);return}const d=e.code.match(/^Digit([1-6])$/);if(d)setTool(tool===BK[d[1]-1]?null:BK[d[1]-1]);const q={KeyZ:0,KeyX:1,KeyC:2}[e.code];if(q!==undefined)C.stance(s,q);if(e.code==='KeyB')hold('by',1);if(e.code==='KeyF')speed((fast+1)%3)});addEventListener('keyup',e=>{if(e.code==='KeyB')hold('by',0)});
  new ResizeObserver(()=>dock()).observe($('dock'));dock()}
const dock=()=>{const d=$('dock');if(!d.offsetHeight)return;const r=d.getBoundingClientRect(),h=innerHeight-r.top;if(Math.abs(h-dockH)<1)return;dockH=h;V.dock=h;document.body.style.setProperty('--dk',h+'px');V.top=V.cw<700?118:60;V.refit()};
const press=(id,v)=>$(id)?.classList.toggle('dn',!!v);function hold(id,v){if(!s||v&&(G.mode!=='play'||s.pick))return;if(id==='sl')s.sell=!!v;else s.buy=!!v;press(id,v);if(v&&id==='sl'&&s.bat+s.salt<1)G.tip('모아 둔 전기가 없음',1500);if(v&&id==='by'){if(!C.batCap(s))G.tip('축전지가 있어야 담음',1500);else if(s.bat>=C.batCap(s)-.5)G.tip('축전지가 가득함',1500)}}
const speed=f=>{fast=f;if($('sp'))$('sp').textContent=[1,2,3][f]+'배'};
function setTool(k){tool=k;close();G.A.ev('tool');for(const b of $('bk2').children)b.classList.toggle('on',b.dataset.k===k);if(k&&(G.db.tips=G.db.tips||{})[k]!==1){G.db.tips[k]=1;G.tip(TIP[k],3200)}paint()}
// 칸을 건드림: 닦기 · 고치기가 먼저, 그다음 짓기
function touch(p,first){drag.p=p;const[x,z]=p,i=ix(x,z),q=s.g[i];if(q){const sn=q.sn>.12,br=q.br;const r=C.wipe(s,x,z);if(r){drag.did=1;if(r<3){const t=performance.now();combo=t-wipeT<500?combo+1:0;wipeT=t}return}if(br&&first){const c=C.fixCost(s,q);if(s.cash<c)no(`고치는 데 ${won(c)} 원`,p);drag.did=1}return}
  if(drag.tool&&C.owns(s,x,z)&&s.ft[i]!==1){const c=C.can(s,drag.tool,x,z);if(!c){C.build(s,drag.tool,x,z);drag.did=1}else{if(first||c==='돈이 모자람'&&!drag.no){no(c,p);drag.no=1}drag.did=1}}}
const no=(t,p)=>{G.A.ev('no');G.pop(t,'sm',V.at(p[0],p[1]))};
// 칸 살피기
function inspect([x,z]){const i=ix(x,z),q=s.g[i],e=$('ins');if(!q&&s.ft[i]!==1||!C.owns(s,x,z))return;ins=[x,z];e.hidden=false;if(!q)e.innerHTML=`<b>나무</b><p>뒤쪽 칸에 그늘을 드리움</p><div><button class="y" data-a="cut">베기 ${C.treeCost(s)}만</button></div>`;else{const c=C.upCost(s,q),w=q.k!=='b'&&q.k!=='t',v=Math.round(q.c*.6/5)*5;e.innerHTML=`<b>${C.LVN[q.l]?C.LVN[q.l]+' ':''}${KIT[q.k].n}</b><p class="o"></p><div>${c?`<button class="y" data-a="up"${s.cash<c?' disabled':''}>올리기 ${num(c)}만</button>`:''}<button data-a="raze">치우기 +${num(v)}만</button></div>`}G.A.ev('tool');insNow();e.onclick=ev=>{const a=ev.target.dataset.a;if(!a)return;const[x,z]=ins;if(a==='up')C.up(s,x,z);if(a==='raze')C.raze(s,x,z);if(a==='cut'&&!C.cut(s,x,z))G.A.ev('no');close()}}
const close=()=>{ins=null;const e=$('ins');if(e)e.hidden=true};
function insNow(){if(!ins)return;const[x,z]=ins,q=s.g[ix(x,z)],o=$('ins').querySelector('.o');if(q&&o)o.textContent=q.k==='b'?`${Math.round(C.BAT*C.LV[q.l]*(C.has(s,'cell')?1.5:1))}kWh를 담음`:q.k==='t'?`볕을 달군 소금 ${num(s.salt)}kWh`:q.k==='m'?(q.to>=0?`탑에 ${q.o.toFixed(1)}kW를 모음`:'가까이에 탑이 없음'):`지금 ${q.o.toFixed(1)}kW${s.sh?.[ix(x,z)]>.3?' · 그늘짐':''}${q.du>.15?' · 먼지':''}`;const[a,b]=V.at(x,z,.9),e=$('ins'),w=e.offsetWidth/2+8;e.style.left=clamp(a,w,V.cw-w)+'px';e.style.top=Math.max(e.offsetHeight+70,b-8)+'px'}
// 땅 팻말
function lots(){const L=$('lots'),c=C.landCost(s),k=s.land.join()+c+(s.cash>=c);if(L.dataset.k===k)return;L.dataset.k=k;L.innerHTML=PLOT.map((p,i)=>s.land[i]?'':`<button class="lot${s.cash<c?' no':''}" data-p="${i}">땅<small>${num(c)}만</small></button>`).join('');L.onclick=e=>{const b=e.target.closest('button');if(!b||s.pick)return;if(!C.buyLand(s,+b.dataset.p)){G.A.ev('no');G.tip(`땅을 사려면 ${num(c)}만 원`,1800)}b.blur()}}
function place(){for(const b of $('lots').children){const p=PLOT[b.dataset.p],[x,y]=V.toScreen(p.x+p.w/2-4,.48,4-(p.z+SG(p)));b.style.left=clamp(x,36,V.cw-36)+'px';b.style.top=y+'px'}insNow()}
const money=()=>{$('sc').innerHTML=`${num(shown)}<i>만 원</i>`};
function paint(f){if(!s)return;const h=s.h%24,k=s.wx[s.d].k;$('ch').textContent=`집 ${num(s.home)}채`;const t=$('tr');t.style.setProperty('--v',s.trust+'%');t.classList.toggle('lo',s.trust<35);
  const D=$('dy');D.children[0].innerHTML=sv(IC[k])+WX[k].n;D.children[1].textContent=`${SE[C.season(s.d)]} ${s.d%6+1}일 ${h<5?'새벽':h<12?'아침':h<18?'낮':'저녁'} ${Math.floor(h)||12}시`.replace('아침 12','낮 12');
  if(lastD!==s.d+'|'+s.card.length||f){lastD=s.d+'|'+s.card.length;const fc=C.forecast(s,3);$('fc').innerHTML=fc.map((w,i)=>`<li class="${['hail','typhoon','snow','dust'].includes(w.k)?'b':''}" aria-label="${i+1}일 뒤 ${WX[w.k].n} ${w.p}%">${sv(IC[w.k])}${w.p}%</li>`).join('')}
  const g=GOAL[s.gi],e=$('goal');if(g){const a=Math.min(g[2],Math.floor(g[1](s))),x=g[0]+a;if(e.dataset.k!==x){e.dataset.k=x;e.innerHTML=`${g[0]}${g[2]>1?` ${a}/${g[2]}`:''} <em>+${g[3]}만</em>`}}else e.textContent='';
  const made=(s.gen||0)+(s.flow?.t||0);const fl=$('fl2').firstElementChild;fl.classList.toggle('neg',made<s.use);fl.innerHTML=`만듦 <b class="g">${num(made)}</b><br>씀 <b>${num(s.use||0)}</b> kW`;const bc=C.batCap(s),sc=C.saltCap(s),B=$('bt');B.classList.toggle('lo',s.bat+s.salt<(bc+sc)*.18);B.children[0].style.width=(bc+sc?s.bat/(bc+sc)*100:0)+'%';B.children[1].style.left=B.children[0].style.width;B.children[1].style.width=(sc?s.salt/(bc+sc)*100:0)+'%';
  const left=left_();B.children[2].textContent=bc+sc?left?`${num(s.bat+s.salt)}kWh${left}`:`${num(s.bat+s.salt)} / ${num(bc+sc)}kWh`:'축전지 없음';
  for(const b of $('bk2').children){const c=C.cost(s,b.dataset.k);b.classList.toggle('no',s.cash<c);b.lastElementChild.textContent=num(c)+'만'}
  const ev=s.evt?.k,hint=ev==='hail'?1:ev==='typhoon'?2:-1;[...$('pose').children].forEach((b,i)=>{b.setAttribute('aria-checked',s.st===i);b.classList.toggle('hint',i===hint&&s.st!==i)});
  const P=C.price(s);$('sl').lastElementChild.textContent=`${P.toFixed(1)}만`;$('by').lastElementChild.textContent=`${(P*C.BUY).toFixed(1)}만`;chart(P);
  const w=$('warn');if(s.evt){const ok=s.st===hint;w.hidden=false;w.className=ok?'ok':'';const a=(s.wx[s.d].at-s.h)/C.pace(s)/[1,2,3][fast];w.innerHTML=sv(IC[ev])+(ok?`${WX[ev].n} ${s.evt.on?'견디는 중':'기다리는 중'}`:`${WX[ev].n}${s.evt.on?'!':` ${Math.max(1,Math.ceil(a))}초 뒤`} · 「${STANCE[hint][0]}」`)}else w.hidden=true;lots()}
// 해가 없을 때 얼마나 버티나
function left_(){if(!s.use||s.gen>=s.use)return'';let e=s.bat+s.salt,h=s.h;while(e>0&&h<s.h+30){const u=C.sun(s.d,h).u;e-=(C.need(s,h>29?h-24:h)*s.home-(u>.15?s.gen*.5:0))*.25;h+=.25}return e>0?'':` · ${Math.floor(h%24)||24}시까지`}
// 오늘 전기값: 아래로 옅어지는 면에 끝선만 진하게
function chart(P){const c=$('pr'),x=c.getContext('2d'),w=c.width,H=c.height,X=h=>(h-5)/24*w,mx=s.wx[s.d].k==='heat'||s.wx[s.d].k==='cold'||s.wx[s.d].k==='jang'||C.has(s,'trade')?2.9:1.9,Y=p=>H-6-Math.min(1,p/mx)*(H-16);x.clearRect(0,0,w,H);const L=[];for(let h=5;h<=29;h+=.5)L.push([X(h),Y(C.price0(s,h))]);const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(232,150,20,.5)');g.addColorStop(1,'rgba(232,150,20,0)');x.beginPath();x.moveTo(0,H);for(const p of L)x.lineTo(...p);x.lineTo(w,H);x.fillStyle=g;x.fill();x.beginPath();L.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.strokeStyle='#b96a00';x.lineWidth=3;x.stroke();x.beginPath();x.arc(X(s.h),Y(P),7,0,7);x.fillStyle='#10263a';x.fill()}
// ── 카드
function showPick(){const e=$('pick');setTool(null);e.innerHTML=`<h2>${SE[C.season(s.d)]} ${s.d%6+1}일 아침</h2><p class="y">${yd}하나를 고르기</p><ul>${s.pick.map((c,i)=>`<li><button data-i="${i}"><span class="ic">${sv(CI[c])}</span><span><b>${CARD[c][0]}</b><span>${CARD[c][1]}</span></span></button></li>`).join('')}</ul>`;e.hidden=false;e.onclick=ev=>{const b=ev.target.closest('button');if(b)take(+b.dataset.i)};G.A.ev('pick')}
let yd='';function take(i){if(!s.pick||!s.pick[i])return;C.choose(s,i);$('pick').hidden=true;keep()}
const SEEN={};
function events(){for(const e of s.ev){const[n,a]=e;
  if(n==='build'){V.fx('build',e[2],e[3]);G.A.ev('build',a);G.buzz(8);G.pop('-'+num(e[4]),'sm',V.at(e[2],e[3]))}
  else if(n==='raze'){V.fx('raze',e[2],e[3]);G.A.ev('raze');G.pop('+'+num(e[4]),'sm',V.at(e[2],e[3]))}
  else if(n==='cut'){V.fx('cut',a,e[2]);G.A.ev('raze')}
  else if(n==='up'){V.fx('up',e[2],e[3]);G.A.ev('up');G.pop(C.LVN[s.g[ix(e[2],e[3])].l],'p',V.at(e[2],e[3]))}
  else if(n==='land'){V.fx('land',a);G.A.ev('land')}
  else if(n==='wipe'){V.fx('wipe',a,e[2],e[3]);G.A.ev(e[3]?'snow':'wipe',combo);G.buzz(5)}
  else if(n==='fix'){V.fx('fix',a,e[2]);G.A.ev('fix');G.pop('-'+num(e[3]),'sm',V.at(a,e[2]))}
  else if(n==='break'){V.fx('break',a,e[2]);G.A.ev('brk');G.buzz(20)}
  else if(n==='stance')G.A.ev('stance')
  else if(n==='card'){G.A.ev('card');if(a==='feast')V.fx('feast');G.pop(CARD[a][0],'t',[V.cw/2,V.ch*.4])}
  else if(n==='goal'){G.A.ev('goal');G.pop(`${a} +${e[2]}만`,'g',[V.cw/2,V.ch*.3]);$('goal').dataset.k=''}
  else if(n==='dawn'){const y=e[2],t=y.in+y.mk-y.buy;yd=`어제 번 돈 ${num(t)}만 원${e[3]?`, 이사 온 집 ${e[3]}채`:''}. `}
  else if(n==='day'){const k=s.wx[a].k;G.note(k);keep();close();const q=a%6===0;if(!s.pick){G.A.ev(q?'season':'dawn',C.season(a));const t=WX[k].t,nw=t&&G.db.bag[k]<3;G.ban(`${SE[C.season(a)]} ${a%6+1}일`,WX[k].n,nw?t:a?yd.trim():'',nw?3200:2200)}}
  else if(n==='pick')showPick();
  else if(n==='warn'){G.A.ev('warn');G.buzz([40,60,40]);if(a==='eclipse')G.ban('','해가 이지러짐','잠깐 어두워졌다가 돌아옴',2400)}
  else if(n==='hit'){if(a==='hail')G.A.ev('ice');V.shake=.15}
  else if(n==='calm'){const m=e[2];G.A.ev('calm');G.ban('',m?`${m}장이 깨짐`:'하나도 안 깨짐',m?'깨진 패널을 쓸면 고쳐짐':'',2600)}
  else if(n==='dark'){G.A.ev('dark');G.flash(.35,300,'#0b1630');G.buzz([60,40,60]);if(!SEEN.dark){SEEN.dark=1;G.tip('전기가 모자라면 믿음이 떨어짐. 축전지를 늘리거나 사 오기',4200)}}
  else if(n==='back')G.A.ev('back')
  else if(n==='spike'){G.A.ev('spike');G.ban('옆 도시에 전기가 모자람','전기값 세 배','지금 「팔기」',3000)}
  else if(n==='dead'){G.A.ev('dead')}else if(n==='won'){G.A.ev('won');V.fx('feast')}}
  s.ev.length=0;
  // 파는 동안 동전 소리
  if(s.sell&&s.flow?.m>0){if((coin-=1)<0){coin=5;G.A.ev('coin',C.price(s));G.pop('+'+num(Math.max(1,s.flow.m*.1*C.price(s))),'n',V.toScreen(2.6+Math.random()*1.5-.7,1.1,-4.4))}}else if(s.buy&&s.flow?.m<0){if((coin-=1)<0){coin=6;G.A.ev('buy')}}}
G.run();
