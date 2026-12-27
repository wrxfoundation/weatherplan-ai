import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import Term from '../components/Term.jsx'
import { psiaOfficial, psiaVerdict, PSIA_RULE } from './psiaOfficial.js'
import { PsiaRangeBar, PsiaItems, fmtRange } from './PsiaRange.jsx'
import { useMapLang } from '../i18n/mapLang.js'

/* 전력계통영향평가 — 공식 배점표(고시 제2026-284호)로 계산한 이 지점의 점수 범위.
 * 로직은 psiaOfficial.js 공유(CompareTray·report·/psia 계산기와 동일). 지역 승인율·계통 여유는 배점 항목이
 * 아니므로 점수에 섞지 않고 '참고 실적'으로만 병기한다. */

/** 지점 정보를 담아 /psia 계산기로 넘기는 링크 */
export function psiaLink({ sido, sigungu, mw, density }) {
  const q = new URLSearchParams()
  if (sido) q.set('sido', sido)
  if (sigungu) q.set('sgg', sigungu)
  q.set('mw', String(Math.round(mw * 10) / 10))
  if (density != null) q.set('dens', String(Math.round(density)))
  return `/psia?${q}`
}

export default function PsiaScorecard({ sido, sigungu = null, mw, density = null, gridMw = null, approvalPct = null, subKm = null }) {
  const en = useMapLang() === 'en'
  const r = useMemo(() => (sido ? psiaOfficial({ sido, sigungu, mw, density }) : null), [sido, sigungu, mw, density])
  const v = r ? psiaVerdict(r) : { tone: 'wait', label: '주소 확인 중', labelEn: 'Resolving address' }
  const ref = [
    approvalPct != null && (en ? `regional DC supply approval ${approvalPct}% (KEPCO, Mar 2026)` : `시도 DC 공급가능 판정률 ${approvalPct}%(한전 ’26.3)`),
    gridMw != null && (en ? `province headroom ${gridMw.toLocaleString()}MW` : `시도 계통 여유 ${gridMw.toLocaleString()}MW`),
    subKm != null && (en ? `154kV+ substation ${subKm.toFixed(1)}km` : `154kV+ 변전소 ${subKm.toFixed(1)}km`),
  ].filter(Boolean)

  return (
    <div className="psia-card">
      <div className="psia-head">
        <span className="psia-title">
          <Term k="전력계통영향평가">{en ? 'PSIA' : '전력계통영향평가'}</Term> {en ? 'official score range' : '공식 배점 범위'}
        </span>
        <span className={`psia-verdict tone-${v.tone}`}>{en ? v.labelEn : v.label}</span>
      </div>

      {!r ? (
        <p className="psia-na">{en ? 'The range is computed once the address resolves.' : '주소가 확인되면 점수 범위를 계산합니다.'}</p>
      ) : r.status === 'na' ? (
        <p className="psia-na">{en ? 'Contract power under 10MW — not subject to the assessment.' : '계약전력 10MW 미만 — 전력계통영향평가 대상이 아닙니다.'}</p>
      ) : (
        <>
          <PsiaRangeBar r={r} en={en} />
          <PsiaItems r={r} en={en} only={['selfsuff', 'dispersion', 'usage']} />
          <p className="psia-need">
            {en
              ? <>Location points <b>{fmtRange(r.location.min, r.location.max)}</b>{r.techNeeded > 0 && <> · even with a perfect non-technical score, the technical part needs at least <b>{r.techNeeded}</b> of 55</>}.</>
              : <>입지로 정해지는 점수 <b>{fmtRange(r.location.min, r.location.max)}점</b>{r.techNeeded > 0 && <> · 비기술 항목이 모두 만점이어도 기술평가에서 최소 <b>{r.techNeeded}점</b>(55점 만점)이 필요합니다</>}.</>}
          </p>
          {ref.length > 0 && <p className="psia-ref">{en ? 'Reference (not scored): ' : '참고(배점 항목 아님): '}{ref.join(' · ')}</p>}
          <Link className="btn psia-open" to={psiaLink({ sido, sigungu, mw, density })}>
            {en ? 'Fill in the remaining items →' : '나머지 항목 채워 계산하기 →'}
          </Link>
        </>
      )}

      <p className="psia-note">
        {en ? (
          <>Computed from the scoring tables of <a href={PSIA_RULE.url} target="_blank" rel="noreferrer">{PSIA_RULE.noEn}</a> (effective 2026-11-16). Items that need KEPCO’s technical review, applicant documents or council judgment stay as ranges. The decision is made by the Ministry of Climate, Energy and Environment.</>
        ) : (
          <><a href={PSIA_RULE.url} target="_blank" rel="noreferrer">{PSIA_RULE.no}</a>(2026.11.16 시행) 별표 배점으로 계산했습니다. 한전 기술검토·사업자 서류·심의회 판단이 필요한 항목은 범위로 두었고, 실제 판정은 기후에너지환경부가 합니다.</>
        )}
      </p>
    </div>
  )
}
