/*
 * 날씨 리허설 — 매장 운영안 × 날씨 시나리오 시뮬레이터 (내부 프로토타입)
 *
 * 아이디어 출처: 운영안 × 위기 조건 행렬을 돌려 버티는 설계만 남기는 접근(공개 해커톤 사례).
 * 코드 · 이름 · 화면은 새로 만들었고, 우리 자산(기상 판정 기준 · 실내 측정기 · 환기청정기 ·
 * 날씨 데이터)을 변수로 넣은 것이 다르다.
 *
 * 모든 숫자는 가정값이다. 매출 · 수익 약속이나 예측이 아니다.
 * 판정 기준: lib/weatherStandards.js (기상청 · 환경부 기준) — 폭염 33°C · 한파 −12°C ·
 * 초미세먼지 나쁨 36㎍/㎥ 이상.
 */
(function (root) {
  'use strict';

  // ---------- 판정 기준 (lib/weatherStandards.js 와 같은 값) ----------
  // 지역별 월 임대료(만 원) — 2025 상가건물임대차 실태조사 보도에 나온 시도만. 없는 시도는 넣지 않는다.
  var REGIONS = [
    { key: 'seoul', name: '서울', rent: 158 }, { key: 'incheon', name: '인천', rent: 129 }, { key: 'daegu', name: '대구', rent: 127 },
    { key: 'gyeonggi', name: '경기', rent: 126 }, { key: 'jeju', name: '제주', rent: 119 }, { key: 'kr', name: '전국 평균', rent: 112 },
    { key: 'gyeongbuk', name: '경북', rent: 85 }, { key: 'chungnam', name: '충남', rent: 72 }, { key: 'jeonbuk', name: '전북', rent: 57 },
    { key: 'jeonnam', name: '전남', rent: 49 }
  ];
  var STD = { heat: 33, heatWarn: 35, cold: -12, pmBad: 36, heavyRain: 30 };

  // ---------- 서울 평년 근사 (가정 — KWeather 실측으로 교체 예정) ----------
  // tMean: 월평균기온, rainDays: 월 강수일, rainMm: 강수일 평균 강수량, pmBad: 초미세먼지 나쁨 일수
  var CLIMATE = {
    name: '서울(평년 근사)',
    tMean:    [-2.0, 0.6, 6.1, 12.6, 18.0, 22.4, 25.3, 26.1, 21.6, 14.9, 7.5, 0.2],
    rainDays: [6, 6, 7, 8, 9, 10, 16, 14, 9, 6, 8, 7],
    rainMm:   [3, 4, 6, 9, 11, 14, 26, 24, 15, 8, 6, 3],
    pmBad:    [7, 7, 9, 4, 3, 1, 0.5, 0.3, 0.5, 1, 3, 6]
  };
  var MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  // ---------- 업종 프리셋 ----------
  // 근거는 EVIDENCE(아래)의 id 로 단다. 근거가 없는 값은 basis: '가정' 으로 남긴다.
  var PRESETS = {
    cafe: {
      label: '동네 카페', base: 84, ticket: 5800, cogs: 0.33,
      rent: 1580000, labor: 5200000, other: 1000000, energy: 450000, startCash: 6000000,
      weekend: 1.2, rainSens: 1.0, heatSens: 0.3, coldSens: 1.0, pmSens: 0.8,
      dineShare: 0.6, deliveryBase: 0.1, icedUplift: 0.03, dwell: 1.0, hoursLever: true
    },
    unmanned: {
      label: '무인 매장(24시)', base: 37, ticket: 9000, cogs: 0.62,
      rent: 1580000, labor: 600000, other: 600000, energy: 450000, startCash: 2500000,
      weekend: 1.15, rainSens: 0.7, heatSens: 0.0, coldSens: 0.7, pmSens: 0.5,
      dineShare: 0.0, deliveryBase: 0.05, icedUplift: 0.03, dwell: 0.3, hoursLever: false
    },
    meal: {
      label: '샐러드 · 식사', base: 82, ticket: 11000, cogs: 0.40,
      rent: 1580000, labor: 7500000, other: 1300000, energy: 700000, startCash: 8000000,
      weekend: 0.9, rainSens: 1.1, heatSens: 0.7, coldSens: 0.9, pmSens: 0.8,
      dineShare: 0.55, deliveryBase: 0.25, icedUplift: 0.01, dwell: 0.8, hoursLever: true
    }
  };

  // ---------- 근거 목록 ----------
  // basis: 공식 기준 · 공개 통계 · 연구 · 보도(카드사 · 회사 발표) · 가정
  // 2026-12-17 검색으로 찾은 자료다. 보도 · 요약을 거친 것은 원문 대조 전 — 밖에 인용하지 않는다.
  var EVIDENCE = [
    { id: 'std-heat', topic: '폭염 기준', value: '일 최고 33°C(주의보) · 35°C(경보)', basis: '공식 기준',
      source: '기상청 폭염특보 기준(체감온도 33 · 35°C, 2일 이상) · 저장소 lib/weatherStandards.js', note: '모형은 체감온도 대신 최고기온으로 근사' },
    { id: 'std-cold', topic: '한파 기준', value: '아침 최저 −12°C 이하', basis: '공식 기준', source: '기상청 한파주의보 기준 · lib/weatherStandards.js' },
    { id: 'std-pm', topic: '초미세먼지 나쁨', value: '36㎍/㎥ 이상', basis: '공식 기준', source: '환경부 대기질 예보 등급(나쁨 36~75) · lib/weatherStandards.js' },
    { id: 'clim', topic: '서울 날씨 한 해', value: '월평균 기온 −2.0 ~ 26.1°C · 7월 비 온 날 16일', basis: '공개 통계',
      source: '기상청 서울 평년값(1991~2020)에 맞춘 근사 합성 자료', note: '실측 · 예보가 아니다. 케이웨더 실측으로 바꿀 자리' },
    { id: 'rain', topic: '비 오는 날 손님', value: '비 오는 날 외식 −6% 안팎 · 금 · 토 더 큼 · 그친 뒤 회복', basis: '연구',
      source: '한국은행 고빈도 카드 자료 분석(보도 요약 — 대면 소비 오프라인 쇼핑 −7% · 외식 −6%)', url: 'https://v.daum.net/v/20250524073920712',
      note: '모형: 비 1mm 이상이면 걸어오는 손님 −(5% + 비 1mm당 0.2%p), 최대 −30%, 금 · 토는 1.3배, 그친 다음 날 +2%' },
    { id: 'rain-deliv', topic: '비 오는 날 배달', value: '비 오면 배달앱 매출 증가', basis: '보도', source: 'KB국민카드 2019~2021 서울 카드 매출 분석(머니투데이방송 2022-06-28)',
      url: 'https://news.mtn.co.kr/news-detail/2022062813154849183', note: '모형: 궂은 날 배달 1.2배' },
    { id: 'rain-cafe', topic: '비와 커피 · 디저트', value: '어린이날 맑은 해 +17% · 비 온 해 +5%', basis: '보도',
      source: 'KB국민카드 5월 소비 분석(2025)', url: 'https://sateconomy.co.kr/news/view/1065573915907529' },
    { id: 'pm', topic: '미세먼지 날 손님', value: '실외형 업종 −11~16% · 실내 업종은 오히려 증가 · 매우나쁨에서 카페 · 음식점 감소', basis: '보도',
      source: 'KB국민카드(한강 편의점) · BC카드 빅데이터센터(실내 업종) · 서강대 석사논문(2019, 종로 · 강남)',
      url: 'https://www.dailian.co.kr/news/view/1118394/', note: '모형: 카페 −5% 안팎(실외 −11~16%와 실내 증가 사이의 중간 가정)' },
    { id: 'heat', topic: '폭염과 카페', value: '아이스 음료 +30% · 커피 업계 전체 결제는 +1% 이내', basis: '보도',
      source: '이디야 폭염 2주 매장 자료(비즈워치 2023-08-09) · 모바일인덱스 커피 8개사 초여름 카드 결제(2026)',
      url: 'https://news.bizwatch.co.kr/article/consumer/2023/08/09/0032', note: '폭염이 카페 손님을 크게 줄인다는 근거는 찾지 못했다 → 카페 폭염 감도는 낮게(0.3), 무인 매장은 0' },
    { id: 'co2', topic: '실내 이산화탄소', value: '945 · 1,400ppm 에서 인지 점수 저하', basis: '연구',
      source: 'Allen 외, Environmental Health Perspectives 2016(하버드 COGfx)', url: 'https://pubmed.ncbi.nlm.nih.gov/26502459/',
      note: '사람의 인지 연구다. 손님 재방문이 준다는 직접 근거는 아니다 → 모형의 「실내 공기 → 재방문」 효과는 가정, 하한 −4%로 묶음' },
    { id: 'rent', topic: '월 임대료', value: '서울 158 · 인천 129 · 대구 127 · 경기 126 · 제주 119 · 전국 112 · 경북 85 · 충남 72 · 전북 57 · 전남 49만 원', basis: '공개 통계',
      source: '중소벤처기업부 · 소상공인시장진흥공단 2025 상가건물임대차 실태조사(SBS Biz 보도)', url: 'https://biz.sbs.co.kr/amp/article/20000310846',
      note: '7개 업종 평균 — 업종별 · 동네별 값이 아니다. 보도에 나온 시도만 넣었다(부산 · 광주 · 대전 등은 값을 못 찾아 없음). 지역을 바꾸면 임대료만 바뀌고 날씨는 서울 평년 그대로다' },
    { id: 'energy', topic: '전기 · 가스 · 수도', value: '월평균 27만 원', basis: '공개 통계', source: '같은 실태조사',
      note: '카페 · 식당은 기계 · 주방이 있어 45만 · 70만 원으로 가정' },
    { id: 'labor', topic: '인건비', value: '카페 520만 · 식사 750만 · 무인 60만 원/월', basis: '가정',
      source: '2026 최저임금 시간당 10,320원 × 월 209시간 ≈ 216만 원/인 기준 — 카페 2.4인분 · 식사 3.5인분' },
    { id: 'pos', topic: '손님 · 객단가 · 원가율', value: '카페 5,800원 · 원가 33%, 식사 11,000원 · 40%, 무인 9,000원 · 62%', basis: '가정',
      source: '업계 통상치 가정 — 실제 매장 숫자로 바꿔야 한다', note: '하루 손님 수는 보정(아래)으로 정한다' },
    { id: 'calib', topic: '보정', value: '기본안이 평년 해에 남기는 이익 = 한 해 고정비의 0.05 · 0.1 · 0.25달(빠듯함 · 보통 · 넉넉함, 기본 보통)', basis: '가정',
      source: '하루 손님 수를 이 값에 맞춰 정한다. 「내 매장 숫자」에 하루 손님을 넣으면 보정하지 않는다. 날씨 영향이 근거 수준(외식 −6% 안팎)이라, 여유가 넉넉한 매장은 날씨만으로 적자가 잘 나지 않는다' },
    { id: 'device', topic: '측정기 비용', value: '월 3만 원', basis: '가정', source: '정가 ÷ 36개월 가정 · 보상 · 데이터 몫은 넣지 않음' },
    { id: 'weather-ad', topic: '날씨 연동 광고', value: '비 예보 전날 입찰 +35% → 트렌치 매출 +24%(2016 영국) · 맑은 지역만 검색광고 → 3개월 매출 +600%(2017 영국)', basis: '보도',
      source: '해외 광고주 회사 발표 사례 — Weather Plan AI 소개 화면(weatherplan-ai.vercel.app)이 재인용', note: '원문 미확인 · 광고 성과이지 매장 손님 수 효과가 아님 — 시뮬레이션 계산에는 넣지 않고 「이어 갈 상품」 · 「이날 할 일」의 근거로만 씀' },
    { id: 'lever', topic: '운영 레버 효과', value: '예보 연동 준비 · 환기 방식 · 냉난방 절감 · 픽업', basis: '가정',
      source: '공개 근거를 찾지 못한 값 — 일부러 작게 잡았다(예: 예보 연동 = 버리는 재고 −1~2%p · 폭염 날 아이스 +3%)' }
  ];

  // ---------- 운영 레버 (운영안 = 레버 조합) ----------
  var LEVERS = [
    { key: 'space', label: '좌석 · 체류 공간', opts: ['작게', '보통', '넓게'] },
    { key: 'pickup', label: '픽업 · 배달 강화', opts: ['안 함', '함'] },
    { key: 'hours', label: '영업시간', opts: ['단축', '기본', '연장'] },
    { key: 'vent', label: '환기 방식', opts: ['감으로', '측정기 알림', '측정기 + 날씨 연동'] },
    { key: 'prep', label: '날씨 맞춤 준비(재고 · 메뉴)', opts: ['안 함', '예보 연동'] },
    { key: 'hvac', label: '냉난방 설정', opts: ['기본', '절감'] }
  ];
  var BASELINE = { space: 1, pickup: 0, hours: 1, vent: 0, prep: 0, hvac: 0 };

  // 날씨 시나리오의 실패 원인 → 우리 상품 연결 (업셀 · 크로스셀 경로)
  var PRODUCTS = {
    air: { cause: '실내 공기(이산화탄소 · 초미세먼지 유입)', product: '실내 공기질 측정기 — 환기 알림', step: '입구' },
    rain: { cause: '비 · 장마로 손님 감소', product: '매장 날씨 리허설 리포트(실외 날씨)', step: '업셀' },
    heat: { cause: '폭염 · 한파 냉난방비', product: '측정기 + 날씨 연동 환기 · 냉난방 일정', step: '업셀' },
    pm: { cause: '미세먼지 날 환기 딜레마', product: '환기청정기', step: '크로스셀' },
    chain: { cause: '가맹점마다 다른 날씨 리스크', product: '본사 가맹점 통합 대시보드', step: '크로스셀' },
    ad: { cause: '예보로 미리 손님 부르기(비 · 폭염 전날)', product: 'Weather Plan AI — 예보 전날 광고 · 픽업 쿠폰', step: '크로스셀', url: 'https://weatherplan-ai.vercel.app/studio' }
  };

  // ---------- 난수 ----------
  function rng(seed) {
    var s = seed >>> 0 || 1;
    return function () {
      s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }
  function gauss(r) {
    var u = r() || 1e-9, v = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  // ---------- 날씨 시나리오 ----------
  // stress: { heatRun, heatPeak, coldRun, monsoonX, pmRun, typhoon }
  function makeScenario(id, seed, stress) {
    var r = rng(seed);
    var st = stress || {};
    var days = [];
    var anomaly = gauss(r) * 0.8; // 해 전체 기온 편차
    for (var m = 0; m < 12; m++) {
      var rainP = CLIMATE.rainDays[m] / MDAYS[m];
      if (st.monsoonX && (m === 5 || m === 6 || m === 7)) rainP = Math.min(0.9, rainP * st.monsoonX);
      var pmP = CLIMATE.pmBad[m] / MDAYS[m];
      var carry = 0;
      for (var d = 0; d < MDAYS[m]; d++) {
        carry = carry * 0.6 + gauss(r) * 2.6;
        var t = CLIMATE.tMean[m] + anomaly + carry;
        var tmax = t + 4.5 + gauss(r) * 1.2;
        var tmin = t - 4.5 + gauss(r) * 1.2;
        var rain = 0;
        if (r() < rainP) {
          rain = CLIMATE.rainMm[m] * (-Math.log(1 - r() * 0.98));
          if (st.monsoonX && (m === 5 || m === 6 || m === 7)) rain *= 1 + (st.monsoonX - 1) * 0.5;
        }
        var pm = r() < pmP ? STD.pmBad + 5 + r() * 40 : 8 + r() * 24;
        if (rain > 5) pm = Math.min(pm, 20);
        days.push({ m: m, tmax: tmax, tmin: tmin, rain: rain, pm: pm, wd: days.length % 7 });
      }
    }
    // 위기 주입
    function inject(startDay, len, fn) {
      for (var i = startDay; i < Math.min(365, startDay + len); i++) fn(days[i]);
    }
    if (st.heatRun) {
      var hs = 182 + Math.floor(r() * 40);
      var peak = st.heatPeak || 35;
      inject(hs, st.heatRun, function (x) { x.tmax = Math.max(x.tmax, peak - 1 + r() * 2); x.tmin = Math.max(x.tmin, 25); x.rain = 0; });
    }
    if (st.coldRun) {
      var cs = r() < 0.5 ? 5 + Math.floor(r() * 30) : 335 + Math.floor(r() * 20);
      inject(cs, st.coldRun, function (x) { x.tmin = Math.min(x.tmin, STD.cold - 1 - r() * 4); x.tmax = Math.min(x.tmax, -4); });
    }
    if (st.pmRun) {
      var ps = 40 + Math.floor(r() * 50);
      inject(ps, st.pmRun, function (x) { x.pm = Math.max(x.pm, 55 + r() * 40); x.rain = 0; });
    }
    if (st.typhoon) {
      for (var k = 0; k < st.typhoon; k++) {
        var ts = 210 + Math.floor(r() * 50);
        inject(ts, 2, function (x) { x.rain = Math.max(x.rain, 90 + r() * 80); });
      }
    }
    var sev = severity(days);
    return { id: id, seed: seed, stress: st, days: days, sev: sev, label: describe(st, sev) };
  }

  function severity(days) {
    var heat = 0, cold = 0, rain = 0, heavy = 0, pm = 0, run = 0, maxRun = 0;
    days.forEach(function (x) {
      if (x.tmax >= STD.heat) { heat++; run++; maxRun = Math.max(maxRun, run); } else run = 0;
      if (x.tmin <= STD.cold) cold++;
      if (x.rain >= 1) rain++;
      if (x.rain >= STD.heavyRain * 2) heavy++;
      if (x.pm >= STD.pmBad) pm++;
    });
    return { heat: heat, heatRun: maxRun, cold: cold, rain: rain, heavy: heavy, pm: pm,
      score: heat * 1.2 + cold * 1.5 + rain * 0.5 + heavy * 3 + pm * 0.8 };
  }

  function describe(st, sev) {
    var p = [];
    if (st.heatRun) p.push('폭염 ' + st.heatRun + '일 연속');
    if (st.monsoonX) p.push('장마 ' + Math.round(st.monsoonX * 100) + '%');
    if (st.coldRun) p.push('한파 ' + st.coldRun + '일');
    if (st.pmRun) p.push('미세먼지 ' + st.pmRun + '일 연속');
    if (st.typhoon) p.push('태풍 ' + st.typhoon + '회');
    if (!p.length) p.push('평년형');
    return p.join(' · ') + ' (비 ' + sev.rain + '일 · 폭염 ' + sev.heat + '일 · 미세먼지 ' + sev.pm + '일)';
  }

  // ---------- 한 해 운영 ----------
  function runYear(P, plan, sc, opts) {
    opts = opts || {};
    var cash = opts.startCash != null ? opts.startCash : P.startCash;
    var deviceMonthly = plan.vent > 0 ? (opts.deviceMonthly != null ? opts.deviceMonthly : 30000) : 0;
    var reportMonthly = plan.prep > 0 ? (opts.reportMonthly || 0) : 0;
    var minCash = cash, loyalty = 1, airBadHours = 0, energyTotal = 0, sales = 0;
    var loss = { air: 0, rain: 0, heat: 0, pm: 0 };
    var spaceF = [0.97, 1, 1.03][plan.space];
    var rentF = [0.88, 1, 1.12][plan.space];
    var hoursT = P.hoursLever ? [0.94, 1, 1.06][plan.hours] : 1;
    var hoursL = P.hoursLever ? [0.88, 1, 1.15][plan.hours] : 1;
    var hoursE = P.hoursLever ? [0.9, 1, 1.3][plan.hours] : 1;
    var delivShare = P.deliveryBase;
    var pickupExtra = plan.pickup ? 0.03 : 0;
    var pickupFixed = plan.pickup ? 400000 : 0;
    var fixedDay = (P.rent * rentF + P.labor * hoursL + P.other + pickupFixed + deviceMonthly + reportMonthly) * 12 / 365;
    var seats = P.dineShare > 0 ? [12, 20, 28][plan.space] : 0;

    for (var i = 0; i < sc.days.length; i++) {
      var x = sc.days[i];
      var wf = (x.wd === 5 || x.wd === 6) ? P.weekend : 1;
      var tMean = (x.tmax + x.tmin) / 2;
      var walk = 1, ticketF = 1, wasteF = 0;

      // 비
      if (x.rain >= 1) {
        var rl = Math.min(0.30, 0.05 + 0.002 * x.rain) * P.rainSens * (plan.pickup ? 0.6 : 1) * ((x.wd === 4 || x.wd === 5) ? 1.3 : 1);
        walk -= rl; loss.rain += rl;
        if (!plan.prep) wasteF += 0.02;
      }
      // 폭염
      if (x.tmax >= STD.heat) {
        var hl = (x.tmax >= STD.heatWarn ? 0.16 : 0.11) * P.heatSens * (plan.hvac === 1 ? 1.25 : 1);
        walk -= hl; loss.heat += hl;
        if (plan.prep) ticketF += P.icedUplift; else wasteF += 0.01;
      }
      // 한파
      if (x.tmin <= STD.cold) { var cl = 0.15 * P.coldSens; walk -= cl; loss.heat += cl; }
      // 미세먼지
      if (x.pm >= STD.pmBad) {
        var pl = 0.06 * P.pmSens; walk -= pl;
        // 환기 딜레마: 감으로 창을 열면 실내 유입 → 체류 불쾌
        var ingress = [1, 0.5, 0.2][plan.vent];
        loss.pm += pl + 0.05 * ingress;
        loyalty -= 0.0008 * ingress * P.dwell;
      }
      // 비 그친 다음 날 되돌아옴
      if (x.rain < 1 && i > 0 && sc.days[i - 1].rain >= 1) walk += 0.02;
      // 좋은 날
      if (x.rain < 1 && x.tmax >= 15 && x.tmax <= 27 && x.pm < STD.pmBad) walk += 0.06;
      walk = Math.max(0.35, walk);

      var demand = P.base * wf * hoursT * spaceF * walk * loyalty;
      var badDay = x.rain >= 1 || x.tmax >= STD.heat;
      var delivered = demand * delivShare * (badDay ? 1.2 : 1) + demand * pickupExtra * (badDay ? 1.6 : 1);
      var inStore = demand - demand * delivShare;
      // 좌석 한도
      if (seats) {
        var cap = seats * 9 * hoursT;
        var dine = inStore * P.dineShare;
        if (dine > cap) inStore -= (dine - cap);
      }
      var cust = inStore + delivered;
      var rev = cust * P.ticket * ticketF;
      var cogs = rev * (P.cogs + wasteF);
      var fee = delivered * P.ticket * 0.15;

      // 실내 공기: 붐빌수록 이산화탄소 상승
      var occ = seats ? Math.min(1.4, (inStore * P.dineShare) / (seats * 9 * hoursT)) : Math.min(1.2, inStore / P.base);
      var badH = Math.max(0, (occ - 0.55) * 10) * [1, 0.3, 0.2][plan.vent];
      airBadHours += badH;
      if (badH > 3) { loyalty -= 0.0008 * P.dwell; loss.air += 0.01 * P.dwell; } else loyalty = Math.min(1, loyalty + 0.0004);
      loyalty = Math.max(0.96, loyalty); // 하한 −4% (EVIDENCE co2: 가정)

      // 냉난방비
      var hvacLoad = 1 + 0.035 * Math.max(0, x.tmax - 24) + 0.03 * Math.max(0, 10 - tMean);
      var extreme = x.tmax >= STD.heat || x.tmin <= STD.cold;
      var ventE = [extreme ? 1.12 : 1, 1.03, extreme ? 0.92 : 0.98][plan.vent];
      var energy = P.energy * 12 / 365 * hvacLoad * hoursE * (1 + (seats ? (seats - 20) * 0.01 : 0)) * ventE * (plan.hvac === 1 ? 0.88 : 1);
      energyTotal += energy;

      cash += rev - cogs - fee - energy - fixedDay;
      sales += rev;
      if (cash < minCash) minCash = cash;
      if (opts.trace) opts.trace.push({ cash: cash, cust: cust, rev: rev, badH: badH, energy: energy });
    }
    var start = opts.startCash != null ? opts.startCash : P.startCash;
    var profit = cash - start;
    var status = minCash < 0 ? 2 : (profit < 0 ? 1 : 0); // 0 버팀(흑자) · 1 적자 · 2 무너짐(현금 바닥)
    return { status: status, minCash: minCash, endCash: cash, profit: profit, sales: sales, energy: energyTotal,
      airBadHours: airBadHours, loss: loss };
  }

  // ---------- 앞으로 2주 (v0.6) ----------
  // 예보 14일 → 날마다 손님 어림 · 할 일. 계수는 runYear 의 기본안 줄과 같은 값을 쓴다(바꾸면 둘 다).
  // 실제 예보는 window.WR_FORECAST = [{date:'2026-12-18', tmax, tmin, rain, pm}, …] 로 넣는다. 없으면 평년에서 뽑은 예시.
  function sampleForecast(start, seed) {
    var d0 = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    var doy = Math.round((d0 - new Date(d0.getFullYear(), 0, 1)) / 864e5);
    var sc = makeScenario(-99, seed || (d0.getFullYear() * 1000 + doy), {});
    var out = [];
    for (var i = 0; i < 14; i++) {
      var dt = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i);
      var x = sc.days[(doy + i) % 365];
      out.push({ date: dt, m: dt.getMonth(), tmax: x.tmax, tmin: x.tmin, rain: x.rain, pm: x.pm, wd: (dt.getDay() + 6) % 7 });
    }
    return out;
  }
  function fortnight(P, days) {
    return days.map(function (x, i) {
      var walk = 1, why = [], todo = [], tag = [];
      var snow = x.rain >= 1 && x.tmax < 3;
      if (x.rain >= 1) {
        var rl = Math.min(0.30, 0.05 + 0.002 * x.rain) * P.rainSens * ((x.wd === 4 || x.wd === 5) ? 1.3 : 1);
        walk -= rl; tag.push(snow ? '눈' : '비'); why.push((snow ? '눈 ' : '비 ') + Math.round(x.rain) + 'mm');
        todo.push('전날 저녁 준비량 줄이기');
        todo.push(P.deliveryBase > 0 ? '배달 · 픽업 쿠폰 전날 보내기' : '단골에게 전날 안내 보내기');
        if (snow) todo.push('문 앞 눈 치우기 · 미끄럼 매트'); else if (x.rain >= STD.heavyRain) todo.push('입구 매트 · 우산꽂이');
      }
      if (x.tmax >= STD.heat) {
        walk -= (x.tmax >= STD.heatWarn ? 0.16 : 0.11) * P.heatSens; tag.push('폭염'); why.push('최고 ' + Math.round(x.tmax) + '°');
        todo.push('찬 메뉴 · 얼음 넉넉히'); todo.push('문 열기 30분 전 냉방');
      }
      if (x.tmin <= STD.cold) {
        walk -= 0.15 * P.coldSens; tag.push('한파'); why.push('최저 ' + Math.round(x.tmin) + '°');
        todo.push('따뜻한 메뉴 앞에 두기'); todo.push('출입문 틈 · 난방 미리');
      }
      if (x.pm >= STD.pmBad) {
        walk -= 0.06 * P.pmSens; tag.push('미세먼지'); why.push('초미세먼지 ' + Math.round(x.pm));
        todo.push('창 열지 말고 측정기 수치 보고 짧게 환기');
      }
      if (x.rain < 1 && i > 0 && days[i - 1].rain >= 1) walk += 0.02;
      var good = x.rain < 1 && x.tmax >= 15 && x.tmax <= 27 && x.pm < STD.pmBad;
      if (good) { walk += 0.06; tag.push('좋은 날'); todo.push('재료 넉넉히 · 입간판 내놓기'); }
      walk = Math.max(0.35, walk);
      var wf = (x.wd === 5 || x.wd === 6) ? P.weekend : 1;
      if (!todo.length) todo.push('평소대로');
      return { day: x, walk: walk, delta: walk - 1, cust: P.base * wf * walk, usual: P.base * wf,
        level: walk <= 0.85 ? 2 : walk <= 0.95 ? 1 : 0, tag: tag, why: why, todo: todo };
    });
  }

  // ---------- 운영안 ----------
  function planKey(p) { return [p.space, p.pickup, p.hours, p.vent, p.prep, p.hvac].join(''); }
  function allPlans(P) {
    var out = [];
    for (var a = 0; a < 3; a++) for (var b = 0; b < 2; b++) for (var c = 0; c < 3; c++)
      for (var d = 0; d < 3; d++) for (var e = 0; e < 2; e++) for (var f = 0; f < 2; f++) {
        if (!P.hoursLever && c !== 1) continue;
        out.push({ space: a, pickup: b, hours: c, vent: d, prep: e, hvac: f });
      }
    return out;
  }
  function describePlan(p) {
    return LEVERS.map(function (l) { return l.label + ' ' + l.opts[p[l.key]]; }).join(' · ');
  }
  function mutatePlan(p, r, P) {
    var q = Object.assign({}, p);
    var l = LEVERS[Math.floor(r() * LEVERS.length)];
    if (l.key === 'hours' && !P.hoursLever) return q;
    q[l.key] = Math.floor(r() * l.opts.length);
    return q;
  }

  // ---------- 위기 설계자: 시나리오 생성 · 강화 ----------
  function randomStress(r) {
    var st = {};
    if (r() < 0.45) { st.heatRun = 5 + Math.floor(r() * 20); st.heatPeak = 34 + Math.floor(r() * 4); }
    if (r() < 0.35) st.monsoonX = 1.2 + Math.round(r() * 6) / 10;
    if (r() < 0.25) st.coldRun = 3 + Math.floor(r() * 8);
    if (r() < 0.35) st.pmRun = 3 + Math.floor(r() * 8);
    if (r() < 0.2) st.typhoon = 1 + (r() < 0.3 ? 1 : 0);
    return st;
  }
  function intensify(st, r) {
    var q = Object.assign({}, st);
    for (var n = 0; n < 2; n++) {
    var pick = Math.floor(r() * 5);
    if (pick === 0) { q.heatRun = Math.min(45, (q.heatRun || 5) + 4 + Math.floor(r() * 8)); q.heatPeak = Math.min(38, (q.heatPeak || 34) + 1); }
    if (pick === 1) q.monsoonX = Math.min(2.5, (q.monsoonX || 1.2) + 0.3);
    if (pick === 2) q.coldRun = Math.min(20, (q.coldRun || 3) + 3);
    if (pick === 3) q.pmRun = Math.min(20, (q.pmRun || 3) + 3);
    if (pick === 4) q.typhoon = Math.min(3, (q.typhoon || 0) + 1);
    }
    return q;
  }

  // ---------- 보정: 기본안이 평년에 「고정비 0.1달」쯤 남기도록 하루 손님 수를 맞춘다 ----------
  // 업종 숫자를 하나씩 맞추지 않고, 「겨우 남는 매장」을 출발점으로 삼기 위한 장치.
  function calibrate(P, opts) {
    var monthlyFixed = P.rent + P.labor + P.other + P.energy;
    var target = monthlyFixed * (P.margin != null ? P.margin : 0.1);
    var normals = [];
    for (var i = 0; i < 12; i++) normals.push(makeScenario(-10 - i, 9001 + i * 17, {}));
    var lo = 5, hi = 600;
    for (var it = 0; it < 28; it++) {
      var mid = (lo + hi) / 2, Q = Object.assign({}, P, { base: mid }), sum = 0;
      normals.forEach(function (sc) { sum += runYear(Q, BASELINE, sc, opts).endCash - (opts && opts.startCash != null ? opts.startCash : P.startCash); });
      if (sum / normals.length < target) lo = mid; else hi = mid;
    }
    return Math.round(((lo + hi) / 2) * 10) / 10;
  }

  // ---------- 전체 리허설: 운영안 N × 시나리오 M, 공방 R 라운드 ----------
  function rehearse(presetKey, cfg) {
    cfg = cfg || {};
    var P = Object.assign({}, PRESETS[presetKey], cfg.overrides || {});
    if (!(cfg.overrides && cfg.overrides.base)) P.base = calibrate(P, cfg.opts);
    var N = cfg.plans || 100, M = cfg.scenarios || 100, R = cfg.rounds || 3;
    var r = rng(cfg.seed || 20261217);
    var t0 = Date.now();

    var pool = allPlans(P);
    // 기본안은 항상 포함
    var plans = [Object.assign({}, BASELINE)];
    var seen = {}; seen[planKey(BASELINE)] = 1;
    while (plans.length < Math.min(N, pool.length)) {
      var c = pool[Math.floor(r() * pool.length)];
      if (!seen[planKey(c)]) { seen[planKey(c)] = 1; plans.push(c); }
    }
    while (plans.length < N) plans.push(mutatePlan(plans[Math.floor(r() * plans.length)], r, P));

    var scen = [];
    var normalN = Math.round(M * 0.5);
    for (var s = 0; s < M; s++) scen.push(makeScenario(s, 1000 + s * 7919, s < normalN ? {} : randomStress(r)));

    var rounds = [];
    var grid;
    function evaluate() {
      grid = plans.map(function (p) { return scen.map(function (sc) { return runYear(P, p, sc, cfg.opts); }); });
    }
    function survival(row) { return row.filter(function (x) { return x.status === 0; }).length / row.length; }

    for (var round = 0; round < R; round++) {
      evaluate();
      var surv = grid.map(survival);
      var overall = surv.reduce(function (a, b) { return a + b; }, 0) / surv.length;
      rounds.push({ round: round + 1, survival: overall, best: Math.max.apply(null, surv), baseline: surv[0] });
      if (round === R - 1) break;

      // 위기 설계자: 상위 운영안이 가장 쉽게 버틴 시나리오를 가장 어려운 시나리오의 강화판으로 교체
      var order = surv.map(function (v, i) { return i; }).sort(function (a, b) { return surv[b] - surv[a]; });
      var top = order.slice(0, Math.max(5, Math.round(N * 0.1)));
      var ease = scen.map(function (sc, j) {
        var v = 0; top.forEach(function (i) { v += grid[i][j].minCash; }); return { j: j, v: v };
      }).sort(function (a, b) { return b.v - a.v; });
      var hardest = ease.slice(-Math.round(M * 0.2)).map(function (e) { return e.j; });
      var replaceN = Math.round(M * 0.3);
      for (var k = 0; k < replaceN; k++) {
        var tj = ease[k].j;
        if (tj < Math.round(M * 0.2)) continue; // 평년형 일부는 기준으로 남긴다
        var src = scen[hardest[Math.floor(r() * hardest.length)]];
        scen[tj] = makeScenario(tj, src.seed + 101 * (round + 1) + k, intensify(src.stress, r));
      }
      // 운영 설계자: 하위 운영안을 상위 운영안의 변형으로 교체 (기본안 0번은 유지)
      var bottom = order.slice(-Math.round(N * 0.25)).filter(function (i) { return i !== 0; });
      bottom.forEach(function (i) {
        var parent = plans[top[Math.floor(r() * top.length)]];
        var child = mutatePlan(parent, r, P);
        plans[i] = child;
      });
    }

    var survArr = grid.map(survival);
    var planOrder = survArr.map(function (v, i) { return i; }).sort(function (a, b) {
      if (survArr[b] !== survArr[a]) return survArr[b] - survArr[a];
      var ma = 0, mb = 0; grid[a].forEach(function (x) { ma += x.minCash; }); grid[b].forEach(function (x) { mb += x.minCash; });
      return mb - ma;
    });
    var scenOrder = scen.map(function (sc, j) { return j; }).sort(function (a, b) { return scen[a].sev.score - scen[b].sev.score; });
    var bestIdx = planOrder[0];

    // 실패 원인 집계 (무너짐 · 위태 셀)
    var causes = { air: 0, rain: 0, heat: 0, pm: 0, cells: 0 };
    grid.forEach(function (row) {
      row.forEach(function (x) {
        if (x.status === 0) return;
        causes.cells++;
        var l = x.loss, tot = l.air + l.rain + l.heat + l.pm || 1;
        causes.air += l.air / tot; causes.rain += l.rain / tot; causes.heat += l.heat / tot; causes.pm += l.pm / tot;
      });
    });

    return {
      preset: P, presetKey: presetKey, plans: plans, scenarios: scen, grid: grid, survival: survArr,
      planOrder: planOrder, scenOrder: scenOrder, rounds: rounds, best: plans[bestIdx], bestIdx: bestIdx,
      baselineIdx: 0, causes: causes, ms: Date.now() - t0, runs: N * M * R
    };
  }

  // ---------- 버팀 한계선: 위기 하나를 늘려 가며 처음 무너지는 지점 ----------
  function cliff(P, plan, kind, opts) {
    var steps = { heat: [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 35], monsoon: [1, 1.2, 1.4, 1.6, 1.8, 2.0, 2.2],
      pm: [0, 2, 4, 6, 8, 10, 12, 14], cold: [0, 2, 4, 6, 8, 10, 12, 14] }[kind];
    var seeds = [11, 23, 37, 41, 53];
    for (var i = 0; i < steps.length; i++) {
      var st = {};
      if (kind === 'heat' && steps[i]) { st.heatRun = steps[i]; st.heatPeak = 36; }
      if (kind === 'monsoon' && steps[i] > 1) st.monsoonX = steps[i];
      if (kind === 'pm' && steps[i]) st.pmRun = steps[i];
      if (kind === 'cold' && steps[i]) st.coldRun = steps[i];
      var fails = 0;
      seeds.forEach(function (sd) { if (runYear(P, plan, makeScenario(-1, sd, st), opts).status >= 1) fails++; });
      if (fails >= 3) return { at: steps[i], index: i, of: steps.length };
    }
    return { at: null, index: steps.length, of: steps.length };
  }

  var api = { sampleForecast: sampleForecast, fortnight: fortnight, REGIONS: REGIONS, EVIDENCE: EVIDENCE, STD: STD, CLIMATE: CLIMATE, PRESETS: PRESETS, LEVERS: LEVERS, BASELINE: BASELINE, PRODUCTS: PRODUCTS,
    makeScenario: makeScenario, runYear: runYear, rehearse: rehearse, cliff: cliff, calibrate: calibrate, describePlan: describePlan };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Rehearsal = api;
})(this);
