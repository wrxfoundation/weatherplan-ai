// 지구 밖 일기예보: 고른 곳의 풍경을 흐르게 하고(WebGL), 날씨 알갱이와 가방 속 물건을 그 위에 그린다
(()=>{
const O=document.querySelector('.ow');if(!O)return;
const $=s=>O.querySelector(s),$$=s=>[...document.querySelectorAll(s)],W=JSON.parse(O.dataset.cfg),REMS=JSON.parse(O.dataset.rems);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.paper==='ink';
const V=$('.wv'),bg=$('.obg'),arts=$$('.wa'),say=$('[role=status]'),snd=$('[data-snd]');arts.forEach(a=>a.removeAttribute('id'));
let w=W[0],cur=-1,use='',t0=0,seen=true;

// ── 화성의 오늘: 태양 황경을 셈해(천문 근사식) 같은 철에 잰 기온을 적는다
const d=Date.now()/864e5-10957.5,r=Math.PI/180,M=(19.3871+.52402073*d)*r,LS=(((270.3871+.524038496*d+(10.691+3e-7*d)*Math.sin(M)+.623*Math.sin(2*M)+.05*Math.sin(3*M)+.005*Math.sin(4*M))%360)+360)%360;
const deg=t=>(t<0?'영하 ':t?'영상 ':'')+Math.abs(t)+'도',R=REMS[Math.floor(LS/10)],two=(a,b)=>a<0&&b<0?`영하 ${-a}~${-b}도`:deg(a)+'에서 '+deg(b);
$('[data-hi]').textContent=two(R[3],R[5]);$('[data-lo]').textContent=two(R[0],R[2]);$('[data-sn]').textContent='오늘과 같은 철에';
{const n=document.querySelector('[data-year] .ynow');if(n){const x=44+LS/10*9.6;n.querySelector('line').setAttribute('x1',x);n.querySelector('line').setAttribute('x2',x);n.querySelector('text').setAttribute('x',Math.min(372,x));n.removeAttribute('hidden')}}

// ── 풍경: 그림 두 장을 겹쳐 갈아 끼우고, 하늘만 바람 쪽으로 흐르게 한다
const FLOW={venus:[.5,.05],mars:[.32,.04],jupiter:[1,.07],titan:[.2,.035],neptune:[1.5,.09],pluto:[.1,.015],hd:[2.1,.1]};
const SUN={mars:[.684,.27,.24],neptune:[.4525,.232,.16],pluto:[.604,.473,.2]};// 해가 그려진 자리와 둘레
const GL=(()=>{if(still)return null;const c=$('.gl'),g=c.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});if(!g)return null;
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o},P=g.createProgram();
 g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}'));
 g.attachShader(P,sh(g.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec4 sa,sb;uniform vec3 fa,fb,hz;uniform float t,k,fl;uniform vec2 m;uniform vec3 oa,ob;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 pic(sampler2D T,vec4 s,vec3 f,vec3 o,float z){vec2 u=(v-.5)/z+.5;u=u*s.xy+s.zw+m*.006;float sky=f.z>.99?1.:1.-smoothstep(f.z-.2,f.z,u.y);
 vec2 q=vec2(n(u*vec2(3.,7.)+3.),n(u*vec2(4.,9.)+9.))-.5,dir=vec2(-1.,.0)+q*vec2(.7,.55);float a=f.y*sky*smoothstep(o.z*.45,o.z,distance(u*vec2(1.33,1.),o.xy*vec2(1.33,1.))),p0=fract(t*f.x*.09),p1=fract(p0+.5);
 vec3 c0=texture2D(T,clamp(u+dir*a*(p0-.5),.002,.998)).rgb,c1=texture2D(T,clamp(u+dir*a*(p1-.5),.002,.998)).rgb;return mix(c0,c1,abs(p0*2.-1.));}
void main(){float e=smoothstep(0.,1.,k);vec3 a=pic(A,sa,fa,oa,1.+e*.5),b=pic(B,sb,fb,ob,1.16-.16*e);float c=smoothstep(.0,1.,e*1.7-.35*n(v*4.+t*.3)-.2);vec3 o=mix(a,b,c);
 float z=sin(3.14159*e);o=mix(o,hz,z*(.55+.4*n(v*vec2(3.,5.)+vec2(t*.8,0.))));o+=fl*vec3(.95,.97,1.)*smoothstep(.55,0.,distance(v,vec2(.8,.72)));gl_FragColor=vec4(o,1.);}`));
 g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return null;g.useProgram(P);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(P,0,'p');g.linkProgram(P);g.useProgram(P);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 const U={};for(const k of['A','B','sa','sb','fa','fb','oa','ob','hz','t','k','fl','m'])U[k]=g.getUniformLocation(P,k);
 const tx=[0,1].map(()=>{const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);return x});
 let ar=[4/3,4/3],ks=['venus','venus'],k=1,on=false,lost=false;c.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;c.classList.remove('on')});
 const cover=a=>{const s=c.width/c.height,x=s>a?1:s/a,y=s>a?a/s:1;return[x,y,(1-x)*PX(),(1-y)*.56]};
 return{size(a,b,q){c.width=a*q;c.height=b*q;g.viewport(0,0,c.width,c.height)},
  put(im,key){tx.reverse();ar=[ar[1],im.naturalWidth/im.naturalHeight];ks=[ks[1],key];g.bindTexture(g.TEXTURE_2D,tx[1]);try{g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im)}catch(e){lost=true;c.classList.remove('on');return}if(!on){tx[0]=tx[1];ks[0]=key;k=1;on=true;c.classList.add('on')}else k=0},
  draw(t,dt,hz,fl,mx,my){if(!on||lost)return;k=Math.min(1,k+dt/1.5);for(const i of[0,1]){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,tx[i])}g.activeTexture(g.TEXTURE0);
   g.uniform1i(U.A,0);g.uniform1i(U.B,1);g.uniform4fv(U.sa,cover(ar[0]));g.uniform4fv(U.sb,cover(ar[1]));for(const[i,u]of[[0,U.fa],[1,U.fb]]){const f=FLOW[ks[i]],q=W.find(x=>x.k===ks[i]);g.uniform3f(u,f[0],f[1],q.sky?1:q.fx);g.uniform3fv(i?U.ob:U.oa,SUN[ks[i]]||[9,9,.1])}
   g.uniform3fv(U.hz,hz);g.uniform1f(U.t,t%3600);g.uniform1f(U.k,k);g.uniform1f(U.fl,fl);g.uniform2f(U.m,mx,my);g.drawArrays(g.TRIANGLES,0,3)}}})();
const phone=()=>innerWidth<=820,PX=()=>phone()?.62:.5;

// ── 위에 얹는 그림
const cv=$('.ofx'),g=cv.getContext('2d'),SP=new Image();SP.src='img/ow-items.webp';const tint=document.createElement('canvas'),tg=tint.getContext('2d');tint.width=tint.height=320;
let X=0,Y=0,D=1,N=[],bits=[],cx=0,gy=0,S=0,mx=0,my=0,tx=0,ty=0,flash=0,nextF=3;
function fit(){X=V.clientWidth;Y=V.clientHeight;D=Math.min(devicePixelRatio||1,2);cv.width=X*D;cv.height=Y*D;const p=phone(),pl=p?0:$('.owx').getBoundingClientRect().right-V.getBoundingClientRect().left;cx=p?X*.5:(pl+X-110)/2;gy=Y-(p?96:150);S=p?Math.min(150,X*.36):Math.min(230,Y*.26);
 if(GL)GL.size(X,Y,Math.min(devicePixelRatio||1,phone()?1.5:1.25));const n=Math.round(Math.min(150,X*Y/7000));N=Array.from({length:n},(_,i)=>({x:Math.random()*X,y:Math.random()*Y,z:.35+Math.random()*.65,s:Math.random()*6.28}))}
const ease=u=>1-(1-Math.min(1,Math.max(0,u)))**3,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
// 물건 한 칸 그리기. col 과 a 는 덧칠할 빛깔과 세기
function cell(i,x,y,s,rot=0,al=1,col,a){if(!SP.complete||!SP.naturalWidth||al<=0)return;let im=SP,sx=i*320;if(col&&a>0){tg.globalCompositeOperation='source-over';tg.clearRect(0,0,320,320);tg.drawImage(SP,i*320,0,320,320,0,0,320,320);tg.globalCompositeOperation='source-atop';tg.globalAlpha=a;tg.fillStyle=col;tg.fillRect(0,0,320,320);tg.globalAlpha=1;im=tint;sx=0}
 g.save();g.globalAlpha=al;g.translate(x,y);g.rotate(rot);g.drawImage(im,sx,0,320,320,-s/2,-s/2,s,s);g.restore()}
const line=(x,y,a,b,l,c)=>{g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()};
const dot=(x,y,q,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,q,0,6.283);g.fill()};
const glass=(x,y,t,al=1,sz='600 15px')=>{g.font=`${sz} Pretendard,system-ui,sans-serif`;const wd=g.measureText(t).width;g.globalAlpha=al;g.fillStyle='rgba(12,22,34,.74)';g.beginPath();g.roundRect?g.roundRect(x-wd/2-10,y-15,wd+20,30,8):g.rect(x-wd/2-10,y-15,wd+20,30);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y+1);g.globalAlpha=1};

// ── 그곳의 공기. 알갱이 하나(p)를 dt 만큼 옮기며 그린다
const wrap=(p,top=0)=>{if(p.x>X+80)p.x-=X+160;if(p.x<-80)p.x+=X+160;if(p.y>Y+20)p.y=top-20;if(p.y<-40)p.y=Y+20};
const AIR={
 venus(p,i,dt){if(i>90)return;const end=Y*(.3+.2*p.z);p.y+=300*p.z*dt;p.x-=30*dt;if(p.y>end){p.y=Y*.08+Math.random()*Y*.1;p.x=Math.random()*X}const a=cl((end-p.y)/(Y*.16))*.5*p.z;line(p.x,p.y,p.x-2.4,p.y+24*p.z,1.3,`rgba(255,246,214,${a})`)},
 mars(p,i,dt,T){const gs=1+1.6*gust;p.x+=(34+70*p.z)*gs*dt;p.y+=(Math.sin(T+p.s)*7+3)*dt;wrap(p);if(p.y<Y*.3&&i%3)return;dot(p.x,p.y,1+1.5*p.z,`rgba(196,112,66,${.18+.34*p.z})`)},
 jupiter(p,i,dt){p.x+=(420+520*p.z)*dt;wrap(p);if(i%3)return;line(p.x,p.y,p.x-70*p.z,p.y-3,1.4,`rgba(255,246,232,${.34*p.z})`)},
 titan(p,i,dt,T){const rain=use==='u';if(!rain&&i%14)return;if(p.v===undefined)p.v=0;p.y+=(54+22*p.z)*dt;p.x+=Math.sin(T*.5+p.s)*3*dt;
  if(rain){const uy=umb.y-S*.34;if(Math.abs(p.x-umb.x)<S*.45&&p.y>uy&&p.y<uy+30&&umb.a>.8){for(let j=0;j<4;j++)bits.push({x:p.x,y:uy,vx:(Math.random()-.5)*60,vy:-24-Math.random()*26,g:40,l:1.1,r:1.6,c:'255,214,150'});p.y=-20;p.x=Math.random()*X;return}}
  if(p.y>gy+Y*.03*p.z){if(rain||i%2)bits.push({x:p.x,y:p.y,vx:0,vy:0,g:0,l:.8,r:2,ring:1,c:'255,220,170'});p.y=-20-Math.random()*60;p.x=Math.random()*X;return}
  const q=(2.2+2.8*p.z)*cl(S/170,1,1.5);dot(p.x,p.y,q,'rgba(88,48,16,.5)');dot(p.x-q*.3,p.y-q*.35,q*.36,'rgba(255,232,190,.9)')},
 neptune(p,i,dt){p.x+=(1300+1500*p.z)*dt;if(p.x>X+200){p.x=-200-Math.random()*300;p.y=Math.random()*Y}line(p.x,p.y,p.x-190*p.z,p.y+12*p.z,1.5,`rgba(236,250,252,${.42*p.z})`)},
 pluto(p,i,dt,T){if(i%3===0&&p.y<Y*.34)return dot(p.x,p.y,.8+p.z*.7,`rgba(255,255,255,${.3+.45*Math.abs(Math.sin(T*.7+p.s))})`);if(i%4)return;p.y+=2.4*dt;p.x+=1.5*dt;wrap(p);dot(p.x,p.y,1.1,'rgba(190,216,255,.4)')},
 hd(p,i,dt){p.x+=(1700+1700*p.z)*dt;if(p.x>X+160){p.x=-160-Math.random()*200;p.y=Math.random()*Y}line(p.x,p.y,p.x-130*p.z,p.y-9*p.z,1.4,`rgba(150,206,255,${.4*p.z})`);dot(p.x,p.y,1.2+p.z*1.3,`rgba(255,240,214,${.5+.45*p.z})`)}};

// ── 물건 넷
const umb={x:0,y:0,a:0},lane={x:0,y:0,w:0};
// 공 두 개가 떨어질 자리. 큰 화면에서는 설명판을 비켜 그 오른쪽이나 아래에 둔다
function lay(){lane.x=cx;lane.w=S*.62;lane.y=Math.max(phone()?142:96,Y*.17);const q=!phone()&&$('.wq.on');if(!q)return;const v=V.getBoundingClientRect(),r=q.getBoundingClientRect(),n=$('.wn').getBoundingClientRect(),w=n.left-r.right;if(w>270){lane.x=(r.right+n.left)/2-v.left;lane.w=Math.min(S*.62,w*.26)}else lane.y=r.bottom-v.top+S*.18+56}
const fallAt=(gr,rho)=>{const A=Math.PI*.0366**2,vol=4/3*Math.PI*.0366**3,o=[0];let v=0,y=0;const h=1/240;for(let i=0;i<240*9&&y<60;i++){for(let j=0;j<4;j++){v+=(gr-rho*vol*gr/.145-.5*rho*.47*A*v*v/.145)*h/4;y+=v*h/4}o.push(y)}return o};
const yAt=(l,t)=>l[Math.min(l.length-1,Math.round(t*240))],tenAt=l=>l.findIndex(y=>y>=10)/240,EA=fallAt(9.82,1.225);let HE=null;
const puff=(x,y,n,v,c='255,255,255')=>{for(let i=0;i<n;i++)bits.push({x:x+(Math.random()-.5)*S*.22,y,vx:(Math.random()-.5)*22+wind()*.25,vy:-v*(.6+Math.random()*.7),g:0,l:1.9,r:S*.05,grow:S*.11,c,soft:1})};
const wind=()=>cl(w.e*4,0,600);
const ITEM={
 u(T,dt){let x=cx,y=gy-S*.62,a=ease(T/.5),rot=Math.sin(T*1.3)*.035,col,c=0;
  if(w.k==='venus'){c=cl((T-.8)/3.4)*.72;col='#3a1c08';rot+=ease((T-1.4)/3)*.5;y+=ease((T-1.4)/3)*S*.2;if(T>1&&Math.random()<dt*9)puff(x,y-S*.2,1,26,'90,60,40')}
  if(w.k==='mars'){c=cl((T-.6)/7)*.5;col='#b4623a'}
  if(w.sky&&w.k==='jupiter'){y+=Math.sin(T*2.1)*10;rot+=Math.sin(T*3.3)*.1+.12;if(Math.random()<dt*5)bits.push({x:cx+(Math.random()-.5)*S*3.4,y:-20,vx:60,vy:260+Math.random()*160,g:0,l:6,r:5+Math.random()*7,ball:1,c:'238,244,250'})}
  if(w.k==='neptune'||w.k==='hd'){const f=Math.max(0,T-(w.k==='hd'?.35:.7));x+=f*f*X*(w.k==='hd'?2.6:1.3);y-=f*f*Y*.28;rot+=f*7;if(x>X+S)a=0}
  umb.x=x;umb.y=y;umb.a=a;cell(0,x,y,S*1.15*(.3+.7*a),rot,a,col,c)},
 w(T,dt){const x=cx,y=gy-S*.46+(w.sky?Math.sin(T*1.7)*5:0),s=S*.92,a=ease(T/.3);
  if(w.wa==='steam'){const k=cl((T-.35)/1.1);cell(1,x,y,s,0,a*(1-k));cell(3,x,y,s,0,a*k);if(T>.3&&T<2.4&&Math.random()<dt*46)puff(x,y-s*.1,2,110)}
  else if(w.wa==='freeze'){const k=cl((T-.7)/1.6);cell(1,x,y,s,0,a*(1-k));cell(2,x,y,s,0,a*k)}
  else{const b=T>.4&&T<3.4,k=cl((T-2.4)/1.6);cell(1,x+(b?Math.sin(T*60)*1.1:0),y,s,0,a*(1-k));cell(2,x,y,s,0,a*k);if(b){if(Math.random()<dt*26)puff(x,y-s*.14,1,70);for(let i=0;i<7;i++){const u=(T*1.9+i*.37)%1;g.globalAlpha=(1-k)*.9;dot(x+Math.sin(i*2.4)*s*.13,y+s*(.24-.3*u),1.5+2.4*u,'rgba(255,255,255,.85)');g.globalAlpha=1}}}},
 b(T){const t=Math.max(0,T-.45),q=S*.36,top=lane.y,H=gy-top,m=H/10,cx=lane.x,xs=[cx-lane.w,cx+lane.w],tt=[tenAt(HE),tenAt(EA)],nm=[w.n,'지구'];
  g.setLineDash([3,6]);line(cx,top,cx,gy,1.2,'rgba(255,255,255,.75)');g.setLineDash([]);for(const[y,l]of[[top,'10m'],[gy,'0m']]){line(cx-7,y,cx+7,y,1.6,'rgba(255,255,255,.9)')}
  xs.forEach((x,i)=>{const L=i?EA:HE,h=yAt(L,t),sky=w.sky&&!i,y=top+(sky?h:Math.min(10,h))*m;if(!sky||i)line(x-q*.55,gy+q*.2,x+q*.55,gy+q*.2,2,'rgba(255,255,255,.65)');if(y<Y+q)cell(4,x,y-(sky?0:q*.28),q,t*(i?1.2:.8),ease(T/.25));
   glass(x,top-q*.5-22,`${nm[i]} ${Math.min(t,tt[i]).toFixed(1)}초`)})},
 k(T){const e=w.e,ax=cx-S*.9,ay=gy+4,wob=Math.sin(T*3.1)*.05+Math.sin(T*5.3)*.03;let u=e<1.6?0:e<4.5?.34:1,x,y,rot,cut=e>25?1:0;
  if(!u){const hop=Math.max(0,Math.sin(Math.min(Math.PI,T*2.2)))*S*.16;x=cx+S*.3;y=ay-S*.2-hop;rot=1.15-hop*.004}
  else{const r=ease(T/(e<4.5?3.2:1.8));x=cx-S*.5+r*S*1.35;y=ay-S*.25-r*u*(gy-Y*.26)+Math.sin(T*1.7)*8*u;rot=.35*(1-r)+wob*(e>9?2.4:1)+(u<1?.4:.08)}
  const snap=e>100?.5:1.3,f=cut?Math.max(0,T-snap):0;if(f){x+=f*f*X*(e>100?3:1.1);y-=f*Y*.12;rot+=f*9}
  if(x<X+S){g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.4;g.beginPath();if(f){g.moveTo(x,y);g.quadraticCurveTo(x-S*.4,y+S*.5,x-S*.9,y+S*.3)}else{g.moveTo(ax,ay);g.quadraticCurveTo((ax+x)/2,Math.max(y,(ay+y)/2)+S*(u?.14:.02),x,y)}g.stroke();cell(5,x,y,S*.92,rot,ease(T/.3))}
  if(f){g.strokeStyle='rgba(255,255,255,.85)';g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo(ax+S*.3,ay-S*.16,ax+S*.5,ay-S*.02);g.stroke()}dot(ax,ay,4,'#fff')}};
function paint(T,dt,now){g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,X,Y);N.forEach((p,i)=>AIR[w.k](p,i,dt,T));if(use)ITEM[use](now,dt);
 bits=bits.filter(b=>(b.l-=dt*(b.soft?.9:1))>0&&b.y<Y+40);for(const b of bits){b.vy+=(b.g||0)*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(b.ring){const u=1-b.l/.8;g.strokeStyle=`rgba(${b.c},${.6*(1-u)})`;g.lineWidth=1.2;g.beginPath();g.ellipse(b.x,b.y,3+u*15,1+u*4,0,0,6.283);g.stroke()}
  else if(b.soft){b.r+=b.grow*dt*2;const q=g.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r),a=cl(b.l/1.9)*.62;q.addColorStop(0,`rgba(${b.c},${a})`);q.addColorStop(1,`rgba(${b.c},0)`);g.fillStyle=q;g.fillRect(b.x-b.r,b.y-b.r,b.r*2,b.r*2)}
  else{dot(b.x,b.y,b.r,`rgba(${b.c},${b.ball?.95:cl(b.l)})`);if(b.ball)dot(b.x+b.r*.25,b.y+b.r*.25,b.r*.6,'rgba(168,186,206,.55)')}}}
let prev=0,raf=0,gust=0,start=performance.now();const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
function loop(n){raf=requestAnimationFrame(loop);const dt=Math.min(.05,(n-prev)/1000||0),T=(n-start)/1000;prev=n;mx+=(tx-mx)*.05;my+=(ty-my)*.05;
 gust+=((au&&!au.paused?(au.currentTime<4.2||(au.currentTime>5.4&&au.currentTime<7.3)?1.6:.2):0)-gust)*.08;
 flash*=Math.exp(-dt*7);if(w.k==='jupiter'&&T>nextF){flash=.5+Math.random()*.4;nextF=T+(Math.random()<.35?.16:2.5+Math.random()*5)}
 if(GL)GL.draw(T,dt,hex(w.c[0]),flash,mx,my);paint(T,dt,(n-t0)/1000)}
// 움직임을 줄인 화면: 물건을 쓴 결과만 한 장으로 그린다
const END={u:1.1,w:5,b:9,k:4};function once(){bits=[];if(use==='u'&&w.e>100){paint(1,0,.4)}else paint(1,0,use?(use==='k'&&w.e>25?.4:END[use]):0)}
const go=()=>{if(still)return once();if(seen&&!document.hidden){if(!raf){prev=performance.now();raf=requestAnimationFrame(loop)}}else{cancelAnimationFrame(raf);raf=0}};

// ── 고르기
let au=null;const hush=()=>{if(au){au.pause();au.currentTime=0}snd.setAttribute('aria-pressed','false')};
function off(){use='';bits=[];O.classList.remove('use');$$('.ow [data-use]').forEach(b=>b.setAttribute('aria-pressed','false'));$$('.wq.on').forEach(q=>q.classList.remove('on'))}
function land(k,save){const i=Math.max(0,W.findIndex(x=>x.k===k));if(i===cur)return;const first=cur<0;cur=i;w=W[i];HE=fallAt(w.g,w.rho);off();hush();snd.hidden=w.k!=='mars';O.dataset.at=w.k;nextF=(performance.now()-start)/1000+2.2;
 arts.forEach((a,j)=>a.classList.toggle('on',j===i));$$('.wn a').forEach((a,j)=>{if(j===i){a.setAttribute('aria-current','true');if(!first&&phone()){const n=a.parentNode;n.scrollTo({left:a.offsetLeft-n.clientWidth/2+a.offsetWidth/2,behavior:still?'auto':'smooth'})}}else a.removeAttribute('aria-current')});
 if(!(first&&i===0)){bg.srcset=`img/ow-${w.k}-800.webp 800w, img/ow-${w.k}-1600.webp 1600w`;bg.src=`img/ow-${w.k}-1600.webp`;bg.alt=w.a}
 const key=w.k;if(GL)(bg.decode?bg.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(w.k===key&&bg.naturalWidth)GL.put(bg,key)});
 N.forEach(p=>{p.x=Math.random()*X;p.y=Math.random()*Y});if(save){try{history.replaceState(history.state,'',i?'#'+w.k:location.pathname+location.search)}catch(e){}say.textContent=w.n+'에 내렸습니다. '+arts[i].querySelector('.owf').textContent}if(still&&X)once()}
function take(k){const same=use===k&&k!=='b';off();if(same){say.textContent='물건을 넣었습니다.';return go()}use=k;t0=performance.now();O.classList.add('use');$(`[data-use="${k}"]`).setAttribute('aria-pressed','true');const q=arts[cur].querySelector(`[data-q="${k}"]`);q.classList.add('on');if(k==='b')lay();say.textContent=q.textContent.replace(/\s+/g,' ');go()}
document.addEventListener('click',e=>{const a=e.target.closest('[data-go]'),u=e.target.closest('[data-use]');
 if(a){e.preventDefault();land(a.dataset.go,1);if(!O.contains(a))O.scrollIntoView({behavior:still?'auto':'smooth'})}
 if(u)take(u.dataset.use);
 if(e.target.closest('[data-snd]')){if(!au){au=new Audio('video/ow-mars-sound.mp4');au.onended=hush}if(au.paused){au.play().then(()=>snd.setAttribute('aria-pressed','true')).catch(()=>{})}else hush()}
 const o=e.target.closest('[data-only]');if(o){const on=document.body.classList.toggle('only');o.setAttribute('aria-pressed',on);o.textContent=on?'짐작한 값도 보기':'잰 값만 보기';say.textContent=on?'짐작한 값을 가렸습니다.':'짐작한 값도 보입니다.'}});
$('.wn').addEventListener('keydown',e=>{const s={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!s)return;e.preventDefault();const i=(cur+s+W.length)%W.length;land(W[i].k,1);$$('.wn a')[i].focus({preventScroll:true})});
addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(W.some(x=>x.k===k))land(k)});
if(matchMedia('(hover:hover)').matches)V.addEventListener('pointermove',e=>{tx=e.clientX/X-.5;ty=e.clientY/Y-.5});
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(V.clientWidth!==X||V.clientHeight!==Y){fit();lay();go()}},120)});
new IntersectionObserver(l=>{seen=l[0].isIntersecting;if(!seen)hush();go()}).observe(V);document.addEventListener('visibilitychange',go);
land(location.hash.slice(1));fit();SP.decode().catch(()=>{}).then(go);
})();
