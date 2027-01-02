// 검색과 AI 가 쪽을 알아보게 하는 것: 제목 · 설명 다듬기, 구조화 데이터, 쪽마다 다른 공유 그림, 사이트맵, 없는 주소 안내
// 화면에 없는 말을 여기에만 넣지 않는다. 새 쪽은 KIND 에 한 줄 적으면 되고, 안 적어도 기본값(WebPage)이 들어간다
const EN='Weather WIKI';
const org=site=>({'@type':'Organization','@id':site+'/#org',name:'날씨위키',alternateName:EN,url:site+'/',logo:{'@type':'ImageObject',url:site+'/icon.png',width:512,height:512},publishingPrinciples:site+'/about'});
// 제목: 이름만으로는 무슨 글인지 모르니 부제를 붙인다. 둘을 합쳐 34자를 넘으면 검색 결과에서 잘리므로 이름만 쓴다
export const docTitle=d=>(d.title+d.hook).length<=34?`${d.title}: ${d.hook}`:d.title;
// 설명: 160자를 넘으면 문장이 끝나는 곳에서 자른다. 첫 문장이 더 길면 첫 문장만 쓴다
export function brief(s,max=160){if(s.length<=max)return s;const l=s.split(/(?<=[다요]\.)\s+/);let o=l[0];for(const x of l.slice(1)){if((o+' '+x).length>max)break;o+=' '+x}return o}
// 쪽마다 [종류, 쪽 이름, 공유 그림이 따로 있나]
const KIND={'weather-cube':['WebApplication','나만의 날씨 유리큐브'],quotes:['CollectionPage','옛사람의 날씨 명언'],lineage:['CollectionPage','기상과학 계보도'],winds:['CollectionPage','바람 이름 지도'],quiz:['LearningResource','오늘의 날씨 세 문제'],learn:['LearningResource','날씨 배움터'],'learn-play':['LearningResource','날씨 놀이터'],'learn-exp':['LearningResource','집에서 하는 날씨 실험'],'learn-data':['LearningResource','날씨 탐구실'],sounds:['CollectionPage','날씨 소리 듣기'],'loop-studio':['WebApplication','날씨 루프 스튜디오'],butterfly:['WebPage','날씨 나비효과'],proverbs:['CollectionPage','나라별 날씨 속담'],words:['CollectionPage','날씨 단어 사전'],forecaster:['LearningResource','그날의 예보관'],trial:['WebPage','날씨 속설 재판'],debate:['WebPage','날씨 토론'],'make-a-planet':['WebPage','행성 빚기'],detective:['WebPage','날씨 탐정'],'fake-photos':['WebPage','가짜 날씨 사진 가려내기'],museum:['WebPage','사라진 날씨 박물관'],'other-bodies':['WebPage','다른 몸으로 겪는 날씨'],'forecast-2100':['WebPage','2100년의 일기예보'],'other-worlds':['WebPage','지구 밖 일기예보'],'that-day':['WebPage','오늘, 그날의 날씨'],where:['WebPage','여기가 어디게'],'space-day':['WebPage','우주에서 본 그날'],'sky-elevator':['WebPage','하늘 엘리베이터'],companies:['CollectionPage','세계의 날씨기업'],emoji:['CollectionPage','날씨 이모티콘'],topics:['CollectionPage','갈래로 찾기',1],docs:['CollectionPage','모든 문서',1],records:['','라이브 날씨와 기록',1],calendar:['CollectionPage','날씨 달력'],numbers:['WebPage','숫자로 보는 날씨위키',1],about:['AboutPage','만드는 방법',1],
 my:['WebPage','나의 날씨'],'birthday-typhoon':['WebPage','내 생일의 태풍',1],game:['LearningResource','날씨가 바꾼 값',1],sim:['LearningResource','재난 체험'],lab:['LearningResource','날씨 실험실',1],
 industry:['CollectionPage','날씨로 일하는 산업'],indoor:['CollectionPage','기상 · 실외 · 실내'],laws:['CollectionPage','날씨 법령',1],money:['WebPage','날씨와 돈'],ask:['FAQPage','날씨에 대해 자주 묻는 것',1]};
export const OGS=Object.keys(KIND).filter(k=>KIND[k][2]).map(k=>`pg-${k}-og.jpg`);
export const ogOf=(url,og)=>KIND[url]?.[2]?`pg-${url}-og.jpg`:og;
const crumbs=(site,l)=>({'@type':'BreadcrumbList',itemListElement:[['날씨위키',''],...l].map(([name,u],i)=>({'@type':'ListItem',position:i+1,name,item:`${site}/${u}`}))});
// 쪽 하나의 구조화 데이터. ld 가 있으면 그것을 바탕으로 만든 곳과 자리를 채운다
export function graph({ld,url,title,desc,og,home,no,site,checked}){
 if(no)return null;const O=org(site),SITE={'@id':site+'/#site'},id=`${site}/${url}`;
 if(home)return{'@context':'https://schema.org','@graph':[{...ld,'@context':undefined,publisher:{'@id':O['@id']}},O]};
 if(ld?.['@graph'])return{...ld,'@graph':ld['@graph'].map(n=>n['@type']==='Article'?{...n,author:O,publisher:O}:n)};
 const[type,name]=KIND[url]||['WebPage',title.split(' | ')[0]];
 const page=ld?{...ld,'@context':undefined}:{'@type':type};
 return{'@context':'https://schema.org','@graph':[{...page,'@id':id+'#page',name:page.name||name,description:page.description||desc,url:id,inLanguage:'ko',image:`${site}/img/${og}`,dateModified:page.dateModified||checked,isAccessibleForFree:true,isPartOf:page.isPartOf||SITE,...(page['@type']==='Dataset'?{creator:O}:{publisher:O})},crumbs(site,[[name,url]])]};
}
// 사이트맵: 지은 쪽을 그대로 싣는다. 새 쪽을 더해도 여기를 고칠 일이 없다. 검색에서 뺀 쪽(noindex)은 빠진다. 글에는 표지 그림을 함께 적는다
export function sitemap({pages,docs,site,checked,more=[]}){
 const l=[...Object.keys(pages).filter(k=>!pages[k].includes('<meta name="robots" content="noindex"')),'sim',...more].map(k=>k==='index'?'':k),x=u=>docs.get(u);
 l.sort((a,b)=>!!x(a)-!!x(b));
 return`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${l.map(u=>`<url><loc>${site}/${u}</loc><lastmod>${x(u)?.checked||checked}</lastmod>${x(u)?`<image:image><image:loc>${site}/img/${x(u).img}-1600.webp</image:loc></image:image>`:''}</url>`).join('\n')}\n</urlset>\n`}
// 옛 주소나 틀린 주소로 온 사람에게 보여 주는 쪽(404.html). 어느 깊이의 주소에서도 열리게 base 를 맞춘다
export const lost=({L,cards})=>({url:'404',no:1,title:'이 주소에는 글이 없습니다 | 날씨위키',og:'world-og.jpg',desc:'주소가 바뀌었거나 없는 쪽입니다.',
 body:`<div class="wrap" style="padding-block:clamp(40px,7vw,88px)"><h1>이 주소에는 글이 없습니다</h1><p class="lead">주소가 바뀌었거나 잘못 적혔을 수 있습니다. 위쪽 돋보기로 찾아보거나 아래에서 골라 보세요.</p><p style="display:flex;flex-wrap:wrap;gap:8px;margin:22px 0 44px"><a class="btn go" href="./">첫 화면으로</a><a class="btn line" href="${L('docs')}">모든 문서</a><a class="btn line" href="${L('ask')}">자주 묻는 것</a></p><div class="grid">${cards}</div></div>`});
// llms.txt 에 붙이는 「글이 아닌 쪽」 목록. 쪽의 제목과 설명을 그대로 쓴다
export const llmsPages=({pages,docs,site})=>`\n## 표와 도구\n${Object.keys(pages).filter(k=>k!=='index'&&!docs.has(k)&&!pages[k].includes('content="noindex"')).map(k=>{const g=r=>pages[k].match(r)[1];return`- [${g(/<title>(.*?)(?: \| .*)?<\/title>/)}](${site}/${k}): ${g(/name="description" content="(.*?)"/)}`}).join('\n')}\n`;
