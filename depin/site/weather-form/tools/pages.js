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
  ['gas', 'energy', L('15일 전망', '15-day outlook')],
  ['guide', 'guide', L('활용 가이드', 'How to use')],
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
  const nav = NAV.map(([k, i, t]) => `<a href="${k === 'index' ? './' : k + '.html'}"${k === key ? ' aria-current="page"' : ''}><span class="nic">${ico('n-' + i)}</span>${t}</a>`).join('');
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
    <a class="brand" href="./"><span style="min-width:0"><span class="title" data-brand>${L('날씨예측 에이전트', 'Weather Forecast Agent')}</span><br><span class="tagline">${L('도시별 날씨 확률 정보', 'Weather probabilities by city')}</span></span></a>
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

// 활용 가이드 그림: 실제 화면을 찍은 것(밝은 · 어두운). 시뮬레이션 자료
const gfig = (n, w, h, ko, en) => `<figure class="gfig"><img class="tl-l" src="assets/img/guide/${n}-light.webp" alt="" width="${w}" height="${h}" style="max-width:min(100%,${w}px)" loading="lazy" decoding="async"><img class="tl-d" src="assets/img/guide/${n}-dark.webp" alt="" width="${w}" height="${h}" style="max-width:min(100%,${w}px)" loading="lazy" decoding="async"><figcaption>${L(ko, en)}</figcaption></figure>`;
const ph = (h1, say) => `<div class="page-h"><h1>${h1}</h1>${say ? `<p class="say">${say}</p>` : ''}</div>`;

const PAGES = {
  index: [{ ko: '오늘', en: 'Today' }, `<section class="hero2 full" aria-labelledby="hero-h">
      <div class="h2-bg" aria-hidden="true"><img class="tl-l" src="assets/img/hero-bg-light.webp" alt="" width="1344" height="576" decoding="async" fetchpriority="high"><img class="tl-d" src="assets/img/hero-bg-dark.webp" alt="" width="1344" height="576" decoding="async"></div>
      <div class="h2-txt">
        <p class="kicker">${L('확률 예보 · 정보 제공 전용', 'Probability forecasts · information only')}</p>
        <h1 id="hero-h">${L('<em>판정 기준</em>으로 보는<br>날씨 확률', 'Weather probabilities<br><em>by the reporting rule</em>')}</h1>
        <p class="say">${L('판정 자료가 찍을 숫자 하나를 기준으로 낸 구간별 확률입니다. 카드를 누르면 확률 흐름 · 구간 확률 계산 · 판정 규칙 · 지난 성적이 나옵니다.',
          'Range probabilities for the one number each reporting source will print. Open a card for the probability flow, a range calculator, the reporting rules and past skill.')}</p>
        <div class="h2-cta"><a class="btn primary lg" href="#browse">${L('확률표 둘러보기', 'Browse probability sheets')}${ico('arrow')}</a><a class="btn ghost lg" href="scorecard.html">${L('공개 성적표', 'Public scorecard')}${ico('arrow')}</a></div>
      </div>
      <div class="h2-side"><div class="h2-float" id="feat" aria-live="polite"></div></div>
    </section>
    <div class="statband" id="statband"></div>
    <section class="howto" aria-labelledby="howto-h"><h2 id="howto-h" class="h-sm">${ico('book')}${L('처음이라면 — 이렇게 써 보세요', 'First time? Try this')}</h2>
      <ol><li><b>${L('갈래 · 도시 고르기', 'Choose a type and city')}</b><span>${L('카드의 큰 숫자 = 가장 확률이 높은 구간', 'Big number on a card = the most likely range')}</span></li>
        <li><b>${L('구간 확률 보기 · 계산', 'Read or compute a range')}</b><span>${L('원하는 구간은 「구간 확률 계산」에서 직접', 'Type your own range in the calculator')}</span></li>
        <li><b>${L('판정 규칙 · 성적 확인', 'Check rules and skill')}</b><span>${L('쓰려는 기준과 같은 정의인지 · BSS', 'Same definition as your rule? · BSS')}</span></li></ol>
      <a class="btn ghost" href="guide.html">${L('활용 가이드 전체 보기', 'Read the full guide')}${ico('arrow')}</a></section>
    <section class="cats" aria-labelledby="cats-h"><div class="strip-h"><h2 id="cats-h" class="h-sm">${ico('grid')}${L('갈래로 보기', 'Browse by type')}</h2>
      <div class="seg pill sm" role="group" id="cat-tabs"><button type="button" data-g="" aria-pressed="true">${L('전체', 'All')}</button><button type="button" data-g="daily" aria-pressed="false">${L('하루 확률', 'Daily')}</button><button type="button" data-g="period" aria-pressed="false">${L('기간 누적', 'Period totals')}</button></div></div>
      <div class="catgrid" id="catgrid"></div></section>` +
    `<section class="movers" id="movers-wrap" aria-labelledby="mv-h" hidden><div class="strip-h"><h2 id="mv-h" class="h-sm">${ico('score')}${L('크게 바뀐 확률표', 'Biggest changes')}</h2><span class="say" style="margin:0;font-size:var(--t-xs)">${L('지난 발행 대비 · 정보 그대로', 'Since the previous issue · information only')}</span></div><div class="mv-list" id="movers"></div></section>` +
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
      <div class="tgrid"><a class="tcard fx" href="scorecard.html"><span class="tc-m"><img src="assets/img/tools/scorecard.webp" alt="" width="1200" height="896" loading="lazy" decoding="async"></span><span class="tc-f"><span class="tc-t">${ico('score')}${L('공개 성적표', 'Public scorecard')}<small>${L('낸 확률을 하나도 빼지 않고 채점합니다', 'Every issued probability, scored')}</small></span><span class="cc-a">${ico('arrow')}</span></span></a><a class="tcard fx" href="registry.html"><span class="tc-m"><img src="assets/img/tools/registry.webp" alt="" width="1200" height="896" loading="lazy" decoding="async"></span><span class="tc-f"><span class="tc-t">${ico('rules')}${L('관측 정의', 'Observation definitions')}<small>${L('판정 자료가 숫자를 찍는 규칙과 근거', 'How each source prints its number, with evidence')}</small></span><span class="cc-a">${ico('arrow')}</span></span></a><a class="tcard fx" href="archive.html"><span class="tc-m"><img src="assets/img/tools/archive.webp" alt="" width="1200" height="896" loading="lazy" decoding="async"></span><span class="tc-f"><span class="tc-t">${ico('archive')}${L('발행 기록', 'Issue log')}<small>${L('발행마다 지문(SHA-256)으로 고정', 'Each issue fixed by a SHA-256 fingerprint')}</small></span><span class="cc-a">${ico('arrow')}</span></span></a><a class="tcard fx" href="plans.html"><span class="tc-m"><img src="assets/img/tools/plans.webp" alt="" width="1200" height="896" loading="lazy" decoding="async"></span><span class="tc-f"><span class="tc-t">${ico('plans')}${L('요금제', 'Plans')}<small>${L('무료부터 팀 · 기업까지(안)', 'From free to team (draft)')}</small></span><span class="cc-a">${ico('arrow')}</span></span></a></div></section>`],
  deal: [{ ko: '확률표', en: 'Probability sheet' }, `<section class="dband"><span class="dband-map" aria-hidden="true"></span><p class="crumb"><a href="./">← ${L('오늘의 확률지', 'Today’s probabilities')}</a></p>
    <div id="deal-head"></div></section>` +
    panel('d-flow', 'score', L('확률 흐름', 'Probability flow'), `<div class="chart" id="flow"></div><p class="say" id="flow-note" style="font-size:var(--t-xs)"></p>`, 'flow-sum') +
    panel('d-bins', 'rules', L('구간별 확률', 'Probability by range'), `<div id="bins"></div>`, 'bins-sum') +
    panel('d-calc', 'target', L('구간 확률 계산', 'Range calculator'), `<div id="calc"></div>`) +
    `<div id="d-daily-wrap"></div><div id="d-compare-wrap"></div>` +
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
      <div class="filters" style="margin-top:8px"><button type="button" class="btn" id="csv-btn">${ico('archive')}${L('이 쪽 CSV 내려받기', 'Download this page as CSV')}</button></div>
      <div class="table-wrap" style="margin-top:10px"><table id="arc" class="stack"><thead></thead><tbody></tbody></table></div>
      <div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn" id="prev" type="button">←</button><span class="say" id="pageinfo"></span><button class="btn" id="next" type="button">→</button></div>`, 'arc-sum') +
    panel('arc-ledger', 'target', L('하루 묶음 지문(머클 루트)', 'Daily bundle root (Merkle)'), `<p class="say" id="ledger-rule" style="font-size:var(--t-xs)"></p><div class="table-wrap"><table id="ledger-t" class="stack"><thead></thead><tbody></tbody></table></div>`) +
    panel('arc-corr', 'info', L('정정 공지', 'Correction notices'), `<div id="corr" class="say"></div>`)],
  plans: [{ ko: '요금제', en: 'Plans' }, ph(L('요금제', 'Plans'), L('정액 구독만 받습니다. 성적이나 결과에 연동한 요금은 없습니다. 결제는 아직 열지 않았습니다.', 'Flat subscriptions only. No fee is ever tied to skill or outcomes. Payments are not open yet.')) +
    panel('plans', 'plans', L('등급', 'Tiers'), `<div class="plans" id="plans"></div>`) +
    panel('plan-rules', 'info', L('구독 원칙', 'Subscription rules'), `<ul class="say" id="rules" style="padding-left:20px"></ul><div class="disc-box"><span lang="ko">${DISCLAIMER.ko}</span><span lang="en">${DISCLAIMER.en}</span></div>`)],
  kpi: [{ ko: '내부 지표', en: 'Internal metrics' }, ph(L('내부 지표', 'Internal metrics'), L('0단계 내부판 관리자 전용 화면입니다.', 'Phase 0 internal edition, admin only.')) +
    `<div class="tiles" id="k-tiles" style="margin-top:4px"></div>` +
    panel('kpi-grid', 'target', L('정의 × 리드타임', 'Definition × lead time'), `<div class="table-wrap"><table id="k-grid" class="stack"><thead></thead><tbody></tbody></table></div>`, 'k-sum') +
    panel('kpi-dd', 'target', L('기간 합계(도일 · 강수량 · 적설 · 지수)', 'Period totals'), `<div class="table-wrap"><table id="k-dd" class="stack"><thead></thead><tbody></tbody></table></div>`) +
    panel('kpi-cycle', 'clock', L('발행 시각별 — 기온 · 오늘과 내일', 'By issue time — temperature, today and tomorrow'), `<div class="table-wrap"><table id="k-cycle" class="stack"><thead></thead><tbody></tbody></table></div><p class="say" id="k-cycle-say" style="font-size:var(--t-xs)"></p>`) +
    panel('kpi-notes', 'info', L('읽는 법', 'How to read'), `<ul class="say" id="k-notes" style="padding-left:20px"></ul>`)],
  gas: [{ ko: '15일 전망', en: '15-day outlook' }, `<section class="dband"><span class="dband-map" aria-hidden="true"></span><p class="crumb"><a href="./">← ${L('오늘의 확률지', 'Today’s probabilities')}</a></p><div class="gsel" id="gas-sel"></div><div id="gas-head"></div></section>
    <div class="statband" id="gas-tiles"></div>` +
    panel('g-days', 'score', L('날짜별 — 예보 · 평년 · 지난 발행', 'By day — forecast, normal, previous issue'), `<div class="gchart" id="gas-chart"></div><div class="glabels" id="gas-labels"></div><p class="dlegend" id="gas-legend"></p>
      <div class="table-wrap" style="margin-top:10px"><table id="gas-days" class="gt"><thead></thead><tbody></tbody></table></div>`, 'g-days-sum') +
    panel('g-runs', 'clock', L('발행마다 변화', 'Change by issue'), `<div class="table-wrap"><table id="gas-runs" class="gt"><thead></thead><tbody></tbody></table></div><p class="say" id="gas-runs-say" style="font-size:var(--t-xs)"></p>`) +
    panel('g-bins', 'rules', L('15일 합계 — 구간별 확률', '15-day total — probability by range'), `<div id="gas-bins"></div>`) +
    panel('g-notes', 'info', L('읽는 법', 'How to read'), `<ul class="say" id="gas-notes" style="padding-left:20px"></ul>`)],
  guide: [{ ko: '활용 가이드', en: 'How to use' }, `<div class="page-h ghead"><p class="kicker">${L('활용 가이드 · 예시 화면은 시뮬레이션 자료', 'How to use · example screens use simulated data')}</p>
    <h1>${L('<em>3분</em>이면 읽는 법을 익힙니다', 'Learn to read it in <em>3 minutes</em>')}</h1>
    <p class="say">${L('이 서비스는 「판정 자료가 찍을 숫자 하나」에 대해 구간별 확률을 냅니다. 아래 예시를 따라 하면 카드 고르기부터 구간 확률 계산 · 판정 규칙 확인 · 성적 확인까지 한 번에 익힐 수 있습니다. 판단과 그 결과는 이용자 본인의 몫입니다.',
      'We publish range probabilities for the one number a reporting source will print. Follow the examples below to go from picking a card to computing a range, checking the reporting rules and checking past skill. Decisions and their outcomes are your own.')}</p>
    <nav class="gtoc" aria-label="${'목차'}"><a href="#g-idea">${L('먼저 알아 둘 것', 'The one idea')}</a><a href="#g-ex1">${L('예시 1 · 내일 최고기온', 'Example 1 · tomorrow’s high')}</a><a href="#g-ex2">${L('예시 2 · 이번 달 지수', 'Example 2 · this month’s index')}</a><a href="#g-ex3">${L('예시 3 · 비(하루)', 'Example 3 · daily rain')}</a><a href="#g-trust">${L('믿을 만한지 보기', 'Is it any good?')}</a><a href="#g-words">${L('낱말 풀이', 'Glossary')}</a><a href="#g-not">${L('하지 않는 것', 'What we don’t do')}</a></nav></div>

  <section class="gsec" id="g-idea"><h2>${ico('info')}${L('먼저 알아 둘 것 — 숫자는 「누가 · 어떻게 재느냐」로 정해진다', 'The one idea — the number depends on who measures it, and how')}</h2>
    <div class="gidea">
      <div><b>${L('같은 날 · 같은 도시', 'Same day, same city')}</b><span>${L('뉴욕의 하루 최고기온도 센트럴파크 기후보고 · 라과디아 정시 관측 · 격자 분석이 서로 다른 숫자를 찍습니다.', 'New York’s daily high differs between the Central Park climate report, LaGuardia hourly reports and a grid analysis.')}</span></div>
      <div><b>${L('규칙이 숫자를 바꾼다', 'Rules change the number')}</b><span>${L('하루를 몇 시부터 몇 시로 보는지, 몇 분마다 재는지, 소수점을 어떻게 자르는지에 따라 1~2도가 달라집니다.', 'Which hours count as “the day”, how often it is read and how decimals are rounded can move it by 1–2 degrees.')}</span></div>
      <div><b>${L('그래서 확률표는 정의 하나에 묶인다', 'So each sheet is tied to one definition')}</b><span>${L('모든 확률표는 「관측 정의」 하나(지점 · 보고서 · 하루 기준 · 해상도)를 기준으로 냅니다. 쓰려는 기준과 같은 정의인지 먼저 보세요.', 'Every sheet is issued against one observation definition (station, report, day window, resolution). Check it matches the rule you care about.')}</span></div>
    </div></section>

  <section class="gsec" id="g-ex1"><h2>${ico('tup')}${L('예시 1 — 「내일 뉴욕 최고기온이 몇 도일까」 (센트럴파크 기후보고 기준)', 'Example 1 — “What will New York’s high be tomorrow?” (Central Park climate report)')}</h2>
    <div class="gstep"><div class="gtxt"><span class="gnum">1</span><h3>${L('카드 고르기', 'Choose the card')}</h3>
      <p>${L('「오늘」 장에서 「최고기온」 갈래를 누르고 뉴욕 KNYC 카드를 찾습니다. 큰 숫자는 <b>가장 확률이 높은 구간</b>과 그 확률, 막대는 구간별 확률 모양입니다.', 'On Today, choose “Daily high” and find the New York KNYC card. The big number is <b>the most likely range</b> and its probability; the bars show the shape across ranges.')}</p>
      <p class="gtip">${L('카드 머리의 ✓ · ! · ✕ 는 그 칸의 지난 성적(기준선보다 나음 · 지켜봄 · 못함)입니다.', 'The ✓ · ! · ✕ on the card is that cell’s past skill (better than baseline · watch · worse).')}</p></div>
      ${gfig('card', 362, 286, '카드 하나 — 가장 높은 구간 · 구간별 막대 · 중앙값과 80% 범위', 'One card — top range, bars by range, median and 80% range')}</div>
    <div class="gstep"><div class="gtxt"><span class="gnum">2</span><h3>${L('확률표 머리 읽기', 'Read the sheet header')}</h3>
      <p>${L('카드를 누르면 확률표가 열립니다. <b>중앙값</b>(절반은 이보다 낮고 절반은 높을 숫자)과 <b>80% 범위</b>(10번 중 8번은 이 안), 그리고 <b>지난 발행보다 얼마나 바뀌었는지</b>를 먼저 봅니다.', 'Opening a card shows the sheet. Start with the <b>median</b> (half below, half above), the <b>80% range</b> (8 times in 10 inside) and <b>how much it moved since the last issue</b>.')}</p></div>
      ${gfig('head', 740, 249, '확률표 머리 — 중앙값 · 80% 범위 · 지난 발행 대비 변화 · 성적', 'Sheet header — median, 80% range, change since last issue, skill')}</div>
    <div class="gstep"><div class="gtxt"><span class="gnum">3</span><h3>${L('구간별 확률 보기', 'See each range')}</h3>
      <p>${L('구간마다 확률(%)과 지난 발행 대비 변화(%p)가 나옵니다. 확률을 모두 더하면 100%입니다.', 'Each range shows its probability (%) and the change since the last issue (%p). They add up to 100%.')}</p></div>
      ${gfig('bins', 740, 501, '구간별 확률 — 오른쪽 ▲▼ 는 지난 발행 대비 %p', 'Probability by range — ▲▼ is the change in %p')}</div>
    <div class="gstep"><div class="gtxt"><span class="gnum">4</span><h3>${L('원하는 구간을 직접 계산', 'Compute your own range')}</h3>
      <p>${L('보고 싶은 구간이 표와 다르면 「구간 확률 계산」에서 짝수 시작 · 홀수 시작으로 바꾸거나 직접 넣습니다. 예: 「40°F 이상」, 「38~41°F」. 발행 때 고정한 누적 확률로 계산하므로 다시 물어도 같은 답이 나옵니다.', 'If your range differs from the table, switch even/odd starts or type your own in the range calculator — e.g. “40°F or higher”, “38–41°F”. It uses the cumulative probabilities fixed at issue time, so the answer never changes.')}</p></div>
      ${gfig('calc', 740, 560, '구간 확률 계산 — 짝수 · 홀수 시작, 직접 넣기', 'Range calculator — even/odd starts or your own')}</div>
    <div class="gstep"><div class="gtxt"><span class="gnum">5</span><h3>${L('판정 규칙 확인(가장 중요)', 'Check the reporting rules (most important)')}</h3>
      <p>${L('지점 · 하루 기준(지방표준시) · 해상도 · 확정 시점 · 사후 수정 반영 여부가 쓰려는 기준과 같은지 확인합니다. 규칙마다 근거가 「원문 확인 · 일부 · 확인 필요」로 붙어 있습니다.', 'Check station, day window (local standard time), resolution, when it is final and whether later corrections count. Each rule carries its evidence status: opened, snippet or unverified.')}</p>
      <p class="gtip">${L('미국 여름시간에도 기후보고의 하루는 지방표준시(오전 1시~다음 날 오전 1시)입니다.', 'During US daylight time a climate-report day still runs on local standard time (1am to 1am).')}</p></div>
      ${gfig('rules', 740, 713, '판정 규칙 — 규칙과 근거 표시', 'Reporting rules — each rule with its evidence status')}</div>
    <div class="gstep"><div class="gtxt"><span class="gnum">6</span><h3>${L('같은 날 다른 판정 자료와 비교', 'Compare other sources for the same day')}</h3>
      <p>${L('같은 도시 · 같은 날의 다른 정의(정시 관측 · 격자 분석)가 있으면 중앙값과 범위를 나란히 보여 줍니다. 기준이 다르면 숫자가 어떻게 갈리는지 바로 보입니다.', 'Other definitions for the same city and day (hourly reports, grid analysis) appear side by side, so you can see how the number splits by rule.')}</p></div>
      ${gfig('cmp', 740, 363, '같은 날, 다른 판정 자료 — 점 = 중앙값, 선 = 10~90%', 'Same day, other sources — dot = median, line = 10–90%')}</div>
    <div class="gstep"><div class="gtxt"><span class="gnum">7</span><h3>${L('확률 흐름 — 날이 가까워지면', 'Probability flow — as the day nears')}</h3>
      <p>${L('발행마다의 중앙값과 10~90% 범위입니다. 대상일이 가까워질수록 범위가 좁아지고, 크게 꺾이면 예보가 바뀐 것입니다.', 'Median and 10–90% range for each issue. The band narrows as the day nears; a sharp turn means the forecast changed.')}</p></div>
      ${gfig('flow', 740, 346, '확률 흐름 — 발행마다 중앙값과 범위', 'Probability flow — median and band per issue')}</div>
  </section>

  <section class="gsec" id="g-ex2"><h2>${ico('flame')}${L('예시 2 — 「이번 달 가스 소비 가중 난방 도일」 (기간 누적)', 'Example 2 — “This month’s gas-weighted heating degree days” (period total)')}</h2>
    <div class="gstep"><div class="gtxt"><span class="gnum">1</span><h3>${L('끝난 날은 고정, 남은 날만 예보', 'Finished days fixed, only the rest forecast')}</h3>
      <p>${L('기간 합계(도일 · 강수량 · 적설)는 <b>이미 끝난 날을 관측값으로 고정</b>하고 남은 날만 예보해 더합니다(관측 잠금). 「관측 n일 · 남은 m일」을 보면 얼마나 정해졌는지 알 수 있습니다.', 'Period totals (degree days, precipitation, snow) <b>fix finished days to observations</b> and forecast only the remaining days (observation lock). “observed n · remaining m” tells you how much is settled.')}</p>
      <p class="gtip">${L('날씨 지표 그대로 냅니다 — 정산지수 · 계약 가치로 바꾸지 않습니다. 6개 도시 가중치는 예시입니다.', 'Weather figures only — never converted to a settlement index or contract value. The six-city weights are examples.')}</p></div>
      ${gfig('dd', 740, 251, '기간 합계 — 중앙값 · 80% 범위 · 관측 n일 · 남은 m일', 'Period total — median, 80% range, observed and remaining days')}</div>
    <div class="gstep"><div class="gtxt"><span class="gnum">2</span><h3>${L('앞으로 15일 — 날짜별로 보기', 'The next 15 days — day by day')}</h3>
      <p>${L('「15일 전망」은 오늘부터 15일 합계를 <b>날짜별 예보 · 평년 · 지난 발행</b>으로 나눠 보여 줍니다. 막대가 검은 선(평년)보다 높으면 그날 지표가 평년보다 큽니다. 동그라미(지난 발행)와 막대가 벌어진 날이 예보가 바뀐 날입니다.', 'The 15-day outlook splits the next 15 days into <b>daily forecast, normal and the previous issue</b>. A bar above the black line (normal) means a larger figure than normal that day; a gap between the circle (previous issue) and the bar is where the forecast changed.')}</p>
      <p>${L('위쪽 탭에서 <b>에너지</b>(가스 · 전력 가중 도일) · <b>동아시아</b>(도쿄 · 상하이 · 베이징 난방 도일) · <b>농산물 산지</b>(생육 도일 · 강수량)를 고릅니다. 에너지는 하루 네 번, 나머지는 하루 한 번 새로 냅니다.', 'Use the tabs for <b>Energy</b> (gas- and power-weighted degree days), <b>East Asia</b> (Tokyo, Shanghai, Beijing heating degree days) and <b>Crop regions</b> (growing degree days, precipitation). Energy is issued four times a day, the others once a day.')}</p>
      <p><a class="btn ghost" href="gas.html">${L('15일 전망 열기', 'Open the 15-day outlook')}${ico('arrow')}</a></p></div>
      ${gfig('outlook', 740, 331, '15일 전망 — 날짜별 예보(막대) · 평년(선) · 지난 발행(동그라미)', '15-day outlook — daily forecast (bars), normal (line), previous issue (circles)')}</div>
  </section>

  <section class="gsec" id="g-ex3"><h2>${ico('drop')}${L('예시 3 — 「내일 뉴욕에 비가 올까」 (측정 가능한 비)', 'Example 3 — “Will it rain in New York tomorrow?” (measurable rain)')}</h2>
    <div class="gstep"><div class="gtxt"><span class="gnum">1</span><h3>${L('「비」의 기준부터', 'Start with what counts as rain')}</h3>
      <p>${L('기후보고 기준으로 <b>0.01 in 이상</b>만 「비」입니다. 미량(T)은 0으로 셉니다. 확률은 이 기준으로 바꿔서 냅니다.', 'Per the climate report only <b>0.01 in or more</b> counts. Trace (T) counts as 0, and the probability is converted to that rule.')}</p></div>
      ${gfig('rain', 740, 251, '비(하루) — 측정 가능한 비가 올 확률 · 미량은 0', 'Daily rain — chance of measurable rain, trace counts as 0')}</div>
  </section>

  <section class="gsec" id="g-trust"><h2>${ico('score')}${L('믿을 만한지 보기 — 공개 성적표', 'Is it any good? — the public scorecard')}</h2>
    <div class="gstep"><div class="gtxt">
      <p>${L('<b>BSS</b>가 0보다 크면 기후 평년 빈도보다 나았다는 뜻입니다. 「원본 대비」는 판정 규칙을 반영하지 않은 같은 예보보다 나았는지입니다. 표본이 적은 칸은 「!」로 표시합니다.', '<b>BSS</b> above 0 means better than climatological frequency. “vs raw” compares with the same forecast without the reporting-rule transform. Cells with few samples carry “!”.')}</p>
      <p>${L('낸 확률은 하나도 빼지 않고 채점하고, 발행마다 SHA-256 지문을 남겨 나중에 바꾸지 않았음을 누구나 다시 계산해 볼 수 있습니다(「발행 기록」).', 'Every issued probability is scored, and each issue carries a SHA-256 fingerprint anyone can recompute (Issue log).')}</p>
      <p><a class="btn ghost" href="scorecard.html">${L('공개 성적표 보기', 'Open the scorecard')}${ico('arrow')}</a></p></div>
      ${gfig('score', 740, 189, '성적표 머리 — 기준선보다 나은 칸 · 원본 대비 · 채점 수', 'Scorecard header — cells beating baseline, vs raw, scored count')}</div>
  </section>

  <section class="gsec" id="g-words"><h2>${ico('book')}${L('낱말 풀이', 'Glossary')}</h2>
    <dl class="gdl">
      <dt>${L('판정 자료', 'Reporting source')}</dt><dd>${L('결과 숫자를 찍는 공식 보고서(예: 기후보고 · 정시 관측).', 'The official report that prints the number (e.g. climate report, hourly reports).')}</dd>
      <dt>${L('관측 정의', 'Observation definition')}</dt><dd>${L('지점 · 보고서 · 하루 기준 · 해상도 · 확정 · 사후 수정 규칙의 묶음. 확률표 하나 = 정의 하나.', 'Station, report, day window, resolution, finality and correction rules. One sheet = one definition.')}</dd>
      <dt>${L('구간 확률 · 누적 확률', 'Range · cumulative probability')}</dt><dd>${L('구간 안에 들 확률 / 어떤 값 이하일 확률. 누적 확률로 어떤 구간이든 계산합니다.', 'Chance of landing in a range / at or below a value. Any range is computed from the cumulative one.')}</dd>
      <dt>${L('중앙값 · 80% 범위', 'Median · 80% range')}</dt><dd>${L('절반이 아래 · 절반이 위인 값 / 10번 중 8번 들어갈 범위(10~90%).', 'Half below, half above / where it lands 8 times in 10 (10–90%).')}</dd>
      <dt>${L('리드타임', 'Lead time')}</dt><dd>${L('발행부터 대상일까지 남은 날 수. 길수록 범위가 넓습니다.', 'Days from issue to the target day. Longer lead, wider range.')}</dd>
      <dt>${L('관측 잠금', 'Observation lock')}</dt><dd>${L('이미 관측된 부분은 고정하고 남은 부분만 예보하는 것.', 'Fixing what has already been observed and forecasting only the rest.')}</dd>
      <dt>${L('기준선', 'Baseline')}</dt><dd>${L('비교 대상 둘 — 기후 평년 빈도, 판정 규칙을 반영하지 않은 원본.', 'Two references — climatological frequency, and the raw forecast without the reporting-rule transform.')}</dd>
      <dt>BSS · Brier</dt><dd>${L('확률 예보 채점 점수. Brier 는 작을수록, BSS 는 클수록 좋습니다(0 = 기준선과 같음).', 'Scores for probability forecasts. Lower Brier, higher BSS is better (0 = same as baseline).')}</dd>
      <dt>${L('발행 지문', 'Issue fingerprint')}</dt><dd>${L('발행 내용의 SHA-256. 한 글자만 바뀌어도 달라집니다.', 'SHA-256 of the issue. Any change alters it.')}</dd>
    </dl></section>

  <section class="gsec gnot" id="g-not"><h2>${ico('lock')}${L('이 서비스가 하지 않는 것', 'What this service does not do')}</h2>
    <ul><li>${L('어떤 거래도 권하지 않고, 방향을 제시하지 않습니다.', 'It does not urge any trade or suggest a direction.')}</li>
      <li>${L('주문 · 연결 기능이 없습니다. 다른 서비스로 보내는 링크도 없습니다.', 'There is no order or linking feature, and no links out to other services.')}</li>
      <li>${L('결과를 약속하지 않습니다. 지난 성적은 앞으로를 보장하지 않습니다.', 'It makes no promise about outcomes; past skill says nothing certain about the future.')}</li>
      <li>${L('공식 기상 발표를 대신하지 않습니다.', 'It does not replace official weather announcements.')}</li></ul></section>`],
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
