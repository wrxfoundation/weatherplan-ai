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
al=h('dfe6ea');st=h('9aa7b0');dkm=h('39424c');gr=h('4f8a3c');cc=h('e9e2d4')
@item('pbase',.2)
def _(b):
    for s in(-1,1):b.tube([(s*.3,.0,0),(s*.3,0,.3)],.028,st,10);b.tube([(s*.3,0,0),(s*.3,0,.02)],.07,cc,10)
    b.tube([(-.44,0,.3),(.44,0,.3)],.026,al,10);rb(b,(0,0,.3),(.09,.1,.1),dkm,.015)
@item('ptop',.15)
def _(b): # 원점이 축. 유리는 화면 쪽에서 얹는다
    for y in(-.405,.405):rb(b,(0,y,.045),(.96,.035,.05),al,.01)
    for x in(-.465,.465):rb(b,(x,0,.045),(.035,.84,.05),al,.01)
    rb(b,(0,0,.035),(.92,.8,.02),h('22303f'),.004)
    for x in(-.3,.3):rb(b,(x,0,.015),(.035,.7,.03),st,.006)
@item('sbase',.3)
def _(b):
    b.tube([(0,0,0),(0,0,.035)],[.17,.15],cc,18);b.tube([(0,0,.02),(.015,.0,.5),(0,0,.95)],[.06,.05,.045],gr,12);b.ball((0,0,.96),(.085,.085,.085),h('3d7030'),14,10)
    for s,z in((-1,.36),(1,.54)):
        V=[];F=[];n=8
        for i in range(n+1):
            t=i/n;w=.13*math.sin(math.pi*min(1,t*.92+.06))**.8;x=s*(.03+.36*t);zz=z+.2*t-.24*t*t
            V+=[(x,-w,zz+.03),(x,0,zz),(x,w,zz+.03)]
        for i in range(n):
            for j in(0,1):q=(i*3+j,i*3+j+1,i*3+j+4,i*3+j+3);F+=[q,q[::-1]]
        b.add(V,F,h('66a844'),smooth=False)
@item('stop',.2)
def _(b): # 해바라기 머리: 둥근 판 둘레에 꽃잎. 위(+z)를 본다
    for k,(r0,r1,c,z) in enumerate(((.4,.62,h('ffc21c'),.02),(.4,.56,h('ffd95a'),.045))):
        for i in range(16):
            a=(i+.5*k)/16*TAU;d=V3((math.cos(a),math.sin(a),0));e=V3((-d.y,d.x,0));V=[d*r0-e*.05,d*r0+e*.05,d*(r0+(r1-r0)*.55)+e*.082,d*r1,d*(r0+(r1-r0)*.55)-e*.082];V=[v+V3((0,0,z+(.02 if j==3 else 0))) for j,v in enumerate(V)];V.append(d*(r0+(r1-r0)*.5)+V3((0,0,z+.03)));F=[(0,1,5),(1,2,5),(2,3,5),(3,4,5),(4,0,5)];b.add(V,F+[f[::-1] for f in F],c,smooth=False)
    b.tube([(0,0,-.03),(0,0,.05)],[.3,.45],h('5b3f22'),36);b.tube([(math.cos(a)*.445,math.sin(a)*.445,.055) for a in np.linspace(0,TAU,41)],.022,h('8a5a2a'),8,cap=False)
@item('bat',.25)
def _(b):
    rb(b,(0,0,.035),(.86,.72,.07),cc,.02);rb(b,(0,0,.42),(.76,.6,.7),h('f4f7f8'),.05);rb(b,(0,0,.79),(.8,.64,.05),h('2f9a8f'),.02)
    for s in(-1,1):
        for i in range(6):rb(b,(s*.385,(i-2.5)*.085,.42),(.03,.045,.5),h('c9d3d8'),.008)
        b.tube([(s*.2,0,.8),(s*.2,0,.9)],[.05,.04],h('e8742a') if s>0 else dkm,12)
    rb(b,(0,-.3,.42),(.34,.03,.54),h('26323c'),.01)
    rb(b,(.28,-.302,.66),(.09,.02,.09),h('ffcf3a'),.01);rb(b,(-.27,-.302,.3),(.1,.02,.22),h('dbe3e7'),.01)
@item('mbase',.25)
def _(b):b.tube([(0,0,0),(0,0,.03)],[.15,.13],cc,16);b.tube([(0,0,0),(0,0,.5)],[.045,.035],st,12);b.ball((0,0,.5),(.06,.06,.06),dkm,12,8)
@item('mtop',.15)
def _(b):
    rb(b,(0,0,.02),(.86,.74,.025),al,.01)
    for x in(-.2,.2):rb(b,(x,0,-.0),(.03,.66,.035),st,.006)
    rb(b,(0,0,-.01),(.8,.04,.04),st,.006)
@item('tower',.5)
def _(b):
    rb(b,(0,0,.05),(.96,.96,.1),cc,.03);n=14;b.tube([(0,0,.1),(0,0,1.6),(0,0,3.9)],[.2,.155,.13],h('f3ead9'),28)
    for z in(1.0,1.9,2.8):b.tube([(0,0,z),(0,0,z+.07)],[.185-.018*z,.183-.018*z],h('e0733a'),28)
    b.tube([(0,0,3.85),(0,0,3.95)],[.15,.24],st,28);b.tube([(0,0,4.5),(0,0,4.56),(0,0,4.66)],[.2,.24,.1],st,28);b.tube([(0,0,4.66),(0,0,4.95)],[.015,.008],dkm,6)
    for a in range(8):b.tube([(math.cos(a/8*TAU)*.225,math.sin(a/8*TAU)*.225,3.95),(math.cos(a/8*TAU)*.225,math.sin(a/8*TAU)*.225,4.5)],.012,dkm,6)
    for s,c in((-1,h('e2572f')),(1,h('3f93b5'))):
        b.tube([(s*.3,-.24,.08),(s*.3,-.24,.5)],.165,h('f7f5ef'),24);b.ball((s*.3,-.24,.5),(.165,.165,.07),h('f7f5ef'),24,10);b.tube([(s*.3,-.24,.27),(s*.3,-.24,.37)],.169,c,24);b.tube([(s*.3,-.1,.3),(s*.3,.1,.34),(s*.12,.1,.38)],.025,st,8)
    rb(b,(0,.3,.24),(.5,.26,.3),h('e7eef0'),.03);rb(b,(0,.3,.41),(.54,.3,.04),h('2f9a8f'),.015)
@item('tcore',.1,False)
def _(b):b.tube([(0,0,3.95),(0,0,4.5)],.185,wh,28)
# ── 마을: 창문은 따로 구워 밤마다 켠다
def home(k,w,d,z,hh,wall,rf,two=False):
    b=B();e=B();tr=h('fffaf0');rb(b,(0,0,z/2),(w,d,z),wall,.015);rb(b,(0,0,.03),(w+.05,d+.05,.06),h('b9b2a4'),.012)
    o=.07;L=math.hypot(d/2+o,hh*(1+o/(d/2)));a=math.atan2(hh,d/2)
    for s in(-1,1):
        for i in range(5):
            t=(i+.5)/5;y=s*(d/2+o)*(1-t);zz=z+hh*(1-abs(y)/(d/2))+.02;rb(b,(0,y,zz),(w+.14,L/5+.02,.035),mixc(rf,tuple(c*.8 for c in rf),(i%2)*.6),.008,(-s*a+ -s*.05,0,0))
        b.add([(s*w/2,-d/2,z),(s*w/2,d/2,z),(s*w/2,0,z+hh)],[(0,1,2),(2,1,0)],wall,smooth=False)
    b.tube([(-w/2-.08,0,z+hh+.03),(w/2+.08,0,z+hh+.03)],.025,rf,8);rb(b,(w*.28,d*.2,z+hh*.8),(.1,.1,.3),h('a8684a'),.012)
    def win(x,y,zz,ww,hh2,ax):
        q=(.02,ww,hh2) if ax else (ww,.02,hh2);p=(.035,ww+.04,hh2+.04) if ax else (ww+.04,.035,hh2+.04);rb(b,(x,y,zz),tuple(v*(.5 if (i==0)==ax and i<2 else 1) for i,v in enumerate(p)),tr,.006);rb(e,(x+(.014*(1 if x>0 else -1) if ax else 0),y-(0 if ax else .014*(1 if y<0 else -1)),zz),q,h('ffe2a0'),.004)
        if not ax:rb(b,(x,y-(.03 if y<0 else -.03),zz),(.012,.01,hh2),tr,.002);rb(b,(x,y-(.03 if y<0 else -.03),zz),(ww,.01,.012),tr,.002)
    fl=(z*.28,z*.72) if two else (z*.55,);
    for f in fl:
        for x in((-.3,.3) if f!=fl[0] or not two else(-.3,.3)):win(x*w,-d/2,f,.17,.17,False)
        for s in(-1,1):win(s*w/2,0,f,.17,.17,True)
    rb(b,(0,-d/2,.15),(.15,.03,.26),h('7a4a2a'),.01);rb(b,(0,-d/2-.06,.02),(.22,.12,.04),h('cfc8b8'),.01);rb(b,(0,-d/2-.05,.31),(.24,.12,.025),rf,.006);b.ball((.045,-d/2-.02,.15),(.012,.012,.012),h('ffcf3a'),6,4)
    KEEP.append(b.done(f'house{k}',True,.12,.4));KEEP.append(e.done(f'win{k}',False))
home(0,.86,.66,.46,.34,h('fbf3e2'),h('d9543a'));home(1,.74,.7,.82,.34,h('f6e3c4'),h('2f7fa6'),True);home(2,1.0,.62,.44,.38,h('eef3ec'),h('4d8f5f'));home(3,.7,.62,.86,.3,h('f7d9c9'),h('7a5a94'),True)
@item('tree',.35,True,.5)
def _(b):
    b.tube([(0,0,-.05),(.02,0,.35),(0,.01,.75)],[.1,.065,.04],h('7a5638'),10)
    for c,r in(((0,0,1.15),.42),((-.24,-.1,.95),.3),((.25,.02,.92),.31),((.05,-.24,.98),.3),((.02,.24,.96),.29),((-.08,0,1.42),.27)):b.ball(c,(r,r,r*.92),lambda p:mixc(h('4f8f35'),h('a5d15a'),min(1,max(0,(p.z-.72)*1.15+.22*nz(p*5,1,2)))),22,16,lambda u,c=c:1+.13*nz(V3(c)*3+u*2.6,1,3))
@item('fir',.35,True,.5)
def _(b):
    b.tube([(0,0,-.05),(0,0,.4)],[.08,.06],h('6b4a30'),9)
    for i in range(5):
        t=i/5;r=.44*(1-t*.82);z=.28+i*.27;V=[(0,0,z+.46)];n=18
        for j in range(n):a=j/n*TAU+i;q=r*(1 if j%2 else .82);V.append((math.cos(a)*q,math.sin(a)*q,z-(.05 if j%2 else 0)))
        b.add(V,[(0,1+j,1+(j+1)%n) for j in range(n)]+[tuple(range(n,0,-1))],[mixc(h('2f6a3a'),h('5b9a4a'),R()) for _ in range(n)]+[h('1f4a2a')],smooth=False)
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
    rb(b,(0,0,.03),(1.1,.7,.06),cc,.02);rb(b,(-.22,0,.3),(.4,.36,.46),h('5d8f86'),.03);rb(b,(.3,.05,.22),(.34,.4,.34),h('f1f4f4'),.03)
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
def _(b):b.ball((0,0,.08),(.24,.18,.15),h('b6b3a8'),12,8,lambda u:1+.3*nz(u*1.6+V3((3,1,2)),1,2))
@item('lamp',.1)
def _(b):b.tube([(0,0,0),(0,0,.62),(0,-.1,.7)],[.02,.015,.012],dkm,7);b.ball((0,-.12,.68),(.05,.05,.035),h('fff2c0'),10,6)
@item('reed',.1,False)
def _(b):
    for i in range(7):a=i*2.4;x=.09*math.cos(a)*(i%3);y=.09*math.sin(a)*(i%3);b.tube([(x,y,0),(x+.02*math.cos(a),y,.3+.05*(i%4))],[.012,.006],h('7fae4a'),5);b.ball((x+.02*math.cos(a),y,.32+.05*(i%4)),(.02,.02,.06),h('8a5a34'),7,5)
@item('puffc',.6,True,.35)
def _(b):
    for c,r in(((0,0,0),.62),((-.6,.05,-.1),.42),((.62,0,-.08),.46),((.25,-.2,.28),.44),((-.28,.1,.26),.42),((1.02,.05,-.18),.27),((-.98,0,-.2),.26)):b.ball(c,(r,r*.8,r*.74),wh,26,18,lambda u,c=c:1+.1*nz(V3(c)*2+u*2.2,1,3))
exec(_s[_s.index("bpy.ops.object.select_all(action='DESELECT')\nfor o in KEEP"):])
