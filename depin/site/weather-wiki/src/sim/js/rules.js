// 피해 기준. 숫자마다 어디서 왔는지는 about.js 의 출처와 같다
import{clamp,lerp}from'./world.js';
// 지진해일(물 깊이 m): 일본 기상청이 싣는 피해표(슈토 1993 고침). [부분 피해, 완전히 부서짐]
export const FLOOD={wood:[1,2],stone:[4,8],rc:[5,20],boat:[2,4,8],tree:[4,8],drift:.5};
// 바람(10분 평균 m/s): 일본 기상청 「바람의 세기와 부는 모습」. 표는 어떤 피해가 나기 시작하는 바람만 알려 준다
// 그보다 세질 때 얼마나 많이 부서지는지는 이 체험에서 정한 단순한 선이다
const line=(v,p)=>{if(v<=p[0][0])return 0;for(let i=1;i<p.length;i++)if(v<p[i][0])return lerp(p[i-1][1],p[i][1],(v-p[i-1][0])/(p[i][0]-p[i-1][0]));return p[p.length-1][1]};
export const roofP=v=>line(v,[[20,0],[30,.08],[40,.32],[50,.62],[60,.85]]);
export const fallP=v=>line(v,[[40,0],[50,.08],[60,.22]]);      // 무너지는 집이 나온다: 40 이상
export const treeP=v=>line(v,[[20,0],[30,.03],[35,.08],[45,.32],[60,.7]]); // 가는 줄기 20~, 많은 나무 35~
export const poleP=v=>line(v,[[35,0],[45,.16],[60,.42]]);       // 쓰러지는 전봇대가 나온다: 35 이상
export const craneP=v=>line(v,[[42,0],[50,.6],[60,1]]);
// 짓는 데 드는 점수
export const COST={wall3:1,wall5:2,wall8:4,forest:.5,shelter:8,gate:18,house:3,apt:10,clear:1};
export const BUDGET=100;
export const KIND={
 house1:{w:2,d:2,c:'wood',home:1,tile:1},house2:{w:2,d:2,c:'stone',home:3},hanok:{w:3,d:2,c:'wood',home:1,tile:1},shop1:{w:3,d:3,c:'rc'},shop2:{w:3,d:3,c:'rc'},office:{w:4,d:4,c:'rc'},tower:{w:6,d:5,c:'rc'},
 apt1:{w:7,d:3,c:'rc',home:90},apt2:{w:5,d:3,c:'rc',home:88},school:{w:8,d:3,c:'rc'},hospital:{w:8,d:5,c:'rc'},warehouse:{w:6,d:4,c:'stone',tile:1},tank:{w:3,d:3,c:'stone'},shelter:{w:3,d:2,c:'open'},crane:{w:3,d:3,c:'open',crane:1},turbine:{w:1,d:1,c:'open'}};
