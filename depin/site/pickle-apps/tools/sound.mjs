// 날씨 소리를 만들어 audio/*.mp3 로 굽는다(녹음 없음 · 씨앗 고정이라 늘 같은 소리). node tools/sound.mjs [이름 ...]
// 피클 규격: 아이폰은 AudioContext 를 못 써서 <audio> 로만 낸다. 아이폰은 <audio> 크기도 못 바꾸니 어울림과 앞뒤 스밈을 파일에 굽는다.
import fs from 'fs';import path from 'path';import{execFileSync,spawnSync}from'child_process';
const R=path.join(import.meta.dirname,'..'),O=path.join(R,'audio'),SR=44100,OV=4;fs.mkdirSync(O,{recursive:true});
let sd=1;const rand=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rnd=(a,b)=>a+rand()*(b-a),pick=a=>a[Math.floor(rand()*a.length)],TAU=6.283185;
const pink=n=>{const o=new Float32Array(n);let a=0,b=0,c=0;for(let i=0;i<n;i++){const w=rand()*2-1;a=.99765*a+w*.099046;b=.963*b+w*.2965164;c=.57*c+w*1.0526913;o[i]=(a+b+c+w*.1848)*.16}return o};
const lp=(x,f)=>{const k=1-Math.exp(-TAU*f/SR),o=new Float32Array(x.length);let l=0;for(let i=0;i<x.length;i++){l+=(x[i]-l)*k;o[i]=l}return o};
const brown=n=>lp(lp(pink(n),430),430).map(v=>v*4.5);
// 느리게 오르내리는 선 0~1: 몇 초마다 새 값으로 부드럽게
const drift=(n,every)=>{const o=new Float32Array(n);let a=rand(),b=rand(),i=0;while(i<n){const m=Math.floor(rnd(.6,1.5)*every*SR);for(let k=0;k<m&&i<n;k++,i++){const u=k/m;o[i]=a+(b-a)*u*u*(3-2*u)}a=b;b=rand()}return o};
const tick=(b,t,f,d,g,z,u=0)=>{const s=Math.floor(t*SR),m=Math.floor(d*SR*6);let ph=0;for(let i=0;i<m&&s+i<b.length;i++){const e=Math.exp(-i/(d*SR))*Math.min(1,i/(SR*.0006));ph+=TAU*f*(1+u*i/m)/SR;b[s+i]+=g*e*((1-z)*Math.sin(ph)+z*(rand()*2-1))}};
const many=(b,per,fn)=>{const s=b.length/SR;for(let i=0;i<per*s;i++)fn(rand()*s)};
// 짧은 울림(방 하나): 빗 모양 되먹임 넷
const room=(x,mix,fb=.72)=>{const o=new Float32Array(x.length);for(const d of[1557,1867,2203,2689]){const y=new Float32Array(x.length);for(let i=0;i<x.length;i++){y[i]=x[i]+(i>=d?y[i-d]*fb:0);if(i>=d)o[i]+=y[i-d]*.25}}for(let i=0;i<x.length;i++)o[i]=x[i]+o[i]*mix;return o};
const CUE=[];
const G={
 rain:n=>{const p=pink(n),l=lp(p,640),d=drift(n,9),b=new Float32Array(n);for(let i=0;i<n;i++)b[i]=(p[i]-l[i])*(.86+.34*d[i]);many(b,145,t=>tick(b,t,rnd(1700,6200),rnd(.001,.0035),rand()**3*.24,.35));return b},
 roof:n=>{const b=new Float32Array(n);many(b,37,t=>tick(b,t,rnd(210,900),rnd(.006,.018),rand()**2*.36+.03,.22));many(b,47,t=>tick(b,t,rnd(1200,3200),rnd(.001,.003),rand()*.08,.6));return room(b,.25,.5)},
 wind:n=>{const p=brown(n),d=drift(n,5),e=drift(n,1.7),h=lp(pink(n),900),b=new Float32Array(n);for(let i=0;i<n;i++){const g=.3+.75*d[i]*d[i]+.2*e[i]*d[i];b[i]=p[i]*g*1.45+h[i]*g*g*.35}return b},
 wave:n=>{const p=pink(n),q=brown(n),b=new Float32Array(n);let i=0,l=0;while(i<n){const m=Math.floor(rnd(8.5,12.5)*SR),g=rnd(.75,1.2),up=rnd(.22,.32);for(let k=0;k<m&&i<n;k++,i++){const u=k/m,e=u<up?(u/up)**2.2:(1-(u-up)/(1-up))**1.9;l+=(p[i]-l)*(.05+.45*e);b[i]=l*e*1.35*g+q[i]*(.18+.3*e*g)}}return b},
 fire:n=>{const q=brown(n),b=new Float32Array(n),d=drift(n,6);for(let i=0;i<n;i++)b[i]=q[i]*(.3+.25*d[i]);many(b,13,t=>tick(b,t,rnd(900,3600),rnd(.0008,.004),rand()**3*.75+.02,.8));many(b,.7,t=>{for(let k=0;k<6;k++)tick(b,t+rnd(0,.12),rnd(500,2200),rnd(.002,.006),rnd(.1,.45),.7)});return b},
 stream:n=>{const p=lp(pink(n),1200),d=drift(n,4),b=new Float32Array(n);for(let i=0;i<n;i++)b[i]=p[i]*(.4+.18*d[i]);many(b,95,t=>tick(b,t,rnd(380,1500),rnd(.006,.02),rand()**2*.11,.02,rnd(.1,.7)));return b},
 cricket:n=>{const b=new Float32Array(n),L=n/SR;for(const[f,per,k,w,g]of[[4150,.52,3,.045,.07],[4820,.74,5,.028,.045],[3560,1.5,9,.05,.036]]){let t=rnd(0,per),q=1;while(t<L-1){if(rand()<.05)q=q?0:1;if(q)for(let j=0;j<k;j++){const s=Math.floor((t+j*w)*SR),m=Math.floor(w*.72*SR),F=f*rnd(.996,1.004);for(let i=0;i<m&&s+i<n;i++)b[s+i]+=g*Math.sin(Math.PI*i/m)*Math.sin(TAU*F*i/SR)}t+=per*rnd(.97,1.05)}}return room(b,.35,.6)},
 chime:n=>{const b=new Float32Array(n),L=n/SR;let t=rnd(2,4);while(t<L-6){const k=Math.floor(rnd(1,4));for(let j=0;j<k;j++){const f=pick([1174,1318,1568,1760]),g=rnd(.09,.22),s=t+j*rnd(.35,1);[[1,.62],[2.76,.3],[5.4,.13],[1.004,.6]].forEach((p,i)=>tick(b,s,f*p[0],p[1],g/(i+1.4),0))}t+=rnd(6,15)}return room(b,.5,.78)},
 snow:n=>{const b=new Float32Array(n),L=n/SR;let t=.6,s=0;while(t<L-1){if(rand()<.03)t+=rnd(1.5,3);const g=(s%2?1:.86)*rnd(.8,1.1);for(let k=0;k<50;k++){const x=rand();tick(b,t+.05+x*.3,rnd(700,2600),rnd(.002,.007),g*.17*Math.sin(3.14*x)*rand()+.01,.72)}tick(b,t+.02,95,.03,.24*g,.2);t+=rnd(.74,.88);s++}return b},
 thunder:(n,cue)=>{const b=new Float32Array(n),L=n/SR;let t=rnd(7,9);while(t<L-13){const d=rnd(5,8),m=Math.floor(d*SR),q=lp(brown(m),rnd(170,520)),r=[];for(let i=0;i<5;i++)r.push([rnd(0,d*.55),rnd(.35,1.4),rnd(.4,1)]);const s=Math.floor(t*SR);for(let i=0;i<m&&s+i<n;i++){const u=i/SR;let e=0;for(const k of r)if(u>k[0])e+=k[2]*Math.min(1,(u-k[0])*14)*Math.exp(-(u-k[0])/k[1]);b[s+i]+=q[i]*e*1.9*Math.min(1,(d-u)*2)}if(cue)cue.push(+(t-1.6).toFixed(1));t+=rnd(11,22)}return room(b,.4,.8)}};
const ONE=['chime','cricket','snow','thunder'];                                      // 양쪽 귀에 같은 소리로 둘 것
const SCENE={eave:{rain:.72,roof:.45,chime:.62},tent:{roof:.85,rain:.35,fire:.4},storm:{rain:.65,thunder:.9,wind:.35},walk:{snow:.7,wind:.3},hearth:{wind:.7,fire:.78},sea:{wave:.88,wind:.2},night:{cricket:.62,stream:.5},fog:{chime:.7,wind:.4,stream:.35}};
const seed=s=>{sd=7;for(const c of s)sd=Math.imul(sd^c.charCodeAt(0),16777619)};
function bake(name,ch,lufs,br,fade){                                                    // 앞뒤 OV초를 같은 힘으로 스미게
 const n=ch[0].length,o=new Float32Array(n*ch.length),f=OV*SR;for(let i=0;i<n;i++){const g=fade?Math.sqrt(Math.min(1,i/f,(n-1-i)/f)):1;ch.forEach((c,k)=>o[i*ch.length+k]=c[i]*g)}
 const raw=path.join(O,name+'.raw'),IN=['-f','f32le','-ar',SR,'-ac',ch.length,'-i',raw].map(String);fs.writeFileSync(raw,Buffer.from(o.buffer));
 const e=spawnSync('ffmpeg',[...IN,'-af','ebur128','-f','null','-']).stderr.toString(),I=+[...e.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()[1];
 const g=lufs-(I<-65?-22:I);
 execFileSync('ffmpeg',['-v','error','-y',...IN,'-af',`highpass=f=28,volume=${g.toFixed(2)}dB,alimiter=limit=0.8:level=disabled`,'-c:a','libmp3lame','-b:a',br+'k',path.join(O,name+'.mp3')]);fs.unlinkSync(raw);
 console.log(name.padEnd(14),(n/SR).toFixed(1)+'초',Math.round(fs.statSync(path.join(O,name+'.mp3')).size/1024)+'KB')}
const J={};
for(const k in SCENE)J['snd-'+k]=nm=>{seed(nm);const n=124*SR,L=new Float32Array(n),Q=new Float32Array(n);for(const c in SCENE[k]){const v=SCENE[k][c]**2*1.25,a=G[c](n,c==='thunder'?CUE:null),b=ONE.includes(c)?a:G[c](n);for(let i=0;i<n;i++){L[i]+=a[i]*v;Q[i]+=b[i]*v}}bake(nm,[L,Q],k==='walk'||k==='fog'?-23:-20,112,1);if(k==='storm')fs.writeFileSync(path.join(O,'storm-cue.json'),JSON.stringify(CUE))};
for(const k in G)J['add-'+k]=nm=>{seed(nm);const n=64*SR,a=G[k](n);bake(nm,ONE.includes(k)?[a]:[a,G[k](n)],['chime','snow','cricket'].includes(k)?-27:-25,ONE.includes(k)?64:96,1)};
J['breath-wind']=nm=>{seed(nm);const n=44*SR;bake(nm,[G.wind(n)],-22,64,1)};
const hit=(nm,s,I,fn)=>J[nm]=()=>{seed(nm);const b=new Float32Array(Math.floor(s*SR));fn(b);bake(nm,[b],I,80,0)};
for(let v=1;v<6;v++)hit('step'+v,.42,-17,b=>{for(let i=0;i<60;i++){const u=rand();tick(b,.01+u*.27,rnd(650,2500),rnd(.002,.007),.36*Math.sin(3.14*u)*rand(),.7)}tick(b,.005,95,.03,.2,.2)});
for(let v=1;v<5;v++)hit('crack'+v,.5,-16,b=>{for(let i=0;i<18;i++)tick(b,.004+rand()**2*.28,rnd(1400,5200),rnd(.002,.012),rnd(.1,.5),.45)});
[620,800,980,1180].forEach((f,i)=>hit('pop'+(i+1),.18,-17,b=>{tick(b,.004,f,.016,.55,.04,.9);tick(b,.026,f*1.7,.008,.2,.1,.5)}));
hit('rub',3,-22,b=>{const p=pink(b.length),l=lp(p,1100);for(let i=0;i<b.length;i++)b[i]=p[i]-l[i];const m=lp(b,3400);b.set(m)});
hit('bell',1.7,-15,b=>[0,.28,.56].forEach(t=>{tick(b,t+.004,880,.09,.5,0);tick(b,t+.004,1320,.07,.3,0)}));
const w=process.argv.slice(2);for(const k in J)if(!w.length||w.some(x=>k.startsWith(x)))J[k](k);
