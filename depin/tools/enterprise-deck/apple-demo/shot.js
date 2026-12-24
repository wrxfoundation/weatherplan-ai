const {chromium}=require('playwright');
(async()=>{const W=process.argv[2];const b=await chromium.launch();
 const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:2/3});
 // 지금 판(마스터) 세 장
 await p.goto('file://'+W+'/ent-deck/variants/'+encodeURIComponent('마스터')+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
 await p.evaluate(()=>document.querySelectorAll('section').forEach(s=>{let flow=false;for(const c of s.children){const pos=getComputedStyle(c).position;if(pos!=='absolute')flow=true;else if(!flow)c.style.zIndex='-1';}}));
 for(const id of ['cover','everyday','same']) await p.locator('#'+id).screenshot({path:W+'/apple-demo/before-'+id+'.png'});
 await p.goto('file://'+W+'/apple-demo/after.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
 const over=await p.evaluate(()=>[...document.querySelectorAll('section')].map(s=>{const sr=s.getBoundingClientRect();const bad=[];s.querySelectorAll('p,h1,h2,div').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>sr.right-60||r.bottom>sr.bottom-30)&&!e.classList.contains('ft')&&!e.classList.contains('pg'))bad.push(e.className+':'+e.textContent.slice(0,10));if(e.scrollWidth>e.clientWidth+1&&e.tagName==='P')bad.push('OVF '+e.textContent.slice(0,10));});return s.id+' '+bad.slice(0,5).join('|');}));
 console.log(over.join('\n'));
 for(const id of ['cover','everyday','same']) await p.locator('#'+id).screenshot({path:W+'/apple-demo/after-'+id+'.png'});
 await b.close();})();
