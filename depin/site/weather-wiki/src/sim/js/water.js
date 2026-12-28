// 물의 셈: 얕은 물 방정식을 간추린 「국소 관성」 방식(Bates 외 2010, de Almeida 외 2012)
// 칸마다 물 깊이 h, 칸 사이마다 흐르는 양 q. 벽과 건물은 바닥 b를 높여서 막는다
import{NX,NZ,DX}from'./world.js';
const G=9.81,N=NX*NZ,TH=.86,J0=28,JR=34; // J0: 이 줄보다 북쪽 산은 셈하지 않는다
const P73=new Float32Array(4096);for(let i=0;i<4096;i++)P73[i]=((i+.5)/100)**(7/3); // 물 깊이의 7/3 제곱(마찰)
export class Water{
 constructor(bed){this.b=Float32Array.from(bed);this.h=new Float32Array(N);this.qx=new Float32Array(N);this.qz=new Float32Array(N);this.n=new Float32Array(N).fill(.03);
  this.u=new Float32Array(N);this.v=new Float32Array(N);this.foam=new Float32Array(N);this.mud=new Float32Array(N);this.f2=new Float32Array(N);this.m2=new Float32Array(N);this.top=new Float32Array(N);
  this.max=new Float32Array(N);this.flux=new Float32Array(N);this.land=new Uint8Array(N);this.block=new Uint8Array(N);this.river=[];this.sea=0;this.inc=0;this.rain=0;this.drain=0;this.inflow=0;this.t=0;this.out=new Float32Array(N).fill(1);this.range()}
 range(){const a=this.i0=new Int16Array(NZ),b=this.i1=new Int16Array(NZ);for(let j=J0;j<NZ;j++){let l=NX,r=0;for(let i=0;i<NX;i++)if(this.b[j*NX+i]<17){if(i<l)l=i;r=i}a[j]=Math.max(0,l-1);b[j]=Math.min(NX,r+2)}}
 // 바다를 고요하게 채우고 강바닥에 물을 조금 둔다
 reset(sea,riverOf){const{b,h}=this;this.sea=sea;this.inc=0;this.rain=0;this.soak=.8;this.froth=1;this.t=0;for(const a of[this.qx,this.qz,this.u,this.v,this.foam,this.mud,this.max,this.flux])a.fill(0);
  h.fill(0);const seen=new Uint8Array(N),st=[];for(let i=0;i<NX;i++)st.push((NZ-1)*NX+i);
  while(st.length){const k=st.pop();if(seen[k]||b[k]>=sea)continue;seen[k]=1;h[k]=sea-b[k];const i=k%NX;if(i)st.push(k-1);if(i<NX-1)st.push(k+1);if(k>=NX)st.push(k-NX);if(k<N-NX)st.push(k+NX)}
  for(let k=0;k<N;k++)this.land[k]=seen[k]?0:1;this.river=[];
  if(riverOf)for(let k=0;k<N;k++)if(riverOf[k]){this.land[k]=0;if(!seen[k])h[k]=1.1;if(k>=JR*NX&&k<(JR+2)*NX)this.river.push(k)}}
 // 폭풍해일: 만 전체가 천천히 부푼다. 열여덟 시간을 75초로 줄여서, 가장자리에서만 넣으면 만이 차오를 틈이 없다
 lift(d){const{b,h,land}=this;this.sea+=d;for(let k=0;k<N;k++)if(!land[k]&&b[k]<-.5&&h[k]>.05)h[k]=Math.max(.05,h[k]+d)}
 step(dt){const{b,h,qx,qz,n,out,i0,i1}=this,k0=G*dt/DX,S=this.sea;
  // x쪽
  for(let j=J0;j<NZ;j++){const r=j*NX,e1=Math.min(i1[j],NX-1);for(let i=i0[j];i<e1;i++){const k=r+i,l=k+1,ha=h[k],hb=h[l];if(ha<.004&&hb<.004){qx[k]=0;continue}
   const ea=b[k]+ha,eb=b[l]+hb,hf=(ea>eb?ea:eb)-(b[k]>b[l]?b[k]:b[l]);if(hf<.004){qx[k]=0;continue}
   const q0=qx[k],qm=TH*q0+(1-TH)*.5*((i?qx[k-1]:q0)+(i<NX-2?qx[l]:q0)),nn=n[k]>n[l]?n[k]:n[l];let q=(qm-hf*k0*(eb-ea))/(1+G*dt*nn*nn*Math.abs(q0)/P73[hf*100|0]);
   const m=1.25*hf*Math.sqrt(G*hf);qx[k]=q>m?m:q<-m?-m:q}}
  // z쪽
  for(let j=J0;j<NZ-1;j++){const r=j*NX,e0=Math.min(i0[j],i0[j+1]),e1=Math.max(i1[j],i1[j+1]);for(let i=e0;i<e1;i++){const k=r+i,l=k+NX,ha=h[k],hb=h[l];if(ha<.004&&hb<.004){qz[k]=0;continue}
   const ea=b[k]+ha,eb=b[l]+hb,hf=(ea>eb?ea:eb)-(b[k]>b[l]?b[k]:b[l]);if(hf<.004){qz[k]=0;continue}
   const q0=qz[k],qm=TH*q0+(1-TH)*.5*((j?qz[k-NX]:q0)+(j<NZ-2?qz[l]:q0)),nn=n[k]>n[l]?n[k]:n[l];let q=(qm-hf*k0*(eb-ea))/(1+G*dt*nn*nn*Math.abs(q0)/P73[hf*100|0]);
   const m=1.25*hf*Math.sqrt(G*hf);qz[k]=q>m?m:q<-m?-m:q}}
  // 열린 바다 쪽 가장자리: 들어오는 물결을 넣고, 되돌아 나가는 물결은 내보낸다
  for(let i=0;i<NX;i++){const k=(NZ-1)*NX+i,H=h[k];qz[k]=H>.3?-Math.sqrt(G*H)*(2*this.inc-(b[k]+H-S)):0}
  // 있는 물보다 많이 나가지 않게
  const f=dt/DX;for(let j=J0;j<NZ;j++)for(let i=i0[j],k=j*NX+i;i<i1[j];i++,k++){if(h[k]===0)continue;let o=0;const e=i<NX-1?qx[k]:0,w=i?qx[k-1]:0,s=qz[k],m=k>=NX?qz[k-NX]:0;if(e>0)o+=e;if(w<0)o-=w;if(s>0)o+=s;if(m<0)o-=m;o*=f;out[k]=o>h[k]?h[k]/o:1}
  for(let j=J0;j<NZ;j++)for(let i=i0[j],k=j*NX+i;i<i1[j];i++,k++){if(i<NX-1&&qx[k])qx[k]*=qx[k]>0?out[k]:out[k+1];if(k<N-NX){if(qz[k])qz[k]*=qz[k]>0?out[k]:out[k+NX]}else if(qz[k]>0)qz[k]*=out[k]}
  const R=this.rain*dt,Dn=this.drain*dt;for(let j=J0;j<NZ;j++)for(let i=i0[j],k=j*NX+i;i<i1[j];i++,k++){if(this.block[k]){h[k]=0;continue}let v=h[k]+f*((i?qx[k-1]:0)-(i<NX-1?qx[k]:0)+(k>=NX?qz[k-NX]:0)-qz[k]);if(this.land[k]){if(R||v>0){v+=R;v-=v<.1?R*this.soak+Dn*2.5*this.soak+.0004*dt:Dn}}h[k]=v>0?v:0}
  if(this.inflow&&this.river.length){const a=this.inflow*dt/(this.river.length*DX*DX);for(const k of this.river)h[k]+=a}
  this.t+=dt}
 // 화면에 넘길 값: 물살, 거품, 흙탕, 물 겉면
 post(dt,muddy){const{b,h,qx,qz,u,v,foam,mud,f2,m2,top,max,flux,land}=this;
  for(let k=0;k<N;k++){const H=h[k],i=k%NX;if(H<.02){u[k]=v[k]=0;continue}const q=1/Math.max(H,.12);u[k]=.5*((i?qx[k-1]:0)+qx[k])*q;v[k]=.5*((k>=NX?qz[k-NX]:0)+qz[k])*q;
   if(H>max[k])max[k]=H;const fl=H*(u[k]*u[k]+v[k]*v[k]);if(fl>flux[k])flux[k]=fl}
  const kf=Math.exp(-dt*.26),km=Math.exp(-dt*.012),a=dt/DX;
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i,H=h[k];if(H<.02){f2[k]=foam[k]*.8;m2[k]=mud[k];continue}
   let x=i-u[k]*a,z=j-v[k]*a;x=x<0?0:x>NX-1.001?NX-1.001:x;z=z<0?0:z>NZ-1.001?NZ-1.001:z;const x0=x|0,z0=z|0,fx=x-x0,fz=z-z0,p=z0*NX+x0,A=(1-fx)*(1-fz),B=fx*(1-fz),C=(1-fx)*fz,E=fx*fz;
   const e=b[k]+H,ge=i<NX-1&&h[k+1]>.05?Math.abs(b[k+1]+h[k+1]-e):0,gs=j<NZ-1&&h[k+NX]>.05?Math.abs(b[k+NX]+h[k+NX]-e):0,sp=Math.hypot(u[k],v[k]);
   const sl=ge+gs,src=Math.min(1.4,(!land[k]&&sp>1&&H<16?Math.max(0,sl-.11)*2.6:0)+Math.max(0,sl-.3)*.7+(sp>1.4?Math.max(0,sp/Math.sqrt(G*H+.3)-.6)*.5:0)+Math.max(0,sp-4)*.05)*(H>.25?1:.3)*this.froth;
   f2[k]=Math.min(.7,(foam[p]*A+foam[p+1]*B+foam[p+NX]*C+foam[p+NX+1]*E)*kf+src*dt);
   m2[k]=Math.min(1,(mud[p]*A+mud[p+1]*B+mud[p+NX]*C+mud[p+NX+1]*E)*km+(land[k]?muddy*dt*.16+sp*dt*.03:H<7?Math.max(0,sp-2)*dt*.006:0))}
  this.foam=f2;this.f2=foam;this.mud=m2;this.m2=mud;this.surface()}
 // 마른 칸에도 옆 칸의 물 높이를 이어 두면 물가가 매끈하게 그려진다
 surface(){const{b,h,top,land}=this;for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i;if(h[k]>(land[k]?.06:.03)){top[k]=b[k]+h[k];continue}
   let s=0,c=0,lo=1e9;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const a=i+x,d=j+y;if(a<0||d<0||a>=NX||d>=NZ)continue;const l=d*NX+a;if(h[l]>(land[l]?.06:.03)){const e=b[l]+h[l];s+=e;c++;if(e<lo)lo=e}}
   top[k]=c?Math.min(s/c,b[k]+.02):b[k]-(this.block[k]?46.2:1.2)}}
 at(x,z){const i=Math.min(NX-1,Math.max(0,Math.floor(x/DX+NX/2))),j=Math.min(NZ-1,Math.max(0,Math.floor(z/DX+NZ/2)));return j*NX+i}
}
