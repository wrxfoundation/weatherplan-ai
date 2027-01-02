"""미리보기 묶음을 가볍게 한다. 아티팩트는 파일을 512개까지만 받는데 글 하나가 쪽 하나와 그림 둘을 쓴다.

  python3 tools/pack-preview.py preview <PretendardVariable.woff2>

- 글 표지와 그 밖의 두 벌 그림(-1600 · -800)은 1280 한 장(img/<이름>.webp)만 둔다.
- 예측게임 문제 그림(gq-*)은 열 장씩 세로로 이어 img/gqs-<번호>.webp 로 묶고, object-position 으로 제 칸만 보인다.
- 한두 쪽에서만 쓰는 그림(견주기 cmp-*, 설명 영상의 첫 장면 fig-*, 게임 구름)은 그 쪽 HTML 안에 넣는다.
- 영상의 작은 벌(-s)을 빼고, 도시별 태어난 날 자료를 birth/all.js 로 잇고, 한 쪽에서만 쓰는 스크립트와 CSS 는 그 쪽 안에 넣는다(newpages.css 는 두 쪽 모두에).
- 프리텐다드는 조각 대신 공식 배포판의 통짜 글꼴 하나를 쓴다(pretendard 꾸러미의 dist/web/variable/woff2). 크기는 2MB.
- 배포 묶음(www/)에는 쓰지 않는다. `node build.mjs --html` 을 다시 돌리면 처음으로 돌아간다.
Pillow 가 있어야 한다.
"""
import base64,hashlib,os,re,shutil,sys,tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

out,font=sys.argv[1],sys.argv[2]
if not os.path.exists(os.path.join(out,'data.js')) or os.path.basename(os.path.abspath(out))!='preview':
    sys.exit('preview 폴더가 아님: '+out)
if not os.path.exists(font):sys.exit('글꼴이 없음: '+font)

docs=sorted(set(re.findall(r'"img/([a-z0-9-]+)"',open(os.path.join(out,'data.js'),encoding='utf8').read())))
if not docs:sys.exit('data.js 에서 표지를 찾지 못함')
have=set(os.listdir(os.path.join(out,'img')))
docs+=sorted(n for n in (f[:-10] for f in have if f.endswith('-1600.webp')) if n not in docs and n+'-800.webp' in have)

CACHE=os.path.join(tempfile.gettempdir(),'ww-preview-1280');os.makedirs(CACHE,exist_ok=True) # 줄인 그림은 남겨 두고 다시 쓴다
def one(n):
    big,small,to=(os.path.join(out,'img',n+s) for s in('-1600.webp','-800.webp','.webp'))
    c=os.path.join(CACHE,hashlib.sha1(open(big,'rb').read()).hexdigest()+'.webp')
    if not os.path.exists(c):
        im=Image.open(big).convert('RGB')
        im.resize((1280,round(im.height*1280/im.width)),Image.LANCZOS).save(c+'.tmp',format='WEBP',quality=80,method=4);os.replace(c+'.tmp',c)
    shutil.copyfile(c,to);os.remove(big);os.remove(small)
with ThreadPoolExecutor(4) as ex:list(ex.map(one,docs))

names=re.compile(r'img/('+'|'.join(map(re.escape,sorted(docs,key=len,reverse=True)))+r')-(?:800|1600)\.webp')
# 문제 그림 묶기
N=10;gq=sorted(f for f in have if re.fullmatch(r'gq-[a-z0-9-]+\.webp',f));spot={}
for k in range(0,len(gq),N):
    part=gq[k:k+N];ims=[Image.open(os.path.join(out,'img',f)).convert('RGB') for f in part]
    w,h=ims[0].size;sheet=Image.new('RGB',(w,h*len(ims)))
    for i,im in enumerate(ims):
        if im.size!=(w,h):sys.exit('문제 그림의 크기가 다름: '+part[i])
        sheet.paste(im,(0,h*i));spot[part[i]]=(k//N+1,i,len(ims))
    sheet.save(os.path.join(out,'img',f'gqs-{k//N+1}.webp'),quality=84,method=4)
    for f in part:os.remove(os.path.join(out,'img',f))
def sheeted(m):
    # 칸이 그림(3:2)보다 납작해도(휴대폰 16:5.4) 가운데가 보이게 한다
    n,i,c=spot[m[1]];y=lambda a:100*(i*2/3+(2/3-1/a)/2)/(c*2/3-1/a)
    return f'<img src="img/gqs-{n}.webp" style="--y:{y(1.5):.3f}%;--ym:{y(16/5.4):.3f}%"'

for r,dirs,files in os.walk(out):
    if 'sim' in dirs and r==out:dirs.remove('sim')
    for f in files:
        if not f.endswith(('.html','.js','.css')):continue
        p=os.path.join(r,f);a=open(p,encoding='utf8').read()
        b=names.sub(r'img/\1.webp',a)
        # 첫 화면 영상의 표지는 이름을 스크립트가 끼워 넣는다(home-@k)
        b=re.sub(r'img/home-@k-(?:800|1600)\.webp','img/home-@k.webp',b)
        if spot:b=re.sub(r'<img src="img/(gq-[a-z0-9-]+\.webp)"',sheeted,b)
        if f=='worlds.js':b=re.sub(r'(ow-\$\{w\.k\})-(?:800|1600)\.webp',r'\1.webp',b)
        if f in('app.js','trial.js','thatday.js','debate.js'):b=re.sub(r"\.i\+'-(?:800|1600)\.webp",".i+'.webp",b)
        if b!=a:open(p,'w',encoding='utf8').write(b)

for f in os.listdir(os.path.join(out,'fonts')):
    if re.fullmatch(r'pretendard-\d+\.woff2',f):os.remove(os.path.join(out,'fonts',f))
shutil.copyfile(font,os.path.join(out,'fonts','pretendard.woff2'))
# 쪽 바탕 그림 셋은 작으니 CSS 안으로
css=os.path.join(out,'style.css');b=open(css,encoding='utf8').read()
for f,t in(('bg.webp','webp'),('bg-d.webp','webp'),('bg-g.png','png')):
    q=os.path.join(out,'img',f)
    if os.path.exists(q):b=b.replace('url(img/'+f+')','url(data:image/'+t+';base64,'+base64.b64encode(open(q,'rb').read()).decode()+')');os.remove(q)
open(css,'w',encoding='utf8').write(b)
# 한두 쪽 그림은 HTML 안으로. 스크립트나 CSS 가 이름을 부르는 그림은 그대로 둔다
top=[f for f in os.listdir(out) if f.endswith(('.html','.js','.css'))]
txt={f:open(os.path.join(out,f),encoding='utf8').read() for f in top};was=dict(txt)
for f in sorted(os.listdir(os.path.join(out,'img'))):
    if not re.fullmatch(r'cmp-[a-z0-9-]+\.webp|fig-[a-z0-9-]+-1600\.webp|game-(?:ci|cs|as|ns)\.webp',f):continue
    u='img/'+f;by=[k for k in top if u in txt[k]]
    if not by or len(by)>2 or any(not k.endswith('.html') for k in by):continue
    q=os.path.join(out,'img',f);d='data:image/webp;base64,'+base64.b64encode(open(q,'rb').read()).decode()
    for k in by:
        a=re.sub(r' srcset="'+re.escape(u)+r'[^"]*"','',txt[k])
        if a.count(u)!=a.count('src="'+u+'"'):break
        txt[k]=a.replace('src="'+u+'"','src="'+d+'"')
    else:os.remove(q)
for k in top:
    if txt[k]!=was[k]:open(os.path.join(out,k),'w',encoding='utf8').write(txt[k])

if spot:
    with open(os.path.join(out,'game.css'),'a',encoding='utf8') as g:g.write('\n.gqa img{object-position:0 var(--y)}@media (max-width:900px){.gqa img{object-position:0 var(--ym)}}\n')
css=os.path.join(out,'fonts.css');a=open(css,encoding='utf8').read()
b=re.sub(r"@font-face\s*\{[^}]*fonts/pretendard-\d+\.woff2[^}]*\}\s*",'',a)
open(css,'w',encoding='utf8').write("@font-face{font-family:'Pretendard Variable';font-style:normal;font-display:swap;font-weight:45 920;src:url(fonts/pretendard.woff2) format('woff2-variations')}\n"+b)

# 영상은 큰 벌만 둔다. 도시마다 나눈 태어난 날 자료는 한 파일로 잇는다. 한 쪽에서만 부르는 스크립트와 CSS 는 그 쪽 안에 넣는다
rd=lambda *q:open(os.path.join(out,*q),encoding='utf8').read()
def wr(t,*q):open(os.path.join(out,*q),'w',encoding='utf8').write(t)
for f in [f for f in os.listdir(os.path.join(out,'video')) if f.endswith('-s.mp4')]:os.remove(os.path.join(out,'video',f))
bs=sorted(os.listdir(os.path.join(out,'birth')));al='\n'.join(rd('birth',f) for f in bs)
for f in bs:os.remove(os.path.join(out,'birth',f))
wr(al,'birth','all.js')
m=rd('my.js');k="'birth/'+c+'.js'"
if m.count(k)!=1:sys.exit('my.js 에서 도시 자료를 부르는 자리를 찾지 못함')
wr(m.replace(k,"'birth/all.js'"),'my.js')
pg={f:rd(f) for f in os.listdir(out) if f.endswith('.html')};o0=dict(pg)
for f in pg:pg[f]=re.sub(r'video/([a-z0-9@-]+?)-s\.mp4',r'video/\1.mp4',pg[f])
for j in('my.js','memory.js','game.js','rec.js','tybirth.js','tybirth-data.js','industry.js','laws.js','indoor.js','money.js','game.css','industry.css','laws.css','indoor.css','money.css','newpages.css'):
    t=f'<script src="{j}"></script>' if j.endswith('.js') else f'<link rel="stylesheet" href="{j}">';by=[f for f in pg if t in pg[f]]
    if len(by)!=1 and not(by and j=='newpages.css'):continue
    c=rd(j)
    if '</script' in c or '</style' in c:continue
    for f in by:pg[f]=pg[f].replace(t,'<script>'+c+'</script>' if j.endswith('.js') else '<style>'+c+'</style>')
    os.remove(os.path.join(out,j))
for f in pg:
    if pg[f]!=o0[f]:wr(pg[f],f)

n=sum(1 for r,_,fs in os.walk(out) for f in fs if not f.endswith('-og.jpg'))
print('표지',len(docs),'장, og 그림을 뺀 파일',n,'개'+(' (512개를 넘음)' if n>512 else ''))
