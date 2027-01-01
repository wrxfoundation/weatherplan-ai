// node check-en.mjs [slug …]      영어 글이 한국어 글과 한 줄씩 맞는지 본다
// node check-en.mjs --nums [slug]  숫자가 다르게 적힌 줄을 뽑아 준다(사람이 읽고 가린다)
// node check-en.mjs --stamp        지금의 한국어 글을 기준으로 삼는다(번역을 마치거나 고친 뒤)
import fs from 'node:fs';import {loadEn,stamp,stamps,STAMPS} from './src/en/load.mjs';
const HAN=/[ㄱ-ㅎ가-힣]/,lines=b=>b.split('\n').map(s=>s.trim()).filter(Boolean),cites=l=>(l.match(/\[\^\d+\]|\[\*/g)||[]).join('');
const head=l=>(l.match(/^(===|==|\|\||\*(?=\s)|@|#bars|#fig \S+|#cmp|#lab|#|>)/)||[''])[0];
// 한국어 숫자를 아라비아 숫자로 편다: 4조 2,225억 → 4222500000000
const big=s=>s.replace(/,(?=\d{3})/g,'').replace(/(?=\d)(?:(\d+(?:\.\d+)?)조)?\s*(?:(\d+(?:\.\d+)?)억)?\s*(?:(\d+(?:\.\d+)?)만)?\s*(?:(\d+(?:\.\d+)?)천)?(?:\s*(\d+))?/g,(m,a,b,c,d,e)=>a||b||c||d?' '+Math.round((+a||0)*1e12+(+b||0)*1e8+(+c||0)*1e4+(+d||0)*1e3+(+e||0))+' ':m);
const MON=['january','february','march','april','may','june','july','august','september','october','november','december'],WORD={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twelve:12,fifteen:15,seventeen:17,twenty:20,forty:40};
const clean=l=>l.replace(/\[\^\d+\]/g,'').replace(/\[\[[a-z0-9-]+\|?/g,'');
const koN=l=>new Set((big(clean(l)).match(/\d+(?:\.\d+)?/g)||[]).map(Number));
const enN=l=>{let s=clean(l).replace(/,(?=\d{3})/g,'').replace(/(\d+(?:\.\d+)?) trillion/g,(m,a)=>Math.round(a*1e12)).replace(/(\d+(?:\.\d+)?) billion/g,(m,a)=>Math.round(a*1e9)).replace(/(\d+(?:\.\d+)?) million/g,(m,a)=>Math.round(a*1e6));
 const o=new Set((s.match(/\d+(?:\.\d+)?/g)||[]).map(Number));s.toLowerCase().split(/[^a-z]+/).forEach(w=>{const m=MON.findIndex(x=>x===w||(w.length===3&&x.startsWith(w)));if(m>=0)o.add(m+1);if(WORD[w])o.add(WORD[w])});return o};
export function lintEn(d){const e=[],{ko,raw}=d,A=lines(raw.body),B=lines(ko.body);
 for(const k of['title','hook','lead','tags','names','alt','key','keyLabel','facts','days','body','tail','src'])if(!raw[k])e.push(k+' 없음');
 if(e.length)return e;
 if(ko.place&&!raw.place)e.push('place 없음');
 for(const[k,a,b]of[['facts',raw.facts.length,ko.facts.length],['days',raw.days.length,(ko.days||[]).length],['src',raw.src.length,ko.src.length],['본문 줄',A.length,B.length]])if(a!==b)e.push(`${k} 수가 다름 ${a} ≠ ${b}`);
 for(let i=0;i<Math.min(A.length,B.length);i++){const at=`본문 ${i+1}째 줄`;
  if(head(A[i])!==head(B[i]))e.push(`${at}: 줄 종류가 다름 ${head(A[i])} ≠ ${head(B[i])}`);
  const x=cites(A[i]).replace(/\[\*/g,'*'),y=cites(B[i]).replace(/\[\*/g,'*');if(x!==y)e.push(`${at}: 각주가 다름 ${x||'없음'} ≠ ${y||'없음'}`);
  if(/^# /.test(A[i])&&A[i].split('|')[1]?.trim()!==B[i].split('|')[1]?.trim())e.push(`${at}: 막대 값이 다름`)}
 const all=[raw.title,raw.hook,raw.lead,...raw.tags,raw.place||'',...raw.names,raw.alt,...raw.key,raw.keyLabel,...raw.facts.flat(),...raw.days,raw.body,raw.tail,...raw.src];
 for(const s of all){for(const l of s.split('\n')){if(HAN.test(l.replace(/\([^)]*\)/g,'')))e.push('괄호 밖에 한글이 남음: '+l.slice(0,60));if(/[—–]/.test(l))e.push('긴 줄표: '+l.slice(0,60));if(/!!|\b(amazing|incredible|stunning|world-class|must-see)\b/i.test(l)&&!/^>/.test(l))e.push('부풀린 말: '+l.slice(0,60))}}
 for(const m of raw.body.matchAll(/\[\[([a-z0-9-]+)\]\]/g))e.push('이름표 없는 연결 '+m[1]);
 if(/^> /m.test(raw.body)&&raw.quotes!=='original')e.push("따온 말(>)이 있으면 영어 원문과 맞춰 보고 quotes:'original' 을 적는다");
 return e}
if(process.argv[1]?.endsWith('check-en.mjs')){const a=process.argv.slice(2),pick=a.filter(x=>!x.startsWith('--')),docs=[...(await loadEn()).values()].filter(d=>!pick.length||pick.includes(d.slug)),st=stamps();let bad=0;
 if(a.includes('--nums')){for(const d of docs){const p=[['lead',d.raw.lead,d.ko.lead],['key',d.raw.key.join(' ')+' '+d.raw.keyLabel,d.ko.key.join(' ')+' '+d.ko.keyLabel],...d.raw.facts.map((f,i)=>['facts',f.join(' '),d.ko.facts[i].join(' ')]),...d.raw.days.map((f,i)=>['days',f,d.ko.days[i][2]])],A=lines(d.raw.body),B=lines(d.ko.body);A.forEach((l,i)=>p.push([i+1,l,B[i]||'']));
  for(const[at,x,y]of p){const X=enN(x),Y=koN(y),no=[...Y].filter(n=>!X.has(n)),ex=[...X].filter(n=>!Y.has(n));if(no.length||ex.length)console.log(`${d.slug} ${at}: 영어에 없음 [${no}] 영어에만 [${ex}]\n   ${clean(x).slice(0,420)}\n   ${clean(y).slice(0,260)}`)}}process.exit()}
 for(const d of docs){const e=lintEn(d);if(e.length){bad++;console.log('✗',d.slug,'\n  '+e.join('\n  '))}else console.log('✓',d.slug,st[d.slug]&&st[d.slug]!==stamp(d.ko)?'(한국어 글이 바뀜: 다시 맞춰 볼 것)':'')}
 if(a.includes('--stamp')&&!bad){for(const d of docs)st[d.slug]=stamp(d.ko);fs.writeFileSync(STAMPS,JSON.stringify(Object.fromEntries(Object.entries(st).sort()),null,1)+'\n');console.log('기준 적음',docs.length)}
 console.log(`영어 글 ${docs.length}편, 고칠 것 ${bad}편`);if(bad)process.exitCode=1}
