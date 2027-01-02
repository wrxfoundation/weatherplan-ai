// 게임의 규칙이 정말은 어떤지. 숫자는 SRC 의 차례
const c=n=>`<sup>${n}</sup>`;
export const FACT={
first:`눈은 물을 얼마나 머금었느냐에 따라 다르게 뭉친다. 물이 3%가 안 되는 촉촉한 눈부터 3~8%인 젖은 눈까지가 눈사람을 만들기 좋다${c(1)}.`,
warm:`그런 눈은 0도 둘레에서 내린다. 물이 15%를 넘으면 질척해서 모양을 지키지 못한다${c(1)}.`,
hard:`마른 눈은 온도가 올라갈수록 무르고 내려갈수록 단단하다는 연구가 많다. 한 실험에서는 영하 5도에서 15도로 내려갈 때 견디는 힘이 20%쯤 늘었다${c(2)}.`,
night:`맞닿은 눈 알갱이는 가만히 두어도 서로 들러붙어 굵어진다. 영하 10도에서 잰 실험에서는 한 시간 만에 두 배쯤, 예닐곱 시간 뒤에는 세 배쯤 단단해졌다${c(3)}.`,
sun:`아래에서 위로 지름이 3 대 2 대 1 인 눈사람이 잘 쓰러지지 않는다. 덩이가 둥글면 겉넓이가 작아 녹는 것도 늦춰진다${c(1)}.`,
blow:`미국 기상청은 바람이나 돌풍이 시속 56km를 넘고 날리는 눈에 400m 앞이 안 보이는 때가 세 시간 넘게 이어질 것 같으면 눈보라 경보를 낸다${c(4)}.`,
glaze:`눈이 따뜻한 층에서 다 녹았다가 땅 가까운 찬 층을 지나면, 얼지 못한 채 0도 아래로 식은 물방울이 된다. 차가운 것에 닿는 순간 얼어 유리 같은 얼음으로 덮인다${c(5)}.`,
fog:`영하의 안개는 얼음이 아니라 아직 얼지 않은 물방울이다. 나무나 울타리에 닿으면 얼어붙어 깃털 같은 흰 얼음이 자란다${c(6)}.`};
export const MORE=`<h3>가장 오래된 눈사람 그림</h3><p>눈사람의 역사를 쫓은 밥 엑스타인이 찾아낸 가장 이른 그림은 1380년에 만든 기도서의 여백에 있다. 네덜란드 헤이그의 도서관이 간직하고 있다${c(7)}.</p>`;
export const SRC=[['스미스소니언 매거진, 눈사람의 물리','https://www.smithsonianmag.com/science-nature/do-you-want-build-snowman-physics-180954024/'],['슈바이처, 눈이 끊어지는 실험 (Annals of Glaciology, 1998)','https://www.cambridge.org/core/product/5D86EB721667341FB3AC1FC3BC554612/core-reader'],['판 헤르비넌 · 밀러, 눈이 들러붙는 빠르기 (Journal of Glaciology, 2013)','https://www.cambridge.org/core/journals/journal-of-glaciology/article/experimental-and-numerical-investigation-of-the-sintering-rate-of-snow/0EE38666F876660D5D5176418E1A8356'],['미국 기상청 스포캔 사무소, 겨울 날씨 말','https://weather.gov/otx/Winter_Weather_Terms'],['미국 국립폭풍연구소, 겨울 날씨의 갈래','https://nssl.noaa.gov/education/svrwx101/winter/types'],['영국 기상청, 언 안개','https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/fog/freezing-fog'],['크리스천 사이언스 모니터, 눈사람의 역사','https://www.csmonitor.com/Arts-Culture/2025/1218/snowmen-history-frosty']];
