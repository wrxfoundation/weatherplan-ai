# 「여기가 어디게」의 그림 파일을 만든다: 도시 그림 60장(webp), 구름 되풀이 영상, 구름 가장자리 가림판(where.css 의 --wm), 쪽 대표 그림
# 쓰기: python3 tools/make-where-art.py <도시 원본 폴더 00.jpg~59.jpg> <구름 원본 cloud0.mp4>   (원본은 프로젝트 파일 where-game/orig/)
# 원본 번호는 where-cities.mjs 의 차례이고, 내보내는 번호는 그림 이름으로 도시를 알 수 없게 (번호*37+11)%60 으로 섞는다. where.mjs 의 file() 과 같아야 한다
import numpy as np,base64,io,sys,os,subprocess
from PIL import Image
A,V=sys.argv[1:3];W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src')
# 구름 영상: 창틀이 안 보이게 가운데만 자르고, 끝 1초를 처음에 겹쳐 이음매를 없앤 뒤 밝힌다
subprocess.run(['ffmpeg','-v','error','-y','-i',V,'-vf',"crop=600:400:80:90,split[a][b];[a]trim=start_frame=0:end_frame=72,setpts=PTS-STARTPTS[a1];[b]trim=start_frame=72:end_frame=96,setpts=PTS-STARTPTS[b1];[b1]format=yuva420p,fade=t=out:st=0:d=1:alpha=1[bf];[a1][bf]overlay=eof_action=pass,format=gbrp,curves=r='0/.10 .35/.47 .75/.92 1/1':g='0/.17 .35/.54 .75/.94 1/1':b='0/.27 .35/.63 .75/.97 1/1',format=yuv420p",'-an','-c:v','libx264','-crf','25','-preset','veryslow','-movflags','+faststart',W+'/video/where-cloud.mp4'],check=True)
png=subprocess.run(['ffmpeg','-v','error','-i',W+'/video/where-cloud.mp4','-frames:v','1','-f','image2pipe','-c:v','png','-'],check=True,capture_output=True).stdout
rng=np.random.default_rng(7)
# 구름 가장자리: 위는 비고 아래는 찬 알파. 너비 240, 높이 = 그림의 세 배 비율
w,h=240,540
def noise(w,h,n,m):
    g=rng.random((m,n)).astype('f4')
    return np.asarray(Image.fromarray((g*255).astype('u1')).resize((w,h),Image.BICUBIC)).astype('f4')/255
f=sum(noise(w,h,n,m)*a for n,m,a in((5,11,.5),(11,24,.28),(24,54,.15),(48,108,.07)))
f=(f-f.min())/(f.max()-f.min())
y=np.linspace(0,1,h)[:,None]
d=(y-.5)/.035+(f-.5)*2.8
a=1/(1+np.exp(-d*3.2))
a[y[:,0]<.33]=0;a[y[:,0]>.67]=1
im=Image.new('RGBA',(w,h),(0,0,0,0));im.putalpha(Image.fromarray((a*255).astype('u1')))
b=io.BytesIO();im.save(b,'WEBP',quality=60,alpha_quality=60,method=6);print('where.css 의 --wm: data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode())
p=Image.open(io.BytesIO(png)).convert('RGB');p.save(W+'/img/where-cloud-800.webp',quality=80,method=6)
# 표지: 구름이 반쯤 걷힌 장면
bg=Image.open(A+'/41.jpg').convert('RGB').resize((1600,1200),Image.LANCZOS)
cl=p.resize((1800,1200),Image.LANCZOS).crop((100,0,1700,1200))
H=1200;m=Image.fromarray((a*255).astype('u1')).resize((1600,3*H),Image.BICUBIC)
sh=int(1.5*H-.62*H);m=m.crop((0,sh,1600,sh+H))
bg.paste(cl,(0,0),m)
bg.save(W+'/img/where-1600.webp',quality=80,method=6);bg.resize((800,600),Image.LANCZOS).save(W+'/img/where-800.webp',quality=78,method=6)
bg.crop((0,150,1600,990)).resize((1200,630),Image.LANCZOS).save(W+'/img/where-og.jpg',quality=84)
for i in range(60):
    im=Image.open(f'{A}/{i:02d}.jpg').convert('RGB')
    for w,q in((1600,78),(800,76)):im.resize((w,w*3//4),Image.LANCZOS).save(f'{W}/img/wg-{(i*37+11)%60:02d}-{w}.webp',quality=q,method=6)
