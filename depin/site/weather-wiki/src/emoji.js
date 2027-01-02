// 날씨 이모티콘: 스타일 고르기(주소 끝의 #holo 같은 말로 남는다)와 그림 복사
(function(){
var U=window.WWU,tabs=U.$$('.em-n a'),secs=U.$$('.emp section');
function show(id){if(!secs.some(function(s){return s.id===id}))return false;
  secs.forEach(function(s){s.classList.toggle('on',s.id===id)});
  tabs.forEach(function(a){if(a.hash==='#'+id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});return true}
// 단추를 누를 때는 화면이 튀지 않게 자리를 그대로 둔다
tabs.forEach(function(a){a.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();show(a.hash.slice(1));try{history.replaceState(null,'',a.hash)}catch(x){}})});
addEventListener('hashchange',function(){show(location.hash.slice(1))});show(location.hash.slice(1));
// 그림 복사를 못 하는 브라우저에서는 단추가 나오지 않는다
if(!window.ClipboardItem||!navigator.clipboard||!navigator.clipboard.write)return;
U.$$('[data-emo]').forEach(function(b){b.hidden=false;b.addEventListener('click',function(){
  // 사파리는 누른 순간에 write 를 불러야 해서, 받는 일을 약속째 넘긴다
  var p=fetch(b.dataset.emo).then(function(r){if(!r.ok)throw 0;return r.blob()});
  navigator.clipboard.write([new ClipboardItem({'image/png':p})]).then(function(){U.toast('그림을 복사했습니다. 붙여 넣으면 됩니다')},function(){U.toast('복사하지 못했습니다. 저장 단추를 써 주세요')})})})})();
