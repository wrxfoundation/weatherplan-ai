// 보기 설정 패널: 머리의 톱니로 모든 쪽에서 연다. 움직임은 ease.js, 모양은 ease.css
import{ico}from'./icons.mjs';
const seg=(k,l,o)=>`<div class="ezr"><h3 id="ez-${k}">${l}</h3><div class="sg" role="group" aria-labelledby="ez-${k}" data-k="${k}">${o.map(([v,t])=>`<button type="button" value="${v}" aria-pressed="false">${t}</button>`).join('')}</div></div>`;
// 견본 색은 각 화면의 바탕(--paper)과 글자(--ink)
const PAPER=[['light','기본','#fafdfd','#10263a'],['sepia','세피아','#f3ead8','#3a2e20'],['teal','청록','#d9ebe6','#12302e'],['dark','나이트','#101820','#e8f0f6'],['ink','전자책','#fff','#000']];
// 배경 넷: 견본의 모양은 ease.css 의 .bg0
const BG=[['mix','색 번짐'],['flat','단색'],['paper','종이 질감'],['white','흰 종이']];
const SIZE=[[-1,'작게'],[0,'보통'],[2,'크게'],[4,'아주 크게']];
// 기기에 맞추기: 글자 크기 · 여백 · 쪽 넘기기 · 화면을 한 번에 바꾼다. 값은 ease.js 의 DV
const DEV=[['base','기본'],['tab','태블릿'],['ink','전자책']];
// 형광펜 넷. 색은 ease.css 의 .hl
const HL=[['a','살구'],['s','하늘'],['m','민트'],['u','밑줄']];
const KEYS=[['B','문서 저장'],['H','형광펜'],['+ −','글자 크기'],['← →','쪽 넘기기'],['/','찾기'],['Esc','닫기, 처음으로']];
export const gear=`<button class="ib" id="ezb" type="button" aria-label="보기 설정" aria-expanded="false" aria-controls="ez">${ico('gear','gr')}</button>`;
// slug: 문서 쪽이면 그 문서, X · BM: 닫기와 저장 그림, my: 내 책장이 있는 쪽 주소
export const panel=(slug,{x:X,bm:BM},my)=>`<section class="ez" id="ez" aria-label="보기 설정" hidden><div class="ezh"><h2>보기 설정</h2><button class="ib" type="button" data-ezclose aria-label="닫기">${X}</button></div>
<div class="gp dv">${seg('d','기기에 맞추기',DEV)}<p>글자, 여백, 화면을 한 번에 바꿉니다. 태블릿과 전자책은 글을 책처럼 한 쪽씩 넘깁니다.</p></div>
<div class="gp"><h3 id="ez-p">읽기 화면</h3><div class="pw0" role="group" aria-labelledby="ez-p" data-k="p">${PAPER.map(([v,t,b,c])=>`<button type="button" value="${v}" aria-pressed="false"><i style="--b:${b};--c:${c}" aria-hidden="true">가</i>${t}</button>`).join('')}</div>
<h3 id="ez-b" class="bgh">배경</h3><div class="pw0 bg0" role="group" aria-labelledby="ez-b" data-k="b">${BG.map(([v,t])=>`<button type="button" value="${v}" aria-pressed="false"><i class="${v}" aria-hidden="true"></i>${t}</button>`).join('')}</div></div>
<div class="gp"><div class="ezr"><h3 id="ez-f">문서 글자 크기</h3><div class="fs0"><button type="button" data-f="-1" aria-label="글자 한 단계 작게">−</button><output id="fsz">100%</output><button type="button" data-f="1" aria-label="글자 한 단계 크게">+</button></div></div>
<div class="fz" role="group" aria-labelledby="ez-f">${SIZE.map(([v,t])=>`<button type="button" value="${v}" aria-label="${t}" aria-pressed="false">가</button>`).join('')}</div>
${seg('s','본문 글꼴',[['sans','고딕'],['serif','명조']])}${seg('l','줄 간격',[['0','좁게'],['1','보통'],['2','넓게']])}${seg('m','여백',[['0','좁게'],['1','보통'],['2','넓게']])}
<p class="ezs" aria-hidden="true">그날 하늘에서는 무슨 일이 있었을까요. 이야기로 읽고 출처로 확인합니다.</p></div>
${slug?`<div class="gp"><h3>이 문서 읽기</h3><div class="two"><button class="btn line" type="button" data-auto>${ico('play')}저절로 내리기</button><button class="btn line" type="button" data-turn aria-pressed="false">${ico('book')}한 쪽씩 넘기기</button><button class="btn line" type="button" data-mark>${ico('pin')}여기에 책갈피</button><button class="btn line" type="button" data-save="${slug}" aria-pressed="false">${BM}<span class="t">저장</span></button><button class="btn line" type="button" data-pen aria-pressed="false">${ico('pen')}형광펜 긋기</button><button class="btn line" type="button" data-toc>${ico('list')}목차</button></div>${seg('c','쪽 펼침',[['0','알아서'],['1','한 쪽'],['2','두 쪽']])}<ul class="ml mk"></ul><ul class="ml hk"></ul></div>
`:''}<div class="gp"><div class="ezr"><h3>내 책장</h3><a class="ezl" href="${my}#mshelf">모두 보기</a></div>
<details class="lib" data-lib="saved"><summary>${ico('mark')}저장한 문서<b>0</b></summary><div></div></details>
<details class="lib" data-lib="hl"><summary>${ico('pen')}표시한 문장<b>0</b></summary><div></div></details>
<details class="lib" data-lib="recent"><summary>${ico('clock')}최근 읽은 글<b>0</b></summary><div></div></details></div>
<div class="gp key"><h3>단축키</h3><dl class="ks">${KEYS.map(([k,t])=>`<div><dt>${k.split(' ').map(x=>`<kbd>${x}</kbd>`).join('')}</dt><dd>${t}</dd></div>`).join('')}</dl></div>
<p class="ezn">설정, 저장한 문서, 표시한 문장, 읽은 기록은 이 브라우저에만 남습니다.</p></section>`;
// 문서에만: 읽은 만큼 자라는 줄, 저절로 내리기 막대, 쪽 넘기기 막대, 형광펜 막대(고른 글 아래에 뜨거나, 형광펜을 켜 두면 바닥에 붙는다)
export const bars=`<div class="prog" aria-hidden="true"><i></i></div>
<div class="abar" role="group" aria-label="저절로 내리기" hidden><button type="button" data-a="slow" aria-label="느리게">−</button><button type="button" data-a="play"><span>멈춤</span></button><button type="button" data-a="fast" aria-label="빠르게">+</button><output>3</output><button type="button" data-a="off">끝내기</button></div>
<div class="tbar" role="group" aria-label="쪽 넘기기" hidden><button type="button" data-t="prev">앞쪽</button><button type="button" data-t="toc">목차</button><output></output><button type="button" data-t="pen">형광펜</button><button type="button" data-t="set">설정</button><button type="button" data-t="off">나가기</button><button type="button" data-t="next">다음 쪽</button></div>
<div class="hbar" role="group" aria-label="형광펜" hidden>${HL.map(([v,t])=>`<button type="button" value="${v}" aria-label="${t}" aria-pressed="false"><i class="hl" data-c="${v}" aria-hidden="true">가</i></button>`).join('')}<button type="button" data-h="copy">복사</button><button type="button" data-h="del">지우기</button><button type="button" data-h="off">끝내기</button></div>`;
