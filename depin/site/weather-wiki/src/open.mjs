// 사람 말고 AI와 프로그램이 가져가는 판: 문서마다 .md, 목록 llms.txt, 값 표 data/*.json
// 화면에 없는 말을 여기에만 넣지 않는다. 모든 값은 문서에서 나온다
import{FIGS}from'./figs.mjs';
import{CMP,LABS}from'./play.mjs';
const cell=s=>s.replace(/\|/g,'\\|');
export function toMd(d,{docs,site,cats,regions,genres}){
  const inl=s=>s.replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g,(_,k,t)=>`[${t||docs.get(k)?.title||k}](${site}/${k})`).replace(/\s*\[\*([^\]]+)\]/g,(_,t)=>` (덧붙임: ${t.trim()})`);
  const L=d.body.replace(/\r/g,'').split('\n').map(s=>s.trim()),o=[];let i=0;
  const take=(p,f)=>{const r=[];while(i<L.length&&L[i].startsWith(p))r.push(f(L[i++].slice(p.length).trim()));return r};
  const row=r=>'| '+r.map(cell).join(' | ')+' |',table=r=>[row(r[0]),row(r[0].map(()=>'---')),...r.slice(1).map(row)].join('\n');
  while(i<L.length){const l=L[i];let m;
    if(!l){i++;continue}
    if((m=l.match(/^===\s*(.+?)\s*=*$/))){o.push('### '+m[1]);i++}
    else if((m=l.match(/^==\s*(.+?)\s*=*$/))){o.push('## '+m[1]);i++}
    else if(l.startsWith('||'))o.push(table(take('||',s=>s.replace(/\|\|$/,'').split('||').map(x=>inl(x.trim())))));
    else if(l.startsWith('* '))o.push(take('* ',s=>'- '+inl(s)).join('\n'));
    else if(l.startsWith('@ '))o.push(take('@ ',s=>{const[t,...r]=s.split('::');return`- ${t.trim()}: ${inl(r.join('::').trim())}`}).join('\n'));
    else if(l.startsWith('> '))o.push(take('> ',s=>'> '+inl(s)).join('\n>\n'));
    else if(l.startsWith('#bars ')){const[cap,unit='']=l.slice(6).split('|').map(s=>s.trim());i++;const r=take('# ',s=>s.split('|').map(x=>x.trim()));o.push(inl(cap),table([['항목',unit||'값','덧붙임'],...r.map(([k,v,n=''])=>[k,v,n])]))}
    else if(l.startsWith('#cmp ')){const[k,a,b,cap='']=l.slice(5).split('|').map(s=>s.trim());o.push(`[비교 그림(상상도): ${a} - ${CMP[k].alt[0]} / ${b} - ${CMP[k].alt[1]}] ${inl(cap)}`);i++}
    else if(l.startsWith('#lab ')){const[k,cap='']=l.slice(5).split('|').map(s=>s.trim());o.push(`[웹에서 해 보는 실험: ${LABS[k].t}. ${LABS[k].md}] ${inl(cap)}`);i++}
    else if(l.startsWith('#fig ')){const[k,cap='']=l.slice(5).split('|').map(s=>s.trim());o.push(`[그림: ${FIGS[k].alt}] ${inl(cap)}`);i++}
    else{o.push(inl(l));i++}}
  return`# ${d.title}

> ${overview(d)}

- 갈래: ${cats[d.cat]} / 장르: ${d.genre.map(g=>genres[g]).join(', ')} / 지역: ${regions[d.region]}
${d.facts.map(([k,v])=>`- ${k}: ${v}`).join('\n')}
- 확인한 날: ${d.checked}
- 원문 주소: ${site}/${d.slug}
- 인용할 때: ${cite(d,site)}

${o.join('\n\n')}

## 출처
${d.src.map(([t,u],k)=>`[^${k+1}]: ${t} <${u}>`).join('\n')}
`}
export const cite=(d,site)=>`날씨위키, 「${d.title}」, ${site}/${d.slug} (${d.checked} 확인)`;
// 물음에 바로 답하는 글: 개요의 첫 문단(표시 기호를 뺀 것)
export function overview(d){const p=d.body.split('\n').map(s=>s.trim()).find(s=>s&&!s.startsWith('=='));return p.replace(/\[\[[a-z0-9-]+\|([^\]]+)\]\]/g,'$1').replace(/\[\^\d+\]|\s*\[\*[^\]]+\]|\*\*/g,'')}
export const llms=({all,cats,site,n})=>`# 날씨위키

> 출처를 밝힌 세계 날씨 백과사전. 기록, 재해, 현상, 역사, 인물, 문화를 문서 ${n}개로 다룹니다. 문서마다 각주로 출처를 달고 확인한 날을 적습니다. 언어는 한국어입니다.

- 문서 주소 끝에 .md 를 붙이면 표와 출처까지 담긴 글만 받을 수 있습니다. 예: ${site}/${all[0].slug}.md
- 모든 문서를 한 파일로: ${site}/llms-full.txt
- 값 모음: ${site}/data/records.json (세계와 한국의 기록), ${site}/data/docs.json (문서마다 요약, 핵심 값, 출처), ${site}/data/days.json (날짜별 날씨 사건)
- 인용할 때는 문서 이름과 주소, 확인한 날을 함께 적어 주세요.
- 지금의 예보나 특보는 다루지 않습니다.
${Object.entries(cats).map(([k,v])=>{const l=all.filter(d=>d.cat===k);return l.length?`\n## ${v}\n${l.map(d=>`- [${d.title}](${site}/${d.slug}.md): ${overview(d)}`).join('\n')}\n`:''}).join('')}`;
