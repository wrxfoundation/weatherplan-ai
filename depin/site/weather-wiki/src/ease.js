/* ══ 보기 설정: 읽기 화면 · 글자 크기 · 글꼴 · 줄 간격 · 내 책장 · 단축키. 문서에서는 저절로 내리기 · 쪽 넘기기 · 책갈피 · 형광펜 · 읽던 자리까지.
   빌드가 app.js 뒤에 이어 붙인다. 값은 모두 localStorage(ww-paper · ww-theme · ww-bg · ww-read · ww-saved · ww-pos · ww-marks · ww-hl)에만 남는다 ══ */
(function(){
'use strict';
var U=window.WWU,$=U.$,$$=U.$$,el=U.el,store=U.store,by=U.by,toast=U.toast,fold=U.fold,hide=U.hide,D=document,R=D.documentElement,here=D.body.dataset.here;
var ez=$('#ez'),gb=$('#ezb'),pop=$('.pop'),tx=$('.dp .tx');
function J(k,d){try{var v=JSON.parse(store.get(k)||'null');return v&&typeof v==='object'?v:d}catch(e){return d}}
function put(k,v){store.set(k,JSON.stringify(v))}
// 휴대폰은 한 줄이 스무 자 남짓이라 줄 간격을 조금 좁힌다
var NW=matchMedia('(max-width:820px)');
var FS=[.88,1,1.12,1.25,1.4,1.6,1.85,2.1],set,pos=J('ww-pos',{});
function load(){var d={f:0,l:1,s:'sans',v:3,m:1,c:0},k;set=J('ww-read',{});for(k in d)if(set[k]==null)set[k]=d[k]}
// 기기에 맞추기: f 글자 · l 줄 간격 · m 여백 · c 쪽 펼침(0 알아서) · t 한 쪽씩 넘기기
var DV={base:{f:0,l:1,m:1,c:0,t:false},tab:{f:1,l:1,m:1,c:0,t:true},ink:{f:1,l:1,m:0,c:0,t:true}};
function device(){var ink=R.dataset.paper==='ink';return Object.keys(DV).filter(function(k){return(k==='ink')===ink&&Object.keys(DV[k]).every(function(q){return(set[q]||0)==DV[k][q]})})[0]||''}

/* 읽기 화면: 세피아 · 청록 · 전자책은 밝은 화면 위에 종이색(data-paper)을 얹는다 */
var PAPERS=['sepia','teal','ink'];
function setPaper(p){var q=PAPERS.indexOf(p)>=0?p:'';if(q)R.dataset.paper=q;else R.removeAttribute('data-paper');R.dataset.theme=p==='dark'?'dark':'light';store.set('ww-paper',q);store.set('ww-theme',R.dataset.theme);apply()}
/* 배경: 색 번짐(처음 값) · 단색 · 종이 질감 · 흰 종이. 고르지 않았으면 세피아 · 청록은 단색 그대로 둔다. 전자책은 늘 흰 바탕.
   흰 종이는 기본 화면의 것이라 다른 화면에서 고르면 기본으로 돌아온다. 흰 종이를 고른 채 화면을 바꾸면 그 색의 종이 질감이 된다 */
var BGS=['mix','flat','paper','white'];
function setBg(b){if(BGS.indexOf(b)>=0)R.dataset.bg=b;else R.removeAttribute('data-bg')}
function size100(){return Math.round((FS[set.f+1]||1)*100)+'%'}
function apply(){R.style.setProperty('--k',FS[set.f+1]||1);R.style.setProperty('--lh',(NW.matches?[1.6,1.8,2.1]:[1.65,1.9,2.25])[set.l]||1.9);R.dataset.rf=set.s;R.dataset.mg=set.m;
  $('#fsz').textContent=size100();$('[data-f="-1"]').disabled=set.f<=-1;$('[data-f="1"]').disabled=set.f>=FS.length-2;
  var ink=R.dataset.paper==='ink';$$('[data-k=b] button',ez).forEach(function(b){b.disabled=ink&&b.value!=='white'});
  var c={d:device(),m:String(set.m),c:String(set.c),l:String(set.l),s:set.s,b:ink?'':R.dataset.bg||(R.dataset.paper?'flat':'mix'),p:R.dataset.paper||R.dataset.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')};
  if(c.b==='white'&&c.p!=='light')c.b='paper';
  $$('[data-k]',ez).forEach(function(g){$$('button',g).forEach(function(b){b.setAttribute('aria-pressed',b.value===c[g.dataset.k])})});
  $$('.fz button',ez).forEach(function(b){b.setAttribute('aria-pressed',+b.value===set.f)})}
var keep=function(f){f()}; // 문서에서는 읽던 문장이 그 자리에 남게 바꾼다(아래)
function change(f){keep(function(){f();apply();put('ww-read',set)})}
function size(f){change(function(){set.f=Math.max(-1,Math.min(FS.length-2,f))})}
$$('[data-f]',ez).forEach(function(b){b.addEventListener('click',function(){size(set.f+ +b.dataset.f)})});
$$('.fz button',ez).forEach(function(b){b.addEventListener('click',function(){size(+b.value)})});
$$('[data-k] button',ez).forEach(function(b){b.addEventListener('click',function(){var k=b.parentNode.dataset.k;if(k==='p')setPaper(b.value);else if(k==='d')fit(b.value);else if(k==='b'){setBg(b.value);store.set('ww-bg',b.value);if(b.value==='white')setPaper('light');else apply()}else change(function(){set[k]=k==='s'?b.value:+b.value})})});
var turn=function(o){set.t=o}; // 문서에서는 정말로 쪽을 나눈다(아래)
function fit(k){if(k==='ink')setPaper('ink');else if(R.dataset.paper==='ink')setPaper('light');
  change(function(){for(var q in DV[k])if(q!=='t')set[q]=DV[k][q]});turn(DV[k].t,true);put('ww-read',set);apply();toast(k==='base'?'처음 크기와 여백으로 돌렸습니다':(k==='tab'?'태블릿':'전자책')+'에 맞췄습니다')}

/* 내 책장: 저장한 문서와 최근 읽은 글. 읽은 기록은 문서를 3% 넘게 내려 읽은 때부터 남는다 */
function fill(k,l,note,hash,empty){var d=$('[data-lib='+k+']',ez),box=$('div',d);$('b',d).textContent=l.length;box.textContent='';
  if(!l.length){box.appendChild(el('p','',empty));return box}
  var u=el('ul');l.slice(0,6).forEach(function(s){var li=el('li'),a=el('a'),n=note(s);a.href=by[s].h+hash(s);a.appendChild(el('span','',by[s].t));if(n)a.appendChild(el('small','',n));li.appendChild(a);u.appendChild(li)});box.appendChild(u);return box}
// 표시한 문장: {문서:[{s,e,x,c,t}]} s · e 는 글자 자리, x 는 그 글, c 는 색, t 는 그은 때(주소 #hl 뒤에 붙는다)
function clean(x){return x.replace(/\u2060/g,'').replace(/\s+/g,' ').trim()}
function lib(){var sv=J('ww-saved',[]),no=function(){return''};sv=Array.isArray(sv)?sv.filter(function(s){return by[s]}).reverse():[];
  var rc=Object.keys(pos).filter(function(s){return by[s]&&s!==here&&pos[s].p>=3}).sort(function(a,b){return(pos[b].t||0)-(pos[a].t||0)}),half=function(s){return pos[s].p<96};
  fill('saved',sv,no,no,'문서의 「저장」을 누르면 여기에 모입니다.');
  var hs=J('ww-hl',{}),hl=[];Object.keys(hs).forEach(function(s){if(by[s])hs[s].forEach(function(h){hl.push([s,h])})});hl.sort(function(a,b){return b[1].t-a[1].t});
  var hb=$('[data-lib=hl] div',ez),hu=el('ul');$('[data-lib=hl] b',ez).textContent=hl.length;hb.textContent='';
  if(hl.length){hl.slice(0,6).forEach(function(q){var li=el('li'),a=el('a');a.href=by[q[0]].h+'#hl'+q[1].t;a.appendChild(el('span','',clean(q[1].x)));a.appendChild(el('small','',by[q[0]].t));li.appendChild(a);hu.appendChild(li)});hb.appendChild(hu)}else hb.appendChild(el('p','','글을 읽다가 문장을 골라 색을 입히면 여기에 모입니다.'));
  var box=fill('recent',rc,function(s){return half(s)?pos[s].p+'%까지':'다 읽음'},function(s){return half(s)?'#go':''},'문서를 읽으면 여기에 남습니다.');
  if(!rc.length)return;var b=el('button','ezl','읽은 기록 지우기');b.type='button';box.appendChild(b);
  b.addEventListener('click',function(){pos={};put('ww-pos',pos);lib();$('[data-lib=recent] summary',ez).focus();toast('읽은 기록을 지웠습니다')})}
$$('[data-save]').forEach(function(b){b.addEventListener('click',lib)});

/* 여닫기 */
var marks=function(){},stopAuto=function(){return false},stopTurn=stopAuto,stopPen=stopAuto,penKey=null;
function open(o,back){if(o){hide();lib();marks()}ez.hidden=!o;gb.setAttribute('aria-expanded',o);R.classList.toggle('ro',o);if(o)$('button',ez).focus({preventScroll:true});else if(back)gb.focus({preventScroll:true})}
gb.addEventListener('click',function(){stopAuto();open(ez.hidden)});
$('[data-ezclose]').addEventListener('click',function(){open(false,true)});
D.addEventListener('click',function(e){if(!ez.hidden&&D.contains(e.target)&&!e.target.closest('#ez,#ezb,.tbar,.hbar,dialog')){open(false);e.ezShut=true}});

/* 단축키: B 저장 · H 형광펜 · + − 글자 크기 · Esc 는 열린 것부터 하나씩 닫고, 닫을 것이 없으면 첫 화면으로. 「/」 찾기는 app.js */
function typing(){var a=D.activeElement;return!!a&&(a.isContentEditable||a.matches('textarea,select,input:not([type=range]):not([type=checkbox]):not([type=radio])'))}
D.addEventListener('keydown',function(e){
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||$('dialog[open]'))return;
  if(e.key==='Escape'){
    if(!ez.hidden){open(false,true);return}
    if(stopPen()||stopAuto()||stopTurn()||e.repeat||typing()||!pop.hidden||D.fullscreenElement||here==='home')return;
    if($$('textarea').some(function(t){return t.value.trim()}))return; // 쓰던 글을 잃지 않게
    location.href=$('.logo').href;return}
  if(typing())return;
  var up=e.key==='+'||e.key==='=',down=e.key==='-'||e.key==='_';
  if(up||down){e.preventDefault();size(set.f+(up?1:-1));toast('문서 글자 크기 '+size100())}
  else if(e.code==='KeyB'&&!e.shiftKey&&!e.repeat){var b=$('.acts [data-save]');if(b)b.click();else toast('문서를 읽을 때 누르면 저장합니다')}
  else if(e.code==='KeyH'&&!e.shiftKey&&!e.repeat){if(penKey)penKey();else toast('문서를 읽을 때 누르면 형광펜이 켜집니다')}},true);

load();apply();if(NW.addEventListener)NW.addEventListener('change',function(){keep(apply)});
// 뒤로 가기로 되살아난 쪽에도 다른 쪽에서 바꾼 설정을 맞춘다
addEventListener('pageshow',function(e){if(!e.persisted)return;open(false);load();pos=J('ww-pos',{});var p=store.get('ww-paper'),t=store.get('ww-theme');if(PAPERS.indexOf(p)>=0)R.dataset.paper=p;else R.removeAttribute('data-paper');if(t)R.dataset.theme=t;setBg(store.get('ww-bg'));apply()});

/* ── 문서에서만 ── */
if(tx){
  var blk=$$('.tx .sec>h2,.tx .sb>*'),bar=$('.prog i'),ab=$('.abar'),tb2=$('.tbar'),root=D.scrollingElement||R,art=tx.closest('article'),nx=$('.next');
  var paged=function(){return R.classList.contains('turn')};
  var headH=function(){return paged()?0:61};
  function jump(y){var o=R.style.scrollBehavior;R.style.scrollBehavior='auto';scrollTo(0,y);R.style.scrollBehavior=o}
  /* 쪽 나누기: 글 전체를 화면 높이의 단으로 흘려 한 화면씩 옆으로 옮긴다. 줄이 가운데서 잘리지 않고, 넓은 가로 화면은 두 쪽을 펼친다 */
  var W=0,G=0,N=1,pg=0,pgs=1,tail=el('div','pgend');
  function lay(){if(!paged())return;
    var fs=parseFloat(getComputedStyle(tx).fontSize),vw=R.clientWidth,vh=innerHeight,m=set.m,pad=(vw<700?[14,22,40]:[26,44,76])[m],cm=[44,38,31][m]*fs;
    G=Math.max(40,pad);var fit2=(vw-2*pad-G)/2>=15*fs;N=fit2&&(set.c===2||(!set.c&&vw>=900&&vh>=480&&vw>vh*1.15))?2:1;$('[data-k=c] [value="2"]',ez).disabled=!fit2;
    W=Math.floor(Math.min(vw-2*pad,N*cm+(N-1)*G));var h=vh-tb2.offsetHeight-(pen?hb.offsetHeight:0)-(vh<520?22:38);
    art.style.setProperty('--ph',h+'px');art.style.width=W+'px';art.style.height=h+'px';art.style.columnCount=N;art.style.columnGap=G+'px';
    tail.remove();var ah=$('.ah',art),pf=[.44,.34,.25,.16];for(var i=0;i<4;i++){art.style.setProperty('--pf',pf[i]);ah.classList.toggle('sm',i>1);if(ah.getClientRects().length<2)break} // 첫 쪽(그림 · 제목 · 머리글)은 한 쪽에
    var one=(W-(N-1)*G)/N+G,cols=Math.max(1,Math.round((art.scrollWidth+G)/one));if(N>1&&cols%2){art.appendChild(tail);cols++}
    pgs=Math.max(1,Math.ceil(cols/N))}
  function pageOf(r){return Math.floor((r.left-art.getBoundingClientRect().left+art.scrollLeft+2)/(W+G))}
  function goPage(p){pg=Math.max(0,Math.min(pgs-1,p));art.scrollLeft=pg*(W+G);page();track()}
  function goEl(e,gap){var s=e.closest('.sb');if(s&&s.hidden)fold($('.fold',s.parentNode),true);var r=e.getClientRects()[0]||e.getBoundingClientRect();if(paged())goPage(pageOf(r));else jump(r.top+scrollY-headH()-(gap||16))}
  // 안의 연결이나 「쪽에서 찾기」가 옆으로 밀어 놓으면 가까운 쪽에 맞춘다
  var snapT;art.addEventListener('scroll',function(){if(!paged())return;clearTimeout(snapT);snapT=setTimeout(function(){var x=art.scrollLeft/(W+G),p=Math.abs(x-Math.round(x))<.02?Math.round(x):x>pg?Math.ceil(x):Math.floor(x);if(p!==pg||x!==p)goPage(p)},120)},{passive:true});
  // 자리는 몇째 덩이의 어디쯤인지로 적는다. 글자 크기를 바꾸거나 쪽을 나눠도 같은 문장으로 돌아온다
  function where(){var i,h=headH()+6;
    if(paged()){for(i=0;i<blk.length;i++){var l=[].slice.call(blk[i].getClientRects()),all=0,up=0,hit=false;l.forEach(function(r){var p=pageOf(r);all+=r.height;if(p<pg)up+=r.height;else if(p===pg)hit=true});if(hit)return{i:i,o:all?+(up/all).toFixed(3):0};if(l[0]&&pageOf(l[0])>pg)return i?{i:i,o:0}:{i:0,o:0,h:1}}return{i:blk.length-1,o:1}}
    for(i=0;i<blk.length;i++){var r=blk[i].getBoundingClientRect();if(!r.height)continue;if(r.bottom>h)return{i:i,o:+Math.max(0,Math.min(1,(h-r.top)/r.height)).toFixed(3)}}return{i:blk.length-1,o:1}}
  function goTo(w){var b=blk[Math.min(w.i,blk.length-1)];if(!b)return;if(w.h){paged()?goPage(0):jump(0);return}var s=b.closest('.sb');if(s&&s.hidden)fold($('.fold',s.parentNode),true);
    if(paged()){var l=[].slice.call(b.getClientRects()),all=l.reduce(function(a,r){return a+r.height},0),y=all*w.o+1,k=0;while(k<l.length-1&&y>l[k].height){y-=l[k].height;k++}if(l[k])goPage(pageOf(l[k]));return}
    var r=b.getBoundingClientRect();jump(r.top+scrollY+r.height*w.o-headH()-6)}
  function pct(){if(paged()){var np=pageOf($('.notes').getClientRects()[0]||tx.getBoundingClientRect());return Math.round(Math.max(0,Math.min(1,pg/Math.max(1,np)))*100)}
    var a=tx.getBoundingClientRect(),n=$('.notes').getBoundingClientRect(),len=n.top-a.top-innerHeight+headH()+60;return Math.round(Math.max(0,Math.min(1,(headH()-a.top)/Math.max(1,len)))*100)}
  keep=function(f){var w=where(),read=paged()||pct()>0;f();lay();if(read)goTo(w)};
  /* auto scroll */
  var auto=false,paused=false,raf,py,pt,lock=null;
  function wake(on){try{if(on&&navigator.wakeLock&&!lock)navigator.wakeLock.request('screen').then(function(l){lock=l;l.addEventListener('release',function(){lock=null});if(!auto)l.release()},function(){});else if(!on&&lock)lock.release()}catch(e){}}
  function step(n){if(!auto||paused)return;var dt=Math.min(80,n-pt);pt=n;if(Math.abs(scrollY-py)>3)py=scrollY;py+=dt/1000*(8+set.v*8)*(FS[set.f+1]||1);scrollTo(0,py);if(scrollY+innerHeight>=root.scrollHeight-2){stopAuto();return}raf=requestAnimationFrame(step)}
  function play(){paused=false;py=scrollY;pt=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(step);ui()}
  function ui(){$('[data-a="play"] span',ab).textContent=paused?'이어서':'멈춤';$('output',ab).textContent=set.v}
  function startAuto(){open(false);stopPen();turn(false);auto=true;ab.hidden=false;R.classList.add('au');R.style.scrollBehavior='auto';wake(true);if(tx.getBoundingClientRect().top>innerHeight*.5)jump(tx.getBoundingClientRect().top+scrollY-headH()-16);play()}
  stopAuto=function(){if(!auto)return false;auto=false;cancelAnimationFrame(raf);ab.hidden=true;R.classList.remove('au');R.style.scrollBehavior='';wake(false);return true};
  $('[data-auto]').addEventListener('click',function(){startAuto();toast('화면을 누르면 멈추고 다시 누르면 이어집니다')});
  ab.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var a=b.dataset.a;if(a==='off')stopAuto();else if(a==='play'){if(paused)play();else{paused=true;ui()}}else{set.v=Math.max(1,Math.min(9,set.v+(a==='fast'?1:-1)));put('ww-read',set);ui()}});
  /* page turning: 전자책 단말기를 위해 움직임 없이 한 쪽씩. stay 는 설정 판을 열어 둔 채 바꿀 때 */
  turn=function(o,stay){if(o===paged()){set.t=o;return}var w=where();if(pct()===0&&w.i===0)w.h=1;stopAuto();hide();if(o)jump(0);
    if(o&&nx)art.appendChild(nx);R.classList.toggle('turn',o);tb2.hidden=!o;
    if(!o){tail.remove();art.scrollLeft=0;art.removeAttribute('style');if(nx)art.after(nx)}
    $('[data-turn]').setAttribute('aria-pressed',o);set.t=o;put('ww-read',set);if(o&&!stay)open(false);lay();goTo(w);apply()};
  stopTurn=function(){if(!paged())return false;turn(false);return true};
  function page(){if(!tb2.hidden)$('output',tb2).textContent=(pg+1)+' / '+pgs}
  function flip(d){hide();if(pg+d>=0&&pg+d<pgs)goPage(pg+d)}
  $('[data-turn]').addEventListener('click',function(){var o=!paged();turn(o);if(o)toast('오른쪽을 누르면 다음 쪽, 왼쪽을 누르면 앞쪽입니다')});
  tb2.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var a=b.dataset.t;a==='prev'?flip(-1):a==='next'?flip(1):a==='set'?open(ez.hidden):a==='toc'?openToc():a==='pen'?setPen(!pen):turn(false)});
  // 글을 고르던 중이었으면 빈 곳을 눌러도 쪽을 넘기지 않고 고른 것만 푼다
  var had=false,sx=0,sy=0,swiped=0;D.addEventListener('pointerdown',function(e){had=!!String(getSelection())||!hb.hidden&&!pen;sx=e.clientX;sy=e.clientY},true);
  art.addEventListener('touchstart',function(e){sx=e.touches.length>1?NaN:e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  art.addEventListener('touchend',function(e){if(!paged()||String(getSelection())||e.target.closest('input,.play,.cmpw'))return;var t=e.changedTouches[0],dx=t.clientX-sx;if(Math.abs(dx)>48&&Math.abs(t.clientY-sy)<Math.abs(dx)*.6){swiped=Date.now();flip(dx<0?1:-1)}},{passive:true});
  D.addEventListener('click',function(e){if(e.ezShut||e.target.closest('a,button,input,select,summary,.pop,#ez,.abar,.tbar,.hbar,dialog,mark.hl'))return;if(had||pen||String(getSelection())||Date.now()-swiped<400)return;
    if(auto){if(paused)play();else{paused=true;ui()}return}
    if(paged()&&pop.hidden&&ez.hidden)flip(e.clientX<innerWidth/3?-1:1)});
  // 쪽을 나눈 동안 글 안의 # 연결(각주에서 본문으로 돌아가기 따위)
  art.addEventListener('click',function(e){if(!paged()||e.defaultPrevented)return;var a=e.target.closest('a[href^="#"]'),t=a&&D.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));if(!t)return;e.preventDefault();if(t===$('.toc'))openToc();else goEl(t)});
  D.addEventListener('keydown',function(e){if(/INPUT|TEXTAREA|SELECT/.test(D.activeElement.tagName)||e.ctrlKey||e.metaKey||e.altKey||$('dialog[open]'))return;
    if(auto&&e.key===' '&&D.activeElement===D.body){e.preventDefault();if(paused)play();else{paused=true;ui()}return}
    if(!paged()||!ez.hidden||e.shiftKey&&/^Arrow/.test(e.key))return;var on=D.activeElement!==D.body;if(e.key==='ArrowRight'||e.key==='PageDown'||(e.key===' '&&!on&&!e.shiftKey)){e.preventDefault();flip(1)}else if(e.key==='ArrowLeft'||e.key==='PageUp'||(e.key===' '&&!on)){e.preventDefault();flip(-1)}else if(e.key==='Home'||e.key==='End'){e.preventDefault();goPage(e.key==='Home'?0:pgs-1)}});

  /* 형광펜: 글을 고르면 색 단추가 뜬다. 켜 두면(H) 문장을 누르는 것만으로 긋고 다시 누르면 지운다.
     자리는 본문 글자를 처음부터 이어 센 번호로 적고, 글이 고쳐졌으면 적어 둔 글로 다시 찾는다. 각주 번호 · 그림 · 실험 속 글자는 세지 않는다 */
  var hb=$('.hbar'),pen=false,ink0=store.get('ww-pen')||'a',str='',segs=[],mine=[],cur=null,sel=null,LEAF='p,li,td,th,h3,figcaption,blockquote,dt,dd';
  var SKIP='.fn,.no,.play,.fw0,.fnv,.bars,.cmpw,button,svg,style,script,[aria-hidden="true"]';
  function index(){segs=[];str='';var last=null;$$('.ah .lead').concat($$('.tx .sb')).forEach(function(b){var w=D.createTreeWalker(b,4),n;while(n=w.nextNode()){var p=n.parentElement;if(!n.data||p.closest(SKIP))continue;var q=p.closest(LEAF)||b;if(q!==last&&str)str+='\n';last=q;segs.push({n:n,s:str.length});str+=n.data}})}
  function find(h){if(str.substr(h.s,h.x.length)===h.x)return h.s;var b=-1,i=-1;while((i=str.indexOf(h.x,i+1))>=0)if(b<0||Math.abs(i-h.s)<Math.abs(b-h.s))b=i;return b}
  function draw(){$$('mark.hl',art).forEach(function(m){var p=m.parentNode;while(m.firstChild)p.insertBefore(m.firstChild,m);p.removeChild(m);p.normalize()});index();
    mine=(J('ww-hl',{})[here]||[]).filter(function(h){return h&&h.x});var on=[];mine.forEach(function(h){var s=find(h);h.off=s<0;if(!h.off){h.s=s;h.e=s+h.x.length;on.push(h)}});on.sort(function(a,b){return b.s-a.s});
    on.forEach(function(h){for(var i=segs.length-1;i>=0;i--){var g=segs[i],a=Math.max(0,h.s-g.s),z=Math.min(g.n.length,h.e-g.s);if(a>=z)continue;var n=g.n;if(z<n.length)n.splitText(z);if(a)n=n.splitText(a);var m=el('mark','hl');m.dataset.c=h.c;m.dataset.t=h.t;n.parentNode.insertBefore(m,n);m.appendChild(n)}});
    index()} // 글 조각이 갈렸으니 표를 새로 만든다
  function save(l){var a=J('ww-hl',{});l.sort(function(p,q){return p.s-q.s});l=l.slice(0,300).map(function(h){return{s:h.s,e:h.e,x:h.x,c:h.c,t:h.t}});if(l.length)a[here]=l;else delete a[here];put('ww-hl',a);
    var w=paged()?null:scrollY;draw();if(w!=null&&scrollY!==w)jump(w);marks()}
  function trim(s,e){while(s<e&&/[\s\u2060]/.test(str[s]))s++;while(e>s&&/[\s\u2060]/.test(str[e-1]))e--;return s<e?[s,e]:null}
  // 겹치는 곳: 같은 색이면 하나로 잇고 다른 색이면 새 색이 덮는다
  function add(s,e,c){var out=[],now=Date.now();while(mine.some(function(h){return h.t===now}))now++;mine.forEach(function(h){if(h.off||h.e<=s||h.s>=e){out.push(h);return}if(h.c===c){s=Math.min(s,h.s);e=Math.max(e,h.e);return}[trim(h.s,Math.max(h.s,s)),trim(Math.min(h.e,e),h.e)].forEach(function(p,i){if(p)out.push({s:p[0],e:p[1],x:str.slice(p[0],p[1]),c:h.c,t:h.t+i})})});
    out.push({s:s,e:e,x:str.slice(s,e),c:c,t:now});save(out)}
  function erase(t){save(mine.filter(function(h){return h.t!==t}))}
  function picked(){var g=getSelection();if(!g||!g.rangeCount||g.isCollapsed)return null;var r=g.getRangeAt(0),s=-1,e=-1;if(!art.contains(r.commonAncestorContainer)&&!r.intersectsNode(tx))return null;
    segs.forEach(function(q){if(!r.intersectsNode(q.n))return;var a=q.n===r.startContainer?r.startOffset:0,z=q.n===r.endContainer?r.endOffset:q.n.length;if(a>=z)return;if(s<0)s=q.s+a;e=q.s+z});
    var p=s<0?null:trim(s,e);return p&&p[1]-p[0]<=3000?p:null}
  function sentence(x,y){var n,o,c;if(D.caretPositionFromPoint){c=D.caretPositionFromPoint(x,y);n=c&&c.offsetNode;o=c&&c.offset}else if(D.caretRangeFromPoint){c=D.caretRangeFromPoint(x,y);n=c&&c.startContainer;o=c&&c.startOffset}
    var g=segs.filter(function(q){return q.n===n})[0];if(!g)return null;var k=g.s+Math.min(o,n.length-1),a=str.lastIndexOf('\n',k)+1,z=str.indexOf('\n',k);if(z<0)z=str.length;
    var p=str.slice(a,z),re=/[.!?…]+[”"’'」』)\]\u2060]*(?=\s|$)/g,m,from=0;while(m=re.exec(p)){if(/(^|[\s(])[A-Z][a-z]{0,2}\.$/.test(p.slice(0,m.index+1)))continue;var to=m.index+m[0].length;if(k-a<to)return trim(a+from,a+to);from=to}return trim(a+from,z)}
  function place(r){hb.style.left='0px';var w=hb.offsetWidth,h=hb.offsetHeight,low=innerHeight-(paged()?tb2.offsetHeight:0)-8,gap=touch?30:10,y=r.bottom+gap;if(y+h>low)y=r.top-h-gap;if(y<8)y=low-h;hb.style.top=Math.max(8,Math.min(low-h,y))+'px';hb.style.left=Math.max(8,Math.min(R.clientWidth-w-8,r.left+r.width/2-w/2))+'px'}
  function press(c){$$('[value]',hb).forEach(function(b){b.setAttribute('aria-pressed',b.value===c)})}
  function showBar(r,m){cur=m||null;$('[data-h=del]',hb).hidden=!m;$('[data-h=copy]',hb).hidden=false;$('[data-h=off]',hb).hidden=true;press(m?m.c:'');hb.classList.remove('dock');hb.hidden=false;place(r)}
  function hideBar(){cur=sel=null;if(pen)dock();else hb.hidden=true}
  function dock(){hb.classList.add('dock');hb.removeAttribute('style');$('[data-h=del]',hb).hidden=$('[data-h=copy]',hb).hidden=true;$('[data-h=off]',hb).hidden=false;press(ink0);hb.hidden=false}
  function setPen(o){if(o===pen)return;pen=o;R.classList.toggle('pen',o);$('[data-pen]').setAttribute('aria-pressed',o);$('[data-t=pen]').setAttribute('aria-pressed',o);if(o){stopAuto();hide();open(false);dock();toast('문장을 누르면 칠하고, 다시 누르면 지웁니다')}else hb.hidden=true;cur=sel=null;if(paged())keep(function(){})}
  stopPen=function(){if(pen){setPen(false);return true}if(!hb.hidden){getSelection().removeAllRanges();hideBar();return true}return false};
  penKey=function(){var p=picked();if(p){add(p[0],p[1],ink0);getSelection().removeAllRanges();hideBar()}else setPen(!pen)};
  $('[data-pen]').addEventListener('click',function(){setPen(!pen)});
  function copy(t){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('문장을 복사했습니다')},function(){toast('복사하지 못했습니다. 글을 직접 골라 복사해 주세요')})}
  hb.addEventListener('mousedown',function(e){e.preventDefault()}); // 단추를 눌러도 고른 글이 풀리지 않게
  hb.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var h=b.dataset.h,p=picked()||sel;
    if(h==='off'){setPen(false);return}
    if(h==='del'){if(cur)erase(cur.t);hideBar();return}
    if(h==='copy'){copy(clean(cur?cur.x:p?str.slice(p[0],p[1]):''));getSelection().removeAllRanges();hideBar();return}
    ink0=b.value;store.set('ww-pen',ink0);
    if(cur){var q=cur;if(q.c===b.value)erase(q.t);else add(q.s,q.e,b.value)}else if(p)add(p[0],p[1],b.value);
    getSelection().removeAllRanges();hideBar()});
  var down=false,touch=false,sT,drew=0;
  D.addEventListener('pointerdown',function(e){touch=e.pointerType!=='mouse';down=!e.target.closest('.hbar')},true);
  function settle(){if(down&&!touch||!ez.hidden)return;var p=picked();
    if(!p){if(sel)hideBar();return}
    if(pen&&!touch){add(p[0],p[1],ink0);getSelection().removeAllRanges();drew=Date.now();return}
    var l=getSelection().getRangeAt(0).getClientRects(),a=l[0],z=l[l.length-1];if(!z)return;showBar({left:Math.min(a.left,z.left),width:Math.max(a.right,z.right)-Math.min(a.left,z.left),top:a.top,bottom:z.bottom});sel=p}
  D.addEventListener('selectionchange',function(){clearTimeout(sT);sT=setTimeout(settle,touch?350:180)});
  addEventListener('pointerup',function(){down=false;clearTimeout(sT);sT=setTimeout(settle,touch?350:10)},true);addEventListener('pointercancel',function(){down=false},true);
  function markOf(e){var m=e.target.closest('mark.hl');return m&&mine.filter(function(h){return String(h.t)===m.dataset.t})[0]}
  art.addEventListener('click',function(e){
    if(pen){if(e.target.closest('button,input,select,summary,.fn,.play,.cmpw'))return;e.preventDefault();e.stopPropagation();if(Date.now()-drew<300||String(getSelection()))return;
      var h=markOf(e);if(h){erase(h.t);return}var p=sentence(e.clientX,e.clientY);if(p)add(p[0],p[1],ink0);return}
    var k=markOf(e);if(k&&!e.target.closest('a')&&!String(getSelection())){e.stopPropagation();if(cur===k){hideBar();return}hide();var r=e.target.closest('mark.hl').getClientRects();showBar(r[r.length-1],k)}},true);
  D.addEventListener('click',function(e){if(cur&&!e.target.closest('.hbar,mark.hl'))hideBar()});
  addEventListener('scroll',function(){if(cur)hideBar();else if(sel&&!touch)settle()},{passive:true});
  function goHl(t){var m=$('mark.hl[data-t="'+t+'"]',art);if(m){goEl(m,90);return true}toast('글이 고쳐져 그 문장을 찾지 못했습니다');return false}

  /* marks */
  var mk=J('ww-marks',{});
  function rows(u,l,name,text,go,del){u.textContent='';if(!l.length)return;u.appendChild(el('li','mh',name));l.forEach(function(m,i){var li=el('li'),a=el('button','mg',text(m)),x=el('button','mx','지우기');a.type=x.type='button';x.setAttribute('aria-label',name+' 지우기: '+text(m));a.addEventListener('click',function(){open(false);go(m)});x.addEventListener('click',function(){del(m,i);var n=$$('.mx',u);if(n.length)n[Math.min(i,n.length-1)].focus();else $('[data-pen]').focus()});li.appendChild(a);li.appendChild(x);u.appendChild(li)})}
  marks=function(){var l=mk[here]||[];
    rows($('.ml.mk',ez),l,'책갈피',function(m){return m.x},goTo,function(m,i){l.splice(i,1);if(l.length)mk[here]=l;else delete mk[here];put('ww-marks',mk);marks()});
    rows($('.ml.hk',ez),mine,'표시한 문장',function(h){return clean(h.x)},function(h){goHl(h.t)},function(h){erase(h.t);lib()})};
  $('[data-mark]').addEventListener('click',function(){var w=where(),t=(blk[w.i].textContent||'').replace(/\[\d+\]/g,'').replace(/\s+/g,' ').trim(),c=Math.floor(t.length*w.o),s=t.slice(c?t.indexOf(' ',c)+1:0).slice(0,34);w.x=s||t.slice(0,34)||D.title;var l=(mk[here]||[]).filter(function(m){return m.i!==w.i||Math.abs(m.o-w.o)>.05});l.push(w);l.sort(function(a,b){return a.i-b.i||a.o-b.o});mk[here]=l.slice(0,30);put('ww-marks',mk);marks();toast('여기에 책갈피를 꽂았습니다')});
  var go1=$('#goon'),old=pos[here];if(old&&old.p>=3&&old.p<96){go1.hidden=false;$('span',go1).textContent='이어서 읽기 '+old.p+'%';go1.addEventListener('click',function(){goTo(old)})}
  var st0;function track(){var p=pct();bar.style.transform='scaleX('+p/100+')';clearTimeout(st0);st0=setTimeout(function(){if(p>=3){var w=where();pos[here]={i:w.i,o:w.o,p:p,t:Date.now()};put('ww-pos',pos)}},400)}
  addEventListener('scroll',track,{passive:true});
  var rz;addEventListener('resize',function(){if(!paged())return;clearTimeout(rz);var w=rz0||(rz0=where());rz=setTimeout(function(){rz0=null;lay();goTo(w)},120)});var rz0=null;
  /* 휴대폰: 한눈에 보기 접기 · 읽는 동안 머리에 지금 대목(누르면 목차). 모양은 read-m.css */
  var fx=$('.fx'),fr=$$('dl>div',fx);
  if(fr.length>5){var fm=el('button','fxm','나머지 '+(fr.length-4)+'줄 더 보기');fm.type='button';fx.classList.add('cut');fx.appendChild(fm);
    fm.addEventListener('click',function(){fx.classList.remove('cut');fm.hidden=true;fr[4].tabIndex=-1;fr[4].focus({preventScroll:true})})}
  var tcb=el('button','tcb'),tcd=el('dialog','tcd'),tct=el('span'),tcl=el('div'),tc0=0;tcb.type='button';tcb.setAttribute('aria-haspopup','dialog');tcb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>';tcb.appendChild(tct);
  $('.logo').after(tcb);tcd.setAttribute('aria-label','목차');tcd.innerHTML='<div><h2>목차</h2><button class="ib" type="button" aria-label="닫기">'+$('[data-ezclose]').innerHTML+'</button></div>';tcl.className='tcl';tcd.appendChild(tcl);D.body.appendChild(tcd);
  function sec(){tc0=0;var on=NW.matches&&!paged()&&tx.getBoundingClientRect().top<61,a=$('.toc a.on');R.classList.toggle('dt',on);if(!on)return;
    while(a&&a.closest('ol ol'))a=a.closest('ol ol').parentNode.firstElementChild; // 작은 제목이면 그 위의 큰 제목
    var t=a?a.textContent.replace(/^[\d.\s]+/,''):'목차';if(tct.textContent!==t){tct.textContent=t;tcb.setAttribute('aria-label','목차 열기. 지금 읽는 대목: '+t)}}
  function secSoon(){if(!tc0)tc0=setTimeout(sec,120)}
  function openToc(){if(!tcd.showModal)return;stopAuto();if(!ez.hidden)open(false);hide();tcl.innerHTML=$('.toc nav').outerHTML;
    if(paged()){$$('a.on',tcl).forEach(function(a){a.classList.remove('on')});var at=null;$$('a',tcl).forEach(function(a){var t=D.getElementById(a.getAttribute('href').slice(1)),r=t&&t.getClientRects()[0];if(r&&pageOf(r)<=pg)at=a});if(at)at.classList.add('on')}
    tcd.showModal();var o=$('a.on',tcl);if(o){o.setAttribute('aria-current','true');tcl.scrollTop=o.offsetTop-tcl.offsetTop-tcl.clientHeight/3}}
  tcb.addEventListener('click',openToc);$('[data-toc]').addEventListener('click',openToc);
  tcd.addEventListener('click',function(e){var a=e.target.closest('a');if(a){e.preventDefault();tcd.close();var h=a.getAttribute('href');if(paged())goEl(D.getElementById(h.slice(1)));else $('.toc a[href="'+h+'"]').click()}else if(e.target===tcd||e.target.closest('button'))tcd.close()});
  addEventListener('scroll',secSoon,{passive:true});if(NW.addEventListener)NW.addEventListener('change',secSoon);
  $$('.tw').forEach(function(w){function e(){var r=w.scrollWidth-w.clientWidth-w.scrollLeft;w.classList.toggle('more',r>4);w.classList.toggle('less',w.scrollLeft>4)}
    w.addEventListener('scroll',e,{passive:true});if(window.ResizeObserver){var o=new ResizeObserver(e);o.observe(w);if(w.firstElementChild)o.observe(w.firstElementChild)}else e()});
  draw();
  if(set.t){set.t=false;turn(true)}
  function hash(){var m=location.hash.match(/^#hl(\d+)$/);return m&&goHl(m[1])}
  if(location.hash==='#go'&&old)goTo(old);else{var mm=location.hash.match(/^#mark(\d+)$/);if(mm&&mk[here]&&mk[here][mm[1]])goTo(mk[here][mm[1]]);else if(!hash()&&paged()&&location.hash.length>1){var ht=D.getElementById(decodeURIComponent(location.hash.slice(1)));if(ht)goEl(ht)}}
  addEventListener('hashchange',function(){if(!hash()&&paged()){var t=D.getElementById(decodeURIComponent(location.hash.slice(1)));if(t)goEl(t)}});
  // 글꼴이 늦게 오면 쪽 수가 달라진다
  if(D.fonts&&D.fonts.ready)D.fonts.ready.then(function(){if(paged()){var w=where();lay();goTo(w)}});
  addEventListener('load',function(){if(paged()){var w=where();lay();goTo(w)}});
  addEventListener('pageshow',function(e){if(e.persisted){draw();turn(!!set.t);if(paged()){var w=where();lay();goTo(w)}}});
  track()}
})();
