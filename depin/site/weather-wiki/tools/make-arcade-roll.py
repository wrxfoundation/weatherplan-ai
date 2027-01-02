# 「눈덩이가 커진다」에 붙는 것들을 Blender 로 만든다: <bpy 가 있는 파이썬> tools/make-arcade-roll.py <작업 폴더>
# 솔방울부터 달까지. 만드는 연장과 몇 조각은 make-arcade-glide3d.py 의 것을 그대로 쓴다. 바깥 모델이나 사진은 쓰지 않았다
import sys,pathlib
OUT=sys.argv[1];sys.argv=['x','-',OUT];src=(pathlib.Path(__file__).parent/'make-arcade-glide3d.py').read_text();exec(src[:src.index("if MODE=='parts':")])
S.world=bpy.data.worlds.new('w');wh=h('fbfdff');sn=h('f3f8fd');dk=h('2a2f38');KEEP=[]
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
        b=B();f(b);KEEP.append(b.done(name,ao,dist,k));return f
    return w
V3=Vector
@item('cone',.05)
def _(b):
    b.ball((0,0,.5),(.3,.3,.5),h('4a3020'),12,10)
    for i in range(70):
        t=i/70;a=i*2.4;z=.06+t*.9;r=.33*math.sin(math.pi*min(1,t*.86+.14))**.7;d=V3((math.cos(a),math.sin(a),0));e=V3((-d.y,d.x,0));p=d*r+V3((0,0,z));b.add([p-e*.09,p+e*.09,p+d*.14+V3((0,0,.07)),p-d*.05+V3((0,0,.1))],[(0,1,2),(0,2,3),(1,3,2)],mixc(h('7d5232'),h('b98a58'),R()))
@item('carrot',.1)
def _(b):
    b.tube([(-.8+1.5*t,0,.2) for t in(0,.15,.4,.7,.95,1)],[.03,.08,.14,.19,.2,.1],h('ef7a1f'),14)
    for i in range(9):b.tube([(-.6+i*.14,.0,.2),(-.57+i*.14,.0,.2)],.05+.155*((i+1)/10)**.6,h('c65d12'),14,cap=False)
    for i in range(7):a=i/7*TAU;b.tube([(.66,0,.2),(.9,math.cos(a)*.08,.2+math.sin(a)*.08),(1.15+R()*.15,math.cos(a)*.24,.2+math.sin(a)*.22)],[.03,.045,.01],mixc(h('3f8a35'),h('7fc24e'),R()),6)
@item('mitten',.2)
def _(b):
    c=h('d8352a');b.ball((.25,0,.3),(.55,.38,.24),c,18,12);b.ball((.1,.4,.3),(.3,.16,.16),c,12,8,M=Matrix.Rotation(.7,4,'Z'));b.tube([(-.2,0,.3),(-.75,0,.3)],[.3,.33],h('fbf1dd'),18)
    for i in range(18):a=i/18*TAU;b.tube([(-.28,math.cos(a)*.315,.3+math.sin(a)*.315),(-.72,math.cos(a)*.335,.3+math.sin(a)*.335)],.03,h('e9dcc0'),5)
    for x,y in((.3,0),(.15,.1),(.15,-.1),(.45,.1),(.45,-.1),(.3,.2),(.3,-.2)):b.ball((x,y,.3+.24*math.sqrt(max(0,1-((x-.25)/.55)**2-(y/.38)**2))),(.05,.05,.02),wh,8,5)
@item('hat',.3)
def _(b):
    c=h('1f6f9f');V=[];n=40;m=10
    for j in range(m+1):
        t=j/m*math.pi/2
        for i in range(n):a=i/n*TAU;r=.62*math.cos(t)*(1+.035*math.sin(a*20));V.append((r*math.cos(a),r*math.sin(a),.3+.72*math.sin(t)))
    b.add(V,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(m) for i in range(n)],[c if (j//2)%2 else wh for j in range(m) for i in range(n)]);b.tube([(0,0,.06),(0,0,.34)],[.66,.68],h('d8352a'),30)
    b.ball((0,0,1.12),(.24,.24,.22),wh,16,12,lambda u:1+.22*noise.cell(u*7))
@item('bucket',.4)
def _(b):
    c=h('3f9fb8');b.tube([(0,0,0),(0,0,1)],[.42,.58],c,26,cap=False);b.tube([(0,0,1),(0,0,.02)],[.55,.39],h('2b7690'),26);b.tube([(math.cos(a)*.59,math.sin(a)*.59,1) for a in np.linspace(0,TAU,33)],.035,wh,8,cap=False);b.tube([(math.cos(a)*.6,.12+.0*a,1+math.sin(a)*.5) for a in np.linspace(0,math.pi,17)],.022,h('c9ced3'),6);b.ball((0,0,.92),(.52,.52,.22),sn,18,8)
@item('shovel',.3)
def _(b):
    b.tube([(-1,0,.1),(.45,0,.16)],.045,h('c08a4e'),10);b.tube([(-1.0,-.16,.1),(-1.0,.16,.1)],.05,h('3a3f48'),10);N=8;V=[(.4+.7*i/N,(-.36+.72*j/N)*(1 if i<7 else .9),.1+.12*((j/N-.5)*2)**2+.06*(i/N)) for i in range(N+1) for j in range(N+1)];F=[(i*(N+1)+j,(i+1)*(N+1)+j,(i+1)*(N+1)+j+1,i*(N+1)+j+1) for i in range(N) for j in range(N)];b.add(V,F+[tuple(reversed(f)) for f in F],h('e0362b'))
def legs(b,pts,r,col,z=.4,foot=None):
    for x,y in pts:
        b.tube([(x,y,z),(x,y,.04)],r,col,8)
        if foot:b.ball((x+.03,y,.05),(r*1.5,r*1.2,.05),foot,8,6)
@item('cat',.25)
def _(b):
    c=h('e8903a');lt=h('fbe6c8');st=h('b9621d');b.ball((0,0,.48),(.52,.25,.27),lambda p:st if math.sin(p.x*17)>.55 and p.z>.45 else c,22,12);b.ball((.55,0,.78),(.27,.27,.24),lambda p:lt if p.x>.7 and p.z<.76 else st if p.z>.88 and abs(math.sin(p.y*22))>.8 else c,18,12)
    for s in(-1,1):b.tube([(.5,s*.17,.93),(.49,s*.2,1.16)],[.1,.005],c,6);b.ball((.79,s*.1,.83),(.03,.045,.055),h('1d2b22'),8,6);b.ball((.815,s*.09,.85),(.012,.015,.018),wh,6,4)
    b.ball((.82,0,.76),(.025,.035,.025),h('e66a6a'),8,6);legs(b,[(.33,.13),(.33,-.13),(-.33,.13),(-.33,-.13)],.07,c,.4,lt);b.tube([(-.48,0,.55),(-.72,0,.72),(-.78,0,.98),(-.68,0,1.2)],[.07,.065,.06,.045],c,8)
@item('penguin',.3)
def _(b):
    k=h('27313f');y=h('f5a524');b.ball((0,0,.68),(.4,.42,.6),lambda p:wh if p.x>.16 and p.z<1.05 else k,24,18);b.ball((.03,0,1.34),(.3,.3,.29),lambda p:wh if p.x>.16 and abs(p.y)>.05 and p.z<1.45 else k,22,14);b.tube([(.28,0,1.32),(.52,0,1.27)],[.08,.01],y,8)
    for s in(-1,1):b.ball((.27,s*.12,1.41),(.035,.035,.045),h('10141b'),8,6);b.ball((0,s*.46,.72),(.13,.07,.4),k,10,10,M=Matrix.Rotation(-s*.35,4,'X'));b.ball((.14,s*.17,.06),(.22,.13,.06),y,10,6)
    b.tube([(math.cos(a)*.31,math.sin(a)*.32,1.12) for a in np.linspace(0,TAU,25)],.07,h('d8352a'),8,cap=False);b.ball((.28,.2,.95),(.05,.09,.2),h('d8352a'),8,8)
@item('sled',.4)
def _(b):
    w=h('c98a4a')
    for i in range(4):b.box((0,-.33+i*.22,.34),(1.9,.17,.06),mixc(w,h('9a6230'),R()))
    for x in(-.6,0,.6):b.box((x,0,.28),(.1,.86,.07),h('8a5527'))
    for s in(-1,1):b.tube([(-1,s*.36,.06),(.7,s*.36,.05),(1.05,s*.36,.16),(1.15,s*.36,.36),(1.0,s*.36,.46)],.045,h('d8352a'),8);[b.tube([(x,s*.36,.06),(x,s*.33,.3)],.03,h('8a5527'),6) for x in(-.6,0,.6)]
    b.tube([(1.0,-.36,.44),(1.5,0,.3),(1.0,.36,.44)],.02,h('f0d9a8'),5)
@item('snowman',.5)
def _(b):
    f=lambda u:1+.05*nz(u*2.3,1,3);b.ball((0,0,.5),(.6,.6,.55),sn,24,16,f);b.ball((0,0,1.25),(.45,.45,.42),sn,22,14,f);b.ball((0,0,1.85),(.33,.33,.31),sn,20,14,f);b.tube([(.3,0,1.84),(.72,0,1.8)],[.07,.01],h('ef7a1f'),9)
    for s in(-1,1):b.ball((.28,s*.12,1.95),(.035,.04,.04),dk,8,6);b.tube([(0,s*.4,1.35),(.1,s*.8,1.6),(.05,s*1.0,1.85)],[.035,.03,.015],h('5a3d28'),6);b.tube([(.1,s*.8,1.6),(.2,s*.95,1.6)],.015,h('5a3d28'),5)
    for z in(1.1,1.3,1.48):b.ball((.43 if z<1.4 else .36,0,z),(.04,.045,.045),dk,8,6)
    b.tube([(math.cos(a)*.33,math.sin(a)*.33,1.6) for a in np.linspace(0,TAU,25)],.085,h('2f8a5a'),9,cap=False);b.tube([(.25,.25,1.55),(.34,.33,1.15)],[.08,.09],h('2f8a5a'),8);b.tube([(0,0,2.1),(0,0,2.13)],.42,dk,20);b.tube([(0,0,2.1),(0,0,2.55)],[.27,.29],dk,20);b.tube([(0,0,2.14),(0,0,2.22)],.285,h('d8352a'),20)
def skier():
    n0=len(ALL);man();b=B()
    for s in(-1,1):b.box((.1,s*.13,.02),(1.9,.11,.03),h('2f9fd0'));b.tube([(1.0,s*.13,.02),(1.2,s*.13,.1)],.045,h('2f9fd0'),6);b.tube([(.35,s*.42,.0),(.25,s*.36,.95)],.014,h('d9dde2'),6);b.tube([(.35,s*.42,.1),(.35,s*.42,.11)],.06,dk,8)
    b.done('ski',False)
    P={'torso':(0,0,.9),'head':(0,0,1.45),'grin':(0,0,1.45)}
    M={o.name.split('.')[0]:o for o in ALL[n0:]}
    for o in ALL[n0:]:
        n=o.name.split('.')[0]
        if n in P:o.location=P[n]
    def dup(n,loc,rot):
        o=M[n];q=o.copy();q.data=o.data.copy();S.collection.objects.link(q);q.location=loc;q.rotation_euler=rot;ALL.append(q);return q
    for s in(-1,1):[dup('armU',(0,s*.22,1.33),(0,-.5,0)),dup('armL',(.12,s*.24,1.11),(0,-1.3,0)),dup('legU',(0,s*.1,.82),(0,-.45,0)),dup('legL',(.13,s*.11,.54),(0,.25,0))]
    for n in('armU','armL','legU','legL','oh'):
        o=M[n];ALL.remove(o);bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in ALL[n0:]:
        if 1:o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
keep(skier,'skier')
n0=len(ALL);animals()
for o in ALL[n0:]:
    if o.name.startswith('sheep'):KEEP.append(o)
@item('deer',.5)
def _(b):
    c=h('8f6138');lt=h('ead6b4');b.ball((0,0,1.15),(.75,.3,.34),lambda p:lt if p.z<.98 else c,20,12);b.tube([(.55,0,1.3),(.85,0,1.75)],[.2,.13],c,10);b.ball((1.0,0,1.9),(.3,.15,.16),c,14,10);b.ball((1.29,0,1.86),(.07,.07,.07),h('e5352a'),10,8);b.ball((-.74,0,1.3),(.12,.08,.14),lt,8,6);b.tube([(math.cos(a)*.2+.66,math.sin(a)*.21,1.5-math.cos(a)*.08) for a in np.linspace(0,TAU,21)],.05,h('d8352a'),7,cap=False)
    legs(b,[(.5,.16),(.5,-.16),(-.5,.16),(-.5,-.16)],.065,c,1.0,dk)
    for s in(-1,1):
        b.ball((1.05,s*.13,1.97),(.03,.025,.035),h('171310'),8,6);b.ball((.86,s*.2,2.0),(.05,.12,.05),c,8,6);b.tube([(.9,s*.08,2.03),(.8,s*.3,2.4),(.95,s*.5,2.75)],[.035,.03,.012],lt,6);b.tube([(.83,s*.22,2.27),(1.1,s*.28,2.5)],[.025,.01],lt,5);b.tube([(.83,s*.36,2.5),(.6,s*.45,2.75)],[.025,.01],lt,5)
@item('bench',.5)
def _(b):
    for i in range(4):b.box((-.25+i*.17,0,.5),(.14,2,.06),h('b5743c'))
    for i in range(3):b.box((-.38-.03*i,0,.72+i*.18),(.05,2,.14),h('b5743c'))
    for s in(-1,1):b.box((0,s*.8,.25),(.6,.08,.5),h('3d444f'));b.box((-.38,s*.8,.75),(.06,.08,.7),h('3d444f'))
    b.box((0,0,.57),(.66,2.0,.09),sn);b.box((-.43,0,1.2),(.12,2.0,.08),sn)
@item('fence',.5)
def _(b):
    for i in range(7):y=-1.8+i*.6;b.box((0,y,.55),(.09,.3,1.1),mixc(h('f2ece0'),h('d5cab4'),R()));b.add([(.05,y-.15,1.1),(.05,y+.15,1.1),(.05,y,1.3),(-.05,y-.15,1.1),(-.05,y+.15,1.1),(-.05,y,1.3)],[(0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2)],h('f2ece0'),smooth=False);b.ball((0,y,1.25),(.1,.14,.08),sn,8,6)
    for z in(.35,.8):b.box((-.08,0,z),(.06,4.1,.14),h('d5cab4'))
@item('igloo',.8)
def _(b):
    n=18;m=7
    for j in range(m):
        t0=j/m*math.pi/2;t1=(j+.94)/m*math.pi/2;q=max(4,int(n*math.cos(t0)))
        for i in range(q):
            a0=(i+(j%2)*.5)/q*TAU;a1=a0+TAU/q*.95;V=[];K=3
            for r in(1.5,1.32):
                for t in(t0,t1):
                    for k in range(K+1):a=a0+(a1-a0)*k/K;V.append((r*math.cos(t)*math.cos(a),r*math.cos(t)*math.sin(a),r*math.sin(t)))
            F=[(k,k+1,K+1+k+1,K+1+k) for k in range(K)]+[(0,K+1,3*(K+1),2*(K+1)),(K,2*(K+1)+K,3*(K+1)+K,2*K+1)]+[(K+1+k,K+1+k+1,3*(K+1)+k+1,3*(K+1)+k) for k in range(K)]+[(2*(K+1)+k+1,2*(K+1)+k,k,k+1) for k in range(K)];b.add(V,F,mixc(h('e6f1fb'),h('c3dcf2'),R()),smooth=False)
    b.ball((0,0,0),(1.33,1.33,1.33),h('9cc2e4'),20,12);b.tube([(1.1,0,.35),(2.1,0,.35)],[.68,.62],h('d9e9f7'),18,cap=False);b.ball((1.95,0,.33),(.06,.5,.5),h('1f3550'),16,10)
n0=len(ALL)
pass
for o in ALL[n0:]:KEEP.append(o)
@item('snowfir',.8)
def _(b):
    b.tube([(0,0,-.2),(0,0,3)],[.35,.2],h('6b5340'),9)
    for j in range(5):
        z=1.1+j*1.35;r=2.3*(1-j/5.6);n=26;g=mixc(h('1f5a3c'),h('3f7d4e'),j/5)
        for top in(0,1):
            V=[(0,0,z+1.95+(.06 if top else 0))];
            for i in range(n):a=i/n*TAU+j;q=r*(1 if i%2 else .78)*(.86 if top else 1);V.append((q*math.cos(a),q*math.sin(a),z-(.12 if i%2 else -.05)+(.42 if top else 0)))
            b.add(V,[(0,1+i,1+(i+1)%n) for i in range(n)],sn if top else g)
        b.add([(0,0,z+.35)]+[(r*(1 if i%2 else .78)*math.cos(i/n*TAU+j),r*(1 if i%2 else .78)*math.sin(i/n*TAU+j),z-(.12 if i%2 else -.05)) for i in range(n)],[(0,1+(i+1)%n,1+i) for i in range(n)],tuple(x*.5 for x in g))
def carbody(b,c,L=2.2,w=1.0):
    P=[(-L,.35),(-L,.85),(-L*.9,1.0),(-L*.62,1.06),(-L*.42,1.62),(L*.2,1.62),(L*.45,1.05),(L*.95,.92),(L,.7),(L,.35)];n=len(P)
    V=[(x,s*w*(1 if z<1.2 else .84),z) for s in(-1,1) for x,z in P];b.add(V,[tuple(range(n)),tuple(reversed(range(n,2*n)))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],c,smooth=False);gl=h('9fd0e6')
    for s in(-1,1):b.add([(-L*.56,s*w*.945,1.1),(L*.37,s*w*.945,1.1),(L*.18,s*w*.86,1.56),(-L*.4,s*w*.86,1.56)],[(0,1,2,3) if s<0 else (3,2,1,0)],gl,smooth=False);b.box((-.1,s*w*.93,1.33),(.08,.06,.5),c)
    b.add([(L*.46,-w*.8,1.1),(L*.46,w*.8,1.1),(L*.23,w*.74,1.58),(L*.23,-w*.74,1.58)],[(0,1,2,3)],gl,smooth=False);b.add([(-L*.62,w*.8,1.12),(-L*.62,-w*.8,1.12),(-L*.44,-w*.74,1.58),(-L*.44,w*.74,1.58)],[(0,1,2,3)],gl,smooth=False)
    for x in(-L*.6,L*.6):
        for s in(-1,1):b.tube([(x,s*(w-.16),.36),(x,s*(w+.06),.36)],.36,dk,18);b.tube([(x,s*(w+.06),.36),(x,s*(w+.08),.36)],.19,h('d5dae0'),14)
    for s in(-1,1):b.ball((L*1.0,s*w*.66,.72),(.05,.16,.12),h('fff2b8'),10,6);b.ball((-L*1.0,s*w*.7,.74),(.05,.14,.1),h('e5352a'),10,6)
    b.box((L*1.0,0,.45),(.12,w*1.9,.16),h('cfd5da'));b.box((-L*1.0,0,.45),(.12,w*1.9,.16),h('cfd5da'))
@item('car',.6)
def _(b):carbody(b,h('f2b632'));b.box((-.25,0,1.7),(1.2,1.5,.12),sn);b.box((.2,0,1.82),(.06,1.7,.05),h('8a5527'));b.tube([(-1.2,.3,1.85),(.9,.3,1.85)],.05,h('d8352a'),7);b.tube([(-1.2,-.3,1.85),(.9,-.3,1.85)],.05,h('d8352a'),7)
@item('plow',.8)
def _(b):
    c=h('f08a24');b.box((-.8,0,1.5),(3.4,1.9,1.5),c);b.box((1.5,0,1.5),(1.3,2.0,2.0),c);b.box((1.75,0,2.05),(.9,2.04,.7),h('9fd0e6'));b.box((1.5,0,2.55),(1.4,2.05,.12),sn);b.ball((-.8,0,2.2),(1.6,.9,.45),sn,16,8);b.tube([(1.5,0,2.6),(1.5,0,2.85)],.13,h('ffcf3f'),10)
    for x in(-1.9,-.6,1.5):
        for s in(-1,1):b.tube([(x,s*.75,.5),(x,s*1.05,.5)],.5,dk,18);b.tube([(x,s*1.05,.5),(x,s*1.08,.5)],.24,h('c9ced3'),12)
    N=8;V=[(2.5+.5*math.sin(j/N*math.pi)*-1+.4*(j/N),-1.7+3.4*i/N,.1+1.3*j/N) for i in range(N+1) for j in range(N+1)];F=[(i*(N+1)+j,(i+1)*(N+1)+j,(i+1)*(N+1)+j+1,i*(N+1)+j+1) for i in range(N) for j in range(N)];b.add(V,F+[tuple(reversed(f)) for f in F],h('3d7fb8'))
def cabin():
    house('cab',h('a8714a'),h('5c3d2b'),6,4.6,2.7,2.3);b=B()
    for s in(-1,1):
        a=math.atan2(2.3,2.3);L=math.hypot(2.65,2.65);V=[]
        b.box((0,s*1.32,3.75),(6.8,L*1.0,.34),sn,(-s*a,0,0))
    for i in range(6):b.ball((-3+i*1.2,0,5.05),(.8,.5,.3),sn,10,6)
    b.ball((1.7,.7,6.1),(.42,.42,.16),sn,10,6);b.done('cabs',dist=.8)
keep(cabin,'cabin')
@item('bus',1)
def _(b):
    c=h('e0362b');b.box((0,0,1.75),(9,2.5,2.5),c);b.box((0,0,3.05),(8.8,2.4,.2),sn);b.box((0,0,1.15),(9.04,2.54,.18),wh)
    for s in(-1,1):
        for i in range(7):b.box((-3.7+i*1.15,s*1.26,2.2),(.95,.05,.95),h('a8d6ea'))
        for x in(-2.9,2.9):b.tube([(x,s*.95,.5),(x,s*1.3,.5)],.52,dk,18);b.tube([(x,s*1.3,.5),(x,s*1.33,.5)],.26,h('c9ced3'),12)
        b.ball((4.52,s*.9,1.0),(.05,.2,.16),h('fff2b8'),10,6)
    b.box((4.51,0,2.15),(.05,2.2,1.2),h('a8d6ea'))
def millx():
    mill();o=ALL[-1];o.location=(2.5,0,8.85);o.rotation_euler=(.4,0,0);bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    q=bpy.data.meshes.new('cap');b=B();b.ball((0,0,9.5),(1.9,1.9,.9),sn,16,8);b.done('cap',False)
keep(millx,'mill')
@item('church',2)
def _(b):
    w=h('f6efe2');r=h('3f5f7d');b.box((-1,0,2.5),(9,5,5),w);V=[(-5.7,-2.9,4.9),(3.6,-2.9,4.9),(3.6,2.9,4.9),(-5.7,2.9,4.9),(-5.7,0,8.6),(3.6,0,8.6)];b.add(V,[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4)],r,smooth=False);b.box((-1,-1.5,6.95),(9.5,3.6,.3),sn,(math.atan2(3.7,2.9),0,0));b.box((-1,1.5,6.95),(9.5,3.6,.3),sn,(-math.atan2(3.7,2.9),0,0))
    b.box((4.6,0,4.5),(3,3,9),w);P=[(3.0,-1.7,9),(6.3,-1.7,9),(6.3,1.7,9),(3.0,1.7,9),(4.6,0,15)];b.add(P,[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],r,smooth=False);b.ball((4.6,0,15.2),(.25,.25,.25),h('ffcf3f'),10,8)
    for s in(-1,1):
        b.tube([(4.6,s*1.5,7.4),(4.6,s*1.56,7.4)],.75,h('fffdf2'),20);b.tube([(4.6,s*1.56,7.4),(4.6,s*1.6,7.9)],.05,dk,5);b.tube([(4.6,s*1.56,7.4),(4.95,s*1.6,7.4)],.05,dk,5)
        for i in range(4):b.box((-4.2+i*2,s*2.52,2.8),(.8,.08,2.1),h('f2b64a'));b.tube([(-4.2+i*2,s*2.5,3.85),(-4.2+i*2,s*2.56,3.85)],.4,h('f2b64a'),14)
    b.box((6.12,0,1.3),(.08,1.5,2.6),h('8a4f2f'))
@item('whale',1.5)
def _(b):
    c=h('3f6f9f');def_=lambda u:1
    b.ball((0,0,1.9),(5,1.9,1.9),lambda p:h('e6eff5') if p.z<1.15 and p.x>-2 else c,36,20,lambda u:1-.35*max(0,-u.x)**2)
    b.tube([(-3.2,0,1.9),(-5.2,0,2.7),(-6.2,0,3.9)],[.95,.45,.2],c,12)
    for s in(-1,1):
        b.ball((-6.5,s*.9,4.3),(.55,1.1,.16),c,12,8,M=Matrix.Rotation(s*.5,4,'Z'));b.ball((1.4,s*2.1,1.0),(.6,1.2,.14),c,12,8,M=Matrix.Rotation(-s*.5,4,'X')@Matrix.Rotation(-s*.4,4,'Z'));b.ball((3.4,s*1.42,2.0),(.14,.1,.16),h('10141b'),8,6);b.ball((3.47,s*1.5,2.06),(.05,.04,.05),wh,6,4)
    for i in range(7):a=i/7*TAU;b.tube([(1.5,0,3.7),(1.5+math.cos(a)*.5,math.sin(a)*.5,4.8),(1.5+math.cos(a)*1.2,math.sin(a)*1.2,4.7)],[.14,.12,.05],h('cfe9f7'),7)
@item('light',1.5)
def _(b):
    z=0
    for i in range(6):b.tube([(0,0,i*2.2),(0,0,i*2.2+2.2)],[2.1-.17*i,2.1-.17*(i+1)],h('e0362b') if i%2==0 else wh,22,cap=False)
    b.tube([(0,0,13.2),(0,0,13.5)],1.6,h('3d444f'),22);b.tube([(0,0,13.5),(0,0,15.3)],.85,h('fff0a8'),16);b.tube([(0,0,15.3),(0,0,16.8)],[1.25,.05],h('e0362b'),18);b.ball((0,0,15.9),(1.2,1.2,.5),sn,14,8)
    for i in range(10):a=i/10*TAU;b.tube([(math.cos(a)*1.5,math.sin(a)*1.5,13.5),(math.cos(a)*1.5,math.sin(a)*1.5,14.3)],.05,wh,5)
    b.tube([(math.cos(a)*1.5,math.sin(a)*1.5,14.3) for a in np.linspace(0,TAU,25)],.06,wh,5,cap=False);b.box((2.0,0,1.2),(.3,1.1,2.3),h('5b4636'));b.ball((0,0,0),(3.4,3.4,.9),h('9aa3ab'),16,8,lambda u:1+.15*noise.cell(u*4))
n0=len(ALL);props()
for o in ALL[n0:]:
    if o.name.split('.')[0] in('boat','rock','range'):KEEP.append(o)
@item('wheel',1.5)
def _(b):
    c=h('f4f4f0');R0=8;z=9.6
    for y in(-.7,.7):
        b.tube([(math.cos(a)*R0,y,z+math.sin(a)*R0) for a in np.linspace(0,TAU,49)],.17,c,6,cap=False);b.tube([(math.cos(a)*R0*.55,y,z+math.sin(a)*R0*.55) for a in np.linspace(0,TAU,33)],.1,c,5,cap=False)
        for i in range(12):a=i/12*TAU;b.tube([(0,y,z),(math.cos(a)*R0,y,z+math.sin(a)*R0)],.07,c,5)
        for s in(-1,1):b.tube([(0,y*1.9,z),(s*4.2,y*2.6,0)],.24,h('3f7fb0'),8)
    b.tube([(0,-1.5,z),(0,1.5,z)],.5,h('e0362b'),14)
    for i in range(12):
        a=i/12*TAU;p=V3((math.cos(a)*R0,0,z+math.sin(a)*R0));q=[h('e8432f'),h('ffbf3d'),h('3fa0c8'),h('57b06a')][i%4];b.ball(p-V3((0,0,.95)),(.85,.75,.75),q,12,8);b.box(p-V3((0,0,.8)),(1.74,1.3,.4),h('dff1f8'))
@item('plane',1.5)
def _(b):
    w=h('f6f8fa');b.ball((0,0,2.6),(8.5,1.05,1.05),w,28,18,lambda u:1);b.ball((7.2,0,2.95),(.9,.7,.42),h('3d5f7d'),12,8)
    for s in(-1,1):
        V=[(1.8,s*.8,2.2),(-1.4,s*.8,2.2),(-3.6,s*8,3),(-2.2,s*8,3)];V+=[(x,y,z+.22) for x,y,z in V];F=[(0,1,2,3),(4,7,6,5),(0,3,7,4),(1,5,6,2),(3,2,6,7)];b.add(V,F if s<0 else [tuple(reversed(f)) for f in F],h('dbe2e8'),smooth=False);b.tube([(.9,s*3.2,1.75),(-1.1,s*3.2,1.75)],[.5,.38],h('3f7fb0'),14)
        V=[(-6.2,s*.3,3),(-7.6,s*.3,3),(-8.7,s*3,3.3),(-8,s*3,3.3)];V+=[(x,y,z+.14) for x,y,z in V];b.add(V,F if s<0 else [tuple(reversed(f)) for f in F],h('e0362b'),smooth=False)
        for i in range(14):b.box((4.8-i*.75,s*1.0,2.95),(.3,.1,.34),h('3d5f7d'))
    V=[(-5.6,-.1,3.4),(-7.6,-.1,3.2),(-9,-.1,6.4),(-7.9,-.1,6.4)];V+=[(x,.1,z) for x,y,z in V];b.add(V,[(0,1,2,3),(4,7,6,5),(0,3,7,4),(1,5,6,2),(3,2,6,7)],h('e0362b'),smooth=False)
@item('castle',3)
def _(b):
    w=h('e9e4dc');r=h('4a6fa5')
    def tower(x,y,rr,H,rc=r):
        b.tube([(x,y,0),(x,y,H)],[rr*1.05,rr],w,18);b.tube([(x,y,H),(x,y,H+.7)],[rr*1.2,rr*1.2],w,18);b.tube([(x,y,H+.7),(x,y,H+rr*3.6)],[rr*1.3,.04],rc,18);b.ball((x,y,H+1.0),(rr*1.3,rr*1.3,.5),sn,16,6)
        for i in range(5):a=i/5*TAU+1;b.box((x+math.cos(a)*rr*1.02,y+math.sin(a)*rr*1.02,H*.7),(.2,.45,1.1),h('33475c'),(0,0,a))
    b.box((0,0,3),(11,9,6),w)
    for x,y in((-5.5,-4.5),(5.5,-4.5),(5.5,4.5),(-5.5,4.5)):tower(x,y,1.5,8.5)
    b.box((-1,0,7.5),(6,5,5),w);tower(-1,0,2,14.5);tower(2.2,1.6,1.1,12,h('e0715a'));tower(-3.6,-1.6,1.1,11,h('e0715a'));b.box((5.55,0,1.8),(.2,2.6,3.6),h('7a4f33'))
    for i in range(12):b.box((5.5,-4+i*.74,6.3),(.5,.4,.6),w);b.box((-5+i*.9,-4.5,6.3),(.45,.5,.6),w);b.box((-5+i*.9,4.5,6.3),(.45,.5,.6),w)
    b.ball((0,0,6.05),(5.2,4.2,.35),sn,16,6)
@item('berg',3)
def _(b):
    b.ball((0,0,2),(5,4,5.6),lambda p:mixc(h('9fd2ee'),h('fbfeff'),min(1,max(0,(p.z+.6)/4))),18,13,lambda u:(1+.5*nz(u,1.1,2)+.22*noise.cell(u*2.3))*(1 if u.z>-.3 else .6))
    b.sm=[False]*len(b.sm)
@item('mount',.5,False)
def _(b):
    n=60;m=22;V=[]
    for j in range(m+1):
        t=j/m
        for i in range(n):
            a=i/n*TAU;u=V3((math.cos(a),math.sin(a),0));rg=1-abs(nz(u*1.6+V3((0,0,t*.7)),1.2,3));r=(1-t)**.86*(1+.34*(rg-.6)*(1-t*.5));V.append((u.x*r,u.y*r,1.25*t**1.06+.05*nz(u*4+V3((0,0,t*5)),1,3)*(1-t)))
    def cf(f):
        p=[V3(V[k]) for k in f];q=(p[1]-p[0]).cross(p[3]-p[0]);q=q.normalized() if q.length>0 else V3((0,0,1));z=p[0].z;k=min(1,max(0,(z-.42+.5*(abs(q.z)-.55)+.1*nz(p[0]*7))/.12));return mixc(mixc(h('5f6d78'),h('8b8f94'),R()),h('fbfdff'),k)
    F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(m) for i in range(n)];b.add(V,F,[cf(f) for f in F])
@item('volcano',.5,False)
def _(b):
    n=56;m=18;V=[]
    for j in range(m+1):
        t=j/m
        for i in range(n):a=i/n*TAU;u=V3((math.cos(a),math.sin(a),0));r=(1-t)**1.25*.86+.2;r*=1+.1*nz(u*2.4+V3((0,0,t)),1,3);V.append((u.x*r,u.y*r,.95*t))
    F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(m) for i in range(n)];b.add(V,F,[h('ff7a2a') if (f[0]//n)>7 and noise.cell(V3((f[0]%n*.27,0,0)))>.55 else mixc(h('4a3a38'),h('7a5f55'),R()) for f in F]);b.ball((0,0,.93),(.2,.2,.05),h('ffc23a'),20,6)
    for i in range(9):b.ball((U(-.12,.12),U(-.12,.12),1.08+i*.09),(.1+.022*i,)*3,mixc(h('ff9a4a'),h('e9e4e2'),min(1,i/4)),12,8,lambda u:1+.15*nz(u*2,1,2))
@item('cloud',.5)
def _(b):
    for x,y,z,r in((0,0,.3,.55),(.6,.1,.2,.42),(-.6,0,.22,.44),(.25,.3,.42,.4),(-.25,-.3,.44,.42),(1.0,0,.1,.26),(-1.0,.1,.1,.28),(0,.1,.66,.36)):b.ball((x,y,z),(r,r,r*.9),lambda p:mixc(h('b9cbe0'),wh,min(1,max(0,p.z*1.7+.2))),18,12,lambda u:1+.09*nz(u*2.5,1,3))
@item('island',1,True)
def _(b):
    b.ball((0,0,0),(2.2,2.2,.5),lambda p:h('f2dca6') if p.z<.3 else h('6fae4f'),28,12);b.ball((.3,.2,.45),(1.1,1.0,.6),h('5d9a45'),18,10,lambda u:1+.2*nz(u*2,1,2));b.ball((0,0,-.3),(2.9,2.9,.34),h('4fc3d6'),30,8)
    for i in range(7):
        a=i*2.4;x,y=math.cos(a)*1.3,math.sin(a)*1.3;b.tube([(x,y,.3),(x+.1,y,.9),(x+.25,y+.05,1.4)],[.07,.055,.045],h('8a6138'),7)
        for k in range(7):c=k/7*TAU;p=V3((x+.25,y+.05,1.42));d=V3((math.cos(c),math.sin(c),0));e=V3((-d.y,d.x,0));b.add([p,p+d*.3+e*.1+V3((0,0,.1)),p+d*.65-V3((0,0,.18)),p+d*.3-e*.1+V3((0,0,.1))],[(0,1,2,3),(3,2,1,0)],h('3f8f3f'))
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
        u=p.normalized();k=.5+.9*nz(u*1.6+V3((2,0,0)),1,4);return mixc(h('b9b39f'),h('f7efd6'),min(1,max(0,k+.1)))
    b.ball((0,0,1),(1,1,1),c,80,48,f)
@item('star',.3)
def _(b):
    V=[(0,.24,0),(0,-.24,0)]
    for i in range(10):a=i/10*TAU+math.pi/2;r=1 if i%2==0 else .46;V.append((math.cos(a)*r,0,math.sin(a)*r))
    b.add(V,[(0,2+(i+1)%10,2+i) for i in range(10)]+[(1,2+i,2+(i+1)%10) for i in range(10)],h('ffd23f'),smooth=False)
    for s in(-1,1):
        for x in(-.16,.16):b.ball((x,s*.2,.1),(.05,.04,.08),h('3a2a12'),8,6)
bpy.ops.object.select_all(action='DESELECT')
for o in KEEP:o.hide_render=False;o.select_set(True);o.data.name=o.name
bpy.context.view_layer.objects.active=KEEP[0]
bpy.ops.export_scene.gltf(filepath=OUT+'/parts.glb',export_format='GLB',use_selection=True,export_materials='NONE',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_texcoords=False,export_animations=False)
print({o.name:len(o.data.polygons) for o in KEEP})
