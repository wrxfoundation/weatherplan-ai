/* 바람 이름 지도: 지도를 옮기고, 바람을 흘리고, 고른 바람을 연다. 자료는 쪽에 이미 적혀 있고 여기서는 자리와 방향만 읽는다 */
(function(){
var R=document.getElementById('wn');if(!R)return;
var $=function(s,r){return(r||R).querySelector(s)},A=function(s,r){return[].slice.call((r||R).querySelectorAll(s))};
R.classList.add('on');
var lab=[],lt={x:0,y:0},box=$('.wn-box'),wz=$('.wn-wz'),mz=$('.wn-mz'),cv=$('.wn-cv'),cx=cv.getContext('2d'),grp=$('.wn-grp'),pp=$('.wn-pp'),cap=$('.wn-cap'),secs=A('.wn-c'),vb=A('.wn-v button'),mb=A('.wn-mo button'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function top(){var h=document.querySelector('.top');R.style.setProperty('--wt',(h&&getComputedStyle(h).position==='sticky'?Math.round(Math.max(h.getBoundingClientRect().bottom,h.offsetHeight)):0)+'px')}
top();A('.wn-bar,.wn-mo,.wn-f,.wn-who').forEach(function(e){e.hidden=false});
/* 바람마다: 자리 둘(세계 · 가까이), 방향, 달 */
var D=JSON.parse($('.wn-data').textContent),W={};secs.forEach(function(s){var k=s.dataset.k,row=$('.wn-l tr[data-k="'+k+'"]'),d=D[k]||{};W[k]={k:k,s:s,row:row,f:d[0],b:d[1],bm:d[2],mo:d[3],t:d[4],q:d[5],g:d[6],gl:d[8],text:low(s.textContent+' '+(d[7]||''))}});
function low(s){return s.toLowerCase().replace(/\s/g,'')}
/* 보는 곳: [가운데 x%, y%, 배율]. 지중해와 유럽은 따로 그린 지도를 쓴다 */
var V={world:[50,42,1],eu:[47,55,1],af:[53,49,2],as:[77.500,33,2.250],na:[24.500,27,2.150],sa:[32,67,2.300],oc:[88,66,2.100]},H=508/1000,view='world',cur='',mon=0,tr={x:0,y:0,s:1},narrow=false,anim=0;
function size(){narrow=innerWidth<=760;var w=box.clientWidth,d=Math.min(2,devicePixelRatio||1);box.classList.toggle('big',narrow&&view!=='world');cv.width=Math.round(w*d);cv.height=Math.round(box.clientHeight*d);cx.setTransform(d,0,0,d,0,0);place(view)}
function clamp(){var w=box.clientWidth,h=box.clientHeight,W2=w*tr.s,H2=w*H*tr.s;tr.x=Math.min(0,Math.max(w-W2,tr.x));tr.y=Math.min(0,Math.max(h-H2,tr.y))}
function apply(){var z=view==='eu'?mz:wz;z.style.transform='translate('+tr.x.toFixed(1)+'px,'+tr.y.toFixed(1)+'px) scale('+tr.s.toFixed(3)+')';z.style.setProperty('--s',tr.s)}
function place(v){var c=V[v],w=box.clientWidth,h=box.clientHeight,s=Math.max(c[2],h/(w*H));if(narrow&&v!=='world')s*=v==='eu'?1.250:1.150;tr={s:s,x:w/2-c[0]/100*w*s,y:h/2-c[1]/100*w*H*s};clamp();apply();names()}
function go(v){view=v;wz.hidden=v==='eu';mz.hidden=v!=='eu';grp.hidden=v!=='world';R.dataset.v=v;vb.forEach(function(b){var on=b.dataset.v===v;b.setAttribute('aria-pressed',on);if(on&&b.parentNode.scrollWidth>b.parentNode.clientWidth)b.parentNode.scrollLeft=b.offsetLeft-60});seed();cv.style.opacity=0;clearTimeout(anim);anim=setTimeout(function(){cv.style.opacity=1;draw(1)},still?0:480);size()}
function pins(){return A('.wn-pin',view==='eu'?mz:wz)}
function blows(w){return!mon||!!w.mo&&w.mo.charAt(mon-1)!=='0'}
/* 이름표: 서로 겹치지 않는 것만 보인다. 고른 바람이 먼저, 이어 읽을 글이 있는 바람이 다음 */
function names(){lab=[];lt={x:tr.x,y:tr.y};var P=pins(),w=box.clientWidth,h=box.clientHeight,used=[],o=P.map(function(p){var x=parseFloat(p.style.left)/100*w*tr.s+tr.x,y=parseFloat(p.style.top)/100*w*H*tr.s+tr.y,k=p.dataset.k;return{p:p,x:x,y:y,k:k,n:p.lastChild.textContent.length}}).filter(function(q){q.p.classList.remove('nm','lt','dn','up');q.off=view==='world'&&W[q.k].g==='eu';q.p.classList.toggle('in',q.off);return!q.off&&q.x>4&&q.y>4&&q.x<w-4&&q.y<h-4});
 P.forEach(function(p){var x=W[p.dataset.k];p.classList.toggle('no',!blows(x));p.classList.toggle('far',view!=='world'&&view!=='eu'&&x.g!==view);if(p.dataset.k===cur)p.setAttribute('aria-current','true');else p.removeAttribute('aria-current')});
 o.forEach(function(q){used.push([q.x-8,q.y-8,q.x+8,q.y+8,q])});if(view==='world'){var gr=grp.getBoundingClientRect(),br=box.getBoundingClientRect();if(gr.width){gr=['',gr.left-br.left,gr.top-br.top,gr.right-br.left,gr.bottom-br.top];used.push([gr[1],gr[2],gr[3],gr[4],0]);lab.push(gr)}}
 [cap,pp].forEach(function(e){if(e.hidden)return;var x=e.offsetLeft,y=e.offsetTop;used.push([x-4,y-4,x+e.offsetWidth+4,y+e.offsetHeight+4,0])});
 var f=narrow?13:14;o.sort(function(a,c){return(c.k===cur)-(a.k===cur)||blows(W[c.k])-blows(W[a.k])||!!$('.wn-d',W[c.k].s)-!!$('.wn-d',W[a.k].s)});
 o.forEach(function(q){if(q.k!==cur&&(!blows(W[q.k])||view!=='world'&&view!=='eu'&&W[q.k].g!==view))return;var l=q.n*f*.95+14,hh=f*.85,c=[['',q.x+12,q.y-hh,q.x+12+l,q.y+hh],['lt',q.x-12-l,q.y-hh,q.x-12,q.y+hh],['dn',q.x-l/2,q.y+11,q.x+l/2,q.y+11+hh*2],['up',q.x-l/2,q.y-11-hh*2,q.x+l/2,q.y-11]];
  for(var i=0;i<4;i++){var z=c[i];if(z[1]<2||z[3]>w-2||z[2]<2||z[4]>h-2)continue;if(used.some(function(u){return u[4]!==q&&!(q.k===cur&&u[4])&&z[1]<u[2]&&z[3]>u[0]&&z[2]<u[3]&&z[4]>u[1]}))continue;q.p.classList.add('nm');if(z[0])q.p.classList.add(z[0]);lab.push(z);used.push([z[1],z[2],z[3],z[4],0]);break}})}
/* 바람: 부는 쪽으로 흘러가는 가는 줄 */
var L=[];
function seed(){L=pins().map(function(p){var w=W[p.dataset.k],n=w.f==null?8:5,a=[];for(var i=0;i<n+4;i++)a.push([Math.random(),.75+Math.random()*.5,Math.random()*6.283]);return{w:w,x:parseFloat(p.style.left)/100,y:parseFloat(p.style.top)/100,a:a,n:n}})}
var C={};function tones(){var g=getComputedStyle(R);['h','c','n'].forEach(function(t){C[t]=g.getPropertyValue('--w'+t).trim()})}
function way(w){return w.b!=null&&mon&&w.bm.charAt(mon-1)==='1'?w.b:w.f}
function draw(once){var bw=box.clientWidth,bh=box.clientHeight;cx.clearRect(0,0,bw,bh);cx.lineCap='round';
 L.forEach(function(q){var w=q.w,me=w.k===cur;if(!me&&!blows(w))return;var X=q.x*bw*tr.s+tr.x,Y=q.y*bw*H*tr.s+tr.y;if(X<-60||Y<-60||X>bw+60||Y>bh+60)return;
  var f=way(w),eu=view==='world'&&w.g==='eu',k=Math.max(.62,Math.min(1.150,bw/1200))*(view==='world'?eu?.55:1:1.350),len=(me?150:72)*k,wid=(me?46:24)*k,n=me?q.n+4:eu?3:q.n,dim=cur&&!me?.5:1;
  for(var i=0;i<n;i++){var l=q.a[i],u=(l[0]+(still?.35:now*l[1]*(me?.3:.24)))%1,pts=[],r,ang;
   if(f==null){ang=i/n*6.283+l[2]*.1;r=len*.62;for(var j=0;j<6;j++){var v=Math.max(0,u-j*.045);pts.push([X+Math.sin(ang)*r*v,Y-Math.cos(ang)*r*v])}}
   else{ang=(f+180)*Math.PI/180;var off=((i+.5)/n-.5)*wid*2,sx=Math.sin(ang),sy=-Math.cos(ang);for(j=0;j<7;j++){v=u-j*.05;if(v<0)break;var al=(v-.5)*len*1.500,ac=off+Math.sin(v*4.500+l[2])*3.500*k;pts.push([X+sx*al-sy*ac,Y+sy*al+sx*ac])}}
   var a=Math.sin(Math.PI*u)*dim*(me?1:.85);if(a<.04||pts.length<2)continue;
   for(j=0;j<pts.length-1;j++){cx.globalAlpha=a*(1-j/pts.length*.8);cx.lineWidth=(me?3:2.100)*(1-j*.09);cx.strokeStyle=C[w.t];cx.beginPath();cx.moveTo(pts[j][0],pts[j][1]);cx.lineTo(pts[j+1][0],pts[j+1][1]);cx.stroke()}}});
 cx.globalAlpha=1;/* 이름표 위로는 줄이 지나가지 않게 비운다 */
 lab.forEach(function(z){cx.clearRect(z[1]+tr.x-lt.x,z[2]+tr.y-lt.y,z[3]-z[1],z[4]-z[2])})}
var now=0,lastT=0,run=!still,vis=true,raf=0;
function tick(t){raf=0;if(!run||!vis||document.hidden)return;if(t-lastT>30){now+=Math.min(.06,(t-lastT)/1000);lastT=t;draw()}raf=requestAnimationFrame(tick)}
function wake(){if(run&&vis&&!raf){lastT=performance.now();raf=requestAnimationFrame(tick)}}
if('IntersectionObserver'in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;wake()}).observe(box);
document.addEventListener('visibilitychange',wake);
if(!still){pp.hidden=false;pp.addEventListener('click',function(){run=!run;pp.setAttribute('aria-pressed',!run);pp.setAttribute('aria-label',run?'바람 멈추기':'바람 흘리기');wake()})}
/* 어두운 화면으로 바뀌면 빛깔도 다시 읽는다 */
new MutationObserver(function(){tones();draw()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-paper']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',function(){tones();draw()});
/* 고르기 */
var N8=['북','북동','동','남동','남','남서','서','북서'];
function pick(k,o){if(!W[k])return;o=o||{};cur=k;secs.forEach(function(s){s.hidden=s.dataset.k!==k});A('.wn-l tr[data-k]').forEach(function(r){r.classList.toggle('now',r.dataset.k===k)});
 if(o.fly){var g=W[k].g,p=pins().filter(function(p){return p.dataset.k===k})[0],x=p?parseFloat(p.style.left)/100*box.clientWidth*tr.s+tr.x:-1,y=p?parseFloat(p.style.top)/100*box.clientWidth*H*tr.s+tr.y:-1,inb=p&&x>20&&y>20&&x<box.clientWidth-20&&y<box.clientHeight-20;if(k==='kona')g='world';if(!inb||view==='world'&&(g==='eu'||narrow)){if(g!==view)go(g)}
  /* 좁은 화면에서는 고른 바람을 가운데로 옮긴다 */
  if(narrow&&view!=='world'){p=pins().filter(function(p){return p.dataset.k===k})[0];if(p){tr.x=box.clientWidth/2-parseFloat(p.style.left)/100*box.clientWidth*tr.s;tr.y=box.clientHeight/2-parseFloat(p.style.top)/100*box.clientWidth*H*tr.s;clamp();apply()}}}
 cap.hidden=false;cap.children[0].textContent=$('h3',W[k].s).firstChild.textContent;cap.children[1].textContent=(W[k].f==null?'':N8[Math.round(W[k].f/45)%8]+'쪽에서')+(W[k].f!=null&&W[k].gl?' · ':'')+(W[k].gl?'「'+W[k].gl+'」':'')||$('.wn-p',W[k].s).textContent;names();draw()}
cap.addEventListener('click',function(e){e.preventDefault();var s=$('.wn-c:not([hidden])');s.scrollIntoView({behavior:still?'instant':'smooth'})});
/* 핀이 겹친 곳에서는 누른 자리에서 가장 가까운 것 */
function near(e){var m=1e9,o=null;pins().forEach(function(p){if(p.classList.contains('in'))return;var r=p.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);if(d<m){m=d;o=p}});return m<30?o:null}
function up(){var y=box.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(R).getPropertyValue('--wt')||0)-12;scrollTo({top:y,behavior:still?'instant':'smooth'})}
R.addEventListener('click',function(e){var a=e.target.closest('a[data-k]');if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();if(moved)return;var pin=a.classList.contains('wn-pin');if(pin&&e.detail)a=near(e)||a;if(mon&&!blows(W[a.dataset.k]))month(0);pick(a.dataset.k,{fly:1});if(!pin)up();history.replaceState(null,'','#wn-'+a.dataset.k);return}
 a=e.target.closest('a[data-h]');if(a&&!e.metaKey&&!e.ctrlKey){e.preventDefault();how(a.dataset.h);if(!a.closest('nav'))$('#wn-how').scrollIntoView({behavior:still?'instant':'smooth'})}});
/* 곳을 고르면 그곳의 바람 하나를 함께 연다 */
var LEAD={eu:'mistral',af:'harmattan',as:'yanggan',na:'santaana',sa:'zonda',oc:'fremantle'};function visit(v){go(v);if(v==='world'||W[cur]&&W[cur].g===v)return;var k=LEAD[v];if(!blows(W[k]))k=keys.filter(function(k){return W[k].g===v&&blows(W[k])})[0]||k;pick(k)}
var keys=Object.keys(W);vb.forEach(function(b){b.addEventListener('click',function(){visit(b.dataset.v)})});grp.addEventListener('click',function(){visit('eu')});
$('.wn-rnd').addEventListener('click',function(){var p=keys.filter(function(k){return k!==cur&&blows(W[k])}),k=p[Math.floor(Math.random()*p.length)];pick(k,{fly:1});history.replaceState(null,'','#wn-'+k)});
/* 지도를 끌어 옮기기(넓힌 화면에서) */
var dr=null,moved=false;box.addEventListener('pointerdown',function(e){moved=false;if(e.button||tr.s<=1.010)return;dr={x:e.clientX,y:e.clientY,tx:tr.x,ty:tr.y,id:e.pointerId}});
addEventListener('pointermove',function(e){if(!dr||e.pointerId!==dr.id)return;var dx=e.clientX-dr.x,dy=e.clientY-dr.y;if(!moved&&Math.hypot(dx,dy)<7)return;if(!moved){moved=true;box.classList.add('drag')}tr.x=dr.tx+dx;tr.y=dr.ty+dy;clamp();apply();draw()});
function end(){if(!dr)return;dr=null;box.classList.remove('drag');if(moved){names();setTimeout(function(){moved=false},60)}}addEventListener('pointerup',end);addEventListener('pointercancel',end);box.addEventListener('dragstart',function(e){e.preventDefault()});
/* 달 */
function month(m){mon=m;mb.forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.m===m)});names();draw();find()}
mb.forEach(function(b){b.addEventListener('click',function(){month(mon===+b.dataset.m?0:+b.dataset.m)})});
/* 목록 거르기 */
var inp=$('.wn-f input'),tb=A('.wn-t button'),K=$('.wn-k'),tone='';
function find(){var q=low(inp.value.trim()),n=0;keys.forEach(function(k){var w=W[k],ok=(!q||w.text.indexOf(q)>=0)&&(!tone||w.t===tone||w.q.indexOf(tone)>=0)&&(!mon||w.mo&&w.mo.charAt(mon-1)!=='0');w.row.hidden=!ok;if(ok)n++});
 A('.wn-l tbody').forEach(function(t){t.hidden=!A('tr[data-k]:not([hidden])',t).length});var on=q||tone||mon;$('.wn-l').classList.toggle('all',!!on);K.hidden=!on;K.textContent=!on?'':n?[mon?mon+'월에 부는':'',n+'가지'].join(' ').trim():'찾는 바람이 없습니다. 눈, 먼지, 바이칼처럼 짧게 적어 보세요.'}
inp.addEventListener('input',find);$('.wn-f form').addEventListener('submit',function(e){e.preventDefault();find();inp.blur()});
tb.forEach(function(b){b.addEventListener('click',function(){tone=tone===b.dataset.t?'':b.dataset.t;tb.forEach(function(x){x.setAttribute('aria-pressed',x.dataset.t===tone)});find()})});
/* 좁은 화면에서는 곳마다 접어 둔다(넓은 화면의 모양은 그대로). 찾는 말이나 달이 있으면 모두 편다 */
A('.wn-l tbody').forEach(function(t,i){var h=t.querySelector('.wn-g th'),b=document.createElement('button');b.type='button';b.innerHTML='<span>'+h.textContent+'</span><em>'+(t.rows.length-1)+'</em>';h.textContent='';h.appendChild(b);function set(s){t.classList.toggle('shut',s);b.setAttribute('aria-expanded',!s)}set(i>0);b.addEventListener('click',function(){set(!t.classList.contains('shut'))})});
/* 여덟 쪽 나침반 */
var nd=$('.wn-wh .nd'),sc=A('.wn-wh .sc'),rows=A('.wn-ot tbody tr'),e8=A('.wn-8 div'),who=A('.wn-who button'),deg=180,di=0;
function side(i){var t=(i*45+180)%360,d=((t-deg)%360+540)%360-180;deg+=d;di=i;nd.style.transform='rotate('+deg+'deg)';sc.forEach(function(g){g.classList.toggle('on',+g.dataset.i===i)});rows.forEach(function(r){r.classList.toggle('on',+r.dataset.i===i);r.querySelector('button').setAttribute('aria-pressed',+r.dataset.i===i)});e8.forEach(function(x){x.hidden=+x.dataset.i!==i})}
rows.forEach(function(r){var h=r.querySelector('th'),b=document.createElement('button');b.type='button';b.textContent=h.textContent;h.textContent='';h.appendChild(b);r.addEventListener('click',function(){side(+r.dataset.i)})});
sc.forEach(function(g){g.addEventListener('click',function(){side(+g.dataset.i)})});
who.forEach(function(b){b.addEventListener('click',function(){who.forEach(function(x){x.setAttribute('aria-pressed',x===b)});sc.forEach(function(g,i){g.querySelector('text').textContent=rows[i].cells[+b.dataset.w].textContent.split(' · ')[0]})})});
/* 생기는 길 */
var ys=A('.wn-y'),hn=A('.wn-ww nav a');function how(k){ys.forEach(function(y){y.hidden=y.dataset.h!==k});hn.forEach(function(a){if(a.dataset.h===k){a.setAttribute('aria-current','true');var n=a.parentNode;if(n.scrollWidth>n.clientWidth)n.scrollLeft=a.offsetLeft-n.offsetLeft-20}else a.removeAttribute('aria-current')})}
side(0);how('foehn');tones();
var h=decodeURIComponent(location.hash).match(/^#wn-(h-)?([a-z]+)$/);
go(innerWidth<=760?'eu':'world');if(h&&h[1]&&document.getElementById('wn-h-'+h[2]))how(h[2]);
pick(h&&!h[1]&&W[h[2]]?h[2]:innerWidth<=760?'mistral':'harmattan',h&&!h[1]&&W[h[2]]?{fly:1}:0);
addEventListener('hashchange',function(){var m=location.hash.match(/^#wn-([a-z]+)$/);if(m&&W[m[1]])pick(m[1],{fly:1})});
var tm;addEventListener('resize',function(){clearTimeout(tm);tm=setTimeout(function(){top();size();draw()},120)});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(names);
wake();
/* 바람을 짚어 들어온 주소면 글이 아니라 지도부터 보인다 */
if(h&&!h[1]&&W[h[2]])addEventListener('load',function(){setTimeout(function(){scrollTo({top:box.getBoundingClientRect().top+scrollY-90,behavior:'instant'})},60)});
})();
