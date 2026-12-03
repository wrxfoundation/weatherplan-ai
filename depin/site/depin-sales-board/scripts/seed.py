"""DePIN 영업 현황판의 출발 기록(seed.json)을 저장소의 조사 노트 · 보고서에서 모은다.

쓰는 법: python3 -I scripts/seed.py <출력 폴더> [국내판 seed.json] [제휴 콘솔 config.json]
  읽는 것(저장소):
    research_notes/DePIN 가망 리스트/corp_home.json · data_public.json   — 대기업 · 플랫폼 · 데이터 · 공공(조사 결과)
    research_notes/DePIN 가망 리스트/corp5.json                           — 기업 제휴 소개서를 만든 다섯 곳
    research_notes/DePIN 가망 리스트/coffee.json                          — 커피 프랜차이즈 8곳(매장 갈래)
    research_notes/DePIN 가망 리스트/franchise.json · terminal_rental.json · focus_from_pool.json — 12/3 집중 3갈래(매장 프랜차이즈 · 결제 단말망 · 렌탈) 보강
    research_notes/DePIN 가망 리스트/fr100_a~d.json — 12/3 가맹점주 상생형 프랜차이즈(업종 무관 · 이메일 값은 저장소 밖)
    reports/DePIN 하드웨어 리셀러 유통사 리스트.md                        — 해외 리셀러 표
    reports/GEODNET Aethir 유통망과 컨택 창구.md                          — 순위표
    reports/WeatherXM 유럽 유통사 심층 조사.md                            — 유럽 순위표
    reports/일본 진출 컨택과 협업 지도.md                                 — 3장 상대별 카드(3.6 기존 영업처 · 3.2.1 은 넣지 않음)
  네 번째 인자(소개서 파일 id JSON)를 주면 corp5.json 의 deck 에 blob · view · file 을 채운다.
  국내판 seed.json 을 주면 같은 이름의 회사에 「국내판에도 있음」(kr) 표시를 단다.
  콘솔 config.json 을 주면 제외 목록(blocklist)과 겹치는 회사는 넣지 않고 이름을 찍는다.
결과: <출력 폴더>/seed.json — 회사 창구가 들어 있으니 저장소에 두지 않는다(아티팩트 db 로 넣는다).
"""
import json,os,re,sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','..'))
OUT=sys.argv[1]; KR=sys.argv[2] if len(sys.argv)>2 else None; CFG=sys.argv[3] if len(sys.argv)>3 else None
DECKF=sys.argv[4] if len(sys.argv)>4 else None   # 소개서 파일 id(회사 → blob · view · file) — 현황판에 올린 뒤 생김, 저장소 밖
DECKS=json.load(open(DECKF,encoding='utf-8')) if DECKF and os.path.exists(DECKF) else {}
NOW='2026-12-03T00:00:00.000Z'
orgs={}
def core(n): return re.split(r'[(（]| · ',re.sub(r'^\s*(\(주\)|㈜|주식회사)\s*','',n))[0].strip()
def norm(n): return re.sub(r'\.(io|tech|com)$','',re.sub(r'[\s·,㈜]|주식회사|\(주\)','',core(n)).lower())
def add(prefix,o,merge=False):
    o.setdefault('stage','cand'); o.setdefault('flags',[]); o.setdefault('channels',[]); o.setdefault('more',[])
    for k in ('sub','region','fit','role','what','why','size','caution','next','notes','pitch','src','followUp'): o.setdefault(k,'')
    o['bossOk']=False; o['updatedAt']=NOW
    if o['role'] and ' · ' in o['role'] and o['role'] not in ('유통 · 리셀러','행사 · 커뮤니티'): o['more'].append(['다른 역할',o['role']]); o['role']=o['role'].split(' · ')[0]
    for k,v in list(orgs.items()):
        if norm(v['name'])==norm(o['name']):
            if merge and o.get('why'):   # 다른 조사 갈래에서 또 나온 회사 — 그 각도를 버리지 않고 덧붙인다
                v['more'].append(['다른 갈래 조사',(o.get('sub') or o['lane'])+' — '+o['why']])
                urls={c.get('url') for c in v['channels']}
                v['channels']+=[c for c in o['channels'] if c.get('url') and c['url'] not in urls]
            return k
    n=sum(1 for k in orgs if k.startswith(prefix+'-'))+1
    k='%s-%02d'%(prefix,n); orgs[k]=o; return k
def cells(l): return [c.strip() for c in l.strip().strip('|').split('|')]
def clean(t): return re.sub(r'\*\*|\[([^\]]+)\]\([^)]+\)',lambda m:m.group(1) or '',t).strip()
def link(t):
    m=re.search(r'\((https?://[^)\s]+)\)',t); return m.group(1) if m else ''

# 1) 조사 결과 JSON
LANEP={'store':'store','rental':'corp_rental','pay':'corp_pay','visit':'corp_visit','home':'home','maker':'maker','data':'data','public':'public',
       'corp_rental':'corp_rental','corp_pay':'corp_pay','corp_visit':'corp_visit'}
NOTE=os.path.join(ROOT,'research_notes','DePIN 가망 리스트')
# 갈래를 옮긴 회사 — 편의점은 방문 갈래가 아니라 매장 · 프랜차이즈로(12/3 집중 3갈래)
LANEFIX={'BGF리테일(CU)':'store','GS리테일(GS25)':'store'}
# 같은 회사를 두 조사가 다른 이름으로 적은 경우 — 한 기록으로 합친다
ALIAS={'본죽&비빔밥 · 본죽(본아이에프)':'본도시락 · 본죽(본아이에프)'}
# 넣지 않는 회사 — 환기 · 공조 가전은 직접 경쟁이라 뺀다(서우 12/3: 「힘펠 · 경동나비엔은 직접 경쟁사라 제거 · 환기 공조가전 제거」)
DROP={'힘펠','경동나비엔','귀뚜라미','오텍캐리어'}
# 공공 돌봄도 뺀다 — 우리 분야가 아님(서우 12/3: 「공공돌봄은 우리 분야가 아닌 듯 · 그럼 빼버려」)
DROP|={'보건복지부(응급안전안심서비스)','한국사회보장정보원','서울특별시(취약어르신 안전관리 솔루션)','관악구'}
for fn,tag in (('corp5.json','기업 제휴 소개서 조사'),('corp_home.json','DePIN 가망 조사 corp_home'),('data_public.json','DePIN 가망 조사 data_public'),('coffee.json','DePIN 가망 조사 coffee'),
               ('franchise.json','DePIN 가망 조사 franchise(12/3 집중 3갈래)'),('terminal_rental.json','DePIN 가망 조사 terminal_rental(12/3 집중 3갈래)'),('focus_from_pool.json','12/1 국내 총판 조사에서 옮김(12/3 집중 3갈래)'),
               ('fr100_a.json','가맹점주 상생 100곳 조사 a(치킨 · 피자 · 분식 · 도시락)'),('fr100_b.json','가맹점주 상생 100곳 조사 b(한식 · 주점 · 카페 · 디저트)'),
               ('fr100_c.json','가맹점주 상생 100곳 조사 c(소매 · 생활 서비스)'),('fr100_d.json','가맹점주 상생 100곳 조사 d(교육 · 운동 · 여가)')):
    p=os.path.join(NOTE,fn)
    if not os.path.exists(p): print('없음',fn); continue
    for r in json.load(open(p,encoding='utf-8'))['orgs']:
        if core(r['name']) in DROP or r['name'] in DROP: print('뺌',r['name']); continue
        lane=LANEP.get(r.get('lane'),r.get('lane'))
        if r['name'] in LANEFIX: lane=LANEFIX[r['name']]
        if r['name'] in ALIAS: r=dict(r,name=ALIAS[r['name']])
        ch=[]
        for c in r.get('channels') or []:
            ch.append({'type':c.get('type','page'),'url':c.get('url',''),'value':c.get('value',''),'purpose':c.get('purpose',''),'verified':c.get('verified','')})
        o={k:r.get(k,'') for k in ('name','sub','region','fit','role','what','why','size','caution','next','pitch','notes')}
        o.update(lane=lane,channels=ch,flags=[f for f in r.get('flags') or [] if f in ('rival','group','channel_unverified','nameonly','overlap','line','boss','kr')],
                 src=tag+(' · '+r['src'] if r.get('src') else ''))
        if r.get('deck'):
            o['deck']=dict(r['deck'],pages=17,at='2026-12-03',**DECKS.get(r['name'],{}))
        add(lane,o,merge=True)

# 2) 해외 리셀러 표
R=os.path.join(ROOT,'reports')
txt=open(os.path.join(R,'DePIN 하드웨어 리셀러 유통사 리스트.md'),encoding='utf-8').read().split('\n')
sec=''
for l in txt:
    if l.startswith('## '): sec=l[3:].strip(); continue
    if not l.startswith('| **') or '폐업' in sec: continue
    c=cells(l)
    if len(c)<5: continue
    name=clean(c[0]); url=link(c[3])
    fit='중' if '아시아' in sec else '하'
    add('global',dict(name=name,lane='global',sub='DePIN 리셀러',region=clean(c[1]),fit=fit,role='유통 · 리셀러',
        what='DePIN 기기를 판다 — 취급: '+clean(c[2])+'.',why=clean(c[4]) if clean(c[4]) not in ('—','') else '',
        channels=[{'type':'page','url':url,'value':'','purpose':'공식 누리집','verified':'검색요약'}] if url else [],
        flags=[] if url else ['channel_unverified'],src='DePIN 하드웨어 리셀러 유통사 리스트(9/16) · '+sec,
        next='판매 나라 기기 인증 · 보상 문구 부속서 준비 뒤 문의'))

# 3) GEODNET · Aethir 순위표
txt=open(os.path.join(R,'GEODNET Aethir 유통망과 컨택 창구.md'),encoding='utf-8').read().split('\n')
ROLE={'Village Island':'유통 · 리셀러','Sonoc':'유통 · 리셀러','제타큐브':'행사 · 커뮤니티','SEA DePIN':'행사 · 커뮤니티','Aethir':'행사 · 커뮤니티','토큰포스트':'행사 · 커뮤니티','DePIN Hub':'행사 · 커뮤니티'}
for l in txt:
    m=re.match(r'^\| \*\*(\d+)\*\* \| \*\*(.+?)\*\*(.*?) \| (.+?) \| (.+?) \| (.+?) \| (.+?) \|$',l)
    if not m: continue
    rank=int(m.group(1)); name=m.group(2).strip(); place=m.group(3).strip(' ()（）')
    if 'HAKUHODO' in name: continue   # 일본 갈래(D1)에서 넣는다
    role=next((v for k,v in ROLE.items() if k in name),'공동 개발')
    k=add('global',dict(name=name,lane='global',sub='DePIN 프로젝트 · 허브' if role=='공동 개발' else ('DePIN 리셀러' if role=='유통 · 리셀러' else '행사 · 커뮤니티'),
        region=place,fit='상' if rank<=3 else ('중' if rank<=8 else '하'),role=role,what=clean(m.group(4))[:200],
        why='GEODNET · Aethir 컨택 순위 %d위'%rank,caution=clean(m.group(7))[:200],
        channels=[{'type':'page','url':'','value':clean(m.group(5))[:160],'purpose':'창구(보고서 기재)','verified':'보고서'}],
        notes='공개 직함: '+clean(m.group(6))[:120],src='GEODNET Aethir 유통망과 컨택 창구(10/10) 순위표',next='보고서 6장 첫 메시지 초안 확인 뒤 승인'))
    o=orgs[k]
    if o.get('src','').startswith('DePIN 하드웨어') and 'GEODNET' not in o['src']:
        o['src']+=' · GEODNET Aethir 순위 %d'%rank; o['fit']='상' if rank<=3 else o['fit']
        if not o['caution']: o['caution']=clean(m.group(7))[:200]

# 4) WeatherXM 유럽 순위표
txt=open(os.path.join(R,'WeatherXM 유럽 유통사 심층 조사.md'),encoding='utf-8').read().split('\n')
for l in txt[:30]:
    m=re.match(r'^\| \*\*?(\d|참고)\*?\*? \| \*\*(.+?)\*\*(.*?) \| (.+?) \| (.+?) \| (.+?) \| (.+?) \|$',l)
    if not m: continue
    name=m.group(2).strip(); r=m.group(1)
    k=add('global',dict(name=name,lane='global',sub='DePIN 리셀러',region=m.group(3).strip(' ()'),fit={'1':'상','2':'중','3':'중'}.get(r,'하'),role='유통 · 리셀러',
        what='WeatherXM 판매: '+clean(m.group(4))[:120],why=clean(m.group(5))[:200],caution=clean(m.group(6))[:200],next=clean(m.group(7))[:120],
        src='WeatherXM 유럽 유통사 심층 조사(10/10) 순위 '+r))
    o=orgs[k]
    if 'WeatherXM 유럽' not in o['src']:
        o['src']+=' · WeatherXM 유럽 순위 '+r
        if r=='1': o['fit']='상'
        if not o['next']: o['next']=clean(m.group(7))[:120]
        if r=='참고': o['stage']='hold'

# 5) 일본 — 3장 상대별 카드
txt=open(os.path.join(R,'일본 진출 컨택과 협업 지도.md'),encoding='utf-8').read().split('\n')
SUB={'X':'XRPL · 금융','F':'XRPL · 금융','Q':'실내 공기질 · 빌딩','D':'DePIN','W':'날씨 · 보험 · 에너지','S':'진출 지원 · 공공'}
ROLEJ={'X':'행사 · 커뮤니티','F':'공동 개발','Q':'공동 개발','D':'유통 · 리셀러','W':'공동 개발','S':'공공 사업'}
i=0; sec=''
while i<len(txt):
    l=txt[i]
    if l.startswith('### '): sec=l
    m=re.match(r'^\| ([A-Z])(\d+) \| (.+) \|$',l)
    if m and i+1<len(txt) and txt[i+1].startswith('|---|---|') and txt[i+1].count('|')==3 and '3.2.1' not in sec and '3.6' not in sec:
        code=m.group(1)+m.group(2); head=m.group(3)
        pm=re.search(r'· 우선 ([^|]+)$',head); pri=pm.group(1).strip() if pm else ''
        head=re.sub(r'\s*· 우선 [^|]+$','',head)
        name,_,desc=head.partition(' — ')
        pm2=re.match(r'^(.+?)\((.{16,})\)$',name.strip())
        if pm2: name,desc=pm2.group(1),(pm2.group(2)+(' — '+desc if desc else ''))
        rows={}; j=i+2
        while j<len(txt) and txt[j].startswith('| '):
            c=cells(txt[j])
            if len(c)>=2: rows[c[0]]=clean(c[1])
            j+=1
        fit='상' if pri.startswith('A') else ('중' if pri.startswith('B') else '하')
        add('japan',dict(name=clean(name),lane='japan',sub=SUB.get(m.group(1),''),region='일본' if m.group(1)!='X' or 'Japan' in name else '한국',fit=fit,role=ROLEJ.get(m.group(1),'참고'),
            what=clean(desc)[:200] or rows.get('이유','')[:200],why=rows.get('이유','')[:300],next=rows.get('요청','')[:160],caution=rows.get('주의','')[:300],
            channels=[{'type':'page','url':link(rows.get('창구','')),'value':rows.get('창구','')[:200],'purpose':'창구(보고서 기재)','verified':'보고서'}] if rows.get('창구') else [],
            flags=['group'] if '한 창구' in head+rows.get('주의','') else [],notes='보고서 번호 %s · 우선 %s'%(code,pri),
            stage='hold' if '보류' in pri else 'cand',src='일본 진출 컨택과 협업 지도(12/1) %s'%code))
        i=j; continue
    i+=1

# 6) 국내판 겹침 · 제외 목록
if KR and os.path.exists(KR):
    kr={norm(v['name']):v for v in json.load(open(KR,encoding='utf-8'))['orgs'].values()}
    for o in orgs.values():
        if norm(o['name']) in kr and 'kr' not in o['flags']:
            o['flags'].append('kr'); o['more'].append(['국내판',kr[norm(o['name'])].get('lane','')+' · '+kr[norm(o['name'])].get('stage','')])
if CFG and os.path.exists(CFG):
    c=json.load(open(CFG,encoding='utf-8')); c=c.get('data',c)
    bl=[b.lower() for b in c.get('blocklist',[])]
    for k,o in list(orgs.items()):
        if any(b and b in core(o['name']).lower() for b in bl):
            print('제외 목록과 겹쳐 뺌:',o['name']); del orgs[k]
for o in orgs.values():
    o['more'].append(['확인 수준',', '.join(sorted({c.get('verified','') for c in o['channels'] if c.get('verified')})) or '창구 없음'])
    if not o['channels'] and 'channel_unverified' not in o['flags']: o['flags'].append('channel_unverified')

Q=[('decide','원화 리워드 트랙 — 토큰 없이 「이용료의 정해진 몫을 제휴사 혜택으로」 돌리는 설계(누가 이용료를 받고 몇 %를 돌리나)를 경영진이 정한다',''),
   ('decide','기업용 이름 · 소개 페이지 — 「wellbian」을 검색하면 보상 프로그램 사이트가 먼저 나온다. 기업용 소개 페이지 또는 스핀오프 이름이 필요한지',''),
   ('decide','기업 제휴 소개서 명의 · 연락처 — 케이웨더 메일과 wellbian 메일 가운데 무엇으로 낼지',''),
   ('decide','케이웨더 기존 고객 겹침 — 소개서 다섯 곳(코웨이 · 토스 · 세스코 · 에스원 · hy)이 케이웨더 거래처인지 먼저 확인(한 회사 한 창구)',''),
   ('todo','측정기 성능인증 등급(이산화탄소 · 초미세먼지 1등급) 인증서 번호 확인 — 소개서에 적은 문구의 근거',''),
   ('todo','172개 도시 · 91개국 — 보내는 날 사이트 숫자로 다시 맞춤',''),
   ('todo','개인정보 · 데이터 리워드 법무 질문 정리(research_notes/기업 제휴 스핀오프 덱/policy_legal.md 끝의 질문)',''),
   ('todo','해외 판매 기기 인증(CE · RED · EN 18031) 상태를 기기 파트너에게 확인 — 해외 리셀러 문의의 전제',''),
   ('todo','SusHi Tech Tokyo 2027 응모 마감 — 일본 S3','2026-12-18')]
queue={('q-%02d'%(n+1)):{'done':False,'due':d,'kind':k,'order':n+1,'text':t} for n,(k,t,d) in enumerate(Q)}
seed={'v':0,'at':'','orgs':orgs,'queue':queue,'log':{},'files':{'web':{'base':'','at':''}}}
os.makedirs(OUT,exist_ok=True)
# 현황판 낱말 규칙(12/2 서우): 「본부장 확인」 · 「학교장터」는 화면에 쓰지 않는다
WORDS=[('학교장터(S2B)','학교 조달 경로'),('학교장터','학교 조달'),('본부장 확인','케이웨더 내부 확인')]
def tidy(x):
    if isinstance(x,str):
        for w,r in WORDS: x=x.replace(w,r)
        return x
    if isinstance(x,list): return [tidy(i) for i in x]
    if isinstance(x,dict): return {k:tidy(v) for k,v in x.items()}
    return x
seed['orgs']={k:tidy(v) for k,v in seed['orgs'].items()}
json.dump(seed,open(os.path.join(OUT,'seed.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
from collections import Counter
print('orgs',len(orgs),dict(Counter(o['lane'] for o in orgs.values())),'fit',dict(Counter(o['fit'] for o in orgs.values())))
