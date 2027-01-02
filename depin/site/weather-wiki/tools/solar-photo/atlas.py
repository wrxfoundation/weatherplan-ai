# make-arcade-solar-real.py 가 구운 것을 한 장(built.webp)과 glb 로 모은다: python3 atlas.py <art 폴더>
import os,sys
PH,WK=os.environ['PH'],os.environ['W'] # 받은 자료 폴더, 작업 폴더
# 구운 그림을 한 장에 모으고, 조각 자리와 결을 glb 대신 바로 parts 꼴로 적는다
import numpy as np,json,struct,os,sys,glob
from PIL import Image
D=f'{WK}/bk/';OUT=sys.argv[1]
g=lambda x:np.clip(x,0,1)**(1/2.2)
L=[('house0',512),('house1',512),('house2',512),('house3',512),('house4',512),('house5',512),('yard',512),('bat',512),('tower',512),('sub',256),('vinyl',256),('stop',256),('ptop',128),('sbase',128),('mbase',64),('mtop',128),('car',128),('truck',128),('pbase',128)]
W,Hh=2048,1536;A=np.zeros((Hh,W,3));pos={};x=y=0
slots=[(i*512,j*512) for j in range(2) for i in range(4)]+[(0,1024)]
s256=[(512,1024),(768,1024),(512,1280)];s128=[(768+i*128,1280+j*128) for j in range(2) for i in range(4)]
GAIN=float(os.environ.get('GAIN','1.0'))
for n,s in L:
    if not os.path.exists(D+n+'.npy'):continue
    p=slots.pop(0) if s==512 else s256.pop(0) if s==256 else s128.pop(0);pos[n]=(p,s);a=np.load(D+n+'.npy')[::-1]
    A[p[1]:p[1]+s,p[0]:p[0]+s]=a*GAIN
im=Image.fromarray((g(A)*255).astype('uint8'));im.save(OUT+'/built.webp',quality=int(os.environ.get('Q','76')),method=6)
# glb 로 적어 pack-parts.mjs 에 넘긴다
bufs=[];views=[];acc=[];mesh=[];nodes=[]
def add(a,t,ct,mm=False):
    b=a.tobytes();views.append(dict(buffer=0,byteOffset=sum(map(len,bufs)),byteLength=len(b)));bufs.append(b+b'\0'*(-len(b)%4));q=dict(bufferView=len(views)-1,componentType=ct,count=len(a),type=t)
    if mm:q.update(min=a.min(0).tolist(),max=a.max(0).tolist())
    acc.append(q);return len(acc)-1
for f in sorted(glob.glob(D+'*_m.npz')):
    n=os.path.basename(f)[:-6];z=np.load(f);p,u,nn=z['p'],z['u'],z['n'];P=np.stack([p[:,0],p[:,2],-p[:,1]],1).astype('f4');N=np.stack([nn[:,0],nn[:,2],-nn[:,1]],1).astype('f4')
    if n in pos:(px,py),s=pos[n];U=np.stack([(px+u[:,0]*s)/W,1-(py+(1-u[:,1])*s)/Hh],1).astype('f4')
    else:U=u.astype('f4')
    at=dict(POSITION=add(P,'VEC3',5126,True),NORMAL=add(N,'VEC3',5126),TEXCOORD_0=add(U,'VEC2',5126));mesh.append(dict(name=n,primitives=[dict(attributes=at,indices=add(np.arange(len(P),dtype='u4'),'SCALAR',5125))]));nodes.append(dict(mesh=len(mesh)-1,name=n));print(n,len(P)//3,end=' ')
B=b''.join(bufs);J=json.dumps(dict(asset=dict(version='2.0'),buffers=[dict(byteLength=len(B))],bufferViews=views,accessors=acc,meshes=mesh,nodes=nodes,scenes=[dict(nodes=list(range(len(nodes))))],scene=0)).encode();J+=b' '*(-len(J)%4)
open(f'{WK}/real.glb','wb').write(struct.pack('<III',0x46546C67,2,12+8+len(J)+8+len(B))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(B),0x004E4942)+B)
