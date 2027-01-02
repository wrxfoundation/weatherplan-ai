/* 2026 날씨 연감: 지금 읽는 달을 달 줄과 열두 달 그림에서 짚어 준다 */
(()=>{const r=document.getElementById('al');if(!r||!('IntersectionObserver'in window))return;
const s=[...r.querySelectorAll('.al-s')],a=[...r.querySelectorAll('.al-v a')];
const o=new IntersectionObserver(l=>{for(const e of l)e.target._in=e.isIntersecting;const i=s.findIndex(x=>x._in);a.forEach((x,k)=>k===i?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'))},{rootMargin:'-30% 0px -69% 0px'});
s.forEach(x=>o.observe(x))})();
