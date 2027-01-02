// 「날씨 나비효과」 지도 굽기: node tools/make-butterfly.mjs [글 폴더]
// src/butterfly-data.mjs 를 읽어 지도의 자리, 섬을 두른 등압선, 고리마다의 출처를 src/butterfly-map.mjs 로 적는다.
// 글 폴더에는 자료가 가리키는 글이 모두 있어야 한다(없으면 멈춘다). 그림 모음은 tools/make-butterfly-kit.py 가 만든다
import fs from'fs';import path from'path';import{fileURLToPath,pathToFileURL}from'url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),D=path.resolve(process.argv[2]||path.join(R,'src/docs'));
const{NODES,EDGES,ROUTES,MORE}=await import('../src/butterfly-data.mjs');
const rows=t=>t.trim().split('\n').map(l=>l.split('|'));
const N=rows(NODES).map(([id,slug,icon,y,when,t,line,ref])=>({id,slug:slug==='-'?'':slug,icon,y:+y,when,t,line,ref:ref||''}));
const E=rows(EDGES).map(([p,k,q,why,ref])=>{const[a,b]=p.split('>');return{a,b,k,q,why,ref:ref||''}});
const by=Object.fromEntries(N.map(n=>[n.id,n])),die=m=>{throw Error('나비효과: '+m)};
if(Object.keys(by).length!==N.length)die('이름이 겹친다 '+N.map(n=>n.id).filter((x,i,a)=>a.indexOf(x)!==i));
const pair=new Set();
for(const e of E){if(!by[e.a]||!by[e.b])die('없는 사건 '+e.a+'>'+e.b);if(!'SDX'.includes(e.k))die('모르는 고리 '+e.a);if(pair.has(e.a+e.b))die('겹친 고리 '+e.a+'>'+e.b);pair.add(e.a+e.b);
 if(!e.ref)die('출처 없는 고리 '+e.a+'>'+e.b);if(!e.q||!e.why)die('빈 말 '+e.a+'>'+e.b);if(by[e.a].y>by[e.b].y)die('때가 거꾸로 '+e.a+'>'+e.b)}
for(const n of N)if(!E.some(e=>e.a===n.id||e.b===n.id))die('외톨이 '+n.id);
for(const[p]of rows(ROUTES)){const s=p.split('>');for(let i=1;i<s.length;i++)if(!pair.has(s[i-1]+s[i]))die('끊긴 물음 '+s[i-1]+'>'+s[i])}
// 출처
const docs={};for(const s of new Set([...N.map(n=>n.slug),...[...N,...E].flatMap(x=>x.ref.split(' ').filter(r=>r&&r[0]!=='*').map(r=>r.split(':')[0]))])){if(!s)continue;
 const f=path.join(D,s+'.mjs');if(!fs.existsSync(f))die('글이 없다 '+s);docs[s]=(await import(pathToFileURL(f))).default}
const SRC=[],si={};const put=(k,v)=>{const u=v[1];if(!/^https:\/\//.test(u))die('출처 주소 '+k+' '+u);if(si[u]===undefined){si[u]=SRC.length;SRC.push([v[0],u])}return si[u]};
const refs=r=>[...new Set(r.split(' ').filter(Boolean).flatMap(x=>{if(x[0]==='*'){if(!MORE[x.slice(1)])die('모르는 출처 '+x);return[put(x,MORE[x.slice(1)])]}
 const[s,ns]=x.split(':');return ns.split(',').map(n=>{const v=docs[s].src[n-1];if(!v)die('없는 각주 '+s+':'+n);return put(s+':'+n,v)})}))];
const nref={},eref=E.map(e=>refs(e.ref));for(const n of N)if(n.ref)nref[n.id]=refs(n.ref);
// 섬 나누기
const g={};for(const n of N)g[n.id]=n.id;const find=x=>g[x]===x?x:g[x]=find(g[x]);for(const e of E)g[find(e.a)]=find(e.b);
const isl={};for(const n of N)(isl[find(n.id)]??=[]).push(n);
// 섬마다: 가로는 사슬의 몇째인가, 세로는 엉킴이 가장 적은 차례
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const lay=ns=>{const es=E.filter(e=>ns.some(n=>n.id===e.a)),dep={};const d=id=>dep[id]??=Math.max(0,...es.filter(e=>e.b===id).map(e=>d(e.a)+1));ns.forEach(n=>d(n.id));
 // 뒤로 당기기: 앞에 아무것도 없는 사건은 첫 뒷사건 바로 앞에
 for(const n of ns)if(!es.some(e=>e.b===n.id))dep[n.id]=Math.max(0,Math.min(...es.filter(e=>e.a===n.id).map(e=>dep[e.b]-1)));
 const L=Math.max(...Object.values(dep)),H=Math.max(2,Math.ceil(Math.max(...Array.from({length:L+1},(_,i)=>ns.filter(n=>dep[n.id]===i).length))*1.15));
 const cost=p=>{let c=0;for(const e of es){const dy=p[e.a]-p[e.b],dx=dep[e.b]-dep[e.a];c+=dy*dy*1.2+Math.abs(dy)*.3;
   if(dx>1)for(const n of ns)if(dep[n.id]>dep[e.a]&&dep[n.id]<dep[e.b]){const t=(dep[n.id]-dep[e.a])/dx,y=p[e.a]+(p[e.b]-p[e.a])*t;if(Math.abs(y-p[n.id])<.45)c+=9}
   for(const f of es)if(f!==e&&dep[f.a]===dep[e.a]&&dep[f.b]===dep[e.b]&&(p[e.a]-p[f.a])*(p[e.b]-p[f.b])<0)c+=5}return c};
 let best=null,bc=1e9;for(let t=0;t<(ns.length>8?60:20);t++){const p={};for(let i=0;i<=L;i++){const c=ns.filter(n=>dep[n.id]===i),s=[...Array(H).keys()].sort(()=>rnd()-.5);c.forEach((n,j)=>p[n.id]=s[j])}
  let c=cost(p),T=6;for(let k=0;k<ns.length*260;k++,T*=1-3/(ns.length*260)){const n=ns[Math.floor(rnd()*ns.length)],y=Math.floor(rnd()*H),o=p[n.id],m=ns.find(q=>q!==n&&dep[q.id]===dep[n.id]&&p[q.id]===y);p[n.id]=y;if(m)p[m.id]=o;const c2=cost(p);if(c2<=c||rnd()<Math.exp((c-c2)/T))c=c2;else{p[n.id]=o;if(m)p[m.id]=y}}
  if(c<bc){bc=c;best={...p}}}
 const lo=Math.min(...Object.values(best));return ns.map(n=>[n.id,dep[n.id],best[n.id]-lo])};
const I=Object.values(isl).map(ns=>({ns,p:lay(ns)})).sort((a,b)=>b.ns.length-a.ns.length);
// 섬 늘어놓기: 칸이 겹치지 않게, 너비 COL 안에서 가장 덜 퍼지게
const COL=+process.env.COL||28,occ=new Set(),key=(x,y)=>x+','+y;
const cells=p=>{const s=new Set(p.map(([,x,y])=>key(x,y)));const q=Object.fromEntries(p.map(([i,x,y])=>[i,[x,y]]));
 for(const e of E)if(q[e.a]&&q[e.b]){const[a,b]=[q[e.a],q[e.b]];for(let t=0;t<=1;t+=.1)s.add(key(Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t)))}return[...s].map(k=>k.split(',').map(Number))};
const pos={};let rowsN=0;const ROW=+process.env.ROW||11;
for(const s of I){const c=cells(s.p),w=Math.max(...c.map(k=>k[0]))+1,h=Math.max(...c.map(k=>k[1]))+1;let b=null;
 for(let y=0;y<40;y++)for(let x=0;x+w<=COL;x++){if(c.some(k=>occ.has(key(k[0]+x,k[1]+y))))continue;const touch=c.reduce((a,k)=>a+[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>occ.has(key(k[0]+x+d[0],k[1]+y+d[1]))).length,0);
  const sc=Math.max(0,y+h-ROW)*50+Math.abs(x+w/2-COL/2)*.9+Math.abs(y+h/2-ROW/2)*1.5-touch*.35;if(!b||sc<b[0])b=[sc,x,y]}
 const[,x,y]=b;c.forEach(k=>occ.add(key(k[0]+x,k[1]+y)));s.p.forEach(([id,i,j])=>pos[id]=[i+x,j+y]);rowsN=Math.max(rowsN,y+h)}
const CX=176,CY=158,PX=130,PY=104;for(const k in pos){const[x,y]=pos[k];pos[k]=[Math.round(PX+x*CX+(rnd()-.5)*26),Math.round(PY+y*CY+(x%2?22:-10)+(rnd()-.5)*26)]}
const minx=Math.min(...Object.values(pos).map(p=>p[0])),miny=Math.min(...Object.values(pos).map(p=>p[1]));for(const k in pos){pos[k][0]+=PX-minx;pos[k][1]+=PY-miny}
const W=Math.max(...Object.values(pos).map(p=>p[0]))+PX,H=Math.max(...Object.values(pos).map(p=>p[1]))+PY+44;
// 등압선: 사건과 고리에서 떨어진 거리로 그린 테두리 세 겹
const G=22,gw=Math.ceil(W/G)+1,gh=Math.ceil(H/G)+1,F=new Float32Array(gw*gh).fill(0);
const seg=E.map(e=>[...pos[e.a],...pos[e.b]]),dist=(px,py,[a,b,c,d])=>{const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((px-a)*u+(py-b)*v)/(u*u+v*v)));return Math.hypot(px-a-u*t,py-b-v*t)};
for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){let f=0;for(const s of seg){const q=dist(i*G,j*G-10,s);if(q<260)f+=Math.exp(-q*q/(2*58*58))}F[j*gw+i]=f}
const iso=lv=>{const at=(i,j)=>i<0||j<0||i>=gw||j>=gh?0:F[j*gw+i],segs=new Map();const add=(p,q)=>segs.set(p.map(v=>v.toFixed(3)).join(),q.map(v=>v.toFixed(3)).join());
 for(let j=-1;j<gh;j++)for(let i=-1;i<gw;i++){const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1),m=(a>lv)|(b>lv)<<1|(c>lv)<<2|(d>lv)<<3;if(!m||m===15)continue;
  const t=(p,q)=>(lv-p)/(q-p),T=[(i+t(a,b))*G,j*G],Rr=[(i+1)*G,(j+t(b,c))*G],B=[(i+t(d,c))*G,(j+1)*G],Lf=[i*G,(j+t(a,d))*G];
  ({1:[[Lf,T]],2:[[T,Rr]],3:[[Lf,Rr]],4:[[Rr,B]],5:[[Lf,T],[Rr,B]],6:[[T,B]],7:[[Lf,B]],8:[[B,Lf]],9:[[B,T]],10:[[T,Rr],[B,Lf]],11:[[B,Rr]],12:[[Rr,Lf]],13:[[Rr,T]],14:[[T,Lf]]})[m].forEach(([p,q])=>add(p,q))}
 let out='';while(segs.size){let[k]=segs.keys();const pts=[];while(segs.has(k)){pts.push(k.split(',').map(Number));const n=segs.get(k);segs.delete(k);k=n}
  if(pts.length<8)continue;const q=pts.filter((_,i)=>i%3===0),n=q.length,mid=(a,b)=>[Math.round((a[0]+b[0])/2),Math.round((a[1]+b[1])/2)];let m=mid(q[n-1],q[0]);out+='M'+m.join(' ');for(let i=0;i<n;i++){const e=mid(q[i],q[(i+1)%n]);out+='Q'+q[i].map(Math.round).join(' ')+' '+e.join(' ')}out+='Z'}return out};
const KIT=[...new Set(N.map(n=>n.slug).filter(Boolean))];
fs.writeFileSync(path.join(R,'src/butterfly-map.mjs'),'// tools/make-butterfly.mjs 가 구운 파일. 손으로 고치지 않는다\nexport default '+JSON.stringify({W,H,pos,iso:[.16,.5,.95].map(iso),kit:KIT,img:KIT.map(k=>docs[k].img||k),src:SRC,eref,nref})+';\n');
const cnt=k=>E.filter(e=>e.k===k).length;
console.log(`사건 ${N.length} · 글 ${KIT.length} · 고리 ${E.length}(근거 ${cnt('S')} · 다툼 ${cnt('D')} · 아님 ${cnt('X')}) · 섬 ${I.length} · 물음 ${rows(ROUTES).length} · 출처 ${SRC.length} · 지도 ${W}x${H}(${rowsN}줄)`);
