// 태풍과 지진해일을 숫자로 옮긴 식. 화면과 따로 두어 node 로 확인할 수 있다
import{clamp,smooth,lerp}from'./world.js';
// 기상청 태풍 강도(10분 평균 최대풍속 m/s): 1 17~25 · 2 25~33 · 3 33~44 · 4 44~54 · 5 54 이상. 단계마다 그 안의 한 값을 쓴다
export const GRADES=[null,{v:21,r:'17~25'},{v:29,r:'25~33'},{v:38,r:'33~44'},{v:49,r:'44~54'},{v:58,r:'54 이상'}];
const RHO=1.15,B=1.3,E=Math.E,K10=.85,PN=1010;
export const dropOf=v=>(v/K10)**2*RHO*E/B/100; // 최대풍속 → 중심이 둘레보다 낮은 만큼(hPa). 홀랜드(1980) 소용돌이
export const TY={rm:45,speed:38,span:12}; // 가장 센 바람까지 거리 km · 움직이는 빠르기 km/h · 보여 주는 시간의 절반 h
// off: 태풍 길이 도시에서 동쪽으로 몇 km 떨어졌나(−는 서쪽). 북쪽으로 곧장 지나간다
export function typhoon(grade,off,hour,tide=0){
 const V=GRADES[grade].v,dp=dropOf(V),c=TY.speed/3.6,y=TY.speed*hour,x=off; // 태풍의 자리(도시가 0,0 · y는 북쪽)
 const r=Math.max(4,Math.hypot(x,y)),k=(TY.rm/r)**B,land=1-.3*smooth(0,220,y); // 뭍에 오르면 차츰 약해진다
 const vg=V*land*Math.sqrt(k*Math.exp(1-k)),dx=-x/r,dy=-y/r,a=20*Math.PI/180;
 // 북반구: 반시계로 돌며 안으로 20도 휘어 든다
 let tx=-dy,ty=dx;const ux=tx*Math.cos(a)-dx*Math.sin(a),uy=ty*Math.cos(a)-dy*Math.sin(a),f=Math.min(1,vg/V);
 const wx=ux*vg,wy=uy*vg+c*.6*f,wind=Math.hypot(wx,wy),p=PN-dp*land*(1-Math.exp(-k));
 // 해일: 1hPa에 1cm(일본 기상청) + 바다에서 뭍으로 부는 바람의 제곱에 비례. 계수는 매미 때 마산의 약 2.3m에 맞춘 값
 const on=Math.max(0,wy),offs=Math.max(0,-wy),suck=(PN-p)*.01,push=on*on*.00112-offs*offs*.0004;
 const rain=70*Math.exp(-(((r-TY.rm)/130)**2))*(V/38)**.5+6*Math.exp(-r/300);
 return{x,y,r,wx,wy,wind,p,pc:PN-dp*land,suck,push,surge:suck+push,sea:tide+suck+push,rain,eye:r<TY.rm*.45?1-smooth(TY.rm*.25,TY.rm*.45,r):0}}
// 지진해일: 만 입구로 들어오는 물결(m). amp는 셈으로 맞춘 바깥쪽 높이. 실제 주기는 10분이 넘지만 여기서는 짧게 줄였다
export const TS={period:230,lead:36,waves:[.74,1,.62]};
export function tsunami(amp,draw,t){
 let e=0;t-=TS.lead;if(draw)e-=amp*.5*Math.exp(-(((t-26)/24)**2));const t0=draw?72:18;
 TS.waves.forEach((w,i)=>{const s=t-t0-i*TS.period;if(s>-30&&s<TS.period*1.2)e+=amp*w*(smooth(-3,8,s)*(1-smooth(45,130,s))-.32*smooth(95,150,s)*(1-smooth(170,225,s)))});return e}
export const tsEnd=draw=>TS.lead+(draw?72:18)+TS.period*TS.waves.length+10;
// 수심에 따른 빠르기 √(gh)
export const waveSpeed=d=>Math.sqrt(9.81*d)*3.6;
