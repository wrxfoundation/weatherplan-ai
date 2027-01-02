// 기록 장면(src/scenes.mjs)의 움직임: 보이면 한 번 재고, 숫자와 그림이 같은 진행값(--p)을 따라간다. 배경에는 그 날씨가 분다
(function(){
'use strict';
var D=document,R=D.documentElement,$=function(s,r){return(r||D).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s))};
var mm=matchMedia('(prefers-reduced-motion:reduce)'),still=function(){return mm.matches||R.dataset.paper==='ink'};
var S=$$('.sc');if(!S.length)return;
var rnd=function(a,b){return a+Math.random()*(b-a)},ease=function(x){return 1-Math.pow(1-x,3)};
var fmt=function(v,d){return(v<0?'−':'')+Math.abs(v).toFixed(d).replace(/\B(?=(\d{3})+(?!\d))/g,',').replace(/(\.\d*),/g,'$1')};
// 날씨: 장면마다 알갱이를 움직이는 법이 다르다. w,h 는 CSS 픽셀, p 는 진행값, t 는 초, d 는 지난 초
var SKY={
 hot:function(g,w,h,p,t,d,s){if(!s.a)s.a=Array.from({length:46},function(){return{x:rnd(0,w),y:rnd(0,h),r:rnd(.6,2.4),v:rnd(14,46),q:rnd(0,6)}});
  g.lineWidth=1.2;for(var i=0;i<7;i++){var y=h*(.98-i*.075)-((t*16)%(h*.075));g.beginPath();for(var x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x*.017+t*1.7+i)*5*(1+i*.18)+Math.sin(x*.043-t*2.3)*2);g.strokeStyle='rgba(255,214,150,'+(.17*(1-i/7)*p).toFixed(3)+')';g.stroke()}
  g.fillStyle='rgba(255,205,130,.75)';s.a.forEach(function(o){o.y-=o.v*d;o.x+=Math.sin(t+o.q)*8*d;if(o.y<-5){o.y=h+5;o.x=rnd(0,w)}g.globalAlpha=Math.min(1,o.y/h)*.8;g.beginPath();g.arc(o.x,o.y,o.r,0,7);g.fill()});g.globalAlpha=1},
 cold:function(g,w,h,p,t,d,s){if(!s.a){s.a=Array.from({length:130},function(){return{x:rnd(0,w),y:rnd(0,h),r:rnd(.5,2),v:rnd(50,190)}});s.f=[];
    // 네 귀퉁이에서 자라는 서리: 가지마다 길이와 돋는 때를 미리 정해 둔다
    var grow=function(x,y,a,l,at,n){s.f.push([x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,at,n]);if(n<=0)return;for(var i=1;i<4;i++){var q=i/4;grow(x+Math.cos(a)*l*q,y+Math.sin(a)*l*q,a+1.05,l*.42*(1.2-q),at+.1+q*.12,n-1);grow(x+Math.cos(a)*l*q,y+Math.sin(a)*l*q,a-1.05,l*.42*(1.2-q),at+.1+q*.12,n-1)}};
    [[0,0,.2,1.4],[w,0,1.75,3],[0,h,-1.4,-.15],[w,h,3.3,4.5]].forEach(function(c){for(var i=0;i<4;i++)grow(c[0],c[1],c[2]+(c[3]-c[2])*i/3,Math.min(w,h)*rnd(.18,.34),rnd(0,.25),2)})}
  g.lineCap='round';s.f.forEach(function(f){var q=Math.max(0,Math.min(1,(p-f[4])/.45));if(!q)return;g.beginPath();g.moveTo(f[0],f[1]);g.lineTo(f[0]+(f[2]-f[0])*q,f[1]+(f[3]-f[1])*q);g.lineWidth=.6+f[5]*.5;g.strokeStyle='rgba(214,236,255,'+(.22+f[5]*.12)+')';g.stroke()});
  g.fillStyle='#fff';s.a.forEach(function(o){o.x+=o.v*d;o.y+=(12+Math.sin(t*2+o.x*.01)*16)*d;if(o.x>w+5){o.x=-5;o.y=rnd(0,h)}if(o.y>h)o.y=0;g.globalAlpha=.25+o.r*.28;g.beginPath();g.arc(o.x,o.y,o.r,0,7);g.fill()});g.globalAlpha=1},
 rain:function(g,w,h,p,t,d,s){if(!s.a){s.a=Array.from({length:Math.min(230,w/5)},function(){return{x:rnd(0,w*1.1),y:rnd(0,h),l:rnd(12,34),v:rnd(620,1050)}});s.o=[]}
  g.lineWidth=1.1;g.strokeStyle='rgba(215,244,248,.36)';g.beginPath();s.a.forEach(function(o){o.y+=o.v*d;o.x-=o.v*.1*d;if(o.y>h){if(s.o.length<60&&Math.random()<.4)s.o.push([o.x,h*rnd(.86,.99),0]);o.y=-o.l;o.x=rnd(0,w*1.1)}g.moveTo(o.x,o.y);g.lineTo(o.x-o.l*.1,o.y+o.l)});g.stroke();
  s.o=s.o.filter(function(o){o[2]+=d*1.7;if(o[2]>1)return false;g.beginPath();g.ellipse(o[0],o[1],o[2]*22,o[2]*6,0,0,7);g.strokeStyle='rgba(215,244,248,'+(.5*(1-o[2])).toFixed(3)+')';g.stroke();return true})},
 bolt:function(g,w,h,p,t,d,s){ // 구름 속이 은은하게 밝아졌다 어두워진다. 번쩍임은 넣지 않는다
  if(!s.a)s.a=Array.from({length:4},function(){return{x:rnd(.1,.95),y:rnd(.08,.4),q:rnd(0,6),v:rnd(.5,1)}});
  s.a.forEach(function(o){var k=Math.pow(Math.max(0,Math.sin(t*o.v+o.q)),4)*.34,r=w*.24,c=g.createRadialGradient(o.x*w,o.y*h,0,o.x*w,o.y*h,r);c.addColorStop(0,'rgba(214,190,255,'+k.toFixed(3)+')');c.addColorStop(1,'rgba(214,190,255,0)');g.fillStyle=c;g.fillRect(0,0,w,h*.75)})},
 low:function(g,w,h,p,t,d,s){var cx=w>820?w*.73:w*.5,cy=h*(w>820?.6:.79),m=Math.max(w,h)*.62;if(!s.a)s.a=Array.from({length:Math.min(420,w/2.6)},function(){return{r:Math.sqrt(Math.random()),a:rnd(0,6.283),b:rnd(.12,.5)}});
  // 가운데로 갈수록 빨리 돌며 빨려 든다. 북반구라 시계 반대 방향
  g.lineWidth=1.1;s.a.forEach(function(o){var k=.16+.5*p;o.r-=d*.028*(1+p);if(o.r<.13){o.r=1;o.a=rnd(0,6.283)}o.a-=d*k/(o.r+.18);var x=cx+Math.cos(o.a)*o.r*m,y=cy+Math.sin(o.a)*o.r*m*.8,l=.1+.05/o.r;g.beginPath();g.ellipse(cx,cy,o.r*m,o.r*m*.8,0,o.a,o.a+l);g.strokeStyle='rgba(226,240,255,'+(o.b*Math.min(1,(1-o.r)*4)).toFixed(3)+')';g.stroke()})},
 twist:function(g,w,h,p,t,d,s){if(!s.a)s.a=Array.from({length:120},function(){return{x:rnd(0,w),y:rnd(.45,1),r:rnd(.6,2.2),v:rnd(160,460),q:rnd(0,6)}});
  s.a.forEach(function(o){o.x+=o.v*d;if(o.x>w+20){o.x=-20;o.y=rnd(.45,1)}var y=o.y*h+Math.sin(t*3+o.q)*9;g.fillStyle='rgba(240,214,178,.5)';g.fillRect(o.x,y,o.r*7,o.r*.8)});
  // 깔때기: 위로 갈수록 넓어지는 고리를 겹쳐 돌린다. 자리는 이동 거리 막대의 끝
  var b=s.el.getBoundingClientRect(),c=s.cv.getBoundingClientRect(),H=b.height*1.12,x0=b.left-c.left+b.width*p,y0=b.bottom-c.top+4,N=34;g.lineCap='round';
  for(var i=0;i<N;i++){var q=i/N,R=4+Math.pow(q,1.7)*H*.5,x=x0+Math.sin(t*1.5+q*3.4)*H*.05*q+q*H*.1,yy=y0-q*H,a=t*(7-q*4)+i*1.9;g.lineWidth=1+q*2.6;g.strokeStyle='rgba(250,236,222,'+(.62-q*.36).toFixed(3)+')';g.beginPath();g.ellipse(x,yy,R,R*.24,0,a,a+3.7);g.stroke();g.strokeStyle='rgba(60,34,58,.35)';g.beginPath();g.ellipse(x,yy,R*.92,R*.2,0,a+3.9,a+5.9);g.stroke()}
  g.strokeStyle='rgba(246,207,156,.5)';g.lineWidth=1;for(i=0;i<9;i++){var z=(t*1.3+i/9)%1;g.beginPath();g.ellipse(x0,y0,8+z*46,2+z*8,0,i,i+2.2);g.globalAlpha=1-z;g.stroke()}g.globalAlpha=1}};
S.forEach(function(sc){
  var cv=$('canvas',sc),g=cv.getContext('2d'),n=$('[data-n]',sc),ck=$('[data-clock]',sc),at=$$('[data-at]',sc),btn=$('.agn',sc),bg=$('.sbg',sc),f=+sc.dataset.from,to=+sc.dataset.to,dp=+sc.dataset.dp,ms=+sc.dataset.ms||2800,k=sc.dataset.k,p=1,t0=0,last=0,raf=0,vis=false,ran=false,mk=function(){return{cv:cv,el:$('.tw0',sc)}},st=mk(),w=0,h=0,vd=null;
  var name=n.textContent;n.setAttribute('aria-hidden','true');var sr=D.createElement('span');sr.className='sr';sr.textContent=name;n.after(sr);
  function set(v){p=v;sc.style.setProperty('--p',v.toFixed(4));n.textContent=v>=1?name:fmt(f+(to-f)*v,dp);at.forEach(function(e){e.classList.toggle('on',v>=+e.dataset.at-.0005)});if(ck){var m=Math.round(210*v);ck.textContent=1+Math.floor(m/60)+':'+('0'+m%60).slice(-2)}sc.classList.toggle('end',v>=1)}
  function size(){var b=cv.getBoundingClientRect(),q=Math.min(1.5,devicePixelRatio||1);if(!b.width)return;if(Math.abs(b.width-w)>2||Math.abs(b.height-h)>90)st=mk();w=b.width;h=b.height;cv.width=w*q;cv.height=h*q;g.setTransform(q,0,0,q,0,0)}
  function tick(t){raf=0;if(!vis||still())return;var d=Math.min(.05,(t-last)/1000||0);last=t;
    if(p<1&&t0){var x=Math.min(1,(t-t0)/ms);set(k==='bolt'||k==='twist'?x:ease(x))}
    g.clearRect(0,0,w,h);if(w)SKY[k](g,w,h,p,t/1000,d,st);raf=requestAnimationFrame(tick)}
  function go(){t0=performance.now()+260;set(0);last=performance.now();if(!raf)raf=requestAnimationFrame(tick)}
  function film(){ // 영상이 있는 장면만. 데이터 아끼기면 그림 그대로
    if(vd||!bg.dataset.v||(navigator.connection&&navigator.connection.saveData))return;vd=D.createElement('video');vd.className='sbg vd';vd.muted=vd.loop=vd.playsInline=true;vd.setAttribute('aria-hidden','true');vd.tabIndex=-1;vd.src='video/'+bg.dataset.v+'.mp4';vd.addEventListener('playing',function(){vd.classList.add('on')});bg.after(vd)}
  if(still()||!('IntersectionObserver'in window)){at.forEach(function(e){e.classList.add('on')});return}
  new MutationObserver(function(){if(still())set(1)}).observe(R,{attributes:true,attributeFilter:['data-paper']});
  set(0);btn.hidden=false;btn.addEventListener('click',go);size();addEventListener('resize',size);
  new IntersectionObserver(function(l){var e=l[l.length-1];vis=e.isIntersecting;if(vis){size();film();if(vd){var q=vd.play();q&&q.catch(function(){})}if(!ran&&e.intersectionRatio>.4){ran=true;go()}if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}else if(vd)vd.pause()},{threshold:[0,.42]}).observe($('.scf',sc))});
/* 장면 고르기: 지금 보이는 장면을 표시한다 */
$$('.scs').forEach(function(b){var nav=$('.scn',b),as=$$('a',nav),row=$('.scl',b),h=b.classList.contains('h');
  as.forEach(function(a,i){a.addEventListener('click',function(e){var s=$$('.sc',b)[i];e.preventDefault();
    if(h)row.scrollTo({left:s.offsetLeft-row.offsetLeft,behavior:still()?'auto':'smooth'});
    else scrollTo({top:row.getBoundingClientRect().top+scrollY+i*s.offsetHeight-124,behavior:still()?'auto':'smooth'})})});
  var on=-1,mark=function(){var c=$$('.sc',b),i=0;if(h)i=Math.round(row.scrollLeft/(row.clientWidth||1));else{var r=row.getBoundingClientRect();i=Math.floor((innerHeight*.5-r.top)/c[0].offsetHeight)}i=Math.max(0,Math.min(c.length-1,i));if(i===on)return;on=i;as.forEach(function(a,j){j===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});var a=as[i];nav.scrollTo({left:a.offsetLeft-nav.clientWidth/2+a.offsetWidth/2})};
  (h?row:window).addEventListener('scroll',mark,{passive:true});mark()});
})();
