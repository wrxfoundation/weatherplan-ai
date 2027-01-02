// 기상과학 계보도: 날씨를 밝힌 사람과 생각이 누구에게서 누구로 이어졌는지 따라가는 쪽. 자료는 lineage-data.mjs 에 있다
// 이 쪽이 쓰는 파일은 lineage.mjs · lineage-data.mjs · lineage.js · lineage.css · img/lineage-og.jpg 뿐이고, 이름은 모두 gy- 로 시작한다
import{STEM,KIND,WHO,TIE,WAY,SRC}from'./lineage-data.mjs';
export const lineageFiles=['lineage.js','lineage.css','img/lineage-og.jpg'];
const ST=Object.keys(STEM),I=new Map(WHO.map((w,i)=>[w.id,i])),N=WHO.length;
// ── 휴대폰: 시간이 아래로 흐르는 일곱 갈래. 줄 높이 RH 는 lineage.css 의 --rh 와 같아야 한다
const RH=62,LX=i=>11+i*15.5,RW=116;
const rail=()=>{const pos=WHO.map((w,i)=>[LX(ST.indexOf(w.st)),i*RH+RH/2]),busy=(x,a,b)=>pos.some(p=>p[0]===x&&p[1]>a&&p[1]<b);
 return TIE.map((t,i)=>{let a=pos[I.get(t.a)],b=pos[I.get(t.b)];if(a[1]>b[1])[a,b]=[b,a];const[x,y]=a,[u,v]=b,d=v-y,h=Math.min(44,d/2);
  if(x===u&&!busy(x,y,v))return[i,`M${x} ${y}V${v}`];
  const g=u+(x<u?-7.75:x>u?7.75:x>60?-7.75:7.75);return[i,d<100?`M${x} ${y}C${x} ${y+h} ${u} ${v-h} ${u} ${v}`:`M${x} ${y}C${x} ${y+h*.7} ${g} ${y+h*.3} ${g} ${y+h}V${v-h*.6}Q${g} ${v-h*.2} ${u} ${v}`]})};
// ── PC: 시간이 오른쪽으로 흐르는 일곱 줄. 이름이 겹치지 않을 때까지 밀어 놓는다
const MW=1200,ROW=41,SUB={m:2,w:2,c:3,s:3,n:3,g:3,o:2},wid=w=>{let s=0;for(const c of w.n)s+=c===' '?4:/[A-Z.]/.test(c)?9:13.2;return Math.max(s,24)+10};
const top={};let H=54;for(const k of ST){top[k]=H;H+=SUB[k]*ROW+16}
const place=()=>{const X=[],R=[];const want=WHO.map((w,i)=>56+(MW-112)*(i+.5)/N);
 for(const k of ST){const g=WHO.map((w,i)=>i).filter(i=>WHO[i].st===k),n=SUB[k];g.forEach((i,j)=>R[i]=[1,0,2][j%n]%n);
  // 같은 줄 이웃끼리 겹친 만큼 서로 민다
  for(const i of g)X[i]=want[i];for(let t=0;t<900;t++){let mv=0;for(let r=0;r<n;r++){const q=g.filter(i=>R[i]===r);for(let j=1;j<q.length;j++){const a=q[j-1],b=q[j],o=(wid(WHO[a])+wid(WHO[b]))/2-(X[b]-X[a]);if(o>.2){X[a]-=o/2;X[b]+=o/2;mv+=o}}for(const i of q){const e=wid(WHO[i])/2;X[i]=Math.min(MW-e,Math.max(e,X[i]))}}if(mv<.5)break}}
 return WHO.map((w,i)=>[X[i],top[w.st]+14+R[i]*ROW])};
const P=place();
const mapPath=()=>TIE.map((t,i)=>{let a=P[I.get(t.a)],b=P[I.get(t.b)];if(a[0]>b[0])[a,b]=[b,a];const h=Math.max(26,(b[0]-a[0])*.45),f=v=>v.toFixed(1);return[i,Math.abs(a[1]-b[1])<2&&b[0]-a[0]>70?`M${f(a[0])} ${f(a[1])}C${f(a[0]+h*.6)} ${f(a[1]-17)} ${f(b[0]-h*.6)} ${f(b[1]-17)} ${f(b[0])} ${f(b[1])}`:`M${f(a[0])} ${f(a[1])}C${f(a[0]+h)} ${f(a[1])} ${f(b[0]-h)} ${f(b[1])} ${f(b[0])} ${f(b[1])}`]});
const lines=l=>l.map(([i,d])=>`<path class="${TIE[i].k}" data-e="${i}" d="${d}"/>`).join('');
const ERA=[1400,1700,1800,1850,1900,1930,1950,1970].map(y=>[y,WHO.findIndex(w=>w.y>=y)]);
const ico=d=>`<svg class="gy-i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export function lineagePage({L,esc,docs,site=''}){
 const D=s=>s&&docs.get(s),src=k=>`<a class="gy-sr" href="${SRC[k][1]}" rel="noopener">${esc(SRC[k][0])}</a>`;
 const go=i=>`<a href="#gy-${WHO[i].id}" data-i="${i}">${WHO[i].n}</a>`;
 const row=(t,o)=>`<li class="${t.k}"><p class="gy-rl"><b>${KIND[t.k][0]}</b>${go(I.get(o))}<span>${WHO[I.get(o)].yl}</span></p><p>${esc(t.t)}</p>${src(t.r)}</li>`;
 const side=(w,h,l,c)=>l.length?`<section class="${c}"><h4>${h}</h4><ul>${l.join('')}</ul></section>`:'';
 const body=w=>{const same=t=>t.k==='W'||t.k==='N',a=TIE.filter(t=>t.b===w.id&&!same(t)),b=TIE.filter(t=>t.a===w.id&&!same(t)),c=TIE.filter(t=>(t.a===w.id||t.b===w.id)&&same(t)),d=D(w.a);
  return`<div class="gy-b"><div class="gy-me"><p class="gy-o">${/^[\x00-\u024f .'’-]+$/.test(w.o)?`<span lang="en">${esc(w.o)}</span>`:esc(w.o)}${w.life?`, ${w.life}`:''}</p><p class="gy-s">${esc(w.s)}</p><p class="gy-f">${d?`<a class="gy-d" href="${L(w.a)}">이어 읽기: ${esc(d.title)}</a>`:''}${src(w.r)}</p></div>${side(w,'앞에서 온 것',a.map(t=>row(t,t.a)),'up')}${side(w,'뒤로 이어진 것',b.map(t=>row(t,t.b)),'dn')}${side(w,'나란히 선 사람',c.map(t=>row(t,t.a===w.id?t.b:t.a)),'by')}</div>`};
 const list=WHO.map((w,i)=>`<li id="gy-${w.id}" data-i="${i}"><a class="gy-n" href="#gy-${w.id}" data-i="${i}"><b>${w.n}</b><span>${w.yl}</span><em>${esc(w.w)}</em></a>${body(w)}</li>`).join('\n');
 const opt=`<option value="">사람 고르기</option>`+ST.map(k=>`<optgroup label="${STEM[k]}">${WHO.map((w,i)=>w.st===k?`<option value="${i}">${w.n}</option>`:'').join('')}</optgroup>`).join('');
 const J={w:WHO.map(w=>[w.id,w.n,w.yl,STEM[w.st],w.w]),e:TIE.map(t=>[I.get(t.a),I.get(t.b),t.k,t.t]),p:WAY.map(w=>[w.p.map(x=>I.get(x)),w.q]),k:Object.fromEntries(Object.entries(KIND).map(([k,v])=>[k,v[0]]))};
 const used=new Set([...WHO.map(w=>w.r),...TIE.map(t=>t.r)]);
 return{here:'lineage',url:'lineage',title:'기상과학 계보도 | 날씨위키',og:'lineage-og.jpg',
 desc:`갈릴레이에서 측우기, 일기도, 기후 모형, 오존 구멍까지. 날씨를 밝힌 사람 ${N}명이 누구에게 배우고 누구와 맞섰는지, 출처로 확인한 선 ${TIE.length}개를 눌러 따라갑니다.`,
 js:'<script src="lineage.js"></script>',
 ld:{'@context':'https://schema.org','@type':'CollectionPage',name:'기상과학 계보도',inLanguage:'ko',url:site+'/lineage',about:'기상학의 역사에서 스승과 제자, 영향과 반박의 관계'},
 body:`<link rel="stylesheet" href="lineage.css"><div class="wrap gy" id="gy">
<header class="gy-h"><h1>기상과학 계보도</h1><p>오늘의 일기예보는 누구의 어깨 위에 서 있을까요. 날씨를 밝힌 사람 ${N}명을 시간 차례로 놓고, 배우고 이어받고 맞선 자리를 선으로 이었습니다. 이름을 누르면 앞뒤로 이어진 사람이 켜집니다.</p></header>
<section class="gy-q" hidden><h2 class="vh">물음으로 따라가기</h2><div class="gy-qs">${WAY.map((w,i)=>`<button type="button" data-p="${i}"><span>${w.q}</span><small>${w.p.length}명</small></button>`).join('')}</div></section>
<section class="gy-g"><h2 class="vh">계보도</h2>
<ul class="gy-k">${Object.entries(KIND).map(([k,[a,b]])=>`<li title="${b}"><svg viewBox="0 0 34 8" aria-hidden="true"><path class="${k}" d="M2 4H32"/></svg>${a}</li>`).join('')}</ul>
<div class="gy-m" hidden><svg class="gy-l" viewBox="0 0 ${MW} ${H}" aria-hidden="true"><g class="gr">${ERA.map(([,i])=>`<path class="v" d="M${(56+(MW-112)*i/N).toFixed(1)} 24V${H-10}"/>`).join('')}${ST.map(k=>`<path d="M0 ${top[k]-10}H${MW}"/>`).join('')}</g><g class="gy-e">${lines(mapPath())}</g></svg>
${ERA.map(([y,i])=>`<p class="gy-er" style="left:${((56+(MW-112)*i/N)/MW*100).toFixed(2)}%">${y}</p>`).join('')}${ST.map(k=>`<p class="gy-st" style="top:${((top[k]-8)/H*100).toFixed(2)}%">${STEM[k]}</p>`).join('')}${WHO.map((w,i)=>`<a class="gy-p" href="#gy-${w.id}" data-i="${i}" style="left:${(P[i][0]/MW*100).toFixed(2)}%;top:${(P[i][1]/H*100).toFixed(2)}%"><i></i><span>${w.n}</span></a>`).join('')}</div>
<nav class="gy-y" aria-label="시대로 가기" hidden>${ERA.map(([y,i])=>`<button type="button" data-y="${i}">${y}</button>`).join('')}</nav>
<div class="gy-r"><div class="gy-sh" aria-hidden="true" hidden>${ST.map((k,i)=>`<span style="left:${LX(i)}px">${STEM[k]}</span>`).join('')}</div>
<div class="gy-rr"><svg class="gy-l gy-rs" width="${RW}" height="${N*RH}" viewBox="0 0 ${RW} ${N*RH}" aria-hidden="true" hidden><g class="gy-e">${lines(rail())}</g><g class="gy-o2">${WHO.map((w,i)=>`<circle data-i="${i}" cx="${LX(ST.indexOf(w.st))}" cy="${i*RH+RH/2}" r="4.5"/>`).join('')}</g></svg>
<ol class="gy-ol">${list}</ol></div></div>
<div class="gy-c" role="region" aria-label="고른 사람" tabindex="-1" hidden></div><p class="vh" aria-live="polite" id="gy-live"></p></section>
<section class="gy-t" hidden><h2>두 사람은 몇 다리 건널까</h2><p>아무 두 사람이나 고르면, 확인한 선만 밟아 가장 짧은 길을 찾습니다.</p>
<form><label><span>여기서</span><select name="a">${opt}</select></label><label><span>여기까지</span><select name="b">${opt}</select></label><button type="button" class="gy-rd">${ico('M4 7h3.500c5 0 5 10 10 10H20M4 17h3.500c1.500 0 2.600-.9 3.500-2M14 8.500c.9-1 2-1.500 3.500-1.500H20M17.500 4.500 20 7l-2.500 2.500M17.500 14.500 20 17l-2.500 2.500')}아무나 둘</button></form><div class="gy-tr" aria-live="polite"></div></section>
<section class="gy-x"><h2>이은 법</h2><p>과학인명사전과 대학, 기상 기관, 학회의 글을 열어 읽고 두 사람의 사이가 적힌 것만 이었습니다. 선마다 읽은 글을 붙였습니다. 선이 없다고 영향이 없었던 것은 아닙니다. 확인하지 못했을 뿐입니다.</p>
<p>「따로」는 이어졌다는 기록 없이 같은 것에 닿은 사이입니다. 몇 다리인지 셀 때는 이 선을 밟지 않습니다. 사람 옆의 해는 태어난 해가 아니라 그 일을 한 해입니다. 지도의 간격은 해의 길이가 아니라 사람 수에 맞췄습니다.</p>
<p>유럽과 미국 사람이 많습니다. 과학의 역사를 적은 글이 그쪽에 몰려 있는 탓이 큽니다. 조선의 측우기처럼 먼저 있었지만 뒤로 이어지지 못한 줄기도 그대로 두었습니다.</p>
<details><summary>출처 모두 보기</summary><ul>${Object.entries(SRC).filter(([k])=>used.has(k)).map(([,[a,u]])=>`<li><a href="${u}" rel="noopener">${esc(a)}</a></li>`).join('')}</ul></details></section>
<script type="application/json" id="gy-d">${JSON.stringify(J).replace(/</g,'\\u003c')}</script></div>`}}
