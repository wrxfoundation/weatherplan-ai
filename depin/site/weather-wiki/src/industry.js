/* 날씨로 일하는 산업: 막대를 밀면 정해 둔 값에 닿은 일부터 멈춘다. 값은 모두 HTML 의 목록(li)에서 읽는다 */
(function(){
const box=document.getElementById('gate');if(!box)return;
const $=(s,e=box)=>e.querySelector(s),$$=(s,e=box)=>[...e.querySelectorAll(s)];
const G={wind:{lo:0,hi:40,at:12,pre:'초속 ',u:'m',run:'바람 올리기',calm:'아직 멈춘 일이 없습니다.'},heat:{lo:20,hi:70,at:32,pre:'',u:'도',run:'더위 올리기',calm:'아직 달라진 일이 없습니다.'},cold:{lo:8,hi:-14,at:-1,pre:'',u:'도',run:'추위 내리기',calm:'아직 달라진 일이 없습니다.'}};
const tabs=$$('[data-g]'),inp=$('input'),out=$('output'),msg=$('[aria-live]'),run=$('[data-run]');let id='wind',timer=0;
const num=(g,v)=>g.pre+String(v).replace('-','영하 ')+g.u,val=()=>{const g=G[id],d=g.hi<g.lo?-1:1;return g.lo+d*inp.value/2};
function draw(){
 const g=G[id],d=g.hi<g.lo?-1:1,v=val(),st={};let last=null,n=0;
 for(const li of $$(`[data-l="${id}"] li`)){const x=+li.dataset.v,on=li.dataset.o==='>'?(v-x)*d>0:(v-x)*d>=0;li.classList.toggle('on',on);if(on){last=li;n++;if(li.dataset.k)st[li.dataset.k]=li.dataset.t}}
 for(const s of $$(`[data-s="${id}"] span`)){const t=st[s.dataset.k];s.classList.toggle('on',!!t);$('b',s).textContent=t||''}
 out.textContent=num(g,v);inp.setAttribute('aria-valuetext',num(g,v));inp.style.setProperty('--p',inp.value/inp.max*100+'%');
 const t=last?`${n}가지가 기준에 닿았습니다. 마지막은 ${$('.w b',last).textContent}(${$('.v',last).firstChild.textContent})입니다.`:g.calm;if(msg.textContent!==t)msg.textContent=t}
function stop(){clearInterval(timer);timer=0;run.textContent=G[id].run}
function pick(k){id=k;const g=G[k];stop();inp.max=Math.abs(g.hi-g.lo)*2;inp.value=Math.abs(g.at-g.lo)*2;tabs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===k));$$('[data-s]').forEach(e=>e.hidden=e.dataset.s!==k);$$('[data-l]').forEach(e=>e.hidden=e.dataset.l!==k);draw()}
tabs.forEach(b=>b.onclick=()=>pick(b.dataset.g));inp.oninput=()=>{if(timer)stop();draw()};
run.onclick=()=>{if(timer)return stop();if(+inp.value>=+inp.max)inp.value=0;run.textContent='멈추기';msg.setAttribute('aria-live','off');timer=setInterval(()=>{inp.value=+inp.value+1;draw();if(+inp.value>=+inp.max){stop();msg.setAttribute('aria-live','polite')}},matchMedia('(prefers-reduced-motion:reduce)').matches?400:110)};
$('.idt').hidden=$('.idc').hidden=false;box.classList.add('go');pick('wind');
// 실내 · 실외로 거르기. 고른 것은 주소(?p=in)에 남는다
const bar=document.querySelector('.idf'),fs=[...bar.querySelectorAll('button')],cards=[...document.querySelectorAll('.ida article')];
const sift=(k,w)=>{if(!fs.some(b=>b.dataset.f===k))k='';fs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===k));cards.forEach(c=>c.hidden=!!k&&c.dataset.p!==k);if(w)try{history.replaceState(null,'',location.pathname+(k?'?p='+k:'')+'#work')}catch(e){}};
bar.hidden=false;fs.forEach(b=>b.onclick=()=>sift(b.dataset.f,1));sift(new URLSearchParams(location.search).get('p')||'');
})();
