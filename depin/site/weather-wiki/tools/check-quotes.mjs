// 옛사람의 날씨 명언 점검: node tools/check-quotes.mjs
// 빠진 칸 · 겹친 말 · 없는 사람과 출처 · 쓰지 않는 말 · 쪽 안의 자리 이름 · 아직 없는 글을 본다
import{SKY,KIND,ERA,WHO,SRC,Q,TRUE,SAIL}from'../src/quotes-data.mjs';
import{quotesPage}from'../src/quotes.mjs';
import{load}from'../check.mjs';
const BAN=/꼬꼬무|나무위키|위키백과|위키인용|케이웨더|웰비안|KWeather|wellbian|충격적|경악|소름|ㅋㅋ|ㄷㄷ|[—]|…|!!|세계 최초|세계 최대/i;
const e=[],ids=new Set,says=new Set,used=new Set,ppl=new Set,docs=await load(),no=new Set;
for(const q of Q){const b=x=>e.push(`${q.id}: ${x}`);if(ids.has(q.id))b('겹친 이름');ids.add(q.id);if(says.has(q.t))b('겹친 말');says.add(q.t);used.add(q.u);ppl.add(q.p);
 if(!/^[a-z0-9-]+$/.test(q.id)||/^s-|^(day|read|who|true|dh)$/.test(q.id))b('이름 꼴');if(!SKY[q.s])b('하늘');if(!KIND[q.k])b('갈래');if(!WHO[q.p])b('사람');if(!SRC[q.u])b('출처');if(!q.w)b('실린 곳');
 if(!q.o&&q.l!=='ko')b('원문 없음');if(!/[.?]$/.test(q.t)&&!/[가-힣]$/.test(q.t)||!/[.]$/.test(q.m))b('마침표');if(!/[가-힣]/.test(q.t))b('옮김이 한글이 아님');
 const ko=[q.t,q.m,q.w].join(' ');if(BAN.test(ko))b('쓰지 않는 말 '+ko.match(BAN)[0]);if(q.d&&!docs.has(q.d))no.add(q.d)}
for(const p in WHO){const w=WHO[p];if(!ppl.has(p))e.push('말 없는 사람 '+p);if(!ERA[w[2]]||w.length!==4)e.push('사람 칸 '+p);const[y,c]=[w[3],w[2]];if(c!==(y<0?'a':y<=1000?'b':y<=1700?'c':'d'))e.push('시대와 차례 '+p)}
for(const k in SRC){if(!used.has(k))e.push('쓰지 않은 출처 '+k);if(!SRC[k][1].startsWith('https://'))e.push('https 아님 '+k)}
for(const[t,w,ok,m,s,d]of TRUE){if(typeof s==='string'?!ids.has(s.slice(1)):!s[1].startsWith('https://'))e.push('가려내기 출처 '+t);if(!!ok!==(typeof s==='string'))e.push('가려내기 답 '+t);if(BAN.test(t+w+m))e.push('쓰지 않는 말 '+t);if(d&&!docs.has(d))no.add(d)}
if(!SAIL[0].startsWith('https://'))e.push('돛');
const gcd=(a,b)=>b?gcd(b,a%b):a;if(gcd(29,Q.length)!==1)e.push('오늘의 한마디가 모든 말을 돌지 못함(quotes.js 의 29 를 바꿀 것)');
const h=quotesPage({L:s=>s,esc:s=>s,docs}).body,at=[...h.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);if(new Set(at).size!==at.length)e.push('겹친 자리 이름');
for(const m of h.matchAll(/href="#([^"]+)"/g))if(!at.includes(m[1]))e.push('없는 자리 #'+m[1]);if(h.includes('undefined'))e.push('빈 칸이 쪽에 남음');
if(e.length){console.log(e.join('\n'));process.exitCode=1}
console.log(`${e.length?'✗':'✓'} 사람 ${Object.keys(WHO).length} · 말 ${Q.length} · 하늘 ${Object.keys(SKY).map(k=>Q.filter(q=>q.s===k).length).join('/')} · 갈래 ${Object.keys(KIND).map(k=>Q.filter(q=>q.k===k).length).join('/')} · 출처 ${Object.keys(SRC).length} · 가려내기 ${TRUE.length} · 아직 없는 글 ${[...no].join(' ')||'0'}`);
