/* 태풍의 눈 화면. 바람과 태풍 계산(sim.js)은 원래 게임 것을 그대로 쓴다 */
(function(){
var SIM=window.SIM;SIM.loadMask(MASK);
var B=SIM.BOUNDS,RD=Math.PI/180,ENS=SIM.ENS,clamp=function(x,a,b){return Math.max(a,Math.min(b,x))};
var NAME={H:'고기압',L:'저기압',S:'관측소'},SY={H:'고',L:'저',S:'관'},CC={H:'#1c68b8',L:'#c8402c',S:'#1d7f5c'},HIT='#c3281a',INK='#17303a';
var HINT=['저기압은 태풍을 끌어당겨요. 태풍이 갔으면 하는 빈 바다에 놓아 보세요.','고기압 둘레의 바람은 시계 방향으로 돌아요. 태풍 서쪽에 바짝 붙여 두면 동쪽 바다로 휘어 나가요.','따뜻한 바다 위에서는 예보 선이 크게 흩어져요. 관측소를 길 위에 두면 선들이 모여요.','북태평양 고기압이 태풍을 곧장 북쪽으로 올려 보내요. 찬 서해에서 힘을 빼거나 동쪽 먼바다로 끌어내 보세요.','바람이 부는 범위가 넓어 스치기만 해도 피해가 나요. 일본 남쪽 먼바다로 크게 돌려 내보내 보세요.'];
var GR={'초강력':'초강력','매우 강':'매우 강한','강':'강한','중':'보통','약':'약한'},best=store.get('eye',{});
var mapE=$('#map'),V={b:$('#cB'),l:$('#cL'),t:$('#cT')},X={b:V.b.getContext('2d'),l:V.l.getContext('2d'),t:V.t.getContext('2d')},MP=$('#mp'),TY=$('#ty'),W=0,H=0,R=1;
var MY=function(a){return Math.log(Math.tan(Math.PI/4+a*RD/2))},Y0=MY(B.lat0),Y1=MY(B.lat1);mapE.style.aspectRatio=((B.lon1-B.lon0)*RD).toFixed(5)+' / '+(Y1-Y0).toFixed(5);
var P=function(lo,la){return[(lo-B.lon0)/(B.lon1-B.lon0)*W,(Y1-MY(la))/(Y1-Y0)*H]},LL=function(x,y){return[B.lon0+x/W*(B.lon1-B.lon0),(2*Math.atan(Math.exp(Y1-y/H*(Y1-Y0)))-Math.PI/2)/RD]},PR=function(d,la){return d*W/(B.lon1-B.lon0)/Math.cos(la*RD)};
var S={lv:0,placed:[],armed:null,sel:null,drag:null,nd:null,ghost:null,fc:null,dirty:true,phase:'plan',run:null,speed:1,uid:1},lev=function(){return SIM.LEVELS[S.lv]};

/* ── 바탕: 손그림 지도와 26℃ 자리 */
function iso(lv){var st=.25,nx=Math.round((B.lon1-B.lon0)/st)+1,ny=Math.round((B.lat1-B.lat0)/st)+1,v=[],s=[],f=function(p,q,a,b){return p+(q-p)*(a/(a-b))};for(var j=0;j<ny;j++)for(var i=0;i<nx;i++)v.push(SIM.sst(B.lon0+i*st,B.lat0+j*st)-lv);
  for(j=0;j<ny-1;j++)for(i=0;i<nx-1;i++){var x0=B.lon0+i*st,y0=B.lat0+j*st,x1=x0+st,y1=y0+st,a=v[j*nx+i],b=v[j*nx+i+1],c=v[(j+1)*nx+i+1],d=v[(j+1)*nx+i],p=[];if(a>0!==b>0)p.push([f(x0,x1,a,b),y0]);if(b>0!==c>0)p.push([x1,f(y0,y1,b,c)]);if(c>0!==d>0)p.push([f(x1,x0,c,d),y1]);if(d>0!==a>0)p.push([x0,f(y1,y0,d,a)]);if(p.length>1)s.push([p[0],p[1]]);if(p.length===4)s.push([p[2],p[3]])}return s}
var ISO=null;
function base(){var c=X.b,tag=null;c.clearRect(0,0,W,H);if(MP.complete&&MP.naturalWidth)c.drawImage(MP,0,0,W,H);
  c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=1;c.beginPath();for(var lo=120;lo<B.lon1;lo+=5){var x=P(lo,20)[0];c.moveTo(x,0);c.lineTo(x,H)}for(var la=20;la<B.lat1;la+=5){var y=P(120,la)[1];c.moveTo(0,y);c.lineTo(W,y)}c.stroke();
  ISO=ISO||iso(26);c.fillStyle='#d95f14';ISO.forEach(function(s,k){var a=P(s[0][0],s[0][1]),b=P(s[1][0],s[1][1]);if(!tag||Math.abs(b[0]-W*.31)<Math.abs(tag[0]-W*.31))tag=b;if(k%4)return;c.beginPath();c.arc((a[0]+b[0])/2,(a[1]+b[1])/2,1.9,0,6.3);c.fill()});if(tag){font(c,13,700);label(c,'바닷물 26℃',tag[0]+6,tag[1]+18,'#a84606','center')}}
function font(c,s,w){c.font=(w||600)+' '+s+'px '+FF;c.textBaseline='middle'}
function label(c,t,x,y,col,al){c.textAlign=al;c.lineJoin='round';c.lineWidth=4;c.strokeStyle='rgba(255,255,255,.92)';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)}

/* ── 예보 */
function track(c,tr,n){c.beginPath();n=n==null?tr.length:Math.min(n,tr.length);for(var i=0;i<n;i++){var q=P(tr[i].lon,tr[i].lat);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])}}
var sw=el('canvas');
function lines(){var c=X.l,fc=S.fc,plan=S.phase==='plan';c.clearRect(0,0,W,H);if(!fc)return;c.lineJoin=c.lineCap='round';
  if(plan){sw.width=V.l.width;sw.height=V.l.height;var s=sw.getContext('2d');s.setTransform(R,0,0,R,0,0);s.fillStyle='#ffe07a';fc.central.track.forEach(function(p){if(p.I<.15)return;var q=P(p.lon,p.lat);s.beginPath();s.arc(q[0],q[1],PR(SIM.windRadius(p.I),p.lat),0,6.3);s.fill()});c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=.42;c.drawImage(sw,0,0);c.restore()}
  c.lineWidth=1.1;c.strokeStyle=plan?'rgba(23,48,90,.3)':'rgba(23,48,90,.13)';fc.members.forEach(function(m){track(c,m.track);c.stroke()});if(!plan)return;
  c.lineWidth=6;c.strokeStyle='rgba(255,255,255,.85)';track(c,fc.central.track);c.stroke();c.save();c.setLineDash([9,8]);c.lineWidth=3;c.strokeStyle='#d2452b';track(c,fc.central.track);c.stroke();c.restore();
  font(c,13,700);var lx=-1e9,ly=-1e9;fc.central.track.forEach(function(p){if(!p.t||p.t%24)return;var q=P(p.lon,p.lat);c.fillStyle='#fff';c.strokeStyle='#d2452b';c.lineWidth=2.5;c.beginPath();c.arc(q[0],q[1],4.5,0,6.3);c.fill();c.stroke();if(Math.hypot(q[0]-lx,q[1]-ly)<34||q[0]>W-40)return;lx=q[0];ly=q[1];var no=function(x){return SIM.CITIES.some(function(t){var z=P(t.lon,t.lat),v=fc.prob[t.id]>0?100:60,a=t.side==='l'?z[0]-v:z[0]-8;return Math.abs(z[1]-q[1])<17&&x<a+v+8&&x+44>a})},r=!no(q[0]+10);if(r||!no(q[0]-54))label(c,p.t/24+'일 뒤',q[0]+(r?10:-10),q[1]+1,'#a02c16',r?'left':'right')})}

/* ── 지도 위 물건 */
function alphaOf(t){if(S.phase==='plan'||t.type==='S')return 1;var r=S.run;if(r.abs[t.id]!=null)return Math.max(0,1-(r.t-r.abs[t.id])/6);return Math.max(.12,SIM.life(r.t))}
function press(c,t,now,al,fix){var q=P(t.lon,t.lat),x=q[0],y=q[1],pm=Object.assign({},SIM.TOOL[t.type],t.p||{}),col=CC[t.type],dir=t.type==='H'?1:-1,rs=[.32,.58,.84].map(function(f){return PR(pm.R*f,t.lat)});c.save();
  var g=c.createRadialGradient(x,y,0,x,y,rs[2]);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,255,255,0)');c.globalAlpha=al*.34;c.fillStyle=g;c.beginPath();c.arc(x,y,rs[2],0,6.3);c.fill();
  c.strokeStyle=col;c.lineWidth=1.6;rs.forEach(function(r,i){c.globalAlpha=al*(.75-i*.2);c.setLineDash(i?[5,7]:[]);c.beginPath();c.arc(x,y,r,0,6.3);c.stroke()});c.setLineDash([]);
  /* 바람이 도는 방향 화살 */
  c.globalAlpha=al;c.fillStyle=col;c.strokeStyle='#fff';c.lineWidth=2.5;c.lineJoin='round';var rot=calm?0:now/1000*.35*dir;for(var k=0;k<3;k++){var a=rot+k*Math.PI*2/3,nx=Math.cos(a),ny=Math.sin(a),ax=x+nx*rs[1],ay=y+ny*rs[1],tx=-ny*dir,ty=nx*dir;c.beginPath();c.moveTo(ax+tx*9,ay+ty*9);c.lineTo(ax-tx*5+nx*6,ay-ty*5+ny*6);c.lineTo(ax-tx*5-nx*6,ay-ty*5-ny*6);c.closePath();c.stroke();c.fill()}
  token(c,t.type,x,y,fix);if(fix&&t.name){font(c,13,700);var w=c.measureText(t.name).width;label(c,t.name,clamp(x,w/2+6,W-w/2-6),y+31,'#134a86','center')}c.restore()}
function token(c,k,x,y,fix){c.fillStyle=CC[k];c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();if(k==='S'&&c.roundRect)c.roundRect(x-17,y-17,34,34,10);else c.arc(x,y,19,0,6.3);c.fill();if(fix)c.setLineDash([4,4]);c.stroke();c.setLineDash([]);c.beginPath();if(k==='S'&&c.roundRect)c.roundRect(x-18.5,y-18.5,37,37,11);else c.arc(x,y,20.6,0,6.3);c.lineWidth=1;c.strokeStyle='rgba(23,48,58,.6)';c.stroke();font(c,18,800);c.textAlign='center';c.fillStyle='#fff';c.fillText(SY[k],x,y+1)}
function station(c,t,al){var q=P(t.lon,t.lat),r=PR(SIM.TOOL.S.R,t.lat);c.save();c.globalAlpha=al;c.fillStyle='rgba(29,127,92,.2)';c.strokeStyle='#1d7f5c';c.lineWidth=1.6;c.beginPath();c.arc(q[0],q[1],r*.8,0,6.3);c.fill();c.setLineDash([4,6]);c.stroke();c.setLineDash([]);token(c,'S',q[0],q[1]);c.restore()}
function cities(c,now){var plan=S.phase==='plan',hit=S.run?S.run.shown:{};SIM.CITIES.forEach(function(t){var q=P(t.lon,t.lat),p=plan&&S.fc?S.fc.prob[t.id]:0,h=hit[t.id],col=h?HIT:p>0?'#b23a14':INK;c.beginPath();c.arc(q[0],q[1],h?6:4.2,0,6.3);c.fillStyle=col;c.strokeStyle='#fff';c.lineWidth=2;c.fill();c.stroke();font(c,W<480?13:14,p>0||h?750:600);var tx=t.name+(p>0?' '+Math.round(p*100)+'%':''),w=c.measureText(tx).width+12,l=t.side==='l',ov=!l&&q[0]+w>W;ov?label(c,tx,W-7,q[1]-15,col,'right'):l&&q[0]-w<0?label(c,tx,7,q[1]+16,col,'left'):label(c,tx,q[0]+(l?-9:9),q[1]+1,col,l?'right':'left')});
  if(S.run)S.run.pul.forEach(function(u){var a=(now-u.at)/1600;if(a>1)return;var q=P(u.lon,u.lat);c.save();c.globalAlpha=1-a;c.strokeStyle=HIT;c.lineWidth=4;c.beginPath();c.arc(q[0],q[1],8+a*40,0,6.3);c.stroke();c.restore()})}
function storm(){var L=lev();if(!S.run)return{lon:L.start.lon,lat:L.start.lat,I:L.I0};var tr=S.run.sim.track,t=Math.min(S.run.t,tr.length-1),i=Math.floor(t),f=t-i,a=tr[i],b=tr[Math.min(i+1,tr.length-1)];return{lon:a.lon+(b.lon-a.lon)*f,lat:a.lat+(b.lat-a.lat)*f,I:a.I+(b.I-a.I)*f}}
function top(now){var c=X.t,L=lev(),st=storm(),q=P(st.lon,st.lat);c.clearRect(0,0,W,H);(L.fixed||[]).forEach(function(t){press(c,t,now,1,true)});
  if(S.run){var tr=S.run.sim.track,n=Math.min(tr.length,Math.floor(S.run.t)+1);c.lineJoin=c.lineCap='round';[['rgba(23,48,58,.75)',6],['#fff',3.4]].forEach(function(o){c.strokeStyle=o[0];c.lineWidth=o[1];track(c,tr,n);c.lineTo(q[0],q[1]);c.stroke()})}
  S.placed.forEach(function(t){var a=alphaOf(t);if(a>.01)t.type==='S'?station(c,t,a):press(c,t,now,a)});
  if(S.ghost){var g=LL(S.ghost.x,S.ghost.y),o={type:S.ghost.type,lon:g[0],lat:g[1]};o.type==='S'?station(c,o,.75):press(c,o,now,.75)}
  /* 태풍: 손그림을 반시계 방향으로 돌린다. 약해지면 옅어지고 눈이 닫힌다 */
  var r=Math.max(26,PR(SIM.windRadius(st.I)*1.25,st.lat)),al=S.phase==='done'?S.run.sim.end==='time'?1:Math.max(0,1-(now-S.run.doneAt)/1400):1;c.save();c.globalAlpha=al*(.4+.6*clamp(st.I/.45,0,1));c.translate(q[0],q[1]);c.rotate(calm?0:-now/1500);if(TY.complete&&TY.naturalWidth)c.drawImage(TY,-r,-r,r*2,r*2);var e=clamp(1-st.I/.5,0,1);if(e>0){c.globalAlpha*=e;c.fillStyle='#f4f1f7';c.beginPath();c.arc(0,0,r*.13,0,6.3);c.fill()}c.restore();
  cities(c,now);
  if(S.sel&&S.phase==='plan'){var z=P(S.sel.lon,S.sel.lat),bx=z[0]+22,by=z[1]-22;c.save();c.strokeStyle='#ffd75e';c.lineWidth=3;c.beginPath();c.arc(z[0],z[1],25,0,6.3);c.stroke();c.fillStyle='#17303a';c.beginPath();c.arc(bx,by,14,0,6.3);c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(bx-5,by-5);c.lineTo(bx+5,by+5);c.moveTo(bx+5,by-5);c.lineTo(bx-5,by+5);c.stroke();c.restore()}}

/* ── 글자판 */
var hh='';function hud(){var s=storm(),t=S.run?Math.floor(S.run.t):0,n=S.run?Object.keys(S.run.shown).length:0,h=(S.run?(t>=24?Math.floor(t/24)+'일 ':'')+t%24+'시간째 ':'')+GR[SIM.grade(s.I)]+' 태풍 초속 '+SIM.maxWind(s.I)+'m'+(n?' <b>피해 '+n+'곳</b>':'');if(h!==hh){$('#hud').innerHTML=h;hh=h}}
var sT=0;function say(m){var e=$('#say');e.textContent=m;e.classList.add('on');clearTimeout(sT);sT=setTimeout(function(){e.classList.remove('on')},2000)}
function star(n){return[0,1,2].map(function(i){return i<n?'<b>★</b>':'★'}).join('')}
function levels(){var v=$('#lv');v.textContent='';SIM.LEVELS.forEach(function(L,i){var b=el('button'),g=best[L.id]||0;b.type='button';b.innerHTML=i+1+'<small>'+star(g)+'</small>';b.setAttribute('aria-current',String(i===S.lv));b.setAttribute('aria-label',i+1+'번째 태풍 '+L.title+', 별 '+g+'개');b.onclick=function(){if(S.phase!=='run')load(i)};v.appendChild(b)})}
function left(k){return lev().tools[k]-S.placed.filter(function(t){return t.type===k}).length}
function chipsR(){var L=lev(),e=$('#tools');e.textContent='';['H','L','S'].forEach(function(k){if(!L.tools[k])return;var b=el('button','tool '+k),n=left(k);b.type='button';b.disabled=n<=0||S.phase!=='plan';b.setAttribute('aria-pressed',String(S.armed===k));b.innerHTML='<i aria-hidden="true">'+SY[k]+'</i><span>'+NAME[k]+(L.tools[k]>1?' '+n:'')+'</span>';b.setAttribute('aria-label',NAME[k]+' '+n+'개 남음');bind(b,k);e.appendChild(b)});$('#cl').hidden=!S.placed.length||S.phase!=='plan';
  $('#tools').hidden=S.phase!=='plan';$('#act').hidden=S.phase==='done';$('#res').hidden=S.phase!=='done';$('#risk').hidden=S.phase!=='plan';$('#go').textContent=S.phase==='run'?S.speed===1?'빨리 감기':'보통 빠르기로':'태풍 출발';$('#go').className=S.phase==='run'?'btn s':'btn'}
function risk(){var f=S.fc,n=Math.round(f.clean*ENS),r=SIM.CITIES.map(function(c){return{n:c.name,p:f.prob[c.id]}}).filter(function(x){return x.p>0}).sort(function(a,b){return b.p-a.p});$('#risk').innerHTML='<h2>모든 도시가 무사할 확률</h2><div class="v">'+Math.round(f.clean*100)+'%</div><p class="mu">'+(n===ENS?'예보 선이 모두 도시를 비켜 가요. 이제 출발해 보세요.':'예보 선 '+ENS+'개 가운데 '+(n?n+'개가 도시를 모두 비켜 가요.':'도시를 모두 비켜 가는 선이 아직 없어요.'))+'</p>'+(r.length?'<ul>'+r.slice(0,6).map(function(x){return'<li><span>'+x.n+'</span><i><u style="width:'+Math.round(x.p*100)+'%"></u></i><b>'+Math.round(x.p*100)+'%</b></li>'}).join('')+'</ul>':'')}
function load(i){S.lv=clamp(i,0,SIM.LEVELS.length-1);S.placed=[];S.armed=S.sel=S.run=null;S.phase='plan';S.dirty=true;V.t.classList.remove('arm');levels();$('#tt').textContent=lev().title;$('#hint').textContent=HINT[S.lv];chipsR();hud()}

/* ── 놓고 옮기기 */
function add(k,lo,la){if(left(k)<=0)return null;var t={type:k,lon:clamp(lo,B.lon0+.2,B.lon1-.2),lat:clamp(la,B.lat0+.2,B.lat1-.2),id:'t'+S.uid++};S.placed.push(t);S.dirty=true;buzz(12);chipsR();return t}
function drop(t){S.placed=S.placed.filter(function(x){return x!==t});if(S.sel===t)S.sel=null;S.dirty=true;chipsR();say(jo(NAME[t.type],'을','를')+' 거뒀어요')}
function pickT(x,y){var b=null,bd=30;S.placed.forEach(function(t){var q=P(t.lon,t.lat),d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;b=t}});return b}
function xy(e){var r=V.t.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top,r]}
function onX(t,x,y){var q=P(t.lon,t.lat);return Math.hypot(q[0]+22-x,q[1]-22-y)<20}
function bind(b,k){b.onpointerdown=function(e){if(b.disabled)return;S.nd={x:e.clientX,y:e.clientY,m:false,id:e.pointerId};try{b.setPointerCapture(e.pointerId)}catch(_){}};
  b.onpointermove=function(e){var d=S.nd;if(!d||d.id!==e.pointerId)return;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>8)d.m=true;var q=xy(e);S.ghost=d.m&&q[0]>=0&&q[1]>=0&&q[0]<=q[2].width&&q[1]<=q[2].height?{type:k,x:q[0],y:q[1]}:null};
  b.onpointerup=function(e){var d=S.nd,g=S.ghost;S.nd=S.ghost=null;if(!d)return;if(!d.m){S.armed=S.armed===k?null:k;V.t.classList.toggle('arm',!!S.armed);chipsR();if(S.armed)say(NAME[k]+' 놓을 자리를 눌러 주세요');return}if(g){var q=LL(g.x,g.y);S.armed=null;V.t.classList.remove('arm');add(k,q[0],q[1])}};
  b.onpointercancel=function(){S.nd=S.ghost=null};
  b.onclick=function(e){if(e.detail!==0||b.disabled)return;var L=lev(),o={H:[-3.2,1.2],L:[4,4],S:[-1.5,3]}[k],t=add(k,L.start.lon+o[0],L.start.lat+o[1]);if(t){S.sel=t;V.t.focus();say('화살표 글쇠로 옮길 수 있어요')}}}
/* 빈 바다를 밀면 화면이 넘어가고, 도구를 잡았을 때만 끌린다 */
V.t.addEventListener('touchstart',function(e){if(S.phase!=='plan')return;var t=e.touches[0],r=V.t.getBoundingClientRect();if(pickT(t.clientX-r.left,t.clientY-r.top))e.preventDefault()},{passive:false});
V.t.onpointerdown=function(e){if(S.phase!=='plan')return;var q=xy(e),x=q[0],y=q[1];if(S.sel&&onX(S.sel,x,y)){drop(S.sel);return}var t=pickT(x,y);if(t){var z=P(t.lon,t.lat);S.drag={t:t,x:x,y:y,m:false,id:e.pointerId,ox:z[0]-x,oy:z[1]-y};try{V.t.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()}};
V.t.onpointermove=function(e){var q=xy(e),d=S.drag;if(d&&d.id===e.pointerId){if(Math.hypot(q[0]-d.x,q[1]-d.y)>5)d.m=true;if(d.m){var l=LL(clamp(q[0]+d.ox,0,W),clamp(q[1]+d.oy,0,H));d.t.lon=clamp(l[0],B.lon0+.2,B.lon1-.2);d.t.lat=clamp(l[1],B.lat0+.2,B.lat1-.2);S.sel=null;S.dirty=true}return}if(e.pointerType==='mouse')V.t.classList.toggle('grab',!!pickT(q[0],q[1]))};
V.t.onpointerup=function(e){var d=S.drag;if(!d||d.id!==e.pointerId)return;S.drag=null;S.was=true;if(!d.m)S.sel=S.sel===d.t?null:d.t};V.t.onpointercancel=function(){S.drag=null};
V.t.onclick=function(e){if(S.was){S.was=false;return}if(S.phase!=='plan')return;if(S.armed){var q=xy(e),l=LL(q[0],q[1]),k=S.armed;S.armed=null;V.t.classList.remove('arm');add(k,l[0],l[1])}else S.sel=null};
V.t.onkeydown=function(e){if(S.phase!=='plan')return;if(!S.sel&&S.placed.length&&e.key.indexOf('Arrow')===0)S.sel=S.placed[S.placed.length-1];var t=S.sel,m={ArrowLeft:[-.5,0],ArrowRight:[.5,0],ArrowUp:[0,.5],ArrowDown:[0,-.5]}[e.key];if(!t)return;if(m){t.lon=clamp(t.lon+m[0],B.lon0+.2,B.lon1-.2);t.lat=clamp(t.lat+m[1],B.lat0+.2,B.lat1-.2);S.dirty=true;e.preventDefault()}else if(e.key==='Delete'||e.key==='Backspace'){drop(t);e.preventDefault()}else if(e.key==='Escape')S.sel=null};
$('#cl').onclick=function(){S.placed=[];S.sel=null;S.dirty=true;chipsR();say('모두 거뒀어요')};

/* ── 태풍 출발 */
$('#go').onclick=function(){if(S.phase==='run'){S.speed=S.speed===1?4:1;chipsR()}else run()};
function run(){if(S.phase!=='plan')return;if(S.dirty||!S.fc){S.fc=SIM.forecast(lev(),S.placed);S.dirty=false}var m=Math.floor(Math.random()*S.fc.members.length);S.run={m:m,sim:S.fc.members[m],t:0,shown:{},pul:[],abs:{},ev:0,clean:S.fc.clean};S.phase='run';S.sel=S.armed=null;S.speed=1;V.t.classList.remove('arm');lines();chipsR();mapE.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})}
function step(ms,now){var r=S.run,tr=r.sim.track,ev=r.sim.events;r.t=Math.min(tr.length-1,r.t+ms/58*S.speed);while(r.ev<ev.length&&ev[r.ev].t<=r.t){var v=ev[r.ev++];if(v.kind==='hit'){r.shown[v.city]=1;var c=SIM.CITIES.find(function(x){return x.id===v.city});r.pul.push({lon:c.lon,lat:c.lat,at:now});say(v.landfall?'태풍이 상륙해 '+jo(c.name,'이','가')+' 피해를 입었어요':jo(c.name,'이','가')+' 강한 바람을 맞았어요');buzz([30,40,30])}else if(v.kind==='absorb'){r.abs[v.tool.id]=v.t;say('태풍이 저기압을 삼켰어요')}}if(r.t>=tr.length-1)fin()}
function why(s){var p=s.track[s.track.length-1];return s.end==='exit'?'태풍은 '+(p.lon>B.lon1?'동쪽 먼바다로':p.lon<B.lon0?'서쪽으로':'북쪽으로')+' 빠져나갔어요.':s.end==='dissipate'?'태풍은 '+(p.land?'육지에서':'찬 바다에서')+' 힘을 잃고 사라졌어요.':'태풍은 바다 위에 오래 머물렀어요.'}
function fin(){var r=S.run,L=lev(),n=r.sim.hit.length,st=SIM.stars(n,L);S.phase='done';r.doneAt=performance.now();r.sim.hit.forEach(function(i){r.shown[i]=1});if(st>(best[L.id]||0)){best[L.id]=st;store.set('eye',best)}
  var nm=r.sim.hit.map(function(i){return SIM.CITIES.find(function(c){return c.id===i}).name}),nx=S.lv<SIM.LEVELS.length-1&&st>0;
  $('#res').innerHTML='<div class="stars" role="img" aria-label="별 '+st+'개">'+star(st)+'</div><strong>'+(n?st?'도시 '+n+'곳이 다쳤지만 통과했어요':'도시 '+n+'곳이 피해를 입었어요':'모든 도시를 지켰어요')+'</strong><p>'+why(r.sim)+(nm.length?' 피해를 입은 곳은 '+jo(nm.join(', '),'이에요','예요')+'.':'')+' 이 배치로 모두 무사할 확률은 '+Math.round(r.clean*100)+'%였어요.</p>'+(nx?'<button class="btn" id="nx" type="button">다음 태풍</button>':'')+'<div class="two"><button class="btn s" id="ed" type="button">배치 고치기</button><button class="btn s" id="ag" type="button">한 번 더</button></div><button class="btn s" id="sh" type="button">결과 보내기</button>';
  var bk=function(){S.phase='plan';S.run=null;S.dirty=true};$('#ed').onclick=function(){bk();chipsR()};$('#ag').onclick=function(){bk();run()};if(nx)$('#nx').onclick=function(){load(S.lv+1);scrollTo({top:0,behavior:calm?'auto':'smooth'})};
  $('#sh').onclick=function(){share('태풍의 눈 퍼즐 '+(S.lv+1)+'번째 태풍 「'+L.title+'」 '+'★'.repeat(st)+'☆'.repeat(3-st)+' '+(n?'피해 도시 '+n+'곳':'도시 '+SIM.CITIES.length+'곳을 모두 지켰어요')+'. 태풍의 길, 바꿀 수 있어요?')};levels();chipsR();$('#res').scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})}

var last=performance.now();function frame(now){var dt=Math.min(80,now-last);last=now;if(S.dirty&&S.phase==='plan'){S.fc=SIM.forecast(lev(),S.placed);S.dirty=false;lines();risk()}if(S.phase==='run')step(dt,now);top(now);hud();requestAnimationFrame(frame)}
function resize(){var r=mapE.getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;R=Math.min(2.5,window.devicePixelRatio||1);['b','l','t'].forEach(function(k){V[k].width=Math.round(W*R);V[k].height=Math.round(H*R);X[k].setTransform(R,0,0,R,0,0)});base();lines()}
if(window.ResizeObserver)new ResizeObserver(resize).observe(mapE);else addEventListener('resize',resize);MP.onload=function(){if(W)base()};
$('#st').onclick=function(){$('#home').hidden=true;$('#play').hidden=false;var i=0;while(i<SIM.LEVELS.length-1&&best[SIM.LEVELS[i].id])i++;load(best[SIM.LEVELS[4].id]?0:i);resize();scrollTo(0,0);last=performance.now();requestAnimationFrame(frame)};
window.__eye={S:S,SIM:SIM,add:add,load:load,speed:function(v){S.speed=v}};
})();
