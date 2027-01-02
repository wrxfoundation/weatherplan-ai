// 기록을 움직이는 그림으로 보는 여섯 장면. 첫 화면(위아래로 이어진 장면)과 기록 쪽(옆으로 넘기는 장면)이 함께 쓴다
// 숫자는 문서에 있는 값만 쓴다. need 의 글자가 그 문서에 없으면 빌드가 멈춘다. 움직임은 src/rec.js, 자바스크립트가 없으면 다 움직인 뒤의 모습
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const pc=v=>+(v*100).toFixed(3)+'%';
// 온도 기둥. dir 이 -1 이면 위에서 아래로 내려간다. marks: [값, 이름, 값 글자, 종류]
const column=(max,v,marks,dir)=>`<div class="g-col${dir<0?' dn':''}" style="--v:${v/max}"><div class="tube"><i></i></div>${marks.map(([m,n,t,k])=>`<p class="gm ${k||''}" data-at="${k==='far'?1:+(m/v).toFixed(3)}" style="--y:${pc(m/max)}"><b>${t}</b><span>${n}</span></p>`).join('')}</div>`;
const R0=26.47,rainRow=[[.1522,'한 시간','152.2mm','군산'],[.8705,'하루','870.5mm','강릉'],[2.493,'이틀','2,493mm','체라푼지'],[11.87,'한 해 평균','약 11.87m','마우신람'],[26.47,'열두 달','26.47m','체라푼지']];
const rain=`<div class="g-rain">${rainRow.map(([v,n,t,w],i)=>`<div class="rc" style="--h:${pc(v/R0)};--i:${i}"><div class="rt0"><i></i></div><b>${t}</b><span>${n}<br>${w}</span></div>`).join('')}</div>`;
// 옆으로 달리는 번개: 씨앗이 고정된 꺾은선이라 빌드마다 같다
let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
// 가운데를 자꾸 어긋나게 꺾어 큰 굴곡과 잔 굴곡을 함께 만든다
const zig=(x0,y0,x1,y1,n,a)=>{let p=[[x0,y0],[x1,y1]];for(let k=0;k<n;k++,a*=.56)p=p.flatMap((q,i)=>i?[[(p[i-1][0]+q[0])/2+(rn()-.5)*a*.5,(p[i-1][1]+q[1])/2+(rn()-.5)*a],q]:[q]);return p};
const main=zig(0,96,829,74,7,120),P=p=>p.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join('');
const br=[7,14,22,31,38,47,55,63,72,80,88,97,106,114,121].flatMap((i,n)=>{const[x,y]=main[i],d=(rn()-.3)*90,l=n%3?60+rn()*60:-(40+rn()*34),b=zig(x,y,x+d,y+l,4,34),m=b[7];return[[x/829,P(b),1],[Math.min(1,x/829+.03),P(zig(m[0],m[1],m[0]+(rn()-.5)*70,m[1]+l*.5,3,18)),0]]});
const bolt=`<div class="g-bolt"><svg viewBox="-6 -10 841 250" role="img" aria-label="829km 번개와 짧은 거리들을 같은 비율로 놓은 그림"><path class="bl0" pathLength="1" d="${P(main)}"/><path class="bl" pathLength="1" d="${P(main)}"/>${br.map(([a,d,w])=>`<path class="bb${w?'':' s'}" data-at="${a.toFixed(3)}" d="${d}"/>`).join('')}</svg><div class="km">${[[16,'보통 번개','16km 아래'],[325,'서울에서 부산','약 325km'],[829,'2017년 이 번개','829km']].map(([v,n,t])=>`<p style="--w:${pc(v/829)}" data-at="${(v/829).toFixed(3)}"><i></i><span>${n}</span><b>${t}</b></p>`).join('')}</div></div>`;
// 기압계: 1013 에서 860 까지를 240도 눈금에
const A=v=>-120+(1020-v)/(1020-860)*240,pt=(a,r)=>[200+r*Math.sin(a*Math.PI/180),200-r*Math.cos(a*Math.PI/180)].map(n=>n.toFixed(1)).join(' ');
const dial=`<div class="g-dial"><svg viewBox="0 0 400 330" role="img" aria-label="보통의 해수면 기압 1,013hPa에서 870hPa까지 내려간 기압계">${Array.from({length:17},(_,i)=>1020-i*10).map(v=>`<path class="tk0${v%50?'':' m'}" d="M${pt(A(v),v%50?168:160)}L${pt(A(v),178)}"/>`).join('')}<path class="da" pathLength="1" d="M${pt(A(1013),190)}A190 190 0 1 1 ${pt(A(870),190)}"/><g class="nd0" style="--a0:${A(1013).toFixed(2)}deg;--a1:${A(870).toFixed(2)}deg"><path d="M200 200L197 70L200 52L203 70Z"/><circle cx="200" cy="200" r="7"/></g>${[1000,950,900].map(v=>`<text x="${pt(A(v),142).split(' ')[0]}" y="${+pt(A(v),142).split(' ')[1]+5}">${v===1000?'1,000':v}</text>`).join('')}</svg></div>`;
const track=`<div class="g-track"><p class="ck"><small>오후</small> <b data-clock>4:30</b><small>쯤</small></p><div class="tw0"><svg class="fnl" viewBox="0 0 60 84" aria-hidden="true"><path d="M4 8C18 2 44 2 56 8M9 20C22 14 40 15 50 20M15 32C25 27 38 28 45 33M20 44C27 40 36 41 41 45M25 56C30 53 34 54 37 57M28 68C30 66 33 67 34 69"/></svg></div><div class="ln"><i></i></div><div class="sts"><span>미주리</span><span>일리노이</span><span>인디애나</span></div><p class="av"><i style="--w:${pc(5.6/352)}"></i>토네이도의 평균 이동 거리 약 5.6km를 같은 비율로 놓으면 이만큼입니다.</p></div>`;
export const SCENES=[
 {k:'hot',n:'더위',i:'hot',doc:'death-valley-1913',from:0,to:56.7,dp:1,u:'도',what:'공식으로 인정된 가장 높은 기온',where:'미국 데스밸리, 1913년 7월 10일',say:'온도계 눈금은 화씨 135도까지였고 일지에는 134도가 적혔습니다. 섭씨로 56.7도입니다. 정말 그만큼 더웠는지는 지금도 다툽니다.',
  g:column(100,56.7,[[42.5,'한국, 양산 2026년','42.5도','l'],[56.7,'데스밸리의 공기','56.7도'],[93.9,'데스밸리의 땅바닥, 1972년','93.9도','far']],1),
  need:['56.7','134','135','93.9','1972'],more:[['yangsan-hottest-day','42.5도까지 오른 양산',['42.5']]]},
 {k:'cold',n:'추위',i:'cold',doc:'vostok-1983',from:0,to:-89.2,dp:1,u:'도',what:'땅 위에서 온도계로 잰 가장 낮은 기온',where:'남극 보스토크 기지, 1983년 7월 21일',say:'이 기지에서는 영하 70도 아래로 내려가면 10분 넘게 밖에 있을 수 없습니다. 마스크 없이 한 번만 들이마셔도 동상을 입을 수 있습니다.',
  g:column(105,89.2,[[32.6,'한국, 양평 1981년','−32.6도','l'],[89.2,'보스토크의 공기','−89.2도'],[98,'위성이 본 남극의 눈 표면','약 −98도','far']],-1),
  need:['89.2','10분','98도'],more:[['yangpyeong-coldest-day','영하 32.6도까지 내려간 양평',['32.6']]]},
 {k:'rain',n:'비',i:'rain',doc:'mawsynram',from:0,to:26.47,dp:2,u:'m',what:'열두 달 동안 가장 많이 내린 비',where:'인도 체라푼지, 1860년 8월부터 1861년 7월까지',say:'기둥 다섯 개는 모두 같은 비율입니다. 강릉의 하루도, 군산의 한 시간도 저마다 한국에서 가장 많은 비였습니다.',
  g:rain,need:['26.47','2,493','11.87'],more:[['rusa-gangneung-870mm','강릉에 하루 870.5mm',['870.5']],['hourly-rain-record','군산에 한 시간 152.2mm',['152.2']]]},
 {k:'bolt',n:'번개',i:'bolt',doc:'megaflash',from:0,to:829,dp:0,u:'km',ms:7400,what:'가장 긴 번개',where:'미국 텍사스 동부에서 캔자스시티 부근까지, 2017년 10월 22일',say:'이 번개가 이어진 시간은 약 7.4초입니다. 화면 속 번개도 같은 7.4초 동안 달립니다.',
  g:bolt,need:['829','7.4초','16km'],more:[]},
 {k:'low',n:'태풍',i:'gauge',doc:'typhoon-tip-1979',from:1013,to:870,dp:0,u:'hPa',what:'바다 위에서 잰 가장 낮은 기압',where:'태풍 팁의 눈, 1979년 10월 12일',say:'보통의 해수면 기압은 약 1,013hPa입니다. 태풍의 눈 위에서는 쌓인 공기의 무게가 7분의 1쯤 사라진 셈입니다.',
  g:dial,need:['870','1,013','7분의 1'],more:[]},
 {k:'twist',n:'토네이도',i:'twist',doc:'tri-state-tornado-1925',from:0,to:352,dp:0,u:'km',ms:4200,pre:'약 ',what:'가장 멀리 간 토네이도',where:'미국 세 개 주, 1925년 3월 18일',say:'오후 1시쯤 미주리에서 시작해 일리노이를 지나 인디애나에서 사라졌습니다. 세 시간 반 동안 695명이 숨졌습니다.',
  g:track,need:['352','695','5.6km','4시 30분'],more:[]}];
const fmt=(v,d)=>(v<0?'−':'')+Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
// {docs, L, ico, has, fail, vid(k)} 를 받아 장면 묶음을 만든다. way: 'v' 위아래, 'h' 옆으로
export function theater({docs,L,ico,vid,fail},way){
 const l=SCENES.filter(s=>docs.has(s.doc));
 for(const s of l){const all=x=>JSON.stringify(docs.get(x));for(const t of s.need)if(!all(s.doc).includes(t))fail(`장면 ${s.k}: 「${t}」가 문서 ${s.doc} 에 없음`);for(const[d,,q]of s.more)if(docs.has(d))for(const t of q)if(!all(d).includes(t))fail(`장면 ${s.k}: 「${t}」가 문서 ${d} 에 없음`)}
 return`<div class="scs ${way}"><nav class="scn" aria-label="기록 장면">${l.map(s=>`<a href="#rec-${s.k}">${ico(s.i)}${s.n}</a>`).join('')}</nav><div class="scl">${l.map(s=>{const d=docs.get(s.doc);return`<article class="sc sc-${s.k}" id="rec-${s.k}" data-k="${s.k}" data-from="${s.from}" data-to="${s.to}" data-dp="${s.dp}"${s.ms?` data-ms="${s.ms}"`:''}><div class="scf"><img class="sbg" src="img/${d.img}-1600.webp" srcset="img/${d.img}-800.webp 800w, img/${d.img}-1600.webp 1600w" sizes="100vw" width="1600" height="1200" alt="${e(d.alt)}" loading="lazy" decoding="async"${vid(s.k)}><canvas aria-hidden="true"></canvas><div class="sct"><h3>${ico(s.i)}${s.n}</h3><p class="sn">${s.pre?`<small>${s.pre.trim()}</small>`:''}<b data-n>${fmt(s.to,s.dp)}</b><small>${s.u}</small></p><p class="sw">${e(s.what)}<span>${e(s.where)}</span></p><p class="ss">${e(s.say)}</p><p class="sl"><a href="${L(s.doc)}">${e(d.title)} 이야기</a>${s.more.filter(([x])=>docs.has(x)).map(([x,t])=>`<a href="${L(x)}">${e(t)}</a>`).join('')}</p></div><div class="scg">${s.g}</div><button class="agn" type="button" hidden>${ico('again')}다시 보기</button></div></article>`}).join('')}</div></div>`}
