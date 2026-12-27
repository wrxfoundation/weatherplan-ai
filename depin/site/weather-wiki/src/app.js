(function(){
'use strict';
var D=document,R=D.documentElement,$=function(s,e){return(e||D).querySelector(s)},$$=function(s,e){return[].slice.call((e||D).querySelectorAll(s))};
var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
var W=window.WW,here=D.body.dataset.here,by={},toastT;W.items.forEach(function(x){by[x.s]=x});
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function toast(t){var b=$('.toast');b.textContent=t;b.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){b.classList.remove('on')},1900)}
// today, or ?day=MM-DD to look at another day
var qs=location.search,q=(qs.match(/[?&]day=(\d\d)-(\d\d)/)||[]),n=new Date(),M=+q[1]||n.getMonth()+1,Dd=+q[2]||n.getDate();
var CUM=[0,31,59,90,120,151,181,212,243,273,304,334];
function gap(m,d){var g=CUM[m-1]+d-CUM[M-1]-Dd;if(g>182)g-=365;if(g<-182)g+=365;return g}

/* theme */
var tb=$('#theme');tb.addEventListener('click',function(){
  var dark=R.dataset.theme?R.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
  setPaper(dark?'light':'dark')});
function setPaper(p){delete R.dataset.paper;R.dataset.theme=p==='dark'?'dark':'light';if(p==='sepia'||p==='ink')R.dataset.paper=p;store.set('ww-paper',p==='sepia'||p==='ink'?p:'');store.set('ww-theme',R.dataset.theme)}

/* saved documents: this browser only */
var saved=[],filter=null;try{saved=JSON.parse(store.get('ww-saved')||'[]')}catch(e){}
saved=Array.isArray(saved)?saved.filter(function(s){return by[s]}):[];
function paint(){$$('[data-save]').forEach(function(b){var on=saved.indexOf(b.dataset.save)>=0;b.setAttribute('aria-pressed',on);var t=$('.t',b);if(t)t.textContent=on?'저장함':'저장'});
  var c=$('#nsaved');if(c)c.textContent=saved.length?' '+saved.length:''}
$$('[data-save]').forEach(function(b){b.addEventListener('click',function(){var s=b.dataset.save,i=saved.indexOf(s);
  if(i<0){saved.push(s);toast('이 브라우저에 저장했습니다')}else{saved.splice(i,1);toast('저장을 지웠습니다')}
  store.set('ww-saved',JSON.stringify(saved));paint();filter&&filter()})});

$$('[data-random]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var l=W.items.filter(function(x){return x.s!==here});location.href=l[Math.floor(Math.random()*l.length)].h})});
var sh=$('#share');sh&&sh.addEventListener('click',function(){var u=location.href.split(/[?#]/)[0];
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:D.title,url:u}).catch(function(){});return}
  (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){toast('주소를 복사했습니다')},function(){toast('주소를 복사하지 못했습니다. 주소창에서 복사해 주세요')})});

var ct=$('[data-cite]');ct&&ct.addEventListener('click',function(){(navigator.clipboard?navigator.clipboard.writeText($('.cite .ct').textContent):Promise.reject()).then(function(){toast('인용 문구를 복사했습니다')},function(){toast('복사하지 못했습니다. 문구를 직접 골라 복사해 주세요')})});

/* search: title > names > initials > tags > hook > body */
var CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
function cho(s){return s.replace(/[가-힣]/g,function(c){return CHO[Math.floor((c.charCodeAt(0)-0xac00)/588)]}).replace(/\s/g,'')}
W.items.forEach(function(x){x.lt=x.t.toLowerCase();x.ln=x.n.join('\n').toLowerCase();x.lg=(x.g.join(' ')+' '+x.e.map(function(g){return W.genres[g]}).join(' ')+' '+W.cats[x.c]+' '+W.regs[x.r]+' '+x.p).toLowerCase();x.lk=x.k.toLowerCase();x.ch=cho([x.t].concat(x.n).join('|'))});
var textWait=null;function loadText(cb){if(window.WWT)return cb&&cb();if(!textWait){textWait=[];var s=D.createElement('script');s.src='text.js';s.onload=function(){W.items.forEach(function(x){x.lb=window.WWT[x.s].toLowerCase()});textWait.forEach(function(f){f()})};D.head.appendChild(s)}cb&&textWait.push(cb)}
function score(x,w){var i=x.lt.indexOf(w);if(i===0)return 100;if(i>0)return 80;if(x.ln.indexOf(w)>=0)return 70;if(/^[ㄱ-ㅎ]+$/.test(w))return x.ch.indexOf(w)>=0?60:0;if(x.lg.indexOf(w)>=0)return 40;if(x.lk.indexOf(w)>=0)return 30;return x.lb&&x.lb.indexOf(w)>=0?10:0}
function words(v){return v.trim().toLowerCase().split(/\s+/).filter(Boolean)}
function search(ws){return W.items.map(function(x){var t=0;for(var i=0;i<ws.length;i++){var s=score(x,ws[i]);if(!s)return null;t+=s}return{x:x,s:t}}).filter(Boolean).sort(function(a,b){return b.s-a.s})}
var dlg=$('.find'),di=$('input',dlg),dr=$('.fr',dlg);
function hl(e,t,ws){var re=new RegExp('('+ws.map(function(w){return w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')','ig');t.split(re).forEach(function(p,i){e.appendChild(i%2?el('mark','',p):D.createTextNode(p))})}
function draw(){var ws=words(di.value);dr.textContent='';
  if(!ws.length){dr.appendChild(el('p','','문서 이름, 지역, 연도, 낱말로 찾습니다. ㅌㅍ처럼 초성만 써도 됩니다.'));return}
  var l=search(ws);if(!l.length){dr.appendChild(el('p','','「'+di.value.trim()+'」에 맞는 문서가 없습니다. 다른 낱말로 찾아보세요.'));return}
  l.slice(0,20).forEach(function(r){var x=r.x,a=el('a'),im=el('img'),b=el('b'),s=el('span');a.href=x.h;im.src=x.i+'-800.webp';im.alt='';im.loading='lazy';hl(b,x.t,ws);b.appendChild(el('small','',W.cats[x.c]));
    var t=x.k,w=ws[0];if(r.s<30*ws.length&&x.lb){var i=x.lb.indexOf(w);if(i>=0){var body=window.WWT[x.s],p=Math.max(0,i-28);t=(p?'… ':'')+body.slice(p,i+70).replace(/\n/g,' ')}}
    hl(s,t,ws);a.appendChild(im);a.appendChild(b);a.appendChild(s);dr.appendChild(a)})}
function openFind(e){if(!dlg.showModal)return;e&&e.preventDefault();hide();dlg.showModal();di.select();draw();loadText(draw)}
$$('[data-find]').forEach(function(a){a.addEventListener('click',openFind)});
$('[data-close]',dlg).addEventListener('click',function(){dlg.close()});
dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
di.addEventListener('input',draw);
dlg.addEventListener('keydown',function(e){var l=$$('.fr a',dlg),i=l.indexOf(D.activeElement);
  if(e.key==='ArrowDown'&&l.length){e.preventDefault();l[Math.min(i+1,l.length-1)].focus()}
  else if(e.key==='ArrowUp'&&i>=0){e.preventDefault();i?l[i-1].focus():di.focus()}
  else if(e.key==='Enter'&&D.activeElement===di&&l.length&&!e.isComposing){e.preventDefault();location.href=l[0].href}});
D.addEventListener('keydown',function(e){if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(D.activeElement.tagName)&&!e.ctrlKey&&!e.metaKey)openFind(e)});

/* popover: footnotes, document previews, map pins */
var pop=$('.pop'),cur=null,ht;
function hide(){clearTimeout(ht);pop.hidden=true;if(cur)cur.classList.remove('on');cur=null}
function later(){clearTimeout(ht);ht=setTimeout(hide,220)}
function show(a,node){clearTimeout(ht);if(cur&&cur!==a)cur.classList.remove('on');cur=a;a.classList.add('on');pop.textContent='';pop.appendChild(node);pop.hidden=false;
  var r=a.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight,x=Math.min(Math.max(16,r.left+r.width/2-w/2),R.clientWidth-w-16),y=r.bottom+8;
  if(y+h>innerHeight-8&&r.top-h-8>64)y=r.top-h-8;pop.style.left=x+scrollX+'px';pop.style.top=y+scrollY+'px'}
function docCard(s){var x=by[s],a=el('a','pv'),im=el('img');a.href=x.h;a.tabIndex=-1;im.src=x.i+'-800.webp';im.alt='';a.appendChild(im);a.appendChild(el('b','',x.t));a.appendChild(el('span','',x.k));return a}
function noteCard(k){var s=$('#n'+k+' .nt');return s&&s.cloneNode(true)}
function nodeFor(a){return a.dataset.n?noteCard(a.dataset.n):by[a.dataset.d]&&docCard(a.dataset.d)}
var touch=false;D.addEventListener('pointerdown',function(e){touch=e.pointerType!=='mouse';if(!pop.hidden&&!pop.contains(e.target)&&!(cur&&cur.contains(e.target)))hide()},true);
$$('.fn a,.wl,.pin[data-d],.yp').forEach(function(a){var fn=!!a.dataset.n,pin=/^(pin|yp)\b/.test(a.className);
  a.addEventListener('pointerenter',function(e){if(e.pointerType!=='mouse')return;clearTimeout(ht);ht=setTimeout(function(){var c=nodeFor(a);c&&show(a,c)},pin||fn?60:320)});
  a.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')later()});
  if(pin)a.addEventListener('focus',function(){if(!touch){var c=nodeFor(a);c&&show(a,c)}});
  a.addEventListener('click',function(e){if(fn||(pin&&touch)){e.preventDefault();if(cur===a&&!pop.hidden&&touch)return hide();var c=nodeFor(a);c&&show(a,c)}})});
pop.addEventListener('pointerenter',function(){clearTimeout(ht)});pop.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')later()});
D.addEventListener('keydown',function(e){if(e.key==='Escape'&&!pop.hidden)hide()});

/* document: folding and contents */
var folds=$$('.fold'),allb=$('.toc .all');
function fold(b,open){b.setAttribute('aria-expanded',open);b.setAttribute('aria-label',b.previousElementSibling.textContent+(open?' 접기':' 펴기'));b.closest('.sec').querySelector('.sb').hidden=!open;lab()}
function lab(){if(allb)allb.textContent=folds.some(function(b){return b.getAttribute('aria-expanded')==='true'})?'모두 접기':'모두 펴기'}
folds.forEach(function(b){b.addEventListener('click',function(){fold(b,b.getAttribute('aria-expanded')!=='true')})});
allb&&allb.addEventListener('click',function(){var open=allb.textContent==='모두 펴기';folds.forEach(function(b){fold(b,open)})});
function reveal(){var id=decodeURIComponent(location.hash.slice(1));if(!id)return;var t=D.getElementById(id);if(!t)return;var s=t.closest('.sb');if(s&&s.hidden){fold($('.fold',s.parentNode),true)}else if(t.classList.contains('sec')){fold($('.fold',t),true)}else return;t.scrollIntoView()}
if(folds.length){addEventListener('hashchange',reveal);reveal();
  var toc=$('.toc');if(innerWidth<=1160)toc.open=false;
  var heads=$$('.sec,.sec h3,.notes,.links'),tl={};$$('.toc a').forEach(function(a){tl[a.getAttribute('href').slice(1)]=a});
  var spy=function(){var on=null;heads.forEach(function(h){if(h.offsetParent&&h.getBoundingClientRect().top<150)on=h.id});$$('.toc a.on').forEach(function(a){a.classList.remove('on')});if(on&&tl[on]){tl[on].classList.add('on');if(innerWidth>1160){var a=tl[on],b=a.offsetTop;if(b<toc.scrollTop||b+40>toc.scrollTop+toc.clientHeight)toc.scrollTop=b-80}}};
  var tick;addEventListener('scroll',function(){if(!tick){tick=1;requestAnimationFrame(function(){tick=0;spy()})}},{passive:true});spy()}

/* home */
var hero=$('.hero');if(hero){
  var v=$('video',hero),vb=$('.vbtn'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,save=navigator.connection&&navigator.connection.saveData,want=!calm&&!save;
  var go=function(){if(!v.src)v.src=innerWidth*Math.min(devicePixelRatio||1,2)>1300?v.dataset.l:v.dataset.s;var p=v.play();p&&p.catch(function(){vl(true)})};
  var vl=function(paused){vb.setAttribute('aria-pressed',paused);vb.setAttribute('aria-label',paused?'배경 영상 재생':'배경 영상 멈춤')};
  v.addEventListener('playing',function(){v.classList.add('on')});
  vb.hidden=false;vl(!want);if(want)go();
  vb.addEventListener('click',function(){want=v.paused;vl(!want);want?go():v.pause()});
  if('IntersectionObserver'in window)new IntersectionObserver(function(e){if(!want)return;e[0].isIntersecting?go():v.pause()}).observe(hero);
  var mw=$('.mw'),kr=$('.pin.many');if(mw&&kr&&mw.scrollWidth>mw.clientWidth)mw.scrollLeft=kr.offsetLeft-mw.clientWidth*.62;
  var yw=$('.yw');if(yw)yw.scrollLeft=yw.scrollWidth; // 좁은 화면에서는 요즘 쪽부터 보인다
  // the day closest to today
  var best=W.days.map(function(d){return{d:d,g:gap(d[0],d[1])}}).sort(function(a,b){return Math.abs(a.g)-Math.abs(b.g)||b.g-a.g||b.d[2]-a.d[2]})[0],d=best.d,g=best.g,T=$('.today'),it=by[d[4]];
  $('.when',T).textContent=g===0?'오늘, '+M+'월 '+Dd+'일'+(d[2]&&d[2]<n.getFullYear()?' · '+(n.getFullYear()-d[2])+'년 전':''):d[0]+'월 '+d[1]+'일 · 오늘에서 '+Math.abs(g)+'일 '+(g>0?'뒤':'전');
  if(it.t.indexOf(d[3])<0)$('.ev0',T).textContent=(d[2]?d[2]+'년, ':'')+d[3];
  if(it.s!==T.dataset.s){var im=$('img',T);im.src=it.i+'-1600.webp';im.srcset=it.i+'-800.webp 800w, '+it.i+'-1600.webp 1600w';im.alt=it.a;
    $('.pic',T).href=it.h;$('h2 a',T).href=it.h;$('h2 a',T).textContent=it.t;$('.lead',T).textContent=it.k}
  var ul=$('.mon ul'),lm=W.days.filter(function(x){return x[0]===M});ul.textContent='';
  if(!lm.length)lm=W.days.filter(function(x){return Math.abs(gap(x[0],x[1]))<31});
  lm.map(function(x){return[Math.abs(gap(x[0],x[1])),x]}).sort(function(a,b){return a[0]-b[0]}).slice(0,6).map(function(x){return x[1]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]}).forEach(function(x){var li=el('li'),a=el('a');a.href=by[x[4]].h;a.appendChild(el('b','',x[0]+'.'+x[1]));a.appendChild(el('span','',x[3]));a.appendChild(el('small','',x[2]||''));if(x[0]===M&&x[1]===Dd)li.className='on';li.appendChild(a);ul.appendChild(li)})
}

/* 첫 화면의 그림판: 넓은 화면에서만 입체로 세운다. 좁은 화면은 옆으로 미는 목록 그대로 */
var sk=$('.stk');if(sk){(function(){
  var ul=$('.stl',sk),pl=$$('.pl',sk),N=pl.length,out=$('.stc',sk),wide=matchMedia('(min-width:1000px)'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches||R.dataset.paper==='ink',p=0,to=0,raf=0,on=-1,dx=0,x0=null,p0=0,vis=true;
  function mod(a){return((a%N)+N)%N}
  function put(){var st=pl[0].offsetWidth*.27,near=mod(Math.round(p));
    pl.forEach(function(e,i){var d=mod(i-p+1.5)-1.5,f=Math.max(0,Math.min(1,d)),o=d<0?1+d*1.15:d>N-3?Math.max(0,(N-2-d)):1;
      // 맨 앞 판은 정면, 뒤로 갈수록 비스듬히 서서 오른쪽 위로 물러난다. 지나간 판은 왼쪽 아래로 빠진다
      var x=d<0?d*st*2.2:f*st*1.75+Math.max(0,d-1)*st*1.02,y=d<0?-d*46:-d*27,z=d<0?-d*70:-d*96,r=d<0?-d*-16:f*34;
      e.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,'+z.toFixed(1)+'px) rotateY('+r.toFixed(2)+'deg)';e.style.opacity=Math.max(0,Math.min(1,o)).toFixed(3);e.style.zIndex=Math.round(100-d*10);e.style.visibility=o<=.01?'hidden':''});
    if(near!==on){on=near;pl.forEach(function(e,i){e.classList.toggle('on',i===on);$('a',e).tabIndex=i===on?0:-1});out.textContent=on+1+' / '+N}}
  function tick(){raf=0;var g=to-p;p=Math.abs(g)<.002?to:p+g*.13;put();if(p!==to&&vis)raf=requestAnimationFrame(tick)}
  function go(t){to=t;if(calm){p=to;put()}else if(!raf)raf=requestAnimationFrame(tick)}
  function mode(){var w=wide.matches;sk.classList.toggle('d3',w);if(w){put()}else{on=-1;pl.forEach(function(e){e.style.cssText='';e.classList.remove('on');$('a',e).removeAttribute('tabindex')})}}
  $$('[data-st]',sk).forEach(function(b){b.addEventListener('click',function(){go(Math.round(to)+ +b.dataset.st)})});
  ul.addEventListener('pointerdown',function(e){if(!wide.matches||e.button)return;x0=e.clientX;p0=to;dx=0});
  addEventListener('pointermove',function(e){if(x0===null)return;dx=e.clientX-x0;if(Math.abs(dx)>5){ul.classList.add('dg');to=p0-dx/130;go(to)}});
  function up(){if(x0===null)return;x0=null;ul.classList.remove('dg');if(Math.abs(dx)>5)go(Math.round(p0-dx/130-(dx>0?.25:-.25)))}
  addEventListener('pointerup',up);addEventListener('pointercancel',up);
  ul.addEventListener('click',function(e){if(!wide.matches)return;var li=e.target.closest('.pl');if(!li)return;if(Math.abs(dx)>5){e.preventDefault();dx=0;return}var i=pl.indexOf(li);if(i!==on){e.preventDefault();go(Math.round(to)+mod(i-Math.round(to)))}});
  var wl=0;ul.addEventListener('wheel',function(e){if(!wide.matches||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();var n=Date.now();if(n-wl<260||Math.abs(e.deltaX)<8)return;wl=n;go(Math.round(to)+(e.deltaX>0?1:-1))},{passive:false});
  sk.addEventListener('keydown',function(e){if(!wide.matches||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();var f=D.activeElement.closest('.pl');go(Math.round(to)+(e.key==='ArrowRight'?1:-1));if(f){var a=$('a',pl[mod(to)]);a.tabIndex=0;a.focus({preventScroll:true})}});
  if('IntersectionObserver'in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&p!==to&&!raf)raf=requestAnimationFrame(tick)}).observe(sk);
  wide.addEventListener?wide.addEventListener('change',mode):wide.addListener(mode);
  if(!calm&&wide.matches){p=-2.6}mode();if(p!==to)setTimeout(function(){go(0)},120)})()}
/* 좁은 화면의 아래 메뉴: 내려 읽는 동안 비켜 있다가 올리면 나온다 */
(function(){var y=scrollY;addEventListener('scroll',function(){var n=scrollY;if(Math.abs(n-y)<8)return;R.classList.toggle('nd',n>y&&n>160&&innerHeight+n<R.scrollHeight-40);y=n},{passive:true})})();

/* calendar: mark today */
var cal=$('.cal');if(cal){var sec=$('[data-m="'+M+'"]',cal);sec.classList.add('cur');var ma=$('.mnav a[href="#m'+M+'"]'),mb0=ma.parentNode;ma.classList.add('on');mb0.scrollLeft=ma.offsetLeft-mb0.clientWidth/2;
  var lis=$$('li',sec),mark=el('span','nowl','오늘 '+M+'월 '+Dd+'일'),after=null;lis.forEach(function(li){var k=li.dataset.md.split('-');if(+k[1]===Dd)li.classList.add('on');if(+k[1]<Dd)after=li});
  if(!lis.some(function(l){return l.classList.contains('on')})){var ml=el('li');ml.appendChild(mark);var u=$('ul',sec);if(u)u.insertBefore(ml,after?after.nextSibling:u.firstChild)}}

/* all documents */
var vp=$('#vpic');if(vp){
  var cat='all',gen='',gch=$$('.gchips button'),tag='',reg=$('#reg'),qi=$('#q'),its=$$('.it',vp),lis2=$$('.abc li'),none=$('.none'),cnt=$('#cnt'),box=$('.dl'),tg=$('.tagon');
  filter=function(){var w=words(qi.value),k=0,ok={};W.items.forEach(function(x){ok[x.s]=(cat==='all'||(cat==='saved'?saved.indexOf(x.s)>=0:x.c===cat))&&(!gen||x.e.indexOf(gen)>=0)&&(!reg.value||x.r===reg.value)&&(!tag||x.g.indexOf(tag)>=0)&&w.every(function(t){return score(x,t)>0});if(ok[x.s])k++});
    its.concat(lis2).forEach(function(e){e.hidden=!ok[e.dataset.s]});$$('.abc section').forEach(function(s){s.hidden=!$$('li',s).some(function(l){return!l.hidden})});
    none.hidden=k>0;none.textContent=cat==='saved'&&!saved.length?'저장한 문서가 없습니다. 그림 위의 책갈피를 누르면 여기에 모입니다.':'찾는 문서가 없습니다. 조건을 줄이거나 다른 낱말로 찾아보세요.';cnt.textContent=k+'개';
    tg.hidden=!tag;tg.textContent='';if(tag){tg.appendChild(D.createTextNode('분류 「'+tag+'」만 보고 있습니다.'));var b=el('button','','모두 보기');b.type='button';b.onclick=function(){tag='';filter()};tg.appendChild(b)}};
  var chips=$$('.chips button');function pick(v2){cat=v2;chips.forEach(function(c){c.setAttribute('aria-pressed',c.value===v2)})}
  chips.forEach(function(b){b.addEventListener('click',function(){pick(b.value);filter()})});
  function pickG(g){gen=g;gch.forEach(function(c){c.setAttribute('aria-pressed',c.value===g)})}
  gch.forEach(function(b){b.addEventListener('click',function(){pickG(gen===b.value?'':b.value);filter()})});
  reg.addEventListener('change',filter);qi.addEventListener('input',function(){filter();loadText(filter)});
  var vw=$$('.view button');function view(x){box.classList.toggle('abcv',x==='abc');vw.forEach(function(b){b.setAttribute('aria-pressed',b.value===x)})}
  vw.forEach(function(b){b.addEventListener('click',function(){view(b.value);store.set('ww-view',b.value)})});if(store.get('ww-view')==='abc')view('abc');
  var ps=new URLSearchParams(qs);if(W.cats[ps.get('c')])pick(ps.get('c'));if(W.regs[ps.get('r')])reg.value=ps.get('r');if(W.genres[ps.get('g')])pickG(ps.get('g'));tag=ps.get('t')||'';if(ps.get('q')){qi.value=ps.get('q');loadText(filter)}
  filter()}
paint();

/* home: my weather */
var mh=$('#mine h2 a');if(mh)try{var mr=JSON.parse(store.get('ww-myr')||'null');if(mr&&mr.g){mh.textContent='나에게 좋은 날씨는 '+mr.g;$('.mp0').textContent='나쁜 날씨는 '+mr.b+'입니다. 이 브라우저에 기억해 둔 결과입니다.';$('#mine .btn').lastChild.textContent='다시 보기'}}catch(e){}

/* motion: 화면 아래에 있는 것만 감췄다가 들어올 때 한 번 움직인다. 자바스크립트가 없거나 움직임 줄이기면 처음부터 다 보인다 */
var move=!matchMedia('(prefers-reduced-motion:reduce)').matches&&!matchMedia('(update:slow)').matches&&R.dataset.paper!=='ink'&&'IntersectionObserver'in window&&!!D.body.animate,io;
var MO='.head,.fg,.bars,.tl,.tr,.yg,.mp,.it,.gc,.mt,.big,.tx>.sec>h2,.tx blockquote,.tx .tw,.tq,.rt tr,.cl>div,.rl>div,.cal section,.nums,.bd,.wxc,.rw h3';
function split(h){if(h.dataset.sp||h.children.length&&!h.matches('.hi,.tq'))return;h.dataset.sp=1;var i=0;[].slice.call(h.childNodes).forEach(function(n){if(n.nodeType!==3)return;var f=D.createDocumentFragment();n.data.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(D.createTextNode(' '));return}var s=el('span','wd',w);s.style.setProperty('--i',i++);f.appendChild(s)});h.replaceChild(f,n)})}
function count(e){var t=e.firstChild;if(!t||t.nodeType!==3)return;var full=t.data,m=full.match(/^(\D*)([\d,]+)(\.\d+)?$/);if(!m)return;var dp=m[3]?m[3].length-1:0,v=+(m[2].replace(/,/g,'')+(m[3]||'')),t0=null;e.setAttribute('aria-label',e.textContent);
  requestAnimationFrame(function f(n){t0=t0||n;var k=Math.min(1,(n-t0)/1100),x=v*(1-Math.pow(1-k,4));if(k<1){t.data=m[1]+(m[2].indexOf(',')>0?Number(x.toFixed(dp)).toLocaleString('ko-KR'):x.toFixed(dp));requestAnimationFrame(f)}else{t.data=full;e.removeAttribute('aria-label')}})}
function done(e){e.classList.remove('rv','in')}
function anim(root){if(!move)return;if(!io)io=new IntersectionObserver(function(l){l.forEach(function(x){if(!x.isIntersecting)return;var e=x.target;io.unobserve(e);e.classList.add('in');if(e.matches('.big'))count(e);setTimeout(function(){done(e)},e.matches('.fg,.yg,.mp')?6500:3200)})},{rootMargin:'0px 0px -9% 0px'});
  var fold=innerHeight*.96;$$(MO,root).forEach(function(e){if(e.getBoundingClientRect().top<fold&&root===D)return;if(e.matches('.wx'))return;var h=e.matches('.head')?$('h2',e):e.matches('.tq')?e:null;if(h)split(h);e.classList.add('rv');io.observe(e)});
  $$('.grid,.gs',root).forEach(function(g){[].forEach.call(g.children,function(c,i){c.style.setProperty('--d',(i%5)*.07+'s')})});$$('.mp .pin,.yp',root).forEach(function(p,i){p.style.setProperty('--d',(i*.022).toFixed(2)+'s')});$$('.tl li,.bars .br',root).forEach(function(p){p.style.setProperty('--d',[].indexOf.call(p.parentNode.children,p)*.12+'s')})}
addEventListener('beforeprint',function(){$$('.rv').forEach(done)});
window.WWU={$:$,$$:$$,el:el,store:store,by:by,toast:toast,anim:anim,jo:function(w,a,b){var c=w.charCodeAt(w.length-1);return w+((c-0xac00)%28?a:b)}};
anim(D);

/* reader: 글자 크기 · 줄 간격 · 글꼴 · 화면 · 자동으로 내리기 · 쪽 넘김 · 책갈피 · 읽던 자리 */
var rd=$('#reader');if(rd){
  var J=function(k,d){try{var v=JSON.parse(store.get(k)||'null');return v&&typeof v==='object'?v:d}catch(e){return d}},put=function(k,v){store.set(k,JSON.stringify(v))};
  var set=J('ww-read',{f:0,l:1,s:'sans',v:3}),FS=[.88,1,1.12,1.25,1.4,1.6,1.85,2.1],FN=['작게','보통','조금 크게','크게','더 크게','아주 크게','가장 크게','한껏 크게'],tx=$('.tx'),blk=$$('.tx .sec>h2,.tx .sb>*'),rb=$('#rbtn'),bar=$('.prog i'),ab=$('.abar'),tb2=$('.tbar'),root=D.scrollingElement||R;
  var headH=function(){return R.classList.contains('turn')?0:61};
  function jump(y){var o=R.style.scrollBehavior;R.style.scrollBehavior='auto';scrollTo(0,y);R.style.scrollBehavior=o}
  // 자리는 몇째 덩이의 어디쯤인지로 적는다. 글자 크기를 바꿔도 같은 문장으로 돌아온다
  function where(){var h=headH()+6;for(var i=0;i<blk.length;i++){var r=blk[i].getBoundingClientRect();if(!r.height)continue;if(r.bottom>h)return{i:i,o:+Math.max(0,Math.min(1,(h-r.top)/r.height)).toFixed(3)}}return{i:blk.length-1,o:1}}
  function goTo(w){var b=blk[Math.min(w.i,blk.length-1)];if(!b)return;var s=b.closest('.sb');if(s&&s.hidden)fold($('.fold',s.parentNode),true);var r=b.getBoundingClientRect();jump(r.top+scrollY+r.height*w.o-headH()-6)}
  function pct(){var a=tx.getBoundingClientRect(),n=$('.notes').getBoundingClientRect(),len=n.top-a.top-innerHeight+headH()+60;return Math.round(Math.max(0,Math.min(1,(headH()-a.top)/Math.max(1,len)))*100)}
  function apply(){R.style.setProperty('--k',FS[set.f+1]||1);R.style.setProperty('--lh',[1.65,1.9,2.25][set.l]||1.9);R.dataset.rf=set.s;$('#fsz').textContent=FN[set.f+1];$('[data-f="-1"]').disabled=set.f<=-1;$('[data-f="1"]').disabled=set.f>=FS.length-2;
    var p=R.dataset.paper||R.dataset.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'),c={l:String(set.l),s:set.s,p:p};$$('.sg',rd).forEach(function(g){$$('button',g).forEach(function(b){b.setAttribute('aria-pressed',b.value===c[g.dataset.k])})})}
  function change(f){var w=where(),read=pct()>0;f();apply();put('ww-read',set);if(read)goTo(w)}
  $$('[data-f]').forEach(function(b){b.addEventListener('click',function(){change(function(){set.f=Math.max(-1,Math.min(FS.length-2,set.f+ +b.dataset.f))})})});
  $$('.sg button',rd).forEach(function(b){b.addEventListener('click',function(){var k=b.parentNode.dataset.k;if(k==='p'){setPaper(b.value);apply();return}change(function(){set[k]=k==='l'?+b.value:b.value})})});
  function open(o){rd.hidden=!o;rb.setAttribute('aria-expanded',o);R.classList.toggle('ro',o);if(o){marks();$('button',rd).focus({preventScroll:true})}}
  rb.addEventListener('click',function(){stopAuto();open(rd.hidden)});$('[data-rclose]').addEventListener('click',function(){open(false);rb.focus({preventScroll:true})});
  D.addEventListener('keydown',function(e){if(e.key==='Escape'){if(!rd.hidden){open(false);rb.focus({preventScroll:true})}else if(auto)stopAuto();else if(R.classList.contains('turn'))turn(false)}});
  /* auto scroll */
  var auto=false,paused=false,raf,py,pt,lock=null;
  function wake(on){try{if(on&&navigator.wakeLock&&!lock)navigator.wakeLock.request('screen').then(function(l){lock=l;l.addEventListener('release',function(){lock=null});if(!auto)l.release()},function(){});else if(!on&&lock)lock.release()}catch(e){}}
  function step(n){if(!auto||paused)return;var dt=Math.min(80,n-pt);pt=n;if(Math.abs(scrollY-py)>3)py=scrollY;py+=dt/1000*(8+set.v*8)*(FS[set.f+1]||1);scrollTo(0,py);if(scrollY+innerHeight>=root.scrollHeight-2){stopAuto();return}raf=requestAnimationFrame(step)}
  function play(){paused=false;py=scrollY;pt=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(step);ui()}
  function ui(){$('[data-a="play"] span',ab).textContent=paused?'이어서':'멈춤';$('output',ab).textContent=set.v}
  function startAuto(){open(false);turn(false);auto=true;ab.hidden=false;R.classList.add('au');R.style.scrollBehavior='auto';wake(true);if(tx.getBoundingClientRect().top>innerHeight*.5)jump(tx.getBoundingClientRect().top+scrollY-headH()-16);play()}
  function stopAuto(){if(!auto)return;auto=false;cancelAnimationFrame(raf);ab.hidden=true;R.classList.remove('au');R.style.scrollBehavior='';wake(false)}
  $('[data-auto]').addEventListener('click',startAuto);
  ab.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var a=b.dataset.a;if(a==='off')stopAuto();else if(a==='play'){if(paused)play();else{paused=true;ui()}}else{set.v=Math.max(1,Math.min(9,set.v+(a==='fast'?1:-1)));put('ww-read',set);ui()}});
  /* page turning: 전자책 단말기를 위해 움직임 없이 한 쪽씩 */
  function turn(o){if(o===R.classList.contains('turn'))return;var w=where();stopAuto();R.classList.toggle('turn',o);tb2.hidden=!o;$('[data-turn]').setAttribute('aria-pressed',o);set.t=o;put('ww-read',set);if(o)open(false);goTo(pct()>0||w.i>0?w:{i:0,o:0});page()}
  function page(){if(tb2.hidden)return;var st=stepH();$('output',tb2).textContent=(Math.round((scrollY)/st)+1)+' / '+Math.max(1,Math.ceil((root.scrollHeight-innerHeight)/st)+1)}
  function stepH(){return Math.max(120,innerHeight-tb2.offsetHeight-Math.round(parseFloat(getComputedStyle(tx).fontSize)*2.4))}
  function flip(d){hide();jump(scrollY+d*stepH());page()}
  $('[data-turn]').addEventListener('click',function(){turn(!R.classList.contains('turn'))});
  tb2.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var a=b.dataset.t;a==='prev'?flip(-1):a==='next'?flip(1):a==='set'?open(rd.hidden):turn(false)});
  D.addEventListener('click',function(e){if(e.target.closest('a,button,input,select,summary,.pop,#reader,.abar,.tbar,dialog'))return;if(String(getSelection()))return;
    if(auto){if(paused)play();else{paused=true;ui()}return}
    if(R.classList.contains('turn')&&pop.hidden&&rd.hidden)flip(e.clientX<innerWidth/3?-1:1)});
  D.addEventListener('keydown',function(e){if(/INPUT|TEXTAREA|SELECT/.test(D.activeElement.tagName)||e.ctrlKey||e.metaKey||e.altKey||dlg.open)return;
    if(auto&&e.key===' '&&D.activeElement===D.body){e.preventDefault();if(paused)play();else{paused=true;ui()}return}
    if(!R.classList.contains('turn')||!rd.hidden)return;var on=D.activeElement!==D.body;if(e.key==='ArrowRight'||e.key==='PageDown'||(e.key===' '&&!on&&!e.shiftKey)){e.preventDefault();flip(1)}else if(e.key==='ArrowLeft'||e.key==='PageUp'||(e.key===' '&&!on)){e.preventDefault();flip(-1)}});
  /* marks */
  var mk=J('ww-marks',{}),pos=J('ww-pos',{});
  function marks(){var u=$('.ml',rd),l=mk[here]||[];u.textContent='';l.forEach(function(m,i){var li=el('li'),a=el('button','mg',m.x),x=el('button','mx','지우기');a.type=x.type='button';x.setAttribute('aria-label','책갈피 지우기: '+m.x);a.addEventListener('click',function(){open(false);goTo(m)});x.addEventListener('click',function(){l.splice(i,1);if(l.length)mk[here]=l;else delete mk[here];put('ww-marks',mk);marks()});li.appendChild(a);li.appendChild(x);u.appendChild(li)})}
  $('[data-mark]').addEventListener('click',function(){var w=where(),t=(blk[w.i].textContent||'').replace(/\[\d+\]/g,'').replace(/\s+/g,' ').trim(),c=Math.floor(t.length*w.o),s=t.slice(c?t.indexOf(' ',c)+1:0).slice(0,34);w.x=s||t.slice(0,34)||D.title;var l=(mk[here]||[]).filter(function(m){return m.i!==w.i||Math.abs(m.o-w.o)>.05});l.push(w);l.sort(function(a,b){return a.i-b.i||a.o-b.o});mk[here]=l.slice(0,30);put('ww-marks',mk);marks();toast('여기에 책갈피를 꽂았습니다')});
  var go1=$('#goon'),old=pos[here];if(old&&old.p>=3&&old.p<96){go1.hidden=false;$('span',go1).textContent='이어서 읽기 '+old.p+'%';go1.addEventListener('click',function(){goTo(old)})}
  var st0;function track(){var p=pct();bar.style.transform='scaleX('+p/100+')';clearTimeout(st0);st0=setTimeout(function(){page();if(p>=3){var w=where();pos[here]={i:w.i,o:w.o,p:p,t:Date.now()};put('ww-pos',pos)}},400)}
  addEventListener('scroll',track,{passive:true});addEventListener('resize',page);
  // 정보 상자가 단추 자리에 와 있는 동안은 단추를 감춘다(글자를 가린다)
  var fx=$('aside.fx');if(fx&&'IntersectionObserver'in window)new IntersectionObserver(function(e){rb.classList.toggle('off',e[0].isIntersecting)},{rootMargin:'-88% 0px 0px 0px'}).observe(fx);
  apply();if(set.t){set.t=false;turn(true)}
  if(location.hash==='#go'&&old)goTo(old);else{var mm=location.hash.match(/^#mark(\d+)$/);if(mm&&mk[here]&&mk[here][mm[1]])goTo(mk[here][mm[1]])}
  track()}
})();
