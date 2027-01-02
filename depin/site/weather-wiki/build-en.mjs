// node build.mjs 다음에 node build-en.mjs           → www/en/
// node build.mjs --html 다음에 node build-en.mjs --html → preview/en/
// 영문판을 만들고, 한국어 쪽에 언어 단추와 검색용 언어 표시를 끼운다. build.mjs 가 만든 결과만 만지고 원본은 건드리지 않는다. 쓰는 법은 src/en/WRITING-EN.md
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {render,esc} from './src/markup.mjs';import {ico,GENREICO} from './src/icons.mjs';import {TOPICS as KT,OLD} from './src/taxonomy.mjs';import * as HOME from './src/home.mjs';
import {loadEn,stamp,curl} from './src/en/load.mjs';import {lintEn} from './check-en.mjs';import {FIG} from './src/en/figs.mjs';import {XFIG,addFigs,fit} from './src/en/figs-fit.mjs';import {PLAY} from './src/en/play.mjs';import {MOREEN} from './src/en/days.mjs';
import {NAME,TOPICS,GENRES,REGIONS,MONTHS,STARTERS,COPY,TRY,HERO,TEXT,PATTERN,JS,KEYS,ALLOW} from './src/en/ui.mjs';
const {HEROES}=HOME;
const HERE=path.dirname(fileURLToPath(import.meta.url)),S=path.join(HERE,'src'),E=path.join(S,'en'),HTML=process.argv.includes('--html'),OUT=path.join(HERE,HTML?'preview':'www'),DIR=path.join(OUT,'en');
const fail=m=>{console.error('영문판 멈춤: '+m);process.exit(1)},HAN=/[ㄱ-ㅎ가-힣]/;
if(!fs.existsSync(path.join(OUT,'index.html')))fail(`${path.basename(OUT)}/ 가 없다. build.mjs 를 먼저 돌린다`);
if(!fs.existsSync(path.join(S,'ease.mjs')))fail('새 화면(PR 320)이 합쳐진 판에서만 만든다');
const {gear,panel,bars}=await import('./src/ease.mjs');const PUB=!HTML&&fs.existsSync(path.join(S,'pub.mjs'))?(await import('./src/pub.mjs')).COUNT:'';
const SITE=(fs.readFileSync(path.join(HERE,'build.mjs'),'utf8').match(/site:'(https:[^']+)'/)||[])[1]||fail('build.mjs 에서 사이트 주소를 못 찾았다');
// A: 그림과 스타일이 있는 곳 · L: 영어 쪽 · K: 한국어 쪽
const A=HTML?'../':'/',L=s=>HTML?(s||'index')+'.html':s?'/en/'+s:'/en',K=s=>HTML?'../'+(s||'index')+'.html':'/'+s,EU=s=>SITE+'/en'+(s?'/'+s:''),KU=s=>SITE+'/'+s;
const json=o=>JSON.stringify(o).replace(/</g,'\\u003c'),n=x=>x.toLocaleString('en-US');

// ── 글
// 가나다 대신 ABC: 따옴표와 앞머리 The 는 빼고 줄을 세운다
const bare=d=>d.title.replace(/^[^A-Za-z0-9\u00c0-\u024f]+/,'').replace(/^The [^A-Za-z0-9\u00c0-\u024f]*/,'');
const docs=await loadEn(),ALL=[...docs.values()].sort((a,b)=>bare(a).localeCompare(bare(b),'en')),has=s=>docs.has(s);
for(const d of ALL){const e=lintEn(d);if(e.length)fail(d.slug+': '+e.join(' / '));if(d.raw.stamp&&d.raw.stamp!==stamp(d.ko))console.warn('살필 것: 옮긴 뒤에 한국어 글이 바뀜',d.slug);}
// 갈래(src/taxonomy.mjs)의 영어 이름. 하나라도 비면 멈춘다
for(const[k,v]of Object.entries(KT)){if(!TOPICS[k])fail('갈래의 영어가 없다(src/en/ui.mjs) '+k);for(const a of Object.keys(v.s))if(!TOPICS[k].s[a])fail('하위 소재의 영어가 없다(src/en/ui.mjs) '+k+'.'+a)}
const TE=Object.keys(KT).map(k=>[k,TOPICS[k]]),CATS=Object.fromEntries(TE.map(([k,v])=>[k,v.n])),TNAME=Object.fromEntries(TE.flatMap(([k,v])=>Object.keys(KT[k].s).map(a=>[k+'.'+a,v.s[a]]))),CATICO=Object.fromEntries(TE.map(([k])=>[k,KT[k].i]));
// 한국어 쪽이 장르 단추에서 뺀 것(build.mjs 의 GHIDE)은 영어 쪽에서도 뺀다
const GHIDE=((fs.readFileSync(path.join(HERE,'build.mjs'),'utf8').match(/const GHIDE=\[([^\]]*)\]/)||[])[1]||'').match(/\w+/g)||[];
// 갈래와 장르는 build.mjs 가 정해 data.js 에 넣은 것(c 와 e)을 그대로 쓴다. 글이 모자라 한국어 쪽에 없는 장르 칸은 영어 쪽에도 없다
{const w={};new Function('window','with(window){'+fs.readFileSync(path.join(OUT,'data.js'),'utf8')+'}')(w);const W=w.WW,G=new Map(W.items.map(x=>[x.s,x]));for(const k of Object.keys(W.genres))if(!GENRES[k])fail('장르의 영어가 없다(src/en/ui.mjs) '+k);for(const k of Object.keys(GENRES))if(!W.genres[k])delete GENRES[k];for(const d of ALL){const x=G.get(d.slug)||fail('data.js 에 없는 글 '+d.slug);d.genre=x.e.filter(k=>GENRES[k]);d.topic=x.c;d.cat=x.c.split('.')[0]}}
// 현상 글 원리 그림
const NX=await addFigs(docs,fail);Object.assign(FIG,XFIG);
// 화면 말 바꾸기: 글 마디와 이름표 속성에 남은 한글을 사전으로 바꾼다. 사전에 없으면 멈춘다
const word=(s,dict,at)=>{const k=s.trim(),v=dict[k]??PATTERN.reduce((r,[re,to])=>r??(re.test(k)?k.replace(re,to):null),null)??dict[k+' '];return v==null?(HAN.test(s)?fail(`${at}: 영어로 옮길 말이 사전(src/en)에 없다 「${k}」`):s):s.replace(k,v)};
const tr=(h,dict,at)=>h.replace(/(aria-label|title|placeholder|alt)="([^"]*[가-힣][^"]*)"/g,(m,a,v)=>`${a}="${word(v,dict,at)}"`).replace(/>([^<]*[가-힣][^<]*)</g,(m,v)=>`>${word(v,dict,at)}<`);
// 괄호 속 한글 원어에는 읽어 주는 기계가 알아보게 lang 을 단다
const koSpan=h=>h.replace(/>([^<]*)</g,(m,t)=>HAN.test(t)?'>'+t.replace(/[가-힣]+(?:[ ·][가-힣]+)*/g,x=>`<span lang="ko">${x}</span>`)+'<':m);
const koDocs=new Map(fs.readdirSync(path.join(S,'docs')).filter(f=>f.endsWith('.mjs')).map(f=>[f.slice(0,-4),{slug:f.slice(0,-4),title:f}]));
const R={};for(const d of ALL){
 // 아직 영어로 없는 글로 가는 연결은 글자만 남긴다
 const body=d.body.replace(/\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g,(m,s,t)=>has(s)?m:t);
 const r=render({...d,body},{docs,href:L,auto:[]});if(r.errs.length)fail(d.slug+': '+r.errs.join(' / '));
 // 그림은 사전으로 먼저 바꾸고, 소제목 아이콘은 한국어 글에서 고른 것을 그대로 쓴다
 const icons=[...render({...d.ko,body:d.koFig||d.ko.body},{docs:koDocs,href:x=>x,auto:[]}).html.matchAll(/<section class="sec"[^>]*><h2><a [^>]*>[^<]*<\/a> <span>(<svg[\s\S]*?<\/svg>)/g)].map(m=>m[1]);let i=0;
 let h=r.html.replace(/<figure class="fg">[\s\S]*?<\/figure>/g,f=>{const k=d.body.match(/^#fig (\S+)/gm)[i++].slice(5),sl=k.startsWith('x-')?k.slice(2):'',dict={...TEXT,...(FIG[k]||fail(d.slug+': 그림 '+k+' 의 영어가 src/en/figs.mjs 에 없다'))};return f.replace(/<div class="fw0">[\s\S]*?<\/div><figcaption>/,x=>tr(x.replace(/<br>/g,'\u0001'),Object.fromEntries(Object.entries(dict).map(x=>x.map(y=>y.replace(/<br>/g,'\u0001')))),d.slug+' 그림').replace(/\u0001/g,'<br>')).replace(/<svg[\s\S]*?<\/svg>/,x=>sl?fit(x,sl):x)});i=0;
 h=h.replace(/<figure class="play[\s\S]*?<\/figure>/g,x=>tr(x,{...TEXT,...PLAY},d.slug+' 만지는 그림').replace(/aria-valuetext="반반"/,`aria-valuetext="${PLAY['반반']}"`));
 h=h.replace(/(<section class="sec"[^>]*><h2><a [^>]*>[^<]*<\/a> <span>)<svg[\s\S]*?<\/svg>/g,(m,a)=>a+icons[i++]);
 h=h.replace(/(aria-label)="([^"]*)"/g,(m,a,v)=>HAN.test(v)&&!/\(/.test(v)?`${a}="${word(v,TEXT,d.slug)}"`:m).replace(' <small class="fvn">영상은 상상도</small>',` <small class="fvn">${TEXT['영상은 상상도']}</small>`);
 h=h.replace(/(<span class="bv">[\d.,]+)(?=[A-Za-z])/g,'$1 ');
 r.html=koSpan(h);r.notes=koSpan(r.notes.replace(/aria-label="([^"]*)"/g,(m,v)=>`aria-label="${word(v,TEXT,d.slug)}"`).replace(/<span class="rf">본문 /g,'<span class="rf">In text: '));R[d.slug]=r}
const plainOf=d=>R[d.slug].plain,mins=d=>Math.max(1,Math.round((d.lead+' '+plainOf(d)).split(/\s+/).length/220));
const overview=d=>{const p=d.body.split('\n').map(s=>s.trim()).find(s=>s&&!s.startsWith('=='));return p.replace(/\[\[[a-z0-9-]+\|([^\]]+)\]\]/g,'$1').replace(/\[\^\d+\]|\s*\[\*[^\]]+\]|\*\*/g,'').replace(/\([가-힣 ]+, /g,'(').replace(/ \([가-힣 ]+\)/g,'')};
const brief=(s,max=160)=>{if(s.length<=max)return s;const l=s.split(/(?<=[.?!]”?)\s+/);let o=l[0];for(const x of l.slice(1)){if((o+' '+x).length>max)break;o+=' '+x}return o};
const day=s=>{const[y,m,d]=s.split('-');return`${MONTHS[m-1]} ${+d}, ${y}`};
// 「오늘, 그날의 날씨」가 있으면 한국어 쪽처럼 날짜를 확인한 사건만 쓴다. 글의 days 에 없는 일의 영어는 src/en/days.mjs
const THAT=fs.existsSync(path.join(S,'thatday.mjs'))?await import('./src/thatday.mjs'):null,ONCE=THAT&&new Set(THAT.MORE.map(x=>x[0]+' '+x[1]));
const days=(THAT?THAT.events(new Map(ALL.map(d=>[d.slug,d.ko]))).out.map(e=>{const k=e.s+' '+e.md,d=docs.get(e.s),i=ONCE.has(k)?-1:d.ko.days.findIndex(x=>x[0]===e.md&&x[2]===e.t);return{m:+e.md.slice(0,2),d:+e.md.slice(3),y:e.y,t:i<0?MOREEN[k]||fail('그날의 일에 영어가 없다(src/en/days.mjs) '+k):d.days[i][2],s:e.s,o:e.soft}}):ALL.flatMap(d=>d.days.map(([md,y,t])=>{const[m,dd]=md.split('-').map(Number);return{m,d:dd,y,t,s:d.slug}}))).sort((a,b)=>a.m-b.m||a.d-b.d||(a.y||0)-(b.y||0));
const yearOf=d=>(d.days.find(x=>x[1])||[])[1],eraOf=y=>!y?'':y<1900?'a':y<2000?'b':'c',ERAS={a:'Before 1900',b:'1900 to 1999',c:'2000 and later'};
const near=d=>{const sc=x=>(R[d.slug].links.has(x.slug)?3:0)+(R[x.slug].links.has(d.slug)?2:0)+x.ko.tags.filter(t=>d.ko.tags.includes(t)).length*2+x.genre.filter(g=>d.genre.includes(g)).length+(x.topic===d.topic?2:x.cat===d.cat?1:0)+(x.region===d.region?1:0);return ALL.filter(x=>x!==d).map(x=>[sc(x),x]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])};

// ── 조각
const sv=(p,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I={bm:sv('<path d="M6.5 4h11v16l-5.5-4-5.5 4z"/>','bm'),q:sv('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>'),link:sv('<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>'),
 dice:sv('<path d="M3.500 7h3.500c5 0 5 10 10 10h3.500M3.500 17h3.500c1.700 0 2.800-1.200 3.700-2.700M13.300 9.700C14.200 8.200 15.300 7 17 7h3.500M18 4.500 20.500 7 18 9.500M18 14.500l2.500 2.500-2.500 2.500"/>'),x:sv('<path d="M6 6l12 12M18 6L6 18"/>')};
const img=(f,w,h,sizes,alt,eager)=>`<img src="img/${f}-1600.webp" srcset="img/${f}-800.webp 800w, img/${f}-1600.webp 1600w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}"${eager?' fetchpriority="high"':' loading="lazy" decoding="async"'}>`,pic=(d,s,e)=>img(d.img,1600,1200,s,d.alt,e);
const docsUrl=q=>L('docs')+'?'+q,kind=d=>`${GENRES[d.genre[0]]} · ${TNAME[d.topic]} · ${REGIONS[d.region]}`;
const card=d=>`<article class="it" data-s="${d.slug}"><span class="pic">${pic(d,'(max-width:640px) 50vw, 380px')}</span><div class="k"><span><span class="g0">${GENRES[d.genre[0]]}</span> · ${REGIONS[d.region]}</span> <span>${mins(d)} min read</span></div><h3><a href="${L(d.slug)}">${esc(d.title)}</a></h3><p>${esc(d.hook)}</p><button class="sv" type="button" data-save="${d.slug}" aria-pressed="false" aria-label="Save ${esc(d.title)}">${I.bm}</button></article>`;
const PAUSE=`<button class="vbtn" type="button" hidden>${sv('<path d="M9 6v12M15 6v12"/>','p1')}${sv('<path d="M8.500 5.500v13l10-6.500z"/>','p2')}</button>`;
const PANEL=s=>tr(panel(s,I,L('docs')).replace(/<a class="ezl"[^>]*>모두 보기<\/a>/,'').replace(/(·\s*)?<a [^>]*#mshelf[^>]*>[^<]*<\/a>/,''),TEXT,'보기 설정');
const alts=(ko,en)=>`<link rel="alternate" hreflang="ko" href="${KU(ko)}">\n<link rel="alternate" hreflang="en" href="${EU(en)}">\n<link rel="alternate" hreflang="x-default" href="${EU(en)}">\n`;
// 그림과 영상 주소 앞에 자리를 붙인다
const asset=h=>h.replace(/(["'\s,(])((?:img|video)\/[\w@-]+\.(?:webp|mp4|jpg|png))/g,`$1${A}$2`);
const pages={};
function page(u,{title,desc,og,body,here,ld,cls='',home}){title=home?`${NAME}: the world’s weather, told as stories`:title+' | '+NAME;desc=brief(desc);const ko=u,c=EU(u);
 pages[u||'index']=asset(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${c}">
${alts(ko,u)}<meta name="robots" content="max-image-preview:large">
<meta property="og:type" content="${home?'website':'article'}"><meta property="og:site_name" content="${NAME}"><meta property="og:locale" content="en_US"><meta property="og:locale:alternate" content="ko_KR">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${c}"><meta property="og:image" content="${SITE}/img/${og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#c6deef" media="(prefers-color-scheme:light)"><meta name="theme-color" content="#1d3446" media="(prefers-color-scheme:dark)">
<link rel="icon" href="${A}icon.svg" type="image/svg+xml">${HTML?'':'<link rel="icon" href="/icon.png" type="image/png" sizes="512x512"><link rel="apple-touch-icon" href="/icon.png">'}
<script>(function(r,t,p,b){r.classList.add('js');try{t=localStorage.getItem('ww-theme');p=localStorage.getItem('ww-paper');b=localStorage.getItem('ww-bg')}catch(e){}if(!t&&matchMedia('(update:slow),(monochrome)').matches)p='ink';if(p==='sepia'||p==='teal'||p==='ink'){r.dataset.paper=p;t='light'}if(t==='dark'||t==='light')r.dataset.theme=t;if(b==='mix'||b==='flat'||b==='paper'||b==='white')r.dataset.bg=b;${cls==='dp'?`try{if(localStorage.getItem('ww-op')&&p!=='ink'&&!location.hash&&!matchMedia('(prefers-reduced-motion:reduce)').matches)r.classList.add('op')}catch(e){}`:''}})(document.documentElement)</script>
<link rel="stylesheet" href="${HTML?'':'/en/'}fonts.css"><link rel="stylesheet" href="${A}style.css"><link rel="stylesheet" href="${HTML?'':'/en/'}en.css">
<script type="application/ld+json">${json(ld)}</script>
${PUB}</head>
<body class="${cls}" data-here="${here||''}">
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap"><a class="logo" href="${L('')}">${NAME}</a>
<nav aria-label="Main menu"><a href="${L('docs')}"${here==='docs'?' aria-current="page"':''}>${ico('grid')}Stories</a><a href="${L('')}#today">${ico('cal')}Today</a><a href="${L('about')}"${here==='about'?' aria-current="page"':''}>${ico('info')}About</a></nav>
<a class="ib lg" href="${K(ko)}" hreflang="ko" lang="ko" title="한국어로 보기">한국어</a><a class="ib rd" href="${L('docs')}" data-random title="Random article">${I.dice}<span>Random</span></a><a class="ib" href="${L('docs')}" data-find aria-label="Search articles">${I.q}</a>${tr(gear,TEXT,'톱니')}<a class="ib mnb" href="${L('docs')}" data-menu aria-label="Menu"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></a></div></header>
${PANEL(cls==='dp'?here:'')}
<main id="main">${body}</main>
<footer><div class="wrap"><p class="fn0">${NAME}</p><p><a href="${L('docs')}">All stories</a> · <a href="${L('about')}">How we make this</a> · <a href="${K('')}" lang="ko" hreflang="ko">한국어판</a></p></div></footer>
<dialog class="find" aria-label="Search articles"><div class="fq">${I.q}<input type="search" placeholder="Search for a word" autocomplete="off" aria-label="Search for"><button class="ib" type="button" data-close aria-label="Close">${I.x}</button></div><div class="fr" aria-live="polite"></div></dialog>
<div class="pop" hidden></div>
<div class="toast" role="status" aria-live="polite"></div>
<script src="${HTML?'':'/en/'}data.js"></script><script src="${HTML?'':'/en/'}app.js"></script>
</body>
</html>
`)}
const ORG={'@type':'Organization','@id':SITE+'/#org',name:NAME,alternateName:'날씨위키',url:SITE+'/',logo:{'@type':'ImageObject',url:SITE+'/icon.png',width:512,height:512},publishingPrinciples:EU('about')};
const ldPage=(type,name,desc,u)=>({'@context':'https://schema.org','@graph':[{'@type':type,'@id':EU(u)+'#page',name,description:desc,url:EU(u),inLanguage:'en',isAccessibleForFree:true,isPartOf:{'@id':EU('')+'#site'},publisher:ORG},{'@type':'BreadcrumbList',itemListElement:[[NAME,EU('')],[name,EU(u)]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))}]});

// ── 첫 화면
const heroOf=(k,alt,pos)=>`<picture><source media="(max-width:640px)" srcset="img/home-${k}-800.webp"><img src="img/home-${k}-1600.webp" width="1600" height="900" alt="${alt}" style="--px:${pos}" fetchpriority="high" decoding="async"></picture><video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" style="--px:${pos}" data-l="video/home-${k}.mp4" data-s="video/home-${k}-s.mp4"></video>`;
const H=HEROES.map(([k,,p])=>[k,HERO[k]||fail('첫 화면 장면의 영어 설명이 없다 '+k),p]),C=COPY.filter(c=>c[3].every(has));if(!C.length)fail('첫 화면 문구에 맞는 글이 없다');
const hero=`<noscript>${heroOf(...H[0])}</noscript><script>(function(H,s,q,l,h){try{s=JSON.parse(localStorage.getItem('ww-hero')||'[]')}catch(e){}if(!Array.isArray(s))s=[];l=H.filter(function(x){return s.indexOf(x[0])<0});if(!l.length){q=s[s.length-1];s=[];l=H.filter(function(x){return x[0]!==q})}q=(location.search.match(/[?&]sky=(\\w+)/)||[])[1];h=H.filter(function(x){return x[0]===q})[0]||l[Math.floor(Math.random()*l.length)];if(s.indexOf(h[0])<0)s.push(h[0]);try{localStorage.setItem('ww-hero',JSON.stringify(s))}catch(e){}document.currentScript.insertAdjacentHTML('afterend',${json(heroOf('@k','@a','@p'))}.replace(/@k/g,h[0]).replace('@a',h[1]).replace(/@p/g,h[2]))})(${json(H)},[])</script>`;
const copy=`<h1><span>${C[0][0]}</span> <span>${C[0][1]}</span></h1><p><span>${C[0][2]}</span> An encyclopedia of the world’s weather, told as stories and checked against sources.</p><script>(function(C,s,l,i,e){try{s=JSON.parse(localStorage.getItem('ww-en-copy')||'[]')}catch(x){}if(!Array.isArray(s))s=[];l=C.map(function(_,n){return n}).filter(function(n){return s.indexOf(n)<0});if(!l.length){i=s[s.length-1];s=[];l=C.map(function(_,n){return n}).filter(function(n){return n!==i})}i=l[Math.floor(Math.random()*l.length)];s.push(i);try{localStorage.setItem('ww-en-copy',JSON.stringify(s))}catch(x){}e=document.currentScript.parentNode.querySelectorAll('h1 span,p span');for(l=0;l<3;l++)e[l].textContent=C[i][l]})(${json(C.map(c=>c.slice(0,3)))})</script>`;
const T0=ALL.find(d=>d.days.length)||ALL[0],COUNT=`${n(ALL.length)} article${ALL.length>1?'s':''}`;
const cats=Object.entries(CATS).map(([k,v])=>[k,v,ALL.filter(d=>d.cat===k)]).filter(x=>x[2].length),subsOf=k=>Object.keys(KT[k].s).map(a=>[k+'.'+a,ALL.filter(d=>d.topic===k+'.'+a).length]).filter(x=>x[1]);
const DESC='An encyclopedia of the world’s weather, told as stories with sources: records, disasters, phenomena, history and culture, from fish that fell with the rain to the forecast for D-Day.';
page('',{home:1,here:'home',og:'world-og.jpg',desc:DESC,
 ld:{'@context':'https://schema.org','@graph':[{'@type':'WebSite','@id':EU('')+'#site',name:NAME,alternateName:'날씨위키',description:DESC,url:EU(''),inLanguage:'en',publisher:{'@id':ORG['@id']},translationOfWork:{'@id':SITE+'/#site'}},ORG]},
 body:`
<section class="top0 lv">${hero}<div class="wrap"><div class="gt">${copy}
<a class="sbox" href="${L('docs')}" data-find>${I.q}<span>Search ${COUNT}</span></a>
<p class="try">${TRY.filter(([s])=>has(s)).map(([s,t])=>`<a href="${L(s)}">${esc(t)}</a>`).join('')}<a href="${L(ALL[0].slug)}" data-random>${I.dice}Random</a></p></div></div>${PAUSE}</section>
<section class="blk gal" id="stories"><div class="wrap"><div class="head"><h2>Start with these stories</h2>${ALL.length<koDocs.size?`<p>${ALL.length<100?'The first batch in English. ':''}More are on the way.</p>`:''}</div>
<div class="grid one">${[...STARTERS.filter(has).map(s=>docs.get(s)),...ALL.filter(d=>!STARTERS.includes(d.slug))].slice(0,9).map(card).join('')}</div><p class="all0"><a class="btn line" href="${L('docs')}">${ico('grid')}See all ${COUNT}</a></p></div></section>
<section class="blk" id="today"><div class="wrap today" data-s="${T0.slug}"><a class="pic" href="${L(T0.slug)}" tabindex="-1" aria-hidden="true">${pic(T0,'(max-width:820px) 100vw, 620px')}</a><div class="tt"><p class="when">${MONTHS[+T0.days[0][0].slice(0,2)-1]} ${+T0.days[0][0].slice(3)}</p><h2><a href="${L(T0.slug)}">${esc(T0.title)}</a></h2><p class="lead">${esc(T0.hook)}</p><p class="ev0"></p><div class="mon"><h3 class="hi">${ico('cal')}Around this time of year</h3><ul>${days.slice(0,6).map(d=>`<li><a href="${L(d.s)}"><b>${MONTHS[d.m-1].slice(0,3)} ${d.d}</b><span>${esc(d.t)}</span><small>${d.y<0?-d.y+' BC':d.y||''}</small></a></li>`).join('')}</ul></div></div></div></section>
<section class="blk idx"><div class="wrap"><div class="head"><h2 class="hi">${ico('grid')}Browse by topic</h2></div><table class="ct"><caption>Articles by topic</caption><thead><tr><th scope="col">Topic</th><th scope="col">What it covers</th><th scope="col">Inside</th></tr></thead><tbody>${cats.map(([k,v,l])=>`<tr><th scope="row"><a href="${docsUrl('c='+k)}">${ico(CATICO[k])}<span>${v}</span></a></th><td class="cn">${TOPICS[k].t}</td><td><ul>${subsOf(k).map(([t,c])=>`<li><a href="${docsUrl('c='+t)}"><span>${TNAME[t].replace(/ (?=\S+$)/,'\u00a0')}</span>\u00a0<small>${c}</small></a></li>`).join('')}</ul></td></tr>`).join('')}</tbody></table></div></section>`});

// ── 모든 글
const gens=Object.entries(GENRES).map(([k,v])=>[k,v,ALL.filter(d=>d.genre.includes(k)).length]).filter(x=>x[2]&&!GHIDE.includes(x[0])),regs=Object.entries(REGIONS).filter(([k])=>ALL.some(d=>d.region===k)),eras=Object.entries(ERAS).filter(([k])=>ALL.some(d=>eraOf(yearOf(d))===k));
const TG=[...ALL.reduce((m,d)=>{for(const t of new Set(d.tags))m.set(t,(m.get(t)||0)+1);return m},new Map())].filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'en'));
const abc={};for(const d of ALL){const c=bare(d).normalize('NFD')[0].toUpperCase(),k=/\d/.test(c)?'0 to 9':c;(abc[k]??=[]).push(d)}
const DD=`All ${COUNT} in the English edition, by topic, mood, region and period. Each one is told as a story and lists its sources.`;
page('docs',{here:'docs',title:'All stories',og:fs.existsSync(path.join(OUT,'img/world-og.jpg'))?'world-og.jpg':ALL[0].img+'-og.jpg',desc:DD,ld:ldPage('CollectionPage','All stories',DD,'docs'),
 body:`<section class="blk dl"><div class="wrap"><h1>All stories <span id="cnt" aria-live="polite">${COUNT}</span></h1>
<div class="tools"><div class="chips" role="group" aria-label="Topic"><button type="button" value="all" aria-pressed="true">All</button>${cats.map(([k,v,l])=>`<button type="button" value="${k}" aria-pressed="false">${ico(CATICO[k])}${v}<small>${l.length}</small></button>`).join('')}<button type="button" value="saved" aria-pressed="false">${I.bm}Saved<span id="nsaved"></span></button></div>
${cats.map(([k,v])=>`<div class="gchips subc" role="group" aria-label="Inside ${v}" data-k="${k}" hidden>${subsOf(k).map(([t,c])=>`<button type="button" value="${t}" aria-pressed="false">${TNAME[t]}<small>${c}</small></button>`).join('')}</div>`).join('')}
<div class="gchips" role="group" aria-label="Mood">${gens.map(([k,v,c])=>`<button type="button" value="${k}" aria-pressed="false">${ico(GENREICO[k])}${v}<small>${c}</small></button>`).join('')}</div>
<div class="t2"><label class="sel"><span class="vh">Region</span><select id="reg"><option value="">All regions</option>${regs.map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
<label class="sel"><span class="vh">Period</span><select id="era"><option value="">All periods</option>${eras.map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
<label class="q">${I.q}<span class="vh">Search articles</span><input id="q" type="search" placeholder="typhoon, Libya, 1944" autocomplete="off"></label>
<div class="view" role="group" aria-label="View"><button type="button" value="pic" aria-pressed="true">Pictures</button><button type="button" value="abc" aria-pressed="false">A to Z</button><button type="button" value="tag" aria-pressed="false">Tags</button></div></div></div>
<div class="tgw"><p class="tgh">Pick a tag to see only the articles that carry it.</p><div class="tg0" role="group" aria-label="Tags"><section class="h-sky"><h3>${ico('list')}Tags</h3><p>${TG.map(([t,c],i)=>`<a href="${docsUrl('t='+encodeURIComponent(t))}" data-t="${esc(t)}" data-n="${TG.map((x,j)=>j!==i&&ALL.some(d=>d.tags.includes(t)&&d.tags.includes(x[0]))?j:-1).filter(j=>j>=0).slice(0,6).join(' ')}" style="--f:${17+Math.min(9,c*2)}px">${esc(t)}<small>${c}</small></a>`).join('')}</p></section></div></div>
<p class="tagon" aria-live="polite" hidden></p>
<div class="grid" id="vpic">${ALL.slice(0,24).map(card).join('\n')}</div>
<p class="dmore" hidden><button type="button" class="btn line"></button></p>
<div class="abc" id="vabc">${Object.entries(abc).sort().map(([k,l])=>`<section><h2>${k}</h2><ul>${l.map(d=>`<li data-s="${d.slug}"><a href="${L(d.slug)}">${esc(d.title)}</a><span>${esc(d.hook)}</span><small>${kind(d)}</small></li>`).join('')}</ul></section>`).join('')}</div>
<p class="none" hidden></p></div></section>`});

// ── 글
const tocOf=t=>{let o='',open=0;for(const[lv,no,h]of t){if(lv===1){if(open)o+=open===2?'</ol></li>':'</li>';o+=`<li><a href="#s${no}"><i>${no}.</i>${esc(h)}</a>`;open=1}else{if(open===1){o+='<ol>';open=2}o+=`<li><a href="#s${no}"><i>${no}.</i>${esc(h)}</a></li>`}}return`<ol>${o}${open===2?'</ol></li>':open?'</li>':''}</ol>`};
const BARS=tr(bars,TEXT,'읽기 막대'),mv=d=>fs.existsSync(path.join(OUT,'video',d.slug+'.mp4'))?` data-v="${d.slug}"`:'';
for(const d of ALL){const r=R[d.slug],nb=near(d),tail=has(d.tail[1]),nx=tail?docs.get(d.tail[1]):nb[0],bk=ALL.filter(x=>x!==d&&R[x.slug].links.has(d.slug)),more=nb.filter(x=>x!==nx).slice(0,3),sum=overview(d);
 page(d.slug,{here:d.slug,cls:'dp',title:(d.title+d.hook).length<=58?`${d.title}: ${d.hook}`:d.title,desc:sum,og:d.img+'-og.jpg',
 ld:{'@context':'https://schema.org','@graph':[{'@type':'Article','@id':EU(d.slug)+'#article',headline:d.title,alternativeHeadline:d.hook,abstract:sum,description:sum,image:`${SITE}/img/${d.img}-og.jpg`,datePublished:d.checked,dateModified:d.checked,inLanguage:'en',isAccessibleForFree:true,articleSection:TNAME[d.topic],genre:d.genre.map(g=>GENRES[g]),keywords:d.tags.join(', '),about:{'@type':'Thing',name:d.title,alternateName:d.names},...(d.geo?{contentLocation:{'@type':'Place',name:d.place||REGIONS[d.region],geo:{'@type':'GeoCoordinates',latitude:d.geo[0],longitude:d.geo[1]}}}:{}),mainEntityOfPage:EU(d.slug),isPartOf:{'@id':EU('')+'#site'},translationOfWork:{'@type':'Article','@id':`${SITE}/${d.slug}#article`,headline:d.ko.title,inLanguage:'ko',url:KU(d.slug)},author:ORG,publisher:ORG,citation:d.src.map(([name,url])=>({'@type':'CreativeWork',name,url}))},
 {'@type':'BreadcrumbList',itemListElement:[[NAME,EU('')],[CATS[d.cat],`${EU('docs')}?c=${d.cat}`],[TNAME[d.topic],`${EU('docs')}?c=${d.topic}`],[d.title,EU(d.slug)]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))}]},
 body:`<article><header class="wrap ah"><div class="pic"${mv(d)}>${pic(d,'(max-width:640px) 60vw, (max-width:820px) 100vw, 620px',1)}<small>AI illustration</small><div class="kp"><p class="big">${esc(d.key[0])}${d.key[1]?`<small>${esc(d.key[1])}</small>`:''}</p>${koSpan(`<p class="bigl">${esc(d.keyLabel||d.title)}</p>`)}</div></div><div class="hd"><p class="crumb">${ico(GENREICO[d.genre[0]])}${d.genre.map(g=>`<a href="${docsUrl('g='+g)}">${GENRES[g]}</a>`).join(' ')} · <a href="${docsUrl('c='+d.cat)}">${CATS[d.cat]}</a> › <a href="${docsUrl('c='+d.topic)}">${TNAME[d.topic]}</a> · <a href="${docsUrl('r='+d.region)}">${REGIONS[d.region]}</a>${d.place?` · ${esc(d.place)}`:''} · ${mins(d)} min read</p><h1>${esc(d.title)}</h1><p class="hook">${esc(d.hook)}</p>${koSpan(`<p class="lead">${esc(d.lead)}</p>`)}<div class="acts"><button class="btn line" type="button" data-save="${d.slug}" aria-pressed="false">${I.bm}<span class="t">Save</span></button><button class="btn line" id="share" type="button">${I.link}Copy link</button><button class="btn line" id="goon" type="button" hidden>${ico('play')}<span></span></button></div></div></header>
<div class="wrap ab"><details class="toc" id="toc" open><summary>Contents</summary><nav aria-label="Contents">${tocOf(r.toc)}<ol class="tn2"><li><a href="#notes"><i></i>Notes</a></li><li><a href="#cite"><i></i>Cite</a></li><li><a href="#links"><i></i>Related</a></li></ol></nav><button type="button" class="all">Collapse all</button></details><aside class="fx" aria-label="At a glance"><dl>${d.facts.map(([k,v])=>koSpan(`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)).join('')}</dl></aside>
<div class="tx">${r.html}
<p class="lk0"><button class="btn line" type="button" data-like="${d.slug}" aria-pressed="false">${ico('thumb')}<span class="t">Recommend this article</span></button></p>
<section class="notes" id="notes"><h2 class="hi">${ico('list')}Notes</h2><ol>${r.notes}</ol><p>Sources checked on ${day(d.checked)}. Translated from the <a href="${K(d.slug)}" hreflang="ko">Korean original</a>.</p></section>
<section class="cite" id="cite"><h2 class="hi">${ico('quote')}Cite this article</h2><p class="ct">${esc(`${NAME}, “${d.title.replace(/“/g,'‘').replace(/”/g,'’')},” ${EU(d.slug)} (checked ${day(d.checked)})`)}</p><p><button class="btn line" type="button" data-cite>Copy citation</button></p></section>
<section class="links" id="links"><h2 class="hi">${ico('link')}Related articles</h2>${r.links.size?`<h3>Linked from this article</h3><p>${[...r.links].map(s=>`<a class="wl" href="${L(s)}" data-d="${s}">${esc(docs.get(s).title)}</a>`).join(' ')}</p>`:''}${bk.length?`<h3>Articles that link here</h3><p>${bk.map(x=>`<a class="wl" href="${L(x.slug)}" data-d="${x.slug}">${esc(x.title)}</a>`).join(' ')}</p>`:''}${r.links.size||bk.length?'':`<h3>Close to this one</h3><p>${nb.slice(0,3).map(x=>`<a class="wl" href="${L(x.slug)}" data-d="${x.slug}">${esc(x.title)}</a>`).join(' ')}</p>`}</section>
<p class="tags">${[...new Set(d.tags)].map(t=>`<a href="${docsUrl('t='+encodeURIComponent(t))}">${esc(t)}</a>`).join('')}</p></div></div></article>
<section class="next"><div class="wrap"><a href="${L(nx.slug)}"><span class="pic">${pic(nx,'(max-width:640px) 60vw, (max-width:820px) 100vw, 480px')}</span><span><span class="tq">${esc(tail?d.tail[0]:nx.hook)}</span><span class="tn">Next story: ${esc(nx.title)}</span></span></a></div></section>
<section class="blk more"><div class="wrap"><div class="head"><h2>More like this</h2></div><div class="grid">${more.map(card).join('')}</div></div></section>
${BARS}`})}

// ── 만드는 방법
const AD='How Weather WIKI chooses and checks its sources, how the stories, translations and illustrations are made, and how to cite them.';
page('about',{here:'about',title:'How we make this',og:'world-og.jpg',desc:AD,ld:ldPage('AboutPage','How we make this',AD,'about'),
 body:`<div class="wrap"><div class="doc tx"><h1>How we make this</h1>
<p>Weather WIKI is an encyclopedia that tells the world’s weather as stories. Every article has a table of contents and notes, and gives the date on which its sources were checked.</p>
<h2>Writing</h2><p>Drafts are written with the help of AI, and the numbers and dates are compared with the sources in the notes. The articles read like stories, but we do not invent numbers, scenes or dialogue that the sources do not contain. Where sources disagree, or scholars are still arguing, the text says so.</p>
<h2>The English edition</h2><p>The articles are first written in Korean and then translated, also with the help of AI. We compare every translation with the original line by line, so that the numbers and notes match. When a quotation was first spoken or written in English, we look up the original words instead of translating them back. A source marked “in Korean” is a page in that language. ${ALL.length<koDocs.size?`So far ${COUNT} can be read in English, and the rest are`:'The originals are'} in the <a href="${K('')}" hreflang="ko">Korean edition</a>.</p>
<h2>How to read</h2><p>Press a small number in the text to open the source for that sentence. Blue words lead to other articles. The button next to a heading folds a long section away.</p>
<h2>Pictures and video</h2><p>All of them are illustrations made with generative AI. They are not photographs of real disasters or particular places.</p>
<h2>When records change</h2><p>Weather records are broken, and old ones are sometimes withdrawn. The values here are correct as of the date checked. We do not carry current forecasts or warnings. For those, please go to your national weather service.</p>
<h2>What stays in your browser</h2><p>Saved articles, highlights, bookmarks and your place in an article are kept only in the browser you are using. There are no accounts.</p>
${HTML?'':`<h2>Counting visits</h2><p>We count page visits to learn which articles are read. We see the address of the page and the time, the site a visitor came from, a rough region, and the type of device and browser. No cookies are used. A temporary value made from connection data tells visitors apart, and it is discarded after 24 hours. The counting is done by the <a href="https://vercel.com/docs/analytics/privacy-policy" rel="noopener">analytics of our hosting service</a>.</p>`}
<h2>Citing</h2><p>Please give the title, the address and the date checked. There is a ready-made citation at the end of every article.</p>
<h2>Fonts</h2><p>Hahmlet and Pretendard, used under the SIL Open Font License.</p></div></div>`});

// ── 스크립트: 한국어판의 것을 말만 바꿔 쓴다
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[\s;{}])\/\/.*$/gm,'$1');
let js='';for(const f of Object.keys(JS)){let s=strip(fs.readFileSync(path.join(S,f),'utf8'));for(const[a,b]of JS[f]){if(!s.includes(a))fail(`${f} 에서 바꿀 말을 못 찾았다(원본이 바뀜): ${a.slice(0,70)}`);s=s.replaceAll(a,b)}
 let t=s;for(const x of ALLOW)t=t.replaceAll(x,'');const left=t.split('\n').filter(x=>HAN.test(x));if(left.length)fail(`${f} 에 옮기지 않은 말이 있다: ${left[0].match(/.{0,40}[ㄱ-ㅎ가-힣].{0,40}/)[0]}`);js+=s+'\n'}
js=js.replaceAll("'video/",`'${A}video/`).replace("s.src='text.js'",`s.src='${HTML?'':'/en/'}text.js'`).replace("'use strict';\nvar D=document",`'use strict';\nvar MN=${json(MONTHS)};function ago(n,u){return n.toLocaleString('en-US')+' '+u+(n===1?'':'s')+' ago'}\nvar D=document`);
for(const k of KEYS)js=js.replaceAll(`'${k}'`,`'${k.replace('ww-','ww-en-')}'`);
// 영어 갈래 이름은 길어서 휴대폰에서 한 줄로 민다. 주소로 고른 갈래가 보이는 자리까지 밀어 둔다
js+="(function(c){c=document.querySelector('.tools .chips [aria-pressed=\"true\"]');if(c&&c.parentNode.scrollWidth>c.parentNode.clientWidth)c.parentNode.scrollLeft=c.offsetLeft-c.parentNode.offsetLeft-16})();\n";
if(!js.includes('var MN='))fail('app.js 의 머리가 바뀌었다');

// ── 쓰기
fs.rmSync(DIR,{recursive:true,force:true});fs.mkdirSync(DIR,{recursive:true});
// www 에서는 첫 화면이 en/index.html, 주소는 /en
for(const[k,h]of Object.entries(pages)){const m=h.replace(/<(\w+)[^>]*lang="ko"[^>]*>[\s\S]*?<\/\1>/g,'').replace(/<script[\s\S]*?<\/script>/g,'').replace(/title="한국어로 보기"/,'').replace(/href="[^"]*"/g,'').match(/.{0,50}[가-힣].{0,30}/);if(m)fail(`${k}: 한글이 남음 ${m[0]}`);fs.writeFileSync(path.join(DIR,k+'.html'),h)}
fs.writeFileSync(path.join(DIR,'app.js'),js);
fs.copyFileSync(path.join(E,'en.css'),path.join(DIR,'en.css'));
// 메뉴(nav.js)가 쓰는 것. 뜻은 build.mjs 의 NAV 와 같다
const NAV={d:docsUrl(''),q:[[L('docs'),'grid','Stories','docs'],[L('')+'#today','cal','Today','today'],[L('about'),'info','About','about']],c:Object.fromEntries(cats.map(([k])=>[k,[CATICO[k],TOPICS[k].t]])),g:Object.fromEntries(gens.map(([k])=>[k,GENREICO[k]]))};
NAV.i=Object.fromEntries([...new Set([...NAV.q.map(x=>x[1]),...Object.values(NAV.c).map(x=>x[0]),...Object.values(NAV.g),'book','globe'])].map(k=>[k,ico(k)]));
fs.writeFileSync(path.join(DIR,'data.js'),'window.WW='+json({cats:{...CATS,...TNAME},old:OLD,regs:REGIONS,genres:GENRES,works:{},sub:[],nav:NAV,items:ALL.map(d=>({s:d.slug,h:L(d.slug),t:d.title,k:d.hook,i:A+'img/'+d.img,a:d.alt,c:d.topic,r:d.region,e:d.genre,w:'',o:'',g:d.tags,n:d.names,p:d.place||'',y:eraOf(yearOf(d)),yy:yearOf(d)||0,m:mins(d)})),days:days.map(({m,d,y,t,s,o})=>o?[m,d,y||0,t,s,1]:[m,d,y||0,t,s])})+';\n');
fs.writeFileSync(path.join(DIR,'text.js'),'window.WWT='+json(Object.fromEntries(ALL.map(d=>[d.slug,[d.lead,...d.facts.flat(),plainOf(d)].join('\n')])))+';\n');
// 글꼴: 영어 쪽에 나오는 글자가 든 조각만. 미리보기 판에서는 파일 수를 아끼려고 CSS 안에 담는다
{const cps=[...new Set([...Object.values(pages).join('')+js].map(c=>c.codePointAt(0)))].filter(c=>c<0xac00||c>0xd7a3||[...'한국어로보기판'].some(x=>x.codePointAt(0)===c));let css='';
 for(const f of['pretendard','hahmlet'])for(const b of fs.readFileSync(path.join(S,'fonts',f,'source.css'),'utf8').match(/@font-face\s*{[^}]*}/g)){
  const rg=b.match(/unicode-range:\s*([^;]+);/)[1].split(',').map(r=>{const[a,z]=r.trim().slice(2).split('-');return[parseInt(a,16),parseInt(z||a,16)]}),hit=cps.filter(c=>rg.some(([a,z])=>c>=a&&c<=z));
  if(!hit.length||(f==='hahmlet'&&hit.every(c=>c>=0x2e80)))continue;
  const file=b.match(/url\(([^)]+)\)/)[1].split('/').pop(),from=path.join(S,'fonts',f,file),to=`${f}-${file.replace(/^.*?subset\.|^hahmlet-/,'')}`;
  if(!HTML&&!fs.existsSync(path.join(OUT,'fonts',to)))fs.copyFileSync(from,path.join(OUT,'fonts',to));
  css+=b.replace(/url\([^)]+\)/,HTML&&!fs.existsSync(path.join(OUT,'fonts',to))?`url(data:font/woff2;base64,${fs.readFileSync(from).toString('base64')})`:`url(../fonts/${to})`)+'\n'}
 fs.writeFileSync(path.join(DIR,'fonts.css'),css)}
// 영어 쪽이 쓰는 그림과 영상이 묶음에 있는지
for(const[k,h]of Object.entries(pages))for(const f of new Set(h.match(/(?<=["'\s,(](?:\.\.\/|\/))(?:img|video)\/[\w-]+\.(?:webp|jpg|mp4)/g)||[]))if(!fs.existsSync(path.join(OUT,f)))fail(`${k}: ${f} 이 묶음에 없다`);

// ── 한국어 쪽: 언어 단추는 모든 쪽에, 검색용 언어 표시는 짝이 있는 쪽에만
let paired=0,btn=0;const AT='<a class="ib rd"';
for(const f of fs.readdirSync(OUT).filter(f=>f.endsWith('.html'))){const p=path.join(OUT,f),k=f.slice(0,-5),u=k==='index'?'':k,mate=!!pages[k];let h=fs.readFileSync(p,'utf8').replace(/<a class="ib lg"[^>]*>EN<\/a>/,'').replace(/<link rel="alternate" hreflang="[^"]*"[^>]*>\n/g,'');
 if(!h.includes(AT))fail(`${f}: 언어 단추를 넣을 자리(${AT})가 없다. 머리 모양이 바뀌었으면 build-en.mjs 의 AT 를 고친다`);
 h=h.replace(AT,`<a class="ib lg" href="${HTML?'en/'+(mate?k:'index')+'.html':mate?'/en'+(u&&'/'+u):'/en'}" hreflang="en" lang="en" title="${mate?'Read this page in English':'English edition'}">EN</a>`+AT);btn++;
 if(mate){h=h.replace('</head>',alts(u,u)+'</head>');paired++}fs.writeFileSync(p,h)}
{const p=path.join(OUT,'style.css'),c=fs.readFileSync(p,'utf8'),l=fs.readFileSync(path.join(E,'lang.css'),'utf8');if(!c.includes('.ib.lg'))fs.writeFileSync(p,c+l)}
if(!HTML){const x=(a,b)=>`<xhtml:link rel="alternate" hreflang="${a}" href="${b}"/>`;
 fs.writeFileSync(path.join(DIR,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${Object.keys(pages).map(k=>k==='index'?'':k).map(u=>`<url><loc>${EU(u)}</loc><lastmod>${docs.get(u)?.checked||ALL.reduce((a,d)=>d.checked>a?d.checked:a,'')}</lastmod>${x('ko',KU(u))}${x('en',EU(u))}${x('x-default',EU(u))}</url>`).join('\n')}\n</urlset>\n`);
 const r=path.join(OUT,'robots.txt'),t=fs.existsSync(r)?fs.readFileSync(r,'utf8'):'User-agent: *\nAllow: /\n',m=`Sitemap: ${SITE}/en/sitemap.xml\n`;if(!t.includes(m))fs.writeFileSync(r,t+m)}
console.log(path.basename(OUT)+'/en',`영어 글 ${ALL.length}편`,`${Object.keys(pages).length}쪽`,`언어 단추 ${btn}쪽`,`짝 표시 ${paired}쪽`);
