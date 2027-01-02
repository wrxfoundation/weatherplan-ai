// 집에서 하는 날씨 실험: 그림 목록에서 하나를 펴고, 예상과 기록을 이 브라우저에만 적어 둔다. 적은 값만 그래프가 된다
(function(){
var R=document.getElementById('lne');if(!R||!window.WWU||!window.LNC)return;
var $=WWU.$,$$=WWU.$$,el=WWU.el,KEY='ww-learn',db={};try{db=JSON.parse(WWU.store.get(KEY)||'{}')||{}}catch(e){}
function save(){WWU.store.set(KEY,JSON.stringify(db))}
var list=$('.ln-list',R),all=$$('.ln-e',R),REC={};all.forEach(function(s){REC[s.id]=JSON.parse($('.ln-rec',s).dataset.r)});
// ── 펴고 접기
R.classList.add('on');
function go(q){var id=decodeURIComponent(location.hash.slice(1)),s=document.getElementById(id);s=s&&all.indexOf(s)>=0?s:null;all.forEach(function(x){x.hidden=x!==s});list.hidden=!!s;$('.ln-eh',R).hidden=!!s;if(s){draw(s);window.scrollTo(0,0);if(q){var h=$('h2',s);h.tabIndex=-1;h.focus({preventScroll:true})}}mark()}
addEventListener('hashchange',go);
$$('.ln-fl button',R).forEach(function(b){b.addEventListener('click',function(){var f=b.dataset.f;$$('.ln-fl button',R).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});$$('.ln-li a',list).forEach(function(a){a.hidden=!!f&&a.dataset.w.split(' ').indexOf(f)<0})})});$('.ln-fl',R).hidden=false;
function has(d){return d&&(d.l&&d.l.length||d.t&&d.t.join('')||d.v&&Object.keys(d.v).some(function(k){return d.v[k]!==''&&d.v[k]!=null}))}
function mark(){$$('.ln-li a',list).forEach(function(a){var d=db[a.dataset.e],m=$('.ln-mk',a);m.textContent=has(d)?'기록 있음':d&&d.h!=null?'예상해 둠':'';m.hidden=!m.textContent})}
// ── 그래프
function num(v){if(v===''||v==null)return null;v=parseFloat(v);return isFinite(v)?v:null}
function draw(s){var r=REC[s.id],g=$('.ln-g',s);if(!g||s.hidden)return;var v=(db[s.id]||{}).v||{},w=Math.max(260,Math.min(680,g.clientWidth||600)),h=w<460?230:270;
 var col=function(k){return r.x.map(function(_,i){return num(v[k+i])})},T;
 if(r.k==='color'){g.innerHTML='<div class="ln-cs">'+r.x.map(function(x,i){var c=r.c[v['a'+i]];return'<div><i'+(c?' style="background:'+c[1]+'"':' class="e"')+'></i><small>'+x+'</small>'+(c?c[0]:'')+'</div>'}).join('')+'</div>';return}
 if(r.k==='thunder'){T=(db[s.id]||{}).l||[];g.innerHTML='<h4>'+r.n+' (km)</h4>'+LNC({w:w,h:h,n:r.n,u:'km',x:T.map(function(_,i){return(i+1)+'번째'}),bar:1,ser:[{v:T.map(function(t){return Math.round(t/3*10)/10})}]});LNT(g);return}
 if(r.k==='two')g.innerHTML='<h4>'+r.n+' ('+r.u+')</h4>'+LNC({w:w,h:200,n:r.n,u:r.u,x:r.x,ser:[{v:col('a')}]})+'<h4>'+r.n2+' ('+r.u2+')</h4>'+LNC({w:w,h:200,n:r.n2,u:r.u2,x:r.x,zero:false,ser:[{v:col('b'),c:'b'}]});
 else g.innerHTML='<h4>'+r.n+' ('+r.u+')</h4>'+LNC({w:w,h:h,n:r.n,u:r.u,x:r.x,bar:r.k==='bar',zero:!(r.u==='℃'||s.id==='pine'),ser:r.s?[{n:r.s[0],v:col('a')},{n:r.s[1],v:col('b')}]:[{v:col('a')}]});
 LNT(g)}
var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){all.forEach(draw)},120)});
// ── 예상과 기록
function fill(s){var d=db[s.id]||{};$$('.ln-in',s).forEach(function(n){n.value=d.v&&d.v[n.name]!=null?d.v[n.name]:''});$$('.ln-cr textarea',s).forEach(function(t){t.value=(d.t||[])[t.dataset.i]||''});$$('.ln-ho button',s).forEach(function(b,i){b.setAttribute('aria-pressed',d.h===i?'true':'false')});$('.ln-hs',s).textContent=d.h!=null?'전에 고른 예상이에요. 바꿔도 괜찮아요.':'';draw(s)}
all.forEach(function(s){var id=s.id,old=null,cl=$('.ln-cl',s);
 fill(s);
 $$('.ln-ho button',s).forEach(function(b,i){b.addEventListener('click',function(){var x=db[id]=db[id]||{};x.h=i;save();fill(s);$('.ln-hs',s).textContent='예상을 적어 두었어요. 끝나면 결과와 견주어 보세요.'})});
 $$('.ln-in',s).forEach(function(n){n.addEventListener('input',function(){var x=db[id]=db[id]||{};x.v=x.v||{};x.v[n.name]=n.value;save();draw(s)})});
 $('.ln-cr',s).hidden=false;$$('.ln-cr textarea',s).forEach(function(t){t.addEventListener('input',function(){var x=db[id]=db[id]||{};x.t=x.t||['','',''];x.t[t.dataset.i]=t.value;save()})});
 $('.ln-pr',s).addEventListener('click',function(){window.print()});
 cl.addEventListener('click',function(){if(old){db[id]=old;old=null;cl.textContent='기록 지우기'}else{if(!db[id])return;old=db[id];db[id]={};cl.textContent='되돌리기'}save();fill(s)});
 if(REC[id].k==='thunder')timer(s)});
function timer(s){var b=$('.ln-tb',s),o=$('.ln-to',s),t0=0,iv=0,A='번쩍 (번개를 봤어요)';
 function off(){clearInterval(iv);t0=0;b.textContent=A;b.classList.remove('on')}
 b.hidden=false;b.addEventListener('click',function(){var q=(performance.now()-t0)/1000,x;
  if(!t0){t0=performance.now();b.textContent='우르릉 (천둥을 들었어요)';b.classList.add('on');iv=setInterval(function(){var c=(performance.now()-t0)/1000;if(c>90){off();o.textContent='90초가 지났어요. 너무 멀어서 들리지 않은 것 같아요.'}else o.textContent=c.toFixed(1)+'초'},100);return}
  off();x=db[s.id]=db[s.id]||{};x.l=(x.l||[]).concat(Math.round(q*10)/10).slice(-8);save();draw(s);o.textContent=q.toFixed(1)+'초, 약 '+(q/3).toFixed(1)+'km 떨어진 곳이에요. 소리가 들렸다면 계속 집 안에 있어요.'})}
go()})();
