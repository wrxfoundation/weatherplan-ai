# 재난 체험의 차와 배를 만든다: python tools/make-sim-fleet.py <받아 둔 폴더>
# 사람들이 이름을 적으면 자유롭게 쓰게 내놓은 모델(CC BY 4.0)과 CC0 모델을 받아 면을 줄이고, 색과 무늬를 그림 한 장에 모아
# src/sim/assets/ 에 fleet.bin · fleet.json · fleet.webp 로 담는다. 누구의 모델인지는 assets/LICENSE.txt 와 화면의 「알아 두기」에 적는다
# 폴더에는 Objaverse(huggingface.co/datasets/allenai/objaverse)의 <앞 여덟 자>.glb 와 opengameart.org 의 bus.blend 가 있어야 한다. pip 의 bpy 와 Pillow · numpy 가 필요하다
import bpy, bmesh, gzip, io, json, math, os, struct, sys
import numpy as np
from PIL import Image, ImageFilter
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'sim', 'assets'); CACHE = os.path.abspath(sys.argv[1]); S = 2048
ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None
# 칸의 갈래: 무늬 · 칠(물건마다 다른 색) · 유리 · 앞등 · 뒷등 · 쇠 · 고무와 검은 플라스틱 · 선실 창(밤에 불이 켜진다)
TEX, PAINT, GLASS, HEAD, TAIL, STEEL, RUB, CABIN = range(8)
W = (1, 1, 1); BLACK = (.02, .02, .022)
P = lambda r=.32: (PAINT, W, r); G = (GLASS, (.02, .025, .03), .1); R = (RUB, BLACK, .85); K = (RUB, (.035, .035, .038), .6); M = (STEEL, (.5, .51, .53), .35); T = lambda r=.6: (TEX, None, r); C = lambda c, r=.6: (TEX, c, r)
WH = (1.28, -1.36)  # 세단의 바퀴 축 자리
def sedan(m, p):  # 등과 그릴이 유리와 한 재질이라 자리로 가른다. p: 앞 · 위 · 옆
    if m == 'Focus_Plastics': return P()  # 틈을 막는 안쪽 판
    if m == 'Focus_Plastics.001' and p[0] > 1.4 and p[1] < .85: return (HEAD, (.55, .57, .6), .2) if abs(p[2]) > .42 and p[1] > .5 else K
def wagon(m, p):
    if m == '.007' and p[0] > 1.4 and p[1] < .95: return (HEAD, (.55, .57, .6), .2)
    if m == '.002' and p[1] < .68 and min(abs(p[0] - 1.36), abs(p[0] + 1.35)) < .33 and abs(p[2]) > .6 and math.hypot(min(abs(p[0] - 1.36), abs(p[0] + 1.35)), p[1] - .33) < .29: return M
# 이름: 자료, 갈래, 길이 m, 앞쪽, [몸 · 바퀴의 삼각형], 바퀴 재질, 재질마다 쓸 것(없으면 버린다), 무늬 칸, 물에 잠기는 깊이
MODELS = {
    'sedan': dict(src='57c58f9a', kind='car', len=4.55, front='-y', tri=(9500, 1500), wheel=['Focus_Wheel'], fix=sedan, mat={'Focus_Body': P(), 'Focus_Salon': K, 'Focus_Plastics': G, 'Focus_Grid': K, 'Focus_Ligth': (TAIL, (.45, .02, .015), .25), 'Focus_Exhaust_Pipe': M, 'Focus_Wheel': 'wheel'}),
    'wagon': dict(src='c14f271c', kind='car', len=4.75, front='+y', tri=(7600, 1300), wheel=['.006', 'material'], fix=wagon, mat={'.002': P(), '.003': (TAIL, (.45, .02, .015), .25), '.001': K, 'material': M, '.004': G, '.007': G, 'material_0': K, 'Material': C((.75, .76, .74)), '.006': R}),
    'hatch': dict(src='d9c29cdd', kind='car', len=3.55, stray=1, front=math.pi / 2, half=1, tri=(2500, 650), wheel=['Rims', 'Tires'], mat={'RandomColor_3': P(), 'RandomColor_4': G, 'RandomColor_6': K, 'RandomColor_7': K, 'Rims': M, 'Tires': R, '222-1901-R': (TAIL, (.45, .02, .015), .25), 's_MLV_v_F_f_2900591410_072012': (HEAD, (.55, .57, .6), .2)}),
    'kei': dict(src='d5d93879', kind='car', len=3.75, front='-y', tri=(3600, 0), mat={'*': T(.5)}, cell=[512]),
    'jeep': dict(src='5e87e88a', kind='car', len=4.3, front='-y', tri=(3000, 0), mat={'*': T(.7)}, cell=[512]),
    'bus': dict(src='bus', kind='bus', len=11, tall=1.16, front='+x', tri=(1700, 1500), wheel=['Tire', 'Bolt', 'Metal'], mat={'Body': P(.35), 'Windows': G, 'karmi': K, 'Metal': M, 'Tire': R, 'Bolt': M, 'Indicators': C((.8, .28, .02), .3), 'FrontLights': (HEAD, (.55, .57, .6), .2), 'RearLights': (TAIL, (.45, .02, .015), .25)}),
    'lorry': dict(src='2819f027', kind='bus', len=14, front='+x', tri=(3600, 0), mat={'*': T(.5)}, cell=[512]),
    'refuse': dict(src='5d505fdb', kind='bus', len=7.8, front='-x', tri=(2300, 0), mat={'*': T(.5)}, cell=[512]),
    'trawl': dict(src='2f894eb7', kind='boat', len=14, front='+x', tri=(6200, 0), draft=1.9, mat={'*': T(.7), 'eclairage': (TEX, None, .4)}, cell={'bateau_peche_coque': 512, 'chalut': 256, 'machinerie': 128, '*': 128}),
    'cutter': dict(src='385b039e', kind='boat', len=10.5, front='-y', tri=(4600, 0), draft=1.2, mat={'*': T(.7), 'Glass': (CABIN, (.03, .035, .04), .1), 'GreenLight': C((.02, .5, .05), .3), 'RedLight': C((.6, .02, .01), .3)}, cell={'MainColor': 512, 'Wood': 256, 'Metal': 256, 'Plastic': 128}),
    'seiner': dict(src='649c006b', kind='boat', len=12.5, front='+x', tri=(5200, 0), draft=1.3, sat=.85, mat={'*': T(.5)}, cell=[512, 512]),
    'dragger': dict(src='c28524ca', kind='boat', len=13, front='-x', tri=(5200, 0), draft=1.9, sat=.75, mat={'*': T(.7), 'glass': (CABIN, (.03, .035, .04), .1)}, cell={'body': 512, 'kabin': 256, 'Makara': 128, 'tarus': 128, 'stairs': 128, '*': 64}),
    'tug': dict(src='1024ef70', kind='boat', len=12, front='-y', tri=(4600, 0), draft=1.5, sat=.68, mat={'*': T(.5), 'glass_mat': (CABIN, (.03, .035, .04), .1)}, cell={'metal_mat': 512, '*': 64}),
    'coaster': dict(src='43d9799d', kind='boat', len=9.5, front='+x', tri=(4600, 0), draft=1.3, sat=.85, mat={'Boat': T(.6), 'Extra': T(.6), 'Fish': T(.6)}, cell={'Boat': 512, 'Extra': 256, 'Fish': 128}),
    'motor': dict(src='dc676eac', kind='boat', len=7.4, front='-y', tri=(2800, 0), draft=.6, mat={'white': C((.72, .73, .73), .35), 'black': C((.03, .03, .035), .4), 'silver': M}),
    'skiff': dict(src='b488d632', kind='boat', len=5.4, front='+x', tri=(1200, 0), draft=.28, mat={'*': T(.7)}, cell=[256]),
    'yacht': dict(src='048ca9ab', kind='boat', len=11, front='+x', tri=(5200, 0), draft=1.1, sat=.62, ao=.6, mat={'*': T(.5)}, cell=[512]),
    'cruise': dict(src='bb782326', kind='ship', len=128, front='-y', tri=(9000, 0), draft=6, out=1, mat={'*': C((.86, .87, .88), .5), 'Color_008': (CABIN, (.04, .05, .06), .15), 'Color_003': C((.12, .2, .32)), 'Color_006': C((.12, .3, .2)), 'Color_C05': C((.5, .36, .22)), 'Buff': C((.75, .66, .5)), 'Color_H06': C((.03, .3, .42), .15), 'Water_Pool_Light': C((.03, .3, .42), .15)}),
}
# 무늬에서 지울 글자 · 번호판 · 상표: (재질, 1024칸 좌표 상자, 'flat' 한 색으로 · 'blur' 번지게)
ERASE = {'lorry': [('*', (150, 70, 800, 205), 'flat'), ('*', (25, 115, 66, 215), 'flat'), ('*', (60, 300, 700, 415), 'flat'), ('*', (785, 350, 820, 440), 'flat'), ('*', (535, 540, 655, 606), 'flat'), ('*', (425, 830, 530, 876), 'flat'), ('*', (225, 548, 275, 576), 'flat')],
         'cutter': [('MainColor', (8, 685, 120, 740), 'blur'), ('MainColor', (560, 200, 622, 320), 'blur')], 'kei': [('*', (690, 462, 768, 526), 'flat')], 'skiff': [('*', (25, 840, 220, 1010), 'blur')], 'trawl': [('accessoires', (195, 205, 375, 460), 'flat')]}
def repaint(name, a):  # 너무 새빨갛고 새파란 배는 빛바래게, 화물차의 노란 운전석은 짙은 파랑으로
    f = MODELS[name].get('sat', 1); g = a.mean(-1, keepdims=True); a = g + (a - g) * f
    if name != 'lorry': return a
    y = ((a[..., 0] > 1.6 * a[..., 2]) & (a[..., 0] > 60) & (a[..., 1] > .4 * a[..., 0]))[..., None]; g = a[..., :1] / 255; return np.where(y, np.concatenate([g * 34, g * 72, g * 148], -1), a)
def load(src):
    p = os.path.join(CACHE, src + '.glb'); bpy.ops.wm.read_factory_settings(use_empty=True)
    if not os.path.exists(p): bpy.ops.wm.open_mainfile(filepath=os.path.join(CACHE, src + '.blend'), load_ui=False, use_scripts=False); return {}, None
    bpy.ops.import_scene.gltf(filepath=p); b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; r = {}
    def im(t): v = j['bufferViews'][j['images'][j['textures'][t['index']]['source']]['bufferView']]; o = v.get('byteOffset', 0); return j['textures'][t['index']]['source'], B[o:o + v['byteLength']]
    for m in j['materials']:
        q = m.get('extensions', {}).get('KHR_materials_pbrSpecularGlossiness', {}); p = m.get('pbrMetallicRoughness', {}); t = q.get('diffuseTexture') or p.get('baseColorTexture'); r.setdefault(base(m.get('name', '')), im(t) if t else None)
    return r, j
def part(o, mats, inv):  # 재질로 갈라 낸다
    q = o.copy(); q.data = o.data.copy(); bpy.context.collection.objects.link(q); b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.delete(b, geom=[f for f in b.faces if (nm(q, f.material_index) in mats) == inv], context='FACES'); b.to_mesh(q.data); b.free(); return q
nm = lambda o, i: base(o.data.materials[i].name)
def base(n): return n[:-4] if len(n) > 4 and n[-4] == '.' and n[-3:].isdigit() and n[:-4] else n
def thin(o, tri):
    me = o.data; n = sum(len(p.vertices) - 2 for p in me.polygons)
    if n > tri > 0:
        bpy.context.view_layer.objects.active = o; m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tri / n; m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
def sel(L):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]
geo = {}; cells = {}
for name, d in MODELS.items():
    if ONLY and name not in ONLY: continue
    tx, j = load(d['src']); L = [o for o in bpy.data.objects if o.type == 'MESH']; known = d['mat']; spec = lambda m: known.get(m, known.get('*'))
    for o in L: o.hide_set(False); o.hide_viewport = False; o.modifiers.clear() if j else None
    sel(L); bpy.ops.object.make_single_user(object=True, obdata=True); bpy.ops.object.convert(target='MESH'); bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    if len(L) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.delete(b, geom=[f for f in b.faces if spec(nm(o, f.material_index)) is None], context='FACES'); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5 * max(o.dimensions)); d.get('out') and bmesh.ops.recalc_face_normals(b, faces=b.faces); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(o.data); b.free()
    if d.get('stray'):  # 멀리 떨어진 부스러기를 버리고, 비스듬히 놓인 것을 바로 돌린다
        b = bmesh.new(); b.from_mesh(o.data); V = np.array([v.co[:2] for v in b.verts]); w = np.array([any(nm(o, f.material_index) in d['wheel'] for f in v.link_faces) for v in b.verts])
        a = min((np.ptp(V[w] @ [np.cos(a), np.sin(a)]) * np.ptp(V[w] @ [-np.sin(a), np.cos(a)]), a) for a in np.linspace(0, np.pi / 2, 721))[1]; V = V @ np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]]); lo, hi = V[w].min(0), V[w].max(0); e = np.array([.07, .11]) * (hi - lo).max()
        bmesh.ops.delete(b, geom=[v for v, i in zip(b.verts, ((V < lo - e) | (V > hi + e)).any(1)) if i], context='VERTS'); b.to_mesh(o.data); b.free(); d['front'] += float(-a); print('튼 각', a, hi - lo)
    # 앞을 +x 로, 길이를 실제 크기로, 바닥(배는 물에 닿는 높이)을 0 으로
    n = len(o.data.vertices); co = np.empty(n * 3, 'f'); o.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3); a = d['front'] if isinstance(d['front'], float) else {'+x': 0, '-y': math.pi / 2, '+y': -math.pi / 2, '-x': math.pi}[d['front']]; c, s = math.cos(a), math.sin(a); co = co @ np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]]); lo, hi = co.min(0), co.max(0); k = d['len'] / (hi[0] - lo[0]); co = (co - [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]) * k; co[:, 2] = co[:, 2] * d.get('tall', 1) - d.get('draft', 0); o.data.vertices.foreach_set('co', co.astype('f').ravel()); o.data.update()
    if d.get('half'):  # 성한 오른쪽 반만 남겨 두었다가 줄인 뒤에 마주 붙인다
        b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, 0, 0), plane_no=(0, 1, 0), clear_outer=True); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(o.data); b.free()
    n0 = len(o.data.polygons)
    for lod in (0, 1):
        q = o.copy(); q.data = o.data.copy(); bpy.context.collection.objects.link(q); f = 1 if lod == 0 else min(.2, 1300 / max(1, d['tri'][0])); w = d.get('wheel')
        if w: A = part(q, w, True); B = part(q, w, False); bpy.data.objects.remove(q); thin(A, int(d['tri'][0] * f)); thin(B, int(d['tri'][1] * f * (1 if lod == 0 else .6))); sel([A, B]); bpy.ops.object.join(); q = bpy.context.view_layer.objects.active
        else: thin(q, int(d['tri'][0] * f))
        if d.get('half'):
            b = bmesh.new(); b.from_mesh(q.data); g = bmesh.ops.duplicate(b, geom=b.verts[:] + b.edges[:] + b.faces[:])['geom']; fs = [f for f in g if isinstance(f, bmesh.types.BMFace)]
            for v in g: 
                if isinstance(v, bmesh.types.BMVert): v.co.y *= -1
            bmesh.ops.reverse_faces(b, faces=fs); bmesh.ops.remove_doubles(b, verts=[v for v in b.verts if abs(v.co.y) < .004], dist=.004); b.to_mesh(q.data); b.free()
        sel([q]); bpy.ops.object.shade_smooth_by_angle(angle=.7)
        # 구석 그늘을 점마다 굽는다. 차는 땅에 놓인 채로
        me = q.data; at = me.color_attributes.new('ao', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color = at; o.hide_render = True; sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; wd = bpy.data.worlds.new('w'); sc.world = wd; wd.light_settings.distance = d['len'] * .16; g = None
        for x in bpy.data.objects: x.hide_render = x is not q
        if d['kind'] in ('car', 'bus'): bpy.ops.mesh.primitive_plane_add(size=60); g = bpy.context.object; sel([q])
        bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); g and bpy.data.objects.remove(g)
        ao = np.empty(len(at.data) * 4, 'f'); at.data.foreach_get('color', ao); ao = d.get('ao', 0) + (1 - d.get('ao', 0)) * ao.reshape(-1, 4)[:, 0]
        uv = me.uv_layers.active.data if me.uv_layers else None; Q = []
        for p in me.polygons:
            m = nm(q, p.material_index); ce = p.center; at3 = (ce.x, ce.z, -ce.y); v = (d['fix'](q.data.materials[p.material_index].name, at3) if d.get('fix') else None) or spec(m)
            if v == 'wheel': r = min(math.hypot(ce.x - h, ce.z - .32) for h in WH); v = M if r < .225 and p.normal.y * ce.y > .0 or r < .2 else R
            key = None; fu = fv = 0; cl, col, ro = v
            if col is None and tx.get(m) and uv:
                cs = d['cell']; order = list(dict.fromkeys(x[0] for x in tx.values() if x)); sz = cs[min(order.index(tx[m][0]), len(cs) - 1)] if isinstance(cs, list) else cs.get(m, cs.get('*', 64)); key = (name, m if isinstance(cs, dict) else tx[m][0]); cells.setdefault(key, (sz, tx[m][1], m)); t = [uv[i].uv for i in p.loop_indices]; fu, fv = math.floor(min(z[0] for z in t) + 1e-3), math.floor(min(z[1] for z in t) + 1e-3)
            for i in p.loop_indices: V = me.vertices[me.loops[i].vertex_index].co; N = me.corner_normals[i].vector; Q.append((V.x, V.z, -V.y, N.x, N.z, -N.y, uv[i].uv[0] - fu if key else 0, 1 - (uv[i].uv[1] - fv) if key else 0, *(col or W), ao[i], ro, cl, key))
        geo[name + ('_' if lod else '')] = Q; bpy.data.objects.remove(q)
    X = np.array([q[:3] for q in geo[name]]); U = np.array([q[6:8] for q in geo[name]]); print(name, n0, '->', len(geo[name]) // 3, len(geo[name + '_']) // 3, 'box', X.min(0).round(2), X.max(0).round(2), 'uv>1 %.3f' % (U > 1.01).any(1).mean(), flush=True)
# ── 무늬 모으기
D = Image.new('RGB', (S, S), (255, 255, 255)); at = {}; free = [(0, 0, S)]
for k, (sz, raw, m) in sorted([((None, 0), (32, None, None))] + list(cells.items()), key=lambda c: -c[1][0]):
    free.sort(key=lambda f: (f[2], f[1], f[0])); f = next(f for f in free if f[2] >= sz); free.remove(f); x, y, w = f
    while w > sz: w //= 2; free += [(x + w, y, w), (x, y + w, w), (x + w, y + w, w)]
    at[k] = (x, y, sz)
    if not raw: continue
    im = Image.open(io.BytesIO(raw)).convert('RGB')
    for mm, (x0, y0, x1, y1), how in ERASE.get(k[0], []):
        if mm not in ('*', m): continue
        bx = [round(v * im.size[i % 2] / 1024) for i, v in enumerate((x0, y0, x1, y1))]; c = im.crop(bx); im.paste(Image.new('RGB', c.size, tuple(int(v) for v in np.median(np.asarray(c).reshape(-1, 3), 0))) if how == 'flat' else c.filter(ImageFilter.MedianFilter(31)), bx[:2])
    D.paste(Image.fromarray(repaint(k[0], np.asarray(im.resize((sz, sz), Image.LANCZOS), float)).clip(0, 255).astype('u1')), (x, y))
print('빈 칸', sorted(f[2] for f in free)[-6:]); D.save(os.path.join(OUT, 'fleet.webp'), quality=82, method=6)
# ── 점마다 20바이트: 자리 int16×3 · 갈래 · 법선 int8×3 · 거칠기 · 그림 자리 uint16×2 · 색 uint8×3(감마 2.2) · 구석 그늘
buf = bytearray(); man = {}
for name, Q in geo.items():
    sc = max(abs(c) for q in Q for c in q[:3]) / 32767; uniq = {}; ix = []; vb = bytearray()
    for q in Q:
        x, y, sz = at[q[14] or (None, 0)]; e = 1.2 / sz; u, v = ((min(max(c, 0), 1) * (1 - 2 * e) + e) if q[14] else .5 for c in q[6:8])
        z = struct.pack('<3hh4b2H4B', *(int(round(c / sc)) for c in q[:3]), q[13], *(int(round(max(-1, min(1, c)) * 127)) for c in q[3:6]), int(q[12] * 127), int((x + u * sz) / S * 65535), int((y + v * sz) / S * 65535), *(int(round(255 * min(1, c) ** (1 / 2.2))) for c in q[8:11]), int(round(255 * min(1, q[11]))))
        if z not in uniq: uniq[z] = len(uniq); vb += z
        ix.append(uniq[z])
    X = np.array([q[:3] for q in Q]); man[name] = dict(v=len(buf), nv=len(uniq), s=sc, ni=len(ix), box=[X.min(0).round(2).tolist(), X.max(0).round(2).tolist()]); buf += vb; man[name]['i'] = len(buf); buf += struct.pack('<%dH' % len(ix), *ix)
    if not name.endswith('_'): man[name]['k'] = MODELS[name]['kind']
    while len(buf) % 4: buf.append(0)
open(os.path.join(OUT, 'fleet.bin'), 'wb').write(gzip.compress(bytes(buf), 9, mtime=0)); json.dump(man, open(os.path.join(OUT, 'fleet.json'), 'w'), separators=(',', ':'))
print('fleet', len(man), 'bytes', len(buf), 'gz', os.path.getsize(os.path.join(OUT, 'fleet.bin')))
