// 나라별 날씨 속담 점검: node tools/check-proverbs.mjs
// 빠진 칸 · 겹친 속담 · 없는 나라와 출처 · 쓰지 않는 말 · 묶음의 크기 · 아직 없는 글을 본다
import{CONT,KIND,VERD,LAND_OF,SRC,SAME,RAW,COUNT,COPT}from'../src/proverbs-data.mjs';
import{proverbsPage}from'../src/proverbs.mjs';
import{load}from'../check.mjs';
const BAN=/꼬꼬무|나무위키|케이웨더|웰비안|KWeather|wellbian|충격적|경악|소름|ㅋㅋ|ㄷㄷ|[—]|…|!!|세계 최초|세계 최대/i;
const e=[],seen=new Set,used=new Set,docs=await load(),no=new Set,lands=new Set;
for(const r of RAW){const[c,o,t,m,k,v,w,s,g,d]=r,b=x=>e.push(`${c} ${o.slice(0,24)}: ${x}`);lands.add(c);used.add(s);
 if(r.length!==10)b('칸 수 '+r.length);if(!LAND_OF[c])b('나라');if(!SRC[s])b('출처 '+s);if(!KIND[k])b('갈래');if(v&&!VERD[v])b('맞는지');if(!!v!==!!w)b('맞는지와 까닭이 짝이 아님');if(g&&!SAME[g])b('묶음 '+g);
 if(seen.has(c+o))b('겹침');seen.add(c+o);if(!m||!/[.]$/.test(m)||w&&!/[.]$/.test(w))b('마침표');if(c!=='kr'&&!t)b('옮김 없음');if(t!=='@'&&t&&!/[가-힣]/.test(t))b('옮김이 한글이 아님');
 const ko=[t,m,w].join(' ');if(BAN.test(ko))b('쓰지 않는 말 '+ko.match(BAN)[0]);if(d&&!docs.has(d))no.add(d)}
for(const c of COUNT){used.add(c[6]);if(!LAND_OF[c[0]]||!SRC[c[6]]||c[3]>c[4]||c[4]>100)e.push('세어 본 속담 '+c[1])}
for(const k in LAND_OF){const[,,l,g,a,o]=LAND_OF[k];if(!lands.has(k))e.push('속담 없는 나라 '+k);if(!CONT[g]||!l||Math.abs(a)>70||Math.abs(o)>180)e.push('나라 칸 '+k)}
for(const k in SAME){const n=new Set(RAW.filter(r=>r[8]===k).map(r=>r[0])).size;if(n<2)e.push(`묶음 ${k} 이 ${n}곳뿐`);if(SAME[k][3]&&!docs.has(SAME[k][3]))no.add(SAME[k][3])}
used.add('eg1').add('eg2');for(const k in SRC){if(!used.has(k))e.push('쓰지 않은 출처 '+k);if(!SRC[k][1].startsWith('https://'))e.push('https 아님 '+k)}
if(COPT.length!==12)e.push('콥트력 달 수');
const h=proverbsPage({L:s=>s,esc:s=>s,docs}).body,ids=[...h.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)e.push('겹친 자리 이름');
for(const m of h.matchAll(/href="#([^"]+)"/g))if(!ids.includes(m[1]))e.push('없는 자리 #'+m[1]);if(h.includes('@ALT@')||h.includes('undefined'))e.push('빈 칸이 쪽에 남음');
if(e.length){console.log(e.join('\n'));process.exitCode=1}
console.log(`${e.length?'✗':'✓'} ${lands.size}곳 · 속담 ${RAW.length}개 · 맞는지 적은 것 ${RAW.filter(r=>r[5]).length} · 출처 ${Object.keys(SRC).length} · 묶음 ${Object.keys(SAME).map(k=>RAW.filter(r=>r[8]===k).length).join('/')} · 아직 없는 글 ${[...no].join(' ')||'0'}`);
