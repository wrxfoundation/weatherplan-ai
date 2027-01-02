// 2026 날씨 연감(almanac-2026): 기상청의 달마다 값으로 그린 열두 달 그림과, 달마다 우리나라와 바깥세상에서 있었던 일.
// 글과 값과 출처는 almanac2026-data.mjs, 모양은 almanac2026.css, 지금 보는 달을 짚는 일은 almanac2026.js. 새 그림은 쓰지 않고 이어지는 글의 표지를 빌린다.
// 없는 출처를 부르거나 부르지 않은 출처가 있으면, 없는 문서로 이으면 빌드가 멈춘다.
import{SRC,MONTHS,OPEN}from'./almanac2026-data.mjs';
export const almanacFiles=['almanac2026.css','almanac2026.js'];
export function almanac2026({L,esc,docs}){
 const bad=m=>{throw Error('almanac2026: '+m)},no=[];
 const cite=h=>h.replace(/([^\s>]*)\{([a-z0-9]+)\}([^\s<]*)/g,(m,a,k,z)=>{if(!SRC[k])bad('없는 출처 '+k);let i=no.indexOf(k);if(i<0)i=no.push(k)-1;return`<span class="al-nb">${a}${z}<sup><a href="#as${i+1}" aria-label="출처 ${i+1}">${i+1}</a></sup></span>`});
 if(MONTHS.length!==12)bad('달이 열둘이 아니다');
 const sg=v=>(v>0?'+':'−')+Math.abs(v).toFixed(1),hl=v=>`평년보다 ${Math.abs(v).toFixed(1)}도 ${v>0?'높음':'낮음'}`;
 // 기온: 평년 줄에서 위아래로 1도에 30px. 비: 통 높이 124px 가 평년의 200%
 const col=(m,i)=>{const v=m.v,n=i+1;return v?`<li><a href="#m${n}" aria-label="${n}월, 평균기온 ${v[0]}도, ${hl(v[1])}. 비 ${v[2]}mm, 평년의 ${v[3]}%">
<span class="al-t ${v[1]>0?'up':'dn'}" style="--h:${Math.round(Math.abs(v[1])*30)}px"><i></i><b>${sg(v[1])}</b></span><span class="al-r" style="--h:${Math.round(v[3]*.62)}px"><i></i><b>${Math.round(v[3])}<small>%</small></b></span><span class="al-m">${n}<small>월</small></span></a></li>`
 :`<li class="nv"><a href="#m${n}" aria-label="${n}월, 아직 발표 전"><span class="al-t"><em>발표 전</em></span><span class="al-r"><i></i></span><span class="al-m">${n}<small>월</small></span></a></li>`};
 const ev=([w,d,p,t,x])=>`<div class="al-e"><p class="al-w"><b>${esc(d)}</b>${esc(p)}</p><div><h4>${esc(t)}</h4><p>${cite(x)}</p></div></div>`;
 const grp=(m,k,n)=>{const l=m.e.filter(e=>e[0]===k);return l.length?`<div class="al-g"><h3>${n}</h3>${l.map(ev).join('')}</div>`:''};
 const doc=([s,t])=>{const d=docs.get(s);if(!d)bad('없는 문서 '+s);return`<li><a href="${L(s)}"><img src="img/${d.img}-800.webp" width="800" height="600" alt="" loading="lazy" decoding="async"><b>${esc(d.title)}</b><span>${esc(t)}</span></a></li>`};
 const mon=(m,i)=>`<section class="al-s" id="m${i+1}"><header><p class="al-n">${i+1}<small>월</small></p><div><h2>${esc(m.t)}</h2>${m.v?`<dl><div><dt>평균기온</dt><dd>${String(m.v[0]).replace('-','영하 ')}도<small>${hl(m.v[1])}</small></dd></div><div><dt>비와 눈</dt><dd>${m.v[2]}mm<small>평년의 ${Math.round(m.v[3])}%</small></dd></div></dl>`:'<p class="al-x">달 전체의 값은 아직 발표 전입니다.</p>'}</div></header>
<div class="al-b">${grp(m,0,'우리나라')}${grp(m,1,'바깥세상')}</div><ul class="al-d" aria-label="${i+1}월과 이어지는 글">${m.d.map(doc).join('')}</ul></section>`;
 const body=`<link rel="stylesheet" href="almanac2026.css"><div class="al" id="al"><header class="wrap al-h"><h1>2026 날씨 연감</h1><p>열두 달 동안 하늘이 한 일을 달마다 적었습니다. 11월까지 우리나라에서 평년보다 추웠던 달은 <b>1월 하나</b>뿐이었습니다.</p></header>
<figure class="wrap al-y"><div class="al-f"><p class="al-k t">평균기온<small>평년과의 차이, 도</small></p><p class="al-k r">비와 눈<small>가운데 줄이 평년</small></p><ol>${MONTHS.map(col).join('')}</ol></div>
<figcaption>전국 62개 지점의 평균입니다. 평년은 1991년부터 2020년까지의 평균이고, 값은 기상청이 달마다 낸 자료에서 옮겼습니다. 달을 누르면 그달로 갑니다.</figcaption></figure>
<nav class="al-v" aria-label="달로 가기"><ol class="wrap">${MONTHS.map((m,i)=>`<li><a href="#m${i+1}" aria-label="${i+1}월 ${esc(m.t)}">${i+1}</a></li>`).join('')}</ol></nav>
<div class="wrap al-l">${MONTHS.map(mon).join('')}</div>
<section class="wrap al-o"><h2>아직 굳지 않은 숫자</h2><p>이 쪽은 2027년 1월 2일에 적었습니다. 한 해의 마지막 달은 이제 막 끝났고, 몇몇 값은 앞으로 바뀝니다.</p><dl>${OPEN.map(([a,b,c])=>`<div><dt>${esc(a)}</dt><dd>${cite(b)}</dd><dd class="al-c">${cite(c)}</dd></div>`).join('')}</dl></section>
<section class="wrap al-q"><h2>이렇게 골랐습니다</h2><p>날씨가 한 일만 적었습니다. 2026년에는 큰 지진도 여럿 있었지만 여기에는 없습니다. 달마다 기상청과 세계기상기구, 코페르니쿠스가 짚은 일을 먼저 보고, 출처를 열어 확인한 것만 남겼습니다. 빠진 곳이 많습니다. 한 해의 모든 날씨가 아니라 기억할 만한 장면의 묶음입니다.</p></section>
<section class="wrap al-src"><h2>출처</h2><ol>@@SRC</ol></section></div>`;
 const left=Object.keys(SRC).filter(k=>!no.includes(k));if(left.length)bad('부르지 않은 출처 '+left);
 for(const k of no)if(!/^https:\/\//.test(SRC[k][1]))bad('출처 주소 '+k);
 return{here:'almanac2026',url:'almanac-2026',title:'2026 날씨 연감 | 날씨위키',og:'almanac-2026-og.jpg',imgs:['almanac-2026',...MONTHS.flatMap(m=>m.d.map(([s])=>docs.get(s).img))],
  desc:'8년 만에 추웠던 1월, 42.5도의 양산, 가장 늦은 태풍, 겨울에 온 장마. 2026년 열두 달의 날씨를 기상청 값과 세계의 사건으로 적었습니다.',
  js:'<script src="almanac2026.js"></script>',body:body.replace('@@SRC',no.map((k,i)=>`<li id="as${i+1}"><a href="${SRC[k][1]}" rel="noopener" target="_blank">${esc(SRC[k][0])}</a></li>`).join(''))};
}
