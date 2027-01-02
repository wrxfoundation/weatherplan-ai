// node check.mjs            모든 문서 점검
// node check.mjs slug …     그 문서만 점검(다른 문서는 아직 없어도 됨)
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';
import {render} from './src/markup.mjs';import {CATS,REGIONS,GENRES,WORKS} from './src/meta.mjs';
import {putFigs} from './src/figs-more.mjs'; // 원리 그림을 글의 정해 둔 자리에 끼운다
const DIR=path.join(path.dirname(fileURLToPath(import.meta.url)),'src/docs');
export async function load(){const m=new Map();for(const f of fs.readdirSync(DIR).filter(f=>f.endsWith('.mjs')).sort()){const slug=f.slice(0,-4);try{const d=(await import(pathToFileURL(path.join(DIR,f)))).default;m.set(slug,{slug,...d})}catch(e){console.error(`✕ ${slug}: 파일을 읽지 못함 — ${e.message}`);process.exitCode=1}}putFigs(m);return m}
export const PLAN=['yangsan-hottest-day','yangpyeong-coldest-day','rusa-gangneung-870mm','hourly-rain-record','typhoon-sarah-1959','typhoon-maemi-2003','typhoon-hinnamnor-2022','summer-1994','great-flood-1925','cheugugi','yun-dongju-snow-map','rain-and-jeon','dongji-patjuk','ten-clouds','snow-crystals','typhoon-names',
'death-valley-1913','el-azizia-1922','vostok-1983','mawsynram','atacama','megaflash','great-smog-1952','black-sunday-1935','bhola-1970','katrina-2005','tri-state-tornado-1925','typhoon-tip-1979','year-without-summer','d-day-forecast','kamikaze','thames-frost-fair','napoleon-1812','krakatoa-1883','el-nino','jet-stream','aurora','foehn','catatumbo','butterfly-effect','fitzroy','beaufort-scale','fujita','wilson-bentley','barometer','groundhog-day',
'fish-rain','ball-lightning','kerala-red-rain','brocken-spectre','st-elmos-fire','fata-morgana','sailing-stones','bermuda-triangle','oz-tornado','singin-in-the-rain','rashomon-rain','parasite-rain','sonagi','mujin-fog','wuthering-heights','tempest-1609','snow-country','martian-storm','day-after-tomorrow','first-snow'];
export const autoList=docs=>[...docs.values()].flatMap(d=>(d.names||[]).map(n=>[n,d.slug])).sort((a,b)=>b[0].length-a[0].length);
const BAN=/꼬꼬무|꼬리에 꼬리를|나무위키|케이웨더|웰비안|KWeather|wellbian|충격적|경악|소름|ㅋㅋ|ㄷㄷ|[—–]|…{1}|!!/i;
export function lint(d,docs,strict){const e=[],w=[];const need=['title','hook','lead','cat','genre','tags','region','names','img','alt','key','facts','days','body','tail','src','checked'];
 for(const k of need)if(d[k]===undefined)e.push('빠진 칸 '+k);if(e.length)return{e,w};
 if(!CATS[d.cat])e.push('갈래 '+d.cat);const gs=(d.own||d.genre).filter(g=>!['odd','crime','love','whatif','taste','joseon'].includes(g));if(!(gs.length>=1&&gs.length<=2&&gs.every(g=>GENRES[g])))e.push('장르 '+d.genre);if(d.work&&!WORKS[d.work])e.push('작품 종류 '+d.work);if(!REGIONS[d.region])e.push('지역 '+d.region);
 if(d.geo&&!(Math.abs(d.geo[0])<=90&&Math.abs(d.geo[1])<=180))e.push('좌표');if(d.geo===undefined)e.push('빠진 칸 geo(없으면 null)');
 if(d.src.length<3)w.push('출처가 3개보다 적음');for(const[t,u]of d.src)if(!/^https:\/\//.test(u))e.push('출처 주소 '+t);
 for(const[md]of d.days)if(!/^\d\d-\d\d$/.test(md))e.push('날짜 모양 '+md);
 if(!d.names.length)w.push('names 가 비어 자동 연결이 안 됨');
 const known=new Map(docs);if(!strict)for(const s of PLAN)if(!known.has(s))known.set(s,{slug:s,title:s});
 if(!known.has(d.tail[1])||d.tail[1]===d.slug)e.push('tail 연결 '+d.tail[1]);
 const r=render(d,{docs:known,href:s=>s,auto:autoList(docs)});e.push(...r.errs);
 if(/\[\*[^\[\]]*\[\^/.test(d.body))e.push('사족 [*...] 안에 각주 [^n] 를 넣으면 화면에서 깨진다. 각주는 본문 문장에 단다');
 if(r.unused.length)e.push('본문에서 부르지 않은 출처 번호 '+r.unused.join(', '));
 const heads=r.toc.filter(t=>t[0]===1).map(t=>t[2]);for(const h of['개요','이야기','여담'])if(!heads.includes(h))e.push('소제목 없음: '+h);
 const all=[d.title,d.hook,d.lead,r.plain,d.tail[0],...d.facts.flat(),...r.toc.map(t=>t[2])].join('\n'),b=all.match(BAN);if(b)e.push(`쓰지 않는 말 「${b[0]}」 — ${all.slice(Math.max(0,b.index-15),b.index+15).replace(/\n/g,' ')}`);
 const n=r.plain.replace(/\s/g,'').length;if(n<1300)w.push('본문이 짧음 '+n+'자');if(n>4200)w.push('본문이 김 '+n+'자');if(r.links.size<3)w.push('다른 문서로 가는 연결이 3개보다 적음('+r.links.size+')');
 return{e,w,n,r}}
if(process.argv[1]===fileURLToPath(import.meta.url)){const docs=await load(),ask=process.argv.slice(2);let bad=0;
 for(const s of ask.length?ask:docs.keys()){const d=docs.get(s);if(!d){console.log('✕',s,'파일 없음');bad++;continue}const{e,w,n}=lint(d,docs,!ask.length);if(e.length)bad++;console.log(e.length?'✕':'✓',s,(n||0)+'자');for(const x of e)console.log('   고칠 것:',x);for(const x of w)console.log('   살필 것:',x)}
 process.exitCode=bad?1:0}
