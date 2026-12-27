import { psiaVerdict } from './psiaOfficial.js'

/* 공식 배점 범위 표시 — 확정(min)은 채움, 미정(max-min)은 빗금, 세로선은 통과선.
 * SitePanel 카드와 /psia 계산기가 공유한다. */
const SCALE = 125 // 이론상 최대(100 + 가점 10 + 분산효과 15)
const pos = (v) => `${(Math.max(0, Math.min(SCALE, v)) / SCALE) * 100}%`
export const fmtRange = (a, b) => (a === b ? `${a}` : `${a}~${b}`)

export function PsiaRangeBar({ r, en }) {
  const v = psiaVerdict(r)
  const lo = Math.max(0, r.min)
  return (
    <div className="psia-gauge" role="img" aria-label={en ? `Score range ${r.min} to ${r.max}, pass line ${r.pass}` : `점수 범위 ${r.min}~${r.max}점, 통과선 ${r.pass}점`}>
      <div className="psia-range">
        <span className={`psia-range-open tone-${v.tone}`} style={{ left: pos(lo), width: `calc(${pos(r.max)} - ${pos(lo)})` }} />
        <span className="psia-range-fixed" style={{ width: pos(lo) }} />
        <span className="psia-range-pass" style={{ left: pos(r.pass) }}><em>{en ? `pass ${r.pass}` : `통과 ${r.pass}`}</em></span>
      </div>
      <div className="psia-gauge-meta">
        <span className="psia-score">{fmtRange(r.min, r.max)}<span className="psia-score-max">{en ? ' pts possible' : '점 가능'}</span></span>
        <span className="psia-cov">{en ? 'solid = settled · hatched = still open' : '채움=확정 · 빗금=미정'}</span>
      </div>
    </div>
  )
}

const BY = {
  data: ['공개 데이터', 'public data'],
  rule: ['규정', 'rule'],
  kepco: ['한전 회신', 'KEPCO reply'],
  owner: ['사업자 자료', 'applicant'],
  council: ['심의회', 'council'],
}

/** 항목별 점수 — only로 일부 항목만 표시 */
export function PsiaItems({ r, en, only = null }) {
  const rows = only ? r.items.filter((x) => only.includes(x.key)) : r.items
  return (
    <div className="psia-items">
      {rows.map((x) => (
        <div key={x.key} className={`psia-item is-${x.state}`}>
          <span className="psia-i-label">
            {en ? x.labelEn : x.label}
            <em>{en ? x.art.replace('별표', 'Table') : x.art} · {BY[x.by][en ? 1 : 0]}</em>
          </span>
          <span className={`psia-i-val${x.max < 0 ? ' neg' : ''}`}>{fmtRange(x.min, x.max)}{x.cap > 0 && <i>/{x.cap}</i>}</span>
          {(en ? x.basisEn : x.basis) && <span className="psia-i-basis">{en ? x.basisEn : x.basis}</span>}
        </div>
      ))}
    </div>
  )
}
