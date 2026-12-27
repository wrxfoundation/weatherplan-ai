/* 날씨의 기억(시험판). 화면은 STORE 의 세 함수만 부른다. 나중에 서버를 붙일 때는 STORE 만 갈아 끼운다
   글 하나: {id, lat, lon(0.1도로 줄인 자리), place, w(날씨), t(기온 또는 null), text, at(남긴 때, 밀리초)} */
(function(){
'use strict';
var U=window.WWU,$=U.$,$$=U.$$,el=U.el,D=document,box=$('#mem');if(!box)return;
var X=window.WWM,KEY='ww-memory';
var STORE={
  list:function(){var l;try{l=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){l=[]}return Promise.resolve(Array.isArray(l)?l.filter(function(m){return m&&m.id&&isFinite(m.lat)&&isFinite(m.lon)&&X.w[m.w]}):[])},
  add:function(m){return STORE.list().then(function(l){l.push(m);localStorage.setItem(KEY,JSON.stringify(l));return m})},
  remove:function(id){return STORE.list().then(function(l){localStorage.setItem(KEY,JSON.stringify(l.filter(function(m){return m.id!==id})))})}};

/* 자리 셈하기: src/geo.mjs 와 같은 식과 그 역함수 */
var R=Math.PI/180,K=X.kr,kk=K.W/((K.e-K.w)*Math.cos(36*R)),wk=X.wd.W/(2*Math.PI*.8707);
function fx(q){var q2=q*q;return .8707-.131979*q+q2*(-.013791+q2*(.003971*q-.001529*q2))}
function fy(p){var q=p*p,q2=q*q;return p*(1.007226+q*(.015085+q2*(-.044475+.028874*q-.005916*q2)))}
var inKr=function(m){return m.lat>K.s&&m.lat<K.n&&m.lon>K.w&&m.lon<K.e};
function toMap(k,lat,lon){if(k==='kr')return[(lon-K.w)*Math.cos(36*R)*kk/K.W,(K.n-lat)*kk/K.H];
  var p=lat*R;return[(X.wd.W/2+lon*R*fx(p*p)*wk)/X.wd.W,(X.wd.H/2-fy(p)*wk-X.wd.t)/(X.wd.b-X.wd.t)]}
function fromMap(k,x,y){if(k==='kr')return[K.n-y*K.H/kk,K.w+x*K.W/(Math.cos(36*R)*kk)];
  var Y=(X.wd.H/2-X.wd.t-y*(X.wd.b-X.wd.t))/wk,p=Y,i,d;for(i=0;i<12;i++){d=(fy(p+1e-5)-fy(p-1e-5))/2e-5;p-=(fy(p)-Y)/d}
  p=Math.max(-83*R,Math.min(83*R,p));var l=(x-.5)*X.wd.W/wk/fx(p*p)/R;return Math.abs(l)>180?null:[p/R,l]}
var r1=function(v){return Math.round(v*10)/10};

var cur='kr',spot=null,pick=false,auto='',sel='',all=[],form=$('#mmf'),ta=form.text,maps={kr:$('.mm[data-k=kr] .mi'),world:$('.mm[data-k=world] .mi')},list=$('#mml'),det=$('#mmd'),cnt=$('#mmc'),err=$('#mme'),at=$('#mma');
function icon(w){var s=el('span','wi');s.innerHTML=X.w[w][1];return s} // 만들 때 넣은 우리 그림뿐이다. 사람이 쓴 글은 모두 textContent 로만 넣는다
function head(m){var h=el('p','mh');h.appendChild(icon(m.w));h.appendChild(D.createTextNode(X.w[m.w][0]+(m.t==null?'':' '+(m.t<0?'−'+-m.t:m.t)+'℃')));h.appendChild(el('b',m.ex?'ex':'me',m.ex?'예시':'내 기억'));return h}
function body(m,full){var a=el(full?'div':'article','mc');a.appendChild(head(m));a.appendChild(el('h3','',m.place));a.appendChild(el('p','mt0',m.text));
  if(!m.ex){var f=el('p','mf0'),d=new Date(m.at),b=el('button','','지우기');b.type='button';b.setAttribute('aria-label',m.place+' 기억 지우기');f.appendChild(el('span','',d.getFullYear()+'.'+(d.getMonth()+1)+'.'+d.getDate()+' 남김'));
    b.onclick=function(){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='한 번 더 누르면 지웁니다';setTimeout(function(){delete b.dataset.sure;b.textContent='지우기'},4000);return}
      STORE.remove(m.id).then(function(){if(sel===m.id)sel='';return load()}).then(function(){U.toast('기억을 지웠습니다');$('.mmt [aria-pressed=true]').focus()})};
    f.appendChild(b);a.appendChild(f)}return a}
function show(id){sel=id;det.textContent='';$$('.mq',box).forEach(function(b){b.classList.toggle('on',b.dataset.id===id)});var m=all.filter(function(x){return x.id===id})[0];if(m)pick=false;det.hidden=!m&&!pick;if(m)det.appendChild(body(m,1));else if(pick)det.appendChild(ask())}
// 지도를 누르면 그 자리 옆에 먼저 묻고, 누르면 아래의 쓰는 칸으로 간다
function ask(){var a=el('div','mc'),b=el('button','btn go','이 자리에 기억 남기기');b.type='button';b.onclick=function(){form.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});form.place.focus({preventScroll:true})};a.appendChild(el('p','mt0',at.textContent));a.appendChild(b);return a}
function paint(){var l=all.filter(function(m){return inKr(m)===(cur==='kr')});
  for(var k in maps){maps[k].parentNode.hidden=k!==cur;$$('.mq,.ms',maps[k]).forEach(function(b){b.remove()})}
  $$('.mmt button').forEach(function(b){b.setAttribute('aria-pressed',b.value===cur)});
  l.forEach(function(m){var p=toMap(cur,m.lat,m.lon),b=el('button','mq'+(m.ex?' ex':''));b.type='button';b.dataset.id=m.id;b.style.left=p[0]*100+'%';b.style.top=p[1]*100+'%';b.setAttribute('aria-label',(m.ex?'예시, ':'내 기억, ')+m.place+', '+X.w[m.w][0]);b.appendChild(icon(m.w));b.onclick=function(e){e.stopPropagation();pick=false;show(sel===m.id?'':m.id)};maps[cur].appendChild(b)});
  if(spot){var q=toMap(cur,spot[0],spot[1]);if(q[0]>=0&&q[0]<=1&&q[1]>=0&&q[1]<=1){var s=el('i','ms');s.style.left=q[0]*100+'%';s.style.top=q[1]*100+'%';maps[cur].appendChild(s)}}
  var mine=l.filter(function(m){return!m.ex}).length;cnt.textContent='내 기억 '+mine+'개 · 예시 '+(l.length-mine)+'개';
  list.textContent='';l.slice().sort(function(a,b){return(b.at||0)-(a.at||0)}).forEach(function(m){list.appendChild(body(m))});
  show(l.some(function(m){return m.id===sel})?sel:'')}
function load(){return STORE.list().then(function(l){all=l.concat(X.ex);paint()})}
function put(la,lo,name){spot=[r1(la),r1(lo)];at.textContent=name||'지도에서 고른 자리: '+(spot[0]<0?'남위 ':'북위 ')+Math.abs(spot[0]).toFixed(1)+'도, '+(spot[1]<0?'서경 ':'동경 ')+Math.abs(spot[1]).toFixed(1)+'도';at.classList.add('ok');if(!name){form.city.value='';if(form.place.value===auto)form.place.value='';auto='';pick=true;sel=''}else pick=false;err.textContent='';paint()}

for(var k0 in maps)(function(k){maps[k].addEventListener('click',function(e){var r=maps[k].getBoundingClientRect(),g=fromMap(k,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);if(!g)return;put(g[0],g[1]);if(getComputedStyle(det).position==='static')det.scrollIntoView({block:'nearest'})})})(k0);
$$('.mmt button').forEach(function(b){b.addEventListener('click',function(){cur=b.value;pick=false;paint()})});
form.city.addEventListener('change',function(){var c=X.city[form.city.value];if(!c)return;cur=inKr({lat:c[1],lon:c[2]})?'kr':'world';put(c[1],c[2],'고른 도시: '+c[0]);if(!form.place.value||form.place.value===auto)form.place.value=auto=c[0]});
function len(){$('#mmn').textContent=ta.value.length+' / 500'}ta.addEventListener('input',len);
form.addEventListener('submit',function(e){e.preventDefault();var w=(form.querySelector('[name=w]:checked')||{}).value,pl=form.place.value.trim(),tx=ta.value.trim(),ts=form.t.value.trim().replace('−','-'),t=ts===''?null:Number(ts);
  function bad(m,f){err.textContent=m;f&&f.focus()}
  if(!spot)return bad('지도에서 자리를 누르거나 도시를 골라 주세요.',form.city);
  if(!pl)return bad('장소 이름을 적어 주세요.',form.place);if(!w)return bad('그날의 날씨를 골라 주세요.',form.querySelector('[name=w]'));
  if(t!==null&&!(t>=-90&&t<=60))return bad('기온은 −90에서 60 사이의 숫자로 적어 주세요.',form.t);if(!tx)return bad('기억을 적어 주세요.',ta);
  var m={id:'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),lat:spot[0],lon:spot[1],place:pl.slice(0,40),w:w,t:t===null?null:r1(t),text:tx.slice(0,500),at:Date.now()};
  STORE.add(m).then(function(){form.reset();spot=null;pick=false;at.classList.remove('ok');at.textContent=at.dataset.t;err.textContent='';len();cur=inKr(m)?'kr':'world';sel=m.id;return load()}).then(function(){U.toast('이 브라우저에 기억을 남겼습니다');$('.ml2').scrollIntoView({block:'center'})},function(){bad('남기지 못했습니다. 브라우저의 저장 공간이 막혀 있거나 가득 찼습니다.')})});
box.hidden=false;len();load()})();
