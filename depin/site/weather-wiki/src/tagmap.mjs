// 태그 지도: 글 두 편 이상에 달린 태그를 종류별 칸으로 나누고, 뜻이 가까운 태그끼리 이어 둔다(고르면 닮은 태그에 색이 들어온다).
// 가까운 정도 = 같은 글에 함께 달린 횟수 + 그 태그가 달린 글들의 낱말이 닮은 정도
const ERA=/^\d+(년대|세기)$|^황당한 실화$/; // 연대는 「연도로 찾기」가, 황당한 실화는 갈래 표의 첫 줄이 맡는다
const plain=s=>s.replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g,'$2').replace(/\[\d+\]|[^가-힣A-Za-z0-9 ]/g,' ');
// 칸 나누기: 위에서부터 맞춰 보고, 어디에도 없으면 「그 밖에」로 간다. 새 태그가 거기 모이면 알맞은 줄에 낱말을 더한다
const G=[['하늘과 철',/^(비|눈|바람|구름|안개|번개|천둥|뇌우|우박|서리|이슬|얼음|무지개|오로라|노을|장마|몬순|플라스마|빛|착시|신기루|봄|여름|가을|겨울|열대야|기후|제트기류|엘니뇨|대기광학|계절풍)$/,'cloud'],
['재해',/태풍|허리케인|사이클론|토네이도|가뭄|폭풍|한파|폭염|호우|홍수|산불|산사태|눈사태|화산|해일|쓰나미|폭설|기근|스모그|오염|난파|재해|재난|강풍/,'warn'],
['기록과 관측',/기온|강수|강우|풍속|기압|습도|관측|예보|기록|기상|레이더|위성|측정|발명|통계|단위/,'gauge'],
['작품',/소설|영화|드라마|희곡|시$|노래|음악|그림|동화|신화|전설|애니|만화|특수효과|셰익스피어/,'film'],
['곳',/^(미국|영국|일본|중국|인도|한국|서울|프랑스|독일|러시아|호주|캐나다|이탈리아|스위스|칠레|브라질|멕시코|필리핀|방글라데시|유럽|아시아|아프리카|남극|북극|제주|부산|강릉|대구|강원|런던|바다|산|강|섬|호수|사막|화성|동해|대서양|태평양|버뮤다)$|도시|바다$/,'pin'],
['때와 삶',/고려|조선|신라|백제|고구려|강점기|세계대전|전쟁|시대|항공|비행|음식|농사|풍습|명절|축제|놀이|시장|장사|과학사|옷|집|배$/,'bowl']];
export function tagmap(docs,max=44){
  const by=new Map();for(const d of docs)for(const t of d.tags)if(!ERA.test(t))by.set(t,[...(by.get(t)||[]),d]);
  const T=[...by].filter(x=>x[1].length>1).sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],'ko')).slice(0,max);
  // 글마다 두 글자 조각의 무게(tf-idf)를 셈한다. 조사가 붙어도 낱말 앞쪽은 같으니 앞 두 글자만 본다
  const df=new Map(),V=new Map();for(const d of docs){const m=new Map();for(const w of plain([d.title,d.hook,d.lead,d.tags.join(' '),d.body].join(' ')).split(/\s+/))if(w.length>1){const k=w.slice(0,2);m.set(k,(m.get(k)||0)+1)}V.set(d,m);for(const k of m.keys())df.set(k,(df.get(k)||0)+1)}
  const vec=T.map(([,l])=>{const m=new Map();for(const d of l)for(const[k,n]of V.get(d))if(df.get(k)<docs.length*.4)m.set(k,(m.get(k)||0)+(1+Math.log(n))*Math.log(docs.length/df.get(k))/l.length);let s=0;for(const v of m.values())s+=v*v;return[m,Math.sqrt(s)]});
  const n=T.length,S=T.map(()=>new Array(n).fill(0));
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const co=T[i][1].filter(d=>T[j][1].includes(d)).length;let dot=0;for(const[k,v]of vec[i][0])dot+=v*(vec[j][0].get(k)||0);const cos=dot/(vec[i][1]*vec[j][1]);S[i][j]=S[j][i]=co/Math.sqrt(T[i][1].length*T[j][1].length)+Math.max(0,cos-.12)*.8}
  const near=T.map((_,i)=>S[i].map((s,j)=>[s,j]).filter(x=>x[0]>.16).sort((a,b)=>b[0]-a[0]).slice(0,6).map(x=>x[1]));
  const top=Math.max(9,T[0]?.[1].length||0),size=c=>15+13*Math.sqrt((c-2)/(top-2));
  const at=t=>{const i=G.findIndex(g=>g[1].test(t));return i<0?G.length:i},L=T.map(([t,l],i)=>({t,n:l.length,f:+size(l.length).toFixed(1),near:near[i],g:at(t)}));
  // 화면에는 칸 차례로 놓이니, 닮은 태그의 번호도 그 차례로 바꾼다
  const o=L.map((_,i)=>i).sort((a,b)=>L[a].g-L[b].g||a-b),no=new Map(o.map((x,i)=>[x,i]));
  return[...G,['그 밖에',0,'grid']].map(([t,,i],g)=>({t,i,l:o.filter(x=>L[x].g===g).map(x=>({...L[x],near:L[x].near.map(y=>no.get(y))}))})).filter(g=>g.l.length)}
