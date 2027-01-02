/* 날씨 소리 듣기: 여러 소리를 겹쳐 켜고, 무늬 띠를 눌러 자리를 옮긴다 */
(function(){'use strict';
var S=window.SND,D=window.SNDD,$=function(q,r){return(r||document).querySelector(q)},A=function(q,r){return[].slice.call((r||document).querySelectorAll(q))};
var root=$('.sn-l');if(!root)return;var cs=A('.sn-c',root),dk=$('.sn-dk',root),ul=$('ul',dk),say=$('#sn-say'),on={},master,timer=0,raf=0,sel=$('select',dk),go=$('.sn-da a',dk),base=go.dataset.base;
var io='IntersectionObserver'in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){show(e.target);io.unobserve(e.target)}})},{rootMargin:'700px'}):null;
function show(w){w.style.setProperty('--m','url('+new URL(w.dataset.m,document.baseURI).href+')');w.classList.add('in')}
A('.sn-wv',root).forEach(function(w){io?io.observe(w):show(w)});
if(!S||!S.ok){A('.sn-pl',root).forEach(function(b){b.disabled=true});return}
function out(){var c=S.ctx();if(!master){master=c.createGain();var k=c.createDynamicsCompressor();k.threshold.value=-10;k.ratio.value=4;k.release.value=.3;master.connect(k);k.connect(c.destination)}master.gain.cancelScheduledValues(c.currentTime);master.gain.setValueAtTime(1,c.currentTime);return c}
function begin(o,at){var c=S.ctx(),n=S.loop(c,o.id,o.len),e=c.createGain();e.gain.setValueAtTime(0,c.currentTime);e.gain.linearRampToValueAtTime(1,c.currentTime+(at?.08:.5));n.connect(e);e.connect(o.g);n.start(0,.1+at*o.len);o.n=n;o.e=e;o.t=c.currentTime-at*o.len}
function end(o,f){if(!o.n)return;var c=S.ctx(),n=o.n;o.e.gain.cancelScheduledValues(c.currentTime);o.e.gain.setTargetAtTime(0,c.currentTime,f);setTimeout(function(){try{n.stop()}catch(e){}},f*6000);o.n=null}
function play(li,at){var id=li.dataset.id,o=on[id],b=$('.sn-pl',li);
 if(o){if(at!=null){end(o,.03);begin(o,at);paint()}return}
 if(li.classList.contains('ld'))return;var c=out();li.classList.add('ld');
 S.load(id).then(function(){li.classList.remove('ld');if(on[id])return;o=on[id]={id:id,len:+li.dataset.len,li:li,v:.8,g:c.createGain()};o.g.gain.value=o.v;o.g.connect(master);begin(o,at||0);li.classList.add('on');b.setAttribute('aria-pressed','true');dock();loop()},function(){li.classList.remove('ld');say.textContent='소리를 받지 못했습니다. 다시 눌러 주세요.'})}
function stop(id){var o=on[id];if(!o)return;end(o,.12);delete on[id];o.li.classList.remove('on');$('.sn-pl',o.li).setAttribute('aria-pressed','false');$('.sn-wv',o.li).style.setProperty('--p','0%');dock()}
function dock(){var k=Object.keys(on);dk.hidden=!k.length;document.body.classList.toggle('sn-up',!!k.length);
 A('li',ul).forEach(function(l){if(!on[l.dataset.id])l.remove()});
 k.forEach(function(id){if($('li[data-id="'+id+'"]',ul))return;var l=document.createElement('li');l.dataset.id=id;l.innerHTML='<label><span></span><input type="range" min="0" max="100" value="80"></label><button type="button" aria-label="끄기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';$('span',l).textContent=D.name[id];
  $('button',l).setAttribute('aria-label',D.name[id]+' 끄기');$('button',l).onclick=function(){stop(id)};$('input',l).oninput=function(){var o=on[id];if(o){o.v=this.value/100;o.g.gain.setTargetAtTime(o.v*o.v*1.25,S.ctx().currentTime,.04)}};ul.appendChild(l)});
 go.href=base+'#bg='+k.slice(-2).join(',');say.textContent=k.length?k.length+'가지 소리가 함께 울립니다.':'모두 껐습니다.'}
function paint(){var c=S.ctx();for(var id in on){var o=on[id],p=((c.currentTime-o.t)%o.len)/o.len;$('.sn-wv',o.li).style.setProperty('--p',(p*100).toFixed(2)+'%')}}
function loop(){if(raf)return;(function f(){raf=0;if(!Object.keys(on).length)return;paint();raf=requestAnimationFrame(f)})()}
cs.forEach(function(li){$('.sn-pl',li).addEventListener('click',function(){on[li.dataset.id]?stop(li.dataset.id):play(li)});
 $('.sn-wv',li).addEventListener('click',function(e){var r=this.getBoundingClientRect();play(li,Math.max(0,Math.min(.999,(e.clientX-r.left)/r.width)))})});
$('.sn-off',dk).onclick=function(){Object.keys(on).forEach(stop)};
sel.onchange=function(){clearTimeout(timer);var m=+this.value;if(m)timer=setTimeout(function(){var c=S.ctx();master.gain.setTargetAtTime(0,c.currentTime,4);setTimeout(function(){Object.keys(on).forEach(stop);sel.value='0'},15000)},m*6e4)};
window.addEventListener('pagehide',function(){Object.keys(on).forEach(stop)});
window.__snd=on;
})();
