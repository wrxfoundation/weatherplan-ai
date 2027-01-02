/* 가짜 날씨 사진 가려내기. 자료는 fakes.mjs 가 쪽에 넣은 #fk-d */
(function(){
var W=document.getElementById('fk');if(!W)return;
var D=JSON.parse(document.getElementById('fk-d').textContent),I=D.i,N=I.length,Q=function(s){return W.querySelector(s)};
var P=Q('.fk-p'),S=Q('.fk-s'),B=Q('.fk-box'),IM=B.querySelector('img'),O=Q('.fk-o'),G=Q('.fk-l'),C=Q('.fk-ctl'),R=Q('.fk-r'),E=Q('.fk-end'),TH=W.querySelectorAll('.fk-n a');
var AN={r:'진짜',w:'진짜 사진에 틀린 설명',m:'만들거나 고친 사진'},KEY='ww-fakes',Z=2.5;
var st={},cur=-1,seen=0,open=-1,view=null,lens=matchMedia('(hover:hover) and (pointer:fine)').matches,pos=[50,50];
try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');for(var k in o)if(I[k]&&o[k]&&AN[o[k][0]])st[k]=[o[k][0],o[k][1]|0]}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function still(){return matchMedia('(prefers-reduced-motion:reduce)').matches}
function grade(i){var s=st[i];return !s?'':s[0]===I[i].a?(s[1]?'look':'hit'):s[0]!=='r'&&I[i].a!=='r'?'half':'miss'} // 첫눈에 · 살펴보고 · 반만 · 속음
var GN={hit:'첫눈에 맞힘',look:'살펴보고 맞힘',half:'반만 맞힘',miss:'속음'};
function base(){return st[cur]&&I[cur].m?I[cur].m:I[cur].p}
function show(f){view=f===base()?null:f;var u='img/'+f;if(IM.getAttribute('src')!==u)IM.src=u;G.style.backgroundImage='url('+u+')';
 IM.alt=f===I[cur].p?I[cur].alt:f===I[cur].m?I[cur].alt+'. 날씨위키가 만든 가짜라는 무늬가 덮여 있다':I[cur].cmp&&f===I[cur].cmp[1]?'견주어 볼 사진: '+I[cur].cmp[0].replace(/ 보기$/,''):'견주어 볼 다른 사진'}
function ring(c){if(c&&c[2]&&!view){O.hidden=false;O.style.left=c[2][0]+'%';O.style.top=c[2][1]+'%';O.style.width=c[2][2]*2+'%'}else O.hidden=true}
function ctl(){var x=I[cur],h='<button class="btn line" type="button" data-k="lens" aria-pressed="'+lens+'">돋보기</button>';
 if(st[cur]&&x.cmp)h+='<button class="btn line" type="button" data-k="cmp" aria-pressed="'+(view===x.cmp[1])+'">'+esc(x.cmp[0])+'</button>';
 else if(view)h+='<button class="btn line" type="button" data-k="back">문제 사진으로</button>';
 C.innerHTML=h;B.classList.toggle('on',lens);if(lens)B.tabIndex=0;else{B.removeAttribute('tabindex');G.hidden=true}
 B.setAttribute('aria-label',lens?'문제 사진. 화살표 글쇠로 돋보기를 옮깁니다':'문제 사진')}
function clues(){var x=I[cur];return '<ul class="fk-c">'+x.c.map(function(c,j){var on=open===j;return '<li><button type="button" data-c="'+j+'" aria-expanded="'+on+'">'+esc(c[0])+'</button>'+(on?'<p>'+esc(c[1])+'</p>':'')+'</li>'}).join('')+'</ul>'}
function draw(){var x=I[cur],s=st[cur],g=grade(cur),h='<p class="fk-i">사진 '+(cur+1)+' / '+N+'</p><div class="fk-cap"><small>사진에 붙은 설명</small><p>'+esc(x.cap)+'</p></div>';
 if(!s)h+='<h2 class="fk-ask" tabindex="-1">이 사진은 어느 쪽일까요?</h2><div class="fk-a">'+['r','w','m'].map(function(k){return '<button class="btn line" type="button" data-a="'+k+'">'+AN[k]+'</button>'}).join('')+'</div><h3>잘 모르겠으면 살펴보기</h3>'+clues();
 else{var left=next(),T={hit:'첫눈에 맞혔습니다',look:'살펴보고 맞혔습니다',half:'수상한 것은 알아챘지만 종류가 다릅니다',miss:x.a==='r'?'진짜를 의심했습니다':'속았습니다'}[g];
  h+='<div class="fk-v"><p class="fk-g '+g+'">'+T+'<span>고른 답: '+AN[s[0]]+'</span></p><h2 tabindex="-1">'+esc(x.v)+'</h2>'+x.why.map(function(p){return '<p>'+esc(p)+'</p>'}).join('')
  +'<button class="btn fk-go" type="button" data-k="next">'+(left<0?'결과 보기':'다음 사진')+'</button><h3>사진에서 다시 짚어 보기</h3>'+clues()
  +'<dl><div><dt>이 사진을 푼 물음</dt><dd>'+esc(D.q[x.q])+'</dd></div>'+(x.cpt?'<div><dt>사진에 붙은 설명</dt><dd>'+esc(x.cpt)+'</dd></div>':'')+'<div><dt>사진</dt><dd>'+esc(x.who)+'</dd></div><div><dt>이용 조건</dt><dd>'+esc(x.use)+'</dd></div></dl>'
  +'<details><summary>출처 '+x.src.length+'개</summary><ul>'+x.src.map(function(a){return '<li><a href="'+esc(a[1])+'" target="_blank" rel="noopener">'+esc(a[0])+'</a></li>'}).join('')+'</ul></details>'
  +(x.doc?'<a class="fk-mo" href="'+esc(x.doc.h)+'">이어 읽기: '+esc(x.doc.t)+'</a>':'')+'</div>'}
 R.innerHTML=h;P.classList.toggle('done',!!s);ctl();
 TH.forEach(function(a,i){var g=grade(i);a.className=g;if(i===cur&&E.hidden)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');a.setAttribute('aria-label','사진 '+(i+1)+(g?', '+GN[g]:''))})}
function next(){for(var d=1;d<=N;d++)if(!st[(cur+d)%N])return (cur+d)%N;return -1}
function top(el,f){if(f){f.focus({preventScroll:true})}var y=el.getBoundingClientRect().top;if(y<60||y>innerHeight*.45)scrollTo({top:scrollY+y-78,behavior:still()?'auto':'smooth'})}
function go(i,move){cur=i;seen=0;open=-1;E.hidden=true;P.hidden=false;O.hidden=true;G.hidden=true;show(base());draw();
 [I[i].m,I[i].cmp&&I[i].cmp[1]].concat(I[i].c.map(function(c){return c[3]})).forEach(function(f){if(f)(new Image).src='img/'+f});
 var n=next();if(n>=0)(new Image).src='img/'+I[n].p;
 if(move)top(S,R.querySelector('h2'))}
function end(move){var c={hit:0,look:0,half:0,miss:0},m=D.q.map(function(){return[0,0]});I.forEach(function(x,i){var g=grade(i);c[g]++;m[x.q][1]++;if(g==='half'||g==='miss')m[x.q][0]++});
 var w=m.map(function(a,i){return[a[0],a[1],D.q[i]]}).filter(function(a){return a[0]}).sort(function(a,b){return b[0]/b[1]-a[0]/a[1]});
 P.hidden=true;E.hidden=false;
 E.innerHTML='<h2 tabindex="-1">사진 '+N+'장을 모두 가려냈습니다</h2><dl class="fk-sc">'+['hit','look','half','miss'].map(function(k){return '<div><dt>'+GN[k]+'</dt><dd>'+c[k]+'장</dd></div>'}).join('')+'</dl>'
 +(w.length?'<h3>다음에는 이 물음부터 던져 보세요</h3><ul class="fk-ww">'+w.slice(0,3).map(function(a){return '<li><b>'+esc(a[2])+'</b><span>'+a[1]+'장 가운데 '+a[0]+'장에서 헷갈림</span></li>'}).join('')+'</ul>':'<p>한 장도 속지 않았습니다. 떠도는 사진을 만나면 여기서 쓴 물음 다섯을 그대로 던져 보세요.</p>')
 +'<p class="fk-tip">아래 작은 사진을 누르면 풀이를 다시 볼 수 있습니다.</p><button class="btn line" type="button" data-k="reset">처음부터 다시</button>';
 cur=cur<0?0:cur;draw();if(move)top(E,E.querySelector('h2'))}
function lensAt(x,y){pos=[Math.max(0,Math.min(100,x)),Math.max(0,Math.min(100,y))];var w=B.clientWidth,h=B.clientHeight,r=G.offsetWidth/2||90;G.hidden=false;r=G.offsetWidth/2;
 G.style.backgroundSize=w*Z+'px '+h*Z+'px';G.style.backgroundPosition=(r-pos[0]/100*w*Z)+'px '+(r-pos[1]/100*h*Z)+'px'}
function put(l,t){var r=G.offsetWidth/2;G.style.transform='translate('+(l-r)+'px,'+(t-r)+'px)'}
function track(e){if(!lens)return;var b=B.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;if(e.pointerType==='mouse'&&(x<0||y<0||x>b.width||y>b.height)){G.hidden=true;return}
 lensAt(x/b.width*100,y/b.height*100);put(x,e.pointerType==='mouse'?y:y-G.offsetHeight*.5-34)}
B.addEventListener('pointermove',track);B.addEventListener('pointerdown',function(e){if(lens&&e.pointerType!=='mouse'){try{B.setPointerCapture(e.pointerId)}catch(_){}track(e)}});
B.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')G.hidden=true});
B.addEventListener('blur',function(){G.hidden=true});
function center(){lensAt(pos[0],pos[1]);put(pos[0]/100*B.clientWidth,pos[1]/100*B.clientHeight)}
B.addEventListener('keydown',function(e){var d={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];if(!lens||!d)return;e.preventDefault();pos=[Math.max(0,Math.min(100,pos[0]+d[0])),Math.max(0,Math.min(100,pos[1]+d[1]))];center()});
W.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var x=I[cur],k=b.dataset.k;
 if(b.dataset.a){st[cur]=[b.dataset.a,seen];save();open=-1;O.hidden=true;show(base());draw();top(S,R.querySelector('h2'))}
 else if(b.dataset.c){var j=+b.dataset.c;open=open===j?-1:j;seen=1;var c=x.c[j];if(open<0){show(base());ring()}else{show(c[3]||base());ring(c)}draw();R.querySelector('[data-c="'+j+'"]').focus({preventScroll:true});
  if(open>=0&&(c[2]||c[3])&&S.getBoundingClientRect().top<-B.clientHeight*.4)top(S)}
 else if(k==='lens'){lens=!lens;ctl();if(lens){pos=[50,50];center()}C.querySelector('[data-k=lens]').focus({preventScroll:true})}
 else if(k==='cmp'){show(view===x.cmp[1]?base():x.cmp[1]);O.hidden=true;ctl();C.querySelector('[data-k=cmp]').focus({preventScroll:true})}
 else if(k==='back'){show(base());open=-1;O.hidden=true;draw();C.querySelector('button').focus({preventScroll:true})}
 else if(k==='next'){var n=next();if(n<0)jump('end');else jump(n+1)}
 else if(k==='reset'){st={};save();jump(1)}});
function jump(h){if(location.hash==='#'+h)route(true);else location.hash=h}
function route(move){var h=location.hash.slice(1),n=+h;
 if(h==='end'&&next()<0&&Object.keys(st).length===N)return end(move);
 if(n>=1&&n<=N)return go(n-1,move);
 cur=N-1;n=next();if(n<0)end(false);else go(n,false)}
addEventListener('hashchange',function(){var h=location.hash.slice(1);if(h==='end'||(+h>=1&&+h<=N))route(true)});
route(false);
})();
