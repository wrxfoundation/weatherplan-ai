/* 내 생일의 태풍: 날짜에 있던 태풍 찾기, 길 그리기, 그림 저장. 넣은 생일은 이 기기를 떠나지 않는다 */
(function(){
'use strict';
var U=window.WWU,Y=window.WWY,DOC=window.WWD||{},D=document,$=U.$,el=U.el,R=$('#ty'),F=$('#tf');if(!F||!Y)return;
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,NS='http://www.w3.org/2000/svg',TW=640,TH=498,H9=9*36e5,T0=Date.UTC(1951,0,1),Q=216e5;
/* ── 자료 풀기: 글자 넷이 한 점 ── */
var AL='';for(var c=35;AL.length<90;c++)if(c!==92&&c!==60)AL+=String.fromCharCode(c);
var V={};for(var i=0;i<90;i++)V[AL[i]]=i;
var kx=TW/80,ky=kx/Math.cos(28*Math.PI/180);
function X(p){return(p.lo-100)*kx}function Yy(p){return(55-p.la)*ky}
function open(o){if(o.p)return o.p;var s=o.d,la=o.la,lo=o.lo,t=o.t,P=[];
  for(var i=0;i<s.length;i+=4){var g=V[s[i+3]],b=V[s[i+2]],o1=g>9?1:0;g-=o1*10;la+=V[s[i]]-44;lo+=V[s[i+1]]-44;
    P.push({la:la/10,lo:lo/10,h:b>88?0:860+2*b+o1,g:g,t:g===7?0:T0+t*Q+H9});if(g!==7)t++}
  return o.p=P}
var S=Y.map(function(a){var k=a[0]+'-'+a[1],dc=DOC[k];return{y:a[0],n:a[1],en:a[2],ko:dc?dc[0]:a[3],doc:dc&&dc[1]?dc:null,t:a[4],la:a[5],lo:a[6],d:a[7]}}),YA=S[0].y,YZ=S[S.length-1].y;
function name(o){return o.ko||o.en||'이름 없는 태풍'}
/* ── 날짜마다 어떤 태풍이 있었나 ── */
var BY={};S.forEach(function(o,i){var seen={};open(o).forEach(function(p){if(p.g!==3)return;var d=new Date(p.t),k=(d.getUTCMonth()+1)*100+d.getUTCDate();if(!seen[k]){seen[k]=1;(BY[k]=BY[k]||[]).push(i)}})});
var ML=[31,29,31,30,31,30,31,31,30,31,30,31];
function near(m,d){for(var n=1;n<60;n++)for(var s=-1;s<2;s+=2){var a=m,b=d+s*n;while(b<1){a=a<2?12:a-1;b+=ML[a-1]}while(b>ML[a-1]){b-=ML[a-1];a=a>11?1:a+1}if(BY[a*100+b])return[a,b]}}
/* ── 우리나라 도시에서 얼마나 ── */
var C=[['서울',37.57,126.98],['인천',37.46,126.71],['춘천',37.88,127.73],['강릉',37.75,128.88],['대전',36.35,127.38],['청주',36.64,127.49],['전주',35.82,127.15],['광주',35.16,126.85],['대구',35.87,128.60],['울산',35.54,129.31],['부산',35.18,129.08],['창원',35.23,128.68],['목포',34.81,126.39],['여수',34.76,127.66],['포항',36.02,129.34],['제주',33.50,126.53]],r=Math.PI/180;
function km(a,p){var x=Math.sin((p.la-a[1])*r/2),y=Math.sin((p.lo-a[2])*r/2);return 12742*Math.asin(Math.sqrt(x*x+Math.cos(a[1]*r)*Math.cos(p.la*r)*y*y))}
function close(p){return C.map(function(c){return[km(c,p),c]}).sort(function(a,b){return a[0]-b[0]})[0]}
function way(a,p){var y=Math.sin((p.lo-a[2])*r)*Math.cos(p.la*r),x=Math.cos(a[1]*r)*Math.sin(p.la*r)-Math.sin(a[1]*r)*Math.cos(p.la*r)*Math.cos((p.lo-a[2])*r);return['북','북동','동','남동','남','남서','서','북서'][Math.round((Math.atan2(y,x)/r+360)/45)%8]+'쪽'}
function where(p){var c=close(p),k=c[0];return k<50?c[1][0]+' 가까이':c[1][0]+'에서 '+way(c[1],p)+'으로 '+(k<100?Math.round(k):Math.round(k/10)*10).toLocaleString('ko-KR')+'km 떨어진 곳'}
/* ── 그날의 한 점: 낮 3시에 가장 가까운 때 ── */
function dayPts(o,k){return open(o).filter(function(p){if(!p.t||p.g!==3)return false;var d=new Date(p.t);return(d.getUTCMonth()+1)*100+d.getUTCDate()===k})}
function rep(o,k){return dayPts(o,k).sort(function(a,b){return Math.abs(new Date(a.t).getUTCHours()-15)-Math.abs(new Date(b.t).getUTCHours()-15)})[0]}
function when(p){var d=new Date(p.t);return(d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일 '+d.getUTCHours()+'시'}
/* ── 화면 ── */
var W=$('.tyw',R),svg=$('svg',W),go=$('.to',W),gt=$('.tt',W),gp=$('.tp',W),tag=$('.tyl',W),rg=$('.tys input',W),out=$('.tys output',W),pb=$('[data-play]',W),
  head=$('#tr'),qs=$('.tyq',R),pn=$('.typ',R),yb=$('.tyy',R),msg=$('#tm'),cur=null,key=0,born=0,list=[],timer=0;
function path(g,d,cls,w){var p=D.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('class',cls);if(w)p.style.strokeWidth=w+'px';g.appendChild(p);return p}
function xy(p){return X(p).toFixed(1)+' '+Yy(p).toFixed(1)}
function inMap(p){return X(p)>=0&&X(p)<=TW&&Yy(p)>=0&&Yy(p)<=TH}
function wid(h){return h?Math.max(1.6,Math.min(6.5,1.6+(1005-h)/22)):1.6}
function dot(p){gp.textContent='';path(gp,'M'+xy(p)+'h0','a');path(gp,'M'+xy(p)+'h0','b');
  tag.hidden=!inMap(p);if(!tag.hidden){var x=X(p)/TW,y=Yy(p)/TH;tag.style.left=x*100+'%';tag.style.top=y*100+'%';tag.className='tyl'+(x>.62?' l':'')+(y<.1?' d':'')}
  out.textContent=when(p)+(p.h?' · '+p.h+'hPa':'')}
function track(o){gt.textContent='';var P=open(o),a='',st=[];
  for(var i=1;i<P.length;i++){var p=P[i-1],q=P[i],s=p.g===7||p.g===8?st.length&&st[st.length-1][1]:p.g===3;st.push(['M'+xy(p)+'L'+xy(q),s,wid(p.h||q.h)]);if(s)a+=st[st.length-1][0]}
  st.forEach(function(s){path(gt,s[0],s[1]?'k':'y',s[1]?s[2]+2.4:0)});st.forEach(function(s){path(gt,s[0],s[1]?'s':'z',s[1]?s[2]:3)})}
function stop(){clearInterval(timer);timer=0;pb.textContent='길 따라가기'}
function pick(i,quiet){stop();var o=S[i];cur=o;var p=rep(o,key),T=o.T=open(o).filter(function(p){return p.t}),n=name(o);
  track(o);tag.textContent=n;rg.max=T.length-1;rg.value=T.indexOf(p);dot(p);
  $('.tyk',pn).textContent=o.y+'년 제'+o.n+'호 태풍';var h=$('h2',pn);h.textContent=n;if(o.ko&&o.en){var s=el('small','',o.en);s.lang='en';h.append(' ',s)}
  var w=where(p);$('.tyt',pn).textContent=when(p)+', '+w+(/가까이$/.test(w)?'에 있었습니다.':'에 있었습니다.')+(inMap(p)?'':' 이 지도에는 담기지 않는 자리입니다.');
  var lo=T.reduce(function(a,b){return b.h&&(!a||b.h<a)?b.h:a},0),hrs=T.filter(function(x){return x.g===3}).length*6,dl=$('dl',pn);dl.textContent='';
  [['그때 중심기압',p.h?p.h+'hPa':'자료 없음'],['가장 낮았을 때',lo?lo+'hPa':'자료 없음'],['태풍으로 지낸 시간',hrs<48?hrs+'시간':(Math.round(hrs/12)/2)+'일']].forEach(function(x){var d=el('div');d.append(el('dt','',x[0]),el('dd','',x[1]));dl.appendChild(d)});
  var a=$('.tya',pn);a.textContent='';if(o.doc){var l=el('a','btn go',o.doc[2]+' 읽기');l.href=o.doc[1];a.appendChild(l)}
  var b1=el('button','btn line','그림으로 저장'),b2=el('button','btn line','문구 복사');b1.type=b2.type='button';b1.onclick=card;b2.onclick=copy;a.append(b1,b2);
  [].forEach.call(qs.children,function(b){b.setAttribute('aria-pressed',+b.value===i)});
  [].forEach.call(yb.querySelectorAll('button[data-y]'),function(b){b.setAttribute('aria-pressed',+b.dataset.y===o.y)});same(i);
  if(!quiet&&matchMedia('(max-width:900px)').matches){var t=W.getBoundingClientRect();if(t.top<60||t.bottom>innerHeight+40)W.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})}}
// 한 해에 둘 넘게 있었으면 그 해 줄 바로 아래에 이름을 펴 준다
function same(i){var o=yb.querySelector('.tyo');if(o)o.remove();var L=list.filter(function(j){return S[j].y===S[i].y});if(L.length<2)return;
  var b=el('div','tyo');b.setAttribute('role','group');b.setAttribute('aria-label',S[i].y+'년의 태풍');L.forEach(function(j){var x=el('button','',name(S[j]));x.type='button';x.setAttribute('aria-pressed',j===i);x.onclick=function(){pick(j)};b.appendChild(x)});
  yb.querySelector('[data-y="'+S[i].y+'"]').closest('.tyd').after(b)}
function show(m,d,y,today){var k=m*100+d,note='';list=BY[k]||[];born=y;
  if(!list.length){var n=near(m,d);note=m+'월 '+d+'일에는 '+YA+'년부터 태풍이 한 번도 없었습니다. 가장 가까운 '+n[0]+'월 '+n[1]+'일을 대신 보여 드립니다.';m=n[0];d=n[1];k=m*100+d;list=BY[k]}
  key=k;var ys={};list.forEach(function(i){(ys[S[i].y]=ys[S[i].y]||[]).push(i)});var ny=Object.keys(ys).length;
  $('h2',head).textContent=(today?'오늘, ':'')+m+'월 '+d+'일의 태풍 '+list.length+'개';
  $('p',head).textContent=(note?note+' ':'')+YA+'년부터 '+YZ+'년까지 '+(YZ-YA+1)+'년 가운데 '+(ny===1?'한 해에만':ny+'년은')+' 이날 태풍이 있었습니다.'+(y&&!note?(y<YA||y>YZ?' 태어난 해는 자료에 없어, 같은 날짜의 다른 해를 보여 드립니다.':ys[y]?'':' 태어난 '+y+'년 이날에는 태풍이 없었습니다.'):'');
  var pt=list.map(function(i){return{i:i,p:rep(S[i],k)}});
  var kr=pt.slice().sort(function(a,b){return close(a.p)[0]-close(b.p)[0]})[0].i,st=pt.filter(function(a){return a.p.h}).sort(function(a,b){return a.p.h-b.p.h})[0],bt=ys[y]&&ys[y].slice().sort(function(a,b){return(rep(S[a],k).h||9999)-(rep(S[b],k).h||9999)})[0];
  qs.textContent='';[[bt,'태어난 해'],[kr,'우리나라에 가장 가까이'],[st&&st.i,'이날 가장 강했던']].forEach(function(q){if(q[0]==null)return;var b=el('button','',q[1]);b.type='button';b.value=q[0];b.onclick=function(){pick(q[0])};qs.appendChild(b)});
  // 다른 태풍: 그 하루 동안 간 길
  go.textContent='';var line='';list.forEach(function(i){var P=dayPts(S[i],k);line+='M'+P.map(xy).join('L')+(P.length<2?'h0':'')});path(go,line,'u');path(go,line,'v');
  // 해마다 한 칸
  var g=$('.tyc',yb);g.textContent='';for(var e=Math.floor(YA/10)*10;e<=YZ;e+=10){var w=el('div','tyd');w.appendChild(el('span','',e+'년대'));for(var j=e;j<e+10;j++){if(j<YA||j>YZ){w.appendChild(el('i'));continue}var c=(ys[j]||[]).length,b=el('button',(c?'n'+Math.min(c,3):'')+(j===y?' me':''),('0'+j%100).slice(-2));b.type='button';b.setAttribute('aria-label',j+'년, '+(c?'태풍 '+c+'개':'태풍 없음'));if(c){b.dataset.y=j;b.onclick=(function(l){return function(){pick(l[0])}})(ys[j])}else b.disabled=true;w.appendChild(b)}g.appendChild(w)}
  $('.tyx span',yb).hidden=!(y>=YA&&y<=YZ);
  [head,W,pn,yb].forEach(function(x){x.hidden=false});pick(bt!=null?bt:kr,true)}
/* ── 지도 누르기: 가장 가까운 태풍 ── */
svg.addEventListener('click',function(e){var b=svg.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*TW,y=(e.clientY-b.top)/b.height*TH,m=1e9,k=-1;list.forEach(function(i){dayPts(S[i],key).forEach(function(p){var q=Math.hypot(X(p)-x,Yy(p)-y);if(q<m){m=q;k=i}})});if(m<26*TW/b.width)pick(k,true)});
rg.addEventListener('input',function(){stop();dot(cur.T[+rg.value])});
pb.addEventListener('click',function(){if(timer){stop();return}if(+rg.value>=+rg.max||cur.T[+rg.value]===rep(cur,key))rg.value=0;pb.textContent='멈추기';dot(cur.T[+rg.value]);
  timer=setInterval(function(){if(+rg.value>=+rg.max){stop();return}rg.value=+rg.value+1;dot(cur.T[+rg.value])},Math.max(60,Math.min(160,5000/(+rg.max||1))))});
/* ── 넣기 ── */
F.addEventListener('submit',function(e){e.preventDefault();var v=function(k){return parseInt(F.elements[k].value,10)||0},m=v('m'),d=v('d'),y=v('y');msg.textContent='';
  if(!(m>=1&&m<=12)||!(d>=1&&d<=ML[m-1])){msg.textContent='달과 날을 다시 확인해 주세요.';return}
  if(F.elements.y.value.trim()&&(y<1900||y>new Date().getFullYear())){msg.textContent='태어난 해는 네 자리로 넣어 주세요.';return}
  if(D.activeElement)D.activeElement.blur();show(m,d,y);var t=head.getBoundingClientRect();if(t.top<60||t.top>innerHeight*.3)head.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'});$('h2',head).focus({preventScroll:true})});
/* ── 나누기: 생일은 넣지 않는다. 태어난 해의 태풍이면 해도 뺀다 ── */
function yr(o){return o.y===born?'':o.y+'년 '}
function copy(){var o=cur,t='내 생일의 태풍은 '+yr(o)+'「'+name(o)+'」. '+location.href.split(/[?#]/)[0];(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){U.toast('문구를 복사했습니다')},function(){U.toast('복사하지 못했습니다')})}
function card(){var o=cur,c=el('canvas'),im=new Image();c.width=1080;c.height=1350;var x=c.getContext('2d');
  im.onload=function(){var k=1080/TW,p=rep(o,key),P=open(o),hh=TH*k;x.fillStyle='#f5f9fa';x.fillRect(0,0,1080,1350);x.drawImage(im,0,0,1080,hh);x.save();x.beginPath();x.rect(0,0,1080,hh);x.clip();x.lineCap=x.lineJoin='round';
    [['rgba(12,30,44,.6)',5],['#f7b04e',0]].forEach(function(s){x.strokeStyle=s[0];var on=0;for(var i=1;i<P.length;i++){if(P[i-1].g<7)on=P[i-1].g===3;x.lineWidth=(on?wid(P[i-1].h||P[i].h)*1.9:3)+s[1];x.setLineDash(on||s[1]?[]:[2,9]);x.beginPath();x.moveTo(X(P[i-1])*k,Yy(P[i-1])*k);x.lineTo(X(P[i])*k,Yy(P[i])*k);x.stroke()}});
    if(inMap(p)){x.setLineDash([]);x.beginPath();x.arc(X(p)*k,Yy(p)*k,17,0,7);x.fillStyle='#fff';x.fill();x.beginPath();x.arc(X(p)*k,Yy(p)*k,11,0,7);x.fillStyle='#c2560c';x.fill()}x.restore();
    var sa="'Pretendard Variable',sans-serif",A=function(t,y,f,col){x.font=f+' '+sa;x.fillStyle=col;x.fillText(t,72,y)},n=name(o),z=112;do{x.font='600 '+z+'px '+sa;z-=6}while(x.measureText(n).width>936);
    A('내 생일의 태풍',932,'600 38px','#0a5a83');A(n,1056,'600 '+(z+6)+'px','#10263a');A(yr(o)+'제'+o.n+'호'+(o.ko&&o.en?' · '+o.en:''),1122,'400 38px','#3b5166');A('그날, '+where(p),1186,'400 38px','#3b5166');x.fillStyle='#c5d7e5';x.fillRect(72,1236,936,2);A('날씨위키',1296,'700 34px','#10263a');x.textAlign='right';x.font='400 26px '+sa;x.fillStyle='#4c6174';x.fillText('자료: 일본 기상청 태풍 경로 자료를 가공',1008,1296);
    c.toBlob(function(b){var fl=null;try{fl=new File([b],'birthday-typhoon.png',{type:'image/png'})}catch(e){}
      if(fl&&navigator.canShare&&navigator.canShare({files:[fl]})&&matchMedia('(pointer:coarse)').matches){navigator.share({files:[fl]}).catch(function(){});return}
      var a=el('a');a.href=URL.createObjectURL(b);a.download='birthday-typhoon.png';D.body.appendChild(a);a.click();a.remove();U.toast('그림을 저장했습니다')},'image/png')};
  im.onerror=function(){U.toast('그림을 만들지 못했습니다')};im.src=$('.tyb img',R).getAttribute('src')}
/* ── 처음: 「나의 날씨」에 저장해 둔 생일, 없으면 오늘 ── */
var v0=null;try{v0=JSON.parse(U.store.get('ww-my')||'null')}catch(e){}
if(v0&&v0.m>=1&&v0.m<=12&&v0.d>=1&&v0.d<=ML[v0.m-1]&&(!v0.cal||v0.cal==='s')){['y','m','d'].forEach(function(k){F.elements[k].value=v0[k]});msg.textContent='「나의 날씨」에 저장해 둔 생일을 불러왔습니다.';show(v0.m,v0.d,v0.y)}
else{var n=new Date();show(n.getMonth()+1,n.getDate(),0,true)}
})();
