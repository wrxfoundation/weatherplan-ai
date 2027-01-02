// 항구와 바다와 짐. 바다마다 부는 것과 흐르는 것이 다르다
// at 은 두 항구(앞에서 뒤로 갈 때가 바른 쪽). cur 는 해류(+ 는 가는 쪽), wind 는 늘 부는 바람 [옆, 앞], ty 태풍, low 온대저기압, sq 소나기구름, fog 안개, ice 얼음, reef 산호초, boat 고깃배, whale 고래, rogue 큰 물마루
export const PORT={
  busan:{n:'부산',g:[35.1,129.04]},shanghai:{n:'상하이',g:[31.2,121.8]},tokyo:{n:'도쿄',g:[35.5,139.8]},singapore:{n:'싱가포르',g:[1.26,103.8]},mumbai:{n:'뭄바이',g:[18.95,72.85]},dubai:{n:'두바이',g:[25.27,55.3]},alex:{n:'알렉산드리아',g:[31.2,29.9]},rotterdam:{n:'로테르담',g:[51.95,4.1]},reykjavik:{n:'레이캬비크',g:[64.15,-21.9]},newyork:{n:'뉴욕',g:[40.65,-74.05]},panama:{n:'파나마',g:[8.95,-79.56]},santos:{n:'산투스',g:[-23.97,-46.3]},capetown:{n:'케이프타운',g:[-33.9,18.43]},sydney:{n:'시드니',g:[-33.86,151.2]},la:{n:'로스앤젤레스',g:[33.74,-118.26]},anchorage:{n:'앵커리지',g:[61.2,-149.9]}};
export const SEA={
  yellow:{n:'여름 안개 바다',at:['busan','shanghai'],via:[[33.5,126]],L:430,A:.12,fog:2,boat:9,look:'mist',risk:1.4,tags:['fog','boat']},
  kuro:{n:'쿠로시오',at:['busan','tokyo'],via:[[32.5,131.5],[33,137]],L:440,A:.2,cur:4.4,boat:4,whale:1,look:'day',risk:1,tags:['cur']},
  typh:{n:'태풍 길목',at:['singapore','busan'],via:[[10,111],[20,120.5],[28,126.5]],L:600,A:.24,cur:2.6,ty:1,look:'warm',risk:2.6,tags:['ty','cur']},
  scs:{n:'남중국해',at:['singapore','shanghai'],via:[[10,111],[20,118],[27,122.5]],L:560,A:.2,ty:1,reef:5,look:'warm',risk:2.8,tags:['ty','reef']},
  npac:{n:'북태평양',at:['tokyo','la'],via:[[42,170],[44,-160]],L:680,A:.3,wind:[1,7],cur:2.4,low:1,rogue:.5,look:'deep',risk:2.4,tags:['west','low']},
  bering:{n:'베링해',at:['tokyo','anchorage'],via:[[45,155],[53,-178],[54,-158]],L:560,A:.3,low:1,ice:12,look:'ice',risk:2.8,tags:['low','ice']},
  alaska:{n:'알래스카만',at:['la','anchorage'],via:[[45,-132],[56,-146]],L:520,A:.3,wind:[-5,2],whale:4,low:1,look:'aurora',risk:2,tags:['low','whale']},
  epac:{n:'동태평양',at:['panama','la'],via:[[6,-88],[15,-104],[25,-115]],L:500,A:.13,cur:-2,whale:3,sq:2,look:'sunset',risk:1.2,tags:['sq','whale']},
  carib:{n:'카리브해',at:['panama','newyork'],via:[[12,-79.5],[19,-74.5],[30,-73]],L:520,A:.18,cur:3,ty:1,reef:4,look:'lagoon',risk:2.6,tags:['ty','reef']},
  natl:{n:'북대서양',at:['newyork','rotterdam'],via:[[42,-50],[49,-15],[50.3,-1]],L:600,A:.3,cur:3.6,wind:[1,5],fog:1,ice:8,look:'mist',risk:2.4,tags:['cur','fog','ice']},
  green:{n:'그린란드 앞바다',at:['newyork','reykjavik'],via:[[43,-55],[56,-40]],L:500,A:.28,ice:17,fog:1,low:1,look:'ice',risk:2.8,tags:['ice','fog','low']},
  nsea:{n:'북해',at:['rotterdam','reykjavik'],via:[[57,1],[61,-8]],L:450,A:.36,low:1,rogue:1,boat:3,look:'aurora',risk:2.6,tags:['low','rogue']},
  biscay:{n:'비스케이만과 지중해',at:['rotterdam','alex'],via:[[50,-2],[45,-9],[36,-7],[37.5,8],[34.5,22]],L:520,A:.26,low:1,boat:5,look:'day',risk:1.9,tags:['low','boat']},
  suez:{n:'수에즈 운하와 홍해',at:['alex','dubai'],via:[[30,32.5],[20,38.5],[12.3,44],[17,57],[25.5,57.3]],L:430,A:.1,canal:1,look:'sand',risk:2,tags:['canal','side']},
  arab:{n:'아라비아해의 밤',at:['dubai','mumbai'],via:[[24.5,59],[20,66]],L:420,A:.14,boat:6,cur:2,look:'glow',risk:1.1,tags:['boat','cur']},
  bengal:{n:'벵골만',at:['mumbai','singapore'],via:[[7,76],[5.5,82],[6,94],[3,100.5]],L:520,A:.2,wind:[2,5],sq:5,look:'monsoon',risk:1.7,tags:['sq','west']},
  agul:{n:'아굴라스 해류',at:['mumbai','capetown'],via:[[5,62],[-18,50],[-33,31],[-35.5,20]],L:580,A:.34,cur:4.2,wind:[-1,-5],rogue:1,sh:1,look:'deep',risk:2.5,tags:['cur','rogue']},
  indian:{n:'인도양',at:['capetown','singapore'],via:[[-36,25],[-25,62],[-5,95],[-5.5,105]],L:600,A:.26,cur:1.8,wind:[3,3],ty:1,sh:1,look:'warm',risk:2.3,tags:['tys','west']},
  satl:{n:'남대서양 무역풍',at:['capetown','santos'],via:[[-30,-5],[-27,-28]],L:520,A:.2,wind:[1,7],whale:2,sh:1,look:'sunset',risk:1.1,tags:['trade','whale']},
  dold:{n:'적도 무풍대',at:['santos','newyork'],via:[[-16,-36],[-4,-33],[12,-50],[30,-68]],L:600,A:.1,sq:6,cur:2.4,look:'lagoon',risk:1.7,tags:['sq','cur']},
  forty:{n:'노호하는 40도',at:['capetown','sydney'],via:[[-42,40],[-44,90],[-42,135],[-38,151]],L:680,A:.42,wind:[1,11],rogue:1,low:1,sh:1,look:'storm',risk:2.8,tags:['forty','rogue']},
  coral:{n:'산호해',at:['sydney','singapore'],via:[[-25,155],[-11,145],[-9,128],[-4,112]],L:540,A:.16,reef:11,sq:2,sh:1,look:'lagoon',risk:2,tags:['reef','sq']},
  spac:{n:'남태평양',at:['sydney','la'],via:[[-25,-175],[0,-150],[20,-130]],L:640,A:.24,wind:[-4,2],ty:1,whale:2,sh:1,look:'sunset',risk:2.3,tags:['tys','whale']}};
// 해도 아이콘에 붙는 말
export const TAG={fog:'안개',boat:'고깃배',cur:'해류',ty:'태풍',tys:'거꾸로 도는 태풍',reef:'산호초',west:'센 바람',low:'겨울 폭풍',ice:'얼음',whale:'고래',sq:'소나기구름',rogue:'큰 물마루',canal:'좁은 물길',side:'옆바람',trade:'무역풍',forty:'늘 부는 폭풍'};
// 짐: k 운임, leak 1초에 새는 몫(싱싱할수록 큼), q 개수, tau 굼뜸, turn 도는 힘, wind 바람 타는 정도, roll 흔들리는 정도
export const CARGO={
  box:{n:'컨테이너',h:'옆으로 누우면 떨어짐',k:1,leak:.0042,q:15},
  oil:{n:'원유',h:'무거워 늦게 서고 늦게 돎. 부딪히면 새어 나감',k:1.3,leak:.0028,tau:4.4,turn:.78,spill:1,burn:1.15,q:4},
  banana:{n:'바나나',h:'빨리 익음. 서두를수록 이득',k:1.25,leak:.0098,q:12},
  car:{n:'자동차',h:'배가 높아 바람에 밀림',k:1.15,leak:.0046,wind:2.1,roll:1.15,q:12},
  piano:{n:'피아노',h:'쾅 부딪히면 망가짐',k:1.45,leak:.0026,shock:.16,q:8,late:1},
  sheep:{n:'양 떼',h:'흔들리면 멀미함',k:1.3,leak:.0045,sick:1,q:12,late:1},
  fire:{n:'불꽃놀이',h:'비를 맞으면 못 씀',k:1.45,leak:.0036,wet:1,q:12,late:1}};
