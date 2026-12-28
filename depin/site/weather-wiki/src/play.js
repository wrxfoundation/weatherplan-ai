// 만지는 요소의 움직임: 밀어서 비교(.cmp0), 실험(.lab), 첫 화면의 하늘(#sky)과 표지의 점(.hs), 문서 머리 영상
(function(){
'use strict';
var U=window.WWU,$=U.$,$$=U.$$,R=document.documentElement;
var mm=matchMedia('(prefers-reduced-motion:reduce)'),still=function(){return mm.matches||R.dataset.paper==='ink'};
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))},rnd=function(a,b){return a+Math.random()*(b-a)};
// 보일 때만 도는 그림. draw(시간 초, 흐른 시간)
function loop(node,draw){var on=false,vis=false,last=0,id=0;
  var f=function(t){if(!on||!vis)return id=0;var d=Math.min(.05,(t-last)/1000||0);last=t;draw(t/1000,d);id=requestAnimationFrame(f)};
  var kick=function(){if(on&&vis&&!id){last=performance.now();id=requestAnimationFrame(f)}};
  if('IntersectionObserver'in window)new IntersectionObserver(function(e){vis=e[e.length-1].isIntersecting;kick()}).observe(node);else vis=true;
  document.addEventListener('visibilitychange',function(){if(!document.hidden){last=performance.now();kick()}});
  return{on:function(v){on=v&&!still();kick()},get running(){return on}}}
var css=function(n){return getComputedStyle(R).getPropertyValue(n).trim()};

/* 밀어서 비교 */
$$('[data-cmp]').forEach(function(f){
  var w=$('.cmpw',f),r=$('input',f),L=$('.cmpt.l',f).textContent,Rr=$('.cmpt.r',f).textContent,down=false,touched=false;
  var set=function(v){v=clamp(v,0,100);r.value=v;w.style.setProperty('--p',v+'%');r.setAttribute('aria-valuetext',L+' '+Math.round(v)+'%, '+Rr+' '+Math.round(100-v)+'%')};
  var at=function(e){var b=w.getBoundingClientRect();set((e.clientX-b.left)/b.width*100)};
  r.addEventListener('input',function(){touched=true;set(+r.value)});
  w.addEventListener('pointerdown',function(e){if(e.button)return;down=true;touched=true;at(e);try{w.setPointerCapture(e.pointerId)}catch(x){}if(e.pointerType==='mouse'){e.preventDefault();r.focus({preventScroll:true})}});
  w.addEventListener('pointermove',function(e){if(down)at(e)});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(k){w.addEventListener(k,function(){down=false})});
  // 처음 보일 때 한 번 좌우로 움직여 밀 수 있다는 것을 알린다
  if(!still()&&'IntersectionObserver'in window){var o=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;o.disconnect();var t0=performance.now();
    (function g(t){if(touched)return;var p=clamp((t-t0-350)/2200,0,1);set(50+Math.sin(p*Math.PI*2)*26*(1-p*.35));if(p<1)requestAnimationFrame(g);else set(50)})(t0)},{threshold:.6});o.observe(w)}
});

/* 천둥 소리: 낮은 잡음을 여러 번 겹친다. 단추를 누른 뒤에만 난다 */
var AC=null;
function wake(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}}
function rumble(km){if(!AC)return;var len=clamp(2.4+km*.25,2.4,5.500),n=AC.sampleRate*len|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0),x=0,hits=[];
  for(var k=0;k<6;k++)hits.push([k?Math.random()*len*.55:0,rnd(.4,1)]);
  for(var i=0;i<n;i++){var t=i/AC.sampleRate,g=0;for(k=0;k<6;k++){var q=t-hits[k][0];if(q>0)g+=hits[k][1]*Math.min(1,q*18)*Math.exp(-q*2.2)}x=(x+(Math.random()*2-1)*.06)/1.006;d[i]=x*g*2.2*Math.min(1,(len-t)*2)}
  var s=AC.createBufferSource(),f=AC.createBiquadFilter(),v=AC.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=clamp(900/km,70,600);v.gain.value=clamp(.95-km*.045,.25,.9);s.connect(f);f.connect(v);v.connect(AC.destination);s.start()}

/* 실험 */
var LAB={
thunder:function(c){
  var r=c.i('km'),b=c.q('.thb'),cnt=c.q('.thc'),box=c.q('.labv'),busy=0,mute=false,raf=0;
  var show=function(){if(busy)return;var km=+r.value,s=km*1000/340;c.o('km',km+'km');c.t.textContent=km+'km 떨어진 번개의 천둥은 약 '+Math.round(s)+'초 뒤에 들립니다. 소리는 1초에 약 340m를 갑니다.'};
  r.addEventListener('input',show);show();
  c.a('mute',function(){mute=!mute;this.setAttribute('aria-pressed',mute);this.textContent=mute?'소리 켜기':'소리 끄기'});
  c.a('bolt',function(){var btn=this;if(busy){busy=0;cancelAnimationFrame(raf);btn.textContent='번개 치기';cnt.textContent='';b.classList.remove('on');r.disabled=false;show();return}
    wake();busy=1;r.disabled=true;var km=+r.value,s=km*1000/340,t0=performance.now();btn.textContent='그만두기';box.classList.remove('hit');
    b.classList.add('on');setTimeout(function(){b.classList.remove('on')},still()?600:240);c.t.textContent='번쩍했습니다. 천둥이 올 때까지 세어 보세요.';
    (function g(t){if(!busy)return;var p=(t-t0)/1000;if(p<s){cnt.textContent=Math.max(0,p).toFixed(1)+'초';raf=requestAnimationFrame(g);return}
      busy=0;r.disabled=false;btn.textContent='다시 치기';cnt.textContent=s.toFixed(1)+'초';box.classList.add('hit');setTimeout(function(){box.classList.remove('hit')},900);if(!mute)rumble(km);
      c.t.textContent='천둥이 닿았습니다. '+s.toFixed(1)+'초 걸렸으니 번개는 '+km+'km 밖에서 쳤습니다. 번쩍한 뒤 센 초를 3으로 나누면 대강의 km가 나옵니다.'})(t0)})},

lorenz:function(c){
  var V=['.5','.506','.5061','.50612','.506127'],r=c.i('dg'),cv=c.q('canvas'),g=cv.getContext('2d'),W=cv.width,H=cv.height,N=1000,raf=0;
  var run=function(x0){var s=[x0,1,20],o=[],h=.005;var F=function(v){return[10*(v[1]-v[0]),v[0]*(28-v[2])-v[1],v[0]*v[1]-8/3*v[2]]},ad=function(a,b,k){return[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]};
    for(var i=0;i<=5000;i++){if(i%5===0)o.push(s[0]);var a=F(s),b=F(ad(s,a,h/2)),d=F(ad(s,b,h/2)),e=F(ad(s,d,h));s=[0,1,2].map(function(j){return s[j]+h/6*(a[j]+2*b[j]+2*d[j]+e[j])})}return o};
  var A=run(.506127),B;
  var line=function(o,n,col,w){g.beginPath();for(var i=0;i<=n;i++){var x=20+i/N*(W-40),y=H/2-o[i]*11.500;i?g.lineTo(x,y):g.moveTo(x,y)}g.strokeStyle=col;g.lineWidth=w;g.lineJoin='round';g.stroke()};
  var frame=function(n,k){g.clearRect(0,0,W,H);var st=getComputedStyle(c.f);g.strokeStyle=css('--line');g.lineWidth=2;g.beginPath();g.moveTo(20,H/2);g.lineTo(W-20,H/2);g.stroke();
    line(B,n,st.getPropertyValue('--warm'),5);line(A,n,st.getPropertyValue('--cold'),5);
    if(k>0&&n>=k){var x=20+k/N*(W-40);g.setLineDash([6,10]);g.strokeStyle=css('--ink-3');g.lineWidth=2.500;g.beginPath();g.moveTo(x,30);g.lineTo(x,H-30);g.stroke();g.setLineDash([])}};
  var go=function(){cancelAnimationFrame(raf);var v=V[r.value-1],same=v===V[4],k=-1;c.o('dg',v);r.setAttribute('aria-valuetext',v);B=run(+v);for(var i=0;i<=N;i++)if(Math.abs(A[i]-B[i])>4){k=i;break}
    var say=function(){c.t.textContent=same?'똑같은 숫자를 넣으면 끝까지 한 줄입니다. 진짜 날씨는 이렇게 끝자리까지 잴 수 없습니다.':'붉은 선은 '+v+'에서 출발했습니다. 모형 속 시간 '+(k/N*25).toFixed(1)+'에서 갈라집니다. 자리를 늘리면 늦어질 뿐 언젠가는 갈라집니다.'};
    if(still()){frame(N,k);say();return}
    c.t.textContent='파란 선은 .506127, 붉은 선은 '+v+'. 아직은 한 줄로 보입니다.';var t0=performance.now(),said=0;
    (function f(t){var n=Math.min(N,Math.max(1,(t-t0)/4200*N|0));frame(n,k);if(!said&&(same?n===N:n>=k)){said=1;say()}if(n<N)raf=requestAnimationFrame(f)})(t0)};
  r.addEventListener('input',go);c.a('again',go);B=run(.506);frame(N,-1);
  if('IntersectionObserver'in window){var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){o.disconnect();go()}},{threshold:.5});o.observe(cv)}else go()},

snow:function(c){
  var pth=c.q('.snp'),st={t:'15',w:'1'};
  var SAY={'2-0':'영하 2도 부근에서 물기가 적으면 작고 얇은 판이 됩니다.','2-1':'영하 2도 부근에서 물기가 넉넉하면 판에서 가지가 뻗습니다.','6-0':'영하 6도 부근에서는 판이 아니라 가는 기둥이 자랍니다.','6-1':'영하 6도 부근에서 물기가 넉넉하면 바늘처럼 길어집니다.','15-0':'영하 15도 부근에서는 크고 얇은 판이 자랍니다.','15-1':'영하 15도 부근에서 물기가 넉넉하면 가지가 많은 별이 됩니다.'};
  // 한 갈래만 그리고 여섯 번 돌린다. 여섯 갈래가 닮은 까닭도 같은 길을 함께 지났기 때문이다
  var six=function(arm){var d='';for(var a=0;a<6;a++){var x=Math.cos(a*Math.PI/3-Math.PI/2),y=Math.sin(a*Math.PI/3-Math.PI/2);arm.forEach(function(l){d+=l.map(function(p,i){return(i?'L':'M')+(p[0]*x-p[1]*y).toFixed(1)+' '+(p[0]*y+p[1]*x).toFixed(1)}).join('')})}return d};
  var H=Math.sqrt(3)/2,hex=function(r){return[[r,0],[r/2,r*H]]};
  var make={
   '2-0':function(){var r=rnd(34,48);return six([hex(r),hex(r*rnd(.45,.7)),[[r*rnd(.45,.7),0],[r,0]]])},
   '2-1':function(){var r=rnd(26,36),q=rnd(64,80),w=rnd(9,14);return six([hex(r),[[r*.9,-w*.5],[q*.7,-w],[q,0],[q*.7,w],[r*.9,w*.5]],[[r*.4,0],[q,0]]])},
   '15-0':function(){var r=rnd(82,100),a=rnd(.3,.5),b=rnd(.62,.82),s=[hex(r),hex(r*a),hex(r*b),[[0,0],[r,0]]];if(Math.random()<.7)s.push([[r*b,0],[r*b*.93,r*.08]],[[r*b,0],[r*b*.93,-r*.08]]);if(Math.random()<.6)s.push(hex(r*rnd(.86,.94)));return six(s)},
   '15-1':function(){var L=rnd(94,110),n=4+(Math.random()*4|0),s=[[[0,0],[L,0]]],pk=rnd(.3,.6);for(var i=0;i<n;i++){var u=(i+1)/(n+1),x=L*(.16+u*.78),l=(L-x)*rnd(.45,.75)*(u<pk?u/pk*.6+.5:1);[1,-1].forEach(function(g){s.push([[x,0],[x+l*.5,g*l*H]]);if(l>20&&pk>.4){var m=l*.55,z=l*.26;s.push([[x+m*.5,g*m*H],[x+m*.5+z,g*m*H]])}})}if(Math.random()<.7)s.push(hex(L*rnd(.1,.18)));return six(s)},
   '6-0':function(){var w=rnd(15,22),h=rnd(48,66),k=w*.32;return'M'+[[-w,-h],[-w*.5,-h-k],[w*.5,-h-k],[w,-h],[w*.5,-h+k],[-w*.5,-h+k]].map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1)}).join('L')+'ZM'+[[-w,-h],[-w,h],[-w*.5,h+k],[w*.5,h+k],[w,h],[w,-h]].map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1)}).join('L')+'M'+(-w*.5).toFixed(1)+' '+(-h+k).toFixed(1)+'V'+(h+k).toFixed(1)+'M'+(w*.5).toFixed(1)+' '+(-h+k).toFixed(1)+'V'+(h+k).toFixed(1)},
   '6-1':function(){var n=1+(Math.random()*4|0),d='';for(var i=0;i<n;i++){var a=n===1?rnd(-.5,.5):i/n*Math.PI+rnd(-.2,.2),l=rnd(72,104),w=2.600,x=Math.sin(a),y=-Math.cos(a),q=function(u,v){return(x*u-y*v).toFixed(1)+' '+(y*u+x*v).toFixed(1)};d+='M'+[q(-l,0),q(-l+7,w),q(l-7,w),q(l,0),q(l-7,-w),q(-l+7,-w)].join('L')+'Z'}return d}};
  var grow=function(){var k=st.t+'-'+st.w;pth.setAttribute('d',make[k]());c.t.textContent=SAY[k]+' 누를 때마다 다른 송이가 나옵니다.';
    if(!still()&&pth.animate)pth.animate([{transform:'scale(.04) rotate(-14deg)',opacity:.2},{transform:'scale(1) rotate(0)',opacity:1}],{duration:1500,easing:'cubic-bezier(.2,.7,.2,1)'})};
  $$('[data-g]',c.f).forEach(function(b){b.addEventListener('click',function(){st[b.dataset.g]=b.value;$$('[data-g="'+b.dataset.g+'"]',c.f).forEach(function(x){x.setAttribute('aria-pressed',x===b)});grow()})});c.a('grow',grow)},

foehn:function(c){
  var r=c.i('m'),m=c.q('.fnm'),u=c.q('.fnu'),d=c.q('.fnd'),n=function(v){return v.toLocaleString('ko-KR')};
  var dg=function(v){v=Math.round(v*10)/10;return(v<0?'영하 '+-v:v)+'도'};
  r.addEventListener('input',function(){var h=+r.value,top=20-h/200,end=top+h/100,y=186-h/4000*150-6,s=Math.max(26,y-12);
    m.setAttribute('d','M0 186L70 186C130 176 160 '+(y+6)+' 200 '+y+'C240 '+(y+6)+' 270 176 330 186L400 186V214H0z');
    u.setAttribute('d','M44 176C104 '+(s+(176-s)*.9)+' 146 '+(s+(176-s)*.26)+' 184 '+s);d.setAttribute('d','M216 '+s+'C254 '+(s+(176-s)*.26)+' 296 '+(s+(176-s)*.9)+' 356 176');
    c.o('m',n(h)+'m');c.o('h',n(h)+'m');c.o('top',dg(top));c.o('end',dg(end));c.q('[data-o="top"]').setAttribute('y',Math.max(18,s-16));c.q('[data-o="h"]').setAttribute('y',Math.min(204,Math.max(150,y+34)));
    c.t.textContent='20도로 출발한 공기가 꼭대기에서 '+dg(top)+', 반대편 바닥에서는 '+dg(end)+'가 됩니다. '+dg(end-20)+'가 남습니다.'})},

beaufort:function(c){
  var J=JSON.parse(c.q('[data-j]').textContent),r=c.i('bf'),cv=c.q('canvas'),g=cv.getContext('2d'),W=cv.width,H=cv.height,bf=6,w=6,sm=[],fly=[],seed=[];for(var i=0;i<60;i++)seed.push(Math.random());
  var col={},tone=function(){var s=getComputedStyle(c.f);col={ink:css('--ink'),i3:css('--ink-3'),land:s.getPropertyValue('--fland'),sea:s.getPropertyValue('--fsea'),card:css('--card'),warm:s.getPropertyValue('--warm'),cold:s.getPropertyValue('--cold')}};tone();
  var L=function(p,cl,lw){g.beginPath();p.forEach(function(q,i){i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.strokeStyle=cl;g.lineWidth=lw;g.lineCap=g.lineJoin='round';g.stroke()};
  var tree=function(x,y,a,l,n,t,k){var s=a+(w/12)*.16*(6-n)+Math.sin(t*(1.6+w*.35)+n*1.300+k*2.1)*(w/12)*.09*(6-n)*.6,x2=x+Math.sin(s)*l,y2=y-Math.cos(s)*l;L([[x,y],[x2,y2]],col.ink,n*2.500);
    if(n<=2){var keep=w<8?1:w<10?.7:.35;if(seed[(k*7+n)%60]<keep){g.beginPath();g.ellipse(x2,y2,27,19,s,0,7);g.fillStyle=col.leaf;g.globalAlpha=.62;g.fill();g.globalAlpha=1}}
    if(n>1){tree(x2,y2,a-.42,l*.76,n-1,t,k*2);tree(x2,y2,a+.38,l*.74,n-1,t,k*2+1)}};
  var draw=function(t,dt){w+=(bf-w)*Math.min(1,dt*2.500);var sp=w*w*.06+w*.5;g.clearRect(0,0,W,H);col.leaf='#6f9a72';
    // 바다
    var sx=W*.4;g.save();g.beginPath();g.moveTo(0,H*.62);g.lineTo(sx,H*.62);g.quadraticCurveTo(sx+30,H*.86,sx-20,H);g.lineTo(0,H);g.clip();g.fillStyle=col.sea;g.fillRect(0,H*.4,sx+60,H);
    for(var k=0;k<5;k++){var y0=H*(.665+k*.075),am=1+Math.pow(w,1.300)*(.3+k*.1),wl=26+w*2.600+k*5;g.beginPath();for(var x=-20;x<=sx+60;x+=8){var p=(x-t*(30+w*16)*(1-k*.05))/wl,y=y0-am*(Math.pow(Math.sin(p)*.5+.5,1.600)*2-1);x>-20?g.lineTo(x,y):g.moveTo(x,y)}g.strokeStyle=col.cold;g.globalAlpha=.35+k*.09;g.lineWidth=3;g.stroke();
      if(w>=3){g.globalAlpha=clamp((w-2.500)/7,0,1);for(x=0;x<sx+60;x+=4){p=(x-t*(30+w*16)*(1-k*.05))/wl;var q=Math.sin(p);if(q>.93&&seed[Math.floor(p/6.2832-.25+600)%60]<w/11){y=y0-am*(Math.pow(q*.5+.5,1.600)*2-1);g.fillStyle='#fff';g.beginPath();g.arc(x,y,1.500+w*.3,0,7);g.fill()}}}g.globalAlpha=1}g.restore();
    // 땅
    g.beginPath();g.moveTo(sx-20,H);g.quadraticCurveTo(sx+30,H*.86,sx,H*.62);g.bezierCurveTo(W*.52,H*.6,W*.7,H*.7,W,H*.66);g.lineTo(W,H);g.closePath();g.fillStyle=col.land;g.fill();
    // 집과 연기
    var hx=W*.49,hy=H*.7;g.fillStyle=col.card;g.strokeStyle=col.ink;g.lineWidth=4;g.beginPath();g.rect(hx,hy-78,128,78);g.fill();g.stroke();g.beginPath();g.moveTo(hx-16,hy-78);g.lineTo(hx+64,hy-134);g.lineTo(hx+144,hy-78);g.closePath();g.fillStyle=col.warm;g.fill();g.stroke();
    var top=[hx+97,hy-150];g.fillStyle=col.card;g.beginPath();g.rect(hx+88,hy-148,20,40);g.fill();g.stroke();g.strokeRect(hx+22,hy-52,26,26);
    if(dt&&Math.random()<dt*(18+w*5))sm.push({x:top[0],y:top[1],a:0,v:rnd(.8,1.2)});
    sm=sm.filter(function(s){return s.a<3.400&&s.x<W+40});sm.forEach(function(s){s.a+=dt;s.x+=sp*34*dt*Math.min(1,s.a*1.6+.12);s.y-=(58-Math.min(50,w*7))*s.v*dt;s.x+=Math.sin(t*3+s.v*9)*w*.12;var R=8+s.a*12;g.globalAlpha=.2*(1-s.a/3.400);g.fillStyle=col.i3;g.beginPath();g.ellipse(s.x,s.y,R*(1+w*.28),R,0,0,7);g.fill()});g.globalAlpha=1;
    // 깃발
    var fx=W*.7,fy=H*.68;L([[fx,fy],[fx,fy-230]],col.ink,6);var up=clamp(w/4.500,.04,1),pts=[[],[]];for(var i=0;i<=12;i++){var u=i/12,an=(1-up)*1.450,wv=Math.sin(u*6-t*(3+w*1.500))*u*(5+w*1.1)*Math.min(1,w/2);[0,1].forEach(function(e){var bx=fx+Math.cos(an)*u*108,by=fy-226+e*62*(1-.25*(1-up)*u)+Math.sin(an)*u*108+wv;pts[e].push([bx,by])})}
    g.beginPath();pts[0].concat(pts[1].reverse()).forEach(function(q,i){i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.fillStyle=col.cold;g.fill();
    // 나무: 10부터는 뿌리째 기운다
    g.save();var tx=W*.87,ty=H*.68;g.translate(tx,ty);g.rotate(clamp((w-9.200)/2.800,0,1)*.95);tree(0,0,0,88,6,t,1);if(w>9.500){L([[0,0],[-34,16]],col.ink,8);L([[0,0],[-18,34]],col.ink,6)}g.restore();
    // 날리는 것: 4 먼지와 종이, 8 잔가지, 9 기와
    if(dt&&w>=3.500&&Math.random()<dt*(w-2)*2)fly.push(w>=8.500&&Math.random()<.4?{x:hx+rnd(0,130),y:hy-110,k:2}:w>=7.500&&Math.random()<.5?{x:tx-20,y:ty-rnd(160,330),k:1}:{x:rnd(sx,W*.8),y:H*.68,k:0});
    fly=fly.filter(function(o){return o.x<W+30&&o.y<H*.74});fly.forEach(function(o){o.r=(o.r||0)+dt*(4+w*.6);o.x+=sp*62*dt;o.y+=w<3?90*dt:Math.sin(o.r)*2.400+(o.k?1.100:-.5);g.save();g.translate(o.x,o.y);g.rotate(o.r);g.globalAlpha=.85;if(o.k===1)L([[-13,0],[13,0],[5,-8]],col.ink,3);else{g.fillStyle=o.k?col.warm:col.card;g.strokeStyle=col.i3;g.lineWidth=2;g.beginPath();o.k?g.rect(-10,-6,20,12):g.rect(-7,-5,14,10);g.fill();g.stroke()}g.restore()});g.globalAlpha=1;
    // 바람 줄기
    if(w>=1){g.strokeStyle=col.i3;g.lineWidth=2.500;for(i=0;i<Math.round(w*1.400);i++){var X=((seed[i]*W*1.400+t*sp*90*(.7+seed[i+20]*.6))%(W*1.400))-W*.2,Y=H*(.06+seed[i+40]*.5),l=30+w*13;g.globalAlpha=.32;g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+l*.5,Y-7,X+l,Y);g.stroke()}g.globalAlpha=1}};
  var lp=loop(cv,draw),one=function(){w=bf;sm=[];for(var i=0;i<60;i++)draw(4+i*.05,.05)};
  r.addEventListener('input',function(){bf=+r.value;var d=J[bf];c.o('bf',String(bf));r.setAttribute('aria-valuetext',bf+' '+d[1]);c.t.textContent='';c.t.appendChild(U.el('b','',d[1]));c.t.appendChild(document.createTextNode(' 초속 '+d[2].replace(' 이상','')+'m'+(/이상/.test(d[2])?' 이상':'')+'. '+d[3]));if(!lp.running)one()});
  one();lp.on(true);new MutationObserver(function(){tone();lp.on(true);if(!lp.running)one()}).observe(R,{attributes:true,attributeFilter:['data-theme','data-paper']})}
};
$$('[data-lab]').forEach(function(f){var k=f.dataset.lab,q=function(s){return $(s,f)};
  if(LAB[k])LAB[k]({f:f,q:q,t:q('[data-t]'),i:function(n){return q('[data-i="'+n+'"]')},o:function(n,v){q('[data-o="'+n+'"]').textContent=v},a:function(n,fn){q('[data-a="'+n+'"]').addEventListener('click',fn)}})});

/* 첫 화면: 같은 마을의 여섯 날씨 */
var sk=$('#sky');if(sk){(function(){
  var fr=$('.skyf',sk),cv=$('canvas',fr),g=cv.getContext('2d'),im={},cur='',wind=0,aim=0,P=[],tw=1,busy=0,brush=null,hint=$('.skyh',sk);
  var HINT={rain:'그림 위에서 좌우로 움직이면 바람이 붑니다.',snow:'그림 위에서 좌우로 움직이면 바람이 붑니다.',fog:'그림을 문지르면 안개가 걷힙니다.',storm:'그림을 누르면 번개가 한 번 더 번쩍합니다.',dusk:'그림 위에서 아래로 내려가면 해가 더 집니다.',clear:''};
  var first=$('img',fr);im.clear=first;
  var load=function(k){if(im[k])return im[k];var i=new Image();i.sizes=first.sizes;i.width=1600;i.height=900;i.srcset='img/sky-'+k+'-800.webp 800w, img/sky-'+k+'-1600.webp 1600w';i.src='img/sky-'+k+'-1600.webp';i.alt='';im[k]=i;return i};
  var size=function(){var b=fr.getBoundingClientRect(),d=Math.min(1.500,devicePixelRatio||1),w=Math.round(b.width*d),h=Math.round(b.height*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;if(cur==='fog')fogFull()}};
  var FW=96,FH=54,hole=new Float32Array(FW*FH),mC=document.createElement('canvas');mC.width=FW;mC.height=FH;var mG=mC.getContext('2d'),mD=mG.createImageData(FW,FH);
  var fogFull=function(){hole.fill(0);try{g.globalCompositeOperation='source-over';g.globalAlpha=1;g.drawImage(im.fog,0,0,cv.width,cv.height)}catch(e){}};
  var seedP=function(){P=[];var n=cur==='rain'?Math.min(260,cv.width/5):cur==='snow'?Math.min(190,cv.width/7):0;for(var i=0;i<n;i++)P.push({x:Math.random(),y:Math.random(),z:rnd(.35,1),q:Math.random()*7})};
  var lp=loop(fr,function(t,dt){size();var W=cv.width,H=cv.height;wind+=(aim-wind)*Math.min(1,dt*2.500);
    // 문지른 자리는 작은 판(96×54)에 실수로 적어 두고 늘려서 지운다. 손을 떼면 천천히 다시 덮인다
    if(cur==='fog'){if(!im.fog.complete)return;for(var k=0;k<FW*FH;k++)hole[k]*=1-dt*.1;
      if(brush)for(var y=0;y<FH;y++)for(var x=0;x<FW;x++){var ex=(x+.5)/FW-brush[0],ey=((y+.5)/FH-brush[1])*H/W,q=1-Math.sqrt(ex*ex+ey*ey)/.13;if(q>0){k=y*FW+x;hole[k]=Math.min(1,hole[k]+q*q*dt*5)}}
      for(k=0;k<FW*FH;k++)mD.data[k*4+3]=hole[k]*255;mG.putImageData(mD,0,0);g.globalCompositeOperation='copy';g.globalAlpha=1;g.drawImage(im.fog,0,0,W,H);g.globalCompositeOperation='destination-out';g.imageSmoothingEnabled=true;g.drawImage(mC,0,0,W,H);g.globalCompositeOperation='source-over';return}
    g.clearRect(0,0,W,H);
    if(cur==='rain'){g.strokeStyle='rgba(226,236,244,.5)';P.forEach(function(p){var v=(1.700+p.z)*dt;p.y+=v;p.x+=wind*v*.55;if(p.y>1.050){p.y=-.05;p.x=Math.random()*1.400-.2}if(p.x>1.200)p.x-=1.400;if(p.x<-.2)p.x+=1.400;var l=H*.05*p.z;g.lineWidth=p.z*1.800;g.globalAlpha=p.z*.75;g.beginPath();g.moveTo(p.x*W,p.y*H);g.lineTo(p.x*W-wind*.55*l*W/H,p.y*H-l);g.stroke()})}
    if(cur==='snow'){g.fillStyle='#fff';P.forEach(function(p){p.y+=(.055+p.z*.09)*dt*(1+Math.abs(wind)*.5);p.x+=(Math.sin(t*.9+p.q)*.012+wind*.34*p.z)*dt;if(p.y>1.030){p.y=-.03;p.x=Math.random()}p.x=(p.x+1)%1;g.globalAlpha=.55+p.z*.4;g.beginPath();g.arc(p.x*W,p.y*H,p.z*H*.0062+.8,0,7);g.fill()})}g.globalAlpha=1});
  var draw=function(){var fx=cur==='rain'||cur==='snow'||cur==='fog';size();g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,cv.width,cv.height);if(cur==='fog')fogFull();seedP();lp.on(fx)};
  var pick=function(k,x,y){if(k===cur)return;var i=load(k),b=$('button[value="'+k+'"]',sk),old=cur;cur=k;tw++;var my=tw;
    $$('.skyb button',sk).forEach(function(q){q.setAttribute('aria-pressed',q===b)});$$('.skyp',sk).forEach(function(p){p.classList.toggle('on',p.dataset.k===k)});hint.textContent=still()?'':HINT[k];
    var act=function(){if(my!==tw)return;fr.style.setProperty('--dim',1);lp.on(false);g.clearRect(0,0,cv.width,cv.height);var show=k==='fog'&&!still()?load('clear'):i;
      var put=function(n){[].slice.call(fr.querySelectorAll('img')).forEach(function(o){if(o!==n)o.remove()});n.style.clipPath='';n.alt=b.dataset.alt;if(!n.parentNode)fr.insertBefore(n,cv);draw()};
      if(!old||still()||!i.animate){put(show);return}
      i.style.clipPath='';fr.insertBefore(i,cv);var an=i.animate([{clipPath:'circle(0% at '+x+'% '+y+'%)'},{clipPath:'circle(150% at '+x+'% '+y+'%)'}],{duration:1100,easing:'cubic-bezier(.4,0,.2,1)'});an.onfinish=function(){if(my===tw)put(show)}};
    var go=function(){if(k==='fog'){var c0=load('clear');c0.complete?act():(c0.onload=act)}else act()};i.complete&&i.naturalWidth?go():(i.onload=go)};
  $('.skyb',sk).addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var r=fr.getBoundingClientRect(),q=b.getBoundingClientRect();pick(b.value,clamp((q.left+q.width/2-r.left)/r.width*100,0,100),100)});
  var pos=function(e){var b=fr.getBoundingClientRect();return[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]};
  fr.addEventListener('pointermove',function(e){var p=pos(e);aim=(p[0]-.5)*2.600;brush=p;if(cur==='dusk'&&!still())fr.style.setProperty('--dim',(1.080-clamp(p[1],0,1)*.62).toFixed(2))});
  fr.addEventListener('pointerleave',function(){aim=0;brush=null;fr.style.setProperty('--dim',1)});
  fr.addEventListener('pointerdown',function(e){brush=pos(e);if(cur!=='storm'||busy||still())return;busy=1;fr.classList.add('fl');setTimeout(function(){fr.classList.remove('fl')},420);setTimeout(function(){busy=0},1500)});
  var m=new Date().getMonth()+1,b0=m===12||m<3?'snow':m===6||m===7?'rain':'clear';
  // 화면에 가까워지면 그때 받는다
  var st=function(){pick(b0,50,50)};if('IntersectionObserver'in window){var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){o.disconnect();st()}},{rootMargin:'500px'});o.observe(fr)}else st();
})()}

/* 표지 그림 위의 점: 그림이 잘리는 만큼 자리를 다시 셈하고, 글과 겹치면 감춘다 */
$$('.hero').forEach(function(hero){var hs=$$('.hs',hero),pic=$('img',hero),IW=1760,IH=762;if(!hs.length)return;
  var place=function(){var b=hero.getBoundingClientRect();if(!b.width)return;var s=Math.max(b.width/IW,b.height/IH),op=getComputedStyle(pic).objectPosition.split(' ').map(parseFloat),ox=(b.width-IW*s)*op[0]/100,oy=(b.height-IH*s)*op[1]/100;
    var no=$$('.vbtn',hero).map(function(e){return e.getBoundingClientRect()});
    hs.forEach(function(a){var x=ox+a.dataset.x*IW*s,y=oy+a.dataset.y*IH*s;a.style.left=x+'px';a.style.top=y+'px';a.hidden=false;var r=a.getBoundingClientRect(),out=r.left<b.left+8||r.right>b.right-8||r.top<b.top+8||r.bottom>b.bottom-8;a.hidden=out||no.some(function(q){return r.left<q.right+10&&r.right>q.left-10&&r.top<q.bottom+10&&r.bottom>q.top-10});if(!a.hidden)no.push(r)})};
  place();addEventListener('resize',place);hero.addEventListener('ww-show',place);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(place)});
/* 한 폭 그림 셋 가운데 하나를 고른다. JS 가 없으면 셋이 차례로 보인다 */
$$('.pano .view button').forEach(function(b,i,l){b.addEventListener('click',function(){l.forEach(function(x){x.setAttribute('aria-pressed',x===b)});$$('.pano .hsc').forEach(function(h){var on=h.dataset.k===b.value;h.classList.toggle('on',on);if(on)$('.hero',h).dispatchEvent(new Event('ww-show'))})})});

/* 문서 머리 그림을 천천히 움직이는 영상으로. 데이터 아끼기나 움직임 줄이기면 그림 그대로 */
var vp=$('.ah .pic[data-v]');if(vp&&!(navigator.connection&&navigator.connection.saveData)&&R.dataset.paper!=='ink'){(function(){
  var v=document.createElement('video'),b=U.el('button','vbtn'),want=!mm.matches;v.muted=true;v.loop=true;v.playsInline=true;v.preload='none';v.setAttribute('aria-hidden','true');v.tabIndex=-1;v.src='video/'+vp.dataset.v+'.mp4';
  b.type='button';b.innerHTML='<svg class="i p1" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg><svg class="i p2" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5.500v13l10-6.500z"/></svg>';
  var lab=function(p){b.setAttribute('aria-pressed',p);b.setAttribute('aria-label',p?'그림 움직이기':'그림 멈추기')},go=function(){var p=v.play();p&&p.catch(function(){lab(true)})};
  v.addEventListener('playing',function(){v.classList.add('on')});vp.appendChild(v);vp.appendChild(b);lab(!want);
  b.addEventListener('click',function(){want=v.paused;lab(!want);want?go():v.pause()});
  if('IntersectionObserver'in window)new IntersectionObserver(function(e){if(want)e[0].isIntersecting?go():v.pause()}).observe(vp);else if(want)go()})()}
})();
