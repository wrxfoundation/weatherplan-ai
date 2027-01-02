# 「하늘이 무너져도」 그림 묶음 만들기: 힉스필드 원본(/mnt/project-files/arcade/storm/raw) → src/arcade/storm/art/gear.webp(장비 아이콘). 3D 조각은 make-arcade-storm3d.py
import sys, numpy as np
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
# 장비 그림: 카드에 그대로 쓴다
G = Image.new('RGBA', (640, 640))
for i, c in enumerate(cells(4, 4, 4)): c = fit(c, 148, 148); G.paste(c, (i % 4*160+80-c.width//2, i//4*160+80-c.height//2))
G.save(f'{OUT}/gear.webp', quality=84, method=6)
