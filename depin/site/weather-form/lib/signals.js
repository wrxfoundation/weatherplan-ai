'use strict';
// 판정은 여기 한 곳에서 한다(디자인 기준: 신호색은 판정에만 · 기호와 글자를 같이).
//   ok = ✓ 긍정 · warn = ! 지켜봄 · bad = ✕ 부정 · none = — 기준 없음
const T = {
  better: { ko: '기준선보다 나음', en: 'Better than baseline' },
  worse: { ko: '기준선보다 못함', en: 'Worse than baseline' },
  even: { ko: '기준선과 같음', en: 'Same as baseline' },
  few: { ko: '표본 적음', en: 'Few samples' },
  paused: { ko: '발행 멈춤', en: 'Issuing paused' },
  none: { ko: '채점 전', en: 'Not yet scored' },
  meets: { ko: '목표 이상', en: 'At or above target' },
  near: { ko: '목표 가까이(5%p 안)', en: 'Within 5 points of target' },
  below: { ko: '목표 아래', en: 'Below target' },
  better_raw: { ko: '원본보다 나음', en: 'Better than raw' },
  worse_raw: { ko: '원본보다 못함', en: 'Worse than raw' },
};
const sig = (level, key) => ({ level, text: T[key] });

// 성적표 칸: 표본 적음은 판정 대신 지켜봄
function scoreSignal(cell, cfg) {
  if (!cell || cell.n === 0 || cell.bss === null) return sig('none', 'none');
  if (cell.halted) return sig('bad', 'paused');
  if (cell.few || cell.n < cfg.FEW_SAMPLES) return sig('warn', 'few');
  if (Math.round(cell.bss * 100) === 0) return sig('warn', 'even');
  return cell.bss > 0 ? sig('ok', 'better') : sig('bad', 'worse');
}
// 정의 반영 효과(원본 대비)
function rawSignal(cell) {
  if (!cell || cell.bss_raw === null || cell.bss_raw === undefined) return sig('none', 'none');
  if (Math.round(cell.bss_raw * 100) === 0) return sig('warn', 'even');
  return cell.bss_raw > 0 ? sig('ok', 'better_raw') : sig('bad', 'worse_raw');
}
// 내부 지표: 목표(기본 70%) 대비
function hitSignal(rate, target) {
  if (rate === null || rate === undefined) return sig('none', 'none');
  if (rate >= target) return sig('ok', 'meets');
  if (rate >= target - 0.05) return sig('warn', 'near');
  return sig('bad', 'below');
}

// 묶음 판정: 목표 비율(예: BSS > 0 칸 60%) 이상인가 · 리드타임의 칸이 모두 목표 이상인가
function shareSignal(part, whole, target) {
  if (!whole) return sig('none', 'none');
  return part / whole >= target ? sig('ok', 'meets') : sig('bad', 'below');
}
function allSignal(part, whole) {
  if (!whole) return sig('none', 'none');
  return part === whole ? sig('ok', 'meets') : part ? sig('warn', 'near') : sig('bad', 'below');
}

module.exports = { scoreSignal, rawSignal, hitSignal, shareSignal, allSignal, T };
