// 공유 창: 보낼 말을 고르고 다른 앱으로 보내거나, 주소를 복사하거나, 그림 카드로 저장한다. 서버로 보내는 것은 없다
// 다른 쪽에서는 WWS.open({h:창 이름, say:[[이름, 보낼 말]…], u:주소, card:{img,big,label,title,sub,marks,foot}}) 로 부른다. card 가 없으면 그림 없이 연다
// 보낼 곳(카카오톡 · SNS)은 TO 에 있다. 글 끝과 글이 아닌 쪽의 머리 · 끝에는 이 파일이 저절로 단추를 붙인다(OFF · NOTOP 은 빼는 쪽). 다른 틀의 쪽은 WWS.row({say,u,card}) 를 받아 제자리에 꽂는다
// 카카오톡 전용 창은 <meta name="kakao-key" content="JavaScript 키"> 가 있을 때만 켜진다. 키가 없으면 휴대폰은 보내기 창, PC 는 복사로 대신한다. 키는 저장소에 적지 않는다
// 보낼 곳의 그림 기호: Simple Icons(CC0). 밴드는 직접 그렸다
// 받은 쪽에 보이는 한 줄은 WWS.note(글) 이 만든다(친구가 보낸 도전). 모양은 share.css
(function(){
'use strict';
var D=document,solo=!window.WWU,U=window.WWU||{by:{},$:function(s,r){return(r||D).querySelector(s)},el:function(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},
  toast:function(t){var p=U.el('p','ws-t ws-al',t);p.setAttribute('role','status');D.body.appendChild(p);setTimeout(function(){p.remove()},2600)}};
var $=U.$,el=U.el,base=(D.currentScript&&D.currentScript.src||'').replace(/share\.js.*$/,'');
var css=el('link');css.rel='stylesheet';css.href=base+'share.css';D.head.appendChild(css);
var F="'Pretendard Variable',Pretendard,'Apple SD Gothic Neo','Noto Sans KR',sans-serif",touch=function(){return matchMedia('(pointer:coarse)').matches};
var dlg,cv,opts,cur,o,blob,turn=0,bSend,bPic,tos;
function here(){return location.href.split(/[?#]/)[0]}
function btn(t,c,f){var b=el('button',c,t);b.type='button';b.addEventListener('click',f);return b}
function legacy(t){var a=el('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0;top:0';(dlg&&dlg.open?dlg:D.body).appendChild(a);a.select();var y=false;try{y=D.execCommand('copy')}catch(e){}a.remove();return y}
function copy(t,ok){var done=function(y){say(y?ok:'복사하지 못했습니다. 글을 직접 골라 복사해 주세요')};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){done(true)},function(){done(legacy(t))});else done(legacy(t))}
function say(t){if(dlg&&dlg.open)$('.ws-m',dlg).textContent=t;else U.toast(t)}
function msg(){return o.say[cur]?o.say[cur][1]:''}
function full(){var t=msg();return t?t+'\n'+o.u:o.u}
/* ── 보낼 곳 ── */
var TO=[['kk','카카오톡'],['ig','인스타그램'],['x','X'],['fb','페이스북'],['th','스레드'],['nv','네이버'],['bd','밴드'],['ln','라인'],['cp','주소 복사'],['pc','그림']];
var IC={kk:'M12 18.75c-.591 0-1.1697-.0413-1.7317-.1209-.5626.3965-3.813 2.6797-4.1198 2.7225 0 0-.1258.0489-.2328-.0141s-.0876-.2282-.0876-.2282c.0322-.2198.8426-3.0183.992-3.5333-2.7452-1.36-4.5701-3.7686-4.5701-6.5135C2.25 6.8168 6.6152 3.375 12 3.375s9.75 3.4418 9.75 7.6875c0 4.2457-4.3652 7.6875-9.75 7.6875z',ig:'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077',x:'M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z',fb:'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z',th:'M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z',nv:'M16.273 12.845 7.376 0H0v24h7.726V11.156L16.624 24H24V0h-7.727v12.845Z',ln:'M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314',bd:'M7 3v18M7 14.500a5.250 5.250 0 1 1 10.500 0a5.250 5.250 0 1 1-10.500 0',cp:'M10 14a4.500 4.500 0 0 0 6.400 0l3.200-3.200a4.500 4.500 0 0 0-6.400-6.400L12 5.600M14 10a4.500 4.500 0 0 0-6.400 0l-3.200 3.200a4.500 4.500 0 0 0 6.400 6.400L12 18.400',pc:'M4 5h16v14H4zM4 16l4.500-4.500 4 4 2.500-2.500 5 5M15.500 9.500h.01',mo:'M12 15V4M8 7.500 12 3.500l4 4M6 11H5v9h14v-9h-1'};
function svg(k){var ln=/bd|cp|pc|mo/.test(k);return'<svg viewBox="'+(k==='kk'?'1.500 1.300 21 21':'0 0 24 24')+'" aria-hidden="true"'+(ln?' class="l'+(k==='bd'?' b':'')+'"':'')+'><path d="'+IC[k]+'"/></svg>'}
/* X 는 한글 한 자를 둘로 세어 280 까지 받는다. 주소 몫을 남기고 자른다 */
function fit(t){var n=0,i=0,a=Array.from(t);for(;i<a.length;i++){n+=a[i].charCodeAt(0)<4352?1:2;if(n>250)break}return i<a.length?a.slice(0,i-1).join('')+'…':t}
function url(k,t,u){var e=encodeURIComponent,T=t||D.title.split(' | ')[0];
  return{x:'https://x.com/intent/post?text='+e(fit(t))+'&url='+e(u),fb:'https://www.facebook.com/sharer/sharer.php?u='+e(u),th:'https://www.threads.com/intent/post?text='+e(t)+'&url='+e(u),
    nv:'https://share.naver.com/web/shareView?url='+e(u)+'&title='+e(T.split('\n')[0]),bd:'https://band.us/plugin/share?body='+e(t?t+'\n'+u:u)+'&route='+e(location.host),ln:'https://social-plugins.line.me/lineit/share?url='+e(u)+'&text='+e(t)}[k]}
function meta(n){var m=$('meta[name="'+n+'"],meta[property="'+n+'"]',D.head);return m?m.content:''}
var KEY=meta('kakao-key'),sdk;
function kkLoad(){return sdk=sdk||new Promise(function(ok,no){var s=el('script');s.src='https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js';s.integrity='sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj';s.crossOrigin='anonymous';s.onload=function(){try{if(!Kakao.isInitialized())Kakao.init(KEY);ok()}catch(e){no(e)}};s.onerror=function(){sdk=null;no()};D.head.appendChild(s)})}
function kakao(q,t){var f=t?t+'\n'+q.u:q.u,hand=function(){copy(f,'복사했습니다. 카카오톡 대화창에 붙여 넣으면 됩니다')},
  sheet=function(){if(!navigator.share||!touch())return hand();var d={url:q.u};if(t)d.text=t;navigator.share(d).catch(function(e){if(!e||e.name!=='AbortError')hand()})};
  if(!KEY)return sheet();
  kkLoad().then(function(){var l={mobileWebUrl:q.u,webUrl:q.u},k=q.card||{};Kakao.Share.sendDefault({objectType:'feed',content:{title:k.title||D.title.split(' | ')[0],description:t,imageUrl:meta('og:image'),link:l},buttons:[{title:'날씨위키에서 보기',link:l}]})}).catch(sheet)}
/* 보낼 곳 격자. get() 은 지금 보낼 {q, 말} 을 돌려준다. more 가 있으면 끝 칸이 창을 연다 */
function grid(get,more){var w=el('div','ws-to'+(solo?' ws-al':''));TO.forEach(function(a){var k=a[0],go=url(k,'',''),b=el(go?'a':'button','to-'+k);if(k==='pc'&&more){b.className='to-mo';b.innerHTML=svg('mo')+'<span>더 보기</span>'}else b.innerHTML=svg(k)+'<span>'+a[1]+'</span>';
    if(go){b.target='_blank';b.rel='noopener'}else b.type='button';
    b.addEventListener('click',function(e){var g=get();if(go)return;e.preventDefault();if(k==='kk')kakao(g[0],g[1]);else if(more&&(k==='ig'||k==='pc'))more(k);else if(k==='cp')copy(more?g[0].u:full(),!more&&g[1]?'보낼 말과 주소를 복사했습니다':'주소를 복사했습니다');else pic(k)});w.appendChild(b)});
  w.sync=function(){var g=get();TO.forEach(function(a,i){var h=url(a[0],g[1],g[0].u);if(h)w.children[i].href=h});
    /* 페이스북은 # 뒤의 도전 내용을 지키지 않을 수 있어 그런 주소에는 두지 않는다. 인스타그램과 그림은 그림 카드가 있을 때만 */
    w.children[3].hidden=/#/.test(g[0].u);w.children[1].hidden=!g[0].card;if(!more)w.children[9].hidden=!g[0].card};
  if(KEY)w.children[0].addEventListener('pointerenter',function(){kkLoad().catch(function(){})});w.sync();return w}
function row(q){return grid(function(){return[q,q.say[0]?q.say[0][1]:'']},function(k){open(q);if(k==='ig')say('인스타그램은 그림으로 올립니다. 「인스타그램」을 한 번 더 누르세요')})}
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
function pic(to){if(!blob){say('그림을 만드는 중입니다. 잠시 뒤에 다시 눌러 주세요');return}var f=picFile();if(picShare(f)){navigator.share({files:[f],text:full()}).catch(function(){});return}
  var u=URL.createObjectURL(blob),a=el('a');a.href=u;a.download='weather-wiki.jpg';dlg.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);say(to==='ig'?'그림을 저장했습니다. 인스타그램에서 이 그림을 골라 올리면 됩니다':'그림을 저장했습니다')}
function build(){dlg=el('dialog','ws'+(solo?' ws-al':''));dlg.setAttribute('aria-labelledby','ws-h');var x=btn('','ws-x',function(){dlg.close()});x.setAttribute('aria-label','닫기');x.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
  var h=el('h2');h.id='ws-h';h.tabIndex=-1;cv=el('canvas','ws-c');cv.setAttribute('role','img');opts=el('fieldset','ws-o');
  bSend=btn('다른 앱으로 보내기','btn line',function(){var t=msg(),d={url:o.u};if(t)d.text=t;navigator.share(d).then(function(){dlg.close()},function(e){if(e&&e.name!=='AbortError')copy(full(),'보내기 창을 열지 못해 주소를 복사했습니다')})});
  tos=grid(function(){return[o,msg()]});bPic=tos.lastChild;var b=el('div','ws-b');b.append(bSend);var r=el('div','ws-r');r.append(opts,tos,b);var m=el('p','ws-m');m.setAttribute('role','status');r.append(m);
  var g=el('div','ws-g');g.append(cv,r);dlg.append(h,x,g);D.body.appendChild(dlg);dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()})}
function open(q){o=q;if(!dlg){cur=0;o.u=o.u||here();build()}cur=0;o.u=o.u||here();if(KEY)kkLoad().catch(function(){});var id=++turn;$('h2',dlg).textContent=o.h||'보내기';$('.ws-m',dlg).textContent='';
  opts.textContent='';var lg=el('legend','','보낼 말');opts.appendChild(lg);var l=o.say.slice();if(!o.only)l.push(['주소만','']);o.say=l;
  l.forEach(function(s,i){var lb=el('label'),ip=el('input'),sp=el('span');ip.type='radio';ip.name='ws-say';ip.checked=!i;ip.addEventListener('change',function(){cur=i;tos.sync()});if(s[1])String(s[1]).split('\n').forEach(function(t,j){if(j)sp.appendChild(el('br'));sp.appendChild(D.createTextNode(t))});else sp.textContent=s[0];lb.append(ip,sp);opts.appendChild(lb)});opts.classList.toggle('one',l.length<2);
  tos.sync();bSend.hidden=!navigator.share;
  var k=o.card;cv.hidden=!k;dlg.classList.toggle('np',!k);if(k){bPic.disabled=true;bPic.lastChild.textContent=touch()&&navigator.canShare?'그림으로':'그림 저장';cv.setAttribute('aria-label','보낼 그림. '+[k.label,k.big,k.title].filter(Boolean).join(', '));draw(k,id)}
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
/* ── 글 끝, 글이 아닌 쪽의 머리와 끝. 아이들이 쓰는 배움터 쪽에는 붙이지 않는다 ── */
var ID=(here().split('/').pop()||'index').replace(/\.html$/,''),OFF=['learn-play','learn-exp','learn-data','learn-ask'],NOTOP=['index','about','ask','docs','topics','numbers','learn','learn-teach'],main=$('#main');
function page(){var t=D.title.split(' | ')[0],d=(meta('og:description')||meta('description')).replace(/^(.{18,}?[.?!])\s.*$/,'$1'),im=meta('og:image').match(/img\/[^\/]+$/);
  return{h:'이 쪽 보내기',say:[['소개',t+(d?'\n'+d:'')]],u:here(),card:{img:im?im[0]:'',title:t,sub:d,foot:'날씨 백과사전'}}}
function end(q,t){var s=el('section','ws-end');s.append(el('h2','',t),row(q));return s}
var lk=$('.lk0'),dq=doc();
if(!solo&&dq&&lk){lk.parentNode.insertBefore(end(dq,'이 이야기 보내기'),lk);var old=$('[data-send]',lk);if(old)old.remove()}
else if(!solo&&!dq&&main&&OFF.indexOf(ID)<0){var q=page(),s=end(q,ID==='index'?'날씨위키 보내기':'이 쪽 보내기');s.classList.add('wrap');main.insertAdjacentElement('afterend',s);
  var h1=$('h1',main);if(h1&&NOTOP.indexOf(ID)<0){var b=btn('','btn line ws-go',function(){open(page())}),n=h1.nextElementSibling;b.innerHTML=svg('mo')+'<span>보내기</span>';var cs=getComputedStyle(h1.parentNode);if(cs.display==='flex'&&cs.flexDirection==='row')b.classList.add('s');(n&&n.tagName==='P'?n:h1).insertAdjacentElement('afterend',b)}}
window.WWS={open:open,row:row,note:note,here:here};
})();
