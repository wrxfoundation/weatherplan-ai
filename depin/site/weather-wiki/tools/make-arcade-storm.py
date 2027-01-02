# 「하늘이 무너져도」 그림 묶음 만들기: 힉스필드 원본(/mnt/project-files/arcade/storm/raw) → src/arcade/storm/art/*.webp + art.js(자리표)
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
RAW = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/arcade/storm/raw'
OUT = 'src/arcade/storm/art'
def cells(n, cols, rows, cut=None):
    im = np.asarray(Image.open(f'{RAW}/{n}.png').convert('RGB')).astype(float); d = np.minimum(im[..., 0], im[..., 2]) - im[..., 1]
    a = np.clip((1 - np.clip((d - 25) / 95, 0, 1) - .3) / .68, 0, 1); sp = np.clip(d, 0, None) * (a < .98); rgb = im.copy(); rgb[..., 0] -= sp; rgb[..., 2] -= sp
    H, W = a.shape; out = []
    for j in range(rows):
        for i in range(cols):
            y0, y1, x0, x1 = H*j//rows, H*(j+1)//rows, W*i//cols, W*(i+1)//cols; c = a[y0:y1, x0:x1]
            lab, k = nd.label(nd.binary_dilation(c > .5, iterations=7)); ar = nd.sum(c > .5, lab, range(1, k+1)); keep = np.isin(lab, [q+1 for q in range(k) if ar[q] > ar.max()*.004])
            c = c*keep; ys, xs = np.where(c > .4); p = 3; b = (max(0, ys.min()-p), ys.max()+p, max(0, xs.min()-p), xs.max()+p)
            out.append(Image.fromarray(np.dstack([rgb[y0:y1, x0:x1][b[0]:b[1], b[2]:b[3]], c[b[0]:b[1], b[2]:b[3]]*255]).clip(0, 255).astype('uint8'), 'RGBA'))
    return out
def fit(im, w=9e9, h=9e9):
    s = min(w/im.width, h/im.height, 1); return im.resize((max(1, round(im.width*s)), max(1, round(im.height*s))), Image.LANCZOS)
S = []
for n, c in zip('ro0 ro1 ro2 ro3 tr0 tr1 tr2 tr3 bu0 bu1 stump tuft'.split(), cells(1, 4, 3)): S.append((n, fit(c, 250 if n[0] == 'r' else 340, 380 if n[:2] == 'tr' else 210)))
for n, c in zip('camp lamp mound rod tea water weed log plank branch bucket tile stone ball ice hail'.split(), cells(2, 4, 4)): S.append((n, fit(c, 290, 290) if n == 'mound' else fit(c, 150, 190)))
for i, c in enumerate(cells(3, 4, 2)): S.append((f'{"fb"[i//4]}{i%4}', c.resize((round(c.width*.52), round(c.height*.52)), Image.LANCZOS)))
for n, c in zip('tor fl0 fl1 dust splash puff'.split(), cells(5, 3, 2)): S.append((n, fit(c, 420, 440) if n == 'tor' else fit(c, 210, 230)))
SZ = 2048; at = Image.new('RGBA', (SZ, SZ)); pos = {}; x = y = rowh = 0
for n, im in sorted(S, key=lambda t: -t[1].height):
    if x+im.width+6 > SZ: x = 0; y += rowh+6; rowh = 0
    at.paste(im, (x, y)); pos[n] = [x, y, im.width, im.height]; x += im.width+6; rowh = max(rowh, im.height)
H = y+rowh; H = (H+63)//64*64; print('아틀라스 높이', H)
at.crop((0, 0, SZ, H)).save(f'{OUT}/atlas.webp', quality=84, method=6, alpha_quality=90)
# 장비 그림: 카드에 그대로 쓴다
G = Image.new('RGBA', (640, 640))
for i, c in enumerate(cells(4, 4, 4)): c = fit(c, 148, 148); G.paste(c, (i % 4*160+80-c.width//2, i//4*160+80-c.height//2))
G.save(f'{OUT}/gear.webp', quality=84, method=6)
# 땅 넷(풀 · 눈 · 마른 땅 · 물): 가장자리를 서로 섞어 사방으로 이어 붙인다
src = np.asarray(Image.open(f'{RAW}/0.png').convert('RGB')).astype(float); T = Image.new('RGB', (512, 2048))
for k, (j, i) in enumerate([(0, 0), (0, 1), (1, 0), (1, 1)]):
    im = src[j*1024+26:j*1024+998, i*1024+26:i*1024+998]; o = 190
    im = im-nd.gaussian_filter(im, (130, 130, 0))+im.mean((0, 1))
    t = np.linspace(0, 1, o); t = (t*t*(3-2*t))
    z = im[:, :-o].copy(); z[:, :o] = im[:, :o]*t[None, :, None]+im[:, -o:]*(1-t)[None, :, None]; im = z
    z = im[:-o].copy(); z[:o] = im[:o]*t[:, None, None]+im[-o:]*(1-t)[:, None, None]
    T.paste(Image.fromarray(z.clip(0, 255).astype('uint8')).resize((512, 512), Image.LANCZOS), (0, 512*k))
T.save(f'{OUT}/ground.webp', quality=82, method=6)
open('src/arcade/storm/art.js', 'w').write('// tools/make-arcade-storm.py 가 만든 자리표\nexport const ATLAS=' + json.dumps({'w': SZ, 'h': H, 'f': pos}, separators=(',', ':')) + ';\n')
