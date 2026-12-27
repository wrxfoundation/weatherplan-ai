# 입체 지도 만들기. 나라 · 시도마다 두툼한 유리판을 세우고 그 위에 산맥을 돋운 뒤 비스듬히 내려다본 그림을 src/img/map-*.webp 로 만든다.
#   python tools/make-map.py <폴더> <world|krw|wx> <light|dark>     (pip install bpy shapely opencv-python-headless numpy pillow, 한 장에 2~4분)
# krw 를 만들면 가운데를 잘라 kr 도 함께 만든다. wx 는 예측게임 일기도의 바탕(game-map).  시험할 때는 Q=.5 SMP=12 OUT=/tmp/x 를 앞에 붙인다
# 폴더: c50m.json · c10m.json(world-atlas 2.0.2 의 나라 도형을 [{n:이름,p:다각형들}] 로 푼 것. Natural Earth, 퍼블릭 도메인)
#       kr_sido.json(korea-drilldown-svg-map 0.1.0 의 시 · 도 도형을 {이름:다각형들} 로 푼 것. 2026-02-01 기준 행정동 경계, MIT. 원자료는 행정안전부 공개자료를 가공한 admdongkor)
#       dem/world.npz · kr.npz · wx.npz(높낮이. tools/get-dem.py 가 Terrain Tiles 에서 받는다)
# 바깥 윤곽은 Natural Earth, 시 · 도 사이 금만 뒤의 자료를 쓴다.
# 구역 자리는 src/geo.mjs 의 식과 그대로 맞는다: 카메라가 TH 만큼 눕는 대신 도형을 위아래로 미리 늘려, 윗면이 평평한 지도의 자리에 놓인다(점 자리가 안 틀어진다)
import sys,os,json,math,time
import numpy as np,cv2,bpy
from PIL import Image
from mathutils import Vector
from shapely.geometry import Polygon,MultiPolygon
D,NAME,MODE=sys.argv[1:4];OUT=os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/img')
Q,SMP=float(os.environ.get('Q','1')),int(os.environ.get('SMP','20'));dk=MODE=='dark'
J=lambda f:json.load(open(os.path.join(D,f),encoding='utf8'))
W0,H0,VT,VB=1000,520,8,516
KE,KW_,KS,KN,KW=132.2,124.4,32.95,38.85,400
WIDE=1.84 # krw: 우리나라를 가운데 두고 좌우로 넓힌 그림(기억 쪽). src/geo.mjs 의 KRW 와 같은 값
if NAME=='krw':d=(KE-KW_)*(WIDE-1)/2;KE+=d;KW_-=d;KW*=WIDE
def world(ll):
    la,l=np.radians(ll[:,1]),np.radians(ll[:,0]);q=la*la;q2=q*q
    x=l*(.8707-.131979*q+q2*(-.013791+q2*(.003971*q-.001529*q2)));y=la*(1.007226+q*(.015085+q2*(-.044475+.028874*q-.005916*q2)))
    k=W0/(2*math.pi*.8707);return np.stack([W0/2+x*k,H0/2-y*k-VT],1)
kk=KW/((KE-KW_)*math.cos(math.radians(36)));KH=round((KN-KS)*kk)
if NAME=='wx':KW_,KE,KN,KS,KW=100,150,52,22,600;kk=600/(50*math.cos(math.radians(37)));KH=451 # 예측게임 일기도 바탕. tools/make-game-maps.py 의 범위와 같다
LC=math.cos(math.radians(37 if NAME=='wx' else 36))
korea=lambda ll:np.stack([(ll[:,0]-KW_)*LC*kk,(KN-ll[:,1])*kk],1)
def unwrap(r):# 날짜변경선을 넘는 고리는 경도를 이어 편다. 남극은 극점까지 닫는다
    r=np.array(r,float);d=np.diff(r[:,0]);r[1:,0]-=360*np.cumsum(np.round(d/360))
    if abs(r[-1,0]-r[0,0])>300:r=np.vstack([r,[r[-1,0],-90],[r[0,0],-90],r[0]])
    n=np.maximum(1,np.ceil(np.abs(np.diff(r,axis=0)).max(1)/2)).astype(int)
    return np.vstack([r[i]+(r[i+1]-r[i])*np.arange(k)[:,None]/k for i,k in enumerate(n)])
def cut(r,v,s):
    o=[]
    for a,b in zip(r,np.roll(r,-1,0)):
        ia,ib=(a[0]-v)*s>=0,(b[0]-v)*s>=0
        if ia:o.append(a)
        if ia!=ib:o.append(a+(b-a)*(v-a[0])/(b[0]-a[0]))
    return np.array(o).reshape(-1,2)
def paint(L,polys,proj,sc,v,wrap):
    for p in polys:
        for s in((-360,0,360) if wrap else (0,)):
            q=[]
            for r in p:
                r=unwrap(r) if wrap else np.array(r,float)
                if wrap:
                    r=r+[s,0]
                    if r[:,0].max()<=-180 or r[:,0].min()>=180:continue
                    r=cut(r,-180,1);r=cut(r,180,-1) if len(r)>2 else r
                if len(r)>2:q.append(np.round(proj(r)*sc*16).astype(np.int32))
            if q:cv2.fillPoly(L,q,v,shift=4)
# ── 구역 번호 그림
SS=4
def world_labels(px):
    sc=px*SS/W0;L=np.zeros((round((VB-VT)*sc),px*SS),np.int32)
    C=J('c50m.json');same={'Somaliland':'Somalia','N. Cyprus':'Cyprus'};ids={}
    crimea=None
    for c in C:
        if c['n']=='Russia':# 크림반도는 우크라이나로 그린다
            for p in c['p']:
                a=np.array(p[0])
                if 32<a[:,0].min()and a[:,0].max()<37 and 44<a[:,1].min()and a[:,1].max()<46.5:crimea=p
            assert crimea is not None;c['p'].remove(crimea)
    for c in C:
        if c['n']=='Ukraine':c['p'].append(crimea)
        i=ids.setdefault(same.get(c['n'],c['n']),len(ids)+1);paint(L,c['p'],world,sc,i,True)
    return L,L>0
def wx_labels(px):
    sc=px*SS/KW;L=np.zeros((round(KH*sc),px*SS),np.int32)
    for i,c in enumerate(J('c10m.json')):
        a=np.concatenate([np.array(r) for p in c['p'] for r in p])
        if a[:,0].max()>KW_-1 and a[:,0].min()<KE+1 and a[:,1].max()>KS-1 and a[:,1].min()<KN+1:paint(L,c['p'],korea,sc,1+i,False)
    return L,L>0
def korea_labels(px):
    sc=px*SS/KW;L=np.zeros((round(KH*sc),px*SS),np.int32);C=J('c10m.json');S=J('kr_sido.json')
    for i,c in enumerate(x for x in C if x['n']!='South Korea'):
        a=np.concatenate([np.array(r) for p in c['p'] for r in p])
        if a[:,0].max()>KW_-1 and a[:,0].min()<KE+1 and a[:,1].max()>KS-1 and a[:,1].min()<KN+1:paint(L,c['p'],korea,sc,100+i,False)
    sk=np.zeros_like(L);paint(sk,next(x for x in C if x['n']=='South Korea')['p'],korea,sc,1,False)
    # 시 · 도 자료는 해안선이 조금 달라서, 땅마다 가장 가까운 시 · 도의 번호를 준다. 광주와 전남은 2026-07-01 에 전남광주통합특별시로 합쳤다
    T=np.zeros_like(L);same={'광주광역시':'전라남도'};names=list(S)
    for k,ps in S.items():paint(T,ps,korea,sc,names.index(same.get(k,k))+1,False)
    _,idx=cv2.distanceTransformWithLabels((T==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    lut=np.zeros(idx.max()+1,np.int32);lut[idx[T>0]]=T[T>0];N=lut[idx]
    L=np.where(sk>0,N,L);return L,(L>0)&(L<100)
# 톱니 같은 해안선은 유리를 깎은 것처럼 보이지 않는다. 구역마다 윤곽만 살짝 둥글린다(자리는 그대로)
def smooth(L,sg):
    out=np.zeros_like(L);best=np.full(L.shape,.42,np.float32);p=int(sg*4)
    ys,xs=np.nonzero(L);v=L[ys,xs];o=np.argsort(v,kind='stable');ys,xs,v=ys[o],xs[o],v[o];st=np.r_[0,np.nonzero(np.diff(v))[0]+1,len(v)]
    for a,b in zip(st[:-1],st[1:]):
        y0,y1,x0,x1=max(0,ys[a:b].min()-p),ys[a:b].max()+p+1,max(0,xs[a:b].min()-p),xs[a:b].max()+p+1
        m=cv2.GaussianBlur((L[y0:y1,x0:x1]==v[a]).astype(np.float32),(0,0),sg,borderType=cv2.BORDER_REPLICATE)
        B=best[y0:y1,x0:x1];w=m>B;B[w]=m[w];out[y0:y1,x0:x1][w]=v[a]
    return out
kr=NAME!='world';wx=NAME=='wx';px=1800 if wx else 2160;H=round(KH*px/KW) if kr else round((VB-VT)*px/W0)
# 크기는 화면 px. sg 윤곽을 고르는 정도, gap 틈, rd 모서리 둥글기, T 두께, bv 윗모서리 깎기, mn 이보다 작은 섬은 뺀다
# a 테두리의 짙은 선, b 그 안쪽 밝은 선, hi 산 높이, lo 산줄기만 남기려고 빼는 넓은 높낮이의 너비, e0 이만큼 울퉁불퉁한 곳부터 산으로 친다(m)
P=dict(sg=1.0,gap=.7,rd=.5,T=36,bv=.9,mn=7,a=1.5,b=1.5,hi=15,lo=16,e0=(130,520)) if not kr else dict(sg=1.6,gap=.8,rd=1,T=44,bv=1.2,mn=20,a=1.8,b=1.8,hi=10,lo=18,e0=(45,300)) if wx else dict(sg=2.6,gap=1.5,rd=1.4,T=76,bv=2.6,mn=50,a=3.2,b=2.6,hi=21,lo=46,e0=(50,190))
TH,U=math.radians(38),.01
c=lambda *v:np.array(v,np.float32)
def pieces():
    L=smooth((wx_labels if wx else korea_labels if kr else world_labels)(px)[0].astype(np.int32),P['sg']*SS);M=80*SS;L=cv2.copyMakeBorder(L,M,M,M,M,cv2.BORDER_REPLICATE);o=[]
    if kr and not wx:# 울릉도와 독도는 고르면 사라지니 조금 키워 놓는다
        for la,lo,rr in((37.5,130.87,11),(37.24,131.87,8)):x,y=korea(np.array([[lo,la]]))[0]*px/KW*SS+M;cv2.circle(L,(round(x),round(y)),rr*SS,1,-1)
    for v in np.unique(L)[1:]:
        ys,xs=np.nonzero(L==v);y0,x0=max(ys.min()-2,0),max(xs.min()-2,0)
        cs,h=cv2.findContours(cv2.copyMakeBorder((L[y0:ys.max()+3,x0:xs.max()+3]==v).astype(np.uint8),1,1,1,1,cv2.BORDER_CONSTANT),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
        f=lambda a:(a[:,0].astype(float)+[x0-1-M,y0-1-M])/SS
        for i,a in enumerate(cs):
            if h[0][i][3]>=0 or len(a)<8:continue
            hs=[];j=h[0][i][2]
            while j>=0:
                if len(cs[j])>40:hs.append(f(cs[j]))
                j=h[0][j][0]
            p=Polygon(f(a),hs).buffer(0);r=P['rd'] if p.area>400 else .4;s=p.buffer(-P['gap']-r).buffer(r)
            if s.is_empty or s.area<p.area*.35:s=p.buffer(-P['gap']*.5)
            s=s.simplify(.35 if kr and not wx else .22);o+=[(int(v),t) for t in(s.geoms if isinstance(s,MultiPolygon) else [s]) if t.area>P['mn']]
    return o
def chaikin(a,n):
    a=np.array(a)[:-1]
    for _ in range(n):b=np.roll(a,-1,0);a=np.stack([a*.75+b*.25,a*.25+b*.75],1).reshape(-1,2)
    return a
def lin(v):x=np.clip(np.array(v,float),0,255)/255;return(*np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4).tolist(),1)
# 빛깔: 자리마다 하늘빛 · 옥빛 · 연둣빛 · 살구빛에서 고르되 한 덩어리는 한 색이다
def palette():
    if kr:
        s=KW/400;cx=lambda v:.5+(v-.5)/s
        B=[(cx(.36),.16,.2/s,.24,'mint',.9),(cx(.60),.22,.2/s,.2,'sky',.9),(cx(.30),.42,.16/s,.16,'sky',.8),(cx(.62),.44,.17/s,.17,'aqua',.9),(cx(.40),.33,.09/s,.10,'lime',.75),(cx(.30),.66,.17/s,.13,'aqua',1),(cx(.50),.60,.13/s,.12,'mint',.9),(cx(.62),.57,.15/s,.13,'lime',1.2),(cx(.635),.585,.08/s,.07,'apri',1.3),(cx(.27),.93,.10/s,.08,'mint',.9),(cx(.80),.85,.3/s,.2,'sky',.6)]
    else:B=[(.16,.18,.12,.2,'aqua',.9),(.24,.32,.10,.12,'mint',.8),(.33,.62,.09,.2,'mint',.9),(.30,.5,.06,.1,'lime',.6),(.50,.28,.07,.1,'aqua',.8),(.555,.47,.10,.17,'lime',1.0),(.56,.50,.055,.09,'apri',.85),(.57,.66,.08,.12,'mint',.7),(.70,.18,.16,.16,'sky',.8),(.78,.36,.10,.12,'aqua',.9),(.83,.52,.08,.1,'lime',.5),(.88,.66,.09,.12,'mint',.85),(.38,.12,.08,.12,'sky',.9),(.6,.97,.3,.08,'sky',.9)]
    C=dict(base=c(150,188,212),sky=c(126,172,202),aqua=c(124,184,194),mint=c(138,196,178),lime=c(172,206,164),apri=c(226,184,150)) if not dk else dict(base=c(66,98,120),sky=c(64,98,126),aqua=c(54,106,116),mint=c(58,112,102),lime=c(88,120,94),apri=c(136,100,80))
    return([],dict(base=c(150,194,194) if not dk else c(66,104,102))) if wx else(B,C) # 일기도 바탕은 선이 잘 보이게 한 색
def tint(x,y,B,C):
    F=C['base'].copy()
    for a,b,r1,r2,k,al in B:t=min(.92,math.exp(-(((x-a)/r1)**2+((y-b)/r2)**2))*al*.85);F=F*(1-t)+C[k]*t
    return F
def node(m,k,**kw):
    n=m.node_tree.nodes.new('ShaderNode'+k)
    for a,b in kw.items():setattr(n,a,b)
    return n
DT=c(-14,2,2)
def deep(k,m):l=k@c(.3,.59,.11);return np.clip((l+(k-l)*(1.95 if not dk else 1.7))*m+DT,0,255)# 같은 빛깔의 짙은 유리
def links(m):
    l=m.node_tree.links.new
    def ramp(s,a,b_,y0,y1):n=node(m,'MapRange');[n.inputs[k].default_value.__class__ and setattr(n.inputs[k],'default_value',v) for k,v in(('From Min',a),('From Max',b_),('To Min',y0),('To Max',y1))];l(s,n.inputs[0]);return n.outputs[0]
    def out(b,col,k):# 그림자에도 유리의 색이 묻는다
        tr=node(m,'BsdfTransparent');tr.inputs[0].default_value=lin(col);mx=node(m,'MixShader');mu=node(m,'Math',operation='MULTIPLY');mu.inputs[1].default_value=k;l(node(m,'LightPath').outputs['Is Shadow Ray'],mu.inputs[0]);l(mu.outputs[0],mx.inputs[0]);l(b.outputs[0],mx.inputs[1]);l(tr.outputs[0],mx.inputs[2]);l(mx.outputs[0],m.node_tree.nodes['Material Output'].inputs['Surface'])
    return l,ramp,out
def side(col,far,T):# 옆면: 짙고 매끈한 유리. 위 모서리는 짙고, 바로 아래에 빛이 고인 띠, 바닥으로 갈수록 환하다
    m=bpy.data.materials.new('g');m.use_nodes=True;l,ramp,out=links(m);b=m.node_tree.nodes['Principled BSDF'];D_=deep(col,.62 if not dk else .8);L_=deep(col,1.0 if not dk else 1.15)
    if far:D_,L_=D_*.35+col*.65,L_*.3+col*.7
    po=node(m,'SeparateXYZ');l(node(m,'NewGeometry').outputs['Position'],po.inputs[0]);cr=node(m,'ValToRGB');l(ramp(po.outputs[2],0,T*U,0,1),cr.inputs[0]);e=cr.color_ramp.elements
    st=[(0,L_*.55+c(255,255,255)*.45 if not dk else L_*1.25),(.16,L_),(.55,D_*.75+L_*.25),(.82,D_),(.875,L_*.6+c(255,255,255)*.4 if not dk else L_*1.35),(.93,D_*.9)]
    while len(e)<len(st):e.new(.5)
    for q,(a,k) in zip(e,st):q.position=a;q.color=lin(k)
    l(cr.outputs[0],b.inputs['Base Color']);l(cr.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.22 if not dk else .12;b.inputs['Roughness'].default_value=.16;b.inputs['Specular IOR Level'].default_value=.75;out(b,L_*.4+c(150,160,165)*.5,.5);return m
def topmat():# 윗면: 서리 낀 무광 유리. 빛깔은 꼭짓점마다 칠해 둔 것을 쓴다
    m=bpy.data.materials.new('t');m.use_nodes=True;l,ramp,out=links(m);b=m.node_tree.nodes['Principled BSDF'];a=node(m,'Attribute',attribute_name='Col');l(a.outputs['Color'],b.inputs['Base Color']);l(a.outputs['Color'],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.16 if not dk else .06;b.inputs['Roughness'].default_value=.5;b.inputs['Specular IOR Level'].default_value=.25;out(b,c(225,240,242),.55);return m
ss=lambda v,a,b:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def elev(w,h,g,pd):# 그림의 칸마다 땅의 높이(m)
    z=np.load(os.path.join(D,'dem','world.npz' if not kr else NAME.replace('krw','kr')+'.npz'));e=z['h'].astype(np.float32);N=256*2**int(z['z']);X,Y=np.meshgrid((np.arange(w)+.5)/g-pd,(np.arange(h)+.5)/g-pd)
    if kr:lo=KW_+X/px*KW/kk/LC;la=KN-Y/px*KW/kk
    else:
        t=np.linspace(-89.9,89.9,3600);y=world(np.stack([0*t,t],1))[:,1];la=np.interp(Y*W0/px,y[::-1],t[::-1]);x1=world(np.stack([0*t+1,t],1))[:,0]-W0/2;lo=(X*W0/px-W0/2)/np.interp(la,t,x1)
    la=np.radians(np.clip(la,-84.9,84.9));mx=(lo+180)/360*N-int(z['x0'])*256-.5;my=(1-np.arcsinh(np.tan(la))/math.pi)/2*N-int(z['y0'])*256-.5
    e=cv2.GaussianBlur(np.clip(e,0,7000),(0,0),1.25 if kr and not wx else 1.2 if wx else .8);return cv2.remap(e,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def tops(it):# it: (도형, 높이, 빛깔, 멀리 있는 땅인지). 모든 윗면을 고운 그물 하나로 만들고 산맥을 돋운다
    G=1.5 if not kr else 1;G*=max(Q,.5);pd=40;w,h=round((px+pd*2)*G),round((H+pd*2)*G);S=3;Lb=np.zeros((h*S,w*S),np.int32)
    for i,(p,*_) in enumerate(it):
        q=lambda r:np.round((np.array(r.coords)+pd)*G*S*16).astype(np.int32);cv2.fillPoly(Lb,[q(r) for r in [p.exterior,*p.interiors]],i+1,shift=4)
    d=cv2.resize(cv2.distanceTransform((Lb>0).astype(np.uint8),cv2.DIST_L2,5),(w,h),interpolation=cv2.INTER_AREA)/S/G;Lb=Lb[S//2::S,S//2::S];on=(Lb>0)&(d>P['bv']*.75)
    e=elev(w,h,G,pd);sg=lambda a,v:cv2.GaussianBlur(a,(0,0),v*G);hp=e-sg(e,P['lo']);am=np.sqrt(sg(hp*hp,P['lo']*.55));k=ss(am,*P['e0']);T=np.r_[0,[i[1] for i in it]][Lb];far=np.r_[False,[i[3] for i in it]][Lb]
    # 산줄기만 남기고 들판은 매끈하게. 테두리 가까이에서는 낮춰 테두리 선을 살린다
    rel=np.clip(hp/(am+P['e0'][0])*.5+.45,0,1.6)*k*np.clip(am/P['e0'][1],.45,1.25);rel=rel*ss(d,P['a']+P['b'],P['a']+P['b']+(7 if kr and not wx else 4))*np.where(far,.5,1);z=rel*P['hi']
    K=np.vstack([c(0,0,0)[None],np.array([i[2] for i in it],np.float32)])[Lb];lum=(K@c(.3,.59,.11))[...,None]
    if not dk:top=(lum+(K-lum)*1.35)*.62+c(255,255,255)*.38;rim=np.clip((lum+(K-lum)*1.95)*.60+DT,0,255);hl=top*.3+c(255,255,255)*.7;pk=c(252,255,255)
    else:top=K*1.0;rim=np.clip((lum+(K-lum)*1.7)*.5,0,255);hl=K*1.6+20;pk=K*1.7+30
    a,b=P['a'],P['b'];f=lambda v:v[...,None];C_=top*(1-f(.16*np.exp(-np.maximum(d-a-b,0)/(5*b))));C_=C_+(pk-C_)*f(np.clip(rel*.62-.1,0,.55 if kr else .7));C_=C_+(hl-C_)*f(ss(d,a*.8,a*1.25)*(1-ss(d,a+b*.7,a+b*1.2))*.9);C_=rim+(C_-rim)*f(ss(d,a*.7,a*1.2));C_=np.where(far[...,None],C_*.55+top*.45,C_)
    x=np.clip(C_,0,255)/255;x=np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)
    id_=np.full((h,w),-1,np.int64);id_[on]=np.arange(on.sum());ys,xs=np.nonzero(on);Z=T*U+z*U+.002;cs=1/math.cos(TH)
    V=np.stack([((xs+.5)/G-pd-px/2)*U,(H/2+pd-(ys+.5)/G)*U*cs-T[on]*U*math.tan(TH),Z[on]],1).astype(np.float32)
    same=lambda A:(A[:-1,:-1]==A[1:,1:])&(A[:-1,:-1]==A[:-1,1:])&(A[:-1,:-1]==A[1:,:-1]);sq=on[:-1,:-1]&on[1:,1:]&on[:-1,1:]&on[1:,:-1]&same(Lb)
    F=np.stack([id_[1:,:-1][sq],id_[1:,1:][sq],id_[:-1,1:][sq],id_[:-1,:-1][sq]],1).astype(np.int32);me=bpy.data.meshes.new('t');n=len(F)
    me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel());me.loops.add(n*4);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(n);me.polygons.foreach_set('loop_start',np.arange(n,dtype=np.int32)*4);me.polygons.foreach_set('use_smooth',np.ones(n,bool))
    at=me.color_attributes.new('Col','FLOAT_COLOR','POINT');at.data.foreach_set('color',np.concatenate([x[on],np.ones((len(V),1))],1).astype(np.float32).ravel());me.update();me.materials.append(topmat());return me
def finish(im,g=2.2,w=.96,s=.82):# 밝은 화면 판은 어둡고 차분하게 마무리한다(12/28 서우 「너무 밝음」)
    x=np.clip(np.asarray(im,np.float32)/255/w,0,1)**g;l=(x@c(.3,.59,.11))[...,None];return Image.fromarray((np.clip(l+(x-l)*s,0,1)*255+.5).astype(np.uint8))
def studio(w,bg):# 옆면에만 비치는 세로 조명. 유리 결이 생긴다
    l=w.node_tree.links.new;n=lambda k,**a:node(w,k,**a);g=n('Background');g.inputs[1].default_value=1.5 if not dk else .8;wv=n('TexWave',wave_type='BANDS',bands_direction='X');wv.inputs['Scale'].default_value=1.7;wv.inputs['Distortion'].default_value=2.5;cr=n('ValToRGB');cr.color_ramp.elements[0].position=.35;cr.color_ramp.elements[1].position=.8;cr.color_ramp.elements[0].color=(.10,.14,.17,1);l(n('TexCoord').outputs['Generated'],wv.inputs['Vector']);l(wv.outputs[0],cr.inputs[0]);l(cr.outputs[0],g.inputs[0])
    mx=n('MixShader');l(n('LightPath').outputs['Is Glossy Ray'],mx.inputs[0]);l(bg.outputs[0],mx.inputs[1]);l(g.outputs[0],mx.inputs[2]);l(mx.outputs[0],w.node_tree.nodes['World Output'].inputs['Surface'])
def main():
    t0=time.time();bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;put=lambda n,d:(o:=bpy.data.objects.new(n,d),sc.collection.objects.link(o))[0]
    ps=pieces();B,C=palette();cs=1/math.cos(TH);ms,big,tot,it={},{},{},[]
    for v,p in ps:t=tot.setdefault(v,[0,0,0]);t[0]+=p.area;t[1]+=p.centroid.x*p.area;t[2]+=p.centroid.y*p.area;big[v]=max(big.get(v,0),p.area)
    sd={}
    for v,p in ps:
        far=kr and not wx and v>=100
        if v not in ms:
            t=tot[v];k=tint(t[1]/t[0]/px,t[2]/t[0]/H,B,C);ms[v]=(k if not far else k*.3+c(200,212,220)*.7) if not dk else (k if not far else k*.4+c(40,54,64)*.6)
        # 떨어진 작은 섬은 낮게 둔다. 제 높이로 세우면 기둥처럼 보인다
        z=math.sqrt(p.area);T=P['T']*(1 if p.area>(.12 if kr else .5)*big[v] and z>(24 if kr else 16) else min(1,.22+z/(190 if kr else 95)))*(.45 if far else 1);bv=min(P['bv'],z*.12)*U;it.append((p,T,ms[v],far))
        cu=bpy.data.curves.new('c','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=T/2*U-bv;cu.bevel_depth=bv;cu.bevel_resolution=2;cu.offset=-bv*.9
        for r in[p.exterior,*p.interiors]:
            a=chaikin(r.coords,2 if kr and not wx else 1);s=cu.splines.new('POLY');s.points.add(len(a)-1);s.points.foreach_set('co',np.stack([(a[:,0]-px/2)*U,(H/2-a[:,1])*U*cs,0*a[:,0],0*a[:,0]+1],1).astype(np.float32).ravel());s.use_cyclic_u=True
        cu.materials.append(sd.setdefault((v,round(T)),None) or sd.__setitem__((v,round(T)),side(ms[v],far,T)) or sd[(v,round(T))]);put('c',cu).location=(0,-T*U*math.tan(TH),T/2*U)
    put('t',tops(it))
    me=bpy.data.meshes.new('f');me.from_pydata([(-60,-60,0),(60,-60,0),(60,60,0),(-60,60,0)],[],[(0,1,2,3)]);put('f',me);m=bpy.data.materials.new('s');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin((224,236,244) if not dk else (44,62,72));b.inputs['Roughness'].default_value=.8;me.materials.append(m)
    ca=bpy.data.cameras.new('c');ca.type='ORTHO';ca.ortho_scale=px*U;ca.clip_end=500;co=put('c',ca);sc.camera=co;co.rotation_euler=(TH,0,0);co.location=(0,-40*math.sin(TH),40*math.cos(TH))
    # 왼쪽 위에서 드는 창가의 햇빛
    su=bpy.data.lights.new('s','SUN');su.energy=2.6 if not dk else 2.3;su.angle=math.radians(11);su.color=(1,.955,.88) if not dk else (.80,.92,1);put('s',su).rotation_euler=Vector((.62,-.42,-.72)).to_track_quat('-Z','Y').to_euler()
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=lin((222,234,244));studio(w,bg);bg.inputs[1].default_value=.44 if not dk else .34
    r=sc.render;r.engine='CYCLES';cy=sc.cycles;cy.device='CPU';cy.samples=SMP;cy.use_denoising=True;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.05;cy.max_bounces=6
    r.resolution_x,r.resolution_y=round(px*Q),round(H*Q);sc.view_settings.view_transform='Standard';sc.view_settings.look='None';r.image_settings.file_format='PNG';f=os.path.join(OUT,f'_{NAME}-{MODE}.png');r.filepath=f;bpy.ops.render.render(write_still=True)
    im=Image.open(f).convert('RGB') if dk else finish(Image.open(f).convert('RGB'));os.remove(f);sx='-d' if dk else ''
    def save(a,n):g=os.path.join(OUT,f'{n}{sx}.webp');a.save(g,quality=88,method=5);print(g,a.size,os.path.getsize(g)//1024,'KB')
    save(im,'game-map' if wx else 'map-'+NAME)
    if NAME=='krw':W,h=im.size;d=W*(1-1/WIDE)/2;save(im.resize((1120,round(1120*KH/(KW/WIDE))),Image.LANCZOS,(d,0,W-d,h)),'map-kr')
    print(round(time.time()-t0),'초')
if __name__=='__main__':main()
