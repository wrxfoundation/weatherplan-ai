/* 특출난 날씨 기록: 고르기 단추와 키 막대. 글은 HTML 에 있는 것만 쓴다 */
(()=>{const q=s=>document.querySelector(s),f=q('.rx-fl'),g=q('.rx-fg'),l=q('.rx-rg');
if(f){const bs=[...f.querySelectorAll('button')],set=(k,w)=>{bs.forEach(b=>b.setAttribute('aria-pressed',b.value===k));document.querySelectorAll('.rx tr[data-k]').forEach(t=>t.hidden=!!k&&!t.dataset.k.split(' ').includes(k));document.querySelectorAll('.rx-se').forEach(s=>{const r=s.querySelectorAll('tr[data-k]');if(r.length)s.hidden=[...r].every(t=>t.hidden)});document.querySelectorAll('.rx-nv a').forEach(a=>{const s=q(a.getAttribute('href'));a.hidden=!!s&&s.hidden});if(w){const u=new URL(location.href);k?u.searchParams.set('k',k):u.searchParams.delete('k');history.replaceState(null,'',u)}};
f.hidden=false;f.addEventListener('click',e=>{const b=e.target.closest('button');if(b)set(b.value,1)});const k=new URLSearchParams(location.search).get('k');if(bs.some(b=>b.value&&b.value===k))set(k)}
if(g&&l){const i=l.querySelector('input'),o=l.querySelector('output'),s=q('.rx-say');l.hidden=false;const go=()=>{const h=+i.value,d=182.5-h,n=Math.floor(Math.abs(d));o.textContent=h;g.style.setProperty('--p',h/100);s.textContent=n<1?s.dataset.e:(d>0?s.dataset.o:s.dataset.u).replace('#',n)};i.addEventListener('input',go);go()}})();
/* 상자마다 움직이는 그림. video/extremes-l · extremes-r 은 위 절반이 색, 아래 절반이 비치는 정도다.
   상자의 높이는 멈춘 그림과 같고, 파도만 상자 끝까지 솟았다 내려온다. 움직임 줄이기 · 데이터 아끼기 · 전자책 화면은 멈춘 그림 그대로 */
(()=>{const p=document.querySelector('.rx-pic'),R=document.documentElement;if(!p||!('IntersectionObserver'in window)||(navigator.connection&&navigator.connection.saveData)||R.dataset.paper==='ink')return;
const img=p.querySelector('img'),el=(t,c)=>{const e=document.createElement(t);e.className=c;return e};
const clip=(name,cls,w,h)=>{const c=el('canvas','rx-cv '+cls),g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true});if(!g)return null;c.width=w;c.height=h;c.setAttribute('aria-hidden','true');g.viewport(0,0,w,h);
const P=g.createProgram(),sh=(t,x)=>{const s=g.createShader(t);g.shaderSource(s,x);g.compileShader(s);g.attachShader(P,s)};
sh(g.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}');
sh(g.FRAGMENT_SHADER,'precision mediump float;varying vec2 u;uniform sampler2D t;void main(){float a=smoothstep(.02,.98,texture2D(t,vec2(u.x,.501+u.y*.498)).r);vec3 c=texture2D(t,vec2(u.x,.001+u.y*.498)).rgb;gl_FragColor=vec4(min(c,vec3(a)),a);}');
g.bindAttribLocation(P,0,'p');g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return null;g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const w of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,w,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
const v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.preload='none';v.src='video/'+name+'.mp4';let at=-1;
c.addEventListener('webglcontextlost',()=>{dead=true;stop()});
return{c,v,ok:false,draw(){if(v.readyState<2||v.currentTime===at)return;at=v.currentTime;g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,v);g.drawArrays(g.TRIANGLES,0,3);this.ok=true}}};
/* 떨어지는 비와 눈: 상자 윗면 가운데(가로 · 세로 %), 눈인지 */
const TOP=[[9.77,86.4,0],[25.86,82,0],[41.95,77,1],[58.05,68,0],[74.14,36.8,1]],dr=el('canvas','rx-dr'),x=dr.getContext('2d');dr.setAttribute('aria-hidden','true');
const D=TOP.flatMap(([l,t,s])=>Array.from({length:s?9:7},()=>({l,t,s,k:Math.random(),o:(Math.random()-.5)*10,w:Math.random()*6})));
let C=[],want=!matchMedia('(prefers-reduced-motion:reduce)').matches,see=false,run=0,last=0,dead=false,col='';
const size=()=>{const r=p.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);dr.width=Math.round(r.width*d);dr.height=Math.round(r.height*d);col=getComputedStyle(dr).color};
const rain=dt=>{const W=dr.width,H=dr.height,u=W/1200;x.clearRect(0,0,W,H);x.fillStyle=x.strokeStyle=col;x.lineCap='round';for(const d of D){d.k+=dt/(d.s?3.4:.75);if(d.k>1){d.k%=1;d.o=(Math.random()-.5)*10}
const y=(d.t-17+17*(d.s?d.k:d.k*d.k*.5+d.k*.5))/100*H,X=(d.l+d.o+(d.s?Math.sin(d.k*7+d.w)*.45:0))/100*W,a=Math.min(1,d.k*5,(1-d.k)*7);x.beginPath();if(d.s){x.globalAlpha=a*.32;x.arc(X,y,Math.max(1,(1.3+d.w*.25)*u),0,7);x.fill()}else{x.globalAlpha=a*.55;x.lineWidth=Math.max(1.2,1.7*u);x.moveTo(X,y-Math.max(6,13*u));x.lineTo(X,y);x.stroke()}}x.globalAlpha=1};
const tick=t=>{if(!run)return;C.forEach(c=>c.draw());if(C.every(c=>c.ok))p.classList.add('on');rain(Math.min(.05,(t-last)/1000||0));last=t;run=requestAnimationFrame(tick)};
const b=el('button','vbtn');b.type='button';b.innerHTML='<svg class="i p1" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg><svg class="i p2" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5.500v13l10-6.500z"/></svg>';
const lab=()=>{b.setAttribute('aria-pressed',!want);b.setAttribute('aria-label',want?'그림 멈추기':'그림 움직이기')};
function stop(){cancelAnimationFrame(run);run=0;C.forEach(c=>c.v.pause());if(dead){p.classList.remove('on');b.hidden=true}}
const go=()=>{if(run||dead)return;if(!C.length){C=[clip('extremes-l','l',1184,360),clip('extremes-r','r',584,1168)];if(C.some(c=>!c)){C=[];dead=true;b.hidden=true;return}img.after(...C.map(c=>c.c),dr);C.forEach(c=>c.v.addEventListener('error',()=>{dead=true;stop()}))}
size();last=performance.now();Promise.all(C.map(c=>c.v.play())).catch(()=>{if(!see||!want||dead)return;want=false;lab();stop()});run=requestAnimationFrame(tick)};
b.addEventListener('click',()=>{want=!want;lab();want?go():stop()});lab();img.after(b);
addEventListener('resize',()=>{if(run)size()});new IntersectionObserver(e=>{see=e[e.length-1].isIntersecting;see&&want?go():stop()},{rootMargin:'80px'}).observe(p)})();
