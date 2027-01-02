// 「여기가 어디게」: 달마다의 비 · 기온 · 낮 길이 같은 단서만 보고 도시를 맞히는 하루 한 문제. 움직임은 where.js, 모양은 where.css
// 도시와 글은 where-cities.mjs, 값은 where-data.mjs(tools/make-where.py), 그림은 힉스필드로 만든 상상도(tools/where-scenes.py)
import {CITIES} from './where-cities.mjs';import {CLIM} from './where-data.mjs';import {project} from './geo.mjs';
// 문제 차례. 하루에 하나씩 예순 날을 돌고 다시 처음으로 온다. 첫 문제는 2026-12-23. 이어지는 두 날은 대륙이 겹치지 않게 놓았다. 차례를 바꾸면 지난 문제의 답이 달라지니 새 도시는 끝에만 붙인다
const ORDER='sanfrancisco kathmandu capetown bergen easterisland sapporo reykjavik mumbai santiago cairo seoul sydney moscow phoenix singapore wellington rome lagos vladivostok nuuk darwin sevilla lhasa manaus khartoum gangneung hilo istanbul fairbanks bangkok puntaarenas marseille hongkong mexicocity perth tromso cherrapunji dakar jeju chicago dubai paris naha buenosaires yakutsk christchurch delhi trieste kunming miami busan london harbin arica manila newyork tokyo geneva seattle beijing'.split(' ');
const EPOCH='2026-12-23',MT=8,MH=508; // 세계 지도 그림(map-world)은 위로 8 을 잘라 낸 508 높이다
const key='wiki';
const file=i=>'wg-'+String((i*37+11)%60).padStart(2,'0'); // 그림 이름만 보고 도시를 알 수 없게 번호를 섞는다
export function where({L,esc,docs,LAND}){
 const ids=CITIES.map(c=>c[0]);
 if(CITIES.length!==60||new Set(ORDER).size!==60||ORDER.some(k=>!ids.includes(k)))throw Error('where: 도시와 문제 차례가 맞지 않는다');
 const D=CITIES.map(([id,ko,land,cont,alias,say,why,src,ds,alt,note],i)=>{const c=CLIM[id];if(!c)throw Error('where: 값이 없는 도시 '+id);
  for(const[t,u]of src)if(!/^https:\/\//.test(u))throw Error('where: 출처 주소 '+id+' '+t);
  const[x,y]=project(...c.g);
  return[id,ko,land,cont,alias,c.g[0],c.g[1],+(x/10).toFixed(2),+((y-MT)/MH*100).toFixed(2),c.p,c.x,c.n,c.s||0,Math.round(c.e),say,why,src,ds.filter(s=>docs.has(s)).map(s=>[docs.get(s).title,L(s)]),alt,note||'',file(i)]});
 const raw=Buffer.from(JSON.stringify({e:EPOCH,o:ORDER.map(k=>ids.indexOf(k)),c:D}));for(let i=0;i<raw.length;i++)raw[i]^=key.charCodeAt(i%4);
 const T=[['비','rain'],['기온','temp'],['낮','day'],['높이','high'],['이야기','say']];
 return{here:'where',url:'where',title:'여기가 어디게 | 날씨위키',og:'where-og.jpg',imgs:['where','where-cloud',...D.map(d=>d[20])],
  desc:'달마다 내리는 비, 기온, 낮의 길이. 날씨 단서만 보고 세계의 도시를 맞혀 보세요. 문제는 하루에 하나씩 바뀝니다.',
  js:`<script>window.WWQ="${raw.toString('base64')}"</script><script src="where.js"></script>`,
  body:`<link rel="stylesheet" href="where.css"><div class="wrap wg" id="wg"><header class="wg-h"><h1>여기가 어디게</h1><p>날씨 단서만 보고 도시를 맞혀 보세요. 틀릴 때마다 구름이 걷히고 단서가 하나씩 열립니다.</p></header>
<noscript><p>이 놀이는 자바스크립트를 켜야 움직입니다.</p></noscript>
<div class="wg-g" hidden>
<figure class="wg-f"><div class="wg-p"><img class="wg-i" alt="" width="1600" height="1200" decoding="async"><div class="wg-c" aria-hidden="true"><img src="img/where-cloud-800.webp" alt="" width="600" height="400"><video muted loop playsinline disablepictureinpicture preload="none" data-src="video/where-cloud.mp4"></video></div><b class="wg-t" hidden></b></div><figcaption></figcaption></figure>
<div class="wg-s">
<section class="wg-r" hidden><h2 tabindex="-1"></h2><p class="wg-rs"></p><div class="wg-rb"></div></section>
<div class="wg-k"><p class="wg-no"></p><div class="wg-tabs" role="tablist" aria-label="단서">${T.map(([t,k],i)=>`<button type="button" role="tab" id="wt${i}" aria-controls="wp" data-k="${k}"><small>${i+1}</small>${t}</button>`).join('')}</div><div class="wg-pn" id="wp" role="tabpanel" tabindex="0"></div></div>
<form class="wg-a" autocomplete="off" novalidate><label for="wq">어느 도시일까요</label><div class="wg-q"><input id="wq" type="text" role="combobox" aria-expanded="false" aria-controls="wl" aria-autocomplete="list" placeholder="도시 이름이나 나라" maxlength="30" spellcheck="false"><button class="btn go" type="submit">답하기</button><ul id="wl" role="listbox" aria-label="도시" hidden></ul></div><p class="wg-m" role="status"></p><button class="btn line wg-n" type="button">모르겠습니다, 다음 단서 보기</button></form>
<section class="wg-l" hidden><h2>내 답에 견주면 정답은</h2><ol></ol></section></div>
<section class="wg-w"><h2>지도에서 고르기</h2><p>점은 문제에 나오는 도시 예순 곳입니다. 짚은 곳에서 가까운 도시를 보여 줍니다.</p><div class="wg-map">${LAND('world',2160,1097)}<div class="wg-d" aria-hidden="true"></div></div><div class="wg-near" role="group" aria-label="짚은 곳에서 가까운 도시"></div></section>
<section class="wg-o"><h2>지난 문제</h2><div class="wg-days"></div><p class="wg-st"></p></section></div>
<section class="wg-src"><h2>값과 그림</h2><p>달마다의 비와 기온, 햇빛, 땅 높이는 세계기상기구의 <a href="https://www.ncei.noaa.gov/archive/accession/0253808" rel="noopener">1991~2020년 기후 평년값</a>(미국 국립환경정보센터 보관, 6.6판)에서 도시마다 관측소 하나를 골라 옮겼습니다. 비에는 눈이 녹은 물도 들어 있습니다. 관측소는 공항에 있는 곳이 많아 시내와 조금 다를 수 있습니다. 낮의 길이는 관측소의 위도로 우리가 셈한 값이고, 거리는 관측소 사이의 직선거리입니다.</p>
<p>그림과 구름 영상은 생성형 AI로 만든 상상도입니다. 그 도시를 찍은 사진이 아닙니다. 문제는 한국 시각 자정에 바뀌고 누구에게나 같습니다. 푼 기록은 이 브라우저에만 남습니다.</p></section></div>`}}
