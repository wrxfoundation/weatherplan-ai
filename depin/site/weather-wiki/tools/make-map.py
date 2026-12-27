# 유리판 지도 만들기. 나라 · 시도 구역을 화면의 갈래 · 지역 칸(.tm0)과 같은 유리판으로 그려 src/img/map-*.webp 를 만든다(한 장에 5~20초).
#   python tools/make-map.py <폴더> <kr|krw|world> <light|dark>     (pip install opencv-python-headless numpy pillow)
# 폴더: c50m.json · c10m.json(world-atlas 2.0.2 의 나라 도형을 [{n:이름,p:다각형들}] 로 푼 것. Natural Earth, 퍼블릭 도메인)
#       kr_sido.json(korea-drilldown-svg-map 0.1.0 의 시 · 도 도형을 {이름:다각형들} 로 푼 것. 2026-02-01 기준 행정동 경계, MIT. 원자료는 행정안전부 공개자료를 가공한 admdongkor)
# 바깥 윤곽은 Natural Earth, 시 · 도 사이 금만 뒤의 자료를 쓴다.
# 구역 자리는 src/geo.mjs 의 식과 그대로 맞는다(점 자리가 안 틀어진다).
# 한 구역이 칸 하나다: 구역 모양 그대로가 몸이고, 앞면은 아래쪽을 옆면 두께만큼 비운다. 앞면은 평평하고 왼쪽 위에 색이 고이고 아래로 갈수록 하얗게 뿌옇다.
# 가장자리는 가는 흰 선, 바닥에는 색이 묻은 부드러운 그림자. 칸의 모양을 고치면 여기도 맞춘다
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
P=dict(gap=3,T=21,sg=8.5,rd=8,inn=26,sh=30) if kr else dict(gap=1.5,T=10,sg=2.2,rd=2,inn=14,sh=13)
G=2 # 셈하는 배율
def blur(a,s):return cv2.GaussianBlur(a,(0,0),s) if s<12 else cv2.resize(cv2.GaussianBlur(cv2.resize(a,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),s/4),(a.shape[1],a.shape[0]),interpolation=cv2.INTER_LINEAR)
c=lambda *v:np.array(v,np.float32)
def shift(a,dx,dy):return cv2.warpAffine(a,np.float32([[1,0,dx*G],[0,1,dy*G]]),(a.shape[1],a.shape[0]),borderMode=cv2.BORDER_REPLICATE)
def edge(m,q=1.5):# 1/0 그림을 가장자리에서 안쪽 거리(화면 px)로
    return (cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,5)-cv2.distanceTransform((~m).astype(np.uint8),cv2.DIST_L2,5))/G
def shade():
    t0=time.time();L=(korea_labels if kr else world_labels)(px)[0];L=smooth(L,P['sg']*SS)[::SS//G,::SS//G].astype(np.int32);L=smooth(L,P['sg']*G*.8)
    n,cc,st,_=cv2.connectedComponentsWithStats((L>0).astype(np.uint8),connectivity=4);L[(st[:,4]/G/G<(260 if kr else 24))[cc]]=0 # 점처럼 남은 섬은 뺀다
    if kr:# 울릉도와 독도는 둥글리면 사라지니 뒤에 조금 키워 놓는다
        for la,lo,rr in((37.5,130.87,10),(37.24,131.87,7)):x,y=korea(np.array([[lo,la]]))[0]*px/KW*G;cv2.circle(L,(round(x),round(y)),rr*G,1,-1)
    M=60*G;L=cv2.copyMakeBorder(L.astype(np.int32),M,M,M,M,cv2.BORDER_REPLICATE);h,w=L.shape
    e=np.zeros(L.shape,bool);v=L[1:]!=L[:-1];q=L[:,1:]!=L[:,:-1];e[1:]|=v;e[:-1]|=v;e[:,1:]|=q;e[:,:-1]|=q
    # 몸: 구역마다 틈만큼 줄이고 모서리를 둥글린다
    m=cv2.distanceTransform(((L>0)&~e).astype(np.uint8),cv2.DIST_L2,5)/G>P['gap']+P['rd'];body=cv2.distanceTransform((~m).astype(np.uint8),cv2.DIST_L2,5)/G<P['rd']
    small=(cv2.distanceTransform(((L>0)&~e).astype(np.uint8),cv2.DIST_L2,5)/G>P['gap']*.8);_,c1=cv2.connectedComponents(small.astype(np.uint8),connectivity=4);keep=np.zeros(c1.max()+1,bool);keep[np.unique(c1[body])]=True;body|=small&~keep[c1] # 둥글리다 사라진 작은 조각
    n,cc,st,_=cv2.connectedComponentsWithStats(body.astype(np.uint8),connectivity=4);ar=st[:,4]/G/G;ar[0]=0;bad=ar<(30 if kr else 9);body&=~bad[cc];cc[~body]=0
    size=np.sqrt(ar);far1=np.zeros(n,bool);far1[np.unique(cc[(L>=100)&kr&body])]=True;far1[0]=False
    # 앞면: 아래로 두께만큼 내려가도 몸 안인 곳
    T=np.minimum(P['T'],size*.15 if kr else np.clip(size-22,0,None)*.13)*np.where(far1,.55,1);ys=np.arange(h)[:,None]*np.ones((1,w),np.int32)
    nx=np.minimum.accumulate(np.where(body,10**6,ys)[::-1],0)[::-1];face=body&((nx-ys)/G>T[cc])
    _,fc,fs,_=cv2.connectedComponentsWithStats(face.astype(np.uint8),connectivity=4);face&=~((fs[:,4]/G/G<(40 if kr else 7))[fc])
    r=P['rd']*.8;mm=edge(face)>r*.5;face=face&(cv2.distanceTransform((~mm).astype(np.uint8),cv2.DIST_L2,5)/G<r*.5+.4)|(face&(size[cc]<(60 if kr else 16)))
    db,df=edge(body),edge(face);AB,AF=(np.clip(x*G/1.5+.5,0,1).astype(np.float32) for x in(db,df));far=far1[cc]
    # 빛깔: 자리마다 하늘빛 · 옥빛 · 연둣빛 · 살구빛에서 고르되 한 칸은 한 색이다
    dk=MODE=='dark'
    if kr:
        s=KW/400;cx=lambda v:.5+(v-.5)/s
        B=[(cx(.36),.16,.2/s,.24,'mint',.9),(cx(.60),.22,.2/s,.2,'sky',.9),(cx(.30),.42,.16/s,.16,'sky',.8),(cx(.62),.44,.17/s,.17,'aqua',.9),(cx(.40),.33,.09/s,.10,'lime',.75),(cx(.30),.66,.17/s,.13,'aqua',1),(cx(.50),.60,.13/s,.12,'mint',.9),(cx(.62),.57,.15/s,.13,'lime',1.2),(cx(.635),.585,.08/s,.07,'apri',1.3),(cx(.27),.93,.10/s,.08,'mint',.9),(cx(.80),.85,.3/s,.2,'sky',.6)]
    else:B=[(.16,.18,.12,.2,'aqua',.9),(.24,.32,.10,.12,'mint',.8),(.33,.62,.09,.2,'mint',.9),(.30,.5,.06,.1,'lime',.6),(.50,.28,.07,.1,'aqua',.8),(.555,.47,.10,.17,'lime',1.0),(.56,.50,.055,.09,'apri',.85),(.57,.66,.08,.12,'mint',.7),(.70,.18,.16,.16,'sky',.8),(.78,.36,.10,.12,'aqua',.9),(.83,.52,.08,.1,'lime',.5),(.88,.66,.09,.12,'mint',.85),(.38,.12,.08,.12,'sky',.9),(.6,.97,.3,.08,'sky',.9)]
    C=dict(base=c(150,188,212),sky=c(126,172,202),aqua=c(124,184,194),mint=c(138,196,178),lime=c(178,202,142),apri=c(226,184,150)) if not dk else dict(base=c(66,98,120),sky=c(64,98,126),aqua=c(54,106,116),mint=c(58,112,102),lime=c(94,116,78),apri=c(136,100,80))
    N=np.maximum(st[:,4],1);X=(np.bincount(cc.ravel(),np.tile(np.arange(w),h),n)/N-M)/(w-2*M);Y=(np.bincount(cc.ravel(),np.repeat(np.arange(h),w),n)/N-M)/(h-2*M)
    F1=np.zeros((n,3),np.float32)+C['base']
    for a,b,r1,r2,k,al in B:
        m=(np.exp(-(((X-a)/r1)**2+((Y-b)/r2)**2))*al*.85).clip(0,.92)[:,None];F1=F1*(1-m)+C[k]*m
    sea=c(234,244,250) if not dk else c(23,33,38) # style.css 의 --sea. 바꾸면 여기도 바꾼다
    F1[far1]=sea*.5+C['base']*.5
    _,ix=cv2.distanceTransformWithLabels((cc==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);lut=np.zeros(ix.max()+1,np.int32);lut[ix[cc>0]]=cc[cc>0];near=lut[ix];F=F1[near].astype(np.float32) # 밖에서도 가장 가까운 칸의 색(그림자에 쓴다)
    lit=c(255,255,255) if not dk else c(143,185,198);la=1 if not dk else .2;card=c(255,255,255) if not dk else c(26,38,49)
    mix=lambda a,b,t:a+(b-a)*t[...,None]
    # 앞면: 칸 안에서 왼쪽 위(0)에서 아래(1)로. .tm0 의 158deg 와 같은 방향
    bx,by,bw,bh=(st[:,i][cc].astype(np.float32) for i in range(4));g=np.clip((np.arange(w)[None,:]-bx)/np.maximum(bw,1)*.28+(np.arange(h)[:,None]-by)/np.maximum(bh,1)*.72,0,1).astype(np.float32)
    big=np.clip(size/(150 if kr else 90),.12,1)[cc].astype(np.float32) # 작은 칸은 안쪽 그늘과 빛을 옅게
    Fa=mix(card,F,np.interp(g,[0,.42,1],[1,.86,.68] if not dk else [.95,.88,.80]).astype(np.float32))
    I=P['inn'];pool=1-blur(shift(AF,I*.36,I*.46),I*.42*G);Fa=mix(Fa,F*c(.72,.84,.90) if not dk else F*.72,np.clip(pool*(.62 if not dk else .5)*big,0,1))
    Fa=mix(Fa,lit,np.clip((g-.55)/.45,0,1)**1.4*.34*la*big)
    glow=1-blur(shift(AF,-I*.30,-I*.62),I*.46*G);Fa=mix(Fa,lit,np.clip(glow*1.05*la*(.12+.88*big),0,.86))
    top=1-blur(shift(AF,0,I*.16),I*.10*G);Fa=mix(Fa,lit,np.clip(top*.42*la*big,0,1))
    ln=1.1 if kr else .9;rim=lambda d,t:np.clip(1-np.abs(d-ln*.5)/ln,0,1)*t;Fa=mix(Fa,lit,rim(df,.85 if not dk else .42))
    # 옆면: 앞면 바로 아래는 밝고 바닥으로 갈수록 색이 짙다
    low=np.clip(1-(nx-ys)/G/np.maximum(T[cc],.1),0,1).astype(np.float32)
    Sd=mix(mix(card,F,np.full((h,w),.62 if not dk else 1,np.float32)),F,low*(.55 if not dk else .2));Sd=Sd if not dk else mix(Sd,lit,np.full((h,w),.26,np.float32));Sd=mix(Sd,lit,rim(db,.8 if not dk else .4))
    # 바닥: 색이 묻은 부드러운 그림자
    k=P['sh'];hw=np.where(far,.35,1).astype(np.float32)*AB;shc=blur(F,k*.5*G)*.62+c(12,74,102)*.38 if not dk else np.zeros((h,w,3),np.float32)+c(2,9,14)
    bg=np.zeros((h,w,3),np.float32)+sea
    if not kr:
        sc=px*G/W0
        for la_ in(-60,-30,0,30,60):
            z=np.zeros((h,w),np.uint8);cv2.polylines(z,[np.round((world(np.stack([np.linspace(-180,180,73),np.full(73,float(la_))],1))*sc+M)*16).astype(np.int32)],False,255,3 if la_ else 4,cv2.LINE_AA,4);bg=mix(bg,c(80,96,107) if not dk else c(143,157,165),z/255*(.13 if la_ else .24))
    gapw=blur((L>0).astype(np.float32),k*.3*G);gapw=1-np.clip((gapw-.55)/.4,0,1)*(.62 if not dk else .3) # 칸 사이의 틈은 그늘을 옅게 두어 옆면과 섞이지 않게 한다
    bg=mix(bg,shc,gapw*blur(shift(hw,0,k*.62),k*.5*G)*(.40 if not dk else .5));bg=mix(bg,shc,gapw*blur(shift(hw,0,k*.2),k*.16*G)*(.30 if not dk else .4))
    im=mix(bg,Sd,AB*np.where(far,.75,1).astype(np.float32));im=mix(im,Fa,AF*np.where(far,.8,1).astype(np.float32))
    im=im[M:-M,M:-M];im=cv2.resize(im,(px,H),interpolation=cv2.INTER_AREA);f=os.path.join(OUT,f"map-{NAME}{'' if MODE=='light' else '-d'}.webp")
    Image.fromarray(np.clip(im,0,255).round().astype(np.uint8)).save(f,quality=90,method=5);print(f,os.path.getsize(f)//1024,'KB',round(time.time()-t0,1),'초')
if __name__=='__main__':shade()
