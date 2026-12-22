/* 지금 날씨: 피클 날씨 조회(app.py 의 api/weather)가 있으면 쓰고, 없으면 조용히 손으로 고르게 둔다.
   돌려주는 값: {t:기온, hi, lo, k:'clear|cloud|rain|snow|storm|fog', place} */
var CITIES=[['seoul','서울'],['incheon','인천'],['suwon','수원'],['chuncheon','춘천'],['gangneung','강릉'],['daejeon','대전'],['cheongju','청주'],['jeonju','전주'],['gwangju','광주'],['daegu','대구'],['ulsan','울산'],['busan','부산'],['changwon','창원'],['jeju','제주']];
function kindOf(s){s=String(s||'').toLowerCase();return/thunder|storm|뇌우|천둥/.test(s)?'storm':/snow|sleet|flurr|눈/.test(s)?'snow':/rain|drizzle|shower|비|소나기/.test(s)?'rain':/fog|haze|mist|안개/.test(s)?'fog':/partly|mostly clear|clear|sun|맑/.test(s)?'clear':'cloud'}
/* 이달의 보통 날씨(서울 어림): 날씨를 못 불러왔을 때 엉뚱한 기온으로 답하지 않게 */
var USUAL=[-2,1,6,13,18,23,26,26,22,15,8,0][new Date().getMonth()];
/* 화면에 어떤 날씨로 답하는지 늘 적는다: #wx */
function wx(w){var e=$('#wx');if(e)e.textContent=w?w.place+' 지금 '+(w.t<0?'−':'')+Math.abs(w.t)+'℃, '+{clear:'맑음',cloud:'흐림',rain:'비',snow:'눈',storm:'천둥번개',fog:'안개'}[w.k]:'지금 날씨를 불러오지 못해 이맘때 보통 날씨로 보여 드려요. 아래에서 바꿀 수 있어요.'}
function now(city,good){var id=now.id=(now.id||0)+1,ok=function(w){if(id!==now.id)return;good(w);wx(w)},no=function(){if(id===now.id)wx()};try{if(!/^https?:$/.test(location.protocol)){no();return}var c=window['fetch'];if(!c){no();return}c('api/weather?city='+encodeURIComponent(city),{headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():null}).then(function(j){if(!j||!j.ok||typeof j.t!=='number'){no();return}ok({t:Math.round(j.t),hi:typeof j.hi==='number'?Math.round(j.hi):null,lo:typeof j.lo==='number'?Math.round(j.lo):null,k:kindOf(j.condition),place:(CITIES.filter(function(x){return x[0]===city})[0]||[])[1]})}).catch(no)}catch(e){no()}}
function cityPick(box,fn){var v=store.get('city','seoul'),s=el('select');s.setAttribute('aria-label','지역');CITIES.forEach(function(c){var o=el('option','',c[1]);o.value=c[0];s.appendChild(o)});s.value=v;s.onchange=function(){store.set('city',s.value);fn(s.value)};box.appendChild(s);fn(v);return s}
