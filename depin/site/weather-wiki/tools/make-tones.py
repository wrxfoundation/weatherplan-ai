#!/usr/bin/env python3
"""루프 스튜디오의 느린 하늘(명상 음악)에 쓰는 악기를 셈으로 짓는다. 녹음도 남의 음원도 쓰지 않는다.
  python3 tools/make-tones.py [이름 ...]      → src/snd/i-<이름>.mp3
길게 이어지는 소리는 [앞 0.1초][본문 T][뒤 0.2초] 로 둥글게 저장한다(make-sounds.py 와 같은 꼴). 씨앗을 고정해 늘 같은 소리가 나온다."""
import numpy as np,subprocess,os,sys,zlib
SR=44100;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/snd');ONLY=set(sys.argv[1:])
hz=lambda m:440*2**((m-69)/12)
def db(x):return 10**(x/20)
def put(n,x,br='96k'):
    x=np.asarray(x);x=x[:,None] if x.ndim==1 else x;p=f'{OUT}/i-{n}.mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(x.shape[1]),'-i','-','-map_metadata','-1','-c:a','libmp3lame','-b:a',br,p],input=x.astype('<f4').tobytes(),check=True)
    print(n,x.shape,'peak %.2f rms %.1f'%(np.abs(x).max(),20*np.log10(np.sqrt((x**2).mean()))),os.path.getsize(p)//1024,'KB')
def wrap(x):return np.concatenate([x[-int(.1*SR):],x,x[:int(.2*SR)]])
def rms(x,d=-20.,top=.84):x=x*db(d)/np.sqrt((x**2).mean());return x*min(1,top/np.abs(x).max())
def fade(x,a,b):
    n=len(x);e=np.minimum(1,np.arange(n)/(a*SR))*np.minimum(1,np.arange(n)[::-1]/(b*SR));return x*(e[:,None] if x.ndim>1 else e)
# 배음마다 조금씩 번진 띠를 만들고 위상을 흩어 뒤집는다. 결과는 길이 T 로 저절로 둥글게 이어진다
def pad(m,T,amp,cents,rg,noise=None):
    N=int(T*SR);F=np.fft.rfftfreq(N,1/SR);f0=hz(m);M=np.zeros(len(F))
    for k in range(1,int(15000/f0)+1):
        a=amp(k,k*f0)
        if a<1e-5:continue
        f=k*f0;s=max(.16,f*(2**(cents/1200)-1)*k**-.15);M+=a*np.exp(-.5*((F-f)/s)**2)/np.sqrt(s)
    if noise is not None:M+=noise(F)
    return np.stack([np.fft.irfft(M*np.exp(2j*np.pi*rg.random(len(F))),N) for _ in(0,1)],1)
def bump(f,c,w,g=1):return g*np.exp(-.5*(np.log2(np.maximum(f,1)/c)/w)**2)
def lp(f,c,o=2):return 1/np.sqrt(1+(f/c)**(2*o))
def slow(N,rg,d): # 길이 N 으로 둥근 느린 흔들림
    t=np.arange(N)/N*2*np.pi;return 1+d*sum(np.sin(k*t+rg.random()*6.28)/k for k in(1,2,3))
def run(n,f):
    if not ONLY or n in ONLY:f(np.random.default_rng(zlib.crc32(n.encode())))
for m in(48,60):
    run(f'mist{m}',lambda g:put(f'mist{m}',wrap(rms(pad(m,8,lambda k,f:k**-1.5*lp(f,1500)*(1+.5*(k==2)),34,g,lambda F:bump(F,900,.9,.004)),-19)),'128k'))
    def st(g):
        y=pad(m,8,lambda k,f:k**-1.05*(.5+bump(f,420,.5)+.8*bump(f,1250,.45)+.5*bump(f,2900,.3))*lp(f,3600),17,g,lambda F:bump(F,3200,.7,.006));put(f'strings{m}',wrap(rms(y*slow(len(y),g,.13)[:,None],-19)),'128k')
    run(f'strings{m}',st)
    # 숨결: 입을 둥글게 연 꼴의 두 봉우리, 바람 소리를 많이 섞는다
    run(f'breath{m}',lambda g:put(f'breath{m}',wrap(rms(pad(m,8,lambda k,f:k**-.5*(bump(f,380,.38)+.42*bump(f,820,.25)+.06*bump(f,2700,.22)),27,g,lambda F:bump(F,420,.35,.035)+bump(F,2600,.5,.010)),-19)),'128k'))
    def rd(g): # 풍금: 떨림판 두 벌이 아주 조금 어긋나 천천히 맥놀이한다
        N=8*SR;t=np.arange(N)/SR;y=np.zeros((N,2));f0=round(hz(m)*8)/8
        for c,(d1,d2) in enumerate(((0,.25),(0,-.25))):
            for k in range(1,int(6000/f0)):
                a=k**-.9*(1+.5*(k%2))*lp(k*f0,1400)*(.6+bump(k*f0,700,.5));y[:,c]+=a*(np.sin(2*np.pi*(f0+d1)*k*t+g.random()*6.28)+.7*np.sin(2*np.pi*((f0+d2)*k)*t+g.random()*6.28))
        n=pad(m,8,lambda k,f:0,10,g,lambda F:bump(F,1800,.8,1.));y=y/np.sqrt((y**2).mean())+n/np.sqrt((n**2).mean())*.03;put(f'reed{m}',wrap(rms(y*slow(N,g,.05)[:,None],-20)),'128k')
    run(f'reed{m}',rd)
for m in(48,60,72):
    def bw(g): # 활로 켠 기타: 톱니꼴에 가까운 줄의 떨림, 끓는 듯한 겹침, 앰프의 좁은 대역, 두 번째와 세 번째 배음이 번갈아 떠오름
        N=8*SR;a=pad(m,8,lambda k,f:k**-.75*(.35+abs(np.sin(np.pi*k*.17)))*lp(f,2600),9,g,lambda F:bump(F,1900,.8,.012));a/=np.sqrt((a**2).mean())
        q=[pad(m,8,lambda k,f:1.*(k==h),7,g) for h in(2,3)];t=np.arange(N)/N*2*np.pi;e=[.5+.5*np.sin(t+1),.5+.5*np.sin(2*t+3)]
        for z,w in zip(q,e):a+=z/np.sqrt((z**2).mean())*w[:,None]**2*.8
        a*=slow(N,g,.2)[:,None];a=np.tanh(a*.85);F=np.fft.rfftfreq(N,1/SR);H=(.5+bump(F,900,.8)+.9*bump(F,2300,.4))*lp(F,3600,4)*(F>hz(m)*.5);a=np.fft.irfft(np.fft.rfft(a,axis=0)*H[:,None],N,axis=0);put(f'bow{m}',wrap(rms(a,-19)),'128k')
    run(f'bow{m}',bw)
def sub(g):
    N=6*SR;f=round(hz(36)*6)/6;t=np.arange(N)/SR;y=np.sin(2*np.pi*f*t)+.34*np.sin(4*np.pi*f*t+.4)+.13*np.sin(6*np.pi*f*t+1)+.05*np.sin(8*np.pi*f*t);put('sub',wrap(rms(np.tanh(y*.8),-12)),'64k');print('sub root',69+12*np.log2(f/440))
run('sub',sub)
def ce(g):
    y=pad(36,8,lambda k,f:k**-.9*(.4+bump(f,110,.5)+bump(f,260,.4)+.6*bump(f,700,.5))*lp(f,1500),7,g,lambda F:bump(F,1500,.8,.008)).mean(1);put('cello',wrap(rms(np.tanh(y/np.sqrt((y**2).mean())*.7),-16)),'64k')
run('cello',ce)
for m in(52,64,76,88):
    def fp(g): # 펠트 피아노: 뻣뻣한 줄의 벌어진 배음, 두 단계로 잦아듦, 천을 댄 망치의 둔한 소리
        D=5.5 if m<70 else 4;n=int(D*SR);t=np.arange(n)/SR;f=hz(m);B=2.2e-4*2**((m-52)/9);y=np.zeros((n,2))
        for k in range(1,18):
            fk=k*f*np.sqrt(1+B*k*k)
            if fk>9000:break
            a=np.exp(-.62*(k-1))*(1 if k!=7 else .3)*lp(fk,1700,1);d=2.3*2**(-(m-52)/17)/(1+.35*(k-1))
            for c in(0,1):
                for u in(-.35,.3):w=fk*2**((u+.15*(c*2-1))/1200);y[:,c]+=a*np.sin(2*np.pi*w*t+g.random()*.6)*(.72*np.exp(-t/(d*.45))+.28*np.exp(-t/(d*1.5)))
        y/=np.abs(y).max();h=g.standard_normal((n,2));F=np.fft.rfftfreq(n,1/SR);h=np.fft.irfft(np.fft.rfft(h,axis=0)*(bump(F,190,.6)+.22*bump(F,1100,.7))[:,None],n,axis=0);h/=np.abs(h[:4000]).max();y+=h*(np.exp(-t/.022)*(1-np.exp(-t/.003)))[:,None]*.16
        y*=(1-np.exp(-t/.0035))[:,None];put(f'felt{m}',fade(y/np.abs(y).max()*.84,.0005,1.1),'96k')
    run(f'felt{m}',fp)
for m in(72,88):
    def mb(g):
        n=int(2.8*SR);t=np.arange(n)/SR;f=hz(m);y=np.zeros((n,2));d=.75*(72/m)**2
        for q,a,z in((1,1,d),(2.005,.16,d*.5),(3.01,.05,d*.3),(6.27,.2,d*.16),(11.2,.05,d*.06)):
            if f*q<15000:
                for c in(0,1):y[:,c]+=a*np.sin(2*np.pi*f*q*(1+(c-.5)*5e-4)*t)*np.exp(-t/z)
        y+=g.standard_normal((n,2))*(np.exp(-t/.0016))[:,None]*.1;put(f'mbox{m}',fade(y/np.abs(y).max()*.84,.0004,.5),'96k')
    run(f'mbox{m}',mb)
for m in(60,76):
    def vb(g):
        n=int(4.6*SR);t=np.arange(n)/SR;f=hz(m);d=1.5*(60/m)**2;y=np.zeros((n,2))
        for c in(0,1):
            w=1-.16*(1+np.sin(2*np.pi*3.1*t+c*1.6))*np.minimum(1,t/.4)
            for q,a,z in((1,1,d),(4.,.16,d*.3),(10.1,.05,d*.08)):y[:,c]+=a*np.sin(2*np.pi*f*q*t)*np.exp(-t/z)*w
        put(f'vibe{m}',fade(y/np.abs(y).max()*.84,.0016,.9),'96k')
    run(f'vibe{m}',vb)
def hb(g): # 먼 큰북
    n=int(1.9*SR);t=np.arange(n)/SR;ph=2*np.pi*np.cumsum(41+22*np.exp(-t/.05))/SR;y=np.sin(ph)*np.exp(-t/.42)+.3*np.sin(ph*1.59)*np.exp(-t/.16)+.12*np.sin(ph*2.3)*np.exp(-t/.09);F=np.fft.rfftfreq(n,1/SR);h=np.fft.irfft(np.fft.rfft(g.standard_normal(n))*bump(F,240,.7),n);y+=h/np.abs(h).max()*np.exp(-t/.05)*.3;y=np.tanh(y*1.3);put('heart',fade(y/np.abs(y).max()*.84,.002,.5),'64k')
run('heart',hb)
def nz(g,n,c,w):F=np.fft.rfftfreq(n,1/SR);y=np.fft.irfft(np.fft.rfft(g.standard_normal((n,2)),axis=0)*bump(F,c,w)[:,None],n,axis=0);return y/np.abs(y).max()
def br(g):n=int(.5*SR);t=np.arange(n)/SR;y=nz(g,n,3600,.9)*((1-np.exp(-t/.035))*np.exp(-t/.085))[:,None];put('brush',fade(y/np.abs(y).max()*.7,.002,.1),'64k')
run('brush',br)
def du(g):n=int(.09*SR);t=np.arange(n)/SR;y=nz(g,n,5200,.5)*(np.exp(-t/.012)*(1-np.exp(-t/.0015)))[:,None];put('dust',fade(y/np.abs(y).max()*.6,.0005,.02),'64k')
run('dust',du)
def sw(g): # 부푸는 심벌: 고르지 않은 배음 많은 쇠판을 거꾸로
    n=int(3.6*SR);t=np.arange(n)/SR;y=nz(g,n,4800,.8)*.8
    for c in(0,1):
        for _ in range(70):f=g.uniform(420,9000);y[:,c]+=np.sin(2*np.pi*f*t+g.random()*6.28)*.05*lp(f,5000)
    e=np.where(t<3.,(t/3.)**3.2,np.exp(-(t-3.)/.16));y*=e[:,None];put('swell',fade(y/np.abs(y).max()*.6,.01,.1),'96k')
run('swell',sw)
