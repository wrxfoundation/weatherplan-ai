// 행성 빚기의 날씨 셈. 브라우저와 Node(tools/check-planet.mjs)가 같은 파일을 쓴다. 그리는 일은 planet.js 가 맡는다.
// 차례: 햇빛 → 기온(에너지 균형) → 기압과 바람 → 물기의 이동과 비 → 쾨펜 기후 갈래. 줄인 곳과 근거 논문은 쪽 아래(planet.mjs)에 적는다.
(()=>{
const NX=120,NY=60,N=NX*NY,D2R=Math.PI/180,R=6.371e6,DY=Math.PI/NY,DX=2*Math.PI/NX;
const LAT=new Float64Array(NY),SIN=new Float64Array(NY),COS=new Float64Array(NY),CE=new Float64Array(NY+1);
for(let j=0;j<NY;j++){LAT[j]=-Math.PI/2+(j+.5)*DY;SIN[j]=Math.sin(LAT[j]);COS[j]=Math.cos(LAT[j])}
for(let j=0;j<=NY;j++)CE[j]=Math.max(0,Math.cos(-Math.PI/2+j*DY));
const cl=(x,a,b)=>x<a?a:x>b?b:x,AREA=COS.reduce((a,b)=>a+b)*NX;

// 지구의 땅과 산을 넣었을 때 실제 쾨펜 지도(코텍 외 2006)와 가장 잘 맞도록 고른 값들. tools/check-planet.mjs 로 다시 잰다
const Q={d0:.36,dt:2.2,cland:6,cfac:37,aw:.3,a2:.06,       // 열이 퍼지는 세기(W/m²/도) · 열대에서 더 세게 · 땅과 바다의 열용량 · 햇빛을 되쏘는 몫
 amp:7.2,ex:10,pk:.25,itz:.9,iw:1.9,hr:1.21,jet:3.6,        // 기압 띠의 높낮이(hPa) · 땅과 바다의 기압 차이 · 비구름 띠가 옮겨 가는 몫 · 해들리 순환의 폭 · 높은 곳의 서풍
 vt:.75,vn:.12,k0:3.2,ks:7,                                // 물기를 나르는 바람의 몫(동서 · 남북) · 섞임(10^6 m²/s)
 e0:.17,e1:8,er:.72,soil:3.5,p0:.87,ps:3.3,nl:.7,cv:3.2,ws:.3,oro:.5,lee:90};// 증발 · 흙이 머금는 물 · 비 · 산

// ── 자전: 카스피와 쇼먼(2015)이 컴퓨터로 돌려 얻은 값. w 는 지구의 몇 배로 도는가
const LW=[-4,-3,-2,-1,0,1,2],                         // log2(w): 16일 … 6시간
 EDGE=[80,68,46.5,36.5,25.5,18.2,13].map(x=>x*Q.hr),   // 해들리 순환의 가장자리(그림 6a). 지구에서 30도쯤에 오도록 1.21 을 곱함
 DIFF=[1.8,1.7,1.18,1.2,1,.71,.48];                    // 열이 퍼지는 세기. 적도와 극의 기온 차이(그림 8a)에 맞춤
const look=(t,w)=>{const x=cl(Math.log2(w),-4,2)+4,i=Math.min(5,Math.floor(x));return t[i]+(t[i+1]-t[i])*(x-i)};
const edge=w=>Math.min(88,look(EDGE,w)),bands=w=>1+Math.max(0,(90-edge(w))/edge(w));

// ── 하루 평균 햇빛(W/m²). 길은 동그랗고 한 해는 지구와 같다. m=0 이 1월 가운데, 북반구가 겨울
const sunlight=(lat,m,tilt,S=1360)=>{const dec=Math.asin(Math.sin(tilt)*Math.sin(2*Math.PI*(m-2.2)/12)),c=-Math.tan(lat)*Math.tan(dec),h=c>=1?0:c<=-1?Math.PI:Math.acos(c);
 return S/Math.PI*(h*Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.sin(h))};

// 세 줄 연립방정식(고리 모양)
const cp=new Float64Array(200),dp=new Float64Array(200),q1=new Float64Array(200);
function tri(a,b,c,d,n,x){cp[0]=c[0]/b[0];dp[0]=d[0]/b[0];for(let i=1;i<n;i++){const m=b[i]-a[i]*cp[i-1];cp[i]=c[i]/m;dp[i]=(d[i]-a[i]*dp[i-1])/m}x[n-1]=dp[n-1];for(let i=n-2;i>=0;i--)x[i]=dp[i]-cp[i]*x[i+1]}
const bb=new Float64Array(200),u1=new Float64Array(200),aa=new Float64Array(200);
function ring(a,b,d,n,x){// 아래위 대각은 모두 a(음수), 가운데는 b[i]
 const g=-b[0];for(let i=0;i<n;i++){bb[i]=b[i];u1[i]=0;aa[i]=a}bb[0]=b[0]-g;bb[n-1]=b[n-1]-a*a/g;u1[0]=g;u1[n-1]=a;tri(aa,bb,aa,d,n,x);tri(aa,bb,aa,u1,n,q1);
 const f=(x[0]+a*x[n-1]/g)/(1+q1[0]+a*q1[n-1]/g);for(let i=0;i<n;i++)x[i]-=f*q1[i]}

const es=t=>6.112*Math.exp(17.62*t/(243.12+t));// 포화 수증기압(hPa)

// land: 칸마다 땅의 몫 0~1, high: 땅의 평균 높이(m). day: 하루(시간, 음수면 거꾸로 돎), tilt: 도, 결과는 달마다의 기온 · 비 · 바람
function run({land,high,day=24,tilt=23.4,years=8,sweeps=6,TM,only}){
 let se=0;for(let n=0;n<N;n++)se+=COS[n/NX|0]*(1-land[n])/AREA;const wet=1-Math.exp(-se/.05);// 바다가 거의 없으면 내릴 눈도, 흙이 머금을 물도 없다
 const w=24/Math.abs(day),sg=day<0?-1:1,om=7.292e-5*w*sg,tl=tilt*D2R,M=12;
 // 1. 기온: 스피겔 외(2008)의 에너지 균형 모형(표 1의 3번)을 경도까지 펼친 것
 const D0=Q.d0*look(DIFF,w),hw=edge(w),Dt=a=>D0*(1+Q.dt*Math.exp(-((a/D2R/hw)**4))),Dc=Array.from(LAT,a=>Dt(a)),De=Array.from({length:NY+1},(_,j)=>Dt(-Math.PI/2+j*DY)),A=203.3,B=2.094,CL=Q.cland*1e6,CO=Q.cfac*CL,SUB=2,dt=365.25*86400/(M*SUB);
 if(!TM){
 const T=new Float64Array(N).fill(18),S=[];
 for(let s=0;s<M*SUB;s++){const r=new Float64Array(NY);for(let j=0;j<NY;j++)r[j]=sunlight(LAT[j],s/SUB,tl);S.push(r)}
 const yr=Array.from(LAT,(_,j)=>S.reduce((a,r)=>a+r[j],0)/S.length),al0=yr.map(q=>Q.aw+Q.a2*(1-q/340));
 const d=new Float64Array(200),x=new Float64Array(200),b=new Float64Array(200),lo=new Float64Array(200),up=new Float64Array(200);
 TM=Array.from({length:M},()=>new Float64Array(N));
 for(let y=0;y<years;y++)for(let s=0;s<M*SUB;s++){const sun=S[s];
  for(let j=0;j<NY;j++){const k=Dc[j]/(COS[j]*COS[j]*DX*DX);// 동서로 퍼짐
   for(let i=0;i<NX;i++){const n=j*NX+i,t=T[n],f=land[n],C=f*CL*(t<-5?2:1)+(1-f)*(t<-10?2*CL:t<0?9.2*CL:CO),c=C/dt,al=al0[j]+(.7-al0[j])*(1-f+f*wet)*(.5-.5*Math.tanh((t+5)/5));
    b[i]=c+B+2*k;d[i]=c*t+sun[j]*(1-al)-A;aa[i]=c}
   ring(-k,b.slice(0,NX),d,NX,x);for(let i=0;i<NX;i++)T[j*NX+i]=x[i]}
  for(let i=0;i<NX;i++){for(let j=0;j<NY;j++){const n=j*NX+i,t=T[n],f=land[n],C=f*CL*(t<-5?2:1)+(1-f)*(t<-10?2*CL:t<0?9.2*CL:CO),c=C/dt,g=1/(COS[j]*DY*DY);
    lo[j]=-g*CE[j]*De[j];up[j]=-g*CE[j+1]*De[j+1];b[j]=c-lo[j]-up[j];d[j]=c*t}
   tri(lo,b,up,d,NY,x);for(let j=0;j<NY;j++)T[j*NX+i]=x[j]}
  if(y===years-1)for(let n=0;n<N;n++)TM[s/SUB|0][n]+=T[n]/SUB}}

 if(only)return{TM};
 // 2. 바람과 비. 먼저 달마다 바람을 정하고, 땅이 머금은 물은 한 해의 비로 어림해 두 번 돌린다
 const ph=edge(w),lim=Math.min(62,ph*.95),nb=(90-ph)/ph,res={TM,T:[],P:[],U:[],V:[],RH:[],itcz:[]};
 const X=mo=>{const t=TM[mo],zm=new Float64Array(NY),sm=new Float64Array(N),p=new Float64Array(N),U=new Float64Array(N),V=new Float64Array(N),it=new Float64Array(NX),st=new Float64Array(N);
  for(let j=0;j<NY;j++){let a=0;for(let i=0;i<NX;i++)a+=t[j*NX+i];zm[j]=a/NX}
  // 동서로 고르게 편 기온(폭 90도)에서 가장 더운 위도를 찾는다. 비구름 띠는 자전이 빠를수록 적도를 벗어나지 못한다
  const W=15;for(let j=0;j<NY;j++){let a=0;for(let i=-W;i<=W;i++)a+=t[j*NX+(i+NX)%NX];for(let i=0;i<NX;i++){sm[j*NX+i]=a/(2*W+1);a+=t[j*NX+(i+W+1)%NX]-t[j*NX+(i-W+NX)%NX]}}
  for(let i=0;i<NX;i++){let mx=-99;for(let j=0;j<NY;j++)mx=Math.max(mx,sm[j*NX+i]);let a=0,c=0;for(let j=0;j<NY;j++){const e=Math.exp((sm[j*NX+i]-mx)/Q.iw)*COS[j];a+=e*LAT[j];c+=e}const q=a/c/D2R;it[i]=lim*Math.tanh(q*Q.itz/lim)}
  for(let k=0;k<2;k++){const o=it.slice();for(let i=0;i<NX;i++){let a=0;for(let q=-5;q<=5;q++)a+=o[(i+q+NX)%NX];it[i]=a/11}}
  const at=la=>{const y=cl((la+90)/180*NY-.5,0,NY-1),j=Math.min(NY-2,y|0);return zm[j]+(zm[j+1]-zm[j])*(y-j)};
  const m0=it.reduce((a,c)=>a+c)/NX,dN=at(Math.max(m0,0))-at(68),dS=at(Math.min(m0,0))-at(-68);// 두 반구의 기온 기울기
  const an=s=>{const g=s>0?dN:dS;return cl(Math.abs(g)/35,.15,1.25)};
  for(let i=0;i<NX;i++)for(let j=0;j<NY;j++){const la=LAT[j]/D2R,y=la-it[i],s=y>0?1:-1,half=Math.max(8,s*(s*ph*(1-.0)-it[i]*.45*1)),a=Math.abs(y),amp=an(s);let v;
    if(a<half)v=-Q.amp*Math.cos(Math.PI*Math.pow(a/half,1.4))*(.45+.55*amp)+1;else{const q=(a-half)/Math.max(6,(90-s*it[i]-half))*nb;v=(Q.amp*(.45+.55*amp)+1)-(1-Math.cos(Math.PI*q))*Q.ex*amp}
    p[j*NX+i]=v-Q.pk*(t[j*NX+i]-sm[j*NX+i])}
  // 기압을 조금 고르게
  for(let k=0;k<3;k++){const o=p.slice();for(let j=0;j<NY;j++){const r=Math.min(20,Math.round(1/COS[j]));for(let i=0;i<NX;i++){const n=j*NX+i,jn=Math.min(NY-1,j+1),js=Math.max(0,j-1);p[n]=.4*o[n]+.15*(o[j*NX+(i+r)%NX]+o[j*NX+(i-r+NX)%NX]+o[jn*NX+i]+o[js*NX+i])}}}
  for(let j=0;j<NY;j++){const f=2*om*SIN[j],jn=Math.min(NY-1,j+1),js=Math.max(0,j-1),hy=(jn-js)*DY*R,hx=2*DX*R*Math.max(.12,COS[j]);
   const s=LAT[j]>0?1:-1,g=s>0?dN:dS,al=Math.abs(LAT[j]/D2R),jet=Q.jet*Math.sign(g)*sg*cl(Math.abs(g)/35,0,1.3)*Math.exp(-(((al-Math.min(70,ph+14))/20)**2));
   for(let i=0;i<NX;i++){const n=j*NX+i,ld=land[n],r=(2.6+2.4*ld)*1e-5,gx=(p[j*NX+(i+1)%NX]-p[j*NX+(i+NX-1)%NX])*100/hx/1.2,gy=(p[jn*NX+i]-p[js*NX+i])*100/hy/1.2,q=r*r+f*f;
    let u=(-r*gx-f*gy)/q,v=(-r*gy+f*gx)/q;const k=Math.hypot(u,v),c=k>14?14/k:1;U[n]=u*c;V[n]=v*c;st[n]=jet}}
  return{t,U,V,p,st,it,dN,dS,sm}};
 const WX=TM.map((_,m)=>X(m));
 // 땅 위의 기온은 높이 1km마다 6.5도 낮춘다
 for(let m=0;m<M;m++){const o=new Float32Array(N);for(let n=0;n<N;n++)o[n]=TM[m][n]-6.5e-3*high[n]*land[n];res.T.push(o)}
 const soil=new Float64Array(N).fill(.5*wet),tx=.0065;
 const Ws=Array.from({length:M},()=>new Float64Array(N)),P=Array.from({length:M},()=>new Float64Array(N)),PET=Array.from({length:M},()=>new Float64Array(N));
 const Fe=new Float64Array(N),Fn=new Float64Array(N+NX),Ke=new Float64Array(N),Kn=new Float64Array(N+NX),sat=new Float64Array(N),kp=new Float64Array(N),ev=new Float64Array(N);
 for(let pass=0;pass<2;pass++)for(let m=0;m<M;m++){const{U,V,st,dN,dS}=WX[m],t=res.T[m],W=Ws[m];if(!pass)for(let n=0;n<N;n++)W[n]=m?Ws[m-1][n]:1.5*es(t[n])*.5*wet;
  for(let j=0;j<NY;j++){const al=Math.abs(LAT[j]/D2R),g=Math.abs(LAT[j]>0?dN:dS),storm=cl((al-ph*.75)/(ph*.5),0,1)*cl(g/35,0,1.3),eddy=storm*Math.exp(-((Math.max(0,al-Math.min(65,ph+18))/14)**2));
   for(let i=0;i<NX;i++){const n=j*NX+i,e=j*NX+(i+1)%NX;
    Fe[n]=(.5*(U[n]+U[e])*Q.vt+.5*(st[n]+st[e]))/(R*COS[j]*DX);
    const K=(Q.k0*COS[j]+Q.ks*eddy*Math.min(1.3,1/Math.sqrt(w)))*1e6;Ke[n]=K/(R*COS[j]*DX)**2;
    if(j){Fn[n]=.5*(V[n]+V[n-NX])*Q.vn*CE[j]/(R*COS[j]*DY);Kn[n]=K*CE[j]/(COS[j]*(R*DY)**2)}
    const E=es(t[n]),ld=land[n],sp=Math.hypot(U[n],V[n]);sat[n]=1.62*es(Q.ws*t[n]+(1-Q.ws)*Math.min(t[n]+6,WX[m].sm[n]));
    const pet=Math.max(0,Q.e0*(E+Q.e1)*(ld>.5?.8:(sp+3.5)/8.5));// 마르지 않은 겉면에서 하루에 날아갈 수 있는 물(mm), 공기가 바싹 말랐을 때
    PET[m][n]=pet;ev[n]=(t[n]<-12?.25:1)*pet*((1-ld)*(t[n]<-8?.3:1)*1.0+ld*soil[n]);
    // 산을 타고 오르면 비가 되고, 넘어 내려가면 마른다
    const uu=U[n]*.8+st[n],hx=(high[e]*land[e]-high[j*NX+(i+NX-1)%NX]*land[j*NX+(i+NX-1)%NX])/(2*DX*R*COS[j]),hy=j&&j<NY-1?(high[n+NX]*land[n+NX]-high[n-NX]*land[n-NX])/(2*DY*R):0,up=uu*hx+V[n]*.8*hy;
    const hot=ld*cl((t[n]-16)/10,0,1)*Q.nl;const dv=(U[e]-U[j*NX+(i+NX-1)%NX])/(2*R*COS[j]*DX)+(j&&j<NY-1?(V[n+NX]*COS[j+1]-V[n-NX]*COS[j-1])/(2*DY*R*COS[j]):0);
    kp[n]=Q.p0*(1+Q.ps*storm+hot)*Math.exp(cl(-dv*Q.cv*1e5,-2,1))*(up<0?Math.exp(Math.max(-2.2,up*Q.lee)):1);ORO[n]=up>0?up*86400/2600*Q.oro:0}}
  for(let k=0;k<sweeps;k++){const fj=k&1,fi=k&2;for(let a=0;a<NY;a++){const j=fj?NY-1-a:a;for(let c=0;c<NX;c++){const i=fi?NX-1-c:c,n=j*NX+i,e=j*NX+(i+1)%NX,o=j*NX+(i+NX-1)%NX,s=86400;
     // 들고 나는 물기(하루 단위)
     let inn=0,ou=0;const fe=Fe[n]*s,fo=Fe[o]*s;if(fe>0)ou+=fe;else inn-=fe*W[e];if(fo>0)inn+=fo*W[o];else ou-=fo;
     const kx=Ke[n]*s;inn+=kx*(W[e]+W[o]);ou+=2*kx;
     if(j<NY-1){const r=COS[j+1]/COS[j],f=Fn[n+NX]*r*s,q=Kn[n+NX]*r*s;if(f>0)ou+=f;else inn-=f*W[n+NX];inn+=q*W[n+NX];ou+=q}
     if(j){const f=Fn[n]*s,q=Kn[n]*s;if(f>0)inn+=f*W[n-NX];else ou-=f;inn+=q*W[n-NX];ou+=q}
     const rh=W[n]/sat[n],kk=kp[n]*rh*rh*rh*Math.sqrt(Math.sqrt(rh))+ORO[n]*Math.min(1,rh*1.5)+(rh>1?2*(rh-1):0);
     const nw=(inn+ev[n])/(ou+kk+ev[n]/sat[n]*Q.er+1e-6);W[n]+=.85*(nw-W[n])}}}
  for(let n=0;n<N;n++){const rh=W[n]/sat[n];P[m][n]=W[n]*(kp[n]*rh*rh*rh*Math.sqrt(Math.sqrt(rh))+ORO[n]*Math.min(1,rh*1.5)+(rh>1?2*(rh-1):0))}
  if(m===M-1&&!pass)for(let n=0;n<N;n++){let a=0,c=0;for(let q=0;q<M;q++){a+=P[q][n];c+=PET[q][n]}soil[n]=c>0?wet*(1-Math.exp(-a/c*Q.soil)):0}}
 for(let m=0;m<M;m++){const a=new Float32Array(N),h=new Float32Array(N),u=new Float32Array(N),v=new Float32Array(N);for(let n=0;n<N;n++){a[n]=P[m][n]*30.44;h[n]=Ws[m][n]/(1.62*es(Q.ws*res.T[m][n]+(1-Q.ws)*Math.min(res.T[m][n]+6,WX[m].sm[n])));u[n]=WX[m].U[n];v[n]=WX[m].V[n]}res.P.push(a);res.RH.push(h);res.U.push(u);res.V.push(v);res.itcz.push(WX[m].it)}
 return Object.assign(res,classify(res),{soil,day,tilt,edge:ph,bands:bands(w)})}
const ORO=new Float64Array(N);

// 3. 쾨펜 갈래(필 외 2007, 표 1). 0 열대 우림 1 사바나 2 사막 3 초원 4 온대 5 지중해 6 냉대 7 툰드라 8 얼음
function classify({T,P}){const K=new Uint8Array(N),MAT=new Float32Array(N),MAP=new Float32Array(N),HOT=new Float32Array(N),COLD=new Float32Array(N);
 for(let n=0;n<N;n++){let t=0,p=0,h=-99,c=99,dry=1e9,s1=0,s2=0,t1=0,t2=0;for(let m=0;m<12;m++){const a=T[m][n],b=P[m][n],su=m>2&&m<9;t+=a/12;p+=b;if(a>h)h=a;if(a<c)c=a;if(b<dry)dry=b;if(su){s1+=b;t1+=a}else{s2+=b;t2+=a}}
  const ns=t1>t2,sm=ns?s1:s2,wi=p-sm,th=10*(2*t+(wi>=.7*p?0:sm>=.7*p?28:14));let sd=1e9,ww=0;for(let m=0;m<12;m++){const su=(m>2&&m<9)===ns,b=P[m][n];if(su){if(b<sd)sd=b}else if(b>ww)ww=b}
  MAT[n]=t;MAP[n]=p;HOT[n]=h;COLD[n]=c;
  if(p<3){K[n]=2;continue}// 너무 추워 갈래 식으로는 사막이 안 되어도, 내리는 것이 거의 없으면 사막으로 본다
  K[n]=h<0?8:h<10?7:p<th*.5?2:p<th?3:c>=18?(dry>=60||dry>=100-p/25?0:1):c>0?(sd<40&&sd<ww/3?5:4):6}
 return{K,MAT,MAP,HOT,COLD}}

// 높은 해상도의 높이 자료(w×h, 아래가 남극, 0 이 바다 높이)를 셈 칸으로 모은다
function grid(z,w,h){const land=new Float32Array(N),high=new Float32Array(N),fx=w/NX,fy=h/NY;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){let a=0,b=0,c=0;for(let y=Math.floor(j*fy);y<(j+1)*fy;y++)for(let x=Math.floor(i*fx);x<(i+1)*fx;x++){const v=z[y*w+x];c++;if(v>0){a++;b+=v}}land[j*NX+i]=a/c;high[j*NX+i]=a?b/a:0}return{land,high}}
globalThis.PlanetSim={Q,NX,NY,N,LAT,COS,AREA,run,grid,edge,bands,sunlight,classify};
// 뒤에서 돌 때(웹 워커)
if(typeof document==='undefined'&&typeof importScripts==='function')onmessage=e=>{const r=run(e.data);delete r.TM;r.id=e.data.id;postMessage(r)};
})();
