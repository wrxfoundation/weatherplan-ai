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
export function shipMats(U){const fh='uniform sampler2D nz;uniform float wet,nite;';return{
  hull:mat({vertexColors:true,color:'#fff',roughness:.42,side:T.DoubleSide,envMapIntensity:1.1},{key:'hull',u:{nz:U.nz,wet:U.wet,nite:U.nite,hc:U.hc},fh:fh+'uniform vec3 hc;',
    c:`{float y=oP.y,z=oP.z,ao=diffuseColor.r;vec2 q=vec2(z+(abs(vNormal.x)>.9?0.:oP.x),y);float n=texture2D(nz,q*vec2(.11,.16)).r,n2=texture2D(nz,q*vec2(.9,.05)+.3).r,n3=texture2D(nz,q*.55).r;
    vec3 top=hc*(.86+.3*n),red=vec3(.47,.085,.055)*(.8+.45*n3);float aa=fwidth(y)*.8+.002;vec3 c=mix(red,vec3(.86,.85,.8),smoothstep(.235-aa,.235+aa,y));c=mix(c,top,smoothstep(.275-aa,.275+aa,y));
    // 눈금: 뱃머리와 뱃고물 옆에 흰 글자처럼 늘어선 자국
    float fw=step(abs(z+5.05),.045)*step(.2,y)*step(y,.8)*step(.45,fract(y*9.))*step(.02,abs(oP.x));c=mix(c,vec3(.88),fw);
    // 이음매와 녹물: 갑판 가장자리에서 흘러내린다
    float seam=smoothstep(.012,.0,abs(fract(z*.6667+.5)-.5)*1.5)*.22+smoothstep(.01,.0,abs(y-.62))*.18;c*=1.-seam*.55;
    float ru=smoothstep(.6,.78,n2)*smoothstep(.15,1.05,y)*.55+smoothstep(.66,.8,n3)*smoothstep(.5,.2,y)*.5;c=mix(c,vec3(.3,.115,.045),ru*.6);
    // 물에 젖었다 마르는 띠
    float w=smoothstep(.34+.2*(n3-.5),.1,y);c*=1.-.38*w;c=mix(c,vec3(.16,.2,.13),w*.25);diffuseColor.rgb=c*(.5+.5*ao*ao);}`,
    r:'{float w=smoothstep(.42,.1,oP.y);roughnessFactor=mix(.36+.3*texture2D(nz,oP.zy*.7).r,.14,max(w,wet*.8));}',
    n:'normal=bump(normal,-vViewPosition,texture2D(nz,vec2(oP.z*.33,oP.y*.5)).r*.05+smoothstep(.02,.0,abs(fract(oP.z*.6667+.5)-.5)*1.5)*-.006,1.);'}),
  fit:mat({vertexColors:true,color:C('#fff').multiplyScalar(1.08),roughness:.55,side:T.DoubleSide},{key:'fit',u:{nz:U.nz,wet:U.wet,nite:U.nite},fh:fh+'float roughnessFactorX;',
    c:`{vec3 c=diffuseColor.rgb;float n=texture2D(nz,oP.xz*.5+oP.y*.3).r,m=texture2D(nz,vec2(oP.x*.9+oP.z*.9,oP.y*.12)).r;c*=.84+.32*n;float up=smoothstep(.6,.95,abs(normalize(cross(dFdx(oP),dFdy(oP))).y));float l=dot(c,vec3(.33));c=mix(c,c*vec3(.72,.5,.36),smoothstep(.6,.78,m)*(1.-up)*.45*smoothstep(.35,.7,l));c*=1.-wet*.3*up;diffuseColor.rgb=c;roughnessFactorX=mix(.62-.25*n,.12,wet*up);}`,
    r:'roughnessFactor=roughnessFactorX;'}),
  glass:mat({color:'#0b1a26',roughness:.06,metalness:.1,envMapIntensity:1.8,emissive:'#ffcf87',emissiveIntensity:1},{key:'glass',u:{nz:U.nz,wet:U.wet,nite:U.nite},fh,n:'{float r=fract(sin(dot(floor(oP*vec3(4.,3.,4.)+.5),vec3(12.98,78.23,37.7)))*43758.5);totalEmissiveRadiance*=nite*(oP.y>2.75?.35:step(.38,r)*(.5+r));}'})}}
// 배 이름: 뱃고물에 붙인다
export function nameT(a,b){const c=document.createElement('canvas');c.width=512;c.height=176;const x=c.getContext('2d');x.textAlign='center';x.fillStyle='#f4f0e4';x.font="800 104px 'Pretendard Variable',Pretendard,sans-serif";x.fillText(a,256,92);x.font="700 46px 'Pretendard Variable',Pretendard,sans-serif";x.fillText(b,256,152);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
