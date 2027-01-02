/* 나라별 날씨 속담: 나라 고르기, 지도 넓히기, 찾기, 같은 하늘 고르기, 이집트의 이번 달 */
(function(){
var R=document.getElementById('pb');if(!R)return;
var $=function(s){return R.querySelector(s)},A=function(s,r){return[].slice.call((r||R).querySelectorAll(s))};
R.classList.add('on');
function top(){var h=document.querySelector('.top');R.style.setProperty('--wt',(h&&getComputedStyle(h).position==='sticky'?Math.round(h.getBoundingClientRect().height):0)+'px')}
top();addEventListener('resize',top);
var S=A('.pb-c'),pins=A('.pb-pin'),names=A('.pb-n a'),Q=$('.pb-q'),K=$('.pb-k'),U=$('.pb-res'),inp=$('.pb-bar input'),F=A('.pb-f button'),Z=$('.pb-z'),all=$('.pb-all'),cur='kr',vk='';
$('.pb-bar').hidden=false;
/* 지도: 고른 나라의 대륙으로 넓힌다. [가운데 x%, y%, 배율] */
var ZM={as:[77,38,2.100],me:[56,33,3.400],af:[54,51,2.600],eu:[52.500,17.500,4.400],am:[26,46,1.300],oc:[88,62,1.200]};
function zoom(g){var z=ZM[g],s=z?z[2]:1,x=z?50-z[0]*s:0,y=z?50-z[1]*s:0;if(z){x=Math.min(0,Math.max(100-100*s,x));y=Math.min(0,Math.max(100-100*s,y))}
 Z.style.transform='translate('+x+'%,'+y+'%) scale('+s+')';Z.style.setProperty('--s',s);all.hidden=!z;pins.forEach(function(p){p.classList.toggle('far',!!z&&p.dataset.g!==g)})}
/* 대륙 이름: 누르면 지도가 그 대륙으로 넓어지고, 휴대폰에서는 나라 이름이 펼쳐진다 */
var rows=A('.pb-n tr');rows.forEach(function(r){var h=r.querySelector('th'),b=document.createElement('button');b.type='button';b.textContent=h.textContent;h.textContent='';h.appendChild(b);b.addEventListener('click',function(){var o=!r.classList.contains('open');open(o?r.dataset.g:'');zoom(o?r.dataset.g:'')})});
function open(g){rows.forEach(function(r){var o=r.dataset.g===g;r.classList.toggle('open',o);r.querySelector('button').setAttribute('aria-expanded',o)})}
function pick(c,z){cur=c;var p;K.hidden=U.hidden=true;U.textContent='';S.forEach(function(s){s.hidden=s.dataset.c!==c});
 pins.concat(names).forEach(function(a){if(a.dataset.c===c)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');if(a.dataset.c===c&&a.dataset.g)p=a});open(p.dataset.g);if(z)zoom(p.dataset.g)}
var T=A('.pb-c .pb-p').map(function(e){return{e:e,v:e.dataset.v,n:e.closest('.pb-c').querySelector('h3').firstChild.data,t:low(e.textContent)}});
function low(s){return s.toLowerCase().replace(/\s/g,'')}
function find(){var raw=inp.value.trim(),q=low(raw);if(!q&&!vk){pick(cur);return}
 U.textContent='';var n=0,pn='';T.forEach(function(x){if(vk&&x.v!==vk||q&&x.t.indexOf(q)<0&&low(x.n).indexOf(q)<0)return;n++;var c=x.e.cloneNode(true);if(x.n!==pn){var h=document.createElement('h3');h.textContent=pn=x.n;c.insertBefore(h,c.firstChild)}U.appendChild(c)});
 S.forEach(function(s){s.hidden=true});pins.concat(names).forEach(function(a){a.removeAttribute('aria-current')});
 var b=F.filter(function(f){return f.dataset.v===vk})[0];
 K.textContent=n?(raw?'「'+raw+'」 ':'')+(b?b.firstChild.data.trim()+' ':'')+n+'개':'찾는 속담이 없습니다. 비, 달무리, 제비, 3월처럼 짧게 적어 보세요.';K.hidden=false;U.hidden=!n}
function free(){inp.value='';vk='';F.forEach(function(b){b.setAttribute('aria-pressed','false')})}
/* 휴대폰에서는 고른 나라의 속담이 보이는 자리로 내려간다 */
function see(){var y=Q.getBoundingClientRect().top;if(innerWidth<=900||y<0)scrollTo({top:y+scrollY-parseFloat(getComputedStyle(R).getPropertyValue('--wt')||0)-14,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}
var tm;inp.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(find,120)});
$('.pb-bar form').addEventListener('submit',function(e){e.preventDefault();find();inp.blur();see()});
F.forEach(function(b){b.addEventListener('click',function(){vk=vk===b.dataset.v?'':b.dataset.v;F.forEach(function(x){x.setAttribute('aria-pressed',x.dataset.v===vk)});find()})});
all.addEventListener('click',function(){zoom('')});
function go(c){free();pick(c,1);see();history.replaceState(null,'','#pb-'+c)}
R.addEventListener('click',function(e){var a=e.target.closest('a[data-c]');if(a&&!e.metaKey&&!e.ctrlKey){e.preventDefault();go(a.dataset.c)}});
/* 같은 하늘, 다른 말 */
var G=A('.pb-g'),nav=A('.pb-sw nav a');
function sky(k){G.forEach(function(s){s.hidden=s.dataset.s!==k});nav.forEach(function(a){if(a.dataset.s===k){a.setAttribute('aria-current','true');var n=a.parentNode;if(n.scrollWidth>n.clientWidth)n.scrollLeft=a.offsetLeft-n.offsetLeft-20}else a.removeAttribute('aria-current')})}
nav.forEach(function(a){a.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey)return;e.preventDefault();sky(a.dataset.s)})});
sky('red');
/* 이집트의 이번 달 */
var d=new Date,t=(d.getMonth()+1)*100+d.getDate();A('.pb-y li').forEach(function(l){var x=l.dataset.d.split(',').map(Number),a=x[0]*100+x[1],b=x[2]*100+x[3];if(a<=b?t>=a&&t<=b:t>=a||t<=b){l.classList.add('now');var s=document.createElement('em');s.textContent='지금';l.querySelector('.pb-ym').appendChild(s)}});
var h=decodeURIComponent(location.hash).match(/^#pb-(s-)?([a-z]+)$/);
if(h&&h[1]&&document.getElementById('pb-s-'+h[2])){pick('kr');sky(h[2])}else if(h&&!h[1]&&document.getElementById('pb-'+h[2])&&LANDS(h[2]))pick(h[2],1);else pick('kr');
function LANDS(c){return S.some(function(s){return s.dataset.c===c})}
addEventListener('hashchange',function(){var m=location.hash.match(/^#pb-([a-z]{2})$/);if(m&&LANDS(m[1])){free();pick(m[1],1)}});
})();
