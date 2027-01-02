// 「번개 토스트」 난이도 재기: node tools/arcade-toast-bots.mjs [판수]
import{start,step,pilot,PEOPLE}from'../src/arcade/toast/core.js';
const N=+process.argv[2]||100,q=(a,f)=>a[a.length*f|0];for(const k in PEOPLE){const S=[],L=[],M=[];for(let i=0;i<N;i++){const s=start(100+i),p=pilot(PEOPLE[k],i);while(!s.dead&&s.t<1200){step(s,p(s));s.ev.length=0}S.push(s.score);L.push(s.t);M.push(s.n)}for(const a of[S,L,M])a.sort((a,b)=>a-b);console.log(k.padEnd(7),'점수',q(S,.1),q(S,.5),q(S,.9),'| 구운 것',q(M,.1),q(M,.5),q(M,.9),'| 초',q(L,.1)|0,q(L,.5)|0,q(L,.9)|0)}
