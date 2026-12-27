// 전력계통영향평가 공식 배점 계산 — 「전력계통영향평가 제도 운영에 관한 규정」
// (기후에너지환경부고시 제2026-284호, 2026.11.16 제정·시행) 별표 1~16을 그대로 옮긴 순수 함수.
//
// 정직성 원칙: 공개 데이터로 정해지는 항목만 확정값으로 계산하고, 한전 기술검토·사업자 서류·심의회 판단이
// 있어야 정해지는 항목은 '가능 범위(최소~최대)'로 둔다. 그래서 결과는 한 숫자가 아니라 범위이고,
// 최대가 통과선에 못 미치면 "배점표상 통과 불가"라고 말할 수 있다(추정이 아니라 산술).
import { POWER_BALANCE } from '../data/powerBalance.js'
import { backwardnessOf, backwardnessRange } from '../data/regionBackwardness.js'

export const PSIA_RULE = {
  name: '전력계통영향평가 제도 운영에 관한 규정',
  nameEn: 'Regulation on the Operation of the Power System Impact Assessment',
  no: '기후에너지환경부고시 제2026-284호',
  noEn: 'MCEE Notice No. 2026-284',
  effective: '2026-11-16',
  url: 'https://eiec.kdi.re.kr/policy/materialView.do?num=289572',
  thresholdMw: 10,
}

export const CAPITAL = new Set(['서울', '인천', '경기']) // 제2조 17호
// 제2조 18호 권역 구분 (고시는 '전남광주통합특별시'로 적는다 — 데이터가 종전 시도 단위라 전남·광주를 각각 호남권에 둔다)
export const REGION_BLOCK = {
  수도권: ['서울', '인천', '경기'],
  강원권: ['강원'],
  충청권: ['대전', '세종', '충북', '충남'],
  영남권: ['부산', '대구', '울산', '경북', '경남'],
  호남권: ['광주', '전남', '전북'],
  제주권: ['제주'],
}
// 시도 행정구역 면적(㎢, 근삿값). 고시는 최신 국토교통부 지적통계를 쓰도록 한다(제19조).
// 기준값(약 9.9)과 가장 가까운 권역도 두 배 가까이 떨어져 있어(수도권 18.8·충청권 5.5) 근삿값 오차로 판정이 바뀌지 않는다.
const AREA_KM2 = {
  서울: 605, 부산: 771, 대구: 1499, 인천: 1069, 광주: 501, 대전: 540, 울산: 1063, 세종: 465, 경기: 10200,
  강원: 16830, 충북: 7407, 충남: 8247, 전북: 8073, 전남: 12363, 경북: 18425, 경남: 10542, 제주: 1850,
}

/* ── 별표 2: 통과 점수 ── */
export function passLine({ sido, isDC = true, demandZone = false }) {
  if (demandZone) return 28
  return isDC && CAPITAL.has(sido) ? 75 : 70
}

/* ── 별표 3·4·6·7·8·9·10·15·16 개별 배점 ── */
export const TABLE = {
  // 별표 3-1 계통 여유도 — 상정고장 시 최대 부하율(%). 150% 이상은 미통과(제6조 ④)
  load: [
    { key: 'lt100', label: '100% 미만', labelEn: 'under 100%', pt: 15 },
    { key: '100', label: '100–110%', labelEn: '100–110%', pt: 14.5 },
    { key: '110', label: '110–120%', labelEn: '110–120%', pt: 14 },
    { key: '120', label: '120–130%', labelEn: '120–130%', pt: 13.5 },
    { key: '130', label: '130–140%', labelEn: '130–140%', pt: 13 },
    { key: '140', label: '140–150%', labelEn: '140–150%', pt: 12.5 },
  ],
  // 별표 3-2 과부하 증가 수준
  overload: [
    { key: '0', label: '2%p 미만', labelEn: 'under 2%p', pt: 10 },
    { key: '2', label: '2–4%p', labelEn: '2–4%p', pt: 9.5 },
    { key: '4', label: '4–6%p', labelEn: '4–6%p', pt: 9 },
    { key: '6', label: '6–8%p', labelEn: '6–8%p', pt: 8.5 },
    { key: '8', label: '8–10%p', labelEn: '8–10%p', pt: 8 },
    { key: '10', label: '10%p 이상', labelEn: '10%p or more', pt: 7.5 },
  ],
  // 별표 4 전력공급 여유 확보 난이도
  reinforce: [
    { key: 'none', label: '설비보강 불필요', labelEn: 'No reinforcement needed', pt: 20 },
    { key: 'tr154', label: '변압기 증설(70·154kV)', labelEn: 'Add transformer (70/154kV)', pt: 18 },
    { key: 'tr345', label: '변압기 증설(345kV 이상)', labelEn: 'Add transformer (345kV+)', pt: 15 },
    { key: 'line', label: '용량증대 전선교체', labelEn: 'Reconductoring', pt: 10 },
    { key: 'new154', label: '70·154kV 설비 신설', labelEn: 'New 70/154kV facility', pt: 5 },
    { key: 'new345', label: '345kV 이상 설비 신설', labelEn: 'New 345kV+ facility', pt: 0 },
  ],
}

/** 별표 6-1 자가발전 — 계약전력 대비 비율(%) · 재생에너지 여부 */
export function selfGenPoint(pct, renewable = true) {
  const i = pct >= 50 ? 4 : pct >= 40 ? 3 : pct >= 30 ? 2 : pct >= 20 ? 1 : 0
  return (renewable ? [0, 1.5, 3, 4.5, 6] : [0, 0.5, 1, 1.5, 2])[i]
}
/** 별표 6-2-나 ESS — 계약전력 대비 설치용량 비율(%) */
export function essPoint(pct) {
  return pct >= 10 ? 2 : pct >= 8 ? 1.6 : pct >= 6 ? 1.2 : pct >= 4 ? 0.8 : pct >= 2 ? 0.4 : 0
}

/** 별표 7 적정전압 — 계약전력(MW)별 적정 전압 목록(kV) */
export function properVoltages(mw) {
  if (mw <= 10) return [22.9]
  if (mw <= 40) return [22.9, 154]
  if (mw <= 400) return [154]
  if (mw <= 600) return [154, 345]
  return [345]
}
/** 별표 7에서 신청 자체가 불가한 전압 */
export function blockedVoltages(mw) {
  if (mw <= 40) return []
  if (mw <= 600) return [22.9]
  return [22.9, 154]
}

/** 별표 9 전력 자립도 */
export function selfSufficiencyPoint(ratio) {
  return ratio >= 200 ? 10 : ratio >= 150 ? 8 : ratio >= 100 ? 6 : ratio >= 50 ? 4 : 2
}

// 별표 15 하위 지표 — 부동소수 오차를 피하려 100배 정수로 계산(0.05→5)
export const backwardSub = (v) => (v >= 1 ? 5 : v >= 0.5 ? 20 : v >= 0 ? 35 : 50)
export const densitySub = (v) => (v >= 2000 ? 5 : v >= 1000 ? 20 : v >= 200 ? 35 : 50)
export const fiscalSub = (v) => (v >= 35 ? 5 : v >= 25 ? 20 : v >= 15 ? 35 : 50)
/** 별표 15 전력 분산효과 — 세 하위 지표 합(×100) → −15~+15 */
export function dispersionPoint(sum100) {
  return sum100 >= 140 ? 15 : sum100 >= 120 ? 10 : sum100 >= 100 ? 5 : sum100 >= 80 ? 0 : sum100 >= 60 ? -5 : sum100 >= 40 ? -10 : -15
}

/** 별표 16 전력 이용밀도 — 권역별 판매량/면적(GWh/㎢)과 기준값(최댓값·최솟값의 산술평균) */
export function usageDensity() {
  const by = {}
  for (const [blk, sidos] of Object.entries(REGION_BLOCK)) {
    const con = sidos.reduce((a, s) => a + POWER_BALANCE[s].con, 0)
    const km2 = sidos.reduce((a, s) => a + AREA_KM2[s], 0)
    by[blk] = con / km2
  }
  const v = Object.values(by)
  return { by, base: (Math.max(...v) + Math.min(...v)) / 2 }
}
const DENS = usageDensity()
export const blockOf = (sido) => Object.keys(REGION_BLOCK).find((b) => REGION_BLOCK[b].includes(sido)) ?? null

// 자립도 = 판매량 대비 '발전량'인데 우리가 가진 한전 통계는 '전력거래량'(자가소비·일부 PPA 제외)이다.
// 국회 제출 2025.1~7월 자립도와 대조하면 자립도가 높은 네 지역(경북·전남·인천·충남)에서 −7%~+14% 차이가 났다
// → 그 폭 안에서 배점 구간이 바뀌는 지역은 한 값으로 단정하지 않고 범위로 표시한다(서울·대전·광주·충북은 어느 쪽이든 50% 미만).
const SS_LOW = 0.93
const SS_HIGH = 1.15
// 전남광주통합특별시(2026.7 출범)는 고시 제2조가 한 광역으로 적고 있으나, 2025년 통계는 전남·광주를 따로 집계한다.
// 어느 값을 쓸지 매뉴얼이 정해지지 않아 분리값과 합산값을 모두 범위에 넣는다.
const MERGED = ['전남', '광주']
export function selfSufficiencyRange(sido) {
  const own = POWER_BALANCE[sido]
  if (!own) return null
  const ratios = [own.ratio]
  let merged = null
  if (MERGED.includes(sido)) {
    const gen = MERGED.reduce((a, s) => a + POWER_BALANCE[s].gen, 0)
    const con = MERGED.reduce((a, s) => a + POWER_BALANCE[s].con, 0)
    merged = Math.round((gen / con) * 100)
    ratios.push(merged)
  }
  return {
    ratio: own.ratio,
    merged,
    min: selfSufficiencyPoint(Math.min(...ratios) * SS_LOW),
    max: selfSufficiencyPoint(Math.max(...ratios) * SS_HIGH),
  }
}

const fixed = (v) => ({ min: v, max: v })
const pick = (table, key) => table.find((x) => x.key === key)

/**
 * 공식 배점 계산.
 * @param {object} i
 *  sido, sigungu, mw, isDC(기본 true), demandZone(수요유치형 분산특구)
 *  voltage(kV) · load/overload/reinforce(TABLE key) · selfGenPct, selfGenRenewable · xems(bool) · essPct
 *  capitalOk(자기자본 30%↑ 또는 사업비 70%↑), creditOk(BBB↑) · density(명/㎢) · fiscal(재정자립도 %)
 *  taxPt(0|2|5) · valuePt(0|1.5|2.5) · jobPt(0|1.5|2.5) · supportPt(0|3|6) · residentPt(0~2) · localPt(0~2) · nationalPt(0~10)
 *  landOffer(bool) · specialLaw(bool)
 *  값이 null/undefined면 '미정'으로 보고 범위로 계산한다.
 */
export function psiaOfficial(i) {
  const { sido, sigungu = null, mw, isDC = true, demandZone = false } = i
  const capital = CAPITAL.has(sido)
  const has = (v) => v !== null && v !== undefined
  const items = []
  const add = (o) => items.push({ ...o, state: o.min === o.max ? 'fixed' : 'open' })

  // ── 기술적 평가 (55점) ──
  const T = (o) => add({ ...o, group: 'tech' })
  T({ key: 'load', art: '별표 3', label: '계통 여유도', labelEn: 'System headroom', cap: 15, by: 'kepco', ...(has(i.load) ? fixed(pick(TABLE.load, i.load).pt) : { min: 12.5, max: 15 }) })
  T({ key: 'overload', art: '별표 3', label: '과부하 증가 수준', labelEn: 'Overload increase', cap: 10, by: 'kepco', ...(has(i.overload) ? fixed(pick(TABLE.overload, i.overload).pt) : { min: 7.5, max: 10 }) })
  T({ key: 'reinforce', art: '별표 4', label: '공급 여유 확보 난이도', labelEn: 'Reinforcement difficulty', cap: 20, by: 'kepco', ...(has(i.reinforce) ? fixed(pick(TABLE.reinforce, i.reinforce).pt) : { min: 0, max: 20 }) })
  T({ key: 'selfgen', art: '별표 6', label: '자가발전 운전계획', labelEn: 'On-site generation', cap: 6, by: 'owner', ...(has(i.selfGenPct) ? fixed(selfGenPoint(i.selfGenPct, i.selfGenRenewable !== false)) : { min: 0, max: 6 }) })
  T({ key: 'xems', art: '별표 6', label: 'xEMS 설치계획', labelEn: 'xEMS plan', cap: 2, by: 'owner', ...(has(i.xems) ? fixed(i.xems ? 2 : 0) : { min: 0, max: 2 }) })
  T({ key: 'ess', art: '별표 6', label: 'ESS 설치계획', labelEn: 'ESS plan', cap: 2, by: 'owner', ...(has(i.essPct) ? fixed(essPoint(i.essPct)) : { min: 0, max: 2 }) })
  {
    const ok = properVoltages(mw)
    const v = has(i.voltage) ? i.voltage : ok[0]
    const good = ok.includes(v)
    T({
      key: 'voltage', art: '별표 7', label: '적정전압 신청(감점)', labelEn: 'Proper voltage (deduction)', cap: 0, floor: -15, by: 'rule', ...fixed(good ? 0 : -15),
      basis: `계약전력 ${Math.round(mw)}MW 적정전압 ${ok.join('·')}kV${good ? '' : ` — ${v}kV 신청 시 −15점`}`,
      basisEn: `Proper voltage for ${Math.round(mw)}MW: ${ok.join('/')}kV${good ? '' : ` — applying at ${v}kV costs −15`}`,
    })
  }

  // ── 비기술적 평가 (45점 + 가감점) — 수요유치형 분산특구는 면제(제5조 ③) ──
  if (!demandZone) {
    const N = (o) => add({ ...o, group: 'nontech' })
    const st = has(i.capitalOk) && has(i.creditOk) ? fixed(i.capitalOk && i.creditOk ? 5 : i.capitalOk || i.creditOk ? 2 : 0) : { min: 0, max: 5 }
    N({ key: 'stability', art: '별표 8', label: '사업 추진 안정성', labelEn: 'Project stability', cap: 5, by: 'owner', ...st })
    const ss = selfSufficiencyRange(sido)
    N({
      key: 'selfsuff', art: '별표 9', label: '전력 자립도', labelEn: 'Power self-sufficiency', cap: 10, by: 'data', ...(ss ? { min: ss.min, max: ss.max } : { min: 2, max: 10 }),
      basis: !ss ? null
        : ss.merged != null ? `${sido} 약 ${ss.ratio}%, 전남광주통합특별시 합산 약 ${ss.merged}% (한전 2025, 전력거래량 기준) — 적용 단위 확인 필요`
          : `${sido} 약 ${ss.ratio}% (한전 2025, 전력거래량 기준${ss.min !== ss.max ? ' — 발전량 기준 재확인 필요' : ''})`,
      basisEn: !ss ? null
        : ss.merged != null ? `about ${ss.ratio}% alone, about ${ss.merged}% for the merged Jeonnam–Gwangju (KEPCO 2025, traded volume) — which one applies is to be confirmed`
          : `about ${ss.ratio}% (KEPCO 2025, traded volume${ss.min !== ss.max ? ' — confirm on generation basis' : ''})`,
    })
    N({ key: 'tax', art: '별표 10', label: '지방재정 기여도', labelEn: 'Local tax contribution', cap: 5, by: 'owner', ...(has(i.taxPt) ? fixed(i.taxPt) : { min: 0, max: 5 }) })
    N({ key: 'industry', art: '별표 10', label: '산업 활성화 효과', labelEn: 'Industry effect', cap: 5, by: 'owner', min: (i.valuePt ?? 0) + (i.jobPt ?? 0), max: (i.valuePt ?? 2.5) + (i.jobPt ?? 2.5) })
    {
      // 지원사업 6점은 비수도권 한정(제14조) → 수도권 최대는 수용성 2 + 적극성 2 = 4점
      const sup = capital ? [0, 0] : has(i.supportPt) ? [i.supportPt, i.supportPt] : [0, 6]
      const res = has(i.residentPt) ? [i.residentPt, i.residentPt] : [0, 2]
      const loc = has(i.localPt) ? [i.localPt, i.localPt] : [0, 2]
      N({
        key: 'policy', art: '별표 11', label: '전력 정책부합도', labelEn: 'Power-policy alignment', cap: 10, by: 'owner', min: sup[0] + res[0] + loc[0], max: sup[1] + res[1] + loc[1],
        basis: capital ? '지원사업 6점은 비수도권 한정 — 수도권 최대 4점' : null,
        basisEn: capital ? 'The 6-point support-project item is non-capital only — capital max is 4' : null,
      })
    }
    N({ key: 'national', art: '별표 12', label: '국가 정책기여도', labelEn: 'National-policy contribution', cap: 10, by: 'council', ...(has(i.nationalPt) ? fixed(i.nationalPt) : { min: 0, max: 10 }) })
    N({ key: 'land', art: '별표 13', label: '비수도권 부지제공(가점)', labelEn: 'Land offer, non-capital (bonus)', cap: 5, by: 'owner', bonus: true, ...(capital ? fixed(0) : has(i.landOffer) ? fixed(i.landOffer ? 5 : 0) : { min: 0, max: 5 }), basis: capital ? '수도권은 가점 대상 아님' : null, basisEn: capital ? 'Not available in the capital region' : null })
    N({ key: 'special', art: '별표 14', label: '특별법 지원사업(가점)', labelEn: 'Special-act project (bonus)', cap: 5, by: 'owner', bonus: true, ...(has(i.specialLaw) ? fixed(i.specialLaw ? 5 : 0) : { min: 0, max: 5 }) })
    {
      const idx = backwardnessOf(sido, sigungu)
      const rng = idx != null ? [idx, idx] : backwardnessRange(sido) ?? [-1, 2]
      const b = [backwardSub(rng[1]), backwardSub(rng[0])]
      const d = has(i.density) ? [densitySub(i.density), densitySub(i.density)] : [5, 50]
      const f = has(i.fiscal) ? [fiscalSub(i.fiscal), fiscalSub(i.fiscal)] : [5, 50]
      const parts = [
        idx != null ? `지역낙후도 ${idx.toFixed(3)}` : '지역낙후도 시군구 미지정',
        has(i.density) ? `인구밀도 ${Math.round(i.density).toLocaleString()}명/㎢` : '인구밀도 미입력',
        has(i.fiscal) ? `재정자립도 ${i.fiscal}%` : '재정자립도 미입력',
      ]
      const partsEn = [
        idx != null ? `backwardness index ${idx.toFixed(3)}` : 'backwardness: city/county not set',
        has(i.density) ? `density ${Math.round(i.density).toLocaleString()}/km²` : 'density not set',
        has(i.fiscal) ? `fiscal self-reliance ${i.fiscal}%` : 'fiscal self-reliance not set',
      ]
      N({ key: 'dispersion', art: '별표 15', label: '전력 분산효과(±15)', labelEn: 'Demand dispersion (±15)', cap: 15, floor: -15, by: 'data', min: dispersionPoint(b[0] + d[0] + f[0]), max: dispersionPoint(b[1] + d[1] + f[1]), basis: parts.join(' · '), basisEn: partsEn.join(' · ') })
    }
    {
      const blk = blockOf(sido)
      const over = blk ? DENS.by[blk] > DENS.base : false
      N({
        key: 'usage', art: '별표 16', label: '전력 이용밀도(감점)', labelEn: 'Usage density (deduction)', cap: 0, floor: -5, by: 'data', ...fixed(over ? -5 : 0),
        basis: blk ? `${blk} ${DENS.by[blk].toFixed(1)} vs 기준 ${DENS.base.toFixed(1)} GWh/㎢` : null,
        basisEn: blk ? `${DENS.by[blk].toFixed(1)} vs threshold ${DENS.base.toFixed(1)} GWh/km²` : null,
      })
    }
  }

  const r1 = (v) => Math.round(v * 10) / 10
  const sum = (g, k) => r1(items.filter((x) => !g || x.group === g).reduce((a, x) => a + x[k], 0))
  const pass = passLine({ sido, isDC, demandZone })
  const min = sum(null, 'min')
  const max = sum(null, 'max')
  const techMax = sum('tech', 'max')
  const nontechMax = sum('nontech', 'max')
  // 비기술 항목이 최대로 나와도 기술평가에서 최소 몇 점이 필요한가
  const techNeeded = r1(Math.max(0, pass - nontechMax))
  // 입지만으로 정해지는 점수(자립도 + 분산효과 + 이용밀도) — 후보지 비교용
  const loc = items.filter((x) => ['selfsuff', 'dispersion', 'usage'].includes(x.key))
  const location = demandZone ? null : { min: loc.reduce((a, x) => a + x.min, 0), max: loc.reduce((a, x) => a + x.max, 0) }

  const status = mw < PSIA_RULE.thresholdMw ? 'na' : max < pass ? 'impossible' : min >= pass ? 'met' : 'open'
  return { items, pass, min, max, techMax, nontechMax, techNeeded, location, capital, status, demandZone }
}

/** 판정 라벨 — 색(tone)과 문구 */
export function psiaVerdict(r) {
  if (r.status === 'na') return { tone: 'good', label: '비대상 (10MW 미만)', labelEn: 'Not subject (under 10MW)' }
  if (r.status === 'impossible') return { tone: 'bad', label: `배점표상 통과 불가 (최대 ${r.max}점)`, labelEn: `Cannot reach the pass line (max ${r.max})` }
  if (r.status === 'met') return { tone: 'good', label: '점수 요건 충족', labelEn: 'Score requirement met' }
  const room = Math.round((r.max - r.pass) * 10) / 10
  if (room < 15) return { tone: 'bad', label: `여지 ${room}점 — 거의 만점 필요`, labelEn: `${room} pts of room — near-perfect score needed` }
  if (room < 35) return { tone: 'warn', label: `여지 ${room}점 — 보완 필요`, labelEn: `${room} pts of room — needs work` }
  return { tone: 'good', label: `여지 ${room}점 — 유리`, labelEn: `${room} pts of room — favorable` }
}

/** 점수와 무관하게 미통과가 되는 사유 (제6조 ④ · 제8조 ②) */
export const AUTO_FAIL = [
  { ko: '정상상태 설비 부하율 100% 이상', en: 'Normal-state equipment loading at 100% or more' },
  { ko: '상정고장 시 부하율 150% 이상, 또는 100~150%인데 사후조치로도 100% 미만이 안 되는 경우', en: 'Contingency loading ≥150%, or 100–150% that post-contingency switching cannot bring under 100%' },
  { ko: '상정고장 시 공급 변전소 154/22.9kV 변압기 부하율 100% 이상', en: 'Contingency loading ≥100% on the supply substation’s 154/22.9kV transformer' },
  { ko: '상정고장 시 공급 변전소 345/154kV 변압기 부하율 120% 이상, 또는 100~120%인데 사후조치로도 해소 안 되는 경우', en: 'Contingency loading ≥120% on the 345/154kV transformer, or 100–120% that switching cannot relieve' },
  { ko: '전압조정목표(정상) 또는 전압유지범위(고장) 미충족', en: 'Voltage targets (normal) or ranges (contingency) not met' },
]
