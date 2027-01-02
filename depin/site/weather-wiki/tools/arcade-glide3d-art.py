# 「사뿐히」 그림 마무리: make-arcade-glide3d.py 가 그린 땅 · 구름 · 조각을 줄여 src/arcade/glide/art/3d 로 옮긴다
# python3 tools/arcade-glide3d-art.py <작업 폴더>   (numpy · scipy · Pillow)
import sys,pathlib,base64
import numpy as np
from PIL import Image
from scipy import ndimage as N
S=pathlib.Path(sys.argv[1]);D=pathlib.Path(__file__).resolve().parent.parent/'src/arcade/glide/art/3d';D.mkdir(parents=True,exist_ok=True)
for k,q in(('grass',62),('snow',70),('wheat',60),('soil',66)):
    f=S/f'tile-{k}.png'
    if f.exists():Image.open(f).convert('RGB').resize((768,768),3).save(D/f'{k}.webp',quality=q,method=6)
# 구름: 부피로 그린 작은 구름 넷을 크고 작게 수십 번 겹쳐 쌓아 뭉게구름으로 만든다. 밑은 평평하고 그늘진다
B=[]
for i in range(4):
    f=S/f'cloud{i}.png'
    if f.exists():
        a=np.asarray(Image.open(f).convert('RGBA'));ys,xs=np.where(a[...,3]>8);B.append(Image.fromarray(a[ys.min():ys.max()+1,xs.min():xs.max()+1]))
for i in range(4 if B else 0):
    r=np.random.default_rng(20+i);K=2;Wd,Hd=640*K,400*K;im=np.zeros((Hd,Wd,4));base=.83*Hd;top=[.46,.36,.54,.3][i]*Hd;cx=[.46,.55,.5,.42][i]*Wd;wd=[.31,.36,.29,.38][i]*Wd;P=[]
    lump=[(r.uniform(-.8,.8),r.uniform(.35,.75)) for _ in range(3)]+[(0,1)]
    for k in range(150):
        u=r.normal(0,.42);u=np.clip(u,-1.25,1.25);env=max(.16*max(0,1-abs(u)/1.3)+.05,max(h*np.exp(-((u-c)/.36)**2) for c,h in lump));v=r.random()**.75*env;edge=v/env;s=(.34*(1-.62*edge)*(.45+.55*env)+.03)*r.uniform(.6,1.15);P.append((edge*.7+r.random()*.3,u,v,s))
    for _,u,v,s in sorted(P,key=lambda q:-q[0]):
        b=B[r.integers(len(B))];w=int(s*Wd*.62);h=int(w*b.height/b.width*r.uniform(.95,1.35));b=b.resize((w,h),3).rotate(r.uniform(-25,25),expand=True,resample=3)
        if r.random()<.5:b=b.transpose(0)
        q=np.asarray(b).astype(float)/255;x=int(cx+u*wd-q.shape[1]/2);y=int(base-v*top-q.shape[0]*.62);x0,y0=max(0,x),max(0,y);x1,y1=min(Wd,x+q.shape[1]),min(Hd,y+q.shape[0])
        if x1<=x0 or y1<=y0:continue
        q=q[y0-y:y1-y,x0-x:x1-x];al=np.clip(N.gaussian_filter(q[...,3],2.5*K)*1.5-.28,0,1)[...,None]*.93;g=q[...,:3].mean(-1,keepdims=True);g=np.where(q[...,3:]>.3,g,.9)
        lit=np.clip(.80+.30*(g-.78)/.2*.55+.16*(v/1.0)+.05*(u<0),0,1.0);c=np.concatenate([lit,lit,lit],-1);d=im[y0:y1,x0:x1];d[...,:3]=c*al+d[...,:3]*(1-al);d[...,3:]=al+d[...,3:]*(1-al)
    a=im[...,3];yy,xx=np.mgrid[0:Hd,0:Wd];n=sum(N.zoom(r.random((s+3,s+3)),(Hd/(s+1),Wd/(s+1)),order=3)[:Hd,:Wd]/2**k for k,s in enumerate((9,19,40)))/1.75
    cut=np.clip((base+10*K-yy+(n-.5)*34*K)/(30*K),0,1);a=a*cut;c=im[...,:3]/np.maximum(im[...,3:],1e-3);c=np.stack([N.gaussian_filter(c[...,j]*im[...,3],3*K)/(N.gaussian_filter(im[...,3],3*K)+1e-3) for j in range(3)],-1)*.7+c*.3;sh=np.clip((yy-(base-58*K)+(n-.5)*40*K)/(70*K),0,1)[...,None];c=c*(1-sh*np.array([.26,.2,.11]));l=c.mean(-1,keepdims=True);c=c*np.where(l<.9,1,1)+(1-np.clip(l,0,1))*np.array([-.10,-.02,.10])
    o=np.dstack([np.clip(c,0,1),a]);Image.fromarray((o*255).astype('uint8')).resize((640,400),3).save(D/f'cloud{i}.webp',quality=86,method=6)
f=S/'parts.glb'
if f.exists():(D/'parts.js').write_text('// Blender 로 만든 조각(glb)을 글자로 옮긴 것. tools/arcade-glide3d-art.py\nexport default"'+base64.b64encode(f.read_bytes()).decode()+'"')
