// 날씨 이모티콘: 그림을 클립보드로. 그림 복사를 못 하는 브라우저에서는 단추가 나오지 않는다
(function(){
var U=window.WWU;if(!window.ClipboardItem||!navigator.clipboard||!navigator.clipboard.write)return;
U.$$('[data-emo]').forEach(function(b){b.hidden=false;b.addEventListener('click',function(){
  // 사파리는 누른 순간에 write 를 불러야 해서, 받는 일을 약속째 넘긴다
  var p=fetch(b.dataset.emo).then(function(r){if(!r.ok)throw 0;return r.blob()});
  navigator.clipboard.write([new ClipboardItem({'image/png':p})]).then(function(){U.toast('그림을 복사했습니다. 붙여 넣으면 됩니다')},function(){U.toast('복사하지 못했습니다. 저장 단추를 써 주세요')})})})})();
