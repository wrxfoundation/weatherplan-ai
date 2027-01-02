// 「빙판 출근길」을 솜씨가 다른 자동 조종에게 시켜 난이도를 잰다: node --no-warnings tools/arcade-ice-bots.mjs [판 수]
import{start,step,pilot,PEOPLE,DT}from'../src/arcade/ice/core.js';
const N=+process.argv[2]||30,q=(a,p)=>a[Math.min(a.length-1,a.length*p|0)];
for(const[k,P]of Object.entries(PEOPLE)){const S=[],R=[],T=[],H=[0,0,0,0];for(let i=0;i<N;i++){const s=start(i*131+7),b=pilot(P,i+1);while(!s.dead&&s.t<900){step(s,b(s));for(const e of s.ev)if(e[0]==='out')H[e[1]]++;s.ev.length=0}S.push(s.score);R.push(s.n);T.push(s.t)}for(const a of[S,R,T])a.sort((x,y)=>x-y);console.log(k.padEnd(7),'점수',...[.2,.5,.8].map(p=>q(S,p)),'| 사람',...[.2,.5,.8].map(p=>q(R,p)),'| 초',...[.2,.5,.8].map(p=>q(T,p)|0),'| 실패·근처·좋음·딱',H.join(' '))}
