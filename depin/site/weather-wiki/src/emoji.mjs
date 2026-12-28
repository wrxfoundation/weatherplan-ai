// 날씨 이모티콘: 투명 배경 그림을 모아 보고 저장하는 쪽. 그림은 src/emo/<이름>.png(512, 저장용)와 <이름>.webp(320, 화면용)
// 그림 만들기는 tools/make-emoji.py. 목록에 있어도 그림이 없으면 나오지 않는다. 모양은 emoji.css, 저장과 복사는 emoji.js
import fs from 'node:fs';import path from 'node:path';import {crc32} from 'node:zlib';import {fileURLToPath} from 'node:url';
const DIR=path.join(path.dirname(fileURLToPath(import.meta.url)),'emo');
// 이용 허락 문구(12/28 서우: 출처를 적으면 자유롭게)
const USE='출처를 「날씨위키」로 적으면 개인이 쓰는 것은 물론 일에도 자유롭게 쓸 수 있습니다.';
// 묶음: [이름, [[그림 이름, 이름, 화면 낭독기가 읽는 모습, 이어지는 글(앞에서부터 있는 것 하나)]]]
export const EMO=[
 ['맑은 하늘',[
  ['sun','해','햇살 여덟 가닥이 떠 있는 주황빛 젤리 해',['sunshine-recorder','summer-1994']],
  ['sun-cloud','구름 뒤의 해','하늘색 구름 뒤로 반쯤 보이는 주황빛 해',['blue-sky']],
  ['cloud','구름','속이 비치는 하늘색 젤리 구름',['ten-clouds']],
  ['rainbow','무지개','양끝에 작은 구름이 달린 무지개',['rainbow']],
  ['breeze','바람','끝이 말린 하늘색과 민트색 바람 줄기',['beaufort-scale']],
  ['moon','달밤','작은 별을 곁에 둔 노란 초승달',['wolhajeongin-eclipse']]]],
 ['비와 눈',[
  ['rain','비','물방울을 떨구는 짙은 하늘색 구름',['cheugugi']],
  ['drop','빗방울','커다란 하늘색 물방울 하나',['raindrop-shape','sonagi']],
  ['umbrella','우산','활짝 편 강청색과 민트색 우산',['umbrella-hanway','singin-in-the-rain']],
  ['snow','눈','여섯 갈래로 뻗은 푸른 눈송이',['snow-crystals']],
  ['snowman','눈사람','당근 코에 초록 목도리를 두른 눈사람',['first-snow']],
  ['icicle','고드름','길이가 다른 고드름 네 개',['yangpyeong-coldest-day']]]],
 ['거친 날씨',[
  ['bolt','번개','도톰한 주황빛 번개',['megaflash']],
  ['storm','천둥번개','주황빛 번개가 뻗어 나온 짙은 먹구름',['thunder','catatumbo']],
  ['typhoon','태풍','가운데 눈이 뚫린 하늘색과 옥색 소용돌이',['typhoon-eye','typhoon-names']],
  ['twister','회오리바람','고리를 쌓은 듯 아래로 갈수록 좁아지는 회오리',['fujita']],
  ['hail','우박','하얀 얼음알을 떨구는 하늘색 구름',['hail']],
  ['wave','큰 파도','거품을 달고 둥글게 말린 파도',['draupner-wave-1995','perfect-storm-1991']]]],
 ['철과 하늘',[
  ['blossom','벚꽃','꽃잎 다섯 장의 연분홍 벚꽃',[]],
  ['heat','더위','붉은 젤리가 높이 차오른 온도계',['yangsan-hottest-day']],
  ['maple','단풍','주황빛 단풍잎',[]],
  ['star','별','도톰한 노란 주황빛 별',[]],
  ['fog','안개','겹겹이 누운 뿌연 하늘색 띠',['fog','mujin-fog']],
  ['dust','흙먼지','모래알이 날리는 누런 구름',['hwangsa','black-sunday-1935']]]]];
const ok=k=>fs.existsSync(path.join(DIR,k+'.png'))&&fs.existsSync(path.join(DIR,k+'.webp'));
export const emos=()=>EMO.map(([t,l])=>[t,l.filter(e=>ok(e[0]))]).filter(g=>g[1].length);
const sv=p=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const SAVE=sv('<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 19.500h14"/>'),COPY=sv('<rect x="8.500" y="8.500" width="11" height="11" rx="2"/><path d="M15.500 5.500v-1h-11v11h1"/>');
export function emojiPage({L,ico,esc,docs}){
 const g=emos(),n=g.reduce((s,x)=>s+x[1].length,0),file=(k,t)=>`날씨위키-${t.replace(/ /g,'-')}.png`;
 const cell=([k,t,alt,to])=>{const d=to.find(s=>docs.has(s));return`<li><img src="emo/${k}.webp" width="320" height="320" alt="${esc(alt)}" loading="lazy" decoding="async"><h3>${t}</h3>
<p class="em-b"><a href="emo/${k}.png" download="${file(k,t)}" aria-label="${t} 그림 저장">${SAVE}</a><button type="button" data-emo="emo/${k}.png" aria-label="${t} 그림 복사" hidden>${COPY}</button></p>${d?`<p class="em-d"><a href="${L(d)}">${esc(docs.get(d).title)}</a></p>`:''}</li>`};
 return{here:'emoji',url:'emoji',title:'날씨 이모티콘 | 날씨위키',og:'world-og.jpg',js:'<script src="emoji.js"></script>',desc:`해, 비, 눈, 번개, 태풍까지 날씨 이모티콘 ${n}개를 모았습니다. 배경이 투명한 그림으로 하나씩 저장하거나 한꺼번에 받을 수 있습니다.`,
 body:`<link rel="stylesheet" href="emoji.css"><div class="wrap emp"><div class="head"><div><h1>날씨 이모티콘</h1><p>해와 구름부터 태풍과 안개까지, 말랑한 젤리로 빚은 날씨 ${n}개입니다. 저장하면 배경이 투명한 그림(PNG, 가로세로 512픽셀)으로 받습니다. 이름 아래에는 그 날씨를 다룬 글을 이어 두었습니다.</p></div>
<a class="btn line" href="emo/weather-emoji.zip" download="날씨위키-이모티콘.zip">${SAVE}${n}개 한꺼번에 받기</a></div>
${g.map(([t,l])=>`<section><h2>${t}</h2><ul class="em">${l.map(cell).join('')}</ul></section>`).join('')}
<p class="fine">그림은 생성형 AI로 만들었습니다.${USE?' '+USE:''}</p></div>`}}
// ── 묶음 파일: 그림은 이미 눌려 있어 그대로 담기만 한다(무압축 zip, 이름은 UTF-8)
export function emojiFiles(out){
 const to=path.join(out,'emo'),parts=[],dir=[];let at=0;fs.mkdirSync(to,{recursive:true});
 for(const[k,t]of emos().flatMap(x=>x[1])){for(const e of['.png','.webp'])fs.copyFileSync(path.join(DIR,k+e),path.join(to,k+e));
  const b=fs.readFileSync(path.join(DIR,k+'.png')),nm=Buffer.from(`날씨위키-${t.replace(/ /g,'-')}.png`),h=Buffer.alloc(26);
  h.writeUInt16LE(20,0);h.writeUInt16LE(0x800,2);h.writeUInt16LE(0x5d9c,8)/* 2026-12-28 */;h.writeUInt32LE(crc32(b),10);h.writeUInt32LE(b.length,14);h.writeUInt32LE(b.length,18);h.writeUInt16LE(nm.length,22);
  const c=Buffer.alloc(14);c.writeUInt32LE(at,10);dir.push(Buffer.from('PK\x01\x02\x14\x00','latin1'),h,c,nm);parts.push(Buffer.from('PK\x03\x04','latin1'),h,nm,b);at+=30+nm.length+b.length}
 const d=Buffer.concat(dir),n=emos().reduce((s,x)=>s+x[1].length,0),e=Buffer.alloc(22);e.write('PK\x05\x06',0,'latin1');e.writeUInt16LE(n,8);e.writeUInt16LE(n,10);e.writeUInt32LE(d.length,12);e.writeUInt32LE(at,16);
 fs.writeFileSync(path.join(to,'weather-emoji.zip'),Buffer.concat([...parts,d,e]))}
