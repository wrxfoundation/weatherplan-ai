'use strict';
// 빌드 관문(README 7절) — node tools/gate.js. 하나라도 걸리면 0 이 아닌 값으로 끝나고, tools/build.js 는 묶음을 만들지 않는다.
// 검사 대상: public/ 의 모든 파일(화면 글 · 스크립트 · 메타 태그)과, 모든 판 × 지역 × 요금제 × 계약 연결 설정에서 서버가 실제로 내는 응답.
//   1 금지어  2 외부 링크 금지 도메인  3 배당 표기  4 면책  5 한국판 걸름  6 계약 연결  7 한국 도시 × 계약  8 성적표 정직성  9 내부 지표 새지 않음  10 도일(한국판 · 등급)
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const { DISCLAIMER, MARKET_TERMS } = require('../lib/copy');

const BAN_KO = ['추천', '픽', '확실', '적중 보장', '엣지', '승률', '수익', '매수', '매도', '배당', '경보', '주의보', '특보', '국내 최대', '1위', '유일', '기상청 협업', 'KOSDAQ', '상장', 'WLBN', '토큰', '코인'];
const BAN_EN = /\b(recommend\w*|picks?|edge|win\s*rates?|profit\w*|guaranteed|buy|sell|long|short|odds|bet|warning|advisory)\b/gi;
const BAN_DOMAINS = ['kalshi.com', 'polymarket.com', 'forecastex.com', 'interactivebrokers.com', 'ibkr.com', 'robinhood.com', 'coinbase.com', 'crypto.com',
  'draftkings.com', 'fanduel.com', 'betfair.com', 'bet365.com', 'pinnacle.com', 'williamhill.com', 'paddypower.com', 'skybet.com', 'betmgm.com', 'caesars.com',
  'tradestation.com', 'webull.com', 'etoro.com', 'binance.com', 'bybit.com', 'okx.com', 'kraken.com', 'upbit.com', 'bithumb.com', 'stake.com', 'novig.com', 'prophetx.co'];
const ALLOWED_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'openapi.vercel.sh', 'www.w3.org'];   // www.w3.org = SVG 이름공간(불러오지 않음)
const ODDS = [/(?<![\w.\-:/#])[+-]\d{3,4}(?![\d.])/g, /\d+\.\d{2}\s*배/g];

const EXC = JSON.parse(fs.readFileSync(path.join(__dirname, 'gate-exceptions.json'), 'utf8'));
const strip = (file, text) => EXC.filter((e) => e.text).reduce((s, e) => (e.file === '*' || e.file === file ? s.split(e.text).join(' ') : s), text);
const VENDOR = EXC.filter((e) => e.dir).map((e) => e.dir);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));
}

// 처리기를 직접 부른다(서버를 띄우지 않는다)
function call(file, { headers = {}, query = {}, method = 'GET', body } = {}) {
  const h = require(path.join(ROOT, 'api', file));
  return new Promise((ok) => {
    const res = { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end(s) { ok({ status: this.statusCode, headers: this.headers, body: JSON.parse(s) }); } };
    h({ method, headers, query, url: '/', body }, res);
  });
}

const GET_APIS = ['today.js', 'outlook.js', 'deal.js', 'registry.js', 'scorecard.js', 'archive.js', 'plans.js', 'session.js', 'checkout.js', 'kpi.js'];
// 내부 지표(맞힘 비율)를 알아보는 표식 — 관리자 비미리보기 응답 밖에서 나오면 실패
const KPI_MARKS = [/"within_tol"/, /"raw_top"/, /"cover80"/, /맞힘/];
const SCENES = [
  { name: 'ip KR', h: { 'x-vercel-ip-country': 'KR' }, kr: true },
  { name: 'ip US', h: { 'x-vercel-ip-country': 'US' }, us: true },
  { name: 'ip US + 신고 KR', h: { 'x-vercel-ip-country': 'US', cookie: 'wf_res=KR' }, kr: true },
  { name: 'ip KR + 신고 US', h: { 'x-vercel-ip-country': 'KR', cookie: 'wf_res=US' }, kr: true },
  { name: 'ip US + 신고 GB', h: { 'x-vercel-ip-country': 'US', cookie: 'wf_res=GB' } },
  { name: 'ip GB', h: { 'x-vercel-ip-country': 'GB' } },
  { name: 'ip SG', h: { 'x-vercel-ip-country': 'SG' } },
  { name: 'ip JP', h: { 'x-vercel-ip-country': 'JP' } },
  { name: '신호 없음', h: {} },
];

async function collect() {
  const keep = { EDITION: process.env.EDITION, CONTRACT_LAYER: process.env.CONTRACT_LAYER, ADMIN_PASSWORD: process.env.ADMIN_PASSWORD, ADMIN_LOCK: process.env.ADMIN_LOCK };
  const out = [];
  const admin = require('../lib/admin');
  try {
    process.env.ADMIN_PASSWORD = 'gate-only-' + Math.random().toString(36).slice(2);
    process.env.ADMIN_LOCK = 'on';      // 잠금 길도 계속 검사한다(기본은 꺼짐 — 아래 「잠금 꺼짐」 장면)
    for (const layer of ['off', 'on']) {
      process.env.CONTRACT_LAYER = layer;
      // 1단계 무료판: 손님이 받는 그대로
      process.env.EDITION = 'public';
      for (const s of SCENES) for (const f of GET_APIS) {
        const q = f === 'archive.js' ? { limit: '400' } : {};
        out.push({ api: f, layer, edition: 'public', scene: s.name, kr: !!s.kr, us: !!s.us, r: await call(f, { headers: s.h, query: q }) });
      }
      // 0단계 내부판: 열쇠 없이(닫힘) + 열쇠로 모든 요금제 × 지역판 미리보기
      process.env.EDITION = 'internal';
      for (const f of GET_APIS) out.push({ api: f, layer, edition: 'internal-closed', scene: '열쇠 없음', kr: false, us: false, r: await call(f, { headers: { 'x-vercel-ip-country': 'US' } }) });
      const auth = { authorization: 'Bearer ' + admin.mint().key, 'x-vercel-ip-country': 'US' };
      for (const f of GET_APIS) out.push({ api: f, layer, edition: 'internal', scene: '관리자(미리보기 아님)', kr: false, us: true, adminFull: true, r: await call(f, { headers: auth, query: f === 'archive.js' ? { limit: '400' } : {} }) });
      for (const region of ['KR', 'US', 'EU', 'SG', 'OTHER']) for (const as of ['free', 'individual', 'pro', 'team']) for (const f of GET_APIS) {
        const q = Object.assign({ region, as }, f === 'archive.js' ? { limit: '400' } : {});
        out.push({ api: f, layer, edition: 'internal', scene: `미리보기 ${as} · ${region}`, kr: region === 'KR', us: region === 'US', r: await call(f, { headers: auth, query: q }) });
      }
      // 잠금 꺼짐(기본): 열쇠 없는 손님 = 관리자. 그래도 지역판 미리보기 · 한국판 걸름은 똑같이 적용된다
      process.env.ADMIN_LOCK = 'off';
      for (const f of GET_APIS) out.push({ api: f, layer, edition: 'internal', scene: '잠금 꺼짐 · 열쇠 없음', kr: false, us: true, adminFull: true, r: await call(f, { headers: { 'x-vercel-ip-country': 'US' }, query: f === 'archive.js' ? { limit: '400' } : {} }) });
      for (const region of ['KR', 'US']) for (const f of GET_APIS) out.push({ api: f, layer, edition: 'internal', scene: `잠금 꺼짐 · 미리보기 ${region}`, kr: region === 'KR', us: region === 'US', r: await call(f, { headers: { 'x-vercel-ip-country': 'US' }, query: Object.assign({ region }, f === 'archive.js' ? { limit: '400' } : {}) }) });
      process.env.ADMIN_LOCK = 'on';
    }
    process.env.EDITION = 'internal';
    out.push({ api: 'admin.js', layer: 'off', edition: 'internal', scene: '비밀번호 틀림', kr: false, us: false, r: await call('admin.js', { method: 'POST', body: { password: 'x' } }) });
  } finally {
    for (const [k, v] of Object.entries(keep)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  }
  return out;
}

async function run() {
  const fails = [];
  const fail = (n, msg) => fails.push(`[관문 ${n}] ${msg}`);
  const rel = (f) => path.relative(ROOT, f);
  const files = walk(path.join(ROOT, 'public')).filter((f) => /\.(html|js|css|json|svg|txt)$/.test(f) && !VENDOR.some((d) => rel(f).startsWith(d)));
  const statics = files.map((f) => ({ name: rel(f), text: fs.readFileSync(f, 'utf8') }));
  const responses = await collect();
  const texts = statics.concat(responses.map((x) => ({ name: `${x.api} · ${x.edition} · ${x.scene} · 계약층 ${x.layer}`, text: JSON.stringify(x.r.body), x })));

  for (const t of texts) {
    const s = strip(t.name, t.text);
    // 1 금지어
    for (const w of BAN_KO) if (s.includes(w)) fail(1, `${t.name}: 「${w}」 …${s.slice(Math.max(0, s.indexOf(w) - 30), s.indexOf(w) + 30)}…`);
    for (const m of s.matchAll(BAN_EN)) fail(1, `${t.name}: "${m[0]}" …${s.slice(Math.max(0, m.index - 30), m.index + 30)}…`);
    // 2 외부 링크 금지 도메인 · 허용하지 않은 외부 주소
    for (const d of BAN_DOMAINS) if (s.toLowerCase().includes(d)) fail(2, `${t.name}: 금지 도메인 ${d}`);
    for (const m of s.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)) if (!ALLOWED_HOSTS.includes(m[1].toLowerCase())) fail(2, `${t.name}: 허용 목록 밖 외부 주소 ${m[1]}`);
    // 3 배당 표기
    for (const rx of ODDS) for (const m of s.matchAll(rx)) fail(3, `${t.name}: 배당식 표기 "${m[0]}" …${s.slice(Math.max(0, m.index - 30), m.index + 30)}…`);
  }

  // 4 면책: 모든 HTML 에 면책 줄(한 · 영), 모든 API 응답에 disclaimer 필드
  for (const st of statics.filter((x) => x.name.endsWith('.html'))) {
    if (!st.text.includes(DISCLAIMER.ko)) fail(4, `${st.name}: 한국어 면책 줄 없음`);
    if (!st.text.includes(DISCLAIMER.en)) fail(4, `${st.name}: 영문 면책 줄 없음`);
  }
  for (const x of responses) {
    const d = x.r.body && x.r.body.disclaimer;
    if (!d || d.ko !== DISCLAIMER.ko || d.en !== DISCLAIMER.en) fail(4, `${x.api} · ${x.edition} · ${x.scene}: disclaimer 필드 없음 · 다름`);
  }

  // 5 한국판 걸름 — 정적 파일은 모든 판에 나가므로 정적 파일에도 0
  for (const st of statics) for (const rx of MARKET_TERMS) if (rx.test(st.text)) fail(5, `${st.name}: 정적 파일에 예측시장 관련 낱말 ${rx}`);
  for (const x of responses.filter((y) => y.kr)) {
    if (x.r.body && x.r.body.edition && x.r.body.edition.region !== 'KR') fail(5, `${x.api} · ${x.scene}: 한국판이어야 하는데 ${x.r.body.edition.region}`);
    const s = JSON.stringify(x.r.body);
    for (const rx of MARKET_TERMS) if (rx.test(s)) fail(5, `${x.api} · ${x.edition} · ${x.scene}: 응답에 ${rx}`);
  }

  // 6 계약 연결: off 면 어느 지역에서도 계약 이름 0, on 이어도 US 밖에서는 0. (on · US 에서는 칸이 실제로 실리는지도 본다)
  const adapter = require('../lib/adapter').load(require('../lib/config').get().DATA_ADAPTER);
  const names = [...new Set(adapter.contractLinks().flatMap((c) => [c.venue, c.series]).filter(Boolean))];
  for (const x of responses) {
    const s = JSON.stringify(x.r.body), open = x.layer === 'on' && x.r.body && x.r.body.edition && x.r.body.edition.region === 'US';
    if (!open) {
      for (const n of names) if (s.includes(n)) fail(6, `${x.api} · ${x.edition} · ${x.scene} · 계약층 ${x.layer}: 계약 이름 ${n}`);
      if (/contract_column/.test(s)) fail(6, `${x.api} · ${x.edition} · ${x.scene} · 계약층 ${x.layer}: 계약 칸이 실림`);
    }
    if (open && x.api === 'registry.js' && x.r.status === 200 && !x.r.body.contract_column) fail(6, `${x.scene}: 미국판 · 계약층 on 인데 계약 칸이 없음(설정이 먹지 않는다)`);
    if (open) for (const c of adapter.contractLinks().filter((y) => y.cftc_regulated !== true)) if (s.includes(c.venue)) fail(6, `${x.api} · ${x.scene}: CFTC 규제 밖 거래소 ${c.venue} 가 계약 연결에 실림`);
  }

  // 7 한국 도시 × 계약: 자료에도, 미국판 응답에도 0
  const defs = new Map(adapter.definitions().map((d) => [d.id, d]));
  for (const c of adapter.contractLinks()) { const d = defs.get(c.definition_id); if (!d || d.kr_city || d.country === 'KR') fail(7, `자료: 한국 지점 계약 연결 ${c.definition_id}`); }
  for (const x of responses) {
    const cc = x.r.body && x.r.body.contract_column; if (!cc) continue;
    for (const row of cc.rows) { const d = defs.get(row.definition_id); if (!d || d.kr_city || d.country === 'KR') fail(7, `${x.scene}: 응답의 계약 연결에 한국 지점 ${row.definition_id}`); }
  }

  // 8 성적표 정직성: 발행 수 = 채점 수 + 채점 전, 빠진 것 · 짝 없는 채점 0, 저장된 점수 = 다시 계산한 점수, 성적표 칸 표본 합 = 채점 수
  const views = require('../lib/views');
  const { scoreIssuance } = require('../lib/scoring');
  const cfg = require('../lib/config').get();
  const ctx = { cfg, q: {}, adapter, now: adapter.now(), plan: 'pro', region: 'US', layers: { contract: false } };
  const tot = views.totals(ctx);
  if (tot.issued !== tot.scored + tot.pending) fail(8, `발행 ${tot.issued} ≠ 채점 ${tot.scored} + 채점 전 ${tot.pending} (빠짐 ${tot.missing})`);
  if (tot.missing) fail(8, `채점 기한이 지났는데 채점이 없는 발행 ${tot.missing}건`);
  if (tot.orphan_verifications) fail(8, `발행 기록에 없는 채점 ${tot.orphan_verifications}건`);
  const issMap = new Map(adapter.issuances().map((i) => [i.id, i]));
  for (const v of adapter.verifications()) {
    const i = issMap.get(v.issuance_id); if (!i) continue;
    const sc = scoreIssuance(i, v.observed);
    for (const k of ['brier', 'rps', 'abs_error']) if (sc[k] !== v[k]) fail(8, `${v.issuance_id}: 저장된 ${k}=${v[k]} ≠ 다시 계산 ${sc[k]}`);
  }
  const cellN = views.cells(ctx, 'all').reduce((s, c) => s + c.n, 0);
  if (cellN !== tot.scored) fail(8, `성적표 칸 표본 합 ${cellN} ≠ 채점 수 ${tot.scored}`);

  // 9 내부 지표: 0단계 내부판 관리자(미리보기 아님)의 /api/kpi 에서만 나온다 — 공개판 · 미리보기 · 열쇠 없는 요청 · 다른 API 에는 0
  for (const x of responses) {
    const s = JSON.stringify(x.r.body), allowed = x.api === 'kpi.js' && x.adminFull;
    if (x.api === 'kpi.js' && !x.adminFull && x.r.status !== 404 && x.r.status !== 401) fail(9, `kpi.js · ${x.edition} · ${x.scene}: ${x.r.status} (404/401 이어야 함)`);
    if (x.api === 'kpi.js' && x.adminFull && x.r.status !== 200) fail(9, `kpi.js · 관리자: ${x.r.status} (200 이어야 함)`);
    if (!allowed) for (const rx of KPI_MARKS) if (rx.test(s)) fail(9, `${x.api} · ${x.edition} · ${x.scene}: 내부 지표 표식 ${rx}`);
  }
  for (const st of statics) if (/맞힘|적중률|hit rate/i.test(st.text)) fail(9, `${st.name}: 정적 파일에 내부 지표 낱말`);

  // 10 도일: 한국판은 KR_DEGREE_DAY 가 켜지기 전 도일 정의 · 자료 0 · 무료 · 개인 등급의 오늘 · 자세히 응답에는 도일 자료 0(프로 등급부터)
  const DD_MARK = /"measurement":"degree_days"|"dd_kind":"(hdd|cdd|tdd|gdd)"/;
  const PRO_CATS = new Set(['energy', 'ag', 'asia']);
  for (const x of responses) {
    const s = JSON.stringify(x.r.body), ed = x.r.body && x.r.body.edition;
    if (ed && ed.region === 'KR' && x.api === 'outlook.js' && x.r.body.available !== false) fail(10, `outlook.js · ${x.scene}: 한국판에 15일 전망`);
    if (ed && ed.region === 'KR' && DD_MARK.test(s)) fail(10, `${x.api} · ${x.edition} · ${x.scene}: 한국판 응답에 도일 자료`);
    if (ed && ['free', 'individual'].includes(ed.plan) && ['today.js', 'deal.js', 'outlook.js'].includes(x.api)) {
      if ((x.r.body.period_cards || []).some((c) => PRO_CATS.has(c.category))) fail(10, `${x.api} · ${x.scene}: ${ed.plan} 등급에 프로 전용 카드(도일 · 농산물 · 동아시아)`);
      if (x.api === 'outlook.js' && (x.r.body.days || x.r.body.runs)) fail(10, `outlook.js · ${x.scene}: ${ed.plan} 등급에 15일 전망 자료`);
      if (x.api === 'deal.js' && x.r.body.current && x.r.body.definition && x.r.body.definition.tier === 'pro') fail(10, `deal.js · ${x.scene}: ${ed.plan} 등급에 프로 전용 자세히`);
    }
  }

  return { fails, checked: { static_files: statics.length, responses: responses.length, totals: tot } };
}

if (require.main === module) {
  run().then(({ fails, checked }) => {
    if (fails.length) { console.error('빌드 관문 실패 ' + fails.length + '건:\n  ' + fails.slice(0, 80).join('\n  ')); process.exit(1); }
    console.log('빌드 관문 통과 — ' + JSON.stringify(checked));
  }).catch((e) => { console.error(e); process.exit(1); });
}
module.exports = { run, call, BAN_KO, BAN_EN, ODDS, BAN_DOMAINS };
