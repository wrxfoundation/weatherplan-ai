/* 날씨 루프 스튜디오: 칸을 눌러 네 마디 루프를 만든다. 소리는 sound-core.js 가 낸다 */
(function(){'use strict';
var S=window.SND,D=window.SNDD,$=function(q,r){return(r||document).querySelector(q)},A=function(q,r){return[].slice.call((r||document).querySelectorAll(q))};
var root=$('.sn-s');if(!root||!S)return;var say=$('#lp-say'),still=matchMedia('(prefers-reduced-motion:reduce)');
function note(t){say.textContent=t;say.classList.add('on');clearTimeout(note.t);note.t=setTimeout(function(){say.classList.remove('on')},3200)}
if(!S.ok){note('이 브라우저에서는 소리를 만들 수 없습니다.');$('#lp-play').disabled=true;return}
/* ---- 곡 ---- */
var DR='kshx',LAB={l:'가락',b:'베이스',k:'북',s:'손뼉',h:'잔박',x:'양념',p:'바탕'};
function dr(a){return[0,1,2,3].map(function(b){var s=a[b%a.length],m=0;for(var i=0;i<16;i++)if(s[i]==='x')m|=1<<i;return m})}
function seq(a,f){var o=[];for(var b=0;b<4;b++){var s=a[b%a.length],q=[];for(var i=0;i<16;i++)q.push(0);s&&s.split(' ').forEach(function(t){var p=t.split(':');q[+p[0]]=f(p[1])});o=o.concat(q)}return o}
function song(o){return calm({sky:o.sky,bpm:o.bpm,sw:o.sw||0,key:o.key||0,sc:o.sc,ch:o.ch,kit:{k:o.kit[0],s:o.kit[1],h:o.kit[2],x:o.kit[3],b:o.kit[4],l:o.kit[5],p:o.kit[6]},
 dr:{k:dr(o.k),s:dr(o.s),h:dr(o.h),x:dr(o.x)},bs:seq(o.b,Number),ld:seq(o.l,function(v){return v.split('+').reduce(function(m,r){return m|1<<r},0)}),
 bg:o.bg,vol:Object.assign({k:.8,s:.8,h:.8,x:.8,b:.8,l:.8,p:.8,bg:.8},o.vol),mute:{},dk:o.dk==null?.3:o.dk,wx:o.w[0],wy:o.w[1]})}
// 화음과 반음으로 부딪히는 가락은 옆 음으로 옮긴다
function calm(s){s.ld=s.ld.map(function(v,i){for(var o=0,r=0;r<8;r++)if(v>>r&1){var j=0,d=[0,-1,1,-2,2];while(j<4&&(r+d[j]<0||r+d[j]>7||S.avoid(s,i>>4,r+d[j])))j++;o|=1<<Math.max(0,Math.min(7,r+d[j]))}return o});return s}
var _='................',P={
rain:{sky:'rain',bpm:76,sw:55,key:2,sc:'minor',ch:[0,5,2,6],kit:['thunder','snow','hail','drip','lakebass','marimba','pines'],k:['x.....x...x.....','x.....x..x......'],s:['....x.......x...'],h:['x.x.x.x.x.x.x.x.','x.x.x.x.x.x.x.xx'],x:['...x......x.....','......x......x..'],b:['0:1 6:1 10:3','0:1 6:1 11:2','0:1 6:1 10:3','0:1 8:2 12:1'],l:['0:4 3:5 6:3 10:4','2:3 6:2 8:1','0:4 3:5 6:7 10:6 14:5','4:4 8:3 12:2'],bg:[['eaves',.75],['pagoda',.5]],w:[.72,.42],dk:.35},
storm:{sky:'storm',bpm:92,key:-3,sc:'dusk',ch:[0,0,5,4],kit:['thunder','spray','spark','pew','foghorn','tube','wires'],k:['x..x..x...x.x...','x..x..x...x...xx'],s:['....x.......x...','....x.......x.x.'],h:['x.xxx.xxx.xxx.xx'],x:[_,_,_,'............x...'],b:['0:1 3:1 6:1 10:1 12:2','0:1 3:1 6:1 10:3','0:1 3:1 6:1 10:1 12:2','0:1 3:1 6:3 12:2'],l:['0:3 6:4 12:5','0:4 8:2','0:3 6:4 12:6','0:5 4:4 8:3'],bg:[['hanok',.85],['lorenzo',.5]],w:[.78,.4],dk:.4},
snow:{sky:'snow',bpm:86,sw:30,key:5,sc:'major',ch:[0,4,5,3],kit:['icedrum','snow','hail','bead','lakebass','bell','pines'],k:['x.........x.....'],s:['....x.......x...','....x.......x..x'],h:['..x...x...x...x.'],x:['.......x.....x..','...x.......x....'],b:['0:1 10:1','0:1 10:3','0:1 10:1','0:1 8:2 12:3'],l:['0:4 4:3 8:2 14:3','0:5 6:4','0:6 4:5 8:4 12:2','0:3 4:4 8:5+2'],bg:[['snowwalk',.6],['sleet',.4]],w:[.84,.55],dk:.2},
fog:{sky:'fog',bpm:62,key:0,sc:'drift',ch:[0,1,5,4],kit:['thunder','spray','chirp','bead','foghorn','tube','wires'],k:['x...............','x.........x.....'],s:[_,'............x...'],h:[_],x:['......x.........','..........x...x.'],b:['0:1','0:1','0:1','0:1 8:3'],l:['4:2','2:4 10:3','4:5','0:4 8:2'],bg:[['waves',.9],['foghorn',.55]],w:[.58,.72],dk:.15},
clear:{sky:'clear',bpm:118,sw:12,key:0,sc:'major',ch:[3,4,2,5],kit:['thunder','snow','chirp','croak','lakebass','marimba','pines'],k:['x...x...x...x...'],s:['....x.......x...','....x..x....x...'],h:['..x...x...x...x.','..x..xx...x..xx.'],x:[_,'..............x.'],b:['2:1 6:1 10:1 14:3','2:1 6:1 10:1 14:2'],l:['0:4 3:4 6:5 10:4 12:2','0:5 3:5 6:6 10:5','0:4 3:4 6:5 10:7 12:6','0:5 3:4 6:2 10:1'],bg:[['cicada',.4],['stream',.5]],w:[.9,.3],dk:.5},
dusk:{sky:'dusk',bpm:100,sw:10,key:2,sc:'sand',ch:[0,1,0,3],kit:['thunder','ember','hail','drip','lakebass','tube','wires'],k:['x.....x.x.......','x.....x.x...x...'],s:['...x........x...','...x..........x.'],h:['x.xxx.xxx.xxx.xx','x.xxx.xxx.xxx.x.'],x:['..........x.....'],b:['0:1 6:1 8:1','0:1 6:1 8:2','0:1 6:1 8:1 14:3','0:1 6:3 8:2'],l:['0:4 6:3 8:2 11:1','0:1 4:2 8:1','0:4 6:5 8:6 11:5','0:3 4:2 8:1 12:0'],bg:[['dune',.7],['fire',.45]],w:[.8,.4],dk:.3},
aurora:{sky:'aurora',bpm:108,key:-3,sc:'drift',ch:[0,1,5,4],kit:['icedrum','snow','hail','pew','lakebass','marimba','wires'],k:['x.......x.......','x.......x.....x.'],s:['............x...'],h:['....x.......x...'],x:['x...............',_],b:['0:1 8:1','0:1 8:3'],l:['0:0 2:2 4:4 6:5 8:7 10:5 12:4 14:2','0:1 2:3 4:5 6:6 8:7 10:6 12:5 14:3','0:0 2:2 4:4 6:5 8:7 10:5 12:4 14:2','0:1 2:2 4:4 6:6 8:5 10:4 12:2 14:1'],bg:[['lakesong',.75],['whistler',.4]],w:[.8,.68],dk:.3,vol:{l:.62}},
dew:{sky:'dew',bpm:104,sw:20,key:5,sc:'major',ch:[0,3,1,4],kit:['icedrum','snow','hail','croak','lakebass','bell','pines'],k:['x.....x...x.....'],s:['....x.......x...'],h:['x.x.x.x.x.x.x.x.'],x:['..x.......x.x...','..x.....x...x...'],b:['0:1 6:1 10:3','0:1 6:1 10:2'],l:['0:2 3:3 6:4','2:5 6:4 10:3','0:2 3:3 6:4 10:6','2:5 6:3 10:2'],bg:[['frog',.45],['eaves',.5]],w:[.86,.42],dk:.3}};
var NAME={};A('[data-p]',root).forEach(function(b){NAME[b.dataset.p]=b.textContent.trim()});
/* ---- 주소로 나누기: 짧은 글자로 접는다 ---- */
function h4(n){return('000'+n.toString(16)).slice(-4)}
var IK=Object.keys(D.inst),SK=Object.keys(P),CK=Object.keys(D.clip),MK=Object.keys(S.SC);
function pack(s){return['1',SK.indexOf(s.sky),s.bpm,s.sw,s.key+12,MK.indexOf(s.sc),s.ch.join(''),S.T.map(function(t){return IK.indexOf(s.kit[t]).toString(36)}).join(''),DR.split('').map(function(r){return s.dr[r].map(h4).join('')}).join(''),s.bs.join(''),s.ld.map(function(v){return('0'+v.toString(16)).slice(-2)}).join(''),s.bg.map(function(b){return(b[0]?CK.indexOf(b[0]):'n')+'.'+Math.round(b[1]*100)}).join('.'),S.T.concat('bg').map(function(t){return Math.round(s.vol[t]*100)}).join('.'),S.T.concat('bg').map(function(t){return s.mute[t]?1:0}).join(''),Math.round(s.dk*100),Math.round(s.wx*100),Math.round(s.wy*100)].join('~')}
function unpack(x){try{var a=x.split('~');if(a[0]!=='1'||a.length<17)return null;var n=function(v,l,h){v=Math.round(+v);if(!(v>=l&&v<=h))throw 0;return v},s={sky:SK[n(a[1],0,7)],bpm:n(a[2],50,140),sw:n(a[3],0,100),key:n(a[4],0,24)-12,sc:MK[n(a[5],0,MK.length-1)],kit:{},dr:{},vol:{},mute:{}};
 s.ch=a[6].split('').map(function(v){return n(v,0,6)});if(s.ch.length!==4)throw 0;S.T.forEach(function(t,i){var k=IK[parseInt(a[7][i],36)];if(D.inst[k][1]!==t)throw 0;s.kit[t]=k});
 DR.split('').forEach(function(r,i){s.dr[r]=[0,1,2,3].map(function(b){return n(parseInt(a[8].substr(i*16+b*4,4),16),0,65535)})});s.bs=a[9].split('').map(function(v){return n(v,0,4)});s.ld=a[10].match(/../g).map(function(v){return n(parseInt(v,16),0,255)});if(s.bs.length!==64||s.ld.length!==64)throw 0;
 var g=a[11].split('.');s.bg=[0,1].map(function(i){return[g[i*2]==='n'?'':CK[n(g[i*2],0,CK.length-1)],n(g[i*2+1],0,100)/100]});var v=a[12].split('.');S.T.concat('bg').forEach(function(t,i){s.vol[t]=n(v[i],0,100)/100;if(a[13][i]==='1')s.mute[t]=1});s.dk=n(a[14],0,90)/100;s.wx=n(a[15],0,100)/100;s.wy=n(a[16],0,100)/100;return s}catch(e){return null}}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
/* ---- 처음 곡 ---- */
var s,bar=0,follow=true,undo=[];
function read(m){var n=null;try{if(m.slice(0,2)==='s=')n=unpack(decodeURIComponent(m.slice(2)))}catch(e){}if(m.slice(0,3)==='bg='){var q=m.slice(3).split(',').filter(function(x){return D.clip.hasOwnProperty(x)});if(q.length){n=song(P[skyOf(q[0])]);n.bg=[[q[0],.8],[q[1]||'',.6]]}}return n}
s=read(location.hash.slice(1))||unpack(store('ww-loop')||'')||song(P.rain);
function take(m){var n=read(m);if(n){keep();s=n;all();fresh()}}window.addEventListener('hashchange',function(){take(location.hash.slice(1))});
function skyOf(c){var r='clear';[['rain','eaves tinroof umbrella sahel'],['storm','pagoda drythunder haillake hailpane hanok lorenzo'],['snow','snowwalk sleet icicle'],['aurora','lakesong iceboom whistler chorus'],['fog','foghorn waves'],['dusk','dune fire fence tube wires'],['dew','frog bells stream']].forEach(function(a){if((' '+a[1]+' ').indexOf(' '+c+' ')>=0)r=a[0]});return r}
function keep(){undo.push(pack(s));if(undo.length>40)undo.shift();$('#lp-undo').disabled=false}
function saved(){store('ww-loop',pack(s))}
/* ---- 재생 ---- */
var Q=[],pl=S.player(function(){return s},function(t,r,k,f){Q.push([t,r,k,f]);if(Q.length>400)Q.splice(0,200)}),pb=$('#lp-play'),busy=false;
function face(v){[pb,$('#lp-mini')].forEach(function(b){b.setAttribute('aria-pressed',v);b.setAttribute('aria-label',v?'멈춤':'재생')})}
function toggle(){if(busy)return;if(pl.on){pl.stop();face(false);Q=[];head(-1);return}
 busy=true;follow=true;pb.classList.add('ld');pl.start().then(function(){face(true);draw()},function(){note('소리를 받지 못했습니다. 다시 눌러 주세요.')}).then(function(){busy=false;pb.classList.remove('ld')})}
pb.onclick=toggle;var mp=$('#lp-mini');mp.onclick=toggle;if('IntersectionObserver'in window)new IntersectionObserver(function(e){mp.hidden=e[0].isIntersecting}).observe(pb);document.addEventListener('keydown',function(e){if(e.code==='Space'&&!/INPUT|SELECT|BUTTON|A|AUDIO|TEXTAREA/.test(e.target.tagName)&&!e.target.closest('[role=slider]')){e.preventDefault();toggle()}});
function fresh(){ // 새 악기나 새 배경은 받은 뒤에 바꿔 낀다
 S.all(S.files(s)).then(function(){pl.set();pl.bg()},function(){note('소리를 받지 못했습니다.')})}
/* ---- 편집판 ---- */
var ed=$('#lp-ed'),ROW=[];for(var i=7;i>=0;i--)ROW.push(['l',i]);for(i=3;i>=0;i--)ROW.push(['b',i]);DR.split('').forEach(function(r){ROW.push([r,0])});
function optI(t){return IK.filter(function(k){return D.inst[k][1]===t}).map(function(k){return'<option value="'+k+'">'+D.inst[k][0]+'</option>'}).join('')}
function head1(t){return'<div class="sn-lb"><b>'+LAB[t]+'</b><select data-kit="'+t+'" aria-label="'+LAB[t]+' 악기">'+optI(t)+'</select><input type="range" min="0" max="100" data-vol="'+t+'" aria-label="'+LAB[t]+' 크기"><button type="button" class="sn-mu" data-mu="'+t+'" aria-pressed="false" aria-label="'+LAB[t]+' 끄기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path class="w" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/><path class="x" d="M16 9.5l5 5M21 9.5l-5 5"/></svg></button></div>'}
function cells(rows){return'<div class="sn-gr" role="group">'+rows.map(function(r){var o='';for(var k=0;k<16;k++)o+='<button type="button" tabindex="-1" data-r="'+r[0]+'" data-f="'+r[1]+'" data-k="'+k+'" aria-pressed="false"></button>';return o}).join('')+'</div>'}
ed.innerHTML='<div class="sn-bs" role="group" aria-label="마디">'+[0,1,2,3].map(function(b){return'<div><button type="button" data-bar="'+b+'">'+(b+1)+'마디</button><button type="button" class="ch" data-ch="'+b+'"></button></div>'}).join('')+'<button type="button" class="btn line" id="lp-copy">이 마디를 모든 마디에</button></div>'+
 ['l','b'].concat(DR.split('')).map(function(t){return'<div class="sn-tr t-'+t+'">'+head1(t)+cells(ROW.filter(function(r){return r[0]===t}))+'</div>'}).join('')+'<div class="sn-tr t-p">'+head1('p')+'<p>마디마다 화음을 길게 깔아 줍니다. 화음은 위의 마디 아래 글자를 누르면 바뀝니다.</p></div>';
var C={};A('.sn-gr button',ed).forEach(function(b){C[b.dataset.r+b.dataset.f+'.'+b.dataset.k]=b});C['l7.0'].tabIndex=0;
function val(r,f,k){var q=bar*16+k;return r==='l'?s.ld[q]>>f&1:r==='b'?s.bs[q]===f+1:s.dr[r][bar]>>k&1}
function put(r,f,k,v){var q=bar*16+k;if(r==='l')s.ld[q]=v?s.ld[q]|1<<f:s.ld[q]&~(1<<f);else if(r==='b'){if(v)s.bs[q]=f+1;else if(s.bs[q]===f+1)s.bs[q]=0}else s.dr[r][bar]=v?s.dr[r][bar]|1<<k:s.dr[r][bar]&~(1<<k)}
var NM=['도','도♯','레','미♭','미','파','파♯','솔','라♭','라','시♭','시'];
function grid(){ROW.forEach(function(r){var nm=r[0]==='l'?NM[(S.row(s,r[1])+120)%12]:r[0]==='b'?['밑음','셋째 음','다섯째 음','높은 밑음'][r[1]]:LAB[r[0]];for(var k=0;k<16;k++){var b=C[r[0]+r[1]+'.'+k],v=!!val(r[0],r[1],k);b.setAttribute('aria-pressed',v);b.setAttribute('aria-label',nm+' '+(k+1)+'째 칸')}});
 A('[data-bar]',ed).forEach(function(b,i){b.setAttribute('aria-pressed',i===bar);b.parentNode.classList.toggle('on',i===bar)});A('[data-ch]',ed).forEach(function(b,i){var n=S.chordName(s,i);b.textContent=n;b.setAttribute('aria-label',(i+1)+'마디 화음 '+n+', 누르면 바뀜')})}
var SCENE=$('.sn-sky',root),im=A('img',SCENE);
function sky(){var u='img/snd-'+s.sky+'.webp',a=im.filter(function(x){return x.classList.contains('on')})[0];if(a.getAttribute('src')!==u){var b=im[0]===a?im[1]:im[0];b.onload=function(){b.classList.add('on');a.classList.remove('on')};if(b.getAttribute('src')===u)b.onload();else b.src=u}SCENE.dataset.s=s.sky;$('#lp-name').textContent=NAME[s.sky];A('[data-p]',root).forEach(function(b){b.setAttribute('aria-pressed',b.dataset.p===s.sky)})}
function info(){$('#lp-info').textContent=s.bpm+' BPM, '+(S.sec(s)*4).toFixed(1)+'초'}
function knob(){var k=$('#lp-wind');k.style.left=(6+s.wx*88)+'%';k.style.top=(86-s.wy*72)+'%';k.setAttribute('aria-valuenow',Math.round(s.wx*100));k.setAttribute('aria-valuetext','또렷함 '+Math.round(s.wx*100)+', 울림 '+Math.round(s.wy*100))}
function cred(){var n=[],add=function(id){if(id&&n.indexOf(id)<0)n.push(id)};s.bg.forEach(function(b){if(!s.mute.bg&&b[1]>0)add(b[0])});S.T.forEach(function(t){if(!s.mute[t])D.inst[s.kit[t]][3].forEach(add)});add('pagoda');
 $('#lp-cred').textContent=n.map(function(i){var c=D.cred[i];return(D.name[i]?D.name[i]+', ':'')+c[0]+' / 녹음 '+c[1]+' / '+c[2]+' / '+c[3]}).join('\n')}
function ctl(){A('[data-kit]',ed).forEach(function(e){e.value=s.kit[e.dataset.kit]});A('[data-vol]',root).forEach(function(e){var t=e.dataset.vol;e.value=Math.round((t[0]==='@'?s.bg[+t[1]][1]:s.vol[t])*100)});A('[data-mu]',ed).forEach(function(e){var t=e.dataset.mu;e.setAttribute('aria-pressed',!!s.mute[t]);e.closest('.sn-tr').classList.toggle('mu',!!s.mute[t])});
 A('[data-bg]',root).forEach(function(e){e.value=s.bg[+e.dataset.bg][0]});$('#lp-bpm').value=s.bpm;$('#lp-sw').value=s.sw;$('#lp-sc').value=s.sc;$('#lp-key').value=s.key;A('.sn-f output',root).forEach(function(o,i){o.textContent=i?s.sw+'%':s.bpm})}
function all(){sky();ctl();grid();knob();info();cred();saved()}
function touch(){info();cred();saved();pl.set()}
// 칸 누르기와 긋기
var pen=null;
function at(e){var b=document.elementFromPoint(e.clientX,e.clientY);return b&&b.dataset&&b.dataset.r&&ed.contains(b)?b:null}
function ink(b,v){var r=b.dataset.r,f=+b.dataset.f,k=+b.dataset.k;if(!!val(r,f,k)===v)return;put(r,f,k,v);if(r==='b')grid();else b.setAttribute('aria-pressed',v);if(v&&!pl.on)pl.hit(r,bar*16+k,f).catch(function(){});cred();saved()}
ed.addEventListener('pointerdown',function(e){var b=at(e);if(!b||e.button)return;keep();pen={v:b.getAttribute('aria-pressed')!=='true',r:b.dataset.r};S.ctx();if(e.pointerType==='touch'){pen.b=b;pen.x=e.clientX;pen.y=e.clientY}else ink(b,pen.v)});
ed.addEventListener('pointermove',function(e){if(!pen)return;if(pen.b){if(Math.abs(e.clientX-pen.x)<8)return;ink(pen.b,pen.v);pen.b=null}var b=at(e);if(b&&b.dataset.r===pen.r)ink(b,pen.v)});
window.addEventListener('pointerup',function(){if(pen&&pen.b)ink(pen.b,pen.v);pen=null});window.addEventListener('pointercancel',function(){if(pen&&pen.b)undo.pop();pen=null});
ed.addEventListener('keydown',function(e){var b=e.target;if(!b.dataset||!b.dataset.r)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();keep();ink(b,b.getAttribute('aria-pressed')!=='true');return}
 var d={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];if(!d)return;e.preventDefault();var i=ROW.findIndex(function(r){return r[0]===b.dataset.r&&r[1]==b.dataset.f})+d[0],k=(+b.dataset.k+d[1]+16)%16;if(i<0||i>=ROW.length)return;var n=C[ROW[i][0]+ROW[i][1]+'.'+k];b.tabIndex=-1;n.tabIndex=0;n.focus()});
ed.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.bar){bar=+b.dataset.bar;follow=false;grid();head(-1)}
 else if(b.dataset.ch){keep();var i=+b.dataset.ch,a=S.SC[s.sc][3].slice().sort(),j=a.indexOf(s.ch[i]);s.ch[i]=a[(j+1)%a.length];bar=i;follow=false;grid();touch()}
 else if(b.id==='lp-copy'){keep();var ld=s.ld.slice(bar*16,bar*16+16),bs=s.bs.slice(bar*16,bar*16+16);s.ld=ld.concat(ld,ld,ld);s.bs=bs.concat(bs,bs,bs);DR.split('').forEach(function(r){var v=s.dr[r][bar];s.dr[r]=[v,v,v,v]});touch();note('네 마디가 같아졌습니다.')}
 else if(b.dataset.mu){keep();var t=b.dataset.mu;if(s.mute[t])delete s.mute[t];else s.mute[t]=1;ctl();touch()}});
/* ---- 조절 ---- */
$('#lp-sc').innerHTML=MK.map(function(k){return'<option value="'+k+'">'+S.SC[k][0]+'</option>'}).join('');$('#lp-key').innerHTML=[-5,-4,-3,-2,-1,0,1,2,3,4,5,6].map(function(k){return'<option value="'+k+'">'+NM[(k+12)%12]+'</option>'}).join('');
$('#lp-bg').innerHTML=[0,1].map(function(i){return'<div><select data-bg="'+i+'" aria-label="배경 소리 '+(i+1)+'"><option value="">없음</option>'+D.group.map(function(g){return'<optgroup label="'+g[0]+'">'+g[1].map(function(c){return'<option value="'+c+'">'+D.name[c]+'</option>'}).join('')+'</optgroup>'}).join('')+'</select><input type="range" min="0" max="100" data-vol="@'+i+'" aria-label="배경 소리 '+(i+1)+' 크기"></div>'}).join('');
root.addEventListener('input',function(e){var t=e.target,v;if(t.id==='lp-bpm')s.bpm=+t.value;else if(t.id==='lp-sw')s.sw=+t.value;else if((v=t.dataset.vol)){if(v[0]==='@'){s.bg[+v[1]][1]=t.value/100;pl.bg()}else s.vol[v]=t.value/100}else return;if(t.id)ctl();touch()});
root.addEventListener('change',function(e){var t=e.target;if(t.id==='lp-sc'){keep();s.sc=t.value;var a=S.SC[s.sc][3];s.ch=s.ch.map(function(c){return a.indexOf(c)>=0?c:a[c%a.length]});grid();touch()}else if(t.id==='lp-key'){keep();s.key=+t.value;grid();touch()}
 else if(t.dataset.kit){keep();var k=t.value,tr=t.dataset.kit;S.load('i-'+D.inst[k][2][0][0]).then(function(){return S.all(D.inst[k][2].map(function(a){return'i-'+a[0]}))}).then(function(){s.kit=Object.assign({},s.kit);s.kit[tr]=k;touch();if(!pl.on&&tr!=='p')pl.hit(tr,0,tr==='l'?4:0)})}
 else if(t.dataset.bg){keep();s.bg[+t.dataset.bg][0]=t.value;touch();fresh()}});
$('#lp-undo').onclick=function(){var x=undo.pop();if(x){s=unpack(x);all();fresh()}this.disabled=!undo.length};
$('#lp-clr').onclick=function(){keep();s.ld=s.ld.map(function(){return 0});s.bs=s.bs.map(function(){return 0});DR.split('').forEach(function(r){s.dr[r]=[0,0,0,0]});all();touch();note('칸을 비웠습니다. 되돌리기로 살릴 수 있습니다.')};
A('[data-p]',root).forEach(function(b){b.onclick=function(){keep();var n=song(P[b.dataset.p]);S.ctx();S.all(S.files(n)).then(function(){s=n;all();pl.set();pl.bg();if(!pl.on)toggle()},function(){note('소리를 받지 못했습니다.')})}});
// 하늘에 맡기기: 고른 하늘의 악기와 배경은 두고 박자, 화음, 가락을 새로 짓는다. 가락은 한 마디의 마음(동기)을 짓고 가-가′-나-가 꼴로 편다
function compose(){var R=Math.random,pick=function(a){return a[Math.floor(R()*a.length)]},slow=s.bpm<80,fast=s.bpm>104;
 s.ch=pick({major:[[0,4,5,3],[0,5,3,4],[3,4,2,5],[5,3,0,4],[0,3,1,4]],minor:[[0,5,2,6],[0,3,5,6],[0,6,5,6],[5,6,0,0],[0,2,6,3]],dusk:[[0,0,5,4],[0,3,5,4],[0,5,3,4]],sand:[[0,1,0,3],[0,1,3,1],[0,0,1,6]],drift:[[0,1,5,4],[0,1,0,1],[5,1,0,4]]}[s.sc]).slice();
 var k=pick(slow?['x.......x.......','x.....x.........','x.........x.....']:fast?['x...x...x...x...','x.....x.x.....x.','x..x..x.x..x..x.']:['x.....x...x.....','x..x..x...x.....','x.......x.x.....','x.....x.x.......']),sn=pick(slow?['............x...','....x.......x...','........x.......']:['....x.......x...','....x.......x..x','....x..x....x...']),hh=pick(['x.x.x.x.x.x.x.x.','..x...x...x...x.','x.xxx.xxx.xxx.xx','x...x.x.x...x.x.','..x..xx...x..xx.']),x='';
 for(var i=0;i<16;i++)x+=R()<.13&&i%4?'x':'.';var kv=k.slice(0,12)+pick(['x...','..x.','....','x.x.']);
 s.dr={k:dr([k,k,k,kv]),s:dr([sn]),h:dr([hh]),x:dr([x,_,x,x.slice(8)+x.slice(0,8)])};
 var bp=pick([[0,6,10],[0,8],[0,3,6,10,12],[0,6,8],[2,6,10,14],[0]]),bs=[];for(var b=0;b<4;b++){var q=seq([''],Number).slice(0,16);bp.forEach(function(z,i){q[z]=i===0?1:pick(i===bp.length-1?[1,3,3,2,4]:[1,1,1,3])});bs=bs.concat(q)}s.bs=bs;
 var tp=pick(slow?[[0,6],[4,10],[0,3,8],[2,8,12]]:[[0,3,6,10],[0,4,6,8,12],[0,2,4,6,8,10,12,14],[0,6,8,11],[2,4,6,10],[0,3,6,8,11,14]]),n=3+Math.floor(R()*3),mo=tp.map(function(){var o=n;n=Math.max(0,Math.min(7,n+pick([-2,-1,-1,1,1,2])));return o});
 var mk=function(f,cut){var q=seq([''],Number).slice(0,16);tp.forEach(function(z,i){if(cut&&i>=tp.length-1)return;q[z]=1<<Math.max(0,Math.min(7,f(mo[i],i)))});return q},up=pick([1,2,-1]);
 var a=mk(function(v){return v}),a2=mk(function(v,i){return i===mo.length-1?v+pick([-1,1]):v}),bb=mk(function(v){return v+up}),c=mk(function(v,i){return i===mo.length-2?0:v},true);s.ld=a.concat(a2,bb,c);calm(s);
 s.sw=pick(fast?[0,10,15]:[0,20,40,55])}
$('#lp-rnd').onclick=function(){keep();compose();all();pl.set();if(!pl.on)toggle();note('하늘이 새 루프를 지었습니다.')};
/* ---- 바람 손잡이 ---- */
var kn=$('#lp-wind'),dragging=false;
function wind(e){var r=SCENE.getBoundingClientRect();s.wx=Math.max(0,Math.min(1,((e.clientX-r.left)/r.width*100-6)/88));s.wy=Math.max(0,Math.min(1,(86-(e.clientY-r.top)/r.height*100)/72));knob();pl.set()}
kn.addEventListener('pointerdown',function(e){dragging=true;try{kn.setPointerCapture(e.pointerId)}catch(x){}keep();e.preventDefault();kn.focus({preventScroll:true})});kn.addEventListener('pointermove',function(e){if(dragging)wind(e)});['pointerup','pointercancel'].forEach(function(n){kn.addEventListener(n,function(){if(dragging){dragging=false;saved()}})});
kn.addEventListener('keydown',function(e){var d={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,5],ArrowDown:[0,-5]}[e.key];if(!d)return;e.preventDefault();s.wx=Math.max(0,Math.min(1,s.wx+d[0]/100));s.wy=Math.max(0,Math.min(1,s.wy+d[1]/100));knob();pl.set();saved()});
/* ---- 하늘 그림 위의 움직임: 울린 소리가 그대로 보인다 ---- */
var cv=$('canvas',SCENE),g=cv.getContext('2d'),W=0,H=0,px=1,fx=[],lastK=-1,run=0,flash=0;
function size(){var r=SCENE.getBoundingClientRect();px=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*px;cv.height=H*px}size();addEventListener('resize',size);
function head(q){var k=q<0?-1:q%16;if(k===lastK)return;if(lastK>=0)A('.sn-gr [data-k="'+lastK+'"].at',ed).forEach(function(b){b.classList.remove('at')});lastK=k;if(k>=0&&(q>>4)===bar)A('.sn-gr [data-k="'+k+'"]',ed).forEach(function(b){b.classList.add('at')});A('[data-bar]',ed).forEach(function(b,i){b.classList.toggle('pl',q>=0&&i===q>>4)})}
function born(r,k,f){if(r==='k')flash=1;else if(r==='l'){var x=W*(.1+.8*k/15),y=H*(.62-.5*f/7);fx.push({r:r,x:x,y:y,a:0,l:s.kit.l==='bell'?1.7:1.2})}
 else if(r==='b')fx.push({r:r,x:W*(.25+.12*f),y:H*.66,a:0,l:1.1});else if(r==='p')fx.push({r:r,a:0,l:S.sec(s)});
 else{var n=r==='h'?3:r==='s'?9:2;while(n--)fx.push({r:r,x:Math.random()*W,y:r==='s'?H*(.78+.2*Math.random()):H*Math.random()*.4,a:0,l:r==='s'?.7:.5,v:Math.random()})}if(fx.length>160)fx.splice(0,40)}
function draw(){if(run)return;var last=performance.now();(function fr(now){run=0;now=now||performance.now();var dt=Math.min(.05,(now-last)/1000);last=now;
  if(pl.on){var t=S.ctx().currentTime;while(Q.length&&Q[0][0]<=t){var q=Q.shift();if(q[1]==='t'){if(follow&&q[2]%16===0&&(q[2]>>4)!==bar&&!pen){bar=q[2]>>4;grid()}head(q[2])}else if(!still.matches&&!document.hidden)born(q[1],q[2],q[3])}}
  g.setTransform(px,0,0,px,0,0);g.clearRect(0,0,W,H);
  if(flash>.02){var cold=s.sky==='storm'||s.sky==='rain',gr=g.createRadialGradient(W*.5,cold?H*.1:H*.5,0,W*.5,cold?H*.1:H*.5,W*.55);gr.addColorStop(0,'rgba(255,255,255,'+(.3*flash)+')');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);flash*=Math.exp(-dt*7)}else flash=0;
  fx=fx.filter(function(p){p.a+=dt;var z=p.a/p.l;if(z>=1)return false;var o=1-z;g.lineCap='round';
   if(p.r==='l'){for(var i=0;i<3;i++){var y=z*1.25-i*.16;if(y<=0||y>1)continue;g.beginPath();g.ellipse(p.x,p.y,8+y*64,(8+y*64)*.42,0,0,7);g.lineWidth=2.4*(1-y)+.5;g.strokeStyle='rgba(255,255,255,'+(.95*(1-y))+')';g.stroke()}g.beginPath();g.arc(p.x,p.y-26*Math.max(0,1-z*9),3.6*Math.max(0,1-z*2),0,7);g.fillStyle='rgba(255,255,255,.95)';g.fill()}
   else if(p.r==='b'){g.beginPath();g.ellipse(p.x,p.y,W*(.06+.16*z),H*.05*(1+z),0,0,7);g.fillStyle='rgba(255,255,255,'+(.2*o)+')';g.fill()}
   else if(p.r==='h'){var d=p.a*H*1.5;g.beginPath();g.moveTo(p.x-d*.2,p.y+d);g.lineTo(p.x-d*.2-4,p.y+d+20);g.lineWidth=1.6;g.strokeStyle='rgba(255,255,255,'+(.8*o)+')';g.stroke()}
   else if(p.r==='s'){g.beginPath();g.arc(p.x+(p.v-.5)*40*z,p.y-34*z*(.5+p.v)+24*z*z,1.4+2.4*p.v,0,7);g.fillStyle='rgba(255,255,255,'+(.85*o)+')';g.fill()}
   else if(p.r==='x'){g.beginPath();g.arc(p.x,p.y+z*H*.3,3,0,7);g.fillStyle='rgba(255,255,255,'+o+')';g.fill()}
   else{var a=Math.sin(z*Math.PI)*.13;gr=g.createLinearGradient(0,0,0,H*.6);gr.addColorStop(0,'rgba(255,255,255,'+a+')');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,W,H*.6)}return true});
  if(pl.on||fx.length||flash)run=requestAnimationFrame(fr)})()}
/* ---- 가져가기 ---- */
var out=$('#lp-out'),file,url;
A('[data-x]',root).forEach(function(b){b.onclick=function(){var n=+b.dataset.x,t=b.textContent;if(busy)return;busy=true;b.textContent='굽는 중';b.disabled=true;
 S.render(JSON.parse(JSON.stringify(s)),n).then(function(r){var w=S.wav(r,1),nm='날씨루프-'+NAME[s.sky].replace(/ /g,'')+'-'+(n?n+'초':'이어지는루프-'+s.bpm+'bpm')+'.wav';if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(w);file=null;try{file=new File([w],nm,{type:'audio/wav'})}catch(e){}
  if(pl.on)toggle_();var a=$('audio',out),l=$('a',out);a.src=url;a.loop=!n;l.href=url;l.download=nm;l.textContent=(n?n+'초 완성곡':'루프 '+r.sec.toFixed(1)+'초')+' 받기, '+(w.size/1e6).toFixed(1)+'MB';out.hidden=false;$('#lp-send').hidden=!(file&&navigator.canShare&&navigator.canShare({files:[file]}));window.__lp=r;note('다 구웠습니다. 들어 보고 받으세요.')},function(){note('굽지 못했습니다. 다시 눌러 주세요.')}).then(function(){busy=false;b.textContent=t;b.disabled=false})}});
function toggle_(){pl.stop();face(false);Q=[];head(-1)}
$('#lp-send').onclick=function(){if(file)navigator.share({files:[file]}).catch(function(){})};
function copy(t,ok){var f=function(){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();var y=false;try{y=document.execCommand('copy')}catch(e){}a.remove();note(y?ok:'복사하지 못했습니다.')};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){note(ok)},f);else f()}
$('#lp-link').onclick=function(){copy(location.href.split('#')[0]+'#s='+pack(s),'주소를 복사했습니다. 이 주소를 열면 같은 루프가 나옵니다.')};$('#lp-cc').onclick=function(){copy($('#lp-cred').textContent,'출처를 복사했습니다.')};
function mine(){var a;try{a=JSON.parse(store('ww-loops')||'[]')}catch(e){}return Array.isArray(a)?a:[]}
function list(){var u=$('#lp-my');u.textContent='';mine().forEach(function(x,i){var l=document.createElement('li'),b=document.createElement('button'),d=document.createElement('button');b.type=d.type='button';b.textContent=x.n;b.onclick=function(){var n=unpack(x.s);if(n){keep();s=n;all();fresh()}};d.textContent='지우기';d.setAttribute('aria-label',x.n+' 지우기');d.onclick=function(){var a=mine();a.splice(i,1);store('ww-loops',JSON.stringify(a));list()};l.appendChild(b);l.appendChild(d);u.appendChild(l)})}
$('#lp-save').onclick=function(){var a=mine(),d=new Date(),z=function(n){return('0'+n).slice(-2)};a.unshift({n:NAME[s.sky]+' '+(d.getMonth()+1)+'월 '+d.getDate()+'일 '+z(d.getHours())+':'+z(d.getMinutes()),s:pack(s)});store('ww-loops',JSON.stringify(a.slice(0,12)));list();note('저장했습니다. 이 브라우저에만 남습니다.')};
window.addEventListener('pagehide',function(){if(pl.on)toggle_()});
list();all();window.__loop={take:take,stop:function(){if(pl.on)toggle_()},file:function(){return file},get:function(){return s},set:function(n){s=n;all()},song:song,P:P,pack:pack,unpack:unpack,compose:compose,pl:pl};
})();
