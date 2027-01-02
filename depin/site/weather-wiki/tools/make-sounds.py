# 날씨 소리 굽기: 공개 녹음에서 맑은 구간을 잘라 끊김 없이 도는 소리(src/snd/<이름>.mp3)와 무늬 그림(src/snd/<이름>.webp),
# 그리고 그 녹음으로 만든 악기 조각(src/snd/i-<이름>.mp3)을 만든다. 발진기(합성음)는 하나도 쓰지 않는다.
# 쓰는 법: python3 tools/make-sounds.py <원본 폴더> [clips|inst|all] [이름 ...]   (ffmpeg, numpy, pillow)
# 원본은 SRC 의 주소에서 받아 <원본 폴더>/<이름>.<확장자> 로 둔다. --get 을 붙이면 받아 준다.
import sys,os,subprocess,re,json
import numpy as np
from concurrent.futures import ProcessPoolExecutor as Pool, ThreadPoolExecutor as Th
SR=44100
IA='https://archive.org/download/aporee_';NPS='https://www.nps.gov/nps-audiovideo/legacy/mp3/'
# 이름: (주소, 시작 초, 길이 초, 낮은 잡음 깎기 Hz, 맞출 크기 LUFS, 이음 초)
SRC={
'eaves':(IA+'38289_43788/drippingeavesatSamhwaTemple.mp3',58,20,120,-22,1.5),
'tinroof':(IA+'71524_83443/amazonrain.mp3',60,18,60,-22,1.5),
'umbrella':(IA+'70476_82176/20251207RueCapouilletparapluieLommokroUsiABDeityPR2.mp3',196,20,120,-22,1.5),
'sahel':(IA+'73575_85987/RainandThunderInChad.mp3',133.5,22,45,-22,2.5),
'pagoda':(IA+'50981_58164/Thunderoverthelake.mp3',269,26,30,-20,3),
'drythunder':(IA+'65219_75316/ThunderAboveMonteMarroneAporee.mp3',207,20,30,-20,2),
'haillake':(IA+'52684_60195/KrusaAntEzero.mp3',80,20,90,-22,1.5),
'hailpane':(IA+'45001_51131/CAPSTregastelHailrainonaveluxwindow.mp3',36,20,90,-22,1.5),
'hanok':(IA+'33809_38891/aporeetyphoonChaba.mp3',57,24,35,-22,2),
'lorenzo':(IA+'47087_53492/Tormentahuracandentrodemihabitacion01.mp3',181,22,50,-22,2),
'pines':(NPS+'imr/avElement/yell-040201LowerGeyserBasinWindInTreesBinaural01011.mp3',100,20,70,-22,2),
'tube':(IA+'41780_47631/VentTubeEolienChacaltaya96kHzSAM140214016.mp3',174,22,60,-22,2),
'fence':(IA+'52728_60240/thomasmartinnuttWhistlingFenceattheOnsetofaTyhoonedit.mp3',102,20,120,-22,2),
'wires':(IA+'71909_83976/strongwindGirbys202604261710.mp3',80,22,90,-22,2),
'bells':(IA+'51964_59337/WinddrivenbellsMountainTemplenorthwestfromCC.mp3',29,24,160,-22,2),
'dune':(IA+'33709_38779/WindanddryvegatationLiwaAbuDhabi.mp3',268.5,22,110,-22,2),
'snowwalk':(IA+'70982_82777/STE07820260219224727.mp3',18,20,70,-22,.6),
'sleet':(IA+'65561_75722/October92024HillwindandSleetQuieterEdit.mp3',128,20,70,-22,2),
'icicle':(IA+'66599_77006/icedrops.mp3',8,18,250,-23,1.5),
'lakesong':(NPS+'imr/avElement/yell-YellowstoneLakeSings.mp3',50,17,60,-22,2),
'iceboom':(IA+'51900_59267/IceBooms.mp3',52,22,110,-22,1.5),
'foghorn':(IA+'33206_38180/LPfoghorn.mp3',41,20,110,-22,2),
'stream':(IA+'46792_53138/701.mp3',100,16,90,-22,2),
'waves':(IA+'55131_63018/coxbazarsea.mp3',200,24,50,-22,3),
'cicada':(IA+'69400_80781/120250825163624.mp3',13,20,1200,-23,1),
'cricket':(NPS+'nri/avElement/nri-Cricket.mp3',5,18,2600,-26,1),
'frog':(IA+'40693_46465/rainyseasonattheSangJungdoswamp.mp3',515.5,22,350,-23,1.5),
'fire':(NPS+'imr/avElement/yell-YELLMapleFire20160814T04ms3.mp3',9,26,60,-22,3),
'whistler':('https://www.nasa.gov/wp-content/uploads/2017/07/whistler.mp3',0,24,300,-24,1.5),
'chorus':('https://www.nasa.gov/wp-content/uploads/2017/07/chorus.mp3',.2,10.4,200,-24,.8),
'stove':(NPS+'imr/avElement/yell-YELLPealeCabinWoodstove20160914T15ms.mp3',0,0,0,0,0),
'snowstep':('https://opengameart.org/sites/default/files/ssd.mp3',0,0,0,0,0)}
ONLY={'stove','snowstep'} # 악기 조각에만 쓴다
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','snd')
def raw(d,n):
    for e in ('.mp3','.wav','.flac'):
        if os.path.exists(os.path.join(d,n+e)):return os.path.join(d,n+e)
    raise SystemExit('원본이 없다: '+n)
def load(f,ss=0,t=None,ch=2):
    a=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else [])+['-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.run(a,capture_output=True,check=True).stdout,np.float32).reshape(-1,ch).astype(np.float64)
def enc(x,f,br):
    x=x if x.ndim>1 else x[:,None]
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(x.shape[1]),'-i','-','-map_metadata','-1','-c:a','libmp3lame','-b:a',br,'-write_xing','1',f],input=x.astype(np.float32).tobytes(),check=True)
def lufs(x):
    x=x if x.ndim>1 else x[:,None]
    e=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac',str(x.shape[1]),'-i','-','-af','ebur128','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1])
# 주파수 그대로 깎는 거르개(위상이 밀리지 않고, 도는 소리에 써도 이음매가 남지 않는다)
def eq(x,g):
    n=len(x);F=np.fft.rfft(x,axis=0);h=g(np.fft.rfftfreq(n,1/SR).clip(.5));return np.fft.irfft(F*(h[:,None] if x.ndim>1 else h),n,axis=0)
hp=lambda c,o=4:lambda f:1/np.sqrt(1+(c/f)**(2*o))
lp=lambda c,o=4:lambda f:1/np.sqrt(1+(f/c)**(2*o))
def soft(x,c=.84):
    a=np.abs(x);return np.where(a<c*.7,x,np.sign(x)*(c*.7+c*.3*np.tanh((a-c*.7)/(c*.3))))
def loopcut(x,n,f): # 앞 f 를 뒤에서 이어 온 f 와 겹쳐 끝과 처음이 맞물리게 한다
    w=np.linspace(0,1,f)[:,None]*np.pi/2;y=x[:n].copy();y[:f]=x[:f]*np.sin(w)+x[n:n+f]*np.cos(w);return y
PAD=int(.1*SR)
def wrap(y,a=PAD,b=PAD*2): return np.concatenate([y[-a:],y,y[:b]]) # mp3 앞뒤에 붙는 빈틈을 덮으려고 둥글게 덧댄다
def clip(a):
    d,n=a;u,s,t,h,L,f=SRC[n];N=int(t*SR);X=int(f*SR);x=load(raw(d,n),s,t+f+.3)
    if len(x)<N+X: raise SystemExit(f'{n}: 원본이 짧다 {len(x)/SR:.1f}')
    y=loopcut(x[:N+X],N,X);y=eq(y,hp(h));y*=10**((L-lufs(y))/20);y=soft(y);enc(wrap(y),f'{OUT}/{n}.mp3','96k');mark(y,n)
    return n,round(t,3),round(lufs(y),1),round(float(np.abs(y).max()),2),os.path.getsize(f'{OUT}/{n}.mp3')//1000,os.path.getsize(f'{OUT}/{n}.webp')//1000
def mark(y,n,W=960,H=150): # 소리 무늬: 가로는 시간, 세로는 높낮이(60~14000Hz), 짙을수록 크다. 투명도만 담고 색은 화면에서 입힌다
    from PIL import Image
    m=y.mean(1);K=4096;I=np.linspace(0,len(m),W*3+1)[:-1].astype(int);m2=np.concatenate([m[-K//2:],m,m[:K]]);w=np.hanning(K)
    F=np.abs(np.fft.rfft(np.stack([m2[i:i+K] for i in I])*w,axis=1))**2;K2=1024;F2=np.abs(np.fft.rfft(np.stack([m2[i+(K-K2)//2:i+(K+K2)//2] for i in I])*np.hanning(K2),axis=1))**2*(K/K2)
    def band(F,k):
        e=np.geomspace(60,14000,H+1)*k/SR;C=np.concatenate([np.zeros((len(F),1)),np.cumsum(F,1)],1);q=np.arange(C.shape[1]);g=lambda p:np.stack([np.interp(p,q,r) for r in C]);return (g(e[1:])-g(e[:-1]))/(e[1:]-e[:-1])
    A=band(F,K);B=band(F2,K2);r=np.clip((np.linspace(0,1,H)-.42)/.2,0,1);P=A*(1-r)+B*r;P=P.reshape(W,3,H).mean(1).T[::-1]
    D=10*np.log10(P+1e-12);D+=np.linspace(7,0,H)[:,None];t=np.percentile(D,99.6);v=np.clip((D-t+52)/52,0,1)**1.7
    a=Image.fromarray(np.uint8(v*255));im=Image.new('RGBA',(W,H),(0,0,0,0));im.putalpha(a);im.save(f'{OUT}/{n}.webp',quality=40,alpha_quality=38,method=6)
# ── 악기 ──
def fade(x,a=.002,b=.02):
    x=x.copy();i,j=int(a*SR),int(b*SR);s=(slice(None),None) if x.ndim>1 else slice(None);x[:i]*=np.linspace(0,1,i)[s];x[-j:]*=np.cos(np.linspace(0,np.pi/2,j))[s]**2;return x
def rate(x,r): # r 은 숫자나 시간에 따라 바뀌는 빠르기
    p=np.cumsum(np.broadcast_to(r,(len(r) if np.ndim(r) else int(len(x)/r),)));p=p-p[0];p=p[p<len(x)-2];return np.interp(p,np.arange(len(x)),x)
def dec(n,t): return np.exp(-np.arange(n)/SR/t)
def nrm(x,p=.89): return x/np.abs(x).max()*p
def reson(x,f0,amp,wid,det=(0,)): # 잡음 같은 녹음에서 f0 의 배음 자리만 좁게 남긴다. 나온 소리는 녹음 속 그 높이의 떨림 그대로다. 둥근 셈이라 저절로 끊김 없이 돈다
    n=len(x);F=np.fft.rfft(x);f=np.fft.rfftfreq(n,1/SR);M=np.abs(F);k=np.exp(-.5*(np.arange(-400,401)/130)**2);M=np.convolve(M,k/k.sum(),'same')+1e-9;G=np.zeros_like(f)
    for i,a in enumerate(amp,1):
        for c in det:
            q=f0*i*2**(c/1200)
            if a and q<15000:w=wid*i**.6;G+=a*np.exp(-.5*((f-q)/w)**2)/np.sqrt(w)
    return np.fft.irfft(F/M*G,n)
def level(x,t=.35): # 너무 깊은 흔들림만 눌러 준다
    n=len(x);k=int(t*SR);e=np.sqrt(np.fft.irfft(np.fft.rfft(x*x)*np.exp(-.5*(np.fft.rfftfreq(n,1/SR)*t*2)**2),n).clip(1e-12));return x*(e.mean()/e)**.62
midi=lambda m:440*2**((m-69)/12)
def inst(d):
    R=lambda n,s,t,ch=1:(load(raw(d,n),s,t,ch)[:,0] if ch==1 else load(raw(d,n),s,t,ch));r={}
    def put(k,x,br='96k',**m):
        enc(x,f'{OUT}/i-{k}.mp3',br);r[k]=dict(len=round(len(x)/SR,3),kb=os.path.getsize(f'{OUT}/i-{k}.mp3')//1000,**m)
    th=R('drythunder',212,8);boom=level(reson(th,50,[1,.28,.1],5),.2);boom=nrm(boom)
    # 천둥 북: 천둥에서 50Hz 둘레만 남기고 빠르기를 확 늦추며 떨어뜨린다. 앞머리의 딱 소리는 얼음이 갈라지는 순간
    n=int(.46*SR);t=np.arange(n)/SR;k=rate(boom[SR//3:],1+3.6*np.exp(-t/.022)+.9*np.exp(-t/.07));k=k[:n]*np.minimum(1,np.arange(n)/SR/.001)*np.exp(-np.maximum(0,t-.05)/.12)
    # 잡음에서 뽑은 소리라 첫 마루가 들쭉날쭉하다. 마루가 바로 오는 자리에서 시작한다
    c=np.argmax(np.abs(k[:int(.02*SR)]));ck=eq(R('iceboom',60.28,.09),hp(900));o=np.argmax(np.abs(ck));ck=ck[max(0,o-20):o+500];ck=nrm(ck)*dec(len(ck),.0035)
    kk=nrm(np.tanh(nrm(k)*2.1));kk[:len(ck)]+=ck*.33;put('thunder',fade(nrm(kk),.0005,.08))
    b=R('iceboom',104.33,2.2);b=eq(b,lp(900));b=rate(b,.62);o=np.argmax(np.abs(b)>np.abs(b).max()*.3);b=b[max(0,o-200):][:int(.9*SR)];lo=nrm(rate(boom[SR:],.9+1.5*np.exp(-np.arange(int(.9*SR))/SR/.03))[:len(b)]*dec(len(b),.17));put('icedrum',fade(nrm(np.tanh(1.5*(nrm(b)*dec(len(b),.16)*.8+lo[:len(b)]*.9))),.001,.15))
    sn=load(raw(d,'snowstep'),0,None,1)[:,0];e=np.convolve(np.abs(sn),np.ones(300)/300,'same');o=int(np.argmax(e));o=max(0,o-int(.03*SR));st=sn[o:o+int(.26*SR)];st=eq(st,hp(420,3));st=nrm(st)*dec(len(st),.085)
    bd=level(reson(th,186,[1,.5,.25],9),.1);bd=rate(bd[9000:],1+.9*np.exp(-np.arange(len(st))/SR/.012))[:len(st)];bd=nrm(bd)*dec(len(bd),.055)
    hs=eq(R('tinroof',61,.4),hp(1800))[:len(st)];hs=nrm(hs)*dec(len(hs),.06);put('snow',fade(nrm(np.tanh(1.6*(st*.9+bd*.62+hs*.42))),.0006,.05))
    f=R('stove',29.09,.4);o=np.argmax(np.abs(f));f=eq(f[max(0,o-40):o+int(.22*SR)],hp(350,2));f=nrm(f)*dec(len(f),.07);h2=eq(R('tinroof',64,.4),hp(900))[:len(f)];h2=nrm(h2)*(dec(len(h2),.055)*.6+.5*np.roll(dec(len(h2),.03),int(.011*SR))*(np.arange(len(h2))>int(.011*SR)));put('ember',fade(nrm(np.tanh(1.7*(f+h2*.75))),.0004,.05))
    def hit(n,s,t,h,dc,l=None,k=.0004):
        x=R(n,s-.03,t+.12);x=eq(x,hp(h));x=eq(x,lp(l)) if l else x;o=np.argmax(np.abs(x[:int(.11*SR)]));x=x[max(0,o-60):][:int(t*SR)];return fade(nrm(x)*dec(len(x),dc),k,t*.3)
    hl=hit('hailpane',39.21,.12,5200,.022);sz=eq(R('tinroof',70,.3),hp(7000))[:len(hl)];put('hail',nrm(hl+nrm(sz)*dec(len(sz),.03)*.55),'64k')
    put('drip',hit('eaves',190.77,.14,2200,.04),'64k')
    c=eq(R('cricket',5,6),lambda f:np.exp(-.5*((f-4900)/900)**2));e=np.convolve(np.abs(c),np.ones(400)/400,'same');i=int(np.argmax(e[:5*SR]));put('chirp',fade(nrm(c[max(0,i-1500):i+int(.085*SR)]),.004,.03),'64k')
    w=nrm(eq(R('tinroof',72,.6),hp(6000)))[:int(.34*SR)];put('spray',fade(w*dec(len(w),.1),.003,.1),'64k')
    put('pew',hit('iceboom',53.45,.75,420,.22),'64k');put('bead',hit('icicle',205.11,.3,1500,.09),'64k')
    g=eq(R('frog',399.45,.8),lambda f:hp(900)(f)*lp(4800)(f));e=np.convolve(np.abs(g),np.ones(900)/900,'same');i=int(np.argmax(e));put('croak',fade(nrm(g[max(0,i-int(.06*SR)):i+int(.13*SR)]),.006,.05),'64k')
    # 안개 고동: 500Hz 하나로 길게 부는 소리를 여덟 배 느리게(세 옥타브 아래로) 돌리고 살짝 찌그러뜨려 배음을 준다
    x=R('foghorn',45.4,1.6);x=eq(x,lambda f:np.exp(-.5*((f-500)/22)**4))[int(.3*SR):int(1.1*SR)]
    y=rate(nrm(x),.125);f0=pitch(y,40,90);p=SR/f0;N=int(round(round(3.2*f0)*p));X=int(.25*SR);y=y[:,None];y=loopcut(y[:N+X],N,X)[:,0];y=nrm(y);y=np.tanh(1.9*y+.35)-np.tanh(.35);y=eq(y,lambda f:hp(28)(f)*lp(1400,2)(f));put('foghorn',wrap(nrm(y),PAD,PAD*2),'64k',root=mid(f0),loop=N/SR)
    def tone(k,src,s,t,m,amp,wid,det=(0,),br='64k',ch=1,br2=0):
        L=[]
        for c in range(ch):
            z=R(src,s+c*t*.5,t);z=level(reson(z,midi(m),amp,wid,det))
            if br2:q=eq(R(src,s+c*t*.5,t),lambda f:hp(midi(m)*2)(f)*lp(5200,2)(f));z=z/z.std()+br2*q/q.std()
            L.append(z)
        z=np.stack(L,1);z=z/np.abs(z).max()*.8;put(k,wrap(z),br,root=m,loop=t)
    saw=lambda n,p=1.:[1/i**p for i in range(1,n+1)];odd=lambda n,p=1.:[(1 if i%2 else .16)/i**p for i in range(1,n+1)]
    tone('lakebass','lakesong',50,6,36,saw(14,1.15),.9,(0,))
    for m in(48,60):tone(f'pines{m}','pines',110,6,m,[1,.62,.34,.2,.11,.07,.04,.025],1.7,(-5,5),'96k',2,.05)
    for m in(48,60):tone(f'wires{m}','wires',86,6,m,saw(22,1.25),.75,(-8,0,9),'96k',2)
    # 산꼭대기 관: 바람이 스스로 분 음(232Hz)을 그대로 쓴다
    x=load(raw(d,'tube'),168.6,5.6,1)[:,0];x=eq(x,lambda f:np.exp(-.5*((f-232.6)/26)**4)+.9*np.exp(-.5*((f-465.2)/34)**4)+.8*np.exp(-.5*((f-697.8)/40)**4)+.10*hp(900)(f)*lp(5000)(f));f0=pitch(x,200,265);N=int(round(round(4.2*f0)*SR/f0));X=int(.7*SR)
    y=loopcut(x[:,None][:N+X],N,X)[:,0];y=level(y,.25);put('tube',wrap(nrm(y,.8)),'64k',root=mid(f0),loop=N/SR)
    # 낙숫물 마림바: 물방울 하나로 나무 막대의 세 울림을 때린다
    a=R('eaves',190.74,.1);o=np.argmax(np.abs(a));a=nrm(a[max(0,o-30):][:900]);a=a*dec(900,.004);a=a/np.sqrt((a**2).sum())
    for m in(60,76):
        f=midi(m);n=int(1.5*SR);t=np.arange(n)/SR;dk=.5*(60/m)**2;h=np.zeros(n)
        for q,g,z in((1,1,dk),(3.93,.3,dk*.3),(9.1,.1,dk*.12)):h+=g*np.sin(2*np.pi*f*q*t)*np.exp(-t/z)
        y=np.fft.irfft(np.fft.rfft(a,2*n)*np.fft.rfft(h,2*n),2*n)[:n];y=nrm(y);y[:900]+=a/np.abs(a).max()*.16;put(f'marimba{m}',fade(nrm(y),.0003,.3),'64k',root=m)
    # 절 풍경: 한 번 친 소리. 둘레의 바람 소리는 울리는 자리만 남겨 걷어 낸다
    x=R('bells',437.03,1.85);o=np.argmax(np.abs(eq(x,hp(1500)))>.25*np.abs(eq(x,hp(1500))).max());x=x[max(0,o-60):];F=np.abs(np.fft.rfft(x*np.hanning(len(x))));q=np.fft.rfftfreq(len(x),1/SR);P=[]
    G=F*(q>600)*(q<9000)
    for _ in range(9):
        i=int(G.argmax());P.append(q[i]);G[np.abs(q-q[i])<60]=0
    f0=min(P,key=lambda p:abs(p-701.5));y=eq(x,lambda f:sum((1.9 if abs(p-f0)<5 else .55 if p>1500 else .8)*np.exp(-.5*((f-p)/16)**4) for p in P)+.25*hp(2500)(f)*0);a=eq(x,hp(1500))*dec(len(x),.012);y=y+a*.5;y*=.35+.65*dec(len(y),.7);put('bell',fade(nrm(y),.0005,.5),'64k',root=mid(f0),parts=[round(float(p)) for p in P])
    # 울림: 춘천호 둘레 산에 부딪혀 돌아온 천둥의 꼬리를 고르게 펴서 쓴다
    L=[]
    for c in range(2):
        x=load(raw(d,'pagoda'),281.5,2.6,2)[:,c];F=np.fft.rfft(x);M=np.abs(F);k=np.ones(260)/260;M=np.convolve(M,k,'same')+1e-9;f=np.fft.rfftfreq(len(x),1/SR);y=np.fft.irfft(F/M*hp(210,2)(f)*lp(5200,1)(f),len(x));t=np.arange(len(x))/SR;y*=np.exp(-t/.42)*(1-np.exp(-t/.006));L.append(y)
    z=np.stack(L,1);z=fade(z/np.sqrt((z**2).sum(0)).mean(),.0005,.4);put('room',z*.5/np.abs(z).max(),'96k')
    return r
def mid(f): return round(69+12*np.log2(f/440),3)
def pitch(x,a,b):
    n=2**int(np.ceil(np.log2(len(x)*8)));F=np.abs(np.fft.rfft(x*np.hanning(len(x)),n));f=np.fft.rfftfreq(n,1/SR);F=F*((f>a)&(f<b));return float(f[F.argmax()])
if __name__=='__main__':
    A=[a for a in sys.argv[1:] if a!='--get'];d=A[0];what=A[1] if len(A)>1 else 'all';pick=A[2:];os.makedirs(OUT,exist_ok=True)
    if '--get' in sys.argv:
        os.makedirs(d,exist_ok=True);list(Th(6).map(lambda n:os.path.exists(f'{d}/{n}.mp3') or subprocess.run(['curl','-sL','-m','600','-o',f'{d}/{n}.mp3',SRC[n][0]]),SRC))
    if what in('all','clips'):
        for q in Pool(4).map(clip,[(d,n) for n in SRC if n not in ONLY and (not pick or n in pick)]):print(*q)
    if what in('all','inst'):
        r=inst(d);print(json.dumps(r,ensure_ascii=False,default=float,indent=0))
