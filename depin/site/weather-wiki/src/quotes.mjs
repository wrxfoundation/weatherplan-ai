// 옛사람의 날씨 명언: 원문이 확인되는 말을 하늘별로 읽고, 사람으로 찾고, 이름이 잘못 붙은 말을 가려 보는 쪽. 말은 quotes-data.mjs 에 있다
// 이 쪽이 쓰는 파일은 quotes.mjs · quotes-data.mjs · quotes.js · quotes.css 와 그림 quotes-*.webp 뿐이고, 이름은 모두 qt- 로 시작한다
import{SKY,KIND,ERA,WHO,SRC,Q,TRUE,SAIL}from'./quotes-data.mjs';
export const quotesFiles=['quotes.js','quotes.css',...['-1600.webp','-800.webp','-og.jpg'].map(x=>'img/quotes'+x)];
const P={rain:'M7 15.500a4.500 4.500 0 0 1 .5-9 5.500 5.500 0 0 1 10.300 1.500A3.800 3.800 0 0 1 17.500 15.500M9 14v4M12.500 15.500v4.500M16 14v4',wind:'M3 9h11a2.500 2.500 0 1 0-2.400-3.200M3 13h15a2.700 2.700 0 1 1-2.600 3.500M3 17h7',cloud:'M7.500 18a4.500 4.500 0 0 1-.3-9 5.500 5.500 0 0 1 10.500 1.300A3.900 3.900 0 0 1 17 18z',bolt:'M13 3 6 13.500h5L10.500 21 18 10h-5.500z',snow:'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500',sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400',leaf:'M5 20C5 10 10 5 20 4c0 10-5 15-13 14M5 20c2-5 5-8 9-10',talk:'M4 5h16v11H11l-4.500 4v-4H4zM8 9.500h8M8 12.500h5',doc:'M6 3h8l4 4v14H6zM9 12h6M9 16h6',send:'M12 15V4M8 7.500 12 3.500l4 4M5 13v7h14v-7',find:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4.500 4.500'};
const svg=(k,c='qt-i')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;
const RTL={he:1,fa:1};
export function quotesPage({L,esc,docs,site=''}){
 const D=s=>s&&docs.get(s),sky=Object.entries(SKY),n=Q.length,who=Object.entries(WHO).sort((a,b)=>a[1][3]-b[1][3]),by=k=>Q.filter(q=>q.s===k).sort((a,b)=>WHO[a.p][3]-WHO[b.p][3]);
 const orig=(q,c)=>q.o?`<p class="${c}" lang="${q.l}"${RTL[q.l]?' dir="rtl"':''}>${q.o.split(' / ').map(esc).join('<br>')}</p>`:'';
 const item=q=>{const w=WHO[q.p];return`<li class="qt-p" id="qt-${q.id}" data-k="${q.k}" data-p="${q.p}"><p class="qt-who"><b>${esc(w[0])}</b><span>${esc(w[1])}</span></p><div><p class="qt-t">${esc(q.t)}</p>${orig(q,'qt-o')}<p class="qt-m">${esc(q.m)}</p><p class="qt-r">${D(q.d)?`<a class="qt-d" href="${L(q.d)}">${svg('doc')}${esc(D(q.d).title)}</a>`:''}<span><em>${KIND[q.k]}</em> ${esc(q.w)}</span><a href="${SRC[q.u][1].replace(/&/g,'&amp;')}" rel="noopener">${esc(SRC[q.u][0])}</a></p></div></li>`};
 const sect=([k,[t,ic,d]])=>`<section class="qt-c" id="qt-s-${k}" data-s="${k}"><h3>${svg(ic)}${t}</h3><p class="qt-cd">${d}</p><ol>${by(k).map(item).join('\n')}</ol></section>`;
 const first=p=>Q.find(q=>q.p===p).id,cnt=p=>Q.filter(q=>q.p===p).length;
 const people=Object.entries(ERA).map(([e,t])=>`<tr><th scope="row">${t}</th><td>${who.filter(w=>w[1][2]===e).map(([p,w])=>`<a href="#qt-${first(p)}" data-p="${p}">${esc(w[0])}${cnt(p)>1?` <small>${cnt(p)}</small>`:''}</a>`).join('')}</td></tr>`).join('');
 const T=TRUE.map(([t,w,ok,m,s,d])=>{const own=typeof s==='string';return`<li data-ok="${ok}"><blockquote class="qt-t">${esc(t)}</blockquote><p class="qt-tag">${esc(w)}의 말로 알려짐</p><div class="qt-v"><p><b class="${ok?'y':'n'}">${ok?'기록에 있음':'기록에 없음'}</b> ${esc(m)}</p><p class="qt-r">${D(d)?`<a class="qt-d" href="${L(d)}">${svg('doc')}${esc(D(d).title)}</a>`:''}${own?`<a href="#qt-${s.slice(1)}">원문과 놓인 자리 보기</a>`:`<a href="${s[1]}" rel="noopener">${esc(s[0])}</a>`}</p></div></li>`}).join('\n');
 const t0=Q.find(q=>q.id==='pine'),w0=WHO[t0.p];
 return{here:'quotes',url:'quotes',title:'옛사람의 날씨 명언 | 날씨위키',og:'quotes-og.jpg',
 desc:`공자와 노자, 부처, 소크라테스, 이황, 셰익스피어까지 ${who.length}명이 날씨를 두고 남긴 말 ${n}마디. 원문과 새로 옮긴 우리말, 뜻, 실린 곳을 적고 이름이 잘못 붙은 말도 가렸습니다.`,
 js:'<script src="quotes.js"></script>',
 ld:{'@context':'https://schema.org','@type':'CollectionPage',name:'옛사람의 날씨 명언',inLanguage:'ko',url:site+'/quotes',about:'날씨 명언',hasPart:Q.slice(0,20).map(q=>({'@type':'Quotation',text:q.t,creator:{'@type':'Person',name:WHO[q.p][0]}}))},
 body:`<link rel="stylesheet" href="quotes.css"><div class="wrap qt" id="qt">
<header class="qt-h"><div><h1>옛사람의 날씨 명언</h1><p>공자는 겨울 소나무를 보았고, 부처는 비 새는 지붕을 보았고, 소크라테스는 천둥 같은 꾸지람을 들었습니다. 성인과 위인 ${who.length}명이 날씨를 두고 남긴 말 ${n}마디를, 원문을 찾아 읽고 새로 옮겼습니다.</p></div><img src="img/quotes-1600.webp" srcset="img/quotes-800.webp 800w, img/quotes-1600.webp 1600w" sizes="(max-width:820px) 100vw, 560px" width="1600" height="1200" alt="옛집 마루 끝에서 내다본 골짜기. 마룻바닥에 붓이 걸쳐진 벼루와, 조약돌로 눌러 둔 빈 종이가 놓여 있다. 마루 밖 풀밭에는 줄기가 굽은 소나무 한 그루가 서 있고, 굽이도는 강 너머 오른쪽 산 위로 소나기가 비스듬히 내린다" decoding="async"></header>
<section class="qt-day" id="qt-day" data-id="${t0.id}" aria-labelledby="qt-dh"><div><h2 id="qt-dh">먼저 읽을 한마디</h2><p class="qt-dt">${esc(t0.t)}</p><p class="qt-dw"><b>${esc(w0[0])}</b> <span>${esc(t0.w)}</span></p><p class="qt-db" hidden><button type="button" data-act="next">다른 말 보기</button><button type="button" data-act="see">뜻과 놓인 자리</button><button type="button" data-act="send">${svg('send')}이 말 보내기</button></p></div>${orig(t0,'qt-do')}</section>
<section class="qt-a" id="qt-read"><h2>하늘별로 읽기</h2>
<div class="qt-bar" hidden><form role="search">${svg('find')}<input type="search" placeholder="소나무, 봄, 맹자처럼 찾기" aria-label="명언 찾기" autocomplete="off" enterkeyhint="search"></form>
<div class="qt-f" role="group" aria-label="말의 갈래로 보기">${Object.entries(KIND).map(([k,t])=>`<button type="button" data-k="${k}" aria-pressed="false">${t} <small>${Q.filter(q=>q.k===k).length}</small></button>`).join('')}</div></div>
<div class="qt-g"><nav class="qt-n" aria-label="하늘 고르기">${sky.map(([k,[t,ic]])=>`<a href="#qt-s-${k}" data-s="${k}">${svg(ic)}${t}<small>${by(k).length}</small></a>`).join('')}</nav>
<div class="qt-q"><p class="qt-k" role="status" hidden></p>${sky.map(sect).join('\n')}</div></div></section>
<section class="qt-w" id="qt-who"><h2>사람으로 찾기</h2><p class="qt-lead">이름을 누르면 그 사람의 말만 모아 보여 줍니다. 이름 옆 숫자는 실린 말의 수입니다.</p><table>${people}</table></section>
<section class="qt-z" id="qt-true"><h2>이 말, 정말 그 사람이 했을까</h2><p class="qt-lead">유명한 이름을 달고 도는 날씨 명언 ${TRUE.length}마디입니다. 그 사람의 기록에 정말 있는 말인지 짐작해 보세요.</p>
<ol class="qt-zl">${T}</ol>
<div class="qt-zb" hidden><p class="qt-zn" role="status"></p><p><button type="button" data-g="1">기록에 있음</button><button type="button" data-g="0">기록에 없음</button><button type="button" data-g="next" hidden>다음 말</button><button type="button" data-g="send" hidden>${svg('send')}친구에게 물어보기</button><button type="button" data-g="again" hidden>처음부터 다시</button></p></div>
<p class="qt-note">「바람의 방향은 바꿀 수 없어도 돛은 고쳐 달 수 있다」는 말도 여러 유명인의 이름을 달고 돕니다. 지금까지 찾은 가장 가까운 옛 기록은 <a href="${SAIL[0]}" rel="noopener">1859년 미국의 한 강연</a>입니다.</p></section>
<section class="qt-x"><h2>모으고 옮긴 법</h2><p>원문을 실은 책과 자료를 열어 글자를 확인한 말만 실었습니다. 널리 도는 말이라도 어느 책에 있는지 찾지 못하면 뺐습니다. 우리말은 남의 번역을 옮기지 않고 원문을 보며 새로 썼습니다. 그리스어 원문이 아니라 영역을 본 말과, 중간을 줄인 말에는 그렇게 적었습니다.</p>
<p>원문이 남아 있고 온라인에서 확인할 수 있는 사람을 모으다 보니 중국과 유럽의 글이 많고, 여성과 아프리카, 아메리카 원주민, 오세아니아의 말은 적거나 없습니다. 그곳에 그런 말이 없었다는 뜻이 아닙니다. 구전되던 말은 <a href="${L('proverbs')}">나라별 날씨 속담</a>에서 더 만날 수 있습니다.</p>
<p>오래된 책일수록 제자와 후대 사람이 엮은 것이 많아, 「누가 한 말」은 그 책이 그렇게 전한다는 뜻입니다. 사람의 시대는 대강이고, 옛 달은 음력입니다.</p>
<details><summary>출처 모두 보기</summary><ul>${Object.values(SRC).map(([a,u])=>`<li><a href="${u.replace(/&/g,'&amp;')}" rel="noopener">${esc(a)}</a></li>`).join('')}</ul></details></section></div>`}}
