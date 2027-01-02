/* 세계의 날씨기업: 지역 고르기(#list)와 관측기 다섯 대(#five). 값은 HTML 에서 읽는다 */
(function(){
const f=document.querySelector('.co-ft');
if(f){
 const b=[...f.querySelectorAll('button')],g=[...document.querySelectorAll('#list .co-t tbody')];
 const pick=r=>{b.forEach(x=>x.setAttribute('aria-pressed',x.dataset.r===r));for(const t of g){let n=0;for(const e of t.rows)if(!e.classList.contains('g')){e.hidden=r!=='all'&&e.dataset.r!==r;n+=!e.hidden}t.hidden=!n}};
 b.forEach(x=>x.onclick=()=>pick(x.dataset.r));f.hidden=false;
 // 숨은 줄로 가는 링크를 누르면 거르기를 먼저 푼다
 const show=()=>{const e=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(e&&e.closest('#list')&&(e.hidden||e.closest('[hidden]'))){pick('all');e.scrollIntoView()}};
 addEventListener('hashchange',show)}
const D=document.getElementById('five');
if(D){
 const x=D.querySelector('.co-ax'),r=D.querySelector('input'),lo=+r.min,hi=+r.max,at=v=>(v-lo)/(hi-lo)*100;
 const v=[...x.querySelectorAll('i:not(.e)')].map(e=>lo+parseFloat(e.style.getPropertyValue('--v'))/100*(hi-lo));
 const draw=()=>{const e=+r.value,l=[...v,e].sort((a,b)=>a-b),a=l.reduce((p,q)=>p+q)/l.length,m=l[2];
  x.style.setProperty('--e',at(e));x.style.setProperty('--a',at(a));x.style.setProperty('--m',at(m));
  D.querySelector('output').textContent=e.toFixed(1);r.setAttribute('aria-valuetext',e.toFixed(1)+'도');D.querySelector('[data-o="a"]').textContent=a.toFixed(1);D.querySelector('[data-o="m"]').textContent=m.toFixed(1)};
 r.oninput=draw;D.querySelector('.co-rg').hidden=false;draw()}
})();
