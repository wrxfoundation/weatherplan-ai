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

  // ---------- 업종 프리셋 (가정값) ----------
  var PRESETS = {
    cafe: {
      label: '동네 카페', base: 84, ticket: 5800, cogs: 0.33,
      rent: 3000000, labor: 5200000, other: 1200000, energy: 650000, startCash: 6000000,
      weekend: 1.2, rainSens: 1.0, heatSens: 0.8, coldSens: 1.0, pmSens: 0.8,
      dineShare: 0.6, deliveryBase: 0.1, icedUplift: 0.03, dwell: 1.0, hoursLever: true
    },
    unmanned: {
      label: '무인 매장(24시)', base: 37, ticket: 9000, cogs: 0.62,
      rent: 2200000, labor: 600000, other: 600000, energy: 450000, startCash: 2500000,
      weekend: 1.15, rainSens: 0.7, heatSens: 0.6, coldSens: 0.7, pmSens: 0.5,
      dineShare: 0.0, deliveryBase: 0.05, icedUplift: 0.0, dwell: 0.3, hoursLever: false
    },
    meal: {
      label: '샐러드 · 식사', base: 82, ticket: 11000, cogs: 0.40,
      rent: 3800000, labor: 9000000, other: 1500000, energy: 900000, startCash: 10000000,
      weekend: 0.9, rainSens: 1.1, heatSens: 0.9, coldSens: 0.9, pmSens: 0.7,
      dineShare: 0.55, deliveryBase: 0.25, icedUplift: 0.01, dwell: 0.8, hoursLever: true
    }
  };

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
    chain: { cause: '가맹점마다 다른 날씨 리스크', product: '본사 가맹점 통합 대시보드', step: '크로스셀' }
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
        var rl = Math.min(0.45, 0.08 + 0.004 * x.rain) * P.rainSens * (plan.pickup ? 0.6 : 1);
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
      loyalty = Math.max(0.96, loyalty);

      // 냉난방비
      var hvacLoad = 1 + 0.035 * Math.max(0, x.tmax - 24) + 0.03 * Math.max(0, 10 - tMean);
      var extreme = x.tmax >= STD.heat || x.tmin <= STD.cold;
      var ventE = [extreme ? 1.12 : 1, 1.03, extreme ? 0.92 : 0.98][plan.vent];
      var energy = P.energy * 12 / 365 * hvacLoad * hoursE * (1 + (seats ? (seats - 20) * 0.01 : 0)) * ventE * (plan.hvac === 1 ? 0.88 : 1);
      energyTotal += energy;

      cash += rev - cogs - fee - energy - fixedDay;
      sales += rev;
      if (cash < minCash) minCash = cash;
    }
    var start = opts.startCash != null ? opts.startCash : P.startCash;
    var profit = cash - start;
    var status = minCash < 0 ? 2 : (profit < 0 ? 1 : 0); // 0 버팀(흑자) · 1 적자 · 2 무너짐(현금 바닥)
    return { status: status, minCash: minCash, endCash: cash, profit: profit, sales: sales, energy: energyTotal,
      airBadHours: airBadHours, loss: loss };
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

  // ---------- 보정: 기본안이 평년에 「고정비 0.2달」쯤 남기도록 하루 손님 수를 맞춘다 ----------
  // 업종 숫자를 하나씩 맞추지 않고, 「겨우 남는 매장」을 출발점으로 삼기 위한 장치.
  function calibrate(P, opts) {
    var monthlyFixed = P.rent + P.labor + P.other + P.energy;
    var target = monthlyFixed * (P.margin != null ? P.margin : 0.2);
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

  var api = { STD: STD, CLIMATE: CLIMATE, PRESETS: PRESETS, LEVERS: LEVERS, BASELINE: BASELINE, PRODUCTS: PRODUCTS,
    makeScenario: makeScenario, runYear: runYear, rehearse: rehearse, cliff: cliff, calibrate: calibrate, describePlan: describePlan };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Rehearsal = api;
})(this);
