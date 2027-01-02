// 나만의 날씨 유리큐브 — 규칙. 무엇을 섞으면 어떤 하늘이 되는지와 주소에 담는 꼴. 화면 없이 돌아가서 tools/check-cube.mjs 로 잰다
export const LANDS=[['light','등대섬'],['hanok','한옥 마을'],['terrace','다랑논'],['desert','사막'],['ice','빙하 바다'],['forest','숲속 호수'],['city','강가 도시'],['cherry','벚꽃 강둑']];
export const SKIES=[['cloud','구름'],['rain','비'],['snow','눈'],['bolt','번개'],['fog','안개'],['twist','회오리'],['dust','모래먼지'],['ice','얼음 알갱이'],['aurora','오로라']];
export const PALS=[['balloon','열기구'],['whale','하늘 고래'],['snowman','눈사람'],['boat','돛단배'],['lantern','풍등'],['tent','텐트와 모닥불'],['mill','바람개비 탑'],['gull','갈매기 떼'],['penguin','펭귄'],['cat','고양이'],['kite','방패연'],['fly','반딧불이']];
export const BASES=[['호두나무','#6b4c38'],['흰 도자기','#f3f0e8'],['놋쇠','#c79a55'],['검은 돌','#47535b'],['옥빛 유약','#8fcabd']];
export const T=144,MAXS=2,MAXP=3;// 하루를 10분씩 144칸으로 나눈다
const has=(s,...k)=>s.sky.length===k.length&&k.every(x=>s.sky.includes(x)),any=(s,k)=>s.sky.includes(k);
// 숨은 하늘 스무 가지. 앞에 적힌 것이 이름을 차지한다. el 해의 높이, mo 달의 높이(도), sh 흔든 세기
const SEA=['light','ice'],MT=['hanok','terrace','forest'];
export const FIND=[
 ['elmo',(s,c)=>any(s,'bolt')&&!any(s,'snow')&&s.pals.some(p=>p.id==='boat')&&SEA.includes(c.land)],
 ['wall',(s,c)=>c.land==='desert'&&has(s,'dust','bolt')],
 ['thunder',s=>has(s,'snow','bolt')],
 ['spout',(s,c)=>any(s,'twist')&&SEA.includes(c.land)],
 ['devil',(s,c)=>c.land==='desert'&&c.el>20&&any(s,'twist')&&!s.sky.some(k=>k==='cloud'||k==='bolt'||k==='rain'||k==='snow')],
 ['tornado',(s,c)=>any(s,'twist')],
 ['bow',(s,c)=>has(s,'rain')&&c.el>2&&c.el<42],
 ['moonbow',(s,c)=>has(s,'rain')&&c.el<-6&&c.mo>2&&c.mo<42],
 ['fox',(s,c)=>has(s,'rain')&&c.el>=42],
 ['fogbow',(s,c)=>has(s,'fog')&&c.el>2&&c.el<42],
 ['seafog',(s,c)=>has(s,'fog')&&c.land==='light'],
 ['halo',(s,c)=>has(s,'ice')&&c.el>3&&c.el<48],
 ['rime',s=>has(s,'fog','ice')],
 ['desertsnow',(s,c)=>c.land==='desert'&&any(s,'snow')],
 ['globe',(s,c)=>any(s,'snow')&&c.sh>.5],
 ['lens',(s,c)=>has(s,'cloud')&&s.wind>.66&&MT.includes(c.land)],
 ['bloom',(s,c)=>c.land==='desert'&&any(s,'rain')&&!any(s,'snow')],
 ['aurora',(s,c)=>any(s,'aurora')&&c.el<-6&&!s.sky.some(k=>k==='cloud'||k==='rain'||k==='snow'||k==='bolt'||k==='dust')],
 ['noct',(s,c)=>!s.sky.length&&c.land==='ice'&&c.el<=-6&&c.el>=-16],
 ['green',(s,c)=>!s.sky.length&&SEA.includes(c.land)&&Math.abs(c.el)<1.1]];
export function find(s,el,mo,sh){const c={land:LANDS[s.land][0],el,mo,sh:sh||0},l=FIND.filter(f=>f[1](s,c)).map(f=>f[0]),i=k=>l.includes(k);// 사막 꽃은 비가 이어져야 피므로 따로 센다
 return{list:l,ev:{bow:i('bow')?1:i('moonbow')?2:i('fogbow')?3:0,sun:i('bow')||i('fox')||i('moonbow'),spout:i('spout'),dd:i('devil'),wall:i('wall'),halo:i('halo'),rime:i('rime'),lens:i('lens'),bloom:i('bloom'),elmo:i('elmo'),noct:i('noct'),green:i('green')}}}

// ── 주소: 꾸밈을 글자 열몇 개로 줄인다. # 뒤는 서버로 가지 않는다
const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',q6=v=>Math.max(0,Math.min(63,Math.round((v+.95)/1.9*63))),u6=v=>v/63*1.9-.95;
const b64=b=>{let o='';for(let i=0;i<b.length;i+=3){const n=b[i]<<16|(b[i+1]||0)<<8|(b[i+2]||0);o+=A[n>>18]+A[n>>12&63]+(i+1<b.length?A[n>>6&63]:'')+(i+2<b.length?A[n&63]:'')}return o},un64=s=>{const o=[];let n=0,k=0;for(const c of s){const v=A.indexOf(c);if(v<0)return null;n=(n<<6|v)&0xffffff;k+=6;if(k>=8){k-=8;o.push(n>>k&255)}}return o};
export const clean=s=>[...String(s||'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>]/g,'').trim()].slice(0,12).join('');
export function pack(s){const B=[];const w=(v,n)=>{for(let k=n-1;k>=0;k--)B.push(v>>k&1)};w(1,4);w(s.land,3);SKIES.forEach(([k])=>w(s.sky.includes(k)?1:0,1));w(Math.round(s.amt*15),4);w(Math.round(s.wind*15),4);w(s.t%T,8);w(s.base,3);w(Math.min(15,s.hop||0),4);const p=s.pals.slice(0,MAXP);w(p.length,2);p.forEach(e=>{w(PALS.findIndex(x=>x[0]===e.id),4);w(q6(e.x),6);w(q6(e.z),6)});while(B.length%6)B.push(0);let o='';for(let k=0;k<B.length;k+=6)o+=A[parseInt(B.slice(k,k+6).join(''),2)];const n=clean(s.name);return o+(n?'.'+b64(new TextEncoder().encode(n)):'')}
export function unpack(t){const[a,n]=String(t||'').split('.');if(!/^[\w-]{7,18}$/.test(a))return null;const B=[];for(const c of a){const v=A.indexOf(c);for(let k=5;k>=0;k--)B.push(v>>k&1)}let i=0;const r=n=>{let v=0;for(;n--;)v=v<<1|(B[i++]||0);return v};if(r(4)!==1)return null;const s={land:r(3),sky:[],amt:0,wind:0,t:0,base:0,hop:0,pals:[],name:''};SKIES.forEach(([k])=>{if(r(1)&&s.sky.length<MAXS)s.sky.push(k)});s.amt=Math.max(.2,r(4)/15);s.wind=r(4)/15;s.t=Math.min(T-1,r(8));s.base=Math.min(BASES.length-1,r(3));s.hop=r(4);const m=Math.min(MAXP,r(2));for(let k=0;k<m;k++){const d=PALS[r(4)],x=u6(r(6)),z=u6(r(6));if(d&&!s.pals.some(p=>p.id===d[0]))s.pals.push({id:d[0],x,z})}if(n){const b=un64(n.slice(0,80));if(b)try{s.name=clean(new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(b)))}catch(e){}}return s}
