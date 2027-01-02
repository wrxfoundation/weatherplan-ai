# 「해 지기 전에」의 3D 조각을 Blender 로 만든다: <bpy 가 있는 파이썬> tools/make-arcade-sunset3d.py <작업 폴더>
# 날개 셋과 구름 · 등대. 나무와 집은 「사뿐히」의 것을 그대로 쓴다. 바깥 모델이나 사진은 쓰지 않았다
import sys,pathlib,re
_o=sys.argv[1];_d=pathlib.Path(__file__).parent;_s=(_d/'make-arcade-roll.py').read_text();_h=_s[:_s.index("@item('cone'")];sys.argv=['x',_o];exec(_h.replace('__file__',repr(str(_d/'x.py'))))
MAT(wood='8a5632 6e4024 c9965a 8a4a2c',metal='5a626c 8d959d d7dde2')
def air(b,sd,f,N,col,m=9,thick=.11,y0=0,span=8.6):
    # 날개 단면(앞은 둥글고 뒤는 얇다)을 잇는다. f(t) -> (앞선 x, 시위, 높이). col(t, 앞에서 뒤 0~1, 윗면인가)
    G=[];V=[];F=[];K=[];n=2*m
    for i in range(N+1):
        t=i/N;x0,c,z=f(t);g=[]
        for j in range(n):
            a=j/n*TAU;q=.5-.5*math.cos(a);e=thick*c*(1-.45*t)*1.45*(math.sqrt(q+1e-6)*(1-q)*1.55)*(1 if math.sin(a)>=0 else -.45);g.append((x0-c*q,sd*(y0+t*span),z+e+.05*c*math.sin(math.pi*q)))
        G.append(g);V+=g
    for i in range(N):
        for j in range(n):a,b_=i*n+j,i*n+(j+1)%n;F.append((a,b_,b_+n,a+n));q=.5-.5*math.cos((j+.5)/n*TAU);K.append(col((i+.5)/N,q,j<m))
    F.append(tuple(N*n+j for j in range(n)));K.append(col(1,.5,True));b.add(V,[tuple(reversed(f)) for f in F] if sd>0 else F,K)
w_=h('ffffff','gloss');g_=h('dbe6f2','gloss');OR=h('ff5a2c','gloss');YL=h('ffc22e','gloss')
@item('glider',.4)
def _(b):
    torso(b,[(3.45,-.02,.03,.03),(3.3,0,.17,.16),(2.85,.03,.34,.34),(2.1,.06,.46,.47),(1.3,.08,.48,.52),(.5,.07,.42,.46),(-.4,.05,.28,.31),(-1.6,.07,.19,.21),(-3.2,.1,.14,.15),(-4.6,.14,.1,.12),(-5.15,.15,.03,.05)],lambda p:OR if p.x>2.95 or -4.05<p.x<-3.55 else (YL if abs(p.z-.0)<.055 and p.x<2.9 else (w_ if p.z>-.16 else g_)),26,3)
    # 덮개와 조종사
    torso(b,[(2.55,.28,.05,.03),(2.35,.36,.24,.17),(1.8,.47,.34,.27),(1.1,.5,.34,.28),(.45,.45,.24,.2),(.0,.36,.05,.05)],lambda p:h('7fd0f5','glass'),22,3);b.tube([(1.62,math.cos(a)*.345,.47+math.sin(a)*.275) for a in np.linspace(.1,math.pi-.1,13)],.022,w_,6,cap=False);b.ball((1.3,0,.52),(.15,.15,.17),h('ff5a2c','gloss'),12,9);b.ball((1.4,0,.49),(.09,.11,.1),SKN,10,7)
    for s in(-1,1):
        air(b,s,lambda t:(.98-.32*t*t,1.72-1.1*t**1.15,.36+.2*t+.25*max(0,t-.93)*6),22,lambda t,q,up:OR if t>.86 else (YL if .8<t<.86 else (g_ if q>.8 and .3<t<.72 else (w_ if up else g_))),8);b.tube([(.3,s*.3,.33),(.3,s*.75,.38)],[.14,.02],w_,8)
        air(b,s,lambda t:(-4.72-.22*t,.74-.3*t,1.84+.05*t),6,lambda t,q,up:OR if t>.7 else (w_ if up else g_),6,.1,0,2.05);b.ball((-.3-.0,s*6.0,.44),(.0,.0,.0),w_,3,3) if 0 else None
    sect(b,[[(xa+(xb-xa)*(.5-.5*math.cos(a)),t*math.sin(a),z) for a in np.linspace(0,TAU,15)[:-1]] for z,xa,xb,t in((.18,-4.0,-5.3,.07),(.9,-4.35,-5.42,.07),(1.6,-4.62,-5.5,.055),(1.95,-4.78,-5.45,.04))],lambda p:YL if 1.0<p.z<1.25 else OR);b.ball((.9,0,-.42),(.2,.07,.16),h('2b2f38','rubber'),12,8);b.tube([(3.4,0,0),(3.7,0,0)],.012,h('8a929a','metal'),5)
@item('albatross',.4)
def _(b):
    w=h('fffdf8','fur');g=h('e6eaf0','fur');bk=h('39424f','fur');dk_=h('15110f','gloss')
    torso(b,[(2.42,.36,.02,.02),(2.3,.38,.16,.17),(1.95,.42,.34,.33),(1.55,.38,.35,.35),(1.15,.24,.38,.4),(.5,.06,.58,.56),(-.3,0,.64,.6),(-1.3,.03,.5,.46),(-2.2,.1,.28,.22),(-2.8,.14,.1,.07)],lambda p:mixc(w,g,ease(-1.2,-2.4,p.x)*.9+.25*ease(0,-.6,p.z)),26,3)
    b.tube(crv([(2.2,0,.38),(2.7,0,.36),(3.05,0,.33),(3.2,0,.24),(3.18,0,.12)],3),[.17,.14,.12,.11,.1,.085,.06,.02],h('ffb07a','gloss'),12);b.tube([(2.25,0,.3),(3.05,0,.25)],[.11,.05],h('f2946a','gloss'),8)
    for s in(-1,1):
        b.ball((2.08,s*.285,.53),(.085,.05,.09),dk_,12,9);b.ball((2.13,s*.325,.57),(.025,.016,.028),h('ffffff','glow'),6,5);b.ball((2.0,s*.25,.62),(.16,.08,.05),bk,10,6);b.ball((1.95,s*.3,.38),(.08,.05,.06),h('ffb0a0','fur'),8,6)
        def col(t,q,up):return (w if t<.1 or q<.2 and t<.5 else mixc(mixc(h('8a95a4','fur'),bk,ease(.1,.5,t)),bk,ease(.5,.9,q))) if up else (bk if t>.94 or q<.07 or q>.95 else w)
        air(b,s,lambda t:(.78+.55*math.sin(math.pi*min(1,t*1.9))*.55-1.5*max(0,t-.4)**1.7,1.5-1.02*t**1.25,.3+.38*math.sin(t*math.pi*.55)),26,col,8,.1,.2,10.1)
        for i in range(7):t=.5+i*.07;x0=.78-1.5*max(0,t-.4)**1.7;c=1.5-1.02*t**1.25;y=.2+10.1*t;z=.3+.38*math.sin(t*math.pi*.55);b.ball((x0-c*.96,s*y,z+.0),(.2,.3,.018),bk,7,4)
        b.ball((-2.1,s*.13,-.12),(.35,.07,.05),h('f2946a'),8,5)
    for i in range(5):a=(i-2)*.2;b.ball((-2.95-.1*math.cos(a*3),math.sin(a)*1.3,.13),(.55,.16,.03),mixc(w,bk,.0 if i in(1,3) else .55),9,5,M=Matrix.Rotation(-a,4,'Z'))
@item('swift',.4)
def _(b):
    c=h('3f6ac0','fur');d=h('284a94','fur');o=h('ff9a4a','fur');w=h('fff6e6','fur');dk_=h('15110f','gloss')
    torso(b,[(2.45,.12,.03,.03),(2.3,.15,.2,.19),(1.9,.2,.4,.37),(1.4,.14,.48,.44),(.7,.06,.52,.48),(-.2,.05,.44,.42),(-1.3,.08,.26,.26),(-2.3,.12,.1,.1)],lambda p:mixc(mixc(c,d,ease(.1,.5,p.z)),o if p.x>1.15 else w,ease(.06,-.06,p.z-.1*(p.x>1.6))),26,3);b.tube([(2.38,0,.14),(2.72,0,.07)],[.11,.012],dk_,9)
    for s in(-1,1):
        b.ball((2.04,s*.315,.3),(.1,.055,.105),dk_,12,9);b.ball((2.1,s*.36,.35),(.028,.018,.03),h('ffffff','glow'),6,5);b.ball((1.85,s*.36,.12),(.09,.05,.06),h('ff8a7a','fur'),8,6)
        air(b,s,lambda t:(1.0+.75*math.sin(math.pi*min(1,t*1.5))*.6-3.9*max(0,t-.22)**1.55,1.55-1.32*t**1.1,.24+.3*t),26,lambda t,q,up:mixc(c,d,ease(.25,.9,q)+.3*(int(q*6+t*3)%2)*(q>.5)) if up else (w if q<.45 and t<.7 else mixc(c,w,.35)),8,.1,.12,7.5)
        sect(b,[[(x+math.cos(a)*.0,y+math.cos(a)*wd,z+math.sin(a)*.03) for a in np.linspace(0,TAU,9)[:-1]] for x,y,z,wd in((-1.6,s*.06,.12,.13),(-2.3,s*.24,.12,.15),(-3.3,s*.55,.11,.1),(-4.6,s*1.0,.1,.015))],d,flip=True)
_w=h('fff8ee','gloss')
def nosnow(src):return re.sub(r"turn\(b,crv\(\[\(1\.0,16\.25\).*?\n","\n",src)
_i=_s.index("@item('light'");_j=_s.index("@item('wheel'");_c=_s[_i:_j];_c=_c.replace("turn(b,crv([(1.0,16.25),(.6,16.75),(.1,17.02)],3),sn,20,cap=(False,True))","None").replace(";rbox(b,M@V3((q+.14,0,z-.55)),(.3,.8,.14),.06,sn,1,M)","");_c=_c[:_c.index("rock2(b,5")]+"rock2(b,5,(6.0,5.2,2.4),(0,0,-1.5),('7f8a94','dcd6c8'),'8fb85a',34,20)\n";exec(_c)
@item('stack',1.6)
def _(b):
    # 바다에 선 바위기둥: 물결이 깎은 밑, 층이 진 옆, 풀 덮인 평평한 꼭대기
    for k,(x,y,r,H) in enumerate(((0,0,3.1,10.5),(4.9,1.4,1.9,5.6),(-4.3,.8,2.1,4.0))):
        def col(p,H=H):l=.5+.5*math.sin(p.z*2.3+1.8*nz(p*.3,1,2));q=mixc(mixc(h('b88f6a','stone'),h('f2dcb6'),l*.7+.35*nz(p*.8,1,2)),h('6f6258'),ease(1.6,.1,p.z)*.8);t=p.z/H+.05*nz(p*.8,1,2);q=mixc(q,h('9ad45f','leaf'),ease(.9,.96,t));q.m=MID['leaf'] if t>.93 else MID['stone'];return q
        P=[(1.25,-.5),(1.1,0),(.86,.07),(.9,.16),(1.0,.3),(.9,.42),(.96,.55),(.84,.7),(.9,.82),(.86,.93),(.72,.99),(.4,1.03),(.001,1.05)]
        turn(b,[(a*r,z*H) for a,z in crv(P,2)],col,30,(x,y,0),e=(1,.85),f=lambda a,z,x=x:1+.2*nz(V3((math.cos(a)*1.3+x,math.sin(a)*1.3,z*.14)),1,3)+.05*math.sin(a*9+z))
    for i in range(9):a=i*2.4;rock2(b,i+2,(.9,.8,.6),(math.cos(a)*5.4+.3,math.sin(a)*3.6,-.1),('7f766c','d8c8ae'),None,9,6)
cloud('cu0',[(0,0,.1,.3),(.32,.04,.04,.22),(-.32,-.02,.05,.23),(.13,-.06,.27,.2),(-.14,.05,.28,.22),(.5,0,-.02,.13),(-.52,.02,-.02,.14),(0,.02,.42,.15),(.22,.14,.14,.2),(-.2,-.15,.12,.2)],.03,.05,7,2200,-.05)
cloud('cu1',[(-.1,0,.12,.28),(.25,0,.1,.24),(-.36,.03,.02,.18),(.46,.04,0,.16),(-.05,-.05,.36,.2),(.16,.05,.3,.17),(.0,.02,.54,.13),(.02,.16,.1,.24)],.03,.05,7,2200,-.05)
cloud('cu2',[(0,0,.03,.22),(.3,0,.05,.2),(-.3,.02,.03,.2),(.15,-.04,.16,.15),(-.16,.03,.18,.16),(.52,.03,-.01,.12),(-.52,0,0,.12),(0,.14,.05,.2)],.028,.04,8,1600,-.05)
cloud('cb',[(0,0,.1,.3),(.28,.05,.08,.24),(-.26,0,.08,.25),(0,0,.42,.27),(.12,.05,.62,.24),(-.1,-.03,.72,.24),(.02,0,.95,.25),(.04,.02,1.14,.24),(.3,.02,1.24,.2,.5),(-.26,0,1.24,.2,.5),(.58,.04,1.28,.17,.42),(-.5,.02,1.28,.15,.42),(.84,.05,1.3,.13,.36),(1.06,.05,1.31,.09,.34),(0,.18,.5,.24),(.05,.15,1.24,.28,.42)],.034,.055,6,4200,-.05)
@item('le',.3,False)
def _(b):
    for z,r,k in((0,1,.1),(.15,.8,.085),(.28,.55,.07)):b.ball((0,0,z),(r,r*.72,k),lambda p,z=z,k=k:(min(1,max(0,(p.z-z+k)/(2*k))),)*3,36,10,lambda u:1+.03*math.sin(math.atan2(u.y,u.x)*3+z*9))
exec(_s[_s.index("bpy.ops.object.select_all(action='DESELECT')\nfor o in KEEP"):])
