// 배. 블렌더 조각(선체 · 갑판 · 유리)을 짐칸 수에 맞춰 한 덩이로 잇고, 칠과 녹물과 물기는 셰이더로 그린다
import{T,V3,C,mat}from'../kit/stage.js';
export const LM=1.5,LB=3.3,LS=4.3,Z0=-3.3,SC=.88; // 짐칸 · 뱃머리 · 뱃고물 길이, 뱃머리 이음 자리, 크기
// 조각 여럿을 한 도형으로
export function join(G,L){let n=0,k=0;for(const[id]of L){n+=G[id].attributes.position.count;k+=G[id].index.count}const P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3),I=new Uint32Array(k);let o=0,q=0;
  for(const[id,x=0,y=0,z=0,a=0,s=1]of L){const g=G[id],p=g.attributes.position.array,m=g.attributes.normal.array,c=g.attributes.color.array,ca=Math.cos(a),sa=Math.sin(a),l=p.length;for(let i=0;i<l;i+=3){const j=o*3+i;P[j]=(p[i]*ca+p[i+2]*sa)*s+x;P[j+1]=p[i+1]*s+y;P[j+2]=(-p[i]*sa+p[i+2]*ca)*s+z;N[j]=m[i]*ca+m[i+2]*sa;N[j+1]=m[i+1];N[j+2]=-m[i]*sa+m[i+2]*ca;K[j]=c[i];K[j+1]=c[i+1];K[j+2]=c[i+2]}const x_=g.index.array;for(let i=0;i<x_.length;i++)I[q+i]=x_[i]+o;q+=x_.length;o+=l/3}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(K,3));g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();return g}
// 어떤 배를 지을지: kind 는 oil(유조선) · cont(컨테이너선) · bulk(벌크선)
export function plan(kind,n,up={}){const z1=Z0+n*LM,H=[['hbow',0,0,Z0],['hstern',0,0,z1]],F=[['fbow',0,0,Z0],['fstern',0,0,z1]];for(let i=0;i<n;i++){const z=Z0+LM*(i+.5);H.push(['hmid',0,0,z]);F.push(['fmid',0,0,z],[kind,0,0,z])}
  if(kind==='oil')F.push(['manif',0,0,Z0+LM*(n>>1)]);if(kind==='bulk')for(let i=1;i<n;i+=2)F.push(['derr',i%4===1?-.985:.985,.98,Z0+LM*i]);if(up.bow)F.push(['plate',0,0,Z0]);if(up.engine)F.push(['pipe2',.52,1.88,z1+2.28]);return{H,F,W:[['gstern',0,0,z1]],z1}}
// 선체에 찍는 표시: 왼쪽은 물 깊이 숫자, 가운데는 짐 싣는 금과 뱃머리 표시, 오른쪽은 배 이름
const F_="'Pretendard Variable',Pretendard,sans-serif",tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.anisotropy=8;return t};
let DC,BC;const decal=()=>DC||(DC=tex(1024,512,x=>{x.fillStyle='#000';x.fillRect(0,0,1024,512);x.fillStyle=x.strokeStyle='#fff';x.textAlign='center';x.font='800 52px '+F_;for(let i=0;i<7;i++){x.fillText(13-i,54,56+i*72);x.fillRect(96,38+i*72,20,7)}
  x.lineWidth=9;x.beginPath();x.arc(250,130,60,0,7);x.stroke();x.fillRect(160,125,180,10);x.fillRect(372,50,9,160);for(let i=0;i<5;i++)x.fillRect(381,50+i*38,46,8);
  x.beginPath();x.arc(230,370,50,0,7);x.stroke();x.beginPath();x.moveTo(195,335);x.lineTo(265,405);x.moveTo(265,335);x.lineTo(195,405);x.stroke();x.beginPath();x.moveTo(340,300);x.lineTo(340,400);x.arc(375,400,35,Math.PI,0,true);x.lineTo(430,400);x.stroke();
  x.font='800 170px '+F_;x.fillText('뱃길',760,190)}));
// 컨테이너 옆의 번호와 그림. 회사 이름 대신 날씨 그림
const boxT=()=>BC||(BC=tex(1024,1024,x=>{x.fillStyle='#000';x.fillRect(0,0,1024,1024);x.fillStyle=x.strokeStyle='#fff';x.lineCap='round';for(let i=0;i<10;i++){const X=(i%2)*512,Y=(i>>1)*204;x.font='700 27px '+F_;x.textAlign='right';x.fillText(String(204817+i*71933).slice(0,6)+'  '+(i*3%10),X+486,Y+42);x.fillText('45G1',X+486,Y+74);x.fillRect(X+400,Y+150,86,5);x.fillRect(X+400,Y+162,60,5);x.lineWidth=13;const cx=X+112,cy=Y+104;x.beginPath();
  if(i%5===0){x.arc(cx,cy,33,0,7);x.fill();for(let a=0;a<8;a++){x.beginPath();x.moveTo(cx+Math.cos(a*.785)*50,cy+Math.sin(a*.785)*50);x.lineTo(cx+Math.cos(a*.785)*68,cy+Math.sin(a*.785)*68);x.stroke()}}else if(i%5===1){for(let k=0;k<3;k++){x.beginPath();for(let u=0;u<=40;u++)x.lineTo(X+40+u*4.6,cy-36+k*36+Math.sin(u*.47)*12);x.stroke()}}else if(i%5===2){for(const[a,b,r]of[[-34,12,30],[4,-12,42],[44,14,28]]){x.beginPath();x.arc(cx+a,cy+b,r,0,7);x.fill()}x.fillRect(cx-34,cy+14,80,28)}else if(i%5===3){for(let a=0;a<3;a++){x.beginPath();x.moveTo(cx-Math.cos(a*1.047)*58,cy-Math.sin(a*1.047)*58);x.lineTo(cx+Math.cos(a*1.047)*58,cy+Math.sin(a*1.047)*58);x.stroke()}}}}));
export const boxMat=(U,color='#fff')=>mat({vertexColors:true,color,roughness:.6,side:T.DoubleSide},{key:'cbox',u:{nz:U.nz,bt:{value:boxT()},wet:U.wet},vh:'varying vec3 bi;',v:`bi=vec3(.37,.61,.13);
#ifdef USE_INSTANCING
bi=fract(sin(vec3(dot(floor(instanceMatrix[3].xyz*9.+.5),vec3(12.98,78.23,37.7)))+vec3(0.,1.7,3.1))*vec3(437.5,571.3,919.7));
#endif
`,fh:'varying vec3 bi;uniform sampler2D nz,bt;uniform float wet;float bR;',
  c:`{vec3 p=oP,c=diffuseColor.rgb;float l=dot(c,vec3(.3,.55,.15));c=mix(c,vec3(l)*1.05,.06+.16*bi.x)*(.98+.3*bi.y);float end=step(.655,abs(p.z)),sd=step(.19,abs(p.x))*(1.-end),top=step(.5,p.y)*(1.-end);vec2 q=mix(vec2(p.z,p.y),vec2(p.x,p.y),end);q=mix(q,p.xz,top);
    float n=texture2D(nz,q*.8+bi.xy*5.).r,n2=texture2D(nz,q*2.9+bi.yz*3.).r,st=texture2D(nz,vec2(q.x*2.3+bi.z*9.,q.y*.14)).r;c*=.8+.34*n;c=mix(c,c*vec3(.55,.5,.46),smoothstep(.5,.75,st)*(1.-top)*.5);c=mix(c,vec3(.5,.48,.45),top*.22*n2);
    float ed=min(.27-abs(p.x),min(.685-abs(p.z),min(p.y,.55-p.y)*1.3)),ru=smoothstep(.66,.84,n2*.65+n*.35+smoothstep(.1,.0,ed)*.13+(bi.x-.55)*.2)*smoothstep(.24,.02,ed);c=mix(c,mix(vec3(.16,.055,.022),vec3(.33,.13,.05),n2),ru*.85);
    if(sd>.5){float id=floor(bi.z*9.99);vec2 t=vec2((p.x>0.?-p.z:p.z)/1.24+.5,(p.y-.06)/.42);if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){float w=texture2D(bt,vec2((t.x+mod(id,2.))*.5,1.-(floor(id*.5)+1.-t.y)*.19922)).r;if(bi.y<.4&&t.x<.5)w=0.;c=mix(c,l>.42?vec3(.06,.09,.13):vec3(.8,.79,.74),w*(.66+.4*n)*(1.-ru));}}
    bR=mix(.5+.25*n,.92,ru);bR=mix(bR,.16,wet*(.35+.5*top));diffuseColor.rgb=c*(1.-.25*wet);}`,r:'roughnessFactor=bR;'});
export function shipMats(U){const fh='uniform sampler2D nz;uniform float wet,nite;',VO={vh:'varying vec3 oY_,oZ_,oX_;',v:'oX_=normalMatrix*vec3(1.,0.,0.);oY_=normalMatrix*vec3(0.,1.,0.);oZ_=normalMatrix*vec3(0.,0.,1.);'};return{
  // 선체: 철판 한 장 한 장의 빛바램과 우그러짐, 용접 자국, 녹물, 물때, 부딪혀 벗겨진 칠
  hull:mat({vertexColors:true,color:'#fff',roughness:.42,side:T.DoubleSide,envMapIntensity:1.1},{key:'hull',u:{nz:U.nz,wv:U.wv,wet:U.wet,nite:U.nite,hc:U.hc,dt:U.dt,dc:{value:decal()},tm:U.tm,shal:U.shal,scl:U.scl,li:U.li,shl:U.shl},...VO,fh:fh+`varying vec3 oX_,oY_,oZ_;uniform vec3 hc,shal,scl;uniform vec4 dt[6],shl;uniform sampler2D dc,wv;uniform float tm,li;vec2 hg;float hR,hS,hL;
    float dk(vec2 p,vec4 r,vec4 t){vec2 q=(p-r.xy)/(r.zw-r.xy);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;return texture2D(dc,mix(t.xy,t.zw,q)).r;}`,
    c:`{float y=oP.y,z=oP.z,ao=diffuseColor.r,sx=sign(oP.x+1e-5),tr=step(.9,abs(vNormal.z*0.+normalize(cross(dFdx(oP),dFdy(oP))).z));vec2 q=vec2(z+tr*oP.x,y);float fz=fwidth(z)+1e-4,fy=fwidth(y)+1e-4;
    float n=texture2D(nz,q*vec2(.11,.16)).r,n2=texture2D(nz,vec2(q.x*.95,y*.045)+.3).r,n3=texture2D(nz,q*.55).r,n4=texture2D(nz,q*2.3).r,n5=texture2D(nz,vec2(q.x*3.1,y*.1)).r;
    // 철판 나눔: 가로 줄마다 이음을 어긋나게
    float row=floor(y/.235),pz=q.x/.75+fract(row*.5),ro=fract(sin(dot(vec2(floor(pz),row),vec2(12.98,78.23)))*437.5),far=1.-smoothstep(.02,.12,fz);
    vec3 top=mix(hc,vec3(dot(hc,vec3(.4)))*1.5+.035,.1+.34*n+.1*ro)*(.8+.3*n+.22*(ro-.5));top=mix(top,top*1.35+.02,smoothstep(.55,.75,n3)*.35);
    vec3 red=mix(vec3(.36,.062,.04),vec3(.5,.17,.12),n3*.75)*(.72+.34*n4+.14*ro);
    float aa=fy*.8+.002,wl=.335;vec3 c=mix(red,vec3(.74,.73,.68),smoothstep(wl-aa,wl+aa,y));c=mix(c,top,smoothstep(wl+.03-aa,wl+.03+aa,y));
    // 예인선이 밀고 부두에 쓸린 자국
    float rub=smoothstep(.57,.74,texture2D(nz,vec2(z*.07+sx*.3,y*.9)).r)*smoothstep(.4,.5,y)*smoothstep(1.02,.8,y);c=mix(c,c*.45+.012,rub*.6);
    // 표시
    vec2 s=vec2(-z*sx,y);float mk=0.;
    mk+=dk(vec2(s.x,y),sx>0.?vec4(4.98,.2,5.14,1.02):vec4(-5.14,.2,-4.98,1.02),vec4(.01,.0,.125,1.));mk+=dk(vec2(s.x,y),vec4(-.25,.52,.2,.79),vec4(.15,.55,.44,1.));mk+=dk(vec2(s.x,y),sx>0.?vec4(4.28,.42,4.62,.66):vec4(-4.62,.42,-4.28,.66),vec4(.15,.0,.44,.5));
    mk+=dk(vec2(s.x,y),sx>0.?vec4(4.5,1.06,5.3,1.3):vec4(-5.3,1.06,-4.5,1.3),vec4(.52,.5,.97,1.));c=mix(c,vec3(.82,.81,.76),min(mk,1.)*(.7+.35*n4)*(1.-tr));
    // 용접 이음과 못 편 우그러짐
    float e1=min(fract(pz),1.-fract(pz))*.75,e2=min(fract(y/.235),1.-fract(y/.235))*.235,wd=max(smoothstep(.011+fz,.0,e1),smoothstep(.009+fy,.0,e2))*far;c*=1.-wd*.3;
    vec2 w2=vec2(33.5,26.7);hg=vec2(sin(z*w2.x)*abs(sin(y*w2.y*.5)),sin(y*w2.y)*.6*abs(sin(z*w2.x*.5)))*.055*(.35+1.1*n)*(1.-smoothstep(.02,.06,fz));hg+=vec2((e1<.012?sign(fract(pz)-.5):0.),(e2<.01?sign(fract(y/.235)-.5):0.))*.1*far;
    // 녹물: 갑판 물구멍과 닻 구멍, 이음매에서 흘러내린다
    float dn=1.25-y,ru=smoothstep(.62,.84,n2+.1*smoothstep(.55,.0,dn)+.06*n4)*smoothstep(.2,.75,y)*(.35+.65*smoothstep(1.,.1,dn));ru+=smoothstep(.62,.78,n3*.55+n4*.45)*smoothstep(.62,.3,y)*.7;ru+=exp(-pow((abs(z+5.35)-.02)*9.,2.))*smoothstep(.95,.8,y)*smoothstep(.1,.5,y)*(.1+.8*n5);ru=clamp(ru,0.,1.);c=mix(c,mix(vec3(.13,.045,.02),vec3(.34,.14,.055),n5),ru*.72);
    // 물때와 소금기
    float w=smoothstep(.27+.26*(n3-.4),.06,y),sl=smoothstep(.1,.0,abs(y-.3-.16*(n2-.5)))*smoothstep(.45,.7,n4);c=mix(c,vec3(.1,.115,.06),w*(.35+.4*n4));c=mix(c,vec3(.62,.63,.6),sl*.22);
    // 부딪힌 자리
    hS=0.;for(int i=0;i<6;i++){vec4 k=dt[i];if(k.w<=0.||oP.x*sign(k.z)<-.12)continue;float r=abs(k.z);vec2 e=(vec2(z,y)-k.xy)/vec2(r*1.7,r);float d=dot(e,e);if(d>3.)continue;float sc=texture2D(nz,vec2(z*.45,y*5.+k.w*3.)).r,bl=texture2D(nz,vec2(z*1.1,y*1.3)+k.x).r,m=clamp((1.15-d)*.62+(bl-.5)*1.7+(sc-.5)*1.1,0.,1.)*k.w;hS=max(hS,max(m,smoothstep(.56,.66,sc)*smoothstep(2.6,.6,d)*.8*k.w));float f=exp(-d*1.3)*k.w;hg+=e/vec2(1.7,1.)*f*1.25+(vec2(bl,sc)-.5)*f*.9;}
    c=mix(c,vec3(.3,.085,.05)*(.6+.8*n4),smoothstep(.12,.34,hS));c=mix(c,vec3(.235,.24,.25)*(.45+1.1*n5),smoothstep(.46,.7,hS));
    hL=smoothstep(1.15,.12,y)*(1.-w*.4);hR=mix(.34+.3*n+.12*ro,.72,ru);hR=mix(hR,.13,max(w*.9,wet*.75));hR=mix(hR,.34,smoothstep(.4,.62,hS));diffuseColor.rgb=c*(.42+.58*ao*ao)*(1.-wet*.16);}`,
    r:'roughnessFactor=hR;',
    n:`{vec3 X=normalize(oX_),Y=normalize(oY_),Z=normalize(oZ_),g=Z*hg.x+Y*hg.y;normal=normalize(normal-(g-normal*dot(g,normal)));
    // 물에 튕긴 햇빛이 뱃전에서 일렁인다
    vec2 q=vec2(oP.z*.16+oP.x*.05,oP.y*.2);float ca=texture2D(wv,q*1.1+vec2(tm*.021,-tm*.03)).b*texture2D(wv,q.yx*1.5+vec2(tm*.017,tm*.024)).b;totalEmissiveRadiance+=diffuseColor.rgb*(shal*.5+.25)*scl*li*(.16+ca*2.6)*hL;}`}),
  fit:mat({vertexColors:true,color:C('#fff').multiplyScalar(1.05),roughness:.55,side:T.DoubleSide},{key:'fit',u:{nz:U.nz,wet:U.wet,nite:U.nite},...VO,fh:fh+'varying vec3 oX_,oY_,oZ_;float fR;vec2 fg;',
    c:`{vec3 c=diffuseColor.rgb,N=normalize(cross(dFdx(oP),dFdy(oP)));float up=smoothstep(.7,.95,abs(N.y)),xs=step(.6,abs(N.x)),l=dot(c,vec3(.33)),red=smoothstep(.06,.2,c.r-max(c.g,c.b))*step(c.r,.5),wt=smoothstep(.45,.7,l)*(1.-smoothstep(.1,.25,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b))));
    vec2 q=mix(mix(oP.xy,oP.zy,xs),oP.xz,up);float n=texture2D(nz,q*.5+.1).r,n2=texture2D(nz,q*1.9).r,st=texture2D(nz,vec2(q.x*2.6,q.y*.14)).r,st2=texture2D(nz,vec2(q.x*6.1,q.y*.3)).r;float fw=max(fwidth(q.x),fwidth(q.y))+1e-4,near=1.-smoothstep(.015,.09,fw);
    c*=.78+.34*n+.14*(n2-.5);
    // 벽: 철판 이음, 창 밑과 난간에서 흐른 녹물, 아래쪽 때
    vec2 pl=fract(vec2(q.x/.48,q.y/.43));float sm=max(smoothstep(.022,.0,min(pl.x,1.-pl.x)),smoothstep(.026,.0,min(pl.y,1.-pl.y)))*near*wt*(1.-up);c*=1.-sm*.2;fg=(vec2(n2,st2)-.5)*.12*near*(1.-up)*wt;
    c=mix(c,mix(vec3(.3,.13,.055),vec3(.5,.3,.17),st2),smoothstep(.57,.78,st*.72+st2*.28)*(1.-up)*(.22+.5*wt));c=mix(c,c*vec3(.66,.64,.6),(1.-up)*wt*smoothstep(.45,.75,n)*.5);
    // 갑판: 발길에 닳은 길, 기름때, 벗겨진 녹막이 칠
    vec3 dc_=mix(c,vec3(dot(c,vec3(.45)))*vec3(1.25,.98,.86),.3*n2);dc_=mix(dc_,vec3(.33,.3,.27)*(.7+.6*n2),smoothstep(.54,.7,n*.6+n2*.4)*.55);dc_*=1.-.45*smoothstep(.6,.72,texture2D(nz,q*.27+.6).r);c=mix(c,dc_,up*max(red,step(l,.3)*.6));
    float pu=up*smoothstep(.5,.62,texture2D(nz,q*.33+.2).r+wet*.25)*max(wet,.18)*red;c*=1.-pu*.35;fR=mix(mix(.5,.72,n2),.07,pu);fR=mix(fR,.16,wet*(.3+.4*up));diffuseColor.rgb=c*(1.-wet*.2*up);}`,
    r:'roughnessFactor=fR;',n:'{vec3 g=normalize(oY_)*fg.y+normalize(oZ_)*fg.x;normal=normalize(normal-(g-normal*dot(g,normal)));}'}),
  glass:mat({color:'#0b1a26',roughness:.05,metalness:.25,envMapIntensity:2.2,emissive:'#ffcf87',emissiveIntensity:1},{key:'glass',u:{nz:U.nz,wet:U.wet,nite:U.nite},fh,n:'{float r=fract(sin(dot(floor(oP*vec3(4.,3.,4.)+.5),vec3(12.98,78.23,37.7)))*43758.5);normal=normalize(normal+(vec3(r,fract(r*7.),0.)-.5)*.05);totalEmissiveRadiance*=nite*(oP.y>2.75?.35:step(.38,r)*(.5+r));}'})}}
// 배 이름: 뱃고물에 붙인다
export function nameT(a,b){const c=document.createElement('canvas');c.width=512;c.height=176;const x=c.getContext('2d');x.textAlign='center';x.fillStyle='#f4f0e4';x.font="800 104px 'Pretendard Variable',Pretendard,sans-serif";x.fillText(a,256,92);x.font="700 46px 'Pretendard Variable',Pretendard,sans-serif";x.fillText(b,256,152);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
