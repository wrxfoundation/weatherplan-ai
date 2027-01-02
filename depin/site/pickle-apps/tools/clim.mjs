// 날씨위키의 지난 날씨 자료(Open-Meteo, ERA5)에서 이맘때 값과 문제 날짜를 뽑아 src/clim.js, src/days.js 를 만든다
import fs from 'fs';import path from 'path';
const R=path.dirname(new URL(import.meta.url).pathname),W=path.join(R,'../../weather-wiki/src/birth'),DAY=864e5;
let AL='';for(let i=35;i<127&&AL.length<89;i++){const c=String.fromCharCode(i);if(c!=='\\'&&c!=='<')AL+=c}
const C=['seoul','incheon','daejeon','gwangju','daegu','busan'],D0=Date.UTC(1940,0,1),out={},days=[];
let sd=20261222;const rnd=()=>(sd=(sd*1103515245+12345)&0x7fffffff)/0x7fffffff;
for(const c of C){
  const w={};new Function('window',fs.readFileSync(path.join(W,c+'.js'),'utf8'))(w);const B=w.WWB[c];
  const rd=t=>{const i=Math.round((t-D0)/DAY);if(i<0||i>=B.n)return null;const s=B.d.substr(i*8,8),two=k=>s[k]===' '?null:AL.indexOf(s[k])*89+AL.indexOf(s[k+1]);const a=two(0),b=two(2),p=two(4);if(a==null||b==null)return null;return{x:(a-500)/10,n:(b-500)/10,p:p==null?0:p/10,s:s[6]===' '?0:AL.indexOf(s[6])/2,c:s[7]===' '?50:AL.indexOf(s[7])*2}};
  const r=[],x=[],n=[],h=[];
  for(let i=0;i<366;i++){const d=new Date(Date.UTC(2000,0,1)+i*DAY);let q=0,wet=0,hv=0,sx=0,sn=0;for(let y=1996;y<=2025;y++)for(let k=-3;k<=3;k++){const v=rd(Date.UTC(y,d.getUTCMonth(),d.getUTCDate())+k*DAY);if(!v)continue;q++;sx+=v.x;sn+=v.n;if(v.p>=1)wet++;if(v.p>=10)hv++}r.push(Math.round(wet/q*100));h.push(Math.round(hv/q*100));x.push(Math.round(sx/q));n.push(Math.round(sn/q))}
  out[c]={r:r.join(','),h:h.join(','),x:x.join(','),n:n.join(',')};
  for(let k=0;k<110;k++){const t=Date.UTC(1975,0,1)+Math.floor(rnd()*(Date.UTC(2025,11,31)-Date.UTC(1975,0,1))/DAY)*DAY,v=rd(t);if(v)days.push([C.indexOf(c),new Date(t).toISOString().slice(0,10).replace(/-/g,''),Math.round(v.x),Math.round(v.n),Math.round(v.p),v.s>=1?1:0,v.c].join(','))}
}
const N="{seoul:'서울',incheon:'인천',daejeon:'대전',gwangju:'광주',daegu:'대구',busan:'부산'}";
fs.writeFileSync(path.join(R,'../src/clim.js'),`/* 1996~2025년, 앞뒤 사흘을 함께 본 이맘때 값. r 비 온 날 비율(1mm 이상), h 10mm 이상, x 낮 최고, n 아침 최저. tools/clim.mjs 가 만든다 */\nvar CN=${N},CL=${JSON.stringify(out)};Object.keys(CL).forEach(function(c){Object.keys(CL[c]).forEach(function(k){CL[c][k]=CL[c][k].split(',').map(Number)})});\nfunction doy(m,d){return Math.round((Date.UTC(2000,m-1,d)-Date.UTC(2000,0,1))/864e5)}\n`);
fs.writeFileSync(path.join(R,'../src/days.js'),`/* 도시,날짜,최고,최저,비mm,눈,구름%. tools/clim.mjs 가 만든다 */\nvar DAYS=${JSON.stringify(days.join(';'))}.split(';').map(function(s){return s.split(',')});\n`);
console.log('서울 7/20',out.seoul.r.split(',')[201],out.seoul.x.split(',')[201],'10/15',out.seoul.r.split(',')[288],days.length);
