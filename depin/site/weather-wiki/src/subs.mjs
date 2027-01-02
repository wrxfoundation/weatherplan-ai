// 하위 소재: 갈래 색인에서 글을 한 번 더 나누는 열여섯 묶음. 글마다 하나만 고른다.
// 제목과 태그에 든 낱말로 점수를 매겨 저절로 고르니, 새 글은 tags 에 「눈 · 번개 · 태풍」처럼 흔한 말을 하나 적으면 된다.
// 엉뚱한 곳에 들어간 글은 아래 FIX 에 slug 로 적는다.
export const SUBS={
 storm:['태풍과 허리케인',/태풍|허리케인|사이클론|폭풍해일/],
 twist:['토네이도와 돌풍',/토네이도|용오름|회오리|돌풍|다운버스트|데레초|먼지회오리/],
 bolt:['번개와 우박',/번개|벼락|천둥|우박|뇌우|적란운|슈퍼셀|피뢰침|플라스마|정전기/],
 rain:['비와 홍수',/^비$|비$|홍수|장마|호우|폭우|소나기|몬순|강수|큰비|빗|산사태|우산|댐/],
 snow:['눈과 얼음',/^눈|눈$|얼음|빙하|눈보라|대설|폭설|상고대|서리|고드름|어는 비|눈사태|스키|빙판/],
 cold:['추위',/한파|추위|혹한|겨울|소빙|냉해|동상|온돌|저체온/],
 hot:['더위와 가뭄',/폭염|더위|열대야|가뭄|사막|최고기온|열섬|냉방|여름|기우제|열돌풍|산불|습구/],
 wind:['바람',/바람|제트기류|돌풍|강풍|^푄$|폭풍|기압|항해|풍력|풍선|기구$/],
 cloud:['구름과 안개',/구름|안개|연무|비행운|시정|인공강우/],
 light:['빛과 하늘색',/무지개|오로라|노을|신기루|햇무리|광학|빛$|섬광|햇빛|일식|브로켄|착시|하늘빛/],
 sea:['바다',/바다|파도|해류|해일|조류|해수면|엘니뇨|난파|배$|섬$/],
 dust:['먼지와 화산',/화산|먼지|황사|모래|더스트|스모그|대기오염|연기|산성비|오염/],
 air:['방 안의 공기',/실내|습도|환기|결로|곰팡이|에어컨|라돈|단열|공조/],
 space:['우주의 날씨',/우주|화성|목성|토성|금성|태양|타이탄|행성|외계|혜성|스카이랩/],
 life:['동물과 식물',/동물|새$|나비|거북|개구리|두꺼비|식물|나무|꽃|곤충|거미|펭귄|상어|소$|물고기|낙타|이구아나/],
 watch:['관측과 예보, 기후',/관측|예보|일기도|기상청|레이더|위성|온도계|기압계|백엽상|측우기|수치예보|기상학|통계|기록 논쟁|기후|계절|절기|용어|속설|속담/]};
export const FIX={coriolis:'wind',haboob:'dust','mad-max-sandstorm':'dust','martian-storm':'space','bodele-dust':'dust','walker-circulation':'sea',
 barometer:'watch',radiosonde:'watch','sunshine-recorder':'watch','tempest-prognosticator':'watch',punggidae:'watch','bergen-fronts':'watch','glaisher-1862':'watch',gwansanggam:'watch',milankovitch:'watch','butterfly-effect':'watch','greenhouse-effect':'watch','seoul-observatory-1907':'watch',
 'crop-circles':'twist','washington-tornado-1814':'twist','mine-canary':'air','fan-death':'air','legionnaires-1976':'air',
 'titanic-1912':'sea','edmund-fitzgerald-1975':'sea','perfect-storm-1991':'sea','sydney-hobart-1998':'sea','ata-castaways-1965':'sea','mun-sundeuk':'sea','john-manjiro-1841':'sea','spanish-armada-1588':'sea','dooagh-beach-2017':'sea','baychimo-1931':'sea','horse-latitudes':'wind','stardust-1947':'wind','sailing-stones':'wind',
 'typhoon-eye':'storm','laki-1783':'dust','krakatoa-1883':'dust','year-536':'dust','year-without-summer':'dust','scream-sky':'light',aurora:'light','red-sky':'light','viking-sunstone':'light','vadersolstavlan-1535':'light','wolhajeongin-eclipse':'light','gangwon-1609':'space',
 'belts-1658':'snow','estonia-ice-road':'snow','budori-cold-summer':'cold','big-die-up-1887':'cold','popsicle-1905':'cold','stradivari-cold':'cold','snag-1947':'cold','spearfish-1943':'cold',
 'dyrenforth-1891':'rain',giuje:'rain','cat-parade-rain':'rain','venice-council-2019':'rain','leaves-on-the-line':'life'};
const K=Object.keys(SUBS);
export function subOf(d){
  if(d.sub&&SUBS[d.sub])return d.sub;if(FIX[d.slug])return FIX[d.slug];
  let best='watch',top=0;for(const k of K){const re=SUBS[k][1];let n=0;
    d.tags.forEach((t,i)=>{if(re.test(t))n+=i<2?4:3});for(const w of d.title.split(/[ ,()]+/))if(re.test(w))n+=5;if(d.hook.split(/[ ,.()]+/).some(w=>re.test(w)))n+=1;
    if(n>top){top=n;best=k}}
  return best}
// 나라: 곳(place)의 첫 낱말. 「미국과 캐나다」는 앞의 나라로 센다
const NAT={'플로리다':'미국','뉴펀들랜드':'캐나다','세이블섬':'캐나다','대만':'타이완','사할린':'러시아','시베리아':'러시아','동파키스탄':'방글라데시','레위니옹':'프랑스령 레위니옹'};
export const nationOf=d=>{const w=(d.place||'').split(/[ ,(]/)[0].replace(/(과|와)$/,'');return NAT[w]||w};
