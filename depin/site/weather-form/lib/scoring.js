'use strict';
// 채점(README 10절). 맞은 것과 틀린 것을 모두 같은 식으로 센다.
//   Brier BS = (1/N) Σ (p_i − o_i)²   — 구간 하나를 「일어남/아님」으로 볼 때(N = 구간 사건 수)
//   BSS      = 1 − BS / BS_ref        — BS_ref = 기준선(기후 평년 빈도)
//   RPS      = (1/(K−1)) Σ_k (P_k − O_k)²  — 누적 확률, 구간이 순서대로 이어질 때만(「그 밖」 구간이 있으면 계산하지 않는다)
//   신뢰도 그림 = 낸 확률을 10% 구간으로 묶어 실제 빈도와 비교

const r4 = (x) => (x === null || x === undefined || !Number.isFinite(x) ? null : Math.round(x * 1e4) / 1e4);

const isOther = (b) => b.label === 'other';

// 관측값이 든 구간의 번호. 구간은 [lo, hi+1) — 정수 값이면 lo~hi(42~43 = 42, 43), 소수 값(격자 분석 47.6 등)도 빈틈없이 든다. null 은 열린 끝. 「그 밖」은 나머지 전부
function binIndex(bins, observed) {
  let other = -1;
  for (let i = 0; i < bins.length; i++) {
    const b = bins[i];
    if (isOther(b)) { other = i; continue; }
    const loOk = b.lo === null || observed >= b.lo, hiOk = b.hi === null || observed < b.hi + 1;
    if (loOk && hiOk) return i;
  }
  return other;
}

// 구간이 낮은 값부터 빈틈없이 이어지는가(RPS · 중앙값을 낼 수 있는가)
function isOrdered(bins) {
  if (bins.some(isOther)) return false;
  for (let i = 1; i < bins.length; i++) {
    const a = bins[i - 1], b = bins[i];
    if (a.hi === null || b.lo === null || b.lo !== a.hi + 1) return false;
  }
  return true;
}

function sumP(bins) { return bins.reduce((s, b) => s + b.p, 0); }

function brier(probs, idx) {
  let s = 0;
  for (let i = 0; i < probs.length; i++) { const o = i === idx ? 1 : 0; s += (probs[i] - o) ** 2; }
  return s / probs.length;
}

function rps(probs, idx) {
  const K = probs.length; if (K < 2) return null;
  let P = 0, s = 0;
  for (let k = 0; k < K - 1; k++) { P += probs[k]; const O = idx <= k ? 1 : 0; s += (P - O) ** 2; }
  return s / (K - 1);
}

// 분포의 중앙값(순서 구간일 때). 구간 안은 고르게 퍼졌다고 보고 [lo−0.5, hi+0.5] 에서 잇는다. 열린 끝 구간은 닫힌 쪽 경계를 쓴다
function median(bins) {
  if (!isOrdered(bins)) return null;
  let c = 0;
  for (const b of bins) {
    if (c + b.p >= 0.5) {
      if (b.lo === null) return b.hi + 0.5;
      if (b.hi === null) return b.lo - 0.5;
      const lo = b.lo - 0.5, hi = b.hi + 0.5, f = b.p > 0 ? (0.5 - c) / b.p : 0.5;
      return lo + f * (hi - lo);
    }
    c += b.p;
  }
  return null;
}

// 발행 1건 채점 — Verification 의 brier · rps · abs_error
function scoreIssuance(iss, observed) {
  const idx = binIndex(iss.bins, observed), probs = iss.bins.map((b) => b.p);
  const m = iss.quantiles && Number.isFinite(iss.quantiles.q50) ? iss.quantiles.q50 : median(iss.bins);      // 발행 때 고정한 중앙값을 먼저 쓴다
  return {
    bin_index: idx,
    brier: r4(brier(probs, idx)),
    rps: isOrdered(iss.bins) ? r4(rps(probs, idx)) : null,
    abs_error: m === null ? null : r4(Math.abs(m - observed)),
  };
}

function season(dateStr) {
  const m = Number(dateStr.slice(5, 7));
  return m === 12 || m <= 2 ? 'DJF' : m <= 5 ? 'MAM' : m <= 8 ? 'JJA' : 'SON';
}

// ISO 주(대상일 기준) — 4주 연속 규칙에 쓴다
function isoWeek(dateStr) {
  const d = new Date(dateStr + 'T00:00:00Z'), day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day + 3);
  const y = d.getUTCFullYear(), first = new Date(Date.UTC(y, 0, 4));
  const w = 1 + Math.round(((d - first) / 864e5 - 3 + ((first.getUTCDay() + 6) % 7)) / 7);
  return y + '-W' + String(w).padStart(2, '0');
}

// 한 칸(지점 × 리드타임 …)의 성적. entries = [{ iss, observed, ref_probs, backfilled }]
function cellStats(entries, opts) {
  const few = (opts && opts.few) || 30;
  let n = 0, bsSum = 0, refSum = 0, rawSum = 0, rawN = 0, events = 0, rpsSum = 0, rpsN = 0, aeSum = 0, aeN = 0;
  const rel = Array.from({ length: 10 }, (_, i) => ({ lo: i / 10, hi: (i + 1) / 10, n: 0, p_sum: 0, hit: 0 }));
  for (const e of entries) {
    const idx = binIndex(e.iss.bins, e.observed), probs = e.iss.bins.map((b) => b.p);
    n++;
    for (let i = 0; i < probs.length; i++) {
      const o = i === idx ? 1 : 0;
      bsSum += (probs[i] - o) ** 2; refSum += (e.ref_probs[i] - o) ** 2; events++;
      if (e.raw_probs) { rawSum += (e.raw_probs[i] - o) ** 2; rawN++; }
      const k = Math.min(9, Math.floor(probs[i] * 10));
      rel[k].n++; rel[k].p_sum += probs[i]; rel[k].hit += o;
    }
    if (isOrdered(e.iss.bins)) { rpsSum += rps(probs, idx); rpsN++; }
    const m = e.iss.quantiles && Number.isFinite(e.iss.quantiles.q50) ? e.iss.quantiles.q50 : median(e.iss.bins); if (m !== null) { aeSum += Math.abs(m - e.observed); aeN++; }
  }
  const bs = events ? bsSum / events : null, bsRef = events ? refSum / events : null;
  return {
    n, few: n < few,
    brier: r4(bs), brier_ref: r4(bsRef),
    bss: bs !== null && bsRef > 0 ? r4(1 - bs / bsRef) : null,
    // 정의 반영 효과: 같은 예보를 판정 기준 변환 · 보정 없이 냈을 때(원본)보다 얼마나 나은가
    bss_raw: rawN === events && rawN && rawSum > 0 ? r4(1 - bsSum / rawSum) : null,
    rps: rpsN ? r4(rpsSum / rpsN) : null,
    mae: aeN ? r4(aeSum / aeN) : null,
    reliability: rel.map((b) => ({ lo: b.lo, hi: b.hi, n: b.n, mean_p: b.n ? r4(b.p_sum / b.n) : null, freq: b.n ? r4(b.hit / b.n) : null })),
  };
}

// 주별 BSS 와 발행 멈춤 판단 — 마지막 HALT_WEEKS 주가 모두 0 미만이면 멈춘다
function weeklyHalt(entries, weeks) {
  const by = new Map();
  for (const e of entries) { const w = isoWeek(e.iss.target_date); if (!by.has(w)) by.set(w, []); by.get(w).push(e); }
  const weekly = [...by.keys()].sort().map((w) => ({ week: w, bss: cellStats(by.get(w)).bss, n: by.get(w).length }));
  const last = weekly.slice(-weeks);
  const halted = last.length >= weeks && last.every((w) => w.bss !== null && w.bss < 0);
  return { weekly, halted };
}

// 내부 지표(맞힘 비율) — 내부판 관리자에게만 낸다. 공개 성적은 위 채점 지표로만(README 3절 9)
//   top        : 가장 높은 구간에 관측이 들었나
//   near       : 가장 높은 구간 또는 바로 옆 구간
//   within_tol : 중앙값이 허용 오차(°F 2 · °C 1) 안
//   cover80    : 10~90% 구간 안(확률이 맞게 퍼졌는지 — 목표는 80% 근처)
//   raw_top    : 정의 반영 전 원본의 가장 높은 구간(비교용)
function hitStats(entries, tol) {
  const c = { n: 0, top: 0, near: 0, within_tol: 0, cover80: 0, raw_top: 0 };
  const argmax = (a) => a.reduce((m, v, i) => (v > a[m] ? i : m), 0);
  for (const e of entries) {
    const idx = binIndex(e.iss.bins, e.observed), t = argmax(e.iss.bins.map((b) => b.p)), q = e.iss.quantiles || {};
    c.n++; c.top += idx === t ? 1 : 0; c.near += Math.abs(idx - t) <= 1 ? 1 : 0;
    if (Number.isFinite(q.q50)) c.within_tol += Math.abs(q.q50 - e.observed) <= tol ? 1 : 0;
    if (Number.isFinite(q.q10)) c.cover80 += e.observed >= q.q10 && e.observed <= q.q90 ? 1 : 0;
    if (e.raw_probs) c.raw_top += idx === argmax(e.raw_probs) ? 1 : 0;
  }
  const rate = (k) => (c.n ? r4(c[k] / c.n) : null);
  return { n: c.n, top: rate('top'), near: rate('near'), within_tol: rate('within_tol'), cover80: rate('cover80'), raw_top: rate('raw_top') };
}

module.exports = { hitStats, binIndex, isOrdered, sumP, brier, rps, median, scoreIssuance, season, isoWeek, cellStats, weeklyHalt, r4 };
