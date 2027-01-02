"""패널 뒤 배경 그림을 흐리게 굽는다 — 반투명 패널이 겹치는 자리만 가우스 블러(12/4 서우 「뒤 배경과 겹쳐지는 패널은 뒤 배경 이미지가 좀 뭉개지게 블러 효과로」).

쓰는 법: python3 -I deco_blur.py <덱 폴더> [판]   (먼저 intro.py → node deco_rects.js)
  [판]을 주면(마스터 덱의 회사별 판): img/deco-rects-<판>.json 을 읽어, 패널 자리가 기준(img/deco-rects.json)과 같은 장은
  기준 그림을 그대로 쓰고 다른 장만 img/out/deco-<판>-<장>.jpg 로 따로 굽는다. variants/<판>.html 의 그림 주소를 바꿔 쓴다.
  읽는 것: img/deco-rects.json · img/blobmap.json · img/deco-blur.json(이전 결과 — 원본 그림 이름을 기억)
  만드는 것: img/out/deco-<슬라이드>.jpg · img/deco-blur.json 갱신
그 뒤 만든 그림을 아티팩트 자산으로 올리고, 슬라이드의 .deco src 를 새 id 로 바꾼다(deco-blur.json 에 id 를 적어 두면 다음 실행 때 원본을 다시 찾는다).
Slides 는 backdrop-filter 를 읽지 않아(형식 문서의 「버리는 속성」), 그림 쪽에 미리 굽는다 — 패널 자리는 브라우저 배치 기준이라 몇 px 어긋날 수 있다.
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1].rstrip('/') + '/'
KEY = sys.argv[2] if len(sys.argv) > 2 else None
R = json.load(open(D + ('img/deco-rects-%s.json' % KEY if KEY else 'img/deco-rects.json'), encoding='utf-8'))
BASE = json.load(open(D + 'img/deco-rects.json', encoding='utf-8')) if KEY else None
MP = D + 'img/deco-blur.json'
done = json.load(open(MP, encoding='utf-8')) if os.path.exists(MP) else {}
K = 1.5          # 그림 해상도 배율(780px 표시 → 1170px 파일)
RAD = 14         # 블러 반지름(표시 px 기준)
def same(a, b):  # 패널 자리가 1px 안에서 같은가
    if a is None or len(a['panels']) != len(b['panels']): return False
    return all(abs(p[k] - q[k]) <= 1 for p, q in zip(a['panels'], b['panels']) for k in ('x', 'y', 'w', 'h')) and \
        all(abs(a['deco'][k] - b['deco'][k]) <= 1 for k in ('x', 'y', 'w', 'h'))
pick = {}
for sid, v in R.items():
    dc = v['deco']; src = dc['src']
    name = src.split('/')[-1]                      # variants html 은 ../img/out/<파일>
    if name.startswith('deco-'):                   # 이미 구운 그림이면 원본으로
        name = done[sid]['orig']
    if KEY and sid in done and name == done[sid]['orig'] and same(BASE.get(sid), v):
        pick[sid] = done[sid]['file']; continue    # 기준 판과 같은 자리 → 기준 그림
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
    out = ('deco-%s-%s.jpg' % (KEY, sid)) if KEY else ('deco-%s.jpg' % sid)
    Image.composite(bl, im, m).save(D + 'img/out/' + out, quality=90)
    if KEY: pick[sid] = out
    else: done.setdefault(sid, {})['orig'] = name; done[sid]['file'] = out
    print(sid, name, '→', out, 'panels', hit)
if KEY:   # 회사별 판 HTML 의 그림 주소를 고른 그림으로
    import re
    hp = D + 'variants/%s.html' % KEY; h = open(hp, encoding='utf-8').read()
    for sid, f in pick.items():
        h, n = re.subn(r'(<section id="%s"[^>]*>(?:(?!</section>).)*?<img class="deco" src=")[^"]+' % re.escape(sid),
                       lambda m: m.group(1) + '../img/out/' + f, h, count=1, flags=re.S)
        assert n == 1, (KEY, sid)
    open(hp, 'w', encoding='utf-8').write(h)
    print(KEY, {k: v for k, v in pick.items()})
else:
    json.dump(done, open(MP, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
