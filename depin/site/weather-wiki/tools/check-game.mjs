// node tools/check-game.mjs  예측게임의 글에 적은 숫자가 기록(src/game-data.mjs)과 같은지 본다. 글이나 기록을 고치면 돌린다
import DATA from '../src/game-data.mjs';import {QUIZ} from '../src/game.mjs';
const SAY=[['texas','texas','2021-03-01','2.70달러'],['europe','europe','2022-08','70.04달러'],['corn','corn','2013-12','197.4달러'],['coffee','coffee','1975-08','1.84달러'],['coffee','coffee','1976-07','3.03달러'],['harvey','harvey','2017-09-15','49.90달러'],['harvey','gasoline','2017-08-25','43.8센트'],['harvey','gasoline','2017-08-31','54.6센트'],['german','windde','2024-12-09','30.7GW'],['german','windde','2024-12-12','1.4GW'],['german','german','2024-12-15','46.8유로'],['wind','curve',11.4,'5,000kW']];
let bad=0;const no=m=>{bad++;console.error('✗ '+m)};
for(const[id,k,at,t]of SAY){const q=QUIZ.find(x=>x.id===id),v=DATA[k].find(x=>x[0]===at)?.[1];if(v!==parseFloat(t.replace(/,/g,'')))no(`${id} ${at}: 글 ${t}, 기록 ${v}`);if(!JSON.stringify(q).includes(t))no(`${id}: 글에 「${t}」 이 없음`)}
for(const q of QUIZ){const s=DATA[q.data],i=s.findIndex(x=>x[0]===q.cut),j=s.findIndex(x=>x[0]===q.at);if(i<1||j<=i)no(q.id+': 앞 값과 답의 자리가 잘못됨');if(q.src.some(x=>!x[1].startsWith('https://')))no(q.id+': 출처 주소')}
console.log(bad?`${bad}곳이 다릅니다`:`✓ 문제 ${QUIZ.length}개, 글에 적은 숫자 ${SAY.length}개가 기록과 같습니다`);process.exitCode=bad?1:0;
