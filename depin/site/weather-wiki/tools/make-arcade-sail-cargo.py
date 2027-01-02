# 「뱃길」 짐 카드의 사진. 게임에서 찍은 일곱 장(가로 1440 세로 864)을 잘라 한 줄로 붙인다
#   python tools/make-arcade-sail-cargo.py <폴더/앞이름>   (뒤에 -box.png 들이 붙는다)
import sys,os
from PIL import Image
W,H=330,190;K='box oil banana car piano sheep fire'.split();im=Image.new('RGB',(W*7,H))
for i,k in enumerate(K):im.paste(Image.open(f'{sys.argv[1]}-{k}.png').convert('RGB').crop((330,190,1130,651)).resize((W,H),Image.LANCZOS),(i*W,0))
im.save(os.path.join(os.path.dirname(__file__),'..','src','arcade','sail','art','cargo.webp'),quality=80,method=6)
