# 눈 게임들이 함께 쓰는 그림 둘을 만든다: <bpy 가 있는 파이썬> tools/make-arcade-snowland.py <나갈 폴더>
# snow.webp  이어 붙는 눈 표면(빨강·초록은 기울기, 파랑은 높이)  ridge.webp  멀리 보이는 눈 덮인 산줄기(바탕은 비어 있음)
import sys,os,math
import numpy as np
from PIL import Image
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True);rs=np.random.default_rng(7)
def field(n,lo,hi,p,ax=1.,ang=0.):
    f=np.fft.fft2(rs.standard_normal((n,n)));k=np.fft.fftfreq(n)*n;x,y=np.meshgrid(k,k);c,s=math.cos(ang),math.sin(ang);u=(x*c+y*s)*ax;v=(-x*s+y*c);r=np.hypot(u,v);r[0,0]=1
    w=r**-p*np.exp(-(r/hi)**2)*(1-np.exp(-(r/lo)**4));o=np.fft.ifft2(f*w).real;return (o-o.mean())/o.std()
n=768
big=field(n,2.5,14,1.7);drift=field(n,8,60,1.6,3.2,.5);drift=np.where(drift>0,drift**.8,drift*.35);fine=field(n,30,250,.9)
H=big*1.0+drift*.34+fine*.035
gx=(np.roll(H,-1,1)-np.roll(H,1,1))*n/2;gy=(np.roll(H,-1,0)-np.roll(H,1,0))*n/2
k=1/60;im=np.stack([np.clip(.5+gx*k*.5,0,1),np.clip(.5-gy*k*.5,0,1),np.clip(.5+H*.17,0,1)],-1)
Image.fromarray((im*255).astype('uint8')).save(OUT+'/snow.webp',quality=90,method=6)
if len(sys.argv)>2:sys.exit()
import bpy
from mathutils import Vector,noise
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=40;S.cycles.use_denoising=True
# 산줄기: 먼 것과 가까운 것 두 겹. 능선은 접힌 잡음
nx,ny=900,240;V=[];TAU=math.tau
def rid(x,y):
    a=0;w=1;f=1;p=1
    for o in range(8):
        v=1-abs(noise.noise(Vector((x*f+3.1*o,y*f+1.7*o,.4*o))));v*=v;a+=v*w*p;p=min(1,v*1.25);w*=.5;f*=2.07
    return a
for j in range(ny):
    for i in range(nx):
        x=(i/(nx-1)*2-1)*16;y=j/(ny-1)*9;e=math.sin(min(1,j/(ny-1)*1.15)*math.pi)**.8;big=.65+.5*noise.noise(Vector((x*.16+9,y*.1,2)))
        V.append((x,y,e*(rid(x*.3,y*.34)-.55)*2.5*big))
F=[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]
me=bpy.data.meshes.new('r');me.from_pydata(V,[],F);me.update();[setattr(p,'use_smooth',True) for p in me.polygons];ob=bpy.data.objects.new('r',me);S.collection.objects.link(ob)
m=bpy.data.materials.new('m');m.use_nodes=True;t=m.node_tree;B=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED');G=t.nodes.new('ShaderNodeNewGeometry');X=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(G.outputs['Normal'],X.inputs[0]);N=t.nodes.new('ShaderNodeTexNoise');N.inputs['Scale'].default_value=5;N.inputs['Detail'].default_value=10;t.links.new(G.outputs['Position'],N.inputs['Vector'])
A=t.nodes.new('ShaderNodeMath');A.operation='MULTIPLY_ADD';t.links.new(N.outputs[0],A.inputs[0]);A.inputs[1].default_value=.5;t.links.new(X.outputs['Z'],A.inputs[2]);R=t.nodes.new('ShaderNodeValToRGB');e=R.color_ramp.elements;e[0].position=.74;e[0].color=(.1,.13,.19,1);e[1].position=.86;e[1].color=(.93,.96,1,1);t.links.new(A.outputs[0],R.inputs[0]);t.links.new(R.outputs[0],B.inputs['Base Color']);B.inputs['Roughness'].default_value=.9;me.materials.append(m)
L=bpy.data.lights.new('s','SUN');L.energy=2.7;L.angle=.01;L.color=(1,.95,.86);o=bpy.data.objects.new('s',L);o.rotation_euler=(math.radians(50),0,math.radians(-58));S.collection.objects.link(o)
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;b=next(x for x in W.node_tree.nodes if x.type=='BACKGROUND');b.inputs[0].default_value=(.42,.62,1,1);b.inputs[1].default_value=.75
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=27;co=bpy.data.objects.new('c',c);co.location=(0,-20,4.6);co.rotation_euler=(math.radians(82),0,0);S.collection.objects.link(co);S.camera=co
S.render.resolution_x=2400;S.render.resolution_y=480;S.render.film_transparent=True;S.view_settings.view_transform='Standard';S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.render.filepath='/tmp/ridge.png';bpy.ops.render.render(write_still=True)
im=Image.open('/tmp/ridge.png');im.save(OUT+'/ridge.webp',quality=86,method=6);print(im.size,im.getbbox())
