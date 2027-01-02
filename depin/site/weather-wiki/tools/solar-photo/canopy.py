# 같은 나무를 44미터 네모에 이어 붙게 심고 똑바로 위에서 떠서 숲 지붕 결을 만든다
import os,sys
PH,WK=os.environ['PH'],os.environ['W'] # 받은 자료 폴더, 작업 폴더
import bpy,math,random,numpy as np,os
from mathutils import Vector
L=44.;res=1024;S=bpy.context.scene
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
src={}
for a,k in(('jacaranda_tree','jacaranda_tree_LOD1'),('tree_small_02','tree_small_02_LOD1'),('fir_tree_01','fir_tree_01_a_LOD1'),('fir_tree_01','fir_tree_01_c_LOD1')):
    with bpy.data.libraries.load(f'{PH}/model/{a}/{a}.blend',link=False) as(f,t):t.objects=[k]
    src[k]=t.objects[0].data
K=list(src.values());r=random.Random(4);P=[]
def far(x,y,d):return all(math.hypot((x-a+L/2)%L-L/2,(y-b+L/2)%L-L/2)>d+e for a,b,e in P)
n=0
for d,cnt in((3.3,14),(2.3,40),(1.7,90)):
    for _ in range(cnt*30):
        if cnt<=0:break
        x,y=r.random()*L,r.random()*L
        if not far(x,y,d):continue
        cnt-=1;P.append((x,y,d));j=0 if d>3 else r.choice((1,1,2,2,3)) if d>2 else r.choice((1,1,2,3))
        zt=11+r.random()*3.5;h=[19.3,4.56,18.9,14.5][j];w=[24.4,3.6,6.5,6.2][j];s=d*2.9/w;rz=r.random()*6.28
        for dx in(-L,0,L):
            for dy in(-L,0,L):
                if -6<x+dx<L+6 and -6<y+dy<L+6:
                    for c in range([1,2,2,3][j]):
                        o=bpy.data.objects.new('t',K[j]);S.collection.objects.link(o);o.scale=(s*(1+.05*c),s*(1+.05*c),s*[1,1.6,1,1][j]);o.location=(x+dx,y+dy,zt-h*o.scale[2]-(3.5 if d<2 else 0));o.rotation_euler=(0,0,rz+c*2.1);n+=1
print('n',n)
me=bpy.data.meshes.new('pl');me.from_pydata([(-20,-20,0),(80,-20,0),(80,80,0),(-20,80,0)],[],[(0,1,2,3)]);m=bpy.data.materials.new('g');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.03,.035,.012,1);me.materials.append(m);S.collection.objects.link(bpy.data.objects.new('pl',me))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=1
S.render.engine='CYCLES';S.cycles.samples=56;S.cycles.use_denoising=False;S.cycles.max_bounces=5;S.cycles.transparent_max_bounces=20;S.render.resolution_x=S.render.resolution_y=res;S.view_settings.view_transform='Standard'
vl=S.view_layers[0];vl.use_pass_normal=True;vl.use_pass_z=True;S.use_nodes=True;nt=S.node_tree;nt.nodes.clear();rl=nt.nodes.new('CompositorNodeRLayers');fo=nt.nodes.new('CompositorNodeOutputFile');fo.base_path=f'{WK}/can';fo.format.file_format='OPEN_EXR';fo.format.color_depth='32';fo.file_slots.clear()
for i,(a,b) in enumerate((('n','Normal'),('c','Image'),('z','Depth'))):fo.file_slots.new(a);nt.links.new(rl.outputs[b],fo.inputs[i])
co=nt.nodes.new('CompositorNodeComposite');nt.links.new(rl.outputs['Image'],co.inputs[0])
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(cam);S.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=L;cam.location=(L/2,L/2,60);cam.data.clip_end=200
bpy.ops.render.render()
def load(p):
    im=bpy.data.images.load(p);return np.array(im.pixels[:],dtype=np.float32).reshape(res,res,4)[::-1]
np.savez(f'{WK}/can.npz',n=load(f'{WK}/can/n0001.exr')[...,:3],c=load(f'{WK}/can/c0001.exr')[...,:3],z=load(f'{WK}/can/z0001.exr')[...,0])
