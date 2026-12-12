"""실내 공기 데이터 제휴 제안(기업용 스핀오프 덱) — 마스터(「귀사」판)에서 회사별 판을 만든다.

쓰는 법: python3 -I build.py <덱 폴더> [회사 ...]
  <덱 폴더>/project/{deck.json,deck.css,slides/*.html}  슬라이드 아티팩트 원본(마스터)
  <덱 폴더>/img/out/                                     그림 사본(아래 M 의 파일 이름)
  <덱 폴더>/fonts/PretendardVariable.woff2               글꼴
결과: <덱 폴더>/variants/<회사>.html — pdf.js 가 PDF 로 뽑는다.

회사별로 달라지는 것: 표지 머리말 · 한 장 요약의 「왜 ○○인가」 · 04 장 두 쪽(가진 것 · 시범) 전체 · 한 장 정리(부탁 장 앞, 12/5) · 마지막 장 부탁 문구.
마스터의 한 장 정리 쪽(project/slides/brief.html)은 `python3 -I build.py <덱 폴더> --brief` 로 만든다(아래 GEN — 순서표에 brief 를 넣는다).
나머지 쪽은 「귀사」 그대로 둔다(상대에게 보내는 제안서라 자연스럽다).
지킬 것: 코인 · 토큰 · 가상자산 낱말 0, 「측정 대체 · 면제 보장 · 무료 · 공식 · 공인 · 인증(제품 인증 줄 제외) · 최대 · 1위 · 유일」 0 —
아래 BAN 이 막는다. 「XRP」는 이름 셋(XRP Ledger(XRPL) · XRPL · XRP SEOUL 2026, 04장 기록 · 무대 쪽)만 허용. 연락처는 마스터 마지막 장(저장소 밖)에만 있다 — 이 파일에 쓰지 않는다.
회사 사실(V)은 research_notes/기업 제휴 스핀오프 덱/ 의 공개 자료에서 확인한 것만 넣는다.
"""
import json,re,sys
D=sys.argv[1].rstrip('/')+'/'
ONLY=sys.argv[2:]
M={'44a16ce9566eb04db500a303cce9c42a':'cover-full.jpg','e2a1f5315788f54d49ab7d2cbe8bf11c':'cover-accent.jpg',  # 12/4 표지 포인트 색
   'dbb0f157589af12eca68b7cfd77adb0c':'ask-full.jpg',
   '97f9e84620c9357937d47f0c3987719d':'bg-places.jpg','446dd4e2744dc6de30f9d748caee48ba':'bg-room.jpg',
   'f870d1e9ee68132d52ab9848e0b1a73c':'bg-gift.jpg','4d245888e660502483d0a15b7fa22767':'bg-ai.jpg',
   '5c6f09032e15298d03f1136bf104d786':'bg-shield.jpg','a7ff9506dfb5fb438ff4f1cc4feb755d':'device.png',
   'b94f92b8e697cf678453b97c900f04b8':'bg-roles.jpg','de52963e6d2afa68c480d6aa87786e09':'bg-steps.jpg',
   '56f18b46418007cd6751c34f1359a402':'bg-flow.jpg','b785e54762062590440bfe7bb8738e4a':'bg-loop.jpg',
   '3e3cce275a9f4761d8c6302e54b8adfd':'bg-everyday.jpg'}
import os
if os.path.exists(D+'img/deco-blur.json'):   # 패널 뒤 블러로 구운 그림(deco_blur.py) — 마스터 슬라이드가 가리키는 새 자산 id
    M.update({v['id']:v['file'] for v in json.load(open(D+'img/deco-blur.json',encoding='utf-8')).values() if v.get('id')})
P={'home':'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',
   'users':'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 6.8M18 14.8c1.8.7 3 2.5 3.5 5.2',
   'gift':'M4 9h16v4H4zM5 13v8h14v-8M12 9v12M12 9c-1.5-3-5-3.5-5-1.5S10 9 12 9zM12 9c1.5-3 5-3.5 5-1.5S14 9 12 9z',
   'check':'M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7zM14 3v4h4M9 14l2 2 4-4',
   'air':'M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7',
   'store':'M4 9l1.5-5h13L20 9M4 9h16v2a3 3 0 0 1-5.3 2 3 3 0 0 1-5.4 0A3 3 0 0 1 4 11zM5 13v8h14v-8',
   'card':'M3 6h18v12H3zM3 10h18M7 15h4',
   'truck':'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
   'heart':'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
   'shield':'M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6zM9 12l2 2 4-4',
   'thermo':'M10 4a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0zM12 9v7',
   'building':'M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M3 10l9-6 9 6z',
   'filter':'M4 4h16l-6 8v6l-4 2v-8z',
   'chip':'M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4',
   'bug':'M12 7a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM9 10H5M15 10h4M9 14H4M15 14h5M10 5L9 3M14 5l1-2',
   'phone':'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
   'clock':'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
   'chart':'M4 4v16h16M7 15l4-4 3 3 5-6'}
LABEL={'home':'집','users':'사람들','gift':'선물','check':'동의 확인','air':'공기 흐름','store':'가게','card':'결제 카드','truck':'배송 차량','heart':'돌봄',
       'shield':'방패','thermo':'온도계','building':'건물','filter':'거름망','chip':'계산 칩','bug':'해충','phone':'휴대폰','clock':'시계','chart':'그래프'}
def svg(k,color='#2F45D0'):
    return ('<div class="ich"><svg aria-label="%s 아이콘" width="32" height="32" viewBox="0 0 32 32"><g transform="scale(1.3333)" fill="none" stroke="%s" '
            'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="%s"/></g></svg></div>')%(LABEL[k],color,P[k])
FOOT='<div class="foot"><p class="ft">wellbian · 기기 파트너 케이웨더</p><div class="pg"></div></div>'
def fit_section(v):
    cards=''.join('<div class="card" style="--i:%d"><div class="hrow"><p class="tag">%s</p>%s</div><h3 class="ct">%s</h3><p class="cb">%s</p></div>\n'%(i,t,svg(ic),h,b)
                  for i,(t,ic,h,b) in enumerate(v['FIT']))
    deco='<img class="deco" src="../img/out/bg-%s.jpg" alt="%s">\n'%(v['DECO'],v['DECOALT']) if v.get('DECO') else ''
    return ('<section id="fit" data-transition="fade">\n'+deco+'<div class="bar"><p class="bl">05 %s%s 함께</p><p class="br">실내 공기 데이터 제휴 제안</p></div>\n'
            '<p class="kick">%s</p>\n<h2>%s</h2>\n<div class="row">\n%s</div>\n<p class="call">%s</p>\n<p class="src">%s</p>\n%s\n</section>\n')%(
            v['N'],v['WA'],v['FITK'],v['FITH'],cards,v['FITC'],v['FITS'],FOOT)
def scn_section(v):
    rows=''.join('<div class="sr%s"><p class="sk">%s</p><p class="sv">%s</p></div>\n'%(' first' if i==0 else '',k,x) for i,(k,x) in enumerate(v['SCN']))
    minis=''.join('<div class="card mini%s" style="--i:%d"><p class="tag">%s</p><p class="cts">%s</p><p class="cbs">%s</p></div>\n'%(' blue' if i==0 else '',i+1,t,h,b)
                  for i,(t,h,b) in enumerate(v['GET']))
    return ('<section id="scenario" data-transition="fade">\n<div class="bar"><p class="bl">05 %s%s 함께</p><p class="br">실내 공기 데이터 제휴 제안</p></div>\n'
            '<p class="kick">%s</p>\n<h2>%s</h2>\n<div class="dev">\n<div class="card spec" style="--i:0">\n%s</div>\n<div class="scol">\n%s</div>\n</div>\n%s\n</section>\n')%(
            v['N'],v['WA'],v['SCNK'],v['SCNH'],rows,minis,FOOT)
def _has(n):   # 끝 글자에 받침이 있나(영문 · 숫자는 읽는 소리로)
    ch=n[-1]
    if '가'<=ch<='힣': return (ord(ch)-0xAC00)%28!=0
    return ch in '013678LMNR'
def _ro(n):    # 으로 / 로
    ch=n[-1]
    if '가'<=ch<='힣':
        j=(ord(ch)-0xAC00)%28; return '로' if j in (0,8) else '으로'
    return '로' if ch in '24579L' else '으로'
GEN=dict(N='귀사',BH='귀사의 고객 접점에 실내 공기 데이터와 리워드를 더합니다',
  NOW=['고객 공간에 들어가는 동선','동의를 받을 창구','혜택을 돌려줄 채널'],
  NOSELL='새 앱 · 새 포인트를 만들지 않습니다. 이미 가진 동선 · 창구 · 혜택 위에 얹습니다.',
  GAIN=[('고객','우리 공간 공기를 알고, 데이터를 내면 혜택을 받습니다'),('귀사','고객이 다시 찾을 이유와 새 학습 데이터'),('함께','동의받은 실내 데이터와 누구나 대조할 수 있는 기록')],
  PILOT='동의한 고객 100~300곳 · 8~12주 — 참여 유지율 · 빠짐없이 잰 비율 · 고객 반응으로 판단합니다.')
def brief_section(v,aside=False):
    """한 장 정리 — 지금(가진 것 셋) · 제안 · 새 영업 없이 | 함께 얻는 것 · 시범(안). v=None 이면 마스터(「귀사」판)."""
    if v is None: b=GEN
    else:
        sc=dict(v['SCN'])
        b=dict(N=v['N'],BH=v['BH'],NOSELL=v['NOSELL'],
               NOW=['%s <span class="d">· %s</span>'%(t,tag) for tag,_,t,_ in v['FIT']],
               GAIN=[v.get('GAINC',GEN['GAIN'][0]),(v['N'],v['GET'][0][1]),('함께',v['GET'][1][1])],
               PILOT='%s — %s%s 판단합니다.'%(sc['규모'],sc['판단 기준'],_ro(sc['판단 기준'])))
    N=b['N']
    prop=[v.get('PROP1') if v and v.get('PROP1') else '측정기는 기기 파트너 케이웨더가 설치 · A/S',
          '동의받은 실내 공기를 AI 학습 데이터로','데이터가 쓰이면 이용료의 정해진 몫을 %s의 기존 혜택으로'%N]
    li=lambda xs:'\n'.join('<li>%s</li>'%x for x in xs)
    gains='\n'.join('<li><span style="font-weight:700;color:#0D1638">%s</span> — %s</li>'%g for g in b['GAIN'])
    jo='은' if _has(N) else '는'
    pl=lambda x:re.sub(r'<[^>]+>','',x)
    side=('<aside>마지막으로 한 장에 정리합니다. 지금 %s%s %s을 갖고 계십니다. 제안은 세 가지입니다 — %s. %s 함께 얻는 것 — %s. 시범은 %s 혜택 금액은 약속하지 않고, 지급 방식은 미팅에서 함께 정합니다.</aside>\n'
          %(N,jo,', '.join(pl(x) for x in b['NOW']),'; '.join(prop),b['NOSELL'],' / '.join('%s: %s'%g for g in b['GAIN']),b['PILOT'])) if aside else ''
    return ('<section id="brief" data-transition="fade">\n'
            '<div class="bar"><p class="bl">정리 · 한 장 제안</p><p class="br">실내 공기 데이터 제휴 제안</p></div>\n'
            '<h2 style="font-size:56px;margin:0 0 40px">%s</h2>\n'
            '<div class="co">\n<div class="cl">\n'
            '<p class="lab">지금 %s%s</p>\n<ul class="list">\n%s\n</ul>\n'
            '<p class="lab n2">제안</p>\n<ul class="list">\n%s\n</ul>\n'
            '<div class="nosell"><p class="nt">새 영업 없이</p><p class="nb">%s</p></div>\n'
            '</div>\n<div class="cr">\n'
            '<div class="card" style="--i:0;padding:32px 36px;gap:12px;flex:none"><p class="lab" style="margin:0">함께 얻는 것</p><ul class="list">\n%s\n</ul></div>\n'
            '<div class="pilot"><p class="ptt">시범(안)</p><p class="pb">%s</p></div>\n'
            '</div>\n</div>\n%s\n%s</section>\n')%(b['BH'],N,jo,li(b['NOW']),li(prop),b['NOSELL'],gains,b['PILOT'],FOOT,side)
if '--brief' in sys.argv:   # 마스터에 한 장 정리 쪽을 넣는다(부탁 장 앞)
    open(D+'project/slides/brief.html','w',encoding='utf-8').write(brief_section(None,aside=True))
    dj=json.load(open(D+'project/deck.json',encoding='utf-8'))
    if 'brief' not in dj['order']: dj['order'].insert(dj['order'].index('ask'),'brief')
    s7=dj['sections']['s7']
    if '한 장 정리' not in s7['description']: s7['description']=s7['description'].replace('진행 순서, 부탁','진행 순서, 한 장 정리와 부탁')
    json.dump(dj,open(D+'project/deck.json','w',encoding='utf-8'),ensure_ascii=False)
    print('brief.html', dj['order'][-3:], s7['description']); sys.exit()
V={}
import os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))   # -I 로 돌려도 같은 폴더의 companies.py 를 읽는다
try:
    from companies import V as _V
    V.update(_V)
except ImportError:
    pass
BAN=['코인','토큰','가상자산','암호화폐','WLBN','XRP','측정 대체','면제','무료','공식','공인','최대','1위','유일','수익률','이자','보장합']
idx=json.load(open(D+'project/deck.json',encoding='utf-8'))
css=open(D+'project/deck.css',encoding='utf-8').read()
master=''.join(open(D+'project/slides/%s.html'%i,encoding='utf-8').read() for i in idx['order'])
master=re.sub(r'<aside>.*?</aside>','',master,flags=re.S)
base=("@page{size:1920px 1080px;margin:0}*{margin:0;animation:none!important}body{font:32px/1.2 sans-serif}"
      "body>section{width:1920px!important;height:1080px!important;overflow:hidden!important;box-sizing:border-box!important;position:relative;isolation:isolate;break-after:page}"
      "h1{font-size:96px;font-weight:600}h2{font-size:64px;font-weight:600}h3{font-size:44px;font-weight:600}"
      "p,li,h1,h2,h3,td,th{overflow-wrap:break-word;text-wrap:pretty;word-break:keep-all}ul{padding-left:30px}"
      "x-shape{display:block;flex:none;clip-path:polygon(0 30%,60% 30%,60% 0,100% 50%,60% 100%,60% 70%,0 70%)}")
def rep(s,a,b,n=1):
    assert s.count(a)==n,('MISS',s.count(a),a[:50]); return s.replace(a,b)
def swap(s,sid,new):
    a=s.index('<section id="%s"'%sid); b=s.index('</section>',a)+len('</section>')
    return s[:a]+new+s[b:]
keys=[]
for key,v in [('마스터',None)]+list(V.items()):
    if ONLY and key not in ONLY: continue
    s=master
    if v:
        N=v['N']
        s=rep(s,'<p class="eyebrow">제휴 제안 자료</p>','<p class="eyebrow">%s 제휴 제안 자료</p>'%N)
        s=rep(s,'귀사의 고객 접점과 함께 만드는 실내 공기 데이터 제안입니다.',v['LEAD'])
        s=rep(s,'<p class="tag">왜 귀사인가</p>','<p class="tag">왜 %s인가</p>'%N)
        s=rep(s,'<h3 class="ct">고객과 매일 닿아 계십니다</h3><p class="cb">측정기를 둘 수 있는 동선, 동의를 받을 수 있는 창구, 혜택을 돌려줄 수 있는 채널을 이미 갖고 계십니다.</p>',
              '<h3 class="ct">%s</h3><p class="cb">%s</p>'%v['WHY'])
        s=rep(s,'신사업 · 데이터를 맡으신 분과 30분 미팅을 부탁드립니다.','%s 담당자와 30분 미팅을 부탁드립니다.'%v['DEPT'])   # 「비용 요청은 없습니다」는 12/3 서우 지시로 뺌
        s=swap(s,'fit',fit_section(v)); s=swap(s,'scenario',scn_section(v)); s=swap(s,'brief',brief_section(v))
        s=rep(s,'<h2>신사업 담당자와<br>30분이면 됩니다</h2>','<h2>%s</h2>'%v['ASKH2'])
        s=rep(s,'이 자료를 맡으실 분과 30분 미팅을 부탁드립니다. 나머지는 저희가 준비합니다.',v['ASKL'])
    txt=re.sub(r'<[^>]+>',' ',s)
    t2=txt.replace('KC 인증 · 성능인증','').replace('소상공인','')   # 「소상공인」 속 「공인」은 금지어가 아니다
    for ok in ('XRP Ledger(XRPL)','XRP SEOUL 2026','XRPL'):   # 기록 · 무대 쪽(ledger)의 이름만 허용 — 코인 · 토큰 · 가상자산 낱말은 그대로 막는다
        t2=t2.replace(ok,'')
    hit=[w for w in BAN if re.search(('(?<![가-힣])' if w in ('코인','토큰') else '')+re.escape(w),t2)]   # 「세스코인가」 같은 낱말 속은 빼고 센다
    assert not hit,(key,'BAN',hit)
    from brand import br as _br   # 12/6 서우 「wellbian → Wellbian Labs · 코인 대신 블록체인」 — 회사판 글(바닥글 · 회사별 쪽)에도
    s=_br(s)
    s=re.sub(r'/_blob/([0-9a-f]{32})',lambda m:'../img/out/'+M[m.group(1)],s)
    assert '/_blob/' not in s
    open(D+'variants/%s.html'%key,'w',encoding='utf-8').write('<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Pretendard;src:url(../fonts/PretendardVariable.woff2);font-weight:45 920}'+base+css+'*{animation:none!important}</style>'+s)
    keys.append(key); print('built',key)
json.dump(keys,open(D+'variants/keys.json','w',encoding='utf-8'),ensure_ascii=False)
