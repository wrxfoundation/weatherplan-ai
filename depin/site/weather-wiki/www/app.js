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
  R.dataset.theme=dark?'light':'dark';store.set('ww-theme',R.dataset.theme)});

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
W.items.forEach(function(x){x.lt=x.t.toLowerCase();x.ln=x.n.join('\n').toLowerCase();x.lg=(x.g.join(' ')+' '+W.cats[x.c]+' '+W.regs[x.r]+' '+x.p).toLowerCase();x.lk=x.k.toLowerCase();x.ch=cho([x.t].concat(x.n).join('|'))});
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
$$('.fn a,.wl,.pin[data-d]').forEach(function(a){var fn=!!a.dataset.n,pin=a.classList.contains('pin');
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

/* calendar: mark today */
var cal=$('.cal');if(cal){var sec=$('[data-m="'+M+'"]',cal);sec.classList.add('cur');$('.mnav a[href="#m'+M+'"]').classList.add('on');
  var lis=$$('li',sec),mark=el('span','nowl','오늘 '+M+'월 '+Dd+'일'),after=null;lis.forEach(function(li){var k=li.dataset.md.split('-');if(+k[1]===Dd)li.classList.add('on');if(+k[1]<Dd)after=li});
  if(!lis.some(function(l){return l.classList.contains('on')})){var ml=el('li');ml.appendChild(mark);var u=$('ul',sec);if(u)u.insertBefore(ml,after?after.nextSibling:u.firstChild)}}

/* all documents */
var vp=$('#vpic');if(vp){
  var cat='all',tag='',reg=$('#reg'),qi=$('#q'),its=$$('.it',vp),lis2=$$('.abc li'),none=$('.none'),cnt=$('#cnt'),box=$('.dl'),tg=$('.tagon');
  filter=function(){var w=words(qi.value),k=0,ok={};W.items.forEach(function(x){ok[x.s]=(cat==='all'||(cat==='saved'?saved.indexOf(x.s)>=0:x.c===cat))&&(!reg.value||x.r===reg.value)&&(!tag||x.g.indexOf(tag)>=0)&&w.every(function(t){return score(x,t)>0});if(ok[x.s])k++});
    its.concat(lis2).forEach(function(e){e.hidden=!ok[e.dataset.s]});$$('.abc section').forEach(function(s){s.hidden=!$$('li',s).some(function(l){return!l.hidden})});
    none.hidden=k>0;none.textContent=cat==='saved'&&!saved.length?'저장한 문서가 없습니다. 그림 위의 책갈피를 누르면 여기에 모입니다.':'찾는 문서가 없습니다. 조건을 줄이거나 다른 낱말로 찾아보세요.';cnt.textContent=k+'개';
    tg.hidden=!tag;tg.textContent='';if(tag){tg.appendChild(D.createTextNode('분류 「'+tag+'」만 보고 있습니다.'));var b=el('button','','모두 보기');b.type='button';b.onclick=function(){tag='';filter()};tg.appendChild(b)}};
  var chips=$$('.chips button');function pick(v2){cat=v2;chips.forEach(function(c){c.setAttribute('aria-pressed',c.value===v2)})}
  chips.forEach(function(b){b.addEventListener('click',function(){pick(b.value);filter()})});
  reg.addEventListener('change',filter);qi.addEventListener('input',function(){filter();loadText(filter)});
  var vw=$$('.view button');function view(x){box.classList.toggle('abcv',x==='abc');vw.forEach(function(b){b.setAttribute('aria-pressed',b.value===x)})}
  vw.forEach(function(b){b.addEventListener('click',function(){view(b.value);store.set('ww-view',b.value)})});if(store.get('ww-view')==='abc')view('abc');
  var ps=new URLSearchParams(qs);if(W.cats[ps.get('c')])pick(ps.get('c'));if(W.regs[ps.get('r')])reg.value=ps.get('r');tag=ps.get('t')||'';if(ps.get('q')){qi.value=ps.get('q');loadText(filter)}
  filter()}
paint();
})();
