# 실제 나무 모델을 여러 높이각 · 방향에서 떠서 빛깔과 결(법선)을 남긴다. 인자: 이름 모델 부품 높이각들 방향들 크기 표본
import os,sys
PH,WK=os.environ['PH'],os.environ['W'] # 받은 자료 폴더, 작업 폴더
import bpy,sys,math,os,numpy as np
from mathutils import Vector
OUT=f'{WK}/tr';os.makedirs(OUT,exist_ok=True)
name,asset,keys,pitches,yaws,res,spp=sys.argv[1],sys.argv[2],sys.argv[3].split(','),[float(x) for x in sys.argv[4].split(',')],[float(x) for x in sys.argv[5].split(',')],int(sys.argv[6]),int(sys.argv[7])
bpy.ops.wm.open_mainfile(filepath=f'{PH}/model/{asset}/{asset}.blend',use_scripts=False)
sc=bpy.context.scene;obs=[bpy.data.objects[k] for k in keys]
S2=bpy.data.scenes.new('r');bpy.context.window.scene=S2 if bpy.context.window else S2
cp=int(os.environ.get('CP','1'));sink=float(os.environ.get('SINK','0'));base=list(obs)
for i in range(1,cp):
    for o in base:
        q=bpy.data.objects.new(o.name+str(i),o.data);obs.append(q);q['k']=i
for o in obs:S2.collection.objects.link(o);o.location=(0,0,0);o.hide_render=False;o.hide_viewport=False
for o in obs:
    k=o.get('k',0);o.rotation_euler=(0,0,k*float(os.environ.get('RO','2.1')));xy=float(os.environ.get('XY','1'));o.scale=(xy*(1+.05*k),xy*(1+.05*k),float(os.environ.get('ZZ','1'))*(1-.07*k))
bpy.context.view_layer.update()
bb=[o.matrix_world@Vector(c) for o in obs for c in o.bound_box];lo=Vector([min(v[i] for v in bb) for i in range(3)]);hi=Vector([max(v[i] for v in bb) for i in range(3)])
H=hi.z-sink;W=max(hi.x-lo.x,hi.y-lo.y);c=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,0));R=max(H,W*1.02);print('SIZE',name,round(W,2),round(H,2),flush=True)
me=bpy.data.meshes.new('pl');me.from_pydata([(-200,-200,sink),(200,-200,sink),(200,200,sink),(-200,200,sink)],[],[(0,1,2,3)]);pl=bpy.data.objects.new('pl',me);pl.is_holdout=True;S2.collection.objects.link(pl)
w=bpy.data.worlds.new('w');S2.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=1
S2.render.engine='CYCLES';S2.cycles.samples=spp;S2.cycles.use_denoising=False;S2.cycles.max_bounces=6;S2.cycles.transparent_max_bounces=24;S2.render.film_transparent=True;S2.render.resolution_x=S2.render.resolution_y=res;S2.render.threads_mode='AUTO';S2.view_settings.view_transform='Standard'
vl=S2.view_layers[0];vl.use_pass_normal=True;S2.use_nodes=True;nt=S2.node_tree;nt.nodes.clear();rl=nt.nodes.new('CompositorNodeRLayers');rl.scene=S2;fo=nt.nodes.new('CompositorNodeOutputFile');fo.base_path=OUT;fo.format.file_format='OPEN_EXR';fo.format.color_depth='32';fo.file_slots.clear();fo.file_slots.new('n');fo.file_slots.new('c');nt.links.new(rl.outputs['Normal'],fo.inputs[0]);nt.links.new(rl.outputs['Image'],fo.inputs[1]);co=nt.nodes.new('CompositorNodeComposite');nt.links.new(rl.outputs['Image'],co.inputs[0])
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S2.collection.objects.link(cam);S2.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=R*1.04;cam.data.clip_end=500
mid=Vector((c.x,c.y,sink+H/2))
def load(p):
    im=bpy.data.images.load(p);a=np.array(im.pixels[:],dtype=np.float32).reshape(res,res,4)[::-1];bpy.data.images.remove(im);return a
for p in pitches:
    for y in yaws:
        a=math.radians(p);b=math.radians(y);d=Vector((math.cos(a)*math.sin(b),-math.cos(a)*math.cos(b),math.sin(a)))
        cam.location=mid+d*100;cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
        bpy.context.view_layer.update()
        bpy.ops.render.render(scene=S2.name)
        n=load(f'{OUT}/n0001.exr')[...,:3];m=np.array(cam.rotation_euler.to_matrix());n=n@m # 카메라 쪽 좌표
        col=load(f'{OUT}/c0001.exr');np.savez_compressed(f'{OUT}/{name}_{int(p)}_{int(y)}.npz',n=n.astype(np.float16),c=col.astype(np.float16),R=R*1.04,H=H)
