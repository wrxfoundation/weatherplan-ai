'use strict';
// public/*.html 만들기 — node tools/pages.js
// 디자인 기준: WLBN 운용현황 디자인 기준(계기판형). 모든 화면이 같은 머리(아이콘 단추 넷: 글씨 · 어둡게 · 움직임 · 관리자) · 장 메뉴 ·
// 거주국 확인 창 · 고정 면책 줄을 갖도록 한 틀에서 만든다(시험이 public/ 과 이 틀이 같은지 본다).
// 정적 파일은 모든 지역판에 똑같이 나가므로 예측시장 관련 낱말을 하나도 두지 않는다(그런 글은 미국판 응답에만 서버가 싣는다).
const fs = require('fs');
const path = require('path');
const { DISCLAIMER, LABEL } = require('../lib/copy');
const ICONS = require('../public/assets/icons.json');

const OUT = path.join(__dirname, '..', 'public');
const L = (ko, en) => `<span lang="ko">${ko}</span><span lang="en">${en}</span>`;
// 아이콘은 쪽마다 한 번 넣는 스프라이트(symbol)로 — 화면 스크립트도 같은 것을 <use> 로 쓴다
const ico = (name) => { if (!ICONS[name]) throw new Error('아이콘 없음: ' + name); return `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><use href="#i-${name}"/></svg>`; };
const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 16 16">${v.replace(/'/g, '"')}</symbol>`).join('')}</svg>`;

const NAV = [
  ['index', 'today', L('오늘', 'Today')],
  ['scorecard', 'score', L('성적표', 'Scorecard')],
  ['registry', 'rules', L('관측 정의', 'Definitions')],
  ['archive', 'archive', L('발행 기록', 'Archive')],
  ['plans', 'plans', L('요금제', 'Plans')],
];

const COUNTRIES = [['KR', '대한민국', 'Korea'], ['US', '미국', 'United States'], ['GB', '영국', 'United Kingdom'], ['DE', '독일', 'Germany'], ['FR', '프랑스', 'France'],
  ['NL', '네덜란드', 'Netherlands'], ['IE', '아일랜드', 'Ireland'], ['ES', '스페인', 'Spain'], ['IT', '이탈리아', 'Italy'], ['SE', '스웨덴', 'Sweden'], ['CH', '스위스', 'Switzerland'],
  ['NO', '노르웨이', 'Norway'], ['SG', '싱가포르', 'Singapore'], ['JP', '일본', 'Japan'], ['HK', '홍콩', 'Hong Kong'], ['TW', '대만', 'Taiwan'], ['AU', '호주', 'Australia'],
  ['CA', '캐나다', 'Canada'], ['ZZ', '그 밖의 나라', 'Other']];

// 구역(패널): 제목 아이콘 · 한 줄 요약 · 접기(기기에 기억). data-fid 는 이름표 — 번호가 밀리지 않게
const panel = (fid, icon, title, body, sumId) => `<section class="panel" data-fid="${fid}">
  <div class="panel-h"><h2>${ico(icon)}${title}</h2><span class="sum"${sumId ? ` id="${sumId}"` : ''}></span><button type="button" class="ibtn fold" aria-expanded="true" aria-label="${fid}">${ico('chev')}</button></div>
  <div class="panel-b">${body}</div>
</section>`;

function page(key, title, body) {
  const nav = NAV.map(([k, i, t]) => `<a href="${k === 'index' ? './' : k + '.html'}"${k === key ? ' aria-current="page"' : ''}>${ico(i)}${t}</a>`).join('');
  const opts = COUNTRIES.map(([c, ko, en]) => `<option value="${c}">${c} · ${ko} / ${en}</option>`).join('');
  return `<!doctype html>
<html lang="ko" data-lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="관측 정의별 날씨 구간 확률과 채점된 성적표 · Weather probabilities by observation definition, with a scored record">
<title>${title.ko} · 날씨예측 에이전트</title>
<link rel="preload" href="vendor/fonts/PretendardVariable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/app.css">
<link rel="icon" type="image/svg+xml" href="assets/img/logo.svg">
<script>try{var v=JSON.parse(localStorage.getItem('wf-view-1')||'{}')||{},r=document.documentElement;if(v.theme==='dark'||v.theme==='light')r.dataset.theme=v.theme;if([10,20,30].indexOf(+v.fs)>=0)r.style.setProperty('--fs',String(1+v.fs/100));if(v.motion==='off')r.dataset.motion='off';var l=localStorage.getItem('wf_lang');if(l==='en'||l==='ko'){r.dataset.lang=l;r.lang=l}}catch(e){}</script>
</head>
<body data-page="${key}">
${SPRITE}
<div id="bands"></div>
<header class="top">
  <div class="wrap head">
    <a class="brand" href="./"><img class="logo" src="assets/img/logo.svg" alt="" width="30" height="30"><span style="min-width:0"><span class="title" data-brand>${L('날씨예측 에이전트', 'Weather Forecast Agent')}</span><br><span class="tagline">${L('도시별 날씨 확률 정보', 'Weather probabilities by city')}</span></span></a>
    <div class="tools">
      <button type="button" class="ibtn" id="fs-btn" aria-label="글씨 크기 · Text size">${ico('text')}</button>
      <button type="button" class="ibtn" id="theme-btn" aria-label="어둡게 · Dark mode">${ico('moon')}</button>
      <button type="button" class="ibtn" id="motion-btn" aria-label="움직임 끄기 · Motion off">${ico('motion')}</button>
      <button type="button" class="ibtn" id="lang-btn" aria-label="언어 · Language">${ico('globe')}</button>
      <button type="button" class="ibtn" id="admin-btn" aria-label="관리자 · Admin" hidden>${ico('key')}</button>
    </div>
  </div>
  <nav class="chapters" aria-label="장"><div class="wrap" id="chapters">${nav}</div></nav>
</header>
<main id="main"><div class="wrap">
${body}
</div></main>
<footer class="bottom">
  <div class="wrap">
    <p class="disc" data-disclaimer><span lang="ko">${DISCLAIMER.ko}</span><span lang="en">${DISCLAIMER.en}</span></p>
    <div class="meta">
      <span>${L(LABEL.ko, LABEL.en)} · <span data-operator>${L('운영 법인 확정 전', 'Operator to be confirmed')}</span></span>
      <span data-region-line></span>
      <button type="button" class="link" id="res-btn">${L('거주 국가 바꾸기', 'Change country of residence')}</button>
      <a href="terms.html">${L('이용약관', 'Terms')}</a>
      <a href="privacy.html">${L('개인정보 처리', 'Privacy')}</a>
    </div>
  </div>
</footer>
<button type="button" class="totop" id="totop" aria-label="맨 위로 · Back to top">${ico('up')}</button>
<dialog id="res-dialog" aria-labelledby="res-h">
  <form method="dialog">
    <h2 id="res-h">${L('거주 국가를 알려 주세요', 'Where do you live?')}</h2>
    <p class="say">${L('지역마다 볼 수 있는 내용이 다릅니다. 고른 나라는 이 기기의 쿠키(wf_res)에 나라 기호만 남습니다. 접속 위치와 신고 국가가 다르면 더 좁은 쪽 판을 보여 드립니다.',
      'What you can see depends on where you live. Your choice is kept only as a country code in a cookie (wf_res) on this device. If your network location and your answer differ, the narrower edition is shown.')}</p>
    <label for="res-sel" class="sr">${L('거주 국가', 'Country of residence')}</label>
    <select id="res-sel" required><option value="">—</option>${opts}</select>
    <div class="row"><button class="btn" value="later" type="submit">${L('나중에', 'Later')}</button><button class="btn primary" value="save" type="submit">${L('저장', 'Save')}</button></div>
  </form>
</dialog>
<script src="vendor/d3.min.js" defer></script>
<script src="assets/app.js" defer></script>
</body>
</html>
`;
}

const ph = (h1, say) => `<div class="page-h"><h1>${h1}</h1>${say ? `<p class="say">${say}</p>` : ''}</div>`;

const PAGES = {
  index: [{ ko: '오늘', en: 'Today' }, `<section class="hero2" aria-labelledby="hero-h">
      <div class="h2-txt">
        <p class="kicker">${L('확률 예보 · 정보 제공 전용', 'Probability forecasts · information only')}</p>
        <h1 id="hero-h">${L('<em>판정 기준</em>으로 보는<br>날씨 확률', 'Weather probabilities<br><em>by the reporting rule</em>')}</h1>
        <p class="say">${L('판정 자료가 찍을 숫자 하나를 기준으로 낸 구간별 확률입니다. 카드를 누르면 확률 흐름 · 구간 확률 계산 · 판정 규칙 · 지난 성적이 나옵니다.',
          'Range probabilities for the one number each reporting source will print. Open a card for the probability flow, a range calculator, the reporting rules and past skill.')}</p>
        <div class="h2-cta"><a class="btn primary lg" href="#browse">${L('확률표 둘러보기', 'Browse probability sheets')}${ico('arrow')}</a><a class="btn ghost lg" href="scorecard.html">${L('공개 성적표', 'Public scorecard')}${ico('arrow')}</a></div>
      </div>
      <div class="h2-media"><img class="h2-obj" src="assets/img/station.webp" alt="" width="747" height="760" decoding="async"><div class="h2-float" id="feat" aria-live="polite"></div></div>
    </section>
    <div class="statband" id="statband"></div>
    <section class="cats" aria-labelledby="cats-h"><div class="strip-h"><h2 id="cats-h" class="h-sm">${ico('grid')}${L('갈래로 보기', 'Browse by type')}</h2>
      <div class="seg pill sm" role="group" id="cat-tabs"><button type="button" data-g="" aria-pressed="true">${L('전체', 'All')}</button><button type="button" data-g="daily" aria-pressed="false">${L('하루 확률', 'Daily')}</button><button type="button" data-g="period" aria-pressed="false">${L('기간 누적', 'Period totals')}</button></div></div>
      <div class="catgrid" id="catgrid"></div></section>` +
    `<section class="strip-wrap" aria-labelledby="tiles-h"><div class="strip-h"><h2 id="tiles-h" class="h-sm">${ico('city')}${L('도시 한눈에', 'Cities at a glance')}</h2>
      <div class="seg sm" role="group" id="tile-day"><button type="button" data-day="0" aria-pressed="true">${L('오늘', 'Today')}</button><button type="button" data-day="1" aria-pressed="false">${L('내일', 'Tomorrow')}</button></div></div>
      <div class="strip" id="tiles"></div></section>` +
    `<section class="browse" id="browse"><div class="filters bar" role="toolbar">
      <div class="seg pill" id="var-chips" role="group"></div>
      <label class="sr" for="city-sel">${L('도시', 'City')}</label><select id="city-sel"></select>
    </div>
    <div class="filters" style="margin-top:10px"><span class="say" style="margin:0">${L('리드타임', 'Lead time')}</span><div class="seg sm" id="leads" role="group"></div><span class="say" id="cycle" style="margin:0"></span></div>
    <div class="deals" id="cards" aria-live="polite"></div><div id="home-notes"></div></section>
    <section class="more" aria-labelledby="more-h"><h2 id="more-h">${L('확률 뒤의 <em>근거</em>도<br>모두 공개합니다', 'The <em>evidence</em><br>behind every probability')}</h2>
      <div class="tgrid"><a class="tcard fx" href="scorecard.html"><span class="tc-m"><img class="tl-l" src="assets/img/tools/scorecard-light.webp" alt="" width="960" height="600" loading="lazy" decoding="async"><img class="tl-d" src="assets/img/tools/scorecard-dark.webp" alt="" width="960" height="600" loading="lazy" decoding="async"></span><span class="tc-f"><span class="tc-t">${ico('score')}${L('공개 성적표', 'Public scorecard')}<small>${L('낸 확률을 하나도 빼지 않고 채점합니다', 'Every issued probability, scored')}</small></span><span class="cc-a">${ico('arrow')}</span></span></a><a class="tcard fx" href="registry.html"><span class="tc-m"><img class="tl-l" src="assets/img/tools/registry-light.webp" alt="" width="960" height="600" loading="lazy" decoding="async"><img class="tl-d" src="assets/img/tools/registry-dark.webp" alt="" width="960" height="600" loading="lazy" decoding="async"></span><span class="tc-f"><span class="tc-t">${ico('rules')}${L('관측 정의', 'Observation definitions')}<small>${L('판정 자료가 숫자를 찍는 규칙과 근거', 'How each source prints its number, with evidence')}</small></span><span class="cc-a">${ico('arrow')}</span></span></a><a class="tcard fx" href="archive.html"><span class="tc-m"><img class="tl-l" src="assets/img/tools/archive-light.webp" alt="" width="960" height="600" loading="lazy" decoding="async"><img class="tl-d" src="assets/img/tools/archive-dark.webp" alt="" width="960" height="600" loading="lazy" decoding="async"></span><span class="tc-f"><span class="tc-t">${ico('archive')}${L('발행 기록', 'Issue log')}<small>${L('발행마다 지문(SHA-256)으로 고정', 'Each issue fixed by a SHA-256 fingerprint')}</small></span><span class="cc-a">${ico('arrow')}</span></span></a><a class="tcard fx" href="plans.html"><span class="tc-m"><img class="tl-l" src="assets/img/tools/plans-light.webp" alt="" width="960" height="600" loading="lazy" decoding="async"><img class="tl-d" src="assets/img/tools/plans-dark.webp" alt="" width="960" height="600" loading="lazy" decoding="async"></span><span class="tc-f"><span class="tc-t">${ico('plans')}${L('요금제', 'Plans')}<small>${L('무료부터 팀 · 기업까지(안)', 'From free to team (draft)')}</small></span><span class="cc-a">${ico('arrow')}</span></span></a></div></section>`],
  deal: [{ ko: '확률표', en: 'Probability sheet' }, `<p class="crumb"><a href="./">← ${L('오늘의 확률지', 'Today’s probabilities')}</a></p>
    <div id="deal-head"></div>` +
    panel('d-flow', 'score', L('확률 흐름', 'Probability flow'), `<div class="chart" id="flow"></div><p class="say" id="flow-note" style="font-size:var(--t-xs)"></p>`, 'flow-sum') +
    panel('d-bins', 'rules', L('구간별 확률', 'Probability by range'), `<div id="bins"></div>`, 'bins-sum') +
    panel('d-calc', 'target', L('구간 확률 계산', 'Range calculator'), `<div id="calc"></div>`) +
    `<div id="d-compare-wrap"></div>` +
    panel('d-rules', 'info', L('판정 규칙', 'Reporting rules'), `<div id="rules-box"></div>`) +
    panel('d-skill', 'target', L('이 정의의 성적', 'Skill for this definition'), `<div id="skill"></div>`) +
    panel('d-iss', 'archive', L('이 대상일의 발행 기록', 'Issues for this target date'), `<div class="table-wrap"><table id="d-iss-t" class="stack"><thead></thead><tbody></tbody></table></div>`, 'iss-sum')],
  scorecard: [{ ko: '성적표', en: 'Scorecard' }, ph(L('공개 성적표', 'Public scorecard'),
    L('낸 확률은 하나도 빼지 않고 채점합니다. 기준선보다 못한 칸도 그대로 보입니다. 「구간을 맞혔다」 대신 「얼마나 빗나갔나」를 씁니다.',
      'Every probability we issue is scored, none left out. Cells that do worse than the baseline stay visible. We report how far off we were, not whether a range was “hit”.')) +
    `<div class="tiles" id="tiles" style="margin-top:4px"></div>` +
    panel('sc-grid', 'score', L('정의 × 리드타임', 'Definition × lead time'), `<div class="filters no-print"><label for="season">${L('계절', 'Season')}</label><select id="season"></select><button type="button" class="btn" id="print-btn">${ico('print')}${L('보고서', 'Report')}</button></div>
      <div class="table-wrap" style="margin-top:12px"><table id="grid" class="stack"><thead></thead><tbody></tbody></table></div><p class="say" id="legend" style="margin-top:10px;font-size:var(--t-xs)"></p>`, 'grid-sum') +
    panel('sc-dd', 'score', L('기간 합계(도일 · 강수량 · 적설 · 지수)', 'Period totals (degree days · rain · snow · indices)'), `<p class="say" style="font-size:var(--t-xs)">${L('표본 = 서로 다른 대상 기간 수(한 달 안의 발행은 사실상 표본 하나). 8개 기간 미만은 「표본 적음」.', 'Samples = distinct target periods (issues within one month are effectively one sample). Under 8 periods is marked “few samples”.')}</p><div class="table-wrap" style="margin-top:10px"><table id="grid-dd" class="stack"><thead></thead><tbody></tbody></table></div>`, 'dd-sum') +
    panel('sc-detail', 'target', L('칸 자세히', 'Cell detail'), `<div id="detail" aria-live="polite"></div>`, 'detail-sum') +
    panel('sc-backfilled', 'clock', L('나중에 채운 행', 'Backfilled rows'), `<p class="say">${L('관측값이 늦게 나와 나중에 채점한 행입니다. 성적에는 들어가고, 여기 따로 표시합니다.', 'Rows scored later because the observation arrived late. They are included in the scores and listed here separately.')}</p>
      <div class="table-wrap" style="margin-top:10px"><table id="bf" class="stack"><thead></thead><tbody></tbody></table></div>`, 'bf-sum') +
    panel('sc-method', 'info', L('채점 방법', 'How scoring works'), `<div class="rules">
      <p>${L('Brier = 구간 하나를 「일어남/아님」으로 보고 (낸 확률 − 결과)²의 평균. 작을수록 좋습니다.', 'Brier = mean of (issued probability − outcome)², treating each range as happened / did not happen. Lower is better.')}</p>
      <p>${L('BSS = 1 − Brier ÷ 기준선 Brier. 0보다 크면 기준선보다 낫고, 작으면 못합니다. 기준선은 둘입니다 — 기후 평년 빈도, 그리고 같은 예보를 판정 기준 변환 · 보정 없이 낸 원본(정의 반영 효과).', 'BSS = 1 − Brier ÷ baseline Brier. Above 0 beats the baseline. Two baselines: climatological frequency, and the same forecast issued without the settlement-rule transform or calibration (definition effect).')}</p>
      <p>${L('RPS = 누적 확률로 본 분포 전체의 점수. 평균 절대 오차 = 발행 때 고정한 중앙값과 관측값의 차이.', 'RPS = score of the whole distribution on cumulative probabilities. Mean absolute error = gap between the median fixed at issuance and the observation.')}</p>
      <p>${L('표본이 30 미만이면 「표본 적음」(!)을 붙입니다. 한 칸의 BSS가 4주 연속 0 미만이면 그 칸의 발행을 멈추고 이유를 적습니다.', 'Fewer than 30 samples is marked “few samples” (!). If a cell’s BSS stays below 0 for 4 weeks in a row, issuing for that cell pauses and the reason is shown.')}</p>
    </div>`)],
  registry: [{ ko: '관측 정의', en: 'Definitions' }, ph(L('관측 정의 레지스트리', 'Observation definition registry'),
    L('확률이 맞히려는 것은 「도시 날씨」가 아니라 「그 판정 자료가 찍을 숫자 하나」입니다. 무엇을 재는지 · 어느 하루 동안 · 몇 분에 · 어떤 해상도로 찍는지를 정의마다 그대로 따라 합니다. 근거를 확인하지 못한 규칙은 「확인 필요」로 둡니다.',
      'A probability targets “the one number a given report will print”, not “the weather in a city”. Each definition reproduces what is measured, over which day, at which minutes and at what resolution. Rules we have not confirmed are marked “to be confirmed”.')) +
    `<div id="defs"></div>` + panel('reg-table', 'rules', L('한눈에', 'At a glance'), `<div class="table-wrap"><table id="reg-tbl" class="stack"><thead></thead><tbody></tbody></table></div><p class="say" id="reg-note" style="margin-top:10px;font-size:var(--t-xs)"></p>`)],
  archive: [{ ko: '발행 기록', en: 'Archive' }, ph(L('발행 기록', 'Issuance archive'),
    L('발행마다 내용 전체(확률 · 기준선 · 보정 값 · 잠금 값)를 정규화한 JSON의 SHA-256 지문을 남깁니다. 발행값은 고치지 않습니다. 오류는 정정 공지를 따로 내고 원래 값과 지문은 그대로 둡니다.',
      'Each issuance — probabilities, baselines, calibration and lock values — is fingerprinted with SHA-256 over its normalized JSON. Issued values are never edited; errors get a separate correction notice.')) +
    panel('arc-list', 'archive', L('발행 목록', 'Issuances'), `<p class="say" id="ledger-note" style="font-size:var(--t-xs)"></p><div class="filters" style="margin-top:10px"><label for="def-sel">${L('정의', 'Definition')}</label><select id="def-sel"><option value="">—</option></select></div>
      <div class="table-wrap" style="margin-top:10px"><table id="arc" class="stack"><thead></thead><tbody></tbody></table></div>
      <div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn" id="prev" type="button">←</button><span class="say" id="pageinfo"></span><button class="btn" id="next" type="button">→</button></div>`, 'arc-sum') +
    panel('arc-corr', 'info', L('정정 공지', 'Correction notices'), `<div id="corr" class="say"></div>`)],
  plans: [{ ko: '요금제', en: 'Plans' }, ph(L('요금제', 'Plans'), L('정액 구독만 받습니다. 성적이나 결과에 연동한 요금은 없습니다. 결제는 아직 열지 않았습니다.', 'Flat subscriptions only. No fee is ever tied to skill or outcomes. Payments are not open yet.')) +
    panel('plans', 'plans', L('등급', 'Tiers'), `<div class="plans" id="plans"></div>`) +
    panel('plan-rules', 'info', L('구독 원칙', 'Subscription rules'), `<ul class="say" id="rules" style="padding-left:20px"></ul><div class="disc-box"><span lang="ko">${DISCLAIMER.ko}</span><span lang="en">${DISCLAIMER.en}</span></div>`)],
  kpi: [{ ko: '내부 지표', en: 'Internal metrics' }, ph(L('내부 지표', 'Internal metrics'), L('0단계 내부판 관리자 전용 화면입니다.', 'Phase 0 internal edition, admin only.')) +
    `<div class="tiles" id="k-tiles" style="margin-top:4px"></div>` +
    panel('kpi-grid', 'target', L('정의 × 리드타임', 'Definition × lead time'), `<div class="table-wrap"><table id="k-grid" class="stack"><thead></thead><tbody></tbody></table></div>`, 'k-sum') +
    panel('kpi-dd', 'target', L('기간 합계(도일 · 강수량 · 적설 · 지수)', 'Period totals'), `<div class="table-wrap"><table id="k-dd" class="stack"><thead></thead><tbody></tbody></table></div>`) +
    panel('kpi-notes', 'info', L('읽는 법', 'How to read'), `<ul class="say" id="k-notes" style="padding-left:20px"></ul>`)],
  terms: [{ ko: '이용약관', en: 'Terms' }, `
<div class="page-h"><h1>${L('이용약관(작성 중)', 'Terms of service (draft)')}</h1></div>
<section class="panel doc">
<p class="placeholder">${L('이 약관은 자리입니다. 운영 법인과 책임 한계 조항은 변호사 검토 뒤에 채웁니다.', 'This is a placeholder. The operating entity and the limitation clause will be filled in after legal review.')}</p>
<h2>${L('1. 운영자', '1. Operator')}</h2>
<p><span data-operator>${L('운영 법인 확정 전', 'Operator to be confirmed')}</span> · ${L(LABEL.ko, LABEL.en)}</p>
<h2>${L('2. 서비스의 성격', '2. Nature of the service')}</h2>
<ol>
<li>${L('이 서비스는 관측 정의별 날씨 확률과 그 채점 결과를 싣는 정보지입니다.', 'This service publishes weather probabilities by observation definition and how they scored.')}</li>
<li>${L('같은 등급의 이용자에게 같은 내용을 정해진 시각에 냅니다. 개인의 사정에 맞춘 답이나 1:1 상담은 하지 않습니다.', 'Users on the same plan receive the same content at the same scheduled time. We do not give answers tailored to individual circumstances or one-to-one consultations.')}</li>
<li>${L('주문을 받거나 대신 넣지 않고, 다른 서비스로 보내는 연결을 두지 않습니다.', 'We do not take or place orders, and we do not route you to other services.')}</li>
</ol>
<h2>${L('3. 발행값과 정정', '3. Issued values and corrections')}</h2>
<p>${L('발행한 값은 고치지 않습니다. 오류가 있으면 정정 공지를 따로 내고 원래 값과 지문을 그대로 둡니다.', 'Issued values are not edited. Errors are handled with a separate correction notice; original values and fingerprints are kept.')}</p>
<h2>${L('4. 이용자의 판단', '4. Your decisions')}</h2>
<p><span lang="ko">${DISCLAIMER.ko}</span><span lang="en">${DISCLAIMER.en}</span></p>
<h2>${L('5. 책임의 범위', '5. Scope of liability')}</h2>
<p class="placeholder">${L('작성 전 — 변호사와 정합니다.', 'Not yet written — to be set with counsel.')}</p>
<h2>${L('6. 요금과 해지', '6. Fees and cancellation')}</h2>
<p>${L('결제는 아직 열지 않았습니다. 열면: 정액만 받고, 무료 체험은 7일이며 유료로 넘어가기 전에 알립니다. 무료에서 유료로 바뀌거나 가격이 오르기 전에는 30일 안에 따로 동의를 받습니다. 가입한 경로로 해지할 수 있고, 해마다 갱신 안내를 보냅니다. 미리 체크된 동의는 없습니다.',
  'Payments are not open yet. When they open: flat fees only; a 7-day free trial with notice before it becomes paid; separate consent within 30 days before any free-to-paid change or price increase; cancel through the same channel you signed up with; a yearly renewal reminder; no pre-ticked consent.')}</p>
<h2>${L('7. 이용 범위', '7. Permitted use')}</h2>
<p>${L('개인 · 사내 이용만 허용합니다. 내용을 다시 배포하려면 따로 계약이 필요합니다.', 'Personal or internal use only. Redistribution requires a separate agreement.')}</p>
</section>`],
  privacy: [{ ko: '개인정보 처리', en: 'Privacy' }, `
<div class="page-h"><h1>${L('개인정보 처리(작성 중)', 'Privacy (draft)')}</h1></div>
<section class="panel doc">
<p class="placeholder">${L('이 문서는 자리입니다. 처리 주체는 운영 법인이 정해지면 채웁니다.', 'This is a placeholder. The controller will be named once the operating entity is decided.')}</p>
<h2>${L('처리 주체', 'Controller')}</h2>
<p><span data-operator>${L('운영 법인 확정 전', 'Operator to be confirmed')}</span></p>
<h2>${L('1차 판에서 다루는 것', 'What this version handles')}</h2>
<ul>
<li>${L('거주 국가: 이용자가 고른 나라 기호 하나를 이 기기의 쿠키(wf_res)에 둡니다. 서버에는 저장하지 않습니다.', 'Country of residence: the single country code you choose, kept in a cookie (wf_res) on this device. Not stored on the server.')}</li>
<li>${L('접속 국가: 요청마다 호스팅 회사가 붙여 주는 나라 기호(x-vercel-ip-country)로 지역판을 고릅니다. 저장하지 않습니다.', 'Network country: the country code the host adds to each request (x-vercel-ip-country) is used to choose the edition. Not stored.')}</li>
<li>${L('화면 설정: 언어 · 화면 밝기는 이 기기의 브라우저 저장소에 둡니다.', 'Display settings: language and theme are kept in this browser’s local storage.')}</li>
<li>${L('계정 · 결제 정보: 1차 판에는 없습니다.', 'Accounts and payment details: none in this version.')}</li>
</ul>
</section>`],
};

function build() {
  const out = {};
  for (const [k, [title, body]] of Object.entries(PAGES)) out[k + '.html'] = page(k, title, body);
  return out;
}

if (require.main === module) {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [f, html] of Object.entries(build())) fs.writeFileSync(path.join(OUT, f), html);
  console.log('pages:', Object.keys(PAGES).length);
}
module.exports = { build };
