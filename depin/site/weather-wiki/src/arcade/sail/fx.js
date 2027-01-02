// 부딪힘과 물보라. 알갱이 한 벌(물안개 · 연기 · 불똥 · 물방울 · 빛)을 네모 하나씩으로 그리고, 조각(바위 · 얼음 · 쇠 · 나무)은 진짜 덩이로 튄다
import{T,V3,C}from'../kit/stage.js';
const R=Math.random,rr=(a,b)=>a+(b-a)*R();
export const MIST=0,SMOKE=1,SPARK=2,DROP=3,GLOW=4;
export function makeFx(sc,U,h){
  const N=900,g=new T.InstancedBufferGeometry(),A={};g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);for(const[k,z]of[['iP',4],['iV',4],['iC',4],['iT',4]]){A[k]=new T.InstancedBufferAttribute(new Float32Array(N*z),z).setUsage(T.DynamicDrawUsage);g.setAttribute(k,A[k])}
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,premultipliedAlpha:true,uniforms:{nz:U.nz,wv:U.wv,sd:U.sd,scl:U.scl,li:U.li,fc:{value:C('#fff')},fr:{value:new T.Vector2(60,340)}},
    vertexShader:`attribute vec4 iP,iV,iC;attribute vec4 iT;uniform vec3 sd;varying vec2 u,ls;varying vec4 c,t;varying float dz,wy;void main(){u=position.xy;c=iC;t=iT;vec4 q=viewMatrix*vec4(iP.xyz,1.);vec2 p=position.xy*iP.w;float a=iV.w;vec2 s=vec2(cos(a),sin(a));if(iT.x<.5){vec3 w=(viewMatrix*vec4(iV.xyz,0.)).xyz;float l=length(w.xy);s=l>.01?vec2(w.y,-w.x)/l:s;p.y*=1.+min(.9,l*.11)*(1.-iT.y);p.x*=.8+.35*iT.y;}if(iT.x>1.5&&iT.x<3.5){vec3 w=(viewMatrix*vec4(iV.xyz,0.)).xyz;float l=length(w.xy);s=l>.001?w.xy/l:vec2(0.,1.);p.x*=1.+l*(iT.x<2.5?1.5:.55);}
      vec2 o=vec2(p.x*s.x-p.y*s.y,p.x*s.y+p.y*s.x);q.xy+=o;wy=(iP.y+o.y*viewMatrix[1][1]-iT.w)/max(.05,iP.w*.55);vec2 L=normalize((viewMatrix*vec4(sd,0.)).xy+vec2(0.,.35));ls=vec2(dot(L,s),dot(L,vec2(-s.y,s.x)));dz=-q.z;gl_Position=projectionMatrix*q;}`,
    fragmentShader:`varying vec2 u,ls;varying vec4 c,t;varying float dz,wy;uniform sampler2D nz,wv;uniform vec3 scl,fc;uniform vec2 fr;uniform float li;void main(){float d=length(u);if(d>1.)discard;float a=0.,ad=0.;vec3 k=c.rgb;
      if(t.x<1.5){vec2 q=u*.5+t.z*vec2(7.3,3.1);float big=texture2D(nz,q*.42).r,mid=texture2D(nz,q*1.15+.3).r,g2=texture2D(nz,(q+ls*.11)*.42).r,e=1.-d;
        if(t.x<.5){float f1=texture2D(nz,q*5.3).r,f2=texture2D(nz,q*11.).r,f3=texture2D(nz,q*2.3+.6).r,th=mix(.02,.95,t.y);float body=smoothstep(th,th+.5,e*1.05+(big-.5)*1.3+(mid-.5)*.9+(f3-.5)*.5);float dr=smoothstep(.57,.72,f1*.5+f2*.5+(mid-.5)*.45+(1.-t.y)*.05);a=mix(body*(.72+.5*f1),body*.3+dr*smoothstep(0.,.55,e),smoothstep(.05,.7,t.y));a=min(a,1.)*smoothstep(0.,.3,e)*smoothstep(-.1,1.,wy);float l=.72+.3*dot(u,ls)+(big-g2)*1.9+(f3-.5)*.35;k*=mix(vec3(.42,.6,.72),vec3(1.05),clamp(l*1.05-.12+.4*(f1-.5),0.,1.));}
        else{a=smoothstep(.02,.75,e+(big-.5)*1.1+(mid-.5)*.45)*smoothstep(0.,.3,e)*smoothstep(-.1,1.1,wy);float l=.5+.42*dot(u,ls)+(big-g2)*2.2;k*=mix(.5,1.25,clamp(l,0.,1.));}
        k*=mix(vec3(1.),scl/max(.01,max(scl.r,max(scl.g,scl.b))),.16)*li;}
      else if(t.x<2.5){float y=abs(u.y),x=u.x*.5+.5;a=smoothstep(1.,0.,y)*smoothstep(0.,.5,x)*smoothstep(1.,.9,x);k=mix(k,vec3(1.,.95,.8),a*a*.8)*3.4;ad=1.;}
      else if(t.x<3.5){a=smoothstep(1.,.55,d);k*=(.8+.5*smoothstep(.3,-.5,length(u-ls*.4)))*li;}
      else{a=pow(1.-d,2.2);ad=1.;}
      a*=c.a;if(a<.004)discard;if(ad<.5)k=mix(k,fc,smoothstep(fr.x,fr.y*1.1,dz)*.8);gl_FragColor=vec4(k,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-ad));}`});
  const M=new T.Mesh(g,m);M.frustumCulled=false;M.renderOrder=30;sc.add(M);let L=[];
  const put=(t,x,y,z,o={})=>{if(L.length>=N)L.shift();L.push({t,x,y,z,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,s:o.s||.3,g:o.g??1,G:o.G??0,dr:o.dr??1.2,a:o.a??.8,T:o.T||1,k:0,c:o.c||[.95,.98,1],r:R()*6.28,w:rr(-.5,.5),e:R(),fl:o.fl,ix:o.vx||0,iy:o.vy||0,iz:o.vz||0,hw:t<2?h(x,z):0})};
  // ── 덩이
  const geo=(()=>{const q=new T.IcosahedronGeometry(1,1),p=q.attributes.position,S={};for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();S[k]??=.62+R()*.62;p.setXYZ(i,p.getX(i)*S[k],p.getY(i)*S[k]*.8,p.getZ(i)*S[k]*1.1)}const f=q.index?q.toNonIndexed():q;f.computeVertexNormals();return f})(),slab=new T.BoxGeometry(1.5,.14,.8);
  const MN=130,mk=(ge,o)=>{const q=new T.InstancedMesh(ge,new T.MeshStandardMaterial(o),MN);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;q.count=0;q.setColorAt(0,C('#fff'));q.L=[];sc.add(q);return q};
  const K={rock:mk(geo,{roughness:.92}),ice:mk(geo,{roughness:.16,envMapIntensity:1.4}),chip:mk(slab,{roughness:.5,side:T.DoubleSide})};const m0=new T.Matrix4(),q0=new T.Quaternion(),e0=new T.Euler(),p0=V3(),s0=V3(),c0=new T.Color();
  const chunk=(k,x,y,z,o)=>{const D=K[k].L;if(D.length>=MN)D.shift();D.push({x,y,z,vx:o.vx,vy:o.vy,vz:o.vz,s:o.s,c:o.c,rx:R()*6,ry:R()*6,rz:R()*6,wx:rr(-9,9),wy:rr(-7,7),wz:rr(-9,9),t:0,T:o.T||3,fl:o.fl,dust:o.dust,wet:0})};
  const F={put,chunk,L:()=>L.length,
    clear(){L=[];for(const k in K){K[k].L.length=0;K[k].count=0}},
    // 물기둥: 부딪힌 쪽(nx,nz)으로 부채처럼 퍼지며 솟는다
    water(x,z,k=1,nx=0,nz=0,c){const y=h(x,z),q=Math.sqrt(k);for(let i=0;i<20*k;i++){const a=R()*6.28,v=rr(.2,1)*2*q,up=rr(2.6,8.6)*q,w=1.15-up/(12*q);put(MIST,x+Math.cos(a)*.4*q,y+.15,z+Math.sin(a)*.4*q,{vx:Math.cos(a)*v*w+nx*3*q*R(),vy:up,vz:Math.sin(a)*v*w+nz*3*q*R(),s:rr(.26,.62)*q,g:1.25,G:10,dr:.5,a:1,T:rr(.7,1.35),c})}
      for(let i=0;i<34*k;i++){const a=R()*6.28,v=rr(.6,4.6)*q;put(DROP,x,y+.3,z,{vx:Math.cos(a)*v+nx*4*R(),vy:rr(4,10.5)*q,vz:Math.sin(a)*v+nz*4*R(),s:rr(.018,.055),g:0,G:13,dr:.25,a:.9,T:rr(.8,1.7),c,fl:1})}
      for(let i=0;i<7*k;i++){const a=R()*6.28;put(MIST,x,y+.15,z,{vx:Math.cos(a)*4*q,vy:.5,vz:Math.sin(a)*4*q,s:.42*q,g:2,G:.4,dr:1.7,a:.5,T:rr(1,1.7),c})}},
    sparks(x,y,z,n,nx,nz,v=1){for(let i=0;i<n;i++){const a=R()*6.28,b=rr(-.2,1);put(SPARK,x-nz*rr(-.9,.9),y+rr(-.25,.35),z+nx*rr(-.9,.9),{vx:(nx*rr(1,8)+Math.cos(a)*4.4)*v,vy:b*7.5*v,vz:(nz*rr(1,8)+Math.sin(a)*4.4)*v,s:rr(.028,.06),g:-.4,G:11,dr:.8,a:1,T:rr(.4,1.25),c:[1,.55+R()*.25,.18],fl:1})}put(GLOW,x,y,z,{s:1.5*v,g:.5,a:.75,T:.16,c:[1,.62,.25]})},
    smoke(x,y,z,n,o={}){for(let i=0;i<n;i++){const a=R()*6.28;put(SMOKE,x+Math.cos(a)*.3,y+R()*.4,z+Math.sin(a)*.3,{vx:Math.cos(a)*rr(.4,2)*(o.v||1),vy:rr(.5,2.1)*(o.v||1),vz:Math.sin(a)*rr(.4,2)*(o.v||1),s:rr(.5,1)*(o.s||1),g:2.1,G:-.35,dr:1.7,a:o.a||.6,T:rr(1.1,2.3)*(o.T||1),c:o.c||[.7,.66,.6]})}},
    debris(k,x,y,z,n,o){for(let i=0;i<n;i++){const a=R()*6.28,v=rr(.6,3.6)*(o.v||1),s=(o.s||.2)*(R()<.12?rr(.9,1.5):.18+.6*R()*R());chunk(k,x+Math.cos(a)*.2,y+R()*.5,z+Math.sin(a)*.2,{vx:Math.cos(a)*v+(o.nx||0)*rr(1,5),vy:rr(2,7.5)*(o.v||1),vz:Math.sin(a)*v+(o.nz||0)*rr(1,5),s,c:o.c[R()*o.c.length|0],T:o.T||3.5,fl:o.fl})}},
    // deck(x,z) 는 그 자리 갑판 높이(배 밖이면 -99)와 배의 빠르기
    tick(dt,fog,deck){m.uniforms.fc.value.copy(fog.color);m.uniforms.fr.value.set(fog.near,fog.far);L=L.filter(q=>(q.k+=dt)<q.T);let i=0;for(const ps of[0,1])for(const q of L){if((q.t===SPARK||q.t===GLOW)!==!!ps)continue;const f=Math.exp(-q.dr*dt);q.vx*=f;q.vy=(q.vy-q.G*dt)*f;q.vz*=f;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.r+=q.w*dt;if(q.fl&&q.vy<0&&q.y<h(q.x,q.z))q.k=q.T;const u=q.k/q.T;A.iP.setXYZW(i,q.x,q.y,q.z,q.s*(1+q.g*(1-(1-u)*(1-u))));if(q.t===MIST)A.iV.setXYZW(i,q.ix,q.iy,q.iz,q.r);else A.iV.setXYZW(i,q.vx,q.vy,q.vz,q.r);A.iC.setXYZW(i,q.c[0],q.c[1],q.c[2],q.a*(q.t===MIST?1-u*u*u:1-u)*Math.min(1,u*14+.25));A.iT.setXYZW(i,q.t,u,q.e,q.hw);i++}g.instanceCount=i;M.visible=i>0;for(const k in A)A[k].needsUpdate=true;
      for(const k in K){const I=K[k];I.L=I.L.filter(q=>(q.t+=dt)<q.T);let j=0;for(const q of I.L){const y=h(q.x,q.z);if(!q.wet){q.vy-=14*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.rx+=q.wx*dt;q.ry+=q.wy*dt;q.rz+=q.wz*dt;const D=deck(q.x,q.z);if(D[0]>-90&&q.y<D[0]+q.s*.5&&q.vy<0&&q.y>D[0]-.7){q.y=D[0]+q.s*.5;q.vy*=-.32;q.vx=q.vx*.72+D[1]*.28;q.vz=q.vz*.72+D[2]*.28;q.wx*=.6;q.wy*=.6;q.wz*=.6}
          else if(q.y<y){q.wet=1;if(q.s>.07){const n=Math.min(5,1+q.s*9|0);for(let e=0;e<n;e++)put(MIST,q.x,y+.1,q.z,{vx:rr(-.8,.8),vy:rr(1.4,3.4)*(.5+q.s*2),vz:rr(-.8,.8),s:.14+q.s*.9,g:1.3,G:8,a:.85,T:rr(.4,.75)})}if(!q.fl)q.T=Math.min(q.T,q.t+.5)}}
          else if(q.fl){const f=Math.exp(-dt*2.4);q.vx*=f;q.vz*=f;q.x+=q.vx*dt;q.z+=q.vz*dt;q.y+=(y-q.s*.12-q.y)*(1-Math.exp(-dt*7));q.rx+=q.wx*dt*(q.wx*=f,.3);q.rz+=q.wz*dt*(q.wz*=f,.3)}else q.y-=2.4*dt;
          const s=q.s*Math.min(1,(q.T-q.t)*2.5);I.setMatrixAt(j,m0.compose(p0.set(q.x,q.y,q.z),q0.setFromEuler(e0.set(q.rx,q.ry,q.rz)),s0.set(s,s,s)));I.setColorAt(j,c0.setRGB(...q.c));j++}I.count=j;I.instanceMatrix.needsUpdate=true;if(I.instanceColor)I.instanceColor.needsUpdate=true}}};
  return F}
