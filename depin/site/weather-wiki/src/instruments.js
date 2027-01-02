/* 날씨를 재는 기구: 젖은 온도계 판. 식은 instruments.mjs 의 rh 와 같다. 글은 HTML 에 있는 것만 쓴다 */
(()=>{const b=document.getElementById('wetdry');if(!b)return;const say=JSON.parse(document.getElementById('kisay').textContent),q=s=>b.querySelector(s),o=k=>b.querySelectorAll(`[data-o="${k}"]`),t=q('[data-i=t]'),w=q('[data-i=w]'),put=(k,v)=>o(k).forEach(e=>e.textContent=v);
const s=x=>6.112*Math.exp(17.67*x/(x+243.5)),rh=(t,w)=>Math.max(0,Math.min(100,(s(w)-1013*(t-w)*.00066*(1+.00115*w))/s(t)*100));
/* 습도가 0 아래로 내려가는 짝은 있을 수 없으니 젖은 온도의 바닥을 그 자리에서 찾는다 */
const low=T=>{let x=T;while(x>.5&&rh(T,x-.5)>=5)x-=.5;return x};
const draw=e=>{const T=+t.value;let W=+w.value;if(W>T)W=T;if(W<low(T))W=low(T);w.value=W;const r=Math.round(rh(T,W));put('t',T);put('dry',T);put('w',W);put('wet',W);put('d',T-W);put('r',r);q('.ki-tb.dry').style.setProperty('--h',T/40);q('.ki-tb.wet').style.setProperty('--h',W/40);q('.ki-say').textContent=say.find(x=>r<x[0])[1]};
b.querySelectorAll('.ki-rg').forEach(x=>x.hidden=false);t.oninput=w.oninput=draw})();
