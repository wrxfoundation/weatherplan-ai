# 유리 덩어리 지도 만들기(한 번만). 나라 · 시도 구역을 두꺼운 무광 유리 덩어리로 세워 src/img/map-*.webp 를 굽는다.
#   python tools/make-map.py <폴더> <kr|krw|world> <light|dark> [크기 % 100] [표본 수 48]     (pip install bpy opencv-python-headless numpy pillow)
# 폴더: c50m.json · c10m.json(world-atlas 2.0.2 의 나라 도형을 [{n:이름,p:다각형들}] 로 푼 것. Natural Earth, 퍼블릭 도메인)
#       kr_sido.json(korea-drilldown-svg-map 0.1.0 의 시 · 도 도형을 {이름:다각형들} 로 푼 것. 2026-02-01 기준 행정동 경계, MIT. 원자료는 행정안전부 공개자료를 가공한 admdongkor)
# 바깥 윤곽은 Natural Earth, 시 · 도 사이 금만 뒤의 자료를 쓴다.
# 위에서 곧게 내려다보는 카메라에 덩어리를 남쪽으로 기울여 세운다. 그래서 윗면은 src/geo.mjs 의 식과 그대로 맞고(점 자리가 안 틀어진다) 옆면만 남쪽으로 보인다
import sys,os,json,math,time
import numpy as np,cv2,bpy,bmesh
from PIL import Image
D,NAME,MODE=sys.argv[1:4];PCT=int((sys.argv+['']*9)[4] or 100);SMP=int((sys.argv+['']*9)[5] or 48);OUT=os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/img')
J=lambda f:json.load(open(os.path.join(D,f),encoding='utf8'))
W0,H0,VT,VB=1000,520,8,516
KE,KW_,KS,KN,KW=132.2,124.4,32.95,38.85,400
WIDE=1.84 # krw: 우리나라를 가운데 두고 좌우로 넓힌 그림(기억 쪽). src/geo.mjs 의 KRW 와 같은 값
if NAME=='krw':d=(KE-KW_)*(WIDE-1)/2;KE+=d;KW_-=d;KW*=WIDE
def world(ll):
    la,l=np.radians(ll[:,1]),np.radians(ll[:,0]);q=la*la;q2=q*q
    x=l*(.8707-.131979*q+q2*(-.013791+q2*(.003971*q-.001529*q2)));y=la*(1.007226+q*(.015085+q2*(-.044475+.028874*q-.005916*q2)))
    k=W0/(2*math.pi*.8707);return np.stack([W0/2+x*k,H0/2-y*k-VT],1)
kk=KW/((KE-KW_)*math.cos(math.radians(36)));KH=round((KN-KS)*kk)
korea=lambda ll:np.stack([(ll[:,0]-KW_)*math.cos(math.radians(36))*kk,(KN-ll[:,1])*kk],1)
def unwrap(r):# 날짜변경선을 넘는 고리는 경도를 이어 편다. 남극은 극점까지 닫는다
    r=np.array(r,float);d=np.diff(r[:,0]);r[1:,0]-=360*np.cumsum(np.round(d/360))
    if abs(r[-1,0]-r[0,0])>300:r=np.vstack([r,[r[-1,0],-90],[r[0,0],-90],r[0]])
    n=np.maximum(1,np.ceil(np.abs(np.diff(r,axis=0)).max(1)/2)).astype(int)
    return np.vstack([r[i]+(r[i+1]-r[i])*np.arange(k)[:,None]/k for i,k in enumerate(n)])
def cut(r,v,s):
    o=[]
    for a,b in zip(r,np.roll(r,-1,0)):
        ia,ib=(a[0]-v)*s>=0,(b[0]-v)*s>=0
        if ia:o.append(a)
        if ia!=ib:o.append(a+(b-a)*(v-a[0])/(b[0]-a[0]))
    return np.array(o).reshape(-1,2)
def paint(L,polys,proj,sc,v,wrap):
    for p in polys:
        for s in((-360,0,360) if wrap else (0,)):
            q=[]
            for r in p:
                r=unwrap(r) if wrap else np.array(r,float)
                if wrap:
                    r=r+[s,0]
                    if r[:,0].max()<=-180 or r[:,0].min()>=180:continue
                    r=cut(r,-180,1);r=cut(r,180,-1) if len(r)>2 else r
                if len(r)>2:q.append(np.round(proj(r)*sc*16).astype(np.int32))
            if q:cv2.fillPoly(L,q,v,shift=4)
# ── 구역 번호 그림
SS=4
def world_labels(px):
    sc=px*SS/W0;L=np.zeros((round((VB-VT)*sc),px*SS),np.int32)
    C=J('c50m.json');same={'Somaliland':'Somalia','N. Cyprus':'Cyprus'};ids={}
    crimea=None
    for c in C:
        if c['n']=='Russia':# 크림반도는 우크라이나로 그린다
            for p in c['p']:
                a=np.array(p[0])
                if 32<a[:,0].min()and a[:,0].max()<37 and 44<a[:,1].min()and a[:,1].max()<46.5:crimea=p
            assert crimea is not None;c['p'].remove(crimea)
    for c in C:
        if c['n']=='Ukraine':c['p'].append(crimea)
        i=ids.setdefault(same.get(c['n'],c['n']),len(ids)+1);paint(L,c['p'],world,sc,i,True)
    return L,L>0
def korea_labels(px):
    sc=px*SS/KW;L=np.zeros((round(KH*sc),px*SS),np.int32);C=J('c10m.json');S=J('kr_sido.json')
    for i,c in enumerate(x for x in C if x['n']!='South Korea'):
        a=np.concatenate([np.array(r) for p in c['p'] for r in p])
        if a[:,0].max()>KW_-1 and a[:,0].min()<KE+1 and a[:,1].max()>KS-1 and a[:,1].min()<KN+1:paint(L,c['p'],korea,sc,100+i,False)
    sk=np.zeros_like(L);paint(sk,next(x for x in C if x['n']=='South Korea')['p'],korea,sc,1,False)
    for la,lo,r in((37.5,130.87,2.2),(37.24,131.87,1.5)):# 울릉도와 독도는 작아서 조금 키운다
        x,y=korea(np.array([[lo,la]]))[0]*sc;cv2.circle(sk,(round(x),round(y)),round(r*sc),1,-1)
    # 시 · 도 자료는 해안선이 조금 달라서, 땅마다 가장 가까운 시 · 도의 번호를 준다. 광주와 전남은 2026-07-01 에 전남광주통합특별시로 합쳤다
    T=np.zeros_like(L);same={'광주광역시':'전라남도'};names=list(S)
    for k,ps in S.items():paint(T,ps,korea,sc,names.index(same.get(k,k))+1,False)
    _,idx=cv2.distanceTransformWithLabels((T==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    lut=np.zeros(idx.max()+1,np.int32);lut[idx[T>0]]=T[T>0];N=lut[idx]
    L=np.where(sk>0,N,L);return L,(L>0)&(L<100)
# 톱니 같은 해안선은 유리를 깎은 것처럼 보이지 않는다. 구역마다 윤곽만 살짝 둥글린다(자리는 그대로)
def smooth(L,sg):
    out=np.zeros_like(L);best=np.full(L.shape,.42,np.float32);p=int(sg*4)
    ys,xs=np.nonzero(L);v=L[ys,xs];o=np.argsort(v,kind='stable');ys,xs,v=ys[o],xs[o],v[o];st=np.r_[0,np.nonzero(np.diff(v))[0]+1,len(v)]
    for a,b in zip(st[:-1],st[1:]):
        y0,y1,x0,x1=max(0,ys[a:b].min()-p),ys[a:b].max()+p+1,max(0,xs[a:b].min()-p),xs[a:b].max()+p+1
        m=cv2.GaussianBlur((L[y0:y1,x0:x1]==v[a]).astype(np.float32),(0,0),sg,borderType=cv2.BORDER_REPLICATE)
        B=best[y0:y1,x0:x1];w=m>B;B[w]=m[w];out[y0:y1,x0:x1][w]=v[a]
    return out
# ── 구역 번호 그림에서 윤곽을 딴다. gap 만큼 안으로 물려 덩어리 사이를 띄운다
def rings(L,gap,sg):
    e=np.zeros(L.shape,bool);v=L[1:]!=L[:-1];h=L[:,1:]!=L[:,:-1];e[1:]|=v;e[:-1]|=v;e[:,1:]|=h;e[:,:-1]|=h
    d=cv2.distanceTransform(((L>0)&~e).astype(np.uint8),cv2.DIST_L2,5);m=(d>gap).astype(np.uint8)
    cs,hi=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);out=[]
    def sm(c):
        c=c[:,0,:].astype(float);n=len(c)
        if n<12:return None
        k=np.arange(-4*int(sg+1),4*int(sg+1)+1);g=np.exp(-(k/sg)**2/2);g/=g.sum();q=sum(np.roll(c,-i,0)*w for i,w in zip(k,g)) if n>4*len(k)//3 else c
        st=max(2,int(sg*.9));return q[::st] if len(q)//st>5 else q[::2]
    for i,c in enumerate(cs):
        if hi[0][i][3]>=0:continue
        a=cv2.contourArea(c);o=sm(c)
        if o is None:continue
        hs=[];j=hi[0][i][2]
        while j>=0:
            q=sm(cs[j]);
            if q is not None and cv2.contourArea(cs[j])>500*SS*SS/(8 if NAME=='world' else 1):hs.append(q)
            j=hi[0][j][0]
        x,y=c[0,0];out.append((int(L[y,x]),a,[o]+hs))
    return out
def build(rs,scale,deep,slant,far,mat,matf,o_isle):
    for lab,a,poly in rs:
        isfar=far(lab);h=min(deep*(.38 if isfar else 1),o_isle*math.sqrt(a)*scale)
        cu=bpy.data.curves.new('b','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=h/2
        for r in poly:
            sp=cu.splines.new('POLY');sp.points.add(len(r)-1);sp.points.foreach_set('co',np.c_[r[:,0]*scale,-r[:,1]*scale,np.zeros(len(r)),np.ones(len(r))].astype(np.float32).ravel());sp.use_cyclic_u=True
        ob=bpy.data.objects.new('b',cu);bpy.context.collection.objects.link(ob);bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(ob)
        n=len(me.vertices);co=np.empty(n*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);t=(h/2-co[:,2]) # 윗면에서 내려온 깊이
        co[:,1]-=t*slant;co[:,2]=h+.004-t;me.vertices.foreach_set('co',co.ravel());bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();me.update()
        me.materials.clear();me.materials.append(matf if isfar else mat);bpy.context.collection.objects.link(bpy.data.objects.new('m',me))
def lin(c):return tuple(((v/255)/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for v in c)+(1,)
def glassmat(o,far=False):
    m=bpy.data.materials.new('g');m.use_nodes=True;t=m.node_tree;N=t.nodes;K=t.links;N.clear();out=N.new('ShaderNodeOutputMaterial');p=N.new('ShaderNodeBsdfPrincipled');h=o['deep']*(.38 if far else 1)
    p.inputs['Roughness'].default_value=o['rough'];p.inputs['IOR'].default_value=o['ior'];p.inputs['Transmission Weight'].default_value=o['trans']
    # 높이에 따라 빛깔이 달라진다: 윗면은 뿌연 유리, 옆면 가운데는 진하고 바닥 쪽으로 빛이 모인다
    g=N.new('ShaderNodeNewGeometry');s=N.new('ShaderNodeSeparateXYZ');K.new(g.outputs['Position'],s.inputs[0]);mr=N.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=0;mr.inputs['From Max'].default_value=h;K.new(s.outputs['Z'],mr.inputs['Value'])
    cr=N.new('ShaderNodeValToRGB');e=cr.color_ramp.elements;e[0].position=0;e[0].color=lin(o['foot']);e[1].position=1;e[1].color=lin(o['body']);q=e.new(.45);q.color=lin(o['mid']);q=e.new(.93);q.color=lin(o['edge']);K.new(mr.outputs[0],cr.inputs[0]);K.new(cr.outputs[0],p.inputs['Base Color'])
    er=N.new('ShaderNodeValToRGB');e=er.color_ramp.elements;e[0].position=0;e[0].color=(o['glow'],)*3+(1,);e[1].position=.55;e[1].color=(0,0,0,1);K.new(mr.outputs[0],er.inputs[0]);p.inputs['Emission Color'].default_value=lin(o['foot']);K.new(er.outputs[0],p.inputs['Emission Strength'])
    b=N.new('ShaderNodeBevel');b.samples=4;b.inputs['Radius'].default_value=o['bev']
    tx=N.new('ShaderNodeTexNoise');tx.inputs['Scale'].default_value=o['nz'];tx.inputs['Detail'].default_value=5;bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=o['bump'];bp.inputs['Distance'].default_value=.05
    K.new(tx.outputs[0],bp.inputs['Height']);K.new(b.outputs[0],bp.inputs['Normal']);K.new(bp.outputs[0],p.inputs['Normal'])
    lp=N.new('ShaderNodeLightPath');tr=N.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=lin(o['shadow']);mx=N.new('ShaderNodeMixShader');K.new(lp.outputs['Is Shadow Ray'],mx.inputs[0]);K.new(p.outputs[0],mx.inputs[1]);K.new(tr.outputs[0],mx.inputs[2]);K.new(mx.outputs[0],out.inputs['Surface']);return m
def scene(rs,W,H,px,o,far,out,samples,pct,sea):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';cy=sc.cycles;cy.device='CPU';cy.samples=samples;cy.use_denoising=True;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.03;cy.max_bounces=10;cy.transmission_bounces=8;cy.caustics_refractive=False;cy.caustics_reflective=False;cy.sample_clamp_indirect=4
    sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.resolution_percentage=pct;sc.view_settings.view_transform='Standard'
    u=W/100;v=H/100;scale=.01 # 화면 100px 이 한 칸
    build(rs,scale,o['deep'],o['slant'],far,glassmat(o),glassmat({**o,**o["far"]},True),o["isle"])
    bpy.ops.mesh.primitive_plane_add(size=1,location=(u/2,-v/2,0));pl=bpy.context.object;pl.scale=(u,v,1);pm=bpy.data.materials.new('p');pm.use_nodes=True;q=pm.node_tree.nodes['Principled BSDF'];im=bpy.data.images.load(sea);ti=pm.node_tree.nodes.new('ShaderNodeTexImage');ti.image=im;pm.node_tree.links.new(ti.outputs[0],q.inputs['Base Color']);q.inputs['Roughness'].default_value=1;q.inputs['Specular IOR Level'].default_value=0;pl.data.materials.append(pm)
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=max(u,v);co=bpy.data.objects.new('c',cam);co.location=(u/2,-v/2,20);bpy.context.collection.objects.link(co);sc.camera=co
    su=bpy.data.lights.new('s','SUN');su.energy=o['sun'];su.angle=math.radians(o['soft']);so=bpy.data.objects.new('s',su);so.rotation_euler=(math.radians(0),math.radians(-o['tilt']),math.radians(-38));bpy.context.collection.objects.link(so)
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=lin(o['sky']);w.node_tree.nodes['Background'].inputs[1].default_value=o['amb']
    sc.render.image_settings.file_format='PNG';sc.render.filepath=out;bpy.ops.render.render(write_still=True)

# 구운 그림을 마무리한다: 바다 빛깔이 화면의 --sea 와 똑같아지게 맞추고, 잿빛으로 뜨는 자리는 하늘빛 쪽으로 조금 당긴다
def finish(T,sea,kr):
    im=np.asarray(Image.open(T+'.png').convert('RGB')).astype(np.float32);h,w=im.shape[:2];p=im[2:round(h*.03),-round(w*.1):] if kr else im[round(h*.45):round(h*.49),round(w*.1):round(w*.14)]
    k=np.array(sea)/np.median(p.reshape(-1,3),0);im=im*k;d=np.clip(9-(im[...,2]-im[...,0]),0,None);im[...,0]-=d*.75;im[...,1]-=d*.2;im[...,2]+=d*.25
    f=os.path.join(OUT,f"map-{NAME}{'' if MODE=='light' else '-d'}.webp");Image.fromarray(np.clip(im,0,255).round().astype(np.uint8)).save(f,quality=88,method=5);print(f,k.round(2),os.path.getsize(f)//1024,'KB')
BASE=dict(slant=.84,rough=.34,ior=1.3,trans=.25,nz=2.2,bump=.12,sun=2.2,soft=9,tilt=48,sky=(236,244,250),amb=.58)
LIGHT=dict(body=(214,230,240),edge=(196,218,232),mid=(104,158,190),foot=(176,212,230),glow=.24,shadow=(178,205,220),far=dict(body=(228,239,246),edge=(214,229,238),mid=(182,206,220)))
DARK=dict(body=(108,137,152),edge=(150,181,197),mid=(44,72,87),foot=(92,130,149),glow=.1,shadow=(120,140,150),far=dict(body=(44,59,67),edge=(58,76,86),mid=(26,39,46)))
SEA=dict(light=((234,244,250),(80,96,107)),dark=((23,33,38),(143,157,165))) # style.css 의 --sea 와 --ink-3. 바꾸면 여기도 바꾼다
if __name__=='__main__':
    kr=NAME!='world';px=1120 if NAME=='kr' else 2160;H=round(KH*px/KW) if kr else round((VB-VT)*px/W0);o={**BASE,**(LIGHT if MODE=='light' else DARK),**(dict(deep=.62,bev=.06,isle=2.9) if kr else dict(deep=.25,bev=.025,isle=4))}
    L=korea_labels(px)[0] if kr else world_labels(px)[0];L=smooth(L,(3.2 if kr else .9)*SS);M=40;L=cv2.copyMakeBorder(L,M*SS,M*SS,M*SS,M*SS,cv2.BORDER_REPLICATE) # 화면 가장자리에서 땅이 잘려 보이지 않게 밖으로 더 늘인다
    # 아주 작은 섬은 기둥처럼 보여서 낮게 세우고, 더 작은 것은 뺀다
    rs=[(l,a/SS**2,[r/SS-M for r in p]) for l,a,p in rings(L,(2.9 if kr else .75)*SS,12 if kr else 5) if a/SS**2>(22 if kr else 7)]
    sea,ink=SEA[MODE];b=np.empty((H,px,3),np.uint8);b[:]=sea
    if not kr:# 위도선은 바다에 그려 유리 밑에 깔린다
        for la in(-60,-30,0,30,60):
            l=b.copy();cv2.polylines(l,[np.round(world(np.stack([np.linspace(-180,180,73),np.full(73,float(la))],1))*px/W0*16).astype(np.int32)],False,ink,2,cv2.LINE_AA,4);k=.17 if la else .3;b=cv2.addWeighted(b,1-k,l,k,0)
    T=os.path.join(os.environ.get('TMPDIR','/tmp'),f'mk-{NAME}-{MODE}');Image.fromarray(b).save(T+'-sea.png');scene(rs,px,H,px,o,lambda l:kr and l>=100,T+'.png',SMP,PCT,T+'-sea.png')
    print(len(rs),'덩어리');finish(T,sea,kr)
