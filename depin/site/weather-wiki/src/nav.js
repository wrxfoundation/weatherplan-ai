/* ══ 메뉴와 찾기: 오른쪽 위 세 줄 단추로 여는 메뉴, 찾기 창, 휴대폰에서 접히는 갈래 · 문서 쪽.
   빌드가 app.js 뒤에 이어 붙인다. 갈래와 쪽 이름은 data.js 의 WW.nav 에서 온다(build.mjs · build-en.mjs). 찾은 말(ww-q)은 이 브라우저에만 남는다 ══ */
(function(){
'use strict';
var U=window.WWU,$=U.$,$$=U.$$,el=U.el,store=U.store,by=U.by,D=document,W=window.WW,N=W.nav,phone=matchMedia('(max-width:820px)'),touch=matchMedia('(pointer:coarse)').matches,here=D.body.dataset.here;
var TOP=Object.keys(N.c),SUB={},cnt=null;Object.keys(W.cats).forEach(function(k){var i=k.indexOf('.');if(i>0)(SUB[k.slice(0,i)]=SUB[k.slice(0,i)]||[]).push(k)});
function count(){if(cnt)return cnt;cnt={};var add=function(k){cnt[k]=(cnt[k]||0)+1};W.items.forEach(function(x){add('c='+x.c);add('c='+x.c.split('.')[0]);add('r='+x.r);x.e.forEach(function(g){add('g='+g)})});return cnt}
function ico(k){var s=el('span','nvi');s.innerHTML=N.i[k]||'';s.setAttribute('aria-hidden','true');return s}
function num(n){return n.toLocaleString('ko-KR')}
/* 한 줄: 아이콘, 이름, 편수 */
function row(c,href,i,t,n,note){var a=el('a',c),b=el('b','',t);a.href=href;if(i)a.appendChild(ico(i));a.appendChild(b);if(note)b.appendChild(el('small','',note));if(n!=null)a.appendChild(el('span','nvn',num(n)));return a}
function shut(d){if(!d.open||d.classList.contains('out'))return;if(matchMedia('(prefers-reduced-motion:reduce)').matches){d.close();return}d.classList.add('out');setTimeout(function(){d.classList.remove('out');if(d.open)d.close()},170)}

/* ── 찾기 ── */
var dlg=$('.find'),di=$('input',dlg),dr=$('.fr',dlg),fac='',lim=20,tm,asked=false;
function past(){var l=[];try{l=JSON.parse(store.get('ww-q')||'[]')}catch(e){}return Array.isArray(l)?l.filter(function(x){return typeof x==='string'}):[]}
function keep(){var v=di.value.trim();if(v.length<1)return;store.set('ww-q',JSON.stringify([v].concat(past().filter(function(x){return x!==v})).slice(0,8)))}
function hl(e,t,ws){var re=new RegExp('('+ws.map(function(w){return w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')','ig');t.split(re).forEach(function(p,i){e.appendChild(i%2?el('mark','',p):D.createTextNode(p))})}
function art(x,t,ws){var a=el('a','fa'),im=el('img'),b=el('b'),s=el('span');a.href=x.h;im.src=x.i+'-800.webp';im.alt='';im.loading='lazy';im.width=160;im.height=120;if(ws)hl(b,x.t,ws);else b.textContent=x.t;if(ws)hl(s,t,ws);else s.textContent=t;a.appendChild(im);a.appendChild(b);a.appendChild(s);a.appendChild(el('small','',W.cats[x.c.split('.')[0]]+' · '+W.cats[x.c]));return a}
function head(t,btn,fn){var h=el('div','fh');h.appendChild(el('h3','',t));if(btn){var b=el('button','',btn);b.type='button';b.addEventListener('click',fn);h.appendChild(b)}dr.appendChild(h)}
/* 아직 쓰지 않았을 때: 찾았던 말, 읽던 글, 갈래 */
function idle(){var l=past(),c=count();
  if(l.length){head('최근 찾은 말','모두 지우기',function(){store.set('ww-q','[]');draw();di.focus()});var w=el('div','fw');l.forEach(function(q){var b=el('button','',q);b.type='button';b.addEventListener('click',function(){di.value=q;draw();if(!touch)di.focus()});w.appendChild(b)});dr.appendChild(w)}
  var pos={};try{pos=JSON.parse(store.get('ww-pos')||'{}')||{}}catch(e){}
  var rc=Object.keys(pos).filter(function(s){return by[s]&&s!==here&&pos[s].p>=3}).sort(function(a,b){return(pos[b].t||0)-(pos[a].t||0)}).slice(0,3);
  if(rc.length){head('읽던 글');rc.forEach(function(s){dr.appendChild(art(by[s],by[s].k))})}
  head('갈래에서 고르기');var g=el('div','fc');TOP.forEach(function(k){g.appendChild(row('',N.d+'c='+k,N.c[k][0],W.cats[k],c['c='+k]||0))});dr.appendChild(g);
  dr.appendChild(el('p','fnt','문서 이름, 지역, 연도, 낱말로 찾습니다. ㅌㅍ처럼 초성만 써도 됩니다.'))}
/* 글보다 먼저 보여 줄 자리: 이름이 맞는 갈래와 하위 소재, 장르, 지역, 그리고 글이 아닌 쪽 */
function places(ws){var c=count(),o=[],cho=/^[ㄱ-ㅎ]+$/;
  function hit(t){var l=t.toLowerCase(),n=l.replace(/\s/g,'');return ws.every(function(w){return l.indexOf(w)>=0||n.indexOf(w)>=0||(cho.test(w)&&w.length>1&&U.cho(t).indexOf(w)>=0)})}
  function lead(t){var w=ws[0];return t.toLowerCase().indexOf(w)===0||cho.test(w)&&U.cho(t).indexOf(w)===0?1:0}
  TOP.forEach(function(k){if(hit(W.cats[k]))o.push([N.d+'c='+k,N.c[k][0],W.cats[k],c['c='+k],'갈래']);(SUB[k]||[]).forEach(function(s){if(c['c='+s]&&hit(W.cats[s]))o.push([N.d+'c='+s,N.c[k][0],W.cats[s],c['c='+s],W.cats[k]])})});
  Object.keys(N.g).forEach(function(k){if(c['g='+k]&&hit(W.genres[k]))o.push([N.d+'g='+k,N.g[k],W.genres[k],c['g='+k],'장르'])});
  Object.keys(W.regs).forEach(function(k){if(c['r='+k]&&hit(W.regs[k]))o.push([N.d+'r='+k,'globe',W.regs[k],c['r='+k],'지역'])});
  var p=(N.a||[]).concat(N.b||[]),one=ws.join('').length<2,pg=p.filter(function(x){return hit(x[2])}).concat(one?[]:p.filter(function(x){return!hit(x[2])&&hit(x[2]+' '+(x[3]||''))}));
  return{o:o.sort(function(a,b){return lead(b[2])-lead(a[2])||b[3]-a[3]}).slice(0,4),p:pg.slice(0,3)}}
function draw(){var v=di.value.trim(),ws=U.words(v);dr.textContent='';if(!ws.length){idle();return}
  var l=U.search(ws),any=false,P=places(ws),wait=U.deep(v,l.length),max=30*ws.length;
  // 모두 든 글이 없으면 하나라도 든 글을 보인다
  if(!l.length&&ws.length>1&&!wait){var m={};ws.forEach(function(w){U.search([w]).forEach(function(r){var k=r.x.s;if(m[k]){m[k].s+=r.s;m[k].n++}else m[k]={x:r.x,s:r.s,n:1}})});l=Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.n-a.n||b.s-a.s});any=l.length>0;max=30}
  if(P.o.length||P.p.length){head('바로 가기');var g=el('div','fj');P.o.forEach(function(q){g.appendChild(row('',q[0],q[1],q[2],q[3],q[4]))});P.p.forEach(function(q){g.appendChild(row('',q[0],q[1],q[2],null,q[3]))});dr.appendChild(g)}
  var tops={};l.forEach(function(r){var k=r.x.c.split('.')[0];tops[k]=(tops[k]||0)+1});if(fac&&!tops[fac])fac='';
  var L=fac?l.filter(function(r){return r.x.c.split('.')[0]===fac}):l;
  if(l.length){head(any?'모두 든 글은 없어 하나라도 든 글을 찾았습니다':'글 '+num(l.length)+'편');
    var ks=Object.keys(tops).sort(function(a,b){return tops[b]-tops[a]});
    if(l.length>11&&ks.length>1){var f=el('div','ff');f.setAttribute('role','group');f.setAttribute('aria-label','갈래로 좁히기');[''].concat(ks.slice(0,5)).forEach(function(k){var b=el('button','',k?W.cats[k]:'전체');b.type='button';if(k)b.appendChild(el('small','',num(tops[k])));b.setAttribute('aria-pressed',k===fac);b.addEventListener('click',function(){fac=k;lim=20;draw();var t=$('.ff [aria-pressed="true"]',dr);t&&t.focus({preventScroll:true})});f.appendChild(b)});dr.appendChild(f)}
    L.slice(0,lim).forEach(function(r){var x=r.x,t=x.k,w=ws[0];if(r.s<max&&x.lb){var i=x.lb.indexOf(w);if(i>=0){var body=window.WWT[x.s],p=Math.max(0,i-28);t=(p?'… ':'')+body.slice(p,i+70).replace(/\n/g,' ')}}dr.appendChild(art(x,t,ws))});
    if(L.length>lim){var mb=el('button','btn line fmb',Math.min(20,L.length-lim)+'편 더 보기 (남은 글 '+(L.length-lim)+'편)');mb.type='button';mb.addEventListener('click',function(){var n=lim;lim+=20;draw();var a=$$('.fa',dr)[n];a&&a.focus({preventScroll:true})});dr.appendChild(mb)}}
  else if(!wait&&!P.o.length&&!P.p.length)dr.appendChild(el('p','fnt','「'+v+'」에 맞는 문서가 없습니다. 다른 낱말로 찾아보세요.'));
  if(wait){dr.appendChild(el('p','fnt','본문에서도 찾는 중입니다'));if(!asked){asked=true;U.loadText(function(){dlg.open&&draw()})}}
  else if(!window.WWT&&v.length>1){var b=el('button','btn line fmb','본문까지 찾기');b.type='button';b.addEventListener('click',function(){b.disabled=true;b.textContent='본문에서 찾는 중입니다';U.loadText(function(){dlg.open&&draw()})});dr.appendChild(b)}}
function openFind(e){if(!dlg.showModal)return;e&&e.preventDefault();U.hide();if(gm&&gm.open)gm.close();dlg.showModal();lim=20;fac='';draw();di.focus();di.select()}
$$('[data-find]').forEach(function(a){a.addEventListener('click',openFind)});
$('[data-close]',dlg).addEventListener('click',function(){dlg.close()});
dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close();else if(e.target.closest('.fr a'))keep()});
di.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(function(){lim=20;fac='';dr.scrollTop=0;draw()},di.value?70:0)});
dlg.addEventListener('keydown',function(e){var l=$$('.fr a',dlg),i=l.indexOf(D.activeElement);
  if(e.key==='ArrowDown'&&l.length){e.preventDefault();l[Math.min(i+1,l.length-1)].focus()}
  else if(e.key==='ArrowUp'&&i>=0){e.preventDefault();i?l[i-1].focus():di.focus()}
  else if(e.key==='Enter'&&D.activeElement===di&&!e.isComposing){e.preventDefault();clearTimeout(tm);draw();keep();if(touch){di.blur();return}var a=$('.fr .fa',dlg)||$('.fr a',dlg);if(a&&di.value.trim())location.href=a.href}});
D.addEventListener('keydown',function(e){if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(D.activeElement.tagName)&&!e.ctrlKey&&!e.metaKey&&!$('dialog[open]'))openFind(e)});

/* ── 메뉴: 왼쪽에서 갈래를 고르면 오른쪽에 하위 소재가 나온다. 지금 읽는 글의 갈래가 먼저 열려 있다 ── */
var mb=$('[data-menu]'),gm=null,cur;
function start(){var x=by[here],c=(location.search.match(/[?&]c=([\w.]+)/)||[])[1]||'';c=W.cats[c]?c:W.old&&W.old[c]||'';return{top:x?x.c.split('.')[0]:c?c.split('.')[0]:N.c[here]?here:TOP[0],sub:x?x.c:c}}
function build(){var s=start(),lg=$('.top .ib.lg'),c=count();gm=el('dialog','gm');gm.setAttribute('aria-label','메뉴');
  var h=el('div','gmh'),lo=$('.top .logo').cloneNode(true),x=el('button','ib');lo.removeAttribute('id');x.type='button';x.setAttribute('aria-label','메뉴 닫기');x.innerHTML=$('[data-close]',dlg).innerHTML;x.addEventListener('click',function(){shut(gm)});h.appendChild(lo);h.appendChild(x);gm.appendChild(h);
  var w=el('div','gmw'),f=el('button','gms');f.type='button';f.innerHTML=$('.fq svg',dlg).outerHTML;f.appendChild(el('span','','글 '+num(W.items.length)+'편에서 찾기'));f.addEventListener('click',openFind);w.appendChild(f);
  var q=el('nav','gmq');q.setAttribute('aria-label','주 메뉴');N.q.forEach(function(r){var a=el('a');a.href=r[0];a.appendChild(ico(r[1]));a.appendChild(el('span','',r[2]));if(r[3]===here||(r[3]==='do'&&$('.top nav [aria-current][href$="#do"]')))a.setAttribute('aria-current','page');q.appendChild(a)});
  [['.top .ib.rd','랜덤 읽기'],['#ezb','보기 설정']].forEach(function(r,i){var o=$(r[0]);if(!o)return;var b=el('button'),g=el('span','nvi');b.type='button';g.innerHTML=$('svg',o).outerHTML;b.appendChild(g);b.appendChild(el('span','',r[1]));b.addEventListener('click',function(){if(i){gm.close();setTimeout(function(){o.click()},30)}else o.click()});q.appendChild(b)});w.appendChild(q);
  var p=el('div','gmp'),r=el('div','gmr'),o=el('div','gmb');r.setAttribute('role','tablist');r.setAttribute('aria-orientation','vertical');r.setAttribute('aria-label','갈래');o.setAttribute('role','tabpanel');o.id='gmb';
  var L=TOP.map(function(k){return[k,N.c[k][0],W.cats[k]]}).concat([['-g','book','장르'],['-r','globe','지역']],N.a?[['-a','quake','해 보기']]:[],N.b?[['-b','ask','찾아보기']]:[]);
  function pick(k,go){cur=k;$$('button',r).forEach(function(b){var on=b.value===k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&go)b.focus()});o.textContent='';var u=el('div','gml');
    function put(e,on){if(on)e.setAttribute('aria-current','page');u.appendChild(e)}
    if(N.c[k]){o.appendChild(el('p','gmn',N.c[k][1]));put(row('al',N.d+'c='+k,'',W.cats[k]+' 모두',c['c='+k]||0),s.sub===k&&here==='docs');(SUB[k]||[]).forEach(function(t){if(c['c='+t])put(row('',N.d+'c='+t,'',W.cats[t],c['c='+t]),s.sub===t)});o.appendChild(u);
      var pg=N.p&&N.p[k];if(pg&&pg.length){u=el('div','gml pg');pg.forEach(function(x){put(row('',x[0],x[1],x[2]))});o.appendChild(u)}}
    else{if(k==='-g')Object.keys(N.g).forEach(function(g){if(c['g='+g])put(row('',N.d+'g='+g,N.g[g],W.genres[g],c['g='+g]))});
      else if(k==='-r')Object.keys(W.regs).filter(function(g){return c['r='+g]}).sort(function(a,b){return c['r='+b]-c['r='+a]}).forEach(function(g){put(row('',N.d+'r='+g,'',W.regs[g],c['r='+g]))});
      else(k==='-a'?N.a:N.b).forEach(function(x){put(row('',x[0],x[1],x[2]))});o.appendChild(u)}
    o.setAttribute('aria-labelledby','gt'+k)}
  L.forEach(function(t){var b=el('button','',t[2]);b.type='button';b.value=t[0];b.id='gt'+t[0];b.setAttribute('role','tab');b.setAttribute('aria-controls','gmb');if(t[0]==='-g')b.className='sp';b.addEventListener('click',function(){pick(t[0]);var y=p.getBoundingClientRect().top-w.getBoundingClientRect().top;if(o.getBoundingClientRect().top<w.getBoundingClientRect().top-4)w.scrollTop+=y});r.appendChild(b)});
  r.addEventListener('keydown',function(e){var i=L.map(function(t){return t[0]}).indexOf(cur),d={ArrowDown:1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();pick(L[(i+d+L.length)%L.length][0],true)});
  p.appendChild(r);p.appendChild(o);w.appendChild(p);
  if(lg){var a=el('a','gme');a.href=lg.href;a.lang=lg.lang;a.hreflang=lg.hreflang;a.textContent=lg.title;w.appendChild(a)}
  gm.appendChild(w);D.body.appendChild(gm);pick(s.top);
  gm.addEventListener('click',function(e){if(e.target===gm)shut(gm);else if(e.target.closest('a'))gm.close()});
  gm.addEventListener('close',function(){mb.setAttribute('aria-expanded','false')})}
if(mb&&W.nav&&window.HTMLDialogElement){mb.setAttribute('role','button');mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-haspopup','dialog');
  mb.addEventListener('keydown',function(e){if(e.key===' '){e.preventDefault();mb.click()}});
  mb.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();U.hide();if(!gm)build();gm.showModal();mb.setAttribute('aria-expanded','true')});
  phone.addEventListener&&phone.addEventListener('change',function(){if(!phone.matches&&gm&&gm.open)gm.close()})}

/* ── 휴대폰의 갈래 표: 줄마다 접어 두고 누르면 하위 소재가 나온다 ── */
$$('.ct tbody tr').forEach(function(tr){var t=$('th a',tr)||$('th .tn0',tr),ul=$('td:last-child ul',tr);if(!t||!ul)return;
  if(t.href){var li=el('li','al'),a=el('a'),n=$('th small',tr),s=el('span','',$('span',t).textContent+' 모두 보기');a.href=t.href;a.appendChild(s);if(n){a.appendChild(D.createTextNode(' '));a.appendChild(el('small','',n.textContent.replace(/\D/g,'')))}li.appendChild(a);ul.insertBefore(li,ul.firstChild)}
  function set(on){tr.classList.toggle('op',on);if(phone.matches)t.setAttribute('aria-expanded',on)}
  function aria(){if(phone.matches){t.setAttribute('role','button');t.tabIndex=0;t.setAttribute('aria-expanded',tr.classList.contains('op'))}else{t.removeAttribute('aria-expanded');t.removeAttribute('role');if(!t.href)t.removeAttribute('tabindex')}}
  aria();phone.addEventListener&&phone.addEventListener('change',aria);
  function go(e){if(!phone.matches||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();var on=!tr.classList.contains('op'),x=$('[aria-expanded=true]',ul);if(!on&&x)x.click();set(on)}
  $('th',tr).addEventListener('click',go);t.addEventListener('keydown',function(e){if(e.key===' '||(e.key==='Enter'&&!t.href))go(e)})});

/* ── 모든 문서: 휴대폰에서는 거르는 칸을 접어 두고, 고른 것만 낱낱이 지울 수 있게 적는다 ── */
(function(){var tools=$('.dl .tools');if(!tools)return;var t2=$('.t2',tools),q=$('.q',t2),b=el('button','btn line fltb','거르기'),n=el('b'),on=el('div','fon'),end=el('button','btn flte'),box=$('.dl'),abc=$$('.abc section');
  b.type=end.type='button';b.setAttribute('aria-expanded','false');b.appendChild(n);q.after(b);tools.appendChild(end);t2.after(on);
  function open(v){tools.classList.toggle('open',v);b.setAttribute('aria-expanded',v)}
  b.addEventListener('click',function(){open(!tools.classList.contains('open'))});
  end.addEventListener('click',function(){open(false);b.focus({preventScroll:true});box.scrollIntoView({block:'start'})});
  function name(x){var c=x.cloneNode(true);$$('small,svg,#nsaved',c).forEach(function(e){e.remove()});return c.textContent.trim()}
  function draw(k){var l=[];$$('.chips [aria-pressed="true"]',tools).forEach(function(x){if(x.value!=='all'&&!$('.subc [aria-pressed="true"]',tools))l.push([name(x),function(){$('.chips [value=all]',tools).click()}])});
    $$('.gchips [aria-pressed="true"],.schips [aria-pressed="true"]',tools).forEach(function(x){l.push([name(x),function(){x.click();if(x.closest('.subc'))$('.chips [value=all]',tools).click()}])});
    $$('select',tools).forEach(function(s){if(s.value)l.push([s.options[s.selectedIndex].text,function(){s.value='';s.dispatchEvent(new Event('change'))}])});
    n.textContent=l.length||'';on.textContent='';l.forEach(function(r){var x=el('button','',r[0]);x.type='button';x.setAttribute('aria-label',r[0]+' 지우기');x.appendChild(el('i','','×'));x.addEventListener('click',function(){r[1]();b.focus({preventScroll:true})});on.appendChild(x)});
    end.textContent=num(k)+'편 보기';box.classList.toggle('few',k<61);abc.forEach(function(s){var c=$$('li:not([hidden])',s).length;$('h2 small',s).textContent=num(c)})}
  // 가나다: 휴대폰에서는 첫소리마다 접어 둔다. 예순 편까지 걸러지면 모두 펼친다
  abc.forEach(function(s,i){var h=$('h2',s);h.appendChild(D.createTextNode(' '));h.appendChild(el('small'));function aria(){if(phone.matches){h.setAttribute('role','button');h.tabIndex=0;h.setAttribute('aria-expanded',s.classList.contains('op'))}else['role','tabindex','aria-expanded'].forEach(function(a){h.removeAttribute(a)})}aria();phone.addEventListener&&phone.addEventListener('change',aria);
    function go(){if(!phone.matches)return;s.classList.toggle('op');aria()}h.addEventListener('click',go);h.addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();go()}})});
  W.onlist=draw;draw(+($('#cnt').textContent.match(/[\d,]+/)||['0'])[0].replace(/,/g,''))})();
})();
