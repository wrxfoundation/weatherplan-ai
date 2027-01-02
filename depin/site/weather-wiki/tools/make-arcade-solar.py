# 「볕 들 날」의 3D 조각을 Blender 로 만든다: <bpy 가 있는 파이썬> tools/make-arcade-solar.py <작업 폴더>
# 한 칸이 1. 앞(남쪽)은 -y. 연장은 make-arcade-roll.py 의 앞부분을 그대로 쓴다. 바깥 모델이나 사진은 쓰지 않았다
import sys,pathlib
_o=sys.argv[1];_s=(pathlib.Path(__file__).parent/'make-arcade-roll.py').read_text();_h=_s[:_s.index("@item('cone'")];sys.argv=['x',_o];exec(_h.replace('__file__',repr(str(pathlib.Path(__file__).parent/'x.py'))))
n0=len(ALL);animals()
for o in ALL[n0:]:
    if o.name.startswith('sheep'):
        KEEP.append(o);co=np.array([v.co for v in o.data.vertices]);k=.5/(co[:,0].max()-co[:,0].min())
        for v in o.data.vertices:v.co=v.co*k
def rb(b,c,d,col,e=.02,rot=(0,0,0)): # 모서리를 깎은 상자
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);[setattr(v,'co',Vector((v.co.x*d[0],v.co.y*d[1],v.co.z*d[2]))) for v in bm.verts];bmesh.ops.bevel(bm,geom=bm.edges[:]+bm.verts[:],offset=min(e,min(d)*.45),segments=2,profile=.6,affect='EDGES');bm.normal_update()
    M=Matrix.Translation(c)@Matrix.Rotation(rot[2],4,'Z')@Matrix.Rotation(rot[1],4,'Y')@Matrix.Rotation(rot[0],4,'X');bm.verts.index_update();V=[M@v.co for v in bm.verts];F=[tuple(v.index for v in f.verts) for f in bm.faces];b.add(V,F,col,smooth=False);bm.free()
def px(b,c,d,col,rot=(0,0,0)):b.box(c,d,col,rot) # 작은 것은 깎지 않은 상자로 가볍게
def rb1(b,c,d,col,e=.015,rot=(0,0,0)): # 모서리를 한 번만 깎은 상자
    x,y,z=(q/2 for q in d);e=min(e,x*.8,y*.8,z*.8);V=[];M=Matrix.Translation(c)@Matrix.Rotation(rot[2],4,'Z')@Matrix.Rotation(rot[1],4,'Y')@Matrix.Rotation(rot[0],4,'X')
    S8=[(-1,-1),(1,-1),(1,1),(-1,1)];R8=[(-x+e,-y),(x-e,-y),(x,-y+e),(x,y-e),(x-e,y),(-x+e,y),(-x,y-e),(-x,-y+e)]
    for zz in(-z,z-e):V+=[M@V3((u,v,zz)) for u,v in R8]
    V+=[M@V3((u*(1-e/x),v*(1-e/y),z)) for u,v in R8];F=[tuple(reversed(range(8)))]+[(k*8+i,k*8+(i+1)%8,k*8+8+(i+1)%8,k*8+8+i) for k in(0,1) for i in range(8)]+[tuple(range(16,24))];b.add(V,F,col,smooth=False)
def ring(b,c,r,t,col,n=24,m=5):b.tube([(c[0]+math.cos(a)*r,c[1]+math.sin(a)*r,c[2]) for a in np.linspace(0,TAU,n+1)],t,col,m,cap=False)
def fan(b,c,r,nb=6): # 위에서 보이는 둥근 바람날개
    b.tube([(c[0],c[1],c[2]-.02),(c[0],c[1],c[2]+.03)],[r*1.1,r*1.06],h('cfd6da'),18);b.tube([(c[0],c[1],c[2]+.028),(c[0],c[1],c[2]+.033)],r*.94,h('1d252c'),18)
    for i in range(nb):a=i/nb*TAU;d=V3((math.cos(a),math.sin(a),0));q=V3((-d.y,d.x,0));o=V3(c)+V3((0,0,.036));b.add([o+d*r*.2-q*r*.1,o+d*r*.88-q*r*.05,o+d*r*.84+q*r*.36+V3((0,0,.008)),o+d*r*.2+q*r*.14],[(0,1,2,3)],h('8d99a1'),smooth=False)
    b.tube([(c[0],c[1],c[2]+.03),(c[0],c[1],c[2]+.05)],r*.24,h('59656d'),10)
al=h('e6ebee');st=h('9aa7b0');dkm=h('39424c');gr=h('4f8a3c');cc=h('d8d2c4');ivory=h('f3f4f0');steel=h('b9c3ca')
@item('pbase',.2)
def _(b): # 말뚝 둘과 도는 축, 모터, 전선 상자
    for s in(-1,1):
        px(b,(s*.31,0,.14),(.05,.03,.3),steel);px(b,(s*.31,-.026,.14),(.05,.012,.3),st);px(b,(s*.31,.026,.14),(.05,.012,.3),st);b.tube([(s*.31,0,-.01),(s*.31,0,.02)],[.085,.07],cc,12);b.tube([(s*.31-.03,0,.3),(s*.31+.03,0,.3)],.046,dkm,12)
    b.tube([(-.47,0,.3),(.47,0,.3)],.028,steel,10);rb1(b,(0,0,.285),(.12,.1,.12),h('e9a63a'),.012);b.tube([(0,0,0),(0,0,.24)],.035,steel,10);b.tube([(0,0,-.01),(0,0,.02)],[.1,.085],cc,12)
    rb1(b,(.31,.06,.17),(.1,.05,.13),ivory,.01);b.tube([(.31,.07,.1),(.31,.1,.0)],.012,dkm,5)
@item('ptop',.15)
def _(b): # 원점이 축. 유리 두 장은 화면 쪽에서 얹는다
    for x in(-.2325,.2325):
        for y in(-.4,.4):px(b,(x,y,.047),(.455,.018,.04),al)
        for u in(-.2185,.2185):px(b,(x+u,0,.047),(.018,.782,.04),al)
        px(b,(x,0,.046),(.43,.78,.012),h('eef1f2'));rb1(b,(x,.26,.03),(.09,.06,.026),h('1b2127'),.006)
    for y in(-.22,.22):px(b,(0,y,.012),(.92,.032,.034),st)
    for x in(-.3,.3):px(b,(x,0,0),(.04,.5,.02),steel)
@item('sbase',.3)
def _(b):
    b.tube([(0,0,0),(0,0,.035)],[.17,.15],cc,18);b.tube([(0,0,.02),(.03,.0,.35),(.015,0,.7),(0,0,.95)],[.06,.05,.046,.05],gr,12);b.ball((0,0,.915),(.09,.09,.055),h('3d7030'),14,8)
    for s,z,y in((-1,.3,.0),(1,.48,.03),(-1,.64,.0)):
        V=[];F=[];n=9;k=.8 if z>.6 else 1.
        for i in range(n+1):
            t=i/n;w=k*.15*math.sin(math.pi*min(1,t**.8*.95+.05));x=s*(.03+.38*t*k);zz=z+.24*t-.34*t*t
            for j,q in enumerate((-1,-.5,0,.5,1)):V.append((x,w*q+y,zz+.05*abs(q)*w/.15-.012*(1-abs(q))))
        for i in range(n):
            for j in range(4):q=(i*5+j,i*5+j+1,i*5+j+6,i*5+j+5);F+=[q]
        b.add(V,F,[mixc(h('5a9a3c'),h('8cc45a'),(k2//4)/n) for k2 in range(len(F))]);b.tube([(s*.02,y,z-.01),(s*.2*k,y,z+.1)],[.014,.006],h('86b860'),5)
@item('stop',.1,True,.4)
def _(b): # 해바라기 머리: 휘어진 꽃잎 두 겹
    for k,(r0,r1,c0,c1,z0,up) in enumerate(((.44,.67,h('e8920c'),h('ffc928'),.0,.02),(.44,.6,h('f2a516'),h('ffe06a'),.03,.07))):
        N=17
        for i in range(N):
            a=(i+.5*k)/N*TAU+.05*math.sin(i*5.1);d=V3((math.cos(a),math.sin(a),0));e=V3((-d.y,d.x,0));V=[];NN=[];n=6;l=(r1-r0)*(1+.09*math.sin(i*3.7+k));tw=.18*math.sin(i*2.3)
            for j in range(n+1):
                t=j/n;w=.082*math.sin(math.pi*min(1,t*.78+.22))**.75*(1 if j<n else 0)
                for q in(-1,0,1):V.append(d*(r0+l*t)+e*w*q+V3((0,0,z0+up*math.sin(t*2.6)+.022*abs(q)*(1-t)+tw*w*q)));NN.append(V3((0,0,1))+e*q*-.35+d*(t-.4)*.5)
            F=[(j*3+q,j*3+3+q,j*3+4+q,j*3+1+q) for j in range(n) for q in(0,1)];C=[mixc(c0,c1,min(1,(j+.6)/n*1.25)) for j in range(n) for q in(0,1)];b.add(V,F,C,N=NN)
    b.tube([(0,0,-.05),(0,0,-.02),(0,0,.05)],[.16,.36,.45],h('4f7a34'),32);ring(b,(0,0,.056),.438,.026,h('6b4423'),40,7)
    for i in range(40):a=i/40*TAU;b.ball((math.cos(a)*.462,math.sin(a)*.462,.066),(.02,.02,.016),h('a8702c') if i%2 else h('7a4d22'),5,3)
@item('bat',.25)
def _(b): # 컨테이너 축전지: 골진 흰 벽, 겹문, 옆 공조기, 지붕 바람날개
    rb1(b,(0,0,.03),(.92,.78,.06),cc,.015)
    for x in(-.34,0,.34):px(b,(x,0,.085),(.09,.6,.06),h('59656d'))
    rb1(b,(0,0,.43),(.8,.6,.64),ivory,.022);px(b,(0,0,.125),(.815,.615,.035),h('59656d'));px(b,(0,0,.735),(.815,.615,.03),h('d3dade'))
    for s in(-1,1):
        for x in(-.39,.39):px(b,(x,s*.29,.43),(.05,.05,.63),h('d3dade'))
        rb1(b,(s*.44,.02,.44),(.1,.4,.44),h('dfe5e8'),.012)
        for i in range(7):px(b,(s*.493,.02,.27+i*.055),(.014,.33,.026),h('75838c'),(0,s*.5,0))
    for i in range(9):px(b,((i-4)*.078,.303,.43),(.036,.02,.5),h('dce2e5'))
    for s in(-1,1): # 겹문
        px(b,(s*.262,-.303,.43),(.2,.014,.52),h('e9edee'))
        for i in range(3):px(b,(s*.262+(i-1)*.06,-.312,.43),(.024,.012,.46),h('d2dade'))
        b.tube([(s*.155,-.322,.2),(s*.155,-.322,.66)],.009,st,6);px(b,(s*.155,-.33,.4),(.014,.02,.1),dkm)
    px(b,(0,-.304,.43),(.27,.02,.53),h('171e25'));rb1(b,(0,-.306,.7),(.2,.03,.05),h('2f9a8f'),.008)
    b.add([(.24,-.3205,.56),(.3,-.3205,.56),(.27,-.3205,.615)],[(0,1,2)],h('ffc62e'),smooth=False)
    for i in range(7):px(b,((i-3)*.108,0,.757),(.05,.56,.014),h('e3e8ea'))
    for x in(-.2,.2):fan(b,(x,.02,.78),.125)
    px(b,(0,-.36,.045),(.34,.12,.05),h('8a959c'));px(b,(0,-.41,.02),(.34,.06,.03),h('8a959c'))
    b.tube([(.3,.3,.66),(.3,.37,.6),(.3,.37,.05)],.018,dkm,6)
@item('mbase',.25)
def _(b):b.tube([(0,0,0),(0,0,.03)],[.17,.15],cc,16);b.tube([(0,0,0),(0,0,.44)],[.06,.052],steel,14);b.tube([(0,0,.38),(0,0,.45)],[.075,.07],dkm,14);rb1(b,(0,.075,.25),(.08,.05,.11),ivory,.01)
@item('mtop',.15)
def _(b): # 뒤에 뼈대를 댄 거울. 앞면 유리는 화면 쪽에서 얹는다
    b.tube([(-.4,0,-.025),(.4,0,-.025)],.032,steel,10);px(b,(0,0,.026),(.9,.76,.012),h('8f9ba3'))
    for x in(-.33,-.14,.14,.33):
        px(b,(x,0,.008),(.02,.7,.026),st)
        for s in(-1,1):b.tube([(x,s*.03,-.045),(x,s*.3,.0)],.009,st,5)
    for y in(-.34,.34):px(b,(0,y,.01),(.86,.018,.024),st)
@item('tower',.5)
def _(b): # 콘크리트 탑 꼭대기에 흰 열막이 띠 둘, 그 사이가 빛을 받는 관다발. 밑에는 소금 탱크 둘과 발전실
    rb1(b,(0,0,.045),(.97,.97,.09),cc,.02);co=h('e9e2d3');b.tube([(0,0,.09),(0,0,.5),(0,0,1.6),(0,0,3.0),(0,0,3.82)],[.2,.178,.15,.13,.122],lambda *_:co,32) if 0 else b.tube([(0,0,.09),(0,0,.5),(0,0,1.6),(0,0,3.0),(0,0,3.82)],[.2,.178,.15,.13,.122],co,32)
    for z in(.9,1.5,2.1,2.7):b.tube([(0,0,z),(0,0,z+.012)],[.1785-.0175*z+.004]*2,h('c9c1b0'),32,cap=False)
    for z in(3.1,3.34,3.58):b.tube([(0,0,z),(0,0,z+.12)],[.1345,.1335],h('d8503a'),32,cap=False)
    for i in range(9):px(b,(0,-.19+.0062*i,.5+i*.35),(.035,.016,.07),h('5a646b')) # 창
    b.tube([(.13,.13,.1),(.12,.12,3.8)],.014,st,5);b.tube([(.155,.1,.1),(.14,.095,3.8)],.014,h('b06a4a'),5)
    def deck(z,r):
        b.tube([(0,0,z),(0,0,z+.03)],r,h('7d8a92'),28);ring(b,(0,0,z+.13),r-.01,.007,h('e9c23a'),28,4);ring(b,(0,0,z+.08),r-.01,.005,h('e9c23a'),28,4)
        for i in range(14):a=i/14*TAU;b.tube([(math.cos(a)*(r-.01),math.sin(a)*(r-.01),z+.02),(math.cos(a)*(r-.01),math.sin(a)*(r-.01),z+.13)],.006,h('e9c23a'),4)
    b.tube([(0,0,3.72),(0,0,3.82)],[.125,.24],h('a9b4bb'),28);deck(3.82,.3)
    wht=h('fbfbf8');b.tube([(0,0,3.85),(0,0,3.99)],.212,wht,32);b.tube([(0,0,3.99),(0,0,4.01)],.226,st,32)
    b.tube([(0,0,4.46),(0,0,4.48)],.226,st,32);b.tube([(0,0,4.48),(0,0,4.66)],.212,wht,32);deck(4.66,.25)
    rb1(b,(0,.03,4.76),(.16,.14,.14),ivory,.015);b.tube([(.0,.03,4.8),(0,.03,5.12)],[.012,.004],dkm,5);b.tube([(-.08,.0,4.7),(-.08,0,4.98)],[.009,.003],dkm,5);b.ball((0,.03,5.12),(.022,.022,.022),h('ff5a3a'),7,5)
    for s,c in((-1,h('cf5a3a')),(1,h('3f86a8'))): # 뜨거운 탱크와 식은 탱크
        x=s*.31;b.tube([(x,-.27,.09),(x,-.27,.33)],.165,h('eceae2'),28);b.tube([(x,-.27,.33),(x,-.27,.385),(x,-.27,.405)],[.168,.1,.03],h('dcdad0'),28)
        for z in(.15,.21,.27):b.tube([(x,-.27,z),(x,-.27,z+.006)],.1675,h('c6c4ba'),28,cap=False)
        b.tube([(x,-.27,.3),(x,-.27,.325)],.1685,c,28,cap=False);ring(b,(x,-.27,.38),.155,.005,h('e9c23a'),20,4)
        for i in range(7):t=i/7;a=-2.4+t*1.8*s;px(b,(x+math.cos(a)*.18,-.27+math.sin(a)*.18,.11+t*.22),(.03,.03,.008),h('7d8a92'),(0,0,a))
        b.tube([(x,-.1,.2),(x,.06,.2),(x,.06,.3),(s*.14,.06,.3)],.022,c,8)
    rb1(b,(-.02,.33,.21),(.56,.26,.24),h('e7ebec'),.018);px(b,(-.02,.33,.335),(.58,.28,.018),h('4d6f86'))
    for i in range(6):px(b,(-.24+i*.09,.197,.22),(.05,.01,.07),h('3d5f7d'))
    for i in range(2):fan(b,(-.17+i*.24,.33,.36),.09,5)
    b.tube([(.3,.3,.09),(.3,.3,.5)],[.035,.028],h('cdd3d6'),10);b.tube([(.3,.3,.42),(.3,.3,.47)],.034,h('d8503a'),10,cap=False)
@item('tcore',.1,False)
def _(b):b.tube([(0,0,4.0),(0,0,4.235),(0,0,4.47)],.2,wh,36)
# ── 마을: 지붕(#ff00ff)과 벽(#00ffff)은 집마다 화면 쪽에서 빛깔을 바꾼다. 창문은 따로 구워 밤마다 켠다
RF=(1.,0.,1.);WL=(0.,1.,1.);tr=h('fbf7ee');glass=h('ffe2a0');stone=h('a9a294')
def pitched(b,c,w,d,z,hh,o=.08,hip=0.,ax=0): # 처마가 두툼한 맞배 · 모임지붕
    t=.035;sl=hh/(d/2);zo=z-o*sl;X=w/2+(.07 if not hip else o);Y=d/2+o;k=hip
    P=[(-X,-Y,zo),(X,-Y,zo),(X,Y,zo),(-X,Y,zo),(-X+k,0,z+hh),(X-k,0,z+hh)];f=lambda p:(c[0]+(p[1] if ax else p[0]),c[1]+(-p[0] if ax else p[1]),p[2]);T=[f((x,y,q+t)) for x,y,q in P];U0=[f((x,y,q-.005)) for x,y,q in P];V=T+U0
    top=[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4)] if hip else [(0,1,5,4),(2,3,4,5)];b.add(V,top,RF,smooth=False)
    ed=[(6,7,1,0),(8,9,3,2)]+([(7,8,2,1),(9,6,0,3)] if hip else [(7,11,5,1),(11,8,2,5),(9,10,4,3),(10,6,0,4)]);b.add(V,ed,tr,smooth=False);b.add(V,[(7,6,10,11),(9,8,11,10)]+([(8,7,11),(6,9,10)] if hip else []),h('b9a98c'),smooth=False)
    b.tube([f((-X+k,0,z+hh+t)),f((X-k,0,z+hh+t))],.022,RF,6)
    if hip:
        for s in(-1,1):
            for q in(-1,1):b.tube([f((s*(X-k),0,z+hh+t)),f((s*X,q*Y,zo+t))],.017,RF,5)
    else:b.add([f(p) for s in(-1,1) for p in((s*w/2,-d/2,z),(s*w/2,d/2,z),(s*w/2,0,z+hh))],[(0,2,1),(3,4,5)] if not ax else [(0,2,1),(3,4,5)],WL,smooth=False)
def hwin(b,e,x,y,z,w,hh,ax=0,s=-1,sill=True): # 창: ax 0 이면 앞뒤 벽, 1 이면 옆벽. s 는 바라보는 쪽
    def q(B_,u,o,zz,a,t,c,col):B_.box((x+u if not ax else x+s*o,y+s*o if not ax else y+u,zz),(a,t,c) if not ax else (t,a,c),col)
    q(e,0,.006,z,w,.012,hh,glass);f=.018
    for u in(-1,1):q(b,u*(w/2+f/2),.01,z,f,.026,hh+f*2,tr)
    q(b,0,.01,z+hh/2+f/2,w,.026,f,tr);q(b,0,.014,z-hh/2-f/2,w+.05 if sill else w,.036,f,tr);q(b,0,.014,z,.01,.01,hh,tr)
def door(b,x,y,z=.0,c=h('7a4a2a')):b.box((x,y-.008,z+.15),(.15,.03,.27),tr);b.box((x,y-.018,z+.145),(.115,.025,.25),c);b.box((x,y-.06,z+.012),(.22,.12,.024),stone);b.box((x+.035,y-.036,z+.15),(.012,.012,.02),h('ffcf3a'))
def home(k,f):
    b=B();e=B();f(b,e);KEEP.append(b.done(f'house{k}',True,.16,.5));KEEP.append(e.done(f'win{k}',False))
def farm(b,e): # 낮은 모임지붕 시골집: 툇마루와 기둥
    w,d,z=.96,.58,.36;b.box((0,0,z/2),(w,d,z),WL);b.box((0,0,.025),(w+.04,d+.04,.05),stone);pitched(b,(0,0),w,d,z,.25,.11,.2)
    b.box((0,-d/2-.055,.05),(w*.62,.11,.05),h('a8794a'))
    for x in(-.3,0,.3):b.box((x,-d/2-.1,.2),(.022,.022,.3),h('8a5f38'))
    hwin(b,e,-.16,-d/2,.21,.2,.17);hwin(b,e,.16,-d/2,.21,.12,.2,sill=False);hwin(b,e,.39,-d/2,.22,.1,.12)
    for s in(-1,1):hwin(b,e,s*w/2,0,.22,.16,.13,1,s)
    hwin(b,e,-.2,d/2,.23,.2,.1,0,1);hwin(b,e,.22,d/2,.23,.14,.1,0,1);b.box((-.4,.1,.56),(.07,.07,.2),h('a8684a'));b.box((-.4,.1,.665),(.09,.09,.02),h('7d4a34'))
home(0,farm)
def two(b,e): # 2층집: 앞으로 나온 맞배 방과 베란다
    w,d,z=.78,.6,.7;b.box((0,0,z/2),(w,d,z),WL);b.box((0,0,.03),(w+.04,d+.04,.06),stone);pitched(b,(0,0),w,d,z,.27,.08)
    b.box((-.19,-d/2-.07,z/2),(.34,.16,z),WL);b.box((-.19,-d/2-.07,.03),(.37,.19,.06),stone);pitched(b,(-.19,-.2),.5,.34,z,.17,.05,0,1)
    b.box((.2,-d/2-.08,.37),(.38,.17,.03),tr)
    for i in range(6):b.box((.03+i*.068,-d/2-.155,.44),(.01,.01,.12),tr)
    b.box((.2,-d/2-.155,.505),(.38,.018,.016),tr);b.box((.37,-d/2-.15,.18),(.025,.025,.36),tr);door(b,.1,-d/2)
    hwin(b,e,.28,-d/2,.2,.12,.15);hwin(b,e,.2,-d/2,.54,.22,.2,sill=False);hwin(b,e,-.19,-d/2-.15,.2,.18,.17);hwin(b,e,-.19,-d/2-.15,.53,.18,.17)
    for s in(-1,1):hwin(b,e,s*w/2,.08,.2,.16,.14,1,s);hwin(b,e,s*w/2,.08,.53,.16,.14,1,s)
    for x in(-.2,.2):hwin(b,e,x,d/2,.53,.15,.14,0,1);hwin(b,e,x,d/2,.2,.15,.14,0,1)
    b.box((.25,.16,.95),(.1,.09,.26),h('a8684a'));b.box((.25,.16,1.085),(.12,.11,.025),h('7d4a34'))
home(1,two)
def ell(b,e): # ㄱ자집
    z=.42;b.box((0,.1,z/2),(.98,.44,z),WL);b.box((.3,-.19,z/2),(.38,.3,z),WL);b.box((0,.1,.025),(1.01,.47,.05),stone);b.box((.3,-.19,.025),(.41,.33,.05),stone)
    pitched(b,(0,.1),.98,.44,z,.24,.08);pitched(b,(.3,-.1),.48,.38,z,.21,.07,0,1);door(b,-.08,-.12,0,h('3f6f6a'));hwin(b,e,-.33,-.12,.23,.2,.16);hwin(b,e,.3,-.34,.23,.2,.16);hwin(b,e,-.49,.1,.23,.18,.14,1,-1);hwin(b,e,.49,.05,.23,.2,.14,1,1)
    for x in(-.3,0,.3):hwin(b,e,x,.32,.24,.14,.12,0,1)
    b.box((-.3,.2,.64),(.08,.08,.2),h('a8684a'));b.box((-.3,.2,.75),(.1,.1,.02),h('7d4a34'))
home(2,ell)
def slab(b,e): # 옥상이 초록인 네모집: 물탱크와 바깥 계단
    w,d,z=.76,.6,.76;b.box((0,0,z/2),(w,d,z),WL);b.box((0,0,.03),(w+.04,d+.04,.06),stone);b.box((0,0,.39),(w+.03,d+.03,.03),tr);b.box((0,0,z+.005),(w-.04,d-.04,.02),h('4f9a72'))
    for s in(-1,1):b.box((0,s*(d/2+.0),z+.05),(w+.05,.035,.1),tr);b.box((s*(w/2+.005),0,z+.05),(.035,d+.03,.1),tr)
    b.box((-.2,.13,z+.13),(.24,.24,.24),WL);b.box((-.2,.13,z+.26),(.28,.28,.025),tr);b.box((-.2,.005,z+.11),(.09,.015,.17),h('3f6f8a'));b.tube([(.2,.12,z+.07),(.2,.12,z+.2)],.085,h('3d8fc4'),14);b.ball((.2,.12,z+.2),(.085,.085,.035),h('5aa8d8'),14,6)
    for i in range(7):b.box((w/2+.06,-.24+i*.065,.03+i*.052),(.12,.07,.06+i*.104 if 0 else .05),stone)
    for i in range(3):b.tube([(.02+i*.0,-.2,z+.1),(.02,-.2,z+.22)],.006,st,4)
    b.tube([(-.3,-.2,z+.2),(.28,-.2,z+.2)],.004,st,4)
    for i,c in enumerate((h('f2f2ee'),h('e8776a'),h('f2f2ee'),h('6aa5cf'))):b.box((-.22+i*.13,-.2,z+.145),(.085,.008,.11),c) # 빨래
    door(b,-.02,-d/2,0,h('40525c'));hwin(b,e,-.24,-d/2,.21,.17,.16);hwin(b,e,.23,-d/2,.21,.17,.16);hwin(b,e,-.18,-d/2,.58,.24,.17);hwin(b,e,.2,-d/2,.58,.2,.17)
    for zz in(.21,.58):hwin(b,e,-w/2,0,zz,.2,.15,1,-1);hwin(b,e,w/2,.1,zz+.02,.13,.13,1,1);[hwin(b,e,x,d/2,zz,.15,.14,0,1) for x in(-.2,.2)]
home(3,slab)
@item('yard',.3,True,.7)
def _(b): # 마당: 다진 흙과 낮은 돌담, 떨기나무, 장독
    b.box((0,-.06,-.14),(1.02,1.02,.31),h('b7a884'));r=lambda i,k=1:.5+.5*math.sin(i*12.9*k)
    for s in(-1,1):
        for i in range(6):b.box((s*.5,-.48+i*.175,.045),(.06,.165,.09+.03*r(i+s*3)),mixc(h('a39b8b'),h('c9c0ac'),r(i,2)))
    for i in range(6):
        if i not in(2,3):b.box((-.43+i*.172,-.565,.045),(.165,.06,.09+.03*r(i,3)),mixc(h('a39b8b'),h('c9c0ac'),r(i,4)))
    for x,y,q in((-.4,-.44,.085),(.39,-.43,.1),(.42,.34,.08),(-.42,.3,.07)):b.ball((x,y,.06),(q,q,q*.9),lambda p:mixc(h('3f7a34'),h('7fb34a'),min(1,max(0,p.z*6))),8,5,lambda u:1+.2*nz(u*3+V3((x,y,0)),1,2))
    for i,x in enumerate((-.25,-.18,-.215)):b.ball((x,-.44+(.06 if i==2 else 0),.05),(.033,.033,.042),h('6b3f2a'),8,5)
def blob(b,c,r,i,lo,hi,n=9,m=6):b.ball(c,(r,r,r*.86),lambda p:mixc(lo,hi,min(1,max(0,(p.z-c[2])/r*.55+.45+.25*nz(p*6,1,2)))),n,m,lambda u:1+.2*nz(V3(c)*3+u*2.2,1,2))
def sprig(b,c,r,n,lo,hi,sz=.1): # 겉에 꽂는 잎 조각. 빛은 뭉치의 바깥쪽을 본다
    for i in range(n):
        z=1-2*(i+.5)/n;a=i*2.39996;q=math.sqrt(max(0,1-z*z));u=V3((q*math.cos(a),q*math.sin(a),z))
        if u.z<-.55:continue
        t=u.orthogonal().normalized();w=u.cross(t);k=a*1.7;x=(t*math.cos(k)+w*math.sin(k));p=V3(c)+V3((u.x*r,u.y*r,u.z*r*.86))*.97;s=sz*(.75+.5*R());y=(w*math.cos(k)-t*math.sin(k))*.6+u*.55;b.add([p-x*s*.5,p+y*s*.15+x*s*.1,p+x*s*.55+y*s*.4,p+y*s*.9],[(0,1,2,3),(3,2,1,0)],mixc(lo,hi,min(1,max(0,u.z*.5+.5+U(-.2,.25)))),N=[u]*4)
@item('tree',.35,True,.55)
def _(b): # 가지가 갈라지고 잎이 뭉치로 달린 나무
    bk=h('75573c');b.tube([(0,0,-.05),(.02,0,.3),(0,.01,.62)],[.085,.055,.045],bk,8)
    L=(((0,0,1.16),.36),((-.26,-.08,.94),.27),((.27,.03,.93),.28),((.04,-.27,.96),.26),((.0,.26,.95),.26),((-.07,.02,1.42),.23))
    for c,r in L[1:5]:b.tube([(0,0,.5),(c[0]*.55,c[1]*.55,.74),(c[0]*.9,c[1]*.9,c[2]-.05)],[.04,.028,.015],bk,5)
    for i,(c,r) in enumerate(L):blob(b,c,r,i,h('3f7f2e'),h('93c84c'));sprig(b,c,r*1.03,30,h('4c9134'),h('b6e068'),.13)
@item('fir',.35,True,.55)
def _(b): # 가지가 처지는 바늘잎나무
    b.tube([(0,0,-.05),(0,0,.5)],[.07,.05],h('6b4a30'),7)
    for i in range(8):
        t=i/8;r=.46*(1-t*.86);z=.24+i*.18;n=9;V=[(0,0,z+.34)]
        for j in range(n*2):
            a=j/(n*2)*TAU+i*.7;tip=j%2==0;q=r*((1+.14*math.sin(j*5+i)) if tip else .6);V.append((math.cos(a)*q,math.sin(a)*q,z-(.07 if tip else -.03)))
        N=n*2;up=mixc(h('2c6a3c'),h('6fae58'),t*.7+.1);b.add(V,[(0,1+j,1+(j+1)%N) for j in range(N)],[mixc(up,h('8cc468'),R()*.35) for _ in range(N)],smooth=False);b.add(V+[(0,0,z+.1)],[(len(V),1+(j+1)%N,1+j) for j in range(N)],h('1d4a2c'),smooth=False)
@item('pylon',.3)
def _(b):
    c=h('c3ccd1')
    for x in(-1,1):
        for y in(-1,1):b.tube([(x*.22,y*.22,0),(x*.05,y*.05,1.5),(x*.03,y*.03,2.1)],.018,c,6)
    for z0,z1,a0,a1 in((0.1,.55,.21,.155),(.55,.95,.155,.11),(.95,1.3,.11,.07)):
        for s in(-1,1):
            for ax in(0,1):
                p=(lambda u,v,z:(u,v,z)) if ax else (lambda u,v,z:(v,u,z));b.tube([p(-a0,s*a0,z0),p(a1,s*a1,z1)],.01,c,5);b.tube([p(a0,s*a0,z0),p(-a1,s*a1,z1)],.01,c,5)
    for z,w in((1.5,.5),(1.85,.36)):
        b.tube([(-w,0,z),(0,0,z+.07),(w,0,z)],[.012,.03,.012],c,6)
        for s in(-1,1):b.tube([(s*w,0,z),(s*w,0,z-.13)],.022,h('7fc4d8'),8)
@item('sub',.3)
def _(b):
    rb(b,(0,0,.03),(1.1,.7,.06),cc,.02);px(b,(-.22,0,.545),(.44,.4,.03),h('3f6a63'));px(b,(.3,.05,.4),(.38,.44,.03),h('4d6f86'));[b.tube([(-.34+i*.12,0,.56+j*.035),(-.34+i*.12,0,.572+j*.035)],.042,h('f3ead9'),10) for i in range(3) for j in range(4)];rb(b,(-.22,0,.3),(.4,.36,.46),h('5d8f86'),.03);rb(b,(.3,.05,.22),(.34,.4,.34),h('f1f4f4'),.03)
    for i in range(3):b.tube([(-.34+i*.12,0,.52),(-.34+i*.12,0,.72)],[.035,.02],h('e8cfa6'),8)
    for i in range(5):rb(b,(-.38+i*.08,-.2,.28),(.03,.06,.34),h('4a776f'),.006)
    rb(b,(.3,-.155,.24),(.1,.02,.12),h('ffcf3a'),.006)
@item('sign',.2)
def _(b):
    for s in(-1,1):b.tube([(s*.3,0,0),(s*.3,0,.5)],.03,h('8a5f38'),8)
    rb(b,(0,-.02,.48),(.82,.06,.36),h('c98f55'),.02);rb(b,(0,-.055,.48),(.72,.01,.27),h('fff3d6'),.004)
@item('post',.15)
def _(b):
    b.tube([(0,0,0),(0,0,.26),(0,0,.3)],[.035,.032,.01],h('a87848'),7)
    for z in(.11,.2):rb(b,(.5,0,z),(1.0,.022,.035),h('c99a63'),.006)
@item('rock',.2)
def _(b): # 모난 바위
    for c,d,q in(((0,0,.07),(.22,.17,.17),3),((.17,-.07,.03),(.1,.09,.08),7)):b.ball(c,d,[mixc(h('77766f'),h('a9a598'),R()) for _ in range(54)],9,6,lambda u,q=q:1+.5*nz(u*1.3+V3((q,1,2)),1,2))
    b.sm=[False]*len(b.sm)
@item('lamp',.1)
def _(b):b.tube([(0,0,0),(0,0,.62),(0,-.1,.7)],[.02,.015,.012],dkm,7);b.ball((0,-.12,.68),(.05,.05,.035),h('fff2c0'),10,6)
@item('flow',.1,False)
def _(b): # 들꽃 한 포기
    for i in range(6):
        a=i*2.4;r=.05+.035*(i%3);x,y=math.cos(a)*r,math.sin(a)*r;z=.1+.02*(i%4);b.add([(x*.5-.005,y*.5,0),(x*.5+.005,y*.5,0),(x,y,z)],[(0,1,2),(2,1,0)],h('5d8f3a'));c=wh
        for j in range(5):k=j/5*TAU;b.add([(x,y,z+.004),(x+math.cos(k-.45)*.02,y+math.sin(k-.45)*.02,z+.01),(x+math.cos(k)*.03,y+math.sin(k)*.03,z+.006),(x+math.cos(k+.45)*.02,y+math.sin(k+.45)*.02,z+.01)],[(0,1,2,3),(3,2,1,0)],c,N=[(0,0,1)]*4)
        b.add([(x-.008,y-.008,z+.013),(x+.008,y-.008,z+.013),(x+.008,y+.008,z+.013),(x-.008,y+.008,z+.013)],[(0,1,2,3)],h('ffc62e'))
@item('reed',.1,False)
def _(b):
    for i in range(7):a=i*2.4;x=.09*math.cos(a)*(i%3);y=.09*math.sin(a)*(i%3);b.tube([(x,y,0),(x+.02*math.cos(a),y,.3+.05*(i%4))],[.012,.006],h('7fae4a'),5);b.ball((x+.02*math.cos(a),y,.32+.05*(i%4)),(.02,.02,.06),h('8a5a34'),7,5)
exec(_s[_s.index("bpy.ops.object.select_all(action='DESELECT')\nfor o in KEEP"):])
