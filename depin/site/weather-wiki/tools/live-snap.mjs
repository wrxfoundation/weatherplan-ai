// 라이브 날씨의 받아 오는 값을 미리 받아 파일로 적는다. 바깥 연결이 막힌 미리보기(아티팩트)에서만 쓴다. 배포본에는 넣지 않는다
// 쓰는 법: node tools/live-snap.mjs preview/live-snap.js → 쪽에서 live.js 보다 먼저 <script src="live-snap.js"></script>
import fs from 'node:fs';
const out=process.argv[2];if(!out){console.error('적을 파일 이름을 주세요');process.exit(1)}
const SW='https://services.swpc.noaa.gov/',NW='https://api.weather.gov/',CO2='https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_trend_gl.txt';
const J=[[SW+'products/summary/solar-wind-speed.json',j=>j],[SW+'products/noaa-planetary-k-index.json',j=>j.slice(-1)],[NW+'alerts/active/count',j=>({total:j.total,land:j.land,marine:j.marine})],
 ...['PABR','DEVC1','PHNL','PGUM'].map(id=>[NW+`stations/${id}/observations?limit=6`,j=>({features:j.features.map(f=>({properties:{timestamp:f.properties.timestamp,temperature:{value:f.properties.temperature.value}}}))})]),
 [SW+'json/goes/primary/xray-flares-latest.json',j=>j],[NW+'stations/KMWN/observations?limit=8',j=>({features:j.features.map(({properties:p})=>({properties:{timestamp:p.timestamp,rawMessage:p.rawMessage,windSpeed:{value:p.windSpeed.value}}}))})],
 [SW+'text/daily-solar-indices.txt',t=>t.split('\n').filter(x=>/^\d{4} /.test(x)).join('\n')],
 // 하루 한 줄이라 길다. 그래프에 쓰는 만큼(이레에 하나)과 마지막 날, 한 해 전 같은 날만 남긴다
 [CO2,t=>{const l=t.split('\n').filter(x=>x&&x[0]!=='#'),z=l.at(-1).trim().split(/\s+/).map(Number);return l.filter((x,i)=>{const d=x.trim().split(/\s+/).map(Number);return i%7===0||i===l.length-1||(d[0]===z[0]-1&&d[1]===z[1]&&d[2]===z[2])}).join('\n')}]];
const r={at:Date.now()};let bad=0;
await Promise.all(J.map(async([u,cut])=>{try{const a=await fetch(u,{headers:{'user-agent':'weather-wiki-build'},signal:AbortSignal.timeout(20000)});if(!a.ok)throw Error(a.status);r[u]=cut(/\.txt$/.test(u)?await a.text():await a.json())}catch(e){bad++;console.error('못 받음',u,e.message)}}));
// 해 사진 둘은 작은 판(256)을 글자로 담는다
r.sun={};await Promise.all(['HMIIF','0131'].map(async f=>{try{const a=await fetch(`https://sdo.gsfc.nasa.gov/assets/img/latest/latest_256_${f}.jpg`,{signal:AbortSignal.timeout(30000)});if(!a.ok)throw Error(a.status);r.sun[f]='data:image/jpeg;base64,'+Buffer.from(await a.arrayBuffer()).toString('base64')}catch(e){bad++;console.error('못 받음 해 사진',f,e.message)}}));
fs.writeFileSync(out,`window.WWLIVE=${JSON.stringify(r).replace(/</g,'\\u003c')};\n`);
console.log(`${out} ${Object.keys(r).length-2}개와 해 사진 ${Object.keys(r.sun).length}장 받음, ${bad}개 못 받음`);
