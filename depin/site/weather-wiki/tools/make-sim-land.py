# 재난 체험의 산을 만든다: python tools/make-sim-land.py <받아 둘 폴더> [land] [tex] [crag]   (이름을 빼면 셋 다)
#  land: 설악산 둘레의 실제 높이 자료(NASA SRTM, 누구나 쓸 수 있는 공개 자료)를 줄이고 도시 둘레에 맞춰 앉힌 뒤, 빗물이 골짜기를 파게 하고 바위 등성이를 세운다 → land.bin
#  tex : 벼랑 무늬 셋(Poly Haven CC0)과, 장면의 나무 그림을 위에서 내려다본 숲 무늬 → rock.webp
#  crag: 스캔한 바위 여섯 가지(Poly Haven CC0)의 면을 줄인다 → crags.bin
# numpy · scipy · numba · Pillow, 그리고 crag 에는 pip 의 bpy(블렌더)가 필요하다. 땅의 식(coast · base · riverX)은 src/sim/js/world.js 와 같아야 한다
import gzip,json,os,struct,sys,urllib.request
import numpy as np
from numba import njit
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates
from scipy.spatial import cKDTree
CACHE=os.path.abspath(sys.argv[1]);SIM=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','sim','assets','')
def get(u):return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=120).read()
def keep(sub,name,url):
    p=os.path.join(CACHE,sub,name);os.makedirs(os.path.dirname(p),exist_ok=True)
    if not os.path.exists(p):open(p,'wb').write(get(url() if callable(url) else url))
    return p
# ── 실제 높이 자료. 1초(약 30m) 간격, 북쪽이 위
def tile(n):
    a=np.frombuffer(gzip.open(keep('dem',n+'.hgt.gz',f'https://s3.amazonaws.com/elevation-tiles-prod/skadi/{n[:3]}/{n}.hgt.gz')).read(),'>i2').astype(np.float32).reshape(3601,3601);a[a<-100]=0;return a
A=None
def dem(x,z,k,lat,lon,yaw=0): # 화면 뒤쪽(-z)이 서쪽. k 는 줄이는 배수
    global A
    if A is None:A=gaussian_filter(np.concatenate([tile('N38E128')[:-1],tile('N37E128')]),1.15) # 1m 단위로 끊긴 계단을 편다
    c,s=np.cos(yaw),np.sin(yaw);u,v=x*c-z*s,x*s+z*c;n,e=u*k,v*k;r=(39-lat)*3600-n/30.87;q=(lon-128)*3600+e/(30.87*np.cos(np.radians(lat)));return map_coordinates(A,[r,q],order=3,mode='nearest')
def smooth(a,b,v):t=np.clip((v-a)/(b-a),0,1);return t*t*(3-2*t)
def lerp(a,b,t):return a+(b-a)*t
# 매끈한 잡음
def noise(x,z,s,seed,oct=4):
    r=np.random.default_rng(seed);t=0;a=.5;q=0
    for o in range(oct):
        g=r.random((256,256)).astype(np.float32);t=t+a*map_coordinates(g,[(z/s)%256,(x/s)%256],order=3,mode='grid-wrap');q+=a;a*=.5;s/=2.03
    return t/q
riverX=lambda z:-44+13*np.sin(z/95)+9*np.sin(z/41+1)*smooth(-40,-240,z)-60*smooth(-300,-560,z)-120*smooth(-700,-1500,z)
def coast(x):
    b=104+10*np.sin(x/70)-16*smooth(-330,-420,x);b0=104+10*np.sin(16/70);return np.where(x>16,b0+(138-b0)*smooth(16,30,x),b)
def base(x,z):
    d=coast(x)-z;h=2.1+1.6*smooth(10,170,d)+4.6*smooth(170,360,d)+7*smooth(330,470,d);off=-d
    return np.where(d>0,lerp(-.1,h,smooth(-6,40,d)),-.032*off-1.2*smooth(0,60,off)-9*smooth(120,420,off))
def target(x,z):
    n=noise(x,z,150,1);m=noise(x,z,420,2,3)
    # 도시 가장자리에서 얼마나 물러났나
    eb=-z-214-(n-.5)*70;es=np.abs(x)-396-(n-.5)*46;e=np.maximum(eb,es);e=np.where((eb>0)&(es>0),np.hypot(eb,es),e)
    e=e-120*np.exp(-((x+158)/120)**2-((z+276)/58)**2)
    big=dem(-x+230,z,3.4,38.13,128.52)/3.3-22          # 뒤의 큰 산줄기
    low=dem(-x,z,2.3,38.105,128.60,.25)/3.3;low=low-gaussian_filter(low,260/abs(x[0,1]-x[0,0]))+56+34*(m-.5) # 앞산
    low=np.maximum(low,8)
    far=smooth(260,1150,e+(m-.5)*200);h=lerp(low*1.05,np.maximum(big,low*.7),far)
    h=h*smooth(0,250,e)**.85
    # 강을 따라 들어가는 골짜기
    rv=np.abs(x-riverX(z));v=smooth(14,(110+90*smooth(-300,-900,z))*(.55+.9*noise(x,z,120,8,3)),rv)**1.25;deep=smooth(-1500,-620,z);fl=np.maximum(0,(-z-260)*.036)
    h=lerp(h,np.minimum(h,fl+h*v),np.where(z<-190,deep,0))
    # 두 곶: 바다로 뻗다가 벼랑으로 끝난다
    ln=np.where(x<0,318,362)+90*(noise(x,z,260,5,3)-.5)+520*(noise(x,z*0,900,6,3)-.62)*smooth(640,1500,np.abs(x))
    s=1-smooth(-26,34,z-ln);dip=.62+.38*smooth(220,-120,z);cape=np.where(z>60,s,1)*dip
    return np.maximum(0,h*cape),e
@njit
def erode(h,fix,n,seed,cell,rad,cap,dep,ero,life):
    np.random.seed(seed);H,W=h.shape;flow=np.zeros_like(h)
    for _ in range(n):
        x=np.random.random()*(W-3)+1;y=np.random.random()*(H-3)+1;dx=dy=0.;v=1.;w=1.;s=0.
        for t in range(life):
            i=int(x);j=int(y)
            if i<1 or j<1 or i>=W-2 or j>=H-2:break
            u=x-i;q=y-j;a=h[j,i];b=h[j,i+1];c=h[j+1,i];d=h[j+1,i+1];gx=(b-a)*(1-q)+(d-c)*q;gy=(c-a)*(1-u)+(d-b)*u;h0=a*(1-u)*(1-q)+b*u*(1-q)+c*(1-u)*q+d*u*q
            dx=dx*.12-gx*.88;dy=dy*.12-gy*.88;l=(dx*dx+dy*dy)**.5
            if l<1e-6:break
            dx/=l;dy/=l;X=x+dx;Y=y+dy;I=int(X);J=int(Y)
            if I<1 or J<1 or I>=W-2 or J>=H-2:break
            U=X-I;Q=Y-J;h1=h[J,I]*(1-U)*(1-Q)+h[J,I+1]*U*(1-Q)+h[J+1,I]*(1-U)*Q+h[J+1,I+1]*U*Q;dh=h1-h0;flow[j,i]+=w
            C=max(-dh/cell,.02)*v*w*cap*cell
            if s>C or dh>0:
                m=min(dh,s) if dh>0 else (s-C)*dep
                s-=m;m2=m*(1-fix[j,i]);h[j,i]+=m2*(1-u)*(1-q);h[j,i+1]+=m2*u*(1-q);h[j+1,i]+=m2*(1-u)*q;h[j+1,i+1]+=m2*u*q
            else:
                m=min((C-s)*ero,-dh)*(1-fix[j,i]);tot=0.
                for p in range(-rad,rad+1):
                    for o in range(-rad,rad+1):
                        r=rad+.5-(p*p+o*o)**.5
                        if r>0 and 0<=j+p<H and 0<=i+o<W:tot+=r
                for p in range(-rad,rad+1):
                    for o in range(-rad,rad+1):
                        r=rad+.5-(p*p+o*o)**.5
                        if r>0 and 0<=j+p<H and 0<=i+o<W:h[j+p,i+o]-=m*r/tot
                s+=m
            v=(max(0.,v*v-dh/cell*2.2))**.5;v=min(v,3.);w*=.985;x=X;y=Y
    return flow
def blocks(x,z,s,seed): # 모난 바윗덩이: 칸마다 높이와 기울기가 다르다
    r=np.random.default_rng(seed);x0,z0=x.min()-s*3,z.min()-s*3;nx,nz=int((x.max()-x0)/s)+4,int((z.max()-z0)/s)+4
    i,j=np.meshgrid(np.arange(nx),np.arange(nz));px=x0+(i+r.random(i.shape))*s;pz=z0+(j+r.random(i.shape))*s;_,k=cKDTree(np.c_[px.ravel(),pz.ravel()]).query(np.c_[x.ravel(),z.ravel()])
    k=k.reshape(x.shape);R=r.random((4,nx*nz));px,pz=px.ravel(),pz.ravel();return R[0][k]-.45+((x-px[k])*(R[1][k]-.5)+(z-pz[k])*(R[2][k]-.5))/s*1.6
def rocky(H,x,z,cell,e):
    # 바위가 드러나는 자리: 큰 산등성이의 볼록하고 가파른 곳, 바닷가 벼랑
    q=gaussian_filter(H,7/cell);c1=(q-gaussian_filter(H,24/cell))/5;c2=(q-gaussian_filter(H,75/cell))/20;gy,gx=np.gradient(q,cell);sl=np.hypot(gx,gy);n=noise(x,z,380,13,3);m=noise(x,z,60,14,4)
    ridge=smooth(.15,1.1,.4*c1+.95*c2+(m-.5)*.9)*smooth(.27,.52,sl+(m-.5)*.3+.12*np.clip(c2,0,1))*smooth(.4,.58,n+.3*smooth(110,300,H)-.12*smooth(900,2600,np.hypot(x,z)))
    sea=smooth(.42,.7,sl+(m-.5)*.3)*smooth(150,215,z)*(np.abs(x)>400);return np.maximum(ridge,sea)*smooth(40,130,e)
def crags(H,x,z,cell,e):
    k=rocky(H,x,z,cell,e);wx=(noise(x,z,40,31,3)-.5)*26;wz=(noise(x,z,40,32,3)-.5)*26;A=12*smooth(20,140,H)+16*smooth(130,280,H)+4+12*smooth(170,240,z)*smooth(6,30,H)
    u=np.maximum(k,gaussian_filter(k,10/cell)*.9);d=(blocks(x+wx,z+wz,44,41)+.28)*A*1.15+(blocks(x+wx*.6,z+wz*.6,17,42)*A*.5 if cell<6 else 0);return H+u*d,k
def grid(x0,x1,z0,z1,c):return np.meshgrid(np.arange(x0,x1+.1,c),np.arange(z0,z1+.1,c))
FINE=(-900,900,-1140,420,3);MID=(-3000,3000,-3840,480,12);FAR=(-9000,9000,-9000,600,60)
def make():
    x,z=grid(*MID);H,e=target(x,z);b=np.maximum(base(x,z),-1);S=b+H;fix=1-smooth(0,60,e)
    f=erode(S,fix,60000,3,12.,1,1.,.03,.2,60);H=np.maximum(0,S-b);H,_=crags(H,x,z,12,e)
    X,Z=grid(*FINE);r=(Z-MID[2])/12,(X-MID[0])/12;F=map_coordinates(H,r,order=3);_,E=target(X,Z)
    F=np.maximum(0,F);F,k=crags(F,X,Z,3,E);B=np.maximum(base(X,Z),-1);S=B+F+(noise(X,Z,24,21,3)-.5)*3*smooth(10,60,F);fx=1-smooth(0,50,E)
    fl=erode(S,fx,260000,5,3.,2,1.2,.05,.25,90);F=np.maximum(0,S-B)*smooth(0,18,E)
    # 가운데(촘촘)와 둘레(성근)를 이어 붙인다
    k=rocky(F,X,Z,3,E);return dict(rock=k,mid=H,fine=F,flow=fl,x=x,z=z,X=X,Z=Z,E=E,far=target(*grid(*FAR))[0])
@njit
def open_sky(h,cell,R):
    H,W=h.shape;o=np.ones((H,W));K=16
    for j in range(H):
        for i in range(W):
            s=0.
            for k in range(K):
                a=k*6.2831853/K;dx=np.cos(a);dy=np.sin(a);m=0.;t=1.2
                while t*cell<R:
                    x=int(i+dx*t+.5);y=int(j+dy*t+.5)
                    if x<0 or y<0 or x>=W or y>=H:break
                    v=(h[y,x]-h[j,i])/(t*cell)
                    if v>m:m=v
                    t*=1.35
                s+=1-m/(1+m*m)**.5
            o[j,i]=s/K
    return o
def enc(a,s): # 이웃에서 미리 헤아린 값과의 차이만 적는다
    q=np.round(a/s).astype(np.int32);p=np.zeros_like(q);p[1:,1:]=q[1:,:-1]+q[:-1,1:]-q[:-1,:-1];p[0,1:]=q[0,:-1];p[1:,0]=q[:-1,0];d=q-p;d=np.where(d<0,-2*d-1,2*d).astype(np.uint16);return (d&255).astype(np.uint8).tobytes()+(d>>8).astype(np.uint8).tobytes()
def enc8(a):q=np.clip(np.round(a*31),0,31).astype(np.uint8);d=q.copy();d[:,1:]=q[:,1:]-q[:,:-1];return d.tobytes()
def land():
    d=make();X,Z,F,M=d['X'],d['Z'],d['fine'],d['mid'];mx=np.minimum.reduce([X+900,900-X,Z+1140,np.where(Z>300,999,420-Z)]);w=smooth(0,60,mx)
    F=lerp(map_coordinates(M,[(Z+3840)/12,(X+3000)/12],order=1),F,w);xf,zf=grid(*FAR);far=d['far'];xm,zm=d['x'],d['z']
    w=smooth(0,300,np.minimum.reduce([xm+3000,3000-xm,zm+3840]));M=lerp(map_coordinates(far,[(zm+9000)/60,(xm+9000)/60],order=1),M,w)
    F[F<.05]=0;M[M<.05]=0;km=rocky(M,xm,zm,12,np.full_like(xm,999.));kf=d['rock'];bf=np.maximum(base(X,Z),-1)+F;bm=np.maximum(base(xm,zm),-1)+M
    af,am=open_sky(bf,3.,260),open_sky(bm,12.,700);print('ao',af.min(),af.mean(),am.min())
    raw=enc(F,.05)+enc(M,.1)+enc(far,.2)+enc8(kf)+enc8(km)+enc8(af)+enc8(am);z=gzip.compress(raw,9,mtime=0);open(SIM+'land.bin','wb').write(z);print('land',len(raw)//1024,len(z)//1024)
def rocks():
    for n in ['marble_cliff_03','rock_face_03','aerial_rocks_02']:
        for k in ['Diffuse','nor_gl','AO']:keep('rock',f'{n}_{k}.jpg',lambda:json.loads(get('https://api.polyhaven.com/files/'+n))[k]['1k']['jpg']['url'])
def tex():
    rocks()
    N=1024;out=[];rk=lambda n,k:os.path.join(CACHE,'rock',f'{n}_{k}.jpg')
    for n in ['marble_cliff_03','rock_face_03','aerial_rocks_02']:
        g=lambda k:np.asarray(Image.open(rk(n,k)).convert('RGB')).astype(np.float32)/255
        c=g('Diffuse');ao=g('AO')[...,:1];nr=g('nor_gl');l=c.mean(2,keepdims=True);c=l+(c-l)*(.55 if n!='aerial_rocks_02' else .9);c=c*(.45+.55*ao)
        out+=[c,np.dstack([nr[...,:2],ao[...,0]])]
    # 위에서 내려다본 숲: 장면에 쓰는 나무 그림을 빽빽이 심어 이음매 없이 찍는다
    D=Image.open(SIM+'tree-d.webp').convert('RGBA');Q=Image.open(SIM+'tree-n.webp').convert('RGB').resize((2048,3840));r=np.random.default_rng(4);C=np.zeros((N,N,3),np.float32)+.05;C[...,1]+=.02;V=np.zeros((N,N,3),np.float32)+.5;HT=np.zeros((N,N),np.float32)
    T=[]
    for i in range(640):
        k=[1,0,3,2,4,3,4][r.integers(7)];T.append((r.random()*.75+.25,k,r.integers(8),r.random()*N,r.random()*N,[150,150,210,230,190,210,190][[1,0,3,2,4].index(k)]*(.5+.42*r.random())))
    for h,k,f,x,y,s in sorted(T):
        s=int(s);b=(f*256,(k*3+2)*256,f*256+256,(k*3+3)*256);t=np.asarray(D.crop(b).resize((s,s),3)).astype(np.float32)/255;q=np.asarray(Q.crop(b).resize((s,s),3)).astype(np.float32)/255;a=np.clip((t[...,3:]-.4)*5,0,1);iy=(np.arange(s)+int(y))%N;ix=(np.arange(s)+int(x))%N;I=np.ix_(iy,ix);sh=np.clip(gaussian_filter(a[...,0],s*.06),0,1)[...,None]
        C[I]*=1-.35*sh;C[I]=C[I]*(1-a)+t[...,:3]*(.55+.5*h)*a;V[I]=V[I]*(1-a)+q*a
    V[...,2]=np.clip(C.mean(2)*2.4,0,1);out+=[C,V]
    im=(np.clip(np.vstack(out),0,1)*255+.5).astype(np.uint8);Image.fromarray(im).save(SIM+'rock.webp',quality=76,method=6);print('rock',os.path.getsize(SIM+'rock.webp')//1024)
    a=np.asarray(Image.open(SIM+'rock.webp').convert('RGB')).astype(np.float32)/255;print('RM',[[round(float(v),4) for v in (a[i*2*N:(i*2+1)*N]**2.2).mean((0,1))] for i in range(4)])
# ── 바위 덩어리
SRC={'pillar':('namaqualand_boulder_02',1500),'spire':('coast_land_rocks_02',1500),'cliff':('namaqualand_cliff_02',1500),'block':('namaqualand_boulder_03',520),'dome':('namaqualand_boulder_04',520),'stack':('coast_rocks_05',1200)}
def scan(n):
    o=os.path.join(CACHE,n);g=os.path.join(o,n+'.gltf')
    if os.path.exists(g):return g
    d=json.loads(get('https://api.polyhaven.com/files/'+n))['gltf']['1k']['gltf']
    for u,p in [(v['url'],k) for k,v in d['include'].items() if k.endswith('.bin')]+[(d['url'],n+'.gltf')]:
        q=os.path.normpath(os.path.join(o,p));assert q.startswith(o+os.sep);os.makedirs(os.path.dirname(q),exist_ok=True);open(q,'wb').write(get(u))
    j=json.load(open(g));[j.pop(k,None) for k in('images','textures','samplers')];j['materials']=[{'name':m.get('name','m')} for m in j.get('materials',[])];json.dump(j,open(g,'w'));return g
def crags_bin():
    import bpy,bmesh
    man={};blob=b''
    for name,(src,tri) in SRC.items():
        g=scan(src);bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=g);obs=[o for o in bpy.data.objects if o.type=='MESH'];bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in obs];bpy.context.view_layer.objects.active=obs[0]
        if len(obs)>1:bpy.ops.object.join()
        o=bpy.context.view_layer.objects.active;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);b=bmesh.new();b.from_mesh(o.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-3);bmesh.ops.triangulate(b,faces=b.faces);b.to_mesh(o.data);n0=len(b.faces);b.free()
        m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,tri/n0);m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d');bpy.ops.object.shade_smooth_by_angle(angle=.9);me=o.data
        P=[];V={};I=[]
        for p in me.polygons:
            for i in p.loop_indices:
                v=me.vertices[me.loops[i].vertex_index].co;n=me.corner_normals[i].vector;k=(round(v.x,4),round(v.z,4),round(-v.y,4),round(n.x,1),round(n.z,1),round(-n.y,1))
                if k not in V:V[k]=len(P);P.append((v.x,v.z,-v.y,n.x,n.z,-n.y))
                I.append(V[k])
        P=np.array(P);lo,hi=P[:,:3].min(0),P[:,:3].max(0);P[:,0]-=(lo[0]+hi[0])/2;P[:,2]-=(lo[2]+hi[2])/2;P[:,1]-=lo[1];s=1/max(hi-lo);P[:,:3]*=s
        nm=(P[:,3:6]).mean(0);print(name,n0,'->',len(I)//3,'verts',len(P),'size',(hi-lo).round(2),'faces',nm.round(2))
        man[name]=dict(nv=len(P),ni=len(I),box=[round(float(v),3) for v in (hi-lo)*s],f=[round(float(v),2) for v in nm]);blob+=np.round(P[:,:3]*32000).astype('<i2').tobytes()+np.round(P[:,3:6]*127).astype(np.int8).tobytes()+(b'\0' if len(P)%2 else b'')+np.array(I,'<u2').tobytes()
    h=json.dumps(man,separators=(',',':')).encode();h+=b' '*((-len(h))%4);raw=struct.pack('<I',len(h))+h+blob;z=gzip.compress(raw,9,mtime=0);open(SIM+'crags.bin','wb').write(z);print(len(raw),len(z))
if __name__=='__main__':
    w=sys.argv[2:] or ['land','tex','crag']
    if 'land' in w:land()
    if 'tex' in w:tex()
    if 'crag' in w:crags_bin()
