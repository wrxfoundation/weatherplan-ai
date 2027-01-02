// 게임의 규칙이 정말은 어떤지. 숫자는 SRC 의 차례
const c=n=>`<sup>${n}</sup>`;
export const FACT={
thunder:`홀로 선 높은 나무와 물, 쇠붙이에서 떨어지라고 한다. 물과 쇠는 벼락을 끌어당기지는 않지만 전기를 잘 흘린다${c(1)}.`,
gust:`건물도 차도 없으면 나무와 전깃줄을 피하고, 날아오는 것을 막아 줄 곳을 찾으라고 한다${c(2)}.`,
hail:`알이 클수록 빨리 떨어진다. 지름 2.5cm가 안 되는 것은 시속 14~40km, 5~10cm짜리는 시속 71~116km쯤으로 본다${c(3)}.`,
dust:`흙먼지의 벽은 갑자기 들이닥친다. 차를 몰고 있었다면 길 밖으로 비켜 세우고, 불을 모두 끄고 기다리라고 한다${c(4)}.`,
blizzard:`갈 곳이 없으면 바람막이나 눈굴을 만들어 바람부터 막고, 몸이 젖지 않게 하라고 한다${c(5)}.`,
tornado:`달아나기보다 튼튼한 건물 안으로 들어가는 것이 먼저다. 끝내 못 찾으면 도랑처럼 낮은 곳을 찾으라고 한다${c(6)}.`,
heat:`물을 자주 마시고, 쉴 때는 그늘에서 몸을 식히라고 한다${c(7)}.`,
flood:`흐르는 물은 깊이 15cm만 되어도 사람을 넘어뜨릴 수 있다${c(8)}. 걸어서 건너지 않는다.`,
icerain:`비가 땅과 나무에 닿자마자 얼어붙는다. 얼음의 무게로 나뭇가지와 전깃줄이 쉽게 부러진다${c(9)}.`,
fog:`안개 속에서 차의 위쪽 전조등을 켜면 눈이 부셔 앞이 더 안 보인다. 앞이 거의 안 보이면 안전한 곳에 세우고 기다리라고 한다${c(10)}.`,
drought:`가뭄은 무언가가 닥치는 일이 아니라 비가 오지 않는 일이라, 언제 시작되고 끝났는지 짚기가 어렵다${c(11)}.`,
cold:`젖은 옷은 안으로 들어오자마자 마른 옷으로 갈아입으라고 한다. 체온이 35도 아래로 떨어지면 저체온증이다${c(12)}.`,
slide:`나무가 부러지거나 바위가 부딪는 소리, 점점 커지는 우르릉 소리가 먼저 들릴 수 있다. 길목에 들었다면 되도록 빨리 위쪽으로 벗어나라고 한다${c(13)}.`,
fire:`산불을 끄는 사람들은 탈 것을 미리 치워 둔 자리를 안전지대로 삼는다${c(14)}.`,
tsunami:`바닷물이 갑자기 빠져 바닥이 드러나면 쓰나미가 몇 분 안에 올 수 있다. 첫 물결이 가장 크다는 법도 없다${c(15)}.`,
typhoon:`태풍의 한가운데는 바람이 잔잔하고, 바로 그 둘레의 구름벽에서 바람이 가장 세다${c(16)}.`};
const N='미국 기상청, ';
export const SRC=[[N+'바깥에서 벼락을 만났을 때','https://www.weather.gov/safety/lightning-outdoors'],[N+'센 바람이 불 때','https://www.weather.gov/safety/wind-during'],['미국 국립폭풍연구소, 우박','https://www.nssl.noaa.gov/education/svrwx101/hail/'],[N+'먼지 폭풍','https://www.weather.gov/safety/wind-dust-storm'],[N+'겨울 폭풍이 왔을 때','https://www.weather.gov/safety/winter-during'],[N+'토네이도가 왔을 때','https://www.weather.gov/safety/tornado-during'],[N+'더위가 왔을 때','https://www.weather.gov/safety/heat-during'],[N+'홍수가 났을 때','https://www.weather.gov/safety/flood-during'],['미국 국립폭풍연구소, 겨울 날씨의 갈래','https://www.nssl.noaa.gov/education/svrwx101/winter/types/'],[N+'안개 속 운전','https://www.weather.gov/safety/fog-driving'],['미국 통합가뭄정보시스템, 가뭄의 기초','https://www.drought.gov/what-is-drought/drought-basics'],[N+'추위가 왔을 때','https://www.weather.gov/safety/cold-during'],['미국 정부 재난 안내, 산사태','https://www.ready.gov/landslides-debris-flow'],['미국 정부 산림 · 초지 용어집','https://forestsandrangelands.gov/resources/glossary/s.shtml'],[N+'쓰나미가 왔을 때','https://www.weather.gov/safety/tsunami-during'],['미국 대서양 해양기상연구소, 태풍의 눈','https://www.aoml.noaa.gov/hrd/tcfaq/A11.html']];
