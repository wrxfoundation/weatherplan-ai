// 바람 · 비 · 물소리. 녹음 없이 잡음을 걸러 만든다. 처음에는 꺼져 있다
export class Sound{
 on=false;
 start(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;if(!this.x){const x=this.x=new C(),n=x.sampleRate*4,b=x.createBuffer(1,n,x.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;l=(l+.02*w)/1.02;d[i]=l*3.2+w*.12}
   this.g=x.createGain();this.g.gain.value=0;this.g.connect(x.destination);this.b=b;const mk=(type,f,q)=>{const s=x.createBufferSource(),fl=x.createBiquadFilter(),g=x.createGain();s.buffer=b;s.loop=true;s.playbackRate.value=.9+Math.random()*.2;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;s.connect(fl).connect(g).connect(this.g);s.start(0,Math.random()*3);return{fl,g}};
   this.w=mk('bandpass',420,1.1);this.w2=mk('bandpass',900,5);this.r=mk('highpass',2600,.4);this.s=mk('lowpass',240,.5)}
  this.x.resume();this.on=true;this.g.gain.setTargetAtTime(.75,this.x.currentTime,.4);return true}
 stop(){this.on=false;if(this.x)this.g.gain.setTargetAtTime(0,this.x.currentTime,.2)}
 // 천둥과 무너지는 소리: 낮은 잡음이 크게 울렸다가 길게 가라앉는다. 1초에 여섯 번을 넘기지 않는다
 boom(k=1){if(!this.on)return;const x=this.x,n=x.currentTime;if(n-(this.last||0)<.16)return;this.last=n;const s=x.createBufferSource(),f=x.createBiquadFilter(),g=x.createGain(),L=.9+Math.min(3,k)*1.1;s.buffer=this.b;s.playbackRate.value=.5+Math.random()*.3;f.type='lowpass';f.frequency.setValueAtTime(260+k*420,n);f.frequency.exponentialRampToValueAtTime(70,n+L);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(Math.min(2.2,.5+k*.6),n+.03);g.gain.exponentialRampToValueAtTime(.001,n+L);s.connect(f).connect(g).connect(this.g);s.start(n,Math.random()*1.5,L+.1)}
 set(wind,rain,surf,t){if(!this.on)return;const n=this.x.currentTime,q=(p,v)=>p.setTargetAtTime(v,n,.25),gu=.7+.3*Math.sin(t*1.3)+.2*Math.sin(t*3.1),w=Math.min(1.2,wind/45);q(this.w.g.gain,w*gu*1.1);q(this.w.fl.frequency,240+w*520*gu);q(this.w2.g.gain,w*w*gu*.5);q(this.w2.fl.frequency,520+w*620*gu);q(this.r.g.gain,Math.min(1,rain/50)*.8);q(this.s.g.gain,.25+Math.min(1.6,surf))}
}
