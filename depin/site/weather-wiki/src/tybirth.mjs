// 「내 생일의 태풍」: 날짜를 넣으면 1951년부터 그 날짜에 있던 태풍을 모두 찾아 지도에 그린다. 움직임은 tybirth.js, 모양은 newpages.css, 자료는 tybirth-data.js(tools/make-tybirth.py)
// 지도(map-wp)의 범위: 동경 100~180도, 북위 0~55도. tools/make-map.py 의 wp, src/tybirth.js 의 셈과 같다
import fs from 'node:fs';
export const TW=640,TH=498;
// 문서가 있는 태풍: 「해-번호」 → [문서, 부르는 이름]. 이름은 그 문서에 적힌 대로 쓴다
const DOC={'1959-14':['typhoon-sarah-1959','사라'],'1959-15':['isewan-1959','베라'],'1975-3':['banqiao-1975','니나'],'1979-20':['typhoon-tip-1979','팁'],'2002-15':['rusa-gangneung-870mm','루사'],'2003-14':['typhoon-maemi-2003','매미'],'2013-30':['haiyan-2013','하이옌'],'2022-11':['typhoon-hinnamnor-2022','힌남노']};
export function tybirth({L,esc,docs,LAND}){
 const W=JSON.parse((s=>s.slice(s.indexOf('=')+1,s.lastIndexOf(';')))(fs.readFileSync(new URL('./tybirth-data.js',import.meta.url),'utf8')));
 for(const k in DOC)if(!W.some(o=>o[0]+'-'+o[1]===k&&(!o[3]||o[3]===DOC[k][1])))throw Error('tybirth: '+k+' 가 자료에 없다');
 const D=Object.fromEntries(Object.entries(DOC).map(([k,[s,n]])=>[k,docs.has(s)?[n,L(s),docs.get(s).title]:[n]])),n=W.length.toLocaleString('ko-KR');
 return{here:'my',url:'birthday-typhoon',title:'내 생일의 태풍 | 날씨위키',og:'my-og.jpg',imgs:['map-wp','map-wp-d'],
  desc:`생일을 넣으면 그 날짜에 북서태평양을 지나던 태풍을 1951년부터 모두 찾아 지도에 길을 그려 줍니다.`,
  js:`<script>window.WWD=${JSON.stringify(D).replace(/</g,'\\u003c')}</script><script src="tybirth-data.js"></script><script src="tybirth.js"></script>`,
  body:`<link rel="stylesheet" href="newpages.css"><div class="wrap np" id="ty"><header class="nph"><h1>내 생일의 태풍</h1><p>1951년부터 있었던 태풍 ${n}개 가운데, 내 생일과 같은 날짜에 바다를 건너던 태풍을 찾아봅니다.</p></header>
<noscript><p>이 쪽은 자바스크립트를 켜야 움직입니다.</p></noscript>
<div class="tyg"><form id="tf" autocomplete="off" novalidate><div class="tyf"><label>달<input name="m" inputmode="numeric" maxlength="2" placeholder="9" required></label><label>날<input name="d" inputmode="numeric" maxlength="2" placeholder="12" required></label><label>태어난 해<input name="y" inputmode="numeric" maxlength="4" placeholder="안 넣어도 됨"></label></div><button class="btn go" type="submit">태풍 찾기</button><p id="tm" role="status"></p><p class="fine">양력으로 넣어 주세요. 넣은 날짜는 이 기기 밖으로 나가지 않습니다.</p></form>
<section class="tyh" id="tr" hidden aria-live="polite"><h2 tabindex="-1"></h2><p></p><div class="tyq" role="group" aria-label="골라 보기"></div></section>
<figure class="tyw" hidden><div class="tyb">${LAND('wp',1800,1401)}<svg viewBox="0 0 ${TW} ${TH}" preserveAspectRatio="none" role="img" aria-label="그날 있던 태풍의 자리와 고른 태풍의 길"><g class="to"></g><g class="tt"></g><g class="tp"></g></svg><b class="tyl" hidden></b></div>
<div class="tys"><button class="btn line" type="button" data-play>길 따라가기</button><input type="range" min="0" max="1" value="0" step="1" aria-label="태풍의 하루하루"><output></output></div>
<figcaption>굵을수록 중심기압이 낮은 때입니다. 점선은 태풍이 되기 전이거나 힘을 잃은 뒤이고, 밝은 선은 같은 날짜에 있던 다른 태풍이 그 하루 동안 간 길입니다. 밝은 선을 누르면 그 태풍으로 바뀝니다.</figcaption></figure>
<section class="typ" hidden><p class="tyk"></p><h2></h2><p class="tyt"></p><dl class="nums"></dl><p class="tya"></p></section>
<section class="tyy" hidden><h2>이날 태풍이 있던 해</h2><div class="tyc"></div><p class="tyx" aria-hidden="true"><i class="n1"></i>한 개<i class="n2"></i>두 개<i class="n3"></i>세 개 이상<span hidden><i class="me"></i>태어난 해</span></p></section></div>
<section class="src"><h2>어떻게 찾았나</h2><p>일본 기상청이 확정한 태풍 경로 자료<a href="https://www.jma.go.jp/jma/jma-eng/jma-center/rsmc-hp-pub-eg/besttrack.html" rel="noopener">(RSMC Best Track Data)</a>를 가공했습니다. 1951년부터 2026년까지이고, 2026년은 12월 14일에 나온 판에 든 것까지입니다. 여섯 시간마다 적힌 자리를 우리 시각으로 바꾼 뒤, 태풍의 힘(바람이 초속 17m 안팎을 넘는 때)을 지니고 있던 날만 그날의 태풍으로 셌습니다. 도시까지의 거리와 방향, 태풍으로 지낸 시간은 날씨위키가 셈한 값입니다.</p>
<p>한글 이름은 기상청 <a href="https://www.kma.go.kr/download_01/typhoon/typwhitebook_2025.pdf" rel="noopener">태풍백서</a>에서 확인한 것만 적었습니다. 확인하지 못한 이름과 1999년까지의 이름은 영문 그대로 둡니다. 많은 사람이 숨진 태풍도 섞여 있습니다. 날씨위키에 문서가 있는 태풍은 그 이야기로 이어 두었습니다.</p>${docs.has('typhoon-names')?`<p><a href="${L('typhoon-names')}">태풍 이름은 누가 지을까</a> · <a href="${L('my')}">내가 태어난 날의 날씨</a> · <a href="${L('lab')}">날씨 실험실</a></p>`:''}</section></div>`}}
