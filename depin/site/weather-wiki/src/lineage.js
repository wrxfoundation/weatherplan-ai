// 기상과학 계보도: 사람을 고르고, 앞뒤 선을 켜고, 길을 따라간다. 자료는 쪽 안의 #gy-d(lineage.mjs 가 만듦)
(function(){var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))},R=$('#gy');if(!R)return;
var D=JSON.parse($('#gy-d').textContent),W=D.w,E=D.e,C=$('.gy-c',R),LV=$('#gy-live'),big=matchMedia('(min-width:1180px)'),cur=-1,way=null,step=0,back=null;
var still=function(){return matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.paper==='ink'};
R.classList.add('on');$$('[hidden]',R).forEach(function(e){if(!e.classList.contains('gy-c'))e.removeAttribute('hidden')});
var P=$$('.gy-p',R),O=$$('.gy-o2 circle',R),LI=$$('.gy-ol>li',R),PA=$$('.gy-e path',R),id={};W.forEach(function(w,i){id[w[0]]=i});
// 앞선 사람과 뒤따른 사람을 끝까지 좇는다. 「함께」와 「따로」는 바로 옆만 켠다
var kin=function(s,f,t){var n={},e={},q=[s];while(q.length){var x=q.shift();E.forEach(function(g,i){if(g[f]!==x||g[2]==='W'||g[2]==='N')return;e[i]=1;if(!n[g[t]]&&g[t]!==s){n[g[t]]=1;q.push(g[t])}})}return{n:n,e:e}};
var edge=function(a,b){for(var i=0;i<E.length;i++)if(E[i][0]===a&&E[i][1]===b||E[i][0]===b&&E[i][1]===a)return i;return-1};
var paint=function(){var n={},e={},near={};if(way){way.forEach(function(x,j){n[x]=1;if(j)e[edge(way[j-1],x)]=near[edge(way[j-1],x)]=1})}
 else if(cur>=0){var u=kin(cur,1,0),d=kin(cur,0,1);[u,d].forEach(function(k){for(var x in k.n)n[x]=1;for(x in k.e)e[x]=1});E.forEach(function(g,i){if(g[0]===cur||g[1]===cur){e[i]=near[i]=1;n[g[0]]=n[g[1]]=1}})}
 R.classList.toggle('pick',cur>=0);[P,O,LI].forEach(function(l){l.forEach(function(x,i){x.classList.toggle('on',!!n[i]);x.classList.toggle('cur',i===cur)})});
 P.forEach(function(x,i){if(i===cur)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current')});
 PA.forEach(function(p){var i=+p.dataset.e;p.classList.toggle('on',!!e[i]);p.classList.toggle('nr',!!near[i])});
 $$('.gy-qs button',R).forEach(function(b){b.setAttribute('aria-pressed',way&&way.q===+b.dataset.p?'true':'false')})};
var ic=function(d){return'<svg class="gy-i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'};
var show=function(){if(cur<0){C.hidden=true;return}var w=W[cur],li=LI[cur],wh='';
 if(way){var k=step?E[edge(way[step-1],cur)]:null;wh='<div class="gy-w"><p>'+(way.t||'')+'</p><div><button type="button" data-s="-1"'+(step?'':' disabled')+' aria-label="앞사람">'+ic('M14.500 5.500 8 12l6.500 6.500')+'</button><span>'+(step+1)+' / '+way.length+'</span><button type="button" data-s="1"'+(step<way.length-1?'':' disabled')+'>'+(step<way.length-1?W[way[step+1]][1]:'끝')+ic('M9.500 5.500 16 12l-6.500 6.500')+'</button></div></div>'+(k?'<p class="gy-wy '+k[2]+'"><b>'+D.k[k[2]]+'</b>'+k[3]+'</p>':'')}
 C.innerHTML=wh+'<div class="gy-hd"><h3>'+w[1]+'</h3><p>'+w[2]+', '+w[4]+'<span>'+w[3]+'</span></p><button type="button" class="gy-cl" aria-label="닫기">'+ic('M6 6l12 12M18 6 6 18')+'</button></div>';
 C.appendChild($('.gy-b',li).cloneNode(true));C.hidden=false;C.scrollTop=0};
var goTo=function(y){scrollTo({top:y,behavior:still()?'auto':'smooth'})};
var see=function(){if(cur<0)return;var el=big.matches?$('.gy-m',R):LI[cur],r=el.getBoundingClientRect(),y=scrollY+r.top;if(big.matches){var p=P[cur].getBoundingClientRect(),lim=innerHeight-C.offsetHeight-60;if(p.top<84||p.top>lim)goTo(scrollY+p.top-Math.max(110,lim*.55))}else goTo(y-($('.gy-y',R).offsetHeight+84))};
var pick=function(i,o){o=o||{};if(!o.keep){way=null}cur=i;paint();show();if(!o.quiet){see();LV.textContent=i<0?'':W[i][1]+', '+W[i][4]}
 try{history.replaceState(null,'',i<0?location.pathname+location.search:'#gy-'+W[i][0])}catch(e){}};
var walk=function(l,t,q){way=l.slice();way.t=t;way.q=q;step=0;pick(l[0],{keep:1})};
var close=function(){way=null;cur=-1;paint();show();try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}if(back&&back.isConnected)back.focus({preventScroll:true})};
R.addEventListener('click',function(e){var a=e.target.closest('a[data-i],button,circle');if(!a||!R.contains(a))return;
 if(a.matches('a[data-i]')){e.preventDefault();var i=+a.dataset.i;if(!C.contains(a))back=a;if(i===cur&&!way&&!C.contains(a)){close();return}
  if(way&&way.indexOf(i)>=0){step=way.indexOf(i);pick(i,{keep:1})}else pick(i);if(C.contains(document.activeElement)||!C.contains(a)&&e.detail===0)C.focus({preventScroll:true});return}
 if(a.dataset.p){back=a;var p=D.p[+a.dataset.p];if(way&&way.q===+a.dataset.p){close();return}walk(p[0],p[1],+a.dataset.p);return}
 if(a.dataset.s){step+=+a.dataset.s;var s=a.dataset.s;pick(way[step],{keep:1});var b=$('[data-s="'+s+'"]:not([disabled])',C)||$('[data-s]:not([disabled])',C);if(b)b.focus({preventScroll:true});return}
 if(a.dataset.y){goTo(scrollY+LI[+a.dataset.y].getBoundingClientRect().top-($('.gy-y',R).offsetHeight+70));return}
 if(a.classList.contains('gy-cl')){close();return}
 if(a.classList.contains('gy-go')){var l=a.dataset.l.split(',').map(Number);back=a;walk(l,W[l[0]][1]+'에서 '+W[l[l.length-1]][1]+'까지',-1);return}
 if(a.classList.contains('gy-rd')){var x,y,r,t=0;do{x=Math.random()*W.length|0;y=Math.random()*W.length|0;r=x===y?null:road(x,y)}while((!r||r.length<5)&&++t<400);F.a.value=x;F.b.value=y;far()}});
addEventListener('keydown',function(e){if(e.key==='Escape'&&cur>=0&&R.contains(document.activeElement))close()});
// 두 사람 사이: 「따로」를 뺀 선으로 가장 짧은 길
var F=$('.gy-t form',R),TR=$('.gy-tr',R),road=function(a,b){var f={},q=[a];f[a]=-1;while(q.length){var x=q.shift();if(x===b){var l=[];while(x!==-1){l.unshift(x);x=f[x]}return l}E.forEach(function(g){if(g[2]==='N')return;var y=g[0]===x?g[1]:g[1]===x?g[0]:-1;if(y>=0&&!(y in f)){f[y]=x;q.push(y)}})}return null};
var far=function(){var a=F.a.value,b=F.b.value;if(a===''||b===''){TR.innerHTML='';return}a=+a;b=+b;if(a===b){TR.innerHTML='<p>같은 사람입니다. 다른 사람을 골라 주세요.</p>';return}var l=road(a,b);
 if(!l){TR.innerHTML='<p><b>길이 없습니다</b> 출처로 확인한 선만으로는 두 사람이 닿지 않습니다.</p>';return}
 TR.innerHTML='<p><b>'+(l.length-1)+'다리</b> '+(l.length===2?'바로 이어진 사이입니다.':'사이에 '+(l.length-2)+'명이 있습니다.')+'</p><ol>'+l.map(function(x,j){var k=j?E[edge(l[j-1],x)]:null;return'<li>'+(k?'<i class="'+k[2]+'">'+D.k[k[2]]+'</i>':'')+'<a href="#gy-'+W[x][0]+'" data-i="'+x+'">'+W[x][1]+'</a></li>'}).join('')+'</ol><button type="button" class="gy-go" data-l="'+l.join()+'">계보도에서 한 사람씩 따라가기'+ic('M9.500 5.500 16 12l-6.500 6.500')+'</button>'};
F.addEventListener('change',far);F.addEventListener('submit',function(e){e.preventDefault();far()});
// 시대 단추: 지금 보는 곳
var Y=$$('.gy-y button',R),tick=0;addEventListener('scroll',function(){if(tick||big.matches)return;tick=requestAnimationFrame(function(){tick=0;var t=0;Y.forEach(function(b,i){if(LI[+b.dataset.y].getBoundingClientRect().top<innerHeight*.35)t=i});Y.forEach(function(b,i){b.classList.toggle('on',i===t)})})},{passive:true});
big.addEventListener('change',function(){if(cur>=0)see()});
var h=location.hash.slice(4);if(location.hash.indexOf('#gy-')===0&&h in id){pick(id[h],{quiet:1});var go1=function(){setTimeout(see,60)};document.readyState==='complete'?go1():addEventListener('load',go1)}else paint();
})();
