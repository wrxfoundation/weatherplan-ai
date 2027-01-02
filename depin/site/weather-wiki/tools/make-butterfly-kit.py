# 「날씨 나비효과」 지도에 얹는 글 표지 모음: python3 tools/make-butterfly-kit.py <표지 그림이 모두 있는 img 폴더>
# 차례는 src/butterfly-map.mjs 의 img 를 따른다. 표지가 바뀌거나 사건을 더하면 make-butterfly.mjs 다음에 다시 돌린다
import json,os,sys
from PIL import Image,ImageFilter
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');I=sys.argv[1]
t=open(R+'/src/butterfly-map.mjs').read();k=json.loads(t[t.index('{'):t.rindex('}')+1])['img']
N,C=136,12;im=Image.new('RGB',(N*C,N*-(-len(k)//C)),(220,232,238))
for i,s in enumerate(k):
    a=Image.open(f'{I}/{s}-800.webp').convert('RGB');w,h=a.size;q=min(w,h);a=a.crop(((w-q)//2,(h-q)//2,(w+q)//2,(h+q)//2)).resize((N,N),Image.LANCZOS).filter(ImageFilter.UnsharpMask(.6,50,2))
    im.paste(a,(i%C*N,i//C*N))
f=R+'/src/img/butterfly-kit.webp';im.save(f,quality=70,method=6);print(len(k),im.size,os.path.getsize(f)//1024,'KB')
