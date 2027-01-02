# 「비 새는 집」의 3D 조각을 Blender 로 만든다: <bpy 가 있는 파이썬> tools/make-arcade-leak.py <작업 폴더>
# 연장과 사람은 make-arcade-ice.py 의 것을 쓴다. 바깥 모델이나 사진은 쓰지 않았다
import sys,pathlib,re
_o=sys.argv[1];_d=pathlib.Path(__file__).parent;_s=(_d/'make-arcade-roll.py').read_text();_h=_s[:_s.index("@item('cone'")];sys.argv=['x',_o];exec(_h.replace('__file__',repr(str(_d/'x.py'))))
MAT(gloss='f0b93a f6d27a ffe08a d99a22 fbf7ee ffffff 3f7fb0 e2453a f0695c c9342a f58b7e 8a4a2c 5e3220 a25a36 c98a5a',metal='3a4049 565e6a 4a515c')
def ring(b,r,z,t,c,n=40):b.tube([(math.cos(a)*r,math.sin(a)*r,z) for a in np.linspace(0,TAU,n+1)],t,c,8,cap=False)
def bowl(b,prof,out,inn,n=44,t=.035):
    # 옆모습 [(반지름,높이)] 을 돌려 안팎이 있는 그릇을 만든다
    P=[(r,z) for r,z in prof];Q=[(max(.001,r-t),z+(t if k<2 else 0)) for k,(r,z) in enumerate(prof)][::-1];V=[];F=[];C=[];R0=P+Q
    for r,z in R0:
        for i in range(n):a=i/n*TAU;V.append((math.cos(a)*r,math.sin(a)*r,z))
    for j in range(len(R0)-1):
        for i in range(n):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i));C.append(out if j<len(P)-1 else (out if j==len(P)-1 else inn))
    b.add(V,F,C)
@item('pan',.15,False)
def _(b):
    c=h('f0b93a');bowl(b,[(.001,0),(.40,0),(.47,.04),(.51,.36)],c,h('f6d27a'));ring(b,.515,.365,.022,h('ffe08a'))
    for s in(-1,1):b.tube([(s*.5,-.12,.28),(s*.66,-.1,.31),(s*.66,.1,.31),(s*.5,.12,.28)],.028,h('d99a22'),8)
@item('cup',.15,False)
def _(b):
    c=h('fbf7ee');bowl(b,[(.001,0),(.19,0),(.2,.03),(.29,.1),(.35,.24),(.37,.4)],c,h('ffffff'));ring(b,.37,.4,.016,h('3f7fb0'));ring(b,.315,.17,.014,h('3f7fb0'));b.tube([(.33,0,.32),(.52,0,.33),(.54,0,.19),(.31,0,.14)],.032,c,10)
@item('basin',.15,False)
def _(b):
    c=h('e2453a');bowl(b,[(.001,0),(.58,0),(.64,.03),(.78,.32)],c,h('f0695c'),52);ring(b,.795,.325,.035,h('c9342a'),52);ring(b,.7,.17,.012,h('f58b7e'),52)
@item('kettle',.15,False)
def _(b):
    c=h('3a4049');bowl(b,[(.001,0),(.25,0),(.46,.1),(.57,.3),(.56,.46),(.6,.54)],c,h('565e6a'),48,.05);ring(b,.58,.35,.05,h('4a515c'),48)
    for s in(-1,1):b.tube([(s*.58,-.13,.36),(s*.76,-.11,.38),(s*.76,.11,.38),(s*.58,.13,.36)],.04,c,8)
@item('jar',.15,False)
def _(b):
    c=h('8a4a2c');bowl(b,[(.001,0),(.27,0),(.42,.18),(.48,.4),(.45,.6),(.38,.7),(.44,.78)],c,h('5e3220'),46,.04);ring(b,.44,.78,.035,h('a25a36'),44);[ring(b,r,z,.012,h('c98a5a'),44) for r,z in((.455,.28),(.482,.44))]
@item('plank',.1)
def _(b):
    w=h('c98a4c','wood');b.box((0,0,.06),(1.1,.34,.08),w);b.box((.05,.02,.14),(.34,1.05,.07),h('d99c5c','wood'))
    for x,y in((-.42,0),(.42,.02),(.05,.38),(.05,-.36)):b.ball((x,y,.18 if abs(y)>.1 else .11),(.04,.04,.025),h('8a929a','metal'),8,5)
@item('duck',.15)
def _(b):
    y=h('ffcf26','gloss');torso(b,[(-.42,.33,.02,.02),(-.36,.28,.1,.07),(-.24,.2,.2,.14),(0,.17,.255,.17),(.18,.19,.22,.16),(.3,.24,.12,.1),(.33,.26,.02,.02)],y,22,3);b.ball((.17,0,.47),(.175,.165,.165),y,22,16)
    for s in(-1,1):eye(b,(.285,s*.08,.52),.036,s);b.ball((-.05,s*.215,.25),(.17,.05,.1),h('f2ba14','gloss'),12,8,M=Matrix.Rotation(-.15,4,'Y') if 0 else None);b.ball((.35,0,.455+s*.014),(.1,.075,.018),h('ff8a1f','gloss'),14,7)
    b.tube(crv([(.13,0,.62),(.1,0,.68),(.15,0,.7)],2),[.03,.03,.025,.015,.004],y,6)
@item('sofa',.4)
def _(b):
    c=h('4fa594','cloth');d=h('3f8a7b','cloth');l=h('63b8a6','cloth');w=h('6b4226','wood')
    rbox(b,(0,-.02,.27),(2.5,1.05,.26),.07,d,3);rbox(b,(0,.42,.78),(2.46,.3,1.0),.12,d,4,f=lambda p:(p.x,p.y+.1*max(0,p.z),p.z+.05*(1-(p.x/1.2)**2)*(1 if p.z>.2 else 0)))
    for s in(-1,1):
        rbox(b,(s*.59,-.12,.5),(1.16,.84,.25),.1,l,4,f=lambda p:(p.x,p.y,p.z*(1+.22*(1-min(1,(p.x/.55)**2))*(1-min(1,(p.y/.42)**2)))));rbox(b,(s*.59,.27,.9),(1.12,.28,.62),.12,l,4,Matrix.Rotation(-.14,4,'X'),f=lambda p:(p.x,p.y*(1+.3*(1-min(1,(p.x/.52)**2))),p.z))
        rbox(b,(s*1.3,-.06,.44),(.28,1.06,.5),.1,d,3);M=Matrix.Rotation(math.pi/2,4,'X');turn(b,[(.001,-.55),(.12,-.55),(.17,-.53),(.18,-.5),(.175,.5),(.16,.52),(.001,.52)],c,20,(s*1.3,-.04,.7),M=M);b.ball((s*1.3,-.6,.7),(.05,.02,.05),h('f2c14a','metal'),8,6)
        for y in(-.45,.42):b.tube([(s*1.18,y,.16),(s*1.22,y*1.03,0)],[.055,.035],w,9)
        for x in(.35,.83):b.ball((s*x,.1,.95),(.028,.02,.028),d,8,5)
    rbox(b,(-.88,.02,.86),(.5,.18,.5),.085,h('ffc65a','cloth'),4,Matrix.Rotation(.25,4,'Y')@Matrix.Rotation(-.35,4,'X'),f=lambda p:(p.x,p.y*(1+.9*(1-min(1,(p.x/.24)**2))*(1-min(1,(p.z/.24)**2))),p.z))
    # 팔걸이에 걸친 뜨개 담요
    V=[];F=[];C=[];P=[(1.06,.6),(1.12,.84),(1.3,.905),(1.48,.84),(1.52,.6),(1.515,.34)]
    for j in range(11):
        for i,(x,z) in enumerate(P):V.append((x+.01*math.sin(j*1.7+i),-.42+j*.06,z+.008*math.cos(j*2)))
    for j in range(10):
        for i in range(5):F.append((j*6+i,j*6+i+1,(j+1)*6+i+1,(j+1)*6+i));C.append(h(['f4efe0','e8765a','f4efe0','f2b632'][(j//1+i)%4],'cloth'))
    b.add(V,[tuple(reversed(f)) for f in F],C);[b.tube([(1.515,-.42+j*.06,.34),(1.525,-.42+j*.06,.26)],[.014,.01],h('f4efe0','cloth'),4) for j in range(11)]
@item('shelf',.4)
def _(b):
    w=h('b5713c','wood');w2=h('96592c','wood')
    for s in(-1,1):rbox(b,(s*.72,0,1.2),(.08,.5,2.4),.02,w,1)
    gbox(b,(0,.22,1.2),(1.4,.05,2.36),w2,.4);cs=['e0473a','3f7fb0','f2b632','5cae6a','f6f0e2','8a5aa0','f08a4a','2f5f6f'];zs=(.08,.66,1.26,1.86,2.4)
    for k,z in enumerate(zs):rbox(b,(0,0,z),(1.56 if k in(0,4) else 1.4,.54 if k in(0,4) else .48,.07),.02,w,1)
    for k,z in enumerate(zs[:4]):
        x=-.64
        while x<.5:
            t=.06+R()*.07;hh=.32+R()*.15
            if R()<.1:
                if R()<.5:b.ball((x+.12,.0,z+.15),(.1,.1,.1),h('7fc4d8','gloss'),12,8);b.tube([(x+.12,0,z+.03),(x+.12,0,z+.06)],.06,w2,10)
                else:turn(b,[(.001,0),(.07,0),(.09,.1),(.05,.2),(.06,.24)],h('f2e6cf','gloss'),14,(x+.12,0,z+.035))
                x+=.26;continue
            a=.0 if R()<.85 else .16;cc=h(cs[int(R()*8)],'cloth');M=Matrix.Rotation(a,4,'Y');p=V3((x+t/2+a*.2,.0,z+.035+hh/2));rbox(b,p,(t*.94,.32,hh),.012,cc,1,M);b.box((p.x,-.005,p.z+hh*.0),(t*.66,.31,hh*1.012),h('f8f1de'),bev=0) if 0 else None;[b.box((p.x+a*dz,-.162,p.z+dz),(t*.95,.006,.018),h('f8e3a0','metal'),bev=0) for dz in(hh*.3,-hh*.3)] if R()<.6 else None;x+=t+a*hh*.9
    b.ball((.42,0,2.66),(.19,.19,.19),lambda p:mixc(h('5fb4d8','gloss'),h('8fc46a'),ease(.0,.06,nz(V3(p)*5,1,3))),24,16);b.tube([(.42+math.cos(a)*.22,0,2.66+math.sin(a)*.22) for a in np.linspace(-1.9,1.2,17)],.014,h('d9b25a','metal'),6);turn(b,[(.13,2.435),(.12,2.46),(.03,2.48),(.025,2.5)],h('6e4024','wood'),16,(.42,0,0))
    rbox(b,(-.32,.02,2.52),(.5,.36,.17),.03,h('f2dcae','cloth'),2);b.box((-.32,-.165,2.53),(.16,.012,.07),h('b98a4a'),bev=0)
@item('plant',.3)
def _(b):
    c=h('e8744a','gloss');turn(b,[(.001,0),(.2,0),(.22,.02),(.31,.36),(.34,.37),(.35,.44),(.31,.45),(.29,.39),(.001,.39)],c,28);b.ball((0,0,.385),(.285,.285,.045),h('5a3a24','stone'),16,7);turn(b,[(.001,-.01),(.3,-.01),(.33,.03),(.31,.035)],h('f6ead2','gloss'),26)
    for i in range(12):
        a=i*2.4;l=.45+R()*.55;k=.22+R()*.34;p=V3((math.cos(a)*k,math.sin(a)*k,.5+l));g=mixc(h('3f9440','leaf'),h('9ad45f'),R());b.tube(crv([(math.cos(a)*.06,math.sin(a)*.06,.38),(p.x*.35,p.y*.35,.42+l*.72),p],3),.014,h('5d9a3e','leaf'),5,cap=False)
        # 갈라진 넓은 잎: 바깥으로 숙인다
        o=V3((math.cos(a),math.sin(a),0));t=V3((-math.sin(a),math.cos(a),0));sz=.3+.1*R();P=[(0,0),(.1,.34),(.34,.5),(.46,.3),(.62,.46),(.72,.24),(.88,.3),(1.08,0)];V=[];P2=P+[(x,-y) for x,y in P[1:-1][::-1]]
        for x,y in P2:V.append(p+o*((x-.15)*sz*1.25)+t*(y*sz)+V3((0,0,-(x**2)*sz*.55+abs(y)*sz*.28)))
        V.append(p+o*(.35*sz)+V3((0,0,-.07*sz)));n=len(P2);b.add(V,[(i_,(i_+1)%n,n) for i_ in range(n)],g);b.tube([p-o*.04,p+o*(.35*sz)+V3((0,0,-.06*sz)),p+o*(.95*sz)+V3((0,0,-.48*sz))],[.012,.008,.003],mixc(g,wh,.25),4)
@item('lampf',.3)
def _(b):
    m=h('35506a','metal');turn(b,[(.3,0),(.3,.03),(.26,.05),(.04,.08)],m,24);b.tube([(0,0,.05),(0,0,2.25)],.022,m,8);turn(b,[(.43,1.68),(.435,1.7),(.25,2.2),(.24,2.2)],h('ffe4a0','glow'),30,cap=(False,False),f=lambda a,z:1+.012*math.cos(a*15));[b.tube(ringP(r,z,31),.014,h('f2b65a','cloth'),5,cap=False) for r,z in((.433,1.69),(.245,2.2))];b.ball((0,0,1.9),(.09,.09,.12),h('fff6d8','glow'),10,8);b.ball((0,0,2.28),(.035,.035,.05),h('f2c14a','metal'),8,6);b.tube([(.1,0,1.72),(.1,0,1.5)],.005,m,4);b.ball((.1,0,1.49),(.018,.018,.025),h('f2c14a','metal'),6,5)
@item('clock',.1)
def _(b):
    M=Matrix.Rotation(math.pi/2,4,'X');turn(b,[(.36,0),(.37,.04),(.355,.1),(.31,.12),(.3,.08)],h('c9762f','wood'),36,M=M,cap=(True,False));turn(b,[(.305,.08),(.28,.08),(.2,.08),(.1,.08),(.001,.08)],h('fffdf6'),32,M=M,cap=(False,False));dk_=h('23262e','metal');b.tube([(0,-.1,-.04),(0,-.1,.21)],[.016,.008],dk_,6);b.tube([(-.03,-.1,-.01),(.15,-.1,.06)],[.02,.01],dk_,6);b.ball((0,-.105,0),(.03,.02,.03),h('e0473a','gloss'),9,6)
    for i in range(12):a=i/12*TAU;b.box((math.cos(a)*.25,-.085,math.sin(a)*.25),(.014 if i%3 else .022,.01,.05 if i%3 else .07),dk_,(0,math.pi/2-a,0),bev=0)
@item('pic',.1)
def _(b):
    f=h('f2c14a','wood');[rbox(b,c_,d_,.022,f,2) for c_,d_ in(((0,-.01,.36),(1.04,.09,.1)),((0,-.01,-.36),(1.04,.09,.1)),((-.48,-.01,0),(.1,.09,.8)),((.48,-.01,0),(.1,.09,.8)))]
    V=[];C=[];F=[];n,m=26,18
    for j in range(m+1):
        for i in range(n+1):V.append((-.45+.9*i/n,-.03,-.33+.66*j/m))
    def pc(x,z):
        g=.02+.05*math.sin(x*7+1);q=-.12+.06*math.sin(x*9+3);r=math.hypot(x-.2,z-.15);return h('5d9a3e') if z<q else h('8fc45a') if z<g else h('ffd23f') if r<.085 else mixc(h('fff0c8'),h('7fc4ea'),ease(0,.33,z))
    for j in range(m):
        for i in range(n):k=j*(n+1)+i;F.append((k,k+1,k+n+2,k+n+1));C.append(pc(-.45+.9*(i+.5)/n,-.33+.66*(j+.5)/m))
    b.add(V,F,C);rbox(b,(-.16,-.04,-.08),(.12,.02,.1),.005,h('fffaf0'),1);b.add([(-.24,-.05,-.03),(-.08,-.05,-.03),(-.16,-.05,.04)],[(0,1,2)],h('d8453a'))
@item('window',.3)
def _(b):
    w=h('fffaf0','gloss')
    for s in(-1,1):
        rbox(b,(s*1.17,0,0),(.14,.26,2.0),.03,w,2);P=[]
        # 주름진 커튼을 끈으로 묶었다
        G=[]
        for z,a0,a1 in((1.28,1.12,1.74),(.8,1.16,1.72),(.2,1.28,1.7),(-.3,1.42,1.66),(-.42,1.44,1.65),(-.6,1.38,1.68),(-1.0,1.3,1.72)):
            g=[]
            for i in range(25):t=i/24;g.append((s*(a0+(a1-a0)*t),-.17+.055*math.sin(t*22)*min(1,(a1-a0)*2.2),z))
            G.append(g)
        cu=h('f58b6a','cloth');sect(b,G,cu,closed=False,cap=(False,False),flip=s>0);b.tube([(s*(1.55+math.cos(a)*.145),-.17+math.sin(a)*.09,-.36) for a in np.linspace(0,TAU,17)],.03,h('ffd23f','cloth'),7,cap=False);b.ball((s*1.72,-.18,1.3),(.085,.085,.085),h('b5713c','wood'),12,9)
    rbox(b,(0,0,1.0),(2.48,.26,.14),.03,w,2);rbox(b,(0,-.06,-1.0),(2.7,.5,.13),.03,w,2);b.tube([(-1.7,-.18,1.3),(1.7,-.18,1.3)],.035,h('b5713c','wood'),9);[b.tube([(s*(1.15+.1*i)+math.cos(a)*0,-.18+math.cos(a)*.055,1.3+math.sin(a)*.055) for a in np.linspace(0,TAU,11)],.01,h('f2c14a','metal'),4,cap=False) for s in(-1,1) for i in range(6)]
    for s in(-1,1):
        # 바깥으로 연 두 짝
        A=V3((s*1.1,.1,0));B_=V3((s*1.72,.86,0))
        for q in(A,B_):b.tube([(q.x,q.y,-.92),(q.x,q.y,.92)],.05,w,8)
        for z in(-.92,0,.92):b.tube([(A.x,A.y,z),(B_.x,B_.y,z)],.042,w,8)
        b.add([(A.x,A.y,-.9),(B_.x,B_.y,-.9),(B_.x,B_.y,.9),(A.x,A.y,.9)],[(0,1,2,3)],h('8fc4d8','glass'),smooth=False)
    turn(b,[(.001,-.93),(.1,-.93),(.14,-.74),(.13,-.73)],h('e8744a','gloss'),18,(.62,-.14,0));[b.ball((.62+math.cos(i*2.4)*.08,-.14+math.sin(i*2.4)*.08,-.66+.03*(i%3)),(.05,.05,.05),h(['ff8fb0','ffd23f','ffffff'][i%3],'leaf'),8,6) for i in range(7)];[b.ball((.62+math.cos(i*1.3)*.11,-.14+math.sin(i*1.3)*.11,-.72),(.07,.03,.03),h('5d9a3e','leaf'),7,5) for i in range(5)]
@item('radio',.2)
def _(b):
    w=h('b5713c','wood');rbox(b,(0,0,.36),(1.1,.5,.06),.025,w,2);rbox(b,(0,0,.28),(.98,.4,.1),.02,h('96592c','wood'),1);[b.tube([(x,y,.3),(x*1.06,y*1.1,0)],[.035,.024],h('96592c','wood'),9) for x in(-.46,.46) for y in(-.17,.17)]
    rbox(b,(0,0,.62),(.8,.3,.44),.09,h('e8744a','gloss'),4);rbox(b,(0,-.14,.62),(.7,.04,.34),.015,h('fff0cf','gloss'),2);M=Matrix.Rotation(math.pi/2,4,'X');turn(b,[(.14,.155),(.14,.17),(.12,.175)],h('c9a86a','cloth'),24,(-.18,0,.62),M=M);[b.tube([(-.18+math.cos(a)*q,-.176,.62+math.sin(a)*q) for a in np.linspace(0,TAU,19)],.005,h('7a5a34'),4,cap=False) for q in(.04,.075,.108)]
    rbox(b,(.17,-.165,.7),(.28,.02,.1),.01,h('2f4a50','glass'),1);b.box((.13,-.178,.7),(.01,.006,.09),h('ff5a3c','glow'),bev=0);[turn(b,[(.038,.155),(.036,.19),(.001,.19)],h('8a5a34','gloss'),14,(x,0,.54),M=M) for x in(.09,.25)];b.tube([(.3,.1,.84),(.55,.1,1.35)],.01,h('c9d2da','metal'),6);b.ball((.55,.1,1.35),(.02,.02,.02),h('c9d2da','metal'),6,5);b.tube([(-.3,0,.83),(-.28,0,.92),(.18,0,.92),(.2,0,.83)],.018,h('8a5a34','gloss'),7)
def capf(b):
    # 잠잘 때 쓰는 고깔
    k=h('6fa8dc','cloth');P=crv([(-.02,0,1.6),(-.06,0,1.8),(-.16,.05,1.97),(-.34,.13,2.0),(-.5,.19,1.88)],3);b.tube(P,[.318,.305,.285,.255,.22,.185,.15,.12,.1,.08,.065,.055,.045],k,24);turn(b,[(.31,.02),(.345,.04),(.35,.1),(.335,.155),(.3,.16)],h('fff6ea','cloth'),40,(-.012,0,1.56),f=lambda a,z:1+.02*math.sin(a*20));pom(b,(-.53,.2,1.82),.085,h('ffffff','fur'))
    for i,(x,y,z) in enumerate(((.2,-.12,1.78),(.1,.24,1.77),(-.12,-.24,1.86),(.06,.02,1.93),(-.2,.2,1.83))):b.ball((x,y,z),(.03,.03,.03),h('ffe08a','gloss'),7,5)
def pj(b):
    rbox(b,(.285,.13,.78),(.05,.15,.15),.02,h('a9d0f0','cloth'),2,Matrix.Rotation(.45,4,'Z'));b.ball((.315,.13,.82),(.02,.03,.03),h('ffe08a','gloss'),8,5)
b=B();person(b,dict(coat='8fc0ea',leg='8fc0ea',scarf='fff6ea',shoe='f08aa0',hat=capf,hc='8a6a4a',puff=0,front=pj,tail='none',bang=6,btn='3f7fb0'));KEEP.append(b.done('man',True,.3,.75))
@item('arm',.1)
def _(b):sleeve(b,k=0)
@item('hand',.1)
def _(b):
    b.ball((0,0,-.45),(.075,.07,.085),SKN,16,11);b.ball((.06,0,-.42),(.028,.03,.05),SKN,9,7);[b.tube([(.03-.03*j,0,-.5),(.035-.032*j,0,-.56)],[.028,.02],SKN,7) for j in range(3)]
@item('cat',.2)
def _(b):cat2(b)
@item('hyd',.4)
def _(b):
    # 수국 덤불
    L=[(0,0,.55),(.5,.1,.45),(-.48,.12,.46),(.12,-.42,.42),(-.2,.42,.42)]
    for x,y,r in L:leaves(b,(x,y,.34),r,int(150*r),(h('3f8a3a','leaf'),h('86c45a','leaf')),.2,.85)
    for i in range(15):
        a=i*2.4;q=.12+.68*math.sqrt(i/15);p=V3((math.cos(a)*q,math.sin(a)*q,.86-.55*q*q+.05*R()));c=[h('6f8fe8','leaf'),h('a98ae8','leaf'),h('f09ac8','leaf'),h('7fc4f0','leaf')][i%4];b.ball(p,(.15,.15,.12),mixc(c,h('4f5fb0'),.35),9,6)
        for k in range(15):z=1-1.25*(k+.5)/15;t=k*2.4;e=math.sqrt(max(0,1-z*z));u=V3((e*math.cos(t),e*math.sin(t),z));dab(b,p+V3((u.x*.155,u.y*.155,u.z*.13)),u,.062,mixc(c,wh,.15+.35*R()),None,None,4)
@item('eave',.4)
def _(b):
    # 처마: 기와 한 마디(x 로 1미터). 벽 위에서 바깥(+y)으로 흘러내린다
    c=h('d8643f','brick');c2=h('b94a2c','brick')
    for j in range(2):
        for i in range(4):
            x=-.375+i*.25;y=.02+j*.3;z=.05-j*.15;G=[]
            for q,l in((0,0),(1,0)):G.append([(x+math.cos(a)*.13,y+q*.36,z-q*.17+math.sin(a)*.075+.03*(1-q)) for a in np.linspace(math.pi,0,8)]+[(x+math.cos(a)*.11,y+q*.36,z-q*.17+math.sin(a)*.05+.03*(1-q)-.01) for a in np.linspace(0,math.pi,8)])
            sect(b,G,mixc(c,c2,R()))
    rbox(b,(0,-.06,.02),(1.0,.2,.16),.02,h('a8683c','wood'),1)
@item('stone',.3)
def _(b):rock2(b,4,(.5,.42,.13),(0,0,.02),('9aa09a','d8d6ca'),None,20,10)
@item('drop',.05,False)
def _(b):b.ball((0,0,0),(.1,.1,.13),h('ffffff'),14,12,lambda u:1+.55*max(0,u.z)**3)
exec(_s[_s.index("bpy.ops.object.select_all(action='DESELECT')\nfor o in KEEP"):])
