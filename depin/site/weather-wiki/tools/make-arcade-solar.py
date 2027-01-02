# 「볕 들 날」의 3D 조각을 Blender 로 만든다: <bpy 가 있는 파이썬> tools/make-arcade-solar.py <작업 폴더>
# 시설과 집은 make-arcade-solar-real.py 가 만들고, 여기서는 작은 것만. 한 칸이 1(8미터). 앞(남쪽)은 -y. 연장은 make-arcade-roll.py 의 앞부분을 그대로 쓴다. 바깥 모델이나 사진은 쓰지 않았다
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
al=h('e6ebee');st=h('9aa7b0');dkm=h('39424c');gr=h('4f8a3c');cc=h('d8d2c4');ivory=h('f3f4f0');steel=h('b9c3ca')
@item('pylon',.3)
def _(b):
    c=h('8f999f')
    for x in(-1,1):
        for y in(-1,1):b.tube([(x*.22,y*.22,0),(x*.05,y*.05,1.5),(x*.03,y*.03,2.1)],.009,c,5)
    for z0,z1,a0,a1 in((0.1,.55,.21,.155),(.55,.95,.155,.11),(.95,1.3,.11,.07)):
        for s in(-1,1):
            for ax in(0,1):
                p=(lambda u,v,z:(u,v,z)) if ax else (lambda u,v,z:(v,u,z));b.tube([p(-a0,s*a0,z0),p(a1,s*a1,z1)],.0045,c,4);b.tube([p(a0,s*a0,z0),p(-a1,s*a1,z1)],.0045,c,4)
    for z,w in((1.5,.5),(1.85,.36)):
        b.tube([(-w,0,z),(0,0,z+.07),(w,0,z)],[.006,.016,.006],c,6)
        for s in(-1,1):b.tube([(s*w,0,z),(s*w,0,z-.13)],.012,h('6b4a3c'),8)
@item('sign',.2)
def _(b): # 땅 알림판
    for s in(-1,1):b.tube([(s*.2,0,0),(s*.2,0,.34)],.012,h('8d979d'),6)
    px(b,(0,-.014,.28),(.5,.016,.2),h('e9ebea'));px(b,(0,-.024,.28),(.44,.006,.14),h('2c5f86'))
@item('post',.15)
def _(b): # 철망 울타리 한 칸
    b.tube([(0,0,0),(0,0,.22)],.009,h('5f7a68'),6)
    for z in(.03,.085,.14,.2):px(b,(.5,0,z),(1.0,.004,.006),h('6f8a78'))
    for i in range(1,10):px(b,(i*.1,0,.115),(.003,.003,.18),h('6f8a78'))
@item('rock',.2)
def _(b): # 모난 바위
    for c,d,q in(((0,0,.07),(.22,.17,.17),3),((.17,-.07,.03),(.1,.09,.08),7)):b.ball(c,d,[mixc(h('56554f'),h('85827a'),R()) for _ in range(54)],9,6,lambda u,q=q:1+.5*nz(u*1.3+V3((q,1,2)),1,2))
    b.sm=[False]*len(b.sm)
@item('lamp',.1)
def _(b):b.tube([(0,0,0),(0,0,.8),(0,-.05,.86),(0,-.2,.88)],[.013,.01,.009,.007],h('9aa3a8'),6);px(b,(0,-.24,.878),(.035,.1,.014),h('dfe3e4'))
@item('reed',.1,False)
def _(b):
    for i in range(7):a=i*2.4;x=.09*math.cos(a)*(i%3);y=.09*math.sin(a)*(i%3);b.tube([(x,y,0),(x+.02*math.cos(a),y,.3+.05*(i%4))],[.012,.006],h('6f7f3f'),5);b.ball((x+.02*math.cos(a),y,.32+.05*(i%4)),(.02,.02,.06),h('8a5a34'),7,5)
exec(_s[_s.index("bpy.ops.object.select_all(action='DESELECT')\nfor o in KEEP"):])
