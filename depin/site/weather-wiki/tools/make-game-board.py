#!/usr/bin/env python3
# python3 tools/make-game-board.py  예측게임 「전체 문제」 판에 쓰는 작은 그림을 한 장으로 모은다
# src/img/gq-<문제>.webp 를 game-more3.mjs 의 갈래 차례대로 여덟 칸씩 놓아 src/img/game-all.webp 로 적고, 차례를 src/game-board.mjs 에 남긴다. 문제를 더하거나 차례를 바꾸면 다시 돌린다
import json, math, pathlib, subprocess
from PIL import Image
S = pathlib.Path(__file__).resolve().parent.parent / 'src'
ids = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "import {CHAPS} from './game-more3.mjs';console.log(JSON.stringify(CHAPS.flatMap(c=>c[1])))"], cwd=S))
W, H, C = 270, 180, 8
R = math.ceil(len(ids) / C)
sheet = Image.new('RGB', (W * C, H * R), (198, 213, 221))
for i, k in enumerate(ids):
    sheet.paste(Image.open(S / 'img' / f'gq-{k}.webp').convert('RGB').resize((W, H), Image.LANCZOS), (i % C * W, i // C * H))
sheet.save(S / 'img' / 'game-all.webp', quality=72, method=6)
(S / 'game-board.mjs').write_text('// tools/make-game-board.py 가 적는다. 손으로 고치지 않는다\nexport const BOARD=' + json.dumps({'c': C, 'r': R, 'ids': ids}, separators=(',', ':')) + ';\n')
print(len(ids), sheet.size, (S / 'img' / 'game-all.webp').stat().st_size)
