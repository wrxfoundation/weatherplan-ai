#!/usr/bin/env python3
# 이모티콘 시트(투명 배경 한 장에 여러 개)를 하나씩 잘라 src/emo/<스타일>/<이름>.png(512) 와 .webp(320) 로 만든다
# 쓰임: python3 tools/make-emoji.py <시트.png> <스타일> <이름,이름,...> [열 수=3] [농도=40]   (pip: pillow numpy scipy imagequant)
# 농도: 이보다 옅은 곳(0~255)은 조각으로 세지 않는다. 엷게 번지는 수채는 12
import os, sys
import imagequant
import numpy as np
from PIL import Image, PngImagePlugin
from scipy import ndimage as nd

src, style, names = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 3
low = int(sys.argv[5]) if len(sys.argv) > 5 else 40
out = os.path.join(os.path.dirname(__file__), '../src/emo', style)
os.makedirs(out, exist_ok=True)
# 받아 간 파일에도 AI로 만든 그림이라는 표시가 남게 한다(IPTC 의 trainedAlgorithmicMedia)
tag = PngImagePlugin.PngInfo()
tag.add_itxt('XML:com.adobe.xmp', '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"/></rdf:RDF></x:xmpmeta>')
im = np.array(Image.open(src).convert('RGBA'))
H, W = im.shape[:2]
rows = -(-len(names) // cols)
core = im[..., 3] > low
# 조각(햇살, 빗방울)마다 이름표를 붙이고, 가운데가 놓인 칸으로 모은다
lab, n = nd.label(nd.binary_dilation(core, iterations=3))
box = nd.find_objects(lab)
area = nd.sum(core, lab, range(1, n + 1))
top = nd.maximum(im[..., 3], lab, range(1, n + 1))
mid = nd.center_of_mass(core, lab, range(1, n + 1))
cells = {}
for k in range(n):
    if area[k] >= 60 and top[k] > 90:  # 투명한 자리에 남은 티끌은 버린다
        c, r = min(cols - 1, int(mid[k][1] / W * cols)), min(rows - 1, int(mid[k][0] / H * rows))
        cells.setdefault(r * cols + c, []).append(k)
for i, name in enumerate(names):
    ks = cells.get(i) or sys.exit(f'{name}: 칸이 비어 있다')
    ys, xs = [box[k][0] for k in ks], [box[k][1] for k in ks]
    y0, y1, x0, x1 = min(s.start for s in ys), max(s.stop for s in ys), min(s.start for s in xs), max(s.stop for s in xs)
    c = im[y0:y1, x0:x1].copy()
    c[..., 3] *= np.isin(lab[y0:y1, x0:x1], [k + 1 for k in ks])
    p = Image.fromarray(c)
    s = max(p.size)
    sq = Image.new('RGBA', (s, s))
    sq.paste(p, ((s - p.width) // 2, (s - p.height) // 2))
    # 알파를 곱한 채로 줄여야 가장자리에 검은 테가 생기지 않는다
    o = Image.new('RGBA', (512, 512))
    o.paste(sq.convert('RGBa').resize((472, 472), Image.LANCZOS).convert('RGBA'), (20, 20))
    # 색 256개로 줄이면 눈으로는 같고 파일은 반 아래로 준다
    imagequant.quantize_pil_image(o, dithering_level=1.0, max_colors=256).save(f'{out}/{name}.png', optimize=True, pnginfo=tag)
    o.convert('RGBa').resize((320, 320), Image.LANCZOS).convert('RGBA').save(f'{out}/{name}.webp', quality=86, method=6)
    edge = x0 < 4 or y0 < 4 or x1 > W - 4 or y1 > H - 4
    print(style, name, p.size, f'조각 {len(ks)}', '시트 끝에 닿음!' if edge else '')
