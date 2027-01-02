// 날씨 이모티콘: 투명 배경 그림을 스타일별로 모아 보고 저장하는 쪽. 그림은 src/emo/<스타일>/<이름>.png(512, 저장용)와 .webp(320, 화면용)
// 그림 만들기는 tools/make-emoji.py. 목록에 있어도 그림이 없으면 나오지 않는다. 모양은 emoji.css, 고르기 · 저장 · 복사는 emoji.js
import fs from 'node:fs';import path from 'node:path';import {crc32} from 'node:zlib';import {fileURLToPath} from 'node:url';
const DIR=path.join(path.dirname(fileURLToPath(import.meta.url)),'emo');
// 이용 허락 문구(12/28 서우: 출처를 적으면 자유롭게)
const USE='출처를 「날씨위키」로 적으면 개인이 쓰는 것은 물론 일에도 자유롭게 쓸 수 있습니다.';
// 이어지는 글: 그림 이름마다 앞에서부터 있는 글 하나. 꼭 맞는 글이 없으면 비워 둔다
const DOC={sun:['sunshine-recorder','summer-1994'],'sun-cloud':['blue-sky'],cloud:['ten-clouds'],rainbow:['rainbow'],breeze:['beaufort-scale'],moon:['wolhajeongin-eclipse'],rain:['cheugugi'],drop:['raindrop-shape','sonagi'],umbrella:['umbrella-hanway','singin-in-the-rain'],snow:['snow-crystals'],snowman:['first-snow'],icicle:['yangpyeong-coldest-day'],bolt:['megaflash'],storm:['thunder','catatumbo'],typhoon:['typhoon-eye','typhoon-names'],twister:['fujita'],hail:['hail'],wave:['draupner-wave-1995','perfect-storm-1991'],heat:['yangsan-hottest-day'],fog:['fog','mujin-fog'],dust:['hwangsa','black-sunday-1935'],
 icepop:['popsicle-1905'],dew:['morning-dew-song'],'moon-cloud':['crescent-moon-cloud'],'moon-rain':['du-fu-night-rain'],aurora:['aurora'],crystal:['snow-crystals'],'snow-cloud':['snow-country'],sunset:['red-sky'],
 'sun-rain':['fox-wedding'],'rainbow-rain':['rainbow'],'rainbow-sun':['rainbow'],'moon-snow':['snow-country'],sleet:['freezing-rain'],'rain-bolt':['thunder','catatumbo'],blizzard:['blizzard-1888'],'rain-wind':['typhoon-names'],'hail-bolt':['hail'],cold:['vostok-1983'],'sun-fog':['fog'],'moon-fog':['mujin-fog']};
// 스타일: [이름, 보이는 이름, 한 줄, [[묶음 이름, [[그림 이름, 이름, 화면 낭독기가 읽는 모습]]]]]
export const SETS=[
 ['jelly','젤리','윤이 나고 속이 비치는 과일 젤리',[
  ['맑은 하늘',[['sun','해','햇살 여덟 가닥이 떠 있는 주황빛 해'],['sun-cloud','구름 뒤의 해','하늘색 구름 뒤로 반쯤 보이는 주황빛 해'],['cloud','구름','속이 비치는 하늘색 구름'],['rainbow','무지개','양끝에 작은 구름이 달린 무지개'],['breeze','바람','끝이 말린 하늘색과 민트색 바람 줄기'],['moon','달밤','작은 별을 곁에 둔 노란 초승달']]],
  ['비와 눈',[['rain','비','물방울을 떨구는 짙은 하늘색 구름'],['drop','빗방울','커다란 하늘색 물방울 하나'],['umbrella','우산','활짝 편 강청색과 민트색 우산'],['snow','눈','여섯 갈래로 뻗은 푸른 눈송이'],['snowman','눈사람','당근 코에 초록 목도리를 두른 눈사람'],['icicle','고드름','길이가 다른 고드름 네 개']]],
  ['거친 날씨',[['bolt','번개','도톰한 주황빛 번개'],['storm','천둥번개','주황빛 번개가 뻗어 나온 짙은 먹구름'],['typhoon','태풍','가운데 눈이 뚫린 하늘색과 옥색 소용돌이'],['twister','회오리바람','고리를 쌓은 듯 아래로 갈수록 좁아지는 회오리'],['hail','우박','하얀 얼음알을 떨구는 하늘색 구름'],['wave','큰 파도','거품을 달고 둥글게 말린 파도']]],
  ['철과 하늘',[['blossom','벚꽃','꽃잎 다섯 장의 연분홍 벚꽃'],['heat','더위','붉은 젤리가 높이 차오른 온도계'],['maple','단풍','주황빛 단풍잎'],['star','별','도톰한 노란 주황빛 별'],['fog','안개','겹겹이 누운 뿌연 하늘색 띠'],['dust','흙먼지','모래알이 날리는 누런 구름']]],
  ['날씨 채비',[['boots','장화','속이 비치는 하늘색 장화 한 켤레'],['fan','부채','둥근 민트색 부채'],['sunglasses','선글라스','호박색 테의 둥근 선글라스'],['mittens','벙어리장갑','끈으로 이어진 주황빛 벙어리장갑 한 켤레'],['icepop','아이스바','한 입 베어 문 하늘색과 민트색 아이스바'],['pinwheel','바람개비','하늘색과 민트색, 주황빛 날개의 바람개비']]]]],
 ['mix','점토','보드라운 점토로 빚은 섞인 날씨와 밤 날씨',[
  ['낮에 섞인 날씨',[['sun-rain','해와 비','해가 난 채로 비를 뿌리는 흰 구름'],['sun-snow','해와 눈','해가 난 채로 눈을 뿌리는 흰 구름'],['sun-bolt','해와 번개','해 앞의 흰 구름에서 뻗은 노란 번개'],['sun-wind','해와 바람','초록 바람 줄기가 스치는 해'],['rainbow-rain','비와 무지개','무지개를 등지고 비를 뿌리는 흰 구름'],['rainbow-sun','해와 무지개','한쪽에 해, 한쪽에 구름을 둔 무지개']]],
  ['밤 날씨',[['moon-cloud','달과 구름','흰 구름 뒤로 뜬 초승달'],['moon-rain','밤비','초승달 아래 비를 뿌리는 흰 구름'],['moon-snow','밤눈','초승달 아래 눈을 뿌리는 흰 구름'],['moon-bolt','밤번개','초승달 아래 번개가 뻗은 흰 구름'],['moon-wind','밤바람','초록 바람 줄기가 스치는 초승달'],['stars','별밤','작은 구름 위에 뜬 별 세 개']]],
  ['궂은 날씨',[['sleet','진눈깨비','빗방울과 눈송이를 함께 떨구는 먹구름'],['rain-bolt','천둥비','번개 옆으로 비가 떨어지는 먹구름'],['blizzard','눈보라','바람 줄기와 눈송이가 함께 부는 먹구름'],['rain-wind','비바람','바람 줄기와 비가 함께 부는 먹구름'],['hail-bolt','번개와 우박','번개 옆으로 하얀 우박이 떨어지는 먹구름'],['cold','강추위','파란 기둥이 낮게 내려간 온도계와 눈송이']]],
  ['하루의 하늘',[['sunrise','해돋이','푸른 파도 위로 떠오르는 해'],['sunset','해넘이','초록 언덕 뒤로 지는 붉은 해'],['full-moon','보름달','얕은 구덩이가 있는 둥근 보름달'],['shooting-star','별똥별','하늘색 꼬리를 끄는 노란 별'],['sun-fog','안개 낀 아침','아래쪽이 안개 띠에 가린 해'],['moon-fog','안개 낀 밤','아래쪽이 안개 띠에 가린 초승달']]]]],
 ['holo','홀로그램','보는 자리마다 빛깔이 도는 얇은 유리',[['',[['sun','해','햇살 열두 가닥이 물결치는 유리 해'],['cloud','구름','바닥이 평평한 무지갯빛 유리 구름'],['rain','비','물방울 다섯 개를 떨구는 무지갯빛 구름'],['rainbow','무지개','양끝에 작은 구름이 달린 파스텔빛 무지개'],['snow','눈','여섯 갈래의 무지갯빛 눈송이'],['bolt','번개','모서리가 둥근 무지갯빛 번개'],['typhoon','태풍','가운데 눈이 뚫린 무지갯빛 소용돌이'],['moon','초승달','민트와 연보라가 도는 초승달'],['star','별','민트와 연보라가 도는 별'],['drop','물방울','비눗방울처럼 빛깔이 도는 물방울'],['aurora','오로라','별 세 개 아래 물결치며 드리운 초록과 연보랏빛 커튼'],['crystal','얼음 결정','여러 갈래로 솟은 육각기둥 얼음 결정']]]]],
 ['gem','보석','각을 살려 깎은 맑은 보석',[['',[['sun','해','호박색 보석을 깎은 해'],['cloud','구름','면마다 빛깔이 다른 투명한 구름'],['rain','비','보석 물방울 네 개를 떨구는 구름'],['rainbow','무지개','면을 깎은 옅은 빛깔의 무지개'],['snow','눈','가지 끝이 뾰족한 하늘색 보석 눈송이'],['bolt','번개','호박색 보석을 깎은 번개'],['drop','물방울','짙은 하늘색 보석 물방울'],['umbrella','우산','파랑과 초록 보석을 이어 붙인 우산'],['icicle','고드름','투명한 보석 고드름'],['moon','초승달','호박색 보석을 깎은 초승달'],['star','별','호박색 보석을 깎은 별'],['maple','단풍','주황빛 보석을 깎은 단풍잎']]]]],
 ['pearl','진주','진주알과 자개를 엮은 장신구 느낌',[['',[['sun','해','황금빛 진주에 자개 햇살을 두른 해'],['cloud','구름','크고 작은 진주가 뭉친 구름'],['rain','비','진주 구름에서 떨어지는 청록 자개 물방울'],['drop','물방울','청록 자개로 깎은 물방울'],['umbrella','우산','흰 자개와 청록 자개를 이어 붙인 우산'],['snow','눈','진주알을 꿴 눈송이'],['breeze','바람','끝이 말린 흰 자개 바람 줄기'],['wave','큰 파도','진주 거품이 붙은 청록 자개 파도'],['moon','초승달','물결무늬 자개로 깎은 초승달'],['star','별','흰 자개로 깎은 별'],['blossom','벚꽃','금빛 진주 꽃술이 달린 분홍 자개 벚꽃'],['dew','이슬','진주 이슬이 맺힌 초록 자개 잎']]]]],
 ['metal','액체 금속','거울처럼 비치는 은과 구리',[['',[['sun','해','물결치는 햇살을 두른 구릿빛 해'],['cloud','구름','거울처럼 비치는 은빛 구름'],['bolt','번개','구릿빛 번개'],['snow','눈','은빛 눈송이'],['breeze','바람','끝이 말린 은빛 바람 줄기'],['typhoon','태풍','가운데 눈이 뚫린 은빛 소용돌이'],['twister','회오리바람','은빛 고리를 쌓은 회오리'],['wave','큰 파도','금속 방울이 튀는 푸른 은빛 파도'],['drop','물방울','푸른 은빛 물방울'],['heat','온도계','구릿빛 기둥이 높이 오른 은빛 온도계'],['moon','초승달','은빛 초승달'],['star','별','구릿빛 별']]]]],
 ['water','수채','먹선에 물감이 번진 작은 그림',[['',[['sun-cloud','구름 뒤의 해','흰 구름 뒤로 햇살을 뻗는 해'],['cloud','뭉게구름','높이 솟은 여름 뭉게구름'],['rain','비','빗줄기를 뿌리는 잿빛 구름'],['snow-cloud','눈','눈송이를 뿌리는 옅은 구름'],['rainbow','무지개','작은 구름에서 솟아 휘어진 무지개'],['storm','천둥번개','주황빛 번개가 뻗은 남빛 먹구름'],['umbrella','우산','빗방울이 튀는 파랑과 민트색 우산'],['breeze','바람','초록 잎과 단풍잎을 싣고 휘도는 바람'],['fog','안개','전나무 세 그루를 감싼 안개'],['sunset','노을','바다로 지며 물에 비치는 주황빛 해'],['moon','달밤','남빛 구름에 걸린 초승달과 별'],['blossom','벚꽃','꽃잎 두 장이 날리는 벚꽃 가지']]]]]];
const ok=(s,k)=>['.png','.webp'].every(e=>fs.existsSync(path.join(DIR,s,k+e)));
const sets=()=>SETS.map(([s,t,d,g])=>({s,t,d,g:g.map(([h,l])=>[h,l.filter(e=>ok(s,e[0]))]).filter(x=>x[1].length)})).map(x=>({...x,l:x.g.flatMap(y=>y[1])})).filter(x=>x.l.length);
const file=(st,t)=>`날씨위키-${st}-${t}`.replace(/ /g,'-')+'.png';
const sv=p=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const SAVE=sv('<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 19.500h14"/>'),COPY=sv('<rect x="8.500" y="8.500" width="11" height="11" rx="2"/><path d="M15.500 5.500v-1h-11v11h1"/>');
export function emojiPage({L,esc,docs}){
 const S=sets(),n=S.reduce((a,x)=>a+x.l.length,0);
 const cell=x=>([k,t,alt])=>{const d=(DOC[k]||[]).find(s=>docs.has(s)),u=`emo/${x.s}/${k}`;return`<li><img src="${u}.webp" width="320" height="320" alt="${esc(alt)}" loading="lazy" decoding="async"><h${x.g[0][0]?4:3}>${t}</h${x.g[0][0]?4:3}>
<p class="em-b"><a href="${u}.png" download="${file(x.t,t)}" aria-label="${t} 그림 저장">${SAVE}</a><button type="button" data-emo="${u}.png" aria-label="${t} 그림 복사" hidden>${COPY}</button></p>${d?`<p class="em-d"><a href="${L(d)}">${esc(docs.get(d).title)}</a></p>`:''}</li>`};
 // 스타일 단추의 얼굴: 구름이 있으면 구름, 없으면 첫 그림
 const face=x=>`emo/${x.s}/${(x.s==='mix'&&ok('mix','moon-cloud')?'moon-cloud':(x.l.find(e=>e[0]==='cloud')||x.l[0])[0])}.webp`;
 return{here:'emoji',url:'emoji',title:'날씨 이모티콘 | 날씨위키',og:'world-og.jpg',js:'<script src="emoji.js"></script>',desc:`해, 비, 눈, 번개, 태풍을 ${S.map(x=>x.t).join(', ')} 스타일로 그린 날씨 이모티콘 ${n}개입니다. 배경이 투명한 그림으로 저장할 수 있습니다.`,
 body:`<link rel="stylesheet" href="emoji.css"><div class="wrap emp"><h1>날씨 이모티콘</h1><p class="em-i">스타일 ${S.length}가지, 모두 ${n}개입니다. 저장하면 배경이 투명한 그림(PNG, 가로세로 512픽셀)으로 받습니다. 그 날씨를 다룬 글이 있으면 이름 아래에 이어 두었습니다.</p>
<nav class="em-n" aria-label="이모티콘 스타일">${S.map((x,i)=>`<a href="#${x.s}"${i?'':' aria-current="true"'}><img src="${face(x)}" width="320" height="320" alt=""><span>${x.t}</span><small>${x.l.length}개</small></a>`).join('')}</nav>
${S.map((x,i)=>`<section id="${x.s}"${i?'':' class="on"'}><div class="em-h"><div><h2>${x.t}</h2><p>${x.d}</p></div><a class="btn line" href="emo/${x.s}.zip" download="날씨위키-${x.t.replace(/ /g,'-')}-이모티콘.zip">${SAVE}${x.l.length}개 한꺼번에 받기</a></div>
${x.g.map(([h,l])=>`${h?`<h3 class="em-g">${h}</h3>`:''}<ul class="em">${l.map(cell(x)).join('')}</ul>`).join('')}</section>`).join('')}
<p class="fine">그림은 생성형 AI로 만들었습니다. ${USE}</p></div>`}}
// ── 스타일마다 묶음 파일 하나: 그림은 이미 눌려 있어 그대로 담기만 한다(무압축 zip, 이름은 UTF-8)
export function emojiFiles(out){
 for(const x of sets()){const to=path.join(out,'emo',x.s),parts=[],dir=[];let at=0;fs.mkdirSync(to,{recursive:true});
  for(const[k,t]of x.l){for(const e of['.png','.webp'])fs.copyFileSync(path.join(DIR,x.s,k+e),path.join(to,k+e));
   const b=fs.readFileSync(path.join(DIR,x.s,k+'.png')),nm=Buffer.from(file(x.t,t)),h=Buffer.alloc(26);
   h.writeUInt16LE(20,0);h.writeUInt16LE(0x800,2);h.writeUInt16LE(0x5d9c,8)/* 2026-12-28 */;h.writeUInt32LE(crc32(b),10);h.writeUInt32LE(b.length,14);h.writeUInt32LE(b.length,18);h.writeUInt16LE(nm.length,22);
   const c=Buffer.alloc(14);c.writeUInt32LE(at,10);dir.push(Buffer.from('PK\x01\x02\x14\x00','latin1'),h,c,nm);parts.push(Buffer.from('PK\x03\x04','latin1'),h,nm,b);at+=30+nm.length+b.length}
  const d=Buffer.concat(dir),e=Buffer.alloc(22);e.write('PK\x05\x06',0,'latin1');e.writeUInt16LE(x.l.length,8);e.writeUInt16LE(x.l.length,10);e.writeUInt32LE(d.length,12);e.writeUInt32LE(at,16);
  fs.writeFileSync(path.join(out,'emo',x.s+'.zip'),Buffer.concat([...parts,d,e]))}}
