// 「날씨 소리 듣기」(sounds)와 「날씨 루프 스튜디오」(loop-studio) 두 쪽. 자료는 sound-data.mjs, 소리 엔진은 sound-core.js
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {GROUPS,INST,EXTRA,lic} from './sound-data.mjs';
const HERE=path.dirname(fileURLToPath(import.meta.url));
export const soundFiles=['sound-core.js','sound.js','loop.js','sound.css','img/sound-og.jpg','img/sound-800.webp','img/sound-1600.webp',...['clear','dusk','fog','rain','snow','storm','aurora','dew'].map(k=>`img/snd-${k}.webp`),...fs.readdirSync(path.join(HERE,'snd')).map(f=>'snd/'+f)];
const ALL=GROUPS.flatMap(g=>g.s),json=o=>JSON.stringify(o).replace(/</g,'\\u003c');
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="a" d="M8 5.5v13l10.5-6.5z"/><path class="b" d="M7.5 6h3v12h-3zM13.5 6h3v12h-3z"/></svg>';
const day=d=>/^\d/.test(d)?d.replace(/-0?/g,'. ')+'.':d;
const css='<link rel="stylesheet" href="sound.css">';
const names=ids=>ids.map(i=>EXTRA[i]?EXTRA[i][0]:ALL.find(s=>s[0]===i)[2]);
const data=()=>({clip:Object.fromEntries(ALL.map(s=>[s[0],s[1]])),name:Object.fromEntries(ALL.map(s=>[s[0],s[2]])),
 cred:Object.fromEntries([...ALL.map(s=>[s[0],[s[3],s[5],lic(s)[0],s[6]]]),...Object.entries(EXTRA).map(([k,e])=>[k,[e[0]+', '+e[1],e[2],e[4],e[3]]])]),
 group:GROUPS.map(g=>[g.t,g.s.map(s=>s[0])]),inst:INST});
const src=a=>a.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(' · ');

export function soundsPage({L,esc,docs}){
 const has=s=>docs&&(docs.get?docs.get(s):[].concat(docs).find(d=>d&&d.slug===s));
 const clip=s=>{const[id,len,t,where,d,by,u,note,extra]=s;return `<li class="sn-c" id="s-${id}" data-id="${id}" data-len="${len}"><button type="button" class="sn-pl" aria-pressed="false" aria-label="${esc(t)} 듣기">${PLAY}</button><div class="sn-tx"><h3>${esc(t)}</h3><p>${esc(where)}${/^\d/.test(d)?` · <span class="sn-d">${day(d)}</span>`:''}</p></div><div class="sn-wv" data-m="snd/${id}.webp"><i></i></div><p class="sn-nt">${esc(note)} <span>${extra?`<a href="${extra[1]}" target="_blank" rel="noopener">${extra[0]}</a> · `:''}<a href="${u}" target="_blank" rel="noopener">녹음 ${esc(by)}</a></span></p></li>`};
 const body=`<div class="snr sn-l"><div class="wrap">
<header class="sn-h"><h1>날씨 소리 듣기</h1><p>처마 밑의 빗방울부터 언 호수의 울음까지, 실제로 녹음한 날씨 ${ALL.length}가지입니다. 여러 소리를 겹쳐 켜면 나만의 날씨가 됩니다.</p>
<nav class="sn-j" aria-label="날씨 요소">${GROUPS.map(g=>`<a href="#g-${g.id}"><img src="img/snd-${g.sky}.webp" alt="" width="1280" height="720" decoding="async">${g.t}</a>`).join('')}</nav></header>
${GROUPS.map(g=>{const r=g.rel.map(has).filter(Boolean);return `<section class="sn-g" id="g-${g.id}"><div class="sn-gh"><h2>${g.t}</h2><p>${g.why}</p><p class="sn-sr">출처 ${src(g.src)}</p>${r.length?`<p class="sn-rl">${r.map(d=>`<a href="${L(d.slug)}">${esc(d.title)}</a>`).join('')}</p>`:''}</div><ul class="sn-cs">${g.s.map(clip).join('')}</ul></section>`}).join('\n')}
<section class="sn-to"><div><h2>들은 소리로 음악 만들기</h2><p>천둥은 북이 되고, 고드름은 박자가 되고, 언 호수는 베이스가 됩니다.</p></div><a class="btn sn-go" href="${L('loop-studio')}">루프 스튜디오 열기</a></section>
<section class="sn-cr" id="credit"><h2>녹음과 이용 조건</h2><p>모두 실제 녹음이고, 만들어 낸 소리는 없습니다. 원본에서 10~26초를 잘라 낮은 잡음을 깎고, 크기를 맞추고, 끝과 처음을 이어 계속 돌게 했습니다. 띠의 무늬는 그 구간의 소리를 높낮이로 펼친 그림입니다. 위가 높은 소리, 아래가 낮은 소리입니다.</p>
<div class="sn-tb"><table><thead><tr><th>소리</th><th>녹음한 사람</th><th>이용 조건</th></tr></thead><tbody>${ALL.map(s=>`<tr><td>${esc(s[2])}</td><td><a href="${s[6]}" target="_blank" rel="noopener">${esc(s[5])}</a></td><td>${lic(s)[0]}</td></tr>`).join('')}</tbody></table></div></section>
</div>
<div class="sn-dk" hidden><div class="wrap"><ul></ul><div class="sn-da"><label>끄는 시각<select><option value="0">계속</option><option value="15">15분 뒤</option><option value="30">30분 뒤</option><option value="60">1시간 뒤</option></select></label><a class="btn sn-go" href="${L('loop-studio')}" data-base="${L('loop-studio')}">음악으로 만들기</a><button type="button" class="btn line sn-off">모두 끄기</button></div></div></div>
<p class="vh" role="status" aria-live="polite" id="sn-say"></p></div>`;
 return{here:'sounds',url:'sounds',title:'날씨 소리 듣기 | 날씨위키',og:'sound-og.jpg',desc:`빗소리, 천둥, 우박, 태풍, 눈 밟는 소리, 우는 전깃줄까지 실제로 녹음한 날씨 소리 ${ALL.length}가지를 겹쳐 듣고, 왜 그런 소리가 나는지 읽습니다.`,
  js:`<script>window.SNDD=${json({clip:data().clip,name:data().name})}</script><script src="sound-core.js"></script><script src="sound.js"></script>`,body:css+body};
}

const PRE=[['rain','장마 창가'],['storm','태풍 속 한옥'],['snow','첫눈 아침'],['fog','안개 항구'],['clear','한여름 매미'],['dusk','노을 사구'],['aurora','언 호수와 오로라'],['dew','비 갠 새벽']];
export function studioPage({L,esc}){
 const body=`<div class="snr sn-s"><div class="wrap"><header class="sn-h"><h1>날씨 루프 스튜디오</h1><p>북도 베이스도 가락도 모두 날씨 녹음에서 뽑았습니다. 하늘을 하나 고르고, 칸을 눌러 바꿔 보세요.</p></header>
<section class="sn-st" aria-label="하늘"><div class="sn-sky"><img class="on" src="img/snd-rain.webp" alt="" width="1280" height="720"><img alt="" width="1280" height="720"><canvas aria-hidden="true"></canvas>
<div class="sn-now"><button type="button" class="sn-pl big" id="lp-play" aria-pressed="false" aria-label="재생">${PLAY}</button><p><b id="lp-name">장마 창가</b><span id="lp-info"></span></p></div>
<div class="sn-kn" id="lp-wind" role="slider" tabindex="0" aria-label="바람 손잡이. 좌우는 먹먹함과 또렷함, 위아래는 울림" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h10.5a2.5 2.5 0 1 0-2.4-3.2M3 13h15a2.7 2.7 0 1 1-2.6 3.4M3 17h7"/></svg></div>
<p class="sn-ax" aria-hidden="true"><span>먹먹하게</span><span>위로 끌면 울림</span><span>또렷하게</span></p></div>
<div class="sn-ps" role="group" aria-label="하늘 고르기">${PRE.map(([k,t])=>`<button type="button" data-p="${k}"><img src="img/snd-${k}.webp" alt="" width="1280" height="720" decoding="async"><span>${t}</span></button>`).join('')}</div></section>
<div class="sn-tl"><button type="button" class="btn sn-go" id="lp-rnd">하늘에 맡기기</button><button type="button" class="btn line" id="lp-undo" disabled>되돌리기</button><button type="button" class="btn line" id="lp-clr">비우기</button>
<label class="sn-f">빠르기 <input type="range" id="lp-bpm" min="50" max="140" step="1"><output></output></label><label class="sn-f">흔들림 <input type="range" id="lp-sw" min="0" max="100" step="5"><output></output></label>
<label class="sn-f">분위기 <select id="lp-sc"></select></label><label class="sn-f">높이 <select id="lp-key"></select></label></div>
<section class="sn-ed" id="lp-ed" aria-label="칸 편집"><noscript><p>이 쪽은 자바스크립트가 켜져 있어야 움직입니다.</p></noscript></section>
<section class="sn-bg"><h2>뒤에 깔리는 날씨</h2><div id="lp-bg"></div><p><a href="${L('sounds')}">서른 가지 소리 들어 보고 고르기</a></p></section>
<section class="sn-ex"><h2>가져가기</h2><div class="sn-xb"><button type="button" class="btn sn-go" data-x="0">이어지는 루프</button><button type="button" class="btn line" data-x="15">15초 완성곡</button><button type="button" class="btn line" data-x="30">30초 완성곡</button><button type="button" class="btn line" data-x="60">60초 완성곡</button></div>
<p class="sn-hp">루프는 끝과 처음이 맞물려 몇 번을 이어 붙여도 끊기지 않습니다. 완성곡은 소리가 차례로 들어왔다가 잦아듭니다. 모두 WAV 파일입니다.</p>
<div class="sn-rs" id="lp-out" hidden><audio controls></audio><a class="btn sn-go" download>파일 받기</a><button type="button" class="btn line" id="lp-send" hidden>다른 앱으로 보내기</button></div>
<div class="sn-xb"><button type="button" class="btn line" id="lp-save">이 브라우저에 저장</button><button type="button" class="btn line" id="lp-link">주소 복사</button></div><ul class="sn-my" id="lp-my"></ul>
<div class="sn-cd"><h3>이 음악에 쓴 녹음</h3><p class="sn-hp">다른 곳에 올릴 때 설명 칸에 붙여 두면 좋습니다. 우주 소리를 썼다면 출처를 꼭 적어야 합니다.</p><pre id="lp-cred"></pre><button type="button" class="btn line" id="lp-cc">출처 복사</button></div></section>
<section class="sn-cr"><h2>악기는 어디서 왔을까</h2><div class="sn-tb sn-in"><table><thead><tr><th>악기</th><th>원래 소리</th></tr></thead><tbody>${Object.values(INST).map(i=>`<tr><td>${i[0]}</td><td>${names(i[3]).map(esc).join(', ')}</td></tr>`).join('')}</tbody></table></div><p class="sn-hp">「물방울 막대」는 처마 끝 낙숫물 한 방울로, 셈으로 만든 나무 막대의 울림을 때려 얻은 소리입니다. 나머지는 녹음을 자르고, 느리게 하고, 걸러 냈습니다. 소리에 얹히는 울림은 춘천호에서 녹음한 천둥의 꼬리입니다.</p></section>
<button type="button" class="sn-pl big sn-mn" id="lp-mini" aria-pressed="false" aria-label="재생" hidden>${PLAY}</button>
<p class="sn-t" id="lp-say" role="status" aria-live="polite"></p></div></div>`;
 return{here:'loop-studio',url:'loop-studio',title:'날씨 루프 스튜디오 | 날씨위키',og:'sound-og.jpg',desc:'천둥 북, 얼음 베이스, 풍경 가락. 실제 날씨 녹음에서 뽑은 악기로 칸을 눌러 끊김 없는 루프 음악을 만들고 파일로 받습니다.',
  js:`<script>window.SNDD=${json(data())}</script><script src="sound-core.js"></script><script src="loop.js"></script>`,body:css+body};
}
