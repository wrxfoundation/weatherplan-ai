# 「뱃길」의 3D 조각을 Blender 로 만든다: <bpy 가 있는 파이썬> tools/make-arcade-sail.py <작업 폴더>
# 연장은 make-arcade-roll.py 의 앞부분과 몇 조각(양 · 고래 · 얼음산)을 그대로 쓴다. 바깥 모델이나 사진은 쓰지 않았다. 뱃머리는 +Y(게임에서는 앞쪽)
import sys,pathlib
_o=sys.argv[1];_s=(pathlib.Path(__file__).parent/'make-arcade-roll.py').read_text();_h=_s[:_s.index("@item('cone'")];sys.argv=['x',_o];exec(_h.replace('__file__',repr(str(pathlib.Path(__file__).parent/'x.py'))))
def take(n):
    i=_s.index("@item('%s'"%n);j=_s.find("\n@item(",i+5);return _s[i:j if j>0 else None]
n0=len(ALL);animals()
for o in ALL[n0:]:
    if o.name.startswith('sheep'):KEEP.append(o)
nv=h('1d4f73');nv2=h('173e5c');rd=h('c8402f');dk1=h('c98b4b');stl=h('8f9aa5');cr=h('f6efe0');yl=h('f2b632');or_=h('ef7a2b');blk=h('20242b');gl=h('27495f')
# ── 배. 선체는 높이마다 물선(waterline)을 그려 잇는다: 뱃머리는 물에서 날카롭고 갑판에서 넓게 벌어지고, 배 밑은 둥글게 말려 들어간다
# 길이 대 폭은 여섯쯤(실제 벌크선 · 유조선 사진에서 잰 비례). 칠(물선 아래 붉은 칠, 흰 띠, 녹물)은 게임의 셰이더가 배 자리 높이로 그린다
HB,ZD,ZK,LM,LB,LS=1.15,1.0,-.8,1.5,3.3,4.3 # 폭의 반, 갑판 높이, 배 밑, 짐칸 하나 · 뱃머리 · 뱃고물 길이
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
stem=lambda z:2.5+.5*max(0,z)**1.25-.16*max(0,-z)
ztop=lambda y:ZD+.44*ss(.72,1.15,y)+.2*max(0,(y-1.1)/2.2)**1.6 # 앞 갑판은 한 층 높고 끝이 들린다
def bhw(y,z):
    L=stem(z);s=min(1,max(0,y/L));k=ss(-.3,1.5,z);return HB*max(0,1-s**(2.0+1.5*k))**(1-.34*k)
def shw(y,z): # y 는 0 에서 -LS 로
    u=min(1,max(0,-y/LS));w=HB*(1-.1*ss(.45,1,u))*(1-.95*ss(.3,-.75,z)*u**1.5);e=LS+y;r=.42;return w-(r-math.sqrt(max(0,r*r-(r-e)**2)) if e<r else 0)
stop=lambda y:ZD+.13*ss(-2.75,-3.0,y)
ROW=[(ZK,0),(ZK,.72),(ZK+.03,.9),(ZK+.13,.985),(ZK+.3,1)]
def loft(b,Y,pos,c):
    """Y 열마다 pos(y) -> [(x,y,z)] (오른쪽 반). 두 쪽을 거울로 잇는다"""
    R_=[pos(y) for y in Y];n=len(R_[0]);V=[];F=[]
    for s in(1,-1):
        o=len(V);V+=[(s*x,y,z) for r in R_ for x,y,z in r]
        for j in range(len(R_)-1):
            for i in range(n-1):q=(o+j*n+i,o+j*n+i+1,o+(j+1)*n+i+1,o+(j+1)*n+i);F.append(q if s<0 else q[::-1])
    b.add(V,F,c)
wht=(1,1,1)
def sect(top):return [(z,f) for z,f in ROW]+[(-.4+(top+.4)*i/10,1) for i in range(11)]
def bsec(s): # 뱃머리의 단면 하나(s 0..1). 높이마다 끝나는 자리가 달라 비스듬한 선수재가 된다
    o=[];yt=s*3.3
    for _ in range(3):yt=s*stem(ztop(yt))
    for z,f in sect(ztop(yt)):y=s*stem(z);o.append((bhw(y,z)*f,y,z))
    return o
SB=[1-(1-i/26)**1.7 for i in range(27)]
def sst(y):return [(shw(y,z)*f,y,z) for z,f in sect(stop(y))]
SS=[-LS*(1-(1-i/20)**1.5) for i in range(21)]
@item('hmid',.9,k=.35)
def _(b):loft(b,[-LM/2,0,LM/2],lambda y:[(HB*f,y,z) for z,f in sect(ZD)],wht)
@item('hbow',.9,k=.35)
def _(b):
    loft(b,SB,bsec,wht);b.ball((0,2.35,-.5),(.25,.85,.24),wht,18,12)
@item('hstern',.9,k=.35)
def _(b):
    loft(b,list(reversed(SS)),sst,wht);P=sst(-LS);n=len(P);V=[(x,y,z) for x,y,z in P]+[(-x,y,z) for x,y,z in P];b.add(V,[(i,i+1,n+i+1,n+i) for i in range(n-1)],wht,smooth=False)
@item('plate',.9,k=.3)
def _(b): # 얼음 뱃머리: 물선을 두른 두꺼운 철판
    def q(s):return [(bhw(s*stem(z),z)+.035,s*(stem(z)+.03),z) for z in[-.45+.9*i/6 for i in range(7)]]
    loft(b,[.2+.8*(1-(1-i/20)**1.6) for i in range(21)],q,h('9aa7b2'))
    for s in(-1,1):
        for i in range(9):y=.9+.19*i;[b.ball((s*(bhw(y,z)+.045),y,z),(.022,.022,.022),h('d3dbe2'),6,4) for z in(.1,.34)]
# 모서리를 깎은 상자
def cb(b,c,d,col,e=.02,rot=(0,0,0)):
    M=Matrix.Translation(c)@Matrix.Rotation(rot[2],4,'Z')@Matrix.Rotation(rot[1],4,'Y')@Matrix.Rotation(rot[0],4,'X');H=[q/2 for q in d];e=min(e,min(H)*.9);V=[];ix={}
    for sx in(-1,1):
        for sy in(-1,1):
            for sz in(-1,1):
                s=(sx,sy,sz)
                for a in range(3):ix[s,a]=len(V);V.append(M@Vector([s[k]*(H[k]-(0 if k==a else e)) for k in range(3)]))
    F=[]
    def face(L):
        p=[V[i] for i in L];n=(p[1]-p[0]).cross(p[2]-p[0]);m=sum(p,Vector())/len(p)-M.translation;F.append(tuple(L if n.dot(m)>0 else L[::-1]))
    for a in range(3):
        u,v=[k for k in range(3) if k!=a]
        for s in(-1,1):
            L=[]
            for su,sv in((-1,-1),(1,-1),(1,1),(-1,1)):t=[0]*3;t[a]=s;t[u]=su;t[v]=sv;L.append(ix[tuple(t),a])
            face(L)
        for su in(-1,1):
            for sv in(-1,1):
                P=[]
                for s in(-1,1):t=[0]*3;t[a]=s;t[u]=su;t[v]=sv;P.append(tuple(t))
                face([ix[P[0],u],ix[P[1],u],ix[P[1],v],ix[P[0],v]])
    for sx in(-1,1):
        for sy in(-1,1):
            for sz in(-1,1):face([ix[(sx,sy,sz),a] for a in range(3)])
    b.add(V,F,col,smooth=False)
def beam(b,p,q,w,col): # 네모난 쇠기둥
    p,q=V3(p),V3(q);d=(q-p).normalized();x=(d.cross(V3((0,0,1))) if abs(d.z)<.95 else V3((1,0,0))).normalized();y=d.cross(x);V=[o+x*(sx*w/2)+y*(sy*w/2) for o in(p,q) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))];b.add(V,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(3,2,1,0),(4,5,6,7)],col,smooth=False)
DK=h('94493a');DK2=h('7d3c31');HC=h('86a09a');HC2=h('6c8782');CO=h('5d7570');WH=h('f4efe4');WG=h('dcd7ca');ST=h('a3adb5');DS=h('59646e');NV=h('1b3f63');OR=h('f07a24');YE=h('f0b62e');BK=h('1d2126');LB_=h('ff6a1a')
def rails(b,P,c=WH,hh=.17,r=.011,n=2):
    for i in range(len(P)-1):
        p,q=Vector(P[i]),Vector(P[i+1]);m=max(1,round((q-p).length/.24))
        for k in range(m+(i==len(P)-2)):a=p.lerp(q,k/m);b.tube([a,a+Vector((0,0,hh))],r,c,4,cap=False)
    for k in range(1,n+1):b.tube([(x,y,z+hh*k/n) for x,y,z in P],r*(1.25 if k==n else .9),c,4)
def bitts(b,x,y,z,a=0):
    d=(.07*math.cos(a),.07*math.sin(a));cb(b,(x,y,z+.015),(.3 if not a else .14,.14 if not a else .3,.03),DS,.008);[b.tube([(x+s*d[0],y+s*d[1],z),(x+s*d[0],y+s*d[1],z+.13)],[.035,.042],DS,9) for s in(-1,1)]
def winch(b,x,y,z):
    cb(b,(x,y,z+.02),(.5,.26,.04),DS,.01);b.tube([(x-.2,y,z+.14),(x+.2,y,z+.14)],.035,ST,8);b.tube([(x-.13,y,z+.14),(x+.06,y,z+.14)],.085,h('c8a86a'),12);[b.tube([(x+u,y,z+.14),(x+u+.02,y,z+.14)],.115,ST,14) for u in(-.16,.06)];cb(b,(x+.19,y,z+.12),(.13,.18,.18),HC2,.02)
def deck(b,Y,hw,z,c=DK,q=.045): # 선체 안쪽에 꼭 맞는 갑판
    V=[];n=len(Y)
    for y in Y:zz=z(y) if callable(z) else z;w=max(.01,hw(y,zz)-q);V+=[(-w,y,zz),(w,y,zz)]
    b.add(V,[(i*2,i*2+1,i*2+3,i*2+2) if Y[1]>Y[0] else (i*2+1,i*2,i*2+2,i*2+3) for i in range(n-1)],c,smooth=False)
@item('fmid',.35)
def _(b):
    b.add([(-HB,-LM/2,ZD-.02),(HB,-LM/2,ZD-.02),(HB,LM/2,ZD-.02),(-HB,LM/2,ZD-.02)],[(0,1,2,3)],DK,smooth=False)
    for s in(-1,1):
        cb(b,(s*(HB-.015),0,ZD),(.05,LM,.05),WG,.012);rails(b,[(s*(HB-.02),y,ZD+.02) for y in(-LM/2,0,LM/2)]);cb(b,(s*(HB-.2),0,ZD-.008),(.022,LM,.006),h('d9c9a0'),.002)
@item('fbow',.4)
def _(b):
    YB=1.12;deck(b,[0,.3,.6,.9,YB],bhw,ZD-.02);zf=lambda y:ztop(y)-.17;Y=[YB+(3.16-YB)*(1-(1-i/18)**1.5) for i in range(19)];deck(b,Y,bhw,zf,DK2)
    w=bhw(YB,1.2)-.04;z1=zf(YB);b.add([(-w,YB,ZD-.02),(w,YB,ZD-.02),(w,YB,z1),(-w,YB,z1)],[(0,1,2,3)],WH,smooth=False);[cb(b,(x,YB-.012,ZD+.1),(.15,.03,.22),DS,.01) for x in(-.5,.5)]
    rails(b,[(-w+.03,YB,z1),(0,YB,z1),(w-.03,YB,z1)],hh=.15)
    for s in(-1,1): # 뱃전 안쪽 벽과 윗날
        R_=[];YY=[.8+(3.34-.8)*(1-(1-i/24)**1.6) for i in range(25)]
        for y in YY:zt=ztop(y);y2=min(y,stem(zt)-.005);w0=bhw(y2,zt);wi=max(0,w0-.05);R_.append([(s*w0,y2,zt+.004),(s*(w0-.0),y2,zt+.022),(s*wi,y2-.02,zt+.022),(s*wi,y2-.03,min(zt-.01,zt-.2*ss(.8,1.1,y)))])
        V=[p for r in R_ for p in r];F=[(j*4+i,(j+1)*4+i,(j+1)*4+i+1,j*4+i+1) for j in range(len(R_)-1) for i in range(3)];F=[f if s>0 else f[::-1] for f in F];b.add(V,F,[WH,WH,WG]*(len(R_)-1),smooth=False)
        rails(b,[(s*(HB-.02),y,ZD+.02) for y in(0,.35,.68)])
    for s in(-1,1): # 닻과 닻줄 기계
        zz=zf(1.9);winch(b,s*.36,1.72,zf(1.72));b.tube([(s*.3,1.82,zz+.12),(s*.27,2.2,zz+.06),(s*.3,2.42,zf(2.42)+.03)],.022,BK,6);b.tube([(s*.3,2.42,zf(2.4)),(s*.3,2.42,zf(2.4)+.05)],[.07,.06],ST,10)
        y=2.2;z=1.02;x=bhw(y,z);nx=Vector((1,.42,-.35)).normalized();c=Vector((x,y,z));c.x-=.03;M=lambda q:Vector((s*q.x,q.y,q.z));b.ball(M(c),(.13,.13,.13),NV,14,10);b.ball(M(c+nx*.03),(.07,.11,.11),BK,10,8);b.tube([M(c+nx*.12+Vector((0,0,.05))),M(c+nx*.14+Vector((0,0,-.24)))],.026,DS,7);b.tube([M(c+nx*.14+Vector((-.05,-.14,-.13))),M(c+nx*.15+Vector((0,0,-.26))),M(c+nx*.14+Vector((.05,.14,-.13)))],[.012,.036,.012],DS,7)
        bitts(b,s*.62,2.05,zf(2.05));bitts(b,s*.3,2.72,zf(2.72));[b.tube([(s*.72,yy,zf(yy)),(s*.72,yy,zf(yy)+.17),(s*.72,yy+.05,zf(yy)+.2)],[.04,.04,.055],WH,8) for yy in(1.36,)]
    V=[(-.72,1.3,0),(0,1.54,0),(.72,1.3,0)];z0=zf(1.3);b.add([(x,y,z0) for x,y,_ in V]+[(x,y+.03,z0+.15) for x,y,_ in V],[(0,1,4,3),(1,2,5,4),(3,4,1,0),(4,5,2,1)],WH,smooth=False)
    y=2.25;z=zf(y);b.tube([(0,y,z),(0,y,z+1.25)],[.055,.03],WH,10);b.tube([(0,y-.24,z),(0,y,z+.7)],.018,WH,6);b.box((0,y,z+.82),(.34,.03,.03),WH);b.box((0,y,z+1.0),(.14,.12,.02),WG);b.ball((0,y,z+1.28),(.04,.04,.05),h('fff3bf'),9,7);cb(b,(0,y+.05,z+.74),(.09,.06,.09),DS,.01);b.tube([(0,3.1,zf(3.1)),(0,3.12,ztop(3.1)+.32)],.012,WH,5)
@item('fstern',.45)
def _(b):
    Y=[0,-.6,-1.2,-1.8,-2.4,-2.9,-3.3,-3.7,-4.0,-4.15,-4.25];deck(b,Y,shw,ZD-.02)
    for s in(-1,1):
        cb(b,(s*(HB-.025),-1.0,ZD),(.05,2.0,.05),WG,.012);rails(b,[(s*(shw(y,ZD)-.03),y,ZD+.02) for y in(0,-1,-2,-2.72)])
    P=[(shw(y,1.05),y) for y in[-2.78,-3.0,-3.3,-3.6,-3.88,-4.0,-4.1,-4.18,-4.24,-4.28,-4.3]];P=P+[(x,y) for x,y in[(P[-1][0]*.5,-4.3)]];P=P+[(-x,y) for x,y in P[::-1]];n=len(P);V=[]
    for x,y in P:
        t=stop(y)+.004;m=Vector((x,y+3.3)) if abs(y+4.3)>.3 else Vector((x*.5,y+3.3));m=m.normalized()*.05;V+=[(x,y,t),(x,y,t+.018),(x-m.x,y-m.y,t+.018),(x-m.x,y-m.y,min(t-.01,ZD-.02))]
    b.add(V,[(j*4+i+1,(j+1)*4+i+1,(j+1)*4+i,j*4+i)[::-1] for j in range(n-1) for i in range(3)],[WH,WH,WG]*(n-1),smooth=False)
    # 선교: 벽이 곧은 한 덩이. 층마다 얇은 턱과 창, 뒤쪽에는 층층대
    cb(b,(0,-.98,ZD+.18),(2.02,1.42,.38),WH,.02);z0=ZD+.36;dh=.335
    for i in range(4):
        z=z0+i*dh;cb(b,(0,-.95,z+dh/2),(1.72,1.14,dh),WH,.02);cb(b,(0,-1.02,z),(1.8+.0*i,1.44,.03),WG,.01);zz=z+.015;rails(b,[(-.87,-1.5,zz),(-.87,-1.72,zz),(0,-1.72,zz),(.87,-1.72,zz),(.87,-1.5,zz)],hh=.14,r=.009)
        s=1 if i%2 else -1;b.tube([(s*.15,-1.63,zz),(s*.62,-1.63,zz+dh)],.014,ST,5);b.tube([(s*.15,-1.56,zz),(s*.62,-1.56,zz+dh)],.014,ST,5);[cb(b,(s*(.15+.47*(k+.5)/6),-1.595,zz+dh*(k+.5)/6),(.07,.08,.008),DS,.002) for k in range(6)];cb(b,(-s*.5,-1.525,zz+.12),(.13,.02,.22),DS,.006)
    zb=z0+4*dh;cb(b,(0,-.86,zb+.01),(2.56,.74,.04),WG,.012);cb(b,(0,-1.02,zb+.01),(1.84,1.4,.04),WG,.012)
    cb(b,(0,-.86,zb+.1),(1.6,.8,.16),WH,.02);cb(b,(0,-.86,zb+.385),(1.72,.92,.05),WH,.018);[cb(b,(x,-.86+.39*q,zb+.265),(.035,.035,.2),WH,.006) for x in(-.77,-.46,-.155,.155,.46,.77) for q in(-1,1)];[cb(b,(s*.78,y,zb+.265),(.035,.035,.2),WH,.006) for s in(-1,1) for y in(-.6,-.86,-1.12)]
    for s in(-1,1): # 양 날개
        cb(b,(s*1.03,-.51,zb+.1),(.48,.025,.17),WH,.008);cb(b,(s*1.27,-.86,zb+.1),(.025,.72,.17),WH,.008);cb(b,(s*1.03,-1.21,zb+.1),(.48,.025,.17),WH,.008);b.tube([(s*1.2,-.86,zb-.02),(s*.86,-.86,zb-.34)],.022,WG,6);cb(b,(s*1.18,-.62,zb+.14),(.1,.1,.14),DS,.01);b.ball((s*1.27,-.5,zb+.05),(.03,.03,.04),h('3fd07a') if s>0 else h('ff4a3a'),8,6)
        b.tube([(s*.95,-1.35,ZD+.5),(s*.95,-1.35,ZD+.5+.001)],.01,OR,4)
    zr=zb+.41;rails(b,[(-.82,-.44,zr),(.82,-.44,zr),(.82,-1.28,zr),(-.82,-1.28,zr),(-.82,-.44,zr)],hh=.12,r=.008)
    for p,q in(((-.14,-.98),(-.03,-1.0)),((.14,-.98),(.03,-1.0)),((0,-1.2),(0,-1.02))):b.tube([(p[0],p[1],zr),(q[0],q[1],zr+.95)],.022,WH,6)
    for z,w in((.34,.34),(.6,.5),(.82,.3)):cb(b,(0,-1.02,zr+z),(w,.2,.025),WG,.006)
    b.tube([(0,-1.0,zr+.9),(0,-1.0,zr+1.25)],[.02,.01],WH,6);[b.tube([(x,-1.02,zr+.6),(x,-1.02,zr+.86)],.007,BK,4) for x in(-.22,.22)];b.ball((0,-1.0,zr+1.26),(.025,.025,.03),h('ff5a4a'),7,5)
    [(b.tube([(x,y,zr),(x,y,zr+.1)],.05,WG,10),b.ball((x,y,zr+.2),(.11,.11,.13),h('fbfaf6'),16,11)) for x,y in((-.55,-1.08),(.58,-.68))];[b.tube([(x,y,zr),(x,y,zr+.7)],[.008,.004],WH,4) for x,y in((-.7,-.6),(.72,-1.16),(-.3,-1.2))]
    # 굴뚝: 모서리가 둥근 기둥이 위로 갈수록 가늘고 뒤로 눕는다
    cb(b,(0,-2.2,ZD+.42),(1.32,.8,.86),WH,.03);cb(b,(0,-2.2,ZD+.86),(1.4,.88,.03),WG,.01);rails(b,[(-.67,-1.82,ZD+.875),(-.67,-2.6,ZD+.875),(.67,-2.6,ZD+.875),(.67,-1.82,ZD+.875)],hh=.14,r=.009);[cb(b,(x,-2.61,ZD+.45),(.26,.02,.34),DS,.004) for x in(-.4,.4)];[cb(b,(x,-2.625,ZD+.33+k*.06),(.24,.02,.02),ST,.004) for x in(-.4,.4) for k in range(5)];cb(b,(0,-2.61,ZD+.3),(.17,.02,.4),HC2,.006)
    Z=[1.86,2.3,2.58,2.6,2.78,2.8,2.84,2.86,3.06,3.08,3.3];cols=[NV,NV,WH,OR,WH,NV,WH,NV,BK,BK];n=28;V=[]
    for z in Z:
        t=(z-1.86)/1.44
        for i in range(n):a=i/n*TAU;c,s=math.cos(a),math.sin(a);f=(abs(c)**4+abs(s)**4)**-.25;V.append((c*f*(.36-.05*t),-2.2-.14*t+s*f*(.34-.05*t),z+(.05*t*(s*f))))
    F=[];C=[]
    for j in range(len(Z)-1):
        for i in range(n):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i));C.append(cols[j])
    b.add(V,F,C);b.add([V[(len(Z)-1)*n+i] for i in range(n)],[tuple(range(n))],BK,smooth=False);[b.tube([(x,y,3.2),(x,y-.03,3.42),(x,y-.1,3.5)],[.055,.055,.06],h('3a3d42'),10) for x,y in((-.14,-2.24),(.14,-2.24),(0,-2.42))]
    # 뱃고물: 미끄럼대 위의 주황 구명정(사진에서 본 자유 낙하식)
    for s in(-1,1):b.tube([(s*.2,-2.75,ZD+1.0),(s*.2,-4.2,ZD+.42)],.03,YE,8);b.tube([(s*.2,-2.85,ZD),(s*.24,-2.85,ZD+.98)],.03,YE,7);b.tube([(s*.2,-3.95,ZD),(s*.24,-3.95,ZD+.54)],.03,YE,7);b.tube([(s*.2,-2.85,ZD+.1),(s*.24,-3.95,ZD+.52)],.018,YE,6)
    for y,z in((-2.86,.95),(-3.4,.74),(-3.95,.53)):b.tube([(-.24,y,ZD+z),(.24,y,ZD+z)],.02,YE,6)
    def L(p):return Matrix.Translation((0,-3.42,ZD+.98))@Matrix.Rotation(.38,4,'X')@Vector(p)
    n=18;V=[];F=[];C=[];YY=[-.78,-.74,-.6,-.35,0,.35,.55,.68,.72]
    for y in YY:
        q=1-max(0,(-y-.3)/.48)**2.4*.96 if y<-.3 else 1-max(0,(y-.45)/.27)**3*.35
        for i in range(n):a=i/n*TAU+math.pi/n;V.append(L((math.cos(a)*.235*max(.04,q),y,math.sin(a)*(.2 if math.sin(a)>0 else .17)*max(.06,q)+(.06 if y>.25 and math.sin(a)>.5 else 0))))
    for j in range(len(YY)-1):
        for i in range(n):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i));C.append(LB_ if not 6.7<(i+.5)*18/n%18<0 else LB_)
    F.append(tuple((len(YY)-1)*n+i for i in range(n)));C.append(h('e2570f'));b.add(V,F,C);b.tube([L((-.245,-.45,.0)),L((-.245,.6,.0))],.016,h('fff1dc'),5);b.tube([L((.245,-.45,.0)),L((.245,.6,.0))],.016,h('fff1dc'),5);cb(b,L((0,.38,.24)),(.2,.3,.13),LB_,.04,(.38,0,0));cb(b,L((0,.22,.25)),(.15,.02,.07),BK,.006,(.38,0,0));cb(b,L((0,.735,.03)),(.16,.02,.2),h('ffb07a'),.01,(.38,0,0))
    for s in(-1,1):winch(b,s*.72,-3.3,ZD-.02);bitts(b,s*.78,-3.72,ZD-.02);bitts(b,s*.98,-2.9,ZD-.02,1.57);b.tube([(s*.92,-2.2,ZD-.02),(s*.92,-2.2,ZD+.24),(s*.92,-2.12,ZD+.29)],[.05,.05,.075],WH,10)
    b.tube([(.5,-4.24,ZD+.1),(.5,-4.4,ZD+.62)],.012,WH,5)
@item('gstern',.1,ao=False)
def _(b): # 창유리만
    g=wht;dh=.335;z0=ZD+.36;zb=z0+4*dh
    for i in range(4):
        z=z0+i*dh+.19
        for x in np.linspace(-.7,.7,8 if i<3 else 7):b.box((x,-.377,z),(.085,.012,.11),g)
        for s in(-1,1):[b.box((s*.863,y,z),(.012,.085,.11),g) for y in(-.55,-.76,-.97,-1.18,-1.36)]
        for x in(-.72,.72,.3 if i%2 else -.3):b.box((x,-1.523,z),(.085,.012,.11),g)
    for s in(-1,1):b.box((0,-.86+s*.385,zb+.265),(1.53,.012,.19),g);b.box((s*.78,-.86,zb+.265),(.012,.76,.19),g)
    for x in np.linspace(-.85,.85,6):b.tube([(x,-.275,ZD+.2),(x,-.26,ZD+.2)],.045,g,12)
@item('radar',.1)
def _(b):cb(b,(0,0,0),(.62,.06,.07),WH,.015);b.box((0,.032,0),(.56,.006,.035),h('d9412f'));b.tube([(0,0,-.1),(0,0,0)],.035,ST,8)
@item('rotor',.4)
def _(b):
    b.tube([(0,0,0),(0,0,.14)],[.3,.28],ST,24);b.tube([(0,0,.14),(0,0,2.7)],[.215,.215],h('fbfbf6'),28)
    V=[];F=[];n=40
    for k in range(3):
        o=len(V)
        for i in range(n+1):a=i/n*TAU*.85+k*TAU/3;z=.35+i/n*1.9;V+=[(math.cos(a)*.222,math.sin(a)*.222,z),(math.cos(a)*.222,math.sin(a)*.222,z+.2)]
        F+=[(o+i*2,o+i*2+2,o+i*2+3,o+i*2+1) for i in range(n)]
    b.add(V,F,OR);b.tube([(0,0,2.7),(0,0,2.75)],[.34,.34],OR,30)
@item('pipe2',.2)
def _(b): # 둘째 굴뚝(큰 엔진)
    b.tube([(0,0,0),(0,0,1.25)],[.17,.15],NV,20);b.tube([(0,0,.75),(0,0,.98)],[.168,.164],OR,20);b.tube([(0,0,1.2),(0,0,1.3)],[.16,.155],BK,20);b.tube([(0,0,1.28),(0,-.02,1.42)],.07,h('3a3d42'),10)
# ── 짐칸 위의 것 세 가지: 유조선(oil) · 컨테이너선(cont) · 벌크선(bulk)
@item('oil',.3)
def _(b):
    z=ZD-.02
    for x,r,c in((-.3,.05,ST),(-.17,.05,ST),(.17,.05,ST),(.3,.05,h('c9c2b2')),(.42,.032,YE)):b.tube([(x,-LM/2,z+.15),(x,LM/2,z+.15)],r,c,10,cap=False)
    for y in(-.5,0,.5):cb(b,(0,y,z+.05),(1.0,.05,.1),DS,.01)
    cb(b,(0,0,z+.33),(.2,LM,.02),h('7c868e'),.004);[rails(b,[(s*.1,-LM/2,z+.34),(s*.1,LM/2,z+.34)],hh=.14,r=.008) for s in(-1,1)];[b.tube([(s*.09,y,z),(s*.09,y,z+.33)],.015,ST,5) for s in(-1,1) for y in(-.6,.6)]
    for s in(-1,1):
        b.tube([(s*.3,.28,z+.15),(s*.72,.28,z+.15),(s*.72,.28,z+.02)],.036,ST,8);b.ball((s*.5,.28,z+.15),(.06,.06,.06),h('c9412f'),9,7);b.tube([(s*.5,.28,z+.18),(s*.5,.28,z+.29)],.01,DS,5);b.tube([(s*.44,.28,z+.3),(s*.56,.28,z+.3)],.012,h('c9412f'),5)
        b.tube([(s*.72,-.35,z),(s*.72,-.35,z+.14)],.14,WG,18);b.tube([(s*.72,-.35,z+.14),(s*.72,-.35,z+.18)],[.16,.13],WH,18);cb(b,(s*.72,-.35,z+.2),(.24,.03,.03),DS,.006)
        b.tube([(s*.92,.05,z),(s*.92,.05,z+.42)],.022,WH,7);b.tube([(s*.92,.05,z+.42),(s*.92,.05,z+.48)],[.05,.035],h('c9412f'),9);b.ball((s*.66,.62,z+.02),(.07,.07,.07),WG,9,6)
    for y in(-.66,-.22,.22,.66):b.box((0,y,z+.006),(2.18,.02,.012),DK2)
@item('manif',.35)
def _(b): # 가운데: 기름 받는 관과 호스 기중기
    z=ZD-.02;cb(b,(0,0,z+.03),(2.16,.86,.05),h('6f7c86'),.012)
    for y in(-.3,-.1,.1,.3):
        b.tube([(-1.02,y,z+.24),(1.02,y,z+.24)],.05,ST,11)
        for s in(-1,1):b.tube([(s*1.0,y,z+.24),(s*1.05,y,z+.24)],.078,h('c9412f'),14);b.tube([(s*.86,y,z+.24),(s*.885,y,z+.24)],.075,DS,14);b.ball((s*.68,y,z+.24),(.07,.068,.07),h('2f6fa8'),10,8)
    for s in(-1,1):rails(b,[(s*.76,-.43,z+.05),(s*1.07,-.43,z+.05),(s*1.07,.43,z+.05),(s*.76,.43,z+.05)],YE,.15,.01);cb(b,(s*.8,0,z+.12),(.05,.8,.16),DS,.01)
    b.tube([(.5,.58,z),(.5,.58,z+.95)],[.1,.085],WH,16);cb(b,(.5,.58,z+1.02),(.2,.26,.2),WH,.03);b.box((.5,.715,z+1.04),(.13,.01,.09),BK);J=[Vector((.5,.6,z+1.06)),Vector((-.25,.66,z+1.36)),Vector((-.95,.7,z+1.3))];b.tube(J,[.055,.045,.03],WH,8);b.tube([(.5,.58,z+.86),(.1,.64,z+1.2)],.025,ST,7);b.tube([J[2],(-.95,.7,z+.72)],.008,BK,4);cb(b,(-.95,.7,z+.68),(.06,.06,.1),OR,.01)
@item('cont',.3)
def _(b): # 컨테이너 밑: 덮개와 줄 매는 다리
    z=ZD-.02;cb(b,(0,0,z+.1),(2.12,1.34,.2),CO,.02);[cb(b,(s*.53,0,z+.215),(1.03,1.36,.05),HC,.015) for s in(-1,1)]
    for s in(-1,1):[cb(b,(s*(HB-.06),y,z+.12),(.06,.07,.26),HC2,.01) for y in(-.45,0,.45)]
    y=LM/2
    for x in np.linspace(-1.08,1.08,5):b.tube([(x,y,z),(x,y,z+.86)],.024,HC2,6)
    for zz in(.3,.84):cb(b,(0,y,z+zz),(2.2,.1,.022),HC,.006)
    for i in range(4):x=-1.08+i*.54;b.tube([(x,y,z+(.32 if i%2 else .82)),(x+.54,y,z+(.82 if i%2 else .32))],.012,HC,5)
@item('bulk',.35)
def _(b): # 열린 짐칸: 테두리와 접어 세운 덮개
    z=ZD-.02;W,Lh,t=1.84,1.3,.07
    for s in(-1,1):
        cb(b,(s*(W/2+.0),0,z+.15),(t,Lh+t,.32),CO,.015);cb(b,(0,s*Lh/2,z+.15),(W+t,t,.32),CO,.015);cb(b,(s*(W/2),0,z+.31),(t+.05,Lh+t+.05,.03),HC,.008);cb(b,(0,s*Lh/2,z+.31),(W+t,t+.05,.03),HC,.008);[cb(b,(s*(W/2+.07),y,z+.12),(.08,.03,.24),HC2,.006) for y in(-.5,-.17,.17,.5)]
        cb(b,(s*(HB-.11),0,z+.02),(.04,.22,.04),YE,.008)
    b.box((0,0,z+.05),(W,Lh,.04),h('8a6b49'));[b.box((x,0,z+.075),(.012,Lh,.006),h('5f4730')) for x in np.linspace(-.75,.75,7)]
@item('derr',.35)
def _(b): # 갑판 기중기. 팔은 뱃머리 쪽으로 눕혀 둔다
    b.tube([(0,0,0),(0,0,1.05)],[.135,.12],WH,20);b.tube([(0,0,1.03),(0,0,1.09)],.165,DS,20);cb(b,(0,-.03,1.42),(.27,.32,.66),WH,.05);cb(b,(0,-.03,1.79),(.16,.2,.1),WG,.03);b.box((0,.135,1.33),(.17,.012,.13),BK);cb(b,(.15,-.02,1.3),(.05,.22,.2),OR,.015)
    P=[Vector((0,.14,1.16)),Vector((0,2.5,1.5))]
    for s in(-1,1):b.tube([P[0]+Vector((s*.1,0,0)),P[1]+Vector((s*.03,0,0))],.026,WH,7)
    for i in range(9):q=P[0].lerp(P[1],(i+.5)/9);w=.1-.07*(i+.5)/9;b.tube([q-Vector((w,0,0)),q+Vector((w,0,0))],.014,WH,5)
    [b.tube([(x,0,1.82),P[1]+Vector((x*.4,0,.02))],.008,BK,4) for x in(-.06,.06)];b.tube([P[1],P[1]-Vector((0,0,.42))],.008,BK,4);cb(b,P[1]-Vector((0,0,.46)),(.07,.07,.1),YE,.015)
# ── 짐. 물들일 것은 흰빛으로 만든다
w_=h('ffffff')
@item('box',.12,k=.6)
def _(b): # 골판 벽, 모서리 쇠, 뒷문의 빗장
    W,L,H=.52,1.36,.54;q=lambda c,d:b.add([Vector(c)+Vector(p) for p in d],[(0,1,2,3)],w_,smooth=False)
    m=17;P=[];zz=(.045,H-.045)
    for s in(-1,1):
        V=[];k=0
        for i in range(m):
            y0=-L/2+.05+(L-.1)*i/m;dy=(L-.1)/m
            for y,d in((y0,0),(y0+dy*.25,0),(y0+dy*.5,.022),(y0+dy*.75,.022)):V.append((s*(W/2-.012-d),y))
        V.append((s*(W/2-.012),L/2-.05));n=len(V);VV=[(x,y,z) for z in zz for x,y in V];F=[(i,i+1,n+i+1,n+i) if s>0 else (i+1,i,n+i,n+i+1) for i in range(n-1)];b.add(VV,F,w_,smooth=False)
        for z in(.025,H-.025):cb(b,(s*(W/2-.02),0,z),(.045,L-.1,.045),h('e4e4e4'),.008)
        for y in(-1,1):cb(b,(s*(W/2-.025),y*(L/2-.025),H/2),(.055,.055,H),h('d8d8d8'),.01);[cb(b,(s*(W/2-.028),y*(L/2-.028),z),(.062,.062,.05),h('b9b9b9'),.008) for z in(.025,H-.02)]
    b.box((0,0,H-.018),(W-.03,L-.03,.02),w_);[b.box((0,y,H-.006),(W-.1,.03,.012),h('e9e9e9')) for y in np.linspace(-L/2+.12,L/2-.12,11)];b.box((0,0,.02),(W-.04,L-.04,.03),h('8a8a8a'))
    b.box((0,L/2-.02,H/2),(W-.08,.02,H-.06),w_);[b.box((x,L/2-.006,H/2),(.03,.014,H-.1),h('dddddd')) for x in np.linspace(-.18,.18,5)]
    b.box((0,-L/2+.02,H/2),(W-.08,.02,H-.06),h('ededed'));b.box((0,-L/2+.006,H/2),(.008,.01,H-.08),h('8f8f8f'));[b.tube([(x,-L/2-.002,.05),(x,-L/2-.002,H-.05)],.009,h('b5b5b5'),5) for x in(-.17,-.07,.07,.17)];[b.box((x,-L/2-.006,.2),(.07,.012,.018),h('b5b5b5')) for x in(-.12,.12)];b.box((0,-L/2+.004,H-.03),(W-.06,.02,.035),h('d8d8d8'))
@item('banana',.15,k=.55)
def _(b):
    wd=h('ffffff')
    c=h('b98a58');b.box((0,0,.16),(.86,.86,.32),c);[b.box((0,s*.44,z),(.9,.03,.09),h('d3a871')) for s in(-1,1) for z in(.07,.24)];[b.box((s*.44,0,z),(.03,.9,.09),h('d3a871')) for s in(-1,1) for z in(.07,.24)]
@item('hand',.12,k=.5)
def _(b): # 바나나 송이(익은 정도로 물들인다)
    for r_,n,z0 in((.2,9,.0),(.15,7,.16),(.1,5,.3)):
        for i in range(n):
            a=i/n*TAU+z0*3;d=V3((math.cos(a),math.sin(a),0));P=[];W=[]
            for k in range(7):t=k/6;q=(t-.5);P.append(d*(r_*.6+.3*(1-4*q*q)*.62+.02)+V3((0,0,.34+z0-t*.36+.02)));W.append(.075*math.sin(math.pi*min(1,t*.86+.1))**.5)
            b.tube(P,W,w_,7)
    b.tube([(0,0,.3),(0,0,.82)],[.07,.045],h('9a8a5a'),8)
@item('car',.15,k=.55)
def _(b):
    b.box((0,0,.2),(.62,1.3,.24),w_);b.ball((0,-.06,.34),(.3,.46,.26),w_,18,10);b.ball((0,-.06,.37),(.305,.37,.2),h('2a3a46'),18,10);b.ball((0,-.06,.44),(.27,.36,.16),w_,16,8);b.ball((0,.62,.2),(.3,.1,.12),w_,14,8);b.ball((0,-.62,.2),(.3,.1,.12),w_,14,8)
    for s in(-1,1):
        for y in(-.4,.42):b.tube([(s*.24,y,.12),(s*.335,y,.12)],[.13,.13],h('22252b'),14);b.tube([(s*.335,y,.12),(s*.345,y,.12)],[.07,.07],h('d5dbe0'),10)
        b.ball((s*.2,.7,.23),(.06,.03,.05),h('fff6cf'),8,6);b.ball((s*.2,-.71,.23),(.06,.02,.04),h('e0362b'),8,6)
@item('piano',.15,k=.6)
def _(b):
    k=h('1c1a20');n=22;P=[]
    for i in range(n):
        t=i/(n-1);P.append((-.5+1.0*min(1,t*1.0),.0))
    O_=[(-.55,-.5),(.55,-.5),(.55,-.1),(.5,.1),(.3,.25),(.12,.45),(.02,.7),(-.15,.85),(-.4,.85),(-.55,.7)];V=[(x,y,.42) for x,y in O_]+[(x,y,.64) for x,y in O_];m=len(O_)
    b.add(V,[tuple(reversed(range(m))),tuple(range(m,2*m))]+[(i,(i+1)%m,m+(i+1)%m,m+i) for i in range(m)],k,smooth=False)
    L=[(x,y) for x,y in O_[2:]];V=[(-.55,-.1,.66),(-.55,.7,.66)]+[(x-.0,y,.66+(x+.55)*.62) for x,y in O_[2:]];F=[tuple(range(len(V)))];V2=[(x,y,z+.03) for x,y,z in V];b.add(V,[tuple(reversed(F[0]))],h('3a3440'),smooth=False);b.add(V2,F,k,smooth=False);b.add(V,[F[0]],k,smooth=False)
    b.add([(x,y,.645) for x,y in O_[2:]],[tuple(range(m-2))],h('c9943a'),smooth=False)
    b.box((0,-.62,.5),(1.06,.26,.07),k);b.box((0,-.64,.545),(.98,.2,.03),h('fffdf5'))
    for i in range(14):
        if i%7 in(2,6):continue
        b.box((-.45+i*.067,-.59,.57),(.03,.11,.03),h('111111'))
    for x,y in((-.45,-.4),(.45,-.4),(-.3,.65)):b.tube([(x,y,.42),(x,y,.05)],[.06,.035],k,8);b.ball((x,y,.04),(.05,.05,.05),h('c9943a'),8,6)
    for y in(-.3,.25):b.tube([(-.62,y,0),(-.57,y,.66),(.1,y,.72),(.58,y,.68),(.64,y,0)],.018,h('e9dcc0'),5)
@item('fire',.15,k=.6)
def _(b):
    c=h('c08a4e');b.box((0,0,.16),(.84,.84,.32),c);[b.box((0,s*.43,.16),(.88,.03,.08),h('e0362b')) for s in(-1,1)];[b.box((s*.43,0,.16),(.03,.88,.08),h('e0362b')) for s in(-1,1)]
    cl=[h('e0362b'),h('2f86d8'),h('f2b632'),h('3f9a48'),h('d65a9a')]
    for i in range(9):
        x,y=(i%3-1)*.25,(i//3-1)*.25;z=.3+.1*((i*7)%3);q=cl[(i*3)%5];b.tube([(x,y,z),(x,y,z+.34)],.085,q,10);b.tube([(x,y,z+.12),(x,y,z+.2)],.09,w_,10);b.tube([(x,y,z+.34),(x,y,z+.56)],[.11,.005],mixc(q,w_,.25),10)
# ── 바다에서 만나는 것
def rk(u,s=0): # 바위 겉: 큰 덩이 · 결 · 금
    p=u*1.7+V3((s*3.1,s*1.7,s));return 1+.34*nz(p,1,4)+.16*abs(noise.noise(p*2.3))-.13*(1-min(1,abs(noise.noise(p*1.4))*9))
@item('reef',.5,k=.85)
def _(b):
    sand=h('d9c39a');dark=h('4a3f38');mid=h('8d7560');lt=h('cdb491')
    def col(p):
        k=min(1,max(0,p.z*1.15+.45*nz(p*3.4,1,3)+.1));c=mixc(dark,mid,min(1,k*2)) if k<.5 else mixc(mid,lt,(k-.5)*2);g=nz(p*2.1+V3((4,2,1)),1,2);return mixc(c,h('6f8f3c'),.75) if p.z>.42 and g>.22 else c
    for i,(x,y,r,z) in enumerate(((0,0,.62,.62),(.5,.26,.42,.4),(-.48,.2,.4,.34),(.1,-.5,.38,.3),(-.3,-.42,.26,.2),(.66,-.28,.22,.16))):b.ball((x,y,-.14),(r,r,z+.24),col,34,22,lambda u:rk(u,i))
    cs=[h('ff7f93'),h('ffb84d'),h('b873dd'),h('43c4b2'),h('ff9f6b')]
    for i in range(26):
        a=U(0,TAU);r=U(.78,1.12);c=cs[i%5];p=V3((math.cos(a)*r,math.sin(a)*r,-.2));m=5 if i%3 else 1
        if m==1:b.ball(p+V3((0,0,.03)),(.09,.09,.07),c,12,8,lambda u:1+.15*noise.cell(u*5))
        for k in range(m if m>1 else 0):d=V3((U(-.55,.55),U(-.55,.55),1)).normalized();q=p+d*U(.1,.2);b.tube([p,p.lerp(q,.6),q],[.018,.024,.03],c,6);e=q+V3((U(-.07,.07),U(-.07,.07),.06));b.tube([p.lerp(q,.6),e],[.018,.02],c,5)
@item('berg',1.2,k=.6)
def _(b):
    ic=h('f7fbff');bl=h('7cc7e6')
    def sh(s,tw):
        def f(u):
            p=u*1.25+V3((s*2.3,s*1.1,s*.7));r=1+.5*nz(p,1,4)+.26*noise.cell(p*1.9);return r*(1-.18*max(0,-u.z))*(1+tw*max(0,u.z)**3)
        return f
    def col(p):k=min(1,max(0,.5+.9*nz(p*1.6,1,3)+p.z*.35));st=abs(noise.noise(V3((p.x*.8+p.z*2.2,p.y*.6,p.z*3.1))));return mixc(bl,ic,min(1,k*(.35 if st<.035 else 1)))
    b.ball((0,0,0),(1.25,1.05,1.35),col,46,30,sh(1,.55));b.ball((.85,.35,-.1),(.72,.62,.85),col,30,20,sh(2,.35));b.ball((-.8,-.3,-.1),(.66,.7,.62),col,30,20,sh(4,.2));b.ball((.1,-.95,-.15),(.5,.42,.35),col,22,14,sh(6,0))
@item('floe',.3)
def _(b):
    for cx,cy,q in((0,0,.8),(.75,.35,.4),(-.5,.7,.35)):
        n=8;P=[(cx+math.cos(i/n*TAU)*q*U(.75,1.1),cy+math.sin(i/n*TAU)*q*U(.75,1.1)) for i in range(n)];b.add([(x,y,.16) for x,y in P]+[(x*1.02,y*1.02,-.25) for x,y in P],[tuple(range(n))]+[(n+i,n+(i+1)%n,(i+1)%n,i) for i in range(n)],[h('f8fcff')]+[h('9fd3e6')]*n,smooth=False)
@item('boat',.4)
def _(b):
    S=[(-1.3,.8,-.3,.42,.3),(-.9,1.0,-.35,.4,0),(.3,1.0,-.35,.45,.1),(.9,.72,-.3,.56,.4),(1.35,.12,-.1,.72,1)];R_=[]
    for y,w,bt,t,k in S:R_.append([(-w/2,y,t),(-w/2*.96,y,.1),(-w*.2,y,bt),(w*.2,y,bt),(w/2*.96,y,.1),(w/2,y,t)])
    V=[p for r in R_ for p in r];F=[];C=[]
    for j in range(4):
        for i in range(5):F.append((j*6+i,(j+1)*6+i,(j+1)*6+i+1,j*6+i+1));C.append([h('3fa7a0'),rd,rd,rd,h('3fa7a0')][i])
    F.append(tuple(range(6)));C.append(h('3fa7a0'));b.add(V,F,C,smooth=False);b.add([(-.46,-1.25,.34),(.46,-1.25,.34),(.46,.5,.34),(.3,.95,.36),(-.3,.95,.36),(-.46,.5,.34)],[(0,1,2,3,4,5)],dk1,smooth=False)
    b.box((0,-.5,.72),(.62,.66,.72),cr);b.box((0,-.5,1.1),(.74,.8,.06),or_);b.box((0,-.16,.82),(.5,.03,.24),gl);[b.box((s*.315,-.5,.82),(.03,.4,.22),gl) for s in(-1,1)];b.tube([(0,-.7,1.1),(0,-.75,2.0)],.03,cr,6);b.tube([(0,-.1,.4),(0,1.15,1.7)],.025,cr,6)
    for i in range(6):b.ball((0,-.05+i*.22,1.62+.06*math.sin(i)),(.07,.07,.09),h('fff3b8'),8,6)
    b.tube([(0,-.75,1.75),(0,1.15,1.72)],.012,blk,4);b.ball((.25,.35,.44),(.17,.17,.12),yl,10,6);b.box((-.25,.3,.42),(.26,.34,.16),h('7fb7d6'))
@item('whale',.5)
def _(b):
    c=h('35506a');lt=h('dfe6ea');b.ball((0,0,0),(.95,2.2,.85),lambda p:lt if p.z<-.25 else c,30,20,lambda u:1-.42*max(0,-u.y)**2);b.tube([(0,-1.5,.0),(0,-2.3,.2),(0,-2.9,.55)],[.5,.24,.12],c,14)
    for s in(-1,1):b.ball((s*.45,-3.05,.66),(.5,.24,.07),c,14,8,M=Matrix.Rotation(-s*.35,4,'Z'));b.ball((s*.92,1.0,-.15),(.5,.22,.07),c,12,8,M=Matrix.Rotation(-s*.5,4,'Z'));b.ball((s*.8,1.35,.02),(.07,.07,.08),h('10151b'),8,6)
    b.ball((0,-.9,.82),(.07,.24,.17),c,10,8);b.ball((0,1.1,.82),(.1,.16,.05),h('22364a'),8,6)
@item('raft',.3)
def _(b):
    b.tube([(math.cos(a)*.95,math.sin(a)*.95,.1) for a in np.linspace(0,TAU,33)],.24,or_,12,cap=False);b.tube([(0,0,.02),(0,0,.06)],[.9,.9],h('3a3f48'),28)
    for x,y,c in((-.3,.1,h('f2c43a')),(.35,-.15,rd)):
        b.ball((x,y,.42),(.19,.17,.3),c,14,10);b.ball((x,y,.84),(.15,.15,.16),h('f0c29a'),14,10);b.ball((x,y-.02,.9),(.16,.16,.13),h('4a342a') if x<0 else cr,12,8);b.tube([(x+.15,y,.55),(x+.32,y,.95),(x+.28,y,1.2)],[.06,.05,.05],c,8);b.ball((x+.28,y,1.25),(.065,.065,.07),h('f0c29a'),8,6)
    b.tube([(-.05,.4,.1),(-.05,.4,1.5)],.025,cr,6);b.add([(-.05,.4,1.5),(-.05,.4,1.15),(.5,.45,1.32)],[(0,1,2),(2,1,0)],rd,smooth=False)
@item('duck',.3)
def _(b):
    y=h('ffd02e');b.ball((0,0,.3),(.72,.9,.55),y,26,18,lambda u:1+.22*max(0,-u.y-.4)*(1 if u.z>0 else 0));b.ball((0,.45,1.05),(.48,.48,.46),y,24,16);b.ball((0,.95,.98),(.24,.24,.08),or_,16,8);[b.ball((s*.2,.83,1.2),(.06,.05,.09),h('15110f'),10,8) for s in(-1,1)];[b.ball((s*.66,-.1,.42),(.12,.42,.24),h('f2b91c'),14,8) for s in(-1,1)]
@item('gull',.1)
def _(b):
    b.ball((0,0,0),(.09,.28,.08),wh,12,8);b.ball((0,.26,.04),(.06,.08,.06),wh,10,6);b.tube([(0,.32,.04),(0,.42,.02)],[.025,.005],yl,6);b.ball((0,-.3,0),(.08,.12,.02),wh,8,6)
    for s in(-1,1):b.add([(s*.06,.12,.02),(s*.06,-.1,.02),(s*.5,-.06,.13),(s*.5,.14,.13),(s*1.0,-.16,.03)],[(0,1,2,3),(3,2,1,0),(3,2,4),(4,2,3)],[h('e9eef2'),h('e9eef2'),h('5a6672'),h('5a6672')],smooth=False)
@item('buoy',.2)
def _(b):
    b.tube([(0,0,-.3),(0,0,.15)],[.45,.55],w_,18);b.tube([(0,0,.15),(0,0,1.1)],[.34,.14],w_,14);b.tube([(0,0,1.1),(0,0,1.25)],[.16,.16],h('3a3f48'),12);b.ball((0,0,1.36),(.13,.13,.15),h('fff2b0'),10,8)
# ── 항구
@item('light',.6)
def _(b):
    b.ball((0,0,0),(1.7,1.7,.7),lambda p:mixc(h('6f6a66'),h('b9b0a4'),min(1,max(0,.3+p.z*.8+.5*nz(p*3,1,2)))),22,12,lambda u:1+.2*noise.cell(u*3))
    for i in range(6):b.tube([(0,0,.4+i*.75),(0,0,.4+(i+1)*.75)],[.78-.07*i,.78-.07*(i+1)],rd if i%2 else wh,24)
    b.tube([(0,0,4.9),(0,0,5.0)],[.62,.62],h('3a3f48'),22);b.tube([(0,0,5.0),(0,0,5.6)],[.3,.3],h('fff2b0'),16);[b.tube([(math.cos(a)*.34,math.sin(a)*.34,5.0),(math.cos(a)*.34,math.sin(a)*.34,5.6)],.03,h('3a3f48'),5) for a in np.linspace(0,TAU,9)[:-1]];b.tube([(0,0,5.6),(0,0,6.0)],[.46,.05],rd,18);[b.tube([(math.cos(a)*.58,math.sin(a)*.58,5.0),(math.cos(a)*.58,math.sin(a)*.58,5.22)],.02,wh,4) for a in np.linspace(0,TAU,13)[:-1]];b.box((0,-.74,.75),(.3,.12,.6),h('5b3a24'))
@item('crane',.9,k=.55)
def _(b): # 부두 기중기(컨테이너용). 팔은 배 쪽으로 뻗는다
    c=h('e2532b');c2=h('f6efe2');g=h('4a525c');bm=lambda p,q,w:beam(b,p,q,w,c)
    for x in(-1.25,1.25):
        for y in(-1.05,1.05):bm((x,y,.35),(x,y,4.9),.2);cb(b,(x,y,.28),(.3,.9,.22),g,.03);[b.tube([(x-.09,y+v,.1),(x+.09,y+v,.1)],.1,BK,12) for v in(-.32,-.11,.11,.32)]
        bm((x,-1.05,2.1),(x,1.05,2.1),.17);bm((x,-1.05,2.1),(x,1.05,4.75),.1);bm((x,-1.05,4.8),(x,1.05,4.8),.18)
    for y in(-1.05,1.05):bm((-1.25,y,4.8),(1.25,y,4.8),.2);bm((-1.25,y,2.1),(1.25,y,2.1),.13)
    for x in(-.36,.36):
        bm((x,-6.6,5.15),(x,3.2,5.15),.13);bm((x,-6.4,5.55),(x,3.0,5.55),.07);[bm((x,-6.4+i*.59,5.15),(x,-6.1+i*.59,5.55),.045) or bm((x,-6.1+i*.59,5.55),(x,-5.81+i*.59,5.15),.045) for i in range(16)]
        bm((x*1.6,-.95,4.9),(x*.5,-.75,7.9),.14);bm((x*1.6,1.0,4.9),(x*.5,-.6,7.9),.1);b.tube([(x*.5,-.75,7.85),(x,-5.9,5.55)],.028,c2,6);b.tube([(x*.5,-.75,7.85),(x,-3.3,5.55)],.028,c2,6);b.tube([(x*.5,-.65,7.85),(x,2.9,5.55)],.028,c2,6)
    cb(b,(0,-.7,7.9),(.7,.3,.16),c,.03);b.tube([(0,-.7,7.95),(0,-.7,8.4)],.02,c2,5)
    for i in range(14):bm((-.36,-6.5+i*.74,5.15),(.36,-6.5+i*.74,5.15),.05)
    cb(b,(0,2.1,5.95),(1.15,1.7,.8),c2,.05);[b.box((s*.58,2.1+y,5.98),(.02,.3,.3),g) for s in(-1,1) for y in(-.5,0,.5)];cb(b,(0,2.1,6.38),(1.25,1.8,.06),g,.02)
    y=-3.3;cb(b,(0,y,5.0),(.9,.9,.16),g,.03);cb(b,(.5,y+.55,4.72),(.34,.4,.42),c2,.04);b.box((.5,y+.34,4.7),(.28,.02,.26),h('23394a'));[b.tube([(sx*.2,y+sy*.34,4.95),(sx*.2,y+sy*.34,3.3)],.013,BK,4) for sx in(-1,1) for sy in(-1,1)];cb(b,(0,y,3.24),(.5,1.36,.1),YE,.02);cb(b,(0,y,2.84),(.54,1.4,.58),h('2f7fb8'),.02);[b.box((s*.275,y-.6+k*.12,2.84),(.012,.05,.48),h('276a9c')) for s in(-1,1) for k in range(11)]
    for k in range(5):z=.4+k*.9;s=1 if k%2 else -1;b.tube([(1.5,-s*.6,z),(1.5,s*.6,z+.9)],.03,c2,5);cb(b,(1.48,s*.75,z+.9),(.3,.4,.03),g,.006)
@item('shed',.7)
def _(b): # 창고: 골함석 벽, 들어 올리는 문, 지붕 환기구
    W,D,H=4.6,3.2,1.9;cb(b,(0,0,.14),(W+.12,D+.12,.28),h('a9a59c'),.03);b.box((0,0,H/2+.1),(W,D,H-.2),w_)
    for s in(-1,1):
        for i in range(38):b.box((-W/2+.06+i*(W-.12)/37,s*D/2,H/2+.1),(.05,.035,H-.24),h('e6e6e6'))
        for i in range(26):b.box((s*W/2,-D/2+.06+i*(D-.12)/25,H/2+.1),(.035,.05,H-.24),h('e6e6e6'))
    rf=h('b5523d');z0,hh,ov=H,.75,.16;V=[(-W/2-ov,-D/2-ov,z0),(W/2+ov,-D/2-ov,z0),(W/2+ov,D/2+ov,z0),(-W/2-ov,D/2+ov,z0),(-W/2-ov,0,z0+hh),(W/2+ov,0,z0+hh)];b.add(V,[(0,1,5,4),(2,3,4,5)],rf,smooth=False);b.add([(s*W/2,y,z) for s in(-1,1) for y,z in((-D/2,z0),(D/2,z0),(0,z0+hh*.92))],[(0,2,1),(3,4,5)],w_,smooth=False)
    for s in(-1,1):
        for i in range(20):x=-W/2+i*W/19;beam(b,(x,s*(D/2+ov),z0+.03),(x,0,z0+hh+.03),.04,h('a04633'))
    cb(b,(0,0,z0+hh+.03),(W+.34,.16,.07),h('8f3f2e'),.02);[(b.tube([(x,0,z0+hh),(x,0,z0+hh+.2)],.13,ST,12),b.tube([(x,0,z0+hh+.2),(x,0,z0+hh+.3)],[.19,.03],ST,12)) for x in(-1.3,0,1.3)]
    for x in(-1.45,0,1.45):cb(b,(x,-D/2-.03,.78),(1.14,.08,1.36),h('d8d2c4'),.02);b.box((x,-D/2-.06,.74),(1.0,.05,1.24),h('4f7186'));[b.box((x,-D/2-.09,.2+k*.155),(1.0,.02,.022),h('3c5a6d')) for k in range(8)];[b.box((x+s*.66,-D/2-.16,.2),(.08,.08,.4),YE) for s in(-1,1)];cb(b,(x,-D/2-.2,1.56),(1.3,.36,.04),h('8f3f2e'),.01);b.box((x,-D/2-.07,1.7),(.26,.03,.07),h('fff1b5'))
@item('truck',.4)
def _(b): # 컨테이너 나르는 차
    cb(b,(0,-.25,.24),(.3,2.0,.08),DS,.02);cb(b,(0,1.0,.52),(.56,.56,.62),w_,.07);b.box((0,1.27,.62),(.48,.03,.26),h('1b2c3a'));[b.box((s*.285,1.04,.62),(.02,.34,.22),h('1b2c3a')) for s in(-1,1)];cb(b,(0,1.28,.27),(.56,.08,.14),DS,.02);[b.ball((s*.2,1.32,.3),(.05,.03,.04),h('fff6cf'),8,6) for s in(-1,1)];cb(b,(0,-.35,.58),(.54,1.5,.56),h('e9e4d8'),.015);[b.box((s*.272,-1.0+k*.125,.58),(.014,.05,.46),h('d3cdbf')) for s in(-1,1) for k in range(11)]
    for y in(-.95,-.7,.35,1.0):[b.tube([(s*.2,y,.13),(s*.3,y,.13)],.13,BK,14) for s in(-1,1)]
@item('quay',.5)
def _(b): # 부두 벽: 콘크리트 덩이, 고무 완충재, 노랑 검정 모서리, 사다리
    c=h('b9b3a7');cb(b,(0,1.5,.1),(8,3.0,1.6),c,.05);[b.box((x,-.005,.05),(.03,.03,1.5),h('7e786d')) for x in(-4,-2,0,2)]
    for i in range(20):b.box((-3.8+i*.4,.07,.905),(.4,.16,.02),YE if i%2 else h('2b2d31'))
    for x in(-3,-1,1,3):
        for k in(-.16,.16):b.tube([(x+k,-.16,.66),(x+k,-.16,-.4)],.13,h('22252a'),12)
        b.box((x,-.04,.15),(.6,.08,1.0),h('3a3f47'));b.tube([(x,-.03,.8),(x,-.16,.62)],.02,ST,5)
    [(b.tube([(x,.5,.9),(x,.5,1.06)],[.13,.1],h('33383f'),14),b.ball((x,.5,1.1),(.17,.13,.07),h('33383f'),14,8)) for x in(-2,2)];[b.box((.5+s*.11,-.03,.2),(.03,.05,1.3),YE) for s in(-1,1)];[b.box((.5,-.03,-.3+k*.16),(.22,.04,.025),YE) for k in range(8)]
@item('rocks',.4)
def _(b): # 방파제: 네 발 덩이
    for i in range(13):
        p=V3((U(-2.1,2.1),U(-1.0,1.0),U(-.15,.35)+.45*(1-abs(R()-.5))));M=Matrix.Rotation(U(0,TAU),3,V3((U(-1,1),U(-1,1),U(-1,1))).normalized());c=mixc(h('a7a59d'),h('d7d3c8'),R())
        for d in((0,0,1),(.94,0,-.33),(-.47,.82,-.33),(-.47,-.82,-.33)):q=M@V3(d);b.tube([p,p+q*.62],[.27,.19],c,9)
@item('house',.3)
def _(b):
    b.box((0,0,.5),(1.1,.9,1.0),w_);b.add([(-.62,-.52,1.0),(.62,-.52,1.0),(.62,.52,1.0),(-.62,.52,1.0),(-.62,0,1.5),(.62,0,1.5)],[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4)],h('d2694a'),smooth=False);[b.box((x,-.46,.6),(.2,.03,.26),h('46667a')) for x in(-.3,.3)];b.box((0,-.46,.26),(.2,.03,.5),h('7a5234'))
# 높은 건물 셋. 창은 셰이더가 그린다
@item('tower',.9,k=.5)
def _(b):
    cb(b,(0,0,.25),(1.9,1.7,.5),w_,.04);cb(b,(0,0,2.3),(1.4,1.2,4.0),w_,.03);cb(b,(.16,0,3.1),(1.2,1.34,3.0),w_,.03);cb(b,(0,0,4.7),(1.1,.9,.7),w_,.03);cb(b,(0,0,5.08),(.5,.5,.16),h('c9d0d4'),.03);b.tube([(.2,0,5.1),(.2,0,6.0)],[.03,.01],ST,5)
@item('tower2',.9,k=.5)
def _(b):
    b.tube([(0,0,0),(0,0,.5)],[1.0,1.0],w_,32);b.tube([(0,0,.5),(0,0,4.6)],[.78,.74],w_,32);b.tube([(0,0,4.6),(0,0,5.0)],[.6,.55],w_,32);b.tube([(0,0,4.6),(0,0,4.66)],[.84,.84],h('dfe4e6'),32);b.tube([(0,0,5.0),(0,0,5.9)],[.05,.01],ST,6)
@item('tower3',.9,k=.5)
def _(b): # 층층이 물러나는 집
    for i,(w,d,z,q) in enumerate(((1.7,1.5,0,1.5),(1.45,1.3,1.5,1.3),(1.2,1.05,2.8,1.1),(.9,.8,3.9,.8))):cb(b,(0,0,z+q/2),(w,d,q),w_,.03);cb(b,(0,0,z+q),(w+.08,d+.08,.06),h('dadfe2'),.02)
    cb(b,(.1,.1,4.85),(.4,.4,.3),h('c3cace'),.03)
@item('palm',.3)
def _(b):
    P=[(0,0,0),(.1,0,.8),(.28,0,1.6),(.5,0,2.3)];b.tube(P,[.13,.1,.09,.08],h('a5774a'),9)
    for i in range(9):
        a=i/9*TAU+.2;d=V3((math.cos(a),math.sin(a),0));e=V3((-d.y,d.x,0));o=V3(P[-1]);Q=[o+d*(t*1.25)+V3((0,0,.35*t-1.0*t*t)) for t in(0,.25,.5,.75,1)];W=[.05,.2,.22,.15,.01];V=[];F=[]
        for q,w in zip(Q,W):V+=[q-e*w-V3((0,0,w*.5)),q,q+e*w-V3((0,0,w*.5))]
        for k in range(4):
            for s in(0,1):F+=[(k*3+s,k*3+s+1,k*3+s+4,k*3+s+3),(k*3+s+3,k*3+s+4,k*3+s+1,k*3+s)]
        b.add(V,F,mixc(h('3f8a45'),h('8cc05a'),R()))
LO=0
for nm_,kd in(('tree','oak'),('fir','fir')):
    o=tree(nm_,kd);o.data.transform(Matrix.Scale(.24 if kd=='oak' else .21,4));o.data.update();KEEP.append(o)
@item('digger',.3)
def _(b):
    for s in(-1,1):b.box((s*.5,0,.22),(.32,1.5,.4),h('2f3238'))
    b.box((0,-.1,.72),(1.1,1.2,.55),yl);b.box((-.25,.15,1.2),(.5,.6,.55),h('3c5566'));b.box((-.25,.15,1.5),(.58,.68,.08),yl);b.tube([(.25,.4,.8),(.25,1.1,1.9),(.25,2.0,1.5)],[.13,.12,.1],yl,8);b.tube([(.25,2.0,1.5),(.25,2.25,.6)],[.1,.08],yl,8);b.ball((.25,2.2,.45),(.28,.24,.22),h('4a4f57'),12,8)
@item('camel',.25)
def _(b):
    c=h('c99457');b.ball((0,0,1.15),(.34,.75,.36),c,18,12);b.ball((0,.05,1.5),(.2,.26,.28),c,12,8);b.tube([(0,.6,1.2),(0,.95,1.15),(0,1.1,1.75)],[.17,.13,.11],c,10);b.ball((0,1.25,1.82),(.12,.25,.12),c,12,8);[b.tube([(s*.18,y,1.0),(s*.18,y,.5),(s*.18,y,0)],[.11,.07,.08],c,7) for s in(-1,1) for y in(-.5,.5)];b.box((0,.05,1.5),(.5,.34,.05),rd)
exec(_s[_s.index("bpy.ops.object.select_all(action='DESELECT')\nfor o in KEEP"):])
