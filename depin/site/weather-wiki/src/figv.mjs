// 원리 그림의 영상 판. 배경만 영상(Higgsfield 상상도)이고 숫자 · 글자 · 화살표는 여기서 위에 얹는다(영상에 굽지 않는다)
// 값은 figs.mjs 의 같은 이름 도해와 똑같아야 한다. 자바스크립트가 없거나 인쇄 · 전자책 화면이면 그 도해가 대신 보인다(figv.css)
// 자리는 화면의 % (x, y). 화살표 길은 가로 160, 세로는 비율대로인 칸에 그린다
// at: 왼쪽 l, 가운데 m, 오른쪽 r 맞춤 · big: 큰 숫자 · w: 따뜻한 색 · st: 이 글자가 보이는 상태(a 처음, b 나중). 없으면 늘 보인다
const t=(x,y,s,o={})=>`<span class="fvt${o.big?' big':''}${o.w?' w':''}${o.st?' s'+o.st:''} ${o.at||'m'}" style="left:${x}%;top:${y}%">${s}</span>`;
// 흐르는 화살표: 밑줄 하나, 그 위를 달리는 빛, 끝의 머리
const ar=(p,c='',st='')=>{const k=p.match(/-?\d+(\.\d+)?/g).map(Number),[a,b,x,y]=k.slice(-4),r=(Math.atan2(y-b,x-a)*180/Math.PI).toFixed(1);
 return`<g class="fva ${c}${st?' s'+st:''}"><path class="bk" d="${p}"/><path class="ln" d="${p}"/><path class="go" d="${p}" pathLength="100"/><path class="hd" transform="translate(${x} ${y}) rotate(${r})" d="M2.6 0L-1.6 2.100L-.7 0L-1.6 -2.100z"/></g>`};
export const FV={
 foehn:{r:[16,9],svg:ar('M9 53C34 50 54 40 74 29.500','c')+ar('M88 29.500C106 37 122 50 149 53.500','w'),
  t:t(8,66,'20도',{big:1})+t(51,24,'10도',{big:1})+t(92,68,'30도',{big:1,w:1})+t(3,83,'100m마다 0.5도 식음',{at:'l'})+t(97,83,'100m마다 1도 데워짐',{at:'r'})+t(53,45,'2,000m')},
 'el-nino':{r:[4,3],two:['평소','엘니뇨'],
  svg:ar('M126 42C112 41 88 41 70 42','','a')+ar('M136 105C136 96 135 85 133 74','c','a')+ar('M144 40C137 39.500 131 39.500 125 40','','b')+ar('M34 68C64 69 96 68 126 66','w','b'),
  t:t(3,92,'인도네시아',{at:'l'})+t(97,92,'페루',{at:'r'})+t(62,29,'무역풍이 세다',{st:'a'})+t(29,62,'29~30도',{big:1,st:'a'})+t(67,60,'23~24도',{big:1,st:'a'})+t(70,83,'찬물이 솟는다',{st:'a'})+
   t(84,25,'바람이 약해진다',{st:'b'})+t(48,69,'따뜻한 물이 동쪽으로 번진다',{st:'b'})}
};
export const figv=(k,alt,svg)=>{const f=FV[k];if(!f)return svg;const[a,b]=f.r;
 return`<div class="fvs" data-fv="fig-${k}"${f.two?' data-two':''} style="aspect-ratio:${a}/${b}" role="img" aria-label="${alt}"><img src="img/fig-${k}-1600.webp" width="${a*80}" height="${b*80}" alt="" loading="lazy" decoding="async"><svg viewBox="0 0 160 ${160*b/a}" aria-hidden="true">${f.svg}</svg><div class="fvl" aria-hidden="true">${f.t}</div></div>`+
 (f.two?`<div class="labs fvb" role="group" aria-label="장면 고르기">${f.two.map((x,i)=>`<button type="button" value="${'ab'[i]}" aria-pressed="${!i}">${x}</button>`).join('')}</div>`:'')+`<div class="fvo">${svg}</div>`};
