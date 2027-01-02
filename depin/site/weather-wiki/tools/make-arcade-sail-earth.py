# 「뱃길」 지구본 그림 만들기. 모두 NASA GIBS(지구 관측 위성 그림 창구)에서 받는 실제 위성 그림이다. 열쇠도 돈도 안 든다.
#   python tools/make-arcade-sail-earth.py <받아 둘 폴더>
# day.webp    땅과 바다 바닥(Blue Marble, 그늘진 높낮이와 바다 깊이) + 북극 바다 얼음(2020-06-20 VIIRS)
# cloud.webp  그날의 구름(북쪽 2020-06-20, 남쪽 2020-03-28 VIIRS). 햇빛이 물에 번쩍인 띠는 뺀다
# night.webp  밤 불빛(VIIRS 2012) · sea.webp 바다 자리
# storm.webp  왼쪽 태풍 망쿳(2018-09-12), 오른쪽 북대서양 온대저기압(2020-06-20). 북반구 방향, 남반구는 뒤집어 쓴다
import os,sys,urllib.request
import numpy as np
from PIL import Image,ImageFilter
D=sys.argv[1];os.makedirs(D,exist_ok=True);O=os.path.join(os.path.dirname(__file__),'..','src','arcade','sail','art')
B='https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&SRS=EPSG:4326&FORMAT=image/jpeg&STYLES='
def get(n,l,box,w,h,t=''):
    f=os.path.join(D,n+'.jpg')
    if not os.path.exists(f):
        q=urllib.request.Request(f'{B}&LAYERS={l}&BBOX={box}&WIDTH={w}&HEIGHT={h}&TIME={t}',headers={'User-Agent':'Mozilla/5.0'})
        open(f,'wb').write(urllib.request.urlopen(q,timeout=200).read())
    return Image.open(f).convert('RGB')
A=lambda im:np.asarray(im,np.float32)/255
I=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def blur(a,r):
    p=int(r*3);b=np.concatenate([a[:,-p:],a,a[:,:p]],1);b=np.pad(b,((p,p),(0,0)),'edge');return A(I(b).filter(ImageFilter.GaussianBlur(r)))[p:-p,p:-p]
def low(a,n):  # 둘레에서 가장 어두운 값(반으로 줄여 빠르게)
    h,w=a.shape;s=I(a).resize((w//4,h//4),Image.BOX)
    return A(s.filter(ImageFilter.MinFilter(n)).filter(ImageFilter.GaussianBlur(n/2)).resize((w,h),Image.BICUBIC))
V='VIIRS_SNPP_CorrectedReflectance_TrueColor';W='-180,-90,180,90'
day=A(get('D4','BlueMarble_ShadedRelief_Bathymetry',W,4096,2048));ng=A(get('B4','BlueMarble_NextGeneration',W,4096,2048));nl=A(get('N4','VIIRS_CityLights_2012',W,4096,2048))
j=A(get('J4',V,W,4096,2048,'2020-06-20'));m=A(get('M4',V,W,4096,2048,'2020-03-28'))
lat=(90-(np.arange(2048)+.5)/2048*180)[:,None]
sea=(1-ss(.02,.07,ng[...,1]-.0))*(ng[...,2]>=ng[...,0]-.02);sea=blur(sea,1.1)
# 북극 바다는 여름 위성 그림의 얼음으로 잇는다
k=ss(66,76,lat)*sea;ice=j.mean(2)[...,None]*np.array([.93,.97,1.02],np.float32);hole=ss(.02,.06,j.mean(2));ice=ice*hole[...,None]+.9*(1-hole[...,None])
out=day*(1-k[...,None])+ice*k[...,None]
I(out).save(O+'/day.webp',quality=74,method=6)
def cloud(a,base):
    g=a.min(2);b=base.min(2);c=np.clip((g-b*.9-.1)/(1-b*.9-.1),0,1);t=ss(46,38,np.abs(lat));f=low(g,13)*t*(sea);c=np.clip((c-f*1.05)/(1-np.minimum(f,.8)),0,1);return ss(.16,1.,c)**1.15
cj,cm=cloud(j,day),cloud(m,day);s=ss(-34,-46,lat);c=cj*(1-s)+cm*s;c*=ss(76,64,lat)*ss(-80,-68,lat)
I(c).resize((2560,1280),Image.LANCZOS).save(O+'/cloud.webp',quality=44,method=6)
l=np.clip(nl[...,0]-nl[...,2]*.42-.06,0,1)*1.5;I(l).resize((2048,1024),Image.LANCZOS).save(O+'/night.webp',quality=66,method=6)
I(sea).resize((2048,1024),Image.LANCZOS).save(O+'/sea.webp',quality=70,method=6)
# 폭풍 둘
def storm(im,cx,cy,r,e):
    im=im.crop((int(cx-r),int(cy-r),int(cx+r),int(cy+r))).resize((512,512),Image.LANCZOS);g=A(im).min(2);y,x=np.mgrid[-1:1:512j,-1:1:512j];q=np.hypot(x,y)
    return np.clip((g-.12)/.84,0,1)**.9*ss(.98,e,q)
T=get('T',V,'126.4,5,144.4,23',1000,1000,'2018-09-12');L=get('L',V,'-44,42,0,70',1200,1200,'2020-06-20')
if __name__=='__main__':
    c=[float(v) for v in(sys.argv[2:] or [500,500,470,610,600,520])]
    I(np.concatenate([storm(T,*c[:3],.5),storm(L,*c[3:],.55)],1)).save(O+'/storm.webp',quality=72,method=6)
