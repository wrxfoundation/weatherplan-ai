# 「2100년의 일기예보」 자료: 기상청 날씨누리의 지난 관측(2000~2019년 날마다의 최고 · 최저 · 평균기온과 강수량, 스무 지점)을 받아
# src/future2100-data.mjs(곳마다의 계절 시작일과 한 해에 세는 날)와 src/future2100-days.json(날마다의 값)을 만든다
# python3 tools/make-future2100.py [받아 둘 폴더]   처음에는 1,600쪽을 받아 7분쯤 걸린다. 받은 것은 폴더에 남아 다시 받지 않는다
import json,os,re,subprocess,sys,time
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));C=sys.argv[1] if len(sys.argv)>1 else '/tmp/kma-obs';os.makedirs(C,exist_ok=True)
U='https://www.weather.go.kr/w/weather/land/past-obs/obs-by-element.do?stn=%s&yy=%s&obs=%s'
ML=[31,28,31,30,31,30,31,31,30,31,30,31];Y=range(2000,2020)
# 이름, 지점, 시도(기상청 시도별 전망의 낮은 길 · 높은 길 상승폭). 세종은 2000년대 관측이 없어 대전 값을 빌린다
P=[('서울',108,'서울'),('부산',159,'부산'),('대구',143,'대구'),('인천',112,'인천'),('광주',156,'광주'),('대전',133,'대전'),('울산',152,'울산'),('세종',133,'세종'),('수원',119,'경기'),('춘천',101,'강원'),('강릉',105,'강원'),('청주',131,'충북'),('서산',129,'충남'),('전주',146,'전북'),('목포',165,'전남'),('여수',168,'전남'),('안동',136,'경북'),('포항',138,'경북'),('창원',155,'경남'),('진주',192,'경남'),('제주',184,'제주')]
ST=list(dict.fromkeys(p[1] for p in P))
D=[0,2.3,3.6,5.4] # 요즘, SSP1-2.6, SSP2-4.5, SSP3-7.0: 2026년 7월 기상청 500m 전망의 남한 평균
def get(j):
    s,y,o=j;f=f'{C}/{s}-{y}-{o}.json'
    if os.path.exists(f):return
    for k in range(4):
        h=subprocess.run(['curl','-sS','--compressed','-m','40','-A','Mozilla/5.0',U%j],capture_output=True,text=True,errors='replace').stdout
        t=re.search(r'(?s)<table[^>]*id="weather_table".*?</table>',h)
        if t and all(f'value="{v}" selected' in h for v in j):
            r=[[re.sub(r'<[^>]*>|\s+|&nbsp;','',c) for c in re.findall(r'(?s)<t[dh][^>]*>(.*?)</t[dh]>',x)] for x in re.findall(r'(?s)<tr.*?</tr>',t[0])]
            r=[x[1:] for x in r if re.match(r'\d+일',x[0])]
            if len(r)==31:json.dump(r,open(f,'w'));return
        time.sleep(2+3*k)
    sys.exit(f'못 받음 {j}')
with ThreadPoolExecutor(6) as p:list(p.map(get,[(s,y,o) for s in ST for o in('08','10','21','07') for y in Y]))
MD=[(m,d) for m in range(12) for d in range(ML[m])]
def load(s,o):
    T=[json.load(open(f'{C}/{s}-{y}-{o}.json')) for y in Y]
    def g(t,m,d):
        try:return float(t[d][m])
        except ValueError:return None
    return [[g(t,m,d) for t in T] for m,d in MD]
mean=lambda a:(lambda b:sum(b)/len(b))([v for v in a if v is not None])
def seasons(c):
    c=[mean([c[(i+k)%365] for k in range(-4,5)]) for i in range(365)];cold=min(range(365),key=lambda i:c[i])
    def run(th):
        i=j=212
        if c[212]<th:return None
        while i>212-182 and c[(i-1)%365]>=th:i-=1
        while j<212+182 and c[(j+1)%365]>=th:j+=1
        return (i%365,(j+1)%365) if j-i<363 else None
    a,b=run(5),run(20);return [a[0] if a else cold,b[0],b[1],a[1] if a else None]
def cnt(a,f):return round(sum(1 for d in a for v in d if v is not None and f(v))/20,1)
B={};days={};A=''.join(chr(c) for c in range(35,127) if chr(c) not in '\\`<&');two=lambda v:A[v//len(A)]+A[v%len(A)]
for s in ST:
    x,n,r,t=(load(s,o) for o in('08','10','21','07'));cl=[mean(d) for d in t]
    B[s]={'s':[seasons([v+d for v in cl]) for d in D],'h':[cnt(x,lambda v:round(v+d,1)>=33) for d in D],'t':[cnt(n,lambda v:round(v+d,1)>=25) for d in D],'f':[cnt(n,lambda v:round(v+d,1)<0) for d in D]}
    B[s]['raw']=(x,n)
    T=lambda a:''.join('!!' if v is None else two(round(v*10)+400) for d in a for v in d)
    R=''.join(' ' if v is None else two((lambda q:q if q<1000 else 1000+(q-1000)//10)(round(v*10))) for d in r for v in d)
    days[s]=[T(x),T(n),R]
# 기상청 시도별 전망(2022년 12월): 낮은 길 · 높은 길의 상승폭, 폭염일과 열대야일의 지금 · 낮은 길 · 높은 길
K={'서울':(2.4,6.7,15.0,42.8,109.8,11.3,41.8,96.1),'부산':(2.2,6.1,8.1,22.2,80.0,13.5,42.7,94.6),'대구':(2.4,6.4,32.4,60.6,120.1,12.7,41.9,90.8),'인천':(2.4,6.6,6.8,25.3,91.2,5.9,33.4,86.9),'광주':(2.3,6.3,21.4,54.0,118.1,11.1,43.6,90.8),'대전':(2.3,6.5,17.5,47.7,112.0,5.3,36.2,84.4),'울산':(2.2,6.0,10.6,23.2,79.3,7.0,33.7,87.1)}
chk=[0]*8
for k,v in K.items():
    x,n=B[dict((p[0],p[1]) for p in P)[k]]['raw']
    for i,z in enumerate([v[3]-v[2],v[4]-v[2],v[6]-v[5],v[7]-v[5]]):chk[i]+=z/7
    hx=lambda d:cnt(x,lambda q:round(q+d,1)>=33);tn=lambda d:cnt(n,lambda q:round(q+d,1)>=25)
    for i,z in enumerate([hx(v[0])-hx(0),hx(v[1])-hx(0),tn(v[0])-tn(0),tn(v[1])-tn(0)]):chk[4+i]+=z/7
chk=[round(v,1) for v in chk];print('일곱 대도시, 늘어나는 날. 기상청(폭염 낮은 길 · 높은 길, 열대야 낮은 길 · 높은 길)',chk[:4],'이 셈',chk[4:])
PL=[{'n':n,'k':k,'st':s,**{q:B[s][q] for q in'shtf'}} for n,s,k in P]
open(H+'/../src/future2100-data.mjs','w',encoding='utf8').write('// 만들어진 파일. tools/make-future2100.py 로 다시 만든다. s 는 계절 시작일(봄 · 여름 · 가을 · 겨울, 1월 1일이 0), h 폭염일, t 열대야일, f 영하로 내려간 날\nexport const D='+json.dumps(D)+',CHK='+json.dumps(chk)+',PLACES='+json.dumps(PL,ensure_ascii=False,separators=(',',':'))+';\n')
open(H+'/../src/future2100-days.json','w',encoding='utf8').write(json.dumps(days,ensure_ascii=False,separators=(',',':')))
