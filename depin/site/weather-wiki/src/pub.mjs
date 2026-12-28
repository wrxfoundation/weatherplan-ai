// 공개판(www/)에만 들어가는 것: 방문 세기 · 검색 도구 확인 표시 · 새 글 알림(RSS) · 네이버에 알릴 때 쓰는 확인 파일
import {esc} from './markup.mjs';import {overview} from './open.mjs';
// 방문 세기(Vercel Web Analytics). 쿠키를 쓰지 않는다. 주소에서 ? 와 # 뒤는 떼고 보낸다. Vercel 에서 Analytics 를 켜기 전에는 아무것도 세지 않는다
export const COUNT=`<script>window.va=function(){(window.vaq=window.vaq||[]).push(arguments)};va('beforeSend',function(e){return Object.assign({},e,{url:e.url.split(/[?#]/)[0]})})</script><script defer src="/_vercel/insights/script.js"></script>\n`;
// 검색 도구의 소유 확인 값은 build.mjs 의 CONFIG.verify 에 적는다. 누구나 볼 수 있는 값이라 감추지 않아도 된다
export const verify=v=>[['google-site-verification',v.google],['naver-site-verification',v.naver]].filter(x=>x[1]).map(([n,c])=>`<meta name="${n}" content="${esc(c)}">\n`).join('');
const rfc=d=>new Date(d+'T00:00:00+09:00').toUTCString();
const x=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
// 확인한 날이 늦은 글부터, 같은 날이면 나중에 더한 글이 먼저
export function rss({all,first,site,name,cats}){
 const l=[...all].sort((a,b)=>b.checked.localeCompare(a.checked)||first.has(a.slug)-first.has(b.slug)||a.slug.localeCompare(b.slug)).slice(0,50);
 return`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${x(name)}</title><link>${site}/</link><description>출처를 밝힌 세계 날씨 이야기</description><language>ko</language>
<atom:link href="${site}/rss.xml" rel="self" type="application/rss+xml"/>
${l.map(d=>`<item><title>${x(d.title)}: ${x(d.hook)}</title><link>${site}/${d.slug}</link><guid isPermaLink="true">${site}/${d.slug}</guid><category>${x(cats[d.cat])}</category><pubDate>${rfc(d.checked)}</pubDate><description>${x(overview(d))}</description></item>`).join('\n')}
</channel></rss>
`}
// 네이버가 우리 사이트가 맞는지 보는 파일. 값은 저장소에 두지 않고 INDEXNOW_KEY 로 받는다
export function keyFile(k){if(!k)return null;if(!/^[A-Za-z0-9-]{8,128}$/.test(k))throw new Error('INDEXNOW_KEY 는 영문자 · 숫자 · - 로 8~128자');return[k+'.txt',k]}
