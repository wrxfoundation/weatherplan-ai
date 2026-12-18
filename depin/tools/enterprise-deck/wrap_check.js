// 쓰는 법: node wrap_check.js <덱 폴더>   (intro.py 로 variants/소개.html 을 만든 뒤, deco_rects.js 전에)
// 패널 뒤 블러 그림(deco_blur.py)은 variants/소개.html 을 크롬으로 그린 카드 자리에 맞춰 굽는다.
// 그런데 Slides 뷰어는 word-break(keep-all)를 버려 한글을 글자 사이에서도 줄바꿈한다 → 카드가 더 짧아지면
// 블러가 카드 아래로 번진다(12/6 서우 「우측 2개 패널 아래 블러 효과가 번진다」 — 더본코리아 · 코웨이 한 장 요약).
// 이 점검은 keep-all 그대로 · 끈 상태 두 번 그려 블러 패널 자리가 같은지 본다. 다르면 0 이 아닌 값으로 끝난다.
// 고치는 법: 카드 글을 줄여 두 경우 줄 수를 같게 하거나, 카드에 box-sizing:border-box;min-height:<keep-all 높이>px.
const {chromium}=require('playwright');
(async()=>{const d=process.argv[2].replace(/\/$/,'');const b=await chromium.launch();const R={};
for (const mode of ['keep','normal']){
 const p=await b.newPage({viewport:{width:1920,height:1080}});
 await p.goto('file://'+d+'/variants/'+encodeURIComponent('소개')+'.html');
 if(mode==='normal') await p.addStyleTag({content:'*{word-break:normal!important}'});
 await p.waitForTimeout(1000);
 R[mode]=await p.evaluate(()=>{const o={};document.querySelectorAll('section').forEach(s=>{const dc=s.querySelector(':scope>img.deco');if(!dc)return;
  const sr=s.getBoundingClientRect();
  o[s.id]=[...s.querySelectorAll('.row>.card,.grid3>.card,.grid2>.card,.flow>.card,.chips>.chip')].filter(e=>/rgba/.test(getComputedStyle(e).backgroundColor+getComputedStyle(e).backgroundImage)).map(e=>{const r=e.getBoundingClientRect();return Math.round(r.top-sr.top)+'+'+Math.round(r.height)}).join(' ');});return o;});
 await p.close();}
await b.close();
const bad=Object.keys(R.keep).filter(k=>R.keep[k]!==R.normal[k]);
if(!bad.length){console.log('wrap ok');return;}
for(const k of bad) console.log('MISMATCH',k,'keep-all',R.keep[k],'| viewer',R.normal[k]);
process.exit(1);})();
