#!/bin/bash
# 전체 점검: 로컬 서버를 한 번 켜고 점검을 차례로 돌려, 점검마다 실패 줄과 합계 줄만 보여 준다
S="${WLBN_TMP:-/tmp/wlbn-tests}"; mkdir -p "$S"
OUT="${1:-$S/wlbn-v34}"
cd "$(dirname "$0")" || exit 2
F='^FAIL|passed|ALL PASS|FAILED|통과|Error|error:'
node with_server.js \
  "echo '== tone'; node tone_test.js | grep -E '$F' | tail -6" \
  "echo '== ico'; node ico_test.js | grep -E '$F' | tail -6" \
  "echo '== liq'; node liq_test.js | grep -E '$F' | tail -6" \
  "echo '== func11'; node func11.js | grep -E '$F' | tail -6" \
  "echo '== v14'; node v14test.js | grep -E '$F' | tail -6" \
  "echo '== review_ui'; node review_ui_test.js | grep -E '$F' | tail -6" \
  "echo '== price'; node price_test.js | grep -E '$F' | tail -6" \
  "echo '== view'; node view_test.js $OUT | grep -E '$F' | tail -6" \
  "echo '== deck'; node deck_test.js | grep -E '$F' | tail -6" \
  "echo '== ux'; node ux_test.js | grep -E '$F' | tail -6" \
  "echo '== ux2'; node ux2_test.js | grep -E '$F' | tail -6" \
  "echo '== wfind'; node wfind_test.js | grep -E '$F' | tail -6" \
  "echo '== motion'; node motion_test.js | grep -E '$F' | tail -6" \
  "echo '== plan'; node plan_test.js | grep -E '$F' | tail -6" \
  "echo '== say'; node say_test.js | grep -E '$F' | tail -6" \
  "echo '== voice'; node voice_test.js | grep -E '$F' | tail -6" \
  "echo '== tip'; node tip_test.js | grep -E '$F' | tail -6" \
  "echo '== ind'; node ind_test.js | grep -E '$F' | tail -6" \
  "echo '== fx'; node fx_test.js | grep -E '$F' | tail -6" \
  "echo '== ed_internal'; node ed_internal_test.js | grep -E '$F' | tail -6" \
  "echo '== buzz'; node buzz_test.js | grep -E '$F' | tail -6" \
  "echo '== ui40'; node ui40_test.js internal | grep -E '$F' | tail -6" \
  "echo '== gap42'; node gap42_test.js internal | grep -E '$F' | tail -6" \
  "echo '== hold43'; node hold43_test.js | grep -E '$F' | tail -4" \
  "echo '== brief46'; node brief46_test.js | grep -E '$F' | tail -4" \
  "echo '== clean46'; node clean46_test.js | grep -E '$F' | tail -4" \
  "echo '== zc48'; node zc48_test.js | grep -E '$F' | tail -4" \
  "echo '== trace'; node trace_test.js | grep -E '$F' | tail -4" \
  "echo '== dep'; node dep_test.js | grep -E '$F' | tail -4" \
  "echo '== rt56'; node rt56_test.js | grep -E '$F' | tail -4" \
  "echo '== zc58'; node zc58_test.js | grep -E '$F' | tail -4" \
  "echo '== zh59'; node zh59_test.js | grep -E '$F' | tail -4" 2>&1 | cut -c1-420
echo '== lib'; node review_lib_test.js 2>&1 | tail -1
echo '== admin'; node admin_test.js 2>&1 | grep -E "$F" | tail -4
echo '== pv50'; node pv50_test.js 2>&1 | grep -E "$F" | tail -4
echo '== trace_run'; node trace_run_test.js 2>&1 | tail -1
echo '== ed_handler'; bash ed_build.sh > /dev/null && node ed_handler_test.js 2>&1 | grep -E "$F" | tail -4
echo '== edition'; node with_watch.js "node edition_test.js | grep -E '$F' | tail -6" 2>&1 | cut -c1-420
echo '== pay'; node with_watch.js "node pay_test.js | grep -E '$F' | tail -6" 2>&1 | cut -c1-420
echo '== ui40_watch'; node with_watch.js "node ui40_test.js watch | grep -E '$F' | tail -6" 2>&1 | cut -c1-420
echo '== gap42_watch'; node with_watch.js "node gap42_test.js | grep -E '$F' | tail -6" 2>&1 | cut -c1-420
echo '== neon52'; node with_server.js "node with_watch.js 'node neon52_test.js http://localhost:4210/'" 2>&1 | grep -E "$F" | tail -4
