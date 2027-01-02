// 「날씨 소리 듣기」(sounds)와 「날씨 루프 스튜디오」(loop-studio) 두 쪽. 자료는 sound-data.mjs, 소리 엔진은 sound-core.js
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {GROUPS,INST,EXTRA,lic} from './sound-data.mjs';
const HERE=path.dirname(fileURLToPath(import.meta.url));
const SKY=['clear','dusk','fog','rain','snow','storm','aurora','dew','volcano','glacier','harbor','island','spring','fall','falls','light','moor','polar','road','cloudsea','alley','alps','shower','moon'];
export const soundFiles=['sound-core.js','sound-out.js','sound.js','loop.js','sound.css','img/sound-og.jpg','img/sound-800.webp','img/sound-1600.webp',...SKY.map(k=>`img/snd-${k}.webp`),...fs.readdirSync(path.join(HERE,'snd')).map(f=>'snd/'+f)];
const ALL=GROUPS.flatMap(g=>g.s),json=o=>JSON.stringify(o).replace(/</g,'\\u003c');
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="a" d="M8 5.5v13l10.5-6.5z"/><path class="b" d="M7.5 6h3v12h-3zM13.5 6h3v12h-3z"/></svg>';
const day=d=>/^\d/.test(d)?d.replace(/-0?/g,'. ')+'.':d;
const css='<link rel="stylesheet" href="sound.css">';
const names=ids=>ids.map(i=>EXTRA[i]?EXTRA[i][0]:ALL.find(s=>s[0]===i)[2]);
const data=()=>({clip:Object.fromEntries(ALL.map(s=>[s[0],s[1]])),name:Object.fromEntries(ALL.map(s=>[s[0],s[2]])),
 cred:Object.fromEntries([...ALL.map(s=>[s[0],[s[3],s[5],lic(s)[0],s[6]]]),...Object.entries(EXTRA).map(([k,e])=>[k,[e[0]+', '+e[1],e[2],e[4],e[3]]])]),
 group:GROUPS.map(g=>[g.t,g.s.map(s=>s[0])]),inst:INST});
const src=a=>a.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(' · ');

const MIX=[['밤비와 먼 천둥',[['eaves',75],['pagoda',55]]],['차 안의 소나기',[['carrain',80],['citystorm',50]]],['태풍 부는 한옥의 밤',[['hanok',85],['bells',40]]],['제주 바닷가의 바람',[['jeju',75],['urns',65]]],['산사의 가을밤',[['bells',50],['owl',60],['treecricket',40]]],['모닥불과 눈보라',[['fire',80],['sleet',50]]],['빙하 앞에 서서',[['glacier',75],['icefloe',60],['seal',35]]],['비 갠 새벽 숲',[['dawn',60],['stream',60],['warbler',55]]]];
export function soundsPage({L,esc,docs}){
 const has=s=>docs&&(docs.get?docs.get(s):[].concat(docs).find(d=>d&&d.slug===s));
 const clip=s=>{const[id,len,t,where,d,by,u,note,extra]=s;return `<li class="sn-c" id="s-${id}" data-id="${id}" data-len="${len}"><button type="button" class="sn-pl" aria-pressed="false" aria-label="${esc(t)} 듣기">${PLAY}</button><div class="sn-tx"><h3>${esc(t)}</h3><p>${esc(where)}${/^\d/.test(d)?` · <span class="sn-d">${day(d)}</span>`:''}</p></div><div class="sn-wv" data-m="snd/${id}.webp"><i></i></div><p class="sn-nt">${esc(note)} <span>${extra?`<a href="${extra[1]}" target="_blank" rel="noopener">${extra[0]}</a> · `:''}<a href="${u}" target="_blank" rel="noopener">녹음 ${esc(by)}</a></span></p></li>`};
 const body=`<div class="snr sn-l"><div class="wrap">
<header class="sn-h"><h1>날씨 소리 듣기</h1><p>처마 밑의 빗방울부터 언 호수의 울음까지, 실제로 녹음한 날씨 ${ALL.length}가지입니다. 여러 소리를 겹쳐 켜면 나만의 날씨가 되고, 섞은 그대로 MP3로 받을 수 있습니다.</p>
<nav class="sn-j" aria-label="날씨 요소">${GROUPS.map(g=>`<a href="#g-${g.id}"><img src="img/snd-${g.sky}.webp" alt="" width="1280" height="720" decoding="async">${g.t}</a>`).join('')}</nav></header>
<section class="sn-sc" aria-label="바로 듣는 장면"><h2>바로 듣는 장면</h2><div>${MIX.map(([t,m])=>`<button type="button" data-mix="${m.map(x=>x.join('.')).join(',')}" aria-pressed="false">${PLAY}<span><b>${t}</b>${m.map(x=>esc(names([x[0]])[0])).join(', ')}</span></button>`).join('')}</div></section>
${GROUPS.map(g=>{const r=g.rel.map(has).filter(Boolean);return `<section class="sn-g" id="g-${g.id}"><div class="sn-gh"><h2>${g.t}</h2><p>${g.why}</p><p class="sn-sr">출처 ${src(g.src)}</p>${r.length?`<p class="sn-rl">${r.map(d=>`<a href="${L(d.slug)}">${esc(d.title)}</a>`).join('')}</p>`:''}</div><ul class="sn-cs">${g.s.map(clip).join('')}</ul></section>`}).join('\n')}
<section class="sn-to"><div><h2>들은 소리로 음악 만들기</h2><p>천둥은 북이 되고, 고드름은 박자가 되고, 언 호수는 베이스가 됩니다.</p></div><a class="btn sn-go" href="${L('loop-studio')}">루프 스튜디오 열기</a></section>
<section class="sn-cr" id="credit"><h2>녹음과 이용 조건</h2><p>모두 실제 녹음이고, 만들어 낸 소리는 없습니다. 원본에서 10~26초를 잘라 낮은 잡음을 깎고, 크기를 맞추고, 끝과 처음을 이어 계속 돌게 했습니다. 파일로 받는 3분은 끝과 처음이 맞물려 되풀이해 틀 수 있습니다. 띠의 무늬는 그 구간의 소리를 높낮이로 펼친 그림입니다. 위가 높은 소리, 아래가 낮은 소리입니다.</p>
<div class="sn-tb"><table><thead><tr><th>소리</th><th>녹음한 사람</th><th>이용 조건</th></tr></thead><tbody>${ALL.map(s=>`<tr><td>${esc(s[2])}</td><td><a href="${s[6]}" target="_blank" rel="noopener">${esc(s[5])}</a></td><td>${lic(s)[0]}</td></tr>`).join('')}</tbody></table></div></section>
</div>
<div class="sn-dk" hidden><div class="wrap"><ul></ul><div class="sn-da"><label>끄는 시각<select><option value="0">계속</option><option value="15">15분 뒤</option><option value="30">30분 뒤</option><option value="60">1시간 뒤</option></select></label><a class="btn sn-go" href="${L('loop-studio')}" data-base="${L('loop-studio')}">음악으로 만들기</a><button type="button" class="btn line sn-dl">3분 MP3 받기</button><button type="button" class="btn line sn-off">모두 끄기</button></div></div></div>
<p class="vh" role="status" aria-live="polite" id="sn-say"></p></div>`;
 return{here:'sounds',url:'sounds',title:'날씨 소리 듣기 | 날씨위키',og:'sound-og.jpg',desc:`빗소리, 천둥, 태풍, 무너지는 빙산, 화산, 제주 항아리를 울리는 바람까지 실제로 녹음한 날씨 소리 ${ALL.length}가지를 겹쳐 듣고 MP3로 받습니다. 왜 그런 소리가 나는지도 읽습니다.`,
  js:`<script>window.SNDD=${json({clip:data().clip,name:data().name,cred:data().cred})}</script><script src="sound-core.js"></script><script src="sound-out.js"></script><script src="sound.js"></script>`,body:css+body};
}

const PRE=[['rain','장마 창가'],['storm','태풍 속 한옥'],['snow','첫눈 아침'],['fog','안개 항구'],['clear','한여름 매미'],['dusk','노을 사구'],['aurora','언 호수와 오로라'],['dew','비 갠 새벽'],['island','제주 항아리 바람'],['harbor','돛대 항구'],['spring','봄 새벽 숲'],['fall','가을밤 낙엽'],['glacier','떠내려가는 빙하'],['volcano','화산섬의 밤']];
const SLOW=[['polar','달무리 뜬 극야'],['road','안개 낀 둑길'],['cloudsea','구름바다'],['alley','첫눈 내린 골목'],['alps','산을 넘는 바람'],['shower','봄비 지나는 들'],['moon','달 밝은 여름밤']];
const CURVE={rise:'M2 26h10v-6h10v-8h12V4h14v6',wave:'M2 24h9V12h9V4h8v16h9V4h7v14h4',calm:'M2 22h12v-6h24v6h10',full:'M2 4h38v12h8',swell:'M2 26C16 26 24 20 31 9c4-7 9-6 12 2 2 6 3 9 5 11'};
export function studioPage({L,esc}){
 const seg=(cls,k,a,on)=>`<div class="sn-sg ${cls}" role="group">${a.map(([v,t])=>`<button type="button" data-${k}="${v}" aria-pressed="${v===on}">${t}</button>`).join('')}</div>`;
 const sl=(id,a,b,t,min=0,max=100)=>`<label class="sn-md"><span class="vh">${t}</span><i>${a}</i><input type="range" id="${id}" min="${min}" max="${max}" step="1"><i>${b}</i></label>`;
 const nl=(k,a,b,t)=>`<label class="sn-md"><span class="vh">${t}</span><i>${a}</i><input type="range" data-n="${k}" min="0" max="100" step="1"><i>${b}</i></label>`;
 const body=`<div class="snr sn-s"><div class="wrap"><header class="sn-h"><h1>날씨 루프 스튜디오</h1><p>천둥으로 북을, 언 호수로 베이스를 만들었습니다. 느린 하늘에는 피아노와 현, 활로 켠 기타도 있습니다. 악보를 몰라도 됩니다.</p>
<ol class="sn-go3"><li>하늘을 고르면 음악이 시작됩니다</li><li>층을 켜고 끄며 바꿔 봅니다</li><li>마음에 들면 MP3로 받습니다</li></ol></header>
<section class="sn-st" aria-label="하늘"><div class="sn-sky"><img class="on" src="img/snd-rain.webp" alt="" width="1280" height="720"><img alt="" width="1280" height="720"><canvas aria-hidden="true"></canvas>
<div class="sn-now"><button type="button" class="sn-pl big" id="lp-play" aria-pressed="false" aria-label="재생">${PLAY}</button><p><b id="lp-name">장마 창가</b><span id="lp-info"></span></p></div>
<div class="sn-kn" id="lp-wind" role="slider" tabindex="0" aria-label="바람 손잡이. 좌우는 먹먹함과 또렷함, 위아래는 울림" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h10.5a2.5 2.5 0 1 0-2.4-3.2M3 13h15a2.7 2.7 0 1 1-2.6 3.4M3 17h7"/></svg></div>
<p class="sn-ax" aria-hidden="true"><span>먹먹하게</span><span>위로 끌면 울림</span><span>또렷하게</span></p></div>
${[['리듬 있는 하늘','북과 베이스가 있는 음악',PRE],['명상하는 하늘','느리고 넓게 번지는 음악',SLOW]].map(([h,t,a])=>`<h2 class="sn-pt2">${h}<span>${t}</span></h2><div class="sn-ps" role="group" aria-label="${h} 고르기">${a.map(([k,n])=>`<button type="button" data-p="${k}"><img src="img/snd-${k}.webp" alt="" width="1280" height="720" decoding="async" loading="lazy"><span>${n}</span></button>`).join('')}</div>`).join('')}</section>
<div class="sn-hd">${seg('big','mode',[['0','쉬운 화면'],['1','전문 화면']],'0')}<div class="sn-hb"><button type="button" class="btn sn-go" id="lp-rnd">하늘에 맡기기</button><button type="button" class="btn line" id="lp-undo" disabled>되돌리기</button><button type="button" class="btn line" id="lp-redo" disabled>다시 하기</button></div></div>
<section class="sn-ez" id="lp-ez" aria-label="층"><ul class="sn-la"></ul>
<div class="sn-mo">${sl('lp-den','한산하게','빽빽하게','빽빽함')}${sl('lp-bpm2','느리게','빠르게','빠르기',40,140)}${sl('lp-wx','먹먹하게','또렷하게','또렷함')}${sl('lp-wy','가까이','멀리','울림')}${nl('sl','또박또박','번지게','번짐')}${nl('sm','담백하게','반짝이게','윤슬')}</div></section>
<section class="sn-pr" aria-label="칸 편집" hidden>
<div class="sn-tl">${seg('sn-pt','pt',[['0','무늬 가'],['1','나'],['2','다'],['3','라']],'0')}<button type="button" class="btn line" data-pc="c">복사해 새 무늬로</button><button type="button" class="btn line" data-pc="v">바꿔서 새 무늬로</button><button type="button" class="btn line" id="lp-clr">이 무늬 비우기</button></div>
<div class="sn-tl"><label class="sn-f">빠르기 <input type="range" id="lp-bpm" min="40" max="140" step="1"><output id="lp-bpmo"></output></label><label class="sn-f">흔들림 <input type="range" id="lp-sw" min="0" max="100" step="5"><output id="lp-swo"></output></label><label class="sn-f">분위기 <select id="lp-sc"></select></label><label class="sn-f">높이 <select id="lp-key"></select></label><label class="sn-f">가락 길이 <select id="lp-ll"><option value="0">짧게</option><option value="1">보통</option><option value="2">길게</option><option value="3">아주 길게</option></select></label><label class="sn-f">울림 공간 <select id="lp-hl"><option value="0">골짜기</option><option value="1">큰 방, 8초</option></select></label><label class="sn-f">번짐 <input type="range" data-n="sl" min="0" max="100"></label><label class="sn-f">윤슬 <input type="range" data-n="sm" min="0" max="100"></label><div class="sn-f">칸 세기 ${seg('','pen',[['1','약'],['2','중'],['3','강']],'2')}</div></div>
<div class="sn-ed" id="lp-ed"><noscript><p>이 쪽은 자바스크립트가 켜져 있어야 움직입니다.</p></noscript></div>
<h2>곡 구성</h2><p class="sn-hp">덩어리 하나가 네 마디입니다. 눌러서 어떤 무늬를 쓸지, 어떤 줄을 울릴지 정합니다. <b id="lp-arl"></b></p>
<div class="sn-ar" id="lp-ar"></div><div class="sn-at"><button type="button" class="btn line" data-ax="add">덩어리 더하기</button></div>
<div class="sn-ab" id="lp-ab" hidden><div class="sn-sg" role="group" aria-label="무늬">${['가','나','다','라'].map((t,i)=>`<button type="button" data-ap="${i}">${t}</button>`).join('')}</div><div id="lp-abt" class="sn-cks"></div><div class="sn-xb"><button type="button" class="btn line" data-ax="l">앞으로</button><button type="button" class="btn line" data-ax="r">뒤로</button><button type="button" class="btn line" data-ax="del">지우기</button></div></div>
<h2>믹서</h2><p class="sn-hp">손잡이를 두 번 누르면 처음 값으로 돌아갑니다. 밝기는 왼쪽이 먹먹하고 오른쪽이 얇습니다.</p><div class="sn-mxs" id="lp-mx"></div><label class="sn-f sn-dkk">북이 칠 때 배경이 물러나는 정도 <input type="range" id="lp-dk" min="0" max="90"></label></section>
<section class="sn-bg"><h2>뒤에 깔리는 날씨</h2><div id="lp-bg"></div><p><a href="${L('sounds')}">${ALL.length}가지 소리 들어 보고 고르기</a><label class="sn-up1">내 소리 넣기<input type="file" id="lp-file" accept="audio/*"></label></p></section>
<section class="sn-ex"><h2>가져가기</h2><div class="sn-xg"><div class="sn-xr"><span>무엇을</span>${seg('','kd',[['song','완성곡'],['loop','끊기지 않는 루프']],'song')}</div><div class="sn-xr"><span>길이</span><div class="sn-sg" id="lp-len" role="group"></div></div>
<div class="sn-xr" id="lp-shp"><span>흐름</span><div class="sn-sh" role="group">${Object.entries({rise:'차츰 쌓이기',wave:'밀려왔다 빠지기',calm:'잔잔하게',full:'처음부터 꽉 차게',swell:'천천히 부풀기'}).map(([k,t])=>`<button type="button" data-sh="${k}"><svg viewBox="0 0 50 30" aria-hidden="true"><path d="${CURVE[k]}"/></svg>${t}</button>`).join('')}</div></div>
<div class="sn-xr"><span>파일</span>${seg('','fm',[['mp3','MP3'],['wav','WAV'],['stem','트랙별 WAV'],['midi','MIDI']],'mp3')}</div>
<div class="sn-xr sn-pr" hidden><span>마무리</span><div class="sn-tl"><label class="sn-f">크기 <select id="lp-lu"><option value="-18">잔잔하게 -18 LUFS</option><option value="-16">팟캐스트 -16 LUFS</option><option value="-14">영상과 음원 -14 LUFS</option><option value="-11">크게 -11 LUFS</option></select></label><label class="sn-f">MP3 <select id="lp-kb"><option value="128">128kbps</option><option value="192" selected>192kbps</option><option value="320">320kbps</option></select></label><label class="sn-f">WAV <select id="lp-bit"><option value="16">16비트</option><option value="24">24비트</option></select></label><label class="sn-f">루프로 <select id="lp-src"><option value="p">보고 있는 무늬</option><option value="a">구성 전체</option></select></label></div></div></div>
<p class="sn-hp" id="lp-hint"></p><div class="sn-xb"><button type="button" class="btn line" id="lp-song">곡으로 들어 보기</button><button type="button" class="btn sn-go" id="lp-go">MP3 만들기</button></div><div class="sn-bar" aria-hidden="true"><i id="lp-pos"></i><i id="lp-bar"></i></div>
<div class="sn-rs" id="lp-out" hidden><p id="lp-res"></p><audio controls></audio><a class="btn sn-go" download>파일 받기</a><button type="button" class="btn line" id="lp-send" hidden>다른 앱으로 보내기</button></div>
<div class="sn-xb sn-sv"><button type="button" class="btn line" id="lp-save">이 브라우저에 저장</button><button type="button" class="btn line" id="lp-link">주소 복사</button></div><ul class="sn-my" id="lp-my"></ul>
<div class="sn-cd"><h3>이 음악에 쓴 녹음</h3><p class="sn-hp">MP3 안에도 같은 글이 들어갑니다. 다른 곳에 올릴 때 설명 칸에 붙여 두면 좋습니다. 「전파로 듣는 하늘」의 번개 휘파람과 새 떼 같은 전파를 썼다면 출처를 꼭 적어야 합니다.</p><pre id="lp-cred"></pre><button type="button" class="btn line" id="lp-cc">출처 복사</button></div></section>
<section class="sn-cr"><h2>악기는 어디서 왔을까</h2><div class="sn-tb sn-in"><table><thead><tr><th>악기</th><th>원래 소리</th></tr></thead><tbody>${Object.values(INST).map(i=>`<tr><td>${i[0]}</td><td>${names(i[3]).map(esc).join(', ')||'셈으로 지은 소리'}</td></tr>`).join('')}</tbody></table></div><p class="sn-hp">「물방울 막대」와 「빙하 유리종」은 낙숫물 한 방울과 얼음 한 조각으로, 셈으로 만든 나무 막대와 쇠막대의 울림을 때려 얻은 소리입니다. 「셈으로 지은 소리」는 줄과 쇠막대, 떨림판이 떨리는 꼴을 숫자로 그려 얻었고, 나머지는 녹음을 자르고, 느리게 하고, 걸러 냈습니다. 「골짜기」 울림은 춘천호에서 녹음한 천둥의 꼬리이고, 명상하는 하늘에 쓰는 「큰 방」 울림은 셈으로 지었습니다.</p>
<p class="sn-hp">MP3는 <a href="https://lame.sourceforge.net" target="_blank" rel="noopener">LAME</a>을 자바스크립트로 옮긴 <a href="https://github.com/zhuker/lamejs" target="_blank" rel="noopener">lamejs</a>로 만듭니다. 이 부품은 <a href="snd/LGPL-3.txt">GNU LGPL 3.0</a>에 따라 고치지 않고 씁니다. 음악은 이 브라우저 안에서 만들어지고 어디에도 보내지 않습니다.</p></section>
<button type="button" class="sn-pl big sn-mn" id="lp-mini" aria-pressed="false" aria-label="재생" hidden>${PLAY}</button>
<p class="sn-t" id="lp-say" role="status" aria-live="polite"></p></div></div>`;
 return{here:'loop-studio',url:'loop-studio',title:'날씨 루프 스튜디오 | 날씨위키',og:'sound-og.jpg',desc:'천둥 북, 얼음 베이스, 풍경 가락. 실제 날씨 녹음에서 뽑은 악기 34가지와 피아노, 현, 활로 켠 기타로 리듬 있는 음악과 느린 명상 음악을 짓고 MP3로 받습니다. 악보를 몰라도 됩니다.',
  js:`<script>window.SNDD=${json(data())}</script><script src="sound-core.js"></script><script src="sound-out.js"></script><script src="loop.js"></script>`,body:css+body};
}
