// 「날씨 실험실」: 실험 열하나와 앞뒤 비교 여섯. 천둥과 비교는 play.mjs 의 것을, 나머지 실험은 labx.mjs 의 것을 쓴다
import {lab,cmp} from './play.mjs';
import {labx,LXIMG} from './labx.mjs';
// [실험, 이어 줄 문서(그 문서가 있을 때만 보인다), 메뉴 이름, 물음, 설명, 그림 아래 한 줄]. ! 가 붙은 문서는 실험이 그 문서의 표를 읽으므로 꼭 있어야 한다
export const LAB=[
 ['thunder','catatumbo!','천둥','번개가 치고 몇 초 뒤에 천둥이 울릴까요','빛은 곧바로 오지만 소리는 1초에 약 340m씩 걸어옵니다. 거리를 정하고 번개를 친 다음 직접 기다려 보세요.','소리가 1초에 약 340m를 간다고 보고 셈했습니다. 천둥소리는 컴퓨터가 흉내 낸 소리이고 그림은 상상도입니다.'],
 ['snow','snow-crystals','눈송이','눈송이는 왜 저마다 다르게 생겼을까요','구름 속 온도와 물기가 눈 결정의 모양을 정합니다. 온도를 바꿔 가며 한 송이씩 길러 보세요.','온도와 물기에 따른 모양의 갈래는 눈 결정 문서의 표를 따랐습니다. 별은 물기가 번지고 얼어붙는 셈으로 그때그때 자라고, 판과 기둥, 바늘은 모양을 본떠 그립니다.'],
 ['beaufort','beaufort-scale!','바람','초속 10m는 어떤 바람일까요','나뭇가지와 물결만 보고도 바람의 세기를 읽을 수 있습니다. 계급을 0에서 12까지 올려 보세요.','풍속과 땅 위 모습은 보퍼트 풍력 계급 문서의 표에서 가져왔습니다. 풍경은 상상도이고 움직임은 느낌을 돕는 흉내입니다.'],
 ['foehn','foehn','산과 바람','산을 넘은 바람은 왜 뜨거울까요','비를 뿌리며 오른 공기는 천천히 식고, 마른 채로 내려올 때는 빨리 데워집니다. 산을 높일수록 반대편은 더 더워집니다.','오르는 길 내내 구름 속이어서 100m에 0.5도씩 식고, 내려오는 길은 1도씩 데워진다고 보고 셈했습니다. 실제 산에서는 비의 양과 바람길에 따라 달라집니다.'],
 ['rainbow','rainbow','무지개','한낮에는 왜 무지개가 안 보일까요','무지개는 해의 맞은편에 42도 크기로 걸리는 둥근 띠입니다. 해가 오르면 원의 한가운데가 땅 밑으로 내려갑니다.','평지에서 해를 등지고 본 모습입니다. 안쪽 보라 40도, 바깥쪽 빨강 42도로 그렸습니다. 색은 잘 보이게 조금 진하게 했습니다.'],
 ['sunset','blue-sky','노을','해가 낮아지면 하늘은 왜 붉어질까요','해가 낮을수록 햇빛은 더 많은 공기를 지나옵니다. 오는 길에 파란빛이 먼저 흩어지고 붉은빛이 남습니다.','하늘색은 공기와 먼지가 빛을 흩는 셈으로 그렸습니다. 구름이 없고 공기가 맑은 날로 보았습니다. 섬은 상상도입니다.'],
 ['drop','raindrop-shape','빗방울','빗방울은 정말 눈물 모양일까요','떨어지는 빗방울에는 뾰족한 꼭지가 없습니다. 지름을 키우며 모양과 빠르기를 보세요.','떨어지는 빠르기는 빗방울 실험값에 맞춘 식으로 셈했습니다. 터지는 크기는 자료마다 조금 달라 지름 4.5mm를 넘으면 터지는 것으로 그렸습니다. 납작한 정도는 어림입니다.'],
 ['hail','villa-carlos-paz-hail-2018','우박','우박은 어디까지 커질까요','소나기구름 속 오름바람이 얼음 알갱이를 떠받치는 동안 물방울이 덧얼어 자랍니다. 크기를 키우고 반으로 쪼개 보세요.','크기와 이름, 떨어지는 빠르기는 미국 국립재해성폭풍연구소의 설명을 따랐습니다. 우박의 빠르기는 모양과 녹은 정도에 따라 크게 달라집니다. 맑은 층과 흐린 층은 물이 얼어붙는 빠르기가 달라서 생깁니다.'],
 ['dew','','이슬','찬 컵에는 왜 물방울이 맺힐까요','컵이 새는 것이 아니라 방 안 공기의 물기가 식어 나온 것입니다. 방의 온도와 습도를 바꿔 보세요.','얼음물이 든 컵의 겉을 5도로 보고 셈했습니다. 컵 겉이 이슬점보다 차면 물방울이 맺힙니다.'],
 ['cloud','ten-clouds','구름 높이','구름 밑은 왜 자로 자른 듯 평평할까요','떠오르는 공기는 어느 높이에서나 똑같이 식다가, 이슬점에 닿는 곳에서 한꺼번에 구름이 됩니다. 기온과 습도로 그 높이를 옮겨 보세요.','기온과 이슬점의 차이 1도마다 125m로 어림했습니다. 뭉게구름처럼 솟는 구름에만 맞고, 넓게 깔리는 구름에는 맞지 않습니다.'],
 ['lorenz','butterfly-effect','나비효과','소수점 뒤를 지우면 날씨는 어떻게 될까요','거의 같은 두 하늘이 어느 날 갈라집니다. 숫자를 몇 자리까지 적어 줄지 정해 보세요. 자리를 늘려도 갈라지는 때가 늦춰질 뿐입니다.','로렌즈가 1963년에 발표한 식을 브라우저 안에서 다시 풉니다. 위는 두 하늘이 걷는 길, 아래는 시간에 따른 값이고, 두 값의 차이가 4를 넘을 때를 갈라진 때로 쳤습니다.']];
// [비교, 문서, 왼쪽, 오른쪽, 설명]
export const PAIR=[
 ['smog','great-smog-1952','스모그가 낀 날','걷힌 뒤','1952년 12월의 런던. 닷새 만에 바람이 불어와서야 공기가 걷혔습니다.'],
 ['sunday','black-sunday-1935','검은 벽','개었던 아침','1935년 4월 14일의 미국 대평원. 맑게 갠 일요일 오후에 흙먼지의 벽이 밀려왔습니다.'],
 ['atacama','atacama','여느 해','비가 온 해','칠레의 아타카마 사막. 흙 속에서 기다리던 씨앗이 비를 만나면 언덕의 색이 바뀝니다.'],
 ['maw','mawsynram','장마철','겨울','인도 메갈라야의 살아 있는 다리. 겨울이면 폭포가 마르고 샘이 줄어듭니다.'],
 ['thames','thames-frost-fair','얼음 장터','여느 날','얼어붙은 템스강. 밀면 천막이 걷히고 물길이 돌아옵니다.'],
 ['fata','fata-morgana','신기루가 뜬 날','여느 날','수평선 위의 흰 절벽은 밀어 내면 사라집니다. 그 자리에는 납작한 얼음뿐입니다.']];
const SRC=[
 ['무지개','세계기상기구 국제구름도감','https://cloudatlas.wmo.int/en/primary-rainbow.html','미국 국립기상청 플래그스태프','https://www.weather.gov/fgz/Rainbow'],
 ['노을','미국 국립기상청 플래그스태프','https://www.weather.gov/fgz/SkyBlue','공기의 양을 셈한 식','https://www.pveducation.org/pvcdrom/properties-of-sunlight/air-mass'],
 ['빗방울','미국 항공우주국 강수관측위성','https://gpm.nasa.gov/science/anatomy-of-a-raindrop','미국 지질조사국','https://www.usgs.gov/water-science-school/science/are-raindrops-shaped-teardrops','빠르기를 셈한 식','https://clima.github.io/CloudMicrophysics.jl/dev/TerminalVelocity'],
 ['우박','미국 국립재해성폭풍연구소','https://www.nssl.noaa.gov/education/svrwx101/hail/','펜실베이니아주립대 기상학 강의','https://courses.ems.psu.edu/meteo3/node/2029'],
 ['이슬점','마이애미대 습도 셈','https://bmcnoldy.earth.miami.edu/Humidity.html'],
 ['구름 밑 높이','브리티시컬럼비아대 비행 기상 강의','https://eoas.ubc.ca/courses/atsc113/flying/met_concepts/01-met_concepts/01d-ceilings/zlcl.html','미국 해양대기청 선박 기상','https://www.vos.noaa.gov/MWL/apr_07/pmodesk.shtml']];
export const LAB_IMGS=[...LXIMG,...LAB.map(x=>'lx-t-'+x[0]),'lx-t-pair'];
export function labPage({L,ico,esc,docs,js}){
 const A=LAB.filter(x=>!x[1].endsWith('!')||docs.has(x[1].slice(0,-1))).map(x=>[x[0],x[1].replace('!',''),...x.slice(2)]),B=PAIR.filter(x=>docs.has(x[1])),go=s=>docs.has(s)?`<a class="lbl" href="${L(s)}">${esc(docs.get(s).title)} 문서</a>`:'';
 const N=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한'],P=['','한','두','세','네','다섯','여섯'],n=N[A.length]+' 가지',m=P[B.length]+' 장',tile=(k,t)=>`<a href="#x-${k}"><img src="img/lx-t-${k}.webp" width="360" height="240" alt="" decoding="async"><span>${t}</span></a>`;
 return{here:'sim',url:'lab',title:'날씨 실험실 | 날씨위키',og:'world-og.jpg',js:js+'<script src="labx.js"></script>',desc:`눈송이 기르기, 산 높이기, 무지개와 노을 옮기기, 빗방울과 우박 키우기, 컵에 이슬 맺기. 손으로 해 보는 날씨 실험 ${n}와 밀어서 견주는 그림 ${m}입니다.`,
  body:`<link rel="stylesheet" href="newpages.css"><div class="wrap np" id="lb"><header class="nph"><h1>날씨 실험실</h1><p>손으로 해 보는 실험 ${n}와 밀어서 견주는 그림 ${m}을 모았습니다.</p></header>
<nav class="lbn" aria-label="실험 고르기">${A.map(([k,,t])=>tile(k,t)).join('')}${tile('pair','앞뒤 비교')}</nav>
${A.map(([k,s,,q,p,c])=>`<section class="lbr" id="x-${k}"><div><h2>${q}</h2><p>${p}</p>${go(s)}</div>${k==='thunder'?lab(k,c,docs.get(s)):labx(k,c,docs.get(s))}</section>`).join('\n')}
<section class="lbp" id="x-pair"><h2>밀어서 견주어 보기</h2><p>같은 자리의 다른 날입니다. 가운데 손잡이를 좌우로 밀어 보세요.</p><div>${B.map(([k,s,l,r,c])=>`<div>${cmp(k,l,r,c)}${go(s)}</div>`).join('')}</div></section>
<section class="src"><h2>셈과 설명의 근거</h2><p>${SRC.map(([t,...a])=>`${t}: ${a.reduce((o,x,i)=>i%2?o:[...o,`<a href="${a[i+1]}" rel="noopener">${esc(x)}</a>`],[]).join(', ')}`).join('. ')}. 눈송이, 바람, 푄, 나비효과와 앞뒤 비교의 근거는 이어진 문서에 있습니다.</p></section></div>`}}
