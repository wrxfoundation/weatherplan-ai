// 사람들이 칠 만한 말로 이름 · 한 줄 소개를 찾아본다: node tools/search-check.mjs [다른 apps.mjs]
// 피클 스토어가 어디까지 뒤지는지는 모른다 → 이름만 뒤질 때와 한 줄까지 뒤질 때를 따로 센다. 낱말 목록은 우리가 고른 것(검색량 아님)
import path from 'path';
const {APPS,GAMES}=await import(path.resolve(process.argv[2]||path.join(import.meta.dirname,'../apps.mjs')));
const W='날씨 기온 비 눈 빗소리 백색소음 ASMR 잠 명상 호흡 옷차림 코디 산책 러닝 세차 빨래 등산 캠핑 점심 메뉴추천 오늘뭐먹지 테스트 심리테스트 궁합 퀴즈 상식 게임 퍼즐 디펜스 일기 달력 절기 동지 일몰 일출 노을 달 안부 인사말 카드 여행 준비물 체크리스트 결혼식 이사 체감온도 폭염 천둥 번개 태풍 장마 구름 빙고 문구 홍보 사장님 카페 아이 미스터리 별자리 오늘날씨 내일날씨 미세먼지 우산 주간날씨'.split(' ');
const z=s=>s.replace(/\s/g,'').toLowerCase(),A=[...APPS,...GAMES];let n=0,l=0;const no=[];
for(const w of W){const a=A.filter(x=>z(x.name).includes(z(w))),b=A.filter(x=>z(x.name+'|'+x.line).includes(z(w)));if(a.length)n++;if(b.length)l++;else no.push(w)}
console.log(`검색할 말 ${W.length}개 가운데 이름만으로 ${n}개, 한 줄까지 ${l}개가 걸림. 안 걸리는 말: ${no.join(', ')||'없음'}`);
