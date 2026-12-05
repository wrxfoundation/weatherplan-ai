"""표지 그림(평평한 배경)에서 조형물만 오려 PNG(투명 배경)로 — 글자를 조형물 뒤에 깔 때 쓴다.
쓰는 법: python3 cut.py <표지 jpg> <결과 png>  → 잘라 낸 자리(x y w h)를 찍는다."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
im=Image.open(sys.argv[1]).convert('RGB'); W,H=im.size
a=np.asarray(im).astype(int)
bg=np.median(np.concatenate([a[:8].reshape(-1,3),a[-8:].reshape(-1,3)]),0)
d=np.abs(a-bg).sum(2)
near=Image.new('L',(W,H)); near.putdata(list(((d<=9)*255).astype('uint8').ravel()))
for s in [(0,0),(W-1,0),(0,H-1),(W-1,H-1)]:
    if near.getpixel(s)==255: ImageDraw.floodfill(near,s,128,thresh=0)
obj=(np.array(near)!=128)
o=Image.new('L',(W,H)); o.putdata(list((obj*255).astype('uint8').ravel()))
o=o.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
ob=np.maximum(np.array(o)>0,(d>40)&obj)
al=Image.new('L',(W,H)); al.putdata(list((ob*255).astype('uint8').ravel())); al=al.filter(ImageFilter.GaussianBlur(0.7))
out=im.convert('RGBA'); out.putalpha(al)
ys,xs=np.where(ob); x0,y0,x1,y1=max(0,xs.min()-6),max(0,ys.min()-6),min(W,xs.max()+7),min(H,ys.max()+7)
out.crop((x0,y0,x1,y1)).save(sys.argv[2],optimize=True)
print(x0,y0,x1-x0,y1-y0,'bg',bg)
