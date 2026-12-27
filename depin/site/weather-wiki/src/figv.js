// 원리 그림의 영상(.fvs)과 바람 계급의 영상(.bfv). app.js 뒤에 이어 붙는다. 화면에 들어온 것만 받고, 데이터 아끼기 · 움직임 줄이기면 멈춘 그림을 둔다
(function(){
'use strict';
var U=window.WWU,$=U.$,$$=U.$$,R=document.documentElement,mm=matchMedia('(prefers-reduced-motion:reduce)');
var calm=function(){return mm.matches||R.dataset.paper==='ink'||!!(navigator.connection&&navigator.connection.saveData)};
var mk=function(src,loop){var v=document.createElement('video');v.muted=true;v.loop=loop;v.playsInline=true;v.preload='none';v.tabIndex=-1;v.setAttribute('aria-hidden','true');v.src='video/'+src+'.mp4';
  v.addEventListener('playing',function(){v.classList.add('on')});return v};
var btn=function(){var b=U.el('button','vbtn');b.type='button';b.innerHTML='<svg class="i p1" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg><svg class="i p2" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5.500v13l10-6.500z"/></svg>';return b};
var see=function(n,f){if('IntersectionObserver'in window)new IntersectionObserver(function(e){f(e[e.length-1].isIntersecting)},{threshold:.25}).observe(n);else f(true)};

$$('.fvs').forEach(function(box){
  var two='two'in box.dataset,v=null,b=btn(),want=!calm(),vis=false,tm=0,held='',bs=two?$$('.fvb button',box.parentNode):[];
  var lab=function(){b.setAttribute('aria-pressed',!want);b.setAttribute('aria-label',want?'그림 멈추기':'그림 움직이기');box.classList.toggle('off',!want)};
  // 두 상태 그림: a 는 처음, m 은 바뀌는 동안, b 는 다 바뀐 뒤
  var now=function(s){box.dataset.now=s;bs.forEach(function(x){x.setAttribute('aria-pressed',(x.value==='a')===(s==='a'))})};
  var rew=function(){if(v){v.pause();v.classList.remove('on');setTimeout(function(){if(v.paused)v.currentTime=0},500)}now('a')};
  var get=function(){if(v)return v;v=mk(box.dataset.fv,!two);box.insertBefore(v,$('svg',box));
    if(two){v.addEventListener('timeupdate',function(){var p=v.currentTime/(v.duration||5);now(p<.08?'a':p<.7?'m':'b')});
      v.addEventListener('ended',function(){now('b');if(held)return;tm=setTimeout(function(){rew();tm=setTimeout(function(){if(want&&vis&&!held)go()},2600)},4200)})}return v};
  var go=function(){var p=get().play();if(p)p.catch(function(){want=false;lab()})};
  var run=function(){clearTimeout(tm);if(!want||!vis){if(v)v.pause();return}
    if(two&&(held==='a'||(v&&v.ended)))return;if(two&&!v){now('a');tm=setTimeout(go,1600);return}go()};
  box.appendChild(b);lab();if(two)now('a');
  b.addEventListener('click',function(){want=!want;held='';lab();if(want&&v&&v.ended)rew();run()});
  bs.forEach(function(x){x.addEventListener('click',function(){clearTimeout(tm);held=x.value;if(held==='a'){rew();return}
    if(v&&v.ended){now('b');return}want=true;lab();go()})});
  see(box,function(s){vis=s;run()})});

/* 바람 계급: 표의 열세 계급을 다섯 장면으로 보이고, 장면 안에서는 빠르기와 바람 줄기로 가른다 */
window.WWB=function(box){
  var V=[],cur=-1,vis=false,rate=1,cv=$('canvas',box),g=cv.getContext('2d'),W=cv.width,H=cv.height,w=6,bf=6,id=0,last=0,seed=[],i;for(i=0;i<90;i++)seed.push(Math.random());
  var OF=[0,1,1,1,1,2,2,2,2,3,4,4,4],RT=[1,.55,.75,1,1.25,.75,1,1.2,1.45,1.15,1,1.2,1.4];
  var play=function(){V.forEach(function(v,k){if(k!==cur){v.classList.remove('on');v.pause()}});if(calm()||!vis)return;
    var v=V[cur];if(!v){v=V[cur]=mk('fig-beaufort-'+cur,true);box.insertBefore(v,cv)}v.defaultPlaybackRate=v.playbackRate=rate;var p=v.play();if(p)p.catch(function(){})};
  var draw=function(t){var d=Math.min(.05,(t-last)/1000||0),i,X,Y;last=t;w+=(bf-w)*Math.min(1,d*3);g.clearRect(0,0,W,H);g.strokeStyle='#fff';g.lineCap='round';
    var n=Math.round(w*1.7),s=t/1000;for(i=0;i<n&&w>=1;i++){var sp=90+w*95,l=26+w*15;X=((seed[i]*W*1.5+s*sp*(.7+seed[i+30]*.6))%(W*1.5))-W*.25;Y=H*(.05+seed[i+60]*.8);g.globalAlpha=.16+w*.016;g.lineWidth=1.5+w*.09;g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+l*.5,Y-5,X+l,Y+w*.4);g.stroke()}
    if(w>9.5){g.globalAlpha=.2;g.lineWidth=1.6;g.beginPath();for(i=0;i<90;i++){X=(seed[i]*W*1.3+s*(1500+w*70)*(.8+seed[(i*7)%90]*.4))%(W*1.3)-W*.15;Y=(seed[(i*3)%90]*H*1.2+s*420)%(H*1.1);g.moveTo(X,Y);g.lineTo(X-46,Y-11)}g.stroke()}
    g.globalAlpha=1;id=vis&&!calm()?requestAnimationFrame(draw):0};
  var kick=function(){if(vis&&!id&&!calm()){last=performance.now();id=requestAnimationFrame(draw)}};
  see(box,function(s){vis=s;if(!s)V.forEach(function(v){v.pause()});play();kick()});
  new MutationObserver(function(){if(calm()){V.forEach(function(v){v.pause();v.classList.remove('on')});g.clearRect(0,0,W,H)}else{play();kick()}}).observe(R,{attributes:true,attributeFilter:['data-paper']});
  return function(n){bf=n;rate=RT[n];cur=OF[n];box.style.setProperty('--b',cur);play()}};
})();
