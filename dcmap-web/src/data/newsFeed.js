/* 뉴스·정책 피드 — 사람이 원문을 열어 확인한 항목만 싣는다.
 * 제목은 우리가 사실만 요약한 문장이고(원문 제목·본문 복제 아님), 자세한 내용은 원문으로 보낸다.
 * date = 보도·고시일. fac = 관련 시설 id, to = 관련 화면. 새 항목은 맨 위에 추가하고 ASOF를 갱신한다. */
export const NEWS_ASOF = '2026-12-27'

export const NEWS_CATS = {
  policy: { ko: '제도', en: 'Policy' },
  build: { ko: '착공·준공', en: 'Construction' },
  plan: { ko: '투자·계획', en: 'Plans' },
}

const KDI = (n) => `https://eiec.kdi.re.kr/policy/materialView.do?num=${n}`

export const NEWS = [
  { date: '2026-12-23', cat: 'build', src: '전자신문', srcEn: 'ETNews', url: 'https://www.etnews.com/20261223000438', fac: 'kr-saemangeum-dc',
    ko: '현대차그룹 새만금 AI 데이터센터(165MW) 건축허가, 2027년 3월 착공 예정', en: 'Hyundai Motor Group’s 165MW Saemangeum AI datacenter gets its building permit; groundbreaking due March 2027' },
  { date: '2026-12-22', cat: 'policy', src: '기후에너지환경부', srcEn: 'Climate & Energy Ministry', url: KDI(291851), to: '/roadmap',
    ko: '산업용 지역요금제 확정: 2027년 4월 1일부터 11개 지역, kWh당 최대 17.4원 인하', en: 'Regional industrial tariff finalised: 11 regions, up to ₩17.4/kWh lower from 1 April 2027' },
  { date: '2026-12-13', cat: 'policy', src: '볕뉘뉴스', srcEn: 'Byeotnwi News', url: 'https://www.xn--2f1b3b555b93f.com/news/620586', to: '/insights/psia-exemption-2027',
    ko: '19개 단체, 전력계통영향평가 50MW 면제 기준의 산정 근거와 사후관리 요구', en: '19 civic groups ask for the basis of the 50MW exemption and for follow-up checks' },
  { date: '2026-12-10', cat: 'policy', src: '아이티데일리', srcEn: 'IT Daily', url: 'https://www.itdaily.kr/news/articleView.html?idxno=243575', to: '/insights/psia-exemption-2027',
    ko: 'KT클라우드, AI 데이터센터 면제 상한을 100MW로 올리자고 제안', en: 'KT Cloud proposes raising the exemption cap to 100MW' },
  { date: '2026-12-01', cat: 'plan', src: '세계일보', srcEn: 'Segye Ilbo', url: 'https://www.segye.com/newsView/20261201518724', fac: 'kr-neoaicloud-pohang',
    ko: '포항 광명산단 AI 데이터센터 2단계 260MW 업무협약, 2028년 6월 준공 목표', en: 'Agreement signed for a 260MW second phase in Pohang, targeting June 2028' },
  { date: '2026-11-30', cat: 'build', src: 'MTN', srcEn: 'MTN', url: 'https://news.mtn.co.kr/article/2026113009474999900', fac: 'kr-idoterraone-wonchang',
    ko: '인천 원창동 데이터센터(수전 50MW) 본PF 8,700억원 완료, 시공 단계', en: 'Incheon Wonchang datacenter (50MW intake) closes ₩870bn project financing and moves into construction' },
  { date: '2026-11-28', cat: 'build', src: '한국경제', srcEn: 'Hankyung', url: 'https://hankyung.com/article/202611285956i', fac: 'kr-gs-donghae-aidc',
    ko: 'GS 동해 AI 데이터센터 착공: 1단계 1.2GW, 첫 100MW는 2028년 2분기', en: 'GS breaks ground in Donghae: 1.2GW first phase, first 100MW in Q2 2028' },
  { date: '2026-11-24', cat: 'plan', src: '비즈워치', srcEn: 'Bizwatch', url: 'https://news.bizwatch.co.kr/article/industry/2026/11/24/0036', fac: 'kr-hanwha-aerospace-changwon',
    ko: '한화에어로스페이스, 창원에 180MW 국방 AI 데이터센터 추진', en: 'Hanwha Aerospace plans a 180MW defense AI datacenter in Changwon' },
  { date: '2026-11-20', cat: 'policy', src: '기후에너지환경부', srcEn: 'Climate & Energy Ministry', url: KDI(289842), to: '/insights/psia-exemption-2027',
    ko: 'AIDC 특별법 시행령안 입법예고: 비수도권 50MW 이하 전력계통영향평가 면제(확정 전)', en: 'Draft AIDC Act decree published: non-capital sites of 50MW or less exempt from the PSIA (not final)' },
  { date: '2026-11-18', cat: 'plan', src: 'MTN', srcEn: 'MTN', url: 'https://news.mtn.co.kr/article/2026111820161973071', fac: 'kr-dbhitek-sinsa',
    ko: 'DB하이텍, 추론용 데이터센터 부지로 서울 신사동 땅 1,473억원에 취득', en: 'DB HiTek buys a ₩147.3bn site in Sinsa-dong, Seoul, for an inference datacenter' },
  { date: '2026-11-16', cat: 'policy', src: '기후에너지환경부', srcEn: 'Climate & Energy Ministry', url: KDI(289572), to: '/psia',
    ko: '전력계통영향평가 고시(제2026-284호) 시행: 데이터센터 통과선 수도권 75점, 비수도권 70점', en: 'PSIA notice No. 2026-284 takes effect: pass line 75 in the capital region, 70 elsewhere' },
  { date: '2026-11-02', cat: 'build', src: '삼성SDS', srcEn: 'Samsung SDS', url: 'https://www.samsungsds.com/kr/news/gmdc-261102.html', fac: 'kr-samsungsds-gumi-aidc',
    ko: '삼성SDS 구미 AI 데이터센터 착공: 초기 60MW, 최대 120MW, 2028년 말 준공', en: 'Samsung SDS starts its Gumi AI datacenter: 60MW initially, up to 120MW, due end-2028' },
  { date: '2026-10-08', cat: 'plan', src: 'SBS Biz', srcEn: 'SBS Biz', url: 'https://biz.sbs.co.kr/amp/article/20000339055', fac: 'kr-sksecurities-sejong-aidc',
    ko: '세종시, SK증권 등과 360MW AI 데이터센터 투자협약(7조원, 부지 미공개)', en: 'Sejong signs a ₩7tn, 360MW AI datacenter agreement with SK Securities and partners (site undisclosed)' },
  { date: '2026-10-02', cat: 'build', src: 'SBS Biz', srcEn: 'SBS Biz', url: 'https://biz.sbs.co.kr/amp/article/20000338081', fac: 'kr-gs-donghae-aidc',
    ko: '동해시, GS그룹 AI 데이터센터 첫 100MW 건축허가', en: 'Donghae approves the building permit for GS’s first 100MW' },
  { date: '2026-09-13', cat: 'plan', src: '코리아타임스', srcEn: 'The Korea Times', url: 'https://www.koreatimes.co.kr/business/tech-science/20260913/sk-chairman-says-ulsan-ai-data-center-expansion-nearing-900-megawatts', fac: 'kr-skt-ulsan-aidc',
    ko: 'SK그룹 회장 “울산 AI 데이터센터 확장, 900MW에 가까워졌다”', en: 'SK chairman says the Ulsan AI datacenter expansion is nearing 900MW' },
  { date: '2026-08-20', cat: 'plan', src: '한국일보', srcEn: 'Hankook Ilbo', url: 'https://www.hankookilbo.com/news/article/A2026082014280001407', fac: 'kr-changwon-yangdeok',
    ko: '창원 양덕동 80MW AI 데이터센터 투자협약, 2028년 10월 준공 목표', en: 'Changwon signs an 80MW AI datacenter agreement in Yangdeok-dong, targeting October 2028' },
  { date: '2026-08-03', cat: 'build', src: '뉴시스', srcEn: 'Newsis', url: 'https://www.newsis.com/view/NISX20260803_0003734656', fac: 'kr-national-ai-computing-center',
    ko: '국가AI컴퓨팅센터 해남 솔라시도에서 착공: 전력 40MW 확보, 2028년 완공 목표', en: 'National AI Computing Center breaks ground in Haenam: 40MW secured, completion targeted for 2028' },
  { date: '2026-07-27', cat: 'plan', src: '뉴시스', srcEn: 'Newsis', url: 'https://www.newsis.com/view/NISX20260727_0003725029', fac: 'kr-changwon-paryong-defense',
    ko: '창원 팔용동에 100MW 방산 전용 AI 데이터센터 투자협약', en: 'Agreement for a 100MW defense-only AI datacenter in Paryong-dong, Changwon' },
  { date: '2026-07-20', cat: 'build', src: '뉴시스', srcEn: 'Newsis', url: 'https://mobile.newsis.com/view/NISX20260720_0003715489', fac: 'kr-neoaicloud-pohang',
    ko: '포항 광명산단 AI 데이터센터 1단계 40MW 착공, 2027년 준공 예정', en: 'First 40MW phase breaks ground in Pohang, due 2027' },
  { date: '2026-07-15', cat: 'build', src: '아시아경제', srcEn: 'The Asia Business Daily', url: 'https://view.asiae.co.kr/en/article/2026071510090844664', fac: 'kr-goyang-samsong',
    ko: '이지스자산운용, 고양 삼송 데이터센터(80MW) 준공', en: 'IGIS completes the 80MW Samsong datacenter in Goyang' },
  { date: '2026-06-17', cat: 'build', src: '네이트 뉴스', srcEn: 'Nate News', url: 'https://news.nate.com/view/20260617n25664', fac: 'kr-sttgdc-korea',
    ko: '효성중공업·STT GDC, 서울 가산에 30MW 데이터센터 개관', en: 'Hyosung Heavy Industries and STT GDC open a 30MW datacenter in Gasan, Seoul' },
]
