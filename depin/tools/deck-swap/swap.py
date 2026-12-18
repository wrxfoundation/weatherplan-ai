import pymupdf as f, sys, collections
sys.path.insert(0,'.')
from lines import lines
B='우리동네국민상회'; N='견생냥품'
# page -> {old line text: new text}; generic brand swap applied to all other lines containing B
R={
 4:{'창고부터 가맹점 냉장고까지 온도를 지키는 본사, 마지막 칸인 매장 공기도 숫자로.':'점주는 하루 30분 들르는 24시간 무인 펫숍, 나머지 시간의 매장 공기도 숫자로.',
    '172곳':'약 200곳','전국 가맹점(본사 발표)':'가맹점(본사 「200호점 이벤트」)',
    '콜드체인':'24시간','냉동 · 냉장 · 실온 창고를 직접 운영':'직원 없이 365일 무인 운영(본사 안내)',
    '주 5일':'하루 30분','직영 배송, 가맹점 냉장고까지':'점주가 매장에 들르는 시간(본사 안내)',
    '10~12평':'2021년','점주와 직원 한두 명이 운영하는 매장':'쌍문역 1호점에서 시작',
    '지역 후원':'B2B 도매몰','아동 쉼터 · 푸드뱅크 등 정기 후원':'본사가 상품 공급 창구를 직접 운영',
    '출처: 우리동네국민상회 누리집(2026.12.15 열람)':'출처: 견생냥품 누리집(2026.12.16 열람) · 알바몬 기업 연혁(1호점)'},
 5:{'직영 배송 · 매장 관리 · 점주 소통 창구와 잇는 방식은 우리동네국민상회와 함께 정합니다(협의).':'무인매장 시스템 · 매장 관리 · 점주 소통 창구와 잇는 방식은 견생냥품과 함께 정합니다(협의).'},
 6:{'창고와 배송차의 온도는 관리하는데, 가맹점 매장 안 온도 · 습도는 재 보기 전에는 모릅니다.':'점주가 매장에 있는 건 하루 30분, 나머지 시간의 온도 · 습도는 재 보기 전에는 모릅니다.',
    '콜드체인 마지막 칸인 매장':'사람 없이 도는 24시간 매장',
    '점주 · 직원 한두 명이 지키는 매장':'하루 30분 들르는 점주',
    '냉장고가 종일 도는 여름 · 겨울':'사료 · 간식이 놓인 진열대',
    '환기 때를 알림으로 잡아 냉난방비를 아낍니다':'온도 · 습도를 숫자로 보고 환기 때를 잡습니다'},
 18:{'(주)우리마을유니티 · 전국 가맹점 172곳(본사 발표)':'(주)펫그라운드 · 가맹점 약 200곳(본사 누리집)',
     '통합 콜드체인 · 주 5일 직영 배송':'24시간 무인 반려동물 용품점 · B2B 도매몰',
     '10~12평 매장 · 지역 정기 후원':'점주 하루 30분 · 2021년 1호점'},
}
def weight(sz,c):
    if sz>=25: return 700
    if sz>=19.4 and sz<20: return 700
    if c in (0x2f45d0,0x2a3350) or (sz in (21.0,22.5) and c==0xd1638): return 600
    return 400
d=f.open('base.pdf'); fonts={w:f.Font(fontfile=f'P{w}.ttf') for w in (400,600,700)}
log=[]
for pn in range(1,len(d)+1):
    p=d[pn-1]; pix=p.get_pixmap(dpi=72)
    jobs=[]
    for t,bb,sz,c,spans in lines(p):
        nt=R.get(pn,{}).get(t)
        if nt is None and B in t: nt=t.replace(B+'는',N+'은').replace(B+'와',N+'과').replace(B,N)
        if nt is None: continue
        r=f.Rect(bb); 
        # background: mode color in rect
        cnt=collections.Counter()
        for x in range(int(r.x0),int(r.x1),2):
            for y in (int(r.y0)+1,int(r.y1)-1):
                if 0<=x<pix.width and 0<=y<pix.height: cnt[pix.pixel(x,y)]+=1
        bg=cnt.most_common(1)[0][0]
        org=[s for s in spans if s['text'].strip()][0]['origin']
        right = pn>1 and t.startswith('Wellbian Labs · ') and r.x0>1000
        jobs.append((r,bg,org,sz,c,nt,right,t))
    for r,bg,*_ in jobs:
        y0,y1=r.y0+r.height*0.12,r.y1-r.height*0.12
        x=r.x0-1
        while x<r.x1+2:
            x2=min(x+6,r.x1+2)
            px=[pix.pixel(min(int(xx),pix.width-1),int(r.y0)+1) for xx in (x,x2-1)]
            px2=[pix.pixel(min(int(xx),pix.width-1),int(r.y1)-1) for xx in (x,x2-1)]
            import collections as C
            col=C.Counter(px+px2).most_common(1)[0][0]
            p.add_redact_annot(f.Rect(x,y0,x2,y1),fill=[v/255 for v in col]); x=x2
    if jobs: p.apply_redactions(images=0,graphics=0,text=0)
    for r,bg,org,sz,c,nt,right,t in jobs:
        w=weight(round(sz,1),c); fn=fonts[w]
        x=org[0]
        if right: x=r.x1-fn.text_length(nt,sz)
        tw=f.TextWriter(p.rect,color=[((c>>16)&255)/255,((c>>8)&255)/255,(c&255)/255])
        tw.append((x,org[1]),nt,font=fn,fontsize=sz)
        tw.write_text(p)
        log.append((pn,t,'->',nt,w, round(fn.text_length(nt,sz)), round(r.width)))
d.save('out.pdf',garbage=3,deflate=True)
for l in log: print(l)
