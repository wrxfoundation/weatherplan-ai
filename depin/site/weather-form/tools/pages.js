'use strict';
// public/*.html 만들기 — node tools/pages.js
// 모든 화면이 같은 머리 · 거주국 확인 창 · 고정 면책 줄을 갖도록 한 틀에서 만든다(시험이 public/ 과 이 틀이 같은지 본다).
// 정적 파일은 모든 지역판에 똑같이 나가므로 예측시장 관련 낱말을 하나도 두지 않는다(그런 글은 미국판 응답에만 서버가 싣는다).
const fs = require('fs');
const path = require('path');
const { DISCLAIMER, LABEL } = require('../lib/copy');

const OUT = path.join(__dirname, '..', 'public');
const L = (ko, en) => `<span lang="ko">${ko}</span><span lang="en">${en}</span>`;

const NAV = [
  ['index', L('오늘의 확률지', 'Today')],
  ['scorecard', L('성적표', 'Scorecard')],
  ['registry', L('관측 정의', 'Definitions')],
  ['archive', L('발행 기록', 'Archive')],
  ['plans', L('요금제', 'Plans')],
];

const COUNTRIES = [['KR', '대한민국', 'Korea'], ['US', '미국', 'United States'], ['GB', '영국', 'United Kingdom'], ['DE', '독일', 'Germany'], ['FR', '프랑스', 'France'],
  ['NL', '네덜란드', 'Netherlands'], ['IE', '아일랜드', 'Ireland'], ['ES', '스페인', 'Spain'], ['IT', '이탈리아', 'Italy'], ['SE', '스웨덴', 'Sweden'], ['CH', '스위스', 'Switzerland'],
  ['NO', '노르웨이', 'Norway'], ['SG', '싱가포르', 'Singapore'], ['JP', '일본', 'Japan'], ['HK', '홍콩', 'Hong Kong'], ['TW', '대만', 'Taiwan'], ['AU', '호주', 'Australia'],
  ['CA', '캐나다', 'Canada'], ['ZZ', '그 밖의 나라', 'Other']];

function page(key, title, body) {
  const nav = NAV.map(([k, t]) => `<a href="${k === 'index' ? './' : k + '.html'}"${k === key ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  const opts = COUNTRIES.map(([c, ko, en]) => `<option value="${c}">${c} · ${ko} / ${en}</option>`).join('');
  return `<!doctype html>
<html lang="ko" data-lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="관측 정의별 날씨 구간 확률과 채점된 성적표 · Weather probabilities by observation definition, with a scored record">
<title>${title.ko} · 확률 예보</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Noto+Sans+KR:wght@400;500;700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/app.css">
<script>try{var t=localStorage.getItem('wf_theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;var l=localStorage.getItem('wf_lang');if(l==='en'||l==='ko'){document.documentElement.dataset.lang=l;document.documentElement.lang=l}}catch(e){}</script>
</head>
<body data-page="${key}">
<div id="bands"></div>
<header class="top">
  <div class="wrap">
    <a class="brand" href="./"><span class="logo-slot" aria-hidden="true"></span><span><span data-brand>${L('(이름 미정)', '(name TBD)')}</span><br><span class="tagline">${L(LABEL.ko, LABEL.en)}</span></span></a>
    <nav class="main" aria-label="${title.ko}">${nav}</nav>
    <div class="tools"><button type="button" id="lang-btn" aria-label="Language">${L('EN', '한국어')}</button><button type="button" id="theme-btn" aria-label="Theme">${L('화면', 'Theme')}</button></div>
  </div>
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
<dialog id="res-dialog" aria-labelledby="res-h">
  <form method="dialog">
    <h2 id="res-h">${L('거주 국가를 알려 주세요', 'Where do you live?')}</h2>
    <p class="note">${L('지역마다 볼 수 있는 내용이 다릅니다. 고른 나라는 이 기기의 쿠키(wf_res)에 나라 기호만 남습니다. 접속 위치와 신고 국가가 다르면 더 좁은 쪽 판을 보여 드립니다.',
      'What you can see depends on where you live. Your choice is kept only as a country code in a cookie (wf_res) on this device. If your network location and your answer differ, the narrower edition is shown.')}</p>
    <label for="res-sel" class="note">${L('거주 국가', 'Country of residence')}</label>
    <select id="res-sel" required><option value="">—</option>${opts}</select>
    <div class="row"><button class="btn" value="later" type="submit">${L('나중에', 'Later')}</button><button class="btn primary" value="save" type="submit" id="res-save">${L('저장', 'Save')}</button></div>
  </form>
</dialog>
<script src="assets/app.js" defer></script>
</body>
</html>
`;
}

const PAGES = {
  index: [{ ko: '오늘의 확률지', en: 'Today' }, `
<div class="kicker fx">Today</div>
<h1 class="fx" style="--d:.05s">${L('오늘의 확률지', 'Today’s probabilities')}</h1>
<p class="lead fx" style="--d:.1s">${L('관측 정의(지점 · 자료 · 반올림 · 하루 기준)마다 구간별 확률을 싣고, 그 지점 · 리드타임의 지난 성적을 옆에 붙입니다. 같은 등급의 모든 구독자에게 같은 내용을 정해진 시각에 냅니다.',
  'Probabilities for each range, per observation definition (station · source · rounding · day window), next to the past skill for that station and lead time. Every subscriber on the same plan sees the same content at the same scheduled time.')}</p>
<p class="note" id="cycle"></p>
<div class="home">
  <section aria-labelledby="cards-h"><h2 id="cards-h" class="sr">${L('확률 카드', 'Probability cards')}</h2><div id="cards" class="cards" aria-live="polite"></div><div id="home-notes"></div></section>
  <aside class="aside panel" id="aside" aria-labelledby="aside-h"><h2 id="aside-h">${L('이 지점의 성적', 'Skill at these stations')}</h2><div id="aside-body" class="note">…</div></aside>
</div>`],
  registry: [{ ko: '관측 정의', en: 'Definitions' }, `
<div class="kicker">Registry</div>
<h1>${L('관측 정의 레지스트리', 'Observation definition registry')}</h1>
<p class="lead">${L('확률이 맞히려는 것은 「도시 날씨」가 아니라 「그 자료가 찍을 숫자 하나」입니다. 같은 도시라도 지점 · 자료 · 반올림 · 하루 기준이 다르면 다른 정의로 따로 냅니다.',
  'What a probability targets is not “the weather in a city” but “the one number a given report will print”. The same city with a different station, source, rounding or day window is a separate definition.')}</p>
<div class="table-wrap" style="margin-top:20px"><table id="reg-table"><thead></thead><tbody></tbody></table></div>
<p class="note" id="reg-note"></p>`],
  scorecard: [{ ko: '성적표', en: 'Scorecard' }, `
<div class="kicker">Scorecard</div>
<h1>${L('공개 성적표', 'Public scorecard')}</h1>
<p class="lead">${L('낸 확률은 하나도 빼지 않고 채점합니다. 기준선보다 못한 칸도 그대로 보입니다. 「구간을 맞혔다」 대신 「얼마나 빗나갔나」를 씁니다.',
  'Every probability we issue is scored, none left out. Cells that do worse than the baseline stay visible. We report how far off we were, not whether a range was “hit”.')}</p>
<div class="filters">
  <label for="season">${L('계절', 'Season')}</label><select id="season"></select>
  <button type="button" class="btn" id="print-btn">${L('인쇄용 판', 'Print version')}</button>
</div>
<div class="totals" id="totals"></div>
<div class="table-wrap" style="margin-top:14px"><table class="score-grid" id="grid"><thead></thead><tbody></tbody></table></div>
<p class="note" id="legend"></p>
<section id="detail" class="detail panel" style="margin-top:18px" aria-live="polite"></section>
<h2>${L('나중에 채운 행', 'Backfilled rows')}</h2>
<p class="note">${L('관측값이 늦게 나와 나중에 채점한 행입니다. 성적에는 들어가고, 여기 따로 표시합니다.', 'Rows scored later because the observation arrived late. They are included in the scores and listed here separately.')}</p>
<div class="table-wrap"><table id="bf"><thead></thead><tbody></tbody></table></div>
<h2>${L('채점 방법', 'How scoring works')}</h2>
<div class="panel note" style="margin-top:0">
  <p>${L('Brier = 구간 하나를 「일어남/아님」으로 보고 (낸 확률 − 결과)²의 평균. 작을수록 좋습니다.', 'Brier = mean of (issued probability − outcome)², treating each range as happened / did not happen. Lower is better.')}</p>
  <p>${L('BSS = 1 − Brier ÷ 기준선 Brier. 0보다 크면 기준선보다 낫고, 작으면 못합니다.', 'BSS = 1 − Brier ÷ baseline Brier. Above 0 is better than the baseline; below 0 is worse.')}</p>
  <p>${L('RPS = 누적 확률로 본 분포 전체의 점수(구간이 차례로 이어질 때만). 평균 절대 오차 = 분포 중앙값과 관측값의 차이.', 'RPS = score of the whole distribution using cumulative probabilities (only when ranges are contiguous). Mean absolute error = gap between the distribution median and the observation.')}</p>
  <p>${L('표본이 30 미만이면 「표본 적음」을 붙입니다. 한 칸의 BSS가 4주 연속 0 미만이면 그 칸의 발행을 멈추고 이유를 적습니다.', 'Cells with fewer than 30 samples are marked “few samples”. If a cell’s BSS stays below 0 for 4 weeks in a row, issuing for that cell is paused and the reason is shown.')}</p>
</div>`],
  archive: [{ ko: '발행 기록', en: 'Archive' }, `
<div class="kicker">Archive</div>
<h1>${L('발행 기록', 'Issuance archive')}</h1>
<p class="lead">${L('발행마다 내용 전체를 정규화한 JSON의 SHA-256 지문을 남깁니다. 발행값은 고치지 않습니다. 오류가 있으면 정정 공지를 따로 내고, 원래 값과 지문은 그대로 둡니다.',
  'Each issuance is fingerprinted with SHA-256 over its normalized JSON. Issued values are never edited. Errors get a separate correction notice; the original values and fingerprint stay as they were.')}</p>
<p class="note" id="ledger-note"></p>
<div class="filters"><label for="def-sel">${L('정의', 'Definition')}</label><select id="def-sel"><option value="">—</option></select></div>
<div class="table-wrap"><table id="arc"><thead></thead><tbody></tbody></table></div>
<div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn" id="prev" type="button">←</button><span class="note" id="pageinfo"></span><button class="btn" id="next" type="button">→</button></div>
<h2>${L('정정 공지', 'Correction notices')}</h2>
<div id="corr" class="note"></div>`],
  plans: [{ ko: '요금제', en: 'Plans' }, `
<div class="kicker">Plans</div>
<h1>${L('요금제', 'Plans')}</h1>
<p class="lead">${L('정액 구독만 받습니다. 성적이나 결과에 연동한 요금은 없습니다. 결제는 아직 열지 않았습니다.', 'Flat subscriptions only. No fee is ever tied to skill or outcomes. Payments are not open yet.')}</p>
<div class="plans" id="plans"></div>
<h2>${L('구독 원칙', 'Subscription rules')}</h2>
<ul class="panel note" id="rules" style="padding-left:34px;margin-top:0"></ul>
<div class="disc-box"><span lang="ko">${DISCLAIMER.ko}</span><span lang="en">${DISCLAIMER.en}</span></div>`],
  terms: [{ ko: '이용약관', en: 'Terms' }, `
<div class="doc">
<div class="kicker">Terms</div>
<h1>${L('이용약관(작성 중)', 'Terms of service (draft)')}</h1>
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
</div>`],
  privacy: [{ ko: '개인정보 처리', en: 'Privacy' }, `
<div class="doc">
<div class="kicker">Privacy</div>
<h1>${L('개인정보 처리(작성 중)', 'Privacy (draft)')}</h1>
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
</div>`],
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
