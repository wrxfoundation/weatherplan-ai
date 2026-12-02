"""날씨 지수 소개서(거래소판 + 지수 회사별 판)를 Vercel 에 올릴 정적 사이트로 묶는다.

쓰는 법: python3 -I build.py <덱 폴더> && node pdf.js <덱 폴더> && python3 -I web.py <덱 폴더>
  읽는 것: <덱 폴더>/variants/<회사>.html · <회사> PDF, <덱 폴더>/img/out/, <덱 폴더>/fonts/
           <덱 폴더>/variants/slugs.json  (회사별 주소 꼬리 — 없으면 새로 만든다. 저장소에 넣지 않는다)
  만드는 것: <덱 폴더>/www/  (index.html · vercel.json · <주소>.html · img/ · fonts/ · pdf/)
             <덱 폴더>/weather-index-deck-vercel.zip  (www 안의 것을 그대로 묶음)

주소를 짐작하기 어렵게 회사마다 꼬리를 붙인다(한 회사가 다른 회사 판을 열지 못하게).
첫 화면(/)에는 회사 이름도 목록도 없다. 검색에 걸리지 않게 noindex 를 건다.
"""
import json, os, re, secrets, shutil, sys, zipfile

D = sys.argv[1].rstrip('/') + '/'
V = D + 'variants/'
W = D + 'www/'
KEYS = [('KRX', 'krx', '한국거래소'), ('KIS자산평가', 'kis', 'KIS자산평가'), ('한국자산평가', 'kap', '한국자산평가'),
        ('에프앤가이드', 'fn', '에프앤가이드'), ('한국경제신문', 'kedi', '한국경제신문')]

sp = V + 'slugs.json'
slugs = json.load(open(sp, encoding='utf-8')) if os.path.exists(sp) else {}
for _, short, _ in KEYS:
    slugs.setdefault(short, '%s-%s' % (short, secrets.token_hex(3)))
json.dump(slugs, open(sp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

if os.path.isdir(W):
    shutil.rmtree(W)
for sub in ('img', 'fonts', 'pdf'):
    os.makedirs(W + sub)
shutil.copy(D + 'fonts/PretendardVariable.woff2', W + 'fonts/PretendardVariable.woff2')

SHELL = """
html{background:#E6EAF4;scroll-behavior:smooth}
body{margin:0;-webkit-text-size-adjust:100%}
.wx-top{position:sticky;top:0;z-index:20;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px max(16px,env(safe-area-inset-right)) 10px max(16px,env(safe-area-inset-left));background:#0D1638;color:#FFFFFF;font:600 15px/1.3 'Pretendard','Noto Sans KR',Arial,sans-serif}
.wx-top .wx-t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.wx-top .wx-r{display:flex;align-items:center;gap:12px;flex:none}
.wx-top .wx-n{font-weight:500;color:#B9C1E6;font-variant-numeric:tabular-nums}
.wx-top a{display:inline-flex;align-items:center;gap:6px;color:#0D1638;background:#FFFFFF;border-radius:8px;padding:7px 12px;text-decoration:none;font-size:14px}
.wx-top a:focus-visible,.wx-frame:focus-visible{outline:3px solid #9FB0FF;outline-offset:2px}
.wx-top svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.wx-deck{counter-reset:page;display:flex;flex-direction:column;align-items:center;gap:18px;padding:18px 12px 64px}
.wx-frame{width:100%;max-width:1280px;aspect-ratio:16/9;position:relative;overflow:hidden;border-radius:10px;background:#F3F5FB;box-shadow:0 2px 14px rgba(13,22,56,.14);scroll-margin-top:62px}
.wx-frame>section{width:1920px!important;height:1080px!important;overflow:hidden!important;box-sizing:border-box!important;position:absolute;left:0;top:0;isolation:isolate;transform-origin:0 0;transform:scale(var(--k,.5))}
.wx-hint{font:500 13px/1.5 'Pretendard','Noto Sans KR',Arial,sans-serif;color:#4A556B;text-align:center;margin:0;display:none}
@media (max-width:640px) and (orientation:portrait){.wx-hint{display:block}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
@media print{@page{size:1920px 1080px;margin:0}html{background:#FFFFFF}.wx-top,.wx-hint{display:none}.wx-deck{display:block;padding:0}.wx-frame{max-width:none;width:1920px;height:1080px;aspect-ratio:auto;border-radius:0;box-shadow:none;break-after:page}.wx-frame>section{transform:none}}
"""
SCRIPT = """
(function(){
 var frames=[].slice.call(document.querySelectorAll('.wx-frame')),n=document.getElementById('wx-n'),cur=0;
 frames.forEach(function(f){var s=f.firstElementChild,flow=false;[].forEach.call(s.children,function(c){if(getComputedStyle(c).position!=='absolute')flow=true;else if(!flow)c.style.zIndex='-1';});});
 function fit(){frames.forEach(function(f){f.style.setProperty('--k',f.clientWidth/1920);});}
 fit();addEventListener('resize',fit);if(window.ResizeObserver)new ResizeObserver(fit).observe(document.querySelector('.wx-deck'));
 function show(i){cur=Math.max(0,Math.min(frames.length-1,i));n.textContent=(cur+1)+' / '+frames.length;}
 if(window.IntersectionObserver){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)show(frames.indexOf(e.target));});},{rootMargin:'-45% 0px -45% 0px'});frames.forEach(function(f){io.observe(f);});}
 function go(i){show(i);frames[cur].scrollIntoView({block:'center'});}
 addEventListener('keydown',function(e){if(e.altKey||e.ctrlKey||e.metaKey)return;var k=e.key;
  if(k==='ArrowRight'||k==='ArrowDown'||k==='PageDown'){e.preventDefault();go(cur+1);}
  else if(k==='ArrowLeft'||k==='ArrowUp'||k==='PageUp'){e.preventDefault();go(cur-1);}
  else if(k==='Home'){e.preventDefault();go(0);}else if(k==='End'){e.preventDefault();go(frames.length-1);}});
 show(0);
})();
"""
DL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>'
HEAD = ('<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        '<meta name="robots" content="noindex,nofollow"><meta name="format-detection" content="telephone=no">'
        '<title>날씨 지수 공동 개발 제안 — 케이웨더</title>'
        '<meta property="og:title" content="날씨 지수 공동 개발 제안"><meta property="og:description" content="케이웨더 디지털사업본부 · 14쪽">'
        '<meta property="og:type" content="website">')

used = set()
for key, short, label in KEYS:
    src = open(V + key + '.html', encoding='utf-8').read()
    css = re.search(r'<style>(.*?)</style>', src, re.S).group(1)
    body = src[src.index('</style>') + 8:]
    # 인쇄용 바탕 규칙 가운데 화면에 맞지 않는 것은 뺀다(쪽 크기 · body>section 고정)
    css = re.sub(r'@page\{[^}]*\}', '', css)
    css = re.sub(r'body>section\{[^}]*\}', '', css)
    css = css.replace('url(../fonts/PretendardVariable.woff2)', 'url(fonts/PretendardVariable.woff2)')
    secs = re.findall(r'<section\b.*?</section>', body, re.S)
    assert len(secs) == 14, (key, len(secs))
    out = []
    for i, s in enumerate(secs):
        for m in re.findall(r'\.\./img/out/([A-Za-z0-9._-]+)', s):
            used.add(m)
        s = s.replace('../img/out/', 'img/')
        if i > 1:
            s = s.replace('<img ', '<img loading="lazy" decoding="async" ')
        out.append('<div class="wx-frame" tabindex="0" role="group" aria-label="%d쪽">%s</div>' % (i + 1, s))
    assert '../' not in ''.join(out) and '/_blob/' not in ''.join(out), key
    slug = slugs[short]
    shutil.copy(V + '날씨 지수 공동 개발 제안 - %s.pdf' % label, W + 'pdf/%s.pdf' % slug)
    page = (HEAD + '<style>' + css + SHELL + '</style></head><body>'
            '<header class="wx-top"><span class="wx-t">날씨 지수 공동 개발 제안</span><span class="wx-r"><span class="wx-n" id="wx-n" aria-live="polite"></span>'
            '<a href="pdf/%s.pdf" download="날씨 지수 공동 개발 제안 - 케이웨더.pdf">%sPDF</a></span></header>' % (slug, DL)
            + '<main class="wx-deck"><p class="wx-hint">휴대폰에서는 가로로 돌리거나 두 손가락으로 넓혀 보시면 편합니다.</p>' + ''.join(out) + '</main>'
            '<script>' + SCRIPT + '</script></body></html>')
    open(W + slug + '.html', 'w', encoding='utf-8').write(page)

for f in sorted(used):
    shutil.copy(D + 'img/out/' + f, W + 'img/' + f)

LAND = (HEAD + '<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#F3F5FB;color:#0D1638;'
        "font:500 17px/1.6 'Pretendard','Apple SD Gothic Neo','Noto Sans KR','Malgun Gothic',sans-serif}main{max-width:520px;padding:32px;text-align:center}"
        'h1{font-size:26px;margin:0 0 10px;letter-spacing:-.5px}p{margin:0;color:#4A556B}</style></head><body><main>'
        '<h1>날씨 지수 공동 개발 제안</h1><p>케이웨더 디지털사업본부<br>받으신 주소로 열어 주세요.</p></main></body></html>')
open(W + 'index.html', 'w', encoding='utf-8').write(LAND)
open(W + '404.html', 'w', encoding='utf-8').write(LAND)
json.dump({
    'cleanUrls': True, 'trailingSlash': False,
    'headers': [
        {'source': '/(.*)', 'headers': [
            {'key': 'X-Robots-Tag', 'value': 'noindex, nofollow'},
            {'key': 'X-Content-Type-Options', 'value': 'nosniff'},
            {'key': 'Referrer-Policy', 'value': 'no-referrer'},
            {'key': 'Cache-Control', 'value': 'no-store'}]},
        {'source': '/(img|fonts)/(.*)', 'headers': [{'key': 'Cache-Control', 'value': 'public, max-age=3600'}]}]},
    open(W + 'vercel.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

zp = D + 'weather-index-deck-vercel.zip'
with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
    for root, _, files in os.walk(W):
        for f in sorted(files):
            p = os.path.join(root, f)
            z.write(p, os.path.relpath(p, W))
print('pages:', ', '.join('/%s' % slugs[s] for _, s, _ in KEYS))
print('images:', len(used), '| zip MB:', round(os.path.getsize(zp) / 1e6, 1))
