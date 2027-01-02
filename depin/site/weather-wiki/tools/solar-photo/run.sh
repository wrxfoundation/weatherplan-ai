#!/bin/bash
# 「볕 들 날」의 실사 재료를 처음부터 다시 만든다(0원, CPU 로 한 시간쯤): PH=<받을 폴더> W=<작업 폴더> BPY=<bpy 가 있는 파이썬> tools/solar-photo/run.sh
# 재료는 모두 Poly Haven(polyhaven.com)의 CC0 사진 결 · 나무 모델. 받은 .blend 는 스크립트를 끄고 연다. python3 에 numpy · pillow · scipy 가 있어야 한다
set -e; : "${PH:?}" "${W:?}" "${BPY:?}"; export PH W; H=$(cd "$(dirname "$0")" && pwd); ART=$H/../../src/arcade/solar/art; mkdir -p "$W"
python3 "$H/fetch.py" tex asphalt_02 box_profile_metal_sheet brick_wall_10 brown_mud_dry clay_roof_tiles_02 concrete_floor_02 concrete_wall_008 corrugated_iron_02 grass_ground gravel_floor grey_roof_tiles_02 large_red_bricks leafy_grass white_plaster_02 withered_grass 
python3 "$H/fetch.py" model jacaranda_tree tree_small_02 fir_tree_01
t(){ "$BPY" "$H/trees.py" "$1" "$2" "$3" 8,28,50,76 0,130 256 72; }
CP=2 SINK=4.2 XY=.8 ZZ=1.25 RO=2.1 t a jacaranda_tree jacaranda_tree_LOD1
CP=6 SINK=3.4 XY=1 ZZ=1.75 RO=1.05 t b tree_small_02 tree_small_02_LOD1
CP=3 SINK=6 XY=1.25 ZZ=1 RO=2.1 t c fir_tree_01 fir_tree_01_a_LOD1
CP=5 SINK=5 XY=1.1 ZZ=1.05 RO=2.1 t d fir_tree_01 fir_tree_01_c_LOD0
"$BPY" "$H/canopy.py"; python3 "$H/pack.py" "$ART"
# 굽기는 가끔 까닭 없이 죽어서 조각마다 따로, 네 번까지 다시 한다
for n in house0 house1 house2 house3 house4 house5 yard bat tower sub vinyl stop ptop sbase mbase mtop car truck pbase tcore; do for k in 1 2 3 4; do "$BPY" "$H/../make-arcade-solar-real.py" "$PH/tex" "$W" $n 2>&1 | grep -q "구움 $n" && break; done; done
python3 "$H/atlas.py" "$ART"; node "$H/../pack-parts.mjs" "$W/real.glb" "$ART/real.js"
