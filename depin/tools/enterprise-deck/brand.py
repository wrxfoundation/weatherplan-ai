"""표기 통일(12/6 서우): 「wellbian → Wellbian Labs」 · 코인 이야기 빼고 블록체인으로.

쓰는 법: from brand import br  →  html = br(html)   (슬라이드 HTML 한 장, 발표 노트 포함)
  - 태그 속성(src · alt · class …)은 건드리지 않고 글자만 바꾼다.
  - 「wellbian」 뒤 조사를 받침 없는 「Labs」에 맞춘다(이→가 · 은→는 · 을→를 · 과→와 · 으로→로). 「wellbian 은」처럼 띄운 조사도 붙인다.
  - 그대로 두는 것: N서울타워에 실제로 나간 로고 표기 「XRP × wellbian」 · @wellbianlabs · wellbian.io · wellbians.io · 이미 「Wellbian Labs」인 곳.
  - 코인: 「스테이블코인 부문」 직함 줄임. 원장: 「공개 원장」 → 「공개 블록체인」 등(뜻이 ledger 인 곳만 문구째로).
"""
import re
KEEP = ['XRP × wellbian']
PART = [('이지만', '지만'), ('이에요', '예요'), ('으로', '로'), ('이라', '라'), ('이며', '며'), ('이고', '고'), ('이나', '나'),
        ('이', '가'), ('은', '는'), ('을', '를'), ('과', '와')]
RX = re.compile(r'(?<![A-Za-z0-9@./])wellbian(?![A-Za-z0-9.])(?:( ?)(%s)(?![가-힣]))?' % '|'.join(a for a, _ in PART))
PM = dict(PART)
PHRASE = [(' 스테이블코인 부문 ', ' '), ('공개 원장', '공개 블록체인'), ('원장은 기록을', '블록체인은 기록을'), ('고객이 원장에', '고객이 블록체인에'),
          ('원장에 따로 가입', '블록체인에 따로 가입'), ('이 원장 위에', '이 블록체인 위에')]
def _txt(t):
    for i, k in enumerate(KEEP): t = t.replace(k, '\x00%d\x00' % i)
    t = RX.sub(lambda m: 'Wellbian Labs' + (PM[m.group(2)] if m.group(2) else ''), t)
    for a, b in PHRASE: t = t.replace(a, b)
    for i, k in enumerate(KEEP): t = t.replace('\x00%d\x00' % i, k)
    return t
def br(h):
    return ''.join(p if p.startswith('<') else _txt(p) for p in re.split(r'(<[^>]*>)', h))
if __name__ == '__main__':
    for s in ['wellbian · 토스플레이스 제안', 'wellbian 은 데이터', 'wellbian이 연사로', 'XRP SEOUL 2026 에 wellbian 이 연사로', '상담 · 계약은 wellbian이 함께',
              'N서울타워에 wellbian 과 케이웨더를', 'wellbian 이용', 'wellbian의 기기', '<p alt="wellbian">XRP × wellbian</p>', '@wellbianlabs', 'Wellbian Labs - 제안',
              'Ripple 스테이블코인 부문 수석부사장', '공개 원장 XRPL', 'wellbian으로', 'wellbian입니다']:
        print(s, '→', br(s))
