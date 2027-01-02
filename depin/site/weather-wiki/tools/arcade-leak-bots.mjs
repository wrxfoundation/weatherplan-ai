// 「비 새는 집」을 솜씨가 다른 자동 조종에게 시켜 난이도를 잰다: node --no-warnings tools/arcade-leak-bots.mjs [판 수]
import{start,step,pilot,PEOPLE}from'../src/arcade/leak/core.js';
const N=+process.argv[2]||40,q=(a,p)=>a[Math.min(a.length-1,a.length*p|0)];
for(const[k,P]of Object.entries(PEOPLE)){const S=[],T=[],C=[];let g=0,m=0;for(let i=0;i<N;i++){const s=start(i*131+7),b=pilot(P,i+1);while(!s.dead&&s.t<900){b(s);step(s);s.ev.length=0}S.push(s.score);T.push(s.t);C.push(s.best);g+=s.got;m+=s.miss}for(const a of[S,T,C])a.sort((x,y)=>x-y);console.log(k.padEnd(7),'점수',...[.2,.5,.8].map(p=>q(S,p)),'| 초',...[.2,.5,.8].map(p=>q(T,p)|0),'| 잇달아',q(C,.5),'| 받음',(g/(g+m)*100|0)+'%')}
