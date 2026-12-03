const {chromium}=require('playwright');
(async()=>{const W=process.argv[2];const b=await chromium.launch();
 for(const dsf of [1,2]){
  const p=await b.newPage({viewport:{width:1920,height:1358},deviceScaleFactor:dsf});
  await p.goto('file://'+W+'/strategy-matrix.html');
  await p.evaluate(()=>{document.documentElement.classList.add('flat');document.getElementById('sheet').style.transform='none';});
  await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
  if(dsf===1){
   const r=await p.evaluate(()=>{const s=document.getElementById('sheet');const sr=s.getBoundingClientRect();const out=[];
    const fam=getComputedStyle(document.body).fontFamily;const ok=document.fonts.check('16px Pretendard');
    const parts=['.hd','.bd','.ft'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return q+' '+Math.round(r.top)+'-'+Math.round(r.bottom)});
    const tb=document.querySelector('table').getBoundingClientRect();const lg=document.querySelector('.legend').getBoundingClientRect();
    s.querySelectorAll('p,td,th,span,div').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;if(r.bottom>sr.bottom-30||r.right>sr.right-40)out.push('EDGE '+e.className+' '+e.textContent.slice(0,14));if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow!=='visible')out.push('OVF '+e.textContent.slice(0,14));});
    return {font:ok,parts,table:Math.round(tb.bottom),legend:Math.round(lg.bottom),sheetScroll:s.scrollHeight,issues:out.slice(0,20)};});
   console.log(JSON.stringify(r));
   await p.locator('#sheet').screenshot({path:W+'/check.png'});
  } else {
   await p.locator('#sheet').screenshot({path:W+'/영업 전략 매트릭스.png'});
   await p.pdf({path:W+'/영업 전략 매트릭스.pdf',width:'1920px',height:'1358px',printBackground:true,pageRanges:'1'});
  }
  await p.close();}
 await b.close();})();
