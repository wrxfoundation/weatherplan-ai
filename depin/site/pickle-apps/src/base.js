var D=document,$=function(s,p){return(p||D).querySelector(s)},$$=function(s,p){return[].slice.call((p||D).querySelectorAll(s))};
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var store={get:function(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,dark=matchMedia('(prefers-color-scheme:dark)').matches;
function toast(t){var e=$('.toast');if(!e){e=el('div','toast');e.setAttribute('role','status');D.body.appendChild(e)}e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('on')},2400)}
function buzz(n){try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function pad(n){return('0'+n).slice(-2)}
function jo(w,a,b){var c=w.charCodeAt(w.length-1)-44032;return w+(c>=0&&c<11172&&c%28?a:b)}
/* 하나 고르기 */
function chips(box,list,val,fn){box.textContent='';box.classList.add('chips');box.setAttribute('role','radiogroup');list.forEach(function(o){var b=el('button','chip',o[1]);b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked',String(o[0]===val));b.onclick=function(){$$('.chip',box).forEach(function(c){c.setAttribute('aria-checked',String(c===b))});fn(o[0])};box.appendChild(b)})}
/* 글 복사: 클립보드가 막힌 화면에서도 되게 */
function copy(t,msg){var ok=function(){toast(msg||'복사했어요')},old=function(){var a=el('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0;top:0';D.body.appendChild(a);a.select();var r=false;try{r=D.execCommand('copy')}catch(e){}a.remove();r?ok():toast('복사하지 못했어요. 글을 길게 눌러 복사해 주세요')};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,old);else old()}
/* 친구에게 보내기: 보내기 창이 있으면 바로 띄우고, 없으면 복사한다. 받은 사람이 앱을 찾을 수 있게 이름을 붙인다 */
function share(t){t+='\n\n피클 미니앱 스토어에서 「'+D.title+'」 검색';var old=function(){copy(t,'보낼 글을 복사했어요. 대화창에 붙여 넣으세요')};if(navigator.share)navigator.share({text:t}).catch(function(e){if(e.name!=='AbortError')old()});else old()}
function today(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
/* 그림 카드: 내려받기가 막힐 수 있어 화면에 띄우고 길게 눌러 저장하게 한다 */
function card(c,name){var s=el('div','sheet'),i=el('img'),p=el('p','','그림을 길게 누르면 저장할 수 있어요'),b=el('button','btn s','닫기');s.setAttribute('role','dialog');s.setAttribute('aria-label','나눌 그림');i.alt='나눌 그림';i.src=c.toDataURL('image/jpeg',.9);b.type='button';b.onclick=function(){s.remove()};s.append(i,p);
 if(navigator.canShare&&c.toBlob)c.toBlob(function(f){try{var F=new File([f],name+'.jpg',{type:'image/jpeg'});if(navigator.canShare({files:[F]})){var h=el('button','btn','보내기');h.type='button';h.onclick=function(){navigator.share({files:[F]}).catch(function(){})};s.insertBefore(h,b)}}catch(e){}},'image/jpeg',.9);
 s.append(b);D.body.appendChild(s);b.focus()}
function wrap(x,t,w){var o=[],l='';t.split(' ').forEach(function(k){var n=l?l+' '+k:k;if(x.measureText(n).width>w&&l){o.push(l);l=k}else l=n});o.push(l);return o}
var FF='"Pretendard Variable",Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';
