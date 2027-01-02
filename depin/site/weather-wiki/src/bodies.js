// 다른 몸으로 겪는 날씨. 소나기를 WebGL 로 그린다: 풍경 한 장, 몸 한 장, 그리고 그 몸에 견준 크기의 물방울(뒤집힌 풍경이 비치는 렌즈).
// 길이는 모두 mm, 몸의 자리가 (0,0). 화면 배율 pp(px/mm)는 몸마다 정한 높이 H 에서 나온다. 움직임을 줄인 사람과 전자종이에는 멈춘 한 장을 그린다.
(()=>{
const R=document.querySelector('.xb');if(!R)return;
const $=(q,e=R)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const C=JSON.parse(R.dataset.cfg),V=$('.xb-v'),cv=$('canvas',V),im=$('.xb-g'),out=$('.xb-o'),eyeB=$('[data-eye]'),go=$('[data-hit]');
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.paper==='ink';
const mass=d=>Math.PI/6*d**3,speed=d=>9.65-10.3*Math.exp(-.6*d),rnd=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
const f1=x=>(Math.round(x*10)/10).toFixed(1),times=r=>r>=10?Math.round(r)+'배':r>=1.05?f1(r)+'배':r>=.01?Math.round(r*100)+'%':r>=.0005?f1(r*100)+'%':+(r*100).toPrecision(1)+'%';
const man=r=>{const g=r*65e3;return g>=1e6?f1(g/1e6)+'t':g>=1e3?Math.round(g/1e3)+'kg':g>=10?Math.round(g/10)*10+'g':g>=1?Math.round(g)+'g':'1g도 안 됨'};
const mg=d=>{const m=mass(d);return(m<10?f1(m):Math.round(m))+'mg'};
// 몸마다: c 방울이 닿는 자리(그림 안 비율), bar 자의 눈금(mm)과 이름, n 뒤에 깔 빗방울 수, wing 날개 영역, sz 쏟아질 때의 방울 크기
const K={human:{c:[.36,.42],bar:[100,'10cm'],n:80},bee:{c:[.5,.36],bar:[10,'1cm'],n:13,fly:.5},mosquito:{c:[.5,.47],bar:[5,'5mm'],n:5,fly:.3},swallow:{c:[.5,.44],bar:[100,'10cm'],n:90,fly:5},frog:{c:[.56,.2],bar:[20,'2cm'],n:26},tree:{c:[.42,.46],bar:[20,'2cm'],n:30}};
const EYE={bee:['벌의 눈으로','사람 눈으로'],tree:['나무가 느끼는 대로','사람 눈으로']};
let B=C[0],t=0,D=5,eye=0,W=1,H=1,dpr=1,pp=1,CX=0,CY=0,on=true,raf=0,last=0;

// ── 글과 단추
function say(x){out.textContent=x}
function show(k,j,o={}){const b=C.find(x=>x.k===k)||C[0],chg=b!==B;B=b;t=j;
 $$('.xb-n a').forEach(a=>a.dataset.b===b.k?(a.setAttribute('aria-current','true'),a.scrollIntoView&&innerWidth<821&&chg&&(a.parentNode.scrollLeft=a.offsetLeft-a.parentNode.clientWidth/2+a.offsetWidth/2)):a.removeAttribute('aria-current'));
 $$('.xb-t button').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.t===j));
 $$('.xb-a').forEach(a=>{const y=a.dataset.b===b.k;a.classList.toggle('on',y);if(y)$$('.xb-q',a).forEach(q=>q.classList.toggle('on',+q.dataset.t===j))});
 if(chg){eye=0;say('')}
 const E=EYE[b.k];eyeB.hidden=!E||!gl;if(E){$('span',eyeB).textContent=E[eye?1:0];eyeB.setAttribute('aria-pressed',!!eye)}
 $('.xb-m span').textContent=still()?'':`실제보다 ${b.slow}배 느리게`;$('.xb-m b').textContent=K[b.k].bar[1];
 if(!o.keep&&history.replaceState)history.replaceState(null,'','#'+b.k);
 stage(chg,o.first)}
document.addEventListener('click',e=>{const a=e.target.closest('[data-b]');if(!a||a.tagName!=='A')return;e.preventDefault();show(a.dataset.b,t);if(!a.closest('.xb-n'))scrollTo({top:0,behavior:still()?'auto':'smooth'})});
$('.xb-t').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(B.k,+b.dataset.t)});
$('.xb-s').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;D=+b.dataset.d;$$('.xb-s button').forEach(x=>x.setAttribute('aria-pressed',x===b));hit()});
go.addEventListener('click',()=>hit());cv.addEventListener('click',()=>hit());
eyeB.addEventListener('click',()=>{eye=eye?0:1;show(B.k,t);say(!eye?'':B.k==='bee'?'벌의 눈은 한 점이 1.9도쯤으로 거칩니다. 붉은빛은 어둡게 보입니다.':'나무에는 눈이 없습니다. 방울이 잎에 닿은 자리만 밝아집니다.');if(eye&&t===0)show(B.k,1)});
function tell(d){const r=mass(d)/B.m,h=`지름 ${d}mm 방울은 ${mg(d)}. `;
 say(B.k==='tree'?h+(d>3?'잎이 크게 휘었다가 금세 멈춥니다.':d>1.5?'잎이 가볍게 끄덕입니다.':'잎은 거의 움직이지 않습니다.'):B.k==='human'?h+'몸무게 65kg에는 느낌만 남습니다.':`${h}${B.n} 몸무게의 ${times(r)}\u2060이고, 65kg 사람이라면 ${man(r)}\u2060짜리에 맞은 셈입니다.`)}

// ── 크기를 견주는 막대
{const s=document.getElementById('xb-dia'),rows=$$('.xb-l li');
 const up=()=>{const d=+s.value;$('[data-dia]',document).textContent=d.toFixed(1)+'mm';$('[data-sp]',document).textContent=`무게 ${mg(d)}, 초속 ${f1(speed(d))}m로 떨어짐`;
  s.setAttribute('aria-valuetext',`${d.toFixed(1)}mm, ${mg(d)}`);
  rows.forEach(l=>{const i=$('i',l),m=+l.dataset.m,r=mass(d)/m;i.style.setProperty('--r',d/i.dataset.l);if(m<1e7){$('[data-x]',l).textContent='몸무게의 '+times(r);$('[data-y]',l).textContent='사람이라면 '+man(r)}else{const n=m/mass(d)/1e4;$('[data-x]',l).textContent='몸의 '+(n>=1e4?f1(n/1e4)+'억':(n>=1e3?Math.round(n/100)*100:Math.round(n/5)*5)+'만')+'분의 1'}})};
 s.addEventListener('input',up)}

// ── 그리기
let gl=null,P={},bg=null,sp=null,fbo=null,seq=0,cut=null;
const VS='attribute vec2 a;uniform vec2 R,c,h;uniform float q;varying vec2 p;varying vec2 s;void main(){p=a;vec2 v=a*h;v=mat2(cos(q),sin(q),-sin(q),cos(q))*v;s=c+v;gl_Position=vec4(s.x/R.x*2.-1.,1.-s.y/R.y*2.,0,1);}';
const BG=`precision highp float;uniform sampler2D T;uniform vec4 M;uniform vec4 G;
vec3 back(vec2 s){vec2 u=(s-M.xy)/M.zw;vec3 c=texture2D(T,clamp(u,.002,.998)).rgb;float l=dot(c,vec3(.3,.59,.11));
 c=mix(c,l*vec3(.66,.79,.86),G.x*.62)*(1.-.44*G.x);c=mix(c,c*vec3(1.05,1.02,.93)+.02,G.y);return c*(1.-.9*G.z);}`;
const FS={
bg:BG+`varying vec2 p,s;uniform vec2 R;uniform float t,rain,px;
float h1(float n){return fract(sin(n*91.7)*4375.5);}
void main(){vec3 c=back(s);if(rain>.01){float a=0.;for(int i=0;i<3;i++){float f=float(i),w=(3.+f*3.)*px,x=s.x+s.y*.05,k=floor(x/w),r=h1(k+f*37.),y=fract(s.y/R.y*(1.1-f*.25)-t*(1.4+r*.6)+r*9.);
 a+=step(.72,h1(k*1.7+f))*smoothstep(.0,.25,y)*smoothstep(.5,.25,y)*smoothstep(.5,.15,abs(fract(x/w)-.5))*(.09+f*.035);}
 c=mix(c,vec3(.86,.93,.96),a*rain);}
 if(G.y>.01){vec2 q=s/R;float b=q.x*1.1-q.y*.75;float g=smoothstep(.35,.0,abs(b-.62))*.5+smoothstep(.12,.0,abs(b-.28))*.35;c+=vec3(.16,.14,.08)*g*G.y*(1.-q.y*.55);}
 gl_FragColor=vec4(c,1.);}`,
sp:`precision highp float;varying vec2 p,s;uniform sampler2D T;uniform vec4 w;uniform vec2 l;
void main(){vec2 u=p*.5+.5;float e=1.-u.x;u.y-=w.x*e*e;u.y-=w.y*smoothstep(.55,.0,u.y)*.12;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)discard;vec4 c=texture2D(T,u);c.rgb*=mix(vec3(1.),vec3(.70,.78,.84),l.x);c*=l.y;gl_FragColor=c;}`,
dr:BG+`varying vec2 p,s;uniform vec2 c,h;uniform float o,px;
void main(){float r=length(p);float a=smoothstep(1.,1.-max(2.4/max(h.x,1.)*px,.02),r);if(a<=0.)discard;float z=sqrt(max(0.,1.-r*r));
 vec3 k=back(c-p*h*(1.15+1.9*r*r)-vec2(0.,h.y*.5));
 k=mix(k,k*.40+vec3(.03,.06,.08),smoothstep(.72,1.,r)*.85);k+=vec3(.55,.64,.68)*smoothstep(.35,1.,p.y)*z*.55;
 vec2 g=p-vec2(-.38,-.44);k+=vec3(1.)*smoothstep(.22,.06,length(g*vec2(1.,1.5)))*.9;k+=vec3(.22)*smoothstep(.9,.99,r)*step(p.y,-.1)*.5;
 gl_FragColor=vec4(k,1.)*a*o;}`,
po:`precision highp float;varying vec2 p,s;uniform sampler2D T;uniform vec2 R;uniform float m,t,px;uniform vec4 rp[8];
vec3 at(vec2 q){return texture2D(T,vec2(q.x/R.x,1.-q.y/R.y)).rgb;}
void main(){if(m<1.5){float w=max(R.x,R.y*1.2)/47.;vec2 g=vec2(w,w*1.732),a=mod(s,g)-g*.5,b=mod(s-g*.5,g)-g*.5,o=dot(a,a)<dot(b,b)?a:b,c=s-o;
  vec3 k=(at(c)*2.+at(c+vec2(w*.3,0.))+at(c-vec2(w*.3,0.))+at(c+vec2(0.,w*.3))+at(c-vec2(0.,w*.3)))/6.;k=vec3(k.r*.16+k.g*.10,k.g*.92,k.b*1.12);
  vec2 d=abs(o);float e=max(d.x,dot(d,vec2(.5,.866)))/(w*.5);k*=1.-.34*smoothstep(.78,1.,e);k*=1.+.10*(1.-e);gl_FragColor=vec4(k,1.);}
 else{vec3 k=at(s);float l=dot(k,vec3(.3,.59,.11));vec3 o=vec3(.022,.072,.078)+vec3(.10,.30,.25)*l;for(int i=0;i<8;i++){vec4 r=rp[i];if(r.w<=0.)continue;float d=length((s-r.xy)*vec2(1.,1.5)),q=r.z;
   o+=vec3(.62,1.1,.90)*r.w*1.5*(smoothstep(26.*px,0.,abs(d-q))*.5+smoothstep(2.5*px,0.,abs(d-q))*.5)*exp(-q/(260.*px));}gl_FragColor=vec4(o,1.);}}`};
function prog(f){const mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,VS));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=[gl.getUniformLocation(p,a.name),a.type]}return{p,u}}
let cur=null;
function use(k){cur=P[k];gl.useProgram(cur.p)}
function U(o){for(const k in o){const u=cur.u[k];if(!u)continue;const v=o[k];if(v.length>4)gl.uniform4fv(u[0],v);else if(Array.isArray(v))gl['uniform'+v.length+'f'](u[0],...v);else u[1]===gl.SAMPLER_2D?gl.uniform1i(u[0],v):gl.uniform1f(u[0],v)}}
const quad=()=>gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
function init(){try{gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return;
  for(const k in FS)P[k]=prog(FS[k]);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}catch(e){console.warn('bodies:',e.message);gl=null}}
const store={};
function tex(src,mip){return store[src]||(store[src]=new Promise((ok,no)=>{const i=new Image;i.onload=()=>{try{let I=i;if(mip){I=document.createElement('canvas');I.width=1024;I.height=i.height/i.width>.6?1024:512;const c=I.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(i,0,0,I.width,I.height)}const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,I);if(mip)gl.generateMipmap(gl.TEXTURE_2D);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);ok({x,w:i.width,h:i.height})}catch(e){no(e)}};i.onerror=()=>no(Error('그림을 못 읽음 '+src));i.src=src}))}
function plain(){gl=null;R.classList.add('flat');R.classList.remove('live');cancelAnimationFrame(raf);raf=0;eyeB.hidden=true;im.removeAttribute('srcset');im.src=`img/xb-${B.k}-1600.webp`;im.alt=B.a;if(!cut){cut=new Image;cut.alt='';cut.className='xb-cut';V.insertBefore(cut,cv)}cut.src=`img/xb-c-${B.k}.webp`;R.dataset.t=t;place()}

// ── 상태. G: 어두움 · 햇빛 · 비
const S={dark:0,sun:0,rain:0,zoom:1,veil:0,bx:0,by:0,br:0,sq:0,bend:0,bv:0,vx:0,vy:0,vr:0,cam:0,drops:[],bits:[],film:null,h:null,rp:[],wet:0,next:0,shake:0};
const LOOK=[{dark:.34,sun:0,rain:0},{dark:.58,sun:0,rain:.12},{dark:.86,sun:0,rain:1},{dark:.06,sun:1,rain:0}];
function place(){const r=V.getBoundingClientRect(),wide=innerWidth>820;W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,wide?2:1.75);if(W*H*dpr*dpr>3.4e6)dpr=Math.sqrt(3.4e6/(W*H));
 pp=Math.min(W*1.25,H)/B.H;CX=wide?W*.62:W*.5;CY=(wide?H*.47:H*.54)+(B.k==='frog'?H*.18:0);if(wide)pp*=.94;if(B.k==='human')CX=W-B.w*pp*.5+1; // 소매가 화면 끝에서 들어오게

 const w=K[B.k].bar[0]*pp;$('.xb-m i').style.width=w.toFixed(1)+'px';
 if(cut){cut.style.cssText=`width:${B.w*pp}px;left:${CX}px;top:${CY}px`}
 if(gl){const a=Math.round(W*dpr),b=Math.round(H*dpr);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b;fbo=null}}}
function seed(){const k=K[B.k],hh=H/pp,ww=W/pp;S.drops=[];for(let i=0;i<k.n;i++)S.drops.push(fresh({},true,hh,ww))}
function fresh(d,any,hh,ww){const x0=-CX/pp;d.z=Math.random()<.35?1:rnd(.35,.8);d.d=clamp(.7+Math.pow(Math.random(),2)*3.6,.7,4.4);d.r=Math.random();d.y=any?rnd(-CY/pp-5,(H-CY)/pp+5):-CY/pp-d.d*2;
 for(let i=0;i<9;i++){d.x=x0+rnd(0,ww);if(d.z<1||Math.abs(d.x)>B.w*.5+d.d*.7)break}return d}
async function stage(chg,first){place();if(!gl){plain();return}
 const me=++seq;try{const big=W*dpr>1000||H*dpr*1.34>1000,a=tex(`img/xb-${B.k}-${big?1600:800}.webp`),b=tex(`img/xb-c-${B.k}.webp`,1);
  if(chg&&!still()&&!first&&bg)await fade(1,160);const[x,y]=await Promise.all([a,b]);if(me!==seq)return;
  if(bg!==x||first){bg=x;sp=y;reset();seed();place();S.zoom=still()||first?1:1.14;S.dark=LOOK[t].dark;S.sun=LOOK[t].sun;S.rain=LOOK[t].rain}
  R.classList.add('live');im.alt=B.a;if(still()){Object.assign(S,LOOK[t]);S.veil=0;S.h=null;frame();return}
  if(S.veil>0)fade(0,260);run();
  if(t===1&&!S.h)setTimeout(()=>{if(me===seq&&t===1&&!S.h)hit()},chg?700:260);else if(t!==1&&S.h)S.h=null,S.cam=0}
 catch(e){console.warn('bodies:',e.message);plain()}}
function reset(){Object.assign(S,{bx:0,by:0,br:0,sq:0,bend:0,bv:0,vx:0,vy:0,vr:0,cam:0,bits:[],film:null,h:null,rp:[],shake:0,next:0})}
let fd=null;
function fade(to,ms){if(fd)fd.ok();return new Promise(ok=>{fd={from:S.veil,to,ms,t:0,ok};run();setTimeout(ok,ms+80)})}

// 닿는 자리와 방울의 납작함(큰 방울일수록 아래가 눌린다)
const flat=d=>1-clamp((d-1)*.055,0,.3),asp=()=>sp?sp.h/sp.w:.6;
function touch(fx){const k=K[B.k].c,w=B.w,h=w*asp(),x=fx??k[0];let y=(k[1]-.5)*h;if(B.k==='tree')y+=S.bend*(1-x)**2*h;return[(x-.5)*w,y]}
function hit(){tell(D);if(!gl)return;if(t===0||t===3){t=1;show(B.k,1,{keep:true});tell(D)}
 if(still()){const[x,y]=touch();S.h={d:D,x,y:y-D*flat(D)*.5,p:'fall'};frame();return}
 reset();const[x]=touch();S.h={d:D,x,y:-CY/pp-D,p:'fall',t:0,v:speed(D)*1e3/B.slow};if(-S.h.y/S.h.v>1.3)S.h.y=-S.h.v*1.3;run()}
function burst(x,y,d,n,up){const v=speed(d)*1e3/B.slow;for(let i=0;i<n;i++){const a=rnd(-Math.PI*.98,-Math.PI*.02),q=rnd(.25,.75)*v*up;S.bits.push({x:x+rnd(-.3,.3)*d,y:y-rnd(0,.2)*d,vx:Math.cos(a)*q*1.1,vy:Math.sin(a)*q,d:d*rnd(.09,.27),l:0})}}
function ring(x,y,a){S.rp.unshift({x,y,r:0,a});S.rp.length=Math.min(8,S.rp.length)}
function land(h){const v=h.v,d=h.d,[,y]=touch();ring(h.x,y,clamp(d/4,.35,1));
 if(B.k==='mosquito'){h.p='ride';h.t=0;h.u=v/(1+B.m/mass(d));h.L=clamp(39*Math.min(1,mass(d)/40),9,34);h.T=h.L/h.u;if(h.T>3.6){h.T=3.6}return}
 const k=clamp(d/5,.15,1);S.h=null;
 if(B.k==='bee'){burst(h.x,y,d,Math.round(10+k*20),.62);S.vy=v*.34*k*k;S.vr=.9*k*k}
 else if(B.k==='frog'){burst(h.x,y,d,Math.round(6+k*14),.5);S.sq=.075*k;S.film={x:h.x,y,d,t:0,still:1}}
 else if(B.k==='tree'){S.bv=5.2*k*k+.3;burst(h.x,y,d,Math.round(3+k*9),.32);S.film={f:K.tree.c[0],d:d*.82,t:0}}
 else{burst(h.x,y,d,Math.round(8+k*16),B.k==='human'?.42:.36);if(B.k==='swallow'){S.shake=1.5;S.vy=v*.02*k}}}

function step(dt){const L=LOOK[t],e=1-Math.exp(-dt*2.2);S.dark+=(L.dark-S.dark)*e;S.sun+=(L.sun-S.sun)*e;S.rain+=(L.rain-S.rain)*e;S.wet+=((t>1?1:0)-S.wet)*e;S.zoom+=(1-S.zoom)*(1-Math.exp(-dt*4));
 if(fd){fd.t+=dt*1e3;const k=clamp(fd.t/fd.ms,0,1);S.veil=mix(fd.from,fd.to,k);if(k>=1){fd.ok();fd=null}}
 const g=9.8e3/B.slow/B.slow*(B.k==='mosquito'||B.k==='bee'?60:6),top=-CY/pp,bot=(H-CY)/pp,c0=S.cam;
 // 몸: 제자리로 돌아오는 힘
 const h=S.h;if(h){h.t+=dt;
  if(h.p==='fall'){h.y+=h.v*dt;const[,y]=touch(),q=y+S.by-h.d*flat(h.d)*.42;if(h.y>=q){h.y=q;land(h)}}
  else if(h.p==='ride'){const k=clamp(h.t/h.T,0,1);h.y+=h.u*dt;S.by+=h.u*dt;S.br=mix(S.br,-.38,dt*3);if(k>.72)S.bx-=dt*h.d*1.5*(k-.72)/.28;if(k>=1){h.p='off';S.vx=-h.d*1.5-2;S.vy=h.u*.35}}
  else if(h.p==='off'){h.y+=mix(h.u,h.v,clamp(h.t-h.T,0,1))*dt;if(h.y-S.cam>bot+h.d)S.h=null}}
 if(!h||h.p!=='ride'){const s=B.k==='mosquito'?1.6:B.k==='swallow'?14:B.k==='bee'?10:30,z=2*Math.sqrt(s)*.9;S.vx+=(-s*S.bx-z*S.vx)*dt;S.vy+=(-s*S.by-z*S.vy)*dt;S.vr+=(-s*S.br-z*.55*S.vr)*dt;S.bx+=S.vx*dt;S.by+=S.vy*dt;S.br+=S.vr*dt}
 S.cam=B.k==='mosquito'?S.by:0;S.sq*=Math.exp(-dt*7);S.bv+=(-150*S.bend-5.2*S.bv)*dt;S.bend+=S.bv*dt;if(S.shake>0)S.shake=Math.max(0,S.shake-dt);
 if(S.shake>0&&Math.random()<dt*26){const a=rnd(0,6.28);S.bits.push({x:Math.cos(a)*B.w*.16,y:Math.sin(a)*B.w*.1,vx:Math.cos(a)*B.w*.9,vy:Math.sin(a)*B.w*.6,d:rnd(.8,1.8),l:0})}
 const wind=.03,cv=(S.cam-c0);
 for(const d of S.drops){const v=speed(d.d)*1e3/B.slow*(.55+.45*d.z);d.y+=v*dt-cv*d.z;d.x-=v*wind*dt;if(d.y>bot+6)fresh(d,false,0,W/pp);else if(d.y<top-d.d*2-6)d.y=bot+4}
 for(const b of S.bits){b.vy+=g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt-cv;b.l+=dt}S.bits=S.bits.filter(b=>b.y<bot+2&&b.l<6);
 for(const r of S.rp)r.r+=dt*190,r.a*=Math.exp(-dt*.5);
 if(S.film){const f=S.film;f.t+=dt;if(f.still){if(f.t>2.4)S.film=null}else if(f.t>.5){f.f-=dt*(.12+.3*(f.t-.5));if(f.f<.035){const[x,y]=touch(.035);S.bits.push({x,y:y+f.d*.4,vx:0,vy:0,d:f.d*.8,l:0});S.film=null;ring(x,y,.3)}}}
 // 쏟아질 때는 작은 방울이 저절로 맞는다(작은 두 곤충은 단추로만)
 S.next-=dt;if(S.next<=0&&!S.h&&(t===2||(t===3&&B.k==='tree'))&&B.k!=='mosquito'&&B.k!=='bee'){S.next=t===3?rnd(1.6,2.8):rnd(.12,.5);const f=B.k==='tree'?rnd(.18,.8):B.k==='human'?rnd(.15,.6):rnd(.4,.64),[x,y]=touch(f),d=rnd(1,2.6);
  if(t===3){S.bits.push({x:touch(.03)[0],y:touch(.03)[1],vx:0,vy:0,d:rnd(2,3.4),l:0})}else{burst(x,y,d,4,.34);ring(x,y,.45);if(B.k==='tree')S.bv+=rnd(.1,.5)}}}

function frame(){if(!gl||!bg||!sp)return;const q=dpr,cw=cv.width,ch=cv.height,z=S.zoom,R2=[cw,ch];
 const post=eye?(B.k==='bee'?1:2):0;if(post){if(!fbo){const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,cw,ch,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);fbo={x,f}}gl.bindFramebuffer(gl.FRAMEBUFFER,fbo.f)}else gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 gl.viewport(0,0,cw,ch);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,bg.x);
 // 풍경: 화면을 덮되 f 가 몸의 자리에 오게. 모기와 함께 떨어질 때는 풍경이 조금 위로 흐른다
 const s=Math.max(W/bg.w,H/bg.h)*1.16*(B.g||1)*z,bw=bg.w*s,bh=bg.h*s,ox=clamp(CX-B.f[0]*bw,W-bw,0),oy=clamp(CY-B.f[1]*bh-S.cam*pp*.16,H-bh,0);
 const M=[ox*q,oy*q,bw*q,bh*q],G=[S.dark,S.sun,post===2?1:0,0],T=last/1e3;
 use('bg');U({R:R2,c:[cw/2,ch/2],h:[cw/2,ch/2],q:0,T:0,M,G,t:T%1000,rain:S.rain*(B.H>90?1:.45),px:q});quad();
 const X=x=>(CX+x*pp*z)*q,Y=y=>(CY+(y-S.cam)*pp*z)*q,pz=pp*z*q;
 const drop=(x,y,d,o,sx=1,sy=1)=>{U({c:[x,y],h:[d/2*pz*sx,d/2*pz*flat(d)*sy],o});quad()};
 const dr=()=>{use('dr');gl.bindTexture(gl.TEXTURE_2D,bg.x);U({R:R2,q:0,T:0,M,G,px:1})};
 const many=clamp(S.rain*1.1+(t===1?.12:0),0,1);dr();
 const amb=front=>{for(const d of S.drops)if((d.z>=1)===front&&d.r<many)drop((CX+d.x*pp*z)*q,(CY+d.y*pp*z)*q,d.d*d.z,front?.96:.35+.5*d.z)};amb(false);
 if(post!==1){const fl=K[B.k].fly,mv=still()?0:1,wob=S.shake>0?Math.sin(S.shake*46)*.20*Math.min(1,S.shake):0,w=B.w*pz,h=w*asp();
  const bx=S.bx+(fl?Math.sin(T*1.1)*fl*.5*mv:0),by=S.by+(fl?Math.sin(T*1.7+1)*fl*mv:0),gr=B.k==='frog'||B.k==='human';
  use('sp');gl.bindTexture(gl.TEXTURE_2D,sp.x);const pad=B.k==='tree'?1.0:1;U({R:R2,c:[X(bx),Y(by)+(gr?h*S.sq*.5:0)],h:[w/2*(1+S.sq*.5),h/2*(1-S.sq)*pad],q:S.br+wob+(fl?Math.sin(T*.9)*.02*mv:0),T:0,w:[S.bend,fl&&B.k!=='swallow'?Math.sin(T*9)*mv:0,0,0],l:[S.dark*.72,1]});
  if(B.k==='tree')leafBox(w,h,bx,by,R2,X,Y);else quad()}
 dr();if(B.k==='tree'&&!post&&S.wet>.02)for(const[a,o,d]of[[.3,.02,2.6],[.5,-.16,1.9],[.56,.12,3],[.7,-.05,2.2],[.24,-.04,1.5],[.43,.16,1.6]]){const[x,y]=touch(a);drop(X(x),Y(y+o*B.w*asp()),d,S.wet*.9,1.1,.8)}
 if(S.film){const f=S.film;if(f.still){const k=clamp(f.t/2.4,0,1);drop(X(f.x),Y(f.y+f.d*.12),f.d,.75*(1-k),1.25+k*.5,.45-.2*k)}else{const[x,y]=touch(f.f);drop(X(x),Y(y-f.d*.16),f.d,.95,1.12,.66)}}
 for(const b of S.bits)drop(X(b.x),Y(b.y),b.d,.95);
 if(S.h){const h=S.h,rd=h.p==='ride',k=rd?1+.10*Math.sin(h.t*9)*Math.exp(-h.t*2):1;drop(X(h.x),Y(h.y),h.d,1,k*(rd?1.05:1),rd?.94/k:1)}
 amb(true);
 if(post){gl.bindFramebuffer(gl.FRAMEBUFFER,null);use('po');gl.bindTexture(gl.TEXTURE_2D,fbo.x);const a=new Float32Array(32);S.rp.forEach((r,i)=>a.set([X(r.x),Y(r.y),r.r*q,r.a],i*4));U({R:R2,c:[cw/2,ch/2],h:[cw/2,ch/2],q:0,T:0,m:post,t:T%1000,px:q,rp:a});quad()}
 cv.style.opacity=(1-S.veil).toFixed(3)}
// 잎은 휘는 만큼 그릴 칸을 아래위로 넓힌다
function leafBox(w,h,bx,by,R2,X,Y){const e=Math.min(.9,Math.abs(S.bend)+.02);use('lf');gl.bindTexture(gl.TEXTURE_2D,sp.x);U({R:R2,c:[X(bx),Y(by)],h:[w/2,h/2*(1+2*e)],q:0,T:0,w:[S.bend,1+2*e,0,0],l:[S.dark*.72,1]});quad()}
FS.lf=`precision highp float;varying vec2 p,s;uniform sampler2D T;uniform vec4 w;uniform vec2 l;
void main(){vec2 u=vec2(p.x*.5+.5,p.y*w.y*.5+.5);float e=1.-u.x;u.y-=w.x*e*e;if(u.y<0.||u.y>1.)discard;vec4 c=texture2D(T,u);c.rgb*=mix(vec3(1.),vec3(.70,.78,.84),l.x);gl_FragColor=c*l.y;}`;
function loop(n){raf=0;const dt=Math.min(.033,(n-last)/1e3||.016);last=n;step(dt/2);step(dt/2);frame();if(on&&!document.hidden&&gl&&!still())raf=requestAnimationFrame(loop)}
function run(){if(!raf&&on&&!document.hidden&&gl&&!still()){last=performance.now();raf=requestAnimationFrame(loop)}}
init();if(gl)cv.addEventListener('webglcontextlost',e=>{e.preventDefault();plain()});
new IntersectionObserver(e=>{on=e[0].isIntersecting;run()}).observe(V);document.addEventListener('visibilitychange',run);
new ResizeObserver(()=>{place();if(gl&&bg){seed();if(still())frame();else run()}}).observe(V);
new MutationObserver(()=>show(B.k,t,{keep:true})).observe(document.documentElement,{attributes:true,attributeFilter:['data-paper']});
const h0=location.hash.slice(1),k0=C.some(x=>x.k===h0)?h0:'human';
window.__xb={S,get B(){return B},step,frame};
show(k0,0,{keep:true,first:true});
})();
