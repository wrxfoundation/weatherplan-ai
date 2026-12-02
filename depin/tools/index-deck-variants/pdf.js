// 쓰는 법: node pdf.js <덱 폴더>  — build.py 가 만든 variants/<회사>.html 을 넘침 점검 뒤 PDF 로 뽑는다(쪽 크기 1920×1080).
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const d=process.argv[2];
 for(const key of JSON.parse(require('fs').readFileSync(d+'/variants/keys.json','utf8'))){
  const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:0.4});
  await p.goto('file://'+d+'/variants/'+encodeURIComponent(key)+'.html');await p.waitForTimeout(1200);
  await p.evaluate(()=>document.querySelectorAll('section').forEach(s=>{let flow=false;for(const c of s.children){const pos=getComputedStyle(c).position;if(pos!=='absolute')flow=true;else if(!flow)c.style.zIndex='-1';}}));
  const r=await p.evaluate(()=>Array.from(document.querySelectorAll('section')).map(s=>{const sr=s.getBoundingClientRect();let mb=0,iss=[];
   s.querySelectorAll('p,h1,h2,h3,.card').forEach(e=>{if(e.closest('.foot,.cfoot'))return;const r=e.getBoundingClientRect();if(!r.width)return;mb=Math.max(mb,r.bottom-sr.top);if(r.right-sr.left>1793)iss.push('X '+e.textContent.slice(0,10));if(e.tagName!=='DIV'&&e.scrollWidth>e.clientWidth+1)iss.push('OVF '+e.textContent.slice(0,10));});
   const d=s.querySelector('.deco');if(d){const dr=d.getBoundingClientRect();s.querySelectorAll('.kick,h2').forEach(e=>{const r=e.getBoundingClientRect();const tr=document.createRange();tr.selectNodeContents(e);const t=e.matches('.kick,h2')?tr.getBoundingClientRect():r;if(t.right>dr.left&&t.left<dr.right&&t.bottom>dr.top&&t.top<dr.bottom)iss.push('DECO-HIT '+e.className+e.tagName);});}
   const ws=[...s.querySelectorAll('.row>.card')].map(c=>Math.round(c.getBoundingClientRect().width));
   return (mb>925||iss.length||new Set(ws).size>1)?s.id+' bottom '+Math.round(mb)+' w'+[...new Set(ws)].join('/')+' '+iss.join('|'):null;}).filter(Boolean));
  console.log(key,r.length?r.join(' ; '):'ok');
  const pre={'KRX':'m','KIS자산평가':'k','한국자산평가':'a','에프앤가이드':'f','한국경제신문':'h','딥서치':'ds','아크로스테크놀로지스':'ak','NH투자증권':'nh','연합인포맥스':'ym','한국화재보험협회':'kf'}[key]||'x';
  const ids=key==='KRX'?['summary','climate','why-now','kweather','roles','precedent','steps']:['cover','summary','roles','precedent','steps','ask'];
  for(const id of ids){await p.locator('#'+id).screenshot({path:d+'/variants/'+pre+'-'+id+'.png'});}
  await p.pdf({path:d+'/variants/날씨 지수 공동 개발 제안 - '+(key==='KRX'?'한국거래소':key)+'.pdf',width:'1920px',height:'1080px',printBackground:true});
  await p.close();}
 await b.close();})();
