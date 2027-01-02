// 오늘의 날씨 세 문제. 문제는 #qz-d(빌드 때 quiz.mjs 가 만듦)에, 고른 답은 이 브라우저(ww-quiz)에만 있다
// 주소: #a=1 첫 화면에서 고른 답 · #q=12 또는 #q=12.1 문제 하나(뒤는 친구의 답) · #c=12.7.45.101 문제 셋과 친구의 답. 문제 번호는 바뀌지 않는다(quiz-data.mjs 의 차례)
(function(){
'use strict';
var U=window.WWU,$=U.$,el=U.el,store=U.store,box=$('#qz'),raw=$('#qz-d');if(!box||!raw)return;
var Q=JSON.parse(raw.textContent),N=Q.length,g=$('.qz-g',box),C=$('.qz-c',box),P=$('.qz-p',box),live=$('#qz-live'),past=$('.qz-l',box);
var V=['아니다','맞다'],ORD=['첫','두','세'],CNT=['하나도 못 맞혔습니다','하나를 맞혔습니다','둘을 맞혔습니다','셋을 모두 맞혔습니다'],today=QZnow();
var log={};try{log=JSON.parse(store.get('ww-quiz')||'{}')||{}}catch(e){}if(typeof log!=='object'||Array.isArray(log))log={};
var ids,key,ans,fr,mode,at;
var calm=function(){return matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.paper==='ink'};
function save(){var k=Object.keys(log);if(k.length>90)k.slice(0,k.length-90).forEach(function(x){delete log[x]});store.set('ww-quiz',JSON.stringify(log))}
function dateOf(d){var t=new Date((20820+d)*864e5);return t.getUTCMonth()+1+'월 '+t.getUTCDate()+'일'}
function btn(t,c,f){var b=el('button',c,t);b.type='button';b.addEventListener('click',f);return b}
function ok(i,a){return a===Q[i][1]}
function hit(l){return ids.reduce(function(n,q,i){return n+(ok(q,l[i])?1:0)},0)}
function marks(l){return ids.map(function(q,i){return ok(q,l[i])?'●':'○'}).join('')}
function done(){return ids.every(function(q,i){return ans[i]===0||ans[i]===1})}
function load(list,k,m,f){ids=list;key=k;mode=m;fr=f||null;var l=log[k];ans=l&&Array.isArray(l)?l.slice(0,ids.length):[];at=0;while(at<ids.length&&ans[at]!=null)at++;draw()}
function day(d,f){box.dataset.d=d;load(QZday(N,d),'d'+d,'day',f)}
/* ── 몇 번째인지: 푼 문제는 눌러서 다시 볼 수 있다 ── */
function steps(){P.textContent='';P.hidden=ids.length<2;ids.forEach(function(q,i){var li=el('li'),a=ans[i],b=btn('',a==null?'':ok(q,a)?'y':'n',function(){at=i;draw(true)});b.disabled=a==null&&i!==next();b.setAttribute('aria-label',(i+1)+'번째 문제, '+(a==null?'아직 안 풂':ok(q,a)?'맞힘':'틀림'));if(i===at)b.setAttribute('aria-current','step');li.appendChild(b);P.appendChild(li)});
  if(done()&&ids.length>1){var z=el('li'),b=btn('결과','t',function(){at=ids.length;draw(true)});if(at>=ids.length)b.setAttribute('aria-current','step');z.appendChild(b);P.appendChild(z)}}
function next(){for(var i=0;i<ids.length;i++)if(ans[i]==null)return i;return ids.length}
function head(){if(mode==='day'){var d=+box.dataset.d;return d===today?dateOf(d)+', 오늘의 문제':dateOf(d)+'의 문제'}return mode==='one'?'친구가 낸 문제':'친구가 보낸 세 문제'}
function draw(move){steps();C.textContent='';
  if(!done()&&(fr||mode==='one')&&at===next()&&!at){var t=mode==='one'?(fr?'친구는 이미 답을 골랐습니다. 먼저 고르면 친구의 답이 보입니다.':'친구가 이 문제를 보냈습니다.'):'친구가 푼 세 문제입니다. 하나씩 풀면 친구의 답이 함께 보입니다.';C.appendChild(window.WWS?WWS.note(t):el('p','',t))}
  C.appendChild(el('p','qz-k',head()+(at<ids.length&&ids.length>1?' · '+ORD[at]+' 번째':'')));
  at<ids.length?ans[at]==null?ask():told():result();
  if(move){var h=$('h2',C);h.focus({preventScroll:true});var r=box.getBoundingClientRect();if(g.getBoundingClientRect().top<66)scrollTo({top:scrollY+g.getBoundingClientRect().top-84,behavior:calm()?'auto':'smooth'})}}
function title(t){var h=el('h2','',t);h.tabIndex=-1;C.appendChild(h);return h}
function ask(){var q=Q[ids[at]];title('「'+q[0]+'」');var d=el('div','qz-b');d.setAttribute('role','group');d.setAttribute('aria-label','맞는 말인가요');[1,0].forEach(function(v){d.appendChild(btn(V[v],'btn'+(v?' go':' line'),function(){pick(v)}))});C.appendChild(d)}
function pick(v){ans[at]=v;log[key]=ans.slice();save();draw(true);live.textContent=(ok(ids[at],v)?'맞혔습니다. ':'틀렸습니다. ')+'답은 '+V[Q[ids[at]][1]]+'. '+Q[ids[at]][2];table()}
function pct(i){return ok(ids[i],ans[i])}
function story(q,big){var a=el('a',big?'qz-s big':'qz-s'),im=el('img'),s=el('span');a.href=q[3];im.src=q[5];im.alt=q[6];im.width=800;im.height=600;im.decoding='async';im.onerror=function(){im.remove();a.classList.add('no')};s.append(el('small','','이 답이 나온 글'),el('b','',q[4]));a.append(im,s);return a}
function told(){var i=at,q=Q[ids[i]],r=pct(i);title('「'+q[0]+'」');
  var v=el('p','qz-v '+(r?'y':'n'));v.append(el('b','',V[q[1]]),el('span','',r?'맞혔습니다':'「'+V[ans[i]]+'」를 골랐습니다'));C.appendChild(v);C.appendChild(el('p','qz-t',q[2]));
  if(fr&&fr[i]!=null)C.appendChild(el('p','qz-f','친구는 「'+V[fr[i]]+'」를 골랐습니다'+(fr[i]===ans[i]?'. 둘이 같습니다.':'. 둘이 갈렸습니다.')));
  var b=el('div','qz-b'),n=next();
  if(mode==='one')b.appendChild(btn('오늘의 세 문제 풀기','btn go',function(){clear();day(today);focus()}));
  else b.appendChild(btn(n<ids.length?'다음 문제':'결과 보기','btn go',function(){at=n<ids.length?n:ids.length;draw(true)}));
  b.appendChild(btn('이 문제 친구에게 내기','btn line',function(){send1(i)}));C.appendChild(b);C.appendChild(story(q,1))}
function focus(){var h=$('h2',C);h&&h.focus({preventScroll:true})}
function result(){title('세 문제 가운데 '+CNT[hit(ans)]);
  if(fr){var k=hit(fr),df=ids.filter(function(q,i){return fr[i]!==ans[i]}).length;C.appendChild(el('p','qz-t','친구는 '+CNT[k]+'. '+(df?'답이 갈린 문제는 '+df+'개입니다.':'고른 답이 셋 다 같습니다.')))}
  var b=el('div','qz-b');b.appendChild(btn(fr?'내 결과 되보내기':'친구에게 같은 문제 보내기','btn go',send3));
  if(mode==='ch')b.appendChild(btn('오늘의 세 문제 풀기','btn line',function(){clear();day(today);focus()}));C.appendChild(b);
  var o=el('ol','qz-r');ids.forEach(function(q,i){var x=Q[q],li=el('li'),d=el('div'),p=el('p','');p.append(el('b','',V[x[1]]),' · 나는 '+V[ans[i]]+(fr&&fr[i]!=null?' · 친구는 '+V[fr[i]]:''));d.append(el('h3','',x[0]),p);li.append(d,story(x));o.appendChild(li)});C.appendChild(o);
  C.appendChild(el('p','qz-x',mode==='day'&&+box.dataset.d===today?'새 세 문제는 밤 열두 시에 나옵니다.':''))}
/* ── 보내기: 주소에는 문제 번호와 고른 답만 넣는다. 보낼 말에는 답을 적지 않는다 ── */
function base(){return location.href.split(/[?#]/)[0]}
function card(t,m,l){var q=Q[t];return{img:q[5],label:l,marks:m,big:m?'':'맞을까, 아닐까',title:'「'+q[0]+'」',sub:m?'맞을까, 아닐까':'',foot:'오늘의 날씨 세 문제'}}
function send3(){var b=ids.filter(function(q,i){return!pct(i)})[0];if(b==null)b=ids[0];var lb=mode==='day'?dateOf(+box.dataset.d)+'의 날씨 세 문제':'날씨 세 문제',u=base()+'#c='+ids.join('.')+'.'+ans.join('');
  WWS.open({h:'친구에게 도전 보내기',u:u,say:[['문제',lb+' '+marks(ans)+'\n「'+Q[b][0]+'」 맞을까요, 아닐까요?'],['결과',lb+'에서 '+CNT[hit(ans)]+' '+marks(ans)+'\n같은 문제를 풀어 보세요.']],card:card(b,ids.map(function(q,i){return pct(i)}),lb)})}
function send1(i){var q=Q[ids[i]];WWS.open({h:'이 문제 친구에게 내기',u:base()+'#q='+ids[i]+'.'+ans[i],say:[['문제','「'+q[0]+'」\n맞을까요, 아닐까요?']],card:card(ids[i],null,'날씨 문제 하나')})}
/* ── 지난 문제 ── */
function table(){var w=$('.qz-w',box);w.textContent='';var n=Math.min(7,today);past.hidden=!n;for(var d=today;d>=today-n;d--)(function(d){var l=log['d'+d],c=QZday(N,d),f=l&&l.length===3&&l.every(function(x){return x!=null}),b=btn(d===today?'오늘':dateOf(d),'',function(){clear();day(d);table();focus();g.scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'})});
  b.appendChild(el('small','',f?c.map(function(q,i){return ok(q,l[i])?'●':'○'}).join(''):l&&l.length?'푸는 중':'안 풂'));b.setAttribute('aria-pressed',mode==='day'&&+box.dataset.d===d);w.appendChild(b)})(d)}
function clear(){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
function same(a,b){return a.join()===b.join()}
function read(){var h=location.hash.slice(1),m;today=QZnow();
  if(m=h.match(/^q=(\d+)(?:\.([01]))?$/)){if(+m[1]<N){load([+m[1]],'q'+m[1],'one',m[2]?[+m[2]]:null);table();return}}
  if(m=h.match(/^c=(\d+)\.(\d+)\.(\d+)\.([01]{3})$/)){var l=[+m[1],+m[2],+m[3]],f=m[4].split('').map(Number);if(l.every(function(x,i){return x<N&&l.indexOf(x)===i})){
    for(var d=today;d>=0&&d>today-8;d--)if(same(QZday(N,d),l)){day(d,f);table();return}load(l,'c'+l.join('.'),'ch',f);table();return}}
  day(today);if((m=h.match(/^a=([01])$/))){clear();if(ans[0]==null){at=0;pick(+m[1])}}table()}
g.hidden=false;read();addEventListener('hashchange',read);
/* 밤 열두 시가 지나면 새 문제로 */
document.addEventListener('visibilitychange',function(){if(!document.hidden&&QZnow()!==today){var was=mode==='day'&&+box.dataset.d===today;today=QZnow();if(was)day(today);table()}});
})();
