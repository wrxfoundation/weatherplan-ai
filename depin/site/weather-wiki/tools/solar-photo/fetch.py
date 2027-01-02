# Poly Haven(polyhaven.com)의 CC0 사진 결과 나무를 받는다: python3 fetch.py tex|model <이름[:해상도]> … (차례는 run.sh)
import os,sys
PH,WK=os.environ['PH'],os.environ['W'] # 받은 자료 폴더, 작업 폴더
import json,os,sys,urllib.request,concurrent.futures as cf
H={'User-Agent':'Mozilla/5.0 asset-fetch'}
def get(u):return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=90).read()
def files(a):
    p=f'{PH}/api/{a}.json';os.makedirs(f'{PH}/api',exist_ok=True)
    if not os.path.exists(p):open(p,'wb').write(get(f'https://api.polyhaven.com/files/{a}'))
    return json.load(open(p))
def save(u,p):
    if os.path.exists(p):return
    os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'wb').write(get(u))
jobs=[]
for a in sys.argv[2:]:
    a,_,res=a.partition(':');f=files(a);res=res or '1k'
    if sys.argv[1]=='tex':
        for k in('Diffuse','nor_gl','Rough'):
            if k in f:
                v=f[k][res];e='jpg' if 'jpg' in v else list(v)[0];jobs.append((v[e]['url'],f'{PH}/tex/{a}_{k}.{e}'))
    elif sys.argv[1]=='model':
        b=f['blend'][res]['blend'];tot=b['size']+sum(x['size'] for x in b['include'].values());print(a,tot>>20,'MB');d=f'{PH}/model/{a}/'
        jobs.append((b['url'],d+a+'.blend'));jobs+=[(x['url'],d+k) for k,x in b['include'].items() if '..' not in k and not k.startswith('/')]
with cf.ThreadPoolExecutor(8) as ex:list(ex.map(lambda j:save(*j),jobs))
