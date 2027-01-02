// 다른 몸으로 겪는 날씨(other-bodies): 같은 소나기를 여섯 몸(사람 · 꿀벌 · 모기 · 제비 · 청개구리 · 느티나무)이 되어 네 순간으로 겪는다.
// 숫자는 SRC 의 자료에서만 온다. {열쇠} 로 부른 출처가 SRC 에 없거나, SRC 에 있는데 부르지 않으면 빌드가 멈춘다.
// 방울의 무게는 공 모양 물의 부피, 떨어지는 빠르기는 아래 speed 의 식으로 셈한다(bodies.js 도 같은 식). 풍경과 몸은 힉스필드로 그린 그림(img/xb-*).
const SRC={
 drop:['미국기상학회 용어집, 빗방울','https://glossary.ametsoc.org/wiki/Raindrops'],
 fall:['빗방울의 크기와 떨어지는 빠르기 식 (아틀라스 외 1973의 식을 옮겨 적은 논문, 2017)','https://arxiv.org/pdf/1707.05225'],
 mit:['매사추세츠공과대학, 빗방울이 흙냄새를 퍼뜨리는 방법 (2015)','https://news.mit.edu/2015/rainfall-can-release-aerosols-0114'],
 wet:['미국 기상청, 젖은 옷과 체온','https://www.weather.gov/gjt/wwpw_co_day5'],
 rfid:['허쉬장 외, 비 오기 전날 더 오래 일하는 꿀벌 (2016)','https://bee.jxau.edu.cn/__local/9/A8/A4/6EABE0ADA0CF249EB63BC55625B_90B55316_5C2E4.pdf?e=.pdf'],
 hive:['꿀벌이 벌통을 나서는 수와 날씨 (2018)','https://link.springer.com/article/10.1007/s13592-018-0565-3'],
 push:['디커슨 외, 빗방울은 나는 곤충을 밀거나 부서진다 (2014)','https://hu.gatech.edu/Publications/Hu14-mosquito.pdf'],
 surf:['노 · 가리브, 물에 빠진 꿀벌의 헤엄 (2019)','https://pmc.ncbi.nlm.nih.gov/articles/PMC6900504'],
 warm:['물 긷는 꿀벌의 체온과 몸무게 (2010)','https://pmc.ncbi.nlm.nih.gov/articles/PMC2981874'],
 eye:['리고시 외, 꿀벌 눈의 해상도 (2017)','https://link.springer.com/article/10.1038/srep45972'],
 red:['노스캐롤라이나주립대, 벌이 보는 빛깔 (2024)','https://news.ncsu.edu/2024/07/wms-what-bees-see'],
 mosq:['디커슨 외, 모기가 빗방울에 맞고도 사는 까닭 (2012)','https://pmc.ncbi.nlm.nih.gov/articles/PMC3382494'],
 damp:['로르센 외, 모기의 습기 감각기 (2023)','https://pmc.ncbi.nlm.nih.gov/articles/PMC10023463'],
 cdc:['미국 질병통제예방센터, 집모기의 한살이','https://www.cdc.gov/mosquitoes/about/life-cycles/culex.html'],
 enc:['한국민족문화대백과사전, 제비','https://encykorea.aks.ac.kr/Article/E0051288'],
 alt:['드릴린 외, 제비 세 종이 나는 높이 (2018)','https://www.frontiersin.org/articles/10.3389/fevo.2018.00182'],
 press:['브루너 외, 새는 기압으로 폭풍을 알아챌까 (2013)','https://scholarworks.umt.edu/biosci_pubs/386'],
 hum:['오르테가히메네스 · 더들리, 빗속에서 나는 벌새 (2012)','https://pmc.ncbi.nlm.nih.gov/articles/PMC3427583'],
 shake:['오르테가히메네스 · 더들리, 날면서 물을 터는 벌새 (2012)','https://pmc.ncbi.nlm.nih.gov/articles/PMC3306655'],
 feed:['김상진 · 오홍식, 광주 제비의 번식행동 (2017)','https://koreascience.kr/article/JAKO201717234703461.pdf'],
 route:['서울신문, 밀양 제비가 겨울을 난 길 (2019)','https://www.twig24.com/news/local_gs/kynam_gs/2019/07/25/20190725500188'],
 radar:['코넬대, 레이더로 보는 새의 이동 (2018)','https://news.cornell.edu/node/299366'],
 call:['남하현 외, 청개구리의 비 울음 (2024)','https://accesson.kr/jecoenv/assets/pdf/47037/journal-48-4-536.pdf'],
 skin:['오구시 외, 청개구리 배 살갗의 물길 (2010)','https://cob.silverchair.com/jeb/article-pdf/213/2/288/1429943/288.pdf'],
 egg:['애리조나주립대, 떨림을 가려듣는 개구리 알 (2005년 실험)','https://embryo.asu.edu/pages/how-do-embryos-assess-risk-vibrational-cues-predator-induced-hatching-red-eyed-treefrogs-2005'],
 pond:['우요아 외, 비와 개구리의 한꺼번에 짝짓기 (2019)','https://pmc.ncbi.nlm.nih.gov/articles/PMC6639928'],
 hold:['미국 산림청, 숲이 머금는 비 (2004)','https://research.fs.usda.gov/treesearch/24791'],
 share:['오클라호마주립대, 나뭇잎이 가로채는 비 (2019)','https://open.library.okstate.edu/rainorshine/?p=261'],
 leaf:['코넬대, 비를 견디는 잎','https://news.cornell.edu/node/330036'],
 alarm:['룬드대, 물방울에 놀라는 식물 (2019)','https://www.eurekalert.org/news-releases/560832'],
 after:['자오 외, 일본 편백 숲의 젖은 잎과 광합성 (2024)','https://ir.xtbg.ac.cn/bitstream/353005/14265/1/Wet%20canopy%20photosynthesis%20in%20a%20temperate%20Japanese%20cypress%20forest.pdf']};

// ── 셈. d 는 방울의 지름(mm)
const mass=d=>Math.PI/6*d**3,speed=d=>9.65-10.3*Math.exp(-.6*d); // mg, m/s
const MAN=65e6;// 견줄 사람 65kg
const f1=x=>(Math.round(x*10)/10).toFixed(1),as=r=>{const g=r*MAN/1e3;return g>=1e6?f1(g/1e6)+'t':g>=1e3?Math.round(g/1e3)+'kg':Math.round(g/10)*10>0?Math.round(g/10)*10+'g':'1g도 안 됨'};
const times=r=>r>=10?Math.round(r)+'배':r>=1.05?f1(r)+'배':r>=.01?Math.round(r*100)+'%':r>=.0005?f1(r*100)+'%':'거의 0';

// ── 네 순간과 여섯 몸. m 몸무게(mg), len 몸길이(mm), H 화면 높이가 나타내는 길이(mm), slow 느리게 보이는 배수, f 그림에서 가운데에 둘 곳
const T=['비 오기 전','첫 방울','쏟아질 때','그친 뒤'];
const B=[
 {k:'human',n:'사람',s:'처마 밑에서 손을 내밂',mt:'몸무게 65kg으로 셈',m:MAN,w:250,H:330,slow:30,f:[.52,.46],
  a:'기와집 처마 밑 마루에서 내다본 여름 마당. 왼쪽에 코스모스, 가운데 연못, 오른쪽에 큰 느티나무가 있고 먼 산 위로 소나기구름이 솟음',
  t:[['구름을 보고 압니다','뭉게구름이 높이 솟고 산 쪽이 어두워집니다. 사람은 눈으로 보고, 예보로 듣고, 우산을 찾습니다. 이제 같은 마당에 있는 다른 몸으로 옮겨 가 보세요.'],
   ['코에 먼저 닿습니다','빗방울이 흙에 떨어지면 작은 공기 방울을 가두고, 이것이 샴페인 거품처럼 터지며 흙냄새를 공기 중에 퍼뜨립니다{mit}.'],
   ['톡, 그뿐입니다','지름 5mm의 굵은 방울도 무게는 65mg입니다. 65kg인 사람에게는 몸의 백만분의 1입니다. 초속 9m로 떨어지는데도{fall} 우리는 손바닥을 내밀어 비를 받습니다.'],
   ['젖은 옷이 남습니다','맞은 충격은 벌써 잊었습니다. 남는 것은 물입니다. 젖은 옷은 몸의 열을 훨씬 빨리 빼앗습니다{wet}.']],d:['petrichor','rain-run-or-walk']},
 {k:'bee',n:'꿀벌',s:'코스모스 사이를 낢',mt:'몸무게 100mg쯤{warm}',m:100,w:14,H:38,slow:400,f:[.5,.42],
  a:'꽃 높이에서 본 같은 마당. 분홍과 흰 코스모스가 얼굴만 하게 크고 연못과 느티나무는 멀리 작게 보임',
  t:[['해가 가리면 덜 나갑니다','벌통을 나서는 벌의 수는 거의 기온과 햇빛을 따라갑니다. 구름이 해를 가리면 줄어듭니다{hive}. 그런데 비 오기 전날에는 오히려 더 오래, 더 늦게까지 일했습니다{rfid}.'],
   ['방울이 부서집니다','모기를 밀어 떨어뜨리는 빗방울이 꿀벌쯤 되는 곤충에게는 부딪혀 산산이 튑니다. 몸에 실리는 힘도 그만큼 덜어집니다{push}.'],
   ['웅덩이가 더 무섭습니다','물에 빠지면 날개가 물낯에 붙어 떨어지지 않습니다. 벌은 그 날개를 저어 물결을 만들고, 그 힘으로 물가까지 갑니다. 버틸 수 있는 시간은 2분에서 5분입니다{surf}.'],
   ['빛을 따라 다시 나섭니다','구름이 걷히면 나서는 벌이 다시 늘어납니다{hive}. 날 때 가슴은 37도가 넘게 데워 두어야 합니다. 12도보다 추우면 잘 나가지 않습니다{warm}.']],d:['yellow-rain-1981','namib-fog-beetle']},
 {k:'mosquito',n:'모기',s:'연못가 풀숲을 낢',mt:'몸무게 2mg{mosq}',m:2,w:5.3,H:20,slow:1000,f:[.53,.44],
  a:'모기 높이에서 본 연못가. 풀줄기가 탑처럼 솟고 연잎이 땅처럼 넓으며 그 너머 마당은 옅게 번져 보임',
  t:[['더듬이로 물기를 찾습니다','더듬이에 습기를 느끼는 감각기가 있습니다. 피를 먹고 알을 밴 암컷은 이것으로 축축한 공기를 찾아가 알 낳을 물가를 고릅니다{damp}.'],
   ['자동차만 한 물이 떨어집니다','빗방울은 모기보다 2배에서 50배 무겁습니다. 세찬 비라면 가만히 떠 있는 모기가 25초에 한 번꼴로 맞습니다{mosq}.'],
   ['버티지 않아서 삽니다','방울은 부서지지 않고 모기를 안은 채 떨어집니다. 모기는 몸길이의 5배에서 20배쯤 함께 내려가다 옆으로 빠져나옵니다. 순간 가속은 중력의 100배에서 300배인데, 몸이 가벼워 실제로 받는 힘은 아주 작습니다{mosq}.'],
   ['세상에 물이 늘었습니다','고인 물은 알 낳을 자리입니다. 집모기는 알에서 어른이 되기까지 7일에서 10일이 걸립니다{cdc}.']],d:['cheoseo-mosquito','raindrop-shape']},
 {k:'swallow',n:'제비',s:'지붕 위 하늘을 낢',mt:'몸무게 15~20g{route}',m:18e3,w:214,H:400,slow:25,f:[.55,.5],
  a:'하늘에서 내려다본 같은 마을. 기와지붕과 동그란 연못, 느티나무, 바둑판 같은 논이 보이고 먼 산 아래로 빗줄기가 흐릿하게 내림',
  t:[['먹이를 따라 납니다','날벌레는 대부분 땅에서 몇 m 안에 있습니다. 미국에서 제비 여섯 마리에 기록계를 달았더니 하루 평균 34m 높이를 날았습니다{alt}. 참새의 한 친척은 실험실에서 기압을 낮추자 더 많이 먹었습니다{press}.'],
   ['한 방울은 가볍습니다','굵은 빗방울 하나가 제비 몸무게의 0.4%입니다. 문제는 깃털에 쌓이는 물입니다. 벌새는 세찬 비를 2초 맞자 몸무게의 3.9%만큼 물이 묻었습니다{hum}.'],
   ['날면서 몸을 텁니다','벌새는 날다가 머리와 몸을 재빨리 돌려 물을 떨칩니다{shake}. 제비로 잰 자료는 찾지 못했습니다. 차고 세찬 비바람이 이어지면 날벌레가 줄어 제비가 굶기도 합니다{alt}.'],
   ['다시 밥을 나릅니다','새끼가 있는 둥지에는 한 시간에 32번쯤 먹이가 들어갑니다{feed}. 여름이 끝나면 떠납니다. 밀양에서 기록계를 단 제비는 오키나와와 필리핀을 지나 수마트라까지 갔습니다{route}. 밤에 떠나는 철새들의 길은 비가 오면 아예 끊기기도 합니다{radar}.']],d:['swallow-low','pigeon-race-2021']},
 {k:'frog',n:'청개구리',s:'연잎 위에 앉음',mt:'몸무게 2.2g{call}',m:2200,w:33,H:84,slow:200,f:[.5,.88],g:1.35,
  a:'물낯 높이에서 본 연못. 넓은 연잎이 발밑에 펼쳐지고 오른쪽에 연꽃 봉오리, 건너편에 코스모스와 느티나무가 있음',
  t:[['먼저 소리를 냅니다','비가 오기 전이나 오는 동안, 낮에 나무나 덤불에서 짝을 부를 때와는 다른 소리를 냅니다. 이름도 비 울음입니다. 무슨 뜻인지는 아직 모릅니다{call}.'],
   ['살갗으로 마십니다','개구리는 대개 입으로 물을 마시지 않습니다. 배 아래쪽 살갗으로 빨아들입니다{skin}. 젖은 잎에 배를 붙이고 앉으면 그것이 물 마시기입니다.'],
   ['떨림을 가려듣습니다','굵은 방울 하나가 몸무게의 3%입니다. 중앙아메리카의 붉은눈청개구리는 알 속에서부터 빗방울의 떨림과 뱀의 떨림을 가려냅니다. 뱀일 때 훨씬 많이 서둘러 깨어납니다{egg}.'],
   ['잔치가 시작됩니다','남아메리카 기아나의 웅덩이에서는 앞선 48시간의 비가 여러 개구리가 한꺼번에 짝짓는 때를 가장 잘 알려 주었습니다{pond}. 같은 비가 누구에게는 피할 것이고 누구에게는 기다리던 것입니다.']],d:['cheonggaeguri','wood-frog-freeze']},
 {k:'tree',n:'느티나무',s:'잎 한 장에서 시작함',mt:'잎 길이 7cm쯤',m:0,w:80,H:104,slow:120,f:[.56,.5],
  a:'느티나무 가지 사이에서 내다본 같은 마당. 잎과 굵은 가지가 둘레를 감싸고 아래로 기와지붕과 연못, 논이 보임',
  t:[['마른 잎은 빈 그릇입니다','비는 땅보다 잎에 먼저 닿습니다. 미국 서부의 오래된 바늘잎 숲은 비를 평균 3.3mm까지 머금었고, 여름에는 4.1mm로 늘었습니다{hold}.'],
   ['볼링공이 떨어집니다','잎 한 장에게 빗방울은 사람에게 떨어진 볼링공 무게와 맞먹습니다. 잎이 내려갈 때 방울은 위로 늘어나고, 서로 엇갈려 움직이며 흔들림을 금세 재웁니다{leaf}.'],
   ['10분 만에 온몸이 바뀝니다','실험에서 잎에 물이 닿자 10분 안에 유전자 수천 개의 움직임이 달라졌습니다. 아픈 잎에서 튄 물방울이 병을 옮기므로 미리 막으려는 것이라고 연구진은 짐작합니다{alarm}.'],
   ['나무의 비는 늦게 그칩니다','구름이 걷힌 뒤에도 잎은 한동안 물을 떨굽니다. 잎 지는 숲은 내린 비의 20%에서 29%를 땅에 닿기 전에 가로챕니다{share}. 일본의 편백 숲은 비가 내릴 때보다 그친 뒤 아직 젖어 있는 동안에 이산화탄소를 더 많이 들이마셨습니다{after}.']],d:['trillion-trees','raindrop-shape']}];
export const IMGS=B.flatMap(b=>['xb-'+b.k,'xb-c-'+b.k]);

export function otherBodies({L,ico,esc,docs}){
 const no=[],cite=h=>h.replace(/([^\s>]*)\{([a-z0-9]+)\}([.,」]?)/g,(m,w,k,z)=>{if(!SRC[k])throw Error('bodies: 없는 출처 '+k);let i=no.indexOf(k);if(i<0)i=no.push(k)-1;return`<span class="nb">${w}<sup><a href="#xs${i+1}" aria-label="출처 ${i+1}">${i+1}</a></sup>${z}</span>`});
 const more=l=>{const d=l.map(s=>docs.get(s)).filter(Boolean);return d.length?`<p class="xb-more">${d.map(x=>`<a href="${L(x.slug)}">${esc(x.title)}</a>`).join('')}</p>`:''};
 const cut=(b,c='')=>`<img${c} src="img/xb-c-${b.k}.webp" alt="" decoding="async">`;
 const nav=`<nav class="xb-n" aria-label="몸 고르기">${B.map((b,i)=>`<a href="#${b.k}" data-b="${b.k}"${i?'':' aria-current="true"'}><i>${cut(b)}</i>${b.n}</a>`).join('')}</nav>`;
 const tabs=`<div class="xb-t" role="group" aria-label="소나기의 순간">${T.map((t,i)=>`<button type="button" data-t="${i}" aria-pressed="${!i}">${t}</button>`).join('')}</div>`;
 const dock=`<div class="xb-d"><div class="xb-s" role="group" aria-label="빗방울 지름">${[1,2,5].map(d=>`<button type="button" data-d="${d}" aria-pressed="${d===5}"><i style="--d:${d}"></i>${d}mm</button>`).join('')}</div><button type="button" class="xb-go" data-hit>빗방울 맞아 보기</button><button type="button" class="xb-e" data-eye aria-pressed="false" hidden>${ico('eye')}<span></span></button></div>`;
 const arts=B.map((b,i)=>`<article class="xb-a${i?'':' on'}" id="${b.k}" data-b="${b.k}"><img class="im" src="img/xb-${b.k}-800.webp" width="800" height="600" alt="${esc(b.a)}" loading="lazy" decoding="async"><div class="xb-h"><h2>${b.n}<small>${b.s}</small></h2><p>${cite(b.mt)}</p></div>${b.t.map(([h,p],j)=>`<section class="xb-q${j?'':' on'}" data-t="${j}"><p class="xb-w">${T[j]}</p><h3>${h}</h3><p>${cite(p)}</p></section>`).join('')}${more(b.d)}</article>`).join('\n');
 const cfg=B.map(b=>({k:b.k,n:b.n,m:b.m,w:b.w,H:b.H,slow:b.slow,f:b.f,g:b.g,a:b.a}));
 const D=5;
 const rows=['mosquito','bee','frog','swallow','human'].map(k=>{const b=B.find(x=>x.k===k),r=mass(D)/b.m;return`<li data-m="${b.m}"><div class="xb-p"><i style="--r:${(D/b.w).toFixed(4)}" data-l="${b.w}"></i>${cut(b)}</div><b>${b.n}</b><span data-x>${k==='human'?'몸의 100만분의 1':'몸무게의 '+times(r)}</span><span data-y>${k==='human'?'손바닥에 톡':'사람이라면 '+as(r)}</span></li>`}).join('');
 const base=`<div class="wrap xb-b"><section><h2>나란히 놓고 보면</h2><p>막대를 밀어 빗방울의 크기를 바꿔 보세요. 다섯 몸을 같은 너비로 맞추고, 방울은 그 몸에 견준 크기로 그렸습니다. ${cite('소나기구름에서는 지름이 5mm를 넘는 방울도 드물게 나옵니다{drop}.')}</p>
<div class="xb-r"><label for="xb-dia">빗방울 지름 <b data-dia>5.0mm</b></label><input id="xb-dia" type="range" min="0.5" max="6" step="0.1" value="5"><p data-sp>무게 65mg, 초속 ${f1(speed(5))}m로 떨어짐</p></div><ul class="xb-l">${rows}</ul></section>
<section><h2>같은 비, 네 순간</h2><div class="xb-x"><table><thead><tr><th scope="col">몸</th>${T.map(t=>`<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${B.map(b=>`<tr><th scope="row"><a href="#${b.k}" data-b="${b.k}">${b.n}</a></th>${b.t.map(([h],j)=>`<td data-h="${T[j]}">${h}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
<section><h2>아직 모르는 것</h2><ul class="xb-u"><li><b>꿀벌이 비를 맞는 순간</b><span>빗방울에 맞은 꿀벌의 몸이 얼마나 밀리는지 직접 잰 논문은 찾지 못했습니다. 방울이 부서진다는 것은 몸무게와 크기로 나눈 갈래이고, 살아 있는 곤충은 모기와 파리로 확인했습니다{push}.</span></li><li><b>제비의 물 털기</b><span>빗속에서 나는 힘과 몸을 터는 동작은 벌새로 쟀습니다. 제비도 같은지는 모릅니다.</span></li><li><b>청개구리의 비 울음</b><span>수컷에게 들려주면 짝 부르는 소리만큼 고개를 돌리고 움직이지만, 끝까지 다가온 수는 더 적었습니다{call}. 무엇을 알리는 소리인지는 남은 물음입니다.</span></li></ul></section>
<section class="xb-src"><h2>이 화면은 이렇게 만들었습니다</h2><p>풍경과 몸은 그린 것이고, 빗방울의 크기와 몸의 크기는 화면 속 자의 눈금에 맞췄습니다. 떨어지는 빠르기는 방울의 지름으로 셈한 값을 ${cite('썼습니다{fall}.')} 실제로는 눈에 보이지 않을 만큼 빨라서, 몸마다 다른 배수로 늦추었습니다. 방울의 수는 보기 좋게 늘렸습니다.</p>
<p>모기가 방울과 함께 떨어지는 빠르기는 논문의 식대로 두 무게의 비로 ${cite('셈했습니다{push}.')} 함께 붙어 있는 시간은 논문의 거리에 맞춘 어림입니다. ${cite('모기는 몸길이 3mm{mosq}, 청개구리는 3.1cm{call}, 제비는 17cm{enc}에 맞췄고,')} 꿀벌과 느티나무 잎, 손의 크기는 어림입니다.</p>
<p>「벌의 눈으로」는 한 점이 ${cite('1.9도{eye}')}인 눈과 ${cite('붉은빛을 보지 못하는 것{red}')}을 흉내 낸 그림입니다. 벌이 보는 자외선은 사람 눈에 보일 수 없어 넣지 못했습니다. 나무에는 눈이 없습니다. 「나무가 느끼는 대로」는 닿은 자리만 밝게 남긴 상상입니다.</p>
<ol>@SRC</ol><p class="xb-f">2027년 1월 2일에 확인했습니다. 몇몇 논문은 본문 일부만 읽었습니다.</p></section></div>`.replace(/<span>([^<]*\{[a-z]+\}[^<]*)<\/span>/g,(m,x)=>`<span>${cite(x)}</span>`);
 const miss=Object.keys(SRC).filter(k=>!no.includes(k));if(miss.length)throw Error('bodies: 부르지 않은 출처 '+miss.join(' '));
 const body=`<link rel="stylesheet" href="bodies.css"><div class="xb" data-cfg='${JSON.stringify(cfg).replace(/'/g,'&#39;')}'>
<div class="xb-v"><img class="xb-g" src="img/xb-human-1600.webp" srcset="img/xb-human-800.webp 800w, img/xb-human-1600.webp 1600w" sizes="(max-width:820px) 130vw, 100vw" width="1600" height="1200" alt="${esc(B[0].a)}" fetchpriority="high"><canvas aria-hidden="true"></canvas>${nav}<p class="xb-m" aria-hidden="true"><i></i><b></b><span></span></p></div>
<div class="xb-c"><header><h1>다른 몸으로 겪는 날씨</h1><p>소나기 한 번을 여섯 몸으로 겪어 봅니다. <span>몸을 바꿔도 순간은 그대로입니다.</span></p></header>${tabs}${arts}</div>${dock}<p class="xb-o" role="status" aria-live="polite"></p></div>
${base.replace('@SRC',()=>no.map((k,i)=>`<li id="xs${i+1}"><a href="${esc(SRC[k][1])}">${esc(SRC[k][0])}</a></li>`).join(''))}`;
 return{here:'bodies',url:'other-bodies',title:'다른 몸으로 겪는 날씨 | 날씨위키',og:'xb-mosquito-og.jpg',cls:'xbp',js:'<script src="bodies.js" defer></script>',desc:'소나기 한 번을 사람, 꿀벌, 모기, 제비, 청개구리, 느티나무가 되어 겪어 봅니다. 모기에게 굵은 빗방울 하나는 제 몸의 서른 배 무게입니다.',body}}
