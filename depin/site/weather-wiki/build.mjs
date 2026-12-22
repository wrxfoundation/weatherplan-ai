// node build.mjs         → www/      (Vercel, 주소에 .html 없음)
// node build.mjs --html  → preview/  (파일로 열거나 미리보기에 올릴 때, .html 링크)
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {ARTICLES,RECORDS,CLOUDS,CATS,CHECKED} from './src/articles.mjs';
const HERE=path.dirname(fileURLToPath(import.meta.url)),S=path.join(HERE,'src'),HTML=process.argv.includes('--html'),OUT=path.join(HERE,HTML?'preview':'www');
export const CONFIG={site:'https://weatherwiki.vercel.app',contact:''}; // contact: 정정 요청 받을 주소. 비우면 화면에 나오지 않는다
const {site,contact}=CONFIG;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const L=s=>HTML?s+'.html':s,HOME=HTML?'index.html':'./';
const fail=m=>{console.error('빌드 멈춤: '+m);process.exit(1)};
// ── 점검
const by=Object.fromEntries(ARTICLES.map(a=>[a.slug,a]));
if(Object.keys(by).length!==ARTICLES.length)fail('slug 겹침');
for(const a of ARTICLES){
  if(!CATS[a.cat])fail(a.slug+' 갈래');if(!a.src.length)fail(a.slug+' 출처 없음');
  if(!by[a.tail[1]]||a.tail[1]===a.slug)fail(a.slug+' 다음 이야기');for(const r of a.rel)if(!by[r])fail(a.slug+' 관련 글 '+r);
  for(const f of['-1600.webp','-800.webp','-og.jpg'])if(!fs.existsSync(path.join(S,'img',a.img+f)))fail(a.img+f);
  for(const[,u]of a.src)if(!/^https:\/\//.test(u))fail(a.slug+' 출처 주소');
}
for(const r of RECORDS)if(!by[r.slug])fail('기록표 '+r.slug);
// ── 날짜
const ML=[31,29,31,30,31,30,31,31,30,31,30,31];
const pos=(m,d)=>((m+9)%12+(d-1)/ML[m-1])/12*100;
const days=ARTICLES.flatMap(a=>a.days.map(([md,y,t])=>{const[m,d]=md.split('-').map(Number);return{m,d,y,t,s:a.slug,x:pos(m,d)}})).sort((a,b)=>a.x-b.x||a.y-b.y);
// 띠의 이름표: 너비 1,020px 에서 겹치지 않는 줄을 찾는다(오른쪽 → 왼쪽)
const BW=1020,lanes=[];
for(const e of days){const w=[...e.t].reduce((n,c)=>n+(/[가-힣]/.test(c)?13.6:7.8),0)+(e.y?38:0)+30,x=e.x/100*BW;
  for(let l=0;;l++){lanes[l]??=[];const free=(a,b)=>a>=-6&&b<=BW+30&&lanes[l].every(([c,d])=>b<c||a>d);
    if(free(x-8,x+w)){e.l=l;lanes[l].push([x-8,x+w]);break}if(free(x-w,x+8)){e.l=l;e.left=1;lanes[l].push([x-w,x+8]);break}}}
// ── 조각
const I={bm:'<svg class="i bm" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4h11v16l-5.5-4-5.5 4z"/></svg>',
 sun:'<svg class="i sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M18.5 5.5l-1.4 1.4M6.9 17.1l-1.4 1.4"/></svg>',
 moon:'<svg class="i moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z"/></svg>',
 q:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>',
 link:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/></svg>',
 dice:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 7h3.500c5 0 5 10 10 10h3.500M3.500 17h3.500c1.700 0 2.800-1.200 3.700-2.700M13.300 9.700C14.200 8.200 15.300 7 17 7h3.500M18 4.500 20.500 7 18 9.500M18 14.500l2.500 2.500-2.500 2.500"/></svg>'};
const json=o=>JSON.stringify(o).replace(/</g,'\\u003c');
const items=ARTICLES.map(a=>({s:a.slug,h:L(a.slug),t:a.title,l:a.lead,i:'img/'+a.img,a:a.alt,c:a.cat}));
const plain=a=>[a.title,a.short,a.lead,CATS[a.cat],...a.facts.flat(),...a.body.flat()].join(' ').toLowerCase();
function page({title,desc,url,og,body,data,ld,home}){
return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${site}/${url}">
<meta property="og:type" content="${home?'website':'article'}"><meta property="og:site_name" content="날씨위키"><meta property="og:locale" content="ko_KR">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${site}/${url}"><meta property="og:image" content="${site}/img/${og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f5f7f8" media="(prefers-color-scheme:light)"><meta name="theme-color" content="#111a23" media="(prefers-color-scheme:dark)">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<script>document.documentElement.classList.add('js');try{var t=localStorage.getItem('ww-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="style.css">
${ld?`<script type="application/ld+json">${json(ld)}</script>\n`:''}</head>
<body>
<a class="skip" href="#main">본문으로 가기</a>
<header class="top"><div class="wrap"><a class="logo" href="${HOME}">날씨위키</a>
<nav aria-label="주 메뉴"><a class="w" href="${HOME}#today">오늘 같은 날</a><a href="${HOME}#records">기록표</a><a href="${HOME}#all">모든 글</a><a class="w" href="${L('about')}">만드는 방법</a></nav>
<button class="ib" id="theme" type="button" aria-label="밝은 화면과 어두운 화면 바꾸기">${I.sun}${I.moon}</button></div></header>
<main id="main">${body}</main>
<footer><div class="wrap"><p>글은 AI의 도움으로 초안을 쓰고 출처와 대조했습니다. 그림과 영상은 생성형 AI로 만든 상상도이며 실제 현장 사진이 아닙니다.</p><p><a href="${L('about')}">만드는 방법</a>${contact?` · <a href="mailto:${esc(contact)}">정정 요청</a>`:''}</p></div></footer>
<div class="toast" role="status" aria-live="polite"></div>
<script type="application/json" id="wiki">${json(data)}</script>
<script src="app.js"></script>
</body>
</html>
`}
const pic=(a,sizes,eager)=>`<img src="img/${a.img}-1600.webp" srcset="img/${a.img}-800.webp 800w, img/${a.img}-1600.webp 1600w" sizes="${sizes}" width="1600" height="1200" alt="${esc(a.alt)}"${eager?' fetchpriority="high"':' loading="lazy" decoding="async"'}>`;
const when=a=>a.days[0]?a.days[0][0].replace(/^0?(\d+)-0?(\d+)$/,'$1월 $2일'):'';
const card=a=>`<article class="it" data-n="${ARTICLES.indexOf(a)}"><span class="pic">${pic(a,'(max-width:640px) 100vw, 380px')}</span><div class="k">${CATS[a.cat]}${when(a)?' · '+when(a):''}</div><h3><a href="${L(a.slug)}">${esc(a.title)}</a></h3><p>${esc(a.lead)}</p><button class="sv" type="button" data-save="${a.slug}" aria-pressed="false" aria-label="${esc(a.short)} 저장">${I.bm}</button></article>`;
const months=[3,4,5,6,7,8,9,10,11,12,1,2],T0=by['dongji-patjuk'];
const pages={};
pages.index=page({home:1,url:'',title:'날씨위키',og:'hero-og.jpg',desc:'가장 더웠던 날, 섬 하나가 사라진 날, 눈이 시가 된 날. 출처를 밝힌 우리나라 날씨 이야기를 읽어 보세요.',
 ld:{'@context':'https://schema.org','@type':'WebSite',name:'날씨위키',url:site+'/',inLanguage:'ko'},
 data:{here:'',items:items.map((x,i)=>({...x,x:plain(ARTICLES[i])})),days:days.map(({m,d,y,t,s})=>({m,d,y,t,s,h:L(s)}))},
 body:`
<section class="hero"><img src="img/hero.webp" alt="왼쪽 봄 새벽부터 여름 소나기구름, 파란 가을 하늘, 눈 내리는 겨울 바다까지 한 폭에 이어진 그림" width="1760" height="742" fetchpriority="high"><video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-l="video/hero.mp4" data-s="video/hero-s.mp4"></video>
<div class="wrap"><h1><span>그날 하늘에서는</span> <span>무슨 일이 있었을까요</span></h1><p>가장 더웠던 날, 섬 하나가 사라진 날, 눈이 시가 된 날. 출처를 밝힌 우리나라 날씨 이야기 ${ARTICLES.length}편입니다.</p><a class="btn" href="${L(T0.slug)}" data-random>${I.dice}아무 이야기나 읽기</a></div>
<button class="vbtn" type="button" hidden><svg class="i p1" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg><svg class="i p2" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5.500v13l10-6.500z"/></svg></button></section>
<section class="year" aria-label="일 년 띠"><div class="wrap"><div class="months">${months.map(m=>`<button type="button" value="${m}" aria-pressed="false" class="${days.some(d=>d.m===m)?'has':''}" aria-label="${m}월">${m}<em style="font-style:normal">월</em></button>`).join('')}</div>
<div class="strip" style="--lanes:${lanes.length}">${days.map(e=>`<a class="ev${e.left?' left':''}" href="${L(e.s)}" style="--x:${e.x.toFixed(2)}%;--l:${e.l}"><span>${esc(e.t)}${e.y?`<small>${e.y}</small>`:''}</span></a>`).join('')}<div class="now" hidden><b></b></div></div><div class="mlist" aria-live="polite"></div></div></section>
<section class="blk" id="today"><div class="wrap today" data-s="${T0.slug}"><a class="pic" href="${L(T0.slug)}" tabindex="-1" aria-hidden="true">${pic(T0,'(max-width:820px) 100vw, 680px')}</a><div><p class="when">12월 22일</p><h2><a href="${L(T0.slug)}">${esc(T0.title)}</a></h2><p class="lead">${esc(T0.lead)}</p><a class="btn line" href="${L(T0.slug)}">이어서 읽기</a></div></div></section>
<section class="blk rec" id="records"><div class="wrap"><div class="head"><h2>지금까지의 기록</h2></div>
<table class="rt"><thead><tr><th scope="col">무엇</th><th scope="col">값</th><th scope="col">언제, 어디서</th><th scope="col">그 전 기록</th></tr></thead><tbody>${RECORDS.map(r=>`<tr><th scope="row">${r.what}</th><td class="v">${r.v}</td><td class="wh"><a href="${L(r.slug)}">${r.where}, ${r.when}</a></td><td class="pv">${r.prev}</td></tr>`).join('')}</tbody></table>
<p class="fine">각 글의 출처에 적힌 보도와 기상청 발표를 따랐고, ${CHECKED.replace(/-/g,'.')}에 확인했습니다. 공식 관측 지점인지 자동관측장비인지에 따라 순위가 달라질 수 있습니다.</p></div></section>
<section class="blk" id="all"><div class="wrap"><div class="head"><h2>모든 글 <span id="cnt" style="font:400 17px var(--sans);letter-spacing:0;color:var(--ink-3)" aria-live="polite">${ARTICLES.length}편</span></h2></div>
<div class="tools"><div class="chips" role="group" aria-label="갈래">${[['all','전체'],...Object.entries(CATS)].map(([k,v])=>`<button type="button" value="${k}" aria-pressed="${k==='all'}">${v}</button>`).join('')}<button type="button" value="saved" aria-pressed="false">저장한 글<span id="nsaved"></span></button></div>
<label class="q">${I.q}<span class="vh">글 찾기</span><input id="q" type="search" placeholder="태풍, 강릉, 1994" autocomplete="off"></label></div>
<div class="grid">${ARTICLES.map(card).join('\n')}</div><p class="none" hidden></p></div></section>`});
const dated=[...ARTICLES].sort((a,b)=>{const f=a=>a.days[0]?pos(...a.days[0][0].split('-').map(Number)):200;return f(a)-f(b)});
for(const a of ARTICLES){
 const i=dated.indexOf(a),N=dated.length,pv=dated[(i-1+N)%N],nx=dated[(i+1)%N];
 const clouds=`<div class="tw"><table class="ct"><thead><tr><th scope="col">이름</th><th scope="col">우리말</th><th scope="col">생김새</th><th scope="col">층</th></tr></thead><tbody>${CLOUDS.map(c=>`<tr><th scope="row">${c[0]}</th><td>${c[1]}</td><td>${c[2]}</td><td style="white-space:nowrap">${c[3]}</td></tr>`).join('')}</tbody></table></div>`;
 pages[a.slug]=page({url:a.slug,title:a.title+' | 날씨위키',desc:a.lead,og:a.img+'-og.jpg',data:{here:a.slug,items:items.map(({s,h})=>({s,h}))},
 ld:{'@context':'https://schema.org','@type':'Article',headline:a.title,description:a.lead,image:`${site}/img/${a.img}-og.jpg`,datePublished:CHECKED,dateModified:CHECKED,inLanguage:'ko',mainEntityOfPage:`${site}/${a.slug}`,publisher:{'@type':'Organization',name:'날씨위키'},citation:a.src.map(s=>s[1])},
 body:`<article><header class="wrap ah"><div class="pic">${pic(a,'(max-width:820px) 100vw, 700px',1)}</div><div><p class="crumb"><a href="${HOME}${HTML?'':''}?c=${a.cat}#all">${CATS[a.cat]}</a>${when(a)?' · '+when(a):''}</p><h1>${esc(a.title)}</h1><p class="lead">${esc(a.lead)}</p><div class="acts"><button class="btn line" type="button" data-save="${a.slug}" aria-pressed="false">${I.bm}<span class="t">저장</span></button><button class="btn line" id="share" type="button">${I.link}주소 복사</button></div></div></header>
<div class="wrap ab"><div class="tx">${a.body.map(([h,...ps])=>`<h2>${esc(h)}</h2>${ps.map(p=>p==='@clouds'?clouds:`<p>${esc(p)}</p>`).join('')}`).join('')}
<div class="src"><h2>출처</h2><ul>${a.src.map(([t,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t.replace(" — ",": "))}</a></li>`).join('')}</ul><p>확인한 날 ${CHECKED}. 그림은 생성형 AI로 만든 상상도입니다.</p></div></div>
<aside class="fx" aria-label="한눈에 보기"><p class="big">${esc(a.key[0])}${a.key[1]?`<small>${esc(a.key[1])}</small>`:''}</p><p class="bigl">${esc(a.keyLabel||a.short)}</p><dl>${a.facts.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></aside></div></article>
<section class="next"><div class="wrap"><a href="${L(by[a.tail[1]].slug)}"><span class="pic">${pic(by[a.tail[1]],'(max-width:820px) 100vw, 480px')}</span><span><span class="tq">${esc(a.tail[0])}</span><span class="tn">다음 이야기: ${esc(by[a.tail[1]].title)}</span></span></a></div></section>
<div class="wrap more"><nav class="pn" aria-label="앞뒤 글"><a href="${L(pv.slug)}"><small>날짜로 앞</small>${esc(pv.short)}</a><a href="${L(nx.slug)}"><small>날짜로 뒤</small>${esc(nx.short)}</a></nav>
<section class="blk"><div class="head"><h2>다른 이야기</h2></div><div class="grid">${[...new Set([...a.rel,...ARTICLES.filter(x=>x.cat===a.cat).map(x=>x.slug),...dated.map(x=>x.slug)])].filter(r=>r!==a.slug&&r!==a.tail[1]).slice(0,3).map(r=>card(by[r])).join('')}</div></section></div>`})}
pages.about=page({url:'about',title:'만드는 방법 | 날씨위키',og:'hero-og.jpg',desc:'날씨위키의 글과 그림을 만드는 방법, 출처를 다루는 원칙입니다.',data:{here:'about',items:items.map(({s,h})=>({s,h}))},
 body:`<div class="wrap"><div class="doc tx"><h1>만드는 방법</h1>
<p>날씨위키는 우리나라 날씨에 얽힌 일을 이야기로 들려드립니다. 글마다 출처를 달고, 확인한 날을 적습니다.</p>
<h2>글</h2><p>AI의 도움으로 초안을 쓰고, 숫자와 날짜를 글 끝에 적은 출처와 대조합니다. 이야기처럼 쓰지만 출처에 없는 숫자나 장면, 대사를 만들어 넣지는 않습니다. 자료마다 값이 다르면 어느 쪽을 골랐는지 본문에 적습니다.</p>
<h2>그림과 영상</h2><p>모두 생성형 AI로 만든 상상도입니다. 실제 재난 현장이나 특정 장소를 찍은 사진이 아닙니다.</p>
<h2>기록이 바뀌면</h2><p>날씨 기록은 새로 쓰입니다. 여기 적힌 값은 확인한 날 기준이며, 공식 판단이 필요할 때는 기상청 자료를 확인해 주세요. 지금의 예보나 특보는 다루지 않습니다.</p>
<h2>저장한 글</h2><p>책갈피로 저장한 글 목록은 쓰고 있는 브라우저에만 남습니다. 회원 가입이나 방문 기록 수집은 없습니다.</p>${contact?`<h2>틀린 곳을 찾으셨다면</h2><p><a href="mailto:${esc(contact)}">${esc(contact)}</a></p>`:''}
<h2>글꼴</h2><p>Hahmlet과 Pretendard를 SIL 오픈 폰트 라이선스에 따라 썼습니다.</p></div></div>`});
// ── 쓰기
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(path.join(OUT,'fonts'),{recursive:true});
for(const[k,h]of Object.entries(pages))fs.writeFileSync(path.join(OUT,k+'.html'),h);
for(const d of['img','video'])fs.cpSync(path.join(S,d),path.join(OUT,d),{recursive:true});
for(const f of['style.css','app.js','icon.svg'])fs.copyFileSync(path.join(S,f),path.join(OUT,f));
// 글꼴: 공식 배포본의 조각 파일을 고치지 않고, 화면에 나오는 글자가 든 조각만 골라 싣는다
const text=Object.values(pages).join('')+fs.readFileSync(path.join(S,'app.js'),'utf8'),cps=[...new Set([...text].map(c=>c.codePointAt(0)))];
let css='',nf=0;
for(const f of['pretendard','hahmlet'])for(const b of fs.readFileSync(path.join(S,'fonts',f,'source.css'),'utf8').match(/@font-face\s*{[^}]*}/g)){
 const rg=b.match(/unicode-range:\s*([^;]+);/)[1].split(',').map(r=>{const[a,z]=r.trim().slice(2).split('-');return[parseInt(a,16),parseInt(z||a,16)]});
 if(!cps.some(c=>rg.some(([a,z])=>c>=a&&c<=z)))continue;
 const file=b.match(/url\(([^)]+)\)/)[1].split('/').pop(),to=`${f}-${file.replace(/^.*?subset\.|^hahmlet-/,'')}`;
 fs.copyFileSync(path.join(S,'fonts',f,file),path.join(OUT,'fonts',to));nf++;css+=b.replace(/url\([^)]+\)/,`url(fonts/${to})`)+'\n'}
fs.writeFileSync(path.join(OUT,'fonts.css'),css);
for(const f of['pretendard','hahmlet'])fs.copyFileSync(path.join(S,'fonts',f,'LICENSE.txt'),path.join(OUT,'fonts',`LICENSE-${f}.txt`));
if(!HTML){
 fs.writeFileSync(path.join(OUT,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['',...ARTICLES.map(a=>a.slug),'about'].map(u=>`<url><loc>${site}/${u}</loc><lastmod>${CHECKED}</lastmod></url>`).join('\n')}\n</urlset>\n`);
 fs.writeFileSync(path.join(OUT,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
 fs.copyFileSync(path.join(S,'vercel.json'),path.join(OUT,'vercel.json'));
}
console.log(path.basename(OUT),Object.keys(pages).length+'쪽','글꼴 조각',nf,'띠',lanes.length+'줄');
