/* 화면 스크립트. 자료 걸름(요금제 · 지역판)은 모두 서버가 한다 — 이 파일은 받은 것만 그린다.
   이 파일의 글에도 빌드 관문(금지어 · 외부 링크 · 확률 표기 형식)이 그대로 걸린다. */
(function () {
  'use strict';
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 저장소가 막혀도 화면은 돈다 */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* 무시 */ } },
  };
  var sess = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* 무시 */ } },
  };
  var root = document.documentElement;
  var LANG = root.dataset.lang === 'en' ? 'en' : 'ko';
  var ED = null;

  var T = {
    loading: { ko: '불러오는 중…', en: 'Loading…' },
    fail: { ko: '자료를 불러오지 못했습니다.', en: 'Could not load data.' },
    sample: { ko: '예시 자료 — 실제 관측 · 예보가 아닙니다. 숫자는 형식을 보이기 위한 것입니다.', en: 'Sample data — not real observations or forecasts. Numbers only show the format.' },
    internal: { ko: '0단계 내부판', en: 'Phase 0 internal edition' },
    previewAs: { ko: '미리보기', en: 'Preview' },
    plan: { ko: '요금제', en: 'Plan' },
    edition: { ko: '지역판', en: 'Edition' },
    issued: { ko: '발행', en: 'Issued' },
    lead: { ko: '리드타임', en: 'Lead time' },
    days: { ko: '일', en: 'd' },
    model: { ko: '모델', en: 'Model' },
    skillAt: { ko: '이 지점 · 리드타임 {L}일 성적', en: 'Skill here at {L}-day lead' },
    lower: { ko: '기준선보다 Brier {x}% 낮음', en: 'Brier {x}% lower than baseline' },
    higher: { ko: '기준선보다 Brier {x}% 높음', en: 'Brier {x}% higher than baseline' },
    same: { ko: '기준선과 같음', en: 'Same as baseline' },
    nosc: { ko: '아직 채점된 표본 없음', en: 'No scored samples yet' },
    better: { ko: '기준선보다 나음', en: 'Better than baseline' },
    worse: { ko: '기준선보다 못함', en: 'Worse than baseline' },
    samples: { ko: '표본', en: 'n' },
    few: { ko: '표본 적음', en: 'Few samples' },
    ref: { ko: '참고(16일 이후)', en: 'Reference only (16+ days)' },
    seeAll: { ko: '성적표에서 전체 보기', en: 'Full scorecard' },
    sampleNums: { ko: '숫자는 예시', en: 'Sample numbers' },
    band: { ko: '신뢰도 띠: 이 지점 · 리드타임 성적이 좋을수록 진합니다', en: 'Confidence band: darker when skill at this station and lead time is better' },
    hiddenFree: { ko: '무료판은 {n}개 도시까지 · 하루 1회 · {h}시간 늦게 보입니다. 이번 회차에서 {k}개 도시가 빠졌습니다.', en: 'The free plan shows up to {n} cities, once a day, {h} hours late. {k} cities are not shown in this cycle.' },
    freeRule: { ko: '무료판: {n}개 도시 · 하루 1회 · {h}시간 지연', en: 'Free plan: {n} cities · once a day · {h}-hour delay' },
    paused: { ko: '발행 멈춤', en: 'Issuing paused' },
    none: { ko: '지금 보일 카드가 없습니다.', en: 'No cards to show right now.' },
    cycle: { ko: '이번 회차', en: 'This cycle' },
    station: { ko: '지점', en: 'Station' },
    mae: { ko: '평균 절대 오차', en: 'Mean abs. error' },
    rel: { ko: '신뢰도 그림 — 낸 확률(가로)과 실제 빈도(세로). 대각선에 가까울수록 확률이 실제와 맞습니다.', en: 'Reliability — issued probability (x) vs observed frequency (y). Closer to the diagonal means better calibrated.' },
    bfChip: { ko: '나중에 채움 {n}', en: 'Backfilled {n}' },
    bfRow: { ko: '나중에 채움', en: 'backfilled' },
    weekly: { ko: '주별 BSS', en: 'Weekly BSS' },
    chooseCell: { ko: '칸을 누르면 신뢰도 그림과 주별 성적이 나옵니다.', en: 'Select a cell to see its reliability diagram and weekly skill.' },
    all: { ko: '전체', en: 'All' },
    totals: { ko: '발행 {a} · 채점 {b} · 채점 전 {c} · 빠짐 {d}', en: 'Issued {a} · scored {b} · not yet scored {c} · missing {d}' },
    legend: { ko: '▲ 기준선보다 나음 · ▼ 기준선보다 못함 · 기준선 = {b}. 칸마다 BSS · Brier · 표본 수 · 평균 절대 오차.', en: '▲ better than baseline · ▼ worse than baseline · baseline = {b}. Each cell: BSS · Brier · n · mean absolute error.' },
    target: { ko: '대상일', en: 'Target date' },
    observed: { ko: '관측', en: 'Observed' },
    defn: { ko: '정의', en: 'Definition' },
    status: { ko: '상태', en: 'Status' },
    fp: { ko: '지문(SHA-256)', en: 'Fingerprint (SHA-256)' },
    check: { ko: '다시 계산', en: 'Recompute' },
    ok: { ko: '일치', en: 'Match' },
    bad: { ko: '불일치', en: 'Mismatch' },
    scored: { ko: '채점됨', en: 'Scored' },
    pending: { ko: '채점 전', en: 'Not yet scored' },
    missing: { ko: '빠짐', en: 'Missing' },
    withheld: { ko: '무료판은 채점 뒤 공개', en: 'Free plan: shown after scoring' },
    probs: { ko: '구간 확률', en: 'Range probabilities' },
    noCorr: { ko: '정정 공지 없음.', en: 'No correction notices.' },
    ledger: { ko: '공개 기록 방식은 협의 중입니다. 지금은 지문을 계산 · 저장 · 표시만 합니다(공개 기록 자리 = 비어 있음).', en: 'The public record method is still being agreed. For now fingerprints are computed, stored and shown only (public record slot = empty).' },
    page: { ko: '{a}–{b} / {n}건', en: '{a}–{b} of {n}' },
    city: { ko: '도시 · 지점', en: 'City · station' },
    variable: { ko: '변수', en: 'Variable' },
    unitRound: { ko: '단위 · 반올림', en: 'Unit · rounding' },
    dayWin: { ko: '하루 기준', en: 'Day window' },
    source: { ko: '자료', en: 'Source report' },
    final: { ko: '확정 시각', en: 'Finalized' },
    revision: { ko: '사후 수정 반영', en: 'Revisions' },
    regNote: { ko: '관측 정의 표에는 지점 · 보고서 이름을 그대로 씁니다(정의 자체이기 때문입니다).', en: 'Station and report names appear here because they are the definition itself.' },
    month: { ko: '월', en: 'mo' },
    year: { ko: '연', en: 'yr' },
    quote: { ko: '견적', en: 'Quote' },
    draft: { ko: '(안)', en: '(draft)' },
    payOff: { ko: '결제 준비 중', en: 'Payments not open' },
    r_flat: { ko: '정액만 받습니다. 성적 · 결과와 연동한 요금은 없습니다.', en: 'Flat fees only. Nothing is tied to skill or outcomes.' },
    r_year: { ko: '연 결제는 {m}개월분입니다.', en: 'Annual billing costs {m} months.' },
    r_trial: { ko: '무료 체험 {d}일 — 유료로 넘어가기 전에 미리 알립니다.', en: '{d}-day free trial, with notice before it becomes paid.' },
    r_consent: { ko: '무료→유료 전환과 가격 인상은 {d}일 안에 따로 동의를 받습니다.', en: 'Separate consent within {d} days before any free-to-paid change or price increase.' },
    r_cancel: { ko: '가입한 경로로 해지할 수 있습니다. 해지를 막지 않습니다.', en: 'Cancel through the same channel you signed up with. No obstacles.' },
    r_renew: { ko: '해마다 갱신 안내를 보냅니다. 미리 체크된 동의는 없습니다.', en: 'Yearly renewal reminder. No pre-ticked consent.' },
    login: { ko: '내부판입니다. 관리자 비밀번호를 넣어 주세요.', en: 'Internal edition. Enter the admin password.' },
    loginNotSet: { ko: '관리자 비밀번호가 설정되지 않아 내부판을 열 수 없습니다(환경변수 ADMIN_PASSWORD).', en: 'The admin password is not set, so the internal edition cannot be opened (ADMIN_PASSWORD).' },
    enter: { ko: '열기', en: 'Open' },
    wrong: { ko: '비밀번호가 맞지 않습니다.', en: 'Wrong password.' },
    resLine: { ko: '지역판 {r} · 거주 신고 {d} · 접속 {i}', en: 'Edition {r} · declared {d} · network {i}' },
    noName: { ko: '(이름 미정)', en: '(name TBD)' },
    noOp: { ko: '운영 법인 확정 전', en: 'Operator to be confirmed' },
    theme_auto: { ko: '화면: 자동', en: 'Theme: auto' },
    theme_light: { ko: '화면: 밝게', en: 'Theme: light' },
    theme_dark: { ko: '화면: 어둡게', en: 'Theme: dark' },
  };
  var REG = { KR: { ko: '한국', en: 'Korea' }, US: { ko: '미국', en: 'US' }, EU: { ko: 'EU · 영국', en: 'EU · UK' }, SG: { ko: '싱가포르', en: 'Singapore' }, OTHER: { ko: '그 밖', en: 'Other' } };

  function t(o, vars) {
    var s = typeof o === 'string' ? (T[o] ? T[o][LANG] : o) : o ? (o[LANG] != null ? o[LANG] : o.ko != null ? o.ko : o.en) : '';
    if (vars) Object.keys(vars).forEach(function (k) { s = String(s).split('{' + k + '}').join(vars[k]); });
    return s == null ? '' : String(s);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pct(p) { return Math.round(p * 100) + '%'; }
  function zone(off, country) {
    var us = { '-5': 'EST', '-6': 'CST', '-7': 'MST', '-8': 'PST' };
    if (country === 'US' && us[String(off)]) return us[String(off)];
    return 'UTC' + (off >= 0 ? '+' : '−') + Math.abs(off);
  }
  function fmtAt(iso, off, country) {
    var d = new Date(Date.parse(iso) + (off || 0) * 3600e3), p = function (n) { return String(n).padStart(2, '0'); };
    return (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + ' ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ' ' + zone(off || 0, country);
  }
  function fmtDay(s) { return Number(s.slice(5, 7)) + '/' + Number(s.slice(8, 10)); }
  function skill(bss) {
    if (bss == null) return { cls: 'even', sym: '—', text: t('nosc'), word: '' };
    var x = Math.round(Math.abs(bss) * 100);
    if (x === 0) return { cls: 'even', sym: '＝', text: t('same'), word: t('same') };
    return bss > 0 ? { cls: 'better', sym: '▲', text: t('lower', { x: x }), word: t('better') } : { cls: 'worse', sym: '▼', text: t('higher', { x: x }), word: t('worse') };
  }

  // ── 서버 부르기 ──
  function params(extra) {
    var q = new URLSearchParams(extra || {});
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
  function fail(el, e) { if (e && e.message === 'admin') return; el.innerHTML = '<p class="notice">' + esc(t('fail')) + '</p>'; }

  // ── 공통 화면 ──
  function applyLang(l) {
    LANG = l; root.dataset.lang = l; root.lang = l; store.set('wf_lang', l);
  }
  function themeCycle() {
    var cur = store.get('wf_theme') || 'auto', next = cur === 'auto' ? 'light' : cur === 'light' ? 'dark' : 'auto';
    store.set('wf_theme', next);
    if (next === 'auto') delete root.dataset.theme; else root.dataset.theme = next;
    $('#theme-btn').title = t('theme_' + next);
  }
  function setCookie(c) {
    var sec = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = 'wf_res=' + encodeURIComponent(c) + '; Path=/; Max-Age=31536000; SameSite=Lax' + sec;
  }
  function residenceDialog(force) {
    var d = $('#res-dialog'); if (!d || typeof d.showModal !== 'function') return;
    if (!force && sess.get('wf_res_later')) return;
    d.returnValue = '';
    d.showModal();
    d.onclose = function () {
      var v = $('#res-sel').value;
      if (d.returnValue === 'save' && v) { setCookie(v); location.reload(); }
      else sess.set('wf_res_later', '1');
    };
  }
  function header(ed, s) {
    var brand = ed.brand || t('noName');
    document.querySelectorAll('[data-brand]').forEach(function (el) { el.textContent = brand; });
    document.querySelectorAll('[data-operator]').forEach(function (el) { el.textContent = ed.operator || t('noOp'); });
    document.title = document.title.split(' · ')[0] + ' · ' + brand;
    var bands = '';
    if (ed.sample_data) bands += '<div class="band sample" role="note">' + esc(t('sample')) + '</div>';
    if (ed.admin) {
      var plans = (s && s.plan_keys) || ['free'], regs = (s && s.regions) || ['KR', 'US'];
      var as = sess.get('wf_as') || '', rg = sess.get('wf_region') || '';
      bands += '<div class="band preview"><b>' + esc(t('internal')) + '</b> · ' + esc(t('previewAs')) +
        ' <label>' + esc(t('plan')) + ' <select id="pv-as"><option value="">' + esc(t('all')) + '</option>' + plans.map(function (p) { return '<option' + (p === as ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join('') + '</select></label>' +
        ' <label>' + esc(t('edition')) + ' <select id="pv-rg"><option value="">—</option>' + regs.map(function (r) { return '<option' + (r === rg ? ' selected' : '') + '>' + esc(r) + '</option>'; }).join('') + '</select></label>' +
        (ed.preview ? ' <span class="chip cyan">' + esc(ed.preview.as + ' · ' + ed.preview.region) + '</span>' : '') + '</div>';
    }
    $('#bands').innerHTML = bands;
    if (ed.admin) {
      $('#pv-as').onchange = function (e) { sess.set('wf_as', e.target.value); location.reload(); };
      $('#pv-rg').onchange = function (e) { sess.set('wf_region', e.target.value); location.reload(); };
    }
    var r = s && s.residence ? s.residence : {};
    $('[data-region-line]').textContent = t('resLine', { r: t(REG[ed.region] || ed.region), d: r.declared || '—', i: r.ip_country || '—' });
  }
  function showLogin(isSet) {
    var m = $('#main .wrap');
    m.innerHTML = '<div class="panel login"><h1>' + esc(t('internal')) + '</h1><p class="note">' + esc(isSet ? t('login') : t('loginNotSet')) + '</p>' +
      (isSet ? '<form id="lf"><input type="password" id="pw" autocomplete="current-password" aria-label="password"><div class="row"><button class="btn primary" type="submit">' + esc(t('enter')) + '</button></div><p class="note" id="lmsg" role="alert"></p></form>' : '') + '</div>';
    var f = $('#lf'); if (!f) return;
    f.onsubmit = function (e) {
      e.preventDefault();
      fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: $('#pw').value }) })
        .then(function (r) { return r.json(); }).then(function (b) { if (b && b.ok && b.key) { store.set('wf_admin', b.key); location.reload(); } else $('#lmsg').textContent = t('wrong'); })
        .catch(function () { $('#lmsg').textContent = t('fail'); });
    };
  }

  // ── 확률 막대(0~100 눈금) ──
  function barsSvg(bins, top) {
    var W = 460, H = 200, L = 30, R = 6, TOP = 22, B = 30, n = bins.length, pw = W - L - R, ph = H - TOP - B, gap = 14, bw = (pw - gap * (n - 1)) / n;
    var y = function (v) { return TOP + ph - (v / 100) * ph; };
    var g = '<g class="grid">' + [0, 25, 50, 75, 100].map(function (v) { return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + '</text>'; }).join('') + '</g>';
    var bars = bins.map(function (b, i) {
      var x = L + i * (bw + gap), v = b.p * 100, cls = i === top ? ' top' : '';
      return '<rect class="bar grow' + cls + '" style="--d:' + (0.08 * i).toFixed(2) + 's" x="' + x.toFixed(1) + '" y="' + y(v).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (TOP + ph - y(v)).toFixed(1) + '" rx="4"/>' +
        '<text class="pv' + cls + '" x="' + (x + bw / 2).toFixed(1) + '" y="' + (y(v) - 6).toFixed(1) + '" text-anchor="middle">' + pct(b.p) + '</text>' +
        '<text class="xl" x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle">' + esc(t(b.text)) + '</text>';
    }).join('');
    var label = bins.map(function (b) { return t(b.text) + ' ' + pct(b.p); }).join(', ');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + g + bars + '</svg>';
  }

  // ── 홈 ──
  function renderHome() {
    var box = $('#cards'); box.innerHTML = '<p class="note">' + esc(t('loading')) + '</p>';
    api('/api/today').then(function (d) {
      var notes = '';
      if (d.cycle) {
        var c0 = d.cards[0];
        $('#cycle').textContent = t('cycle') + ' · ' + t('issued') + ' ' + (c0 ? fmtAt(d.cycle.issued_at, c0.definition.utc_offset_hours || 0, c0.definition.country) : d.cycle.issued_at) + (c0 ? ' · ' + t('model') + ' ' + c0.issuance.model_version : '') + (d.free_rules ? ' · ' + t('freeRule', { n: d.free_rules.city_limit, h: d.free_rules.delay_hours }) : '');
      }
      box.innerHTML = d.cards.length ? d.cards.map(card).join('') : '<p class="notice">' + esc(t('none')) + '</p>';
      if (d.hidden && d.free_rules) notes += '<p class="notice">' + esc(t('hiddenFree', { n: d.free_rules.city_limit, h: d.free_rules.delay_hours, k: d.hidden.cities })) + '</p>';
      (d.paused || []).forEach(function (p) { notes += '<p class="notice"><b>' + esc(t('paused')) + '</b> · ' + esc(t(p.definition.line)) + ' · ' + esc(t('lead')) + ' ' + p.lead_days + esc(t('days')) + ' — ' + esc(t(p.reason)) + '</p>'; });
      $('#home-notes').innerHTML = notes;
    }).catch(function (e) { fail(box, e); });
    api('/api/scorecard').then(function (s) {
      var by = {};
      s.cells.forEach(function (c) { (by[c.station] = by[c.station] || []).push(c); });
      $('#aside-body').innerHTML = Object.keys(by).map(function (st) {
        return '<p class="muted" style="margin-top:6px"><b>' + esc(st) + '</b></p><ul>' + by[st].map(function (c) {
          var k = skill(c.bss);
          return '<li><span>' + esc(t('lead')) + ' ' + c.lead_days + esc(t('days')) + (c.few ? ' <span class="chip">' + esc(t('few')) + '</span>' : '') + '</span><span class="skill ' + k.cls + '">' + k.sym + ' ' + (c.bss == null ? '—' : c.bss.toFixed(2)) + '</span></li>';
        }).join('') + '</ul>';
      }).join('') + '<p class="note"><a href="scorecard.html">' + esc(t('seeAll')) + '</a></p>';
    }).catch(function (e) { fail($('#aside-body'), e); });
  }
  function card(c, i) {
    var d = c.definition, s = c.issuance, sc = c.score, off = d.utc_offset_hours || 0;
    var title = t(d.city) + ' ' + t(d.station_name) + ' · ' + fmtDay(s.target_date) + ' ' + t(d.variable_label);
    var k = sc ? skill(sc.bss) : skill(null);
    var op = sc && sc.bss != null && sc.bss > 0 ? 0.3 + Math.min(sc.bss, 0.5) / 0.5 * 0.7 : 0.12;
    var anchor = 'cell-' + d.id + '-' + s.lead_days;
    return '<article class="card fx" style="--d:' + (0.05 * i).toFixed(2) + 's" aria-label="' + esc(title) + '">' +
      '<div><h3>' + esc(title) + '</h3><p class="def">' + esc(t(d.line)) + '</p>' +
      '<div class="chart">' + barsSvg(s.bins, c.top_index) + '</div>' +
      '<div class="trust" style="opacity:' + op.toFixed(2) + '" aria-hidden="true"></div><p class="trust-l">' + esc(t('band')) + '</p></div>' +
      '<div class="side"><div>' + esc(t('issued')) + ' <span class="num">' + esc(fmtAt(s.issued_at, off, d.country)) + '</span><br>' + esc(t('lead')) + ' <span class="num">' + s.lead_days + '</span>' + esc(t('days')) +
      (c.reference_only ? ' <span class="chip gold">' + esc(t('ref')) + '</span>' : '') + '</div>' +
      '<div>' + esc(t('skillAt', { L: s.lead_days })) + '<b class="' + k.cls + '">' + k.sym + ' ' + esc(k.text) + '</b>' +
      (sc ? esc(t('samples')) + ' <span class="num">' + sc.n + '</span>' + (sc.few ? ' <span class="chip">' + esc(t('few')) + '</span>' : '') + (sc.mae != null ? ' · ' + esc(t('mae')) + ' <span class="num">' + sc.mae.toFixed(1) + '°' + esc(d.unit) + '</span>' : '') : '') +
      '<br><a href="scorecard.html#' + esc(anchor) + '">' + esc(t('seeAll')) + '</a></div></div>' +
      '<div class="foot">' + (s.sample_data ? '<span class="chip gold">' + esc(t('sampleNums')) + '</span>' : '') + '<span>' + esc(t('model')) + ' ' + esc(s.model_version) + '</span><span class="mono" title="SHA-256">' + esc(s.fingerprint_sha256.slice(0, 16)) + '…</span></div>' +
      '</article>';
  }

  // ── 관측 정의 ──
  function renderRegistry() {
    api('/api/registry').then(function (d) {
      var cc = d.contract_column, links = {};
      if (cc) cc.rows.forEach(function (r) { (links[r.definition_id] = links[r.definition_id] || []).push(r); });
      var cols = [t('defn'), t('city'), t('variable'), t('unitRound'), t('dayWin'), t('source'), t('final'), t('revision')];
      if (cc) cols.push(cc.label);
      $('#reg-table thead').innerHTML = '<tr>' + cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr>';
      $('#reg-table tbody').innerHTML = d.definitions.map(function (x) {
        var row = ['<span class="mono">' + esc(x.id) + '</span>', esc(t(x.city)) + ' · ' + esc(t(x.station_name)) + ' (' + esc(x.station) + ')', esc(t(x.variable_label)), '°' + esc(x.unit) + ' · ' + esc(t(x.rounding)),
          esc(t(x.day_window)) + (x.notes ? '<br><span class="muted">' + esc(t(x.notes)) + '</span>' : ''), esc(t(x.source_report)), esc(t(x.finalized_at_rule)), esc(t(x.revision_rule))];
        if (cc) row.push((links[x.id] || []).map(function (r) { return esc(r.venue + ' · ' + r.series) + (r.verified_at ? '' : '<br><span class="muted">' + esc(cc.unverified) + '</span>'); }).join('<br>') || '—');
        return '<tr>' + row.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
      }).join('');
      $('#reg-note').textContent = t('regNote') + (cc ? ' ' + cc.note : '');
    }).catch(function (e) { fail($('#reg-table tbody'), e); });
  }

  // ── 성적표 ──
  var SC = null;
  function renderScorecard() {
    var season = (location.search.match(/season=(\w+)/) || [])[1] || 'all';
    api('/api/scorecard', { season: season }).then(function (d) {
      SC = d;
      var sel = $('#season');
      sel.innerHTML = '<option value="all">' + esc(t('all')) + '</option>' + d.seasons.map(function (s) { return '<option' + (s === d.season ? ' selected' : '') + '>' + s + '</option>'; }).join('');
      sel.onchange = function () { var q = new URLSearchParams(location.search); q.set('season', sel.value); location.search = q.toString(); };
      var tt = d.totals;
      $('#totals').innerHTML = esc(t('totals', { a: tt.issued, b: tt.scored, c: tt.pending, d: tt.missing })).replace(/(\d+)/g, '<b>$1</b>');
      var leads = [], stations = [];
      d.cells.forEach(function (c) { if (leads.indexOf(c.lead_days) < 0) leads.push(c.lead_days); if (stations.indexOf(c.definition_id) < 0) stations.push(c.definition_id); });
      leads.sort(function (a, b) { return a - b; });
      $('#grid thead').innerHTML = '<tr><th scope="col">' + esc(t('station')) + '</th>' + leads.map(function (L) { return '<th scope="col">' + esc(t('lead')) + ' ' + L + esc(t('days')) + '</th>'; }).join('') + '</tr>';
      $('#grid tbody').innerHTML = stations.map(function (id) {
        var row = d.cells.filter(function (c) { return c.definition_id === id; }), first = row[0];
        return '<tr><th scope="row">' + esc(t(first.city)) + ' · ' + esc(first.station) + '<br><span class="muted mono">' + esc(id) + '</span></th>' + leads.map(function (L) {
          var c = row.filter(function (x) { return x.lead_days === L; })[0];
          if (!c) return '<td>—</td>';
          var k = skill(c.bss), aid = 'cell-' + id + '-' + L;
          return '<td id="' + esc(aid) + '"><button type="button" class="cellbtn" data-cell="' + esc(id + '|' + L) + '" aria-pressed="false">' +
            '<span class="skill ' + k.cls + '">' + k.sym + ' BSS ' + (c.bss == null ? '—' : c.bss.toFixed(2)) + '</span><br><span class="' + k.cls + '">' + esc(k.word) + '</span><br>' +
            '<span class="muted num">Brier ' + (c.brier == null ? '—' : c.brier.toFixed(3)) + ' · ' + esc(t('samples')) + ' ' + c.n + '</span><br>' +
            '<span class="muted num">' + esc(t('mae')) + ' ' + (c.mae == null ? '—' : c.mae.toFixed(1) + '°' + esc(c.unit)) + '</span>' +
            (c.few ? '<br><span class="chip">' + esc(t('few')) + '</span>' : '') + (c.halted ? '<br><span class="chip gold">' + esc(t('paused')) + '</span>' : '') +
            (c.backfilled_n ? '<br><span class="chip">' + esc(t('bfChip', { n: c.backfilled_n })) + '</span>' : '') + '</button></td>';
        }).join('') + '</tr>';
      }).join('');
      $('#legend').textContent = t('legend', { b: t(d.baseline) });
      document.querySelectorAll('[data-cell]').forEach(function (b) { b.onclick = function () { showCell(b.dataset.cell); }; });
      var h = decodeURIComponent(location.hash.slice(1)), m = /^cell-(.+)-(\d+)$/.exec(h);
      if (m) showCell(m[1] + '|' + m[2]); else $('#detail').innerHTML = '<p class="note">' + esc(t('chooseCell')) + '</p>';
      $('#bf thead').innerHTML = '<tr><th>' + esc(t('station')) + '</th><th>' + esc(t('target')) + '</th><th class="n">' + esc(t('lead')) + '</th><th class="n">' + esc(t('observed')) + '</th><th class="n">Brier</th><th class="n">' + esc(t('mae')) + '</th></tr>';
      $('#bf tbody').innerHTML = d.backfilled.length ? d.backfilled.map(function (r) {
        return '<tr><td>' + esc(r.station) + '</td><td class="num">' + esc(r.target_date) + '</td><td class="n">' + r.lead_days + '</td><td class="n">' + r.observed + '°' + esc(r.unit) + '</td><td class="n">' + (r.brier == null ? '—' : r.brier.toFixed(3)) + '</td><td class="n">' + (r.abs_error == null ? '—' : r.abs_error.toFixed(1)) + '</td></tr>';
      }).join('') : '<tr><td colspan="6" class="muted">—</td></tr>';
      $('#print-btn').onclick = function () { window.print(); };
    }).catch(function (e) { fail($('#grid tbody'), e); });
  }
  function showCell(key) {
    if (!SC) return;
    var p = key.split('|'), c = SC.cells.filter(function (x) { return x.definition_id === p[0] && String(x.lead_days) === p[1]; })[0];
    if (!c) return;
    document.querySelectorAll('[data-cell]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cell === key ? 'true' : 'false'); });
    var k = skill(c.bss);
    $('#detail').innerHTML = '<div><h2 style="margin-top:0">' + esc(c.station) + ' · ' + esc(t('lead')) + ' ' + c.lead_days + esc(t('days')) + '</h2>' + relSvg(c.reliability) + '<p class="note">' + esc(t('rel')) + '</p></div>' +
      '<div><p><b class="skill ' + k.cls + '">' + k.sym + ' ' + esc(k.text) + '</b></p><p class="note num">BSS ' + (c.bss == null ? '—' : c.bss.toFixed(3)) + ' · Brier ' + (c.brier == null ? '—' : c.brier.toFixed(4)) + ' · ' + esc(t(SC.baseline)) + ' Brier ' + (c.brier_ref == null ? '—' : c.brier_ref.toFixed(4)) +
      ' · RPS ' + (c.rps == null ? '—' : c.rps.toFixed(4)) + ' · ' + esc(t('samples')) + ' ' + c.n + '</p>' +
      (c.halted ? '<p class="notice">' + esc(t(c.halt_reason)) + '</p>' : '') +
      '<h2>' + esc(t('weekly')) + '</h2>' + weekSvg(c.weekly) + '</div>';
  }
  function relSvg(rel) {
    var S = 260, P = 34, w = S - P - 22, x = function (v) { return P + v * w; }, y = function (v) { return 8 + w - v * w; };
    var pts = rel.filter(function (b) { return b.n > 0; });
    var maxN = Math.max.apply(null, pts.map(function (b) { return b.n; }).concat([1]));
    return '<svg class="rel" viewBox="0 0 ' + S + ' ' + S + '" role="img" aria-label="' + esc(pts.map(function (b) { return pct(b.mean_p) + '→' + pct(b.freq) + ' (n ' + b.n + ')'; }).join(', ')) + '">' +
      '<line class="ax" x1="' + P + '" y1="' + y(0) + '" x2="' + x(1) + '" y2="' + y(0) + '"/><line class="ax" x1="' + P + '" y1="' + y(0) + '" x2="' + P + '" y2="' + y(1) + '"/>' +
      '<line class="diag" x1="' + x(0) + '" y1="' + y(0) + '" x2="' + x(1) + '" y2="' + y(1) + '"/>' +
      [0, 0.5, 1].map(function (v) { return '<text x="' + x(v) + '" y="' + (S - 8) + '" text-anchor="middle">' + pct(v) + '</text><text x="' + (P - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + pct(v) + '</text>'; }).join('') +
      '<polyline points="' + pts.map(function (b) { return x(b.mean_p).toFixed(1) + ',' + y(b.freq).toFixed(1); }).join(' ') + '"/>' +
      pts.map(function (b) { return '<circle cx="' + x(b.mean_p).toFixed(1) + '" cy="' + y(b.freq).toFixed(1) + '" r="' + (2.5 + 4 * Math.sqrt(b.n / maxN)).toFixed(1) + '"/>'; }).join('') + '</svg>';
  }
  function weekSvg(wk) {
    var W = 480, H = 140, P = 30, n = wk.length || 1, bw = (W - P - 8) / n, mid = H / 2, sc = (H / 2 - 18);
    return '<svg class="wk" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(wk.map(function (w) { return w.week + ' ' + (w.bss == null ? '—' : w.bss.toFixed(2)); }).join(', ')) + '">' +
      '<line x1="' + P + '" x2="' + (W - 8) + '" y1="' + mid + '" y2="' + mid + '"/><text x="' + (P - 4) + '" y="' + (mid + 4) + '" text-anchor="end">0</text>' +
      wk.map(function (w, i) {
        var v = Math.max(-1, Math.min(1, w.bss || 0)), h = Math.abs(v) * sc, xx = P + i * bw + 2;
        return '<rect class="' + (v >= 0 ? 'pos' : 'neg') + '" x="' + xx.toFixed(1) + '" y="' + (v >= 0 ? mid - h : mid).toFixed(1) + '" width="' + Math.max(2, bw - 4).toFixed(1) + '" height="' + h.toFixed(1) + '"/>' +
          (i % 2 === 0 ? '<text x="' + (xx + bw / 2).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle">' + esc(w.week.slice(5)) + '</text>' : '');
      }).join('') + '</svg>';
  }

  // ── 발행 기록 ──
  var ARC = { off: 0, lim: 40, def: '' };
  function canonical(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
    return '{' + Object.keys(v).filter(function (k) { return v[k] !== undefined; }).sort().map(function (k) { return JSON.stringify(k) + ':' + canonical(v[k]); }).join(',') + '}';
  }
  function sha256hex(s) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) { return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join(''); });
  }
  function renderArchive() {
    $('#ledger-note').textContent = t('ledger');
    var load = function () {
      api('/api/archive', { offset: ARC.off, limit: ARC.lim, def: ARC.def }).then(function (d) {
        $('#arc thead').innerHTML = '<tr><th>' + esc(t('issued')) + '</th><th>' + esc(t('station')) + '</th><th>' + esc(t('target')) + '</th><th class="n">' + esc(t('lead')) + '</th><th>' + esc(t('model')) + '</th><th>' + esc(t('status')) + '</th><th>' + esc(t('probs')) + '</th><th>' + esc(t('fp')) + '</th></tr>';
        var items = d.items;
        $('#arc tbody').innerHTML = items.map(function (x, i) {
          var probs = x.bins ? x.bins.map(function (b) { return esc(t(b.text)) + ' ' + pct(b.p); }).join(' · ') : '<span class="muted">' + esc(t('withheld')) + '</span>';
          var v = x.verification ? '<br><span class="muted num">' + esc(t('observed')) + ' ' + x.verification.observed + ' · Brier ' + x.verification.brier + (x.verification.backfilled ? ' · ' + esc(t('bfRow')) : '') + '</span>' : '';
          return '<tr><td class="num">' + esc(x.issued_at.replace('T', ' ').slice(0, 16)) + 'Z</td><td>' + esc(x.station) + '</td><td class="num">' + esc(x.target_date) + '</td><td class="n">' + x.lead_days + '</td><td>' + esc(x.model_version) + '</td>' +
            '<td>' + esc(t(x.status)) + '</td><td>' + probs + v + '</td><td><span class="mono">' + esc(x.fingerprint_sha256) + '</span><br>' +
            (x.fingerprint_ok ? '<span class="better">✓ ' + esc(t('ok')) + '</span>' : '<span class="worse">✗ ' + esc(t('bad')) + '</span>') +
            (x.hashed ? ' <button type="button" class="btn" data-re="' + i + '">' + esc(t('check')) + '</button> <span data-res="' + i + '"></span>' : '') + '</td></tr>';
        }).join('');
        document.querySelectorAll('[data-re]').forEach(function (b) {
          b.onclick = function () {
            var x = items[Number(b.dataset.re)], out = $('[data-res="' + b.dataset.re + '"]');
            if (!window.crypto || !crypto.subtle) { out.textContent = '—'; return; }
            sha256hex(canonical(x.hashed)).then(function (h) { out.innerHTML = h === x.fingerprint_sha256 ? '<span class="better">✓ ' + esc(t('ok')) + '</span>' : '<span class="worse">✗ ' + esc(t('bad')) + '</span>'; });
          };
        });
        $('#pageinfo').textContent = d.total ? t('page', { a: d.offset + 1, b: Math.min(d.total, d.offset + d.limit), n: d.total }) : '';
        $('#prev').disabled = d.offset <= 0; $('#next').disabled = d.offset + d.limit >= d.total;
        $('#corr').innerHTML = d.corrections.length ? '<ul>' + d.corrections.map(function (c) { return '<li class="num">' + esc(c.published_at) + ' · ' + esc(c.issuance_id) + ' — ' + esc(t(c.note)) + '</li>'; }).join('') + '</ul>' : esc(t('noCorr'));
      }).catch(function (e) { fail($('#arc tbody'), e); });
    };
    $('#prev').onclick = function () { ARC.off = Math.max(0, ARC.off - ARC.lim); load(); };
    $('#next').onclick = function () { ARC.off += ARC.lim; load(); };
    api('/api/registry').then(function (r) {
      $('#def-sel').innerHTML = '<option value="">' + esc(t('all')) + '</option>' + r.definitions.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.id) + '</option>'; }).join('');
      $('#def-sel').onchange = function (e) { ARC.def = e.target.value; ARC.off = 0; load(); };
    }).catch(function () { /* 목록 없이도 기록은 보인다 */ });
    load();
  }

  // ── 요금제 ──
  function renderPlans() {
    api('/api/plans').then(function (d) {
      var dr = d.draft_label ? ' <span class="chip gold">' + esc(t('draft')) + '</span>' : '';
      $('#plans').innerHTML = d.plans.map(function (p) {
        var price = p.quote ? t('quote') : '$' + p.month_usd + '<span class="muted" style="font-size:.9rem"> / ' + esc(t('month')) + '</span>';
        var yr = p.year_usd ? '<p class="note num">$' + p.year_usd + ' / ' + esc(t('year')) + '</p>' : '';
        return '<div class="plan"><h2 style="margin:0">' + esc(t(p.name)) + dr + '</h2><div class="price">' + price + '</div>' + yr + '<ul>' + ((p.items && (p.items[LANG] || p.items.ko)) || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
          (p.key === 'free' ? '' : '<button class="btn" type="button" disabled>' + esc(t('payOff')) + '</button>') + '</div>';
      }).join('');
      var r = d.rules;
      $('#rules').innerHTML = [t('r_flat'), t('r_year', { m: r.annual_months }), t('r_trial', { d: r.trial_days }), t('r_consent', { d: r.separate_consent_days }), t('r_cancel'), t('r_renew')].map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    }).catch(function (e) { fail($('#plans'), e); });
  }

  // ── 시작 ──
  function boot() {
    $('#lang-btn').onclick = function () { applyLang(LANG === 'ko' ? 'en' : 'ko'); location.reload(); };
    $('#theme-btn').onclick = themeCycle;
    $('#res-btn').onclick = function () { residenceDialog(true); };
    api('/api/session').then(function (s) {
      ED = s.edition;
      if (!store.get('wf_lang')) applyLang(ED.edition === 'internal' || ED.region === 'KR' ? 'ko' : 'en');
      header(ED, s);
      if (!s.residence.declared) residenceDialog(false);
      var pg = document.body.dataset.page;
      ({ index: renderHome, registry: renderRegistry, scorecard: renderScorecard, archive: renderArchive, plans: renderPlans }[pg] || function () {})();
    }).catch(function (e) { fail($('#main .wrap'), e); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
