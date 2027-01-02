# 「코가 없다」 그림 마무리: make-arcade-nose.py 가 구운 것을 줄여 src/arcade/nose/art 로 옮기고, 화면에 퍽 맞는 눈덩이를 만든다
# python3 tools/arcade-nose-art.py <작업 폴더>   (numpy · scipy · Pillow)
import sys,pathlib
from PIL import Image
import os
S=sys.argv[1].rstrip('/')+'/';D=str(pathlib.Path(__file__).resolve().parent.parent/'src/arcade/nose/art')+'/'
for a,b,q,z in[('head-c','snow-c',78,1024),('head-n','snow-n',80,1024),('carrot-c','carrot-c',82,512),('carrot-n','carrot-n',84,512),('bits-c','bits-c',82,1024),('bits-n','bits-n',80,1024),('knit-c','knit-c',80,256),('knit-n','knit-n',86,256)]:
    Image.open(S+a+'.webp').convert('RGB').resize((z,z),3).save(D+b+'.webp',quality=q,method=6)
for k in('day','dusk','cloud','night'):
    f=S+'plate-'+k+'.png'
    if os.path.exists(f):Image.open(f).convert('RGB').save(D+'plate-'+k+'.webp',quality=82,method=6)
    f=S+'env-'+k+'.png'
    if os.path.exists(f):Image.open(f).convert('RGB').resize((512,256)).save(D+'env-'+k+'.webp',quality=84)
# 조각은 글자로 바꿔 둔다. 미리보기에서 glb 파일은 내려받기로 취급되어 안 읽힐 수 있다
import base64
open(D+'parts.js','w').write('// Blender 로 만든 조각(glb)을 글자로 옮긴 것. tools/arcade-nose-art.py\nexport default"'+base64.b64encode(open(S+'parts.glb','rb').read()).decode()+'"')
# 눈덩이
import numpy as np
from PIL import Image
from scipy import ndimage as N
r=np.random.default_rng(4);n=1000;y,x=np.mgrid[0:n,0:n]/n*2-1;H=np.zeros((n,n))
def noise(s,seed):
    g=np.random.default_rng(seed).random((s+3,s+3));return N.zoom(g,(n/(s+1)),order=3)[:n,:n]
a=np.arctan2(y,x);R=np.hypot(x,y)
def blob(cx,cy,rad,h):
    global H;d=np.hypot(x-cx,y-cy)/rad;H=np.maximum(H,h*np.sqrt(np.clip(1-d*d,0,1)))
base=.46+.05*(noise(9,1)-.5)
H=np.where(R<base,np.sqrt(np.clip(1-(R/base)**2,0,1))*.5+.06,0)
for i in range(46):
    an=i/46*6.283+r.normal(0,.08);L=r.uniform(.42,.92)**1.0
    for k in range(26):
        q=k/25;rr=.3+(L-.3)*q;w=(.085*(1-q)**.8+.022)*r.uniform(.8,1.2)
        blob(np.cos(an)*rr+r.normal(0,.004),np.sin(an)*rr+r.normal(0,.004),w,.3*(1-q)+.07)
    if r.random()<.8:
        rr=L+r.uniform(.02,.07);blob(np.cos(an)*rr,np.sin(an)*rr,r.uniform(.012,.034),.08)
H=N.gaussian_filter(H,6);m=np.clip((H-.025)/.035,0,1)
t=H+.05*(noise(14,2)-.5)*m+.014*(noise(50,3)-.5)*m+.004*(noise(160,5)-.5)*m
gy,gx=np.gradient(t,2/n);nz=1/np.sqrt(gx*gx+gy*gy+1);nx=-gx*nz;ny=-gy*nz
l=np.array([-.45,-.65,.62]);l/=np.linalg.norm(l);d=np.clip(nx*l[0]+ny*l[1]+nz*l[2],0,1)
ao=np.clip(1-(N.gaussian_filter(t,16)-t)*5,.6,1)
c=np.stack([.66+.42*d,.75+.32*d,.88+.17*d],-1)*ao[...,None]
im=np.dstack([np.clip(c,0,1)*255,m*255]).astype('uint8');Image.fromarray(im,'RGBA').save(D+'splat.webp',quality=82,method=6)
