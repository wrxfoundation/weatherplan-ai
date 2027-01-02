# 여러 게임이 함께 쓰는 조각 연장: make-arcade-glide3d.py 가 B 와 빛깔을 만든 뒤 불러 쓴다
# 돌려 깎기(turn) · 단면 잇기(sect) · 둥근 상자(rbox) · 사람 · 고양이 · 양 · 돌 · 나무 · 돛단배 · 버스 · 집. 바깥 모델은 쓰지 않는다
def ease(a,b,x):x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)
def crv(P,k=4): # 점 사이를 매끈하게 채운다
    P=[tuple(p) for p in P];R_=[]
    for i in range(len(P)-1):
        p=[P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]]
        for j in range(k):t=j/k;R_.append(tuple(.5*(2*b_+(c_-a_)*t+(2*a_-5*b_+4*c_-d_)*t*t+(3*b_-a_-3*c_+d_)*t**3) for a_,b_,c_,d_ in zip(*p)))
    return R_+[P[-1]]
def sect(b,G,col,flip=False,cap=(True,True),closed=True,N=None):
    # G: 같은 수의 점으로 된 고리들. 차례로 이어 겉을 만든다
    n=len(G[0]);V=[V3_(p) for g in G for p in g];F=[];m=n if closed else n-1
    for j in range(len(G)-1):
        for i in range(m):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    if cap[0]:F.append(tuple(reversed(range(n))))
    if cap[1]:F.append(tuple((len(G)-1)*n+i for i in range(n)))
    if flip:F=[tuple(reversed(f)) for f in F]
    b.add(V,F,[('V',[col(V[k]) for k in f]) for f in F] if callable(col) else col)
V3_=Vector
def turn(b,P,col,n=24,c=(0,0,0),e=(1,1),f=None,M=None,cap=(True,True)):
    # P: [(반지름,높이)] 를 세로축으로 돌린다. f(각,높이) 로 주름을 준다
    c=V3_(c);G=[]
    for r,z in P:
        g=[]
        for i in range(n):a=i/n*TAU;q=f(a,z) if f else 1;p=V3_((math.cos(a)*r*e[0]*q,math.sin(a)*r*e[1]*q,z));g.append((M@p if M else p)+c)
        G.append(g)
    sect(b,G,col,cap=cap)
def rbox(b,c,d,r,col,k=2,M=None,f=None):
    # 모서리가 둥근 상자. f(점) 으로 살짝 부풀리거나 기울인다
    D=[max(0,q/2-r) for q in d];c=V3_(c);V=[];N=[];F=[];n=4*(k+1);A=[(q*math.pi/2+s/k*math.pi/2,q) for q in range(4) for s in range(k+1)];T=[(s/k*math.pi/2,1) for s in range(k+1)]+[(math.pi/2+s/k*math.pi/2,-1) for s in range(k+1)];Q=(M.to_3x3() if M else Matrix().to_3x3())
    for t,g in T:
        for a,q in A:
            u=V3_((math.sin(t)*math.cos(a),math.sin(t)*math.sin(a),math.cos(t)));p=V3_(((1 if q in(0,3) else -1)*D[0],(1 if q<2 else -1)*D[1],g*D[2]))+u*r
            if f:p=V3_(f(p))
            V.append((M@p if M else p)+c);N.append(Q@u)
    for j in range(len(T)-1):
        for i in range(n):F.append((j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n))
    F+=[tuple(i*(k+1) for i in range(4)),tuple(reversed([(len(T)-1)*n+i*(k+1) for i in range(4)]))]
    b.add(V,F,[('V',[col(V[k_]) for k_ in f_]) for f_ in F] if callable(col) else col,N)
def ringP(r,z,n=25,e=(1,1),c=(0,0)):return [(c[0]+math.cos(a)*r*e[0],c[1]+math.sin(a)*r*e[1],z) for a in np.linspace(0,TAU,n)]
def gbox(b,c,d,col,st=.9,bottom=False):
    # 큰 벽: 면을 잘게 나누어 구석 그늘이 구석에만 지게 한다
    for a in range(3):
        u,w=(a+1)%3,(a+2)%3;nu=max(1,round(d[u]/st));nw=max(1,round(d[w]/st))
        for g in(-1,1):
            if a==2 and g<0 and not bottom:continue
            V=[]
            for j in range(nw+1):
                for i in range(nu+1):p=[0,0,0];p[a]=c[a]+g*d[a]/2;p[u]=c[u]+(i/nu-.5)*d[u]*.998;p[w]=c[w]+(j/nw-.5)*d[w]*.998;V.append(tuple(p))
            F=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nw) for i in range(nu)];b.add(V,F if g>0 else [tuple(reversed(f)) for f in F],[('V',[col(V3_(V[k])) for k in f]) for f in F] if callable(col) else col,smooth=False)
def wheel(b,x,y,z,r,w,s=1,hub='d3d9de',nn=24):
    # 바퀴: 무늬 있는 고무와 오목한 쇠 바퀴살. 축은 y, s 쪽이 바깥
    ru=h('2b2c30','rubber');M=Matrix.Rotation(-math.pi/2*s,4,'X');turn(b,[(r*.55,-w/2),(r*.9,-w/2),(r,-w*.36),(r*1.0,w*.36),(r*.9,w/2),(r*.66,w/2),(r*.6,w*.34)],ru,nn,(x,y,z),M=M,f=lambda a,q:1+(.016 if int(a/TAU*nn+.5)%2 and abs(q)<w*.45 else 0),cap=(True,False))
    turn(b,[(r*.6,w*.36),(r*.5,w*.2),(r*.24,w*.24),(r*.2,w*.4),(.001,w*.42)],h(hub,'metal'),nn//2+4,(x,y,z),M=M,cap=(False,False))
    for i in range(5):a=i/5*TAU;p=M@V3_((math.cos(a)*r*.38,math.sin(a)*r*.38,w*.24));b.ball((x+p.x,y+p.y,z+p.z),(r*.07,)*3,h('6a727b','metal'),6,4)

# ── 사람: 앞이 +x, 키 1.9. 머리가 큰 인형 비례. 팔은 따로(어깨 z 1.0)
SKN=h('f8cfa9','skin')
def face(b,c=(0,0,1.47),r=.31,skin=None,mouth='o',eye=1.0,brow='4a3020'):
    sk_=skin or SKN;X,Y,Z=c;bl=h('f2917e','skin')
    def f(u):return 1+.045*ease(.1,.9,u.x)*ease(.2,-.5,u.z)*(1-.4*abs(u.z))+.03*ease(.5,.9,abs(u.y))*ease(.35,-.3,u.z)-.03*ease(.5,1,u.z)
    def col(p):
        q=p-V3_(c);k=0
        for s in(-1,1):k=max(k,math.exp(-((q.y-s*.185)**2/.0042+(q.z+.085)**2/.0026)) if q.x>0 else 0)
        return mixc(sk_,bl,k*.75)
    b.ball(c,(r*.98,r*1.0,r*.99),col,34,24,f)
    on=lambda y,z,o=0:(X+math.sqrt(max(.001,1-(y/(r*1.03))**2-(z/(r*1.0))**2))*r*.985+o,Y+y,Z+z)
    for s in(-1,1):
        e=on(s*.112,.045,-.012);bk=h('1b1411','gloss');b.ball(e,(.03,.043*eye,.06*eye),bk,16,12)
        b.ball((e[0]+.024,e[1]-.013,e[2]+.022),(.01,.014,.017),h('ffffff','glow'),8,6);b.ball((e[0]+.024,e[1]+.014,e[2]-.02),(.007,.008,.009),h('dfe8f5','glow'),6,5)
        b.tube([on(s*.16,.128,.0),on(s*.11,.152,.004),on(s*.062,.14,.006)],[.008,.014,.009],h(brow),6)
        b.ball((X-.02,Y+s*r*1.0,Z-.005),(.045,.035,.065),sk_,12,8);b.ball((X+.0,Y+s*r*1.07,Z-.005),(.025,.015,.038),mixc(sk_,bl,.5),8,6)
    b.ball(on(0,-.035,.004),(.032,.036,.029),mixc(sk_,bl,.3),12,8)
    if mouth=='o':b.ball(on(0,-.122,-.014),(.022,.04,.05),h('5a1f1c'),14,10);b.ball(on(0,-.146,-.006),(.016,.025,.018),h('e8636a','gloss'),10,6)
    elif mouth=='smile':b.tube([on(-.062,-.1,.0),on(-.03,-.122,.002),on(0,-.128,.003),on(.03,-.122,.002),on(.062,-.1,.0)],[.005,.009,.01,.009,.005],h('8c3b30'),6)
def locks(b,hc,c=(0,0,1.47),r=.31,bang=7,part=.25,back=True,m='fur',hat=False,short=False):
    # 머리카락: 머리통을 덮는 껍질에 이마로 쓸어내린 가닥을 얹는다. hat 이면 모자 밑으로만 나온다
    X,Y,Z=c;k=h(hc,m);k2=Col(q*1.3+.004 for q in k);k2.m=k.m
    def f(u):
        fr=ease(.15,.6,u.x);lo=ease(.25,-.05,u.z)*fr+ease(-.3,-.62 if not short else -.45,u.z)*(1-fr);return (1.07+.018*math.sin(math.atan2(u.y,u.x)*13+u.z*3)*ease(.95,.3,abs(u.z)))*(1-.25*lo)
    b.ball((X-.012,Y,Z+.012),(r*.99,r*1.0,r*1.0),lambda p:mixc(k,k2,ease(-.1,.3,p.z-Z+.25*nz(V3_((p.x*3,p.y*9,p.z*3)),1,2))),34,22,f)
    for i in range(bang):
        t=(i/(bang-1)*2-1);y=t*r*.84;x=math.sqrt(max(0,1-(t*.84)**2));end=V3_((X+x*r*1.0+.008,Y+y+(.025 if y>part*r else -.025),Z+r*(.38+.12*abs(t)+.05*(i%2))));mid=V3_((X+x*r*.86,Y+y*.93,Z+r*.66))
        if hat:b.tube(crv([V3_((X+x*r*.8,Y+y*.9,Z+r*.46)),V3_((X+x*r*.93,Y+y*.97,Z+r*.36)),V3_((X+x*r*.995+.006,end.y,Z+r*(.2+.1*abs(t)+.05*(i%2))))],3),[.05,.056,.058,.056,.048,.032,.006],k if i%2 else k2,8)
        else:b.tube(crv([V3_((X+.0,Y+part*r*.7,Z+r*1.02)),V3_((X+x*r*.5,Y+y*.7,Z+r*.93)),mid,end],3),[.03,.045,.056,.064,.068,.07,.066,.056,.036,.006],k if i%2 else k2,8)
    if back:
        n=11;zb=-.19 if not short else -.06
        for i in range(n):a=math.pi*(.53+i/(n-1)*.94);d=V3_((math.cos(a),math.sin(a),0));b.tube(crv([V3_((X,Y,Z))+d*r*.9+V3_((0,0,.1)),V3_((X,Y,Z))+d*r*.95+V3_((0,0,zb*.45)),V3_((X,Y,Z))+d*r*.9+V3_((0,0,zb-.025*(i%2)))],3),[.05,.066,.078,.08,.07,.05,.01],k if i%2 else k2,7)
def scarf(b,c,z=1.16,r=.215,tail='back',m='cloth'):
    k=h(c,m);k2=mixc(k,h('ffffff'),.25)
    for zz,rr,t in((z-.035,r+.02,.062),(z+.035,r,.058)):b.tube([(math.cos(a)*rr*1.0,math.sin(a)*rr*1.06,zz+.012*math.sin(a*3)) for a in np.linspace(0,TAU,29)],t,k,9,cap=False)
    if tail=='none':return
    P=[(-.2,.12,z),(-.36,.17,z-.02),(-.5,.15,z+.03),(-.64,.17,z+.01)] if tail=='back' else [(.21,.1,z-.02),(.3,.14,z-.14),(.335,.15,z-.27),(.33,.16,z-.4)]
    b.ball(P[0],(.07,.075,.075),k,12,8);Q=crv(P,4);W=V3_((0,0,1)) if tail=='back' else V3_((0,1,0));G=[]
    for i,p in enumerate(Q):w=.05+.04*min(1,i/4);o=V3_((0,.022,0)) if tail=='back' else V3_((.022,0,0));p=V3_(p);G.append([p-W*w-o,p+W*w-o,p+W*w+o,p-W*w+o])
    for i in range(0,len(G)-1,2):sect(b,G[i:i+3],k if (i//2)%2 else k2)
    e=V3_(Q[-1]);d=(e-V3_(Q[-3])).normalized()
    for i in range(5):q=e+W*(-.08+.04*i);b.tube([q,q+d*.07],[.014,.01],k2,5)
def person(b,o):
    # o: coat leg shoe scarf 빛깔, hat(b) 머리 위, hc 머리카락, puff 누빔 줄 수, skirt 밑단 너비, front(b) 덧붙일 것
    ct=h(o['coat'],o.get('cm','cloth'));dkc=mixc(ct,h('000000'),.28);lg=h(o['leg'],'cloth');sh=h(o['shoe'],'gloss');so=h('e9e4da' if o['shoe'] not in('f0f0f0','f08aa0') else 'c9c4ba','rubber');pf=o.get('puff',5);sk=o.get('skirt',0)
    for s in(-1,1):
        b.tube([(0,s*.13,.2),(.012,s*.132,.3),(0,s*.13,.4),(0,s*.12,.56)],[.1,.118,.116,.14],lg,14)
        turn(b,[(.1,.05),(.108,.12),(.104,.22),(.118,.245),(.118,.275),(.1,.28)],sh,16,(-.005,s*.135,0));b.ball((.075,s*.14,.085),(.17,.1,.078),sh,18,12,lambda u:1+.1*ease(.2,.9,u.x));b.ball((.07,s*.14,.022),(.178,.106,.03),so,16,6)
    base=crv([(.31+sk,.44),(.345+sk*.7,.52),(.365+sk*.3,.68),(.345,.86),(.285,1.02),(.2,1.14),(.1,1.2)],5)
    def qf(a,z):
        t=(z-.5)/.62;return 1+(.045*abs(math.sin(max(0,min(1,t))*math.pi*pf))**.55-.02 if pf and .48<z<1.13 else 0)+(sk and .05*math.sin(a*9)*ease(.8,.45,z))
    turn(b,[(.001,.47),(.25,.45)]+base,lambda p:mixc(ct,dkc,ease(.5,.44,p.z)),30,(0,0,0),(.9,1.0),qf,cap=(False,True))
    b.tube([(math.cos(a)*(.33+sk)*.9,math.sin(a)*(.33+sk),.455+.006*math.sin(a*6)) for a in np.linspace(0,TAU,29)],.035,dkc if pf else mixc(ct,wh_,.25),8,cap=False)
    def sx(z):return float(np.interp(z,[q[1] for q in base],[q[0] for q in base]))*.9
    zs=np.linspace(.47,1.1,9);b.tube([(sx(z)*1.035+.004,0,z) for z in zs],.013,h('d9dee3','metal') if pf else dkc,6)
    if not pf:
        for z in(.6,.76,.92,1.05):b.ball((sx(z)*1.0+.022,.035,z),(.016,.03,.03),h(o.get('btn','fff6e0'),'gloss'),12,8)
    for s in(-1,1):
        a=s*.72;x,y=sx(.64)*math.cos(a)*1.02,sx(.64)/.9*math.sin(a)*1.02;rbox(b,(x,y,.66),(.05,.17,.05),.02,dkc,2,Matrix.Rotation(a,4,'Z'))
    if o.get('front'):o['front'](b)
    scarf(b,o['scarf'],tail=o.get('tail','back'));face(b,mouth=o.get('mouth','o'),brow=o.get('hc','3a2a20'),skin=o.get('skin'))
    if o.get('hc'):locks(b,o['hc'],bang=o.get('bang',7),part=o.get('part',.3),hat=bool(o.get('hat')) and o.get('cap',1),short=o.get('short',False))
    if o.get('hat'):o['hat'](b)
wh_=h('ffffff')
def pom(b,c,r,col,n=26):
    c=V3_(c);b.ball(c,(r*.8,)*3,col,10,8)
    for i in range(n):z=1-2*(i+.5)/n;a=i*2.4;q=math.sqrt(1-z*z);u=V3_((q*math.cos(a),q*math.sin(a),z));b.ball(c+u*r*.72,(r*.36,)*3,mixc(col,wh_,R()*.25),6,5)
def beanie(b,c,rim,top=None,c0=(-.015,0,1.5),r=.335):
    k=h(c,'cloth');X,Y,Z=c0;rb=lambda a,z:1+.022*math.sin(a*22);turn(b,crv([(r,.09),(r*.99,.17),(r*.86,.27),(r*.52,.35),(.02,.375)],4),k,44,(X,Y,Z),f=rb,cap=(False,True))
    turn(b,[(r*.96,.03),(r*1.06,.045),(r*1.09,.1),(r*1.06,.155),(r*.97,.165)],h(rim,'cloth'),44,(X,Y,Z),f=lambda a,z:1+.02*math.sin(a*22))
    if top:pom(b,(X-.01,Y,Z+.42),.095,h(top,'fur'))
def sleeve(b,col=None,k=3):
    # 어깨(0,0,0)에서 아래로. 누빈 소매와 소맷부리
    c=col or h('ffffff','cloth');P=crv([(.02,.1),(.1,.075),(.125,0),(.122,-.12),(.115,-.24),(.1,-.35)],4)[::-1];turn(b,P,c,18,f=lambda a,z:1+(.07*abs(math.sin((z+.36)/.42*math.pi*k))**.6-.03 if z<.05 else 0));turn(b,[(.085,-.4),(.097,-.395),(.102,-.365),(.097,-.335)],mixc(c,h('000000'),.15),18,f=lambda a,z:1+.03*math.sin(a*12))
def mitt(b,c='e0473a',z=-.46):
    k=h(c,'cloth');b.ball((0,0,z),(.085,.1,.115),k,18,12,lambda u:1+.06*ease(0,-1,u.z));b.ball((.075,0,z+.045),(.035,.04,.075),k,10,8,M=Matrix.Rotation(-.55,4,'Y'));b.tube([(0,0,z+.085),(0,0,z+.12)],.097,mixc(k,wh_,.35),16)

def dab(b,p,u,r,c,w=None,c2=None,n=4):
    # 납작한 꽃잎이나 작은 꽃: 가운데가 솟은 얇은 판. 작은 것이 아주 많을 때 공 대신 쓴다
    p=V3_(p);u=V3_(u).normalized();t=(u.orthogonal() if w is None else V3_(w)).normalized();s=u.cross(t);V=[p+u*r*.28];N=[u]
    for i in range(2*n):a=i*math.pi/n;q=r*(1 if i%2==0 else .55);V.append(p+(t*math.cos(a)+s*math.sin(a))*q);N.append((u*1.2+(t*math.cos(a)+s*math.sin(a))*.5).normalized())
    b.add(V,[(0,1+i,1+(i+1)%(2*n)) for i in range(2*n)],[mixc(c,c2,.5) if c2 and i%2 else c for i in range(2*n)],N)

# ── 짐승
def spots(sd,n=9,lo=.0,hi=.06,fr=1.25):
    o=V3_((sd*3.1,sd*1.7,sd*.9));return lambda p:ease(lo,hi,nz(V3_(p)*fr+o,1,2))
def sheep2(b,wool='f6efdf',skin='2f2a2c',sc=1,n=70):
    w=h(wool,'fur');k=h(skin);b.ball((0,0,.95*sc),(.62*sc,.42*sc,.42*sc),w,18,12)
    for i in range(n):
        z=1-2*(i+.5)/n;a=i*2.39996;q=math.sqrt(1-z*z);u=V3_((q*math.cos(a),q*math.sin(a),z));r=(.15+.05*R())*sc;b.ball((u.x*.62*sc,u.y*.42*sc,(.97+u.z*.4)*sc),(r,r,r*.9),lambda p:mixc(w,h('b9ad98','fur'),ease(.95,.45,p.z/sc)),8,6)
    b.ball((.78*sc,0,1.2*sc),(.25*sc,.17*sc,.19*sc),k,20,14,lambda u:1-.15*ease(.2,1,u.x));b.ball((.94*sc,0,1.14*sc),(.12*sc,.12*sc,.1*sc),mixc(k,wh_,.18),14,10)
    for i in range(7):a=i*2.4;b.ball(((.66+.05*math.cos(a))*sc,math.sin(a)*.1*sc,(1.38+.03*(i%3))*sc),(.1*sc,.1*sc,.085*sc),w,8,6)
    for s in(-1,1):
        b.ball((.68*sc,s*.24*sc,1.22*sc),(.05*sc,.14*sc,.06*sc),k,12,8,M=Matrix.Rotation(-s*.35,4,'X'));b.ball((.93*sc,s*.095*sc,1.27*sc),(.035*sc,.04*sc,.048*sc),wh_,12,8);b.ball((.955*sc,s*.1*sc,1.27*sc),(.02*sc,.024*sc,.032*sc),h('15110f','gloss'),10,8);b.ball((1.045*sc,s*.04*sc,1.16*sc),(.012*sc,.014*sc,.012*sc),h('15110f'),6,4)
        for x in(.34,-.36):b.tube([(x*sc,s*.2*sc,.7*sc),((x+.015)*sc,s*.21*sc,.36*sc),(x*sc,s*.21*sc,.06*sc)],[.085*sc,.06*sc,.055*sc],k,10);b.ball(((x+.02)*sc,s*.21*sc,.045*sc),(.075*sc,.06*sc,.045*sc),h('191516','gloss'),10,6)
def cat2(b,c1='f0974a',c2='c2622a',wt='fff3e0'):
    o=h(c1,'fur');st=h(c2,'fur');w=h(wt,'fur')
    def c(p):
        k=ease(.35,.8,math.sin(p.x*19+1.2*math.sin(p.z*5))) *ease(.3,.45,p.z);return mixc(mixc(o,st,k),w,ease(.3,.2,p.z)*ease(-.3,.25,p.x))
    sect(b,[[(x,math.cos(a)*ry,z+math.sin(a)*rz) for a in np.linspace(0,TAU,23)[:-1]] for x,z,ry,rz in crv([(-.5,.42,.03,.03),(-.46,.4,.15,.16),(-.3,.38,.215,.225),(-.05,.37,.215,.215),(.18,.4,.205,.22),(.33,.5,.15,.18),(.4,.56,.05,.06)],4)],c)
    def hc(p):
        k=ease(.3,.8,abs(math.sin(p.y*26)))*ease(.72,.82,p.z)*ease(.68,.5,p.x);return mixc(mixc(o,st,k),w,ease(.62,.56,p.z)*ease(.5,.56,p.x))
    b.ball((.43,0,.67),(.235,.255,.215),hc,30,20,lambda u:1+.05*ease(.4,.9,abs(u.y))*ease(.3,-.4,u.z))
    for s in(-1,1):
        b.ball((.61,s*.045,.6),(.07,.065,.055),w,12,8);e=h('2a2118','gloss');b.ball((.612,s*.115,.7),(.035,.048,.058),h('7fae4a','gloss'),14,10);b.ball((.634,s*.113,.7),(.018,.026,.046),e,10,8);b.ball((.65,s*.1,.72),(.008,.011,.013),h('ffffff','glow'),6,5)
        sect(b,[[(.40+.03*q+.075*(1-q)*math.cos(a),s*(.155+.035*q)+.075*(1-q)*math.sin(a),.82+.19*q) for a in np.linspace(0,TAU,11)[:-1]] for q in(0,.35,.7,.96)],o);b.ball((.455,s*.165,.87),(.02,.035,.06),h('f0a9a0'),8,6)
        for x,f in((-.27,0),(.2,1)):b.tube(crv([(x-.02,s*.125,.36),(x-.01,s*.135,.2),(x+.01,s*.135,.07)],3),[.11,.1,.085,.075,.068,.064,.062],lambda p=None:o,12) if 0 else b.tube([(x-.02,s*.125,.36),(x-.01,s*.135,.2),(x+.01,s*.135,.07)],[.115,.075,.062],o,12);b.ball((x+.045,s*.135,.045),(.09,.068,.05),w,12,8);[b.tube([(x+.115,s*.135+d,.05),(x+.13,s*.135+d,.03)],.006,st,4) for d in(-.022,.022)]
        for k_ in(0,1,2):b.tube([(.64,s*.07,.6+k_*.012),(.66,s*.22,.59+k_*.03),(.62,s*.36,.56+k_*.055)],.0045,wh_,4)
    b.ball((.675,0,.635),(.018,.028,.02),h('e8707a','gloss'),10,6);b.tube([(.675,-.03,.585),(.685,0,.6),(.675,.03,.585)],.006,h('8c4a3a'),4)
    b.tube(crv([(-.44,0,.44),(-.64,.02,.5),(-.73,.05,.72),(-.66,.07,.95),(-.53,.08,1.0)],4),[.06+.012*math.sin(i*1.9) if i<14 else .05-.012*(i-14) for i in range(17)],o,10);b.ball((-.53,.08,1.0),(.05,.045,.045),w,8,6)

def torso(b,P,col,n=24,k=4):
    # 몸통: [(x,가운데 높이,옆 반지름,위아래 반지름)] 을 앞뒤로 잇는다
    sect(b,[[(x,math.cos(a)*ry,z+math.sin(a)*rz) for a in np.linspace(0,TAU,n+1)[:-1]] for x,z,ry,rz in crv(P,k)],col)
def eye(b,c,r=.1,s=1,lid=None,iris='2b1a12'):
    # 앞이 +x 인 눈: 흰자, 눈동자, 반짝임, 눈꺼풀
    x,y,z=c;b.ball(c,(r*.85,r*.9,r*1.1),h('ffffff','gloss'),14,10);b.ball((x+r*.34,y+s*r*.12,z-r*.02),(r*.62,r*.58,r*.74),h(iris,'gloss'),12,9);b.ball((x+r*.86,y-s*r*.06,z+r*.28),(r*.14,r*.17,r*.2),h('ffffff','glow'),6,5)
    if lid:b.ball((x-r*.06,y,z+r*.1),(r*.96,r*1.02,r*1.14),lid,14,9,lambda u:1 if u.z>.38 else .8)
def horse_leg(b,x,y,top,col,hoof,r=.15,fk=.0):
    b.tube(crv([(x,y*.94,top),(x-.01+fk,y,top*.62),(x+.02,y,top*.36),(x,y,top*.12)],3),[r*1.25,r*1.12,r*.98,r*.84,r*.76,r*.74,r*.72,r*.7,r*.74,r*.78],col,12);turn(b,[(r*.84,top*.14),(r*.9,top*.12),(r*1.02,0),(.001,0)],hoof,12,(x,y,0))

# ── 들판의 것
def rock2(b,sd,d,c=(0,0,0),g=('7f8784','cfcdc0'),moss='7fa845',n=36,m=26,mo=.85):
    st=random.getstate();random.seed(sd*31);D=[V3_((U(-1,1),U(-1,1),U(-.2,1))).normalized() for _ in range(13)];H=[U(.72,.95) for _ in D];random.setstate(st);o=V3_((sd*7.1,sd*3.3,0));A,B_=h(g[0],'stone'),h(g[1],'stone');ms=h(moss,'leaf') if moss else None;c=V3_(c)
    def f(u):
        q=min([1.02]+[hh/max(.001,u.dot(k)) for k,hh in zip(D,H) if u.dot(k)>.05]);return q*(1+.05*nz(u*3+o,1,4))
    def col(p):
        q=p-c;t=min(1,max(0,.35+q.z/d[2]*.35+.5*nz(q*2.2/d[0]+o,1,4)));k=ease(.1,.45,q.z/d[2]-.62+.55*nz(q*1.5/d[0]+o,1,3))*mo if moss else 0;r=mixc(mixc(A,B_,t),ms,k) if moss else mixc(A,B_,t);r.m=MID['leaf'] if k>.5 else MID['stone'];return r
    b.ball(c,d,col,n,m,f)
def broad2(b,L,cols,bark='74543a',H=.95,leaf=.13,dens=1.0,tr=.17):
    # 잎 나무: 굽은 줄기와 가지 끝마다 잎 뭉치
    k=h(bark,'woodz');b.tube(crv([(0,0,-.08),(.03,.0,H*.3),(-.02,.03,H*.65),(.02,0,H*1.05)],3),[tr*1.25,tr*.95,tr*.8,tr*.74,tr*.68,tr*.62,tr*.58,tr*.54,tr*.5,tr*.42],k,11)
    for i in range(5):a=i*1.257+.5;b.tube([(math.cos(a)*tr*.5,math.sin(a)*tr*.5,.12),(math.cos(a)*tr*1.3,math.sin(a)*tr*1.3,.03),(math.cos(a)*tr*2.0,math.sin(a)*tr*2.0,-.05)],[tr*.5,tr*.34,tr*.08],k,7)
    C=(h(cols[0],'leaf'),h(cols[1],'leaf'))
    for x,y,z,r in L:
        b.tube([(0,0,H*.72),(x*.45,y*.45,z*.72+H*.1),(x*.85,y*.85,z)],[tr*.42,tr*.28,tr*.12],k,6,cap=False);c=C[0];dc=Col(q*.55 for q in c);dc.m=c.m;b.ball((x,y,z),(r*.84,r*.84,r*.76),dc,12,8)
        leaves(b,(x,y,z),r,int(640*r*r*dens),C,leaf,.92,.5)
def fir2(b,R0=1.05,H=3.3,N=7,snow=1,cols=('2f6f4a','4f9a5f')):
    # 바늘잎 나무: 가지 층마다 늘어진 끝과 그 위에 얹힌 눈
    b.tube([(0,0,-.05),(0,0,.25),(0,0,.8)],[.2,.15,.12],h('6f4a32','woodz'),10);c0,c1=h(cols[0],'leaf'),h(cols[1],'leaf');sn_=h('f6fbff','snow')
    for j in range(N):
        t=j/N;z=.55+t*(H-.95);r=R0*(1-t)**.82+.14;L=max(6,int(11-5*t));n=L*4;th=(H/N)*1.35;G=[];o=j*.8
        for q,dz in((1.0,-.17),(1.02,-.13),(.84,.0),(.6,.13),(.34,.24),(.1,.33),(.015,.36)):
            g=[]
            for i in range(n):
                a=i/n*TAU+o;lb=abs(math.sin(a*L/2+j))**.7;k=1-.3*(1-lb)*ease(.15,1,q)+.03*nz(V3_((math.cos(a)*3,math.sin(a)*3,j)),1,2);g.append((math.cos(a)*r*q*k,math.sin(a)*r*q*k,z+(dz*lb-.03*(1-lb)*q)*(r*.9+.1)+th*.55*(1-q)))
            G.append(g)
        def col(p):
            a=math.atan2(p.y,p.x)-o;q=math.hypot(p.x,p.y)/r;lb=abs(math.sin(a*L/2+j))**.7;g=mixc(c0,c1,ease(.2,1,q)*lb);k=snow*ease(.3,.62,lb*.75+.3*nz(V3_(p)*4,1,2)+.1)*ease(1.02,.86,q);w=mixc(g,sn_,k);w.m=MID['snow'] if k>.5 else MID['leaf'];return w
        sect(b,G,col,cap=(False,True));b.add([V3_(p) for p in G[0]]+[V3_((0,0,z+.12))],[((i+1)%n,i,n) for i in range(n)],Col(x*.4 for x in c0))

# ── 배: 단면을 이어 만든 선체. 앞이 +x, 물에 잠기는 선이 z=0
def hull(b,L,W,D,top,bot,deck,stripe=None,n=20,rise=.35,draft=.35):
    # L 길이, W 너비, D 옆 높이. 뱃머리는 뾰족하고 들리며 가운데 난간선이 처진다
    G=[];DK=[];RL=[]
    for i in range(n+1):
        t=i/n;x=-L/2+L*t;w=W/2*(ease(-.35,.45,t)*(1-ease(.45,1.02,t)**1.6)+.0)+.004;sh=D*(1+rise*ease(.45,1,t)**1.5+.12*ease(.3,0,t));kd=-draft*(1-ease(.72,1,t)**2)*(1-.55*ease(.2,0,t));xs=x+.0;fl=1-.25*ease(.6,1,t);P=[]
        for s in(-1,1):
            for q in(range(7) if s<0 else range(6,-1,-1)):
                u=q/6;zz=sh+(kd-sh)*u;k=1 if u<.35 else math.sqrt(max(0,1-((u-.35)/.65)**2.2));P.append((xs+.16*L*ease(.7,1,t)*(1-u)*.55-.02*L*(1-t)*0,s*w*(fl*k+(1-fl)*k*k),zz))
        G.append(P);DK.append([(P[0][0]-.0,-w*.93,sh-D*.16),(P[0][0],w*.93,sh-D*.16)]);RL.append((P[0],P[-1]))
    def col(p):return bot if p.z<D*.1 else (stripe if stripe and D*.1<=p.z<D*.26 else top)
    F=[]
    sect(b,G,lambda p:bot if p.z<.02 else (stripe if stripe and p.z<D*.2 else top),flip=False,cap=(True,True),closed=False)
    V=[V3_(p) for q in DK for p in q];b.add(V,[(i*2,i*2+2,i*2+3,i*2+1) for i in range(n)],deck)
    for k in(0,1):b.tube([(r_[k][0],r_[k][1]*.985,r_[k][2]+.0) for r_ in RL],W*.022+.004,stripe or top,6)
    return lambda t:RL[int(t*n)][0]
def sailboat(b,L=3.4,c='f7f5ee',bot='c9402f',sail=('fffaf0','e5432f'),H=4.0):
    u=L/3.4;top=h(c,'gloss');hull(b,L,1.15*u,.5*u,top,h(bot,'gloss'),h('c9965c','wood'),h('24476e','gloss'),22)
    rbox(b,(-.05*u,0,.56*u),(1.15*u,.62*u,.34*u),.1*u,h('fbfaf5','gloss'),3,f=lambda p:(p.x-.25*max(0,p.z)*(1 if p.x>0 else -.3),p.y*(1-.25*max(0,p.z)/u),p.z))
    for s in(-1,1):
        for x in(-.32,.02,.33):b.ball((x*u,s*.29*u,.6*u),(.09*u,.02*u,.055*u),h('27455c','glass'),12,8)
    al=h('e3e8ec','metal');mx_=.42*u;b.tube([(mx_,0,.4*u),(mx_-.02*u,0,H*u)],[.04*u,.024*u],al,8);b.tube([(mx_,0,.98*u),(-1.45*u,0,.94*u)],.028*u,al,7)
    def sailp(A,B_,C_,bel,col,n=9,m=12,bat=True):
        # A 아래 앞, B_ 아래 뒤, C_ 꼭대기. 바람에 배가 부른다
        A,B_,C_=map(V3_,(A,B_,C_));G=[]
        for j in range(m+1):
            t=j/m;l=A.lerp(C_,t);r_=B_.lerp(C_,t)+V3_((-.1*u*math.sin(math.pi*t)*(1 if bat else -.6),0,0));G.append([l.lerp(r_,i/n)+V3_((0,bel*math.sin(math.pi*min(1,(i/n)**.8))*(1-t)**.5*math.sin(math.pi*min(1,t*.8+.2)),0)) for i in range(n+1)])
        V=[p for g in G for p in g];F=[];C=[]
        for j in range(m):
            for i in range(n):
                f=(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i);k=mixc(col,h('9aa4ad','cloth'),.18 if j%3==0 else 0);F.append(f);C.append(k)
        b.add(V,F,C);b.add(V,[tuple(reversed(f)) for f in F],C) # 앞뒤를 따로 둔다: 한 꼭짓점을 함께 쓰면 결이 뭉개져 한쪽이 사라진다
    sailp((mx_-.05*u,0,1.05*u),(-1.38*u,0,1.02*u),(mx_-.05*u,0,(H-.12)*u),.26*u,h(sail[0],'cloth'));sailp((1.72*u,0,.72*u),(mx_+.12*u,0,.95*u),(mx_+.02*u,0,(H-.5)*u),.24*u,h(sail[1],'cloth'),bat=False)
    for p in((1.78*u,0,.66*u),(-1.62*u,0,.55*u),(mx_-.05*u,.5*u,.5*u),(mx_-.05*u,-.5*u,.5*u)):b.tube([(mx_-.02*u,0,(H-.1)*u),p],.007*u,h('5a626c'),4)
    b.add([(mx_-.02*u,0,H*u),(mx_-.02*u,0,(H+.22)*u),(mx_-.42*u,.05*u,(H+.13)*u)],[(0,1,2),(2,1,0)],h(sail[1],'cloth'));b.tube([(mx_-.02*u,0,H*u),(mx_-.02*u,0,(H+.24)*u)],.012*u,al,5)
    b.tube(ringP(.16*u,0,17),.0,wh_,4) if 0 else None;b.tube([(-.62*u+0,math.cos(a)*.12*u,.62*u+math.sin(a)*.12*u) for a in np.linspace(0,TAU,17)],.035*u,h('f2622a','gloss'),7,cap=False)

# ── 탈것과 집
def bus2(b,L=7.6,W=2.3,c='e2452f',z0=.42,top=2.78,door=None,sn_=None,gl='33566b',route=None):
    # 앞이 +x. door=(x 가운데, 너비) 자리는 +y 쪽에 창을 두지 않는다
    bd=h(c,'gloss');cr_=h('fff4dc','gloss');G=h(gl,'glass');H=top-z0;dk_=h('2b2f36','rubber')
    def bf(p):q=p.z/H;return(p.x-(.16*ease(.0,.5,q) if p.x>0 else -.05*ease(.1,.5,q)),p.y*(1-.07*ease(.1,.5,q)),p.z)
    def bc(p):z=p.z;return dk_ if z<z0+.1 else cr_ if z>z0+H*.83 or z0+H*.3<z<z0+H*.355 else bd
    G_=[]
    rbox(b,(0,0,z0+H*.14),(L*.992,W*.985,H*.28),.1,bd,3);rbox(b,(0,0,z0+H*.5),(L,W,H*.52),.16,bd,3,f=lambda p:(p.x-(.13*ease(-.1,.6,p.z) if p.x>0 else 0),p.y*(1-.03*ease(0,.6,p.z)),p.z));rbox(b,(-.05,0,z0+H*.86),(L*.965,W*.95,H*.28),.24,cr_,4);rbox(b,(0,0,z0+.06),(L*.97,W*.95,.16),.05,dk_,2)
    rbox(b,(0,0,z0+H*.335),(L*1.004,W*1.008,.07),.03,cr_,2)
    nw=6
    for s in(-1,1):
        for i in range(nw):
            x=-L*.395+i*L*.149
            if door and s==1 and abs(x-door[0])<door[1]/2+.35:continue
            rbox(b,(x,s*(W/2-.01),z0+H*.61),(L*.128,.05,H*.34),.022,h('22282f','rubber'),2);rbox(b,(x,s*(W/2+.004),z0+H*.61),(L*.116,.05,H*.3),.02,G,2);b.box((x,s*(W/2+.032),z0+H*.655),(L*.116,.006,.014),h('cfd6dc','metal'),bev=0)
        for x in(-L*.33,L*.34):
            turn(b,[(.56,-.02),(.56,.03),(.5,.04)],h('1d2025','rubber'),26,(x,s*(W/2-.0),.45),M=Matrix.Rotation(-math.pi/2*s,4,'X'));wheel(b,x,s*(W/2-.08),.44,.43,.26,s)
        fx=L/2-.0;b.ball((fx-.03,s*W*.36,z0+H*.16),(.07,.17,.13),h('eef3f5','metal'),16,10);b.ball((fx+.0,s*W*.36,z0+H*.16),(.06,.13,.1),h('fff3c4','glow'),14,10);b.ball((fx-.03,s*W*.45,z0+H*.3),(.05,.06,.05),h('ffae3a','glow'),10,6);b.ball((-fx+.02,s*W*.4,z0+H*.2),(.04,.07,.14),h('ff4a3c','glow'),10,8)
        b.tube([(fx-.2,s*(W/2-.05),z0+H*.74),(fx+.12,s*(W/2+.16),z0+H*.74),(fx+.14,s*(W/2+.18),z0+H*.66)],.018,dk_,6);rbox(b,(fx+.14,s*(W/2+.2),z0+H*.55),(.07,.16,.3),.03,dk_,2)
    rbox(b,(L/2-.09,0,z0+H*.6),(.1,W*.86,H*.36),.04,G,3,Matrix.Rotation(-.1,4,'Y'));b.tube([(L/2+.0,-.05,z0+H*.44),(L/2-.02,-.5,z0+H*.6)],.012,dk_,5);b.tube([(L/2+.0,.7,z0+H*.44),(L/2-.02,.25,z0+H*.6)],.012,dk_,5)
    rbox(b,(-L/2+.02,0,z0+H*.63),(.08,W*.74,H*.28),.03,h('22282f','rubber'),2);rbox(b,(-L/2+.0,0,z0+H*.63),(.08,W*.7,H*.25),.03,G,2);rbox(b,(-L/2-.0,0,z0+H*.2),(.04,W*.3,.14),.02,cr_,2)
    rbox(b,(L/2-.19,0,z0+H*.86),(.12,W*.6,.25),.04,h('20242a','gloss'),2);rbox(b,(L/2-.135,0,z0+H*.86),(.04,W*.52,.15),.015,h(route or 'ffc24a','glow'),2)
    rbox(b,(L/2+.02,0,z0+.06),(.16,W*.98,.2),.06,h('c9d0d6','metal'),3);rbox(b,(-L/2-.01,0,z0+.06),(.14,W*.98,.2),.06,h('c9d0d6','metal'),3);[rbox(b,(L/2+.0,0,z0+H*(.14+.045*k)),(.05,W*.42,.03),.01,dk_,1) for k in range(3)]
    if sn_:
        rbox(b,(-.1,0,top+.03),(L*.93,W*.84,.2),.095,sn_,3,f=lambda p:(p.x*(1+.02*nz(p*1.3,1,2)),p.y*(1+.07*nz(p*1.7+V3_((3,0,0)),1,2)),p.z*(1+.3*nz(V3_((p.x,p.y,0))*1.1,1,2))))
def awn(b,x,y,z,w,d,c,n=8):
    for i in range(n):
        y0=y-w/2+w*i/n;y1=y0+w/n;k=h(c,'cloth') if i%2 else h('fffaf0','cloth');sect(b,[[(x,y0,z),(x,y1,z),(x,y1,z-.05),(x,y0,z-.05)],[(x+d,y0,z-d*.45),(x+d,y1,z-d*.45),(x+d,y1,z-d*.45-.04),(x+d,y0,z-d*.45-.04)]],k);b.tube([(x+d-.005,(y0+y1)/2,z-d*.45-.03),(x+d-.005,(y0+y1)/2,z-d*.45-.1)],[w/n*.5,w/n*.3],k,10)
def house2(b,wall,rf,w,d,ht,st=2,kind='home',trim='fff8ea',aw='d8453a',lit=(0,3)):
    # 앞이 +x. 눈 쌓인 지붕, 깊이 들어간 창, 돌 밑단, 고드름
    W_=h(wall);T_=h(trim,'gloss');sn_=h('f6fbff','snow');G=h('3d6178','glass');GL=h('ffd98a','glow');F=d/2;rng=random.Random(int(w*97+ht*31))
    gbox(b,(0,0,ht/2),(d,w,ht),W_,.42);b.box((0,0,.22),(d+.12,w+.12,.44),h('9a948a','brick'),bev=.04);b.box((.0,0,ht-.12),(d+.16,w+.16,.2),T_,bev=.04)
    for s in(-1,1):b.box((F-.02,s*(w/2-.02),ht/2+.15),(.14,.16,ht-.5),T_,bev=.03)
    rh=w*.3;ov=.38
    # 지붕: 마룻대가 길과 나란하다
    for s in(-1,1):
        a=math.atan2(rh,d/2);Ls=math.hypot(d/2+ov,rh*(d/2+ov)/(d/2));cx=s*(d/2+ov)/2;cz=ht+rh-rh*abs(cx)/(d/2);b.box((cx,0,cz+.02),(Ls,w+.6,.12),h(rf,'brick'),(0,s*a,0),bev=.03)
        n,m=16,6;V=[]
        for j in range(m+1):
            for i in range(n+1):
                y=(i/n-.5)*(w+.66);q=j/m;e=min(1,min(i,n-i)/1.5)*min(1,(m-j)/1.0+.0) if j>m-2 or i<2 or i>n-2 else 1;x=s*(d/2+ov+.07)*q;th=(.15+.07*nz(V3_((y*1.1,q*2+s*5,ht)),1,2))*(.25+.75*e);V.append((x,y,ht+rh-rh*abs(x)/(d/2)+.06+th-(.1*(1-e) if j>m-2 else 0)))
        Fc=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(m) for i in range(n)];b.add(V,Fc if s<0 else [tuple(reversed(f)) for f in Fc],sn_)
    for s in(-1,1):b.add([(-d/2,s*w/2,ht),(d/2,s*w/2,ht),(0,s*w/2,ht+rh)],[(0,1,2) if s<0 else (2,1,0)],W_,smooth=False)
    ex=F+ov+.02;ez=ht-rh*ov/(d/2)
    for i in range(int(w/.34)):
        y=-w/2+.1+i*.34+rng.random()*.1;b.ball((ex+.0,y,ez+.1),(.13,.24,.11+.05*rng.random()),sn_,8,5);l=.1+.3*rng.random()**2
        if rng.random()<.75:b.tube([(ex+.03,y+.05,ez+.05),(ex+.03,y+.05,ez-l)],[.03,.003],h('cfe9fb','glass'),4)
    n=max(2,int(w/1.45));mid=n//2
    def win(y,z,wd,hh,lt,sh=None):
        b.box((F+.015,y,z),(.1,wd+.2,hh+.2),T_,bev=0);b.box((F+.05,y,z),(.05,wd,hh),GL if lt else G,bev=0);b.box((F+.085,y,z),(.035,.045,hh),T_,bev=0);b.box((F+.085,y,z+.05),(.035,wd,.045),T_,bev=0);b.box((F+.11,y,z-hh/2-.1),(.24,wd+.3,.07),T_,bev=.02);rbox(b,(F+.12,y,z-hh/2-.03),(.2,wd+.24,.09),.04,sn_,1)
        if sh:
            for s in(-1,1):b.box((F+.05,y+s*(wd/2+.25),z),(.06,.24,hh+.12),h(sh),bev=0);[b.box((F+.085,y+s*(wd/2+.25),z-hh/2+.1+k*hh/5),(.02,.18,.03),mixc(h(sh),h('000000'),.25),bev=0) for k in range(5)]
    fl=(ht-.5)/st
    for s in range(st):
        z=.5+fl*(s+.55)
        for i in range(n):
            y=-w/2+(i+.5)*w/n
            if s==0 and i==mid:
                b.box((F+.03,y,1.13),(.16,1.24,2.26),T_,bev=.03);b.box((F+.09,y,1.08),(.08,.96,2.0),h('8a3f2c' if kind=='home' else '2f5f56','wood'),bev=.02);[b.box((F+.135,y+k*.23,zz),(.025,.3,.62),h('a5523a' if kind=='home' else '3f776c','wood'),bev=.01) for k in(-1,1) for zz in(.62,)];b.box((F+.135,y,1.6),(.025,.7,.52),GL,bev=0);b.ball((F+.17,y+.36,1.05),(.045,.04,.04),h('f2c14a','metal'),10,8);b.box((F+.32,y,.08),(.62,1.4,.16),h('a8a297','stone'),bev=.03)
                b.tube([(F+.17,y+math.cos(a)*.2,1.62+math.sin(a)*.2) for a in np.linspace(0,TAU,19)],.055,h('3f7a4a','leaf'),7,cap=False);b.ball((F+.22,y,1.43),(.04,.07,.05),h('e0362b','gloss'),8,6);b.box((F+.28,y,2.42),(.56,1.5,.1),h(rf,'brick'),(0,.18,0),bev=.02);rbox(b,(F+.28,y,2.53),(.6,1.52,.16),.075,sn_,3,Matrix.Rotation(.18,4,'Y'));continue
            if s==0 and kind=='shop':win(y,1.25,w/n-.42,1.25,True);awn(b,F+.06,y,2.35,w/n-.12,.55,aw);continue
            win(y,z,min(.78,w/n*.5),min(1.0,fl*.56),(i*2+s*3)%4 in lit,aw if kind=='home' else None)
    # 옆벽 창과 박공의 둥근 창
    for sd in(-1,1):
        for s in range(st):
            z=.5+fl*(s+.55)
            for k in(-1,1):
                x=k*d*.24;lt=(s+k+sd)%3==0;b.box((x,sd*(w/2+.015),z),(.95,.1,1.12),T_,bev=0);b.box((x,sd*(w/2+.05),z),(.76,.05,.94),GL if lt else G,bev=0);b.box((x,sd*(w/2+.085),z),(.045,.035,.94),T_,bev=0);b.box((x,sd*(w/2+.085),z+.05),(.76,.035,.045),T_,bev=0);rbox(b,(x,sd*(w/2+.12),z-.5),(1.05,.24,.11),.05,sn_,1)
        M=Matrix.Rotation(-sd*math.pi/2,4,'X');turn(b,[(.3,-.04),(.3,.05),(.23,.06)],T_,20,(0,sd*w/2,ht+rh*.4),M=M,cap=(False,False));turn(b,[(.24,.0),(.24,.03)],G,20,(0,sd*w/2,ht+rh*.4),M=M)
    for i in range(int(w/.42)+1):
        y=-w/2+i*.42;zz=ht-.3-.1*abs(math.sin(i*math.pi/3));b.ball((F+.17,y,zz),(.05,.05,.065),h(('ffd24a','ff6f5a','7fd0ff','8fe07a')[i%4],'glow'),6,4)
    cy=w*.27;b.box((-d*.16,cy,ht+rh*.95),(.5,.5,1.1),h('b0553c','brick'),bev=.03);b.box((-d*.16,cy,ht+rh*.95+.55),(.62,.62,.12),h('8f8a80','stone'),bev=.03);rbox(b,(-d*.16,cy,ht+rh*.95+.66),(.6,.6,.16),.075,sn_,3)

# 구름: 공을 모아 한 살로 녹인 뒤 몽글하게 부풀린다
def cloud(name,balls,vox,amp,fr,tris,flat=None,col=None):
    bpy.ops.object.select_all(action='DESELECT');b=B()
    for x,y,z,r,*k in balls:k=k[0] if k else .9;b.ball((x,y,z),(r,r,r*k),wh,20,14)
    o=b.done(name,False);ALL.remove(o);bpy.context.view_layer.objects.active=o;o.select_set(True)
    for a in list(o.data.color_attributes):o.data.color_attributes.remove(a)
    m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=vox;bpy.ops.object.modifier_apply(modifier='r');me=o.data;me.update()
    N=[v.normal.copy() for v in me.vertices]
    for v,n in zip(me.vertices,N):
        p=v.co*fr;q=1-abs(noise.noise(p))*2;q2=1-abs(noise.noise(p*2.3+V3((5,1,2))))*2;k=max(0,min(1,(v.co.z-(flat if flat is not None else -9))*3)) ;v.co+=n*amp*(q*.65+q2*.3)*k
        if flat is not None and v.co.z<flat:v.co.z=flat+(v.co.z-flat)*.18
    m=o.modifiers.new('s','SMOOTH');m.factor=.5;m.iterations=2;bpy.ops.object.modifier_apply(modifier='s')
    m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,tris/len(me.polygons)/2);bpy.ops.object.modifier_apply(modifier='d');me=o.data
    for p in me.polygons:p.use_smooth=True
    a=me.color_attributes.new('Col','FLOAT_COLOR','CORNER');zs=[v.co.z for v in me.vertices];z0,z1=min(zs),max(zs)
    for l in me.loops:
        v=me.vertices[l.vertex_index];q=(v.co.z-z0)/(z1-z0);c=col(q,v) if col else (q,q,q);a.data[l.index].color=(*c[:3],1)
    me.color_attributes.active_color=a;KEEP.append(o);print(name,len(me.polygons))
