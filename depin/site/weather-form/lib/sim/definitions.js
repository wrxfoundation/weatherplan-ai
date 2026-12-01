'use strict';
// 관측 정의(판정 기준) — 정산 자료가 「무엇을, 어느 하루 동안, 어떤 해상도로」 찍는지를 그대로 옮긴 것.
// 근거 표기(evidence.status): opened = 원문을 직접 열어 확인(research/market.md (B)) · snippet = 검색 요약만 · unverified = 확인 전 가정.
// 이 파일에는 거래소 이름을 쓰지 않는다(정의는 날씨 층이다). 거래소와 잇는 표는 data/sim/contract-links.json — 미국판 · CONTRACT_LAYER=on 에서만 나간다.
// 한국 지점 정의는 두지 않는다(README 3절 6).
const E = (ko, en, status) => ({ rule: { ko, en }, status });

module.exports = [
  {
    id: 'nyc-knyc-tmax-cli', city: 'New York', city_ko: '뉴욕', station: 'KNYC', station_name: 'Central Park', station_name_ko: '센트럴파크', location: 'knyc',
    variable: 'tmax', unit: 'F', rounding: 'integer', day_window: 'local_standard_time', source_report: 'NWS Daily Climate Report (CLI)',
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
      E('엔진 가정: 공식 최고는 정시 관측 최고보다 평균 0.75°F 높다', 'Engine assumption: official high averages 0.75°F above the top-of-hour high', 'opened'),
    ],
    history: [],
  },
  {
    id: 'nyc-knyc-tmin-cli', city: 'New York', city_ko: '뉴욕', station: 'KNYC', station_name: 'Central Park', station_name_ko: '센트럴파크', location: 'knyc',
    variable: 'tmin', unit: 'F', rounding: 'integer', day_window: 'local_standard_time', source_report: 'NWS Daily Climate Report (CLI)',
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
      E('엔진 가정: 공식 최저는 정시 관측 최저보다 평균 0.55°F 낮다', 'Engine assumption: official low averages 0.55°F below the top-of-hour low', 'opened'),
    ],
    history: [],
  },
  {
    id: 'nyc-klga-tmax-hourly', city: 'New York', city_ko: '뉴욕', station: 'KLGA', station_name: 'LaGuardia', station_name_ko: '라과디아', location: 'klga',
    variable: 'tmax', unit: 'F', rounding: 'integer', day_window: 'local_civil', source_report: 'Wunderground daily history (KLGA)',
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
    variable: 'tmax', unit: 'F', rounding: 'tenth', day_window: 'local_civil', source_report: 'NOAA RTMA hourly analysis (2.5 km)',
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
    variable: 'tmin', unit: 'F', rounding: 'integer', day_window: 'local_standard_time', source_report: 'NWS Daily Climate Report (CLIMSP)',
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
    variable: 'tmax', unit: 'C', rounding: 'integer', day_window: 'local_civil', source_report: 'Daily history (LFPB)',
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
};
const KIND = { hdd: { ko: '난방 도일(HDD)', en: 'Heating degree days (HDD)' }, cdd: { ko: '냉방 도일(CDD)', en: 'Cooling degree days (CDD)' }, tdd: { ko: '총 도일(HDD+CDD)', en: 'Total degree days (HDD+CDD)' } };
const PER = { week: { ko: '주(월~일)', en: 'week (Mon–Sun)' }, month: { ko: '달', en: 'month' } };
const SIZE = { week: { bin_width: 10, cdf_step: 2, tolerance: 10 }, month: { bin_width: 25, cdf_step: 5, tolerance: 25 } };
const DD_EVID = [
  E('하루 도일: HDD = max(0, 65°F − 하루 평균), CDD = max(0, 하루 평균 − 65°F)', 'Daily degree days: HDD = max(0, 65°F − daily mean), CDD = max(0, daily mean − 65°F)', 'unverified'),
  E('하루 평균 = 기후보고(CLI)의 하루 최고 · 최저 평균(지방표준시 하루)', 'Daily mean = average of the CLI daily high and low (local standard time day)', 'unverified'),
  E('끝난 날은 관측값으로 고정하고 남은 날만 예보한다(관측 잠금)', 'Finished days are fixed to observations; only remaining days are forecast (observation lock)', 'opened'),
  E('정산지수 · 계약 가치로 바꾸지 않는다 — 날씨 지표 그대로', 'Never converted to a settlement index or contract value — weather figure only', 'opened'),
];
function dd({ id, kind, period, comps, city, city_ko, station, station_name, station_name_ko, brief, weights_note }) {
  const first = CITY[comps[0].location];
  return Object.assign({
    id, city, city_ko, station, station_name, station_name_ko, location: comps[0].location,
    variable: kind, unit: kind.toUpperCase(), rounding: 'tenth', day_window: 'local_standard_time', source_report: 'NWS Daily Climate Report (CLI) daily high and low',
    finalized_at_rule: 'first CLI after period end', revision_rule: 'revisions after finalization ignored', revision: 'ignore_after_final', country: 'US', kr_city: false,
    measurement: 'degree_days', dd_kind: kind, base_temp: 65, period, components: comps.map((c) => Object.assign({ station: CITY[c.location].station, city: CITY[c.location].city, city_ko: CITY[c.location].city_ko }, c)),
    report_chain: null, report_minutes: null, model: {},
    scoring_source: { ko: 'NWS 기후보고(CLI) — 공개 자료', en: 'NWS CLI — public' }, proxy: false,
    presentation: 'bins', inner_bins: 6, std_utc_offset_hours: first.std, zone: { std: first.std, dst: 'US' },
    brief, period_label: PER[period], kind_label: KIND[kind], weights_note: weights_note || null,
    evidence: DD_EVID.concat(weights_note ? [E('가중치는 예시 — 실제 소비 · 수요 비중으로 바꿔야 함', 'Weights are examples — replace with real consumption or load shares', 'unverified')] : []),
    history: [],
  }, SIZE[period]);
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
);
