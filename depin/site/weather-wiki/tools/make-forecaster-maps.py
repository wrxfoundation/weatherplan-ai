# 「그날의 예보관」의 일기도 만들기(다시 만들 때만). 결과: src/forecaster-maps.mjs
# 자료: 유럽중기예보센터 ERA5 재분석(0.25도, 1940년부터). 구글 클라우드에 공개된 사본에서 한 시각씩만 받는다
#   gs://gcp-public-data-arco-era5 (Copernicus Climate Change Service 자료를 바꿔 씀)
# 해안선: Natural Earth(퍼블릭 도메인), npm world-atlas@2.0.2 의 land-50m.json
# pip install numpy requests numcodecs scipy contourpy
# 폴더에 land-50m.json 을 두고: python3 tools/make-forecaster-maps.py <폴더>. 받은 값은 그 폴더에 .npy 로 남는다
import sys, json, datetime as D, pathlib
import numpy as np, requests
from numcodecs import get_codec
from scipy.ndimage import gaussian_filter
from contourpy import contour_generator

SRC = pathlib.Path(sys.argv[1])
OUT = pathlib.Path(__file__).resolve().parent.parent / 'src' / 'forecaster-maps.mjs'
B = 'https://storage.googleapis.com/gcp-public-data-arco-era5/ar/full_37-1h-0p25deg-chunk-1.zarr-v3/'
CODEC = get_codec({'blocksize': 0, 'clevel': 5, 'cname': 'lz4', 'id': 'blosc', 'shuffle': 1})
WID = 600
# 열쇠: (변수, 시각(UTC), 서, 동, 남, 북, 선 간격, 고르기 정도, 숫자 간격(도), 짚을 곳을 찾는 자리)
# 짚을 곳은 그 자리 안에서 가장 낮은 점
MAPS = {
    'dday':   ('p', '1944-06-04T19', -36, 14, 41, 66, 4, 4, 5, (-14, 4, 54, 64)),
    'dday2':  ('p', '1944-06-06T06', -36, 14, 41, 66, 4, 4, 5, None),
    'cobra':  ('p', '1944-12-17T04', 116, 146, 6, 24, 1, 3, 3, (128, 136, 10, 17)),
    'tink20': ('p', '1948-03-20T20', -115, -84, 26, 46, 4, 7, 4, (-110, -95, 33, 43)),
    'tink25': ('p', '1948-03-25T20', -115, -84, 26, 46, 4, 7, 4, (-110, -95, 33, 43)),
    'kezia':  ('p', '1950-09-11T00', 118, 148, 21, 42, 4, 3, 3, (130, 142, 22, 32)),
    'kezia2': ('p', '1950-09-13T12', 118, 148, 21, 42, 4, 3, 3, None),
    'apollo': ('p', '1969-07-24T03', 178, 210, 2, 26, 1, 4, 4, None),
    'chal':   ('t', '1986-01-28T12', -92, -70, 23, 40, 5, 1.5, 3, None),
    'jet':    ('w', '1999-03-12T12', 100, 250, 0, 55, 10, 4, 15, None),
    'juno':   ('p', '2015-01-27T03', -84, -58, 32, 47, 4, 2, 3, (-76, -64, 34, 42)),
    'juno2':  ('p', '2015-01-27T12', -84, -58, 32, 47, 4, 2, 3, None),
    'buda':   ('p', '2022-08-20T12', 6, 32, 40, 54, 1, 5, 3, None),
}
NAME = {'p': 'mean_sea_level_pressure', 't': '2m_temperature'}


def raw(v, t, lev=None):
    h = int((D.datetime.strptime(t, '%Y-%m-%dT%H') - D.datetime(1900, 1, 1)).total_seconds() // 3600)
    f = SRC / f'{v[:12]}{"" if lev is None else lev}-{t}.npy'
    if not f.exists():
        r = requests.get(f'{B}{v}/{h}.0.0' + ('' if lev is None else '.0'), timeout=300); r.raise_for_status()
        a = np.frombuffer(CODEC.decode(r.content), '<f4')
        np.save(f, a.reshape(721, 1440) if lev is None else a.reshape(37, 721, 1440)[lev])
    return np.load(f).astype(float)


def field(k, t):
    if k == 'p': a = raw(NAME['p'], t) / 100
    elif k == 't': a = raw(NAME['t'], t) - 273.15
    else: a = np.hypot(raw('u_component_of_wind', t, 16), raw('v_component_of_wind', t, 16))  # 16번째 높이 = 250헥토파스칼
    return a


def thin(p, e):
    """점 줄이기(더글러스 포이커)"""
    if len(p) < 3: return p
    a, b = p[0], p[-1]; d = b - a; L = np.hypot(*d)
    q = p[1:-1] - a
    m = np.abs(d[0] * q[:, 1] - d[1] * q[:, 0]) / L if L > 1e-9 else np.hypot(q[:, 0], q[:, 1])
    k = int(m.argmax()) + 1
    return np.vstack([thin(p[:k + 1], e)[:-1], thin(p[k:], e)]) if m[k - 1] > e else np.array([a, b])


def path(p, close=False):
    """상대 좌표로 짧게 적는다"""
    p = np.round(p).astype(int); d = np.diff(p, axis=0); d = d[(d != 0).any(1)]
    return f'M{p[0][0]} {p[0][1]}l' + ' '.join(f'{x} {y}' for x, y in d) + ('z' if close else '') if len(d) else ''


TOPO = json.load(open(SRC / 'land-50m.json')); _s, _o = TOPO['transform']['scale'], TOPO['transform']['translate']
ARCS = [np.cumsum(np.array(a), 0) * _s + _o for a in TOPO['arcs']]


def land(X, Y, W0, E0, S0, N0):
    get = lambda i: ARCS[i] if i >= 0 else ARCS[~i][::-1]
    pad = (E0 - W0) * .02; out = []
    for g in TOPO['objects']['land']['geometries']:
        for poly in (g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]):
            for ring in poly:
                p0 = np.vstack([get(i) for i in ring]); p0[:, 0] = np.unwrap(p0[:, 0], period=360)  # 날짜변경선을 넘는 고리를 잇는다
                for sh in (-360, 0, 360):
                    p = p0 + [sh, 0]
                    if p[:, 0].max() < W0 - pad or p[:, 0].min() > E0 + pad or p[:, 1].max() < S0 - pad or p[:, 1].min() > N0 + pad: continue
                    p = np.column_stack([np.clip(p[:, 0], W0 - pad, E0 + pad), np.clip(p[:, 1], S0 - pad, N0 + pad)])
                    q = thin(np.column_stack([X(p[:, 0]), Y(p[:, 1])]), .9)
                    if len(q) > 3 and np.ptp(q[:, 0]) * np.ptp(q[:, 1]) > 16: out.append(path(q[:-1], True))
    return ''.join(out)


def chart(kind, t, W0, E0, S0, N0, step, sm, grid, box):
    c = np.cos(np.radians((S0 + N0) / 2)); K = WID / ((E0 - W0) * c); H = round((N0 - S0) * K)
    X = lambda lon: (np.asarray(lon) - W0) * c * K
    Y = lambda lat: (N0 - np.asarray(lat)) * K
    a = field(kind, t); ii = np.arange(round((90 - N0) * 4), round((90 - S0) * 4) + 1); jj = np.arange(round(W0 * 4), round(E0 * 4) + 1) % 1440
    lat = 90 - ii / 4; lon = W0 + np.arange(len(jj)) / 4; z = a[np.ix_(ii, jj)]; g = gaussian_filter(z, sm)
    cg = contour_generator(X(lon), Y(lat), g); iso, lab, used = [], [], []
    lo = np.ceil(g.min() / step) * step
    if kind == 'w': lo = 40
    for v in np.arange(lo, g.max(), step):
        for p in cg.lines(v):
            L = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
            if L[-1] < 40: continue
            s = path(thin(p, .6))
            if s: iso.append([round(float(v)), s])
            if L[-1] < 130: continue
            for f in (.5, .4, .6, .3, .7, .2, .8):
                x, y = p[np.searchsorted(L, L[-1] * f)]
                if 22 < x < WID - 22 and 14 < y < H - 12 and all(abs(x - q) > 48 or abs(y - r) > 22 for q, r in used):
                    used.append((x, y)); lab.append([round(float(x)), round(float(y)), round(float(v))]); break
    num = [[round(float(X(o))), round(float(Y(l))), round(float(z[int((N0 - l) * 4), int((o - W0) * 4)]))]
           for l in np.arange(N0 - grid / 2, S0, -grid) for o in np.arange(W0 + grid / 2, E0, grid)]
    r = dict(k=kind, t=t, b=[W0, E0, S0, N0], w=WID, h=H, land=land(X, Y, W0, E0, S0, N0), iso=iso, lab=lab, num=num)
    if kind == 'w':  # 센 바람 띠는 면으로도 칠한다
        q = gaussian_filter(np.pad(z, 1, constant_values=0), sm); la = np.r_[lat[0] + .25, lat, lat[-1] - .25]; ln = np.r_[lon[0] - .25, lon, lon[-1] + .25]
        cf = contour_generator(X(ln), Y(la), q, fill_type='OuterCode')
        r['band'] = [[v, ''.join(path(thin(p[s:e], .6), True) for p, c2 in zip(*cf.filled(v, 999)) for s, e in zip(np.where(c2 == 1)[0], np.r_[np.where(c2 == 1)[0][1:], len(p)]))] for v in (40, 60)]
    if box:
        bi = [(i, j) for i in range(len(lat)) for j in range(len(lon)) if box[2] <= lat[i] <= box[3] and box[0] <= lon[j] <= box[1]]
        i, j = min(bi, key=lambda q: g[q]); r['at'] = [round(float(lon[j]), 2), round(float(lat[i]), 2), round(float(min(z[q] for q in bi)))]  # 자리는 고른 지도에서, 값은 원래 값에서
    return r


if __name__ == '__main__':
    out = {k: chart(*v) for k, v in MAPS.items()}
    OUT.write_text('// tools/make-forecaster-maps.py 가 만든 일기도. 손으로 고치지 않는다\n// 자료: ECMWF ERA5 재분석(Copernicus Climate Change Service, CC BY 4.0), 해안선 Natural Earth(퍼블릭 도메인)\nexport const MAPS=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
    for k, m in out.items(): print(k, m['t'], f"{m['w']}x{m['h']}", 'at', m.get('at'), 'bytes', len(json.dumps(m)), 'land', len(m['land']), 'iso', len(m['iso']))
