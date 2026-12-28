import{ico,secIco}from'./icons.mjs';
// 문서 본문 문법 → HTML. 문법 설명은 WRITING.md
import{fig,FIGS}from'./figs.mjs';
import{figv,FV}from'./figv.mjs';
import{cmp,lab}from'./play.mjs';
// 막대는 색면 대신 가는 눈금으로 채운다. 금 하나가 뜻하는 값(step)은 가장 긴 막대에 금이 from~from*1.5개 들도록 고른다
// 세운 막대는 금 사이가 3px, 눕힌 막대는 너비에 따라 달라진다(열 금마다 길게). 색을 살리는 것은 하나뿐(덧말이 하나에만 붙었으면 그것, 아니면 가장 큰 값)
export const step=(mx,from)=>{if(!(mx>0))return 1;const e=10**Math.floor(Math.log10(mx/from));let r=e;for(const k of[1,1.5,2,2.5,3,4,5,6,8,10])if(mx/(k*e)>=from)r=k*e;return+r.toPrecision(3)};
// 세로 막대 · 가로 막대(고밀도 화면) · 가로 막대(보통 화면)의 가장 긴 막대에 들어가는 금의 최소 수
const SV=100,SH=170,SL=110;
export const barRows=l=>{const mx=Math.max(...l.map(x=>x.v)),nt=l.filter(x=>x.n),hot=nt.length===1?nt[0]:l.reduce((a,b)=>b.v>a.v?b:a),q=f=>(mx/step(mx,f)).toFixed(2),N=`--N:${q(SV)};--H:${q(SH)};--L:${q(SL)}`;
 return l.map(x=>{const t=x.href?'a':'div';return`<${t}${x.href?` href="${x.href}"`:''} class="br${x===hot?' hot':''}" style="--v:${(x.v/mx).toFixed(4)};${N}"><span class="bk">${x.k}</span><span class="bt"><i></i></span><span class="bv">${x.t}</span>${x.n?`<small class="bn">${x.n}</small>`:''}</${t}>`}).join('')};
// 「한 금 2mm」. 세는 값(정수)인데 금이 1보다 잘면 뜻이 없으니 적지 않는다
const grain=(r,unit,up)=>{const v=r.map(x=>x[1]),mx=Math.max(...v),ok=s=>s>=1||v.some(x=>x%1),o=(s,c)=>ok(s)?`<span class="${c}">한 금 ${esc(withUnit(s,unit))}</span>`:'';
 const h=up===' vb vs'?'':o(step(mx,SH),'gh')+o(step(mx,SL),'gl'),u=up?o(step(mx,SV),'gv'):'';return h||u?` <small class="gu">${u}${h}</small>`:''};
// 이름과 값이 짧으면 세운 막대(vb). 휴대폰에서도 들어갈 만큼 짧으면 그대로 세우고(vs), 아니면 눕힌다
// 「초속 m」처럼 값이 사이에 드는 단위는 「초속 80m」로 적는다
export const withUnit=(v,u)=>{const m=/^([초분시]속) (.+)$/.exec(u),n=v.toLocaleString('ko-KR');return m?m[1]+' '+n+m[2]:n+u};
const plain=x=>x.replace(/\[\^[^\]]*\]/g,''),upright=(r,unit)=>{const k=Math.max(...r.map(x=>plain(x[0]).length)),v=Math.max(...r.map(x=>withUnit(x[1],unit).length)),n=Math.max(...r.map(x=>plain(x[2]).length)),c=r.length,w=320/c;
 return c<=7&&k<=18&&v<=10?' vb'+(k*15<=w*1.8&&v*11<=w&&n*13.5<=w*2.6?' vs':''):''};
export const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const HANGUL=/[가-힣A-Za-z0-9]/;
// ctx: {slug, docs(Map slug→doc), href(slug), auto:[[이름,slug]…긴 것부터]}
export function render(doc,ctx){
  const errs=[],links=new Set(),notes=[],refAt={},toc=[],seen=new Set([doc.slug]);
  const noteNo=(kind,val)=>{ // 같은 출처는 같은 번호
    if(kind==='s'){let n=notes.findIndex(x=>x.s===val);if(n<0){notes.push({s:val});n=notes.length-1}return n+1}
    notes.push({t:val});return notes.length};
  const link=(slug,label)=>{const d=ctx.docs.get(slug);if(!d){errs.push('없는 문서로 가는 연결 '+slug);return esc(label||slug)}
    if(slug===doc.slug){errs.push('자기 문서로 가는 연결');return esc(label)}
    links.add(slug);seen.add(slug);return `<a class="wl" href="${ctx.href(slug)}" data-d="${slug}">${esc(label||d.title)}</a>`};
  const mark=n=>{(refAt[n]??=0);refAt[n]++;const id=`r${n}-${refAt[n]}`;return `&#8288;<sup class="fn"><a href="#n${n}" id="${id}" data-n="${n}" aria-label="각주 ${n}">${n}</a></sup>`};
  function auto(t){ // 다른 문서 이름이 처음 나오면 저절로 잇는다
    const hits=[];
    for(const[name,slug]of ctx.auto){if(seen.has(slug))continue;let i=-1;
      while((i=t.indexOf(name,i+1))>=0){if(i&&HANGUL.test(t[i-1]))continue;if(hits.some(h=>i<h.i+h.n&&h.i<i+name.length))continue;hits.push({i,n:name.length,slug,name});seen.add(slug);break}}
    hits.sort((a,b)=>a.i-b.i);let o='',p=0;for(const h of hits){o+=esc(t.slice(p,h.i))+link(h.slug,h.name);p=h.i+h.n}return o+esc(t.slice(p))}
  const inline=(t,plain)=>{let o='',p=0;const re=/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]|\[\^(\d+)\]|\[\*([^\]]+)\]|\*\*([^*]+)\*\*/g;let m;
    // 본문에 직접 적은 연결은 자동 연결보다 먼저다
    for(const x of t.matchAll(/\[\[([a-z0-9-]+)/g))seen.add(x[1]);
    while((m=re.exec(t))){o+=plain?esc(t.slice(p,m.index)):auto(t.slice(p,m.index));p=re.lastIndex;
      if(m[1])o+=link(m[1],m[2]);
      else if(m[3]){const k=+m[3];if(!doc.src[k-1]){errs.push('없는 출처 번호 '+k);continue}o+=mark(noteNo('s',k))}
      else if(m[4])o+=mark(noteNo('t',m[4].trim()));
      else o+=`<strong>${esc(m[5])}</strong>`}
    return o+(plain?esc(t.slice(p)):auto(t.slice(p)))};
  const lines=doc.body.replace(/\r/g,'').split('\n').map(s=>s.trimEnd());let html='',a=0,b=0,open=false,i=0;
  const text=[];
  const closeSec=()=>{if(open){html+='</div></section>';open=false}};
  while(i<lines.length){const l=lines[i].trim();
    if(!l){i++;continue}
    let m;
    if((m=l.match(/^===\s*(.+?)\s*=*$/))){b++;if(!a)errs.push('=== 가 == 보다 먼저 나옴');const no=`${a}.${b}`;toc.push([2,no,m[1]]);html+=`<h3 id="s${no}"><a class="no" href="#toc" aria-label="목차로">${no}.</a> ${esc(m[1])}</h3>`;i++;continue}
    if((m=l.match(/^==\s*(.+?)\s*=*$/))){closeSec();a++;b=0;toc.push([1,String(a),m[1]]);open=true;html+=`<section class="sec" id="s${a}"><h2><a class="no" href="#toc" aria-label="목차로">${a}.</a> <span>${ico(secIco(m[1],lines.slice(i+1,(j=>j<0?lines.length:i+1+j)(lines.slice(i+1).findIndex(x=>/^==\s/.test(x.trim())))).join('\n')))}${esc(m[1])}</span><button class="fold" type="button" aria-expanded="true" aria-label="${esc(m[1])} 접기"></button></h2><div class="sb">`;i++;continue}
    if(!open)errs.push('첫 줄은 == 소제목이어야 함');
    if(l.startsWith('||')){const rows=[];while(i<lines.length&&lines[i].trim().startsWith('||')){rows.push(lines[i].trim().replace(/^\|\||\|\|$/g,'').split('||').map(s=>s.trim()));i++}
      if(rows.some(r=>r.length!==rows[0].length))errs.push('표의 칸 수가 줄마다 다름: '+rows[0].join('/'));text.push(rows.flat().join(' '));
      html+=`<div class="tw"><table class="wt"><thead><tr>${rows[0].map(c=>`<th scope="col">${inline(c,1)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r=>`<tr>${r.map((c,k)=>k?`<td>${inline(c)}</td>`:`<th scope="row">${inline(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;continue}
    if(l.startsWith('* ')){const li=[];while(i<lines.length&&lines[i].trim().startsWith('* ')){li.push(lines[i].trim().slice(2));i++}text.push(li.join(' '));html+=`<ul class="ul">${li.map(x=>`<li>${inline(x)}</li>`).join('')}</ul>`;continue}
    if(l.startsWith('@ ')){const li=[];while(i<lines.length&&lines[i].trim().startsWith('@ ')){const[t,...r]=lines[i].trim().slice(2).split('::');if(!r.length)errs.push('연표 줄에 :: 없음');li.push([t.trim(),r.join('::').trim()]);i++}text.push(li.flat().join(' '));html+=`<ol class="tl">${li.map(([t,x])=>`<li><b>${esc(t)}</b><span>${inline(x)}</span></li>`).join('')}</ol>`;continue}
    if(l.startsWith('#bars ')){const[cap,unit='']=l.slice(6).split('|').map(s=>s.trim()),r=[];i++;while(i<lines.length&&lines[i].trim().startsWith('# ')){const[k,v,note='']=lines[i].trim().slice(2).split('|').map(s=>s.trim());if(!(+v>=0))errs.push('막대 값이 숫자가 아님(음수 불가): '+k);r.push([k,+v,note]);i++}
      const mx=Math.max(...r.map(x=>x[1]));text.push(cap+' '+r.flat().join(' '));
      const up=upright(r,unit);html+=`<figure class="bars${up}" style="--n:${r.length}"><figcaption>${inline(cap)}${grain(r,unit,up)}</figcaption>${barRows(r.map(([k,v,n])=>({v,k:inline(k),t:esc(withUnit(v,unit)),n:n&&inline(n)})))}</figure>`;continue}
    if(l.startsWith('#cmp ')){const[k,a,b,cap='']=l.slice(5).split('|').map(s=>s.trim()),v=cap&&cmp(k,a,b,inline(cap));i++;if(!v)errs.push('비교 그림이 없거나 이름표·설명이 모자람: '+k);else{text.push(cap);html+=v}continue}
    if(l.startsWith('#lab ')){const[k,cap='']=l.slice(5).split('|').map(s=>s.trim()),v=cap&&lab(k,inline(cap),doc);i++;if(!v)errs.push('실험 이름이나 설명이 없음: '+k);else{text.push(cap);html+=v}continue}
    if(l.startsWith('#fig ')){const[k,cap='']=l.slice(5).split('|').map(s=>s.trim()),v=fig(k);i++;if(!v||!cap)errs.push('그림 이름이나 설명이 없음: '+k);else{text.push(cap);html+=`<figure class="fg"><div class="fw0">${figv(k,FIGS[k].alt,v)}</div><figcaption>${inline(cap)}${FV[k]?' <small class="fvn">영상은 상상도</small>':''}</figcaption></figure>`}continue}
    if(l.startsWith('> ')){const q=[];while(i<lines.length&&lines[i].trim().startsWith('> ')){q.push(lines[i].trim().slice(2));i++}text.push(q.join(' '));html+=`<blockquote>${q.map(x=>`<p>${inline(x)}</p>`).join('')}</blockquote>`;continue}
    text.push(l);html+=`<p>${inline(l)}</p>`;i++}
  closeSec();
  const noteHtml=notes.map((n,k)=>{const no=k+1,c=refAt[no]||0,more=c>1?` <span class="rf">본문 ${Array.from({length:c},(_,j)=>`<a href="#r${no}-${j+1}" aria-label="본문 ${j+1}번째 자리로">${j+1}</a>`).join(' ')}</span>`:'';
    const s=n.s&&doc.src[n.s-1];return `<li id="n${no}"><a class="bk" href="#r${no}-1" aria-label="본문으로 돌아가기">${no}</a><span class="nw"><span class="nt">${s?`<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`:esc(n.t)}</span>${more}</span></li>`}).join('');
  const used=new Set(notes.filter(n=>n.s).map(n=>n.s));
  return{html,toc,notes:noteHtml,links,errs,unused:doc.src.map((s,k)=>k+1).filter(k=>!used.has(k)),plain:text.join('\n').replace(/\[\[[a-z0-9-]+\|([^\]]+)\]\]/g,'$1').replace(/\[\^\d+\]|\[\*[^\]]+\]|\*\*/g,'')}}
