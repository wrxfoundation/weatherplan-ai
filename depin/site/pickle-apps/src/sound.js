/* 날씨 소리: 녹음 파일 없이 그 자리에서 만든다. 이어 붙인 자리가 들리지 않게 끝을 처음으로 감는다 */
var AC=null,OUT=null,BUF={};
function ac(){if(!AC){var A=window.AudioContext||window.webkitAudioContext;if(!A)return null;AC=new A();OUT=AC.createGain();var c=AC.createDynamicsCompressor();c.threshold.value=-14;OUT.connect(c);c.connect(AC.destination)}if(AC.state==='suspended')AC.resume();return AC}
function rnd(a,b){return a+Math.random()*(b-a)}
function pink(n){var o=new Float32Array(n),a=0,b=0,c=0,f=Math.min(n>>2,24000),i,w,x=new Float32Array(n+f);for(i=0;i<n+f;i++){w=Math.random()*2-1;a=.99765*a+w*.099046;b=.963*b+w*.2965164;c=.57*c+w*1.0526913;x[i]=(a+b+c+w*.1848)*.16}for(i=0;i<n;i++)o[i]=i<f?x[i]*(i/f)+x[n+i]*(1-i/f):x[i];return o}
function brown(n){var p=pink(n),o=new Float32Array(n),l=0,i,k;for(k=0;k<2;k++)for(i=0;i<n;i++){l+=(p[i]-l)*.06;o[i]=l*4.5}return o}
/* 짧은 소리 하나를 고리에 얹는다: 주파수 f, 길이 d초, 크기 g, 잡음 몫 z, 음이 오르는 정도 u */
function tick(b,sr,t,f,d,g,z,u){var n=b.length,s=Math.floor(t*sr),m=Math.floor(d*sr*5),ph=0,i,e;for(i=0;i<m;i++){e=Math.exp(-i/(d*sr))*Math.min(1,i/(sr*.0006));ph+=6.28318*f*(1+(u||0)*i/m)/sr;b[(s+i)%n]+=g*e*((1-z)*Math.sin(ph)+z*(Math.random()*2-1))}}
var MAKE={
 rain:[9,function(b,sr,n){var p=pink(n),l=0,i;for(i=0;i<n;i++){l+=(p[i]-l)*.09;b[i]=(p[i]-l)*1.05}for(i=0;i<1300;i++)tick(b,sr,rnd(0,9),rnd(1700,6200),rnd(.001,.0035),Math.pow(Math.random(),3)*.24,.35)}],
 roof:[9,function(b,sr){for(var i=0;i<330;i++)tick(b,sr,rnd(0,9),rnd(210,900),rnd(.006,.018),Math.pow(Math.random(),2)*.36+.03,.22);for(i=0;i<420;i++)tick(b,sr,rnd(0,9),rnd(1200,3200),rnd(.001,.003),Math.random()*.08,.6)}],
 wind:[14,function(b,sr,n){var p=brown(n),k=rnd(0,6);for(var i=0;i<n;i++){var t=i/n*6.28318;b[i]=p[i]*(.62+.26*Math.sin(t*2+k)+.16*Math.sin(t*5+k*2))*1.5}}],
 wave:[20,function(b,sr,n){var p=pink(n),q=brown(n),l=0;for(var i=0;i<n;i++){var u=(i/n*2.0001)%1,e=u<.28?Math.pow(u/.28,2.2):Math.pow(1-(u-.28)/.72,1.9);l+=(p[i]-l)*(.05+.45*e);b[i]=l*e*1.35+q[i]*(.18+.3*e)}}],
 fire:[11,function(b,sr,n){var q=brown(n);for(var i=0;i<n;i++)b[i]=q[i]*.42;for(i=0;i<150;i++)tick(b,sr,rnd(0,11),rnd(900,3600),rnd(.0008,.004),Math.pow(Math.random(),3)*.75+.02,.8);for(i=0;i<9;i++){var t=rnd(0,11);for(var k=0;k<6;k++)tick(b,sr,t+rnd(0,.12),rnd(500,2200),rnd(.002,.006),rnd(.1,.45),.7)}}],
 stream:[10,function(b,sr,n){var p=pink(n),l=0;for(var i=0;i<n;i++){l+=(p[i]-l)*.16;b[i]=l*.5}for(i=0;i<900;i++)tick(b,sr,rnd(0,10),rnd(380,1500),rnd(.006,.02),Math.pow(Math.random(),2)*.11,.02,rnd(.1,.7))}],
 cricket:[12,function(b,sr,n){[[4150,.52,3,.045,.075],[4820,.74,5,.028,.05],[3560,1.5,9,.05,.04]].forEach(function(c){var per=12/Math.round(12/c[1]),o=rnd(0,per);for(var t=0;t<11.99;t+=per)for(var k=0;k<c[2];k++){var s=Math.floor((t+o+k*c[3])*sr),m=Math.floor(c[3]*.72*sr);for(var i=0;i<m;i++)b[(s+i)%n]+=c[4]*Math.sin(3.14159*i/m)*Math.sin(6.28318*c[0]*i/sr)}})}],
 chime:[24,function(b,sr){[1.2,2.1,9.6,10.3,11.4,18.8].forEach(function(t){var f=pick([1174,1318,1568,1760]),g=rnd(.1,.22);[[1,.62],[2.76,.3],[5.4,.13],[1.004,.6]].forEach(function(p,i){tick(b,sr,t+rnd(0,.4),f*p[0],p[1],g/(i+1.4),0)})})}],
 snow:[8,function(b,sr){for(var s=0;s<10;s++){var t=s*.8,g=s%2?1:.86;for(var k=0;k<46;k++){var x=Math.random();tick(b,sr,t+.05+x*.3,rnd(700,2600),rnd(.002,.007),g*.17*Math.sin(3.14*x)*Math.random()+.01,.72)}tick(b,sr,t+.02,95,.03,.24*g,.2)}}]};
function buf(k){if(BUF[k])return BUF[k];var c=ac(),m=MAKE[k],sr=c.sampleRate,n=Math.floor(m[0]*sr),b=c.createBuffer(2,n,sr);m[1](b.getChannelData(0),sr,n);if(k==='chime'||k==='cricket'||k==='snow')b.getChannelData(1).set(b.getChannelData(0));else m[1](b.getChannelData(1),sr,n);return BUF[k]=b}
/* 소리 켜기 · 크기 바꾸기. 0이면 천천히 줄이고 끈다 */
var LIVE={};
function level(k,v,s){var c=ac();if(!c)return;s=s==null?.8:s;var L=LIVE[k];if(!v&&!L)return;if(!L){L=LIVE[k]={g:c.createGain()};L.g.gain.value=0;L.g.connect(OUT);if(k==='thunder'){(function roll(){L.t=setTimeout(function(){boom(L.g);roll()},L.n?rnd(9000,26000):900);L.n=1})()}else{L.s=c.createBufferSource();L.s.buffer=buf(k);L.s.loop=true;L.s.connect(L.g);L.s.start(0,Math.random()*3)}}
 var p=L.g.gain,t=c.currentTime;p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(v*v*1.25,t+s);clearTimeout(L.x);if(!v){L.x=setTimeout(function(){clearTimeout(L.t);try{L.s&&L.s.stop()}catch(e){}L.g.disconnect();if(LIVE[k]===L)delete LIVE[k]},s*1000+80)}}
function hush(s){Object.keys(LIVE).forEach(function(k){level(k,0,s)})}
function boom(to){var c=ac(),sr=c.sampleRate,d=rnd(4.5,7.5),n=Math.floor(d*sr),b=c.createBuffer(1,n,sr),x=b.getChannelData(0),q=brown(n),r=[];for(var i=0;i<5;i++)r.push([rnd(0,d*.55),rnd(.35,1.4),rnd(.4,1)]);for(i=0;i<n;i++){var t=i/sr,e=0;r.forEach(function(k){if(t>k[0])e+=k[2]*Math.min(1,(t-k[0])*14)*Math.exp(-(t-k[0])/k[1])});x[i]=q[i]*e*1.7*Math.min(1,(d-t)*2)}var s=c.createBufferSource(),f=c.createBiquadFilter(),p=c.createStereoPanner?c.createStereoPanner():null;f.type='lowpass';f.frequency.value=rnd(170,520);s.buffer=b;s.connect(f);if(p){p.pan.value=rnd(-.6,.6);f.connect(p);p.connect(to||OUT)}else f.connect(to||OUT);s.start();return d}
/* 한 번 나는 소리 */
function shot(sec,fill,g){var c=ac();if(!c)return;var sr=c.sampleRate,n=Math.floor(sec*sr),b=c.createBuffer(1,n,sr);fill(b.getChannelData(0),sr);var s=c.createBufferSource(),v=c.createGain();s.buffer=b;v.gain.value=g||1;s.connect(v);v.connect(OUT);s.start()}
