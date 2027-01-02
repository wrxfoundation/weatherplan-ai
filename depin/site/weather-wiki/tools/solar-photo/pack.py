# 뜬 나무 · 숲 지붕 · 풀밭 · 길 결을 게임의 art/*.webp 로 묶는다: python3 pack.py <art 폴더>
import os,sys
PH,WK=os.environ['PH'],os.environ['W'] # 받은 자료 폴더, 작업 폴더
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
OUT=sys.argv[1].rstrip('/')+'/'
g=lambda x:np.clip(x,0,1)**(1/2.2);lin=lambda p,s=None:(np.asarray((Image.open(p).convert('RGB') if s is None else Image.open(p).convert('RGB').resize((s,s),Image.LANCZOS)),dtype=float)/255)**2.2
def fill(rgb,a):
    i=nd.distance_transform_edt(a<.3,return_distances=False,return_indices=True);return rgb[i[0],i[1]]
A=np.zeros((1024,2048,4));B=np.zeros((1024,2048,3));info={}
GA={'a':(2.3,(1.05,1.12,.9)),'b':(1.75,(.95,1.08,.8)),'c':(3.3,(1,1.1,.95)),'d':(2.1,(1,1.12,.8))}
for j,k in enumerate('abcd'):
    for i,(p,y) in enumerate([(p,y) for y in(0,130) for p in(8,28,50,76)]):
        z=np.load(f'{WK}/tr/{k}_{p}_{y}.npz');c=z['c'].astype(float);a=np.clip(c[...,3],0,1);rgb=c[...,:3]/np.maximum(a,1e-3)[...,None];rgb=np.clip(rgb*GA[k][0]*np.array(GA[k][1]),0,1);rgb=fill(rgb,a)
        n=z['n'].astype(float);n/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-4);n[n[...,2]<0]*=-1
        # 잎은 덩어리의 둥근 결과 섞어, 해를 받는 쪽이 크게 읽히게
        ys,xs=np.nonzero(a>.3);cx,cy=xs.mean(),ys.mean();rx,ry=np.percentile(abs(xs-cx),96)+8,np.percentile(abs(ys-cy),96)+8;Y,X=np.mgrid[:256,:256];sx=(X-cx)/rx;sy=-(Y-cy)/ry;sz=np.sqrt(np.clip(1.15-sx**2-sy**2,.05,2));s=np.dstack([sx,sy,sz]);s/=np.linalg.norm(s,axis=-1,keepdims=True)
        bn=nd.gaussian_filter(n*a[...,None],(5,5,0))/np.maximum(nd.gaussian_filter(a,5),.02)[...,None];m=.45*n+.55*s+.35*bn;m=fill(m,a);m/=np.linalg.norm(m,axis=-1,keepdims=True)
        leaf=np.clip((rgb[...,1]-rgb[...,0]*.98)/(.02+rgb[...,1]*.12),0,1)
        sl=(slice(j*256,j*256+256),slice(i*256,i*256+256));A[sl]=np.dstack([g(rgb),np.clip(a*1.25-.06,0,1)]);B[sl]=np.dstack([m[...,0]*.5+.5,m[...,1]*.5+.5,nd.gaussian_filter(leaf,1)])
    info[k]=(float(z['R']),float(z['H']))
Image.fromarray((A*255).astype('uint8'),'RGBA').save(OUT+'trees.webp',quality=74,alpha_quality=70,method=6,exact=True)
Image.fromarray((B*255).astype('uint8')).resize((1024,512),Image.LANCZOS).save(OUT+'treesn.webp',quality=72,method=6);print(info)
z=np.load(f'{WK}/can.npz');c=z['c'].astype(float);h=np.clip((60-z['z'])/14.5,0,1);f=np.clip((h-.12)/.25,0,1)[...,None]
rng=np.random.default_rng(3);nz=nd.gaussian_filter(rng.random((1024,1024)),2.2,mode='wrap');nz=(nz-nz.min())/np.ptp(nz);und=np.array([.018,.027,.008])*(.35+1.3*nz[...,None]);ao=np.clip(nd.gaussian_filter(h,14,mode='wrap')-h,-.3,.5)
c=c*2.5*np.array([1,1.1,.85]);c=c*f+und*(1-f);c*=(1-np.clip(ao,0,.5)*1.3)[...,None]
Image.fromarray((g(c)*255).astype('uint8')).save(OUT+'canopy.webp',quality=70,method=6)
n=z['n'].astype(float);n/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-4);n[n[...,2]<0]*=-1;hs=nd.gaussian_filter(h*14.5,3.5,mode='wrap');gy,gx=np.gradient(hs,44/1024);gm=np.dstack([-gx,gy,np.ones_like(gx)*1.1]);gm/=np.linalg.norm(gm,axis=-1,keepdims=True);m=gm*.75+n*.35;m/=np.linalg.norm(m,axis=-1,keepdims=True)
Image.fromarray((np.dstack([m[...,0]*.5+.5,m[...,1]*.5+.5,h])*255).astype('uint8')).resize((512,512),Image.LANCZOS).save(OUT+'canopyn.webp',quality=80,method=6)
# 드론에서 본 풀밭(한 장이 24미터)
def pn(s,seed):
    r=np.random.default_rng(seed);x=sum(nd.gaussian_filter(r.random((1024,1024)),s/2**i,mode='wrap')*(s/2**i)*.6**i for i in range(4));x-=x.mean();return x/x.std()
def tile(p,k,seed):
    t=lin(f'{PH}/tex/{p}_Diffuse.jpg',1024//k);return np.vstack([np.hstack([t for _ in range(k)]) for _ in range(k)])
lg=tile('leafy_grass',4,1);sg=tile('grass_ground',2,2);wg=tile('withered_grass',2,3);d=lg/lg.mean((0,1));d2=sg/sg.mean((0,1))
a=np.clip(.5+.34*pn(60,1),0,1)[...,None];b=np.clip(-.75+.6*pn(28,2),0,1)[...,None];e=np.clip(.5+.3*pn(10,5),0,1)[...,None]
green=np.array([.060,.088,.022]);dark=np.array([.036,.060,.016]);dry=np.array([.135,.118,.052])
m=(green*a+dark*(1-a))*(.72+.56*e);m=m*(1-b*.6)+dry*b*.6;m=m*(d**.85)*(d2**.6)
tf=np.clip(pn(4,8)*.5,-.35,.6)[...,None];m*=1-.45*tf
Image.fromarray((g(m)*255).astype('uint8')).save(OUT+'meadow.webp',quality=72,method=6)
# 길 · 흙 · 콘크리트 · 벼를 한 장에(2×2, 칸마다 512)
def cell(p,mean,k=1,pw=1.):
    t=tile(p,k,1) if k>1 else lin(f'{PH}/tex/{p}_Diffuse.jpg',512);t=t if t.shape[0]==512 else np.asarray([np.asarray(Image.fromarray((g(t[...,i])*255).astype('uint8')).resize((512,512),Image.LANCZOS)) for i in range(3)]).transpose(1,2,0)/255.
    if k>1:t=t**2.2
    return (t/t.mean((0,1)))**pw*np.array(mean)
W=np.zeros((1024,1024,3));W[:512,:512]=cell('asphalt_02',(.115,.115,.113),1,.8);W[:512,512:]=cell('brown_mud_dry',(.20,.145,.088));W[512:,:512]=cell('concrete_floor_02',(.33,.32,.285),1,.5);W[512:,512:]=cell('gravel_floor',(.30,.27,.22),2,.9)
Image.fromarray((g(W)*255).astype('uint8')).save(OUT+'ground.webp',quality=72,method=6)
