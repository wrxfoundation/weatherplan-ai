#!/bin/bash
# 전부 다시 만들기 (나누어 동시에). ./ball.sh [--light]
cd "$(dirname "$0")"
for g in "asmr touch" "breath thunder feel rest wear" "out date guess type" "diary jeolgi sun card" "cloud shop quiz story" "bingo pack lunch monsoon eye which"; do node build.mjs $g $1 & done; wait
