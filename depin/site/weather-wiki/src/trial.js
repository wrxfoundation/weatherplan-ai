// 날씨 속설 재판: 사건과 증거는 #jt-d(빌드 때 trial.mjs 가 만듦)에 있고, 판결한 기록은 이 브라우저(ww-trial)에만 남는다
(function(){
'use strict';
var U=window.WWU,$=U.$,$$=U.$$,el=U.el,store=U.store,box=$('#jt'),raw=$('#jt-d');if(!box||!raw)return;
var C=JSON.parse(raw.textContent),by={};C.forEach(function(c,i){c.n=i;by[c.id]=c});
var log={};try{log=JSON.parse(store.get('ww-trial')||'{}')||{}}catch(e){}if(typeof log!=='object'||Array.isArray(log))log={};
var SIDE={t:'맞다 쪽',n:'증거가 못 됨',f:'아니다 쪽'},VER={t:'맞다',m:'반반이다',f:'아니다'},HEFT=['무게 없음','가벼움','보통','무거움'];
var still=function(){return matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.paper==='ink'};
var g=$('.jt-g'),now=$('.jt-now'),done=$('.jt-done'),dl=$('ul',done),sc=$('.jt-box'),beam=$('.beam',sc),pt=$('.jt-pan.jt-t',sc),pf=$('.jt-pan.jt-f',sc),live=$('#jt-live'),list=$('.jt-l'),tab=$('.jt-t',list);
var c,put,at,fin,timers=[];
function save(){store.set('ww-trial',JSON.stringify(log))}
function btn(t,cls,f){var b=el('button',cls,t);b.type='button';b.addEventListener('click',f);return b}
function valid(r){return r&&typeof r.p==='string'&&/^[tfn]{4}$/.test(r.p)&&VER[r.v]}

/* 저울: 기울기는 용수철처럼 흔들리다 멎는다. 접시는 늘 아래로 늘어지고 움직일 때만 조금 흔들린다 */
var ang=0,goal=0,vel=0,raf=0,last=0;
function draw(){var r=ang*Math.PI/180,x=30.86*(1-Math.cos(r)),y=30.86*Math.sin(r),w=Math.max(-5,Math.min(5,vel*.05));
 beam.style.transform='rotate('+(-ang).toFixed(3)+'deg)';
 pt.style.transform='translate('+x.toFixed(3)+'cqw,'+y.toFixed(3)+'cqw) rotate('+w.toFixed(2)+'deg)';
 pf.style.transform='translate('+(-x).toFixed(3)+'cqw,'+(-y).toFixed(3)+'cqw) rotate('+w.toFixed(2)+'deg)'}
function step(t){var d=Math.min(.032,(t-last)/1000||.016);last=t;vel+=((goal-ang)*34-vel*3.6)*d;ang+=vel*d;
 if(Math.abs(goal-ang)<.02&&Math.abs(vel)<.05){ang=goal;vel=0;raf=0;draw();return}draw();raf=requestAnimationFrame(step)}
function tilt(a,jump){goal=a;if(jump||still()){cancelAnimationFrame(raf);raf=0;ang=a;vel=0;draw();return}if(!raf){last=performance.now();raf=requestAnimationFrame(step)}}
function weight(side,i,size,drop){var w=el('i','jt-w s'+size);w.appendChild(el('span','',i+1));if(drop&&!still())w.classList.add('drop');$('.jt-ws',side==='t'?pt:pf).appendChild(w)}
function clear(){$$('.jt-w',sc).forEach(function(w){w.remove()})}
function say(t){sc.setAttribute('aria-label',t)}

/* 판결 앞: 내가 놓은 대로. 무게를 아직 모르니 추는 모두 같은 크기다 */
function mine(drop){clear();var a=0;put.forEach(function(s,i){if(s==='t'||s==='f'){weight(s,i,2,i===drop);a+=s==='t'?1:-1}});
 tilt(Math.max(-7,Math.min(7,a*2.6)),drop==null);
 var t=put.filter(function(s){return s==='t'}).length,f=put.filter(function(s){return s==='f'}).length;say('저울. 맞다 쪽에 증거 '+t+'개, 아니다 쪽에 '+f+'개')}
/* 판결 뒤: 실제 편과 무게로 다시 단다 */
function real(play){timers.forEach(clearTimeout);timers=[];clear();var a=0,sum=0,k=0;
 var go=function(s){var v=Math.abs(s);tilt((s<0?-1:1)*(v<=1?v*1.1:Math.min(7.6,2.4+v*.75)),!play)};
 c.ev.forEach(function(e,i){if(e[3]==='n')return;var w=e[3]==='t'?e[4]:-e[4];sum+=w;
  if(play&&!still())timers.push(setTimeout(function(){weight(e[3],i,e[4],true);a+=w;go(a)},350+420*k++));else weight(e[3],i,e[4])});
 if(play&&!still())go(0);else go(sum);
 say('저울. 실제 무게로 달면 '+(Math.abs(sum)<=1?'거의 평평하다':sum>0?'맞다 쪽으로 기운다':'아니다 쪽으로 기운다'))}

function head(){$('.jt-no').textContent='사건 '+(c.n+1)+' / '+C.length+' · '+c.g;$('.jt-say').textContent='「'+c.say+'」';$('.jt-ask').textContent=c.ask;var p=$('.ws-f',box);if(p)p.remove();if(FR[c.id]&&!valid(log[c.id]))g.parentNode.insertBefore(WWS.note('친구가 이 사건을 넘겼습니다. 판결하고 나면 친구의 판결이 함께 보입니다.'),g)}
function trio(kind,names,cur,f){var d=el('div','jt-b');d.setAttribute('role','group');d.setAttribute('aria-label',kind);
 ['t',names.m?'m':'n','f'].forEach(function(k){var b=btn(names[k],'btn line',function(){f(k)});if(cur)b.setAttribute('aria-pressed',cur===k);d.appendChild(b)});return d}
function rows(){dl.textContent='';put.forEach(function(s,i){if(!s||i===at)return;var li=el('li'),b=btn('','',function(){at=i;card();rows();focus()});b.appendChild(el('small','',i+1));b.appendChild(el('span','',c.ev[i][1]));b.appendChild(el('em',s,SIDE[s]));b.setAttribute('aria-label','증거 '+(i+1)+' '+c.ev[i][1]+', '+SIDE[s]+'. 다시 보기');li.appendChild(b);dl.appendChild(li)});done.hidden=!dl.children.length}
function focus(){var h=$('h3',now);h&&h.focus({preventScroll:true});var r=now.getBoundingClientRect(),o=innerWidth<900?92:24,d=Math.min(r.top-76,Math.max(0,r.bottom+o-innerHeight));if(r.top<70)d=r.top-76;if(Math.abs(d)>4)scrollBy({top:d,behavior:still()?'auto':'smooth'})}
/* 증거 한 장 */
function card(){now.textContent='';var i=at;
 if(i<4){var e=c.ev[i],a=el('article','jt-k'),p=el('p','jt-kn','증거 '+(i+1)+' / 4 · '+e[0]),h=el('h3','',e[1]);h.tabIndex=-1;a.appendChild(p);a.appendChild(h);a.appendChild(el('p','jt-tx',e[2]));
  a.appendChild(trio('이 증거를 올릴 곳',SIDE,put[i],function(k){var same=put[i]===k;put[i]=k;at=next();mine(i);card();rows();focus();if(!same)live.textContent='증거 '+(i+1)+', '+SIDE[k]+'에 놓았습니다'}));now.appendChild(a)}
 else{var b=el('article','jt-k');var h2=el('h3','','이제 판결할 차례입니다');h2.tabIndex=-1;b.appendChild(el('p','jt-kn','증거 네 가지를 모두 보았습니다'));b.appendChild(h2);b.appendChild(el('p','jt-tx','저울을 보고 마음을 정해 보세요. 조건이 맞을 때만 맞거나 아직 알 수 없다면 「반반이다」입니다.'));
  b.appendChild(trio('판결',VER,null,function(k){log[c.id]={p:put.join(''),v:k};save();fin=k;result(true);table()}));now.appendChild(b)}}
function next(){for(var i=0;i<4;i++)if(!put[i])return i;return 4}
/* 판결문 */
function result(play){now.textContent='';done.hidden=true;real(play);
 var a=el('article','jt-k jt-r'),ok=fin===c.a,also=c.also&&fin==='m';
 a.appendChild(el('p','jt-kn',ok?'실제와 같은 판결입니다':also?'그렇게 볼 만합니다. 조건이 붙는 말입니다':'내 판결은 「'+VER[fin]+'」였습니다'));
 var h=el('h3','');h.tabIndex=-1;h.appendChild(el('b',c.a,VER[c.a]));h.appendChild(document.createTextNode(c.v));a.appendChild(h);a.appendChild(el('p','jt-tx',c.why));
 if(FR[c.id])a.appendChild(el('p','jt-my','친구의 판결은 「'+VER[FR[c.id]]+'」였습니다'+(FR[c.id]===fin?'. 둘이 같습니다.':'. 둘이 갈렸습니다.')));
 var o=el('ol','jt-ev');c.ev.forEach(function(e,i){var li=el('li'),t=el('p','jt-et');t.appendChild(el('small','',i+1));t.appendChild(el('b','',e[1]));t.appendChild(el('em',e[3],e[3]==='n'?SIDE.n:SIDE[e[3]]+', '+HEFT[e[4]]));li.appendChild(t);li.appendChild(el('p','',e[5]));
  if(put[i]!==e[3])li.appendChild(el('p','jt-my','나는 '+(put[i]==='n'?'증거가 못 된다고 보았습니다':SIDE[put[i]]+'에 놓았습니다')));o.appendChild(li)});a.appendChild(o);
 var nx=null;for(var k=1;k<C.length;k++){var x=C[(c.n+k)%C.length];if(!valid(log[x.id])){nx=x;break}}
 if(nx)a.appendChild(btn('다음 사건','btn jt-nx',function(){open(nx,true)}));else a.appendChild(el('p','jt-tx','열여덟 사건을 모두 판결했습니다.'));
 a.appendChild(btn('이 사건 친구에게 넘기기','btn line jt-ag',function(){WWS.open({h:'이 사건 넘기기',u:WWS.here()+'#'+c.id+'.'+fin,say:[['사건','날씨 속설 재판\n「'+c.say+'」 맞을까요, 아닐까요? 증거 넷을 보고 판결해 보세요.']]})}));
 a.appendChild(btn('이 사건 다시 판결하기','btn line jt-ag',function(){delete log[c.id];save();table();open(c,true)}));
 if(c.doc){var l=el('a','jt-doc');l.href=c.doc.h;var m=el('img');m.src='img/'+c.doc.i+'-800.webp';m.alt=c.doc.alt;m.width=800;m.height=600;m.loading='lazy';m.decoding='async';m.onerror=function(){m.remove();l.classList.add('no')};l.appendChild(m);var s=el('span');s.appendChild(el('small','','자세한 이야기'));s.appendChild(el('b','',c.doc.t));l.appendChild(s);a.appendChild(l)}
 var d=el('details','jt-src');d.appendChild(el('summary','','출처 '+c.src.length+'곳'));var u=el('ul');c.src.forEach(function(s){var li=el('li'),z=el('a','',s[0]);z.href=s[1];z.rel='noopener';li.appendChild(z);u.appendChild(li)});d.appendChild(u);a.appendChild(d);
 now.appendChild(a);if(play){live.textContent='실제 답은 '+VER[c.a]+'. '+c.v;h.focus({preventScroll:true});if(innerWidth<900)$('.jt-s').scrollIntoView({block:'start',behavior:still()?'auto':'smooth'});else if(now.getBoundingClientRect().top<70)g.scrollIntoView({block:'start',behavior:still()?'auto':'smooth'})}}
function open(x,move){timers.forEach(clearTimeout);timers=[];c=x;var r=log[c.id];head();
 if(valid(r)){put=r.p.split('');fin=r.v;at=4;result(false)}else{put=['','','',''];fin=null;at=0;mine();card();rows()}
 mark();if(move){history.replaceState(null,'','#'+c.id);g.scrollIntoView({block:'start',behavior:still()?'auto':'smooth'});$('.jt-say').focus({preventScroll:true})}}
/* 사건 목록: 답은 푼 사건에만 보인다 */
function mark(){$$('button[data-id]',tab).forEach(function(b){var on=b.dataset.id===c.id;if(on)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')})}
function table(){tab.textContent='';var n=0,ok=0,gs=[];C.forEach(function(x){if(gs.indexOf(x.g)<0)gs.push(x.g)});
 gs.forEach(function(q){var s=el('section');s.appendChild(el('h3','',q));var u=el('ul');C.forEach(function(x){if(x.g!==q)return;var r=log[x.id],v=valid(r),li=el('li'),b=btn('','',function(){open(x,true)});b.dataset.id=x.id;
   b.appendChild(el('span','',x.say));if(v){n++;if(r.v===x.a||(x.also&&r.v==='m'))ok++}b.appendChild(el('em',v?x.a:'',v?VER[x.a]:'아직'));li.appendChild(b);u.appendChild(li)});s.appendChild(u);tab.appendChild(s)});
 $('.jt-st',list).textContent=n?'판결한 사건 '+n+' · 실제와 같은 판결 '+ok:'골라서 판결할 수 있습니다. 답은 판결한 뒤에 여기에도 적힙니다.';$('.jt-x',list).hidden=!n;if(c)mark()}
$('.jt-x',list).addEventListener('click',function(){log={};save();table();open(C[0],true)});
/* 주소 뒤의 .t .m .f 는 이 사건을 보낸 친구의 판결이다 */
var FR={};function fromHash(){var m=decodeURIComponent(location.hash.slice(1)).split('.'),x=by[m[0]];if(x&&VER[m[1]])FR[x.id]=m[1];return x}
addEventListener('hashchange',function(){var x=fromHash();if(x&&x!==c)open(x)});
g.hidden=list.hidden=false;table();var f=fromHash();if(!f)for(var i=0;i<C.length;i++)if(!valid(log[C[i].id])){f=C[i];break}open(f||C[0]);
})();
