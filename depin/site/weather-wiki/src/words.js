/* 날씨 단어 사전: 낱말 · 초성 · 고장말 찾기, 갈래 좁히기, 오늘의 낱말 */
(function(){
var R=document.getElementById('wd');if(!R)return;
var $=function(s){return R.querySelector(s)},A=function(s,r){return[].slice.call((r||R).querySelectorAll(s))};
var CH='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
function cho(s){return s.replace(/[가-힣]/g,function(c){return CH[Math.floor((c.charCodeAt(0)-0xac00)/588)]})}
function low(s){return s.toLowerCase().replace(/\s/g,'')}
var L=$('.wd-l'),Q=$('.wd-q'),C=$('.wd-c'),inp=$('input'),F=$('.wd-f'),nav=A('.wd-n a'),fk='';
var W=A('.wd-w').map(function(e,i){var w=e.querySelector('dt a').textContent,o=e.querySelector('dt i'),d=e.querySelector('ol,dd>p');
 return{e:e,i:i,p:e.parentNode,w:w,k:e.dataset.k,y:'y' in e.dataset,n:low(w),c:cho(low(w)),o:low(o?o.textContent:''),s:A('.wd-y td',e).map(function(t){return t.textContent}).join(', ').split(', ').filter(Boolean),d:low(d.textContent),t:d}});
['.wd-s','.wd-f'].forEach(function(s){$(s).hidden=false});
/* 머리 높이를 재어 찾기 칸이 그 아래에 붙게 한다 */
function top(){var h=document.querySelector('.top');R.style.setProperty('--wt',(h&&getComputedStyle(h).position==='sticky'?Math.round(h.getBoundingClientRect().height):0)+'px')}
top();addEventListener('resize',top);
var B=$('.wd-b'),hd=$('.wd-h');
function wt(){return parseFloat(R.style.getPropertyValue('--wt'))||0}
function stick(){B.classList.toggle('st',B.getBoundingClientRect().top<=wt()+1)}
stick();addEventListener('scroll',stick,{passive:true});
/* 찾기 시작하면 결과가 바로 보이도록 찾기 칸을 머리 아래로 올린다 */
function lift(f){var y=hd.getBoundingClientRect().bottom+scrollY+20-wt();if(scrollY>y||f&&innerWidth<=820&&scrollY<y)scrollTo({top:y,behavior:'instant'})}
function ok(x){return!fk||(fk==='y'?x.y:x.k===fk)}
/* 0 똑같음 · 1 앞이 같음 · 2 안에 있음 · 3 고장말 · 4 뜻에 있음 */
function rank(x,q,c){if(c)return x.c===q?0:x.c.indexOf(q)===0?1:x.c.indexOf(q)>0?2:-1;
 if(x.n===q)return 0;if(x.n.indexOf(q)===0)return 1;if(x.n.indexOf(q)>0||x.o&&x.o.indexOf(q)>=0)return 2;
 if(q.length>1&&x.s.some(function(s){return s.indexOf(q)>=0}))return 3;if(q.length>1&&x.d.indexOf(q)>=0)return 4;return-1}
function unmark(){A('mark').forEach(function(m){var p=m.parentNode;m.replaceWith(m.textContent);p.normalize()});A('.wd-y[data-o]').forEach(function(d){d.open=false;d.removeAttribute('data-o')})}
function mark(el,t){var w=document.createTreeWalker(el,4),n,i;while(n=w.nextNode()){i=n.data.indexOf(t);if(i>=0){var r=n.splitText(i);r.splitText(t.length);var m=document.createElement('mark');m.textContent=r.data;r.replaceWith(m);return}}}
function home(){if(!Q.hidden){W.forEach(function(x){x.p.appendChild(x.e)});Q.hidden=true;Q.textContent='';L.hidden=false}}
function spy(){nav.forEach(function(a){var s=document.getElementById(a.hash?decodeURIComponent(a.hash.slice(1)):'');a.classList.toggle('no',!!s&&s.hidden)})}
function run(){var raw=inp.value.trim(),q=low(raw),c=/^[ㄱ-ㅎ]+$/.test(q);unmark();home();
 if(!q){var n=0;A('section',L).forEach(function(s){s.hidden=true});W.forEach(function(x){var v=ok(x);x.e.hidden=!v;if(v){n++;x.p.parentNode.hidden=false}});
  C.textContent=fk?'낱말 '+n+'개':'';spy();return 1}
 var H=[];W.forEach(function(x){if(!ok(x))return;var r=rank(x,q,c);if(r>=0)H.push([r,x])});
 H.sort(function(a,b){return a[0]-b[0]||a[1].i-b[1].i});
 L.hidden=true;Q.hidden=false;var h='';
 H.forEach(function(r){var g=r[0]<3?'낱말':r[0]===3?'고장마다 부르는 말에서':'뜻에서';if(g!==h){h=g;var t=document.createElement('h3');t.textContent=g;Q.appendChild(t)}
  var x=r[1];x.e.hidden=false;Q.appendChild(x.e);if(r[0]===3){var d=x.e.querySelector('.wd-y');if(!d.open){d.open=true;d.setAttribute('data-o','')}mark(d,raw)}if(r[0]===4)mark(x.t,raw)});
 C.textContent=H.length?'「'+raw+'」 '+H.length+'개':'「'+raw+'」에 맞는 낱말이 없습니다.'+(fk?' 갈래를 모두로 바꾸어 보세요.':' 초성만 적어도 찾습니다.')}
var tm;inp.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(function(){if(!run())lift(1)},90)});
$('.wd-s').addEventListener('submit',function(e){e.preventDefault();clearTimeout(tm);run();inp.blur()});
F.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;fk=b.dataset.f;A('button',F).forEach(function(x){x.setAttribute('aria-pressed',x===b)});run();lift()});
/* 낱말이나 첫소리로 갈 때: 좁혀 둔 것을 풀고 그 자리로 */
function go(id,push){var e=document.getElementById(id);if(!e||!R.contains(e))return false;
 var hid=e.hidden||L.hidden||e.closest('[hidden]');if(hid){inp.value='';fk='';A('button',F).forEach(function(x){x.setAttribute('aria-pressed',!x.dataset.f)});run()}
 L.classList.add('all');if(push&&location.hash!=='#'+encodeURIComponent(id))location.hash=id;e.scrollIntoView({block:'start',behavior:'instant'});return true}
R.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey)return;if(go(decodeURIComponent(a.hash.slice(1)),1))e.preventDefault()});
function fromHash(){if(location.hash.length>1)go(decodeURIComponent(location.hash.slice(1)))}
addEventListener('hashchange',fromHash);if(location.hash)requestAnimationFrame(fromHash);
/* 지금 보고 있는 첫소리 */
if('IntersectionObserver'in window){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting)nav.forEach(function(a){a.classList.toggle('on',decodeURIComponent(a.hash.slice(1))===x.target.id)})})},{rootMargin:'-30% 0px -69% 0px'});A('section',L).forEach(function(s){io.observe(s)})}
/* 오늘의 낱말: 날짜마다 하나, 단추를 누르면 아무거나 */
var T=$('.wd-t'),pool=W.filter(function(x){return'FAYO'.indexOf(x.k)<0&&x.w.length>1&&x.n.length<7}),now=new Date,day=Math.floor((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/864e5),at=(day*137)%pool.length;
function show(x){var a=T.querySelector('h2 a');a.textContent=x.w;a.href='#'+x.e.id;$('.wd-tx').textContent=x.t.tagName==='OL'?x.t.firstChild.textContent:x.t.textContent}
show(pool[at]);T.hidden=false;
T.querySelector('button').addEventListener('click',function(){var n;do n=Math.floor(Math.random()*pool.length);while(n===at);at=n;show(pool[n])});
})();
