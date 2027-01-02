// 날씨 토론: 물음과 카드는 #db-d(빌드 때 debate.mjs 가 만듦)에 있고, 고른 편과 마음은 이 브라우저(ww-debate)에만 남는다
(function(){
'use strict';
var U=window.WWU,$=U.$,$$=U.$$,el=U.el,store=U.store,box=$('#db'),raw=$('#db-d');if(!box||!raw)return;
var T=JSON.parse(raw.textContent),by={};T.forEach(function(t,i){t.k=i;by[t.id]=t});
var log={};try{log=JSON.parse(store.get('ww-debate')||'{}')||{}}catch(e){}if(typeof log!=='object'||Array.isArray(log))log={};
var g=$('.db-g'),sky=$('.db-sky'),svg=$('svg',sky),pan=$('.db-p'),live=$('#db-live'),list=$('.db-l'),stt=$('.db-st',sky);
var MIND=['매우 그렇다','그런 편이다','잘 모르겠다','아닌 편이다','전혀 아니다'];
var still=function(){return matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.paper==='ink'};
var t,side,rnd,hand,hit,miss;
function save(){store.set('ww-debate',JSON.stringify(log))}
function rec(x){var r=log[x.id];return r&&typeof r==='object'?r:{}}
function put(k,v){var r=rec(t);r[k]=v;log[t.id]=r;save()}
function btn(s,c,f){var b=el('button',c,s);b.type='button';b.addEventListener('click',f);return b}
function name(s){return s==='y'?t.yes:t.no}
function opp(s){return s==='y'?'n':'y'}

/* ── 하늘과 전선: 왼쪽 따뜻한 공기(찬성), 오른쪽 찬 공기(반대). pos 는 경계가 놓인 자리(0~1) ── */
var NS='http://www.w3.org/2000/svg',W=0,H=0,pos=.5,goal=.5,ph=0,raf=0,last=0,clip,line,marks=[];
function S(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
(function(){var d=S('defs',{},svg),c=S('clipPath',{id:'db-cl'},d);clip=S('path',{},c);
 S('image',{href:'img/debate-warm.webp',preserveAspectRatio:'xMidYMax slice','class':'im'},svg);S('image',{href:'img/debate-cool.webp',preserveAspectRatio:'xMidYMax slice','class':'im','clip-path':'url(#db-cl)'},svg);
 S('path',{'class':'ln0'},svg);line=S('path',{'class':'ln'},svg);for(var i=0;i<9;i++)marks.push(S('path',{'class':i%2?'cm':'wm'},svg))})();
function X(y){var u=y/H;return W*pos+(u-.5)*-W*.07+Math.sin(u*5.2+ph)*W*.022+Math.sin(u*11+1.7-ph*.7)*W*.008}
function draw(){if(!W)return;var n=36,a='',i,y;for(i=0;i<=n;i++){y=H*i/n;a+=(i?'L':'M')+X(y).toFixed(1)+' '+y.toFixed(1)}
 line.setAttribute('d',a);$('.ln0',svg).setAttribute('d',a);clip.setAttribute('d',a+'L'+W+' '+H+'L'+W+' 0Z');
 var m=Math.max(5,Math.min(9,Math.round(H/58)));marks.forEach(function(p,i){if(i>=m){p.setAttribute('d','');return}
  var r=Math.max(9,Math.min(14,W*.014)),y=H*(i+.5)/m,x=X(y),dx=X(y+2)-X(y-2),an=Math.atan2(4,dx)*180/Math.PI-90;
  p.setAttribute('d',i%2?'M0 '+-r+'L'+-r*1.45+' 0L0 '+r+'Z':'M0 '+-r+'A'+r+' '+r+' 0 0 1 0 '+r+'Z');p.setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+an.toFixed(1)+')')})}
function size(){var r=sky.getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;svg.setAttribute('viewBox','0 0 '+W+' '+H);$$('.im',svg).forEach(function(m){m.setAttribute('width',W);m.setAttribute('height',H)});draw()}
function step(n){var d=Math.min(.04,(n-last)/1000||.016);last=n;pos+=(goal-pos)*(1-Math.exp(-d*3.4));ph+=d*Math.min(2.4,Math.abs(goal-pos)*26);
 if(Math.abs(goal-pos)<.0008){pos=goal;raf=0;draw();return}draw();raf=requestAnimationFrame(step)}
function front(p){goal=p;if(still()){pos=p;draw();return}if(!raf){last=performance.now();raf=requestAnimationFrame(step)}}
/* 내 쪽으로 밀린 만큼. 왼쪽이 내 편이면 경계가 왼쪽으로 온다 */
function push(v){front(.5+(side==='y'?-v:v))}
function state(s,lab){stt.textContent=s||'';stt.hidden=!s;sky.setAttribute('aria-label',lab||s||'')}
if(window.ResizeObserver)new ResizeObserver(size).observe(sky);else addEventListener('resize',size);

/* ── 화면 조각 ── */
function show(a,top){pan.textContent='';pan.appendChild(a);if(!top)return;var h=$('h3',a);if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
 var r=sky.getBoundingClientRect(),y=innerWidth<900?r.top-66:r.top-84;if(r.top<56||pan.getBoundingClientRect().top>innerHeight*.72)scrollBy({top:y,behavior:still()?'auto':'smooth'})}
function srcs(a){var p=el('p','db-s','출처 ');a.forEach(function(i,k){if(k)p.appendChild(document.createTextNode(' · '));var z=el('a','',t.src[i][0]);z.href=t.src[i][1];z.rel='noopener';p.appendChild(z)});return p}
function scale(h,cur,f){var d=el('div','db-m');d.setAttribute('role','group');d.setAttribute('aria-label',h);MIND.forEach(function(m,i){var b=btn(m,'',function(){$$('button',d).forEach(function(x){x.setAttribute('aria-pressed',x===b)});f(i)});b.setAttribute('aria-pressed',cur===i);d.appendChild(b)});return d}
function head(){$('.db-no').textContent='물음 '+(t.k+1)+' / '+T.length;$('.db-say').textContent=t.say;$('.db-ask').textContent=t.ask;$('.db-n.y',sky).textContent=t.yes;$('.db-n.n',sky).textContent=t.no;
 var p=$('.ws-f',box);if(p)p.remove();var f=FR[t.id];if(f)g.insertBefore(WWS.note('친구는 「'+name(f)+'」 쪽에 섰습니다. 맞은편에 서면 둘이 겨룰 수 있습니다.'),sky)}
function mine(){$$('.db-n',sky).forEach(function(b){b.classList.toggle('me',!!side&&b.classList.contains(side))});sky.classList.toggle('r',side==='y')}

/* 1. 마음과 편 */
function start(top){side=null;mine();var r=rec(t),a=el('div','db-k'),f=FR[t.id];
 a.appendChild(el('h3','','지금 마음은 어느 쪽인가요?'));
 a.appendChild(scale('지금 마음',r.m,function(i){put('m',i);delete log[t.id].e;save();front(.5+(2-i)*.11);live.textContent=MIND[i]+'에 표시했습니다'}));
 front(r.m==null?.5:.5+(2-r.m)*.11);state('','두 하늘이 맞닿아 있다. 왼쪽은 「'+t.yes+'」, 오른쪽은 「'+t.no+'」');
 a.appendChild(el('h3','db-h2','어느 편에 서 볼까요?'));a.appendChild(el('p','db-tx','마음과 다른 편에 서도 됩니다. 그쪽 근거가 더 잘 보입니다.'));
 var d=el('div','db-pick');['y','n'].forEach(function(s){var b=btn('',s,function(){begin(s)});b.appendChild(el('b','',name(s)));
  b.appendChild(el('small','',f&&f!==s?'친구의 맞은편':f===s?'친구와 같은 편':r[s]?'전에 서 본 편':'이 편에 서기'));d.appendChild(b)});a.appendChild(d);show(a,top)}

/* 2. 논점 셋 */
function mix(a,n){var s=n*7+3;return a.map(function(x){s=(s*73+41)%211;return[s,x]}).sort(function(p,q){return p[0]-q[0]}).map(function(p){return p[1]})}
function card(s,i){return t.pt[i][s==='y'?1:2]}
function begin(s){side=s;rnd=0;hit=0;miss=0;mine();hand=mix([0,1,2,3],t.k*2+(s==='y'?0:1)+5).map(function(i){return{i:i,c:i<3?card(s,i):t.by[s],used:false}});round(true)}
function round(top){miss=0;push(.15);state('논점 '+(rnd+1)+' / 3','맞은편 공기가 내 쪽으로 밀고 들어온다');
 var o=opp(side),c=card(o,rnd),a=el('div','db-k db-r'),l=el('div','db-op'),r=el('div','db-ha');
 l.appendChild(el('p','db-kn','논점 '+(rnd+1)+' / 3'));l.appendChild(el('h3','',t.pt[rnd][0]));
 var q=el('blockquote',o);q.appendChild(el('p','db-who','맞은편 「'+name(o)+'」'));q.appendChild(el('b','',c[0]));q.appendChild(el('p','',c[1]));l.appendChild(q);a.appendChild(l);
 r.appendChild(el('h4','','내 근거 카드'));r.appendChild(el('p','db-tx','열어서 읽어 보고, 이 말에 바로 답하는 카드를 내세요.'));
 var u=el('ul','db-hand');hand.forEach(function(h,k){if(h.used)return;u.appendChild(row(h,k,u))});r.appendChild(u);a.appendChild(r);show(a,top)}
function row(h,k,u){var li=el('li'),b=btn(h.c[0],'db-t',function(){var on=b.getAttribute('aria-expanded')!=='true';$$('li',u).forEach(function(x){$('.db-t',x).setAttribute('aria-expanded','false');$('.db-b',x).hidden=true});b.setAttribute('aria-expanded',on);d.hidden=!on}),d=el('div','db-b');
 b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','db-b'+k);d.id='db-b'+k;d.hidden=true;d.appendChild(el('p','',h.c[1]));
 d.appendChild(btn('이 카드로 답하기','btn line db-go',function(){play(h,li,d)}));li.appendChild(b);li.appendChild(d);return li}
function play(h,li,d){if(h.i===rnd){h.used=true;if(!miss)hit++;held(h);return}
 miss++;push(Math.min(.3,.15+miss*.07));state('밀리는 중','맞은편 공기가 내 쪽으로 더 밀고 들어온다');li.classList.add('off');$('.db-go',d).remove();
 var w=h.i===3?t.by[side][3]:'사실이지만 이 말에 대한 답은 아닙니다. 「'+t.pt[h.i][0]+'」라고 물을 때 꺼낼 카드입니다.',p=el('p','db-w');p.appendChild(el('b','','비껴갔습니다'));p.appendChild(document.createTextNode(w));d.appendChild(p);live.textContent='비껴갔습니다. '+w;if(h.i===3)h.used=true}
function held(h){front(.5);state('버텼습니다','경계가 가운데로 돌아왔다');var o=opp(side),c=card(o,rnd),a=el('div','db-k'),p=el('p','db-kn','논점 '+(rnd+1)+' / 3');a.appendChild(p);
 a.appendChild(el('h3','','맞받았습니다'));a.appendChild(el('p','db-q',t.pt[rnd][0]));a.appendChild(pair(rnd));
 a.appendChild(btn(rnd<2?'다음 논점':'토론 정리하기','btn db-nx',function(){if(rnd<2){rnd++;round(true)}else end(true)}));live.textContent='맞받았습니다. '+h.c[0];show(a,true)}
function pair(i){var d=el('div','db-pair');['y','n'].forEach(function(s){var c=card(s,i),q=el('blockquote',s);q.appendChild(el('p','db-who',(s===side?'나 ':'맞은편 ')+'「'+name(s)+'」'));q.appendChild(el('b','',c[0]));q.appendChild(el('p','',c[1]));q.appendChild(srcs(c[2]));d.appendChild(q)});return d}

/* 3. 정리 */
function sec(h,a){var s=el('section','db-e');s.appendChild(el('h4','',h));a.forEach(function(x){s.appendChild(x)});return s}
function two(a){var d=el('div','db-pair');['y','n'].forEach(function(s,i){var q=el('div',s);q.appendChild(el('p','db-who','「'+name(s)+'」'));q.appendChild(el('p','',a[i]));d.appendChild(q)});return d}
function end(top){put(side,1);front(.5);state('정체전선','두 공기가 가운데에서 맞서 경계가 멈추었다');table();var a=el('div','db-k db-f'),r=rec(t);
 a.appendChild(el('h3','','전선이 멈췄습니다'));a.appendChild(el('p','db-tx',(hit===3?'세 논점 모두 한 번에 맞받았습니다.':hit?'세 논점 가운데 '+hit+'개를 한 번에 맞받았습니다.':'돌아가기는 했지만 세 논점을 모두 맞받았습니다.')+' 어느 쪽도 상대를 밀어내지 못했습니다. 물음이 아직 열려 있다는 뜻입니다.'));
 var u=el('ul','db-ok');t.ok.forEach(function(x){u.appendChild(el('li','',x))});a.appendChild(sec('두 편이 함께 인정하는 것',[u]));
 a.appendChild(sec('아직 모르는 것',[el('p','',t.dunno)]));a.appendChild(sec('무엇을 더 무겁게 보나',[two(t.val)]));
 var l=el('dl');t.real.forEach(function(x){l.appendChild(el('dt','',x[0]));var d=el('dd');d.appendChild(el('p','',x[1]));d.appendChild(srcs(x[2]));l.appendChild(d)});a.appendChild(sec('실제로는 이렇게 하고 있습니다',[l]));
 a.appendChild(sec('이런 일이 밝혀진다면 마음이 바뀔 만합니다',[two(t.turn)]));
 var m=el('p','db-tx db-mv'),mv=function(){var q=rec(t);if(q.e==null){m.textContent='';m.hidden=true;return}m.hidden=false;var k=q.m==null?0:Math.abs(q.e-q.m);m.textContent=q.m==null?'「'+MIND[q.e]+'」에 표시했습니다.':k===0?'처음과 같은 자리입니다. 근거를 알고 같은 자리에 서는 것은 처음과 다릅니다.':'처음 「'+MIND[q.m]+'」에서 '+k+'칸 옮겨 「'+MIND[q.e]+'」가 되었습니다.'};
 a.appendChild(sec('지금은 마음이 어떤가요?',[scale('토론 뒤의 마음',r.e,function(i){put('e',i);mv();live.textContent=m.textContent;front(.5+(2-i)*.11);state('지금 내 마음','경계가 내 마음만큼 옮겨 갔다')}),m]));mv();
 var n=null;for(var k=1;k<T.length;k++){var x=T[(t.k+k)%T.length];if(!rec(x).y&&!rec(x).n){n=x;break}}
 var b=el('div','db-a'),o=opp(side);b.appendChild(btn('맞은편에 서 보기','btn db-nx',function(){begin(o)}));b.appendChild(btn('친구에게 맞은편 맡기기','btn line',function(){WWS.open({h:'맞은편 맡기기',u:WWS.here()+'#'+t.id+'.'+side,say:[['토론','날씨 토론\n「'+t.say+'」\n나는 「'+name(side)+'」 쪽에 섰어요. 맞은편에 서 보실래요?'],['물음만','「'+t.say+'」 어떻게 생각하세요?']]})}));
 if(n)b.appendChild(btn('다음 물음','btn line',function(){open(n,true)}));a.appendChild(b);
 t.doc.forEach(function(d){var z=el('a','db-doc'),i=el('img');z.href=d.h;i.src='img/'+d.i+'-800.webp';i.alt=d.alt;i.width=800;i.height=600;i.loading='lazy';i.decoding='async';i.onerror=function(){i.remove();z.classList.add('no')};z.appendChild(i);var s=el('span');s.appendChild(el('small','','이어 읽기'));s.appendChild(el('b','',d.t));z.appendChild(s);a.appendChild(z)});
 show(a,top);live.textContent='토론을 마쳤습니다. 정리를 읽어 보세요'}

/* 물음 목록 */
function table(){var u=$('ul',list),n=0;u.textContent='';T.forEach(function(x){var r=rec(x),c=(r.y?1:0)+(r.n?1:0),li=el('li'),b=btn('','',function(){open(x,true)});if(c)n++;b.appendChild(el('span','',x.say));b.appendChild(el('em',c?'on':'',c===2?'양쪽 다 서 봄':c?'한쪽에 서 봄':'아직'));if(t&&x===t)b.setAttribute('aria-current','true');li.appendChild(b);u.appendChild(li)});
 $('.db-ls',list).textContent=n?'여덟 물음 가운데 '+n+'개에서 겨뤄 보았습니다.'.replace('여덟',T.length===8?'여덟':T.length):'마음 가는 물음부터 골라도 됩니다.';$('.db-x',list).hidden=!n}
$('.db-x',list).addEventListener('click',function(){log={};save();open(T[0],true)});
function open(x,move){t=x;head();table();start(false);if(move){history.replaceState(null,'','#'+t.id);g.scrollIntoView({block:'start',behavior:still()?'auto':'smooth'});$('.db-say').focus({preventScroll:true})}}
/* 주소 뒤의 .y .n 은 이 물음을 보낸 친구가 선 편이다 */
var FR={};function fromHash(){var m=[];try{m=decodeURIComponent(location.hash.slice(1)).split('.')}catch(e){}var x=by[m[0]];if(x&&(m[1]==='y'||m[1]==='n'))FR[x.id]=m[1];return x}
addEventListener('hashchange',function(){var x=fromHash();if(x&&(x!==t||FR[x.id]))open(x)});
g.hidden=list.hidden=false;var f=fromHash();if(!f)for(var i=0;i<T.length;i++){var q=rec(T[i]);if(!q.y&&!q.n){f=T[i];break}}open(f||T[0]);pos=goal;size();
})();
