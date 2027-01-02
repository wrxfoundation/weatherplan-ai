# 「번개 토스트」의 3D 조각을 Blender 로 만든다: <bpy 가 있는 파이썬> tools/make-arcade-toast.py <작업 폴더>
# 연장은 make-arcade-roll.py 의 앞부분을 그대로 쓴다. 바깥 모델이나 사진은 쓰지 않았다
import sys,pathlib
_o=sys.argv[1];_s=(pathlib.Path(__file__).parent/'make-arcade-roll.py').read_text();_h=_s[:_s.index("@item('cone'")];sys.argv=['x',_o];exec(_h.replace('__file__',repr(str(pathlib.Path(__file__).parent/'x.py'))))
cr=h('fbe9c6','bake');ct=h('dca25a','bake')
def slab(b,P,z0,z1,top,side,rim=.08,dome=.02,wob=.012):
    # 모서리가 둥근 판: P 는 둘레 점. 윗면은 조금 부풀고 울퉁불퉁하다
    n=len(P);m_=(z0+z1)/2;rings=[(1-rim,z0),(1-rim*.25,z0+rim*.35),(1.005,z0+rim*1.1),(1.0,m_),(1.005,z1-rim*1.1),(1-rim*.25,z1-rim*.3),(1-rim,z1),(1-rim*1.7,z1-.004),(1-rim*3,z1+dome*.3),(.55,z1+dome*.8),(.25,z1+dome)];V=[];F=[];C=[]
    for k,(r,z) in enumerate(rings):
        for x,y in P:V.append((x*r,y*r,z+(wob*nz(V3((x*r*3,y*r*3,1)),1,3) if k>7 else 0)))
    for j in range(len(rings)-1):
        for i in range(n):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i));C.append(side if j<7 else top)
    V+=[(0,0,z0),(0,0,z1+dome)];m=len(rings)
    for i in range(n):F.append((m*n,(i+1)%n,i));C.append(side);F.append((m*n+1,(m-1)*n+i,(m-1)*n+(i+1)%n));C.append(top)
    b.add(V,F,C)
def breadP(s=1,n=56):
    L=[]
    for i in range(n):
        a=i/n*TAU;c,q=math.cos(a),math.sin(a);e=5;r=(abs(c)**e+abs(q)**e)**(-1/e);x,y=c*r*.82,q*r*.78
        if y>.2:x*=1+.16*min(1,(y-.2)/.25);y+=.07*math.cos(x*3.2)
        L.append((x*s,y*s))
    return L
@item('bread',.2)
def _(b):slab(b,breadP(),0,.27,cr,ct,.06)
@item('marsh',.25)
def _(b):
    w=h('fff6ec','snow');Q=Matrix.Rotation(math.pi/2,4,'Y')
    for z in(-.5,0,.5):turn(b,[(.001,-.2),(.2,-.2),(.265,-.17),(.29,-.1),(.285,0),(.292,.1),(.268,.17),(.2,.2),(.001,.195)],w,26,(z,0,.3),M=Q,f=lambda a,q,z=z:1+.025*nz(V3((math.cos(a)*1.4+z*5,math.sin(a)*1.4,q*3)),1,2))
    b.tube([(-1.25,0,.3),(.95,0,.3)],.028,h('c9965a','wood'),8)
@item('croissant',.25)
def _(b):
    # 감긴 겹: 마디마다 도톰한 앞단이 다음 마디를 덮는다
    N=9;c1=h('f3cf8c','bake');c2=h('d9994a','bake')
    for i in range(N):
        t=i/(N-1)*2-1;a=t*1.3;r=.36*(1-abs(t)**1.8*.7);x,y=math.sin(a)*.74,-math.cos(a)*.62+.42;s=1 if t<0 else -1;M=Matrix.Translation((x,y,r*.88+.0))@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(math.pi/2,4,'Y')
        P=[(.001,-.16),(r*.62,-.15),(r*.88,-.1),(r*.98,-.02),(r*1.0,.06),(r*.93,.12),(r*.7,.155),(.001,.16)];P=P if s>0 else [(q,-z) for q,z in P][::-1];turn(b,P,lambda p:mixc(c1,c2,min(1,max(0,.35+nz(V3(p)*6,1,3)*1.1+(p.z-.3)*.7))),22,M=M,e=(.94,1.0),f=lambda q,z:1+.02*math.sin(q*5+i))
@item('corn',.2)
def _(b):
    b.ball((0,0,.3),(.8,.235,.235),h('f0c040','bake'),18,12)
    for j in range(14):
        for i in range(19):
            a=j/14*TAU+(i%2)*.0;x=-.72+i*.081;k=math.sqrt(max(0,1-(x/.84)**2))*(1-.16*ease(.1,.8,x));b.ball((x,math.cos(a)*.245*k,.3+math.sin(a)*.245*k),(.043,.055*k+.01,.05*k+.012),mixc(h('ffd23a','bake'),h('ffe98a'),R()),5,4)
    for i in range(7):
        a=i/7*TAU+.2;d=V3((0,math.cos(a),math.sin(a)));c=mixc(h('8fc04f','leaf'),h('d8e49a'),R());G=[]
        for q in range(7):
            t=q/6;r=.1+.2*math.sin(t*2.2)+.08*t;w=.13*math.sin(math.pi*(t*.86+.1))**.8+.004;p=V3((-.56-.78*t,0,max(.06,.3)))+d*r+V3((0,0,-.1*t));s=d.cross(V3((1,0,0)));G.append([p-s*w,p+d*.02,p+s*w])
        sect(b,G,c,closed=False,cap=(False,False))
    for i in range(14):a=U(0,TAU);b.tube([(.74,math.cos(a)*.05,.3+math.sin(a)*.05),(.92,math.cos(a)*.12,.32+math.sin(a)*.1),(1.0+R()*.08,math.cos(a)*.2,.24+math.sin(a)*.1)],[.01,.008,.003],h('e8c87a','fur'),4)
@item('egg',.2,False)
def _(b):
    P=[(math.cos(i/56*TAU)*(.78+.07*math.sin(i/56*TAU*3)+.05*math.sin(i/56*TAU*5+1)),math.sin(i/56*TAU)*(.68+.07*math.sin(i/56*TAU*4))) for i in range(56)];slab(b,P,.06,.15,h('fffdf6','gloss'),h('fff3dc','gloss'),.05,.03,.02);b.ball((.06,.03,.16),(.27,.27,.19),h('ffab12','gloss'),30,16,lambda u:1+.02*nz(u*2,1,2))
@item('pan',.2)
def _(b):
    k=h('33373e','metal');turn(b,[(.001,0),(.8,0),(.88,.03),(.985,.17),(1.0,.2),(.97,.2),(.86,.06),(.78,.035),(.001,.035)],k,52);sect(b,[[(x,-w,z-.025),(x,w,z-.025),(x,w*.9,z+.025),(x,-w*.9,z+.025)] for x,w,z in((.93,.1,.13),(1.1,.055,.2),(1.3,.05,.25))],k,flip=True);[b.ball((.97,s*.06,.17),(.02,.025,.025),h('c9d0d6','metal'),8,6) for s in(-1,1)]
    b.tube(crv([(1.26,0,.245),(1.5,0,.275),(1.8,0,.29),(1.98,0,.27)],3),[.05,.062,.072,.076,.074,.07,.074,.078,.07,.04],h('7a4a2c','wood'),14);b.tube([(1.93,math.cos(a)*.0+.0,.272) for a in(0,1)],.02,k,6)
@item('potato',.25)
def _(b):
    b.ball((0,0,.32),(.8,.34,.31),lambda p:mixc(h('9a3b54','stone'),h('cf6f86'),min(1,max(0,.45+nz(p*5,1,3)))),44,26,lambda u:1+.13*nz(u*1.6,1,3)+.022*nz(u*9,1,2)-.14*abs(u.x)**4)
    for i in range(9):a=U(-.7,2.2);x=U(-.6,.6);k=math.sqrt(1-(x/.82)**2);p=V3((x,math.cos(a)*.33*k,.32+math.sin(a)*.3*k));b.ball(p,(.045,.012,.012),h('7a2a40'),6,4)
    b.tube([(.6,0,.33),(.72,0,.34),(.84,.02,.36),(.93,.05,.33)],[.1,.05,.02,.006],h('a8475a','wood'),7)
@item('pizza',.2,False)
def _(b):
    P=[(.9,0),(.5,-.24),(.1,-.44),(-.3,-.58),(-.5,-.6),(-.62,-.42),(-.68,-.2),(-.7,0),(-.68,.2),(-.62,.42),(-.5,.6),(-.3,.58),(.1,.44),(.5,.24)];Q=[]
    for i in range(len(P)):
        a,c=P[i],P[(i+1)%len(P)];Q+=[a,((a[0]+c[0])/2,(a[1]+c[1])/2)]
    slab(b,Q,0,.12,h('ffcf52','gloss'),h('e8b968','bake'),.035,.02,.03);b.tube(crv([(-.46,-.68,.12),(-.6,-.52,.15),(-.72,-.26,.15),(-.75,0,.16),(-.72,.26,.15),(-.6,.52,.15),(-.46,.68,.12)],3),[.07+.045*math.sin(math.pi*min(1,(i+1)/5) *.5)+.012*math.sin(i*2.3) for i in range(19)],h('e6b066','bake'),14)
    for x,y,l in((.62,-.02,.06),(.35,.3,.05),(.2,-.39,.07)):b.ball((x,y,.08),(.07,.05,l),h('ffcf52','gloss'),10,7)
    for x,y in((.34,.02),(-.06,.25),(-.1,-.25),(-.44,-.02)):turn(b,[(.14,0),(.155,.025),(.145,.05),(.12,.045),(.001,.035)],lambda p:mixc(h('d1402a','gloss'),h('f07a50'),ease(.2,.5,nz(p*9,1,2)+.2)),20,(x,y,.13))
    for x,y,a in((.1,-.05,.3),(-.3,.36,1.6),(-.36,-.33,2.6),(.56,.0,.9),(.12,.2,2)):b.ball((x,y,.165),(.075,.04,.018),h('3f8f3a','leaf'),10,6,M=Matrix.Rotation(a,4,'Z'))
@item('fish',.25)
def _(b):
    def c(p):return mixc(mixc(h('eef4f6','metal'),h('4f83ad','metal'),ease(.26,.42,p.z)),h('33618a','metal'),ease(.3,.6,math.sin(p.x*26+p.z*14)*.5+.2)*ease(.33,.4,p.z))
    sect(b,[[(x,math.cos(a)*w,z+math.sin(a)*hh) for a in np.linspace(0,TAU,25)[:-1]] for x,z,w,hh in crv([(.76,.25,.01,.015),(.68,.25,.07,.1),(.48,.265,.125,.19),(.15,.27,.15,.245),(-.25,.27,.115,.2),(-.55,.275,.05,.1),(-.68,.28,.03,.065)],4)],c,flip=True)
    f=h('5f8fb5','gloss')
    def fin(L):sect(b,[[V3(p)+V3((0,-.012,0)) for p in L],[V3(p)+V3((0,.012,0)) for p in L]],f)
    fin([(-.62,0,.28),(-.78,0,.44),(-1.04,0,.56),(-.94,0,.29),(-1.04,0,.0),(-.78,0,.13)]);fin([(.22,0,.49),(.05,0,.66),(-.14,0,.62),(-.24,0,.44)]);fin([(-.1,0,.06),(-.2,0,-.02),(-.32,0,.03),(-.3,0,.13)])
    for s in(-1,1):b.ball((.53,s*.11,.315),(.05,.025,.05),wh,12,9);b.ball((.535,s*.13,.315),(.027,.012,.03),h('15110f','gloss'),10,7);b.tube(crv([(.4,s*.122,.4),(.34,s*.142,.28),(.38,s*.12,.14)],3),.008,f,5);b.ball((.16,s*.155,.2),(.1,.02,.05),f,10,6,M=Matrix.Rotation(.5,4,'Y'))
@item('cone',.2)
def _(b):
    w=h('e0a95c','bake');turn(b,[(.03,0),(.05,.0),(.345,.94),(.36,.97),(.33,.98)],w,28);k=h('b5752e','bake')
    for i in range(9):
        a=i/9*TAU
        for s in(-1,1):b.tube([(math.cos(a+s*t*1.1)*(.052+.3*t),math.sin(a+s*t*1.1)*(.052+.3*t),.02+.93*t) for t in(0,.25,.5,.75,1)],.012,k,4)
    for i,(z,r,c) in enumerate(((1.1,.4,'f59ab4'),(1.52,.34,'fff0d2'),(1.86,.25,'9fdcc2'))):
        k=h(c,'snow');b.ball((0,0,z),(r,r,r*.86),k,28,18,lambda u:1+.05*nz(u*4+V3((i,0,0)),1,3));[b.ball((math.cos(a)*r*.86,math.sin(a)*r*.86,z-r*.56),(r*.24,r*.24,r*(.2+.12*(q%2))),k,9,6) for q,a in enumerate(np.linspace(0,TAU,11)[:-1])]
    b.ball((0,0,2.13),(.1,.1,.095),h('e0362b','gloss'),16,10);b.tube([(0,0,2.2),(.04,0,2.32),(.12,0,2.38)],.01,h('5d9a3e'),5);[b.ball((math.cos(i*2.4)*.3,math.sin(i*2.4)*.3,1.3+.03*(i%3)),(.03,.012,.012),h(['ffd23f','4fb0e0','ef4a3c'][i%3],'gloss'),5,4,M=Matrix.Rotation(i,4,'Z')) for i in range(8)]
@item('balloon',.2,False)
def _(b):
    b.ball((0,0,1.5),(.55,.55,.66),h('ef4a3c','gloss'),34,24,lambda u:1-.16*max(0,-u.z)**3);turn(b,[(.02,.9),(.035,.86),(.085,.8),(.06,.795),(.001,.82)],h('c93226','gloss'),14);b.tube(crv([(0,0,.82),(.05,0,.55),(-.04,0,.3),(0,0,.1)],4),.01,h('f5f5f5'),5);turn(b,[(.22,0),(.22,.04),(.17,.1),(.05,.14),(.001,.14)],h('5a626d','metal'),18)
@item('rocket',.2)
def _(b):
    r=h('d8352a','gloss');turn(b,[(.001,.48),(.17,.48),(.205,.52),(.205,1.48),(.19,1.5)],r,24);turn(b,[(.27,1.46),(.28,1.49),(.02,1.98),(.001,2.0)],h('ffd23f','gloss'),24);[turn(b,[(.206,z),(.212,z+.01),(.212,z+.09),(.206,z+.1)],h('fff6e6','gloss'),24,cap=(False,False)) for z in(.65,.95,1.25)];b.tube([(.215,0,-.02),(.215,0,1.15)],.022,h('c9965a','wood'),7);b.tube(crv([(0,0,.5),(-.05,0,.36),(.04,0,.24),(.0,0,.16)],3),.016,h('f0e6d0','cloth'),5);rbox(b,(0,0,.03),(.62,.52,.07),.02,h('8a5a34','wood'),2)
    for i in range(5):a=i/5*TAU;b.ball((math.cos(a)*.21,math.sin(a)*.21,1.1+.0),(.035,.035,.035),h('ffd23f','gloss'),5,4)
@item('ice',.15)
def _(b):
    c=h('c9ecfc','glass');rbox(b,(0,0,.06),(.95,.72,.12),.03,h('8a5a34','wood'),2);b.tube(crv([(.05,0,.12),(-.02,0,.35),(-.08,0,.62),(.02,0,.9),(.2,0,1.15),(.34,0,1.36),(.5,0,1.5)],2),[.3,.3,.3,.36,.4,.36,.27,.2,.16,.14,.13,.12,.12],c,14);b.ball((.58,0,1.53),(.17,.125,.13),c,14,10);b.tube([(.7,0,1.52),(.84,0,1.49),(.98,0,1.43)],[.075,.05,.008],h('ffe9b0','glass'),8)
    for s in(-1,1):sect(b,[[V3((-.05-.55*t-.18*q*t,s*(.28+.42*t),.72+.62*t**.8-q*(.42-.1*t)))+V3((0,s*o,0)) for q in(0,.33,.66,1)]+[V3((-.05-.55*t-.18*q*t,s*(.28+.42*t),.72+.62*t**.8-q*(.42-.1*t)))+V3((0,s*(o+.05),0)) for q in(1,.66,.33,0)] for t,o in((0,0),(.25,.03),(.5,.04),(.75,.03),(1,0))],c,flip=s<0);b.ball((.66,s*.1,1.57),(.02,.015,.02),h('20405a'),6,5)
    for a in(-.5,0,.5):b.tube([(-.3,a*.2,.6),(-.55,a*.5,.52),(-.72,a*.7,.58)],[.1,.07,.01],c,7)
@item('plate',.2,False)
def _(b):
    w=h('fdfdfb','gloss');turn(b,[(.001,0),(.5,0),(.56,.02),(.58,.045),(.95,.12),(1.05,.15),(1.06,.165),(1.03,.17),(.9,.14),(.6,.075),(.001,.07)],w,56);b.tube(ringP(1.0,.167,57),.014,h('3f7fb0','gloss'),6,cap=False);b.tube(ringP(.88,.14,57),.008,h('3f7fb0','gloss'),5,cap=False)
@item('rod',.3)
def _(b):
    c=h('c9762f','metal');turn(b,[(.3,0),(.3,.06),(.1,.14),(.065,.3),(.055,1.95),(.08,1.97)],c,18);b.ball((0,0,2.06),(.15,.15,.15),h('ffc65a','metal'),20,14);b.tube([(0,0,2.15),(0,0,2.64)],[.05,.005],c,10);[turn(b,[(.06,-.06),(.17,-.04),(.18,0),(.17,.04),(.06,.06)],h('f6f2ea','gloss'),22,(0,0,z)) for z in(.5,.7,.9)]
@item('link',.15)
def _(b):
    # 컨베이어 발판: 무늬 난 쇠판 둘레에 고무 이음
    w=h('b98a56','wood');rbox(b,(0,0,-.06),(.5,3.0,.13),.035,w,2);[rbox(b,(0,y,-.06),(.505,.13,.145),.03,h('8a939c','metal'),2) for y in(-1.36,1.36)];[b.ball((x,y,.012),(.032,.032,.018),h('dfe4e8','metal'),8,5) for x in(-.13,.13) for y in(-1.36,1.36)]
@item('wheel',.2)
def _(b):
    M=Matrix.Rotation(math.pi/2,4,'X');m=h('8a95a1','metal');turn(b,[(.44,-.13),(.46,-.1),(.46,-.03),(.39,0),(.46,.03),(.46,.1),(.43,.13),(.36,.13),(.34,.07),(.14,.09),(.12,.15)],m,32,M=M,cap=(True,True));b.ball((0,-.16,0),(.1,.06,.1),h('e0362b','gloss'),16,10)
    for i in range(6):a=i/6*TAU;b.ball((math.cos(a)*.24,-.085,math.sin(a)*.24),(.045,.025,.045),h('4a525c','metal'),8,6)
    b.tube([(0,.13,0),(0,1.9,0)],.1,h('6a737d','metal'),10)
@item('frame',.3)
def _(b):
    w=h('c8452f','gloss');d=h('a5331f','gloss')
    for y in(-1.62,1.62):
        rbox(b,(0,y,-.5),(12,.12,.34),.03,w,2);[rbox(b,(0,y-.07*(1 if y<0 else -1)*0+(-.075 if y<0 else .075),z),(12,.05,.05),.015,d,1) for z in(-.35,-.65)]
        for i in range(24):b.ball((-5.75+i*.5,y+(-.075 if y<0 else .075),-.5),(.032,.02,.032),h('e8ccb8','metal'),7,5)
    for x in(-5,-2.5,2.5,5):
        for y in(-1.6,1.6):k=1 if x>0 else -1;b.tube([(x,y,-.6),(x+.1*k,y*1.08,-2.35)],[.1,.08],h('5f6a75','metal'),12);turn(b,[(.22,0),(.22,.04),(.1,.09)],h('3a424c','metal'),14,(x+.1*k,y*1.08,-2.42))
        b.tube([(x,-1.62,-1.5),(x,1.62,-1.5)],.05,h('5f6a75','metal'),8)
@item('sign',.2)
def _(b):
    w=h('a8683a','wood');b.tube([(0,0,0),(0,0,1.5)],.07,w,12);rbox(b,(0,-.02,2.1),(1.72,.08,1.34),.02,h('2f5245','stone'),1);[rbox(b,(x,-.03,2.1),(.12,.17,1.52),.035,w,2) for x in(-.87,.87)];[rbox(b,(0,-.03,z),(1.84,.17,.12),.035,w,2) for z in(1.41,2.79)];rbox(b,(0,-.14,1.5),(1.2,.16,.05),.015,w,1);[rbox(b,(x,-.15,1.545),(.16,.04,.035),.012,h(c),1) for x,c in((-.3,'ffffff'),(-.06,'ffd6a0'),(.22,'ffffff'))]
    for i in range(7):b.ball((-.75+.25*i,-.035,2.9+.06*abs(3-i)*0),(.1,.09,.09),h('5f9a46','leaf'),8,6) if 0 else None
cloud('puff1',[(0,0,0,1.0),(1.1,.1,-.15,.82),(-1.1,0,-.12,.85),(.55,-.2,.55,.75),(-.5,-.1,.6,.78),(2.0,0,-.35,.52),(-2.0,.05,-.33,.55),(0,.3,.8,.6),(1.6,-.15,.2,.5),(-1.6,-.1,.25,.52)],.07,.15,2.2,7000,-.72,lambda q,v:mixc(h('7f93b8'),h('ffffff'),min(1,max(0,.1+q*1.15))))
@item('flower',.1)
def _(b):
    b.tube([(0,0,0),(.03,0,.25),(.03,0,.5)],.018,h('5d9a3e','leaf'),5);b.ball((.03,0,.53),(.055,.055,.045),h('ffb92a','fur'),9,6);[dab(b,(.03+math.cos(a)*.115,math.sin(a)*.115,.525),(-.25*math.cos(a),-.25*math.sin(a),1),.085,wh,(math.cos(a),math.sin(a),.25),None,2) for a in np.linspace(0,TAU,9)[:-1]];b.ball((.06,.05,.2),(.1,.03,.015),h('6fb04a','leaf'),6,4)
@item('tree',.6)
def _(b):
    k=h('74543a','woodz');b.tube(crv([(0,0,-.08),(.05,0,.4),(-.03,.03,.9),(.02,0,1.5)],2),[.24,.17,.14,.13,.12,.11,.1],k,8);[b.tube([(math.cos(a)*.09,math.sin(a)*.09,.14),(math.cos(a)*.34,math.sin(a)*.34,-.05)],[.08,.015],k,5) for a in(.5,1.76,3.0,4.27,5.5)];crown(b,[(0,0,1.95,.72),(.62,.15,1.6,.55),(-.58,.25,1.62,.56),(-.3,-.55,1.58,.54),(.35,-.6,1.5,.5),(.2,.62,1.55,.5),(.05,0,2.45,.5)],('5fa83a','dcf07c'),12,8,.14,7)
@item('mill',1.2)
def _(b):
    w=h('f6ead2');r=h('c8503a','brick');G=[];turn(b,[(1.25,0),(1.25,.5)],h('b0a492','brick'),8);turn(b,[(1.18,.5),(1.1,1.2),(1.02,1.9),(.94,2.6),(.85,3.4)],w,8);turn(b,[(1.0,3.36),(1.02,3.46),(.9,3.8),(.55,4.15),(.1,4.3),(.001,4.3)],r,16);b.tube([(0,0,3.8),(0,1.12,3.84)],.1,h('6a4528','wood'),10)
    for z,a in((1.1,1.57),(2.3,1.57),(1.7,.78),(2.6,2.36)):q=1.16-.13*z;M=Matrix.Rotation(a-1.57,4,'Z');rbox(b,M@V3((0,q*1.0,z)),(.46,.14,.56),.03,wh,1,M);rbox(b,M@V3((0,q*1.0+.04,z)),(.34,.12,.44),.02,h('3d6178','glass'),1,M)
    rbox(b,(.0,1.17,.55),(.66,.16,1.1),.04,h('8a4a2c','wood'),2);turn(b,[(1.55,1.95),(1.55,2.02),(1.0,2.02)],h('8a5a34','wood'),16);b.tube(ringP(1.5,2.35,17),.03,h('8a5a34','wood'),5,cap=False);[b.tube([(math.cos(a)*1.5,math.sin(a)*1.5,2.0),(math.cos(a)*1.5,math.sin(a)*1.5,2.35)],.03,h('8a5a34','wood'),5) for a in np.linspace(0,TAU,17)[:-1]]
@item('sail',.2,False)
def _(b):
    # 날개 넷. 돌아가는 축은 y
    w=h('7a5232','wood');b.ball((0,.05,0),(.16,.16,.16),w,12,8)
    for k in range(4):
        M=Matrix.Rotation(k*math.pi/2,4,'Y');P=lambda *p:tuple(M@V3(p));b.tube([P(0,0,0),P(0,0,2.5)],[.06,.035],w,7)
        for z in np.linspace(.6,2.45,7):b.tube([P(-.08,0,z),P(.52,.06,z)],.017,w,4)
        for x in(.22,.52):b.tube([P(x,.03,.6),P(x,.03,2.45)],.017,w,4)
        c=h('fbf3e0','cloth');V=[P(.02,-.02,.62),P(.5,.04,.62),P(.5,.04,2.43),P(.02,-.02,2.43)];b.add(V,[(0,1,2,3),(3,2,1,0)],c,smooth=False)
@item('fence',.2)
def _(b):
    w=h('f4ead6','wood')
    for x in(-1,0,1):rbox(b,(x,0,.42),(.13,.11,1.0),.03,w,2)
    for z in(.35,.72):rbox(b,(0,.06,z),(2.4,.05,.13),.02,w,1)
@item('bale',.4)
def _(b):
    c=h('f6d67c','fur');M=Matrix.Rotation(math.pi/2,4,'X');turn(b,[(.001,-.62),(.15,-.61),(.3,-.63),(.45,-.61),(.62,-.62),(.69,-.56),(.7,0),(.69,.56),(.62,.62),(.45,.61),(.3,.63),(.15,.61),(.001,.62)],c,34,(0,0,.7),M=M,f=lambda a,z:1+.012*math.sin(a*17));[b.tube([(math.cos(a)*.705,y,.7+math.sin(a)*.705) for a in np.linspace(0,TAU,37)],.012,h('a87428'),4,cap=False) for y in(-.35,0,.35)]
    for s in(-1,1):b.tube([(math.cos(t)*(.05+.03*t),s*.625,.7+math.sin(t)*(.05+.03*t)) for t in np.linspace(0,TAU*3,55)],.014,h('b98a30'),4)
KEEP=[o for o in KEEP if o.name!='crow']
exec(_s[_s.index("bpy.ops.object.select_all(action='DESELECT')\nfor o in KEEP"):])
