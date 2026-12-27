import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import rules from '../../data/power_rules_v0.json'
import { recommendSites } from '../score/recommend.js'
import Term from '../components/Term.jsx'
import { useMapLang } from '../i18n/mapLang.js'

/* AIDC 특별법 면제 시나리오 시뮬레이터 (해자 기능)
 * 비수도권 AIDC는 2027.3.10부터 전력계통영향평가 면제 대상. 상한은 시행령안(2026.11.20 입법예고)에서 50MW — 확정 전.
 * 업계는 100MW 상향을 요구 중이라, 상한을 바꿔 가며 이 용량/입지가 면제되는지와 비수도권 후보 수를 본다. */
const DEFAULT_CAP = rules.exemptions.non_capital_small_aidc.draft_cap_mw // 시행령안 값(MW)

export default function AidcScenario({ mw, nonCapital }) {
  const [cap, setCap] = useState(DEFAULT_CAP)
  const en = useMapLang() === 'en'
  const round = Math.round(mw)

  const psiaTarget = mw >= 10 // 전력계통영향평가 대상(10MW+)
  const exemptEligible = nonCapital && mw <= cap // 이 시나리오상 면제 해당
  const overCap = nonCapital && mw > cap

  // 이 용량을 수용 가능한 비수도권 산단 후보 수(계통 여유 ≥ 필요MW) — 면제가 열리면 후보 풀
  const nonCapCandidates = useMemo(() => recommendSites(9999, { minMw: Math.max(1, Math.ceil(mw)), nonCapitalOnly: true }).length, [mw])

  let verdict
  if (!nonCapital) {
    verdict = en
      ? { tone: 'bad', head: 'Capital region — not exempt', body: 'Capital-region sites are not eligible for the special-act exemption, and the PSIA pass line is 75 rather than 70. Switching to a non-capital site opens the exemption track.' }
      : { tone: 'bad', head: '수도권 — 면제 비대상', body: '수도권은 특별법 면제 대상이 아니고 전력계통영향평가 통과선도 75점으로 비수도권보다 5점 높습니다.' }
  } else if (!psiaTarget) {
    verdict = en
      ? { tone: 'good', head: 'Below 10MW — not assessed', body: 'Not subject to the PSIA (≥10MW) at all — a stage before any exemption discussion.' }
      : { tone: 'good', head: '10MW 미만 — 평가 비대상', body: '전력계통영향평가 대상(10MW 이상) 자체가 아닙니다. 면제 논의 이전 단계.' }
  } else if (exemptEligible) {
    verdict = en
      ? { tone: 'good', head: 'Exemption possible (within assumed cap)', body: `Non-capital + ${round}MW ≤ assumed cap ${cap}MW → PSIA exemption track from Mar 2027. Review lead time and uncertainty drop sharply here.` }
      : { tone: 'good', head: '면제 가능 (가정 상한 이내)', body: `비수도권 + 계약전력 ${round}MW ≤ 가정 상한 ${cap}MW → 2027.3~ 전력계통영향평가 면제 트랙. 심의 리드타임·불확실성이 크게 줄어드는 구간.` }
  } else {
    verdict = en
      ? { tone: 'warn', head: 'Over cap — excluded (assumed)', body: `${round}MW > assumed cap ${cap}MW → keeps the non-capital pass line of 70 but is excluded from the exemption in this scenario. The cap must be set at ${round}MW or above to qualify.` }
      : { tone: 'warn', head: '상한 초과 — 면제 제외(가정)', body: `계약전력 ${round}MW > 가정 상한 ${cap}MW → 비수도권 통과선(70점)을 적용받되 면제에서는 제외되는 시나리오. 상한이 ${round}MW 이상이어야 면제 대상.` }
  }

  return (
    <div className="calc-card aidc-card">
      <div className="econ-head" style={{ marginTop: 0 }}>
        <span className="chart-title" style={{ margin: 0 }}>
          {en ? 'AIDC special-act exemption scenario' : 'AIDC 특별법 면제 시나리오'} — {round}MW · {nonCapital ? (en ? 'non-capital' : '비수도권') : (en ? 'capital' : '수도권')}
        </span>
        <span className="econ-flag">{en ? 'Draft decree · not final' : '시행령안 · 확정 전'}</span>
      </div>
      <p className="chart-note" style={{ marginTop: 2 }}>
        {en ? (
          <>Non-capital AIDCs are exempt from the <Term k="전력계통영향평가">PSIA</Term> from Mar 2027, but the <b>draft decree sets the cap at 50MW</b> (notice of 20 Nov 2026, comments until 30 Dec). Industry has asked for 100MW, so you can move the cap to see whether this project qualifies and how many non-capital candidates open up.</>
        ) : (
          <>비수도권 AIDC는 2027.3.10부터 <Term k="전력계통영향평가">전력계통영향평가</Term> 면제 대상입니다. <b>시행령안의 상한은 50MW</b>입니다(2026.11.20 입법예고, 12.30까지 의견수렴). 업계는 100MW를 요구하고 있어, 상한을 바꿔 가며 이 용량이 면제되는지와 비수도권 후보 수를 확인할 수 있습니다.</>
        )}
      </p>

      <div className="aidc-cap-row">
        <label className="lbl-cap" htmlFor="aidc-cap">{en ? 'Exemption cap to test' : '적용해 볼 면제 상한'} <b className="aidc-cap-val">{cap}MW</b></label>
        <input id="aidc-cap" className="aidc-slider" type="range" min="10" max="400" step="10" value={cap} onChange={(e) => setCap(Number(e.target.value))} />
        <div className="aidc-quick">
          {[50, 100, 200, 400].map((v) => (
            <button key={v} type="button" className={`chip ${cap === v ? 'on' : ''}`} onClick={() => setCap(v)}>
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className={`aidc-verdict tone-${verdict.tone}`}>
        <span className="aidc-verdict-head">{verdict.head}</span>
        <span className="aidc-verdict-body">{verdict.body}</span>
      </div>

      <div className="spec-grid" style={{ marginTop: 10 }}>
        <div className="spec-cell">
          <div className="k">{en ? 'PSIA' : '전력계통영향평가'}</div>
          <div className="v">{psiaTarget ? (en ? 'Applies (10MW+)' : '대상 (10MW+)') : (en ? 'N/A (<10MW)' : '비대상 (10MW 미만)')}</div>
        </div>
        <div className="spec-cell">
          <div className="k">{en ? 'Exempt in this scenario' : '이 시나리오 면제 여부'}</div>
          <div className="v">{exemptEligible ? (en ? 'Possible (Mar 2027–)' : '면제 가능 (2027.3~)') : overCap ? (en ? 'Over cap — excluded' : '상한 초과 — 제외') : (en ? 'Not non-capital — excluded' : '비수도권 아님 — 제외')}</div>
        </div>
        <div className="spec-cell">
          <div className="k">{en ? 'Non-capital sites for this capacity' : '이 용량 수용 비수도권 후보'}</div>
          <div className="v">
            {nonCapCandidates.toLocaleString()}{en ? '' : '곳'}
            <span className="muted" style={{ marginLeft: 6, fontSize: '0.85em' }}>{en ? `headroom ≥ ${round}MW · industrial parks` : `계통 여유 ≥ ${round}MW · 산단 기준`}</span>
          </div>
        </div>
        <div className="spec-cell">
          <div className="k">{en ? 'Expected effect if exempt' : '면제 시 기대 효과'}</div>
          <div className="v">{exemptEligible ? (en ? 'Review lead time·uncertainty ↓' : '심의 리드타임·불확실성↓') : (en ? 'N/A (current scenario)' : '해당 없음(현 시나리오)')}</div>
        </div>
      </div>

      <p className="chart-note">
        {en ? (
          <>⚠ The cap is <b>a draft-decree figure, not final</b>. For expansions and conversions the draft counts total contract power. Basis: AIDC special act (promulgated Jun 9 ’26 · effective Mar 10 ’27) · Distributed Energy Act PSIA.{' '}
          <Link to="/roadmap?view=policy">Decree progress (policy tracker) →</Link>{' '}
          <Link to={`/?min_mw=${Math.max(1, Math.ceil(mw))}&noncap=1`}>Non-capital candidate map →</Link></>
        ) : (
          <>⚠ 상한 50MW는 <b>시행령안 값으로 확정 전</b>입니다. 확장·전환은 총 계약전력 기준으로 봅니다. 근거: AIDC 특별법(’26.6.9 공포·’27.3.10 시행) · 분산에너지 활성화 특별법 전력계통영향평가.{' '}
          <Link to="/roadmap?view=policy">시행령 진행 상황 (제도 트래커) →</Link>{' '}
          <Link to={`/?min_mw=${Math.max(1, Math.ceil(mw))}&noncap=1`}>비수도권 후보 맵 →</Link></>
        )}
      </p>
    </div>
  )
}
