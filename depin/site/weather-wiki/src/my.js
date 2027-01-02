/* 나의 날씨: 태어난 날의 날씨, 별자리 · 체질 · MBTI 로 고르는 재미 판정, 내 책장. 넣은 값은 이 기기를 떠나지 않는다 */
(function(){
'use strict';
var U=window.WWU,W=window.WW,D=document,$=U.$,$$=U.$$,el=U.el,store=U.store,by=U.by,F=$('#mf');if(!F)return;
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var CITY={seoul:'서울',busan:'부산',daegu:'대구',incheon:'인천',gwangju:'광주',daejeon:'대전',ulsan:'울산',suwon:'수원',chuncheon:'춘천',gangneung:'강릉',cheongju:'청주',jeonju:'전주',changwon:'창원',jeju:'제주'};
/* ── 달력 ── */
var DAY=864e5;
function utc(y,m,d){var t=new Date(0);t.setUTCFullYear(y,m-1,d);return t.getTime()}
var lf=null;try{lf=new Intl.DateTimeFormat('en-u-ca-dangi',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'});if(lf.resolvedOptions().calendar!=='dangi')lf=null}catch(e){}
function lunarOf(t){var o={};lf.formatToParts(new Date(t)).forEach(function(p){o[p.type]=p.value});return{y:+(o.relatedYear||o.year),m:parseInt(o.month,10),leap:/bis/.test(o.month),d:+o.day}}
// 음력 → 양력: 음력 정월 초하루 언저리부터 훑는다
function toSolar(y,m,d,leap){for(var t=utc(y,1,15)+(m-1)*28*DAY,i=0;i<75;i++,t+=DAY){var l=lunarOf(t);if(l.y===y&&l.m===m&&l.d===d&&l.leap===leap)return new Date(t)}return null}
// 해의 겉보기 황경(도). 0.01도쯤 맞는다
function sun(t){var n=t/DAY+2440587.5-2451545,r=Math.PI/180,g=(357.528+.9856003*n)*r,L=280.460+.9856474*n;return((L+1.915*Math.sin(g)+.020*Math.sin(2*g)-.00569)%360+360)%360}
var TERM=['춘분','청명','곡우','입하','소만','망종','하지','소서','대서','입추','처서','백로','추분','한로','상강','입동','소설','대설','동지','소한','대한','입춘','우수','경칩'];
/* ── 별자리: 태어난 날 해가 황도의 어디에 있었는지로 정한다. 원소와 성질의 짝은 옛 점성술을 따른다 ── */
var SG=['양','황소','쌍둥이','게','사자','처녀','천칭','전갈','사수','염소','물병','물고기'],GI=['바람','더위','습기','메마름','추위'],GA=['바람 부는','더운','축축한','메마른','추운'];
var EL=[{n:'불',q:'뜨겁고 메마르다',v:[.3,1.1,-.7,.9,-1]},{n:'흙',q:'차갑고 메마르다',v:[-.7,-.8,-.4,1.1,.7]},{n:'공기',q:'뜨겁고 축축하다',v:[1.1,.6,.6,-.5,-.6]},{n:'물',q:'차갑고 축축하다',v:[-.4,-.7,1.1,-1,.5]}],MO=[.7,-.7,.1];
function sign(y,m,d){var a=utc(y,m,d)-540*6e4,t=a+DAY/2,s=sun(t),k=Math.floor(s/30),i=Math.floor(sun(a)/30),j=Math.floor(sun(a+DAY)/30);return{k:k,s:s,t:t,e:k%4,m:k%3,from:i,to:j}}
/* ── 날씨 열둘: v = 바람 · 더위 · 습기 · 메마름 · 추위, t = 바깥 · 상상 · 변덕 · 다정 ── */
var K=[
 {n:'맑고 마른 가을날',v:[0,0,-1,2,0],t:[1,0,-1,0],i:'clear',l:['ten-clouds','butterfly-effect']},
 {n:'봄바람 부는 날',v:[2,1,0,0,-1],t:[1,.5,.5,.5],i:'wind',l:['foehn','beaufort-scale']},
 {n:'땡볕 내리쬐는 한여름',v:[0,2,0,1,-2],t:[1,-1,0,-1],i:'sun',l:['yangsan-hottest-day','summer-1994']},
 {n:'후텁지근한 장마철',v:[0,1,2,-2,0],t:[-1,0,.5,-.5],i:'rain',l:['rashomon-rain','hourly-rain-record']},
 {n:'가랑비 오는 날',v:[0,-1,1,-1,0],t:[-1,.5,0,1],i:'drizzle',l:['rain-and-jeon','cheugugi']},
 {n:'소나기 지나간 오후',v:[1,-1,1,0,0],t:[0,.5,1,.5],i:'shower',l:['sonagi','singin-in-the-rain']},
 {n:'안개 낀 아침',v:[-1,0,1,-1,1],t:[-1,1,.5,.5],i:'fog',l:['mujin-fog','brocken-spectre']},
 {n:'함박눈 오는 날',v:[-1,-1,1,0,1.5],t:[0,1,0,1],i:'snow',l:['first-snow','snow-crystals']},
 {n:'쨍하게 추운 날',v:[0,-2,-1,1,2],t:[0,-.5,-1,-1],i:'cold',l:['yangpyeong-coldest-day','vostok-1983']},
 {n:'구름이 해를 가린 날',v:[0,-1,.5,-.5,0],t:[-.5,.5,-.5,0],i:'cloud',l:['ten-clouds','snow-country']},
 {n:'바람이 거센 날',v:[2,-1,0,1,1],t:[.5,.5,1,-1],i:'gale',l:['wuthering-heights','beaufort-scale']},
 {n:'노을이 붉은 저녁',v:[0,1,-.5,1,0],t:[.5,1,0,1],i:'dusk',l:['krakatoa-1883','year-without-summer']}];
var BODY={태양인:{v:[.4,-1.2,0,0,.4],g:'서늘한 기운이 맞는다는 태양인에게 시원한 날',b:'서늘한 기운이 맞는다는 태양인에게 더운 날'},
 태음인:{v:[0,-.2,-1.2,1,0],g:'땀이 많다는 태음인에게 보송한 날',b:'땀이 많다는 태음인에게 눅눅한 날'},
 소양인:{v:[0,-1.3,0,0,.9],g:'속에 열이 많다는 소양인에게 시원한 날',b:'속에 열이 많다는 소양인에게 뜨거운 날'},
 소음인:{v:[0,1.1,0,0,-1.4],g:'몸이 차다는 소음인에게 따뜻한 날',b:'몸이 차다는 소음인에게 더 추운 날'}};
var TR=[['E','I',['밖으로 나가고 싶어지는 날','조용히 안에 머물기 좋은 날']],['N','S',['상상이 뻗어 가는 날','눈앞이 또렷한 날']],['P','J',['예상 밖의 일이 생기는 날','하루가 계획대로 흘러가는 날']],['F','T',['마음이 말랑해지는 날','머리가 맑아지는 날']]];
function judge(P,body,mb){var q=EL[P.e],nm=SG[P.k]+'자리';
  return K.map(function(k){var R=[],s=0;
    k.v.forEach(function(v,i){var x=q.v[i],z=v*x*.8;s+=z;if(v&&Math.abs(x)>.45)R.push([z,q.n+(x>0?(v>0?'의 별자리를 닮은 '+GA[i]+' 날':'의 별자리가 반기는 '+U.jo(GI[i],'이','가')+' 적은 날'):(v>0?'의 별자리와 어긋나는 '+GA[i]+' 날':'의 별자리가 꺼리는 '+U.jo(GI[i],'이','가')+' 덜한 날'))])});
    var w=MO[P.m]*k.t[2]*.7;s+=w;if(Math.abs(w)>.3)R.push([w,P.m?(w>0?'한결같은 '+nm+'에게 맞는 잔잔한 날':'한결같은 '+nm+'에게 변덕스러운 날'):(w>0?'앞장서는 '+nm+'에게 맞는 변화 많은 날':'앞장서는 '+nm+'에게 심심한 날')]);
    if(BODY[body]){var b=0;k.v.forEach(function(v,i){b+=v*BODY[body].v[i]});b*=.7;s+=b;if(Math.abs(b)>.5)R.push([b,BODY[body][b>0?'g':'b']])}
    if(mb)TR.forEach(function(r,i){var c=mb.indexOf(r[0])>=0?1:-1,z=c*k.t[i]*.55;s+=z;if(Math.abs(z)>.4)R.push([z,z>0?r[2][k.t[i]>0?0:1]+'이라 '+mb+'에게 맞는 날':U.jo(r[2][k.t[i]>0?0:1],'은','는')+' '+mb+'에게 어쩐지 불편하다'])});
    return{k:k,s:s,r:R}}).sort(function(a,b){return b.s-a.s})}
function why(j,good){return j.r.filter(function(r){return good?r[0]>0:r[0]<0}).sort(function(a,b){return Math.abs(b[0])-Math.abs(a[0])}).slice(0,3).map(function(r){return r[1]})}
/* ── 그림 ── */
var CL='M9 26a8 8 0 0 1-1-16A13 13 0 0 1 32 6a10 10 0 0 1 4 20z';
function pic(k){var c='<path class="cd" transform="translate(16 18)" d="'+CL+'"/>',s='<circle class="fw" cx="32" cy="30" r="11"/><path class="ln warm" d="M32 10v5M32 45v5M12 30h5M47 30h5M18 16l3.500 3.500M42.500 40.500 46 44M46 16l-3.500 3.500M21.500 40.500 18 44"/>',
  dr=function(a,l){return'<path class="ln cold" d="'+a.map(function(x){return'M'+x+' 49l-'+(l/3).toFixed(1)+' '+l}).join('')+'"/>'},
  fl='<path class="ln cold" d="'+[[24,51],[36,55],[46,50]].map(function(p){return[0,60,120].map(function(d){var a=d*Math.PI/180,x=3.6*Math.cos(a),y=3.6*Math.sin(a);return'M'+(p[0]-x).toFixed(1)+' '+(p[1]-y).toFixed(1)+'l'+(2*x).toFixed(1)+' '+(2*y).toFixed(1)}).join('')}).join('')+'"/>',
  wd='<path class="ln" d="M8 24h30a6 6 0 1 0-6-6M8 33h42a6 6 0 1 1-6 6M8 42h22a5 5 0 1 1-5 5"/>';
  return'<svg class="fg wx" viewBox="0 0 64 64" aria-hidden="true">'+({clear:s,sun:s+'<path class="ln warm" d="M6 58h52"/>',wind:wd,gale:wd+'<path class="ln" d="M40 10h16M44 52h14"/>',rain:c+dr([22,30,38,46],11),drizzle:c+dr([24,34,44],5),shower:'<circle class="fw" cx="45" cy="20" r="8"/>'+c+dr([26,36],9),fog:'<path class="ln" d="M12 20h36M18 28h36M10 36h38M18 44h34M14 52h30"/>',snow:c+fl,cold:'<path class="ln cold" d="M32 10v44M13 21l38 22M51 21 13 43M27 14l5 5 5-5M27 50l5-5 5 5M14 28l7-2-2-7M50 36l-7 2 2 7M50 28l-7-2 2-7M14 36l7 2-2 7"/>',cloud:'<circle class="fw" cx="42" cy="22" r="9"/>'+c,dusk:'<path class="fw" d="M18 42a14 14 0 0 1 28 0z"/><path class="ln warm" d="M6 42h52M14 49h36M22 56h20M32 16v6M13 23l4 4M51 23l-4 4"/>'}[k])+'</svg>'}
function ring(P){var A=function(d,r){var a=(180-d)*Math.PI/180;return(110+r*Math.cos(a)).toFixed(1)+' '+(110-r*Math.sin(a)).toFixed(1)},seg=function(i){return'M'+A(i*30,102)+'A102 102 0 0 1 '+A(i*30+30,102)+'L'+A(i*30+30,70)+'A70 70 0 0 0 '+A(i*30,70)+'z'},q=A(P.s,86).split(' ');
  return'<svg class="fg zd" viewBox="0 0 220 220" role="img" aria-label="별자리 열둘을 둥글게 늘어놓은 그림. 태어난 날 해는 '+SG[P.k]+'자리에 있고, 같은 '+EL[P.e].n+'의 별자리 셋이 세모로 이어져 있다">'+SG.map(function(n,i){var c=A(i*30+15,86).split(' ');return'<path class="zs'+(i===P.k?' on':i%4===P.e?' so':'')+'" d="'+seg(i)+'"/>'+(i===P.k?'':'<text x="'+c[0]+'" y="'+(+c[1]+4)+'" class="m">'+n+'</text>')}).join('')+'<path class="zt" d="M'+[0,4,8].map(function(d){return A((P.k+d)%12*30+15,64)}).join('L')+'z"/><circle class="fw" cx="'+q[0]+'" cy="'+q[1]+'" r="8"/><text x="110" y="106" class="m b zn">'+SG[P.k]+'자리</text><text x="110" y="126" class="m">'+EL[P.e].n+'의 별자리</text></svg>'}
/* ── 태어난 날의 날씨 자료 ── */
var AL='';for(var i=35;i<127&&AL.length<89;i++){var ch=String.fromCharCode(i);if(ch!=='\\'&&ch!=='<')AL+=ch}
var D0=utc(1940,1,1);
function load(c,ok,no){if(window.WWB&&window.WWB[c])return ok(window.WWB[c]);var s=el('script');s.src='birth/'+c+'.js';s.onload=function(){ok(window.WWB[c])};s.onerror=no;D.head.appendChild(s)}
function read(B,t){var i=Math.round((t-D0)/DAY);if(i<0||i>=B.n)return null;var s=B.d.substr(i*8,8),two=function(k){return s[k]===' '?null:AL.indexOf(s[k])*89+AL.indexOf(s[k+1])};var a=two(0),b=two(2),p=two(4);if(a==null)return null;return{x:(a-500)/10,n:(b-500)/10,p:p==null?null:p/10,s:s[6]===' '?0:AL.indexOf(s[6])/2,c:s[7]===' '?null:AL.indexOf(s[7])*2}}
function sky(w){return w.s>=1?'눈이 오는':w.p>=30?'비가 많이 오는':w.p>=1?'비가 오는':w.c==null?'조용한':w.c>=80?'흐린':w.c>=50?'구름이 많은':w.c>=20?'구름이 조금 낀':'맑은'}
function season(s){return s>=315||s<45?'봄':s<135?'여름':s<225?'가을':'겨울'}
var f1=function(v){return(v<0?'−':'')+Math.abs(v).toFixed(1)};
/* ── 결과 ── */
var out=$('#mr'),last=null;
function txt(p,t,x,c){var e=el(t,c||'',x);p.appendChild(e);return e}
function links(p,l){var q=el('p','lk');l.filter(function(s){return by[s]}).forEach(function(s){var a=el('a','wl',by[s].t);a.href=by[s].h;q.appendChild(a)});if(q.firstChild)p.appendChild(q)}
function birth(v,P,B){var box=$('#mb');box.textContent='';var t=utc(v.y,v.m,v.d),w=B&&read(B,t),ti=Math.floor(P.s/15),h=txt(box,'h2','');
  var near=Math.round((P.s-ti*15)/.9856),line=near===0?TERM[ti]+' 무렵':TERM[ti]+'에서 '+near+'일 뒤';
  if(!w){h.textContent='태어난 날의 날씨';txt(box,'p',B===null?'자료를 불러오지 못했습니다. 잠시 뒤 다시 눌러 주세요.':'이 날짜의 날씨 자료가 아직 없습니다. 1940년 1월 1일부터 2026년 11월 30일까지 찾을 수 있습니다.');txt(box,'p','절기로는 '+line+'입니다.');return}
  h.textContent=sky(w)+' '+season(P.s)+'날에 태어났습니다';
  var dl=el('dl','nums');[['낮 최고',f1(w.x)+'℃'],['아침 최저',f1(w.n)+'℃'],[w.s>=1?'눈':'비',w.s>=1?w.s+'cm':w.p?f1(w.p)+'mm':'없음'],['절기',line]].forEach(function(r){var d=el('div');d.appendChild(el('dt','',r[0]));d.appendChild(el('dd','',r[1]));dl.appendChild(d)});box.appendChild(dl);
  // 이맘때 평균: 1991~2020년, 앞뒤 이레
  var s=0,n=0,Y;for(Y=1991;Y<=2020;Y++)for(var k=-7;k<=7;k++){var q=read(B,utc(Y,v.m,v.d)+k*DAY);if(q){s+=q.x;n++}}
  var df=w.x-s/n;txt(box,'p',(CITY[v.city]+'의 이맘때 낮 기온은 평균 '+f1(s/n)+'℃입니다. 그날은 '+(Math.abs(df)<.6?'딱 그만큼이었습니다.':'그보다 '+Math.abs(df).toFixed(1)+'도 '+(df>0?'높았습니다.':'낮았습니다.'))));
  // 해마다의 생일
  var L=[];for(Y=v.y;Y<=2026;Y++){if(v.m===2&&v.d===29&&new Date(utc(Y,2,29)).getUTCMonth()!==1)continue;var z=read(B,utc(Y,v.m,v.d));if(z)L.push([Y,z])}
  if(L.length>1){var wet=L.filter(function(a){return a[1].p>=1}).length,hi=L.reduce(function(a,b){return b[1].x>a[1].x?b:a}),lo=L.reduce(function(a,b){return b[1].x<a[1].x?b:a}),mx=hi[1].x,mn=lo[1].x,H=function(x){return 14+70*(x-mn)/((mx-mn)||1)};
    txt(box,'h3','생일마다 하늘은');txt(box,'p','생일 '+L.length+'번 가운데 '+(wet?wet+'번은 비나 눈이 왔습니다. ':'비나 눈이 온 날은 없었습니다. ')+'가장 더웠던 생일은 '+hi[0]+'년 '+f1(mx)+'℃, 가장 '+(lo[1].x>=15?'선선했던':'추웠던')+' 생일은 '+lo[0]+'년 '+f1(mn)+'℃였습니다.');
    var g=el('div','bd');g.setAttribute('aria-hidden','true');L.forEach(function(a,i){var c=el('i',(a[1].p>=1?'w':'')+(a[0]===hi[0]?' h':a[0]===lo[0]?' c':''));c.style.height=H(a[1].x)+'%';c.style.setProperty('--d',(i*.012).toFixed(3)+'s');c.title=a[0]+'년 '+f1(a[1].x)+'℃'+(a[1].p>=1?', 비 '+a[1].p+'mm':'');g.appendChild(c)});box.appendChild(g);
    var ax=el('p','ax');ax.appendChild(el('span','',L[0][0]+'년'));ax.appendChild(el('span','','막대는 낮 최고기온, 파란 막대는 비나 눈이 온 생일'));ax.appendChild(el('span','',L[L.length-1][0]+'년'));box.appendChild(ax)}
  var ev=W.days.filter(function(x){return Math.abs(utc(2000,x[0],x[1])-utc(2000,v.m,v.d))<=3*DAY}).slice(0,4);
  if(ev.length){txt(box,'h3','생일 언저리에 있었던 일');var ul=el('ul','evs');ev.forEach(function(x){var li=el('li'),a=el('a','wl',x[3]);a.href=by[x[4]].h;li.appendChild(el('b','',x[0]+'월 '+x[1]+'일'));li.appendChild(a);li.appendChild(el('small','',x[2]?(x[2]<0?'기원전 '+-x[2]:x[2])+'년':'해마다'));ul.appendChild(li)});box.appendChild(ul)}
}
function fate(v,P){var box=$('#mg');box.textContent='';var J=judge(P,v.body,v.mbti),g=J.slice(0,2),b=J.slice(-2).reverse(),n0=SG[P.k]+'자리';last={g:g[0].k.n,b:b[0].k.n,gi:g[0].k.i,bi:b[0].k.i};
  txt(box,'h2','좋은 날씨, 나쁜 날씨');
  var two=el('div','gb');[[g,'좋은 날씨',1],[b,'나쁜 날씨',0]].forEach(function(z){var c=el('section',z[2]?'gd':'bd0');txt(c,'h3',z[1]);z[0].forEach(function(j){var a=el('div','wxc'),t=el('div');a.innerHTML=pic(j.k.i);txt(t,'h4',j.k.n);var u=el('ul');why(j,z[2]).forEach(function(r){u.appendChild(el('li','',r))});t.appendChild(u);links(t,j.k.l);a.appendChild(t);c.appendChild(a)});two.appendChild(c)});box.appendChild(two);
  txt(box,'h3','이렇게 골랐습니다');var h=el('div','how'),s=el('div');h.innerHTML=ring(P);
  txt(s,'p',v.m+'월 '+v.d+'일에 태어난 '+n0+'입니다. '+(P.from===P.to?'':'이날 해가 '+SG[P.from]+'자리에서 '+SG[P.to]+'자리로 넘어가므로, 태어난 시각에 따라 옆 별자리일 수도 있습니다.'));
  txt(s,'p','옛 점성술은 별자리 열둘을 불, 흙, 공기, 물로 나누었습니다. '+n0+'가 드는 '+EL[P.e].n+'의 성질은 '+EL[P.e].q+'고 보았습니다. 이 성질을 닮은 날씨를 좋은 날씨로, 거스르는 날씨를 나쁜 날씨로 골랐습니다.');
  if(v.body)txt(s,'p','체질은 고르신 '+v.body+'을 따랐습니다. 체질을 가리는 일은 한의사의 몫입니다.');
  if(v.mbti)txt(s,'p','MBTI와 날씨를 잇는 규칙은 날씨위키가 재미로 만든 것입니다.');
  txt(s,'p','별자리, 체질, MBTI로 고른 날씨는 과학으로 밝혀진 사실이 아닙니다. 건강이나 중요한 결정에는 쓰지 마세요.','warn');h.appendChild(s);box.appendChild(h)}
function run(v,quiet){var P=sign(v.y,v.m,v.d);out.hidden=false;fate(v,P);$('#mb').textContent='날씨를 찾는 중입니다.';load(v.city,function(B){birth(v,P,B);U.anim&&U.anim(out)},function(){birth(v,P,null)});
  $('#mdel').hidden=!store.get('ww-my');if(!quiet){out.focus({preventScroll:true});out.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})}}
/* ── 넣는 칸 ── */
var msg=$('#mm'),fv=function(n){var e=F.elements[n];return e?(e.length&&!e.options?($$('[name="'+n+'"]',F).filter(function(x){return x.checked})[0]||{}).value:e.value):''};
if(!lf)$('#mlun').hidden=true;
F.addEventListener('submit',function(e){e.preventDefault();msg.textContent='';
  var y=+fv('y'),m=+fv('m'),d=+fv('d'),cal=lf?fv('cal'):'s',v;
  if(!(y>=1900&&y<=2026)||!(m>=1&&m<=12)||!(d>=1&&d<=31)){msg.textContent='태어난 해, 달, 날을 숫자로 넣어 주세요. 해는 1900년부터 2026년까지 됩니다.';return}
  if(cal==='s'){var c=new Date(utc(y,m,d));if(c.getUTCMonth()!==m-1){msg.textContent=m+'월에는 '+d+'일이 없습니다.';return}}
  else{var q=toSolar(y,m,d,cal==='b');if(!q){msg.textContent=cal==='b'?'그해에는 윤'+m+'월 '+d+'일이 없습니다. 평달이면 「음력」을 골라 주세요.':'음력 '+y+'년 '+m+'월에는 '+d+'일이 없습니다.';return}y=q.getUTCFullYear();m=q.getUTCMonth()+1;d=q.getUTCDate();msg.textContent='양력으로 '+y+'년 '+m+'월 '+d+'일입니다.'}
  if(utc(y,m,d)>Date.now()){msg.textContent='아직 오지 않은 날입니다.';return}
  v={y:y,m:m,d:d,city:fv('city'),mbti:fv('mbti'),body:fv('body')};
  run(v);if(F.elements.keep.checked){store.set('ww-my',JSON.stringify(v));store.set('ww-myr',JSON.stringify(last));$('#mdel').hidden=false}});
function drop(k){try{localStorage.removeItem(k)}catch(e){}}
$('#mdel').addEventListener('click',function(){drop('ww-my');drop('ww-myr');F.reset();out.hidden=true;$('#mdel').hidden=true;msg.textContent='이 브라우저에서 지웠습니다.'});
try{var v0=JSON.parse(store.get('ww-my')||'null');if(v0&&v0.y>=1900&&CITY[v0.city]){['y','m','d','city','mbti','body'].forEach(function(k){F.elements[k].value=v0[k]});run(v0,true)}}catch(e){}
/* ── 나누기: 생일은 넣지 않는다 ── */
$('#mcopy').addEventListener('click',function(){var t='나의 좋은 날씨는 '+last.g+', 나쁜 날씨는 '+last.b+'. 날씨위키에서 재미로 봤습니다. '+location.href.split(/[?#]/)[0];(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){U.toast('문구를 복사했습니다')},function(){U.toast('복사하지 못했습니다')})});
$('#mcard').addEventListener('click',function(){var c=el('canvas');c.width=1080;c.height=1350;var x=c.getContext('2d'),im=new Image();
  im.onload=function(){x.fillStyle='#f5f7f8';x.fillRect(0,0,1080,1350);var h=640,s=Math.max(1080/im.width,h/im.height);x.save();x.beginPath();x.rect(0,0,1080,h);x.clip();x.drawImage(im,(1080-im.width*s)/2,(h-im.height*s)/2,im.width*s,im.height*s);x.restore();
    var A=function(t,y,f,col){x.fillStyle=col;x.font=f;x.fillText(t,84,y)},se="'Hahmlet Variable',serif",sa="'Pretendard Variable',sans-serif";
    A('나에게 좋은 날씨',776,'600 36px '+sa,'#1f5f9e');A(last.g,866,'600 78px '+se,'#1c2a38');A('나에게 나쁜 날씨',986,'600 36px '+sa,'#a83a16');A(last.b,1076,'600 78px '+se,'#1c2a38');x.fillStyle='#d5dee4';x.fillRect(84,1160,912,2);A('별자리와 체질과 MBTI로 재미 삼아 골랐습니다',1224,'400 32px '+sa,'#4a5a69');A('날씨위키',1282,'700 38px '+se,'#1c2a38');
    c.toBlob(function(b){var fl=null;try{fl=new File([b],'my-weather.png',{type:'image/png'})}catch(e){}
      if(fl&&navigator.canShare&&navigator.canShare({files:[fl]})&&matchMedia('(pointer:coarse)').matches){navigator.share({files:[fl]}).catch(function(){});return}
      var a=el('a');a.href=URL.createObjectURL(b);a.download='my-weather.png';D.body.appendChild(a);a.click();a.remove();U.toast('그림을 저장했습니다')},'image/png')};
  im.onerror=function(){U.toast('그림을 만들지 못했습니다')};im.src='img/my-1600.webp'});
/* ── 내 책장 ── */
var sh=$('#ms');function shelf(){sh.textContent='';var sv=[],ps={},mk={},j=function(k,d){try{return JSON.parse(store.get(k)||'')||d}catch(e){return d}};sv=j('ww-saved',[]);ps=j('ww-pos',{});mk=j('ww-marks',{});
  var row=function(t,l){if(!l.length)return;txt(sh,'h3',t);var u=el('ul');l.forEach(function(r){var li=el('li'),a=el('a','wl',by[r[0]].t);a.href=by[r[0]].h+(r[2]||'');li.appendChild(a);if(r[1])li.appendChild(el('small','',r[1]));u.appendChild(li)});sh.appendChild(u)};
  var rd=Object.keys(ps).filter(function(s){return by[s]&&ps[s].p>=3&&ps[s].p<96}).sort(function(a,b){return ps[b].t-ps[a].t}).slice(0,8);
  row('읽던 글',rd.map(function(s){return[s,ps[s].p+'%까지','#go']}));
  var bm=[];Object.keys(mk).forEach(function(s){if(by[s])mk[s].forEach(function(m,i){bm.push([s,m.x,'#mark'+i])})});row('책갈피',bm);
  // 표시한 문장(형광펜): 문서마다 모아 보이고, 누르면 그 자리로 간다
  var hs=j('ww-hl',{}),hk=Object.keys(hs).filter(function(s){return by[s]&&hs[s].length}).sort(function(a,b){var m=function(s){return Math.max.apply(0,hs[s].map(function(h){return h.t}))};return m(b)-m(a)}),cl=function(x){return x.replace(/\u2060/g,'').replace(/\s+/g,' ').trim()};
  if(hk.length){var hh=el('div','hh'),cp=el('button','ezl','모두 복사');cp.type='button';txt(hh,'h3','표시한 문장');hh.appendChild(cp);sh.appendChild(hh);
    cp.addEventListener('click',function(){var t=hk.map(function(s){return by[s].t+'\n'+hs[s].map(function(h){return'- '+cl(h.x)}).join('\n')}).join('\n\n');(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){U.toast('표시한 문장을 모두 복사했습니다')},function(){U.toast('복사하지 못했습니다')})});
    hk.forEach(function(s){txt(sh,'h4',by[s].t);var u=el('ul','hq');hs[s].forEach(function(h){var li=el('li'),a=el('a'),x=el('button','','지우기'),m=el('mark','hl',cl(h.x));m.dataset.c=h.c;a.href=by[s].h+'#hl'+h.t;a.appendChild(m);x.type='button';x.setAttribute('aria-label','표시 지우기: '+cl(h.x));
      x.addEventListener('click',function(){var n=j('ww-hl',{});n[s]=(n[s]||[]).filter(function(q){return q.t!==h.t});if(!n[s].length)delete n[s];store.set('ww-hl',JSON.stringify(n));shelf()});li.appendChild(a);li.appendChild(x);u.appendChild(li)});sh.appendChild(u)})}
  row('저장한 문서',sv.filter(function(s){return by[s]}).map(function(s){return[s,by[s].k]}));
  if(!sh.firstChild)txt(sh,'p','아직 비어 있습니다. 문서의 「저장」을 누르거나 읽다가 책갈피를 꽂고 형광펜을 그으면 여기에 모입니다.')}
shelf();window.WWT0={sign:sign,toSolar:toSolar,sun:sun,judge:judge,read:read};
})();
