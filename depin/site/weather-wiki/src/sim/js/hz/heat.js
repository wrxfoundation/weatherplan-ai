// 폭염. 하루 남짓을 줄여 보여 준다: 한낮에 달궈진 길이 솟고, 냉방이 몰리는 저녁에 변압기가 견디지 못해 동네의 불이 꺼진다
// 아래 kit(땅의 색 · 갈라진 금 · 덩어리)은 가뭄과 산불도 함께 쓴다
import{T,SKY,SKYU,pick}from'../mat.js';import{NX,NZ,DX,W,D,cx,cz,ix,iz,RX,RZ,LANDX,clamp,lerp,smooth,rng}from'../world.js';import{one}from'../fmt.js';

// ── 함께 쓰는 것. city.B 에 이름을 걸어 두면 도시를 다시 지을 때 clear() 가 불려 저절로 사라진다
// 땅 위에 색을 덧그린다. set((k)=>[r,g,b,a] 0~255), 더하기(add)면 빛나는 색, mud(1)이면 말라 갈라진 진흙 무늬
export function overlay(E,add){const c=E.city,n=add?'hzGlow':'hzTint';if(c.B[n])return c.B[n];const tex=new T.DataTexture(new Uint8Array(NX*NZ*4),NX,NZ);tex.minFilter=tex.magFilter=T.LinearFilter;
 const m=new T.Mesh(E.view.terrain.geometry,new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{...pick(E.U,[...SKYU,'noise','time']),map:{value:tex},disp:{value:E.view.disp},amt:{value:0},add:{value:add?1:0},mud:{value:0}},
  vertexShader:`precision highp sampler2D;uniform sampler2D disp;varying vec3 p;void main(){p=position;ivec2 c=ivec2(floor(p.xz/${DX}.+vec2(${NX/2}.,${NZ/2}.)));if(c.x>=0&&c.y>=0&&c.x<${NX}&&c.y<${NZ})p.y+=texelFetch(disp,c,0).r;p.y+=.12;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 p;uniform sampler2D map,noise;uniform float amt,add,time,mud;${SKY}vec2 h2(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453);}
   vec2 cel(vec2 x){vec2 n=floor(x),f=x-n;float a=9.,b=9.,id=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=vec2(float(i),float(j)),o=h2(n+g);float d=length(g+o*.9-f);if(d<a){b=a;a=d;id=o.x;}else b=min(b,d);}return vec2(b-a,id);}
   void main(){vec2 u=p.xz/vec2(${W}.,${D}.)+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)discard;vec4 c=texture2D(map,u);if(c.a<.01)discard;float h=hazeF(length(cameraPosition-p),p.y);
   if(add>.5){float n=texture2D(noise,p.xz/19.+vec2(0.,time*.02)).g*.6+texture2D(noise,p.xz/5.-vec2(time*.05,0.)).g*.5;gl_FragColor=vec4(c.rgb*c.a*amt*smoothstep(.42,.8,n)*5.*(1.-h),1.);}
   else if(mud>.5){float ds=length(cameraPosition-p),nn=texture2D(noise,p.xz/23.).g;vec2 w=p.xz+(texture2D(noise,p.xz/7.).rg-.5)*1.1;vec2 v=cel(w/1.7),v2=cel(w/.6+3.);float ln=(1.-smoothstep(.015,.075+.0003*ds,v.x))*(1.-smoothstep(120.,420.,ds)*.6)+.3*(1.-smoothstep(.01,.08,v2.x))*(1.-smoothstep(20.,80.,ds));vec3 k=pow(c.rgb,vec3(2.2))*(.72+.14*v.y+.5*nn)*(sunC*.24*max(sunV.y,.1)+hazeC*.5);k*=1.-.72*min(ln,1.);gl_FragColor=vec4(mix(k,hazeC,h),smoothstep(.25,.7,c.a+(nn-.5)*.5)*amt);}
   else gl_FragColor=vec4(mix(pow(c.rgb,vec3(2.2)),hazeC,h),c.a*amt);}`}));m.frustumCulled=false;m.renderOrder=3;m.visible=false;E.view.scene.add(m);
 return c.B[n]={items:[],m,clear(){m.visible=false;m.material.uniforms.amt.value=0},mud(v){m.material.uniforms.mud.value=v},amt(v){m.material.uniforms.amt.value=v;m.visible=v>.004},set(f){const d=tex.image.data;for(let k=0;k<NX*NZ;k++){const v=f(k);d[k*4]=v[0];d[k*4+1]=v[1];d[k*4+2]=v[2];d[k*4+3]=v[3]}tex.needsUpdate=true}}}
// 땅에 가는 금. list 의 하나는 {x,z,a 방향,l 길이,w 폭,t 벌어지기 시작하는 때 0~1}. grow(v) 로 벌어진다. y(x,z) 는 땅 높이
export function cracks(E,list,y,seed=5){const c=E.city,R=rng(seed),p=[],q=[],id=[];
 const line=(x,z,a,l,w,t,dep)=>{const n=Math.max(3,Math.round(l/1.5));let o=-1;for(let i=0;i<=n;i++){const u=i/n,s=w*(1-u)**.6*(.55+R()*.75),dx=Math.cos(a),dz=Math.sin(a),k=p.length/3;for(const e of[-1,1]){const X=x-dz*e*s,Z=z+dx*e*s;p.push(X,y(X,Z)+.07,Z);q.push(e,t+u*.35,s)}if(o>=0)id.push(o,o+1,k,o+1,k+1,k);o=k;x+=dx*l/n;z+=dz*l/n;a+=(R()-.5)*1.25;if(dep<2&&i>0&&R()<.3)line(x,z,a+(R()<.5?-1:1)*(.6+R()*.7),l*(.25+R()*.3)*(1-u*.5),w*.6,t+u*.3+.05,dep+1)}};
 for(const s of list)line(s.x,s.z,s.a,s.l,s.w,s.t||0,0);
 let b=c.B.hzCrack;if(!b){const m=new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,uniforms:{...pick(E.U,SKYU),g:{value:0},col:{value:new T.Color(.012,.01,.008)}},vertexShader:'attribute vec3 q;uniform float g;varying vec3 v,p;void main(){v=q;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
   fragmentShader:`varying vec3 v,p;uniform float g;uniform vec3 col;${SKY}void main(){float o=clamp((g*1.4-v.y)*4.,0.,1.);if(o<=0.)discard;float d=length(cameraPosition-p),e=abs(v.x)/max(o,.05);float a=1.-smoothstep(.55,1.,e);a*=clamp(v.z*900./d,0.,1.);if(a<.01)discard;gl_FragColor=vec4(mix(col,hazeC,hazeF(d,p.y)),a*.93);}`}));m.frustumCulled=false;m.renderOrder=4;E.view.scene.add(m);
  b=c.B.hzCrack={items:[],m,clear(){m.visible=false},grow(v){m.material.uniforms.g.value=v;m.visible=v>.001},color(r,g,b){m.material.uniforms.col.value.setRGB(r,g,b)}}}
 b.m.geometry.dispose();const g=b.m.geometry=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('q',new T.Float32BufferAttribute(q,3));g.setIndex(id);b.grow(0);return b}
// 좁은 화면에서는 틀이 보는 곳을 북서쪽으로 옮긴다. 가까이 다가간 장면은 그만큼 되돌려 놓아야 보여 줄 것이 가운데 온다
export const closeUp=l=>()=>innerWidth/innerHeight<.8?l.map(([t,p,q,s])=>p[1]<100?[t,p,[q[0]+60,q[1],q[2]+90],s]:[t,p,q,s]):l;
// 덩어리 모양을 새로 빚어 도시의 묶음(Batch)에 더한다. faces: [[점들], 색, 무늬 번호]
export function batch(E,name,cap,faces){const c=E.city;if(c.B[name])return c.B[name];const p=[],n=[],k=[],m=[],id=[],lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
 for(const[P,col,mt]of faces){const o=p.length/3,A=new T.Vector3(...P[0]),N=new T.Vector3;for(let i=2;i<P.length;i++)N.add(new T.Vector3(...P[i-1]).sub(A).cross(new T.Vector3(...P[i]).sub(A)));N.normalize();for(const v of P){p.push(...v);n.push(N.x,N.y,N.z);k.push(...col,0);m.push(mt);for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],v[a]);hi[a]=Math.max(hi[a],v[a])}}for(let i=2;i<P.length;i++)id.push(o,o+i-1,o+i)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('aCol',new T.Float32BufferAttribute(k,4));g.setAttribute('aMat',new T.BufferAttribute(new Uint8Array(m),1));g.setIndex(id);g.userData={box:[lo,hi]};c.models[name]=g;return c.B[name]=new c.B.plank.constructor(c,name,cap)}

// 솟은 길: 두 쪽이 맞물려 지붕처럼 선다. 높이 1 로 빚어 두고 세로로 늘인다
function tent(){const F=[],R=rng(12),as=[.27,.27,.275],co=[.52,.5,.46],HW=5.3,cut=[-HW,-1.9+R(),1.6+R()*.8,HW];
 for(const s of[-1,1])for(let i=0;i<3;i++){const z0=cut[i]+(i?.06:0),z1=cut[i+1]-(i<2?.06:0),L=2.3+R()*1.1,j=()=>(R()-.5)*.5,top=1-R()*.3+(s>0?.16:0),tw=(R()-.5)*.3,x0=s*-.12,E=[[x0+j(),top+tw,z0],[x0+j(),top+tw*.4,(z0+z1)/2],[x0+j(),top-tw,z1]],B=[[s*(L+j()),.02,z1],[s*(L+j()),.02,z0]],P=[...E,...B],Q=s>0?P.slice().reverse():P;F.push([Q,as,5]);
   const dn=v=>[v[0],v[1]-.5,v[2]];for(let k=0;k<P.length;k++){const a=P[k],b=P[(k+1)%P.length];F.push([[a,b,dn(b),dn(a)],co,11])}}
 // 깨져 흩어진 조각
 for(let i=0;i<26;i++){const x=(R()-.5)*9,z=(R()-.5)*10,r=.12+R()*.3,h=.12+R()*.3,a=R()*6,P=[0,1,2,3].map(k=>[x+Math.cos(a+k*1.57)*r*(.7+R()*.5),h,z+Math.sin(a+k*1.57)*r]);F.push([P.slice().reverse(),i%2?as:co,i%2?5:11]);for(let k=0;k<4;k++){const u=P[k],v=P[(k+1)%4];F.push([[u,v,[v[0],0,v[2]],[u[0],0,u[2]]],co,11])}}
 return F}
const HOT=[[24,[46,74,150]],[32,[52,140,150]],[37,[120,180,90]],[44,[238,200,70]],[52,[232,110,40]],[60,[190,30,40]]];
const ramp=v=>{for(let i=1;i<HOT.length;i++)if(v<HOT[i][0]||i===HOT.length-1){const[a,p]=HOT[i-1],[b,q]=HOT[i],t=clamp((v-a)/(b-a));return p.map((c,j)=>lerp(c,q[j],t))}};
// 하루의 기온: 오후 3시에 가장 높고 새벽 5시에 가장 낮다
const air=(mx,h)=>{h=((h%24)+24)%24;const u=h>=5&&h<=15?(h-5)/10:h>15?1-(h-15)/14:1-(h+9)/14;return mx-9*(1-smooth(0,1,u))},sunK=h=>{h=((h%24)+24)%24;return smooth(6,12,h)*(1-smooth(15.5,19.5,h))},isN=h=>{h=((h%24)+24)%24;return h>=19.6||h<5.6},clock=h=>{h=((h%24)+24)%24;const a=Math.floor(h);return a<6?`새벽 ${a}`:a<12?`오전 ${a}`:a===12?'낮 12':a<18?`오후 ${a-12}`:a<21?`저녁 ${a-12}`:`밤 ${a-12}`};
const LEN=70,SPAN=E=>E.S.night?[19.7,41]:[11.5,34],hour=E=>lerp(...SPAN(E),clamp(E.T/LEN)),TA=21.2,TS=14.9;
export default{id:'heat',g:'heat',name:'폭염',go:'폭염 시작하기',water:false,sub:'바람도 비도 없는 재난입니다. 길과 전기에 무슨 일이 생기는지 하루 동안 지켜봅니다.',tools:['forest','cool','clear'],
 opts:[{k:'max',n:'낮 가장 높은 기온',type:'range',min:32,max:42,step:1,def:38,val:v=>[v,'℃'],note:v=>v<33?'여느 여름날의 더위입니다.':v<35?'이틀 넘게 체감온도가 33도 이상이면 폭염주의보가 나옵니다.':v<38?'이틀 넘게 체감온도가 35도 이상이면 폭염경보가 나옵니다.':'체감온도 38도부터는 폭염중대경보를 내리는 기준에 듭니다.'}],
 len:()=>LEN,gauge:{max:60,unit:'℃',marks:[[0],[20],[35,'경보',1],[60]]},
 shots:[[0,[-470,300,560],[-10,0,20],2],[4.5,[-300,95,40],[-215,0,-70],6]],
 start(E){const{city,o,view}=E,R=rng(31);E.d={h:0,night:null,heave:[],cut:0,peak:0,low:99,sm:[]};view.sky('hot',2.5);
  // 나무 그늘: 칸마다 둘레 12m 안의 나무가 드리우는 몫
  const sh=E.d.sh=new Float32Array(NX*NZ);for(const t of city.trees){if(t.h<1)continue;const i=ix(t.x),j=iz(t.z);for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const k=(j+b)*NX+i+a,q=Math.max(Math.abs(a),Math.abs(b));if(k>=0&&k<NX*NZ)sh[k]+=q>1?.13:q?.3:.8}}
  // 솟을 자리: 길의 이음매. 그늘진 곳은 덜 달아오른다
  const C=[];for(const z of RZ)for(let x=LANDX[0]+16;x<LANDX[1]-10;x+=24){if(x>-112&&x<26||RX.some(r=>Math.abs(r-x)<15))continue;C.push([x+(R()-.5)*8,z,0])}for(const x of RX)for(let z=RZ[4]+28;z<RZ[0]-12;z+=24){if(RZ.some(r=>Math.abs(r-z)<15))continue;C.push([x,z,Math.PI/2])}
  let road=0,cool=0;for(let k=0;k<NX*NZ;k++)if(city.occ[k]===-1){road++;if(sh[k]>.5)cool++}E.d.shade=road?cool/road:0;
  E.d.spots=C.map(([x,z,ry])=>{const s=Math.min(1,sh[iz(z)*NX+ix(x)]);return{x,z,ry,r:R(),s,at:12.6+R()*3.6}}).filter(c=>c.r<clamp((o.max-33.5)*.042)*(1-.8*c.s)).sort((a,b)=>a.at-b.at);
  // 도시에서 잘 보이는 한 곳은 카메라가 찾아간다
  const see=E.d.see=E.d.spots.slice().sort((a,b)=>Math.hypot(a.x+215,a.z+70)-Math.hypot(b.x+215,b.z+70))[0];if(see)see.at=13.2;
  const L=[];for(const c of E.d.spots)for(let i=0;i<5;i++)L.push({x:c.x+(R()-.5)*3,z:c.z+(R()-.5)*3,a:c.ry+(i%2?Math.PI:0)+(R()-.5)*1.6,l:5+R()*9,w:.05+R()*.08,t:0});batch(E,'h_tent',60,tent());E.d.ck=cracks(E,L,(x,z)=>city.y(x,z),9);
  // 전봇대마다 물린 집, 하얀 지붕과 나무가 덜어 주는 몫
  for(const p of city.poles){const N=city.blds.filter(b=>(b.x-p.x)**2+(b.z-p.z)**2<46*46&&b.K.c!=='open');p.save=N.length?.19*N.filter(b=>b.cool).length/N.length:0;let g=0;for(const t of city.trees)if((t.x-p.x)**2+(t.z-p.z)**2<40*40)g++;p.save+=Math.min(.05,g*.003)}
  // 색으로 본 땅의 온도(가장 더운 때)
  const G=E.d.G=new Float32Array(NX*NZ),lot=(x,z)=>x>LANDX[0]&&x<LANDX[1]&&z<RZ[0]&&z>RZ[4];for(let k=0;k<NX*NZ;k++){const x=cx(k%NX),z=cz(k/NX|0),oc=city.occ[k],b=city.bed[k];let v=oc===-1?TA:oc>0?17:oc===-2?(b<.4?-9:12):oc===-4?-1:lot(x,z)?8:x>30&&x<374&&z>54&&z<138?17:b<4&&z>40?TS:1;v-=Math.min(1,sh[k])*Math.max(0,v+1)*.75;G[k]=o.max+v}
  E.d.tint=overlay(E);E.d.tint.set(k=>[...ramp(G[k]),225]);E.d.gauge=0},
 step(E){const{o,view,U,city,fx,dt,d}=E,h=hour(E),T0=air(o.max,h),s=sunK(h),n=isN(h);d.h=h;d.air=T0;d.road=T0+TA*s+3.5*(1-s);d.peak=Math.max(d.peak,d.road);if(n)d.low=Math.min(d.low,T0);
  // 해가 지고 뜨는 때는 밝기를 서서히 옮긴다
  const hh=((h%24)+24)%24,dusk=n?1:clamp(1-smooth(17.6,19.6,hh)*.95)*lerp(.06,1,hh<12?smooth(5.6,7.6,hh):1),C=view.comp.uniforms;if(d.night!==n){d.night=n;view.setNight(n);d.ex=n&&E.T>1?.4:1}d.ex=Math.min(1,(d.ex??1)+dt*.4);view.mood({dim:dusk,haze:1.15});
  const red=n?0:1-smooth(0,.6,Math.abs(dusk-.45));C.heat.value=lerp(C.heat.value,s*1.1,dt*2);C.sat.value=.98;C.grade.value.set((1.05+.12*red)*d.ex,(1.-.06*red)*d.ex,(.93-.16*red)*d.ex);if(n)C.grade.value.multiplyScalar(1.4);U.dry.value=Math.min(.42,U.dry.value+dt*.012);U.wave.value=.12;U.ws.value=2;fx.fall(0,0,0,-40,0);
  // 솟는 길
  for(const c of d.spots)if(!c.on&&(h>=c.at&&h<20||h>=c.at+24)){c.on=1;c.u=0;c.o=city.B.h_tent.add({x:c.x,y:city.y(c.x,c.z)+.03,z:c.z,ry:c.ry,s:1,sy:.02,seed:c.r});d.heave.push(c);fx.dust(c.x,city.y(c.x,c.z)+.3,c.z,5,.8,[.5,.49,.46]);city.boom=Math.max(city.boom||0,.5);view.shadows()}
  let g=0;for(const c of d.heave){if(c.u<1){c.u=Math.min(1,c.u+dt*1.6);const e=1-(1-c.u)**3;c.o.sy=(.45+c.r*4%.35)*(e+.25*Math.sin(e*3.14159));c.o.b.place(c.o);city.shook=1}g=Math.max(g,c.u)}d.gauge=Math.min(1,d.gauge+(d.heave.length?dt*.5:0));d.ck.grow(d.heave.length>=d.spots.length&&d.spots.length?d.gauge:d.heave.length/Math.max(1,d.spots.length)*d.gauge);
  // 전기: 저녁에 가장 많이 쓴다
  const dem=.62+.28*smooth(9,15,hh)+.12*smooth(18,21.5,hh)-.3*(1-smooth(0,8,hh<8?hh:8)),load=dem*(1+.05*(o.max-30));d.load=load;
  for(const p of city.poles)if(!p.cut&&!p.down&&load*(1-p.save)>1.2+1.55*p.r){p.cut=1;city.pw=1;d.cut++;d.sm.push({x:p.x,y:p.y+7.6,z:p.z,t:0,l:9,s:.42});if(!d.first&&n){d.first=p;if(E.auto){const e=p.x<-100?1:-1;E.cam([p.x+e*58,p.y+82,p.z+88],[p.x-e*6,p.y+2,p.z-10],2.2);d.back=E.T+7}}}
  for(const b of city.blds)if(b.power&&b.b&&b.type.startsWith('apt')&&load*(b.cool?.81:1)>1.16+1.5*b.r3){b.power=0;b.b.sync(b);d.sm.push({x:b.x+12,y:b.y+1.5,z:b.z+9,t:0,l:7,s:.6});d.apt=(d.apt||0)+1}
  for(let i=d.sm.length-1;i>=0;i--){const q=d.sm[i];if(q.t===0){for(let k=0;k<7;k++)fx.puff({k:1,imp:1,x:q.x,y:q.y,z:q.z,vx:(Math.random()-.5)*9,vy:2+Math.random()*6,vz:(Math.random()-.5)*9,s:1.1+Math.random()*1.3,g:0,l:.5+Math.random()*.7,a:1.3,c:[1,1,1],w:1.2,dr:0,up:-9});fx.sheet(.12);city.boom=Math.max(city.boom||0,.45)}q.t+=dt;if(q.t>q.l){d.sm.splice(i,1);continue}if(Math.random()<dt*7*(1-q.t/q.l))fx.flame(q.x,q.y,q.z,q.s*(1-q.t/q.l*.6));if(Math.random()<dt*4)fx.puff({x:q.x,y:q.y+1,z:q.z,vy:2,s:1.6,g:1.5,l:5,a:.5,c:[.1,.1,.1],up:1,dr:.5})}
  // 색으로 본 땅
  const day1=E.S.night?37.2:14.2,t0=E.d.tt??=(day1-SPAN(E)[0])/(SPAN(E)[1]-SPAN(E)[0])*LEN,tv=smooth(t0,t0+1.2,E.T)*(1-smooth(t0+7,t0+8.4,E.T));d.tint.amt(tv);d.tv=tv;if(E.auto){if(!d.c1&&d.see&&d.see.on){d.c1=1;const c=d.see,f=c.ry?[c.x+15,c.z+17]:[c.x+17,c.z+15];E.cam([f[0],city.y(...f)+7.5,f[1]],[c.x,city.y(c.x,c.z)+.5,c.z],2)}if(!d.c2&&E.T>t0-.8){d.c2=1;E.cam([-300,235,190],[-190,0,-85],2.4)}if(!d.c3&&n&&h>19){d.c3=1;E.cam([-360,95,120],[-170,10,-110],5)}if(d.back&&E.T>d.back){d.back=0;E.cam([-400,150,150],[-140,8,-100],4)}}
  if(E.T>.8)E.say(E.S.night?'해가 져도 식지 않습니다':'구름 한 점 없는 한낮입니다',E.S.night?`낮 동안 ${o.max}도까지 올랐던 도시입니다`:`낮 가장 높은 기온은 ${o.max}도로 오릅니다`);
  if(d.heave.length&&d.heave[0].u>.3)E.say('길이 솟아올랐습니다','뜨거워진 포장이 늘어나는데 이음매의 틈이 모자라면, 서로 밀어 올리며 꺾입니다. 콘크리트로 덮은 오래된 길에서 잘 생깁니다');
  if(tv>.5)E.say('땅의 온도를 색으로 보면 이렇습니다','붉은 곳이 아스팔트, 푸른 곳이 나무 그늘과 물입니다. 여름 낮에 잰 값은 아스팔트 약 56도, 흙 약 49도, 잔디 약 35도였습니다');
  if(!n&&hh>14&&hh<17&&tv<.1&&d.c2)E.say('오후 2시부터 5시 사이가 가장 덥습니다','이때는 밖에서 하는 일을 멈추고 물, 그늘, 휴식을 챙깁니다');
  if(d.first)E.say('변압기가 견디지 못했습니다','냉방이 한꺼번에 몰리면 오래된 차단기와 변압기부터 탈이 납니다. 동네의 불이 꺼집니다');else if(n&&hh>21)E.say('집집마다 냉방을 켜는 밤입니다','전기 쓰임이 가파르게 오릅니다');
  if(n&&hh<5&&d.low>=25)E.say('밤에도 25도 아래로 내려가지 않습니다','열대야입니다. 낮에 달궈진 길과 벽이 밤새 열을 내놓습니다');return{wind:1.5,dir:[2,-1],rain:0,mode:'heat',water:false}},
 read(E,r){const d=E.d;return[d.air,[['시각',clock(d.h),'시'],['길바닥',Math.round(d.road),'℃',d.road>45?'hot':''],['솟은 길',d.heave.length,'곳'],['불 꺼진 건물',r.dark,'채','hot'],['전기 쓰임',Math.round(d.load*100),'%','opt']]]},
 end(E,r){const{o,d}=E,tr=E.city.user.filter(u=>u.t==='forest').length,co=E.city.user.filter(u=>u.t==='cool').length;
  return{label:`낮 ${o.max}℃ 폭염 · ${E.S.night?'밤부터 다음 날 저녁까지':'한낮부터 다음 날 오전까지'}`,head:r.dark?`건물 <span class="nb">${r.dark}채의</span> 불이 꺼졌습니다`:d.heave.length?`길 <span class="nb">${d.heave.length}곳이</span> 솟았습니다`:'길도 전기도 버텼습니다',
   rows:[['솟아오른 길',d.heave.length,'곳'],'dark',['멈춘 변압기',d.cut+(d.apt||0),'대'],['길바닥의 가장 높은 온도',Math.round(d.peak),'℃'],...(d.low<99?[['밤사이 가장 낮은 기온',Math.round(d.low),'℃']]:[]),['나무 그늘에 든 길',Math.round(d.shade*100),'%',1]],
   sum:'가장 더운 때, 무엇이 얼마나 뜨거웠을까',unit:'℃',parts:[['아스팔트',o.max+TA],['드러난 흙',o.max+TS],['잔디',o.max]],
   why:[tr?`심은 나무가 길에 그늘을 드리웠습니다. 나무는 그늘을 만들고 물을 내뿜어 둘레의 공기를 식힙니다.`:'같은 볕을 받아도 바닥에 따라 온도가 크게 다릅니다. 아스팔트는 볕을 머금고, 잔디와 나무는 물을 내뿜으며 식힙니다.',co?'밝은 지붕은 볕을 되돌려 보냅니다. 그만큼 냉방에 드는 전기가 줄어 변압기가 덜 힘듭니다.':'전기는 가장 더운 낮보다 사람들이 집에 돌아온 저녁에 더 위태로웠습니다. 지붕을 밝게 칠하면 냉방에 드는 전기를 줄일 수 있습니다.'],
   next:tr?'지붕을 밝게 칠하고 다시 해 보기':'길가에 나무를 심고 다시 해 보기',tool:tr?'cool':'forest'}},
 after:'hot',last:[[-400,170,190],[-130,0,-80]],rest(E,dt){const U=E.view.comp.uniforms,g=U.grade.value;g.lerp(new T.Vector3(1.03,1,.95),Math.min(1,dt));if(E.d.tint)E.d.tint.amt(0)},
 note:[['기온','오후 3시에 가장 높고 새벽 5시에 9도 낮아진다고 이 체험에서 정했습니다. 하루 남짓을 70초로 줄였습니다. 기온과 체감온도는 같다고 보았습니다.'],['땅의 온도','산림과학원이 여름 낮에 잰 잔디 34.5도, 흙 49.4도, 아스팔트 55.7도의 차이를 그대로 더했습니다. 실제로는 볕과 바람, 포장에 따라 다릅니다.'],['솟는 길','몇 도에서 몇 곳이 솟는지는 이 체험에서 정한 값입니다. 2018년 7월 서해안고속도로에서는 30cm 넘게 솟은 곳이 있었습니다. 이 체험에서는 눈에 띄도록 45~80cm로 크게 그렸습니다.'],['정전','변압기가 견디는 정도와 저녁에 전기를 가장 많이 쓴다는 것은 이 체험에서 정한 값입니다. 하얀 지붕이 덜어 주는 몫은 냉방 전기가 가장 많을 때 11~27% 줄어든다는 자료의 가운데 값을 썼습니다.']],
 src:[['기상청: 폭염 · 열대야 특보 기준','https://www.weather.go.kr/w/forecast/guide/standard.do'],['기상청: 폭염 때의 행동 요령','https://www.weather.go.kr/w/hazard/heatwave/safety-guide.do'],['기상청(2024): 아스팔트와 그늘진 녹지의 기온 견주기','https://www.kma.go.kr/kma/flexer/html/press/2024/08/14/ATC202408141126262_90404740-0b18-427f-877d-f27473577444.hwp.files/Sections1.html'],['파이낸셜뉴스(2019): 국립산림과학원이 잰 잔디 · 흙 · 아스팔트의 온도','https://www.fnnews.com/news/201908190953431883'],['미네소타주 교통부: 길이 솟는 까닭','https://www.dot.state.mn.us/pavementbuckle/index.html'],['서울신문(2018): 폭염에 솟은 고속도로','https://seoul.co.kr/news/society/2018/07/24/20180724800154'],['머니투데이방송(2018): 폭염과 아파트 정전, 한국전력 집계','https://news.mtn.co.kr/news-detail/2018080117133110495'],['미국 환경보호청: 도시가 밤에도 더운 까닭','https://www.epa.gov/heatislands/learn-about-heat-islands'],['미국 환경보호청: 하얀 지붕이 하는 일','https://www.epa.gov/heatislands/using-cool-roofs-reduce-heat-islands'],['미국 환경보호청: 나무가 도시를 식히는 원리','https://www.epa.gov/heatislands/benefits-trees-and-vegetation']],
 docs:[['summer-1994','1994년 폭염'],['yangsan-hottest-day','양산 42.5도(2026)'],['foehn','푄']]};
