// 현상 글의 원리 그림. 글 파일을 고치지 않고, 글을 읽은 뒤(check.mjs 의 load) 정해 둔 자리에 #fig 한 줄을 끼운다
// 그림은 src/figs-more/*.mjs 에 한 묶음씩. 하나는 M(글 slug, 자리, 높이, alt, 설명[^출처], 그림)
//  자리: '소제목 조각' → 그 소제목의 첫 문단 뒤 · '소제목 조각@2' → 둘째 덩어리 뒤
//  그림 이름은 x-<slug>. 숫자는 그 글 본문에 있는 값만 쓴다(아니면 점검이 멈춘다)
// 글이 아직 없는 판에서는 건너뛰고, 글은 있는데 소제목이 바뀌었으면 어디인지 알리고 멈춘다
import{PUT}from'./figs-more/kit.mjs';
import'./figs-more/01.mjs';import'./figs-more/02.mjs';import'./figs-more/03.mjs';import'./figs-more/04.mjs';import'./figs-more/05.mjs';import'./figs-more/06.mjs';import'./figs-more/07.mjs';import'./figs-more/08.mjs';import'./figs-more/09.mjs';import'./figs-more/10.mjs';import'./figs-more/11.mjs';import'./figs-more/12.mjs';import'./figs-more/13.mjs';import'./figs-more/14.mjs';

// ── 끼우기
export function putFigs(docs){
  const bad=(s,m)=>{console.error(`✕ ${s}: 원리 그림 — ${m}`);process.exitCode=1};
  for(const{slug,at,cap,body}of PUT){const d=docs.get(slug);if(!d||d.body.includes(`#fig x-${slug} `))continue;
    const nums=[...body.matchAll(/<text[^>]*>([^<]+)</g)].flatMap(m=>m[1].match(/\d[\d,.]*\d|\d/g)||[]),key=String(d.key.join(' ')),all=d.body+key+d.facts.flat().join(' ');
    const miss=nums.filter((n,i)=>!(n.length===1&&+n<7&&new RegExp(`wh"[^>]*>${n}<`).test(body))&&!all.includes(n));if(miss.length){bad(slug,'글에 없는 숫자 '+miss.join(' · '));continue}
    const[h,n=1]=at.split('@'),L=d.body.split('\n'),hit=L.map((l,i)=>/^==/.test(l.trim())&&l.includes(h)?i:-1).filter(i=>i>=0);
    if(hit.length!==1){bad(slug,`소제목 「${h}」이 ${hit.length?'여럿':'없음'}`);continue}
    let i=hit[0]+1,k=0;
    for(;i<L.length;i++){if(/^==/.test(L[i].trim())){break}if(L[i].trim()&&(i+1>=L.length||!L[i+1].trim()||/^==/.test(L[i+1].trim()))){k++;if(k>=+n){i++;break}}}
    L.splice(i,0,'',`#fig x-${slug} | ${cap}`,'');docs.set(slug,{...d,body:L.join('\n')})}
}
