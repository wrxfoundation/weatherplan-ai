# 「지구 밖 일기예보」의 화성 값: 탐사차 큐리오시티의 기상 장비(REMS)가 잰 날마다의 기온을 철마다 묶는다
# python3 tools/make-worlds.py  → src/worlds-data.mjs
# 자료는 스페인 우주생물학센터가 널리 알리는 쓰임으로 내놓은 것이다. 날마다 재는 시각이 달라 튀는 값이 있어 가운데 80%만 쓴다.
import json,os,urllib.request as u
U='https://mars.nasa.gov/rss/api/?feed=weather&category=msl&feedtype=json';H=os.path.dirname(os.path.abspath(__file__))
d=json.load(u.urlopen(u.Request(U,headers={'User-Agent':'Mozilla/5.0'}),timeout=60))['soles'];n=lambda x:int(x) if x.lstrip('-').isdigit() else None
R=[(r['terrestrial_date'],int(r['ls']),n(r['min_temp']),n(r['max_temp'])) for r in d];V=[r for r in R if r[2] is not None and r[3] is not None]
def q(l,p):l=sorted(l);return l[round((len(l)-1)*p)]
T=[]
for k in range(36):
    a=[r for r in V if r[1]//10%36==k];T.append([q([r[2] for r in a],p) for p in(.1,.5,.9)]+[q([r[3] for r in a],p) for p in(.1,.5,.9)])
P=[int(r['pressure']) for r in d if r['pressure'].isdigit()]
o={'from':V[-1][0],'to':V[0][0],'n':len(V),'p':[q(P,.1),q(P,.9)],'t':T}
open(os.path.join(H,'../src/worlds-data.mjs'),'w').write('// tools/make-worlds.py 가 만든 파일. 손으로 고치지 않는다\n// t: 화성의 태양 황경 10도마다 [밤 기온 아래 10% · 가운데 · 위 10%, 낮 기온 아래 10% · 가운데 · 위 10%]\nexport const REMS='+json.dumps(o,separators=(',',':'))+';\n');print(o['from'],o['to'],o['n'],o['p'],T[4])
