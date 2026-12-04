// 쓰는 법: node deco_rects.js <덱 폴더> [판 이름=소개] [결과=img/deco-rects.json]
//   intro.py 로 variants/소개.html 을, 마스터 덱은 build.py 로 variants/<판>.html 을 만든 뒤.
//   회사별 판은 결과를 img/deco-rects-<판>.json 으로 따로 받아 deco_blur.py <덱 폴더> <판> 에 넘긴다.
// 배경 그림(.deco)과 그 위에 겹치는 반투명 패널의 자리(슬라이드 좌표, CSS px)를 <덱 폴더>/img/deco-rects.json 에 적는다.
// deco_blur.py 가 이 자리만 흐리게 한 배경 그림을 만든다(패널 뒤가 뭉개져 보이는 효과 — Slides 가 backdrop-filter 를 쓰지 않아 그림에 미리 굽는다).
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const d=process.argv[2];const key=process.argv[3]||'소개';const outp=process.argv[4]||'img/deco-rects.json';const b=await chromium.launch();
 const p=await b.newPage({viewport:{width:1920,height:1080}});
 await p.goto('file://'+d+'/variants/'+encodeURIComponent(key)+'.html');await p.waitForTimeout(1200);
 const out=await p.evaluate(()=>{const o={};document.querySelectorAll('section').forEach(s=>{const dc=s.querySelector(':scope>img.deco');if(!dc)return;
  const sr=s.getBoundingClientRect();const rr=e=>{const r=e.getBoundingClientRect();return {x:r.left-sr.left,y:r.top-sr.top,w:r.width,h:r.height,r:parseFloat(getComputedStyle(e).borderTopLeftRadius)||0};};
  const ps=[...s.querySelectorAll('.row>.card,.grid3>.card,.grid2>.card,.flow>.card,.chips>.chip')].filter(e=>{const st=getComputedStyle(e).backgroundColor+getComputedStyle(e).backgroundImage;return /rgba/.test(st);}).map(rr);
  o[s.id]={deco:Object.assign(rr(dc),{src:dc.getAttribute('src')}),panels:ps};});return o;});
 fs.writeFileSync(d+'/'+outp,JSON.stringify(out,null,1));console.log(Object.keys(out).map(k=>k+':'+out[k].panels.length).join(' '));await b.close();})();
