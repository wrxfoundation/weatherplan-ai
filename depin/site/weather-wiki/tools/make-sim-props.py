# 재난 체험의 길가 물건(실외기 · 배전함 · 의자 · 부표 · 바위 …)을 만든다: python tools/make-sim-props.py <받아 둘 폴더>
# Poly Haven 의 CC0 스캔 자료를 받아 면을 줄이고, 무늬를 그림 한 장에 모아 src/sim/assets/ 에 props.bin · props.json · prop-d.webp · prop-n.webp 로 담는다
# pip 의 bpy(블렌더)와 Pillow · numpy 가 필요하다. 모든 자료의 이용 조건은 https://polyhaven.com/license (CC0)
import bpy, bmesh, gzip, json, os, struct, sys, urllib.request
import numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'sim', 'assets'); CACHE = os.path.abspath(sys.argv[1]); S = 2048
# 이름: (자료, 쓸 물체의 이름(없으면 모두), 남길 삼각형, 무늬 칸 크기)
PROPS = {
    'ac': ('exterior_aircon_unit', ['exterior_aircon_unit'], 1100, [512, 128]), 'acr': ('exterior_aircon_unit', ['exterior_aircon_unit_rusted'], 1100, [512, 128]),
    'boxb': ('utility_box_01', None, 500, [512]), 'boxg': ('utility_box_02', None, 500, [512]),
    'barr': ('concrete_road_barrier', None, 420, [512]), 'barr2': ('concrete_road_barrier_02', None, 420, [512]),
    'hyd': ('fire_hydrant', ['fire_hydrant', 'fire_hydrant_cap_01', 'fire_hydrant_cap_02', 'fire_hydrant_cap_03'], 1300, [256]),
    'can': ('metal_trash_can', ['metal_trash_can_handle_left', 'metal_trash_can_lid', 'metal_trash_can', 'metal_trash_can_handle_right'], 1000, [256]),
    'bag': ('trashbag', None, 500, [256]), 'carton': ('cardboard_box_01', None, 300, [256]), 'crate': ('plastic_crate_02', None, 1400, [256]),
    'ccar': ('covered_car', None, 2200, [512, 128]), 'tyre': ('old_tyre', None, 480, [256]),
    'chair': ('plastic_monobloc_chair_01', None, 900, [128]), 'table': ('outdoor_table_chair_set_01', None, 2000, [256, 256]), 'picnic': ('wooden_picnic_table', None, 700, [256, 256]),
    'planter': ('planter_box_02', None, 500, [256]), 'drum': ('barrel_03', None, 420, [256]), 'buoy': ('ocean_buoy', None, 3200, [512]),
    'rock1': ('rock_07', None, 700, [512]), 'rock2': ('boulder_01', None, 900, [512]), 'rock3': ('namaqualand_boulder_05', None, 900, [512])}
ISL = {'ac': 9, 'acr': 9}
def get(u): return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=90).read()
def fetch(n):
    o = os.path.join(CACHE, n); g = os.path.join(o, n + '.gltf')
    if os.path.exists(g): return g
    d = json.loads(get('https://api.polyhaven.com/files/' + n))['gltf']['1k']['gltf']
    for u, p in [(v['url'], k) for k, v in d['include'].items()] + [(d['url'], n + '.gltf')]:
        q = os.path.normpath(os.path.join(o, p)); assert q.startswith(o + os.sep); os.makedirs(os.path.dirname(q), exist_ok=True); open(q, 'wb').write(get(u))
    return g
def texs(g):  # 재질 이름마다 [색, 법선, 가려짐 · 거침] 그림 자리
    j = json.load(open(g)); d = os.path.dirname(g); f = lambda t: os.path.join(d, j['images'][j['textures'][t['index']]['source']]['uri']) if t else None; r = []
    for m in j['materials']: p = m.get('pbrMetallicRoughness', {}); r.append((f(p.get('baseColorTexture')), f(m.get('normalTexture')), f(p.get('metallicRoughnessTexture')), p.get('baseColorFactor', [1, 1, 1, 1])))
    return r
# ── 물건마다: 불러와 합치고 줄인다
geo = {}; cells = {}
for name, (src, keep, tri, sizes) in PROPS.items():
    g = fetch(src); T = texs(g); mats = json.load(open(g))['materials']; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=g)
    obs = [o for o in bpy.data.objects if o.type == 'MESH']
    for o in obs:
        if keep and o.name not in keep: bpy.data.objects.remove(o)
    obs = [o for o in bpy.data.objects if o.type == 'MESH']; assert obs and (not keep or len(obs) == len(keep)), (name, [o.name for o in bpy.data.objects])
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-4); 
    if name in ISL:  # 속에 든 자잘한 부품은 버리고 넓은 덩어리만 남긴다
        seen = set(); L = []
        for f in b.faces:
            if f in seen: continue
            st = [f]; seen.add(f); q = []
            while st:
                c = st.pop(); q.append(c)
                for e in c.edges:
                    for h in e.link_faces:
                        if h not in seen: seen.add(h); st.append(h)
            L.append(q)
        L.sort(key=lambda q: -sum(f.calc_area() for f in q)); bmesh.ops.delete(b, geom=[f for q in L[ISL[name]:] for f in q], context='FACES')
    bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(o.data); n0 = len(b.faces); b.free()
    if n0 > tri: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tri / n0; m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
    if name not in('barr', 'barr2', 'carton'): bpy.ops.object.shade_smooth_by_angle(angle=.75)
    me = o.data; uv = me.uv_layers.active.data; P = []; used = []
    for p in me.polygons:
        mn = me.materials[p.material_index].name.split('.')[0]; mi = next(i for i, m in enumerate(mats) if m['name'] == mn)
        if mi not in used: used.append(mi)
        q = [uv[i].uv for i in p.loop_indices]; fu, fv = np.floor(min(a[0] for a in q) + 1e-4), np.floor(min(a[1] for a in q) + 1e-4)
        for i, a in zip(p.loop_indices, q): v = me.vertices[me.loops[i].vertex_index].co; n = me.corner_normals[i].vector; P.append((v.x, v.z, -v.y, n.x, n.z, -n.y, a[0] - fu, 1 - (a[1] - fv), used.index(mi)))
    P = np.array(P); over = (P[:, 6:8] > 1.01).any(1).mean(); lo, hi = P[:, :3].min(0), P[:, :3].max(0); P[:, 0] -= (lo[0] + hi[0]) / 2; P[:, 2] -= (lo[2] + hi[2]) / 2; P[:, 1] -= lo[1]
    P[:, 6:8] = P[:, 6:8].clip(0, 1); geo[name] = P
    for k, mi in enumerate(used): cells[(name, k)] = (sizes[min(k, len(sizes) - 1)], T[mi])
    print(name, n0, '->', len(P) // 3, 'size', (hi - lo).round(2), 'mats', len(used), 'uv>1 %.3f' % over)
# ── 무늬 모으기: 큰 칸부터 채운다. 바위는 이 도시의 벼랑 빛깔에 맞춰 색을 빼고 밝기를 고른다
D = Image.new('RGB', (S, S), (90, 88, 84)); N = Image.new('RGB', (S, S), (128, 128, 200)); at = {}; free = [(0, 0, S)]
for k, (sz, t) in sorted(cells.items(), key=lambda c: -c[1][0]):
    free.sort(key=lambda f: (f[2], f[1], f[0])); f = next(f for f in free if f[2] >= sz); free.remove(f); x, y, w = f
    while w > sz: w //= 2; free += [(x + w, y, w), (x, y + w, w), (x + w, y + w, w)]
    at[k] = (x, y, sz); im = lambda p, c: Image.open(p).convert('RGB').resize((sz, sz), Image.LANCZOS) if p else Image.new('RGB', (sz, sz), c)
    d, n, r = (np.asarray(im(p, c), float) for p, c in zip(t[:3], ((200,) * 3, (128, 128, 255), (255, 180, 0)))); d = d if not k[0].startswith('rock') else (lambda g: (g + (d - g) * .4) * (118 / g.mean()))(d.mean(-1, keepdims=True)); lin = (d / 255) ** 2.2 * np.array(t[3][:3]) * (.35 + .65 * r[..., :1] / 255); D.paste(Image.fromarray((255 * lin.clip(0, 1) ** (1 / 2.2)).round().astype('u1')), (x, y))
    N.paste(Image.fromarray(np.dstack([n[..., 0], n[..., 1], r[..., 1]]).round().astype('u1')), (x, y))
print('빈 칸', sorted(f[2] for f in free))
D.save(os.path.join(OUT, 'prop-d.webp'), quality=80, method=6); N.save(os.path.join(OUT, 'prop-n.webp'), quality=72, method=6)
# ── 점마다 16바이트: 자리 int16×3 · 빈칸 · 법선 int8×3 · 빈칸 · 그림 자리 uint16×2
buf = bytearray(); man = {}
for name, P in geo.items():
    for k in range(int(P[:, 8].max()) + 1): x, y, sz = at[(name, k)]; m = P[:, 8] == k; e = 1.5 / sz; P[m, 6] = (x + (e + P[m, 6] * (1 - 2 * e)) * sz) / S; P[m, 7] = (y + (e + P[m, 7] * (1 - 2 * e)) * sz) / S
    sc = np.abs(P[:, :3]).max() / 32767; uniq = {}; ix = []; vb = bytearray()
    for v in P:
        e = struct.pack('<4h4b2H', *(int(round(c / sc)) for c in v[:3]), 0, *(int(round(c * 127)) for c in v[3:6]), 0, *(int(round(c * 65535)) for c in v[6:8]))
        if e not in uniq: uniq[e] = len(uniq); vb += e
        ix.append(uniq[e])
    man[name] = dict(v=len(buf), nv=len(uniq), s=sc, ni=len(ix), box=[P[:, :3].min(0).round(2).tolist(), P[:, :3].max(0).round(2).tolist()]); buf += vb; man[name]['i'] = len(buf); buf += struct.pack('<%dH' % len(ix), *ix)
    while len(buf) % 4: buf.append(0)
open(os.path.join(OUT, 'props.bin'), 'wb').write(gzip.compress(bytes(buf), 9, mtime=0)); json.dump(man, open(os.path.join(OUT, 'props.json'), 'w'), separators=(',', ':'))
print('props', len(man), 'bytes', len(buf))
