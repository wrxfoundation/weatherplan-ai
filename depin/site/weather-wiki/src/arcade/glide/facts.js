// 게임의 규칙이 정말은 어떤지. 숫자는 SRC 의 차례
const c=n=>`<sup>${n}</sup>`;
export const FACT={
calm:`몸무게로 조종하는 날개는 땅 가까이에서 막대를 천천히 밀어 날개 앞을 들고, 속도를 줄여 가며 내려앉는다. 너무 세게 밀면 도로 떠오르는데, 미국 연방항공청 교본은 이것을 흔한 실수로 꼽는다${c(1)}.`,
steady:`내려앉기 전에는 바람을 안고 들어가도록 방향을 잡는다${c(1)}. 바람을 안으면 땅에 대한 속도가 그만큼 줄어든다.`,
cross:`옆에서 바람이 불면 머리를 바람 쪽으로 조금 돌린 채 비스듬히 난다. 게걸음이라고 부른다${c(1)}.`,
thermal:`데워진 공기 기둥은 가운데가 가장자리보다 빨리 오른다. 지름은 150~300m쯤인 것이 많다${c(2)}.`,
ridge:`바람이 산에 부딪히면 바람 받는 쪽에서는 위로, 산 뒤에서는 아래로 흐른다. 가파른 산 뒤에서는 1분에 600m가 넘게 가라앉기도 한다${c(2)}.`,
sea:`낮에 물 위의 찬 공기가 뭍으로 밀려들면서 앞머리에 뚜렷한 금이 생긴다. 이 금이 지나가면 기온이 8~11도나 떨어지기도 하고 바람의 방향과 세기가 바뀐다${c(3)}.`,
rain:`비는 떨어지면서 둘레의 공기를 함께 끌어내린다. 땅에 닿은 찬 공기는 갑자기 세찬 바람이 되어 퍼져 나간다${c(4)}.`,
dusk:`땅 가까이에서는 땅과 스치느라 바람이 약해진다. 센 바람을 안고 내려오다 이 층에 들면 날개가 받는 바람이 갑자기 줄어 떨어질 수 있다${c(1)}.`};
export const SRC=[['미국 연방항공청, 체중 이동 조종 항공기 교본','https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/FAA-H-8083-5.pdf'],['미국 연방항공청, 활공기 교본 9장','https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/glider_handbook/gfh_chapter_9.pdf'],['미국 해양대기청, 바닷바람','https://www.noaa.gov/jetstream/ocean/sea-breeze'],['미국 산불조정그룹, 대류가 만드는 바람','https://www.nwcg.gov/publications/pms425-1/7-convective-winds'],['국제항공연맹, 패러글라이딩 정밀 착륙','https://old.fai.org/civl-our-sport/paragliding-accuracy']];
export const SPORT=`정한 자리에 내려앉기를 겨루는 대회가 정말로 있다. 패러글라이딩 정밀 착륙에서는 지름 30cm짜리 판을 발로 밟아 가운데에서 벗어난 거리를 재고, 점수가 가장 낮은 사람이 이긴다${c(5)}.`;
