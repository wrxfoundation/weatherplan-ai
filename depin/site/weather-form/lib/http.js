'use strict';
// 요청 → 문맥(판 · 지역 · 요금제) → 응답. 모든 응답에 면책 필드를 붙이고, 계약 연결 층이 닫힌 판의 응답에
// 예측시장 관련 낱말이 하나라도 있으면 응답을 막는다(화면 숨김이 아니라 서버에서 걸러 보낸다).
const config = require('./config');
const adapters = require('./adapter');
const admin = require('./admin');
const region = require('./region');
const { DISCLAIMER, LABEL, MARKET_TERMS } = require('./copy');

const cache = {};
const adapterFor = (name) => (cache[name] = cache[name] || adapters.load(name));

function query(req) {
  if (req.query && typeof req.query === 'object') return req.query;
  try { return Object.fromEntries(new URL(req.url || '/', 'http://x').searchParams); } catch (e) { return {}; }
}

function context(req, opts) {
  const cfg = config.get();
  const q = query(req);
  const h = req.headers || {};
  const cookies = region.parseCookies(h.cookie);
  const ipCountry = h['x-vercel-ip-country'] || '';
  const declared = region.bucket(cookies.wf_res) ? String(cookies.wf_res).toUpperCase() : '';
  const isAdmin = cfg.EDITION === 'internal' && (!cfg.ADMIN_LOCK || admin.fromReq(req));      // 잠금이 꺼져 있으면 내부판 손님 = 관리자
  let reg = region.resolve(ipCountry, declared, cfg.REGION_PRECEDENCE);
  let plan = 'free', preview = null;
  if (isAdmin) {
    // 내부판: 기본은 전체 보기(프로). 미리보기 ?as=요금제 · ?region=지역판 — 손님이 받는 응답과 똑같이 거른다
    plan = 'pro';
    const keys = cfg.PLANS.map((p) => p.key);
    if (keys.includes(q.as)) plan = q.as;
    if (region.REGIONS.includes(cfg.ADMIN_DEFAULT_REGION)) reg = cfg.ADMIN_DEFAULT_REGION;      // 내부판 기본 보기(설정)
    if (region.REGIONS.includes(q.region)) reg = q.region;
    if (q.as || q.region) preview = { as: plan, region: reg };      // 미리보기일 때만 — 내부 지표는 미리보기에서 내지 않는다
  }
  const a = adapterFor((opts && opts.adapter) || cfg.DATA_ADAPTER);
  return { cfg, q, req, adapter: a, now: a.now(), region: reg, plan, admin: isAdmin, preview,
    residence: { declared: declared || null, ip_country: ipCountry ? String(ipCountry).toUpperCase() : null },
    layers: region.layers(reg, cfg) };
}

function editionMeta(ctx) {
  const c = ctx.cfg;
  return {
    edition: c.EDITION, region: ctx.region, plan: ctx.plan, brand: c.BRAND_NAME || null, operator: c.OPERATOR || null,
    label: LABEL, sample_data: !!ctx.adapter.sample_data, layers: ctx.layers, preview: ctx.preview, admin: ctx.admin, locked: c.EDITION === 'internal' && !!c.ADMIN_LOCK,
  };
}

const leaks = (s) => MARKET_TERMS.filter((rx) => rx.test(s)).map(String);

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'private, no-store');                 // 판 · 요금제마다 다른 응답 — 함께 쓰는 보관본에 두지 않는다
  res.setHeader('Vary', 'Cookie, Authorization, x-vercel-ip-country');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.end(JSON.stringify(body));
}

function respond(res, ctx, status, body) {
  const out = Object.assign({ ok: status < 400 }, body, { edition: ctx ? editionMeta(ctx) : null, disclaimer: DISCLAIMER });
  if (!ctx || !ctx.layers.contract) {
    const hit = leaks(JSON.stringify(out));
    if (hit.length) return send(res, 500, { ok: false, error: 'edition_filter', disclaimer: DISCLAIMER });      // 낱말은 응답에 다시 싣지 않는다
  }
  return send(res, status, out);
}

// 처리기 감싸기: 내부판이면 관리자 열쇠가 있어야 자료를 준다
function route(fn, opts) {
  return async function handler(req, res) {
    let ctx;
    try { ctx = context(req, opts); } catch (e) { return send(res, 500, { ok: false, error: 'context', disclaimer: DISCLAIMER }); }
    if (!(opts && opts.open) && ctx.cfg.EDITION === 'internal' && !ctx.admin) {
      return respond(res, null, 401, { error: 'admin', admin_set: admin.set() });
    }
    try {
      const r = await fn(ctx, req);      // { status?, body }
      return respond(res, ctx, r.status || 200, r.body || {});
    } catch (e) {
      return respond(res, ctx, 500, { error: 'server' });
    }
  };
}

module.exports = { context, respond, route, send, query, editionMeta, leaks, adapterFor };
