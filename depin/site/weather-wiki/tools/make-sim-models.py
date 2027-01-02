# 재난 체험 도시의 건물 · 배 · 나무를 블렌더로 빚어 src/sim/assets/models.bin · models.json 으로 내보낸다
# 쓰는 법: pip install bpy  →  python tools/make-sim-models.py
# 좌표는 1 = 1m. 색의 네 번째 값은 쓰임새: 0 그대로 · 1 창 · 2 벽(집마다 색을 바꿈) · 3 지붕(집마다 색을 바꾸고 바람에 벗겨짐) · 4 등불
import bpy, bmesh, gzip, json, math, os, random, struct
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'sim', 'assets')
R = random.Random(7)
def hx(s): return tuple(int(s[i:i+2], 16) / 255 for i in (0, 2, 4))
WALL, CREAM, WHITE, STONE, CONC = map(hx, ('e2dfd8', 'd9d2c3', 'eceae4', '9c9a94', 'a9a8a2'))
GLASS, DARK, WOOD, WOODL, TILE = map(hx, ('5d7f92', '343a40', '6b4a33', '9c7852', 'a2604a'))
DUCT, CREAMY, RUST = map(hx, ('b4b8b8', 'dcdad2', '8a5a44'))
GIWA, STEEL, RED, BLUE, YEL = map(hx, ('474e55', '8b9296', 'a8402f', '2f6690', 'c99a35'))
GREEN, LEAF, PINE, TRUNK, TEAL = map(hx, ('5f8f62', '86a455', '4f7a55', '6d5442', '4d9a94'))
MODELS = {}
# 재질 번호는 src/sim/assets/tex-d.webp 의 줄 순서와 같다. 255 창 · 254 칠한 면
PLASTER, CONCRETE, BRICK, ROOFT, ROOFG, METAL, PLANK, PAINT, WINDOW = 10, 11, 12, 13, 14, 15, 16, 254, 255
# 쓰임새 번호: 0 그대로 · 1 창 · 2 벽 빛깔 · 3 지붕 빛깔 · 4 등 · 5 가게 유리 · 6 가로 간판 · 7 세로 간판 · 9 차양. UVF 는 빛깔 대신 판 안의 자리를 담는다
UVF = (1, 5, 6, 7, 9)
def close(a, b): return sum(abs(x - y) for x, y in zip(a, b)) < .09
def matid(name, c, f):
    if f in (1, 5): return WINDOW
    if name == 'ship' and c in SEA_BOX: return METAL
    if f in (4, 6, 7, 9): return PAINT
    if name in ('car', 'bus', 'container', 'boat', 'ship', 'crane', 'turbine', 'rotor', 'parasol', 'gatedoor'): return PAINT
    if name in ('warehouse', 'green'): return METAL
    if f == 3 and name == 'house1': return ROOFT
    if name == 'hanok' and (f == 3 or c[2] > c[0] * 1.1): return ROOFG
    if f == 2: return PLASTER
    if name in ('wall', 'tetra', 'gate') or close(c, CONC) or close(c, STONE): return CONCRETE
    if c[0] > c[2] * 1.45 and c[0] < .72 and c[0] - c[1] > .08: return PLANK
    if close(c, WALL) or close(c, CREAM) or close(c, WHITE): return PLASTER
    return PAINT

# 부서지는 건물: (덩어리 크기 x·y·z), 나무집인가, 층 [가운데 x, y, 너비, 깊이, 바닥 높이, 층 높이, 층 수]
SHATTER = dict(house1=((2.2, 2.2, 1.7), 1, [(0, 0, 9.8, 7.4, .4, 3, 1)]), house2=((2.6, 2.6, 2.2), 0, [(0, 0, 9.3, 8.3, .3, 3.1, 2)]), hanok=((2.4, 2.2, 1.8), 1, [(0, .5, 10.8, 6.2, .7, 2.7, 1)]),
 shop1=((3.4, 3.4, 3.1), 0, [(0, 0, 14.6, 12.6, .2, 3.3, 4)]), shop2=((4.4, 4.4, 4), 0, [(0, 0, 15.6, 13.6, .6, 3.05, 6)]), office=((6, 6, 5), 0, [(0, 0, 21.6, 17.6, 5, 3.5, 10)]), tower=((9, 9, 9), 0, [(0, 0, 22, 22, 7, 7.66, 12)]),
 apt1=((6.4, 11, 5.8), 0, [(0, 0, 37.6, 10.6, .8, 2.9, 15)]), apt2=((6.6, 12, 5.8), 0, [(0, 0, 25.6, 11.6, .8, 2.9, 22)]), school=((4.6, 4.6, 3.6), 0, [(0, 3, 45.6, 10.6, .6, 3.7, 3)]), hospital=((6.4, 6.4, 4.6), 0, [(0, 0, 41, 25, .3, 3.8, 2), (0, 1, 31.6, 19.6, 8, 3.3, 6)]),
 warehouse=((3.8, 3.8, 3.2), 0, []), tank=((4, 4, 4), 0, []), green=((2.2, 2, 1.6), 0, []), boat=((1.8, 1.5, 1.5), 1, []), lighthouse=((2, 2, 3), 0, []))

def wuv(c, v): r, o, a, b = c; return (r, *(min(1, max(0, (v - o).dot(e) / e.length_squared)) for e in (a, b)))
class M:
    def __init__(s): s.p = []  # (점들, 색, 쓰임새, 부드럽게)
    # ── 벽과 지붕에 붙는 살림
    def on(s, x, y, face):
        co, si = math.cos(face), math.sin(face)
        def put(lx, out, z, w, d, h, c, f=0, **k): s.box(x + lx * co + out * si, y + lx * si - out * co, z, w, d, h, c, f, rot=face, **k)
        return put
    def ac(s, x, y, face, lx, z, bracket=True):
        """벽에 걸린 에어컨 실외기"""
        p = s.on(x, y, face); p(lx, .32, z, .86, .34, .62, CREAMY); p(lx - .12, .5, z + .07, .5, .02, .48, hx('6d7274')); p(lx - .12, .52, z + .29, .5, .02, .04, CREAMY)
        if bracket: p(lx - .3, .22, z - .1, .05, .44, .1, STEEL); p(lx + .3, .22, z - .1, .05, .44, .1, STEEL)
        p(lx + .5, .06, z + .1, .06, .08, 1.1, WHITE)
    def rail(s, pts, z, h=1, c=STEEL, step=1.5, w=.05, mid=1):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(1, round(math.hypot(x1 - x0, y1 - y0) / step)); s.beam((x0, y0, z + h), (x1, y1, z + h), w * 1.4, c)
            for k in range(mid): s.beam((x0, y0, z + h * (k + 1) / (mid + 1)), (x1, y1, z + h * (k + 1) / (mid + 1)), w * .8, c)
            for i in range(n + 1): t = i / n; s.beam((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z), (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z + h), w, c)
    def ladder(s, x, y, z0, z1, face, c=STEEL):
        p = s.on(x, y, face); [p(k, .16, z0, .05, .05, z1 - z0, c) for k in (-.22, .22)]; [p(0, .16, z0 + .35 * i, .44, .03, .03, c) for i in range(1, int((z1 - z0) / .35))]
    def pipe(s, x, y, z0, z1, c=WHITE, r=.07): s.beam((x, y, z0), (x, y, z1), r * 1.7, c)
    def fan(s, x, y, z, r, h, c=DUCT):
        """지붕의 냉각탑 · 환풍기"""
        s.cyl(x, y, z, r, h, c, n=12); s.cyl(x, y, z + h + .01, r * .8, .02, DARK, n=12); s.box(x, y, z + h + .03, r * 1.6, .1, .03, c)
    def poly(s, pts, c, f=0): s.p.append(([Vector(p) for p in pts], c, f, None))
    def take(s, bm, c, f=0, smooth=False, mat=None):
        if mat: bmesh.ops.transform(bm, matrix=mat, verts=bm.verts)
        bm.normal_update()
        for fc in bm.faces:
            s.p.append(([v.co.copy() for v in fc.verts], c, f, [v.normal.copy() for v in fc.verts] if smooth else None))
        bm.free()
    def box(s, x, y, z, w, d, h, c, f=0, bev=0, rot=0, nz=1, top=None, taper=1):
        """(x, y)가 바닥 한가운데, z가 바닥 높이"""
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            k = taper if v.co.z > 0 else 1
            v.co = Vector((v.co.x * w * k, v.co.y * d * k, (v.co.z + .5) * h))
        for i in range(1, nz):
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, h * i / nz), plane_no=(0, 0, 1))
        if bev: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if not e.is_boundary and len(e.link_faces) == 2 and e.calc_face_angle(0) > .5], offset=bev, segments=1, affect='EDGES')
        bmesh.ops.transform(bm, matrix=Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z'), verts=bm.verts)
        bm.normal_update()
        for fc in bm.faces:
            up = fc.normal.z > .9
            if fc.normal.z < -.9 and z <= .01: continue
            s.p.append(([v.co.copy() for v in fc.verts], top if (top and up) else c, 0 if (top and up) else f, None))
    def cyl(s, x, y, z, r, h, c, f=0, r2=None, n=12, rx=0, ry=0, rz=0, smooth=True, cap=True):
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h)
        T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Translation((0, 0, h / 2))
        s.take(bm, c, f, smooth, T)
        rr = r if r2 is None else r2
        if cap and rr > .01: s.poly([T @ Vector((rr * math.cos(a * 2 * math.pi / n), rr * math.sin(a * 2 * math.pi / n), h / 2)) for a in range(n)], c, f)
    # 옥상 물탱크: 둥근 몸통에 띠 셋, 둥그스름한 뚜껑과 꼭지, 물 들어오는 관
    def drum(s, x, y, z, r, h, c, f=0):
        s.cyl(x, y, z, r, h, c, f, n=24, cap=False)
        for k in (.12, .5, .88): s.cyl(x, y, z + h * k - .04, r * 1.025, .08, c, f, n=24, cap=False)
        s.cyl(x, y, z + h, r * 1.03, .1, c, f, n=24, r2=r * .96, cap=False); s.cyl(x, y, z + h + .1, r * .96, .2, c, f, n=24, r2=r * .58, cap=False); s.cyl(x, y, z + h + .3, r * .58, .08, c, f, n=24, r2=.22); s.cyl(x, y, z + h + .38, .24, .1, c, f, n=12)
        s.pipe(x + r + .1, y, z - .1, h * .9, STEEL, .04)
    def beam(s, a, b, w, c, f=0):
        a, b = Vector(a), Vector(b); d = b - a
        T = Matrix.Translation(a) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        q = [(-w/2, -w/2), (w/2, -w/2), (w/2, w/2), (-w/2, w/2)]
        for i in range(4):
            (x0, y0), (x1, y1) = q[i], q[(i+1) % 4]
            s.poly([T @ Vector(p) for p in ((x0, y0, 0), (x1, y1, 0), (x1, y1, d.length), (x0, y0, d.length))], c, f)
    def blob(s, x, y, z, r, c, f=0, sz=1, sub=2, amp=.25, freq=.6, seed=0, flat=False):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
        for v in bm.verts:
            n = noise.noise(v.co * 1.7 + Vector((seed * 3.1, seed, 0))) * amp
            v.co = Vector((x, y, z)) + Vector((v.co.x * r * (1 + n), v.co.y * r * (1 + n), v.co.z * r * sz * (1 + n)))
        s.take(bm, c, f, not flat)
    def wins(s, x, y, z, w, h, nx, nz, ww, wh, face, c=GLASS, frame=None, off=.06, sill=None, shop=0):
        """벽 한 면에 창을 줄 맞춰 붙인다. face: 보는 방향 각도(0 = 남쪽)"""
        T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(face, 4, 'Z'); on = s.on(x, y, face)
        for i in range(nx):
            for j in range(nz):
                cx = -w/2 + (i + .5) * w / nx; cz = (j + .5) * h / nz
                q = lambda ww, wh, o: [T @ Vector(p) for p in ((cx-ww/2, -o, cz-wh/2), (cx+ww/2, -o, cz-wh/2), (cx+ww/2, -o, cz+wh/2), (cx-ww/2, -o, cz+wh/2))]
                if frame: s.poly(q(ww + .2, wh + .2, off * .5), frame)
                if sill: on(cx, .1, z + cz - wh/2 - .16, ww + .34, .22, .09, sill)
                s.poly(q(ww, wh, off), c if not shop else ((shop + i) / 10 + .02, 0, 0), 5 if shop else 1)
    def sign(s, x, y, face, lx, out, z, w, h, k, f=6, dp=.24, rim=DARK):
        """간판. k 가 같은 가게 유리와 간판은 같은 가게가 된다(0~9). 글자는 화면에서 그려 입힌다"""
        p = s.on(x, y, face); p(lx, out + dp/2, z, w, dp, h, rim); T = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(face, 4, 'Z'); o = -(out + dp + .015)
        s.poly([T @ Vector(q) for q in ((lx - w/2 + .05, o, z + .05), (lx + w/2 - .05, o, z + .05), (lx + w/2 - .05, o, z + h - .05), (lx - w/2 + .05, o, z + h - .05))], (k / 10 + .02, 0, 0), f)
    def blade(s, x, y, z, side, h, k, w=.85):
        """벽에서 튀어나온 세로 간판. 양쪽에서 읽힌다"""
        s.box(x, y, z, .24, w, h, DARK); [s.box(x, y + w/2 + .1, z + h * t, .06, .3, .06, STEEL) for t in (.15, .85)]
        for e in (-1, 1): X = x + e * .135; a, b = (y + w/2 - .04, y - w/2 + .04) if e < 0 else (y - w/2 + .04, y + w/2 - .04); s.poly([(X, a, z + .05), (X, b, z + .05), (X, b, z + h - .05), (X, a, z + h - .05)], (k / 10 + .02, 0, 0), 7)
    def awning(s, x, y, z, w, out, drop, k):
        """천 차양. 줄무늬 빛깔은 건물마다 다르다"""
        q = [(x - w/2, y - out, z - drop), (x + w/2, y - out, z - drop), (x + w/2, y, z), (x - w/2, y, z)]; c = (k / 10 + .02, 0, 0); s.poly(q, c, 9); s.poly([(a, b, e - .03) for a, b, e in (q[1], q[0], q[3], q[2])], c, 9); v = [(x - w/2, y - out, z - drop - .26), (x + w/2, y - out, z - drop - .26), (x + w/2, y - out, z - drop), (x - w/2, y - out, z - drop)]; s.poly(v, c, 9)
        for e in (-1, 1): s.beam((x + e * (w/2 - .05), y, z - drop - .5), (x + e * (w/2 - .05), y - out + .05, z - drop), .035, STEEL)
    def gable(s, x, y, z, w, d, h, eave, c, f=3, th=.22, wall=WALL):
        """박공지붕. 용마루는 x 방향"""
        W, D = w/2 + eave, d/2 + eave; dz = h * eave / (d / 2)
        for k in (-1, 1):
            a = [(x-W, y+k*D, z-dz), (x+W, y+k*D, z-dz), (x+W, y, z+h), (x-W, y, z+h)]
            up = [(p[0], p[1], p[2] + th) for p in a]
            n = 7
            for i in range(n):  # 기왓골이 읽히게 한 줄씩 턱을 준다
                t0, t1 = i/n, (i+1)/n
                L = lambda t, o: [Vector(up[0]).lerp(Vector(up[3]), t) + Vector((0, 0, o)), Vector(up[1]).lerp(Vector(up[2]), t) + Vector((0, 0, o))]
                A, B = L(t0, .1), L(t1, 0)
                q = [A[0], A[1], B[1], B[0]]; s.poly(q if k < 0 else q[::-1], c, f)
                C = L(t0, 0); q = [C[0], C[1], A[1], A[0]]; s.poly(q if k < 0 else q[::-1], tuple(v * .8 for v in c), f)
            q = [a[0], a[1], up[1], up[0]]; s.poly(q if k < 0 else q[::-1], tuple(v * .75 for v in c), f)
            s.poly(a[::-1] if k < 0 else a, tuple(v * .7 for v in WOODL), f)
        for k in (-1, 1):
            t = [(x+k*w/2, y-d/2, z), (x+k*w/2, y+d/2, z), (x+k*w/2, y, z+h)]; s.poly(t if k > 0 else t[::-1], wall, 2)
            for j in (-1, 1):
                q = [(x+k*W, y+j*D, z-dz), (x+k*W, y, z+h), (x+k*W, y, z+h+th), (x+k*W, y+j*D, z-dz+th)]
                s.poly(q if j*k < 0 else q[::-1], WHITE, f)
        s.beam((x-W, y, z+h+th), (x+W, y, z+h+th), .32, tuple(v * .85 for v in c), f)
    def done(s, name, ground=True, ao=True):
        polys = []; vs = []; meta = []
        for pts, c, f, ns in s.p:
            n = Vector((0, 0, 0))
            for i in range(len(pts)): a, b = pts[i], pts[(i+1) % len(pts)]; n += a.cross(b)
            n = n.normalized() if n.length > 1e-9 else Vector((0, 0, 1))
            i0 = len(vs); vs += pts; polys.append(list(range(i0, i0 + len(pts)))); meta.append((n, c, f, ns))
        # 창은 색 대신 불이 켜질 차례(난수. 1 은 창호지)와 창 안의 가로 · 세로 자리를 담는다
        s.p = [(pts, (c[0] if f > 4 else 1 if c[0] > .7 else R.random() * .97, pts[0], pts[1] - pts[0], pts[3] - pts[0]) if f in UVF else c, f, ns) for pts, c, f, ns in s.p]; meta = [(n, q[1], f, ns) for (n, _, f, ns), q in zip(meta, s.p)]
        bvh = BVHTree.FromPolygons(vs, polys, epsilon=0)
        size = max(max(v.x for v in vs) - min(v.x for v in vs), max(v.z for v in vs), 4); reach = min(size * .6, 9)
        dirs = []; N = 40
        for i in range(N):
            z = (i + .5) / N; a = i * 2.399963; r = math.sqrt(1 - z*z); dirs.append(Vector((r * math.cos(a), r * math.sin(a), z)))
        pos, nor, col, idx = [], [], [], []; cache = {}
        for pi, (poly, (n, c, f, ns)) in enumerate(zip(polys, meta)):
            i0 = len(pos); cen = sum((vs[i] for i in poly), Vector()) / len(poly); q = Vector((0, 0, 1)).rotation_difference(n)
            for k, i in enumerate(poly):
                v = vs[i]; vn = ns[k] if ns else n; a = 1
                key = (round(v.x, 2), round(v.y, 2), round(v.z, 2), round(n.x, 1), round(n.y, 1), round(n.z, 1))
                if ao and f != 1:
                    if key not in cache:
                        o = v.lerp(cen, .04) + n * .05; hit = 0
                        for d in dirs:
                            w = q @ d
                            if ground and w.z < -.02 and -o.z / w.z < reach: hit += 1 - .6 * min(1, -o.z / w.z / reach); continue
                            h = bvh.ray_cast(o, w, reach)
                            if h[0]: hit += 1 - .6 * h[3] / reach
                        cache[key] = 1 - hit / N
                    a = .42 + .58 * min(1, cache[key] * 1.25)
                pos.append((v.x, v.z, -v.y)); nor.append((vn.x, vn.z, -vn.y)); col.append((*(wuv(c, v) if f in UVF else (min(1, ch * a) for ch in c)), f))
            for k in range(1, len(poly) - 1): idx += [i0, i0 + k, i0 + k + 1]
        mat = []
        for poly, (n, c, f, ns) in zip(polys, meta): mat += [matid(name, c, f)] * len(poly)
        MODELS[name] = (pos, nor, col, idx, mat); print(name, len(pos), len(idx) // 3)
        if name in SHATTER: s.shatter(name, *SHATTER[name])
    def shatter(s, name, size, wood, floors):
        """부서지는 판: 벽과 지붕에 두께를 주고, 층마다 바닥과 칸막이를 채운 뒤 덩어리로 쪼갠다. 덩어리마다 한가운데와 크기를 같이 적는다"""
        r = random.Random(len(name) * 7 + 3); P = []; inner = WOODL if wood else CONC; cut = WOODL if wood else hx('8d8a84'); th = .16 if wood else .26
        for pts, c, f, ns in s.p:
            n = Vector((0, 0, 0))
            for i in range(len(pts)): a, b = pts[i], pts[(i+1) % len(pts)]; n += a.cross(b)
            if n.length < 1e-6: continue
            area = n.length / 2; n.normalize()
            if area < .07 and f != 1: continue  # 손가락만 한 난간과 홈통은 조각에서 뺀다
            P.append((pts, c, f, n, th if area > 9 and f == 2 else 0, matid(name, c, f)))
        for x, y, w, d, z0, fh, nf in floors:
            for k in range(1, nf + 1):
                z = z0 + k * fh; q = [(x-w/2, y-d/2, z), (x+w/2, y-d/2, z), (x+w/2, y+d/2, z), (x-w/2, y+d/2, z)]; P.append(([Vector(p) for p in q], inner, 0, Vector((0, 0, 1)), .22, PLANK if wood else CONCRETE))
            for k in range(nf):  # 칸막이벽
                za, zb = z0 + k * fh, z0 + (k + 1) * fh; m = max(1, round(w / 9))
                for i in range(1, m):
                    X = x - w/2 + w * i / m; P.append(([Vector(p) for p in ((X, y-d/2, za), (X, y+d/2, za), (X, y+d/2, zb), (X, y-d/2, zb))], CREAM, 0, Vector((1, 0, 0)), .14, PLASTER))
                P.append(([Vector(p) for p in ((x-w/2, y, za), (x+w/2, y, za), (x+w/2, y, zb), (x-w/2, y, zb))], WALL, 0, Vector((0, -1, 0)), .14, PLASTER))
        V = [v for p in P for v in p[0]]; lo = [min(v[a] for v in V) for a in range(3)]; hi = [max(v[a] for v in V) for a in range(3)]; seeds = []
        N = [max(1, round((hi[a] - lo[a]) / size[a])) for a in range(3)]
        for i in range(N[0]):
            for j in range(N[1]):
                for k in range(N[2]): seeds.append(Vector([lo[a] + (hi[a] - lo[a]) * (t + .5 + r.uniform(-.36, .36)) / N[a] for a, t in enumerate((i, j, k))]))
        from mathutils.kdtree import KDTree
        kd = KDTree(len(seeds)); [kd.insert(v, i) for i, v in enumerate(seeds)]; kd.balance(); out = []
        def split(pts, meta, depth=0):
            cen = sum(pts, Vector()) / len(pts); ids = [kd.find(v.lerp(cen, 2e-3))[1] for v in pts]; a = kd.find(cen)[1]; o = next((i for i in ids if i != a), None)
            if o is None or depth > 40: out.append((a, pts, meta)); return
            A, B = seeds[a], seeds[o]; nn = (B - A).normalized(); mid = (A + B) / 2; ds = [(v - mid).dot(nn) for v in pts]; L, H = [], []
            for i in range(len(pts)):
                p, q, dp, dq = pts[i], pts[(i+1) % len(pts)], ds[i], ds[(i+1) % len(pts)]
                if dp <= 0: L.append(p)
                if dp >= 0: H.append(p)
                if dp * dq < 0: x = p.lerp(q, dp / (dp - dq)); L.append(x); H.append(x)
            ok = [x for x in (L, H) if len(x) > 2]
            if len(ok) < 2 or min(len(L), len(H)) < 3: out.append((a, pts, meta)); return
            split(L, meta, depth + 1); split(H, meta, depth + 1)
        for pts, c, f, n, t, mt in P: split(pts, (c, f, n, t, mt))
        cells = {}
        for a, pts, m in out: cells.setdefault(a, []).append((pts, m))
        full = []; faces = []
        for a, L in cells.items():
            vv = [v for pts, m in L for v in pts]; c0 = Vector([(min(v[i] for v in vv) + max(v[i] for v in vv)) / 2 for i in range(3)]); ext = [max(v[i] for v in vv) - min(v[i] for v in vv) for i in range(3)]; rad = min(3.2, max(.12, sorted(ext)[0] * .5 + .1)); 
            for pts, (c, f, n, t, mt) in L:
                ar = sum(((pts[i] - pts[0]).cross(pts[(i+1) % len(pts)] - pts[0])).length for i in range(1, len(pts) - 1)) / 2
                if ar < .004: continue
                faces.append((pts, c, f, n, mt, c0, rad))
                if t:
                    b = [p - n * t for p in pts]; faces.append((b[::-1], inner if f == 2 else tuple(x * .8 for x in c), 0, -n, PLASTER if f == 2 else mt, c0, rad))
                    for i in range(len(pts)): p, q = pts[i], pts[(i+1) % len(pts)]; e = (q - p).cross(-n); ((q - p).length > (.5 if wood else 1.1)) and faces.append(([q, p, p - n * t, q - n * t], cut, 0, e.normalized() * -1 if (e.dot(p - sum(pts, Vector()) / len(pts)) < 0) else e.normalized(), PLANK if wood else CONCRETE, c0, rad))
        fv = []; fp = []
        for q in faces: fp.append(list(range(len(fv), len(fv) + len(q[0])))); fv += q[0]
        bvh = BVHTree.FromPolygons(fv, fp, epsilon=0); reach = 5; dirs = [Vector((math.sqrt(1 - z*z) * math.cos(i * 2.4), math.sqrt(1 - z*z) * math.sin(i * 2.4), z)) for i, z in ((i, (i + .5) / 14) for i in range(14))]
        pos, nor, col, idx, mat, piv = [], [], [], [], [], []
        for pts, c, f, n, mt, c0, rad in faces:
            i0 = len(pos); cen = sum(pts, Vector()) / len(pts); w = Vector((0, 0, 1)).rotation_difference(n)
            if f in UVF: ao = 1
            else:
                o = cen + n * .06; hit = 0
                for d in dirs:
                    h = bvh.ray_cast(o, w @ d, reach)
                    if h[0]: hit += 1 - .6 * h[3] / reach
                ao = .45 + .55 * min(1, (1 - hit / 14) * 1.25)
            for v in pts: pos.append((v.x, v.z, -v.y)); nor.append((n.x, n.z, -n.y)); col.append((*(wuv(c, v) if f in UVF else (min(1, x * ao) for x in c)), f)); mat.append(mt); piv.append((c0.x, c0.z, -c0.y, rad))
            for k in range(1, len(pts) - 1): idx += [i0, i0 + k, i0 + k + 1]
        MODELS[name + '_x'] = (pos, nor, col, idx, mat, piv); print(name + '_x', sum(1 for q in faces if q[2] == 1), sum(1 for q in faces if len(q[0]) > 4), len(cells), 'chunks', len(pos), len(idx) // 3)

# ── 집
def house1():
    m = M(); m.box(0, 0, 0, 11, 8.6, .4, STONE); m.box(0, 0, .4, 10, 7.6, 3, WALL, 2, nz=2)
    m.gable(0, 0, 3.4, 10, 7.6, 2.5, .8, TILE); m.wins(1.9, -3.8, .4, 5.4, 3, 2, 1, 1.7, 1.4, 0, frame=WHITE, sill=CONC); m.wins(0, 3.8, .4, 8, 3, 3, 1, 1.2, 1.2, math.pi, frame=WHITE)
    m.wins(5, 0, .4, 6, 3, 2, 1, 1.2, 1.2, math.pi/2, frame=WHITE); m.wins(-5, 0, .4, 6, 3, 2, 1, 1.2, 1.2, -math.pi/2, frame=WHITE)
    m.box(-3, -3.86, .4, 1.3, .12, 2.3, WOOD); m.box(-3, -4.5, 2.8, 2.4, 1.6, .16, WOODL); m.box(-3.4, 1.2, 4.6, .8, .8, 2.2, hx('96604f')); m.box(-3.4, 1.2, 6.8, 1.05, 1.05, .14, CONC); m.cyl(-3.4, 1.2, 6.9, .2, .4, RUST, n=8)
    for x in (-4, -2): m.beam((x, -5.1, .3), (x, -5.1, 2.8), .13, WOOD)
    m.box(-3, -4.3, .12, 2, 1, .22, CONC); m.box(-3, -3.94, 1.2, .9, .06, .05, STEEL)
    for y in (-1, 1): m.beam((-5.8, y * 4.66, 2.96), (5.8, y * 4.66, 2.96), .16, DUCT, 3); m.pipe(5.06, y * 3.9, .3, 3, DUCT); m.beam((5.06, y * 3.9, 2.96), (5.06, y * 4.6, 2.96), .1, DUCT)
    m.ac(5, 0, math.pi/2, -.2, .5, False); m.box(-4.4, -3.9, 1, .42, .22, .55, CREAMY); m.pipe(-4.4, -3.9, .3, 1, hx('c9a13c'), .04); m.box(2.9, 3.9, 0, 2, .9, 1.1, hx('6f7f78')); m.cyl(3.6, -1.6, 5.1, .4, .05, WHITE, rx=1, n=10); m.beam((3.6, -1.5, 4.6), (3.6, -1.6, 5.2), .05, STEEL); m.done('house1')
def house2():
    m = M(); m.box(0, 0, 0, 10.4, 9.4, .3, STONE); m.box(0, 0, .3, 9.6, 8.6, 6.2, WALL, 2, nz=4); m.box(0, 0, 6.5, 10.2, 9.2, .3, CONC)
    for a, w, x, y in ((0, 9.6, 0, -4.3), (math.pi, 9.6, 0, 4.3), (math.pi/2, 8.6, 4.8, 0), (-math.pi/2, 8.6, -4.8, 0)): m.wins(x, y, .3, w - 1, 6.2, 3, 2, 1.6, 1.5, a, frame=WHITE, sill=CONC)
    for x, y, w, d in ((0, -4.5, 10.2, .2), (0, 4.5, 10.2, .2), (5, 0, .2, 9.2), (-5, 0, .2, 9.2)): m.box(x, y, 6.8, w, d, .8, WALL, 2)
    m.box(-2.6, 2.4, 6.8, 3.2, 3, 2.3, CREAM, 2); m.box(-2.6, 2.4, 9.1, 3.8, 3.6, .2, CONC, 3); m.drum(2.4, 2.4, 7.3, 1.05, 1.7, YEL, 3)
    for i in (-1, 1): m.box(2.4 + i*.7, 2.4, 6.8, .2, 1.6, .5, STEEL)
    m.box(1.8, -5.1, 3.2, 5, 1.5, .18, CONC); m.box(1.8, -5.8, 3.38, 5, .1, .8, hx('5f8f8a'))
    for x in (-.6, 4.2): m.beam((x, -5.7, .3), (x, -5.7, 3.2), .14, STEEL)
    m.box(-3, -4.36, .3, 1.5, .14, 2.3, hx('4a5560')); m.box(-3, -4.8, 2.75, 2, 1, .1, CONC); m.box(-3, -4.7, .1, 2, .8, .2, CONC)
    for i in range(11): m.box(5.35, -3.6 + i * .52, .3 + i * .29, .95, .5, .12, CONC)
    m.rail([(5.8, -3.6), (5.8, -3.6)], .4, 1); m.beam((5.8, -3.6, 1.4), (5.8, 1.7, 4.4), .06, STEEL); [m.beam((5.8, -3.6 + i * 1.06, .4 + i * .6), (5.8, -3.6 + i * 1.06, 1.4 + i * .6), .05, STEEL) for i in range(6)]
    m.ac(-4.8, 0, -math.pi/2, 1.2, 3.7); m.ac(-4.8, 0, -math.pi/2, -1.8, .7, False); m.ac(0, 4.3, math.pi, 1.6, 3.7); m.pipe(-4.7, -4.4, .3, 7); m.pipe(4.7, 4.4, .3, 7, DUCT)
    m.box(-1.4, .84, 6.8, 1, .1, 2, hx('5a6a70')); m.box(-2.6, 2.4, 9.3, .9, .9, .5, DUCT); m.rail([(-4.8, -4.4), (4.8, -4.4), (4.8, 4.3)], 7.6, .45)
    for x in (-3.6, .4): m.beam((x, -2.6, 6.8), (x, -2.6, 8.6), .07, STEEL); m.beam((x - .5, -2.6, 8.5), (x + .5, -2.6, 8.5), .05, STEEL)
    for y, c in ((-2.9, hx('d8d5cc')), (-2.6, hx('6e8aa3')), (-2.3, hx('b98a7c'))): m.box(-2.7 + (y + 2.6) * 2, y, 7.5, 1.1, .03, .95, c); m.beam((-3.6, y, 8.48), (.4, y, 8.48), .025, DARK)
    for i in range(3): m.box(3.9 - i * 1.3, -3.3, 6.8, 1, .5, .4, hx('6b5a4a')); m.box(3.9 - i * 1.3, -3.3, 7.2, .85, .4, .35, hx('5f7a48'))
    m.pipe(2.4, 3.3, 6.8, 7.6, STEEL); m.done('house2')
def hanok():
    m = M(); m.box(0, 0, 0, 14, 9.6, .7, STONE, bev=.06); m.box(0, .5, .7, 11, 6.4, 2.7, WHITE)
    for i in range(6):
        for y in (-3.6, 3.7): m.cyl(-5.5 + i * 2.2, y, .7, .17, 2.8, WOOD, n=8)
    m.box(0, -2.8, .7, 11.4, 1.8, .25, WOODL); m.wins(0, -2.72, .8, 10.8, 2.4, 5, 1, 1.7, 1.9, 0, c=hx('e8dcc0'), frame=WOOD); m.box(0, 0, 3.4, 12, 8.2, .3, WOOD)
    W, D, H = 7.6, 5.8, 3.1; n, k = 12, 5
    def g(u, v):  # 처마 끝이 살짝 들리는 곡면
        x = -W + 2 * W * u; y = -D + D * v; c = abs(2*u - 1) ** 3
        return Vector((x * (1 - .16 * v), y, 3.7 + H * v ** 1.35 + .75 * c * (1 - v) ** 2))
    for side in (0, 1):
        F = lambda p: p if side == 0 else Vector((-p.x, -p.y, p.z))
        for i in range(n):
            for j in range(k):
                q = [g(i/n, j/k), g((i+1)/n, j/k), g((i+1)/n, (j+1)/k), g(i/n, (j+1)/k)]; s = GIWA if i % 2 else tuple(v * .86 for v in GIWA)
                m.poly([F(p) for p in q], s, 3); m.poly([F(p - Vector((0, 0, .22))) for p in q[::-1]], WOOD, 3)
            a, b = g(i/n, 0), g((i+1)/n, 0); m.poly([F(p) for p in (a - Vector((0, 0, .22)), b - Vector((0, 0, .22)), b, a)], tuple(v * .7 for v in GIWA), 3)
        ex = g(1, .45); e0 = [F(g(1, j/k)) for j in range(k+1)]; e1 = [Vector((p.x, -p.y, p.z)) for p in e0]
        for j in range(k):
            q = [e0[j], e1[j], e1[j+1], e0[j+1]]; m.poly(q if side == 0 else q, WHITE if j > 1 else GIWA, 3)
    m.beam((-6.5, 0, 3.75 + H), (6.5, 0, 3.75 + H), .55, tuple(v * .8 for v in GIWA), 3); m.done('hanok')
# ── 가게와 사무실
def facade(m, w, d, z, h, nx, ny, nz, ww, wh, c=GLASS, frame=None, sill=None):
    m.wins(0, -d/2, z, w - .8, h, nx, nz, ww, wh, 0, c, frame, sill=sill); m.wins(0, d/2, z, w - .8, h, nx, nz, ww, wh, math.pi, c, frame, sill=sill)
    m.wins(w/2, 0, z, d - .8, h, ny, nz, ww, wh, math.pi/2, c, frame, sill=sill); m.wins(-w/2, 0, z, d - .8, h, ny, nz, ww, wh, -math.pi/2, c, frame, sill=sill)
def roofbits(m, w, d, z, seed):
    r = random.Random(seed)
    for x, y, a, b in ((0, -d/2 + .15, w, .3), (0, d/2 - .15, w, .3), (w/2 - .15, 0, .3, d), (-w/2 + .15, 0, .3, d)): m.box(x, y, z, a, b, .9, CONC)
    m.box(-w*.2, d*.15, z, w*.3, d*.35, 2.8, WALL, 2); m.box(-w*.2, d*.15, z + 2.8, w*.33, d*.39, .25, CONC)
    for i in range(3): m.box(w*.12 + i * 2.2 - 1, -d*.18 + r.random() * d*.2, z, 1.5, 1.2, 1.2, STEEL, bev=.08)
    m.drum(w*.28, d*.24, z + .4, 1.1, 1.7, hx('d9d3c4')); m.box(w*.28, d*.24, z, 1.8, 1.8, .4, STEEL)
    for x, y, a, b in ((0, -d/2 + .15, w + .12, .46), (0, d/2 - .15, w + .12, .46), (w/2 - .15, 0, .46, d + .12), (-w/2 + .15, 0, .46, d + .12)): m.box(x, y, z + .9, a, b, .1, DUCT)
    m.box(-w*.05 + .02, d*.15, z, .06, 1, 2.1, hx('4f5b62')); m.ladder(-w*.2, d*.15 - d*.175, z, z + 3, 0); m.box(-w*.2, d*.15, z + 3.05, 1.6, 1.2, .8, STEEL)
    m.beam((w*.12 - 1.4, -d*.12, z + .5), (w*.12 + 5, -d*.12, z + .5), .34, DUCT); m.beam((w*.12 + 2, -d*.12, z + .5), (w*.12 + 2, d*.3, z + .5), .3, DUCT); m.beam((-w*.2, d*.15, z + 3.8), (-w*.2, d*.15, z + 7), .07, STEEL); [m.beam((-w*.2 - .6, d*.15, z + 5.4 + k * .5), (-w*.2 + .6, d*.15, z + 5.4 + k * .5), .04, STEEL) for k in range(3)]
    for i in range(3): m.box(w*.12 + i * 2.2 - 1, -d*.18 + d*.1, z + 1.21, 1, 1, .04, DARK)
def shop1():
    m = M(); w, d = 15, 13; m.box(0, 0, 0, w, d, 13.2, WALL, 2, nz=5); facade(m, w, d, 4, 9, 4, 3, 3, 2.2, 1.6, frame=WHITE, sill=CONC)
    m.wins(0, -d/2, .16, w - 1, 3.05, 3, 1, 4.05, 2.8, 0, frame=DARK, shop=1); m.wins(w/2, 0, .16, d - 1, 3.05, 3, 1, 3.4, 2.7, math.pi/2, frame=DARK, shop=3)
    F = -d/2
    for i in range(3):
        x = -4.67 + i * 4.67; m.sign(0, F, 0, x, 0, 3.32, 4.45, 1.02, i + 1); [m.beam((x + e, F - .24, 4.36), (x + e, F - .62, 4.5), .035, DARK) for e in (-1.3, 0, 1.3)]; [m.box(x + e, F - .66, 4.4, .2, .12, .07, DARK) for e in (-1.3, 0, 1.3)]
        m.box(x - 2.33, F - .09, .1, .34, .18, 3.2, (CONC, hx('8a6a55'), DUCT)[i]); m.box(x, F - .3, .02, 3.9, .6, .13, CONC)
    m.box(4.67 + 2.33, F - .09, .1, .34, .18, 3.2, CONC); m.awning(-4.67, F - .26, 3.3, 4.2, 1.35, .45, 1); m.awning(4.67, F - .26, 3.3, 4.2, 1.1, .34, 3)
    m.blade(w/2 - .5, F - .62, 4.9, 1, 3.6, 5); m.blade(-w/2 + .5, F - .62, 7.6, 1, 3, 6); m.sign(0, F, 0, -2.6, 0, 6.7, 5.2, .74, 7); m.sign(0, F, 0, 2.4, 0, 9.72, 5.6, .74, 8); m.sign(w/2, 0, math.pi/2, -3.6, 0, 3.32, 4.4, .95, 3)
    m.box(-6.6, F - 1.25, .02, .62, .1, 1.05, WHITE); m.sign(-6.6, F - 1.25, 0, 0, .05, .12, .56, .9, 5, 7, .02)
    for k in range(3): m.ac(-w/2, 0, -math.pi/2, 2 - k * .4, 4.3 + k * 3); m.ac(-w/2, 0, -math.pi/2, -2.2, 4.3 + k * 3); m.ac(0, d/2, math.pi, 1.9, 4.3 + k * 3)
    m.beam((-w/2 - .3, 4.6, .3), (-w/2 - .3, 4.6, 13.6), .5, DUCT); m.beam((-w/2 - .3, 4.6, 13.8), (-w/2 + 2, 4.6, 13.8), .5, DUCT); m.pipe(w/2 + .08, d/2 - .4, .2, 13); m.box(0, d/2 + .05, .2, 1.2, .1, 2.2, hx('59646a')); m.box(3, d/2 + .3, .2, 1.4, .5, 1.6, hx('8d9390'))
    m.box(0, 0, 13.2, w + .3, d + .3, .3, CONC); roofbits(m, w, d, 13.5, 1); m.done('shop1')
def shop2():
    m = M(); w, d = 16, 14; m.box(0, 0, 0, w, d, 4, STONE); m.box(0, 0, 4, w, d, 15.5, WALL, 2, nz=5); m.wins(0, -d/2, .14, w - 1, 2.95, 4, 1, 3.45, 2.7, 0, frame=DARK, shop=1); m.wins(-w/2, 0, .14, d - 1, 2.95, 3, 1, 3.4, 2.7, -math.pi/2, frame=DARK, shop=2)
    for j in range(5): 
        z = 4.6 + j * 3.05; facade(m, w, d, z, 2.4, 1, 1, 1, 13.4 if j % 1 == 0 else 13, 1.6); m.box(0, 0, z + 2.35, w + .5, d + .5, .3, WHITE)
    F = -d/2; [m.sign(0, F, 0, -5.62 + i * 3.75, 0, 3.05, 3.62, .9, i + 1) for i in range(4)]; [m.box(-7.5 + i * 3.75, F - .1, .05, .3, .2, 3, DUCT) for i in range(5)]
    m.blade(-w/2 + .5, F - .95, 5.2, 1, 4.6, 5, 1); m.blade(w/2 - .5, F - .95, 8.4, 1, 3.6, 6, 1); m.sign(-w/2, 0, -math.pi/2, 2.2, 0, 3.05, 5, .9, 3)
    for j in range(5):
        z = 4.6 + j * 3.05
        for k in (-1, 1): m.box(k * w/2, 0, z, .5, .5, 2.4, WHITE); m.box(0, k * d/2, z, .5, .5, 2.4, WHITE)
        if j in (0, 1, 3): m.sign(0, F, 0, (-3.4, 3.2, 0, -2)[j], .26, z + 2.12, 5.4, .72, 7 + j % 3, dp=.14)
        m.ac(w/2, 0, math.pi/2, 4.6, z + .1); m.ac(w/2, 0, math.pi/2, -3.6, z + .1)
    m.box(0, F - .55, 4, w - .6, 1.1, .14, DUCT); m.awning(1.87, F - .3, 3.02, 3.5, 1.2, .4, 3)
    for x in (-6, 6): m.beam((x, -d/2 + 1, 19.6), (x, -d/2 + 1, 24.6), .22, STEEL); m.beam((x, -d/2 + 3.4, 19.6), (x, -d/2 + 1, 23.6), .16, STEEL)
    m.box(0, -d/2 + .8, 21.2, 13, .2, 3.2, hx('dfe3e2')); m.sign(0, F + .7, 0, 0, 0, 21.4, 12.6, 2.8, 9, dp=.08); [m.beam((-6.4, -d/2 + 1.1, 21.4 + k * 1.3), (6.4, -d/2 + 1.1, 21.4 + k * 1.3), .1, STEEL) for k in range(3)]
    roofbits(m, w, d, 19.6, 2); m.done('shop2')
def office():
    m = M(); w, d = 22, 18; H = 40; m.box(0, 0, 0, w + 2, d + 2, 5, STONE, bev=.12); m.wins(0, -d/2 - 1, .3, w, 4.2, 5, 1, 3.6, 3.4, 0, frame=DARK); m.box(0, 0, 5, w, d, H - 5, WALL, 2, nz=8)
    facade(m, w, d, 5.4, H - 6, 6, 5, 11, 2.5, 2)
    for i in range(7): m.box(-w/2 + .4 + i * (w - .8) / 6, -d/2 - .2, 5, .5, .5, H - 4.6, WHITE); m.box(-w/2 + .4 + i * (w - .8) / 6, d/2 + .2, 5, .5, .5, H - 4.6, WHITE)
    m.box(0, 0, H, w + .4, d + .4, .4, CONC); roofbits(m, w, d, H + .4, 3)
    for j in range(11): m.box(0, 0, 5.4 + j * 34 / 11 - .22, w + .3, d + .3, .34, hx('c9cccb'))
    for i in range(6):
        for k in (-1, 1): m.box(k * (w/2 + .16), -d/2 + .4 + i * (d - .8) / 5, 5, .4, .4, H - 5, WHITE)
    m.box(0, -d/2 - 2.6, 4.2, 9, 3.4, .35, DUCT); [m.cyl(x, -d/2 - 4, 0, .22, 4.2, WHITE, n=10) for x in (-4, 4)]; m.box(0, -d/2 - 1.9, .02, 10, 2.2, .3, CONC)
    for x in (4, 7): m.fan(x, -4.6, H + .4, 1.25, 2.2)
    for i in range(9): m.box(1.5 + i, -7.3, H + 1.2, .7, .1, 2, DUCT)
    m.rail([(-w/2 + .2, -d/2 + .2), (w/2 - .2, -d/2 + .2), (w/2 - .2, d/2 - .2), (-w/2 + .2, d/2 - .2), (-w/2 + .2, -d/2 + .2)], H + 1.4, .7, step=2.4); m.done('office')
def tower():
    m = M(); w, d, H = 24, 24, 92; g2 = hx('7fa3b3'); m.box(0, 0, 0, 32, 30, 7, CREAM, bev=.15); m.wins(0, -15, .4, 30, 5.6, 7, 1, 3.8, 4.8, 0, frame=DARK); m.wins(16, 0, .4, 28, 5.6, 6, 1, 3.8, 4.8, math.pi/2, frame=DARK)
    m.box(0, 0, 7, w, d, H, hx('9db9c2'), nz=12, taper=.9)
    for j in range(24):
        k = 1 - .1 * (j + .5) / 24; z = 7 + H * j / 24
        for a in range(4):
            T = Matrix.Rotation(a * math.pi/2, 4, 'Z'); hw = w/2 * k; o = -(hw + .07)
            for i in range(6):
                x0 = -hw + .3 + i * (2*hw - .6) / 6; x1 = x0 + (2*hw - .6) / 6 - .28
                m.poly([T @ Vector(p) for p in ((x0, o - .12, z + .5), (x1, o - .12, z + .5), (x1, o + .06, z + H/24 - .3), (x0, o + .06, z + H/24 - .3))], g2, 1)
    m.box(0, 0, 7 + H, w*.9, d*.9, .6, WHITE); m.box(0, 0, 7.6 + H, w*.55, d*.55, 5, hx('9db9c2'), taper=.8); m.cyl(0, 0, 12 + H, .35, 14, WHITE, r2=.08, n=6)
    for x, y in ((-9, -9), (9, -9), (9, 9), (-9, 9)): m.fan(x * .82, y * .82, 7.6 + H, 1.3, 1.7)
    for a in range(4):
        T = Matrix.Rotation(a * math.pi/2, 4, 'Z')
        for i in range(7): t = i / 6 * 2 - 1; m.beam(T @ Vector((t * (w/2 - .2), -w/2 - .16, 7)), T @ Vector((t * (w/2 - .2) * .9, -w/2 * .9 - .16, 7 + H)), .26, hx('d5dcdd'))
        for j in range(0, 25, 2): k = 1 - .1 * j / 24; m.beam(T @ Vector((-w/2 * k, -w/2 * k - .12, 7 + H * j / 24)), T @ Vector((w/2 * k, -w/2 * k - .12, 7 + H * j / 24)), .22, hx('c3ccce'))
    m.box(0, -17, 4.8, 14, 4, .4, DUCT); [m.cyl(x, -18.6, 0, .28, 4.8, WHITE, n=10) for x in (-6, -2, 2, 6)]; m.box(0, 0, 7, 32.4, 30.4, .3, CONC); m.rail([(-16, -15), (16, -15), (16, 15), (-16, 15), (-16, -15)], 7.3, 1, step=3); m.box(0, 0, 25.8 + H, .7, .7, .7, RED, 4); m.done('tower')
def apt(name, w, d, fl, bays, seed):
    m = M(); H = fl * 2.9 + .8; m.box(0, 0, 0, w, d, H, WALL, 2, nz=max(4, fl // 2)); 
    for i in range(bays):
        cx = -w/2 + (i + .5) * w / bays; bw = w / bays - .9
        for j in range(fl):
            z = .9 + j * 2.9; m.poly([(cx-bw/2, -d/2-.06, z+.85), (cx+bw/2, -d/2-.06, z+.85), (cx+bw/2, -d/2-.06, z+2.5), (cx-bw/2, -d/2-.06, z+2.5)], GLASS, 1)
            m.box(cx, -d/2 - .35, z - .1, bw + .3, .7, .3, hx('d6d4cc')); m.box(cx, -d/2 - .62, z + .2, bw + .2, .1, .56, WHITE); m.box(cx, -d/2 - .64, z + .84, bw + .3, .1, .08, STEEL)
            if R.random() < .5: m.box(cx + (bw/2 - .7) * R.choice((-1, 1)), -d/2 - .88, z + .1, .84, .34, .62, CREAMY)
        m.wins(cx, d/2, .8, bw, fl * 2.9, 2, fl, 1.1, 1.2, math.pi)
    for i in range(bays + 1): m.box(-w/2 + i * w / bays, -d/2 - .3, 0, .4, .7, H, hx('dcc9a6') if i % 2 else hx('b7c8c4'))
    for i in range(bays // 2): m.box(-w/2 + (2*i + 1) * w / bays, d/2 + .9, 0, 3, 1.9, H + 1.5, hx('d9cbb0'), nz=4)
    # 옆벽: 색 띠와 동 번호
    for k in (-1, 1):
        on = m.on(k * w/2, 0, k * math.pi/2); on(0, .03, H * .72, d, .08, H * .28, hx('b9c9c6') if seed == 1 else hx('d8c4a0')); on(0, .05, H * .72 - .5, d, .08, .5, hx('6f8f8a') if seed == 1 else hx('a8845c')); on(d * .32, .03, 0, d * .12, .08, H * .72, hx('cfc6b4')); u = d / 11 * 1.15; z = H * .8
        for t, x in zip('101' if seed == 1 else '110', (-2.3 * u, 0, 2.3 * u)):
            if t == '1': on(x, .1, z, .5 * u, .08, 3.4 * u, hx('46586a'))
            else: [on(x + e * .72 * u, .1, z, .46 * u, .08, 3.4 * u, hx('46586a')) for e in (-1, 1)]; [on(x, .1, z + e, 1.2 * u, .08, .46 * u, hx('46586a')) for e in (0, 2.94 * u)]
    for i in range(bays // 2): x = -w/2 + (2*i + 1) * w / bays; m.box(x, d/2 + 2.6, 2.7, 3.6, 1.8, .22, DUCT); m.box(x, d/2 + 1.9, .05, 1.8, .06, 2.4, hx('50606a')); [m.box(x, d/2 + 1.88, 4.6 + j * 2.9, 1.5, .06, .9, hx('4a5a64')) for j in range(fl - 1)]
    for i in range(bays * 2 + 1): m.pipe(-w/2 + i * w / bays / 2 + (.25 if i == 0 else -.25 if i == bays * 2 else 0), d/2 + .1, 0, H, hx('c9c7c0'))
    m.box(0, 0, H, w + .4, d + .4, .4, CONC)
    for x, y, a, b in ((0, -d/2, w, .25), (0, d/2, w, .25), (w/2, 0, .25, d), (-w/2, 0, .25, d)): m.box(x, y, H + .4, a, b, 1, WALL, 2)
    for i in range(bays // 2): x = -w/2 + (2*i + 1) * w / bays; m.box(x, .8, H + .4, 4.4, 5.4, 3, CREAM, 2); m.box(x, .8, H + 3.4, 5, 6, .3, hx('8fa9a5')); m.fan(x - 1.2, 2, H + 3.7, .5, .7); m.box(x, -1.93, H + .4, 1, .08, 2.1, hx('5b666b')); m.beam((x + 1.6, 2, H + 3.7), (x + 1.6, 2, H + 8), .09, STEEL); m.box(x + 4.4, 1, H + .4, 1.4, 2.6, 1.1, DUCT)
    m.rail([(-w/2, -d/2), (w/2, -d/2), (w/2, d/2), (-w/2, d/2), (-w/2, -d/2)], H + 1.4, .5, step=3); m.done(name)
def school():
    m = M(); w, d, H = 46, 11, 12.4; m.box(0, 3, 0, w, d, H, WALL, 2, nz=4); m.wins(0, 3 - d/2, .8, w - 9, 11, 12, 3, 2.3, 1.9, 0, frame=WHITE, sill=CONC); m.wins(0, 3 + d/2, .8, w - 2, 11, 14, 3, 2.1, 1.6, math.pi, frame=WHITE, sill=CONC)
    m.box(0, -3.6, 0, 8, 3, 14.5, hx('d9a878')); m.wins(0, -5.1, 0, 7, 3.6, 2, 1, 2.4, 2.8, 0, frame=WHITE); m.cyl(0, -5.1, 11.6, 1.5, .25, WHITE, rx=math.pi/2, n=20); m.beam((0, -5.45, 11.6), (0, -5.45, 12.6), .16, DARK); m.beam((0, -5.45, 11.6), (.7, -5.45, 11.6), .16, DARK)
    m.box(0, 3, H, w + .5, d + .5, .4, CONC)
    for y in (3 - d/2, 3 + d/2): m.box(0, y, H + .4, w, .25, .9, WALL, 2)
    for i in range(3): m.box(-16 + i * 7, 4, H + .5, 5.4, 2.6, .2, hx('3e5f7d'), rot=0)
    m.box(0, -6.4, 3.8, 9, 2.8, .3, CONC); [m.cyl(x, -7.4, 0, .2, 3.8, WHITE, n=8) for x in (-3.8, 3.8)]; m.box(0, -6, 0, 9, 2.4, .25, STONE); m.rail([(-w/2, 3 - d/2), (w/2, 3 - d/2), (w/2, 3 + d/2), (-w/2, 3 + d/2), (-w/2, 3 - d/2)], H + 1.3, .6, step=2.4)
    for x in (-22.4, -12, -5, 5, 12, 22.4): m.pipe(x, 3 - d/2 - .1, 0, H, hx('c9c7c0'))
    for j in range(1, 3): m.box(0, 3 - d/2 - .06, .6 + j * 3.7, w, .16, .3, hx('b9a68c'))
    for i in range(5): m.ac(0, 3 + d/2, math.pi, -18 + i * 9, 4.2 + 3.7 * (i % 2))
    m.box(14, 4, H + .4, 4, 4, 2.6, CREAM, 2); m.box(14, 4, H + 3, 4.6, 4.6, .2, CONC); m.fan(8, 4, H + .4, .8, 1.1)
    m.done('school')
def hospital():
    m = M(); w, d, H = 32, 20, 28; m.box(0, 0, 0, 42, 26, 8, WHITE, bev=.12); m.wins(0, -13, .8, 40, 6.6, 12, 2, 2.4, 2, 0); m.wins(21, 0, .8, 24, 6.6, 7, 2, 2.4, 2, math.pi/2); m.wins(-21, 0, .8, 24, 6.6, 7, 2, 2.4, 2, -math.pi/2); m.wins(0, 13, .8, 40, 6.6, 12, 2, 2.4, 2, math.pi)
    m.box(0, 1, 8, w, d, H - 8, WHITE, nz=5); T = 1
    for a, ww, x, y in ((0, w, 0, 1 - d/2), (math.pi, w, 0, 1 + d/2), (math.pi/2, d, w/2, 1), (-math.pi/2, d, -w/2, 1)): m.wins(x, y, 8.4, ww - 1, H - 9, 9 if ww > 25 else 5, 6, 2.5, 1.8, a)
    m.box(0, 1, H, w + .4, d + .4, .5, TEAL); m.cyl(5, 1, H + .5, 7, .5, STEEL, n=24, smooth=False); m.cyl(5, 1, H + .8, 5.6, .25, GREEN, n=24, smooth=False); m.box(3.8, 1, H + 1.06, .7, 4.4, .02, WHITE); m.box(6.2, 1, H + 1.06, .7, 4.4, .02, WHITE); m.box(5, 1, H + 1.06, 2, .7, .02, WHITE); m.fan(-14, -5, H + .5, 1.1, 1.5); m.fan(-11, -5, H + .5, 1.1, 1.5); m.box(-10, 3, H + 3.9, 7.4, 8.4, .25, CONC); m.rail([(-16, -9), (16, -9), (16, 11), (-16, 11), (-16, -9)], H + .5, 1.1, step=2.6); m.rail([(-21, -13), (21, -13), (21, 13), (-21, 13), (-21, -13)], 8, 1, step=3); [m.fan(x, -10.8, 8, .9, 1) for x in (-17, -14, 15)]; [m.box(0, 1, 8.2 + j * 3.3, w + .24, d + .24, .22, hx('b9c4c4')) for j in range(1, 6)]; m.box(-10, 3, H + .5, 7, 8, 3.4, WHITE)
    m.box(0, 1 - d/2 - .2, H - 6.6, 1.6, .3, 5, GREEN); m.box(0, 1 - d/2 - .2, H - 4.9, 5, .3, 1.6, GREEN); m.box(0, -15, 4.2, 12, 5, .4, TEAL); [m.cyl(x, -17, 0, .22, 4.2, WHITE, n=8) for x in (-5.4, 5.4)]; m.done('hospital')
def warehouse():
    m = M(); w, d = 36, 22; m.box(0, 0, 0, w, d, 7, hx('cfd4cf'), 2, nz=2); n = 10
    for i in range(n):
        a0, a1 = math.pi * i / n, math.pi * (i + 1) / n; p = lambda a, x: (x, -(d/2 + .4) * math.cos(a), 7 + 3.4 * math.sin(a))
        m.poly([p(a0, -w/2 - .5), p(a0, w/2 + .5), p(a1, w/2 + .5), p(a1, -w/2 - .5)], hx('7c9ca3') if i % 2 else hx('86a6ac'), 3)
    for k in (-1, 1): q = [(k*w/2, -(d/2)*math.cos(math.pi*i/n), 7 + 3.4*math.sin(math.pi*i/n)) for i in range(n+1)]; m.poly(q if k > 0 else q[::-1], hx('cfd4cf'), 2)
    for i in range(4): m.box(-13.5 + i * 9, -d/2 - .08, 0, 5.6, .2, 5, hx('5e7f8c')); m.box(-13.5 + i * 9, -d/2 - 1, 5.2, 6.4, 2, .2, STEEL); [m.box(-13.5 + i * 9, -d/2 - .2, .5 + k * .62, 5.5, .05, .06, hx('4a6570')) for k in range(8)]; m.cyl(-13.5 + i * 9, 0, 10.2, .7, .8, DUCT, n=10); m.cyl(-13.5 + i * 9, 0, 11, .95, .3, DUCT, r2=.2, n=10); [m.box(-13.5 + i * 9 + e * 3.1, -d/2 - .5, 0, .2, .2, 1.1, YEL) for e in (-1, 1)]
    for y in (-1, 1): m.beam((-w/2 - .5, y * (d/2 + .5), 7), (w/2 + .5, y * (d/2 + .5), 7), .22, DUCT); [m.pipe(x, y * (d/2 + .12), 0, 7, DUCT) for x in (-17.6, -9, 0, 9, 17.6)]
    m.box(w/2 + .04, 6, 0, .08, 1.1, 2.2, hx('5a676d')); m.ac(w/2, 0, math.pi/2, -3, .3, False); m.ac(w/2, 0, math.pi/2, -4.3, .3, False)
    m.wins(w/2, 0, 4.2, d - 3, 2.4, 5, 1, 2.4, 1.2, math.pi/2); m.done('warehouse')
def green():  # 비닐하우스: 쇠파이프 위에 얇은 비닐
    m = M(); L, W = 34, 7; n = 9; p = lambda i, x, k=1: (x, -(W/2 * k) * math.cos(math.pi * i / n), .6 + 2.9 * k * math.sin(math.pi * i / n) ** .8)
    for i in range(n):
        for j in range(8):
            a, b = -L/2 + L * j / 8, -L/2 + L * (j + 1) / 8; m.poly([p(i, a), p(i, b), p(i+1, b), p(i+1, a)], hx('d5dcda'), 3)
    for x in [-L/2 + L * j / 12 for j in range(13)]:
        for i in range(n): m.beam(p(i, x, 1.012), p(i+1, x, 1.012), .09, STEEL)
    for k in (-1, 1): q = [p(i, k*L/2) for i in range(n+1)]; m.poly(q if k > 0 else q[::-1], hx('cfd8d6'), 3); m.box(k*(L/2 + .03), 0, 0, .1, 2.2, 2.3, hx('9fb0b2'))
    for y in (-W/2, W/2): m.box(0, y, 0, L, .1, .7, hx('b9c2c0'), 3)
    m.done('green')
def tank():
    m = M(); W = hx('c9c7bf'); W2 = hx('bdbbb3')
    for k in range(5): m.cyl(0, 0, k * 2.2, 9, 2.2, W if k % 2 else W2, n=32, cap=False); m.cyl(0, 0, k * 2.2 + 2.12, 9.07, .12, hx('a3a19a'), n=32, cap=False)
    m.cyl(0, 0, 11, 9, 1.5, hx('b9b8b2'), r2=.4, n=32); m.cyl(0, 0, 8.9, 9.05, .8, hx('4f8580'), n=32, cap=False); m.cyl(0, 0, 0, 9.8, .35, CONC, n=32)
    m.rail([(8.9 * math.cos(i * math.pi / 12), 8.9 * math.sin(i * math.pi / 12)) for i in range(25)], 11, 1, hx('8d9390'), step=2.4, w=.07); m.cyl(0, 0, 12.4, .5, .9, DUCT, n=10); m.cyl(3.5, 2, 11.7, .35, .8, DUCT, n=8)
    m.beam((0, -9, .9), (0, -12, .9), .5, DUCT); m.box(0, -11.6, 0, 1.2, 1.2, .8, CONC); m.beam((1.4, -9, .9), (1.4, -12, .9), .3, hx('b98a3a')); m.rail([(10.3 * math.cos(i * .2), 10.3 * math.sin(i * .2)) for i in range(2)], .5, 1)
    for i in range(16): a = i * .2; m.box(9.6 * math.cos(a), 9.6 * math.sin(a), .4 + i * .68, 1.2, 1.2, .14, STEEL, rot=a)
    m.done('tank')
def crane():
    m = M(); c = hx('d9714a'); W = 16
    for x in (-8, 8):
        for y in (-9, 9): m.beam((x, y, 0), (x, y * .9, 34), 1.3, c); m.box(x, y, 0, 3.2, 2.4, 1.4, DARK)
        m.beam((x, -9, 12), (x, 9, 12), 1.1, c); m.beam((x, -8.2, 34), (x, 8.2, 34), 1.2, c); m.beam((x, -9, 12), (x, 8.2, 34), .6, c)
    for y in (-8.2, 8.2): m.beam((-8, y, 34), (8, y, 34), 1.1, c)
    for x in (-2.4, 2.4): m.beam((x, 16, 35), (x, -44, 35), 1.1, c)
    for i in range(11): m.beam((-2.4, 14 - i * 5.6, 35), (2.4, 14 - i * 5.6, 35), .5, c)
    for x in (-3, 3): m.beam((x, 0, 34), (x * .3, -2, 52), .9, c); m.beam((x * .3, -2, 52), (x * .8, -26, 35.4), .28, WHITE); m.beam((x * .3, -2, 52), (x * .8, -42, 35.4), .28, WHITE); m.beam((x * .3, -2, 52), (x * .8, 15, 35.4), .28, WHITE)
    m.box(0, 8, 35.6, 6, 8, 4, WHITE); m.box(0, -24, 32, 3.6, 4, 2.4, DARK); m.box(3.4, -20, 31, 2, 2.4, 2.2, WHITE); m.wins(3.4, -21.2, 31.4, 1.9, 1.5, 1, 1, 1.7, 1.3, 0)
    for x in (-3, 3): m.rail([(x, 15), (x, -43)], 35.5, 1.1, hx('c9a13c'), step=3.6, w=.09)
    for x in (-8, 8):
        for y in (-9, 9): [m.cyl(x + e, y - .3, 0, .55, .6, hx('2b2f33'), rx=-math.pi/2, n=10) for e in (-1, 1)]
    m.ladder(8.8, 9, 1.5, 34, math.pi/2, hx('c9a13c')); m.beam((-.5, -24, 32), (-.9, -24, 20), .08, DARK); m.beam((.5, -24, 32), (.9, -24, 20), .08, DARK); m.beam((0, -24, 32), (0, -24, 20), .16, DARK); m.box(0, -24, 19, 2.6, 7, .8, YEL); m.box(0, -2, 52, .8, .8, .8, RED, 4); m.done('crane')
def container():
    m = M(); m.box(0, 0, 0, 12.2, 2.5, 2.6, WHITE, 2)
    for i in range(12): m.box(-5.5 + i, 0, .15, .28, 2.62, 2.3, hx('dedacf'), 2)
    for x in (-6.02, 6.02):
        for y in (-1.2, 1.2): m.box(x, y, 0, .2, .2, 2.62, hx('c9c5ba'), 2)
    for y in (-.8, -.3, .3, .8): m.box(6.14, y, .1, .05, .06, 2.4, STEEL)
    m.done('container')
def lighthouse():
    m = M(); m.cyl(0, 0, 0, 6, 1.4, STONE, r2=5.6, n=20, smooth=False)
    for i in range(5): m.cyl(0, 0, 1.4 + i * 3.8, 2.7 - i * .2, 3.8, WHITE if i % 2 == 0 else RED, r2=2.5 - i * .2, n=20, cap=False)
    m.cyl(0, 0, 20.4, 2.7, .4, WHITE, n=20, smooth=False); m.cyl(0, 0, 20.8, 1.25, 2.4, hx('ffe9a8'), 4, n=12); m.cyl(0, 0, 23.2, 1.7, 1.6, RED, r2=.15, n=16)
    for i in range(12): a = i * math.pi / 6; m.beam((2.5 * math.cos(a), 2.5 * math.sin(a), 20.8), (2.5 * math.cos(a), 2.5 * math.sin(a), 21.9), .1, DARK)
    m.box(0, -2.7, 1.4, 1.3, .4, 2.3, WOOD); m.wins(0, -2.3, 7, 1.2, 9, 1, 2, .7, 1.1, 0); m.done('lighthouse')
# ── 배와 차
def hull(m, L, W, H, draft, c, c2, deck, bow=1.3, stern=.8, n=10):
    def rib(t):
        k = min(1, (1 - t) * 3.2) ** .6 if t > .5 else min(1, stern + t * .8); x = -L/2 + L * t; sh = H * (.12 * (2*t - 1) ** 2 + (.22 * max(0, t - .7) / .3))
        return [Vector((x - (bow if t > .5 else 0) * (1 - 1) , -W/2 * k * .62, -draft)), Vector((x + max(0, t - .8) * bow * 1.4, -W/2 * k * .9, 0)), Vector((x + max(0, t - .8) * bow * 3, -W/2 * k, H + sh))]
    rs = [rib(i / n) for i in range(n + 1)]; F = lambda p: Vector((p.x, -p.y, p.z))
    for a, b in zip(rs, rs[1:]):
        for j, cc in ((0, c2), (1, c)):
            q = [a[j], b[j], b[j+1], a[j+1]]; m.poly(q, cc, 2 if j else 0); m.poly([F(p) for p in q[::-1]], cc, 2 if j else 0)
        d = Vector((0, 0, -.5)); m.poly([a[2] + d, b[2] + d, F(b[2]) + d, F(a[2]) + d], deck); m.poly([a[2], b[2], b[2] + d + Vector((0, .3, 0)), a[2] + d + Vector((0, .3, 0))][::-1], WHITE)
        m.poly([F(p) for p in (a[2], b[2], b[2] + d + Vector((0, .3, 0)), a[2] + d + Vector((0, .3, 0)))], WHITE)
    r = rs[0]; m.poly([r[0], r[1], F(r[1]), F(r[0])][::-1], c2); m.poly([r[1], r[2], F(r[2]), F(r[1])][::-1], c, 2)
def boat():
    m = M(); hull(m, 13, 4, 1.4, .9, WHITE, hx('7c4a3c'), WOODL); m.box(-1.8, 0, 1, 4, 2.6, 2.3, WHITE); m.wins(-1.8, -1.3, 1.9, 3.6, 1, 2, 1, 1.4, .8, 0); m.wins(-1.8, 1.3, 1.9, 3.6, 1, 2, 1, 1.4, .8, math.pi); m.wins(.2, 0, 1.9, 2.3, 1, 1, 1, 2, .8, math.pi/2)
    m.box(-1.8, 0, 3.3, 4.6, 3.1, .2, TEAL); m.beam((-1, 0, 3.4), (-1, 0, 8), .16, DARK); m.beam((3.4, 0, 1), (3.4, 0, 5.6), .16, DARK); m.beam((3.4, 0, 5.5), (-1, 0, 7.6), .05, DARK); m.beam((3.4, 0, 5.5), (7.4, 0, 2.3), .05, DARK)
    for i in range(5): m.blob(1.3 + i * 1.1, 0, 4.7 - .1 * abs(i - 2), .24, hx('ffe3a0'), 4, sub=1, amp=0)
    m.box(-5, 0, 1, 1.4, 2.2, .8, BLUE); [m.cyl(x, y * 1.95 - .1, .9, .36, .2, DARK, rx=-math.pi/2, n=8) for x in (-3.6, -.6, 2) for y in (-1, 1)]; m.rail([(5.6, -1.1), (6.8, 0), (5.6, 1.1)], 1.5, .8, WHITE, step=1); m.cyl(-2.6, 0, 3.5, .5, .25, WHITE, n=10); m.cyl(-5.8, 1.2, 1, .3, .3, hx('c4703a'), n=8); m.box(4.2, .6, 1, 1.2, 1, .5, RED); m.done('boat', ground=False)
# 컨테이너선: 물 밑은 좁고 갑판은 넓게 벌어진 뱃머리, 물 위로 들린 고물, 층마다 난간이 둘린 선교
SEA_BOX = [hx(c) for c in ('8f3a30', '2f5f86', '3f7d78', 'b8862f', '6f7a80', '9c4f2c', 'bdb8aa', '35506b')]
def ship():
    m = M(); r = random.Random(4); cl = lambda v, a=0, b=1: max(a, min(b, v)); ss = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(cl((v - a) / (b - a))); mix = lambda a, b, t: a + (b - a) * t
    HULL, BOOT, DECK, LINE = hx('27476b'), hx('8c3a2c'), hx('6f4a3c'), hx('dfe3e4')
    top = lambda t: 9 + 3.1 * ss(.855, .875, t) + 1.1 * ss(.88, 1, t); keel = lambda t: mix(2.2, -4, ss(0, .2, t))
    def at(t, v):  # t 고물 0 → 뱃머리 1, v 용골 0 → 물금 1 → 갑판 2
        zk, zd = keel(t), top(t); zw = max(.7, zk + .15); z = mix(zk, zw, v) if v < 1 else mix(zw, zd, v - 1); q = cl((z + 4) / 16); x = mix(-62.5 - 1.5 * q, 56.5 + 8.5 * cl(z / 13) ** 1.5, t)
        e = cl((1 - t) / mix(.44, .17, q)); f = math.sin(math.pi / 2 * e) ** mix(1.25, .72, q); a = mix(mix(.3, 1, ss(0, .3, t)), mix(.9, 1, ss(0, .12, t)), ss(.3, .62, q)); b = .66 + .34 * math.sin(math.pi / 2 * cl((z - zk) / 2.6 + .05))
        return Vector((x, -10 * f * a * b, z))
    T = [0, .02, .05, .09, .14, .2, .28, .4, .55, .66, .73, .78, .82, .855, .875, .9, .922, .942, .96, .975, .988, 1]; V = [0, .2, .5, 1, 1.1, 1.35, 1.65, 1.9, 2]; F = lambda p: Vector((p.x, -p.y, p.z))
    def nm(t, v):
        a, b = at(min(1, t + .004), v) - at(max(0, t - .004), v), at(t, min(2, v + .03)) - at(t, max(0, v - .03)); n = a.cross(b); return n.normalized() if n.length > 1e-7 else Vector((1, 0, 0))
    for t0, t1 in zip(T, T[1:]):
        for v0, v1 in zip(V, V[1:]):
            c = BOOT if v1 <= 1 else LINE if v0 >= 1.9 else HULL; q = [(t0, v0), (t1, v0), (t1, v1), (t0, v1)]; P = [at(*k) for k in q]; N = [nm(*k) for k in q]; s_ = lambda n: F(n)
            m.p.append((P, c, 2 if c is HULL else 0, N)); m.p.append(([F(k) for k in P[::-1]], c, 2 if c is HULL else 0, [s_(n) for n in N[::-1]]))
        a, b = at(t0, 2), at(t1, 2); d = Vector((0, 0, -1.1 if t0 >= .875 else -.05)); m.poly([a + d, b + d, F(b) + d, F(a) + d], DECK)
        if t0 >= .875: m.poly([b, a, a + d, b + d], LINE); m.poly([F(a), F(b), F(b) + d, F(a) + d], LINE)
    for v0, v1 in zip(V, V[1:]): a, b = at(0, v0), at(0, v1); m.poly([b, a, F(a), F(b)], BOOT if v1 <= 1 else LINE if v0 >= 1.9 else HULL, 0)
    a = at(.86, 2); m.box(a.x - .2, 0, 8.9, .3, -2 * a.y * .97, 3.1, WHITE)
    for k in (-1, 1): q = at(.93, 1.62); m.box(q.x, k * (abs(q.y) + .1), q.z - 1, 1.5, .5, 1.9, DARK, rot=-k * .5)
    for i, (x, w) in enumerate(((-26, 8), (-12.9, 8), (.2, 8), (13.3, 8), (26.4, 8), (39.2, 6))):  # 화물칸 덮개와 컨테이너
        m.box(x, 0, 8.9, 12.4, w * 2.46 - .6, 1.5, hx('5f6a6e')); hi = [r.choice((2, 3, 3, 4)) for _ in range(w)]; hi = [max(2, min(h, 4 - (i > 3) - (i > 4))) for h in hi]; hi[1] = hi[2]; hi[w-2] = hi[w-1]
        for j in range(w):
            for k in range(hi[j]):
                if 0 < j < w - 1 and k < min(hi[j-1], hi[j+1], hi[j] - 1) and 0 < i < 5: continue
                y, z = (j - (w - 1) / 2) * 2.46, 10.45 + k * 2.62
                if r.random() < .3: [m.box(x + o * 3.07, y, z, 6.02, 2.38, 2.55, r.choice(SEA_BOX)) for o in (-1, 1)]
                else: m.box(x, y, z, 12.17, 2.38, 2.55, r.choice(SEA_BOX))
        if i < 5:  # 칸 사이의 쇠다리
            X = x + 6.55
            for y in (-9.4, -4.7, 0, 4.7, 9.4): m.beam((X, y, 8.9), (X, y, 15.6), .28, hx('8a9498'))
            for z in (12.4, 15.5): m.box(X, 0, z, .62, 19.2, .14, hx('8a9498'))
            m.rail([(X, -9.5), (X, 9.5)], 15.6, 1, hx('b9c0c2'), step=2.4, w=.06)
    for k in (-1, 1): m.rail([(-33, k * 9.9), (44, k * 9.9)], 9, 1, WHITE, step=2.6, w=.06)
    X, W = -43, 16.4  # 선교: 네 층의 살림칸 위에 좌우로 넓게 나온 조타실
    for k in range(4):
        z = 9 + k * 2.8; m.box(X, 0, z, 10 - k * .35, W - k * .5, 2.8, WHITE); m.box(X, 0, z + 2.72, 12 - k * .3, W + 2.2 - k * .5, .16, hx('b9bfbd')); w, d = W - k * .5, 10 - k * .35; n = 7
        m.wins(X + d / 2, 0, z + .1, w - 1, 2.5, n, 1, 1, 1, math.pi / 2); m.wins(X - d / 2, 0, z + .1, w - 1, 2.5, 5, 1, 1, 1, -math.pi / 2); m.wins(X, -w / 2, z + .1, d - 1.5, 2.5, 4, 1, 1, 1, 0); m.wins(X, w / 2, z + .1, d - 1.5, 2.5, 4, 1, 1, 1, math.pi)
        a, b = (12 - k * .3) / 2 - .1, (W + 2.2 - k * .5) / 2 - .1; m.rail([(X - a, -b), (X + a, -b), (X + a, b), (X - a, b), (X - a, -b)], z + 2.88, .95, WHITE, step=1.9, w=.05)
    Z = 20.2; m.box(X + .6, 0, Z, 7.4, 13, 3, WHITE); m.wins(X + 4.3, 0, Z + .9, 12.6, 1.6, 9, 1, 1.22, 1.4, math.pi / 2, frame=WHITE); m.wins(X + .6, -6.5, Z + .9, 7, 1.6, 5, 1, 1.2, 1.4, 0); m.wins(X + .6, 6.5, Z + .9, 7, 1.6, 5, 1, 1.2, 1.4, math.pi); m.wins(X - 3.1, 0, Z + .9, 12, 1.6, 5, 1, 1.4, 1.2, -math.pi / 2)
    for k in (-1, 1): m.box(X + 1.6, k * 8.9, Z - .1, 3.6, 4.9, .2, hx('b9bfbd')); m.box(X + 3.35, k * 8.9, Z, .1, 4.9, 1.15, WHITE); m.box(X + 1.6, k * 11.3, Z, 3.6, .1, 1.15, WHITE); m.beam((X + 1.6, k * 11, Z), (X + 1.6, k * 8, Z - 2.6), .18, WHITE)
    m.box(X + .6, 0, Z + 3, 8.2, 13.8, .22, hx('b9bfbd')); m.rail([(X - 3.3, -6.7), (X + 4.5, -6.7), (X + 4.5, 6.7), (X - 3.3, 6.7), (X - 3.3, -6.7)], Z + 3.2, .9, WHITE, step=1.9, w=.05)
    m.beam((X, 0, Z + 3.2), (X, 0, Z + 12), .42, WHITE); [m.beam((X - 1.6, y, Z + 3.2), (X, 0, Z + 9), .16, WHITE) for y in (-1.3, 1.3)]; m.box(X, 0, Z + 7.6, .24, 5.4, .16, WHITE); m.box(X + .7, 0, Z + 9.2, .3, 3.6, .32, WHITE); m.box(X + .7, 0, Z + 6.2, .26, 2.6, .28, WHITE)
    for y in (-4.6, 4.6): m.cyl(X - 1, y, Z + 3.2, .22, .8, WHITE, n=8); m.blob(X - 1, y, Z + 4.7, .85, WHITE, sub=2, amp=0)
    m.box(-53, 0, 8.9, 7.4, 8.4, 5.6, WHITE); m.box(-53, 0, 14.5, 5.4, 5.8, 8.6, hx('a8412c'), bev=.35, taper=.86); m.box(-53, 0, 18.6, 5.16, 5.52, 1.9, hx('e6e3da'), bev=.35, taper=.97); m.box(-53, 0, 23.1, 4.9, 5.3, .9, DARK, bev=.3); [m.cyl(-53 + a, b, 24.3, .36, 1.5, DARK, n=10) for a in (-1.1, .9) for b in (-.8, .8)]
    for k in (-1, 1):  # 구명정
        m.box(-43, k * 9.5, 15.2, 7.2, 2.3, 1.3, hx('d2622b'), bev=.55); m.box(-43, k * 9.5, 16.3, 5.6, 1.9, 1.1, hx('d2622b'), bev=.5); [m.beam((-43 + o, k * 8, 14.6), (-43 + o, k * 9.7, 18.3), .26, WHITE) for o in (-2.9, 2.9)]; [m.beam((-43 + o, k * 9.7, 18.3), (-43 + o, k * 9.6, 17), .07, DARK) for o in (-2.9, 2.9)]
    for x, z in ((-59.5, 9), (52, 12.1)):  # 밧줄 감는 틀과 말뚝
        for y in (-2.6, 2.6): m.cyl(x, y - .9, z + .9, .7, 1.8, hx('5e7a6c'), rx=-math.pi / 2, n=12); m.box(x, y, z, 1.5, 2.3, .5, hx('5e7a6c'))
    m.beam((55, 0, 12), (55, 0, 21), .34, WHITE); m.beam((55, 0, 20.4), (55.6, 0, 20.4), .4, hx('ffe3a0'), 4); m.rail([(-63, -8.6), (-63, 8.6)], 9, 1, WHITE, step=1.9, w=.06); [m.rail([(-63, k * 8.8), (-50, k * 9.7)], 9, 1, WHITE, step=1.9, w=.06) for k in (-1, 1)]; m.done('ship', ground=False)
def wheel(m, x, y, r, w=.2):
    k = 1 if y > 0 else -1; m.cyl(x, y - (w if k > 0 else 0), r, r, w, hx('1f2225'), rx=-math.pi/2, n=14); q = [(x + r * .62 * math.cos(a * math.pi / 5), y + k * .012, r + r * .62 * math.sin(a * math.pi / 5)) for a in range(10)]; m.poly(q[::-1] if k > 0 else q, hx('9aa0a4'))
def car():
    m = M(); B = [(2.14, .36), (2.18, .62), (2.08, .76), (1.0, .92), (.92, .94), (-1.55, .98), (-2.06, .94), (-2.14, .66), (-2.1, .36)]; W = .88
    y = lambda x, z: W * (1 - .09 * max(0, abs(x) - 1.5) / .65) * (1 - .1 * max(0, z - .62) / .36)  # 앞뒤와 위로 갈수록 조금 좁아진다
    for (x0, z0), (x1, z1) in zip(B, B[1:]): m.poly([(x0, -y(x0, z0), z0), (x0, y(x0, z0), z0), (x1, y(x1, z1), z1), (x1, -y(x1, z1), z1)], WHITE, 2)
    for k in (-1, 1):  # 옆면: 바퀴 자리를 비운다
        X = [2.14, 1.74, 1.62, 1.35, 1.08, .96, -.96, -1.08, -1.35, -1.62, -1.74, -2.1]; lo = [.36, .36, .6, .7, .6, .3, .3, .6, .7, .6, .36, .36]
        def top(x):
            for (a, p), (b, q) in zip(B[1:8], B[2:8]):
                if b <= x <= a and a > b: return p + (q - p) * (a - x) / (a - b)
            return .66
        for x0, x1, l0, l1 in zip(X, X[1:], lo, lo[1:]):
            q = [(x0, k * y(x0, l0), l0), (x1, k * y(x1, l1), l1), (x1, k * y(x1, top(x1)), top(x1)), (x0, k * y(x0, top(x0)), top(x0))]; m.poly(q if k > 0 else q[::-1], WHITE, 2)
        for x in (1.35, -1.35): wheel(m, x, k * .87, .335); m.box(x, k * .62, .3, .8, .5, .42, hx('15171a'))
        m.box(.72, k * .95, .92, .16, .18, .12, WHITE, 2); m.box(0, k * .885, .3, 1.9, .03, .08, DARK)
        for x in (.28, -.72): m.box(x, k * .868, .78, .16, .03, .03, hx('b9bdc0'))
    C = [(1.0, .92, .8), (.3, 1.42, .66), (-.95, 1.46, .64), (-1.72, .97, .78)]; G = hx('1d262c')
    for (x0, z0, y0), (x1, z1, y1) in zip(C, C[1:]): roof = z0 > 1.3 and z1 > 1.3; m.poly([(x0, -y0, z0), (x0, y0, z0), (x1, y1, z1), (x1, -y1, z1)], WHITE if roof else G, 2 if roof else 0)
    for k in (-1, 1):
        q = [(1.0, k*.8, .92), (.3, k*.66, 1.42), (-.95, k*.64, 1.46), (-1.72, k*.78, .97)]; m.poly(q[::-1] if k > 0 else q, G)
        m.beam((-.32, k*.8, .94), (-.3, k*.665, 1.45), .09, WHITE, 2)
        m.beam((1.0, k*.8, .93), (.3, k*.665, 1.43), .07, WHITE, 2); m.beam((-1.72, k*.78, .98), (-.95, k*.65, 1.46), .12, WHITE, 2); m.beam((.3, k*.665, 1.43), (-.95, k*.65, 1.47), .07, WHITE, 2)
        m.box(2.1, k * .6, .6, .1, .36, .13, hx('fff3c8'), 4); m.box(-2.1, k * .62, .68, .08, .34, .14, RED, 4)
    m.box(2.13, 0, .42, .1, .9, .16, hx('24282b')); m.box(-2.13, 0, .5, .06, .52, .13, hx('dfe2e0')); m.box(2.17, 0, .5, .04, .5, .11, hx('dfe2e0')); m.done('car')
def bus():
    m = M(); m.box(0, 0, .4, 11, 2.5, 2.7, hx('4f8fb5'), 2, bev=.15); m.wins(0, -1.25, 1.5, 10, 1.4, 7, 1, 1.25, 1.05, 0, frame=DARK); m.wins(0, 1.25, 1.5, 10, 1.4, 7, 1, 1.25, 1.05, math.pi, frame=DARK); m.wins(5.5, 0, 1.3, 2.4, 1.6, 1, 1, 2.1, 1.3, math.pi/2); m.box(0, 0, 3.1, 8, 1.9, .25, WHITE); m.box(-2, 0, 3.35, 2.6, 1.7, .22, DUCT)
    for x in (-3.4, 3.6):
        for y in (-1.27, 1.27): wheel(m, x, y, .5, .3); m.box(x, y * .985, .5, 1.3, .03, .62, hx('1a1d20'))
    for y in (-.9, .9): m.box(5.5, y, .72, .08, .42, .2, hx('fff3c8'), 4); m.box(-5.5, y, .9, .08, .3, .4, RED, 4); m.box(5.6, y * 1.5, 2, .12, .16, .5, DARK)
    for x in (4.4, -.6): m.box(x, -1.27, .5, 1.05, .04, 2.2, hx('2c3840'))
    m.box(0, 0, .85, 11.04, 2.54, .14, WHITE); m.box(5.52, 0, 2.62, .06, 1.7, .3, hx('ffb56a'), 4); m.done('bus')
# ── 나무와 거리
def pine(name, h, seed):
    m = M(); r = random.Random(seed); m.beam((0, 0, 0), (.3, .1, h * .8), .34, TRUNK)
    for i in range(4):
        z = h * (.42 + i * .16); rr = h * (.27 - i * .05); m.blob(.3 * i / 3 + r.uniform(-.4, .4), r.uniform(-.4, .4), z, rr, tuple(v * (1.12 - i * .02 + r.uniform(-.06, .06)) for v in PINE), 2, sz=.42, sub=2, amp=.5, seed=seed + i)
    m.done(name)
def tree(name, h, seed, c):
    m = M(); r = random.Random(seed); m.beam((0, 0, 0), (0, 0, h * .5), .36, TRUNK); m.blob(0, 0, h * .62, h * .34, c, 2, sz=.9, sub=2, amp=.4, seed=seed)
    for i in range(3): a = i * 2.1 + seed; m.blob(math.cos(a) * h * .2, math.sin(a) * h * .2, h * (.5 + .1 * i), h * .22, tuple(v * r.uniform(.9, 1.12) for v in c), 2, sub=2, amp=.4, seed=seed + 5 + i)
    m.done(name)
def far():  # 먼 산을 덮는 숲: 나무 한 그루를 아주 가볍게
    m = M(); m.blob(0, 0, 2.6, 3.4, PINE, 2, sz=1.05, sub=2, amp=.7, seed=2); m.done('bush')
def pole():
    m = M(); m.cyl(0, 0, 0, .2, 9.4, hx('a9a59b'), r2=.14, n=6); m.box(0, 0, 8.4, 2.4, .16, .16, WOOD); m.box(0, 0, 7.4, 1.8, .16, .16, WOOD); m.cyl(.45, 0, 6, .32, 1, STEEL, n=8); m.beam((0, 0, 6.6), (0, -1.7, 7.1), .1, STEEL); [m.cyl(x, 0, z, .05, .2, hx('6b4a3e'), n=6) for x, z in ((-1.1, 8.56), (-.35, 8.56), (.35, 8.56), (1.1, 8.56), (-.8, 7.56), (.8, 7.56))]; m.box(0, .2, 1.4, .34, .22, .6, hx('b8bcb8')); [m.beam((-.2, 0, z), (.2, 0, z), .04, STEEL) for z in (2, 2.5, 3, 3.5, 4, 4.5)]; m.box(0, 0, .9, .44, .44, .06, hx('d1a93a')); m.box(0, -1.8, 7, .4, .7, .14, hx('ffe9b8'), 4); m.done('pole')
def turbine():
    m = M(); m.cyl(0, 0, 0, 1.9, 58, WHITE, r2=1.05, n=16); m.box(0, .8, 57.6, 2.8, 8, 3, WHITE, bev=.4); m.box(0, 3, 60.6, .5, .5, .5, RED, 4); m.done('turbine')
    m = M(); m.cyl(0, 0, 0, 1.5, 2.2, WHITE, r2=.5, rx=math.pi/2, n=12)
    for i in range(3):
        T = Matrix.Rotation(i * 2 * math.pi / 3, 4, 'Y'); secs = [(1, 1.1, .6), (5, 2.4, .4), (14, 1.7, .22), (28, .5, .08)]
        for (z0, w0, t0), (z1, w1, t1) in zip(secs, secs[1:]):
            a = [(-w0*.3, -t0/2 - 1, z0), (w0*.7, -1, z0), (-w0*.3, t0/2 - 1, z0)]; b = [(-w1*.3, -t1/2 - 1, z1), (w1*.7, -1, z1), (-w1*.3, t1/2 - 1, z1)]
            for k in range(3): m.poly([T @ Vector(p) for p in (a[k], a[(k+1) % 3], b[(k+1) % 3], b[k])], WHITE)
    m.done('rotor', ground=False)
# ── 막는 것
def wall():  # 길이 6m, 높이 1m. 화면에서 높이를 늘려 쓴다
    m = M()
    P = [(-1.9, 0), (-.75, 1), (.75, 1), (1.5, 0)]  # 바다 쪽이 완만하다
    for (y0, z0), (y1, z1) in zip(P, P[1:]): m.poly([(-3.02, y0, z0), (3.02, y0, z0), (3.02, y1, z1), (-3.02, y1, z1)], hx('d3cdbd') if z0 != z1 else hx('e9e3d3'))
    for k in (-1, 1): q = [(k*3.02, y, z) for y, z in P]; m.poly(q[::-1] if k > 0 else q, hx('c3bcab'))
    m.box(0, -.72, .55, .1, .5, .3, hx('b5ae9d')); m.done('wall', ao=False)
def tetra():
    m = M(); c = hx('c4beb0'); L = 2.3
    for d in ((0, 0, 1), (.94, 0, -.33), (-.47, .82, -.33), (-.47, -.82, -.33)):
        v = Vector(d); q = Vector((0, 0, 1)).rotation_difference(v); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=7, radius1=.95, radius2=.6, depth=L); m.take(bm, c, 0, False, Matrix.Translation((0, 0, 1.1)) @ q.to_matrix().to_4x4() @ Matrix.Translation((0, 0, L/2)))
    m.done('tetra', ao=False)
def shelter():  # 지진해일 대피탑
    m = M(); c = hx('5c9c86'); H = 13
    for x in (-5, 0, 5):
        for y in (-4, 4): m.beam((x, y, 0), (x, y, H + 1.2), .6, WHITE)
    for z in (6.5, 10, H): m.box(0, 0, z, 12, 9.6, .4, CONC)
    for z in (0, 6.5): m.beam((-5, -4, z), (0, -4, z + 6 if z == 0 else H), .28, c); m.beam((5, -4, z), (0, -4, z + 6 if z == 0 else H), .28, c); m.beam((-5, 4, z), (5, 4, z + 6 if z == 0 else H), .28, c)
    for z in (10.4, H + .4):
        for y in (-4.7, 4.7): m.box(0, y, z + .9, 12, .12, .14, c); m.box(0, y, z + .4, 12, .08, .1, c)
        for x in (-5.9, 5.9): m.box(x, 0, z + .9, .12, 9.4, .14, c); m.box(x, 0, z + .4, .08, 9.4, .1, c)
    for f in range(4):
        z0, z1 = f * 3.35, (f + 1) * 3.35; s = 1 if f % 2 == 0 else -1
        for i in range(9): t = i / 9; m.box(7.4 + (f % 2) * 1.7, s * (-3.6 + 7.2 * t), z0 + (z1 - z0) * t, 1.6, .85, .16, c)
        m.box(8.2, s * 4.3, z1 - .1, 3.4, 1.4, .2, CONC)
    m.box(0, 0, H + 3.6, 13, 10.6, .3, c, bev=.05); [m.beam((x, y, H + .4), (x, y, H + 3.6), .25, WHITE) for x in (-5.6, 5.6) for y in (-4.3, 4.3)]; m.box(0, -4.85, 11.6, 3, .12, .9, WHITE); m.done('shelter')
def gate():  # 강어귀 수문: 문짝은 따로 오르내린다
    m = M()
    for x in (-14, 0, 14): m.box(x, 0, -4, 3, 7, 14, hx('d6cfbe'), bev=.12); m.box(x, 0, 10, 4, 6, 4, WHITE); m.gable(x, 0, 14, 4, 6, 1.4, .4, TEAL, 0)
    m.box(0, -.6, 10, 28, 3, .6, CONC); m.box(0, -2.1, 10.6, 28, .12, 1, TEAL); m.box(0, .9, 10.6, 28, .12, 1, TEAL); m.done('gate')
    m = M(); [m.box(x, 0, 0, 11, .7, 7, BLUE) for x in (-7, 7)]; [m.box(x, -.45, 1 + 2 * i, 11, .3, .4, hx('356b8d')) for x in (-7, 7) for i in range(3)]; m.done('gatedoor', ground=False)
def rubble():
    m = M(); r = random.Random(9); cs = [hx('a39a8c'), hx('86694c'), hx('5e4632'), hx('8a5442'), hx('8f8c85'), hx('7f8c90')]
    for i in range(34):
        a, d = r.uniform(0, 6.28), r.uniform(0, 5); x, y = d * math.cos(a), d * math.sin(a) * .85; L = r.uniform(1, 4.4); p = Vector((x, y, r.uniform(0, max(.2, 1.7 - d * .3)))); q = p + Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-.1, .45))).normalized() * L; q.z = max(.1, q.z); m.beam(p, q, r.uniform(.18, .4), r.choice(cs))
    for i in range(12): a, d = r.uniform(0, 6.28), r.uniform(0, 4); m.box(d * math.cos(a), d * math.sin(a), 0, r.uniform(.8, 2.6), r.uniform(.8, 2), r.uniform(.3, 1.1), r.choice(cs), rot=r.uniform(0, 3))
    m.done('rubble')
def plank():
    m = M(); r = random.Random(3); cs = [hx(v) for v in ('6f5a45', '574534', '8a7359', '77706a', '4d4a46')]
    for i in range(9): m.beam((r.uniform(-1.5, .2), r.uniform(-1, 1), r.uniform(0, .16)), (r.uniform(.2, 1.9), r.uniform(-1, 1), r.uniform(0, .26)), r.uniform(.05, .13), r.choice(cs))
    for i in range(4): m.box(r.uniform(-1, 1), r.uniform(-.8, .8), r.uniform(0, .15), r.uniform(.7, 1.7), r.uniform(.16, .5), .05, r.choice(cs), rot=r.uniform(0, 3))
    m.box(.4, .3, .12, 1.3, .9, .04, hx('7d8688'), rot=.6); m.box(-.6, -.5, .05, .6, .45, .3, hx('8d7f6c'), rot=1.1); m.done('plank', ao=False)
def parasol():
    m = M(); m.beam((0, 0, 0), (0, 0, 2.5), .09, WHITE)
    for i in range(8): a, b = i * math.pi / 4, (i + 1) * math.pi / 4; q = [(1.7*math.cos(a), 1.7*math.sin(a), 2.05), (1.7*math.cos(b), 1.7*math.sin(b), 2.05), (0, 0, 2.6)]; m.poly(q, WHITE if i % 2 else RED, 0 if i % 2 else 2); m.poly(q[::-1], hx('b9b2a4'))
    m.box(1.6, -.4, 0, .7, 2, .35, hx('e8c98f')); m.done('parasol', ao=False)
for fn in (house1, house2, hanok, shop1, shop2, office, tower): fn()
apt('apt1', 38, 11, 15, 6, 1); apt('apt2', 26, 12, 22, 4, 2)
for fn in (school, hospital, warehouse, tank, green, crane, container, lighthouse, boat, ship, car, bus): fn()
for fn in (pole, turbine, wall, tetra, shelter, gate, rubble, plank, parasol): fn()
# ── 내보내기: 점마다 16바이트(자리 int16×3 · 빈칸 · 법선 int8×3 · 재질 uint8 · 색 uint8×4). 부서지는 판(_x)은 덩어리 한가운데와 크기 int16×4 를 더해 24바이트. 통째로 gzip 으로 묶고 화면이 푼다
os.makedirs(OUT, exist_ok=True); buf = bytearray(); man = {}
for k, m in MODELS.items():
    pos, nor, col, idx, mat = m[:5]; piv = m[5] if len(m) > 5 else None
    sc = max(max(abs(c) for c in p) for p in pos) / 32767; uniq = {}; ix = []; vb = bytearray()
    for i in idx:
        p, n, c = pos[i], nor[i], col[i]; e = struct.pack('<4h3bB4B', *(round(v / sc) for v in p), 0, *(max(-127, min(127, round(v * 127))) for v in n), mat[i], *(round(v * 255) for v in c[:3]), c[3])
        if piv: e += struct.pack('<4h', *(round(v / sc) for v in piv[i]))
        if e not in uniq: uniq[e] = len(uniq); vb += e
        ix.append(uniq[e])
    big = len(uniq) > 65535; man[k] = dict(v=len(buf), nv=len(uniq), s=sc, ni=len(ix), w=4 if big else 2, x=1 if piv else 0, box=[[round(min(p[a] for p in pos), 2) for a in range(3)], [round(max(p[a] for p in pos), 2) for a in range(3)]]); buf += vb; man[k]['i'] = len(buf); buf += struct.pack('<%d%s' % (len(ix), 'I' if big else 'H'), *ix)
    while len(buf) % 4: buf.append(0)
open(os.path.join(OUT, 'models.bin'), 'wb').write(gzip.compress(bytes(buf), 9, mtime=0)); json.dump(man, open(os.path.join(OUT, 'models.json'), 'w'), separators=(',', ':'))
print('models', len(man), 'bytes', len(buf))
