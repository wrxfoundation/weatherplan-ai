# 「사뿐히」의 3D 조각을 Blender 로 만든다: <bpy 가 있는 파이썬> tools/make-arcade-glide3d.py parts|tiles|clouds <작업 폴더>
# parts 는 꼭짓점에 빛깔과 그늘을 구워 넣은 glb 하나, tiles 는 되풀이되는 땅 네 장, clouds 는 부피가 있는 구름 그림. 바깥 모델이나 사진은 쓰지 않았다
import bpy,bmesh,sys,math,random
import numpy as np
from mathutils import Vector,noise,Matrix
MODE=sys.argv[1];OUT=sys.argv[2];TAU=math.tau;random.seed(7);R=random.random
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU'
def nz(p,f=1,o=3):return noise.fractal(Vector(p)*f,1.0,2.0,o)
U=lambda a,b:a+(b-a)*R()
ALL=[]
class B: # 면을 모아 한 덩이로. 면마다 빛깔
    def __init__(s):s.v=[];s.f=[];s.c=[];s.n=[];s.sm=[]
    def add(s,V,F,col,N=None,smooth=True):
        # 같은 꼭짓점으로 앞뒤 두 면을 적으면 결이 서로 지워진다. 뒷면은 꼭짓점을 따로 둔다
        if N is None and len(F)>1:
            sn_,A,Bk=set(),[],[]
            for i,f in enumerate(F):
                k=tuple(sorted(f));(Bk if k in sn_ else A).append(i);sn_.add(k)
            if Bk:
                for I in(A,Bk):s.add(V,[F[i] for i in I],[col[i] for i in I] if isinstance(col,list) else col,None,smooth)
                return
        b=len(s.v);s.v+=[tuple(v) for v in V];s.n+=[tuple(n) for n in N] if N else [None]*len(V)
        for i,f in enumerate(F):s.f.append(tuple(b+k for k in f));s.c.append(col[i] if isinstance(col,list) else col);s.sm.append(smooth)
    def box(s,c,d,col,rot=(0,0,0),bev=None):
        # bev 를 안 적으면 모서리를 조금 깎아 빛이 걸리게 한다. 0 이면 여섯 면짜리 그대로
        M=Matrix.Translation(c)@Matrix.Rotation(rot[2],4,'Z')@Matrix.Rotation(rot[1],4,'Y')@Matrix.Rotation(rot[0],4,'X');x,y,z=(q/2 for q in d)
        if bev is None:bev=min(.2*min(d),.03*max(1,max(d)**.5)) if min(d)>.035 else 0
        if not bev:
            V=[M@Vector(p) for p in[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]];s.add(V,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],col,smooth=False);return
        Q=M.to_3x3();V=[];N=[];F=[];ix={};D=(x,y,z)
        for a in range(3):
            for g in(-1,1):
                f=[]
                for u,w in((-1,-1),(1,-1),(1,1),(-1,1)):
                    sg=[0,0,0];sg[a]=g;sg[(a+1)%3]=u;sg[(a+2)%3]=w;ix[(a,*sg)]=len(V);f.append(len(V));V.append(M@Vector([sg[k]*(D[k]-(0 if k==a else bev)) for k in range(3)]));n=[0,0,0];n[a]=g;N.append(Q@Vector(n))
                F.append(tuple(f if g>0 else reversed(f)))
        for a in range(3):
            b_,c_=(a+1)%3,(a+2)%3
            for u in(-1,1):
                for w in(-1,1):
                    def k(ax,e):sg=[0,0,0];sg[a]=e;sg[b_]=u;sg[c_]=w;return ix[(ax,*sg)]
                    f=(k(b_,-1),k(b_,1),k(c_,1),k(c_,-1));F.append(f if u*w<0 else tuple(reversed(f)))
        for sg in[(i,j,k) for i in(-1,1) for j in(-1,1) for k in(-1,1)]:f=tuple(ix[(a,*sg)] for a in range(3));F.append(f if sg[0]*sg[1]*sg[2]>0 else tuple(reversed(f)))
        s.add(V,F,col,N)
    def tube(s,pts,r,col,n=8,r1=None,cap=True):
        V=[];F=[];m=len(pts);pts=[Vector(p) for p in pts];x=None
        if isinstance(r,(list,tuple)) and len(r)!=m:r=list(np.interp(np.linspace(0,1,m),np.linspace(0,1,len(r)),r)) # 굵기를 덜 적었으면 사이를 채운다
        for j,p in enumerate(pts):
            d=(pts[min(j+1,m-1)]-pts[max(j-1,0)]).normalized()
            x=d.orthogonal().normalized() if x is None else (x-d*x.dot(d)).normalized()
            y=d.cross(x);q=(r[j] if isinstance(r,(list,tuple)) else r+((r1 if r1 is not None else r)-r)*j/max(1,m-1))
            for i in range(n):a=i/n*TAU;V.append(p+(x*math.cos(a)+y*math.sin(a))*q)
        for j in range(m-1):
            for i in range(n):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
        if cap:F+=[tuple(reversed(range(n))),tuple((m-1)*n+i for i in range(n))]
        s.add(V,F,col)
    def ball(s,c,d,col,n=16,m=10,f=None,M=None):
        V=[];F=[];M=M or Matrix()
        for j in range(m+1):
            t=j/m*math.pi
            for i in range(n):
                a=i/n*TAU;u=Vector((math.sin(t)*math.cos(a),math.sin(t)*math.sin(a),math.cos(t)));q=f(u) if f else 1;V.append(Vector(c)+(M@Vector((u.x*d[0]*q,u.y*d[1]*q,u.z*d[2]*q))))
        for j in range(m):
            for i in range(n):F.append((j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n))
        cs=[('V',[col(V[k]) for k in f]) for f in F] if callable(col) else col;s.add(V,F,cs)
    def done(s,name,ao=True,dist=.6,k=.75):
        m=bpy.data.meshes.new(name);m.from_pydata(s.v,[],s.f);m.update();o=bpy.data.objects.new(name,m);S.collection.objects.link(o)
        for p,z in zip(m.polygons,s.sm):p.use_smooth=z
        a=m.color_attributes.new('Col','FLOAT_COLOR','CORNER');L=np.ones((len(m.loops),4),'f')
        for p,c in zip(m.polygons,s.c):
            w=c[1] if c[0]=='V' else None;mi=max((getattr(q,'m',0) for q in w),key=lambda g:sum(getattr(q,'m',0)==g for q in w)) if w else getattr(c,'m',0)
            for i,li in enumerate(p.loop_indices):L[li,:3]=w[i] if w else c;L[li,3]=1-mi/20
        if ao:
            q=m.color_attributes.new('ao','FLOAT_COLOR','CORNER');m.color_attributes.active_color=q;S.world.light_settings.distance=dist;S.cycles.samples=24
            for x in S.objects:x.hide_render=x is not o;x.select_set(x is o)
            bpy.context.view_layer.objects.active=o;S.render.bake.target='VERTEX_COLORS';bpy.ops.object.bake(type='AO');A=np.empty(len(m.loops)*4,'f');q=m.color_attributes['ao'];q.data.foreach_get('color',A);A=A.reshape(-1,4)[:,:1];L[:,:3]*=(1-k)+k*A;m.color_attributes.remove(q)
        a=m.color_attributes['Col'];a.data.foreach_set('color',L.ravel());m.color_attributes.active_color=a
        if any(n is not None for n in s.n):m.normals_split_custom_set_from_vertices([Vector(n).normalized() if n else Vector((0,0,0)) for n in s.n])
        ALL.append(o);return o
# 빛깔은 재질 번호(m)를 함께 지닌다. 번호는 꼭짓점 빛깔의 넷째 칸으로 나가고, 화면에서는 kit/stage.js 의 surf 가 결을 그린다
MID={k:i for i,k in enumerate('plain cloth wood metal gloss snow skin glass stone leaf fur rubber woodz glow bake brick'.split())};AUTO={}
class Col(tuple):
    m=0
def h(x,m=None):c=Col((int(x[i:i+2],16)/255)**2.2 for i in(0,2,4));c.m=MID[m or AUTO.get(x,'plain')];return c
def mixc(a,b,t):c=Col(x+(y-x)*t for x,y in zip(a,b));c.m=getattr(a,'m',0);return c
def MAT(**k):
    for m,v in k.items():
        for x in v.split():AUTO[x]=m
import pathlib
exec((pathlib.Path(__file__).parent/'arcade_kit.py').read_text())

# ── 나무: 가지 끝마다 잎 뭉치. 잎은 작은 마름모, 빛은 뭉치의 바깥쪽을 본다
LO=1 # 먼 나무는 잎을 적고 크게
def leaves(b,c,r,n,cols,size,flat=1,up=.35):
    c=Vector(c);n=int(n*(1.25 if LO==1 else .3));size*=.88 if LO==1 else 1.75
    for i in range(n):
        z=1-2*(i+.5)/n;a=i*2.399963+R()*.4;q=math.sqrt(1-z*z);u=Vector((q*math.cos(a),q*math.sin(a),z));k=U(.72,1.04)*(1+.16*nz(u*1.7+c,1,2));p=c+Vector((u.x*r,u.y*r,u.z*r*flat))*k
        t=u.orthogonal().normalized();t=Matrix.Rotation(R()*TAU,3,u)@t;w=u.cross(t);tilt=u*U(-.3,.5);s=size*U(.7,1.25);V=[p+(t+tilt)*s,p+w*s*.62,p-(t-tilt*.2)*s*.9,p-w*s*.62]
        d=min(1,max(0,(k-.72)/.32));sh=(.42+.58*d)*(.66+.34*(z*.5+.5));col=mixc(cols[0],cols[1],R());n_=(u+Vector((0,0,up))).normalized();b.add(V,[(0,1,2,3)],tuple(x*sh for x in col),[n_]*4)
# ── 바깥 것들: 나무 · 집 · 풍차 · 짐승. 가까이서 볼 것(hi)과 멀리 볼 것(_lo)을 따로 만든다
def scl(b,k,z=0):b.v=[(x*k,y*k,q*k+z) for x,y,q in b.v]
def crown(b,L,cols,n,m,leaf=0,dens=1.0):
    # 잎 뭉치: 울퉁불퉁한 공에 밑은 어둡게, 꼭대기는 볕 빛깔. leaf 면 겉에 잎을 더 붙인다
    c0,c1=h(cols[0],'leaf'),h(cols[1],'leaf');zs=[z+r for _,_,z,r in L];zt=max(zs);zb=min(z-r for _,_,z,r in L)
    for i,(x,y,z,r) in enumerate(L):
        C=Vector((x,y,z))
        def col(p):
            q=p-C;k=.12+.5*(q.z/r*.5+.5)+.42*(p.z-zb)/(zt-zb)+.22*nz(p*1.3/r*.9,1,2);return mixc(mixc(c0,h('000000'),.34*ease(.35,-.05,k)),c1,ease(.3,1.05,k))
        b.ball((x,y,z),(r,r,r*.88),col,n,m,lambda u,i=i:1+.13*nz(u*2.1+Vector((i*3.1,0,0)),1,2)+.07*noise.cell(u*3.4+Vector((i,0,0))) if n>9 else 1+.12*nz(u*1.7+Vector((i*3.1,0,0)),1,2))
        if leaf:leaves(b,(x,y,z),r*1.02,int(26*r*r*dens),(c0,c1),leaf,.9,.45)
def bark(b,H,tr,n,col='74543a'):
    k=h(col,'woodz');b.tube(crv([(0,0,-.3),(.1,0,H*.3),(-.06,.06,H*.66),(.04,0,H)],3 if n>6 else 1),[tr*1.5,tr*1.05,tr*.85,tr*.72,tr*.6,tr*.5],k,n)
    if n>6:
        for i in range(5):a=i*1.257+.5;b.tube([(math.cos(a)*tr*.5,math.sin(a)*tr*.5,.5),(math.cos(a)*tr*1.5,math.sin(a)*tr*1.5,.1),(math.cos(a)*tr*2.4,math.sin(a)*tr*2.4,-.25)],[tr*.5,tr*.36,tr*.1],k,6)
def tree(name,kind):
    b=B();hi=LO==1
    if kind=='oak':
        bark(b,4.2,.46,9 if hi else 5);L=[(0,0,6.4,2.5),(1.9,.5,5.2,1.8),(-1.8,.8,5.3,1.85),(-.7,-1.8,5.0,1.75),(1.1,-1.8,4.9,1.65),(.3,2.0,4.9,1.7)];crown(b,L if hi else L[:4],('4f9436','c4e06a'),15 if hi else 8,10 if hi else 5,.34 if hi else 0)
    if kind=='elm':
        bark(b,4.6,.36,9 if hi else 5);L=[(0,0,7.3,1.75),(.9,.3,6.0,1.65),(-.95,.4,5.9,1.65),(.1,-1.0,5.3,1.6),(-.2,.9,4.7,1.45)];crown(b,L if hi else L[:4],('3f8a44','a4d66a'),14 if hi else 8,10 if hi else 5,.32 if hi else 0)
    if kind=='cherry':
        bark(b,3.0,.3,9 if hi else 5,'6b4238');L=[(0,0,4.9,1.8),(1.5,.4,3.9,1.35),(-1.5,.5,4.0,1.4),(-.5,-1.5,3.8,1.3),(1.0,-1.3,3.7,1.2),(.2,1.5,3.8,1.25)];crown(b,L if hi else L[:4],('f08fb4','fff0f5'),14 if hi else 8,10 if hi else 5,.3 if hi else 0)
    if kind=='poplar':
        bark(b,3,.26,7 if hi else 4);L=[(0,0,2.6,.95),(.08,0,4.0,1.25),(-.06,.05,5.7,1.28),(.05,0,7.4,1.08),(0,0,8.9,.78),(0,0,10.0,.44)];crown(b,L if hi else L[1:5],('4a8f3a','b4dc62'),12 if hi else 7,9 if hi else 6,.28 if hi else 0,1.2)
    if kind in('fir','pine'):
        cols=('2a6a4a','5fae78') if kind=='fir' else ('3d7a42','9ac45a')
        if hi:fir2(b,2.55 if kind=='fir' else 2.9,9.9,7 if kind=='fir' else 6,0,cols)
        else:
            k0,k1=h(cols[0],'leaf'),h(cols[1],'leaf');b.tube([(0,0,-.3),(0,0,1.8)],[.34,.26],h('6f4a32','woodz'),5);N=5;n=12
            for j in range(N):
                t=j/N;z=1.3+t*7.2;r=(2.6 if kind=='fir' else 2.95)*(1-t)**.85+.3;G=[[(math.cos(i/n*TAU+j)*r*q*(1 if i%2 else .74),math.sin(i/n*TAU+j)*r*q*(1 if i%2 else .74),z+dz+(0 if i%2 else .22)) for i in range(n)] for q,dz in((1,-.35),(.5,1.0),(.02,2.3))]
                sect(b,G,lambda p,z=z,r=r:mixc(k0,k1,ease(.25,1,math.hypot(p.x,p.y)/r)),cap=(False,False));b.add(G[0]+[(0,0,z+.3)],[((i+1)%n,i,n) for i in range(n)],Col(x*.4 for x in k0))
    return b.done(name,False)
def cottage(name,wall,rf,w=6,d=4.6,z=2.7,hh=2.4,door='d8503a',shut='3f8a8a'):
    # 박공집. 마룻대는 x, 문은 -y 쪽. 기와 줄 · 덧창 · 꽃 상자 · 굴뚝
    b=B();W_=h(wall);T_=h('fffaf0','gloss');R_=h(rf,'brick');G=h('3f6f88','glass');GL=h('ffd98a','glow');gbox(b,(0,0,z/2),(w,d,z),W_,1.2);b.box((0,0,.25),(w+.2,d+.2,.5),h('b0a594','brick'),bev=0);ov=.45
    for s in(-1,1):
        b.add([(s*w/2,-d/2,z),(s*w/2,d/2,z),(s*w/2,0,z+hh)],[(0,1,2) if s>0 else (2,1,0)],W_,smooth=False);a=math.atan2(hh,d/2);ky=hh/(d/2);N=6
        for i in range(N):
            # 층층이 겹친 기와
            y0=(d/2+ov)*(1-i/N);y1=(d/2+ov)*(1-(i+1.25)/N);V=[]
            for x in(-w/2-.4,w/2+.4):
                for y,up in((y0,.2),(y1,.1),(y1,.0),(y0,.05)):V.append((x,s*max(y,0),z+hh-ky*max(y,0)+up))
            F=[(0,1,5,4),(3,7,6,2),(4,7,3,0),(0,3,2,1),(4,5,6,7)];b.add(V,F if s>0 else [tuple(reversed(f)) for f in F],mixc(R_,h('000000'),.05+.12*R()),smooth=False)
        b.tube([(-w/2-.42,s*(d/2+ov),z-ky*ov+.08),(w/2+.42,s*(d/2+ov),z-ky*ov+.08)],.07,T_,5)
        [b.box((s*(w/2+.38),q*(d/4+ov/2),z+hh/2-ky*ov/2+.06),(.08,math.hypot(d/2+ov,hh+ky*ov),.2),T_,(-q*a,0,0),bev=0) for q in(-1,1)]
        turn(b,[(.34,-.02),(.34,.06),(.24,.08)],T_,12,(s*w/2,0,z+hh*.42),M=Matrix.Rotation(s*math.pi/2,4,'Y'),cap=(False,False));turn(b,[(.27,.03),(.001,.03)],G,12,(s*w/2,0,z+hh*.42),M=Matrix.Rotation(s*math.pi/2,4,'Y'),cap=(False,False))
    b.tube([(-w/2-.45,0,z+hh+.14),(w/2+.45,0,z+hh+.14)],.14,mixc(R_,h('000000'),.2),7)
    def win(x,y,s,ax):
        M=Matrix.Translation((x,y,1.6))@Matrix.Rotation(0 if ax=='y' and s<0 else math.pi if ax=='y' else s*math.pi/2,4,'Z');P=lambda c,dd,c_:(b.box(M@Vector(c),dd if ax=='y' else (dd[1],dd[0],dd[2]),c_,bev=0))
        P((0,-.03,0),(1.15,.12,1.3),T_);P((0,-.07,0),(.92,.12,1.08),GL if R()<.3 else G);P((0,-.12,0),(.06,.08,1.08),T_);P((0,-.12,.08),(.92,.08,.06),T_);[P((q*.8,-.06,0),(.4,.1,1.25),h(shut,'wood')) for q in(-1,1)];P((0,-.2,-.74),(1.25,.3,.2),h('a5622c','wood'));[b.ball(M@Vector((-.48+.24*i,-.22,-.58)),(.15,.13,.12),h(['ff6f8f','ffd23f','fffaf0','ff8a4a','ff6f8f'][i],'leaf'),6,4) for i in range(5)]
    for x in(-w*.32,w*.32):win(x,-d/2,-1,'y');win(x,d/2,1,'y')
    for s in(-1,1):win(s*w/2,0,s,'x')
    b.box((0,-d/2-.04,1.12),(1.3,.16,2.3),T_,bev=0);b.box((0,-d/2-.1,1.05),(1.02,.14,2.05),h(door,'wood'),bev=0);b.box((0,-d/2-.17,1.6),(.6,.06,.5),GL,bev=0);b.ball((.36,-d/2-.2,1.05),(.05,.05,.05),h('f2c14a','metal'),6,4);b.box((0,-d/2-.55,.1),(1.7,1.0,.2),h('b0a594','stone'),bev=0);b.box((0,-d/2-.45,2.45),(1.7,1.0,.12),R_,(.3,0,0),bev=0)
    b.box((w*.28,.75,z+hh*.85),(.66,.66,1.9),h('c0694a','brick'),bev=0);b.box((w*.28,.75,z+hh*.85+1.0),(.82,.82,.18),h('e8ddc8'),bev=0);b.tube([(w*.28,.75,z+hh*.85+1.05),(w*.28,.75,z+hh*.85+1.4)],.17,h('d8704a'),7)
    for x,y,r in((-w/2+.3,-d/2-.6,.55),(w/2-.5,-d/2-.55,.5),(-w/2-.5,d*.2,.5)):b.ball((x,y,r*.7),(r,r*.9,r*.85),lambda p:mixc(h('4f9a3f','leaf'),h('b4dc62','leaf'),ease(.1,1,p.z)),9,6,lambda u:1+.15*noise.cell(u*3))
    return b.done(name,dist=1.2)
def barn():
    b=B();w,d,z=9,6,3.2;red=h('d8442f','woodz');T_=h('fffaf0','gloss');P=[(-d/2,0),(d/2,0),(d/2,z),(d*.34,z+1.9),(0,z+2.9),(-d*.34,z+1.9),(-d/2,z)]
    for s in(-1,1):
        n=15
        for i in range(n):
            y=-d/2+(i+.5)*d/n;t=z+2.85-(1.0*abs(y)/(d*.34) if abs(y)<d*.34 else 1.0+1.9*(abs(y)-d*.34)/(d*.16))
            b.box((s*w/2,y,t/2),(.12,d/n*.97,t),mixc(red,h('a82a1c'),R()*.45),bev=0)
        for i in range(20):b.box((-w/2+(i+.5)*w/20,s*(d/2),z/2),(w/20*.97,.12,z),mixc(red,h('a82a1c'),R()*.45),bev=0)
        x=s*(w/2+.1);b.box((x,0,1.4),(.1,3.0,2.8),T_,bev=0);b.box((x+s*.04,0,1.38),(.1,2.66,2.5),red,bev=0);[b.box((x+s*.1,0,1.38),(.06,.2,3.5),T_,(r,0,0),bev=0) for r in(-.82,.82)];b.box((x+s*.1,0,1.38),(.06,.2,2.6),T_,bev=0);b.box((x,0,4.3),(.1,1.2,1.1),T_,bev=0);b.box((x+s*.05,0,4.3),(.08,.94,.84),h('4a2a20'),bev=0);b.ball((x+s*.06,0,4.05),(.15,.45,.25),h('f2c95a','fur'),9,6)
        for xx in(-2.8,0,2.8):b.box((xx,s*(d/2+.06),1.9),(1.1,.1,1.1),T_,bev=0);b.box((xx,s*(d/2+.1),1.9),(.86,.1,.86),h('3f6f88','glass'),bev=0);b.box((xx,s*(d/2+.15),1.9),(.06,.06,.86),T_,bev=0);b.box((xx,s*(d/2+.15),1.9),(.86,.06,.06),T_,bev=0)
    E=[(-d/2-.35,z-.55)]+[P[6],P[5],P[4],P[3],P[2]]+[(d/2+.35,z-.55)];rf=h('7f8f9f','metal');V=[(x,y*1.03,q+u) for x in(-w/2-.5,w/2+.5) for u in(.2,.02) for y,q in E];m=len(E)
    b.add(V,[f for i in range(m-1) for f in((i,2*m+i,2*m+i+1,i+1),(m+i+1,3*m+i+1,3*m+i,m+i),(i,i+1,m+i+1,m+i),(2*m+i,3*m+i,3*m+i+1,2*m+i+1))],rf,smooth=False)
    for(y0,z0),(y1,z1) in zip(E[:-1],E[1:]):
        for i in range(11):x=-w/2-.3+i*(w+.6)/10;b.tube([(x,y0*1.03,z0+.22),(x,y1*1.03,z1+.22)],.035,mixc(rf,wh_,.3),3,cap=False)
    gbox(b,(0,0,z+3.1),(1.1,1.1,1.0),T_,2);b.add([(-.8,-.8,z+3.55),(.8,-.8,z+3.55),(.8,.8,z+3.55),(-.8,.8,z+3.55),(0,0,z+4.5)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],rf,smooth=False);b.tube([(0,0,z+4.4),(0,0,z+5.3)],.03,h('3d444f','metal'),4);b.ball((0,0,z+5.0),(.35,.04,.12),h('f2c14a','metal'),8,5)
    return b.done('barn',dist=1.6)
def mill():
    b=B();w=h('fff8e8');W_=h('a5622c','wood')
    turn(b,[(2.75,-.3),(2.7,.9)],h('b0a594','brick'),12);turn(b,[(2.55,.9),(2.3,3.2),(2.05,5.6),(1.85,8.0)],w,12);turn(b,crv([(2.15,7.95),(2.18,8.15),(1.9,8.9),(1.1,9.75),(.1,10.1)],2)+[(.001,10.1)],h('e0553f','brick'),18);b.tube([(0,0,8.85),(2.5,0,8.85)],.2,h('6a4528','wood'),8);b.ball((0,0,10.2),(.16,.16,.16),h('f2c14a','metal'),7,5)
    for z,a in((2.1,1.5),(4.6,0),(4.6,1.57),(4.6,3.14),(6.7,.6),(6.7,-1.1),(2.1,-1.5),(2.1,3.1)):
        q=2.6-.097*z;M=Matrix.Rotation(a,4,'Z');rbox(b,M@V3_((q-.02,0,z)),(.2,.9,1.2),.04,h('fffaf0','gloss'),1,M);rbox(b,M@V3_((q+.05,0,z)),(.18,.66,.94),.03,h('3f6f88','glass') if R()<.6 else h('ffd98a','glow'),1,M);b.box(M@V3_((q+.16,0,z)),(.05,.06,.94),h('fffaf0','gloss'),(0,0,a),bev=0);rbox(b,M@V3_((q+.16,0,z-.66)),(.26,1.0,.12),.04,W_,1,M)
    turn(b,[(3.3,3.3),(3.3,3.45),(2.2,3.45)],W_,16);b.tube(ringP(3.2,4.2,17),.06,W_,5,cap=False);[b.tube([(math.cos(a)*3.2,math.sin(a)*3.2,3.4),(math.cos(a)*3.2,math.sin(a)*3.2,4.2)],.05,W_,4) for a in np.linspace(0,TAU,17)[:-1]];[b.tube([(math.cos(a)*3.0,math.sin(a)*3.0,3.35),(math.cos(a)*2.4,math.sin(a)*2.4,2.3)],.08,W_,4) for a in np.linspace(0,TAU,9)[:-1]]
    rbox(b,(2.6,0,1.1),(.3,1.4,2.3),.06,h('fffaf0','gloss'),1);rbox(b,(2.7,0,1.05),(.24,1.1,2.05),.04,h('2f86c4','wood'),1);b.done('mill',dist=1.6)
    b=B();W_=h('8a5a34','wood')
    for i in range(4):
        M=Matrix.Rotation(i*TAU/4,4,'X');T=lambda *p:M@Vector(p);b.tube([T(0,0,0),T(0,0,5.7)],[.13,.07],W_,6);[b.tube([T(.02,-.12,1.1+k*.66),T(.02,1.2,1.1+k*.66)],.035,W_,4) for k in range(7)];[b.tube([T(.02,y,1.1),T(.02,y,5.1)],.035,W_,4) for y in(.6,1.2)]
        N=5;V=[T(.06+.12*math.sin(math.pi*j/3)*.9,.04+1.12*j/3,1.12+3.9*k/N) for k in range(N+1) for j in range(4)];F=[(k*4+j,k*4+j+1,k*4+j+5,k*4+j+4) for k in range(N) for j in range(3)];c=h('fffaf0' if i%2 else 'ff9a5a','cloth');b.add(V,F,c);b.add(V,[tuple(reversed(f)) for f in F],c)
    b.ball((.1,0,0),(.34,.34,.34),h('f2c14a','metal'),9,6);b.done('blades',False)
# ── 행글라이더: 앞은 +x, 왼쪽은 +y. 천은 따로(바람에 떤다)
def glider():
    b=B();COL=[h(x,'cloth') for x in('ff4a30','fffaf0','ffc22e','fffaf0','ff7a2c','2f9ad8')];NI=36;NJ=10;sp=5.1
    def at(i,j,d):
        q=abs(i)/NI;t=j/NJ;le=1.75-q*2.75;ch=(2.75+(.5-2.75)*q**1.15)*(1-.16*math.sin(q*math.pi));seam=abs(math.sin(q*6*math.pi));bl=.36*math.sin(math.pi*min(1,q*1.06))*math.sin(math.pi*(.18+t*.62));sc=-.05*(1-seam)*math.sin(math.pi*t)
        return Vector((le-ch*t-(.09*seam if j==NJ else 0),d*q*sp,.1+q*.34+bl+sc))
    for d in(-1,1):
        V=[at(i,j,d) for i in range(NI+1) for j in range(NJ+1)];F=[];C=[]
        for i in range(NI):
            for j in range(NJ):
                a=i*(NJ+1)+j;F.append((a,a+1,a+NJ+2,a+NJ+1) if d>0 else (a,a+NJ+1,a+NJ+2,a+1));c=COL[min(5,i*6//NI)];C.append(h('1f4f8f','cloth') if j==0 else mixc(c,h('000000'),.12 if i%6==0 else 0))
        b.add(V,F,C)
    b.done('sail',False)
    b=B();al=h('dfe4e8','metal');dk=h('3a4049','metal')
    for d in(-1,1):
        b.tube([at(i,0,d) for i in range(0,NI+1,3)],.035,al,8)
        for i in range(6,NI,6):b.tube([at(i,j,d)+Vector((0,0,.012)) for j in range(NJ+1)],.011,al,5)
        b.tube([(.35,d*.72,-1.55),(.25,0,.1)],.026,al,8);b.tube([(.35,d*.72,-1.55),at(24,1,d)],.006,dk,4);b.tube([(.15,0,1.05),at(24,1,d)],.006,dk,4);b.tube([(.15,0,1.05),at(33,5,d)],.005,dk,4);b.tube([(.3,0,.08),at(18,2,d)-Vector((0,0,.06)),at(27,1,d)],.03,al,8);b.ball((.35,d*.72,-1.55),(.06,.06,.06),dk,8,6);b.tube([(.35,d*.72,-1.55),(1.72,0,.1)],.005,dk,4);b.tube([(.35,d*.72,-1.55),(-1.0,0,.12)],.005,dk,4)
    b.tube([(1.8,0,.1),(-1.35,0,.13)],.034,al);b.tube([(.15,0,.1),(.15,0,1.06)],.02,al);b.tube([(.35,-.72,-1.55),(.35,.72,-1.55)],.028,dk,10);b.tube([(.15,0,1.05),(-1.3,0,.14)],.005,dk,4);b.tube([(.15,0,1.05),(1.75,0,.12)],.005,dk,4);b.done('frame',False)
# ── 사람: 곧게 서서 +x 를 본다. 마디마다 따로, 마디의 축이 원점
def man():
    # 마디마다 따로, 마디의 축이 원점. 큰 머리에 짧은 팔다리
    red=h('f0452f','cloth');rd=h('b82a1a','cloth');yl=h('ffc62e','gloss');dk=h('34507f','cloth');wh=h('fff6e6','cloth')
    b=B();turn(b,crv([(.06,-.15),(.19,-.14),(.24,-.04),(.235,.12),(.2,.3),(.185,.42),(.12,.52),(.07,.56)],3),red,26,e=(.86,1.02),f=lambda a,z:1+.05*abs(math.sin((z+.1)*16))**.6-.02);b.tube([(math.cos(a)*.2,math.sin(a)*.235,.0) for a in np.linspace(0,TAU,25)],.026,h('6b4226','wood'),6,cap=False);b.ball((.205,0,0),(.02,.045,.04),h('f2c14a','metal'),8,6)
    [b.tube([(math.cos(a)*rr,math.sin(a)*rr,z) for a in np.linspace(0,TAU,21)],t,yl if 0 else h('ffc62e','cloth'),8,cap=False) for z,rr,t in((.5,.115,.045),(.55,.105,.04))]
    rbox(b,(-.235,0,.25),(.19,.3,.36),.06,h('3f9a8a','cloth'),3);rbox(b,(-.27,0,.4),(.2,.32,.12),.045,h('2f7a6c','cloth'),2);rbox(b,(-.335,0,.2),(.06,.2,.15),.025,h('2f7a6c','cloth'),2);[rbox(b,(-.37,y,.3),(.02,.03,.16),.008,h('ffc62e','cloth'),1) for y in(-.06,.06)];turn(b,[(.065,-.19),(.075,-.17),(.075,.17),(.065,.19)],h('f2a23a','cloth'),14,(-.25,0,.52),M=Matrix.Rotation(math.pi/2,4,'X'));[b.tube([(-.25+math.cos(a)*.08,y,.52+math.sin(a)*.08) for a in np.linspace(0,TAU,13)],.01,h('6b4226'),4,cap=False) for y in(-.1,.1)]
    for s in(-1,1):b.tube(crv([(-.16,s*.1,.47),(.03,s*.12,.5),(.165,s*.11,.36),(.17,s*.12,.15),(-.1,s*.17,.1)],3),.02,h('6b4226','wood'),6)
    b.done('torso',dist=.3)
    b=B();face(b,(0,0,.32),mouth='none',brow='5a3820');locks(b,'7a4a28',(0,0,.32),bang=6,part=.2,hat=True,short=True);hl=h('f0452f','gloss')
    turn(b,crv([(.335,.43),(.345,.5),(.315,.61),(.22,.7),(.1,.74)],4)+[(.001,.745)],lambda p:h('fff6e6','gloss') if abs(p.y)<.055 and p.z>.4 else hl,34,(-.03,0,0),f=lambda a,z:1-.0*a);b.tube([(math.cos(a)*.345-.02,math.sin(a)*.345,.44+.035*math.cos(a)) for a in np.linspace(0,TAU,33)],.026,h('b82a1a','gloss'),7,cap=False)
    for s in(-1,1):b.ball((-.03,s*.33,.34),(.075,.04,.11),h('b82a1a','gloss'),12,8);b.tube([(0+.1*math.sin(t*1.4),s*.325*math.cos(t),.3-.315*math.sin(t)) for t in np.linspace(.1,math.pi/2,9)],.013,h('3a2a20','cloth'),5);b.ball((.27,s*.1,.58),(.05,.085,.07),h('3f4652','rubber'),14,9);b.ball((.3,s*.1,.585),(.035,.068,.053),h('7fd0f0','glass'),12,8)
    b.tube([(math.cos(a)*.352-.02,math.sin(a)*.34,.57) for a in np.linspace(.45,TAU-.45,27)],.018,h('3f4652','rubber'),6,cap=False);scl(b,.64,-.02);b.done('head',dist=.2)
    on=lambda y,z:(.198*math.sqrt(1-(y/.2)**2-((z-.185)/.2)**2)+.004,y,z)
    b=B();b.tube([on(-.045,.118),on(-.022,.103),on(0,.098),on(.022,.103),on(.045,.118)],[.004,.007,.008,.007,.004],h('8c2f2a'),6);b.done('grin',False);b=B();b.ball((.187,0,.1),(.016,.03,.036),h('571915'),14,10);b.ball((.192,0,.085),(.013,.019,.014),h('e8636a','gloss'),9,6);b.done('oh',False)
    b=B();turn(b,crv([(.05,-.27),(.068,-.24),(.074,-.1),(.08,0),(.05,.07)],3),red,16,f=lambda a,z:1+.05*abs(math.sin(z*26))**.6);b.done('armU',False)
    b=B();turn(b,crv([(.055,-.215),(.066,-.19),(.066,-.08),(.064,.0),(.04,.05)],3),red,16,f=lambda a,z:1+.05*abs(math.sin(z*26))**.6);b.tube([(0,0,-.19),(0,0,-.225)],.07,h('b82a1a','cloth'),14);b.ball((0,0,-.275),(.055,.06,.068),h('ffc62e','cloth'),16,11);b.ball((.04,0,-.25),(.032,.026,.04),h('ffc62e','cloth'),9,7);b.done('armL',dist=.15)
    b=B();turn(b,crv([(.065,-.33),(.078,-.28),(.09,-.12),(.1,.0),(.07,.07)],3),dk,16);b.done('legU',False)
    b=B();b.tube([(0,0,.03),(0,0,-.16)],[.073,.07],dk,14);bt=h('ffc62e','gloss');turn(b,crv([(.07,-.34),(.085,-.28),(.088,-.16),(.095,-.12)],2),bt,18,cap=(True,False));b.tube([(0,0,-.1),(0,0,-.14)],.1,wh,16);b.ball((.05,0,-.31),(.15,.09,.075),bt,18,12,lambda u:1+.08*ease(.2,.9,u.x));b.ball((.045,0,-.365),(.155,.094,.028),h('5a3820','rubber'),16,6);[b.tube([(.06+.035*k,-.05,-.245+.0-.018*k),(.06+.035*k,.05,-.245-.018*k)],.008,wh,4) for k in range(3)];b.done('legL',dist=.15)
def animals():
    b=B();sheep2(b,n=26);scl(b,.78);b.done('sheep',dist=.3)
    b=B();g=h('a8907a','fur');w=h('fbf6ea','fur');dk_=h('2f2a2c')
    torso(b,[(-.78,.05,.02,.015),(-.66,.04,.1,.06),(-.4,0,.19,.16),(-.05,-.02,.225,.215),(.3,.0,.18,.175),(.52,.04,.1,.1)],lambda p:mixc(g,w,max(ease(-.02,-.12,p.z),ease(-.42,-.6,p.x))),14,2);b.tube(crv([(.46,0,.05),(.8,0,.1),(1.15,0,.14)],2),[.1,.075,.065,.06,.065],dk_,9,cap=False)
    b.ball((1.24,0,.16),(.14,.09,.095),lambda p:mixc(dk_,w,ease(.05,.0,abs(p.x-1.2))*ease(.2,.14,p.z)),12,8);b.tube([(1.34,0,.15),(1.5,0,.12)],[.05,.02],h('ff9a2c','gloss'),7);[b.ball((1.29,s*.075,.19),(.014,.01,.016),h('15110f','gloss'),5,4) for s in(-1,1)]
    b.done('goose',False)
    b=B();NI=8;V=[]
    for side in(.02,-.015):
        for i in range(NI+1):
            for j in range(4):q=i/NI;V.append(Vector((.3-.55*q**1.6-(.56-.36*q)*j/3,1.35*q,.04*math.sin(q*3)+side*(1-q)*math.sin(math.pi*(.15+.25*j)))))
    F=[(i*4+j,i*4+j+1,i*4+j+5,i*4+j+4) for i in range(NI) for j in range(3)];C=[mixc(g,dk_,[.0,.25,.75][j]*.9+(.4 if i>5 else 0)*(1-[.0,.25,.75][j])) for i in range(NI) for j in range(3)];k=4*(NI+1);b.add(V[:k],F,C);b.add(V[k:],[tuple(reversed(f)) for f in F],[mixc(w,g,.25+.5*(j==2)) for i in range(NI) for j in range(3)]);b.done('gwing',False)
def props():
    b=B();st=h('f2cb62','fur');M=Matrix.Rotation(math.pi/2,4,'Y');turn(b,[(.001,-.76),(.66,-.76),(.72,-.68),(.73,0),(.72,.68),(.66,.76),(.001,.76)],lambda p:mixc(st,h('d99a3a'),.5+.5*nz(V3_((p.x*2,p.y*9,p.z*9)),1,2)),22,(0,0,.72),M=M)
    for s in(-1,1):[b.tube([(s*.765,math.cos(a)*k*.11,.72+math.sin(a)*k*.11) for a in np.linspace(0,TAU,15)],.022,mixc(st,h('a87e2f'),k%2*.5),4,cap=False) for k in range(1,7,2)];b.tube([(s*.3,math.cos(a)*.735,.72+math.sin(a)*.735) for a in np.linspace(0,TAU,21)],.014,h('fff6e0'),4,cap=False)
    for i in range(150):a=R()*TAU;x=U(-.74,.74);p=Vector((x,math.cos(a)*.72,.72+math.sin(a)*.72));n=Vector((0,math.cos(a),math.sin(a)));t=Vector((U(-.3,.3),-math.sin(a),math.cos(a)))*.16;w=Vector((.014,0,0));b.add([p-t-w,p-t+w,p+t+w+n*.07,p+t-w+n*.07],[(0,1,2,3)],mixc(st,h('a87e2f'),R()*.7),[n]*4)
    b.done('hay',dist=.5)
    b=B();sailboat(b,6.4,'fffaf0','2f7fc0',('fffdf6','ff5a3c'),7.6);b.done('boat',dist=1)
    b=B();rock2(b,2,(1.05,1.0,.85),(0,0,.05),('8a8f94','e0dbcf'),'8fb85a',26,18);b.done('rock',dist=1)
    b=B()
    for i in range(6):a=i/6*TAU;b.tube([(math.cos(a)*.95,math.sin(a)*.95,.1),(math.cos(a+.3)*.1,math.sin(a+.3)*.1,1.15)],.13,mixc(h('8a5a34','wood'),h('2a1a12'),R()*.8),8)
    for i in range(10):a=i/10*TAU;rock2(b,i+3,(.26,.22,.2),(math.cos(a)*1.25,math.sin(a)*1.25,.1),('8a8f94','dcd6c8'),None,9,6)
    b.done('camp',dist=.5)
    b=B()
    for i in range(5):c=mixc(h('b5783f','wood'),h('8a5630'),R());b.tube([(-2.6,-2+i,.1),(2.6,-2+i,.1)],.46,c,12);[b.tube([(s*2.6,-2+i,.1),(s*2.62,-2+i,.1)],.38,h('e6c48e','woodz'),12) for s in(-1,1)]
    for x in(-1.7,1.7):rbox(b,(x,0,.58),(.28,5,.14),.03,h('d9a860','wood'),1);[b.tube([(x+math.cos(a)*.2,y,.5+math.sin(a)*.2) for a in np.linspace(0,TAU,9)],.05,h('f2e2b8','cloth'),5,cap=False) for y in(-1.5,-.5,.5,1.5)]
    b.done('raft',dist=.6)
    # 둘레의 산줄기: 안쪽 반지름 1, 바깥 1.55. 여러 겹의 봉우리와 골, 눈은 완만한 데 앉는다
    b=B();n=340;m=20
    def hf(p):
        r=p.length;t=(r-1)/.55;e=math.sin(math.pi*min(1,max(0,t*1.1)))**.9;rg=lambda f,o:(1-abs(noise.noise(p*f+Vector((o,1,o*.7)))))**2.4;big=.55+.8*ease(-.25,.4,noise.noise(p*1.9+Vector((0,7,0))));return e*big*(.06+.13*rg(3.4,3)+.055*rg(9.5,1)+.022*rg(21,5)+.008*nz(p*40,1,2))*1.1-.012
    V=[Vector((math.cos(i/n*TAU)*(1+.55*j/m),math.sin(i/n*TAU)*(1+.55*j/m),0)) for j in range(m+1) for i in range(n)];e=.004;N=[];P=[]
    for p in V:z=hf(p);N.append(Vector((hf(p-Vector((e,0,0)))-hf(p+Vector((e,0,0))),hf(p-Vector((0,e,0)))-hf(p+Vector((0,e,0))),2*e)).normalized());P.append((p.x,p.y,z))
    A,B_,S_,gr=h('7f8fa4','stone'),h('b8b0a6','stone'),h('fbfdff','snow'),h('6f9a62','leaf')
    def cf(k):
        p=Vector(P[k]);nn=N[k];q=mixc(mixc(A,B_,.5+.6*nz(p*16,1,2)),gr,ease(.06,.025,p.z));return mixc(q,S_,ease(.0,.03,p.z-.1+.05*(nn.z-.6)+.012*nz(p*30,1,2)))
    K=[cf(k) for k in range(len(P))];F=[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(m) for i in range(n)];b.add(P,F,[('V',[K[k] for k in f]) for f in F],N);b.done('range',False)
if MODE=='parts':
    w=bpy.data.worlds.new('w');S.world=w
    for LO in(1,0):
        for k in('oak','elm','cherry','poplar','fir','pine'):tree(k+('' if LO else '_lo'),k)
    cottage('house','fff0d2','e0603c');cottage('house2','eef6fa','4f7fa8',5.2,4.2,2.6,2.5,'f2b632','e0603c');barn();mill();glider();man();animals();props()
    for o in S.objects:o.hide_render=False;o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=OUT+'/parts.glb',export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_texcoords=False,export_animations=False)
    print({o.name:len(o.data.polygons) for o in ALL})
# ── 땅 네 장: 풀밭, 눈, 밀밭, 갈아엎은 흙. 위에서 곧게 내려다본 그림, 가장자리가 이어진다
def mat(name,rough=.8,tr=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;b=next(x for x in n if x.type=='BSDF_PRINCIPLED');a=n.new('ShaderNodeVertexColor');a.layer_name='Col';m.node_tree.links.new(a.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough;b.inputs['Specular IOR Level'].default_value=.15;return m
def tnoise(x,y,f,seed,L): # 되풀이되는 결
    a=x/L*TAU;b=y/L*TAU;r=f*L/TAU;return noise.fractal(Vector((math.cos(a)*r+seed*9.1,math.sin(a)*r+math.cos(b)*r*1.3,math.sin(b)*r*1.3-seed*4.7)),1,2,4)
def blades(L,n,hgt,wid,cols,lean,seed,clump=.5,flowers=0):
    V=[];F=[];C=[];rg=np.random.default_rng(seed);i=0
    while i<n:
        x,y=rg.random(2)*L;d=tnoise(x,y,.55,seed,L);
        if rg.random()>.62+clump*d:continue
        i+=1;e=tnoise(x,y,.9,seed+5,L);a=rg.random()*TAU;H=hgt*(.55+.7*rg.random())*(1+.5*d);l=lean*(.4+.9*rg.random());w=wid*(.7+.6*rg.random());c=mixc(cols[0],cols[1],min(1,max(0,.5+.9*e+.35*(rg.random()-.5))));fl=flowers and rg.random()<flowers*(1 if e>.05 else .12)
        dx,dy=math.cos(a),math.sin(a);qx,qy=-dy*w,dx*w
        for ox in((0,L) if x<.5 else (0,-L) if x>L-.5 else (0,)):
            for oy in((0,L) if y<.5 else (0,-L) if y>L-.5 else (0,)):
                X,Y=x+ox,y+oy;b=len(V)
                if fl:
                    q=wid*1.9;V+=[(X-q,Y-q,H),(X+q,Y-q,H),(X+q,Y+q,H*1.02),(X-q,Y+q,H*1.02)];F.append((b,b+1,b+2,b+3));C+=[fl_col(a)]*4;continue
                V+=[(X-qx,Y-qy,0),(X+qx,Y+qy,0),(X+dx*H*l*.45+qx*.8,Y+dy*H*l*.45+qy*.8,H*.62),(X+dx*H*l*.45-qx*.8,Y+dy*H*l*.45-qy*.8,H*.62),(X+dx*H*l,Y+dy*H*l,H*.9)];F+=[(b,b+1,b+2,b+3),(b+3,b+2,b+4)];C+=[tuple(z*.35 for z in c)]*2+[c]*2+[tuple(z*1.15 for z in c)]
    m=bpy.data.meshes.new('bl');m.from_pydata(V,[],F);at=m.color_attributes.new('Col','FLOAT_COLOR','POINT');at.data.foreach_set('color',np.c_[np.array(C,'f'),np.ones(len(C),'f')].ravel());o=bpy.data.objects.new('bl',m);S.collection.objects.link(o);m.materials.append(mat('bl'));return o
fl_col=lambda a:h('fff6e0') if a<3.4 else h('ffd23f') if a<5 else h('e9698c')
def soil(L,col0,col1,amp,f,seed,rows=0,n=420):
    V=[];C=[]
    for j in range(n+1):
        for i in range(n+1):
            x,y=i/n*L*1.1-.05*L,j/n*L*1.1-.05*L;e=tnoise(x%L,y%L,f,seed,L);e2=tnoise(x%L,y%L,f*4,seed+3,L);r=math.sin(y/L*TAU*rows)*.07 if rows else 0;V.append((x,y,e*amp+e2*amp*.5+r));C.append(mixc(col0,col1,min(1,max(0,.5+.7*e+.5*e2+(r*3)))))
    m=bpy.data.meshes.new('so');m.from_pydata(V,[],[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(n) for i in range(n)]);at=m.color_attributes.new('Col','FLOAT_COLOR','POINT');at.data.foreach_set('color',np.c_[np.array(C,'f'),np.ones(len(C),'f')].ravel());o=bpy.data.objects.new('so',m);S.collection.objects.link(o);m.materials.append(mat('so',.95))
    for p in m.polygons:p.use_smooth=True
    return o
if MODE=='tiles':
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.62,.78,1,1);bg.inputs[1].default_value=.75
    l=bpy.data.lights.new('s','SUN');l.energy=3.1;l.angle=.05;l.color=(1,.95,.86);s=bpy.data.objects.new('s',l);s.rotation_euler=(.75,.0,-.7);S.collection.objects.link(s);c=bpy.data.cameras.new('c');c.type='ORTHO';co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co
    S.cycles.samples=20;S.cycles.use_denoising=True;S.cycles.max_bounces=4;S.render.resolution_x=S.render.resolution_y=1024;S.view_settings.view_transform='Standard'
    def shot(name,L):
        c.ortho_scale=L;co.location=(L/2,L/2,20);S.render.filepath=f'{OUT}/tile-{name}.png';bpy.ops.render.render(write_still=True)
        for o in[o for o in S.objects if o.type=='MESH']:bpy.data.objects.remove(o)
    L=7.;soil(L,h('4d5a26'),h('6b7436'),.03,.5,1);blades(L,62000,.2,.011,(h('5f8a2b'),h('a6bf4f')),1.1,2,.55,.035);shot('grass',L)
    soil(L,h('e6edf5'),h('ffffff'),.16,.35,3);shot('snow',L)
    soil(L,h('8a6d35'),h('a98a48'),.03,.5,4);blades(L,52000,.34,.013,(h('c99a3c'),h('f2d582')),.75,5,.3);shot('wheat',L)
    soil(L,h('5b3f2a'),h('8f6a49'),.09,1.1,6,7);shot('soil',L)
# ── 구름: 부피로 그린다
if MODE=='clouds':
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.45,.62,.95,1);bg.inputs[1].default_value=.9
    l=bpy.data.lights.new('s','SUN');l.energy=7;l.angle=.01;l.color=(1,.95,.88);s=bpy.data.objects.new('s',l);s.rotation_euler=(.95,0,-.75);S.collection.objects.link(s);c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=5;co=bpy.data.objects.new('c',c);co.location=(0,-10,.55);co.rotation_euler=(math.pi/2,0,0);S.collection.objects.link(co);S.camera=co
    S.render.film_transparent=True;S.cycles.samples=40;S.cycles.use_denoising=True;S.cycles.max_bounces=12;S.cycles.volume_bounces=8;S.cycles.volume_step_rate=2.5;S.render.resolution_x=896;S.render.resolution_y=560;S.view_settings.view_transform='Standard';S.view_settings.exposure=-.55
    for k in range(int(sys.argv[3]) if len(sys.argv)>3 else 4):
        random.seed(k*5+3);bm=bmesh.new();n=7+k*2
        for i in range(n):
            x=U(-1.5,1.5);r=U(.42,.8)*(1-.3*abs(x)/1.5);g=bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1);bmesh.ops.transform(bm,matrix=Matrix.Translation((x,U(-.35,.35),r*.62+U(0,.45)*(1-abs(x)/1.6)))@Matrix.Diagonal((r,r*.8,r*.78,1)),verts=g['verts'])
        for v in bm.verts:v.co.z=max(v.co.z,-.02+.05*math.sin(v.co.x*5))
        m=bpy.data.meshes.new('cl');bm.to_mesh(m);bm.free();o=bpy.data.objects.new('cl',m);S.collection.objects.link(o);q=o.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=.06;tx=bpy.data.textures.new('t','CLOUDS');tx.noise_scale=.34;tx.noise_depth=5;d=o.modifiers.new('d','DISPLACE');d.texture=tx;d.strength=.42;d.mid_level=.5
        mt=bpy.data.materials.new('v');mt.use_nodes=True;N=mt.node_tree.nodes;K=mt.node_tree.links;N.remove(next(x for x in N if x.type=='BSDF_PRINCIPLED'));v=N.new('ShaderNodeVolumePrincipled');v.inputs['Color'].default_value=(1,1,1,1);v.inputs['Anisotropy'].default_value=.25;tc=N.new('ShaderNodeTexCoord');no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=3.6;no.inputs['Detail'].default_value=7;no.inputs['Roughness'].default_value=.62;r=N.new('ShaderNodeMapRange');r.inputs[1].default_value=.36;r.inputs[2].default_value=.62;r.inputs[3].default_value=0;r.inputs[4].default_value=26;K.new(tc.outputs['Object'],no.inputs['Vector']);K.new(no.outputs[0],r.inputs[0]);K.new(r.outputs[0],v.inputs['Density']);K.new(v.outputs[0],next(x for x in N if x.type=='OUTPUT_MATERIAL').inputs['Volume']);m.materials.append(mt)
        S.render.filepath=f'{OUT}/cloud{k}.png';bpy.ops.render.render(write_still=True);bpy.data.objects.remove(o)
