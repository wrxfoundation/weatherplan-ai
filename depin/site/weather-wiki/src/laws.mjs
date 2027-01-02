// 「날씨 법령」 쪽. 자료는 laws-data.mjs, 거르기는 laws.js. 자바스크립트가 없으면 카드가 모두 펼쳐진 채로 보인다
import {LAWS,KINDS,LANDS,READ,TEMP,HEAT,PM,WHO,WARN,AIR,SHUT} from './laws-data.mjs';
export function laws({L,ico,esc,docs}){
 const by=new Map(LAWS.map(l=>[l.id,l]));if(by.size!==LAWS.length)throw Error('laws: 같은 번호가 둘 있다');
 const to=(id,t)=>{if(!by.has(id))throw Error('laws: 없는 번호 '+id);return`<a href="#${id}">${t}</a>`},day=READ.split('-').map(Number),read=`${day[0]}년 ${day[1]}월 ${day[2]}일`,dot=d=>d.split('-').map(Number).join('. ')+'.';
 const tx=t=>esc(t).replace(/[\d,.]+(?:㎍|㎥|μg|µg|m³)/g,'<span class="nw">$&</span>');
 const n=p=>LAWS.filter(l=>l.p===p).length,lands=Object.keys(LANDS).filter(c=>LAWS.some(l=>l.c===c));
 // ── 나라끼리 견주기
 const T0=14,T1=32,x=t=>((t-T0)/(T1-T0)*100).toFixed(2)+'%';
 const temp=`<figure class="lwf"><figcaption><h3>실내 온도, 어디부터 어디까지</h3><p>교실, 사무실, 집처럼 앉아서 지내는 곳의 온도입니다.</p></figcaption><div class="lwt" style="--n:${T1-T0}">
<p class="lwx" aria-hidden="true"><span></span><span>${[15,20,25,30].map(t=>`<i style="left:${x(t)}">${t}°</i>`).join('')}</span></p>
${TEMP.map(([c,w,a,b,id])=>`<div><b>${c}<small>${w}</small></b><span${a?'':' class="non"'}>${a?`<i class="${b?'':'up'}" style="left:${x(a)};right:${b?`calc(100% - ${x(b)})`:'0'}"></i>`:'<em>숫자 없이 「알맞은 온도」</em>'}</span>${to(id,a?(b?`${a}~${b}℃`:`${a}℃ 이상`):'원문')}</div>`).join('')}</div>
<p class="lwn">한국 교실은 난방 18~20도, 냉방 26~28도로 다시 나뉩니다. 일본과 핀란드는 노력하거나 조치하는 기준입니다.</p></figure>`;
 const top=25;
 const pm=`<figure class="lwf"><figcaption><h3>초미세먼지, 한 해 평균</h3><p>공기 1㎥에 든 무게(㎍)의 기준입니다. 짧을수록 엄합니다.</p></figcaption><div class="lwb">${PM.map(([k,v,id])=>`<div${k==='한국'?' class="on"':''}><b>${k}</b><span><i style="width:${v/top*100}%"></i></span>${to(id,v+'㎍')}</div>`).join('')}</div>
<p class="lwn">2030년과 2040년은 그때까지 지키기로 한 값입니다.</p></figure>`;
 const heat=`<figure class="lwf"><figcaption><h3>바깥이 이만큼 더우면</h3><p>일하는 사람에게 해 주어야 하는 일입니다. 한국은 체감온도, 다른 곳은 기온입니다.</p></figcaption><ol class="lwh">${HEAT.map(([t,c,w,id])=>`<li style="--t:${Math.round((t-24)/16*100)}%"><b>${t}<small>도</small></b><span><strong>${c}</strong>${to(id,w)}</span></li>`).join('')}</ol></figure>`;
 const who=`<figure class="lwf"><figcaption><h3>경보는 누가 낼 수 있나</h3><p>위험한 날씨의 경보를 아무나 내지 못하게 한 나라가 많습니다.</p></figcaption><dl class="lww">${WHO.map(([c,w,f,id])=>`<div><dt>${c}</dt><dd><b>${w}</b>${to(id,f)}</dd></div>`).join('')}</dl></figure>`;
 const cmp=`<section class="lws" id="compare"><h2>나라마다 다른 숫자</h2><div class="lwg">${temp}${pm}${heat}${who}</div></section>`;
 // ── 우리나라 특보 기준
 const law=(id,t)=>{const a=by.get(id).arts.find(a=>a.a===t)||by.get(id).arts[0];return a};
 const cell=(h,t)=>`<td data-h="${h}"${t?'':' class="no"'}>${t?tx(t):'없음'}</td>`,W0=law('kr-warning','제8조의2'),A0=law('kr-airwarn','별표 7'),W1=W0.url.replace(/[^/]+\/[^/]+\/[^/]+$/,'')+encodeURIComponent('법령별표서식')+'/'+encodeURIComponent('(기상법 시행령,별표1)');
 const warn=`<section class="lws" id="warn"><h2>우리나라 특보는 언제 나올까</h2><p class="lwl">법령에 적힌 값입니다. 앞으로 이만큼 될 것 같을 때 미리 냅니다.</p>
<table class="lwr"><caption>기상특보</caption><thead><tr><th scope="col">현상</th><th scope="col">주의보</th><th scope="col">경보</th></tr></thead><tbody>${WARN.map(([k,i,a,b,m])=>`<tr><th scope="row">${ico(i)}${k}</th>${cell('주의보',a)}<td data-h="경보"${b?'':' class="no"'}>${b?tx(b):'없음'}${m?`<strong>${esc(m)}</strong>`:''}</td></tr>`).join('')}</tbody></table>
<p class="lwn"><a href="${W1}">기상법 시행령 별표 1</a> · ${dot(W0.ver[0])} 시행</p>
<table class="lwr four"><caption>대기오염경보</caption><thead><tr><th scope="col">물질</th><th scope="col">주의보</th><th scope="col">경보</th><th scope="col">중대경보</th></tr></thead><tbody>${AIR.map(([k,u,a,b,c])=>`<tr><th scope="row"><span>${k}<small>${u}</small></span></th>${cell('주의보',a)}${cell('경보',b)}${cell('중대경보',c)}</tr>`).join('')}</tbody></table>
<p class="lwn"><a href="${A0.url}">대기환경보전법 시행규칙 별표 7</a> · ${dot(A0.ver[0])} 시행</p></section>`;
 // ── 찾기
 const card=l=>{if(!KINDS[l.p]||!LANDS[l.c]||!l.proof.length)throw Error('laws: 칸이 빈 법령 '+l.id);if(l.arts.some(a=>!a.url.startsWith('https://')))throw Error('laws: https 가 아닌 주소 '+l.id);
  const go=l.docs.filter(s=>docs.has(s)),g=[];for(const a of l.arts){const same=a.n&&g.find(x=>x.n===a.n);same?same.l.push(a):g.push({...a,l:[a]})}
  return`<article class="lwc" id="${l.id}" data-p="${l.p}" data-c="${l.c}"><p class="k"><span>${LANDS[l.c]}</span>${KINDS[l.p][0]}</p><p class="v">${esc(l.k)}<small>${esc(l.u)}</small></p><h4>${esc(l.t)}</h4><p class="d">${tx(l.d)}</p>
<ul class="a">${g.map(a=>a.o?`<li><b>${esc(a.n)}</b><span lang="${{jp:'ja',tw:'zh-Hant',cn:'zh-Hans',es:'es',fi:'fi'}[l.c]||'en'}">${esc(a.o)}</span><small>${esc(a.ver)}</small><a href="${esc(a.url)}">원문 열기</a></li>`:`<li><b>${esc(a.n)}</b><small>${dot(a.ver[0])} 시행 · ${a.ver[1]}</small>${a.l.map(x=>`<a href="${x.url}">${x.a}</a>`).join('')}</li>`).join('')}</ul>${go.length?`<p class="g">${go.map(s=>`<a href="${L(s)}">${ico('doc')}${esc(docs.get(s).title)}</a>`).join('')}</p>`:''}</article>`};
 const find=`<section class="lws" id="find"><h2>법령 찾기</h2><div class="lwq" hidden><div class="chips" role="group" aria-label="갈래">${[['','전체',LAWS.length],...Object.entries(KINDS).map(([k,v])=>[k,v[0],n(k)])].map(([k,t,c])=>`<button type="button" data-p="${k}" aria-pressed="${!k}">${t} <small>${c}</small></button>`).join('')}</div>
<label class="sel"><span class="vh">나라</span><select id="lwc"><option value="">모든 나라</option>${lands.map(c=>`<option value="${c}">${LANDS[c]} ${LAWS.filter(l=>l.c===c).length}</option>`).join('')}</select></label><label class="q">${ico('loupe')}<span class="vh">법령 찾기</span><input id="lwi" type="search" placeholder="폭염, 라돈, 타워크레인" autocomplete="off"></label></div><p class="vh" id="lwo" role="status"></p>
${Object.entries(KINDS).map(([k,[t,s,i]])=>`<section class="lwk" data-k="${k}"><h3>${ico(i)}${t}<small>${s}</small></h3><div class="lwa">${LAWS.filter(l=>l.p===k).map(card).join('')}</div><p class="lwm" hidden><button type="button" class="btn line" data-more="${k}">${t} ${n(k)}가지 모두 보기</button></p></section>`).join('')}
<p class="lwe" hidden>찾는 법령이 없습니다. 다른 말로 찾거나 <button type="button">모두 보기</button></p></section>`;
 return{here:'topics',url:'laws',title:'날씨 법령 | 날씨위키',og:'world-og.jpg',js:'<script src="laws.js" defer></script>',desc:`기상, 실내, 실외의 날씨 법령 ${LAWS.length}가지. 특보는 언제 나오고, 몇 도면 일을 쉬고, 교실은 몇 도여야 하는지 우리나라와 세계의 원문에서 찾습니다.`,
  body:`<link rel="stylesheet" href="laws.css"><div class="wrap lw"><header class="lwz"><h1>날씨 법령</h1><p>몇 도면 일을 멈추고, 바람이 얼마면 크레인을 세우고, 교실은 몇 도여야 할까요. 우리나라와 세계의 법령에서 날씨와 공기를 다룬 조문 ${LAWS.length}가지를 골라 쉬운 말로 옮겼습니다.</p>
<p class="lwd">${ico('info')}<span>법률 자문이 아니라 원문으로 가는 안내입니다. ${read}에 연 원문을 따랐고, 그 뒤에 바뀌었을 수 있습니다. 실제 일에는 원문과 담당 기관을 확인하세요.</span></p>
<nav class="lwj" aria-label="갈래로 가기">${Object.entries(KINDS).map(([k,[t,s,i]])=>`<a href="${L('laws')}?p=${k}#find" data-go="${k}">${ico(i)}<b>${t}</b><small>${n(k)}가지</small><span>${s}</span></a>`).join('')}</nav></header>
${cmp}
${warn}
${find}
<section class="fine src"><h2>어떻게 모았나</h2><p>${read}에 정부나 국제기구의 공식 사이트에서 원문을 열어, 조문과 숫자를 직접 읽은 것만 실었습니다. 중국의 더위막이 조치 방법은 지방정부 누리집에 실린 전문을 읽었습니다. 풀이는 조문을 줄여 쓴 것이라 예외와 조건이 빠져 있을 수 있습니다.</p>
<p>${SHUT.join(', ')}은 공식 법령 사이트를 열지 못해 싣지 않았습니다. 여기에 없다고 해서 그 나라에 법이 없다는 뜻은 아닙니다.</p>
<p>화씨로 적힌 온도는 섭씨로 바꾸어 소수 첫째 자리까지 적었습니다. 중국의 온도는 기상 기관이 발표하는 하루 최고기온입니다.</p></section></div>`}}
