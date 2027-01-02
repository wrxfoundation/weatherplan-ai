// 「날씨와 돈」: 날씨 금융(#finance) · 기후공시(#disclosure) · 탄소배출권(#carbon)
// 숫자는 모두 SRC 의 쪽을 열어 읽고 적었다. 문장 속 {열쇠} 가 출처 번호가 된다. 제도(RULES)와 배출권 값(KPRICE)은 자주 바뀌니 고칠 때 READ 도 다시 적는다
// 파는 곳의 이름은 적지 않는다. 사라고 권하는 말로 읽히지 않게 한다
import {barRows} from './markup.mjs';
const READ='2026년 12월 28일';
const SRC={
 kth:['스톡홀름 왕립공과대학: 날씨 파생상품의 값 매기기 (PDF)','https://www.math.kth.se/matstat/fofu/reports/weather.pdf'],
 wbwd:['세계은행: 지수형 날씨 파생상품 안내 (2015, PDF)','https://thedocs.worldbank.org/en/doc/414271507314973952-0340022017/original/productnoteindexbasedweatherderivative2015.pdf'],
 era:['ERA5 재분석 자료(Open-Meteo): 서울의 날마다 기온','https://open-meteo.com/en/docs/historical-weather-api'],
 idx:['세계일보: 지수형 기후보험이 늘어난다 (2026년 10월 18일)','https://www.segye.com/newsView/20261018512400'],
 gg:['농민신문: 경기 기후보험 온열질환 진단비 (2026년 10월 26일)','https://www.nongmin.com/article/20261026500124'],
 cat:['세계은행: 멜리사로 자메이카 재해채권 100% 지급 (2025년 11월 7일)','https://www.worldbank.org/en/news/press-release/2025/11/07/hurricane-melissa-triggers-100-payout-of-150-million-world-bank-catastrophe-bond-for-jamaica'],
 anj:['프랑스 도박규제청: 예측시장 접속 차단 (2026년 7월 16일)','https://anj.fr/promotion-dune-offre-de-jeux-dargent-illegale-blocage-du-site-polymarket'],
 s2:['국제회계기준재단: 기후 관련 공시 기준 S2','https://www.ifrs.org/issued-standards/ifrs-sustainability-standards-navigator/ifrs-s2-climate-related-disclosures/'],
 issb:['국제지속가능성기준위원회: 나라별 채택 상황 (2026년 11월, PDF)','https://www.ifrs.org/content/dam/ifrs/meetings/2026/november/gpf/ap1b-issb-update.pdf'],
 epa:['미국 환경보호청: 스코프 1 · 2 · 3 온실가스 셈하기','https://www.epa.gov/climateleadership/scopes-1-2-and-3-emissions-inventorying-and-guidance'],
 kr7:['파이낸셜뉴스: 지속가능성 공시 최종안 (2026년 7월 8일)','https://www.fnnews.com/news/202607081822040947'],
 kr12:['법률신문: 공시 의무화 법안 정무위 소위 통과 (2026년 12월)','https://www.lawtimes.co.kr/news/articleView.html?idxno=230873'],
 au:['국제회계기준재단: 호주의 지속가능성 공시 (PDF)','https://www.ifrs.org/content/dam/ifrs/publications/sustainability-jurisdictions/pdf-profiles/australia-ifrs-profile.pdf'],
 ca:['미국 법률 해설: 캘리포니아 기후공시법 항소심 (2026년 12월)','https://www.davispolk.com/insights/client-update/sb-253-261-update-climate-risk-and-scope-3-reporting-hold-carb-offers-relief'],
 sec:['미국 기후공시 규칙 모음 (2026)','https://sustainabilityreportingstandards.com/us-climate-disclosure-rules'],
 jp:['일본 공시 내각부령 개정 풀이 (2026)','https://www.deloitte.com/jp/ja/services/audit-assurance/perspectives/corporate-disclosure-ordinance-revision-japan.html'],
 uk:['영국 금융감독청: 정책 발표 PS26/19 (2026년 9월 30일, PDF)','https://www.fca.org.uk/publication/policy/ps26-19.pdf'],
 eu:['유럽연합 지속가능성 간소화 지침 풀이 (2026)','https://www.lw.com/en/insights/eu-sustainability-omnibus-published-in-the-official-journal'],
 wb:['세계은행: 탄소에 값을 매기는 나라들 (2026년 5월 19일)','https://www.worldbank.org/en/news/press-release/2026/05/19/direct-carbon-pricing-covers-nearly-one-third-of-global-emissions'],
 ieu:['국제탄소행동파트너십: 유럽연합 배출권거래제','https://icapcarbonaction.com/en/ets/eu-emissions-trading-system-eu-ets'],
 iuk:['국제탄소행동파트너십: 영국 배출권거래제','https://icapcarbonaction.com/en/ets/uk-emissions-trading-scheme'],
 icn:['국제탄소행동파트너십: 중국 전국 배출권거래제','https://icapcarbonaction.com/en/ets/china-national-ets'],
 ikr:['국제탄소행동파트너십: 우리나라 배출권거래제','https://icapcarbonaction.com/en/ets/korea-emissions-trading-system-k-ets'],
 k4:['리걸타임즈: 제4차 배출권 할당계획 (2025)','https://www.legaltimes.co.kr/news/articleView.html?idxno=93221'],
 kp:['머니투데이: 1년 새 3배 오른 배출권 값 (2026년 9월 25일)','https://supple.kr/news/cmug9eqja006qahzac8lmbqjn'],
 kp12:['월간수소경제: 배출권 값과 시장안정화예비분 (2026년 12월)','https://www.h2news.kr/news/articleView.html?idxno=14436']};
// 서울의 겨울(12월 1일~2월 끝)마다 난방도일. 날마다 (18도 − 그날 평균기온)을 더했고, 평균기온은 src/birth/seoul.js 의 최고와 최저의 가운데다. [1~2월이 든 해, 도일]
const HDD=[[1996,1853],[1997,1761],[1998,1637],[1999,1645],[2000,1822],[2001,1954],[2002,1686],[2003,1726],[2004,1724],[2005,1777],[2006,1827],[2007,1567],[2008,1745],[2009,1659],[2010,1885],[2011,1918],[2012,1858],[2013,2054],[2014,1668],[2015,1768],[2016,1724],[2017,1677],[2018,1898],[2019,1721],[2020,1576],[2021,1747],[2022,1763],[2023,1808],[2024,1622],[2025,1749]],LO=1500,HI=2100,K0=1750;
// [이름, 아이콘, 무엇을 보고 돈이 오가나, 누가 쓰나, 실제로 있었던 일, 이을 문서]
const KINDS=[
 ['도일 선물','cold','하루 평균기온이 18도에서 얼마나 벗어났는지 날마다 더한 값','난방 연료나 전기를 파는 회사','1997년 미국에서 첫 날씨 계약이 나왔고, 그 겨울 센 엘니뇨가 시장을 키웠습니다. 1999년 9월에는 시카고의 거래소에 올랐습니다.{kth}','el-nino'],
 ['지수형 보험','rain','비의 양이나 기온이 미리 정한 값에 닿았는지','농부, 시장 상인, 바깥에서 일하는 사람','피해를 일일이 따지지 않고 날씨 값만 봅니다. 그래서 빨리 나오지만, 피해를 입고도 값이 모자라면 받지 못합니다.{idx}','thales-olive-press'],
 ['재해채권','storm','허리케인의 중심기압과 지나간 자리','큰 재해에 대비하는 나라와 보험 회사','2025년 허리케인 멜리사가 닥친 자메이카는 채권 1억 5천만 달러를 모두 받았습니다.{cat}','cat-bond-jamaica'],
 ['예측시장','bars','내일 어느 도시의 최고기온 같은 물음의 답','맞히는 데 돈을 거는 사람','보험보다 내기에 가깝습니다. 프랑스는 2026년 7월 한 예측시장을 허가받지 않은 도박으로 보고 접속을 막았습니다.{anj}','paris-thermometer-2026']];
const HERE=[
 ['전통시장 날씨보험','하루 비가 10~80mm를 넘거나 낮 기온이 33~38도를 넘는 것처럼 정한 값에 닿으면 정해진 돈이 나옵니다. 비는 하루 최대 5만 원입니다. 시장의 가게 셋에 하나 넘게 함께 들어야 합니다.','idx'],
 ['제주 폭염 휴업보험','2026년 7월 말 시작했습니다. 오후 1시 전에 폭염경보가 내려 공공 공사가 멈추면 일용직 노동자에게 시간당 1만 7,210원을 네 시간까지 채워 줍니다.','idx'],
 ['경기 기후보험','도민이면 저절로 들어 있습니다. 2026년 10월 21일까지 온열질환 진단비가 1,472건 나갔습니다. 2025년 한 해는 655건이었습니다.','gg']];
// [시작하는 해, 나라, 상태, 누가, 지금, 출처]
const RULES=[
 ['2025','호주','on','매출 5억 호주달러, 자산 10억 호주달러, 직원 500명 가운데 둘을 채우는 회사부터','2025년에 시작하는 회계연도부터 적어 냅니다. 스코프 3은 둘째 해부터입니다.','au'],
 ['2026','미국 캘리포니아','half','캘리포니아에서 장사하는 큰 회사','스코프 1과 스코프 2는 그대로 시행됩니다. 스코프 3과 기후 위험 보고는 11월 9일 항소법원이 멈춰 세웠습니다.{ca} 나라 전체의 규칙은 시행된 적이 없고, 2026년 5월 폐지가 제안됐습니다.{sec}',''],
 ['2027','일본','set','도쿄 프라임 시장에서 시가총액 평균이 3조 엔 이상인 회사','2027년 3월 31일 뒤에 끝나는 회계연도부터입니다. 1조 엔 이상은 한 해 뒤에 뒤따릅니다.','jp'],
 ['2027','영국','set','런던에 상장한 회사','2027년에 시작하는 회계연도부터이고 첫 보고는 2028년입니다. 지키거나, 못 지키는 까닭을 밝히는 방식입니다.','uk'],
 ['2027','유럽연합','set','직원 1,000명과 매출 4억 5천만 유로를 모두 넘는 회사','2026년 3월 대상을 크게 줄였습니다. 나라마다 2027년 3월 19일까지 자기 법에 옮겨야 합니다.','eu'],
 ['2028','우리나라','plan','자산 10조 원 이상 코스피 회사 107곳쯤. 2029년에는 5조 원 이상으로','아직 법이 아닙니다. 2026년 12월 8일 국회 정무위원회 소위원회를 지났고, 전체회의와 법사위, 본회의가 남았습니다.{kr12}','kr7']];
const ST={on:'시행 중',half:'일부만 시행',set:'시작이 정해짐',plan:'추진 중'};
const SCOPES=[['1','우리 굴뚝','회사가 가진 보일러, 화로, 차에서 바로 나오는 온실가스','house'],['2','사 온 전기','사서 쓴 전기와 열을 만들 때 나온 온실가스','bolt'],['3','앞뒤로 이어진 남의 몫','재료를 대는 회사부터 물건을 쓰고 버리는 때까지 이어지는 온실가스','link']];
const PRICE=[['유럽연합',84.01,'ieu'],['영국',66.28,'iuk'],['중국',9.85,'icn'],['우리나라',6.6,'ikr']],SHARE=[[2026,15],[2027,20],[2028,30],[2029,40],[2030,50]];
const KPRICE=[['2019년','4만 원대','제도 초기에 올랐다가 공짜로 나눠 준 배출권이 쌓이며 떨어졌습니다.','kp'],['2025년 상반기','8천~1만 원대','2026년 연말 값의 3분의 1 안팎이었습니다.','kp'],['2026년 6월','2만 원 넘음','연초 1만 원 초반에서 꾸준히 올랐습니다.','kp'],['2026년 12월 23일','3만 2,400원','2026년 몫 배출권의 마감 값입니다.','kp12']];
export function money({L,ico,esc,docs,has}){
 const no=[],ref=ks=>`{${ks}}`,num=h=>h.replace(/\{([a-z0-9,]+)\}/g,(m,ks)=>`<sup>${ks.split(',').map(k=>{if(!SRC[k])throw Error('money: 없는 출처 '+k);let i=no.indexOf(k);if(i<0)i=no.push(k)-1;return`<a href="#s${i+1}" aria-label="출처 ${i+1}">${i+1}</a>`}).join(' ')}</sup>`),tx=esc;
 HDD.forEach(([y,v],i,l)=>{if(i&&y!==l[i-1][0]+1||v<LO||v>HI)throw Error('money: 난방도일 '+y)});
 const pic=(n,s,a,e='loading="lazy" ')=>`<img src="img/${n}-1600.webp" srcset="img/${n}-800.webp 800w, img/${n}-1600.webp 1600w" sizes="${s}" width="1600" height="1200" alt="${esc(a)}" ${e}decoding="async">`;
 const story=(...l)=>{l=l.filter(s=>docs.has(s));return l.length?`<ul class="mo-mst">${l.map(s=>{const d=docs.get(s);return`<li><a href="${L(s)}"><span class="p">${pic(d.img,'(max-width:640px) 38vw, 260px','')}</span><span class="t"><b>${esc(d.hook)}</b>${esc(d.title)}</span></a></li>`}).join('')}</ul>`:''};
 const link=(u,t,i)=>`<a class="mo-ml" href="${u}">${ico(i)}${esc(t)}</a>`,n=v=>v.toLocaleString('ko-KR'),at=v=>((v-LO)/(HI-LO)).toFixed(4);
 const bars=(cap,rows,cls='')=>`<figure class="bars vb vs ${cls}" style="--n:${rows.length}"><figcaption>${cap}</figcaption>${barRows(rows)}</figure>`;
 const won=HDD.filter(x=>x[1]<K0).length;
 const winter=`<div class="mo-mb" id="winter"><div class="mo-mbh"><h3>따뜻한 겨울이 걱정이라면</h3><p>난로 기름을 파는 가게는 겨울이 따뜻하면 손해를 봅니다. 그래서 이런 약속을 맺었다고 해 봅시다. 서울의 겨울이 약속한 선보다 따뜻하면, 모자란 난방도일 하나마다 10만 원을 받습니다. 지난 30번의 겨울에 이 약속이 있었다면 얼마를 받았을까요?</p></div>
<div class="mo-mbg"><figure class="mo-mhc" style="--k:${at(K0)}"><figcaption><span>서울 겨울의 난방도일${ref('era')}</span><span class="mo-lg"><i></i>돈을 받은 겨울</span></figcaption><div class="mo-mhp"><span class="mo-up">추운 겨울</span><span class="mo-dn">따뜻한 겨울</span><b class="mo-kl"><span>${n(K0)}</span></b><ol>${HDD.map(([y,v])=>`<li${v<K0?' class="on"':''} data-y="${y}" data-v="${v}" style="--h:${at(v)}"><i></i><s></s></li>`).join('')}</ol></div><div class="mo-mhx" aria-hidden="true">${HDD.map(([y])=>`<span>${y%5?'':y}</span>`).join('')}</div></figure>
<div class="mo-mhr"><div class="mo-mbt" role="group" aria-label="무엇이 걱정인지 고르기" hidden><button type="button" data-w="warm" aria-pressed="true">${ico('hot')}따뜻할까 걱정</button><button type="button" data-w="cold" aria-pressed="false">${ico('cold')}추울까 걱정</button></div>
<label class="mo-mrg" hidden><span>약속한 선 <output>${n(K0)}</output> 도일</span><input type="range" min="1550" max="2050" step="10" value="${K0}"></label>
<p class="mo-mbig"><b data-o="n">${won}</b>번<small>30번의 겨울 가운데 돈을 받은 때</small></p><p class="mo-say" aria-live="polite">약속한 선이 ${n(K0)}도일이면 30번 가운데 ${won}번 돈을 받습니다. 막대를 밀면 선이 바뀝니다. 자주 받는 선일수록 약속도 비쌉니다.</p></div></div>
<p class="fine">난방도일은 하루 평균기온이 18도보다 낮은 만큼을 날마다 더한 값입니다. 평균이 영하 2도인 날은 20이 쌓입니다. 겨울은 12월부터 2월까지이고, 연도는 1월이 든 해입니다. 값은 옛 날씨를 컴퓨터로 되살린 자료라 관측소의 기록보다 조금 춥게 나옵니다. 10만 원은 셈을 보이려고 정한 돈입니다.</p>
<details class="mo-mdt"><summary>겨울마다의 값 보기</summary><ul>${HDD.map(([y,v])=>`<li><span>${y}년</span>${n(v)}</li>`).join('')}</ul></details></div>`;
 const kinds=`<div class="mo-mk4">${KINDS.map(([t,i,w,who,p,d])=>`<article><h3>${ico(i)}${t}</h3><dl><div><dt>보는 것</dt><dd>${esc(w)}</dd></div><div><dt>쓰는 사람</dt><dd>${esc(who)}</dd></div></dl><p>${tx(p)}</p>${docs.has(d)?link(L(d),docs.get(d).title,'doc'):''}</article>`).join('')}</div>`;
 const here=`<h3 class="mo-mh3">우리 곁의 날씨보험</h3><div class="mo-mk3">${HERE.map(([t,p,s])=>`<div><h4>${t}</h4><p>${esc(p)}${ref(s)}</p></div>`).join('')}</div>`;
 const rules=`<ol class="mo-mrl">${RULES.map(([y,c,s,who,now,src])=>`<li class="${s}"><span class="y">${y}<small>년</small></span><div><h3>${c}<span>${ST[s]}</span></h3><p class="w">${esc(who)}${src?ref(src):''}</p><p>${tx(now)}</p></div></li>`).join('')}</ol>`;
 const scopes=`<h3 class="mo-mh3">온실가스는 세 겹으로 셉니다</h3><div class="mo-mk3 mo-sc">${SCOPES.map(([k,t,p,i])=>`<div><h4>${ico(i)}<span>스코프 ${k}</span></h4><b>${t}</b><p>${p}${k==='3'?ref('kr7'):ref('epa')}</p></div>`).join('')}</div>`;
 const plant=(k,t,s)=>`<div class="mo-mpl" data-p="${k}"><h4>${t}<small>${s}</small></h4><div class="mo-pb"><i class="mo-em"></i><i class="mo-ct"></i><u></u></div><p></p></div>`;
 const trade=`<div class="mo-mb" id="trade"><div class="mo-mbh"><h3>두 공장이 100톤씩 내뿜고 있습니다</h3><p>나라가 둘을 합친 양에 뚜껑을 씌웁니다. 배출권은 똑같이 나눠 줍니다. 막대를 밀어 뚜껑을 낮춰 보세요. 누가 줄이고 누가 사게 될까요?</p></div>
<div class="mo-mbg mo-tr"><div class="mo-mtl">${plant('a','새 공장','줄이기 쉬움')}${plant('b','낡은 공장','줄이기 어려움')}<p class="mo-lg"><span><i class="mo-em"></i>내뿜는 양</span><span><i class="mo-ct"></i>줄인 양</span><span><u></u>나눠 받은 배출권</span></p></div>
<div class="mo-mhr"><label class="mo-mrg" hidden><span>둘이 합쳐 <output>160</output>톤까지</span><input type="range" min="100" max="200" step="4" value="160"></label>
<p class="mo-mbig"><b data-o="p">3만 2,000</b>원<small>배출권 1톤의 값</small></p><dl class="mo-mcs"><div><dt>똑같이 줄이면</dt><dd data-o="e">100만 원</dd></div><div><dt>사고팔면</dt><dd data-o="t">64만 원</dd></div></dl><p class="mo-say" aria-live="polite">뚜껑이 160톤이면 새 공장이 32톤, 낡은 공장이 8톤을 줄입니다. 새 공장은 남은 배출권 12톤을 낡은 공장에 팝니다. 줄어든 양은 같은데 드는 돈은 덜합니다.</p></div></div>
<p class="fine">셈을 보이려고 꾸민 공장입니다. 새 공장은 1톤을 더 줄일 때마다 드는 돈이 1천 원씩, 낡은 공장은 4천 원씩 오른다고 놓았습니다. 뚜껑을 덜 조이면 배출권 값은 거의 0원이 되고, 줄일 까닭도 사라집니다.</p></div>`;
 const flow=`<h3 class="mo-mh3">우리나라 배출권 값은 한 해 반 사이 세 배 넘게 뛰었습니다</h3><ol class="mo-mfl">${KPRICE.map(([y,v,p,s])=>`<li><span>${y}</span><b>${v}</b><p>${p}${ref(s)}</p></li>`).join('')}</ol>`;
 const ind=has('industry.mjs'),law=has('laws.mjs'),co=has('companies.mjs');
 const body=num(`<link rel="stylesheet" href="money.css"><div class="wrap mny"><header class="mo-mq"><div><h1>날씨와 돈</h1><p>추위를 사고팔고, 기후 위험을 적어 내고, 탄소에 값을 매깁니다. 하늘이 장부에 적히는 세 가지 방법을 모았습니다.</p><nav class="mo-mnv" aria-label="이 쪽의 세 부분"><a href="#finance">${ico('scale')}<b>날씨 금융</b><small>추위와 비에 값을 매기는 법</small></a><a href="#disclosure">${ico('list')}<b>기후공시</b><small>기후 위험을 적어 내는 나라들</small></a><a href="#carbon">${ico('cloud')}<b>탄소배출권</b><small>내뿜을 권리를 사고파는 시장</small></a></nav></div><figure>${pic('money','(max-width:900px) 100vw, 560px','돌담 위에 놓인 놋쇠 저울. 왼쪽 접시 위에는 비를 뿌리는 작은 구름이, 오른쪽 접시에는 금화가 놓였다. 뒤로 눈 덮인 마을과 푸른 밭, 굴뚝 두 개가 솟은 공장이 보인다','fetchpriority="high" ')}</figure></header>
<section class="mo-mse" id="finance"><h2>날씨에 값을 매기는 시장</h2><p class="mo-ld">비가 오면 소풍 장사가, 따뜻하면 난로 장사가 울상입니다. 날씨는 막을 수 없지만 손해는 나눌 수 있습니다. 정한 날씨가 오면 정한 돈을 주고받기로 미리 약속하는 것입니다.${ref('wbwd')}</p>
${winter}
<h3 class="mo-mh3">날씨를 사고파는 네 가지 방법</h3>${kinds}
${here}
${story('cat-bond-jamaica','paris-thermometer-2026')}</section>
<section class="mo-mse" id="disclosure"><h2>기후 위험을 적어 내는 나라들</h2><p class="mo-ld">회사가 해마다 내는 보고서에 날씨가 들어갑니다. 홍수와 폭염이 공장을 세울 위험, 그리고 세상이 탄소를 줄여 가면서 생길 위험을 함께 적습니다.${ref('s2')} 50곳 가까운 나라와 지역이 같은 국제 기준을 받아들이는 길에 있습니다.${ref('issb')}</p>
${rules}
<p class="fine">시작하는 해를 차례로 놓았습니다. 제도는 자주 바뀌고, 이 표는 ${READ}에 확인한 것입니다. 실제로 준비할 때는 그 나라 금융 당국의 원문을 보세요.</p>
${scopes}
<p class="mo-mnt">가장 큰 다툼거리는 스코프 3입니다. 우리나라의 안도 이 부분은 회사마다 3년을 미뤄 2031년에야 시작합니다.${ref('kr7')}</p></section>
<section class="mo-mse" id="carbon"><h2>탄소를 내뿜을 권리</h2><p class="mo-ld">탄소배출권은 온실가스 1톤을 내뿜을 수 있는 표입니다. 나라가 전체 양에 뚜껑을 씌우고 표를 나눠 주면, 남는 회사는 팔고 모자란 회사는 삽니다. 날씨를 사고파는 것이 아니라 날씨를 바꾸는 까닭에 값을 매기는 일입니다.</p>
${trade}
<dl class="mo-mfg"><div><dt>탄소에 값을 매기는 제도</dt><dd>87<small>개</small></dd></div><div><dt>세계 온실가스 가운데 값이 매겨진 몫</dt><dd>29<small>% 남짓</small></dd></div><div><dt>2025년에 걷힌 돈</dt><dd>1,070<small>억 달러</small></dd></div></dl><p class="fine">탄소세와 배출권거래제를 합친 수입니다.${ref('wb')}</p>
<div class="mo-mch">${bars('배출권 1톤의 값, 2025년 평균(달러)',PRICE.map(([k,v,s])=>({k:k+ref(s),v,t:(Math.round(v*10)/10).toFixed(1),n:''})))}${bars(`우리나라 발전소가 돈을 내고 사야 하는 배출권의 몫${ref('k4')}`,SHARE.map(([y,v])=>({k:String(y),v,t:v+'%',n:''})))}</div>
<p class="fine">왼쪽은 시장에서 사고판 값의 한 해 평균입니다. 오른쪽에서 발전소 말고 다른 업종은 2030년까지 15%이고, 수출이 많은 철강 같은 업종은 모두 공짜로 받습니다.${ref('k4')}</p>
${flow}
<p class="mo-mnt">우리나라에서는 아직 개인이 배출권을 바로 살 수 없습니다.${ref('kp')} 정부는 값이 정한 선을 벗어나면 배출권을 더 풀거나 거두는 장치를 준비하고 있습니다.${ref('kp12')}</p>
${story('acid-rain')}</section>
<div class="mo-mgo">${ind?link(L('industry')+'#money','날씨로 일하는 산업','gauge'):''}${law?link(L('laws'),'날씨 법령','scale'):''}${co?link(L('companies')+'#bear','세계의 날씨기업','pin'):''}${link(L('game'),'날씨와 경제 예측게임','bars')}</div>
<p class="mo-mwa">${ico('info')}<span>이 쪽은 제도와 구조를 풀이한 글입니다. 어떤 상품이나 내기도 권하지 않습니다.</span></p>
`);
 const unused=Object.keys(SRC).filter(k=>!no.includes(k));if(unused.length)throw Error('money: 부르지 않은 출처 '+unused.join(' '));
 return{here:'topics',url:'money',title:'날씨와 돈 | 날씨위키',og:'money-og.jpg',js:'<script src="money.js" defer></script>',desc:'추위에 값을 매기는 날씨 금융, 나라마다 다른 기후공시 의무화, 탄소배출권 시장을 손으로 움직여 보며 읽습니다.',
  body:body+`<section class="fine src"><h2>자료</h2><ol>${no.map((k,i)=>`<li id="s${i+1}"><a href="${esc(SRC[k][1])}">${esc(SRC[k][0])}</a></li>`).join('')}</ol><p>${READ}에 열어 읽었습니다. 그림은 상상도입니다.</p></section></div>`}}
