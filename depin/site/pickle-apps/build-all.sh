#!/bin/bash
# 전부 다시 만들기 (나누어 동시에). ./ball.sh
cd "$(dirname "$0")"
mkdir -p dist; find dist -maxdepth 1 -type f \( -name "*.webp" -o -name "*.mp3" -o -name "*.html" \) -delete   # 옛 그림이 남지 않게
for g in "asmr touch" "breath thunder feel rest wear" "out date guess type" "diary jeolgi sun card" "cloud shop quiz story" "bingo pack lunch monsoon eye which"; do node build.mjs $g & done; wait
