/* 그림 위에 얹는 날씨: 비 · 눈 · 꽃잎 · 반딧불 · 물빛 · 안개 · 불빛 · 김 · 번쩍임. 자리는 그림 안의 비율(0~1)로 적는다 */
function FX(box,map){var c=el('canvas','fx'),x=c.getContext('2d'),W=1,H=1,R=1,P=[],S={n:0},M,T=0,fl=0,vis=true,go=false,soft={};c.setAttribute('aria-hidden','true');box.appendChild(c);
function spr(k){if(soft[k])return soft[k];var a=el('canvas');a.width=a.height=64;var g=a.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba('+k+',1)');q.addColorStop(.4,'rgba('+k+',.42)');q.addColorStop(1,'rgba('+k+',0)');g.fillStyle=q;g.fillRect(0,0,64,64);return soft[k]=a}
function size(){R=Math.min(2,devicePixelRatio||1);W=box.clientWidth||1;H=box.clientHeight||1;c.width=W*R;c.height=H*R;M=map?map(W,H):function(u,v){return[u*W,v*H]};seed();kick()}
function A(){var a=S.area||[0,0,1,1],p=M(a[0],a[1]),q=M(a[2],a[3]);return[Math.max(-30,p[0]),Math.max(-30,p[1]),Math.min(W+30,q[0]),Math.min(H+30,q[1])]}
function seed(){P=[];if(calm)return;var a=A();for(var i=0;i<(S.kind?S.n:0);i++)P.push({x:a[0]+Math.random()*(a[2]-a[0]),y:a[1]+Math.random()*(a[3]-a[1]),z:Math.random(),p:Math.random()*6.28})}
function draw(ms){go=false;if(!vis||D.hidden)return;var d=Math.min(3,(ms-T)/16.7||1),t=ms/1000,a=A(),aw=a[2]-a[0],ah=a[3]-a[1],k=S.kind,v=(S.v||1)*d;T=ms;x.setTransform(R,0,0,R,0,0);x.clearRect(0,0,W,H);x.save();
 if(S.clip){x.beginPath();S.clip.forEach(function(p,i){var q=M(p[0],p[1]);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.closePath();x.clip()}
 if(k==='rain'){x.strokeStyle='rgba(228,240,250,.5)';x.lineWidth=1;x.beginPath();P.forEach(function(p){p.y+=(9+10*p.z)*v;p.x-=.9*v;x.moveTo(p.x,p.y);x.lineTo(p.x+1.4,p.y-9-15*p.z);re(p,a,aw,ah)});x.stroke()}
 if(k==='snow'||k==='gale'){x.fillStyle='rgba(255,255,255,.88)';x.beginPath();P.forEach(function(p){if(k==='gale'){p.x+=(3+4*p.z)*v;p.y+=(1+1.2*p.z)*v}else{p.y+=(.35+.9*p.z)*v;p.x+=Math.sin(t*.7+p.p)*.35*v}var r=.8+1.9*p.z;x.moveTo(p.x+r,p.y);x.arc(p.x,p.y,r,0,7);re(p,a,aw,ah)});x.fill()}
 if(k==='petal')P.forEach(function(p){p.y+=(.35+.6*p.z)*v;p.x+=(Math.sin(t*.8+p.p)*.6+.25)*v;x.save();x.translate(p.x,p.y);x.rotate(p.p+t*(.3+p.z*.6));x.scale(1,.55+.4*Math.sin(t*1.4+p.p));x.fillStyle=p.z>.5?'rgba(247,190,205,.95)':'rgba(255,224,232,.95)';x.beginPath();x.ellipse(0,0,3+2.6*p.z,2+1.6*p.z,0,0,7);x.fill();x.restore();re(p,a,aw,ah)});
 if(k==='fly'){x.globalCompositeOperation='lighter';var g=spr('205,255,120');P.forEach(function(p){p.x+=Math.sin(t*.5+p.p*3)*.35*v;p.y+=Math.cos(t*.4+p.p*5)*.28*v;var q=Math.max(0,Math.sin(t*1.1+p.p)),r=5+7*p.z;x.globalAlpha=q*.95;x.drawImage(g,p.x-r,p.y-r,r*2,r*2)});x.globalAlpha=1}
 if(k==='glint'){x.strokeStyle='#fff';x.lineCap='round';P.forEach(function(p){var q=Math.sin(t*1.6+p.p);if(q<.2)return;x.globalAlpha=q*.75;x.lineWidth=1.2+p.z;var l=2+7*p.z;x.beginPath();x.moveTo(p.x-l,p.y);x.lineTo(p.x+l,p.y);x.stroke()});x.globalAlpha=1}
 if(k==='mist'){var m=spr('246,248,248');P.forEach(function(p){p.x+=(.18+.3*p.z)*v;var r=aw*(.28+.3*p.z);x.globalAlpha=.3+.16*Math.sin(t*.3+p.p);x.drawImage(m,p.x-r,p.y-r*.32,r*2,r*.64);if(p.x-r>a[2])p.x=a[0]-r});x.globalAlpha=1}
 if(fl>0){x.fillStyle='rgba(236,226,255,'+Math.min(.72,fl*(fl>.62&&fl<.74?.25:.85))+')';x.fillRect(0,0,W,H);fl-=.022*d}
 x.restore();
 (S.glow||[]).forEach(function(g,i){var p=M(g[0],g[1]),q=M(g[0]+g[2],g[1]),r=Math.abs(q[0]-p[0]),f=calm?.6:.62+.22*Math.sin(t*7.3+i*2)*Math.sin(t*2.9+i)+.12*Math.sin(t*13+i);x.globalCompositeOperation='lighter';x.globalAlpha=f*(g[4]||.5);x.drawImage(spr(g[3]||'255,150,60'),p[0]-r,p[1]-r,r*2,r*2);x.globalAlpha=1;x.globalCompositeOperation='source-over'});
 if(!calm)(S.steam||[]).forEach(function(g,j){var p=M(g[0],g[1]),w=Math.abs(M(g[0]+(g[2]||.04),g[1])[0]-p[0]);for(var i=0;i<6;i++){var u=(t*.16+i/6+j*.37)%1,r=w*(.5+1.5*u);x.globalAlpha=Math.sin(u*3.14)*.42;x.drawImage(spr('255,255,255'),p[0]-r+Math.sin(u*5+i+j)*w*.55,p[1]-u*w*6-r,r*2,r*2)}x.globalAlpha=1});
 kick()}
function re(p,a,aw,ah){if(p.y>a[3]+14){p.y=a[1]-12;p.x=a[0]+Math.random()*(aw+20)}if(p.x>a[2]+10)p.x=a[0]-8;if(p.x<a[0]-12)p.x=a[2]+8}
function kick(){if(!go&&vis&&(P.length||S.steam||S.glow||fl>0||!S.done)){if(calm&&S.done)return;S.done=true;go=true;requestAnimationFrame(draw)}else if(!go){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height)}}
S.scene=function(o){['kind','n','clip','area','glow','steam','v'].forEach(function(k){S[k]=o[k]});S.done=false;seed();kick()};S.flash=function(){if(calm)return;fl=1;kick()};
if(window.IntersectionObserver)new IntersectionObserver(function(e){vis=e[0].isIntersecting;kick()}).observe(box);D.addEventListener('visibilitychange',kick);if(window.ResizeObserver)new ResizeObserver(size).observe(box);else addEventListener('resize',size);size();return S}
/* background-size:cover 로 깔린 그림의 비율 자리를 화면 자리로 */
function cover(iw,ih,fx,fy){return function(W,H){var s=Math.max(W/iw,H/ih),w=iw*s,h=ih*s,a=(W-w)*(fx==null?.5:fx),b=(H-h)*(fy==null?.5:fy);return function(u,v){return[a+u*w,b+v*h]}}}
