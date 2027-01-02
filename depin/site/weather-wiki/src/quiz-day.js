// 오늘의 세 문제를 고른다. 서울 날짜로 하루에 셋, 모두 나올 때까지 같은 문제가 다시 나오지 않는다. 한 바퀴를 돌면 차례를 새로 섞는다
// QZday(문제 수, 며칠째) → 문제 번호 셋. 며칠째를 비우면 오늘
window.QZnow=function(){return Math.floor((Date.now()+324e5)/864e5)-20820};
window.QZday=function(n,d){if(d==null)d=QZnow();d=Math.max(0,d);var per=Math.floor(n/3),turn=Math.floor(d/per),a=[],s=(turn+1)*2654435761>>>0,i,j,t;
  var r=function(){s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  for(i=0;i<n;i++)a.push(i);for(i=n-1;i>0;i--){j=Math.floor(r()*(i+1));t=a[i];a[i]=a[j];a[j]=t}return a.slice(d%per*3,d%per*3+3)};
