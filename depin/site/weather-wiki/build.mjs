// node build.mjs           → www/      (Vercel, 주소에 .html 없음)
// node build.mjs --html    → preview/  (파일로 열거나 미리보기에 올릴 때, .html 링크)
// node build.mjs --draft   점검에 걸린 문서와 아직 없는 문서를 빼고 만든다(작업 중에만)
import{SUBS,subOf,nationOf}from'./src/subs.mjs';import{ico,GENREICO,WORKICO}from'./src/icons.mjs';
import{SKIES,CMP}from'./src/play.mjs';
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {load,lint,autoList} from './check.mjs';import {render,esc,barRows} from './src/markup.mjs';
import{TOPICS,PAGEAT,OLD,topicOf}from'./src/taxonomy.mjs';import {GENRES,GENRENOTE,WORKS,WORKOF,REGIONS,CHECKED} from './src/meta.mjs';import {WORLD,KOREA,STARTERS,SPARE,TRY,HEROES,COPY,FIRST,ODD,ODDDOCS} from './src/home.mjs';
import {emojiPage,emojiFiles} from './src/emoji.mjs';
import {project,projectKr,inKr,W as MW,H as MH,KW,KH,KRW,KWW,KR} from './src/geo.mjs';import {theater} from './src/scenes.mjs';
import {industry} from './src/industry.mjs';
import {tybirth} from './src/tybirth.mjs';
import {labPage,LAB_IMGS} from './src/lab.mjs';
import {gear,panel,bars} from './src/ease.mjs';import {MEMS,MCITY} from './src/memories.mjs';import {tagmap} from './src/tagmap.mjs';import {game} from './src/game.mjs';import {FV} from './src/figv.mjs';import {toMd,llms,overview,cite} from './src/open.mjs';import {COUNT,verify,rss,keyFile} from './src/pub.mjs';import {graph,sitemap,lost,llmsPages,docTitle,brief,ogOf,OGS} from './src/seo.mjs';import {ask} from './src/ask.mjs';
import {SPACES,SPACEICO,spaceOf,spaceCheck} from './src/space.mjs';import {indoorPage} from './src/indoor.mjs';
import {laws} from './src/laws.mjs';
import {money} from './src/money.mjs';
import {companies} from './src/companies.mjs';
import {instruments} from './src/instruments.mjs';
const HERE=path.dirname(fileURLToPath(import.meta.url)),S=path.join(HERE,'src'),HTML=process.argv.includes('--html'),DRAFT=process.argv.includes('--draft'),OUT=path.join(HERE,HTML?'preview':'www');
// 라이브 날씨(src/live.mjs)는 파일이 있을 때만 첫 화면과 쪽에 잇는다
const LIVE=fs.existsSync(path.join(S,'live.mjs'))?await import('./src/live.mjs'):null,EXT=fs.existsSync(path.join(S,'extremes.mjs'))?await import('./src/extremes.mjs'):null,ELV=fs.existsSync(path.join(S,'elevator.mjs'))?await import('./src/elevator.mjs'):null,PLN=fs.existsSync(path.join(S,'planet.mjs'))?await import('./src/planet.mjs'):null,CUB=fs.existsSync(path.join(S,'cube.mjs'))?await import('./src/cube.mjs'):null,F21=fs.existsSync(path.join(S,'future2100.mjs'))?await import('./src/future2100.mjs'):null;
// 라이브 날씨 · 특출난 기록 · 세계와 한국의 기록은 「기록」 한 쪽(records)에 함께 산다. L('live') 와 L('extremes') 는 그 안의 자리로 이어진다
const SPACE=fs.existsSync(path.join(S,'orbit.mjs'))?await import('./src/orbit.mjs'):null,WHERE=fs.existsSync(path.join(S,'where.mjs'))?await import('./src/where.mjs'):null,FKM=fs.existsSync(path.join(S,'fakes.mjs'))?await import('./src/fakes.mjs'):null,DTC=fs.existsSync(path.join(S,'detective.mjs'))?await import('./src/detective.mjs'):null,MUS=fs.existsSync(path.join(S,'museum.mjs'))?await import('./src/museum.mjs'):null,TRIAL=fs.existsSync(path.join(S,'trial.mjs'))?await import('./src/trial.mjs'):null,OWD=fs.existsSync(path.join(S,'worlds.mjs'))?await import('./src/worlds.mjs'):null,XBD=fs.existsSync(path.join(S,'bodies.mjs'))?await import('./src/bodies.mjs'):null,THAT=fs.existsSync(path.join(S,'thatday.mjs'))?await import('./src/thatday.mjs'):null,FCST=fs.existsSync(path.join(S,'forecaster.mjs'))?await import('./src/forecaster.mjs'):null; // 우주에서 본 그날
const ALM=fs.existsSync(path.join(S,'almanac2026.mjs'))?await import('./src/almanac2026.mjs'):null; // 2026 날씨 연감
const WDS=fs.existsSync(path.join(S,'words.mjs'))?await import('./src/words.mjs'):null; // 날씨 단어 사전
const PVB=fs.existsSync(path.join(S,'proverbs.mjs'))?await import('./src/proverbs.mjs'):null; // 나라별 날씨 속담
const BFL=fs.existsSync(path.join(S,'butterfly.mjs'))?await import('./src/butterfly.mjs'):null; // 날씨 나비효과
const SND=fs.existsSync(path.join(S,'sound.mjs'))?await import('./src/sound.mjs'):null; // 날씨 소리 듣기 · 루프 스튜디오
const LRN=fs.existsSync(path.join(S,'learn.mjs'))?await import('./src/learn.mjs'):null; // 날씨 배움터: 유아 · 초등 · 청소년
const SHR=fs.existsSync(path.join(S,'share.js')); // 공유 창
const QZ=fs.existsSync(path.join(S,'quiz.mjs'))?await import('./src/quiz.mjs'):null; // 오늘의 날씨 세 문제
const WND=fs.existsSync(path.join(S,'winds.mjs'))?await import('./src/winds.mjs'):null; // 바람 이름 지도
const GNL=fs.existsSync(path.join(S,'lineage.mjs'))?await import('./src/lineage.mjs'):null; // 기상과학 계보도
const QTS=fs.existsSync(path.join(S,'quotes.mjs'))?await import('./src/quotes.mjs'):null; // 옛사람의 날씨 명언
const CHAP={...(LIVE&&{live:'#now'}),...(EXT&&{extremes:'#best'})};
export const CONFIG={site:'https://weatherwiki.vercel.app',contact:'',verify:{google:'',naver:''}}; // contact: 정정 요청 받을 주소. verify: 검색 도구가 주는 소유 확인 값. 비우면 나오지 않는다
const {site,contact}=CONFIG,L=s=>(CHAP[s]?'records':s)+(HTML?'.html':'')+(CHAP[s]||''),HOME=HTML?'index.html':'./';
const fail=m=>{console.error('빌드 멈춤: '+m);process.exit(1)};
// ── 점검
const docs=await load();if(process.exitCode)fail('읽지 못한 문서가 있음');
for(const s of ODDDOCS){const d=docs.get(s);if(d&&!d.tags.includes(ODD))d.tags=[...d.tags,ODD]}
// 태그로 저절로 모이는 장르. 글이 열 편이 안 되면 장르 칸을 만들지 않는다
const NOTASTE=['bleeding-polenta-1819','buffalo-christmas-2022','thunder-milk','pot-in-pot-1995','coolgardie-safe-1890s','hot-tea-heat']; // 음식 태그가 있지만 맛 이야기는 아닌 글
for(const[k,...t]of[['odd',ODD],['crime','범죄','범죄와 재판'],['love','사랑'],['really','정말일까'],['discovery','발명과 발견'],['future','앞으로의 날씨'],['home','집과 옷'],['whatif','만약에 날씨'],['taste','음식','포도주','술','김장','곶감','커피'],['joseon','조선의 이상한 하늘']]){const l=[...docs.values()].filter(d=>d.tags.some(x=>t.includes(x))&&!(k==='taste'&&NOTASTE.includes(d.slug)));if(l.length<10&&k!=='odd'){if(k!=='discovery')delete GENRES[k];continue}if(k==='discovery')GENRES[k]=t[0];for(const d of l)if(!d.genre.includes(k)){d.own=d.own||d.genre;d.genre=[...d.genre,k]}} // own: 글에 적힌 장르(check.mjs 는 이것만 센다)
const imgOk=d=>['-1600.webp','-800.webp','-og.jpg'].every(f=>fs.existsSync(path.join(S,'img',d.img+f)));
for(const d of[...docs.values()]){const{e}=lint(d,docs,!DRAFT);if(!imgOk(d))e.push('그림 없음 '+d.img);if(!e.length)continue;if(DRAFT){docs.delete(d.slug);console.warn('뺌',d.slug,e.join(' / '))}else fail(d.slug+': '+e.join(' / '))}
// ── 갈래(src/taxonomy.mjs): 점검이 끝난 뒤 글마다 큰 갈래(cat)와 하위 소재(topic)를 새로 붙인다. 글 파일에 적힌 cat 은 점검과 기상 · 실외 · 실내 나눔에만 쓴다
const TE=Object.entries(TOPICS),CATS=Object.fromEntries(TE.map(([k,v])=>[k,v.n])),CATNOTE=Object.fromEntries(TE.map(([k,v])=>[k,v.t])),CATICO=Object.fromEntries(TE.map(([k,v])=>[k,v.i])),TNAME=Object.fromEntries(TE.flatMap(([k,v])=>Object.entries(v.s).map(([a,b])=>[k+'.'+a,b])));
for(const d of docs.values()){d.space=spaceOf(d);const[t,guess]=topicOf(d,{work:d.work||WORKOF[d.slug]||(d.tags.includes('노래')?'song':d.tags.includes('게임')?'game':''),sub:subOf(d)});if(guess)console.warn('살필 것: 갈래를 태그로 어림함. 글에 topic 을 적거나 taxonomy.mjs 에 더하기',d.slug,t);d.topic=t;d.cat=t.split('.')[0]}
const ko=new Intl.Collator('ko'),ALL=[...docs.values()].sort((a,b)=>ko.compare(a.title,b.title)),has=s=>docs.has(s);
for(const[k,list]of Object.entries({WORLD,KOREA}))for(const r of list)if(!has(r.slug)&&!DRAFT)fail(`${k} 기록표의 문서 없음 ${r.slug}`);
// 기록표의 값은 그 문서의 큰 숫자와 같아야 한다(문서만 고치고 표를 잊는 일을 막는다)
const num=s=>(String(s).replace(/,/g,'').match(/\d+(\.\d+)?/)||[''])[0];
for(const r of[...WORLD,...KOREA]){const d=docs.get(r.slug);if(d&&!r.alt&&num(r.v)!==num(d.key[0]))fail(`기록표 ${r.what} ${r.v} ≠ 문서 ${r.slug} ${d.key.join('')}`)}
// ── 본문과 연결
const auto=autoList(docs),R={};for(const d of ALL){R[d.slug]=render(d,{docs,href:L,auto});if(R[d.slug].errs.length&&!DRAFT)fail(d.slug+': '+R[d.slug].errs.join(' / '))}
const back=Object.fromEntries(ALL.map(d=>[d.slug,ALL.filter(x=>x!==d&&(R[x.slug].links.has(d.slug)||x.tail[1]===d.slug))]));
if(!DRAFT)for(const d of ALL)if(!back[d.slug].length)console.warn('살필 것: 이 문서를 가리키는 문서가 없음',d.slug);
const near=d=>{const sc=x=>(R[d.slug].links.has(x.slug)?3:0)+(R[x.slug].links.has(d.slug)?2:0)+x.tags.filter(t=>d.tags.includes(t)).length*2+x.genre.filter(g=>d.genre.includes(g)).length+(x.cat===d.cat?1:0)+(x.topic===d.topic?1:0)+(x.region===d.region?1:0);return ALL.filter(x=>x!==d&&x.slug!==d.tail[1]).map(x=>[sc(x),x]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1])};
// ── 날짜
// 「오늘, 그날의 날씨」가 있으면 날짜를 확인한 사건만(thatday.mjs 의 events) 달력과 첫 화면에도 똑같이 쓴다
const yk=(y,none='')=>!y?none:y<0?'기원전 '+-y:y;
const days=THAT?THAT.events(docs).out.map(e=>({m:+e.md.slice(0,2),d:+e.md.slice(3),y:e.y,t:e.t,s:e.s,o:e.soft})):ALL.flatMap(d=>d.days.map(([md,y,t])=>{const[m,dd]=md.split('-').map(Number);return{m,d:dd,y,t,s:d.slug}})).sort((a,b)=>a.m-b.m||a.d-b.d||(a.y||0)-(b.y||0));
// ── 조각
const sv=(p,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I={bm:sv('<path d="M6.5 4h11v16l-5.5-4-5.5 4z"/>','bm'),
 left:sv('<path d="M14.5 6l-6 6 6 6"/>'),right:sv('<path d="M9.5 6l6 6-6 6"/>'),
 q:sv('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>'),link:sv('<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>'),
 dice:sv('<path d="M3.500 7h3.500c5 0 5 10 10 10h3.500M3.500 17h3.500c1.700 0 2.800-1.200 3.700-2.700M13.300 9.700C14.200 8.200 15.300 7 17 7h3.500M18 4.500 20.500 7 18 9.500M18 14.500l2.500 2.500-2.500 2.500"/>'),x:sv('<path d="M6 6l12 12M18 6L6 18"/>')};
const json=o=>JSON.stringify(o).replace(/</g,'\\u003c');
const pic=(d,sizes,eager)=>`<img src="img/${d.img}-1600.webp" srcset="img/${d.img}-800.webp 800w, img/${d.img}-1600.webp 1600w" sizes="${sizes}" width="1600" height="1200" alt="${esc(d.alt)}"${eager?' fetchpriority="high"':' loading="lazy" decoding="async"'}>`;
const n=x=>x.toLocaleString('ko-KR'),docsUrl=q=>L('docs')+'?'+q;
const kindH=d=>`<span class="g0">${GENRES[d.genre[0]]}</span> · ${CATS[d.cat]} · ${REGIONS[d.region]}`,HUE=['sky','mint','steel','teal'];
const kind=d=>`${GENRES[d.genre[0]]} · ${CATS[d.cat]} · ${REGIONS[d.region]}`;
// 읽는 시간: 앞글과 본문의 글자 수(빈칸 빼고)를 1분에 500자로 나눈다
const chars=d=>(d.lead+R[d.slug].plain).replace(/\s/g,'').length,mins=d=>Math.max(1,Math.round(chars(d)/500));
const card=(d,i)=>`<article class="it" data-s="${d.slug}"><span class="pic">${pic(d,'(max-width:640px) 50vw, 380px')}</span><div class="k"><span>${kindH(d)}</span> <span>${mins(d)}분 읽기</span></div><h3><a href="${L(d.slug)}">${esc(d.title)}</a></h3><p>${esc(d.hook)}</p><button class="sv" type="button" data-save="${d.slug}" aria-pressed="false" aria-label="${esc(d.title)} 저장">${I.bm}</button></article>`;
// 서비스 이름: 이름 자리(로고 · 탭 제목 · 공유 · 아래쪽)에는 한글과 영문을 함께, 글 문장 속에서는 「날씨위키」만 쓴다
const NAME='날씨위키 Weather WIKI';
// 목록과 도구 쪽이 바뀐 날: 가장 늦게 확인한 문서의 날짜
const NEWEST=ALL.reduce((a,d)=>d.checked>a?d.checked:a,CHECKED);
const DEBATE=fs.existsSync(path.join(S,'debate.mjs'))?await import('./src/debate.mjs'):null; // 날씨 토론
const DO=['quiz','learn','learn-play','learn-exp','learn-data','learn-ask','learn-teach','sounds','loop-studio','forecaster','weather-cube','make-a-planet','detective','fakes','museum','butterfly','forecast-2100','trial','debate','other-worlds','other-bodies','that-day','sky-elevator','space-day','where','lab','birthday-typhoon']; // 메뉴에서 「체험」에 드는 쪽
const SIMU=m=>(HTML?'sim/index.html':'sim')+(m?'?m='+m:'');
// 카카오톡 전용 창의 열쇠(JavaScript 키). 환경 변수에 있을 때만 머리에 넣고, 저장소에는 적지 않는다
const KAKAO=/^[0-9a-zA-Z]{20,}$/.test(process.env.KAKAO_JS_KEY||'')?`<meta name="kakao-key" content="${process.env.KAKAO_JS_KEY}">\n`:'';
function page({title,desc,url,og,body,here,ld,home,md,cls='',js='',no}){
title=title.replace(/(^| \| )날씨위키$/,'$1'+NAME);if(title.indexOf(NAME)<0)title+=' | '+NAME;desc=brief(desc);og=ogOf(url,og);ld=graph({ld,url,title,desc,og,home,no,site,checked:NEWEST});
return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
${KAKAO}<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${site}/${url}">
<meta name="robots" content="${no?'noindex':'max-image-preview:large'}">
${HTML?'':(home?verify(CONFIG.verify):'')+`<link rel="alternate" type="application/rss+xml" title="${NAME}" href="${site}/rss.xml">\n`}${md&&!HTML?`<link rel="alternate" type="text/markdown" href="${site}/${url}.md">\n`:''}<meta property="og:type" content="${home?'website':'article'}"><meta property="og:site_name" content="${NAME}"><meta property="og:locale" content="ko_KR">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${site}/${url}"><meta property="og:image" content="${site}/img/${og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#c6deef" media="(prefers-color-scheme:light)"><meta name="theme-color" content="#1d3446" media="(prefers-color-scheme:dark)">
<link rel="icon" href="icon.svg" type="image/svg+xml">${HTML?'':'<link rel="icon" href="icon.png" type="image/png" sizes="512x512"><link rel="apple-touch-icon" href="icon.png">'}
<script>(function(r,t,p,b){r.classList.add('js');try{t=localStorage.getItem('ww-theme');p=localStorage.getItem('ww-paper');b=localStorage.getItem('ww-bg')}catch(e){}if(!t&&matchMedia('(update:slow),(monochrome)').matches)p='ink';if(p==='sepia'||p==='teal'||p==='ink'){r.dataset.paper=p;t='light'}if(t==='dark'||t==='light')r.dataset.theme=t;if(b==='mix'||b==='flat'||b==='paper'||b==='white')r.dataset.bg=b;${cls==='dp'?`try{if(localStorage.getItem('ww-op')&&p!=='ink'&&!location.hash&&!matchMedia('(prefers-reduced-motion:reduce)').matches)r.classList.add('op')}catch(e){}`:''}})(document.documentElement)</script>
<link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="style.css">${home&&LIVE?'<link rel="stylesheet" href="live.css">':''}${HTML?`<link rel="stylesheet" href="fonts-h.css" media="print" onload="this.media='all'">`:''}
${ld?`<script type="application/ld+json">${json(ld)}</script>\n`:''}${HTML?'':COUNT}</head>
<body class="${cls}" data-here="${here||''}">
<a class="skip" href="#main">본문으로 가기</a>
<header class="top"><div class="wrap"><a class="logo" href="${HOME}">날씨위키<span lang="en">Weather WIKI</span></a>
<nav aria-label="주 메뉴"><a href="${L('topics')}"${here==='topics'?' aria-current="page"':''}>${ico('grid')}갈래</a><a class="w" href="${HOME}#map">${ico('pin')}지도</a><a href="${L('records')}"${here==='records'?' aria-current="page"':''}>${ico('medal')}기록</a><a href="${L('calendar')}"${here==='calendar'?' aria-current="page"':''}>${ico('cal')}달력</a><a href="${L('game')}"${here==='game'?' aria-current="page"':''}>${ico('bars')}예측</a><a href="${HOME}#do"${DO.includes(url)?' aria-current="page"':''}>${ico('quake')}체험</a><a href="${L('memory')}"${here==='memory'?' aria-current="page"':''}>${ico('talk')}기억</a><a class="nm" href="${L('docs')}"${here==='docs'?' aria-current="page"':''}>${ico('doc')}문서</a><a href="${L('my')}"${here==='my'?' aria-current="page"':''}>${ico('me')}나</a></nav>
<a class="ib rd" href="${L('docs')}" data-random title="랜덤 읽기">${I.dice}<span>랜덤 읽기</span></a><a class="ib" href="${L('docs')}" data-find aria-label="문서 찾기">${I.q}</a>${gear}<a class="ib mnb" href="${L('topics')}" data-menu aria-label="메뉴"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></a></div></header>
${panel(cls==='dp'?here:'',I,L('my'))}
<main id="main">${body}</main>
<footer><div class="wrap"><p class="fn0">날씨위키 <span lang="en">Weather WIKI</span></p><p><a href="${L('ask')}">자주 묻는 것</a> · <a href="${L('about')}">만드는 방법</a> · <a href="${L('numbers')}">숫자로 보는 날씨위키</a>${contact?` · <a href="mailto:${esc(contact)}">정정 요청</a>`:''}</p></div></footer>
<dialog class="find" aria-label="문서 찾기"><div class="fq">${I.q}<input type="search" placeholder="낱말이나 초성으로 찾기" autocomplete="off" aria-label="찾을 말"><button class="ib" type="button" data-close aria-label="닫기">${I.x}</button></div><div class="fr" aria-live="polite"></div></dialog>
<div class="pop" hidden></div>
<div class="toast" role="status" aria-live="polite"></div>
<script src="data.js"></script><script src="app.js"></script>${SHR?'<script src="share.js"></script>':''}${js}
</body>
</html>
`}
// ── 재난 체험(src/sim)으로 잇는 자리: 메뉴, 첫 화면 머리 바로 아래, 재난과 맞는 문서의 머리 바로 아래
const SIMOF={typhoon:['태풍','typhoon-hinnamnor-2022','typhoon-maemi-2003','typhoon-sarah-1959','typhoon-tip-1979','typhoon-names','rusa-gangneung-870mm','bhola-1970','katrina-2005','kamikaze','conrad-typhoon','orbital-typhoon','typhoon-cobra-1944','mahina-1899','hurricane-hunters-1943'],tornado:['토네이도','tri-state-tornado-1925','oz-tornado','fujita','twister-1996','twisters-2024'],flood:['홍수','great-flood-1925','hourly-rain-record','parasite-rain','mawsynram','daehongsu-2025','cheonggyecheon-1760','reunion-rain'],tsunami:['쓰나미','krakatoa-1883'],cold:['한파','yangpyeong-coldest-day','vostok-1983','napoleon-1812','to-build-a-fire','great-frost-1709','oymyakon'],heat:['폭염','summer-1994','yangsan-hottest-day','death-valley-1913','el-azizia-1922','marble-bar-1923'],dust:['황사','black-sunday-1935','martian-storm','mad-max-sandstorm','dune-arrakis','hwangsa'],lightning:['번개','megaflash','catatumbo','roy-sullivan','franklin-kite-1752'],fog:['짙은 안개','mujin-fog','great-smog-1952'],wildfire:['산불','yangganjipung'],snow:['폭설','blizzard-1888']};
const simOf=slug=>Object.entries(SIMOF).find(([,l])=>l.indexOf(slug)>0);
const simLine=d=>{const m=simOf(d.slug);if(!m)return'';const t=m[1][0],c=t.charCodeAt(t.length-1),j=(c-0xac00)%28?'을':'를';return`<div class="wrap siml"><a href="${SIMU(m[0])}"><img src="img/sim-800.webp" width="800" height="360" alt="" decoding="async"><span class="st"><b>${t}${j} 직접 일으켜 보기</b><small>바닷가 도시에서 무엇이 버티고 무엇이 무너지는지 봅니다</small></span><span class="sg">${ico('quake')}체험하기</span></a></div>`};
// ── 지도: 가까운 글은 숫자 하나로 묶는다. 점을 밀어 떼어 놓으면 글이 늘수록 제자리를 벗어난다
function gather(p,min){const c=p.map(q=>({x:q.x,y:q.y,l:[q]}));for(;;){let m=min,a=-1,b;for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++){const L=Math.hypot(c[i].x-c[j].x,c[i].y-c[j].y);if(L<m){m=L;a=i;b=j}}if(a<0)break;const A=c[a],B=c[b],n=A.l.length,k=B.l.length;A.x=(A.x*n+B.x*k)/(n+k);A.y=(A.y*n+B.y*k)/(n+k);A.l.push(...B.l);c.splice(b,1)}
 // 묶음은 가운데와 가장 가까운 글의 자리에 놓는다(한가운데는 바다일 수 있다)
 return c.map(g=>{const o=g.l.reduce((p,q)=>Math.hypot(q.x-g.x,q.y-g.y)<Math.hypot(p.x-g.x,p.y-g.y)?q:p);return{d:o.d,x:o.x,y:o.y,l:g.l.map(q=>q.d)}})}
const geoD=ALL.filter(d=>d.geo),krD=geoD.filter(d=>inKr(...d.geo)),wdD=geoD.filter(d=>!inKr(...d.geo));
// 이름표: 점의 오른쪽, 왼쪽, 위, 아래 순으로 빈자리를 찾고 없으면 붙이지 않는다(점을 가리키면 이름이 나온다)
function label(p,px,w,h,ob=[]){const f=13/px,H2=f*.75,box=[...ob,...p.map(q=>[q.x-9,q.y-9,q.x+9,q.y+9])];for(const q of[...p].sort((a,b)=>a.d.title.length-b.d.title.length)){const L=[...q.d.title].reduce((n,c)=>n+(/[가-힣]/.test(c)?.9:c===' '?.26:.58),0)*f+2,o={r:[q.x+10,q.y-H2,q.x+12+L,q.y+H2],l:[q.x-12-L,q.y-H2,q.x-10,q.y+H2],t:[q.x-L/2,q.y-10-H2*2,q.x+L/2,q.y-9.5],b:[q.x-L/2,q.y+9.5,q.x+L/2,q.y+10+H2*2]};
  for(const k in o){const b=o[k];if(b[0]<4||b[1]<4||b[2]>w-4||b[3]>h-4||box.some(c=>b[0]<c[2]&&b[2]>c[0]&&b[1]<c[3]&&b[3]>c[1]&&!(c[0]===q.x-9&&c[1]===q.y-9)))continue;q.lb=k;box.push(b);break}}return p}
const most=l=>{const n={};for(const d of l)n[d.region]=(n[d.region]||0)+1;return Object.keys(n).sort((a,b)=>n[b]-n[a])[0]};
const pin=(q,w,h)=>q.l.length>1?`<a class="pin cl" href="${docsUrl('r='+most(q.l))}" data-m="${q.l.map(d=>d.slug).join(' ')}" aria-label="${REGIONS[most(q.l)]} 이야기 ${q.l.length}편 펼치기" style="left:${(q.x/w*100).toFixed(2)}%;top:${(q.y/h*100).toFixed(2)}%;--s:${Math.round(19+Math.min(15,Math.sqrt(q.l.length)*3))}px">${q.l.length}</a>`:`<a class="pin c-${q.d.cat}${q.lb?' lb '+q.lb:''}" href="${L(q.d.slug)}" data-d="${q.d.slug}" style="left:${(q.x/w*100).toFixed(2)}%;top:${(q.y/h*100).toFixed(2)}%"><span>${esc(q.d.title)}</span></a>`;
const wp=gather(wdD.map(d=>{const[x,y]=project(...d.geo);return{d,x,y}}),21),kp=gather(krD.map(d=>{const[x,y]=projectKr(...d.geo);return{d,x,y}}),27);
const[kx,ky]=project(36.3,127.8),[ux,uy]=projectKr(37.5,130.87),[dx,dy]=projectKr(37.24,131.87);
const VT=8,VB=516;
const one=p=>p.filter(q=>q.l.length<2),box=p=>p.filter(q=>q.l.length>1).map(q=>[q.x-15,q.y-15,q.x+15,q.y+15]);label(one(wp),1.2,MW,VB,[[kx-16,ky-16,kx+16,ky+16],...box(wp)]);label(one(kp),1.18,KW,KH,box(kp));
// 땅 그림은 tools/make-map.py 가 만든 유리판(밝은 화면 · 어두운 화면). 점 자리와 같은 좌표라 크기만 맞춰 얹는다
const land=(k,w,h)=>['','-d'].map(s=>`<img class="ld${s}" src="img/map-${k}${s}.webp" width="${w}" height="${h}" alt="" loading="lazy" decoding="async">`).join('');
const mapWorld=`<div class="mw"><div class="mp" style="aspect-ratio:${MW}/${VB-VT}">${land('world',2160,1097)}${wp.map(q=>pin({...q,y:q.y-VT},MW,VB-VT)).join('')}<a class="pin many" href="#krmap" style="left:${(kx/MW*100).toFixed(2)}%;top:${((ky-VT)/(VB-VT)*100).toFixed(2)}%" aria-label="한국 문서 ${krD.length}개, 아래 한국 지도로 가기">${krD.length}</a></div></div><div class="mls" hidden></div>`;
const mapKr=`<div class="mk" id="krmap"><div class="mp" style="aspect-ratio:${KW}/${KH}">${land('kr',1120,1047)}${kp.map(q=>pin(q,KW,KH)).join('')}</div></div>`;
// ── 트리맵: 글 수만큼 칸이 커진다. 넓은 화면과 좁은 화면의 자리를 따로 셈해 둔다. 칸에 다 못 들어가는 제목은 app.js 가 통째로 감춘다
function squarify(l,W,H){const T=l.reduce((n,x)=>n+x.v,0),out=[];let x=0,y=0,w=W,h=H,rest=l.map(o=>({o,a:o.v/T*W*H}));
  while(rest.length){const s=Math.min(w,h);let row=[],worst=Infinity;for(let n=1;n<=rest.length;n++){const r=rest.slice(0,n),A=r.reduce((m,q)=>m+q.a,0),t=A/s,wr=Math.max(...r.map(q=>Math.max(t*t/q.a,q.a/(t*t))));if(wr>worst)break;worst=wr;row=r}
    const A=row.reduce((m,q)=>m+q.a,0),t=A/s;let k=0;for(const q of row){const e=q.a/t;out.push([q.o,...(w>=h?[x,y+k,t,e]:[x+k,y,e,t])]);k+=e}if(w>=h){x+=t;w-=t}else{y+=t;h-=t}rest=rest.slice(row.length)}return out}
function treemap(l,[W,H],[w,h],name){l=l.filter(x=>x.d.length).map(x=>({...x,v:x.d.length+2.5})).sort((a,b)=>b.v-a.v);const fit=(w,h)=>[.86,.9,.94,1,1.06,1.12,1.18].map(k=>Math.round(h*k)).map(k=>[k,Math.min(...squarify(l,w,k).map(q=>Math.min(q[3],q[4]*1.4)))]).sort((a,b)=>b[1]-a[1])[0][0];H=fit(W,H);h=fit(w,h);/* 가장 작은 칸이 제일 넉넉한 높이를 고른다 */const pc=(v,t)=>+(v/t*100).toFixed(2),N=new Map(squarify(l,w,h).map(q=>[q[0],q])),mx=l[0].d.length;
  return`<ul class="tm0" style="--th:${H}px;--tn:${h}px" aria-label="${name}">${squarify(l,W,H).map(([o,x,y,a,b],i)=>{const n=N.get(o);return`<li class="h-${HUE[i%4]}${b<84?' lo':''}${n[4]<84?' nlo':''}" style="--x:${pc(x,W)}%;--y:${pc(y,H)}%;--w:${pc(a,W)}%;--h:${pc(b,H)}%;--nx:${pc(n[1],w)}%;--ny:${pc(n[2],h)}%;--nw:${pc(n[3],w)}%;--nh:${pc(n[4],h)}%;--t:${Math.round(10+o.d.length/mx*26)}%"><div><h3><a href="${o.h}">${o.i?ico(o.i):''}<span>${o.t}</span> <small>${o.d.length}</small></a></h3>${o.n?`<p>${esc(o.n)}</p>`:''}<ul>${o.d.slice(0,24).map(d=>`<li><a href="${L(d.slug)}">${esc(d.title)}</a></li>`).join('')}</ul></div></li>`}).join('')}</ul>`}
const byRegion=treemap(Object.entries(REGIONS).map(([k,v])=>({t:v,h:docsUrl('r='+k),d:ALL.filter(d=>d.region===k)})),[640,448],[350,640],'지역별 문서'),byCat=treemap(Object.entries(CATS).map(([k,v])=>({t:v,i:CATICO[k],n:CATNOTE[k],h:docsUrl('c='+k),d:ALL.filter(d=>d.cat===k)})),[1120,640],[350,1240],'갈래별 문서');
// ── 갈래 표: 갈래 쪽은 트리맵 대신 제목 · 소제목 · 주제 세 칸의 표로 보여 준다(12/28 14:59 서우). 넓은 화면은 열두 편, 휴대폰은 여섯 편까지 적고 나머지는 숫자로 잇는다
const cap=(o,h2)=>`<th scope="row"><a href="${o.h}">${o.i?ico(o.i):''}<span>${o.t}</span></a>${o.d?`<small>${o.d.length}편</small>`:''}</th>`+(h2?`<td class="cn">${esc(o.n||'')}</td>`:'');
function catTable(l,name,more=''){l=l.filter(x=>x.d.length).sort((a,b)=>b.d.length-a.d.length);l=l.map(x=>({...x,n:x.n||CATNOTE[Object.keys(CATS).find(k=>CATS[k]===x.t)]}));const h2=l.some(x=>x.n);
  return`<table class="ct${h2?'':' c2'}"><caption>${name}</caption><thead><tr><th scope="col">제목</th>${h2?'<th scope="col">소제목</th>':''}<th scope="col">주제</th></tr></thead><tbody>${l.map(o=>`<tr>${cap(o,h2)}<td><ul>${o.d.slice(0,12).map(d=>`<li><a href="${L(d.slug)}">${esc(d.title)}</a></li>`).join('')}</ul>${o.d.length>6?`<a class="cm${o.d.length>12?'':' cs'}" href="${o.h}">${o.t} ${o.d.length}편 모두 보기</a>`:''}</td></tr>`).join('')}${more}</tbody></table>`}
// ── 색인 표: 셋째 칸에 글 이름 대신 하위 소재와 편수를 적는다. 누르면 그 줄 바로 아래에 글이 펼쳐진다(app.js). 자바스크립트가 없으면 모든 문서 쪽으로 간다
const subName=d=>SUBS[subOf(d)][0],placeName=d=>['kr','world','polar'].includes(d.region)?subName(d):nationOf(d);
function idxTable(l,name,h1,g,more=''){const h2=l.some(x=>x.n);
  return`<table class="ct ix${h2?'':' c2'}"><caption>${name}</caption><thead><tr><th scope="col">${h1}</th>${h2?'<th scope="col">어떤 이야기인가</th>':''}<th scope="col">${l[0].hs||'하위 소재'}</th></tr></thead><tbody>${(l[0].o?l:l.filter(x=>x.d.length).sort((a,b)=>b.d.length-a.d.length)).map(o=>{const G={};for(const d of o.d)(G[g(d,o)]??=[]).push(d);
    let e=Object.entries(G).sort((a,b)=>o.o?o.o.indexOf(a[0])-o.o.indexOf(b[0]):b[1].length-a[1].length);const few=o.fold?e.filter(x=>x[1].length<2||!x[0]):[];if(few.length>2)e=e.filter(x=>!few.includes(x)).concat([['그 밖의 곳',few.flatMap(x=>x[1])]]);
    return`<tr data-t="${o.t}">${cap(o,h2)}<td><ul>${e.map(([k,v])=>`<li><a href="${o.u?o.u(v[0]):o.h+(k==='그 밖의 곳'?'':'&amp;t='+encodeURIComponent(k))}" data-m="${v.map(d=>d.slug).join(' ')}"><span>${k}</span> <small>${v.length}</small></a></li>`).join('')}</ul>${o.p||''}</td></tr>`}).join('')}${more}</tbody></table>`}
const NOTE={storm:'이름이 붙은 바람과 바다의 회오리',twist:'땅에 닿은 회오리와 갑자기 내리꽂힌 바람',bolt:'하늘에서 떨어진 불과 얼음',rain:'한 방울의 모양부터 도시를 삼킨 물까지',snow:'결정 하나부터 도시를 멈춘 폭설까지',cold:'얼마나 추우면 무슨 일이 생기나',hot:'가장 뜨거웠던 날과 말라 버린 땅',wind:'배와 다리와 풍선을 움직인 바람',cloud:'앞이 안 보이던 날과 구름의 이름',light:'무지개와 오로라, 하늘이 부린 눈속임',sea:'파도와 해류와 바다에서 길 잃은 사람들',dust:'모래와 재가 해를 가린 날',air:'집과 굴과 공장 안의 공기',space:'다른 별의 비와 태양이 보낸 바람',life:'날씨에 휘말린 동물과 꽃',watch:'재고 맞히고 틀린 사람들'};
// 갈래 칸 아래에 같은 높이로 놓는 새 쪽 칸. 쪽을 만드는 파일이 있을 때만 나온다: [파일, 주소, 아이콘, 이름, 한 줄]
const LIFE=[['indoor','indoor','house','기상 · 실외 · 실내','하늘의 일, 바깥에서 겪은 날씨, 방 안의 공기로 나누어 봅니다.'],['almanac2026','almanac-2026','cal','2026 날씨 연감','추웠던 1월부터 겨울 장마의 12월까지, 지난 한 해 하늘이 한 일을 달마다 적었습니다.'],['industry','industry','gauge','날씨로 일하는 산업','바람이 몇 m면 크레인이 멈추고, 몇 도면 일을 쉴까요.'],['laws','laws','scale','날씨 법령','몇 도면 일을 멈추고 교실은 몇 도여야 하는지 찾아봅니다.'],['money','money','bars','날씨와 돈','추위를 사고팔고, 기후 위험을 적어 내고, 탄소에 값을 매깁니다.'],['instruments','instruments','loupe','날씨를 재는 기구','땅속부터 우주까지, 무엇으로 어디에 놓고 재는지 봅니다.'],['live','records','medal','라이브 날씨와 기록','오늘 친 번개를 지금 세어 보고, 가장 크고 별난 날씨 기록과 견줍니다.'],['orbit','space-day','cal','우주에서 본 그날','날짜를 고르면 그날 위성이 찍은 지구와 한반도의 사진이 나옵니다.'],['where','where','pin','여기가 어디게','날씨 단서만 보고 어느 도시인지 맞힙니다. 하루에 한 문제입니다.'],['words','words','dict','날씨 단어 사전','는개와 소소리바람부터 강수 확률까지, 낱말의 뜻을 초성으로 찾습니다.'],['winds','winds','wind','바람 이름 지도','미스트랄, 시로코, 양간지풍. 이름난 바람 72가지가 부는 쪽과 달을 지도에서 봅니다.'],['lineage','lineage','kin','기상과학 계보도','갈릴레이에서 기후 모형까지, 날씨를 밝힌 사람이 누구에게서 누구로 이어졌는지 따라갑니다.'],['proverbs','proverbs','quote','나라별 날씨 속담','47곳에 전하는 말 118개. 지도에서 나라를 골라 정말 맞는지도 봅니다.'],['quotes','quotes','said','옛사람의 날씨 명언','공자의 소나무, 부처의 지붕. 쉰다섯 사람이 날씨를 두고 남긴 말 일흔일곱 마디와, 이름이 잘못 붙은 말.'],['emoji','emoji','spark','날씨 이모티콘','해와 비와 눈을 젤리처럼 빚은 그림. 하나씩 받아 씁니다.'],['companies','companies','list','세계의 날씨기업','날씨를 재고, 내다보고, 위험을 떠안는 회사와 블록체인 쪽.']].filter(x=>fs.existsSync(path.join(S,x[0]+'.mjs')));
const LIFE1=LIFE.filter(x=>!['orbit','where','live'].includes(x[0])); // 첫 화면에서는 바로 아래 「직접 해 보는 날씨」에 있는 둘과 맨 위에 있는 라이브를 빼고 놓는다
const life=LIFE1.length?`<ul class="tm0 lf">${LIFE1.map(([,u,i,t,n],k)=>`<li class="h-${HUE[(k+1)%4]}"><div><h3><a href="${L(u)}">${ico(i)}<span>${t}</span></a></h3><p>${n}</p></div></li>`).join('')}</ul>`:'';
// ── 태그 지도(문서 쪽의 「태그」 보기와 달력)
const tagMap=`<div class="tg0" role="group" aria-label="태그 지도">${tagmap(ALL).map((g,i)=>`<section class="h-${HUE[i%4]}"><h3>${ico(g.i)}${g.t}</h3><p>${g.l.map(q=>`<a href="${docsUrl('t='+encodeURIComponent(q.t))}" data-t="${esc(q.t)}" data-n="${q.near.join(' ')}" style="--f:${q.f}px">${esc(q.t)}<small>${q.n}</small></a>`).join('')}</p></section>`).join('')}</div>`;
const workOf=d=>d.work||WORKOF[d.slug]||(d.tags.includes('노래')?'song':d.tags.includes('게임')?'game':''),byWork=k=>ALL.filter(d=>workOf(d)===k),WCOVER={drama:'first-snow',film:'singin-in-the-rain',novel:'sonagi',poem:'yun-dongju-snow-map',song:'singin-in-the-rain',game:'simcity-hugo-1989'};
// ── 장르 책장: 장르마다 표지 그림 하나(앞에 적은 문서부터 있는 것을 쓴다)
const COVER={really:['swallow-low','lightning-twice'],odd:['sailing-stones','fish-rain'],mystery:['bermuda-triangle','sailing-stones'],wonder:['brocken-spectre','aurora'],horror:['ball-lightning','krakatoa-1883'],suspense:['parasite-rain','d-day-forecast'],tragedy:['bhola-1970'],war:['kamikaze'],adventure:['tempest-1609','vostok-1983'],people:['wilson-bentley'],discovery:['cyanometer-1789','butterfly-effect','barometer'],folk:['thames-frost-fair'],whatif:['no-moon','one-year-no-rain'],taste:['roquefort-fleurines','ice-wine']};
const byGenre=g=>ALL.filter(d=>d.genre.includes(g));
// 장르 칸: 여섯 줄 격자. 첫 칸은 두 줄 두 칸, 아홉째 뒤는 줄마다 고르게 나눠 남는 자리가 없게 칸을 넓힌다(장르가 늘어도 저절로 맞음). gx = 좁은 칸과 한 줄에 선 넓은 칸
// GHIDE: 갈래의 하위 소재와 같은 장르. 여기에 적으면 장르 칸과 단추에서만 빠지고, 글에 달린 장르 이름과 주소(docs?g=)는 그대로다(1/2 13:51 서우: 겹치는 아홉 칸 빼기)
const GHIDE=['really','discovery','crime','love','future','home','whatif','taste','joseon'];
const GK=Object.keys(GENRES).filter(k=>byGenre(k).length&&!GHIDE.includes(k)),gw=k=>{let i=GK.indexOf(k)-9,n=GK.length-9;if(k==='odd')return' od';if(GK.length===10)return i<-4?'':' gw w2';/* 열 칸이면 하나가 혼자 남으니 넷 · 둘 · 셋으로 세운다 */if(i<0)return'';for(let r=Math.ceil(n/6);r;r--){const c=Math.ceil(n/r);if(i<c){const w=Math.floor(6/c)+(i<6%c?1:0);return w>1?` gw w${w}`+(6%c?' gx':''):''}i-=c;n-=c}};
const shelf=`<section class="blk shelf" id="genre"><div class="wrap"><div class="head"><h2 class="hi">${ico('book')}장르로 고르기</h2><p>같은 날씨도 어떤 날은 추리물이고 어떤 날은 비극입니다.</p></div><div class="gs">${Object.entries(GENRES).filter(([k])=>GK.includes(k)).map(([k,v])=>{const l=byGenre(k);const c=docs.get((COVER[k]||[]).find(s=>docs.has(s)))||l[0];return`<a class="gc${gw(k)}" href="${docsUrl('g='+k)}"><span class="pic">${pic(c,k==='odd'?'(max-width:640px) 92vw, 460px':'(max-width:640px) 44vw, 220px')}<span class="gk"><b${v.length>6?' class="ln"':''}>${ico(GENREICO[k])}${v}<small>${l.length}편</small></b></span></span><span class="gn">${esc(GENRENOTE[k])}</span></a>`}).join('')}</div>
<div class="wks"><h3 class="hi">${ico('film')}작품에서 찾기</h3><div class="gs wk">${Object.entries(WORKS).map(([k,v])=>{const l=byWork(k);if(!l.length)return'';return`<a class="gc" href="${docsUrl('c=works.'+k)}"><span class="pic">${pic(l.find(d=>WCOVER[k]===d.slug)||l[0],'(max-width:760px) 44vw, 290px')}<span class="gk"><b>${ico(WORKICO[k])}${v}<small>${l.length}편</small></b></span></span><span class="gn">${l.slice(0,3).map(d=>esc(d.title)).join(', ')}</span></a>`}).join('')}</div></div></div></section>`;
const mine=`<section class="blk mine" id="mine"><div class="wrap"><a class="pic" href="${L('my')}" tabindex="-1" aria-hidden="true"><img src="img/my-1600.webp" srcset="img/my-800.webp 800w, img/my-1600.webp 1600w" sizes="(max-width:820px) 100vw, 640px" width="1600" height="900" alt="" loading="lazy" decoding="async"></a><div class="mt"><h2><a href="${L('my')}">내가 태어난 날, 하늘은 어땠을까요</a></h2><p class="mp0">생년월일을 넣으면 그날의 기온과 비를 찾아 드립니다. 별자리와 체질, MBTI로 나에게 좋은 날씨와 나쁜 날씨도 재미 삼아 골라 봅니다.</p><p><a class="btn line" href="${L('my')}">${ico('me')}나의 날씨 보기</a></p></div></div></section>`;
// ── 온도 자: 기록표의 네 값을 한 줄 위에 놓는다
const TR=[...WORLD.slice(0,2).map(r=>[r,'세계','u']),...KOREA.slice(0,2).map(r=>[r,'한국','d'])].filter(([r])=>docs.has(r.slug)),tx=v=>((v+100)/170*100).toFixed(2)+'%';
const ruler=`<figure class="tr"><figcaption>땅 위에서 잰 가장 높은 기온과 가장 낮은 기온</figcaption><div class="ts0"><div class="tb0" style="--l:${tx(-89.2)};--r:${tx(56.7)}"><i></i></div>${[-90,-60,-30,0,30,60].map(v=>`<span class="tk" style="left:${tx(v)}">${v<0?'−'+-v:v}</span>`).join('')}${TR.map(([r,w,p])=>{const v=+r.v.replace('−','-').replace('℃','');return`<a class="tm ${p}${v<0?' c':' h'}" href="${L(r.slug)}" style="left:${tx(v)}"><b>${esc(r.v)}</b><span>${w} · ${esc(r.where.split(',')[0])}</span></a>`}).join('')}</div></figure>`;
// ── 연도로 찾기: 시기마다 막대 하나. 1800년 앞은 세기로, 그 뒤는 십 년으로 묶는다. 막대는 걸러진 목록으로 가는 링크이고, app.js 가 있으면 바로 아래에 그 시기의 글을 편다
const yearOf=d=>(d.days.find(x=>x[1])||[])[1],eraOf=y=>!y?'':y>=1800?String(Math.floor(y/10)*10):'c'+(y<=1000?10:Math.ceil(y/100)),eraName=k=>k==='c10'?'10세기까지':k[0]==='c'?k.slice(1)+'세기':k+'년대';
const ERA={};for(const d of ALL){const k=eraOf(yearOf(d));if(k)(ERA[k]??=[]).push(d)}
const decs=(a,n)=>Array.from({length:n},(_,i)=>String(a+i*10)),EROWS=[['18세기까지',[...(ERA.c10?['c10']:[]),...Array.from({length:8},(_,i)=>'c'+(11+i))]],['19세기',decs(1800,10)],['20세기',decs(1900,10)],['21세기',decs(2000,Math.max(3,...Object.keys(ERA).filter(k=>k[0]==='2').map(k=>(k-2000)/10+1)))]],EMAX=Math.max(...Object.values(ERA).map(l=>l.length)),ERAS=EROWS.flatMap(r=>r[1]).filter(k=>ERA[k]);
// 눈금 글자: 넓은 화면은 1810, 줄마다 이름이 붙는 좁은 화면은 10
const tick=k=>k==='c10'?'~10':k[0]==='c'?k.slice(1):`<u>${k.slice(0,2)}</u>${k.slice(2)}`;
const years=`<section class="blk yrs" id="years"><div class="wrap"><div class="head"><h2 class="hi">${ico('clock')}연도로 찾기</h2><p>막대가 높을수록 글이 많은 때입니다. 누르면 그때의 이야기가 아래에 펼쳐집니다.</p></div><div class="yg">${EROWS.map(([t,l])=>`<div class="yr" style="--n:${l.length}"><b>${t}</b><ul>${l.map(k=>{const n=(ERA[k]||[]).length;return`<li>${n?`<a class="yb${n===EMAX?' mx':''}" href="${docsUrl('y='+k)}" data-y="${k}" aria-label="${eraName(k)} 문서 ${n}편" style="--v:${(n/EMAX).toFixed(3)}"><small>${n}</small><i></i></a>`:'<i class="y0"></i>'}<span aria-hidden="true">${tick(k)}</span></li>`}).join('')}</ul></div>`).join('')}</div><div class="yo" hidden><div class="yh"><h3 aria-live="polite"></h3><a class="btn line" href="${L('docs')}"></a></div><div class="grid g4"></div></div></div></section>`;
// ── 골라 보기: 넷을 무작위로. 새 글(home.mjs 의 FIRST 에 없는 문서)이 네 편을 넘으면 「새로 올라온 글」 단추가 함께 나온다
const NEWS=ALL.filter(d=>!FIRST.has(d.slug)).sort((a,b)=>b.checked.localeCompare(a.checked)||ko.compare(a.title,b.title)),PICK0=ALL.filter(d=>!STARTERS.includes(d.slug)).filter((d,i,l)=>i%Math.ceil(l.length/4)===3).slice(0,4);
const odds=ALL.filter(d=>d.tags.includes(ODD));
const pick=`<section class="blk pick" id="pick"><div class="wrap"><div class="head"><h2 class="hi">${ico('spark')}오늘은 이런 이야기 어때요</h2><div class="pkb"><button class="btn line" type="button" data-again hidden>${ico('again')}다시 고르기</button>${NEWS.length>=4?`<div class="view" role="group" aria-label="보기"><button type="button" value="any" aria-pressed="true">골라 보기</button>${odds.length>=8?`<button type="button" value="odd" aria-pressed="false">${ODD}</button>`:''}<button type="button" value="new" aria-pressed="false">새로 올라온 글</button></div>`:''}</div></div><div class="grid g4" data-p="any" aria-live="polite">${PICK0.map(card).join('')}</div>${NEWS.length>=4?`<div class="grid g4" data-p="new" hidden>${NEWS.slice(0,8).map(card).join('')}</div>`:''}</div></section>`;
const PLAY='<script src="play.js"></script>',OLDV=new Set([]) /* 표지와 톤이 안 맞는 영상의 문서 이름을 적으면 꺼진다 */,mv=d=>!OLDV.has(d.slug)&&fs.existsSync(path.join(S,'video',d.slug+'.mp4'))?` data-v="${d.slug}"`:'';
// ── 표지 그림 위의 점: [문서, 이름표, 그림 안 자리(가로·세로 비율)]. 자리 잡기는 play.js
const HOT={sky:[['aurora','오로라',.12,.2],['vostok-1983','가장 추운 곳',.052,.69],['mawsynram','비',.3,.55],['atacama','사막',.5,.8],['black-sunday-1935','모래폭풍',.61,.55],['catatumbo','번개',.735,.6],['typhoon-tip-1979','태풍',.925,.52]],
 dis:[['ice-storm-1998','얼음 폭풍',.08,.55],['krakatoa-1883','화산',.245,.45],['north-sea-flood-1953','폭풍해일',.43,.7],['tri-state-tornado-1925','토네이도',.52,.4],['yangganjipung','산불',.69,.48],['great-flood-1925','홍수',.73,.74],['cape-town-2018','가뭄',.87,.81]],
 nat:[['rime','상고대',.06,.7],['blood-falls','붉은 폭포',.21,.63],['lenticular-clouds','렌즈구름',.29,.23],['rainbow','무지개',.47,.35],['desert-bloom','사막의 꽃밭',.52,.85],['sailing-stones','움직이는 돌',.83,.9],['waterspout','용오름',.84,.45],['milky-sea','우유 바다',.885,.62]],
 sea:[['baychimo-1931','빈 배',.105,.78],['titanic-1912','빙산',.23,.44],['draupner-wave-1995','괴물 파도',.42,.55],['flannan-isles-1900','등대',.577,.4],['kon-tiki-1947','뗏목',.692,.66],['rubber-ducks-1992','고무 오리',.6,.92],['green-flash','녹색 섬광',.855,.5],['sea-turtle-sand','바다거북',.9,.9]],
 town:[['thames-frost-fair','얼음 위 장터',.09,.73],['great-smog-1952','스모그',.375,.4],['jeju-wind-wall','바람 돌담',.4,.86],['hwangtae','황태',.71,.42],['kyoto-cherry','벚꽃',.64,.7],['gotgam-2015','곶감',.87,.885],['ondol','온돌',.9,.66],['urban-heat-island','도시 열섬',.915,.4]]};
const hot=k=>`<div class="hsw">${HOT[k].filter(([s])=>has(s)).map(([s,t,x,y])=>`<a class="hs" href="${L(s)}" data-x="${x}" data-y="${y}" hidden><i></i>${t}</a>`).join('')}</div>`;
const PAUSE=`<button class="vbtn" type="button" hidden>${sv('<path d="M9 6v12M15 6v12"/>','p1')}${sv('<path d="M8.500 5.500v13l10-6.500z"/>','p2')}</button>`;
// 열 때마다 처음 보이는 그림이 바뀐다(12/29 서우). 바로 앞에 나온 것은 거른다. 그림이 그려지기 전에 고르려고 자리 바로 뒤에서 돈다
const PICK=`<script>(function(S,p,k,c){S=document.currentScript.parentNode;try{p=localStorage.getItem('ww-pano')}catch(e){}c=[].filter.call(S.querySelectorAll('.hsc'),function(x){return x.dataset.k!==p});k=(location.search.match(/[?&]pano=(\\w+)/)||[])[1]||c[Math.floor(Math.random()*c.length)].dataset.k;if(!S.querySelector('.hsc[data-k="'+k+'"]'))k='sky';try{localStorage.setItem('ww-pano',k)}catch(e){}S.querySelectorAll('.hsc').forEach(function(x){x.classList.toggle('on',x.dataset.k===k)});S.querySelectorAll('.view button').forEach(function(b){b.setAttribute('aria-pressed',b.value===k)})})()</script>`;
const PANO=[['sky','하늘','world','왼쪽 극지의 오로라와 얼음에서 비 내리는 북쪽 바다, 사막, 번개 치는 삼각주를 지나 오른쪽 태풍의 바다까지 한 폭에 이어진 그림'],['dis','재난','pano-dis','왼쪽 얼음이 덮인 숲에서 불을 뿜는 화산섬, 둑을 넘는 큰 파도, 들판의 토네이도, 산불이 번지는 언덕을 지나 물에 잠긴 마을과 갈라진 땅까지 한 폭에 이어진 그림'],['nat','자연현상','pano-nat','왼쪽 상고대 핀 숲과 붉은 물이 흐르는 빙하에서 렌즈구름을 쓴 산, 무지개, 사막의 꽃밭, 돌이 지나간 자국을 지나 오른쪽 용오름과 푸르게 빛나는 밤바다까지 한 폭에 이어진 그림'],['sea','바다','pano-sea','왼쪽 얼음에 갇힌 낡은 배와 빙산에서 솟구친 큰 파도, 바위섬의 등대, 돛을 단 뗏목과 물에 뜬 노란 고무 오리를 지나 오른쪽 야자나무 해변과 초록 점이 반짝이는 저녁 해까지 한 폭에 이어진 그림'],['town','도시와 생활','pano-town','왼쪽 언 강 위에 장터가 선 눈 덮인 마을에서 붉은 벽돌 공장의 연기, 돌담을 두른 초가집, 물고기를 말리는 눈 비탈, 벚꽃 핀 개울을 지나 오른쪽 감을 널어 둔 기와집과 멀리 노을 진 도시까지 한 폭에 이어진 그림']];
const pano=`<section class="blk pano"><div class="wrap"><div class="head"><h2>한 폭에 담은 날씨</h2><p>점을 누르면 그 이야기가 열립니다.</p></div><div class="view" role="group" aria-label="그림 고르기">${PANO.map(([k,t],i)=>`<button type="button" value="${k}" aria-pressed="${!i}">${t}</button>`).join('')}</div>${PANO.map(([k,,f,a],i)=>`<div class="hsc${i?'':' on'}" data-k="${k}"><div class="hero lv"><img src="img/${f}.webp" alt="${a}" width="1760" height="762" loading="lazy" decoding="async"><video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-l="video/${f}.mp4" data-s="video/${f}-s.mp4"></video>${hot(k)}${PAUSE}</div></div>`).join('')}${PICK}</div></section>`;
// 첫 화면의 기록 장면(「날씨가 남긴 숫자들」)을 보일지. 12/27 서우: 너무 화려해서 일단 숨김. 기록 쪽의 옆으로 넘기는 장면은 그대로
const HOMERECS=false;
const REC='<script src="rec.js"></script>',show=way=>theater({docs,L,ico,fail,vid:k=>fs.existsSync(path.join(S,'video','rec-'+k+'.mp4'))?` data-v="rec-${k}"`:''},way);
// ── 하늘 바꿔 보기. 12/27 서우: 첫 화면에서 뺌. true 로 바꾸면 그림과 함께 다시 나온다
const HOMESKY=false;
const skyb=`<section class="blk sky0" id="sky"><div class="wrap"><div class="head"><h2 class="hi">${ico('fog')}하늘을 바꿔 보세요</h2><p>바닷가 마을 하나에 여섯 가지 날씨를 입혔습니다.</p></div><div class="skyf"><img src="img/sky-clear-1600.webp" srcset="img/sky-clear-800.webp 800w, img/sky-clear-1600.webp 1600w" sizes="(max-width:1240px) 100vw, 1180px" width="1600" height="900" alt="${esc(SKIES[0][3])}" loading="lazy" decoding="async"><canvas aria-hidden="true"></canvas><small>상상도</small></div><div class="skyb" role="group" aria-label="날씨 고르기">${SKIES.map(([k,t,i,a],n)=>`<button type="button" value="${k}" data-alt="${esc(a)}" aria-pressed="${!n}">${ico(i==='snow'?'cold':i)}${t}</button>`).join('')}</div><p class="skyh"></p><div class="skyt" aria-live="polite">${SKIES.map(([k,t,,,w,l])=>`<p class="skyp" data-k="${k}"><b>${t}</b> ${esc(w)} <span>${l.filter(has).map(s=>`<a class="wl" href="${L(s)}" data-d="${s}">${esc(docs.get(s).title)}</a>`).join(' ')}</span></p>`).join('')}</div></div></section>`;
// ── 첫 화면 머리: 여섯 장면 가운데 하나를 들어올 때마다 바꿔 보인다. 여섯을 다 보기 전에는 겹치지 않는다. 자바스크립트가 없으면 첫 장면
const heroOf=(k,alt,pos)=>`<picture><source media="(max-width:640px)" srcset="img/home-${k}-800.webp"><img src="img/home-${k}-1600.webp" width="1600" height="900" alt="${alt}" style="--px:${pos}" fetchpriority="high" decoding="async"></picture><video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" style="--px:${pos}" data-l="video/home-${k}.mp4" data-s="video/home-${k}-s.mp4"></video>`;
for(const[k]of HEROES)for(const f of[`img/home-${k}-1600.webp`,`img/home-${k}-800.webp`,`video/home-${k}.mp4`,`video/home-${k}-s.mp4`])if(!fs.existsSync(path.join(S,f)))fail('첫 화면 장면에 '+f+' 이 없다');
const heroes=`<noscript>${heroOf(...HEROES[0])}</noscript><script>(function(H,s,q,l,h){try{s=JSON.parse(localStorage.getItem('ww-hero')||'[]')}catch(e){}if(!Array.isArray(s))s=[];l=H.filter(function(x){return s.indexOf(x[0])<0});if(!l.length){q=s[s.length-1];s=[];l=H.filter(function(x){return x[0]!==q})}q=(location.search.match(/[?&]sky=(\\w+)/)||[])[1];h=H.filter(function(x){return x[0]===q})[0]||l[Math.floor(Math.random()*l.length)];if(s.indexOf(h[0])<0)s.push(h[0]);try{localStorage.setItem('ww-hero',JSON.stringify(s))}catch(e){}document.currentScript.insertAdjacentHTML('afterend',${json(heroOf('@k','@a','@p'))}.replace(/@k/g,h[0]).replace('@a',h[1]).replace(/@p/g,h[2]))})(${json(HEROES)},[])</script>`;
const COPYS=COPY.filter(c=>c[3].every(has)),copy=`<h1><span>${COPYS[0][0]}</span> <span>${COPYS[0][1]}</span></h1><p><span>${COPYS[0][2]}</span> 이야기로 읽고 출처로 확인하는 세계 날씨 백과사전입니다.</p><script>(function(C,s,l,i,e){try{s=JSON.parse(localStorage.getItem('ww-copy')||'[]')}catch(x){}if(!Array.isArray(s))s=[];l=C.map(function(_,n){return n}).filter(function(n){return s.indexOf(n)<0});if(!l.length){i=s[s.length-1];s=[];l=C.map(function(_,n){return n}).filter(function(n){return n!==i})}i=l[Math.floor(Math.random()*l.length)];s.push(i);try{localStorage.setItem('ww-copy',JSON.stringify(s))}catch(x){}e=document.currentScript.parentNode.querySelectorAll('h1 span,p span');for(l=0;l<3;l++)e[l].textContent=C[i][l]})(${json(COPYS.map(c=>c.slice(0,3)))})</script>`;
// ── 첫 화면
// 미니게임 코너(src/arcade)는 저마다 제 쪽을 가진 게임이라 통째로 옮기고, 첫 화면에는 포스터로 잇는다. [폴더, 아이콘, 이름, 한 줄, 포스터 alt]
const ARCADE=[['sail','ship','뱃길','바람과 해류를 읽어 짐을 배달합니다. 빠르면 기름이 들고, 느리면 바나나가 익습니다.','노을빛 구름 아래, 알록달록한 컨테이너를 층층이 실은 남색 화물선이 흰 거품이 흘러내리는 청록빛 큰 물마루로 다가가고, 뱃머리에서 상자 세 개가 튀어 오른다. 물마루 너머로 폭풍 구름이 뭉게뭉게 솟아 있다.'],
 ['solar','array','볕 들 날','빈 들판에 태양 발전소를 짓고 한 해를 꾸립니다. 낮에 모은 볕으로 마을의 밤을 밝힙니다.','나무로 덮인 산 아래 벽돌집과 기와집이 모인 마을이 있고, 그 앞 풀밭에 태양광 패널이 줄지어 있다. 꽃잎 열두 장처럼 생긴 패널 여섯과 거울들 사이로 높은 탑이 서 있고, 탑 꼭대기가 노랗게 빛난다.'],
 ['leak','roofd','비 새는 집','떨어지는 빗방울을 냄비로 받습니다. 차면 창밖에 쏟고, 잘 받을수록 음악이 됩니다.','지붕을 연 아담한 방에 빗방울이 떨어진다. 마루에 노란 냄비와 빨간 대야, 무쇠솥, 찻잔이 놓여 있고 그 앞에서 주황 고양이가 쳐다본다. 잠옷 차림의 집주인은 초록 소파 위에 올라서 있다.'],
 ['ice','bus','빙판 출근길','사람을 밀어 버스 문 앞에 딱 세웁니다. 모자라면 펭귄이 앞을 쓸어 줍니다.','눈 덮인 알록달록한 집들 사이 빙판길에서, 노란 목도리를 한 사람이 서류 가방을 휘두르며 눈을 동그랗게 뜨고 미끄러져 온다. 곁에는 빗자루를 든 펭귄이 있다.'],
 ['toast','toast','번개 토스트','먹구름을 꾹 눌러 식빵을 굽습니다. 일찍 떼면 날것, 늦게 떼면 숯입니다.','볼이 발그레한 구름이 눈을 질끈 감고 번개를 내려 벨트 위의 식빵을 굽는다. 옆에는 구운 빵과 꼬치를 높이 쌓은 접시, 칠판에 붙은 노릇한 식빵, 달걀 프라이 팬이 있다.'],
 ['cow','cow','소 돌리기','회오리에 도는 소를 딱 맞는 순간 놓아 건초 더미에 내려 줍니다. 돼지는 진흙탕, 오리는 연못입니다.','노을빛 구름 아래 풀밭에 흰 회오리가 서 있고, 방울을 단 얼룩소가 타이어와 짚단, 허수아비 사이에서 빙빙 돈다. 왼쪽에 빨간 헛간과 건초 더미가 있다.'],
 ['roll','ball','눈덩이가 커진다','저보다 작은 것은 모두 붙이며 굴러갑니다. 솔방울에서 시작해 오두막, 구름, 달까지.','펭귄과 눈삽, 썰매가 박힌 커다란 눈덩이가 눈 덮인 산비탈을 굴러 내려간다. 앞쪽에 양과 이글루, 빨간 버스가 보인다.'],
 ['nose','sman','코가 없다','코 없는 눈사람에게 당근을 던져 코를 꽂아 줍니다. 꽁꽁 언 날은 세게, 포근한 날은 살살.','이마와 볼, 가슴에 당근이 잘못 꽂힌 눈사람이 눈썹을 치켜세우고 노려본다. 앞에는 빨간 장갑이 다음 당근을 쥐고 있다.'],
 ['storm','bolt','하늘이 무너져도','열여섯 가지 날씨 재난이 차례로 닥칩니다. 재난마다 살아남는 법이 다릅니다.','밀짚모자를 쓴 빨간 비옷이 깃발 꽂힌 언덕에 서 있다. 오른쪽에서 푸른 큰 물결이 덮쳐 오고 왼쪽 물 위에는 벼락이 떨어진다.'],
 ['sunset','dusk','해 지기 전에','바람을 타고 지는 해를 쫓습니다. 누르면 숙이고, 떼면 떠오릅니다.','노을 진 바다 위를 나는 흰 활공기. 금빛 꼬리를 끌며 해 쪽으로 가고, 아래에는 돛단배와 등대가 있다.'],
 ['glide','swind','사뿐히','행글라이더로 산에서 떠서 정한 자리에 내려앉습니다. 깃발과 연기가 바람을 알려 줍니다.','줄무늬 행글라이더에 매달린 빨간 비옷의 사람이 몸을 기울여 바닷가 들판 위를 돈다. 멀리 풀밭에 붉고 흰 과녁이 있고 그 옆에서 깃발이 펄럭인다.']].filter(g=>fs.existsSync(path.join(S,'arcade',g[0],'index.html'))),ARC=g=>'arcade/'+(g?g+'/':'')+(HTML?'index.html':'');
const arcade=ARCADE.length?`<section class="blk arc" id="arcade"><div class="wrap"><div class="head"><h2 class="hi">${ico('pad')}날씨 미니게임</h2><p>한 판은 몇 분입니다. 시작은 쉽고, 잘하려면 날씨를 읽어야 합니다.</p></div><ul class="arg">${ARCADE.slice(0,8).map(([g,i,t,n,a])=>`<li><a href="${ARC(g)}"><img src="arcade/${g}/poster.webp" alt="${esc(a)}" width="1600" height="1075" loading="lazy" decoding="async"><b>${ico(i)}${t}</b><span>${n}</span></a></li>`).join('')}</ul>${ARCADE.length>8?`<p class="argm"><a class="more1" href="${ARC('')}">미니게임 ${ARCADE.length}가지 모두 보기</a></p>`:''}</div></section>`:'';
const simBand=`<section class="blk simb" id="do"><div class="wrap"><div class="head"><h2 class="hi">${ico('quake')}재난 체험</h2><p>방조벽과 숲을 놓고 태풍을 일으켜, 무엇이 도시를 지키는지 봅니다. 재난은 열여섯 가지입니다.</p><p class="sk">${[['typhoon','태풍'],['tornado','토네이도'],['flood','홍수'],['tsunami','쓰나미'],['cold','한파'],['heat','폭염'],['lightning','번개'],['fog','짙은 안개']].map(([k,t])=>`<a href="${SIMU(k)}">${t}</a>`).join('')}</p></div><div class="simw lv"><a href="${SIMU('typhoon')}"><span class="svp"><img src="img/sim-1600.webp" srcset="img/sim-800.webp 800w, img/sim-1600.webp 1600w" sizes="(max-width:1240px) 100vw, 1200px" width="1600" height="720" alt="바다 쪽에서 바라본 해안 도시. 모래밭 뒤로 아파트와 붉은 지붕의 집, 주황색 기중기가 선 항구, 등대가 있는 방파제와 유람선이 보인다" loading="lazy" decoding="async"><video data-l="video/sim.mp4" data-s="video/sim-s.mp4" muted loop playsinline disablepictureinpicture preload="none" aria-hidden="true" tabindex="-1"></video></span><span class="cap"><b>도시로 들어가기</b><span>3D로 만든 도시라 처음 여는 데 시간이 조금 걸립니다.</span></span></a>${PAUSE}</div></div></section>`;
// ── 글이 아니라 해 보는 쪽: 쪽을 만드는 파일이 있을 때만 나온다. [파일, 주소, 아이콘, 이름, 한 줄, 그림]
const PLAYS=[
 ['sound','sounds','note','날씨 소리와 루프 음악','빗소리부터 언 호수의 울음까지, 겹쳐 듣고 그 소리로 음악도 만듭니다.','sound'],
 ['forecaster','forecaster','duty','그날의 예보관','노르망디 앞바다부터 불꽃놀이의 밤까지, 그날 책상에 있던 자료만 보고 예보를 정합니다.','d-day-forecast'],
 ...(F21?[['future2100','forecast-2100','clock','2100년의 일기예보','내 고장의 하루가 2100년에는 몇 도일지, 온실가스를 줄인 세상과 많이 내보낸 세상을 나란히 봅니다.','f21-cover']]:[]),
 ['detective','detective','loupe','날씨 탐정','나이테와 얼음, 그림 속 달로 그날의 날씨를 밝힙니다. 과학자가 쓰는 방법을 그대로 씁니다.','detective'],
 ['fakes','fake-photos','eye','가짜 날씨 사진 가려내기','그림자와 물결, 날짜를 살펴 진짜 날씨 사진과 가짜를 가립니다. 사진 열세 장을 돋보기로 봅니다.','fakes'],
 ['butterfly','butterfly','bfly','날씨 나비효과','화산 하나가 어떻게 소설이 됐을까요. 물음을 고르고 사건의 사슬을 따라갑니다.','butterfly'],
 ...(CUB?[['cube','weather-cube','cube','나만의 날씨 유리큐브','땅과 날씨를 골라 유리큐브에 담고 친구에게 보냅니다. 섞는 대로 숨은 하늘이 나타납니다.','cube']]:[]),
 ...(PLN?[['planet','make-a-planet','peak','행성 빚기','하루의 길이와 기울기, 바다를 정하고 산을 세웁니다. 바람과 사막이 따라 바뀝니다.','planet']]:[]),
 ...(XBD?[['bodies','other-bodies','bee','다른 몸으로 겪는 날씨','소나기 한 번을 꿀벌, 모기, 제비, 청개구리, 나무가 되어 겪습니다. 모기에게 굵은 빗방울 하나는 제 몸의 서른 배입니다.','xb-mosquito']]:[]),['worlds','other-worlds','planet','지구 밖 일기예보','금성과 화성, 타이탄에 내려 우산을 펴고 연을 날려 봅니다.','ow-titan'],
 ['museum','museum','glac','사라진 날씨 박물관','한강에서 캐던 얼음부터 안개 숲의 황금두꺼비까지, 지금은 없는 날씨가 유리장 안에서 사라집니다.','museum'],
 ['where','where','pin','여기가 어디게','날씨 단서만 보고 어느 도시인지 맞힙니다. 하루에 한 문제입니다.','where'],
 ['debate','debate','talk','날씨 토론','가뭄에 인공강우를 해도 될까요. 편을 골라 맞은편의 근거에 카드로 답합니다.','debate'],
 ['trial','trial','gavel','날씨 속설 재판','번개는 같은 곳에 두 번 치지 않을까요. 증거를 저울에 올리고 판결합니다.','trial'],
 ['thatday','that-day','leaf','오늘, 그날의 날씨','일력을 한 장씩 넘기며 같은 날짜에 하늘에서 벌어진 일을 만납니다.','seoul-observatory-1907'],
 ['elevator','sky-elevator','lift','하늘 엘리베이터','땅에서 기상위성까지, 화면을 밀어 올리면 높이마다 날씨가 바뀝니다.','el-anvil'],
 ['orbit','space-day','globe','우주에서 본 그날','날짜를 고르면 그날 위성이 찍은 지구와 한반도의 사진이 나옵니다.','orbit'],
 ['lab','lab','drop','날씨 실험실','천둥을 세어 거리를 재고, 온도를 바꿔 눈송이를 기릅니다.','snowflake'],
 ['tybirth','birthday-typhoon','twist','내 생일의 태풍','생일과 같은 날 바다를 건너던 태풍의 길을 찾아봅니다.','orbital-typhoon'],
].filter(x=>fs.existsSync(path.join(S,x[0]+'.mjs'))&&fs.existsSync(path.join(S,'img',x[5]+'-1600.webp')));
const plays=PLAYS.length?`<section class="blk plays"><div class="wrap"><div class="head"><h2>직접 해 보는 날씨</h2></div><ul class="plg">${PLAYS.filter(p=>p[0]!=='cube').map(([,u,i,t,n,g])=>`<li><a href="${L(u)}"><img src="img/${g}-1600.webp" srcset="img/${g}-800.webp 800w, img/${g}-1600.webp 1600w" sizes="(max-width:760px) 40vw, 390px" width="1600" height="900" alt="" loading="lazy" decoding="async"><b>${ico(i)}${t}</b><span>${n}</span></a></li>`).join('')}</ul></div></section>`:'';
// 날씨 배움터는 나이대로 나눈 갈래라 첫 화면에 따로 구역을 둔다. [주소, 나이, 이름, 한 줄, 그림]
const LEARN=LRN?[['learn-play','유아 · 3~6세','날씨 놀이터','그림을 눌러 비와 눈과 무지개를 부릅니다.','ln-play'],['learn-exp','초등 · 7~12세','집에서 하는 날씨 실험','컵과 병과 솔방울로 재고, 적고, 그래프로 봅니다.','learn-exp'],['learn-data','청소년 · 13~18세','날씨 탐구실','진짜 관측 자료를 만지며 숫자에 속지 않는 법을 익힙니다.','learn-data']]:[];
const learn=LRN?`<section class="blk arc" id="learn"><div class="wrap"><div class="head"><h2 class="hi">${ico('grad')}<a href="${L('learn')}">날씨 배움터</a></h2><p>나이에 맞는 문으로 들어가세요. 누르며 놀고, 재며 적고, 자료로 따집니다.</p></div><ul class="arg">${LEARN.map(([u,a,t,n,g])=>`<li><a href="${L(u)}"><img src="img/${g}-800.webp" srcset="img/${g}-800.webp 800w, img/${g}-1600.webp 1600w" sizes="(max-width:760px) 92vw, 390px" width="1600" height="1200" alt="" loading="lazy" decoding="async"><small>${a}</small><b>${t}</b><span>${n}</span></a></li>`).join('')}</ul></div></section>`:'';
const unit=v=>esc(v).replace(/^약 /,'<small>약</small> ').replace(/(mm|km|hPa)$/,'<small>$1</small>');
const pages={},T0=docs.get('dongji-patjuk')||ALL[0],rec=l=>l.filter(r=>has(r.slug)).map(r=>`<tr><th scope="row"><span class="ri">${ico(r.i)}${esc(r.what)}</span></th><td class="v">${unit(r.v)}</td><td class="wh"><a href="${L(r.slug)}">${esc(r.where)}</a></td><td class="pv">${esc(r.note)}</td></tr>`).join('');
const rtab=(cap,l)=>`<table class="rt"><caption>${cap}</caption><thead><tr><th scope="col">무엇</th><th scope="col">값</th><th scope="col">어디서, 언제</th><th scope="col">덧붙임</th></tr></thead><tbody>${rec(l)}</tbody></table>`;
pages.index=page({home:1,here:'home',url:'',title:'날씨위키',og:'world-og.jpg',js:PLAY+(HOMERECS?REC:'')+(LIVE?'<script src="live.js"></script>':''),desc:'가장 뜨거웠던 하루부터 이름을 잃은 태풍까지. 출처를 밝힌 세계 날씨 백과사전입니다. 기록, 재해, 현상, 역사와 문화를 이야기로 읽습니다.',
 ld:{'@context':'https://schema.org','@type':'WebSite','@id':site+'/#site',name:'날씨위키',alternateName:'Weather WIKI',description:'출처를 밝힌 세계 날씨 백과사전',url:site+'/',inLanguage:'ko'},
 body:`
<section class="top0 lv">${heroes}<div class="wrap"><div class="gt">${copy}
<a class="sbox" href="${L('docs')}" data-find>${I.q}<span>문서 ${ALL.length}개에서 찾기</span></a>
<p class="try">${TRY.filter(([s])=>has(s)).map(([s,t])=>`<a href="${L(s)}">${esc(t)}</a>`).join('')}<a href="${L(T0.slug)}" data-random>${I.dice}랜덤 읽기</a></p></div></div>${PAUSE}</section>
${LIVE?LIVE.liveHome({L,ico,docs}):''}
${simBand}
${arcade}
${plays}
${learn}
<section class="blk gal" id="stories"><div class="wrap"><div class="head"><h2>처음 오셨다면 이 이야기부터</h2></div>
<div class="grid one">${STARTERS.filter(has).map(s=>card(docs.get(s))).join('')}${has(SPARE)?card(docs.get(SPARE)).replace('<article class="it"','<article class="it spare" hidden'):''}</div><p class="all0"><a class="btn line" href="${L('docs')}">${ico('grid')}문서 ${ALL.length}개 모두 보기</a></p></div></section>
${HOMERECS?`<section class="recs" id="records"><div class="wrap sch"><h2>날씨가 남긴 숫자들</h2><p>내려가면서 하나씩 재어 봅니다. 숫자마다 출처를 적은 문서로 이어집니다. <a href="${L('records')}">기록을 표로 보기</a></p></div>${show('v')}</section>`:''}
${QZ?QZ.quizBand({L}):''}
<section class="blk" id="today"><div class="wrap today" data-s="${T0.slug}"><a class="pic" href="${L(T0.slug)}" tabindex="-1" aria-hidden="true">${pic(T0,'(max-width:820px) 100vw, 620px')}</a><div class="tt"><p class="when">12월 22일</p><h2><a href="${L(T0.slug)}">${esc(T0.title)}</a></h2><p class="lead">${esc(T0.hook)}</p><p class="ev0"></p><div class="mon"><h3 class="hi">${ico('cal')}이달의 날씨</h3><ul>${days.filter(d=>d.m===12).map(d=>`<li><a href="${L(d.s)}"><b>${d.m}.${d.d}</b><span>${esc(d.t)}</span><small>${yk(d.y)}</small></a></li>`).join('')}</ul><p>${THAT?`<a href="${L('that-day')}">오늘의 일력 펴 보기</a> · `:''}<a href="${L('calendar')}">열두 달 모두 보기</a></p></div></div></div></section>
${pick}
${shelf}
${pano}
${mine}
<section class="blk maps" id="map"><div class="wrap"><div class="head"><h2 class="hi">${ico('pin')}지도에서 찾기</h2><p>점을 누르면 그곳의 이야기가 열립니다. 숫자는 가까이 모인 글의 수입니다.</p></div>${mapWorld}
<div class="mb">${mapKr}${byRegion}</div><div class="mls" hidden></div></div></section>
${HOMESKY?skyb:''}
${years}
<section class="blk idx"><div class="wrap"><div class="head"><h2 class="hi">${ico('grid')}갈래로 찾기</h2></div>${byCat}${life}</div></section>`});
// ── 글이 아닌 쪽: 해 보는 것과 찾아보는 것으로 나눈다. 갈래마다 닿는 쪽은 그 갈래 줄의 끝에도 잇는다(taxonomy.mjs 의 PAGEAT)
const PGDO=[...PLAYS,...(QZ?[['quiz','quiz','ask','오늘의 날씨 세 문제']]:[]),...(LRN?[['learn','learn','grad','날씨 배움터']]:[]),...(ARCADE.length?[['arcade',ARC(''),'pad','날씨 미니게임']]:[]),...(SIMU?[['sim','sim','quake','재난 체험']]:[]),['game','game','bars','날씨와 경제 예측게임'],['my','my','me','나의 날씨']],PGLOOK=[...LIFE.filter(x=>!PGDO.some(y=>y[0]===x[0])),['calendar','calendar','cal','날씨 달력'],['map',HOME+'#map','pin','날씨 지도']],PG=[...PGDO,...PGLOOK],pgh=x=>/[#\/]/.test(x[1])?x[1]:L(x[1]);
const pgs=l=>l.length?`<p class="ipg">${l.map(x=>`<a href="${pgh(x)}">${ico(x[2])}${x[3]}</a>`).join('')}</p>`:'',pgRows=[['해 보기','quake','글을 읽는 대신 직접 겪어 봅니다.',PGDO],['찾아보기','ask','숫자와 낱말, 날짜로 찾습니다.',PGLOOK]].map(([t,i,n,l])=>`<tr><th scope="row"><span class="tn0">${ico(i)}<span>${t}</span></span></th><td class="cn">${n}</td><td><ul>${l.map(x=>`<li><a href="${pgh(x)}"><span>${x[3]}</span></a></li>`).join('')}</ul></td></tr>`).join('');
// ── 메뉴(nav.js)가 쓰는 것: q 머리에 있던 바로 가기, c 갈래의 아이콘과 한 줄, p 갈래마다 닿는 쪽, a 해 보기, b 찾아보기, g 장르의 아이콘, i 쓰는 아이콘
const navOf=l=>l.map(x=>[pgh(x),x[2],x[3],...(x[4]?[x[4]]:[])]),NAV={d:docsUrl(''),kc:1,q:[[HOME+'#map','pin','지도','map'],[L('records'),'medal','기록','records'],[L('calendar'),'cal','달력','calendar'],[L('game'),'bars','예측','game'],[HOME+'#do','quake','체험','do'],[L('memory'),'talk','기억','memory'],[L('docs'),'doc','문서','docs'],[L('my'),'me','나','my']],c:Object.fromEntries(Object.keys(CATS).map(k=>[k,[CATICO[k],CATNOTE[k]]])),p:Object.fromEntries(Object.keys(CATS).map(k=>[k,navOf(PG.filter(x=>PAGEAT[x[0]]===k)).map(x=>x.slice(0,3))])),a:navOf(PGDO),b:navOf(PGLOOK),g:Object.fromEntries(GK.map(k=>[k,GENREICO[k]]))};
NAV.i=Object.fromEntries([...new Set([...['q','a','b'].flatMap(k=>NAV[k].map(x=>x[1])),...Object.values(NAV.c).map(x=>x[0]),...Object.values(NAV.g),'book','globe','ask','quake'])].map(k=>[k,ico(k)]));
// ── 갈래: 나누는 법 넷(갈래 · 장르와 작품 · 지역 · 태그)을 한 쪽에 모은다
pages.topics=page({here:'topics',url:'topics',title:'갈래로 찾기 | 날씨위키',og:'world-og.jpg',desc:`날씨위키의 문서 ${ALL.length}개를 갈래, 장르, 지역, 태그로 나누어 보여 줍니다. 태풍, 폭염, 번개, 눈처럼 궁금한 날씨부터 골라 읽습니다.`,
 body:`<section class="blk idx tpc"><div class="wrap"><div class="head"><h1>갈래로 찾기</h1><p>하위 소재를 누르면 그 자리에서 글이 펼쳐집니다.</p></div><p class="jmp"><a href="#genre">장르로</a><a href="#region">지역으로</a><a href="#tags">태그로</a></p><div class="mbar ixb"><div class="view" role="group" aria-label="색인 보기" hidden><button type="button" value="cat" aria-pressed="true">갈래부터</button><button type="button" value="sub" aria-pressed="false">소재부터</button></div><label class="q" hidden>${I.q}<span class="vh">색인에서 찾기</span><input type="search" placeholder="번개, 런던, 조선, 축구" autocomplete="off"></label></div>
<div class="mls ixr" hidden aria-live="polite"></div>
<div data-ix="cat">${idxTable(Object.entries(CATS).map(([k,v])=>({t:v,i:CATICO[k],n:CATNOTE[k],h:docsUrl('c='+k),o:Object.values(TOPICS[k].s),u:d=>docsUrl('c='+d.topic),p:pgs(PG.filter(x=>PAGEAT[x[0]]===k)),d:ALL.filter(d=>d.cat===k)})),'갈래별 문서','갈래',d=>TNAME[d.topic],pgRows)}</div>
<div data-ix="sub">${idxTable(Object.entries(SUBS).map(([k,v])=>({t:v[0],n:NOTE[k],hs:'갈래',h:docsUrl('t='+encodeURIComponent(v[0])),u:d=>docsUrl('c='+d.cat+'&t='+encodeURIComponent(v[0])),d:ALL.filter(d=>subOf(d)===k)})),'소재별 문서','소재',d=>CATS[d.cat])}</div><p class="all0"><a class="btn line" href="${L('docs')}">${ico('doc')}문서 ${ALL.length}개 모두 보기</a>${fs.existsSync(path.join(S,'ask.mjs'))?` <a class="btn line" href="${L('ask')}">${ico('talk')}자주 묻는 것</a>`:''}</p></div></section>
${shelf}
<section class="blk maps" id="region"><div class="wrap"><div class="head"><h2 class="hi">${ico('pin')}지역으로 찾기</h2><p><a class="wl" href="${HOME}#map">지도에서 찾기</a></p></div>${idxTable(Object.entries(REGIONS).map(([k,v])=>({t:v,hs:'나라 · 하위 소재',fold:!['kr','world','polar'].includes(k),h:docsUrl('r='+k),d:ALL.filter(d=>d.region===k)})),'지역별 문서','지역',placeName)}</div></section>
<section class="blk" id="tags"><div class="wrap"><div class="head"><h2 class="hi">${ico('list')}태그로 찾기</h2><p>종류별로 모았습니다. 누르면 그 태그가 달린 글이 모입니다.</p></div>${tagMap}</div></section>`});
// ── 기록
const recs=[['세계',WORLD],['한국',KOREA]].flatMap(([scope,l])=>l.filter(r=>has(r.slug)).map(r=>({scope,...r,d:docs.get(r.slug)})));
const wkb=`<div class="recs"><div class="wrap sch"><h2 class="ch">세계와 한국의 기록</h2><p>값마다 장소와 날짜를 적고, 자세한 사정과 출처는 문서로 이었습니다.</p></div>${show('h')}</div>
<section class="blk rec rp"><div class="wrap">${ruler}${rtab('세계',WORLD)}${rtab('한국',KOREA)}
<p class="fine">각 문서의 출처를 따랐고, ${CHECKED.replace(/-/g,'.')}에 확인했습니다. 어느 기관이 어떤 기준으로 인정했는지에 따라 순위가 달라질 수 있습니다.</p>
<div class="rw"><h2 class="hi">${ico('list')}한 줄로 읽기</h2>${recs.map(r=>`<h3>${r.scope}에서 ${esc(r.what)}: ${esc(r.v)}</h3><p>${esc(overview(r.d))} <a href="${L(r.slug)}">${esc(r.d.title)} 문서</a></p>`).join('')}</div></div></section>`;
// 한 챕터 세 칸: 자바스크립트가 없으면 위에서 아래로 모두 보인다. 칸 바꾸기는 app.js
const Lr=s=>s==='records'?L(s)+'#wk':L(s),part=(id,t,b)=>b&&{id,t,b:b.replace(/<h1>([\s\S]*?)<\/h1>/,'<h2 class="ch">$1</h2>')},CH=[part('now','지금 이 순간',LIVE&&LIVE.livePage({L:Lr,ico,esc,docs}).body),part('best','특출난 기록',EXT&&EXT.extremes({L:Lr,ico,esc,docs}).body),part('wk','세계와 한국',wkb)].filter(Boolean);
pages.records=page({here:'records',url:'records',title:'라이브 날씨와 기록 | 날씨위키',og:'world-og.jpg',desc:'오늘 지구에 친 번개와 내린 비를 지금 세어 보고, 가장 높은 기온부터 가장 긴 번개까지 세계와 한국의 날씨 기록을 값, 장소, 날짜, 출처와 함께 견줍니다.',
 ld:{'@context':'https://schema.org','@type':'Dataset',name:'세계와 한국의 날씨 기록',description:'기온, 비, 기압, 번개, 토네이도의 최고와 최저 기록. 값마다 장소, 날짜, 출처를 적었다.',url:site+'/records',inLanguage:'ko',dateModified:CHECKED,isAccessibleForFree:true,isPartOf:{'@id':site+'/#site'},creator:{'@type':'Organization',name:'날씨위키',alternateName:'Weather WIKI',url:site+'/'},variableMeasured:recs.map(r=>`${r.scope} ${r.what}`),distribution:{'@type':'DataDownload',encodingFormat:'application/json',contentUrl:site+'/data/records.json'}},
 js:REC+(LIVE?'<script src="live.js"></script>':'')+(EXT?'<script src="extremes.js" defer></script>':''),body:`<div class="chp"><section class="wrap chh"><h1>${LIVE?'라이브 날씨와 기록':'날씨 기록'}</h1><p>${LIVE?'이 순간의 날씨를 세어 보고, 이제까지의 기록과 견줍니다.':'이제까지의 날씨 기록을 견줍니다.'}</p>${CH.length>1?`<div class="view" role="group" aria-label="무엇을 볼까요">${CH.map((c,i)=>`<button type="button" value="${c.id}" aria-pressed="${!i}">${ico({now:'clock',best:'medal',wk:'globe'}[c.id])}${c.t}</button>`).join('')}</div>`:''}</section>
${CH.map((c,i)=>`<section class="chs${i?'':' on'}" id="${c.id}" aria-label="${c.t}">${c.b}</section>`).join('\n')}</div>
<script>(function(h){var e=h&&document.getElementById(h),s=e&&e.closest('.chs');if(s){document.querySelectorAll('.chs').forEach(function(x){x.classList.toggle('on',x===s)});document.querySelectorAll('.chh .view button').forEach(function(b){b.setAttribute('aria-pressed',b.value===s.id)})}})(decodeURIComponent(location.hash.slice(1)))</script>`});
// ── 모든 문서
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',PLAINC={ㄲ:'ㄱ',ㄸ:'ㄷ',ㅃ:'ㅂ',ㅆ:'ㅅ',ㅉ:'ㅈ'},ini=t=>{const c=t.charCodeAt(0);if(c>=0xac00&&c<=0xd7a3){const k=CHO[Math.floor((c-0xac00)/588)];return PLAINC[k]||k}return /[0-9]/.test(t[0])?'0-9':'A-Z'};
const groups={};for(const d of ALL)(groups[ini(d.title)]??=[]).push(d);
pages.docs=page({here:'docs',url:'docs',title:'모든 문서 | 날씨위키',og:'world-og.jpg',desc:`날씨위키의 문서 ${ALL.length}개를 갈래, 장르, 지역, 가나다순으로 찾습니다. 하늘의 원리와 재난, 예보, 역사, 사건, 작품, 생활 이야기를 저마다 출처와 함께 읽습니다.`,
 body:`<section class="blk dl"><div class="wrap"><h1>모든 문서 <span id="cnt" aria-live="polite">${ALL.length}개</span></h1>
<div class="tools"><div class="chips" role="group" aria-label="갈래">${[['all','전체'],...Object.entries(CATS)].map(([k,v])=>`<button type="button" value="${k}" aria-pressed="${k==='all'}">${CATICO[k]?ico(CATICO[k]):''}${v}${CATS[k]?`<small>${ALL.filter(d=>d.cat===k).length}</small>`:''}</button>`).join('')}<button type="button" value="saved" aria-pressed="false">${I.bm}저장한 문서<span id="nsaved"></span></button></div>
${TE.map(([k,v])=>`<div class="gchips subc" role="group" aria-label="${v.n} 하위 소재" data-k="${k}" hidden>${Object.entries(v.s).map(([a,b])=>[k+'.'+a,b,ALL.filter(d=>d.topic===k+'.'+a).length]).filter(x=>x[2]).map(([x,b,n])=>`<button type="button" value="${x}" aria-pressed="false">${b}<small>${n}</small></button>`).join('')}</div>`).join('')}
<div class="gchips" role="group" aria-label="장르">${Object.entries(GENRES).filter(([k])=>GK.includes(k)).map(([k,v])=>`<button type="button" value="${k}" aria-pressed="false">${ico(GENREICO[k])}${v}<small>${byGenre(k).length}</small></button>`).join('')}</div>
<div class="schips" role="group" aria-label="기상, 실외, 실내">${Object.entries(SPACES).map(([k,v])=>[k,v,ALL.filter(d=>spaceOf(d)===k).length]).filter(x=>x[2]).map(([k,v,c])=>`<button type="button" value="${k}" aria-pressed="false">${ico(SPACEICO[k])}${v}<small>${c}</small></button>`).join('')}</div>
<div class="t2"><label class="sel"><span class="vh">지역</span><select id="reg"><option value="">모든 지역</option>${Object.entries(REGIONS).filter(([k])=>ALL.some(d=>d.region===k)).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
<label class="sel"><span class="vh">시기</span><select id="era"><option value="">모든 시기</option>${ERAS.map(k=>`<option value="${k}">${eraName(k)}</option>`).join('')}</select></label>
<label class="q">${I.q}<span class="vh">문서 찾기</span><input id="q" type="search" placeholder="태풍, 런던, 1816" autocomplete="off"></label>
<div class="view" role="group" aria-label="보기"><button type="button" value="pic" aria-pressed="true">그림</button><button type="button" value="abc" aria-pressed="false">가나다</button><button type="button" value="tag" aria-pressed="false">태그</button></div></div></div>
<div class="tgw"><p class="tgh">종류별로 모았습니다. 하나를 누르면 그 글만 아래에 남고, 닮은 태그에 색이 들어옵니다.</p>${tagMap}</div>
<p class="tagon" aria-live="polite" hidden></p>
<div class="grid" id="vpic">${ALL.slice(0,24).map(card).join('\n')}</div>
<p class="dmore" hidden><button type="button" class="btn line"></button></p>
<div class="abc" id="vabc">${Object.entries(groups).map(([k,l])=>`<section><h2>${k}</h2><ul>${l.map(d=>`<li data-s="${d.slug}"><a href="${L(d.slug)}">${esc(d.title)}</a><span>${esc(d.hook)}</span><small>${kind(d)}</small></li>`).join('')}</ul></section>`).join('')}</div>
<p class="none" hidden></p></div></section>`});
// ── 달력
pages.calendar=page({here:'calendar',url:'calendar',title:'날씨 달력 | 날씨위키',og:'hero-og.jpg',desc:`오늘과 같은 날짜에 세계의 하늘에서 무슨 일이 있었을까요. 태풍, 폭염, 눈보라와 발견까지 날씨 사건 ${days.length}가지를 열두 달 날짜로 찾습니다.`,
 body:`<section class="cband"><img src="img/hero.webp" alt="왼쪽 봄 새벽부터 여름 소나기구름, 가을 하늘, 눈 내리는 겨울 바다까지 한 해가 한 폭에 이어진 그림" width="1760" height="742" fetchpriority="high"><div class="wrap"><h1>날씨 달력</h1><p>오늘과 같은 날짜에 하늘에서 일어난 일을 찾아보세요.</p><a class="btn line" id="tonow" href="#now" hidden></a>${THAT?` <a class="btn line" href="${L('that-day')}">하루씩 넘겨 보기</a>`:''}</div></section>
<nav class="mnav" aria-label="달"><div class="wrap">${Array.from({length:12},(_,i)=>`<a href="#m${i+1}">${i+1}월</a>`).join('')}</div></nav>
<section class="wrap ctg" id="topics"><div class="head"><h2>주제로 찾기</h2><p>태그를 누르면 그 이야기가 있는 날만 남습니다.</p></div>${tagMap}<p class="tagon" aria-live="polite" hidden></p></section>
<div class="wrap cal">${Array.from({length:12},(_,i)=>{const l=days.filter(d=>d.m===i+1);return`<section id="m${i+1}" data-m="${i+1}"><h2>${i+1}월</h2>${l.length?`<ul>${l.map(d=>`<li data-md="${d.m}-${d.d}" data-s="${d.s}"><a href="${L(d.s)}"><b>${d.d}일</b><span>${esc(d.t)}</span><small>${yk(d.y,'해마다')}</small></a></li>`).join('')}</ul>`:'<p class="none">아직 문서가 없습니다.</p>'}</section>`}).join('')}</div>`});
// ── 문서
const tocOf=t=>{let o='',open=0;for(const[lv,no,h]of t){if(lv===1){if(open)o+=open===2?'</ol></li>':'</li>';o+=`<li><a href="#s${no}"><i>${no}.</i>${esc(h)}</a>`;open=1}else{if(open===1){o+='<ol>';open=2}o+=`<li><a href="#s${no}"><i>${no}.</i>${esc(h)}</a></li>`}}return`<ol>${o}${open===2?'</ol></li>':open?'</li>':''}</ol>`};
for(const d of ALL){const r=R[d.slug],nx=docs.get(d.tail[1])||ALL.find(x=>x!==d),bk=back[d.slug],toc=[...r.toc,[1,'각주','각주']];
 const fx=`<aside class="fx" aria-label="한눈에 보기"><dl>${d.facts.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></aside>`;
 pages[d.slug]=page({here:d.slug,cls:'dp',js:mv(d)||/^#(cmp|lab) /m.test(d.body)?PLAY:'',url:d.slug,title:docTitle(d)+' | 날씨위키',desc:overview(d),md:1,og:d.img+'-og.jpg',
 ld:{'@context':'https://schema.org','@graph':[{'@type':'Article','@id':`${site}/${d.slug}#article`,headline:d.title,alternativeHeadline:d.hook,abstract:overview(d),description:overview(d),image:`${site}/img/${d.img}-og.jpg`,datePublished:d.checked,dateModified:d.checked,inLanguage:'ko',isAccessibleForFree:true,articleSection:CATS[d.cat],genre:d.genre.map(g=>GENRES[g]),keywords:d.tags.join(', '),about:{'@type':'Thing',name:d.title,alternateName:d.names},...(d.geo?{contentLocation:{'@type':'Place',name:d.place||REGIONS[d.region],geo:{'@type':'GeoCoordinates',latitude:d.geo[0],longitude:d.geo[1]}}}:{}),mainEntityOfPage:`${site}/${d.slug}`,isPartOf:{'@id':site+'/#site'},publisher:{'@type':'Organization',name:'날씨위키',alternateName:'Weather WIKI',url:site+'/'},citation:d.src.map(([name,url])=>({'@type':'CreativeWork',name,url}))},
 {'@type':'BreadcrumbList',itemListElement:[['날씨위키',site+'/'],[CATS[d.cat],`${site}/docs?c=${d.cat}`],[TNAME[d.topic],`${site}/docs?c=${d.topic}`],[d.title,`${site}/${d.slug}`]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))}]},
 body:`<article><header class="wrap ah"><div class="pic"${mv(d)}>${pic(d,'(max-width:640px) 60vw, (max-width:820px) 100vw, 620px',1)}<small>상상도</small><div class="kp"><p class="big">${esc(d.key[0])}${d.key[1]?`<small>${esc(d.key[1])}</small>`:''}</p><p class="bigl">${esc(d.keyLabel||d.title)}</p></div></div><div class="hd"><p class="crumb">${ico(GENREICO[d.genre[0]])}${d.genre.map(g=>`<a href="${docsUrl('g='+g)}">${GENRES[g]}</a>`).join(' ')} · <a href="${docsUrl('c='+d.cat)}">${CATS[d.cat]}</a> › <a href="${docsUrl('c='+d.topic)}">${TNAME[d.topic]}</a> · <a href="${docsUrl('r='+d.region)}">${REGIONS[d.region]}</a>${d.place?` · ${esc(d.place)}`:''} · ${mins(d)}분 읽기</p><h1>${esc(d.title)}</h1><p class="hook">${esc(d.hook)}</p><p class="lead">${esc(d.lead)}</p><div class="acts"><button class="btn line" type="button" data-save="${d.slug}" aria-pressed="false">${I.bm}<span class="t">저장</span></button><button class="btn line" id="share" type="button">${I.link}${SHR?'보내기':'주소 복사'}</button><button class="btn line" id="goon" type="button" hidden>${ico('play')}<span></span></button></div></div></header>
${simLine(d)}<div class="wrap ab"><details class="toc" id="toc" open><summary>목차</summary><nav aria-label="목차">${tocOf(r.toc)}<ol class="tn2"><li><a href="#notes"><i></i>각주</a></li><li><a href="#cite"><i></i>인용</a></li><li><a href="#links"><i></i>이어진 문서</a></li></ol></nav><button type="button" class="all">모두 접기</button></details>${fx}
<div class="tx">${r.html}
<p class="lk0">${SHR?`<button class="btn line" type="button" data-send>${I.link}이 이야기 보내기</button>`:''}${QZ?QZ.quizAsk(d.slug,{L,esc}):''}<button class="btn line" type="button" data-like="${d.slug}" aria-pressed="false">${ico('thumb')}<span class="t">이 글 추천</span></button></p>
<section class="notes" id="notes"><h2 class="hi">${ico('list')}각주</h2><ol>${r.notes}</ol><p>확인한 날 ${d.checked}</p></section>
<section class="cite" id="cite"><h2 class="hi">${ico('quote')}이 문서를 인용하려면</h2><p class="ct">${esc(cite(d,site))}</p><p><button class="btn line" type="button" data-cite>인용 문구 복사</button>${HTML?'':`<a href="${d.slug}.md">글만 받기(.md)</a>`}</p></section>
<section class="links" id="links"><h2 class="hi">${ico('link')}이어진 문서</h2>${r.links.size?`<h3>이 문서에서 가는 곳</h3><p>${[...r.links].filter(has).map(s=>`<a class="wl" href="${L(s)}" data-d="${s}">${esc(docs.get(s).title)}</a>`).join('')}</p>`:''}${bk.length?`<h3>이 문서를 가리키는 곳</h3><p>${bk.map(x=>`<a class="wl" href="${L(x.slug)}" data-d="${x.slug}">${esc(x.title)}</a>`).join('')}</p>`:''}</section>
<p class="tags"><b>분류</b>${[...new Map([...d.genre.map(g=>`<a href="${docsUrl('g='+g)}">${GENRES[g]}</a>`),`<a href="${docsUrl('c='+d.cat)}">${CATS[d.cat]}</a>`,`<a href="${docsUrl('c='+d.topic)}">${TNAME[d.topic]}</a>`,`<a href="${docsUrl('r='+d.region)}">${REGIONS[d.region]}</a>`,
 `<a href="${docsUrl('p='+spaceOf(d))}">${SPACES[spaceOf(d)]}</a>`,...d.tags.filter(t=>t!==ODD).map(t=>`<a href="${docsUrl('t='+encodeURIComponent(t))}">${esc(t)}</a>`)].map(a=>[a.replace(/<[^>]+>/g,''),a])).values()].join('')}</p></div></div></article>
<section class="next"><div class="wrap"><a href="${L(nx.slug)}"><span class="pic">${pic(nx,'(max-width:640px) 60vw, (max-width:820px) 100vw, 480px')}</span><span><span class="tq">${esc(d.tail[0])}</span><span class="tn">다음 이야기: ${esc(nx.title)}</span></span></a></div></section>
<section class="blk more"><div class="wrap"><div class="head"><h2 class="hi">${ico('book')}함께 읽을 문서</h2></div><div class="grid one">${near(d).map(card).join('')}</div></div></section>${bars}`})}
// ── 나의 날씨
const opt=(l)=>l.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
const CITY=[['seoul','서울'],['busan','부산'],['daegu','대구'],['incheon','인천'],['gwangju','광주'],['daejeon','대전'],['ulsan','울산'],['suwon','수원'],['chuncheon','춘천'],['gangneung','강릉'],['cheongju','청주'],['jeonju','전주'],['changwon','창원'],['jeju','제주']].filter(([k])=>fs.existsSync(path.join(S,'birth',k+'.js')));
pages.my=page({here:'my',url:'my',title:'나의 날씨 | 날씨위키',og:'my-og.jpg',desc:'태어난 날의 기온과 비를 찾아보고, 별자리와 사상체질과 MBTI로 나에게 좋은 날씨와 나쁜 날씨를 재미로 골라 봅니다.',js:'<script src="my.js"></script>',
 body:`<section class="cband myb"><img src="img/my-1600.webp" srcset="img/my-800.webp 800w, img/my-1600.webp 1600w" sizes="100vw" alt="한쪽은 봄꽃, 한쪽은 눈이 덮인 나무 한 그루가 맑은 하늘과 비구름 사이에 서 있는 그림" width="1600" height="900" fetchpriority="high"><div class="wrap"><h1>나의 날씨</h1><p>내가 태어난 날의 하늘과, 나에게 좋은 날씨와 나쁜 날씨를 찾아봅니다.</p></div></section>
<div class="wrap myw"><form id="mf" autocomplete="off" novalidate><h2>언제, 어디에서 태어나셨나요</h2>
<div class="f3"><label>해<input name="y" inputmode="numeric" maxlength="4" placeholder="1990" required></label><label>달<input name="m" inputmode="numeric" maxlength="2" placeholder="7" required></label><label>날<input name="d" inputmode="numeric" maxlength="2" placeholder="15" required></label></div>
<div class="cal3" id="mlun" role="radiogroup" aria-label="달력"><label><input type="radio" name="cal" value="s" checked>양력</label><label><input type="radio" name="cal" value="l">음력</label><label><input type="radio" name="cal" value="b">음력 윤달</label></div>
<div class="f2 f1"><label>태어난 곳<select name="city">${opt(CITY)}</select><small>가장 가까운 도시</small></label></div><div class="f2">
<label>MBTI<select name="mbti"><option value="">모름</option>${['ISTJ','ISFJ','INFJ','INTJ','ISTP','ISFP','INFP','INTP','ESTP','ESFP','ENFP','ENTP','ESTJ','ESFJ','ENFJ','ENTJ'].map(x=>`<option>${x}</option>`).join('')}</select></label><label>사상체질<select name="body"><option value="">모름</option>${['태양인','태음인','소양인','소음인'].map(x=>`<option>${x}</option>`).join('')}</select></label></div>
<label class="keep"><input type="checkbox" name="keep" checked>이 브라우저에 기억해 두기</label>
<p class="mbs"><button class="btn go" type="submit">나의 날씨 보기</button><button class="btn line" id="mdel" type="button" hidden>기억한 것 지우기</button></p><p id="mm" role="alert"></p>
<p class="fine">넣은 값은 어디로도 보내지 않습니다. 계산은 모두 이 브라우저 안에서 합니다.</p></form>
<noscript><p>이 쪽은 자바스크립트를 켜야 볼 수 있습니다.</p></noscript>
<div id="mr" tabindex="-1" hidden><section id="mb"></section><section id="mg"></section><p class="acts"><button class="btn line" id="mcard" type="button">그림으로 저장</button><button class="btn line" id="mcopy" type="button">${I.link}문구 복사</button></p></div>
<section id="mty"><h2 class="hi" style="font-size:clamp(24px,2.7vw,34px)">${ico('twist')}내 생일의 태풍</h2><p>내 생일과 같은 날짜에 바다를 건너던 태풍을 1951년부터 찾아 지도에 길을 그려 드립니다.</p><a class="btn line" style="margin-top:12px" href="${L('birthday-typhoon')}">태풍 찾아보기</a></section>
<section id="mshelf"><h2 class="hi">${ico('mark')}내 책장</h2><div id="ms"></div></section>
<section class="fine src"><h2>자료</h2><p>태어난 날의 날씨는 <a href="https://open-meteo.com/en/docs/historical-weather-api">Open-Meteo</a>가 제공하는 유럽중기예보센터 ERA5 재분석 자료입니다. 옛 관측값을 컴퓨터로 다시 계산해 메운 값이라 관측소에서 잰 기록과 조금 다릅니다. 서울 관측소의 기록과 견주면 낮 최고기온은 평균 1.5도, 아침 최저기온은 1.9도 낮게 나옵니다. 비가 왔는지 아닌지는 열 번에 두 번쯤 어긋납니다. 1940년부터 있습니다.</p><p>별자리는 태어난 날 한낮의 해 자리를 셈해 정합니다. 불, 흙, 공기, 물이 저마다 뜨겁거나 차갑고 메마르거나 축축하다는 짝은 아리스토텔레스에게서 온 옛 생각으로, <a href="https://sevenstarsastrology.com/astrological-sign-classifications-windselements-sex-sect/">별자리 나누는 법을 정리한 글</a>을 따랐습니다. 그 짝을 날씨로 옮긴 것은 날씨위키입니다. 지구의 축이 조금씩 돌기 때문에 <a href="https://www.cbsnews.com/news/nasa-has-not-discovered-a-new-zodiac-sign-ophiuchus/">오늘날 하늘의 진짜 별자리와는 어긋납니다</a>.</p><p>체질마다 좋아하는 날씨는 한국민족문화대백과사전의 <a href="https://encykorea.aks.ac.kr/Article/E0030193">소양인</a>, <a href="https://encykorea.aks.ac.kr/Article/E0030245">소음인</a>, <a href="https://encykorea.aks.ac.kr/Article/E0059010">태음인</a> 풀이와, 태양인에게 서늘한 음식이 맞는다고 적은 <a href="https://v.daum.net/v/P27WRgsdLA">헬스라이프헤럴드 기사</a>에서 옮겨 짐작했습니다. 체질과 날씨를 바로 이은 연구는 아닙니다.</p></section></div>`});
// ── 숫자로 보는 날씨위키: 모두 문서에서 센다. 조회수처럼 세지 않는 값은 넣지 않는다
{const N=ALL.length,all=ALL.flatMap(d=>d.days.filter(x=>x[1]).map(x=>[x[1],d])).sort((a,b)=>a[0]-b[0]),lo=all[0],hi=all.at(-1),tot=ALL.reduce((n,d)=>n+chars(d),0)/500,urls=new Set(ALL.flatMap(d=>d.src.map(s=>s[1]))).size;
const row=(l,u,h,up)=>{return`<div class="bars nbs${up||''}" style="--n:${l.length}">${barRows(l.map(([k,v,href,ic])=>({v,href,k:(ic?ico(ic):'')+esc(k),t:(h?h(v):v)+u})))}</div>`};
const cnt=f=>ALL.filter(f).length,yr=d=>yearOf(d)||0,place=[['우리나라',cnt(d=>d.region==='kr')],['다른 나라',cnt(d=>!['kr','world'].includes(d.region))],['세계 전체',cnt(d=>d.region==='world')]];
const eras=[['18세기까지',cnt(d=>yr(d)&&yr(d)<1800)],['19세기',cnt(d=>yr(d)>=1800&&yr(d)<1900)],['1900년에서 1949년',cnt(d=>yr(d)>=1900&&yr(d)<1950)],['1950년에서 1999년',cnt(d=>yr(d)>=1950&&yr(d)<2000)],['2000년부터',cnt(d=>yr(d)>=2000)],['해가 따로 없는 글',cnt(d=>!yr(d))]];
const gen=Object.entries(GENRES).map(([k,v])=>[v,byGenre(k),k]).filter(x=>x[1].length).map(([v,l,k])=>[v,l.reduce((n,d)=>n+chars(d),0)/l.length/500,docsUrl('g='+k),GENREICO[k]]).sort((a,b)=>b[1]-a[1]);
const len=[['3분 안쪽',cnt(d=>mins(d)<=3)],['4분',cnt(d=>mins(d)===4)],['5분',cnt(d=>mins(d)===5)],['6분 넘게',cnt(d=>mins(d)>=6)]].filter(x=>x[1]),tg={};for(const d of ALL)for(const t of d.tags)tg[t]=(tg[t]||0)+1;
const top=Object.entries(tg).sort((a,b)=>b[1]-a[1]||ko.compare(a[0],b[0])).slice(0,10).map(([t,v])=>[t,v,docsUrl('t='+encodeURIComponent(t))]);
if(place.reduce((n,x)=>n+x[1],0)!==N||eras.reduce((n,x)=>n+x[1],0)!==N||len.reduce((n,x)=>n+x[1],0)!==N)fail('숫자로 보기의 합이 문서 수와 다르다');
const hm=Math.round(tot),sect=(t,b,c='',p='')=>`<section class="${c}"><div class="nh"><h2>${t}</h2>${p?`<p>${p}</p>`:''}</div>${b}</section>`;
pages.numbers=page({here:'numbers',url:'numbers',title:'숫자로 보는 날씨위키',og:'world-og.jpg',desc:`문서 ${N}편을 지역, 시대, 장르, 읽는 시간으로 세어 봅니다. 어느 나라 날씨가 많고 어느 시대가 비었는지 한눈에 보입니다.`,
 body:`<div class="wrap nb0"><h1>숫자로 보는 날씨위키</h1><p class="lead">지금 실려 있는 문서를 하나씩 세어 낸 값입니다. 문서가 늘면 함께 바뀝니다.</p>
<dl class="nbt"><div><dt>문서</dt><dd>${n(N)}<small>편</small></dd></div><div><dt>각주에 적은 자료</dt><dd>${n(urls)}<small>건</small></dd></div><div><dt>다루는 시간</dt><dd>${n(hi[0]-lo[0])}<small>년</small></dd></div><div><dt>모두 읽으면</dt><dd>${Math.floor(hm/60)}<small>시간</small> ${hm%60}<small>분</small></dd></div></dl>
<section class="nspan"><h2>${lo[0]}년에서 ${hi[0]}년까지</h2><div class="nsl">${all.map(([y])=>`<i style="left:${((y-lo[0])/(hi[0]-lo[0])*100).toFixed(2)}%"></i>`).join('')}</div><p><a href="${L(lo[1].slug)}"><b>${lo[0]}년</b>${esc(lo[1].title)}</a><a href="${L(hi[1].slug)}"><b>${hi[0]}년</b>${esc(hi[1].title)}</a></p></section>
<section class="nsplit"><h2>우리나라와 세계</h2><div class="nst" aria-hidden="true">${place.map(([,v],i)=>`<i class="n${i}" style="flex:${v}"></i>`).join('')}</div><ul>${place.map(([k,v],i)=>`<li><i class="n${i}"></i>${k} <b>${v}편</b> ${Math.round(v/N*100)}%</li>`).join('')}</ul></section>
<div class="nbg">${sect('어느 곳 이야기인가',row(Object.entries(REGIONS).map(([k,v])=>[v,cnt(d=>d.region===k),docsUrl('r='+k)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),'편'))}${sect('언제 이야기인가',row(eras,'편',0,' vb')+`<p class="np"><a href="${HOME}#years">연도로 찾기</a></p>`)}${sect('장르마다 읽는 시간',row(gen,'분',v=>v.toFixed(1)),'','문서 한 편의 평균입니다.')}${sect('많이 붙은 태그',row(top,'편'))}${sect('한 편을 읽는 데 걸리는 시간',row(len,'편',0,' vb vs'))}</div>
<p class="fine">읽는 시간은 빈칸을 뺀 글자 수를 1분에 500자 읽는다고 보고 셈했습니다. 읽는 빠르기는 사람마다 다릅니다. 연도는 문서에 적은 날짜 가운데 맨 앞의 것을 따랐고, 자료는 같은 주소를 한 번만 셌습니다. 조회수와 방문자는 세지 않습니다.</p></div>`})}
// ── 날씨의 기억(시험판): 쓴 글은 그 브라우저에만 남는다. 서버를 붙일 때는 memory.js 의 STORE 만 바꾼다
{const WX={sun:['맑음','sun0'],cloud:['흐림','cloud'],rain:['비','rain'],snow:['눈','cold'],shower:['소나기','storm'],fog:['안개','fog'],heat:['폭염','hot'],wind:['바람','wind'],typhoon:['태풍','eyew']};
for(const m of MEMS)if(!WX[m.w]||!m.place||!m.text||m.text.length>500)fail('기억 예시가 잘못됨 '+m.place);
const wwm={w:Object.fromEntries(Object.entries(WX).map(([k,[t,i]])=>[k,[t,ico(i)]])),ex:MEMS.map((m,i)=>({...m,id:'ex'+i,ex:1})),city:MCITY,kr:{...KRW,W:KWW,H:KH},wd:{W:MW,H:MH,t:VT,b:VB}},noAt='지도에서 자리를 누르거나 아래에서 도시를 고르세요.';
const mm=(k,s,p,h)=>`<div class="mm" data-k="${k}" style="--ar:${s}"${h?' hidden':''}><div class="mi">${p}</div></div>`,opts=(a,b)=>MCITY.map((c,i)=>[c,i]).filter(([c])=>inKr(c[1],c[2])===a).map(([c,i])=>`<option value="${i}">${c[0]}</option>`).join('');
pages.memory=page({here:'memory',url:'memory',no:1,title:'날씨의 기억 | 날씨위키',og:'my-og.jpg',desc:'그날의 날씨와 함께 떠오르는 기억을 지도 위에 남겨 봅니다.',js:`<script>window.WWM=${json(wwm)}</script><script src="memory.js"></script>`,
 body:`<div class="wrap mem0"><header class="mhd"><div><h1>날씨의 기억</h1><p class="lead">그날의 날씨와 함께 떠오르는 기억을 지도 위에 남겨 보세요.</p></div>
<p class="mnote"><b>시험판입니다.</b> 「예시」가 붙은 글은 모양을 보이려고 저희가 지어 넣은 것입니다. 새로 쓴 글은 이 브라우저에만 남고 어디로도 보내지 않아서, 다른 사람에게는 보이지 않습니다.</p></header>
<noscript><p>이 쪽은 자바스크립트를 켜야 쓸 수 있습니다.</p></noscript>
<div id="mem" hidden><div class="mbar"><div class="view mmt" role="group" aria-label="지도 고르기"><button type="button" value="kr" aria-pressed="true">우리나라</button><button type="button" value="world" aria-pressed="false">세계</button></div><p id="mmc" aria-live="polite"></p></div>
<div class="ml2">${mm('kr',KWW+'/'+KH,land('krw',2160,1097))}${mm('world',MW+'/'+(VB-VT),land('world',2160,1097),1)}<div id="mmd" aria-live="polite" hidden></div></div>
<div class="mg2"><form id="mmf" autocomplete="off" novalidate><div class="fc"><h2>기억 남기기</h2><p id="mma" data-t="${noAt}" aria-live="polite">${noAt}</p>
<div class="f2"><label>도시로 고르기<select name="city"><option value="">지도에서 고름</option><optgroup label="우리나라">${opts(true)}</optgroup><optgroup label="세계">${opts(false)}</optgroup></select></label><label>장소<input name="place" maxlength="40" placeholder="예: 부산 해운대"></label></div>
<fieldset><legend>그날의 날씨</legend><div class="wxs">${Object.entries(WX).map(([k,[t,i]])=>`<label><input type="radio" name="w" value="${k}"><span>${ico(i)}${t}</span></label>`).join('')}</div></fieldset></div>
<div class="fc"><label class="tc">기온(℃)<input name="t" inputmode="text" maxlength="5" placeholder="비워도 됩니다"></label>
<label>기억<textarea name="text" rows="5" maxlength="500" placeholder="그날 무슨 일이 있었나요"></textarea><small id="mmn">0 / 500</small></label>
<p id="mme" role="alert"></p><p><button class="btn go" type="submit">기억 남기기</button></p></div></form>
<section class="mgd"><h2>글쓰기 가이드</h2><ul><li>이름, 전화번호, 집 주소처럼 누구인지 알 수 있는 것은 적지 마세요.</li><li>욕설, 차별, 특정한 사람이나 집단을 깎아내리는 말은 쓰지 마세요.</li><li>지도에서 고른 자리는 0.1도(약 10km) 단위로 줄여 남깁니다.</li></ul></section></div>
<section class="mal"><h2>지도에 있는 기억</h2><div id="mml"></div></section></div></div>`})}
pages.emoji=page(emojiPage({L,ico,esc,docs}));
if(F21)pages['forecast-2100']=page(F21.forecast2100({L,ico,esc,docs}));
if(CUB)pages['weather-cube']=page(CUB.weatherCube({L,ico,esc,docs,dir:S}));
if(PLN)pages['make-a-planet']=page(PLN.makePlanet({L,ico,esc,docs}));
if(ELV)pages['sky-elevator']=page(ELV.skyElevator({L,ico,esc,docs}));
const GAME=game({L,ico,esc,docs});pages.game=page(GAME);pages.companies=page(companies({L,ico,esc,docs,has:f=>fs.existsSync(path.join(S,f))}));
const TY=tybirth({L,esc,docs,LAND:land});pages['birthday-typhoon']=page(TY);pages.lab=page(labPage({L,ico,esc,docs,js:PLAY}));
pages.industry=page(industry({L,ico,esc,docs,card,has:f=>fs.existsSync(path.join(S,f))}));
pages.laws=page(laws({L,ico,esc,docs}));
pages.money=page(money({L,ico,esc,docs,has:f=>fs.existsSync(path.join(S,f))}));
pages.instruments=page(instruments({L,ico,esc,docs,has:f=>fs.existsSync(path.join(S,f))}));
pages.ask=page(ask({L,esc,docs,pic,fail,site,css:fs.readFileSync(path.join(S,'ask.css'),'utf8').replace(/\/\*.*?\*\/\n?/g,'').trim()}));if(!HTML)pages['404']=page(lost({L,cards:ALL.filter(d=>STARTERS.includes(d.slug)).slice(0,3).map(card).join('')})).replace('<head>','<head>\n<base href="/">').replace('<a class="skip" href="#main">본문으로 가기</a>\n','');
const WG=WHERE?WHERE.where({L,esc,docs,LAND:land}):null;if(WG)pages.where=page(WG);const WF=FCST?FCST.forecaster({L,ico,esc,docs}):null;if(WF)pages.forecaster=page(WF);
if(QZ)pages.quiz=page(QZ.quizPage({L,esc,docs}));
const DBT=DEBATE?DEBATE.debate({L,esc,docs}):null;if(DBT)pages.debate=page(DBT);
const TRL=TRIAL?TRIAL.trial({L,esc,docs}):null;if(TRL)pages.trial=page(TRL);
const DET=DTC?DTC.detective({L,esc,docs}):null;if(DET)pages.detective=page(DET);
const FKS=FKM?FKM.fakes({L,esc,docs}):null;if(FKS)pages['fake-photos']=page(FKS);
const MSM=MUS?MUS.museum({L,esc,docs}):null;if(MSM)pages.museum=page(MSM);
const AL6=ALM?ALM.almanac2026({L,esc,docs}):null;if(AL6)pages['almanac-2026']=page(AL6);
if(XBD)pages['other-bodies']=page(XBD.otherBodies({L,ico,esc,docs}));
if(OWD)pages['other-worlds']=page(OWD.otherWorlds({L,ico,esc,docs}));
if(THAT)pages['that-day']=page(THAT.thatPage({L,ico,esc,docs}));
if(SPACE)pages['space-day']=page(SPACE.spacePage({L,ico,esc,docs}));
if(WDS)pages.words=page({...WDS.wordsPage({L,esc,docs,site}),here:'topics'});
if(PVB)pages.proverbs=page(PVB.proverbsPage({L,esc,docs,site,LAND:typeof land==='function'?land:null}));
if(BFL)pages.butterfly=page(BFL.butterfly({L,esc,docs}));
if(SND){pages.sounds=page(SND.soundsPage({L,esc,docs}));pages['loop-studio']=page(SND.studioPage({L,esc}))}
if(WND)pages.winds=page(WND.windsPage({L,esc,docs,site,LAND:typeof land==='function'?land:null}));
if(GNL)pages.lineage=page(GNL.lineagePage({L,esc,docs,site}));
if(QTS)pages.quotes=page(QTS.quotesPage({L,esc,docs,site}));
pages.about=page({url:'about',here:'about',title:'만드는 방법 | 날씨위키',og:'world-og.jpg',desc:'날씨위키가 출처를 고르고 확인하는 원칙, 글과 상상도를 만드는 방법, 인용하는 법과 방문 수를 세는 방식을 적었습니다.',
 body:`<div class="wrap"><div class="doc tx"><h1>만드는 방법</h1>
<p>날씨위키는 세계의 날씨를 이야기로 풀어 쓴 백과사전입니다. 문서마다 목차와 각주를 달고, 확인한 날을 적습니다.</p>
<h2>글</h2><p>AI의 도움으로 초안을 쓰고, 숫자와 날짜를 각주의 출처와 대조합니다. 이야기처럼 쓰지만 출처에 없는 숫자나 장면, 대사를 만들어 넣지는 않습니다. 자료마다 값이 다르거나 학계에서 다투는 일이면 그렇다고 본문에 적습니다.</p>
<h2>읽는 법</h2><p>본문의 작은 숫자를 누르면 그 문장의 출처가 열립니다. 파란 낱말은 다른 문서로 가는 길입니다. 소제목 옆 단추로 긴 문단을 접을 수 있습니다.</p>
<h2>직접 해 보기</h2><p>몇몇 문서에는 밀어서 견주는 그림과 손으로 해 보는 실험이 있습니다. 실험은 문서에 적은 값과 식으로 브라우저 안에서 셈합니다. 움직임과 소리는 이해를 돕는 흉내입니다.</p><h2>그림과 영상</h2><p>모두 생성형 AI로 만든 상상도입니다. 실제 재난 현장이나 특정 장소를 찍은 사진이 아닙니다. 지도의 해안선과 나라 경계는 퍼블릭 도메인 자료인 Natural Earth를, 우리나라 시 · 도 경계는 행정안전부 공개 자료를 가공한 <a href="https://github.com/vuski/admdongkor" rel="noopener">행정동 경계 자료</a>(MIT, 2026년 2월 기준)를 썼고, 2026년 7월에 합친 전남광주통합특별시를 반영했습니다. 경계는 알아보기 쉽게 다듬은 것이라 법적 경계를 나타내지 않습니다.</p>
<h2>기록이 바뀌면</h2><p>날씨 기록은 새로 쓰이고, 옛 기록이 취소되기도 합니다. 여기 적힌 값은 확인한 날 기준입니다. 지금의 예보나 특보는 다루지 않으니 필요할 때는 기상청 자료를 확인해 주세요.</p>
<h2>저장한 문서</h2><p>책갈피로 저장한 목록은 쓰고 있는 브라우저에만 남습니다. 회원 가입은 없습니다. 읽던 자리와 책갈피, 나의 날씨에 넣은 생년월일, 날씨의 기억에 남긴 글도 마찬가지입니다.</p>
<h2>방문 수 세기</h2><p>어떤 글이 읽히는지 알려고 쪽마다 방문 수를 셉니다. 본 쪽의 주소와 시각, 어느 사이트에서 왔는지, 대략의 지역, 기기와 브라우저 종류를 모아 봅니다. 쿠키는 쓰지 않습니다. 같은 사람인지는 접속 정보로 만든 임시 값으로 가리고, 이 값은 24시간 뒤에 버려집니다. 세는 일은 이 사이트를 올려 둔 <a href="https://vercel.com/docs/analytics/privacy-policy" rel="noopener">호스팅 서비스의 방문 집계</a>가 맡습니다.</p>${contact?`<h2>틀린 곳을 찾으셨다면</h2><p><a href="mailto:${esc(contact)}">${esc(contact)}</a></p>`:''}
<h2>인용과 자료 받기</h2><p>문서 이름과 주소, 확인한 날을 적어 인용해 주세요. 문서마다 아래쪽에 인용 문구가 있습니다.${HTML?'':' 문서 주소 끝에 .md를 붙이면 글만 받을 수 있고, 값은 <a href="data/records.json">기록</a>, <a href="data/docs.json">문서</a>, <a href="data/days.json">날짜</a> 파일로 받을 수 있습니다.'}</p>
<h2>글꼴</h2><p>Hahmlet과 Pretendard를 SIL 오픈 폰트 라이선스에 따라 썼습니다.</p></div></div>`});
// ── 기상 · 실외 · 실내: 다른 쪽이 다 만들어진 뒤에 만든다(「해 보기」 칸은 있는 쪽만 잇는다)
pages.indoor=page(indoorPage({all:ALL,cats:CATS,catico:CATICO,L,ico,card,docsUrl,treemap:(l,a,b,n)=>catTable(l,n),simu:SIMU,ready:k=>k==='sim'||!!pages[k]}));
{const l=spaceCheck(ALL);if(l.length)console.warn('살필 것: 실내 이야기가 많은데 실내 표(space.mjs)에 없음',l.join(' '))}
if(LRN)for(const q of LRN.learnPages({L,esc,docs,site,has:u=>!!pages[u]}))pages[q.url]=page(q);
// ── 쓰기
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(path.join(OUT,'fonts'),{recursive:true});
for(const[k,h]of Object.entries(pages))fs.writeFileSync(path.join(OUT,k+'.html'),h);
const use=new Set([...(LRN?LRN.learnImgs:[]),...GAME.imgs,...LAB_IMGS,...(ELV?ELV.IMGS:[]),...(PLN?PLN.IMGS:[]),...(CUB?CUB.IMGS:[]),...(F21?F21.IMGS:[]),...PLAYS.map(p=>p[5]),...(WG?WG.imgs:[]),...(TRL?TRL.imgs:[]),...(DBT?DBT.imgs:[]),...(DET?DET.imgs:[]),...(MSM?MSM.imgs:[]),...(AL6?AL6.imgs:[]),...(WF?WF.imgs:[]),...(OWD?OWD.IMGS:[]),...(XBD?XBD.IMGS:[]),...(EXT?["extremes-tall","extremes-man"]:[]),...TY.imgs,'bg','bg-d','sim','world',...PANO.map(p=>p[2]),'map-world','map-world-d','map-kr','map-kr-d','map-krw','map-krw-d','hero','my',...HEROES.map(h=>'home-'+h[0]),...(HOMESKY?SKIES.map(s=>'sky-'+s[0]):[]),...Object.values(CMP).map(c=>c.b),'cmp-catatumbo',...['beaufort',...Object.keys(FV)].map(k=>'fig-'+k),...ALL.map(d=>d.img)]);
fs.cpSync(path.join(S,'video'),path.join(OUT,'video'),{recursive:true,filter:f=>!OLDV.has(path.basename(f,'.mp4'))});fs.mkdirSync(path.join(OUT,'img'));fs.cpSync(path.join(S,'birth'),path.join(OUT,'birth'),{recursive:true});
for(const f of fs.readdirSync(path.join(S,'img')))if(use.has(f.replace(/(-(1600|800|og))?\.(webp|jpg)$/,'')))fs.copyFileSync(path.join(S,'img',f),path.join(OUT,'img',f));fs.copyFileSync(path.join(S,'img/bg-g.png'),path.join(OUT,'img/bg-g.png'));
// 보기 설정(ease)과 휴대폰 읽기(read-m)는 따로 받지 않게 style.css 와 app.js 뒤에 이어 붙인다
for(const[f,...g]of[['style.css','figv.css','ease.css','read-m.css','nav.css'],['app.js','ease.js','figv.js','nav.js']])fs.writeFileSync(path.join(OUT,f),[f,...g].map(x=>fs.readFileSync(path.join(S,x),'utf8')).join('\n'));
if(ARCADE.length)fs.cpSync(path.join(S,'arcade'),path.join(OUT,'arcade'),{recursive:true});
for(const f of['companies.js','companies.css','img/companies-1600.webp','img/companies-800.webp','img/companies-og.jpg'])fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(FKS)for(const f of FKM.fakesFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(DET)for(const f of DTC.detectiveFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(MSM)for(const f of MUS.museumFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(AL6)for(const f of ALM.almanacFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f));
for(const f of[...(SHR?['share.js','share.css']:[]),...(QZ?QZ.quizFiles:[])])fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(DBT)for(const f of DEBATE.debateFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(TRL)for(const f of TRIAL.trialFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(XBD)for(const f of['bodies.js','bodies.css'])fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(OWD)for(const f of['worlds.js','worlds.css'])fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(THAT){for(const f of THAT.thatFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f));fs.writeFileSync(path.join(OUT,'thatday-data.js'),THAT.thatData(docs))}
if(WF)for(const f of['forecaster.js','forecaster.css'])fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(WG)for(const f of['where.js','where.css'])fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(SPACE){for(const f of SPACE.spaceFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f));for(const f of SPACE.spaceDirs)fs.cpSync(path.join(S,f),path.join(OUT,f),{recursive:true})}
if(WDS)for(const f of WDS.wordsFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(WND)for(const f of WND.windsFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(GNL)for(const f of GNL.lineageFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(QTS)for(const f of QTS.quotesFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(PVB)for(const f of PVB.proverbsFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(BFL)for(const f of BFL.butterflyFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(SND){fs.mkdirSync(path.join(OUT,'snd'),{recursive:true});for(const f of SND.soundFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f))}
if(LRN){for(const f of LRN.learnFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f));if(LRN.learnSounds.length)fs.mkdirSync(path.join(OUT,'snd'),{recursive:true});for(const f of LRN.learnSounds)fs.copyFileSync(path.join(S,f),path.join(OUT,f))}
if(LIVE)for(const f of['live.js','live.css'])fs.copyFileSync(path.join(S,f),path.join(OUT,f));for(const f of['live-pic','live-loop'])if(fs.existsSync(path.join(S,f)))fs.cpSync(path.join(S,f),path.join(OUT,f),{recursive:true});
for(const f of['extremes.js','extremes.css','my.js','play.js','rec.js','memory.js','game.js','game.css','emoji.js','emoji.css','tybirth.js','tybirth-data.js','labx.js','newpages.css','icon.svg',...OGS.map(f=>'img/'+f),...(HTML?[]:['icon.png'])])fs.copyFileSync(path.join(S,f),path.join(OUT,f));
for(const f of['industry.js','industry.css','img/industry-1600.webp','img/industry-800.webp','img/industry-og.jpg'])fs.copyFileSync(path.join(S,f),path.join(OUT,f));
fs.appendFileSync(path.join(OUT,'style.css'),fs.readFileSync(path.join(S,'indoor.css'),'utf8'));
for(const f of['laws.js','laws.css'])fs.copyFileSync(path.join(S,f),path.join(OUT,f));
for(const f of['money.js','money.css','img/money-1600.webp','img/money-800.webp','img/money-og.jpg'])fs.copyFileSync(path.join(S,f),path.join(OUT,f));
for(const f of['instruments.js','instruments.css','img/instruments-1600.webp','img/instruments-800.webp','img/instruments-og.jpg'])fs.copyFileSync(path.join(S,f),path.join(OUT,f));
emojiFiles(OUT);
if(F21)for(const f of F21.FILES)fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(CUB)for(const f of CUB.cubeFiles)fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(PLN)for(const f of['planet.js','planet-sim.js','planet.css'])fs.copyFileSync(path.join(S,f),path.join(OUT,f));
if(ELV)for(const f of['elevator.js','elevator.css'])fs.copyFileSync(path.join(S,f),path.join(OUT,f));
// 재난 체험: 폴더째 복사하고, 주소 끝에 / 가 없어도 열리게 base 만 맞춘다
fs.cpSync(path.join(S,'sim'),path.join(OUT,'sim'),{recursive:true});
{const f=path.join(OUT,'sim/index.html');let h=fs.readFileSync(f,'utf8');const n=h.length;h=HTML?h.replace("docs:'../'","docs:'../',ext:'.html'").replace('class="logo" href="../"','class="logo" href="../index.html"'):h.replace('<base href="./">','<base href="/sim/">').replace('</head>',`<link rel="canonical" href="${site}/sim"><meta name="robots" content="max-image-preview:large"><meta property="og:type" content="website"><meta property="og:site_name" content="${NAME}"><meta property="og:title" content="재난 체험 | ${NAME}"><meta property="og:description" content="바닷가 도시에 태풍, 쓰나미, 산불 같은 날씨 재난을 일으켜 봅니다."><meta property="og:url" content="${site}/sim"><meta property="og:image" content="${site}/img/sim-og.jpg"><meta name="twitter:card" content="summary_large_image">\n<script type="application/ld+json">${json(graph({url:'sim',title:'재난 체험',desc:h.match(/name="description" content="([^"]*)/)[1],og:'sim-og.jpg',site,checked:NEWEST}))}</script>\n${COUNT}</head>`);if(h.length===n)fail('sim/index.html 의 이음 자리가 바뀌었다');fs.writeFileSync(f,h)}
// 찾기와 미리보기에 쓰는 목록(data.js), 본문 찾기용 글(text.js, 찾기를 열 때만 받는다)
fs.writeFileSync(path.join(OUT,'data.js'),'window.WW='+json({cats:{...CATS,...TNAME},old:OLD,regs:REGIONS,genres:GENRES,works:WORKS,nav:NAV,items:ALL.map(d=>({s:d.slug,h:L(d.slug),t:d.title,k:d.hook,i:'img/'+d.img,a:d.alt,c:d.topic,r:d.region,e:d.genre,w:workOf(d),o:spaceOf(d),g:d.tags,n:d.names,p:d.place||'',y:eraOf(yearOf(d)),yy:yearOf(d)||0,m:mins(d)})),days:days.map(({m,d,y,t,s,o})=>o?[m,d,y||0,t,s,1]:[m,d,y||0,t,s])})+';\n');
// 하위 소재와 나라도 태그처럼 찾히게 붙인다(색인에서 「모든 문서」로 이어 주는 주소가 t= 를 쓴다)
fs.appendFileSync(path.join(OUT,'data.js'),`WW.sub=${json(ALL.map(d=>[...new Set([subName(d),['kr','world','polar'].includes(d.region)?'':nationOf(d)])].filter(x=>x&&!d.tags.includes(x))))};WW.items.forEach(function(x,i){x.g=x.g.concat(WW.sub[i])});\n`);
fs.writeFileSync(path.join(OUT,'text.js'),'window.WWT='+json(Object.fromEntries(ALL.map(d=>[d.slug,[d.lead,...d.facts.flat(),R[d.slug].plain].join('\n')])))+';\n');
// 글꼴: 공식 배포본의 조각 파일을 고치지 않고, 화면에 나오는 글자가 든 조각만 골라 싣는다
// 메신저가 가져가는 대표 그림은 온 주소여야 한다. og 줄이나 공유 단추(share.js)가 빠진 게임 쪽에는 여기서 채운다
if(ARCADE.length)for(const[g,,t,n]of[['','','날씨 미니게임',''],...ARCADE]){const f=path.join(OUT,'arcade',g,'index.html');if(!fs.existsSync(f))continue;let h=fs.readFileSync(f,'utf8');const base=`${site}/arcade/${g&&g+'/'}`;
 if(!h.includes('property="og:image"'))h=h.replace('</title>',`</title>\n<meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(n)}"><meta property="og:image" content="poster.webp">`);
 h=h.replace(/(property="og:image" content=")(?!https?:)([^"]+)/,(_,a,p)=>a+base+p);if(g&&SHR&&!h.includes('share.js"'))h=h.replace('<script type="module" src="main.js">','<script src="../../share.js"></script>\n$&');fs.writeFileSync(f,h)}
if(KAKAO)for(const f of['sim/index.html','arcade/index.html',...ARCADE.map(g=>`arcade/${g[0]}/index.html`)].map(f=>path.join(OUT,f)).filter(f=>fs.existsSync(f)))fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/<meta charset="?utf-8"?>/i,m=>m+'\n'+KAKAO.trim()));
const text=Object.values(pages).join('')+(SHR?fs.readFileSync(path.join(S,'share.js'),'utf8'):'')+(QZ?fs.readFileSync(path.join(S,'quiz.js'),'utf8'):'')+(LRN?LRN.learnFiles.map(f=>fs.readFileSync(path.join(S,f),'utf8')).join(''):'')+(ARCADE.length?fs.readdirSync(path.join(S,'arcade'),{recursive:true}).filter(f=>/\.(js|html)$/.test(f)).map(f=>fs.readFileSync(path.join(S,'arcade',f),'utf8')).join(''):'')+[BFL&&'butterfly.js',TRL&&'trial.js',DBT&&'debate.js',DET&&'detective.js',FKS&&'fakes.js',MSM&&'museum.js',OWD&&'worlds.js',XBD&&'bodies.js',THAT&&'thatday.js',WF&&'forecaster.js',WDS&&'words.js',SND&&'loop.js',SND&&'sound.js',PLN&&'planet.js',CUB&&'cube.js'].filter(Boolean).map(f=>fs.readFileSync(path.join(S,f),'utf8')).join('')+(THAT?THAT.thatData(docs):'')+fs.readFileSync(path.join(OUT,'app.js'),'utf8')+fs.readFileSync(path.join(S,'my.js'),'utf8')+fs.readFileSync(path.join(S,'play.js'),'utf8')+fs.readFileSync(path.join(S,'rec.js'),'utf8')+fs.readFileSync(path.join(S,'memory.js'),'utf8')+fs.readFileSync(path.join(S,'game.js'),'utf8')+(LIVE?fs.readFileSync(path.join(S,'live.js'),'utf8'):'')+(SPACE?fs.readFileSync(path.join(S,'orbit.js'),'utf8'):'')+fs.readFileSync(path.join(S,'extremes.js'),'utf8')+fs.readFileSync(path.join(S,'emoji.js'),'utf8')+fs.readFileSync(path.join(S,'labx.js'),'utf8')+fs.readFileSync(path.join(S,'companies.js'),'utf8')+fs.readFileSync(path.join(S,'tybirth.js'),'utf8')+fs.readFileSync(path.join(S,'tybirth-data.js'),'utf8')+fs.readFileSync(path.join(OUT,'data.js'),'utf8')+['index.html',...fs.readdirSync(path.join(S,'sim/js'),{recursive:true}).filter(f=>f.endsWith('.js')).map(f=>'js/'+f)].map(f=>fs.readFileSync(path.join(S,'sim',f),'utf8')).join(''),cps=[...new Set([...text].map(c=>c.codePointAt(0)))];
// 아티팩트 미리보기는 파일을 512개까지만 받는다. 그래서 미리보기 판에서만 하멜릿 조각 일흔 개를 CSS 하나(fonts-h.css)에 담아 뒤늦게 붙인다
let css='',cssH='',nf=0;
for(const f of['pretendard','hahmlet'])for(const b of fs.readFileSync(path.join(S,'fonts',f,'source.css'),'utf8').match(/@font-face\s*{[^}]*}/g)){
 const rg=b.match(/unicode-range:\s*([^;]+);/)[1].split(',').map(r=>{const[a,z]=r.trim().slice(2).split('-');return[parseInt(a,16),parseInt(z||a,16)]});
 if(!cps.some(c=>rg.some(([a,z])=>c>=a&&c<=z)))continue;
 const file=b.match(/url\(([^)]+)\)/)[1].split('/').pop(),to=`${f}-${file.replace(/^.*?subset\.|^hahmlet-/,'')}`;
 if(HTML&&f==='hahmlet'){nf++;cssH+=b.replace(/url\([^)]+\)/,`url(data:font/woff2;base64,${fs.readFileSync(path.join(S,'fonts',f,file)).toString('base64')})`)+'\n';continue}
 fs.copyFileSync(path.join(S,'fonts',f,file),path.join(OUT,'fonts',to));nf++;css+=b.replace(/url\([^)]+\)/,`url(fonts/${to})`)+'\n'}
fs.writeFileSync(path.join(OUT,'fonts.css'),css);if(HTML)fs.writeFileSync(path.join(OUT,'fonts-h.css'),cssH);
for(const f of['pretendard','hahmlet'])fs.copyFileSync(path.join(S,'fonts',f,'LICENSE.txt'),path.join(OUT,'fonts',`LICENSE-${f}.txt`));
if(!HTML){
 fs.writeFileSync(path.join(OUT,'sitemap.xml'),sitemap({pages,docs,site,checked:NEWEST,more:ARCADE.length?['arcade/',...ARCADE.map(g=>`arcade/${g[0]}/`)]:[]}));
 fs.writeFileSync(path.join(OUT,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
 fs.writeFileSync(path.join(OUT,'rss.xml'),rss({all:ALL,first:FIRST,site,name:NAME,cats:CATS}));
 {const k=keyFile(process.env.INDEXNOW_KEY);if(k)fs.writeFileSync(path.join(OUT,k[0]),k[1])}
 // AI와 프로그램이 가져가는 판
 const O={docs,site,cats:CATS,regions:REGIONS,genres:GENRES},md=ALL.map(d=>[d.slug,toMd(d,O)]);for(const[k,t]of md)fs.writeFileSync(path.join(OUT,k+'.md'),t);
 fs.writeFileSync(path.join(OUT,'llms.txt'),llms({all:ALL,cats:CATS,site,n:ALL.length})+llmsPages({pages,docs,site}));fs.writeFileSync(path.join(OUT,'llms-full.txt'),md.map(x=>x[1]).join('\n---\n\n'));
 const src=d=>d.src.map(([name,url])=>({name,url})),put=(f,items)=>fs.writeFileSync(path.join(OUT,'data',f),JSON.stringify({name:'날씨위키',alternateName:'Weather WIKI',url:site,checked:CHECKED,cite:'문서 이름과 주소, 확인한 날을 함께 적어 주세요',items},null,1)+'\n');fs.mkdirSync(path.join(OUT,'data'));
 put('records.json',recs.map(r=>({scope:r.scope,what:r.what,value:r.v,where:r.where,note:r.note,title:r.d.title,url:`${site}/${r.slug}`,sources:src(r.d)})));
 put('docs.json',ALL.map(d=>({title:d.title,names:d.names,url:`${site}/${d.slug}`,markdown:`${site}/${d.slug}.md`,category:CATS[d.cat],genre:d.genre.map(g=>GENRES[g]),region:REGIONS[d.region],place:d.place||'',geo:d.geo||null,summary:overview(d),facts:Object.fromEntries(d.facts),tags:d.tags,checked:d.checked,sources:src(d)})));
 put('days.json',days.map(x=>({month:x.m,day:x.d,year:x.y||null,event:x.t,url:`${site}/${x.s}`})));
 fs.copyFileSync(path.join(S,'vercel.json'),path.join(OUT,'vercel.json'));
}
// 화면에 적은 그림과 영상이 묶음에 다 들었는지 본다
for(const[k,h]of Object.entries(pages))for(const f of new Set(h.match(/(?:img|video)\/[\w-]+\.(?:webp|jpg|mp4)/g)))if(!fs.existsSync(path.join(OUT,f)))fail(`${k}: ${f} 이 묶음에 없다`);
console.log(path.basename(OUT),`문서 ${ALL.length}개`,`${Object.keys(pages).length}쪽`,'연결',ALL.reduce((a,d)=>a+R[d.slug].links.size,0),'글꼴 조각',nf);
