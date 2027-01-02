/* 날씨 소리 엔진: 소리 듣기(sound.js)와 루프 스튜디오(loop.js)가 함께 쓴다. 소리 길이와 뿌리음은 window.SNDD (src/sound-data.mjs) */
(function(W){'use strict';
var AC=W.AudioContext||W.webkitAudioContext,OA=W.OfflineAudioContext||W.webkitOfflineAudioContext,S=W.SND={b:{},off:{}},D=W.SNDD,ctx=null,wait={},SR=44100;
S.ok=!!(AC&&OA);
S.ctx=function(){
 if(!ctx){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}ctx=new AC({latencyHint:'interactive'})}
 if(ctx.state!=='running')ctx.resume();return ctx};
// 소리 파일 하나를 받아 푼다. 한 방 소리는 앞의 빈틈(파일 꼴마다 다름)을 재어 둔다
S.load=function(n){return wait[n]||(wait[n]=fetch('snd/'+n+'.mp3').then(function(r){if(!r.ok)throw Error(n);return r.arrayBuffer()}).then(function(a){
 return new Promise(function(y,f){var p=new OA(2,1,SR).decodeAudioData(a,y,f);if(p&&p.catch)p.catch(f)})}).then(function(b){
 if(n.slice(0,2)==='i-'){var d=b.getChannelData(0),m=0,i;for(i=0;i<d.length;i++)if(Math.abs(d[i])>m)m=Math.abs(d[i]);for(i=0;i<d.length&&Math.abs(d[i])<m*.02;i++);S.off[n]=Math.max(0,i-20)/b.sampleRate}
 return S.b[n]=b}).catch(function(e){delete wait[n];throw e}))};
S.all=function(a){return Promise.all(a.map(S.load))};
// 이음: 파일은 [앞 0.1초][본문][뒤 0.2초] 로 둥글게 이어져 있어 어디서 돌아도 끊기지 않는다
S.loop=function(c,n,len){var s=c.createBufferSource();s.buffer=S.b[n];s.loop=true;s.loopStart=.1;s.loopEnd=.1+len;return s};
if(!D||!D.inst)return;

/* ---------- 여기부터 루프 스튜디오 ---------- */
var I=D.inst,CL=D.clip,T=S.T=['k','s','h','x','b','l','p'];
S.SC={major:['맑음',[0,2,4,5,7,9,11],[0,1,2,4,5],[0,3,4,5,1]],minor:['흐림',[0,2,3,5,7,8,10],[0,2,3,4,6],[0,5,2,6,3]],dusk:['노을',[0,2,3,5,7,8,10],[0,1,2,4,5],[0,5,3,4,6]],sand:['모래',[0,1,4,5,7,8,10],[0,1,2,3,4,5,6],[0,1,3,6]],drift:['오로라',[0,2,4,6,7,9,11],[0,1,2,3,4],[0,1,5,4]]};
var NM=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
S.chord=function(s,b){var m=S.SC[s.sc][1],d=s.ch[b],f=function(k){return m[(d+k)%7]+12*Math.floor((d+k)/7)};return[f(0),f(2),f(4)]};
S.chordName=function(s,b){var c=S.chord(s,b),t=c[1]-c[0],f=c[2]-c[0];return NM[(c[0]+s.key+120)%12]+(t<4?f<7?'dim':'m':f>7?'aug':'')};
// 가락 여덟 줄의 음높이(아래부터). 음계에서 고른 음만 쓰므로 서로 부딪히지 않는다
S.row=function(s,r){var a=S.SC[s.sc],p=a[2];return 60+s.key+a[1][p[r%p.length]]+12*Math.floor(r/p.length)};
S.bass=function(s,b,r){var c=S.chord(s,b),x=36+s.key+(r===0?c[0]:r===1?c[1]:r===2?c[2]:c[0]+12);return x>50?x-12:x};
// 화음 소리의 바로 반음 위는 피한다
S.avoid=function(s,b,r){var y=S.row(s,r);return S.chord(s,b).some(function(c){return((y-s.key-c)%12+12)%12===1})};
S.sec=function(s){return 240/s.bpm}; // 한 마디
S.files=function(s){var f=['i-room'];T.forEach(function(t){I[s.kit[t]][2].forEach(function(a){f.push('i-'+a[0])})});s.bg.forEach(function(b){if(b[0])f.push(b[0])});return f};
var G0={k:.95,s:.5,h:.26,x:.34,b:.5,l:.36,p:.3,bg:1.15},SEND={k:[.03,0],s:[.16,0],h:[.07,0],x:[.22,.16],b:[.03,0],l:[.3,.26],p:[.28,0],bg:[0,0]},TRIM={icedrum:1,ember:1.5,spark:1.5,chirp:.8,spray:2.1,drip:1.25,bead:1.15,croak:.9,pew:.85,foghorn:.6,lakebass:1.05,bell:.62,tube:.85,marimba:1,wires:.85,pines:1};
S.cut=function(x){return 320*Math.pow(56,x)};
S.graph=function(c,s){
 var g={c:c,bus:{},bg:[]},G=function(v){var n=c.createGain();n.gain.value=v;return n},mix=G(1),lp=c.createBiquadFilter(),cmp=c.createDynamicsCompressor(),sh=c.createWaveShaper(),out=g.out=G(1);
 lp.type='lowpass';lp.Q.value=.6;cmp.threshold.value=-16;cmp.knee.value=10;cmp.ratio.value=2.6;cmp.attack.value=.012;cmp.release.value=.18;
 var n=1025,cv=new Float32Array(n);for(var i=0;i<n;i++){var x=(i/(n-1)*2-1)*1.25,a=Math.abs(x);cv[i]=a<.7?x:(x<0?-1:1)*(.7+.27*Math.tanh((a-.7)/.27))}sh.curve=cv;
 var pre=G(.8);mix.connect(lp);lp.connect(cmp);cmp.connect(pre);pre.connect(sh);sh.connect(out);out.connect(c.destination);
 var ri=G(1),cn=c.createConvolver(),ro=G(1),di=G(1),dl=c.createDelay(2),fb=G(.36),df=c.createBiquadFilter(),dout=G(1);
 cn.normalize=true;cn.buffer=S.b['i-room'];ri.connect(cn);cn.connect(ro);ro.connect(mix);df.type='lowpass';df.frequency.value=2600;di.connect(dl);dl.connect(df);df.connect(fb);fb.connect(dl);df.connect(dout);dout.connect(mix);
 var duck=G(1);duck.connect(mix);
 T.concat('bg').forEach(function(t){var b=G(0);b.connect(t==='p'||t==='bg'||t==='b'?duck:mix);if(SEND[t][0]){var q=G(SEND[t][0]);b.connect(q);q.connect(ri)}if(SEND[t][1]){q=G(SEND[t][1]);b.connect(q);q.connect(di)}g.bus[t]=b});
 g.set=function(s,t){var h=t==null?c.currentTime:t,p=function(a,v){if(t===0)a.value=v;else a.setTargetAtTime(v,h,.03)};
  p(lp.frequency,S.cut(s.wx));p(ro.gain,.15+2.6*s.wy*s.wy);p(dout.gain,.1+1.3*s.wy);p(dl.delayTime,45/s.bpm);
  T.concat('bg').forEach(function(k){p(g.bus[k].gain,s.mute[k]?0:G0[k]*s.vol[k]*s.vol[k]*(k==='k'?1:1))})};
 g.duck=function(t,a){if(!a)return;var d=duck.gain;d.setTargetAtTime(1-a,t,.012);d.setTargetAtTime(1,t+.07,.11)};
 g.set(s,0);return g};
function hit(g,t,bus,file,rate,vel,o){var c=g.c,b=S.b['i-'+file];if(!b)return;var n=c.createBufferSource(),e=c.createGain(),v=vel;n.buffer=b;n.playbackRate.value=rate;n.connect(e);e.connect(bus);
 if(o&&o.len){n.loop=true;n.loopStart=.1;n.loopEnd=.1+o.loop;var z=t+o.len;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+o.att);e.gain.setValueAtTime(v,Math.max(z,t+o.att));e.gain.setTargetAtTime(0,Math.max(z,t+o.att),o.rel);n.start(t,.1+(o.at||0));n.stop(z+o.att+o.rel*7)}
 else{e.gain.value=v;n.start(t,S.off['i-'+file]||0)}return n}
function near(a,m){return a.reduce(function(p,q){return Math.abs(q[1]-m)<Math.abs(p[1]-m)?q:p})}
var rnd=function(i){var x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
// i 번째 16분음표 한 칸을 시각 t 에 울린다. on(줄) 이 거짓이면 그 줄은 쉰다. 들린 것은 say 로 알린다
S.step=function(g,s,i,t,on,say){
 var q=i%64,b=q>>4,k=q%16,d=15/s.bpm,sw=k%2?d*s.sw/100*.36:0,at=t+sw,ac=k%4===0?1:k%2===0?.78:.6,f,j;
 on=on||function(){return 1};
 'kshx'.split('').forEach(function(r){if(!(s.dr[r][b]>>k&1)||!on(r))return;var n=s.kit[r],v=(r==='k'?k%8?.86:1:r==='s'?k%4?.55:1:ac)*(TRIM[n]||1),p=r==='k'?1:1+(rnd(q*3+r.charCodeAt(0))-.5)*(r==='x'?.16:.06);
  hit(g,at,g.bus[r],I[n][2][0][0],p,v);if(r==='k'&&!s.mute.k)g.duck(at,s.dk);say&&say(at,r,k,0)});
 if(k===0&&on('p')){var c=S.chord(s,b),P=I[s.kit.p][2];c.forEach(function(x,z){var m=x+48+s.key+(z===0?0:12);while(m>70)m-=12;var a=near(P,m);hit(g,Math.max(0,t-.05),g.bus.p,a[0],Math.pow(2,(m-a[1])/12),.5*(TRIM[s.kit.p]||1),{len:d*16,att:.3,rel:.22,loop:a[2],at:(b*1.7+z*.9)%5})});say&&say(t,'p',b,0)}
 if((f=s.bs[q])&&on('b')){for(j=1;j<6&&k+j<16&&!s.bs[q+j];j++);var m=S.bass(s,b,f-1),B=I[s.kit.b][2][0];hit(g,at,g.bus.b,B[0],Math.pow(2,(m-B[1])/12),TRIM[s.kit.b]||1,{len:d*j*.92,att:.012,rel:.05,loop:B[2],at:0});say&&say(at,'b',k,f-1)}
 if((f=s.ld[q])&&on('l'))for(var r=0;r<8;r++)if(f>>r&1){var n=s.kit.l,y=S.row(s,r)+(n==='bell'?12:n==='tube'?0:0),a=near(I[n][2],y),v=(.72+.28*ac)*(TRIM[n]||1);
  hit(g,at,g.bus.l,a[0],Math.pow(2,(y-a[1])/12),v,a[2]?{len:d*2.6,att:.035,rel:.12,loop:a[2],at:r*.31}:0);say&&say(at,'l',k,r)}};
function bgs(g,s,t,end,fade){s.bg.forEach(function(b){if(!b[0]||!S.b[b[0]])return;var n=S.loop(g.c,b[0],CL[b[0]]),e=g.c.createGain(),v=b[1];n.connect(e);e.connect(g.bus.bg);
 if(fade){var K=24,u=new Float32Array(K),w=new Float32Array(K);for(var i=0;i<K;i++){u[i]=v*Math.sin(i/(K-1)*Math.PI/2);w[i]=v*Math.cos(i/(K-1)*Math.PI/2)}if(t>0)e.gain.setValueCurveAtTime(u,t,fade);else e.gain.value=v;e.gain.setValueCurveAtTime(w,end,fade);n.start(t,.1);n.stop(end+fade+.01)}
 else{e.gain.value=v;n.start(t,.1)}})}
// 파일로 굽기. loop: 두 바퀴를 그려 둘째 바퀴만 떼어 낸다(앞 바퀴의 울림이 첫머리에 얹혀 끝과 처음이 맞물린다). song: sec 초짜리 완성곡
S.render=function(s,sec){
 return S.all(S.files(s)).then(function(){
 var N=Math.round(S.sec(s)*4*SR),t=N/SR,d=t/64,loops=sec?Math.ceil(sec/t):2,len=sec?Math.round(sec*SR):N*2,c=new OA(2,len,SR),g=S.graph(c,s),i,L;
 if(sec){bgs(g,s,0);var bars=sec/S.sec(s),end=sec-Math.min(4,S.sec(s)*1.5);
  for(i=0;i*d<sec;i++){L=i/16/bars;S.step(g,s,i,i*d,function(r){return L>=1-1.2/bars?r==='p'||r==='l':r==='p'||r==='l'||(r==='b'||r==='h'?L>=.1:L>=.2)})}
  g.out.gain.setValueAtTime(0,0);g.out.gain.linearRampToValueAtTime(1,.35);g.out.gain.setValueAtTime(1,end);g.out.gain.linearRampToValueAtTime(0,sec-.02)}
 else{for(L=0;L<2;L++)bgs(g,s,L*t,(L+1)*t,1);for(i=0;i<129;i++)S.step(g,s,i,i*d)}
 return new Promise(function(y,f){c.oncomplete=function(e){y(e.renderedBuffer)};var p=c.startRendering();if(p&&p.catch)p.catch(f)}).then(function(b){
  var a=[b.getChannelData(0),b.getChannelData(1)];if(!sec)a=a.map(function(x){return x.subarray(N,N*2)});
  var m=0;a.forEach(function(x){for(var i=0;i<x.length;i++){var v=Math.abs(x[i]);if(v>m)m=v}});return{ch:a,gain:m?Math.min(2.5,.89/m):1,sec:a[0].length/SR}})})};
S.wav=function(r,times){times=times||1;var n=r.ch[0].length,b=new ArrayBuffer(44+n*4*times),v=new DataView(b),o=new Int16Array(b,44),w=function(p,s){for(var i=0;i<4;i++)v.setUint8(p+i,s.charCodeAt(i))};
 w(0,'RIFF');v.setUint32(4,36+n*4*times,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,SR,true);v.setUint32(28,SR*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*4*times,true);
 for(var i=0;i<n;i++){o[i*2]=Math.max(-32768,Math.min(32767,Math.round(r.ch[0][i]*r.gain*32767)));o[i*2+1]=Math.max(-32768,Math.min(32767,Math.round(r.ch[1][i]*r.gain*32767)))}
 for(i=1;i<times;i++)o.copyWithin(i*n*2,0,n*2);return new Blob([b],{type:'audio/wav'})};
// 실시간 재생
S.player=function(get,say){var P={on:false,step:0},g,tm,next,i;
 function tick(){var c=g.c,s=get(),h=c.currentTime+(document.hidden?1.6:.16);if(next<c.currentTime-.3)next=c.currentTime+.05;while(next<h){S.step(g,s,i,next,0,say);say&&say(next,'t',i%64,0);next+=15/s.bpm;i++}}
 P.start=function(){var c=S.ctx(),s=get();return S.all(S.files(s)).then(function(){if(P.on)return;g=S.graph(c,s);P.g=g;P.on=true;i=0;next=c.currentTime+.08;P.bg();tick();tm=setInterval(tick,40)})};
 P.stop=function(){if(!P.on)return;P.on=false;clearInterval(tm);var c=g.c,o=g;o.out.gain.setTargetAtTime(0,c.currentTime,.05);setTimeout(function(){o.out.disconnect();o.bgn&&o.bgn.forEach(function(n){try{n&&n[0].stop()}catch(e){}})},420)};
 P.bg=function(){if(!P.on)return;var s=get(),c=g.c,old=g.bgn||[];g.bgn=s.bg.map(function(b,z){var o=old[z];if(o&&o[2]===b[0]){o[1].gain.setTargetAtTime(b[1],c.currentTime,.05);return o}
   if(o){o[1].gain.setTargetAtTime(0,c.currentTime,.25);(function(n){setTimeout(function(){try{n.stop()}catch(e){}},1800)})(o[0])}
   if(!b[0]||!S.b[b[0]])return null;var n=S.loop(c,b[0],CL[b[0]]),e=c.createGain();e.gain.value=0;e.gain.setTargetAtTime(b[1],c.currentTime,.3);n.connect(e);e.connect(g.bus.bg);n.start(0,.1);return[n,e,b[0]]})};
 P.set=function(){if(P.on)g.set(get())};
 P.hit=function(r,q,f){var s=get();return S.all(S.files(s)).then(function(){var c=S.ctx();if(!P.on){if(!P.pg||P.pk!==s.kit){P.pg=S.graph(c,s)}P.pg.set(s)}var z=JSON.parse(JSON.stringify(s));'kshx'.split('').forEach(function(t){z.dr[t]=[0,0,0,0]});z.bs=z.bs.map(function(){return 0});z.ld=z.ld.map(function(){return 0});if(r==='b')z.bs[q]=f+1;else if(r==='l')z.ld[q]=1<<f;else z.dr[r][q>>4]=1<<(q%16);S.step(P.on?g:P.pg,z,q,c.currentTime+.01,function(t){return t!=='p'})})};
 return P};
})(window);
