'use strict';
// 시험용 도우미: 처리기 직접 부르기 · 합성 어댑터(도시 여러 곳 — 예시 자료에는 KNYC 하나뿐이라 무료판 3개 도시 걸름을 보려고)
const path = require('path');
const { fingerprint } = require('../lib/canon');
const config = require('../lib/config');

function call(file, opts) { return require('../tools/gate').call(file, opts); }

function withEnv(vars, fn) {
  const keep = {};
  for (const k of Object.keys(vars)) { keep[k] = process.env[k]; if (vars[k] === undefined) delete process.env[k]; else process.env[k] = vars[k]; }
  const done = () => { for (const k of Object.keys(keep)) { if (keep[k] === undefined) delete process.env[k]; else process.env[k] = keep[k]; } };
  try { const r = fn(); if (r && typeof r.then === 'function') return r.finally(done); done(); return r; } catch (e) { done(); throw e; }
}

function synthAdapter({ cities = ['A', 'B', 'C', 'D', 'E'], cycles = ['2026-11-29T23:00:00Z', '2026-11-30T23:00:00Z'], now = '2026-12-01T06:00:00Z', links = [], kr = [] } = {}) {
  const defs = cities.map((c, i) => ({ id: 'd' + i, city: c, station: 'S' + i, station_name: c, variable: 'tmax', unit: 'F', rounding: 'integer', day_window: 'local_standard_time',
    source_report: 'X', finalized_at_rule: 'first CLI after day end', revision_rule: 'revisions after finalization ignored', country: kr.includes(c) ? 'KR' : 'US', kr_city: kr.includes(c), std_utc_offset_hours: -5 }));
  const iss = [];
  for (const at of cycles) for (const d of defs) {
    const target = new Date(Date.parse(at.slice(0, 10)) + 2 * 864e5).toISOString().slice(0, 10);
    const i = { id: `i_${d.id}_${at}`, definition_id: d.id, target_date: target, issued_at: at, lead_days: 2, bins: [{ lo: null, hi: 49, p: 0.4 }, { lo: 50, hi: null, p: 0.6 }], model_version: 't', sample_data: true, ledger_ref: null };
    i.fingerprint_sha256 = fingerprint(i); iss.push(i);
  }
  return { name: 'synth', sample_data: true, now: () => Date.parse(now), definitions: () => defs, issuances: () => iss, verifications: () => [], contractLinks: () => links, corrections: () => [],
    climatology: (id, date, bins) => bins.map(() => 1 / bins.length) };
}

function ctxFor(adapter, over) {
  const cfg = config.get();
  return Object.assign({ cfg, q: {}, adapter, now: adapter.now(), plan: 'free', region: 'US', layers: { contract: false } }, over || {});
}

module.exports = { call, withEnv, synthAdapter, ctxFor, ROOT: path.join(__dirname, '..') };
