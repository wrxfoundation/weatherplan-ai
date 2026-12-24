#!/bin/bash
# 상품판 묶음을 새 폴더에 다시 만들고(빈 폴더여야 한다) 그 자리를 watch_dir.txt 에 적는다
S="${WLBN_TMP:-/tmp/wlbn-tests}"; mkdir -p "$S"
D="$S/watch-build-$(date +%H%M%S)"
cd "$(dirname "$0")/.." || exit 2
node scripts/build-watch.js "$D" | cut -c1-400 || exit 1
echo "$D" > "$S/watch_dir.txt"
