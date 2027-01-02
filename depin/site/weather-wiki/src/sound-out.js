/* 날씨 소리 내보내기: 크기 맞추기(ITU-R BS.1770 방식의 LUFS)와 누르개, WAV · MP3 · MIDI · ZIP. MP3 는 고치지 않은 LAME(snd/lamejs.iife.js, LGPL)이 만든다
   이 파일은 창에서도 일꾼(Web Worker)에서도 돈다: 일꾼이면 MP3 만 맡는다 */
(function(W){'use strict';
var S=W.SND=W.SND||{},worker=typeof document==='undefined';
/* ---- MP3 ---- */
// 앞머리 꼬리표(Info 칸): 앞뒤에 붙는 빈틈의 길이를 적어 둔다. 이것을 읽는 재생기에서는 루프가 끊기지 않는다
var DELAY=1105;
function crc16(a,n){for(var c=0,i=0;i<n;i++){c^=a[i];for(var k=0;k<8;k++)c=c&1?(c>>1)^0xA001:c>>1}return c}
function tag(first,frames,bytes,kb,pad,n){ // first: 첫 조각의 머리 4바이트
 var BR=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],h=first.slice(0,4);h[2]=(BR.indexOf(kb)<<4)|(h[2]&0x0C);var len=Math.floor(144*kb*1000/44100),a=new Uint8Array(len),v=new DataView(a.buffer),p=36,w=function(s,o){for(var i=0;i<s.length;i++)a[o+i]=s.charCodeAt(i)};a.set(h);
 w('Info',p);v.setUint32(p+4,15);v.setUint32(p+8,frames);v.setUint32(p+12,bytes+len);for(var i=0;i<100;i++)a[p+16+i]=Math.floor(i*256/100);v.setUint32(p+116,80);
 var q=p+120;w('LAME3.98 ',q);a[q+9]=1;a[q+10]=200;a[q+20]=Math.min(255,kb);var d=DELAY-529;a[q+21]=d>>4;a[q+22]=((d&15)<<4)|(pad>>8);a[q+23]=pad&255;v.setUint32(q+28,bytes+len);v.setUint16(q+34,crc16(a,q+34));return a}
function id3(t){ // 제목 · 만든 곳 · 쓴 녹음(풀이 칸)
 var fr=[],u16=function(s){var a=new Uint8Array(2+s.length*2);a[0]=255;a[1]=254;for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);a[2+i*2]=c&255;a[3+i*2]=c>>8}return a},add=function(id,b){var h=new Uint8Array(10);for(var i=0;i<4;i++)h[i]=id.charCodeAt(i);new DataView(h.buffer).setUint32(4,b.length);fr.push(h,b)},one=function(s){var x=u16(s),a=new Uint8Array(1+x.length);a[0]=1;a.set(x,1);return a};
 if(t.title)add('TIT2',one(t.title));if(t.album)add('TALB',one(t.album));if(t.bpm)add('TBPM',one(String(t.bpm)));if(t.note){var x=u16(t.note),a=new Uint8Array(8+x.length);a.set([1,107,111,114,255,254,0,0]);a.set(x,8);add('COMM',a)}
 var n=fr.reduce(function(s,b){return s+b.length},0),h=new Uint8Array([73,68,51,3,0,0,n>>21&127,n>>14&127,n>>7&127,n&127]);return[h].concat(fr)}
// 정수 소리 두 줄을 times 번 이어 MP3 로. tick(얼마나, 쉬어 갈 곳) 으로 나눠 돈다
function mp3(L,R,o,step,done){var E=new W.lamejs.Mp3Encoder(2,44100,o.kbps),n=L.length,N=n*(o.times||1),B=1152,out=[],bytes=0,pos=0,l=new Int16Array(B),r=new Int16Array(B),total=Math.ceil((N+DELAY+288)/B)+1,f=0,put=function(b){if(b.length){out.push(new Uint8Array(b));bytes+=b.length}};
 (function run(){for(var z=0;z<400&&f<total;z++,f++){for(var i=0;i<B;i++,pos++){if(pos<N){var q=pos%n;l[i]=L[q];r[i]=R[q]}else l[i]=r[i]=0}put(E.encodeBuffer(l,r))}
  if(f<total){step(f/total,run);return}put(E.flush());
  var fr=0,all=new Uint8Array(bytes),p=0;out.forEach(function(b){all.set(b,p);p+=b.length});for(p=0;p+4<bytes;){var h=(all[p]<<24|all[p+1]<<16|all[p+2]<<8|all[p+3])>>>0;if(h>>>21!==2047)break;var kb=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320][h>>>12&15];p+=Math.floor(144*kb*1000/44100)+(h>>>9&1);fr++}
  var pad=Math.max(0,Math.min(4095,fr*1152-N-(DELAY-529)));done(id3(o.tag||{}).concat([tag(all,fr,bytes,o.kbps,pad,N),all]))})()}
if(worker){W.onmessage=function(e){var d=e.data;try{importScripts(d.lame)}catch(x){W.postMessage({err:1});return}mp3(d.L,d.R,d.o,function(p,go){W.postMessage({p:p});go()},function(a){W.postMessage({done:a})})};return}
function need(u){return W.lamejs?Promise.resolve():new Promise(function(y,f){var s=document.createElement('script');s.src=u;s.onload=y;s.onerror=f;document.head.appendChild(s)})}
var U=function(f){return new URL(f,document.baseURI).href};
S.mp3=function(r,o,say){var a=pcm(r),run=function(){return need(U('snd/lamejs.iife.js')).then(function(){return new Promise(function(y){mp3(a[0],a[1],o,function(p,go){say&&say(p);setTimeout(go,0)},y)})})};
 return new Promise(function(y,f){var w,ok=false;try{w=new Worker(U('sound-out.js'))}catch(e){return run().then(y,f)}
  var back=function(){if(ok)return;ok=true;w.terminate();run().then(y,f)};w.onerror=back;w.onmessage=function(e){var d=e.data;if(d.err)back();else if(d.done){ok=true;w.terminate();y(d.done)}else say&&say(d.p)};w.postMessage({L:a[0],R:a[1],o:o,lame:U('snd/lamejs.iife.js')})}).then(function(a){return new Blob(a,{type:'audio/mpeg'})})};
function pcm(r){return r.ch.map(function(x){var o=new Int16Array(x.length);for(var i=0;i<x.length;i++){var v=x[i]*32767+(Math.random()-Math.random())*.5;o[i]=v<-32768?-32768:v>32767?32767:Math.round(v)}return o})}
/* ---- 크기 ---- */
function biq(x,b,a){var y=new Float32Array(x.length),x1=0,x2=0,y1=0,y2=0;for(var i=0;i<x.length;i++){var v=x[i],o=b[0]*v+b[1]*x1+b[2]*x2-a[0]*y1-a[1]*y2;x2=x1;x1=v;y2=y1;y1=o;y[i]=o}return y}
S.lufs=function(ch,sr){var K=Math.tan(Math.PI*1681.974450955533/sr),Q=.7071752369554196,Vh=Math.pow(10,3.999843853973347/20),Vb=Math.pow(Vh,.4996667741545416),d=1+K/Q+K*K,b=[(Vh+Vb*K/Q+K*K)/d,2*(K*K-Vh)/d,(Vh-Vb*K/Q+K*K)/d],a=[2*(K*K-1)/d,(1-K/Q+K*K)/d];
 K=Math.tan(Math.PI*38.13547087602444/sr);Q=.5003270373238773;d=1+K/Q+K*K;var a2=[2*(K*K-1)/d,(1-K/Q+K*K)/d],h=Math.round(sr*.1),n=Math.floor(ch[0].length/h),e=new Float64Array(n);
 ch.forEach(function(x){var y=biq(biq(x,b,a),[1,-2,1],a2);for(var i=0;i<n;i++){var s=0;for(var j=i*h,z=j+h;j<z;j++)s+=y[j]*y[j];e[i]+=s/h}});
 var B=[];for(var i=0;i+4<=n;i++)B.push((e[i]+e[i+1]+e[i+2]+e[i+3])/4);if(!B.length&&n){var s=0;e.forEach(function(v){s+=v});B=[s/n]}
 var L=function(v){return-.691+10*Math.log10(v+1e-12)},avg=function(q){return q.length?q.reduce(function(s,v){return s+v},0)/q.length:0},g=B.filter(function(v){return L(v)>-70}),t=L(avg(g))-10;g=g.filter(function(v){return L(v)>t});return g.length?L(avg(g)):-70};
// 마루: 점과 점 사이 값까지 어림해서 잰다(사이 값은 여덟 점으로)
var H=[-.0178,.0533,-.1318,.6041,.6041,-.1318,.0533,-.0178];(function(){var s=0;for(var i=0;i<8;i++){var x=i-3.5,w=.5+.5*Math.cos(Math.PI*x/4.2);H[i]=Math.sin(Math.PI*x)/(Math.PI*x)*w;s+=H[i]}for(i=0;i<8;i++)H[i]/=s})();
function peaks(ch){var n=ch[0].length,p=new Float32Array(n);ch.forEach(function(x){for(var i=0;i<n;i++){var v=Math.abs(x[i]),m=0;if(i>3&&i<n-4){for(var k=0;k<8;k++)m+=H[k]*x[i-3+k];m=Math.abs(m)}else m=0;if(m>v)v=m;if(v>p[i])p[i]=v;if(m>p[i+1])p[i+1]=m}});return p}
S.peak=function(ch){var p=peaks(ch),m=0;for(var i=0;i<p.length;i++)if(p[i]>m)m=p[i];return m};
// 천장을 넘는 곳만 앞서 내다보고 눌러 준다. 도는 소리는 둥글게 두 바퀴 돌려 이음매를 맞춘다
function limit(ch,gain,C,loop){var p=peaks(ch),n=p.length,A=176,rel=1-Math.exp(-1/(44100*.09)),g=new Float32Array(n),r=1,i,q,hitn=0,pass=loop?2:1;
 var need=new Float32Array(n);for(i=0;i<n;i++){var v=p[i]*gain;need[i]=v>C?C/v:1;if(v>C)hitn++}
 if(hitn){var mn=new Float32Array(n),dq=new Int32Array(n+A*2+2),h=0,t=0,at=function(j){return loop?need[(j%n+n)%n]:j>=0&&j<n?need[j]:1};
  for(i=-A;i<n+A;i++){q=at(i);while(t>h&&at(dq[t-1])>=q)t--;dq[t++]=i;if(i>=A){while(dq[h]<i-2*A)h++;mn[i-A]=at(dq[h])}}
  for(q=0;q<pass;q++)for(i=0;i<n;i++){r=r+(1-r)*rel;if(mn[i]<r)r=mn[i];g[i]=r}
  var sum=0,W2=A*2+1,G=function(j){return loop?g[(j%n+n)%n]:g[j<0?0:j>=n?n-1:j]},o=new Float32Array(n);for(i=-A;i<=A;i++)sum+=G(i);for(i=0;i<n;i++){o[i]=sum/W2;sum+=G(i+A+1)-G(i-A)}g=o}
 else for(i=0;i<n;i++)g[i]=1;
 return ch.map(function(x){var y=new Float32Array(n);for(var i=0;i<n;i++){var v=x[i]*gain*g[i];y[i]=v>C?C:v<-C?-C:v}return y})}
// 마무리: 목표 크기(LUFS)에 맞추고 천장(-1dB)을 넘지 않게
S.master=function(r,target){var C=.885,L=S.lufs(r.loop?r.ch.map(function(x){var y=new Float32Array(x.length*2);y.set(x);y.set(x,x.length);return y}):r.ch,r.rate),gain,ch=r.ch,now;
 if(L<=-69)return{ch:r.ch,rate:r.rate,loop:r.loop,sec:r.sec,lufs:L,peak:S.peak(r.ch)};
 if(target==null){gain=C/Math.max(1e-4,S.peak(r.ch));gain=Math.min(gain,4);ch=limit(r.ch,gain,C,r.loop)}
 else{gain=Math.pow(10,(target-L)/20);for(var k=0;k<3;k++){ch=limit(r.ch,gain,C,r.loop);now=S.lufs(ch,r.rate);if(Math.abs(target-now)<.15||gain>12)break;gain*=Math.pow(10,(target-now)/20)}}
 return{ch:ch,rate:r.rate,loop:r.loop,sec:r.sec,lufs:S.lufs(ch,r.rate),peak:S.peak(ch)}};
/* ---- WAV ---- */
S.wav=function(r,o){o=o||{};var times=o.times||1,bit=o.bits||16,by=bit/8,n=r.ch[0].length,size=n*2*by,b=new ArrayBuffer(44+size*times),v=new DataView(b),u=new Uint8Array(b),w=function(p,s){for(var i=0;i<4;i++)v.setUint8(p+i,s.charCodeAt(i))},sr=r.rate||44100;
 w(0,'RIFF');v.setUint32(4,36+size*times,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2*by,true);v.setUint16(32,2*by,true);v.setUint16(34,bit,true);w(36,'data');v.setUint32(40,size*times,true);
 var p=44,i,c,x;if(bit===16){var a=pcm(r),q=new Int16Array(b,44,n*2);for(i=0;i<n;i++){q[i*2]=a[0][i];q[i*2+1]=a[1][i]}}
 else for(i=0;i<n;i++)for(c=0;c<2;c++){x=Math.round(Math.max(-1,Math.min(1,r.ch[c][i]))*8388607);u[p++]=x&255;u[p++]=x>>8&255;u[p++]=x>>16&255}
 for(i=1;i<times;i++)u.copyWithin(44+i*size,44,44+size);return new Blob([b],{type:'audio/wav'})};
/* ---- ZIP (누르지 않고 담기만) ---- */
var CT;function crc32(u){if(!CT){CT=new Uint32Array(256);for(var n=0;n<256;n++){for(var c=n,k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CT[n]=c}}for(var x=-1,i=0;i<u.length;i++)x=CT[(x^u[i])&255]^(x>>>8);return(x^-1)>>>0}
S.zip=function(files){return Promise.all(files.map(function(f){return f[1].arrayBuffer()})).then(function(B){var out=[],cen=[],off=0,T=new TextEncoder();files.forEach(function(f,i){var u=new Uint8Array(B[i]),n=T.encode(f[0]),c=crc32(u),h=new DataView(new ArrayBuffer(30)),z=new DataView(new ArrayBuffer(46));
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,u.length,true);h.setUint32(22,u.length,true);h.setUint16(26,n.length,true);
  z.setUint32(0,0x02014b50,true);z.setUint16(4,20,true);z.setUint16(6,20,true);z.setUint16(8,0x800,true);z.setUint16(14,0x21,true);z.setUint32(16,c,true);z.setUint32(20,u.length,true);z.setUint32(24,u.length,true);z.setUint16(28,n.length,true);z.setUint32(42,off,true);
  out.push(h.buffer,n,u);cen.push(z.buffer,n);off+=30+n.length+u.length});var cs=cen.reduce(function(s,x){return s+(x.byteLength)},0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);return new Blob(out.concat(cen,[e.buffer]),{type:'application/zip'})})};
/* ---- MIDI ---- */
S.midi=function(s,plan){var TP=24*4,ev={},names={k:'Kick',s:'Snare',h:'Hat',x:'Perc',b:'Bass',l:'Lead',p:'Pad'},NO={k:36,s:38,h:42,x:75},VL=[0,52,92,118];S.T.forEach(function(t){ev[t]=[]});
 plan.forEach(function(z,bar){var p=S.eff(s,s.pt[z[0]]),on=z[1]||function(){return 1},b=z[2]==null?bar%4:z[2];for(var k=0;k<16;k++){var q=b*16+k,t=bar*16*24+k*24+(k%2?Math.round(24*s.sw/100*.36):0);
   'kshx'.split('').forEach(function(r){if(p.dr[r][q]&&on(r))ev[r].push([t,NO[r],VL[p.dr[r][q]],12])});
   if(k===0&&on('p'))S.chord(s,p,b).forEach(function(c,i){var m=c+48+s.key+(i?12:0);while(m>70)m-=12;ev.p.push([t,m,70,16*24-2])});
   if(p.bs[q]&&on('b')){for(var j=1;j<6&&k+j<16&&!p.bs[q+j];j++);ev.b.push([t,S.bass(s,p,b,p.bs[q]-1),VL[p.bv[q]||2],Math.round(j*24*.92)])}
   if(p.ld[q]&&on('l'))for(var r=0;r<8;r++)if(p.ld[q]>>r&1)ev.l.push([t,S.row(s,r)+(s.kit.l==='bell'||s.kit.l==='glass'?12:0),VL[p.lv[q]||2],Math.round(24*S.LEN[s.ll==null?1:s.ll])])}});
 var vl=function(n){var a=[n&127];while(n>>=7)a.unshift(n&127|128);return a},be=function(n,k){var a=[];while(k--)a.push(n>>k*8&255);return a},str=function(x){return x.split('').map(function(c){return c.charCodeAt(0)})},trk=function(a){a=a.concat([0,255,47,0]);return str('MTrk').concat(be(a.length,4),a)},
 o=str('MThd').concat(be(6,4),be(1,2),be(S.T.length+1,2),be(TP,2),trk([0,255,81,3].concat(be(Math.round(6e7/s.bpm),3),[0,255,88,4,4,2,24,8])));
 S.T.forEach(function(t){var ch='kshx'.indexOf(t)>=0?9:{b:0,l:1,p:2}[t],m=[];ev[t].forEach(function(e){m.push([e[0],1,[144|ch,e[1],e[2]]],[e[0]+e[3],0,[128|ch,e[1],0]])});m.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});var a=[0,255,3].concat(vl(names[t].length),str(names[t])),z=0;m.forEach(function(e){a=a.concat(vl(e[0]-z),e[2]);z=e[0]});o=o.concat(trk(a))});
 return new Blob([new Uint8Array(o)],{type:'audio/midi'})};
S._={mp3:mp3,limit:limit,tag:tag};
})(typeof self!=='undefined'?self:this);
