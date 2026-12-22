(function(){
'use strict';
var D=document,R=D.documentElement,$=function(s,e){return(e||D).querySelector(s)},$$=function(s,e){return[].slice.call((e||D).querySelectorAll(s))};
var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
var W=JSON.parse($('#wiki').textContent),toastT;
function toast(t){var b=$('.toast');b.textContent=t;b.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){b.classList.remove('on')},1900)}
// today, or ?day=MM-DD to look at another day
var q=(location.search.match(/[?&]day=(\d\d)-(\d\d)/)||[]),n=new Date(),M=+q[1]||n.getMonth()+1,Dd=+q[2]||n.getDate();
var CUM=[0,31,59,90,120,151,181,212,243,273,304,334];
function doy(m,d){return CUM[m-1]+d}
function gap(m,d){var g=doy(m,d)-doy(M,Dd);if(g>182)g-=365;if(g<-182)g+=365;return g}
// position on a March-to-February year, each month one twelfth
function pos(m,d){return((m+9)%12+(d-1)/[31,29,31,30,31,30,31,31,30,31,30,31][m-1])/12*100}

/* theme */
var tb=$('#theme');tb&&tb.addEventListener('click',function(){
  var dark=R.dataset.theme?R.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
  R.dataset.theme=dark?'light':'dark';store.set('ww-theme',R.dataset.theme)});

/* saved articles: this browser only */
var saved=[];try{saved=JSON.parse(store.get('ww-saved')||'[]')}catch(e){}
if(!Array.isArray(saved))saved=[];
function paint(){$$('[data-save]').forEach(function(b){var on=saved.indexOf(b.dataset.save)>=0;b.setAttribute('aria-pressed',on);var t=$('.t',b);if(t)t.textContent=on?'저장함':'저장'});
  var c=$('#nsaved');if(c)c.textContent=saved.length?' '+saved.length:''}
$$('[data-save]').forEach(function(b){b.addEventListener('click',function(){var s=b.dataset.save,i=saved.indexOf(s);
  if(i<0){saved.push(s);toast('이 브라우저에 저장했습니다')}else{saved.splice(i,1);toast('저장을 지웠습니다')}
  store.set('ww-saved',JSON.stringify(saved));paint();filter&&filter()})});

/* random */
$$('[data-random]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var l=W.items.filter(function(x){return x.s!==W.here});location.href=l[Math.floor(Math.random()*l.length)].h})});

/* share */
var sh=$('#share');sh&&sh.addEventListener('click',function(){var u=location.href.split(/[?#]/)[0];
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:D.title,url:u}).catch(function(){});return}
  (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){toast('주소를 복사했습니다')},function(){toast('주소를 복사하지 못했습니다. 주소창에서 복사해 주세요')})});

var filter=null;
if($('.hero')){
  /* hero follows the season where the picture is cropped */
  R.style.setProperty('--season',Math.min(98,Math.max(4,pos(M,Dd)*1.05))+'%');
  var v=$('.hero video'),vb=$('.vbtn'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,save=navigator.connection&&navigator.connection.saveData,want=!calm&&!save;
  function load(){if(!v.src)v.src=innerWidth*Math.min(devicePixelRatio||1,2)>1300?v.dataset.l:v.dataset.s}
  function go(){load();var p=v.play();p&&p.catch(function(){vb.setAttribute('aria-pressed','true');vb.setAttribute('aria-label','배경 영상 재생')})}
  v.addEventListener('playing',function(){v.classList.add('on')});
  function lab(paused){vb.setAttribute('aria-pressed',paused);vb.setAttribute('aria-label',paused?'배경 영상 재생':'배경 영상 멈춤')}
  vb.hidden=false;lab(!want);if(want)go();
  vb.addEventListener('click',function(){want=v.paused;lab(!want);want?go():v.pause()});
  if('IntersectionObserver'in window)new IntersectionObserver(function(e){if(!want)return;e[0].isIntersecting?go():v.pause()}).observe($('.hero'));

  /* year strip */
  var now=$('.now');now.style.setProperty('--x',pos(M,Dd)+'%');$('b',now).textContent=(q[1]?'':'오늘 ')+M+'월 '+Dd+'일';now.hidden=false;
  var mb=$$('.months button'),ml=$('.mlist');
  function month(m){mb.forEach(function(b){b.setAttribute('aria-pressed',+b.value===m)});ml.textContent='';
    var l=W.days.filter(function(d){return d.m===m});
    if(!l.length){var p=D.createElement('p');p.textContent=m+'월에는 아직 글이 없습니다.';ml.appendChild(p)}
    l.forEach(function(d){var a=D.createElement('a'),b=D.createElement('b');a.href=d.h;b.textContent=d.m+'월 '+d.d+'일';a.appendChild(b);a.appendChild(D.createTextNode(d.t+(d.y?' ('+d.y+')':'')));ml.appendChild(a)})}
  mb.forEach(function(b){if(+b.value===M)b.classList.add('cur');b.addEventListener('click',function(){month(+b.value)})});month(M);

  /* the day closest to today */
  var best=W.days.map(function(d){return{d:d,g:gap(d.m,d.d)}}).sort(function(a,b){return Math.abs(a.g)-Math.abs(b.g)||b.g-a.g||b.d.y-a.d.y})[0],d=best.d,g=best.g;
  var T=$('.today'),it=W.items.filter(function(x){return x.s===d.s})[0];
  $('.when',T).textContent=g===0?'오늘, '+M+'월 '+Dd+'일'+(d.y&&d.y<n.getFullYear()?' · '+(n.getFullYear()-d.y)+'년 전':''):d.m+'월 '+d.d+'일 · 오늘에서 '+Math.abs(g)+'일 '+(g>0?'뒤':'전');
  if(it.s!==T.dataset.s){var im=$('img',T);im.src=it.i+'-1600.webp';im.srcset=it.i+'-800.webp 800w, '+it.i+'-1600.webp 1600w';im.alt=it.a;
    $$('a',T).forEach(function(a){a.href=it.h});$('h2 a',T).textContent=it.t;$('.lead',T).textContent=it.l}

  /* filter + search */
  var cat='all',qi=$('#q'),its=$$('.it'),none=$('.none'),cnt=$('#cnt');
  filter=function(){var w=qi.value.trim().toLowerCase().split(/\s+/).filter(Boolean),k=0;
    its.forEach(function(e){var x=W.items[+e.dataset.n],ok=(cat==='all'||(cat==='saved'?saved.indexOf(x.s)>=0:x.c===cat))&&w.every(function(t){return x.x.indexOf(t)>=0});e.hidden=!ok;if(ok)k++});
    none.hidden=k>0;none.textContent=cat==='saved'&&!w.length?'저장한 글이 없습니다. 글 사진의 책갈피를 누르면 여기에 모입니다.':'찾는 글이 없습니다. 다른 낱말로 찾아보세요.';
    cnt.textContent=k+'편'};
  $$('.chips button').forEach(function(b){b.addEventListener('click',function(){cat=b.value;$$('.chips button').forEach(function(c){c.setAttribute('aria-pressed',c===b)});filter()})});
  qi.addEventListener('input',filter);
  if(/[?&]c=(\w+)/.test(location.search)){var c0=$('.chips button[value="'+RegExp.$1+'"]');c0&&c0.click()}
}
paint();
})();
