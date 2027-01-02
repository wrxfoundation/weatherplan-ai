/* 옛사람의 날씨 명언: 오늘의 한마디, 하늘 · 사람 · 갈래로 고르기, 찾기, 진짜 가려내기, 보내기 */
(function(){
var R=document.getElementById('qt');if(!R)return;
var $=function(s,r){return(r||R).querySelector(s)},A=function(s,r){return[].slice.call((r||R).querySelectorAll(s))},T=function(s,r){var e=$(s,r);return e?e.textContent.trim():''};
R.classList.add('on');
function top(){var h=document.querySelector('.top');R.style.setProperty('--wt',(h&&getComputedStyle(h).position==='sticky'?Math.round(h.getBoundingClientRect().height):0)+'px')}
top();addEventListener('resize',top);
var still=function(){return matchMedia('(prefers-reduced-motion:reduce)').matches};
function go(e){var n=$('.qt-n'),y=e.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(R).getPropertyValue('--wt')||0)-18-(innerWidth<=900&&n.contains(e)===false&&n.parentNode.contains(e)?n.offsetHeight:0);scrollTo({top:y,behavior:still()?'instant':'smooth'})}
var S=A('.qt-c'),I=A('.qt-p'),nav=A('.qt-n a'),ppl=A('.qt-w a'),F=A('.qt-f button'),K=$('.qt-k'),inp=$('.qt-bar input'),cur=S[0].dataset.s,kind='',who='';
$('.qt-bar').hidden=false;
function low(s){return s.toLowerCase().replace(/\s/g,'')}
var X=I.map(function(e){return low(e.textContent)});
function mark(l,f){l.forEach(function(a){if(f(a))a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
function show(){var raw=inp.value.trim(),q=low(raw),all=q||kind||who,n=0;
 I.forEach(function(e,i){var y=(!q||X[i].indexOf(q)>=0)&&(!kind||e.dataset.k===kind)&&(!who||e.dataset.p===who);e.hidden=!y;if(y)n++});
 S.forEach(function(s){s.hidden=all?!A('.qt-p:not([hidden])',s).length:s.dataset.s!==cur});
 R.classList.toggle('mix',!!all);mark(nav,function(a){return!all&&a.dataset.s===cur});mark(ppl,function(a){return a.dataset.p===who});
 var b=F.filter(function(f){return f.dataset.k===kind})[0],w=ppl.filter(function(a){return a.dataset.p===who})[0];
 K.hidden=!all;K.textContent='';if(all){K.append(n?[w?w.firstChild.data.trim():'',raw?'「'+raw+'」':'',b?b.firstChild.data.trim():''].filter(Boolean).join(' ')+' '+n+'마디 ':'찾는 말이 없습니다. 소나무, 무지개, 봄처럼 짧게 적어 보세요. ');var x=document.createElement('button');x.type='button';x.textContent='모두 지우기';x.addEventListener('click',function(){free();show()});K.append(x)}}
function free(){inp.value='';kind=who='';F.forEach(function(b){b.setAttribute('aria-pressed','false')})}
function sky(k){free();cur=k;show();var a=nav.filter(function(a){return a.dataset.s===k})[0],n=a.parentNode;if(n.scrollWidth>n.clientWidth)n.scrollLeft=a.offsetLeft-n.offsetLeft-20}
function see(id,f){var e=document.getElementById('qt-'+id);if(!e||!e.classList.contains('qt-p'))return false;sky(e.closest('.qt-c').dataset.s);I.forEach(function(x){x.classList.toggle('hit',x===e)});go(e);if(f){e.tabIndex=-1;e.focus({preventScroll:true})}return true}
var tm;inp.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(function(){who='';show()},120)});
$('.qt-bar form').addEventListener('submit',function(e){e.preventDefault();show();inp.blur()});
F.forEach(function(b){b.addEventListener('click',function(){kind=kind===b.dataset.k?'':b.dataset.k;F.forEach(function(x){x.setAttribute('aria-pressed',x.dataset.k===kind)});show()})});
nav.forEach(function(a){a.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey)return;e.preventDefault();sky(a.dataset.s);history.replaceState(null,'','#qt-s-'+a.dataset.s);var t=$('.qt-q');if(t.getBoundingClientRect().top<0)go(t)})});
ppl.forEach(function(a){a.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey)return;e.preventDefault();free();who=a.dataset.p;show();go($('#qt-read'))})});
/* 보내기 */
var W=window.WWS;
function send(e){var t=T('.qt-t',e),w=T('.qt-who b',e);W.open({h:'이 말 보내기',u:W.here()+'#'+e.id,say:[['말','「'+t+'」\n'+w]],card:{img:'img/quotes-800.webp',label:w,title:t,foot:'옛사람의 날씨 명언'}})}
if(W)I.forEach(function(e){var b=document.createElement('button');b.type='button';b.className='qt-s';b.innerHTML=$('.qt-db [data-act="send"] svg').outerHTML+'보내기';b.addEventListener('click',function(){send(e)});$('.qt-r',e).appendChild(b)});
/* 오늘의 한마디: 서울 날짜로 하나를 고른다 */
var Y=$('.qt-day'),N=I.length,day=Math.floor((Date.now()+324e5)/864e5),at=day*29%N,dh=$('h2',Y);
/* 세로쓰기를 못 하는 한자 글꼴이면 글자가 포개진다. 잰 길이가 모자라면 가로로 눕힌다 */
function flat(d){if(!/^vertical/.test(getComputedStyle(d).writingMode))return;var r=document.createRange(),h=0;r.selectNodeContents(d);[].forEach.call(r.getClientRects(),function(c){h+=c.height});if(h<d.textContent.length*parseFloat(getComputedStyle(d).fontSize)*.7)d.classList.add('flat')}
function put(){var e=I[at],o=$('.qt-o',e),d=$('.qt-do',Y);Y.dataset.id=e.id.slice(3);$('.qt-dt',Y).textContent=T('.qt-t',e);$('.qt-dw b',Y).textContent=T('.qt-who b',e);$('.qt-dw span',Y).textContent=T('.qt-r span',e).replace(T('.qt-r em',e),'').trim();
 if(d)d.remove();if(o){d=o.cloneNode(true);d.className='qt-do';Y.appendChild(d);flat(d)}Y.classList.toggle('no',!o);Y.classList.toggle('long',T('.qt-t',e).length>58)}
dh.textContent='오늘의 한마디';put();$('.qt-db').hidden=false;if(!W)$('[data-act="send"]',Y).hidden=true;
Y.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var a=b.dataset.act;if(a==='next'){at=(at+29)%N;dh.textContent='또 다른 한마디';put()}else if(a==='see')see(Y.dataset.id,1);else send(I[at])});
/* 진짜 가려내기: 한 마디씩 */
var Z=$('.qt-z'),L=A('.qt-zl>li'),B=$('.qt-zb'),G=A('button',B),zn=$('.qt-zn'),i=0,ok=0;
function btn(v){G.forEach(function(b){b.hidden=v.indexOf(b.dataset.g)<0||b.dataset.g==='send'&&!W})}
function ask(){L.forEach(function(l,j){l.hidden=j!==i;l.classList.remove('done')});$('.qt-zl').classList.remove('all');zn.textContent=(i+1)+' / '+L.length+(i?' · 지금까지 '+ok+'마디 맞힘':'');btn(['1','0'])}
Z.classList.add('one');B.hidden=false;ask();
B.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var g=b.dataset.g;
 if(g==='next'){i++;if(i<L.length){ask();$('[data-g="1"]',B).focus({preventScroll:true})}else{L.forEach(function(l){l.hidden=false;l.classList.add('done')});$('.qt-zl').classList.add('all');zn.textContent=L.length+'마디 가운데 '+ok+'마디를 맞혔습니다.';btn(['send','again']);go(Z)}}
 else if(g==='again'){i=ok=0;ask();go(Z)}
 else if(g==='send')W.open({h:'친구에게 물어보기',u:W.here()+'#qt-true',say:[['물음','「'+T('.qt-t',L[2])+'」\n이 말, 정말 '+T('.qt-tag',L[2]).split('의 말로')[0]+'이 했을까요?'],['내 점수','유명한 날씨 명언 '+L.length+'마디 가운데 '+ok+'마디를 가려냈어요. 당신은요?']]});
 else{var y=g===L[i].dataset.ok;if(y)ok++;L[i].classList.add('done');zn.textContent=(y?'맞혔습니다.':'아깝습니다.')+' '+(i+1)+' / '+L.length;G.filter(function(b){return b.dataset.g==='next'})[0].textContent=i<L.length-1?'다음 말':'점수 보기';btn(['next']);$('[data-g="next"]',B).focus({preventScroll:true})}});
/* 주소로 들어온 자리 */
function hash(){var h=decodeURIComponent(location.hash).replace(/^#qt-/,'');if(h===location.hash)return;if(/^s-/.test(h)){if(S.some(function(s){return s.dataset.s===h.slice(2)})){sky(h.slice(2));go($('#qt-read'))}}else see(h)}
show();if(/^#qt-/.test(location.hash))hash();addEventListener('hashchange',hash);
R.addEventListener('click',function(e){var a=e.target.closest('.qt-v a[href^="#qt-"]');if(a&&!e.metaKey&&!e.ctrlKey){e.preventDefault();see(a.getAttribute('href').slice(4),1)}});
})();
