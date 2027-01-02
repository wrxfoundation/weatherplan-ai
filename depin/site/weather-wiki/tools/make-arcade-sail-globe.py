# 「뱃길」 지구본의 땅 그림: python tools/make-arcade-sail-globe.py <land-110m 이 든 world-atlas 폴더> <나갈 webp>
# 빨강 = 땅, 초록 = 물가에서 떨어진 거리, 파랑 = 메마른 정도. 윤곽은 Natural Earth(퍼블릭 도메인), world-atlas 2.0.2 의 land-50m.json
import json,sys,math
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
T=json.load(open(sys.argv[1]+'/land-50m.json'));sx,sy=T['transform']['scale'];tx,ty=T['transform']['translate'];A=[]
for a in T['arcs']:
    x=y=0;o=[]
    for dx,dy in a:x+=dx;y+=dy;o.append((x*sx+tx,y*sy+ty))
    A.append(o)
W,H=4096,2048;im=Image.new('L',(W,H));d=ImageDraw.Draw(im)
def ring(r):
    P=[]
    for i in r:
        a=A[i] if i>=0 else A[~i][::-1];P+=a[1:] if P else a
    return [((x+180)/360*W,(90-y)/180*H) for x,y in P]
def geo(g):
    if g['type']=='GeometryCollection':
        for q in g['geometries']:geo(q)
    else:
        for p in (g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']]):
            d.polygon(ring(p[0]),fill=255);[d.polygon(ring(h),fill=0) for h in p[1:]]
geo(T['objects']['land']);im=im.resize((2048,1024),Image.LANCZOS);R=np.asarray(im,float)/255
G=np.asarray(im.filter(ImageFilter.GaussianBlur(14)),float)/255
yy,xx=np.mgrid[0:1024,0:2048];la=90-(yy+.5)/1024*180;lo=(xx+.5)/2048*360-180;B=np.zeros_like(R)
for a,o,ra,ro in((23,10,10,26),(24,45,9,14),(28,62,7,10),(40,62,6,14),(42,100,6,16),(-25,133,9,16),(-23,16,8,7),(-22,-69,9,4),(33,-112,7,8),(-44,-69,7,4),(25,72,4,6)):B=np.maximum(B,np.exp(-(((la-a)/ra)**2+((lo-o)/ro)**2)))
Image.fromarray((np.stack([R,G,B],-1)*255).astype('uint8')).save(sys.argv[2],quality=72,method=6)
