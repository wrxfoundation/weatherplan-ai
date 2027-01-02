// 「날씨 탐정」: 사건을 고르고, 과학자가 쓰는 방법을 흉내 낸 도구로 단서를 찾아 그날의 날씨를 밝히는 쪽
// 사건의 글은 detective-cases.mjs, 실제 측정값은 detective-data.mjs, 도구와 움직임은 detective.js, 모양은 detective.css
import {CASES} from './detective-cases.mjs';
import {RINGA,RINGB,ICE,BLOOM} from './detective-data.mjs';
const PIC=p=>`img/det-${p}-800.webp`;
export const detectiveFiles=['detective.js','detective.css','img/det-moon-1600.webp','img/det-disc.webp',...CASES.map(c=>PIC(c.pic))];
export function detective({L,esc,docs}){
 const ids=new Set();
 const D=CASES.map(c=>{const bad=m=>{throw Error('detective: '+c.id+' '+m)};
  if(ids.has(c.id))bad('이름이 겹친다');ids.add(c.id);
  if(c.st.length<2)bad('단서가 둘보다 적다');if(c.pick.length!==3||c.pick.filter(p=>p[1]).length!==1)bad('추리는 셋, 맞는 것은 하나');
  if(c.src.length<2)bad('출처가 모자란다');for(const[t,u]of c.src)if(!/^https:\/\//.test(u))bad('출처 주소 '+t);
  const d=docs.get(c.doc);
  return{...c,pic:PIC(c.pic),doc:d?{t:d.title,h:L(c.doc)}:null}});
 const json=JSON.stringify({c:D,a:RINGA,b:RINGB,ice:ICE,bl:BLOOM,night:'img/det-moon-1600.webp',disc:'img/det-disc.webp',map:['img/map-world.webp','img/map-world-d.webp']}).replace(/</g,'\\u003c');
 return{here:'detective',url:'detective',title:'날씨 탐정 | 날씨위키',og:'detective-og.jpg',imgs:['detective','map-world','map-world-d'],
  desc:'나이테, 옛 일기, 그림 속 달, 사진의 그림자로 그날의 날씨를 밝혀 보세요. 과학자가 실제로 쓰는 방법으로 푸는 사건 여덟 가지입니다.',
  js:`<script type="application/json" id="dt-d">${json}</script><script src="detective.js"></script>`,
  body:`<link rel="stylesheet" href="detective.css"><div class="wrap dt-w" id="dt"><div class="dt-home"><header class="dt-h"><h1>날씨 탐정</h1><p>날씨를 적어 둔 사람이 없어도 흔적은 남습니다. 나이테와 얼음, 꽃가루와 그림자를 직접 조사해 그날의 날씨를 밝혀 보세요.</p></header>
<noscript><p>이 놀이는 자바스크립트를 켜야 움직입니다.</p></noscript>
<ul class="dt-g">${CASES.map(c=>`<li><a href="#${c.id}" data-id="${c.id}"><img src="${PIC(c.pic)}" alt="${esc(c.alt)}" width="800" height="600" loading="lazy"><small>${esc(c.when)}</small><b>${esc(c.t)}</b><span>${esc(c.ask)}</span><em hidden></em></a></li>`).join('')}</ul>
<section class="dt-bk" hidden><h2>수사 수첩</h2><p class="dt-bn"></p><dl></dl><button class="btn line dt-x" type="button">처음부터 다시 풀기</button></section>
<section class="dt-note"><h2>자료와 그림</h2><p>나이테의 너비, 얼음 속의 황, 벚꽃이 핀 날, 해와 달의 자리는 실제로 재거나 셈한 값입니다. 쓰러진 숲과 꽃가루처럼 이해를 돕기 위해 본떠 그린 것은 사건마다 마지막에 적어 두었습니다.</p><p>사건 사진은 생성형 AI로 만든 그림이며 실제 현장이 아닙니다. 푼 기록은 이 브라우저에만 남습니다.</p></section></div>
<div class="dt-c" hidden><p class="dt-top"><a href="#">사건 목록</a><span></span></p>
<div class="dt-p"><div class="dt-t"></div><div class="dt-s"><div class="dt-box"><img alt="" width="800" height="600"><canvas hidden></canvas><div class="dt-hot"></div></div><p class="dt-say" role="status"></p><div class="dt-ctl"></div></div><div class="dt-r"></div></div></div></div>`}}
