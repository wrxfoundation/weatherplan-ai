# 「번개 토스트」의 3D 조각을 Blender 로 만든다: <bpy 가 있는 파이썬> tools/make-arcade-toast.py <작업 폴더>
# 연장은 make-arcade-roll.py 의 앞부분을 그대로 쓴다. 바깥 모델이나 사진은 쓰지 않았다
import sys,pathlib
_o=sys.argv[1];_s=(pathlib.Path(__file__).parent/'make-arcade-roll.py').read_text();_h=_s[:_s.index("@item('cone'")];sys.argv=['x',_o];exec(_h.replace('__file__',repr(str(pathlib.Path(__file__).parent/'x.py'))))
cr=h('f6e3bd');ct=h('dfae66')
def slab(b,P,z0,z1,top,side,rim=.08):
    # 모서리를 눌러 둥글린 판: P 는 둘레 점
    n=len(P);rings=[(1-rim,z0),(1,z0+rim*.9),(1,z1-rim*.9),(1-rim,z1),(1-rim*2.4,z1+.005)];V=[];F=[];C=[]
    for k,z in rings:
        for x,y in P:V.append((x*k,y*k,z))
    for j in range(len(rings)-1):
        for i in range(n):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i));C.append(side if j<3 else top)
    V+=[(0,0,z0),(0,0,z1+.005)];m=len(rings)
    for i in range(n):F.append((m*n,(i+1)%n,i));C.append(top);F.append((m*n+1,(m-1)*n+i,(m-1)*n+(i+1)%n));C.append(top)
    b.add(V,F,C)
def breadP(s=1,n=56):
    L=[]
    for i in range(n):
        a=i/n*TAU;c,q=math.cos(a),math.sin(a);e=5;r=(abs(c)**e+abs(q)**e)**(-1/e);x,y=c*r*.82,q*r*.78
        if y>.2:x*=1+.16*min(1,(y-.2)/.25);y+=.07*math.cos(x*3.2)
        L.append((x*s,y*s))
    return L
@item('bread',.2)
def _(b):slab(b,breadP(),0,.24,cr,ct,.07)
@item('marsh',.25)
def _(b):
    for i,z in enumerate((-.5,0,.5)):b.tube([(z-.2,0,.3),(z-.16,0,.3),(z+.16,0,.3),(z+.2,0,.3)],[.22,.285,.285,.22],h('fffaf2'),26)
    b.tube([(-1.25,0,.3),(.95,0,.3)],.03,h('c9965a'),7)
@item('croissant',.25)
def _(b):
    N=11
    for i in range(N):
        t=i/(N-1)*2-1;a=t*1.25;r=.34*(1-abs(t)**1.9*.72);x,y=math.sin(a)*.72,-math.cos(a)*.62+.42;M=Matrix.Translation((x,y,.3*r/.34+.02))@Matrix.Rotation(a,4,'Z');b.ball((0,0,0),(.12,r,r*.9),lambda p:mixc(h('f3d9a2'),h('e8bf78'),R()*.5),12,14,M=M)
@item('corn',.2)
def _(b):
    b.ball((0,0,.3),(.78,.24,.24),h('f4d060'),18,12)
    for j in range(12):
        for i in range(18):
            a=j/12*TAU+(i%2)*.13;x=-.7+i*.08;k=math.sqrt(max(0,1-(x/.82)**2));b.ball((x,math.cos(a)*.25*k,.3+math.sin(a)*.25*k),(.045,.06*k+.012,.06*k+.012),mixc(h('ffd94a'),h('ffe98a'),R()),6,5)
    for i in range(6):a=i/6*TAU;b.tube([(-.72,math.cos(a)*.1,.3+math.sin(a)*.1),(-1.0,math.cos(a)*.24,.3+math.sin(a)*.18),(-1.3,math.cos(a)*.3,.24+math.sin(a)*.1)],[.05,.09,.01],mixc(h('7fb04a'),h('c8dc86'),R()),6)
@item('egg',.2,False)
def _(b):
    P=[(math.cos(i/48*TAU)*(.78+.07*math.sin(i/48*TAU*3)+.05*math.sin(i/48*TAU*5+1)),math.sin(i/48*TAU)*(.68+.07*math.sin(i/48*TAU*4))) for i in range(48)];slab(b,P,.06,.15,h('fffdf6'),h('fffdf6'),.1);b.ball((.06,.03,.16),(.27,.27,.17),h('ffb31a'),24,12)
@item('pan',.2)
def _(b):
    k=h('3a3f48');b.tube([(0,0,0),(0,0,.03)],[.86,.9],k,44);b.tube([(math.cos(a)*.95,math.sin(a)*.95,.1) for a in np.linspace(0,TAU,49)],.06,k,8,cap=False);b.tube([(.95,0,.12),(1.5,0,.2),(1.95,0,.22)],[.06,.075,.08],h('7a4a2c'),10)
@item('potato',.25)
def _(b):b.ball((0,0,.32),(.78,.34,.31),lambda p:mixc(h('a8475a'),h('c9667a'),min(1,max(0,.5+nz(p*5,1,3)))),34,20,lambda u:1+.13*nz(u*1.6,1,3)-.12*abs(u.x)**4)
@item('pizza',.2,False)
def _(b):
    P=[(.85,0),(-.5,-.62),(-.66,-.4),(-.72,0),(-.66,.4),(-.5,.62)];slab(b,P,0,.13,h('ffd766'),h('e8b968'),.04);b.tube([(-.52,-.64,.12),(-.7,-.38,.13),(-.76,0,.13),(-.7,.38,.13),(-.52,.64,.12)],.12,h('e9bd74'),12)
    for x,y in((.3,.02),(-.1,.24),(-.12,-.24),(-.42,0)):b.tube([(x,y,.13),(x,y,.165)],[.14,.13],h('d8492f'),18)
    for x,y in((.1,-.05),(-.3,.33),(-.35,-.3),(.5,0)):b.ball((x,y,.15),(.05,.035,.025),h('4f9a3e'),8,6)
@item('fish',.25)
def _(b):
    c=lambda p:mixc(h('dfe9f0'),h('5f8fb5'),min(1,max(0,(p.z-.22)*3.4)));b.ball((0,0,.26),(.72,.15,.25),c,30,18,lambda u:1-.28*max(0,-u.x)**2);b.add([(-.55,0,.28),(-1.02,0,.52),(-.92,0,.27),(-1.02,0,.02),(-.72,.02,.27)],[(0,1,2,3),(3,2,1,0)],h('6d9cc0'));b.add([(-.1,0,.47),(.25,0,.49),(-.15,0,.66)],[(0,1,2),(2,1,0)],h('5f8fb5'))
    for s in(-1,1):b.ball((.5,s*.115,.31),(.055,.03,.055),wh,10,8);b.ball((.515,s*.135,.31),(.028,.015,.03),h('15110f'),8,6)
@item('cone',.2)
def _(b):
    b.tube([(0,0,.0),(0,0,.95)],[.04,.34],h('e0a95c'),22)
    for i in range(8):a=i/8*TAU;b.tube([(math.cos(a)*.05,math.sin(a)*.05,.02),(math.cos(a+.9)*.35,math.sin(a+.9)*.35,.95)],.014,h('b97a34'),5);b.tube([(math.cos(a)*.05,math.sin(a)*.05,.02),(math.cos(a-.9)*.35,math.sin(a-.9)*.35,.95)],.014,h('b97a34'),5)
    for i,(z,r,c) in enumerate(((1.1,.4,'f7a8bd'),(1.5,.34,'fff3dc'),(1.84,.25,'a9dfc8'))):b.ball((0,0,z),(r,r,r*.85),h(c),24,16,lambda u:1+.05*nz(u*4+V3((i,0,0)),1,2))
    b.ball((0,0,2.1),(.09,.09,.09),h('e0362b'),12,8)
@item('balloon',.2,False)
def _(b):
    b.ball((0,0,1.5),(.55,.55,.66),h('ef4a3c'),30,20,lambda u:1-.14*max(0,-u.z)**3);b.tube([(0,0,.88),(0,0,.8)],[.02,.07],h('c93226'),10);b.tube([(0,0,.82),(.05,0,.55),(-.04,0,.3),(0,0,.1)],.012,h('f5f5f5'),5);b.ball((0,0,.1),(.2,.2,.1),h('5a626d'),14,8)
@item('rocket',.2)
def _(b):
    b.tube([(0,0,.5),(0,0,1.5)],.2,h('d8352a'),20);b.tube([(0,0,1.5),(0,0,1.95)],[.27,.01],h('ffd23f'),20);[b.tube([(0,0,z),(0,0,z+.1)],.205,wh,20) for z in(.65,.95,1.25)];b.tube([(.18,0,-.02),(.18,0,1.1)],.025,h('c9965a'),6);b.tube([(0,0,.5),(-.04,0,.36),(.03,0,.24)],.018,h('f0e6d0'),5);b.box((0,0,.03),(.6,.5,.06),h('8a5a34'))
@item('ice',.15)
def _(b):
    c=h('bfe6fa');b.box((0,0,.06),(.9,.7,.12),h('8a5a34'));P=[(.28,0),(.36,.5),(.3,.85),(.12,1.0)];b.tube([(0,0,.12),(0,0,.3),(0,0,.62),(0,0,.95)],[.34,.3,.42,.26],c,8);b.tube([(.1,0,.9),(.3,0,1.3),(.5,0,1.5)],[.16,.13,.11],c,8);b.ball((.6,0,1.52),(.18,.13,.13),c,8,6);b.tube([(.74,0,1.5),(.96,0,1.44)],[.06,.01],c,6);[b.add([(-.1,s*.2,.75),(-.55,s*.75,1.35),(-.75,s*.5,.9),(-.4,s*.3,.55)],[(0,1,2,3),(3,2,1,0)],c,smooth=False) for s in(-1,1)]
@item('plate',.2,False)
def _(b):
    w=h('fdfdfb');b.tube([(0,0,0),(0,0,.04),(0,0,.12)],[.55,.6,1.05],w,48);b.tube([(math.cos(a)*1.04,math.sin(a)*1.04,.125) for a in np.linspace(0,TAU,49)],.03,h('3f7fb0'),6,cap=False)
@item('rod',.3)
def _(b):
    c=h('c9762f');b.tube([(0,0,0),(0,0,2.0)],[.07,.05],c,12);b.ball((0,0,2.05),(.15,.15,.15),h('ffc65a'),18,12);b.tube([(0,0,2.15),(0,0,2.6)],[.05,.005],c,10);[b.tube([(math.cos(a)*.16,math.sin(a)*.16,z) for a in np.linspace(0,TAU,25)],.03,wh,6,cap=False) for z in(.5,.7,.9)]
@item('link',.15)
def _(b):
    w=h('b5713c');b.box((0,0,-.08),(.5,3.0,.14),w);b.box((0,0,0),(.44,2.9,.03),h('d09a5c'))
@item('wheel',.2)
def _(b):
    b.tube([(0,-.12,0),(0,.12,0)],[.44,.44],h('7d8894'),30);b.tube([(0,-.14,0),(0,-.12,0)],[.3,.34],h('c9d2da'),24);b.ball((0,-.15,0),(.1,.05,.1),h('e0362b'),14,8)
    for i in range(5):a=i/5*TAU;b.ball((math.cos(a)*.22,-.14,math.sin(a)*.22),(.05,.03,.05),h('5a626d'),8,6)
@item('frame',.3)
def _(b):
    w=h('a8603a');[b.box((0,y,-.5),(12,.14,.3),w) for y in(-1.62,1.62)]
    for x in(-5,-2.5,2.5,5):
        for y in(-1.6,1.6):b.tube([(x,y,-.6),(x+.1*(1 if x>0 else -1),y*1.08,-2.4)],[.11,.09],w,10)
@item('bin',.3)
def _(b):
    c=h('8fa3b5');b.tube([(0,0,0),(0,0,1.3)],[.62,.78],c,30,cap=False);b.tube([(0,0,0),(0,0,1.25)],[.58,.72],h('39434e'),30,cap=False);b.tube([(0,0,.02),(0,0,.03)],[.6,.6],c,30);[b.tube([(math.cos(a)*r,math.sin(a)*r,z) for a in np.linspace(0,TAU,37)],.035,c,6,cap=False) for z,r in((1.3,.79),(.85,.74),(.4,.69))]
@item('sign',.2)
def _(b):
    w=h('b5713c');b.tube([(0,0,0),(0,0,1.5)],.06,w,10);b.box((0,-.02,2.1),(1.7,.1,1.35),h('3a5b4a'));[b.box((x,-.03,2.1),(.1,.16,1.5),w) for x in(-.86,.86)];[b.box((0,-.03,z),(1.8,.16,.1),w) for z in(1.42,2.78)]
@item('puff1',.5,False)
def _(b):
    for x,y,z,r in((0,0,0,1.0),(1.1,.1,-.15,.82),(-1.1,0,-.12,.85),(.55,-.2,.55,.75),(-.5,-.1,.6,.78),(2.0,0,-.35,.52),(-2.0,.05,-.33,.55),(0,.3,.8,.6)):b.ball((x,y,z),(r,r,r*.86),lambda p:mixc(h('66789a'),h('f4f8ff'),min(1,max(0,.35+p.z*.55))),28,18,lambda u:1+.07*nz(u*2.2+V3((x,y,z)),1,3))
@item('flower',.1)
def _(b):
    b.tube([(0,0,0),(.03,0,.5)],.02,h('5d9a3e'),5);b.ball((.03,0,.52),(.05,.05,.04),h('ffcf3a'),8,6);[b.ball((.03+math.cos(a)*.1,math.sin(a)*.1,.51),(.06,.045,.015),wh,8,5,M=None) for a in np.linspace(0,TAU,8)[:-1]]
KEEP=[o for o in KEEP if o.name!='crow']
exec(_s[_s.index("bpy.ops.object.select_all(action='DESELECT')\nfor o in KEEP"):])
