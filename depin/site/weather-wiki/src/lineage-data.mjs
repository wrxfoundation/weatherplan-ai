// 기상과학 계보도 자료. 손으로 고치는 파일이다. 고친 뒤 node tools/check-lineage.mjs
// 사람 한 줄: id|줄기|해|이름|원어 이름|산 해|남긴 것|한두 문장|글(없으면 비움)|출처
//   해는 「남긴 것」의 해. 정확한 해가 출처에 없으면 해 뒤에 「~무렵」 따위를 붙인다(차례는 앞의 숫자로 센다). 산 해를 출처에서 못 봤으면 비운다
// 선 한 줄: 앞>뒤|갈래|까닭|출처. 갈래는 KIND 의 글자. 출처로 확인한 선만 넣고, 비슷해 보인다는 까닭만으로 잇지 않는다
export const STEM={m:'재는 기구',w:'바람',c:'구름, 비, 눈',s:'폭풍과 예보',n:'계산하는 날씨',g:'온실과 기후',o:'높은 하늘'};
export const KIND={
T:['배움','스승과 제자, 또는 그 밑에서 일하며 배운 사이'],
L:['이어받음','앞사람의 글과 기구, 생각을 받아 다음으로 나아감'],
W:['함께','같이 연구했거나 한집안이거나 오래 편지를 나눈 사이'],
R:['맞섬','앞사람의 설명을 반박하거나 고침'],
N:['따로','이어졌다는 기록 없이 같은 것에 닿음']};
const P=`
munjong|m|1441|문종|이향(李珦)|1414~1452|측우기|세자 시절, 땅에 스민 빗물로는 비의 양을 알기 어렵다며 그릇에 받아 재는 법을 시험했다. 이듬해 같은 규격의 기구가 전국에 놓였다.|cheugugi|ency-cheug
kepler|c|1611|케플러|Johannes Kepler||눈송이는 왜 여섯 모인가라는 물음|새해 선물로 쓴 작은 책에서 눈송이의 여섯 모를 따졌다. 답은 못 냈지만 물음은 남았다.|snow-crystals|snow
descartes|c|1637|데카르트|René Descartes||눈 결정의 생김새를 적은 기록|날씨를 다룬 책에 눈 결정의 모양을 자세히 적었다. 빈 공간은 있을 수 없다고 믿은 사람이기도 하다.|snow-crystals|snow
galileo|m|1638|갈릴레이|Galileo Galilei|1564~1642|날아가는 물체의 길|떨어지고 날아가는 것의 규칙을 책으로 냈다. 말년에 집으로 찾아온 젊은 토리첼리와 석 달 남짓을 보냈다.||mt-torr
castelli|m|1639|카스텔리|Benedetto Castelli|1578~1643|유럽의 우량계|물의 흐름을 연구한 수도사. 비를 그릇에 받아 잰 유럽의 이른 기록을 남겼다.||mt-cast
torricelli|m|1644|토리첼리|Evangelista Torricelli|1608~1647|수은 기압계|수은을 채운 관을 거꾸로 세워 공기가 누르는 힘을 눈에 보이게 했다. 우리는 공기의 바다 밑에 산다고 편지에 적었다.|barometer|mt-torr
pascal|m|1648|파스칼|Blaise Pascal|1623~1662|높이 오르면 기압이 낮아진다는 증거|매형 페리에에게 부탁해 같은 관을 산꼭대기로 올려 보냈다. 수은은 높은 곳에서 낮아졌다.|barometer|lh-peri
halley|w|1686|핼리|Edmond Halley|1656~1742|무역풍과 몬순을 그린 바람 지도|혜성의 그 핼리다. 바람의 까닭은 태양이 데우는 자리가 서쪽으로 옮겨 가기 때문이라고 보았다.|monsoon|rs-wind
hadley|w|1735|해들리|George Hadley|1685~1768|지구가 돌아서 바람이 비낀다는 설명|본업은 변호사. 적도로 가는 공기가 도는 땅을 따라잡지 못해 비스듬히 분다고 했다. 오래도록 거의 읽히지 않았다.|trade-winds|persson
saussure|m|1783|소쉬르|Horace-Bénédict de Saussure||머리카락 습도계와 시안계|머리카락이 늘고 주는 것으로 물기를 재고, 파란 종이 바퀴로 하늘의 파랑을 쟀다.|hair-hygrometer|ec-deluc
deluc|m|1787|들뤼크|Jean-André Deluc|1727~1817|기압으로 산 높이를 재는 법|기압계와 습도계를 들고 산을 오른 제네바 사람. 지구가 도는 것이 바람의 방향을 바꾼다는 생각도 적었다.||ec-deluc
dalton|w|1787~1787년부터|돌턴|John Dalton|1766~1844|날마다 적은 날씨 일지와 바람의 설명|원자론의 돌턴은 1787년부터 평생 날씨 일지를 썼다. 지구 자전과 바람을 스스로 따졌다.||persson
lamarck|c|1802|라마르크|Jean-Baptiste Lamarck||구름을 갈래로 나눈 이른 글|생물을 연구한 그 라마르크다. 하워드와 거의 같은 때에 구름을 나누었지만 그의 이름들은 남지 않았다.|ten-clouds|wmo
humboldt|g|1817|훔볼트|Alexander von Humboldt||기온이 같은 곳을 이은 선|평균 기온이 같은 곳을 선으로 이어 세계의 더위와 추위를 지도에 그렸다. 비가 내린 양과 기압도 곧 그런 선으로 그려졌다.|cyanometer-1789|it-humb
howard|c|1803|하워드|Luke Howard|1772~1864|구름의 이름|약을 만들던 사람이 적운, 층운, 권운, 난운이라는 이름을 지었다. 지금 쓰는 구름 이름의 뿌리다.|ten-clouds|pdr
goethe|c|1815|괴테|Johann Wolfgang von Goethe||구름에게 바친 시|하워드의 글을 독일어로 읽고 구름을 다시 보았다. 편지를 나누고 시를 썼다.|goethe-howard-1820|pdr
brandes|s|1820|브란데스|Heinrich Wilhelm Brandes|1777~1834|날씨를 지도에 그리자는 생각|여러 곳의 같은 때 관측을 한 장에 모으면 날씨가 움직이는 모습이 보인다고 했다.|weather-map|it-bran
fourier|g|1824~1820년대|푸리에|Joseph Fourier|1768~1830|대기가 땅의 열을 붙든다는 생각|햇빛은 쉽게 들어오지만 땅에서 나가는 열은 그만큼 쉽게 빠져나가지 못한다고 보았다.|greenhouse-effect|aip-co2
dove|w|1827|도베|Heinrich Wilhelm Dove|1803~1879|날씨가 바뀌는 차례|바람이 도는 차례에서 날씨의 규칙을 찾으려 했다. 수십 년 동안 독일 기상학을 이끌었다.||ec-dove
redfield|s|1831|레드필드|William C. Redfield|1789~1857|폭풍은 돌면서 나아간다|폭풍의 바람이 가운데를 두고 시계 반대쪽으로 돌며, 그 가운데가 움직인다는 글을 냈다.||ec-redf
coriolis|w|1835|코리올리|Gaspard-Gustave de Coriolis|1792~1843|도는 틀에서 생기는 힘|기계를 연구하다 얻은 식이다. 바람을 다룬 글은 아니었고, 기상학이 그의 이름을 붙인 것은 훨씬 뒤다.|coriolis|mt-cori
espy|s|1841|에스피|James Pollard Espy|1785~1860|오르는 공기가 구름과 비를 만든다|물기가 물방울이 될 때 내놓는 열이 공기를 더 밀어 올린다고 보았다. 책 이름은 『폭풍의 철학』.||ec-espy
loomis|s|1846|루미스|Elias Loomis|1811~1889|폭풍을 그린 일기도|두 사람의 긴 다툼을 말이 아니라 지도로 풀었다. 기압과 기온, 바람을 한 장에 그렸다.|weather-map|ec-loom
foucault|w|1851|푸코|Léon Foucault||지구가 도는 것을 보여 준 진자|흔들리는 추의 길이 천천히 돌아가는 것으로 지구가 돈다는 사실을 사람들 눈앞에 보였다.|coriolis|pers98
henry|s|1852~1850년대|헨리|Joseph Henry|1797~1878|전신으로 모은 날씨|스미스소니언을 이끌며 전신으로 들어온 소식으로 날씨를 알리는 틀을 놓았다.||ec-henr
leverrier|s|1854|르베리에|Urbain Le Verrier|1811~1877|폭풍이 지나간 길 되짚기|해왕성의 자리를 셈한 천문학자. 크림 전쟁의 함대를 덮친 폭풍의 길을 밝히고 경보망을 짰다.|balaklava-storm-1854|ec-leve
maury|w|1855|모리|Matthew Fontaine Maury|1806~1873|바다의 바람과 해류|배들이 적은 바람과 해류를 모아 바다의 길을 연구했다.||ec-maur
ferrel|w|1856|페렐|William Ferrel|1817~1891|도는 지구 위 공기의 운동식|시골 교사가 뉴턴과 라플라스의 책을 혼자 읽고, 지구가 도는 것이 어느 쪽 바람이든 비끼게 한다고 밝혔다.|coriolis|ec-ferr
foote|g|1856|푸트|Eunice Newton Foote||이산화탄소가 햇볕에 더 뜨거워진다는 실험|유리관 두 개와 온도계로 해냈다. 그런 기체가 많은 대기라면 지구가 더웠을 것이라고 적었다.|greenhouse-effect|pt-foot
buys|w|1857|보이스발로트|C. H. D. Buys Ballot|1817~1890|바람을 등지면 왼쪽이 저기압|네덜란드의 관측을 지도에 놓고, 바람이 기압 차이와 직각으로 분다는 규칙을 찾았다.||ec-buys
helmholtz|n|1858|헬름홀츠|Hermann von Helmholtz|1821~1894|소용돌이의 법칙|흐르는 것 속의 소용돌이가 쉽게 사라지지 않는 까닭을 식으로 적었다.||ec-ross
fitzroy|s|1859|피츠로이|Robert FitzRoy|1805~1865|폭풍 경보와 「예보」라는 말|비글호의 선장이었던 사람. 항구에 폭풍을 알리는 신호를 걸고, 날씨를 미리 알리는 일에 예보라는 이름을 붙였다.|fitzroy|lh-fitz
tyndall|g|1859|틴들|John Tyndall|1820~1893|열을 붙드는 기체 가려내기|기체마다 열을 얼마나 붙드는지 관에 넣어 쟀다. 수증기와 이산화탄소가 걸렸다.|greenhouse-effect|aip-co2
croll|g|1864|크롤|James Croll|1821~1890|지구 길이 바뀌면 빙하기가 온다는 생각|학교 건물을 지키며 책을 읽던 사람이, 지구 궤도의 찌그러짐이 빙하를 부른다고 셈했다.|milankovitch|ec-crol
abbe|s|1869|애비|Cleveland Abbe|1838~1916|전신으로 낸 날씨 소식지|신시내티 천문대에서 여러 도시의 소식을 모아 내일의 날씨를 알렸다. 1901년에는 날씨를 물리 법칙으로 풀자고 적었다.|cleveland-abbe|ec-abbe
hilde|c|1879|힐데브란손|Hugo Hildebrand Hildebrandsson||사진으로 엮은 구름 도감|사진 열여섯 장으로 구름을 가려 보였다. 1897년에는 먼 두 곳의 기압이 시소처럼 오르내린다는 것도 알아봤다.|ten-clouds|wmo
koppen|g|1884|쾨펜|Wladimir Köppen|1846~1940|세계 기후의 지도|기온과 비로 땅의 기후를 나눴다. 아흔 살 무렵까지 고쳐 그렸다.|koppen|wku
bentley|c|1885|벤틀리|Wilson Bentley|1865~1931|눈 결정 사진|미국의 농부. 현미경에 사진기를 달아 마흔여섯 해 동안 눈 결정 5,000장 넘게 찍었다.|wilson-bentley|snow
aitken|c|1888|에이트컨|John Aitken|1839~1919|먼지를 세는 기계|물방울이 생기려면 달라붙을 먼지가 있어야 한다는 것을 보이고, 공기 속 먼지를 세는 기계를 만들었다.|cloud-chamber-1911|ec-aitk
poincare|n|1890|푸앵카레|Henri Poincaré|1854~1912|작은 차이가 크게 벌어지는 셈|천체의 길을 풀다가, 처음의 아주 작은 차이가 나중에 크게 달라질 수 있음을 보았다.|butterfly-effect|mt-poin
hertz|n|1890|헤르츠|Heinrich Hertz||전자기파 실험|전파가 정말 있다는 것을 보인 물리학자. 날씨와는 조수 한 사람으로 이어진다.||na-bjer
nansen|w|1893|난센|Fridtjof Nansen||얼음에 갇혀 떠간 프람호|배를 일부러 얼음에 가두고 북극해를 떠갔다. 얼음이 바람의 오른쪽으로 비껴 흐르는 것을 눈여겨보았다.|fram-1893|ec-ekma
hogbom|g|1894~1890년대|회그봄|Arvid Högbom||탄소가 돌고 도는 양|화산과 바다, 공장이 내놓고 거두는 이산화탄소를 셈했다.|greenhouse-effect|aip-co2
arrhenius|g|1896|아레니우스|Svante Arrhenius|1859~1927|이산화탄소가 바뀌면 기온이 얼마나 바뀌나|빙하기의 까닭을 찾다가, 이산화탄소의 양으로 지구의 온도를 손으로 셈했다.|greenhouse-effect|aip-co2
angstrom|g|1900|옹스트룀|Knut Ångström||이산화탄소는 이미 가득하다는 반론|관에 든 기체로 재어 보니 양을 바꿔도 막는 열이 거의 그대로였다. 온실 이론은 오래 밀려났다.||aip-co2
teisserenc|o|1902|테스랑 드보르|Léon Teisserenc de Bort|1855~1913|성층권|풍선 236개를 11km 위로 띄워, 어느 높이부터는 더 추워지지 않는다는 것을 확인했다.||ec-teis
assmann|o|1902|아스만|Richard Assmann|1845~1918|성층권과 통풍 습도계|햇볕에 속지 않는 온도계를 만들어 하늘로 올렸다. 친구와 거의 같은 때에 같은 층을 찾았다.||ec-assm
ekman|w|1902|에크만|Vagn Walfrid Ekman|1874~1954|깊어질수록 비껴 흐르는 바닷물|바람이 민 바닷물은 깊은 층으로 갈수록 조금씩 더 오른쪽으로 돈다는 것을 식으로 풀었다.||ec-ekma
vbjerknes|s|1904|빌헬름 비에르크네스|Vilhelm Bjerknes|1862~1951|날씨를 물리 문제로 풀자는 계획|지금의 하늘을 정확히 알고 법칙을 쓰면 내일의 하늘이 나온다. 그 뒤의 예보는 이 계획의 풀이다.|bergen-fronts|na-bjer
wilson|c|1911|찰스 윌슨|C. T. R. Wilson|1869~1959|안개상자|산꼭대기에서 본 무지갯빛 고리를 실험실에서 만들려다 입자의 길이 보이는 상자를 얻었다.|cloud-chamber-1911|nb-wils
wegener|c|1911|베게너|Alfred Wegener|1880~1930|얼음 알갱이가 물방울을 먹고 자란다는 생각|대륙이 움직인다고 한 그 사람이다. 본업은 기상학자였고 그린란드에서 숨졌다.|wegener-1930|ec-wege
wada|m|1917|와다 유지|和田雄治|1859~1918|측우기를 다시 알린 보고서|인천의 관측소를 맡은 일본 기상학자. 조선의 관측 기록을 뒤져 측우기를 세상에 알렸다.|seoul-observatory-1907|ency-cheug
jbjerknes|s|1919|야코브 비에르크네스|Jacob Bjerknes|1897~1975|전선과 저기압|스물을 갓 넘긴 나이에 찬 공기와 더운 공기의 경계를 그려 냈다. 쉰 해 뒤에는 엘니뇨를 바람과 이었다.|bergen-fronts|ao-berg
milankovitch|g|1920|밀란코비치|Milutin Milanković|1879~1958|지구의 흔들림과 햇빛의 달력|지구 길과 기울기의 느린 변화가 땅에 닿는 햇빛을 어떻게 바꾸는지 손으로 셈했다.|milankovitch|lh-mila
lindemann|o|1922|린데만|Frederick Lindemann||유성으로 잰 높은 하늘|별똥별이 타는 높이로 50km 위의 공기가 생각보다 짙고 따뜻하다고 보았다.||ec-dobs
richardson|n|1922|리처드슨|Lewis Fry Richardson|1881~1953|손으로 푼 여섯 시간 예보|전쟁터에서 구급차를 몰며 날씨를 셈했다. 답은 크게 틀렸지만 방법은 살아남았다.|richardson-1922|lynch-d
shaw|s|1922|네이피어 쇼|Napier Shaw|1854~1945|영국 기상청의 과학|기상청을 이끌며 엉뚱해 보이는 계산에 자리를 내주었다.||ec-rich
bergeron|c|1922|베리에론|Tor Bergeron|1891~1977|얼음에서 시작되는 비|안개 낀 숲길에서, 나무에 서리가 낄 때 안개가 걷히는 것을 보고 비의 씨앗을 떠올렸다.|bergen-fronts|ec-berg
terada|c|1925|데라다 도라히코|寺田寅彦||물리 연구실|이화학연구소에서 연구실을 이끈 물리학자. 제자가 눈으로 건너갔다.||riken
ward|g|1913|워드|Robert DeCourcy Ward||하버드의 기후학 교실|중국에서 온 젊은이가 이 교실에서 태풍과 비를 연구했다.||ec-zhu
zhu|g|1926|주커전|竺可楨|1890~1974|역사 기록으로 읽은 중국의 기후|옛 글에 적힌 꽃과 얼음으로 지난 기후를 되짚었다. 중국 기상학회를 세우는 데 함께했다.||ec-zhu
rufus|o|1915|루퍼스|Will Carl Rufus|1876~1946|연희전문의 천문학 수업|미국에서 온 천문학자. 뒤에 미시간대학으로 돌아가 조선의 제자를 불렀다.||ency-lee
leewc|o|1926|이원철|李源喆|1896~1963|별에서 관상대로|독수리자리의 별로 박사가 됐고, 광복 뒤 열여섯 해 동안 중앙관상대를 이끌었다.|lee-wonchul|ency-lee
ooishi|o|1926|오이시 와사부로|大石和三郎|1874~1950|일본 하늘의 세찬 바람|풍선을 1,288번 띄워 겨울 하늘의 센 서풍을 찾았다. 에스페란토로 낸 보고서는 거의 읽히지 않았다.|jet-stream|lewis
walker|g|1928|워커|Gilbert Walker|1868~1958|남방진동|인도의 가뭄을 미리 알려고 세계의 날씨 숫자를 견주다가, 태평양과 인도양의 기압이 번갈아 오르내림을 찾았다.|walker-circulation|ec-walk
dobson|o|1926|돕슨|Gordon Dobson|1889~1976|오존을 재는 분광계|햇빛을 갈라 머리 위의 오존을 쟀다. 같은 기계를 나라마다 놓아 오존의 철과 자리를 알아냈다.|ozone-hole|ec-dobs
chapman|o|1930|채프먼|Sydney Chapman|1888~1970|오존이 생기고 사라지는 까닭|햇빛이 산소를 갈랐다 붙이며 오존층을 만든다는 첫 이론을 냈다.|ozone-hole|nb-1995
raman|o|1940|라만|C. V. Raman||빛이 흩어지며 색을 바꾸는 현상|인도의 물리학자. 연구실에는 다이아몬드 300개가 있었다.|anna-mani|bett
nakaya|c|1936|나카야 우키치로|中谷宇吉郎|1900~1962|손으로 기른 눈 결정|추운 방에서 토끼털 끝에 눈을 길러, 기온과 물기가 모양을 정한다는 것을 밝혔다.|snow-crystals|hok
callendar|g|1938|캘린더|Guy Stewart Callendar|1898~1964|지구가 이미 더워지고 있다는 계산|증기 기관을 연구하던 기술자. 온도계 기록을 모아 연기와 기온을 이었다.|greenhouse-effect|ec-call
findeisen|c|1938|핀다이센|Walter Findeisen||비가 되는 얼음의 확인|베리에론의 생각을 실험으로 뒷받침했다. 비가 생기는 이 길에는 세 사람의 이름이 함께 붙곤 한다.||ec-berg
rossby|s|1939|로스비|Carl-Gustaf Rossby|1898~1957|하늘을 도는 긴 물결|높은 하늘의 큰 굽이가 어떻게 움직이는지를 짧은 식 하나로 적었다.|jet-stream|ec-ross
langmuir|c|1946|랭뮤어|Irving Langmuir|1881~1957|구름을 바꿔 보려는 실험|노벨상을 받은 화학자가 조수와 함께 냉동고에서 구름을 만들었다.|cloud-seeding-1946|smith
schaefer|c|1946|섀퍼|Vincent Schaefer||드라이아이스로 만든 눈|더운 7월, 냉동고를 식히려고 넣은 드라이아이스가 안개를 눈으로 바꿨다.|cloud-seeding-1946|smith
vonnegut|c|1946|보니것|Bernard Vonnegut||요오드화은|얼음과 결정 모양이 닮은 물질을 찾아 구름의 씨앗으로 썼다.|cloud-seeding-1946|smith
byers|s|1946|바이어스|Horace Byers|1906~1998|뇌우 속으로 들어간 비행기|비행기와 레이더로 뇌우의 안을 들여다보는 큰 조사를 짜고 이끌었다.||ec-byer
urey|g|1947|유리|Harold Urey||조개껍데기의 온도계|껍데기 속 산소의 무게로 옛 바다의 온도를 재는 길을 찾았다.|belemnite-thermometer|aip-cyc
libby|g|1949~1940년대|리비|Willard Libby||탄소 연대 재기|살아 있던 것에 남은 탄소의 양으로 나이를 재는 법을 만들었다.||uc-c14
charney|n|1950|차니|Jule Charney|1917~1981|컴퓨터가 낸 첫 날씨 계산|공기의 식에서 날씨와 상관없는 떨림을 걸러 냈다. 그제야 기계가 풀 수 있는 문제가 됐다.|eniac-1950|ec-char
neumann|n|1950|폰 노이만|John von Neumann|1903~1957|날씨를 컴퓨터의 첫 숙제로|새 기계로 풀 문제를 찾다가 날씨를 골랐다.|eniac-1950|ec-smag
klara|n|1950|클라라 폰 노이만|Klara Dan von Neumann|1911년 태어남|에니악에게 말하는 법|과학자들에게 에니악의 코드 짜는 법을 가르치고 마지막 코드를 살폈다. 논문 끝의 고마움 자리에 이름이 있다.|eniac-1950|klara
syono|s|1951|쇼노 시게카타|Shigekata Syono|1911~1969|도쿄대학의 기상학 연구실|이 연구실에서 배운 젊은이 여럿이 미국으로 건너가 기후 모형을 만들었다.||nb-mana
fujita|s|1971|후지타 데쓰야|藤田哲也|1920~1998|토네이도의 등급|부서진 자리를 읽어 바람의 세기를 매겼다.|fujita|ec-fuji
emiliani|g|1955|에밀리아니|Cesare Emiliani||바다 밑 진흙에서 읽은 빙하기|진흙 기둥 속 작은 껍데기를 한 층씩 재어 온도의 오르내림을 그렸다.|milankovitch|aip-cyc
phillips|n|1955|필립스|Norman Phillips||하늘 전체를 흉내 낸 첫 모형|아주 작은 컴퓨터로 한 달 치 대기의 흐름을 만들어 냈다.||aip-gcm
smagorinsky|n|1955|스마고린스키|Joseph Smagorinsky|1924~2005|기후 모형 연구실|에니악 계산에 함께한 젊은이가 대기 전체를 셈하는 연구실을 열었다.||ec-smag
plass|g|1956|플래스|Gilbert Plass||컴퓨터로 다시 셈한 온실 효과|이산화탄소가 두 배면 3~4도 오른다고 셈했다.||aip-co2
revelle|g|1957|레벨|Roger Revelle|1909~1991|바다가 다 삼켜 주지 않는다|바다가 이산화탄소를 생각만큼 받아들이지 못한다는 것을 밝혔다.|keeling-curve|aip-rev
suess|g|1957|쥐스|Hans Suess||나무 나이테에 남은 연료의 흔적|새 나무의 탄소에서 태운 연료가 섞인 자국을 찾았다.||aip-rev
keeling|g|1958|킬링|Charles David Keeling|1928~2005|킬링 곡선|하와이 산 위에서 공기 속 이산화탄소를 재기 시작했다. 첫날 값은 313ppm이었다.|keeling-curve|keel
riehl|c|1958|릴|Herbert Riehl||열대의 날씨|열대 하늘을 연구했다. 여학생을 박사 제자로 받아들여 둘레를 놀라게 했다.||eo-simp
simpson|c|1958|심프슨|Joanne Simpson|1923~2010|뜨거운 탑이 된 구름|키 큰 비구름이 열대의 열을 하늘 끝까지 나른다고 밝혔다. 기상학으로 박사가 된 첫 여성으로 소개된다.||eo-simp
mani|o|1960|안나 마니|Anna Mani|1918~2001|인도가 만든 기상 기구|기구를 제대로 만들고 맞추지 않으면 잰 값은 아무 뜻이 없다고 했다. 오존을 재는 기구도 만들었다.|anna-mani|alja
hamilton|n|1959|해밀턴|Margaret Hamilton||로렌즈의 컴퓨터를 다룬 첫 프로그래머|경험 없이 들어와 기계에 푹 빠졌다. 뒷사람을 가르치고 1961년에 다음 일로 옮겨 갔다.|butterfly-effect|quanta
fetter|n|1961|페터|Ellen Fetter||나비 모양을 그려 낸 계산|로렌즈의 숫자를 기계에 넣고 점을 찍어 그림으로 만들었다.|butterfly-effect|quanta
saltzman|n|1962~1960년대|솔츠먼|Barry Saltzman||끝없이 되풀이되지 않는 식|데워진 물의 흐름을 푸는 식에서 이상하게 가라앉지 않는 답을 보았다.||quanta
mintz|n|1963~1960년대|민츠|Yale Mintz||캘리포니아의 대기 모형|컴퓨터 시간이 모자라도 대기 전체를 셈하는 일에 매달렸다.||aip-gcm
arakawa|n|1966~1960년대|아라카와|Akio Arakawa||오래 돌려도 무너지지 않는 계산법|도쿄대학을 나와 로스앤젤레스로 건너갔다. 모형이 오래 버티게 하는 셈법을 만들었다.||aip-gcm
lorenz|n|1963|로렌즈|Edward Lorenz|1917~2008|나비효과|소수점 아래 몇 자리를 줄여 넣었더니 전혀 다른 날씨가 나왔다.|butterfly-effect|tech
manabe|n|1967|마나베 슈쿠로|Syukuro Manabe|1931년 태어남|이산화탄소가 두 배인 지구의 계산|공기 기둥 하나로 시작해 지구 전체의 기후 모형으로 나아갔다. 2021년 노벨 물리학상을 받았다.|greenhouse-effect|nb-2021
crutzen|o|1970|크뤼천|Paul Crutzen|1933~2021|질소 산화물이 오존을 줄인다|흙의 작은 생물이 내놓은 기체가 하늘 높은 곳의 오존까지 건드린다는 것을 보였다.|ozone-hole|nb-1995
lovelock|o|1972|러브록|James Lovelock||공기 속 프레온을 찾아낸 기계|아주 적은 기체를 잡아내는 기계를 배에 싣고 남극까지 가며 쟀다.||nb-rowl
rowland|o|1974|롤런드|F. Sherwood Rowland|1927~2012|프레온이 오존층을 깎는다는 경고|공장에서 나온 기체가 그 뒤 어떻게 되는지 물은 것이 시작이었다.|ozone-hole|nb-1995
molina|o|1974|몰리나|Mario Molina|1943~2020|프레온이 오존층을 깎는다는 경고|연구실에 온 지 석 달 만에 롤런드와 함께 답을 얻었다.|ozone-hole|nb-moli
hasselmann|n|1976|하셀만|Klaus Hasselmann|1931년 태어남|날씨의 소란에서 기후를 읽는 법|날마다 어지러운 날씨가 어떻게 느린 기후가 되는지를 식으로 이었다.||nb-2021
shackleton|g|1976|섀클턴|Nicholas Shackleton||빙하기의 박자를 맞춘 증거|진흙 기둥의 기록에서 지구 길의 느린 박자를 찾아, 잊힌 계산이 맞았음을 보였다.|milankovitch|aip-cyc
farman|o|1985|파먼|Joseph Farman||남극의 오존 구멍|남극 기지의 오존이 봄마다 크게 줄어드는 것을 알렸다.|ozone-hole|nb-1995`;
const E=`
galileo>castelli|T|카스텔리는 갈릴레이에게 배웠고, 뒤에는 가까운 벗이 됐다.|mt-cast
castelli>torricelli|T|토리첼리는 로마에서 카스텔리에게 배우고 그의 일을 도왔다.|mt-torr
galileo>torricelli|T|1641년 10월, 토리첼리는 갈릴레이의 집으로 들어가 마지막 몇 달을 함께 지내며 도왔다.|mt-torr
munjong>castelli|N|조선의 측우기가 거의 200년 앞선다. 두 기구가 이어졌다는 기록은 찾지 못했다.|mt-cast
munjong>wada|L|와다 유지는 조선의 기록을 뒤지다 측우기를 찾아내고, 유럽보다 앞선다고 보고서에 적었다.|ency-cheug
torricelli>pascal|L|수은 기둥 소식을 듣고 같은 실험을 되풀이한 뒤, 산에서 재어 보자고 했다.|lh-peri
descartes>pascal|R|1647년 파스칼을 찾아온 데카르트는 진공을 두고 다투었다. 파스칼 머릿속에 진공이 너무 많다고 편지에 적었다.|mt-pasc
kepler>descartes|N|스물여섯 해 사이를 두고 둘 다 눈송이를 들여다보았다. 앞 글을 읽었다는 기록은 찾지 못했다.|snow
halley>hadley|R|해들리는 태양이 데우는 자리로 푼 핼리의 설명을 고쳐, 지구가 도는 것으로 까닭을 바꿨다.|rs-wind
hadley>dalton|N|돌턴은 스스로 같은 설명에 닿았다. 책이 인쇄될 무렵에야 해들리가 먼저 적은 것을 알았다.|persson
saussure>deluc|R|습도계와 젖은 공기의 무게를 두고 제네바의 두 사람이 오래 다투었다.|ec-deluc
deluc>dalton|L|돌턴은 지구가 도는 것이 바람을 바꾼다고 말한 사람으로 들뤼크를 꼽았다.|persson
saussure>humboldt|L|훔볼트는 소쉬르가 만든 시안계를 들고 안데스에 올라 하늘의 파랑을 쟀다.|ao-cyan
lamarck>howard|N|거의 같은 해에 프랑스와 영국에서 따로 구름을 나누었다. 널리 퍼진 것은 하워드의 이름이다.|wmo
howard>goethe|W|괴테는 하워드의 글을 읽고 편지를 나누며 그에게 시를 바쳤다.|pdr
humboldt>dove|L|훔볼트가 그린 기온 지도를 도베가 달마다의 지도로 넓혔다.|ec-dove
hadley>dove|L|도베는 해들리의 설명을 줄기차게 내세웠다. 잊힌 이름이 널리 알려진 데에는 그의 몫이 크다.|persson
brandes>dove|T|도베는 브레슬라우에서 브란데스에게 기상학을 배우고 그의 자료를 파고들었다.|ec-dove
redfield>espy|R|폭풍 속에서 땅 가까이의 바람이 어떻게 부는지를 두고 두 사람이 뜨겁게 다투었다.|ec-loom
dalton>espy|L|에스피가 날씨에 빠진 것은 돌턴과 대니얼의 글을 읽고서였다.|ec-espy
redfield>loomis|L|루미스의 일기도는 폭풍 바람을 둘러싼 다툼을 눈에 보이게 정리했다.|ec-loom
espy>loomis|L|루미스는 오르는 공기와 물기의 열을 무겁게 본 에스피의 생각을 대체로 따랐다.|ec-loom
coriolis>foucault|N|푸코는 대학 사람이 아니었고, 코리올리의 식을 들어 본 적이 없었을 것이라고 본다.|pers98
foucault>ferrel|L|진자가 불러온 관심에 뉴턴과 라플라스의 책이 더해져 페렐의 첫 글이 나왔다.|pers98
maury>ferrel|L|바다와 대기를 다룬 모리의 책이 페렐을 움직였다.|ec-ferr
dove>ferrel|R|도베는 페렐의 식을 해들리 설명의 보탬으로만 여겼다. 페렐 쪽이 맞았다.|persson
espy>henry|L|에스피가 모은 자원 관측자의 망은 헨리가 전신으로 엮은 망에 자리를 넘겼다.|ec-espy
henry>foote|W|1856년 학회에서 푸트의 연구는 헨리가 대신 발표했다. 헨리는 그 뜻을 크게 보지 않았다.|pt-foot
foote>tyndall|N|푸트가 세 해 앞섰다. 틴들은 실험을 따로 했고, 그가 푸트의 글을 알았는지는 분명하지 않다.|pt-foot
dove>buys|T|도베를 따르던 보이스발로트는 기압이 바람을 정한다는 규칙으로 스승의 법칙에서 벗어났다.|ec-dove
ferrel>buys|N|한 해 앞서 페렐이 까닭까지 밝혔지만, 보이스발로트의 규칙은 관측에서 따로 나왔다.|pers98
leverrier>fitzroy|L|르베리에가 짠 경보망의 방법을 영국에서 먼저 실제로 돌린 사람이 피츠로이다.|ec-leve
fourier>tyndall|L|틴들도 푸리에처럼, 공기가 없다면 지구는 훨씬 차가울 것이라고 보고 그 공기를 실험했다.|aip-co2
tyndall>croll|W|크롤의 글이 나온 뒤 틴들을 비롯한 과학자들과 편지가 이어졌다.|ec-crol
ferrel>abbe|L|애비는 케임브리지의 항해력 사무소에서 페렐을 만났다.|ec-abbe
tyndall>arrhenius|L|열을 붙드는 기체라는 틴들의 실험 위에 아레니우스의 계산이 섰다.|aip-co2
hogbom>arrhenius|W|회그봄의 강연을 들은 것이 계산의 시작이었다. 자료도 회그봄에게 물었다.|aip-co2
arrhenius>angstrom|R|관에 든 이산화탄소를 재어 본 옹스트룀은 아레니우스의 계산이 틀렸다고 보았다. 아레니우스는 반박했다.|aip-co2
aitken>wilson|L|윌슨은 1894년 산꼭대기 관측소에서 에이트컨의 기계를 보았고, 그 원리를 안개상자로 넓혔다.|ec-aitk
wilson>nakaya|T|영국에 머물던 나카야는 윌슨을 여러 번 찾아가 가르침을 받았다.|riken
terada>nakaya|T|대학을 마친 나카야는 데라다의 연구실에서 조수로 일했다.|riken
bentley>nakaya|N|벤틀리는 반듯하고 고운 눈을, 나카야는 흐트러진 눈까지 찍었다. 어떻게 이어졌는지는 읽은 글에 나오지 않는다.|snow2
poincare>vbjerknes|T|1889년 파리에서 비에르크네스는 푸앵카레의 강의를 들었다.|na-bjer
hertz>vbjerknes|T|1890년 본으로 옮겨 헤르츠의 조수가 되었고 함께 연구했다.|na-bjer
nansen>ekman|L|난센은 얼음이 비껴 흐른 까닭을 식으로 풀어 보라고 젊은 에크만에게 권했다.|ec-ekma
vbjerknes>ekman|T|에크만을 이 문제로 이끌고 가르친 사람이 비에르크네스다.|ec-ekma
hilde>teisserenc|W|두 사람은 국제 구름 도감을 만드는 위원으로 함께 일했다.|ec-teis
teisserenc>assmann|W|결과를 나누던 친구 사이. 1902년에 거의 같은 때 성층권을 알렸다.|ec-assm
koppen>assmann|W|함부르크에서 만나 거의 평생 편지를 주고받았다.|ec-assm
assmann>ooishi|T|오이시는 아스만의 이름이 걸린 독일 린덴베르크 관측소에서 높은 하늘을 재는 법을 배웠다.|lewis
ooishi>rossby|N|일본 하늘의 센 바람은 1926년 보고서에 이미 있었다. 로스비 쪽이 이름을 붙인 것은 전쟁 뒤다.|lewis
koppen>wegener|W|베게너는 쾨펜의 사위다. 두 사람은 1924년 옛 기후의 책을 함께 냈다.|ec-wege
koppen>milankovitch|W|쾨펜이 밀란코비치의 계산을 알아보고 사위와 함께 쓴 책에 그래프를 실었다.|lh-mila
croll>milankovitch|L|궤도가 빙하기를 부른다는 크롤의 생각을 밀란코비치가 훨씬 꼼꼼한 계산으로 다시 세웠다.|lh-mila
wegener>bergeron|L|구름에서 얼음이 물방울을 먹고 자란다는 베게너의 글이 먼저 있었고, 베리에론은 그것이 비가 됨을 알아봤다.|ec-berg
bergeron>findeisen|L|핀다이센의 실험이 베리에론의 생각을 뒷받침했다.|ec-berg
vbjerknes>jbjerknes|T|아버지와 아들. 아들은 아버지의 연구소에서 전선을 찾아냈다.|na-bjer
vbjerknes>bergeron|T|베리에론은 베르겐의 비에르크네스 무리에 들어가 함께 일했다.|na-bjer
jbjerknes>bergeron|W|늙은 저기압에서 두 전선이 겹친다는 것을 베리에론이 알아보고 1922년에 야코브를 설득했다.|ec-berg
abbe>richardson|L|물리 법칙으로 날씨를 풀자는 애비의 글은 리처드슨 계산의 앞자리에 놓인다.|lynch-d
abbe>vbjerknes|N|세 해 사이로 미국과 노르웨이에서 같은 계획을 적었다.|lynch-d
vbjerknes>richardson|L|기상청에 들어간 1913년, 리처드슨은 비에르크네스의 계획을 알게 되고 그것을 숫자로 풀었다.|lynch-d
shaw>richardson|W|쇼는 리처드슨의 방법을 좋게 보고, 연구할 시간이 있는 관측소 자리를 주었다.|ec-rich
vbjerknes>rossby|T|로스비의 첫 직장이 베르겐의 연구소였다. 전선 이론이 태어나던 때다.|ec-ross
helmholtz>rossby|L|로스비의 물결은 헬름홀츠가 1858년에 적은 소용돌이 법칙 위에 서 있다.|ec-ross
hilde>walker|L|먼 두 곳의 기압이 시소처럼 움직인다는 실마리는 힐데브란손이 먼저 적었다.|psl
walker>jbjerknes|L|쉰 해 가까이 뒤, 야코브는 엘니뇨의 바람 고리에 워커의 이름을 붙였다.|iri
ward>zhu|T|주커전은 하버드에서 워드와 함께 공부하며 중국의 비와 태풍을 다룬 글을 썼다.|ec-zhu
rufus>leewc|T|연희전문에서 별을 가르친 루퍼스가 미시간대학에서 다시 이원철을 지도했다.|ency-lee
raman>mani|T|마니는 라만의 연구실에서 다이아몬드의 빛을 연구했다.|bett
lindemann>dobson|W|두 사람은 유성이 타는 높이로 높은 하늘의 온도를 짐작했고, 그것이 오존으로 이어졌다.|ec-dobs
tyndall>callendar|L|캘린더는 틴들과 아레니우스가 세우고 모두가 잊은 이론을 다시 꺼냈다.|ec-call
arrhenius>callendar|L|마흔 해 동안 밀려나 있던 계산을 캘린더가 새 기록으로 되살렸다.|ec-call
callendar>revelle|L|레벨은 이산화탄소가 늘고 있다는 캘린더의 외로운 주장을 알고 바다를 들여다보았다.|aip-rev
plass>revelle|L|이산화탄소가 쌓이면 더워진다는 플래스의 계산도 레벨의 눈에 들어왔다.|aip-rev
suess>revelle|W|1957년, 사람이 지구를 놓고 큰 실험을 하고 있다는 글을 함께 냈다.|ec-reve
revelle>keeling|T|레벨이 1956년에 킬링을 불러, 공기 속 이산화탄소를 오래 재는 일이 시작됐다.|ec-reve
rossby>byers|T|바이어스는 로스비의 첫 대학원생이었고, 평생 그의 일을 거들었다.|ec-byer
byers>fujita|W|후지타가 보낸 논문을 본 바이어스가 1953년 그를 시카고로 불렀다.|ec-fuji
syono>fujita|T|쇼노는 후지타의 박사 연구를 도쿄대학에서 뒷받침했다.|ec-fuji
syono>manabe|T|마나베는 쇼노의 연구실에서 기상학을 배웠다.|nb-mana
rossby>simpson|R|구름을 연구하겠다는 심프슨에게 로스비는 어린 여자아이에게 알맞은 주제라고 했다. 그 구름이 열대를 움직이고 있었다.|eo-simp
riehl>simpson|T|릴의 수업을 듣고 지도를 청했다. 1958년에는 뜨거운 탑 가설을 함께 냈다.|eo-simp
langmuir>schaefer|T|섀퍼는 랭뮤어의 조수였다. 냉동고의 구름은 두 사람의 실험이었다.|smith
schaefer>vonnegut|W|드라이아이스의 아쉬움을 같은 연구실의 보니것이 다른 물질로 메웠다.|smith
rossby>charney|T|시카고에서 로스비와 보낸 한 해를, 차니는 자기 연구 인생을 정한 때로 꼽았다.|ec-char
jbjerknes>charney|T|전쟁을 피해 로스앤젤레스에 온 야코브가 기상학 과정을 열었고, 차니가 거기서 배웠다.|ec-char
richardson>charney|L|차니가 에니악 논문을 보내자, 리처드슨은 크나큰 과학의 진보라고 축하했다.|lynch-d
neumann>charney|W|폰 노이만의 컴퓨터 계획에서 차니가 기상 연구를 이끌었다.|ec-char
neumann>klara|W|부부. 클라라는 에니악이 프로그램을 담아 두고 돌게 바꾸는 일에도 손을 보탰다.|klara
klara>charney|W|차니를 비롯한 기상학자들이 클라라에게 에니악의 코드 짜는 법을 배웠다.|klara
charney>phillips|W|프린스턴의 같은 연구 모임에서 하루 앞 날씨를 넘어 대기 전체로 나아갔다.|aip-gcm
charney>smagorinsky|T|강연 뒤 질문을 쏟아 낸 스마고린스키를 차니가 프린스턴으로 불렀다.|ec-smag
neumann>smagorinsky|L|필립스의 결과에 들뜬 폰 노이만이 새 연구 모임을 만들게 했고, 스마고린스키가 맡았다.|aip-gcm
phillips>smagorinsky|L|필립스가 시작한 대기 전체의 계산을 이어 갈 연구실이었다.|ec-smag
phillips>mintz|L|필립스의 논문을 읽고 민츠는 숫자 모형이 기상학의 가운데에 설 것이라고 믿었다.|aip-gcm
smagorinsky>manabe|W|스마고린스키가 1958년에 마나베를 미국으로 불러 함께 모형을 만들었다.|aip-gcm
arrhenius>manabe|L|일흔 해 만에 같은 물음을 다시 풀었다. 이번에는 오르내리는 공기까지 셈에 넣었다.|nb-2021
mintz>arakawa|W|민츠가 도쿄대학을 나온 아라카와를 불러 셈의 수학을 맡겼다.|aip-gcm
urey>emiliani|T|에밀리아니는 시카고 유리의 연구실에서 산소 온도계를 배웠다.|aip-cyc
milankovitch>emiliani|L|에밀리아니는 진흙 속 온도의 오르내림을 밀란코비치의 햇빛 계산과 견주었다.|aip-cyc
emiliani>shackleton|R|섀클턴은 같은 껍데기를 다시 재어, 껍데기가 온도보다 얼음의 양을 더 말해 준다고 고쳤다.|aip-cyc
milankovitch>shackleton|L|헤이스, 임브리와 함께 1976년에 낸 논문으로 밀란코비치의 계산이 되살아났다.|aip-cyc
poincare>lorenz|N|로렌즈보다 일흔 해 앞서 비슷한 것을 보았다. 로렌즈는 그 연구를 몰랐을 것이라고 본다.|arxiv
saltzman>lorenz|L|로렌즈의 나비를 그린 짧은 식은 솔츠먼의 식에서 빌려 온 것이다.|quanta
hamilton>fetter|T|해밀턴이 뒤를 이을 페터에게 기계 다루는 법을 가르쳤다.|quanta
hamilton>lorenz|W|로렌즈의 컴퓨터를 처음 맡은 사람이 해밀턴이다. 로렌즈는 논문 끝에 도움을 적었다.|quanta
fetter>lorenz|W|1963년 논문에는 숫자 계산을 맡아 준 페터에게 고맙다는 말이 있다.|quanta
lorenz>hasselmann|L|날씨는 멀리 내다볼 수 없는데 기후는 어째서 셈할 수 있나. 하셀만이 로렌즈가 남긴 물음에 답했다.|nb-2021
chapman>crutzen|L|채프먼의 이론대로라면 오존이 더 많아야 했다. 크뤼천이 모자라는 까닭을 찾았다.|nb-1995
libby>rowland|T|연구하는 법은 거의 모두 리비를 보고 들으며 배웠다고 롤런드는 적었다.|nb-rowl
lovelock>rowland|L|1972년 모임에서 러브록이 잰 프레온 이야기를 들은 것이 물음의 시작이었다.|nb-rowl
rowland>molina|T|몰리나는 1973년 가을 롤런드의 연구실에 들어가, 프레온이 어디로 가는지를 맡았다.|nb-moli
crutzen>molina|L|질소 산화물이 오존을 부순다는 크뤼천의 연구가 프레온의 힘을 가늠하는 잣대가 됐다.|nb-moli
dobson>farman|L|파먼의 동료들이 남극에서 쓴 기계가 돕슨의 분광계였다.|bas
rowland>farman|L|열 해 전의 경고가 있었기에, 줄어든 오존을 프레온과 이어 볼 수 있었다.|nb-1995
molina>farman|W|남극의 소식을 들은 몰리나는 얼음 구름 위의 화학을 실험해 구멍의 까닭을 밝혔다.|nb-moli`;
// 길 따라가기: id>id>…|물음
export const WAY=`
galileo>castelli>torricelli>pascal|공기에도 무게가 있을까
halley>hadley>dove>ferrel>buys|바람은 왜 비스듬히 불까
poincare>vbjerknes>richardson>charney>smagorinsky>manabe|날씨를 정말 계산할 수 있을까
fourier>tyndall>arrhenius>callendar>revelle>keeling|지구가 더워지는 줄 어떻게 알았을까
croll>milankovitch>emiliani>shackleton|빙하기는 왜 자꾸 돌아왔을까
chapman>crutzen>molina>farman|오존 구멍은 누가 알아챘을까
aitken>wilson>nakaya|구름과 입자와 눈은 어떻게 이어질까
vbjerknes>rossby>byers>fujita|토네이도의 등급은 어디서 왔을까
hilde>walker>jbjerknes|엘니뇨와 바람은 누가 이었을까`.trim().split('\n').map(l=>{const[a,q]=l.split('|');return{p:a.split('>'),q}});
const ec='https://www.encyclopedia.com/science/dictionaries-thesauruses-pictures-and-press-releases/',mt='https://mathshistory.st-andrews.ac.uk/Biographies/',ai='https://history.aip.org/climate/',nb='https://www.nobelprize.org/prizes/';
const X=(k,n,s)=>[k,['과학인명사전, '+n,ec+s]],M=(k,n,s)=>[k,['세인트앤드루스대학교 수학사, '+n,mt+s+'/']];
export const SRC=Object.fromEntries([
['ency-cheug',['한국민족문화대백과사전, 측우기','https://encykorea.aks.ac.kr/Article/E0058337']],['ency-lee',['한국민족문화대백과사전, 이원철','https://encykorea.aks.ac.kr/Article/E0045384']],
['snow',['눈 결정 연구의 역사, 칼텍 리브레히트','https://www.snowcrystals.com/history/history.html']],['snow2',['눈 결정의 이른 관찰, 칼텍','https://www.its.caltech.edu/~atomic/snowcrystals/earlyobs/earlyobs.htm']],
M('mt-torr','토리첼리','Torricelli'),M('mt-cast','카스텔리','Castelli'),M('mt-pasc','파스칼','Pascal'),M('mt-cori','코리올리','Coriolis'),M('mt-poin','푸앵카레','Poincare'),
['rs-wind',['왕립학회, 바람을 두고 벌인 논쟁','https://royalsociety.org/blog/2015/07/debating-the-winds/']],
['persson',['페르손, 해들리의 원리(기상학사, 2006)','https://courses.seas.harvard.edu/climate/eli/Courses/EPS281r/Sources/Hadley-cell/more/Persson-2006.pdf']],['pers98',['페르손, 코리올리 힘을 어떻게 이해할까(1998)','https://www.inscc.utah.edu/~reichler/6010/Coriolis/Persson.pdf']],
X('ec-deluc','들뤼크','deluc-jean-andre'),X('ec-dove','도베','dove-heinrich-wilhelm'),X('ec-redf','레드필드','redfield-william-c'),X('ec-espy','에스피','espy-james-pollard'),X('ec-loom','루미스','loomis-elias'),X('ec-leve','르베리에','le-verrier-urbain-jean-joseph'),X('ec-maur','모리','maury-matthew-fontaine'),X('ec-ferr','페렐','ferrel-william'),X('ec-buys','보이스발로트','buys-ballot-christoph-hendrik-diederik'),X('ec-crol','크롤','croll-james'),X('ec-abbe','애비','abbe-cleveland'),X('ec-aitk','에이트컨','aitken-john'),X('ec-teis','테스랑 드보르','teisserenc-de-bort-leon-philippe'),X('ec-assm','아스만','assmann-richard'),X('ec-ekma','에크만','ekman-vagn-walfrid'),X('ec-wege','베게너','wegener-alfred-lothar'),X('ec-rich','리처드슨','richardson-lewis-fry'),X('ec-berg','베리에론','bergeron-tor-harold-percival'),X('ec-zhu','주커전','zhu-kezhen'),['ec-walk',['과학인명사전, 워커','https://mathshistory.st-andrews.ac.uk/DSB/walker_gilbert.pdf']],X('ec-dobs','돕슨','dobson-gordon-miller-bourne'),X('ec-call','캘린더','callendar-guy-stewart'),X('ec-ross','로스비','rossby-carl-gustaf-arvid'),X('ec-byer','바이어스','byers-horace-robert'),X('ec-char','차니','charney-jule-gregory'),X('ec-smag','스마고린스키','smagorinsky-joseph'),X('ec-fuji','후지타','fujita-tetsuya-theodore'),X('ec-reve','레벨','revelle-roger-randall-dougan'),
['ec-henr',['세계인명백과, 헨리','https://www.encyclopedia.com/people/science-and-technology/physics-biographies/joseph-henry']],
['wmo',['세계기상기구, 국제 구름 도감의 역사','https://cloudatlas.wmo.int/en/history-of-the-ICA.html']],['pdr',['퍼블릭 도메인 리뷰, 하워드의 구름','https://publicdomainreview.org/collection/essay-on-the-modification-of-clouds/']],
['uc-c14',['시카고대학교, 탄소 연대 재기','https://news.uchicago.edu/explainer/what-is-carbon-14-dating']],['it-humb',['아이리시 타임스, 훔볼트의 기온 선','https://www.irishtimes.com/news/how-humboldt-came-to-draw-the-lines-1.181718']],['lh-peri',['린다홀 도서관, 페리에','https://www.lindahall.org/about/news/scientist-of-the-day/florin-perier']],['ao-cyan',['아틀라스 옵스큐라, 하늘의 파랑을 재는 기구','https://assets.atlasobscura.com/articles/a-scientist-invented-the-cyanometer-just-to-measure-the-blueness-of-the-sky']],['it-bran',['아이리시 타임스, 브란데스의 날씨 지도','https://www.irishtimes.com/news/brand-new-weather-theories-from-brandes-1.308424']],
['aip-co2',['미국물리학협회, 이산화탄소 온실 효과의 역사',ai+'co2.htm']],['aip-gcm',['미국물리학협회, 대순환 모형의 역사',ai+'GCM.htm']],['aip-cyc',['미국물리학협회, 빙하기 주기의 역사',ai+'cycles.htm']],['aip-rev',['미국물리학협회, 레벨의 발견',ai+'Revelle.htm']],
['pt-foot',['피직스 투데이, 푸트의 잊힌 발견','https://physicstoday.aip.org/news/eunice-newton-footes-nearly-forgotten-discovery']],['lh-fitz',['린다홀 도서관, 피츠로이','https://www.lindahall.org/about/news/scientist-of-the-day/robert-fitzroy/']],['lh-mila',['린다홀 도서관, 밀란코비치','https://www.lindahall.org/about/news/scientist-of-the-day/milutin-milankovic/']],
['wku',['웨스턴켄터키대학교, 쾨펜','https://people.wku.edu/charles.smith/chronob/KOPP1846.htm']],['na-bjer',['미국항공우주국, 비에르크네스','https://science.nasa.gov/earth/earth-observatory/vilhelm-bjerknes/']],['ao-berg',['아틀라스 옵스큐라, 비에르크네스 부자','https://www.atlasobscura.com/articles/how-a-father-and-son-helped-create-weather-forecasting-as-we-know-it']],
['nb-wils',['노벨상, 윌슨',nb+'physics/1927/wilson/biographical/']],['riken',['이화학연구소, 나카야와 윌슨','https://www.riken.jp/pr/historia/ukichiro_nakaya/index.html']],['hok',['홋카이도대학교, 나카야와 저온과학','https://www.global.hokudai.ac.jp/blog/low-temperature-science-the-past-present-and-future/']],
['lynch-d',['린치, 리처드슨의 꿈','https://arxiv.org/pdf/2210.01674']],['lewis',['루이스, 오이시의 관측(미국기상학회, 2003)','https://www.aos.wisc.edu/~aos610/HW2_Lewis_BAMS_Ooishi.pdf']],
['psl',['미국해양대기청, 남방진동의 역사','https://psl.noaa.gov/enso/misc/hxsoi.html']],['iri',['컬럼비아대학교, 비에르크네스와 엘니뇨','https://iridl.ldeo.columbia.edu/maproom/ENSO/New/bjerknes.html']],
['nb-1995',['노벨상, 1995년 화학상',nb+'chemistry/1995/press-release/']],['nb-rowl',['노벨상, 롤런드',nb+'chemistry/1995/rowland/biographical/']],['nb-moli',['노벨상, 몰리나',nb+'chemistry/1995/molina/biographical/']],['nb-2021',['노벨상, 2021년 물리학상',nb+'physics/2021/popular-information/']],['nb-mana',['노벨상, 마나베',nb+'physics/2021/manabe/biographical/']],
['bett',['베터 인디아, 안나 마니','https://thebetterindia.com/83063/anna-mani-scientist-meteorology-ozone-wind-energy/']],['alja',['알자지라, 안나 마니','https://www.aljazeera.com/news/2022/8/23/anna-mani-google']],['smith',['스미스소니언, 구름을 바꾸려 한 사람들','https://www.smithsonianmag.com/history-of-flight/climate-control-181122/']],['klara',['스미스소니언, 클라라 폰 노이만','https://www.smithsonianmag.com/science-nature/meet-computer-scientist-you-should-thank-your-phone-weather-app-180963716/']],
['keel',['스크립스 해양연구소, 킬링 곡선','https://keelingcurve.ucsd.edu/?p=276']],['eo-simp',['미국항공우주국, 심프슨','https://earthobservatory.nasa.gov/features/Simpson']],['quanta',['퀀타, 혼돈의 숨은 주인공들','https://www.quantamagazine.org/the-hidden-heroines-of-chaos-20190520/']],['tech',['MIT 테크놀로지 리뷰, 나비효과','https://www.technologyreview.com/2011/02/22/196987/when-the-butterfly-effect-took-flight/']],['arxiv',['로렌즈와 푸앵카레를 견준 글(arXiv)','https://arxiv.org/pdf/1306.5777v1.pdf']],['bas',['영국남극조사소, 오존 구멍','https://www.bas.ac.uk/media/beyondtheice/discovering-a-hole-in-the-ozone-layer/']]]);
export const WHO=P.trim().split('\n').map(l=>{const[id,st,y,n,o,l2,w,s,a,r]=l.split('|');return{id,st,y:parseInt(y),yl:y.split('~')[1]||parseInt(y)+'년',n,o,life:l2,w,s,a,r}}).sort((a,b)=>a.y-b.y);
export const TIE=E.trim().split('\n').map(l=>{const[ab,k,t,r]=l.split('|'),[a,b]=ab.split('>');return{a,b,k,t,r}});
