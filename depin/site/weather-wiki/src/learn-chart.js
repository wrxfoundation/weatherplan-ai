// 배움터의 그래프(SVG): 아래로 옅어지는 면에 2px 끝선. 실험과 탐구가 함께 쓴다
(function(){
var N=0;
function nice(a,b){var d=(b-a)||1,p=Math.pow(10,Math.floor(Math.log(d/4)/Math.LN10+1e-9)),s=[1,2,2.5,5,10].map(function(x){return x*p}).filter(function(x){return d/x<=5.01})[0];return[Math.floor(a/s+1e-9)*s,Math.ceil(b/s-1e-9)*s,s]}
function fm(v){return String(Math.round(v*100)/100).replace('-','−')}
// o: w h n(이름) u(단위) x[] bar zero ser[{n,v[],c}] dom[a,b] over(덧그릴 것) dots(점 그리기)
window.LNC=function(o){var W=o.w,H=o.h,l=44,r=o.ser.length>1?56:16,t=18,b=36,vs=[];o.ser.forEach(function(s){s.v.forEach(function(v){if(v!=null)vs.push(v)})});
 if(!vs.length)return'<p class="ln-nog">아직 적은 값이 없어요. 숫자를 넣으면 여기에 그래프가 그려집니다.</p>';
 var mx=Math.max.apply(0,vs),mn=Math.min.apply(0,vs),q=o.dom?[o.dom[0],o.dom[1],nice(o.dom[0],o.dom[1])[2]]:nice(o.zero===false?mn-(mx-mn||1)*.15:Math.min(0,mn),o.zero!==false&&mx<=0&&mn===0?1:mx===mn&&o.zero===false?mx+1:Math.max(mx,o.zero===false?mx:0)),n=o.x.length;
 function X(i){return o.bar?l+(W-l-r)*(i+.5)/n:l+(W-l-r)*i/((n-1)||1)}function Y(v){return t+(H-t-b)*(1-(v-q[0])/(q[1]-q[0]))}
 var id='lg'+(++N),s='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="'+o.n+' 그래프"><clipPath id="'+id+'c"><rect x="'+l+'" y="0" width="'+(W-l-r)+'" height="'+(H-b+1)+'"/></clipPath>';
 for(var v=Math.ceil(q[0]/q[2]-1e-9)*q[2];v<=q[1]+1e-9;v+=q[2])s+='<line class="ln-gl" x1="'+l+'" x2="'+(W-r)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text class="ln-tk" x="'+(l-8)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+fm(v)+'</text>';
 var sk=o.skip||Math.ceil(n/((W-l-r)/46));
 o.x.forEach(function(x,i){x=String(x);if(!o.bar&&i%sk)return;var w=o.bar&&(W-l-r)/n<84?x.split(' '):[x];if(w.length>2)w=[w.slice(0,-1).join(' '),w[w.length-1]];w.forEach(function(p,j){s+='<text class="ln-tk" x="'+X(i)+'" y="'+(H-b+17+j*14)+'" text-anchor="middle">'+p+'</text>'})});
 o.ser.forEach(function(S,k){var c='var(--ln-'+(S.c||'ab'[k])+')',z=Y(Math.max(q[0],Math.min(q[1],0)));
  s+='<linearGradient id="'+id+k+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c+'" stop-opacity="'+(o.ser.length>1?.16:.34)+'"/><stop offset="1" stop-color="'+c+'" stop-opacity=".03"/></linearGradient>';
  if(o.bar){var bw=Math.min(54,(W-l-r)/n*.66);S.v.forEach(function(v,i){if(v==null)return;var x=X(i)-bw/2,y=Y(v),d=S.dim&&S.dim[i];s+='<g class="pt'+(d?' dim':'')+'" tabindex="0" data-t="'+(o.tt?o.tt[i]:o.x[i]+' '+fm(v)+o.u)+'"><rect x="'+x+'" y="'+Math.min(y,z)+'" width="'+bw+'" height="'+Math.abs(z-y)+'" fill="url(#'+id+k+')"/><line x1="'+x+'" x2="'+(x+bw)+'" y1="'+y+'" y2="'+y+'" stroke="'+c+'" stroke-width="2"/><text class="ln-vl" x="'+X(i)+'" y="'+(y-6)+'" text-anchor="middle">'+fm(v)+(o.lu||'')+'</text></g>'});return}
  var run=[],runs=[],P=[];S.v.forEach(function(v,i){if(v==null){if(!o.join&&run.length){runs.push(run);run=[]}return}var p=[X(i),Y(v),i,v];run.push(p);P.push(p)});if(run.length)runs.push(run);
  s+='<g clip-path="url(#'+id+'c)">';runs.forEach(function(G){if(G.length<2)return;var d=G.map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1)}).join('L');s+='<path d="M'+d+'L'+G[G.length-1][0]+' '+(H-b)+'L'+G[0][0]+' '+(H-b)+'Z" fill="url(#'+id+k+')"/><path d="M'+d+'" fill="none" stroke="'+c+'" stroke-width="2" stroke-linejoin="round"'+(S.faint?' opacity=".5"':'')+'/>'});s+='</g>';
  if(o.dots!==false)P.forEach(function(p){s+='<g class="pt" tabindex="0" data-t="'+(S.n?S.n+', ':'')+o.x[p[2]]+' '+fm(p[3])+o.u+'"><circle cx="'+p[0]+'" cy="'+p[1]+'" r="14" fill="transparent"/><circle class="dot" cx="'+p[0]+'" cy="'+p[1]+'" r="4.5" fill="'+c+'"/></g>'});
  if(S.n&&P.length){var e=P[P.length-1],y=e[1]+5,y0=o.ser[0].ly;if(k&&y0!=null&&Math.abs(y-y0)<17)y=y0+(y>=y0?17:-17);S.ly=y;s+='<text class="ln-nm" x="'+(W-r+8)+'" y="'+y+'">'+S.n+'</text>'}});
 return s+(o.over?o.over(X,Y,id,{l:l,r:W-r,t:t,b:H-b}):'')+'</svg>'};
// 짚거나 글쇠로 옮기면 값이 뜬다
window.LNT=function(g){var t=document.createElement('div');t.className='ln-tip';t.hidden=true;g.appendChild(t);[].forEach.call(g.querySelectorAll('.pt'),function(p){function on(){var a=p.getBoundingClientRect(),b=g.getBoundingClientRect();t.textContent=p.getAttribute('data-t');t.hidden=false;t.style.left=Math.max(70,Math.min(b.width-70,a.left-b.left+a.width/2))+'px';t.style.top=(a.top-b.top)+'px'}function off(){t.hidden=true}p.addEventListener('pointerenter',on);p.addEventListener('focus',on);p.addEventListener('pointerleave',off);p.addEventListener('blur',off)})};
window.LNF=fm;
})();
