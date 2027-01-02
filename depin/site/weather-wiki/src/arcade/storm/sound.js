// 소리는 파일 없이 웹 오디오로 만든다. 비와 바람, 불은 잡음을 걸러 내고, 장단은 재난이 셀수록 겹이 는다
const mid=n=>440*2**((n-69)/12);
const ROOT={thunder:45,gust:47,hail:50,dust:43,blizzard:45,tornado:42,heat:48,flood:43,icerain:47,fog:50,drought:43,cold:45,slide:40,fire:42,tsunami:40,typhoon:38};
const LINE=[[0,7,3,7,10,7,3,7],[0,7,12,10,7,3,5,7],[0,3,7,12,10,7,5,3],[0,0,7,7,8,7,5,3]];
export function makeSound(){let X=null,out,rev,noise,mus,L={},next=0,beat=0,on=true,st={root:45,k:null,lv:0,hp:1,play:false},last={};
  const A={get on(){return on}};
  A.start=()=>{if(X){if(X.state!=='running')X.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;X=new C();
    const cmp=X.createDynamicsCompressor();cmp.threshold.value=-15;cmp.ratio.value=6;cmp.connect(X.destination);out=X.createGain();out.gain.value=on?.9:0;out.connect(cmp);
    const sr=X.sampleRate,ir=X.createBuffer(2,sr*1.8,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3}rev=X.createConvolver();rev.buffer=ir;const rg=X.createGain();rg.gain.value=.34;rev.connect(rg);rg.connect(out);mus=X.createGain();mus.gain.value=.8;mus.connect(out);mus.connect(rev);
    noise=X.createBuffer(1,sr*3,sr);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    for(const[n,t,f,q]of[['rain','bandpass',3400,.35],['wind','bandpass',420,1.1],['hi','highpass',3600,.4],['fire','bandpass',900,.8],['low','lowpass',110,.7]]){const s=X.createBufferSource();s.buffer=noise;s.loop=true;const F=X.createBiquadFilter();F.type=t;F.frequency.value=f;F.Q.value=q;const g=X.createGain();g.gain.value=0;s.connect(F);F.connect(g);g.connect(out);s.start(0,Math.random()*2);L[n]=[F,g]}next=X.currentTime+.1};
  A.set=v=>{on=v;if(X)out.gain.setTargetAtTime(v?.9:0,X.currentTime,.05)};A.hush=b=>{if(X)b?X.suspend():X.resume()};
  const tone=(f,t,a,len,type='sine',dst=mus,atk=.006,to)=>{const o=X.createOscillator(),g=X.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len*.9);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+atk);g.gain.exponentialRampToValueAtTime(.0004,t+len);o.connect(g);g.connect(dst);o.start(t);o.stop(t+len+.05)};
  const nb=(t,len,f0,f1,a,type='lowpass',q=.6,atk=.008)=>{const s=X.createBufferSource();s.buffer=noise;s.loop=true;const F=X.createBiquadFilter();F.type=type;F.Q.value=q;F.frequency.setValueAtTime(f0,t);F.frequency.exponentialRampToValueAtTime(f1,t+len);const g=X.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+atk);g.gain.exponentialRampToValueAtTime(.0005,t+len);s.connect(F);F.connect(g);g.connect(out);g.connect(rev);s.start(t,Math.random()*2);s.stop(t+len+.05)};
  const bell=(n,t,a)=>{tone(mid(n),t,a,1.1);tone(mid(n)*2.005,t,a*.4,.7)};
  // 여덟째 음표마다: 북과 낮은 줄이 재난의 박자를 끌고 간다
  const tick=t=>{const e=60/(st.k?126+st.lv*5:96)/2,b=beat&15,r=st.root,bar=beat>>4,P=LINE[bar%4];
    if(st.play){if(st.k){if(b%4===0||b===6&&st.lv>.5||b===14)tone(112,t,.42,.2,'sine',out,.003,42);if(b%8===4){nb(t,.15,1900,1400,.15,'bandpass',.8);tone(190,t,.1,.1,'triangle',out,.002,120)}if(b%2===1||st.lv>.8)nb(t,.035,8000,8000,b%4===3?.05:.03,'highpass');
        tone(mid(r+(b%8===6?P[b>>1]:0)),t,.15,e*1.5,'sawtooth',lp(),.005);if(st.lv>.3||b%4===2)tone(mid(r+24+P[b%8]),t,.05,.24,'square',lp2(),.004);if(b===0)for(const i of[0,7,bar%2?10:3])tone(mid(r+24+i),t,.04,e*15,'triangle',mus,.3)}
      else{if(b%4===0)tone(mid(r+24+[0,7,12,7][b>>2]),t,.08,.7,'triangle');if(b===0)tone(mid(r),t,.12,1.6)}if(st.hp<.3&&b%4===0){tone(62,t,.3,.14,'sine',out,.004,44)}}
    else if(b%4===0&&Math.random()<.75)tone(mid(69+[0,3,5,7,10][Math.random()*5|0]),t,.045,1,'triangle');beat++;return e};
  let F1,F2;const lp=()=>F1||(F1=X.createBiquadFilter(),F1.type='lowpass',F1.frequency.value=420,F1.Q.value=3,F1.connect(mus),F1),lp2=()=>F2||(F2=X.createBiquadFilter(),F2.type='lowpass',F2.frequency.value=1500,F2.connect(mus),F2);
  A.frame=(s,play)=>{if(!X||X.state!=='running')return;const t=X.currentTime;st.play=play;st.k=s.kind;st.lv=s.lvl||0;st.hp=s.hp/s.max;st.root=ROOT[s.kind||s.up?.[0]]||45;while(next<t+.14){if(next<t-.3)next=t+.03;next+=tick(next)}
    const z=play?1:.2,G=(n,v,f)=>{L[n][1].gain.setTargetAtTime(Math.min(.4,v)*z,t,.12);if(f)L[n][0].frequency.setTargetAtTime(f,t,.15)},fires=s.hz.filter(h=>h.k==='fire'&&Math.hypot(h.x-s.x,h.y-s.y)<260).length,tor=s.hz.filter(h=>h.k==='tor').reduce((m,h)=>Math.max(m,1-Math.hypot(h.x-s.x,h.y-s.y)/420),0),ts=s.high?.w&&!s.high.done?Math.max(0,1-Math.abs((s.x-s.high.w.x)*s.high.w.ux+(s.y-s.high.w.y)*s.high.w.uy)/1200):0,lane=s.hz.some(h=>h.k==='lane'&&h.t<1)?1:0;
    G('rain',s.rain*.13);G('wind',s.gw*.2+tor*.25+(s.eye?.14:0)+(s.puff?.25:0),300+s.gw*420+tor*260+Math.sin(t*1.7)*70);G('hi',s.snow*.05+s.gw*.025);G('fire',Math.min(1,fires*.14+s.warm*.35)*(.12+.07*Math.random()),700+Math.random()*900);G('low',ts*.9+tor*.35+lane*.5)};
  A.ev=(n,a,b)=>{if(!X||X.state!=='running')return;const t=X.currentTime+.004,r=st.root;if(t-(last[n]||0)<({get:.028,hail:.05,near:.07,thud:.05}[n]||.02))return;last[n]=t;
    if(n==='bolt'){const q=Math.max(.14,1-a/480);nb(t,.12,7000,1500,.55*q,'highpass');nb(t+.01,1.9,1100,60,1.1*q);tone(90,t,.5*q,.5,'sine',out,.003,34)}
    if(n==='hail'){const q=Math.max(.1,1-b/420);nb(t,a?.12:.05,a?1500:3800,a?300:2600,(a?.3:.1)*q,a?'lowpass':'bandpass',1);if(a)tone(170,t,.14*q,.1,'sine',out,.002,70)}
    if(n==='hurt'){nb(t,.22,1600,200,.5);tone(210,t,.34,.28,'square',lp2(),.003,60)}if(n==='block'){tone(mid(r+36),t,.18,.3,'triangle');nb(t,.1,2600,1400,.2,'bandpass')}
    if(n==='near'){tone(mid(r+36),t,.1,.12,'triangle',mus,.003,mid(r+43))}if(n==='roll')nb(t,.24,500,1900,.2,'bandpass',.9,.05);
    if(n==='get'){const k=[0,2,3,5,7,8,10][Math.floor(a*13)%7]+12*Math.floor(a*13/7);tone(mid(r+36+k),t,.085,.16,'triangle')}
    if(n==='level')[0,4,7,12,16].forEach((d,i)=>bell(r+36+d,t+i*.06,.13));if(n==='take')[0,7,12].forEach((d,i)=>bell(r+36+d,t+i*.05,.12));if(n==='tea')[0,4,7].forEach((d,i)=>bell(r+31+d,t+i*.07,.12));
    if(n==='wave'){const R=ROOT[a]||45;tone(mid(R),t,.3,1.6,'sawtooth',lp(),.02);[0,7,12].forEach((d,i)=>tone(mid(R+24+d),t+i*.1,.12,.9,'triangle'));nb(t,1.1,200,2400,.12,'bandpass',.7,.5)}
    if(n==='calm')[0,4,7,11,14].forEach((d,i)=>bell(r+24+d,t+i*.1,.1));if(n==='thud')nb(t,.12,700,160,.28);if(n==='tree'){nb(t,.5,2200,300,.3,'bandpass',.8);tone(80,t+.3,.3,.3,'sine',out,.003,40)}
    if(n==='quake'){nb(t,.7,300,50,.9);tone(60,t,.4,.5,'sine',out,.004,30)}if(n==='rumble')nb(t,1.5,90,220,.7,'lowpass',1,.8);if(n==='slide')nb(t,1.5,700,80,.9,'lowpass',.7,.06);
    if(n==='puff')nb(t,1.25,250,1500,.2,'bandpass',1,1);if(n==='gustwall')nb(t,1.4,500,1300,.3,'bandpass',.6,.25);if(n==='surge')nb(t,1.8,a==='frost'?5000:300,a==='frost'?2400:1400,.22,'bandpass',.6,.9);
    if(n==='tsunami'){for(let i=0;i<3;i++)tone(mid(r+24),t+i*.42,.14,.36,'sawtooth',lp2(),.03,mid(r+31));nb(t,4,70,260,.6,'lowpass',.8,3.4)}
    if(n==='ping'){tone(150,t,.34,.22,'sine',out,.003,90);tone(150,t+.24,.3,.22,'sine',out,.003,90)}if(n==='blaze')nb(t,.9,400,1800,.25,'bandpass',.7,.3);
    if(n==='over'){[0,-2,-5,-12].forEach((d,i)=>tone(mid(r+24+d),t+i*.18,.16,.9,'triangle'));nb(t,1.2,900,60,.5)}if(n==='ui')tone(mid(r+36),t,.08,.1,'triangle')};
  return A}
