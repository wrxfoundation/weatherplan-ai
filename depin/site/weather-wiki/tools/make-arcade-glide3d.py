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
def tree(name,kind):
    b=B();bark=h('6b5340')
    if kind in('oak','elm','cherry'):
        cols={'oak':(h('4f7a2c'),h('8cb045')),'elm':(h('3f6f35'),h('7aa348')),'cherry':(h('f2a6bd'),h('ffe0e8'))}[kind];H=8.6 if kind!='cherry' else 6.6;b.tube([(0,0,-.3),(.06,.02,1.2),(.02,-.05,2.6),(.1,0,4)],[.42,.27,.22,.14],bark,7)
        N=9 if kind!='cherry' else 7
        for i in range(N):
            a=i*2.4+R();d=U(.9,2.3)*(1 if kind!='elm' else .8);z=3.1+(H-4.2)*(i/(N-1))**.9;d*=1-.55*(i/(N-1))**2;c=Vector((math.cos(a)*d,math.sin(a)*d,z));r=U(1.25,1.8)*(1-.16*i/N);b.tube([(0,0,1.9+i*.17),tuple(c*.55+Vector((0,0,1.2))),tuple(c)],[.12,.08,.04],bark,5,cap=False);leaves(b,c,r,74,cols,.44,.8)
        leaves(b,(0,0,H-2.6),1.7,80,cols,.46,.9)
    if kind=='poplar':
        cols=(h('4c7d33'),h('8fb54c'));b.tube([(0,0,-.3),(0,0,3),(0,0,9)],[.28,.2,.05],bark,6)
        for i in range(8):z=1.9+i*1.22;leaves(b,(U(-.12,.12),U(-.12,.12),z),1.25*math.sin(math.pi*(.25+.68*i/8))**.8,62,cols,.4,1.15)
    if kind in('fir','pine'):
        cols=(h('1f4a34'),h('3f7247')) if kind=='fir' else (h('355f34'),h('6b8f46'));H=10;b.tube([(0,0,-.3),(0,0,4),(0,0,H)],[.3,.18,.03],bark,6);n=13 if LO==1 else 7
        for i in range(n):
            t=i/(n-1);z=1.3+t*(H-1.5);L=(1-t)**.85*2.7+.25;m=max(5,int((15-9*t)*(1 if LO==1 else .6)))
            for j in range(m):
                a=j/m*TAU+i*.9+U(-.15,.15);d=Vector((math.cos(a),math.sin(a),0));e=Vector((-d.y,d.x,0));l=L*U(.82,1.1);
                for k in range(3):
                    q0=l*k/3;q1=l*(k+1.25)/3;w=(.34+.2*(1-t))*(1.1-k*.25)*(1 if LO==1 else 2);zz=lambda q:z-.16*q-.07*q*q+.14;V=[d*q0+e*w*.5+Vector((0,0,zz(q0)-.1)),d*q1+Vector((0,0,zz(q1)-.02)),d*q0-e*w*.5+Vector((0,0,zz(q0)-.1)),d*q0+Vector((0,0,zz(q0)+.12))];sh=(.42+.58*(k+1)/3)*(.72+.28*t);col=mixc(*cols,R());n_=(d*.8+Vector((0,0,.75))).normalized();b.add(V,[(0,1,3),(3,1,2)],tuple(x*sh for x in col),[n_]*4)
    return b.done(name,False)
# ── 집
def roof(b,w,d,z,hh,col,over=.35,rows=9):
    L=math.hypot(d/2+over,hh*(1+over/(d/2)));
    for s in(-1,1):
        a=math.atan2(hh,d/2);
        for i in range(rows):
            t=(i+.5)/rows;y=s*(d/2+over)*(1-t);zz=z+hh-(hh)*(abs(y)/(d/2));n=int(w/.55)
            for j in range(n):
                x=(j+.5)/n*(w+over*2)-(w/2+over);b.box((x,y,zz+.06+R()*.02),((w+over*2)/n*.97,L/rows*1.18,.07),mixc(col,h('3a2418'),R()*.35),(-s*a*1.0+.06*s,0,0),bev=0)
def house(name,wall,rf,w=6,d=4.6,z=2.7,hh=2.2,trim=h('f4efe2')):
    b=B();V=[(-w/2,-d/2,0),(w/2,-d/2,0),(w/2,d/2,0),(-w/2,d/2,0),(-w/2,-d/2,z),(w/2,-d/2,z),(w/2,d/2,z),(-w/2,d/2,z),(-w/2,0,z+hh),(w/2,0,z+hh)];b.add(V,[(0,1,5,4),(2,3,7,6),(1,2,6,9,5),(3,0,4,8,7)],wall,smooth=False);roof(b,w,d,z,hh,rf)
    b.box((0,0,.2),(w+.16,d+.16,.5),h('8d8577'))
    for s in(-1,1):
        for x in(-w*.3,w*.3):
            y=s*d/2;b.box((x,y+s*.03,1.55),(1.0,.08,1.15),trim);b.box((x,y+s*.06,1.55),(.8,.08,.95),h('5d7f95'));b.box((x,y+s*.1,1.55),(.06,.06,.95),trim);b.box((x,y+s*.1,1.55),(.8,.06,.06),trim);b.box((x,y+s*.14,.92),(1.1,.22,.1),h('b5713f'))
            for t in(-.72,.72):b.box((x+t,y+s*.07,1.55),(.34,.07,1.15),h('3f6f7d'))
    b.box((0,-d/2-.05,1.05),(1,.1,2.1),h('a33b2a'));b.box((0,-d/2-.02,1.1),(1.24,.08,2.3),trim);b.box((w*.28,.7,z+hh*.9),(.6,.6,1.7),h('a05a40'));b.box((w*.28,.7,z+hh*.9+.9),(.74,.74,.16),h('5b4a42'));return b.done(name,dist=1.6)
def barn():
    b=B();w,d,z=9,6,3.2;red=h('a8392b');P=[(-d/2,0),(d/2,0),(d/2,z),(d*.34,z+1.9),(0,z+2.9),(-d*.34,z+1.9),(-d/2,z)];n=len(P)
    V=[(x,y,q) for x in(-w/2,w/2) for y,q in P];b.add(V,[tuple(range(n)),tuple(reversed(range(n,2*n)))],red,smooth=False);b.add(V,[(i,i+n,(i+1)%n+n,(i+1)%n) for i in(1,6)],red,smooth=False)
    for i in range(18):
        x=-w/2+(i+.5)*w/18
        for s in(-1,1):b.box((x,s*(d/2+.03),z/2),(w/18*.86,.06,z),mixc(red,h('7c241b'),R()*.6),bev=0)
    for s in(-1,1):
        for i in range(12):
            y=-d/2+(i+.5)*d/12;t=z+2.9*(1-abs(y)/(d/2))**.72 if abs(y)>0 else z;b.box((s*(w/2+.03),y,t/2),(.06,d/12*.86,t),mixc(red,h('7c241b'),R()*.6),bev=0)
        b.box((s*(w/2+.09),0,1.3),(.06,2.6,2.6),h('eee5d3'));b.box((s*(w/2+.12),0,1.3),(.06,2.3,2.3),red)
        for r in(-.78,.78):b.box((s*(w/2+.16),0,1.3),(.05,.16,3.1),h('eee5d3'),(r,0,0))
    for(y0,z0),(y1,z1) in zip(P[2:6],P[3:7]):
        c=Vector((0,(y0+y1)/2,(z0+z1)/2));L=math.hypot(y1-y0,z1-z0);a=math.atan2(z1-z0,y1-y0);b.box(c+Vector((0,0,.08)),(w+.8,L+.2,.14),h('59616a'),(a,0,0))
        for i in range(14):b.box(c+Vector((-w/2+i*w/13,0,.18)),(.05,L+.2,.06),h('7d868f'),(a,0,0))
    return b.done('barn',dist=2)
def mill():
    b=B();w=h('efe6d2')
    b.tube([(0,0,-.2),(0,0,.5),(0,0,4),(0,0,7.6),(0,0,8)],[2.6,2.5,2.05,1.6,1.7],w,14)
    for i in range(8):a=i/8*TAU+.3;b.box((math.cos(a)*2.1,math.sin(a)*2.1,2+(i%3)*1.9),(.14,.6,.8),h('50707f'),(0,0,a))
    b.tube([(0,0,8),(0,0,8.5),(0,0,9.5),(0,0,10.1)],[1.95,1.8,1.05,.05],h('8f3f2e'),14);b.tube([(1.3,0,8.7),(2.5,0,8.85)],.17,h('5b4636'));b.box((2.33,0,1.05),(.3,1.1,2.1),h('6d4a33'));b.done('mill',dist=2)
    b=B()
    for i in range(4):
        M=Matrix.Rotation(i*TAU/4,4,'X');T=lambda p:M@Vector(p)
        b.tube([T((0,0,0)),T((0,0,5.6))],.08,h('5b4636'),6)
        for k in range(9):b.tube([T((.02,0,1.1+k*.53)),T((.02,1.1,1.1+k*.53))],.03,h('5b4636'),4)
        b.add([T((.05,.08,1.1)),T((.05,1.1,1.1)),T((.05,1.1,5.35)),T((.05,.08,5.35))],[(0,1,2,3)],h('fbf4e4'),smooth=False)
    b.ball((.1,0,0),(.3,.3,.3),h('5b4636'));b.done('blades',False)
# ── 행글라이더: 앞은 +x, 왼쪽은 +y. 천은 따로(바람에 떤다)
def glider():
    b=B();COL=[h('e8432f'),h('fdf6e6'),h('ffbf3d'),h('fdf6e6'),h('e8432f'),h('2b77a8')];NI=36;NJ=10;sp=5.1
    def at(i,j,d):
        q=abs(i)/NI;t=j/NJ;le=1.75-q*2.75;ch=(2.75+(.5-2.75)*q**1.15)*(1-.16*math.sin(q*math.pi));seam=abs(math.sin(q*6*math.pi));bl=.36*math.sin(math.pi*min(1,q*1.06))*math.sin(math.pi*(.18+t*.62));sc=-.05*(1-seam)*math.sin(math.pi*t)
        return Vector((le-ch*t-(.09*seam if j==NJ else 0),d*q*sp,.1+q*.34+bl+sc))
    for d in(-1,1):
        V=[at(i,j,d) for i in range(NI+1) for j in range(NJ+1)];F=[];C=[]
        for i in range(NI):
            for j in range(NJ):
                a=i*(NJ+1)+j;F.append((a,a+1,a+NJ+2,a+NJ+1) if d>0 else (a,a+NJ+1,a+NJ+2,a+1));c=COL[min(5,i*6//NI)];C.append(mixc(c,h('1d3552'),.85) if j==0 else tuple(x*(.95 if i%6==0 else 1) for x in c))
        b.add(V,F,C)
    b.done('sail',False)
    b=B();al=h('c9ced3');dk=h('2a2f38')
    for d in(-1,1):
        b.tube([at(i,0,d) for i in range(0,NI+1,3)],.035,al,8)
        for i in range(6,NI,6):b.tube([at(i,j,d)+Vector((0,0,.012)) for j in range(NJ+1)],.011,al,5)
        b.tube([(.35,d*.72,-1.55),(.25,0,.1)],.026,al,8);b.tube([(.35,d*.72,-1.55),at(24,1,d)],.006,dk,4);b.tube([(.15,0,1.05),at(24,1,d)],.006,dk,4);b.tube([(.15,0,1.05),at(33,5,d)],.005,dk,4);b.tube([(.3,0,.08),at(18,2,d)-Vector((0,0,.06)),at(27,1,d)],.03,al,8);b.ball((.35,d*.72,-1.55),(.06,.06,.06),dk,8,6);b.tube([(.35,d*.72,-1.55),(1.72,0,.1)],.005,dk,4);b.tube([(.35,d*.72,-1.55),(-1.0,0,.12)],.005,dk,4)
    b.tube([(1.8,0,.1),(-1.35,0,.13)],.034,al);b.tube([(.15,0,.1),(.15,0,1.06)],.02,al);b.tube([(.35,-.72,-1.55),(.35,.72,-1.55)],.028,dk,10);b.tube([(.15,0,1.05),(-1.3,0,.14)],.005,dk,4);b.tube([(.15,0,1.05),(1.75,0,.12)],.005,dk,4);b.done('frame',False)
# ── 사람: 곧게 서서 +x 를 본다. 마디마다 따로, 마디의 축이 원점
def man():
    red=h('d8352a');rd=h('a82018');yl=h('ffc23a');dk=h('2b3344');sk=h('f0c19c');wh=h('fbf3e2')
    b=B();prof=[(.0,-.14),(.2,-.13),(.235,-.05),(.215,.1),(.19,.25),(.2,.4),(.17,.5),(.085,.56),(.0,.57)];n=22;V=[Vector((math.cos(i/n*TAU)*r*.84,math.sin(i/n*TAU)*r*(1+.03*math.sin(i*3)),z)) for r,z in prof for i in range(n)];F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(prof)-1) for i in range(n)];b.add(V,F,red)
    b.tube([(math.cos(a)*.17*.9,math.sin(a)*.2,.12) for a in np.linspace(0,TAU,25)],.018,dk,6,cap=False)
    for z in(.02,.2,.34,.46):b.ball((.168 if z<.3 else .158,0,z),(.02,.024,.024),yl,10,6)
    b.box((-.2,0,.28),(.17,.27,.32),h('7c5a35'));b.box((-.24,0,.42),(.15,.28,.08),h('5f4327'));b.tube([(-.2,-.17,.14),(-.2,.17,.14)],.06,h('6f8f4f'),12)
    for s in(-1,1):b.tube([(.13,s*.11,.48),(.17,s*.12,.3),(.14,s*.13,.12),(-.1,s*.14,.1)],.016,h('5f4327'),6)
    b.done('torso',dist=.3)
    b=B();b.ball((0,0,.19),(.185,.18,.2),red,24,16,lambda u:1+.06*max(0,u.z)**3);b.ball((.045,0,.185),(.16,.145,.16),sk,24,16);b.tube([(.09+.0*a,math.cos(a)*.148,.19+math.sin(a)*.163) for a in np.linspace(0,TAU,29)],.021,rd,8,cap=False);b.ball((-.02,0,.4),(.045,.045,.06),rd,10,8)
    for s in(-1,1):b.ball((.168,s*.062,.225),(.034,.055,.05),h('20242e'),14,10);b.ball((.182,s*.062,.228),(.03,.043,.038),h('7fc4de'),14,10);b.ball((.175,s*.09,.125),(.02,.03,.02),h('f29a8a'),10,8)
    b.tube([(.08,-.15,.24),(.165,-.1,.232),(.19,0,.226),(.165,.1,.232),(.08,.15,.24)],.014,dk,6);b.ball((.205,0,.165),(.025,.025,.022),h('f0a98a'),10,8);b.done('head',dist=.2)
    b=B();b.ball((.187,0,.105),(.018,.042,.01),h('8c2f2a'),12,8);b.done('grin',False);b=B();b.ball((.19,0,.098),(.02,.036,.046),h('571915'),14,10);b.done('oh',False)
    b=B();b.tube([(0,0,.02),(0,0,-.1),(0,0,-.25)],[.066,.06,.054],red,12);b.ball((0,0,0),(.068,.068,.068),red,12,8);b.done('armU',False)
    b=B();b.tube([(0,0,.0),(0,0,-.12),(0,0,-.2)],[.055,.052,.06],red,12);b.tube([(0,0,-.19),(0,0,-.22)],.062,rd,12);b.ball((0,0,-.27),(.05,.055,.062),yl,14,10);b.ball((.035,0,-.25),(.03,.022,.035),yl,8,6);b.done('armL',dist=.15)
    b=B();b.tube([(0,0,.03),(0,0,-.15),(0,0,-.3)],[.095,.08,.068],dk,12);b.ball((0,0,-.3),(.068,.068,.068),dk,12,8);b.done('legU',False)
    b=B();b.tube([(0,0,0),(0,0,-.14)],[.066,.062],dk,12);b.tube([(0,0,-.1),(0,0,-.28)],[.08,.072],yl,14);b.tube([(0,0,-.1),(0,0,-.13)],.086,wh,14);b.ball((.045,0,-.31),(.135,.075,.062),yl,16,10);b.box((.045,0,-.365),(.25,.14,.03),h('5d3c22'));b.done('legL',dist=.15)
def animals():
    b=B();wl=h('f6efdf');bk=h('2c2724');b.ball((0,0,.62),(.52,.34,.34),lambda p:mixc(wl,h('d9cdb4'),R()*.7),22,14,lambda u:1+.1*nz(u*4,1,2)+.05*noise.cell(u*5));b.ball((.56,0,.82),(.2,.12,.13),bk,12,8);b.ball((.44,0,.94),(.16,.15,.11),wl,10,7,lambda u:1+.1*noise.cell(u*5))
    for s in(-1,1):
        b.ball((.48,s*.17,.86),(.05,.11,.035),bk,8,6);b.ball((.68,s*.08,.87),(.022,.02,.03),h('ffffff'),8,6)
        for x in(-.28,.28):b.tube([(x,s*.17,.4),(x,s*.17,0)],.045,bk,7)
    b.done('sheep',dist=.4)
    b=B();g=h('8d8073');b.ball((0,0,0),(.62,.2,.2),lambda p:mixc(g,h('efe8da'),max(0,-p.z*3)) if p.x>-.3 else h('efe8da'),16,10,lambda u:1-.2*max(0,-u.x));b.tube([(.5,0,.04),(.85,0,.12),(1.2,0,.14)],[.11,.065,.07],h('3a3430'),9);b.ball((1.27,0,.16),(.13,.085,.085),h('3a3430'),10,8);b.tube([(1.36,0,.15),(1.52,0,.12)],[.05,.02],h('e48a2c'),8);b.done('goose',False)
    b=B();NI=8
    V=[Vector((.28-.5*(i/NI)**1.6+(-.52+.28*i/NI)*j/2,1.25*i/NI,.03*math.sin(i/NI*3))) for i in range(NI+1) for j in range(3)];b.add(V,[(i*3+j,i*3+j+1,i*3+j+4,i*3+j+3) for i in range(NI) for j in range(2)],[mixc(g,h('2f2a28'),(.0 if j==0 else .55)+(.45 if i>5 else 0)) for i in range(NI) for j in range(2)]);b.done('gwing',False)
def props():
    b=B();st=h('e2bb5d')
    def hf(u):return 1
    b.tube([(-.75,0,.72),(.75,0,.72)],.72,st,26)
    for s in(-1,1):
        for k in range(1,7):b.tube([(s*.76,math.cos(a)*k*.11,.72+math.sin(a)*k*.11) for a in np.linspace(0,TAU,22)],.022,mixc(st,h('a87e2f'),k%2*.5),4,cap=False)
    for i in range(420):
        a=R()*TAU;x=U(-.74,.74);r=.72;p=Vector((x,math.cos(a)*r,.72+math.sin(a)*r));n=Vector((0,math.cos(a),math.sin(a)));t=Vector((U(-.3,.3),-math.sin(a),math.cos(a)))*.16;w=Vector((.012,0,0));b.add([p-t-w,p-t+w,p+t+w+n*.06,p+t-w+n*.06],[(0,1,2,3)],mixc(st,h('8d6a25'),R()*.8),[n]*4)
    b.done('hay',dist=.5)
    b=B();hull=h('f4efe4');V=[];F=[];n=13
    for i in range(n):
        t=i/(n-1);x=-3+6.4*t;w=1.15*math.sin(math.pi*min(1,.25+t*.75))**.7*(1 if t<.98 else .1);z=.9+.35*t*t
        for y,zz in((-w,z),(-w*.75,.1),(0,-.35),(w*.75,.1),(w,z)):V.append((x,y,zz))
    for i in range(n-1):
        for j in range(4):F.append((i*5+j,(i+1)*5+j,(i+1)*5+j+1,i*5+j+1))
    F.append((0,1,2,3,4));b.add(V,F,hull);b.add([V[i*5+k] for i in range(n) for k in(0,4)],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n-1)],h('b07a45'),smooth=False);b.tube([(0.4,0,.9),(.4,0,8.6)],.06,h('7a5636'),8);b.tube([(.4,0,1.9),(-2.8,0,2)],.05,h('7a5636'),8);b.box((-.9,0,1.3),(1.7,1.1,.6),hull)
    for pts,c in(([(.3,0,2.1),(-2.7,0,2.2),(.3,0,8.3)],h('fff8ea')),([(.6,0,2.0),(3.2,0,1.5),(.5,0,7.6)],h('e8432f'))):
        N=10;VV=[];FF=[]
        for i in range(N+1):
            for j in range(N+1-i):a=i/N;c2=j/N;p=Vector(pts[0])*(1-a-c2)+Vector(pts[1])*a+Vector(pts[2])*c2;p.y+=.55*math.sin(math.pi*a)*(1-c2);VV.append(p)
        ix=lambda i,j:sum(N+1-q for q in range(i))+j
        for i in range(N):
            for j in range(N-i):
                FF.append((ix(i,j),ix(i+1,j),ix(i,j+1)))
                if j<N-i-1:FF.append((ix(i+1,j),ix(i+1,j+1),ix(i,j+1)))
        b.add(VV,FF,c)
    b.done('boat',dist=1)
    b=B();b.ball((0,0,0),(1,1,.8),lambda p:mixc(h('8c857a'),h('c9c1b2'),.5+.8*nz(p,2)),22,14,lambda u:1+.28*nz(u,1.3,4)+.1*noise.cell(u*3));b.done('rock',dist=1)
    b=B()
    for i in range(6):a=i/6*TAU;b.tube([(math.cos(a)*.95,math.sin(a)*.95,.1),(math.cos(a+.3)*.1,math.sin(a+.3)*.1,1.15)],.13,mixc(h('5a3d28'),h('1b1411'),R()),8)
    for i in range(9):a=i/9*TAU;b.ball((math.cos(a)*1.25,math.sin(a)*1.25,.14),(.25,.21,.19),h('8f887c'),9,6,lambda u,i=i:1+.2*nz(u+Vector((i,0,0)),2))
    b.done('camp',dist=.5)
    b=B()
    for i in range(5):b.tube([(-2.6,-2+i,.1),(2.6,-2+i,.1)],.46,mixc(h('9a6f43'),h('6d4a2b'),R()),10)
    for x in(-1.7,1.7):b.box((x,0,.58),(.24,5,.12),h('c39a63'))
    b.done('raft',dist=.6)
    # 둘레의 산줄기: 안쪽 반지름 1, 바깥 1.5. 높이는 그 비율
    b=B();n=300;m=16;V=[]
    for j in range(m+1):
        t=j/m
        for i in range(n):
            a=i/n*TAU;u=Vector((math.cos(a),math.sin(a),0));r=1+.55*t;p=u*r;e=math.sin(math.pi*min(1,t*1.12))**1.1;rg=1-abs(nz(p*3.4+Vector((3,1,0)),1,1));big=.55+.9*max(0,nz(p*1.3+Vector((0,7,0)),1,2)+.35);q=e*big*(.07+.11*rg**2.2+.05*(1-abs(nz(p*9,1,4)))+.016*nz(p*24,1,3));V.append((p.x,p.y,q*1.15-.012))
    F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(m) for i in range(n)];C=[]
    for f in F:
        p=[Vector(V[k]) for k in f];nrm=(p[1]-p[0]).cross(p[3]-p[0]).normalized();z=sum(q.z for q in p)/4;sl=abs(nrm.z);c=mixc(h('6f7f6a'),h('8a8a8c'),min(1,max(0,(z-.03)/.05)));sn=max(0,min(1,(z-.085+.04*(sl-.6)+.02*nz(p[0]*14))/.03));C.append(mixc(c,h('fbfdff'),sn))
    b.add(V,F,C);b.done('range',False)
if MODE=='parts':
    w=bpy.data.worlds.new('w');S.world=w
    for LO in(1,0):
        for k in('oak','elm','cherry','poplar','fir','pine'):tree(k+('' if LO else '_lo'),k)
    house('house',h('f3e6cb'),h('b9512f'));house('house2',h('dfe7ea'),h('5a6b78'),5.2,4.2,2.6,2.4);barn();mill();glider();man();animals();props()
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
