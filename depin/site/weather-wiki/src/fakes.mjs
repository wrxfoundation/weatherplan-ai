// 「가짜 날씨 사진 가려내기」: 사진 열셋을 보고 진짜인지, 설명만 틀렸는지, 만들거나 고쳤는지 고르는 쪽
// 글과 답은 fakes-items.mjs, 움직임은 fakes.js, 모양은 fakes.css, 그림은 img/fk-*.webp (만든 법: 공유 폴더 fakes/make-images.py)
import fs from 'node:fs';
import {ITEMS,QS} from './fakes-items.mjs';
const two=i=>String(i+1).padStart(2,'0'),OURS=[1,5,7,12]; // 우리가 만들거나 고친 것. 푼 뒤에는 무늬를 새긴 -m 판으로 바꾼다
const extra=x=>[...x.c.map(c=>c[3]),x.cmp&&x.cmp[1]].filter(Boolean);
export const fakesFiles=['fakes.js','fakes.css','img/fk-t.webp',...new Set(ITEMS.flatMap((x,i)=>[`fk-${two(i)}.webp`,...OURS.includes(i)?[`fk-${two(i)}-m.webp`]:[],...extra(x)]).map(f=>'img/'+f))];
export function fakes({L,esc,docs}){
 for(const f of fakesFiles)if(!fs.existsSync(new URL('./'+f,import.meta.url)))throw Error('fakes: 파일이 없다 '+f);
 const D=ITEMS.map((x,i)=>{const bad=m=>{throw Error('fakes: '+(i+1)+'번 '+m)};
  if(!'rwm'.includes(x.a)||!x.a)bad('답이 r w m 이 아니다');if(!QS[x.q])bad('물음이 없다');if(x.c.length!==3)bad('살펴볼 것은 셋');
  for(const c of x.c)if(c[2]&&(c[2].length!==3||c[2].some(n=>!(n>0&&n<100))))bad('표시 자리 '+c[0]);
  for(const k of['cap','alt','v','who','use'])if(!x[k])bad(k+' 가 비었다');if(x.a!=='r'&&!x.cpt)bad('설명이 어디서 왔는지 적는다');
  if(OURS.includes(i)&&x.a!=='m')bad('우리가 만든 것은 m');
  if(!x.src.length)bad('출처가 없다');for(const[t,u]of x.src)if(!/^https:\/\//.test(u))bad('출처 주소 '+t);
  const d=docs.get(x.doc);return{...x,p:`fk-${two(i)}.webp`,m:OURS.includes(i)?`fk-${two(i)}-m.webp`:0,doc:d?{t:d.title,h:L(x.doc)}:0}});
 const json=JSON.stringify({i:D,q:QS.map(q=>q[0])}).replace(/</g,'\\u003c'),n=D.length;
 return{here:'fakes',url:'fake-photos',title:'가짜 날씨 사진 가려내기 | 날씨위키',og:'fakes-og.jpg',imgs:['fakes'],
  desc:'진짜 날씨 사진과 가짜를 그림자와 물결, 날짜로 가려 보세요. 사진 열세 장을 돋보기로 살피고, 답과 함께 근거와 출처를 확인합니다.',
  js:`<script type="application/json" id="fk-d">${json}</script><script src="fakes.js"></script>`,
  body:`<link rel="stylesheet" href="fakes.css"><div class="wrap fk-w" id="fk"><header class="fk-h"><h1>가짜 날씨 사진 가려내기</h1><p>떠도는 날씨 사진 가운데에는 진짜도 있고, 설명만 바뀐 것도 있고, 처음부터 없던 장면도 있습니다. 돋보기로 살펴보고 골라 보세요.</p></header>
<noscript><p>이 놀이는 자바스크립트를 켜야 움직입니다.</p></noscript>
<div class="fk-p"><div class="fk-s"><div class="fk-box" role="group" aria-label="문제 사진"><img src="img/fk-01.webp" alt="${esc(D[0].alt)}" width="1440" height="1080" draggable="false"><i class="fk-o" hidden></i><div class="fk-l" hidden></div></div><div class="fk-ctl"></div></div><div class="fk-r"></div></div>
<section class="fk-end" hidden></section>
<nav class="fk-n" aria-label="사진 고르기"><ol>${D.map((x,i)=>`<li><a href="#${i+1}" aria-label="사진 ${i+1}"><span style="background-position:${(i/(n-1)*100).toFixed(3)}% 0"></span><small>${i+1}</small></a></li>`).join('')}</ol></nav>
<section class="fk-q"><h2>날씨 사진을 볼 때 던지는 물음 다섯</h2><ol>${QS.map(q=>`<li><b>${esc(q[0])}</b><p>${esc(q[1])}</p></li>`).join('')}</ol></section>
<section class="fk-note"><h2>자료와 그림</h2><p>사진은 나사와 미국 해양대기청, 국립공원청이 공개한 것과 보호 기간이 지난 옛 사진입니다. 찍은 이와 이용 조건은 답과 함께 적었습니다.</p><p>몇 장은 날씨위키가 생성형 AI로 만들거나 고친 것입니다. 어느 사진인지는 답에서 밝히고, 그때부터는 「날씨위키가 만든 가짜」라는 무늬를 새긴 판으로 바꿔 보여 드립니다. 맨 위 공유 그림도 AI로 그렸습니다.</p><p>푼 기록은 이 브라우저에만 남습니다.</p></section></div>`}}
