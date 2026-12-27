"""미리보기 묶음을 가볍게 한다. 아티팩트는 파일을 512개까지만 받는데 글 하나가 쪽 하나와 그림 둘을 쓴다.

  python3 tools/pack-preview.py preview <PretendardVariable.woff2>

- 글 표지는 1600 · 800 두 장 대신 1280 한 장(img/<이름>.webp)만 둔다.
- 프리텐다드는 조각 대신 공식 배포판의 통짜 글꼴 하나를 쓴다(pretendard 꾸러미의 dist/web/variable/woff2). 크기는 2MB.
- 배포 묶음(www/)에는 쓰지 않는다. `node build.mjs --html` 을 다시 돌리면 처음으로 돌아간다.
Pillow 가 있어야 한다.
"""
import os,re,shutil,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

out,font=sys.argv[1],sys.argv[2]
if not os.path.exists(os.path.join(out,'data.js')) or os.path.basename(os.path.abspath(out))!='preview':
    sys.exit('preview 폴더가 아님: '+out)
if not os.path.exists(font):sys.exit('글꼴이 없음: '+font)

docs=sorted(set(re.findall(r'"img/([a-z0-9-]+)"',open(os.path.join(out,'data.js'),encoding='utf8').read())))
if not docs:sys.exit('data.js 에서 표지를 찾지 못함')

def one(n):
    big,small,to=(os.path.join(out,'img',n+s) for s in('-1600.webp','-800.webp','.webp'))
    im=Image.open(big).convert('RGB')
    im.resize((1280,round(im.height*1280/im.width)),Image.LANCZOS).save(to,quality=80,method=4)
    os.remove(big);os.remove(small)
with ThreadPoolExecutor(4) as ex:list(ex.map(one,docs))

names=re.compile(r'img/('+'|'.join(map(re.escape,sorted(docs,key=len,reverse=True)))+r')-(?:800|1600)\.webp')
for r,dirs,files in os.walk(out):
    if 'sim' in dirs and r==out:dirs.remove('sim')
    for f in files:
        if not f.endswith(('.html','.js','.css')):continue
        p=os.path.join(r,f);a=open(p,encoding='utf8').read()
        b=names.sub(r'img/\1.webp',a)
        if f=='app.js':b=re.sub(r"\.i\+'-(?:800|1600)\.webp",".i+'.webp",b)
        if b!=a:open(p,'w',encoding='utf8').write(b)

for f in os.listdir(os.path.join(out,'fonts')):
    if re.fullmatch(r'pretendard-\d+\.woff2',f):os.remove(os.path.join(out,'fonts',f))
shutil.copyfile(font,os.path.join(out,'fonts','pretendard.woff2'))
css=os.path.join(out,'fonts.css');a=open(css,encoding='utf8').read()
b=re.sub(r"@font-face\s*\{[^}]*fonts/pretendard-\d+\.woff2[^}]*\}\s*",'',a)
open(css,'w',encoding='utf8').write("@font-face{font-family:'Pretendard Variable';font-style:normal;font-display:swap;font-weight:45 920;src:url(fonts/pretendard.woff2) format('woff2-variations')}\n"+b)

n=sum(1 for r,_,fs in os.walk(out) for f in fs if not f.endswith('-og.jpg'))
print('표지',len(docs),'장, og 그림을 뺀 파일',n,'개'+(' (512개를 넘음)' if n>512 else ''))
