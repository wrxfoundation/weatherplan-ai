// 재해 목록. 재해 하나가 파일 하나이고, 여기에 이름을 올리면 화면의 고르는 자리에 나온다.
//
// 재해 파일이 내놓는 것(전부 hz/typhoon.js 와 hz/tsunami.js 에 본보기가 있다)
//  id, g(묶음 이름표), name, go(시작 단추 글), sub(짧은 설명, 없어도 됨)
//  sea: 1 이면 물때 고르기가 나온다 · water: false 면 물 셈을 멈춘다(눈 · 더위처럼 물이 안 넘치는 재해)
//  rate: 화면 1초가 셈으로 몇 초인가(기본 1) · tools: 고를 수 있는 방재 시설(rules.js 의 TOOLS 이름)
//  opts: 고르는 값. {k, n, type:'range', min, max, step, def, val:v=>[글, 단위], head:v=>글, note:v=>글} 또는 {k, n, type:'seg', def, list:[[값, 글]]}
//  len(o): 몇 초 동안 보여 주나 · gauge: {max, unit, marks:[[값, 글, 1이면 붉은 선]]}
//  shots: [[몇 초, 카메라 자리, 보는 곳, 옮겨 가는 초]] 또는 o => 그 목록
//  start(E): 시작할 때 한 번 · step(E): 장면마다. 바람을 돌려준다 {wind, dir:[x,z], rain, at(x,z)=>[빠르기,x,z], water:false, muddy, surf}
//  read(E, r): [바늘 값, [[이름, 값, 단위, 'hot'|'opt'], …]] · end(E, r): 결과 글 {label, head, rows, sum, unit, parts, why, next, tryIt, tool}
//    rows 에는 ui.js 의 ROWS 이름이나 [이름, 값, 단위, 1이면 클수록 좋음] 을 넣는다
//  after: 끝난 뒤의 하늘(기본 'over') · last: [카메라 자리, 보는 곳] 끝난 뒤 · rest(E, dt): 결과 화면 뒤에서 도는 일
//  note: [[이름, 줄이거나 정해 둔 것]] · src: [[자료 이름, https 주소]] 실제로 열어 읽은 것만 · docs: [[글 이름표, 제목]] 이미 있는 글만
//
// E 에 들어 있는 것: o(고른 값) T(지난 초) dt p(0~1) s(셈 초) sdt · city w(물) view U(셰이더 값) fx(연기 · 비 · 번개) · pk(가장 컸던 값을 적어 두는 곳) d(마음대로) · say(제목, 설명) 자막
//  부서뜨리기: city.hurt(건물, 정도 0~1, 꼴 0 바람 1 물 2 내려앉음 3 휩쓸림, 미는 x, z, 빠르기 m/s, 까닭) 하나만 쓴다. 0.95 이상이면 무너진다
//  쓰러뜨리기: city.fell(나무, 방향) city.pole(전봇대, 방향) · 불: 건물 b.burn, 나무 o.burn 을 0~1 로 두고 b.b.sync(b) · city.forest.sync(o)
//  땅: U.snow U.wet U.dry U.ice(0~1) · view.mark(채널, k=>0~255) 0 흙탕 1 불탄 자리 2 쏟아진 흙 · view.lift(k=>m)
//  하늘: view.sky('clear fair hot over storm fog snow cell smoke dust', 초) · view.mood({haze, dim, sun}) 배수
//  떨어지는 것: fx.fall(0 비 1 눈 2 우박 3 모래 4 재, 양 0~1, 빠르기 x, y, z, 크기) · fx.dust fx.smoke fx.flame fx.spray fx.strike(x,y,z) fx.sheet() fx.funnel(x,y,z,반지름,짙기)
// 묶음마다 파일이 따로 있어서(g-*.js) 여러 사람이 함께 고쳐도 부딪치지 않는다
import typhoon from'./typhoon.js';import tornado from'./tornado.js';import gust from'./gust.js';import flood from'./flood.js';import slide from'./slide.js';import tsunami from'./tsunami.js';import lightning from'./lightning.js';import hail from'./hail.js';import dust from'./dust.js';import fog from'./fog.js';import cold from'./g-cold.js';import heat from'./g-heat.js';
export const GROUPS=[['wind','바람'],['water','물'],['cold','눈과 얼음'],['heat','더위와 불'],['sky','하늘과 공기']];
export const HZ=[typhoon,tornado,gust,flood,slide,tsunami,...cold,...heat,lightning,hail,dust,fog];
export const byId=Object.fromEntries(HZ.map(h=>[h.id,h]));
