// 날씨 탐구실(청소년): 실제 관측 자료를 만지며 따져 보는 여섯 가지. 적은 글은 이 브라우저에만 남는다
(function(){
var R=document.getElementById('lnq');if(!R||!window.WWU||!window.LNC)return;
var $=WWU.$,$$=WWU.$$,el=WWU.el,D=JSON.parse($('#lnq-d').textContent),F=LNF,V={};
function lab(n){return $('.ln-lab[data-l="'+n+'"]',R)}
function wd(g){return Math.max(260,Math.min(820,g.clientWidth||700))}
function btns(box,list,fn,cur){var d=el('div','ln-seg');d.setAttribute('role','group');list.forEach(function(x){var b=el('button','',x[1]);b.type='button';b.setAttribute('aria-pressed',x[0]===cur?'true':'false');b.addEventListener('click',function(){$$('button',d).forEach(function(c){c.setAttribute('aria-pressed',c===b?'true':'false')});fn(x[0])});d.appendChild(b)});box.appendChild(d);return d}
function slide(box,name,a,b,v,st,fn){var l=el('label','ln-rg'),s=el('span','',name),i=el('input'),o=el('b');i.type='range';i.min=a;i.max=b;i.step=st;i.value=v;l.appendChild(s);l.appendChild(o);l.appendChild(i);box.appendChild(l);i.addEventListener('input',function(){fn(+i.value)});return{i:i,o:o}}
function out(n){return $('.ln-out',lab(n))}
// ── 서울 기온
var T=D.seoul.t,Y0=D.seoul.y0,YS=T.map(function(_,i){return Y0+i}),Y1=Y0+T.length-1;
function fit(a,b){var n=0,sx=0,sy=0,xx=0,xy=0;for(var y=a;y<=b;y++){var v=T[y-Y0];if(v==null)continue;n++;sx+=y;sy+=v}var mx=sx/n,my=sy/n;for(y=a;y<=b;y++){v=T[y-Y0];if(v==null)continue;xx+=(y-mx)*(y-mx);xy+=(y-mx)*(v-my)}var k=xy/xx;return{n:n,k:k,at:function(y){return my+k*(y-mx)}}}
function seoul(g,dom,a,b,h){var f=fit(a,b),w=wd(g),i=a-Y0,j=b-Y0;g.innerHTML=LNC({w:w,h:h||(w<460?250:330),n:'서울 연평균기온',u:'℃',x:YS,skip:w<460?24:12,dom:dom,dots:false,ser:[{v:T,faint:1}],over:function(X,Y,id,q){
  var s='<g clip-path="url(#'+id+'c)"><rect class="ln-sel" x="'+X(i)+'" y="'+q.t+'" width="'+(X(j)-X(i))+'" height="'+(q.b-q.t)+'"/><line class="ln-tr" x1="'+X(i)+'" y1="'+Y(f.at(a))+'" x2="'+X(j)+'" y2="'+Y(f.at(b))+'"/></g>';
  T.forEach(function(v,k){if(v==null||Y(v)<q.t-2||Y(v)>q.b+2)return;s+='<g class="pt" data-t="'+(Y0+k)+'년 '+F(v)+'℃"><rect x="'+(X(k)-4)+'" y="'+q.t+'" width="8" height="'+(q.b-q.t)+'" fill="transparent"/><circle class="dot hv" cx="'+X(k)+'" cy="'+Y(v)+'" r="4" fill="var(--ln-a)"/></g>'});return s}});LNT(g);return f}
function dec(k){var v=Math.round(k*1000)/100;return v>0?'10년에 '+F(v)+'도씩 올라감':v<0?'10년에 '+F(-v)+'도씩 내려감':'거의 그대로'}
V.window=function(){var L=lab('window'),g=$('.ln-plot',L),c=$('.ln-ctl',L),a=1998,b=2012,o=out('window'),sA,sB;
 btns(c,[['a','1998~2012'],['b','모든 해'],['c','1954년부터'],['d','최근 30년']],function(k){var p={a:[1998,2012],b:[Y0,Y1],c:[1954,Y1],d:[Y1-29,Y1]}[k];a=p[0];b=p[1];go()},'a');
 sA=slide(c,'시작',Y0,Y1-4,a,1,function(v){a=Math.min(v,b-4);off();go()});sB=slide(c,'끝',Y0+4,Y1,b,1,function(v){b=Math.max(v,a+4);off();go()});
 function off(){$$('.ln-seg button',c).forEach(function(x){x.setAttribute('aria-pressed','false')})}
 function go(){if(T.slice(a-Y0,b-Y0+1).filter(function(v){return v!=null}).length<3){b=Math.min(Y1,a+9);if(b-a<5)a=b-9}sA.i.value=a;sB.i.value=b;sA.o.textContent=a;sB.o.textContent=b;var f=seoul(g,[9,16],a,b);o.innerHTML='<b class="'+(f.k<-.0005?'dn':'up')+'">'+dec(f.k)+'</b><span>'+a+'년부터 '+b+'년까지, 기록이 있는 '+f.n+'개 해</span>'}
 go();return go};
V.axis=function(){var L=lab('axis'),g=$('.ln-plot',L),c=$('.ln-ctl',L),d=[-10,40],o=out('axis'),f=fit(Y0,Y1),sA,sB;
 btns(c,[['a','넓은 축'],['b','0도부터'],['c','꼭 맞는 축']],function(k){d={a:[-10,40],b:[0,20],c:[9.5,15]}[k].slice();go()},'a');
 sA=slide(c,'아래 끝',-10,9.5,d[0],.5,function(v){d[0]=v;off();go()});sB=slide(c,'위 끝',15,40,d[1],.5,function(v){d[1]=v;off();go()});
 function off(){$$('.ln-seg button',c).forEach(function(x){x.setAttribute('aria-pressed','false')})}
 function go(){sA.i.value=d[0];sB.i.value=d[1];sA.o.textContent=F(d[0])+'℃';sB.o.textContent=F(d[1])+'℃';seoul(g,d,Y0,Y1);o.innerHTML='<b>'+dec(f.k)+'</b><span>축을 어떻게 바꾸어도 이 값은 그대로입니다. 그림에서 선이 차지하는 높이는 지금 '+Math.round((Math.max.apply(0,T.filter(Number))-Math.min.apply(0,T.filter(Number)))/(d[1]-d[0])*100)+'%입니다.</span>'}
 go();return go};
// ── 토네이도 예보
V.finley=function(){var L=lab('finley'),g=$('.ln-plot',L),c=$('.ln-ctl',L),o=out('finley'),q=D.finley,t=q[0]+q[2],n=q[0]+q[1]+q[2]+q[3],m='acc',
 P=[['1884년 예보',q],['늘 「없음」',[0,0,t,n-t]],['늘 「있음」',[t,n-t,0,0]]],
 M={acc:['전체에서 맞힌 비율',function(x){return(x[0]+x[3])/n},'높을수록 좋은 잣대. 드문 일에서는 「없음」만 말하는 쪽이 이깁니다.'],pod:['토네이도를 놓치지 않은 비율',function(x){return x[0]/(x[0]+x[2])},'높을수록 좋은 잣대. 하지만 늘 「있음」이라고 외치면 100%가 됩니다.'],far:['경보 가운데 헛경보 비율',function(x){return x[0]+x[1]?x[1]/(x[0]+x[1]):null},'낮을수록 좋은 잣대. 경보를 한 번도 안 내면 셀 수조차 없습니다.'],csi:['맞힘 ÷ (맞힘 + 헛경보 + 놓침)',function(x){return x[0]/(x[0]+x[1]+x[2])},'높을수록 좋은 잣대. 아무 일 없던 날을 빼고 세어서 흉내만 낸 예보가 점수를 못 얻습니다.']};
 btns(c,Object.keys(M).map(function(k){return[k,{acc:'정확도',pod:'적중',far:'헛경보',csi:'셋을 함께'}[k]]}),function(k){m=k;go()},m);
 function go(){var w=wd(g),v=P.map(function(p){var x=M[m][1](p[1]);return x==null?null:Math.round(x*1000)/10});g.innerHTML='<h4>'+M[m][0]+' (%)</h4>'+LNC({w:Math.min(w,620),h:260,n:M[m][0],u:'%',lu:'%',bar:1,dom:[0,100],x:P.map(function(p){return p[0]}),ser:[{v:v,dim:[0,1,1]}]});LNT(g);var r=v.map(function(x,i){return[x,P[i][0]]}).filter(function(x){return x[0]!=null}).sort(function(a,b){return m==='far'?a[0]-b[0]:b[0]-a[0]});o.innerHTML='<b>앞선 쪽은 '+r[0][1]+'</b><span>'+M[m][2]+(v.indexOf(null)>=0?' 「없음」 칸이 빈 까닭입니다.':'')+'</span>'}
 go();return go};
// ── 비 올 확률
V.rain70=function(){var L=lab('rain70'),g=$('.ln-plot',L),c=$('.ln-ctl',L),o=out('rain70'),A=D.tam,t=70,tot=0,wet=0;A.forEach(function(r){tot+=r[1];wet+=r[2]});
 var s=slide(c,'이 확률부터 우산을 든다',0,100,t,10,function(v){t=v;go()});
 function go(){s.o.textContent=t+'%';var w=Math.min(wd(g),640);g.innerHTML='<h4>예보한 확률마다 실제로 비가 온 날의 비율 (%)</h4>'+LNC({w:w,h:w<460?270:330,n:'예보한 확률과 실제 비율',u:'%',bar:1,dom:[0,100],x:A.map(function(r){return r[0]+'%'}),tt:A.map(function(r){return r[0]+'%라고 한 '+r[1]+'일 가운데 '+r[2]+'일'}),ser:[{v:A.map(function(r){return Math.round(r[2]/r[1]*100)}),dim:A.map(function(r){return r[0]<t})}],over:function(X,Y){var W=X(1)-X(0);return'<line class="ln-dg" x1="'+X(0)+'" y1="'+Y(0)+'" x2="'+X(10)+'" y2="'+Y(100)+'"/><text class="ln-tk" x="'+(X(6)-6)+'" y="'+(Y(74))+'" text-anchor="end">말한 대로 왔다면 이 선</text>'}});LNT(g);
  var on=0,hit=0;A.forEach(function(r){if(r[0]>=t){on+=r[1];hit+=r[2]}});o.innerHTML='<b>우산을 든 날 '+on+'일</b><span>비를 그냥 맞은 날 <i>'+(wet-hit)+'일</i>, 헛되이 들고 다닌 날 <i>'+(on-hit)+'일</i>. 비는 348일 가운데 모두 83일 왔습니다.</span>'}
 go();return go};
// ── 두 곳
V.mean=function(){var L=lab('mean'),g=$('.ln-plot',L),c=$('.ln-ctl',L),o=out('mean'),k=0,A=D.clim['서울'],B=D.clim['울릉도'],MO=['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];
 btns(c,[[0,'평균만'],[1,'달마다 기온'],[2,'달마다 비'],[3,'어디일까요']],function(x){k=x;go()},0);
 function two(key,u,n,z,nm){var w=wd(g);return'<h4>'+n+' ('+u+')</h4>'+LNC({w:w,h:w<460?230:280,n:n,u:u,x:MO,zero:z,ser:[{n:nm[0],v:A[key]},{n:nm[1],v:B[key]}]})}
 function go(){var nm=k===3?['서울','울릉도']:['가','나'];if(!k)g.innerHTML='<div class="ln-av"><p><small>가</small><b>'+A.y[0]+'℃</b>한 해 비 '+A.y[1].toLocaleString()+'mm</p><p><small>나</small><b>'+B.y[0]+'℃</b>한 해 비 '+B.y[1].toLocaleString()+'mm</p></div>';else g.innerHTML=(k!==2?two('t','℃','달마다 평균기온',true,nm):'')+(k!==1?two('r','mm','달마다 내린 비와 눈',true,nm):'');if(k)LNT(g);
  o.innerHTML=['<b>거의 같은 두 곳</b><span>평균기온의 차이는 0.1도, 한 해 강수량의 차이는 63mm입니다.</span>','<b>겨울과 여름이 다른 두 곳</b><span>가장 추운 달과 더운 달의 차이가 가는 28.0도, 나는 22.1도입니다.</span>','<b>비가 오는 때가 다른 두 곳</b><span>가는 7월과 8월에 한 해의 54%가 몰립니다. 나는 가장 적은 달에도 76mm가 옵니다.</span>','<b>가는 서울, 나는 울릉도</b><span>바다에 둘러싸인 울릉도는 천천히 데워지고 천천히 식습니다. 겨울에는 바다를 건너온 구름이 눈을 많이 내립니다.</span>'][k]}
 go();return go};
// ── 백 년에 한 번
V.century=function(){var L=lab('century'),g=$('.ln-plot',L),c=$('.ln-ctl',L),o=out('century'),y=30,runs=0,tot=0,P=[],s=slide(c,'한 집에 사는 햇수',1,100,y,1,function(v){y=v;runs=tot=0;live()}),b=el('button','btn ln-go','다시 살아 보기');b.type='button';b.addEventListener('click',live);c.appendChild(b);
 function live(){P=[];var hit=0;for(var i=0;i<100;i++){var k=0;for(var j=0;j<y;j++)if(Math.random()<.01)k++;P.push(k);if(k)hit++}runs++;tot+=hit;go(hit)}
 function go(h){if(h==null)h=P.filter(Boolean).length;s.o.textContent=y+'년';g.innerHTML='<h4>모의: 100명이 '+y+'년씩 살았을 때</h4><div class="ln-hm" role="img" aria-label="100명 가운데 '+h+'명이 그 비를 만남">'+P.map(function(k){return'<i'+(k?' class="h"':'')+'>'+(k>1?k:'')+'</i>'}).join('')+'</div>';o.innerHTML='<b>100명 가운데 '+h+'명이 만남</b><span>'+(runs>1?runs+'번 살아 본 평균은 '+F(Math.round(tot/runs*10)/10)+'명. ':'')+'계산으로는 '+Math.round((1-Math.pow(.99,y))*100)+'명입니다. 칸 안의 숫자는 두 번 이상 만난 사람의 횟수입니다.</span>'}
 live();return function(){go()}};
var re=[];D.ids.forEach(function(n){if(V[n]){lab(n).hidden=false;re.push(V[n]())}});var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){re.forEach(function(f){f()})},140)});
// ── 내려받기와 적기
function csv(n){if(n==='window'||n==='axis')return'해,서울 연평균기온(℃)\n'+T.map(function(v,i){return(Y0+i)+','+(v==null?'':v)}).join('\n');if(n==='rain70')return'예보 확률(%),예보한 날,비 온 날\n'+D.tam.map(function(r){return r.join(',')}).join('\n');if(n==='finley')return'맞힘,헛경보,놓침,없다고 해서 맞힘\n'+D.finley.join(',');if(n==='mean')return'달,서울 기온(℃),울릉도 기온(℃),서울 강수량(mm),울릉도 강수량(mm)\n'+D.clim['서울'].t.map(function(v,i){return[i+1,v,D.clim['울릉도'].t[i],D.clim['서울'].r[i],D.clim['울릉도'].r[i]].join(',')}).join('\n')}
$$('.ln-csv',R).forEach(function(b){b.hidden=false;b.addEventListener('click',function(){var u=URL.createObjectURL(new Blob(['\ufeff'+csv(b.dataset.n)],{type:'text/csv;charset=utf-8'})),a=el('a');a.href=u;a.download='weather-'+b.dataset.n+'.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)})});
var K='ww-learn-q',db={};try{db=JSON.parse(WWU.store.get(K)||'{}')||{}}catch(e){}
$$('.ln-wr',R).forEach(function(w){var n=w.dataset.n,d=db[n]||{};w.hidden=false;$$('textarea',w).forEach(function(t){var i=t.dataset.i;t.value=d[i]||'';t.addEventListener('input',function(){db[n]=db[n]||{};db[n][i]=t.value;WWU.store.set(K,JSON.stringify(db))})});
 $('.ln-cp',w).addEventListener('click',function(){var s=$('h2',w.closest('.ln-q')).textContent+'\n'+$$('textarea',w).map(function(t){return'\n['+t.dataset.t+']\n'+t.value}).join('\n');(navigator.clipboard?navigator.clipboard.writeText(s):Promise.reject()).then(function(){WWU.toast('적은 글을 복사했습니다')}).catch(function(){WWU.toast('복사하지 못했습니다. 글을 직접 선택해 주세요')})})});
})();
