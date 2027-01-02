# 「눈덩이가 커진다」에 붙는 것들을 Blender 로 만든다: <bpy 가 있는 파이썬> tools/make-arcade-roll.py <작업 폴더>
# 솔방울부터 달까지. 만드는 연장과 몇 조각은 make-arcade-glide3d.py 의 것을 그대로 쓴다. 바깥 모델이나 사진은 쓰지 않았다
import sys,pathlib
OUT=sys.argv[1];sys.argv=['x','-',OUT];src=(pathlib.Path(__file__).parent/'make-arcade-glide3d.py').read_text();exec(src[:src.index("if MODE=='parts':")])
S.world=bpy.data.worlds.new('w');wh=h('fbfdff');sn=h('f3f8fd');dk=h('2a2f38');KEEP=[];LOWS=[]
def keep(f,name=None):
    n0=len(ALL);f();new=ALL[n0:]
    if name:
        bpy.ops.object.select_all(action='DESELECT')
        for o in new:o.hide_render=False;o.select_set(True)
        bpy.context.view_layer.objects.active=new[0]
        if len(new)>1:bpy.ops.object.join()
        new[0].name=name;new=new[:1]
    KEEP.extend(new)
def item(name,dist=.3,ao=True,k=.75):
    def w(f):
        b=B();f(b);KEEP.append(b.done(name,ao,dist,k));LOWS.append((name,f));return f
    return w
V3=Vector
MAT(wood='8a5632 6e4024 c9965a 8a4a2c',cloth='e0473a',metal='5a626c 8d959d d7dde2 2c6a4e 35506a',rubber='2b2f38',snow='f4f9ff f3f8fd')
@item('cone',.05)
def _(b):
    b.ball((0,0,.5),(.27,.27,.46),h('6b4630','wood'),14,10);b.tube([(0,0,.93),(.02,0,1.06)],[.05,.035],h('6b4a30','wood'),7)
    for i in range(84):
        t=i/84;a=i*2.39996;z=.07+t*.86;r=.34*math.sin(math.pi*min(1,t*.84+.15))**.7;d=V3((math.cos(a),math.sin(a),0));e=V3((-d.y,d.x,0));p=d*r*.8+V3((0,0,z));s=.72+.5*math.sin(math.pi*t);c=mixc(h('a8713f','wood'),h('e0b47a'),R());c2=mixc(c,h('f2dcb0'),.35)
        V=[p-e*.07*s,p+e*.07*s,p+d*.1*s+e*.085*s+V3((0,0,.03)),p+d*.15*s+V3((0,0,.075)),p+d*.1*s-e*.085*s+V3((0,0,.03)),p+d*.06*s+V3((0,0,.07))];b.add(V,[(0,1,2,5),(0,5,4),(5,2,3),(5,3,4)],[c,c,c2,c2]);b.add(V,[(1,0,4,3),(1,3,2)],mixc(c,h('2a1a10'),.5))
@item('carrot',.1)
def _(b):
    o=h('ff8a2a');P=[(-.84,.012),(-.72,.05),(-.45,.1),(-.1,.15),(.3,.195),(.55,.2),(.66,.16),(.69,.08),(.68,.001)];M=Matrix.Rotation(math.pi/2,4,'Y');turn(b,[(r,z) for z,r in crv([(z,r) for z,r in P],3)],lambda p:mixc(o,h('d9601a'),.6*ease(.55,.9,math.sin(p.x*34+2*math.sin(p.x*9)))),22,(0,0,.2),M=M,f=lambda a,z:1-.035*max(0,math.sin(z*34+a)))
    for i in range(6):a=i*1.9;x=-.5+i*.18;b.tube([(x,math.cos(a)*.1,.2+math.sin(a)*.1),(x-.05,math.cos(a)*.24,.2+math.sin(a)*.2)],[.006,.002],h('ffb870'),3)
    for i in range(9):
        a=i*2.4;q=.1+.16*(i%3);E=V3((1.12+.1*(i%3),math.cos(a)*q*1.6,.2+math.sin(a)*q*1.3+.06));g=mixc(h('4f9a3a','leaf'),h('a6d65a'),R());b.tube(crv([(.64,math.cos(a)*.05,.2+math.sin(a)*.05),(.9,math.cos(a)*q*.8,.2+math.sin(a)*q*.8),E],3),[.028,.024,.02,.016,.012,.009,.005],g,6)
        for k in range(5):t=.45+k*.13;p=V3((.64,0,.2)).lerp(E,t);[b.ball(p+V3((.02,s*.055,.02)),(.05,.042,.016),g,6,4,M=Matrix.Rotation(s*.6,4,'Z')) for s in(-1,1)]
@item('mitten',.2)
def _(b):
    c=h('e5382c','cloth');w=h('fff6e4','cloth');rb=lambda u:1+.02*math.sin(u.y*40)
    def col(p):
        k=math.hypot(p.x-.28,p.y)+.05*math.cos(6*math.atan2(p.y,p.x-.28));return w if p.z>.36 and (k<.07 or abs(k-.2)<.035) else c
    b.ball((.25,0,.3),(.56,.37,.22),col,34,24,rb);b.ball((.08,.4,.3),(.31,.155,.15),c,18,12,M=Matrix.Rotation(.75,4,'Z'));M=Matrix.Rotation(-math.pi/2,4,'Y');turn(b,[(.27,.18),(.32,.24),(.345,.5),(.35,.72),(.31,.76),(.24,.7)],w,48,(0,0,.3),M=M,f=lambda a,z:1+.035*math.sin(a*16),cap=(False,False));b.ball((-.66,0,.3),(.02,.24,.24),h('7a1f18'),16,10);b.tube([(-.34,math.cos(a)*.34,.3+math.sin(a)*.34) for a in np.linspace(0,TAU,33)],.03,c,6,cap=False)
@item('hat',.3)
def _(b):
    c=h('2f86c4','cloth');w=h('fff8ea','cloth')
    def col(p):
        q=(p.z*9+.35*abs(((math.atan2(p.y,p.x)/TAU*14)%1)*2-1))%2;return w if .8<q<1.35 else c
    turn(b,crv([(.6,.24),(.62,.44),(.56,.68),(.36,.9),(.02,1.0)],6),col,56,cap=(False,True),f=lambda a,z:1+.02*math.sin(a*28));turn(b,[(.56,.02),(.655,.05),(.69,.16),(.68,.3),(.6,.34)],h('e5382c','cloth'),56,cap=(False,False),f=lambda a,z:1+.028*math.sin(a*28));b.ball((0,0,.06),(.54,.54,.02),h('173a56'),20,6);pom(b,(0,0,1.16),.23,h('ffffff','fur'),30)
@item('bucket',.4)
def _(b):
    c=h('3f9fb8','metal');turn(b,[(.001,0),(.42,0),(.43,.03),(.58,.97),(.61,.98),(.61,1.02),(.57,1.03),(.41,.06),(.001,.05)],c,26);[turn(b,[(r_,z),(r_+.02,z+.015),(r_+.005,z+.05)],h('2b7690','metal'),26,cap=(False,False)) for r_,z in((.455,.15),(.55,.75))];b.tube(crv([(0,-.6,.95),(.3,-.42,.55),(.42,0,.38),(.3,.42,.55),(0,.6,.95)],4),.02,h('c9ced3','metal'),6);b.ball((0,0,.96),(.55,.55,.26),sn,22,10,lambda u:1+.06*nz(u*3,1,2))
@item('shovel',.3)
def _(b):
    b.tube(crv([(-1,0,.1),(-.3,0,.09),(.45,0,.17)],3),.045,h('c98a4a','wood'),12);r=h('e5382c','gloss');[b.tube([(-1.0,0,.1),(-1.16,s*.17,.1)],.035,r,8) for s in(-1,1)];b.tube([(-1.17,-.2,.1),(-1.17,.2,.1)],.045,r,12);b.tube([(.28,0,.14),(.55,0,.175)],[.06,.075],r,12);N=12;G=[]
    for up in(0,.028):
        for i in range(N+1):
            x=i/N;G.append([(.45+.75*x,(j/8-.5)*.76*(ease(-.15,.3,x)*.3+.7),.09+up+.16*abs((j/8-.5)*2)**2.6+.1*(1-ease(0,.35,x))+.035*math.sin((j/8)*math.pi*5)**2*(.2<x<.85)) for j in range(9)])
    sect(b,G[:N+1],r,closed=False,cap=(False,False),flip=True);sect(b,G[N+1:],r,closed=False,cap=(False,False));b.tube([(1.2,(j/8-.5)*.76,.105+.16*abs((j/8-.5)*2)**2.6) for j in range(9)],.022,h('d9dee3','metal'),6)
@item('cat',.25)
def _(b):cat2(b)
@item('penguin',.3)
def _(b):
    k=h('2f3c52','fur');y=h('ffab2e','gloss');w=h('fffdf6','fur');g=h('ffd98a','fur')
    def c(p):return mixc(k,w,ease(.06,.12,p.x-.55*max(0,abs(p.y)-.16)-.25*max(0,p.z-.95)))
    torso_=[(.001,.08),(.27,.09),(.38,.22),(.425,.48),(.4,.78),(.31,1.02),(.26,1.14)];turn(b,crv(torso_,4),c,30,cap=(False,True))
    def hc(p):
        m=p-V3((0,0,1.36));e=min(math.hypot(m.y-.115,m.z-.05),math.hypot(m.y+.115,m.z-.05));return mixc(k,w,ease(.155,.125,e)*ease(.02,.1,m.x)) if m.z>-.13 else mixc(k,w,ease(.08,.16,m.x))
    b.ball((.02,0,1.36),(.32,.335,.31),hc,34,24)
    for s in(-1,1):
        b.ball((.285,s*.125,1.42),(.04,.046,.058),h('15110f','gloss'),12,9);b.ball((.318,s*.113,1.445),(.012,.015,.018),h('ffffff','glow'),6,5);b.ball((.27,s*.21,1.3),(.03,.05,.035),h('ffb3a6'),8,6)
        b.ball((-.02,s*.45,.72),(.15,.055,.38),k,14,12,lambda u:1-.2*ease(-.2,-1,u.z),Matrix.Rotation(-s*.42,4,'X'));b.ball((.13,s*.17,.055),(.22,.14,.06),y,16,8,lambda u:1+.13*max(0,math.cos(math.atan2(u.y,u.x)*3*1.0))*ease(.2,.8,u.x))
    b.ball((.35,0,1.31),(.13,.085,.045),y,14,8);b.ball((.33,0,1.27),(.09,.06,.03),h('e07f12','gloss'),10,6)
    b.tube([(-.34,0,.14),(-.5,0,.08)],[.12,.03],k,10)
    r=h('e5382c','cloth');r2=h('fff3e0','cloth');[b.tube([(math.cos(a)*rr,math.sin(a)*rr*1.04,z+.01*math.sin(a*3)) for a in np.linspace(0,TAU,29)],t,r,9,cap=False) for z,rr,t in((1.07,.325,.062),(1.14,.3,.055))]
    for i in range(5):b.box((.37-.006*i,.17+.01*i,1.0-i*.075),(.04,.13,.077),r if i%2==0 else r2,(0,.1,0))
@item('sled',.4)
def _(b):
    r=h('e5382c','gloss')
    for i in range(5):
        y=-.36+i*.18;q=1.0-.1*abs(i-2)/2;rbox(b,(.0+.02,y,.36),(1.95*q,.155,.055),.022,mixc(h('d99a55','wood'),h('b5743c'),R()*.6),2)
    for x in(-.62,.02,.66):rbox(b,(x,0,.305),(.1,.84,.07),.02,h('9a6230','wood'),1)
    for s in(-1,1):b.tube(crv([(-1.05,s*.36,.045),(0,s*.36,.04),(.75,s*.36,.05),(1.1,s*.36,.16),(1.24,s*.36,.38),(1.12,s*.36,.53),(.98,s*.36,.46)],4),.04,r,8);[b.tube([(x+d,s*.36,.05),(x,s*.34,.3)],.026,r,7) for x in(-.62,.02,.66) for d in(-.07,.07)]
    b.tube([(1.17,-.38,.5),(1.17,.38,.5)],.03,r,8);b.tube(crv([(1.17,-.34,.5),(1.5,-.16,.36),(1.66,0,.34),(1.5,.16,.36),(1.17,.34,.5)],4),.018,h('f2dcae','cloth'),5)
    k=h('4f8fd0','cloth');rbox(b,(-.35,0,.43),(.95,.78,.1),.045,k,3);[b.box((-.35+x,0,.482),(.07,.77,.008),h('fff6e4','cloth'),bev=0) for x in(-.26,0,.26)];[b.ball((-.35+x,y,.48),(.03,.03,.015),h('ffd23f'),7,5) for x in(-.13,.13) for y in(-.2,.2)]
@item('sheep',.25)
def _(b):sheep2(b,n=38)
@item('snowman',.5)
def _(b):
    f=lambda u:1+.03*nz(u*2.3,1,3)+.012*nz(u*9,1,2);[b.ball((0,0,z),(r,r,r*.93),sn,n,m,f) for z,r,n,m in((.52,.62,30,20),(1.27,.47,28,18),(1.88,.35,28,18))]
    b.tube(crv([(.3,0,1.88),(.5,.0,1.87),(.72,0,1.82)],3),[.075,.07,.062,.05,.036,.022,.006],h('ff8a2a'),11);dk_=h('22252c','gloss');br=h('6b4a30','wood')
    for s in(-1,1):
        b.ball((.31,s*.125,1.98),(.04,.048,.052),dk_,10,8);b.ball((.347,s*.113,2.0),(.01,.012,.014),h('ffffff','glow'),5,4);b.ball((.3,s*.2,1.83),(.03,.055,.035),h('ffb0a6','snow'),9,6)
        b.tube(crv([(0,s*.38,1.38),(.05,s*.62,1.46),(.1,s*.85,1.66),(.07,s*1.0,1.86)],3),[.04,.036,.033,.03,.027,.025,.022,.019,.012],br,7);[b.tube([p,q],[.018,.007],br,5) for p,q in(((.1,s*.85,1.66),(.2,s*.98,1.68)),((.07,s*.62,1.47),(.0,s*.72,1.62)))]
    for i in range(7):a=-1.0+i*.333;y=math.sin(a)*.17;b.ball((.305+.02*math.cos(a),y,1.775-.055*math.cos(a)),(.02,.021,.021),dk_,7,5)
    for z,x in((1.12,.455),(1.3,.47),(1.47,.43)):b.ball((x,0,z),(.03,.05,.05),h('e5382c','gloss'),10,7)
    g=h('2fa36b','cloth');g2=h('fff3e0','cloth');b.tube([(math.cos(a)*.34,math.sin(a)*.345,1.6+.012*math.sin(a*3)) for a in np.linspace(0,TAU,33)],.085,g,10,cap=False)
    for i in range(7):b.box((.38+.045*ease(0,4,i),.19+.012*i,1.53-i*.075),(.05,.16,.077),g if i%2 else g2,(0,.12-.05*i,0))
    dh=h('2b3240','cloth');turn(b,crv([(.46,2.13),(.47,2.15),(.3,2.17),(.262,2.22)],2)+[(.262,2.24),(.275,2.5),(.295,2.62),(.27,2.64),(.001,2.63)],dh,32,cap=(True,False),f=lambda a,z:1+(.025*math.cos(2*a) if z<2.18 else 0));turn(b,[(.27,2.19),(.285,2.2),(.287,2.3),(.27,2.31)],h('e5382c','cloth'),32,cap=(False,False));b.ball((.02,0,2.64),(.26,.25,.05),sn,16,7)
    b.ball((.12,.27,2.28),(.06,.04,.045),h('e5382c','gloss'),8,6);[b.ball((.16+.05*s,.28,2.33+.03*s),(.08,.02,.035),h('3f9a4a','leaf'),8,5,M=Matrix.Rotation(s*.5,4,'Y')) for s in(-1,1)]
@item('skier',.3)
def _(b):
    def gog(b):
        b.tube([(math.cos(a)*.325-.01,math.sin(a)*.33,1.55) for a in np.linspace(0,TAU,29)],.03,h('2b2f38','rubber'),6,cap=False);rbox(b,(.31,0,1.56),(.07,.36,.15),.06,h('ff8a2a','gloss'),4)
    person(b,dict(coat='ff6a3c',leg='2f4f8f',scarf='ffd23f',shoe='2b2f38',hc='6b4226',puff=5,tail='back',hat=lambda b:(beanie(b,'2f86c4','fff6e4','ffd23f'),gog(b)),short=True))
    for s in(-1,1):
        rd=h('18a0d8','gloss');b.tube([(x,s*.14,z) for x,z in crv([(-.95,.0),(0,-.01),(.9,.0),(1.2,.05),(1.38,.17)],4)],[.055]*12+[.05,.045,.04,.03,.012],rd,8);rbox(b,(.02,s*.14,.035),(.5,.13,.05),.02,h('2b2f38','rubber'),1)
        M=Matrix.Translation((0,s*.31,1.02))@Matrix.Rotation(-s*.32,4,'X')@Matrix.Rotation(-.95,4,'Y');c=h('ff6a3c','cloth');P=[M@V3(p) for p in((0,0,.04),(0,0,-.16),(.02,0,-.36))];b.tube(P,[.12,.115,.095],c,14);H=M@V3((.03,0,-.46));b.ball(H,(.09,.09,.1),h('2b2f38','cloth'),12,8);b.tube([H+V3((0,0,.1)),(H.x-.42,s*.52,-.02)],.016,h('d9dee3','metal'),6);b.tube(ringP(.07,.06,13,c=(H.x-.39,s*.51)),.01,h('2b2f38','rubber'),4,cap=False)
@item('bench',.5)
def _(b):
    w=lambda:mixc(h('c9803f','wood'),h('a5622c'),R()*.7);i_=h('2f6a58','metal')
    for i in range(4):rbox(b,(-.25+i*.17,0,.5),(.145,2,.055),.02,w(),1)
    for i in range(3):rbox(b,(-.4-.035*i,0,.72+i*.18),(.05,2,.145),.02,w(),1,Matrix.Rotation(-.18,4,'Y'))
    for s in(-1,1):
        y=s*.82;b.tube(crv([(.3,y,0),(.24,y,.2),(.3,y,.42),(.1,y,.46),(-.3,y,.46),(-.38,y,.62),(-.5,y,1.16)],3),.04,i_,8);b.tube(crv([(-.5,y,0),(-.36,y,.22),(-.32,y,.46)],3),.04,i_,8);b.tube(crv([(-.4,y,.78),(-.1,y,.84),(.22,y,.8),(.34,y,.68),(.28,y,.5)],3),.032,i_,8);b.tube([(-.4,y,.2),(.25,y,.2)],.025,i_,6)
    rbox(b,(0,0,.57),(.66,1.98,.12),.055,sn,3,f=lambda p:(p.x,p.y,p.z*(1+.35*nz(V3((p.x*2,p.y*2,0)),1,2))));rbox(b,(-.49,0,1.2),(.13,1.98,.1),.045,sn,2)
@item('deer',.5)
def _(b):
    c=h('a8703c','fur');lt=h('f4e4c6','fur');dk_=h('3a2618','gloss')
    def col(p):return mixc(c,lt,max(ease(1.0,.9,p.z),.85*ease(.5,.75,math.sin(p.x*11)*math.sin(p.y*15+p.z*9))*ease(1.25,1.35,p.z)*ease(.25,0,p.x)))
    torso(b,[(-.82,1.2,.05,.06),(-.76,1.18,.22,.25),(-.5,1.17,.3,.33),(-.05,1.12,.29,.31),(.35,1.16,.28,.33),(.6,1.28,.2,.27),(.72,1.38,.06,.08)],col,24)
    sect(b,[[(x+math.cos(a)*r*.9*math.cos(.5)-0,math.sin(a)*r*.85,z+math.cos(a)*r*.45) for a in np.linspace(0,TAU,19)[:-1]] for x,z,r in crv([(.5,1.25,.25),(.68,1.5,.2),(.82,1.75,.155),(.92,1.92,.14)],3)],lambda p:mixc(c,lt,ease(.78,.95,p.x)*ease(1.75,1.45,p.z)))
    torso(b,[(.72,2.0,.04,.04),(.78,2.0,.14,.15),(.92,2.0,.17,.175),(1.1,1.95,.13,.135),(1.27,1.91,.1,.1),(1.36,1.9,.03,.03)],lambda p:mixc(c,lt,ease(1.93,1.85,p.z)),20);b.ball((1.35,0,1.93),(.075,.08,.075),h('ff3a2c','gloss'),14,10)
    for s in(-1,1):
        b.ball((1.04,s*.125,2.03),(.045,.035,.055),h('15110f','gloss'),12,9);b.ball((1.07,s*.145,2.055),(.013,.01,.016),h('ffffff','glow'),5,4);b.ball((.82,s*.24,2.07),(.05,.15,.075),c,12,8,M=Matrix.Rotation(s*.35,4,'X'));b.ball((.85,s*.25,2.07),(.03,.1,.045),h('f0b8a0'),10,6,M=Matrix.Rotation(s*.35,4,'X'))
        an=h('f0dcb4','wood');b.tube(crv([(.86,s*.08,2.13),(.74,s*.26,2.4),(.76,s*.44,2.66),(.92,s*.5,2.92)],4),[.045,.043,.041,.04,.038,.036,.034,.032,.03,.027,.022,.016,.008],an,7);[b.tube(crv([p,q,r],3),[.032,.03,.027,.024,.02,.014,.006],an,6) for p,q,r in(((.77,s*.2,2.31),(.95,s*.24,2.4),(1.06,s*.24,2.56)),((.74,s*.38,2.56),(.56,s*.42,2.68),(.52,s*.44,2.86)))]
        for x in(.45,-.56):horse_leg(b,x,s*.16,1.1,c,dk_,.085,.02 if x<0 else 0)
    b.ball((-.84,0,1.32),(.1,.09,.15),lt,12,8);b.tube([(.62+math.cos(a)*.21,math.sin(a)*.215,1.55-math.cos(a)*.1) for a in np.linspace(0,TAU,27)],.05,h('e5382c','cloth'),8,cap=False);b.ball((.84,0,1.41),(.06,.06,.06),h('ffcf3f','metal'),10,8)
@item('fence',.5)
def _(b):
    for i in range(7):y=-1.8+i*.6;c=mixc(h('fff6e6','wood'),h('e0d2b8'),R()*.6);b.add([(x,y+p,z) for x in(.045,-.045) for p,z in((-.15,0),(.15,0),(.15,1.08),(0,1.3),(-.15,1.08))],[(0,1,2,3,4),(9,8,7,6,5)]+[((i_+1)%5,i_,5+i_,5+(i_+1)%5) for i_ in range(5)],c,smooth=False);b.ball((0,y,1.27),(.1,.15,.1),sn,12,7);b.ball((.05,y,.36),(.015,.02,.02),h('8a929a','metal'),5,4);b.ball((.05,y,.8),(.015,.02,.02),h('8a929a','metal'),5,4)
    for z in(.35,.8):rbox(b,(-.08,0,z),(.06,4.1,.14),.02,h('e6d8be','wood'),1);b.tube([(-.1,-2.0,z+.08),(-.1,0,z+.085),(-.1,2.0,z+.08)],.045,sn,6)
@item('igloo',.8)
def _(b):
    n=17;m=7
    for j in range(m):
        t0=j/m*math.pi/2;t1=(j+.93)/m*math.pi/2;q=max(4,int(n*math.cos(t0)))
        for i in range(q):
            a0=(i+(j%2)*.5)/q*TAU;a1=a0+TAU/q*.94;K=3;G=[];c=mixc(h('e4f1fd','snow'),h('b9d8f4'),R());am=(a0+a1)/2
            if j<3 and abs(math.atan2(math.sin(am),math.cos(am)))<.42:continue
            for (r,g) in((1.36,0),(1.47,0),(1.52,.06)):
                ta,tb=t0+g,t1-g;aa,ab=a0+g*.9,a1-g*.9;G.append([(r*math.cos(t)*math.cos(a),r*math.cos(t)*math.sin(a),r*math.sin(t)) for t,a in [(ta,aa+(ab-aa)*k/K) for k in range(K+1)]+[(tb,ab-(ab-aa)*k/K) for k in range(K+1)]])
            sect(b,G,c,cap=(False,True))
    turn(b,[(1.41*math.cos(t),1.41*math.sin(t)) for t in np.linspace(0,math.pi/2,9)],h('8fbce4','snow'),26,cap=(False,False))
    for j in range(9):a=-.12+j*(math.pi+.24)/9;M=Matrix.Rotation(a+.18-math.pi/2,4,'X');rbox(b,V3((1.72,0,.28))+M@V3((0,0,.66)),(1.0,.245,.2),.05,mixc(h('e4f1fd','snow'),h('b9d8f4'),R()),1,M)
    b.ball((1.5,0,.26),(.3,.54,.56),h('ffb765','glow'),16,10);rbox(b,(2.3,0,.02),(.9,1.0,.05),.02,h('c9803f','cloth'),1)
    b.tube([(.0,0,1.45),(0,0,2.2)],.03,h('c9803f','wood'),6);b.add([(0,0,2.18),(0,0,1.86),(-.55,.05,2.02)],[(0,1,2),(2,1,0)],h('e5382c','cloth'));turn(b,[(1.75,-.05),(1.7,.05),(1.45,.16)],sn,30,f=lambda a,z:1+.05*math.sin(a*5),cap=(False,False))
@item('car',.6)
def _(b):
    # 딱정벌레 같은 작은 차. 앞이 +x, 지붕에 썰매와 가방
    L=2.15;W=.98;c=h('ffc22e','gloss');G=h('3f6f88','glass');cr=h('d9dee3','metal');rb=h('2b2c30','rubber');t=lambda p:p
    def side(x):
        # (지붕 높이, 옆 너비)
        z=float(np.interp(x,[-2.15,-2.02,-1.6,-1.0,-.4,.3,.75,1.1,1.6,2.0,2.15],[.72,.95,1.16,1.5,1.72,1.7,1.45,1.12,1.02,.86,.62]));return z
    X=list(np.linspace(-2.12,2.12,30));G_=[]
    for x in X:
        q=ease(2.16,1.55,abs(x))*.35+.65;zt=side(x);g=[]
        P=[(-W*q,.34),(-W*q*1.03,.6),(-W*q,.9)]
        P+= [(-W*q*.97,min(zt-.06,1.06)),(-W*q*.82,max(min(zt-.06,1.06),zt-.2)),(-W*q*.68,zt-.04),(-W*q*.35,zt)];P=P+[(-a,z) for a,z in P[::-1]];G_.append([(x,y,z) for y,z in P])
    for i in range(len(G_)):
        pass
    sect(b,G_,c,closed=False,flip=True);b.add([V3(p) for g in G_ for p in(g[0],g[-1])],[(i*2+3,i*2+1,i*2,i*2+2) for i in range(len(G_)-1)],rb)
    for s in(-1,1):
        # 옆 창 둘, 앞뒤 창
        for x0,x1 in((-.98,-.2),(-.1,.72)):
            P=[]
            for x,k in((x0,0),(x1,0),(x1,1),((x0+x1)/2,1),(x0,1)):zt=side(x);z=1.1 if k==0 else zt-.17;y=W*(.985 if k==0 else .85);P.append((x+(0 if k==0 else (.06 if x<-.5 else -.06 if x>.5 else 0)),s*y,z))
            b.add(P,[(0,1,2,3,4) if s<0 else (4,3,2,1,0)],G,smooth=False);b.tube(P+P[:1],.018,cr,5,cap=False)
        for x in(-1.32,1.3):
            wheel(b,x,s*.83,.37,.37,.28,s,'f2e6cf',18);b.tube([(x+math.cos(a)*.46,s*(W-.02),.38+math.sin(a)*.46) for a in np.linspace(-.1,math.pi+.1,13)],.07,c,8)
        b.tube([(-.85,s*(W+.0),.42),(.85,s*(W+.0),.42)],.06,cr,7);b.box((-.02,s*(W+.005),.98),(.16,.03,.03),cr,bev=0);b.tube([(-.15,s*W*.99,.5),(-.15,s*W*.99,1.05)],.008,h('a8741a'),3)
        b.ball((1.93,s*.56,.76),(.16,.2,.2),cr,16,10);b.ball((2.0,s*.56,.76),(.13,.165,.165),h('fff6cf','glow'),14,9);b.ball((-2.05,s*.6,.82),(.06,.1,.14),h('ff3a2c','glow'),10,7);rbox(b,(.78,s*1.1,1.16),(.1,.18,.12),.04,c,2)
    for x0,x1,z0,z1 in((.74,1.06,1.45,1.17),(-1.02,-1.5,1.5,1.24)):
        d=1 if x0>0 else -1;V=[(x0+d*.03,-.66,z0+.01),(x0+d*.03,.66,z0+.01),(x1,.78,z1+.02),(x1,-.78,z1+.02)];b.add(V,[(3,2,1,0) if d>0 else (0,1,2,3)],G,smooth=False);b.tube(V+V[:1],.022,cr,5,cap=False)
    for d in(-1,1):b.tube([(d*2.12,-.86,.42),(d*2.24,-.4,.42),(d*2.24,.4,.42),(d*2.12,.86,.42)],.065,cr,8)
    rbox(b,(2.1,0,.6),(.08,.5,.12),.03,h('fff6e6','gloss'),1);[b.tube([(x,-.72,1.72),(x,-.68,1.8),(x,.68,1.8),(x,.72,1.72)],.022,cr,6) for x in(-.55,.3)]
    rbox(b,(-.25,.26,1.95),(.9,.5,.26),.05,h('8a5a34','cloth'),2);[rbox(b,(-.25+x,.26,1.95),(.06,.52,.28),.02,h('5a3820','cloth'),1) for x in(-.25,.25)];rbox(b,(-.05,-.35,1.93),(1.5,.38,.05),.02,h('d99a55','wood'),1);[b.tube(crv([(-.85,-.35+s*.17,1.85),(.6,-.35+s*.17,1.85),(.95,-.35+s*.17,1.95),(.88,-.35+s*.17,2.08)],3),.025,h('e5382c','gloss'),6) for s in(-1,1)];rbox(b,(-.2,.26,2.1),(.8,.44,.07),.03,sn,2)
@item('snowfir',.5)
def _(b):fir2(b,1.45,4.6,6,1.15)
@item('plow',.3)
def _(b):
    # 눈 치우는 큰 차. 앞이 +x
    y=h('ff9a2a','gloss');dk_=h('2b2f36','rubber');gl=h('33566b','glass');G=[]
    rbox(b,(-.2,0,.78),(4.6,1.5,.3),.06,dk_,1);rbox(b,(-1.0,0,1.5),(2.7,1.95,1.05),.08,h('3d7fb8','gloss'),2,f=lambda p:(p.x*(1+.06*ease(-.5,.5,p.z)),p.y*(1+.08*ease(-.5,.5,p.z)),p.z));[rbox(b,(-2.1+i*.55,s*1.0,1.5),(.1,.08,.95),.02,h('2f6a9c','gloss'),1) for i in range(5) for s in(-1,1)];b.ball((-1.0,0,1.95),(1.35,.95,.55),sn,24,12,lambda u:1+.12*nz(u*3,1,3))
    rbox(b,(1.3,0,1.65),(1.5,2.0,1.75),.2,y,4,f=lambda p:(p.x-.18*ease(0,.9,p.z)*(1 if p.x>0 else 0),p.y*(1-.06*ease(.1,.9,p.z)),p.z));rbox(b,(2.0,0,1.98),(.08,1.66,.72),.04,gl,3,Matrix.Rotation(-.2,4,'Y'));[b.tube([(2.12,y0,1.62),(2.02,y0-.4,2.1)],.018,dk_,5) for y0 in(0,.65)]
    for s in(-1,1):
        rbox(b,(1.3,s*.965,2.0),(.85,.08,.6),.04,gl,3);rbox(b,(1.3,s*1.0,1.25),(.95,.03,.5),.015,h('ffb45a','gloss'),1);b.box((1.0,s*1.03,1.55),(.2,.04,.04),h('d9dee3','metal'),bev=0);b.ball((2.05,s*.72,1.15),(.06,.17,.14),h('fff6cf','glow'),12,8);b.tube([(1.9,s*1.0,2.0),(2.1,s*1.25,2.0)],.025,dk_,6);rbox(b,(2.1,s*1.28,1.85),(.06,.2,.4),.03,dk_,2)
        for x in(-1.9,-.9,1.35):wheel(b,x,s*.82,.48,.48,.34,s,'f2c23a',20)
    rbox(b,(1.25,0,2.6),(1.1,1.5,.14),.06,sn,3);[(turn(b,[(.12,0),(.11,.14),(.07,.2),(.001,.21)],h('ff6a1f','glow'),14,(1.3,s*.55,2.66))) for s in(-1,1)];b.tube([(.42,.8,1.6),(.42,.8,2.9)],.06,h('c9d0d6','metal'),8)
    n=14;L=[]
    for o in(0,.08):L.append([(3.1-(.52+o)*math.cos(a),.72+(.74+o)*math.sin(a)) for a in np.linspace(-1.2,1.15,n)])
    P=L[0]+L[1][::-1];sect(b,[[(x+.14*abs(y),y,z) for x,z in P] for y in np.linspace(-1.75,1.75,7)],h('e5382c','gloss'));[b.box((2.62+.14*abs(y),y,.72),(.1,.07,1.3),h('b02f1e','gloss')) for y in(-1.1,0,1.1)];b.box((3.0,0,.08),(.14,3.5,.1),h('d9dee3','metal'));[b.tube([(2.0,s*.45,.75),(2.66,s*.5,.7)],.08,dk_,7) for s in(-1,1)]
    for i in range(13):b.ball((3.15+.3*R(),-1.6+i*.27,.14+.2*R()),(.28+.2*R(),.25+.1*R(),.2+.22*R()),sn,10,7,lambda u:1+.15*nz(u*2+V3((i,0,0)),1,2))
@item('cabin',.6)
def _(b):
    # 통나무집. 앞이 +x
    w=6.0;d=4.6;ht=2.6;lg=lambda:mixc(h('b8783f','wood'),h('8a5228'),R()*.8);r=.17;n=int(ht/(2*r*.94));dk_=h('e6c48e','woodz');gbox(b,(0,0,ht/2),(d-.34,w-.34,ht),h('7a4a28','wood'),1.2)
    for j in range(n):
        z=.16+j*2*r*.94
        for s in(-1,1):
            b.tube([(s*(d/2-r),-w/2-.25,z),(s*(d/2-r),w/2+.25,z)],r,lg(),9);zz=z+r*.94;b.tube([(-d/2-.25,s*(w/2-r),zz),(d/2+.25,s*(w/2-r),zz)],r,lg(),9)
            for q in(-1,1):b.tube([(s*(d/2-r),q*(w/2+.245),z),(s*(d/2-r),q*(w/2+.262),z)],r*.8,dk_,9);b.tube([(q*(d/2+.245),s*(w/2-r),zz),(q*(d/2+.262),s*(w/2-r),zz)],r*.8,dk_,9)
    rh=2.0;ov=.6;a=math.atan2(rh,d/2);Ls=math.hypot(d/2+ov,rh*(d/2+ov)/(d/2))
    for s in(-1,1):
        b.add([(-d/2,s*(w/2-.1),ht),(d/2,s*(w/2-.1),ht),(0,s*(w/2-.1),ht+rh)],[(0,1,2) if s<0 else (2,1,0)],h('a5683a','woodz'),smooth=False);cx=s*(d/2+ov)/2;cz=ht+rh-rh*abs(cx)/(d/2);b.box((cx,0,cz+.06),(Ls,w+1.0,.14),h('6b4226','wood'),(0,s*a,0),bev=.03);N,M_=18,7;V=[]
        for j in range(M_+1):
            for i in range(N+1):y=(i/N-.5)*(w+1.05);q=j/M_;e=min(1,min(i,N-i)/1.5)*(min(1,(M_-j)/1.2));x=s*(d/2+ov+.12)*q;V.append((x,y,ht+rh-rh*abs(x)/(d/2)+.12+(.3+.1*nz(V3((y*.9,q*2+s*5,2)),1,2))*(.15+.85*e)))
        F=[(j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i) for j in range(M_) for i in range(N)];b.add(V,F if s<0 else [tuple(reversed(f)) for f in F],sn)
    for i in range(14):y=-3.3+i*.5+.15*R();l=.15+.45*R()**2;b.tube([(d/2+ov+.08,y,1.98),(d/2+ov+.08,y,1.98-l)],[.04,.004],h('d6ecfb','glass'),5)
    f=d/2;T_=h('fff2da','gloss');GL=h('ffd27a','glow')
    for y in(-1.75,1.75):rbox(b,(f+.06,y,1.4),(.16,1.15,1.1),.03,T_,1);b.box((f+.13,y,1.4),(.06,.92,.88),GL,bev=0);b.box((f+.17,y,1.4),(.04,.05,.88),T_,bev=0);b.box((f+.17,y,1.45),(.04,.92,.05),T_,bev=0);[rbox(b,(f+.1,y+s*.76,1.4),(.08,.3,1.1),.02,h('3f8a6a','wood'),1) for s in(-1,1)];rbox(b,(f+.2,y,.85),(.28,1.2,.2),.05,h('a5622c','wood'),1);rbox(b,(f+.2,y,.99),(.26,1.16,.12),.05,sn,2)
    rbox(b,(f+.08,0,1.05),(.16,1.2,2.1),.03,T_,1);rbox(b,(f+.15,0,1.0),(.08,.95,1.9),.03,h('d8453a','wood'),1);b.tube([(f+.24,math.cos(t)*.22,1.45+math.sin(t)*.22) for t in np.linspace(0,TAU,19)],.065,h('3f8a4a','leaf'),8,cap=False);b.ball((f+.28,0,1.22),(.05,.09,.07),h('ffd23f','gloss'),8,6);rbox(b,(f+.6,0,.1),(1.0,1.8,.2),.04,h('9a6230','wood'),1)
    for z in range(5):rbox(b,(-.9,1.5,ht+.9+z*.42),(.72+.03*(z%2),.72+.03*(z%2),.4),.07,mixc(h('a8a297','stone'),h('857f76'),R()),1)
    rbox(b,(-.9,1.5,ht+3.05),(.86,.86,.2),.08,sn,2);b.ball((0,0,ht+rh*.35),(.01,.01,.01),T_,4,3);[b.ball((-f-.0+.25*(i%2),-w/2-.35-.0,.2+.0*i),(.3,.2,.2),sn,8,6) for i in range(2)]
@item('bus',.8)
def _(b):
    bus2(b,7.6,2.3,'e2452f',sn_=sn)
    rbox(b,(-1.2,0,3.0),(2.6,1.5,.1),.03,h('5a3820','wood'),1);[rbox(b,(x,y,3.25),(.75,.5,.42),.05,c,2) for x,y,c in((-2.0,.3,h('3f7fb0','cloth')),(-1.15,-.3,h('f2b632','cloth')),(-.4,.25,h('8a5a34','cloth')))]
@item('boat',.3)
def _(b):sailboat(b,4.2,'fffaf0','2f7fc0',('fffdf6','ff7a3c'),4.6)
@item('mill',1.2)
def _(b):
    w=h('fbf3e0');r=h('d8503a','brick');turn(b,[(1.95,0),(1.95,.9)],h('b0a492','brick'),10);turn(b,[(1.85,.9),(1.72,2.2),(1.58,3.6),(1.45,5.0),(1.34,6.4)],w,10);turn(b,crv([(1.58,6.35),(1.6,6.5),(1.38,7.1),(.85,7.7),(.15,7.95)],2)+[(.001,7.95)],r,20);turn(b,crv([(1.3,7.3),(1.0,7.72),(.5,8.04),(.06,8.12)],3),sn,20,cap=(False,True));b.tube([(0,0,7.1),(2.25,0,7.3)],.17,h('6a4528','wood'),10)
    for z,a in((2.0,0),(4.2,0),(3.2,1.5),(5.2,-1.2),(2.6,-1.7)):q=1.84-.1*z;M=Matrix.Rotation(a,4,'Z');rbox(b,M@V3((q,0,z)),(.16,.8,1.0),.04,wh,1,M);rbox(b,M@V3((q+.06,0,z)),(.14,.56,.76),.03,h('ffd27a','glow') if z<3 else h('3d6178','glass'),1,M);rbox(b,M@V3((q+.12,0,z-.54)),(.24,.86,.12),.05,sn,1,M)
    turn(b,[(2.5,3.2),(2.5,3.32),(1.6,3.32)],h('9a6230','wood'),20);b.tube(ringP(2.42,3.95,21),.05,h('9a6230','wood'),6,cap=False);[b.tube([(math.cos(a)*2.42,math.sin(a)*2.42,3.3),(math.cos(a)*2.42,math.sin(a)*2.42,3.95)],.04,h('9a6230','wood'),5) for a in np.linspace(0,TAU,15)[:-1]];turn(b,[(2.5,3.34),(2.3,3.44),(1.65,3.42)],sn,20,cap=(False,False));rbox(b,(1.88,0,.95),(.2,1.1,1.8),.05,h('8a4a2c','wood'),2)
    wd=h('7a5232','wood');H=(2.25,0,7.3);b.ball(H,(.28,.28,.28),wd,12,8)
    for k in range(4):
        M=Matrix.Translation(H)@Matrix.Rotation(k*math.pi/2+.35,4,'X');P=lambda *p:tuple(M@V3(p));b.tube([P(0,0,0),P(0,0,4.9)],[.11,.06],wd,8);[b.tube([P(0,-.15,z),P(0,1.05,z)],.035,wd,5) for z in np.linspace(1.1,4.8,7)];[b.tube([P(0,y,1.1),P(0,y,4.8)],.035,wd,5) for y in(.45,1.05)];V=[P(.05,.02,1.12),P(.12,1.0,1.12),P(.12,1.0,4.78),P(.05,.02,4.78)];b.add(V,[(0,1,2,3),(3,2,1,0)],h('fffaf0','cloth') if k%2 else h('ff9a5a','cloth'),smooth=False)
@item('whale',1.5)
def _(b):
    c=h('3f86c4','skin');w=h('f2f8fb','skin');c2=h('2b6aa8','skin')
    def col(p):
        g=.25*ease(.6,.9,math.sin(p.y*9+.6*math.sin(p.x)))*ease(1.3,1.0,p.z)*ease(-.5,.5,p.x);k=ease(1.5,1.3,p.z-.05*(p.x-2)+.1*math.sin(p.x*2))*ease(-3.2,-1.8,p.x);return mixc(mixc(mixc(c,c2,ease(2.3,3.4,p.z)),w,k),h('a8c8dc'),g*k)
    torso(b,[(5.0,1.75,.06,.06),(4.85,1.8,.75,.7),(4.1,1.9,1.5,1.35),(2.6,1.98,1.95,1.75),(.8,1.95,1.95,1.75),(-1.2,2.0,1.6,1.4),(-3.0,2.35,1.05,.9),(-4.6,2.95,.55,.5),(-5.9,3.8,.24,.26),(-6.3,4.2,.08,.1)],col,36,4)
    for s in(-1,1):
        sect(b,[[(-6.2-.15*q+ch*math.cos(a)-1.0*q**2*.9,s*q*2.2,4.15+.5*math.sin(q*2.4)*.9+.11*(1-q*.8)*math.sin(a)) for a in np.linspace(0,TAU,13)[:-1]] for q,ch in((0,.35),(.25,.62),(.55,.6),(.85,.34),(1.0,.05))],c2,flip=s>0)
        sect(b,[[(2.0-1.5*q**1.3+ch*math.cos(a),s*(1.75+1.7*q),1.15-.75*q+.13*(1-q*.7)*math.sin(a)) for a in np.linspace(0,TAU,13)[:-1]] for q,ch in((0,.62),(.3,.66),(.65,.5),(.9,.26),(1.0,.05))],c2,flip=s>0)
        b.ball((3.55,s*1.68,1.98),(.2,.12,.24),h('15110f','gloss'),14,10);b.ball((3.64,s*1.78,2.08),(.06,.04,.07),h('ffffff','glow'),6,5);b.tube(crv([(4.75,s*.75,1.5),(4.1,s*1.42,1.42),(3.3,s*1.72,1.52),(2.95,s*1.8,1.72)],4),.035,h('1f4f80'),5);b.ball((3.25,s*1.74,1.62),(.2,.08,.13),h('ff9fa8'),10,6)
    sect(b,[[(-2.5-.5*q+ch*math.cos(a),.1*(1-q)*math.sin(a),3.1+.75*q) for a in np.linspace(0,TAU,11)[:-1]] for q,ch in((0,.55),(.5,.35),(1,.05))],c2)
    wt=h('dff3ff','glass')
    for i in range(10):a=i/10*TAU;q=.8+.3*(i%2);b.tube(crv([(1.7,0,3.7),(1.7+math.cos(a)*.2,math.sin(a)*.2,4.9),(1.7+math.cos(a)*.7*q,math.sin(a)*.7*q,5.4),(1.7+math.cos(a)*1.3*q,math.sin(a)*1.3*q,4.8)],3),[.14,.16,.17,.16,.15,.14,.13,.12,.1,.06],wt,7)
@item('church',1.5)
def _(b):
    w=h('fbf4e6');r=h('4f74a0','brick');T_=h('fffaf0','gloss');GL=h('ffc866','glow');gbox(b,(-1,0,2.5),(9,5,5),w,1.0);b.box((-1,0,.3),(9.3,5.3,.6),h('b0a898','brick'),bev=.05)
    rh=3.7;hw=2.5;ov=.5;a=math.atan2(rh,hw);Ls=math.hypot(hw+ov,rh*(hw+ov)/hw)
    for s in(-1,1):
        cy=s*(hw+ov)/2;cz=5+rh-rh*abs(cy)/hw;b.box((-1,cy,cz+.1),(9.9,Ls,.2),r,(-s*a,0,0),bev=.04);N,M_=14,7;V=[]
        for j in range(M_+1):
            for i in range(N+1):x=-1+(i/N-.5)*9.95;q=j/M_;e=min(1,min(i,N-i)/1.5)*min(1,(M_-j)/1.3);y=s*(hw+ov*.55)*q;V.append((x,y,5+rh-rh*abs(y)/hw+.24+(.32+.12*nz(V3((x*.7,q*2+s*5,3)),1,2))*(.08+.92*e)))
        F=[(j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i) for j in range(M_) for i in range(N)];b.add(V,F if s>0 else [tuple(reversed(f)) for f in F],sn)
        b.add([(-5.5 if s<0 else 3.5,-hw,5),(-5.5 if s<0 else 3.5,hw,5),(-5.5 if s<0 else 3.5,0,5+rh)],[(2,1,0) if s<0 else (0,1,2)],w,smooth=False)
        for i in range(4):
            x=-4.3+i*2.05;rbox(b,(x,s*2.5,2.6),(1.15,.2,2.2),.05,T_,1);M=Matrix.Rotation(-s*math.pi/2,4,'X');turn(b,[(.575,-.1),(.575,.1),(.001,.1)],T_,20,(x,s*2.5,3.7),M=M);b.box((x,s*2.6,2.6),(.8,.06,2.0),GL,bev=0);turn(b,[(.4,.1),(.4,.13),(.001,.13)],GL,18,(x,s*2.5,3.6),M=M);[b.box((x,s*2.645,2.1+k*.55),(.8,.03,.05),T_,bev=0) for k in range(4)];b.box((x,s*2.645,2.75),(.05,.03,2.3),T_,bev=0);rbox(b,(x,s*2.68,1.48),(1.3,.3,.16),.07,sn,2)
            if i<3:rbox(b,(x+1.02,s*2.75,1.9),(.4,.6,3.8),.06,T_,1);rbox(b,(x+1.02,s*2.78,3.85),(.46,.66,.16),.07,sn,2)
    gbox(b,(4.7,0,4.7),(3.1,3.1,9.4),w,1.0);[b.box((4.7,0,z),(3.35,3.35,.24),T_,bev=.04) for z in(5.9,9.3)];[b.box((4.7+p*1.5,q*1.5,4.7),(.3,.3,9.2),T_,bev=.03) for p in(-1,1) for q in(-1,1)]
    G=[]
    for z,q in((9.4,1.85),(10.0,1.45),(12.5,.75),(15.2,.05)):G.append([(4.7+q*math.cos(t)*(1.25 if z<9.5 else 1.08),q*math.sin(t)*(1.25 if z<9.5 else 1.08),z) for t in [k*math.pi/4+math.pi/8 for k in range(8)]])
    sect(b,G,r,cap=(True,True));G=[]
    for z,q in((10.1,1.5),(10.8,1.32),(12.5,.82),(14.0,.42)):G.append([(4.7+math.cos(t)*q*1.1-.0,math.sin(t)*q*1.1,z+.1*math.sin(t*5)) for t in np.linspace(.6,3.4,10)])
    sect(b,G,sn,closed=False,cap=(False,False));b.ball((4.7,0,15.3),(.2,.2,.2),h('ffcf3f','metal'),12,8);b.tube([(4.7,0,15.3),(4.7,0,16.5)],.07,h('ffcf3f','metal'),7);b.tube([(4.7,-.38,16.05),(4.7,.38,16.05)],.07,h('ffcf3f','metal'),7)
    for s in(-1,1):
        M=Matrix.Rotation(-s*math.pi/2,4,'X');turn(b,[(.95,.0),(.95,.12),(.82,.16),(.8,.08),(.001,.08)],h('ffcf3f','metal'),28,(4.7,s*1.56,7.6),M=M);turn(b,[(.8,.1),(.4,.1),(.001,.1)],h('fffdf4'),26,(4.7,s*1.56,7.6),M=M);b.tube([(4.7,s*1.7,7.6),(4.7,s*1.7,8.15)],.045,dk,5);b.tube([(4.7,s*1.7,7.6),(5.1,s*1.7,7.45)],.055,dk,5)
    f=6.25;rbox(b,(f,0,1.5),(.2,1.9,3.0),.05,T_,1);M=Matrix.Rotation(math.pi/2,4,'Y');turn(b,[(.95,-.1),(.95,.1),(.001,.1)],T_,22,(f,0,3.0),M=M);rbox(b,(f+.08,0,1.35),(.14,1.45,2.7),.04,h('a8502f','woodz'),1);turn(b,[(.72,.12),(.72,.16),(.001,.16)],h('a8502f','wood'),20,(f,0,2.7),M=M);b.box((f+.17,0,1.5),(.03,.05,3.0),dk,bev=0);turn(b,[(.75,.0),(.75,.12),(.62,.16)],T_,24,(f,0,5.0),M=M,cap=(False,False));turn(b,[(.64,.1),(.001,.1)],GL,20,(f,0,5.0),M=M);[b.tube([(f+.14,0,5.0),(f+.14,math.cos(t)*.62,5.0+math.sin(t)*.62)],.035,T_,5) for t in np.linspace(0,TAU,9)[:-1]];rbox(b,(f+.9,0,.12),(1.7,2.4,.24),.05,h('b0a898','stone'),1)
@item('light',1.5)
def _(b):
    R_=h('f0402c','gloss');W_=h('fffaf0','gloss');Z=np.linspace(.6,13.2,8);rr=lambda z:2.15-.085*z+.25*ease(3,0,z)
    for i in range(7):turn(b,[(rr(z),z) for z in np.linspace(Z[i],Z[i+1],4)],R_ if i%2==0 else W_,30,cap=(False,False))
    turn(b,[(1.05,13.1),(1.75,13.5),(1.8,13.7),(1.0,13.72)],h('3d444f','metal'),28);b.tube(ringP(1.68,14.6,29),.055,W_,6,cap=False);b.tube(ringP(1.68,14.15,29),.035,W_,5,cap=False);[b.tube([(math.cos(a)*1.68,math.sin(a)*1.68,13.7),(math.cos(a)*1.68,math.sin(a)*1.68,14.6)],.045,W_,5) for a in np.linspace(0,TAU,15)[:-1]]
    turn(b,[(.72,13.7),(.72,15.6)],h('fff0a8','glow'),20,cap=(False,False));turn(b,[(1.0,13.7),(1.0,14.0)],R_,20,cap=(False,False));[b.tube([(math.cos(a)*.98,math.sin(a)*.98,13.9),(math.cos(a)*.98,math.sin(a)*.98,15.6)],.05,h('3d444f','metal'),5) for a in np.linspace(0,TAU,9)[:-1]];turn(b,crv([(1.3,15.5),(1.28,15.7),(.9,16.4),(.2,16.95)],3)+[(.001,16.97)],R_,26);b.ball((0,0,17.1),(.17,.17,.17),h('ffcf3f','metal'),10,8);b.tube([(0,0,17.2),(0,0,17.9)],.04,h('ffcf3f','metal'),5);turn(b,crv([(1.0,16.25),(.6,16.75),(.1,17.02)],3),sn,20,cap=(False,True))
    for z,a in((3.6,0),(6.8,.5),(10.0,-.4),(7.2,3.0)):q=rr(z);M=Matrix.Rotation(a,4,'Z');rbox(b,M@V3((q-.02,0,z)),(.24,.7,1.0),.06,W_,1,M);rbox(b,M@V3((q+.05,0,z)),(.2,.46,.76),.04,h('ffd27a','glow'),1,M);rbox(b,M@V3((q+.14,0,z-.55)),(.3,.8,.14),.06,sn,1,M)
    rbox(b,(2.2,0,1.55),(.4,1.3,2.1),.08,W_,2);rbox(b,(2.36,0,1.45),(.2,.95,1.8),.05,h('2f86c4','wood'),2);rock2(b,5,(3.9,3.9,1.1),(0,0,-.05),('8f9aa4','dfe3e4'),None,30,14);[b.ball((math.cos(a)*q,math.sin(a)*q,.72),(1.0,.8,.3),sn,12,7,lambda u:1+.15*nz(u*2,1,2)) for a,q in((2.2,2.6),(3.6,2.5),(5.0,2.7))]
@item('wheel',1.5)
def _(b):
    c=h('fffaf0','metal');R0=8;z=9.6;CL=[h('ff4f3c','gloss'),h('ffc22e','gloss'),h('2fa8e0','gloss'),h('4fc07a','gloss'),h('ff8fb8','gloss'),h('9a7fe0','gloss')]
    for y in(-.7,.7):
        b.tube([(math.cos(a)*R0,y,z+math.sin(a)*R0) for a in np.linspace(0,TAU,49)],.15,c,6,cap=False);b.tube([(math.cos(a)*(R0-.9),y,z+math.sin(a)*(R0-.9)) for a in np.linspace(0,TAU,49)],.09,c,5,cap=False);b.tube([(math.cos(a)*R0*.3,y,z+math.sin(a)*R0*.3) for a in np.linspace(0,TAU,25)],.1,h('ff8fb8','gloss'),5,cap=False)
        for i in range(12):a=i/12*TAU;a2=a+TAU/24;b.tube([(0,y,z),(math.cos(a)*R0,y,z+math.sin(a)*R0)],.065,c,5);b.tube([(math.cos(a)*(R0-.9),y,z+math.sin(a)*(R0-.9)),(math.cos(a2)*R0,y,z+math.sin(a2)*R0),(math.cos(a2*2-a)*(R0-.9),y,z+math.sin(a2*2-a)*(R0-.9))],.05,c,4);b.ball((math.cos(a2)*R0,y*1.25,z+math.sin(a2)*R0),(.16,.1,.16),h('fff0a0','glow'),7,5)
        for s in(-1,1):b.tube([(0,y*1.9,z),(s*4.4,y*2.7,0)],[.2,.3],h('2f86c4','metal'),9);rbox(b,(s*4.4,y*2.7,.15),(1.1,1.0,.4),.1,h('b0a898','stone'),1)
        b.tube([(-2.2,y*2.25,z/2),(2.2,y*2.25,z/2)],.12,h('2f86c4','metal'),7)
    M=Matrix.Rotation(math.pi/2,4,'X');turn(b,[(.001,-1.6),(.7,-1.55),(.75,-1.4),(.5,-1.3),(.5,1.3),(.75,1.4),(.7,1.55),(.001,1.6)],h('ffcf3f','metal'),18,(0,0,z),M=M)
    for i in range(12):
        a=i/12*TAU;p=V3((math.cos(a)*R0,0,z+math.sin(a)*R0));q=CL[i%6];k=(p.x,p.y,p.z-1.25);b.tube([(p.x,-.75,p.z),(p.x,.75,p.z)],.1,c,6);b.tube([p,(p.x,0,p.z-.4)],.08,c,5);turn(b,crv([(.5,-.72),(.78,-.5),(.84,-.1)],3),q,16,k,cap=(True,True));turn(b,[(.78,-.1),(.78,.38)],h('bfe6f5','glass'),16,k,cap=(False,False));turn(b,crv([(.92,.36),(.88,.5),(.5,.78),(.05,.88)],2),q,16,k)
@item('plane',1.5)
def _(b):
    w=h('fbfdff','gloss');c=h('ff6a3c','gloss');cb=h('2f86c4','gloss');G=h('2f4f68','glass')
    def col(p):return c if p.x<-4.6-.7*(p.z-2.6) else (cb if 2.28<p.z-.02*p.x<2.46 else mixc(w,h('c9d6e2','gloss'),ease(2.0,1.7,p.z)))
    torso(b,[(8.6,2.45,.05,.05),(8.45,2.47,.34,.32),(7.7,2.56,.78,.76),(6.4,2.62,1.05,1.04),(3,2.62,1.08,1.07),(-2.5,2.62,1.08,1.07),(-5.5,2.78,.82,.82),(-7.8,3.05,.4,.45),(-8.9,3.2,.08,.12)],col,32,4)
    def wing(P,cw):
        # P: (y,앞 x,뒤 x,z,두께)
        sect(b,[[(xa+(xb-xa)*(.5-.5*math.cos(a)),y,z+t*math.sin(a)*(.6+.4*math.cos(a))) for a in np.linspace(0,TAU,15)[:-1]] for y,xa,xb,z,t in P],cw,flip=P[1][0]>P[0][0])
    for s in(-1,1):
        wing([(s*.7,2.4,-1.9,2.15,.3),(s*3.4,.6,-2.3,2.35,.2),(s*7.8,-2.3,-3.8,2.75,.1)],h('dfe8f0','gloss'));wing([(s*7.78,-2.35,-3.8,2.75,.1),(s*8.0,-2.9,-4.0,3.0,.07),(s*8.1,-3.5,-4.3,3.6,.04)],c);wing([(s*.3,-6.9,-8.5,3.15,.13),(s*3.1,-8.3,-9.3,3.35,.05)],c)
        M=Matrix.Translation((1.1,s*3.0,1.65))@Matrix.Rotation(math.pi/2,4,'Y');turn(b,crv([(.42,-1.3),(.58,-.7),(.66,.3),(.64,.85)],3)+[(.54,.9),(.5,.6),(.16,.62),(.001,.86)],lambda p:cb if p.x>1.7 else w,24,M=M);b.box((.7,s*3.0,2.12),(1.3,.1,.5),w);turn(b,[(.5,.55),(.001,.55)],h('22303c'),18,M=M,cap=(False,False))
        for i in range(15):b.ball((5.3-i*.66,s*1.055,2.9),(.13,.045,.17),G,8,6)
        for x in(6.1,-4.9):rbox(b,(x,s*1.0,2.75),(.5,.1,1.0),.04,h('c9d6e2','gloss'),1)
        b.add([(7.62,s*.03,3.2),(7.95,s*.03,2.95),(7.72,s*.6,2.9),(7.3,s*.66,3.12)],[(0,1,2,3) if s>0 else (3,2,1,0)],G,smooth=False);b.add([(7.25,s*.7,3.1),(7.62,s*.66,2.88),(7.0,s*.95,2.84),(6.8,s*.9,3.03)],[(0,1,2,3) if s>0 else (3,2,1,0)],G,smooth=False)
    sect(b,[[(xa+(xb-xa)*(.5-.5*math.cos(a)),t*math.sin(a),z) for a in np.linspace(0,TAU,13)[:-1]] for z,xa,xb,t in((3.2,-5.6,-8.6,.16),(4.4,-7.0,-8.9,.12),(6.3,-8.4,-9.6,.06))],c);b.ball((-8.35,0,5.0),(.5,.14,.5),h('fff6e0','gloss'),14,10)
@item('castle',2)
def _(b):
    w=h('f4ecdf');r=h('4f7fc8','brick');r2=h('ff7f6a','brick');st=h('b0a898','brick')
    def tower(x,y,rr,H,rc=r):
        turn(b,[(rr*1.18,0),(rr*1.08,.9)],st,20,(x,y,0),cap=(False,False));turn(b,[(rr*1.05,.9),(rr*1.0,H*.5),(rr*.98,H)],w,20,(x,y,0),cap=(False,False));turn(b,[(rr*.98,H-.2),(rr*1.22,H+.15),(rr*1.22,H+.8),(rr*1.0,H+.8)],w,20,(x,y,0),cap=(False,False));turn(b,crv([(rr*1.42,H+.72),(rr*1.2,H+1.1),(rr*.62,H+rr*2.1),(.06,H+rr*3.9)],3),rc,22,(x,y,0));turn(b,crv([(rr*1.0,H+rr*1.15+.45),(rr*.62,H+rr*2.15),(.1,H+rr*3.75)],3),sn,20,(x,y,.06),cap=(False,True),f=lambda a,z:1+.1*math.sin(a*4+x))
        zt=H+rr*3.9;b.ball((x,y,zt),(.13,.13,.13),h('ffcf3f','metal'),8,6);b.tube([(x,y,zt),(x,y,zt+1.3)],.045,h('ffcf3f','metal'),5);b.add([(x,y,zt+1.3),(x,y,zt+.7),(x-1.1,y+.1,zt+1.0)],[(0,1,2),(2,1,0)],h('ff5a3c','cloth'))
        for i in range(5):a=i/5*TAU+.3;M=Matrix.Rotation(a,4,'Z');z=H*(.72 if i%2 else .5);rbox(b,V3((x,y,0))+M@V3((rr*1.0,0,z)),(.16,.56,1.2),.05,h('fffaf0','gloss'),1,M);rbox(b,V3((x,y,0))+M@V3((rr*1.04,0,z)),(.14,.36,.96),.04,h('ffd27a','glow') if i%2 else h('3d6178','glass'),1,M)
    def cren(p,q,n):
        p,q=V3(p),V3(q)
        for i in range(n):c=p.lerp(q,(i+.5)/n);rbox(b,c,(.6,.5,.7),.05,w,1);b.ball(c+V3((0,0,.36)),(.34,.3,.14),sn,8,5)
    gbox(b,(0,0,3),(11,9,6),w,1.3);b.box((0,0,.45),(11.4,9.4,.9),st,bev=.05);rbox(b,(0,0,6.05),(10.4,8.4,.3),.12,sn,2);cren((5.3,-3.2,6.35),(5.3,3.2,6.35),6);cren((-5.3,-3.2,6.35),(-5.3,3.2,6.35),6);[cren((-4.2,s*4.3,6.35),(4.2,s*4.3,6.35),8) for s in(-1,1)]
    for x,y in((-5.5,-4.5),(5.5,-4.5),(5.5,4.5),(-5.5,4.5)):tower(x,y,1.5,8.5)
    gbox(b,(-1,0,8),(6,5,4),w,1.3);rbox(b,(-1,0,10.1),(6.3,5.3,.3),.1,sn,2);tower(-1,0,2,14.5);tower(2.2,1.6,1.1,12,r2);tower(-3.6,-1.6,1.1,11.5,r2)
    f=5.55;M=Matrix.Rotation(math.pi/2,4,'Y');rbox(b,(f,0,1.7),(.35,3.2,3.4),.08,st,1);turn(b,[(1.6,-.17),(1.6,.17),(.001,.17)],st,22,(f,0,3.3),M=M);rbox(b,(f+.14,0,1.6),(.2,2.3,3.2),.05,h('9a5a30','woodz'),1);turn(b,[(1.15,.15),(1.15,.24),(.001,.24)],h('9a5a30','woodz'),20,(f,0,3.2),M=M);[b.box((f+.27,0,z),(.05,2.3,.16),h('3d444f','metal'),bev=0) for z in(.9,2.2,3.2)]
    for s in(-1,1):
        for x in(-3,0,3):rbox(b,(x,s*4.5,3.6),(.8,.2,1.5),.06,h('fffaf0','gloss'),1);rbox(b,(x,s*4.56,3.6),(.55,.2,1.25),.04,h('ffd27a','glow'),1)
        b.add([(f+.12,s*2.3-.45,5.5),(f+.12,s*2.3+.45,5.5),(f+.12,s*2.3+.45,2.9),(f+.12,s*2.3,2.4),(f+.12,s*2.3-.45,2.9)],[(4,3,2,1,0)],h('ff5a3c','cloth'),smooth=False);b.ball((f+.14,s*2.3,4.3),(.05,.28,.28),h('ffcf3f'),10,8)
@item('berg',3)
def _(b):
    D=[V3((U(-1,1),U(-1,1),U(-.1,.9))).normalized() for _ in range(22)];H=[U(.62,.98) for _ in D]
    def shp(c,d,k):
        o=V3((k*3.1,k,0))
        def f(u):
            q=min([1.1]+[hh/max(.001,u.dot(x)) for x,hh in zip(D[k:]+D[:k],H) if u.dot(x)>.05]);return q*(1+.05*nz(u*3+o,1,3))
        def col(p):
            z=p.z;l=.5+.5*math.sin(z*5+1.5*nz(p*.4+o,1,2));q=mixc(h('58b4ea','glass'),h('d6f0fd','snow'),min(1,max(0,z/3.2+.35*nz(p*.5+o,1,3)))) ;q=mixc(q,h('8fd4f6'),.35*ease(.75,1,l));q=mixc(q,sn,ease(.35,.75,z/d[2]-.1+.5*nz(p*.45+o,1,3)));q.m=MID['snow'] if z>d[2]*.5 else MID['gloss'];return q
        b.ball(c,d,col,38,26,f)
    shp((0,0,1.6),(4.6,3.9,7.2),0);shp((3.2,1.6,.6),(3.0,2.6,4.0),5);shp((-3.0,-1.8,.6),(3.2,2.6,4.6),9);turn(b,[(6.6,-.1),(6.4,.12),(4.5,.16)],h('a8e4f6','gloss'),40,cap=(False,False),f=lambda a,z:1+.1*math.sin(a*3)+.05*math.sin(a*7));[b.ball((p[0],p[1],6.9+p[2]),(.2,.22,.3),h('2f3c52'),8,6) for p in((0,0,0),(.5,.3,-.1),(-.4,.5,-.15))]
def ridge(b,n,m,hf,cf):
    # 둥근 바탕 위의 높이 지도로 산을 만든다: 각지지 않고 골이 흐른다
    V=[(0,0,hf(V3((0,0,0))))]
    for j in range(1,m+1):
        r=(j/m)**.8*1.1
        for i in range(n):a=(i+.5*(j%2))/n*TAU;p=V3((math.cos(a)*r,math.sin(a)*r,0));V.append((p.x,p.y,hf(p)))
    F=[(0,1+i,1+(i+1)%n) for i in range(n)]
    for j in range(m-1):
        for i in range(n):
            a,a2=1+j*n+i,1+j*n+(i+1)%n;c,c2=a+n,a2+n
            if j%2==0:F+=[(a,c,c2),(a,c2,a2)] if 0 else [(a,c,a2),(a2,c,c2)]
            else:F+=[(a,c,c2),(a,c2,a2)]
    e=.02;N=[]
    for v in V:p=V3((v[0],v[1],0));N.append(V3((hf(p-V3((e,0,0)))-hf(p+V3((e,0,0))),hf(p-V3((0,e,0)))-hf(p+V3((0,e,0))),2*e)).normalized())
    b.add(V,F,[('V',[cf(V3(V[k]),N[k]) for k in f]) for f in F],N)
FAR=0
@item('mount',.5,False)
def _(b):
    def rg(p,k):return sum((1-abs(noise.noise(V3((p.x*q*k,p.y*q*k,q*3.1))))*2.0)*w for q,w in((1.7,.5),(3.6,.27),(7.5,.14),(15,.07)))
    def hf(p):
        r=p.length;a=math.atan2(p.y,p.x);q=max(0,1-r/(1.02+.1*math.sin(a*3+1)+.06*math.sin(a*7)));pk=max(0,1-(p-V3((.42,.26,0))).length/.5)*.62;return 1.32*max(q**1.25,pk**1.15)*(.5+.62*rg(p,1.0))+.02
    A,B_,S_=h('6a7f9a','stone'),h('b9b3aa','stone'),h('fbfdff','snow');gr=h('e6f1fb','snow')
    def cf(p,n):
        k=ease(.38,.62,p.z+.55*(n.z-.62)+.12*nz(p*9,1,2));q=mixc(mixc(A,B_,ease(-.3,.5,nz(p*6+V3((3,0,0)),1,3)+.3*n.x)),gr,ease(.2,.08,p.z)*ease(.5,.75,n.z));q=mixc(q,S_,k);q.m=MID['snow'] if k>.5 else MID['stone'];return q
    ridge(b,*((48,18) if FAR else (84,30)),hf,cf)
    for i in range(46):
        a=i*2.4;r=.72+.3*R();p=V3((math.cos(a)*r,math.sin(a)*r,0));z=hf(p)
        if z<.28:g=mixc(h('2f6f4a','leaf'),h('5faa5f'),R());b.tube([(p.x,p.y,z-.01),(p.x,p.y,z+.095)],[.03,.001],g,5) if FAR else b.tube([(p.x,p.y,z-.01),(p.x,p.y,z+.075)],[.024,.001],g,6);FAR or b.tube([(p.x,p.y,z+.04),(p.x,p.y,z+.085)],[.013,.001],sn,5)
@item('volcano',.5,False)
def _(b):
    def hf(p):
        r=p.length;a=math.atan2(p.y,p.x);g=.05*math.sin(a*9+2*nz(p*2,1,2))*ease(.15,.5,r)*ease(1.1,.7,r);z=1.12*math.exp(-r*2.05)*ease(1.12,.8,r)+g*.8+.05*nz(p*5,1,3)*ease(0,.3,r);return min(z,.93-.0*r) if r>.17 else .93-.28*ease(.17,.09,r)
    A,B_=h('6a4a48','stone'),h('b08468','stone');L1,L2=h('ff5a1a','glow'),h('ffd04a','glow');gr=h('e6f1fb','snow')
    def cf(p,n):
        r=math.hypot(p.x,p.y);a=math.atan2(p.y,p.x);q=mixc(mixc(A,B_,ease(-.3,.5,nz(p*6,1,3))),gr,ease(.2,.1,p.z)*ease(-.1,.2,nz(p*3,1,2)));w=abs(math.sin(a*2.5+.9*math.sin(r*8)+1));k=ease(.16,.06,w*(.35+r))*ease(.78,.5,r);
        if r<.16:k=1
        q=mixc(q,mixc(L1,L2,ease(.2,.05,r)),k);q.m=MID['glow'] if k>.5 else MID['stone'];return q
    ridge(b,72,30,hf,cf);random.seed(4)
    for i in range(20):t=i/20;a=i*2.4;q=.05+.2*t;b.ball((math.cos(a)*q+.22*t*t,math.sin(a)*q,1.0+t*.75),(.11+.13*t,)*3,mixc(h('ffb26a','snow'),h('f4f0f4','snow'),ease(0,.35,t)),14,9,lambda u:1+.14*nz(u*2.2+V3((i,0,0)),1,2))
    for i in range(7):a=i*.9;b.ball((math.cos(a)*.24,math.sin(a)*.24,1.05+.1*(i%3)),(.022,)*3,L2,6,5)
cloud('cloud',[(0,0,.3,.55),(.6,.1,.2,.42),(-.6,0,.22,.44),(.25,.3,.42,.4),(-.25,-.3,.44,.42),(1.0,0,.1,.26),(-1.0,.1,.1,.28),(0,.1,.66,.36)],.04,.08,4,3600,-.08,lambda q,v:mixc(h('c4d6ee','snow'),h('ffffff','snow'),min(1,max(0,.1+q*1.3))))
@item('island',1,True)
def _(b):
    def hf(p):r=p.length/2.75;return .62*ease(1,.25,r+.1*nz(p*.8,1,2))-.12+.06*nz(p*1.5,1,2)
    n,m=52,16;V=[(0,0,hf(V3((0,0,0))))]+[(math.cos(a)*r,math.sin(a)*r,hf(V3((math.cos(a)*r,math.sin(a)*r,0)))) for r in np.linspace(.18,2.95,m) for a in np.linspace(0,TAU,n+1)[:-1]];F=[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+j*n+i,1+(j+1)*n+i,1+(j+1)*n+(i+1)%n,1+j*n+(i+1)%n) for j in range(m-1) for i in range(n)]
    def col(p):
        z=p.z;q=mixc(h('ffe6a8','snow'),h('8fce5a','leaf'),ease(.2,.3,z));q=mixc(q,h('5fae48','leaf'),ease(.36,.55,z+.1*nz(p*3,1,2)));q.m=MID['leaf'] if z>.25 else MID['snow'];return q
    b.add(V,F,[('V',[col(V3(V[k])) for k in f]) for f in F]);turn(b,[(3.2,.0),(2.9,.015),(1.9,.02),(.001,.02)],lambda p:mixc(h('2fc4e0','gloss'),h('a8f2ec'),ease(3.1,2.3,math.hypot(p.x,p.y)+.15*nz(p*2,1,2))),44,cap=(True,False),f=lambda a,z:1+.03*math.sin(a*5))
    for i in range(8):
        a=i*2.4+.4;r=1.1+.7*(i%3)/2;x,y=math.cos(a)*r,math.sin(a)*r;z=hf(V3((x,y,0)));dx,dy=math.cos(a)*.4,math.sin(a)*.4;k=.85+.4*R();T_=V3((x+dx,y+dy,z+1.35*k));b.tube(crv([(x,y,z-.05),(x+dx*.25,y+dy*.25,z+.5*k),(x+dx*.6,y+dy*.6,z+1.0*k),T_],3),[.085,.07,.065,.06,.058,.055,.052,.05,.048,.05],h('a8794a','wood'),8);[b.ball(T_+V3((math.cos(c)*.07,math.sin(c)*.07,-.07)),(.055,.055,.06),h('7a4a28','wood'),7,5) for c in(0,2,4)]
        for q in range(9):
            c=q/9*TAU+i;d=V3((math.cos(c),math.sin(c),0));e=V3((-d.y,d.x,0));up=.16+.1*(q%2);P=[T_+d*(.72*t)+V3((0,0,up*math.sin(t*2.2)-.42*t*t)) for t in np.linspace(0,1,6)];W_=[.02,.1,.13,.12,.08,.005];g=mixc(h('3f9a3f','leaf'),h('a0dc5a'),R());VV=[];[VV.extend([p-e*w_-V3((0,0,w_*.5)),p+V3((0,0,.01)),p+e*w_-V3((0,0,w_*.5))]) for p,w_ in zip(P,W_)];FF=[]
            for t in range(5):FF+=[(t*3,t*3+1,t*3+4,t*3+3),(t*3+1,t*3+2,t*3+5,t*3+4)]
            b.add(VV,FF+[tuple(reversed(f)) for f in FF],[g]*len(FF)+[mixc(g,h('1f4f2a'),.35)]*len(FF))
    leaves(b,(-.2,.1,.55),.6,150,(h('4f9a3f','leaf'),h('a8dc5f','leaf')),.16,.6);rock2(b,7,(.35,.3,.3),(1.7,-.9,.25),('a8a297','e6ddcc'),'7fb050',16,10)
    H=V3((.5,-1.0,hf(V3((.5,-1.0,0)))));turn(b,[(.34,0),(.34,.36)],h('f2dcae','woodz'),12,H);turn(b,[(.52,.32),(.3,.55),(.02,.78)],h('d99a4a','fur'),14,H);rbox(b,H+V3((.33,0,.15)),(.06,.2,.3),.02,h('5a3820'),1)
@item('moon',.5,False)
def _(b):
    cr=[(V3((U(-1,1),U(-1,1),U(-1,1))).normalized(),U(.08,.34)) for _ in range(46)]
    def f(u):
        q=1
        for c,r in cr:
            d=(u-c).length/r
            if d<1:q-=.05*r/.3*(1-d*d)
            elif d<1.25:q+=.018*(1.25-d)*4*r/.3
        return q
    def c(p):
        u=p.normalized();k=.5+.9*nz(u*1.6+V3((2,0,0)),1,4);return mixc(h('b9b39f','stone'),h('fff6da'),min(1,max(0,k+.1)))
    b.ball((0,0,1),(1,1,1),c,80,48,f)
@item('star',.3)
def _(b):
    # 도톰하고 둥근 별. 얼굴은 양쪽에
    y=h('ffd84a','gloss');n=60;G=[]
    def rad(a):q=(a/TAU*5)%1;t=abs(q*2-1);return .52+.46*t**1.6
    for k in range(13):
        v=-math.pi/2+k/12*math.pi;c=math.cos(v)**.55 if math.cos(v)>1e-6 else 0;G.append([(math.cos(a+math.pi/2)*rad(a)*c,math.sin(v)*.3*(1+.0*c),math.sin(a+math.pi/2)*rad(a)*c) for a in np.linspace(0,TAU,n+1)[:-1]])
    sect(b,G,lambda p:mixc(y,h('ffae2a','gloss'),ease(.45,1.0,math.hypot(p.x,p.z))),cap=(False,False),flip=True)
    for s in(-1,1):
        for x in(-.16,.16):b.ball((x,s*.275,.08),(.05,.035,.085),h('3a2412','gloss'),12,9);b.ball((x-.015,s*.3,.115),(.015,.012,.02),h('ffffff','glow'),5,4);b.ball((x*1.75,s*.25,-.04),(.065,.025,.04),h('ff9a6a'),9,6)
        b.tube(crv([(-.07,s*.298,-.03),(0,s*.305,-.075),(.07,s*.298,-.03)],3),.014,h('3a2412'),5)
@item('rock',.5)
def _(b):rock2(b,3,(1.1,1.0,.95),(0,0,.3),('8a95a2','dcdcd8'),None,40,28);b.ball((0,0,.98),(.72,.66,.28),sn,22,10,lambda u:1+.14*nz(u*2.2,1,3))
bpy.ops.object.select_all(action='DESELECT')
# 한 화면에 여러 개가 붙으니 조각마다 삼각형 수를 줄인다
CAP=dict(castle=9500,skier=7000,bus=7000,plow=6500,wheel=8000,church=7000,car=6000)
for o in KEEP:
    n=sum(len(p.vertices)-2 for p in o.data.polygons);c=CAP.get(o.name.split('.')[0],4800)
    if n>c and o.name not in('moon','sheep'):bpy.context.view_layer.objects.active=o;m=o.modifiers.new('d','DECIMATE');m.ratio=c/n;bpy.ops.object.modifier_apply(modifier='d')
# 멀리 있거나 눈덩이에 작게 박힌 것은 성긴 벌(이름 뒤 _)로 그린다. 길가의 나무와 봉우리도 이것을 쓴다
_L=dict(ball=B.ball,tube=B.tube);_K=dict(turn=turn,crv=crv,rbox=rbox)
B.ball=lambda s,c,r,col,n=16,m=12,*a,**k:_L['ball'](s,c,r,col,max(5,round(n*.42)),max(4,round(m*.42)),*a,**k)
B.tube=lambda s,pts,r,col,n=8,*a,**k:_L['tube'](s,pts,r,col,max(3,round(n*.5)),*a,**k)
turn=lambda b,P,col,n=24,*a,**k:_K['turn'](b,P,col,max(6,round(n*.42)),*a,**k)
crv=lambda P,k=4:_K['crv'](P,1 if k<4 else 2)
rbox=lambda b,c,d,r,col,k=2,*a,**kw:_K['rbox'](b,c,d,r,col,1,*a,**kw)
for nm,f in LOWS:
    FAR=1
    if nm in('snowfir','volcano','berg','rock','moon','sled','shovel','cone','fence','bucket'):continue
    random.seed(7);b=B();f(b);KEEP.append(b.done(nm+'_',True,.3))
for o in list(KEEP):
    nm=o.name.split('.')[0];n=sum(len(p.vertices)-2 for p in o.data.polygons);c=dict(snowfir=560,volcano=1100,berg=900,rock=500,moon=1800,cloud=900).get(nm)
    if not c:continue
    q=o.copy();q.data=o.data.copy();S.collection.objects.link(q);q.name=nm+'_';bpy.context.view_layer.objects.active=q;m=q.modifiers.new('d','DECIMATE');m.ratio=c/n;bpy.ops.object.modifier_apply(modifier='d');KEEP.append(q)
bpy.ops.object.select_all(action='DESELECT')
for o in KEEP:o.hide_render=False;o.select_set(True);o.data.name=o.name
bpy.context.view_layer.objects.active=KEEP[0]
bpy.ops.export_scene.gltf(filepath=OUT+'/parts.glb',export_format='GLB',use_selection=True,export_materials='NONE',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_texcoords=False,export_animations=False)
print({o.name:len(o.data.polygons) for o in KEEP})
