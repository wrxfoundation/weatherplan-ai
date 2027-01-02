# 「볕 들 날」의 시설과 마을을 실물 비례(미터)로 만들고 사진 결을 입혀 굽는다: <bpy 가 있는 파이썬> tools/make-arcade-solar-real.py <결 폴더> <작업 폴더> [이름들]
# 결은 Poly Haven 의 CC0 사진(tools/solar-photo/fetch.py 가 받는다. 차례는 그 옆의 run.sh). 게임의 한 칸은 8미터. 앞(남쪽)은 -y
import bpy,bmesh,sys,math,os,json,numpy as np
from mathutils import Vector as Ve,Matrix
TEX,OUT=sys.argv[1],sys.argv[2];ONLY=sys.argv[3].split(',') if len(sys.argv)>3 else None;os.makedirs(OUT+'/bk',exist_ok=True);TAU=math.tau;K=8.
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=40;S.cycles.max_bounces=4;S.view_settings.view_transform='Standard';S.world=bpy.data.worlds.new('w');S.world.use_nodes=True;S.world.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);S.render.bake.margin=5
MT={}
def photo(name,src,mean,size,pw=1.,sat=1.,rot=False): # 사진의 얼룩과 결만 남기고 빛깔은 mean 으로
    im=bpy.data.images.load(f'{TEX}/{src}_Diffuse.jpg');im.colorspace_settings.name='sRGB';w,h=im.size;a=np.array(im.pixels[:],dtype=np.float32).reshape(h,w,4)[...,:3]**2.2;a=a/a.mean((0,1));l=a.mean(-1,keepdims=True);a=(l+(a-l)*sat)**pw
    if rot:a=np.rot90(a)
    a=np.clip(a*np.array(mean,dtype=np.float32),0,1)**(1/2.2);o=np.ones((a.shape[0],a.shape[1],4),np.float32);o[...,:3]=a;n=bpy.data.images.new(name,a.shape[1],a.shape[0]);n.pixels[:]=o.ravel();n.pack();bpy.data.images.remove(im)
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0;x=t.nodes.new('ShaderNodeTexImage');x.image=n;u=t.nodes.new('ShaderNodeUVMap');u.uv_map='ph';t.links.new(u.outputs[0],x.inputs[0]);t.links.new(x.outputs[0],b.inputs[0]);MT[name]=(m,size)
def flat(name,c):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs[0].default_value=(*c,1);b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0;MT[name]=(m,1.)
photo('plaster','white_plaster_02',(.62,.60,.55),4,1.2);photo('cream','white_plaster_02',(.58,.49,.34),4,1.2);photo('brick','large_red_bricks',(.30,.125,.075),1.5,.9);photo('brick2','brick_wall_10',(.36,.27,.19),1.8,.7)
photo('giwa','grey_roof_tiles_02',(.062,.066,.072),2.2,1.3,.5);photo('clay','clay_roof_tiles_02',(.30,.105,.05),3.2,1.,.9);photo('blue','box_profile_metal_sheet',(.045,.13,.27),3.,1.5,.2);photo('orange','box_profile_metal_sheet',(.34,.12,.055),3.,1.5,.2);photo('grey','corrugated_iron_02',(.33,.34,.35),2.,1.1,.2)
photo('green','concrete_floor_02',(.045,.19,.105),5,.55,.2);photo('conc','concrete_floor_02',(.42,.40,.36),5,.5,.6);photo('concw','concrete_wall_008',(.50,.48,.44),6,1.6,.5);photo('white','box_profile_metal_sheet',(.66,.67,.67),2.2,.8,.05);photo('paint','white_plaster_02',(.62,.63,.63),6,.5,.2)
photo('galv','concrete_floor_02',(.40,.42,.44),3,.35,.1);photo('gravel','gravel_floor',(.34,.31,.26),2.5,1.);photo('dirt','brown_mud_dry',(.21,.155,.095),3.,.9);photo('hedge','leafy_grass',(.05,.085,.022),1.2,1.5)
flat('dark',(.03,.033,.037));flat('glass',(.035,.05,.062));flat('frame',(.62,.62,.60));flat('steel',(.30,.32,.34));flat('blue1',(.02,.17,.42));flat('yel',(.62,.36,.03));flat('back',(.50,.51,.52));flat('door',(.10,.055,.03));flat('doorg',(.10,.14,.15));flat('film',(.50,.53,.52));flat('red',(.42,.05,.03));flat('black',(.012,.012,.013));flat('body',(.72,.72,.72));flat('teal',(.03,.22,.2));flat('blk',(.02,.022,.026))
class B:
    def __init__(s):s.V=[];s.F=[];s.M=[];s.U=[]
    def face(s,P,m,uv=None):
        P=[Ve(p) for p in P];i=len(s.V);s.V+=P;s.F.append(tuple(range(i,i+len(P))));s.M.append(m);k=MT[m][1]
        if uv is None:
            n=Ve((0,0,0))
            for a,b in zip(P,P[1:]+P[:1]):n+=a.cross(b)
            n.normalize()
            if abs(n.z)<.35:t=Ve((-n.y,n.x,0)).normalized();uv=[(p.dot(t),p.z) for p in P]
            else: # 지붕: 기와 골이 물매를 따라 흐르게
                d=Ve((n.x,n.y,0));d=d.normalized() if d.length>.05 else Ve((0,-1,0));t=Ve((-d.y,d.x,0));e=n.cross(t);uv=[(p.dot(t),p.dot(e)) for p in P]
        s.U+=[(u/k,v/k) for u,v in uv]
    def box(s,c,d,m,rz=0,top=None,skip=''):
        x,y,z=(q/2 for q in d);R=Matrix.Rotation(rz,3,'Z');q=lambda a,b_,e:Ve(c)+R@Ve((a*x,b_*y,e*z));f={'t':[(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)],'b':[(-1,1,-1),(1,1,-1),(1,-1,-1),(-1,-1,-1)],'f':[(-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1)],'k':[(1,1,-1),(-1,1,-1),(-1,1,1),(1,1,1)],'r':[(1,-1,-1),(1,1,-1),(1,1,1),(1,-1,1)],'l':[(-1,1,-1),(-1,-1,-1),(-1,-1,1),(-1,1,1)]}
        for k,v in f.items():
            if k not in skip:s.face([q(*p) for p in v],top if k=='t' and top else m)
    def cyl(s,a,b,r0,r1,m,n=12,cap=True,cm=None):
        a,b=Ve(a),Ve(b);w=(b-a).normalized();t=w.orthogonal().normalized();e=w.cross(t);A=[a+(t*math.cos(i/n*TAU)+e*math.sin(i/n*TAU))*r0 for i in range(n)];C=[b+(t*math.cos(i/n*TAU)+e*math.sin(i/n*TAU))*r1 for i in range(n)];L=(b-a).length;cr=max(r0,r1)*TAU/n
        for i in range(n):j=(i+1)%n;s.face([A[i],A[j],C[j],C[i]],m,[(i*cr,0),((i+1)*cr,0),((i+1)*cr,L),(i*cr,L)])
        if cap:s.face(C,cm or m);s.face(A[::-1],cm or m)
    def roof(s,c,w,d,z,h,m,o=.55,hip=0.,ax=0,t=.16,edge='frame',gable=None):
        sl=h/(d/2);zo=z-o*sl;X=w/2+(o if hip else .4);Y=d/2+o;k=hip+(o if hip else 0);f=lambda p:(c[0]+(p[1] if ax else p[0]),c[1]+(-p[0] if ax else p[1]),p[2]);P=[(-X,-Y,zo),(X,-Y,zo),(X,Y,zo),(-X,Y,zo),(-X+k,0,z+h),(X-k,0,z+h)];T=[f((x,y,q+t)) for x,y,q in P];U=[f(p) for p in P]
        s.face([T[0],T[1],T[5],T[4]],m);s.face([T[2],T[3],T[4],T[5]],m)
        if hip:s.face([T[1],T[2],T[5]],m);s.face([T[3],T[0],T[4]],m)
        E=[(0,1),(2,3)]+([(1,2),(3,0)] if hip else [(1,5),(5,2),(3,4),(4,0)])
        for a,b in E:s.face([U[a],U[b],T[b],T[a]],edge)
        s.face([U[1],U[0],U[4],U[5]],'frame');s.face([U[3],U[2],U[5],U[4]],'frame')
        if hip:s.face([U[2],U[1],U[5]],'frame');s.face([U[0],U[3],U[4]],'frame')
        s.cyl(f((-X+k,0,z+h+t)),f((X-k,0,z+h+t)),.14,.14,m,6)
        if hip:
            for a,b in((0,4),(3,4),(1,5),(2,5)):s.cyl(T[a],T[b],.11,.11,m,5)
        if gable:
            for q in(-1,1):s.face([f(p) for p in((q*w/2,-d/2*q,z),(q*w/2,d/2*q,z),(q*w/2,0,z+h))],gable)
    def done(s,name,smooth=False):
        me=bpy.data.meshes.new(name);me.from_pydata(s.V,[],s.F);ms=sorted(set(s.M))
        for m in ms:me.materials.append(MT[m][0])
        ix=[ms.index(m) for m in s.M];me.polygons.foreach_set('material_index',ix);u=me.uv_layers.new(name='ph');u.data.foreach_set('uv',[v for p in s.U for v in p]);o=bpy.data.objects.new(name,me);S.collection.objects.link(o)
        if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        return o
OBJ={};WIN={}
def item(name,size=512,ground=True,smooth=None,mark=None):
    def d(f):OBJ[name]=(f,size,ground,smooth);return f
    return d
# ── 집
def win(b,e,x,y,z,w,h,ax=0,s=-1,sill=True): # ax 0 앞뒤 벽, 1 옆벽. s 는 바라보는 쪽
    f=lambda u,o,zz:(x+u,y+s*o,zz) if not ax else (x+s*o,y+u,zz);r=1 if (ax==0)==(s<0) else -1
    def bx(u,o,zz,a,t,c,m):b.box(f(u,o,zz),(a,t,c) if not ax else (t,a,c),m)
    q=[f(-w/2*r,.05,z-h/2),f(w/2*r,.05,z-h/2),f(w/2*r,.05,z+h/2),f(-w/2*r,.05,z+h/2)];e.face(q,'glass')
    for u in(-1,1):bx(u*(w/2+.04),.05,z,.08,.14,h+.16,'frame')
    bx(0,.05,z+h/2+.04,w,.14,.08,'frame');bx(0,.09,z-h/2-.05,w+(.24 if sill else 0),.24,.1,'conc' if sill else 'frame');bx(0,.07,z,.07,.06,h,'frame')
def door(b,x,y,w=1.1,m='door'):b.box((x,y-.03,1.15),(w+.2,.12,2.3),'frame');b.box((x,y-.08,1.1),(w,.08,2.15),m);b.box((x,y-.6,.08),(w+.8,1.1,.16),'conc')
def ac(b,x,y,z):b.box((x,y,z),(.85,.35,.65),'paint');b.cyl((x+.12,y-.18,z),(x+.12,y-.2,z),.24,.24,'dark',10)
def house(i,f):
    def g():
        b=B();e=B();f(b,e);WIN[i]=e;return b
    OBJ[f'house{i}']=(g,512,True,None)
def farm(b,e): # 기와 얹은 단층집
    w,d,z=10.4,6.2,2.9;b.box((0,0,.2),(w+.5,d+.5,.4),'conc');b.box((0,0,z/2+.2),(w,d,z),'plaster',skip='tb');b.roof((0,0),w,d,z+.2,2.1,'giwa',.85,2.1,edge='dark')
    b.box((0,-d/2-.6,.4),(w*.62,1.2,.14),'door')
    for x in(-3.2,-1.1,1.1,3.2):b.box((x,-d/2-1.05,1.75),(.18,.18,2.6),'door')
    win(b,e,-2.1,-d/2,1.55,1.8,1.9,sill=False);win(b,e,1.9,-d/2,1.55,2.2,1.9,sill=False);win(b,e,4.2,-d/2,1.9,1.1,1.);win(b,e,-4.3,-d/2,1.9,1.1,1.)
    for s in(-1,1):win(b,e,s*w/2,.3,1.9,1.5,1.1,1,s)
    for x in(-3,0,3):win(b,e,x,d/2,2,1.3,.9,0,1)
    b.box((-3.6,1.6,4.5),(.6,.6,1.5),'brick');ac(b,3.4,d/2+.35,.9)
house(0,farm)
def two(b,e): # 벽돌 2층집
    w,d,z=8.8,6.6,5.8;b.box((0,0,.15),(w+.3,d+.3,.3),'conc');b.box((0,0,z/2),(w,d,z),'brick',skip='tb');b.roof((0,0),w,d,z,2.3,'clay',.55,edge='frame',gable='brick');b.box((0,0,2.95),(w+.1,d+.1,.22),'plaster')
    b.box((2.2,-d/2-.8,2.95),(4.2,1.7,.2),'conc');b.box((2.2,-d/2-1.6,3.45),(4.2,.1,.95),'plaster');b.box((.15,-d/2-.8,3.45),(.1,1.7,.95),'plaster');b.box((4.25,-d/2-.8,3.45),(.1,1.7,.95),'plaster')
    for x in(.3,4.1):b.box((x,-d/2-1.5,1.45),(.25,.25,2.9),'plaster')
    door(b,1.1,-d/2);win(b,e,3.1,-d/2,1.6,1.5,1.3);win(b,e,-2.4,-d/2,1.6,2.2,1.4);win(b,e,-2.4,-d/2,4.5,2.2,1.4);win(b,e,2.2,-d/2,4.3,2.6,2.,sill=False)
    for s in(-1,1):
        for zz in(1.6,4.5):win(b,e,s*w/2,.6,zz,1.5,1.2,1,s)
    for x in(-2.5,2.5):
        for zz in(1.7,4.6):win(b,e,x,d/2,zz,1.4,1.1,0,1)
    b.box((2.6,1.5,7.7),(.8,.7,1.8),'brick');ac(b,-4.,-d/2-.35,.5)
house(1,two)
def ell(b,e): # 파란 지붕 ㄱ자집
    z=3.1;b.box((0,1,.15),(10.6,5,.3),'conc');b.box((0,1,z/2),(10.2,4.6,z),'cream',skip='tb');b.box((3.1,-2.3,z/2),(4,3.6,z),'cream',skip='tb');b.roof((0,1),10.2,4.6,z,1.5,'blue',.55,edge='frame',gable='cream');b.roof((3.1,-1.4),5.4,4,z,1.3,'blue',.5,0,1,edge='frame',gable='cream')
    door(b,-.3,-1.3,1.1,'doorg');win(b,e,-3.2,-1.3,1.7,2.4,1.5);win(b,e,3.1,-4.1,1.7,2.2,1.4);win(b,e,-5.1,1,1.8,1.5,1.2,1,-1);win(b,e,5.1,-1,1.8,1.6,1.2,1,1);win(b,e,5.1,1.8,1.8,1.,1.,1,1)
    for x in(-3,0,3):win(b,e,x,3.3,1.9,1.3,1.,0,1)
    b.box((-1.6,-2.3,2.5),(3.2,2.1,.07),'film') # 처마 밑 비가림
    for x in(-3.1,-.1):b.box((x,-3.3,1.25),(.08,.08,2.5),'steel')
    b.cyl((-4.6,3.9,0),(-4.6,3.9,1.5),.55,.55,'blue1',12)
house(2,ell)
def slab(b,e,fl=2,wall='brick',w=8.6,d=7.): # 옥상에 초록 방수를 칠한 양옥
    z=2.95*fl+.2;b.box((0,0,.15),(w+.3,d+.3,.3),'conc');b.box((0,0,z/2),(w,d,z),wall,skip='tb');b.face([(-w/2,-d/2,z),(w/2,-d/2,z),(w/2,d/2,z),(-w/2,d/2,z)],'green')
    for s in(-1,1):b.box((0,s*d/2,z+.4),(w+.35,.22,1.1),'plaster' if wall!='plaster' else 'conc');b.box((s*w/2,0,z+.4),(.22,d+.1,1.1),'plaster' if wall!='plaster' else 'conc')
    for k in range(1,fl):b.box((0,0,2.95*k+.15),(w+.12,d+.12,.25),'conc')
    b.box((-2.3,1.7,z+1.3),(3.2,2.9,2.6),wall,top='green');b.box((-2.3,1.7,z+2.65),(3.6,3.3,.14),'conc',top='green');b.box((-2.,.2,z+1.05),(.95,.08,2.),'doorg')
    b.cyl((2.3,1.7,z),(2.3,1.7,z+.5),.7,.7,'steel',8);b.cyl((2.3,1.7,z+.5),(2.3,1.7,z+1.9),.85,.85,'blue1',14);b.cyl((2.3,1.7,z+1.9),(2.3,1.7,z+2.1),.85,.3,'blue1',14)
    for x in(.2,3.6):b.box((x,-2.1,z+1.),(.05,.05,2.),'steel')
    for i,m in enumerate(('frame','red','frame','blue1')):b.box((.65+i*.75,-2.1,z+1.35),(.6,.04,.9),m)
    door(b,.3,-d/2,1.2,'doorg')
    for k in range(fl):
        zz=1.65+2.95*k;win(b,e,-2.5,-d/2,zz,2.3,1.5);win(b,e,2.7,-d/2,zz,1.9,1.4)
        if k:win(b,e,.3,-d/2,zz+.2,.9,1.1);b.box((-2.5,-d/2-.55,2.95*k+.2),(3.4,1.1,.14),'conc');b.box((-2.5,-d/2-1.07,2.95*k+.7),(3.4,.06,.9),'steel')
        for s in(-1,1):win(b,e,s*w/2,-1.2,zz,1.5,1.2,1,s);win(b,e,s*w/2,1.9,zz,1.1,1.,1,s)
        for x in(-2.5,2.5):win(b,e,x,d/2,zz,1.5,1.1,0,1)
        ac(b,1.6,-d/2-.3,2.95*k+.75)
house(3,slab);house(4,lambda b,e:slab(b,e,3,'plaster',9.6,7.4))
def red(b,e): # 주황 지붕 농가와 처마 창고
    w,d,z=9.2,5.6,2.9;b.box((0,0,.15),(w+.3,d+.3,.3),'conc');b.box((0,0,z/2),(w,d,z),'plaster',skip='tb');b.roof((0,0),w,d,z,1.9,'orange',.6,1.6,edge='frame')
    b.box((-3.2,-3.9,1.25),(2.9,2.2,2.5),'grey',top='grey');b.box((-3.2,-4.,2.55),(3.3,2.7,.1),'grey')
    door(b,-.6,-d/2);win(b,e,2.3,-d/2,1.65,2.6,1.6);[win(b,e,s*w/2,0,1.7,1.5,1.2,1,s) for s in(-1,1)];[win(b,e,x,d/2,1.8,1.3,1.,0,1) for x in(-2.7,0,2.7)];b.cyl((3.9,-3.3,0),(3.9,-3.3,1.3),.5,.5,'red',10)
house(5,red)
@item('yard',512)
def _():
    b=B();b.box((0,-.2,-1.),(9.4,9.,2.2),'conc',top='conc');b.face([(-4.6,-4.6,.11),(-1.2,-4.6,.11),(-1.2,-2.9,.11),(-4.6,-2.9,.11)],'dirt');b.face([(3.2,2.9,.11),(4.6,2.9,.11),(4.6,4.2,.11),(3.2,4.2,.11)],'dirt')
    for s in(-1,1):b.box((s*4.65,-.2,.7),(.2,9.,1.4),'concw')
    b.box((-2.6,-4.65,.7),(4.1,.2,1.4),'concw');b.box((3.6,-4.65,.7),(2.1,.2,1.4),'concw')
    for x in(-.5,2.5):b.box((x,-4.65,.95),(.4,.4,1.9),'brick')
    r=np.random.default_rng(2)
    for x,y,q in((-4.1,-4.1,.6),(-3.1,-4.1,.5),(-2.1,-4.1,.62),(4.,3.6,.7),(-4.2,4.,.5)):
        for k in range(3):a=k*2.1;b.cyl((x+math.cos(a)*q*.3,y+math.sin(a)*q*.3,0),(x+math.cos(a)*q*.3,y+math.sin(a)*q*.3,q*1.7),q*.75,q*.35,'hedge',7)
    return b
# ── 발전 시설
@item('pbase',128)
def _(): # 말뚝과 도는 축
    b=B()
    for x in(-2.5,2.5):b.box((x,0,1.2),(.2,.3,2.5),'galv');b.cyl((x,0,0),(x,0,.12),.45,.4,'conc',10)
    b.cyl((-3.6,0,2.4),(3.6,0,2.4),.14,.14,'galv',8);b.box((0,0,2.3),(.5,.45,.5),'paint');b.box((2.5,.45,1.3),(.6,.3,.9),'paint');return b
@item('ptop',128,False)
def _(): # 원점이 축. 위의 유리는 화면 쪽에서 얹는다
    b=B();b.box((0,0,.38),(7.24,6.26,.08),'back',top='frame')
    for y in(-2.1,-.7,.7,2.1):b.box((0,y,.28),(7.1,.12,.12),'galv')
    for x in(-2.4,0,2.4):b.box((x,0,.16),(.14,5.2,.14),'galv')
    return b
@item('sbase',128)
def _():
    b=B();b.box((0,0,.15),(2.6,2.6,.3),'conc');b.cyl((0,0,.3),(0,0,6.6),.42,.26,'paint',14);b.box((0,-.5,1.3),(.6,.35,1.1),'paint');b.cyl((0,0,6.5),(0,0,7.5),.5,.5,'galv',12);b.box((0,.35,7.2),(.7,.7,.8),'dark');return b
@item('stop',256,False)
def _(): # 열두 꽃잎: 꽃잎마다 태양 전지판 한 장. 원점이 축
    b=B();n=12;b.cyl((0,0,-.1),(0,0,.52),.55,.5,'paint',16)
    for i in range(n):
        a=i/n*TAU;c,s=math.cos(a),math.sin(a);f=lambda r,w,z:(r*c-w*s,r*s+w*c,z);P=[(r,w) for r,w in PET];T=[f(r*1.0+(.05 if r>2 else -.05),w*1.05,.46) for r,w in P];U=[f(r,w*1.03,.36) for r,w in P];b.face(T,'frame');b.face(U[::-1],'back')
        for j in range(len(P)):k=(j+1)%len(P);b.face([U[j],U[k],T[k],T[j]],'steel')
        b.cyl(f(.3,0,.25),f(3.3,0,.3),.07,.05,'galv',5)
    return b
PET=[(.62,-.14),(2.6,-.66),(3.1,-.72),(3.42,-.5),(3.55,0),(3.42,.5),(3.1,.72),(2.6,.66),(.62,.14)]
@item('bat',512)
def _(): # 20피트 축전 컨테이너 둘과 변환 장치
    b=B();b.box((0,0,.1),(7.5,6.8,.2),'gravel')
    for y,g in((-1.75,1),(1.55,0)):
        b.box((0,y,.3),(6.3,2.5,.24),'conc');b.box((0,y,1.72),(6.06,2.44,2.6),'white',top='paint');b.box((0,y,.5),(6.12,2.5,.16),'steel');b.box((0,y,3.0),(6.12,2.5,.12),'steel',top='paint')
        for x in(-3,3):
            for q in(-1,1):b.box((x,y+q*1.2,1.72),(.16,.16,2.7),'steel')
        for q in(-1,1):
            for i in range(5):
                x=-2.35+i*1.02
                if g and q<0 and i>3:continue
                b.box((x,y+q*1.24,1.65),(.94,.05,2.2),'paint');b.box((x+.34,y+q*1.28,1.5),(.05,.05,.7),'dark')
                for k in range(5):b.box((x-.05,y+q*1.275,.95+k*.12),(.55,.02,.05),'steel')
        for x in(-2.1,-.7,.7,2.1):b.box((x,y,3.2),(1.1,1.5,.36),'paint');b.cyl((x,y,3.39),(x,y,3.42),.42,.42,'dark',14);b.cyl((x,y,3.42),(x,y,3.44),.12,.12,'steel',8)
    b.box((2.35,-3.05,1.66),(1.15,.08,2.3),'blk');b.box((2.35,-3.07,2.88),(1.25,.1,.16),'teal')
    b.box((-3.35,0,.9),(.7,1.4,1.5),'paint');b.cyl((3.3,-.3,.2),(3.3,-.3,1.1),.1,.1,'yel',6);b.cyl((3.3,.3,.2),(3.3,.3,1.1),.1,.1,'yel',6);return b
@item('mbase',64)
def _():b=B();b.cyl((0,0,0),(0,0,.2),.8,.75,'conc',14);b.cyl((0,0,.2),(0,0,3.6),.28,.25,'galv',12);b.cyl((0,0,3.2),(0,0,3.9),.4,.4,'galv',10);b.box((0,-.35,1.5),(.5,.3,.8),'paint');return b
@item('mtop',128,False)
def _():
    b=B();b.cyl((-3.1,0,-.15),(3.1,0,-.15),.2,.2,'galv',10);b.box((0,0,.16),(7.,5.9,.05),'back',top='steel')
    for x in(-2.6,-.9,.9,2.6):
        b.box((x,0,.06),(.1,5.4,.16),'galv')
        for s in(-1,1):b.cyl((x,s*.2,-.3),(x,s*2.3,.0),.05,.05,'galv',5)
    return b
@item('tower',512)
def _(): # 콘크리트 탑. 꼭대기 열막이 띠 사이가 빛을 받는 자리(관다발은 tcore)
    b=B();b.box((0,0,.15),(7.7,7.7,.3),'gravel');b.box((0,0,.25),(3.9,3.9,.3),'conc')
    H=[(.3,1.5),(5,1.36),(12,1.2),(20,1.06),(28,.98),(30.4,.96)]
    for (z0,r0),(z1,r1) in zip(H,H[1:]):b.cyl((0,0,z0),(0,0,z1),r0,r1,'concw',28,False)
    for z in(7.2,14.4,21.6,27.5):b.cyl((0,0,z),(0,0,z+.14),1.5-z*.0195,1.5-z*.0195,'conc',28,False)
    for i in range(7):b.box((0,-1.46+.019*(3+i*4),3+i*4),(.34,.16,.7),'dark')
    b.box((0,-1.5,1.3),(1.1,.2,2.2),'doorg');b.cyl((1.05,1.05,.3),(.72,.72,30),.07,.07,'galv',5)
    def deck(z,r):
        b.cyl((0,0,z),(0,0,z+.18),r,r,'steel',28)
        for k in(.6,1.1):
            for i in range(28):a,c=i/28*TAU,(i+1)/28*TAU;b.cyl((math.cos(a)*r,math.sin(a)*r,z+k),(math.cos(c)*r,math.sin(c)*r,z+k),.03,.03,'galv',4,False)
        for i in range(14):a=i/14*TAU;b.cyl((math.cos(a)*r,math.sin(a)*r,z),(math.cos(a)*r,math.sin(a)*r,z+1.1),.035,.035,'galv',4,False)
    b.cyl((0,0,29.6),(0,0,30.5),.98,1.85,'concw',28);deck(30.5,2.3);b.cyl((0,0,30.7),(0,0,31.95),1.66,1.66,'paint',28);b.cyl((0,0,35.7),(0,0,37.1),1.66,1.66,'paint',28);deck(37.1,1.95);b.box((0,.3,37.8),(1.3,1.1,1.1),'paint')
    b.cyl((.1,.3,38.3),(.1,.3,41.),.06,.02,'steel',5);b.cyl((-.8,0,37.2),(-.8,0,39.6),.05,.02,'steel',5);b.cyl((.1,.3,40.9),(.1,.3,41.15),.09,.09,'red',6)
    for s in(-1,1):
        x=s*2.4;b.cyl((x,-2.1,.3),(x,-2.1,2.9),1.3,1.3,'paint',24);b.cyl((x,-2.1,2.9),(x,-2.1,3.25),1.3,.35,'paint',24);b.cyl((x,-.9,1.6),(x*.55,0,1.6),.14,.14,'galv',7)
        for z in(1.,1.8,2.6):b.cyl((x,-2.1,z),(x,-2.1,z+.07),1.33,1.33,'galv',24,False)
    b.box((-.4,2.7,1.5),(4.6,1.7,2.4),'white',top='grey');b.box((3.,2.7,1.2),(1.1,1.3,1.8),'paint')
    for x in(-1.5,.2):b.cyl((x,2.7,2.72),(x,2.7,2.95),.55,.55,'dark',12)
    return b
@item('sub',256)
def _(): # 변전 설비
    b=B();b.box((0,0,.15),(9.2,5.8,.3),'gravel');b.box((-2.4,0,1.5),(2.6,1.8,2.1),'paint',top='paint')
    for i in range(6):b.box((-3.3+i*.36,-1.2,1.4),(.12,.6,1.7),'galv');b.box((-3.3+i*.36,1.2,1.4),(.12,.6,1.7),'galv')
    for i in range(3):
        b.cyl((-3.1+i*.7,0,2.5),(-3.1+i*.7,0,3.7),.12,.07,'door',7)
        for k in range(4):b.cyl((-3.1+i*.7,0,2.65+k*.24),(-3.1+i*.7,0,2.7+k*.24),.2,.2,'door',8)
    b.cyl((-3.3,.5,3.),(-1.5,.5,3.),.32,.32,'paint',10);b.box((2.2,.4,1.6),(3.2,2.4,2.6),'white',top='paint');b.box((1.6,-.85,1.35),(1.,.08,2.),'doorg');b.box((2.9,-.85,1.6),(.9,.1,.7),'steel')
    for x in(-4.3,-.6):b.box((x,1.9,2.4),(.18,.18,4.6),'galv')
    b.box((-2.45,1.9,4.7),(3.9,.18,.18),'galv')
    for s in(-1,1):
        for i in range(8):b.box((-4.5+i*1.285,s*2.8,1.1),(.06,.06,1.7),'galv')
        b.box((0,s*2.8,1.9),(9.,.05,.05),'galv');b.box((0,s*2.8,1.1),(9.,.05,.05),'galv')
    return b
@item('vinyl',256)
def _(): # 비닐하우스 한 동(길이 16미터)
    b=B();n=9;L=8.;P=[(math.cos(math.pi*i/n)*2.9,math.sin(math.pi*i/n)**.8*2.9) for i in range(n+1)]
    for j in range(8):
        y0=-L+j*2;y1=y0+2
        for i in range(n):(x0,z0),(x1,z1)=P[i],P[i+1];b.face([(x0,y0,z0),(x0,y1,z0),(x1,y1,z1),(x1,y0,z1)],'film')
        for i in range(n):(x0,z0),(x1,z1)=P[i],P[i+1];b.cyl((x0*1.01,y0,z0*1.01),(x1*1.01,y0,z1*1.01),.05,.05,'galv',4,False)
    for s in(-1,1):b.face([(x,s*L,z) for x,z in (P if s>0 else P[::-1])][::1],'film');b.box((0,s*(L+.05),1.05),(1.5,.08,2.1),'paint')
    b.box((0,0,2.98),(.5,16,.06),'galv');b.face([(-3.4,-L-.5,.04),(3.4,-L-.5,.04),(3.4,L+.5,.04),(-3.4,L+.5,.04)],'dirt');return b
def car(b,L=4.3,w=1.8,suv=0):
    h=.35;P=[(-L/2,.55),(-L/2,.95),(-L*.36,1.05),(-L*.22,1.5+suv),(L*.2,1.52+suv),(L*.36,1.08+suv*.6),(L/2,.95),(L/2,.5),(L/2-.1,.3),(-L/2+.1,.3)]
    for i in range(len(P)):
        (x0,z0),(x1,z1)=P[i],P[(i+1)%len(P)];g=i in(2,4);b.face([(x0,w/2*(1 if z0<1.2 else .84),z0),(x0,-w/2*(1 if z0<1.2 else .84),z0),(x1,-w/2*(1 if z1<1.2 else .84),z1),(x1,w/2*(1 if z1<1.2 else .84),z1)][::-1],'glass' if g else 'body')
    for s in(-1,1):
        lo=[(x,s*w/2,z) for x,z in P if z<1.2];b.face(lo if s<0 else lo[::-1],'body');c=[P[2],P[3],P[4],P[5]];q=[(x,s*w/2*(1 if z<1.2 else .84),z) for x,z in c];b.face(q if s>0 else q[::-1],'body');q=[(x*.9+.05,s*(w/2*(1 if z<1.2 else .84)+.015),z*.94+.04) for x,z in c];b.face(q if s>0 else q[::-1],'glass')
        for x in(-L*.31,L*.31):b.cyl((x,s*(w/2-.15),.33),(x,s*(w/2+.02),.33),.33,.33,'black',12);b.cyl((x,s*(w/2+.02),.33),(x,s*(w/2+.03),.33),.18,.18,'steel',8)
    for s in(-1,1):b.box((-L/2-.01,s*.62,.8),(.04,.34,.14),'frame');b.box((L/2+.01,s*.65,.85),(.04,.3,.14),'red')
@item('car',128)
def _():b=B();car(b);return b
@item('truck',128)
def _(): # 1톤 짐차
    b=B();b.box((-1.65,0,1.15),(1.5,1.7,1.5),'body');b.face([(-2.41,-.72,1.25),(-2.41,.72,1.25),(-2.41,.72,1.8),(-2.41,-.72,1.8)][::-1],'glass')
    for s in(-1,1):b.box((-1.7,s*.86,1.5),(.9,.02,.5),'glass');b.box((.85,s*.84,1.02),(3.3,.05,.36),'body');[b.cyl((x,s*.6,.34),(x,s*.84,.34),.34,.34,'black',12) for x in(-1.6,1.3)]
    b.box((.85,0,.82),(3.3,1.66,.1),'steel');b.box((2.5,0,1.02),(.05,1.66,.36),'body');b.box((0,0,.5),(4.6,.8,.25),'dark');b.box((.4,0,1.15),(1.8,1.3,.6),'gravel');return b
@item('tcore',0)
def _():
    b=B();b.cyl((0,0,31.95),(0,0,35.7),1.56,1.56,'paint',40,False);return b
# ── 굽기
def atlas():
    G=bpy.data.meshes.new('gr');G.from_pydata([(-60,-60,0),(60,-60,0),(60,60,0),(-60,60,0)],[],[(0,1,2,3)]);gm=bpy.data.materials.new('gr');gm.use_nodes=True;gm.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.10,.12,.06,1);G.materials.append(gm);gr=bpy.data.objects.new('gr',G);S.collection.objects.link(gr)
    for n,(f,size,ground,_) in OBJ.items():
        if ONLY and n not in ONLY:continue
        [setattr(q,'hide_render',True) for q in S.objects if q!=gr];o=f().done(n);p=f'{OUT}/bk/{n}'
        if n.startswith('house'):
            e=WIN[int(n[5:])].done('win'+n[5:])
        if size:
            bpy.context.view_layer.objects.active=o;[q.select_set(q is o) for q in S.objects];a=o.data.uv_layers.new(name='at');o.data.uv_layers.active=a;bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.006 if size>200 else .015,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
            im=bpy.data.images.new('bk',size*2,size*2,float_buffer=True);im.colorspace_settings.name='Linear Rec.709'
            for m in o.data.materials:
                t=m.node_tree;x=t.nodes.get('BK') or t.nodes.new('ShaderNodeTexImage');x.name='BK';x.image=im;t.nodes.active=x
            gr.hide_render=not ground;a.active_render=True
            if n.startswith('house'):e.hide_render=True
            bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT','COLOR'},margin=8);np.save(p+'.npy',np.array(im.pixels[:],dtype=np.float32).reshape(size*2,size*2,4)[...,:3].reshape(size,2,size,2,3).mean((1,3)));[setattr(m.node_tree.nodes['BK'],'image',None) for m in o.data.materials];bpy.data.images.remove(im)
        out=[(n,o)]+([('win'+n[5:],e)] if n.startswith('house') else [])
        for k,q in out:
            me=q.data;me.calc_loop_triangles();V=[v.co/K for v in me.vertices];u=me.uv_layers.get('at');T=[];U=[];N=[]
            for t in me.loop_triangles:
                for i,l in enumerate(t.loops):T.append([*V[t.vertices[i]]]);U.append([*u.data[l].uv] if u else [0,0]);N.append([*t.normal])
            np.savez(f'{OUT}/bk/{k}_m.npz',p=np.array(T),u=np.array(U),n=np.array(N),size=size)
        print('구움',n,flush=True)
atlas()
