// 날씨 탐정: 사건의 글과 측정값은 #dt-d(빌드 때 detective.mjs 가 만듦)에 있고, 푼 기록은 이 브라우저(ww-detective)에만 남는다
// 그림판은 가로 800 · 세로 600 칸으로 그리고 화면 크기에 맞춰 늘인다. 도구를 더하려면 T 에 {go,draw,solve} 를 돌려주는 함수를 넣는다
(function(){
'use strict';
var U=window.WWU,$=U.$,$$=U.$$,el=U.el,store=U.store,box=$('#dt'),raw=$('#dt-d');if(!box||!raw)return;
var Q=JSON.parse(raw.textContent),C=Q.c,by={};C.forEach(function(c,i){c.n=i;by[c.id]=c});
var log={};try{log=JSON.parse(store.get('ww-detective')||'{}')||{}}catch(e){}if(typeof log!=='object'||Array.isArray(log))log={};
var home=$('.dt-home'),pan=$('.dt-c'),pg=$('.dt-p'),tx=$('.dt-t'),rt=$('.dt-r'),ctl=$('.dt-ctl'),sayer=$('.dt-say'),pic=$('.dt-box img'),cv=$('.dt-box canvas'),hot=$('.dt-hot'),X=cv.getContext('2d'),W=800,H=600;
var c=null,si=-1,tool=null,found=false,live=0,raf=0,k=1;
var R=Math.PI/180,clamp=function(v,a,b){return v<a?a:v>b?b:v},mix=function(a,b,t){return a+(b-a)*t};
var still=function(){return matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.paper==='ink'};
function rnd(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function css(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()}
function dark(){var c=css('--paper');return c.charAt(0)==='#'&&parseInt(c.slice(1,3),16)<90}
function btn(t,cls,f){var b=el('button',cls,t);b.type='button';if(f)b.addEventListener('click',f);return b}
function say(t){sayer.textContent=t}
function off(w,h){var o=document.createElement('canvas');o.width=w;o.height=h;return o}

/* ---- 그림판 ---- */
function size(){var r=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1),w=Math.round(r.width*d);if(!w)return;if(cv.width!==w){cv.width=w;cv.height=Math.round(w*H/W)}k=W/r.width}
function paint(){if(!tool||cv.hidden)return;size();X.setTransform(cv.width/W,0,0,cv.width/W,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);tool.draw()}
function soon(){if(!raf)raf=requestAnimationFrame(function(){raf=0;paint()})}
/* ms 동안 f(0~1) */
function run(ms,f,end){var n=++live;if(still()){f(1);paint();end&&end();return}var t0=performance.now();(function go(t){if(n!==live)return;var p=clamp((t-t0)/ms,0,1);f(p);paint();if(p<1)requestAnimationFrame(go);else end&&end()})(t0)}
function fs(px){return px*Math.max(1,k)}
function txt(t,x,y,px,o){o=o||{};var s=fs(px||14);X.font=(o.b?600:500)+' '+s+'px '+(css('--sans')||'sans-serif');X.textAlign=o.a||'left';X.textBaseline=o.v||'alphabetic';var w=X.measureText(t).width,l=X.textAlign==='center'?x-w/2:X.textAlign==='right'?x-w:x;if(l<8)x+=8-l;if(l+w>W-8)x-=l+w-W+8;
 if(o.h){X.lineJoin='round';X.lineWidth=s*.28;X.strokeStyle=o.h;X.strokeText(t,x,y)}X.fillStyle=o.c||'#fff';X.fillText(t,x,y)}
var NI='rgba(8,18,32,.72)';
function line(p,col,w,dash){X.beginPath();p.forEach(function(q,i){i?X.lineTo(q[0],q[1]):X.moveTo(q[0],q[1])});X.strokeStyle=col;X.lineWidth=w*Math.max(1,k*.8);X.setLineDash(dash||[]);X.lineCap='round';X.lineJoin='round';X.stroke();X.setLineDash([])}
function dot(x,y,r,col){X.beginPath();X.arc(x,y,r,0,7);X.fillStyle=col;X.fill()}
var IM={};function img(u){if(!IM[u]){var i=new Image();i.onload=soon;i.src=u;IM[u]=i}return IM[u]}
function put(i,x,y,w,h){if(i.complete&&i.naturalWidth)X.drawImage(i,x,y,w,h)}
function lg(x0,y0,x1,y1,st){var g=X.createLinearGradient(x0,y0,x1,y1);st.forEach(function(s){g.addColorStop(s[0],s[1])});return g}
function rg(x,y,r0,x1,y1,r1,st){var g=X.createRadialGradient(x,y,r0,x1,y1,r1);st.forEach(function(s){g.addColorStop(s[0],s[1])});return g}
/* 매끄러운 잡음 */
function noise(seed){var r=rnd(seed),p=[],i;for(i=0;i<4096;i++)p.push(r());return function(x,y){var a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);var g=function(m,n){return p[((m&63)+(n&63)*64)]};return mix(mix(g(a,b),g(a+1,b),u),mix(g(a,b+1),g(a+1,b+1),u),v)}}
function fbm(n,x,y,o){var s=0,a=.5,i;for(i=0;i<(o||4);i++){s+=a*n(x,y);x=x*2.03+7.1;y=y*2.03+3.7;a*=.5}return s}
/* ---- 조작 ---- */
function range(name,min,max,step,val,fmt,f){var l=el('label','dt-rg'),s=el('span'),i=document.createElement('input');i.type='range';i.min=min;i.max=max;i.step=step;i.value=val;
 function up(){var v=+i.value;s.textContent=name+(fmt?' '+fmt(v):'');i.setAttribute('aria-valuetext',fmt?fmt(v):v)}
 i.setAttribute('aria-label',name);i.addEventListener('input',function(){up();f(+i.value)});l.appendChild(s);l.appendChild(i);ctl.appendChild(l);up();
 return{set:function(v){i.value=v;up()},get:function(){return+i.value},el:l}}
function group(name,list,f){var d=el('div','dt-bs'),bs;d.setAttribute('role','group');d.setAttribute('aria-label',name);bs=list.map(function(t,i){var b=btn(t,'btn line',function(){bs.forEach(function(o,j){o.setAttribute('aria-pressed',j===i)});f(i)});b.setAttribute('aria-pressed','false');d.appendChild(b);return b});ctl.appendChild(d);return bs}
function drag(f){cv.classList.add('grab');tool.at=function(e,first){var r=cv.getBoundingClientRect();f((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height,first)}}
cv.addEventListener('pointerdown',function(e){if(!tool||!tool.at)return;cv.setPointerCapture(e.pointerId);tool.down=1;tool.at(e,true)});
cv.addEventListener('pointermove',function(e){if(tool&&tool.down&&tool.at)tool.at(e,false)});
['pointerup','pointercancel'].forEach(function(n){cv.addEventListener(n,function(){if(tool)tool.down=0})});
function spot(x,y,r,name,f){var b=btn('','',function(){f(b)});b.style.cssText='left:'+x/8+'%;top:'+y/6+'%;width:'+r*2/8+'%;height:'+r*2/6+'%';b.setAttribute('aria-label',name);hot.appendChild(b);return b}

var T={};
/* ---- 1. 달 ---- */
var MN=240,mo=off(MN,MN),mx=mo.getContext('2d'),mi=null,mp=null;
/* 해의 방향(s)에서 빛을 받은 달. a 는 보름에서 떨어진 각(도) */
function moon(x,y,r,s){var d=img(Q.disc);if(!mp&&d.complete&&d.naturalWidth){mx.clearRect(0,0,MN,MN);mx.drawImage(d,0,0,MN,MN);mp=mx.getImageData(0,0,MN,MN);mi=mx.createImageData(MN,MN)}if(!mp)return;
 var i=0,u,v,q,z,l,o=mi.data,p=mp.data;for(v=0;v<MN;v++)for(u=0;u<MN;u++,i+=4){var a=(u+.5)/MN*2-1,b=(v+.5)/MN*2-1;q=a*a+b*b;z=Math.sqrt(Math.max(0,1-q));l=s?clamp((a*s[0]+b*s[1]+z*s[2])*5+.15,0,1):1;var m=mix(.14,1,l);o[i]=p[i]*m;o[i+1]=p[i+1]*mix(1.25,1,l)*m;o[i+2]=p[i+2]*mix(1.9,1,l)*m;o[i+3]=p[i+3]*mix(.42,1,Math.min(1,l*3))}
 mx.putImageData(mi,0,0);X.drawImage(mo,x-r,y-r,r*2,r*2)}
function night(){var g=img(Q.night);X.fillStyle='#0c1c33';X.fillRect(0,0,W,H);put(g,0,0,W,H)}
function glow(x,y,r,a){X.fillStyle=rg(x,y,r*.8,x,y,r*3,[[0,'rgba(205,222,245,'+a+')'],[1,'rgba(205,222,245,0)']]);X.fillRect(x-r*3,y-r*3,r*6,r*6)}
/* 지구 그림자에 든 달. (sx,sy)는 그림자 가운데, 달 반지름이 1 */
function bitten(x,y,r,sx,sy,hint){var q=r*2.7,X0=x+sx*r,Y0=y+sy*r;
 if(hint){X.fillStyle=rg(X0,Y0,q*.2,X0,Y0,q,[[0,'rgba(120,42,30,.34)'],[.94,'rgba(120,42,30,.24)'],[1,'rgba(120,42,30,0)']]);X.beginPath();X.arc(X0,Y0,q,0,7);X.fill();X.beginPath();X.arc(X0,Y0,q,0,7);X.strokeStyle='rgba(240,190,170,.7)';X.lineWidth=1.5*Math.max(1,k*.8);X.setLineDash([7,8]);X.stroke();X.setLineDash([])}
 moon(x,y,r,null);X.save();X.beginPath();X.arc(x,y,r+1,0,7);X.clip();X.fillStyle=rg(X0,Y0,0,X0,Y0,q+r*.1,[[0,'rgba(44,14,14,.9)'],[.86,'rgba(30,12,18,.93)'],[.965,'rgba(14,16,30,.93)'],[1,'rgba(14,16,30,0)']]);X.fillRect(x-r-2,y-r-2,r*2+4,r*2+4);X.restore()}
function wanted(){var s=fs(1),r=Math.max(34,26*s),x=24+r,y=24+r;X.fillStyle='rgba(6,14,28,.55)';X.beginPath();X.arc(x,y,r*1.3,0,7);X.fill();bitten(x,y,r*.82,0,2.26,false);txt('그림 속 달',x,y+r*1.3+20*s,14,{a:'center',h:NI})}
T.phase=function(ok){var a=3,lo=3,hi=3,r;function nm(d){return d<1.2||d>28.4?'그믐 무렵':d<6?'초승달':d<9?'반달(상현)':d<13.3?'차오르는 달':d<16.3?'보름달':d<20.8?'기우는 달':d<23.8?'반달(하현)':'그믐달'}
 return{go:function(){r=range('달의 나이',0,29.5,.5,a,function(v){return Math.round(v)+'일째, '+nm(v)},function(v){a=v;lo=Math.min(lo,v);hi=Math.max(hi,v);soon();if(lo<4&&hi>25)ok();else say(hi>25||lo<1?'반대쪽 끝까지도 돌려 보세요.':'밝은 쪽이 어디를 보는지 살펴보세요.')});say('밝은 쪽이 어디를 보는지 살펴보세요.')},
 draw:function(){night();var f=(a/29.53-.5)*360,sn=Math.sin(Math.abs(f)*R),w=f<0?1:-1,t=35*R;glow(440,215,104,.16*(1+Math.cos(f*R))/2);moon(440,215,104,[w*sn*Math.cos(t),sn*Math.sin(t),Math.cos(f*R)]);wanted()},
 solve:function(){run(2600,function(p){a=mix(0,29.5,p);r.set(a)},ok)}}};
T.eclipse=function(ok){var x=-3.1,y=-.6,rx,ry;function chk(){soon();if(Math.abs(x)<.3&&Math.abs(y-2.26)<.2){say('그림 속 달과 같은 모양입니다.');ok()}else{var d=Math.hypot(x,y);say(d>3.75?'그림자가 아직 달에 닿지 않았습니다.':d<1.75?'달이 그림자에 다 들어갔습니다.':y<0?'위쪽부터 가려졌습니다. 그림 속 달은 위쪽이 밝습니다.':Math.abs(x)>=.3?'옆에서 가려졌습니다. 그림자를 가운데로 옮겨 보세요.':y<2.26?'조금 많이 가려졌습니다.':'조금 덜 가려졌습니다.')}}
 function set(a,b){x=clamp(a,-4,4);y=clamp(b,-4,4);rx.set(x);ry.set(-y)}
 return{go:function(){var f=function(v){return v.toFixed(1)};rx=range('그림자 좌우',-4,4,.1,x,f,function(v){x=v;chk()});ry=range('그림자 높이',-4,4,.1,-y,f,function(v){y=-v;chk()});var o;drag(function(a,b,first){if(first)o=[a,b,x,y];set(o[2]+(a-o[0])/86,o[3]+(b-o[1])/86);chk()});chk()},
 draw:function(){night();glow(440,200,86,.1);bitten(440,200,86,x,y,true);wanted()},
 solve:function(){var a=x,b=y;run(1600,function(p){p=p*p*(3-2*p);set(mix(a,0,p),mix(b,2.26,p))},chk)}}};
T.diary=function(ok){var on=-1,seen={},t=0,dr=[],r=rnd(5),i,bs;for(i=0;i<170;i++)dr.push([r()*900,r()*700,.6+r()*.8]);
 function show(n){on=n;seen[n]=1;live++;if(n===0){say('1784년 8월 30일. 29일부터 31일까지 사흘 내내 비가 왔습니다.');run(6000,function(p){t=p*6})}else{say('1793년 8월 21일. 오후에 비가 그쳤고, 승정원일기에 밤 이경부터 사경까지의 월식이 적혀 있습니다.');paint()}if(seen[0]&&seen[1])ok()}
 return{go:function(){bs=group('월식이 있던 밤',['1784년 8월 30일','1793년 8월 21일'],show);say('날짜를 누르면 그날의 날씨가 펼쳐집니다.')},
 draw:function(){night();if(on<0){X.fillStyle='rgba(6,14,28,.35)';X.fillRect(0,0,W,H);txt('어느 밤을 먼저 볼까요?',400,230,18,{a:'center',h:NI,b:1});return}
  if(on===1){glow(470,250,58,.14);bitten(470,250,58,0,2.26,false);return}
  X.fillStyle=lg(0,0,0,H,[[0,'rgba(38,48,62,.95)'],[.55,'rgba(52,64,80,.82)'],[1,'rgba(30,40,54,.5)']]);X.fillRect(0,0,W,H);
  for(var j=0;j<9;j++){var x=(j*113+t*9)%1000-100,y=40+(j*71)%230;X.fillStyle=rg(x,y,10,x,y,190,[[0,'rgba(110,124,142,.34)'],[1,'rgba(110,124,142,0)']]);X.fillRect(x-190,y-190,380,380)}
  X.strokeStyle='rgba(206,222,238,.42)';X.lineWidth=1.3*Math.max(1,k*.7);X.beginPath();dr.forEach(function(d){var y=(d[1]+t*900*d[2])%700-60,x=d[0]-y*.1-20;X.moveTo(x,y);X.lineTo(x-4*d[2],y+34*d[2])});X.stroke()},
 solve:function(){bs[0].click();setTimeout(function(){if(tool&&c&&c.id==='moon'&&bs[1].isConnected)bs[1].click()},still()?0:2200)}}};

/* ---- 2. 그림자: 해의 자리는 미국 해양대기청의 셈법(1945년 8월 14일, 타임스스퀘어). 벽은 서북서(299도)를 보고 그림자를 드리운 간판은 70m 떨어져 있다고 놓았다 ---- */
function sun(min){var la=40.758,lo=-73.985,jd=2431681.5+(min+240)/1440,t=(jd-2451545)/36525,L=(280.46646+t*36000.76983)%360,M=357.52911+35999.05029*t,e=.016708634-.000042037*t,c=Math.sin(M*R)*(1.914602-.004817*t)+Math.sin(2*M*R)*.019993+Math.sin(3*M*R)*.000289,l=L+c-.00569-.00478*Math.sin((125.04-1934.136*t)*R),o=23.43929-.01300*t+.00256*Math.cos((125.04-1934.136*t)*R),d=Math.asin(Math.sin(o*R)*Math.sin(l*R)),y=Math.pow(Math.tan(o/2*R),2),
  q=4/R*(y*Math.sin(2*L*R)-2*e*Math.sin(M*R)+4*e*y*Math.sin(M*R)*Math.cos(2*L*R)-.5*y*y*Math.sin(4*L*R)-1.25*e*e*Math.sin(2*M*R)),h=((min+q+4*lo+240)/4-180)*R,z=Math.asin(Math.sin(la*R)*Math.sin(d)+Math.cos(la*R)*Math.cos(d)*Math.cos(h));
 return{alt:z/R,az:(Math.atan2(Math.sin(h),Math.cos(h)*Math.sin(la*R)-Math.tan(d)*Math.cos(la*R))/R+180)%360}}
function cast(min){var s=sun(min),a=s.az-299,o={s:s,lit:Math.cos(a*R)>.03};if(o.lit){o.x=70*Math.tan(a*R);o.y=70*Math.tan(s.alt*R)/Math.cos(a*R)}return o}
var wall=null,REF=cast(1071),PX=10;
function mkwall(){var o=off(1000,750),x=o.getContext('2d'),r=rnd(9),n=noise(3),i,j,a,b;x.scale(1.25,1.25);x.fillStyle='#cdbb9c';x.fillRect(0,0,W,H);
 for(j=0;j<H;j+=5)for(i=(j%10?-7:0);i<W;i+=15){var v=fbm(n,i/60,j/60,3);x.fillStyle='rgba('+(v>.45?'255,244,220':'96,74,52')+','+(Math.abs(v-.45)*.7+r()*.1)+')';x.fillRect(i,j,14,4.3)}
 for(i=0;i<9;i++)for(j=0;j<5;j++){a=18+i*88;b=22+j*120;x.fillStyle='#e7dabf';x.fillRect(a-7,b-9,62,92);x.fillStyle='#8d7a5e';x.fillRect(a-7,b+81,62,3);var g=x.createLinearGradient(a,b,a+48,b+74);g.addColorStop(0,'#2c3b49');g.addColorStop(.5,r()<.35?'#8ba0ac':'#3c4e5c');g.addColorStop(1,'#18222c');x.fillStyle=g;x.fillRect(a,b,48,74);if(r()<.4){x.fillStyle='rgba(226,214,186,.75)';x.fillRect(a,b,48,18+r()*30)}x.fillStyle='#b9a888';x.fillRect(a,b+35,48,3.5);x.fillRect(a+22.500,b,3,74);x.fillStyle='rgba(60,40,24,.35)';x.fillRect(a-9,b+84,66,5);x.fillStyle='#efe3c9';x.fillRect(a-10,b+77,68,6)}
 [0,120,240,360,480].forEach(function(y){x.fillStyle='rgba(255,248,230,.5)';x.fillRect(0,y+2,W,2.5);x.fillStyle='rgba(70,50,32,.28)';x.fillRect(0,y+4.500,W,3)});return o}
/* ㄱ자 간판과 그 아래 지붕. (x,y)는 간판 꼭대기의 오른쪽 모서리 */
function sign(x,y){X.moveTo(x-150,y);X.lineTo(x,y);X.lineTo(x,y+112);X.lineTo(x-34,y+112);X.lineTo(x-34,y+34);X.lineTo(x-150,y+34);X.closePath()}
function scene(min){var s=cast(min),x=430+(s.lit?(s.x-REF.x)*PX:0),y=226+(s.lit?(s.y-REF.y)*PX:0),w=clamp((45-s.s.alt)/40,0,1);if(!wall)wall=mkwall();X.drawImage(wall,0,0,W,H);
 X.globalCompositeOperation='multiply';X.fillStyle='rgb(255,'+Math.round(mix(250,206,w))+','+Math.round(mix(238,150,w))+')';X.fillRect(0,0,W,H);
 var sh='rgba(66,80,118,.93)';if(!s.lit){X.fillStyle=sh;X.fillRect(0,0,W,H)}
 else{X.save();X.shadowColor=sh;X.shadowBlur=9*cv.width/W;X.shadowOffsetX=3000*cv.width/W;X.fillStyle='#000';X.beginPath();X.translate(-3000,0);sign(x,y);for(var i=0;i<4;i++)X.rect(x-148+i*38,y+30,4,90);X.rect(-400,y+110,1600,1400);X.fill();X.restore()}
 X.globalCompositeOperation='source-over';X.beginPath();sign(430,226);X.strokeStyle='rgba(10,20,34,.75)';X.lineWidth=5*Math.max(1,k*.6);X.stroke();X.strokeStyle='#fff';X.lineWidth=2.4*Math.max(1,k*.6);X.setLineDash([9,7]);X.stroke();X.setLineDash([]);
 var r=Math.max(44,32*k),cx=W-r-20,cy=r+20,m=min%60*6*R;dot(cx,cy,r,'#f3eee0');X.strokeStyle='#3a3226';X.lineWidth=3;X.stroke();for(i=0;i<12;i++)line([[cx+Math.sin(i*30*R)*r*.8,cy-Math.cos(i*30*R)*r*.8],[cx+Math.sin(i*30*R)*r*.9,cy-Math.cos(i*30*R)*r*.9]],'#3a3226',1.6);line([[cx,cy],[cx+Math.sin(m)*r*.74,cy-Math.cos(m)*r*.74]],'#1d2a38',3);dot(cx+r*.3,cy+r*.34,r*.46,'rgba(120,112,96,.94)');return s}
function hm(m){var h=Math.floor(m/60);return(h>12?h-12:h)+'시 '+m%60+'분'}
function gap(m){var s=cast(m);return s.lit?Math.hypot(s.x-REF.x,s.y-REF.y):null}
function tell(m){var s=cast(m),g=gap(m),h='해의 높이 '+s.s.alt.toFixed(1)+'도. ';say('오후 '+hm(m)+'. '+h+(g==null?'해가 벽 뒤쪽에 있어 벽 전체가 그늘입니다.':g<1?'그림자가 점선에 겹칩니다.':s.y>REF.y+36?'그림자가 벽 아래로 벗어나 있습니다.':'점선에서 '+g.toFixed(g<10?1:0)+'m 어긋납니다.'))}
function glide(a,b,f,end){run(900,function(p){f(Math.round(mix(a,b,p*p*(3-2*p))))},end)}
T.hours=function(ok){var m=830,bs,l=[110,170,230,290,350,410];return{go:function(){bs=group('시각',l.map(hm),function(i){var t=l[i]+720;glide(m,t,function(v){m=v},function(){tell(t);if(t===1070)ok()})});say('벽의 그림자가 점선에 겹치는 시각은 언제일까요?')},draw:function(){scene(m)},solve:function(){bs[4].click()}}};
T.minute=function(ok){var m=1050,r;return{go:function(){r=range('오후',1050,1090,1,m,hm,function(v){m=v;soon();tell(v);if(v===1071)ok()});tell(m)},draw:function(){scene(m)},solve:function(){glide(m,1071,function(v){m=v;r.set(v)},function(){tell(1071);ok()})}}};
T.claims=function(ok){var m=1071,n={},bs,l=[840,1143];return{go:function(){bs=group('전해 오던 시각',['오후 2시','저녁 7시 3분'],function(i){glide(m,l[i],function(v){m=v},function(){tell(l[i]);n[i]=1;if(n[0]&&n[1])ok()})});say('점선은 사진 속 그림자의 자리입니다.')},draw:function(){scene(m)},solve:function(){bs[0].click();setTimeout(function(){if(bs[1].isConnected)bs[1].click()},still()?0:2400)}}};

/* ---- 3. 나이테 ---- */
var A=Q.a,B=Q.b,NY=A.v.length,NS=B.v.length,YW=720/NY,wood=null;
function corr(s){var i=s-A.from,a=A.v.slice(i,i+NS),b=B.v,m=function(v){return v.reduce(function(p,q){return p+q},0)/v.length},x=m(a),y=m(b),n=0,p=0,q=0;a.forEach(function(v,j){n+=(v-x)*(b[j]-y);p+=(v-x)*(v-x);q+=(b[j]-y)*(b[j]-y)});return n/Math.sqrt(p*q)}
function grain(){var o=off(800,80),x=o.getContext('2d'),n=noise(8),d=x.createImageData(800,80),i,j,v,p=0;for(j=0;j<80;j++)for(i=0;i<800;i++,p+=4){v=fbm(n,i/5,j/40,3)-.45+(fbm(n,i/90+9,j/9,3)-.45)*.9;d.data[p]=d.data[p+1]=d.data[p+2]=v>0?255:40;d.data[p+3]=Math.abs(v)*150}x.putImageData(d,0,0);return o}
/* 나무 심 한 토막: 가늘게 자란 해일수록 짙다 */
function core(v,x,y,w,h,r){X.save();X.beginPath();X.rect(x,y,w*v.length,h);X.clip();v.forEach(function(q,i){var t=clamp(q/1500,0,1),a=x+i*w;X.fillStyle='rgb('+Math.round(mix(118,222,t))+','+Math.round(mix(70,180,t))+','+Math.round(mix(38,124,t))+')';X.fillRect(a,y,w+.6,h);X.fillStyle='rgba(70,34,14,'+mix(.85,.4,t)+')';X.fillRect(a+w*.8,y,w*.24,h)});if(!wood)wood=grain();X.globalAlpha=.5;X.drawImage(wood,x%200,y,w*v.length+200,h);X.globalAlpha=1;X.fillStyle=lg(0,y,0,y+h,[[0,'rgba(255,240,214,.3)'],[.3,'rgba(255,240,214,0)'],[1,'rgba(40,18,6,.4)']]);X.fillRect(x,y,w*v.length,h);X.restore()}
function hump(v,x,y,w,s,col,op){var f=function(q){return y+s*Math.min(q,2300)/2300*165};X.beginPath();X.moveTo(x,y);v.forEach(function(q,i){var a=x+(i+.5)*w;if(!i)X.lineTo(a,f(q));else{var p=x+(i-.5)*w,g=f(v[i-1]);X.bezierCurveTo(p+w*.5,g,a-w*.5,f(q),a,f(q))}});X.lineTo(x+v.length*w,y);X.closePath();X.fillStyle=lg(0,y+s*170,0,y,[[0,col],[1,op]]);X.globalAlpha=.62;X.fill();X.globalAlpha=1}
T.match=function(ok){var s=1545,r;function up(v){s=v;soon();var q=corr(v);say(v===1565?'무늬가 처음부터 끝까지 겹칩니다.':'겹치는 정도 '+Math.max(0,Math.round(q*100))+'%. '+(q>.5?'아주 가깝습니다.':q>.25?'조금 닮은 곳이 있습니다.':'무늬가 서로 어긋납니다.'));if(v===1565)ok()}
 return{go:function(){r=range('조각이 시작하는 해',A.from,A.from+NY-NS,1,s,function(v){return v+'년'},up);var o;drag(function(x,y,f){if(f)o=[x,s];var v=clamp(Math.round(o[1]+(x-o[0])/YW),A.from,A.from+NY-NS);r.set(v);up(v)});up(s)},
 draw:function(){var i,y,ink=css('--ink'),i2=css('--ink-2'),x0=40,sx=x0+(s-A.from)*YW;X.fillStyle=css('--card');X.fillRect(0,0,W,H);
  hump(A.v,x0,232,YW,-1,css('--sky'),css('--steel'));core(A.v,x0,234,YW,54);core(B.v,sx,322,YW,54);hump(B.v,sx,378,YW,1,css('--teal'),css('--mint'));
  for(y=1550;y<1631;y+=20){i=x0+(y-A.from+.5)*YW;txt(y+'',i,306,13,{a:'center',v:'middle',c:i2})}
  txt('나이를 아는 나무',x0,40,15,{c:ink,b:1});if(sx<410)txt('나이를 모르는 조각',sx+NS*YW+14,349,15,{v:'middle',c:ink,b:1});else txt('나이를 모르는 조각',sx-14,349,15,{a:'right',v:'middle',c:ink,b:1})},
 solve:function(){var a=s;run(1400,function(p){var v=Math.round(mix(a,1565,p));r.set(v);s=v},function(){up(1565)})}}};
T.narrow=function(ok){var a=1572,b=1603,s=1576,r,v=A.v.slice(a-A.from,b-A.from+1),sum=v.reduce(function(p,q){return p+q},0),tex=null;
 function avg(y){var i=y-A.from;return(A.v[i]+A.v[i+1]+A.v[i+2])/30}
 function up(y){s=y;soon();say(y+'~'+(y+2)+'년의 고리는 보통의 '+Math.round(avg(y))+'%'+(y===1587?'. 이 조각에서 가장 가는 세 해입니다.':'입니다.'));if(y===1587)ok()}
 function mk(){var o=off(800,600),x=o.getContext('2d'),n=noise(12),d=x.createImageData(800,600),p=0,i,j,e=[],q=0,S=760;v.forEach(function(w){q+=w/sum*S;e.push(q)});
  for(j=0;j<600;j++)for(i=0;i<800;i++,p+=4){var ya=(j-300),dist=Math.sqrt((i+900)*(i+900)+ya*ya)-920+(fbm(n,i/120,j/80,3)-.45)*9,t=0,l=.5,z=0;
   if(dist>0&&dist<S){while(e[z]<dist)z++;var u0=z?e[z-1]:0,w=e[z]-u0;t=(dist-u0)/w;l=mix(1,.18,Math.pow(t,w<10?1.2:3.2))}else l=.62;
   var g=fbm(n,i/46+5,j/2.4,3)-.45,f=fbm(n,i/9,j/9+40,2)-.37;l=clamp(l*.9+g*.24+f*.16,0,1);d.data[p]=mix(92,226,l);d.data[p+1]=mix(50,180,l);d.data[p+2]=mix(26,122,l);d.data[p+3]=255}
  x.putImageData(d,0,0);tex={o:o,e:e}}
 return{go:function(){r=range('돋보기 자리',a,b-2,1,s,function(y){return y+'~'+(y+2)+'년'},up);drag(function(x){if(!tex)return;var d=x-20,z=0;while(z<tex.e.length-1&&tex.e[z]<d)z++;var y=clamp(a+z-1,a,b-2);r.set(y);up(y)});up(s)},
 draw:function(){if(!tex)mk();X.drawImage(tex.o,0,0,W,H);var i=s-a,x0=20+(i?tex.e[i-1]:0),x1=20+tex.e[i+2],arc=function(x){var q=[],y;for(y=0;y<=600;y+=30)q.push([Math.sqrt(Math.max(0,(x+900)*(x+900)-(y-300)*(y-300)))-900,y]);return q},L=arc(x0),Z=arc(x1);
  X.beginPath();X.rect(0,0,W,H);L.forEach(function(q,j){j?X.lineTo(q[0],q[1]):X.moveTo(q[0],q[1])});Z.reverse().forEach(function(q){X.lineTo(q[0],q[1])});X.closePath();X.fillStyle='rgba(18,26,38,.42)';X.fill('evenodd');line(L,'#fff',2);line(Z,'#fff',2);
  txt(s+'~'+(s+2)+'년',(x0+x1)/2,70,18,{a:'center',b:1,h:'rgba(30,14,4,.8)'});txt('안쪽',16,584,14,{h:'rgba(30,14,4,.8)'});txt('껍질 쪽',784,584,14,{a:'right',h:'rgba(30,14,4,.8)'})},
 solve:function(){var q=s;run(1400,function(p){s=Math.round(mix(q,1587,p));r.set(s)},function(){up(1587)})}}};

/* ---- 4. 쓰러진 숲. 가: 한 점에서 퍼진 바람. 나: 안으로 감기며 오른쪽으로 지나간 회오리에서 가장 센 순간의 바람 ---- */
function forest(seed,spin){var r=rnd(seed),L=[],i,g,x,y,a,tries=0;while(L.length<64&&tries++<4000){x=50+r()*700;y=50+r()*500;if(L.some(function(t){return Math.hypot(t.x-x,t.y-y)<56}))continue;
  if(!spin){var dx=x-420,dy=y-290,q=Math.hypot(dx,dy);if(q<34)continue;a=Math.atan2(dy,dx)+(r()-.5)*.09}
  else{var best=0;a=0;for(i=-400;i<=400;i+=8){var ux=-i,uy=y-300,d=Math.hypot(ux,uy)||1,v=d<80?d/80:80/d,wx=v*(uy/d)*-1*-1-v*1.05*ux/d+.34,wy=v*(-ux/d)-v*1.05*uy/d,s=wx*wx+wy*wy;if(s>best){best=s;a=Math.atan2(wy,wx)}}a+=(r()-.5)*.16}
  L.push({x:x,y:y,a:a,l:42+r()*22})}return L}
function ground(L,seed){var o=off(1000,750),x=o.getContext('2d'),r=rnd(seed+5),n=noise(seed),d=x.createImageData(1000,750),p=0,i,j,v,u;for(j=0;j<750;j++)for(i=0;i<1000;i++,p+=4){v=fbm(n,i/90,j/90,4);u=fbm(n,i/7+20,j/7,2);v=v*.8+u*.35;d.data[p]=mix(44,128,v);d.data[p+1]=mix(58,120,v);d.data[p+2]=mix(38,80,v);d.data[p+3]=255}x.putImageData(d,0,0);x.scale(1.25,1.25);
 function crown(a,b,s,lt){for(var q=0;q<11;q++){var an=r()*7,z=r()*s*.62,w=s*(.34+r()*.3),h=mix(.24,.5,r())*lt;x.fillStyle='rgba(10,20,12,.22)';x.beginPath();x.arc(a+Math.cos(an)*z+s*.3,b+Math.sin(an)*z+s*.34,w,0,7);x.fill()}for(q=0;q<16;q++){an=r()*7;z=r()*s*.66;w=s*(.2+r()*.24);h=r();x.fillStyle='rgba('+Math.round(mix(34,92,h)*lt)+','+Math.round(mix(62,122,h)*lt)+','+Math.round(mix(40,62,h)*lt)+',.85)';x.beginPath();x.arc(a+Math.cos(an)*z-s*.08,b+Math.sin(an)*z-s*.1,w,0,7);x.fill()}}
 for(i=0;i<260;i++){var e=Math.floor(r()*4),t=r(),q=r()*r()*34;crown(e<2?t*W:e===2?q:W-q,e===0?q:e===1?H-q:t*H,17+r()*9,1)}
 L.forEach(function(t){x.save();x.translate(t.x,t.y);x.rotate(t.a);var l=t.l;x.fillStyle='rgba(8,14,8,.4)';x.beginPath();x.ellipse(l*.1+4,7,l*.62,7,0,0,7);x.fill();
  x.strokeStyle='#5c4630';x.lineWidth=5.500;x.lineCap='round';x.beginPath();x.moveTo(-l*.5,0);x.lineTo(l*.45,0);x.stroke();x.strokeStyle='#bfa37c';x.lineWidth=2.200;x.beginPath();x.moveTo(-l*.5,-1.200);x.lineTo(l*.3,-1);x.stroke();
  x.fillStyle='#6d4f33';x.beginPath();x.ellipse(-l*.53,0,4.500,9,0,0,7);x.fill();x.fillStyle='#3d2a1a';x.beginPath();x.ellipse(-l*.56,0,2.600,6.500,0,0,7);x.fill();
  for(var q=0;q<26;q++){var h=r(),z=mix(.02,.62,r())*l,s=(1-z/l*1.1)*11+2;x.fillStyle='rgba('+Math.round(mix(52,120,h))+','+Math.round(mix(84,142,h))+','+Math.round(mix(46,74,h))+',.9)';x.beginPath();x.ellipse(z,(r()-.5)*s*1.7,5.500,2.600,(r()-.5)*1.6,0,7);x.fill()}x.restore()});return o}
function fall(seed,spin){return function(ok){var L=forest(seed,spin),g=null,n=0,pend=null,fin=0;function pick(t,b){if(t.on)return;t.on=1;t.p=0;n++;if(b)b.disabled=true;say(n<8?n+'그루를 쟀습니다. '+(8-n)+'그루 더 재 보세요.':'여덟 그루를 모두 쟀습니다.');run(600,function(p){L.forEach(function(q){if(q.on)q.p=Math.max(q.p,p)})},function(){L.forEach(function(q){if(q.on)q.p=1});if(n>=8)run(700,function(p){fin=p},ok)})}
 /* 여덟 그루는 둘레에 고루 퍼지게 고른다 */
 function next(){var f=L.filter(function(t){return!t.on}),d=function(t){var m=1e9;L.forEach(function(q){if(q.on)m=Math.min(m,Math.hypot(q.x-t.x,q.y-t.y))});return m===1e9?-Math.hypot(t.x-160,t.y-140):Math.min(m,230)+(spin?-Math.abs(Math.abs(t.y-300)-120):Math.hypot(t.x-420,t.y-290)*.1)};f.sort(function(a,b){return d(b)-d(a)});return f[0]}
 return{go:function(){L.forEach(function(t,i){t.b=spot(t.x,t.y,26,'쓰러진 나무 '+(i+1),function(b){if(n<8)pick(t,b)});t.b.tabIndex=-1});ctl.appendChild(btn('한 그루 재기','btn line',function(){if(n<8){var t=next();pick(t,t.b);this.disabled=n>7}}));say('나무 밑동에서 바람이 불어온 쪽으로 선을 긋습니다.')},
 draw:function(){if(!g)g=ground(L,seed);X.drawImage(g,0,0,W,H);if(n){X.fillStyle='rgba(8,16,26,.3)';X.fillRect(0,0,W,H)}L.forEach(function(t){if(!t.on)return;var c=Math.cos(t.a),s=Math.sin(t.a),l=spin?520:Math.min(620,Math.hypot(t.x-420,t.y-290)+60);line([[t.x+c*t.l*.5,t.y+s*t.l*.5],[t.x-c*l*t.p,t.y-s*l*t.p]],'rgba(255,255,255,.92)',1.6);dot(t.x-c*t.l*.5,t.y-s*t.l*.5,5*Math.max(1,k*.7),'#fff')});
  if(!spin&&fin){X.globalAlpha=fin;X.beginPath();X.arc(420,290,46,0,7);X.strokeStyle='#ffd08a';X.lineWidth=3.5*Math.max(1,k*.7);X.stroke();X.globalAlpha=1}
  if(spin&&fin){X.globalAlpha=fin;line([[40,300],[760,300]],'#ffd08a',2.4,[14,10]);txt('회오리가 지나간 길',750,288,15,{a:'right',b:1,h:NI,c:'#ffe2b4'});X.globalAlpha=1}},
 solve:function(){L.forEach(function(){if(n<8){var t=next();t.on=1;t.p=0;t.b.disabled=true;n++}});say('여덟 그루를 모두 쟀습니다.');run(1000,function(p){L.forEach(function(q){if(q.on)q.p=Math.max(q.p,p)})},function(){run(600,function(p){fin=p},ok)})}}}}
T.fallA=fall(21,false);T.fallB=fall(34,true);

/* ---- 5. 벚꽃 ---- */
var BX=function(d){return 70+(d-83)/(127-83)*700},BY=function(t){return 520-t/12*460},RE=[30.285,-.229];
function day(d){return d>90?(d>120?'5월 '+(d-120):'4월 '+(d-90)):'3월 '+(d-59)}
function petal(x,y,s,a){X.save();X.translate(x,y);X.rotate(a);X.fillStyle='rgba(222,128,154,.82)';for(var i=0;i<5;i++){X.rotate(72*R);X.beginPath();X.ellipse(0,-s*.55,s*.33,s*.5,0,0,7);X.fill()}dot(0,0,s*.2,'#fff3d8');X.restore()}
function plot(y0,y1,ext){var i2=css('--ink-2'),ln=css('--line'),t,d;X.fillStyle=css('--card');X.fillRect(0,0,W,H);X.fillStyle=lg(0,60,0,520,[[0,'rgba(240,160,60,.13)'],[.5,'rgba(240,160,60,0)'],[1,'rgba(60,130,190,.2)']]);X.fillRect(70,50,700,470);
 for(t=0;t<=12;t+=3){line([[70,BY(t)],[770,BY(t)]],ln,1);txt(t+'도',60,BY(t),13,{a:'right',v:'middle',c:i2})}[90,100,110,120].forEach(function(d){txt(k>1.6?day(d).replace('월 ','/'):day(d)+'일',BX(d),520+fs(20),13,{a:'center',c:i2})});
 Q.bl.forEach(function(p,i){petal(BX(p[0])+((i*37)%7-3),BY(p[1]),9*Math.max(1,k*.62),i)});
 var f=function(d){return y0+(y1-y0)*(d-86)/29},col=css('--sky');line([[BX(84),BY(f(84))],[BX(115),BY(f(115))]],col,3);if(ext)line([[BX(115),BY(f(115))],[BX(126),BY(f(126))]],col,3,[9,9]);return f}
T.ruler=function(ok){var a=6,b=9,ra,rb;function err(){var s=0;Q.bl.forEach(function(p){var e=a+(b-a)*(p[0]-86)/29-p[1];s+=e*e});return Math.sqrt(s/Q.bl.length)}
 function up(){soon();var e=err();say('점들은 선에서 보통 '+e.toFixed(1)+'도 떨어져 있습니다.'+(e<.93?' 이보다 더 잘 맞추기는 어렵습니다.':e<1.3?' 거의 맞았습니다.':''));if(e<.93)ok()}
 return{go:function(){var f=function(v){return v.toFixed(1)+'도'};ra=range('왼쪽 끝',0,12,.1,a,f,function(v){a=v;up()});rb=range('오른쪽 끝',0,12,.1,b,f,function(v){b=v;up()});drag(function(x,y){var t=clamp(Math.round((520-y)/460*120)/10,0,12);if(x<420){a=t;ra.set(t)}else{b=t;rb.set(t)}up()});up()},
 draw:function(){plot(a,b);[[86,a],[115,b]].forEach(function(p){dot(BX(p[0]),BY(p[1]),11*Math.max(1,k*.6),css('--paper'));dot(BX(p[0]),BY(p[1]),8*Math.max(1,k*.6),css('--sky'))})},
 solve:function(){var p0=a,q0=b;run(1300,function(p){a=mix(p0,10.6,p);b=mix(q0,3.9,p);ra.set(a);rb.set(b)},up)}}};
T.read=function(ok){var l=[[1409,86,'3월 27일'],[1816,103,'4월 12일'],[1323,124,'5월 4일']],on=-1,q=0,s={},bs;return{go:function(){bs=group('옛 기록',l.map(function(x){return x[0]+'년'}),function(i){on=i;s[i]=1;run(900,function(p){q=p},function(){var t=RE[0]+RE[1]*l[i][1];say(l[i][0]+'년에는 '+l[i][2]+'에 꽃이 피었습니다. 선을 따라 읽으면 3월 기온은 '+(i===2?'2도 안팎':t.toFixed(0)+'도쯤')+'입니다.');if(s[0]&&s[1]&&s[2])ok()})});say('요즘(1991~2020년) 교토의 3월 평균기온은 8.8도입니다.')},
 draw:function(){plot(RE[0]+RE[1]*86,RE[0]+RE[1]*115,true);line([[70,BY(8.8)],[770,BY(8.8)]],css('--teal'),1.6,[4,7]);txt('요즘 8.8도',764,BY(8.8)-8,14,{a:'right',c:css('--teal'),b:1,h:css('--card')});if(on<0)return;var d=l[on][1],t=RE[0]+RE[1]*d,x=BX(d),y=BY(t),a=clamp(q*2,0,1),b=clamp(q*2-1,0,1),n=css('--now');line([[x,520],[x,mix(520,y,a)]],n,2.6);if(b)line([[x,y],[mix(x,70,b),y]],n,2.6);petal(x,520,17*Math.max(1,k*.62),0);if(b===1)txt(on===2?'2도 안팎':t.toFixed(0)+'도쯤',82,y-10,18,{b:1,c:n,h:css('--card')});txt(l[on][0]+'년',x,y-22*Math.max(1,k*.7),16,{a:'center',b:1,c:css('--ink'),h:css('--card')})},
 solve:function(){[0,1,2].forEach(function(i){setTimeout(function(){if(bs[i].isConnected)bs[i].click()},still()?0:i*1700)})}}};

/* ---- 6. 얼음 ---- */
var I0=1350,I1=1166,IX=function(y){return 30+(I0-y)/(I0-I1)*740},icet=null;
function mkice(){var o=off(1480,120),x=o.getContext('2d'),n=noise(44),d=x.createImageData(1480,120),p=0,i,j;for(j=0;j<120;j++)for(i=0;i<1480;i++,p+=4){var y=I0-i/8,b=Math.sin(y*6.283)*.5+.5,v=.62+b*.16+(fbm(n,i/14,j/70,3)-.45)*.6+(fbm(n,i/3,j/3,2)-.37)*.24,z=(j-60)/60,s=Math.sqrt(Math.max(0,1-z*z)),h=Math.exp(-Math.pow((j-30)/9,2))*.35;v=clamp(v,0,1)*mix(.5,1,s)+h;d.data[p]=clamp(mix(62,212,v),0,255);d.data[p+1]=clamp(mix(108,236,v),0,255);d.data[p+2]=clamp(mix(142,248,v),0,255);d.data[p+3]=255}x.putImageData(d,0,0);return o}
function iceview(pr,sel){var ys=[[190,1,'그린란드'],[520,2,'남극']],i,x;X.fillStyle=lg(0,0,0,H,[[0,'#0e2234'],[1,'#16344a']]);X.fillRect(0,0,W,H);if(!icet)icet=mkice();
 ys.forEach(function(r){var y=r[0],f=function(t){var s=0;Q.ice.forEach(function(e){if(e[r[1]])s=Math.max(s,e[r[1]]*Math.exp(-Math.pow((t-e[0])/1.15,2)))});return s*1.28};X.save();X.beginPath();X.moveTo(48,y);X.arcTo(770,y,770,y+66,18);X.arcTo(770,y+66,30,y+66,18);X.arcTo(30,y+66,30,y,18);X.arcTo(30,y,770,y,18);X.closePath();X.clip();X.drawImage(icet,30,y,740,66);Q.ice.forEach(function(e){if(!e[r[1]]||IX(e[0])>pr)return;x=IX(e[0]);X.fillStyle=lg(x-9,0,x+9,0,[[0,'rgba(96,78,52,0)'],[.5,'rgba(96,78,52,'+clamp(.2+e[r[1]]/130,0,.8)+')'],[1,'rgba(96,78,52,0)']]);X.fillRect(x-9,y,18,66)});X.restore();
  X.beginPath();X.moveTo(30,y-8);for(x=30;x<=Math.min(770,pr);x+=1.5)X.lineTo(x,y-8-f(I0-(x-30)/740*(I0-I1)));X.lineTo(Math.min(770,pr),y-8);X.closePath();X.fillStyle=lg(0,y-150,0,y-8,[[0,'rgba(255,196,120,.95)'],[1,'rgba(127,207,190,.35)']]);X.fill();X.strokeStyle='#d9f2ec';X.lineWidth=1.5*Math.max(1,k*.7);X.stroke();txt(r[2],46,y+33,16,{b:1,v:'middle',h:'rgba(10,26,42,.85)'})});
 [1325,1300,1275,1250,1225,1200,1175].forEach(function(y,i){if(k<1.5||i%2)txt(y+'',IX(y),296,13,{a:'center',c:'#c3dbe8'})});
 if(pr<770)line([[pr,20],[pr,590]],'#fff',2);if(sel)line([[IX(sel),20],[IX(sel),590]],'#fff',2)}
T.core=function(ok){var p=30,r,l=0;function up(v){p=v;soon();var y=Math.round(I0-(v-30)/740*(I0-I1)),h=Q.ice.filter(function(e){return Math.abs(e[0]-y)<3}).sort(function(a,b){return b[1]+b[2]-a[1]-a[2]})[0];say(h?h[0]+'년의 층에 황이 있습니다. '+(h[1]&&h[2]?'두 극에 모두 남았습니다.':h[1]?'그린란드에만 남았습니다.':'남극에만 남았습니다.'):y+'년의 얼음. 조용합니다.');if(v>=768)ok()}
 return{go:function(){r=range('탐침',30,770,1,p,function(v){return Math.round(I0-(v-30)/740*(I0-I1))+'년'},up);drag(function(x){var v=clamp(Math.round(x),30,770);r.set(v);up(v)});say('왼쪽이 얕은 얼음, 오른쪽이 깊은 얼음입니다.')},draw:function(){iceview(p)},solve:function(){var a=p;run(3200,function(q){p=mix(a,770,q);r.set(p)},function(){up(770)})}}};
T.peak=function(ok){var i=1,r,e=Q.ice;function tl(){var q=e[i];say(q[0]+'년. 그린란드 '+q[1]+', 남극 '+q[2]+' (얼음 1㎢에 쌓인 황산염 kg)')}function up(v){i=v;soon();tl()}
 function put(){var q=e[i];if(q[0]===1257){ok();return}say(q[0]+'년. '+(!q[1]||!q[2]?'한쪽 극에만 남은 층입니다. 화산이 그쪽 가까이에 있었을 것입니다.':'두 극에 함께 남았지만 더 높이 솟은 층이 있습니다.'))}
 return{go:function(){r=range('고른 층',0,e.length-1,1,i,function(v){return e[v][0]+'년'},up);ctl.appendChild(btn('이 층으로 정하기','btn line',put));drag(function(x){var b=0;e.forEach(function(q,j){if(Math.abs(IX(q[0])-x)<Math.abs(IX(e[b][0])-x))b=j});r.set(b);up(b)});tl()},draw:function(){iceview(770,e[i][0])},solve:function(){e.forEach(function(q,j){if(q[0]===1257)i=j});r.set(i);up(i);ok()}}};
T.suspects=function(ok){var V=[['엘치촌','멕시코',17.36,-93.23,0],['킬로토아','에콰도르',-.85,-78.9,1,0],['사말라스','인도네시아',-8.42,116.46,1,1],['오카타이나','뉴질랜드',-38.12,176.5,0]],bs=[],n=0;
 function xy(la,lo){la*=R;lo*=R;var q=la*la,q2=q*q,K=1000/(2*Math.PI*.8707);return[(500+lo*(.8707-.131979*q+q2*(-.013791+q2*(.003971*q-.001529*q2)))*K)*.8,(252-la*(1.007226+q*(.015085+q2*(-.044475+.028874*q-.005916*q2)))*K)*.8+96]}
 function done(){if(++n===6)ok()}function res(td,y,t){td.textContent='';td.appendChild(el('i',y?'y':'n',t))}
 return{go:function(){var t=el('table','dt-tb'),h=el('tr');['화산','나이','성분'].forEach(function(s){var q=el('th','',s);q.scope='col';h.appendChild(q)});t.appendChild(h);V.forEach(function(v){var tr=el('tr'),th=el('th','',v[0]),a=el('td'),b=el('td');th.scope='row';th.appendChild(el('small','',v[1]));b.appendChild(el('i','','나이 먼저'));
   var ba=btn('재기','btn line',function(){res(a,v[4],v[4]?'맞음':'안 맞음');v.r=v[4]?1:2;soon();say(v[0]+'. '+(v[4]?(v[5]?'1257년보다 늦은 나무와 숯은 나오지 않았습니다. 나이가 맞습니다.':'탄소 연대가 1147~1320년에 들어 나이는 맞을 수 있습니다.'):'탄소 연대가 1257년과 맞지 않습니다.'));b.textContent='';if(v[4]){var bb=btn('견주기','btn line',function(){res(b,v[5],v[5]?'맞음':'안 맞음');v.r=v[5]?3:2;soon();say(v[0]+'. 얼음 속 유리 조각과 성분이 '+(v[5]?'들어맞습니다.':'다릅니다.'));done()});bb.setAttribute('aria-label',v[0]+' 성분 견주기');b.appendChild(bb);bs.push(bb)}else b.appendChild(el('i','','제외'));done()});
   ba.setAttribute('aria-label',v[0]+' 나이 재기');bs.push(ba);a.appendChild(ba);tr.appendChild(th);tr.appendChild(a);tr.appendChild(b);t.appendChild(tr)});ctl.appendChild(t);say('후보는 모두 그 무렵 크게 터진 적이 있다고 꼽힌 화산입니다.')},
 draw:function(){X.fillStyle=css('--sea');X.fillRect(0,0,W,H);put(img(Q.map[dark()?1:0]),0,90,800,406);V.forEach(function(v){var p=xy(v[2],v[3]),r=v.r,g=Math.max(1,k*.8);X.globalAlpha=r===2?.5:1;dot(p[0],p[1],(r===3?13:9)*g,'#fff');dot(p[0],p[1],(r===3?10:6.5)*g,r===3?css('--teal'):r===2?css('--ink-3'):css('--now'));txt(v[0],p[0],p[1]+(v[0]==='킬로토아'?30*g:-18*g),15,{a:'center',b:1,c:css('--ink'),h:css('--paper')});X.globalAlpha=1})},
 solve:function(){var g=0;while(g++<9){var b=bs.filter(function(q){return q.isConnected})[0];if(!b)break;b.click()}}}};

/* ---- 7. 빗방울 자국: 넓이(mm2) = exp(.1172 ln(J)^2 - 1.396 ln J), J 는 물방울의 밀도 · 속도 · 크기 / 점성(솜 외 2012) ---- */
function vel(d,q){return Math.min(9.3,9.65-10.3*Math.exp(-.6*d))/Math.sqrt(q)}
function pit(d,q){var x=Math.log(1000*vel(d,q)*(2/3)*d*1e-3/1.8e-5);return 2*Math.sqrt(Math.exp(.1172*x*x-1.396*x)/Math.PI)}
var AW=480,AH=360;
function ash(seed){var n=noise(seed),h=new Float32Array(AW*AH),i,j;for(j=0;j<AH;j++)for(i=0;i<AW;i++)h[j*AW+i]=(fbm(n,i/46,j/46,4)*9+fbm(n,i/4,j/4+30,3)*3.6);return h}
function dent(h,x,y,r){var i,j,a=Math.max(0,Math.floor(y-r*1.9)),b=Math.min(AH-1,Math.ceil(y+r*1.9)),c=Math.max(0,Math.floor(x-r*1.9)),d=Math.min(AW-1,Math.ceil(x+r*1.9));for(j=a;j<=b;j++)for(i=c;i<=d;i++){var g=Math.atan2(j-y,i-x),q=Math.hypot(i-x,j-y)/(r*(1+.035*Math.sin(g*5+x)+.02*Math.sin(g*11+y))),o=j*AW+i;if(q<1)h[o]=h[o]*mix(.3,1,q*q*q)-r*.52*(1-q*q)+r*.13*q*q*q*q;else h[o]+=r*.13*Math.exp(-(q-1)*5.5)}}
function light(h){var o=off(AW,AH),x=o.getContext('2d'),d=x.createImageData(AW,AH),p=0,i,j;for(j=0;j<AH;j++)for(i=0;i<AW;i++,p+=4){var c=h[j*AW+i],gx=(h[j*AW+Math.min(AW-1,i+1)]-h[j*AW+Math.max(0,i-1)])/2,gy=(h[Math.min(AH-1,j+1)*AW+i]-h[Math.max(0,j-1)*AW+i])/2,l=(gx*.62+gy*.5+.62)/Math.sqrt(1+gx*gx+gy*gy),s=clamp(l*1.02+.03,0,1.2);d.data[p]=clamp(30+s*176,0,255);d.data[p+1]=clamp(34+s*166,0,255);d.data[p+2]=clamp(42+s*150,0,255);d.data[p+3]=255}x.putImageData(d,0,0);return o}
function ring(x,y,r,col,dash){X.beginPath();X.arc(x,y,r,0,7);X.strokeStyle='rgba(10,16,26,.6)';X.lineWidth=5*Math.max(1,k*.6);X.stroke();X.strokeStyle=col;X.lineWidth=2.4*Math.max(1,k*.6);X.setLineDash(dash||[]);X.stroke();X.setLineDash([])}
function bead(x,y,r){X.fillStyle=rg(x-r*.3,y-r*.4,r*.1,x,y,r,[[0,'rgba(255,255,255,.95)'],[.25,'rgba(190,222,240,.75)'],[.8,'rgba(70,122,160,.7)'],[1,'rgba(220,240,250,.9)']]);X.beginPath();X.ellipse(x,y,r*1.08,r*.9,0,0,7);X.fill()}
T.drop=function(ok){var d=4,h=ash(61),o=light(h),n=0,L=[],P=[[200,200],[570,190],[390,440],[160,470],[640,450],[400,180]],f=null,r,b,busy=0;
 function go(){if(busy)return;busy=1;var p=P[n%6],D=d;run(520,function(q){f=[p[0],mix(-60,p[1],q*q),D]},function(){f=null;if(n>=6){h=ash(61+n);L=[];}var s=pit(D,1);dent(h,p[0]*.6,p[1]*.6,s/2*12*.6);o=light(h);L.push([p,D,s]);if(L.length>6)L.shift();n++;busy=0;paint();say('지름 '+D.toFixed(1)+'mm 물방울이 초속 '+vel(D,1).toFixed(1)+'m로 떨어져 너비 '+s.toFixed(1)+'mm의 자국을 남겼습니다.');if(n>=3)ok()})}
 return{go:function(){r=range('물방울 지름',2,6.8,.1,d,function(v){return v.toFixed(1)+'mm'},function(v){d=v});b=btn('떨어뜨리기','btn line',go);ctl.appendChild(b);say('지금의 공기에서 떨어뜨립니다.')},draw:function(){X.drawImage(o,0,0,W,H);L.forEach(function(l){txt(l[1].toFixed(1)+'mm',l[0][0],l[0][1]+l[2]*6+fs(22),15,{a:'center',b:1,h:'rgba(14,20,30,.75)'})});if(f)bead(f[0],f[1],f[2]*6)},
 solve:function(){var q=[2.5,4.5,6.8],i=0;(function s(){if(i>=3||!r.el.isConnected)return;d=q[i++];r.set(d);go();setTimeout(s,still()?0:900)})()}}};
T.dense=function(ok){var S=[6.8,5.3,3.8],j=0,q=1,h0=ash(77),o=null,key='',hit={},bs,r,FX=2*Math.sqrt(62.9/Math.PI),PP=26;function good(){return Math.abs(pit(S[j],q)/FX-1)<.03}
 function up(){soon();var s=pit(S[j],q);if(good()){hit[j]=1;say('꼭 맞습니다. 지름 '+S[j]+'mm 물방울이었다면 그때의 공기는 지금의 '+q.toFixed(1)+'배입니다.');if(Object.keys(hit).length>1)ok()}else say('자국 너비 '+s.toFixed(1)+'mm. 화석보다 '+(s>FX?'큽니다. 공기를 더 짙게 해 보세요.':'작습니다. 공기를 더 옅게 해 보세요.'))}
 return{go:function(){bs=group('물방울 지름',S.map(function(s){return s+'mm'}),function(i){j=i;up()});bs[0].setAttribute('aria-pressed','true');r=range('공기의 짙기, 지금의',.3,6,.1,q,function(v){return v.toFixed(1)+'배'},function(v){q=v;up()});up()},
 draw:function(){var s=pit(S[j],q),z=s.toFixed(2);if(z!==key){key=z;var h=new Float32Array(h0);dent(h,240,168,s/2*PP*.6);o=light(h)}X.drawImage(o,0,0,W,H);ring(400,280,FX/2*PP,good()?'#ffd08a':'#fff',[10,8]);txt('가장 큰 화석 자국 '+FX.toFixed(1)+'mm',400,284+FX/2*PP+fs(30),15,{a:'center',b:1,h:'rgba(14,20,30,.75)'})},
 solve:function(){var l=[[0,1.8],[1,1.1]];l.forEach(function(a,i){setTimeout(function(){if(!bs[0].isConnected)return;bs[a[0]].click();var f=q;run(900,function(p){q=mix(f,a[1],p);r.set(q)},function(){q=a[1];while(!good()&&q>.3&&q<6)q+=pit(S[j],q)>FX?.05:-.05;r.set(q);up()})},still()?0:i*1800)})}}};

/* ---- 8. 꽃가루와 길 ---- */
function grainP(x,y,s,a){X.save();X.translate(x,y);X.rotate(a);X.shadowColor='rgba(90,50,10,.3)';X.shadowBlur=14;[-1,1].forEach(function(d){X.fillStyle=rg(d*s*.62-s*.08,s*.2-s*.1,s*.05,d*s*.62,s*.2,s*.5,[[0,'rgba(255,244,206,.95)'],[.6,'rgba(232,186,104,.92)'],[1,'rgba(160,98,34,.95)']]);X.beginPath();X.ellipse(d*s*.62,s*.2,s*.46,s*.4,d*.35,0,7);X.fill();X.strokeStyle='rgba(140,84,28,.35)';X.lineWidth=1;for(var i=0;i<4;i++){X.beginPath();X.ellipse(d*s*.62,s*.2,s*(.1+i*.09),s*(.07+i*.08),d*.35,0,7);X.stroke()}});
 X.fillStyle=rg(-s*.18,-s*.25,s*.05,0,0,s*.72,[[0,'rgba(255,238,188,.98)'],[.5,'rgba(226,170,82,.96)'],[1,'rgba(142,82,26,.98)']]);X.beginPath();X.ellipse(0,-s*.05,s*.66,s*.5,0,0,7);X.fill();X.restore()}
function grainO(x,y,s,a){X.save();X.translate(x,y);X.rotate(a);X.shadowColor='rgba(90,50,10,.35)';X.shadowBlur=10;X.fillStyle=rg(-s*.3,-s*.35,s*.05,0,0,s,[[0,'rgba(255,246,214,.98)'],[.55,'rgba(224,164,92,.97)'],[1,'rgba(128,66,24,.98)']]);X.beginPath();X.arc(0,0,s,0,7);X.fill();X.shadowBlur=0;X.fillStyle='rgba(150,84,40,.55)';X.beginPath();X.ellipse(s*.05,s*.05,s*.46,s*.4,.4,0,7);X.fill();for(var i=0;i<3;i++){X.save();X.rotate(i*120*R);X.fillStyle='rgba(118,58,20,.95)';X.beginPath();X.ellipse(0,-s*.97,s*.3,s*.17,0,0,7);X.fill();X.fillStyle='#fdf0cc';X.beginPath();X.ellipse(0,-s*1.02,s*.13,s*.09,0,0,7);X.fill();X.restore()}X.restore()}
T.pollen=function(ok){var r=rnd(18),P=[[250,150],[545,205],[330,330],[600,390],[420,500]],L=[[385,120,62],[180,290,56],[640,290,58],[470,345,66],[270,440,60],[540,490,54],[440,225,50],[190,400,42]],n=0,D=[],i,B=[];for(i=0;i<70;i++)D.push([r()*W,r()*H,1+r()*5,r()]);P=P.map(function(p,i){return{x:p[0],y:p[1],a:i*1.3}});
 function hit(p){if(p.on)return;p.on=1;n++;soon();say(n<5?n+'알을 찾았습니다. '+(5-n)+'알이 더 있습니다.':'다섯 알을 모두 찾았습니다.');if(n===5)ok()}
 return{go:function(){L.forEach(function(p){B.push([p[0],spot(p[0],p[1],p[2]*.8,'공기주머니가 둘 달린 꽃가루',function(){say('공기주머니가 둘 달린 소나무와 가문비나무 꽃가루입니다.')})])});P.forEach(function(p){B.push([p.x,spot(p.x,p.y,34,'둥글고 작은 꽃가루',function(b){hit(p);b.disabled=true})])});B.sort(function(a,b){return a[0]-b[0]});say('알갱이를 눌러 보세요.')},
 draw:function(){X.fillStyle='#0d1318';X.fillRect(0,0,W,H);X.save();X.beginPath();X.arc(400,300,292,0,7);X.clip();X.fillStyle=rg(380,260,40,400,300,300,[[0,'#fdf7e6'],[.75,'#f0e2c0'],[1,'#c7ac7a']]);X.fillRect(0,0,W,H);D.forEach(function(d){X.globalAlpha=.16+d[3]*.25;dot(d[0],d[1],d[2],'#a97b3c');X.globalAlpha=1});L.forEach(function(p,i){grainP(p[0],p[1],p[2],i*1.9)});P.forEach(function(p){grainO(p.x,p.y,24,p.a);if(p.on)ring(p.x,p.y,40,'#fff')});X.restore();X.beginPath();X.arc(400,300,292,0,7);X.strokeStyle='#2b343b';X.lineWidth=10;X.stroke()},
 solve:function(){P.forEach(function(p){if(!p.on){p.on=1;n++}});soon();say('다섯 알을 모두 찾았습니다.');ok()}}};
T.route=function(ok){var S=[['먼저 삼킨 것(33시간 전). 소나무와 가문비나무 꽃가루가 나왔습니다.',1],['가운데(9~12시간 전). 새우나무 무리의 꽃가루가 나왔습니다.',0],['나중에 삼킨 것. 높은 산 바늘잎나무 숲의 꽃가루가 나왔습니다.',1],['마지막. 몸이 발견된 곳은 해발 3,210m입니다.',2]],Z=[[165,498],[425,262],[668,120]],N=['골짜기','높은 숲','고갯마루'],W1=['새우나무 무리는 따뜻한 골짜기에서 자랍니다.','소나무와 가문비나무는 나무가 자랄 수 있는 가장 높은 곳까지 오릅니다.','고갯마루에는 나무가 없습니다.'],i=0,pts=[],q=1,bs,bg=null;
 function bow(a,b,t){var p=[],i,u,w;for(i=0;i<=20;i++){u=i/20*t;w=-Math.sin(Math.PI*u)*30;p.push([mix(a[0],b[0],u)+w*.8,mix(a[1],b[1],u)+w])}return p}
 function pick(z){if(i>3)return;if(z!==S[i][1]){say((i===3?'해발 3,210m는 고갯마루입니다. ':W1[S[i][1]]+' ')+'다시 골라 보세요.');return}pts.push(i===0?[398,290]:i===2?[476,222]:Z[z]);i++;run(900,function(p){q=p},function(){if(i>3){say('길이 이어졌습니다. 높은 숲에서 골짜기로, 다시 숲을 지나 고개로 올랐습니다.');ok()}else say(S[i][0])})}
 function mk(){var o=off(1000,750),x=o.getContext('2d'),r=rnd(4),n=noise(23),i;x.scale(1.25,1.25);var g=x.createLinearGradient(0,0,0,600);g.addColorStop(0,'#5f93bf');g.addColorStop(.6,'#cfe3ee');x.fillStyle=g;x.fillRect(0,0,W,H);
  var rd=function(f,c1,c2,snow){var i;x.beginPath();x.moveTo(0,H);for(i=0;i<=W;i+=3)x.lineTo(i,f(i));x.lineTo(W,H);x.closePath();g=x.createLinearGradient(0,60,0,H);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fill();if(snow){x.save();x.clip();for(i=0;i<1500;i++){var a=r()*W,b=f(a)+r()*r()*snow,w=3+r()*16;x.fillStyle='rgba(250,253,255,'+(.25+r()*.5)+')';x.beginPath();x.ellipse(a,b,w,1.5+r()*3,.5-r(),0,7);x.fill()}x.restore()}};
  rd(function(a){return 190-fbm(n,a/120,3,4)*150},'#a9c1d4','#c9dae4',60);rd(function(a){return 300-fbm(n,a/150+4,9,4)*210+Math.abs(a-620)*.12},'#8299ac','#a5bac4',80);
  var f=function(a){var t=clamp((a-60)/620,0,1);return mix(540,112,t*t*(3-2*t)*.55+t*.45)+(fbm(n,a/40,1,4)-.45)*26+(a>690?(a-690)*.5:0)};rd(f,'#8b9297','#64814f',170);x.save();x.beginPath();x.moveTo(0,H);for(i=0;i<=W;i+=3)x.lineTo(i,f(i));x.lineTo(W,H);x.clip();for(i=0;i<9000;i++){var p=r()*W,q=r()*H,u=fbm(n,p/60,q/34,3),hi=clamp((q-250)/170,0,1);if(q<f(p))continue;x.fillStyle=u>.45?'rgba('+Math.round(mix(214,150,hi))+','+Math.round(mix(218,176,hi))+','+Math.round(mix(220,104,hi))+',.3)':'rgba('+Math.round(mix(66,44,hi))+','+Math.round(mix(74,72,hi))+','+Math.round(mix(86,40,hi))+',.26)';x.beginPath();x.ellipse(p,q,4+r()*13,1.5+r()*3,-.5,0,7);x.fill()}x.restore();
  for(i=0;i<620;i++){var a=r()*560,y=f(a)+r()*120+4,h=(y>255?1:0)*(9+r()*13);if(!h||a>430+r()*50)continue;var low=a<270;if(low&&r()<.75){var w=r();x.fillStyle='rgba('+Math.round(mix(74,150,w))+','+Math.round(mix(122,178,w))+','+Math.round(mix(58,92,w))+',.9)';x.beginPath();x.arc(a,y-h*.5,h*.62,0,7);x.fill();if(r()<.3){x.fillStyle='rgba(244,240,196,.9)';for(var z=0;z<5;z++){x.beginPath();x.arc(a+(r()-.5)*h,y-h*.5+(r()-.5)*h,1.3,0,7);x.fill()}}}else{w=r();x.fillStyle='rgb('+Math.round(mix(28,56,w))+','+Math.round(mix(62,92,w))+','+Math.round(mix(52,66,w))+')';x.beginPath();x.moveTo(a,y-h*1.5);x.lineTo(a+h*.36,y);x.lineTo(a-h*.36,y);x.fill()}}return{o:o}}
 return{go:function(){bs=group('있던 곳',['골짜기 1,200m 아래','높은 숲 2,500m 안팎','고갯마루 3,210m'],function(z){bs.forEach(function(b){b.setAttribute('aria-pressed','false')});pick(z)});say(S[0][0])},
 draw:function(){if(!bg)bg=mk();X.drawImage(bg.o,0,0,W,H);var g=Math.max(1,k*.75);Z.forEach(function(z,j){var on=pts.some(function(p){return Math.abs(p[0]-z[0])<60});txt(N[j],z[0]+(j===1?66*g:0),z[1]+(j===2?-34:j?24:44)*g,16,{a:'center',b:1,h:NI});if(!on){X.beginPath();X.arc(z[0],z[1],12*g,0,7);X.fillStyle='rgba(10,90,131,.55)';X.fill();X.strokeStyle='#fff';X.lineWidth=2*g;X.stroke()}});
  pts.forEach(function(p,j){if(j){var a=pts[j-1],t=j===pts.length-1?q:1;line(j===1?bow(a,p,t):[a,[mix(a[0],p[0],t),mix(a[1],p[1],t)]],'#fff',3.4,j>1?[]:[10,9])}});pts.forEach(function(p,j){dot(p[0],p[1],14*g,'#fff');dot(p[0],p[1],11.5*g,j===3?'#a84a08':'#0a5a83');txt(j+1+'',p[0],p[1]+1,13,{a:'center',v:'middle',b:1})})},
 solve:function(){(function s(){if(i>3||!bs[0].isConnected)return;pick(S[i][1]);setTimeout(s,still()?0:1300)})()}}};

/* ---- 사건 흐름 ---- */
function wipe(){live++;tool=null;ctl.textContent='';hot.textContent='';say('');cv.classList.remove('grab')}
function photo(on){pic.hidden=!on;cv.hidden=on;pg.classList.toggle('rest',on)}
function head(h){h.tabIndex=-1;h.focus({preventScroll:true});var y=pan.getBoundingClientRect().top;if(y<-4||y>innerHeight*.5)scrollTo({top:scrollY+y-70,behavior:still()?'auto':'smooth'})}
function clues(n){if(!n)return null;var d=el('section','dt-fd'),u=el('ul');d.appendChild(el('h3','','찾은 단서'));c.st.slice(0,n).forEach(function(s){var l=el('li');l.appendChild(el('b','',s.t));l.appendChild(el('span','',s.got));u.appendChild(l)});d.appendChild(u);return d}
function add(p){var i;for(i=1;i<arguments.length;i++)if(arguments[i])p.appendChild(arguments[i])}
function title(){$('.dt-top span').textContent='사건 '+(c.n+1)+' / '+C.length}
function intro(){si=-1;wipe();photo(true);pic.src=c.pic;pic.alt=c.alt;tx.textContent='';rt.textContent='';var h=el('h2','',c.t);add(tx,el('small','',c.when),h);c.brief.forEach(function(b){tx.appendChild(el('p','',b))});add(tx,el('p','ask',c.ask),btn(log[c.id]?'다시 조사하기':'조사 시작','btn dt-go',function(){step(0)}));if(log[c.id])add(tx,document.createTextNode(' '),btn('밝혀진 일 보기','btn line',verdict));title();head(h)}
/* 찾은 단서가 화면 아래에 있으면 손을 뗀 뒤에 보이는 데까지만 올린다 */
var held=0,want=0;addEventListener('pointerdown',function(){held=1},true);['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(){held=0;if(want)reveal()},true)});
function reveal(){want=1;if(held)return;want=0;setTimeout(function(){var b=$('.dt-go',rt);if(!b||held)return;var d=b.getBoundingClientRect().bottom+(innerWidth<900?84:24)-innerHeight;if(d>0)scrollBy({top:d,behavior:still()?'auto':'smooth'})},350)}
function step(i){si=i;found=false;wipe();photo(false);var s=c.st[i],h=el('h3','',s.t),p;tx.textContent='';rt.textContent='';add(tx,el('small','','단서 '+(i+1)+' / '+c.st.length),h,el('p','',s.do));
 p=btn('도움 받기','dt-hp',function(){p.style.visibility='hidden';tool.solve()});tx.appendChild(p);add(rt,clues(i));
 var mine=T[s.tool](function(){if(found||tool!==mine)return;found=true;p.style.visibility='hidden';var g=el('section','dt-got');add(g,el('h3','','찾았습니다'),el('p','',s.got));rt.insertBefore(g,rt.firstChild);rt.insertBefore(btn(i+1<c.st.length?'다음 단서':'추리하기','btn dt-go',function(){i+1<c.st.length?step(i+1):guess()}),g.nextSibling);reveal()});
 tool=mine;tool.go();paint();head(h)}
function guess(){si=99;wipe();photo(true);pic.src=c.pic;pic.alt=c.alt;tx.textContent='';rt.textContent='';var h=el('h3','',c.ask),d=el('div','dt-pk');add(tx,el('small','','추리'),h,el('p','','찾은 단서에 모두 들어맞는 답을 고르세요.'));
 c.pick.forEach(function(p){var b=btn(p[0],'btn line',function(){b.setAttribute('aria-pressed','true');if(p[1]){log[c.id]=1;store.set('ww-detective',JSON.stringify(log));verdict(p[2])}else{b.disabled=true;var q=el('p','',p[2]);q.setAttribute('role','status');b.after(q)}});d.appendChild(b)});add(rt,d,clues(c.st.length));head(h)}
function verdict(why){si=100;wipe();photo(true);pic.src=c.pic;pic.alt=c.alt;tx.textContent='';rt.textContent='';var v=el('section','dt-v'),h=el('h3','',c.v),l=el('dl'),u=el('ul'),s=el('details'),b=el('div','dt-bs');
 add(tx,el('small','',c.when),el('h2','',c.t));v.appendChild(h);if(typeof why==='string')v.appendChild(el('p','',why));v.appendChild(el('p','',c.fact));
 [['단단한 것',c.sure],['아직 모르는 것',c.open],['오늘 쓴 방법, '+c.how[0],c.how[1]]].forEach(function(r){var q=el('div');add(q,el('dt','',r[0]),el('dd','',r[1]));l.appendChild(q)});v.appendChild(l);v.appendChild(el('p','m',c.model));
 if(c.doc){var a=el('a','dt-mo',c.doc.t);a.href=c.doc.h;v.appendChild(a)}
 s.appendChild(el('summary','','출처 '+c.src.length+'곳'));c.src.forEach(function(r){var i=el('li'),a=el('a','',r[0]);a.href=r[1];a.rel='noopener';a.target='_blank';i.appendChild(a);u.appendChild(i)});s.appendChild(u);v.appendChild(s);
 var nx=C.filter(function(q,i){return!log[q.id]&&i>c.n})[0]||C.filter(function(q){return!log[q.id]})[0];if(nx)b.appendChild(btn('다음 사건','btn dt-go',function(){location.hash=nx.id}));b.appendChild(btn('사건 목록','btn line',function(){location.hash=''}));v.appendChild(b);rt.appendChild(v);title();head(h)}
function list(){c=null;wipe();pan.hidden=true;home.hidden=false;var s=C.filter(function(q){return log[q.id]}),b=$('.dt-bk'),d=$('dl',b);$$('.dt-g a').forEach(function(a){var q=by[a.dataset.id],e=$('em',a);e.hidden=!log[q.id];e.textContent=log[q.id]?q.v:''});b.hidden=!s.length;$('.dt-bn').textContent=s.length===C.length?'여덟 사건을 모두 풀었습니다. 과학자들이 지나간 날씨를 알아내는 방법들입니다.':'사건 '+C.length+'건 가운데 '+s.length+'건을 풀었습니다. 지금까지 익힌 방법입니다.';d.textContent='';s.forEach(function(q){var w=el('div');add(w,el('dt','',q.how[0]),el('dd','',q.how[1]));d.appendChild(w)})}
$('.dt-x').addEventListener('click',function(){log={};store.set('ww-detective','{}');list();scrollTo(0,0)});
var back=0;function route(){var id=location.hash.slice(1),was=c;if(by[id]){if(!c)back=scrollY;c=by[id];home.hidden=true;pan.hidden=false;intro()}else if(was||home.hidden){list();scrollTo(0,back)}}
addEventListener('hashchange',route);addEventListener('resize',soon);new MutationObserver(soon).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-paper']});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',soon);
list();route();
})();
