# 유리 조약돌 지도 만들기. 나라 · 시도 구역을 바닷가 유리처럼 둥글게 깎인 뿌연 유리 덩어리로 그려 src/img/map-*.webp 를 만든다(한 장에 5~15초).
#   python tools/make-map.py <폴더> <kr|krw|world> <light|dark>     (pip install opencv-python-headless numpy pillow)
# 폴더: c50m.json · c10m.json(world-atlas 2.0.2 의 나라 도형을 [{n:이름,p:다각형들}] 로 푼 것. Natural Earth, 퍼블릭 도메인)
#       kr_sido.json(korea-drilldown-svg-map 0.1.0 의 시 · 도 도형을 {이름:다각형들} 로 푼 것. 2026-02-01 기준 행정동 경계, MIT. 원자료는 행정안전부 공개자료를 가공한 admdongkor)
# 바깥 윤곽은 Natural Earth, 시 · 도 사이 금만 뒤의 자료를 쓴다.
# 윗면은 src/geo.mjs 의 식과 그대로 맞고(점 자리가 안 틀어진다) 옆면만 남쪽으로 보인다. 화면의 .tm0 유리 칸과 같은 빛이다:
# 왼쪽 위 모서리에 색이 고이고, 오른쪽 아래 모서리와 옆면으로 빛이 모여 앞면보다 밝다. 구역 사이는 어두운 금이 아니라 빛이 고인 틈으로 나눈다
import sys,os,json,math,time
import numpy as np,cv2
from PIL import Image
D,NAME,MODE=sys.argv[1:4];OUT=os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/img')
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
korea=lambda ll:np.stack([(ll[:,0]-KW_)*math.cos(math.radians(36))*kk,(KN-ll[:,1])*kk],1)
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
kr=NAME!='world';px=1120 if NAME=='kr' else 2160;H=round(KH*px/KW) if kr else round((VB-VT)*px/W0)
P=dict(gap=3,R=44,T=30,sg=8,sh=34) if kr else dict(gap=1,R=9,T=11,sg=2,sh=14)
G=2 # 셈하는 배율
def blur(a,s):return cv2.GaussianBlur(a,(0,0),s) if s<12 else cv2.resize(cv2.GaussianBlur(cv2.resize(a,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),s/4),(a.shape[1],a.shape[0]),interpolation=cv2.INTER_LINEAR)
c=lambda *v:np.array(v,np.float32)
def shade():
    t0=time.time();L=(korea_labels if kr else world_labels)(px)[0];L=smooth(L,P['sg']*SS)[::SS//G,::SS//G].astype(np.int32);L=smooth(L,P['sg']*G*.8)
    n,cc,st,_=cv2.connectedComponentsWithStats((L>0).astype(np.uint8),connectivity=4);L[(st[:,4]/G/G<(260 if kr else 24))[cc]]=0 # 점처럼 남은 섬은 뺀다
    if kr:# 울릉도와 독도는 둥글리면 사라지니 뒤에 조금 키워 놓는다
        for la,lo,rr in((37.5,130.87,10),(37.24,131.87,7)):x,y=korea(np.array([[lo,la]]))[0]*px/KW*G;cv2.circle(L,(round(x),round(y)),rr*G,1,-1)
    M=60*G;L=cv2.copyMakeBorder(L.astype(np.int32),M,M,M,M,cv2.BORDER_REPLICATE);h,w=L.shape
    e=np.zeros(L.shape,bool);v=L[1:]!=L[:-1];q=L[:,1:]!=L[:,:-1];e[1:]|=v;e[:-1]|=v;e[:,1:]|=q;e[:,:-1]|=q
    d=cv2.distanceTransform(((L>0)&~e).astype(np.uint8),cv2.DIST_L2,5)/G-P['gap'] # 화면 px 단위의 안쪽 거리
    n,cc,st,_=cv2.connectedComponentsWithStats((d>0).astype(np.uint8),connectivity=4);ar=st[:,4]/G/G;ar[0]=0
    d[(ar<(30 if kr else 9))[cc]]=-9
    A=np.clip(d*G/1.5+.5,0,1) # 가장자리를 매끈하게
    top=d>0;size=np.sqrt(ar)[cc] # 조각 크기
    far=(L>=100)&kr
    T=np.minimum(P['T'],size*(.32 if kr else .3))*np.where(far,.45,1);T[~top]=0
    # 옆면: 위로 올라가 처음 만나는 윗면까지의 거리
    ys=np.arange(h)[:,None]*np.ones((1,w),np.int32);last=np.maximum.accumulate(np.where(top,ys,-10**6),0);up=(ys-last)/G
    li=np.clip(last,0,h-1);xi=np.arange(w)[None,:]*np.ones((h,1),np.int32);Ts=T[li,xi];Ts=np.where(last<0,0,Ts)
    # 두께가 옆 조각으로 갑자기 바뀌지 않게
    side=np.clip((Ts-up)*G/1.5+.5,0,1)*(Ts>0);sf=np.clip(up/np.maximum(Ts,.1),0,1) # 0 윗모서리, 1 바닥
    farS=far[li,xi]
    # 빛깔: 유리 뒤에 놓인 하늘빛 · 옥빛 · 연둣빛 · 살구빛이 번져 비친다
    dk=MODE=='dark'
    yy,xx=np.mgrid[0:h:8,0:w:8].astype(np.float32);X=(xx-M)/(w-2*M);Y=(yy-M)/(h-2*M)
    if kr:
        s=KW/400;cx=lambda v:.5+(v-.5)/s
        B=[(cx(.36),.16,.2/s,.24,'mint',.9),(cx(.60),.22,.2/s,.2,'sky',.9),(cx(.30),.42,.16/s,.16,'sky',.8),(cx(.62),.44,.17/s,.17,'aqua',.9),(cx(.40),.33,.09/s,.10,'lime',.75),(cx(.30),.66,.17/s,.13,'aqua',1),(cx(.50),.60,.13/s,.12,'mint',.9),(cx(.62),.57,.15/s,.13,'lime',1.2),(cx(.635),.585,.08/s,.07,'apri',1.3),(cx(.27),.93,.10/s,.08,'mint',.9),(cx(.80),.85,.3/s,.2,'sky',.6)]
    else:B=[(.16,.18,.12,.2,'aqua',.9),(.24,.32,.10,.12,'mint',.8),(.33,.62,.09,.2,'mint',.9),(.30,.5,.06,.1,'lime',.6),(.50,.28,.07,.1,'aqua',.8),(.555,.47,.10,.17,'lime',1.0),(.56,.50,.055,.09,'apri',.85),(.57,.66,.08,.12,'mint',.7),(.70,.18,.16,.16,'sky',.8),(.78,.36,.10,.12,'aqua',.9),(.83,.52,.08,.1,'lime',.5),(.88,.66,.09,.12,'mint',.85),(.38,.12,.08,.12,'sky',.9),(.6,.97,.3,.08,'sky',.9)]
    C=dict(base=c(158,206,235),sky=c(120,184,228),aqua=c(108,200,210),mint=c(122,212,184),lime=c(196,226,130),apri=c(252,190,146)) if not dk else dict(base=c(72,112,138),sky=c(66,112,150),aqua=c(52,124,132),mint=c(62,134,118),lime=c(118,142,78),apri=c(166,112,84))
    F=np.zeros(X.shape+(3,),np.float32)+C['base']
    for a,b,r1,r2,k,al in B:
        m=(np.exp(-(((X-a)/r1)**2+((Y-b)/r2)**2))*al*(.6 if k in('lime','apri') else .85)).clip(0,.92)[...,None];F=F*(1-m)+C[k]*m
    F=cv2.resize(F,(w,h),interpolation=cv2.INTER_CUBIC)
    sea=c(234,244,250) if not dk else c(23,33,38) # style.css 의 --sea. 바꾸면 여기도 바꾼다
    F=np.where(farS[...,None]|far[...,None],F*.0+(sea*.62+C['base']*.38),F)
    wh=c(255,255,255);lit=wh if not dk else c(196,232,240)
    # 윗면의 둥근 모서리
    R=np.minimum(P['R'],np.maximum(size*.36,1.5));R=np.where(top,R,1);u=np.clip(d/R,0,1);hh=np.sqrt(np.clip(1-(1-u)**2,0,1)).astype(np.float32);hh=blur(hh,P['R']*G*.16)
    gx=cv2.Sobel(hh,cv2.CV_32F,1,0,ksize=3)/8*R*G;gy=cv2.Sobel(hh,cv2.CV_32F,0,1,ksize=3)/8*R*G # 밖에서 안으로 오르는 기울기
    lx,ly=.5,.866;f=np.clip(gx*lx+gy*ly,-1.4,1.4) # +: 빛(왼쪽 위)을 보는 모서리, -: 빛이 빠져나오는 모서리
    ds=cv2.distanceTransform((L>0).astype(np.uint8),cv2.DIST_L2,5)/G-P['gap'];ink=1-(.22 if kr else .5)*blur(np.clip((ds-d-1)/4,0,1).astype(np.float32),2*G) # 이웃과 맞닿은 모서리는 바닷가보다 얕게
    f=f*ink;lp,ln=np.clip(f,0,1),np.clip(-f,0,1);sl=np.clip(np.hypot(gx,gy),0,1)
    big=blur(np.where(top,1,0).astype(np.float32),P['R']*G*1.6) # 덩어리 속: 가운데는 옅고 가장자리로 갈수록 진하다
    core=np.clip((d/R-.6)/3,0,1)
    deepc=F*(.80 if not dk else .72)-(c(18,4,0) if not dk else c(6,0,0))
    Tp=F+(lit-F)*(.22*core)[...,None]                    # 속이 맑다
    Tp=Tp+(deepc-Tp)*(np.clip(lp*1.1,0,1)*.55*(1-.5*u))[...,None] # 빛 쪽 가장자리는 색이 고인다
    Tp=Tp+(lit-Tp)*(blur((ln**1.7).astype(np.float32),P['R']*G*.1)*(.78 if not dk else .4))[...,None]   # 반대쪽 가장자리로 빛이 모인다
    sheen=np.exp(-((u-.62)/.2)**2)*np.clip(f+.12,0,1);sheen=blur(sheen.astype(np.float32),P['R']*G*.16)
    Tp=Tp+(lit-Tp)*np.clip(sheen*(1.0 if not dk else .6),0,.42)[...,None]    # 뿌연 표면에 넓게 번진 반사
    rim=np.exp(-((d-.9)/.8)**2)*top;Tp=Tp+(lit-Tp)*(rim*(.12+.5*ln+.1*lp)*(1 if not dk else .55)*ink)[...,None]
    # 옆면: 앞면보다 밝고 투명하다
    Sc=F+(lit-F)*(.46 if not dk else .16);mid=np.exp(-((sf-.5)/.28)**2);Sc=Sc+(F-Sc)*(mid*.55)[...,None]
    Sc=Sc+(lit-Sc)*(np.exp(-((sf-1)/.16)**2)*(.75 if not dk else .5)+np.exp(-(sf/.12)**2)*(.6 if not dk else .35))[...,None].clip(0,1)
    # 바닥: 색이 묻은 부드러운 그림자와 유리를 지나온 빛
    body=np.maximum(A*top,side).astype(np.float32);hw=np.where(farS|far,.4,1).astype(np.float32)*body;sh=P['sh']*G
    def sft(a,dx,dy,s):return blur(cv2.warpAffine(a,np.float32([[1,0,dx*G],[0,1,dy*G]]),(w,h),borderMode=cv2.BORDER_REPLICATE),s*G)
    k=P['sh']/26
    s1=sft(hw,10*k,16*k,14*k);s2=sft(hw,3*k,5*k,4*k)
    colr=blur((F*hw[...,None]).astype(np.float32),sh*.6)/np.maximum(blur(hw,sh*.6),.05)[...,None]
    bg=np.zeros((h,w,3),np.float32)+sea
    if not kr:
        sc=px*G/W0
        for la in(-60,-30,0,30,60):
            z=np.zeros((h,w),np.uint8);cv2.polylines(z,[np.round((world(np.stack([np.linspace(-180,180,73),np.full(73,float(la))],1))*sc+M)*16).astype(np.int32)],False,255,3 if la else 4,cv2.LINE_AA,4);bg=bg+((c(80,96,107) if not dk else c(143,157,165))-bg)*(z/255*(.13 if la else .24))[...,None]
    shc=(colr*c(.62,.74,.80)) if not dk else c(6,11,14)
    bg=bg+(shc-bg)*(s1*(.62 if not dk else .55))[...,None];bg=bg+(shc-bg)*(s2*(.42 if not dk else .4))[...,None]
    gl=sft(hw,4*k,20*k,5*k)*(1-s2*.6);bg=bg+(colr*.35+lit*.65-bg)*(np.clip(gl,0,1)*np.clip(1-s2,0,1)*(.45 if not dk else .10))[...,None]
    land=blur(np.clip(ds+P['gap']-1,0,1).astype(np.float32),.8*G);bg=bg+((F*.62+lit*.38 if not dk else F*.86+lit*.14)-bg)*(land*(.8 if not dk else .92))[...,None] # 조각 사이의 틈에는 빛이 고인다
    im=bg+(Sc-bg)*(side*np.where(farS,.6,.93))[...,None]
    im=im+(Tp-im)*(A*top*np.where(far,.8,1))[...,None]
    nz=np.random.default_rng(3).normal(0,1,(h//2+1,w//2+1)).astype(np.float32);nz=cv2.resize(nz,(w,h));im=im+(nz*(A*top)*1.1)[...,None]
    im=im[M:-M,M:-M];im=cv2.resize(im,(px,H),interpolation=cv2.INTER_AREA);f=os.path.join(OUT,f"map-{NAME}{'' if MODE=='light' else '-d'}.webp")
    Image.fromarray(np.clip(im,0,255).round().astype(np.uint8)).save(f,quality=90,method=5);print(f,os.path.getsize(f)//1024,'KB',round(time.time()-t0,1),'초')
if __name__=='__main__':shade()
