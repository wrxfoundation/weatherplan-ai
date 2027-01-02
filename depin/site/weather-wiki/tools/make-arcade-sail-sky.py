# 「뱃길」 하늘 그림 만들기. Poly Haven(https://polyhaven.com)의 CC0 하늘 사진(HDR)을 받아 위쪽 반만 남긴다. 열쇠도 돈도 안 든다.
#   python tools/make-arcade-sail-sky.py <받아 둘 폴더> [이름…]
# 밝기 범위가 넓은 사진이라 x/(1+x) 로 눌러 담고 셰이더(sail/lux.js 의 SKYG)에서 편다. 재난 체험(src/sim)에서 쓰는 방식과 같다.
# 해는 그림 한가운데(u=.5)에 오게 돌리고, 사진마다 다른 밝기는 가운데 값이 .4 가 되게 맞춘다
import os,sys,urllib.request
import numpy as np
from PIL import Image,ImageFilter
D=sys.argv[1];os.makedirs(D,exist_ok=True);O=os.path.join(os.path.dirname(__file__),'..','src','arcade','sail','art')
S={'clear':'kloofendal_48d_partly_cloudy','sunny':'sunflowers','hot':'kloppenheim_05','over':'kloofendal_overcast','storm':'overcast_soil','set':'belfast_sunset','dusk':'qwantani_dusk_2','night':'kloppenheim_02'}
def rgbe(f):
    b=open(f,'rb').read();i=b.index(b'\n\n')+2;j=b.index(b'\n',i);_,h,_,w=b[i:j].split();h,w=int(h),int(w);p=j+1;out=np.zeros((h,w,4),np.uint8)
    for y in range(h//2+2):
        assert b[p]==2 and b[p+1]==2;p+=4
        for c in range(4):
            x=0
            while x<w:
                n=b[p];p+=1
                if n>128:out[y,x:x+n-128,c]=b[p];p+=1;x+=n-128
                else:out[y,x:x+n,c]=np.frombuffer(b,np.uint8,n,p);p+=n;x+=n
    e=out[...,3:].astype(np.float32);return out[...,:3]*np.where(e>0,2.**(e-136),0)
def main():
    for k in sys.argv[2:] or S:
        f=os.path.join(D,S[k]+'.hdr')
        if not os.path.exists(f):
            q=urllib.request.Request(f'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/{S[k]}_puresky_2k.hdr',headers={'User-Agent':'Mozilla/5.0'});open(f,'wb').write(urllib.request.urlopen(q,timeout=200).read())
        a=rgbe(f);h,w,_=a.shape;a=a[:h//2];l=a@np.array([.3,.59,.11],np.float32)
        g=np.asarray(Image.fromarray(np.clip(l/np.percentile(l,99.5),0,1)*255).convert('L').filter(ImageFilter.GaussianBlur(18)),np.float32);y,x=np.unravel_index(g.argmax(),g.shape);a=np.roll(a,w//2-x,1);a=a*(.4/np.median(l))
        v=(np.clip(a/(1+a),0,1)**(1/2.2)*255+.5).astype(np.uint8);p=f'{O}/sky-{k}.webp';Image.fromarray(v).resize((2048,512),Image.LANCZOS).save(p,quality=72 if k!='night' else 60,method=6);print(k,'해 높이',round(90-(y+.5)/h*180,1),'지평선 빛',np.round(np.median(a[-14:],(0,1)),3),os.path.getsize(p)//1024,'KB')
if __name__=='__main__':main()
