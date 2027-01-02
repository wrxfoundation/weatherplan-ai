// 「날씨 속설 재판」: 증거 넷을 하나씩 저울에 올리고 판결한 뒤 실제 답을 보는 쪽. 사건은 trial-cases.mjs, 움직임은 trial.js, 모양은 trial.css
// 저울 그림(img/trial-kit.webp)은 힉스필드로 만든 사진을 부품(저울대 · 기둥 · 접시 앞뒤 · 추 셋)으로 자른 것이다. 자리와 크기는 trial.css 의 .jt-p 와 .jt-w 에 있다
import {CASES,GROUPS} from './trial-cases.mjs';
export const trialFiles=['trial.js','trial.css','img/trial-kit.webp'];
const KIND=['들은 말','기록','실험','관측','셈','원리'];
export function trial({L,esc,docs}){
 const ids=new Set();
 const D=CASES.map(c=>{const sum=c.ev.reduce((a,e)=>a+(e[3]==='t'?e[4]:e[3]==='f'?-e[4]:0),0),bad=m=>{throw Error('trial: '+c.id+' '+m)};
  if(ids.has(c.id))bad('이름이 겹친다');ids.add(c.id);
  if(!GROUPS.includes(c.g))bad('모르는 묶음');if(c.ev.length!==4)bad('증거는 넷이어야 한다');
  for(const e of c.ev){if(!KIND.includes(e[0]))bad('모르는 증거 종류 '+e[0]);if(e[3]==='n'?e[4]!==0:!(e[4]>=1&&e[4]<=3))bad('증거의 무게')}
  if(!(c.a==='t'?sum>=2:c.a==='f'?sum<=-2:Math.abs(sum)<=1))bad('증거의 무게와 답이 어긋난다 '+sum);
  for(const[t,u]of c.src)if(!/^https:\/\//.test(u))bad('출처 주소 '+t);
  const d=docs.get(c.slug);
  return{id:c.id,g:c.g,say:c.say,ask:c.ask,a:c.a,also:c.also||0,v:c.v,why:c.why,ev:c.ev,src:c.src,doc:d?{t:d.title,h:L(c.slug),i:d.img||c.slug,alt:d.alt||''}:null}});
 const json=JSON.stringify(D).replace(/</g,'\\u003c');
 const pan=k=>`<div class="jt-pan jt-${k}"><i class="jt-p back"></i><div class="jt-ws"></div><i class="jt-p front"></i><b>${k==='t'?'맞다':'아니다'}</b></div>`;
 return{here:'trial',url:'trial',title:'날씨 속설 재판 | 날씨위키',og:'trial-og.jpg',imgs:['trial'],
  desc:'번개는 같은 곳에 두 번 치지 않을까요? 비가 오려 하면 무릎이 쑤실까요? 증거 네 가지를 저울에 올려 보고 날씨 속설 열여덟 가지를 직접 판결해 보세요.',
  js:`<script type="application/json" id="jt-d">${json}</script><script src="trial.js"></script>`,
  body:`<link rel="stylesheet" href="trial.css"><div class="wrap jt" id="jt"><header class="jt-h"><h1>날씨 속설 재판</h1><p>증거를 하나씩 읽고 저울에 올린 뒤 판결해 보세요. 실제 답은 그다음에 나옵니다.</p></header>
<noscript><p>이 놀이는 자바스크립트를 켜야 움직입니다.</p></noscript>
<div class="jt-g" hidden>
<div class="jt-c"><p class="jt-no"></p><h2 class="jt-say" tabindex="-1"></h2><p class="jt-ask"></p></div>
<div class="jt-s"><div class="jt-box" role="img"><i class="jt-p beam"></i><i class="jt-p col"></i>${pan('t')}${pan('f')}</div></div>
<div class="jt-e"><div class="jt-now"></div><section class="jt-done" hidden><h3>저울에 올린 증거</h3><ul></ul></section></div>
</div><p class="vh" role="status" id="jt-live"></p>
<section class="jt-l" hidden><h2>사건 목록</h2><p class="jt-st"></p><div class="jt-t"></div><button class="btn line jt-x" type="button" hidden>처음부터 다시 풀기</button></section>
<section class="jt-note"><h2>증거와 저울</h2><p>증거마다 적은 숫자와 결과는 아래 출처에서 확인한 것입니다. 증거의 무게는 얼마나 바로 보여 주는지, 여러 번 재었는지를 보고 우리가 세 단계로 매겼습니다. 「반반이다」는 조건이 맞을 때만 맞거나 아직 연구가 갈린다는 뜻입니다.</p>
<p>저울 그림은 생성형 AI로 만들었습니다. 판결한 기록은 이 브라우저에만 남습니다.</p></section></div>`}}
