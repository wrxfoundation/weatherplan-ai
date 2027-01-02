// 나라별 날씨 속담: 지도에서 나라를 골라 속담과 뜻, 맞는지를 보는 쪽. 속담은 proverbs-data.mjs 에 있다
// 이 쪽이 쓰는 파일은 proverbs.mjs · proverbs-data.mjs · proverbs.js · proverbs.css 와 그림 proverbs-*.webp 뿐이고, 이름은 모두 pb- 로 시작한다
import{CONT,KIND,VERD,LAND_OF,SRC,SAME,RAW,COUNT,COPT}from'./proverbs-data.mjs';
import{project,W}from'./geo.mjs';
// 지도 바탕: build.mjs 가 그림(land)을 넘기면 그것을, 아니면 땅 윤곽선을 쓴다
const LINE=await import('./land.mjs').then(m=>m.LAND,()=>''),VT=8,VH=508;
export const proverbsFiles=['proverbs.js','proverbs.css',...['-1600.webp','-800.webp','-og.jpg'].map(x=>'img/proverbs'+x)];
export const PROV=RAW.map(([c,o,t,m,k,v,w,s,g,d],i)=>({i,c,o:t==='@'?'':t?o:'',t:t&&t!=='@'?t:o,m,k,v,w,s,g,d}));
const P={sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400',ring:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18',cloud:'M4 9q2-3 4 0t4 0 4 0 4 0M4 14q2-3 4 0t4 0 4 0 4 0M8 19q2-3 4 0t4 0',bird:'M2.500 9c4-1 6.500 0 9 3 1-4 4-7 9.500-8-2 2-3 4-3.500 6.500C17 15 14 18 8 19c2-1 3-2 3.500-3.500C8 15 5 13 2.500 9z',bug:'M12 8a4 4 0 0 1 4 4v3a4 4 0 0 1-8 0v-3a4 4 0 0 1 4-4M12 8V5M10 3l2 2 2-2M8 12H4M8 15.500 4.500 18M16 12h4M16 15.500l3.500 2.500',spring:'M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6M12 9c0-3 3-5 7-5 0 4-3 6-7 6',forty:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01',leaf:'M5 20C5 10 10 5 20 4c0 10-5 15-13 14M5 20c2-5 5-8 9-10',crop:'M12 21V9M12 9c-2-1-3-3-2-6 2 1 3 3 2 6M12 14c-3 0-5-1-5-4 3 0 5 1 5 4M12 14c3 0 5-1 5-4-3 0-5 1-5 4M12 19c-3 0-5-1-5-4 3 0 5 1 5 4M12 19c3 0 5-1 5-4-3 0-5 1-5 4',bow:'M3 18a9 9 0 0 1 18 0M6.500 18a5.500 5.500 0 0 1 11 0M10 18a2 2 0 0 1 4 0'};
const svg=(k,c='pb-i')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;
const ro=c=>['ar','fa'].includes(LAND_OF[c][2])?' dir="rtl"':'';
// 받침에 따라 붙는 말
const last=w=>{const c=w.charCodeAt(w.length-1)-0xac00;return c>=0&&c%28>0};
export function proverbsPage({L,esc,docs,site='',LAND}){
 const D=s=>s&&docs.get(s),n=PROV.length,keys=Object.keys(LAND_OF).filter(c=>PROV.some(p=>p.c===c)),by=c=>PROV.filter(p=>p.c===c);
 const orig=p=>p.o?`<p class="pb-o" lang="${LAND_OF[p.c][2]}"${ro(p.c)}>${esc(p.o)}</p>`:'';
 const ver=p=>p.v?`<p class="pb-v"><b class="${p.v}">${VERD[p.v]}</b> ${esc(p.w)}</p>`:'';
 const item=p=>`<li class="pb-p" data-v="${p.v}"><p class="pb-t">${esc(p.t)}</p>${orig(p)}<p class="pb-m">${esc(p.m)}</p>${ver(p)}<p class="pb-r">${D(p.d)?`<a class="pb-d" href="${L(p.d)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6zM9 12h6M9 16h6"/></svg>${esc(D(p.d).title)}</a>`:''}<a href="${SRC[p.s][1]}" rel="noopener">출처 ${esc(SRC[p.s][0])}</a></p></li>`;
 const sect=keys.map(c=>{const[a,l]=LAND_OF[c];return`<section class="pb-c" id="pb-${c}" data-c="${c}"><h3>${a}<small>${l}</small></h3><ul>${by(c).map(item).join('')}</ul>${c==='eg'?'<p class="pb-r"><a class="pb-d" href="#pb-year">이집트의 열두 달 속담 보기</a></p>':''}</section>`}).join('\n');
 const pt=c=>project(LAND_OF[c][4],LAND_OF[c][5]).map(v=>+v.toFixed(1));
 const pins=keys.map(c=>{const[x,y]=pt(c);return`<a class="pb-pin" href="#pb-${c}" data-c="${c}" data-g="${LAND_OF[c][3]}" aria-label="${LAND_OF[c][0]}" style="left:${(x/W*100).toFixed(2)}%;top:${((y-VT)/VH*100).toFixed(2)}%"><span>${LAND_OF[c][0]}</span></a>`}).join('');
 const index=Object.entries(CONT).map(([g,t])=>`<tr data-g="${g}"><th scope="row">${t}</th><td>${keys.filter(c=>LAND_OF[c][3]===g).map(c=>`<a href="#pb-${c}" data-c="${c}">${LAND_OF[c][0]} <small>${by(c).length}</small></a>`).join('')}</td></tr>`).join('');
 const grat=[-60,-30,0,30,60].map(a=>`<path d="${Array.from({length:37},(_,i)=>{const[x,y]=project(a,-180+i*10);return`${i?'L':'M'}${x.toFixed(1)} ${y.toFixed(1)}`}).join('')}"/>`).join('');
 const same=Object.entries(SAME),grp=k=>PROV.filter(p=>p.g===k),lands=k=>new Set(grp(k).map(p=>p.c)).size;
 const panel=([k,[t,ic,tx,d]])=>`<section class="pb-g" id="pb-s-${k}" data-s="${k}"><h3>${svg(ic)}${t}</h3><p class="pb-gx">${esc(tx)}${D(d)?` <a href="${L(d)}">${esc(D(d).title)}</a>`:''}</p><table>${grp(k).map((p,i,a)=>`<tr><th scope="row">${i&&a[i-1].c===p.c?`<span class="vh">${LAND_OF[p.c][0]}</span>`:`<a href="#pb-${p.c}" data-c="${p.c}">${LAND_OF[p.c][0]}</a>`}</th><td><p class="pb-t">${esc(p.t)}</p>${orig(p)}</td><td>${p.v?`<b class="${p.v}">${VERD[p.v]}</b>`:''}</td></tr>`).join('')}</table></section>`;
 const cnt=v=>PROV.filter(p=>p.v===v).length,judged=PROV.filter(p=>p.v).length;
 return{here:'proverbs',url:'proverbs',title:'나라별 날씨 속담 | 날씨위키',og:'proverbs-og.jpg',
 desc:`한국, 일본, 이집트, 핀란드, 하와이까지 ${keys.length}곳의 날씨 속담 ${n}개. 지도에서 나라를 골라 원문과 우리말 옮김, 뜻, 실제로 맞는지를 봅니다.`,
 js:'<script src="proverbs.js"></script>',
 ld:{'@context':'https://schema.org','@type':'CollectionPage',name:'나라별 날씨 속담',inLanguage:'ko',url:site+'/proverbs',about:'날씨 속담'},
 body:`<link rel="stylesheet" href="proverbs.css"><div class="wrap pb" id="pb">
<header class="pb-h"><div><h1>나라별 날씨 속담</h1><p>예보가 없던 때, 사람들은 노을과 달무리와 제비를 보고 내일을 점쳤습니다. ${keys.length}곳에 전하는 말 ${n}개를 우리말로 옮기고, 확인할 수 있는 것은 정말 맞는지도 적었습니다.</p></div><img src="img/proverbs-1600.webp" srcset="img/proverbs-800.webp 800w, img/proverbs-1600.webp 1600w" sizes="(max-width:820px) 100vw, 560px" width="1600" height="1200" alt="바다로 해가 지는 들판의 저녁. 서쪽 하늘은 붉고 그 위로 비늘 같은 구름이 깔렸으며, 오른쪽 하늘의 달에는 둥근 무리가 졌다. 돌담 위에서 얼룩고양이가 앞발로 얼굴을 닦고, 담 밑에는 개미가 줄지어 가고, 제비 몇 마리가 누런 보리밭 위를 낮게 난다" decoding="async"></header>
<section class="pb-a" id="pb-pick"><h2>나라 골라 보기</h2>
<div class="pb-bar" hidden><form role="search"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4.500 4.500"/></svg><input type="search" placeholder="제비, 무지개, 3월처럼 찾기" aria-label="속담 찾기" autocomplete="off" enterkeyhint="search"></form>
<div class="pb-f" role="group" aria-label="맞는지로 보기">${Object.entries(VERD).map(([k,t])=>`<button type="button" data-v="${k}" aria-pressed="false">${t} <small>${cnt(k)}</small></button>`).join('')}</div></div>
<div class="pb-w"><div class="pb-l"><div class="pb-map"><div class="pb-z">${LAND?LAND('world',2160,1097):`<svg viewBox="0 ${VT} ${W} ${VH}" aria-hidden="true"><g class="gr">${grat}</g><path transform="scale(.1)" d="${LINE}"/></svg>`}${pins}</div><button type="button" class="pb-all" hidden>세계 전체</button></div>
<table class="pb-n">${index}</table></div>
<div class="pb-q" aria-live="polite"><p class="pb-k" hidden></p><ul class="pb-res" hidden></ul>${sect}</div></div></section>
<section class="pb-s"><h2>같은 하늘, 다른 말</h2><p class="pb-lead">멀리 떨어진 사람들이 같은 하늘을 보고 비슷한 말을 남겼습니다. 무엇에 빗댔는지를 견주어 보세요.</p>
<div class="pb-sw"><nav aria-label="하늘의 모습 고르기">${same.map(([k,[t,ic]])=>`<a href="#pb-s-${k}" data-s="${k}">${svg(ic)}${t}<small>${lands(k)}곳</small></a>`).join('')}</nav><div>${same.map(panel).join('')}</div></div></section>
<section class="pb-e"><h2>정말 맞는지 세어 본 속담</h2><p class="pb-lead">날짜를 못 박은 속담은 옛 기록과 맞춰 볼 수 있습니다. 기상 기관과 학술지, 언론이 세어 본 여섯을 모았습니다.</p>
<div class="pb-chart" aria-hidden="true">${COUNT.map(([c,,,a,b,t],i)=>`<div><b>${t}</b><i style="height:${Math.max(b,1)*1.300}%"${i?'':' class="on"'}></i><span>${LAND_OF[c][0]}</span></div>`).join('')}</div>
<table>${COUNT.map(([c,t,w,,,v,s])=>`<tr><th scope="row">${LAND_OF[c][0]}</th><td><p class="pb-t">${esc(t)}</p><p>${esc(w)}. <a href="${SRC[s][1]}" rel="noopener">${esc(SRC[s][0])}</a></p></td><td>${v}</td></tr>`).join('')}</table>
<p class="pb-note">세는 법이 저마다 달라서 막대의 높이로 어느 나라 속담이 더 나은지 겨룰 수는 없습니다. 하루 날씨로 한 철을 내다본 말은 글자 그대로 보면 대부분 빗나갔고, 독일의 것도 날짜를 넓게 잡아야 이만큼 맞습니다. 노르웨이 기상연구소의 전문가는 하늘의 징조가 통하는 것이 길어야 하루라고 말합니다.</p></section>
<section class="pb-y" id="pb-year"><h2>이집트의 열두 달</h2><p class="pb-lead">이집트에는 콥트력의 달마다 따라다니는 속담이 있습니다. 물 댈 때와 거둘 때, 문 닫을 때를 일러 주는 말입니다. 한 해는 9월 11일 무렵 시작하고, 열두 달이 끝나면 닷새나 엿새짜리 작은 달이 남습니다.</p>
<ol>${COPT.map(([a,d,o,t,m])=>`<li data-d="${d.match(/\d+/g).join(',')}"><p class="pb-ym"><b>${a}</b><small>${d.replace('~',' ~ ')}</small></p><p class="pb-t">${esc(t)}</p><p class="pb-o" lang="ar" dir="rtl">${o}</p><p class="pb-m">${esc(m)}</p></li>`).join('')}</ol>
<p class="pb-note">달의 날짜와 글귀는 매체마다 조금씩 다릅니다. <a href="${SRC.eg1[1]}" rel="noopener">${SRC.eg1[0]}</a>, <a href="${SRC.eg2[1]}" rel="noopener">${SRC.eg2[0]}</a></p></section>
<section class="pb-x"><h2>모으고 옮긴 법</h2><p>속담마다 적힌 출처를 열어 원문과 뜻을 확인했고, 우리말 옮김은 말맛보다 글자 뜻에 가깝게 새로 썼습니다. 국경을 넘어 함께 쓰는 속담은 출처에 적힌 곳에 두었으니, 그 나라에서만 쓰는 말이라는 뜻은 아닙니다. 가나와 나이지리아의 속담은 자료의 글자가 온전하지 않아 우리말 옮김만 실었습니다.</p>
<p>「맞는 편」, 「반반」, 「안 맞음」은 기상 기관이나 전문가의 설명, 세어 본 기록이 있는 ${judged}개에만 적었습니다. 표시가 없는 말은 틀렸다는 뜻이 아니라 확인한 자료가 없다는 뜻입니다. 같은 속담이라도 날씨가 다른 쪽에서 오는 곳에서는 통하지 않을 수 있습니다.</p>
<details><summary>출처 모두 보기</summary><ul>${Object.values(SRC).map(([a,u])=>`<li><a href="${u}" rel="noopener">${esc(a)}</a></li>`).join('')}</ul></details></section></div>`}}
