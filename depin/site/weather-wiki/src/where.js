// 여기가 어디게: 하루 한 문제. 값과 답은 window.WWQ(build 때 where.mjs 가 만듦)에 있고, 푼 기록은 이 브라우저(ww-where)에만 남는다
(function(){
'use strict';
var U=window.WWU,$=U.$,$$=U.$$,el=U.el,store=U.store,toast=U.toast,box=$('#wg');if(!box||!window.WWQ)return;
var bin=atob(window.WWQ),a=new Uint8Array(bin.length),k='wiki',i;for(i=0;i<a.length;i++)a[i]=bin.charCodeAt(i)^k.charCodeAt(i%4);
var Q=JSON.parse(new TextDecoder().decode(a)),K='id ko land cont alias lat lon x y p hi lo sun e say why src docs alt note img'.split(' ');
var C=Q.c.map(function(r){var o={};K.forEach(function(n,j){o[n]=r[j]});return o}),by={};C.forEach(function(c){by[c.id]=c});
var DAY=864e5,KST=324e5,E0=Date.parse(Q.e+'T00:00:00Z')/DAY,today=Math.max(0,Math.floor((Date.now()+KST)/DAY)-E0),day=today;
var log={};try{log=JSON.parse(store.get('ww-where')||'{}')||{}}catch(e){}if(typeof log!=='object'||Array.isArray(log))log={};
var still=function(){return matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.paper==='ink'};
var g=$('.wg-g'),pic=$('.wg-i'),cl=$('.wg-c'),vid=$('video',cl),cap=$('.wg-f figcaption'),ttl=$('.wg-t'),tabs=$$('.wg-tabs button'),pn=$('#wp'),F=$('.wg-a'),inp=$('#wq'),ul=$('#wl'),msg=$('.wg-m'),skip=$('.wg-n'),list=$('.wg-l'),res=$('.wg-r'),map=$('.wg-map'),dots=$('.wg-d'),near=$('.wg-near'),days=$('.wg-days');
var T,S,tab=0,ORD=['첫','두','세','네','다섯'],HI=[.17,.31,.45,.58,.71];
var ans=function(n){return C[Q.o[n%Q.o.length]]};
var num=function(v){return Math.round(v).toLocaleString('ko-KR')},deg=function(v){v=Math.round(v);return(v<0?'영하 '+-v:v||0)+'도'};
function save(){store.set('ww-where',JSON.stringify(log))}
function opened(){return S.w!=null?5:S.g.length+1}
function dateOf(n){var d=new Date((E0+n)*DAY);return(d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일'}

/* 구름: 걷힌 높이 h(0~1)를 가림판의 자리로 바꾼다 */
function cloud(h,now){cl.classList.toggle('now',!!now);cl.style.setProperty('--at',((1.5-h)/2*100).toFixed(1)+'%');if(now)requestAnimationFrame(function(){requestAnimationFrame(function(){cl.classList.remove('now')})})}
function roll(){if(still()||S.w!=null){vid.pause();if(still())vid.classList.remove('on');return}
 if(!vid.src){vid.src=vid.dataset.src;vid.addEventListener('playing',function(){vid.classList.add('on')})}vid.playbackRate=.6;var p=vid.play();p&&p.catch(function(){})}

/* 그래프 */
var gid=0;
function svg(w,h,s,t){return'<svg viewBox="0 0 '+w+' '+h+'" height="'+h+'" role="img" aria-label="'+t+'">'+s+'</svg>'}
function fade(c,a,b,flip){var n='wgf'+(++gid);return[n,'<linearGradient id="'+n+'" x1="0" y1="'+(flip?1:0)+'" x2="0" y2="'+(flip?0:1)+'"><stop class="'+c+'" stop-opacity="'+a+'"/><stop class="'+c+'" offset="1" stop-opacity="'+b+'"/></linearGradient>']}
function months(w,h){var s='',i;for(i=0;i<12;i++)s+='<text x="'+((i+.5)*w/12).toFixed(1)+'" y="'+h+'">'+(i+1)+(i?'':'월')+'</text>';return s}
function peak(a){var m=0,n=0;a.forEach(function(v,i){if(v>a[m])m=i;if(v<a[n])n=i});return[m,n]}
function words(a,u){return a.map(function(v,i){return(i+1)+'월 '+num(v)+u}).join(', ')}
var DRAW={
rain:function(w){var p=T.p.slice(0,12),mm=peak(p),H=196,top=26,base=166,mx=Math.max(p[mm[0]],1),bw=w/12*.66,f=fade('s1',.2,.02),f2=fade('s1',.62,.1),s='<defs>'+f[1]+f2[1]+'</defs>';
 p.forEach(function(v,i){var x=(i+.5)*w/12-bw/2,h=v/mx*(base-top),y=base-h,on=i===mm[0];if(h>.5)s+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+h.toFixed(1)+'" fill="url(#'+(on?f2[0]:f[0])+')"/>';s+='<path class="e c1" d="M'+x.toFixed(1)+' '+y.toFixed(1)+'h'+bw.toFixed(1)+'"/>';
  if(on||(i===mm[1]&&mx>=2))s+='<text class="v" x="'+(x+bw/2).toFixed(1)+'" y="'+(y-8).toFixed(1)+'">'+(v<10&&v%1?v.toFixed(1):num(v))+'</text>'});
 return'<div><p class="wg-b"><b>'+num(T.p[12])+'mm</b> 한 해에 내리는 비</p>'+svg(w,H,s+months(w,H-6),'달마다 내리는 비. '+words(p,'mm'))+'</div>'},
temp:function(w){var a=T.hi.slice(0,12),b=T.lo.slice(0,12),H=212,top=24,bot=172,ma=Math.max.apply(0,a),mi=Math.min.apply(0,b),sp=Math.max(ma-mi,18),mid=(ma+mi)/2,Y=function(v){return top+(mid+sp/2-v)/sp*(bot-top)},X=function(i){return(i+.5)*w/12},f=fade('s2',.3,.03),f2=fade('s1',.3,.03,1);
 var ln=function(q){return q.map(function(v,i){return(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)}).join('')},rv=function(q){return q.map(function(v,i){return'L'+X(11-i).toFixed(1)+' '+Y(q[11-i]).toFixed(1)}).join('')},m=a.map(function(v,i){return(v+b[i])/2});
 var hh=peak(a)[0],cc=peak(b)[1],s='<defs>'+f[1]+f2[1]+'</defs>';
 if(mid-sp/2<-1&&mid+sp/2>1)s+='<path class="z" d="M0 '+Y(0).toFixed(1)+'H'+w+'"/><text class="r" x="'+w+'" y="'+(Y(0)-5).toFixed(1)+'">0도</text>';
 s+='<path fill="url(#'+f[0]+')" d="'+ln(a)+rv(m)+'Z"/><path fill="url(#'+f2[0]+')" d="'+ln(m)+rv(b)+'Z"/><path class="e c2" d="'+ln(a)+'"/><path class="e c1" d="'+ln(b)+'"/>';
 s+='<text class="v" x="'+Math.min(w-14,Math.max(14,X(hh))).toFixed(1)+'" y="'+(Y(a[hh])-9).toFixed(1)+'">'+Math.round(a[hh])+'°</text><text class="v" x="'+Math.min(w-14,Math.max(14,X(cc))).toFixed(1)+'" y="'+(Y(b[cc])+20).toFixed(1)+'">'+Math.round(b[cc])+'°</text>';
 return'<div><div class="wg-two"><p class="wg-b"><b>'+deg(a[hh])+'</b><span>가장 더운 달 한낮</span></p><p class="wg-b"><b>'+deg(b[cc])+'</b><span>가장 추운 달 새벽</span></p></div>'+svg(w,H,s+months(w,H-4),'달마다의 낮 최고기온 평균. '+words(a,'도')+'. 새벽 최저기온 평균. '+words(b,'도'))+'</div>'},
day:function(w){var d=[],n,H=212,top=14,bot=172,Y=function(v){return bot-v/24*(bot-top)},X=function(n){return n/365*w},f=fade('s3',.55,.06),m=0,z=0,cut=[31,28,31,30,31,30,31,31,30,31,30,31];
 for(n=0;n<365;n++){d.push(sunlit(T.lat,n+1));if(d[n]>d[m]+1e-9)m=n;if(d[n]<d[z]-1e-9)z=n}
 var ln='M0 '+Y(d[0]).toFixed(1);for(n=3;n<365;n+=3)ln+='L'+X(n).toFixed(1)+' '+Y(d[n]).toFixed(1);ln+='L'+w+' '+Y(d[0]).toFixed(1);
 var s='<defs>'+f[1]+'</defs><path fill="url(#'+f[0]+')" d="'+ln+'V'+bot+'H0Z"/><path class="z" d="M0 '+Y(12).toFixed(1)+'H'+w+'"/><text class="r" x="'+w+'" y="'+(Y(12)+(d[350]<11?-6:18)).toFixed(1)+'">12시간</text><path class="e c3" d="'+ln+'"/>',mo=function(n){for(var i=0;n>=cut[i];i++)n-=cut[i];return(i+1)+'월'};
 return'<div><div class="wg-two"><p class="wg-b"><b>'+hm(d[m])+'</b><span>가장 긴 낮'+(d[m]>23.99?'':', '+mo(m))+'</span></p><p class="wg-b"><b>'+hm(d[z])+'</b><span>가장 짧은 낮'+(d[z]<.01?'':', '+mo(z))+'</span></p></div>'+svg(w,H,s+months(w,H-4),'한 해 동안 낮의 길이. 가장 긴 낮 '+hm(d[m])+', 가장 짧은 낮 '+hm(d[z]))+'</div>'},
high:function(w){var s='<div><div class="wg-two"><p class="wg-b"><b>'+num(T.e)+'m</b><span>땅 높이</span></p><p class="wg-b"><b>'+num(T.hi[12]-T.lo[12])+'도</b><span>하루의 기온 차</span></p>'+(T.sun?'<p class="wg-b"><b>'+num(T.sun[12])+'시간</b><span>한 해 햇빛</span></p>':'')+'</div>';
 if(T.sun){var a=T.sun.slice(0,12),mm=peak(a),H=178,top=24,bot=138,mx=a[mm[0]],X=function(i){return(i+.5)*w/12},Y=function(v){return bot-v/mx*(bot-top)},f=fade('s3',.5,.05),ln=a.map(function(v,i){return(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)}).join('');
  s+=svg(w,H,'<defs>'+f[1]+'</defs><path fill="url(#'+f[0]+')" d="'+ln+'V'+bot+'H'+X(0).toFixed(1)+'Z"/><path class="e c3" d="'+ln+'"/>'+mm.map(function(i,j){return'<text class="v" x="'+Math.max(16,Math.min(w-16,X(i))).toFixed(1)+'" y="'+(Y(a[i])-9).toFixed(1)+'">'+num(a[i])+'</text>'}).join('')+months(w,H-6),'달마다 해가 비친 시간. '+words(a,'시간'))+'<p class="wg-fn">그래프는 달마다 해가 비친 시간입니다. 하루의 기온 차는 낮 최고기온과 새벽 최저기온의 한 해 평균을 뺀 값입니다.</p>'}
 else s+='<p class="wg-fn">이 관측소의 햇빛 시간은 자료에 없습니다. 하루의 기온 차는 낮 최고기온과 새벽 최저기온의 한 해 평균을 뺀 값입니다.</p>';return s+'</div>'},
say:function(){return'<div><p class="wg-say">'+T.say+'</p></div>'}};
/* 위도와 날짜로 낮의 길이를 셈한다. 해의 윗가장자리와 공기의 굴절을 넣어 고도 -0.833도를 해 뜨는 때로 본다 */
function sunlit(lat,n){var r=Math.PI/180,d=23.44*r*Math.sin(2*Math.PI*(284+n)/365),q=(Math.sin(-.833*r)-Math.sin(lat*r)*Math.sin(d))/(Math.cos(lat*r)*Math.cos(d));return q<=-1?24:q>=1?0:Math.acos(q)/Math.PI*24}
function hm(v){if(v>23.99)return'해가 지지 않음';if(v<.01)return'해가 뜨지 않음';var m=Math.round(v*60);return Math.floor(m/60)+'시간'+(m%60?' '+m%60+'분':'')}
function show(i,quiet){tab=i;tabs.forEach(function(b,j){var off=j>=opened();b.setAttribute('aria-selected',j===i);b.setAttribute('aria-disabled',off);b.tabIndex=j===i?0:-1});pn.setAttribute('aria-labelledby','wt'+i);pn.innerHTML=DRAW[tabs[i].dataset.k](Math.max(260,Math.round(pn.clientWidth)));if(quiet&&pn.firstChild)pn.firstChild.style.animation='none'}
tabs.forEach(function(b,i){b.addEventListener('click',function(){if(i<opened())show(i);else toast('틀리거나 넘기면 열립니다')});
 b.addEventListener('keydown',function(e){var d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();var n=opened(),j=(i+d+n)%n;show(j);tabs[j].focus()})});
var wide=innerWidth;addEventListener('resize',function(){if(innerWidth!==wide){wide=innerWidth;show(tab,1)}});

/* 견주기 */
function km(a,b){var r=Math.PI/180,s=Math.sin((b.lat-a.lat)*r/2),t=Math.sin((b.lon-a.lon)*r/2);return 12742*Math.asin(Math.sqrt(s*s+Math.cos(a.lat*r)*Math.cos(b.lat*r)*t*t))}
function far(a,b){var d=km(a,b);return num(d<100?d:Math.round(d/10)*10)+'km'}
function diff(c){var d=Math.round((T.hi[12]+T.lo[12]-c.hi[12]-c.lo[12])/2),r=T.p[12]/c.p[12];
 return(d?Math.abs(d)+'도 더 '+(d>0?'따뜻하고':'춥고'):'기온은 비슷하고')+' 비는 '+(r>1.1?(r<9.95?r.toFixed(1):num(r))+'배':r<.9?(r<.01?'1%도 안 됨':num(r*100)+'%뿐'):'비슷함')}
function rows(){var ol=$('ol',list);ol.textContent='';S.g.forEach(function(id){var c=by[id],li=el('li');if(!c||c===T)return;li.append(el('b','',c.ko),el('span','',far(c,T)),el('small','',diff(c)));ol.append(li)});list.hidden=!ol.children.length}

/* 지도 */
var D={};C.forEach(function(c){var i=el('i');i.style.left=c.x+'%';i.style.top=c.y+'%';dots.append(i);D[c.id]=i});
function marks(){$$('b',dots).forEach(function(b){b.remove()});C.forEach(function(c){D[c.id].className=S.g.indexOf(c.id)>=0?'n':''});map.classList.toggle('end',S.w!=null);
 var tag=function(c){var b=el('b',c.x>72?'lft':'',c.ko);b.style.left=c.x+'%';b.style.top=c.y+'%';dots.append(b)};
 if(S.w!=null){D[T.id].className='t';tag(T)}else{var l=S.g.filter(function(x){return by[x]}).pop();if(l)tag(by[l])}
 $('.wg-w h2').textContent=S.w!=null?'여기였습니다':'지도에서 고르기';$('.wg-w p').hidden=S.w!=null;near.textContent=''}
map.addEventListener('click',function(e){if(S.w!=null)return;var r=map.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*1000,y=(e.clientY-r.top)/r.height*508;
 near.textContent='';C.filter(function(c){return S.g.indexOf(c.id)<0}).map(function(c){return[Math.hypot(c.x*10-x,c.y*5.08-y),c]}).sort(function(a,b){return a[0]-b[0]}).slice(0,5).forEach(function(o){var b=el('button','',o[1].ko);b.type='button';b.setAttribute('aria-pressed','false');b.addEventListener('click',function(){$$('button',near).forEach(function(q){q.setAttribute('aria-pressed',q===b)});inp.value=o[1].ko;msg.textContent='';F.scrollIntoView({block:'center',behavior:still()?'auto':'smooth'});$('.go',F).focus({preventScroll:true})});near.append(b)})});

/* 도시 이름 넣기 */
var CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',cho=function(s){return s.replace(/[가-힣]/g,function(c){return CHO[Math.floor((c.charCodeAt(0)-44032)/588)]})},flat=function(s){return s.toLowerCase().replace(/[\s.'-]/g,'')},cur=-1,hits=[],AZ=C.slice().sort(function(a,b){return a.ko.localeCompare(b.ko,'ko')});
function find(v){v=flat(v);var left=AZ.filter(function(c){return S.g.indexOf(c.id)<0});if(!v)return left;var ch=/^[ㄱ-ㅎ]+$/.test(v);
 return left.map(function(c){var n=flat(c.ko),l=flat(c.land+' '+c.cont),al=c.alias.split(' ').map(flat);return[ch?(cho(n).indexOf(v)===0?0:9):n===v||al[0]===v?0:n.indexOf(v)===0?1:al.some(function(x){return x.indexOf(v)===0})?2:n.indexOf(v)>0?3:l.indexOf(v)>=0?4:9,c]}).filter(function(o){return o[0]<9}).sort(function(a,b){return a[0]-b[0]}).map(function(o){return o[1]})}
function shut(){ul.hidden=true;cur=-1;inp.setAttribute('aria-expanded','false');inp.removeAttribute('aria-activedescendant')}
function pick(c){inp.value=c.ko;msg.textContent='';shut()}
function open(){hits=find(inp.value);ul.textContent='';cur=-1;hits.forEach(function(c,i){var li=el('li','',c.ko);li.id='wo'+i;li.setAttribute('role','option');li.append(el('span','',c.land));li.addEventListener('pointerdown',function(e){e.preventDefault()});li.addEventListener('click',function(){pick(c)});ul.append(li)});
 if(!hits.length){var no=el('li','no','문제에 나오는 도시 가운데 없습니다');ul.append(no)}ul.hidden=false;ul.scrollTop=0;inp.setAttribute('aria-expanded','true')}
function move(d){if(ul.hidden)open();if(!hits.length)return;cur=(cur+d+hits.length)%hits.length;[].forEach.call(ul.children,function(li,i){li.classList.toggle('on',i===cur);li.setAttribute('aria-selected',i===cur)});ul.children[cur].scrollIntoView({block:'nearest'});inp.setAttribute('aria-activedescendant','wo'+cur)}
inp.addEventListener('focus',open);inp.addEventListener('click',function(){if(ul.hidden)open()});inp.addEventListener('input',open);inp.addEventListener('blur',shut);
inp.addEventListener('keydown',function(e){if(e.isComposing)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();move(e.key==='ArrowDown'?1:-1)}else if(e.key==='Escape'){e.stopPropagation();shut()}else if(e.key==='Enter'&&!ul.hidden&&cur>=0){e.preventDefault();pick(hits[cur])}});
F.addEventListener('submit',function(e){e.preventDefault();shut();var v=flat(inp.value);if(!v){msg.textContent='도시 이름을 넣어 주세요.';inp.focus();return}
 var c=C.filter(function(c){return flat(c.ko)===v||flat(c.alias.split(' ')[0])===v})[0];if(!c){var h=find(inp.value);if(h.length===1)c=h[0]}
 if(!c){msg.textContent='목록에 있는 도시를 골라 주세요.';inp.focus();open();return}if(S.g.indexOf(c.id)>=0){msg.textContent='이미 답한 도시입니다.';return}turn(c)});
skip.addEventListener('click',function(){turn(null)});

/* 한 번 답하기 */
function turn(c){S.g.push(c?c.id:'');inp.value='';shut();
 if(c===T)S.w=1;else if(S.g.length>=5)S.w=0;log[day]=S;save();
 if(S.w!=null){end();cloud(1.45);var r=$('.wg-f').getBoundingClientRect();if(r.top<60||r.top>innerHeight*.4)$('.wg-f').scrollIntoView({behavior:still()?'auto':'smooth',block:'start'});$('h2',res).focus({preventScroll:true});return}
 var n=S.g.length;cloud(HI[n]);roll();status();rows();marks();show(n);msg.textContent=(c?c.ko+U.jo(c.ko,'은','는').slice(c.ko.length)+' 아닙니다. ':'')+ORD[n]+' 번째 단서가 열렸습니다.'}
function status(){$('.wg-no').textContent=(day+1)+'번째 문제, '+dateOf(day)+(S.w!=null?'':' · 남은 기회 '+(5-S.g.length)+'번');skip.textContent=S.g.length===4?'모르겠습니다, 답 보기':'모르겠습니다, 다음 단서 보기'}
function link(t,u,c){var a=el('a',c,t);a.href=u;if(/^https:/.test(u))a.rel='noopener';return a}
function word(n){return n===1?'첫 단서만 보고 맞혔습니다':ORD[n-1]+' 번째 단서에서 맞혔습니다'}
function end(){vid.pause();F.hidden=true;res.hidden=false;$('h2',res).textContent=T.ko;var n=S.g.length;
 $('.wg-rs').textContent=T.land+(S.w?' · '+word(n):' · 이번에는 구름이 이겼습니다');
 var b=$('.wg-rb'),dl=el('dl'),ma=Math.max.apply(0,T.hi.slice(0,12)),mi=Math.min.apply(0,T.hi.slice(0,12));b.textContent='';
 b.append(el('p','wg-say',T.say),el('p','',T.why));
 [['한 해 비',num(T.p[12])+'mm'],['가장 더운 달 낮',deg(ma)],['가장 추운 달 낮',deg(mi)],['땅 높이',num(T.e)+'m']].forEach(function(x){var d=el('div');d.append(el('dt','',x[0]),el('dd','',x[1]));dl.append(d)});b.append(dl);
 var f=el('p','wg-fn',(T.note?T.note+' ':'')+(T.src.length?'이야기의 출처: ':''));T.src.forEach(function(s,i){if(i)f.append(' · ');f.append(link(s[0],s[1]))});if(f.textContent.trim())b.append(f);
 if(T.docs.length){var nav=el('nav','wg-go');nav.setAttribute('aria-label','이어서 읽기');T.docs.forEach(function(d){nav.append(link(d[0],d[1]))});b.append(nav)}
 if(FR&&FR.d===day)b.prepend(el('p','wg-fr','친구는 '+(FR.n?word(FR.n):'맞히지 못했습니다')+'.'));
 var s=el('button','btn go','친구에게 이 문제 보내기');s.type='button';s.addEventListener('click',share);b.append(s);
 cap.textContent='상상도. '+T.alt+'.';pic.alt=T.ko+' 상상도. '+T.alt;ttl.textContent=T.ko;ttl.hidden=false;status();rows();marks();show(tab,1);past()}
/* 보내는 주소에는 며칠째 문제인지와 몇 번째 단서에서 맞혔는지만 넣는다. 도시 이름은 적지 않는다 */
function share(){var n=S.w?S.g.length:0,m=S.g.map(function(x){return x===T.id?'●':'○'}).join('');
 WWS.open({h:'이 문제 보내기',u:WWS.here()+'#d='+day+'.'+n,say:[['도전','여기가 어디게 '+(day+1)+'번째 문제 '+m+'\n구름에 덮인 이 도시, 날씨 단서만 보고 맞혀 보세요.'],['결과','여기가 어디게 '+(day+1)+'번째 문제\n'+m+(n?' '+(n===1?'첫':ORD[n-1]+' 번째')+' 단서에서 맞힘':' 못 맞힘')]]})}
var FR=null;function friend(){var m=location.hash.match(/^#d=(\d{1,5})\.([0-5])$/);if(!m||+m[1]>today)return false;FR={d:+m[1],n:+m[2]};var p=$('.ws-f',box);if(p)p.remove();
 var w=log[FR.d];p=WWS.note(w&&w.w!=null?'친구가 보낸 문제입니다. 이미 푼 문제라 결과를 바로 견줘 볼 수 있습니다.':'친구가 '+(FR.d+1)+'번째 문제를 보냈습니다. 풀고 나면 친구가 몇 번째 단서에서 맞혔는지 나옵니다.');g.parentNode.insertBefore(p,g);load(FR.d);return true}

/* 지난 문제와 이 브라우저의 기록 */
function past(){days.textContent='';for(var n=today;n>=0&&n>today-8;n--)(function(n){var b=el('button','',n===today?'오늘':dateOf(n)),l=log[n];b.type='button';b.append(el('small','',l&&l.w!=null?(l.w?'맞힘':'못 맞힘'):l&&l.g.length?'푸는 중':'안 풂'));b.setAttribute('aria-pressed',n===day);b.addEventListener('click',function(){load(n);box.scrollIntoView({behavior:still()?'auto':'smooth',block:'start'})});days.append(b)})(n);
 var all=Object.keys(log).filter(function(k){return log[k]&&log[k].w!=null}),ok=all.filter(function(k){return log[k].w});$('.wg-st').textContent=all.length?'이 브라우저에서 푼 문제 '+all.length+'개, 맞힌 문제 '+ok.length+'개':''}
function load(n){day=n;T=ans(n);var l=log[n];S=l&&Array.isArray(l.g)?l:{g:[]};msg.textContent='';inp.value='';tab=0;res.hidden=true;ttl.hidden=true;F.hidden=false;pic.alt='구름바다에 덮인 어느 도시. 위쪽 하늘만 보입니다';cap.textContent='상상도. 구름 아래에 도시가 있습니다.';
 pic.srcset='img/'+T.img+'-800.webp 800w, img/'+T.img+'-1600.webp 1600w';pic.sizes='(max-width:900px) 100vw, 660px';pic.src='img/'+T.img+'-1600.webp';
 cloud(S.w!=null?1.45:HI[S.g.length],1);if(S.w!=null)end();else{status();rows();marks();show(S.g.length,1);past()}roll()}
g.hidden=false;if(!friend())load(today);addEventListener('hashchange',friend);
document.addEventListener('visibilitychange',function(){if(document.hidden)vid.pause();else{roll();var t=Math.floor((Date.now()+KST)/DAY)-E0;if(t>today){var at=day===today;today=t;if(at&&S.w!=null)load(t);else past()}}});
})();
