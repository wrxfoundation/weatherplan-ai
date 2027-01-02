# 「해 지기 전에」의 3D 조각을 Blender 로 만든다: <bpy 가 있는 파이썬> tools/make-arcade-sunset3d.py <작업 폴더>
# 날개 셋과 구름 · 등대. 나무와 집은 「사뿐히」의 것을 그대로 쓴다. 바깥 모델이나 사진은 쓰지 않았다
import sys,pathlib,re
_o=sys.argv[1];_d=pathlib.Path(__file__).parent;_s=(_d/'make-arcade-roll.py').read_text();_h=_s[:_s.index("@item('cone'")];sys.argv=['x',_o];exec(_h.replace('__file__',repr(str(_d/'x.py'))))
Y=h('ffd23e');OR=h('f2622a');NV=h('20314f')
def wing(b,sd,span,f,top,bot,n=18,m=5,y0=0,thick=.11):
    # f(t) -> (앞선 x, 시위, 높이). 윗면과 아랫면을 따로 이어 얇은 날개를 만든다
    V=[];F=[];C=[]
    for side in(0,1):
        b0=len(V)
        for i in range(n+1):
            t=i/n;x0,c,z=f(t)
            for j in range(m+1):
                q=j/m;e=math.sin(math.pi*q**.62)*thick*(1-.75*t)*(c/1.75);V.append((x0-c*q,sd*(y0+t*span),z+(e*1.5 if side==0 else -e*.35)))
        for i in range(n):
            for j in range(m):
                a=b0+i*(m+1)+j;q=(a,a+1,a+m+2,a+m+1);up=(side==0)==(sd>0);F.append(q if not up else tuple(reversed(q)));C.append((top if side==0 else bot)((i+.5)/n,(j+.5)/m))
    b.add(V,F,C)
def loft(b,P,col,n=18):
    # P: [(x,z 가운데,너비,높이)]
    V=[];F=[]
    for x,z,w,hh in P:
        for i in range(n):a=i/n*TAU;V.append((x,math.cos(a)*w,z+math.sin(a)*hh))
    for j in range(len(P)-1):
        for i in range(n):F.append((j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n))
    F+=[tuple(range(n)),tuple(reversed([(len(P)-1)*n+i for i in range(n)]))]
    b.add(V,F,[col((V[f[0]][0]+V[f[2%len(f)]][0])/2,sum(V[k][2] for k in f)/len(f)) for f in F])
@item('glider',.5)
def _(b):
    w=h('fdfdfb');g=h('dfe6ee')
    loft(b,[(3.4,-.02,.03,.03),(3.25,0,.16,.15),(2.8,.02,.33,.33),(2.1,.05,.45,.46),(1.3,.07,.47,.52),(.5,.06,.42,.47),(-.4,.05,.3,.34),(-1.6,.06,.2,.23),(-3.2,.09,.14,.16),(-5.1,.13,.09,.12)],lambda x,z:OR if x>2.9 or -4.1<x<-3.6 else (w if z>-.12 else g))
    b.ball((1.55,0,.33),(1.05,.36,.36),h('5f9fd0'),20,10)
    for s in(-1,1):wing(b,s,8.6,lambda t:(.95-.3*t*t,1.72-1.12*t**1.15,.38+.22*t),lambda t,q:OR if t>.8 or q>.82 and .25<t<.7 else w,lambda t,q:OR if t>.8 else g,22)
    V=[(-4.1,0,.2),(-4.75,0,1.85),(-5.45,0,1.85),(-5.2,0,.12)];V=[(x,-.07,z) for x,y,z in V]+[(x,.07,z) for x,y,z in V];b.add(V,[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3)],OR,smooth=False)
    for s in(-1,1):wing(b,s,2.0,lambda t:(-4.72-.2*t,.72-.3*t,1.86+.06*t),lambda t,q:w if t<.72 else OR,lambda t,q:g,8,3,0,.06)
@item('albatross',.5)
def _(b):
    w=h('fffdf8');g=h('dfe3e8');bk=h('2c3440')
    loft(b,[(2.3,.34,.03,.03),(2.15,.36,.2,.2),(1.8,.38,.34,.33),(1.35,.3,.36,.36),(.8,.12,.5,.52),(0,.0,.64,.64),(-1,.0,.58,.56),(-2,.06,.36,.34),(-2.8,.12,.2,.14)],lambda x,z:w if x>-2.1 else g)
    b.tube([(2.15,0,.34),(2.75,0,.3),(3.15,0,.22),(3.2,0,.08)],[.15,.11,.08,.02],h('f4b184'),12)
    for s in(-1,1):b.ball((1.95,s*.27,.48),(.09,.05,.07),h('14171c'),10,8);wing(b,s,10.2,lambda t:(.75+.55*math.sin(math.pi*min(1,t*1.9))*.55-1.5*max(0,t-.4)**1.7,1.45-1.0*t**1.3,.34+.35*math.sin(t*math.pi*.55)),lambda t,q:w if t<.1 or q<.16 and t<.55 else mixc(bk,h('4a5666'),q),lambda t,q:bk if t>.9 or q>.88 or q<.06 else w,26)
    wing(b,1,.8,lambda t:(-2.3-.2*t,1.25-.5*t,.14),lambda t,q:g if q<.55 else bk,lambda t,q:w,5,3);wing(b,-1,.8,lambda t:(-2.3-.2*t,1.25-.5*t,.14),lambda t,q:g if q<.55 else bk,lambda t,q:w,5,3)
@item('swift',.5)
def _(b):
    c=h('2f4a86');d=h('203462');o=h('ffb35c')
    loft(b,[(2.4,.1,.03,.03),(2.2,.12,.22,.2),(1.7,.14,.42,.38),(1.0,.08,.52,.48),(0,.04,.48,.46),(-1.2,.06,.3,.3),(-2.4,.1,.12,.12)],lambda x,z:o if x>1.1 and z<.0 else (c if z>-.1 else h('5676b8')))
    b.tube([(2.3,0,.1),(2.62,0,.04)],[.1,.01],h('1a2030'),8)
    for s in(-1,1):
        b.ball((1.95,s*.3,.26),(.1,.05,.09),h('10131a'),10,8)
        wing(b,s,7.6,lambda t:(1.0+.75*math.sin(math.pi*min(1,t*1.5))*.6-3.9*max(0,t-.22)**1.55,1.5-1.28*t**1.1,.26+.3*t),lambda t,q:mixc(c,d,q) if t<.93 else o,lambda t,q:h('6b88c4') if q<.5 else c,24)
        V=[(-1.7,s*.05,.12),(-2.2,s*.34,.12),(-4.4,s*.95,.1),(-2.9,s*.2,.1)];V+=[(x,y,z-.06) for x,y,z in V];F=[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)];b.add(V,F if s<0 else [tuple(reversed(f)) for f in F],d,smooth=False)
@item('light',1.5)
def _(b):
    z=0
    for i in range(6):b.tube([(0,0,i*2.2),(0,0,i*2.2+2.2)],[2.1-.17*i,2.1-.17*(i+1)],h('e0362b') if i%2==0 else wh,20,cap=False)
    b.tube([(0,0,13.2),(0,0,13.5)],1.6,h('3d444f'),20);b.tube([(0,0,13.5),(0,0,15.3)],.85,h('fff0a8'),14);b.tube([(0,0,15.3),(0,0,16.8)],[1.25,.05],h('e0362b'),16);b.ball((0,0,-.4),(6.4,5.2,1.9),h('9a9186'),22,10,lambda u:1+.22*nz(u*2.3,1,3))
@item('stack',2)
def _(b):
    for x,y,r,H in((0,0,3.2,11),(4.4,1.2,1.9,6),(-3.9,.6,2.2,4.4)):b.ball((x,y,0),(r,r*.85,H),lambda p:h('7fa04f') if p.z>H*.86 else mixc(h('8d7a68'),h('c9ad8c'),min(1,p.z/10+.2)),22,16,lambda u:1+.2*nz(u*2.1+V3((x,1,2)),1,3)-.12*(1-abs(u.z)))
# 구름: 공을 모아 한 살로 녹인 뒤 몽글하게 부풀린다
def cloud(name,balls,vox,amp,fr,tris,flat=None):
    bpy.ops.object.select_all(action='DESELECT');b=B()
    for x,y,z,r,*k in balls:k=k[0] if k else .9;b.ball((x,y,z),(r,r,r*k),wh,20,14)
    o=b.done(name,False);ALL.remove(o);bpy.context.view_layer.objects.active=o;o.select_set(True)
    for a in list(o.data.color_attributes):o.data.color_attributes.remove(a)
    m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=vox;bpy.ops.object.modifier_apply(modifier='r');me=o.data;me.update()
    N=[v.normal.copy() for v in me.vertices]
    for v,n in zip(me.vertices,N):
        p=v.co*fr;q=1-abs(noise.noise(p))*2;q2=1-abs(noise.noise(p*2.3+V3((5,1,2))))*2;k=max(0,min(1,(v.co.z-(flat if flat is not None else -9))*3)) ;v.co+=n*amp*(q*.65+q2*.3)*k
        if flat is not None and v.co.z<flat:v.co.z=flat+(v.co.z-flat)*.18
    m=o.modifiers.new('s','SMOOTH');m.factor=.5;m.iterations=2;bpy.ops.object.modifier_apply(modifier='s')
    m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,tris/len(me.polygons)/2);bpy.ops.object.modifier_apply(modifier='d');me=o.data
    for p in me.polygons:p.use_smooth=True
    a=me.color_attributes.new('Col','FLOAT_COLOR','CORNER');zs=[v.co.z for v in me.vertices];z0,z1=min(zs),max(zs)
    for l in me.loops:
        v=me.vertices[l.vertex_index];q=(v.co.z-z0)/(z1-z0);a.data[l.index].color=(q,q,q,1)
    me.color_attributes.active_color=a;KEEP.append(o);print(name,len(me.polygons))
cloud('cu0',[(0,0,.1,.3),(.32,.04,.04,.22),(-.32,-.02,.05,.23),(.13,-.06,.27,.2),(-.14,.05,.28,.22),(.5,0,-.02,.13),(-.52,.02,-.02,.14),(0,.02,.42,.15),(.22,.14,.14,.2),(-.2,-.15,.12,.2)],.03,.05,7,2200,-.05)
cloud('cu1',[(-.1,0,.12,.28),(.25,0,.1,.24),(-.36,.03,.02,.18),(.46,.04,0,.16),(-.05,-.05,.36,.2),(.16,.05,.3,.17),(.0,.02,.54,.13),(.02,.16,.1,.24)],.03,.05,7,2200,-.05)
cloud('cu2',[(0,0,.03,.22),(.3,0,.05,.2),(-.3,.02,.03,.2),(.15,-.04,.16,.15),(-.16,.03,.18,.16),(.52,.03,-.01,.12),(-.52,0,0,.12),(0,.14,.05,.2)],.028,.04,8,1600,-.05)
cloud('cb',[(0,0,.1,.3),(.28,.05,.08,.24),(-.26,0,.08,.25),(0,0,.42,.27),(.12,.05,.62,.24),(-.1,-.03,.72,.24),(.02,0,.95,.25),(.04,.02,1.14,.24),(.3,.02,1.24,.2,.5),(-.26,0,1.24,.2,.5),(.58,.04,1.28,.17,.42),(-.5,.02,1.28,.15,.42),(.84,.05,1.3,.13,.36),(1.06,.05,1.31,.09,.34),(0,.18,.5,.24),(.05,.15,1.24,.28,.42)],.034,.055,6,4200,-.05)
@item('le',.3,False)
def _(b):
    for z,r,k in((0,1,.1),(.15,.8,.085),(.28,.55,.07)):b.ball((0,0,z),(r,r*.72,k),lambda p,z=z,k=k:(min(1,max(0,(p.z-z+k)/(2*k))),)*3,36,10,lambda u:1+.03*math.sin(math.atan2(u.y,u.x)*3+z*9))
exec(_s[_s.index("bpy.ops.object.select_all(action='DESELECT')\nfor o in KEEP"):])
