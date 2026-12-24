const {chromium}=require('playwright');
(async()=>{const W=process.argv[2];const b=await chromium.launch();
 for(const dsf of [1,2]){
  const p=await b.newPage({viewport:{width:1920,height:1358},deviceScaleFactor:dsf});
  await p.goto('file://'+W+'/strategy-matrix.html');
  await p.evaluate(()=>{document.documentElement.classList.add('flat');document.querySelectorAll('.sheet').forEach(s=>s.style.transform='none');});
  await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
  const ids=await p.evaluate(()=>[...document.querySelectorAll('.sheet')].map(s=>s.id));
  if(dsf===1){
   const r=await p.evaluate(()=>[...document.querySelectorAll('.sheet')].map(s=>{const sr=s.getBoundingClientRect();const out=[];
    s.querySelectorAll('p,td,th,li,h1,h3,div').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;if(r.bottom>sr.bottom-30||r.right>sr.right-40)out.push('EDGE '+(e.className||e.tagName)+' '+e.textContent.slice(0,14));});
    const kids=[...s.children].map(c=>{const r=c.getBoundingClientRect();return (c.className||c.tagName)+' '+Math.round(r.top-sr.top)+'-'+Math.round(r.bottom-sr.top)});
    return {id:s.id,kids,scroll:s.scrollHeight,issues:out.slice(0,12)};}));
   console.log(JSON.stringify(r));
   for(const id of ids) await p.locator('#'+id).screenshot({path:W+'/check-'+id+'.png'});
  } else {
   const names={sheet:'영업 전략 매트릭스',sheet2:'기기 보상 전략'};
   for(const id of ids) await p.locator('#'+id).screenshot({path:W+'/'+names[id]+'.png'});
   await p.pdf({path:W+'/영업 전략 매트릭스.pdf',width:'1920px',height:'1358px',printBackground:true});
  }
  await p.close();}
 await b.close();})();
