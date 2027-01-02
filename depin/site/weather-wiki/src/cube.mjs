// 나만의 날씨 유리큐브(weather-cube): 땅과 날씨와 친구를 유리 큐브에 담아 꾸미고, 주소로 친구에게 보낸다. 받은 친구는 김 서린 유리를 문질러 연다
// 모양은 모두 셈으로 빚는다(cube-land.js · cube-scene.js). 규칙과 주소는 cube-rules.js, 단추는 cube.js. 힉스필드는 쓰지 않았고 표지도 이 화면을 찍은 것이다
// 숨은 하늘의 풀이는 이어 둔 글에 있는 말과 숫자로만 쓴다. 글에 없는 숫자가 있으면 빌드가 멈춘다
import fs from 'node:fs';
import{LANDS,SKIES,PALS,BASES,FIND}from'./cube-rules.js';
import{GROUPS}from'./sound-data.mjs';
// [이름, 글, 풀이, 못 찾았을 때의 귀띔]
export const SKY={
 bow:['무지개','rainbow','무지개는 해를 등지고 섰을 때 맞은편에 뜹니다. 큐브를 돌려 해를 등 뒤에 두어 보세요. 해가 42도보다 높으면 땅 밑으로 숨어 보이지 않습니다.','비만 내리고 해는 낮게'],
 fox:['여우비','fox-wedding','볕이 난 채로 잠깐 내리다 그치는 비입니다. 우리는 호랑이가 장가간다고 하고, 일본에서는 여우가 시집을 간다고 합니다.','한낮에 구름 없이 비만'],
 moonbow:['달무지개','victoria-falls-moonbow','달빛으로도 무지개가 뜹니다. 달이 42도보다 낮을 때 달을 등지면 보이고, 맨눈에는 희뿌연 활로 보일 때가 많습니다.','무지개를 밤에 찾는다면'],
 fogbow:['안개무지개','rainbow','방울이 0.05mm보다 작은 안개에서는 빛깔이 희미해져 희끄무레한 무지개가 뜹니다.','안개 낀 아침, 낮은 해'],
 thunder:['눈 속 천둥','thundersnow','눈이 내리는 동안 번개가 칩니다. 한자로는 뇌설이라고 합니다. 1971년 미국의 조사에서는 눈 폭풍 가운데 1%도 되지 않았습니다.','눈과 함께 오기 어려운 것'],
 spout:['용오름','waterspout','바다와 구름 사이에 선 기둥입니다. 깔때기가 보일 때는 이미 다 자란 뒤입니다.','바다에서 도는 바람'],
 devil:['먼지회오리','dust-devil','구름 한 점 없는 한낮, 땅에서 태어나는 회오리입니다. 화성에서도 태어납니다.','구름 없는 사막의 회오리'],
 tornado:['토네이도','tornado','땅 위에서 가장 센 바람입니다. 폭은 몇백 미터뿐이고, 대개 10분도 버티지 못합니다.','뭍에서 도는 바람'],
 wall:['하부브','haboob','뇌우가 무너지며 쏟아 낸 찬 바람이 먼지를 들어 올려 세운 벽입니다. 2011년 7월 5일에는 미국 피닉스로 걸어 들어왔습니다.','사막, 모래먼지, 그리고 뇌우'],
 halo:['햇무리와 무리해','ice-halo','하늘에 뜬 얼음 알갱이가 햇빛을 꺾어 고리를 만듭니다. 해 양옆 22도에는 가짜 해가 나란히 뜹니다.','얼음 알갱이와 낮은 해'],
 aurora:['오로라','aurora','태양에서 날아온 전기를 띤 입자가 높은 하늘의 공기와 부딪혀 내는 빛입니다. 이름은 라틴어로 새벽이라는 뜻입니다.','맑은 밤이어야 보임'],
 elmo:['성 엘모의 불','st-elmos-fire','뇌우 무렵 돛대처럼 뾰족한 곳에 붙어 빛나는 약한 방전입니다. 이름에 불이 들어 있지만 타는 것이 아닙니다.','뇌우 치는 바다의 돛대 끝'],
 noct:['야광운','noctilucent-clouds','지구에서 가장 높이 뜨는 구름입니다. 지상 80~85km에서, 해가 지평선 아래 6~16도에 있을 때 혼자 빛납니다.','빙하 바다, 해가 막 진 맑은 밤'],
 green:['녹색 섬광','green-flash','해가 지는 마지막 순간, 가장자리가 초록으로 빛납니다. 1882년 쥘 베른이 소설에 쓰자 사람들이 바닷가로 몰려나갔습니다.','맑은 바다, 해가 수평선에 닿는 순간'],
 bloom:['꽃이 핀 사막','desert-bloom','사막의 씨앗은 땅속에서 몇 해고 기다립니다. 한 번에 13mm 넘는 비가 와야 싹을 막던 껍질이 씻겨 나갑니다.','사막에 비를 내리고 기다리기'],
 rime:['상고대','rime','0도 아래에서도 얼지 않은 안개 방울이 나뭇가지에 부딪혀 그대로 얼어붙었습니다. 바람이 불어오는 쪽으로 자랍니다.','얼어붙은 안개'],
 desertsnow:['사막에 내린 눈','snowman-fatwa-2015','2015년 1월 사우디아라비아 북쪽에 눈이 쌓이자, 사람들은 눈사람과 눈 낙타를 만들었습니다.','사막에 좀처럼 오지 않는 것'],
 lens:['렌즈구름','lenticular-clouds','산을 넘은 바람이 물결칠 때, 그 물결의 꼭대기에 생기는 구름입니다. 바람이 세게 부는데도 제자리에 떠 있습니다.','산, 구름, 아주 센 바람'],
 globe:['유리공 속에 내리는 눈','snow-globe-1900','1900년 빈의 에르빈 페르지는 전등을 더 밝게 하려고 물 채운 유리공에 하얀 가루를 뿌렸다가, 가라앉는 모습에서 눈을 보았습니다.','눈 오는 큐브를 흔들면'],
 seafog:['바다 안개','haeundae-sea-fog','더운 공기가 찬 바다 위로 흘러오면 안개가 됩니다. 해운대에서는 주로 7월 초에 생깁니다.','안개 낀 등대섬']};
export const IMGS=['cube','cube-pick'];
const SND={rain:'window',bolt:'drythunder',wind:'pines',sea:'waves',night:'treecricket',dawn:'dawn',dust:'mojave',snow:'snowwalk'};
export const cubeFiles=['cube.js','cube-scene.js','cube-land.js','cube-rules.js','cube.css'];
const svg=p=>`<svg viewBox="0 0 24 24" class="ic" aria-hidden="true">${p}</svg>`;
const I={turn:svg('<path d="M4.500 9.500a8 8 0 0 1 14-1.500M19.500 14.500a8 8 0 0 1-14 1.500"/><path d="M19 3.800V8h-4.200M5 20.200V16h4.200"/>'),shake:svg('<rect x="7" y="7" width="10" height="10" rx="1.500"/><path d="M3.500 9.500v5M20.500 9.500v5M9.500 3.500h5M9.500 20.500h5"/>'),snd:svg('<path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z"/><path class="w" d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/><path class="x" d="m16 9.500 5 5m0-5-5 5"/>'),dice:svg('<rect x="4.500" y="4.500" width="15" height="15" rx="2.500"/><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01" stroke-width="2.400"/>'),send:svg('<path d="M12 15V4m-4 3.700L12 4l4 3.700"/><path d="M6 11H4.500v9h15v-9H18"/>'),vid:svg('<rect x="3.500" y="6.500" width="12" height="11" rx="1.500"/><path d="m15.500 10.500 5-3v9l-5-3"/>'),shelf:svg('<path d="M3.500 19h17M6 19v-6.500h5V19M13.500 19V8.500H18V19"/>')};

export function weatherCube({L,ico,esc,docs,dir}){
 if(Object.keys(SKY).sort().join()!==FIND.map(f=>f[0]).sort().join())throw Error('cube: 숨은 하늘 이름이 규칙과 다름');
 for(const[k,[n,s,d]]of Object.entries(SKY)){if(!docs.has(s))throw Error('cube: 없는 글 '+s);if(dir){const src=fs.readFileSync(dir+'/docs/'+s+'.mjs','utf8');for(const m of d.match(/\d[\d,.]*\d|\d/g)||[])if(!src.includes(m))throw Error(`cube: ${k} 의 숫자 ${m} 가 글 ${s} 에 없음`)}}
 const all=GROUPS.flatMap(g=>g.s),snd=Object.fromEntries(Object.entries(SND).map(([k,f])=>{const r=all.find(x=>x[0]===f);if(!r)throw Error('cube: 없는 소리 '+f);return[k,[f,r[1]]]}));
 const cfg={snd,sky:Object.fromEntries(Object.entries(SKY).map(([k,[n,s,d,h]])=>[k,{n,u:L(s),d,h,t:docs.get(s).title}]))};
 // 고르는 그림은 한 장(cube-pick.webp)에 모아 둔다: 다섯 칸씩 네 줄, 앞의 여덟이 땅이고 뒤의 열둘이 친구
 const pic=i=>`<i class="cpi" style="--i:${i%5};--j:${Math.floor(i/5)}"></i>`;
 const tabs=[['land','땅'],['sky','하늘'],['pal','친구'],['base','받침']];
 const P={land:`<div class="cgl" role="group" aria-label="땅 고르기">${LANDS.map(([k,t],i)=>`<button type="button" data-land="${i}" aria-pressed="false">${pic(i)}<span>${t}</span></button>`).join('')}</div>`,
  sky:`<p class="cnt">두 가지까지 섞을 수 있습니다.</p><div class="cgs" role="group" aria-label="하늘 재료">${SKIES.map(([k,t],i)=>`<button type="button" data-sky="${k}" aria-pressed="false">${ico(['cloud','rain','cold','bolt','fog','twist','dune','spark','aur'][i])}<span>${t}</span></button>`).join('')}</div><label class="csl"><span>세기<output data-oa></output></span><input type="range" data-amt min="3" max="15" step="1" aria-label="날씨의 세기"></label><label class="csl"><span>바람<output data-ow></output></span><input type="range" data-wind min="0" max="15" step="1" aria-label="바람의 세기"></label>`,
  pal:`<p class="cnt">셋까지 넣을 수 있습니다. 큐브 안에서 끌면 자리를 옮깁니다.</p><div class="cgp" role="group" aria-label="친구 고르기">${PALS.map(([k,t],i)=>`<button type="button" data-pal="${k}" aria-pressed="false">${pic(8+i)}<span>${t}</span></button>`).join('')}</div>`,
  base:`<div class="cgb" role="group" aria-label="받침 고르기">${BASES.map(([t,c],i)=>`<button type="button" data-base="${i}" aria-pressed="false"><i style="background:${c}"></i><span>${t}</span></button>`).join('')}</div><label class="cnm"><span>받침에 새길 이름</span><input type="text" data-name maxlength="12" autocomplete="off" enterkeyhint="done" placeholder="열두 글자까지"></label>`};
 const left=`<div class="cp"><header><h1>나만의 날씨 유리큐브</h1><p>땅을 고르고 날씨를 섞어 큐브에 담아 보세요. 어떤 조합에서는 숨은 하늘이 나타납니다.</p><noscript><p><b>자바스크립트를 켜야 큐브가 움직입니다.</b> 아래의 글은 그대로 읽을 수 있습니다.</p></noscript></header><div class="ctb" role="tablist" aria-label="꾸밀 것">${tabs.map(([k,t],i)=>`<button type="button" role="tab" id="ct-${k}" aria-controls="cp-${k}" aria-selected="${!i}" tabindex="${i?-1:0}">${t}</button>`).join('')}</div>${tabs.map(([k],i)=>`<div class="cpn" role="tabpanel" id="cp-${k}" aria-labelledby="ct-${k}"${i?' hidden':''}>${P[k]}</div>`).join('')}<button type="button" class="crd" data-rnd>${I.dice}<span>하늘에 맡기기</span></button></div>`;
 const stage=`<div class="cv"><canvas class="cgc" tabindex="0" role="img" aria-label="날씨가 담긴 유리큐브"></canvas><p class="cwt" role="status">유리를 닦는 중</p><div class="cfd" aria-hidden="true"></div>
<div class="cbr"><label class="ctm">${ico('clock')}<input type="range" data-t min="0" max="143" step="1" aria-label="하루의 시간"><output data-ot></output></label><div class="cbt"><button type="button" data-shake>${I.shake}<span>흔들기</span></button><button type="button" data-snd aria-pressed="false">${I.snd}<span>소리</span></button></div></div>
<div class="cgf" hidden><div class="cg1"><p class="cgh">친구가 유리큐브를 보냈습니다</p><p>김 서린 유리를 문질러 보세요.</p><button type="button" data-open>바로 열기</button></div><div class="cg2" hidden><p class="cgn"></p><p class="cgs2"></p><div><button type="button" class="go" data-mine>나도 하나 만들기</button><button type="button" data-relay>이어서 꾸미기</button></div></div></div></div>`;
 const right=`<div class="cq"><section class="cqs"><p class="cql"></p><h2 class="cqn"></h2><p class="cqd"></p><a class="cqa" hidden></a><dl class="cqt"></dl></section><div class="cqb"><button type="button" class="go" data-send-cube>${I.send}<span>친구에게 자랑하기</span></button><div><button type="button" data-vid>${I.vid}<span>영상으로 저장</span></button><button type="button" data-keep>${I.shelf}<span>선반에 올리기</span></button></div><button type="button" class="cqp" data-peek>친구가 여는 화면 보기</button><p class="cqm" role="status" aria-live="polite"></p></div></div>`;
 const hid=`<section id="hs"><h2>숨은 하늘<small class="chc"></small></h2><p>실제로 있는 현상 스무 가지를 숨겨 두었습니다. 칸을 누르면 귀띔이 나오고, 찾으면 그 현상을 다룬 글로 이어집니다.</p><ul class="chl">${Object.entries(SKY).map(([k,[n,s,d,h]])=>`<li data-h="${k}"><button type="button" aria-expanded="false"><i></i><span>?</span></button><p hidden>${h}</p></li>`).join('')}</ul></section>`;
 const more=['snow-globe-1900','rainbow','ice-halo','cloud-chamber-1911'].map(s=>docs.get(s)).filter(Boolean);
 const body=`<link rel="stylesheet" href="cube.css"><div class="cb" data-cfg='${JSON.stringify(cfg).replace(/&/g,'&amp;').replace(/'/g,'&#39;')}'><div class="cst">${stage}${left}${right}</div>
<div class="wrap cb0"><section class="csh" hidden><h2>내 선반</h2><ul></ul><p class="cnt">선반은 이 브라우저에만 있습니다. 누르면 그 큐브가 다시 열립니다.</p></section>${hid}
<section><h2>어디까지 진짜일까요</h2><div class="c3"><div><h3>진짜를 따른 것</h3><p>무지개는 해의 맞은편에만 뜨고, 해가 42도보다 높으면 나오지 않습니다. 달무지개와 햇무리, 야광운도 해와 달의 높이를 보고 나타납니다. 풀이는 모두 이어 둔 글에서 옮겼고, 출처는 그 글에 있습니다.</p></div><div><h3>장난감이라 줄인 것</h3><p>해는 늘 여섯 시에 떠서 열여덟 시에 지고, 한낮의 높이는 56도로 놓았습니다. 달은 언제나 보름달입니다. 구름과 산의 크기는 보기 좋게 바꾸었습니다. 상고대나 렌즈구름이 생기는 조건도 재료 두엇으로 줄였습니다.</p></div><div><h3>큐브가 머무는 곳</h3><p>꾸민 모습과 이름은 주소 끝의 글자에 담깁니다. 그 주소를 가진 사람만 같은 큐브를 봅니다. 날씨위키 서버로는 보내지 않고, 누가 얼마나 자랑했는지도 세지 않습니다.</p></div></div>${more.length>1?`<p class="cmo">${more.map(x=>`<a href="${L(x.slug)}">${esc(x.title)}</a>`).join('')}<a href="${L('sounds')}">날씨 소리 듣기</a></p>`:''}<p class="cnt">소리는 「날씨 소리 듣기」에 있는 실제 녹음입니다. 3D 화면은 three.js 로 그립니다.</p></section></div><p class="vh" role="status" aria-live="polite" data-live></p></div>`;
 return{here:'cube',url:'weather-cube',title:'나만의 날씨 유리큐브 | 날씨위키',og:'cube-og.jpg',cls:'cbp',js:'<script type="module" src="cube.js"></script>',desc:'땅을 고르고 비와 눈, 안개, 오로라를 섞어 살아 움직이는 3D 유리큐브를 만듭니다. 숨은 하늘 스무 가지를 찾고, 주소 하나로 친구에게 보냅니다.',body}}
