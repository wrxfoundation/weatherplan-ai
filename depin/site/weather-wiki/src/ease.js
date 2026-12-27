/* ══ 보기 설정: 읽기 화면 · 글자 크기 · 글꼴 · 줄 간격 · 내 책장 · 단축키. 문서에서는 저절로 내리기 · 쪽 넘기기 · 책갈피 · 읽던 자리까지.
   빌드가 app.js 뒤에 이어 붙인다. 값은 모두 localStorage(ww-paper · ww-theme · ww-bg · ww-read · ww-saved · ww-pos · ww-marks)에만 남는다 ══ */
(function(){
'use strict';
var U=window.WWU,$=U.$,$$=U.$$,el=U.el,store=U.store,by=U.by,toast=U.toast,fold=U.fold,hide=U.hide,D=document,R=D.documentElement,here=D.body.dataset.here;
var ez=$('#ez'),gb=$('#ezb'),pop=$('.pop'),tx=$('.dp .tx');
function J(k,d){try{var v=JSON.parse(store.get(k)||'null');return v&&typeof v==='object'?v:d}catch(e){return d}}
function put(k,v){store.set(k,JSON.stringify(v))}
// 휴대폰은 한 줄이 스무 자 남짓이라 줄 간격을 조금 좁힌다
var NW=matchMedia('(max-width:820px)');
var FS=[.88,1,1.12,1.25,1.4,1.6,1.85,2.1],set,pos=J('ww-pos',{});
function load(){set=J('ww-read',{f:0,l:1,s:'sans',v:3})}

/* 읽기 화면: 세피아 · 청록 · 전자책은 밝은 화면 위에 종이색(data-paper)을 얹는다 */
var PAPERS=['sepia','teal','ink'];
function setPaper(p){var q=PAPERS.indexOf(p)>=0?p:'';if(q)R.dataset.paper=q;else R.removeAttribute('data-paper');R.dataset.theme=p==='dark'?'dark':'light';store.set('ww-paper',q);store.set('ww-theme',R.dataset.theme);apply()}
/* 배경: 색 번짐(처음 값) · 단색 · 종이 질감 · 흰 종이. 고르지 않았으면 세피아 · 청록은 단색 그대로 둔다. 전자책은 늘 흰 바탕.
   흰 종이는 기본 화면의 것이라 다른 화면에서 고르면 기본으로 돌아온다. 흰 종이를 고른 채 화면을 바꾸면 그 색의 종이 질감이 된다 */
var BGS=['mix','flat','paper','white'];
function setBg(b){if(BGS.indexOf(b)>=0)R.dataset.bg=b;else R.removeAttribute('data-bg')}
function size100(){return Math.round((FS[set.f+1]||1)*100)+'%'}
function apply(){R.style.setProperty('--k',FS[set.f+1]||1);R.style.setProperty('--lh',(NW.matches?[1.6,1.8,2.1]:[1.65,1.9,2.25])[set.l]||1.9);R.dataset.rf=set.s;
  $('#fsz').textContent=size100();$('[data-f="-1"]').disabled=set.f<=-1;$('[data-f="1"]').disabled=set.f>=FS.length-2;
  var ink=R.dataset.paper==='ink';$$('[data-k=b] button',ez).forEach(function(b){b.disabled=ink&&b.value!=='white'});
  var c={l:String(set.l),s:set.s,b:ink?'':R.dataset.bg||(R.dataset.paper?'flat':'mix'),p:R.dataset.paper||R.dataset.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')};
  if(c.b==='white'&&c.p!=='light')c.b='paper';
  $$('[data-k]',ez).forEach(function(g){$$('button',g).forEach(function(b){b.setAttribute('aria-pressed',b.value===c[g.dataset.k])})});
  $$('.fz button',ez).forEach(function(b){b.setAttribute('aria-pressed',+b.value===set.f)})}
var keep=function(f){f()}; // 문서에서는 읽던 문장이 그 자리에 남게 바꾼다(아래)
function change(f){keep(function(){f();apply();put('ww-read',set)})}
function size(f){change(function(){set.f=Math.max(-1,Math.min(FS.length-2,f))})}
$$('[data-f]',ez).forEach(function(b){b.addEventListener('click',function(){size(set.f+ +b.dataset.f)})});
$$('.fz button',ez).forEach(function(b){b.addEventListener('click',function(){size(+b.value)})});
$$('[data-k] button',ez).forEach(function(b){b.addEventListener('click',function(){var k=b.parentNode.dataset.k;if(k==='p')setPaper(b.value);else if(k==='b'){setBg(b.value);store.set('ww-bg',b.value);if(b.value==='white')setPaper('light');else apply()}else change(function(){set[k]=k==='l'?+b.value:b.value})})});

/* 내 책장: 저장한 문서와 최근 읽은 글. 읽은 기록은 문서를 3% 넘게 내려 읽은 때부터 남는다 */
function fill(k,l,note,hash,empty){var d=$('[data-lib='+k+']',ez),box=$('div',d);$('b',d).textContent=l.length;box.textContent='';
  if(!l.length){box.appendChild(el('p','',empty));return box}
  var u=el('ul');l.slice(0,6).forEach(function(s){var li=el('li'),a=el('a'),n=note(s);a.href=by[s].h+hash(s);a.appendChild(el('span','',by[s].t));if(n)a.appendChild(el('small','',n));li.appendChild(a);u.appendChild(li)});box.appendChild(u);return box}
function lib(){var sv=J('ww-saved',[]),no=function(){return''};sv=Array.isArray(sv)?sv.filter(function(s){return by[s]}).reverse():[];
  var rc=Object.keys(pos).filter(function(s){return by[s]&&s!==here&&pos[s].p>=3}).sort(function(a,b){return(pos[b].t||0)-(pos[a].t||0)}),half=function(s){return pos[s].p<96};
  fill('saved',sv,no,no,'문서의 「저장」을 누르면 여기에 모입니다.');
  var box=fill('recent',rc,function(s){return half(s)?pos[s].p+'%까지':'다 읽음'},function(s){return half(s)?'#go':''},'문서를 읽으면 여기에 남습니다.');
  if(!rc.length)return;var b=el('button','ezl','읽은 기록 지우기');b.type='button';box.appendChild(b);
  b.addEventListener('click',function(){pos={};put('ww-pos',pos);lib();$('[data-lib=recent] summary',ez).focus();toast('읽은 기록을 지웠습니다')})}
$$('[data-save]').forEach(function(b){b.addEventListener('click',lib)});

/* 여닫기 */
var marks=function(){},stopAuto=function(){return false},stopTurn=stopAuto;
function open(o,back){if(o){hide();lib();marks()}ez.hidden=!o;gb.setAttribute('aria-expanded',o);R.classList.toggle('ro',o);if(o)$('button',ez).focus({preventScroll:true});else if(back)gb.focus({preventScroll:true})}
gb.addEventListener('click',function(){stopAuto();open(ez.hidden)});
$('[data-ezclose]').addEventListener('click',function(){open(false,true)});
D.addEventListener('click',function(e){if(!ez.hidden&&D.contains(e.target)&&!e.target.closest('#ez,#ezb,.tbar,dialog')){open(false);e.ezShut=true}});

/* 단축키: B 저장 · + − 글자 크기 · Esc 는 열린 것부터 하나씩 닫고, 닫을 것이 없으면 첫 화면으로. 「/」 찾기는 app.js */
function typing(){var a=D.activeElement;return!!a&&(a.isContentEditable||a.matches('textarea,select,input:not([type=range]):not([type=checkbox]):not([type=radio])'))}
D.addEventListener('keydown',function(e){
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||$('dialog[open]'))return;
  if(e.key==='Escape'){
    if(!ez.hidden){open(false,true);return}
    if(stopAuto()||stopTurn()||e.repeat||typing()||!pop.hidden||D.fullscreenElement||here==='home')return;
    if($$('textarea').some(function(t){return t.value.trim()}))return; // 쓰던 글을 잃지 않게
    location.href=$('.logo').href;return}
  if(typing())return;
  var up=e.key==='+'||e.key==='=',down=e.key==='-'||e.key==='_';
  if(up||down){e.preventDefault();size(set.f+(up?1:-1));toast('문서 글자 크기 '+size100())}
  else if(e.code==='KeyB'&&!e.shiftKey&&!e.repeat){var b=$('.acts [data-save]');if(b)b.click();else toast('문서를 읽을 때 누르면 저장합니다')}},true);

load();apply();if(NW.addEventListener)NW.addEventListener('change',function(){keep(apply)});
// 뒤로 가기로 되살아난 쪽에도 다른 쪽에서 바꾼 설정을 맞춘다
addEventListener('pageshow',function(e){if(!e.persisted)return;open(false);load();pos=J('ww-pos',{});var p=store.get('ww-paper'),t=store.get('ww-theme');if(PAPERS.indexOf(p)>=0)R.dataset.paper=p;else R.removeAttribute('data-paper');if(t)R.dataset.theme=t;setBg(store.get('ww-bg'));apply()});

/* ── 문서에서만 ── */
if(tx){
  var blk=$$('.tx .sec>h2,.tx .sb>*'),bar=$('.prog i'),ab=$('.abar'),tb2=$('.tbar'),root=D.scrollingElement||R;
  var headH=function(){return R.classList.contains('turn')?0:61};
  function jump(y){var o=R.style.scrollBehavior;R.style.scrollBehavior='auto';scrollTo(0,y);R.style.scrollBehavior=o}
  // 자리는 몇째 덩이의 어디쯤인지로 적는다. 글자 크기를 바꿔도 같은 문장으로 돌아온다
  function where(){var h=headH()+6;for(var i=0;i<blk.length;i++){var r=blk[i].getBoundingClientRect();if(!r.height)continue;if(r.bottom>h)return{i:i,o:+Math.max(0,Math.min(1,(h-r.top)/r.height)).toFixed(3)}}return{i:blk.length-1,o:1}}
  function goTo(w){var b=blk[Math.min(w.i,blk.length-1)];if(!b)return;var s=b.closest('.sb');if(s&&s.hidden)fold($('.fold',s.parentNode),true);var r=b.getBoundingClientRect();jump(r.top+scrollY+r.height*w.o-headH()-6)}
  function pct(){var a=tx.getBoundingClientRect(),n=$('.notes').getBoundingClientRect(),len=n.top-a.top-innerHeight+headH()+60;return Math.round(Math.max(0,Math.min(1,(headH()-a.top)/Math.max(1,len)))*100)}
  keep=function(f){var w=where(),read=pct()>0;f();if(read)goTo(w)};
  /* auto scroll */
  var auto=false,paused=false,raf,py,pt,lock=null;
  function wake(on){try{if(on&&navigator.wakeLock&&!lock)navigator.wakeLock.request('screen').then(function(l){lock=l;l.addEventListener('release',function(){lock=null});if(!auto)l.release()},function(){});else if(!on&&lock)lock.release()}catch(e){}}
  function step(n){if(!auto||paused)return;var dt=Math.min(80,n-pt);pt=n;if(Math.abs(scrollY-py)>3)py=scrollY;py+=dt/1000*(8+set.v*8)*(FS[set.f+1]||1);scrollTo(0,py);if(scrollY+innerHeight>=root.scrollHeight-2){stopAuto();return}raf=requestAnimationFrame(step)}
  function play(){paused=false;py=scrollY;pt=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(step);ui()}
  function ui(){$('[data-a="play"] span',ab).textContent=paused?'이어서':'멈춤';$('output',ab).textContent=set.v}
  function startAuto(){open(false);turn(false);auto=true;ab.hidden=false;R.classList.add('au');R.style.scrollBehavior='auto';wake(true);if(tx.getBoundingClientRect().top>innerHeight*.5)jump(tx.getBoundingClientRect().top+scrollY-headH()-16);play()}
  stopAuto=function(){if(!auto)return false;auto=false;cancelAnimationFrame(raf);ab.hidden=true;R.classList.remove('au');R.style.scrollBehavior='';wake(false);return true};
  $('[data-auto]').addEventListener('click',function(){startAuto();toast('화면을 누르면 멈추고 다시 누르면 이어집니다')});
  ab.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var a=b.dataset.a;if(a==='off')stopAuto();else if(a==='play'){if(paused)play();else{paused=true;ui()}}else{set.v=Math.max(1,Math.min(9,set.v+(a==='fast'?1:-1)));put('ww-read',set);ui()}});
  /* page turning: 전자책 단말기를 위해 움직임 없이 한 쪽씩 */
  function turn(o){if(o===R.classList.contains('turn'))return;var w=where();stopAuto();R.classList.toggle('turn',o);tb2.hidden=!o;$('[data-turn]').setAttribute('aria-pressed',o);set.t=o;put('ww-read',set);if(o)open(false);goTo(pct()>0||w.i>0?w:{i:0,o:0});page()}
  stopTurn=function(){if(!R.classList.contains('turn'))return false;turn(false);return true};
  function page(){if(tb2.hidden)return;var st=stepH();$('output',tb2).textContent=(Math.round((scrollY)/st)+1)+' / '+Math.max(1,Math.ceil((root.scrollHeight-innerHeight)/st)+1)}
  function stepH(){return Math.max(120,innerHeight-tb2.offsetHeight-Math.round(parseFloat(getComputedStyle(tx).fontSize)*2.4))}
  function flip(d){hide();jump(scrollY+d*stepH());page()}
  $('[data-turn]').addEventListener('click',function(){var o=!R.classList.contains('turn');turn(o);if(o)toast('오른쪽을 누르면 다음 쪽, 왼쪽을 누르면 앞쪽입니다')});
  tb2.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var a=b.dataset.t;a==='prev'?flip(-1):a==='next'?flip(1):a==='set'?open(ez.hidden):turn(false)});
  D.addEventListener('click',function(e){if(e.ezShut||e.target.closest('a,button,input,select,summary,.pop,#ez,.abar,.tbar,dialog'))return;if(String(getSelection()))return;
    if(auto){if(paused)play();else{paused=true;ui()}return}
    if(R.classList.contains('turn')&&pop.hidden&&ez.hidden)flip(e.clientX<innerWidth/3?-1:1)});
  D.addEventListener('keydown',function(e){if(/INPUT|TEXTAREA|SELECT/.test(D.activeElement.tagName)||e.ctrlKey||e.metaKey||e.altKey||$('dialog[open]'))return;
    if(auto&&e.key===' '&&D.activeElement===D.body){e.preventDefault();if(paused)play();else{paused=true;ui()}return}
    if(!R.classList.contains('turn')||!ez.hidden)return;var on=D.activeElement!==D.body;if(e.key==='ArrowRight'||e.key==='PageDown'||(e.key===' '&&!on&&!e.shiftKey)){e.preventDefault();flip(1)}else if(e.key==='ArrowLeft'||e.key==='PageUp'||(e.key===' '&&!on)){e.preventDefault();flip(-1)}});
  /* marks */
  var mk=J('ww-marks',{});
  marks=function(){var u=$('.ml',ez),l=mk[here]||[];u.textContent='';l.forEach(function(m,i){var li=el('li'),a=el('button','mg',m.x),x=el('button','mx','지우기');a.type=x.type='button';x.setAttribute('aria-label','책갈피 지우기: '+m.x);a.addEventListener('click',function(){open(false);goTo(m)});x.addEventListener('click',function(){l.splice(i,1);if(l.length)mk[here]=l;else delete mk[here];put('ww-marks',mk);marks()});li.appendChild(a);li.appendChild(x);u.appendChild(li)})};
  $('[data-mark]').addEventListener('click',function(){var w=where(),t=(blk[w.i].textContent||'').replace(/\[\d+\]/g,'').replace(/\s+/g,' ').trim(),c=Math.floor(t.length*w.o),s=t.slice(c?t.indexOf(' ',c)+1:0).slice(0,34);w.x=s||t.slice(0,34)||D.title;var l=(mk[here]||[]).filter(function(m){return m.i!==w.i||Math.abs(m.o-w.o)>.05});l.push(w);l.sort(function(a,b){return a.i-b.i||a.o-b.o});mk[here]=l.slice(0,30);put('ww-marks',mk);marks();toast('여기에 책갈피를 꽂았습니다')});
  var go1=$('#goon'),old=pos[here];if(old&&old.p>=3&&old.p<96){go1.hidden=false;$('span',go1).textContent='이어서 읽기 '+old.p+'%';go1.addEventListener('click',function(){goTo(old)})}
  var st0;function track(){var p=pct();bar.style.transform='scaleX('+p/100+')';clearTimeout(st0);st0=setTimeout(function(){page();if(p>=3){var w=where();pos[here]={i:w.i,o:w.o,p:p,t:Date.now()};put('ww-pos',pos)}},400)}
  addEventListener('scroll',track,{passive:true});addEventListener('resize',page);
  /* 휴대폰: 한눈에 보기 접기 · 읽는 동안 머리에 지금 대목(누르면 목차). 모양은 read-m.css */
  var fx=$('.fx'),fr=$$('dl>div',fx);
  if(fr.length>5){var fm=el('button','fxm','나머지 '+(fr.length-4)+'줄 더 보기');fm.type='button';fx.classList.add('cut');fx.appendChild(fm);
    fm.addEventListener('click',function(){fx.classList.remove('cut');fm.hidden=true;fr[4].tabIndex=-1;fr[4].focus({preventScroll:true})})}
  var tcb=el('button','tcb'),tcd=el('dialog','tcd'),tct=el('span'),tcl=el('div'),tc0=0;tcb.type='button';tcb.setAttribute('aria-haspopup','dialog');tcb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>';tcb.appendChild(tct);
  $('.logo').after(tcb);tcd.setAttribute('aria-label','목차');tcd.innerHTML='<div><h2>목차</h2><button class="ib" type="button" aria-label="닫기">'+$('[data-ezclose]').innerHTML+'</button></div>';tcl.className='tcl';tcd.appendChild(tcl);D.body.appendChild(tcd);
  function sec(){tc0=0;var on=NW.matches&&tx.getBoundingClientRect().top<61,a=$('.toc a.on');R.classList.toggle('dt',on);if(!on)return;
    while(a&&a.closest('ol ol'))a=a.closest('ol ol').parentNode.firstElementChild; // 작은 제목이면 그 위의 큰 제목
    var t=a?a.textContent.replace(/^[\d.\s]+/,''):'목차';if(tct.textContent!==t){tct.textContent=t;tcb.setAttribute('aria-label','목차 열기. 지금 읽는 대목: '+t)}}
  function secSoon(){if(!tc0)tc0=setTimeout(sec,120)}
  tcb.addEventListener('click',function(){stopAuto();if(!ez.hidden)open(false);hide();tcl.innerHTML=$('.toc nav').outerHTML;tcd.showModal();var o=$('a.on',tcl);if(o){o.setAttribute('aria-current','true');tcl.scrollTop=o.offsetTop-tcl.offsetTop-tcl.clientHeight/3}});
  tcd.addEventListener('click',function(e){var a=e.target.closest('a');if(a){e.preventDefault();tcd.close();$('.toc a[href="'+a.getAttribute('href')+'"]').click()}else if(e.target===tcd||e.target.closest('button'))tcd.close()});
  addEventListener('scroll',secSoon,{passive:true});if(NW.addEventListener)NW.addEventListener('change',secSoon);
  $$('.tw').forEach(function(w){function e(){var r=w.scrollWidth-w.clientWidth-w.scrollLeft;w.classList.toggle('more',r>4);w.classList.toggle('less',w.scrollLeft>4)}
    w.addEventListener('scroll',e,{passive:true});if(window.ResizeObserver){var o=new ResizeObserver(e);o.observe(w);if(w.firstElementChild)o.observe(w.firstElementChild)}else e()});
  if(set.t){set.t=false;turn(true)}
  if(location.hash==='#go'&&old)goTo(old);else{var mm=location.hash.match(/^#mark(\d+)$/);if(mm&&mk[here]&&mk[here][mm[1]])goTo(mk[here][mm[1]])}
  track()}
})();
