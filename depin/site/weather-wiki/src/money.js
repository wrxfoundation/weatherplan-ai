/* 날씨와 돈: 난방도일 약속(#winter)과 두 공장의 배출권(#trade). 겨울의 값은 HTML 의 목록(li)에서 읽는다 */
(function(){
const won=v=>{const m=Math.floor(v/10000),r=v%10000;return(m?m.toLocaleString('ko-KR')+'만':'')+(m&&r?' ':'')+(r?r.toLocaleString('ko-KR'):m?'':'0')};
const W=document.getElementById('winter');
if(W){
 const $=s=>W.querySelector(s),li=[...W.querySelectorAll('.mo-mhp li')],fig=$('.mo-mhc'),inp=$('input'),tabs=[...W.querySelectorAll('[data-w]')];let side='warm';
 const draw=()=>{const k=+inp.value;let n=0,sum=0,top=null,mx=0;
  for(const e of li){const d=(side==='warm'?1:-1)*(k-e.dataset.v),on=d>0;e.classList.toggle('on',on);if(on){n++;sum+=d;if(d>mx){mx=d;top=e}}}
  fig.style.setProperty('--k',(k-1500)/600);$('.mo-kl span').textContent=$('output').textContent=k.toLocaleString('ko-KR');$('[data-o]').textContent=n;
  inp.setAttribute('aria-valuetext',k.toLocaleString('ko-KR')+'도일');
  $('.mo-say').textContent=n?`가장 많이 받은 겨울은 ${top.dataset.y}년, ${won(mx*1e5)} 원입니다. 30번으로 고르게 나누면 한 해 ${won(Math.round(sum/3)*1e4)} 원이니, 약속의 값은 적어도 그쯤입니다. 자주 받는 선일수록 약속도 비쌉니다.`:'이 선에서는 한 번도 돈을 받지 못합니다.'};
 tabs.forEach(b=>b.onclick=()=>{side=b.dataset.w;tabs.forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});
 inp.oninput=draw;$('.mo-mbt').hidden=$('.mo-mrg').hidden=false;
 const p=$('.mo-mhp'),tip=document.createElement('span');tip.className='mo-tip';tip.hidden=true;p.appendChild(tip);
 const show=x=>{const r=p.getBoundingClientRect(),i=Math.max(0,Math.min(li.length-1,Math.floor((x-r.left)/r.width*li.length))),e=li[i];li.forEach(q=>q.classList.toggle('at',q===e));tip.hidden=false;tip.textContent=`${e.dataset.y}년 ${(+e.dataset.v).toLocaleString('ko-KR')}`;tip.style.left=Math.max(12,Math.min(88,(i+.5)/li.length*100))+'%'};
 p.onpointermove=p.onpointerdown=e=>show(e.clientX);p.onpointerleave=()=>{tip.hidden=true;li.forEach(q=>q.classList.remove('at'))};
 draw()}
const T=document.getElementById('trade');
if(T){
 const $=s=>T.querySelector(s),inp=$('input'),P=k=>T.querySelector(`[data-p="${k}"]`);
 // 더 줄이는 1톤의 값: 새 공장 1천 원씩, 낡은 공장 4천 원씩 오른다. 두 값이 같아지는 곳이 배출권 값이다
 const draw=()=>{const c=+inp.value,q=200-c,p=q/12.5*1e4,x={a:q*.8,b:q*.2},half=c/2,sell=x.a-q/2;
  $('output').textContent=c;inp.setAttribute('aria-valuetext',c+'톤');$('[data-o="p"]').textContent=won(Math.round(p));$('[data-o="e"]').textContent=won(Math.round(625*q*q))+' 원';$('[data-o="t"]').textContent=won(Math.round(400*q*q))+' 원';
  for(const k of['a','b']){const e=P(k),r=Math.round(x[k]*10)/10,s=Math.round(sell*10)/10;e.style.setProperty('--c',x[k]);e.style.setProperty('--q',half);e.querySelector('p').textContent=q?`${r}톤 줄이고 배출권 ${s}톤을 ${k==='a'?'팝니다':'삽니다'}`:'줄이지 않습니다'}
  $('.mo-say').textContent=q?`뚜껑이 ${c}톤이면 새 공장이 ${Math.round(x.a*10)/10}톤, 낡은 공장이 ${Math.round(x.b*10)/10}톤을 줄입니다. 줄어든 양은 같은데 드는 돈은 덜합니다.`:'뚜껑이 내뿜는 양과 같으면 배출권이 남아 값이 0원입니다. 아무도 줄이지 않습니다.'};
 inp.oninput=draw;$('.mo-mrg').hidden=false;draw()}
})();
