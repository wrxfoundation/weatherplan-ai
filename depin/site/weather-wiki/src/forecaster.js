// 그날의 예보관: 근무 하나를 차례대로 진행한다. 글과 지도는 window.WWF(build 때 forecaster.mjs 가 만듦), 기록은 이 브라우저(ww-forecaster)에만 남는다
(function(){
'use strict';
var U=window.WWU,W=window.WWF,box=document.getElementById('wf');if(!U||!W||!box)return;
var $=function(s,r){return(r||box).querySelector(s)},$$=function(s,r){return[].slice.call((r||box).querySelectorAll(s))},store=U.store;
var by={};W.d.forEach(function(d){by[d.id]=d});
var log={};try{log=JSON.parse(store.get('ww-forecaster')||'{}')||{}}catch(e){}if(typeof log!=='object'||Array.isArray(log))log={};
var desk=$('.wf-desk'),pick=$('.wf-pick'),done=$('.wf-done'),D=null,S=null,gid=0;
var still=function(){return matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.paper==='ink'};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var url=function(h,rep){try{history[rep?'replaceState':'pushState'](null,'',h||location.pathname+location.search)}catch(e){}}; // 갇힌 창(미리보기)에서는 주소를 못 바꿀 수 있다
var save=function(){log[D.id]=S;store.set('ww-forecaster',JSON.stringify(log))};
var SURE=[['거의 확실하다','거의 확실합니다.'],['그럴 가능성이 높다','그럴 가능성이 높습니다.'],['반반에 가깝다','반반에 가깝습니다. 새 관측이 들어오면 고쳐 내겠습니다.']];
var WHAT={인수인계:'교대하며 앞 근무조의 이야기를 넘겨받습니다.','관측 읽기':'지금 하늘이 어떤지부터 봅니다.',일기도:'관측한 숫자를 지도에 놓고 그 시각 하늘의 모양을 찾습니다.','예보 토의':'직책과 상관없이 근거로만 따집니다.','예보문 쓰기':'쉬운 말로, 얼마나 확실한지도 함께 적습니다.','결과와 견주기':'내보낸 예보와 실제 하늘을 견줍니다.',되짚기:'책상에 없던 자료를 하나씩 엽니다.',기록:'그날 있었던 일과 그 뒤에 바뀐 것입니다.'};
function steps(){return D.read?['인수인계','관측 읽기','일기도','되짚기','기록']:['인수인계','관측 읽기','일기도','예보 토의','예보문 쓰기','결과와 견주기']}
function cards(){return D.obs.concat(D.talk||[])}
function src(n){return'<small class="wf-s">출처 '+n.map(function(i){return'<a href="'+esc(D.src[i-1][1])+'" rel="noopener" target="_blank" title="'+esc(D.src[i-1][0])+'">'+i+'</a>'}).join(', ')+'</small>'}

/* ── 일기도 */
function proj(m,lon,lat){return[(lon-m.b[0])/(m.b[1]-m.b[0])*m.w,(m.b[3]-lat)/(m.b[3]-m.b[2])*m.h]}
function km(a,b){var r=Math.PI/180,x=Math.sin((b[1]-a[1])*r/2),y=Math.sin((b[0]-a[0])*r/2);return 12742*Math.asin(Math.sqrt(x*x+Math.cos(a[1]*r)*Math.cos(b[1]*r)*y*y))}
var KIND={p:['해면기압','헥토파스칼'],t:['기온','도'],w:['바람','m/s']};
function map(k,o){o=o||{};var m=W.m[k],id='wfm'+(++gid),s='<svg viewBox="0 0 '+m.w+' '+m.h+'" role="img" aria-label="'+esc(o.label||KIND[m.k][0]+' 지도')+'"><defs><clipPath id="'+id+'"><rect width="'+m.w+'" height="'+m.h+'"/></clipPath></defs><g clip-path="url(#'+id+')"><rect class="sea" width="'+m.w+'" height="'+m.h+'"/><path class="land" d="'+m.land+'"/>';
 (m.band||[]).forEach(function(b){s+='<path class="band" fill-rule="evenodd" d="'+b[1]+'"/>'});
 s+='<g class="num">'+m.num.map(function(n){return'<text x="'+n[0]+'" y="'+(n[1]+5)+'">'+n[2]+'</text>'}).join('')+'</g>';
 s+='<g class="iso">'+m.iso.map(function(l){return'<path'+(m.k==='t'&&l[0]===0?' class="zero"':'')+' d="'+l[1]+'"/>'}).join('')+m.lab.map(function(l){return'<text x="'+l[0]+'" y="'+(l[1]+5)+'">'+l[2]+'</text>'}).join('')+'</g>';
 if(m.at){var p=proj(m,m.at[0],m.at[1]);s+='<text class="low" x="'+p[0].toFixed(0)+'" y="'+(p[1]+10).toFixed(0)+'">'+(D.id==='kezia'?'태풍':'저')+'</text>'}
 (o.marks||[]).forEach(function(q){var p=proj(m,q[0],q[1]),r=p[0]>m.w*.72;s+='<g class="mk"><circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="6"/><text x="'+(p[0]+(r?-12:12)).toFixed(1)+'" y="'+(p[1]+6).toFixed(1)+'"'+(r?' class="r"':'')+'>'+esc(q[2])+'</text></g>'});
 return s+'<g class="tap"></g></g></svg>'}
function fig(k,cap,o){var m=W.m[k];return'<figure class="wf-m'+(o&&o.cls?' '+o.cls:'')+'">'+map(k,o)+'<figcaption>'+esc(cap)+' <span>'+(m.k==='p'?'숫자는 해면기압, 단위는 헥토파스칼입니다.':m.k==='w'?'':'')+'</span></figcaption></figure>'}

/* ── 마음의 기울기: 다섯 자리 가운데 하나 */
function lean(i){var v=S.st[i]==null?(i?S.st[i-1]||0:0):S.st[i],n='wfl'+i,w=['왼쪽으로 많이','왼쪽으로 조금','가운데','오른쪽으로 조금','오른쪽으로 많이'];
 return'<fieldset class="wf-l" data-i="'+i+'"><legend>이 자료를 보고 나면 어느 쪽으로 기우나요</legend><div><span>'+esc(D.a[0])+'</span><p>'+w.map(function(t,j){return'<label><input type="radio" name="'+n+'" value="'+(j-2)+'"'+(j-2===v?' checked':'')+'><i></i><span class="sr">'+(j<2?esc(D.a[0])+(j?' 조금':' 많이'):j>2?esc(D.b[0])+(j>3?' 많이':' 조금'):t)+'</span></label>'}).join('')+'</p><span>'+esc(D.b[0])+'</span></div></fieldset>'}
function card(c,i,open){return'<li class="wf-c" data-c="'+i+'"'+(open?'':' hidden')+'><small class="wf-k">'+esc(c[0])+'</small><h4 tabindex="-1">'+esc(c[1])+'</h4><p>'+esc(c[2])+' '+src(c[5])+'</p>'+(D.read?'':lean(i))+'</li>'}
function pile(list,from){var open=S.o>=0?S.o:0;return'<ol class="wf-cs">'+list.map(function(c,j){return card(c,from+j,from+j<=Math.max(open,from))}).join('')+'</ol>'}

/* ── 단계마다의 내용 */
var DRAW={
인수인계:function(){return D.hand.map(function(t){return'<p class="wf-t">'+esc(t)+'</p>'}).join('')+(D.due?'<p class="wf-due">'+esc(D.due)+'</p>':'')+(D.ask?'<div class="wf-q"><h4>오늘 정할 것</h4><p>'+esc(D.ask)+'</p><ul><li>'+esc(D.a[0])+'</li><li>'+esc(D.b[0])+'</li></ul></div>':'')},
'관측 읽기':function(){return pile(D.obs,0)},
일기도:function(){if(!D.map)return'<p class="wf-t">'+esc(D.nomap)+'</p>';var M=D.map,m=W.m[M.k];
 if(!M.ask)return fig(M.k,M.cap,{marks:M.marks,label:M.cap});
 var on=S.tap;return'<p class="wf-t">'+esc(M.ask)+'</p><figure class="wf-m pick'+(on?' on':'')+'">'+map(M.k,{marks:M.marks,label:M.ask})+'<figcaption role="status">'+(on?said():'')+'</figcaption></figure>'+(on?'':'<button type="button" class="btn line" data-go="line">짚지 않고 선부터 그려 보기</button>')+(on&&M.pair?fig(M.pair,M.pcap,{marks:M.marks,label:M.pcap}):'')},
'예보 토의':function(){return pile(D.talk,D.obs.length)},
되짚기:function(){return'<ul class="wf-as">'+D.asks.map(function(a,i){var on=S.q.indexOf(i)>=0;return'<li><button type="button" data-q="'+i+'" aria-expanded="'+on+'" aria-controls="wfa'+i+'">'+esc(a[0])+'</button><p id="wfa'+i+'"'+(on?'':' hidden')+'>'+esc(a[1])+' '+src(a[2])+'</p></li>'}).join('')+'</ul>'},
'예보문 쓰기':function(){var c=cards();return'<form class="wf-f"><fieldset class="two"><legend>'+esc(D.ask)+'</legend>'+['a','b'].map(function(k){return'<label><input type="radio" name="p" value="'+k+'"'+(S.p===k?' checked':'')+'><span>'+esc(D[k][0])+'</span></label>'}).join('')+'</fieldset><fieldset><legend>얼마나 확실한가요</legend>'+SURE.map(function(s,i){return'<label><input type="radio" name="s" value="'+i+'"'+(S.s===i?' checked':'')+'><span>'+s[0]+'</span></label>'}).join('')+'</fieldset><fieldset><legend>가장 무겁게 본 자료는</legend>'+c.map(function(x,i){return'<label><input type="radio" name="w" value="'+i+'"'+(S.w===i?' checked':'')+'><span>'+esc(x[1])+'</span></label>'}).join('')+'</fieldset><div class="wf-pv"><h4>내 예보문</h4><p></p></div><p class="wf-msg" role="status"></p></form>'},
'결과와 견주기':function(){var M=D.map||{},c=cards(),same=S.p===D.real;
 return'<div class="wf-vs"><div><h4>내 예보문</h4><p>'+esc(text())+'</p></div><div><h4>그날의 결정</h4><p>'+esc(D.did)+'</p><small>'+(same?'그날도 같은 쪽을 골랐습니다.':'그날은 다른 쪽을 골랐습니다.')+'</small></div></div>'+
 sky()+'<h4>자료를 다시 보면</h4><ul class="wf-re">'+c.map(function(x,i){return x[3]==='-'&&!x[4]?'':'<li'+(S.w===i?' class="me"':'')+'><b>'+esc(x[1])+(S.w===i?' <small>내가 가장 무겁게 본 자료</small>':'')+'</b>'+mark(x[3])+'<p>'+esc(x[4])+'</p></li>'}).join('')+'</ul>'+
 '<h4>마음이 움직인 길</h4>'+path()+tail()},
기록:function(){return'<h4>그날의 결정</h4><p class="wf-t">'+esc(D.did)+'</p>'+sky()+tail()}};
function mark(k){return k==='y'?'<i class="y">맞았음</i>':k==='n'?'<i class="n">빗나갔음</i>':k==='u'?'<i class="u">그때는 알 수 없었음</i>':''}
function sky(){var M=D.map||{};return'<h4>'+(D.read?'그날 일어난 일':'하늘이 한 일')+'</h4><p class="wf-t">'+esc(D.sky)+'</p>'+(M.after?fig(M.after,M.acap,{marks:M.marks,label:M.acap}):'')}
function tail(){return'<h4>그때는 몰랐던 것</h4><p class="wf-t">'+esc(D.unk)+'</p>'+(D.alt?'<h4>다른 쪽이었다면</h4><p class="wf-t">'+esc(D.alt)+'</p>':'')+(D.left?'<h4>그 뒤에 남은 것</h4><p class="wf-t">'+esc(D.left)+'</p>':'')+
 (D.next.length?'<h4>이어 읽기</h4><p class="wf-go">'+D.next.map(function(n){return'<a href="'+esc(n[1])+'">'+esc(n[0])+'</a>'}).join('')+'</p>':'')+
 '<h4>출처</h4><ol class="wf-src">'+D.src.map(function(s,i){return'<li>'+(i+1)+'. <a href="'+esc(s[1])+'" rel="noopener">'+esc(s[0])+'</a></li>'}).join('')+'</ol>'}
function text(){var c=cards();return S.p?D[S.p][1]+(S.s>=0?' '+SURE[S.s][1]:'')+(S.w>=0?' 가장 무겁게 본 자료는 「'+c[S.w][1]+'」입니다.':''):'결정을 고르면 예보문이 여기에 적힙니다.'}
function said(){var M=D.map,m=W.m[M.k],h='';if(S.tap&&S.tap!==1){var d=km(S.tap,m.at);h='짚은 곳은 중심에서 '+(d<60?'60km도 떨어지지 않았습니다.':Math.round(d/10)*10+'km쯤 떨어져 있습니다.')+' '}return esc(h+M.cap+' 중심은 '+m.at[2].toLocaleString('ko-KR')+'헥토파스칼입니다.')}
/* 카드마다의 기울기를 이은 그래프. 마지막 점은 내가 고른 쪽 */
function path(){var v=S.st.slice(0,cards().length);for(var i=0;i<cards().length;i++)if(v[i]==null)v[i]=i?v[i-1]:0;v.push(S.p==='a'?-2:2);
 var w=620,h=190,t=34,b=156,mid=(t+b)/2,X=function(i){return 16+i*(w-32)/(v.length-1)},Y=function(n){return mid+n/2*(b-t)/2},ln=v.map(function(n,i){return(i?'L':'M')+X(i).toFixed(1)+' '+Y(n).toFixed(1)}).join(''),g='wfg'+(++gid),e=v.length-1;
 return'<figure class="wf-g"><svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="자료를 볼 때마다 기운 쪽. 마지막은 '+esc(D[S.p][0])+'"><defs><linearGradient id="'+g+'" gradientUnits="userSpaceOnUse" x1="0" y1="'+t+'" x2="0" y2="'+b+'"><stop class="f" stop-opacity=".34"/><stop class="f" offset=".5" stop-opacity=".02"/><stop class="f" offset="1" stop-opacity=".34"/></linearGradient></defs><path class="z" d="M0 '+mid+'H'+w+'"/><path fill="url(#'+g+')" d="'+ln+'L'+X(e).toFixed(1)+' '+mid+'L'+X(0)+' '+mid+'Z"/><path class="e" d="'+ln+'"/><circle cx="'+X(e).toFixed(1)+'" cy="'+Y(v[e])+'" r="6"/><text x="0" y="18">'+esc(D.a[0])+'</text><text x="0" y="'+(h-6)+'">'+esc(D.b[0])+'</text></svg><figcaption>왼쪽부터 자료를 본 차례이고, 마지막 점이 발표한 예보입니다.</figcaption></figure>'}

/* ── 틀 */
function shell(){var d=D;desk.innerHTML='<div class="wf-a">'+(d.img?'<img src="img/'+d.img+'-800.webp" srcset="img/'+d.img+'-800.webp 800w, img/'+d.img+'-1600.webp 1600w" sizes="(max-width:900px) 100vw, 420px" width="1600" height="1200" alt="'+esc(d.ia)+'" decoding="async">':'')+'<h2 tabindex="-1">'+esc(d.name)+'</h2><dl><div><dt>때</dt><dd>'+esc(d.when)+'</dd></div><div><dt>곳</dt><dd>'+esc(d.where)+'</dd></div><div><dt>자리</dt><dd>'+esc(d.seat)+'</dd></div></dl><button type="button" class="btn line" data-go="list">다른 날 고르기</button></div><div class="wf-b"><ol class="wf-n" aria-label="근무 차례">'+steps().map(function(t,i){return'<li><button type="button" data-n="'+i+'"><small>'+(i+1)+'</small>'+t+'</button></li>'}).join('')+'</ol><div class="wf-p"></div></div>'}
function last(){return steps().length-1}
function draw(mv){var t=steps()[S.n],P=$('.wf-p');desk.dataset.n=S.n;
 P.innerHTML='<h3 tabindex="-1">'+t+'</h3><p class="wf-w">'+WHAT[t]+'</p>'+DRAW[t]()+'<div class="wf-nx"></div>';
 $$('.wf-n button').forEach(function(b,i){var off=i>S.m;b.setAttribute('aria-disabled',off);if(i===S.n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
 var cur=$('.wf-n [aria-current]');if(cur&&cur.parentNode.parentNode.scrollWidth>cur.parentNode.parentNode.clientWidth)cur.parentNode.parentNode.scrollLeft=cur.offsetLeft-60;
 next();if(t==='예보문 쓰기')pv();if(t==='일기도')tapOn();
 if(t===steps()[last()]&&!S.d){S.d=1;save();table();marks()}
 if(mv){$('h3',P).focus({preventScroll:true});var r=(innerWidth<=900?$('.wf-b'):desk).getBoundingClientRect().top;if(r<60||r>innerHeight*.5)scrollTo({top:scrollY+r-76,behavior:still()?'auto':'smooth'})}}
/* 아래 단추: 아직 안 본 카드가 있으면 다음 자료, 다 보았으면 다음 차례 */
function range(){var t=steps()[S.n];return t==='관측 읽기'?[0,D.obs.length-1]:t==='예보 토의'?[D.obs.length,cards().length-1]:null}
function next(){var t=steps()[S.n],r=range(),N=$('.wf-nx'),h='';
 if(r&&Math.max(S.o,r[0])<r[1])h='<button type="button" class="btn go" data-go="card">다음 자료 보기</button><span>'+(Math.max(S.o,r[0])-r[0]+1)+' / '+(r[1]-r[0]+1)+'</span>';
 else if(t==='일기도'&&D.map&&D.map.ask&&!S.tap)h='';
 else if(t==='예보문 쓰기')h='<button type="button" class="btn go" data-go="send">'+(S.d?'다시 발표하기':'발표하기')+'</button>';
 else if(S.n<last())h='<button type="button" class="btn go" data-go="next">다음 차례: '+steps()[S.n+1]+'</button>';
 else h='<button type="button" class="btn go" data-go="list">다른 날 고르기</button><button type="button" class="btn line" data-go="again">이 근무 다시 하기</button>';
 N.innerHTML=h}
function pv(){var p=$('.wf-pv p');if(p){p.textContent=text();p.classList.toggle('no',!S.p)}}
function tapOn(){var f=$('.wf-m.pick');if(!f)return;if(S.tap&&S.tap!==1){var m=W.m[D.map.k],p=proj(m,S.tap[0],S.tap[1]);$('.tap',f).innerHTML='<path d="M'+(p[0]-9)+' '+(p[1]-9)+'l18 18m0 -18l-18 18"/>'}
 if(!S.tap)$('svg',f).addEventListener('click',function(e){var m=W.m[D.map.k],r=this.getBoundingClientRect();S.tap=[m.b[0]+(e.clientX-r.left)/r.width*(m.b[1]-m.b[0]),m.b[3]-(e.clientY-r.top)/r.height*(m.b[3]-m.b[2])].map(function(x){return+x.toFixed(2)});save();draw()})}
function go(n){S.n=n;S.m=Math.max(S.m,n);save();draw(1)}
function open(id,mv){D=by[id];if(!D)return shut();S=log[id];if(!S||!Array.isArray(S.st)||!Array.isArray(S.q))S={n:0,m:0,o:-1,st:[],q:[],p:'',s:-1,w:-1,tap:0,d:0};
 desk.hidden=false;shell();draw();marks();if(mv){$('h2',desk).focus({preventScroll:true});scrollTo({top:scrollY+desk.getBoundingClientRect().top-76,behavior:still()?'auto':'smooth'})}}
function shut(){D=S=null;desk.hidden=true;desk.innerHTML='';marks()}
function marks(){$$('.wf-pick a').forEach(function(a){var id=a.dataset.d,g=log[id];a.classList.toggle('ok',!!(g&&g.d));a.querySelector('i').textContent=g&&g.d?'마친 근무':by[id].read?'읽는 근무':'정하는 근무';if(D&&D.id===id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
/* 예보를 믿었나 × 예보대로였나 */
function table(){var l=W.d.filter(function(d){return log[d.id]&&log[d.id].d});done.hidden=!l.length;if(!l.length)return;
 var cell=function(a,b){var x=l.filter(function(d){return d.fc[0]===a&&d.fc[1]===b}),any=W.d.some(function(d){return d.fc[0]===a&&d.fc[1]===b});return'<td>'+(x.length?x.map(function(d){return'<a href="#'+d.id+'">'+d.y+' '+esc(d.name)+'</a>'}).join(''):'<small>'+(any?'아직 마친 날이 없습니다':'열 날 가운데 없습니다')+'</small>')+'</td>'};
 $('div',done).innerHTML='<table><thead><tr><td></td><th scope="col">예보대로였다</th><th scope="col">예보와 달랐다</th></tr></thead><tbody><tr><th scope="row">믿고 움직였다</th>'+cell(1,1)+cell(1,0)+'</tr><tr><th scope="row">따르지 않았다</th>'+cell(0,1)+cell(0,0)+'</tr></tbody></table>'}

/* ── 누르기 */
desk.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var g=b.dataset.go;
 if(b.dataset.n!=null){if(+b.dataset.n<=S.m)go(+b.dataset.n);else U.toast('앞 차례를 마치면 열립니다');return}
 if(b.dataset.q!=null){var i=+b.dataset.q,p=document.getElementById('wfa'+i),on=p.hidden;p.hidden=!on;b.setAttribute('aria-expanded',on);if(on&&S.q.indexOf(i)<0){S.q.push(i);save()}return}
 if(g==='next')go(S.n+1);
 else if(g==='card'){var r=range();S.o=Math.max(S.o,r[0])+1;keep(S.o-1);save();var c=$('.wf-c[data-c="'+S.o+'"]');if(!D.read){var f=$('.wf-l',c);f.outerHTML=lean(S.o)}c.hidden=false;next();$('h4',c).focus({preventScroll:true});var q=c.getBoundingClientRect();if(q.bottom>innerHeight-90)scrollBy({top:Math.min(q.bottom-innerHeight+110,q.top-80),behavior:still()?'auto':'smooth'})}
 else if(g==='line'){S.tap=1;save();draw();$('.wf-p h3').focus({preventScroll:true})}
 else if(g==='send'){var m=$('.wf-msg');if(!S.p||S.s<0||S.w<0){m.textContent=(!S.p?'결정을':S.s<0?'얼마나 확실한지를':'가장 무겁게 본 자료를')+' 골라 주세요.';return}go(last())}
 else if(g==='again'){delete log[D.id];store.set('ww-forecaster',JSON.stringify(log));table();open(D.id,1)}
 else if(g==='list'){url('',1);shut();scrollTo({top:scrollY+pick.getBoundingClientRect().top-76,behavior:still()?'auto':'smooth'});$('a',pick).focus({preventScroll:true})}});
function keep(i){if(S.st[i]==null&&!D.read)S.st[i]=i?S.st[i-1]||0:0}
desk.addEventListener('change',function(e){var t=e.target,l=t.closest('.wf-l');if(l){S.st[+l.dataset.i]=+t.value;S.o=Math.max(S.o,+l.dataset.i);save();return}
 if(t.name==='p')S.p=t.value;else if(t.name==='s')S.s=+t.value;else if(t.name==='w')S.w=+t.value;else return;$('.wf-msg').textContent='';save();pv()});
desk.addEventListener('submit',function(e){e.preventDefault()});
pick.addEventListener('click',function(e){var a=e.target.closest('a');if(!a||e.metaKey||e.ctrlKey)return;e.preventDefault();if(location.hash!=='#'+a.dataset.d)url('#'+a.dataset.d);open(a.dataset.d,1)});
done.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;e.preventDefault();url(a.getAttribute('href'));open(a.getAttribute('href').slice(1),1)});
addEventListener('popstate',function(){var k=location.hash.slice(1);if(by[k])open(k,1);else if(D)shut()});
table();marks();if(by[location.hash.slice(1)])open(location.hash.slice(1),1);
})();
