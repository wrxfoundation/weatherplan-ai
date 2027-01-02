// 영문판의 화면 말. 한국어 쪽의 글자를 하나씩 바꿔 끼우며, 여기에 없는 한글이 남으면 build-en.mjs 가 멈춘다
export const NAME='Weather WIKI';
// 갈래: src/taxonomy.mjs 의 큰 갈래와 하위 소재에 하나씩 맞춘다. 거기에 새로 생기면 여기에도 적어야 만들어진다
export const TOPICS={
 sky:{n:'How the sky works',t:'Where rain, wind and rainbows come from',s:{rain:'Rain, snow and ice',cloud:'Clouds and fog',wind:'Wind and pressure',storm:'Typhoons and tornadoes',bolt:'Lightning and hail',light:'Colors of the sky and mirages',sea:'Oceans and currents',clim:'Heat, cold and climate',dust:'Air and dust',space:'Weather beyond Earth'}},
 disaster:{n:'Disasters',t:'Days the sky changed',s:{storm:'Typhoons and hurricanes',flood:'Floods and storm surges',heat:'Heat waves, droughts and wildfires',cold:'Cold waves and avalanches',twist:'Tornadoes and hail',dust:'Volcanoes, dust and locusts',crash:'Ships, aircraft and cities'}},
 forecast:{n:'Observing and forecasting',t:'People who measured it, got it right, got it wrong or tried to change it',s:{tools:'Instruments and scales',birth:'How forecasts and warnings began',people:'Forecasters and weather services',wrong:'Missed forecasts and odd ones',control:'People who tried to make rain',record:'World and Korean records'}},
 history:{n:'History and war',t:'Days when the weather changed the course of events',s:{old:'Ancient and medieval wars',mid:'Wars from 1500 to 1900',ww:'The two world wars',cold:'Korea, the Cold War and after',spy:'Espionage and secret missions',joseon:'Skies over Joseon Korea',age:'Weather that changed nations and lives'}},
 adventure:{n:'Adventure and people',t:'People who held on, crossed over and found one another',s:{polar:'The Antarctic and the Arctic',sea:'Adrift at sea',land:'Surviving mountains and deserts',air:'In the air',rescue:'Rescues and helping hands',love:'People the weather brought together'}},
 case:{n:'Cases and commotions',t:'Weather that filled courtrooms and newspapers',s:{court:'Weather on trial',crime:'Crimes that used the weather',unsolved:'Unsolved mysteries',debunk:'The truth behind scary tales',fuss:'Unexpected commotions'}},
 works:{n:'Weather in the arts',t:'Skies on screen, on the page and in song',s:{drama:'TV dramas',film:'Films',novel:'Novels',poem:'Poems and plays',song:'Songs',game:'Games',art:'Paintings and music'}},
 myth:{n:'Myths and customs',t:'Prayers to the sky and stories about it',s:{bible:'Weather in the Bible',legend:'Myths and legends',rite:'Rain rites and seasonal days',fest:'Festivals and wagers'}},
 life:{n:'Everyday weather',t:'What we eat and wear, how we sleep and play',s:{food:'Food',home:'Homes',wear:'Clothes and fashion',indoor:'Indoor air',words:'Weather words and sayings',belief:'Is it true?',mind:'Body and mind',sport:'Sports'}},
 nature:{n:'Animals and plants',t:'Living things that read the weather and endure it',s:{beast:'Animals of land and water',bird:'Birds',bug:'Insects and spiders',plant:'Trees and flowers'}},
 work:{n:'Inventions and industry',t:'Things the weather made, and where the money goes',s:{invent:'Inventions born of the weather',find:'Scientific discoveries',trade:'Industry and money'}},
 future:{n:'The future and what-ifs',t:'Skies that have not arrived yet',s:{next:'The weather to come',whatif:'What if'}}};
export const GENRES={odd:'Strange but true',really:'Is it true?',mystery:'Mystery',wonder:'Wonder',horror:'Horror',suspense:'Suspense',tragedy:'Tragedy',war:'War',adventure:'Adventure',people:'Lives',discovery:'Inventions and discoveries',folk:'Customs',crime:'Crime and trials',love:'Love and kindness',future:'Weather ahead',home:'Homes and clothes',whatif:'What if?',taste:'Flavors made by weather',joseon:'Strange skies of Joseon',fashion:'Weather and fashion'};
export const REGIONS={kr:'Korea',asia:'Asia',eu:'Europe',na:'North America',sa:'Latin America',af:'Africa',oc:'Oceania',polar:'Polar regions',world:'Worldwide'};
export const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
// 첫 화면 차례와 문구. 문구는 [윗줄, 아랫줄, 설명 앞머리, 앞머리에 나온 글]. 글이 없으면 그 문구는 빠진다
export const STARTERS=['fish-rain','first-snow','d-day-forecast','cheugugi','parasite-rain','wilson-bentley','el-azizia-1922','rain-and-jeon','typhoon-maemi-2003'];
export const COPY=[
 ['What happened','in the sky that day?','From a town where fish fell with the rain to a night of 60-meter winds.',['fish-rain','typhoon-maemi-2003']],
 ['Who decides','when the first snow falls?','From the observatory that watches for it to the farmer who left 5,000 snowflakes.',['first-snow','wilson-bentley']],
 ['The rain stops.','The stories stay.','From a royal rain gauge to the pancakes Koreans crave on rainy days.',['cheugugi','rain-and-jeon']],
 ['The sky said no,','so they waited a day.','From the forecast that moved a landing to a record erased after 90 years.',['d-day-forecast','el-azizia-1922']]];
export const TRY=[['fish-rain','Fish that fell from the sky'],['first-snow','First snow'],['d-day-forecast','The D-Day forecast'],['el-azizia-1922','A wrong record']];
export const HERO={coast:'A weather vane on a grassy hill by the sea, with one large cloud dropping rain on the water under a clear sky',snow:'Snow falling on tiled and thatched houses in a mountain village, below a persimmon tree with a few fruits left',typhoon:'A typhoon seen from space, white bands of cloud winding around a small eye',city:'A city at dusk from a rooftop, with a tall thundercloud behind the buildings and distant lightning',aurora:'Green aurora over a red cabin on a snowy fjord, reflected in the water',dew:'A close look at a misty morning meadow, with dew on a spider web and clover',terrace:'A rainbow over terraced rice fields after rain, with drops on bamboo leaves in front',dunes:'A windy desert with sand streaming off a dune like smoke and a dust devil far away',cloudsea:'A sea of clouds at sunrise seen from a high mountain, with peaks like islands and one pine on a rock',window:'A window on a rainy day, with drops running down the glass, a steaming cup and a potted fern on the sill',blossom:'A stream lined with cherry trees in bloom, petals drifting onto the water and a stone bridge beyond'};

// 글자 그대로 바꾸는 말(글 마디와 aria-label · title · placeholder)
export const TEXT={
 '보기 설정':'Display settings','닫기':'Close','기기에 맞추기':'Fit to device','기본':'Default','태블릿':'Tablet','전자책':'E-reader',
 '글자, 여백, 화면을 한 번에 바꿉니다. 태블릿과 전자책은 글을 책처럼 한 쪽씩 넘깁니다.':'Sets text size, margins and screen together. Tablet and e-reader turn pages like a book.',
 '읽기 화면':'Page color','세피아':'Sepia','청록':'Teal','나이트':'Night','배경':'Background','색 번짐':'Color wash','단색':'Plain','종이 질감':'Paper','흰 종이':'White','가':'A',
 '문서 글자 크기':'Text size','글자 한 단계 작게':'Smaller text','글자 한 단계 크게':'Larger text','작게':'Small','보통':'Medium','크게':'Large','아주 크게':'Extra large',
 '본문 글꼴':'Typeface','고딕':'Sans','명조':'Serif','줄 간격':'Line spacing','좁게':'Tight','넓게':'Wide','여백':'Margins',
 '그날 하늘에서는 무슨 일이 있었을까요. 이야기로 읽고 출처로 확인합니다.':'What happened in the sky that day? Read it as a story, then check the sources.',
 '이 문서 읽기':'Read this article','저절로 내리기':'Auto-scroll','한 쪽씩 넘기기':'Turn pages','여기에 책갈피':'Bookmark here','저장':'Save','형광펜 긋기':'Highlight','목차':'Contents',
 '쪽 펼침':'Pages shown','알아서':'Auto','한 쪽':'One','두 쪽':'Two','내 책장':'My shelf','모두 보기':'See all','저장한 문서':'Saved articles','표시한 문장':'Highlights','최근 읽은 글':'Recently read',
 '단축키':'Shortcuts','문서 저장':'Save article','형광펜':'Highlighter','글자 크기':'Text size','쪽 넘기기':'Turn pages','찾기':'Search','닫기, 처음으로':'Close, then home',
 '설정, 저장한 문서, 표시한 문장, 읽은 기록은 이 브라우저에만 남습니다.':'Settings, saved articles, highlights and reading history stay in this browser only.',
 '느리게':'Slower','빠르게':'Faster','멈춤':'Pause','끝내기':'Done','앞쪽':'Back','설정':'Settings','나가기':'Exit','다음 쪽':'Next','살구':'Apricot','하늘':'Sky','민트':'Mint','밑줄':'Underline','복사':'Copy','지우기':'Remove',
 '목차로':'Back to contents','영상은 상상도':'AI-generated video','본문 ':'In text: ','본문으로 돌아가기':'Back to the text','장면 고르기':'Choose a scene'};
// 번호나 이름이 끼는 말
export const PATTERN=[[/^(.+)에서 (.+)까지 밀어서 비교$/,'Slide to compare: $1, $2'],[/^초속 (\S+(?: to \S+| or more)?)m\. ([\s\S]*)$/,'$1 m/s. $2'],[/^(\d[\d,]*)도$/,'$1°C'],[/^각주 (\d+)$/,'Note $1'],[/^본문 (\d+)번째 자리로$/,'Place $1 in the text'],[/^(.+) 접기$/,'Collapse $1']];

// 스크립트(app.js · ease.js · figv.js)의 말. 앞에서부터 차례로 바꾼다. 자리를 못 찾으면 멈춘다(원본이 바뀐 것이다)
export const JS={
'app.js':[
 ["g===0?'오늘, '+M+'월 '+Dd+'일'+(d[2]&&d[2]<n.getFullYear()?' · '+(n.getFullYear()-d[2]-(d[2]<0?1:0)).toLocaleString('ko-KR')+'년 전':''):d[0]+'월 '+d[1]+'일 · 오늘에서 '+Math.abs(g)+'일 '+(g>0?'뒤':'전')","(g===0?'Today, ':'')+MN[d[0]-1]+' '+d[1]+(g===0?(d[2]&&d[2]<n.getFullYear()?' · '+ago(n.getFullYear()-d[2]-(d[2]<0?1:0),'year'):''):' · '+(g>0?'in '+Math.abs(g)+(g===1?' day':' days'):ago(-g,'day')))"],
 ["y<0?'기원전 '+-y:y||''","y<0?-y+' BC':y||''"],["(d[2]?yr(d[2])+'년, ':'')","(d[2]?yr(d[2])+': ':'')"],
 ["el('b','',x[0]+'.'+x[1])","el('b','',MN[x[0]-1].slice(0,3)+' '+x[1])"],
 ["'오늘 '+M+'월 '+Dd+'일로 가기'","'Go to today, '+MN[M-1]+' '+Dd"],["'오늘 '+M+'월 '+Dd+'일'","'Today, '+MN[M-1]+' '+Dd"],
 ["b.previousElementSibling.textContent+(open?' 접기':' 펴기')","(open?'Collapse ':'Expand ')+b.previousElementSibling.textContent"],
 ["k?'「'+t+'」 이야기가 있는 날 '+k+'번. ':'「'+t+'」 글에는 날짜가 적힌 이야기가 없습니다. '","k?k+' dates tagged “'+t+'”. ':'No dated events are tagged “'+t+'”. '"],
 ["'문서 '+all+'편 보기'","'See '+all.toLocaleString('en-US')+' articles'"],
 ["split(' 문서 ')","split(': ')"],["nm+' '+l.length+'편'","nm+' · '+l.length"],["nm+' 글 모두 보기'","'See all from '+nm"],["x.yy+'년'","String(x.yy)"],
 ["Math.min(STEP,hit.length-lim)+'편 더 보기 (남은 글 '+(hit.length-lim)+'편)'","'Show '+Math.min(STEP,hit.length-lim)+' more ('+(hit.length-lim)+' left)'"],["hid.length+'편 더 보기'","'Show '+hid.length+' more'"],
 ["k+'개'","k.toLocaleString('en-US')+(k===1?' article':' articles')"],["x.m+'분 읽기'","x.m+' min read'"],
 ["'나에게 좋은 날씨는 '+mr.g","'Your best weather: '+mr.g"],["'나쁜 날씨는 '+mr.b+'입니다. 이 브라우저에 기억해 둔 결과입니다.'","'Your worst weather: '+mr.b+'. Saved in this browser.'"],
 [".replace(' 펼치기','')",""],["+l.length+'편',l,function(){var c=cur","+l.length,l,function(){var c=cur"],["'」 '+l.length+'편',l,null","'” '+l.length,l,null"],
 ["'「'+tag+'」 태그가 달린 글입니다. '","'Tagged “'+tag+'”. '"],["'「'+qx","'“'+qx"],
 ["on?'저장함':'저장'","on?'Saved':'Save'"],["'이 브라우저에 저장했습니다'","'Saved in this browser'"],["'저장을 지웠습니다'","'Removed from saved articles'"],
 ["on?'추천함':'이 글 추천'","on?'Recommended':'Recommend this article'"],["'이 글을 추천했습니다'","'You recommended this article'"],["'추천을 거뒀습니다'","'Recommendation removed'"],
 ["'주소를 복사했습니다'","'Link copied'"],["'주소를 복사하지 못했습니다. 주소창에서 복사해 주세요'","'Could not copy the link. Please copy it from the address bar'"],
 ["'인용 문구를 복사했습니다'","'Citation copied'"],["'복사하지 못했습니다. 문구를 직접 골라 복사해 주세요'","'Could not copy. Please select the text and copy it'"],
 ["'모두 접기'","'Collapse all'"],["'모두 펴기'","'Expand all'"],["'배경 영상 재생'","'Play background video'"],["'배경 영상 멈춤'","'Pause background video'"],["'모두 보기'","'See all'"],
 ["'황당한 실화'","'Strange but true'"],["'저장한 문서가 없습니다. 그림 위의 책갈피를 누르면 여기에 모입니다.'","'No saved articles yet. Tap the bookmark on a picture to keep it here.'"],
 ["'찾는 문서가 없습니다. 조건을 줄이거나 다른 낱말로 찾아보세요.'","'No articles match. Try fewer filters or another word.'"],["'다시 보기'","'See again'"],["'맨 위로'","'Back to top'"],["'닫기'","'Close'"],
 ["'찾는 글이 없습니다. 다른 낱말이나 초성으로 찾아보세요.'","'Nothing found. Try another word.'"],["'ko-KR'","'en-US'"]],
'ease.js':[
 ["k==='base'?'처음 크기와 여백으로 돌렸습니다':(k==='tab'?'태블릿':'전자책')+'에 맞췄습니다'","k==='base'?'Back to the default size and margins':'Set for '+(k==='tab'?'a tablet':'an e-reader')"],
 ["pos[s].p+'%까지':'다 읽음'","'Read to '+pos[s].p+'%':'Finished'"],["'나머지 '+(fr.length-4)+'줄 더 보기'","'Show '+(fr.length-4)+' more'"],
 ["name+' 지우기: '+text(m)","'Remove from '+name.toLowerCase()+': '+text(m)"],
 ["'문서의 「저장」을 누르면 여기에 모입니다.'","'Press Save on an article to keep it here.'"],["'글을 읽다가 문장을 골라 색을 입히면 여기에 모입니다.'","'Select a sentence and color it to keep it here.'"],
 ["'문서를 읽으면 여기에 남습니다.'","'Articles you read will appear here.'"],["'읽은 기록 지우기'","'Clear reading history'"],["'읽은 기록을 지웠습니다'","'Reading history cleared'"],["'문서 글자 크기 '","'Text size '"],
 ["'문서를 읽을 때 누르면 저장합니다'","'Saves the article you are reading'"],["'문서를 읽을 때 누르면 형광펜이 켜집니다'","'Turns on the highlighter in an article'"],["'이어서':'멈춤'","'Resume':'Pause'"],
 ["'화면을 누르면 멈추고 다시 누르면 이어집니다'","'Tap the page to pause, tap again to go on'"],["'오른쪽을 누르면 다음 쪽, 왼쪽을 누르면 앞쪽입니다'","'Tap the right side for the next page, the left side to go back'"],
 ["'문장을 누르면 칠하고, 다시 누르면 지웁니다'","'Tap a sentence to highlight it, tap again to clear it'"],["'문장을 복사했습니다'","'Sentence copied'"],["'복사하지 못했습니다. 글을 직접 골라 복사해 주세요'","'Could not copy. Please select the text and copy it'"],
 ["'글이 고쳐져 그 문장을 찾지 못했습니다'","'That sentence has changed and could not be found'"],["'지우기'","'Remove'"],["'책갈피'","'Bookmarks'"],["'표시한 문장'","'Highlights'"],["'여기에 책갈피를 꽂았습니다'","'Bookmark placed here'"],["'이어서 읽기 '","'Continue reading '"],
 ["'<div><h2>목차</h2><button class=\"ib\" type=\"button\" aria-label=\"닫기\">'","'<div><h2>Contents</h2><button class=\"ib\" type=\"button\" aria-label=\"Close\">'"],["'목차 열기. 지금 읽는 대목: '","'Open contents. Now reading: '"],["'목차'","'Contents'"]],
'figv.js':[["'그림 멈추기'","'Pause picture'"],["'그림 움직이기'","'Play picture'"]],
'nav.js':[
 ["'최근 찾은 말','모두 지우기'","'Recent searches','Clear all'"],["'읽던 글'","'Keep reading'"],["'갈래에서 고르기'","'Browse by topic'"],
 ["'문서 이름, 지역, 연도, 낱말로 찾습니다. ㅌㅍ처럼 초성만 써도 됩니다.'","'Search by title, place, year or any word.'"],
 ["c['g='+k],'장르'","c['g='+k],'Mood'"],["c['r='+k],'지역'","c['r='+k],'Region'"],["c['c='+k],'갈래'","c['c='+k],'Topic'"],["'바로 가기'","'Go to'"],
 ["any?'모두 든 글은 없어 하나라도 든 글을 찾았습니다':'글 '+num(l.length)+'편'","any?'No article has every word. These have at least one':num(l.length)+(l.length===1?' article':' articles')"],
 ["'갈래로 좁히기'","'Narrow by topic'"],["'전체'","'All'"],
 ["Math.min(20,L.length-lim)+'편 더 보기 (남은 글 '+(L.length-lim)+'편)'","'Show '+Math.min(20,L.length-lim)+' more ('+(L.length-lim)+' left)'"],
 ["'「'+v+'」에 맞는 문서가 없습니다. 다른 낱말로 찾아보세요.'","'Nothing found for “'+v+'”. Try another word.'"],
 ["'본문에서도 찾는 중입니다'","'Searching the full text too'"],["'본문까지 찾기'","'Search the full text'"],["'본문에서 찾는 중입니다'","'Searching the full text'"],
 ["'aria-label','메뉴')","'aria-label','Menu')"],["'메뉴 닫기'","'Close menu'"],["'글 '+num(W.items.length)+'편에서 찾기'","'Search '+num(W.items.length)+' articles'"],["'주 메뉴'","'Main menu'"],
 ["'랜덤 읽기'","'Random'"],["'보기 설정'","'Display'"],["'aria-label','갈래')","'aria-label','Topics')"],["'장르'","'Moods'"],["'지역'","'Regions'"],["'해 보기'","'Try it'"],["'찾아보기'","'Look up'"],
 ["W.cats[k]+' 모두'","'All in this topic'"],["$('span',t).textContent+' 모두 보기'","'See all'"],["'거르기'","'Filters'"],["r[0]+' 지우기'","'Remove '+r[0]"],["num(k)+'편 보기'","'Show '+num(k)+(k===1?' article':' articles')"],["'ko-KR'","'en-US'"]],
'play.js':[["c.t.textContent=km+'km 떨어진 번개의 천둥은 약 '+Math.round(s)+'초 뒤에 들립니다. 소리는 1초에 약 340m를 갑니다.'","c.t.textContent='Thunder from a flash '+km+' km away arrives after about '+Math.round(s)+' seconds. Sound travels about 340 m per second.'"],
 ["c.o('km',km+'km')","c.o('km',km+' km')"],
 ["mute?'소리 켜기':'소리 끄기'","mute?'Sound on':'Sound off'"],
 ["'번개 치기'","'Flash'"],
 ["'그만두기'","'Stop'"],
 ["'다시 치기'","'Flash again'"],
 ["'번쩍했습니다. 천둥이 올 때까지 세어 보세요.'","'There was the flash. Count until the thunder comes.'"],
 ["toFixed(1)+'초'","toFixed(1)+' s'"],
 ["'천둥이 닿았습니다. '+s.toFixed(1)+'초 걸렸으니 번개는 '+km+'km 밖에서 쳤습니다. 번쩍한 뒤 센 초를 3으로 나누면 대강의 km가 나옵니다.'","'The thunder has arrived. It took '+s.toFixed(1)+' seconds, so the flash was '+km+' km away. Divide the seconds you count by 3 for a rough distance in km.'"],
 ["'똑같은 숫자를 넣으면 끝까지 한 줄입니다. 진짜 날씨는 이렇게 끝자리까지 잴 수 없습니다.'","'Enter exactly the same number and the lines stay together to the end. Real weather cannot be measured to the last digit like this.'"],
 ["'붉은 선은 '+v+'에서 출발했습니다. 모형 속 시간 '+(k/N*25).toFixed(1)+'에서 갈라집니다. 자리를 늘리면 늦어질 뿐 언젠가는 갈라집니다.'","'The red line started from '+v+'. It parts from the blue one at model time '+(k/N*25).toFixed(1)+'. More decimal places only delay it. Sooner or later they part.'"],
 ["'파란 선은 .506127, 붉은 선은 '+v+'. 아직은 한 줄로 보입니다.'","'The blue line is .506127 and the red line is '+v+'. They still look like one line.'"],
 ["'영하 2도 부근에서 물기가 적으면 작고 얇은 판이 됩니다.'","'Near -2°C with little moisture, you get a small, thin plate.'"],
 ["'영하 2도 부근에서 물기가 넉넉하면 판에서 가지가 뻗습니다.'","'Near -2°C with plenty of moisture, branches grow from the plate.'"],
 ["'영하 6도 부근에서는 판이 아니라 가는 기둥이 자랍니다.'","'Near -6°C, thin columns grow instead of plates.'"],
 ["'영하 6도 부근에서 물기가 넉넉하면 바늘처럼 길어집니다.'","'Near -6°C with plenty of moisture, the columns stretch into needles.'"],
 ["'영하 15도 부근에서는 크고 얇은 판이 자랍니다.'","'Near -15°C, large thin plates grow.'"],
 ["'영하 15도 부근에서 물기가 넉넉하면 가지가 많은 별이 됩니다.'","'Near -15°C with plenty of moisture, you get a star with many branches.'"],
 ["' 누를 때마다 다른 송이가 나옵니다.'","' Every press grows a different one.'"],
 ["return(v<0?'영하 '+-v:v)+'도'","return v+'°C'"],
 ["'20도로 출발한 공기가 꼭대기에서 '+dg(top)+', 반대편 바닥에서는 '+dg(end)+'가 됩니다. '+dg(end-20)+'가 남습니다.'","'Air that starts at 20°C is '+dg(top)+' at the top and '+dg(end)+' at the foot of the other side. It ends up '+dg(end-20)+' warmer.'"],
 ["' 초속 '+d[2].replace(' 이상','')+'m'+(/이상/.test(d[2])?' 이상':'')+'. '+d[3]","' '+d[2].replace(/ or (?:more|higher|above|over)$/,'')+' m/s'+(/ or /.test(d[2])?' or more':'')+'. '+d[3]"],
 ["rain:'그림 위에서 좌우로 움직이면 바람이 붑니다.',snow:'그림 위에서 좌우로 움직이면 바람이 붑니다.',fog:'그림을 문지르면 안개가 걷힙니다.',storm:'그림을 누르면 번개가 한 번 더 번쩍합니다.',dusk:'그림 위에서 아래로 내려가면 해가 더 집니다.'","rain:'',snow:'',fog:'',storm:'',dusk:''"],
 ["p?'그림 움직이기':'그림 멈추기'","p?'Play picture':'Pause picture'"]]};
// 글 목록과 이어지는 기록은 언어마다 따로 둔다. 화면 설정(ww-read · ww-paper · ww-theme · ww-bg · ww-pen · ww-hero · ww-op)은 함께 쓴다
export const KEYS=['ww-saved','ww-liked','ww-rand','ww-pos','ww-marks','ww-hl','ww-dl','ww-view','ww-ix','ww-myr','ww-q'];
// 남아도 되는 한글: 초성 찾기 줄(app.js · nav.js)
export const ALLOW=["var CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';","/[가-힣]/g","/^[ㄱ-ㅎ]+$/"];
