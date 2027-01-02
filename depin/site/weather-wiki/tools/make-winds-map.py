# 「바람 이름 지도」의 지중해 · 유럽 가까이 보기 바탕(src/img/winds-med.webp, -d.webp)을 만든다
#   python tools/make-winds-map.py <자료 폴더> <light|dark>   (자료와 준비물은 make-map.py 와 같다. 한 장에 3분쯤)
# make-map.py 를 고치지 않고 불러 쓴다: wp(북서태평양) 설정에서 범위와 이름만 바꾼다. 범위는 src/winds.mjs 의 MED 와 같은 값이어야 점 자리가 맞는다
import sys,os
here=os.path.dirname(os.path.abspath(__file__));src=os.path.join(here,'make-map.py');s=open(src,encoding='utf8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
r("KW_,KE,KN,KS,KW=100,180,55,0,640;kk=640/(80*math.cos(math.radians(28)));KH=round(55*kk)","KW_,KE,KN,KS,KW=-20,50,55.5,29.2,1000;kk=1000/(70*math.cos(math.radians(42)));KH=round(26.3*kk)")
r("{'wx':37,'wp':28}","{'wx':37,'wp':42}")
# 크림반도는 우크라이나로, 북키프로스는 키프로스로 그린다(make-map.py 의 세계 지도와 같게)
r("for i,c in enumerate(J('c10m.json')):\n        a=","for i,c in enumerate(fix(J('c10m.json'))):\n        a=")
r("def wx_labels(px):","""def fix(C):
    by={c['n']:c for c in C};box=lambda p:np.array(p[0]);k=[]
    for p in by['Russia']['p']:
        a=box(p)
        if 32<a[:,0].min()and a[:,0].max()<37 and 44<a[:,1].min()and a[:,1].max()<46.5:k.append(p)
    assert k;big=max(k,key=lambda p:len(p[0]));by['Russia']['p'].remove(big);by['Ukraine']['p'].append(big)
    for n in('N. Cyprus','Cyprus U.N. Buffer Zone','Dhekelia','Akrotiri'):
        if n in by:by['Cyprus']['p']+=by[n]['p'];C.remove(by[n])
    return C
def wx_labels(px):""")
r("px=1800 if wx","px=2160 if wx")
r("'game-map' if NAME=='wx' else 'map-'+NAME","'winds-med'")
r("P['T']=17","P['T']=26")
sys.argv=[src,sys.argv[1],'wp',sys.argv[2]];__file__=src
exec(compile(s,src,'exec'),{'__name__':'__main__','__file__':src})
