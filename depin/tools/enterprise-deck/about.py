"""「케이웨더와 Wellbian Labs, 두 회사가 하는 일」 소개 장(12/6 서우 「kweather와 wellbian이 뭔지 · 무슨 역할인지 소개 · 코인 얘긴 빼고 블록체인으로」).

쓰는 법: from about import about  →  about(<띠 오른쪽 글>)  =  <section id="about"> 한 장(한 장 요약 바로 뒤에 둔다).
누리집 「신뢰」 구역(Web2 케이웨더 · Web3 Wellbian)을 덱 말로 옮겼다 — Web2/Web3 · 코인 · NFT · 예측시장 낱말은 쓰지 않는다.
케이웨더 사실은 누리집 공개 문구(관측 장비 제조 · 데이터 수집 · 분석 · 예보 · 실내날씨측정기 품질 보증 · 고객 지원)와 「30년 · 기업 고객 4,000곳 이상」만.
"""
SVG = '<div class="ich"><svg aria-label="%s 아이콘" width="32" height="32" viewBox="0 0 32 32"><g transform="scale(1.3333)" fill="none" stroke="%s" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="%s"/></g></svg></div>'
BLD = 'M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M3 10l9-6 9 6z'
LNK = 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'
KW = ['30년 동안 관측 장비를 만들고, 날씨 데이터를 모아 분석 · 예보합니다',
      '날씨 데이터를 공급받아 온 기업 고객 4,000곳 이상',
      '이 제안의 실내공기측정기 제조 · 품질 보증 · 설치 안내 · A/S']
WB = ['측정 기록의 지문을 블록체인 XRP Ledger(XRPL)에 남겨 누구나 대조',
      '데이터가 쓰인 몫을 측정에 참여한 곳에 매달 혜택으로',
      '제휴 · 데이터 이용 계약과 시범 운영을 맡습니다']
NOTES = ('제안하는 두 회사를 소개합니다. 케이웨더는 30년 동안 관측 장비를 만들고 날씨 데이터를 모아 분석하고 예보해 온 날씨 기업으로, 날씨 데이터를 공급받아 온 기업 고객이 4,000곳이 넘습니다. '
         '이번 제안의 실내공기측정기도 케이웨더가 만들고, 품질 보증과 설치 안내, A/S를 맡습니다. Wellbian Labs는 그 위에 블록체인 기록과 혜택 구조를 더합니다. '
         '측정 기록의 지문을 블록체인 XRP Ledger(XRPL)에 남겨 나중에 바뀌지 않았음을 누구나 대조할 수 있게 하고, 데이터가 쓰인 몫을 측정에 참여한 곳에 매달 혜택으로 돌려주며, 제휴와 데이터 이용 계약, 시범 운영을 맡습니다. '
         '블록체인에는 측정 기록의 지문만 남기고 원본 값과 개인정보는 올리지 않습니다. 고객이 블록체인에 따로 가입하거나 다룰 것도 없습니다. 측정 장비와 날씨 데이터 사업이 먼저 있었고, 블록체인은 그 위에 더하는 층이라는 점을 말씀하시면 됩니다.')
FLOW = [('케이웨더', '측정', '1분마다 실내 공기를'), ('Wellbian Labs', '기록', '지문만 블록체인에'),
        ('Wellbian Labs', '계산', '데이터가 쓰인 몫'), ('참여한 곳', '혜택', '매달 혜택으로')]
ARROW = '<x-shape kind="arrow-right" style="width:44px;height:24px;background:#2F45D0"></x-shape>'
def _flow():
    return '<div class="flow" style="margin:28px 0 0">\n' + ('\n' + ARROW + '\n').join(
        '<div class="card%s" style="--i:%d"><p class="tag">%s</p><h3 class="ct">%s</h3><p class="cb">%s</p></div>' % (' blue' if i == 3 else '', i + 2, a, b, c)
        for i, (a, b, c) in enumerate(FLOW)) + '\n</div>'
def _card(i, tag, icon, label, ct, items, blue):
    return ('<div class="card%s" style="--i:%d"><div class="hrow"><p class="tag">%s</p>%s</div><h3 class="ct">%s</h3><ul class="list">%s</ul></div>'
            % (' blue' if blue else '', i, tag, SVG % (label, '#FFFFFF' if blue else '#2F45D0', icon), ct, ''.join('<li>%s</li>' % x for x in items)))
def about(right, label='케이웨더 · Wellbian Labs'):
    return ('<section id="about" data-transition="fade">\n'
            '<div class="bar"><p class="bl">%s</p><p class="br">%s</p></div>\n'
            '<p class="kick">측정 장비와 날씨 데이터 사업이 먼저 있었고, 블록체인은 그 위에 기록과 혜택을 더합니다.</p>\n'
            '<h2>케이웨더와 Wellbian Labs, 두 회사가 하는 일</h2>\n'
            '<div class="row">\n%s\n%s\n</div>\n%s\n'
            '<div class="foot"><p class="ft">Wellbian Labs · 기기 파트너 케이웨더</p><div class="pg"></div></div>\n'
            '<aside>%s</aside>\n</section>\n'
            % (label, right, _card(0, '케이웨더 · 기기 파트너', BLD, '회사 건물', '날씨를 재고, 측정기를 만듭니다', KW, False),
               _card(1, 'Wellbian Labs', LNK, '사슬 고리', '블록체인 기록과 혜택을 맡습니다', WB, True), _flow(), NOTES))
