/* 「우주에서 본 그날」: 고른 날짜의 위성 사진을 도는 지구와 큰 지도에 얹는다.
   사진은 나사 GIBS 에서 바로 받는다(열쇠 없음). window.WWS 가 있으면(공유 창 share.js 의 WWS 는 빼고) 바깥 연결 없이 담아 둔 사진으로 돈다(미리보기 전용).
   WWS.day 가 없으면 골라 둔 사건 날만 보이고, WWS.more 는 아무 날짜나 볼 수 있는 곳의 주소다. WWS.plain 이면 글 링크를 글자로만 둔다 */
(function(){
'use strict';
var D=document,P=window.WWP,U=window.WWU,W=window.WW,S=window.WWS&&!WWS.open?WWS:0,Z=S&&!S.day;if(!P||!U)return;
var $=U.$,$$=U.$$,el=U.el,PI=Math.PI,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
var EV={};P.ev.forEach(function(e){EV[e.d]=e});
var GB='https://gibs.earthdata.nasa.gov/',FIRST='2000-02-24';
/* 날짜는 늘 YYYY-MM-DD 글자로 다루고 셈은 세계 표준시로 한다 */
function iso(t){return new Date(t).toISOString().slice(0,10)}
function ms(d){var p=d.split('-');return Date.UTC(+p[0],p[1]-1,+p[2])}
function add(d,n){return iso(ms(d)+n*864e5)}
function real(d){return/^\d{4}-\d\d-\d\d$/.test(d||'')&&!isNaN(ms(d))&&iso(ms(d))===d}
function ko(d){var p=d.split('-');return p[0]+'년 '+ +p[1]+'월 '+ +p[2]+'일'}
var LAST=S?S.last:add(iso(Date.now()),-1);
function has(k,d){if(d<P.sat[k][2])return 0;return!P.gap[k].some(function(g){return g[1]?d>=g[0]&&d<=g[1]:d===g[0]})}
function sats(d){return['n','m','s','a','t'].filter(function(k){return has(k,d)})}
function layer(k){return P.sat[k][1]+'_CorrectedReflectance_TrueColor'}
/* 한반도 사진은 까만 빈틈이 가장 적은 위성으로(X: 위 차례와 다른 날) */
function best(d){var l=sats(d),x=P.x&&P.x[d];return x&&l.indexOf(x)>=0?x:l[0]}

/* 메르카토르: 세계를 0~1 로 */
function mx(o){return(o+180)/360}
function my(a){return(1-Math.log(Math.tan(PI/4+a*PI/360))/PI)/2}
function ilat(y){return(2*Math.atan(Math.exp(PI*(1-2*y)))-PI/2)*180/PI}
var KR=[36.6,128,18],EA=[34,124,46],AR=.75;
function box(c){return{x:mx(c[1]),y:my(c[0]),w:c[2]/360}}
function img(u,cb,no){var i=new Image();if(!S)i.crossOrigin='anonymous';i.onload=function(){cb(i)};i.onerror=function(){no&&no()};i.src=u;return i}

var cur=null,coast=null,gl,map;

/* ── 큰 사진 ── */
map=(function(){
  var box0=$('#spp'),c=el('canvas'),g=c.getContext('2d'),v=null,home=null,base=null,k='',d='',T={},n=0,raf=0,line=1,msg=$('#spw'),path=null,Wd=0,dpr=1,tok=0;
  box0.appendChild(c);
  function size(){var w=box0.clientWidth;if(!w)return;dpr=Math.min(devicePixelRatio||1,2);if(w===Wd)return;Wd=w;c.width=Math.round(w*dpr);c.height=Math.round(w*AR*dpr);draw()}
  function minW(){return S?(base?base.b.w/3:1):.0045}
  function clamp(){
    if(S&&base){var b=base.b;v.w=Math.min(v.w,b.w);var hw=v.w/2,hh=v.w*AR/2;v.x=Math.max(b.x-b.w/2+hw,Math.min(b.x+b.w/2-hw,v.x));v.y=Math.max(b.y-b.w*AR/2+hh,Math.min(b.y+b.w*AR/2-hh,v.y));return}
    v.w=Math.min(1,v.w);v.x=(v.x%1+1)%1;v.y=Math.max(v.w*AR/2,Math.min(1-v.w*AR/2,v.y))}
  function key(z,x,y){return z+'/'+y+'/'+x}
  function tile(z,x,y){var q=key(z,x,y),t=T[q];if(t)return t;t=T[q]={i:0,s:0};var my0=tok;n++;
    img(GB+'wmts/epsg3857/best/'+layer(k)+'/default/'+d+'/GoogleMapsCompatible_Level9/'+q+'.jpg',function(i){if(my0!==tok)return;n--;t.i=i;t.s=1;ask()},function(){if(my0!==tok)return;n--;t.s=2;ask()});return t}
  function paint(g,w,h,load){
    var s=w/v.w,x0=v.x-v.w/2,y0=v.y-v.w*AR/2,ok=0,bad=0;g.fillStyle='#0a1622';g.fillRect(0,0,w,h);g.imageSmoothingQuality='high';
    var cover=0;
    if(base&&base.i){var b=base.b,bx=b.x-b.w/2,by=b.y-b.w*AR/2;
      cover=x0>=bx-1e-6&&y0>=by-1e-6&&x0+v.w<=bx+b.w+1e-6&&y0+v.w*AR<=by+b.w*AR+1e-6&&(S||base.i.width/b.w*1.25>=s)}
    if(!S&&!cover){
      var z=Math.max(0,Math.min(9,Math.ceil(Math.log(s/256)/Math.LN2-.35))),N=1<<z,z1,x,y,t,q,m;
      for(y=Math.max(0,Math.floor(y0*N));y<=Math.min(N-1,Math.floor((y0+v.w*AR)*N));y++)for(x=Math.floor(x0*N);x<=Math.floor((x0+v.w)*N);x++){
        var X=(x%N+N)%N;t=load?tile(z,X,y):T[key(z,X,y)]||{};var px=(x/N-x0)*s,py=(y/N-y0)*s,ps=s/N;
        if(t.s===1){g.drawImage(t.i,px,py,ps+.6,ps+.6);ok++}else{if(t.s===2)bad++;
          for(z1=1;z1<=z;z1++){m=1<<z1;q=T[key(z-z1,X>>z1,y>>z1)];if(q&&q.s===1){var u=256/m;g.drawImage(q.i,(X%m)*u,(y%m)*u,u,u,px,py,ps+.6,ps+.6);break}}}}}
    if(base&&base.i&&(cover||!ok&&!bad||base.i.width/base.b.w*1.25>=s))g.drawImage(base.i,(base.b.x-base.b.w/2-x0)*s,(base.b.y-base.b.w*AR/2-y0)*s,base.b.w*s,base.b.w*AR*s);
    if(line&&coast){path=path||coast.map(function(l){var p=new Path2D(),a=1,b=1,e=0,f=0;l.forEach(function(q,i){var x=mx(q[0]),y=my(Math.max(-85,Math.min(85,q[1])));i?p.lineTo(x,y):p.moveTo(x,y);a=Math.min(a,x);b=Math.min(b,y);e=Math.max(e,x);f=Math.max(f,y)});return[p,a,b,e,f]});
      var all=new Path2D();[-1,0,1].forEach(function(o){if(o+1<x0||o>x0+v.w)return;var M=new DOMMatrix([s,0,0,s,(o-x0)*s,-y0*s]);path.forEach(function(p){if(p[3]+o<x0||p[1]+o>x0+v.w||p[4]<y0||p[2]>y0+v.w*AR)return;all.addPath(p[0],M)})});
      var r=w/900;g.lineJoin='round';g.lineWidth=Math.max(1.6,2.6*r);g.strokeStyle='rgba(8,24,40,.35)';g.stroke(all);g.lineWidth=Math.max(.8,1.1*r);g.strokeStyle='rgba(255,246,214,.85)';g.stroke(all)}
    return{ok:ok,bad:bad,cover:cover}}
  function draw(){raf=0;if(!v||!Wd)return;var r=paint(g,c.width,c.height,1),t='';
    if(!k)t='이날은 남아 있는 사진이 없습니다.';else if(!r.cover&&!r.ok&&r.bad&&!n)t='이 자리의 사진은 남아 있지 않습니다.';else if(base&&base.no&&(S||d&&P.no.indexOf(d)>=0))t='이날 한반도 사진은 남아 있지 않습니다.';else if(n&&!r.ok&&!r.cover||base&&!base.i&&!base.no&&S)t='사진을 받는 중';
    if(!S&&fail()){t='사진을 받지 못했습니다. 인터넷 연결을 확인해 주세요.'}
    msg.textContent=t;c.style.touchAction=v.w<home.w*.98?'none':'pan-y'}
  function fail(){return!navigator.onLine&&!n&&!(base&&base.i)}
  function ask(){if(!raf)raf=requestAnimationFrame(draw)}
  function go(t){if(still){v=t;clamp();return ask()}var a={x:v.x,y:v.y,w:v.w},s=performance.now();(function f(q){var p=Math.min(1,(q-s)/420),e=1-Math.pow(1-p,3);v={x:a.x+(t.x-a.x)*e,y:a.y+(t.y-a.y)*e,w:a.w*Math.pow(t.w/a.w,e)};clamp();ask();if(p<1)requestAnimationFrame(f)})(s)}
  function zoom(f,px,py){var o=v.w,w=Math.max(minW(),Math.min(S&&base?base.b.w:1,o*f)),q={x:v.x+(px||0)*(o-w),y:v.y+(py||0)*(o-w)*AR,w:w};return q}
  /* 끌기 · 두 손가락 · 두 번 누르기 · 글쇠 */
  var A={},last=0,gap=0;
  function ids(){return Object.keys(A)}
  c.addEventListener('pointerdown',function(e){A[e.pointerId]=[e.clientX,e.clientY];gap=0;if(e.pointerType==='mouse'||v.w<home.w*.98)try{c.setPointerCapture(e.pointerId)}catch(x){}});
  c.addEventListener('pointermove',function(e){var a=A[e.pointerId];if(!a)return;var l=ids(),r=c.getBoundingClientRect();
    if(l.length===2){A[e.pointerId]=[e.clientX,e.clientY];var p=A[l[0]],q=A[l[1]],h=Math.hypot(p[0]-q[0],p[1]-q[1]);if(gap){v=zoom(gap/h,((p[0]+q[0])/2-r.left)/r.width-.5,((p[1]+q[1])/2-r.top)/r.height-.5);clamp();ask()}gap=h;return}
    if(e.pointerType!=='mouse'&&v.w>=home.w*.98)return;
    v.x-=(e.clientX-a[0])/r.width*v.w;v.y-=(e.clientY-a[1])/r.width*v.w;A[e.pointerId]=[e.clientX,e.clientY];clamp();ask()});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(t){c.addEventListener(t,function(e){delete A[e.pointerId];gap=0})});
  c.addEventListener('touchstart',function(e){if(e.touches.length>1)e.preventDefault()},{passive:false});
  c.addEventListener('dblclick',function(e){var r=c.getBoundingClientRect();go(zoom(.5,(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5))});
  c.addEventListener('wheel',function(e){if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();var r=c.getBoundingClientRect();v=zoom(Math.exp(e.deltaY*.004),(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5);clamp();ask()},{passive:false});
  box0.addEventListener('keydown',function(e){var m={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]}[e.key];if(m){e.preventDefault();go({x:v.x+m[0]*v.w,y:v.y+m[1]*v.w,w:v.w})}else if(e.key==='+'||e.key==='=')go(zoom(.5));else if(e.key==='-')go(zoom(2))});
  $$('.spz button').forEach(function(b){b.addEventListener('click',function(){go(zoom(+b.dataset.z>0?.5:2))})});
  if(window.ResizeObserver)new ResizeObserver(size).observe(box0);else addEventListener('resize',size);
  return{
    set:function(o){tok++;T={};n=0;d=o.d;k=o.k;base=null;home=box(o.c);v={x:home.x,y:home.y,w:home.w};
      if(o.src){var b=base={b:box(o.c),i:0},m=tok;o.src(function(i){if(m!==tok)return;b.i=i;ask()},function(){if(m!==tok)return;b.no=1;ask()})}
      size();ask()},
    to:function(c){home=box(c);go(box(c))},
    line:function(x){line=x;ask()},redraw:ask,
    save:function(t){var w=1600,h=1200,o=el('canvas');o.width=w;o.height=h+84;var g=o.getContext('2d');paint(g,w,h,0);g.fillStyle='#fff';g.fillRect(0,h,w,84);g.fillStyle='#10263a';g.font='600 30px "Pretendard Variable",sans-serif';g.textBaseline='middle';g.fillText(t,28,h+43);g.textAlign='right';g.font='400 24px "Pretendard Variable",sans-serif';g.fillStyle='#4c6174';g.fillText('사진 NASA GIBS (ESDIS) · 날씨위키',w-28,h+43);
      o.toBlob(function(b){var a=el('a');a.href=URL.createObjectURL(b);a.download='space-'+d+'.jpg';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},9e3)},'image/jpeg',.92)}}
})();

/* ── 도는 지구: 하루치 사진을 공에 입힌다 ── */
gl=(function(){
  var c=$('#spg'),g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g){c.parentNode.classList.add('no');return{set:function(){},coast:function(){}}}
  function sh(t,s){var o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o}
  function prog(f){var p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 p;uniform vec4 q;varying vec2 v;void main(){v=p;gl_Position=vec4(p*q.zw+q.xy,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,'precision highp float;varying vec2 v;'+f));g.bindAttribLocation(p,0,'p');g.linkProgram(p);return p}
  /* R: 공의 반지름(캔버스 절반을 1로) */
  var R=.73,E=prog('uniform sampler2D a,b,l;uniform vec2 r;uniform vec3 m;uniform float R,h,s,e,x;uniform vec3 sp;const float P=3.14159265;'+
   'void main(){float d=length(v)/R,k=max(0.,d-1.)*R,li=dot(v/max(length(v),.001),vec2(-.67,.74))*.5+.5,o=(exp(-k*58.)*.62+exp(-k*13.)*.18)*(.38+.8*li)*smoothstep(1.,.9,length(v));vec4 W=vec4(vec3(.42,.72,.98)*o,o*.8);if(d>1.){gl_FragColor=W;return;}'+
   'float z=sqrt(1.-d*d);vec3 n=vec3(v/R,z);float cy=cos(r.y),sy=sin(r.y);vec3 q=vec3(n.x,n.y*cy+n.z*sy,n.z*cy-n.y*sy);float la=asin(clamp(q.y,-1.,1.)),lo=atan(q.x,q.z)+r.x;'+
   'vec2 u=vec2(lo/(2.*P)+.5,.5-la/P);vec3 A=texture2D(a,u,-1.).rgb,B=texture2D(b,u,-1.).rgb;float bk=0.;for(int i=0;i<5;i++){vec2 f=vec2(i==1?1.:i==2?-1.:0.,i==3?1.:i==4?-1.:0.)/vec2(1300.,650.);vec3 c=texture2D(a,u+f,-1.).rgb;bk=max(bk,1.-smoothstep(.03,.11,max(c.r,max(c.g,c.b))));}A=mix(A,B,bk*x);'+
   'float L=texture2D(l,u,-1.2).r;vec3 N=mix(vec3(.035,.115,.2),vec3(.06,.19,.31),z);vec3 G=N+vec3(.45,.72,.9)*L*.85;float no=1.-smoothstep(.008,.03,max(A.r,max(A.g,A.b)));'+
   'float w=mod(lo-r.x+P,2.*P)-P;float t=.5-w/(2.*P);float sw=h*1.06-.03;float on=smoothstep(sw+.006,sw-.006,t)*step(.001,h);float ed=exp(-abs(t-sw)*130.)*step(.001,h)*step(h,.999);'+
   'vec3 C=mix(G,mix(A+vec3(1.,.96,.82)*L*.32,G*.62,no),on)+vec3(.45,.8,1.)*ed*.7;'+
   'float nl=dot(n,vec3(-.46,.5,.733)),dy=smoothstep(-.25,.62,nl);C*=mix(.3,1.,dy)*mix(.5,1.,smoothstep(0.,.5,z));if(sp.z>0.)C*=1.-.42*smoothstep(.085,.0,length(n.xy-sp.xy));C+=(vec3(.2,.5,.95)*pow(1.-z,2.6)*.85+vec3(.75,.88,1.)*pow(1.-z,7.)*.5)*mix(.25,1.15,dy);'+
   'if(m.z>0.){float cs=sin(la)*sin(m.y)+cos(la)*cos(m.y)*cos(lo-m.x);float g=acos(clamp(cs,-1.,1.));float k=g-m.z;float o=1.-smoothstep(.006,.013,abs(k));C=mix(C,vec3(1.,.86,.5),o*.95);}'+
   'float al=smoothstep(1.,1.-e,d);gl_FragColor=vec4(C*al,al)+W*(1.-al);}'),
   V=prog('uniform float t,s,w;uniform vec2 pq;mat3 M0(float a){float c=cos(pq.x),s1=sin(pq.x),e=cos(pq.y),f=sin(pq.y),x=cos(a),y=sin(a);return mat3(x,-y,0.,y,x,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,e,f,0.,-f,e)*mat3(c,0.,-s1,0.,1.,0.,s1,0.,c);}float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}float cy(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xy),p.z))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}'+
   'vec2 U2(vec2 a,vec2 b){return a.x<b.x?a:b;}vec2 map(vec3 p){vec2 d=vec2(bx(p-vec3(.3,0.,0.),vec3(.3,.17,.17),.02),1.);d=U2(d,vec2(bx(p-vec3(-.02,0.,0.),vec3(.03,.13,.13),.01),4.));d=U2(d,vec2(length(vec2(length(p.yz),max(0.,abs(p.x+.14)-.13)))-.014,4.));'+
   'vec3 k=p-vec3(-.58,0.,0.);d=U2(d,vec2(bx(k,vec3(.33,.215,.007),.003),2.));d=U2(d,vec2(length(vec2(length(k.yz)-0.,max(0.,abs(k.x)-.33)))-.012,4.));vec3 a=p-vec3(.47,-.2,.03);d=U2(d,vec2(cy(a.xzy,.055,.05),3.));a=p-vec3(.2,-.2,-.04);d=U2(d,vec2(bx(a,vec3(.07,.05,.07),.01),4.));a=p-vec3(.06,-.19,.1);d=U2(d,vec2(cy(a.xzy,.035,.045),3.));'+
   'a=p-vec3(.42,.27,.0);float q=length(a-vec3(0.,.12,0.));d=U2(d,vec2(max(abs(q-.15)-.006,a.y-.03),5.));d=U2(d,vec2(length(vec2(length(a.xz),max(0.,abs(a.y+.03)-.06)))-.008,4.));return d;}'+
   'float h3(vec3 p){return fract(sin(dot(floor(p),vec3(12.99,78.23,37.72)))*43758.5);}'+
   'void main(){vec3 o=M0(t)*vec3(v*1.02,2.),d=M0(t)*vec3(0.,0.,-1.);o.x-=.13;float T=.9,e=1.,m=0.;vec2 h;for(int i=0;i<44;i++){h=map(o+d*T);e=min(e,h.x);if(h.x<.002){m=h.y;break;}T+=h.x*.92;if(T>3.2)break;}'+
   'float al=m>0.?1.:smoothstep(w*1.3,0.,e);if(al<.01)discard;vec3 p=o+d*T;vec2 f=vec2(.004,-.004);vec3 n=normalize(f.xyy*map(p+f.xyy).x+f.yyx*map(p+f.yyx).x+f.yxy*map(p+f.yxy).x+f.xxx*map(p+f.xxx).x);if(m<.5)m=map(p).y;'+
   'vec3 L=normalize(M0(t)*vec3(-.55,.6,.62)),E=M0(t)*vec3(0.,-1.,0.),c;float sp=40.,ks=.3;'+
   'if(m<1.5){vec3 b=vec3(h3(p*34.),h3(p*34.+9.),h3(p*34.+17.))-.5,b2=vec3(h3(p*71.+3.),h3(p*71.+5.),h3(p*71.+8.))-.5;n=normalize(n+b*.42+b2*.22);c=vec3(.86,.55,.17);ks=1.1;sp=14.;if(abs(p.x-.3)<.012||abs(abs(p.x-.3)-.2)<.006)c=vec3(.2,.16,.1);}'+
   'else if(m<2.5){vec2 g=abs(fract(vec2((p.x+.91)*13.6,(p.y+.215)*9.3))-.5);float l=step(.455,max(g.x,g.y));c=mix(vec3(.045,.085,.24),vec3(.5,.55,.62),l*.55);ks=.9;sp=26.;if(abs(p.y)<.008)c=vec3(.6);}else if(m<3.5)c=vec3(.1,.11,.13);else if(m<4.5)c=vec3(.62,.64,.68);else c=vec3(.9,.9,.88);'+
   'float df=max(dot(n,L),0.),sh=1.,tt=.03;for(int i=0;i<12;i++){float q=map(p+n*.006+L*tt).x;sh=min(sh,q*16./tt);tt+=clamp(q,.02,.12);if(sh<.02)break;}sh=clamp(sh,0.,1.);float ao=clamp(map(p+n*.06).x/.06,.25,1.);'+
   'vec3 H=normalize(L-d);float rf=pow(max(dot(n,H),0.),sp)*ks;vec3 rr=reflect(d,n);vec3 env=mix(vec3(.02,.03,.06),vec3(.24,.46,.72),smoothstep(-.1,.9,dot(rr,E)))+vec3(.9,.92,1.)*pow(max(dot(rr,L),0.),8.)*.7;'+
   'vec3 C=c*(df*sh*1.9+ao*(.1+.34*max(dot(n,E)*.5+.5,0.)*vec3(.5,.75,1.)))+(m<2.5?c*env*1.1:env*.12)*ao+rf*sh*vec3(1.,.95,.85)*.8;C=C/(1.+C*.35);gl_FragColor=vec4(pow(C,vec3(.72))*al,al)*s;}');
  var B=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,B);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  var loc={};[['E',E,'q a b l r m R h s e x sp'],['V',V,'q t s w pq']].forEach(function(o){loc[o[0]]={};o[2].split(' ').forEach(function(n){loc[o[0]][n]=g.getUniformLocation(o[1],n)})});
  var an=g.getExtension('EXT_texture_filter_anisotropic');
  function tex(rep){var t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGB,1,1,0,g.RGB,g.UNSIGNED_BYTE,new Uint8Array([0,0,0]));g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,rep?g.REPEAT:g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);return t}
  function fill(t,s,f){g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,f||g.RGB,f||g.RGB,g.UNSIGNED_BYTE,s);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);if(an)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4)}
  var ta=tex(1),tb=tex(1),tl=tex(1),x=0,h=0,h1=0,lo=(127-150)*PI/180,la=.35,tg={lo:127*PI/180,la:.5},mk=[0,0,0],drag=0,free=0,t0=0,see=1,run=0,tok=0,px=0,ph=0;
  function size(){var r=c.clientWidth;if(!r)return;px=Math.round(r*Math.min(devicePixelRatio||1,2));if(c.width!==px)c.width=c.height=px}
  function quad(q,a,b,w,z){g.uniform4f(q,a,b,w,z)}
  function frame(t){run=0;if(!see||D.hidden)return;var dt=Math.min(50,t-(t0||t));t0=t;size();
    if(!drag){if(free>0)free-=dt;else{var sw=still?0:Math.sin(t/5200)*.2,k=still?1:1-Math.exp(-dt/620),dl=((tg.lo+sw-lo+PI)%(2*PI)+2*PI)%(2*PI)-PI;lo+=dl*k;la+=(tg.la-la)*k}}
    if(h<h1)h=still?h1:Math.min(h1,h+dt/2600);
    g.viewport(0,0,c.width,c.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
    /* 극 가까이를 지나는 길. 뒤로 갈 때는 먼저, 앞으로 올 때는 나중에 그린다 */
    if(!still)ph+=dt/15000*2*PI;else ph=.9;var or=R*1.17,a=ph,sx=Math.sin(a)*.34*or-Math.cos(a)*.32*or,sy=Math.cos(a)*or*.98,sz=Math.sin(a)*or;
    function sat(){g.useProgram(V);var f=.2*(1+sz*.28);quad(loc.V.q,sx,sy,f,f);g.uniform1f(loc.V.t,.3*Math.cos(a)-.25);g.uniform2f(loc.V.pq,.55+.5*Math.sin(a*.5+.6),.42+.22*Math.cos(a));g.uniform1f(loc.V.w,2.2/(c.width*f));g.uniform1f(loc.V.s,sz<0?.8:1);g.drawArrays(g.TRIANGLES,0,3)}
    if(sz<0)sat();
    g.useProgram(E);[ta,tb,tl].forEach(function(t,i){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t)});var u=loc.E;g.uniform1i(u.a,0);g.uniform1i(u.b,1);g.uniform1i(u.l,2);quad(u.q,0,0,1,1);g.uniform2f(u.r,lo,la);
    g.uniform3f(u.m,mk[0],mk[1],mk[2]*(still?1:1+.07*Math.sin(t/420)));g.uniform1f(u.R,R);g.uniform1f(u.h,h);g.uniform1f(u.e,3/(c.width*R/2));g.uniform1f(u.x,x);g.uniform3f(u.sp,sx/R+.1,sy/R-.12,sz);g.drawArrays(g.TRIANGLES,0,3);
    if(sz>=0)sat();
    if(!still||h<h1||drag)kick()}
  function kick(){if(!run)run=requestAnimationFrame(frame)}
  new IntersectionObserver(function(e){see=e[0].isIntersecting;if(see){t0=0;kick()}}).observe(c);
  D.addEventListener('visibilitychange',function(){t0=0;kick()});addEventListener('resize',kick);
  /* 돌리기 */
  var dn=0;c.style.touchAction='pan-y';
  c.addEventListener('pointerdown',function(e){drag=1;dn=[e.clientX,e.clientY,lo,la,0];c.setPointerCapture(e.pointerId);kick()});
  c.addEventListener('pointermove',function(e){if(!dn)return;var s=2.4/c.clientWidth,a=e.clientX-dn[0],b=e.clientY-dn[1];dn[4]=Math.max(dn[4],Math.abs(a)+Math.abs(b));lo=dn[2]-a*s;la=Math.max(-1.4,Math.min(1.4,dn[3]+b*s))});
  c.addEventListener('pointerup',function(e){if(dn&&dn[4]<6){var r=c.getBoundingClientRect(),X=((e.clientX-r.left)/r.width*2-1)/R,Y=(1-(e.clientY-r.top)/r.height*2)/R,q=X*X+Y*Y;if(q<1){var z=Math.sqrt(1-q),cy=Math.cos(la),sy=Math.sin(la),y=Y*cy+z*sy,zz=z*cy-Y*sy;hit(Math.asin(y)*180/PI,(((Math.atan2(X,zz)+lo)*180/PI+180)%360+360)%360-180)}}else free=6e3;dn=drag=0});
  c.addEventListener('pointercancel',function(){dn=drag=0;free=3e3});
  return{
    coast:function(L){var q=(px>700||innerWidth>900)&&g.getParameter(g.MAX_TEXTURE_SIZE)>=4096?2:1,o=el('canvas'),w=o.width=2048*q,H=o.height=1024*q,k=o.getContext('2d');k.fillStyle='#000';k.fillRect(0,0,w,H);k.strokeStyle='#fff';k.lineWidth=1.5*q;k.lineJoin='round';k.beginPath();L.forEach(function(l){l.forEach(function(p,i){var X=(p[0]+180)/360*w,Y=(90-p[1])/180*H;i?k.lineTo(X,Y):k.moveTo(X,Y)})});k.stroke();fill(tl,o,g.LUMINANCE);kick()},
    /* o: 바라볼 곳, 표시 고리 크기(도), 사진 주소 둘 */
    set:function(o){var m=++tok;tg={lo:o.c[1]*PI/180,la:Math.max(-.9,Math.min(.9,o.c[0]*PI/180*.86))};mk=[o.c[1]*PI/180,o.c[0]*PI/180,o.r*PI/180];h=h1=0;free=0;if(still){lo=tg.lo;la=tg.la}kick();
      var l=o.u||[],i=[],n=l.length;function done(){if(m!==tok||--n>0)return;var a=i[0]||i[1];o.on&&o.on(!!a);if(!a)return;fill(ta,a);x=i[0]&&i[1]?1:0;if(x)fill(tb,i[1]);h1=1;t0=0;kick()}
      if(o.src){o.src(function(q){if(m!==tok)return;fill(ta,q);x=0;h1=1;t0=0;kick()});return}
      if(!n){o.on&&o.on(false);return}l.forEach(function(u,j){img(u,function(q){i[j]=q;done()},done)})}}
})();
function hit(a,o){if(S||!cur||!cur.k||Math.abs(a)>80)return;map.to([a,o,18]);press('#spl',-1);$('#photo').scrollIntoView({behavior:still?'auto':'smooth',block:'start'})}

/* 바닷가 선 */
fetch('orbit/coast.json').then(function(r){return r.json()}).then(function(J){coast=J.map(function(l){var x=l[0],y=l[1],o=[[x/100,y/100]];for(var i=2;i<l.length;i+=2){x+=l[i];y+=l[i+1];o.push([x/100,y/100])}return o});gl.coast(coast);map.redraw()}).catch(function(){});

/* 별: 밝기가 다른 점만 한 번 찍는다 */
(function(){var c=$('.sps'),w0=0;function f(){var w=c.clientWidth,h=c.clientHeight,r=Math.min(devicePixelRatio||1,2),g=c.getContext('2d'),s=7;if(!w||w===w0)return;w0=w;c.width=w*r;c.height=h*r;function n(){s=s*16807%2147483647;return s/2147483647}
  for(var i=0,N=w*h/2600;i<N;i++){var q=Math.pow(n(),4);g.globalAlpha=.18+q*.75;g.fillStyle=n()<.15?'#ffe6bd':'#dcebff';g.beginPath();g.arc(n()*c.width,n()*c.height,(.45+q*.95)*r,0,7);g.fill()}}f();addEventListener('resize',f)})();

/* ── 날짜 하나를 보여 준다 ── */
function press(s,n){$$(s+' button').forEach(function(b,i){b.setAttribute('aria-pressed',i===n)})}
function wms(k,d,b,w,h,p){return GB+'wms/epsg'+(p||3857)+'/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS='+layer(k)+'&STYLES=&CRS=EPSG:'+(p||3857)+'&TIME='+d+'&BBOX='+b+'&FORMAT=image/jpeg&WIDTH='+w+'&HEIGHT='+h}
var HALF=20037508.342789244;
function bb(c){var b=box(c),h=b.w*AR/2;return[(b.x-b.w/2)*2-1,1-(b.y+h)*2,(b.x+b.w/2)*2-1,1-(b.y-h)*2].map(function(v){return(v*HALF).toFixed(1)}).join()}
/* 담아 둔 사진(미리보기): 달과 날마다 한 장에 2000~2026년을 여섯 칸씩 */
var SP={};
function sheet(d,ok,no){var q=d.slice(5),e=SP[q]=SP[q]||{l:[]};if(e.i)return ok(e.i);if(e.x)return no&&no();e.l.push([ok,no]);if(e.l.length>1)return;function bad(){e.x=1;e.l.forEach(function(f){f[1]&&f[1]()});e.l=[]}S.day(q,function(u){img(u,function(i){e.i=i;e.l.forEach(function(f){f[0](i)});e.l=[]},bad)},bad)}
function cell(d,ok,no){if(S.none.indexOf(d)>=0)return no&&no();sheet(d,function(i){var n=d.slice(0,4)-2000,o=el('canvas');o.width=S.w;o.height=S.h;o.getContext('2d').drawImage(i,n%6*S.w,Math.floor(n/6)*S.h,S.w,S.h,0,0,S.w,S.h);ok(o)},no)}
/* 메르카토르 조각을 지구 전체 그림(위도와 경도가 고른)에 옮겨 붙인다 */
function wrap(i,c){var o=el('canvas');o.width=2048;o.height=1024;var g=o.getContext('2d'),b=box(c),t=ilat(b.y-b.w*AR/2),u=ilat(b.y+b.w*AR/2);g.fillStyle='#0b1f33';g.fillRect(0,0,2048,1024);for(var y=Math.ceil((90-t)/180*1024);y<(90-u)/180*1024;y++){var a=90-(y+.5)/1024*180,s=(my(a)-(b.y-b.w*AR/2))/(b.w*AR)*i.height;g.drawImage(i,0,Math.max(0,Math.min(i.height-1,s)),i.width,1,(b.x-b.w/2)*2048,y,b.w*2048,1)}return o}

function blank(d){return P.no.indexOf(d)>=0||S&&S.none.indexOf(d)>=0}
function show(d,o){o=o||{};var e=EV[d],k=e&&!o.k?e.k:o.k||best(d),kr=!e||o.kr,c=kr?KR:e.c;if(e&&o.kr&&!o.k)k=best(d);cur={d:d,k:k,e:e,kr:kr};
  $('#spd').value=d;$('#photo').hidden=false;$('#years').hidden=$('.spn').hidden=!!Z;
  var t=$('#sph');$('#spk').textContent=ko(d)+' '+'일월화수목금토'[new Date(ms(d)).getUTCDay()]+'요일';t.textContent=e?e.t:'이날의 한반도';
  var b=$('#spb');b.textContent='';function p(x,c){var q=el('p',c,x);b.appendChild(q);return q}function a(h,x){if(S.plain&&!/^https/.test(h))return el('span',0,x);var l=el('a',0,x);l.href=h;if(/^https/.test(h))l.rel='noopener';return l}
  if(e){p(e.x);if(e.l)p('','go').appendChild(a(e.l[0],e.l[1]));if(e.s){var z=p('자료: ','fine');z.appendChild(a(e.s[1],e.s[0]))}}
  else if(k&&blank(d))p(P.sat[k][0]+' 위성의 자료는 있지만 한반도 자리가 비어 있습니다. 하루 앞뒤를 눌러 보세요.');
  else if(k){var n=Math.round((ms(iso(Date.now()))-ms(d))/864e5);p('오늘로부터 '+n.toLocaleString('ko-KR')+'일 전, '+P.sat[k][0]+' 위성이 '+P.sat[k][3]+'에 한반도 위를 지나며 찍은 사진입니다.');
    var m=+d.slice(5,7),y=+d.slice(0,4),l=(W&&W.days||[]).filter(function(q){return q[0]===m&&q[1]===+d.slice(8)&&U.by[q[4]]});
    if(l.length){l.sort(function(q,r){return Math.abs(q[2]-y)-Math.abs(r[2]-y)});p('같은 날짜에 있던 일','k');var ul=el('ul');l.slice(0,3).forEach(function(q){var li=el('li');if(q[2])li.appendChild(el('b',0,q[2]+'년'));li.appendChild(a(U.by[q[4]].h,q[3]));ul.appendChild(li)});b.appendChild(ul)}}
  else p('이날은 위성 자료가 비어 있습니다. 하루 앞뒤를 눌러 보세요.');
  $$('[data-go]').forEach(function(x){var q=add(d,+x.dataset.go);x.disabled=q<FIRST||q>LAST});
  /* 볼 곳 */
  var pl=$('#spl');pl.textContent='';(e?[['그날의 자리',e.c,0]]:[]).concat([['한반도',KR,1]],S?[]:[['동아시아',EA,1]]).forEach(function(q,i){var x=el('button',0,q[0]);x.type='button';x.addEventListener('click',function(){if(S){show(d,{kr:q[2]})}else{map.to(q[1]);press('#spl',i)}});pl.appendChild(x)});pl.hidden=!k||Z||pl.children.length<2;press('#spl',e&&kr?1:0);
  var sa=$('#spa');sa.textContent='';var L=sats(d);L.forEach(function(q){var x=el('button',0,P.sat[q][0]);x.type='button';x.title=P.sat[q][3]+'에 지나는 위성';x.setAttribute('aria-pressed',q===k);x.addEventListener('click',function(){show(d,{k:q,kr:kr,keep:1})});sa.appendChild(x)});sa.hidden=!!S||L.length<2;
  $('#spsv').hidden=!!S||!k||kr&&blank(d);
  $('#spp').setAttribute('aria-label',e&&!kr?e.a:ko(d)+'의 위성 사진');
  /* 큰 사진 */
  var ev=e&&!kr&&k===e.k;
  map.set({d:d,k:k,c:c,src:ev?function(ok,no){img('orbit/'+d+'.webp',ok,no)}:S&&k?function(ok,no){cell(d,ok,no)}:k&&kr&&blank(d)?function(ok,no){no()}:0});
  /* 지구 */
  var note=$('#spc');note.textContent=k?'지구를 받는 중':'';
  var on=function(v){note.textContent=v?ko(d)+'의 지구'+(S?'':'. 누르면 그 자리를 크게 봅니다'):k?'이날의 지구 사진을 받지 못했습니다':'사진이 남아 있지 않은 날입니다'};
  if(!o.keep||!S){var g={c:c,r:Math.max(5,c[2]*.42),on:on};
    if(!k)gl.set(g);
    else if(S){if(e){g.u=[S.globe(d)];gl.set(g)}else{g.src=function(ok){cell(d,function(i){note.textContent=ko(d)+'. 미리보기에는 한반도 자리만 담았습니다';ok(wrap(i,KR))},function(){on(false)})};gl.set(g)}}
    else{var f=/[at]/.test(k)?sats(d).filter(function(q){return/[at]/.test(q)&&q!==k})[0]:0;g.u=[k].concat(f||[]).map(function(q){return wms(q,d,'-90,-180,90,180',2048,1024,4326)});gl.set(g)}}
  if(!o.keep&&!Z)years(d);
  if(o.go){var v=$('#photo');v.scrollIntoView({behavior:still?'auto':'smooth',block:'start'});t.focus({preventScroll:true})}}

function years(d){var q=d.slice(5),u=$('#spys'),t=+q.slice(0,2)+'월 '+ +q.slice(3)+'일';u.textContent='';$('#spyt').textContent='2000년부터 해마다 '+t+'의 한반도입니다. 같은 날짜라도 하늘은 해마다 다릅니다.';
  for(var y=2000;y<=+LAST.slice(0,4);y++)(function(y){var x=y+'-'+q,li=el('li'),ok=real(x)&&x>=FIRST&&x<=LAST,k=ok&&best(x);if(ok&&(!k||blank(x)))ok=0;
    if(!ok){li.appendChild(el('span','no',real(x)?x<FIRST||x>LAST?'':'사진 없음':'2월은 28일까지'));li.appendChild(el('b',0,y));u.appendChild(li);return}
    var b=el('button');b.type='button';b.setAttribute('aria-label',ko(x)+' 사진 보기');if(x===d)b.setAttribute('aria-current','true');var h=el('span');b.appendChild(h);b.appendChild(el('b',0,y));
    if(S)sheet(x,function(i){var n=y-2000;h.style.cssText='background:url('+i.src+') '+(n%6)*20+'% '+Math.floor(n/6)*25+'%/600% 500%'});
    else{var i=new Image();i.loading='lazy';i.decoding='async';i.alt='';i.width=240;i.height=180;i.src=wms(k,x,bb(KR),240,180);h.appendChild(i)}
    b.addEventListener('click',function(){show(x,{go:1,kr:1})});li.appendChild(b);u.appendChild(li)})(y)}

/* 고르기 */
var F=$('#spf'),I=$('#spd'),M=$('#spm');F.hidden=!!Z;I.max=LAST;
if(Z)$('.spt>p').textContent='날씨가 사진에 또렷이 남은 스물네 날, 위성이 찍은 지구입니다. 아래에서 날을 고르면 지구가 그 자리로 돕니다.';
if(Z&&/^https:/.test(S.more||'')){var ml=el('a','spr','다른 날짜는 따로 연 미리보기에서');ml.href=S.more;ml.rel='noopener';F.parentNode.insertBefore(ml,F)}
F.addEventListener('submit',function(e){e.preventDefault();var d=I.value;M.textContent='';
  if(!real(d))M.textContent='날짜를 골라 주세요.';else if(d<FIRST)M.textContent='사진은 2000년 2월 24일부터 있습니다. 그 뒤의 날을 골라 주세요.';else if(d>LAST)M.textContent=ko(LAST)+'까지 볼 수 있습니다.';else show(d,{go:1})});
F.noValidate=true;
$('[data-any]').addEventListener('click',function(){var a=ms(FIRST),b=ms(LAST),d;do d=iso(a+Math.floor(Math.random()*((b-a)/864e5+1))*864e5);while(!best(d)||blank(d));M.textContent='';show(d,{go:1})});
$$('[data-go]').forEach(function(b){b.addEventListener('click',function(){show(add(cur.d,+b.dataset.go),{kr:cur.kr&&!!cur.e})})});
$$('.spe [data-d]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();show(a.dataset.d,{go:1})})});
$('#spq').addEventListener('change',function(){map.line(this.checked)});
$('#spsv').addEventListener('click',function(){map.save($('#spk').textContent+' · '+P.sat[cur.k][0])});

/* 처음 보이는 날: 주소에 적힌 날, 아니면 오늘과 철이 가장 가까운 사건 */
var h=(location.hash.match(/^#d=(\d{4}-\d\d-\d\d)$/)||[])[1];
if(real(h)&&h>=FIRST&&h<=LAST&&(!Z||EV[h]))show(h);
else{var now=new Date(),q=function(m,d){return(Date.UTC(2001,m,d)-Date.UTC(2001,now.getMonth(),now.getDate()))/864e5},far=function(e){var p=e.d.split('-'),g=Math.abs(q(p[1]-1,+p[2]));return Math.min(g,365-g)};
  show(P.ev.slice().sort(function(a,b){return far(a)-far(b)})[0].d)}
})();
