"""표지 「아끼고 − · 벌고 +」 — 말풍선을 빼고, 조형물 뒤에 큰 글자를 깐다(12/5 서우 A안 → 같은 날 「아이콘 대신 마이너스 · 플러스로 심플하게」).
배경 그림(img.bg)은 조형물만 오린 PNG(cut.py)로 바꾸고, 글자는 그 그림보다 먼저(뒤에) 둔다.
  아끼고 −  — 왼쪽 위(1040, 58)
  벌고 +    — 조형물 아래 끝에 위쪽만 살짝 겹치게(top = min(조형물 아래 − 44, 830)), 왼쪽 1260
글자 · 부호 모두 #DCE2F6(옅은 남색) 한 톤. 장식 글자라 <div aria-hidden> 로 둔다(넘침 점검은 p · h 만 본다).
지난 판(말풍선 · 아이콘)이 들어 있어도 지우고 다시 깐다."""
import re
TONE='#DCE2F6'
T='font-weight:800;line-height:1;margin:0;white-space:nowrap;position:absolute;letter-spacing:-10px;font-size:236px;color:%s;'%TONE
SIGN='<span style="margin-left:28px;letter-spacing:0">%s</span>'
def layers(bbox):
    x,y,w,h=bbox; low=min(y+h-44,830)
    return ('<div aria-hidden="true" style="%sleft:1040px;top:58px">아끼고%s</div>\n'%(T,SIGN%'−')
            +'<div aria-hidden="true" style="%sleft:1260px;top:%dpx">벌고%s</div>\n'%(T,low,SIGN%'+'))
def typo(cov,obj_id,bbox):
    cov=re.sub(r'<svg aria-label="말풍선.*?</svg>\s*','',cov,flags=re.S)
    cov=re.sub(r'<p style="position:absolute;left:1(462|632)px[^>]*>(아끼고|벌고)</p>\s*','',cov)
    # 지난 판(12/5 A안 첫 판): 큰 글자 p 두 줄 · 아이콘 svg 두 개
    cov=re.sub(r'<p aria-hidden="true" style="font-weight:800[^"]*">(아끼고|벌고)</p>\s*','',cov)
    cov=re.sub(r'<svg aria-label="(돼지 저금통|위로 오르는 동전) 아이콘[^"]*".*?</svg>\s*','',cov,flags=re.S)
    cov=re.sub(r'<div aria-hidden="true" style="font-weight:800[^"]*">(아끼고|벌고).*?</div>\s*','',cov,flags=re.S)
    assert '말풍선' not in cov and '>아끼고' not in cov and '저금통' not in cov
    x,y,w,h=bbox
    m=re.search(r'<img class="bg" src="/_blob/[0-9a-f]{32}" alt="([^"]*)">',cov)
    if m:
        img='<img src="/_blob/%s" alt="%s" style="position:absolute;left:%dpx;top:%dpx;width:%dpx;height:%dpx">'%(obj_id,m.group(1),x,y,w,h)
        return cov[:m.start()]+layers(bbox)+img+cov[m.end():]
    m=re.search(r'<img src="/_blob/%s"'%obj_id,cov); assert m   # 이미 오린 그림이 들어간 판
    return cov[:m.start()]+layers(bbox)+cov[m.start():]
