#!/usr/bin/env python3
# 「내 생일의 태풍」 자료 만들기 → src/tybirth-data.js
#   curl -O https://www.jma.go.jp/jma/jma-eng/jma-center/rsmc-hp-pub-eg/Besttracks/bst_all.zip && unzip bst_all.zip
#   python3 tools/make-tybirth.py bst_all.txt
# 일본 기상청(RSMC 도쿄 태풍센터)의 태풍 경로 확정 자료. 공공데이터 라이선스 1.0 이라 출처를 밝히고, 고쳐 썼다고 적는다
# 이 파일에는 열대폭풍(초속 17m쯤) 이상이 된 것만 들어 있다. 길은 여섯 시간마다 한 점
# 한 점은 글자 넷: 위도 차이, 경도 차이(0.1도), 기압((hPa-860)/2 의 몫), 등급(2 열대저압부 · 3 태풍 · 6 온대저기압 · 0 그 밖. 기압이 홀수면 10을 더한다). 첫 점의 자리는 앞에 따로 적는다
# 점 사이가 4.4도를 넘거나 자료가 여섯 시간보다 벌어지면 가운데 점을 끼운다(등급 7: 자리만 잇는다, 8: 자리는 어림이고 시각만 센다)
import sys,os,json,gzip,datetime as D
AL=''.join(chr(i) for i in range(35,127) if chr(i) not in'\\<')[:90]
HERE=os.path.dirname(os.path.abspath(__file__))
# 한글 이름: 기상청 태풍백서 2025(표 1.5.2 와 본문)와 2011 의 이름표에서 확인한 것만. 없는 이름과 2000년 앞은 영문 그대로 둔다
KO=json.load(open(os.path.join(HERE,'typhoon-names-ko.json'),encoding='utf8'))
S=[]
for l in open(sys.argv[1],encoding='latin1'):
    if l.startswith('66666'):S.append((l[6:10],l[30:50].strip(),[]));continue
    if len(l)<28:continue
    y=int(l[:2]);t=D.datetime(1900+y if y>50 else 2000+y,int(l[2:4]),int(l[4:6]),int(l[6:8]))
    if t.hour%6==0:S[-1][2].append((t,int(l[15:18]),int(l[19:23]),int(l[24:28]),int(l[13])))
out=[];mid=0;gap=0
for no,nm,P in S:
    y=int(no[:2]);y+=1900 if y>50 else 2000
    d='';la,lo=P[0][1:3];t=P[0][0]
    for q in P:
        k=round((q[0]-t).total_seconds()/21600)
        for i in range(k):# 빠진 시각
            u,v=round((q[1]-la)/(k+1-i)),round((q[2]-lo)/(k+1-i));assert abs(u)<45 and abs(v)<45;d+=AL[u+44]+AL[v+44]+AL[89]+AL[8];la+=u;lo+=v;gap+=1
        while max(abs(q[1]-la),abs(q[2]-lo))>44:
            u,v=(max(-44,min(44,round((q[j]-w)/2))) for j,w in((1,la),(2,lo)));d+=AL[u+44]+AL[v+44]+AL[89]+AL[7];la+=u;lo+=v;mid+=1
        assert not q[3] or 860<=q[3]<1038
        d+=AL[q[1]-la+44]+AL[q[2]-lo+44]+AL[(q[3]-860)//2 if q[3] else 89]+AL[(3 if q[4] in(3,4,5,9) else q[4] if q[4] in(2,6) else 0)+(q[3]%2)*10];la,lo=q[1:3];t=q[0]+D.timedelta(hours=6)
    out.append([y,int(no[2:]),nm,KO.get(nm,'') if y>=2000 else '',int((P[0][0]-D.datetime(1951,1,1)).total_seconds()//21600),*P[0][1:3],d])
out.sort(key=lambda o:(o[0],o[1]))
js='/* tools/make-tybirth.py 가 만든 파일. 손으로 고치지 않는다. 자료: 일본 기상청 태풍 경로 확정 자료(RSMC Best Track Data)를 가공 */\nwindow.WWY='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n'
open(os.path.join(HERE,'../src/tybirth-data.js'),'w',encoding='utf8').write(js)
print(len(out),'개',len(js)//1024,'KB, 압축',len(gzip.compress(js.encode()))//1024,'KB, 끼운 점',mid,'빠진 시각',gap,'이름 없는 것',sum(not x[2] for x in out))
print('한글을 확인하지 못한 이름',sorted({x[2] for x in out if x[0]>=2000 and not x[3]}))
