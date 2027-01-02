// 「날씨 토론」: 편을 골라 맞은편의 근거에 바로 답하는 카드를 내는 쪽. 물음과 카드는 debate-topics.mjs, 움직임은 debate.js, 모양은 debate.css
// 하늘 그림 두 장(img/debate-warm.webp · debate-cool.webp)은 힉스필드로 만들었다. 둘을 가르는 전선은 debate.js 가 그린다
import {TOPICS} from './debate-topics.mjs';
export const debateFiles=['debate.js','debate.css','img/debate-warm.webp','img/debate-cool.webp'];
export function debate({L,esc,docs}){
 const ids=new Set();
 const D=TOPICS.map(t=>{const bad=m=>{throw Error('debate: '+t.id+' '+m)},used=new Set();
  if(ids.has(t.id)||!/^[a-z-]+$/.test(t.id))bad('이름이 겹치거나 꼴이 다르다');ids.add(t.id);
  const ref=(a,w)=>{if(!Array.isArray(a)||!a.length)bad('출처 없는 카드 '+w);for(const i of a){if(!t.src[i])bad('없는 출처 번호 '+w+' '+i);used.add(i)}};
  const names=new Set();const card=(c,w)=>{if(c.length<3||!c[0]||!c[1])bad('카드 꼴 '+w);if(names.has(c[0]))bad('카드 이름이 겹친다 '+c[0]);names.add(c[0]);if(c[1].length>190)bad('카드가 길다 '+c[0]+' '+c[1].length);ref(c[2],c[0])};
  if(t.pt.length!==3)bad('논점은 셋이어야 한다');for(const p of t.pt){if(p.length!==3)bad('논점 꼴');card(p[1]);card(p[2])}
  for(const k of['y','n']){const c=t.by[k];if(!c||c.length!==4)bad('곁가지 '+k);card(c)}
  if(t.ok.length<2||t.val.length!==2||t.turn.length!==2||t.real.length<2)bad('정리 꼴');for(const r of t.real)ref(r[2],r[0]);
  t.src.forEach((s,i)=>{if(!/^https:\/\//.test(s[1]))bad('출처 주소 '+s[0]);if(!used.has(i))bad('쓰지 않은 출처 '+s[0])});if(t.src.length<3)bad('출처가 셋보다 적다');
  const {docs:sl,...o}=t;return{...o,doc:sl.map(s=>{const d=docs.get(s);return d?{t:d.title,h:L(s),i:d.img||s,alt:d.alt||''}:null}).filter(Boolean)}});
 const json=JSON.stringify(D).replace(/</g,'\\u003c');
 // 자바스크립트가 없으면 물음과 양쪽 근거를 글로 읽는다
 const plain=D.map(t=>`<section><h2>${esc(t.say)}</h2><p>${esc(t.ask)}</p>${t.pt.map(p=>`<h3>${esc(p[0])}</h3><p><b>${esc(t.yes)}</b> ${esc(p[1][1])}</p><p><b>${esc(t.no)}</b> ${esc(p[2][1])}</p>`).join('')}<p>${t.ok.map(esc).join(' ')} ${esc(t.dunno)}</p><ul>${t.src.map(s=>`<li><a href="${esc(s[1])}" rel="noopener">${esc(s[0])}</a></li>`).join('')}</ul></section>`).join('');
 return{here:'debate',url:'debate',title:'날씨 토론 | 날씨위키',og:'debate-og.jpg',imgs:['debate'],
  desc:`가뭄에 인공강우를 해도 될까요? 폭염에도 이름을 붙일까요? 답이 갈리는 날씨 물음 ${D.length}가지를 놓고 편을 골라, 맞은편의 근거에 카드로 답해 보세요.`,
  js:`<script type="application/json" id="db-d">${json}</script><script src="debate.js"></script>`,
  body:`<link rel="stylesheet" href="debate.css"><div class="wrap db" id="db"><header class="db-h"><h1>날씨 토론</h1><p>답이 하나로 정해지지 않은 물음입니다. 편을 고르고, 맞은편의 말에 바로 답하는 근거를 찾아 내세요.</p></header>
<noscript><div class="db-plain">${plain}</div></noscript>
<div class="db-g" hidden>
<div class="db-c"><p class="db-no"></p><h2 class="db-say" tabindex="-1"></h2><p class="db-ask"></p></div>
<div class="db-sky" role="img"><svg aria-hidden="true" focusable="false"></svg><b class="db-n y"></b><b class="db-n n"></b><span class="db-st"></span></div>
<div class="db-p"></div></div>
<p class="vh" role="status" id="db-live"></p>
<section class="db-l" hidden><h2>물음 목록</h2><p class="db-ls"></p><ul></ul><button class="btn line db-x" type="button" hidden>처음부터 다시 하기</button></section>
<section class="db-note"><h2>이 토론에 대하여</h2><p>과학이 이미 답을 낸 것은 물음으로 만들지 않았습니다. 지금의 온난화가 사람 탓인지, 바닷물이 높아지는지는 편을 나눌 일이 아닙니다. 여기서 갈리는 것은 그 사실을 두고 무엇을 할 것인가입니다.</p>
<p>근거마다 적은 숫자와 사건은 출처에서 확인했습니다. 어떤 근거를 어느 논점에 놓을지는 우리가 골랐습니다. 다른 사람이 어느 편을 골랐는지는 세지 않으니 보여 드릴 수도 없습니다. 고른 편과 기록은 이 브라우저에만 남습니다.</p>
<p>전선은 성질이 다른 두 공기가 만나는 경계입니다. 여기서 따뜻한 쪽과 찬 쪽은 편을 가르는 색일 뿐, 어느 쪽이 옳다는 뜻이 아닙니다. 하늘 그림은 생성형 AI로 만들었습니다.</p></section></div>`}}
