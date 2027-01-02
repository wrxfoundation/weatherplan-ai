# 「사라진 날씨 박물관」 전시 그림 묶기. 원본(있을 때 a · 없어진 뒤 b)을 받아 한 장에 [a | b | 사라지는 차례 t] 를 위에서 아래로 쌓는다
# 쓰는 법: python3 make-museum.py <원본 폴더> <아랄해 위성사진 폴더> <나갈 폴더>   (numpy · scipy · pillow)
# t 는 0(끝까지 남음)~1(먼저 사라짐). 바뀐 점들의 차례를 고르게 매겨, 남길 몫을 p 로 주면 넓이도 그만큼 남는다
import sys,glob
import numpy as np
from PIL import Image
from scipy import ndimage as nd
RAW,ARAL,OUT=[x.rstrip('/')+'/' for x in sys.argv[1:4]]
Z=1280;H=Z//2
rng=np.random.default_rng(7)
# 글자나 표식처럼 보이는 자국을 지운다: [왼쪽, 위, 오른쪽, 아래, 베껴 올 곳까지의 가로 거리(0 이면 흐리게)]
CLEAN={'ship-a':[(1052,1104,1074,1129,-19),(1179,1025,1195,1048,-13)],'smog-a':[(1056,1206,1103,1239,0)]}
def load(n,z=Z):
 im=Image.open(RAW+n+'.png').convert('RGB');p=np.asarray(im,float).copy()
 for x0,y0,x1,y1,dx in CLEAN.get(n,[]):
  src=p[y0:y1,x0+dx:x1+dx].copy() if dx else np.broadcast_to(np.array([46.,46.,48.]),(y1-y0,x1-x0,3))
  w=np.zeros((y1-y0,x1-x0));w[2:-2,2:-2]=1;w=nd.gaussian_filter(w,1.2)[...,None];p[y0:y1,x0:x1]=p[y0:y1,x0:x1]*(1-w)+src*w
 return np.asarray(Image.fromarray(p.clip(0,255).astype('uint8')).resize((z,z),Image.LANCZOS),float)
def noise(s):x=nd.gaussian_filter(rng.standard_normal((Z,Z)),s);return (x-x.min())/(x.max()-x.min())
def rank(v,m):
 r=np.zeros_like(v);i=np.flatnonzero(m);o=np.argsort(v.flat[i],kind='stable');r.flat[i[o]]=np.linspace(.02,1,len(i));return r
Y,X=np.mgrid[0:Z,0:Z]/Z
CASE=(X>.178)&(X<.822)&(Y>.16)&(Y<.79)
TOOL=((X>.29)&(X<.44)&(Y>.57)&(Y<.66))|((X>.32)&(X<.74)&(Y>.6)&(Y<.70)) # 달구지 · 톱 · 얼음집게는 먼저 치운다
def dist(m,w=0,s=9):d=nd.distance_transform_edt(m);return d/d.max()+w*noise(s)
def parts(m,n=12,drop=()): # 물건마다 한 차례씩. 큰 것이 나중에 사라진다
 l,k=nd.label(nd.binary_dilation(m,iterations=2));sz=nd.sum(m,l,range(1,k+1));return l,k,sz
def build(n,kind):
 a,b=load(n+'-a'),load(n+'-b')
 if n=='smog':a,b=b,a # 안개는 짙은 쪽이 「있을 때」다
 e=nd.gaussian_filter(np.abs(a-b).max(2),1.2)
 m=(e>{'smog':6,'han':9,'winter':9,'island':8,'pollock':9}.get(n,15))&CASE
 m=nd.binary_opening(m,iterations=1);m=nd.binary_closing(m,iterations=4)
 if n=='ski':m&=(X>.25)&(X<.62)&(Y>.45)&(Y<.73)
 if n=='sphinx':m&=(X>.4)&(X<.6)&(Y>.45)&(Y<.6)
 if n=='toad':m&=(Y>.44)
 if n in('ok','ski','sphinx'):l,k=nd.label(m);sz=nd.sum(m,l,range(1,k+1));m=np.isin(l,1+np.flatnonzero(sz>120))
 soft=nd.gaussian_filter(nd.binary_dilation(m,iterations=5).astype(float),2.5)[...,None]
 b2=a*(1-soft)+b*soft # 바뀐 곳 밖은 a 를 그대로 둔다
 M=nd.binary_dilation(m,iterations=8)
 if kind=='edge':t=1-rank(dist(M,.16,7),M)
 elif kind=='ski':t=1-rank(dist(M,.45,16)+.9*(1-(Y-.45)/.28),M)
 elif kind=='ice':
  q=noise(60)[np.minimum(np.arange(Z),int(.64*Z))] # 앞면의 얼음은 바로 위 얼음판과 함께 사라진다
  t=1-rank(q+1.3*(.66-np.minimum(Y,.655))-.25*nd.gaussian_filter(TOOL.astype(float),30)+.06*noise(7),M)
 elif kind=='thaw':t=1-rank(noise(20)+.4*noise(5)+.35*(.75-Y),M)
 elif kind=='fog':t=1-rank(noise(40)+.9*(Y-.15)/.6,M)
 elif kind=='parts':
  l,k,sz=parts(nd.binary_opening(e>20,iterations=5)&CASE&(Y>.4)&(X>.2)&(X<.8) if n=='pollock' else nd.binary_opening(e>45,iterations=5)&m);g=np.isin(l,1+np.flatnonzero(sz>300));l,k=nd.label(g);sz=nd.sum(g,l,range(1,k+1));i=nd.distance_transform_edt(l==0,return_indices=True)[1];l=l[i[0],i[1]]
  order=np.argsort(np.argsort(sz+1e-6*np.arange(k)));print(n,'조각',k,np.sort(sz)[::-1][:16].astype(int))
  base=(k-order)/(k+1);t=np.where(M,base[l-1]*.9+.03*noise(5)+.03,0)
 elif kind=='ship':
  t=1-rank(noise(14)*.5+nd.distance_transform_edt(M)/60*.5,M)
 t=nd.gaussian_filter(np.where(M,t,0),1.2)
 im=Image.new('RGB',(Z,Z*2+H));im.paste(Image.fromarray(a.clip(0,255).astype('uint8')),(0,0));im.paste(Image.fromarray(b2.clip(0,255).astype('uint8')),(0,Z))
 tt=Image.fromarray((t*255).clip(0,255).astype('uint8')).resize((H,H),Image.LANCZOS);im.paste(Image.merge('RGB',(tt,)*3),(0,2*Z))
 im.save(OUT+f'museum-{n}.webp',quality=82,method=6);return a,b2,t
K={'han':'ice','ok':'edge','ski':'ski','sphinx':'edge','island':'edge','toad':'parts','pollock':'parts','ship':'ship','smog':'fog','winter':'thaw'}
if __name__=='__main__':
 prev=[]
 for n,k in [x for x in K.items() if len(sys.argv)<5 or x[0] in sys.argv[4:]]:
  a,b,t=build(n,k);prev.append((a,b,t))
 for n in('case','flag','horn'):Image.fromarray(load(n+'-a').astype('uint8')).save(OUT+f'museum-{n}.webp',quality=84,method=6)
 F=[f for y in(2001,2003,2005,2007,2009,2011,2013,2014,2016,2018) for f in glob.glob(ARAL+f'*_{y}*.jpg')];assert len(F)==10
 q=480;S=Image.new('RGB',(q*5,q*2))
 for i,f in enumerate(F):S.paste(Image.open(f).convert('RGB').crop((60,20,700,660)).resize((q,q),Image.LANCZOS),(i%5*q,i//5*q))
 S.save(OUT+'museum-aral.webp',quality=80,method=6)
 h=Image.open(RAW+'hall.png').convert('RGB');w=1600
 h.resize((1600,900),Image.LANCZOS).save(OUT+'museum-1600.webp',quality=82,method=6);h.resize((800,450),Image.LANCZOS).save(OUT+'museum-800.webp',quality=80,method=6)
 h.resize((1200,675),Image.LANCZOS).crop((0,22,1200,652)).save(OUT+'museum-og.jpg',quality=86)
 # 눈으로 볼 표: 열마다 전시, 줄마다 남길 몫
 s=230;P=[.75,.5,.25,.1];T=Image.new('RGB',(s*len(prev),s*(len(P)+1)))
 for i,(a,b,t) in enumerate(prev):
  T.paste(Image.fromarray((t*255).astype('uint8')).resize((s,s)),(i*s,0))
  for j,p in enumerate(P):
   c=p*1.1-.06;g=1-np.clip((t-(c-.04))/.08,0,1)[...,None];T.paste(Image.fromarray((b*(1-g)+a*g).clip(0,255).astype('uint8')).resize((s,s),Image.LANCZOS),(i*s,(j+1)*s))
 T.save('/tmp/mu/stages.jpg',quality=88)
