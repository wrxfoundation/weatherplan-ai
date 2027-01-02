/* 소리는 mp3 를 <audio> 로 낸다(아이폰은 소리를 셈으로 만들지 못하고 <audio> 크기도 못 바꾼다).
   이어지는 소리: 파일 앞뒤 4초가 미리 스며 있어, 끝나기 4초 전에 둘째를 틀면 이음매가 들리지 않는다 */
var VOL=(function(){try{var a=new Audio();a.volume=.5;return a.volume===.5}catch(e){return false}})();
function Track(src,bad){var T={on:false,i:0,v:1},A=[0,1].map(function(){var a=new Audio();a.preload='none';a.src=src;return a}),rp=0;T.a=A;
 function put(v){T.v=v;if(VOL)A.forEach(function(a){a.volume=Math.max(0,Math.min(1,v))})}
 function rew(a){a.pause();try{a.currentTime=0}catch(e){}}
 function go(){var o=A[T.i],n=A[T.i^1],p;T.i^=1;try{n.currentTime=0}catch(e){}n.muted=false;p=n.play();p&&p.catch(function(){if(!T.on||A[T.i]!==n)return;T.i^=1;o.loop=true;if(o.ended)o.play().catch(function(){})})}
 A.forEach(function(a){a.addEventListener('timeupdate',function(){if(T.on&&a===A[T.i]&&!a.loop&&a.duration-a.currentTime<=4)go()});a.addEventListener('ended',function(){if(T.on&&a===A[T.i])go()})});
 T.start=function(){clearInterval(rp);put(1);if(T.on)return;T.on=true;A.forEach(function(a){a.loop=false;rew(a)});var n=A[T.i],o=A[T.i^1],p;n.muted=false;p=n.play();p&&p.catch(function(e){if(T.on&&e.name!=='AbortError'){T.on=false;bad&&bad()}});
  /* 둘째도 손길 안에서 한 번 깨워 둬야 나중에 저절로 이어진다 */
  o.muted=true;p=o.play();p&&p.then(function(){if(A[T.i]!==o||!T.on)rew(o);o.muted=false},function(){o.muted=false})};
 T.to=function(v,s,end){clearInterval(rp);if(!VOL){end&&end();return}var a=T.v,t=Date.now();rp=setInterval(function(){var u=Math.min(1,(Date.now()-t)/(s*1000));put(a+(v-a)*u);if(u===1){clearInterval(rp);end&&end()}},50)};
 T.stop=function(s){if(!T.on)return;T.on=false;T.to(0,s||.6,function(){A.forEach(rew)})};
 T.time=function(){return A[T.i].currentTime};return T}
/* 짧은 소리: 이름마다 여럿을 돌려 쓴다. 첫 손길에 한꺼번에 깨워 둔다 */
var SFX={},woke=false;
function sfx(k){var s=SFX[k],a;if(!s)return;a=s.a[s.i=(s.i+1)%s.a.length];if(a.muted)return;try{a.currentTime=0}catch(e){}var p=a.play();p&&p.catch(function(){})}
function load(m,n){Object.keys(m).forEach(function(k){SFX[k]={i:0,a:[]};for(var i=0;i<(n||2);i++){var a=new Audio(m[k]);a.preload='auto';SFX[k].a.push(a)}});
 function wake(){if(woke)return;woke=true;Object.keys(SFX).forEach(function(k){SFX[k].a.forEach(function(a){if(a.currentTime>0)return;a.muted=true;var p=a.play(),z=function(){a.pause();try{a.currentTime=0}catch(e){}a.muted=false};p?p.then(z,function(){a.muted=false;woke=false}):z()})})}
 ['touchend','click'].forEach(function(e){D.addEventListener(e,wake,{passive:true})})}
