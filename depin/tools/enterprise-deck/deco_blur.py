"""패널 뒤 배경 그림을 흐리게 굽는다 — 반투명 패널이 겹치는 자리만 가우스 블러(12/4 서우 「뒤 배경과 겹쳐지는 패널은 뒤 배경 이미지가 좀 뭉개지게 블러 효과로」).

쓰는 법: python3 -I deco_blur.py <덱 폴더>   (먼저 intro.py → node deco_rects.js)
  읽는 것: img/deco-rects.json · img/blobmap.json · img/deco-blur.json(이전 결과 — 원본 그림 이름을 기억)
  만드는 것: img/out/deco-<슬라이드>.jpg · img/deco-blur.json 갱신
그 뒤 만든 그림을 아티팩트 자산으로 올리고, 슬라이드의 .deco src 를 새 id 로 바꾼다(deco-blur.json 에 id 를 적어 두면 다음 실행 때 원본을 다시 찾는다).
Slides 는 backdrop-filter 를 읽지 않아(형식 문서의 「버리는 속성」), 그림 쪽에 미리 굽는다 — 패널 자리는 브라우저 배치 기준이라 몇 px 어긋날 수 있다.
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1].rstrip('/') + '/'
R = json.load(open(D + 'img/deco-rects.json', encoding='utf-8'))
BM = json.load(open(D + 'img/blobmap.json', encoding='utf-8'))
MP = D + 'img/deco-blur.json'
done = json.load(open(MP, encoding='utf-8')) if os.path.exists(MP) else {}
K = 1.5          # 그림 해상도 배율(780px 표시 → 1170px 파일)
RAD = 14         # 블러 반지름(표시 px 기준)
for sid, v in R.items():
    dc = v['deco']; src = dc['src']
    name = src.split('/')[-1]                      # variants html 은 ../img/out/<파일>
    if name.startswith('deco-'):                   # 이미 구운 그림이면 원본으로
        name = done[sid]['orig']
    W, H = round(dc['w'] * K), round(dc['h'] * K)
    im = Image.open(D + 'img/out/' + name).convert('RGB').resize((W, H), Image.LANCZOS)
    bl = im.filter(ImageFilter.GaussianBlur(RAD * K))
    m = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(m)
    hit = 0
    for p in v['panels']:
        x0, y0 = (p['x'] - dc['x']) * K, (p['y'] - dc['y']) * K
        x1, y1 = x0 + p['w'] * K, y0 + p['h'] * K
        if x1 <= 0 or y1 <= 0 or x0 >= W or y0 >= H: continue
        dr.rounded_rectangle([x0, y0, x1, y1], radius=max(1, p['r'] * K), fill=255); hit += 1
    out = 'deco-%s.jpg' % sid
    Image.composite(bl, im, m).save(D + 'img/out/' + out, quality=90)
    done.setdefault(sid, {})['orig'] = name; done[sid]['file'] = out
    print(sid, name, '→', out, 'panels', hit)
json.dump(done, open(MP, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
