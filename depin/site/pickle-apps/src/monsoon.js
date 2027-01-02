/* 장마 디펜스 화면. 물 모형과 값(sim.js)은 원래 게임 것을 그대로 쓴다 */
(function(){
var M=window.MSIM,STEPS=480,DAY_SEC=38,NM={pump:'펌프',levee:'제방',gauge:'우량계'},G=null,hs0=function(x,y){return Math.floor(M.hash(x,y,7)*3)%3};
var NOTE=['약한 비가 북쪽에서 남쪽으로 지나가요.','비구름 하나가 마을 한가운데를 가로질러요.','전선이 마을 위에 오래 머물러요. 강 위쪽 언덕에 내린 비는 늦게 불어나요.','강한 비구름 두 개가 잇따라 지나가요. 강 수위를 지켜보세요.','장마의 고비예요. 한 시간에 50mm가 넘는 비구름 셋이 지나가요.'];
var clamp=function(x,a,b){return Math.max(a,Math.min(b,x))},PC=$('#pc'),BD=$('#bd'),CLD=$('#cl');
$$('.pc').forEach(function(e){var p=+e.dataset.p;e.style.backgroundImage='url('+PC.src+')';e.style.backgroundPosition=(p%3)*50+'% '+Math.floor(p/3)*50+'%'});
function newGame(){G={w:M.newWorld(),day:0,phase:'plan',tool:null,insured:false,seed:(Math.random()*1e9)|0,speed:1,p:0,acc:null,wx:null,F:M.forecastTotals(0),reports:[],pulses:[],drops:[],carry:0,seen:0,peak:0};G.w.coins=100;all()}

/* ── 그리기 */
var cv=$('#cv'),c=cv.getContext('2d'),W=0,H=0,T=0,R=1,low=el('canvas'),lc;low.width=M.W;low.height=M.H;lc=low.getContext('2d');
function resize(){var r=$('#map').getBoundingClientRect();if(!r.width)return;R=Math.min(2.5,window.devicePixelRatio||1);W=r.width;H=r.height;T=W/M.W;cv.width=Math.round(W*R);cv.height=Math.round(H*R);c.setTransform(R,0,0,R,0,0)}
/* 비의 양: 옅은 하늘빛에서 짙은 보라까지 한 줄 */
var COL=[[150,212,240],[104,178,232],[66,140,218],[52,100,196],[62,66,168],[84,44,140],[96,24,104]],RATE=[.5,5,10,20,30,50,70],DAILY=[10,40,80,120,160,220,300];
function lev(v,t){var k=-1;for(var i=0;i<t.length;i++)if(v>=t[i])k=i;return k}
var PT=[[M.RIVER[0][0]+.5,-.3]].concat(M.RIVER.map(function(p){return[p[0]+.5,p[1]+.5]}),[[M.RIVER[M.RIVER.length-1][0]+.9,M.H+.3]]);
function river(){c.beginPath();c.moveTo(PT[0][0]*T,PT[0][1]*T);for(var k=1;k<PT.length-1;k++)c.quadraticCurveTo(PT[k][0]*T,PT[k][1]*T,(PT[k][0]+PT[k+1][0])/2*T,(PT[k][1]+PT[k+1][1])/2*T);var e=PT[PT.length-1];c.lineTo(e[0]*T,e[1]*T)}
function sprite(p,cx,by,s){var u=PC.naturalWidth/3;c.drawImage(PC,(p%3)*u,Math.floor(p/3)*u,u,u,cx-s/2,by-s,s,s)}
function near(x,y){var b=0,bd=1e9;M.RIVER.forEach(function(r,k){var d=Math.hypot(r[0]-x,r[1]-y);if(d<bd){bd=d;b=k}});return M.RIVER[b]}
/* 모래주머니 하나: 옅은 칠과 가는 먹선 */
function bag(x,y,a,l){c.save();c.translate(x,y);c.rotate(a);var h=l*.62;c.beginPath();c.moveTo(-l/2,-h*.3);c.quadraticCurveTo(-l*.3,-h*.62,0,-h*.5);c.quadraticCurveTo(l*.3,-h*.62,l/2,-h*.3);c.quadraticCurveTo(l*.42,0,l/2,h*.34);c.quadraticCurveTo(0,h*.66,-l/2,h*.34);c.quadraticCurveTo(-l*.42,0,-l/2,-h*.3);c.fillStyle='#e6cf9d';c.fill();c.strokeStyle='#5b4327';c.lineWidth=Math.max(.9,T*.035);c.stroke();c.beginPath();c.moveTo(-l*.26,h*.16);c.quadraticCurveTo(0,h*.3,l*.26,h*.12);c.strokeStyle='rgba(91,67,39,.45)';c.stroke();c.restore()}
function draw(now){if(!T||!G)return;var w=G.w,i,x,y,k;c.clearRect(0,0,W,H);if(BD.complete&&BD.naturalWidth)c.drawImage(BD,0,0,W,H);
  var Lm=Math.max.apply(null,w.L),lv=clamp(Lm/2,0,1),over=Lm>M.BANK;
  /* 강: 불어날수록 넓고 짙어진다 */
  c.save();c.lineCap=c.lineJoin='round';if(lv>.19){if(over){river();c.strokeStyle='rgba(196,58,44,.55)';c.lineWidth=T*(.82+.5*lv)+5;c.stroke()}river();c.strokeStyle='rgba(28,122,186,'+clamp((lv-.17)*1.2,0,.5).toFixed(3)+')';c.lineWidth=T*(.7+.5*lv);c.stroke()}
  if(!calm){river();c.setLineDash([T*.2,T*.7]);c.lineDashOffset=-now/(G.phase==='rain'?26:55);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=Math.max(1,T*.05);c.stroke();c.setLineDash([])}c.restore();
  /* 땅에 고인 물: 물감이 번지듯 부드럽게 */
  var im=lc.createImageData(M.W,M.H),any=false;for(i=0;i<M.N;i++){if(w.river[i]>=0||w.d[i]<.01)continue;any=true;im.data[i*4]=44;im.data[i*4+1]=124;im.data[i*4+2]=188;im.data[i*4+3]=Math.min(225,50+w.d[i]/.4*185)}
  if(any){for(i=0;i<M.N;i++)if(!im.data[i*4+3]){im.data[i*4]=44;im.data[i*4+1]=124;im.data[i*4+2]=188}lc.putImageData(im,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(low,0,0,W,H);c.lineWidth=Math.max(1,T*.045);for(i=0;i<M.N;i++)if(w.river[i]<0&&w.d[i]>.09){x=(i%M.W+.5)*T;y=(Math.floor(i/M.W)+.5)*T;c.strokeStyle='rgba(255,255,255,'+Math.min(.8,w.d[i]*2)+')';var s=calm?.7:.5+.5*((now/1700+M.hash(i,3,1))%1);c.beginPath();c.ellipse(x,y+T*.16,T*.4*s,T*.17*s,0,0,6.3);c.stroke()}}
  /* 준비할 때는 하루 예보, 비가 올 때는 지금 내리는 양 */
  im=lc.createImageData(M.W,M.H);any=false;for(y=0;y<M.H;y++)for(x=0;x<M.W;x++){i=M.id(x,y);k=G.phase==='rain'?lev(M.rainAt(G.wx,x,y,G.p),RATE):G.phase==='plan'?lev(G.F[i],DAILY):-1;var q=COL[Math.max(0,k)];im.data[i*4]=q[0];im.data[i*4+1]=q[1];im.data[i*4+2]=q[2];if(k<0)continue;any=true;im.data[i*4+3]=G.phase==='rain'?66+k*13:44+k*20}
  if(any){lc.putImageData(im,0,0);c.imageSmoothingEnabled=true;c.drawImage(low,0,0,W,H)}
  /* 칸: 시설을 고르면 보인다 */
  if(G.tool&&(G.phase==='plan'||G.phase==='rain')){c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1;c.beginPath();for(k=1;k<M.W;k++){c.moveTo(k*T,0);c.lineTo(k*T,H)}for(k=1;k<M.H;k++){c.moveTo(0,k*T);c.lineTo(W,k*T)}c.stroke()}
  if(G.phase==='plan')M.DAYS[G.day].cells.forEach(function(l){var ax=(l.x0+.5)*T,ay=(l.y0+.5)*T,bx=(l.x1+.5)*T,by=(l.y1+.5)*T,a=Math.atan2(by-ay,bx-ax),mx=ax+(bx-ax)*.62,my=ay+(by-ay)*.62;[['#2b2a63',6],['#fff',3]].forEach(function(o){c.save();c.strokeStyle=c.fillStyle=o[0];c.lineCap='round';c.lineWidth=o[1];c.setLineDash([9,9]);c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();c.setLineDash([]);c.lineJoin='round';c.lineWidth=o[1];c.beginPath();c.moveTo(mx+Math.cos(a)*13,my+Math.sin(a)*13);c.lineTo(mx+Math.cos(a+2.5)*12,my+Math.sin(a+2.5)*12);c.lineTo(mx+Math.cos(a-2.5)*12,my+Math.sin(a-2.5)*12);c.closePath();c.stroke();c.fill();c.restore()})});
  /* 제방은 강에 닿은 쪽에 모래주머니를 줄지어 놓는다 */
  for(i=0;i<M.N;i++)if(w.build[i]==='levee'){x=i%M.W;y=Math.floor(i/M.W);var ed=0;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var X=x+d[0],Y=y+d[1];if(X<0||Y<0||X>=M.W||Y>=M.H||w.river[M.id(X,Y)]<0)return;ed=1;for(var j=0;j<3;j++){var o=(j+.5)/3;d[0]?bag((x+(d[0]>0?.9:.1))*T,(y+o)*T,Math.PI/2,T*.4):bag((x+o)*T,(y+(d[1]>0?.9:.1))*T,0,T*.4)}});if(!ed)sprite(5,(x+.5)*T,(y+.98)*T,T*.95)}
  /* 집과 시설: 위쪽부터 그려 겹침이 자연스럽게 */
  var L=w.houses.map(function(h){return{y:h.y,h:h}});for(i=0;i<M.N;i++)if(w.build[i]&&w.build[i]!=='levee')L.push({y:Math.floor(i/M.W),b:i});L.sort(function(a,b){return a.y-b.y}).forEach(function(o){
    if(o.h){var h=o.h,cx=(h.x+.5)*T,wd=w.d[h.i];if(h.ok&&wd>.12){c.fillStyle=wd>.22?'rgba(214,58,40,.55)':'rgba(255,170,30,.6)';c.beginPath();c.ellipse(cx,(h.y+.78)*T,T*(.62+(calm?0:.06*Math.sin(now/160))),T*.34,0,0,6.3);c.fill()}
      if(h.ok)sprite(hs0(h.x,h.y),cx,(h.y+1.02)*T,T*1.16);else sprite(6,cx,(h.y+1.1)*T,T*1.3);return}
    var n=o.b,x=n%M.W,y=o.y,cx=(x+.5)*T,by=(y+1)*T;
    if(w.build[n]==='pump'){var r=near(x,y),wet=0;for(var yy=y-1;yy<=y+1;yy++)for(var xx=x-1;xx<=x+1;xx++)if(xx>=0&&yy>=0&&xx<M.W&&yy<M.H)wet+=w.d[M.id(xx,yy)];
      if(G.phase==='plan'&&G.tool==='pump'||wet>.02&&G.phase==='rain'){c.save();c.strokeStyle=wet>.02&&G.phase==='rain'?'rgba(31,120,190,.8)':'rgba(20,50,47,.4)';c.lineWidth=Math.max(2,T*.09);c.lineCap='round';c.setLineDash([T*.12,T*.24]);c.lineDashOffset=calm?0:-now/45;c.beginPath();c.moveTo(cx,by-T*.3);c.lineTo((r[0]+.5)*T,(r[1]+.5)*T);c.stroke();c.restore()}
      sprite(3,cx,by+T*.04,T*1.12)}
    else{sprite(4,cx,by+T*.04,T*1.12);if(G.acc){var t=Math.round(G.acc.rain[n])+'mm';c.font='700 '+Math.max(11,T*.36)+'px '+FF;c.textAlign='center';c.textBaseline='bottom';c.lineWidth=4;c.lineJoin='round';c.strokeStyle='#fff';c.strokeText(t,cx,y*T);c.fillStyle='#17406f';c.fillText(t,cx,y*T)}}});
  /* 비구름과 빗줄기 */
  if(G.phase==='rain'){if(!calm&&G.drops.length){c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.3;c.lineCap='round';c.beginPath();G.drops.forEach(function(d){c.moveTo(d.x,d.y);c.lineTo(d.x-2.6,d.y+10)});c.stroke()}
    G.wx.cells.forEach(function(l){if(G.p<l.t0||G.p>l.t1)return;var q=(G.p-l.t0)/(l.t1-l.t0),cx=(l.x0+(l.x1-l.x0)*q+.5)*T,cy=(l.y0+(l.y1-l.y0)*q+.5)*T,s=l.r*T*3.4;c.globalAlpha=.62*Math.min(1,q*8,(1-q)*8);c.drawImage(CLD,cx-s/2,cy-s*.42,s,s*CLD.naturalHeight/CLD.naturalWidth);c.globalAlpha=1})}
  G.pulses.forEach(function(p){var a=(now-p.at)/1500;if(a>1)return;c.globalAlpha=1-a;c.strokeStyle='#c43a2c';c.lineWidth=4;c.beginPath();c.arc((p.x+.5)*T,(p.y+.5)*T,T*(.5+a*1.8),0,6.3);c.stroke();c.globalAlpha=1});
  if(G.hover&&G.tool){c.strokeStyle='#14322f';c.lineWidth=2.5;c.strokeRect(G.hover.x*T+1,G.hover.y*T+1,T-2,T-2)}}
function rain(dt){if(calm||G.phase!=='rain'){G.drops.length=0;return}G.drops=G.drops.filter(function(d){d.y+=d.v*dt;d.x-=d.v*.26*dt;return d.y<d.e&&d.x>-10});for(var n=60;n-->0&&G.drops.length<520;){var x=Math.random()*M.W,y=Math.random()*M.H;if(Math.random()*45<M.rainAt(G.wx,Math.floor(x),Math.floor(y),G.p))G.drops.push({x:x*T,y:y*T-20,e:y*T+T*.8,v:480+Math.random()*180})}}

/* ── 손으로 하는 일 */
function at(e){var r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*M.W),y=Math.floor((e.clientY-r.top)/r.height*M.H);return x>=0&&y>=0&&x<M.W&&y<M.H?{x:x,y:y}:null}
cv.addEventListener('pointermove',function(e){if(e.pointerType==='mouse')G.hover=at(e)});cv.addEventListener('pointerleave',function(){G.hover=null});cv.addEventListener('click',function(e){var t=at(e);if(t)act(t.x,t.y)});
var tip=function(t){$('#tip').textContent=t},riv=function(x,y){return[[1,0],[-1,0],[0,1],[0,-1]].some(function(d){var X=x+d[0],Y=y+d[1];return X>=0&&Y>=0&&X<M.W&&Y<M.H&&G.w.river[M.id(X,Y)]>=0})};
function no(t){tip(t);say(t);buzz(20)}
function act(x,y){if(G.phase!=='plan'&&G.phase!=='rain')return;var w=G.w,i=M.id(x,y),hs=w.houses.some(function(h){return h.i===i}),b=w.build[i];
  if(!G.tool){tip((w.river[i]>=0?'강이에요. 지금 물 높이는 '+w.L[w.river[i]].toFixed(1)+'m예요.':'높이 '+w.h[i].toFixed(1)+'m인 땅이에요. 고인 물은 '+Math.round(w.d[i]*100)+'cm예요.')+(hs?' 집이 있어요.':'')+(b?' '+jo(NM[b],'이','가')+' 있어요.':'')+(G.phase==='plan'?' 오늘 비 예보는 '+Math.round(G.F[i])+'mm예요.':''));return}
  if(G.tool==='remove'){if(!b)return no('여기에는 철거할 시설이 없어요');var k=Math.floor(M.COST[b]/2);w.build[i]=null;w.coins+=k;tip(jo(NM[b],'을','를')+' 치우고 동전 '+k+'개를 돌려받았어요.');stats();return}
  if(w.river[i]>=0)return no('강 위에는 지을 수 없어요');if(b)return no('이미 '+jo(NM[b],'이','가')+' 있는 칸이에요');if(hs&&G.tool!=='levee')return no('집이 있는 칸에는 제방만 쌓을 수 있어요');
  var q=M.COST[G.tool];if(w.coins<q)return no('동전이 모자라요. '+jo(NM[G.tool],'은','는')+' '+q+'개가 필요해요');w.build[i]=G.tool;w.coins-=q;buzz(12);stats();
  tip(G.tool==='levee'?(riv(x,y)?'강 쪽 둑이 90cm 높아졌어요. 옆 칸도 이어서 쌓아야 물이 돌아 들어오지 않아요.':'강에 닿지 않은 칸이라 강물을 막지는 못해요. 강 바로 옆 칸에 쌓아 보세요.'):G.tool==='pump'?'펌프가 둘레 아홉 칸의 물을 가장 가까운 강으로 퍼내요.':'우량계가 이 칸에 내린 비를 재요. 비 보험도 이 값으로 따져요.')}
$$('.tool').forEach(function(b){b.onclick=function(){var t=b.dataset.t;G.tool=G.tool===t?null:t;tools();tip(G.tool?G.tool==='remove'?'치울 시설을 눌러 주세요. 값의 절반을 돌려받아요.':'지도에서 '+jo(NM[G.tool],'을','를')+' 지을 칸을 눌러 주세요.':'칸을 누르면 땅의 높이와 고인 물, 비 예보를 알려 줘요.')}});
$('#insw').onclick=function(){if(G.phase!=='plan')return;if(!G.insured&&G.w.coins<M.INS.premium)return no('보험료로 낼 동전 20개가 모자라요');G.insured=!G.insured;ins()};
$('#go').onclick=function(){if(G.phase==='plan')start();else if(G.phase==='rain'){G.speed=G.speed===1?3:1;go()}else if(G.phase==='report')next();else newGame()};
$('#share').onclick=function(){share('장마 디펜스 '+'★'.repeat(G.stars)+'☆'.repeat(3-G.stars)+' 닷새 장마에서 집 스무 채 가운데 '+G.reports[4].intact+'채를 지켰어요. 몇 채까지 지킬 수 있어요?')};

/* ── 하루 */
function start(){if(G.insured)G.w.coins-=M.INS.premium;G.phase='rain';G.wx=M.realize(G.day,G.seed);G.acc={rain:new Float32Array(M.N),pumped:0,out:0,spill:0,lost:[]};G.p=0;G.carry=0;G.seen=0;G.peak=0;G.speed=1;all();say(G.day+1+'일째 비가 내리기 시작해요');$('#map').scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})}
function step(dt,now){G.carry+=dt*STEPS/DAY_SEC*G.speed;while(G.carry>=1&&G.p<1){G.carry-=1;M.step(G.w,G.wx,G.p+.5/STEPS,24/STEPS,G.acc);G.p=Math.min(1,G.p+1/STEPS);G.peak=Math.max(G.peak,Math.max.apply(null,G.w.L));while(G.seen<G.acc.lost.length){var h=G.acc.lost[G.seen++];G.pulses.push({x:h.x,y:h.y,at:now});say('집 한 채가 물에 잠겼어요');buzz([30,40,30]);stats()}}if(G.p>=1)end()}
function end(){var w=G.w,s=M.settle(w,G.acc,G.day,G.insured,G.F),t='',lost=G.acc.lost.length,i;
  if(G.insured){var pc=s.ratio==null?null:Math.round(s.ratio*100);if(s.ins==='hold'){w.coins+=M.INS.premium;t='<li>우량계가 없어 비를 잴 수 없었어요. 보험료 20개를 돌려받았어요.</li>'}else if(s.ins==='paid'){w.coins+=M.INS.payout;t='<li>우량계가 예보의 '+pc+'%를 재서 <b class="g">보험금 '+M.INS.payout+'개</b>를 받았어요.</li>'}else{var tp=Math.round(s.town/Math.max(1,s.ftown)*100);t='<li>우량계가 예보의 '+pc+'%를 재서 보험금은 없어요. 110%를 넘어야 해요.'+(tp>=110?' 마을 전체로는 예보의 '+tp+'%가 왔는데, 비구름이 우량계 자리를 비껴갔어요. 어디에서 재느냐가 결과를 바꿔요.':'')+'</li>'}}
  w.coins+=s.income;G.reports[G.day]={intact:s.intact,lost:lost};for(i=0;i<M.N;i++)w.d[i]*=.45;for(i=0;i<w.L.length;i++)w.L[i]=Math.min(w.L[i],.35+(w.L[i]-.35)*.4);
  var last=G.day>=M.DAYS.length-1,li='<ul><li>마을에 평균 '+Math.round(s.town)+'mm가 내렸어요. 예보는 '+Math.round(s.ftown)+'mm였어요.</li><li>강은 '+G.peak.toFixed(1)+'m까지 올랐어요.'+(G.peak>M.BANK?' <b class="b">둑을 넘었어요.</b>':'')+'</li>'+t+'<li>집 '+s.intact+'채가 동전 '+s.income+'개를 벌었어요.</li></ul>';G.phase=last?'final':'report';
  if(last){var n=s.intact,st=n>=18?3:n>=15?2:n>=12?1:0,B=store.get('monsoon',{s:0,n:0});G.stars=st;var nw=n>B.n;if(nw)store.set('monsoon',{s:st,n:n});
    $('#rep').innerHTML='<div class="stars" role="img" aria-label="별 '+st+'개">'+[0,1,2].map(function(k){return k<st?'<b>★</b>':'★'}).join('')+'</div><strong>집 '+n+'채를 지켰어요</strong><p>'+(st===3?'마을 사람들이 잔치를 연대요.':st===2?'젖은 장판만 말리면 되겠어요.':st===1?'절반 넘게 지켰어요. 다음 장마에는 제방부터 이어 볼까요?':'이번 장마는 버거웠어요. 낮은 땅에 펌프를 먼저 놓아 보세요.')+' 별 셋은 18채부터예요.'+(nw&&B.n?' 지난 기록 '+B.n+'채를 넘었어요.':B.n?' 내 최고 기록은 '+Math.max(B.n,n)+'채예요.':'')+'</p>'+li}
  else $('#rep').innerHTML='<strong>'+(lost?'<span class="b">집 '+lost+'채가 잠겼어요</span>':'<span class="g">한 채도 잠기지 않았어요</span>')+'</strong>'+li;
  all();$('#rep').scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})}
function next(){G.day++;G.phase='plan';G.insured=false;G.acc=null;G.F=M.forecastTotals(G.day);all();$('.hd').scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})}

/* ── 글자판 */
var sT=0;function say(m){var e=$('#say');e.textContent=m;e.classList.add('on');clearTimeout(sT);sT=setTimeout(function(){e.classList.remove('on')},1900)}
function stats(){$('#coins').textContent=G.w.coins;$('#houses').textContent=G.w.houses.filter(function(h){return h.ok}).length}
function tools(){$$('.tool').forEach(function(b){b.setAttribute('aria-pressed',String(G.tool===b.dataset.t))})}
function ins(){$('#insw').setAttribute('aria-checked',String(G.insured));$('#insw').disabled=G.phase!=='plan'}
function go(){$('#go').textContent=G.phase==='plan'?G.day+1+'일째 비 맞기':G.phase==='rain'?(G.speed===1?'빨리 감기':'보통 빠르기로'):G.phase==='report'?'다음 날 준비하기':'새 장마 시작하기';$('#go').className=G.phase==='rain'?'btn s':'btn'}
function all(){var d=Math.min(G.day,4),D=M.DAYS[d],F=G.F,done=G.phase==='report'||G.phase==='final';stats();tools();ins();go();$('#rep').hidden=!done;$('#kit').hidden=done;$('#insb').hidden=G.phase!=='plan';$('#fcast').hidden=done;$('#share').hidden=G.phase!=='final';
  $('#dn').textContent=d+1+'일째 '+D.name;var ds=$('#days');ds.textContent='';M.DAYS.forEach(function(_,k){var r=G.reports[k];ds.appendChild(el('i',r?r.lost?'lo':'ok':k===G.day?'now':''))});ds.setAttribute('aria-label','닷새 가운데 '+(d+1)+'일째');
  var town=0,mx=0,i;G.w.houses.forEach(function(h){town+=F[h.i]/G.w.houses.length});for(i=0;i<M.N;i++)mx=Math.max(mx,F[i]);var pk=Math.max.apply(null,[D.front.rate].concat(D.cells.map(function(x){return x.rate+D.front.rate*.5})));
  $('#fn').textContent='오늘 비 예보';$('#fo').textContent=NOTE[d];$('#fc').innerHTML='<dt>마을 평균</dt><dd>'+Math.round(town)+'mm쯤</dd><dt>가장 많은 곳</dt><dd>'+Math.round(mx)+'mm쯤</dd><dt>가장 셀 때</dt><dd>한 시간에 '+Math.round(pk)+'mm쯤</dd>'+(D.cells.length?'<dt>비구름</dt><dd>'+D.cells.length+'개, 길이 두 칸쯤 빗나갈 수 있어요</dd>':'');
  var rn=G.phase==='rain';$('#sc').innerHTML=COL.map(function(q){return'<i style="background:rgb('+q.join(',')+')"></i>'}).join('');$('#sl').innerHTML=(rn?RATE:DAILY).map(function(v){return'<span>'+v+'</span>'}).join('');$('#sl').title=rn?'한 시간에 내리는 비 mm':'하루에 내리는 비 mm';
  tip(G.phase==='plan'?(G.day===0?'첫날 비는 약해요. 집이 모인 곳 옆에 펌프를 하나 놓고, 남은 동전은 아껴 두세요.':'푸른 물감은 오늘 비 예보, 흰 점선은 비구름이 지나갈 길이에요.'):'비가 오는 동안에도 지을 수 있어요.')}
function hud(){var L=Math.max.apply(null,G.w.L);$('#clock').textContent=G.phase==='rain'?Math.floor(G.p*24)+'시':G.phase==='plan'?'비 오기 전':'그날 밤';var b=$('#rbar');b.style.width=clamp(L/2,0,1)*100+'%';b.style.background=L>M.BANK?'#c43a2c':L>M.BANK*.8?'#d98b12':'#2f8fc4';$('#rline').style.left=M.BANK/2*100+'%';$('#rtxt').textContent=L.toFixed(1)+'m'}

var last=performance.now();function frame(now){var dt=Math.min(.1,(now-last)/1000);last=now;if(G){if(G.phase==='rain')step(dt,now);rain(dt);draw(now);hud()}requestAnimationFrame(frame)}
if(window.ResizeObserver)new ResizeObserver(resize).observe($('#map'));else addEventListener('resize',resize);
var B0=store.get('monsoon',null);if(B0){$('#hb').hidden=false;$('#hb').textContent='내 최고 기록은 '+B0.n+'채예요'}
$('#st').onclick=function(){$('#home').hidden=true;$('#play').hidden=false;newGame();resize();scrollTo(0,0);requestAnimationFrame(frame)};
window.__md={get G(){return G},M:M,act:act,tool:function(t){G.tool=t;tools()},speed:function(v){G.speed=v}};
})();
