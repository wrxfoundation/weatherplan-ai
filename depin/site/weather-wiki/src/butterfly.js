// 날씨 나비효과: 지도를 움직이고, 고리를 따라가고, 지나온 사슬을 적는다. 자료는 쪽 안의 #bf-d(butterfly.mjs 가 만듦)
(function(){var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))},R=$('#bf');if(!R)return;
var D=JSON.parse($('#bf-d').textContent),N=D.N,E=D.E,Q=D.Q,G=$('.bf-g',R),M=$('#bf-m'),WD=$('.bf-w',M),C=$('#bf-c'),T=$('.bf-t',R),F=$('.bf-f',M),LV=$('#bf-live'),KEY='ww-butterfly';
var still=function(){return matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.paper==='ink'};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var K={S:'근거 있음',D:'학자들이 다툼',X:'아닌 것으로 봄'},ARW='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg>';
var out=N.map(function(){return[]}),inn=N.map(function(){return[]}),id={};N.forEach(function(n,i){id[n.id]=i});E.forEach(function(e,i){out[e.a].push(i);inn[e.b].push(i)});
var edge=function(a,b){for(var i=0;i<out[a].length;i++)if(E[out[a][i]].b===b)return out[a][i];return-1};
// 이 브라우저에 남은 것
var st={n:{},e:{},all:0};try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');(o.n||[]).forEach(function(k){if(k in id)st.n[id[k]]=1});(o.e||[]).forEach(function(k){var p=k.split('>'),x=p[0]in id&&p[1]in id?edge(id[p[0]],id[p[1]]):-1;if(x>=0)st.e[x]=1});st.all=o.all?1:0}catch(e){}
var save=function(){try{localStorage.setItem(KEY,JSON.stringify({n:Object.keys(st.n).map(function(i){return N[i].id}),e:Object.keys(st.e).map(function(i){return N[E[i].a].id+'>'+N[E[i].b].id}),all:st.all}))}catch(e){}};
var tr=[],cur=-1,rt=-1; // 지나온 사슬, 지금 사건, 고른 물음
G.hidden=false;
// 지도 그리기
var curve=function(e){var a=N[e.a].p,b=N[e.b].p,x=a[0]+50,y=a[1],u=b[0]-58,v=b[1],h=Math.max(34,(u-x)*.5);return'M'+x+' '+y+'C'+(x+h)+' '+y+' '+(u-h)+' '+v+' '+u+' '+v};
WD.style.width=D.W+'px';WD.style.height=D.H+'px';
WD.innerHTML='<svg width="'+D.W+'" height="'+D.H+'" viewBox="0 0 '+D.W+' '+D.H+'" aria-hidden="true">'+D.iso.map(function(d,i){return'<path class="iso i'+i+'" d="'+d+'"/>'}).join('')
 +E.map(function(e,i){var b=N[e.b].p;return'<g class="bf-e '+e.k+'" data-e="'+i+'"><path class="ln" d="'+curve(e)+'"/><path class="hd" d="M'+(b[0]-65)+' '+(b[1]-7)+'l9 7-9 7"/></g>'}).join('')
 +'<path class="bf-fly" d=""/></svg>'+N.map(function(n,i){var c=D.C&&n.k>=0?' style="--kx:'+(n.k%12)+';--ky:'+Math.floor(n.k/12)+'"':'',y=n.y<0?'옛날':Math.floor(n.y);
 return'<button type="button" tabindex="-1" class="bf-p'+(n.k>=0?' pic':'')+(inn[i].length?'':' root')+'" data-i="'+i+'" style="left:'+n.p[0]+'px;top:'+n.p[1]+'px"><span class="o"'+c+'>'+(n.k>=0?'':D.I[n.c])+'<i>'+y+'</i></span><span class="lb">'+esc(n.t)+'</span></button>'}).join('')
 +'<div class="bf-b" aria-hidden="true"><svg viewBox="-16 -14 32 28"><g class="wl"><path d="M0-1C-4-11-14-13-14.500-7-15-2-8 1 0 1Z"/><path d="M0 1C-7 1-11 5-9 9-7 12.500-1 9 0 3Z"/></g><g class="wr"><path d="M0-1C4-11 14-13 14.500-7 15-2 8 1 0 1Z"/><path d="M0 1C7 1 11 5 9 9 7 12.500 1 9 0 3Z"/></g><path class="bd" d="M0-5V7"/></svg></div>';
var P=$$('.bf-p',WD),L=$$('.bf-e',WD),FLY=$('.bf-fly',WD),B=$('.bf-b',WD);
var paint=function(){var onp={},one={};tr.forEach(function(i,j){onp[i]=1;if(j)one[edge(tr[j-1],i)]=1});
 P.forEach(function(b,i){var n=N[i],see=st.all||st.n[i],nx=cur>=0&&(out[cur].some(function(x){return E[x].b===i})||inn[cur].some(function(x){return E[x].a===i}));b.classList.toggle('see',!!see);b.classList.toggle('on',!!onp[i]);b.classList.toggle('cur',i===cur);b.classList.toggle('nx',nx);b.setAttribute('aria-label',n.w+' '+(see||b.classList.contains('root')?n.t:'아직 가 보지 않은 사건'))});
 L.forEach(function(g,i){g.classList.toggle('see',!!(st.all||st.e[i]));g.classList.toggle('on',!!one[i]);g.classList.toggle('nx',cur>=0&&(E[i].a===cur||E[i].b===cur))});
 WD.classList.toggle('go',cur>=0);$('.bf-n',M).innerHTML='고리 <b>'+Object.keys(st.e).length+'</b> / '+E.length;$('.bf-a',R).setAttribute('aria-pressed',st.all?'true':'false');$('.bf-a',R).textContent=st.all?'다시 접기':'모두 펼치기'};
// 카메라: 가운데(x, y)와 배율 k
var cam={x:0,y:0,k:.2},mv=0,sz=function(){return[M.clientWidth,M.clientHeight]},full=function(){return M.classList.contains('full')};
var mink=function(){var s=sz();return Math.min(s[0]/D.W,s[1]/D.H)*.98},clamp=function(c){var s=sz();c.k=Math.max(mink(),Math.min(1.5,c.k));var hx=s[0]/2/c.k,hy=s[1]/2/c.k;c.x=hx*2>=D.W?D.W/2:Math.max(hx-60,Math.min(D.W-hx+60,c.x));c.y=hy*2>=D.H?D.H/2:Math.max(hy-60,Math.min(D.H-hy+60,c.y));return c};
var lk='';var draw=function(){var s=sz();WD.style.transform='translate('+(s[0]/2-cam.x*cam.k).toFixed(2)+'px,'+(s[1]/2-cam.y*cam.k).toFixed(2)+'px) scale('+cam.k.toFixed(4)+')';var q=(Math.round(cam.k*25)/25||.04).toFixed(2);if(q!==lk){lk=q;WD.style.setProperty('--k',q);WD.classList.toggle('far',cam.k<.57);WD.classList.toggle('mini',cam.k<.24)}};
var ease=function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
var fly=function(to,ms){clamp(to);cancelAnimationFrame(mv);if(still()||!ms){cam=to;draw();return}var f={x:cam.x,y:cam.y,k:cam.k},t0=performance.now();(function step(t){var p=Math.min(1,Math.max(0,(t-t0)/ms)),q=ease(p);cam={x:f.x+(to.x-f.x)*q,y:f.y+(to.y-f.y)*q,k:f.k*Math.pow(to.k/f.k,q)};draw();if(p<1)mv=requestAnimationFrame(step)})(t0)};
var over=function(ms){var s=sz(),k=Math.max(mink(),s[1]/D.H*.97);fly({x:k*D.W>s[0]*1.05?D.W*.52:D.W/2,y:D.H/2,k:k},ms)};
// 지금 사건과 앞뒤 이웃이 들어오게
var frame=function(i,ms){var s=sz(),w=s[0]<700,up=full()?Math.min(230,s[1]*.34):0,l=out[i].map(function(x){return E[x].b}).concat(tr.length>1&&tr.indexOf(i)>0?[tr[tr.indexOf(i)-1]]:inn[i].map(function(x){return E[x].a}).slice(0,1)).concat([i]),xs=l.map(function(j){return N[j].p[0]}),ys=l.map(function(j){return N[j].p[1]}),x0=Math.min.apply(0,xs)-90,x1=Math.max.apply(0,xs)+90,y0=Math.min.apply(0,ys)-90,y1=Math.max.apply(0,ys)+105,
 k=Math.min(w?.8:.95,Math.max(w?.6:.66,Math.min(s[0]/(x1-x0),(s[1]-up)/(y1-y0)))),hx=s[0]/2/k-95,lift=up/2/k,hy=(s[1]-up)/2/k-100,n=N[i].p;fly({x:Math.max(n[0]-hx,Math.min(n[0]+hx,(x0+x1)/2)),y:Math.max(n[1]-hy,Math.min(n[1]+hy,(y0+y1)/2))+lift,k:k},ms)};
// 나비
var perch=function(i){B.style.transform='translate('+(N[i].p[0]+30)+'px,'+(N[i].p[1]-44)+'px) rotate(18deg)'};
var wing=function(x,done){var e=E[x],rev=cur===e.a&&tr[0]===e.a&&tr.length>1;if(still()){perch(cur);done();return}FLY.setAttribute('d',curve(e));var len=FLY.getTotalLength(),t0=performance.now(),ms=Math.min(1500,Math.max(900,len*3)),my=++flight;B.classList.add('fl');FLY.style.strokeDasharray=len;
 (function step(t){if(my!==flight)return;var p=Math.min(1,Math.max(0,(t-t0)/ms)),q=ease(p),z=rev?1-q:q,a=FLY.getPointAtLength(len*z),b=FLY.getPointAtLength(Math.min(len,len*z+2)),lift=Math.sin(p*Math.PI)*-26+Math.sin(p*19)*7;FLY.style.strokeDashoffset=rev?-len*z:len*(1-z);
  B.style.transform='translate('+(a.x+(q*30))+'px,'+(a.y+lift-44*q)+'px) rotate('+(Math.atan2(b.y-a.y,b.x-a.x)*35/Math.PI+18+Math.sin(p*13)*8)+'deg)';if(p<1)requestAnimationFrame(step);else{B.classList.remove('fl');FLY.setAttribute('d','');perch(cur);done()}})(t0)},flight=0;
var ring=function(i){if(still())return;P[i].classList.remove('hit');void P[i].offsetWidth;P[i].classList.add('hit')};
// 카드
var srcs=function(a){return a.length?'<details class="bf-s"><summary>출처 '+a.length+'개</summary><ul>'+a.map(function(j){return'<li><a href="'+esc(D.S[j][1])+'" target="_blank" rel="noopener">'+esc(D.S[j][0])+'</a></li>'}).join('')+'</ul></details>':''};
var more=0;var ques=function(){var h='<div class="bf-q"><h2>무엇이 궁금한가요</h2><ol>'+Q.map(function(q,i){var ok=q.p.every(function(n,j){return!j||st.e[edge(q.p[j-1],n)]});return'<li'+(i>7&&!more?' hidden':'')+'><button type="button" data-q="'+i+'"><span>'+esc(q.q)+'</span><small>'+(ok?'<b>다 봄</b>':'고리 '+(q.p.length-1)+'개')+'</small></button></li>'}).join('')+'</ol>'+(more?'':'<button type="button" class="btn line bf-mo">물음 '+(Q.length-8)+'개 더 보기</button>')+'<p class="bf-hint">지도의 동그라미를 바로 눌러도 그 사건부터 시작합니다.</p></div>';C.innerHTML=h;C.className='bf-c ask'};
var nextq=function(){for(var i=1;i<=Q.length;i++){var j=(Math.max(rt,-1)+i)%Q.length;if(!Q[j].p.every(function(n,k){return!k||st.e[edge(Q[j].p[k-1],n)]}))return j}return(rt+1)%Q.length};
var card=function(x){var n=N[cur],q=rt>=0?Q[rt]:null,pos=q?q.p.indexOf(cur):-1,end=q&&pos===q.p.length-1,nx=q&&pos>=0&&!end?edge(cur,q.p[pos+1]):-1,o=out[cur].slice().sort(function(a,b){return(b===nx)-(a===nx)}),back=inn[cur].filter(function(y){return tr.indexOf(E[y].a)<0}),h='';
 if(q)h+='<p class="bf-r"><span>'+esc(q.q)+'</span><b>'+(pos>=0?pos+1:'옆길')+(pos>=0?' / '+q.p.length:'')+'</b></p>';
 h+='<div class="bf-x'+(n.d?'':' noi')+'">';
 if(x>=0){var e=E[x];h+='<section class="bf-y '+e.k+'"><h3>'+esc(e.q)+'</h3><p>'+esc(e.y)+'</p><p class="bf-v"><i class="'+e.k+'"></i>'+K[e.k]+'</p>'+srcs(e.s)+'</section>'}
 h+='<section class="bf-ev">'+(n.d?'<img src="img/'+esc(n.d.i)+'-800.webp" width="800" height="600" alt="'+esc(n.d.a)+'">':'')+'<p class="bf-w2">'+esc(n.w)+'</p><h2>'+esc(n.t)+'</h2><p>'+esc(n.l)+'</p>'+(n.d?'<a class="bf-d" href="'+esc(n.d.h)+'">글 읽기 <b>'+esc(n.d.t)+'</b></a>':srcs(n.s))+'</section><section class="bf-go">';
 if(end)h+='<div class="bf-end"><h3>물음의 끝</h3><p>고리 '+(q.p.length-1)+'개를 지나 여기까지 왔습니다.</p><button type="button" class="btn bf-nq" data-q="'+nextq()+'"><b>다음 물음</b><span>'+esc(Q[nextq()].q)+'</span></button></div>';
 if(o.length)h+='<h3>'+(end?'여기서 더 가기':'그래서')+'</h3><ul>'+o.map(function(y){return'<li><button type="button" data-e="'+y+'"'+(y===nx?' class="nx"':'')+'><i class="'+E[y].k+'"></i><span>'+esc(E[y].q)+'</span>'+(st.e[y]?'<small>봤음</small>':'')+ARW+'</button></li>'}).join('')+'</ul>';
 else if(!end)h+='<div class="bf-end"><h3>사슬의 끝</h3><p>우리가 찾은 고리는 여기까지입니다.</p><button type="button" class="btn bf-nq" data-q="'+nextq()+'"><b>다른 물음</b><span>'+esc(Q[nextq()].q)+'</span></button></div>';
 if(back.length)h+='<h3>'+(tr.length>1?'이어진 다른 앞일':'앞일로 거슬러 가기')+'</h3><ul>'+back.map(function(y){var a=N[E[y].a];return'<li><button type="button" data-k="'+y+'"><i class="'+E[y].k+'"></i><span>'+esc(a.w+', '+a.t)+'</span>'+ARW+'</button></li>'}).join('')+'</ul>';
 h+='<button type="button" class="btn line bf-home">물음 목록</button></section></div>';C.innerHTML=h;C.className='bf-c'};
// 지나온 사슬
var trail=function(){T.hidden=tr.length<2;if(T.hidden)return;T.innerHTML='<h2>지나온 사슬</h2><ol>'+tr.map(function(i,j){var n=N[i],e=j<tr.length-1?E[edge(i,tr[j+1])]:0;return'<li><button type="button" data-t="'+i+'"><small>'+esc(n.w)+'</small><b>'+esc(n.t)+'</b></button><p>'+esc(n.l)+'</p>'+(e?'<p class="bf-j"><i class="'+e.k+'"></i>'+esc(e.q)+'</p>':'')+'</li>'}).join('')+'</ol><div class="bf-cp"><button type="button" class="btn line" data-cp="t">사슬을 글로 복사</button><button type="button" class="btn line" data-cp="l">주소 복사</button></div>'};
var words=function(){var s={},t=(rt>=0&&tr[0]===Q[rt].p[0]?Q[rt].q+'\n\n':'')+tr.map(function(i,j){var n=N[i],x=j<tr.length-1?edge(i,tr[j+1]):-1;n.s.forEach(function(k){s[k]=1});if(x>=0)E[x].s.forEach(function(k){s[k]=1});return n.w+', '+n.t+'\n'+n.l+(x>=0?'\n\n'+E[x].q+'?\n'+E[x].y+(E[x].k==='S'?'':' ('+K[E[x].k]+')'):'')}).join('\n\n');return t+'\n\n출처\n'+Object.keys(s).map(function(k){return D.S[k][0]+' '+D.S[k][1]}).join('\n')+'\n날씨위키 '+addr()};
var addr=function(){return location.href.split('#')[0]+'#'+tr.map(function(i){return N[i].id}).join('.')};
var copy=function(t,b){var ok=function(){var o=b.textContent;b.textContent='복사했습니다';LV.textContent='복사했습니다';setTimeout(function(){b.textContent=o},1800)},old=function(){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy')&&ok()}catch(e){}a.remove()};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,old);else old()};
var hash=function(){try{history.replaceState(null,'',tr.length?'#'+tr.map(function(i){return N[i].id}).join('.'):location.pathname+location.search)}catch(e){}};
// 크게 보기에서 아래에 뜨는 짧은 칸
var foot=function(){if(!full()||cur<0){F.hidden=true;return}var n=N[cur];F.hidden=false;F.innerHTML='<p><small>'+esc(n.w)+'</small><b>'+esc(n.t)+'</b></p><p>'+esc(n.l)+'</p>'+(out[cur].length?'<div>'+out[cur].map(function(y){return'<button type="button" data-e="'+y+'"><i class="'+E[y].k+'"></i>'+esc(E[y].q)+'</button>'}).join('')+'</div>':'')};
var show=function(x,quiet){paint();card(x);trail();foot();hash();var n=N[cur];if(!quiet)LV.textContent=(x>=0?E[x].q+'. ':'')+n.w+', '+n.t};
// 움직이기
var sight=function(){if(full())return;var r=M.getBoundingClientRect(),h=innerHeight;if(r.top<50||r.bottom>h-120)M.scrollIntoView({block:'start',behavior:still()?'auto':'smooth'})};
var start=function(i,q){rt=q===undefined?-1:q;tr=[i];cur=i;st.n[i]=1;save();flight++;FLY.setAttribute('d','');B.classList.remove('fl');perch(i);B.classList.add('on');show(-1);frame(i,still()?0:1100);ring(i);sight()};
var go=function(x,back){var e=E[x],i=tr.indexOf(back?e.b:e.a);if(back)tr=[e.a].concat(i>=0?tr.slice(i):[e.b]);else tr=(i>=0?tr.slice(0,i+1):[e.a]).concat([e.b]);cur=back?e.a:e.b;st.n[e.a]=st.n[e.b]=1;st.e[x]=1;save();
 B.classList.add('on');C.classList.add('wait');P[cur].classList.add('see');frame(cur,still()?0:1300);sight();paint();L[x].classList.add('new');wing(x,function(){L[x].classList.remove('new');show(x);ring(cur);C.classList.remove('wait')})};
R.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;var d=b.dataset;
 if(d.q!==undefined){start(Q[+d.q].p[0],+d.q);if(M.contains(document.activeElement)===false)C.focus({preventScroll:true})}
 else if(d.e!==undefined)go(+d.e);else if(d.k!==undefined)go(+d.k,1);
 else if(d.t!==undefined){var i=+d.t,j=tr.indexOf(i);cur=i;perch(i);show(j>0?edge(tr[j-1],i):-1);frame(i,800);sight()}
 else if(d.n!==undefined)start(id[d.n]);
 else if(d.cp)copy(d.cp==='l'?addr():words(),b);
 else if(d.z)zoom(d.z,b);
 else if(b.classList.contains('bf-mo')){more=1;ques();var f=$('[data-q="8"]',C);f&&f.focus()}
 else if(b.classList.contains('bf-home')){tr=[];cur=-1;rt=-1;B.classList.remove('on');paint();ques();trail();hash();over(900);sight();C.focus({preventScroll:true})}
 else if(b.classList.contains('bf-a')){st.all=st.all?0:1;save();paint();if(cur<0)over(600)}
 else if(d.i!==undefined&&!drag){var p=+d.i;if(cur>=0&&p!==cur){var y=edge(cur,p),z=edge(p,cur);if(y>=0){go(y);return}if(z>=0&&tr.indexOf(p)<0){go(z,1);return}}if(p===cur){frame(p,500);ring(p);return}if(tr.indexOf(p)>=0){cur=p;perch(p);var w=tr.indexOf(p);show(w?edge(tr[w-1],p):-1);frame(p,700)}else start(p)}});
var zoom=function(z,b){if(z==='all')return over(600);if(z==='full'){var on=M.classList.toggle('full');document.documentElement.classList.toggle('bf-lock',on);b.setAttribute('aria-pressed',on?'true':'false');b.textContent=on?'닫기':'크게 보기';foot();cur>=0?frame(cur,0):over(0);return}fly({x:cam.x,y:cam.y,k:cam.k*(z==='in'?1.5:1/1.5)},350)};
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&full()){zoom('full',$('[data-z="full"]',M));$('[data-z="full"]',M).focus()}});
// 끌기와 두 손가락
var pt={},drag=0,d0=0,sx=0,sy=0,cnt=function(){return Object.keys(pt)};
M.addEventListener('pointerdown',function(e){if(e.target.closest('.bf-z,.bf-f')||e.button>0)return;cancelAnimationFrame(mv);pt[e.pointerId]=[e.clientX,e.clientY];if(cnt().length===1){drag=0;sx=e.clientX;sy=e.clientY}d0=0});
addEventListener('pointermove',function(e){var p=pt[e.pointerId];if(!p)return;var k=cnt();if(k.length>1){var o=pt[k[0]==e.pointerId?k[1]:k[0]],r=M.getBoundingClientRect(),d=Math.hypot(e.clientX-o[0],e.clientY-o[1]),mx=(e.clientX+o[0])/2-r.left-r.width/2,my=(e.clientY+o[1])/2-r.top-r.height/2;if(d0){var nk=Math.max(mink(),Math.min(1.5,cam.k*d/d0));cam.x+=mx/cam.k-mx/nk;cam.y+=my/cam.k-my/nk;cam.k=nk;clamp(cam);draw()}d0=d;drag=1}
 else{if(!drag&&Math.hypot(e.clientX-sx,e.clientY-sy)<6)return;drag=1;M.classList.add('drag');cam.x-=(e.clientX-p[0])/cam.k;cam.y-=(e.clientY-p[1])/cam.k;clamp(cam);draw()}pt[e.pointerId]=[e.clientX,e.clientY]});
['pointerup','pointercancel'].forEach(function(t){addEventListener(t,function(e){if(!pt[e.pointerId])return;delete pt[e.pointerId];d0=0;if(!cnt().length){M.classList.remove('drag');setTimeout(function(){drag=0},0)}})});
M.addEventListener('wheel',function(e){if(!(e.ctrlKey||e.metaKey||full()))return;e.preventDefault();var r=M.getBoundingClientRect(),mx=e.clientX-r.left-r.width/2,my=e.clientY-r.top-r.height/2,nk=Math.max(mink(),Math.min(1.5,cam.k*Math.exp(-e.deltaY*.0022)));cancelAnimationFrame(mv);cam.x+=mx/cam.k-mx/nk;cam.y+=my/cam.k-my/nk;cam.k=nk;clamp(cam);draw()},{passive:false});
var rw=0;addEventListener('resize',function(){var w=M.clientWidth;if(w===rw&&!full())return;rw=w;cur>=0?frame(cur,0):over(0)});rw=M.clientWidth;
// 주소에 적힌 사슬로 열기
var open=function(){var h=decodeURIComponent(location.hash.slice(1)).split('.').map(function(k){return k in id?id[k]:-1});if(!h.length||h.some(function(i){return i<0})||h.some(function(i,j){return j&&edge(h[j-1],i)<0}))return false;tr=h;cur=h[h.length-1];h.forEach(function(i,j){st.n[i]=1;if(j)st.e[edge(h[j-1],i)]=1});Q.forEach(function(q,i){if(rt<0&&h.every(function(n,j){return q.p[j]===n}))rt=i});save();B.classList.add('on');perch(cur);show(h.length>1?edge(h[h.length-2],cur):-1,1);frame(cur,0);return true};
paint();if(!open()){ques();over(0)}
addEventListener('hashchange',function(){rt=-1;open()})})();
