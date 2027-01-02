// 「뱃길」 화면과 조작을 잇는 곳. 규칙은 core.js, 바다와 항구는 world.js, 3D 는 view.js, 소리는 sound.js, 진짜 이야기는 facts.js
import{shell,$}from'../kit/shell.js';import{makeView}from'./view.js';import{makeSound}from'./sound.js';import*as F from'./facts.js';import{PORT,SEA,TAG,CARGO}from'./world.js';
import{start,sail,step,next,leak,buy,fix,price,fixCost,pilot,shopping,PEOPLE,UP,GN,VOY,HALF,DT,clamp,ss,env,wrap,curX,canalX,canalW,rng}from'./core.js';
let V=null;try{V=makeView($('c'))}catch(e){console.error(e)}
// 사이트 안에서만 글로 잇는다(코너만 따로 묶은 미리보기에는 글이 없다)
const WIKI=/\/arcade\/sail\//.test(location.pathname);const num=n=>Math.round(n).toLocaleString('ko-KR'),IDS=Object.keys(PORT),UNIT={box:'상자',oil:'칸',banana:'상자',car:'대',piano:'대',sheep:'마리',fire:'상자'},bat=w=>(w.charCodeAt(w.length-1)-44032)%28,to=w=>w+(bat(w)&&bat(w)!==8?'으로':'로'),ob=w=>w+(bat(w)?'을':'를'),sub=w=>w+(bat(w)?'이':'가');
let s,d,dp,bot=null,acc=0,clk=0,over=0,sel=0,ask=null,dive=0,held=null,keys={},tgt=null,tips={},arrT=0,shown=0,money=0,lastT=0,photo=0,warn=0;
const day=()=>new Date(Date.now()+324e5).toISOString().slice(0,10);
const saved=()=>{const r=G.db.run;return r&&r.mode===G.db.mode&&(r.mode!=='day'||r.day===day())?r:null};
const KEEP=['seed','money','port','voy','hull','up','ports','log','sum','shop'];
const keep=()=>{G.db.run={mode:G.db.mode,day:day(),s:Object.fromEntries(KEEP.map(k=>[k,s[k]]))};G.save()};
const G=shell({id:'sail',name:'뱃길',sub:'바람과 물길을 읽어, 기름은 아끼고 짐은 무사히',view:V,audio:makeSound(),facts:F,factTitle:'바다는 정말 이럼',fmt:v=>num(v)+'닢',
  words:{day:'오늘의 뱃길',any:'아무 뱃길',go:'배 띄우기',again:'다시 띄우기',book:'다녀온 항구',first:'첫 항해',pic:'마지막 항해의 모습'},
  hud:`<div id="sea"><div class="sc"><small>이번 벌이</small><b id="sc">0</b><div id="lk"><span><i>시간</i><b></b></span><span><i>기름</i><b></b></span></div><div id="hl"><div>배<u></u></div><div hidden>기움<u></u></div></div></div><div id="wv"><b></b><span></span></div><canvas id="map" aria-hidden="true"></canvas><div id="gear" role="group" aria-label="배의 빠르기">${[3,2,1,0].map(g=>`<button data-g="${g}" aria-pressed="false">${GN[g]}</button>`).join('')}</div></div><div id="port" hidden><div id="pins" aria-hidden="true"></div><div class="top"></div><div id="pn"><div id="of" role="radiogroup" aria-label="맡을 짐"></div><div id="dt" aria-live="polite"></div><div id="yd" role="group" aria-label="조선소"></div><button id="sl" class="go">출항</button></div></div><div id="arr" hidden></div>`,
  count:db=>[IDS.filter(k=>db.bag[k]).length,IDS.length],
  book:db=>`<h2>다녀온 항구</h2><ul class="pl">${IDS.map(k=>`<li class="${db.bag[k]?'':'no'}"><span>${PORT[k].n}<br><small>${db.bag[k]?`${num(db.bag[k])}번 댐`:'아직'}</small></span></li>`).join('')}</ul>`,
  say:g=>`${num(g.score)}닢. ${way()}`,cardLine:g=>`${num(g.score)}닢 벌었음`,
  play(seed){V.reset();bot=null;over=0;dive=0;arrT=0;held=tgt=null;photo=0;const r=saved();s=start(r?r.s.seed:seed);if(r)Object.assign(s,structuredClone(r.s)),s.shop=r.s.shop;if(r){const S=start(r.s.seed,{port:r.s.port});S.voy=r.s.voy;S.hull=r.s.hull;S.up={...r.s.up};Object.assign(s,reoffer(s))}port()},
  demo(){$('port').hidden=$('arr').hidden=true;$('go').textContent=saved()?'이어 하기':'배 띄우기';dmo()},
  down(x,y){if(s.ph!=='sea')return;held=[x,y];aim()},move(x,y,h){if(h&&held){held=[x,y];aim()}},up(){held=tgt=null},drop(){held=tgt=null;keys={}},
  key(k,on){if(s.ph==='port'&&on&&!$('port').hidden){if(k==='l'||k==='r'){pick((sel+(k==='r'?1:2))%3)}else if(k==='s')go();return}if(s.ph==='home'&&on&&k==='s'){nextPort();return}if(s.ph!=='sea')return;if(on&&k==='u')gear(s.gear+1);if(on&&k==='d')gear(s.gear-1);keys[k]=on},
  tick,test:()=>({get s(){return s},set s(v){s=v},run(n,q=DT){V.dry=true;for(let i=0;i<n;i++){if(i===n-1)V.dry=false;G.tick(q)}},bot(p='good'){bot=p?pilot(PEOPLE[p],3):null},
    // 뱃길 하나를 골라 p 만큼 간 바다
    scene(sea,cargo='box',p=.4,o={}){if(G.mode!=='play')G.play();const S=SEA[sea],rev=!!o.rev;s=start(o.seed||5,{port:S.at[rev?1:0]});s.voy=o.voy??1;Object.assign(s.up,o.up||{});s.offers[0]={sea,to:S.at[rev?0:1],rev,cargo,pay:600,risk:S.risk,seed:o.seed||5};sel=0;leave();bot=pilot(PEOPLE.master,3);let g=0;while(s.p<s.w.L*p&&s.ph==='sea'&&g++<9e4){bot(s);s.hull=100;step(s);s.ev.length=0}if(!o.bot)bot=null;V.act.y=undefined;V.dry=true;for(let i=0;i<70;i++){V.draw(s,.05,{cut:i<2})}V.dry=false;V.draw(s,.016);hud(1);document.getAnimations().forEach(a=>{try{a.finish()}catch{}});return[Math.round(s.p),s.ph,g]},port(seed=5,o={}){if(G.mode!=='play')G.play();s=start(seed);Object.assign(s,o);port();return s.offers},open:port})});
// 바다에서 저장을 되살릴 때 계약은 같은 씨앗으로 다시 짠다
function reoffer(t){const a=start(t.seed,{port:t.port});a.voy=t.voy-1;a.ph='home';a.o={to:t.port};a.up=t.up;next(a);return t.voy?{offers:a.offers,fp:a.fp,shop:t.shop}:{offers:a.offers.length&&t.voy===0?start(t.seed).offers:a.offers,shop:t.shop}}
const way=()=>s.dead?`${s.ports.map(k=>PORT[k].n).join(' → ')}, 그다음 바다에서 가라앉음`:s.ports.map(k=>PORT[k].n).join(' → ');
function dmo(){const L=[['satl',1],['dold',.3],['kuro',1],['coral',1]],[sea]=L[Math.random()*2|0];d=start(Math.random()*9e4|0,{port:SEA[sea].at[0]});d.up={hold:1};d.offers[0]={sea,to:SEA[sea].at[1],rev:false,cargo:'box',pay:500,risk:1,seed:Math.random()*9e5|0};sail(d,0);d.w.st=d.w.st.filter(q=>q.k!=='ty');dp=pilot(PEOPLE.master,2);let g=0;while(d.p<90&&g++<3e3){dp(d);step(d)}d.ev.length=0;s=d;V.setup(d)}
// ── 항구
function port(){s.ph='port';ask=null;sel=0;money=s.money;$('sea').hidden=$('arr').hidden=true;$('port').hidden=false;keep();V.port(s,sel);panel();G.A.ev('port')}
function panel(){const o=s.offers[sel],S=SEA[o.sea],c=CARGO[o.cargo],h=1+(s.up.hold||0)*.26;$('port').querySelector('.top').innerHTML=`<small>뱃길 ${s.voy+1}/${VOY}</small><b>${PORT[s.port].n}</b><span>${num(s.money)}닢</span>`;
  $('of').innerHTML=s.offers.map((o,i)=>`<button role="radio" aria-checked="${i===sel}" data-i="${i}" style="--i:${Object.keys(CARGO).indexOf(o.cargo)}"><i></i><span>${CARGO[o.cargo].n}</span><b>${PORT[o.to].n}</b><em>${num(o.pay*h)}</em></button>`).join('');
  $('dt').innerHTML=ask?`<b>${UP[ask].n}</b> ${UP[ask].h}. 한 번 더 누르면 닮.`.replace('닮','달아 줌'):`<b>${S.n}</b> ${S.tags.map(t=>t==='cur'?((S.cur||2)*(o.rev?-1:1)>0?'뒤에서 미는 해류':'거슬러 오는 해류'):t==='west'||t==='trade'||t==='forty'?TAG[t]+(S.wind&&S.wind[1]*(o.rev?-1:1)<0?' 맞받음':' 뒤에서 붐'):TAG[t]).join(', ')}.<br><b>${c.n}</b> ${c.h}.`;
  const fc=fixCost(s);$('yd').innerHTML=`<button data-u="fix" ${fc<1||s.money<1?'disabled':''}>${fc<1?'배 멀쩡함':`배 고치기 ${Math.round(s.hull)}%`}<b>${fc<1?'':num(Math.min(s.money,fc))}</b></button>`+s.shop.map(k=>`<button data-u="${k}" class="${ask===k?'ask':''}" ${s.money<price(s,k)?'aria-disabled="true"':''}>${UP[k].n}<b style="${s.money<price(s,k)?'color:#9fb0bf':''}">${num(price(s,k))}</b></button>`).join('')+'<button disabled class="got">달았음</button>'.repeat(3-s.shop.length);
  $('pins').innerHTML=''}
function pick(i){if(i===sel&&!ask)return;sel=i;ask=null;V.port(s,sel);panel();G.A.ev('ui')}
$('of').addEventListener('click',e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.i)});
$('yd').addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.u;if(!k)return;if(k==='fix'){if(fix(s)){G.A.ev('fix');keep()}}else if(ask!==k){ask=k;G.A.ev('ui')}else if(buy(s,k)){ask=null;G.A.ev('buy');G.pop(UP[k].n,'g',[V.cw*(V.cw>760?.35:.5),V.ch*.36]);keep()}else{G.A.ev('no');$('dt').innerHTML=`<b>${UP[k].n}</b> 돈이 ${num(price(s,k)-s.money)}닢 모자람.`;return}panel()});
$('sl').addEventListener('click',()=>{$('sl').blur();go()});
function go(){if(dive)return;dive=.75;$('port').hidden=true;G.A.ev('horn')}
function leave(){dive=0;sail(s,sel);V.setup(s);$('port').hidden=$('arr').hidden=$('tip').hidden=true;$('sea').hidden=false;held=tgt=null;keys={};shown=s.gain;warn=0;gear(1,1);hud(1);G.flash(.8,500,'#fff')}
const gear=(g,q)=>{g=clamp(g,0,3);if(!q&&g!==s.gear)G.A.ev('gear',g);s.gear=g;for(const b of $('gear').children)b.setAttribute('aria-pressed',+b.dataset.g===g)};
for(const b of $('gear').children)b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();G.A.start();if(s.ph==='sea')gear(+b.dataset.g)}),b.addEventListener('click',()=>{if(s.ph==='sea')gear(+b.dataset.g)});
function aim(){if(!held||s.ph!=='sea')return;const q=V.pick(...held),dx=q.x-s.x,dz=-q.z-s.p;if(Math.hypot(dx,dz)<2)return;s.want=clamp(Math.atan2(dx,dz),-2.6,2.6);tgt=q}
// ── 도착
function arrive(){const o=s.out,c=CARGO[o.cargo],f=F.SEAF[o.sea],L=[['운임',o.pay,''],o.extra&&['덤',o.extra,'pl_'],['기름',-o.fuel,'m'],['걸린 시간',-o.late,'m'],o.lost&&[o.cargo==='oil'?'새어 나간 원유':o.cargo==='sheep'?'멀미한 양':o.cargo==='fire'?'젖거나 잃은 짐':'잃은 짐',-o.lost,'m']].filter(Boolean);
  $('arr').innerHTML=`<div class="card"><h2>${PORT[o.to].n}에 ${o.g===2?'사뿐히 댔음':o.g===1?'쿵 하고 댔음':'들이받았음'}</h2><p>${c.n} ${o.n}/${o.N}${UNIT[o.cargo]} · 배 ${Math.round(o.hull)}%</p><dl>${L.map(([a,b,k])=>`<dt>${a}</dt><dd class="${k}">${b<0?'−':b>0&&k?'+':''}${num(Math.abs(b))}</dd>`).join('')}<dt class="tt">${o.gain<0?'이번 뱃길은 밑졌음':'이번 벌이'}</dt><dd class="tt">${num(o.gain)}닢</dd></dl>${f?`<p class="ft">${f[0]}${WIKI?` <a href="../../${f[1]}.html" target="_blank" rel="noopener">글 읽기</a>`:''}</p>`:''}<button class="go" id="nx">${s.voy+1>=VOY?'항해 마치기':'다음 짐 고르기'}</button></div>`;$('arr').hidden=false;$('nx').addEventListener('click',nextPort)}
function nextPort(){if($('arr').hidden)return;$('arr').hidden=true;next(s);if(s.ph==='end'){G.db.run=null;s.ev.length=0;G.end(s.money,way(),300)}else port()}
// ── 시간
function tick(dt,raw){const play=G.mode==='play';clk+=raw;
  if(G.mode==='home'){acc+=dt;let n=0;while(acc>=DT&&n++<4){acc-=DT;dp(d);d.gear=2;step(d);d.hull=100;d.ev.length=0}if(n>4)acc=0;if(d.ph!=='sea'||d.p>d.w.L-70)dmo();V.draw(d,dt,{demo:1,still:G.still});G.A.frame({mode:'home',v:d.v,A:.2,wind:4,rain:0});return}
  if(s.ph==='port'){if(dive>0){dive-=raw;if(dive<=0){leave();return}}V.draw(s,raw,{dive:dive>0});if(play)pins();G.A.frame({mode:G.mode,port:1,v:0,A:0,wind:0,rain:0});return}
  acc+=dt;let n=0;while(acc>=DT&&n++<5){acc-=DT;if(play&&s.ph==='sea'){if(bot){const g=s.gear;bot(s);if(s.gear!==g)gear(s.gear,1)}else{const k=(keys.r?1:0)-(keys.l?1:0);if(k)s.want=clamp(s.want+k*DT*1.9,-2.6,2.6);else if(held)aim()}step(s)}events()}if(n>5)acc=0;
  V.draw(s,dt,{still:G.still,target:tgt,hide:G.mode==='end'});const e=s.e||{};
  if(s.ph==='home'&&play){arrT+=raw;if(arrT<4&&Math.random()<raw*(s.out.g===2?2.2:s.o.cargo==='fire'?4:.5)){V.fire(s.x+(Math.random()-.5)*26,10+Math.random()*7,-s.p-6-Math.random()*12);G.A.ev('pop')}if(arrT>.9&&!photo){photo=1;G.pic=V.photo()}if(arrT>1.5&&$('arr').hidden&&s.ph==='home'&&!s.sh)s.sh=1,arrive()}
  if(s.ph==='sunk'&&play){over+=raw;if(over>.9&&!photo){photo=1;G.pic=V.photo()}if(over>2.6){G.db.run=null;G.end(s.money,way(),300)}}
  if(play&&s.ph==='sea')hud();G.A.frame({mode:G.mode,v:s.v||0,A:e.A||0,wind:e.w||0,rain:e.rain||0,gear:s.gear,eye:e.eye||0,dead:s.dead})}
function pins(){const P=V.pins(),B=$('pins'),z=$('port').querySelector('.top').getBoundingClientRect(),q=$('pn').getBoundingClientRect();for(const p of P){const id='p'+p.k;let b=B.querySelector('.'+id);if(!b){b=document.createElement('b');b.className=id;b.textContent=PORT[p.k].n;B.append(b)}const w=b.offsetWidth/2+4,on=P.some(a=>a.k===p.k&&a.t===sel),hit=p.y<z.bottom+32&&clamp(p.x,w,V.cw-w)-w<z.right+4,x=clamp(hit&&on?z.right+8+w:p.x,w,V.cw-w);b.style.left=x+'px';b.style.top=p.y+'px';b.style.opacity=p.on&&(on||!hit)&&!(p.y>q.top&&x+w>q.left)&&!(p.y<100&&x+w>V.cw-64)?1:0;b.classList.toggle('on',on);b.classList.toggle('here',p.t==='here')}}
// 처음 몇 번만 일러 주는 말
const once=(k,t,ms=3600)=>{const B=G.db.tip||(G.db.tip={});if((B[k]||0)>1)return false;B[k]=(B[k]||0)+1;G.tip(t,ms);return true};
function hud(f){const t=clk;if(!f&&t-lastT<.1)return;lastT=t;const b=$('sc'),g=Math.round(s.gain);b.textContent=num(g);const[a,c]=leak(s),q=$('lk').children;q[0].lastChild.textContent='−'+a.toFixed(1);q[1].lastChild.textContent='−'+c.toFixed(1);q[1].className=c>6?'hot':'';
  const H=$('hl').children,u=H[0].lastChild;u.style.setProperty('--w',s.hull+'%');u.style.setProperty('--c',s.hull<30?'#ff8a70':s.hull<60?'#ffd873':'#9ff0c4');H[1].hidden=s.roll<.18;const r=H[1].lastChild;r.style.setProperty('--w',clamp(s.roll/1.1*100,0,100)+'%');r.style.setProperty('--c',s.roll>.5?'#ff8a70':'#ffd873');
  const e=s.e||{},W=e.w||0,k=W<1?0:Math.cos(wrap(s.hd-Math.atan2(e.wx,e.wp)));$('wv').innerHTML=`<b>${s.w.L-s.p<160?`부두까지 ${Math.max(0,Math.round(s.w.L-s.p))}`:`${PORT[s.o.to].n}까지 ${Math.round(s.p/s.w.L*100)}%`}</b><span>${e.eye>.5?'태풍의 눈':W<3?'잔잔함':(W>20?'사나운 ':W>11?'센 ':'')+(k>.6?'뒤바람':k<-.6?'맞바람':'옆바람')}</span>`;
  chart(e);
  if(bot)return;const left=s.w.L-s.p;if(s.t>3.3&&s.t<3.6)once('go','바다를 누르면 그쪽으로 뱃머리가 돎',5e3);else if(s.t>10&&s.t<10.3)once('gear','빠를수록 기름이 세제곱으로 듦. 오른쪽에서 빠르기를 고르기',5e3);
  if(t-warn>7){if(s.roll>.42&&s.beam>.5){warn=t;once('beam','옆에서 오는 물결임. 뱃머리를 물결 쪽이나 바람 뒤쪽으로',3600)}else if(left<75&&left>50&&s.gear>0){warn=t;once('dock','곧 부두임. 「천천히」로 늦춰야 사뿐히 댐',4200)}else if(Math.abs(e.cp||0)>1.5){warn=t;once(e.cp>0?'cu':'cd',e.cp>0?'밝은 옥빛 물결은 뒤에서 미는 해류임. 올라타면 기름이 덜 듦':'짙은 남빛 물결은 거슬러 오는 해류임. 비켜 가기',4200)}}}
// 해도: 앞에 무엇이 있는지
const MC=$('map'),mx=MC.getContext('2d');function chart(e){const q=2,W=MC.clientWidth*q,H=MC.clientHeight*q;if(MC.width!==W||MC.height!==H){MC.width=W;MC.height=H}if(!W)return;const w=s.w,X=x=>(x/HALF*.46+.5)*W,Y=p=>H-10-(p/w.L)*(H-26),k=(H-26)/w.L,T=clk;mx.clearRect(0,0,W,H);
  for(const c of w.cur){mx.strokeStyle=c.f>0?'rgba(120,255,226,.75)':'rgba(120,140,255,.8)';mx.lineWidth=5;mx.setLineDash([9,8]);mx.lineDashOffset=-T*c.f*7*(c.f>0?1:1);mx.beginPath();for(let p=Math.max(0,c.p0);p<=Math.min(w.L,c.p1);p+=8)mx.lineTo(X(curX(c,p)),Y(p));mx.stroke()}mx.setLineDash([]);
  if(w.canal){mx.fillStyle='rgba(238,208,150,.85)';for(const g of[-1,1]){mx.beginPath();mx.moveTo(g<0?0:W,Y(0));for(let p=0;p<=w.L;p+=6)mx.lineTo(X(canalX(w,p)+g*canalW(w,p)*1.25),Y(p));mx.lineTo(g<0?0:W,Y(w.L));mx.fill()}}
  for(const f of w.fog){mx.fillStyle='rgba(232,240,240,.42)';mx.fillRect(0,Y(f.p+f.r*.8),W,f.r*1.6*k)}
  const see=s.up.radar?1e9:150;for(const o of w.ob){if(o.gone||o.p<s.p-10||o.p-s.p>see)continue;mx.fillStyle={box:'#ffcf57',duck:'#ffe23c',raft:'#ff8a5c',whale:'#a8d4ff',boat:'#fff',reef:'#e8b27a'}[o.k]||'#dff6ff';mx.beginPath();mx.arc(X(o.x),Y(o.p),Math.max(2.4,o.r*.8),0,7);mx.fill()}
  for(const o of w.st){const R=o.r*.0072*W*.92,x=X(o.x),y=Y(o.p);mx.strokeStyle=o.k==='sq'?'rgba(200,214,230,.9)':'#fff';mx.lineWidth=3;if(o.k==='sq'){mx.fillStyle='rgba(190,205,225,.5)';mx.beginPath();mx.arc(x,y,R*.8,0,7);mx.fill();continue}for(const a0 of[0,2.09,4.19]){mx.beginPath();for(let i=0;i<=16;i++){const u=i/16,r=R*(.18+.75*u),a=a0-(Math.log(u+.12)*1.5+T*.9)*o.spin;mx.lineTo(x+Math.cos(a)*r,y-Math.sin(a)*r)}mx.stroke()}if(s.up.radar){mx.strokeStyle='rgba(255,255,255,.6)';mx.lineWidth=2;mx.setLineDash([4,4]);mx.beginPath();mx.moveTo(x,y);mx.lineTo(X(o.x+o.vx*30),Y(o.p+o.vp*30));mx.stroke();mx.setLineDash([])}}
  mx.fillStyle='#ffdf86';mx.beginPath();mx.arc(X(w.gate),Y(w.L)+1,6,0,7);mx.fill();const a=s.hd,x=X(s.x),y=Y(s.p);mx.save();mx.translate(x,y);mx.rotate(a);mx.fillStyle='#ff6a4d';mx.strokeStyle='#fff';mx.lineWidth=2.5;mx.beginPath();mx.moveTo(0,-13);mx.lineTo(8,9);mx.lineTo(-8,9);mx.closePath();mx.fill();mx.stroke();mx.restore()}
// ── 일어난 일
const at=(dy=3)=>V.shipAt(dy),WH={berg:'빙산에 부딪힘',reef:'산호초에 걸림',boat:'배와 부딪힘',wall:'방파제에 부딪힘',bank:'둑에 걸림',whale:'고래와 부딪힘'};
function events(){const play=G.mode==='play';for(const e of s.ev){const[n,a,b,c]=e;if(!play&&n!=='sunk')continue;const E=G.A.ev;
  if(n==='sail'){G.ban(SEA[a.sea].n,`${PORT[a.to].n}까지`,`${CARGO[a.cargo].n} ${s.N}${UNIT[a.cargo]}`,3200)}
  else if(n==='lose'){V.lose(a,b,s);E(s.o.cargo==='sheep'?'baa':'splash');if(b==='sick')G.pop('멀미','no',at(4));else if(b==='wet')G.pop('젖었음','no',at(4));else G.pop(`−${num(c)}`,'pt no',at(5));if(b==='roll')once('lash','짐이 떨어짐! 물결을 옆으로 받지 않기')}
  else if(n==='hurt'){G.buzz(a>8?[40,30,70]:25);if(a>5){V.shake=Math.min(1,a*.05);G.hit(.05+Math.min(.09,a*.004))}if(WH[b]){if(b!=='bank')G.pop(WH[b],'no',at(5));E(b==='berg'?'crack':b==='whale'?'slam':'crash',b==='whale'?1:a);V.crash(s,b,a,c)}else if(b==='floe')V.crash(s,b,6,c)}
  else if(n==='spill')G.pop(`새어 나감 −${num(a)}`,'no',at(3.4));
  else if(n==='slam'){V.spray(s,clamp(a,.5,1.4));E('slam',a);V.shake=Math.min(1,.25+a*.35);once('slam','맞받는 물결은 빠를수록 세게 때림. 늦추면 넘어감')}
  else if(n==='gust'){G.pop(a>0?'모래바람 →':'← 모래바람','p',[V.cw/2,V.ch*.3]);E('gust');once('gust','옆바람이 불 때는 뱃머리를 바람 쪽으로 조금 틀기')}
  else if(n==='rogue'){E('rogue');G.pop('큰 물마루','t',[V.cw/2,V.ch*.27]);once('rogue','큰 물마루가 옴. 뱃머리로 똑바로 받거나, 등지고 타기',4200)}
  else if(n==='over'){V.spray(s,1.5);V.shake=.6;E('slam',1.2);G.slow(.45,.5);G.pop('넘었다','big',at(5))}
  else if(n==='surf'){E('surf');G.slow(.6,.4);G.pop('물마루를 탔다','big',at(5))}
  else if(n==='broad'){V.broad(s,-(s.tilt||1));V.shake=1;E('slam',1.5);G.pop('옆으로 맞음','no',at(6.5))}
  else if(n==='eye'){E('good');G.ban('태풍의 눈','바람이 멎음',`+${num(a)}`,2600);G.note('eye')}
  else if(n==='ride'){E('good');G.pop('태풍 바람을 탔다','g',at(5));G.note('ride')}
  else if(n==='whale'){E('whale');G.pop(`고래 +${num(a)}`,'g',at(5))}
  else if(n==='whalehit')G.pop(`−${num(a)}`,'pt no',at(3.4));
  else if(n==='box'||n==='duck'||n==='raft'){E('coin');G.hit(.04);G.pop((n==='box'?'건진 상자':n==='duck'?'고무 오리':'사람을 건졌다')+` +${num(a)}`,'g',at(5));if(n==='raft')G.note('raft')}
  else if(n==='miss')G.pop('너무 빨라 못 건짐','no',at(5));
  else if(n==='crush'){E('ice');if(!a)V.crash(s,'floe',6,b)}
  else if(n==='bank'){G.pop('둑에 걸림','no',at(5));V.shake=.5}
  else if(n==='edge')G.tip('여기부터는 뱃길 밖임. 가운데로',2600);
  else if(n==='dock'){arrT=0;photo=0;s.sh=0;G.note(s.o.to);held=tgt=null;if(a===2){E('dock');G.slow(.5,.4);G.pop('사뿐','big',at(5))}else{E('crash',a?4:14);V.crash(s,'dock',a?6:16,{x:s.x,p:s.w.L+6.6,r:1});V.shake=a?.25:.9;G.hit(.1)}E('horn');$('sea').hidden=$('tip').hidden=true;G.save()}
  else if(n==='sunk'){over=0;photo=0;E('sunk');held=tgt=null;G.slow(.35,.8);G.ban('','배가 가라앉음','모두 구명정으로 옮겨 탔음',3200);$('sea').hidden=true}}s.ev.length=0}
// 지구 화면의 그림은 위성이 찍은 것이라고 읽을거리 끝에 밝힌다
$('bk').addEventListener('click',()=>{const p=document.querySelector('#sheet .cr');if(p&&!p.dataset.e){p.dataset.e=1;p.textContent='배와 항구는 3D 도구로 직접 만들었고, 지구의 땅과 구름과 태풍과 밤 불빛은 NASA 위성이 찍은 그림임(NASA GIBS, ESDIS). 화면은 three.js(MIT)로 그림. 소리는 이 쪽에서 바로 만들어 냄. 기록은 이 브라우저에만 남음.'}});
// 처음부터 · 다시 하기는 새 판
$('re2').addEventListener('click',()=>{G.db.run=null;G.save()},true);document.querySelector('.seg').addEventListener('click',()=>setTimeout(()=>$('go').textContent=saved()?'이어 하기':'배 띄우기'));
V&&(V.onbolt=()=>G.A.ev('thunder'));
G.run();
