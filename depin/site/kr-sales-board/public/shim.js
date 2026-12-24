/* 국내 영업 현황판 — Vercel 판 연결부.
   화면(index.html)은 claude.ai 판과 같은 파일이다. 이 파일이 window.claude 자리를 대신해
   기록을 /api/state 로 읽고 쓰고, 비밀번호 화면 · 잠그기 · 내보내기 · 가져오기를 붙인다. */
(function(){
"use strict";
var state=null,can=false,ver=0,info={},subs={},COLS=["orgs","queue","log","files"],chain=Promise.resolve(),busy=0,lastPoll=0;
var resolveFirst,first=new Promise(function(r){resolveFirst=r;});
function api(method,url,body){
 return fetch(url,{method:method,headers:body?{"content-type":"application/json"}:{},body:body?JSON.stringify(body):undefined,credentials:"same-origin",cache:"no-store"})
  .then(function(r){return r.json().catch(function(){return null;}).then(function(j){if(!r.ok){var e=new Error((j&&j.error)||("http "+r.status));e.status=r.status;e.body=j;throw e;}return j;});});}
function clone(o){return JSON.parse(JSON.stringify(o));}
function snap(col){var m=(state&&state[col])||{};return {docs:Object.keys(m).map(function(id){return {id:id,data:function(){return clone(m[id]);}};})};}
function fire(col){(subs[col]||[]).forEach(function(cb){try{cb(snap(col));}catch(e){}});}
function take(j){state=j.state;ver=j.v;COLS.forEach(fire);}
function load(){return api("GET","/api/state").then(function(j){can=!!j.can;info=j;take(j);chrome();resolveFirst(j);return j;});}
function write(body){
 var p=chain.then(function(){busy++;return api("POST","/api/state",body);});
 chain=p.then(function(){busy--;},function(){busy--;});
 return p.then(function(j){
  if(j.state)take(j);
  else{var seen={};(j.changed||[]).forEach(function(c){state[c.col][c.id]=c.data;seen[c.col]=1;});ver=j.v;Object.keys(seen).forEach(fire);}
  return j;
 },function(e){if(e.status===401)gate(true,true);else if(e.status===503)strip("저장소가 연결되지 않아 고친 내용을 남기지 못했습니다. Vercel 프로젝트에 Blob 저장소를 연결하고 다시 배포해 주세요.");throw e;});}
function poll(){if(!state||busy||document.hidden||Date.now()-lastPoll<30000)return;lastPoll=Date.now();
 api("GET","/api/state").then(function(j){if(!busy&&j.v!==ver){can=!!j.can;take(j);}},function(e){if(e.status===401)gate(true,true);});}

var db={
 collection:function(col){return {
  onSnapshot:function(ok){(subs[col]=subs[col]||[]).push(ok);if(state)setTimeout(function(){ok(snap(col));},0);return function(){};},
  add:function(data){return write({ops:[{op:"add",col:col,data:data}]}).then(function(j){return {id:j.changed[0].id};});}};},
 doc:function(path){var i=path.indexOf("/"),col=path.slice(0,i),id=path.slice(i+1);return {
  update:function(data){return write({ops:[{op:"update",col:col,id:id,data:data}]});},
  set:function(data){return write({ops:[{op:"set",col:col,id:id,data:data}]});}};}};
var user={id:function(){return first.then(function(){return can?"admin":null;});},canEdit:function(){return first.then(function(){return can;});}};
window.claude={use:function(n){return Promise.resolve(n==="db"?db:n==="user"?user:null);}};

/* 화면에 붙이는 것 */
var NS="http://www.w3.org/2000/svg",ICO={lock:"M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6zM12 15v2",out:"M12 15V4M8 8l4-4 4 4M5 20h14",inn:"M12 4v11M8 11l4 4 4-4M5 20h14",key:"M14.5 9.5a4 4 0 1 0-3.8 5.3L12 16h2v2h2v2h3v-3l-5.2-5.2a4 4 0 0 0 .7-2.3zM9.5 9.5h.01"};
function el(t,a,k){var e=document.createElement(t),n;if(a)for(n in a){if(a[n]==null||a[n]===false)continue;if(n==="text")e.textContent=a[n];else if(n==="class")e.className=a[n];else if(n.slice(0,2)==="on")e.addEventListener(n.slice(2),a[n]);else e.setAttribute(n,a[n]===true?"":a[n]);}
 (k||[]).forEach(function(c){if(c)e.appendChild(typeof c==="object"?c:document.createTextNode(c));});return e;}
function ico(n){var s=document.createElementNS(NS,"svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("class","ico");s.setAttribute("aria-hidden","true");var p=document.createElementNS(NS,"path");p.setAttribute("d",ICO[n]);s.appendChild(p);return s;}
function say(t){var e=document.getElementById("toast");if(!e)return;e.textContent=t;e.classList.add("on");setTimeout(function(){e.classList.remove("on");},2200);}
function strip(t){var s=document.getElementById("kb-strip");if(!s){s=el("div",{id:"kb-strip",role:"status",style:"background:var(--warn-bg);color:var(--warn-ink);border-radius:12px;padding:10px 14px;font-size:13.5px;font-weight:600"});var w=document.querySelector(".wrap");w.insertBefore(s,w.firstChild);}s.textContent=t;}
function chrome(){
 var tools=document.querySelector(".head .tools");if(!tools||document.getElementById("kb-tools"))return;
 var box=el("span",{id:"kb-tools",style:"display:contents"});
 if(can){
  var pick=el("input",{type:"file",accept:"application/json,.json",hidden:true,onchange:function(e){var f=e.target.files&&e.target.files[0];e.target.value="";if(f)importFile(f);}});
  box.appendChild(el("button",{class:"btn",title:"기록 전체를 파일로 받습니다",onclick:exportFile},[ico("inn"),"내보내기"]));
  box.appendChild(el("button",{class:"btn",title:"내보낸 파일로 기록 전체를 바꿉니다",onclick:function(){pick.click();}},[ico("out"),"가져오기"]));
  box.appendChild(pick);
  if(!info.open)box.appendChild(el("button",{class:"btn",title:"이 기기의 열쇠를 지웁니다",onclick:function(){api("POST","/api/login",{logout:true}).then(function(){location.reload();},function(){location.reload();});}},[ico("lock"),"잠그기"]));
 }else box.appendChild(el("button",{class:"btn",onclick:function(){gate(false,true);}},[ico("key"),"관리자 열기"]));
 tools.appendChild(box);
 if(!info.store)strip("저장소(Blob)가 아직 연결되지 않았습니다. 지금은 묶음에 든 기록만 보이고 고친 내용은 남지 않습니다 — Vercel 프로젝트의 Storage 에서 Blob 을 연결하고 다시 배포해 주세요.");
}
function exportFile(){var d=new Date(),name="kr-sales-board-"+d.getFullYear()+("0"+(d.getMonth()+1)).slice(-2)+("0"+d.getDate()).slice(-2)+".json";
 var b=new Blob([JSON.stringify({exportedAt:d.toISOString(),v:ver,orgs:state.orgs,queue:state.queue,log:state.log,files:state.files},null,1)],{type:"application/json"});
 var u=URL.createObjectURL(b),a=el("a",{href:u,download:name});document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},4000);say("기록을 파일로 받았습니다");}
function importFile(f){var r=new FileReader();r.onload=function(){var j;try{j=JSON.parse(String(r.result));}catch(e){say("읽을 수 없는 파일입니다");return;}
  if(!j||typeof j.orgs!=="object"||!Object.keys(j.orgs||{}).length){say("현황판에서 내보낸 파일이 아닙니다");return;}
  if(!confirm("지금 기록 전체를 이 파일("+Object.keys(j.orgs).length+"곳)로 바꿉니다. 되돌릴 수 없으니 먼저 「내보내기」로 지금 기록을 받아 두세요. 바꿀까요?"))return;
  write({import:{orgs:j.orgs,queue:j.queue||{},log:j.log||{},files:j.files||{}}}).then(function(){say("기록을 바꿨습니다");},function(){say("바꾸지 못했습니다");});};r.readAsText(f);}
function gate(expired,isSet){
 if(document.getElementById("kb-gate"))return;
 var msg=el("p",{style:"margin:0;font-size:13.5px;color:var(--muted);line-height:1.6",text:isSet?(expired?"열쇠가 끝났습니다. 비밀번호를 다시 넣어 주세요.":"비밀번호를 넣으면 이 기기에서 14일 동안 열립니다."):"비밀번호가 아직 설정되지 않았습니다. Vercel 프로젝트의 환경변수 ADMIN_PASSWORD 를 넣고 다시 배포해 주세요."});
 var inp=el("input",{type:"password",autocomplete:"current-password","aria-label":"비밀번호",placeholder:"비밀번호",style:"border:1px solid var(--line-2);background:var(--panel);color:var(--fg);border-radius:10px;padding:10px 12px;font:inherit;width:100%"});
 var btn=el("button",{class:"btn pri",type:"submit",style:"justify-content:center"},[ico("key"),"열기"]);
 var form=el("form",{style:"display:flex;flex-direction:column;gap:12px",onsubmit:function(e){e.preventDefault();if(!inp.value)return;btn.disabled=true;
   api("POST","/api/login",{password:inp.value}).then(function(){location.reload();},function(er){btn.disabled=false;msg.style.color="var(--bad-ink)";msg.textContent=er.status===401?"비밀번호가 맞지 않습니다.":er.status===503?"비밀번호가 아직 설정되지 않았습니다(환경변수 ADMIN_PASSWORD).":"열지 못했습니다. 잠시 뒤 다시 눌러 주세요.";inp.select();});}},
  [el("h2",{text:"국내 영업 현황",style:"margin:0;font-size:19px"}),msg,isSet?inp:null,isSet?btn:null]);
 var card=el("div",{style:"background:var(--panel);border:1px solid var(--card-line);border-radius:16px;padding:24px;width:min(360px,calc(100vw - 32px))"},[form]);
 document.body.appendChild(el("div",{id:"kb-gate",role:"dialog","aria-modal":"true","aria-label":"비밀번호",style:"position:fixed;inset:0;z-index:50;background:var(--bg);display:flex;align-items:center;justify-content:center;padding:16px"},[card]));
 if(isSet)inp.focus();
}
load().catch(function(e){if(e.status===401)gate(false,!!(e.body&&e.body.set));else strip("기록을 불러오지 못했습니다. 화면을 새로 고쳐 주세요.");});
document.addEventListener("visibilitychange",poll);setInterval(poll,300000);
})();
