// 태그 지도: 글 두 편 이상에 달린 태그를 뜻이 가까운 것끼리 모아 놓는다.
// 가까운 정도 = 같은 글에 함께 달린 횟수 + 그 태그가 달린 글들의 낱말이 닮은 정도. 자리는 빌드할 때 한 번 셈하므로 늘 같다
const ERA=/^\d+(년대|세기)$/; // 연대는 「연도로 찾기」가 맡는다
const plain=s=>s.replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g,'$2').replace(/\[\d+\]|[^가-힣A-Za-z0-9 ]/g,' ');
export function tagmap(docs,max=44){
  const by=new Map();for(const d of docs)for(const t of d.tags)if(!ERA.test(t))by.set(t,[...(by.get(t)||[]),d]);
  const T=[...by].filter(x=>x[1].length>1).sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],'ko')).slice(0,max);
  // 글마다 두 글자 조각의 무게(tf-idf)를 셈한다. 조사가 붙어도 낱말 앞쪽은 같으니 앞 두 글자만 본다
  const df=new Map(),V=new Map();for(const d of docs){const m=new Map();for(const w of plain([d.title,d.hook,d.lead,d.tags.join(' '),d.body].join(' ')).split(/\s+/))if(w.length>1){const k=w.slice(0,2);m.set(k,(m.get(k)||0)+1)}V.set(d,m);for(const k of m.keys())df.set(k,(df.get(k)||0)+1)}
  const vec=T.map(([,l])=>{const m=new Map();for(const d of l)for(const[k,n]of V.get(d))if(df.get(k)<docs.length*.4)m.set(k,(m.get(k)||0)+(1+Math.log(n))*Math.log(docs.length/df.get(k))/l.length);let s=0;for(const v of m.values())s+=v*v;return[m,Math.sqrt(s)]});
  const n=T.length,S=T.map(()=>new Array(n).fill(0));
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const co=T[i][1].filter(d=>T[j][1].includes(d)).length;let dot=0;for(const[k,v]of vec[i][0])dot+=v*(vec[j][0].get(k)||0);const cos=dot/(vec[i][1]*vec[j][1]);S[i][j]=S[j][i]=co/Math.sqrt(T[i][1].length*T[j][1].length)+Math.max(0,cos-.12)*.8}
  const near=T.map((_,i)=>S[i].map((s,j)=>[s,j]).filter(x=>x[0]>.16).sort((a,b)=>b[0]-a[0]).slice(0,6).map(x=>x[1]));
  const top=Math.max(9,T[0]?.[1].length||0),size=c=>15+13*Math.sqrt((c-2)/(top-2)),wide=(t,f)=>[...t].reduce((w,c)=>w+(/[가-힣]/.test(c)?.9:c===' '?.27:.6),0)*f;
  // 잇는 힘으로 당기고, 글자 상자가 겹치면 밀어낸다
  function place(W,H,k,row,f0){const m=Math.min(k,n),b=T.slice(0,m).map(([t,l])=>{const f=size(l.length)*f0;return{w:wide(t,f)+24,h:Math.max(row,f*1.5),f}}),p=b.map((_,i)=>{const a=i*2.399963,r=Math.sqrt((i+.5)/m);return[W/2+Math.cos(a)*r*W*.42,H/2+Math.sin(a)*r*H*.42]});
    for(let s=0;s<900;s++){const c=Math.max(.02,1-s/600);for(let i=0;i<m;i++)for(let j=i+1;j<m;j++){const dx=p[j][0]-p[i][0],dy=(p[j][1]-p[i][1])*W/H,L=Math.hypot(dx,dy)||1,want=W*(.5-.44*Math.min(1,S[i][j]*1.6)),g=(L-want)/L*c*(S[i][j]>.16?.05*Math.min(1,S[i][j]*2):L<want?.012:0);p[i][0]+=dx*g;p[j][0]-=dx*g;p[i][1]+=dy*g*H/W;p[j][1]-=dy*g*H/W}
      for(let r=0;r<6;r++)for(let i=0;i<m;i++){for(let j=i+1;j<m;j++){const ox=(b[i].w+b[j].w)/2-Math.abs(p[j][0]-p[i][0]),oy=(b[i].h+b[j].h)/2-Math.abs(p[j][1]-p[i][1]);if(ox<=0||oy<=0)continue;if(ox<oy*1.4){const q=ox/2*(p[j][0]>=p[i][0]?1:-1);p[i][0]-=q;p[j][0]+=q}else{const q=oy/2*(p[j][1]>=p[i][1]?1:-1);p[i][1]-=q;p[j][1]+=q}}p[i][0]=Math.min(W-b[i].w/2,Math.max(b[i].w/2,p[i][0]));p[i][1]=Math.min(H-b[i].h/2,Math.max(b[i].h/2,p[i][1]))}}
    let over=0;for(let i=0;i<m;i++)for(let j=i+1;j<m;j++)if((b[i].w+b[j].w)/2-Math.abs(p[j][0]-p[i][0])>3&&(b[i].h+b[j].h)/2-Math.abs(p[j][1]-p[i][1])>3)over++;
    return{p:p.map(([x,y])=>[+(x/W*100).toFixed(2),+(y/H*100).toFixed(2)]),over,b}}
  // 글이 늘어 이름이 겹치면 드문 태그부터 하나씩 덜어 낸다
  const fit=(W,H,k,row,f)=>{for(;;k--){const r=place(W,H,k,row,f);if(!r.over||k<9)return r}};
  const w=fit(900,330,max,36,1),s=fit(350,450,24,44,.86);
  return T.slice(0,w.p.length).map(([t,l],i)=>({t,n:l.length,f:+w.b[i].f.toFixed(1),x:w.p[i][0],y:w.p[i][1],nx:s.p[i]?.[0],ny:s.p[i]?.[1],nf:s.b[i]?+s.b[i].f.toFixed(1):0,near:near[i].filter(j=>j<w.p.length)}))}
