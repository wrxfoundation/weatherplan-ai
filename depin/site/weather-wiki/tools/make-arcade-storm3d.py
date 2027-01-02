# 「하늘이 무너져도」의 3D 조각을 Blender 로 만든다: <bpy 가 있는 파이썬> tools/make-arcade-storm3d.py <작업 폴더>
# 빨간 비옷의 사람과 짐, 바위, 날아다니는 것들. 바깥 모델이나 사진은 쓰지 않았다
import sys,pathlib,re
_o=sys.argv[1];_d=pathlib.Path(__file__).parent;_s=(_d/'make-arcade-roll.py').read_text();_h=_s[:_s.index("@item('cone'")];sys.argv=['x',_o];exec(_h.replace('__file__',repr(str(_d/'x.py'))))
RD=h('dd2f26');RD2=h('b3201b');CR=h('fbf0da');SK=h('f6cba4');BR=h('7d5232');YL=h('ffc531')
ring=lambda r,z,n=33,ry=None:[(math.cos(a)*r,math.sin(a)*(ry or r),z) for a in np.linspace(0,TAU,n)]
def lathe(b,P,col,n=30,f=None):
    V=[];F=[];C=[]
    for r,z in P:
        for i in range(n):a=i/n*TAU;q=f(a,z) if f else 1;V.append((math.cos(a)*r*q,math.sin(a)*r*q,z))
    for j in range(len(P)-1):
        for i in range(n):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i));C.append(col((P[j][1]+P[j+1][1])/2,i/n) if callable(col) else col)
    b.add(V,F,C)
# 사람: 앞이 +x. 몸 · 머리 · 팔 · 다리를 따로 만들어 걸을 때 흔든다
@item('body',.3)
def _(b):
    lathe(b,[(.02,.5),(.44,.5),(.47,.53),(.44,.66),(.37,.9),(.3,1.08),(.2,1.2),(.02,1.22)],lambda z,a:RD2 if z<.53 else RD,32,lambda a,z:1+.035*math.sin(a*7)*max(0,1-(z-.5)*1.6))
    b.tube([(.425,0,.56),(.37,0,.86),(.27,0,1.12)],.018,RD2,6)
    for z,x in((.68,.43),(.83,.385),(.98,.33)):b.ball((x+.015,0,z),(.03,.045,.045),CR,10,6)
    for s in(-1,1):b.box((.34,s*.2,.68),(.05,.17,.14),RD2,(0,-.25,s*.5))
    b.tube([(.1,.34,.72),(.3,.16,.98),(.16,-.16,1.2),(-.16,-.2,1.14),(-.3,.06,.92),(-.1,.36,.74)],.026,h('6e4428'),7);b.box((.02,.46,.66),(.34,.13,.26),h('9a6236'));b.box((.02,.53,.72),(.35,.03,.14),h('7d4c28'));b.box((.02,.55,.68),(.06,.02,.05),YL)
@item('head',.25)
def _(b):
    b.ball((.03,0,.3),(.3,.31,.3),SK,28,20)
    V=[];F=[];n=34;m=14
    for j in range(m+1):
        t=j/m*2.05
        for i in range(n):
            a=i/n*TAU;u=V3((-math.cos(t),math.sin(t)*math.cos(a),math.sin(t)*math.sin(a)));r=.405*(1+.03*math.sin(a*2)*math.sin(t));p=V3((u.x*r-.02,u.y*r,u.z*r*1.04+.31));p.z+=.1*max(0,u.z)**3*(1 if u.x<.3 else .5);p.x-=.07*max(0,u.z)**4;V.append(p)
    F=[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(m) for i in range(n)];b.add(V,F+[tuple(reversed(f)) for f in F],[RD]*len(F)+[h('8f1713')]*len(F))
    b.tube([V[m*n+i%n] for i in range(n+1)],.035,CR,8,cap=False)
    b.ball((.2,0,.53),(.13,.2,.08),h('4a2f20'),16,8)
    for s in(-1,1):b.ball((.305,s*.115,.33),(.03,.04,.056),h('17110f'),10,8);b.ball((.33,s*.1,.352),(.01,.013,.015),wh,6,5);b.ball((.285,s*.18,.235),(.035,.05,.033),h('f3988a'),10,6)
    b.ball((.335,0,.275),(.03,.032,.028),h('eeb08a'),8,6);b.tube([(.315,-.045,.2),(.325,0,.187),(.315,.045,.2)],.012,h('8c3b30'),5);b.tube([(-.34,0,.2),(-.36,0,.0),(-.28,0,-.1)],[.1,.09,.02],RD,10)
@item('arm',.15)
def _(b):b.ball((0,0,0),(.125,.125,.125),RD,14,10);b.tube([(0,0,0),(.02,0,-.2),(.05,0,-.36)],[.12,.115,.13],RD,14);b.tube([(.05,0,-.345),(.055,0,-.385)],.138,CR,14);b.ball((.07,0,-.46),(.095,.085,.1),h('2f6fb0'),12,8);b.ball((.13,0,-.42),(.04,.04,.06),h('2f6fb0'),8,6)
@item('leg',.15)
def _(b):b.tube([(0,0,.02),(0,0,-.3)],[.13,.125],h('2f4560'),12);b.tube([(0,0,-.2),(0,0,-.42)],[.155,.145],YL,16);b.tube([(0,0,-.19),(0,0,-.225)],.165,h('e8a51c'),16);b.ball((.07,0,-.44),(.215,.14,.095),YL,18,10);b.ball((.07,0,-.495),(.225,.15,.03),h('3a3f48'),16,6)
# 짐: 갖고 있으면 정말로 들고 다닌다
@item('umb',.3,False)
def _(b):
    n=8;m=6;V=[];F=[];C=[];c=(h('2f7fd6'),h('57a5ee'))
    for j in range(m+1):
        t=j/m
        for i in range(n*4):a=i/(n*4)*TAU;q=abs(math.sin(a*n/2));r=1.12*math.sin(t*1.25)/math.sin(1.25)*(1-.1*t*t*(q if 1 else 0));V.append((math.cos(a)*r,math.sin(a)*r,.62*math.cos(t*1.35)+.05*q*t))
    N=n*4
    for j in range(m):
        for i in range(N):F.append((j*N+i,(j+1)*N+i,(j+1)*N+(i+1)%N,j*N+(i+1)%N));C.append(c[(i//4)%2])
    b.add(V,F+[tuple(reversed(f)) for f in F],C+[tuple(x*.7 for x in q) for q in C]);b.tube([(0,0,-.75),(0,0,.74)],.022,h('d9dde2'),8);b.tube([(0,0,-.72),(0,0,-.86),(.05,0,-.93),(.12,0,-.9),(.13,0,-.82)],.035,h('a8642f'),8)
@item('kite',.1,False)
def _(b):
    r=h('e2392f');P=[(0,0,.95),(.62,0,.2),(0,0,-.75),(-.62,0,.2)];O=(0,.1,.2)
    for i in range(4):V=[O,P[i],P[(i+1)%4]];b.add(V,[(0,1,2),(2,1,0)],r if i%2 else CR,smooth=False)
    b.tube([P[0],P[2]],.018,BR,5);b.tube([P[1],P[3]],.018,BR,5);T_=[(.12*math.sin(i*1.2),0,-.75-i*.16) for i in range(9)];b.tube(T_,.012,CR,5)
    for i in(2,4,6,8):x,y,z=T_[i];b.add([(x,y,z),(x-.14,y,z+.08),(x-.14,y,z-.08),(x+.14,y,z+.08),(x+.14,y,z-.08)],[(0,1,2),(0,4,3),(2,1,0),(3,4,0)],r if i%4 else YL)
@item('hat',.2)
def _(b):
    y=h('efcf7a');lathe(b,[(.28,.0),(.62,-.05),(.7,-.03),(.69,.0),(.3,.06),(.28,.24),(.2,.31),(.01,.32)],lambda z,a:mixc(y,h('d9ab4e'),.5+.5*math.sin(a*120)*.6),40,lambda a,z:1+.03*math.sin(a*5));b.tube(ring(.3,.1,31),.032,RD,7,cap=False)
@item('pack',.2)
def _(b):
    g=h('8a8a4a');b.ball((-.42,0,.82),(.2,.29,.34),g,20,14);b.box((-.6,0,.72),(.1,.34,.24),h('75753c'));b.ball((-.43,0,1.1),(.2,.28,.1),h('a5602f'),16,8);b.tube([(-.4,-.3,1.2),(-.4,.3,1.2)],.1,h('4f86a8'),14)
# 들판에 있는 것
def rock(nm,sd,sx,sy,sz):
    b=B();g=(h('8b8f8c'),h('d2d0c4'));ms=h('7fa845');o=V3((sd*7.1,sd*3.3,0))
    # 모난 바위: 몇 개의 평면으로 깎는다
    random.seed(sd*31);D=[V3((U(-1,1),U(-1,1),U(-.15,1))).normalized() for _ in range(11)]+[V3((0,0,1))];H=[U(.74,.95) for _ in D]
    def f(u):return min([1.02]+[hh/max(.001,u.dot(d)) for d,hh in zip(D,H) if u.dot(d)>.05])*(1+.05*nz(u*3+o,1,3))
    def col(p):
        t=min(1,max(0,.35+p.z*.35+.35*nz(p*2.2+o,1,3)));return mixc(mixc(*g,t),ms,min(1,max(0,(p.z/sz-.72+.5*nz(p*1.4+o,1,2))*4))*.85)
    b.ball((0,0,.16*sz),(sx,sy,sz),col,34,24,f)
    KEEP.append(b.done(nm,True,.5,.7))
rock('ro0',1,1.02,.95,1.0);rock('ro1',2,1.0,1.02,.82);rock('ro2',5,.95,1.0,1.22);rock('ro3',8,1.05,.92,.95)
# 나무: 반지름 1, 키는 잎 나무 2.1 · 바늘잎 2.5. 내려다보는 자리라 윗면에 빛깔 차이를 많이 둔다
def broad(nm,sd,L,cols,H):
    random.seed(sd);b=B();b.tube([(0,0,-.05),(.02,0,.35),(0,.02,.95)],[.17,.1,.075],h('7a5436'),9)
    for i in range(4):a=i*1.57+.5;b.tube([(math.cos(a)*.08,math.sin(a)*.08,.1),(math.cos(a)*.27,math.sin(a)*.27,-.02)],[.07,.015],h('7a5436'),6)
    for x,y,z,r in L:
        b.ball((x,y,z),(r*.86,r*.86,r*.78),mixc(tuple(q*.7 for q in cols[0]),cols[1],.18),12,8);leaves(b,(x,y,z),r,int(150*r*r/.2),cols,.125,.92,.5)
    KEEP.append(b.done(nm,True,.35,.6))
broad('tr0',3,[(0,0,1.45,.52),(.47,.1,1.2,.42),(-.4,.3,1.22,.43),(-.3,-.42,1.2,.42),(.25,-.5,1.12,.38),(.2,.5,1.18,.4),(.05,0,1.78,.34)],(h('3f8a2c'),h('a6d44c')),2.1)
broad('tr1',5,[(0,0,1.35,.5),(.42,-.25,1.1,.4),(-.45,-.1,1.15,.42),(.1,.46,1.1,.42),(-.15,-.5,1.05,.36),(0,.05,1.75,.4),(.05,0,2.1,.25)],(h('5a9a2e'),h('c9de58')),2.3)
def conif(nm,sd,N,cols,R0,H):
    random.seed(sd);b=B();b.tube([(0,0,-.05),(0,0,.5)],[.15,.1],h('7a5436'),9)
    for j in range(N):
        t=j/N;z=.34+t*(H-.75);r=R0*(1-t)**.8+.1;n=int(11-5*t)*2;c=mixc(cols[0],cols[1],t);o=j*1.1;th=.62*(1-.35*t)
        ou=[(r*(1 if i%2 else .8)*math.cos(i/n*TAU+o),r*(1 if i%2 else .8)*math.sin(i/n*TAU+o),z-(.13 if i%2 else 0)) for i in range(n)];mi=[(x*.55,y*.55,z+th*.42) for x,y,q in ou]
        V=ou+mi+[(0,0,z+th)];F=[];C=[]
        for i in range(n):
            k=(i+1)%n;F+=[(i,k,n+k,n+i),(n+i,n+k,2*n)];C+=[mixc(c,cols[2],.28+.3*R()),mixc(c,cols[0],.25*R())]
        b.add(V,F,C);b.add(ou+[(0,0,z+.16)],[((i+1)%n,i,n) for i in range(n)],tuple(q*.35 for q in c))
    KEEP.append(b.done(nm,True,.4,.55))
conif('tr2',7,5,(h('24703f'),h('5fae4e'),h('b6dc6c')),1.0,2.6);conif('tr3',9,6,(h('1f6a48'),h('4f9f5a'),h('b4dc88')),.88,2.9)
@item('bush',.3)
def _(b):
    for x,y,r in((0,0,.55),(.42,.1,.4),(-.38,.16,.42),(.05,-.36,.4)):leaves(b,(x,y,.38),r,70,(h('3f7f35'),h('86b84a')),.2,.85)
    for i in range(16):a=i*2.4;r=.2+.5*R();b.ball((math.cos(a)*r,math.sin(a)*r,.72-.35*r*r+.08*R()),(.07,.07,.05),YL if i%3 else wh,7,5)
@item('flow',.1,False)
def _(b):
    for i in range(7):
        a=i*2.4;r=.1+.36*R();x,y=math.cos(a)*r,math.sin(a)*r;z=.3+.25*R();b.tube([(x,y,0),(x*1.1,y*1.1,z)],.012,h('5c9a3a'),4);c=[h('ff8fb0'),wh,YL][i%3]
        for k in range(5):q=k/5*TAU;b.ball((x*1.1+math.cos(q)*.06,y*1.1+math.sin(q)*.06,z),(.05,.05,.02),c,6,4)
        b.ball((x*1.1,y*1.1,z+.015),(.035,.035,.025),h('f59a1f'),6,4)
@item('stump',.3)
def _(b):
    b.tube([(0,0,-.1),(0,0,.12),(0,0,.5)],[.5,.36,.33],h('7a5436'),14);b.tube([(0,0,.5),(0,0,.52)],.315,h('e3b77c'),14)
    for q in(.08,.16,.24):b.tube([(math.cos(a)*q,math.sin(a)*q,.522) for a in np.linspace(0,TAU,21)],.012,h('b8854c'),4,cap=False)
    for i in range(4):a=i*1.57+.4;b.tube([(math.cos(a)*.25,math.sin(a)*.25,.14),(math.cos(a)*.75,math.sin(a)*.75,-.03)],[.14,.03],h('7a5436'),8)
    b.add([(-.1,.05,.5),(.12,.1,.5),(.05,.16,.95),(-.05,.0,.8)],[(0,1,2),(2,1,0),(0,2,3),(3,2,0)],h('d8a869'),smooth=False)
@item('fire',.2)
def _(b):
    for i in range(9):a=i/9*TAU;b.ball((math.cos(a)*.62,math.sin(a)*.62,.07),(.17,.14,.13),mixc(h('7d8488'),h('b5b6ae'),R()),9,6,lambda u:1+.15*nz(u*3+V3((i,0,0)),1,2))
    for i in range(4):a=i*.785+.2;c,s=math.cos(a),math.sin(a);b.tube([(-c*.5,-s*.5,.06),(c*.15,s*.15,.34)],[.085,.075],mixc(BR,h('4a2c1a'),R()),9);b.tube([(c*.15,s*.15,.34),(c*.155,s*.155,.35)],.07,h('ffb45a'),9)
@item('rod',.2)
def _(b):
    c=h('d9814a');b.tube([(0,0,0),(0,0,.3)],[.18,.07],h('7d8488'),12);b.tube([(0,0,.2),(0,0,1.9)],.045,c,10);b.tube([(0,0,1.9),(0,0,2.45)],[.05,.004],h('ffd9a8'),10);b.ball((0,0,1.75),(.15,.15,.15),c,16,10);b.tube(ring(.17,1.75,21),.02,h('ffd9a8'),6,cap=False)
@item('lamp',.2)
def _(b):
    k=h('3d4a56');b.tube([(0,0,0),(0,0,.12)],[.22,.14],k,12);b.tube([(0,0,.1),(0,0,2.1),(.1,0,2.35),(.34,0,2.42),(.5,0,2.3)],.05,k,10);b.tube([(.5,0,2.3),(.5,0,2.2)],[.02,.16],k,12);b.tube([(.5,0,1.75),(.5,0,1.7)],[.17,.12],k,12);[b.tube([(.5+math.cos(a)*.15,math.sin(a)*.15,1.74),(.5+math.cos(a)*.15,math.sin(a)*.15,2.2)],.014,k,4) for a in np.linspace(0,TAU,7)[:-1]]
@item('glow',.1,False)
def _(b):b.ball((.5,0,1.97),(.14,.14,.21),h('fff0b8'),14,10)
@item('mound',.6)
def _(b):
    V=[];F=[];C=[];n=40;P=[(3.1,-.1),(2.9,.1),(2.55,.55),(2.3,.95),(2.05,1.16),(1.2,1.24),(0,1.26)];o=V3((3,1,2))
    for r,z in P:
        for i in range(n):a=i/n*TAU;q=1+(.1*nz(V3((math.cos(a)*1.3,math.sin(a)*1.3,z))+o,1,3) if r>.1 else 0);V.append((math.cos(a)*r*q,math.sin(a)*r*q,z))
    for j in range(len(P)-1):
        for i in range(n):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i));C.append(mixc(h('a88458'),h('c9a874'),R()) if j<3 else mixc(h('5f9a3c'),h('8cbf4f'),R()*.7))
    b.add(V,F,C)
    for i in range(7):a=i*.9+.3;b.ball((math.cos(a)*2.55,math.sin(a)*2.55,.42),(.3,.26,.24),mixc(h('8d9490'),h('bcbcb2'),R()),9,7,lambda u:1+.2*nz(u*2+V3((i,2,1)),1,2))
@item('pole',.1)
def _(b):b.tube([(0,0,1.2),(0,0,4.4)],.05,CR,10);b.ball((0,0,4.45),(.1,.1,.1),YL,10,8)
@item('tea',.15)
def _(b):
    c=h('e0473a');lathe(b,[(.02,.03),(.24,.03),(.3,.16),(.34,.45),(.31,.45),(.28,.38),(.02,.38)],lambda z,a:h('7a3f1c') if z>.37 and z<.385 else c,26);b.tube(ring(.325,.45,27),.022,CR,6,cap=False);b.tube([(.3,0,.36),(.47,0,.36),(.5,0,.22),(.4,0,.14),(.28,0,.14)],.035,c,8);b.tube([(0,0,.0),(0,0,.035)],[.38,.44],CR,26);b.tube([(0,0,.375),(0,0,.385)],.285,h('8a4a20'),20)
@item('drop',.1,False)
def _(b):b.ball((0,0,.3),(.26,.26,.3),lambda p:mixc(h('2f9fe0'),h('c8f0ff'),min(1,max(0,(p.z+p.x*.6)*1.1))),20,16,lambda u:1+(.75*max(0,u.z)**4))
# 날아오고 굴러오는 것
@item('plank',.1)
def _(b):b.box((0,0,0),(1.5,.3,.07),h('c48a50'));b.box((.1,.02,.06),(1.2,.05,.02),h('8a5a30'));b.box((.45,0,0),(.12,.5,.09),h('9a6230'))
@item('branch',.1)
def _(b):
    b.tube([(-.75,0,0),(-.1,.05,.05),(.7,-.05,0)],[.09,.07,.03],BR,8);b.tube([(-.1,.05,.05),(.25,.4,.1)],[.05,.015],BR,6);b.tube([(.15,0,.03),(.45,-.35,-.05)],[.045,.012],BR,6)
    for x,y in((.3,.42),(.72,-.05),(.48,-.38),(.5,.15)):leaves(b,(x,y,.04),.22,16,(h('4f8a35'),h('93bf4a')),.15,.8)
@item('bucket',.3)
def _(b):
    c=h('7f93a3');lathe(b,[(.02,-.38),(.3,-.38),(.42,.36),(.45,.38),(.4,.36),(.28,-.33),(.02,-.33)],lambda z,a:c if z>-.34 else h('5f7382'),24);[b.tube(ring(r,z,25),.018,h('a8b8c4'),5,cap=False) for r,z in((.33,-.2),(.4,.2))];b.tube([(math.cos(a)*.43,.1,.36+math.sin(a)*.42) for a in np.linspace(0,math.pi,13)],.018,h('4a5560'),5)
@item('tile',.1)
def _(b):
    c=h('c65a35');n=12;V=[(x,math.cos(a)*.34,math.sin(a)*.2+d) for d in(0,-.06) for x in(-.45,.45) for a in np.linspace(.15,math.pi-.15,n)];F=[(i,i+1,n+i+1,n+i) for i in range(n-1)]+[(2*n+i,3*n+i,3*n+i+1,2*n+i+1) for i in range(n-1)]+[(i+1,i,2*n+i,2*n+i+1) for i in range(n-1)]+[(n+i,n+i+1,3*n+i+1,3*n+i) for i in range(n-1)]+[(0,n,3*n,2*n),(2*n-1,n-1,3*n-1,4*n-1)];b.add(V,F,c)
@item('log',.3)
def _(b):
    b.tube([(0,-1.1,0),(0,0,.02),(0,1.1,0)],[.43,.45,.42],lambda *a:BR if 0 else BR,18) if 0 else b.tube([(0,-1.1,0),(0,0,.02),(0,1.1,0)],[.43,.45,.42],h('8a5c38'),18)
    for s in(-1,1):b.tube([(0,s*1.1,0),(0,s*1.11,0)],.4,h('e3b77c'),18);[b.tube([(math.cos(a)*q,s*1.115,math.sin(a)*q) for a in np.linspace(0,TAU,19)],.014,h('b8854c'),4,cap=False) for q in(.12,.24,.34)]
    for i in range(9):a=i*2.4;b.tube([(math.cos(a)*.44,-.9+i*.2,math.sin(a)*.44),(math.cos(a+.05)*.46,-.5+i*.2,math.sin(a+.05)*.46)],.035,h('6b4428'),5)
    b.tube([(.3,.3,.3),(.55,.35,.55)],[.1,.07],h('8a5c38'),8)
@item('weed',.3,False)
def _(b):
    for i in range(34):
        u=V3((U(-1,1),U(-1,1),U(-1,1))).normalized();t=u.orthogonal().normalized();w=u.cross(t);r=U(.38,.5);a0=U(0,6);b.tube([(t*math.cos(a)+w*math.sin(a))*r*(1+.12*math.sin(a*5+i)) for a in np.linspace(a0,a0+U(2.5,5),9)],.018,mixc(h('a8783c'),h('e0b56a'),R()),4,cap=False)
@item('shard',.1,False)
def _(b):
    for x,y,r,H,t in((0,0,.2,1.15,0),(.2,.1,.13,.75,.3),(-.19,.06,.14,.85,-.28),(.04,-.2,.11,.6,.2)):
        V=[(x+math.cos(a)*r,y+math.sin(a)*r,0) for a in np.linspace(0,TAU,7)[:-1]]+[(x+t*.5+math.cos(a)*r*.8,y+math.sin(a)*r*.8,H*.68) for a in np.linspace(0,TAU,7)[:-1]]+[(x+t*.8,y,H)];F=[];C=[]
        for i in range(6):F+=[(i,(i+1)%6,6+(i+1)%6,6+i),(6+i,6+(i+1)%6,12)];C+=[mixc(h('7fc4ea'),h('dff5ff'),R()),mixc(h('bfe6fa'),wh,R())]
        b.add(V,F,C,smooth=False)
@item('ball',.1,False)
def _(b):b.ball((0,0,0),(1,1,1),wh,16,11,lambda u:1+.09*nz(u*2.6,1,3))
exec(_s[_s.index("bpy.ops.object.select_all(action='DESELECT')\nfor o in KEEP"):])
