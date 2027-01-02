// 수업 자료실과 생각 꺼내기: 목록에서 하나를 펴고, 지도안과 활동지를 따로 인쇄한다. 적은 생각은 이 브라우저에만 남는다
(function(){
var R=document.getElementById('lnt')||document.getElementById('lnk');if(!R||!window.WWU)return;
var $=WWU.$,$$=WWU.$$,list=$('.ln-list',R),all=$$('.ln-e',R),H=document.documentElement,K='ww-learn-ask',db={};
try{db=JSON.parse(WWU.store.get(K)||'{}')||{}}catch(e){}
R.classList.add('on');
function go(ev){var id=decodeURIComponent(location.hash.slice(1)),s=document.getElementById(id);var t=s&&all.indexOf(s)>=0?s:null;
 all.forEach(function(x){x.hidden=x!==t});list.hidden=!!t;mark();
 if(t){window.scrollTo(0,0);if(ev){var h=$('h2',t);h.tabIndex=-1;h.focus({preventScroll:true})}}else if(ev&&s)s.scrollIntoView()}
addEventListener('hashchange',go);
// ── 인쇄: 무엇을 찍을지 html 에 적어 두면 learn-teach.css 가 나머지를 뺀다
$$('.ln-pp',R).forEach(function(b){b.hidden=false;b.addEventListener('click',function(){H.setAttribute('data-lnp',b.dataset.p);window.print()})});
addEventListener('afterprint',function(){H.removeAttribute('data-lnp')});
// ── 생각 적기
function mark(){$$('.ln-ix a[data-n]',R).forEach(function(a){var d=db[a.dataset.n];$('.ln-mk',a).hidden=!(d&&(d.p!=null||d.r))})}
all.forEach(function(s){var id=s.dataset.n;if(!id)return;var op=$$('.ln-op button',s),an=$('.ln-an',s),hs=$('.ln-hs',s),my=$('.ln-my',s),af=$('.ln-af',s),re=$$('.ln-re dd',s);
 function sv(k,v){var d=db[id]=db[id]||{};d[k]=v;WWU.store.set(K,JSON.stringify(db))}
 function show(){var d=db[id]||{},on=d.p!=null&&re[d.p];op.forEach(function(b,i){b.setAttribute('aria-pressed',d.p===i?'true':'false')});an.hidden=!on;af.hidden=!on||!an.open;hs.textContent=on?'까닭까지 적었다면 아래 풀이와 견주어 보세요.':'생각을 고르면 풀이를 볼 수 있어요.';my.hidden=!on;if(on)my.textContent=re[d.p].textContent}
 $$('.ln-wr',s).forEach(function(w){w.hidden=false});
 op.forEach(function(b,i){b.addEventListener('click',function(){sv('p',i);show()})});
 an.addEventListener('toggle',show);
 $$('textarea',s).forEach(function(t){var d=db[id]||{};t.value=d[t.dataset.i]||'';t.addEventListener('input',function(){sv(t.dataset.i,t.value)})});
 show()});
go()})();
