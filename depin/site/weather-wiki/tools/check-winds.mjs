// 「바람 이름 지도」 자료 살피기: node tools/check-winds.mjs
import fs from'node:fs';import path from'node:path';import{fileURLToPath}from'node:url';
const W=path.join(path.dirname(fileURLToPath(import.meta.url)),'..','src'),{WINDS,SRC,HOW,NAME,GLOSS,HEAL,REG,ROSE}=await import('../src/winds-data.mjs');
const bad=[],no=(c,m)=>{if(c)bad.push(m)},used=new Set(['gali','geopop','focus']),ids=new Set();
const PAT=/[—…]|!!|\p{Extended_Pictographic}|세계 최초|세계 최대|1위|@/u;
for(const w of WINDS){const t=w.k;no(ids.has(t)||!/^[a-z]+$/.test(t),`${t}: 열쇠가 겹치거나 영문 소문자가 아님`);ids.add(t);
 for(const f of['n','o','l','p','d','s'])no(!w[f],`${t}: ${f} 가 비었음`);
 no(!REG[w.g],`${t}: 곳 ${w.g}`);no(!'hcn'.includes(w.t)||w.t.length!==1,`${t}: 성질 ${w.t}`);no(/[^dwus]/.test(w.q),`${t}: 성질 ${w.q}`);
 no(w.la<-60||w.la>80||w.lo<-180||w.lo>180,`${t}: 자리`);no(w.f!=null&&(w.f<0||w.f>=360),`${t}: 방향 ${w.f}`);no(w.mo&&!/^[012]{12}$/.test(w.mo),`${t}: 달 ${w.mo}`);no(w.alt&&!/^[01]{12}$/.test(w.alt[1]),`${t}: 바뀌는 달`);
 // 적은 방향과 각도가 맞는지: 글의 첫 방향이나 끝 방향에서 50도 안. 「산지 쪽」처럼 곳으로 적은 것은 건너뛴다
 if(w.f!=null){const A={북:0,북동:45,동:90,남동:135,남:180,남서:225,서:270,북서:315},m=(w.d.match(/(?<!에)(북동|북서|남동|남서|북|남|동|서)(?=쪽|에서|$|,| |과|이나|으로)/g)||[]).map(x=>A[x]);no(m.length&&!m.some(a=>Math.abs((a-w.f+540)%360-180)<=50),`${t}: 「${w.d}」와 ${w.f}도`)}
 no(w.h&&!HOW[w.h],`${t}: 생기는 길 ${w.h}`);for(const k of(w.mk||'').split(' ').filter(Boolean)){no(!NAME[k],`${t}: 이름 갈래 ${k}`);no(!GLOSS[t]&&!(k==='heal'&&HEAL[t]),`${t}: 짧은 뜻이 없음`)}
 no(!w.r?.length,`${t}: 출처가 없음`);for(const s of w.r||[]){no(!SRC[s],`${t}: 출처 ${s} 가 없음`);used.add(s)}
 no(w.a&&!fs.existsSync(path.join(W,'docs',w.a+'.mjs')),`${t}: 글 ${w.a} 가 없음`);no(PAT.test([w.n,w.p,w.d,w.w,w.m,w.s].join(' ')),`${t}: 쓰지 않는 글자나 말`)}
for(const[k,[a,u]]of Object.entries(SRC)){no(!used.has(k),`출처 ${k} 를 쓰는 바람이 없음`);no(!/^https:\/\/[^\s@]+$/.test(u),`출처 ${k}: 주소 ${u}`);no(!a||PAT.test(a),`출처 ${k}: 이름 ${a}`)}
for(const[k,[t,x,d]]of Object.entries(HOW)){no(!WINDS.some(w=>w.h===k),`생기는 길 ${k}: 바람이 없음`);no(d&&!fs.existsSync(path.join(W,'docs',d+'.mjs')),`생기는 길 ${k}: 글 ${d} 가 없음`);no(PAT.test(t+x),`생기는 길 ${k}: 쓰지 않는 글자`)}
for(const k in GLOSS)no(!ids.has(k),`짧은 뜻 ${k}: 바람이 없음`);no(ROSE.length!==8,'여덟 쪽이 아님');
console.log(bad.length?'✗ '+bad.join('\n✗ '):`✓ 바람 ${WINDS.length}가지, 출처 ${Object.keys(SRC).length}곳, 글로 이어짐 ${WINDS.filter(w=>w.a).length}, 부는 달을 적은 바람 ${WINDS.filter(w=>w.mo).length}`);process.exit(bad.length?1:0);
