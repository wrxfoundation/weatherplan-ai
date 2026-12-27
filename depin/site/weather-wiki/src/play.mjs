// 만지는 요소: #cmp(밀어서 비교하는 두 그림)와 #lab(직접 해 보는 실험). 움직임은 src/play.js 가 맡는다
// 자바스크립트가 없어도, 인쇄해도 뜻이 통하는 기본 상태를 HTML 로 그려 둔다. 숫자는 문서의 값이나 여기 적은 식에서만 나온다
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
// a: 왼쪽(문서의 표지 그림), b: 오른쪽(같은 장면을 고쳐 그린 그림)
export const CMP={
 smog:{a:'great-smog-1952',b:'cmp-smog',alt:['누런 스모그에 잠긴 런던 거리와 붉은 이층 버스','같은 거리의 맑은 겨울 아침, 붉은 이층 버스와 끝까지 보이는 길']},
 sunday:{a:'black-sunday-1935',b:'cmp-sunday',alt:['풍차와 농가 뒤로 밀려오는 갈색 먼지 벽','같은 농가 위의 맑은 봄 하늘']},
 fata:{a:'fata-morgana',b:'cmp-fata',alt:['수평선 위로 높이 솟은 흰 절벽과 떠 있는 기둥','같은 바다의 낮고 평평한 수평선']},
 atacama:{a:'atacama',b:'cmp-atacama',alt:['메마른 붉은 사막 언덕과 안개 그물','같은 언덕에 분홍과 흰 꽃이 깔린 모습']},
 maw:{a:'mawsynram',b:'cmp-maw',alt:['비가 쏟아지고 폭포와 강물이 불어난 숲속의 살아 있는 다리','같은 다리 아래 강바닥이 드러나고 폭포가 마른 모습']},
 thames:{a:'thames-frost-fair',b:'cmp-thames',alt:['얼어붙은 강 위에 천막이 늘어선 장터','같은 다리 아래로 배가 다니는 여느 날의 강']}};
const im=(k,alt,c)=>`<img class="${c}" src="img/${k}-1600.webp" srcset="img/${k}-800.webp 800w, img/${k}-1600.webp 1600w" sizes="(max-width:820px) 100vw, 680px" width="1600" height="1200" alt="${e(alt)}" loading="lazy" decoding="async" draggable="false">`;
export const cmp=(k,l,r,cap)=>{const c=CMP[k];return c&&`<figure class="play cmp0" data-cmp><div class="cmpw">${im(c.a,c.alt[0],'')}${im(c.b,c.alt[1],'cmpb')}<span class="cmpt l">${e(l)}</span><span class="cmpt r">${e(r)}</span><i class="cmph" aria-hidden="true"></i><input type="range" min="0" max="100" value="50" aria-label="${e(l)}에서 ${e(r)}까지 밀어서 비교" aria-valuetext="반반"></div><figcaption>${cap} <small>상상도</small></figcaption></figure>`};
// 실험마다 {t:제목, h:(doc)=>안쪽 HTML, md:글로만 읽는 판의 설명}
const rng=(id,l,min,max,val,step,out)=>`<label class="labr"><span>${l}</span><input type="range" data-i="${id}" min="${min}" max="${max}" value="${val}" step="${step}"><output data-o="${id}">${out}</output></label>`;
const seg=(id,l,o,on)=>`<div class="labs" role="group" aria-label="${l}"><span>${l}</span>${o.map(([v,t])=>`<button type="button" data-g="${id}" value="${v}" aria-pressed="${v===on}">${t}</button>`).join('')}</div>`;
// 보퍼트 표는 문서의 표에서 그대로 읽는다
export const beau=d=>d.body.split('\n').filter(l=>/^\|\| \d+ \|\|/.test(l)).map(l=>l.replace(/^\|\||\|\|$/g,'').split('||').map(s=>s.trim()));
export const LABS={
 thunder:{t:'번개를 치고 천둥을 기다려 보기',md:'번개까지의 거리를 정하고 번개를 치면 천둥이 닿을 때까지 걸리는 시간을 직접 기다려 보는 실험. 3km면 약 9초, 10km면 약 29초',
  h:()=>`<div class="labv thv">${im('cmp-catatumbo','호수 위 수상 가옥과 어두운 소나기구름','')}${im('catatumbo','','thb')}<p class="thc" aria-live="polite"></p></div>${rng('km','번개까지',1,15,3,1,'3km')}<div class="labb"><button class="btn go" type="button" data-a="bolt">번개 치기</button><button class="btn line" type="button" data-a="mute" aria-pressed="false">소리 끄기</button></div><p class="labt" data-t>3km 떨어진 번개의 천둥은 약 9초 뒤에 들립니다. 소리는 1초에 약 340m를 갑니다.</p>`},
 lorenz:{t:'끝자리를 몇 개나 살려 볼까요',md:'출발 숫자 .506127 을 소수 몇 자리까지 적느냐에 따라 두 계산이 갈라지는 때가 달라지는 것을 보는 실험. 자리를 늘릴수록 늦게 갈라지지만 결국 갈라진다',
  h:()=>`<div class="labv"><canvas class="lzc" width="1360" height="520" role="img" aria-label="두 계산의 선이 겹치다가 갈라지는 그래프"></canvas></div>${rng('dg','적어 넣을 자리',1,5,3,1,'.506')}<div class="labb"><button class="btn line" type="button" data-a="again">다시 달리기</button></div><p class="labt" data-t>파란 선은 .506127, 붉은 선은 .506에서 출발했습니다.</p>`},
 snow:{t:'눈 한 송이 길러 보기',md:'구름 속 온도와 물기를 골라 눈 결정의 모양을 그려 보는 실험. 영하 2도 부근은 얇은 판, 영하 6도 부근은 기둥과 바늘, 영하 15도 부근은 넓은 판과 별',
  h:()=>`<div class="labv snv"><svg viewBox="-150 -120 300 240" role="img" aria-label="자라난 눈 결정"><path class="snp" d="${starD()}"/></svg></div>${seg('t','구름 속 온도',[['2','영하 2도'],['6','영하 6도'],['15','영하 15도']],'15')}${seg('w','물기',[['0','적게'],['1','넉넉히']],'1')}<div class="labb"><button class="btn go" type="button" data-a="grow">한 송이 더</button></div><p class="labt" data-t>영하 15도 부근에서 물기가 넉넉하면 가지가 많은 별이 됩니다.</p>`},
 beaufort:{t:'바람을 0부터 12까지 올려 보기',md:'계급을 올리면 나무와 깃발, 연기, 물결이 달라지는 그림. 값은 아래 표와 같다',
  h:d=>{const r=beau(d)[6];return`<div class="labv bfv"><img src="img/fig-beaufort-1600.webp" width="1280" height="3600" alt="바닷가의 집과 깃대, 나무. 바람이 세질수록 연기가 눕고 깃발이 펴지고 파도가 높아진다" loading="lazy" decoding="async"><canvas width="1280" height="720" aria-hidden="true"></canvas></div>${rng('bf','계급',0,12,6,1,'6')}<p class="labt" data-t aria-live="polite"><b>${r[1]}</b> 초속 ${r[2]}m. ${r[3]}</p><script type="application/json" data-j>${JSON.stringify(beau(d)).replace(/</g,'\\u003c')}</script>`}},
 foehn:{t:'산을 높여 보기',md:'20도인 공기가 산을 넘을 때 산 높이에 따라 반대편 기온이 어떻게 달라지는지 셈하는 실험. 오를 때 100m마다 0.5도 식고 내려올 때 1도 데워진다고 보면 2,000m 산은 10도, 3,000m 산은 15도가 남는다',
  h:()=>`<div class="labv fnv"><svg viewBox="0 0 400 214" role="img" aria-label="공기가 산을 넘으며 식었다가 더 뜨거워지는 그림"><path class="fnm" d="${hill(2000)}"/><path class="fnu" d="M44 176C104 164 146 92 184 62"/><path class="fnd" d="M216 62C254 92 296 164 356 176"/><text class="m" x="200" y="150" data-o="h">2,000m</text><text x="8" y="164" class="b">20도</text><text class="m b" x="200" y="34" data-o="top">10도</text><text class="e b wt" x="392" y="164" data-o="end">30도</text></svg></div>${rng('m','산 높이',500,4000,2000,100,'2,000m')}<p class="labt" data-t aria-live="polite">20도로 출발한 공기가 꼭대기에서 10도, 반대편 바닥에서는 30도가 됩니다. 10도가 남습니다.</p>`}};
export const hill=h=>{const y=(186-h/4000*150-6).toFixed(1);return`M0 186L70 186C130 176 160 ${(+y+6).toFixed(1)} 200 ${y}C240 ${(+y+6).toFixed(1)} 270 176 330 186L400 186V214H0z`};
export const lab=(k,cap,d)=>{const l=LABS[k];return l&&`<figure class="play lab fg0" data-lab="${k}"><p class="labh">${l.t}</p>${l.h(d)}<figcaption>${cap}</figcaption></figure>`};
// 기본으로 보여 줄 별 모양 하나(play.js 의 그림과 같은 방식)
function starD(){let d='';for(let a=0;a<6;a++){const c=Math.cos(a*Math.PI/3-Math.PI/2),s=Math.sin(a*Math.PI/3-Math.PI/2),p=(x,y)=>`${(x*c-y*s).toFixed(1)} ${(x*s+y*c).toFixed(1)}`;d+=`M0 0L${p(104,0)}`;for(const[x,l]of[[30,20],[46,34],[62,28],[78,18],[92,9]])for(const g of[1,-1])d+=`M${p(x,0)}L${p(x+l*.5,g*l*.866)}`}return d}
// 첫 화면 「하늘 바꿔 보기」: [이름, 단추, 그림 설명, 한마디, 문서들]
export const SKIES=[
 ['clear','맑음','sun0','나무 한 그루가 선 언덕 아래로 맑은 바다와 기와지붕 마을','구름 몇 점만 떠도 하늘은 이름을 부를 수 있습니다.',['ten-clouds','yangsan-hottest-day','death-valley-1913']],
 ['rain','비','rain','같은 마을에 비가 내려 지붕과 길이 젖은 모습','비는 영화의 한 장면이 되고, 소설의 결말이 되고, 부침개 생각을 부릅니다.',['parasite-rain','sonagi','rain-and-jeon']],
 ['snow','눈','snow','같은 마을이 흰 눈에 덮이고 나무가 잎을 떨군 모습','눈송이의 모양에는 구름 속 온도가 적혀 있습니다.',['first-snow','snow-crystals','snow-country']],
 ['fog','안개','fog','같은 마을이 안개에 묻혀 바다와 산이 사라진 모습','안개는 런던을 닷새 동안 가렸고, 소설 속 도시 하나를 만들었습니다.',['mujin-fog','great-smog-1952','brocken-spectre']],
 ['storm','번개','bolt','먹구름 아래 바다로 번개가 떨어지고 창에 불이 켜진 모습','번개는 한 번에 829km를 달린 적이 있습니다.',['megaflash','catatumbo','ball-lightning']],
 ['dusk','노을','dusk','온 하늘과 바다가 붉게 물든 해 질 녘의 같은 마을','화산이 터진 해에는 지구 반대편의 저녁 하늘까지 붉어졌습니다.',['krakatoa-1883','year-without-summer','aurora']]];
