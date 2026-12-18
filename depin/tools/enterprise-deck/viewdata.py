"""기업 제휴 소개서(회사별 판)를 DePIN 영업 현황판의 웹 슬라이드 보기용 자료(JSON)로 만든다.

쓰는 법: python3 -I build.py <덱 폴더> && python3 -I viewdata.py <덱 폴더>
  읽는 것: <덱 폴더>/variants/<회사>.html · keys.json · board-assets.json(그림 파일 이름 → 현황판에 올린 그림 id)
  만드는 것: <덱 폴더>/variants/view/<회사>.json = { v, title, css, slides[쪽 수] }
현황판은 이 파일을 올린 뒤 회사 기록의 deck.view 로 가리키고, 「열기」를 누르면 화면 위에 슬라이드로 펼친다.
그림 주소는 /_blob/<현황판 그림 id> 로 바꿔 둔다(claude.ai 판 · Vercel 판에서 같은 주소로 열린다).
"""
import json, os, re, sys

D = sys.argv[1].rstrip('/') + '/'
V = D + 'variants/'
keys = json.load(open(V + 'keys.json', encoding='utf-8'))
img = json.load(open(V + 'board-assets.json', encoding='utf-8'))
os.makedirs(V + 'view', exist_ok=True)
NPAGE = len(json.load(open(D + 'project/deck.json', encoding='utf-8'))['order'])   # 쪽 수는 원본 순서표에서
for key in [k for k in keys if k != '마스터']:   # 마스터(「귀사」판)는 현황판에 올리지 않는다
    src = open(V + key + '.html', encoding='utf-8').read()
    css = re.search(r'<style>(.*?)</style>', src, re.S).group(1)
    css = re.sub(r'@font-face\{[^}]*\}', '', css)
    css = re.sub(r'@page\{[^}]*\}', '', css)
    css = re.sub(r'body>section\{[^}]*\}', '', css)
    css = re.sub(r'(^|\})\s*body\{', r'\1.wx-deck{', css)
    assert not re.search(r'(^|\})\s*body\b', css), key      # .body 같은 클래스는 그대로 둔다
    body = src[src.index('</style>') + 8:]
    secs = re.findall(r'<section\b.*?</section>', body, re.S)
    assert len(secs) == NPAGE, (key, len(secs))
    out = []
    for s in secs:
        # 회사별 블러 그림(deco-<판>-<장>.jpg)은 한글 이름이라 파일 이름 글자를 넓게 받는다
        s = re.sub(r'\.\./img/out/([^"\'\s)]+)', lambda m: '/_blob/' + img[m.group(1)], s)
        assert '../' not in s
        out.append(s)
    label = key
    json.dump({'v': 1, 'title': '실내 공기 데이터 제휴 제안 — ' + label, 'css': css, 'slides': out},
              open(V + 'view/' + key + '.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print(key, len(out), os.path.getsize(V + 'view/' + key + '.json'))
