/* 오늘, 그날의 날씨: 일력 넘기기, 같은 날 다른 해, 한 해 칸, 그림 저장 */
(function(){
'use strict';
var U=window.WWU,T=window.WWTD,D=document,R=D.getElementById('td');if(!U||!T||!R)return;
var $=function(s){return U.$(s,R)},el=U.el,ML=[31,29,31,30,31,30,31,31,30,31,30,31],WD='일월화수목금토',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var now=new Date(),Y=now.getFullYear(),cur=null,pick=null,G=$('.td-g'),W=$('.td-w'),leaf=$('.td-l'),sm=$('#tdm'),sd=$('#tdd'),cap=$('.td-v'),moved=0;
function p2(x){return(x<10?'0':'')+x}
function key(m,d){return p2(m)+'-'+p2(d)}
function md(k){return[+k.slice(0,2),+k.slice(3)]}
function han(k){var a=md(k);return a[0]+'월 '+a[1]+'일'}
function leap(y){return y%4===0&&y%100!==0||y%400===0}
function today(){var d=new Date();return key(d.getMonth()+1,d.getDate())}
function step(k,s){var a=md(k),m=a[0],d=a[1]+s;if(d<1){m=m<2?12:m-1;d=ML[m-1]}else if(d>ML[m-1]){m=m>11?1:m+1;d=1}k=key(m,d);return k==='02-29'&&!leap(Y)?step(k,s):k}
function list(k){return(T.d[k]||[]).filter(function(e){return U.by[e[1]]})}
/* 해마다 앞에 나오는 이야기가 바뀐다: 꼭 백 년 · 쉰 해가 되는 일이 있으면 그것을, 아니면 해마다 차례로 */
function main(k){var l=list(k),h=l.filter(function(e){return!e[3]}),a;if(!h.length)h=l;
  [100,50].some(function(n){return a=h.filter(function(e){var g=Y-e[0];return e[0]>0&&g>0&&g%n===0})[0]});
  if(a)return a;var b=md(k);return h[(Y+b[1])%h.length]}
function yr(y){return y?(y<0?'기원전 '+-y:y)+'년':'해마다'}
function ago(y){if(!y||y===Y)return y?'올해':'';var g=y<0?Y-y-1:Y-y;return g<1?'':(g%100===0||g===50?'꼭 ':'')+g.toLocaleString('ko-KR')+'년 전'}
/* ── 일력 한 장 ── */
function lunar(y,m,d){try{var f=new Intl.DateTimeFormat('ko-KR-u-ca-dangi',{month:'numeric',day:'numeric'});if(!/dangi/.test(f.resolvedOptions().calendar))return'';
  var o={};f.formatToParts(new Date(y,m-1,d,12)).forEach(function(x){o[x.type]=x.value});var q=String(o.month);return'음력 '+(/윤|bis|leap/i.test(q)?'윤':'')+q.replace(/\D/g,'')+'월 '+String(o.day).replace(/\D/g,'')+'일'}catch(e){return''}}
function face(k){var a=md(k),no=k==='02-29'&&!leap(Y),w=no?-1:new Date(Y,a[0]-1,a[1]).getDay();leaf.className='td-l'+(w===0?' su':w===6?' sa':'');
  $('.td-m').textContent=a[0]+'월';$('.td-d').textContent=a[1];$('.td-k').textContent=no?'윤년에만 있는 날':Y+'년 '+WD[w]+'요일';$('.td-u').textContent=no?'':lunar(Y,a[0],a[1])}
function tear(k,s){if(calm||!cur){face(k);return}
  U.$$('.td-off',W).forEach(function(x){x.remove()});var c=leaf.cloneNode(true);c.classList.add('td-off',s<0?'bk':'fw');
  if(s>0)face(k);else{face(k);leaf.parentNode.classList.add('in');setTimeout(function(){W.classList.remove('in')},420);return}
  W.appendChild(c);setTimeout(function(){c.remove()},720)}
/* ── 그날의 이야기 ── */
function story(e){pick=e;var S=$('.td-s'),pc=$('.td-p'),im=U.$('img',pc),x=$('.td-x'),h=U.$('h2',x),A=$('.td-a');A.textContent='';S.classList.toggle('td-0',!e);
  if(!e){pc.hidden=true;$('.td-y').textContent=han(cur);h.textContent='이날은 아직 비어 있습니다';$('.td-r').textContent='';
    $('.td-o').textContent='날씨위키에 날짜가 확인되는 이야기가 없는 날입니다. 지어내지 않고 비워 두었습니다.';
    [[-1,'앞으로 가장 가까운 이야기'],[1,'뒤로 가장 가까운 이야기']].forEach(function(q){var k=cur,i=0;do{k=step(k,q[0])}while(!list(k).length&&++i<60);var b=el('button','btn line',han(k)+' 보기');b.type='button';b.onclick=function(){go(k,q[0])};A.appendChild(b)});return}
  var it=U.by[e[1]],P=T.p[e[1]]||['',''];pc.hidden=false;pc.href=it.h;
  im.srcset=it.i+'-800.webp 800w, '+it.i+'-1600.webp 1600w';im.sizes='(max-width:820px) 100vw, 800px';im.src=it.i+'-1600.webp';im.alt=it.a||'';
  $('.td-y').textContent=[yr(e[0]),ago(e[0]),P[1]].filter(Boolean).join(' · ');h.textContent=e[2];
  $('.td-r').textContent=it.t===e[2]?'':it.t+' · '+it.k;$('.td-o').textContent=P[0];
  var a=el('a','btn go','이야기 읽기');a.href=it.h;var s=el('button','btn line','공유하기'),c=el('button','btn line','그림으로 저장');s.type=c.type='button';s.onclick=share;c.onclick=function(){card(c)};A.append(a,s,c);
  if(e[4]){var q=el('p','td-src','날짜를 확인한 곳: '),l=el('a','',e[4][0]);l.href=e[4][1];l.rel='noopener';q.appendChild(l);A.appendChild(q)}}
function others(){var l=list(cur),E=$('.td-e'),o=U.$('ol',E);E.hidden=l.length<2;if(E.hidden)return;
  U.$('h2',E).textContent=han(cur)+'에 있었던 일 '+l.length+'가지';o.textContent='';
  l.forEach(function(e){var li=el('li'),b=el('button'),t=el('span','td-et'),im=el('img'),it=U.by[e[1]];b.type='button';b.setAttribute('aria-pressed',e===pick);
    im.alt='';im.width=160;im.height=120;im.loading='lazy';im.src=it.i+'-800.webp';
    b.append(el('b','',yr(e[0])),im,t);t.append(el('span','',e[2]),el('small','',it.t===e[2]?it.k:it.t));
    b.onclick=function(){story(e);addr();U.$$('button',o).forEach(function(x){x.setAttribute('aria-pressed',x===b)});$('.td-s').scrollIntoView({block:matchMedia('(max-width:820px)').matches?'start':'nearest',behavior:calm?'auto':'smooth'})};li.appendChild(b);o.appendChild(li)})}
function addr(){var q=pick&&pick!==main(cur)?'&e='+pick[1]:'',t=cur===today()&&!q;try{history.replaceState(null,'',location.pathname+(t?'':'?day='+cur+q)+location.hash)}catch(e){}}
function go(k,s,slug){if(k===cur&&!slug)return;tear(k,s||1);cur=k;var l=list(k),e=slug&&l.filter(function(x){return x[1]===slug})[0]||(l.length?main(k):null);
  story(e);others();var a=md(k);sm.value=a[0];days(a[0]);sd.value=a[1];$('.td-t').hidden=k===today();
  U.$$('.td-z a',R).forEach(function(c){var on=c.dataset.k===k;if(on)c.setAttribute('aria-current','date');else c.removeAttribute('aria-current')});say(k);if(moved)addr()}
function days(m){U.$$('option',sd).forEach(function(o){o.hidden=o.disabled=+o.value>ML[m-1]})}
function say(k){var l=list(k),e=l.length&&(k===cur&&pick||main(k));cap.textContent=han(k)+(e?' · '+(e[0]?yr(e[0])+' ':'')+e[2]+(l.length>1?' 외 '+(l.length-1)+'가지':''):' · 아직 비어 있음')}
/* ── 나누기와 그림 ── */
function link(){return location.href.split(/[?#]/)[0]+'?day='+cur+(pick===main(cur)?'':'&e='+pick[1])}
function share(){var t=han(cur)+', 그날의 날씨\n'+(pick[0]?yr(pick[0])+' ':'')+pick[2],u=link();
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:'오늘, 그날의 날씨',text:t,url:u}).catch(function(){});return}
  var ok=function(){U.toast('문구와 주소를 복사했습니다')},no=function(){U.toast('복사하지 못했습니다')};if(navigator.clipboard)navigator.clipboard.writeText(t+'\n'+u).then(ok,no);else no()}
function wrap(c,t,w,n){var o=[],s='',a=t.split(' ');for(var i=0;i<a.length;i++){var q=s?s+' '+a[i]:a[i];if(s&&c.measureText(q).width>w){o.push(s);s=a[i]}else s=q}o.push(s);if(o.length>n){o=o.slice(0,n);while(c.measureText(o[n-1]+'…').width>w)o[n-1]=o[n-1].slice(0,-1);o[n-1]+='…'}return o}
function card(b){var e=pick,k=cur,it=U.by[e[1]],im=new Image(),C=el('canvas'),c=C.getContext('2d'),F="'Pretendard Variable',Pretendard,'Apple SD Gothic Neo','Noto Sans KR',sans-serif",a=md(k);b.disabled=true;
  C.width=1080;C.height=1350;
  var end=function(){c.fillStyle='#fafdfd';c.fillRect(0,0,1080,1350);if(im.naturalWidth){var r=Math.max(1080/im.naturalWidth,790/im.naturalHeight),w=im.naturalWidth*r,h=im.naturalHeight*r;c.save();c.beginPath();c.rect(0,0,1080,790);c.clip();c.drawImage(im,(1080-w)/2,(790-h)/2,w,h);c.restore()}
    c.fillStyle='#fafdfd';c.fillRect(64,650,236,236);c.fillStyle='#0a5a83';c.textAlign='center';c.textBaseline='alphabetic';c.font='600 34px '+F;c.fillText(a[0]+'월',182,704);c.fillStyle='#10263a';c.font='700 148px '+F;c.fillText(a[1],182,848);
    c.textAlign='left';c.fillStyle='#0f6b66';c.font='600 32px '+F;c.fillText([yr(e[0]),ago(e[0])].filter(Boolean).join(' · '),72,944);
    c.fillStyle='#10263a';c.font='700 56px '+F;var l=wrap(c,e[2],936,3);l.forEach(function(s,i){c.fillText(s,72,1020+i*74)});
    c.fillStyle='#3b5166';c.font='400 32px '+F;if(l.length<3)wrap(c,it.k,936,2).forEach(function(s,i){c.fillText(s,72,1020+l.length*74+i*46)});
    c.fillStyle='#c5d7e5';c.fillRect(72,1262,936,1);c.fillStyle='#4c6174';c.font='500 26px '+F;c.fillText('오늘, 그날의 날씨',72,1308);c.textAlign='right';c.fillText('날씨위키 Weather WIKI · 그림은 상상도',1008,1308);
    C.toBlob(function(f){b.disabled=false;if(!f){U.toast('그림을 만들지 못했습니다');return}var u=URL.createObjectURL(f),x=el('a');x.href=u;x.download='그날의날씨-'+k+'.png';D.body.appendChild(x);x.click();x.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);U.toast('그림을 저장했습니다')},'image/png')};
  /* 그림은 쪽에 이미 뜬 것을 다시 쓴다 */
  var on=$('.td-p img'),s=on.currentSrc||on.src;im.onload=im.onerror=function(){(D.fonts&&D.fonts.load?Promise.all([D.fonts.load('700 56px '+F,e[2]),D.fonts.load('400 32px '+F,it.k)]):Promise.resolve()).then(end,end)};im.src=s}
/* ── 누르는 것 ── */
function move(s){moved=1;go(step(cur,s),s)}
U.$$('[data-go]',R).forEach(function(b){b.onclick=function(){move(+b.dataset.go)}});
sm.onchange=sd.onchange=function(){moved=1;var m=+sm.value,d=Math.min(+sd.value,m===2&&+sd.value>29&&!leap(Y)?28:ML[m-1]),k=key(m,d);go(k,k<cur?-1:1)};
$('.td-f').onsubmit=function(e){e.preventDefault()};
$('.td-t').onclick=function(){moved=1;var k=today();go(k,k<cur?-1:1)};
var Z=$('.td-z');Z.addEventListener('click',function(e){var a=e.target.closest('a');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();moved=1;var k=a.dataset.k;go(k,k<cur?-1:1);G.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})});
['mouseover','focusin'].forEach(function(t){Z.addEventListener(t,function(e){var a=e.target.closest('a');if(a)say(a.dataset.k)})});Z.addEventListener('mouseleave',function(){say(cur)});
D.addEventListener('keydown',function(e){if(e.altKey||e.ctrlKey||e.metaKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)||D.querySelector('dialog[open]'))return;if(e.key==='ArrowLeft')move(-1);else if(e.key==='ArrowRight')move(1)});
var x0=0,y0=0;W.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
W.addEventListener('touchend',function(e){var x=e.changedTouches[0].clientX-x0,y=e.changedTouches[0].clientY-y0;if(Math.abs(x)>40&&Math.abs(x)>Math.abs(y)*1.5)move(x<0?1:-1)},{passive:true});
/* 켜 둔 채 자정을 넘기면 새 날을 편다 */
var open=today();D.addEventListener('visibilitychange',function(){if(D.hidden)return;var t=today();if(t!==open){var f=cur===open;open=t;Y=new Date().getFullYear();if(f)go(t,1)}});
G.hidden=false;var q=/[?&]day=(\d\d)-(\d\d)/.exec(location.search),sl=/[?&]e=([a-z0-9-]+)/.exec(location.search),k0=q&&+q[1]>0&&+q[1]<13&&+q[2]>0&&+q[2]<=ML[q[1]-1]?q[1]+'-'+q[2]:today();
go(k0,1,sl&&sl[1]);window.WWThat={main:main,list:list};
})();
