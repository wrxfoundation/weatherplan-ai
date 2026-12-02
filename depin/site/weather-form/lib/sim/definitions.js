'use strict';
// 관측 정의(판정 기준) — 정산 자료가 「무엇을, 어느 하루 동안, 어떤 해상도로」 찍는지를 그대로 옮긴 것.
// 근거 표기(evidence.status): opened = 원문을 직접 열어 확인(research/market.md (B)) · snippet = 검색 요약만 · unverified = 확인 전 가정.
// 이 파일에는 거래소 이름을 쓰지 않는다(정의는 날씨 층이다). 거래소와 잇는 표는 data/sim/contract-links.json — 미국판 · CONTRACT_LAYER=on 에서만 나간다.
// 한국 지점 정의는 두지 않는다(README 3절 6).
const E = (ko, en, status) => ({ rule: { ko, en }, status });

module.exports = [
  {
    id: 'nyc-knyc-tmax-cli', city: 'New York', city_ko: '뉴욕', station: 'KNYC', station_name: 'Central Park', station_name_ko: '센트럴파크', location: 'knyc',
    variable: 'tmax', category: 'tmax', unit: 'F', rounding: 'integer', day_window: 'local_standard_time', source_report: 'NWS Daily Climate Report (CLI)',
    finalized_at_rule: 'first CLI after day end', revision_rule: 'revisions after finalization ignored', revision: 'ignore_after_final', country: 'US', kr_city: false,
    measurement: 'official_daily_max', report_chain: 'F_int', report_minutes: null, model: { subhourly_excess: 0.75 },
    scoring_source: { ko: 'NWS 기후보고(CLI) — 공개 자료', en: 'NWS CLI — public' }, proxy: false,
    presentation: 'bins', bin_width: 2, inner_bins: 6, tolerance: 2, std_utc_offset_hours: -5, zone: { std: -5, dst: 'US' },
    brief: { ko: 'KNYC 공식 최고(CLI)', en: 'KNYC official high (CLI)' },
    evidence: [
      E('지점: 센트럴파크(KNYC)', 'Station: Central Park (KNYC)', 'opened'),
      E('자료: NWS 기후보고(CLI)의 하루 최고', 'Source: daily maximum in the NWS Daily Climate Report', 'opened'),
      E('확정 뒤 수정은 반영하지 않음', 'Revisions after finalization are not counted', 'opened'),
      E('서머타임 중에도 지방표준시 하루(01:00~익일 00:59)', 'Local standard time day during DST (01:00 to 00:59)', 'opened'),
      E('같은 CLI 값을 The Weather Company 가 다시 게시한 값으로 판정하는 경우가 있다 — 예비 값은 반올림 · 단위 변환 차이가 날 수 있다(같은 계열 규칙, 12/1 화면 · 미니애폴리스 최저)', 'The same CLI value may be judged as republished by The Weather Company; preliminary values can differ by rounding and unit conversion (same rule family, screen seen 12/1, Minneapolis low)', 'opened'),
      E('뉴욕에도 같은 규칙인지 — 원문 확인 필요', 'Whether New York uses the same rule — original to be confirmed', 'unverified'),
      E('보도(2026-08 · 한 매체 · 검색 요약): 이 도시 하루 기온의 판정 자료가 8/14부터 NWS 기후보고에서 The Weather Company 값으로 바뀌었다고 함 — 규칙 원문 대조 전. 맞다면 지금 채점(공개 CLI)은 대체 채점이 된다', 'Press report (Aug 2026, one outlet, search summary): the reporting source for this city’s daily temperature is said to have moved from the NWS climate report to The Weather Company’s value from Aug 14 — not yet checked against the rule text. If so, our scoring on the public CLI becomes proxy scoring', 'snippet'),
      E('엔진 가정: 공식 최고는 정시 관측 최고보다 평균 0.75°F 높다', 'Engine assumption: official high averages 0.75°F above the top-of-hour high', 'opened'),
    ],
    history: [],
  },
  {
    id: 'nyc-knyc-tmin-cli', city: 'New York', city_ko: '뉴욕', station: 'KNYC', station_name: 'Central Park', station_name_ko: '센트럴파크', location: 'knyc',
    variable: 'tmin', category: 'tmin', unit: 'F', rounding: 'integer', day_window: 'local_standard_time', source_report: 'NWS Daily Climate Report (CLI)',
    finalized_at_rule: 'first CLI after day end', revision_rule: 'revisions after finalization ignored', revision: 'ignore_after_final', country: 'US', kr_city: false,
    measurement: 'official_daily_min', report_chain: 'F_int', report_minutes: null, model: { subhourly_excess: 0.55 },
    scoring_source: { ko: 'NWS 기후보고(CLI) — 공개 자료', en: 'NWS CLI — public' }, proxy: false,
    presentation: 'bins', bin_width: 2, inner_bins: 6, tolerance: 2, std_utc_offset_hours: -5, zone: { std: -5, dst: 'US' },
    brief: { ko: 'KNYC 공식 최저(CLI)', en: 'KNYC official low (CLI)' },
    evidence: [
      E('지점: 센트럴파크(KNYC) · 자료: NWS 기후보고(CLI)의 하루 최저', 'Station: Central Park (KNYC); source: daily minimum in the NWS CLI', 'unverified'),
      E('지방표준시 하루(서머타임 중 01:00~익일 00:59)', 'Local standard time day (01:00 to 00:59 during DST)', 'opened'),
      E('같은 CLI 값을 The Weather Company 가 다시 게시한 값으로 판정하는 경우가 있다 — 예비 값은 반올림 · 단위 변환 차이가 날 수 있다(같은 계열 규칙, 12/1 화면 · 미니애폴리스 최저)', 'The same CLI value may be judged as republished by The Weather Company; preliminary values can differ by rounding and unit conversion (same rule family, screen seen 12/1, Minneapolis low)', 'opened'),
      E('뉴욕에도 같은 규칙인지 — 원문 확인 필요', 'Whether New York uses the same rule — original to be confirmed', 'unverified'),
      E('보도(2026-08 · 한 매체 · 검색 요약): 이 도시 하루 기온의 판정 자료가 8/14부터 NWS 기후보고에서 The Weather Company 값으로 바뀌었다고 함 — 규칙 원문 대조 전. 맞다면 지금 채점(공개 CLI)은 대체 채점이 된다', 'Press report (Aug 2026, one outlet, search summary): the reporting source for this city’s daily temperature is said to have moved from the NWS climate report to The Weather Company’s value from Aug 14 — not yet checked against the rule text. If so, our scoring on the public CLI becomes proxy scoring', 'snippet'),
      E('엔진 가정: 공식 최저는 정시 관측 최저보다 평균 0.55°F 낮다', 'Engine assumption: official low averages 0.55°F below the top-of-hour low', 'opened'),
    ],
    history: [],
  },
  {
    id: 'nyc-klga-tmax-hourly', city: 'New York', city_ko: '뉴욕', station: 'KLGA', station_name: 'LaGuardia', station_name_ko: '라과디아', location: 'klga',
    variable: 'tmax', category: 'tmax', unit: 'F', rounding: 'integer', day_window: 'local_civil', source_report: 'Wunderground daily history (KLGA)',
    finalized_at_rule: 'next day first data release', revision_rule: 'revisions before next day first data counted', revision: 'count_before_next_day', country: 'US', kr_city: false,
    measurement: 'hourly_report_max', report_chain: 'C_tenth_to_F_int', report_minutes: [51], model: {},
    scoring_source: { ko: '공개 METAR(KLGA)로 대체 채점 — 정산 자료는 상용이라 라이선스 전', en: 'Scored on public METAR (KLGA) as a stand-in — the settlement source is commercial, unlicensed' }, proxy: true,
    presentation: 'bins', bin_width: 2, inner_bins: 6, tolerance: 2, std_utc_offset_hours: -5, zone: { std: -5, dst: 'US' },
    brief: { ko: 'KLGA 정시 관측 최고', en: 'KLGA hourly-report high' },
    evidence: [
      E('지점: 라과디아(KLGA) · 일 이력 화면의 최고', 'Station: LaGuardia (KLGA), high shown in the daily history', 'opened'),
      E('정시 관측(매시 51분) 보고값의 최고', 'Highest of routine hourly reports (minute 51)', 'unverified'),
      E('해상도: °C 소수 첫째 자리 → °F 정수', 'Resolution: °C to one decimal, shown as whole °F', 'unverified'),
      E('하루 기준: 현지 시계 하루', 'Day window: local clock day', 'unverified'),
      E('다음 날 첫 자료 전 수정만 반영', 'Only revisions before the next day’s first data count', 'snippet'),
    ],
    history: [],
  },
  {
    id: 'nyc-grid-tmax-rtma', city: 'New York', city_ko: '뉴욕', station: 'RTMA', station_name: '2.5 km analysis grid point', station_name_ko: '2.5km 분석 격자점', location: 'nyc_grid',
    variable: 'tmax', category: 'tmax', unit: 'F', rounding: 'tenth', day_window: 'local_civil', source_report: 'NOAA RTMA hourly analysis (2.5 km)',
    finalized_at_rule: 'after the last hourly analysis of the day', revision_rule: 'no station observations or other analyses used', revision: 'none', country: 'US', kr_city: false,
    measurement: 'grid_analysis_max', report_chain: 'F_tenth', report_minutes: null, model: {},
    scoring_source: { ko: 'NOAA RTMA — 공개 자료', en: 'NOAA RTMA — public' }, proxy: false, grid_point: null,
    presentation: 'thresholds', bin_width: 2, inner_bins: 6, tolerance: 2, std_utc_offset_hours: -5, zone: { std: -5, dst: 'US' },
    brief: { ko: '2.5km 격자 분석 최고', en: '2.5 km grid analysis high' },
    evidence: [
      E('NOAA 2.5km 분석 격자의 한 점', 'One point of NOAA’s 2.5 km analysis grid', 'opened'),
      E('시간별 분석(RTMA)의 하루 최고 · 관측소 값은 쓰지 않음', 'Daily maximum of hourly RTMA analyses; no station observations used', 'opened'),
      E('임계값과 같거나 높으면 「이상」', 'At or above the threshold counts as “at or above”', 'opened'),
      E('격자점 좌표 — 확인 필요', 'Grid point coordinates — to be confirmed', 'unverified'),
      E('하루 기준: 현지 시계 하루', 'Day window: local clock day', 'unverified'),
    ],
    history: [],
  },
  {
    id: 'msp-kmsp-tmin-cli', city: 'Minneapolis', city_ko: '미니애폴리스', station: 'KMSP', station_name: 'Minneapolis–St. Paul Intl', station_name_ko: '미니애폴리스-세인트폴 공항', location: 'kmsp',
    variable: 'tmin', category: 'tmin', unit: 'F', rounding: 'integer', day_window: 'local_standard_time', source_report: 'NWS Daily Climate Report (CLIMSP)',
    finalized_at_rule: 'first CLI after day end', revision_rule: 'revisions after finalization ignored', revision: 'ignore_after_final', country: 'US', kr_city: false,
    measurement: 'official_daily_min', report_chain: 'F_int', report_minutes: null, model: { subhourly_excess: 0.55 },
    scoring_source: { ko: 'NWS 기후보고(CLIMSP) — 공개 자료', en: 'NWS CLIMSP — public' }, proxy: false,
    presentation: 'bins', bin_width: 2, inner_bins: 6, tolerance: 2, std_utc_offset_hours: -6, zone: { std: -6, dst: 'US' },
    brief: { ko: 'KMSP 공식 최저(CLIMSP)', en: 'KMSP official low (CLIMSP)' },
    evidence: [
      E('자료: 미니애폴리스 기후보고(CLIMSP)의 하루 최저', 'Source: daily minimum in the Minneapolis climate report (CLIMSP)', 'opened'),
      E('같은 값을 The Weather Company 가 다시 게시한 값으로 판정 — 예비 값은 반올림 · 단위 변환 차이 가능 · 「Final」 표시도 오류가 없다는 보장은 아님', 'Judged on the value as republished by The Weather Company; preliminary values can differ by rounding and unit conversion; a “Final” label does not guarantee no error', 'opened'),
      E('처음 나온 확정 값에 중대한 오류가 있으면 정정 게시까지 판정을 미룰 수 있음', 'Judgment may wait for a corrected publication if the first final value has a material error', 'opened'),
      E('하루 기준: 지방표준시 하루', 'Day window: local standard time day', 'unverified'),
      E('엔진 가정: 공식 최저는 정시 관측 최저보다 평균 0.55°F 낮다', 'Engine assumption: official low averages 0.55°F below the top-of-hour low', 'opened'),
    ],
    history: [],
  },
  {
    id: 'par-lfpb-tmax-hourly', city: 'Paris', city_ko: '파리', station: 'LFPB', station_name: 'Le Bourget', station_name_ko: '르부르제', location: 'lfpb',
    variable: 'tmax', category: 'tmax', unit: 'C', rounding: 'integer', day_window: 'local_civil', source_report: 'Daily history (LFPB)',
    finalized_at_rule: 'next day first data release', revision_rule: 'revisions before next day first data counted', revision: 'count_before_next_day', country: 'FR', kr_city: false,
    measurement: 'hourly_report_max', report_chain: 'C_whole', report_minutes: [0, 30], model: {},
    scoring_source: { ko: '공개 METAR(LFPB)로 대체 채점', en: 'Scored on public METAR (LFPB) as a stand-in' }, proxy: true,
    presentation: 'bins', bin_width: 1, inner_bins: 5, tolerance: 1, std_utc_offset_hours: 1, zone: { std: 1, dst: 'EU' },
    brief: { ko: 'LFPB 30분 관측 최고', en: 'LFPB half-hourly-report high' },
    evidence: [
      E('지점: 파리 르부르제(LFPB) — 2026-04-19부터', 'Station: Paris Le Bourget (LFPB), from 2026-04-19', 'opened'),
      E('30분 간격 정기 관측 · °C 정수', 'Half-hourly routine reports, whole °C', 'unverified'),
      E('하루 기준: 현지 시계 하루', 'Day window: local clock day', 'unverified'),
      E('다음 날 첫 자료 전 수정만 반영', 'Only revisions before the next day’s first data count', 'unverified'),
    ],
    history: [{ date: '2026-04-19', note: { ko: '지점 변경: 샤를드골(LFPG) → 르부르제(LFPB). 이전 지점에서 비정상 급등이 보고된 뒤', en: 'Station changed: Charles de Gaulle (LFPG) → Le Bourget (LFPB), after abnormal spikes were reported at the former station' } }],
  },
];

// ── 도일(날씨 지수) 정의 ── 날씨 지표 그대로 낸다. 정산지수 · 계약 가치로 바꾸지 않는다(README 3절 2). 한국판은 KR_DEGREE_DAY 가 켜져야 보인다.
// 하루 평균 = 기후보고식 (최고 + 최저) ÷ 2, 기준 65°F. 가중 지수의 가중치는 예시(확인 필요) — 실제 소비 · 수요 비중으로 바꾼다.
const CITY = {
  knyc: { city: 'New York', city_ko: '뉴욕', station: 'KNYC', report: 'CLI', std: -5 },
  kord: { city: 'Chicago', city_ko: '시카고', station: 'KORD', report: 'CLI', std: -6 },
  kbos: { city: 'Boston', city_ko: '보스턴', station: 'KBOS', report: 'CLI', std: -5 },
  kmsp: { city: 'Minneapolis', city_ko: '미니애폴리스', station: 'KMSP', report: 'CLI', std: -6 },
  katl: { city: 'Atlanta', city_ko: '애틀랜타', station: 'KATL', report: 'CLI', std: -5 },
  kdfw: { city: 'Dallas', city_ko: '댈러스', station: 'KDFW', report: 'CLI', std: -6 },
  tyo47662: { city: 'Tokyo', city_ko: '도쿄', station: '47662', report: 'JMA', std: 9, dst: null },
  sha58367: { city: 'Shanghai', city_ko: '상하이', station: '58367', report: 'CMA', std: 8, dst: null },
  bjs54511: { city: 'Beijing', city_ko: '베이징', station: '54511', report: 'CMA', std: 8, dst: null, country: 'CN' },
  osa47772: { city: 'Osaka', city_ko: '오사카', station: '47772', report: 'JMA', std: 9, dst: null, country: 'JP' },
  saar: { city: 'Rosario', city_ko: '로사리오', station: 'SAAR', report: 'SMN', std: -3, dst: null, country: 'AR' },
  saco: { city: 'Córdoba', city_ko: '코르도바', station: 'SACO', report: 'SMN', std: -3, dst: null, country: 'AR' },
  sblo: { city: 'Londrina', city_ko: '론드리나', station: 'SBLO', report: 'INMET', std: -3, dst: null, country: 'BR' },
  sbcy: { city: 'Cuiabá', city_ko: '쿠이아바', station: 'SBCY', report: 'INMET', std: -4, dst: null, country: 'BR' },
  kdsm: { city: 'Des Moines', city_ko: '디모인', station: 'KDSM', report: 'CLI', std: -6 },
  kpia: { city: 'Peoria', city_ko: '피오리아', station: 'KPIA', report: 'CLI', std: -6 },
  a904: { city: 'Sorriso', city_ko: '소히주', station: 'A904', report: 'INMET', std: -4, dst: null, country: 'BR' },
  plt33506: { city: 'Poltava', city_ko: '폴타바', station: '33506', report: 'UHMC', std: 2, dst: 'EU', country: 'UA' },
  hrb50953: { city: 'Harbin', city_ko: '하얼빈', station: '50953', report: 'CMA', std: 8, dst: null, country: 'CN' },
  cch54161: { city: 'Changchun', city_ko: '창춘', station: '54161', report: 'CMA', std: 8, dst: null, country: 'CN' },
};
// 옥수수 · 대두 주산지 표시(산지 설명 — 작황 · 수확량 · 가격 예측이 아니다). 근거는 공개 통계 원문 확인 전이라 「확인 필요」
const CROPS = { saar: 'cs', saco: 'cs', sblo: 'cs', sbcy: 's', kdsm: 'cs', kpia: 'cs', a904: 'cs', plt33506: 'c', hrb50953: 'cs', cch54161: 'c' };
const CROP_LABEL = { cs: { ko: '옥수수 · 대두 주산지', en: 'Corn · soybean region' }, s: { ko: '대두 주산지', en: 'Soybean region' }, c: { ko: '옥수수 주산지', en: 'Corn region' } };
// 지점 번호를 원문(그 나라 기상청 지점 목록)에서 아직 대조하지 못한 곳 — 화면 근거에 「확인 필요」로 붙는다
const STN_UNVERIFIED = new Set(['a904', 'plt33506', 'cch54161', 'bjs54511', 'osa47772']);
const STN_EVID = E('지점 번호는 그 나라 기상청 지점 목록 원문과 대조 전', 'Station number not yet checked against the national station list', 'unverified');
const extraEvid = (loc) => (cropOf(loc) ? [CROP_EVID] : []).concat(STN_UNVERIFIED.has(loc) ? [STN_EVID] : []);
const cropOf = (loc) => (CROPS[loc] ? CROP_LABEL[CROPS[loc]] : null);
const SLUG = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
const KIND = { hdd: { ko: '난방 도일(HDD)', en: 'Heating degree days (HDD)' }, cdd: { ko: '냉방 도일(CDD)', en: 'Cooling degree days (CDD)' }, tdd: { ko: '총 도일(HDD+CDD)', en: 'Total degree days (HDD+CDD)' }, gdd: { ko: '생육 도일(GDD)', en: 'Growing degree days (GDD)' } };
const PER = { week: { ko: '주(월~일)', en: 'week (Mon–Sun)' }, month: { ko: '달', en: 'month' }, d15: { ko: '앞으로 15일', en: 'next 15 days' } };
const SIZE = { week: { bin_width: 10, cdf_step: 2, tolerance: 10 }, month: { bin_width: 25, cdf_step: 5, tolerance: 25 }, d15: { bin_width: 25, cdf_step: 5, tolerance: 25 } };
const DD_EVID = [
  E('하루 도일: HDD = max(0, 65°F − 하루 평균), CDD = max(0, 하루 평균 − 65°F)', 'Daily degree days: HDD = max(0, 65°F − daily mean), CDD = max(0, daily mean − 65°F)', 'unverified'),
  E('하루 평균 = 기후보고(CLI)의 하루 최고 · 최저 평균(지방표준시 하루)', 'Daily mean = average of the CLI daily high and low (local standard time day)', 'unverified'),
  E('끝난 날은 관측값으로 고정하고 남은 날만 예보한다(관측 잠금)', 'Finished days are fixed to observations; only remaining days are forecast (observation lock)', 'opened'),
  E('정산지수 · 계약 가치로 바꾸지 않는다 — 날씨 지표 그대로', 'Never converted to a settlement index or contract value — weather figure only', 'opened'),
];
function dd({ id, kind, period, comps, city, city_ko, station, station_name, station_name_ko, brief, weights_note, extra }) {
  const first = CITY[comps[0].location];
  return Object.assign({
    id, city, city_ko, station, station_name, station_name_ko, location: comps[0].location,
    variable: kind, unit: kind.toUpperCase(), rounding: 'tenth', day_window: 'local_standard_time', source_report: 'NWS Daily Climate Report (CLI) daily high and low',
    finalized_at_rule: 'first CLI after period end', revision_rule: 'revisions after finalization ignored', revision: 'ignore_after_final', country: 'US', kr_city: false,
    measurement: 'degree_days', dd_kind: kind, base_temp: 65, period, components: comps.map((c) => Object.assign({ station: CITY[c.location].station, city: CITY[c.location].city, city_ko: CITY[c.location].city_ko }, c)),
    report_chain: null, report_minutes: null, model: {},
    scoring_source: { ko: 'NWS 기후보고(CLI) — 공개 자료', en: 'NWS CLI — public' }, proxy: false,
    presentation: 'bins', inner_bins: 6, std_utc_offset_hours: first.std, zone: { std: first.std, dst: first.dst === undefined ? 'US' : first.dst }, category: 'energy',
    brief, period_label: PER[period], kind_label: KIND[kind], weights_note: weights_note || null,
    evidence: DD_EVID.concat(weights_note ? [E('가중치는 예시 — 실제 소비 · 수요 비중으로 바꿔야 함', 'Weights are examples — replace with real consumption or load shares', 'unverified')] : []),
    history: [],
  }, SIZE[period], extra || {});
}
const one = (loc, kind, period) => {
  const c = CITY[loc];
  return dd({ id: `${c.city.toLowerCase().replace(/\s+/g, '')}-${loc}-${kind}-${period}`, kind, period, comps: [{ location: loc, weight: 1 }], city: c.city, city_ko: c.city_ko, station: c.station,
    station_name: `${c.station} ${c.report}`, station_name_ko: `${c.station} 기후보고`, brief: { ko: `${c.station} ${KIND[kind].ko} · ${PER[period].ko}`, en: `${c.station} ${KIND[kind].en} · ${PER[period].en}` } });
};
const SIX = 'US (6 cities)';
// 예시 가중치(확인 필요): 가스 = 주거 · 상업 난방 가스 소비 비중을 흉내 낸 값, 전력 = 인구 · 전력 수요 비중을 흉내 낸 값
const GAS_W = [['knyc', 0.24], ['kord', 0.22], ['kbos', 0.12], ['kmsp', 0.12], ['katl', 0.12], ['kdfw', 0.18]];
const POW_W = [['knyc', 0.22], ['kord', 0.16], ['kbos', 0.08], ['kmsp', 0.08], ['katl', 0.18], ['kdfw', 0.28]];
const comp = (w) => w.map(([location, weight]) => ({ location, weight }));
const multi = (id, kind, period, w, ko, en, note) => dd({ id, kind, period, comps: comp(w), city: SIX, city_ko: '미국 6개 도시', station: '6×CLI', station_name: 'Six-city weighted index', station_name_ko: '6개 도시 가중 지수', brief: { ko, en }, weights_note: note });

module.exports.push(
  ...['knyc', 'kord', 'kbos', 'kmsp', 'katl', 'kdfw'].map((l) => one(l, 'hdd', 'month')),
  one('knyc', 'hdd', 'week'), one('kord', 'hdd', 'week'),
  one('kdfw', 'cdd', 'month'),
  multi('us6-gas-hdd-week', 'hdd', 'week', GAS_W, '가스 소비 가중 HDD · 주', 'Gas-consumption-weighted HDD · week', 'gas'),
  multi('us6-gas-hdd-month', 'hdd', 'month', GAS_W, '가스 소비 가중 HDD · 달', 'Gas-consumption-weighted HDD · month', 'gas'),
  multi('us6-power-tdd-month', 'tdd', 'month', POW_W, '전력 수요 가중 총 도일 · 달', 'Power-demand-weighted total degree days · month', 'power'),
  // 앞으로 15일 가스 소비 가중 HDD — 하루 네 번(예보 모델이 도는 때마다) 낸다. 「15일 전망」 화면(gas.html)의 자료
  multi('us6-gas-hdd-15d', 'hdd', 'd15', GAS_W, '가스 소비 가중 HDD · 앞으로 15일', 'Gas-consumption-weighted HDD · next 15 days', 'gas'),
  multi('us6-power-tdd-15d', 'tdd', 'd15', POW_W, '전력 수요 가중 총 도일 · 앞으로 15일', 'Power-demand-weighted total degree days · next 15 days', 'power'),
);

// ── 동아시아 도일(기준 18°C, 하루 평균 = 기상청 일 최고 · 최저 평균) · 농산물(남반구 여름 산지) · 강수 · 적설 ──
const REGIONS_N = new Set(['hrb50953', 'cch54161']);      // 북반구 겨울 산지(생육 도일이 지금은 거의 0)
const WINTER_EVID_C = E('겨울에는 하루 평균이 기준(10°C) 아래라 거의 0 — 분포가 0 에 몰린다(봄부터 의미 있는 값)', 'In winter the daily mean sits below the 10°C base, so the total is near 0 (meaningful from spring)', 'opened');
const CROP_EVID = E('산지 표시(옥수수 · 대두 주산지)는 공개 생산 통계 기준 — 원문 대조 전', 'Growing-region label (corn · soybeans) follows public production statistics — not yet checked against the source', 'unverified');
const C_EVID = (base, cap) => [
  E(cap ? `하루 생육 도일 = max(0, min(하루 평균, ${cap}°C) − ${base}°C)(평균법 · 상한)` : `하루 HDD = max(0, ${base}°C − 하루 평균)`, cap ? `Daily GDD = max(0, min(daily mean, ${cap}°C) − ${base}°C) (average method, capped)` : `Daily HDD = max(0, ${base}°C − daily mean)`, 'unverified'),
  E('하루 평균 = 그 나라 기상청 일 최고 · 최저 평균(0.1°C)', 'Daily mean = national met service daily high/low average (0.1°C)', 'unverified'),
  E('끝난 날은 관측값으로 고정하고 남은 날만 예보한다(관측 잠금)', 'Finished days are fixed to observations; only remaining days are forecast', 'opened'),
  E('정산지수 · 계약 가치로 바꾸지 않는다 — 날씨 지표 그대로', 'Never converted to a settlement index or contract value', 'opened'),
];
const cdd = (loc, kind, base, cap, cat, brief, src, period = 'month') => {
  const c = CITY[loc];
  return dd({ id: `${SLUG(c.city)}-${loc}-${kind}-${period === 'd15' ? '15d' : period}`, kind, period, comps: [{ location: loc, weight: 1 }], city: c.city, city_ko: c.city_ko, station: c.station,
    station_name: `${c.station} ${c.report}`, station_name_ko: `${c.station} ${c.report}`, brief,
    extra: { unit: kind.toUpperCase(), base_temp: base, cap_temp: cap, category: cat, temp_unit: 'C', source_report: src, scoring_source: { ko: `${c.report} 일 자료 — 공개 자료(가정)`, en: `${c.report} daily data — public (assumed)` },
      finalized_at_rule: 'after the national daily data for the last day', evidence: C_EVID(base, cap).concat(extraEvid(loc), REGIONS_N.has(loc) && kind === 'gdd' ? [WINTER_EVID_C] : []), bin_width: kind === 'gdd' ? 10 : 10, cdf_step: 2, tolerance: 10,
      country: c.country || 'US', crops: cropOf(loc) } });
};
module.exports.push(
  cdd('tyo47662', 'hdd', 18, undefined, 'asia', { ko: '도쿄 난방 도일(18°C) · 달', en: 'Tokyo HDD (18°C) · month' }, 'JMA daily max/min (Tokyo 47662)'),
  cdd('sha58367', 'hdd', 18, undefined, 'asia', { ko: '상하이 난방 도일(18°C) · 달', en: 'Shanghai HDD (18°C) · month' }, 'CMA daily max/min (Shanghai 58367)'),
  cdd('saar', 'gdd', 10, 30, 'ag', { ko: '로사리오 생육 도일(10/30°C) · 달', en: 'Rosario GDD (10/30°C) · month' }, 'SMN daily max/min (Rosario SAAR)'),
  cdd('saco', 'gdd', 10, 30, 'ag', { ko: '코르도바 생육 도일(10/30°C) · 달', en: 'Córdoba GDD (10/30°C) · month' }, 'SMN daily max/min (Córdoba SACO)'),
  cdd('sblo', 'gdd', 10, 30, 'ag', { ko: '론드리나 생육 도일(10/30°C) · 달', en: 'Londrina GDD (10/30°C) · month' }, 'INMET daily max/min (Londrina SBLO)'),
  cdd('sbcy', 'gdd', 10, 30, 'ag', { ko: '쿠이아바 생육 도일(10/30°C) · 달', en: 'Cuiabá GDD (10/30°C) · month' }, 'INMET daily max/min (Cuiabá SBCY)'),
  cdd('a904', 'gdd', 10, 30, 'ag', { ko: '소히주 생육 도일(10/30°C) · 달', en: 'Sorriso GDD (10/30°C) · month' }, 'INMET daily max/min (Sorriso A904)'),
  // 원자재 쪽 확장(12/1 운영자): 동아시아 도일에 베이징 · 오사카, 앞으로 15일 전망(동아시아 난방 도일 셋 · 남미 여름 산지 생육 도일 넷)
  cdd('bjs54511', 'hdd', 18, undefined, 'asia', { ko: '베이징 난방 도일(18°C) · 달', en: 'Beijing HDD (18°C) · month' }, 'CMA daily max/min (Beijing 54511)'),
  cdd('osa47772', 'hdd', 18, undefined, 'asia', { ko: '오사카 난방 도일(18°C) · 달', en: 'Osaka HDD (18°C) · month' }, 'JMA daily max/min (Osaka 47772)'),
  cdd('tyo47662', 'hdd', 18, undefined, 'asia', { ko: '도쿄 난방 도일(18°C) · 앞으로 15일', en: 'Tokyo HDD (18°C) · next 15 days' }, 'JMA daily max/min (Tokyo 47662)', 'd15'),
  cdd('sha58367', 'hdd', 18, undefined, 'asia', { ko: '상하이 난방 도일(18°C) · 앞으로 15일', en: 'Shanghai HDD (18°C) · next 15 days' }, 'CMA daily max/min (Shanghai 58367)', 'd15'),
  cdd('bjs54511', 'hdd', 18, undefined, 'asia', { ko: '베이징 난방 도일(18°C) · 앞으로 15일', en: 'Beijing HDD (18°C) · next 15 days' }, 'CMA daily max/min (Beijing 54511)', 'd15'),
  cdd('saar', 'gdd', 10, 30, 'ag', { ko: '로사리오 생육 도일(10/30°C) · 앞으로 15일', en: 'Rosario GDD (10/30°C) · next 15 days' }, 'SMN daily max/min (Rosario SAAR)', 'd15'),
  cdd('saco', 'gdd', 10, 30, 'ag', { ko: '코르도바 생육 도일(10/30°C) · 앞으로 15일', en: 'Córdoba GDD (10/30°C) · next 15 days' }, 'SMN daily max/min (Córdoba SACO)', 'd15'),
  cdd('sblo', 'gdd', 10, 30, 'ag', { ko: '론드리나 생육 도일(10/30°C) · 앞으로 15일', en: 'Londrina GDD (10/30°C) · next 15 days' }, 'INMET daily max/min (Londrina SBLO)', 'd15'),
  cdd('a904', 'gdd', 10, 30, 'ag', { ko: '소히주 생육 도일(10/30°C) · 앞으로 15일', en: 'Sorriso GDD (10/30°C) · next 15 days' }, 'INMET daily max/min (Sorriso A904)', 'd15'),
  // 북반구 겨울 산지도 지금부터 낸다(운영자 12/1) — 이 계절엔 거의 0 에 몰린 분포. 그대로 보여 주고 성적은 기준선이 0 이면 BSS 를 내지 않는다
  cdd('hrb50953', 'gdd', 10, 30, 'ag', { ko: '하얼빈 생육 도일(10/30°C) · 달', en: 'Harbin GDD (10/30°C) · month' }, 'CMA daily max/min (Harbin 50953)'),
  cdd('cch54161', 'gdd', 10, 30, 'ag', { ko: '창춘 생육 도일(10/30°C) · 달', en: 'Changchun GDD (10/30°C) · month' }, 'CMA daily max/min (Changchun 54161)'),
);
// 미국 콘벨트 생육 도일 — 미국 관례 기준 50°F · 상한 86°F, 하루 평균 = 기후보고(CLI) 최고 · 최저 평균(평균법 단순화)
const WINTER_EVID = E('겨울에는 하루 평균이 기준 아래라 거의 0 — 분포가 0 에 몰린다(봄부터 의미 있는 값)', 'In winter the daily mean sits below the base, so the total is near 0 (meaningful from spring)', 'opened');
const usGdd = (loc) => {
  const c = CITY[loc];
  return dd({ id: `${SLUG(c.city)}-${loc}-gdd-month`, kind: 'gdd', period: 'month', comps: [{ location: loc, weight: 1 }], city: c.city, city_ko: c.city_ko, station: c.station,
    station_name: `${c.station} CLI`, station_name_ko: `${c.station} 기후보고`, brief: { ko: `${c.city_ko} 생육 도일(50/86°F) · 달`, en: `${c.city} GDD (50/86°F) · month` },
    extra: { unit: 'GDD', base_temp: 50, cap_temp: 86, temp_unit: 'F', category: 'ag', crops: cropOf(loc), bin_width: 10, cdf_step: 2, tolerance: 10,
      evidence: [E('하루 생육 도일 = max(0, min(하루 평균, 86°F) − 50°F) — 미국 관례(최고 86°F · 최저 50°F 로 자른 뒤 평균)를 평균에 상한을 두는 식으로 단순화', 'Daily GDD = max(0, min(daily mean, 86°F) − 50°F) — simplifies the US convention (clip high at 86°F and low at 50°F, then average)', 'unverified'),
        E('하루 평균 = 기후보고(CLI)의 하루 최고 · 최저 평균(지방표준시 하루)', 'Daily mean = average of the CLI daily high and low (local standard time day)', 'unverified'),
        E('끝난 날은 관측값으로 고정하고 남은 날만 예보한다(관측 잠금)', 'Finished days are fixed to observations; only remaining days are forecast', 'opened'),
        E('정산지수 · 계약 가치로 바꾸지 않는다 — 날씨 지표 그대로', 'Never converted to a settlement index or contract value', 'opened'), WINTER_EVID].concat(extraEvid(loc)) } });
};
module.exports.push(usGdd('kdsm'), usGdd('kpia'));

const P_EVID = (unit) => [
  E(unit === 'mm' ? '하루 강수 = 그 나라 기상청 일 강수(mm), 미량은 0' : '하루 강수 = 기후보고(CLI) 일 강수(0.01 in), 미량(T)은 0', unit === 'mm' ? 'Daily precipitation = national daily total (mm), trace = 0' : 'Daily precipitation = CLI daily total (0.01 in), trace (T) = 0', unit === 'mm' ? 'unverified' : 'opened'),
  E('하루 기준: 지방표준시 하루', 'Day window: local standard time day', 'unverified'),
  E('엔진 가정: 예보지수의 강수 확률은 미량까지 「강수 있음」으로 센다 — 판정 기준(측정 가능 0.01 in 이상)으로 바꿀 때 미량 몫을 뺀다', 'Engine assumption: the forecast index counts trace as precipitation; converting to the judged rule (measurable ≥ 0.01 in) removes the trace share', 'unverified'),
];
const PCITY = { knyc: CITY.knyc, kord: CITY.kord, kbos: CITY.kbos, kmsp: CITY.kmsp, katl: CITY.katl, kdfw: CITY.kdfw,
  saar: CITY.saar, sbcy: CITY.sbcy, saco: CITY.saco, sblo: CITY.sblo, kdsm: CITY.kdsm, kpia: CITY.kpia,
  a904: CITY.a904, plt33506: CITY.plt33506, hrb50953: CITY.hrb50953, cch54161: CITY.cch54161 };
const WIDE = { sbcy: 50, sblo: 50, a904: 50, plt33506: 10, hrb50953: 5, cch54161: 5 };      // 여름 우기 산지는 넓게 · 겨울 마른 산지(중국 동북)는 좁게
function pr({ loc, kind, period, cat, tier }) {
  const c = PCITY[loc], us = !c.dst && c.dst !== null, mm = c.report !== 'CLI';
  const unit = kind === 'snow' ? 'in10' : mm ? 'mm' : 'in100';
  const occ = kind === 'occurrence';
  const label = occ ? { ko: '측정 가능한 비(0.01 in 이상)', en: 'Measurable rain (≥ 0.01 in)' } : kind === 'snow' ? { ko: '적설 합계', en: 'Snowfall total' } : { ko: '강수량 합계', en: 'Precipitation total' };
  return {
    id: `${SLUG(c.city)}-${loc}-${occ ? 'rain-day' : kind === 'snow' ? 'snow-month' : period === 'd15' ? 'precip-15d' : 'precip-month'}`,
    city: c.city, city_ko: c.city_ko, station: c.station, station_name: `${c.station} ${c.report}`, station_name_ko: `${c.station} ${c.report}`, location: loc,
    variable: occ ? 'rain' : kind === 'snow' ? 'snow' : 'precip', category: cat, unit, rounding: mm ? 'integer' : 'hundredth', day_window: 'local_standard_time',
    source_report: mm ? `${c.report} daily precipitation (${c.station})` : `NWS Daily Climate Report (CLI) ${kind === 'snow' ? 'snowfall' : 'precipitation'}`,
    finalized_at_rule: period ? 'first CLI after period end' : 'first CLI after day end', revision_rule: 'revisions after finalization ignored', revision: 'ignore_after_final',
    country: c.country || 'US', kr_city: false, crops: cropOf(loc),
    measurement: occ ? 'precip_occurrence' : kind === 'snow' ? 'snow_total' : 'precip_total', precip_kind: kind === 'snow' ? 'snow' : 'rain', period: period || null,
    report_chain: null, report_minutes: null, model: { measurable_share: 0.8 },
    scoring_source: mm ? { ko: `${c.report} 일 자료 — 공개 자료(가정)`, en: `${c.report} daily data — public (assumed)` } : { ko: 'NWS 기후보고(CLI) — 공개 자료', en: 'NWS CLI — public' }, proxy: false,
    presentation: occ ? 'occurrence' : 'bins', inner_bins: 6, std_utc_offset_hours: c.std, zone: { std: c.std, dst: c.dst === undefined ? 'US' : c.dst },
    bin_width: kind === 'snow' ? 10 : mm ? (WIDE[loc] || 25) : 50,
    cdf_step: occ ? 1 : kind === 'snow' ? 2 : 5,      // 하루 발생은 0 과 0.01 in 를 가를 수 있어야 한다(눈금 1)
    tolerance: kind === 'snow' ? 10 : mm ? (WIDE[loc] || 25) : 50,
    tier: tier || null,
    brief: { ko: `${c.station} ${label.ko}${period === 'd15' ? ' · 앞으로 15일' : period ? ' · 달' : ''}`, en: `${c.station} ${label.en}${period === 'd15' ? ' · next 15 days' : period ? ' · month' : ''}` },
    period_label: period ? PER[period] : null,
    evidence: extraEvid(loc).concat(kind === 'snow' ? [E('하루 적설 = 기후보고(CLI) 일 적설(0.1 in), 미량은 0', 'Daily snowfall = CLI daily snowfall (0.1 in), trace = 0', 'opened'), E('엔진 가정: 그날 하루 평균 기온 33°F 이하 = 강수 10:1, 33~36°F = 5:1 로 눈', 'Engine assumption: snow at 10:1 when the daily mean ≤ 33°F, 5:1 at 33–36°F', 'unverified')] : P_EVID(unit)),
    history: [],
  };
}
module.exports.push(
  ...['knyc', 'kord', 'katl', 'kdfw'].map((loc) => pr({ loc, kind: 'occurrence', cat: 'rain_day' })),
  ...['knyc', 'kord', 'kbos', 'katl', 'kdfw'].map((loc) => pr({ loc, kind: 'rain', period: 'month', cat: 'rain_month' })),
  ...['knyc', 'kord', 'kbos', 'kmsp'].map((loc) => pr({ loc, kind: 'snow', period: 'month', cat: 'snow_month' })),
  pr({ loc: 'saar', kind: 'rain', period: 'month', cat: 'ag', tier: 'pro' }),
  pr({ loc: 'sbcy', kind: 'rain', period: 'month', cat: 'ag', tier: 'pro' }),
  ...['saco', 'sblo', 'kdsm', 'kpia'].map((loc) => pr({ loc, kind: 'rain', period: 'month', cat: 'ag', tier: 'pro' })),
  // 마투그로수 북부(여름 우기) · 우크라이나 중부 · 중국 동북(지금은 겨울 — 강수만, 생육 도일은 봄부터)
  ...['a904', 'plt33506', 'hrb50953', 'cch54161'].map((loc) => pr({ loc, kind: 'rain', period: 'month', cat: 'ag', tier: 'pro' })),
  // 앞으로 15일 강수량 — 남미 여름 산지 넷
  ...['saar', 'saco', 'sblo', 'a904'].map((loc) => pr({ loc, kind: 'rain', period: 'd15', cat: 'ag', tier: 'pro' })),
);

// ── 기온 도시 확대(12/1 운영자 「시뮬레이션으로 먼저」) ── 하루 기온이 실제로 거래되는 도시들. 지점 · 규칙은 모두 「확인 필요」 — 규칙 원문을 대조하기 전이다.
// 미국 = 기후보고(CLI) 하루 최고 · 최저(°F 정수, 지방표준시 하루). 미국 밖 = 공항 30분 관측 최고(°C 정수, 공개 METAR 로 대체 채점). 한국 도시는 넣지 않는다.
const T_LEADS = [0, 1, 2, 3];      // 거래가 몰리는 오늘 ~ 사흘 뒤만
const usT = (code, loc, v, city, city_ko, station, name, name_ko, std, dst) => ({
  id: `${code}-${loc}-${v}-cli`, city, city_ko, station, station_name: name, station_name_ko: name_ko, location: loc,
  variable: v, category: v, unit: 'F', rounding: 'integer', day_window: 'local_standard_time', source_report: 'NWS Daily Climate Report (CLI)',
  finalized_at_rule: 'first CLI after day end', revision_rule: 'revisions after finalization ignored', revision: 'ignore_after_final', country: 'US', kr_city: false,
  measurement: v === 'tmax' ? 'official_daily_max' : 'official_daily_min', report_chain: 'F_int', report_minutes: null, model: { subhourly_excess: v === 'tmax' ? 0.75 : 0.55 },
  scoring_source: { ko: 'NWS 기후보고(CLI) — 공개 자료', en: 'NWS CLI — public' }, proxy: false,
  presentation: 'bins', bin_width: 2, inner_bins: 6, tolerance: 2, std_utc_offset_hours: std, zone: { std, dst: dst === undefined ? 'US' : dst }, sim_leads: T_LEADS,
  brief: { ko: `${station} 공식 ${v === 'tmax' ? '최고' : '최저'}(CLI)`, en: `${station} official ${v === 'tmax' ? 'high' : 'low'} (CLI)` },
  evidence: [
    E(`지점: ${name_ko}(${station}) — 이 도시의 판정 지점인지 규칙 원문 대조 전`, `Station: ${name} (${station}) — not yet checked against the rule text for this city`, 'unverified'),
    E(`자료: NWS 기후보고(CLI)의 하루 ${v === 'tmax' ? '최고' : '최저'} · 지방표준시 하루 · 확정 뒤 수정 미반영(뉴욕과 같은 계열로 가정)`, `Source: NWS Daily Climate Report daily ${v === 'tmax' ? 'maximum' : 'minimum'}, local standard time day, revisions after finalization not counted (assumed same family as New York)`, 'unverified'),
    E(`엔진 가정: 공식 ${v === 'tmax' ? '최고는 정시 관측 최고보다 평균 0.75°F 높다' : '최저는 정시 관측 최저보다 평균 0.55°F 낮다'}`, `Engine assumption: the official ${v === 'tmax' ? 'high averages 0.75°F above the top-of-hour high' : 'low averages 0.55°F below the top-of-hour low'}`, 'opened'),
  ],
  history: [],
});
const intlT = (code, loc, city, city_ko, station, name, name_ko, country, std, dst) => ({
  id: `${code}-${loc}-tmax-hourly`, city, city_ko, station, station_name: name, station_name_ko: name_ko, location: loc,
  variable: 'tmax', category: 'tmax', unit: 'C', rounding: 'integer', day_window: 'local_civil', source_report: `Daily history (${station})`,
  finalized_at_rule: 'next day first data release', revision_rule: 'revisions before next day first data counted', revision: 'count_before_next_day', country, kr_city: false,
  measurement: 'hourly_report_max', report_chain: 'C_whole', report_minutes: [0, 30], model: {},
  scoring_source: { ko: `공개 METAR(${station})로 대체 채점`, en: `Scored on public METAR (${station}) as a stand-in` }, proxy: true,
  presentation: 'bins', bin_width: 1, inner_bins: 5, tolerance: 1, std_utc_offset_hours: std, zone: { std, dst }, sim_leads: T_LEADS,
  brief: { ko: `${station} 30분 관측 최고`, en: `${station} half-hourly-report high` },
  evidence: [
    E(`지점: ${name_ko}(${station}) — 이 도시의 판정 지점인지 규칙 원문 대조 전`, `Station: ${name} (${station}) — not yet checked against the rule text for this city`, 'unverified'),
    E('자료: 공항 30분 관측의 하루 최고(°C 정수) · 지방 시각 하루(파리와 같은 계열로 가정)', 'Source: daily maximum of half-hourly airport reports (whole °C), local civil day (assumed same family as Paris)', 'unverified'),
    E('채점은 공개 METAR 로 대신한다(판정 자료 원본은 라이선스 전이라 쓰지 않는다)', 'Scored on public METAR as a stand-in (the original reporting source is not used before licensing)', 'opened'),
  ],
  history: [],
});
module.exports.splice(6, 0,
  usT('chi', 'kmdw', 'tmax', 'Chicago', '시카고', 'KMDW', 'Midway', '미드웨이', -6), usT('chi', 'kmdw', 'tmin', 'Chicago', '시카고', 'KMDW', 'Midway', '미드웨이', -6),
  usT('mia', 'kmia', 'tmax', 'Miami', '마이애미', 'KMIA', 'Miami Intl', '마이애미 국제공항', -5), usT('mia', 'kmia', 'tmin', 'Miami', '마이애미', 'KMIA', 'Miami Intl', '마이애미 국제공항', -5),
  usT('lax', 'klax', 'tmax', 'Los Angeles', '로스앤젤레스', 'KLAX', 'Los Angeles Intl', '로스앤젤레스 국제공항', -8), usT('lax', 'klax', 'tmin', 'Los Angeles', '로스앤젤레스', 'KLAX', 'Los Angeles Intl', '로스앤젤레스 국제공항', -8),
  usT('aus', 'kaus', 'tmax', 'Austin', '오스틴', 'KAUS', 'Austin-Bergstrom', '오스틴 버그스트롬', -6), usT('aus', 'kaus', 'tmin', 'Austin', '오스틴', 'KAUS', 'Austin-Bergstrom', '오스틴 버그스트롬', -6),
  usT('den', 'kden', 'tmax', 'Denver', '덴버', 'KDEN', 'Denver Intl', '덴버 국제공항', -7), usT('den', 'kden', 'tmin', 'Denver', '덴버', 'KDEN', 'Denver Intl', '덴버 국제공항', -7),
  usT('phl', 'kphl', 'tmax', 'Philadelphia', '필라델피아', 'KPHL', 'Philadelphia Intl', '필라델피아 국제공항', -5), usT('phl', 'kphl', 'tmin', 'Philadelphia', '필라델피아', 'KPHL', 'Philadelphia Intl', '필라델피아 국제공항', -5),
  usT('hou', 'khou', 'tmax', 'Houston', '휴스턴', 'KHOU', 'Hobby', '하비 공항', -6), usT('hou', 'khou', 'tmin', 'Houston', '휴스턴', 'KHOU', 'Hobby', '하비 공항', -6),
  usT('phx', 'kphx', 'tmax', 'Phoenix', '피닉스', 'KPHX', 'Sky Harbor', '스카이하버', -7, null), usT('phx', 'kphx', 'tmin', 'Phoenix', '피닉스', 'KPHX', 'Sky Harbor', '스카이하버', -7, null),
  usT('sea', 'ksea', 'tmax', 'Seattle', '시애틀', 'KSEA', 'Seattle-Tacoma', '시애틀 터코마', -8), usT('sea', 'ksea', 'tmin', 'Seattle', '시애틀', 'KSEA', 'Seattle-Tacoma', '시애틀 터코마', -8),
  usT('sfo', 'ksfo', 'tmax', 'San Francisco', '샌프란시스코', 'KSFO', 'San Francisco Intl', '샌프란시스코 국제공항', -8), usT('sfo', 'ksfo', 'tmin', 'San Francisco', '샌프란시스코', 'KSFO', 'San Francisco Intl', '샌프란시스코 국제공항', -8),
  usT('dca', 'kdca', 'tmax', 'Washington DC', '워싱턴 DC', 'KDCA', 'Reagan National', '레이건 내셔널', -5), usT('dca', 'kdca', 'tmin', 'Washington DC', '워싱턴 DC', 'KDCA', 'Reagan National', '레이건 내셔널', -5),
  usT('las', 'klas', 'tmax', 'Las Vegas', '라스베이거스', 'KLAS', 'Harry Reid Intl', '해리 리드 국제공항', -8), usT('las', 'klas', 'tmin', 'Las Vegas', '라스베이거스', 'KLAS', 'Harry Reid Intl', '해리 리드 국제공항', -8),
  usT('bos', 'kbos', 'tmax', 'Boston', '보스턴', 'KBOS', 'Logan', '로건 공항', -5), usT('bos', 'kbos', 'tmin', 'Boston', '보스턴', 'KBOS', 'Logan', '로건 공항', -5),
  usT('atl', 'katl', 'tmax', 'Atlanta', '애틀랜타', 'KATL', 'Hartsfield-Jackson', '하츠필드 잭슨', -5), usT('atl', 'katl', 'tmin', 'Atlanta', '애틀랜타', 'KATL', 'Hartsfield-Jackson', '하츠필드 잭슨', -5),
  usT('dfw', 'kdfw', 'tmax', 'Dallas', '댈러스', 'KDFW', 'Dallas/Fort Worth', '댈러스 포트워스', -6), usT('dfw', 'kdfw', 'tmin', 'Dallas', '댈러스', 'KDFW', 'Dallas/Fort Worth', '댈러스 포트워스', -6),
  intlT('lon', 'eglc', 'London', '런던', 'EGLC', 'London City', '런던 시티 공항', 'GB', 0, 'EU'),
  intlT('tyo', 'rjtt', 'Tokyo', '도쿄', 'RJTT', 'Haneda', '하네다', 'JP', 9, null),
  intlT('muc', 'eddm', 'Munich', '뮌헨', 'EDDM', 'Munich', '뮌헨 공항', 'DE', 1, 'EU'),
  intlT('yyz', 'cyyz', 'Toronto', '토론토', 'CYYZ', 'Pearson', '피어슨 공항', 'CA', -5, 'US'),
);

// ── 전지구 기온(12/2 운영자 「권고대로」) ── 달 평균 전지구 지표 기온 편차. 기관마다 기준 기간 · 자료가 달라 값이 다르므로 정의를 기관별로 따로 둔다.
// 안에서는 0.01°C 를 1 로 둔 정수 눈금(단위 cC)으로 계산하고 화면에서 100 으로 나눈다. 숫자(수준 · 기관 차이 · 발표 지연)는 모두 가정이고, 규칙 원문 대조 전이다.
// 끝난 날은 공개 일 자료(재분석)로 고정하고 남은 날만 예보한다. 기관 발표값은 일 자료 평균과 조금 다르다(report_sd).
const GLB = (key, loc, station, name, name_ko, base, lag, src_ko, src_en) => ({
  id: `global-${key}-anom-month`, city: 'Global', city_ko: '전지구', station, station_name: name, station_name_ko: name_ko, location: loc,
  variable: 'tanom', category: 'climate', unit: 'cC', rounding: 'hundredth_c', day_window: 'local_standard_time', source_report: name,
  finalized_at_rule: 'first monthly release', revision_rule: 'later revisions of past months ignored', revision: 'ignore_after_final', country: 'ZZ', kr_city: false,
  measurement: 'period_mean', dd_kind: 'anom', aggregate: 'mean', base_temp: 0, period: 'month', components: [{ location: loc, weight: 1, station, city: 'Global', city_ko: '전지구' }],
  report_chain: null, report_minutes: null, model: {}, report_sd: 1.5, publish_lag_days: lag,
  scoring_source: { ko: src_ko, en: src_en }, proxy: false,
  presentation: 'bins', bin_width: 5, inner_bins: 6, cdf_step: 1, tolerance: 3, std_utc_offset_hours: 0, zone: { std: 0, dst: null },
  brief: { ko: `${station} 달 평균 편차`, en: `${station} monthly mean anomaly` }, period_label: PER.month,
  kind_label: { ko: '전지구 기온 편차', en: 'Global temperature anomaly' }, baseline: base, weights_note: null,
  evidence: [
    E(`자료: ${name_ko}의 달 평균 전지구 지표 기온 편차 · 기준 기간 ${base.ko}`, `Source: monthly global mean surface temperature anomaly from ${name}, baseline ${base.en}`, 'unverified'),
    E('판정: 그 달 값의 첫 발표(0.01°C 단위) — 뒤에 고쳐진 지난달 값은 반영하지 않는 것으로 가정', 'Rule: the first release for the month (to 0.01°C); later revisions of past months assumed not counted', 'unverified'),
    E('끝난 날은 공개 일 자료로 고정하고 남은 날만 예보한다. 기관 발표값과 일 자료 평균의 차이는 범위에 넣는다', 'Finished days are fixed to public daily data; only remaining days are forecast. The gap between the agency value and the daily-data mean is included in the range', 'opened'),
    E('날씨 · 기후 지표 그대로 — 정산지수 · 계약 가치로 바꾸지 않는다', 'A weather and climate figure only — never converted to a settlement index or contract value', 'opened'),
  ],
  history: [],
});
module.exports.push(
  GLB('giss', 'glb_giss', 'GISTEMP', 'NASA GISTEMP v4 (land–ocean)', 'NASA GISTEMP v4(육지 · 해양)', { ko: '1951~1980', en: '1951–1980' }, 10, 'NASA GISTEMP 월 자료 — 공개', 'NASA GISTEMP monthly — public'),
  GLB('noaa', 'glb_noaa', 'NOAAGlobalTemp', 'NOAA NCEI NOAAGlobalTemp', 'NOAA NCEI NOAAGlobalTemp', { ko: '1901~2000(20세기 평균)', en: '1901–2000 (20th-century average)' }, 12, 'NOAA NCEI 월 자료 — 공개', 'NOAA NCEI monthly — public'),
  GLB('era5', 'glb_era5', 'ERA5', 'Copernicus C3S ERA5', '코페르니쿠스 C3S ERA5', { ko: '1991~2020', en: '1991–2020' }, 6, '코페르니쿠스 C3S 월 자료 — 공개', 'Copernicus C3S monthly — public'),
);
