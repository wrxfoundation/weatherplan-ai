// 날씨 법령: 갈래 · 나라 · 찾는 말로 거르고 주소(?p= &c= &q=)에 남긴다
// 거르지 않은 첫 화면에는 갈래마다 우리나라 셋, 다른 나라 셋만 보이고 나머지는 단추로 편다
(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],box=$('.lwq'),sel=$('#lwc'),inp=$('#lwi'),cards=$$('.lwc'),SHORT=3;
let p='',open='';const text=new Map(cards.map(c=>[c,c.textContent.toLowerCase()]));
function draw(keep){const c=sel.value,ws=inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean),all=!p&&!c&&!ws.length;let n=0;
 for(const s of $$('.lwk')){let k=0,m=0;const seen={};for(const a of $$('.lwc',s)){const ok=(!p||a.dataset.p===p)&&(!c||a.dataset.c===c)&&ws.every(w=>text.get(a).includes(w));const o=a.dataset.c==='kr';if(ok){k++;seen[o]=(seen[o]||0)+1}a.hidden=!ok||(all&&!open.includes(s.dataset.k)&&seen[o]>SHORT&&'#'+a.id!==location.hash);if(ok&&a.hidden)m++}s.hidden=!k;$('.lwm',s).hidden=!m;n+=k}
 $('.lwe').hidden=!!n;$('#lwo').textContent=n+'가지';for(const b of $$('[data-p]',box))b.setAttribute('aria-pressed',b.dataset.p===p);
 if(!keep){const u=new URLSearchParams();if(p)u.set('p',p);if(c)u.set('c',c);if(ws.length)u.set('q',ws.join(' '));try{history.replaceState(null,'',location.pathname+(String(u)?'?'+u:''))}catch{}}}
const jump=()=>{let a;try{a=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}if(!a||!a.matches('.lwc'))return;if(a.hidden){p='';sel.value='';inp.value='';draw(1)}a.scrollIntoView()};
box.hidden=false;const u=new URLSearchParams(location.search);if($(`.lwk[data-k="${CSS.escape(u.get('p')||'')}"]`))p=u.get('p');if([...sel.options].some(o=>o.value===u.get('c')))sel.value=u.get('c');inp.value=u.get('q')||'';
box.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){p=b.dataset.p;draw()}});sel.addEventListener('change',()=>draw());inp.addEventListener('input',()=>draw());
$('.lwe button').addEventListener('click',()=>{p='';sel.value='';inp.value='';draw();inp.focus()});
document.addEventListener('click',e=>{const m=e.target.closest('[data-more]'),g=e.target.closest('[data-go]');
 if(m){const s=m.closest('.lwk'),h=$$('.lwc',s).find(a=>a.hidden);open+=' '+m.dataset.more;draw();$('a',h)?.focus({preventScroll:true})}
 if(g&&!e.metaKey&&!e.ctrlKey){e.preventDefault();p=g.dataset.go;sel.value='';inp.value='';draw();$('#find').scrollIntoView()}});
addEventListener('hashchange',jump);draw(1);jump()})();
