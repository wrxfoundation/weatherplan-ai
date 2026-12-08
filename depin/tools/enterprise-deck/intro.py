"""「wellbian 소개 · 제안」(기본 소개 덱) — Slides 원본을 한 장짜리 HTML 로 묶어 pdf.js 로 넘침 점검 · PDF 를 뽑게 한다.

쓰는 법: python3 -I intro.py <덱 폴더>  →  node pdf.js <덱 폴더>
  <덱 폴더>/project/{deck.json,deck.css,slides/*.html}  슬라이드 아티팩트 원본
  <덱 폴더>/img/blobmap.json                             {"<자산 id>": "<img/out 안 파일 이름>"} — 이 덱 아티팩트의 자산 id
  <덱 폴더>/img/out/ · <덱 폴더>/fonts/PretendardVariable.woff2
결과: <덱 폴더>/variants/소개.html · keys.json

지킬 것은 build.py 와 같다: 코인 · 토큰 · 가상자산 · WLBN 0(「블록체인」은 12/6 서우 결정으로 씀 — 코인 이야기 대신), 「XRP」는 이름 셋(XRP Ledger(XRPL) · XRPL · XRP SEOUL 2026), N서울타워 쪽 로고 표기(XRP × wellbian · XRP × KWEATHER · XRP와 두 브랜드), Ripple 소개 쪽(XRP Ledger · XRP 시가총액)만,
「측정 대체 · 면제 · 무료 · 공식 · 공인 · 최대 · 1위 · 유일 · 수익률 · 이자 · 보장」 0. 연락처는 마지막 장(저장소 밖)에만 있다 — 이 파일에 쓰지 않는다.
"""
import json,os,re,sys
D=sys.argv[1].rstrip('/')+'/'
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
BAN=['코인','토큰','가상자산','암호화폐','WLBN','XRP','측정 대체','면제','무료','공식','공인','최대','1위','유일','수익률','이자','보장합','보장됩']
idx=json.load(open(D+'project/deck.json',encoding='utf-8'))
css=open(D+'project/deck.css',encoding='utf-8').read()
M=json.load(open(D+'img/blobmap.json',encoding='utf-8'))
s=''.join(open(D+'project/slides/%s.html'%i,encoding='utf-8').read() for i in idx['order'])
s=re.sub(r'<aside>.*?</aside>','',s,flags=re.S)
t=re.sub(r'<[^>]+>',' ',s).replace('KC 인증 · 성능인증','')
for ok in ('XRP Ledger(XRPL)','XRP SEOUL 2026','XRPL','XRP Ledger','XRP 시가총액','XRP × wellbian','XRP × KWEATHER','XRP와 두 브랜드','소상공인','코인노래연습장','코인노래방','코인홀릭'):   # 코인노래 = 동전 노래방 업종 · 상호(12/8 무인 6곳) — 가상자산 뜻이 아님   # 소상공인 = 「공인」 금지어와 겹치는 일반 낱말(12/4 업체별 제안 — KTis · 하이오더 쪽)
      # XRP Ledger · XRP 시가총액 = Ripple 소개 쪽(12/4 서우)   # 뒤 셋 = N서울타워 쪽(12/4 서우) — 타워에 실제로 나간 로고 표기만
    t=t.replace(ok,'')
hit=[w for w in BAN if re.search(('(?<![가-힣])' if w in ('코인','토큰') else '')+re.escape(w),t)]
assert not hit,('BAN',hit)
s=re.sub(r'/_blob/([0-9a-f]{32})',lambda m:'../img/out/'+M[m.group(1)],s)
assert '/_blob/' not in s
base=("@page{size:1920px 1080px;margin:0}*{margin:0;animation:none!important}body{font:32px/1.2 sans-serif}"
      "body>section{width:1920px!important;height:1080px!important;overflow:hidden!important;box-sizing:border-box!important;position:relative;isolation:isolate;break-after:page}"
      "h1{font-size:96px;font-weight:600}h2{font-size:64px;font-weight:600}h3{font-size:44px;font-weight:600}"
      "p,li,h1,h2,h3,td,th{overflow-wrap:break-word;text-wrap:pretty;word-break:keep-all}ul{padding-left:30px}"
      "x-shape{display:block;flex:none;clip-path:polygon(0 30%,60% 30%,60% 0,100% 50%,60% 100%,60% 70%,0 70%)}")
os.makedirs(D+'variants',exist_ok=True)
open(D+'variants/소개.html','w',encoding='utf-8').write('<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Pretendard;src:url(../fonts/PretendardVariable.woff2);font-weight:45 920}'+base+css+'*{animation:none!important}</style>'+s)
json.dump(['소개'],open(D+'variants/keys.json','w',encoding='utf-8'),ensure_ascii=False)
print('built 소개 ·',len(idx['order']),'장')
