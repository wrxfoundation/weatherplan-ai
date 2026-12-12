"""DePIN 영업 현황판 화면 = 국내 영업 현황판 화면(kr-sales-board/public/index.html)에서 갈래 · 문구만 바꾼 판.

쓰는 법: python3 -I scripts/from-kr.py   (이 폴더 depin-sales-board 에서)
결과: public/index.html. 국내판 화면을 고치면 이 스크립트를 다시 돌린다 — 바꿀 자리가 사라졌으면 MISS 로 멈춘다.
기록(회사 · 확인 · 바뀐 기록 · 파일)의 모양은 국내판과 같다. 기록 자체는 아티팩트 db 에만 있다(저장소에 회사 창구를 적지 않는다).
"""
import os,re
HERE=os.path.dirname(os.path.abspath(__file__))
SRC=os.path.join(HERE,'..','..','kr-sales-board','public','index.html')
DST=os.path.join(HERE,'..','public','index.html')
s=open(SRC,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,('MISS',s.count(a),a[:60]); s=s.replace(a,b)

rep('<title>국내 영업 현황</title>','<title>DePIN 영업 현황</title>')
rep('<span class="chip">국내 · 서우/건준 담당</span>','<span class="chip">DePIN · 기기 · 데이터</span>')
rep('<h1>국내 영업 현황</h1>','<h1>DePIN 영업 현황</h1>')
rep('<h2 id="h-deck" data-ico="file">날씨 지수 제안 — 컨택 리스트</h2>','<h2 id="h-deck" data-ico="file">기업 제휴 제안 — 컨택 리스트</h2>')
rep('o.name+" — 날씨 지수 공동 개발 제안"','o.name+" — 실내 공기 데이터 제휴 제안"')
rep('"국내 후보 "+L.length+"곳 · "','"가망 "+L.length+"곳 · "')
rep('"[국내 영업 현황] "','"[DePIN 영업 현황] "')
rep('"· 날씨 지수 소개서 "','"· 기업 제휴 소개서 "')
for k in ('kr-board-grp','kr-board-view'):
    s=s.replace('"%s"'%k,'"%s"'%k.replace('kr-','depin-'))
ROLES='["데이터 리워드 제휴","지급 창구","설치 동선","데이터 구매","공동 개발","공공 사업","유통 · 리셀러","행사 · 커뮤니티","참고"]'
rep('["제휴 후보","총판 후보","취급 제휴","채널 제휴","렌탈 제휴","참고"]',ROLES,2)
rep('placeholder="회사 · 업종 · 지역으로 찾기"','placeholder="회사 · 업종 · 지역 · 나라로 찾기"')
rep('"앞세운 선례"','"앞세운 것"',2)   # 기업 제휴 소개서는 선례 대신 「그 회사가 가진 것」을 앞세운다

# 갈래 — DePIN(기기 · 데이터) 쪽. 국내 총판 · 대리점 · 기관 납품은 국내 영업 현황판에 그대로 둔다.
a=s.index('var LANES=['); b=s.index('];',a)+2
s=s[:a]+'''var LANES=[
 ["store","매장 · 프랜차이즈","전국 같은 모양 매장망 — 먼저","building"],
 ["corp_visit","방문 · 생활 인프라 · 보안","매일 고객을 만나는 곳","store"],
 ["corp_pay","결제 · 포인트 · 플랫폼","데이터 리워드를 돌려줄 창구","network"],
 ["data","AI · 데이터 · 헬스케어","학습 데이터를 쓰는 곳","chart"],
 ["corp_rental","렌탈 · 구독","방문 관리 조직이 고객 공간에","repeat"],
 ["home","통신 · 스마트홈 · 아파트","집 안에 이미 깔린 망","layers"],
 ["maker","가전 · 에너지","실내 공기 데이터를 사는 곳 · 환기 · 공조는 직접 경쟁이라 뺌","wind"],
 ["public","공공 · 실내공기","실내공기 정책 · 측정 · 에너지 기관 — 돌봄은 뺌","landmark"],
 ["global","해외 유통 · DePIN","리셀러 · 프로젝트 · 무대","box"],
 ["japan","일본","빌딩 · 기상 · XRPL","flag"]];'''+s[b:]
rep('var FLAG={boss:["확인 필요","warn"],','var FLAG={kr:["국내판에도 있음","warn"],boss:["확인 필요","warn"],')

# 갈래마다 무엇을 묻나
a=s.index('<div class="cards">',s.index('id="h-ask"')); b=s.index('</section>',a)
s=s[:a]+'''<div class="cards">
      <div class="card"><h3 data-ico="building">매장 · 프랜차이즈(커피 · 편의점)</h3><p><b>제안</b> 직영 · 자원 매장부터 실내 공기 × 같은 시각 날씨 × (선택) 일 매출을 묶어 날씨 → 매출 · 매장 운영 자료로 쓴다. 점주 부담 없음 · 리워드는 본사 앱 포인트 · 스탬프로.</p><p><b>먼저 묻기</b> 직영 매장 수 · 시범 매장 30~50곳 선정 · 일 매출 집계 공유 여부 · 앱 캠페인 자리.</p><p><b>주의</b> 측정기를 필수품목 · 강제 구매로 만들지 않는다(개정 가맹사업법 2026-12-31 시행) · 손님 앞 매장 공기 표시는 기본 끔 · 「데이터 배당」으로 들어가지 않는다.</p></div>
      <div class="card"><h3 data-ico="repeat">대기업 · 플랫폼(렌탈 · 결제 · 방문 · 보안)</h3><p><b>제안</b> 고객 공간의 실내 공기를 동의받아 AI 학습 데이터로 만들고, 데이터가 쓰이면 정해진 몫을 그 회사의 기존 혜택(할인 · 포인트)으로 고객에게 돌려준다. 소개서 = 「실내 공기 데이터 제휴 제안」.</p><p><b>먼저 묻기</b> 고객 공간에 들어가는 동선 · 동의를 받을 창구 · 돌려줄 혜택 채널 셋 가운데 무엇을 쓸 수 있는지.</p><p><b>하지 않는 말</b> 코인 · 토큰 · 수익률 · 측정 대체 · 무료 · 정부 사업과 연결됐다는 말.</p></div>
      <div class="card"><h3 data-ico="layers">통신 · 스마트홈 · 아파트</h3><p><b>제안</b> 집 안에 이미 있는 망(홈 IoT · 홈네트워크 · 아파트 앱)에 측정값과 리워드를 얹는다.</p><p><b>먼저 묻기</b> 서드파티 기기 · 데이터를 받는 구조(인증 · 앱 연동)가 있는지 · 입주민 앱의 혜택 채널.</p></div>
      <div class="card"><h3 data-ico="wind">가전 · 에너지 · AI 데이터</h3><p><b>제안</b> 같은 시각 실내 6항목 × 1분 + 실외 날씨를 묶은 비식별 데이터셋을 이용 계약으로. 시범 데이터셋 먼저.</p><p><b>먼저 묻기</b> 자동 운전 · 필터 · 에너지 모델에 지금 무슨 데이터를 쓰는지 · 자체 센서 데이터와 겹치는지.</p><p><b>주의</b> 아직 계약 고객이 없다 — 있는 것처럼 말하지 않는다.</p></div>
      <div class="card"><h3 data-ico="landmark">공공 · 실내공기</h3><p><b>제안</b> 실내공기 정책 · 측정 기관과 공모 · 실증으로만. 돌봄(어르신 안부 · 응급)은 우리 분야가 아니라 뺐다(12/3).</p><p><b>주의</b> 응급 대응 · 의료처럼 말하지 않는다. 실내 온습도 알림까지. 간이측정기 표기.</p></div>
      <div class="card"><h3 data-ico="box">해외 유통 · DePIN</h3><p><b>제안</b> 검증된 리셀러에 위탁 · 다른 DePIN 프로젝트와는 소개 · 무대 · 목록.</p><p><b>먼저 정할 것</b> 판매 나라의 기기 인증(CE · RED 등) · 리셀러의 보상 문구(수익 표현 금지 부속서).</p></div>
      <div class="card"><h3 data-ico="flag">일본</h3><p><b>제안</b> 「측정값이 진짜라는 기록」 — 빌딩 관리 · 허가 기상회사 · 연구 공동 검증부터.</p><p><b>먼저 정할 것</b> 技適 · 일본 거주자 보상 제외 · 일본어 자료 3장. 한 그룹 한 창구.</p></div>
    </div>
  '''+s[b:]

# 통화에서 받는 질문과 정해 둔 답
a=s.index('<div class="qa">'); b=s.index('</section>',a)
s=s[:a]+'''<div class="qa">
      <div><b data-ico="ask">코인 사업 아닙니까?</b><p>이 제휴의 리워드는 원화 기준 혜택(할인 · 포인트)으로만 설계합니다. 웰비안이 따로 운영하는 보상 프로그램과는 분리합니다. 물으면 숨기지 않고 이렇게 답합니다.</p></div>
      <div><b data-ico="ask">우리 기기에도 센서가 있는데요?</b><p>제품 제어용 센서와 달리 같은 기준으로 잰 기준 값 · 같은 시각 실외 날씨 · 동의와 비식별 · 리워드 계산을 한 번에 드립니다.</p></div>
      <div><b data-ico="ask">데이터는 누가 삽니까?</b><p>가전 · 에너지 · AI 팀을 겨냥한 모델입니다. 아직 계약 고객은 없습니다 — 있다고 말하지 않습니다.</p></div>
      <div><b data-ico="ask">리워드는 얼마입니까?</b><p>금액을 약속하지 않습니다. 이용료에 따라 달라지고, 비율은 시범 계약에서 정합니다. 모집 보상은 없습니다.</p></div>
      <div><b data-ico="ask">개인정보는요?</b><p>동의한 고객만 · 동네 단위까지 · 적은 묶음은 안 냄 · 개별 값은 안 팖. 세부는 시범 전에 상대 개인정보 담당과 정합니다.</p></div>
      <div><b data-ico="ask">정부 데이터 배당과 연결됩니까? 기기 값은요?</b><p>정부 사업이 아닙니다. 같은 방향이라고만 말합니다. 기기 값 · 독점은 정하지 않았습니다 — 답하지 않고 「확인 · 결정」에 올립니다.</p></div>
    </div>
  '''+s[b:]

rep('<li><span class="hi sm" data-ico="usercheck"></span><span><b>겹침 확인</b> — 케이웨더와 이미 관계가 있거나 사업이 겹치는 곳은 확인이 먼저다.</span></li>',
    '<li><span class="hi sm" data-ico="usercheck"></span><span><b>겹침 확인</b> — 케이웨더와 이미 관계가 있거나 사업이 겹치는 곳, 국내 영업 현황판에 이미 있는 곳은 확인이 먼저다.</span></li>')
for w in ('날씨 지수 제안','국내 영업 현황]','kr-board'):
    assert w not in s,('LEFT',w)
os.makedirs(os.path.dirname(DST),exist_ok=True)
open(DST,'w',encoding='utf-8').write(s)
print('wrote',DST,len(s))
