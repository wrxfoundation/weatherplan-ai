# 「코가 없다」의 3D 조각을 Blender 로 만든다: <bpy 가 있는 파이썬> tools/make-arcade-nose.py parts|plates <작업 폴더>
# 조각은 절차 무늬를 구워 glb 하나로, 배경은 Cycles 로 그린 그림(plates)으로 낸다. 바깥 모델이나 사진은 쓰지 않았다
import bpy,bmesh,sys,os,math,random
import numpy as np
from mathutils import Vector,noise,Matrix
OUT=sys.argv[2] if len(sys.argv)>2 else '/home/user/nose3d';MODE=sys.argv[1] if len(sys.argv)>1 else 'parts'
TAU=math.tau;random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=16
def nz(p,f,o=4):return noise.fractal(Vector(p)*f,1.0,2.0,o)
def obj(name,verts,faces,uv=None,smooth=True):
    m=bpy.data.meshes.new(name);m.from_pydata([tuple(v) for v in verts],[],faces);m.update()
    if uv is not None:
        L=m.uv_layers.new(name='UVMap')
        for poly in m.polygons:
            for k,li in enumerate(poly.loop_indices):L.data[li].uv=uv(poly,k,m.loops[li].vertex_index)
    b=bmesh.new();b.from_mesh(m);b.verts.ensure_lookup_table();q=bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(m);b.free()
    for p in m.polygons:p.use_smooth=smooth
    o=bpy.data.objects.new(name,m);S.collection.objects.link(o);return o
# 돌려 깎은 꼴: prof [(r,z)...], n 둘레 칸. uv 는 (둘레, 길이)
def lathe(name,prof,n=48,f=None,cap=False):
    V=[];F=[];U=[];m=len(prof)
    for j,(r,z) in enumerate(prof):
        for i in range(n+1):
            a=i/n*TAU;p=Vector((math.cos(a)*r,math.sin(a)*r,z));V.append(f(p,i%n/n,j/(m-1)) if f else p);U.append((i/n,j/(m-1)))
    for j in range(m-1):
        for i in range(n):
            a=j*(n+1)+i;F.append((a,a+1,a+n+2,a+n+1))
    return turn(obj(name,V,F,lambda p,k,v:U[v]))
def turn(o):
    import numpy as _n
    c=sum((v.co for v in o.data.vertices),Vector())/len(o.data.vertices);s=sum((1 if (p.center-c).dot(p.normal)>0 else -1)*p.area for p in o.data.polygons)
    if s<0:o.data.flip_normals()
    return o
def sphere(name,R,f,n=72,m=40,cx=0):
    V=[];F=[];U=[]
    for j in range(m+1):
        t=j/m*math.pi
        for i in range(n+1):
            a=i/n*TAU;d=Vector((math.sin(t)*math.sin(a),math.sin(t)*math.cos(a),-math.cos(t)));V.append(f(d)*R);U.append((i/n,j/m))
    for j in range(m):
        for i in range(n):
            a=j*(n+1)+i;F.append((a,a+1,a+n+2,a+n+1))
    return turn(obj(name,V,F,lambda p,k,v:U[v]))
# ── 절차 무늬
class M:
    def __init__(s,name):
        s.m=bpy.data.materials.new(name);s.m.use_nodes=True;s.t=s.m.node_tree;s.n=s.t.nodes;s.l=s.t.links;s.b=next(x for x in s.n if x.type=='BSDF_PRINCIPLED');s.c=s.node('ShaderNodeTexCoord').outputs['Object']
    def node(s,k,**kw):
        x=s.n.new(k)
        for a,v in kw.items():
            if hasattr(x,a):setattr(x,a,v)
            else:x.inputs[a.replace('_',' ')].default_value=v
        return x
    def noise(s,scale,detail=6,rough=.6,vec=None,stretch=None):
        x=s.node('ShaderNodeTexNoise');x.inputs['Scale'].default_value=scale;x.inputs['Detail'].default_value=detail;x.inputs['Roughness'].default_value=rough
        src=vec or s.c
        if stretch:
            q=s.node('ShaderNodeMapping');q.inputs['Scale'].default_value=stretch;s.l.new(src,q.inputs['Vector']);src=q.outputs[0]
        s.l.new(src,x.inputs['Vector']);return x.outputs[0]
    def voro(s,scale,feat='F1',stretch=None):
        x=s.node('ShaderNodeTexVoronoi');x.feature=feat;x.inputs['Scale'].default_value=scale;src=s.c
        if stretch:
            q=s.node('ShaderNodeMapping');q.inputs['Scale'].default_value=stretch;s.l.new(src,q.inputs['Vector']);src=q.outputs[0]
        s.l.new(src,x.inputs['Vector']);return x.outputs[0]
    def math(s,op,a,b=0.):
        x=s.node('ShaderNodeMath');x.operation=op
        for i,v in enumerate((a,b)):
            if isinstance(v,(int,float)):x.inputs[i].default_value=v
            else:s.l.new(v,x.inputs[i])
        return x.outputs[0]
    def ramp(s,f,stops):
        x=s.node('ShaderNodeValToRGB');e=x.color_ramp.elements
        while len(e)<len(stops):e.new(.5)
        for q,(p,c) in zip(e,stops):q.position=p;q.color=(*c,1)
        s.l.new(f,x.inputs[0]);return x.outputs[0]
    def done(s,col,h=None,bump=.3,dist=.01,rough=.9,**kw):
        if isinstance(col,tuple):s.b.inputs['Base Color'].default_value=(*col,1)
        else:s.l.new(col,s.b.inputs['Base Color'])
        if isinstance(rough,(int,float)):s.b.inputs['Roughness'].default_value=rough
        else:s.l.new(rough,s.b.inputs['Roughness'])
        for k,v in kw.items():s.b.inputs[k.replace('_',' ')].default_value=v
        if h is not None:
            x=s.node('ShaderNodeBump');x.inputs['Strength'].default_value=bump;x.inputs['Distance'].default_value=dist;s.l.new(h,x.inputs['Height']);s.l.new(x.outputs[0],s.b.inputs['Normal'])
        return s.m
def snow():
    m=M('snow');a=m.noise(7,8,.62);b=m.noise(38,5,.7);c=m.voro(26);g=m.noise(160,2,.6)
    h=m.math('ADD',m.math('MULTIPLY',a,1.1),m.math('ADD',m.math('MULTIPLY',b,.42),m.math('ADD',m.math('MULTIPLY',c,.28),m.math('MULTIPLY',g,.14))))
    return m.done(m.ramp(a,[(.3,(.80,.86,.93)),(.62,(.95,.97,.99))]),h,.85,.035,.82)
def carrotm():
    m=M('carrot');a=m.noise(9,6,.6);rings=m.noise(3.2,5,.65,stretch=(1.2,1.2,16));pit=m.voro(20,stretch=(1,1,5));
    col=m.ramp(m.math('ADD',m.math('MULTIPLY',a,.5),m.math('MULTIPLY',rings,.5)),[(.3,(.62,.13,.01)),(.5,(.93,.28,.02)),(.72,(1.,.45,.06))])
    return m.done(col,m.math('ADD',m.math('MULTIPLY',rings,1.2),m.math('MULTIPLY',pit,.25)),.9,.012,.42)
def coal():
    m=M('coal');a=m.noise(22,8,.7);v=m.voro(16);return m.done(m.ramp(a,[(.35,(.006,.006,.008)),(.75,(.05,.05,.06))]),m.math('ADD',a,v),1,.008,.35)
def bark():
    m=M('bark');a=m.noise(14,8,.7,stretch=(1,1,.16));b=m.noise(60,4,.6);return m.done(m.ramp(a,[(.3,(.05,.03,.02)),(.7,(.23,.15,.1))]),m.math('ADD',a,m.math('MULTIPLY',b,.3)),1,.01,.9)
def tin():
    m=M('tin');a=m.noise(5,8,.7);b=m.noise(40,4,.6);c=m.ramp(a,[(.38,(.42,.45,.47)),(.58,(.56,.6,.62)),(.72,(.25,.13,.07))]);return m.done(c,m.math('ADD',a,m.math('MULTIPLY',b,.3)),.5,.004,m.ramp(a,[(.4,(.3,.3,.3)),(.7,(.8,.8,.8))]))
def wood(c0,c1,name):
    m=M(name);a=m.noise(5,8,.65,stretch=(7,7,.7));b=m.noise(70,3,.6,stretch=(1,1,.05));return m.done(m.ramp(a,[(.3,c0),(.7,c1)]),m.math('ADD',a,m.math('MULTIPLY',b,.5)),.8,.006,.7)
def leaf():
    m=M('leaf');a=m.noise(18,5,.6);return m.done(m.ramp(a,[(.3,(.03,.14,.01)),(.7,(.13,.36,.04))]),a,.6,.004,.6)
def gatm():
    m=M('gat');a=m.noise(60,3,.6);return m.done(m.ramp(a,[(.3,(.008,.008,.01)),(.7,(.03,.03,.035))]),a,.4,.002,.45)
# ── 조각
def lump(seed,a=.05,b=.018):
    def f(d):
        p=d+Vector((seed*3.7,seed*1.3,seed*7.1));return d*(1+a*nz(p,1.5,3)+b*nz(p,5,4)-max(0,abs(d.z)-.93)*.5)
    return f
P={}
def parts():
    P['head']=sphere('head',.25,lump(1,.035),80,48);P['mid']=sphere('mid',.35,lump(2,.06),80,48);P['bot']=sphere('bot',.5,lump(3,.075),96,56)
    for k in('head','mid','bot'):P[k].data.materials.append(snow())
    # 당근: 뾰족한 끝이 +z. 길이 .3
    def cf(p,u,v):
        q=Vector(p);a=u*TAU;q.x+=.006*math.sin(v*5+1)+.004*nz((v*3,1,0),1);q.y+=.005*math.sin(v*4);r=1+.05*nz((math.cos(a),math.sin(a),v*9),1.3)+.035*nz((math.cos(a)*.4,math.sin(a)*.4,v*34),1);return Vector((q.x*r,q.y*r,q.z))
    prof=[(.0005,-.118),(.012,-.121),(.022,-.117),(.0295,-.107),(.033,-.09)]+[(.033*(1-t)**.62*(1-.12*math.sin(t*3))+.0012,-.09+t*.27) for t in np.linspace(.06,.985,30)]+[(.0002,.182)]
    P['carrot']=lathe('carrot',prof,40,cf);P['carrot'].data.materials.append(carrotm())
    bm=bmesh.new()
    for i in range(11):
        a=i/11*TAU+random.random();L=.07+random.random()*.06;sp=.2+random.random()*.45;prev=None
        for j in range(8):
            t=j/7;c=Vector((math.cos(a)*(.006+sp*L*t**1.4),math.sin(a)*(.006+sp*L*t**1.4),-.115-L*t));w=.0035*(1-t*.5)+(.012*math.sin(t*math.pi)**1.2*(1 if j%2 else .35) if t>.35 else 0);s=Vector((-math.sin(a),math.cos(a),0))*w;n=Vector((math.cos(a),math.sin(a),.3))*.0016
            cur=[bm.verts.new(q) for q in(c-s,c+n,c+s,c-n)]
            if prev:
                for k in range(4):bm.faces.new((prev[k],prev[(k+1)%4],cur[(k+1)%4],cur[k]))
            prev=cur
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('leaf');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('leaf',me);S.collection.objects.link(o);P['leaf']=o;o.data.materials.append(leaf())
    for p in o.data.polygons:p.use_smooth=True
    # 숯 셋, 잔가지 팔 둘, 눈썹 가지
    cm=coal()
    for i in range(3):
        def f(d,i=i):
            p=d+Vector((i*9,0,i*3));r=1+.24*nz(p,1.6,2);q=d*r;st=.16;v=noise.cell(p*2.2);return Vector((q.x,q.y,q.z*.8))*(1+.05*v)
        o=sphere('coal%d'%i,.027,f,18,11);o.data.materials.append(cm);P['coal%d'%i]=o
        for p in o.data.polygons:p.use_smooth=False
    bk=bark()
    def twig(name,segs):
        V=[];F=[]
        def tube(pts,r0,r1,n=7):
            b=len(V)
            for j,p in enumerate(pts):
                d=(pts[min(j+1,len(pts)-1)]-pts[max(j-1,0)]).normalized();x=d.orthogonal().normalized();y=d.cross(x);t=j/(len(pts)-1);r=(r0+(r1-r0)*t)*(1+.12*nz((p.x*9,p.y*9,p.z*9),3,2))
                for i in range(n):a=i/n*TAU;V.append(p+x*math.cos(a)*r+y*math.sin(a)*r)
            for j in range(len(pts)-1):
                for i in range(n):F.append((b+j*n+i,b+j*n+(i+1)%n,b+(j+1)*n+(i+1)%n,b+(j+1)*n+i))
            F.append(tuple(b+i for i in reversed(range(n))));e=b+(len(pts)-1)*n;F.append(tuple(e+i for i in range(n)))
        for p0,p1,r0,r1,k in segs:
            a,b=Vector(p0),Vector(p1);pts=[a.lerp(b,t)+Vector((nz((t*3,k,1),1),nz((t*3,k,5),1),nz((t*3,k,9),1)))*.03*math.sin(t*math.pi)*(b-a).length*2 for t in np.linspace(0,1,9)];tube(pts,r0,r1)
        o=obj(name,V,F);o.data.materials.append(bk);P[name]=o
    twig('arm',[((0,0,0),(0,0,.56),.013,.007,1),((0,0,.34),(.1,.02,.46),.007,.004,2),((0,0,.42),(-.09,-.02,.55),.006,.003,3),((0,0,.54),(.04,.03,.66),.006,.003,4),((0,0,.54),(-.03,.0,.65),.006,.003,5)])
    twig('brow',[((0,0,-.05),(0,0,.05),.0065,.0045,7)])
    # 양동이, 갓
    o=lathe('bucket',[(.0,.245),(.125,.245),(.13,.24),(.1335,.22),(.165,.02),(.172,.012),(.174,.004),(.168,.0),(.16,.004),(.158,.02),(.126,.23),(.0,.232)],56);o.data.materials.append(tin());P['bucket']=o
    def gf(p,u,v):return p+Vector((0,0,.012*math.sin(u*TAU*2)*min(1,p.length/.3) if p.z<.02 else 0))
    o=lathe('gat',[(.0,.2),(.085,.2),(.092,.194),(.105,.03),(.11,.012),(.2,.004),(.33,-.012),(.335,-.014),(.33,-.018),(.2,-.003),(.1,.004),(.088,.19),(.0,.194)],64,gf);o.data.materials.append(gatm());P['gat']=o
    # 썰매, 울타리
    wd=wood((.3,.09,.03),(.62,.25,.1),'wood1');wp=wood((.32,.24,.17),(.62,.52,.4),'wood2')
    def boxes(name,B,mat):
        bm=bmesh.new()
        for c,s,rx in B:
            g=bmesh.ops.create_cube(bm,size=1);M4=Matrix.Translation(c)@Matrix.Rotation(rx,4,'Y')@Matrix.Diagonal((*s,1));bmesh.ops.transform(bm,matrix=M4,verts=g['verts'])
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=.005,segments=2,affect='EDGES');me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);S.collection.objects.link(o);o.data.materials.append(mat);P[name]=o
    B=[((0,y,.15),(1.25,.1,.025),0) for y in(-.26,-.13,0,.13,.26)]+[((x,0,.125),(.06,.66,.03),0) for x in(-.42,.42)]+[((0,y,.02),(1.2,.035,.04),0) for y in(-.25,.25)]+[((x,y,.075),(.035,.03,.12),0) for x in(-.4,.4) for y in(-.25,.25)]+[((.64,y,.07),(.16,.035,.035),-.75) for y in(-.25,.25)]+[((-.64,y,.07),(.16,.035,.035),.75) for y in(-.25,.25)]
    boxes('sled',B,wd)
    B=[];n=11
    for i in range(n):x=(i-(n-1)/2)*.17;h=.95+.05*random.random();B.append(((x,0,h/2),(.125,.025,h),(random.random()-.5)*.04))
    B+=[((0,.03,.28),(1.9,.03,.08),0),((0,.03,.74),(1.9,.03,.08),0)];boxes('fence',B,wp)
# ── 뜨개: 무늬는 되풀이 그림으로 따로 두고, 여기서는 꼴과 uv 만
def knit():
    def hf(p,u,v):
        r=1+.03*nz((math.cos(u*TAU),math.sin(u*TAU),v*3),1.4);s=v>.86;return Vector((p.x*r+.05*max(0,v-.55)**1.5,p.y*r,p.z))
    prof=[(.212,.0),(.226,.004),(.232,.03),(.23,.058),(.22,.064)]+[(.216*math.cos(t)**.72,.062+.2*math.sin(t)) for t in np.linspace(0,1.53,18)]
    P['beanie']=lathe('beanie',prof,64,hf)
    P['pom']=sphere('pom',.062,lambda d:d*(1+.16*nz(d,9,3)),40,24)
    # 목도리: 고리와 늘어진 두 가닥
    V=[];F=[];U=[];n=72;m=14
    for i in range(n+1):
        a=i/n*TAU;c=Vector((math.cos(a)*.215,math.sin(a)*.215,.018*math.sin(a*2+.5)+.012*math.sin(a*5)));o=Vector((math.cos(a),math.sin(a),0))
        for j in range(m+1):b=j/m*TAU;k=.042+.006*math.sin(b*3+a*4);V.append(c+o*math.cos(b)*k*.8+Vector((0,0,math.sin(b)*k*1.5)));U.append((i/n*5,j/m))
    for i in range(n):
        for j in range(m):a=i*(m+1)+j;F.append((a,a+m+1,a+m+2,a+1))
    def tail(x0,ln,sw):
        b=len(V);r=18;w=10
        for i in range(r+1):
            t=i/r
            for j in range(w+1):
                q=j/w*TAU;cx=x0+sw*t+.01*math.sin(t*6);V.append(Vector((cx+math.cos(q)*.058*(1-.15*t),-.245-.07*math.sin(min(1,t*1.5)*math.pi/2)-math.sin(q)*.013-.008*math.sin(t*9),-.01-t*ln)));U.append((t*ln*3.6,j/w))
        for i in range(r):
            for j in range(w):a=b+i*(w+1)+j;F.append((a,a+1,a+w+2,a+w+1))
        for base,rev in((b,0),(b+r*(w+1),1)):
            g=[base+j for j in range(w)];F.append(tuple(g if rev else reversed(g)))
    tail(.05,.34,.05);tail(-.035,.26,-.03);P['scarf']=obj('scarf',V,F,lambda p,k,v:U[v])
    # 벙어리장갑(오른손). 손목이 아래, 손가락이 위로 말려 당근을 쥔다
    bm=bmesh.new()
    def ball(c,s,rot=(0,0,0)):
        g=bmesh.ops.create_uvsphere(bm,u_segments=28,v_segments=18,radius=1);M4=Matrix.Translation(c)@Matrix.Rotation(rot[2],4,'Z')@Matrix.Rotation(rot[1],4,'Y')@Matrix.Rotation(rot[0],4,'X')@Matrix.Diagonal((*s,1));bmesh.ops.transform(bm,matrix=M4,verts=g['verts'])
    ball((0,0,0),(.05,.036,.062));ball((-.005,-.024,.05),(.046,.032,.04),(.7,0,0));ball((-.002,-.055,.048),(.043,.026,.034),(1.5,0,0));ball((-.045,-.022,.006),(.021,.021,.045),(.5,.55,0));ball((-.048,-.05,.03),(.019,.02,.03),(1.1,.2,0));ball((0,.006,-.06),(.04,.033,.05))
    me=bpy.data.meshes.new('mitt');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('mitt',me);S.collection.objects.link(o);P['mitt']=o
    r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=.0045;q=o.modifiers.new('s','CORRECTIVE_SMOOTH');q.iterations=18;q.use_only_smooth=True;dd=o.modifiers.new('d','DECIMATE');dd.ratio=.22
    bpy.context.view_layer.objects.active=o;o.select_set(True)
    for x in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=x.name)
    o.select_set(False)
    L=o.data.uv_layers.new(name='UVMap')
    for p in o.data.polygons:
        p.use_smooth=True
        for li in p.loop_indices:
            v=o.data.vertices[o.data.loops[li].vertex_index].co;a=math.atan2(v.y+.015,v.x)/TAU;L.data[li].uv=(a*2.2,v.z*5.5-v.y*3)
    P['cuff']=lathe('cuff',[(.03,-.082),(.041,-.08),(.045,-.088),(.046,-.13),(.05,-.17),(.05,-.3)],40)
# ── 굽기
def bake(names,size,tag,ao=.9):
    img={k:bpy.data.images.new(tag+k,size,size,alpha=False,float_buffer=False) for k in('c','n','r','a')}
    img['n'].colorspace_settings.name='Non-Color';img['r'].colorspace_settings.name='Non-Color';img['a'].colorspace_settings.name='Non-Color'
    bpy.ops.object.select_all(action='DESELECT')
    for k in names:P[k].select_set(True);bpy.context.view_layer.objects.active=P[k]
    for k in names:
        if not P[k].data.uv_layers:P[k].data.uv_layers.new(name='UVMap')
    if len(names)>1:
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.006);bpy.ops.object.mode_set(mode='OBJECT')
    for key,typ in(('c','DIFFUSE'),('n','NORMAL'),('r','ROUGHNESS'),('a','AO')):
        for m in {s.material for k in names for s in P[k].material_slots}:
            n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=img[key];m.node_tree.nodes.active=n
        S.cycles.samples=12 if key=='a' else 2
        for i,k in enumerate(names):
            hid=[o for o in S.collection.objects if o is not P[k]]
            for o in hid:o.hide_render=True
            bpy.ops.object.select_all(action='DESELECT');P[k].select_set(True);bpy.context.view_layer.objects.active=P[k]
            bpy.ops.object.bake(type=typ,pass_filter={'COLOR'} if typ=='DIFFUSE' else set(),margin=6,use_clear=i==0)
            for o in hid:o.hide_render=False
    from PIL import Image
    A={k:(np.array(v.pixels[:]).reshape(size,size,4)[::-1,:,:3]) for k,v in img.items()}
    enc=lambda x:(np.clip(x,0,1)*255+.5).astype(np.uint8)
    Image.fromarray(enc(A['c']*(1-ao+ao*np.clip(A['a']*1.15,0,1)))).save(f'{OUT}/{tag}-c.webp',quality=88,method=6)
    Image.fromarray(enc(A['n'])).save(f'{OUT}/{tag}-n.webp',quality=90,method=6);Image.fromarray(enc(A['r'])).convert('L').save(f'{OUT}/{tag}-r.webp',quality=70)
def export(names,path):
    bpy.ops.object.select_all(action='DESELECT')
    for k in names:P[k].select_set(True);P[k].data.materials.clear()
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',use_selection=True,export_yup=True,export_materials='NONE',export_normals=True,export_texcoords=True,export_animations=False)
if MODE=='parts':
    parts();knit()
    for k in('head','mid','bot'):bake([k],1024 if k=='head' else 1024,k,.5)
    bake(['carrot'],512,'carrot',.3)
    small=['leaf','coal0','coal1','coal2','arm','brow','bucket','gat','sled','fence'];bake(small,1024,'bits')
    export(list(P),OUT+'/parts.glb')
    print({k:len(o.data.polygons) for k,o in P.items()})

# ── 배경: 게임의 눈 자리(0,0,1.42)에서 본 눈밭. 앞쪽 3~8m 는 눈사람이 설 자리라 평평하게 비운다
def plates(which,W,H,spp):
    sm=M('snowg');a=sm.noise(.9,10,.6);b=sm.noise(9,8,.65);c=sm.noise(90,3,.7);sp=sm.voro(70)
    sm.done(sm.ramp(a,[(.3,(.86,.90,.95)),(.7,(.97,.98,1.))]),sm.math('ADD',sm.math('MULTIPLY',b,1.),sm.math('ADD',sm.math('MULTIPLY',c,.22),sm.math('MULTIPLY',sp,.12))),.7,.05,.75)
    sm.b.inputs['Subsurface Weight'].default_value=.0
    G=sm.m
    def gh(x,y):
        d=math.hypot(x,y-4.5);f=min(1,max(0,(d-3.2)/5));h=f*(.55*nz((x*.11,y*.11,1),1,3)+.14*nz((x*.5,y*.5,3),1,3))+.016*nz((x*2.2,y*2.2,7),1,3)+max(0,y-22)*.035+max(0,abs(x)-9)*.02
        return h
    # 발자국: 이쪽에서 눈사람 둘레로 간 줄
    FT=[]
    for i in range(16):
        t=i/15;x=-.55+1.9*math.sin(t*2.1)*.9-(.0);y=1.2+t*6.2;FT.append((x+(.09 if i%2 else -.09),y,.25*math.cos(t*3)))
    def foot(x,y):
        h=0
        for fx,fy,an in FT:
            dx,dy=x-fx,y-fy
            if abs(dx)<.3 and abs(dy)<.35:
                u=dx*math.cos(an)+dy*math.sin(an);v=-dx*math.sin(an)+dy*math.cos(an);r=math.hypot(u/.062,v/.15);h+=-.07*max(0,min(1,(1.25-r)*2.2))+.018*math.exp(-((r-1.45)/.3)**2)
        return h
    V=[];F=[];xs=np.concatenate([-np.geomspace(60,4.2,46),np.linspace(-4.15,4.15,300),np.geomspace(4.2,60,46)]);ys=np.concatenate([np.linspace(.3,9,300),np.geomspace(9.05,95,90)])
    for y in ys:
        for x in xs:V.append((x,y,gh(x,y)+(foot(x,y) if abs(x)<3 and y<9 else 0)))
    w=len(xs)
    for j in range(len(ys)-1):
        for i in range(w-1):q=j*w+i;F.append((q,q+1,q+w+1,q+w))
    g=obj('ground',V,F);g.data.materials.append(G)
    # 소나무: 늘어진 가지에 눈이 얹힌다
    pn=M('pine');pa=pn.noise(6,4,.6);pn.done(pn.ramp(pa,[(.3,(.012,.05,.028)),(.7,(.04,.12,.055))]),None,rough=.8);ps=M('psnow');ps.done((.93,.96,.99),ps.noise(9,5,.6),.5,.03,.8);bk=bark()
    def branch(seed):
        r=random.Random(seed);bm=bmesh.new();mi=[];n=26
        pt=lambda t:Vector((t,0,-.28*t*t+.05*t))
        for i in range(n):
            t=.08+.92*i/n;p=pt(t)
            for sd in(-1,1):
                for k in range(3):
                    L=.3*(1-t*.72)*(.7+r.random()*.5);a=.75+r.random()*.35;q=p+Vector((math.cos(a)*L,sd*math.sin(a)*L,-.10*L*3*(.4+k*.5)-.02*k));w=Vector((.012,0,.004));vs=[bm.verts.new(x) for x in(p-w,p+w,q+w*.4,q-w*.4)];bm.faces.new(vs);mi.append(0)
                    for m in range(5):
                        s=.3+m*.15;c=p.lerp(q,s);l=.045;u=Vector((r.random()-.2,(r.random()-.5)*2,-.5*r.random())).normalized()*l;ww=Vector((.006,0,0));vs=[bm.verts.new(x) for x in(c-ww,c+ww,c+u)];bm.faces.new(vs);mi.append(0)
        for i in range(9):
            t=.12+.84*i/9+r.random()*.05;s=.19*(1-t*.6)*(.7+r.random()*.6);g=bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1,matrix=Matrix.Translation(pt(t)+Vector((0,(r.random()-.5)*.1,.035)))@Matrix.Diagonal((s*1.15,s*.95,s*.34,1)))
            fs={f for v in g['verts'] for f in v.link_faces};mi+=[1]*len(fs)
        bm.faces.ensure_lookup_table()
        for f,m in zip(bm.faces,mi):f.material_index=m;f.smooth=m==1
        me=bpy.data.meshes.new('br');bm.to_mesh(me);bm.free();me.materials.append(pn.m);me.materials.append(ps.m);return me
    BR=[branch(i) for i in range(4)];TR=[]
    for k in range(4):
        r=random.Random(k+50);co=bpy.data.collections.new('tree%d'%k);h=7.;tr=lathe('trunk',[(.13,0),(.1,2.5),(.05,5.5),(.01,7)],10);S.collection.objects.unlink(tr);tr.data.materials.append(bk);co.objects.link(tr);z=.7
        while z<6.9:
            f=(z-.5)/6.5;L=2.15*(1-f)**.85+.12;n=max(5,int(11*(1-f)+4))
            for i in range(n):
                o=bpy.data.objects.new('b',BR[r.randrange(4)]);a=i/n*TAU+r.random()*.5+z*3;s=L*(.72+r.random()*.5);o.location=(0,0,z+(r.random()-.5)*.1);o.rotation_euler=((r.random()-.5)*.5,.16-.42*f+(r.random()-.5)*.3,a);o.scale=(s,s*.95,s);co.objects.link(o)
            z+=.17+.16*(1-f)
        TR.append(co)
    def tree(x,y,s,k):o=bpy.data.objects.new('t',None);o.instance_type='COLLECTION';o.instance_collection=TR[k%4];o.location=(x,y,gh(x,y)-.25);o.scale=(s*(.9+.2*random.random()),)*3;o.rotation_euler=(0,0,random.random()*6);S.collection.objects.link(o)
    random.seed(11)
    for x,y,s in[(-5.4,11.5,.95),(-8.4,14,1.25),(8.3,14.5,1.2),(7.6,10.2,.72),(6.6,21,1.1),(-7.5,2.2,1.0),(-9.5,-1.5,1.3),(-4.6,-3.4,.9),(-2.6,21,1.05),(11.5,16,1.3),(-12.5,12,1.1)]:tree(x,y,s,int(abs(x)*7))
    for i in range(190):
        x=(random.random()-.5)*110;y=24+random.random()*52
        if abs(x+0)<3.5 and y<40:continue
        if 0<x<8 and y<27:continue
        tree(x,y,.8+random.random()*.7,i)
    # 먼 산
    mm=M('mnt');ma=mm.noise(.05,10,.62);mm.done(mm.ramp(ma,[(.42,(.16,.2,.27)),(.55,(.82,.87,.94))]),ma,.9,4,.9)
    V=[];F=[];nx,ny=150,36
    for j in range(ny):
        for i in range(nx):
            x=(i/(nx-1)-.5)*620;y=230+j*9;e=math.sin(min(1,j/(ny-1)*1.25)*math.pi/2);q=abs(nz((x*.011+3,y*.011,2),1,6));V.append((x,y,-4+e*(40+120*max(0,.62-q*1.25)+14*nz((x*.05,y*.05,1),1,5))))
    for j in range(ny-1):
        for i in range(nx-1):q=j*nx+i;F.append((q,q+1,q+nx+1,q+nx))
    o=obj('mount',V,F);o.data.materials.append(mm.m)
    # 오두막
    wl=wood((.11,.045,.02),(.3,.14,.065),'logs');cx,cy=3.9,16.6;gz=gh(cx,cy)-.15
    def box(c,s,mat,rz=0,rx=0,ry=0,bev=.02):
        bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.transform(bm,matrix=Matrix.Diagonal((*s,1)),verts=bm.verts);bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(bev,min(s)*.45),segments=3,affect='EDGES');me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('b',me);S.collection.objects.link(o);o.location=c;o.rotation_euler=(rx,ry,rz);me.materials.append(mat)
        for p in me.polygons:p.use_smooth=False
        return o
    PV=bpy.data.objects.new('cabin',None);S.collection.objects.link(PV);PV.location=(cx,cy,gz);PV.rotation_euler=(0,0,-.2);CB=[]
    def emit(name,col,st):
        m=bpy.data.materials.new(name);m.use_nodes=True;b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=(*col,1);b.inputs['Emission Color'].default_value=(*col,1);b.inputs['Emission Strength'].default_value=st;EM.append((b,st));return m
    EM=[]
    def cyl(a,b,r,mat,n=14,r1=None,wob=0):
        a,b=Vector(a),Vector(b);d=(b-a);u=d.orthogonal().normalized();w=d.normalized().cross(u);V=[];F=[];K=9
        for k in range(K):
            t=k/(K-1);c=a+d*t;q=r+((r1 if r1 is not None else r)-r)*t
            for i in range(n):e=i/n*math.tau;g=q*(1+wob*nz((c.x*2+math.cos(e)*.6,c.z*5+math.sin(e)*.6,c.y*2),1,3));V.append(tuple(c+(u*math.cos(e)+w*math.sin(e))*g))
        for k in range(K-1):F+=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for i in range(n)]
        F+=[tuple(range(n))[::-1],tuple((K-1)*n+i for i in range(n))];o=obj('c',V,F);o.data.materials.append(mat);CB.append(o)
        for q in o.data.polygons[-2:]:q.use_smooth=False
        return o
    def blob(c,s,mat,seed=0,am=.2,sub=3):
        bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1)
        for v in bm.verts:v.co*=1+am*nz(tuple(v.co*1.6+Vector((seed*3.1,0,0))),1,3)
        me=bpy.data.meshes.new('bl');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('bl',me);S.collection.objects.link(o);o.location=c;o.scale=s;me.materials.append(mat)
        for q in me.polygons:q.use_smooth=True
        CB.append(o);return o
    R_=random.Random(5)
    end=wood((.42,.24,.12),(.62,.4,.22),'logend');fr=wood((.62,.55,.45),(.86,.78,.66),'frame');st_=wood((.2,.18,.17),(.46,.43,.4),'stone');gr=wood((.03,.13,.12),(.07,.25,.22),'shut');dr_=wood((.3,.025,.02),(.56,.07,.05),'door');lf=leaf() if 0 else wood((.012,.06,.02),(.05,.16,.05),'wreath');rd=wood((.55,.02,.02),(.75,.05,.04),'bow')
    # 통나무 벽: 모서리에서 서로 걸치고, 문과 창 자리는 비운다
    for i in range(11):
        z=.13+i*.215;e=.3+.06*R_.random();cut=[(-1.72,-.62),(.62,1.72)] if .78<z<1.98 else []
        if z<2.0:cut.append((-.47,.47))
        xs=[-2.05-e]+[q for c in sorted(cut) for q in c]+[2.05+e]
        for k in range(0,len(xs),2):
            if xs[k+1]-xs[k]>.06:cyl((xs[k],-1.6,z),(xs[k+1],-1.6,z),.118,wl,16,None,.1)
        cyl((-2.05-e,1.6,z),(2.05+e,1.6,z),.118,wl,12)
        for sd in(-1,1):
            cyl((sd*2.05,-1.95-.06*R_.random(),z+.107),(sd*2.05,1.95,z+.107),.118,wl,14,None,.1);cyl((sd*2.05,-2.015,z+.107),(sd*2.05,-1.9,z+.107),.1,end);cyl((sd*(2.06+e),-1.6,z),(sd*(2.0+e),-1.6,z),.1,end)
    for i in range(8):
        z=2.5+i*.215;w=2.16*(1-(z-2.36)/1.78)
        if w>.1:
            if .0<i<4:cyl((-w,-1.6,z),(-.33,-1.6,z),.118,wl,16,None,.1);cyl((.33,-1.6,z),(w,-1.6,z),.118,wl,16,None,.1)
            else:cyl((-w,-1.6,z),(w,-1.6,z),.118,wl,16,None,.1)
            cyl((-w,1.6,z),(w,1.6,z),.118,wl,10)
    # 지붕: 널과 두껍게 쌓여 늘어진 눈, 고드름
    an=math.atan2(1.78,2.16);rx,rz=2.75,1.78/2.16
    for sd in(-1,1):
        L=rx/math.cos(an);CB.append(box((sd*rx/2,0,4.19-rx/2*rz+.02),(L+.06,4.5,.09),wl,ry=sd*an))
        for y in(-2.24,2.24):CB.append(box((sd*rx/2,y,4.19-rx/2*rz-.03),(L+.1,.1,.24),fr,ry=sd*an,bev=.03))
    V=[];F=[];nx,ny=90,60
    for top in(1,0):
        for j in range(ny+1):
            for i in range(nx+1):
                u=i/nx*2-1;v=j/ny*2-1;x=u*(rx+.1);y=v*2.36;ab=math.sqrt(x*x+.035)-.187;z=4.27-ab*rz;ed=min(1,(1-abs(u))*9,(1-abs(v))*11);ed=math.sqrt(max(0,1-(1-ed)**2))
                if top:z+=.05+ed*(.36+.1*nz((x*.9+4,y*.9,1),1,3)+.05*nz((x*3,y*3,2),1,2));y+=v*.05*ed
                else:z+=.04-.13*max(0,abs(u)-.9)*10*(.6+.5*nz((y*2.2,sd,3),1,3))
                x*=1+.02*ed;V.append((x,y,z))
    N=(nx+1)*(ny+1)
    for j in range(ny):
        for i in range(nx):q=j*(nx+1)+i;F.append((q,q+1,q+nx+2,q+nx+1));F.append((N+q,N+q+nx+1,N+q+nx+2,N+q+1))
    for i in range(nx):F.append((i+1,i,N+i,N+i+1));q=ny*(nx+1)+i;F.append((q,q+1,N+q+1,N+q))
    for j in range(ny):q=j*(nx+1);F.append((q,q+nx+1,N+q+nx+1,N+q));q+=nx;F.append((q+nx+1,q,N+q,N+q+nx+1))
    o=obj('roofsnow',V,F);o.data.materials.append(ps.m);CB.append(o)
    ic=bpy.data.materials.new('icicle');ic.use_nodes=True;q=next(x for x in ic.node_tree.nodes if x.type=='BSDF_PRINCIPLED');q.inputs['Base Color'].default_value=(.75,.9,1,1);q.inputs['Roughness'].default_value=.08;q.inputs['Transmission Weight'].default_value=.6
    for i in range(34):
        x=(R_.random()*2-1)*(rx+.02);h_=.12+.3*R_.random()**2;z=4.2-abs(x)*rz-.08;cyl((x,-2.33,z),(x,-2.33,z-h_),.028,ic,8,.002)
    # 굴뚝: 돌을 쌓고 눈을 얹는다
    for j in range(9):
        z=3.1+j*.22
        for k in range(8):a_=(k+.5*(j%2))/8*math.tau;c_=(max(-.29,min(.29,math.cos(a_)*.42)),max(-.29,min(.29,math.sin(a_)*.42)));blob((1.25+c_[0],.5+c_[1],z),(.17,.17,.125),st_,j*8+k,.22,2)
    CB.append(box((1.25,.5,4.0),(.5,.5,1.9),st_));CB.append(box((1.25,.5,5.06),(.86,.86,.12),st_,bev=.04));blob((1.25,.5,5.16),(.46,.46,.14),ps.m,2,.12)
    gl=emit('win',(1,.6,.24),1);bu=emit('bulb',(1,.55,.18),1);dk=wood((.25,.06,.03),(.4,.12,.06),'curt')
    def win(x,z,w,h_,sh=True):
        CB.append(box((x,-1.57,z),(w,.04,h_),gl))
        for s2 in(-1,1):
            CB.append(box((x+s2*(w/2+.03),-1.72,z),(.1,.14,h_+.16),fr));CB.append(box((x,-1.72,z+s2*(h_/2+.03)),(w+.22,.15,.1),fr));CB.append(box((x+s2*w*.4,-1.61,z),(w*.2,.03,h_),dk,bev=.01))
            if sh:
                CB.append(box((x+s2*(w/2+.24),-1.75,z),(.3,.06,h_+.08),gr));[CB.append(box((x+s2*(w/2+.24),-1.79,z-h_/2+.1+k*.14),(.2,.03,.05),gr)) for k in range(int(h_/.14))]
        CB.append(box((x,-1.68,z),(.05,.07,h_),fr));CB.append(box((x,-1.68,z+h_*.08),(w,.07,.05),fr));blob((x,-1.84,z-h_/2+.07),(w*.6,.13,.075),ps.m,x,.1)
    win(-1.17,1.4,.72,.92);win(1.17,1.4,.72,.92);win(0,2.85,.5,.46,False)
    for x in(-1.17,1.17): # 창턱 화분의 전나무 가지와 붉은 열매
        for k in range(11):blob((x-.4+k*.08,-1.9,.93+.03*(k%2)),(.07,.07,.07),lf,k,.5,2)
        for k in range(6):blob((x-.34+k*.14,-1.97,.97),(.026,.026,.026),rd,k,.0,2)
    # 문 · 화환 · 처마 · 계단
    for k in range(5):CB.append(box((-.32+k*.16,-1.66,1.0),(.155,.07,1.86),dr_,bev=.012))
    for z in(.45,1.6):CB.append(box((0,-1.71,z),(.78,.05,.12),dr_))
    for s2 in(-1,1):CB.append(box((s2*.47,-1.72,1.0),(.11,.15,1.98),fr))
    CB.append(box((0,-1.72,1.99),(1.08,.16,.13),fr));blob((.27,-1.74,.98),(.035,.035,.035),bu,1,0,2)
    for k in range(20):a_=k/20*math.tau;blob((math.cos(a_)*.2,-1.77,1.42+math.sin(a_)*.2),(.072,.05,.072),lf,k,.5,2)
    for k in range(7):a_=k/7*math.tau;blob((math.cos(a_)*.2,-1.83,1.42+math.sin(a_)*.2),(.022,.022,.022),rd,k,0,2)
    for s2 in(-1,1):blob((s2*.07,-1.84,1.2),(.07,.03,.045),rd,1,.1,2)
    for sd in(-1,1):cyl((sd*.78,-2.6,.0),(sd*.78,-2.6,2.08),.055,wl);cyl((sd*.78,-2.6,1.75),(sd*.45,-2.6,2.1),.035,wl,8)
    cyl((-.95,-2.6,2.1),(.95,-2.6,2.1),.06,wl)
    for sd in(-1,1):q=Vector((sd*.5,-2.2,2.34));CB.append(box(q,(1.15,1.1,.06),wl,ry=sd*.42));blob(q+Vector((0,-.02,.1)),(.62,.6,.13),ps.m,sd,.1).rotation_euler=(0,sd*.42,0)
    CB.append(box((0,-2.2,.14),(1.7,1.1,.12),fr));CB.append(box((0,-2.85,.02),(1.2,.34,.12),fr));blob((-.55,-2.3,.2),(.3,.4,.05),ps.m,3,.2)
    lan=(.62,-2.45,1.72);blob(lan,(.07,.07,.1),bu,1,0,2);cyl((lan[0],lan[1],1.8),(lan[0],lan[1],2.2),.012,st_,6)
    # 벽 옆 장작 · 삽 · 썰매
    for j in range(4):
        for k in range(6-j):y_=-1.95;cyl((2.55+k*.19+j*.095,-2.1,.12+j*.17),(2.55+k*.19+j*.095,-1.35,.12+j*.17),.09,wl,10);cyl((2.55+k*.19+j*.095,-2.115,.12+j*.17),(2.55+k*.19+j*.095,-2.1,.12+j*.17),.078,end,10)
    blob((3.0,-1.72,.84),(.52,.42,.12),ps.m,7,.15)
    cyl((-2.35,-2.1,.05),(-2.2,-1.8,1.35),.022,fr,8);CB.append(box((-2.37,-2.12,.15),(.34,.05,.4),rd,rx=-.2,bev=.02))
    # 처마 밑 전구
    for k in range(23):x=(k/22*2-1)*2.5;blob((x,-2.38,4.03-abs(x)*rz-.02-.03*math.sin(k*2.6)),(.04,.04,.05),bu,k,0,2)
    for o in CB:o.parent=PV
    # 전구 줄: 나무에서 오두막, 다른 나무로
    def string(a,b,n,sag):
        a,b=Vector(a),Vector(b)
        for i in range(n+1):
            t=i/n;p=a.lerp(b,t);p.z-=sag*4*t*(1-t);bpy.ops.mesh.primitive_uv_sphere_add(radius=.055,segments=10,ring_count=6,location=p);bpy.context.object.data.materials.append(bu)
    string((-8.2,13.2,3.9),(-2.6,15.5,3.5),15,.55);string((-2.6,15.5,3.5),(2.2,15.,3.3),13,.5)
    o=lathe('pole',[(.05,0),(.045,3.7),(.0,3.72)],10);o.location=(-2.6,15.5,gh(-2.6,15.5)-.2);o.data.materials.append(bk)
    # 등불 하나: 눈사람 둘레를 비추는 밤의 빛(그림 밖 왼쪽)
    cam=bpy.data.cameras.new('cam');co=bpy.data.objects.new('cam',cam);S.collection.objects.link(co);S.camera=co
    sun=bpy.data.lights.new('sun','SUN');so=bpy.data.objects.new('sun',sun);S.collection.objects.link(so)
    lam=bpy.data.lights.new('lam','POINT');lo=bpy.data.objects.new('lam',lam);S.collection.objects.link(lo);lo.location=(-2.1,1.6,2.9);lam.shadow_soft_size=.18;lam.color=(1,.62,.3)
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;wn=w.node_tree.nodes;wl2=w.node_tree.links;bg=wn['Background']
    SD=dict(day=(-.62,-.5,.52),cloud=(-.5,-.5,.9),dusk=(-.86,-.2,.24),night=(.5,-.45,.8))
    def sky(k):
        for n in [x for x in wn if x.type not in('BACKGROUND','OUTPUT_WORLD')]:wn.remove(n)
        tc=wn.new('ShaderNodeTexCoord');sep=wn.new('ShaderNodeSeparateXYZ');wl2.new(tc.outputs['Generated'],sep.inputs[0]);r=wn.new('ShaderNodeValToRGB');wl2.new(sep.outputs['Z'],r.inputs[0])
        st={'day':[(0,(.72,.86,1.)),(.1,(.5,.74,1.)),(.45,(.12,.36,.86))],'cloud':[(0,(.80,.85,.9)),(.2,(.78,.83,.89)),(.6,(.66,.73,.82))],'dusk':[(0,(1.,.62,.42)),(.1,(.98,.58,.5)),(.28,(.56,.46,.68)),(.6,(.18,.25,.52))],'night':[(0,(.05,.11,.22)),(.12,(.022,.055,.14)),(.6,(.006,.014,.05))]}[k];e=r.color_ramp.elements
        while len(e)<len(st):e.new(.5)
        for q,(p,c) in zip(e,st):q.position=p;q.color=(*c,1)
        out=r.outputs[0]
        if k!='night':
            n=wn.new('ShaderNodeTexNoise');mp=wn.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.3,1.3,5.5);wl2.new(tc.outputs['Generated'],mp.inputs[0]);wl2.new(mp.outputs[0],n.inputs['Vector']);n.inputs['Scale'].default_value=1.9;n.inputs['Detail'].default_value=9;n.inputs['Roughness'].default_value=.62;q=wn.new('ShaderNodeValToRGB');q.color_ramp.elements[0].position=.5;q.color_ramp.elements[1].position=.72;wl2.new(n.outputs[0],q.inputs[0]);mx=wn.new('ShaderNodeMix');mx.data_type='RGBA';ci=[i for i in mx.inputs if i.type=='RGBA'];wl2.new(q.outputs[0],mx.inputs[0]);wl2.new(out,ci[0]);ci[1].default_value={'day':(1.25,1.25,1.28,1),'cloud':(.95,.97,1.,1),'dusk':(1.3,.72,.62,1)}[k];out=next(o for o in mx.outputs if o.type=='RGBA')
        else:
            v=wn.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=150;wl2.new(tc.outputs['Generated'],v.inputs['Vector']);q=wn.new('ShaderNodeValToRGB');q.color_ramp.elements[0].color=(5,5.2,5.6,1);q.color_ramp.elements[0].position=.0;q.color_ramp.elements[1].color=(0,0,0,1);q.color_ramp.elements[1].position=.05;wl2.new(v.outputs[0],q.inputs[0]);mx=wn.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='ADD';mx.inputs[0].default_value=1;ci=[i for i in mx.inputs if i.type=='RGBA'];wl2.new(out,ci[0]);wl2.new(q.outputs[0],ci[1]);out=next(o for o in mx.outputs if o.type=='RGBA')
        wl2.new(out,bg.inputs[0]);bg.inputs[1].default_value={'day':.95,'cloud':1.25,'dusk':.8,'night':1.5}[k]
        sun.energy={'day':5.,'cloud':.5,'dusk':2.6,'night':.16}[k];sun.color={'day':(1,.93,.82),'cloud':(1,1,1),'dusk':(1,.55,.3),'night':(.6,.75,1)}[k];sun.angle={'day':.012,'cloud':.6,'dusk':.02,'night':.03}[k];so.rotation_euler=Vector(SD[k]).to_track_quat('Z','Y').to_euler()
        lam.energy=dict(day=0,cloud=0,dusk=25,night=130)[k]
        for (b,s0) in EM:b.inputs['Emission Strength'].default_value={'day':2.2,'cloud':3.,'dusk':9,'night':11}[k]
    S.cycles.use_denoising=True;S.cycles.max_bounces=6;S.cycles.adaptive_threshold=.03;S.render.image_settings.file_format='PNG'
    for k in which.split(','):
        sky(k);S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast' ;S.view_settings.exposure={'day':-.15,'cloud':-.1,'dusk':.25,'night':.55}[k]
        co.location=(0,0,1.42);co.rotation_euler=(math.pi/2-.05,0,0);cam.type='PERSP';cam.sensor_fit='HORIZONTAL';cam.angle=math.radians(96);cam.dof.use_dof=True;cam.dof.focus_distance=4.2;cam.dof.aperture_fstop=.34;cam.clip_end=900
        S.render.resolution_x=W;S.render.resolution_y=H;S.cycles.samples=spp;S.render.filepath=f'{OUT}/plate-{k}.png';bpy.ops.render.render(write_still=True)
        co.location=(0,3.8,1.3);co.rotation_euler=(math.pi/2,0,0);cam.type='PANO';cam.panorama_type='EQUIRECTANGULAR';cam.dof.use_dof=False;S.view_settings.view_transform='Standard';S.view_settings.look='None';S.view_settings.exposure=-1;sun.energy=0 if k!='cloud' else .5;S.render.resolution_x=512;S.render.resolution_y=256;S.cycles.samples=32;S.render.filepath=f'{OUT}/env-{k}.png';bpy.ops.render.render(write_still=True)
if MODE=='plates':
    a=sys.argv[3:] or ['day,cloud,dusk,night','2600','1700','64'];plates(a[0],int(a[1]),int(a[2]),int(a[3]))
