/* 화면 스크립트(디자인 기준: 계기판형). 자료 걸름(요금제 · 지역판)은 모두 서버가 한다 — 이 파일은 받은 것만 그린다.
   그림은 d3. 판정(✓ ! ✕)은 서버의 lib/signals.js 한 곳에서 오고, 여기서는 기호 · 글자 · 색을 함께 붙이기만 한다.
   이 파일의 글에도 빌드 관문(금지어 · 외부 링크 · 확률 표기 형식)이 그대로 걸린다. */
(function () {
  'use strict';
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 저장소가 막혀도 화면은 돈다 */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* 무시 */ } },
  };
  // 관심 확률표(이 기기에만 · 정의 아이디 목록). 서버로 보내지 않는다
  var fav = {
    all: function () { try { return JSON.parse(store.get('wf_fav') || '[]'); } catch (e) { return []; } },
    has: function (id) { return fav.all().indexOf(id) >= 0; },
    toggle: function (id) { var a = fav.all(), i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.push(id); store.set('wf_fav', JSON.stringify(a.slice(-60))); return i < 0; },
  };
  var sess = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* 무시 */ } },
  };
  var root = document.documentElement;
  var LANG = root.dataset.lang === 'en' ? 'en' : 'ko';
  var ED = null, SESSION = null;

  var T = {
    loading: { ko: '불러오는 중…', en: 'Loading…' },
    fail: { ko: '자료를 불러오지 못했습니다.', en: 'Could not load data.' },
    sample: { ko: '예시 자료 · 시뮬레이션 — 실제 관측 · 예보가 아닙니다. 예보지수 API 를 붙이면 같은 화면이 실제 값으로 바뀝니다.', en: 'Sample data · simulation — not real observations or forecasts. The same screens switch to real values once the forecast API is connected.' },
    internal: { ko: '0단계 내부판', en: 'Phase 0 internal edition' },
    previewAs: { ko: '미리보기', en: 'Preview' }, plan: { ko: '요금제', en: 'Plan' }, edition: { ko: '지역판', en: 'Edition' }, all: { ko: '전체', en: 'All' },
    issued: { ko: '발행', en: 'Issued' }, lead: { ko: '리드타임', en: 'Lead time' }, days: { ko: '일', en: 'd' }, today: { ko: '오늘', en: 'Today' },
    model: { ko: '모델', en: 'Model' }, median: { ko: '중앙값', en: 'Median' }, range80: { ko: '80% 범위', en: '80% range' },
    samples: { ko: '표본', en: 'n' }, mae: { ko: '평균 오차', en: 'Mean abs. error' },
    rawEffect: { ko: '정의 반영 효과', en: 'Definition effect' },
    seeAll: { ko: '성적표에서 보기', en: 'View in scorecard' }, sampleNums: { ko: '예시', en: 'Sample' },
    band: { ko: '신뢰도 띠 — 이 정의 · 리드타임 성적이 좋을수록 진합니다', en: 'Confidence band — darker when skill for this definition and lead time is better' },
    lockNote: { ko: '관측 잠금: 지금까지 판정 자료 최고 {v}', en: 'Observation lock: highest reported so far {v}' },
    calNote: { ko: '주간 보정: 편향 {b} · 퍼짐 ×{s} (표본 {n})', en: 'Weekly calibration: bias {b} · spread ×{s} (n {n})' },
    axisBins: { ko: '눈금 = 구간 시작값({w} 폭) · ≤ 아래 끝 · + 그 이상', en: 'Tick = range start ({w} wide) · ≤ lower tail · + and above' },
    axisTh: { ko: '막대 = 그 값 이상일 확률', en: 'Bar = probability of at or above that value' },
    k_legend: { ko: '작은 줄 = 가장 높은 구간 · ±1 구간 · 80% 범위 포함 · 원본의 가장 높은 구간', en: 'Small line = top range · ±1 range · 80% coverage · raw top range' },
    cur_d15: { ko: '앞으로 15일', en: 'Next 15 days' }, next_d15: { ko: '앞으로 15일', en: 'Next 15 days' },
    ddF_hdd: { ko: '난방 도일 = max(0, {b} − 하루 평균)을 15일 더한 값입니다.', en: 'Heating degree days = max(0, {b} − daily mean), summed over 15 days.' }, ddF_cdd: { ko: '냉방 도일 = max(0, 하루 평균 − {b})을 15일 더한 값입니다.', en: 'Cooling degree days = max(0, daily mean − {b}), summed over 15 days.' },
    ddF_tdd: { ko: '총 도일 = 난방 도일 + 냉방 도일(기준 {b})을 15일 더한 값입니다.', en: 'Total degree days = heating + cooling degree days (base {b}), summed over 15 days.' },
    ddF_gdd: { ko: '생육 도일 = max(0, min(하루 평균, {c}) − {b})을 15일 더한 값입니다.', en: 'Growing degree days = max(0, min(daily mean, {c}) − {b}), summed over 15 days.' },
    ddF_precip: { ko: '강수량 = 하루 강수량을 15일 더한 값입니다. 날짜별 값은 강수 확률 × 비 오는 날 양으로 센 기대량입니다.', en: 'Precipitation = daily totals summed over 15 days. Daily values are expected amounts (chance of rain × wet-day amount).' },
    wNote: { ko: '여러 도시를 비중으로 가중합니다 — 지금 가중치는 예시입니다.', en: 'Several cities are combined by weight — the current weights are examples.' }, gasSelL: { ko: '15일 전망 고르기', en: 'Choose an outlook' },
    gasNA: { ko: '이 판에서는 15일 전망을 싣지 않습니다.', en: 'The 15-day outlook is not available in this edition.' }, gasPlans: { ko: '요금제 보기', en: 'See plans' },
    gasKick: { ko: '가스 소비 가중 난방 도일 · 앞으로 15일 · 하루 네 번 발행', en: 'Gas-weighted heating degree days · next 15 days · four issues a day' }, gasTot: { ko: '15일 합계', en: '15-day total' },
    gasPrev: { ko: '지난 발행보다(겹치는 {n}일)', en: 'vs previous issue ({n} common days)' }, gasNorm: { ko: '평년', en: 'Normal' }, gasVsN: { ko: '평년 대비', en: 'vs normal' },
    gasW1: { ko: '1주차(1~7일)', en: 'Week 1 (days 1–7)' }, gasW2: { ko: '2주차(8~15일)', en: 'Week 2 (days 8–15)' }, gasRange: { ko: '합계 80% 범위', en: '80% range of the total' }, gasMed: { ko: '합계 중앙값', en: 'Median of the total' },
    gasDate: { ko: '날짜', en: 'Date' }, gasFc: { ko: '예보 평균', en: 'Forecast mean' }, gasChg: { ko: '지난 발행 대비', en: 'vs previous issue' }, gasIssued: { ko: '발행 시각', en: 'Issued' }, gasWin: { ko: '대상 15일', en: '15-day window' },
    gasLgF: { ko: '예보 평균(1주차 진하게 · 2주차 옅게)', en: 'Forecast mean (week 1 dark, week 2 light)' }, gasLgN: { ko: '평년', en: 'Normal' }, gasLgP: { ko: '지난 발행', en: 'Previous issue' },
    gasRunsSay: { ko: '「지난 발행 대비」는 두 발행에 함께 든 날만 견준 합계 차이입니다(창이 하루 밀리면 새로 들어온 날은 뺍니다).', en: '“vs previous issue” compares only the days both issues cover (when the window moves a day, the new day is left out).' },
    gasN1: { ko: '날씨 지표 그대로입니다 — 정산지수 · 계약 가치 · 가격으로 바꾸지 않습니다.', en: 'Weather figures only — never converted to a settlement index, contract value or price.' },
    gasN2: { ko: '도일 = max(0, 65°F − 하루 평균). 6개 도시를 가스 소비 비중으로 가중합니다 — 지금 가중치는 예시입니다.', en: 'Degree days = max(0, 65°F − daily mean), weighted across six cities by gas consumption share — the current weights are examples.' },
    gasN3: { ko: '날짜별 값은 예보 하루 평균으로 센 근사입니다. 15일 합계의 확률은 아래 구간별 확률과 80% 범위가 정본입니다.', en: 'Daily values are an approximation from the forecast daily mean. For the 15-day total, the range probabilities and 80% range are the reference.' },
    gasN3p: { ko: '15일 합계의 확률은 아래 구간별 확률과 80% 범위가 정본입니다. 비는 하루 차이로도 합계가 크게 달라집니다.', en: 'For the 15-day total, the range probabilities and 80% range are the reference. One wet day can move the total a lot.' }, gasFcP: { ko: '예보 기대량', en: 'Expected amount' },
    gasN4: { ko: '평년 = 같은 날짜의 기후 평년으로 센 값. 2주차는 1주차보다 범위가 넓습니다.', en: 'Normal = the same dates under climatology. Week 2 is less certain than week 1.' }, gasFull: { ko: '확률표 자세히(성적 · 발행 기록)', en: 'Full sheet (skill and issue log)' },
    cur_week: { ko: '이번 주', en: 'This week' }, next_week: { ko: '다음 주', en: 'Next week' }, cur_month: { ko: '이번 달', en: 'This month' }, next_month: { ko: '다음 달', en: 'Next month' },
    obsDays: { ko: '관측 {o}일 · 남은 {r}일', en: '{o} days observed · {r} to go' }, exWeights: { ko: '예시 가중치', en: 'Example weights' }, ddLocked: { ko: '도일 · 날씨 지수(가스 소비 가중 HDD · 전력 수요 가중 도일 포함)는 프로 등급부터 열립니다.', en: 'Degree days and weighted indices open from the Pro plan.' },
    period: { ko: '기간', en: 'Period' }, comps: { ko: '구성 지점 · 가중치', en: 'Components · weights' }, baseT: { ko: '기준 온도', en: 'Base temperature' }, baseP: { ko: '기준 기간', en: 'Baseline period' }, ddNote: { ko: '날씨 지표 그대로입니다 — 정산지수 · 계약 가치로 바꾸지 않습니다.', en: 'Weather figure only — not converted to any settlement index or contract value.' },
    periodsN: { ko: '개 기간', en: ' periods' }, wet: { ko: '비(0.01 in 이상)', en: 'Rain (≥ 0.01 in)' }, dry: { ko: '비 없음(미량 포함)', en: 'No rain (incl. trace)' }, rainChance: { ko: '측정 가능한 비가 올 확률', en: 'Chance of measurable rain' }, traceZero: { ko: '0.01 in 이상만 「비」 · 미량은 0', en: 'Only ≥ 0.01 in counts · trace is 0' }, rainQ: { ko: '비(측정 가능)', en: 'Measurable rain' }, rainP: { ko: '측정 가능한 비(0.01 in 이상)가 올 확률 · 미량은 0', en: 'Probability of measurable rain (≥ 0.01 in) · trace counts as 0' },
    featH: { ko: '확률표 미리 보기', en: 'Sheet preview' }, cyHour: { ko: '발행 시각(지방표준시)', en: 'Issue time (local standard)' }, cyEve: { ko: '저녁 정규 회차', en: 'Evening main cycle' }, cyN: { ko: '채점 수', en: 'Scored' },
    cySay: { ko: '같은 「오늘」이라도 아침에 낸 것은 하루가 거의 남아 있고, 저녁에 낸 것은 관측이 거의 끝난 뒤입니다. 아침 · 오전 줄이 실제 실력에 가깝습니다. 낮 회차는 11/1부터 냈습니다(시뮬레이션).', en: 'For “today”, a morning issue has most of the day ahead while an evening issue comes after most observations. The morning rows are closer to real skill. Daytime cycles started on Nov 1 (simulation).' }, mvTop: { ko: '가장 높은 구간', en: 'Top range' }, mvRain: { ko: '비 올 확률', en: 'Chance of rain' }, mvMed: { ko: '중앙값', en: 'Median' },
    dailyH: { ko: '날짜별 기여 — 끝난 날 · 남은 날', en: 'By day — finished vs remaining' }, dailyObs: { ko: '끝난 날(관측으로 고정)', en: 'Finished (fixed to observations)' }, dailyFc: { ko: '남은 날(예보 평균 근사)', en: 'Remaining (forecast mean, approx.)' },
    dailyMean: { ko: '끝난 날 {n}일 평균 {a} · 남은 날 {m}일 예보 평균 {b} → 달 평균 약 {c} — 확률은 위 확률 흐름 · 구간표가 정본입니다', en: 'Finished days ({n}) average {a} · remaining days ({m}) forecast average {b} → monthly mean about {c} — the probability flow and range table are the reference' },
    dailySum: { ko: '고정 {a} + 남은 날 예보 평균 {b} ≈ {c} — 합계 확률은 위 확률 흐름 · 구간표가 정본입니다', en: 'Fixed {a} + remaining forecast mean {b} ≈ {c} — the probability flow and range table are the reference' },
    diffH: { ko: '판정 자료끼리 관측 차이(지난 채점)', en: 'Observed differences between sources (past scoring)' }, diffRow: { ko: '평균 {m} · 표준편차 {s} · 같은 값 {p} · {n}일', en: 'mean {m} · SD {s} · identical {p} · {n} days' },
    csvDone: { ko: 'CSV 를 만들었습니다', en: 'CSV ready' }, ledgerT: { ko: '날짜(UTC) · 발행 수 · 루트', en: 'Date (UTC) · issues · root' }, incl: { ko: '묶음 확인', en: 'Check bundle' }, inclOk: { ko: '루트에 포함', en: 'In the root' }, inclBad: { ko: '불일치', en: 'Mismatch' },
    ledgerNote: { ko: '바깥 원장에 남기지 않는 설정입니다 — 루트를 계산해 보여 주기만 합니다.', en: 'External recording is off — roots are computed and shown only.' },
    chainNote: { ko: '하루 한 번, 그날 루트를 메모에 실은 거래 한 건을 {c} {n} 에 남깁니다. 거래 해시로 체인 탐색기에서 메모를 열면 아래 메모 줄과 같아야 합니다.', en: 'Once a day, one transaction carrying that day’s root in its memo is recorded on {c} {n}. Open the memo by its transaction hash in any chain explorer — it must equal the memo line below.' },
    anchored: { ko: '체인 기록', en: 'On chain' }, dayOpen: { ko: '집계 중(하루가 끝나면 확정)', en: 'Still open (final after the UTC day ends)' }, notAnchored: { ko: '기록 전', en: 'Not yet recorded' }, anchorBad: { ko: '루트 불일치', en: 'Root mismatch' }, memoL: { ko: '메모', en: 'Memo' }, txL: { ko: '거래', en: 'Tx' },
    favCopy: { ko: '관심 확률표 요약 복사', en: 'Copy starred summary' }, discShort: { ko: '정보 제공용 날씨 확률 · 투자 · 거래 권유 아님 · 과거 성적은 미래를 보장하지 않음', en: 'Weather probabilities for information · not a solicitation to trade · past skill does not guarantee the future' }, favCopied: { ko: '복사했습니다', en: 'Copied' }, favChip: { ko: '관심', en: 'Starred' }, favAdd: { ko: '관심 확률표에 담기', en: 'Star this sheet' }, favDel: { ko: '관심 확률표에서 빼기', en: 'Unstar' }, favNone: { ko: '아직 담은 확률표가 없습니다. 확률표 머리의 ☆ 을 누르면 여기 모입니다(이 기기에만 저장).', en: 'Nothing starred yet. Tap ☆ on a sheet header to collect it here (saved on this device only).' }, st_defs: { ko: '관측 정의', en: 'Observation definitions' }, st_cards: { ko: '지금 낸 확률표', en: 'Sheets issued now' }, st_scored: { ko: '채점한 발행(빠짐없이)', en: 'Issues scored (none left out)' }, st_cats: { ko: '갈래', en: 'Types' }, proOnlyChip: { ko: '프로', en: 'Pro' }, sheetsN: { ko: '개', en: '' },
    precipTot: { ko: '강수량 합계', en: 'Precipitation total' }, snowTot: { ko: '적설 합계', en: 'Snowfall total' }, proLocked: { ko: '{c} 은(는) 프로 등급부터 열립니다.', en: '{c} open from the Pro plan.' }, hzCur: { ko: '이번 기간(진행 중)', en: 'Current period' }, hzNext: { ko: '다음 기간', en: 'Next period' },
    tomorrow: { ko: '내일', en: 'Tomorrow' }, locked: { ko: '관측 잠금', en: 'Observation lock' }, allCities: { ko: '모든 도시', en: 'All cities' },
    noChange: { ko: '지난 발행과 같음', en: 'Same as previous issue' },
    sincePrev: { ko: '지난 발행보다', en: 'vs previous issue' }, issuesN: { ko: '회 발행', en: ' issues' },
    flowNote: { ko: '선 = 발행마다의 중앙값 · 띠 = 10~90% 범위. 대상일이 가까울수록 좁아집니다.', en: 'Line = median at each issue · band = 10–90% range. It narrows as the target date nears.' },
    vsPrev: { ko: '오른쪽 변화 = {at} 발행과 견준 같은 구간의 확률 차이', en: 'Change = same range vs the {at} issue' },
    calcSay: { ko: '발행 때 고정한 누적 확률로 어떤 구간이든 다시 셉니다. 구간 시작을 짝수 · 홀수로 바꿔 보거나 직접 넣을 수 있습니다.', en: 'Any range, recomputed from the cumulative probabilities fixed at issue. Switch range start parity or type your own.' },
    parEven: { ko: '짝수 시작', en: 'Even start' }, parOdd: { ko: '홀수 시작', en: 'Odd start' }, calcOwn: { ko: '직접 고르기', en: 'Choose your own' },
    cRange: { ko: '구간', en: 'Range' }, cLe: { ko: '이하', en: 'At or below' }, cGe: { ko: '이상', en: 'At or above' }, allDefs: { ko: '모든 관측 정의 보기', en: 'All observation definitions' },
    compareH: { ko: '같은 날, 다른 판정 자료', en: 'Same day, different reporting rules' },
    compareSay: { ko: '점 = 중앙값 · 선 = 10~90% 범위. 같은 날씨라도 무엇을 · 어느 하루 동안 · 몇 분에 재는지에 따라 판정 숫자가 달라집니다.', en: 'Dot = median · line = 10–90% range. The same weather prints different numbers depending on what is measured, over which day and at which minutes.' },
    defs: { ko: '관측 정의 {n}개', en: '{n} definitions' },
    hiddenFree: { ko: '무료판은 {n}개 도시까지 · 하루 1회 · {h}시간 늦게 보입니다. 이번 회차에서 {k}개 도시가 빠졌습니다.', en: 'The free plan shows up to {n} cities, once a day, {h} hours late. {k} cities are not shown in this cycle.' },
    freeRule: { ko: '무료판: {n}개 도시 · 하루 1회 · {h}시간 지연', en: 'Free plan: {n} cities · once a day · {h}-hour delay' },
    paused: { ko: '발행 멈춤', en: 'Issuing paused' }, none: { ko: '지금 보일 카드가 없습니다.', en: 'No cards to show right now.' },
    station: { ko: '정의', en: 'Definition' },
    rel: { ko: '신뢰도 그림 — 낸 확률(가로)과 실제 빈도(세로). 대각선에 가까울수록 확률이 실제와 맞습니다.', en: 'Reliability — issued probability (x) vs observed frequency (y). Closer to the diagonal is better calibrated.' },
    weekly: { ko: '주별 BSS', en: 'Weekly BSS' }, chooseCell: { ko: '표의 칸을 누르면 신뢰도 그림과 주별 성적이 나옵니다.', en: 'Select a cell to see its reliability diagram and weekly skill.' },
    totals: { ko: '발행 {a} · 채점 {b} · 채점 전 {c} · 빠짐 {d}', en: 'Issued {a} · scored {b} · not yet scored {c} · missing {d}' },
    legend: { ko: '✓ 기준선보다 나음 · ✕ 못함 · ! 표본 적음 또는 같음. 기준선 = {b}. 원본 대비 = 같은 예보를 판정 기준 변환 · 보정 없이 냈을 때와 견준 BSS.', en: '✓ better than baseline · ✕ worse · ! few samples or even. Baseline = {b}. vs raw = BSS against the same forecast without the settlement-rule transform or calibration.' },
    vsRaw: { ko: '원본 대비', en: 'vs raw' },
    tShare: { ko: '기준선보다 나은 칸', en: 'Cells better than baseline' }, tShareL: { ko: '목표 {t}% (관문 2)', en: 'Target {t}% (gate 2)' },
    tRaw: { ko: '정의 반영 효과가 있는 칸', en: 'Cells with a definition effect' }, tRawL: { ko: '원본보다 Brier 가 낮은 칸', en: 'Cells with lower Brier than raw' },
    tTot: { ko: '채점', en: 'Scored' }, tFew: { ko: '표본 적음 · 발행 멈춤', en: 'Few samples · paused' },
    target: { ko: '대상일', en: 'Target date' }, observed: { ko: '관측', en: 'Observed' }, status: { ko: '상태', en: 'Status' }, fp: { ko: '지문(SHA-256)', en: 'Fingerprint (SHA-256)' },
    check: { ko: '다시 계산', en: 'Recompute' }, ok: { ko: '일치', en: 'Match' }, bad: { ko: '불일치', en: 'Mismatch' },
    scored: { ko: '채점됨', en: 'Scored' }, pending: { ko: '채점 전', en: 'Not yet scored' }, missing: { ko: '빠짐', en: 'Missing' },
    withheld: { ko: '무료판은 채점 뒤 공개', en: 'Free plan: shown after scoring' }, probs: { ko: '구간 확률', en: 'Range probabilities' },
    noCorr: { ko: '정정 공지 없음.', en: 'No correction notices.' },
    ledger: { ko: '공개 기록 방식은 협의 중입니다. 지금은 지문을 계산 · 저장 · 표시만 합니다.', en: 'The public record method is still being agreed. For now fingerprints are computed, stored and shown only.' },
    page: { ko: '{a}–{b} / {n}건', en: '{a}–{b} of {n}' },
    revCounted: { ko: '사후 수정 반영(정의 규칙)', en: 'Revision counted (per rule)' }, revIgnored: { ko: '사후 수정 있었음 — 정의 규칙상 반영 안 함', en: 'Later revision ignored per rule' },
    proxy: { ko: '대체 채점', en: 'Stand-in scoring' }, bfRow: { ko: '나중에 채움', en: 'Backfilled' }, bfChip: { ko: '나중에 채움 {n}', en: 'Backfilled {n}' },
    k_city: { ko: '지점', en: 'Station' }, k_meas: { ko: '무엇을 재나', en: 'What is measured' }, k_day: { ko: '하루 기준', en: 'Day window' }, k_min: { ko: '보고 시각', en: 'Report times' },
    k_res: { ko: '해상도', en: 'Resolution' }, k_src: { ko: '판정 자료', en: 'Reporting source' }, k_fin: { ko: '확정', en: 'Finalized' }, k_rev: { ko: '사후 수정', en: 'Revisions' },
    k_score: { ko: '채점 자료', en: 'Scored with' }, k_grid: { ko: '격자점', en: 'Grid point' }, k_tbc: { ko: '확인 필요', en: 'To be confirmed' },
    evid: { ko: '규칙과 근거', en: 'Rules and evidence' }, hist: { ko: '규칙 변경 이력', en: 'Rule change history' },
    ev_opened: { ko: '원문 확인', en: 'Source opened' }, ev_snippet: { ko: '검색 요약', en: 'Search summary' }, ev_unverified: { ko: '확인 필요', en: 'To be confirmed' },
    regNote: { ko: '관측 정의에는 지점 · 보고서 이름을 그대로 씁니다(정의 자체이기 때문입니다).', en: 'Station and report names appear because they are the definition itself.' },
    month: { ko: '월', en: 'mo' }, year: { ko: '연', en: 'yr' }, quote: { ko: '견적', en: 'Quote' }, draft: { ko: '(안)', en: '(draft)' }, payOff: { ko: '결제 준비 중', en: 'Payments not open' },
    r_flat: { ko: '정액만 받습니다. 성적 · 결과와 연동한 요금은 없습니다.', en: 'Flat fees only. Nothing is tied to skill or outcomes.' },
    r_year: { ko: '연 결제는 {m}개월분입니다.', en: 'Annual billing costs {m} months.' },
    r_trial: { ko: '무료 체험 {d}일 — 유료로 넘어가기 전에 미리 알립니다.', en: '{d}-day free trial, with notice before it becomes paid.' },
    r_consent: { ko: '무료→유료 전환과 가격 인상은 {d}일 안에 따로 동의를 받습니다.', en: 'Separate consent within {d} days before any free-to-paid change or price increase.' },
    r_cancel: { ko: '가입한 경로로 해지할 수 있습니다. 해지를 막지 않습니다.', en: 'Cancel through the same channel you signed up with. No obstacles.' },
    r_renew: { ko: '해마다 갱신 안내를 보냅니다. 미리 체크된 동의는 없습니다.', en: 'Yearly renewal reminder. No pre-ticked consent.' },
    login: { ko: '내부판입니다. 관리자 비밀번호를 넣어 주세요.', en: 'Internal edition. Enter the admin password.' },
    loginNotSet: { ko: '관리자 비밀번호가 설정되지 않아 내부판을 열 수 없습니다(환경변수 ADMIN_PASSWORD).', en: 'The admin password is not set (ADMIN_PASSWORD).' },
    enter: { ko: '열기', en: 'Open' }, wrong: { ko: '비밀번호가 맞지 않습니다.', en: 'Wrong password.' },
    resLine: { ko: '지역판 {r} · 거주 신고 {d} · 접속 {i}', en: 'Edition {r} · declared {d} · network {i}' },
    noName: { ko: '(이름 미정)', en: '(name TBD)' }, noOp: { ko: '운영 법인 확정 전', en: 'Operator to be confirmed' },
    kpi: { ko: '내부 지표', en: 'Internal' },
    k_target: { ko: '목표', en: 'Target' }, k_metric: { ko: '기준 지표', en: 'Primary measure' },
    k_through: { ko: '모든 칸 목표 이상', en: 'All cells at target' }, k_throughV: { ko: '리드타임 {L}일까지', en: 'Through {L}-day lead' }, k_none: { ko: '없음', en: 'None' },
    m_within_tol: { ko: '중앙값 ±허용 오차', en: 'Median within tolerance' }, m_top: { ko: '가장 높은 구간', en: 'Top range' }, m_near: { ko: '가장 높은 구간 ±1', en: 'Top range ±1' },
    m_cover80: { ko: '80% 범위 포함', en: '80% range coverage' }, m_raw_top: { ko: '원본의 가장 높은 구간', en: 'Raw top range' },
    k_lead: { ko: '리드타임별 목표 이상 칸', en: 'Cells at target, by lead' },
  };
  var HELP = {
    bss: [{ ko: 'BSS(기준선 대비 성적)', en: 'BSS (skill vs baseline)' }, { ko: '1 − 우리 Brier ÷ 기준선 Brier. 0보다 크면 기준선보다 낫고, 작으면 못합니다.', en: '1 − our Brier ÷ baseline Brier. Above 0 beats the baseline.' }],
    raw: [{ ko: '정의 반영 효과', en: 'Definition effect' }, { ko: '같은 예보지수를 판정 기준(하루 기준 · 보고 시각 · 해상도 · 관측 잠금) 변환과 주간 보정 없이 냈을 때와 견준 BSS. 이 값이 판정 기준을 따라 한 덕을 보여 줍니다.', en: 'BSS against the same forecast input issued without the settlement-rule transform (day window, report minutes, resolution, observation lock) or weekly calibration.' }],
    def: [{ ko: '관측 정의', en: 'Observation definition' }, { ko: '판정 자료가 찍는 숫자를 정하는 규칙 묶음: 지점 · 무엇을 재나 · 하루 기준 · 보고 시각 · 해상도 · 확정 시각 · 사후 수정 반영.', en: 'The rules that fix the printed number: station, what is measured, day window, report minutes, resolution, finalization and revisions.' }],
    lock: [{ ko: '관측 잠금', en: 'Observation lock' }, { ko: '당일 발행은 이미 관측된 시간의 값을 고정하고 남은 시간만 예보합니다. 하루 최고는 지금까지의 최고보다 낮아질 수 없습니다.', en: 'Same-day issues fix what has already been observed and forecast only the remaining hours. A daily high cannot fall below the highest so far.' }],
    rel: [{ ko: '신뢰도 그림', en: 'Reliability diagram' }, { ko: '낸 확률을 10% 구간으로 묶어 실제로 일어난 빈도와 견줍니다.', en: 'Issued probabilities grouped in 10% bands against how often the event happened.' }],
    fp: [{ ko: '지문', en: 'Fingerprint' }, { ko: '발행 내용 전체를 정규화한 JSON 의 SHA-256. 값 하나만 바뀌어도 지문이 바뀝니다. 여기서 직접 다시 계산해 볼 수 있습니다.', en: 'SHA-256 of the normalized issuance JSON. Any change alters it; you can recompute it here.' }],
    proxy: [{ ko: '대체 채점', en: 'Stand-in scoring' }, { ko: '판정 자료가 상용이라 라이선스 전에는 같은 지점의 공개 관측으로 채점합니다. 판정 자료와 드물게 다를 수 있습니다.', en: 'The reporting source is commercial, so until licensed we score on the same station’s public observations. They can rarely differ.' }],
    lead: [{ ko: '리드타임', en: 'Lead time' }, { ko: '발행일에서 대상일까지의 날 수. 오늘(0일)은 관측 잠금을 반영합니다. 16일 이후는 「참고」로만 냅니다.', en: 'Days from issue to target. Today (0) applies the observation lock; 16+ days is reference only.' }],
  };
  var REG = { KR: { ko: '한국', en: 'Korea' }, US: { ko: '미국', en: 'US' }, EU: { ko: 'EU · 영국', en: 'EU · UK' }, SG: { ko: '싱가포르', en: 'Singapore' }, OTHER: { ko: '그 밖', en: 'Other' } };

  function t(o, vars) {
    var s = typeof o === 'string' ? (T[o] ? T[o][LANG] : o) : o ? (o[LANG] != null ? o[LANG] : o.ko != null ? o.ko : o.en) : '';
    if (vars) Object.keys(vars).forEach(function (k) { s = String(s).split('{' + k + '}').join(vars[k]); });
    return s == null ? '' : String(s);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pct(p) { return p == null ? '—' : Math.round(p * 100) + '%'; }
  function f2(x) { return x == null ? '—' : (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(2); }
  function ico(n) { return '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function sig(s) { return s ? '<span class="sig ' + esc(s.level) + '">' + esc(t(s.text)) + '</span>' : ''; }
  function help(k) { return HELP[k] ? '<button type="button" class="help" data-help="' + k + '" aria-label="' + esc(t(HELP[k][0])) + '">?</button>' : ''; }
  function motionOn() { return root.dataset.motion !== 'off' && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function zone(off, country) {
    var map = { '-5': 'EST', '-6': 'CST', '-7': 'MST', '-8': 'PST', '1': 'CET', '0': 'UTC', '9': 'JST' };
    if (country === 'GB') return 'GMT';
    return (country === 'US' || country === 'CA' || country === 'JP' || off === 1 || off === 0) && map[String(off)] ? map[String(off)] : 'UTC' + (off >= 0 ? '+' : '−') + Math.abs(off);
  }
  function fmtAt(iso, off, country) {
    var d = new Date(Date.parse(iso) + (off || 0) * 3600e3), p = function (n) { return String(n).padStart(2, '0'); };
    return (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + ' ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ' ' + zone(off || 0, country);
  }
  function fmtDay(s) { return Number(s.slice(5, 7)) + '/' + Number(s.slice(8, 10)); }
  function leadLabel(L) { return L === 0 ? t('today') : L + t('days'); }
  function unitS(u) { return u === 'F' || u === 'C' ? '°' + u : UNITS[u] ? UNITS[u].l : ' ' + u; }
  var UNITS = { in100: { s: 100, d: 2, l: ' in' }, in10: { s: 10, d: 1, l: ' in' }, mm: { s: 1, d: 0, l: ' mm' }, cC: { s: 100, d: 2, l: '°C' } };
  // 값 + 단위(강수는 정수로 받은 0.01 in · 0.1 in 를 나눠 보인다)
  function fmtU(v, u) { if (v == null || v === '') return '—'; var x = UNITS[u]; return x ? (Number(v) / x.s).toFixed(x.d) + x.l : v + unitS(u); }
  function hzLabel(h, kind) { return t((h === 'current' ? 'cur_' : 'next_') + (kind || 'month')); }

  // ── 화면 설정(글씨 · 어둡게 · 움직임) — 기기에 기억 ──
  var VIEW = (function () { try { return JSON.parse(store.get('wf-view-1') || '{}') || {}; } catch (e) { return {}; } })();
  function saveView() { store.set('wf-view-1', JSON.stringify(VIEW)); }
  function applyView() {
    if (VIEW.theme === 'dark' || VIEW.theme === 'light') root.dataset.theme = VIEW.theme; else delete root.dataset.theme;
    var fs = [0, 10, 20, 30].indexOf(+VIEW.fs) >= 0 ? +VIEW.fs : 0; root.style.setProperty('--fs', String(1 + fs / 100));
    if (VIEW.motion === 'off') root.dataset.motion = 'off'; else delete root.dataset.motion;
    $('#fs-btn').setAttribute('aria-pressed', fs ? 'true' : 'false'); $('#fs-btn').title = (LANG === 'ko' ? '글씨 +' : 'Text +') + fs + '%';
    $('#theme-btn').setAttribute('aria-pressed', root.dataset.theme === 'dark' || (!VIEW.theme && matchMedia('(prefers-color-scheme: dark)').matches) ? 'true' : 'false');
    $('#motion-btn').setAttribute('aria-pressed', VIEW.motion === 'off' ? 'true' : 'false');
  }
  function applyLang(l) { LANG = l; root.dataset.lang = l; root.lang = l; store.set('wf_lang', l); }

  // ── 서버 부르기 ──
  function params(extra) {
    var q = new URLSearchParams();
    Object.keys(extra || {}).forEach(function (k) { if (extra[k] !== '' && extra[k] != null) q.set(k, extra[k]); });
    if (ED && ED.admin) { var as = sess.get('wf_as'), rg = sess.get('wf_region'); if (as) q.set('as', as); if (rg) q.set('region', rg); }
    var s = q.toString(); return s ? '?' + s : '';
  }
  function api(path, extra) {
    var h = { Accept: 'application/json' }, k = store.get('wf_admin');
    if (k) h.Authorization = 'Bearer ' + k;
    return fetch(path + params(extra), { headers: h, credentials: 'same-origin' }).then(function (r) {
      return r.json().catch(function () { return { ok: false }; }).then(function (b) {
        if (r.status === 401 && b && b.error === 'admin') { showLogin(b.admin_set); throw new Error('admin'); }
        if (!b || b.ok === false) throw new Error((b && b.error) || 'fail');
        return b;
      });
    });
  }
  function fail(el, e) { if (!el || (e && e.message === 'admin')) return; el.innerHTML = '<p class="notice">' + esc(t('fail')) + '</p>'; }

  // ── 구역 접기(기기에 기억) · 도움말 풍선 ──
  var FOLD = (function () { try { return JSON.parse(store.get('wf-fold') || '{}') || {}; } catch (e) { return {}; } })();
  function wirePanels(scope) {
    $$('.panel[data-fid]', scope).forEach(function (p) {
      var id = p.dataset.fid, b = $('.fold', p); if (!b || b.dataset.wired) return; b.dataset.wired = '1';
      var set = function (f) { p.dataset.folded = f ? '1' : '0'; b.setAttribute('aria-expanded', f ? 'false' : 'true'); };
      set(!!FOLD[id]);
      b.onclick = function () { FOLD[id] = p.dataset.folded !== '1'; store.set('wf-fold', JSON.stringify(FOLD)); set(FOLD[id]); };
    });
  }
  var openPop = null;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-help]');
    if (openPop) { openPop.remove(); openPop = null; }
    if (!b) return;
    var h = HELP[b.dataset.help], pop = document.createElement('div');
    pop.className = 'pop'; pop.setAttribute('role', 'tooltip');
    pop.innerHTML = '<b>' + esc(t(h[0])) + '</b>' + esc(t(h[1]));
    document.body.appendChild(pop);
    var r = b.getBoundingClientRect(), w = pop.offsetWidth;
    pop.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + window.scrollX - w / 2 + 9)) + 'px';
    pop.style.top = (r.bottom + window.scrollY + 6) + 'px';
    openPop = pop; e.stopPropagation();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openPop) { openPop.remove(); openPop = null; } });

  // ── 머리 · 띠 ──
  function setCookie(c) {
    document.cookie = 'wf_res=' + encodeURIComponent(c) + '; Path=/; Max-Age=31536000; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
  }
  function residenceDialog(force) {
    var d = $('#res-dialog'); if (!d || typeof d.showModal !== 'function') return;
    if (!force && sess.get('wf_res_later')) return;
    d.returnValue = ''; d.showModal();
    d.onclose = function () { var v = $('#res-sel').value; if (d.returnValue === 'save' && v) { setCookie(v); location.reload(); } else sess.set('wf_res_later', '1'); };
  }
  function header(ed, s) {
    // 이름: 설정값(BRAND_NAME)이 기본값이면 언어에 맞는 이름, 운영자가 바꿨으면 그 값 그대로
    var brand = !ed.brand ? t('noName') : ed.brand === '날씨예측 에이전트' && LANG === 'en' ? 'Weather Forecast Agent' : ed.brand;
    $$('[data-brand]').forEach(function (el) { el.textContent = brand; });
    $$('[data-operator]').forEach(function (el) { el.textContent = ed.operator || t('noOp'); });
    if (s && s.degree_day_screen === false) $$('#chapters a[href="gas.html"]').forEach(function (a) { a.hidden = true; });      // 이 판에 도일이 없으면(한국판 등) 메뉴에서도 뺀다
    document.title = document.title.split(' · ')[0] + ' · ' + brand;
    var bands = '';
    if (ed.sample_data) bands += '<div class="band sample" role="note">' + esc(t('sample')) + '</div>';
    if (ed.admin) {
      var as = sess.get('wf_as') || '', rg = sess.get('wf_region') || '';
      bands += '<div class="band preview"><b>' + esc(t('internal')) + '</b> · ' + esc(t('previewAs')) +
        ' <label>' + esc(t('plan')) + ' <select id="pv-as"><option value="">—</option>' + s.plan_keys.map(function (p) { return '<option' + (p === as ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join('') + '</select></label>' +
        ' <label>' + esc(t('edition')) + ' <select id="pv-rg"><option value="">—</option>' + s.regions.map(function (r) { return '<option' + (r === rg ? ' selected' : '') + '>' + esc(r) + '</option>'; }).join('') + '</select></label></div>';
    }
    $('#bands').innerHTML = bands;
    if (ed.admin) {
      $('#pv-as').onchange = function (e) { sess.set('wf_as', e.target.value); location.reload(); };
      $('#pv-rg').onchange = function (e) { sess.set('wf_region', e.target.value); location.reload(); };
    }
    if (ed.edition === 'internal' && ed.locked) { var ab = $('#admin-btn'); ab.hidden = false; ab.setAttribute('aria-pressed', ed.admin ? 'true' : 'false');
      ab.onclick = function () { if (store.get('wf_admin')) { store.del('wf_admin'); location.reload(); } else showLogin(true); }; }
    if (s.internal_kpi && !$('#chapters a[href="kpi.html"]')) {
      var a = document.createElement('a'); a.href = 'kpi.html'; a.innerHTML = '<span class="nic">' + ico('n-kpi') + '</span>' + esc(t('kpi'));
      if (document.body.dataset.page === 'kpi') a.setAttribute('aria-current', 'page');
      $('#chapters').appendChild(a);
    }
    var r = s.residence || {};
    $('[data-region-line]').textContent = t('resLine', { r: t(REG[ed.region] || ed.region), d: r.declared || '—', i: r.ip_country || '—' });
  }
  function showLogin(isSet) {
    var m = $('#main .wrap');
    m.innerHTML = '<section class="panel login"><div class="panel-h"><h2>' + ico('key') + esc(t('internal')) + '</h2></div><div class="panel-b"><p class="say">' + esc(isSet ? t('login') : t('loginNotSet')) + '</p>' +
      (isSet ? '<form id="lf"><input type="password" id="pw" autocomplete="current-password" aria-label="password"><div class="row"><button class="btn primary" type="submit">' + esc(t('enter')) + '</button></div><p class="say" id="lmsg" role="alert"></p></form>' : '') + '</div></section>';
    var f = $('#lf'); if (!f) return;
    f.onsubmit = function (e) {
      e.preventDefault();
      fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: $('#pw').value }) })
        .then(function (r) { return r.json(); }).then(function (b) { if (b && b.ok && b.key) { store.set('wf_admin', b.key); location.reload(); } else $('#lmsg').textContent = t('wrong'); })
        .catch(function () { $('#lmsg').textContent = t('fail'); });
    };
  }

  // ── 그림(d3) ──
  function widthOf(el, fallback) { var w = el && el.clientWidth; return w && w > 120 ? Math.round(w) : fallback; }
  function svgIn(el, w, h, label) {
    var s = d3.select(el).html('').append('svg').attr('viewBox', '0 0 ' + w + ' ' + h).attr('width', w).attr('height', h).attr('role', 'img').style('max-width', '100%');
    if (label) s.attr('aria-label', label);
    return s;
  }
  function dur(ms) { return motionOn() ? ms : 0; }
  // 0~100 확률 눈금 위 막대. 가장 높은 구간 하나만 강조색
  function barsChart(el, bars, top) {
    var W = widthOf(el, 300), H = 170, m = { l: 26, r: 4, t: 18, b: 26 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
    var s = svgIn(el, W, H, bars.map(function (b) { return t(b.text) + ' ' + pct(b.p); }).join(', '));
    var x = d3.scaleBand().domain(d3.range(bars.length)).range([m.l, m.l + pw]).padding(0.22), y = d3.scaleLinear().domain([0, 100]).range([m.t + ph, m.t]);
    var g = s.append('g').attr('class', 'grid');
    [0, 25, 50, 75, 100].forEach(function (v) { g.append('line').attr('x1', m.l).attr('x2', m.l + pw).attr('y1', y(v)).attr('y2', y(v)); g.append('text').attr('x', m.l - 5).attr('y', y(v) + 4).attr('text-anchor', 'end').text(v); });
    var bar = s.selectAll('.b').data(bars).enter().append('g');
    bar.append('rect').attr('class', function (d, i) { return 'bar' + (i === top ? ' top' : ''); }).attr('rx', 3).attr('x', function (d, i) { return x(i); }).attr('width', x.bandwidth())
      .attr('y', y(0)).attr('height', 0).transition().duration(dur(800)).ease(d3.easeCubicOut).delay(function (d, i) { return dur(40 * i); })
      .attr('y', function (d) { return y(d.p * 100); }).attr('height', function (d) { return y(0) - y(d.p * 100); });
    bar.append('text').attr('class', function (d, i) { return 'pv' + (i === top ? ' top' : ''); }).attr('x', function (d, i) { return x(i) + x.bandwidth() / 2; }).attr('y', function (d) { return y(d.p * 100) - 5; }).attr('text-anchor', 'middle')
      .text('0%').transition().duration(dur(800)).tween('text', function (d) { var self = this, ip = d3.interpolateNumber(0, d.p * 100); return function (k) { self.textContent = Math.round(ip(k)) + '%'; }; });
    // 눈금 글은 짧게: 구간 시작값 · 「≤」 아래 끝 · 「+」 이상(전체 이름은 그림 설명과 표에)
    bar.append('text').attr('x', function (d, i) { return x(i) + x.bandwidth() / 2; }).attr('y', H - 8).attr('text-anchor', 'middle').text(function (d) { return d.x !== undefined ? d.x + '+' : d.lo === null ? '≤' + d.hi : d.hi === null ? d.lo + '+' : d.lo; });
  }
  // 같은 날 · 다른 판정 자료: 정의마다 중앙값(점)과 10~90% 범위(선)
  function compareChart(el, rows) {
    var W = widthOf(el, 560), narrow = W < 460, rowH = narrow ? 42 : 30, m = { l: narrow ? 12 : 160, r: 36, t: 8, b: 24 }, H = m.t + rows.length * rowH + m.b;
    var s = svgIn(el, W, H, rows.map(function (r) { return t(r.brief) + ' ' + r.q50; }).join(', '));
    var lo = d3.min(rows, function (r) { return r.q10; }) - 1, hi = d3.max(rows, function (r) { return r.q90; }) + 1;
    var x = d3.scaleLinear().domain([lo, hi]).nice().range([m.l, W - m.r]);
    var g = s.append('g').attr('class', 'grid');
    x.ticks(6).forEach(function (v) { g.append('line').attr('x1', x(v)).attr('x2', x(v)).attr('y1', m.t).attr('y2', H - m.b); g.append('text').attr('x', x(v)).attr('y', H - 6).attr('text-anchor', 'middle').text(fmtU(v, rows[0].unit)); });
    rows.forEach(function (r, i) {
      var cy = m.t + i * rowH + rowH / 2 + (narrow ? 7 : 0);
      if (narrow) s.append('text').attr('class', 'lbl').attr('x', m.l).attr('y', cy - 11).text(t(r.brief));
      else s.append('text').attr('class', 'lbl').attr('x', m.l - 10).attr('y', cy + 4).attr('text-anchor', 'end').text(t(r.brief));
      s.append('line').attr('class', 'rng').attr('y1', cy).attr('y2', cy).attr('x1', x(r.q50)).attr('x2', x(r.q50)).transition().duration(dur(700)).attr('x1', x(r.q10)).attr('x2', x(r.q90));
      s.append('circle').attr('class', 'dot').attr('cy', cy).attr('cx', x(r.q50)).attr('r', 5);
      s.append('text').attr('x', x(r.q90) + 8).attr('y', cy + 4).text(UNITS[r.unit] ? fmtU(r.q50, r.unit) : r.q50 + '°');
    });
  }
  function relChart(el, rel) {
    var S = Math.min(300, widthOf(el, 260)), P = 34, w = S - P - 22, pts = rel.filter(function (b) { return b.n > 0; });
    var s = svgIn(el, S, S, pts.map(function (b) { return pct(b.mean_p) + ' → ' + pct(b.freq); }).join(', '));
    var x = d3.scaleLinear().domain([0, 1]).range([P, P + w]), y = d3.scaleLinear().domain([0, 1]).range([8 + w, 8]);
    var g = s.append('g').attr('class', 'grid');
    [0, 0.5, 1].forEach(function (v) { g.append('line').attr('x1', P).attr('x2', P + w).attr('y1', y(v)).attr('y2', y(v)); s.append('text').attr('x', x(v)).attr('y', S - 6).attr('text-anchor', 'middle').text(pct(v)); s.append('text').attr('x', P - 6).attr('y', y(v) + 4).attr('text-anchor', 'end').text(pct(v)); });
    s.append('line').attr('class', 'diag').attr('x1', x(0)).attr('y1', y(0)).attr('x2', x(1)).attr('y2', y(1));
    var maxN = d3.max(pts, function (b) { return b.n; }) || 1;
    s.append('path').datum(pts).style('fill', 'none').attr('class', 'acc').attr('stroke-width', 2).attr('d', d3.line().x(function (b) { return x(b.mean_p); }).y(function (b) { return y(b.freq); }));
    s.selectAll('.p').data(pts).enter().append('circle').attr('class', 'dot').attr('cx', function (b) { return x(b.mean_p); }).attr('cy', function (b) { return y(b.freq); }).attr('r', function (b) { return 2.5 + 4 * Math.sqrt(b.n / maxN); });
  }
  function weekChart(el, wk) {
    var W = widthOf(el, 520), H = 140, P = 30, mid = H / 2 - 6, sc = H / 2 - 22;
    var s = svgIn(el, W, H, wk.map(function (w) { return w.week + ' ' + (w.bss == null ? '—' : w.bss.toFixed(2)); }).join(', '));
    var x = d3.scaleBand().domain(wk.map(function (w) { return w.week; })).range([P, W - 6]).padding(0.25);
    s.append('g').attr('class', 'axis').append('line').attr('x1', P).attr('x2', W - 6).attr('y1', mid).attr('y2', mid);
    s.append('text').attr('x', P - 6).attr('y', mid + 4).attr('text-anchor', 'end').text('0');
    wk.forEach(function (w, i) {
      var v = Math.max(-1, Math.min(1, w.bss || 0)), h = Math.abs(v) * sc;
      s.append('rect').attr('class', v >= 0 ? 'pos' : 'neg').attr('x', x(w.week)).attr('width', x.bandwidth()).attr('y', mid).attr('height', 0)
        .transition().duration(dur(700)).attr('y', v >= 0 ? mid - h : mid).attr('height', h);
      if (i % 2 === 0) s.append('text').attr('x', x(w.week) + x.bandwidth() / 2).attr('y', H - 4).attr('text-anchor', 'middle').text(w.week.slice(5));
    });
  }

  // ── 오늘(둘러보기) ──
  function dealUrl(def, date) { return 'deal.html?def=' + encodeURIComponent(def) + '&date=' + encodeURIComponent(date); }
  function pctS(p) { return p == null ? '—' : p < 0.005 ? '<1%' : p > 0.995 ? '>99%' : Math.round(p * 100) + '%'; }
  function dayWord(L, date) { return L === 0 ? t('today') : L === 1 ? t('tomorrow') : fmtDay(date); }
  function cityCode(c) { return ({ 'New York': 'NYC', Minneapolis: 'MSP', Paris: 'PAR', Chicago: 'CHI', Boston: 'BOS', Atlanta: 'ATL', Dallas: 'DAL', 'US (6 cities)': 'US6', Miami: 'MIA', 'Los Angeles': 'LAX', Austin: 'AUS', Denver: 'DEN', Philadelphia: 'PHL', Houston: 'HOU', Phoenix: 'PHX', Seattle: 'SEA', 'San Francisco': 'SFO', 'Washington DC': 'DCA', 'Las Vegas': 'LAS', London: 'LON', Tokyo: 'TYO', Munich: 'MUC', Toronto: 'YYZ' })[c.en] || String(c.en).slice(0, 3).toUpperCase(); }
  function renderHome() {
    var state = { lead: sess.get('wf_lead'), v: sess.get('wf_var') || '', city: sess.get('wf_city') || '', day: Number(sess.get('wf_day') || 0) };
    var DATA = null;
    function drawTiles() {
      $$('#tile-day [data-day]').forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.day) === state.day)); });
      $('#tiles').innerHTML = DATA.tiles.map(function (tl) {
        return '<article class="tile-c"><h3><span>' + esc(t(tl.city)) + '</span><span class="mc-m">' + esc(cityCode(tl.city)) + '</span></h3>' + tl.rows.map(function (r) {
          var x = r.by_lead[state.day]; if (!x) return '';
          return '<a class="tile-row" href="' + esc(dealUrl(r.definition_id, x.target_date)) + '"><span><span class="lbl">' + sdot(x.signal) + ' ' + catIco(r.variable) + esc(t(r.variable_label)) + (x.locked ? ' · ' + esc(t('locked')) : '') + '</span><span class="rng">' + esc(t(x.top.text)) + '</span></span><span class="pct top">' + pctS(x.top.p) + '</span></a>';
        }).join('') + '</article>';
      }).join('') || '<p class="say">' + esc(t('none')) + '</p>';
    }
    function drawCards() {
      var vv = DATA.variables.filter(function (x) { return x.key === state.v; })[0], per = !!(vv && vv.period);
      $('#leads').parentNode.hidden = per;
      if (state.v === '*fav') {      // 관심 확률표: 하루 확률 · 기간 합계를 함께
        $('#leads').parentNode.hidden = false;
        var fs = fav.all(), dc = DATA.cards.filter(function (c) { return fs.indexOf(c.definition_id) >= 0 && (!state.city || c.city.en === state.city); }), pc = (DATA.period_cards || []).filter(function (c) { return fs.indexOf(c.definition_id) >= 0 && c.horizon === 'current' && (!state.city || c.city.en === state.city); });
        $('#cards').innerHTML = dc.length + pc.length ? dc.map(dealCard).concat(pc.map(ddCard)).join('') + '<p class="favtools"><button type="button" class="btn" id="fav-copy">' + ico('archive') + esc(t('favCopy')) + '</button> <span class="say" id="fav-msg"></span></p>' : '<p class="notice">' + esc(t('favNone')) + '</p>';
        var fcb = $('#fav-copy'); if (fcb) fcb.onclick = function () {
          var lines = dc.concat(pc).map(function (c) { var q = c.quantiles_text; return '· ' + t(c.city) + ' ' + (c.period_kind ? hzLabel(c.horizon, c.period_kind) : fmtDay(c.target_date)) + ' ' + t(c.brief) + (q ? ' — ' + t('median') + ' ' + q.q50 + ', 80% ' + q.q10 + '–' + q.q90 : c.top && c.top[0] ? ' — ' + pctS(c.top[0].p) : '') + ' (' + t('issued') + ' ' + fmtAt(c.issued_at, c.utc_offset_hours, c.country) + ')'; });
          var txt = lines.join('\n') + '\n' + t('discShort');
          (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { $('#fav-msg').textContent = t('favCopied'); }, function () { $('#fav-msg').textContent = txt; });
        };
        return;
      }
      var cs = per ? DATA.period_cards.filter(function (c) { return c.category === state.v && (!state.city || c.city.en === state.city); }) : DATA.cards.filter(function (c) { return (!state.v || c.category === state.v) && (!state.city || c.city.en === state.city); });
      $('#cards').innerHTML = cs.length ? cs.map(per ? ddCard : dealCard).join('') : '<p class="notice">' + esc(t('none')) + '</p>';
    }
    // 크게 바뀐 확률표(지난 발행 대비) — 숫자만, 방향 제시 없음
    function drawMovers() {
      var w = $('#movers-wrap'), el = $('#movers'); if (!w || !el) return;
      var ms = DATA.movers || []; w.hidden = !ms.length; if (!ms.length) return;
      var arrow = function (x) { return x > 0 ? '▲ ' : x < 0 ? '▼ ' : ''; };
      el.innerHTML = ms.map(function (m) {
        var occ = m.presentation === 'occurrence';
        var med = !occ && m.q50_text ? '<span><em>' + esc(t('mvMed')) + '</em><b>' + esc(m.q50_text) + '</b>' + (m.dq50 && Math.abs(m.dq50) >= 0.05 ? '<i class="d">' + arrow(m.dq50) + esc(m.dq50_text) + '</i>' : '') + '</span>' : '';
        var pr = '<span><em>' + esc(occ ? t('mvRain') : t('mvTop') + ' ' + t(m.bin)) + '</em><b>' + pctS(m.p) + '</b>' + (m.dp && Math.abs(Math.round(m.dp * 100)) >= 1 ? '<i class="d">' + arrow(m.dp) + Math.abs(Math.round(m.dp * 100)) + '%p</i>' : '') + '</span>';
        return '<a class="mv" href="' + esc(dealUrl(m.definition_id, m.target_date)) + '"><span class="mv-t">' + catIco(m.category) + esc(t(m.city)) + ' · ' + esc(dayWord(m.lead_days, m.target_date)) + ' ' + esc(occ ? t('rainQ') : t(m.variable_label)) + '<small>' + esc(m.code) + '</small></span>' + med + pr + '</a>';
      }).join('');
    }
    // 머리 떠 있는 패널: 지금 가장 가까운 확률표 하나(자료에서 그대로 — 장식 아님)
    function drawFeat() {
      var el = $('#feat'); if (!el) return;
      var c = DATA.cards.filter(function (x) { return x.lead_days === Math.min.apply(null, DATA.cards.map(function (y) { return y.lead_days; })); })[0] || DATA.cards[0];
      if (!c) { el.hidden = true; return; }
      var bars = c.bars || c.top || [], top = 0, occ = c.presentation === 'occurrence';
      bars.forEach(function (b, k) { if (b.p > bars[top].p) top = k; });
      el.innerHTML = '<a href="' + esc(dealUrl(c.definition_id, c.target_date)) + '"><div class="f-h"><b>' + esc(t('featH')) + '</b><span>' + esc(t(c.city)) + ' · ' + esc(dayWord(c.lead_days, c.target_date)) + ' ' + esc(occ ? t('rainQ') : t(c.variable_label)) + '</span></div>' +
        '<div class="f-big"><b>' + pctS(occ ? bars[0].p : bars[top].p) + '</b><span>' + esc(occ ? t('rainChance') : t(bars[top].text)) + '</span></div>' +
        '<div class="mbars sm" role="img" aria-label="' + esc(bars.map(function (b) { return t(b.text) + ' ' + pctS(b.p); }).join(', ')) + '">' + bars.map(function (b, k) { return '<i class="' + (k === top ? 'top' : '') + '" style="height:' + Math.max(4, Math.round(b.p * 100)) + '%"></i>'; }).join('') + '</div>' +
        '<div class="f-f"><span>' + esc(t('issued')) + '</span><b>' + esc(fmtAt(c.issued_at, c.utc_offset_hours, c.country)) + '</b></div></a>';
    }
    function drawStats() {
      var st = DATA.stats, el = $('#statband'); if (!el || !st) return;
      var cell = function (v, l, i) { return '<div><span class="sb-i">' + ico(i) + '</span><b>' + Number(v).toLocaleString(LANG === 'ko' ? 'ko-KR' : 'en-US') + '</b><span>' + esc(t(l)) + '</span></div>'; };
      el.innerHTML = cell(st.definitions, 'st_defs', 'rules') + cell(st.categories, 'st_cats', 'grid') + cell(st.today_cards, 'st_cards', 'today') + cell(st.scored, 'st_scored', 'score');
    }
    // 갈래 카드(그림 + 이름 + 개수): 누르면 아래 둘러보기를 그 갈래로 거른다. 프로 등급에서만 열리는 갈래는 요금제로
    var catG = '';
    function drawCats() {
      var el = $('#catgrid'); if (!el) return;
      var list = DATA.variables.map(function (v) { var n = (v.period ? DATA.period_cards : DATA.cards).filter(function (c) { return c.category === v.key; }).length; return { key: v.key, label: v.label, period: v.period, n: n }; })
        .concat((DATA.pro_locked || []).filter(function (x) { return !DATA.variables.some(function (v) { return v.key === x.key; }); }).map(function (x) { return { key: x.key, label: x.label, locked: true, period: true }; }));
      el.innerHTML = list.filter(function (x) { return !catG || (catG === 'period') === !!x.period; }).map(function (x) {
        return '<a class="ccard fx" href="' + (x.locked ? 'plans.html' : '#browse') + '" data-v="' + esc(x.key) + '"' + (x.locked ? ' data-locked="1"' : '') + '><span class="cc-m"><img src="assets/img/cat/' + esc(x.key) + '.webp" alt="" loading="lazy" decoding="async"></span>' +
          '<span class="cc-f"><span class="cc-t">' + catIco(x.key) + esc(t(x.label)) + '</span>' + (x.locked ? '<span class="chip">' + ico('lock') + esc(t('proOnlyChip')) + '</span>' : '<span class="cc-n">' + x.n + esc(t('sheetsN')) + '</span>') + '<span class="cc-a">' + ico('arrow') + '</span></span></a>';
      }).join('');
      $$('#catgrid .ccard').forEach(function (a) { if (a.dataset.locked) return; a.onclick = function (e) { e.preventDefault(); state.v = a.dataset.v; sess.set('wf_var', state.v); $$('#var-chips [data-v]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.v === state.v)); }); drawCards(); $('#browse').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }; });
      $$('#cat-tabs [data-g]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.g === catG)); b.onclick = function () { catG = b.dataset.g; drawCats(); }; });
    }
    function load() {
      $('#cards').innerHTML = '<p class="say">' + esc(t('loading')) + '</p>';
      api('/api/today', { lead: state.lead }).then(function (d) {
        DATA = d; state.lead = d.lead;
        $('#leads').innerHTML = d.leads.map(function (x) { return '<button type="button" data-lead="' + x + '" aria-pressed="' + (x === d.lead ? 'true' : 'false') + '">' + esc(leadLabel(x)) + '</button>'; }).join('') + ' ' + help('lead');
        $$('#leads [data-lead]').forEach(function (b) { b.onclick = function () { state.lead = b.dataset.lead; sess.set('wf_lead', state.lead); load(); }; });
        $('#var-chips').innerHTML = '<button type="button" data-v="" aria-pressed="' + (!state.v) + '">' + esc(t('all')) + '</button>' + '<button type="button" data-v="*fav" aria-pressed="' + (state.v === '*fav') + '">★ ' + esc(t('favChip')) + ' <span class="num">' + fav.all().length + '</span></button>' + d.variables.map(function (v) { return '<button type="button" data-v="' + v.key + '" aria-pressed="' + (state.v === v.key) + '">' + catIco(v.key) + esc(t(v.label)) + '</button>'; }).join('');
        $$('#var-chips [data-v]').forEach(function (b) { b.onclick = function () { state.v = b.dataset.v; sess.set('wf_var', state.v); $$('#var-chips [data-v]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); drawCards(); }; });
        var cityList = d.cities.slice(); (d.period_cards || []).forEach(function (c) { if (!cityList.some(function (x) { return x.en === c.city.en; })) cityList.push({ en: c.city.en, ko: c.city.ko }); });
        $('#city-sel').innerHTML = '<option value="">' + esc(t('allCities')) + '</option>' + cityList.map(function (c) { return '<option value="' + esc(c.en) + '"' + (state.city === c.en ? ' selected' : '') + '>' + esc(LANG === 'ko' ? c.ko : c.en) + '</option>'; }).join('');
        $('#city-sel').onchange = function (e) { state.city = e.target.value; sess.set('wf_city', state.city); drawCards(); };
        $$('#tile-day [data-day]').forEach(function (b) { b.onclick = function () { state.day = Number(b.dataset.day); sess.set('wf_day', String(state.day)); drawTiles(); }; });
        $('#cycle').textContent = d.free_rules ? t('freeRule', { n: d.free_rules.city_limit, h: d.free_rules.delay_hours }) : '';
        drawTiles(); drawCards(); drawFeat(); drawStats(); drawCats(); drawMovers();
        var notes = '';
        if (d.pro_locked && d.pro_locked.length) notes += '<p class="notice">' + esc(t('proLocked', { c: d.pro_locked.map(function (x) { return t(x.label); }).join(' · ') })) + '</p>';
        if (d.hidden && d.free_rules) notes += '<p class="notice">' + esc(t('hiddenFree', { n: d.free_rules.city_limit, h: d.free_rules.delay_hours, k: d.hidden.cities })) + '</p>';
        (d.paused || []).forEach(function (p) { notes += '<p class="notice"><span class="sig bad">' + esc(t('paused')) + '</span> ' + esc(t(p.definition.brief)) + ' · ' + esc(leadLabel(p.lead_days)) + ' — ' + esc(t(p.reason)) + '</p>'; });
        $('#home-notes').innerHTML = notes;
      }).catch(function (e) { fail($('#cards'), e); });
    }
    load();
  }
  // 모아보기 카드(운용현황판 형식): 머리(판정 표시 · 제목 · 곁글) → 큰 숫자 → 구간 막대 → 짧은 선 → 요점 줄
  var CAT_ICO = { tmax: 'tup', tmin: 'tdown', rain_day: 'drop', rain_month: 'drop', snow_month: 'snow', climate: 'globe', energy: 'flame', ag: 'leaf', asia: 'city' };
  function catIco(c) { return CAT_ICO[c] ? ico(CAT_ICO[c]) : ''; }
  function sdot(sg) { return sg ? '<span class="sdot ' + esc(sg.level) + '" title="' + esc(t(sg.text)) + '" aria-label="' + esc(t(sg.text)) + '"></span>' : '<span class="sdot none" aria-hidden="true"></span>'; }
  function mcard(c, per) {
    var occ = c.presentation === 'occurrence', th = c.presentation === 'thresholds', bars = c.bars || c.top || [];
    var top = 0; bars.forEach(function (b, k) { if (b.p > bars[top].p) top = k; });
    var what = occ ? t('rainQ') : per ? (c.dd_kind ? t(c.kind_label) : t(c.variable === 'snow' ? 'snowTot' : 'precipTot')) : t(c.variable_label);
    var when = per ? hzLabel(c.horizon, c.period_kind) : dayWord(c.lead_days, c.target_date);
    var title = t(c.city) + ' · ' + when + ' ' + what;
    var big, bigL;
    if (occ) { big = pctS(bars[0].p); bigL = t('rainChance'); top = 0; }
    else if (th) { big = c.quantiles_text ? c.quantiles_text.q50 : c.quantiles.q50 + unitS(c.unit); bigL = t('median'); top = -1; }
    else { big = pctS(bars[top].p); bigL = t(bars[top].text); }
    var chart = '<div class="mbars" role="img" aria-label="' + esc(bars.map(function (b) { return t(b.text) + ' ' + pctS(b.p); }).join(', ')) + '">' + bars.map(function (b, k) {
      return '<i class="' + (k === top ? 'top' : '') + '" style="height:' + Math.max(3, Math.round(b.p * 100)) + '%"></i>'; }).join('') + '</div>' +
      '<div class="maxis"><span>' + esc(occ ? t('wet') : t(bars[0].text)) + '</span><span>' + esc(occ ? t('dry') : t(bars[bars.length - 1].text)) + '</span></div>';
    var q = c.quantiles_text, line1 = occ ? esc(t('traceZero')) :
      (q ? esc(t('median')) + ' <b>' + esc(q.q50) + '</b> · 80% <b>' + esc(q.q10) + '–' + esc(q.q90) + '</b>' : c.quantiles ? esc(t('median')) + ' <b>' + esc(c.quantiles.q50 + unitS(c.unit)) + '</b>' : '');
    if (c.score && c.score.bss != null) line1 += ' · BSS <b class="v-' + esc(c.score.signal.level) + '">' + f2(c.score.bss) + '</b>';
    var line2 = esc(t(c.brief)) + ' · ' + (per && c.observed_days != null ? esc(t('obsDays', { o: c.observed_days, r: c.remaining_days })) : esc(t('issued')) + ' ' + esc(fmtAt(c.issued_at, c.utc_offset_hours, c.country)));
    var chips = (c.lock != null ? '<span class="chip">' + esc(t('locked')) + '</span>' : '') + (c.proxy ? '<span class="chip">' + esc(t('proxy')) + '</span>' : '') + (c.weights_note ? '<span class="chip">' + esc(t('exWeights')) + '</span>' : '') + (c.crops ? '<span class="chip">' + esc(t(c.crops)) + '</span>' : '');
    return '<a class="mcard fx" href="' + esc(c.period_kind === 'd15' ? 'gas.html?def=' + encodeURIComponent(c.definition_id) : dealUrl(c.definition_id, c.target_date)) + '"><div class="mc-h">' + sdot(c.score && c.score.signal) + '<span class="mc-t">' + esc(title) + '</span><span class="mc-m">' + (fav.has(c.definition_id) ? '<span class="favmark" title="' + esc(t('favChip')) + '">★</span>' : '') + catIco(c.category) + esc(c.code || cityCode(c.city)) + '</span></div>' +
      '<div class="mc-big"><b>' + esc(big) + '</b><span>' + esc(bigL) + '</span></div>' + chart +
      '<div class="mc-f"><p>' + line1 + '</p><p class="muted">' + line2 + '</p>' + (chips ? '<p class="mc-chips">' + chips + '</p>' : '') + '</div></a>';
  }
  function dealCard(c) { return mcard(c, false); }
  function ddCard(c) { return mcard(c, true); }

  // ── 확률표 자세히 ──
  function renderDeal() {
    var q = new URLSearchParams(location.search);
    api('/api/deal', { def: q.get('def') || '', date: q.get('date') || '' }).then(function (d) {
      var df = d.definition, u = unitS(df.unit), isDD = df.group === 'period', occ = df.presentation === 'occurrence', fv = function (v) { return fmtU(v, df.unit); };
      if (d.locked || d.empty) { $('#deal-head').innerHTML = '<p class="notice">' + esc(d.locked ? t(d.locked.reason) : t('none')) + '</p>'; $$('.panel').forEach(function (p) { p.hidden = true; }); return; }
      var cur = d.current, qv = cur.quantiles || {}, sc = d.score;
      var what = df.kind_label ? t(df.kind_label) : df.precip_kind ? (occ ? t('rainQ') : t(df.precip_kind === 'snow' ? 'snowTot' : 'precipTot')) : t(df.variable_label);
      var title = isDD ? t(df.city) + ' · ' + fmtDay(cur.period.start) + '–' + fmtDay(cur.period.end) + ' ' + what : t(df.city) + ' · ' + fmtDay(d.target_date) + ' ' + what;
      document.title = title + ' · ' + document.title.split(' · ').pop();
      var pNow = occ ? cur.bins[1].p : null, pPrev = occ && d.history.length > 1 ? d.history[d.history.length - 2].probs[1] : null;
      var ch = occ ? (pPrev != null ? '<span class="delta">' + (Math.round((pNow - pPrev) * 100) === 0 ? esc(t('noChange')) : (pNow > pPrev ? '▲ ' : '▼ ') + Math.abs(Math.round((pNow - pPrev) * 100)) + '%p ' + esc(t('sincePrev'))) + '</span>' : '') :
        d.change ? '<span class="delta">' + (d.change.q50 === 0 ? esc(t('noChange')) : (d.change.q50 > 0 ? '▲ ' : '▼ ') + esc(fv(Math.abs(d.change.q50))) + ' ' + esc(t('sincePrev'))) + '</span>' : '';
      $('#deal-head').innerHTML = '<div class="dhead"><span class="code lg" aria-hidden="true">' + esc(cityCode(df.city)) + '</span><div><div class="kick">' + catIco(df.category) + esc(isDD ? t(df.period_label) + ' · ' + what : what + ' · ' + df.station) + '</div><h1>' + esc(title) + ' <button type="button" class="favbtn" id="favbtn" aria-pressed="' + fav.has(df.id) + '" aria-label="' + esc(fav.has(df.id) ? t('favDel') : t('favAdd')) + '" title="' + esc(fav.has(df.id) ? t('favDel') : t('favAdd')) + '">' + (fav.has(df.id) ? '★' : '☆') + '</button></h1><div class="deal-s">' + esc(t(df.line)) + '</div>' + (df.crops ? '<p class="mc-chips"><span class="chip">' + ico('leaf') + esc(t(df.crops)) + '</span></p>' : '') + '</div>' +
        (df.category ? '<span class="dh-m" aria-hidden="true"><img src="assets/img/cat/' + esc(df.category) + '.webp" alt="" decoding="async"></span>' : '') + '</div>' +
        '<div class="dates">' + d.other_dates.map(function (x) { return '<a class="chip' + (x === d.target_date ? ' accent' : '') + '" href="' + esc(dealUrl(df.id, x)) + '">' + esc(fmtDay(x)) + '</a>'; }).join('') + '</div>' +
        (occ ? '<div class="stat-row"><div class="stat"><div class="v">' + pctS(pNow) + ch + '</div><div class="l">' + esc(t('rainP')) + '</div></div>' :
        '<div class="stat-row"><div class="stat"><div class="v">' + esc(fv(qv.q50)) + ch + '</div><div class="l">' + esc(t('median')) + ' · ' + esc(t('range80')) + ' ' + esc(fv(qv.q10)) + '–' + esc(fv(qv.q90)) + '</div></div>') +
        '<div class="stat"><div class="l">' + esc(t('issued')) + ' ' + esc(fmtAt(cur.issued_at, df.utc_offset_hours, df.country)) + ' · ' + esc(isDD ? hzLabel(cur.horizon, df.period) : t('lead') + ' ' + leadLabel(cur.lead_days)) + '</div>' +
        (isDD && cur.observed_days != null ? '<div class="l">' + esc(t('obsDays', { o: cur.observed_days, r: cur.remaining_days })) + ' ' + help('lock') + '</div>' : '') +
        (cur.method && cur.method.lock != null ? '<div class="l">' + esc(t('lockNote', { v: cur.method.lock + u })) + ' ' + help('lock') + '</div>' : '') + '</div>' +
        (sc ? '<div class="stat">' + sig(sc.signal) + ' <span class="l num">BSS ' + f2(sc.bss) + ' · ' + esc(t('samples')) + ' ' + sc.n + '</span> ' + help('bss') + '</div>' : '') +
        (cur.sample_data ? '<span class="chip">' + esc(t('sampleNums')) + '</span>' : '') + '</div>';
      var fb = $('#favbtn'); if (fb) fb.onclick = function () { var on = fav.toggle(df.id); fb.textContent = on ? '★' : '☆'; fb.setAttribute('aria-pressed', String(on)); fb.title = t(on ? 'favDel' : 'favAdd'); fb.setAttribute('aria-label', fb.title); };
      // 확률 흐름: 발행마다 중앙값과 10~90% 범위
      $('#flow-sum').textContent = d.history.length + t('issuesN');
      flowChart($('#flow'), d.history, fv, isDD ? df.utc_offset_hours : null, occ);
      $('#flow-note').textContent = t('flowNote');
      // 구간별 확률(지난 발행 대비 변화)
      var prev = d.history.length > 1 ? d.history[d.history.length - 2] : null, top = 0;
      cur.bins.forEach(function (b, k) { if (b.p > cur.bins[top].p) top = k; });
      $('#bins-sum').textContent = df.presentation === 'thresholds' ? t('axisTh') : '';
      var rows = cur.bins.map(function (b, k) { return { text: b.text, p: b.p, dp: prev && prev.probs[k] != null ? b.p - prev.probs[k] : null, top: k === top }; });
      if (df.presentation === 'thresholds' && cur.exceed) rows = cur.exceed.map(function (e) { return { text: e.text, p: e.p, dp: null, top: false }; });
      $('#bins').innerHTML = '<div class="btable">' + rows.map(function (r) {
        return '<div class="bline' + (r.top ? ' top' : '') + '"><span>' + esc(t(r.text)) + '</span><span class="bar"><i style="width:' + Math.round(r.p * 100) + '%"></i></span><span class="pv">' + pctS(r.p) + '</span><span class="dv">' + (r.dp == null ? '' : (r.dp > 0.004 ? '▲ ' : r.dp < -0.004 ? '▼ ' : '') + Math.abs(Math.round(r.dp * 100)) + '%p') + '</span></div>';
      }).join('') + '</div>' + (prev ? '<p class="say" style="font-size:var(--t-xs);margin-top:8px">' + esc(t('vsPrev', { at: fmtAt(prev.issued_at, df.utc_offset_hours, df.country) })) + '</p>' : '');
      var bw = cur.bins.length > 2 && cur.bins[1].lo != null && cur.bins[1].hi != null ? cur.bins[1].hi - cur.bins[1].lo + 1 : null;
      if (occ) { $('#calc').closest('.panel').hidden = true; } else calcBox($('#calc'), cur.cdf, df, bw);
      // 날짜별 기여(기간 합계): 끝난 날 고정 · 남은 날 예보 평균
      if (d.daily && d.daily.length) {
        var mx = Math.max.apply(null, d.daily.map(function (x) { return x.value; }).concat([0.0001])), so = 0, sf = 0;
        d.daily.forEach(function (x) { if (x.observed) so += x.value; else sf += x.value; });
        var r1 = function (v) { return fv(Math.round(v * 10) / 10); }, nO = d.daily.filter(function (x) { return x.observed; }).length, nF = d.daily.length - nO;
        // 기간 평균 정의(전지구 기온)는 더하지 않고 평균으로 말한다
        var sumTxt = df.aggregate === 'mean' ? t('dailyMean', { n: nO, a: nO ? r1(so / nO) : '—', m: nF, b: nF ? r1(sf / nF) : '—', c: r1((so + sf) / d.daily.length) }) : t('dailySum', { a: r1(so), b: r1(sf), c: r1(so + sf) });
        $('#d-daily-wrap').innerHTML = '<section class="panel" data-fid="d-daily"><div class="panel-h"><h2>' + ico('score') + esc(t('dailyH')) + '</h2><span class="sum"></span><button type="button" class="ibtn fold" aria-expanded="true" aria-label="fold">' + ico('chev') + '</button></div><div class="panel-b">' +
          '<div class="dbars" role="img" aria-label="' + esc(d.daily.map(function (x) { return x.date.slice(5) + ' ' + x.text; }).join(', ')) + '">' + d.daily.map(function (x) { return '<i class="' + (x.observed ? 'o' : 'f') + '" style="height:' + Math.max(2, Math.round(x.value / mx * 100)) + '%" title="' + esc(x.date + ' · ' + x.text) + '"></i>'; }).join('') + '</div>' +
          '<div class="maxis"><span>' + esc(fmtDay(d.daily[0].date)) + '</span><span>' + esc(fmtDay(d.daily[d.daily.length - 1].date)) + '</span></div>' +
          '<p class="dlegend"><span class="k o"></span>' + esc(t('dailyObs')) + ' <span class="k f"></span>' + esc(t('dailyFc')) + '</p>' +
          '<p class="say" style="font-size:var(--t-xs)">' + esc(sumTxt) + '</p></div></section>';
        wirePanels($('#d-daily-wrap'));
      }
      // 같은 날 다른 판정 자료
      if (d.compare.length > 1) {
        $('#d-compare-wrap').innerHTML = '<section class="panel" data-fid="d-cmp"><div class="panel-h"><h2>' + ico('compare') + esc(t('compareH')) + '</h2><span class="sum"></span><button type="button" class="ibtn fold" aria-expanded="true" aria-label="fold">' + ico('chev') + '</button></div><div class="panel-b"><div class="chart" id="cmp"></div><p class="say" style="font-size:var(--t-xs)">' + esc(t('compareSay')) + ' ' + help('def') + '</p></div></section>';
        compareChart($('#cmp'), d.compare);
        if (d.compare_stats && d.compare_stats.length) {
          var sg = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + fv(Math.abs(v)); };
          $('#cmp').insertAdjacentHTML('afterend', '<div class="h3">' + esc(t('diffH')) + '</div><div class="rules">' + d.compare_stats.map(function (x) { return '<div class="rule"><span class="chip">' + esc(t(x.brief)) + ' − ' + esc(t(df.brief)) + '</span><span class="num">' + esc(t('diffRow', { m: sg(x.mean), s: fv(x.sd), p: pctS(x.same_share), n: x.n })) + '</span></div>'; }).join('') + '</div>');
        }
        wirePanels($('#d-compare-wrap'));
      }
      // 판정 규칙
      var kv = [[t('k_city'), t(df.city) + ' · ' + t(df.station_name) + ' (' + df.station + ')'], [t('k_meas'), df.measurement ? t(df.measurement) : '—'], [t('k_day'), t(df.day_window)], [t('k_min'), df.report_minutes ? t(df.report_minutes) : '—'],
        [t('k_res'), df.report_chain ? t(df.report_chain) : t(df.rounding)], [t('k_src'), t(df.source_report)], [t('k_fin'), t(df.finalized_at_rule)], [t('k_rev'), t(df.revision_rule)], [t('k_score'), df.scoring_source ? t(df.scoring_source) : '—']];
      if (df.aggregate === 'mean') kv = [[t('period'), t(df.period_label)], [t('baseP'), t(df.baseline)], [t('k_meas'), t(df.measurement)], [t('k_res'), t(df.rounding)], [t('k_src'), t(df.source_report)], [t('k_fin'), t(df.finalized_at_rule)], [t('k_rev'), t(df.revision_rule)], [t('k_score'), t(df.scoring_source)], ['', t('ddNote')]];
      else if (isDD && df.components) kv = [[t('period'), t(df.period_label)], [t('baseT'), df.base_temp + '°' + (df.temp_unit || 'F') + (df.cap_temp ? ' · ' + (LANG === 'ko' ? '상한 ' : 'cap ') + df.cap_temp + '°' + (df.temp_unit || 'F') : '')], [t('comps'), df.components.map(function (c) { return t(c.city) + ' ' + c.station + (df.components.length > 1 ? ' ' + Math.round(c.weight * 100) + '%' : ''); }).join(' · ') + (df.weights_note ? ' (' + t('exWeights') + ')' : '')],
        [t('k_meas'), t(df.measurement)], [t('k_day'), t(df.day_window)], [t('k_src'), t(df.source_report)], [t('k_fin'), t(df.finalized_at_rule)], [t('k_rev'), t(df.revision_rule)], [t('k_score'), t(df.scoring_source)], ['', t('ddNote')]];
      var cc = d.contract_column;
      $('#rules-box').innerHTML = '<dl class="kv">' + kv.map(function (p) { return '<dt>' + esc(p[0]) + '</dt><dd>' + esc(p[1]) + '</dd>'; }).join('') +
        (cc ? '<dt>' + esc(cc.label) + '</dt><dd>' + cc.rows.map(function (r) { return esc(r.venue + ' · ' + r.series) + (r.verified_at ? '' : ' <span class="muted">(' + esc(cc.unverified) + ')</span>') + (r.note ? '<br><span class="muted">' + esc(r.note) + '</span>' : ''); }).join('<br>') + '</dd>' : '') + '</dl>' +
        '<div class="h3">' + esc(t('evid')) + '</div><div class="rules">' + df.evidence.map(function (e) { return '<div class="rule">' + evChip(e.status) + '<span>' + esc(t(e.rule)) + '</span></div>'; }).join('') + '</div>' +
        (df.history.length ? '<div class="h3">' + esc(t('hist')) + '</div><div class="rules">' + df.history.map(function (h) { return '<div class="rule"><span class="chip num">' + esc(h.date) + '</span><span>' + esc(t(h.note)) + '</span></div>'; }).join('') + '</div>' : '') +
        '<p class="say" style="margin-top:12px"><a href="registry.html">' + esc(t('allDefs')) + '</a></p>';
      // 성적
      $('#skill').innerHTML = (sc ? '<p>' + sig(sc.signal) + ' <span class="num">BSS ' + f2(sc.bss) + ' · Brier ' + (sc.brier == null ? '—' : sc.brier.toFixed(3)) + ' · ' + esc(t('mae')) + ' ' + (sc.mae == null ? '—' : fv(Math.round(sc.mae * 10) / 10)) + '</span></p><p style="margin-top:6px">' + esc(t('rawEffect')) + ' ' + sig(sc.raw_signal) + ' <span class="num">' + f2(sc.bss_raw) + '</span> ' + help('raw') + '</p>' : '') +
        '<div class="seg" style="margin-top:12px">' + d.score_row.map(function (r) { return '<a class="sig ' + esc(r.signal.level) + '" href="scorecard.html#cell-' + esc(df.id) + '-' + r.lead_days + '">' + esc(r.horizon ? hzLabel(r.horizon, df.period) : leadLabel(r.lead_days)) + ' ' + f2(r.bss) + (r.periods ? ' · ' + r.periods + t('periodsN') : '') + '</a>'; }).join('') + '</div>' +
        (d.verification ? '<p class="say" style="margin-top:10px">' + esc(t('observed')) + ' <b>' + esc(fv(d.verification.observed)) + '</b>' + (d.verification.proxy ? ' · ' + esc(t('proxy')) : '') + (d.verification.revision ? ' · ' + esc(d.verification.revision.counted ? t('revCounted') : t('revIgnored')) : '') + '</p>' : '');
      // 발행 기록
      $('#iss-sum').textContent = d.history.length;
      var cols = [t('issued'), t('lead'), t('median'), t('range80'), t('status'), t('fp')];
      $('#d-iss-t thead').innerHTML = '<tr>' + cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>';
      $('#d-iss-t tbody').innerHTML = d.history.slice().reverse().map(function (h) {
        var v = [fmtAt(h.issued_at, df.utc_offset_hours, df.country), h.horizon ? hzLabel(h.horizon, df.period) : leadLabel(h.lead_days), (occ ? pctS(h.probs[1]) : h.q50 == null ? '—' : fv(h.q50)), (occ ? '—' : h.q10 == null ? '—' : fv(h.q10) + '–' + fv(h.q90)), t(h.status)];
        return '<tr>' + v.map(function (x, k) { return '<td data-l="' + esc(cols[k]) + '" class="num">' + esc(x) + '</td>'; }).join('') + '<td data-l="' + esc(cols[5]) + '"><span class="mono">' + esc(h.fingerprint_sha256.slice(0, 16)) + '…</span></td></tr>';
      }).join('');
    }).catch(function (e) { fail($('#deal-head'), e); });
  }
  function flowChart(el, hist, fv, ddOff, occ) {
    if (occ) hist = hist.map(function (h) { var p = Math.round((h.probs[1] || 0) * 1000) / 10; return Object.assign({}, h, { q10: p, q50: p, q90: p }); });
    var u = '', fmt = occ ? function (v) { return Math.round(v) + '%'; } : fv;
    var xl = function (h) { return ddOff != null ? fmtDay(new Date(Date.parse(h.issued_at) + ddOff * 3600e3).toISOString().slice(0, 10)) : leadLabel(h.lead_days); };
    var W = widthOf(el, 640), H = 220, m = { l: 40, r: 16, t: 14, b: 28 };
    var s = svgIn(el, W, H, hist.map(function (h) { return xl(h) + ' ' + fmt(h.q50); }).join(', '));
    var every = Math.max(1, Math.ceil(hist.length / 8));
    var x = d3.scalePoint().domain(hist.map(function (h) { return h.id; })).range([m.l, W - m.r]).padding(0.4);
    var lo = occ ? 0 : d3.min(hist, function (h) { return h.q10; }) - 1, hi = occ ? 100 : d3.max(hist, function (h) { return h.q90; }) + 1;
    if (ddOff != null && lo < 0) { lo = 0; hi = Math.max(hi, 10); }      // 도일 · 기간 합계는 0 아래가 없다(겨울 생육 도일처럼 0 에 몰린 분포)
    var y = d3.scaleLinear().domain([lo, hi]).nice().range([H - m.b, m.t]);
    var g = s.append('g').attr('class', 'grid');
    y.ticks(5).forEach(function (v) { g.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(v)).attr('y2', y(v)); g.append('text').attr('x', m.l - 6).attr('y', y(v) + 4).attr('text-anchor', 'end').text(occ ? v + '%' : String(fmt(v)).replace(/ .*/, '')); });
    // 가로축 글: 같은 글이 이어지면(하루 여러 번 발행) 마지막 것만 적는다
    var marks = []; hist.forEach(function (h, k) { var last = hist.length - 1; if ((k % every === 0 && last - k >= every / 2) || k === last) marks.push(k); });
    marks.forEach(function (k, j) { var tx = xl(hist[k]); if (j < marks.length - 1 && xl(hist[marks[j + 1]]) === tx) return; s.append('text').attr('x', x(hist[k].id)).attr('y', H - 8).attr('text-anchor', 'middle').text(tx); });
    s.append('path').datum(hist).attr('fill', 'currentColor').attr('class', 'acc').style('opacity', 0.14).attr('stroke', 'none')
      .attr('d', d3.area().x(function (h) { return x(h.id); }).y0(function (h) { return y(h.q10); }).y1(function (h) { return y(h.q90); }));
    var line = s.append('path').datum(hist).style('fill', 'none').attr('class', 'acc').attr('stroke-width', 2.5).attr('d', d3.line().x(function (h) { return x(h.id); }).y(function (h) { return y(h.q50); }));
    if (motionOn()) { var L = line.node().getTotalLength(); line.attr('stroke-dasharray', L + ' ' + L).attr('stroke-dashoffset', L).transition().duration(900).ease(d3.easeCubicOut).attr('stroke-dashoffset', 0); }
    hist.forEach(function (h, k) { s.append('circle').attr('class', 'dot').attr('cx', x(h.id)).attr('cy', y(h.q50)).attr('r', k === hist.length - 1 ? 5.5 : hist.length > 12 ? 2 : 3.5); });
    var last = hist[hist.length - 1]; s.append('text').attr('class', 'lbl').attr('x', x(last.id)).attr('y', y(last.q50) - 10).attr('text-anchor', 'end').text(fmt(last.q50));
  }
  // 구간 확률 계산: 발행 때 고정한 누적 확률로 어떤 구간이든 다시 센다(모든 이용자에게 같은 값)
  function calcBox(el, cdf, df, binW) {
    if (!cdf) { el.innerHTML = '<p class="say">—</p>'; return; }
    var st = cdf.step || 1, u = unitS(df.unit), sc = UNITS[df.unit] ? UNITS[df.unit].s : 1, per = df.group === 'period', w = per ? (binW || st * 5) : df.unit === 'C' ? 1 : 2;
    var lab = function (a, b) { return sc > 1 ? fmtU(a, df.unit).replace(u, '') + '~' + fmtU(b + 1, df.unit) : a + (w > 1 ? '~' + b : '') + u; };
    var P = function (v) { if (v <= cdf.from) return 0; var i = Math.floor((v - cdf.from) / st + 1e-9) - 1; return i < 0 ? 0 : i >= cdf.le.length ? 1 : cdf.le[i]; };
    var F = function (k) { return P(k + 1); };
    var range = function (a, b) { return Math.max(0, F(b) - F(a - 1)); };
    var lo = cdf.from, hi = cdf.from + cdf.le.length * st - 1;
    var grid = function (start) {
      var out = [], a = start; while (a + w - 1 < lo) a += w;
      for (; a <= hi; a += w) out.push({ a: a, b: a + w - 1, p: range(a, a + w - 1) });
      return out.filter(function (r) { return r.p >= 0.005; });
    };
    var parity = 0;
    var draw = function () {
      var rows = grid(per ? w * Math.floor(lo / w) : w === 2 ? (lo % 2 === 0 ? lo + parity : lo + 1 - parity) : lo), m = rows.reduce(function (x, r) { return r.p > x ? r.p : x; }, 0);
      $('#calc-grid', el).innerHTML = '<div class="btable">' + rows.map(function (r) { var tp = r.p === m; return '<div class="bline' + (tp ? ' top' : '') + '"><span class="num">' + esc(lab(r.a, r.b)) + '</span><span class="bar"><i style="width:' + Math.round(r.p * 100) + '%"></i></span><span class="pv">' + pctS(r.p) + '</span><span class="dv"></span></div>'; }).join('') + '</div>';
    };
    el.innerHTML = '<p class="say" style="margin-bottom:10px">' + esc(t('calcSay')) + '</p>' +
      (w === 2 && !per ? '<div class="seg sm" id="par" role="group"><button type="button" data-p="0" aria-pressed="true">' + esc(t('parEven')) + '</button><button type="button" data-p="1" aria-pressed="false">' + esc(t('parOdd')) + '</button></div>' : '') +
      '<div id="calc-grid" style="margin-top:10px"></div>' +
      '<div class="h3">' + esc(t('calcOwn')) + '</div><div class="calc-row" style="margin-top:8px"><select id="c-mode"><option value="rng">' + esc(t('cRange')) + '</option><option value="le">' + esc(t('cLe')) + '</option><option value="ge">' + esc(t('cGe')) + '</option></select>' +
      '<input id="c-a" type="number" inputmode="numeric" aria-label="from"><span id="c-sep">~</span><input id="c-b" type="number" inputmode="numeric" aria-label="to"><span>' + esc(u) + '</span><span class="calc-out" id="c-out">—</span></div>';
    var mid = Math.round(F(lo) >= 0.5 ? lo : cdf.from + (cdf.le.findIndex(function (v) { return v >= 0.5; }) + 1) * st - 1);
    $('#c-a', el).value = mid - (w === 2 ? 1 : 0); $('#c-b', el).value = mid;
    var upd = function () {
      var mode = $('#c-mode', el).value, a = parseInt($('#c-a', el).value, 10), b = parseInt($('#c-b', el).value, 10);
      $('#c-b', el).hidden = mode !== 'rng'; $('#c-sep', el).hidden = mode !== 'rng';
      var p = mode === 'le' ? (isNaN(a) ? null : F(a)) : mode === 'ge' ? (isNaN(a) ? null : 1 - F(a - 1)) : (isNaN(a) || isNaN(b) || b < a ? null : range(a, b));
      $('#c-out', el).textContent = p == null ? '—' : pctS(p);
    };
    ['c-mode', 'c-a', 'c-b'].forEach(function (id) { $('#' + id, el).addEventListener('input', upd); });
    $$('#par [data-p]', el).forEach(function (b) { b.onclick = function () { parity = Number(b.dataset.p); $$('#par [data-p]', el).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); draw(); }; });
    draw(); upd();
  }

  // ── 성적표 ──
  var SC = null;
  function tile(big, lbl, extra) { return '<div class="tile"><div class="big">' + big + '</div><div class="lbl">' + lbl + (extra || '') + '</div></div>'; }
  function renderScorecard() {
    var season = (location.search.match(/season=(\w+)/) || [])[1] || 'all';
    api('/api/scorecard', { season: season }).then(function (d) {
      SC = d;
      var sm = d.summary, share = sm.judged ? sm.bss_positive / sm.judged : null, tt = d.totals;
      $('#tiles').innerHTML =
        tile(sm.bss_positive + '<span class="of"> / ' + sm.judged + '</span>', esc(t('tShare')) + ' · ' + esc(t('tShareL', { t: Math.round(sm.target_share * 100) })) + ' ', share == null ? '' : ' ' + sig(sm.share_signal)) +
        tile(sm.raw_positive + '<span class="of"> / ' + sm.raw_cells + '</span>', esc(t('tRaw')) + ' ' + help('raw')) +
        tile(tt.scored + '<span class="of"> / ' + tt.issued + '</span>', esc(t('totals', { a: tt.issued, b: tt.scored, c: tt.pending, d: tt.missing }))) +
        tile(sm.few + ' · ' + sm.halted, esc(t('tFew')));
      var sel = $('#season');
      sel.innerHTML = '<option value="all">' + esc(t('all')) + '</option>' + d.seasons.map(function (s) { return '<option' + (s === d.season ? ' selected' : '') + '>' + s + '</option>'; }).join('');
      sel.onchange = function () { var q = new URLSearchParams(location.search); q.set('season', sel.value); location.search = q.toString(); };
      var leads = [], defs = [], tcells = d.cells.filter(function (c) { return c.group !== 'period'; }), dcells = d.cells.filter(function (c) { return c.group === 'period'; });
      tcells.forEach(function (c) { if (leads.indexOf(c.lead_days) < 0) leads.push(c.lead_days); if (defs.indexOf(c.definition_id) < 0) defs.push(c.definition_id); });
      leads.sort(function (a, b) { return a - b; });
      ddTable(dcells);
      $('#grid-sum').textContent = defs.length + ' × ' + leads.length;
      $('#grid thead').innerHTML = '<tr><th>' + esc(t('station')) + '</th>' + leads.map(function (L) { return '<th>' + esc(t('lead')) + ' ' + esc(leadLabel(L)) + '</th>'; }).join('') + '</tr>';
      $('#grid tbody').innerHTML = defs.map(function (id) {
        var row = tcells.filter(function (c) { return c.definition_id === id; }), first = row[0];
        return '<tr><td data-l="' + esc(t('station')) + '"><b>' + esc(t(first.brief)) + '</b><br><span class="muted mono">' + esc(id) + '</span></td>' + leads.map(function (L) {
          var c = row.filter(function (x) { return x.lead_days === L; })[0];
          if (!c) return '<td data-l="' + esc(leadLabel(L)) + '">—</td>';
          return '<td id="cell-' + esc(id) + '-' + L + '" data-l="' + esc(t('lead')) + ' ' + esc(leadLabel(L)) + '"><button type="button" class="cellbtn" data-cell="' + esc(id + '|' + L) + '" aria-pressed="false">' +
            sig(c.signal) + '<span class="num"><b>BSS ' + f2(c.bss) + '</b></span><span class="num muted" style="font-size:var(--t-xs)">' + esc(t('vsRaw')) + ' ' + f2(c.bss_raw) + '</span>' +
            '<span class="num muted" style="font-size:var(--t-xs)">Brier ' + (c.brier == null ? '—' : c.brier.toFixed(3)) + ' · ' + esc(t('samples')) + ' ' + c.n + ' · ' + (c.mae == null ? '—' : esc(fmtU(Math.round(c.mae * 10) / 10, c.unit))) + '</span>' +
            (c.backfilled_n ? '<span class="chip">' + esc(t('bfChip', { n: c.backfilled_n })) + '</span>' : '') + '</button></td>';
        }).join('') + '</tr>';
      }).join('');
      $('#legend').innerHTML = esc(t('legend', { b: t(d.baseline) }));
      $$('[data-cell]').forEach(function (b) { b.onclick = function () { showCell(b.dataset.cell); }; });
      var h = decodeURIComponent(location.hash.slice(1)), mm = /^cell-(.+)-(\d+)$/.exec(h);
      if (mm) { showCell(mm[1] + '|' + mm[2]); var el = document.getElementById(h); if (el) el.scrollIntoView({ block: 'center' }); } else $('#detail').innerHTML = '<p class="say">' + esc(t('chooseCell')) + '</p>';
      $('#bf-sum').textContent = d.backfilled.length;
      $('#bf thead').innerHTML = '<tr><th>' + esc(t('station')) + '</th><th>' + esc(t('target')) + '</th><th class="n">' + esc(t('lead')) + '</th><th class="n">' + esc(t('observed')) + '</th><th class="n">Brier</th><th class="n">' + esc(t('mae')) + '</th></tr>';
      $('#bf tbody').innerHTML = d.backfilled.length ? d.backfilled.map(function (r) {
        return '<tr><td data-l="' + esc(t('station')) + '">' + esc(t(r.brief)) + '</td><td data-l="' + esc(t('target')) + '" class="num">' + esc(r.target_date) + '</td><td data-l="' + esc(t('lead')) + '" class="n">' + esc(leadLabel(r.lead_days)) + '</td><td data-l="' + esc(t('observed')) + '" class="n">' + r.observed + '°' + esc(r.unit) + '</td><td data-l="Brier" class="n">' + (r.brier == null ? '—' : r.brier.toFixed(3)) + '</td><td data-l="' + esc(t('mae')) + '" class="n">' + (r.abs_error == null ? '—' : r.abs_error.toFixed(1)) + '</td></tr>';
      }).join('') : '<tr><td colspan="6" class="muted">—</td></tr>';
      $('#print-btn').onclick = function () { window.print(); };
    }).catch(function (e) { fail($('#grid tbody'), e); });
  }
  function ddTable(cells) {
    var el = $('#grid-dd'); if (!el) return;
    var panelEl = el.closest('.panel'); if (!cells.length) { panelEl.hidden = true; return; }
    var defs = []; cells.forEach(function (c) { if (defs.indexOf(c.definition_id) < 0) defs.push(c.definition_id); });
    $('#dd-sum').textContent = defs.length + ' × 2';
    $('#grid-dd thead').innerHTML = '<tr><th>' + esc(t('station')) + '</th><th>' + esc(t('hzCur')) + '</th><th>' + esc(t('hzNext')) + '</th></tr>';
    $('#grid-dd tbody').innerHTML = defs.map(function (id) {
      var row = cells.filter(function (c) { return c.definition_id === id; }), first = row[0];
      return '<tr><td data-l="' + esc(t('station')) + '"><b>' + esc(t(first.brief)) + '</b><br><span class="muted mono">' + esc(id) + '</span></td>' + [0, 1].map(function (L) {
        var c = row.filter(function (x) { return x.lead_days === L; })[0], lab = L === 0 ? t('hzCur') : t('hzNext');
        if (!c) return '<td data-l="' + esc(lab) + '"><span class="sig none">' + esc(t('pending')) + '</span></td>';
        return '<td id="cell-' + esc(id) + '-' + L + '" data-l="' + esc(lab) + '"><button type="button" class="cellbtn" data-cell="' + esc(id + '|' + L) + '" aria-pressed="false">' + sig(c.signal) +
          '<span class="num"><b>BSS ' + f2(c.bss) + '</b></span><span class="num muted" style="font-size:var(--t-xs)">' + esc(t('vsRaw')) + ' ' + f2(c.bss_raw) + ' · ' + c.periods + esc(t('periodsN')) + ' · ' + esc(t('samples')) + ' ' + c.n + '</span>' +
          '<span class="num muted" style="font-size:var(--t-xs)">' + esc(t('mae')) + ' ' + (c.mae == null ? '—' : esc(fmtU(Math.round(c.mae * 10) / 10, c.unit))) + '</span></button></td>';
      }).join('') + '</tr>';
    }).join('');
  }
  function showCell(key) {
    if (!SC) return;
    var p = key.split('|'), c = SC.cells.filter(function (x) { return x.definition_id === p[0] && String(x.lead_days) === p[1]; })[0];
    if (!c) return;
    $$('[data-cell]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cell === key ? 'true' : 'false'); });
    $('#detail-sum').textContent = t(c.brief) + ' · ' + (c.horizon ? hzLabel(c.horizon, c.period_kind) : leadLabel(c.lead_days));
    $('#detail').innerHTML = '<div class="split"><div><div class="chart" id="rel"></div><p class="say" style="font-size:var(--t-xs)">' + esc(t('rel')) + ' ' + help('rel') + '</p></div>' +
      '<div><p>' + sig(c.signal) + ' <span class="num">BSS ' + f2(c.bss) + '</span> ' + help('bss') + '</p><p style="margin-top:6px">' + esc(t('rawEffect')) + ' ' + sig(c.raw_signal) + ' <span class="num">' + f2(c.bss_raw) + '</span></p>' +
      '<dl class="kv" style="margin-top:12px"><dt>Brier</dt><dd class="num">' + (c.brier == null ? '—' : c.brier.toFixed(4)) + '</dd><dt>' + esc(t(SC.baseline)) + '</dt><dd class="num">' + (c.brier_ref == null ? '—' : c.brier_ref.toFixed(4)) + '</dd>' +
      '<dt>RPS</dt><dd class="num">' + (c.rps == null ? '—' : c.rps.toFixed(4)) + '</dd><dt>' + esc(t('mae')) + '</dt><dd class="num">' + (c.mae == null ? '—' : esc(fmtU(Math.round(c.mae * 100) / 100, c.unit))) + '</dd><dt>' + esc(t('samples')) + '</dt><dd class="num">' + c.n + '</dd></dl>' +
      (c.halted ? '<p class="notice">' + esc(t(c.halt_reason)) + '</p>' : '') +
      '<div class="h3">' + esc(t('weekly')) + '</div><div class="chart" id="wk"></div></div></div>';
    relChart($('#rel'), c.reliability); weekChart($('#wk'), c.weekly);
  }

  // ── 관측 정의 ──
  function evChip(st) { return st === 'opened' ? '<span class="chip accent">' + esc(t('ev_opened')) + '</span>' : st === 'snippet' ? '<span class="chip">' + esc(t('ev_snippet')) + '</span>' : '<span class="sig warn">' + esc(t('ev_unverified')) + '</span>'; }
  function renderRegistry() {
    api('/api/registry').then(function (d) {
      var cc = d.contract_column, links = {};
      if (cc) cc.rows.forEach(function (r) { (links[r.definition_id] = links[r.definition_id] || []).push(r); });
      $('#defs').innerHTML = d.definitions.map(function (x, i) {
        var kv = [[t('k_city'), t(x.city) + ' · ' + t(x.station_name) + ' (' + x.station + ')'], [t('k_meas'), x.measurement ? t(x.measurement) : '—'], [t('k_day'), t(x.day_window)],
          [t('k_min'), x.report_minutes ? t(x.report_minutes) : '—'], [t('k_res'), x.report_chain ? t(x.report_chain) : t(x.rounding)], [t('k_src'), t(x.source_report)],
          [t('k_fin'), t(x.finalized_at_rule)], [t('k_rev'), t(x.revision_rule)], [t('k_score'), (x.scoring_source ? t(x.scoring_source) : '—') + (x.proxy ? ' <span class="chip">' + esc(t('proxy')) + '</span>' : '')]];
        if (x.grid_point !== undefined) kv.push([t('k_grid'), x.grid_point ? esc(x.grid_point) : '<span class="sig warn">' + esc(t('k_tbc')) + '</span>']);
        if (cc && links[x.id]) kv.push([cc.label, links[x.id].map(function (r) { return esc(r.venue + ' · ' + r.series) + (r.verified_at ? '' : ' <span class="muted">(' + esc(cc.unverified) + ')</span>') + (r.note ? '<br><span class="muted">' + esc(r.note) + '</span>' : ''); }).join('<br>')]);
        return '<section class="panel fx" data-fid="def-' + esc(x.id) + '" style="--d:' + (0.05 * i).toFixed(2) + 's"><div class="panel-h"><h2>' + ico('rules') + esc(t(x.brief)) + '</h2><span class="sum mono">' + esc(x.id) + '</span><button type="button" class="ibtn fold" aria-expanded="true" aria-label="fold">' + ico('chev') + '</button></div>' +
          '<div class="panel-b"><dl class="kv">' + kv.map(function (p) { return '<dt>' + esc(p[0]) + '</dt><dd>' + (p[1].indexOf('<') >= 0 ? p[1] : esc(p[1])) + '</dd>'; }).join('') + '</dl>' +
          '<div class="h3">' + esc(t('evid')) + '</div><div class="rules">' + x.evidence.map(function (e) { return '<div class="rule">' + evChip(e.status) + '<span>' + esc(t(e.rule)) + '</span></div>'; }).join('') + '</div>' +
          (x.history.length ? '<div class="h3">' + esc(t('hist')) + '</div><div class="rules">' + x.history.map(function (h) { return '<div class="rule"><span class="chip num">' + esc(h.date) + '</span><span>' + esc(t(h.note)) + '</span></div>'; }).join('') + '</div>' : '') +
          '</div></section>';
      }).join('');
      var cols = [t('station'), t('k_meas'), t('k_day'), t('k_min'), t('k_res'), t('k_score')];
      $('#reg-tbl thead').innerHTML = '<tr>' + cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>';
      $('#reg-tbl tbody').innerHTML = d.definitions.map(function (x) {
        var v = [t(x.brief), x.measurement ? t(x.measurement) : '—', t(x.day_window), x.report_minutes ? t(x.report_minutes) : '—', x.report_chain ? t(x.report_chain) : t(x.rounding), (x.scoring_source ? t(x.scoring_source) : '—')];
        return '<tr>' + v.map(function (c, i) { return '<td data-l="' + esc(cols[i]) + '">' + esc(c) + '</td>'; }).join('') + '</tr>';
      }).join('');
      $('#reg-note').textContent = t('regNote') + (cc ? ' ' + cc.note : '');
      wirePanels($('#defs'));
    }).catch(function (e) { fail($('#defs'), e); });
  }

  // ── 발행 기록 ──
  var ARC = { off: 0, lim: 40, def: '' };
  function canonical(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
    return '{' + Object.keys(v).filter(function (k) { return v[k] !== undefined; }).sort().map(function (k) { return JSON.stringify(k) + ':' + canonical(v[k]); }).join(',') + '}';
  }
  function sha256hex(s) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) { return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }); }
  function renderArchive() {
    $('#ledger-note').innerHTML = esc(t('ledger')) + ' ' + help('fp');
    var cols = [t('issued'), t('station'), t('target'), t('lead'), t('status'), t('probs'), t('fp')];
    var load = function () {
      api('/api/archive', { offset: ARC.off, limit: ARC.lim, def: ARC.def }).then(function (d) {
        $('#arc thead').innerHTML = '<tr>' + cols.map(function (c, i) { return '<th' + (i === 3 ? ' class="n"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr>';
        var items = d.items;
        $('#arc tbody').innerHTML = items.map(function (x, i) {
          var probs = x.bins ? x.bins.map(function (b) { return esc(t(b.text)) + ' ' + pct(b.p); }).join(' · ') : '<span class="muted">' + esc(t('withheld')) + '</span>';
          var v = x.verification, vv = v ? '<br><span class="muted num">' + esc(t('observed')) + ' ' + v.observed + ' · Brier ' + v.brier + (v.backfilled ? ' · ' + esc(t('bfRow')) : '') + (v.proxy ? ' · ' + esc(t('proxy')) : '') +
            (v.revision ? ' · ' + esc(v.revision.counted ? t('revCounted') : t('revIgnored')) : '') + '</span>' : '';
          return '<tr><td data-l="' + esc(cols[0]) + '" class="num">' + esc(x.issued_at.replace('T', ' ').slice(0, 16)) + 'Z</td><td data-l="' + esc(cols[1]) + '">' + esc(t(x.brief)) + '</td><td data-l="' + esc(cols[2]) + '" class="num">' + esc(x.target_date) + '</td><td data-l="' + esc(cols[3]) + '" class="n">' + esc(leadLabel(x.lead_days)) + '</td>' +
            '<td data-l="' + esc(cols[4]) + '">' + esc(t(x.status)) + '</td><td data-l="' + esc(cols[5]) + '">' + probs + vv + '</td><td data-l="' + esc(cols[6]) + '"><span class="mono">' + esc(x.fingerprint_sha256) + '</span><br>' +
            (x.fingerprint_ok ? '<span class="sig ok">' + esc(t('ok')) + '</span>' : '<span class="sig bad">' + esc(t('bad')) + '</span>') +
            (x.hashed ? ' <button type="button" class="btn" data-re="' + i + '">' + esc(t('check')) + '</button> <span data-res="' + i + '"></span>' : '') + '</td></tr>';
        }).join('');
        $$('[data-re]').forEach(function (b) {
          b.onclick = function () {
            var x = items[Number(b.dataset.re)], out = $('[data-res="' + b.dataset.re + '"]');
            if (!window.crypto || !crypto.subtle) { out.textContent = '—'; return; }
            sha256hex(canonical(x.hashed)).then(function (h) { out.innerHTML = h === x.fingerprint_sha256 ? '<span class="sig ok">' + esc(t('ok')) + '</span>' : '<span class="sig bad">' + esc(t('bad')) + '</span>'; });
          };
        });
        // CSV(이 쪽에 보이는 것만, 이 브라우저에서 만든다)
        $('#csv-btn').onclick = function () {
          var q = function (v) { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
          var rows = [['issued_at', 'definition_id', 'target_date', 'lead_days', 'status', 'q10', 'q50', 'q90', 'probs', 'observed', 'brier', 'fingerprint_sha256']].concat(items.map(function (x) {
            return [x.issued_at, x.definition_id, x.target_date, x.lead_days, x.status, x.quantiles ? x.quantiles.q10 : '', x.quantiles ? x.quantiles.q50 : '', x.quantiles ? x.quantiles.q90 : '', x.bins ? x.bins.map(function (b) { return (LANG === 'ko' ? b.text.ko : b.text.en) + ' ' + Math.round(b.p * 1000) / 10 + '%'; }).join(' | ') : '', x.verification ? x.verification.observed : '', x.verification ? x.verification.brier : '', x.fingerprint_sha256];
          }));
          var blob = new Blob(['\ufeff' + rows.map(function (r) { return r.map(q).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8' });
          var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'issuances-' + (d.offset + 1) + '-' + (d.offset + items.length) + '.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
        };
        // 하루 묶음 지문(머클 루트) + 행마다 포함 확인
        if (d.ledger && d.ledger.days) {
          var ch = d.ledger.chain, chName = ch ? ({ xrpl: 'XRPL' })[ch.name] || ch.name : '';
          $('#ledger-rule').textContent = t(d.ledger.rule) + ' · ' + (ch ? t('chainNote', { c: chName, n: ch.network }) : t('ledgerNote'));
          $('#ledger-t thead').innerHTML = '<tr><th>' + esc(t('ledgerT')) + '</th><th>' + esc(ch ? chName + ' · ' + ch.network : '') + '</th></tr>';
          $('#ledger-t tbody').innerHTML = d.ledger.days.map(function (x) {
            var a = x.anchor, st = !x.closed ? '<span class="sig none">' + esc(t('dayOpen')) + '</span>' : !ch ? '' : !a ? '<span class="sig none">' + esc(t('notAnchored')) + '</span>' : a.match ? '<span class="sig ok">' + esc(t('anchored')) + '</span><br><span class="muted">' + esc(t('txL')) + '</span> <span class="mono">' + esc(a.tx_hash) + '</span>' : '<span class="sig bad">' + esc(t('anchorBad')) + '</span>';
            return '<tr><td><span class="num">' + esc(x.date) + ' · ' + x.count + '</span><br><span class="mono">' + esc(x.root) + '</span>' + (ch ? '<br><span class="muted">' + esc(t('memoL')) + '</span> <span class="mono">' + esc(x.memo) + '</span>' : '') + '</td><td>' + st + '</td></tr>';
          }).join('');
          var roots = {}; d.ledger.days.forEach(function (x) { roots[x.date] = x.root; });
          $$('#arc tbody tr').forEach(function (tr, i) { var x = items[i]; if (!x || !x.inclusion || !roots[x.inclusion.date]) return; var cell = tr.lastElementChild; cell.insertAdjacentHTML('beforeend', ' <button type="button" class="btn" data-inc="' + i + '">' + esc(t('incl')) + '</button> <span data-incr="' + i + '"></span>'); });
          $$('[data-inc]').forEach(function (b) { b.onclick = function () {
            var x = items[Number(b.dataset.inc)], out = $('[data-incr="' + b.dataset.inc + '"]'), root = roots[x.inclusion.date];
            if (!window.crypto || !crypto.subtle) { out.textContent = '—'; return; }
            var hx = function (s) { var a = new Uint8Array(s.length / 2); for (var k = 0; k < a.length; k++) a[k] = parseInt(s.substr(k * 2, 2), 16); return a; };
            var toHex = function (buf) { return Array.prototype.map.call(new Uint8Array(buf), function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''); };
            var step = function (h, k) { if (k >= x.inclusion.proof.length) return Promise.resolve(h); var s = x.inclusion.proof[k], a = hx(h), o = hx(s.hash), c = new Uint8Array(64); if (s.side === 'L') { c.set(o, 0); c.set(a, 32); } else { c.set(a, 0); c.set(o, 32); } return crypto.subtle.digest('SHA-256', c).then(function (r) { return step(toHex(r), k + 1); }); };
            step(x.fingerprint_sha256, 0).then(function (r) { out.innerHTML = r === root ? '<span class="sig ok">' + esc(t('inclOk')) + '</span>' : '<span class="sig bad">' + esc(t('inclBad')) + '</span>'; });
          }; });
        }
        $('#arc-sum').textContent = d.total;
        $('#pageinfo').textContent = d.total ? t('page', { a: d.offset + 1, b: Math.min(d.total, d.offset + d.limit), n: d.total }) : '';
        $('#prev').disabled = d.offset <= 0; $('#next').disabled = d.offset + d.limit >= d.total;
        $('#corr').innerHTML = d.corrections.length ? '<ul>' + d.corrections.map(function (c) { return '<li class="num">' + esc(c.published_at) + ' · ' + esc(c.issuance_id) + ' — ' + esc(t(c.note)) + '</li>'; }).join('') + '</ul>' : esc(t('noCorr'));
      }).catch(function (e) { fail($('#arc tbody'), e); });
    };
    $('#prev').onclick = function () { ARC.off = Math.max(0, ARC.off - ARC.lim); load(); };
    $('#next').onclick = function () { ARC.off += ARC.lim; load(); };
    api('/api/registry').then(function (r) {
      $('#def-sel').innerHTML = '<option value="">' + esc(t('all')) + '</option>' + r.definitions.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(t(x.brief)) + '</option>'; }).join('');
      $('#def-sel').onchange = function (e) { ARC.def = e.target.value; ARC.off = 0; load(); };
    }).catch(function () { /* 목록 없이도 기록은 보인다 */ });
    load();
  }

  // ── 15일 전망(가스 소비 가중 난방 도일) ──
  function renderGas() {
    api('/api/outlook', { def: new URLSearchParams(location.search).get('def') || '' }).then(function (d) {
      var head = $('#gas-head'), hideAll = function () { $$('.panel').forEach(function (p) { p.hidden = true; }); $('#gas-tiles').hidden = true; };
      if (!d.available) { head.innerHTML = '<p class="notice">' + esc(t('gasNA')) + '</p>'; hideAll(); $$('#chapters a[href="gas.html"]').forEach(function (x) { x.hidden = true; }); return; }
      if (d.locked || d.empty) { head.innerHTML = '<p class="notice">' + esc(d.locked ? t(d.locked.reason) : t('none')) + (d.locked ? ' <a href="plans.html">' + esc(t('gasPlans')) + '</a>' : '') + '</p>'; hideAll(); return; }
      var df = d.definition, U = ' ' + (d.display ? d.display.label : d.unit), loc = LANG === 'ko' ? 'ko-KR' : 'en-US';
      // 고르기: 묶음(에너지 · 동아시아 · 농산물 산지) → 그 안의 전망
      var groups = []; d.options.forEach(function (o) { if (groups.indexOf(o.group) < 0) groups.push(o.group); });
      var lab = function (o) { return t(o.city) + ' · ' + t(o.what).replace(/\(.*\)/, '').trim(); };
      $('#gas-sel').innerHTML = '<div class="seg pill" role="group" aria-label="' + esc(t('gasSelL')) + '">' + groups.map(function (g) { var first = d.options.filter(function (o) { return o.group === g; })[0]; return '<a class="gp-g' + (g === df.category ? ' on' : '') + '" href="gas.html?def=' + esc(first.id) + '">' + catIco(g) + esc(t(first.group_label)) + '</a>'; }).join('') + '</div>' +
        '<div class="gp-list">' + d.options.filter(function (o) { return o.group === df.category; }).map(function (o) { return '<a class="chip' + (o.id === df.id ? ' accent' : '') + '" href="gas.html?def=' + esc(o.id) + '">' + esc(lab(o)) + '</a>'; }).join('') + '</div>';
      var what = df.kind_label ? t(df.kind_label) : t('precipTot'), multi = df.components && df.components.length > 1;
      var n1 = function (v) { return (Math.round(v * 10) / 10).toLocaleString(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }, n0 = function (v) { return Math.round(v).toLocaleString(loc); };
      var sg = function (v, f) { return (v > 0 ? '+' : v < 0 ? '−' : '') + (f || n1)(Math.abs(v)); }, ar = function (v) { return v > 0 ? '▲ ' : v < 0 ? '▼ ' : ''; };
      var T = d.total, ch = d.change;
      document.title = t('gasTot') + ' · ' + document.title.split(' · ').pop();
      head.innerHTML = '<div class="dhead"><span class="code lg" aria-hidden="true">' + esc(multi ? 'US6' : cityCode(df.city)) + '</span><div><div class="kick">' + catIco(df.category) + esc(what + ' · ' + t('cur_d15')) + '</div><h1>' + esc(t(df.city)) + ' · ' + esc(fmtDay(d.period.start)) + '–' + esc(fmtDay(d.period.end)) + ' ' + esc(t('gasTot')) + '</h1><div class="deal-s">' + esc(t(df.line)) + '</div>' +
        '<p class="mc-chips">' + (multi ? '<span class="chip">' + esc(t('exWeights')) + '</span>' + df.components.map(function (c) { return '<span class="chip">' + esc(t(c.city)) + ' ' + Math.round(c.weight * 100) + '%</span>'; }).join('') : '') + (df.crops ? '<span class="chip">' + ico('leaf') + esc(t(df.crops)) + '</span>' : '') + '</p></div>' +
        '<span class="dh-m" aria-hidden="true"><img src="assets/img/cat/' + esc(df.category) + '.webp" alt="" decoding="async"></span></div>' +
        '<div class="stat-row"><div class="stat"><div class="v">' + esc(n1(T.mean) + U) + (ch ? '<span class="delta">' + ar(ch.total) + esc(n1(Math.abs(ch.total)) + U) + ' ' + esc(t('gasPrev', { n: ch.days })) + '</span>' : '') + '</div><div class="l">' + esc(t('gasNorm')) + ' ' + esc(n1(T.normal) + U) + ' · ' + esc(t('gasVsN')) + ' ' + esc(sg(T.vs_normal)) + (T.vs_normal_pct != null ? ' (' + esc(sg(T.vs_normal_pct)) + '%)' : '') + '</div></div>' +
        '<div class="stat"><div class="l">' + esc(t('issued')) + ' ' + esc(fmtAt(d.issued_at, df.utc_offset_hours, df.country)) + '</div><div class="l">' + esc(t('gasRange')) + ' ' + esc(n1(T.q10)) + '–' + esc(n1(T.q90) + U) + '</div></div>' +
        (d.score ? '<div class="stat">' + sig(d.score.signal) + ' <span class="l num">BSS ' + f2(d.score.bss) + ' · ' + esc(t('samples')) + ' ' + d.score.n + '</span> ' + help('bss') + '</div>' : '') + (d.sample_data ? '<span class="chip">' + esc(t('sampleNums')) + '</span>' : '') + '</div>';
      var cell = function (i, big, lbl, sub) { return '<div><span class="sb-i">' + ico(i) + '</span><b>' + esc(big) + '</b><span>' + esc(lbl) + (sub ? '<br>' + esc(sub) : '') + '</span></div>'; };
      var wk = function (w) { return t('gasNorm') + ' ' + n0(w.normal) + ' · ' + sg(w.value - w.normal, n0); };
      $('#gas-tiles').innerHTML = cell('score', n0(T.q50), t('gasMed'), n0(T.q10) + '–' + n0(T.q90) + U) + cell('today', n0(d.week1.value), t('gasW1'), wk(d.week1)) + cell('clock', n0(d.week2.value), t('gasW2'), wk(d.week2)) + cell('target', sg(T.vs_normal_pct == null ? 0 : T.vs_normal_pct) + '%', t('gasVsN'), sg(T.vs_normal, n0) + U);
      // 날짜별 막대: 예보 평균(막대) · 평년(가로선) · 지난 발행(점)
      var mx = Math.max.apply(null, d.days.map(function (x) { return Math.max(x.value, x.normal, x.prev || 0); }).concat([1])) * 1.2, pc = function (v) { return Math.max(0, Math.min(100, v / mx * 100)).toFixed(1) + '%'; };
      $('#gas-chart').setAttribute('role', 'img'); $('#gas-chart').setAttribute('aria-label', d.days.map(function (x) { return fmtDay(x.date) + ' ' + n1(x.value); }).join(', '));
      $('#gas-chart').innerHTML = d.days.map(function (x) { return '<div class="gcol' + (x.day > 7 ? ' w2' : '') + '" title="' + esc(fmtDay(x.date) + ' · ' + n1(x.value) + U + ' · ' + t('gasNorm') + ' ' + n1(x.normal)) + '"><i class="gb" style="height:' + pc(x.value) + '"></i><i class="gn" style="bottom:' + pc(x.normal) + '"></i>' + (x.prev != null ? '<i class="gp" style="bottom:' + pc(x.prev) + '"></i>' : '') + '<b>' + n0(x.value) + '</b></div>'; }).join('');
      $('#gas-labels').innerHTML = d.days.map(function (x) { return '<span>' + esc(fmtDay(x.date)) + '</span>'; }).join('');
      $('#gas-legend').innerHTML = '<span class="k o"></span>' + esc(t('gasLgF')) + ' <span class="k n"></span>' + esc(t('gasLgN')) + ' <span class="k p"></span>' + esc(t('gasLgP'));
      $('#g-days-sum').textContent = d.issues + t('issuesN');
      var c1 = [t('gasDate'), t(d.kind === 'precip' ? 'gasFcP' : 'gasFc'), t('gasNorm'), t('gasVsN'), t('gasChg')];
      $('#gas-days thead').innerHTML = '<tr>' + c1.map(function (c, k) { return '<th' + (k ? ' class="n"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr>';
      $('#gas-days tbody').innerHTML = d.days.map(function (x) { var v = [fmtDay(x.date) + (x.day === 8 ? ' · ' + t('gasW2').split('(')[0] : ''), n1(x.value), n1(x.normal), sg(x.vs_normal), x.change == null ? '—' : sg(x.change)];
        return '<tr' + (x.day === 8 ? ' class="wsep"' : '') + '>' + v.map(function (c, k) { return '<td data-l="' + esc(c1[k]) + '" class="num' + (k ? ' n' : '') + '">' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('');
      var c2 = [t('gasIssued'), t('gasWin'), t('gasTot'), t('gasVsN'), t('gasChg'), t('gasRange')];
      $('#gas-runs thead').innerHTML = '<tr>' + c2.map(function (c, k) { return '<th' + (k > 1 ? ' class="n"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr>';
      $('#gas-runs tbody').innerHTML = d.runs.map(function (r) { var v = [fmtAt(r.issued_at, df.utc_offset_hours, df.country), fmtDay(r.from) + '–' + fmtDay(r.to), n1(r.total), sg(r.vs_normal), r.change ? ar(r.change.total) + n1(Math.abs(r.change.total)) : '—', n0(r.q10) + '–' + n0(r.q90)];
        return '<tr>' + v.map(function (c, k) { return '<td data-l="' + esc(c2[k]) + '" class="num' + (k > 1 ? ' n' : '') + '">' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('');
      $('#gas-runs-say').textContent = t('gasRunsSay');
      var top = 0; d.bins.forEach(function (b, k) { if (b.p > d.bins[top].p) top = k; });
      $('#gas-bins').innerHTML = '<div class="btable">' + d.bins.map(function (b, k) { return '<div class="bline' + (k === top ? ' top' : '') + '"><span>' + esc(t(b.text)) + '</span><span class="bar"><i style="width:' + Math.round(b.p * 100) + '%"></i></span><span class="pv">' + pctS(b.p) + '</span><span class="dv"></span></div>'; }).join('') + '</div>' +
        '<p class="say" style="margin-top:12px"><a href="' + esc(dealUrl(df.id, d.period.end)) + '">' + esc(t('gasFull')) + '</a></p>';
      var tu = '°' + (df.temp_unit || 'F'), fml = d.kind === 'precip' ? t('ddF_precip') : t('ddF_' + d.kind, { b: df.base_temp + tu, c: df.cap_temp ? df.cap_temp + tu : '' });
      $('#gas-notes').innerHTML = [t('gasN1'), fml + (multi ? ' ' + t('wNote') : ''), t(d.kind === 'precip' ? 'gasN3p' : 'gasN3'), t('gasN4')].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    }).catch(function (e) { fail($('#gas-head'), e); });
  }

  // ── 요금제 ──
  function renderPlans() {
    api('/api/plans').then(function (d) {
      var dr = d.draft_label ? ' <span class="chip">' + esc(t('draft')) + '</span>' : '';
      $('#plans').innerHTML = d.plans.map(function (p) {
        var price = p.quote ? esc(t('quote')) : '$' + p.month_usd + '<span class="muted" style="font-size:var(--t-sm)"> / ' + esc(t('month')) + '</span>';
        return '<div class="plan"><div class="card-name">' + esc(t(p.name)) + dr + '</div><div class="big">' + price + '</div>' + (p.year_usd ? '<div class="say num">$' + p.year_usd + ' / ' + esc(t('year')) + '</div>' : '') +
          '<ul>' + ((p.items && (p.items[LANG] || p.items.ko)) || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
          (p.key === 'free' ? '' : '<button class="btn" type="button" disabled>' + ico('lock') + esc(t('payOff')) + '</button>') + '</div>';
      }).join('');
      var r = d.rules;
      $('#rules').innerHTML = [t('r_flat'), t('r_year', { m: r.annual_months }), t('r_trial', { d: r.trial_days }), t('r_consent', { d: r.separate_consent_days }), t('r_cancel'), t('r_renew')].map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    }).catch(function (e) { fail($('#plans'), e); });
  }

  // ── 내부 지표(내부판 관리자 전용 — 서버가 다른 요청에는 404) ──
  function renderKpi() {
    api('/api/kpi').then(function (d) {
      var M = ['within_tol', 'top', 'near', 'cover80', 'raw_top'];
      if (d.by_cycle && d.by_cycle.length) {
        var cc = [t('lead'), t('cyHour'), t('m_within_tol'), t('m_top'), 'cover80', t('cyN')], pc = function (v) { return Math.round(v * 100) + '%'; };
        $('#k-cycle thead').innerHTML = '<tr>' + cc.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>';
        $('#k-cycle tbody').innerHTML = d.by_cycle.map(function (x) {
          var v = [leadLabel(x.lead_days), x.hour >= 15 ? t('cyEve') : ('0' + x.hour).slice(-2) + ':00'];
          return '<tr><td data-l="' + esc(cc[0]) + '">' + esc(v[0]) + '</td><td data-l="' + esc(cc[1]) + '">' + esc(v[1]) + '</td><td data-l="' + esc(cc[2]) + '">' + sig(x.signal) + ' <span class="num">' + pc(x.within_tol) + '</span></td><td data-l="' + esc(cc[3]) + '" class="num">' + pc(x.top) + '</td><td data-l="' + esc(cc[4]) + '" class="num">' + pc(x.cover80) + '</td><td data-l="' + esc(cc[5]) + '" class="num">' + x.n + '</td></tr>';
        }).join('');
        $('#k-cycle-say').textContent = t('cySay');
      }
      $('#k-tiles').innerHTML = tile(Math.round(d.target * 100) + '%', esc(t('k_target')) + ' · ' + esc(t('k_metric')) + ': ' + esc(t('m_' + d.metric))) +
        tile(d.all_cells_meet_through == null ? esc(t('k_none')) : esc(t('k_throughV', { L: d.all_cells_meet_through })), esc(t('k_through'))) +
        '<div class="tile wide"><div class="lbl" style="margin:0 0 6px">' + esc(t('k_lead')) + '</div><div class="seg">' + d.by_lead.map(function (x) {
          return '<span class="sig ' + esc(x.signal.level) + '">' + esc(leadLabel(x.lead_days)) + ' ' + x.meeting + '/' + x.cells + '</span>';
        }).join('') + '</div></div>';
      var leads = [], defs = [], trows = d.rows.filter(function (r) { return r.group !== 'period'; }), drows = d.rows.filter(function (r) { return r.group === 'period'; });
      trows.forEach(function (r) { if (leads.indexOf(r.lead_days) < 0) leads.push(r.lead_days); if (defs.indexOf(r.definition_id) < 0) defs.push(r.definition_id); });
      kpiDD(drows, d, M);
      $('#k-sum').textContent = t('m_' + d.metric) + ' ≥ ' + Math.round(d.target * 100) + '%';
      $('#k-grid thead').innerHTML = '<tr><th>' + esc(t('station')) + '</th>' + leads.map(function (L) { return '<th>' + esc(leadLabel(L)) + '</th>'; }).join('') + '</tr>';
      $('#k-grid tbody').innerHTML = defs.map(function (id) {
        var row = trows.filter(function (r) { return r.definition_id === id; });
        return '<tr><td data-l="' + esc(t('station')) + '"><b>' + esc(t(row[0].brief)) + '</b><br><span class="muted">±' + row[0].tolerance + esc(unitS(row[0].unit)) + '</span></td>' + leads.map(function (L) {
          var r = row.filter(function (x) { return x.lead_days === L; })[0]; if (!r) return '<td>—</td>';
          var main = r[d.metric], s = r.signals[d.metric] || { level: 'none', text: { ko: '—', en: '—' } };
          return '<td data-l="' + esc(leadLabel(L)) + '"><span class="sig ' + esc(s.level) + '"><span class="num">' + pct(main) + '</span></span><br><span class="mini">' +
            M.filter(function (k) { return k !== d.metric; }).map(function (k) { return pct(r[k]).replace('%', ''); }).join(' · ') + '</span></td>';
        }).join('') + '</tr>';
      }).join('');
      $('#k-sum').textContent += ' · ' + t('k_legend');
      $('#k-notes').innerHTML = d.notes[LANG].map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    }).catch(function (e) { fail($('#k-grid tbody'), e); });
  }

  function kpiDD(rows, d, M) {
    var el = $('#k-dd'); if (!el) return;
    if (!rows.length) { el.closest('.panel').hidden = true; return; }
    var defs = []; rows.forEach(function (r) { if (defs.indexOf(r.definition_id) < 0) defs.push(r.definition_id); });
    $('#k-dd thead').innerHTML = '<tr><th>' + esc(t('station')) + '</th><th>' + esc(t('hzCur')) + '</th><th>' + esc(t('hzNext')) + '</th></tr>';
    $('#k-dd tbody').innerHTML = defs.map(function (id) {
      var row = rows.filter(function (r) { return r.definition_id === id; });
      return '<tr><td data-l="' + esc(t('station')) + '"><b>' + esc(t(row[0].brief)) + '</b><br><span class="muted">±' + row[0].tolerance + esc(unitS(row[0].unit)) + '</span></td>' + [0, 1].map(function (L) {
        var r = row.filter(function (x) { return x.lead_days === L; })[0], lab = L === 0 ? t('hzCur') : t('hzNext');
        if (!r) return '<td data-l="' + esc(lab) + '"><span class="sig none">' + esc(t('pending')) + '</span></td>';
        var s = r.signals[d.metric] || { level: 'none' };
        return '<td data-l="' + esc(lab) + '"><span class="sig ' + esc(s.level) + '"><span class="num">' + pct(r[d.metric]) + '</span></span><br><span class="mini">' + M.filter(function (k) { return k !== d.metric; }).map(function (k) { return pct(r[k]).replace('%', ''); }).join(' · ') + ' · n ' + r.n + '</span></td>';
      }).join('') + '</tr>';
    }).join('');
  }

  // ── 시작 ──
  function boot() {
    applyView();
    $('#fs-btn').onclick = function () { var v = [0, 10, 20, 30], i = v.indexOf(+VIEW.fs || 0); VIEW.fs = v[(i + 1) % 4]; saveView(); applyView(); };
    $('#theme-btn').onclick = function () { var dark = root.dataset.theme === 'dark' || (!VIEW.theme && matchMedia('(prefers-color-scheme: dark)').matches); VIEW.theme = dark ? 'light' : 'dark'; saveView(); applyView(); };
    $('#motion-btn').onclick = function () { VIEW.motion = VIEW.motion === 'off' ? 'on' : 'off'; saveView(); applyView(); };
    $('#lang-btn').onclick = function () { applyLang(LANG === 'ko' ? 'en' : 'ko'); location.reload(); };
    $('#res-btn').onclick = function () { residenceDialog(true); };
    var top = $('#totop'); window.addEventListener('scroll', function () { top.classList.toggle('on', window.scrollY > 600); }, { passive: true });
    top.onclick = function () { window.scrollTo({ top: 0, behavior: motionOn() ? 'smooth' : 'auto' }); };
    wirePanels(document);
    api('/api/session').then(function (s) {
      SESSION = s; ED = s.edition;
      if (!store.get('wf_lang')) applyLang(ED.edition === 'internal' || ED.region === 'KR' ? 'ko' : 'en');
      header(ED, s);
      if (!s.residence.declared) residenceDialog(false);
      var pg = document.body.dataset.page;
      ({ index: renderHome, deal: renderDeal, registry: renderRegistry, scorecard: renderScorecard, archive: renderArchive, plans: renderPlans, kpi: renderKpi, gas: renderGas }[pg] || function () {})();
    }).catch(function (e) { fail($('#main .wrap'), e); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
