// 사라진 날씨 박물관: 전시실 걷기 · 해 고르기 · 전시품 지우기. 자료는 #mu-d(빌드 때 museum.mjs 가 만듦), 빈 유리장에 적은 글은 이 브라우저(ww-museum)에만 남는다
(function(){
'use strict';
var U=window.WWU,$=U.$,$$=U.$$,el=U.el,store=U.store,box=$('#mu'),raw=$('#mu-d');if(!box||!raw)return;
var D=JSON.parse(raw.textContent),EX=D.ex,N=EX.length,wrap=$('.mu-w',box),hall=$('.mu-hall',box),arts=$$('.mu-a',box),live=$('#mu-live'),real=$$('.mu-i',hall),cur=-1,rm=matchMedia('(prefers-reduced-motion:reduce)');
function still(){return rm.matches||document.documentElement.dataset.paper==='ink'}
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function svg(n,o,t){var e=document.createElementNS('http://www.w3.org/2000/svg',n);for(var k in o)e.setAttribute(k,o[k]);if(t!=null)e.textContent=t;return e}
box.classList.add('on');

/* 사라지게 하기: 한 장에 쌓인 [있을 때 | 없어진 뒤 | 차례] 를 p(남길 몫)에 맞춰 섞는다. 그림판 하나를 돌려 쓰고 결과만 전시마다 옮겨 그린다 */
var SOFT={han:.2,smog:.42,winter:.09,ship:.3,toad:.015,pollock:.01},gl,cv,loc,tex={},order=[];
(function(){cv=document.createElement('canvas');try{gl=cv.getContext('webgl',{alpha:false,preserveDrawingBuffer:true})}catch(e){}if(!gl)return;
 var sh=function(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();
 gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
 gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;uniform sampler2D u;uniform float p,s;void main(){vec2 q=clamp(v,.001,.999);vec3 a=texture2D(u,vec2(q.x,q.y*.4)).rgb,b=texture2D(u,vec2(q.x,.4+q.y*.4)).rgb;float t=texture2D(u,vec2(clamp(q.x*.5,.001,.498),.8+clamp(q.y,.003,.997)*.2)).r,c=p*(1.+2.*s)-s;gl_FragColor=vec4(mix(a,b,smoothstep(c-s,c+s,t)),1.);}'));
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){gl=null;return}gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);var a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 loc={p:gl.getUniformLocation(pr,'p'),s:gl.getUniformLocation(pr,'s')};
 cv.addEventListener('webglcontextlost',function(e){e.preventDefault();gl=null})})();
function texture(id,im){if(tex[id]){gl.bindTexture(gl.TEXTURE_2D,tex[id]);return}
 if(order.length>2){var o=order.shift();gl.deleteTexture(tex[o]);delete tex[o]}order.push(id);
 tex[id]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex[id]);[['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR']].forEach(function(x){gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+x[0]],gl[x[1]])});
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im)}
function paint(i,p){var li=real[i],im=$('img',li),c=$('canvas',li),id=EX[i].id;if(!im.complete||!im.naturalWidth){im.loading='eager';im.addEventListener('load',function(){paint(i,A[i].p)},{once:true});return}
 if(p>=1){c&&c.remove();return}
 var z=Math.min(1280,Math.round(im.clientWidth*Math.min(2,devicePixelRatio||1)));if(!z)return;
 if(!c){c=el('canvas');c.setAttribute('aria-hidden','true');im.after(c)}if(c.width!==z){c.width=c.height=z}var x=c.getContext('2d');
 if(gl&&!gl.isContextLost()){if(cv.width!==z){cv.width=cv.height=z}gl.viewport(0,0,z,z);texture(id,im);gl.uniform1f(loc.p,p);gl.uniform1f(loc.s,SOFT[id]||.05);gl.drawArrays(gl.TRIANGLES,0,3);x.drawImage(cv,0,0)}
 else{x.globalAlpha=1;x.drawImage(im,0,0,1280,1280,0,0,z,z);x.globalAlpha=1-p;x.drawImage(im,0,1280,1280,1280,0,0,z,z)}}
var A=EX.map(function(){return{p:1,raf:0}});
function fade(i,to,ms){var a=A[i],from=a.p,t0=performance.now();cancelAnimationFrame(a.raf);if(!EX[i].tall)return;
 if(still()||!ms){a.p=to;paint(i,to);return}
 (function f(t){var k=clamp((t-t0)/ms,0,1);k=k<.5?2*k*k:1-Math.pow(2-2*k,2)/2;a.p=from+(to-from)*k;paint(i,a.p);if(k<1)a.raf=requestAnimationFrame(f)})(t0)}

/* 값 읽기 */
function read(i,y,v,n){var r=$('.mu-r',arts[i]);r.textContent='';r.appendChild(el('b','',y));if(v)r.appendChild(el('strong','',v));if(n)r.appendChild(el('span','',n))}
var H=EX.map(function(){return{}});
/* 넓이에 비례하는 네모: 왼쪽 아래를 맞춰 겹친다 */
function squares(b,l,say){var M=l[0],Z=150,w=el('div','mu-sq'),s=svg('svg',{viewBox:'-1 -1 '+(Z+2)+' '+(Z+2),'aria-hidden':'true'});l.forEach(function(q){var a=Math.sqrt(q/M)*Z;s.appendChild(svg('rect',{x:0,y:Z-a,width:a,height:a}))});w.appendChild(s);w.appendChild(el('p','',say));b.after(w);return s}
/* 해 단추 */
function steps(i){var e=EX[i],b=$('.mu-steps',arts[i]),now=-1;b.setAttribute('role','group');b.setAttribute('aria-label','해 고르기');var sq=e.st[0][5]&&squares(b,e.st.map(function(q){return q[5]}),'네모의 크기는 '+(e.id==='pollock'?'잡은 양':'넓이')+'에 비례합니다.');
 e.st.forEach(function(s,k){var x=el('button','',s[0]);x.type='button';x.addEventListener('click',function(){go(k,1300)});b.appendChild(x)});
 function go(k,ms){var s=e.st[k];now=k;$$('button',b).forEach(function(x,j){x.setAttribute('aria-pressed',j===k)});read(i,s[0],s[1],s[2]);fade(i,s[3],ms);if(sq)$$('rect',sq).forEach(function(x,j){x.classList.toggle('hot',j===k)});if(e.id==='toad')dots(s[4],ms);if(e.id==='winter')$$('.mu-win p',arts[i]).forEach(function(p,j){p.classList.toggle('hot',j===k)})}
 H[i]={start:function(){go(0,0)}}}
/* 손잡이와 재생 */
function range(i,host,n,name,text,go,pace){var w=el('div','mu-rg'),r=el('input'),b=el('button','btn line mu-play','흘려보내기'),tm=0;r.type='range';r.min=0;r.max=n-1;r.step=1;r.setAttribute('aria-label',name);b.type='button';
 function set(k,ms){r.value=k;r.setAttribute('aria-valuetext',text(+k));go(+k,ms)}
 function stop(){clearTimeout(tm);tm=0;b.textContent='흘려보내기'}
 r.addEventListener('input',function(){stop();set(r.value,160)});
 b.addEventListener('click',function(){if(tm){stop();return}var k=+r.value>=n-1?0:+r.value;b.textContent='멈추기';(function f(){set(k,pace);if(k++>=n-1){stop();return}tm=setTimeout(f,pace)})()});
 w.appendChild(r);w.appendChild(b);host.appendChild(w);return{set:function(k,ms){stop();set(k,ms)},stop:stop}}

/* 한강: 겨울마다의 막대 */
var DAY=864e5;
function when(s,y){var m=+s.slice(0,2);return Date.UTC(m>6?y:y+1,m-1,+s.slice(2,4))}
function md(s){return+s.slice(0,2)+'월 '+ +s.slice(2,4)+'일'}
function strip(host,w,h,n,cw,draw,pick){var s=svg('svg',{viewBox:'0 0 '+w+' '+h,'aria-hidden':'true'});host.appendChild(s);draw(s);
 var down=false,f=function(e){var r=s.getBoundingClientRect();pick(clamp(Math.floor((e.clientX-r.left)/r.width*w/cw),0,n-1))};
 s.addEventListener('pointerdown',function(e){down=true;try{s.setPointerCapture(e.pointerId)}catch(x){}f(e)});s.addEventListener('pointermove',function(e){if(down)f(e)});s.addEventListener('pointerup',function(){down=false});s.addEventListener('pointercancel',function(){down=false});return s}
function key(host,l){var k=el('div','mu-key');l.forEach(function(x){var s=el('span'),i=el('i',x[0]);s.appendChild(i);s.appendChild(document.createTextNode(x[1]));k.appendChild(s)});host.appendChild(k)}
function han(i){var host=$('.mu-strip',arts[i]),n=D.han.length,W=Math.max(300,host.clientWidth||540),R=34,T=180,cw=(W-R)/n,m=[],pin,ctl,y=function(t,yr){return 14+(t-Date.UTC(yr,11,1))/DAY/128*(T-24)};
 var s=strip(host,W,T+20,n,cw,function(s){
  [[12,1,'12월'],[1,1,'1월'],[2,1,'2월'],[3,1,'3월'],[4,1,'4월']].forEach(function(q){var Y=y(Date.UTC(q[0]>6?2001:2002,q[0]-1,1),2001);s.appendChild(svg('line',{x1:0,x2:W,y1:Y,y2:Y}));s.appendChild(svg('text',{x:W-1,y:Y+15,'text-anchor':'end'},q[2]))});
  D.han.forEach(function(d,k){var yr=1906+k,x=k*cw,o=null;if(d==='0')o=svg('circle',{class:'no',cx:x+cw/2,cy:T-8,r:3});else if(d!=='x'){var a=y(when(d.slice(0,4),yr),yr),b=d.length===8?y(when(d.slice(4),yr),yr):a;o=svg('rect',{x:x+.6,y:a,width:cw-1.2,height:Math.max(3,b-a+1),rx:1})}
   if(o)s.appendChild(o);m.push(o)});
  pin=svg('line',{class:'pin',y1:0,y2:T});s.insertBefore(pin,s.firstChild);
  [1906,1940,1970,2000,2024].forEach(function(q,j){s.appendChild(svg('text',{x:clamp((q-1905.5)*cw,0,W-R),y:T+17,'text-anchor':j?j===4?'end':'middle':'start'},q))})},function(k){ctl.set(k,160)});
 key(host,[['','첫 얼음부터 마지막 얼음까지'],['o','얼지 않은 겨울']]);
 function info(k){var d=D.han[k],yr=1906+k;if(d==='0')return['얼지 않음','',0];if(d==='x')return['자료 없음','이 겨울의 날짜는 표에 비어 있습니다.',null];
  if(d.length!==8)return[md(d)+'에 얾','녹은 날은 표에 비어 있습니다.',null];var n=Math.round((when(d.slice(4),yr)-when(d.slice(0,4),yr))/DAY)+1;return[n===1?'하루':n+'일',n===1?md(d)+' 하루만 얼었습니다.':md(d)+'부터 '+md(d.slice(4))+'까지',clamp(n/75,0,1)]}
 ctl=range(i,host,n,'겨울 고르기',function(k){return 1906+k+'년 겨울 '+info(k)[0]},function(k,ms){var q=info(k);read(i,1906+k+'년 겨울',q[0],q[1]);m.forEach(function(o,j){o&&o.classList.toggle('hot',j===k)});pin.setAttribute('x1',(k+.5)*cw);pin.setAttribute('x2',(k+.5)*cw);if(q[2]!=null)fade(i,q[2],ms)},110);
 H[i]={start:function(){ctl.set(0,0)},stop:ctl.stop}}
function sphinx(i){var host=$('.mu-strip',arts[i]),y0=1930,n=96,W=Math.max(300,host.clientWidth||540),T=56,cw=W/n,m=[],pin,ctl;
 strip(host,W,T+20,n,cw,function(s){pin=svg('line',{class:'pin',y1:0,y2:T});s.appendChild(pin);for(var k=0;k<n;k++){var gone=D.melt.indexOf(y0+k)>-1,o=gone?svg('circle',{class:'no',cx:(k+.5)*cw,cy:T/2,r:2.9}):svg('rect',{x:k*cw+.7,y:10,width:cw-1.4,height:T-20,rx:1});s.appendChild(o);m.push(o)}
  [1930,1960,1990,2025].forEach(function(q,j){s.appendChild(svg('text',{x:clamp((q-y0+.5)*cw,0,W),y:T+17,'text-anchor':j?j===3?'end':'middle':'start'},q))})},function(k){ctl.set(k,160)});
 key(host,[['','눈이 남은 해'],['o','다 녹은 해']]);
 var nth=function(y){return D.melt.indexOf(y)+1};
 ctl=range(i,host,n,'해 고르기',function(k){return y0+k+'년 '+(nth(y0+k)?'다 녹음':'눈이 남음')},function(k,ms){var y=y0+k,g=nth(y);read(i,y+'년',g?'다 녹음':'눈이 남음',g?'알려진 열두 번 가운데 '+g+'번째입니다.':'');m.forEach(function(o,j){o.classList.toggle('hot',j===k)});pin.setAttribute('x1',(k+.5)*cw);pin.setAttribute('x2',(k+.5)*cw);fade(i,g?0:1,ms)},150);
 H[i]={start:function(){ctl.set(0,0)},stop:ctl.stop}}
function aral(i){var st=EX[i].st,im=$$('.mu-slab i',real[i]),top=0,at=-1,pos=function(k){return(k%5)*25+'% '+(k>4?100:0)+'%'},ctl,SQ=[-1,4,7,9],sq=squares($('.mu-range',arts[i]),[67499,7146,6990,9668],'큰 네모가 1960년의 넓이입니다. 값이 있는 해에만 칠해집니다.');
 ctl=range(i,$('.mu-range',arts[i]),st.length,'해 고르기',function(k){return st[k][0]+' '+(st[k][1]||'')+' '+(st[k][2]||'')},function(k,ms){read(i,st[k][0]+' 8월',st[k][1],st[k][2]);$$('rect',sq).forEach(function(x,j){x.classList.toggle('hot',j===SQ.indexOf(k))});if(k===at)return;at=k;
  var nx=im[1-top],old=im[top];nx.style.backgroundPosition=pos(k);if(still()||!ms){im[0].style.backgroundPosition=pos(k);im[1].style.transition='none';im[1].style.opacity=0;top=0;return}
  im[1].style.transition='opacity '+Math.min(ms,700)+'ms linear';im[1].style.opacity=top?0:1;top=1-top},900);
 H[i]={start:function(){ctl.set(0,0)},stop:ctl.stop}}
/* 두꺼비 점: 점 하나가 한 마리 */
var dc,dn=1500,dr=0,DO=[];
function dots(n,ms){if(!dc){dc=$('.mu-dots',box);for(var k=0;k<1500;k++)DO.push(k);var s=11;for(k=1499;k>0;k--){s=(s*1103515245+12345)%2147483648;var j=s%(k+1),t=DO[k];DO[k]=DO[j];DO[j]=t}}
 dc.setAttribute('aria-label','점 '+n+'개. 점 하나가 두꺼비 한 마리입니다');var from=dn,t0=performance.now();cancelAnimationFrame(dr);
 var draw=function(v){var x=dc.getContext('2d'),cs=getComputedStyle(box),on=cs.getPropertyValue('--now'),off=cs.getPropertyValue('--mist');x.clearRect(0,0,900,300);DO.forEach(function(q,k){var a=k<v;x.fillStyle=a?on:off;x.beginPath();x.arc(q%75*12+6,Math.floor(q/75)*15+7.5,a&&v<50?5.6:4.2,0,7);x.fill()})};
 if(still()||!ms){dn=n;draw(n);return}(function f(t){var k=clamp((t-t0)/ms,0,1);dn=Math.round(from+(n-from)*(1-Math.pow(1-k,3)));draw(dn);if(k<1)dr=requestAnimationFrame(f)})(t0)}
function winter(i){var h=$('.mu-win',arts[i]),a=Date.UTC(2001,10,15),w=Date.UTC(2002,2,31)-a,pc=function(y,m,d){return(Date.UTC(y,m-1,d)-a)/w*100};
 [['1912~1940',[2001,11,29],[2002,3,18]],['1991~2020',[2001,12,4],[2002,3,1]]].forEach(function(q){var p=el('p'),s=el('span'),b=el('i');p.appendChild(el('span','',q[0]));var x=pc.apply(0,q[1]);b.style.left=x+'%';b.style.width=pc.apply(0,q[2])-x+'%';s.appendChild(b);p.appendChild(s);h.appendChild(p)});
 var p=el('p'),s=el('span');p.appendChild(el('span'));[[2001,12,1,'12월'],[2002,1,1,'1월'],[2002,2,1,'2월'],[2002,3,1,'3월']].forEach(function(q){var t=el('small','',q[3]);t.style.left=pc(q[0],q[1],q[2])+'%';t.style.transform='none';s.appendChild(t)});p.appendChild(s);h.appendChild(p)}

/* 깃발: 줄을 당겨 올린 뒤 바람에 흔들린다 */
function flag(i){var sv=$('.mu-flags',real[i]),tr=$('.tri',sv),sq=$('.sq',sv),fs=$$('input',arts[i]),up=1,raf=0,last=0;
 function wave(t,x,y,w,h,tri){var a=[],b=[],n=14;for(var k=0;k<=n;k++){var u=k/n,o=Math.sin(u*6.2-t*4.4)*.9*u+Math.sin(u*3.1-t*2.7)*.5*u,hh=tri?h*(1-u):h,X=x+w*u*(1-.03*Math.sin(t*3));a.push(X.toFixed(2)+' '+(y+(tri?h*u/2:0)+o).toFixed(2));b.unshift(X.toFixed(2)+' '+(y+(tri?h*u/2:0)+hh+o).toFixed(2))}return'M'+a.join('L')+'L'+b.join('L')+'Z'}
 function draw(t){var d=(1-up)*34;var a=wave(t,55.3,25.4+d,14.5,9,true),b=wave(t+.7,55.3,37+d*.8,12,9,false),g=(Math.sin(t*4.4)*.5).toFixed(3);tr.setAttribute('d',a);sq.setAttribute('d',b);$('.sh1',sv).setAttribute('d',a);$('.sh2',sv).setAttribute('d',b);$('linearGradient',sv).setAttribute('gradientTransform','translate('+g+')')}
 function loop(t){var d=Math.min(.05,(t-last)/1000||0);last=t;if(up<1)up=Math.min(1,up+d/1.1);draw(t/1000);raf=requestAnimationFrame(loop)}
 function set(ms){var w=fs.filter(function(f){return f.name==='mu-wind'&&f.checked})[0],s=fs.filter(function(f){return f.name==='mu-sky'&&f.checked})[0];tr.setAttribute('fill',w.dataset.c);sq.setAttribute('fill',s.dataset.c);var a=w.nextSibling.textContent,b=s.nextSibling.textContent;
  read(i,'이 깃발의 뜻',a+', '+b,'세모는 바람이 불어오는 쪽, 네모는 하늘입니다.');if(ms&&!still())up=0;else{up=1;draw(.4)}}
 fs.forEach(function(f){f.addEventListener('change',function(){set(1)})});
 H[i]={start:function(){set(0);if(!still()&&!raf)raf=requestAnimationFrame(loop)},stop:function(){cancelAnimationFrame(raf);raf=0}};set(0)}

/* 고동: 90초마다 7초 */
function horn(i){var b=$('.mu-blow',arts[i]),bar=$('.mu-beat',arts[i]),pin=$('i',bar),sm=$('.mu-sm',arts[i]),ac,out,t0=0,raf=0,n=-1,on=false;
 function blow(at){var g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.Q.value=2;f.frequency.setValueAtTime(260,at);f.frequency.linearRampToValueAtTime(760,at+.7);f.frequency.setValueAtTime(760,at+6.1);f.frequency.linearRampToValueAtTime(180,at+7);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.5,at+.35);g.gain.setValueAtTime(.5,at+6.2);g.gain.exponentialRampToValueAtTime(.001,at+7.05);
  [[98,'sawtooth',.5],[98.7,'sawtooth',.4],[147.4,'square',.14],[49,'triangle',.7]].forEach(function(q){var o=ac.createOscillator(),v=ac.createGain();o.type=q[1];o.frequency.setValueAtTime(q[0]*.93,at);o.frequency.linearRampToValueAtTime(q[0],at+.5);o.frequency.setValueAtTime(q[0],at+6);o.frequency.linearRampToValueAtTime(q[0]*.62,at+7);v.gain.value=q[2];o.connect(v);v.connect(f);o.start(at);o.stop(at+7.1)});f.connect(g);g.connect(out)}
 function make(){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();var c=ac.createConvolver(),w=ac.createGain(),L=ac.sampleRate*3,B=ac.createBuffer(2,L,ac.sampleRate);for(var h=0;h<2;h++){var d=B.getChannelData(h);for(var k=0;k<L;k++)d[k]=(Math.random()*2-1)*Math.pow(1-k/L,3)}c.buffer=B;w.gain.value=.22;var q=ac.createDynamicsCompressor();q.connect(ac.destination);out.connect(q);out.connect(c);c.connect(w);w.connect(q)}
 function tick(){if(!on)return;var t=ac.currentTime-t0,k=Math.floor(t/90),u=t-k*90;if(k!==n){n=k;blow(t0+k*90+.03)}pin.style.transform='translateX('+(u/90*(bar.clientWidth-3)).toFixed(1)+'px)';sm.textContent=u<7.1?'울리는 중':'다음 고동까지 '+Math.ceil(90-u)+'초';raf=setTimeout(tick,120)}
 function stop(){if(on){on=false;clearTimeout(raf);out.gain.setTargetAtTime(0,ac.currentTime,.08);var a=ac;setTimeout(function(){a.close()},500);ac=null}n=-1;b.setAttribute('aria-pressed','false');b.textContent='고동 울리기';pin.style.transform='';sm.textContent='막대 하나가 90초이고, 진한 곳이 우는 7초입니다.'}
 b.addEventListener('click',function(){if(on){stop();return}try{make()}catch(e){sm.textContent='이 브라우저에서는 소리를 낼 수 없습니다.';return}ac.resume&&ac.resume();on=true;t0=ac.currentTime+.05;b.setAttribute('aria-pressed','true');b.textContent='멈추기';tick()});
 H[i]={start:function(){read(i,'안개가 끼는 동안','90초마다 7초','');stop()},stop:stop}}

var flagAt=EX.findIndex(function(e){return e.id==='flag'});
/* 빈 유리장 */
function mine(i){var w=$('.mu-word',real[i]),f=$('.mu-form',arts[i]),q=$('input',f),x=$('.mu-clear',f);
 function show(t,a){w.textContent=t;w.classList.toggle('in',!!(a&&t));x.hidden=!t;$('img',real[i]).alt=t?'「'+t+'」라는 글이 떠 있는 유리장':'아무것도 들어 있지 않은 유리장. 돌 받침 위에서 바닥의 흰 판만 은은하게 빛난다'}
 f.addEventListener('submit',function(e){e.preventDefault();var t=q.value.trim().slice(0,30);if(!t){q.focus();return}store.set('ww-museum',t);w.classList.remove('in');void w.offsetWidth;show(t,1);q.blur();live.textContent='유리장에 넣었습니다';var r=wrap.getBoundingClientRect();if(r.top<60)scrollBy({top:r.top-70,behavior:still()?'auto':'smooth'})});
 x.addEventListener('click',function(){store.set('ww-museum','');q.value='';show('');q.focus()});var t=(store.get('ww-museum')||'').slice(0,30);q.value=t;show(t);H[i]={}}

function make(i){var e=EX[i];if(H[i].made)return;if(e.id==='han')han(i);else if(e.id==='sphinx')sphinx(i);else if(e.id==='aral')aral(i);else if(e.id==='flag')flag(i);else if(e.id==='horn')horn(i);else if(e.id==='mine')mine(i);else{if(e.id==='winter')winter(i);steps(i)}H[i].made=1}
make(flagAt);make(N-1);

/* 전시실 걷기: 앞뒤에 두 개씩 더 놓아 끝에서 처음으로 이어진다 */
var PAD=2;function twin(i){var c=real[i].cloneNode(true);c.setAttribute('aria-hidden','true');c.classList.add('twin');$$('canvas',c).forEach(function(x){x.remove()});$$('img',c).forEach(function(m){m.alt='';m.loading='lazy'});return c}
[twin(N-2),twin(N-1)].forEach(function(c){hall.insertBefore(c,real[0])});[twin(0),twin(1)].forEach(function(c){hall.appendChild(c)});
var all=$$('.mu-i',hall);
function step(){return all[1].offsetLeft-all[0].offsetLeft}
function to(k,smooth){hall.scrollTo({left:k*step(),behavior:smooth&&!still()?'smooth':'instant'})}
function open(i,mv){if(i===cur)return;var o=cur;cur=i;if(o>-1){H[o].stop&&H[o].stop();setTimeout(function(){if(cur!==o&&H[o].start&&EX[o].id!=='flag'){H[o].start();H[o].stop&&H[o].stop()}},500)}
 arts.forEach(function(a,k){a.classList.toggle('cur',k===i);a.classList.toggle('mv',!!mv&&k===i)});$$('.mu-map a',box).forEach(function(a){+a.dataset.i===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});
 make(i);if(H[i].start)H[i].start();if(mv){live.textContent=(i+1)+'번째 전시, '+EX[i].t;try{history.replaceState(null,'','#mu-'+EX[i].id)}catch(e){}}}
var idle=0,drag=null,aim=-1;
function settle(){if(drag)return;var k=Math.round(hall.scrollLeft/step()),i=((k-PAD)%N+N)%N;if(k<PAD||k>=N+PAD)to(i+PAD);aim=-1;open(i,true)}
hall.addEventListener('scroll',function(){clearTimeout(idle);idle=setTimeout(settle,110)},{passive:true});
function walk(d){var k=(aim>-1?aim:Math.round(hall.scrollLeft/step()))+d;aim=clamp(k,0,all.length-1);to(aim,true)}
function visit(i){aim=-1;to(i+PAD,Math.abs(i-cur)<3);if(Math.abs(i-cur)>=3)open(i,true);var r=wrap.getBoundingClientRect();if(r.top<56||r.bottom>innerHeight)scrollBy({top:r.top-70,behavior:still()?'auto':'smooth'})}
var pv=$('.mu-go.prev',box),nx=$('.mu-go.next',box);pv.hidden=nx.hidden=false;pv.addEventListener('click',function(){walk(-1)});nx.addEventListener('click',function(){walk(1)});
hall.addEventListener('keydown',function(e){var d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();walk(d)}});
/* 쥐로 끌기. 옆에 보이는 유리장을 누르면 그 앞으로 간다 */
hall.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button)return;drag={x:e.clientX,l:hall.scrollLeft,m:0}});
addEventListener('pointermove',function(e){if(!drag)return;var d=e.clientX-drag.x;if(Math.abs(d)>4){drag.m=1;box.classList.add('drag')}if(drag.m)hall.scrollLeft=drag.l-d});
addEventListener('pointerup',function(e){if(!drag)return;var g=drag,s=step(),d=e.clientX-g.x;drag=null;
 if(g.m){var k=Math.round(g.l/s);if(Math.abs(d)>s*.14)k-=Math.sign(d)*Math.max(1,Math.round(Math.abs(d)/s));aim=clamp(k,0,all.length-1);to(aim,true);setTimeout(function(){box.classList.remove('drag')},still()?0:450)}
 else{var r=hall.getBoundingClientRect(),o=Math.round((e.clientX-r.left-r.width/2)/s);if(o)walk(o)}});
$$('.mu-map a',box).forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();visit(+a.dataset.i)})});
function hash(){var h=location.hash.slice(4),i=EX.findIndex(function(e){return e.id===h});return location.hash.slice(0,4)==='#mu-'&&i>-1?i:0}
addEventListener('hashchange',function(){visit(hash())});
var W=all[0].offsetWidth;function fit(){var w=all[0].offsetWidth;if(!w||w===W)return;W=w;aim=-1;to(cur+PAD);if(A[cur].p<1)paint(cur,A[cur].p)}
window.ResizeObserver?new ResizeObserver(fit).observe(all[0]):addEventListener('resize',fit);
open(hash());to(cur+PAD);if(location.hash)scrollTo({top:0,behavior:'instant'});
})();
