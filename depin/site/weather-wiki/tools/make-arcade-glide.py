# 「사뿐히」의 그림 묶음. 앞의 두 게임이 쓰는 그림에서 필요한 조각만 모아 다시 짠다(새로 그린 것 없음)
# python3 tools/make-arcade-glide.py   (weather-wiki 폴더에서)
import json,re
from PIL import Image
A='src/arcade/';O=A+'glide/art/'
def atlas(g):
    t=open(A+g+'/art.js').read();return json.loads(re.search(r'ATLAS=(\{.*\});',t).group(1))['f'],Image.open(A+g+'/art/atlas.webp').convert('RGBA')
S,si=atlas('storm');U,ui=atlas('sunset')
want=[(S,si,'tr0',200),(S,si,'tr1',200),(S,si,'tr2',200),(S,si,'tr3',200),(S,si,'bu0',120),(S,si,'bu1',120),(S,si,'ro0',120),(S,si,'ro1',120),(S,si,'f0',200),(S,si,'f1',200),(S,si,'b0',200),(S,si,'camp',76),(S,si,'fl0',130),(S,si,'fl1',130),(S,si,'puff',130),(S,si,'dust',150),(S,si,'splash',150),(S,si,'tuft',110),
 (U,ui,'poplar',200),(U,ui,'fir',200),(U,ui,'pine',200),(U,ui,'cherry',180),(U,ui,'light',230),(U,ui,'mill',230),(U,ui,'tower',220),(U,ui,'boat',150),(U,ui,'hay',110),(U,ui,'barn',120),(U,ui,'house',120),(U,ui,'searock',90),(U,ui,'cu0',200),(U,ui,'cu1',150),(U,ui,'cu2',220),(U,ui,'cu5',200),(U,ui,'ra0',200),(U,ui,'ci0',110)]
I=[]
for T,im,n,h in want:
    x,y,w,H=T[n];c=im.crop((x,y,x+w,y+H)).convert('RGBa');k=min(1,h/H);c=c.resize((round(w*k),round(H*k)),Image.LANCZOS).convert('RGBA');I.append((n,c))
I.sort(key=lambda t:-t[1].height);W=2048;x=y=r=0;P=[]
for n,c in I:
    if x+c.width>W:x=0;y+=r+6;r=0
    P.append((n,c,x,y));x+=c.width+6;r=max(r,c.height)
H=y+r;sheet=Image.new('RGBA',(W,H));f={}
for n,c,x,y in P:sheet.paste(c,(x,y));f[n]=[x,y,c.width,c.height]
sheet.save(O+'atlas.webp',quality=86,method=6,alpha_quality=92)
l=Image.open(A+'sunset/art/land.webp').convert('RGBA');m=l.crop((0,0,2048,512)).resize((2048,512));m.save(O+'ridge.webp',quality=80,method=6)
open(A+'glide/art.js','w').write('// tools/make-arcade-glide.py 가 만든 자리표\nexport const ATLAS='+json.dumps({'w':W,'h':H,'f':f},separators=(',',':'))+';\n');print(W,H)
