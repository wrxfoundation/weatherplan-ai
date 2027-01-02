# 「여기가 어디게」 기후 값 만들기. python3 tools/make-where.py [받아 둔 csv 폴더]
# 세계기상기구 1991~2020년 평년값(미국 국립환경정보센터 보관본 0253808 v6.6)에서 도시마다 관측소 하나씩을 골라 src/where-data.mjs 를 쓴다.
# 번호 하나를 두 나라가 쓴 곳이 있어(65201 은 라고스와 페루) 겹치면 위도로 가린다. -99.9 는 값이 없다는 뜻이다.
import csv,json,os,sys,urllib.request
U='https://www.ncei.noaa.gov/data/oceans/archive/arc0216/0253808/6.6/data/0-data/data-composite-primary-parameters/wmo_normals_9120_%s.csv'
# 도시 id: 관측소 번호(번호가 겹치면 @위도). 차례가 그림 번호와 같다(where-scenes.py)
ST='''seoul 47108|busan 47159|jeju 47184|gangneung 47105|tokyo 47662|sapporo 47412|naha 47936|beijing 54511|hongkong 45005|harbin 50953|lhasa 55591|kunming 56778|bangkok 48455|singapore 48698|manila 98425|delhi 42182|mumbai 43057|cherrapunji 42515|kathmandu 44454|dubai 41194|yakutsk 24959|vladivostok 31960|london 3772|paris 7156|rome 16242|sevilla 8391|istanbul 17636|moscow 27612|reykjavik 4030|bergen 1317|tromso 1026|trieste 16110|marseille 7650|geneva 6700|cairo 62366|khartoum 62721|dakar 61641|lagos 65201@6.58|capetown 68816|newyork 72506|seattle 72793|sanfrancisco 72494|phoenix 72278|miami 72202|chicago 72534|fairbanks 70261|hilo 91285|mexicocity 76680|nuuk 4250|santiago 85577|arica 85406|puntaarenas 85934|buenosaires 87585|manaus 82331|easterisland 85469|sydney 94768|perth 94608|darwin 94120|wellington 93439|christchurch 93781'''
def rows(e):
    d=sys.argv[1] if len(sys.argv)>1 else None
    if d: t=open(os.path.join(d,e+'.csv'),encoding='latin1').read()
    else: t=urllib.request.urlopen(U%e).read().decode('latin1')
    o={}
    for r in list(csv.reader(t.splitlines()))[1:]:
        r=[x.strip() for x in r]
        if not r[2].isdigit() or int(r[2])==99999999: continue
        def f(x):
            try: x=float(x)
            except ValueError: return None
            return None if x<=-99 else x
        o.setdefault(int(r[2]),[]).append((float(r[4]),float(r[5]),f(r[6]),','.join(r[8:-13]),[f(x) for x in r[-13:]]))
    return o
P,X,N,S=[rows(e) for e in('PRCP','TMAX','TMIN','TSUN')]
out=[]
for l in ST.split('|'):
    k,i=l.split();i,_,la=i.partition('@');i=int(i)
    c=[q for q in P[i] if not la or abs(q[0]-float(la))<.2]
    assert len(c)==1,(k,c)
    p=c[0]
    def at(v):
        q=[r for r in v.get(i,[]) if abs(r[0]-p[0])<.05 and abs(r[1]-p[1])<.05]
        return q[0][4] if q and None not in q[0][4] else None
    x,n,s=at(X),at(N),at(S)
    assert x and n and None not in p[4],k
    out.append('  %s:%s'%(k,json.dumps({'st':p[3],'no':i,'g':[p[0],p[1]],'e':p[2],'p':p[4],'x':x,'n':n,'s':s},separators=(',',':'))))
here=os.path.dirname(os.path.abspath(__file__))
open(here+'/../src/where-data.mjs','w').write('// tools/make-where.py 가 쓴 파일. 손으로 고치지 않는다. 세계기상기구 1991~2020년 평년값\n// st 관측소, no 번호, g 위도·경도, e 해발(m), p 비와 눈(mm), x 낮 최고(℃), n 밤 최저(℃), s 햇빛(시간). 열셋째 값은 한 해치\nexport const CLIM={\n'+',\n'.join(out)+'\n};\n')
print(len(out),'곳')
