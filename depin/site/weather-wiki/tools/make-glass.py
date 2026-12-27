# 유리 지도 만들기(한 번만). 나라 · 시도 구역을 두께가 있는 무광 유리판으로 그려 src/img/map-*.webp 를 만든다.
#   python tools/make-glass.py <폴더> <유리 결 그림>
# 폴더: c50m.json · c10m.json(world-atlas 2.0.2 의 나라 도형을 [{n:이름,p:다각형들}] 로 푼 것. Natural Earth, 퍼블릭 도메인)
#       kr_svg.json(@svg-maps/south-korea 2.0.0 의 시 · 도 도형 {이름:[[x,y]…]}. CC BY 4.0) · fit.json(그 도형을 해안선에 맞춘 경위도 네 값)
# 바깥 윤곽은 Natural Earth, 시 · 도 사이 금만 뒤의 자료를 쓴다. 점 자리는 src/geo.mjs 와 같은 식이라 도형을 옮기면 안 된다
import sys,os,json,math
import numpy as np,cv2
from PIL import Image
D,TEX=sys.argv[1:3];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/img')
J=lambda f:json.load(open(os.path.join(D,f),encoding='utf8'))
W0,H0,VT,VB=1000,520,8,516
KE,KW_,KS,KN,KW=132.2,124.4,32.95,38.85,400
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
SS=2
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
    sc=px*SS/KW;L=np.zeros((round(KH*sc),px*SS),np.int32);C=J('c10m.json');S=J('kr_svg.json');f=J('fit.json')
    for i,c in enumerate(x for x in C if x['n']!='South Korea'):
        a=np.concatenate([np.array(r) for p in c['p'] for r in p])
        if a[:,0].max()>KW_-1 and a[:,0].min()<KE+1 and a[:,1].max()>KS-1 and a[:,1].min()<KN+1:paint(L,c['p'],korea,sc,100+i,False)
    sk=np.zeros_like(L);paint(sk,next(x for x in C if x['n']=='South Korea')['p'],korea,sc,1,False)
    for la,lo,r in((37.5,130.87,2.2),(37.24,131.87,1.5)):# 울릉도와 독도는 작아서 조금 키운다
        x,y=korea(np.array([[lo,la]]))[0]*sc;cv2.circle(sk,(round(x),round(y)),round(r*sc),1,-1)
    mer=lambda la:math.log(math.tan(math.pi/4+math.radians(la)/2));T=np.zeros_like(L)
    size=lambda rs:sum(abs(np.dot(r[:,0],np.roll(r[:,1],1))-np.dot(r[:,1],np.roll(r[:,0],1))) for r in map(np.array,rs))
    for i,(k,rs) in sorted(enumerate(S.items()),key=lambda q:-size(q[1][1])):# 큰 도부터 칠해야 그 안의 광역시가 남는다
        for r in rs:
            r=np.array(r);x=(r[:,0]-.384)/523.31;y=(r[:,1]-.359)/629.93
            la=np.degrees(2*np.arctan(np.exp(mer(f[2])+(mer(f[3])-mer(f[2]))*y))-math.pi/2)
            cv2.fillPoly(T,[np.round(korea(np.stack([f[0]+(f[1]-f[0])*x,la],1))*sc*16).astype(np.int32)],i+1,shift=4)
    names=list(S);_,idx=cv2.distanceTransformWithLabels((T==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    lut=np.zeros(idx.max()+1,np.int32);lut[idx[T>0]]=T[T>0];N=lut[idx]
    g=lambda la,lo:tuple(int(v*sc) for v in korea(np.array([[lo,la]]))[0])
    x,_=g(37,130.5);N[:,x:]=np.where(sk[:,x:]>0,names.index('north-gyeongsang')+1,N[:,x:])
    x,y=g(37.5,125.4);N[:y,:x]=np.where(sk[:y,:x]>0,names.index('incheon')+1,N[:y,:x])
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
# ── 유리판: 가장자리를 둥글리고, 아래로 두께를 내리고, 부드러운 그림자를 깐다
tex=cv2.imread(TEX).astype(np.float32).mean(2)
def glass(L,hi,px,o,dark):
    H,W=L.shape;u=px*SS/1000 # u: 화면 너비의 1/1000
    L=smooth(L,o['sm']*u);hi=(L>0)&(L<100) if hi is not None else None
    e=np.zeros((H,W),bool);v=L[1:]!=L[:-1];h=L[:,1:]!=L[:,:-1];e[1:]|=v;e[:-1]|=v;e[:,1:]|=h;e[:,:-1]|=h
    d=cv2.GaussianBlur(cv2.distanceTransform(((L>0)&~e).astype(np.uint8),cv2.DIST_L2,5),(0,0),.8)
    gap,bev,deep=o['gap']*u,o['bev']*u,o['deep']*u
    top=np.clip(d-gap+.5,0,1);t=np.clip((d-gap)/bev,0,1)
    dd=cv2.GaussianBlur(d,(0,0),max(1,.5*bev));gx=cv2.Sobel(dd,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(dd,cv2.CV_32F,0,1,ksize=3)/8
    lit=np.clip(gx*.6+gy*.8,-1,1) # 왼쪽 위에서 오는 빛. 위 · 왼쪽 가장자리가 +
    tx=cv2.resize(tex,(1100*SS,1100*SS),interpolation=cv2.INTER_AREA);grain=tx-cv2.GaussianBlur(tx,(0,0),12);cloud=cv2.resize(tex-tex.mean(1,keepdims=True),(W,H))
    grain=np.tile(np.block([[grain,grain[:,::-1]],[grain[::-1],grain[::-1,::-1]]]),(H//(2200*SS)+1,W//(2200*SS)+1))[:H,:W]
    c=lambda k:np.array(o[k],np.float32)
    line=np.exp(-((d-gap-.32*bev)/(.3*bev))**2) # 모서리를 따라 도는 가는 빛
    glow=np.clip(1-t/1,0,1)**1.5                 # 가장자리 안쪽: 유리가 두꺼워 빛깔이 진해진다
    wide=np.exp(-np.clip(d-gap,0,None)/(bev*o['wide']))
    face=np.broadcast_to(c('face'),(H,W,3))*(1-wide[...,None]*.55)+c('tint')*(wide[...,None]*.55)
    face=face+(c('tint')-face)*(glow*np.clip(-lit,0,1)*o['down'])[...,None]
    hl=line*(np.clip(lit,0,1)*o['up']+np.clip(-lit,0,1)*o['back']);face=face+(c('light')-face)*np.clip(hl,0,1)[...,None]
    face=face+(grain*o['grain']+cloud*o['cloud'])[...,None]
    fa=np.clip(o['alpha']+wide*.12+hl*.5+glow*.15,0,1)
    # 옆면: 윗면을 아래로 조금씩 밀어 겹친다. 맨 아래 모서리에 빛이 한 줄 모인다
    n_=max(2,round(deep));side=np.zeros((H,W),np.float32);dep=np.zeros((H,W),np.float32)
    for i in range(n_,0,-1):
        m=np.zeros_like(top);sx=round(i*.22);m[i:,sx:]=top[:H-i,:W-sx];dep=np.where(m>.5,i/n_,dep);side=np.maximum(side,m)
    sc=c('side0')*(1-dep[...,None])+c('side1')*dep[...,None]
    sc=sc+(c('light')-sc)*(np.clip((dep-.8)/.2,0,1)*o['foot'])[...,None]
    sh=np.zeros_like(top);k=round(deep*1.5);sh[k:,round(k*.4):]=np.maximum(top,side)[:H-k,:W-round(k*.4)];sh=cv2.GaussianBlur(sh,(0,0),deep*1.3)*o['shade']
    sh*=1-top*.75 # 유리를 지나온 빛 때문에 판 바로 아래는 덜 어둡다
    # 아래부터 합친다: 그림자 → 옆면 → 윗면
    A=sh;C=np.broadcast_to(c('shc'),(H,W,3)).copy()
    def over(C,A,c2,a2):
        a=a2+A*(1-a2);return(c2*a2[...,None]+C*(A*(1-a2))[...,None])/np.maximum(a,1e-4)[...,None],a
    C,A=over(C,A,sc,side*(1-top)*o['sa']);C,A=over(C,A,face,top*fa)
    if hi is not None:# 남의 땅은 옅게 뒤로 물린다
        far=((L>=100)).astype(np.float32);near=cv2.GaussianBlur(cv2.dilate(hi.astype(np.uint8),np.ones((round(deep*2.4)|1,)*2)).astype(np.float32),(0,0),deep*.5)
        A=A*(1-.6*np.clip(1-near+far,0,1))
    im=np.dstack([C*A[...,None],A*255]);im=cv2.resize(im,(W//SS,H//SS),interpolation=cv2.INTER_AREA);a=im[...,3:]/255
    return np.dstack([np.clip(im[...,:3]/np.maximum(a,1e-3),0,255),im[...,3:]]).round().astype(np.uint8)
LIGHT=dict(face=(250,253,255),tint=(140,184,207),light=(255,255,255),side0=(122,166,189),side1=(168,205,222),shc=(28,66,92),alpha=.7,sa=.92,shade=.36,up=1,back=.35,down=.55,foot=.7,wide=1.5,grain=.6,cloud=.35)
DARK=dict(face=(122,150,165),tint=(66,98,114),light=(205,228,239),side0=(44,70,83),side1=(74,106,122),shc=(0,0,0),alpha=.5,sa=.92,shade=.6,up=.75,back=.22,down=.5,foot=.4,wide=1.5,grain=.5,cloud=.3)
SEA={'':((201,221,231),(80,96,107)),'-d':((23,33,38),(143,157,165))} # style.css 의 --sea 와 --ink-3. 바꾸면 여기도 바꾼다
# 투명 그림은 무겁고 그늘에 층이 져서 바다까지 한 장으로 굽는다. 위도선은 유리 밑에 깔린다
def bake(a,s,px,grid):
    H,W=a.shape[:2];sea,ink=SEA[s];b=np.empty((H,W,3),np.uint8);b[:]=sea
    if grid:
        for la in(-60,-30,0,30,60):
            l=b.copy();cv2.polylines(l,[np.round(world(np.stack([np.linspace(-180,180,73),np.full(73,float(la))],1))*px/W0*16).astype(np.int32)],False,ink,2,cv2.LINE_AA,4);k=.17 if la else .3;b=cv2.addWeighted(b,1-k,l,k,0)
    t=a[...,3:].astype(np.float32)/255;return np.clip(a[...,:3]*t+b*(1-t)+.5,0,255).astype(np.uint8)
if __name__=='__main__':
    for name,(L,hi),px,o in(('world',world_labels(2160),2160,dict(gap=.3,bev=1.7,deep=3.4,sm=.55)),('kr',korea_labels(1120),1120,dict(gap=.9,bev=6,deep=13,sm=2))):
        for s,c in(('',LIGHT),('-d',DARK)):
            im=Image.fromarray(bake(glass(L,hi if name=='kr' else None,px,{**o,**c},s=='-d'),s,px,name=='world'));f=os.path.join(OUT,f'map-{name}{s}.webp');im.save(f,quality=84,method=5);print(f,im.size,os.path.getsize(f)//1024,'KB')
