# 예측게임 「내일의 하늘」의 일기도 만들기(다시 만들 때만). 결과: src/game-maps.mjs
# 자료: 미국 해양대기청 NCEP/NCAR 재분석 해면기압(2.5도 간격), 해안선 Natural Earth(퍼블릭 도메인)
# pip install netCDF4 scipy contourpy
# 폴더에 slp.2010.nc 처럼 해마다의 파일(downloads.psl.noaa.gov/Datasets/ncep.reanalysis/surface/)과
# land-50m.json(npm world-atlas@2.0.2)을 두고: python3 tools/make-game-maps.py <폴더>
import sys, json, datetime as D, pathlib
import numpy as np, netCDF4
from scipy.interpolate import RectBivariateSpline
from scipy.ndimage import gaussian_filter
from contourpy import contour_generator

SRC = pathlib.Path(sys.argv[1])
OUT = pathlib.Path(__file__).resolve().parent.parent / 'src' / 'game-maps.mjs'
W0, E0, S0, N0 = 100, 150, 22, 52          # 그리는 범위
K = 600 / ((E0 - W0) * np.cos(np.radians(37)))  # 북위 37도 기준 등장방형, 너비 600
WID, HEI = 600, round((N0 - S0) * K)
X = lambda lon: (np.asarray(lon) - W0) * np.cos(np.radians(37)) * K
Y = lambda lat: (N0 - np.asarray(lat)) * K
# 세계 시각(UTC). 우리 시각은 아홉 시간 뒤
MAPS = {'snow': D.datetime(2010, 1, 3, 18), 'cold': D.datetime(2021, 1, 6, 0), 'rusa': D.datetime(2002, 8, 31, 0),
        'dust': D.datetime(2021, 3, 29, 0)}
# 고 · 저 글자를 붙일 자리: (글자, 서, 동, 남, 북). 그 안에서 가장 높거나 낮은 점에 적는다
MARKS = {'snow': [('고', 107, 114, 43, 50), ('저', 112, 124, 32, 37), ('저', 143, 147, 42, 50)],
         'cold': [('고', 103, 112, 40, 49), ('저', 143, 147, 33, 40)],
         'rusa': [('태풍', 122, 132, 28, 36), ('고', 134, 139, 37, 42)],
         'dust': [('고', 106, 114, 43, 50), ('저', 120, 130, 44, 50)]}


def thin(p, e):
    """점 줄이기(더글러스 포이커)"""
    if len(p) < 3: return p
    a, b = p[0], p[-1]; d = b - a; L = np.hypot(*d)
    q = p[1:-1] - a
    m = np.abs(d[0] * q[:, 1] - d[1] * q[:, 0]) / L if L > 1e-9 else np.hypot(q[:, 0], q[:, 1])
    k = int(m.argmax()) + 1
    return np.vstack([thin(p[:k + 1], e)[:-1], thin(p[k:], e)]) if m[k - 1] > e else np.array([a, b])


def path(p, close=False):
    return 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in p) + ('Z' if close else '')


def land():
    t = json.load(open(SRC / 'land-50m.json')); s, o = t['transform']['scale'], t['transform']['translate']
    arcs = [np.cumsum(np.array(a), 0) * s + o for a in t['arcs']]
    get = lambda i: arcs[i] if i >= 0 else arcs[~i][::-1]
    out = []
    for g in t['objects']['land']['geometries']:
        for poly in (g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]):
            for ring in poly:
                p = np.vstack([get(i) for i in ring])
                if p[:, 0].max() < W0 - 2 or p[:, 0].min() > E0 + 2 or p[:, 1].max() < S0 - 2 or p[:, 1].min() > N0 + 2: continue
                p = np.column_stack([np.clip(p[:, 0], W0 - 3, E0 + 3), np.clip(p[:, 1], S0 - 3, N0 + 3)])
                q = np.column_stack([X(p[:, 0]), Y(p[:, 1])])
                q = thin(q, .7)
                if len(q) > 3 and np.ptp(q[:, 0]) * np.ptp(q[:, 1]) > 14: out.append(path(q[:-1], True))
    return ''.join(out)


def chart(key, t):
    d = netCDF4.Dataset(SRC / f'slp.{t.year}.nc')
    la, lo, tt = (np.array(d[k][:]) for k in ('lat', 'lon', 'time'))
    i = int(np.where(tt == (t - D.datetime(1800, 1, 1)).total_seconds() / 3600)[0][0])
    z = np.array(d['slp'][i], float) / 100
    lon, lat = np.arange(W0, E0 + .01, .25), np.arange(S0, N0 + .01, .25)
    g = gaussian_filter(RectBivariateSpline(la[::-1], lo, z[::-1])(lat, lon), 3.2)
    cg = contour_generator(X(lon), Y(lat), g); lines, labels, used = [], [], []
    for v in range(960, 1084, 4):
        for p in cg.lines(v):
            if len(p) < 12: continue
            q = thin(p, .6); lines.append([v, path(q)])
            # 숫자는 선 가운데에서 가까운 빈자리에 하나
            L = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
            if L[-1] < 150: continue
            for f in (.5, .4, .6, .3, .7, .2, .8):
                x, y = p[np.searchsorted(L, L[-1] * f)]
                if 24 < x < WID - 24 and 14 < y < HEI - 10 and not (330 < x < 395 and 165 < y < 245) and all(abs(x - a) > 46 or abs(y - b) > 18 for a, b in used):
                    used.append((x, y)); labels.append([round(float(x)), round(float(y)), v]); break
    marks = []
    for t0, w, e, so, n in MARKS[key]:
        a, b = (lat >= so) & (lat <= n), (lon >= w) & (lon <= e); c = g[np.ix_(a, b)]
        i, j = np.unravel_index(c.argmax() if t0 == '고' else c.argmin(), c.shape)
        marks.append([t0, round(float(X(lon[b][j]))), round(float(Y(lat[a][i])))])
    labels = [l for l in labels if all(abs(l[0] - m[1]) > 34 or abs(l[1] - m[2]) > 22 for m in marks)]
    return {'lines': lines, 'labels': labels, 'marks': marks}


res = {'w': WID, 'h': HEI, 'seoul': [round(float(X(126.98))), round(float(Y(37.57)))], 'land': land(), 'at': {k: chart(k, t) for k, t in MAPS.items()}}
OUT.write_text('// tools/make-game-maps.py 가 만든 파일. 해면기압은 미국 해양대기청 NCEP/NCAR 재분석, 해안선은 Natural Earth\nexport default ' + json.dumps(res, separators=(',', ':')) + ';\n')
print(OUT, len(OUT.read_text()) // 1024, 'KB', {k: v['marks'] for k, v in res['at'].items()})
