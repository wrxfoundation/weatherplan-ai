// 「오늘, 그날의 날씨」: 날짜마다 그날 있었던 날씨 사건을 일력 한 장으로 보여 준다. 움직임은 thatday.js, 모양은 thatday.css
// 사건은 문서의 days 에서 온다. 새로 지어 쓰지 않고, 날짜가 확인되는 것만 싣는다:
//   1) 그 날짜가 문서의 글(앞글 · 정보 칸 · 본문)에 적혀 있거나  2) 아래 SEEN 처럼 출처에서 날짜를 눈으로 확인한 것
// 둘 다 아니면 조용히 빠진다. 새 글은 본문에 날짜가 적혀 있으면 저절로 실린다. 점검은 node tools/check-thatday.mjs
const clean=s=>s.replace(/\[\^\d+\]/g,'').replace(/\[\*([^\]]*)\]/g,' ($1) ').replace(/\[\[[^|\]]*\|([^\]]*)\]\]/g,'$1').replace(/\*\*/g,'');
export const plain=d=>[d.lead,...d.facts.map(f=>f.join(': ')),clean(d.body)].join('\n');
// 글에 적힌 날짜를 모두 찾는다. 「1월 4~10일」 「3월 30일~4월 2일」처럼 이어 적은 것도 푼다
export function mentions(s){const o=new Set,re=/(\d{1,2})월\s*(\d{1,2})(일)?(?:\s*(?:~|∼|–|-|·|,|에서|부터|과|와|이나|또는|\s)+\s*(?:(\d{1,2})월\s*)?(\d{1,2})일)?/g;let m;
 while(m=re.exec(s)){const a=+m[1],b=+m[2];if(!/일/.test(m[0])||a>12||b>31)continue;o.add(a+'-'+b);if(!m[5])continue;const c=+m[4]||a,e=+m[5];if(c===a)for(let k=b+1;k<=e&&k<32;k++)o.add(a+'-'+k);else o.add(c+'-'+e)}return o}
// 글에는 날짜가 없지만 글의 출처를 열어 날짜를 확인한 것(2027-01-02)
export const SEEN=new Set(`acid-rain 03-29,africa-toto 01-15,airship-italia-1928 05-24,amoc-2057 07-25,apple-map-2070 04-13,baikal-ice-zen 09-27,bergen-fronts 03-14,boogg-zurich 04-17,caspian-2100 04-10,celsius-1742 11-27,cloudless-1200ppm 02-25,diamond-rain 08-21,dune-arrakis 10-08,dyrenforth-1891 08-17,first-snow 11-28,first-tv-forecaster-1954 11-14,fitzroy 10-25,fridthorsson-1984 03-12,frost-quake 12-24,grace-darling-1838 11-24,haarp 08-11,hair-ice 07-22,heat-dome 06-29,hendrickson-observer 07-27,hurricane-catarina-2004 03-28,iceberg-a23a 03-31,jangma 06-25,keeling-curve 03-29,kingdom-cold-switch 01-25,koppen 09-25,korea-calendar-2100 12-23,korea-calendar-2100 12-29,lightning-2100 02-12,locust-cyclone-2018 05-25,louisa-lifeboat-1899 01-13,mad-max-sandstorm 08-11,michael-fish-1987 10-16,mild-days-2100 01-18,milankovitch 12-12,montroc-1999 07-17,mount-washington-cat 01-16,never-rains-california 02-11,odyssey-winds 07-17,okaeri-mone-forecast 10-14,okeechobee-1928 09-18,orbital-typhoon 11-12,oshin-frozen-river 02-13,pangea-ultima 09-25,peru-1925 03-23,pete-goss-1996 12-25,roanoke-drought 04-24,sea-turtle-sand 01-08,seondeok-eclipse 08-25,sleep-2099 05-20,snow-country 09-01,suwa-omiwatari 02-05,sydney-hobart-1998 12-27,tan-hill-inn-2021 11-29,ten-clouds 11-28,titan-methane-rain 03-17,tomato-hail-fraud 09-09,turbulence-2050 06-08,ulleung-udegi 01-20,urban-heat-island 11-28,uv-index-1992 05-27,walker-circulation 06-14,waves-across-pacific 10-19,weather-exile-2020 08-14,xynthia-2010 04-04,yangganjipung 04-05,yangganjipung 04-07`.split(','));
// 음력인지 양력인지 글만으로 알 수 없어 뺀 것. 글에서 달력을 밝히면 지운다
export const HOLD=new Set(['john-manjiro-1841 01-05','mun-sundeuk 01-18','mun-sundeuk 01-08','joseon-aurora 01-08','joseon-aurora 03-04']);
// 문서의 days 에는 없지만 글에 날짜와 함께 적혀 있는 일. 비어 있던 날을 채운다. [문서, 월-일, 해(기원전은 음수), 그날의 일, 글 밖에서 확인했으면 그 출처]
export const MORE=[
['i95-bread-2022','01-03',2022,'폭설로 버지니아의 고속도로 77km가 막히고 수백 대의 차가 밤을 새우다'],
['baigorri-1939','01-03',1939,'바이고리가 비를 선물하겠다고 약속한 날'],
['backwater-blues','02-17',1927,'베시 스미스가 물난리의 블루스를 녹음하다'],
['scott-1912','02-17',1912,'남극점에서 돌아오던 에드거 에번스가 숨을 거두다'],
['fog','02-20',2008,'얼어붙은 자유로의 안개 속에서 차 34대가 부딪치다'],
['salem-1692','02-29',1692,'세일럼에서 마녀로 지목된 이들에게 첫 체포 영장이 나오다',['버지니아대학교 세일럼 기록 보관소, 1692년 2월 29일 영장','https://salem.lib.virginia.edu/n125.html']],
['becquerel-cloudy-1896','03-02',1896,'베크렐이 어둠 속에서도 사진판에 자국이 남는다고 발표하다'],
['grapes-of-wrath-flood','03-02',1938,'로스앤젤레스 시내에 하루 149mm의 비가 내리다'],
['mozambique-2000','03-02',2000,'모잠비크 홍수로 10만 명이 지붕과 나무 위에 갇혀 있던 날'],
['equinox-egg','03-19',1945,'충칭의 달걀 세우기가 미국 잡지에 실리다'],
['chelyuskin-1934','04-02',1934,'얼음 캠프의 작은 비행기가 고쳐져 스스로 뭍으로 날아 나오다'],
['megaflash','04-29',2020,'미국 남부 하늘에 768km짜리 번개가 뻗다'],
['anne-frank-tree-2010','05-13',1944,'안네 프랑크가 꽃이 활짝 핀 마로니에를 일기에 적다'],
['greenhouse-effect','05-18',1859,'틴들이 기체가 열을 붙드는 일을 손에 넣었다고 일기에 적다'],
['trasimene-fog-217bc','06-21',-217,'호숫가의 짙은 안개 속에서 로마군이 한니발의 매복에 걸리다'],
['eternauta-snow','06-22',1918,'부에노스아이레스에 눈이 내리다. 다음 눈은 89년 뒤였다'],
['wegener-1930','07-30',1930,'그린란드 얼음 벌판 한가운데에 기지 아이스미테를 세우다'],
['washington-tornado-1814','08-24',1814,'영국군이 워싱턴을 점령하고 불을 지르다. 폭풍은 이튿날 왔다'],
['derna-2023','09-10',2023,'폭풍 다니엘이 리비아를 지나다. 이튿날 새벽 데르나의 댐이 무너졌다'],
['ladoga-ice-road-1941','10-06',1941,'포위된 레닌그라드에 이른 추위가 와서 기온이 영하로 떨어지다'],
['edmund-fitzgerald-1975','11-09',1975,'에드먼드 피츠제럴드호가 마지막 항해를 떠나다'],
['ladoga-ice-road-1941','11-17',1941,'병사들이 서로를 밧줄로 묶고 언 라도가 호수를 건너다'],
['poon-lim-1942','11-23',1942,'대서양에서 배가 가라앉고 선원 푼림 혼자 살아남다'],
['eagle-claw-dust-1980','04-25',1980,'먼지벽을 지난 헬기가 이란 사막에서 수송기와 부딪치다']];
// 문서의 days 에 해가 비어 있거나 옛 해라 따로 적어 주는 것
const YEAR={'georgics-dim-sun 03-15':-44},LABEL={};
const SOFT=/연구|논문|학술지|발표|태어|전망|개봉|방영|출간|공개|불리다|실리다|무렵|예고|판결|특허|보도|기후$|지도$/; // 그날 하늘에서 벌어진 일이 따로 있으면 뒤로 미룬다
export function events(docs){const out=[],drop=[],seen=new Map;
 const put=(d,md,y,t,src)=>{const k=d.slug+' '+md;if(seen.has(k)&&seen.get(k).has(t))return;(seen.get(k)||seen.set(k,new Set).get(k)).add(t);out.push({s:d.slug,md,y:YEAR[k]??(y||0),t:LABEL[k]||t,soft:SOFT.test(t)?1:0,src})};
 for(const d of docs.values()){let M;for(const[md,y,t]of d.days){const k=d.slug+' '+md;if(MORE.some(x=>x[0]===d.slug&&x[1]===md))continue;
   if(HOLD.has(k)){drop.push([k,t,'달력']);continue}
   M??=mentions(plain(d));if(!M.has(md.split('-').map(Number).join('-'))&&!SEEN.has(k)){drop.push([k,t,'날짜']);continue}put(d,md,y,t)}}
 for(const[s,md,y,t,src]of MORE)if(docs.has(s))put(docs.get(s),md,y,t,src);
 out.sort((a,b)=>a.md.localeCompare(b.md)||(a.y||9999)-(b.y||9999)||a.s.localeCompare(b.s));return{out,drop}}
export const ML=[31,29,31,30,31,30,31,31,30,31,30,31],W2=x=>String(x).padStart(2,'0');
export const thatFiles=['thatday.js','thatday.css'];
// 쪽이 쓰는 자료 파일(thatday-data.js): 날마다의 사건과, 거기에 나오는 문서의 앞글 · 곳
export function thatData(docs){const{out}=events(docs),d={},p={};for(const e of out){(d[e.md]??=[]).push(e.src?[e.y,e.s,e.t,e.soft,e.src]:[e.y,e.s,e.t,e.soft]);const x=docs.get(e.s);p[e.s]??=[x.lead,x.place||'']}
 return'window.WWTD='+JSON.stringify({d,p}).replace(/</g,'\\u003c')+';\n'}
export function thatPage({L,ico,esc,docs}){
 const{out}=events(docs),by={};for(const e of out)(by[e.md]??=[]).push(e);const full=Object.keys(by).length,none=366-full;
 const yr=y=>y?(y<0?`기원전 ${-y}년`:y+'년'):'해마다';
 const cell=(m,d)=>{const k=W2(m)+'-'+W2(d),l=by[k]||[],n=l.length;return`<a href="?day=${k}" data-k="${k}" class="n${n>5?4:n>3?3:n>1?2:n}" style="--m:${m};--d:${d}" aria-label="${m}월 ${d}일, ${n?n+'가지':'비어 있음'}"></a>`};
 return{here:'that-day',url:'that-day',title:'오늘, 그날의 날씨 | 날씨위키',og:'hero-og.jpg',
 desc:`오늘과 같은 날짜에 하늘에서는 무슨 일이 있었을까요. 일력을 한 장씩 넘기며 날씨 사건 ${out.length.toLocaleString('ko-KR')}가지를 만납니다.`,
 js:'<script src="thatday-data.js"></script><script src="thatday.js"></script>',
 body:`<link rel="stylesheet" href="thatday.css"><div class="wrap td" id="td">
<header class="td-h"><h1>오늘, 그날의 날씨</h1><p>오늘과 같은 날짜에 하늘에서는 무슨 일이 있었을까요. 일력을 한 장 넘겨 보세요.</p></header>
<noscript><p class="td-no">일력을 넘기려면 자바스크립트를 켜 주세요. 날짜마다의 사건은 <a href="${L('calendar')}">날씨 달력</a>에서 그냥도 볼 수 있습니다.</p></noscript>
<div class="td-g" hidden>
<div class="td-c"><div class="td-w"><div class="td-l" aria-hidden="true"><p class="td-m"></p><p class="td-d"></p><p class="td-k"></p><p class="td-u"></p></div></div>
<div class="td-n"><button type="button" class="btn line" data-go="-1" aria-label="하루 전">${ico('next','fl')}<span>하루 전</span></button><button type="button" class="btn line" data-go="1" aria-label="하루 뒤"><span>하루 뒤</span>${ico('next')}</button></div>
<form class="td-f"><span id="tdfl">다른 날 펴기</span><div role="group" aria-labelledby="tdfl"><select id="tdm" aria-label="월">${ML.map((_,i)=>`<option value="${i+1}">${i+1}월</option>`).join('')}</select><select id="tdd" aria-label="일">${Array.from({length:31},(_,i)=>`<option value="${i+1}">${i+1}일</option>`).join('')}</select></div><button type="button" class="td-t" hidden>오늘로 돌아가기</button></form></div>
<article class="td-s" aria-live="polite"><a class="td-p" tabindex="-1" aria-hidden="true"><img alt="" width="1600" height="1200" decoding="async"></a>
<div class="td-x"><p class="td-y"></p><h2 tabindex="-1"></h2><p class="td-r"></p><p class="td-o"></p><div class="td-a"></div></div></article>
</div>
<section class="td-e" hidden><h2></h2><ol></ol></section>
<section class="td-i" id="year"><h2>한 해를 한눈에</h2><p>칸 하나가 하루입니다. 짙을수록 이야기가 많고, 빈 칸 ${none}개는 아직 글이 없는 날입니다.</p>
<div class="td-q"><div class="td-z">${ML.map((_,i)=>`<b style="--m:${i+1}">${i+1}월</b>`).join('')}${[1,5,10,15,20,25,30].map(d=>`<i style="--d:${d}">${d}</i>`).join('')}${ML.map((n,i)=>Array.from({length:n},(_,k)=>cell(i+1,k+1)).join('')).join('')}</div><p class="td-v" aria-hidden="true"></p></div></section>
<section class="td-b"><h2>날짜를 고른 법</h2><p>날씨위키의 글 가운데 날짜가 확인되는 일만 모았습니다. 글에 적힌 날짜를 쓰고, 글에 없으면 글의 출처를 열어 확인했습니다. 음력인지 양력인지 알 수 없는 것과 확인하지 못한 것은 싣지 않았습니다.</p><p>날짜는 일이 벌어진 곳의 날짜입니다. 며칠 이어진 일은 시작한 날이나 가장 크게 번진 날에 놓았습니다. 아주 옛날 일은 쓰던 달력이 달라 지금 달력과 며칠 어긋날 수 있습니다. 하루에 여러 일이 있으면 해마다 다른 이야기가 먼저 나옵니다.</p><p><a href="${L('calendar')}">날씨 달력</a>에서는 한 달 치를 이어서 볼 수 있습니다.</p></section></div>`}}
