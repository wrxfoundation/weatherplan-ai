"""그림의 보라 · 분홍 색조(226°~352°)를 덱 강조색 쪽 파랑(226°~232°)으로 모은다. 밝기 · 채도는 거의 그대로.
쓰는 법: python3 -I depink.py <원본 그림> <결과 그림>
"""
import sys,numpy as np
from PIL import Image
def rgb2hsv(a):
    r,g,b=a[...,0],a[...,1],a[...,2]; mx=a.max(-1); mn=a.min(-1); d=mx-mn
    h=np.zeros_like(mx); m=d>1e-6
    i=m&(mx==r); h[i]=((g-b)[i]/d[i])%6
    i=m&(mx==g)&(mx!=r); h[i]=(b-r)[i]/d[i]+2
    i=m&(mx==b)&(mx!=r)&(mx!=g); h[i]=(r-g)[i]/d[i]+4
    return h*60, np.where(mx>0,d/np.maximum(mx,1e-6),0), mx
def hsv2rgb(h,s,v):
    h=(h%360)/60; i=np.floor(h).astype(int)%6; f=h-np.floor(h); p=v*(1-s); q=v*(1-f*s); t=v*(1-(1-f)*s)
    out=np.zeros(h.shape+(3,))
    for k,(R,G,B) in enumerate([(v,t,p),(q,v,p),(p,v,t),(p,q,v),(t,p,v),(v,p,q)]):
        m=i==k; out[m,0]=R[m]; out[m,1]=G[m]; out[m,2]=B[m]
    return out
src,dst=sys.argv[1],sys.argv[2]
a=np.asarray(Image.open(src).convert('RGB')).astype(float)/255
h,s,v=rgb2hsv(a)
sat=s>0.04
hist,_=np.histogram(h[sat],bins=[0,30,200,225,235,245,255,270,300,330,360])
print(src.split('/')[-1],'hue share %:',dict(zip(['0-30','30-200','200-225','225-235','235-245','245-255','255-270','270-300','300-330','330-360'],(hist/sat.sum()*100).round(1))))
# 보라 · 분홍(232°~352°)을 덱 강조색 쪽 파랑(약 226°~232°)으로 모은다. 파랑 · 청록 · 회색은 그대로.
h2=h.copy(); m=(h>226)&(h<352)
h2[m]=226+(h[m]-226)*(6/126)
s2=s.copy(); pk=(h>285)&(h<352); s2[pk]=s[pk]*0.85
out=hsv2rgb(h2,s2,v)
Image.fromarray((out*255+0.5).clip(0,255).astype('uint8')).save(dst,quality=92)
