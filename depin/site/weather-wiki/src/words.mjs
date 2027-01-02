// 날씨 단어 사전: 낱말을 가나다와 초성으로 찾는 쪽. 올림말과 뜻은 words-data.mjs 에 있다
// 이 쪽이 쓰는 파일은 words.mjs · words-data.mjs · words.js · words.css 넷뿐이고, 이름은 모두 wd- 로 시작한다
import{KINDS,SRC,RAW,SAY}from'./words-data.mjs';
export const wordsFiles=['words.js','words.css'];
const CH='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',ONE={ㄲ:'ㄱ',ㄸ:'ㄷ',ㅃ:'ㅂ',ㅆ:'ㅅ',ㅉ:'ㅈ'};
const first=w=>{const c=CH[Math.floor((w.charCodeAt(0)-0xac00)/588)];return ONE[c]||c};
const key=w=>w.replace(/\s/g,'');
export const idOf=w=>w.replace(/\s/g,'-');
export const WORDS=RAW.map(([w,o,tag,k,def,see,docs,src])=>({w,o,tag,k,def:def.split(' / '),see:see?see.split(','):[],docs:docs?docs.split(','):[],src:[...src],say:SAY[w]})).sort((a,b)=>key(a.w)<key(b.w)?-1:1);
// 갈래 아이콘: 사이트의 선 아이콘과 같은 24칸 · 선 굵기를 따른다
const P={rain:'M7 15a4 4 0 0 1 .5-8 5 5 0 0 1 9.6 1A3.5 3.5 0 0 1 17 15M9 18l-1 3M13 18l-1 3M17 18l-1 3',snow:'M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5',wind:'M3 9h11a2.7 2.7 0 1 0-2.6-3.5M3 13h15a2.7 2.7 0 1 1-2.6 3.5M3 17h7',cloud:'M7 18a4.5 4.5 0 0 1 .3-9A5.5 5.5 0 0 1 18 10.300a3.9 3.9 0 0 1-.5 7.700z',fog:'M4 8h12M8 12h12M4 16h9M16 16h4',bolt:'M13 3 5 14h6l-1 7 8-11h-6z',sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2.500v2M12 19.500v2M2.5 12h2M19.5 12h2M5.3 5.300l1.4 1.400M17.3 17.300l1.4 1.400M18.7 5.300l-1.4 1.400M6.7 17.300l-1.4 1.4',temp:'M10 13.500V5a2 2 0 1 1 4 0v8.500a4 4 0 1 1-4 0M12 9v8',sea:'M3 9c2 0 2-2 4.5-2S10 9 12 9s2-2 4.5-2S19 9 21 9M3 14c2 0 2-2 4.5-2s2.5 2 4.5 2 2-2 4.5-2 2.5 2 4.5 2M3 19c2 0 2-2 4.5-2s2.5 2 4.5 2 2-2 4.5-2 2.5 2 4.5 2',season:'M5 20C5 10 10 5 20 4c0 10-5 15-13 14M5 20c2-5 5-8 9-10',air:'M12 4a8 8 0 1 0 8 8M12 8a4 4 0 1 0 4 4M12 12h.01',fcst:'M4 18a8 8 0 1 1 16 0M12 18l4-6M4 18h16',feel:'M5 5h14v10h-8l-4 4v-4H5zM9 9h6M9 12h4'};
const svg=k=>`<svg class="wd-i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;
export function wordsPage({L,esc,docs,site=''}){
 const D=s=>docs.get(s),G=new Map;for(const x of WORDS){const c=first(x.w);G.has(c)||G.set(c,[]);G.get(c).push(x)}
 const cnt={};for(const x of WORDS)cnt[x.k]=(cnt[x.k]||0)+1;
 const say=WORDS.filter(x=>x.say).length;
 const row=x=>{const dl=x.docs.filter(D),id=idOf(x.w);
  return`<div class="wd-w" id="${id}" data-k="${x.k}"${x.say?' data-y':''}><dt><a href="#${id}">${esc(x.w)}</a>${x.o?` <i>${esc(x.o)}</i>`:''}<small>${svg(KINDS[x.k][1])}${KINDS[x.k][0]}${x.tag?` · <b>${x.tag}</b>`:''}</small></dt><dd>${x.def.length>1?`<ol>${x.def.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`:`<p>${esc(x.def[0])}</p>`}<p class="wd-m">${x.see.length?`<span>${x.see.map(s=>`<a href="#${idOf(s)}">${esc(s)}</a>`).join('')}</span>`:''}${dl.map(s=>`<a class="wd-d" href="${L(s)}">${esc(D(s).title)}</a>`).join('')}<a class="wd-r" href="#wdsrc" title="${x.src.map(s=>SRC[s][0]).join(', ')}" aria-label="출처 ${x.src.map(s=>SRC[s][0]).join(', ')}">${x.src.map(s=>SRC[s][2]).join(' ')}</a></p>${x.say?`<details class="wd-y"><summary>고장마다 부르는 말</summary><table>${x.say.map(([g,f])=>`<tr><th scope="row">${g}</th><td>${f.map(esc).join(', ')}</td></tr>`).join('')}</table></details>`:''}</dd></div>`};
 return{here:'words',url:'words',title:'날씨 단어 사전 | 날씨위키',og:'hero-og.jpg',
 desc:`는개, 소소리바람, 눈석임부터 강수 확률과 유의파고까지. 날씨를 부르는 낱말 ${WORDS.length}개의 뜻을 가나다와 초성으로 찾습니다.`,
 js:'<script src="words.js"></script>',
 ld:{'@context':'https://schema.org','@type':'DefinedTermSet',name:'날씨 단어 사전',inLanguage:'ko',url:site+'/words',hasDefinedTerm:WORDS.map(x=>({'@type':'DefinedTerm',name:x.w,url:`${site}/words#${idOf(x.w)}`}))},
 body:`<link rel="stylesheet" href="words.css"><div class="wrap wd" id="wd">
<header class="wd-h"><div><h1>날씨 단어 사전</h1><p>하늘을 부르는 낱말 ${WORDS.length}개. 초성만 적어도 찾고, 사투리로 적어도 찾아 줍니다.</p></div>
<aside class="wd-t" hidden aria-live="polite"><p>오늘의 낱말</p><h2><a></a></h2><p class="wd-tx"></p><button type="button">다른 낱말</button></aside></header>
<div class="wd-b"><form class="wd-s" role="search" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4.5 4.5"/></svg><input type="search" placeholder="낱말이나 초성으로 찾기" aria-label="낱말 찾기" autocomplete="off" enterkeyhint="search"></form>
<nav class="wd-n" aria-label="첫소리로 찾기">${[...G.keys()].map(c=>`<a href="#wd-${c}">${c}</a>`).join('')}</nav></div>
<div class="wd-f" role="group" aria-label="갈래로 좁히기" hidden><button type="button" data-f="" aria-pressed="true">모두 <small>${WORDS.length}</small></button>${Object.entries(KINDS).map(([k,[n,i]])=>`<button type="button" data-f="${k}" aria-pressed="false">${svg(i)}${n} <small>${cnt[k]}</small></button>`).join('')}<button type="button" data-f="y" aria-pressed="false">고장마다 부르는 말 <small>${say}</small></button></div>
<p class="wd-c" role="status"></p>
<dl class="wd-q" hidden></dl>
<div class="wd-l">${[...G].map(([c,l])=>`<section id="wd-${c}"><h2>${c}</h2><dl>${l.map(row).join('')}</dl></section>`).join('\n')}</div>
<section class="wd-e" id="wdsrc"><h2>뜻을 적은 법</h2><p>아래 자료에서 뜻을 확인한 낱말만 싣고, 뜻풀이는 새로 썼습니다. 인터넷에 널리 퍼졌어도 자료에서 확인하지 못한 말은 뺐습니다. 모다깃비, 도둑비, 그믐추위가 그렇습니다. 낱말 끝의 작은 글자가 확인한 자료입니다.</p>
<table>${Object.values(SRC).map(([n,u,a])=>`<tr><th scope="row">${a}</th><td><a href="${u}" rel="noopener">${n}</a></td></tr>`).join('')}</table>
<p>고장마다 부르는 말은 우리말샘에 지역어로 올라 있는 꼴 가운데 몇 개씩 고른 것입니다. 같은 도 안에서도 마을마다 다를 수 있습니다. 특보 기준은 2027년 1월 2일에 확인했고, 실제 특보는 기상청 발표를 따르세요.</p></section></div>`}}
