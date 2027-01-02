// node tools/check-laws.mjs [번호…]  (번호를 적으면 그 법령만) 「날씨 법령」에 적은 조문과 숫자가 지금 공식 사이트의 원문에도 있는지, 우리나라 법령의 시행일이 바뀌지 않았는지 본다
// 인터넷과 curl, pdftotext(poppler-utils)가 있어야 한다. 2~3분 걸린다. ✗ 가 나오면 원문을 다시 읽고 src/laws-data.mjs 를 고친 뒤 READ 날짜를 바꾼다
import {execFile} from 'node:child_process';import {promisify} from 'node:util';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {LAWS,KRV,TPROOF} from '../src/laws-data.mjs';
const run=promisify(execFile),TMP=fs.mkdtempSync(path.join(os.tmpdir(),'laws-')),only=process.argv.slice(2),errs=[];let seq=0;
// 법령 사이트는 연결을 자주 끊는다. 열두 번까지 다시 연다
const get=async(url,ok=b=>b.length>300)=>{for(let i=0;i<12;i++){const f=path.join(TMP,'f'+seq++);try{await run('curl',['-sSLf','--http1.1','--connect-timeout','6','-m','25','-A','Mozilla/5.0',...(url.includes('publications.europa.eu')?['-H','Accept: application/xhtml+xml, text/html','-H','Accept-Language: en']:[]),'-o',f,url]);const b=fs.readFileSync(f);if(ok(b))return[f,b]}catch{}await new Promise(r=>setTimeout(r,250*i))}throw Error('열지 못했다 '+url)};
const ENT={nbsp:' ',amp:'&',lt:'<',gt:'>',quot:'"',ordm:'º',deg:'°',iacute:'í',aacute:'á',eacute:'é',oacute:'ó',uacute:'ú',ntilde:'ñ',micro:'µ',sect:'§'};
const plain=s=>s.replace(/<(script|style)[\s\S]*?<\/\1>/g,'').replace(/<[^>]+>/g,'').replace(/&#x([0-9a-f]+);/gi,(m,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(m,d)=>String.fromCodePoint(+d)).replace(/&(\w+);/g,(m,k)=>ENT[k]??m);
const norm=s=>s.normalize('NFC').replace(/μ/g,'µ').replace(/[\s\u200b\ufeff]+/g,'');
const read=async([f,b])=>{if(b.subarray(0,4).toString()==='%PDF'){return(await run('pdftotext',['-layout',f,'-'],{maxBuffer:1<<27})).stdout}const s=b.toString('utf8');if(s.trimStart()[0]==='{'){const o=[],w=x=>typeof x==='string'?o.push(x):x&&typeof x==='object'&&Object.values(x).forEach(w);w(JSON.parse(s));return plain(o.join(''))}return plain(s)};
const memo={},once=(k,f)=>memo[k]??=f();
const kr=n=>once(n,async()=>{const[,b]=await get('https://www.law.go.kr/LSW/lsInfoP.do?lsNm='+encodeURIComponent(n),b=>b.includes('id="lsiSeq"')),h=b.toString(),v=k=>h.match(new RegExp(`id="${k}"[^>]*value="([^"]*)"`))?.[1]||'',ef=v('frm_efYd');
 const[,c]=await get(`https://www.law.go.kr/LSW/lsInfoR.do?lsiSeq=${v('lsiSeq')}&chrClsCd=010202&urlMode=lsInfoP&efYd=${ef}&ancYnChk=0`,b=>b.length>3000);return{html:c.toString(),text:plain(c.toString()),ef:ef.replace(/(\d{4})(\d\d)(\d\d)/,'$1-$2-$3'),no:v('ancNo').replace(/^0+/,'')}});
const table=(n,a)=>once(n+a,async()=>{const h=(await kr(n)).html,at=h.indexOf(`[${a}]`),q=[...h.slice(at,at+3000).matchAll(/flSeq=(\d+)/g)][1]?.[1];if(at<0||!q)throw Error(`${n} ${a} 을 찾지 못했다`);return read(await get('https://www.law.go.kr/LSW/flDownload.do?gubun=&bylClsCd=110201&flSeq='+q,b=>b.subarray(0,4).toString()==='%PDF'))});
const no=m=>{errs.push(m);console.error('✗ '+m)},has=(t,ps,id)=>{const s=norm(t);for(const p of ps)if(!s.includes(norm(p)))no(`${id}: 원문에 없는 말 「${p}」`)};
const jobs=LAWS.filter(l=>!only.length||only.includes(l.id)).map(l=>[l.id,async()=>{
 if(l.c!=='kr')return has(await read(await once(l.get,()=>get(l.get))),l.proof,l.id);
 let t='';for(const{n,a}of l.arts){const x=await kr(n);if(/^별표/.test(a))t+=await table(n,a);else{t+=x.text;if(!norm(x.text).includes(norm(a)+'('))no(`${l.id}: ${n}에 ${a}가 없다`)}}has(t,l.proof,l.id)}]);
if(!only.length){for(const[k,p]of Object.entries(TPROOF)){const[n,a]=k.split('|');jobs.push([k,async()=>has(await table(n,a),p,k)])}
 for(const[n,[d,num]]of Object.entries(KRV))jobs.push([n,async()=>{const x=await kr(n);if(x.ef!==d||!num.includes(`제${x.no}호`))no(`${n}: 지금 판은 ${x.ef} 시행, 제${x.no}호. 적은 것은 ${d}, ${num}`)}])}
const N=jobs.length;await Promise.all(Array.from({length:14},async()=>{for(let j;j=jobs.shift();)try{await j[1]()}catch(e){no(`${j[0]}: ${e.message}`)}}));
fs.rmSync(TMP,{recursive:true,force:true});
console.log(errs.length?`${errs.length}곳을 다시 봐야 합니다`:`✓ 법령 ${LAWS.length}가지, 살핀 것 ${N}가지가 원문과 같습니다`);process.exitCode=errs.length?1:0;
