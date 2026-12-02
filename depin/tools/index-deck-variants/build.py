"""날씨 지수 공동 개발 소개서(거래소용 원본)에서 상대 회사별 판을 만든다.

쓰는 법: python3 -I build.py <덱 폴더>
  <덱 폴더>/project/{deck.json,deck.css,slides/*.html}  슬라이드 아티팩트에서 받은 원본
  <덱 폴더>/img/out/                                     그림 사본(아래 M 의 파일 이름)
  <덱 폴더>/fonts/PretendardVariable.woff2               글꼴
결과: <덱 폴더>/variants/<회사>.html — pdf.js 가 이것을 PDF 로 뽑는다.
회사별로 달라지는 것은 아래 V 뿐이다. 원본 문구가 바뀌어 치환이 빗나가면 멈춘다(assert).
V 에는 직접 열어 확인한 공개 사실만 넣는다. 연락처 · 사람 이름은 넣지 않는다.
"""
import json,re,sys
D=sys.argv[1].rstrip('/')+'/'
M={'db0849901fa5fe21593e39480aa7fc9e':'energy.jpg','631e071912ed952458e421739aab64f3':'build.jpg','d696de88ead7799d0c5399f9233cb2bb':'retail.jpg','9914c20c30c0527c375ca5ba82111d12':'farm.jpg','9e70eec1c2844ca9da1019bab79f1563':'city.jpg','0a6946b65d9c0432e97d601ace551e6f':'globe.jpg','7ddb9c60c0a8c750856a9c172e731433':'bundle.jpg','317b4009f81b934cd2a9a33416eab049':'ix-temp.jpg','8b0ac96b74a8cf952a75a4cc3e171b9f':'ix-rain.jpg','478a0e14539fdef79c5da183d3926957':'ix-extreme.jpg','a23a6bb32f83ec93eb47437fadc19097':'ix-air.jpg','43d2f32d529886d9cfa08dde8dea5973':'ix-bundle.jpg','0a7e9438176b41ad80c67648a649db5f':'use-ins.jpg','500033ddcec3aff866932214a97fa94b':'use-cap.jpg','c5fb2cf94c93a928c34ecf6cb09eaae0':'use-biz.jpg','2a8db6b35aeb356ec997c5b96d017c3f':'cover-full-b.jpg','89abba8a1e54cf93814a4769143c9449':'ask-full-b.jpg','0d8610f323556bce1ebf933d744adc85':'trust-one.jpg','17cadc04b54f6d3ae85c52211c232c27':'trust-many.jpg','66b6f76ccd59762997b130ebba43bcbc':'bg-summary.jpg','bf8e71b851c378be13bf60645e73b268':'bg-climate.jpg','9b1ac4b9a64ec89bc92d6208ed566459':'bg-why.jpg','2bc41c6b147e44c5ee0b360c323c169f':'bg-kweather.jpg','24f027240ca14242f580bcaee7205dc1':'bg-roles.jpg','5cefd00501f1e96b5b0c732701ec9fff':'bg-precedent.jpg','12ed1a827743256b8b814449ed3c14f3':'bg-steps.jpg'}
LEAF='M5 19c0-8 5-13 14-14 0 9-5 14-13 14M5 19l7-7'; SPARK='M12 4l1.6 4.4L18 10l-4.4 1.6L12 16l-1.6-4.4L6 10l4.4-1.6zM18.5 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z'
CHART='M4 4v16h16M7 15l4-4 3 3 5-6'; FILE='M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7zM14 3v4h4M9 13h6M9 17h6'
V={
 'KRX':None,
 'KIS자산평가':dict(N='KIS자산평가',GA='가',WA='와',DEPT='펀드인덱스실',
  S2='스테이블코인 지수(2026), ESG 채권지수처럼 외부 자료로 지수를 개발 · 공시해 오셨습니다. 날씨는 아직 빈칸입니다.',
  NOTE='스테이블코인 지수 때와 같은 방식 · KIS 누리집 공시',H2='외부 자료로 만든 지수, 다음은 날씨',
  USE='쓰임: 지수형 날씨보험의 설계 자료와 지급 기준 후보 · 장외파생 · 파생결합증권의 기초 지표 · 기후 위험 관리의 기준 값',
  P=[('2026년 3월','스테이블코인 지수','가상자산 거래소의 자료로 지수 개발 · 매일 공시'),('ESG','ESG 채권지수','외부 ESG 평가 자료별로 산출'),('2021년 4월','증권사와 지수사업 제휴','ESG 채권지수 공동 추진')],
  SRC='출처: KIS자산평가 누리집 · 헤럴드경제 2026.3.23 · 아시아경제 2021.4.19'),
 '한국자산평가':dict(N='한국자산평가',GA='가',WA='와',DEPT='지수사업본부',
  S2='ESG 지수, 매일경제와의 공동 브랜드 지수, 맞춤 지수까지 지수 개발을 넓혀 오셨습니다. 날씨는 아직 빈칸입니다.',
  NOTE='맞춤 지수(Custom Index) 절차 그대로 · 누리집 공시',H2='넓혀 오신 지수, 다음은 날씨',
  USE='쓰임: 지수형 날씨보험의 설계 자료와 지급 기준 후보 · 장외파생 · 파생결합증권의 기초 지표 · 기업의 날씨 위험 관리 기준',
  P=[('맞춤 지수','Custom Index','요건 협의부터 공시까지 절차를 공개'),('공동 브랜드','MKBP · MK-KAP 지수','매일경제와 공동 브랜드로 공표'),('ESG','KAP ESG INDEX','ESG 지수를 산출 · 공시')],
  SRC='출처: 한국자산평가 누리집(지수 안내 · INDEX 개발 문의)'),
 '에프앤가이드':dict(N='에프앤가이드',GA='가',WA='와',DEPT='인덱스 사업 부서',
  S2='원자재지수(2009), 디지털 자산지수, ESG 지수 제휴(2023)처럼 주식 밖의 지수와 외부 제휴를 해 오셨습니다. 날씨는 아직 빈칸입니다.',
  NOTE='맞춤형 지수 산출과 같은 방식 · FnIndex 누리집 공시',H2='주식 밖으로 넓혀 오신 지수, 다음은 날씨',
  USE='쓰임: 장외파생 · 파생결합증권의 기초 지표 · 지수형 날씨보험의 설계 자료와 지급 기준 후보 · 기업의 날씨 위험 관리 기준',
  P=[('2009년','원자재지수','주식이 아닌 지수를 일찍 발표'),('디지털자산','디지털 자산지수','새 자산군으로 지수 확대'),('2023년 8월','ESG 지수 제휴','ESG 데이터 회사와 지수 개발 제휴')],
  SRC='출처: 에프앤가이드 누리집 · 한국IR협의회 기업분석 2026.2.19'),
 '한국경제신문':dict(N='한국경제신문',GA='이',WA='과',DEPT='한경 지수개발팀',
  S2='KEDI 30(2022)처럼 설문 · 평가모델 · 실물 데이터를 지수로 만들어 오셨습니다. 날씨는 아직 빈칸입니다.',
  NOTE='KEDI 지수와 같은 방식 · KEDI 누리집 공시',H2='데이터로 만든 지수, 다음은 날씨',
  USE='쓰임: 장외파생 · 파생결합증권의 기초 지표 · 지수형 날씨보험의 설계 자료와 지급 기준 후보 · 기업의 날씨 위험 관리 기준',
  P=[('2022년','KEDI 30','CEO 설문과 ESG 평가모델을 결합'),('산업분류','KAICS','외부 분류체계를 바탕으로 구성'),('실물 데이터','비정형 데이터 지표화','공시 문서와 실물 데이터를 지표로')],
  SRC='출처: KEDI 누리집 · 방법론 문서 · 기자협회보 2022.2.15'),
 '딥서치':dict(N='딥서치',GA='가',WA='와',DEPT='DeepSearch Index',
  S2='뉴스 · 공시 · 특허 같은 비정형 데이터를 지수의 근거로 써 오셨고, 2018년부터 지수를 설계해 상장해 오셨습니다. 날씨는 아직 빈칸입니다.',
  NOTE='주문형 지수 설계와 같은 방식 · 지수 누리집 공시',H2='데이터로 만든 지수, 다음은 날씨',
  USE='쓰임: 장외파생 · 파생결합증권의 기초 지표 · 지수형 날씨보험의 설계 자료와 지급 기준 후보 · 기업의 날씨 위험 관리 기준',
  P=[('2018년부터','아이디어를 지수로','운용사 · 증권사와 지수를 설계해 상장'),('대체 데이터','비정형 데이터 근거','뉴스 · 공시 · 특허 등을 지수 근거로'),('공시','방법론 공시 · 지수위원회','일간 산출과 방법론 공개')],
  SRC='출처: 딥서치 인덱스 누리집'),
 '아크로스테크놀로지스':dict(N='아크로스테크놀로지스',GA='가',WA='와',DEPT='지수 사업 부서',
  S2='한국거래소와 AI 테마지수를 공동 개발하셨고(2025), 운용사 요청에 맞춘 지수를 설계 · 검증해 오셨습니다. 날씨는 아직 빈칸입니다.',
  NOTE='맞춤 지수 설계와 같은 방식 · 자체 지수 공시',H2='함께 만들어 온 지수, 다음은 날씨',
  USE='쓰임: 장외파생 · 파생결합증권의 기초 지표 · 지수형 날씨보험의 설계 자료와 지급 기준 후보 · 기업의 날씨 위험 관리 기준',
  P=[('2025년 9월','거래소와 AI 테마지수','한국거래소와 공동 개발'),('산업분류','분류체계 제공','언론사 지수의 산업분류 바탕'),('맞춤 지수','전략형 · 테마형 지수','운용사 요청에 맞춰 설계 · 검증')],
  SRC='출처: 아시아경제 2025.9.5 · KEDI 방법론 문서 · 딜사이트'),
 'NH투자증권':dict(N='NH투자증권',GA='이',WA='과',DEPT='인덱스 개발 부서',
  S2='외부 ESG 분석 데이터로 지수를 만드셨고(2020), 리츠 · 자산배분까지 지수를 넓혀 오셨습니다. 날씨는 아직 빈칸입니다.',
  NOTE='iSelect 지수와 같은 방식 · 직접 개발 · 산출',H2='외부 자료로 만든 지수, 다음은 날씨',
  USE='쓰임: 장외파생 · 파생결합증권의 기초 지표 · 지수형 날씨보험의 설계 자료와 지급 기준 후보 · 기업의 날씨 위험 관리 기준',
  P=[('2020년 12월','MK-iSelect AI ESG 지수','외부 ESG 분석 데이터로 산출'),('2021년 4월','평가사와 지수사업 제휴','ESG 채권지수 공동 추진'),('iSelect','테마 · 자산배분 지수','리서치 · 빅데이터 조직과 협업')],
  SRC='출처: 매일경제 2020.12.25 · 아시아경제 2021.4.19 · 뉴스토마토'),
 '연합인포맥스':dict(N='연합인포맥스',GA='가',WA='와',DEPT='데이터 사업 부서',WHO='데이터 상품',ASKH2='데이터 담당자와<br>30분이면 됩니다',
  LEAD='케이웨더가 산출하고 연합인포맥스가 싣는 날씨 지수를 제안드립니다.',SUMH2='날씨 지수를, 연합인포맥스 단말로',
  SUM1='케이웨더가 날씨 자료와 지수 산출을 맡고, 연합인포맥스가 단말 상품화와 판매를 맡는 구조를 제안드립니다.',
  S2='예탁결제원의 원천 데이터를 단말 상품으로 만들어 판매하는 분업을 2026년에 시작하셨습니다. 날씨는 아직 빈칸입니다.',
  NOTE='예탁결제원 협약과 같은 방식 · 인포맥스 단말',H2='받아서 실어 온 데이터, 다음은 날씨',
  L=('날씨 지수 · 자료 제공','지수 계산과 품질 관리까지 맡습니다','단말 상품화 · 운영 · 판매','날씨 자료 제공','지수 공동 기획 · 단말 공표'),
  BLUE='아직 빈칸입니다. 자료와 지수는 케이웨더가 준비합니다.',STEP4='싣는 방식과 시점은 연합인포맥스가 판단합니다.',
  USE='쓰임: 금융정보 단말의 날씨 지표 · 장외파생 · 파생결합증권의 기초 지표 · 지수형 날씨보험의 설계 자료와 지급 기준 후보',
  P=[('2026년 6월','예탁결제원과 데이터사업 협약','원천 데이터를 받아 단말 상품으로'),('역할 나누기','상품화 · 운영 · 판매','자료는 보유 기관이, 유통은 단말이'),('금융정보 단말','인포맥스','경제 · 금융 정보를 단말로 제공')],
  SRC='출처: 매일신문 2026.6.12 · 연합뉴스 2025.6.10'),
 '한국화재보험협회':dict(N='한국화재보험협회',GA='가',WA='와',DEPT='인슈데이터팀',WHO='위험 데이터',ASKH2='데이터 담당자와<br>30분이면 됩니다',
  LEAD='케이웨더가 산출하고 한국화재보험협회가 제공하는 날씨 지수를 제안드립니다.',SUMH2='날씨 지수를, 보험업계가 쓰는 자리로',
  SUM1='케이웨더가 날씨 자료와 지수 산출을 맡고, 한국화재보험협회가 보험업계 제공을 맡는 구조를 제안드립니다.',
  S2='외부 전문기관의 미래기후 데이터를 받아 BRIDGE 에서 제공하고 계십니다. 관측 기반 날씨 지수는 아직 빈칸입니다.',
  NOTE='미래기후예측시스템과 같은 방식 · BRIDGE 제공',H2='받아서 제공해 온 지표, 다음은 날씨',
  L=('날씨 지수 · 자료 제공','지수 계산과 품질 관리까지 맡습니다','플랫폼 탑재 · 보험업계 제공','날씨 자료 제공','위험 지표로 가공 · 제공'),
  BLUE='아직 빈칸입니다. 자료와 지수는 케이웨더가 준비합니다.',STEP4='싣는 방식과 시점은 한국화재보험협회가 판단합니다.',
  USE='쓰임: 보험 인수 심사 · 사업장 위험 관리 · 지수형 날씨보험의 설계 자료와 지급 기준 후보',
  P=[('BRIDGE','일반보험 데이터 플랫폼','자연재해 위험정보를 지도와 함께 제공'),('미래기후','미래기후예측시스템','외부 전문기관 데이터를 받아 제공'),('위험 지도','산사태 위험 통합지도','새로 구축한 위험 지도')],
  SRC='출처: 한국화재보험협회 웹진 117호'),
}
def svg(path,color='#2F45D0',label='아이콘'):
    return '<div class="ich"><svg aria-label="%s" width="32" height="32" viewBox="0 0 32 32"><g transform="scale(1.3333)" fill="none" stroke="%s" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="%s"/></g></svg></div>'%(label,color,path)
DB='M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3zM5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6'
HORN='M4 10v4h3l7 4V6l-7 4zM17 9a4 4 0 0 1 0 6'
CHIP='M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4'
CHECK='M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6zM9 12l2 2 4-4'
def lanes(N,NOTE,L=None):
    L=L or ('날씨 자료 제공 · 품질 관리','산식 초안과 과거 자료를 함께 드립니다','지수 산출 · 공시','관측 · 품질 관리 · 지수 계산','검증 · 공시')
    return ('<div class="lane">\n<p class="lname">해 오신 방식</p>\n'
     '<div class="card tight" style="--i:0"><div class="hrow"><p class="tag">케이웨더</p>'+svg(DB,label='자료 저장소 아이콘')+'</div><h3 class="ct">'+L[0]+'</h3><p class="cb">'+L[1]+'</p></div>\n'
     '<x-shape kind="arrow-right" style="width:72px;height:36px;background:#2F45D0"></x-shape>\n'
     '<div class="card tight blue" style="--i:1"><div class="hrow"><p class="tag">'+N+'</p>'+svg(HORN,'#FFFFFF','공표 아이콘')+'</div><h3 class="ct">'+L[2]+'</h3><p class="cb">'+NOTE+'</p></div>\n</div>\n'
     '<div class="lane">\n<p class="lname">다른 방식</p>\n'
     '<div class="card tight" style="--i:2"><div class="hrow"><p class="tag">케이웨더</p>'+svg(CHIP,label='계산 장치 아이콘')+'</div><h3 class="ct">'+L[3]+'</h3></div>\n'
     '<x-shape kind="arrow-right" style="width:72px;height:36px;background:#A9B3DA"></x-shape>\n'
     '<div class="card tight" style="--i:3"><div class="hrow"><p class="tag">'+N+'</p>'+svg(CHECK,label='검증 방패 아이콘')+'</div><h3 class="ct">'+L[4]+'</h3></div>\n</div>\n')
idx=json.load(open(D+'project/deck.json',encoding='utf-8'))
css=open(D+'project/deck.css',encoding='utf-8').read()
master=''.join(open(D+'project/slides/%s.html'%i,encoding='utf-8').read() for i in idx['order'])
master=re.sub(r'<aside>.*?</aside>','',master,flags=re.S)
base="@page{size:1920px 1080px;margin:0}*{margin:0;animation:none!important}body{font:32px/1.2 sans-serif}body>section{width:1920px!important;height:1080px!important;overflow:hidden!important;box-sizing:border-box!important;position:relative;isolation:isolate;break-after:page}h1{font-size:96px;font-weight:600}h2{font-size:64px;font-weight:600}h3{font-size:44px;font-weight:600}p,li,h1,h2,h3,td,th{overflow-wrap:break-word;text-wrap:pretty;word-break:keep-all}x-shape{display:block;flex:none;clip-path:polygon(0 30%,60% 30%,60% 0,100% 50%,60% 100%,60% 70%,0 70%)}"
def rep(s,a,b,n=1):
    assert s.count(a)==n,('MISS',s.count(a),a[:40]); return s.replace(a,b)
for key,v in V.items():
    s=master
    if v:
        N,GA,WA,DEPT=v['N'],v['GA'],v['WA'],v['DEPT']; WHO=v.get('WHO','지수 개발')
        if v.get('ASKH2'): s=rep(s,'<h2>지수 개발 담당자와<br>30분이면 됩니다</h2>','<h2>%s</h2>'%v['ASKH2'])
        s=rep(s,'<p class="eyebrow">소개용 자료</p>','<p class="eyebrow">제안 자료</p>')
        s=rep(s,'케이웨더가 계산하고 한국거래소가 공표하는 날씨 지수를 제안드립니다.',v.get('LEAD') or '케이웨더의 자료로 %s%s 산출하는 날씨 지수를 제안드립니다.'%(N,GA))
        s=rep(s,'이 장만 전해 주셔도 됩니다.','이 한 장이 전체 요약입니다.')
        s=rep(s,'<h2>날씨를, 거래소가 내는 지수로</h2>','<h2>%s</h2>'%(v.get('SUMH2') or '날씨를, %s%s 내는 지수로'%(N,GA)))
        s=rep(s,'케이웨더가 지수를 계산하고, 거래소가 방법론 관리와 공표 · 배포를 맡는 구조를 제안드립니다.',v.get('SUM1') or '케이웨더가 날씨 자료와 품질 관리를 맡고, %s%s 지수 산출과 공시를 맡는 구조를 제안드립니다.'%(N,GA))
        s=rep(s,'왜 거래소인가','왜 %s인가'%N)
        s=rep(s,'기후변화지수(2021), AI 테마지수(2025)처럼 외부 자료 · 외부 사업자와 지수를 만들어 오셨습니다. 날씨는 아직 빈칸입니다.',v['S2'])
        s=rep(s,'인덱스사업부에서 지수 개발을 맡는 분께 이 자료를 전해 주시면 됩니다. 비용 요청은 없습니다.','%s에서 %s을 맡으신 분과 30분 미팅을 부탁드립니다. 비용 요청은 없습니다.'%(DEPT,WHO))
        s=rep(s,'쓰임: 지수형 날씨보험의 설계 자료와 지급 기준 후보 · 장외파생 · 파생결합증권의 기초 지표 · 기업의 날씨 위험 관리 기준',v['USE'])
        s=rep(s,'<h2>거래소가 편한 방식으로</h2>','<h2>%s%s 해 오신 방식으로</h2>'%(N,GA))
        la=s.index('<div class="lane">'); lb=s.index('<p class="note">어느 쪽이든')
        s=s[:la]+lanes(N,v['NOTE'],v.get('L'))+s[lb:]
        s=rep(s,'04 거래소와의 접점','04 %s%s의 접점'%(N,WA),2)
        s=rep(s,'<h2>외부와 함께 만든 지수, 다음은 날씨</h2>','<h2>%s</h2>'%v['H2'])
        s=rep(s,'아직 빈칸입니다. 자료와 계산은 케이웨더가 준비합니다.',v.get('BLUE') or '아직 빈칸입니다. 자료와 산식 초안은 케이웨더가 준비합니다.')
        K=[('2021년 7월','기후변화지수 3종','외부 기후 데이터를 받아 산출'),('2025년 9월','AI 테마지수 3종','국내 지수사업자와 공동 개발'),('2026년 3월','한국 · 홍콩 공동지수','항셍지수회사와 4종 공동 발표')]
        for k,(a,b,c) in enumerate(K):
            s=rep(s,'<p class="tag">%s</p>'%a,'<p class="tag">@@T%d@@</p>'%k); s=rep(s,'<h3 class="ct">%s</h3>'%b,'<h3 class="ct">@@H%d@@</h3>'%k); s=rep(s,'<p class="cb">%s</p>'%c,'<p class="cb">@@B%d@@</p>'%k)
        for k,(t,ct,cb) in enumerate(v['P']):
            s=s.replace('@@T%d@@'%k,t).replace('@@H%d@@'%k,ct).replace('@@B%d@@'%k,cb)
        assert '@@' not in s
        s=rep(s,LEAF,CHART); s=rep(s,SPARK,FILE)
        s=rep(s,'출처: 아시아경제 2021.7.14 · 2025.9.5, 한국경제 2025.9.5, 스마트투데이 2026.3.31',v['SRC'])
        s=rep(s,'상품화 여부와 시점은 거래소와 시장이 정합니다','상품화 여부와 시점은 시장이 정합니다')
        s=rep(s,'거래소가 보시는 쓰임과 걸리는 점을 먼저 듣습니다.','보시는 쓰임과 걸리는 점을 먼저 듣습니다.')
        s=rep(s,'공표 여부와 방식은 거래소가 판단합니다.',v.get('STEP4') or '공표 여부와 방식은 %s%s 판단합니다.'%(N,GA))
        s=rep(s,'인덱스사업부에서 지수 개발을 맡는 분께 이 자료를 전해 주시면, 나머지는 저희가 준비합니다.','%s에서 %s을 맡으신 분과 30분 미팅을 부탁드립니다. 나머지는 저희가 준비합니다.'%(DEPT,WHO))
        s=rep(s,'회신은 위 연락처로 직접 주시면 됩니다.','회신 주시면 일정은 귀사에 맞추겠습니다.')
        s=s.replace('aria-label="거래소 건물 아이콘"','aria-label="회사 건물 아이콘"')
        # 원본(거래소용)에서 온 「거래소」가 남지 않았는지 본다 — 그 회사 문구(V)에 든 것은 빼고 센다
        own=[v[k] for k in ('S2','NOTE','H2','USE','SRC','LEAD','SUMH2','SUM1','BLUE','STEP4') if v.get(k)]+[x for p in v['P'] for x in p]+list(v.get('L') or [])
        t=s
        for o in sorted(own,key=len,reverse=True): t=t.replace(o,'')
        left=[t[max(0,m.start()-12):m.start()+8] for m in re.finditer('거래소',t)]
        assert not left,('LEFT 거래소',left)
    s=re.sub(r'/_blob/([0-9a-f]{32})',lambda m:'../img/out/'+M[m.group(1)],s)
    open(D+'variants/%s.html'%key,'w',encoding='utf-8').write('<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Pretendard;src:url(../fonts/PretendardVariable.woff2);font-weight:45 920}'+base+css+'*{animation:none!important}</style>'+s)
    print('built',key)
json.dump(list(V.keys()),open(D+'variants/keys.json','w',encoding='utf-8'),ensure_ascii=False)
