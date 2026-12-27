# 지도의 산맥을 돋울 높낮이 자료를 받는다: python tools/get-dem.py <폴더>  →  <폴더>/dem/world.npz · kr.npz · wx.npz (모두 38MB 쯤, 저장소에는 넣지 않는다)
# Terrain Tiles(AWS 공개 자료, terrarium 형식). 원자료는 SRTM · GMTED2010 · ETOPO1 등이며 https://github.com/tilezen/joerd/blob/master/docs/attribution.md 에 적혀 있다
import math,os,sys,numpy as np,cv2,urllib.request,concurrent.futures as cf
O=os.path.join(sys.argv[1],'dem');os.makedirs(O,exist_ok=True)
def grab(z,x,y):
    for t in range(4):
        try:b=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x%2**z}/{y}.png',timeout=30).read();break
        except OSError as e:err=e
    else:raise err
    a=cv2.imdecode(np.frombuffer(b,np.uint8),1).astype(np.float32);return a[...,2]*256+a[...,1]+a[...,0]/256-32768
def box(name,z,w,e,s,n):
    N=2**z;X=lambda l:(l+180)/360*N;Y=lambda f:(1-math.asinh(math.tan(math.radians(f)))/math.pi)/2*N
    x0,x1,y0,y1=int(X(w)),math.ceil(X(e)),max(0,int(Y(n))),min(N,math.ceil(Y(s)));J=[(x,y) for y in range(y0,y1) for x in range(x0,x1)]
    with cf.ThreadPoolExecutor(12) as p:R=list(p.map(lambda t:grab(z,*t),J))
    a=np.vstack([np.hstack(R[i*(x1-x0):(i+1)*(x1-x0)]) for i in range(y1-y0)]);np.savez_compressed(os.path.join(O,name),h=np.round(a).astype(np.int16),z=z,x0=x0,y0=y0);print(name,a.shape)
box('world',4,-180,179.99,-85,85);box('kr',8,120.4,136.3,32.6,39.2);box('wx',6,99,151,21,53)
