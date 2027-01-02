// 「오늘의 날씨 세 문제」: 하루에 세 문장이 맞는지 아닌지 가리고, 친구에게 같은 문제를 보내는 쪽. 문제는 quiz-data.mjs, 움직임은 quiz.js, 모양은 quiz.css
// 날마다 어느 문제가 나오는지는 quiz-day.js 한 곳에서 정한다(첫 화면 띠와 이 쪽이 함께 쓴다)
import {QUIZ} from './quiz-data.mjs';
export const quizFiles=['quiz.js','quiz.css','quiz-day.js','img/quiz-og.jpg'];
const at=new Map(QUIZ.map((q,i)=>[q[0],i])),js=o=>JSON.stringify(o).replace(/</g,'\\u003c');
const plain=s=>String(s).replace(/\[\*[^\]]*\]/g,'').replace(/\[\^\d+\]/g,'').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1').replace(/\*\*/g,'');
// 근거 구절이 글에 그대로 있는지 본다. 글이 고쳐져 구절이 사라지면 여기서 멈춘다
function check(docs){const seen=new Set();for(const[s,q,a,w,p]of QUIZ){const bad=m=>{throw Error(`quiz: ${s} ${m}`)};if(seen.has(s))bad('같은 글이 두 번');seen.add(s);if(a!==0&&a!==1)bad('답은 1 이나 0');if(!q||!w||!p)bad('빈칸');
 const d=docs.get(s);if(!d)bad('글이 없다');if(!plain([d.title,d.hook,d.lead,d.key.join(''),d.keyLabel,JSON.stringify(d.facts),d.body].join('\n')).includes(p))bad('근거 구절이 글에 없다: '+p)}}
// 글 끝에 놓는 단추: 이 글에서 나온 문제를 친구에게 낸다
export const quizAsk=(slug,{L,esc})=>at.has(slug)?`<button class="btn line" type="button" data-quiz="${L('quiz')}#q=${at.get(slug)}" data-say="${esc(QUIZ[at.get(slug)][1])}">친구에게 문제로 내기</button>`:'';
// 첫 화면의 얇은 띠: 오늘 첫 문장을 바로 묻고, 누른 답을 들고 문제 쪽으로 간다
export const quizBand=({L})=>`<section class="blk qzb" id="quiz" hidden><link rel="stylesheet" href="quiz.css"><div class="wrap"><p class="qzb-t">오늘의 날씨 세 문제</p><h2></h2><p class="qzb-a"><a class="btn go" href="${L('quiz')}#a=1">맞다</a><a class="btn line" href="${L('quiz')}#a=0">아니다</a></p></div><script type="application/json" id="qz-s">${js(QUIZ.map(q=>q[1]))}</script><script src="quiz-day.js"></script><script>(function(){var b=document.getElementById('quiz'),s=JSON.parse(document.getElementById('qz-s').textContent);b.querySelector('h2').textContent='「'+s[QZday(s.length)[0]]+'」';b.hidden=false})()</script></section>`;
export function quizPage({L,esc,docs}){check(docs);
 const D=QUIZ.map(([s,q,a,w])=>{const d=docs.get(s);return[q,a,w,L(s),d.title,'img/'+(d.img||s)+'-800.webp',d.alt||'']});
 return{here:'quiz',url:'quiz',title:'오늘의 날씨 세 문제 | 날씨위키',og:'quiz-og.jpg',
  desc:'번개는 같은 곳에 두 번 치지 않을까요? 지구는 1월에 태양과 가장 가까울까요? 날마다 바뀌는 날씨 문장 세 개가 맞는지 아닌지 가려 보고, 같은 문제를 친구에게도 내 보세요.',
  js:`<script type="application/json" id="qz-d">${js(D)}</script><script src="quiz-day.js"></script><script src="quiz.js"></script>`,
  body:`<link rel="stylesheet" href="quiz.css"><div class="wrap qz" id="qz"><header class="qz-h"><h1>오늘의 날씨 세 문제</h1><p class="qz-d">날마다 세 문장이 바뀝니다. 맞는 말인지 아닌지 골라 보세요.</p></header>
<noscript><p>이 놀이는 자바스크립트를 켜야 움직입니다. 문장과 풀이는 아래에 모두 적었습니다.</p><ul class="qz-n">${QUIZ.map(([s,q,a,w])=>`<li><b>${esc(q)}</b> ${a?'맞다':'아니다'}. ${esc(w)} <a href="${L(s)}">${esc(docs.get(s).title)}</a></li>`).join('')}</ul></noscript>
<div class="qz-g" hidden><ol class="qz-p" aria-label="몇 번째 문제"></ol><div class="qz-c"></div></div><p class="vh" role="status" id="qz-live"></p>
<section class="qz-l" hidden><h2>지난 문제</h2><div class="qz-w"></div></section>
<section class="qz-e"><h2>이 문제들은</h2><p>모두 날씨위키의 글에서 나왔고, 풀이 아래의 글에 출처를 적었습니다. 고른 답은 이 브라우저에만 남습니다. 친구에게 보내는 주소에는 문제 번호와 고른 답만 들어가고 이름은 들어가지 않습니다.</p></section></div>`}}
