// 소리는 파일 없이 웹 오디오로 만든다. 오르는 바람일수록 음이 잦고 높아지는 것은 실제 활공기의 승강계 소리에서 가져온 생각이다
const SC=[0,2,4,7,9],mid=n=>440*2**((n-69)/12);
// 지역마다 화음 넷(반음 번호의 밑음과 쌓는 음)
const CH={field:[[50,[0,7,14,16]],[55,[0,7,12,16]],[59,[0,7,10,15]],[57,[0,7,12,14]]],ridge:[[55,[0,7,14,16]],[50,[0,7,12,16]],[52,[0,7,10,15]],[57,[0,5,12,14]]],
 shower:[[59,[0,7,10,15]],[55,[0,7,12,16]],[50,[0,7,14,16]],[57,[0,5,7,14]]],storm:[[52,[0,7,10,15]],[55,[0,7,12,16]],[59,[0,7,10,14]],[57,[0,5,7,12]]],
 sea:[[57,[0,7,14,16]],[50,[0,7,14,16]],[54,[0,7,10,15]],[52,[0,5,10,14]]],wave:[[54,[0,7,10,15]],[50,[0,7,14,16]],[57,[0,7,12,14]],[52,[0,7,10,14]]]};
const BASE={field:62,ridge:67,shower:62,storm:64,sea:69,wave:69};
export function makeSound(){
  let X=null,out,rev,noise,wind,windF,windG,hiss,hissG,rain,rainG,mus,next=0,beat=0,on=true,st={k:'field',w:0,v:30,chain:0,day:1,play:false},pi=0;
  const A={get on(){return on}};
  A.start=()=>{if(X){if(X.state!=='running')X.resume();return}
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;X=new C();
    const cmp=X.createDynamicsCompressor();cmp.threshold.value=-16;cmp.ratio.value=5;cmp.connect(X.destination);out=X.createGain();out.gain.value=on?.9:0;out.connect(cmp);
    const sr=X.sampleRate,ir=X.createBuffer(2,sr*2.6,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**2.8}
    rev=X.createConvolver();rev.buffer=ir;const rg=X.createGain();rg.gain.value=.5;rev.connect(rg);rg.connect(out);
    mus=X.createGain();mus.gain.value=.85;mus.connect(out);mus.connect(rev);
    const nb=X.createBuffer(1,sr*3,sr),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noise=nb;
    const loop=(type,f,q)=>{const s=X.createBufferSource();s.buffer=nb;s.loop=true;const F=X.createBiquadFilter();F.type=type;F.frequency.value=f;F.Q.value=q;const g=X.createGain();g.gain.value=0;s.connect(F);F.connect(g);g.connect(out);s.start(0,Math.random()*2);return[F,g]};
    [windF,windG]=loop('bandpass',420,.7);[hiss,hissG]=loop('highpass',2600,.4);[rain,rainG]=loop('bandpass',3200,.35);next=X.currentTime+.1};
  A.set=v=>{on=v;if(X)out.gain.setTargetAtTime(v?.9:0,X.currentTime,.05)};
  A.hush=b=>{if(X)b?X.suspend():X.resume()};
  const tone=(f,t,a,len,type='sine',dst=mus,atk=.006)=>{const o=X.createOscillator(),g=X.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+atk);g.gain.exponentialRampToValueAtTime(.0004,t+len);o.connect(g);g.connect(dst);o.start(t);o.stop(t+len+.05);return o};
  const pluck=(n,t,a)=>{tone(mid(n),t,a,.55,'triangle');tone(mid(n)*2,t,a*.35,.3);tone(mid(n)*3.01,t,a*.1,.12)};
  const bell=(n,t,a)=>{tone(mid(n),t,a,1.5);tone(mid(n)*2.005,t,a*.45,1);tone(mid(n)*3.9,t,a*.16,.4)};
  const burst=(t,len,f0,f1,a,type='lowpass',q=.6)=>{const s=X.createBufferSource();s.buffer=noise;s.loop=true;const F=X.createBiquadFilter();F.type=type;F.Q.value=q;F.frequency.setValueAtTime(f0,t);F.frequency.exponentialRampToValueAtTime(f1,t+len);const g=X.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.012);g.gain.exponentialRampToValueAtTime(.0005,t+len);s.connect(F);F.connect(g);g.connect(out);g.connect(rev);s.start(t,Math.random()*2);s.stop(t+len+.05)};
  const deg=(i,k)=>BASE[k]+SC[(i%5+5)%5]+12*Math.floor(i/5);
  // 여덟째 음표마다 한 번 불려 반주를 잇는다
  const tick=t=>{const e=60/104/2,k=st.k,bar=beat>>4,ch=CH[k][bar%4],b=beat&15,day=st.day;
    if(b===0){const[r,iv]=ch;for(const i of iv)for(const dt of[-4,5]){const o=X.createOscillator(),g=X.createGain(),F=X.createBiquadFilter();o.type='sawtooth';o.frequency.value=mid(r+i);o.detune.value=dt;F.type='lowpass';F.frequency.value=380+900*Math.max(0,day)+70*Math.min(8,st.chain);const L=e*16;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.021,t+L*.35);g.gain.linearRampToValueAtTime(0,t+L*1.12);o.connect(F);F.connect(g);g.connect(mus);o.start(t);o.stop(t+L*1.15)}}
    if(st.play){if(b===0||b===10&&st.chain>1)tone(mid(ch[0]-12),t,.17,.9,'sine',out,.012);
      if(st.chain>=3&&b%4===0){const o=tone(118,t,.3,.22,'sine',out,.003);o.frequency.exponentialRampToValueAtTime(44,t+.16)}
      if(st.chain>=3&&b%2===1)burst(t,.05,7000,7000,.035+(b%4===3?.02:0),'highpass');
      if(st.chain>=6&&b%8===4)burst(t,.16,1900,1500,.11,'bandpass',.9);
      if(st.chain>=9&&b%2===0)pluck(ch[0]+12+ch[1][(beat>>1)%4],t,.045);
      const w=st.w;if(w>2){const ev=w>15?1:w>8?(b%2?0:1)||(b%8===3):b%4===0||b%8===6;if(ev){const top=Math.min(9,2+w*.42)|0;pi=(pi+1+(Math.random()<.3?1:0))%(top+1);pluck(deg(pi,k),t,.1+Math.min(.07,w*.004))}}
      else if(w<-4&&b%8===0){tone(mid(deg(-3-(b>>3),k)),t,.05,.7,'sine')}}
    else if(b%4===0&&Math.random()<.7)pluck(deg(Math.random()*8|0,k),t,.05);
    beat++;return e};
  A.frame=(s,play,k)=>{if(!X||X.state!=='running')return;const t=X.currentTime;if(s){st.w+=(s.w-st.w)*.35;st.v=s.v;st.chain=s.chain;st.day=s.raw}st.play=play;st.k=k||'field';
    while(next<t+.14){if(next<t-.3)next=t+.03;next+=tick(next)}
    const v=st.v,z=play?1:.25;windF.frequency.setTargetAtTime(240+v*15,t,.08);windG.gain.setTargetAtTime(z*Math.min(.3,.02+(v/92)**1.7*.5),t,.08);hissG.gain.setTargetAtTime(z*Math.max(0,(v-36)/56)**1.6*.085,t,.08);rainG.gain.setTargetAtTime(play&&s?s.wet*.13:0,t,.12);hiss.frequency.value=2600};
  A.ev=(n,a,b)=>{if(!X||X.state!=='running')return;const t=X.currentTime+.005,k=st.k;
    if(n==='perfect'){const c=Math.min(a,10);[0,2,4].forEach((d,i)=>bell(deg(c+d,k),t+i*.055,.16));if(a>=3)burst(t,.5,900,5200,.05,'bandpass',1.2)}
    if(n==='good')bell(deg(1,k),t,.09);
    if(n==='lost'){const o=tone(mid(deg(3,k)),t,.12,.5,'triangle');o.frequency.exponentialRampToValueAtTime(mid(deg(-3,k)),t+.4)}
    if(n==='charge')burst(t,1.3,500,7000,.05,'bandpass',5);
    if(n==='bolt'){const q=Math.max(.15,1-a/160);burst(t,.16,6000,1200,.5*q,'highpass');burst(t+.02,2.6,900,60,1.1*q);}
    if(n==='touch'){const q=Math.min(1,.15+a/22);if(b)burst(t,.5,2600,500,.3*q,'bandpass',.6);else burst(t,.2,500,90,.8*q)}
    if(n==='rainin')burst(t,.7,1200,3800,.12,'bandpass',.5);
    if(n==='leg')[0,2,4,7].forEach((d,i)=>pluck(deg(d,a),t+i*.09,.11));
    if(n==='night'){[4,2,0,-3].forEach((d,i)=>bell(deg(d,k),t+i*.22,.1))}
    if(n==='dawn')[0,2,4,5,7].forEach((d,i)=>bell(deg(d,k),t+i*.07,.13));
    if(n==='geese')for(let i=0;i<5;i++){const o=tone(430+Math.random()*90,t+i*.16+Math.random()*.05,.05,.16,'sawtooth',rev,.02);o.frequency.linearRampToValueAtTime(330,t+i*.16+.15)}
    if(n==='land')[[0,.0],[2,.12],[4,.24],[5,.42]].forEach(([d,q])=>bell(deg(d,k),t+q,.13));
    if(n==='best')[0,2,4,5,7,9].forEach((d,i)=>bell(deg(d,k),t+.5+i*.08,.13));
    if(n==='ui')pluck(deg(3,k),t,.08)};
  return A}
