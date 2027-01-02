// 공유 창: 보낼 말을 고르고 다른 앱으로 보내거나, 주소를 복사하거나, 그림 카드로 저장한다. 서버로 보내는 것은 없다
// 다른 쪽에서는 WWS.open({h:창 이름, say:[[이름, 보낼 말]…], u:주소, card:{img,big,label,title,sub,marks,foot}}) 로 부른다. card 가 없으면 그림 없이 연다
// 받은 쪽에 보이는 한 줄은 WWS.note(글) 이 만든다(친구가 보낸 도전). 모양은 share.css
(function(){
'use strict';
var U=window.WWU,D=document;if(!U)return;
var $=U.$,el=U.el,base=(D.currentScript&&D.currentScript.src||'').replace(/share\.js.*$/,'');
var css=el('link');css.rel='stylesheet';css.href=base+'share.css';D.head.appendChild(css);
var F="'Pretendard Variable',Pretendard,'Apple SD Gothic Neo','Noto Sans KR',sans-serif",touch=function(){return matchMedia('(pointer:coarse)').matches};
var dlg,cv,opts,cur,o,blob,turn=0,bSend,bPic,bCopy;
function here(){return location.href.split(/[?#]/)[0]}
function btn(t,c,f){var b=el('button',c,t);b.type='button';b.addEventListener('click',f);return b}
function legacy(t){var a=el('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0;top:0';(dlg&&dlg.open?dlg:D.body).appendChild(a);a.select();var y=false;try{y=D.execCommand('copy')}catch(e){}a.remove();return y}
function copy(t,ok){var done=function(y){say(y?ok:'복사하지 못했습니다. 글을 직접 골라 복사해 주세요')};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){done(true)},function(){done(legacy(t))});else done(legacy(t))}
function say(t){if(dlg&&dlg.open)$('.ws-m',dlg).textContent=t;else U.toast(t)}
function msg(){return o.say[cur]?o.say[cur][1]:''}
function full(){var t=msg();return t?t+'\n'+o.u:o.u}
/* ── 그림 카드: 1080×1350, 그릴 때마다 이 브라우저에서 만든다 ── */
function lines(c,t,w,n){var r=[],s='',a=String(t).split(' ');for(var i=0;i<a.length;i++){var q=s?s+' '+a[i]:a[i];if(s&&c.measureText(q).width>w){r.push(s);s=a[i]}else s=q}r.push(s);
  if(r.length>n){r=r.slice(0,n);while(r[n-1]&&c.measureText(r[n-1]+'…').width>w)r[n-1]=r[n-1].slice(0,-1);r[n-1]+='…'}return r}
function draw(k,id){var c=cv.getContext('2d'),im=new Image(),W=1080,H=1350,P=72,top=k.marks?700:760;cv.width=W;cv.height=H;blob=null;
  var paint=function(){if(id!==turn)return;c.fillStyle='#fafdfd';c.fillRect(0,0,W,H);
    if(im.naturalWidth){var r=Math.max(W/im.naturalWidth,top/im.naturalHeight),w=im.naturalWidth*r,h=im.naturalHeight*r;c.save();c.beginPath();c.rect(0,0,W,top);c.clip();c.drawImage(im,(W-w)/2,(top-h)/2,w,h);c.restore()}else{c.fillStyle='#cfe4f3';c.fillRect(0,0,W,top)}
    c.textBaseline='alphabetic';c.textAlign='left';var y=top+84;
    if(k.label){c.fillStyle='#0f6b66';c.font='600 34px '+F;c.fillText(lines(c,k.label,W-P*2,1)[0],P,y);y+=28}
    if(k.marks){k.marks.forEach(function(m,i){var x=P+46+i*116;c.beginPath();c.arc(x,y+62,42,0,7);c.lineWidth=8;c.strokeStyle='#0a5a83';c.fillStyle='#0a5a83';if(m)c.fill();c.stroke()});y+=136}
    else if(k.big){var z=128;do{c.font='700 '+z+'px '+F;z-=6}while(z>52&&c.measureText(k.big).width>W-P*2);c.fillStyle='#0a5a83';y+=z*.92;c.fillText(k.big,P,y);y+=18}
    c.fillStyle='#10263a';c.font='700 54px '+F;var room=k.sub?2:4,l=lines(c,k.title,W-P*2,room);l.forEach(function(s){y+=70;c.fillText(s,P,y)});
    if(k.sub){c.fillStyle='#3b5166';c.font='400 35px '+F;y+=10;lines(c,k.sub,W-P*2,Math.max(1,Math.min(3,Math.floor((1230-y)/50)))).forEach(function(s){y+=50;c.fillText(s,P,y)})}
    c.fillStyle='#c5d7e5';c.fillRect(P,1262,W-P*2,2);c.fillStyle='#10263a';c.font='700 30px '+F;c.fillText('날씨위키',P,1312);
    c.fillStyle='#4c6174';c.font='400 26px '+F;c.textAlign='right';c.fillText(k.foot||'그림은 상상도',W-P,1311);
    try{cv.toBlob(function(b){if(id===turn){blob=b;bPic.disabled=!b}},'image/jpeg',.92)}catch(e){bPic.disabled=true}};
  /* 글꼴이 늦게 와도 그림이 서체 없이 굳지 않게 기다린다 */
  var go=function(){var t=[k.label,k.big,k.title,k.sub,k.foot,'날씨위키 그림은 상상도'].join(' ');(D.fonts&&D.fonts.load?Promise.all([D.fonts.load('700 54px '+F,t),D.fonts.load('400 35px '+F,t),D.fonts.load('600 34px '+F,t)]):Promise.resolve()).then(paint,paint)};
  im.onload=im.onerror=go;if(k.img)im.src=k.img;else go()}
function picFile(){try{return new File([blob],'weather-wiki.jpg',{type:'image/jpeg'})}catch(e){return null}}
function picShare(f){return f&&touch()&&navigator.canShare&&navigator.canShare({files:[f]})}
function pic(){if(!blob)return;var f=picFile();if(picShare(f)){navigator.share({files:[f],text:full()}).catch(function(){});return}
  var u=URL.createObjectURL(blob),a=el('a');a.href=u;a.download='weather-wiki.jpg';dlg.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);say('그림을 저장했습니다')}
function build(){dlg=el('dialog','ws');dlg.setAttribute('aria-labelledby','ws-h');var x=btn('','ws-x',function(){dlg.close()});x.setAttribute('aria-label','닫기');x.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
  var h=el('h2');h.id='ws-h';h.tabIndex=-1;cv=el('canvas','ws-c');cv.setAttribute('role','img');opts=el('fieldset','ws-o');
  bSend=btn('다른 앱으로 보내기','btn go',function(){var t=msg(),d={url:o.u};if(t)d.text=t;navigator.share(d).then(function(){dlg.close()},function(e){if(e&&e.name!=='AbortError')copy(full(),'보내기 창을 열지 못해 주소를 복사했습니다')})});
  bCopy=btn('','btn',function(){copy(full(),msg()?'보낼 말과 주소를 복사했습니다':'주소를 복사했습니다')});bPic=btn('','btn line',pic);
  var b=el('div','ws-b');b.append(bSend,bCopy,bPic);var r=el('div','ws-r');r.append(opts,b);var m=el('p','ws-m');m.setAttribute('role','status');r.append(m);
  var g=el('div','ws-g');g.append(cv,r);dlg.append(h,x,g);D.body.appendChild(dlg);dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()})}
function open(q){if(!dlg)build();o=q;cur=0;o.u=o.u||here();var id=++turn;$('h2',dlg).textContent=o.h||'보내기';$('.ws-m',dlg).textContent='';
  opts.textContent='';var lg=el('legend','','보낼 말');opts.appendChild(lg);var l=o.say.slice();if(!o.only)l.push(['주소만','']);o.say=l;
  l.forEach(function(s,i){var lb=el('label'),ip=el('input'),sp=el('span');ip.type='radio';ip.name='ws-say';ip.checked=!i;ip.addEventListener('change',function(){cur=i;label()});if(s[1])String(s[1]).split('\n').forEach(function(t,j){if(j)sp.appendChild(el('br'));sp.appendChild(D.createTextNode(t))});else sp.textContent=s[0];lb.append(ip,sp);opts.appendChild(lb)});opts.classList.toggle('one',l.length<2);
  function label(){bCopy.textContent=msg()?'말과 주소 복사':'주소 복사'}label();
  bSend.hidden=!navigator.share;bCopy.className='btn '+(bSend.hidden?'go':'line');
  var k=o.card;cv.hidden=bPic.hidden=!k;dlg.classList.toggle('np',!k);if(k){bPic.disabled=true;bPic.textContent=touch()&&navigator.canShare?'그림으로 보내기':'그림으로 저장';cv.setAttribute('aria-label','보낼 그림. '+[k.label,k.big,k.title].filter(Boolean).join(', '));draw(k,id)}
  if(dlg.showModal){if(!dlg.open)dlg.showModal();$('h2',dlg).focus({preventScroll:true})}else copy(full(),'보낼 말과 주소를 복사했습니다')}
function note(t){var p=el('p','ws-f',t);return p}
/* ── 글: 위쪽 단추와 글 끝 단추가 같은 창을 연다 ── */
function doc(){var s=D.body.dataset.here,x=U.by[s],big=$('.ah .big'),lab=$('.ah .bigl');if(!x)return null;
  /* 큰 숫자는 단위가 <small> 로 붙어 있다 */
  var n=big?big.textContent.trim():'',l=lab?lab.textContent.trim():'',im=$('.ah .pic img');
  return{h:'이 이야기 보내기',say:[['첫 줄',x.k],n&&l&&l!==x.t?['숫자',x.t+'\n'+l+': '+n]:null].filter(Boolean),u:here(),card:{img:im&&(im.currentSrc||im.src)||x.i+'-800.webp',big:n,label:l,title:x.t,sub:x.k}}}
D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#share,[data-send],[data-quiz]');if(!b)return;
  if(b.dataset.quiz){e.preventDefault();open({h:'친구에게 문제로 내기',say:[['문제','「'+b.dataset.say+'」\n맞을까요, 아닐까요?']],u:new URL(b.dataset.quiz,here()).href});return}
  var d=doc();if(!d)return;e.preventDefault();e.stopImmediatePropagation();open(d)},true);
var lk=$('.lk0');if(lk&&U.by[D.body.dataset.here]&&!$('[data-send]',lk)){var b=btn('이 이야기 보내기','btn line',function(){});b.dataset.send='1';lk.insertBefore(b,lk.firstChild)}
window.WWS={open:open,note:note,here:here};
})();
