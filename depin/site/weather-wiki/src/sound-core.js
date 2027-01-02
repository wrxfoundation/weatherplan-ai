/* 날씨 소리 엔진: 소리 듣기(sound.js)와 루프 스튜디오(loop.js)가 함께 쓴다. 소리 길이와 뿌리음은 window.SNDD (src/sound-data.mjs) */
(function(W){'use strict';
var AC=W.AudioContext||W.webkitAudioContext,OA=W.OfflineAudioContext||W.webkitOfflineAudioContext,S=W.SND={b:{},off:{}},D=W.SNDD,ctx=null,wait={},SR=44100;
S.ok=!!(AC&&OA);
S.ctx=function(){
 if(!ctx){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}ctx=new AC({latencyHint:'interactive'})}
 if(ctx.state!=='running')ctx.resume();return ctx};
// 소리 파일 하나를 받아 푼다. 한 방 소리는 앞의 빈틈(파일 꼴마다 다름)을 재어 둔다
S.load=function(n){if(S.b[n])return Promise.resolve(S.b[n]);if(n==='i-hall')return Promise.resolve(S.b[n]=hall());return wait[n]||(wait[n]=fetch('snd/'+n+'.mp3').then(function(r){if(!r.ok)throw Error(n);return r.arrayBuffer()}).then(function(a){
 return new Promise(function(y,f){var p=new OA(2,1,SR).decodeAudioData(a,y,f);if(p&&p.catch)p.catch(f)})}).then(function(b){
 if(n.slice(0,2)==='i-'){var d=b.getChannelData(0),m=0,i;for(i=0;i<d.length;i++)if(Math.abs(d[i])>m)m=Math.abs(d[i]);for(i=0;i<d.length&&Math.abs(d[i])<m*.02;i++);S.off[n]=Math.max(0,i-20)/b.sampleRate}
 return S.b[n]=b}).catch(function(e){delete wait[n];throw e}))};
// 큰 방: 8초 동안 잦아드는 긴 울림을 셈으로 짓는다. 뒤로 갈수록 높은 소리부터 사라진다
function hall(){var n=SR*8,b=new OA(2,n,SR).createBuffer(2,n,SR);for(var c=0;c<2;c++){var d=b.getChannelData(c),x=c?7:3,y=0,z=0,w=0;for(var i=0;i<n;i++){x=x*16807%2147483647;var t=i/SR,a=.05+.55*Math.exp(-t/1.1);y+=a*(x/1073741823-1-y);w+=a*(y-w);z+=.022*(w-z);d[i]=(w-z)*Math.exp(-t/1.15)*(1-Math.exp(-t/.05))/Math.sqrt(a)*Math.min(1,(8-t)*2)}}return b}
S.all=function(a){return Promise.all(a.map(S.load))};
// 이음: 파일은 [앞 0.1초][본문][뒤 0.2초] 로 둥글게 이어져 있어 어디서 돌아도 끊기지 않는다
S.loop=function(c,n,len){var s=c.createBufferSource();s.buffer=S.b[n];s.loop=true;s.loopStart=.1;s.loopEnd=.1+len;return s};
if(!D||!D.inst)return;

/* ---------- 여기부터 루프 스튜디오 ---------- */
var I=D.inst,CL=D.clip,T=S.T=['k','s','h','x','b','l','p'];
S.SC={major:['맑음',[0,2,4,5,7,9,11],[0,1,2,4,5],[0,3,4,5,1]],minor:['흐림',[0,2,3,5,7,8,10],[0,2,3,4,6],[0,5,2,6,3]],dusk:['노을',[0,2,3,5,7,8,10],[0,1,2,4,5],[0,5,3,4,6]],sand:['모래',[0,1,4,5,7,8,10],[0,1,2,3,4,5,6],[0,1,3,6]],drift:['오로라',[0,2,4,6,7,9,11],[0,1,2,3,4],[0,1,5,4]]};
var NM=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
S.chord=function(s,p,b){var m=S.SC[s.sc][1],d=p.ch[b],f=function(k){return m[(d+k)%7]+12*Math.floor((d+k)/7)};return[f(0),f(2),f(4)]};
S.chordName=function(s,p,b){var c=S.chord(s,p,b),t=c[1]-c[0],f=c[2]-c[0];return NM[(c[0]+s.key+120)%12]+(t<4?f<7?'dim':'m':f>7?'aug':'')};
// 가락 여덟 줄의 음높이(아래부터). 음계에서 고른 음만 쓰므로 서로 부딪히지 않는다
S.row=function(s,r){var a=S.SC[s.sc],p=a[2];return 60+s.key+a[1][p[r%p.length]]+12*Math.floor(r/p.length)};
S.bass=function(s,p,b,r){var c=S.chord(s,p,b),x=36+s.key+(r===0?c[0]:r===1?c[1]:r===2?c[2]:c[0]+12);return x>50?x-12:x};
// 화음 소리의 바로 반음 위는 피한다
S.avoid=function(s,p,b,r){var y=S.row(s,r);return S.chord(s,p,b).some(function(c){return((y-s.key-c)%12+12)%12===1})};
S.sec=function(s){return 240/s.bpm}; // 한 마디
S.files=function(s){var f=['i-room'];if(s.hl)f.push('i-hall');T.forEach(function(t){I[s.kit[t]][2].forEach(function(a){f.push('i-'+a[0])})});s.bg.forEach(function(b){if(b[0]&&!(b[0]==='mine'&&!S.b.mine))f.push(b[0])});return f};
var ALL=S.ALL=T.concat('bg'),G0={k:.95,s:.5,h:.26,x:.34,b:.5,l:.36,p:.3,bg:1.15},SEND={k:[.03,.1],s:[.16,.12],h:[.07,.12],x:[.22,.16],b:[.03,.06],l:[.3,.26],p:[.28,.12],bg:[.12,0]},
TRIM={icedrum:1,volc:1,ember:1.5,spark:1.5,leaf:1.5,clank:1.35,static:1.5,frost:1.5,chirp:.8,spray:2.1,drip:1.25,bead:1.15,croak:.9,pew:.85,warble:.55,hoot:.7,bamboo:.9,mud:1.3,foghorn:.6,lakebass:1.05,urn:1.05,mill:.9,bell:.62,tube:.85,marimba:1,glass:.72,seal:.7,wires:.85,pines:1,silo:1,hive:.9,mist:1.15,strings:1,bowpad:1,breath:.95,reed:1.15,felt:.66,bow:.95,mbox:.56,vibe:.52,sub:.8,cello:1.1,heart:1.05,brush:1.3,dust:2,swell:1.1},
// 처음 값: 울림과 메아리는 50 이 그 갈래의 알맞은 양이다. 예전에 메아리가 없던 갈래는 0 에서 시작한다
DEF=S.DEF={vol:{k:.8,s:.8,h:.8,x:.8,b:.8,l:.8,p:.8,bg:.8},pan:{},rev:{bg:0},ech:{k:0,s:0,h:0,b:0,p:0,bg:0},tone:{}};
S.mix=function(s,n,t){var v=(s[n]||{})[t];return v==null?(DEF[n][t]==null?50:DEF[n][t]):v};
S.live=function(s,t){for(var k in s.solo)if(s.solo[k])return!!s.solo[t];return!s.mute[t]};
S.cut=function(x){return 320*Math.pow(56,x)};
// 빽빽함: 50 이면 적힌 그대로, 낮추면 약한 자리부터 쉬고, 올리면 빈자리에 작은 소리를 채운다. 늘 같은 칸에 같은 결과가 나온다
var rnd=function(i){var x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)},WT=[0,.9,.6,.86,.3,.92,.55,.84,.12,.9,.62,.88,.34,.94,.58,.82];
S.eff=function(s,p){var d=s.den==null?50:s.den;if(d===50)return p;var o={ch:p.ch,dr:{},bs:p.bs.slice(),bv:p.bv.slice(),ld:p.ld.slice(),lv:p.lv.slice()},q,k,z;
 'kshx'.split('').forEach(function(r){o.dr[r]=p.dr[r].slice()});
 if(d<50){z=1-(50-d)/50*.97;for(q=0;q<64;q++){k=WT[q%16];if(k>z){o.dr.h[q]=0;o.ld[q]=0;if(k*.9>z)o.dr.x[q]=0}if(k*.75>z){o.dr.k[q]=0;o.bs[q]=0}if(k*1.1>z&&q%8!==4||z<.3)o.dr.s[q]=0}}
 else{z=(d-50)/50;for(q=0;q<64;q++){k=q%16;if(!o.dr.h[q]&&rnd(q*5+1)<z*.8)o.dr.h[q]=1;if(!o.dr.s[q]&&k%2&&rnd(q*7+2)<z*.26)o.dr.s[q]=1;if(!o.dr.x[q]&&rnd(q*11+3)<z*.14)o.dr.x[q]=1;if(!o.dr.k[q]&&k%4===2&&rnd(q*13+4)<z*.3)o.dr.k[q]=1;
  if(!o.bs[q]&&k%2===0&&k&&rnd(q*17+5)<z*.38){o.bs[q]=rnd(q*3)<.7?1:4;o.bv[q]=1}
  if(!o.ld[q]&&q&&rnd(q*19+6)<z*.42){var m=p.ld[q-1]||p.ld[q-2]||(q>2?p.ld[q-3]:0);if(m){var r=Math.floor(Math.log2(m)),j=[r+2,r-2,r+1,r-1,r].filter(function(y){return y>=0&&y<8&&!S.avoid(s,p,q>>4,y)})[Math.floor(rnd(q)*3)];if(j!=null){o.ld[q]=1<<j;o.lv[q]=1}}}}}
 return o};
S.graph=function(c,s,o){o=o||{};
 var g={c:c,bus:{},tr:{},bg:[]},G=function(v){var n=c.createGain();n.gain.value=v;return n},F=function(t,f){var n=c.createBiquadFilter();n.type=t;n.Q.value=.6;n.frequency.value=f;return n},mix=G(1),lp=F('lowpass',18000),out=g.out=G(1);mix.connect(lp);
 if(o.raw)lp.connect(out);else{var cmp=c.createDynamicsCompressor(),sh=c.createWaveShaper(),pre=G(.8);cmp.threshold.value=-16;cmp.knee.value=10;cmp.ratio.value=2.6;cmp.attack.value=.012;cmp.release.value=.18;
  var n=1025,cv=new Float32Array(n);for(var i=0;i<n;i++){var x=(i/(n-1)*2-1)*1.25,a=Math.abs(x);cv[i]=a<.7?x:(x<0?-1:1)*(.7+.27*Math.tanh((a-.7)/.27))}sh.curve=cv;lp.connect(cmp);cmp.connect(pre);pre.connect(sh);sh.connect(out)}
 out.connect(c.destination);
 var ri=G(1),ro=G(1),di=G(1),dl=c.createDelay(2),fb=G(.36),df=F('lowpass',2600),dout=G(1);df.Q.value=1;
 ro.connect(mix);var cv2={};g.sh=G(0);g.sh.connect(ri);
 // 울림 공간은 쓸 때 만든다(긴 울림은 셈이 무겁다)
 function room(n,v,p){var o=cv2[n];if(!o){if(!v||!S.b[n])return 0;o=cv2[n]=[G(0),c.createConvolver()];o[1].normalize=true;o[1].buffer=S.b[n];ri.connect(o[0]);o[0].connect(o[1]);o[1].connect(ro)}p(o[0].gain,v);return 1}di.connect(dl);dl.connect(df);df.connect(fb);fb.connect(dl);df.connect(dout);dout.connect(mix);
 var duck=G(1);duck.connect(mix);
 ALL.forEach(function(t){var b=G(0),l=F('lowpass',20000),h=F('highpass',10),e=l;b.connect(h);h.connect(l);if(c.createStereoPanner){e=c.createStereoPanner();l.connect(e)}e.connect(t==='p'||t==='bg'||t==='b'?duck:mix);var r=G(0),d=G(0);e.connect(r);r.connect(ri);e.connect(d);d.connect(di);g.bus[t]=b;g.tr[t]={l:l,h:h,p:e.pan,r:r,d:d};if(o.meter){var m=g.tr[t].m=c.createAnalyser();m.fftSize=512;e.connect(m)}});
 if(o.meter){g.m=c.createAnalyser();g.m.fftSize=1024;out.connect(g.m)}
 g.set=function(s,t){var h=t==null?c.currentTime:t,p=function(a,v){if(t===0)a.value=v;else a.setTargetAtTime(v,h,.03)};
  p(lp.frequency,S.cut(s.wx));p(ro.gain,.15+2.6*s.wy*s.wy);var H=room('i-hall',s.hl?1.5:0,p);room('i-room',s.hl&&H?0:1,p);p(g.sh.gain,S.live(s,'p')?(s.sm||0)/100*.5*S.mix(s,'vol','p'):0);p(dout.gain,.1+1.3*s.wy);p(dl.delayTime,45/s.bpm);
  ALL.forEach(function(k){var q=g.tr[k],z=function(n){return S.mix(s,n,k)},w=function(v){v=v/50;return v*v},n=z('tone');p(g.bus[k].gain,S.live(s,k)?G0[k]*z('vol')*z('vol'):0);p(q.l.frequency,n<50?280*Math.pow(70,n/50):20000);p(q.h.frequency,n>50?20*Math.pow(125,(n-50)/50):10);q.p&&p(q.p,(z('pan')-50)/50);p(q.r.gain,SEND[k][0]*w(z('rev')));p(q.d.gain,SEND[k][1]*w(z('ech')))})};
 g.duck=function(t,a){if(!a)return;var d=duck.gain;d.setTargetAtTime(1-a,t,.012);d.setTargetAtTime(1,t+.07,.11)};
 g.set(s,0);return g};
function hit(g,t,bus,file,rate,vel,o){var c=g.c,b=S.b['i-'+file];if(!b)return;var n=c.createBufferSource(),e=c.createGain(),v=vel;n.buffer=b;n.playbackRate.value=rate;n.connect(e);e.connect(bus);
 if(o&&o.len){n.loop=true;n.loopStart=.1;n.loopEnd=.1+o.loop;var z=t+o.len;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+o.att);e.gain.setValueAtTime(v,Math.max(z,t+o.att));e.gain.setTargetAtTime(0,Math.max(z,t+o.att),o.rel);n.start(t,.1+(o.at||0));n.stop(z+o.att+o.rel*7)}
 else{e.gain.value=v;n.start(t,S.off['i-'+file]||0)}return n}
function near(a,m){return a.reduce(function(p,q){return Math.abs(q[1]-m)<Math.abs(p[1]-m)?q:p})}
var VEL=[0,.5,1,1.4],SOFT={bow:.38,seal:.06},LEN=S.LEN=[1.3,2.6,5.2,9];
// 무늬 p 의 i 번째 16분음표 한 칸을 시각 t 에 울린다. on(줄) 이 거짓이면 그 줄은 쉰다. 들린 것은 say 로 알린다
S.step=function(g,s,p0,i,t,on,say){
 var p=S.eff(s,p0),q=i%64,b=q>>4,k=q%16,d=15/s.bpm,sw=k%2?d*s.sw/100*.36:0,at=t+sw,ac=k%4===0?1:k%2===0?.78:.6,f,j;
 on=on||function(){return 1};var sl=(s.sl||0)/100;if(s.hl)at+=rnd(q*23+7)*d*.14;
 'kshx'.split('').forEach(function(r){var w=p.dr[r][q];if(!w||!on(r))return;var n=s.kit[r],v=(r==='k'?k%8?.86:1:r==='s'?k%4?.55:1:ac)*(TRIM[n]||1)*VEL[w],z=r==='k'?1:1+(rnd(q*3+r.charCodeAt(0))-.5)*(r==='x'?.16:.06);
  hit(g,at,g.bus[r],I[n][2][0][0],z,v);if(r==='k'&&S.live(s,'k'))g.duck(at,s.dk*(w===1?.5:1));say&&say(at,r,k,0)});
 // 화음: 큰 방에서는 같은 화음이 이어지면 다시 치지 않고 끌고, 아홉째 음을 얹어 넓게 편다. 윤슬(sm)은 한 옥타브 위의 여린 소리를 울림 속으로만 보낸다
 if(k===0&&on('p')&&!(s.hl&&b&&p.ch[b]===p.ch[b-1])){var c=S.chord(s,p,b),P=I[s.kit.p][2],nb=1,M9=S.SC[s.sc][1],e9=M9[(p.ch[b]+1)%7]-M9[p.ch[b]%7];if(s.hl)while(b+nb<4&&p.ch[b+nb]===p.ch[b])nb++;if(s.hl&&((e9+12)%12)===2)c=c.concat(c[0]+14);
  var aa=Math.min(.3+3*sl,d*7),rl=.22+1.1*sl,ps=function(bus,x,z,v,up){var m=x+48+s.key+(z===0?0:12);while(m>(z===3?74:70))m-=12;m+=up;var a=near(P,m);hit(g,Math.max(0,t-.05),bus,a[0],Math.pow(2,(m-a[1])/12),v*(TRIM[s.kit.p]||1),{len:d*16*nb,att:aa,rel:rl,loop:a[2],at:(b*1.7+z*.9)%5})};
  c.forEach(function(x,z){ps(g.bus.p,x,z,z===3?.3:.5,0)});if(s.sm)[0,2].forEach(function(z){ps(g.sh,c[z],z,.3,12)});say&&say(t,'p',b,0)}
 if((f=p.bs[q])&&on('b')){for(j=1;j<(s.hl?16:6)&&k+j<16&&!p.bs[q+j];j++);var m=S.bass(s,p,b,f-1),B=I[s.kit.b][2][0];hit(g,at,g.bus.b,B[0],Math.pow(2,(m-B[1])/12),(TRIM[s.kit.b]||1)*VEL[p.bv[q]||2],{len:d*j*.92,att:.012+.5*sl,rel:.05+.5*sl,loop:B[2],at:0});say&&say(at,'b',k,f-1)}
 if((f=p.ld[q])&&on('l'))for(var r=0;r<8;r++)if(f>>r&1){var n=s.kit.l,y=S.row(s,r)+(n==='bell'||n==='glass'?12:0),a=near(I[n][2],y),v=(.72+.28*ac)*(TRIM[n]||1)*VEL[p.lv[q]||2],u=LEN[s.ll==null?1:s.ll];
  hit(g,at,g.bus.l,a[0],Math.pow(2,(y-a[1])/12),v,a[2]?{len:d*u,att:Math.min((SOFT[n]||.035)*(1+sl),d*u*.8),rel:.12+(SOFT[n]>.1?.3:0)+.4*sl,loop:a[2],at:r*.31}:0);say&&say(at,'l',k,r)}};
// 곡의 생김새: 어느 마디에 어느 줄이 울리는지. u 는 곡에서의 자리(0~1)
S.SHAPE={rise:['차츰 쌓이기',function(u,e){return e?'p l bg':u<.1?'p l bg':u<.2?'p l b h bg':''}],wave:['밀려왔다 빠지기',function(u,e){return e||u<.12?'p l x bg':u<.25?'p l b h bg':u>.52&&u<.68?'p l x bg':''}],calm:['잔잔하게',function(u,e){return e||u<.15?'p bg':'p l b x bg'}],full:['처음부터 꽉 차게',function(u,e){return e?'p l bg':''}],swell:['천천히 부풀기',function(u,e){return e||u<.14?'p bg':u<.34?'p l bg':u<.55?'p l b x bg':u<.86?'':'p l b bg'}]};
S.used=function(s){var o=[0,1,2,3].filter(function(i){var p=s.pt[i];return p&&(p.ld.some(Boolean)||p.bs.some(Boolean)||'kshx'.split('').some(function(r){return p.dr[r].some(Boolean)}))});return o.length?o:[0]};
function on(a){return a===''||a==null?null:(a=' '+a+' ',function(t){return a.indexOf(' '+t+' ')>=0})}
// 마디 목록 [무늬, 울릴 줄]. sec 를 주면 그 길이에 맞춰 짜고, 안 주면 구성 막대(s.ar)를 따른다
S.plan=function(s,sec,shape){var o=[],j;if(!sec){s.ar.forEach(function(a){for(j=0;j<4;j++)o.push([a[0],on(ALL.filter(function(t,i){return a[1]>>i&1}).join(' ')||'-')])});return o}
 var n=Math.ceil(sec/S.sec(s)-.02),u=S.used(s),f=S.SHAPE[shape||s.sh||'rise'][1];for(j=0;j<n;j++)o.push([u[(j>>2)%u.length],on(f(j/n,n>3&&j>=n-1-(n>12)))]);return o};
function bgs(g,s,t,end,fade,skip){s.bg.forEach(function(b){if(!b[0]||!S.b[b[0]])return;var L=b[0]==='mine'?S.mine:CL[b[0]],n=S.loop(g.c,b[0],L),e=g.c.createGain(),v=b[1];n.connect(e);e.connect(g.bus.bg);
 if(fade){var K=24,u=new Float32Array(K),w=new Float32Array(K);for(var i=0;i<K;i++){u[i]=v*Math.sin(i/(K-1)*Math.PI/2);w[i]=v*Math.cos(i/(K-1)*Math.PI/2)}if(t>0)e.gain.setValueCurveAtTime(u,t,fade);else e.gain.value=v;e.gain.setValueCurveAtTime(w,end,fade);n.start(t,.1+((skip||0)%L+L)%L);n.stop(end+fade+.01)}
 else{e.gain.value=v;n.start(t,.1)}})}
// 파일로 굽기. o.loop: 마디 목록을 앞에 네 마디 덧그린 뒤 떼어 낸다(앞 바퀴의 울림이 첫머리에 얹혀 끝과 처음이 맞물린다). o.sec: 그 길이의 완성곡. 둘 다 없으면 구성 막대 그대로. o.raw: 한데 뭉치는 누름 없이(트랙별)
S.render=function(s,o){o=o||{};
 return S.all(S.files(s)).then(function(){
 var bar=S.sec(s),d=bar/16,U=Math.round(bar*4*SR)/SR,i,len,c,g,main,L=o.loop;
 if(L){L=L===true?[[s.cur||0]]:L;main=Math.round(U*SR)*L.length;len=Math.round(U*SR)+main+SR*2;c=new OA(2,len,SR);g=S.graph(c,s,{raw:o.raw});
  var T0=U,T1=U+main/SR;bgs(g,s,0,T0,1,main/SR-T0);bgs(g,s,T0,T1,1);for(i=0;i<64*(L.length+1)+1;i++){var z=L[((i>>6)-1+L.length)%L.length];S.step(g,s,s.pt[z[0]],i,(i>>6)*U+i%64*U/64,z[1])}}
 else{var pl=S.plan(s,o.sec,o.shape),tl=s.hl?6:2.5,T=o.sec||pl.length*bar+tl,end=o.sec?T-Math.min(s.hl?9:4,bar*1.5,T/4):pl.length*bar-(s.hl?1:0);c=new OA(2,Math.round(T*SR),SR);g=S.graph(c,s,{raw:o.raw});bgs(g,s,0);
  for(i=0;i<pl.length*16&&i*d<T;i++){z=pl[i>>4];S.step(g,s,s.pt[z[0]],i,i*d,z[1])}
  g.out.gain.setValueAtTime(0,0);g.out.gain.linearRampToValueAtTime(1,s.hl?2:.35);g.out.gain.setValueAtTime(1,end);g.out.gain.linearRampToValueAtTime(0,T-.02)}
 return new Promise(function(y,f){var tk=o.tick&&setInterval(function(){o.tick(Math.min(1,c.currentTime*SR/c.length))},250);c.oncomplete=function(e){clearInterval(tk);y(e.renderedBuffer)};var p=c.startRendering();if(p&&p.catch)p.catch(f)}).then(function(b){
  var a=[b.getChannelData(0),b.getChannelData(1)];if(L){var n=Math.round(U*SR);a=a.map(function(x){return x.slice(n,n+main)})}return{ch:a,rate:SR,loop:!!L,sec:a[0].length/SR}})})};
// 실시간 재생. song 이 참이면 구성대로, 아니면 지금 무늬를 되풀이한다
S.player=function(get,say){var P={on:false,song:false},g,tm,next,i,pl,bar;
 function tick(){var c=g.c,s=get(),h=c.currentTime+(document.hidden?1.6:.16);if(next<c.currentTime-.3)next=c.currentTime+.05;
  while(next<h){if(P.song){if(i%16===0){pl=S.plan(s,P.sec,P.shape);if((i>>4)>=pl.length){if(i&&P.sec){say&&say(next,'e',0,0);return}i=0}bar=pl[i>>4]}S.step(g,s,s.pt[bar[0]],i,next,bar[1],say);say&&say(next,'t',i%64,bar[0],i>>4)}
   else{var u=P.list&&P.list()||[s.cur],w=u[(i>>6)%u.length];S.step(g,s,s.pt[w],i,next,0,say);say&&say(next,'t',i%64,w,-1)}next+=15/s.bpm;i++}}
 P.start=function(from){var c=S.ctx(),s=get();return S.all(S.files(s)).then(function(){if(P.on)return;g=S.graph(c,s,{meter:true});P.g=g;P.on=true;i=(from||0)*16;if(P.song){pl=S.plan(s,P.sec,P.shape);bar=pl[Math.min(from||0,pl.length-1)]}next=c.currentTime+.08;P.bg();tick();tm=setInterval(tick,40)})};
 P.stop=function(){if(!P.on)return;P.on=false;clearInterval(tm);var c=g.c,o=g;o.out.gain.setTargetAtTime(0,c.currentTime,.05);setTimeout(function(){o.out.disconnect();o.bgn&&o.bgn.forEach(function(n){try{n&&n[0].stop()}catch(e){}})},420)};
 P.bg=function(){if(!P.on)return;var s=get(),c=g.c,old=g.bgn||[];g.bgn=s.bg.map(function(b,z){var o=old[z];if(o&&o[2]===b[0]){o[1].gain.setTargetAtTime(b[1],c.currentTime,.05);return o}
   if(o){o[1].gain.setTargetAtTime(0,c.currentTime,.25);(function(n){setTimeout(function(){try{n.stop()}catch(e){}},1800)})(o[0])}
   if(!b[0]||!S.b[b[0]])return null;var n=S.loop(c,b[0],b[0]==='mine'?S.mine:CL[b[0]]),e=c.createGain();e.gain.value=0;e.gain.setTargetAtTime(b[1],c.currentTime,.3);n.connect(e);e.connect(g.bus.bg);n.start(0,.1);return[n,e,b[0]]})};
 P.set=function(){if(P.on)g.set(get())};
 P.hit=function(r,q,f,v){var s=get();return S.all(S.files(s)).then(function(){var c=S.ctx();if(!P.on){if(!P.pg)P.pg=S.graph(c,s);P.pg.set(s)}var p=s.pt[s.cur],z={ch:p.ch,dr:{},bs:[],bv:[],ld:[],lv:[]},n=S.none;'kshx'.split('').forEach(function(t){z.dr[t]=n.slice()});z.bs=n.slice();z.ld=n.slice();z.bv[q]=z.lv[q]=v||2;if(r==='b')z.bs[q]=f+1;else if(r==='l')z.ld[q]=1<<f;else z.dr[r][q]=v||2;var w=Object.assign({},s,{den:50});S.step(P.on?g:P.pg,w,z,q,c.currentTime+.01,function(t){return t!=='p'})})};
 var buf;P.level=function(t){var m=P.on&&(t?g.tr[t].m:g.m);if(!m)return 0;buf=buf&&buf.length===m.fftSize?buf:new Float32Array(m.fftSize);m.getFloatTimeDomainData(buf);for(var i=0,x=0;i<buf.length;i++){var v=Math.abs(buf[i]);if(v>x)x=v}return x};
 return P};
S.none=[];for(var z0=0;z0<64;z0++)S.none.push(0);
})(window);
