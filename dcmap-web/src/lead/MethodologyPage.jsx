import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import TopBar from '../TopBar.jsx'
import { DATA_DICTIONARY } from '../data/dataCoverage.js'
import AcquirerNav from './AcquirerNav.jsx'

const TITLE = 'Methodology — AI InfraMap Korea DC Site Intelligence'
const DESC =
  'How AI InfraMap scores Korean AI-datacenter sites: the PSIA score range (official tables of Notice No. 2026-284), the 5-axis site score, data sources & cadence, honesty policy, limitations and calibration roadmap. A due-diligence reference.'

/* 방법론 백서(EN, DD 자료) — 통과 전망 모델·5축 스코어·소스·정직성·한계. print→PDF 친화. */
const PSIA_FACTORS = [
  { f: 'Power self-sufficiency', w: '2–10', src: 'KEPCO 2025 statistics', why: 'Settled by province. Shown as a range where our traded-volume figure sits near a boundary.' },
  { f: 'Demand dispersion', w: '−15 to +15', src: 'KDI backwardness index, SGIS density, municipal finance', why: 'Settled by municipality once fiscal self-reliance is entered.' },
  { f: 'Usage density', w: '−5 or 0', src: 'KEPCO sales ÷ area by region block', why: 'On 2025 data only the capital block exceeds the threshold.' },
  { f: 'Proper voltage', w: '−15 or 0', src: 'Table 7', why: 'Settled by contract power and the voltage applied for.' },
  { f: 'Grid headroom and reinforcement', w: 'up to 45', src: 'KEPCO technical review', why: 'Unknown until KEPCO replies, so it stays a range of 20 to 45.' },
  { f: 'Applicant and council items', w: 'up to 55', src: 'Applicant documents, Electricity Policy Council', why: 'On-site energy, financial stability, tax, jobs, support projects, national policy and bonuses. Entered by the user or left open.' },
]
const AXES = [
  { a: 'Power (grid & intake)', w: '40', note: 'Grid headroom, substation reserve, voltage track, self-generation.' },
  { a: 'Land / site', w: '25', note: 'Zoning, land use, parcel, industrial-park incentives (vworld).' },
  { a: 'Risk (population & conflict)', w: '15', note: 'Population grid exposure within radius, development-conflict record.' },
  { a: 'Network', w: '10', note: 'Backbone distance, landing-edge proximity.' },
  { a: 'Climate (cooling)', w: '10', note: 'Annual temperature, free-cooling days, water.' },
]

export default function MethodologyPage() {
  useEffect(() => {
    document.title = TITLE
    const el = document.head.querySelector('meta[name="description"]')
    if (el) el.setAttribute('content', DESC)
  }, [])

  return (
    <>
      <TopBar />
      <main className="page method-page">
        <AcquirerNav>
          <button type="button" className="rlang-btn" onClick={() => window.print()}>Print / PDF</button>
        </AcquirerNav>

        <header className="method-head">
          <div className="eyebrow">METHODOLOGY · DUE-DILIGENCE REFERENCE</div>
          <h1>How AI InfraMap scores a Korean datacenter site</h1>
          <p className="global-lede">
            This document is the reference for how the platform turns public Korean data into a site verdict. It is
            written for evaluation (partnership, data licensing, acquisition). Two engines run: a <b>PSIA score
            range</b> (arithmetic on the official permit tables) and a <b>5-axis site score</b> (our own measure of
            overall fit). Neither is a government decision.
          </p>
        </header>

        <section className="method-sec">
          <h2>1 · PSIA score range</h2>
          <p className="global-sub">
            The Power System Impact Assessment is the binding gate for demand of 10MW or more. Its scoring tables took
            effect on 16 November 2026 (MCEE Notice No. 2026-284). We apply them item by item and report the lowest and
            highest attainable score against the pass line: 75 in the capital region, 70 elsewhere. Unknown items stay
            open rather than being filled in. <Link to="/psia">Open the calculator →</Link>
          </p>
          <div className="data-dict-wrap">
            <table className="data-dict">
              <thead><tr><th>Item</th><th>Points</th><th>Source</th><th>Rationale</th></tr></thead>
              <tbody>
                {PSIA_FACTORS.map((f) => (
                  <tr key={f.f}><td><b>{f.f}</b></td><td>{f.w}</td><td>{f.src}</td><td>{f.why}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="method-sec">
          <h2>2 · 5-axis site score</h2>
          <p className="global-sub">
            Beyond the permit gate, overall site fit is scored on five axes (max 100). Only axes with evidence are
            scored; others are shown as “data pending” with the coverage stated.
          </p>
          <div className="data-dict-wrap">
            <table className="data-dict">
              <thead><tr><th>Axis</th><th>Max</th><th>Inputs</th></tr></thead>
              <tbody>
                {AXES.map((a) => (
                  <tr key={a.a}><td><b>{a.a}</b></td><td>{a.w}</td><td>{a.note}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="method-sec">
          <h2>3 · Data sources &amp; cadence</h2>
          <div className="data-dict-wrap">
            <table className="data-dict">
              <thead><tr><th>Dataset</th><th>Source</th><th>Cadence</th><th>Coverage</th></tr></thead>
              <tbody>
                {DATA_DICTIONARY.map((d) => (
                  <tr key={d.name}><td><b>{d.name}</b></td><td>{d.source}</td><td>{d.cadence}</td><td>{d.coverage}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="method-sec">
          <h2>4 · Honesty policy</h2>
          <ul className="global-pain">
            <li><b>No fabricated values.</b> Axes without evidence are “data pending”; the composite reports coverage, never a guessed total.</li>
            <li><b>Sourced & dated.</b> Every figure carries a source and date; location precision is stated when low.</li>
            <li><b>Real coordinates.</b> Substations are matched to OSM coordinates — operating jurisdiction ≠ physical location, so text-guessing is avoided.</li>
            <li><b>Statute only when retrieved.</b> AI briefs cite law only when the primary text (law.go.kr) was fetched, with the source link.</li>
          </ul>
        </section>

        <section className="method-sec">
          <h2>5 · Limitations &amp; calibration roadmap</h2>
          <p className="global-sub">
            The score range follows the official tables, but the ministry’s detailed manual is still pending and few
            results exist under the new notice. The roadmap (see data-asset plan) hardens this:
          </p>
          <ol className="global-pipeline">
            <li><b>Back-test.</b> Compare score ranges with actual results as they are published under the new notice.</li>
            <li><b>Version the grid feed.</b> Monthly substation-reserve snapshots (P1) give a time series and a change feed.</li>
            <li><b>License the score.</b> Once checked against results, the range becomes a defensible, licensable signal.</li>
          </ol>
          <p className="global-fine">
            AI InfraMap aggregates public data (KEPCO, EPSIS, KOSIS, SGIS, vworld, KMA, law.go.kr, DART, OSM). This
            methodology reference describes formats and rationale; a real assessment is delivered per site.{' '}
            <Link to="/report-sample">See a sample report →</Link>
          </p>
        </section>
      </main>
    </>
  )
}
