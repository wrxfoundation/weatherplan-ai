// 라이브 날씨: ① 평균 속도에 흐른 시간을 곱해 숫자를 올린다 ② 관측 기관에서 지금 값을 받아 온다
// 첫 화면 조각(.lvh)과 라이브 쪽(.lvp)이 함께 쓴다. 화면 밖이거나 탭이 가려지면 멈춘다
(function(){
var root=[].slice.call(document.querySelectorAll('.lvh,.lvp'));if(!root.length)return;
var $=function(s,p){return(p||document).querySelector(s)},$$=function(s,p){return[].slice.call((p||document).querySelectorAll(s))};
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.paper==='ink';
var mode='day',opened=Date.now(),LAB={day:'오늘 0시부터',year:'올해 1월 1일부터',open:'이 쪽을 연 뒤로'};
function since(){var n=new Date();return mode==='open'?opened:mode==='year'?+new Date(n.getFullYear(),0,1):+new Date(n.getFullYear(),n.getMonth(),n.getDate())}
function secs(){return Math.max(0,(Date.now()-since())/1000)}
var F={};function fmt(v,d){return(F[d]||(F[d]=new Intl.NumberFormat('ko-KR',{minimumFractionDigits:d,maximumFractionDigits:d}))).format(v)}
function put(e,t){if(e.textContent!==t)e.textContent=t}
// ── 세는 숫자
function draw(box){var s=secs();
 $$('[data-lv]',box).forEach(function(e){var d=+e.dataset.d,v=e.dataset.lv*s,k=Math.pow(10,d);put(e,fmt(Math.floor(v*k)/k,d))});
 $$('[data-lvside]',box).forEach(function(e){put(e,'한 변 '+fmt(Math.cbrt(e.dataset.lvside*s),1)+'m')});
 $$('[data-lvsoy]',box).forEach(function(e){e.hidden=false;put(e,' 이 쪽을 연 뒤로 소양호 '+fmt(e.dataset.lvsoy*(Date.now()-opened)/1000,2)+'개만큼 내렸습니다.')})}
function labels(){$$('[data-lvp]').forEach(function(e){put(e,LAB[mode])});}
var seen=[],timer=0,last=0;
function loop(t){timer=0;if(document.hidden||!seen.length)return;if(t-last>80){last=t;seen.forEach(draw)}timer=requestAnimationFrame(loop)}
function wake(){if(calm||timer||document.hidden||!seen.length)return;timer=requestAnimationFrame(loop)}
labels();root.forEach(draw);
// 움직임 줄이기와 전자책 화면에서는 10초에 한 번만 고친다
if(calm)setInterval(function(){if(!document.hidden)root.forEach(draw)},10000);
var parts=[];root.forEach(function(r){var l=$$('.lv-lead,.lv-blk,.lv-g4,.lv-got',r);parts=parts.concat(l)});
if('IntersectionObserver'in window){var io=new IntersectionObserver(function(l){l.forEach(function(x){var i=seen.indexOf(x.target);x.target.classList.toggle('lv-on',x.isIntersecting&&!calm);if(x.isIntersecting){if(i<0)seen.push(x.target);if(!calm)draw(x.target);fetchIn(x.target)}else if(i>=0)seen.splice(i,1)});wake()},{rootMargin:'120px'});parts.forEach(function(p){io.observe(p)})}
else{seen=parts;parts.forEach(fetchIn);wake()}
document.addEventListener('visibilitychange',function(){wake();if(!document.hidden)again(0)});
var sw=$('.lv-sw');if(sw){sw.hidden=false;sw.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;mode=b.value;$$('button',sw).forEach(function(x){x.setAttribute('aria-pressed',x===b)});labels();root.forEach(draw)})}
// ── 받아 오는 값
function get(u,text){var c=new AbortController(),t=setTimeout(function(){c.abort()},15000);return fetch(u,{signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'}).then(function(r){if(!r.ok)throw 0;return text?r.text():r.json()}).finally(function(){clearTimeout(t)})}
function when(s){if(!/Z$|[+-]\d\d:?\d\d$/.test(s))s+='Z';return new Date(s)}
function hm(d){var n=new Date(),day=d.toDateString()===n.toDateString()?'':(d.getMonth()+1)+'월 '+d.getDate()+'일 ',old=(n-d)/36e5;return day+d.toLocaleTimeString('ko-KR',{hour:'numeric',minute:'2-digit'})+' 관측'+(old>3?' (오래된 값)':'')}
function num(v){return typeof v==='number'&&isFinite(v)}
var SW='https://services.swpc.noaa.gov/',NW='https://api.weather.gov/';
// 이름: [다시 묻는 간격(분), 묻기, 그리기]
var deg={};
var JOB={
 wind:[1,function(){return get(SW+'products/summary/solar-wind-speed.json').then(function(j){var x=Array.isArray(j)?j[0]:j,v=x&&x.proton_speed;if(!num(v)||v<=0)throw 0;return{v:fmt(v,0),at:hm(when(x.time_tag)),n:v}})},
  function(r){$$('[data-lvtrip]').forEach(function(e){var t=fmt(325/r.n,1);put(e,e.dataset.lvtrip?'이 바람을 타면 서울에서 부산까지 '+t+'초입니다. 해를 떠나 지구에 닿는 데는 '+fmt(149.6e6/r.n/86400,0)+'일쯤 걸립니다.':'서울~부산 '+t+'초 · ')});$$('[data-lvneedle]').forEach(function(e){e.classList.add('lv-ok');e.style.left=(Math.min(800,Math.max(200,r.n))-200)/6+'%'})}],
 kp:[5,function(){return get(SW+'json/planetary_k_index_1m.json').then(function(j){var x=j[j.length-1];if(!x||!num(x.estimated_kp))throw 0;return{v:fmt(x.estimated_kp,1),at:hm(when(x.time_tag)).replace(' 관측',' 추정값'),n:x.estimated_kp}})},
  function(r,b){$$('.lv-kp i',b).forEach(function(e,i){e.style.setProperty('--f',Math.min(1,Math.max(0,r.n-i)).toFixed(2))})}],
 alert:[5,function(){return get(NW+'alerts/active/count').then(function(j){if(!num(j.total)||!num(j.land)||!num(j.marine))throw 0;return{v:fmt(j.total,0),at:'땅 '+fmt(j.land,0)+'건, 바다 '+fmt(j.marine,0)+'건 · '+hm(new Date()).replace('관측','받음'),l:j.land,m:j.marine}})},
  function(r,b){var a=$$('.lv-al i',b);a[0].style.flexGrow=r.l;a[1].style.flexGrow=r.m;a[0].classList.add('lv-ok');a[1].classList.add('lv-ok')}],
 t:[15,function(b){return get(NW+'stations/'+b.dataset.id+'/observations/latest').then(function(j){var p=j.properties,v=p&&p.temperature&&p.temperature.value;if(!num(v))throw 0;return{v:fmt(v,1).replace('-','−'),at:hm(when(p.timestamp)),n:v}})},
  function(r,b){$('em',b).style.left=Math.min(100,Math.max(0,r.n+50))+'%';deg[b.dataset.id]=r.n;var k=Object.keys(deg),g=$('[data-lvgap]');if(g&&k.length===4){var v=k.map(function(x){return deg[x]});put(g,'가장 더운 곳과 가장 추운 곳의 차이가 '+fmt(Math.max.apply(0,v)-Math.min.apply(0,v),1)+'도입니다.')}}],
 co2:[720,function(){return get('https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_trend_gl.txt',1).then(function(t){var l=t.split('\n').filter(function(x){return x&&x[0]!=='#'}).map(function(x){return x.trim().split(/\s+/).map(Number)}).filter(function(x){return x.length>=5&&x[3]>300&&x[3]<700});var z=l[l.length-1],y=l.filter(function(x){return x[0]===z[0]-1&&x[1]===z[1]&&x[2]===z[2]})[0];if(!z)throw 0;return{v:fmt(z[3],1),at:z[0]+'년 '+z[1]+'월 '+z[2]+'일의 세계 평균'+(y?'. 한 해 전 같은 날보다 '+fmt(Math.abs(z[3]-y[3]),1)+'ppm '+(z[3]<y[3]?'적습니다':'많습니다'):''),l:l}})},
  function(r,b){var l=r.l,a=l.map(function(x){return x[3]}),lo=Math.min.apply(0,a),hi=Math.max.apply(0,a),p='';for(var i=0;i<l.length;i+=7)p+=(p?'L':'M')+(i/(l.length-1)*480).toFixed(1)+' '+(112-(a[i]-lo)/(hi-lo)*100).toFixed(1);$('svg',b).innerHTML='<path d="'+p+'"/>';var c=$('.lv-cx',b);if(!c){c=document.createElement('p');c.className='lv-cx';$('svg',b).after(c)}c.innerHTML='<span>'+l[0][0]+'년 '+fmt(a[0],0)+'</span><span>'+l[l.length-1][0]+'년 '+fmt(a[a.length-1],0)+'</span>'}]};
var got={},busy={};
function run(k,id,force){var key=k+(id||''),J=JOB[k];if(busy[key]||(!force&&got[key]&&Date.now()-got[key]<J[0]*6e4))return;busy[key]=1;
 var boxes=$$('[data-lvget="'+k+'"]').filter(function(b){return!id||b.dataset.id===id});
 J[1](boxes[0]).then(function(r){got[key]=Date.now();boxes.forEach(function(b){b.classList.remove('lv-no');put($('[data-out]',b),r.v);J[2](r,b)});at(k,boxes,r.at)},function(){
  // 먼저 받아 둔 값이 있으면 그대로 두고, 없으면 못 받았다고 적는다
  if(got[key])return;boxes.forEach(function(b){b.classList.add('lv-no');put($('[data-out]',b),'받지 못했습니다')});at(k,boxes,'잠시 뒤에 다시 받아 봅니다')}).finally(function(){busy[key]=0})}
function at(k,boxes,t){$$('[data-lvat="'+k+'"]').forEach(function(e){if(k!=='t'||boxes.some(function(b){return b.contains(e)}))put(e,t)})}
function fetchIn(p,force){var l=$$('[data-lvget]',p);l.forEach(function(b){run(b.dataset.lvget,b.dataset.id,force)})}
function again(force){(seen.length?seen:[]).forEach(function(p){fetchIn(p,force)})}
setInterval(function(){if(!document.hidden)again(0)},60000);
var re=$('[data-lvre]');if(re){re.hidden=false;re.addEventListener('click',function(){$$('.lvp .lv-got,.lvp .lv-blk').forEach(function(p){fetchIn(p,1)})})}
})();
