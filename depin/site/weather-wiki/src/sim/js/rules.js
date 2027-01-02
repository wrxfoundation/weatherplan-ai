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
export const glassP=v=>line(v,[[38,0],[50,.12],[60,.3],[75,.7]]);
export const craneP=v=>line(v,[[42,0],[50,.6],[60,1]]);
// 도시를 지키는 것들. how: cell 칸마다 끌어 놓기 · foot 자리를 차지하는 건물 · bld 건물을 눌러 덧대기 · gate 수문
// 재해 파일의 tools 에 이름을 적으면 그 재해를 고를 때만 목록에 나온다
export const TOOLS={
 wall3:{n:'방조벽 3m',ic:'wall',c:1,how:'cell',h:3,tip:'바닷가를 따라 끌면 이어집니다. 끝이 열려 있으면 물이 돌아 들어옵니다.'},
 wall5:{n:'방조벽 5m',ic:'wall',c:2,how:'cell',h:5,tip:'높을수록 비쌉니다. 다 두를지, 낮게 길게 두를지 골라 보세요.'},
 wall8:{n:'방조벽 8m',ic:'wall',c:4,how:'cell',h:8,tip:'벽을 넘은 물은 벽 때문에 늦게 빠집니다.'},
 dam:{n:'사방댐',ic:'wall',c:3,how:'cell',h:6,hill:1,tip:'산비탈의 골짜기를 가로질러 놓으세요. 흙과 돌을 붙잡고 흐름을 늦춥니다.'},
 forest:{n:'나무 심기',ic:'forest',c:.5,how:'cell',tip:'물의 힘을 줄이고 떠내려가는 것을 붙잡습니다. 그늘을 만들고 바람과 먼지도 줄입니다.'},
 fbreak:{n:'방화선',ic:'clear',c:1,how:'cell',hill:1,tip:'산자락의 나무를 끌어서 베어 냅니다. 탈 것이 없으면 불이 건너기 어렵습니다.'},
 pond:{n:'빗물 저류지',ic:'depth',c:6,how:'foot',f:[4,3],tip:'빗물을 잠시 담아 두는 웅덩이입니다. 물이 모이는 낮은 곳에 두세요.'},
 gate:{n:'강어귀 수문',ic:'gate',c:18,how:'gate',tip:'강을 거슬러 오르는 바닷물을 막습니다. 누르면 놓이고, 다시 누르면 치웁니다.'},
 shelter:{n:'대피탑',ic:'shelter',c:8,how:'foot',f:[3,2],tip:'높은 땅이 먼 동네에 두세요. 집에서 200m 안이면 가까운 높은 곳으로 칩니다.'},
 house:{n:'집',ic:'house',c:3,how:'foot',f:[2,2],b:'house1',tip:'안전한 땅에 옮겨 지어 보세요.'},
 apt:{n:'아파트',ic:'apt',c:10,how:'foot',f:[7,3],b:'apt1',tip:'철근 콘크리트 건물은 집보다 오래 버팁니다.'},
 roof:{n:'지붕 묶기',ic:'house',c:.5,how:'bld',tip:'집과 창고를 끌어서 고릅니다. 지붕을 벽과 기초에 쇠로 이으면 더 센 바람까지 버팁니다.'},
 prop:{n:'지붕 받치기',ic:'house',c:.5,how:'bld',tip:'비닐하우스와 창고를 누르면 안쪽에 버팀 기둥을 세웁니다. 눈의 무게를 더 버팁니다.'},
 cable:{n:'전선 땅에 묻기',ic:'cable',c:3,how:'bld',pole:1,tip:'전봇대를 누르면 그 길의 전선이 땅속으로 들어갑니다. 쓰러질 전봇대가 없어집니다.'},
 rod:{n:'피뢰침',ic:'rod',c:2,how:'bld',tip:'높은 건물을 눌러 세우세요. 번개를 받아 땅으로 흘려보냅니다.'},
 net:{n:'우박 그물',ic:'net',c:1,how:'bld',tip:'비닐하우스와 집을 눌러 그물을 씌웁니다.'},
 cool:{n:'하얀 지붕',ic:'house',c:.5,how:'bld',tip:'지붕을 밝게 칠하면 햇볕을 되돌려 보내 덜 달아오릅니다.'},
 cover:{n:'수도 계량기 감싸기',ic:'house',c:.5,how:'bld',tip:'집을 눌러 수도 계량기를 보온재로 감쌉니다.'},
 plow:{n:'제설차',ic:'truck',c:5,how:'foot',f:[2,1],tip:'길가에 두면 가까운 길의 눈을 먼저 치웁니다.'},
 clear:{n:'치우기',ic:'clear',c:1,how:'clear',tip:'건물이나 놓은 것을 눌러 치웁니다.'}};
export const BUDGET=100;
export const KIND={
 house1:{w:2,d:2,c:'wood',home:1,tile:1},house2:{w:2,d:2,c:'stone',home:3},hanok:{w:3,d:2,c:'wood',home:1,tile:1},shop1:{w:3,d:3,c:'rc'},shop2:{w:3,d:3,c:'rc'},office:{w:4,d:4,c:'rc'},tower:{w:6,d:5,c:'rc'},
 apt1:{w:7,d:3,c:'rc',home:90},apt2:{w:5,d:3,c:'rc',home:88},school:{w:8,d:3,c:'rc'},hospital:{w:8,d:5,c:'rc'},warehouse:{w:6,d:4,c:'stone',tile:1},tank:{w:3,d:3,c:'stone'},green:{w:6,d:2,c:'light'},shelter:{w:3,d:2,c:'open'},crane:{w:3,d:3,c:'open',crane:1},turbine:{w:1,d:1,c:'open'}};
