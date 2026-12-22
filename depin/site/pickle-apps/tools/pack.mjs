// 앱마다 폴더 하나로 묶는다: node tools/pack.mjs <묶음 폴더> <미리보기 화면 폴더>
// 폴더 안: index.html · (날씨 조회를 쓰는 앱만) app.py · 미리보기.jpg · 등록글.txt
import fs from 'fs';import path from 'path';import{APPS,GAMES}from'../apps.mjs';
const R=path.join(import.meta.dirname,'..'),[O,SH]=process.argv.slice(2);
// 코코팜이 묻는 「예시 데이터」와 「미리보기 화면」. 순서 = 내는 순서(안)
export const X={
 asmr:['처마 밑 장맛비, 타이머 없음','첫 화면(처마 밑 장맛비)'],type:['없음(첫 화면에서 시작)','첫 화면(여덟 창문)'],touch:['눈밭 밟기','눈밭 화면'],lunch:['흐림, 4℃','고른 음식이 보이는 화면'],story:['없음','사건 목록 화면'],
 wear:['낮 4℃, 아침 −3℃','한 벌 그림 화면'],card:['눈 오는 날, 「눈 온다! 창밖 봐」','엽서 화면'],guess:['없음','첫 화면(백엽상)'],bingo:['겨울 판','빙고 판 화면'],diary:['없음(빈 달력)','첫 화면(창가 화구)'],
 out:['4℃, 맑음, 바람 잔잔함','할 일 목록 화면'],sun:['서울, 오늘','첫 화면(바다 노을)'],jeolgi:['오늘 날짜','둥근 시계 화면'],cloud:['없음','구름 그림 화면'],quiz:['오늘 문제 열 개','첫 화면(연못)'],
 breath:['4초씩, 2분','첫 화면(구름)'],shop:['카페와 빵집, 눈 오는 날','칠판 화면'],pack:['2박, 눈, −4℃에서 4℃','첫 화면(여행 가방)'],date:['서울, 넉 달 뒤 날짜','첫 화면(꽃 아래 식탁)'],thunder:['없음','첫 화면(번개)'],
 feel:['−3℃, 초속 4m','첫 화면(겨울 원두막)'],rest:['체감 33도, 100분 일하고 20분 쉬기','첫 화면(그늘막)'],monsoon:['1일째','지도 화면'],eye:['첫 판','지도 화면'],which:['첫 문제','밤하늘 화면']};
const all=[...APPS,...GAMES],by=Object.fromEntries(all.map(a=>[a.id,a]));
export const LIST=Object.keys(X).map((id,i)=>({...by[id],n:i+1}));
if(LIST.length!==all.length)throw Error('순서표와 앱 목록 개수가 다름');
export const say=a=>`보낸 파일을 피클 미니앱으로 만들고 스토어 등록 초안까지 부탁해.
index.html 은 완성본이야. 화면과 글은 고치지 말고 그대로 써 줘.${a.w?'\n날씨는 같이 보낸 app.py 가 피클의 날씨 조회를 불러서 넘겨줘. 조회가 안 되면 화면에서 손으로 고르게 되어 있어.':''}

이름: ${a.name}
아이콘: ${a.icon}
한 줄 소개: ${a.line}
카테고리: ${a.cat}
예시 데이터: ${X[a.id][0]}
미리보기 화면: ${X[a.id][1]}

공개하기 전에 초안을 먼저 보여 줘.`;
if(import.meta.main||process.argv[1]?.endsWith('pack.mjs')){for(const a of LIST){const d=path.join(O,String(a.n).padStart(2,'0')+' '+a.name.replace('?',''));fs.mkdirSync(d,{recursive:true});fs.copyFileSync(path.join(R,'dist',a.id+'.html'),path.join(d,'index.html'));if(a.w)fs.copyFileSync(path.join(R,'app.py'),path.join(d,'app.py'));fs.copyFileSync(path.join(SH,a.id+'.jpg'),path.join(d,'미리보기.jpg'));fs.writeFileSync(path.join(d,'등록글.txt'),say(a)+'\n')}console.log(LIST.length+'개 묶음')}
