// 배움터의 두 쪽: 수업 자료실(learn-teach) · 내 생각 꺼내 보기(learn-ask), 그리고 실험 쪽에 붙는 어른용 안내
// 글은 learn-teach-data.mjs · learn-ask-data.mjs 에 있고, 펴고 접는 일과 인쇄는 learn-teach.js 가 맡는다
import{TS,SC,PH,LES,CER,STDX}from'./learn-teach-data.mjs';
import{ASK,GUIDE}from'./learn-ask-data.mjs';
import{EXP}from'./learn-data.mjs';
export const TEACHSRC=TS;
const CSS='<link rel="stylesheet" href="learn.css"><link rel="stylesheet" href="learn-teach.css">';
const GR=['유아','초등 3~4학년','초등 5~6학년','중학교','고등학교'];
const li=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const a1=([n,u])=>`<a href="${u}" rel="noopener">${n}</a>`;
const mins=l=>{const o=[];for(const f of l.flow)if(typeof f==='string')o.push({t:f.slice(1),r:[]});else{if(!o.length)o.push({t:'',r:[]});o[o.length-1].r.push(f)}return o};
const lessonsOf=h=>LES.filter(l=>l.act.some(a=>a[0]===h)).map(l=>[l.id,l.t]);

// ── 실험 쪽에 붙는 안내
export const guide=(id,L)=>{const g=GUIDE[id],l=lessonsOf('learn-exp#'+id);return g?`<details class="ln-wy ln-gd"><summary>어른과 함께 볼 때 <small>물어볼 말, 받아 줄 말, 잘 안 될 때</small></summary><div class="ln-g3"><div><h4>이렇게 물어보세요</h4>${li(g.ask)}</div><div><h4>아이가 이렇게 말하면</h4><dl>${g.say.map(([a,b])=>`<dt>「${a}」</dt><dd>${b}</dd>`).join('')}</dl></div><div><h4>잘 안 될 때</h4><dl>${g.fix.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><h4>눈여겨볼 것</h4><p>${g.look}</p></div></div>${g.src||l.length?`<p class="ln-gl">${l.length?`교실에서 쓴다면: ${l.map(([i,t])=>`<a href="${L('learn-teach')}#${i}">${t}</a>`).join(', ')}`:''}${g.src?`${l.length?' · ':''}참고: ${a1(TS[g.src])}`:''}</p>`:''}</details>`:''};

// ── 활동지: 종이에 그대로 찍힌다
const ws=l=>`<section class="ln-ws"><header><h3>${l.t}</h3><p>${l.g} 활동지</p><p class="ln-wn1"><span>날짜</span><span>모둠</span><span>이름</span></p></header><ol>${l.ws.map(w=>`<li>${w[0]==='line'?`<b>${w[1]}</b>${'<i class="ln-ln"></i>'.repeat(w[2])}`
 :w[0]==='draw'?`<b>${w[1]}</b><i class="ln-dr"></i>`
 :w[0]==='pick'?`<b>${w[1]}</b><p class="ln-pc">${w[2].map(x=>`<span>${x}</span>`).join('')}</p>`
 :`<b>${w[1]}</b><div class="ln-tw"><table class="ln-wt"><thead><tr>${w[2].map(c=>c?`<th scope="col">${c}</th>`:'<td></td>').join('')}</tr></thead><tbody>${w[3].map(r=>`<tr><th scope="row">${r}</th>${'<td></td>'.repeat(w[2].length-1)}</tr>`).join('')}</tbody></table></div>`}</li>`).join('')}</ol></section>`;

const flow=l=>{const M=mins(l);if(l.id==='sky')return`<h3>놀이가 멈칫할 때 꺼내 쓰는 거리</h3><dl class="ln-sk">${M[0].r.map(f=>`<div><dt>${f[0]}</dt><dd>${f[2]}<small>${f[3]}</small></dd></div>`).join('')}</dl>`;
 return`<h3>수업 흐름</h3><p class="ln-pk1">${Object.entries(PH).map(([k,n])=>`<span data-c="${k}">${n}</span>`).join('')}</p>${M.map(h=>{const T=h.r.reduce((x,f)=>x+f[1],0);return`<div class="ln-fw">${h.t?`<h4>${h.t}${T?` <small>${T}분</small>`:''}</h4>`:''}${T?`<div class="ln-bn" role="img" aria-label="${h.r.map(f=>`${PH[f[0]]} ${f[1]}분`).join(', ')}">${h.r.map(f=>`<i data-c="${f[0]}" style="flex:${f[1]}">${f[1]}분</i>`).join('')}</div>`:''}
<ol>${h.r.map(f=>`<li data-c="${f[0]}"><b>${PH[f[0]]}${f[1]?`<small>${f[1]}분</small>`:''}</b><p>${f[2]}</p>${f[3]?`<p class="ln-see">${f[3]}</p>`:''}</li>`).join('')}</ol></div>`}).join('')}`};

const lesson=(l,{L,esc,D})=>{const dl=l.docs.filter(D);
 return`<article class="ln-e ln-t" id="${l.id}"><a class="ln-bk" href="#list">모든 지도안</a><header><small>${l.g}${l.age?' · '+l.age:''}</small><h2>${l.t}</h2><p>${l.q}</p></header>
<p class="ln-rb ln-t0"><button type="button" class="ln-pp" data-p="plan" hidden>지도안 인쇄</button><button type="button" class="ln-pp" data-p="ws" hidden>활동지 인쇄</button></p>
<div class="ln-plan"><dl class="ln-dl"><div><dt>시간</dt><dd>${l.time}</dd></div>${l.std.length?`<div><dt>성취기준</dt><dd>${l.std.map(s=>`<p><b>[${s}]</b> ${SC[s]}</p>`).join('')}</dd></div>`:`<div><dt>교육과정</dt><dd>2019 개정 누리과정 자연탐구, 자연과 더불어 살기</dd></div>`}${l.act.length?`<div><dt>함께 쓰는 쪽</dt><dd>${l.act.map(([h,t])=>{const[u,x]=h.split('#');return`<a href="${L(u)}${x?'#'+x:''}">${t}</a>`}).join(', ')}</dd></div>`:''}<div><dt>준비물</dt><dd>${l.need.join(', ')}</dd></div>${l.safe?`<div><dt>안전</dt><dd>${l.safe}</dd></div>`:''}</dl>
<div class="ln-2"><div>${l.goal?`<h3>배움 목표</h3><ol class="ln-go1">${l.goal.map(x=>`<li>${x}</li>`).join('')}</ol>`:''}<h3>${l.goal?'가르치기 전에 알아 둘 것':'누리과정은 이렇게 말합니다'}</h3>${l.know.map(x=>`<p>${x}</p>`).join('')}${l.lim?`<h3>이 학년에서 다루는 만큼</h3><p>${l.lim}</p>`:''}</div>
<div><h3>아이들이 이미 가진 생각</h3><dl class="ln-mi">${l.mis.map(([a,s,b])=>`<div><dt>${a}</dt><dd>${b}<small>${s?a1(TS[s]):'수업에서 나올 만한 생각. 연구로 확인한 것은 아님'}</small></dd></div>`).join('')}</dl></div></div>
${flow(l)}
${l.exit?`<h3>정리 물음</h3><div class="ln-ex"><p>${l.exit[0]}</p><dl><div><dt>잘된 답</dt><dd>${l.exit[1]}</dd></div><div><dt>더 물어볼 답</dt><dd>${l.exit[2]}</dd></div></dl></div>`:''}
${l.rub?`<h3>평가 기준</h3><div class="ln-tw"><table class="ln-st ln-ru"><thead><tr><th scope="col">무엇을</th><th scope="col">충분히</th><th scope="col">거의</th><th scope="col">아직</th><th scope="col">이렇게 돕습니다</th></tr></thead><tbody>${l.rub.map(r=>`<tr><th scope="row">${r[0]}</th>${r.slice(1).map((x,i)=>`<td data-h="${['충분히','거의','아직','이렇게 돕습니다'][i]}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}
${l.see?`<h3>놀이에서 이런 모습을 봅니다</h3><div class="ln-tw"><table class="ln-st ln-ru"><thead><tr><th scope="col">배움</th><th scope="col">이런 말과 몸짓</th><th scope="col">이렇게 넓힙니다</th></tr></thead><tbody>${l.see.map(r=>`<tr><th scope="row">${r[0]}</th><td data-h="이런 말과 몸짓">${r[1]}</td><td data-h="이렇게 넓힙니다">${r[2]}</td></tr>`).join('')}</tbody></table></div>`:''}
<div class="ln-e3"><div><h3>도움이 더 필요하면</h3><p>${l.diff[0]}</p></div><div><h3>더 나아가려면</h3><p>${l.diff[1]}</p></div>${dl.length?`<div class="ln-np"><h3>교사가 먼저 읽을 글</h3><ul>${dl.map(s=>`<li><a href="${L(s)}">${esc(D(s).title)}</a></li>`).join('')}</ul></div>`:''}</div>
<div class="ln-src"><h3>확인한 자료</h3><ul>${l.src.map(k=>`<li>${a1(TS[k])}</li>`).join('')}</ul></div><p class="ln-nt">교육과정 원문과 연구를 바탕으로 짠 안이며, 학급에서 시행해 본 결과가 아닙니다. 시간은 학급에 맞춰 조정하세요.</p></div>
<h3 class="ln-wh">활동지</h3>${ws(l)}</article>`};

export function teachPage({L,esc,docs,site=''},{crumb,ages,ld}){
 const D=s=>docs.get(s),desc=`유아부터 고등학교까지 날씨 수업 지도안 ${LES.length}가지입니다. 차시마다 물음과 시간, 아이들이 흔히 가진 생각, 평가 기준표와 활동지를 함께 담았습니다.`;
 const row=l=>`<a href="#${l.id}"><b>${l.t}</b><span>${l.q}</span><small>${l.time}${l.std.length?' · '+l.std.join(', '):''}</small></a>`;
 const exps=x=>x.map(([h,t])=>{const[u,i]=h.split('#');return`<a href="${L(u)}${i?'#'+i:''}">${t}</a>`}).join(', ');
 return{here:'do',url:'learn-teach',title:'날씨 수업 자료실, 지도안과 활동지 | 날씨위키',og:'learn-exp-og.jpg',desc,js:'<script src="learn-teach.js"></script>',
 ld:ld(site,'learn-teach','날씨 수업 자료실',desc,'3-18','유아 · 초등 · 중등',{learningResourceType:'수업 지도안',audience:{'@type':'EducationalAudience',educationalRole:'teacher'},hasPart:LES.map(l=>({'@type':'LearningResource',name:l.t,url:`${site}/learn-teach#${l.id}`,educationalLevel:l.g,...(l.std.length?{educationalAlignment:l.std.map(s=>({'@type':'AlignmentObject',alignmentType:'teaches',educationalFramework:'2022 개정 과학과 교육과정',targetName:s}))}:{})}))}),
 body:`${CSS}<div class="wrap ln ln-tc" id="lnt">${crumb(L,'수업 자료')}${ages(L,'learn-teach')}
<div class="ln-list" id="list"><header class="ln-h"><h1>날씨 수업 자료실</h1><p>교실과 돌봄 공간에서 바로 쓰는 지도안입니다. 무엇을 물을지, 아이가 무어라 답할지, 그때 무엇을 보여 줄지까지 적었습니다.</p></header>
<div class="ln-ix">${GR.map(g=>`<section><h2>${g}</h2><div>${LES.filter(l=>l.g===g).map(row).join('')}</div></section>`).join('')}</div>
<section class="ln-s"><h2>지도안은 이렇게 짰습니다</h2><div class="ln-hw3"><div><h3>다섯 걸음으로 갑니다</h3><p>꺼내기, 해 보기, 설명하기, 넓히기, 돌아보기. 설명을 먼저 하지 않고, 겪은 것에 이름을 붙이는 차례입니다. ${a1(TS.five)}의 다섯 단계를 우리말로 옮겼습니다.</p></div><div><h3>예상부터 적습니다</h3><p>해 보기 전에 혼자 예상과 까닭을 적고, 본 것을 적고, 둘이 다르면 다시 설명합니다. ${a1(TS.poe)}에서 가져온 방법입니다.</p></div><div><h3>이미 가진 생각에서 출발합니다</h3><p>지도안마다 아이들이 흔히 하는 생각을 적고, 연구에서 확인한 것과 우리가 내다본 것을 나누어 표시했습니다. 수업 전에 <a href="${L('learn-ask')}">생각 꺼내기 물음</a>으로 먼저 물어보세요.</p></div></div>
<h3 class="ln-ch">과학 글쓰기 기준표</h3><p class="ln-l">주장, 근거, 추론으로 나눈 글을 0점부터 2점까지 읽는 기본 틀입니다. 물음에 맞추어 칸을 고쳐 쓰세요. ${a1(TS.cer)}의 기본 기준표를 우리말로 옮겼습니다.</p><div class="ln-tw"><table class="ln-st ln-ru"><thead><tr><th scope="col">요소</th><th scope="col">0</th><th scope="col">1</th><th scope="col">2</th></tr></thead><tbody>${CER.map(r=>`<tr><th scope="row">${r[0]}<small>${r[1]}</small></th>${r.slice(2).map((x,i)=>`<td data-h="${i}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
<section class="ln-s" id="std"><h2>교육과정과 잇기</h2><p class="ln-l">2019 개정 누리과정과 2022 개정 과학과 교육과정에서 날씨와 닿는 성취기준입니다. 문장은 원문 그대로입니다.</p>
<div class="ln-tw"><table class="ln-st"><thead><tr><th scope="col">대상</th><th scope="col">성취기준</th><th scope="col">활동</th><th scope="col">지도안</th></tr></thead><tbody>${STDX.map(([g,c,t,x,y])=>`<tr><th scope="row">${g}</th><td><small>${c}</small>${t||SC[c]}</td><td>${exps(x)}</td><td>${y.map(i=>`<a href="#${i}">${LES.find(l=>l.id===i).t}</a>`).join(', ')}</td></tr>`).join('')}</tbody></table></div>
<div class="ln-src"><h3>원문</h3><ul><li>${a1(TS.cur)}. 교육부 누리집에서는 파일을 열지 못해, 교과서 누리집에 올라온 고시 사본으로 확인했습니다.</li><li>${a1(TS.nuri)}</li><li>${a1(TS.goe)}</li></ul></div></section></div>
${LES.map(l=>lesson(l,{L,esc,D})).join('\n')}</div>`}}

export function askPage({L,esc,docs,site=''},{crumb,ages,ld}){
 const D=s=>docs.get(s),desc=`구름은 무엇으로 되어 있을까, 비 올 확률 30%는 무슨 뜻일까. 날씨에 대한 내 생각을 먼저 적고 견주어 보는 물음 ${ASK.length}가지입니다. 점수는 없습니다.`;
 const one=(x,i)=>{const dl=x.d.filter(D),nx=ASK[i+1],[u,h]=x.c[1].split('#');
 return`<article class="ln-e ln-q1" id="${x.id}" data-n="${x.id}"><a class="ln-bk" href="#list">모든 물음</a><header><small>${i+1} / ${ASK.length} · ${x.g?'중학생부터':'초등학생부터'}</small><h2>${x.q}</h2></header>
<div class="ln-q3"><div><h3>지금 내 생각에 가까운 것</h3><div class="ln-op" role="group" aria-label="${x.q}">${x.o.map(o=>`<button type="button" aria-pressed="false">${o[0]}</button>`).join('')}</div></div>
<div class="ln-wr" hidden><label>그렇게 생각한 까닭<textarea rows="3" data-i="r" placeholder="본 것, 들은 것, 겪은 것을 적어요"></textarea></label><p class="ln-hs" aria-live="polite">생각을 고르면 풀이를 볼 수 있어요.</p></div></div>
<details class="ln-wy ln-an"><summary>풀이 보기</summary><p class="ln-my" hidden></p><p>${x.w}</p><p class="ln-do1"><b>직접 확인해 봐요</b>${x.c[0]} <a href="${L(u)}${h?'#'+h:''}">${x.c[2]}</a></p>
<h4>고른 생각마다 이렇게 답해요</h4><dl class="ln-re">${x.o.map((o,j)=>`<div${j===x.a?' class="y"':''}><dt>${o[0]}${j===x.a?'<small>지금 과학의 답</small>':''}</dt><dd>${o[1]}</dd></div>`).join('')}</dl></details>
<div class="ln-wr ln-af" hidden><label>풀이를 읽고 내 생각은 어떻게 되었나요?<textarea rows="2" data-i="n" placeholder="바뀐 것, 그대로인 것, 더 궁금한 것을 적어요"></textarea></label></div>
<details class="ln-wy ln-gd"><summary>가르치는 분께 <small>이 물음으로 알 수 있는 것</small></summary><p>${x.n}</p><p class="ln-gl">참고: ${x.s.map(k=>a1(TS[k])).join(', ')}</p></details>
<p class="ln-rb"><button type="button" class="ln-pp" data-p="ask" hidden>이 물음 인쇄</button>${nx?`<a class="ln-nx1" href="#${nx.id}">다음 물음: ${nx.t}</a>`:''}${dl.length?`<span>이어서 읽기: ${dl.map(s=>`<a href="${L(s)}">${esc(D(s).title)}</a>`).join(', ')}</span>`:''}</p></article>`};
 const grp=g=>`<section><h2>${['초등학생부터','중학생부터'][g]}</h2><div>${ASK.filter(x=>x.g===g).map(x=>`<a href="#${x.id}" data-n="${x.id}"><b>${x.t}</b><span>${x.q}</span><small class="ln-mk" hidden>생각 적어 둠</small></a>`).join('')}</div></section>`;
 return{here:'do',url:'learn-ask',title:'내 생각 꺼내 보기, 날씨 물음 | 날씨위키',og:'learn-exp-og.jpg',desc,js:'<script src="learn-teach.js"></script>',
 ld:ld(site,'learn-ask','내 생각 꺼내 보기',desc,'9-18','초등 · 중등',{learningResourceType:'진단 물음'}),
 body:`${CSS}<div class="wrap ln ln-tc" id="lnk">${crumb(L,'생각 꺼내기')}${ages(L,'learn-ask')}
<div class="ln-list" id="list"><header class="ln-h"><h1>내 생각 꺼내 보기</h1><p>맞히는 문제가 아닙니다. 지금 내가 어떻게 생각하는지 먼저 적고, 풀이와 견주고, 달라진 것을 적습니다.</p></header>
<div class="ln-ix">${[0,1].map(grp).join('')}</div>
<section class="ln-s"><h2>교실에서는 이렇게 쓰세요</h2><div class="ln-hw3"><div><h3>가르치기 전에</h3><p>단원을 시작하기 며칠 전에 한두 가지만 묻습니다. 까닭을 적는 칸이 답보다 중요합니다.</p></div><div><h3>답을 말하지 않고</h3><p>보기마다 몇 명인지 칠판에 적고, 저마다 까닭을 말하게 합니다. 어느 것이 맞는지는 실험이 끝날 때까지 남겨 둡니다.</p></div><div><h3>끝난 뒤에 다시</h3><p>같은 물음을 다시 주고 처음 적은 글 옆에 고쳐 쓰게 합니다. 지우지 않아야 무엇이 달라졌는지 보입니다.</p></div></div>
<p class="ln-l">보기는 국내외 연구와 교사 안내서에 나온 흔한 생각에서 골랐고, 출처는 물음마다 「가르치는 분께」에 적었습니다. 수업으로 이으려면 <a href="${L('learn-teach')}">수업 자료실</a>을 보세요. 적은 글은 이 기기에만 남습니다.</p></section></div>
${ASK.map(one).join('\n')}</div>`}}

// 실험과 지도안, 물음이 서로 맞물리는지 빌드 때 본다
for(const e of EXP)if(!GUIDE[e.id])throw new Error('learn-teach: 안내 없음 '+e.id);
