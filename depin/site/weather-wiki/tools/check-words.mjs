// 날씨 단어 사전 점검: node tools/check-words.mjs
// 빠진 칸 · 겹친 낱말 · 없는 견줄 말 · 없는 글 · 쓰지 않는 말 · 출처 표시를 본다. 글이 아직 합쳐지지 않았으면 그 연결은 쪽에서 저절로 빠진다
import{KINDS,SRC,RAW,SAY}from'../src/words-data.mjs';
import{WORDS,wordsPage}from'../src/words.mjs';
import{load}from'../check.mjs';
const BAN=/꼬꼬무|나무위키|케이웨더|웰비안|KWeather|wellbian|충격적|경악|소름|ㅋㅋ|ㄷㄷ|[—–]|…|!!|세계 최초|세계 최대/i;
const e=[],W=new Set(RAW.map(r=>r[0])),seen=new Set,docs=await load();let no=new Set,see=0,link=0;
for(const r of RAW){const[w,,,k,def,s,d,src]=r,b=m=>e.push(w+': '+m);
 if(r.length!==8)b('칸 수 '+r.length);if(seen.has(w))b('겹침');seen.add(w);if(!KINDS[k])b('갈래 '+k);if(!def)b('뜻 없음');
 if(!src||[...src].some(c=>!SRC[c]))b('출처 '+src);if(BAN.test(r.join(' ')))b('쓰지 않는 말 '+r.join(' ').match(BAN)[0]);
 if(!/^[가-힣 ]+$/.test(w))b('한글이 아닌 낱말');if(!/[.」]$/.test(def))b('마침표 없음');
 for(const x of s?s.split(','):[]){see++;if(!W.has(x)||x===w)b('견줄 말 '+x)}
 for(const x of d?d.split(','):[]){link++;if(!docs.has(x))no.add(x)}}
for(const w in SAY)if(!W.has(w))e.push('고장말의 낱말 '+w);
const h=wordsPage({L:s=>s,esc:s=>s,docs}).body,ids=[...h.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)e.push('겹친 자리 이름');
for(const m of h.matchAll(/href="#([^"]+)"/g))if(!ids.includes(m[1]))e.push('없는 자리 #'+m[1]);
if(e.length){console.log(e.join('\n'));process.exitCode=1}
console.log(`${e.length?'✗':'✓'} 낱말 ${WORDS.length}개 · 고장말 ${Object.keys(SAY).length}개 낱말 · 견줄 말 ${see} · 글 연결 ${link-0}곳 가운데 아직 없는 글 ${no.size}편`);
