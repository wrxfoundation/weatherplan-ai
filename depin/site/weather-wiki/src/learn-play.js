// 날씨 놀이터(유아): 해 · 비구름 · 바람 · 추위를 켜고 끄는 그림판, 챙길 물건 고르기, 소리 맞히기. 점수와 시간이 없고 아무것도 밖으로 보내지 않는다
(function(){
var R=document.getElementById('lnp');if(!R||!window.WWU)return;
var $=WWU.$,$$=WWU.$$,jo=WWU.jo,ink=document.documentElement.dataset.paper==='ink',still=ink||matchMedia('(prefers-reduced-motion:reduce)').matches;
var D=JSON.parse($('#lnp-d').textContent),SN=D.snd;
// ── 소리: 처음 누를 때 받아 오고, 이어지는 소리는 앞뒤의 빈틈을 뺀 자리에서 되풀이한다
var ac,buf={},on=WWU.store.get('ww-learn-snd')!=='off',live={};
function ctx(){if(!ac){var A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A}if(ac.state==='suspended')ac.resume();return ac}
function load(k){if(!SN||!SN[k])return Promise.reject();return buf[k]||(buf[k]=fetch(SN[k][0]).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){return new Promise(function(y,n){ctx().decodeAudioData(b,y,n)})}))}
function loop(k,v){if(!SN||!SN[k])return;var l=live[k];if(!on)v=0;
 if(!l){if(!v||!ctx())return;l=live[k]={g:ac.createGain(),v:v};l.g.gain.value=0;l.g.connect(ac.destination);load(k).then(function(b){var s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.1;s.loopEnd=.1+SN[k][1];s.connect(l.g);s.start(0,.1);l.g.gain.setTargetAtTime(l.v,ac.currentTime,.5)}).catch(function(){delete live[k]});return}
 l.v=v;l.g.gain.setTargetAtTime(v,ac.currentTime,.5)}
function hush(){for(var k in live)loop(k,0);if(one){try{one.stop()}catch(e){}one=null}}
var one=null,oneN=0;function once(k,sec,end){hush();var n=++oneN;if(!ctx())return;load(k).then(function(b){if(n!==oneN)return;var s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime;s.buffer=b;s.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.15);g.gain.setValueAtTime(1,t+sec-.7);g.gain.linearRampToValueAtTime(0,t+sec);s.start(t,.1,sec);s.onended=function(){if(one===s){one=null;end&&end()}};one=s}).catch(function(){WWU.toast('소리를 받아 오지 못했어요')})}
document.addEventListener('visibilitychange',function(){if(ac)document.hidden?ac.suspend():ac.resume()});
// ── 말로 읽기: 기기 안에 있는 한국어 목소리가 있을 때만
var vo=null,say=false;function voices(){try{vo=speechSynthesis.getVoices().filter(function(v){return v.localService&&/^ko/i.test(v.lang)})[0]||null}catch(e){}$$('.ln-vo',R).forEach(function(b){b.hidden=!vo})}
if(window.speechSynthesis){voices();speechSynthesis.addEventListener&&speechSynthesis.addEventListener('voiceschanged',voices)}
function speak(t){if(!say||!vo)return;try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.voice=vo;u.lang='ko-KR';u.rate=.9;speechSynthesis.speak(u)}catch(e){}}
// ── 하나. 날씨 만들기
var S=$('.ln-sc',R),cv=$('canvas',S),g=cv.getContext('2d'),IM={},W=1600,H=1200,cw=0,ch=0,k=1,top=0;
var want={sun:1,cloud:0,wind:0,cold:0},now={sun:still?1:0,cloud:0,wind:0,cold:0},sn=0,wet=0,ang=0,spin=0,seen=still,tick=0,last=0,run=false,dust=[],rip=[],lv=[];
var PIN=[.6405*W,.8472*H,.0336*W],SKY=[[0,590],[55,600],[75,520],[140,500],[240,490],[330,465],[430,480],[520,560],[575,640],[590,700],[700,672],[770,712],[880,688],[1000,706],[1160,676],[1360,628],[1480,655],[1600,664]];
function rnd(a,b){return a+Math.random()*(b-a)}
for(var i=0;i<260;i++)dust.push({x:Math.random(),y:Math.random(),z:rnd(.45,1),p:Math.random()*6.3});
for(i=0;i<16;i++)lv.push({x:Math.random(),y:Math.random(),z:rnd(.6,1),p:Math.random()*6.3});
function size(){var r=S.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);cw=Math.round(r.width*d);ch=Math.round(r.height*d);cv.width=cw;cv.height=ch;k=cw/W;top=H-ch/k;draw()}
function mix(a,b,t){return a+(b-a)*t}
function step(dt){var q=Math.min(1,dt*1.6);for(var n in want)now[n]=mix(now[n],want[n],q);
 var c=want.cloud,f=want.cold;
 if(c&&f)sn+=dt*.13;else if(!f)sn-=dt*(want.sun?.16:c?.12:.05);
 if(c&&!f)wet+=dt*.22;else if(!f)wet-=dt*((want.sun?.075:.02)+(want.wind?.045:0));
 if(!f&&sn>0&&!c&&want.sun)wet+=dt*.16;
 sn=Math.max(0,Math.min(1,sn));wet=Math.max(0,Math.min(1,wet));
 spin=mix(spin,now.wind*9,Math.min(1,dt*1.4));ang+=spin*dt;tick+=dt;
 var v=.55+.1*now.wind,sl=now.wind*.55;
 dust.forEach(function(p){if(f){p.y+=dt*.16*p.z;p.x+=dt*(.02*Math.sin(tick*1.3+p.p)+now.wind*.34*p.z)}else{p.y+=dt*2.1*v*p.z;p.x+=dt*2.1*v*p.z*sl*.55}if(p.y>1){p.y-=1;p.x=Math.random()}if(p.x>1)p.x-=1});
 lv.forEach(function(p){p.x+=dt*(.24+.14*p.z);p.y+=dt*.05*Math.sin(tick*2+p.p);if(p.x>1.1){p.x=-.1;p.y=Math.random()}});
 rip=rip.filter(function(r){r.t+=dt;return r.t<1.1});
 if(c&&!f&&wet>.3&&Math.random()<dt*4)rip.push({x:rnd(540,760),y:rnd(1115,1160),t:0,s:.5})}
function img(n){return IM[n]&&IM[n].ok?IM[n]:null}
function full(n,a){var m=img(n);if(!m||a<=.003)return;g.globalAlpha=a;g.drawImage(m,0,0,W,H);g.globalAlpha=1}
// 비를 내리는 구름은 해가 없을수록 어둡다
function gray(n){var m=img(n),c,x;if(!m)return null;if(m.g)return m.g;c=m.g=document.createElement('canvas');c.width=m.naturalWidth;c.height=m.naturalHeight;x=c.getContext('2d');x.drawImage(m,0,0);x.globalCompositeOperation='source-atop';x.globalAlpha=.62;x.fillStyle='#7f90a6';x.fillRect(0,0,c.width,c.height);return c}
function cloud(n,x,y,w,a){var m=img(n),d;if(!m||a<.01)return;g.globalAlpha=a;g.drawImage(m,x-w/2,y,w,w*m.naturalHeight/m.naturalWidth);d=(1-now.sun*.75)*(now.cold>.5?.55:1);g.globalAlpha=a*d;g.drawImage(gray(n),x-w/2,y,w,w*m.naturalHeight/m.naturalWidth);g.globalAlpha=1}
// 무지개: 바깥이 빨강이고, 땅에 가까울수록 옅어진다
var BW;function bow(a){if(a<.01)return;var x,q,C=['rgba(214,70,60,0)','#d6463c','#ec8a38','#f2cd48','#5fb166','#4690d2','#5560b4','#8a5bb0','rgba(138,91,176,0)'],r1=600,r0=482;
 if(!BW){BW=document.createElement('canvas');BW.width=W;BW.height=800;x=BW.getContext('2d');x.beginPath();x.moveTo(0,0);SKY.forEach(function(p){x.lineTo(p[0],p[1])});x.lineTo(W,0);x.closePath();x.clip();q=x.createRadialGradient(1040,985,r0,1040,985,r1);C.forEach(function(c,i){q.addColorStop(1-i/8,c)});x.fillStyle=q;x.beginPath();x.arc(1040,985,r1,0,6.3);x.arc(1040,985,r0,0,6.3,true);x.fill();x.globalCompositeOperation='destination-in';q=x.createLinearGradient(0,520,0,705);q.addColorStop(0,'#000');q.addColorStop(1,'rgba(0,0,0,.08)');x.fillStyle=q;x.fillRect(0,0,W,800)}
 g.globalCompositeOperation='multiply';g.globalAlpha=a*.8;g.drawImage(BW,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1}
function draw(){if(!cw)return;g.setTransform(k,0,0,k,0,-top*k);g.clearRect(0,top,W,H-top);
 full('clear',1);full('rain',Math.min(1,wet*1.5)*(1-sn));full('snow',sn);
 var m=img('pin');if(m){g.save();g.translate(PIN[0],PIN[1]);g.rotate(ang);g.drawImage(m,-PIN[2],-PIN[2],PIN[2]*2,PIN[2]*2);g.restore()}
 var c=now.cloud,s=now.sun,both=c*s;
 if(c>.01){g.globalCompositeOperation='multiply';g.globalAlpha=c*(1-.55*s);g.fillStyle=now.cold>.5?'#c9d6e6':'#a9b9ca';g.fillRect(0,top,W,H-top);g.globalCompositeOperation='source-over';g.globalAlpha=1}
 if(now.cold>.01){g.globalCompositeOperation='multiply';g.globalAlpha=now.cold*.5;g.fillStyle='#d3e3f4';g.fillRect(0,top,W,H-top);g.globalCompositeOperation='source-over';g.globalAlpha=1}
 if(s>.01){g.globalCompositeOperation='soft-light';g.globalAlpha=s*.5;g.fillStyle='#ffdf9a';g.fillRect(0,top,W,H-top);g.globalCompositeOperation='source-over';g.globalAlpha=1}
 if(!now.cold||now.cold<.5)bow(Math.max(0,both*1.6-.6)*(1-now.cold*2));
 m=img('sun');if(m&&s>.01){var sy=top+190+(1-s)*260,sx=820-both*1150;g.save();g.translate(sx,sy);g.rotate(still?0:tick*.12);g.globalAlpha=Math.min(1,s*1.4)*(1-both);g.drawImage(m,-150,-129,300,258);g.restore();g.globalAlpha=1}
 if(c>.01){var d=still?0:Math.sin(tick*.25)*18,o=(1-c)*420,y=top;cloud('puff',180-o+d,y+40,380,c);cloud('cloud',520-o+d*1.4,y+60,880,c);cloud('cloud',1180+o-d,y+20,980,c);cloud('puff',1500+o+d,y+150,360,c)}
 // 비와 눈
 if(c>.05){var f=now.cold>.5,sl=now.wind*.55,hh=H-top,y0=top+250,span=H-y0;g.lineCap='round';
  if(f){g.fillStyle='#fff';dust.forEach(function(p,i){if(i/dust.length>c)return;var r=3.5+6*p.z;g.globalAlpha=.95;g.beginPath();g.arc(p.x*W,y0+p.y*span,r,0,6.3);g.fill();g.globalAlpha=.35;g.strokeStyle='#7f9cba';g.lineWidth=1;g.stroke()})}
  else{g.strokeStyle='#5f86ad';dust.forEach(function(p,i){if(i/dust.length>c*.8)return;var l=26+34*p.z,x=p.x*W,y=y0+p.y*span;g.globalAlpha=.3+.4*p.z;g.lineWidth=2+1.6*p.z;g.beginPath();g.moveTo(x,y);g.lineTo(x-l*sl,y-l);g.stroke()})}g.globalAlpha=1}
 if(now.wind>.05){lv.forEach(function(p,i){if(still&&i%2)return;g.save();g.translate(p.x*W,mix(620,1120,p.y));g.rotate(p.p+p.x*9);g.globalAlpha=now.wind*.95;g.fillStyle=sn>.5?'#b98a55':i%3?'#7ea54b':'#d79a3c';g.beginPath();g.moveTo(-13*p.z,0);g.quadraticCurveTo(0,-9*p.z,13*p.z,0);g.quadraticCurveTo(0,9*p.z,-13*p.z,0);g.fill();g.restore()});
  g.strokeStyle='#fff';g.lineWidth=5;g.lineCap='round';for(var i=0;i<3;i++){var t=still?.4:(tick*.35+i*.37)%1,x=-300+t*2000,y=[560,770,950][i];g.globalAlpha=now.wind*.75*Math.sin(t*Math.PI);g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+120,y-26,x+210,y+22,x+320,y-4);g.stroke()}g.globalAlpha=1}
 rip.forEach(function(r){var t=r.t/1.1;g.globalAlpha=(1-t)*.9;g.strokeStyle=r.w||'#fff';g.lineWidth=4*(1-t)+1;g.beginPath();g.ellipse(r.x,r.y,(20+90*t)*r.s,(8+32*t)*r.s,0,0,6.3);g.stroke()});g.globalAlpha=1;}
function loopF(t){if(!run)return;var dt=Math.min(.05,(t-last)/1000||0);last=t;step(dt);draw();judge();requestAnimationFrame(loopF)}
function play(v){v=v&&!still&&!document.hidden;if(v===run)return;run=v;if(v){last=performance.now();requestAnimationFrame(loopF)}}
['clear','rain','snow'].forEach(function(n){pic(n,'img/ln-play-'+n+'-'+(S.clientWidth*(window.devicePixelRatio||1)>900?1600:800)+'.webp')});['sun','puff','cloud','pin'].forEach(function(n){pic(n,'img/ln-'+n+'.webp')});
function pic(n,u){var m=IM[n]=new Image;m.onload=function(){m.ok=1;if(n==='clear')S.classList.add('on');draw()};m.src=u}
var TX=D.say;
function key(){var w=want,a=(w.sun?'s':'')+(w.cloud?'c':'')+(w.wind?'w':'')+(w.cold?'f':'');
 if(!w.cloud&&!w.cold&&sn>.25)return w.sun?'melt':'thaw';if(!w.cloud&&!w.cold&&w.sun&&wet>.25)return'dry';if(!w.cloud&&w.cold&&sn>.25)return'keep';return a||'none'}
var shown='';function tell(q){var x=key();if(x===shown)return;shown=x;var t=TX[x]||TX.none;$('.ln-big',R).textContent=t[0];$('.ln-gr',R).textContent=t[1];if(q!==0)speak(t[0])}
function sound(){loop('rain',want.cloud&&!want.cold?.8:0);loop('wind',want.wind?(want.cloud&&want.cold?.9:.55):0)}
var got={};function judge(){tell();var w=want;if(w.cloud&&w.cold&&sn>.92)ok('pile');if(w.cloud&&w.sun&&!w.cold&&now.cloud*now.sun>.85)ok('bow');if(got.pile&&sn<=0&&!w.cold)ok('melt');if(wet>.9)got.wet=1;if(got.wet&&wet<=0&&!w.cloud)ok('dry')}
function ok(n){if(got[n]===2)return;got[n]=2;var b=$('[data-q="'+n+'"]',R);if(!b)return;b.classList.add('ok');$('span',b).textContent='해냈어요';if(!still)WWU.anim&&b.animate&&b.animate([{scale:1},{scale:1.05},{scale:1}],{duration:420,easing:'cubic-bezier(.16,1,.3,1)'})}
function set(n,v){want[n]=v?1:0;$$('.ln-k button',R).forEach(function(b){b.setAttribute('aria-pressed',want[b.dataset.k]?'true':'false')});
 if(still){for(var i=0;i<1400;i++)step(.02);rip=[];ang=want.wind?.5:0;draw();judge()}tell();sound()}
$$('.ln-k button',R).forEach(function(b){b.addEventListener('click',function(){ctx();set(b.dataset.k,!want[b.dataset.k])})});
// 그림을 눌러도 반응한다
S.addEventListener('pointerdown',function(e){var r=S.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=top+(e.clientY-r.top)/r.height*(H-top),w='',d=Math.hypot(x-PIN[0],y-PIN[1]);
 if(d<110){spin+=16;if(still){ang+=.6}w=D.tap.pin}else if(x>440&&x<800&&y>1080&&y<1190&&wet>.3&&sn<.5){rip.push({x:x,y:y,t:0,s:1.5});rip.push({x:x,y:y,t:-.2+.2,s:.8});w=D.tap.puddle}
 else if(x>60&&x<590&&y>470&&y<960){w=sn>.5?D.tap.bare:D.tap.tree}else if(x>1360&&y>870&&y<1020)w=D.tap.wash;else if(x>1080&&x<1510&&y>730&&y<980)w=sn>.5?D.tap.roof:D.tap.house;else if(y>1000){rip.push({x:x,y:y,t:0,s:.8,w:sn>.5?'#9db8d3':'#fff'});w=sn>.5?D.tap.snow:''}
 else if(y<460&&want.cloud)w=D.tap.cloud;else if(want.sun&&!want.cloud&&Math.hypot(x-820,y-top-190)<160)w=D.tap.sun;
 if(w){$('.ln-big',R).textContent=w;shown='';clearTimeout(S.t);S.t=setTimeout(function(){tell(0)},2600);speak(w);var K=key();shown=K}draw()});
var sb=$('.ln-so',R);if(sb){if(!SN)sb.hidden=true;var sl=function(){sb.setAttribute('aria-pressed',on?'true':'false');$('span',sb).textContent=on?'소리 켜짐':'소리 꺼짐'};sl();sb.addEventListener('click',function(){on=!on;WWU.store.set('ww-learn-snd',on?'on':'off');sl();if(on){ctx();sound()}else hush()})}
var vb=$('.ln-vo',R);vb&&vb.addEventListener('click',function(){say=!say;vb.setAttribute('aria-pressed',say?'true':'false');if(say)speak($('.ln-big',R).textContent);else try{speechSynthesis.cancel()}catch(e){}});
$('.ln-on',R).hidden=false;tell(0);size();addEventListener('resize',size);
if(window.IntersectionObserver)new IntersectionObserver(function(e){var v=e[e.length-1].isIntersecting;play(v);if(!v){loop('rain',0);loop('wind',0)}else if(ac)sound()},{threshold:.05}).observe(S);else play(true);
document.addEventListener('visibilitychange',function(){var r=S.getBoundingClientRect();play(r.bottom>0&&r.top<innerHeight)});
// ── 둘. 무엇을 챙길까요
var P=$('.ln-pk',R),T=D.pack,it=D.item,cur=0,bag=[];
function pack(i,q){cur=i;bag=[];var t=T[i];$$('.ln-pt button',P).forEach(function(b,j){b.setAttribute('aria-pressed',j===i?'true':'false')});P.dataset.w=t.k;$('.ln-pq',P).textContent=t.q;$('.ln-pa',P).textContent='물건을 눌러 보세요.';$('.ln-bag',P).innerHTML=t.y.map(function(){return'<i></i>'}).join('');$$('.ln-it button',P).forEach(function(b){b.disabled=false;b.classList.remove('in')});$('.ln-nx',P).hidden=true;if(q)speak(t.q)}
$$('.ln-it button',P).forEach(function(b){b.addEventListener('click',function(){var n=b.dataset.i,t=T[cur],o=it[n],y=t.y.indexOf(n)>=0,a=$('.ln-pa',P),s;
 if(y){bag.push(n);b.disabled=true;b.classList.add('in');var h=$$('.ln-bag i',P)[bag.length-1];h.innerHTML='<img src="img/ln-'+n+'.webp" alt="'+o[0]+'">';if(!still&&h.animate)h.animate([{opacity:0,transform:'translateY(-18px) scale(.8)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.16,1,.3,1)'});s=t.w[n];if(bag.length===t.y.length){s+=' '+t.e;$('.ln-nx',P).hidden=false}}
 else s=o[1];a.textContent=s;speak(s)})});
$$('.ln-pt button',P).forEach(function(b,i){b.addEventListener('click',function(){pack(i,1)})});$('.ln-nx',P).addEventListener('click',function(){pack((cur+1)%T.length,1);$$('.ln-pt button',P)[cur].focus({preventScroll:true})});pack(0);P.hidden=false;
// ── 셋. 무슨 소리일까요
var Q=$('.ln-hq',R);if(Q&&SN){var ks=D.ear.map(function(x){return x[0]}),ans='',prev='',nx=$('.ln-hb',Q),sy=$('.ln-ha',Q);
 var ask=function(){do{ans=ks[Math.floor(Math.random()*ks.length)]}while(ans===prev);prev=ans;hear()};
 var hear=function(){$$('.ln-hg button',Q).forEach(function(b){b.classList.remove('ok','no')});nx.classList.add('go');$('span',nx).textContent='듣는 중';sy.textContent='어떤 그림에서 나는 소리일까요?';once(ans,7,function(){nx.classList.remove('go');$('span',nx).textContent='다시 듣기'})};
 nx.addEventListener('click',function(){ctx();ans?hear():ask()});
 $$('.ln-hg button',Q).forEach(function(b){b.addEventListener('click',function(){ctx();var x=D.ear.filter(function(e){return e[0]===b.dataset.e})[0];if(!ans){sy.textContent=x[1]+' 소리예요. '+x[3];speak(sy.textContent);once(x[0],6);return}
  if(x[0]===ans){b.classList.add('ok');sy.textContent='맞아요, '+x[1]+' 소리예요. '+x[3];speak(sy.textContent);ans='';$('span',nx).textContent='다음 소리'}else{b.classList.add('no');sy.textContent=x[2];speak(sy.textContent)}})});
 Q.hidden=false}
})();
