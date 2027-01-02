// 라이브 날씨: ① 평균 속도에 흐른 시간을 곱해 숫자를 올린다 ② 관측 기관에서 지금 값을 받아 온다
// 첫 화면 조각(.lvh)과 라이브 쪽(.lvp)이 함께 쓴다. 화면 밖이거나 탭이 가려지면 멈춘다
(function(){
var root=[].slice.call(document.querySelectorAll('.lvh,.lvp'));if(!root.length)return;
var $=function(s,p){return(p||document).querySelector(s)},$$=function(s,p){return[].slice.call((p||document).querySelectorAll(s))};
// 첫 화면의 열일곱 가지는 들어올 때마다 차례를 섞는다. 받아 온 값은 네 칸마다 하나쯤 나오게 끼운다
(function(){var u=$('.lvh .lv-g4');if(!u)return;var mix=function(a){for(var i=a.length;i>1;){var j=Math.random()*i--|0,t=a[i];a[i]=a[j];a[j]=t}return a},l=mix($$('li:not([data-got])',u));mix($$('li[data-got]',u)).forEach(function(e,i){l.splice(i*4+(Math.random()*4|0),0,e)});l.forEach(function(e){u.appendChild(e)});u.scrollLeft=0})();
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
 $$('[data-lvsoy]',box).forEach(function(e){e.hidden=false;put(e,' 이 쪽을 연 뒤로 소양호 '+fmt(e.dataset.lvsoy*(Date.now()-opened)/1000,2)+'개만큼 내렸습니다.')});balloon(box)}
// 다음 관측 시각(세계 표준시 0시와 12시)까지. 하루 줄의 금도 읽는 분의 시각에 맞춘다
function balloon(box){$$('[data-lvnext]',box).forEach(function(e){var n=Date.now(),h=432e5,s=Math.ceil((h-n%h)/1000);put(e,(s>=3600?Math.floor(s/3600)+'시간 ':'')+Math.floor(s%3600/60)+'분'+(calm||e.dataset.lvnext?'':' '+s%60+'초'))});
 $$('[data-lvday]',box).forEach(function(e){var d=new Date(),a=+new Date(d.getFullYear(),d.getMonth(),d.getDate()),h=432e5,f=Math.ceil(a/h)*h;$$('u',e).forEach(function(u,i){u.style.left=(f+i*h-a)/864e3+'%'});$('em',e).style.left=(d-a)/864e3+'%';$('em',e).classList.add('lv-ok')})}
function labels(){$$('[data-lvp]').forEach(function(e){put(e,LAB[mode])});}
var seen=[],timer=0,last=0;
function loop(t){timer=0;if(document.hidden||!seen.length)return;if(t-last>80){last=t;seen.forEach(draw)}timer=requestAnimationFrame(loop)}
function wake(){if(calm||timer||document.hidden||!seen.length)return;timer=requestAnimationFrame(loop)}
labels();root.forEach(draw);
// 움직임 줄이기와 전자책 화면에서는 10초에 한 번만 고친다
if(calm)setInterval(function(){if(!document.hidden)root.forEach(draw)},10000);
var parts=[];root.forEach(function(r){var l=$$('.lv-lead,.lv-blk,.lvh .lv-c,.lv-got',r);parts=parts.concat(l)});
if('IntersectionObserver'in window){var io=new IntersectionObserver(function(l){l.forEach(function(x){var i=seen.indexOf(x.target);x.target.classList.toggle('lv-on',x.isIntersecting&&!calm);if(x.isIntersecting){if(i<0)seen.push(x.target);if(!calm)draw(x.target);fetchIn(x.target)}else if(i>=0)seen.splice(i,1)});wake()},{rootMargin:'120px'});parts.forEach(function(p){io.observe(p)})}
else{seen=parts;parts.forEach(fetchIn);wake()}
document.addEventListener('visibilitychange',function(){wake();if(!document.hidden)again(0)});
var sw=$('.lv-sw');if(sw){sw.hidden=false;sw.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;mode=b.value;$$('button',sw).forEach(function(x){x.setAttribute('aria-pressed',x===b)});labels();root.forEach(draw)})}
// ── 받아 오는 값
// 바깥 연결이 막힌 곳(아티팩트 미리보기)에서는 tools/live-snap.mjs 가 미리 받아 둔 값(window.WWLIVE)을 쓰고, 받아 둔 값이라고 적는다
var kept={},asking='';
function get(u,text){var q=asking,c=new AbortController(),t=setTimeout(function(){c.abort()},15000);return fetch(u,{signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'}).then(function(r){if(!r.ok)throw 0;return text?r.text():r.json()}).then(function(j){delete kept[q];return j},function(e){var s=window.WWLIVE&&WWLIVE[u];if(s===undefined)throw e;kept[q]=1;return s}).finally(function(){clearTimeout(t)})}
function when(s){if(!/Z$|[+-]\d\d:?\d\d$/.test(s))s+='Z';return new Date(s)}
function hm(d){var n=new Date(),day=d.toDateString()===n.toDateString()?'':(d.getMonth()+1)+'월 '+d.getDate()+'일 ',old=(n-d)/36e5;return day+d.toLocaleTimeString('ko-KR',{hour:'numeric',minute:'2-digit'})+' 관측'+(old>3?' (오래된 값)':'')}
function num(v){return typeof v==='number'&&isFinite(v)}
var SW='https://services.swpc.noaa.gov/',NW='https://api.weather.gov/';
// 이름: [다시 묻는 간격(분), 묻기, 그리기]
var deg={};
var JOB={
 wind:[1,function(){return get(SW+'products/summary/solar-wind-speed.json').then(function(j){var x=Array.isArray(j)?j[0]:j,v=x&&x.proton_speed;if(!num(v)||v<=0)throw 0;return{v:fmt(v,0),at:hm(when(x.time_tag)),n:v}})},
  function(r){$$('[data-lvtrip]').forEach(function(e){var t=fmt(325/r.n,1);put(e,e.dataset.lvtrip?'이 바람을 타면 서울에서 부산까지 '+t+'초입니다. 해를 떠나 지구에 닿는 데는 '+fmt(149.6e6/r.n/86400,0)+'일쯤 걸립니다.':'서울~부산 '+t+'초 · ')});$$('[data-lvneedle]').forEach(function(e){e.classList.add('lv-ok');e.style.left=(Math.min(800,Math.max(200,r.n))-200)/6+'%'})}],
 // 1분마다 나오는 추정값은 세 시간 칸이 바뀔 때마다 0에서 다시 쌓여, 칸의 처음에는 늘 조용해 보인다. 그래서 끝난 세 시간의 값을 쓴다
 kp:[15,function(){return get(SW+'products/noaa-planetary-k-index.json').then(function(j){var x=j[j.length-1],v=x&&+x.Kp;if(!x||!num(v))throw 0;var a=when(x.time_tag),b=new Date(+a+108e5),h=function(d){return d.toLocaleTimeString('ko-KR',{hour:'numeric'})};return{v:fmt(v,1),at:(b.toDateString()===new Date().toDateString()?'':(b.getMonth()+1)+'월 '+b.getDate()+'일 ')+h(b)+'까지 세 시간의 값'+(Date.now()-b>216e5?' (오래된 값)':''),n:v}})},
  function(r,b){$$('.lv-kp i',b).forEach(function(e,i){e.style.setProperty('--f',Math.min(1,Math.max(0,r.n-i)).toFixed(2))})}],
 alert:[5,function(){return get(NW+'alerts/active/count').then(function(j){if(!num(j.total)||!num(j.land)||!num(j.marine))throw 0;return{v:fmt(j.total,0),at:'땅 '+fmt(j.land,0)+'건, 바다 '+fmt(j.marine,0)+'건 · '+hm(kept.alert&&WWLIVE.at?new Date(WWLIVE.at):new Date()).replace('관측','받음'),l:j.land,m:j.marine}})},
  function(r,b){var a=$$('.lv-al i',b);if(!a[0])return;a[0].style.flexGrow=r.l;a[1].style.flexGrow=r.m;a[0].classList.add('lv-ok');a[1].classList.add('lv-ok')}],
 t:[15,function(b){return get(NW+'stations/'+b.dataset.id+'/observations?limit=6').then(function(j){/* 마지막 관측에 기온이 빠질 때가 있어 여섯 번 안에서 기온이 있는 가장 새것을 쓴다 */var p=(j.features||[]).map(function(f){return f.properties}).filter(function(p){return p&&p.temperature&&num(p.temperature.value)})[0];if(!p)throw 0;var v=p.temperature.value;return{v:fmt(v,1).replace('-','−'),at:hm(when(p.timestamp)),n:v}})},
  function(r,b){$('em',b).style.left=Math.min(100,Math.max(0,r.n+50))+'%';deg[b.dataset.id]=r.n;var k=Object.keys(deg),g=$('[data-lvgap]');if(g&&k.length===4){var v=k.map(function(x){return deg[x]});put(g,'가장 더운 곳과 가장 추운 곳의 차이가 '+fmt(Math.max.apply(0,v)-Math.min.apply(0,v),1)+'도입니다.')}}],
 // 흑점: 날마다 한 줄, 서른 날치. 다섯째 칸이 흑점 수
 spot:[180,function(){return get(SW+'text/daily-solar-indices.txt',1).then(function(t){var l=t.split('\n').filter(function(x){return/^\d{4} /.test(x)}).map(function(x){return x.trim().split(/\s+/).map(Number)}).filter(function(x){return num(x[4])&&x[4]>=0}),z=l[l.length-1];if(!z)throw 0;return{v:fmt(z[4],0),at:z[1]+'월 '+z[2]+'일의 값',l:l}})},
  function(r,b){sunPic(b);var a=r.l.map(function(x){return x[4]}),hi=Math.max.apply(0,a)||1,p=a.map(function(v,i){return(i/(a.length-1)*480).toFixed(1)+' '+(114-v/hi*106).toFixed(1)}).join('L'),z=r.l[0];$('svg:not(.ic)',b).innerHTML='<path class="f" d="M0 120L'+p+'L480 120Z"/><path d="M'+p+'"/>';var c=$('.lv-cx',b);if(!c){c=document.createElement('p');c.className='lv-cx';$('svg:not(.ic)',b).after(c)}c.innerHTML='<span>'+z[1]+'월 '+z[2]+'일 '+a[0]+'</span><span>서른 날의 최고 '+hi+'</span>'}],
 // 엑스선: 글자는 열 배씩(A 1e-8 W/㎡ 부터 X 1e-4 까지)
 flare:[5,function(){return get(SW+'json/goes/primary/xray-flares-latest.json').then(function(j){var x=Array.isArray(j)?j[0]:j,c=x&&x.current_class,m=/^([ABCMX])(\d+(?:\.\d+)?)$/.exec(c||'');if(!m||!+m[2])throw 0;var t=x.max_class&&x.max_time&&when(x.max_time);return{v:c,at:hm(when(x.time_tag)),n:'ABCMX'.indexOf(m[1])+Math.log10(+m[2]),last:t?'마지막 폭발은 '+hm(t).replace(/ 관측.*/,'')+'에 '+x.max_class+'급까지 올랐습니다.':''}})},
  function(r,b){sunPic(b);var e=$('.lv-mt em',b),k=Math.pow(10,4-r.n),q=Math.pow(10,Math.max(0,Math.floor(Math.log10(k))-1));e.style.left=Math.min(100,Math.max(0,r.n*20))+'%';e.classList.add('lv-ok');put($('[data-lvx]',b),(k>1?'가장 센 X급이 되려면 지금보다 '+(k<10?fmt(k,1):fmt(Math.round(k/q)*q,0))+'배쯤 세져야 합니다. ':'가장 센 X급의 엑스선이 지금 나오고 있습니다. ')+r.last)}],
 // 산꼭대기 바람: 값 칸이 빌 때가 많아 관측 전문(예: 08081G92KT)에서 읽는다. 1노트는 시속 1.852km
 peak:[15,function(){return get(NW+'stations/KMWN/observations?limit=8').then(function(j){var o=(j.features||[]).map(function(f){var p=f.properties||{},m=/ (?:\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT\b/.exec(p.rawMessage||'');return{t:p.timestamp,v:m?m[1]*1.852:p.windSpeed&&p.windSpeed.value,g:m&&m[2]?m[2]*1.852:0}}).filter(function(o){return num(o.v)})[0];if(!o)throw 0;return{v:fmt(o.v,0),at:hm(when(o.t)),n:o.v,g:o.g}})},
  function(r,b){var e=$('.lv-mt em',b);if(!e)return;var u=$('.lv-mt u',b),w=function(v){return Math.min(100,v/3.72)+'%'};e.style.left=w(r.n);e.classList.add('lv-ok');u.style.width=w(r.g||r.n);put($('[data-lvx]',b),(r.g?'돌풍은 시속 '+fmt(r.g,0)+'km까지 붑니다. ':'')+'1934년에 잰 바람의 '+fmt((r.g||r.n)/3.72,0)+'%입니다.')}],
 co2:[720,function(){return get('https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_trend_gl.txt',1).then(function(t){var l=t.split('\n').filter(function(x){return x&&x[0]!=='#'}).map(function(x){return x.trim().split(/\s+/).map(Number)}).filter(function(x){return x.length>=5&&x[3]>300&&x[3]<700});var z=l[l.length-1],y=l.filter(function(x){return x[0]===z[0]-1&&x[1]===z[1]&&x[2]===z[2]})[0];if(!z)throw 0;return{v:fmt(z[3],1),at:z[0]+'년 '+z[1]+'월 '+z[2]+'일의 세계 평균'+(y?'. 한 해 전 같은 날보다 '+fmt(Math.abs(z[3]-y[3]),1)+'ppm '+(z[3]<y[3]?'적습니다':'많습니다'):''),l:l}})},
  function(r,b){var l=r.l,a=l.map(function(x){return x[3]}),lo=Math.min.apply(0,a),hi=Math.max.apply(0,a),p='';for(var i=0;i<l.length;i+=7)p+=(p?'L':'M')+(i/(l.length-1)*480).toFixed(1)+' '+(112-(a[i]-lo)/(hi-lo)*100).toFixed(1);$('.lv-co>svg',b).innerHTML='<path d="'+p+'"/>';var c=$('.lv-cx',b);if(!c){c=document.createElement('p');c.className='lv-cx';$('.lv-co>svg',b).after(c)}c.innerHTML='<span>'+l[0][0]+'년 '+fmt(a[0],0)+'</span><span>'+l[l.length-1][0]+'년 '+fmt(a[a.length-1],0)+'</span>'}]};
// SDO 위성이 가장 최근에 찍은 해. 바깥 그림이 막힌 곳에서는 받아 둔 사진(WWLIVE.sun)을 쓰고, 그것도 없으면 자리를 접어 둔다
function sunPic(b){$$('[data-lvsun]',b).forEach(function(e){var f=e.dataset.lvsun,g=e.closest('.lv-sn'),s=window.WWLIVE&&WWLIVE.sun&&WWLIVE.sun[f];if(e.dataset.at&&Date.now()-e.dataset.at<9e5)return;e.dataset.at=Date.now();e.onload=function(){g.hidden=false};e.onerror=function(){if(s&&e.src!==s){e.src=s;var c=$('figcaption',g);if(!/받아 둔/.test(c.textContent))c.textContent+=' · 미리 받아 둔 사진'}else if(!e.naturalWidth)g.hidden=true};e.src='https://sdo.gsfc.nasa.gov/assets/img/latest/latest_512_'+f+'.jpg?'+Math.floor(Date.now()/9e5)})}
var got={},busy={};
function run(k,id,force){var key=k+(id||''),J=JOB[k];if(busy[key]||(!force&&got[key]&&Date.now()-got[key]<J[0]*6e4))return;busy[key]=1;
 var boxes=$$('[data-lvget="'+k+'"]').filter(function(b){return!id||b.dataset.id===id});
 asking=key;J[1](boxes[0]).then(function(r){got[key]=Date.now();boxes.forEach(function(b){b.classList.remove('lv-no');tag(b,kept[key]?2:1);put($('[data-out]',b),r.v);J[2](r,b)});at(k,boxes,r.at,kept[key])},function(){
  // 먼저 받아 둔 값이 있으면 그대로 두고, 없으면 못 받았다고 적는다
  if(got[key])return;boxes.forEach(function(b){if(k==='wind'&&b.closest('.lvh'))return usual(b);b.classList.add('lv-no');put($('[data-out]',b),'받지 못했습니다')});at(k,boxes,k==='wind'&&boxes[0].closest('.lvh')?'지금 값은 받지 못했습니다':'잠시 뒤에 다시 받아 봅니다')}).finally(function(){busy[key]=0})}
// 첫 화면의 태양풍은 못 받았을 때 빈자리 대신 흔한 속도를 보여 주고, 지금 값이 아니라고 적는다
function tag(b,on){var t=b.closest('.lvh')&&$('.lv-t',b.parentNode);if(t){t.classList.toggle('on',!!on);put(t,on===2?'받아 둔 값':on?'받아 온 값':'흔한 값')}}
function usual(b){put($('[data-out]',b),'400쯤');tag(b,0)}
function at(k,boxes,t,old){if(old)t=t.replace(' (오래된 값)','');$$('[data-lvat="'+k+'"]').forEach(function(e){if(k!=='t'||boxes.some(function(b){return b.contains(e)}))put(e,t+(old&&!e.closest('.lvh')?' · 미리 받아 둔 값':''))})}
function fetchIn(p,force){var l=(p.matches('[data-lvget]')?[p]:[]).concat($$('[data-lvget]',p));l.forEach(function(b){run(b.dataset.lvget,b.dataset.id,force)})}
function again(force){(seen.length?seen:[]).forEach(function(p){fetchIn(p,force)})}
setInterval(function(){if(!document.hidden)again(0)},60000);
// ── 되풀이 영상. 위 절반의 색에 아래 절반의 비침을 입혀 바탕 없이 그린다. 보일 때만 틀고, 움직임 줄이기 · 데이터 아끼기 · 전자책 화면에서는 멈춘 그림 그대로 둔다
(function(){var M=$$('[data-lvloop]'),sb=$$('[data-lvstop]');if(!M.length||calm||!('IntersectionObserver'in window)||(navigator.connection&&navigator.connection.saveData))return;
 var W=640,H=424,gc=document.createElement('canvas'),g=gc.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!g)return;gc.width=W;gc.height=H;g.viewport(0,0,W,H);
 var P=g.createProgram();[[g.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'],[g.FRAGMENT_SHADER,'precision mediump float;varying vec2 u;uniform sampler2D t;void main(){float a=smoothstep(.015,.985,texture2D(t,vec2(u.x,.502+u.y*.496)).r);vec3 c=texture2D(t,vec2(u.x,.002+u.y*.496)).rgb;gl_FragColor=vec4(min(c,vec3(a)),a);}']].forEach(function(x){var s=g.createShader(x[0]);g.shaderSource(s,x[1]);g.compileShader(s);g.attachShader(P,s)});
 g.bindAttribLocation(P,0,'p');g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return;g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 g.bindTexture(g.TEXTURE_2D,g.createTexture());[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T].forEach(function(w){g.texParameteri(g.TEXTURE_2D,w,g.CLAMP_TO_EDGE)});g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
 var stop=false,raf=0;try{stop=localStorage.getItem('ww-lvstop')==='1'}catch(e){}
 var L=M.map(function(m){return{m:m,on:false,t:-1}});
 function start(o){if(!o.v){var v=o.v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.preload='auto';v.src=o.m.dataset.lvloop;o.c=document.createElement('canvas');o.c.width=W;o.c.height=H;o.c.setAttribute('aria-hidden','true');o.x=o.c.getContext('2d')}
  var p=o.v.play();if(p)p.then(wakeUp,function(){})}
 function wakeUp(){if(!raf)raf=requestAnimationFrame(tick)}
 function sync(){L.forEach(function(o){if(o.on&&!stop&&!document.hidden)start(o);else if(o.v)o.v.pause()})}
 function tick(){raf=0;var live=0;L.forEach(function(o){var v=o.v;if(!v||v.paused)return;live=1;if(v.readyState<2||v.currentTime===o.t)return;o.t=v.currentTime;
   g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,v);g.drawArrays(g.TRIANGLES,0,3);o.x.clearRect(0,0,W,H);o.x.drawImage(gc,0,0);if(!o.c.parentNode){o.m.appendChild(o.c);o.m.classList.add('go')}});
  if(live)wakeUp()}
 var io=new IntersectionObserver(function(l){l.forEach(function(x){L.forEach(function(o){if(o.m===x.target)o.on=x.isIntersecting})});sync()},{rootMargin:'60px'});M.forEach(function(m){io.observe(m)});
 document.addEventListener('visibilitychange',sync);
 var lab=function(){sb.forEach(function(b){put(b,stop?'그림 움직이기':'그림 멈추기')})};lab();sb.forEach(function(b){b.hidden=false;b.addEventListener('click',function(){stop=!stop;try{localStorage.setItem('ww-lvstop',stop?'1':'0')}catch(e){}lab();sync()})})
})();
// ── 첫 화면의 줄 넘기기: 손가락과 트랙패드는 브라우저가, 단추와 마우스로 끄는 것은 여기서
(function(){var u=$('.lvh .lv-g4'),nv=$('.lv-nv');if(!u)return;
 function step(){var c=u.children;return c[1].offsetLeft-c[0].offsetLeft}
 function go(x){u.scrollTo({left:x,behavior:calm?'auto':'smooth'})}
 if(nv){nv.hidden=false;nv.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var s=step(),n=Math.max(1,Math.round(u.clientWidth/s)),end=u.scrollWidth-u.clientWidth,x=u.scrollLeft;
  // 끝에서 더 넘기면 처음으로, 처음에서 앞으로 가면 끝으로
  go(+b.value>0?(x>end-4?0:x+n*s):(x<4?end:x-n*s))})}
 var x0=0,s0=0,down=0,moved=0;
 u.addEventListener('dragstart',function(e){e.preventDefault()});
 u.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button)return;down=1;moved=0;x0=e.clientX;s0=u.scrollLeft});
 addEventListener('pointermove',function(e){if(!down)return;var d=e.clientX-x0;if(!moved&&Math.abs(d)<6)return;moved=1;u.classList.add('lv-dr');u.scrollLeft=s0-d});
 function up(e){if(!down)return;down=0;if(!moved)return;var s=step(),d=x0-e.clientX,x=Math.round(u.scrollLeft/s+(d>0?.35:-.35))*s;go(x);setTimeout(function(){u.classList.remove('lv-dr')},calm?0:450)}
 addEventListener('pointerup',up);addEventListener('pointercancel',up)})();
var re=$('[data-lvre]');if(re){re.hidden=false;re.addEventListener('click',function(){$$('.lvp .lv-got,.lvp .lv-blk').forEach(function(p){fetchIn(p,1)})})}
})();
