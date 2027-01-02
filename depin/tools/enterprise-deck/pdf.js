// 쓰는 법: node pdf.js <덱 폴더>
// build.py 가 만든 variants/<회사>.html 을 넘침 점검 뒤 PDF(쪽 크기 1920×1080)와 미리보기 그림으로 뽑는다.
const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{const b=await chromium.launch();const d=process.argv[2];
 const keys=JSON.parse(fs.readFileSync(d+'/variants/keys.json','utf8'));
 let bad=0;
 for(const key of keys){
  const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:0.5});
  await p.goto('file://'+d+'/variants/'+encodeURIComponent(key)+'.html');await p.waitForTimeout(1200);
  // 슬라이드 규칙: 흐름 글보다 앞에 놓인 절대 위치 요소는 배경 층
  await p.evaluate(()=>document.querySelectorAll('section').forEach(s=>{let flow=false;for(const c of s.children){const pos=getComputedStyle(c).position;if(pos!=='absolute')flow=true;else if(!flow)c.style.zIndex='-1';}}));
  const r=await p.evaluate(()=>Array.from(document.querySelectorAll('section')).map(s=>{const sr=s.getBoundingClientRect();let mb=0,iss=[];
   s.querySelectorAll('p,h1,h2,h3,li,.card').forEach(e=>{if(e.closest('.foot,.cfoot'))return;const r=e.getBoundingClientRect();if(!r.width)return;mb=Math.max(mb,r.bottom-sr.top);if(r.right-sr.left>1793)iss.push('X '+e.textContent.slice(0,12));if(e.tagName!=='DIV'&&e.scrollWidth>e.clientWidth+1)iss.push('OVF '+e.textContent.slice(0,12));});
   const d=s.querySelector('.deco');if(d){const dr=d.getBoundingClientRect();s.querySelectorAll('.kick,h2').forEach(e=>{const tr=document.createRange();tr.selectNodeContents(e);const t=tr.getBoundingClientRect();if(t.right>dr.left&&t.left<dr.right&&t.bottom>dr.top&&t.top<dr.bottom)iss.push('DECO-HIT '+e.className+e.tagName);});}
   const ws=[...s.querySelectorAll('.row>.card')].map(c=>Math.round(c.getBoundingClientRect().width));
   const lim=s.classList.contains('full')?952:925;
   return (mb>lim||iss.length||new Set(ws).size>1)?s.id+' bottom '+Math.round(mb)+' w'+[...new Set(ws)].join('/')+' '+iss.join('|'):null;}).filter(Boolean));
  if(r.length)bad++;
  console.log(key,r.length?r.join(' ; '):'ok');
  fs.mkdirSync(d+'/variants/shots',{recursive:true});
  const ids=await p.evaluate(()=>[...document.querySelectorAll('section')].map(s=>s.id));
  for(const [i,id] of ids.entries()){await p.locator('#'+id).screenshot({path:d+'/variants/shots/'+key+'-'+String(i+1).padStart(2,'0')+'-'+id+'.png'});}
  await p.pdf({path:d+'/variants/실내 공기 데이터 제휴 제안 - '+key+'.pdf',width:'1920px',height:'1080px',printBackground:true});
  await p.close();}
 await b.close();process.exit(bad?1:0);})();
