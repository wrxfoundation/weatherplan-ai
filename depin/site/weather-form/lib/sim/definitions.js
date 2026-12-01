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
      E('엔진 가정: 공식 최고는 정시 관측 최고보다 평균 0.75°F 높다', 'Engine assumption: official high averages 0.75°F above the top-of-hour high', 'opened'),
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
