// 스토어에 적을 내용의 정본. id = 파일 이름, name = <title>, w = 피클 날씨 조회(api/weather)를 쓰는 앱
export const APPS=[
 {id:'asmr',name:'날씨 ASMR',icon:'🌧️',cat:'라이프스타일',w:0,line:'처마 밑 장맛비부터 눈보라 난로까지, 여덟 장면의 날씨 소리로 쉬어요'},
 {id:'touch',name:'날씨 손맛',icon:'❄️',cat:'게임',w:0,line:'눈밭을 밟고 성에를 닦고 살얼음을 깨요. 숨은 물건도 찾아보세요'},
 {id:'breath',name:'구름 숨',icon:'☁️',cat:'라이프스타일',w:0,line:'커졌다 작아지는 구름을 따라 2분만 숨을 쉬어요'},
 {id:'thunder',name:'번개 거리 재기',icon:'⚡',cat:'도구',w:0,line:'번쩍할 때, 우르릉할 때 두 번 누르면 번개까지 거리가 나와요'},
 {id:'feel',name:'체감온도 계산기',icon:'🌡️',cat:'도구',w:0,line:'기온에 습도와 바람을 더해 몸이 느끼는 온도를 바로 셈해요'},
 {id:'rest',name:'현장 휴식 알리미',icon:'⛱️',cat:'업무',w:0,line:'더운 날 일하는 시간과 쉬는 시간을 맞춰 알리고 기록해 줘요'},
 {id:'wear',name:'오늘 뭐 입지',icon:'🧥',cat:'라이프스타일',w:1,line:'아침과 낮 기온에 맞는 한 벌을 그림으로 골라 줘요. 쓸수록 내 몸에 맞아요'},
 {id:'out',name:'지금 나가도 될까',icon:'🐕',cat:'라이프스타일',w:1,line:'산책, 빨래, 세차, 캠핑. 지금 날씨에 할 만한 일을 순서대로 알려 줘요'},
 {id:'date',name:'비 안 올 날 고르기',icon:'💐',cat:'도구',w:0,line:'결혼식과 이사 후보 날짜에 지난 30년 동안 비가 온 비율을 견줘요'},
 {id:'guess',name:'그날 몇 도였을까',icon:'🎯',cat:'게임',w:0,line:'정말 있었던 하루의 기온을 온도계로 맞히는 게임'},
 {id:'type',name:'날씨 성격 테스트',icon:'🪟',cat:'재미',w:0,line:'아홉 번 고르면 나를 닮은 날씨 창문이 열려요'},
 {id:'diary',name:'날씨 일기',icon:'🎨',cat:'기록',w:0,line:'하루 하늘색 하나와 한 줄. 한 해가 색으로 남아요'},
 {id:'jeolgi',name:'절기 시계',icon:'🌾',cat:'정보',w:0,line:'스물네 절기가 언제 오고 무슨 뜻인지 둥근 시계로 봐요'},
 {id:'card',name:'오늘의 하늘 카드',icon:'💌',cat:'재미',w:1,line:'오늘 날씨에 맞는 그림엽서에 한마디를 적어 보내요'},
 {id:'sun',name:'노을 시계',icon:'🌇',cat:'정보',w:0,line:'해가 지기까지 남은 시간, 노을이 예쁜 때, 오늘 밤 달 모양'},
 {id:'cloud',name:'구름 이름 찾기',icon:'⛅',cat:'교육',w:0,line:'그림 속 구름을 누르거나 물음에 답하면 지금 본 구름의 이름이 나와요'},
 {id:'lunch',name:'날씨 점심',icon:'🍜',cat:'라이프스타일',w:1,line:'오늘 날씨에 당기는 점심을 하나로 정해 줘요'},
 {id:'shop',name:'사장님 날씨 문구',icon:'🥐',cat:'업무',w:1,line:'비 오는 날, 더운 날 가게 앞에 적을 한 줄과 단골에게 보낼 글을 만들어요'},
 {id:'quiz',name:'날씨 OX',icon:'🐸',cat:'교육',w:0,line:'속담과 상식, 맞을까 틀릴까. 하루 열 문제'},
 {id:'story',name:'하늘 사건 파일',icon:'🗂️',cat:'읽을거리',w:0,line:'물고기 비, 걷는 돌, 꺼지지 않는 번개. 3분짜리 날씨 이야기 여덟 편'},
 {id:'bingo',name:'계절 빙고',icon:'🍁',cat:'게임',w:0,line:'산책하며 계절을 찾아 누르는 빙고. 네 계절 판이 있어요'},
 {id:'pack',name:'여행 짐싸기',icon:'🧳',cat:'여행',w:0,line:'가는 곳의 기온과 할 일을 고르면 챙길 것이 나와요'}
];
// 먼저 만든 게임에서 가져오는 것
export const GAMES=[
 {id:'monsoon',name:'장마 디펜스',icon:'☔',cat:'게임',from:'monsoon-defense',line:'쏟아지는 장맛비에서 동네를 지키는 디펜스 게임'},
 {id:'eye',name:'태풍의 눈',icon:'🌀',cat:'게임',from:'storm-eye',line:'기압계를 끌어다 놓아 태풍의 길을 바꾸는 게임'},
 {id:'which',name:'이 하늘, 어디게?',icon:'🌍',cat:'게임',from:'which-sky',line:'별과 해와 달을 보고 어느 도시 하늘인지 맞혀요'}
];
