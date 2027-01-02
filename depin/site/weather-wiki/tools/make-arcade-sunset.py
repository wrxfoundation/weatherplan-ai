# 「해 지기 전에」 그림 묶음 만들기: 힉스필드 원본(/mnt/project-files/arcade/sunset/raw) → src/arcade/sunset/art/*.webp + art.js(자리표)
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
RAW = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/arcade/sunset/raw'
OUT = 'src/arcade/sunset/art'
def cells(n, cols, rows, key, minpx=4000):
    im = np.asarray(Image.open(f'{RAW}/{n}.png').convert('RGB')).astype(float)
    if key == 'k':
        fg = im.max(2) > 26
        fg = nd.binary_fill_holes(nd.binary_opening(fg, iterations=1))
        a = nd.gaussian_filter(fg.astype(float), 1.1); a = np.clip((a - .45) / .5, 0, 1)
        rgb = im
    else:
        d = np.minimum(im[..., 0], im[..., 2]) - im[..., 1]
        a = 1 - np.clip((d - 25) / 95, 0, 1)
        a = np.clip((a - .3) / .68, 0, 1)
        sp = np.clip(np.minimum(im[..., 0], im[..., 2]) - im[..., 1], 0, None) * (a < .98)
        rgb = im.copy(); rgb[..., 0] -= sp; rgb[..., 2] -= sp
        fg = a > .5
    H, W = fg.shape; res = []
    lab, k = nd.label(nd.binary_dilation(fg, iterations=5)); ar = nd.sum(fg, lab, range(1, k+1))
    big = [q+1 for q in np.argsort(ar)[::-1][:cols*rows]]; ctr = {q: nd.center_of_mass(lab == q) for q in big}
    big = sorted(big, key=lambda q: int(ctr[q][0]*rows/H)*100+ctr[q][1]/W)
    for q in big:
        m = fg & (lab == q); al = a*(lab == q)
        ys, xs = np.where(m); p = 3; b = (max(0, ys.min()-p), min(H, ys.max()+p), max(0, xs.min()-p), min(W, xs.max()+p))
        res.append(Image.fromarray(np.dstack([rgb[b[0]:b[1], b[2]:b[3]], al[b[0]:b[1], b[2]:b[3]]*255]).clip(0, 255).astype('uint8'), 'RGBA'))
    return res
def light(im):  # 새털구름처럼 얇은 것은 밝기를 그대로 비침으로
    z = np.asarray(im).astype(float); l = z[..., :3].max(2); z[..., 3] = np.minimum(z[..., 3], np.clip((l-30)/150, 0, 1)*255); z[..., :3] = np.maximum(z[..., :3], 205)
    return Image.fromarray(z.astype('uint8'), 'RGBA')
def fit(im, w=None, h=None):
    s = min((w or 9e9)/im.width, (h or 9e9)/im.height); return im.resize((max(1, round(im.width*s)), max(1, round(im.height*s))), Image.LANCZOS)
S = []
for i, c in enumerate(cells(0, 2, 3, 'k')): S.append((f'cu{i}', fit(c, 470)))
S.append(('cb', fit(cells(1, 1, 1, 'k')[0], 900)))
m = cells(2, 2, 3, 'k')
for i, n in enumerate(['le0', 'le1', 'ra0', 'ra1', 'ci0', 'ci1']): S.append((n, fit(light(m[i]) if n[0] == 'c' else m[i], 560)))
N = 'oak poplar pine cherry house barn mill tower fir rock reed hay light boat post searock'.split()
for n, c in zip(N, cells(5, 4, 4, 'm')): S.append((n, fit(c, 210, 260)))
SZ = 2048; at = Image.new('RGBA', (SZ, SZ)); pos = {}; x = y = rowh = 0
for n, im in sorted(S, key=lambda t: -t[1].height):
    if x+im.width+4 > SZ: x = 0; y += rowh+4; rowh = 0
    at.paste(im, (x, y)); pos[n] = [x, y, im.width, im.height]; x += im.width+4; rowh = max(rowh, im.height)
used = y+rowh; print('아틀라스 쓴 높이', used); assert used <= SZ
H = 1024 if used <= 1024 else 2048 if used > 1536 else 1536
at.crop((0, 0, SZ, H)).save(f'{OUT}/atlas.webp', quality=82, method=6, alpha_quality=90)
# 먼 산과 언덕: 왼쪽 오른쪽 끝을 서로 섞어 이어 붙인다
L = Image.new('RGBA', (2048, 1024))
for k, (n, top) in enumerate([(3, .36), (4, .5)]):
    im = np.asarray(Image.open(f'{RAW}/{n}.png').convert('L')).astype(float); h, w = im.shape
    g = nd.binary_fill_holes(im > 30); g = nd.binary_opening(g, iterations=2)
    lab, c = nd.label(g); g = lab == (np.argmax(nd.sum(g, lab, range(1, c+1)))+1)
    g = np.logical_or.accumulate(g, axis=0); a = np.clip((nd.gaussian_filter(g.astype(float), 1.2)-.45)/.5, 0, 1)
    o = 300; t = np.linspace(0, 1, o)[None, :]; t = t*t*(3-2*t)
    def wrap(z): r = z[:, :w-o].copy(); r[:, :o] = z[:, :o]*t + z[:, w-o:]*(1-t); return r
    L8, A8 = wrap(im*a), wrap(a); im2 = np.where(A8 > .01, L8/np.maximum(A8, .01), 200)
    y0 = int(h*top); im2, A8 = im2[y0:], A8[y0:]
    r = Image.fromarray(np.dstack([im2]*3+[A8*255]).clip(0, 255).astype('uint8'), 'RGBA').resize((2048, 512), Image.LANCZOS); L.paste(r, (0, 512*k))
L.save(f'{OUT}/land.webp', quality=80, method=6, alpha_quality=90)
# 땅과 바다 결: 밝기만 남기고 큰 얼룩은 고르게, 좌우를 이어 붙인다
g = Image.new('L', (2048, 1024))
for k, n in enumerate([6, 7]):
    im = np.asarray(Image.open(f'{RAW}/{n}.png').convert('L')).astype(float); h, w = im.shape
    im = im[int(h*.03):int(h*.97)]; im = im-nd.gaussian_filter(im, 160)+190
    o = 260; t = np.linspace(0, 1, o)[None, :]; t = t*t*(3-2*t); z = im[:, :w-o].copy(); z[:, :o] = im[:, :o]*t+im[:, w-o:]*(1-t)
    g.paste(Image.fromarray(z.clip(0, 255).astype('uint8')).resize((2048, 512), Image.LANCZOS), (0, 512*k))
g.save(f'{OUT}/ground.webp', quality=74, method=6)
open(f'{OUT}/../art.js', 'w').write('// tools/make-arcade-sunset.py 가 만든 자리표\nexport const ATLAS=' + json.dumps({'w': SZ, 'h': H, 'f': pos}, separators=(',', ':')) + ';\n')
