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
MAT(gloss='dd2f26 b3201b ffc531 e0473a 2f7fd6 57a5ee e8a51c',cloth='efcf7a d9ab4e e2392f',metal='3d4a56 7f93a3 5f7382 a8b8c4 4a5560 d9814a ffd9a8',woodz='7a5436 8a5c38 6b4428 7d5232 e3b77c b8854c',wood='c48a50 8a5a30 9a6230 a8642f 9a6236',brick='c65a35')
# 사람: 앞이 +x. 몸 · 머리 · 팔 · 다리를 따로 만들어 걸을 때 흔든다. 도톰한 고무 비옷에 줄무늬 목도리
@item('body',.3)
def _(b):
    fo=lambda a,z:1+.045*math.sin(a*8+.6)*ease(.95,.5,z)
    turn(b,[(.02,.53),(.38,.52)]+crv([(.45,.485),(.475,.5),(.47,.54),(.42,.72),(.355,.9),(.29,1.05),(.2,1.17),(.1,1.22)],3)+[(.01,1.225)],lambda p:RD2 if p.z<.525 else (mixc(RD,RD2,.35*ease(.0,-.3,p.x)) if 1 else RD),40,e=(.94,1.0),f=fo)
    b.tube([(math.cos(a)*.475*.94*fo(a,.5),math.sin(a)*.475*fo(a,.5),.5) for a in np.linspace(0,TAU,61)],.02,RD2,7,cap=False)
    fx=lambda z:float(np.interp(z,[.5,.54,.72,.9,1.05,1.17],[.475,.47,.42,.355,.29,.2]))*.94
    sect(b,[[(fx(z)+o,y,z) for o,y in((.0,-.05),(.022,-.045),(.024,.03),(.012,.05),(-.02,.05),(-.03,-.05))] for z in(.53,.66,.8,.94,1.06,1.14)],RD2)
    for z in(.64,.78,.92,1.05):b.ball((fx(z)+.028,-.005,z),(.02,.036,.036),CR,12,8);[b.ball((fx(z)+.046,y,z),(.006,.007,.007),h('8a6a4a'),5,4) for y in(-.016,.008)]
    for s in(-1,1):
        A=s*.62;M=Matrix.Translation((math.cos(A)*.405,math.sin(A)*.43,.69))@Matrix.Rotation(A,4,'Z')@Matrix.Rotation(-.22,4,'Y');rbox(b,M@V3((0,0,-.02)),(.05,.17,.15),.022,RD,2,M=M.to_3x3().to_4x4());rbox(b,M@V3((.012,0,.05)),(.055,.185,.06),.022,RD2,2,M=M.to_3x3().to_4x4());b.ball(M@V3((.045,0,.04)),(.012,.02,.02),CR,8,6)
    for zz,rr,t in((1.13,.215,.062),(1.2,.19,.056)):
        for k in range(14):a0,a1=k/14*TAU,(k+1)/14*TAU;b.tube([(math.cos(a)*rr,math.sin(a)*rr*1.06,zz+.012*math.sin(a*3)) for a in np.linspace(a0,a1,4)],t,h('d23a2c','cloth') if k%2 else h('fff3dc','cloth'),9,cap=False)
    b.tube([(.13,.33,.76),(.31,.16,.98),(.16,-.16,1.15),(-.16,-.22,1.12),(-.33,.06,.92),(-.12,.38,.76)],.024,h('6e4428','wood'),7);rbox(b,(.02,.46,.64),(.32,.13,.25),.045,h('9a6236','wood'),3);rbox(b,(.02,.515,.7),(.335,.05,.15),.022,h('7d4c28','wood'),2);rbox(b,(.02,.545,.65),(.055,.022,.06),.01,h('f2c14a','metal'),1)
@item('head',.25)
def _(b):
    face(b,(.03,0,.3),.3,mouth='none',brow='5a3820');locks(b,'5a3420',(.03,0,.3),.3,bang=7,part=.2,hat=True,short=True)
    # 모자: 두께가 있는 껍질과 말아 접은 가장자리
    n=40;m=16;out=[];inn=[]
    for j in range(m+1):
        t=j/m*1.98;ro=[];ri=[]
        for i in range(n):
            a=i/n*TAU;u=V3((-math.cos(t),math.sin(t)*math.cos(a),math.sin(t)*math.sin(a)));r=.425*(1+.03*math.sin(a*2)*math.sin(t)+.018*math.sin(a*9)*ease(.5,1.6,t));p=V3((u.x*r-.025,u.y*r,u.z*r*1.05+.32));p.z+=.12*max(0,u.z)**3*(1 if u.x<.3 else .5);p.x-=.1*max(0,u.z)**4;q=V3((-.0,0,.32));ro.append(p);ri.append(q+(p-q)*.94)
        out.append(ro);inn.append(ri)
    V=[p for g in out for p in g];F=[(j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i,j*n+i) for j in range(m) for i in range(n)];b.add(V,F,[mixc(RD,RD2,.3*(.5+.5*math.sin(i*1.4))*(j>6)) for j in range(m) for i in range(n)]);b.add([p for g in inn for p in g],[tuple(reversed(f)) for f in F],h('8f1713','cloth'))
    e=[(p+q)/2 for p,q in zip(out[-1],inn[-1])];b.tube(e+[e[0]],.034,h('fff3dc','gloss'),9,cap=False);b.tube([V3((-.42,0,.66)),V3((-.14,0,.79)),V3((.12,0,.765))],[.012,.016,.01],RD2,6)
    for s in(-1,1):b.tube([(.27,s*.16,.03),(.31,s*.13,-.07),(.32,s*.15,-.16)],.012,h('fff3dc','cloth'),5);b.ball((.32,s*.15,-.18),(.022,.022,.03),YL,8,6)
    on=lambda y,z:(.03+.3*math.sqrt(max(0,1-(y/.3)**2-((z-.3)/.3)**2))+.012,y,z);b.tube([on(-.055,.2),on(-.028,.183),on(0,.178),on(.028,.183),on(.055,.2)],[.005,.01,.011,.01,.005],h('8c2f2a'),6)
@item('arm',.15)
def _(b):
    turn(b,crv([(.155,-.385),(.152,-.35),(.138,-.24),(.13,-.1),(.128,0),(.09,.1),(.02,.13)],4),RD,20,f=lambda a,z:1+.04*math.sin(z*40+math.sin(a))*ease(.0,-.2,z));b.tube(ringP(.15,-.385,25),.02,h('fff3dc','gloss'),7,cap=False);mitt(b,'2f6fb0',-.475)
@item('leg',.15)
def _(b):
    turn(b,[(.125,-.3),(.135,-.1),(.13,.02)],h('2f4560','cloth'),16);G=[]
    turn(b,crv([(.135,-.46),(.14,-.36),(.155,-.24),(.165,-.2)],3),YL,20);b.tube(ringP(.16,-.2,25),.024,h('e8a51c','gloss'),7,cap=False);b.ball((.075,0,-.43),(.215,.14,.1),YL,22,14,lambda u:1+.06*ease(.3,1,u.x));sect(b,[[(.065+math.cos(a)*.235*k,math.sin(a)*(.15+.012*math.cos(a))*k,z) for a in np.linspace(0,TAU,27)[:-1]] for z,k in((-.535,.94),(-.52,1),(-.485,1),(-.475,.95))],h('3a3f48','rubber'));b.tube([(.18,-.1,-.36),(.2,0,-.335),(.18,.1,-.36)],.011,h('e8a51c','gloss'),5)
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
    y=h('efcf7a');d=h('d9ab4e');turn(b,crv([(.28,.0),(.5,-.045),(.64,-.055),(.72,-.02),(.715,.012),(.6,-.02),(.42,.02),(.31,.06),(.29,.16),(.27,.26),(.2,.315),(.08,.3)],3)+[(.01,.295)],lambda p:mixc(y,d,(.5+.5*math.sin(math.hypot(p.x,p.y)*70+p.z*70))*.55),44,f=lambda a,z:1+.02*math.sin(a*5)+.008*math.sin(a*40));b.tube(ringP(.305,.09,31),.034,RD,8,cap=False);b.ball((-.3,.06,.1),(.05,.07,.05),RD,9,6);[b.ball((math.cos(a)*.335,math.sin(a)*.335,.1),(.035,.035,.03),c,8,6) for a,c in((.9,wh),(1.12,h('ffb0c8')),(.68,YL))]
@item('pack',.2)
def _(b):
    g=h('6f8f4e','cloth');gd=h('52703a','cloth');lt=h('a5602f','wood');rbox(b,(-.43,0,.82),(.34,.52,.58),.13,g,4);rbox(b,(-.45,0,1.09),(.38,.56,.13),.06,gd,3);rbox(b,(-.63,0,.7),(.13,.34,.26),.05,g,3);rbox(b,(-.645,0,.81),(.13,.36,.08),.035,gd,2)
    for y in(-.15,.15):rbox(b,(-.66,y,.98),(.022,.045,.3),.01,lt,1);rbox(b,(-.675,y,.92),(.02,.07,.06),.008,h('f2c14a','metal'),1)
    bl=h('4f86a8','cloth');turn(b,[(.085,-.36),(.105,-.33),(.11,0),(.105,.33),(.085,.36)],bl,18,(-.42,0,1.26),M=Matrix.Rotation(math.pi/2,4,'X'));[b.tube([(-.42+math.cos(a)*q,s*.362,1.26+math.sin(a)*q) for a in np.linspace(0,TAU,13)],.01,h('dfeaf2','cloth'),4,cap=False) for s in(-1,1) for q in(.035,.07)];[b.tube([(-.42+math.cos(a)*.115,y,1.26+math.sin(a)*.115) for a in np.linspace(0,TAU,17)],.018,lt,5,cap=False) for y in(-.17,.17)]
    b.tube([(-.43,.27,.95),(-.43,.31,.72)],[.02,.02],lt,5);turn(b,[(.055,0),(.06,.03),(.06,.2),(.035,.24),(.035,.27)],h('7fc4ea','metal'),14,(-.43,.33,.62))
# 들판에 있는 것
for i,(sd,d) in enumerate(((1,(1.03,.97,1.0)),(2,(1.02,1.03,.84)),(5,(.97,1.0,1.22)),(8,(1.05,.94,.97)))):
    b=B();rock2(b,sd,d,(0,0,.16*d[2]),('86898a','dcd8cb'),'7fb04a',34,24,.9);KEEP.append(b.done('ro%d'%i,True,.5,.7))
# 나무: 반지름 1, 키는 잎 나무 2.1 · 바늘잎 2.6. 내려다보는 자리라 윗면의 빛깔 차이를 크게 둔다
def broad(nm,sd,L,cols):
    random.seed(sd);b=B();k=h('7a5436','woodz');b.tube(crv([(0,0,-.06),(.04,0,.35),(-.03,.03,.7),(.02,0,1.2)],3),[.2,.15,.125,.115,.11,.1,.095,.09,.08,.07],k,11);[b.tube([(math.cos(a)*.08,math.sin(a)*.08,.16),(math.cos(a)*.2,math.sin(a)*.2,.05),(math.cos(a)*.36,math.sin(a)*.36,-.05)],[.07,.055,.012],k,7) for a in(.5,1.76,3.0,4.27,5.5)];crown(b,L,cols,13,9,.12,1.5*24);KEEP.append(b.done(nm,True,.35,.6))
broad('tr0',3,[(0,0,1.5,.56),(.5,.1,1.22,.43),(-.42,.33,1.24,.44),(-.32,-.45,1.2,.43),(.27,-.52,1.14,.39),(.2,.54,1.18,.4)],('2f7f2c','a8dc4c'))
broad('tr1',5,[(0,0,1.95,.44),(.33,-.2,1.5,.45),(-.36,-.08,1.45,.46),(.1,.36,1.3,.45),(-.1,-.42,1.2,.4),(.42,.22,1.08,.38),(-.4,.4,1.02,.36)],('4c8f28','c8e04e'))
for nm,sd,R0,H,N,c in(('tr2',7,.98,2.7,6,('2a7048','74c070')),('tr3',9,.86,3.0,7,('27685a','6cb894'))):
    random.seed(sd);b=B();fir2(b,R0,H,N,0,c);KEEP.append(b.done(nm,True,.4,.55))
@item('bush',.3)
def _(b):
    crown(b,[(0,0,.45,.52),(.42,.1,.32,.38),(-.4,.16,.33,.4),(.05,-.38,.32,.38),(.1,.42,.28,.34)],('3f8f3c','a8dc58'),14,9,.11,12)
    for i in range(15):
        a=i*2.4;r=.15+.55*(i/15)**.6;z=.93-.62*r*r;u=V3((math.cos(a)*r*.9,math.sin(a)*r*.9,z));c=(h('ff8fb8'),wh,h('ffb6d0'))[i%3]
        for k in range(5):q=k*TAU/5;b.ball(u+V3((math.cos(q)*.055,math.sin(q)*.055,.0)),(.042,.042,.02),c,6,4)
        b.ball(u+V3((0,0,.018)),(.026,.026,.02),YL,6,4)
def petal(b,u,c,s=1,n=8,cc=None):
    u=V3(u);[dab(b,u+V3((math.cos(q)*.055*s,math.sin(q)*.055*s,.004)),(math.cos(q)*-.3,math.sin(q)*-.3,1),.052*s,c,(math.cos(q),math.sin(q),.3),None,2) for q in (k*TAU/n for k in range(n))]
    b.ball(u+V3((0,0,.012*s)),(.032*s,.032*s,.022*s),cc or h('f7b32a'),6,4)
def blade(b,x,y,H,a,c,w=.02,le=.14):
    d=V3((math.cos(a),math.sin(a),0));p=V3((-d.y,d.x,0))*w;o=V3((x,y,0));A=[o-p,o+p,o+d*le*.35+V3((0,0,H*.6))+p*.8,o+d*le*.35+V3((0,0,H*.6))-p*.8,o+d*le+V3((0,0,H))];b.add(A,[(0,1,2,3),(3,2,4)],c);b.add(A,[(3,2,1,0),(4,2,3)],c)
@item('flow',.1,False)
def _(b):
    for i in range(9):
        a=i*2.4;r=.08+.4*(i/9)**.6;x,y=math.cos(a)*r,math.sin(a)*r;z=.24+.16*R();b.tube([(x,y,0),(x*1.05,y*1.05,z*.6),(x*1.12,y*1.12,z)],.011,h('5c9a3a','leaf'),5);petal(b,(x*1.12,y*1.12,z),[wh,h('ff8fb0'),wh,h('ffd84a'),h('b79af0')][i%5],1.15,8,h('e88a1c') if i%5==3 else None)
    for i in range(16):a=i*2.1;r=.1+.38*R();blade(b,math.cos(a)*r,math.sin(a)*r,.16+.14*R(),a+R(),mixc(h('4f9a34','leaf'),h('a8dc5a','leaf'),R()))
@item('mush',.1)
def _(b):
    for x,y,s in((0,0,1),(.2,.1,.66),(-.13,.17,.5)):
        turn(b,[(.05*s,0),(.045*s,.1*s),(.04*s,.2*s)],h('fff3e0','snow'),8,(x,y,0));turn(b,crv([(.04*s,.17*s),(.16*s,.16*s),(.175*s,.2*s),(.13*s,.29*s),(.05*s,.335*s)],2)+[(.001,.34*s)],lambda p,s=s:h('e0473a') if p.z>.18*s else h('fff3e0'),14,(x,y,0))
        for i in range(6):a=i*1.1+.3;q=(.06+.07*(i%2))*s;b.ball((x+math.cos(a)*q,y+math.sin(a)*q,(.335-.9*q*q/s/s*3.2)*s),(.022*s,.022*s,.012*s),wh,5,3)
@item('peb',.2)
def _(b):
    for i,(x,y,r) in enumerate(((0,0,.13),(.2,.07,.09),(-.1,.18,.075),(.05,-.18,.06),(-.2,-.03,.05))):rock2(b,i+3,(r,r*.9,r*.75),(x,y,r*.2),('8d8f8c','dedace'),None,10,7)
    for i in range(8):a=i*.8;blade(b,math.cos(a)*.2,math.sin(a)*.2,.12+.08*R(),a,h('7fbf4a','leaf'),.016,.08)
@item('stump',.3)
def _(b):
    k=h('7a5436');turn(b,crv([(.62,-.12),(.5,.0),(.4,.12),(.36,.3),(.345,.48),(.325,.505)],3),lambda p:mixc(k,h('4f3524','woodz'),.5*(.5+.5*math.sin(math.atan2(p.y,p.x)*17+p.z*4))),40,f=lambda a,z:1+.1*math.sin(a*5+.4)*ease(.3,0,z)+.02*math.sin(a*17));b.tube([(0,0,.49),(0,0,.512)],.325,h('efc88c'),24)
    for q in(.06,.13,.2,.27):b.tube(ringP(q,.513,23,e=(1,.95)),.008,h('b8854c'),4,cap=False)
    for i,(x,y,H) in enumerate(((-.2,.05,.42),(-.15,.14,.3),(-.24,-.06,.34),(-.1,.2,.2))):sect(b,[[(x+dx,y+dy,.5) for dx,dy in((-.05,-.04),(.05,-.03),(.0,.05))],[(x+.02+dx*.1,y+dy*.1,.5+H) for dx,dy in((-.05,-.04),(.05,-.03),(.0,.05))]],h('efc88c'))
    for i in range(6):a=i*1.05;b.ball((math.cos(a)*.44,math.sin(a)*.44,.1),(.13,.13,.07),h('7fb04a','leaf'),8,5)
@item('fire',.2)
def _(b):
    for i in range(10):a=i/10*TAU;rock2(b,i+1,(.17+.03*R(),.15,.14),(math.cos(a)*.64,math.sin(a)*.64,.05),('7d8488','c9c8be'),None,12,8)
    b.ball((0,0,.0),(.52,.52,.07),h('3a302a','stone'),18,6)
    for i in range(5):a=i*TAU/5+.2;c,s=math.cos(a),math.sin(a);b.tube([(c*.52,s*.52,.05),(c*.06,s*.06,.42)],[.08,.06],mixc(BR,h('4a2c1a','woodz'),R()),10);b.tube([(c*.54,s*.54,.035),(c*.52,s*.52,.05)],.07,h('e3b77c'),10)
    for i in range(7):a=i*2.4;r=.1+.2*R();b.ball((math.cos(a)*r,math.sin(a)*r,.08),(.06,.06,.045),h('ff8a30','glow'),7,5)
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
    o=V3((3,1,2))
    def col(p):
        a=p.z+.16*nz(p*1.6+o,1,3);l=.5+.5*math.sin(p.z*9+2*nz(p*.9+o,1,2));q=mixc(mixc(h('a07a50','stone'),h('d8b684'),l*.6+.4*nz(p*2,1,2)),h('8a6844'),ease(.4,0,p.z)*.6);k=ease(.86,1.0,a)
        if k>.5:q=mixc(h('5f9f38'),h('a4d456'),.5+.9*nz(p*.9+o,1,3))
        q.m=MID['leaf'] if k>.5 else MID['stone'];return q
    turn(b,crv([(3.35,-.25),(3.05,.05),(2.75,.35),(2.62,.7),(2.45,1.0),(2.2,1.17),(1.6,1.24),(.8,1.27)],3)+[(.01,1.27)],col,54,f=lambda a,z:1+.13*nz(V3((math.cos(a)*1.4,math.sin(a)*1.4,z*.8))+o,1,4)*(1 if z<1.2 else .6))
    for i in range(9):a=i*.72+.3;rock2(b,i+2,(.36+.12*R(),.3,.3),(math.cos(a)*(2.75+.25*R()),math.sin(a)*(2.75+.2*R()),.16),('868a88','d6d2c6'),'7fb04a',14,10)
    for i in range(22):
        a=i*2.4;r=2.2*math.sqrt((i+5)/28);z=1.27-.1*ease(1.6,2.3,r);petal(b,(math.cos(a)*r,math.sin(a)*r,z+.06),[wh,h('ffd84a'),h('ff9dbb')][i%3],1.1,5)
@item('pole',.1)
def _(b):b.tube([(0,0,1.2),(0,0,4.4)],.05,CR,10);b.ball((0,0,4.45),(.1,.1,.1),YL,10,8)
@item('tea',.15)
def _(b):
    c=h('e0473a');lathe(b,[(.02,.03),(.24,.03),(.3,.16),(.34,.45),(.31,.45),(.28,.38),(.02,.38)],lambda z,a:h('7a3f1c') if z>.37 and z<.385 else c,26);b.tube(ring(.325,.45,27),.022,CR,6,cap=False);b.tube([(.3,0,.36),(.47,0,.36),(.5,0,.22),(.4,0,.14),(.28,0,.14)],.035,c,8);b.tube([(0,0,.0),(0,0,.035)],[.38,.44],CR,26);b.tube([(0,0,.375),(0,0,.385)],.285,h('8a4a20'),20)
@item('drop',.1,False)
def _(b):b.ball((0,0,.3),(.26,.26,.3),lambda p:mixc(h('2f9fe0'),h('c8f0ff'),min(1,max(0,(p.z+p.x*.6)*1.1))),20,16,lambda u:1+(.75*max(0,u.z)**4))
# 날아오고 굴러오는 것
@item('plank',.1)
def _(b):
    for y,x0,x1 in((-.15,-.74,.7),(.0,-.7,.76),(.15,-.76,.66)):rbox(b,((x0+x1)/2,y,0),(x1-x0,.135,.055),.014,mixc(h('c48a50'),h('e0ae74','wood'),R()),1)
    for x in(-.45,.42):rbox(b,(x,0,.05),(.12,.5,.045),.012,h('9a6230'),1);[b.ball((x,y,.078),(.018,.018,.01),h('5a626c','metal'),6,4) for y in(-.16,0,.16)]
@item('branch',.1)
def _(b):
    b.tube(crv([(-.78,.02,0),(-.3,.0,.05),(.2,.06,.04),(.72,-.05,0)],3),[.095,.09,.085,.08,.075,.068,.06,.05,.04,.03],BR,9);b.tube([(-.1,.03,.05),(.1,.22,.1),(.28,.42,.1)],[.055,.035,.015],BR,7);b.tube([(.15,0,.03),(.35,-.2,-.02),(.48,-.38,-.05)],[.05,.03,.012],BR,7)
    for x,y in((.3,.42),(.74,-.05),(.48,-.38),(.5,.15)):leaves(b,(x,y,.04),.24,20,(h('4f9a35','leaf'),h('a8dc52','leaf')),.16,.85)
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
exec(_s[_s.rindex("bpy.ops.object.select_all(action='DESELECT')\nfor o in KEEP"):])
