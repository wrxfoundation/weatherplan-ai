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

/* saved documents: this browser only */
var saved=[],filter=null;try{saved=JSON.parse(store.get('ww-saved')||'[]')}catch(e){}
saved=Array.isArray(saved)?saved.filter(function(s){return by[s]}):[];
function paint(){$$('[data-save]').forEach(function(b){var on=saved.indexOf(b.dataset.save)>=0;b.setAttribute('aria-pressed',on);var t=$('.t',b);if(t)t.textContent=on?'저장함':'저장'});
  var c=$('#nsaved');if(c)c.textContent=saved.length?' '+saved.length:''}
$$('[data-save]').forEach(function(b){b.addEventListener('click',function(){var s=b.dataset.save,i=saved.indexOf(s);
  if(i<0){saved.push(s);toast('이 브라우저에 저장했습니다')}else{saved.splice(i,1);toast('저장을 지웠습니다')}
  store.set('ww-saved',JSON.stringify(saved));paint();filter&&filter()})});

/* 이 글 추천: 서버가 없는 동안은 누른 표시만 이 브라우저에 남는다. 세는 자료가 없으니 숫자는 보이지 않는다 */
var liked=[];try{liked=JSON.parse(store.get('ww-liked')||'[]')}catch(e){}if(!Array.isArray(liked))liked=[];
$$('[data-like]').forEach(function(b){var s=b.dataset.like,show=function(){var on=liked.indexOf(s)>=0;b.setAttribute('aria-pressed',on);$('.t',b).textContent=on?'추천함':'이 글 추천'};show();
  b.addEventListener('click',function(){var i=liked.indexOf(s);i<0?liked.push(s):liked.splice(i,1);store.set('ww-liked',JSON.stringify(liked));show();toast(i<0?'이 글을 추천했습니다':'추천을 거뒀습니다')})});

/* 랜덤 읽기: 지금 글과 최근에 이렇게 연 마흔 편은 빼고 고른다 */
$$('[data-random]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var r=[];try{r=JSON.parse(store.get('ww-rand')||'[]')}catch(x){}if(!Array.isArray(r))r=[];
  var l=W.items.filter(function(x){return x.s!==here&&r.indexOf(x.s)<0});if(!l.length)l=W.items;var x=l[Math.floor(Math.random()*l.length)];store.set('ww-rand',JSON.stringify(r.concat(x.s).slice(-40)));location.href=x.h})});
var sh=$('#share');sh&&sh.addEventListener('click',function(){var u=location.href.split(/[?#]/)[0];
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:D.title,url:u}).catch(function(){});return}
  (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){toast('주소를 복사했습니다')},function(){toast('주소를 복사하지 못했습니다. 주소창에서 복사해 주세요')})});

var ct=$('[data-cite]');ct&&ct.addEventListener('click',function(){(navigator.clipboard?navigator.clipboard.writeText($('.cite .ct').textContent):Promise.reject()).then(function(){toast('인용 문구를 복사했습니다')},function(){toast('복사하지 못했습니다. 문구를 직접 골라 복사해 주세요')})});

/* search: title > names > initials > tags > hook > body */
var CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
function cho(s){return s.replace(/[가-힣]/g,function(c){return CHO[Math.floor((c.charCodeAt(0)-0xac00)/588)]}).replace(/\s/g,'')}
W.items.forEach(function(x){x.lt=x.t.toLowerCase();x.ln=x.n.join('\n').toLowerCase();x.lg=(x.g.join(' ')+' '+x.e.map(function(g){return W.genres[g]}).join(' ')+' '+(W.works[x.w]||'')+' '+W.cats[x.c]+' '+W.cats[x.c.split('.')[0]]+' '+W.regs[x.r]+' '+x.p).toLowerCase();x.lk=x.k.toLowerCase();x.ch=cho([x.t].concat(x.n).join('|'))});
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
$$('.fn a,.wl,.pin[data-d]').forEach(function(a){var fn=!!a.dataset.n,pin=/^pin\b/.test(a.className);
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
// 되풀이 영상: 화면에 들어왔을 때만 받아 튼다. 데이터 아끼기나 움직임 줄이기면 그림 그대로
$$('.lv').forEach(function(box){
  var v=$('video',box),vb=$('.vbtn',box),want=!matchMedia('(prefers-reduced-motion:reduce)').matches&&!(navigator.connection&&navigator.connection.saveData)&&R.dataset.paper!=='ink';
  var go=function(){if(!v.src)v.src=innerWidth*Math.min(devicePixelRatio||1,2)>1300?v.dataset.l:v.dataset.s;var p=v.play();p&&p.catch(function(){vl(true)})};
  var vl=function(paused){vb.setAttribute('aria-pressed',paused);vb.setAttribute('aria-label',paused?'배경 영상 재생':'배경 영상 멈춤')};
  v.addEventListener('playing',function(){v.classList.add('on')});
  vb.hidden=false;vl(!want);
  vb.addEventListener('click',function(){want=v.paused;vl(!want);want?go():v.pause()});
  if('IntersectionObserver'in window)new IntersectionObserver(function(e){if(!want)return;e[0].isIntersecting?go():v.pause()}).observe(box);else if(want)go()});
if($('.top0')){
  var mw=$('.mw'),kr=$('.pin.many');if(mw&&kr&&mw.scrollWidth>mw.clientWidth)mw.scrollLeft=kr.offsetLeft-mw.clientWidth*.62;
  // the day closest to today
  var best=W.days.map(function(d){return{d:d,g:gap(d[0],d[1])}}).sort(function(a,b){return Math.abs(a.g)-Math.abs(b.g)||b.g-a.g||b.d[2]-a.d[2]})[0],d=best.d,g=best.g,T=$('.today'),it;
  // 같은 날 일이 여럿이면 꼭 백 년 · 쉰 해가 되는 일을, 아니면 해마다 차례로 하나를 앞에 둔다(「오늘, 그날의 날씨」의 thatday.js main 과 같은 차례)
  (function(){var l=W.days.filter(function(x){return x[0]===d[0]&&x[1]===d[1]}),h=l.filter(function(x){return!x[5]}),a,Y=n.getFullYear();if(!h.length)h=l;[100,50].some(function(k){return a=h.filter(function(x){var q=Y-x[2];return x[2]>0&&q>0&&q%k===0})[0]});d=a||h[(Y+d[1])%h.length]})();it=by[d[4]];
  var yr=function(y){return y<0?'기원전 '+-y:y||''};
  $('.when',T).textContent=g===0?'오늘, '+M+'월 '+Dd+'일'+(d[2]&&d[2]<n.getFullYear()?' · '+(n.getFullYear()-d[2]-(d[2]<0?1:0)).toLocaleString('ko-KR')+'년 전':''):d[0]+'월 '+d[1]+'일 · 오늘에서 '+Math.abs(g)+'일 '+(g>0?'뒤':'전');
  if(it.t.indexOf(d[3])<0)$('.ev0',T).textContent=(d[2]?yr(d[2])+'년, ':'')+d[3];
  if(it.s!==T.dataset.s){var im=$('img',T);im.src=it.i+'-1600.webp';im.srcset=it.i+'-800.webp 800w, '+it.i+'-1600.webp 1600w';im.alt=it.a;
    $('.pic',T).href=it.h;$('h2 a',T).href=it.h;$('h2 a',T).textContent=it.t;$('.lead',T).textContent=it.k}
  // 위의 아홉 편에 오늘 이야기가 들어 있으면 그 자리를 다른 이야기로 바꾼다
  var sg=$('#stories .grid'),du=$('[data-s="'+it.s+'"]:not(.spare)',sg),sp=$('.spare',sg);if(du&&sp){sp.hidden=false;sg.replaceChild(sp,du)}
  var ul=$('.mon ul'),lm=W.days.filter(function(x){return x[0]===M});ul.textContent='';
  if(!lm.length)lm=W.days.filter(function(x){return Math.abs(gap(x[0],x[1]))<31});
  lm.map(function(x){return[Math.abs(gap(x[0],x[1])),x]}).sort(function(a,b){return a[0]-b[0]}).slice(0,6).map(function(x){return x[1]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]}).forEach(function(x){var li=el('li'),a=el('a');a.href=by[x[4]].h;a.appendChild(el('b','',x[0]+'.'+x[1]));a.appendChild(el('span','',x[3]));a.appendChild(el('small','',yr(x[2])));if(x[0]===M&&x[1]===Dd)li.className='on';li.appendChild(a);ul.appendChild(li)})
}

/* 좁은 화면의 아래 메뉴: 내려 읽는 동안 비켜 있다가 올리면 나온다 */
(function(){var y=scrollY;addEventListener('scroll',function(){var n=scrollY;if(Math.abs(n-y)<8)return;R.classList.toggle('nd',n>y&&n>160&&innerHeight+n<R.scrollHeight-40);y=n},{passive:true})})();

/* calendar: mark today */
var cal=$('.cal');if(cal){var sec=$('[data-m="'+M+'"]',cal);sec.classList.add('cur');var ma=$('.mnav a[href="#m'+M+'"]'),mb0=ma.parentNode;ma.classList.add('on');mb0.scrollLeft=ma.offsetLeft-mb0.clientWidth/2;
  var lis=$$('li',sec),mark=el('span','nowl','오늘 '+M+'월 '+Dd+'일'),after=null;lis.forEach(function(li){var k=li.dataset.md.split('-');if(+k[1]===Dd){li.classList.add('on');if(!$('#now'))li.id='now'}if(+k[1]<Dd)after=li});
  if(!lis.some(function(l){return l.classList.contains('on')})){var ml=el('li');ml.id='now';ml.appendChild(mark);var u=$('ul',sec);if(u)u.insertBefore(ml,after?after.nextSibling:u.firstChild)}
  var tn=$('#tonow');if(tn&&$('#now')){tn.textContent='오늘 '+M+'월 '+Dd+'일로 가기';tn.hidden=false}}

// 태그 지도: 고른 태그와 가까운 태그를 선으로 잇는다. pick(태그 또는 '')은 쪽마다 할 일
function tagMap(box,pick){var as=$$('a',box),cur='';
  function draw(t){as.forEach(function(a){a.classList.remove('on','nr')});box.classList.toggle('sel',!!t);var a=as.filter(function(x){return x.dataset.t===t})[0];if(!a)return;a.classList.add('on');a.dataset.n.split(' ').forEach(function(i){if(i&&as[i])as[i].classList.add('nr')})}
  function set(t){cur=t;as.forEach(function(a){a.dataset.t===t?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});draw(t)}
  as.forEach(function(a){a.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();pick(cur===a.dataset.t?'':a.dataset.t)});
    a.addEventListener('mouseenter',function(){draw(a.dataset.t)});a.addEventListener('focus',function(){draw(a.dataset.t)})});
  box.addEventListener('mouseleave',function(){draw(cur)});box.addEventListener('focusout',function(){draw(cur)});return set}
function tagNote(tg,t,msg,clear,more){tg.hidden=!t;tg.textContent='';if(!t)return;tg.appendChild(D.createTextNode(msg));var b=el('button','','모두 보기');b.type='button';b.onclick=clear;tg.appendChild(b);if(more){var a=el('a','',more[0]);a.href=more[1];tg.appendChild(a)}}

/* calendar: topics */
if(cal){var cset=tagMap($('.ctg .tg0'),function cpick(t){cset(t);var k=0;$$('section',cal).forEach(function(s){var m=0;$$('li[data-s]',s).forEach(function(li){var ok=!t||by[li.dataset.s].g.indexOf(t)>=0;li.hidden=!ok;if(ok)m++});$$('.nowl',s).forEach(function(x){x.parentNode.hidden=!!t});s.hidden=!!t&&!m;k+=m});
    var all=W.items.filter(function(x){return x.g.indexOf(t)>=0}).length,ln=$('.ctg [data-t="'+(window.CSS&&CSS.escape?CSS.escape(t):t)+'"]');tagNote($('.ctg .tagon'),t,k?'「'+t+'」 이야기가 있는 날 '+k+'번. ':'「'+t+'」 글에는 날짜가 적힌 이야기가 없습니다. ',function(){cpick('')},t&&ln?['문서 '+all+'편 보기',ln.href]:null)})}

/* 그림 위 유리 글판: 브라우저의 뒤 흐림(backdrop-filter)은 판이 화면 끝에 걸릴 때마다 다시 셈해 색이 튄다. 판 뒤의 그림을 한 번만 흐려 바탕으로 굳혀 둔다 */
(function(){if(R.dataset.paper||!window.ResizeObserver)return;
  function box(im){var a=im.getBoundingClientRect(),w=im.naturalWidth,h=im.naturalHeight,k=Math.max(a.width/w,a.height/h),p=getComputedStyle(im).objectPosition.split(' ').map(function(v){return parseFloat(v)/100});return[a.left+(a.width-w*k)*p[0],a.top+(a.height-h*k)*p[1],w*k,h*k]}
  function frost(p,im){if(!im.complete||im.naturalWidth<8||!p.offsetWidth)return;var r=p.getBoundingClientRect(),b=box(im),q=14,m=2,w=Math.max(4,Math.round(r.width/q)),h=Math.max(3,Math.round(r.height/q)),c=D.createElement('canvas'),x=c.getContext('2d'),d=D.createElement('canvas'),y=d.getContext('2d'),fx=w/r.width,fy=h/r.height;
    c.width=w+m*2;c.height=h+m*2;d.width=w*4;d.height=h*4;x.imageSmoothingQuality=y.imageSmoothingQuality='high';
    try{x.drawImage(im,(b[0]-r.left)*fx+m,(b[1]-r.top)*fy+m,b[2]*fx,b[3]*fy);for(var i=0;i<3;i++){x.globalAlpha=.25;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(o){x.drawImage(c,o[0],o[1])})}
      y.drawImage(c,m,m,w,h,0,0,d.width,d.height);p.style.setProperty('--fr','url('+d.toDataURL('image/jpeg',.9)+')');p.classList.add('frz')}catch(e){}}
  var ps=$$('.cband .wrap,.kp,.gk').map(function(p){var b=p.closest('.cband,.pic,.simb a'),im=b&&$('img',b);return im?[p,im]:0}).filter(Boolean),t,ro=new ResizeObserver(function(){clearTimeout(t);t=setTimeout(function(){ps.forEach(function(a){frost(a[0],a[1])})},60)});
  ps.forEach(function(a){ro.observe(a[0]);a[1].addEventListener('load',function(){frost(a[0],a[1])});frost(a[0],a[1])})})();

/* treemap: 다 들어가지 않는 제목은 초점도 받지 않게 감춘다 */
(function(){var us=$$('.tm0 ul');if(!us.length)return;function fit(){us.forEach(function(u){var w=u.clientWidth,h=u.clientHeight,n=0;[].forEach.call(u.children,function(l){var x=h<33||l.offsetLeft-u.offsetLeft>=w-4||l.offsetTop-u.offsetTop+l.offsetHeight>h+3;l.style.visibility=x?'hidden':'';if(!x)n++});u.classList.toggle('no',!n)})}fit();addEventListener('resize',fit);D.fonts&&D.fonts.ready.then(fit)})();

/* 그림 카드 하나 */
function mini(x,k){var a=el('article','it'),p=el('span','pic'),g=el('img'),t=el('h3'),u=el('a','',x.t),kk=el('div','k');g.src=x.i+'-800.webp';g.alt=x.a;g.width=1600;g.height=1200;g.loading='lazy';g.decoding='async';p.appendChild(g);u.href=x.h;t.appendChild(u);a.appendChild(p);var ks=el('span'),kp=k.split(' · ');if(kp[1]){ks.appendChild(el('span','g0',kp[0]));ks.appendChild(D.createTextNode(' · '+kp.slice(1).join(' · ')))}else ks.textContent=k;kk.appendChild(ks);kk.appendChild(D.createTextNode(' '));kk.appendChild(el('span','',x.m+'분 읽기'));a.appendChild(kk);a.appendChild(t);a.appendChild(el('p','',x.k));return a}

/* 골라 보기: 넷을 무작위로. 바로 위의 「처음 오셨다면」과 방금 나온 것은 뺀다 */
(function(){var s=$('.pick');if(!s)return;var g=$('[data-p=any]',s),nw=$('[data-p=new]',s),ag=$('[data-again]',s),seen=$$('#stories .it').map(function(e){return e.dataset.s}),last=[],odd=false;
  function deal(){var l=W.items.filter(function(x){return(odd?x.g.indexOf('황당한 실화')>=0:seen.indexOf(x.s)<0)&&last.indexOf(x.s)<0});last=[];g.textContent='';while(last.length<4&&l.length){var x=l.splice(Math.floor(Math.random()*l.length),1)[0];last.push(x.s);g.appendChild(mini(x,W.genres[x.e[0]]+' · '+W.regs[x.r]))}}
  ag.hidden=false;ag.addEventListener('click',deal);deal();
  $$('.view button',s).forEach(function(b){b.addEventListener('click',function(){var n=b.value==='new',o=b.value==='odd',ch=!n&&o!==odd;$$('.view button',s).forEach(function(q){q.setAttribute('aria-pressed',q===b)});g.hidden=n;nw.hidden=!n;ag.hidden=n;if(ch){odd=o;deal()}})})})();

/* 연도로 찾기: 막대를 누르면 그 시기의 글을 넷까지 편다. 처음에는 글이 가장 많은 때 */
(function(){var yo=$('.yo');if(!yo)return;var bs=$$('.yb'),gd=$('.grid',yo),h=$('h3',yo),more=$('.yh a',yo);
  function num(b){return+$('small',b).textContent}
  function open(b){var k=b.dataset.y,l=W.items.filter(function(x){return x.y===k}).sort(function(p,q){return p.yy-q.yy}),m=Math.min(4,l.length),nm=b.getAttribute('aria-label').split(' 문서 ')[0];
    bs.forEach(function(x){x===b?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current')});h.textContent=nm+' '+l.length+'편';more.textContent=nm+' 글 모두 보기';more.href=b.href;more.hidden=l.length<=m;gd.textContent='';
    for(var i=0;i<m;i++){var x=l[m<2?0:Math.round(i*(l.length-1)/(m-1))];gd.appendChild(mini(x,x.yy+'년'))}
    yo.hidden=false}
  bs.forEach(function(b){b.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();open(b)})});
  open(bs.reduce(function(p,q){return num(q)>=num(p)?q:p}))})();

/* all documents */
var vp=$('#vpic');if(vp){
  var sp='',sch=$$('.schips button'); // 기상 · 실외 · 실내
  var cat='all',gen='',gch=$$('.gchips:not(.subc) button'),tag='',reg=$('#reg'),era=$('#era'),qi=$('#q'),its=$$('.it',vp),lis2=$$('.abc li'),none=$('.none'),cnt=$('#cnt'),box=$('.dl'),tg=$('.tagon'),tset=null;
  filter=function(){var w=words(qi.value),k=0,ok={};W.items.forEach(function(x){ok[x.s]=(cat==='all'||(cat==='saved'?saved.indexOf(x.s)>=0:x.c===cat||x.c.split('.')[0]===cat))&&(!gen||x.e.indexOf(gen)>=0)&&(!sp||x.o===sp)&&(!reg.value||x.r===reg.value)&&(!era.value||x.y===era.value)&&(!tag||x.g.indexOf(tag)>=0)&&w.every(function(t){return score(x,t)>0});if(ok[x.s])k++});
    its.concat(lis2).forEach(function(e){e.hidden=!ok[e.dataset.s]});$$('.abc section').forEach(function(s){s.hidden=!$$('li',s).some(function(l){return!l.hidden})});
    none.hidden=k>0;none.textContent=cat==='saved'&&!saved.length?'저장한 문서가 없습니다. 그림 위의 책갈피를 누르면 여기에 모입니다.':'찾는 문서가 없습니다. 조건을 줄이거나 다른 낱말로 찾아보세요.';cnt.textContent=k+'개';
    tagNote(tg,tag,'「'+tag+'」 태그가 달린 글입니다. ',function(){tag='';filter()});tset&&tset(tag);
    // 고른 조건을 주소에 적어 둔다. 문서를 읽고 되돌아와도, 주소를 보내도 그대로 열린다
    var u=new URLSearchParams();if(cat!=='all')u.set('c',cat);if(gen)u.set('g',gen);if(sp)u.set('p',sp);if(reg.value)u.set('r',reg.value);if(era.value)u.set('y',era.value);if(tag)u.set('t',tag);if(qi.value.trim())u.set('q',qi.value.trim());u=u.toString();
    try{history.replaceState(null,'',location.pathname+(u?'?'+u:'')+location.hash)}catch(e){}};
  // 그림 보기는 스물네 편씩 끊어 보여 준다. 글을 읽고 되돌아오면 펼쳐 둔 만큼 그대로 연다. 자바스크립트가 없으면 모두 보인다
  var STEP=24,lim=STEP,key='',dm=$('.dmore'),db=$('button',dm),all0=filter;
  function cut(){var i=0;its.forEach(function(e){if(!e.hidden)i++;e.classList.toggle('cut',!e.hidden&&i>lim)});dm.hidden=i<=lim;db.textContent=Math.min(STEP,i-lim)+'편 더 보기 (남은 글 '+(i-lim)+'편)'}
  function now(){return $$('.tools [aria-pressed="true"]').filter(function(b){return!b.closest('.view')}).map(function(b){return b.value}).concat(reg.value,era.value,tag,qi.value.trim()).join('|')}
  filter=function(){all0();var k=now();if(key&&k!==key)lim=STEP;else if(!key&&kd&&kd[0]===k)lim=kd[1];key=k;cut()};
  db.addEventListener('click',function(){var n=its.filter(function(e){return!e.hidden})[lim];lim+=STEP;cut();var a=n&&$('a',n);if(a)a.focus({preventScroll:true});try{sessionStorage.setItem('ww-dl',JSON.stringify([key,lim]))}catch(e){}});
  var kd=null;try{var nt=performance.getEntriesByType('navigation')[0];if(nt&&nt.type!=='navigate')kd=JSON.parse(sessionStorage.getItem('ww-dl'))}catch(e){}
  tset=tagMap($('.tgw .tg0'),function(t){tag=t;filter()});
  var chips=$$('.chips button'),subs=$$('.subc');
  function pick(v2){cat=v2;var top=v2.split('.')[0];chips.forEach(function(c){c.setAttribute('aria-pressed',c.value===top)});subs.forEach(function(g){g.hidden=g.dataset.k!==top;$$('button',g).forEach(function(c){c.setAttribute('aria-pressed',c.value===v2)})})}
  subs.forEach(function(g){g.addEventListener('click',function(e){var b=e.target.closest('button');if(b){pick(cat===b.value?g.dataset.k:b.value);filter()}})});
  chips.forEach(function(b){b.addEventListener('click',function(){pick(b.value);filter()})});
  function pickG(g){gen=g;gch.forEach(function(c){c.setAttribute('aria-pressed',c.value===g)})}
  gch.forEach(function(b){b.addEventListener('click',function(){pickG(gen===b.value?'':b.value);filter()})});
  function pickS(g){sp=g;sch.forEach(function(c){c.setAttribute('aria-pressed',c.value===g)})}
  sch.forEach(function(b){b.addEventListener('click',function(){pickS(sp===b.value?'':b.value);filter()})});
  reg.addEventListener('change',filter);era.addEventListener('change',filter);qi.addEventListener('input',function(){filter();loadText(filter)});
  var vw=$$('.view button');function view(x){box.classList.toggle('abcv',x==='abc');box.classList.toggle('tagv',x==='tag');if(tset)tset(tag);vw.forEach(function(b){b.setAttribute('aria-pressed',b.value===x)})}
  vw.forEach(function(b){b.addEventListener('click',function(){view(b.value);store.set('ww-view',b.value)})});var v0=store.get('ww-view');if(v0==='abc'||v0==='tag')view(v0);
  var ps=new URLSearchParams(qs);var pc=ps.get('c');pc=W.cats[pc]?pc:W.old[pc]||pc;if(W.cats[pc]||pc==='saved')pick(pc);if(W.regs[ps.get('r')])reg.value=ps.get('r');if($$('option',era).some(function(o){return o.value===ps.get('y')}))era.value=ps.get('y');if(W.genres[ps.get('g')]){pickG(ps.get('g'));var go0=$('.gchips:not(.subc) [aria-pressed="true"]'),gb=go0&&go0.parentNode;if(gb)gb.scrollLeft=go0.offsetLeft-gb.offsetLeft-gb.clientWidth/2+go0.offsetWidth/2}if(W.works[ps.get('w')])pick('works.'+ps.get('w'));if(sch.some(function(c){return c.value===ps.get('p')}))pickS(ps.get('p'));tag=ps.get('t')||'';if(ps.get('q')){qi.value=ps.get('q');loadText(filter)}
  filter()}
paint();

/* home: my weather */
var mh=$('#mine h2 a');if(mh)try{var mr=JSON.parse(store.get('ww-myr')||'null');if(mr&&mr.g){mh.textContent='나에게 좋은 날씨는 '+mr.g;$('.mp0').textContent='나쁜 날씨는 '+mr.b+'입니다. 이 브라우저에 기억해 둔 결과입니다.';$('#mine .btn').lastChild.textContent='다시 보기'}}catch(e){}

/* motion: 화면 아래에 있는 것만 감췄다가 들어올 때 한 번 움직인다. 자바스크립트가 없거나 움직임 줄이기면 처음부터 다 보인다 */
var move=!matchMedia('(prefers-reduced-motion:reduce)').matches&&!matchMedia('(update:slow)').matches&&R.dataset.paper!=='ink'&&'IntersectionObserver'in window&&!!D.body.animate,io;
var MO='.fg,.bars,.tl,.tr,.yg,.mp,.big,.bd'; // 값이 자라는 그림에만. 글과 사진은 그대로 있다
function count(e){var t=e.firstChild;if(!t||t.nodeType!==3)return;var full=t.data,m=full.match(/^(\D*)([\d,]+)(\.\d+)?$/);if(!m)return;var dp=m[3]?m[3].length-1:0,v=+(m[2].replace(/,/g,'')+(m[3]||'')),t0=null;e.setAttribute('aria-label',e.textContent);
  requestAnimationFrame(function f(n){t0=t0||n;var k=Math.min(1,(n-t0)/1100),x=v*(1-Math.pow(1-k,4));if(k<1){t.data=m[1]+(m[2].indexOf(',')>0?Number(x.toFixed(dp)).toLocaleString('ko-KR'):x.toFixed(dp));requestAnimationFrame(f)}else{t.data=full;e.removeAttribute('aria-label')}})}
function done(e){e.classList.remove('rv','in')}
function anim(root){if(!move)return;if(!io)io=new IntersectionObserver(function(l){l.forEach(function(x){if(!x.isIntersecting)return;var e=x.target;io.unobserve(e);e.classList.add('in');if(e.matches('.big'))count(e);setTimeout(function(){done(e)},e.matches('.fg,.yg,.mp')?6500:3200)})},{rootMargin:'0px 0px -9% 0px'});
  var fold=innerHeight*.96;$$(MO,root).forEach(function(e){if(e.getBoundingClientRect().top<fold&&root===D)return;e.classList.add('rv');io.observe(e)});
  $$('.mp .pin',root).forEach(function(p,i){p.style.setProperty('--d',(i*.022).toFixed(2)+'s')});$$('.yb',root).forEach(function(p,i){p.style.setProperty('--d',(i*.022).toFixed(2)+'s')});$$('.tl li,.bars .br',root).forEach(function(p){p.style.setProperty('--d',[].indexOf.call(p.parentNode.children,p)*.12+'s')})}
addEventListener('beforeprint',function(){$$('.rv').forEach(done)});
window.WWU={$:$,$$:$$,el:el,store:store,by:by,toast:toast,anim:anim,fold:fold,hide:hide,jo:function(w,a,b){var c=w.charCodeAt(w.length-1);return w+((c-0xac00)%28?a:b)}};
// 맨 위로 단추
(function(){var b=el('button','totop'),on=false,t=0;b.type='button';b.setAttribute('aria-label','맨 위로');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 11.500l6-6 6 6"/></svg><span aria-hidden="true">TOP</span>';D.body.appendChild(b);
  var see=function(){t=0;var v=scrollY>innerHeight*.9;if(v!==on){on=v;b.classList.toggle('on',v)}};
  addEventListener('scroll',function(){if(!t)t=requestAnimationFrame(see)},{passive:true});see();
  b.addEventListener('click',function(){scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});var h=$('.top a');if(h)h.focus({preventScroll:true})})})();
anim(D);

/* 글 묶음 판: 지도의 숫자, 색인의 하위 소재가 함께 쓴다. 열두 편까지 펴고 나머지는 단추로 */
function sheet(box,title,items,close,sub){box.textContent='';var h=el('div','mh'),u=el('ul');h.appendChild(el('h3','',title));if(close){var b=el('button','btn line','닫기');b.type='button';b.addEventListener('click',close);h.appendChild(b)}
  items.forEach(function(x,i){var li=el('li'),t=el('a','',x.t);t.href=x.h;li.appendChild(t);li.appendChild(el('span','',sub(x)));li.hidden=items.length>14&&i>11;u.appendChild(li)});box.appendChild(h);box.appendChild(u);
  var hid=$$('li[hidden]',u);if(hid.length){var mb=el('button','btn line',hid.length+'편 더 보기');mb.type='button';mb.addEventListener('click',function(){hid.forEach(function(x){x.hidden=false});mb.remove();$('a',hid[0]).focus({preventScroll:true})});box.appendChild(mb)}}
function pickSlugs(m){return m.split(' ').map(function(s){return by[s]}).filter(Boolean)}
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth';

/* 지도에서 가까이 모인 글: 숫자를 누르면 지도 아래에 펼친다. 다시 누르거나 닫으면 접힌다 */
$$('.pin.cl').forEach(function(a){a.setAttribute('role','button');a.setAttribute('aria-expanded','false');
  var sec=a.closest('.maps'),box=$$('.mls',sec)[a.closest('.mk')?1:0];
  function shut(){$$('.pin.cl.on',sec).forEach(function(x){x.classList.remove('on');x.setAttribute('aria-expanded','false')});$$('.mls',sec).forEach(function(m){m.hidden=true})}
  a.addEventListener('keydown',function(e){if(e.key===' '){e.preventDefault();a.click()}});
  a.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();var was=a.classList.contains('on');shut();if(was)return;
    a.classList.add('on');a.setAttribute('aria-expanded','true');sheet(box,a.getAttribute('aria-label').replace(' 펼치기',''),pickSlugs(a.dataset.m),function(){shut();a.focus({preventScroll:true})},function(x){return x.p||W.regs[x.r]});box.hidden=false;box.scrollIntoView({block:'nearest',behavior:calm})})});

/* 색인: 하위 소재를 누르면 그 줄 바로 아래에 글이 펼쳐진다. 한 번에 하나만 연다 */
(function(){var as=$$('.ix td a[data-m]');if(!as.length)return;var row=null,cur=null;
  function shut(){if(row)row.remove();if(cur){cur.setAttribute('aria-expanded','false')}row=cur=null}
  as.forEach(function(a){a.setAttribute('role','button');a.setAttribute('aria-expanded','false');
    a.addEventListener('keydown',function(e){if(e.key===' '){e.preventDefault();a.click()}});
    a.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();var was=cur===a;shut();if(was)return;
      cur=a;a.setAttribute('aria-expanded','true');var tr=a.closest('tr'),td=el('td'),d=el('div','mls'),l=pickSlugs(a.dataset.m);row=el('tr','ixo');td.colSpan=tr.children.length;td.appendChild(d);row.appendChild(td);
      sheet(d,tr.dataset.t+' · '+$('span',a).textContent+' '+l.length+'편',l,function(){var c=cur;shut();c.focus({preventScroll:true})},function(x){return x.k});tr.after(row);row.scrollIntoView({block:'nearest',behavior:calm})})});
  var bar=$('.ixb');if(!bar)return;var vs=$$('.view button',bar),ts=$$('[data-ix]'),qx=$('input',bar),out=$('.ixr'),mode=store.get('ww-ix')==='sub'?'sub':'cat';$('.view',bar).hidden=$('.q',bar).hidden=false;
  function show(){var ws=words(qx.value);shut();vs.forEach(function(b){b.setAttribute('aria-pressed',b.value===mode)});ts.forEach(function(t){t.hidden=ws.length>0||t.dataset.ix!==mode});out.hidden=!ws.length;
    if(ws.length){var l=search(ws).filter(function(r){return r.s>=30*ws.length}).map(function(r){return r.x});if(l.length)sheet(out,'「'+qx.value.trim()+'」 '+l.length+'편',l,null,function(x){return x.k});else{out.textContent='';out.appendChild(el('p','','찾는 글이 없습니다. 다른 낱말이나 초성으로 찾아보세요.'))}}}
  vs.forEach(function(b){b.addEventListener('click',function(){mode=b.value;store.set('ww-ix',mode);qx.value='';show()})});qx.addEventListener('input',show);show()})();

/* 글을 열 때 기상현상 하나가 가운데에 잠깐 떴다 사라진다. video/op-*.mp4 는 위 절반이 색, 아래 절반이 비치는 정도라 배경이 없다.
   다음에 띄울 것을 미리 골라 받아 두고, 누르거나 굴리면 바로 물러난다. 움직임 줄이기 · 데이터 아끼기 · 전자책 화면에서는 나오지 않는다 */
(function(){var O=['sun','rain','snow','bolt','wind','twist','moon','hail','bow','bow2','aurora','halo','crystal','petal','cumulus','sunset','fog','typhoon','meteor','dew','icicle','wave','lens','dust','sunrain','rays','anvil','spout','irid','rime'],k=store.get('ww-op'),off=function(){R.classList.remove('op')};
  if(calm==='instant'||(navigator.connection&&navigator.connection.saveData)||R.dataset.paper==='ink')return off();
  function next(){var l=O.filter(function(x){return x!==k}),n=l[Math.floor(Math.random()*l.length)];fetch('video/op-'+n+'.mp4').then(function(r){if(r.ok)return r.blob()}).then(function(b){if(b)store.set('ww-op',n)}).catch(function(){})}
  function later(){setTimeout(next,600)}
  if(!D.body.classList.contains('dp')||location.hash){off();if(O.indexOf(k)<0)later();return}
  if(O.indexOf(k)<0)k=O[Math.floor(Math.random()*O.length)];
  var box=el('div','opn'),c=el('canvas'),v=el('video'),g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true}),on=true,late,stop=['pointerdown','keydown','wheel','touchmove'];c.width=c.height=640;box.setAttribute('aria-hidden','true');g&&g.viewport(0,0,640,640);
  function end(){if(!on)return;on=false;clearTimeout(late);off();box.classList.add('out');v.pause();setTimeout(function(){box.remove();v.removeAttribute('src')},260);stop.forEach(function(e){removeEventListener(e,end)});later()}
  if(!g)return end();
  var P=g.createProgram();function sh(t,x){var s=g.createShader(t);g.shaderSource(s,x);g.compileShader(s);g.attachShader(P,s)}
  sh(g.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}');
  sh(g.FRAGMENT_SHADER,'precision mediump float;varying vec2 u;uniform sampler2D t;void main(){float a=clamp((texture2D(t,vec2(u.x,.502+u.y*.496)).r-.02)/.96,0.,1.);vec3 c=texture2D(t,vec2(u.x,.002+u.y*.496)).rgb;gl_FragColor=vec4(min(c,vec3(a)),a);}');
  g.bindAttribLocation(P,0,'p');g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  g.bindTexture(g.TEXTURE_2D,g.createTexture());[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T].forEach(function(w){g.texParameteri(g.TEXTURE_2D,w,g.CLAMP_TO_EDGE)});g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
  function draw(){if(!on)return;if(v.readyState>1){g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,v);g.drawArrays(g.TRIANGLES,0,3);box.classList.add('go')}requestAnimationFrame(draw)}
  v.muted=true;v.playsInline=true;v.addEventListener('playing',function(){clearTimeout(late);draw()});v.addEventListener('ended',end);v.addEventListener('error',end);
  v.addEventListener('timeupdate',function(){if(v.currentTime>1.75)end()});late=setTimeout(end,1500);
  stop.forEach(function(e){addEventListener(e,end,{passive:true})});
  box.appendChild(c);D.body.appendChild(box);v.src='video/op-'+k+'.mp4';var pl=v.play();pl&&pl.catch(end)})();
// ── 기록 챕터: 지금 이 순간 · 특출난 기록 · 세계와 한국을 한 쪽에서 바꿔 본다. 칸 안의 자리(#lv-a 따위)로 들어와도 그 칸이 열린다
(function(){var S=[].slice.call(D.querySelectorAll('.chs')),B=[].slice.call(D.querySelectorAll('.chh .view button'));if(!B.length)return;
  function show(id){S.forEach(function(x){x.classList.toggle('on',x.id===id)});B.forEach(function(b){b.setAttribute('aria-pressed',b.value===id)});dispatchEvent(new Event('resize'))}
  B.forEach(function(b){b.addEventListener('click',function(){show(b.value);history.replaceState(null,'',location.pathname+location.search+'#'+b.value)})});
  function hash(){var e=D.getElementById(decodeURIComponent(location.hash.slice(1))),s=e&&e.closest('.chs');if(!s)return;if(!s.classList.contains('on'))show(s.id);(e===s?D.querySelector('.chh'):e).scrollIntoView({behavior:'instant'})}
  addEventListener('hashchange',hash);if(location.hash)hash()})();
})();
