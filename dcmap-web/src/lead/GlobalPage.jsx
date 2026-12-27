import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import TopBar from '../TopBar.jsx'
import { FACILITIES, isCoarseGeocode } from '../data/facilities.js'
import { GRID_HEADROOM, GRID_HEADROOM_META } from '../data/gridHeadroom.js'
import { INSIGHTS } from '../content/insights_meta.js'
import { SNAPSHOT_COUNT, LATEST_SNAPSHOT } from '../data/headroomSnapshots.js'
import { COVERAGE, DATA_DICTIONARY, PIPELINE } from '../data/dataCoverage.js'
import { CONTACT_EMAIL } from '../data/leadApi.js'
import AcquirerNav from './AcquirerNav.jsx'

const PRECISE = FACILITIES.filter((f) => !isCoarseGeocode(f.geocode_level)).length
const TITLE = 'AI InfraMap — Korea AI Datacenter Site Intelligence (for partners & investors)'
const DESC =
  'The Korea AI-datacenter siting market is opaque from the outside. AI InfraMap turns Korean public grid, permitting and facility data into instant site feasibility — grid-impact pass outlook, substation headroom, 22.9/154/345kV track, permitting lead time. Partnership, data licensing and strategic conversations.'

/* 글로벌 파트너/인수자용 EN 원페이저 — 영문 버전의 첫 표면(seed). 정직성: 수치는 공개 데이터 기반, 앱과 동일 소스.
 * 데이터 자산화(자동 갱신 파이프라인) 스토리를 'Why this is an asset' 섹션에 포함. */
const MOATS = [
  {
    n: '01',
    h: 'Official-rubric permit scoring',
    p: 'Korea’s Power System Impact Assessment (PSIA) got its statutory scoring tables in November 2026. We compute a site’s attainable score range against the pass line (75 in the capital region, 70 elsewhere) and show which items only KEPCO or the applicant can settle.',
  },
  {
    n: '02',
    h: 'Curated grid + facility dataset',
    p: `${FACILITIES.length} datacenters (operating, under construction, planned), ${PRECISE} of them placed at their exact address, plus 154kV+ substation reserve (live KEPCO ON readings), regional grid headroom, and transaction/conflict records — the layers a foreign entrant cannot assemble from Korean-only sources.`,
  },
  {
    n: '03',
    h: 'Analyst-grade insight library',
    p: `${INSIGHTS.length}+ deeply sourced briefs cross-referencing CBRE, PwC, R.square and primary Korean filings — the SEO/brand surface that ranks for Korea DC power & siting queries and turns into inbound.`,
  },
  {
    n: '04',
    h: 'Honesty as a trust asset',
    p: 'Nothing is fabricated. Axes without evidence are shown as “data pending”, every figure carries a source and date, and location precision is stated when low. That discipline is what makes the output defensible in an underwriting context.',
  },
]

export default function GlobalPage() {
  useEffect(() => {
    document.title = TITLE
    const el = document.head.querySelector('meta[name="description"]')
    if (el) el.setAttribute('content', DESC)
  }, [])

  const headroomGw = (
    Object.values(GRID_HEADROOM).reduce((s, v) => s + (typeof v === 'number' ? v : v?.mw || 0), 0) / 1000
  ).toFixed(1)

  return (
    <>
      <TopBar />
      <main className="page global-page">
        <AcquirerNav />

        <header className="global-hero">
          <div className="eyebrow">FOR PARTNERS · INVESTORS · ACQUIRERS</div>
          <h1>
            Korea’s AI-datacenter market is <em>invisible from the outside.</em> We make it legible.
          </h1>
          <p className="global-lede">
            Hyperscalers and global capital are entering Korea — one of APAC’s hottest AI-DC markets — yet the siting
            layer is opaque: Korean-language public data, a brand-new grid-impact regime, and jurisdiction ≠ location
            confusion. <b>AI InfraMap</b> turns that public data into instant site feasibility: grid-impact pass
            outlook, substation headroom, 22.9/154/345kV track, and permitting lead time — for any point on the map.
          </p>
          <div className="global-stats">
            <div className="gstat"><b>1.9%</b><span>Capital-region PSIA final approval rate — the barrier global entrants can’t see</span></div>
            <div className="gstat"><b>{FACILITIES.length}</b><span>DC facilities, {PRECISE} at exact addresses</span></div>
            <div className="gstat"><b>{headroomGw}<small>GW</small></b><span>National grid headroom mapped (KEPCO {GRID_HEADROOM_META.year})</span></div>
            <div className="gstat"><b>{INSIGHTS.length}+</b><span>Sourced research briefs</span></div>
          </div>
        </header>

        <section className="global-sec">
          <div className="eyebrow">WHY NOW</div>
          <h2>Regulation is manufacturing the demand</h2>
          <p className="global-sub">
            This is not a market waiting for a catalyst — the catalyst already fired. Korea has written grid scarcity
            into law, and every large AI datacenter now has to be sited around it.
          </p>
          <ul className="global-pain">
            <li><b>Grid-impact assessment, from pilot toward permanent.</b> Since the 2026 pilot, any load of 10MW or more must clear a Power System Impact Assessment — turning “where to build” from a land-price question into a grid question, on every project.</li>
            <li><b>AI-DC Special Act, effective 2027-03-10.</b> It opens an assessment-exemption track for non-capital new-builds and expansions (exemption cap pending a presidential decree) — steering a wave of siting decisions toward exactly the data we map.</li>
            <li><b>No capital commits without a grid read first.</b> With a ~1.9% capital-region approval rate, nobody breaks ground on a guess. That makes site feasibility a recurring, structural need — not a one-off screen.</li>
          </ul>
        </section>

        <section className="global-sec">
          <div className="eyebrow">WHY KOREA IS OPAQUE FROM OUTSIDE</div>
          <h2>The exact pain a global entrant has</h2>
          <ul className="global-pain">
            <li><b>Korean-only public data.</b> Grid (KEPCO), power exchange (EPSIS), cadastral (vworld), law (law.go.kr) — none consolidated, none in English.</li>
            <li><b>A brand-new regime.</b> The Power System Impact Assessment (2026 pilot) rejects most capital-region demand — but the rules, thresholds and outcomes are hard to read from abroad.</li>
            <li><b>Jurisdiction ≠ location.</b> A substation’s operating office is not where it sits; text-guessing coordinates is wrong. We match to real OSM coordinates.</li>
          </ul>
          <p className="global-note">
            The domestic players already see Korea. The marginal value of this intelligence is highest for those
            entering from outside — which is why global willingness to partner is structurally higher.
          </p>
        </section>

        <section className="global-sec">
          <div className="eyebrow">THE ASSET</div>
          <h2>Four moats — none of them the public data itself</h2>
          <div className="moat-grid">
            {MOATS.map((m) => (
              <article key={m.n} className="moat-card">
                <span className="moat-n">{m.n}</span>
                <h3>{m.h}</h3>
                <p>{m.p}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="global-sec">
          <div className="eyebrow">WHY THIS IS AN ASSET, NOT A SCREEN</div>
          <h2>An automated Korea DC data pipeline</h2>
          <p className="global-sub">
            What a data-vendor acquires is a self-updating dataset + refresh pipeline (and, ideally, revenue) — not a
            UI. Our roadmap hardens exactly that:
          </p>
          <ol className="global-pipeline">
            <li>
              <b>Live grid ingestion.</b> KEPCO ON substation reserve + PSIA outcomes on a scheduled refresh, versioned — so the dataset is current without manual curation.
              {LATEST_SNAPSHOT && (
                <span className="pipe-status"> · in progress: {SNAPSHOT_COUNT} monthly snapshot{SNAPSHOT_COUNT > 1 ? 's' : ''}, latest {LATEST_SNAPSHOT.month}</span>
              )}
            </li>
            <li><b>Calibrated pass model.</b> The grid-impact outlook is back-tested against real assessment results and reported with accuracy — turning a heuristic into a defensible, licensable score.</li>
            <li><b>Change feed.</b> New applications, supply pipeline and approvals as a diff stream — the recurring signal a platform or fund subscribes to.</li>
            <li><b>English + API layer.</b> Bilingual surface and a data/score API so the asset plugs into an acquirer’s existing product.</li>
          </ol>
        </section>

        <section className="global-sec">
          <div className="eyebrow">DATA ROOM</div>
          <h2>Coverage &amp; freshness — what you’d actually acquire</h2>
          <p className="global-sub">
            All figures computed from the live dataset. Nothing estimated. Pipeline freshness reflects the P1
            snapshot mechanism (expanding).
          </p>
          <div className="coverage-grid">
            {COVERAGE.map((c) => (
              <div key={c.k} className="cov-cell">
                <b>{c.v}{c.unit && <small>{c.unit}</small>}</b>
                <span className="cov-en">{c.en}</span>
                <span className="cov-src">{c.src}</span>
              </div>
            ))}
          </div>

          <div className="pipe-freshness">
            <span className="pf-dot" aria-hidden />
            Pipeline P1 · substation-reserve snapshots: <b>{PIPELINE.snapshotMonths}</b> month
            {PIPELINE.snapshotMonths > 1 ? 's' : ''}
            {PIPELINE.latestMonth && <> · latest <b>{PIPELINE.latestMonth}</b></>} · targets defined{' '}
            <b>{PIPELINE.targetsDefined}</b> · captured <b>{PIPELINE.captured}</b>
          </div>

          <h3 className="data-dict-h">Data dictionary</h3>
          <div className="data-dict-wrap">
            <table className="data-dict">
              <thead>
                <tr><th>Dataset</th><th>Source</th><th>Cadence</th><th>Coverage</th></tr>
              </thead>
              <tbody>
                {DATA_DICTIONARY.map((d) => (
                  <tr key={d.name}>
                    <td><b>{d.name}</b></td><td>{d.source}</td><td>{d.cadence}</td><td>{d.coverage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="global-sec">
          <div className="eyebrow">METHODOLOGY &amp; HONESTY</div>
          <h2>How the permit score works — and where it stops</h2>
          <p className="global-sub">
            The PSIA range is arithmetic on the official tables (MCEE Notice No. 2026-284). Items fixed by public data are
            settled; items that need KEPCO’s technical review, applicant documents or council judgment stay as a range.
            It is <b>not</b> an official decision.
          </p>
          <ul className="global-pain">
            <li><b>Axes without evidence are shown as “data pending”</b> — never back-filled with a plausible number.</li>
            <li><b>Every figure carries a source and date;</b> location precision is stated when low (we match substations to real OSM coordinates, not text guesses).</li>
            <li><b>AI briefs cite statute only</b> when the primary text (law.go.kr) was retrieved. That discipline is what makes outputs defensible in underwriting.</li>
          </ul>
          <p className="global-sub" style={{ marginTop: 12 }}>
            Full methodology reference (scorecard, weights, sources, limitations): <Link to="/methodology">read the methodology →</Link>
          </p>
        </section>

        <section className="global-sec">
          <div className="eyebrow">BUSINESS MODEL</div>
          <h2>Free map on top, paid decisions underneath</h2>
          <p className="global-sub">
            The public map, site scoring, GPU calculator and AI briefs are free — they rank for Korea DC-siting queries
            and pull qualified operators, advisors and funds in at the top of the funnel. Revenue sits one click deeper,
            where a decision has to be defensible.
          </p>
          <ol className="global-pipeline">
            <li><b>Free hook.</b> Map, 5-axis site score, GPU→MW calculator and AI briefs — no sign-up. The inbound and SEO surface.</li>
            <li><b>Precision reports.</b> Per-site grid-pass verdict and candidate-ranking reports — a precision read in place of analyst-weeks — plus consulting on top.</li>
            <li><b>Data licensing &amp; API.</b> The aggregated dataset, pass scores and grid layers licensed to platforms, advisors and operators — white-label or embedded.</li>
          </ol>
          <p className="global-sub" style={{ marginTop: 12 }}>
            The tiers are laid out on the <Link to="/pricing">pricing page →</Link>
          </p>
        </section>

        <section className="global-sec">
          <div className="eyebrow">WHO THIS IS FOR</div>
          <h2>Where this plugs in</h2>
          <div className="fit-grid">
            <div className="fit-card"><b>DC intelligence platforms</b><span>Fill the Korea coverage gap in a global supply/pipeline product.</span></div>
            <div className="fit-card"><b>Real-estate advisory</b><span>A proprietary Korea grid/permitting layer to differentiate DC advisory.</span></div>
            <div className="fit-card"><b>Operators &amp; REITs</b><span>Site-pipeline and headroom intelligence for entry and expansion.</span></div>
            <div className="fit-card"><b>Infrastructure funds</b><span>Deal-sourcing and diligence on grid-constrained, pre-leased assets.</span></div>
          </div>
        </section>

        <section className="global-cta">
          <h2>Talk to us</h2>
          <p>Data licensing / API, white-label, partnership, or strategic conversations — Korea AI-DC site intelligence.</p>
          <div className="global-cta-row">
            <Link className="btn primary" to="/pricing?type=%EB%A7%A4%EA%B0%81%C2%B7%ED%88%AC%EC%9E%90%20%EB%AC%B8%EC%9D%98">Partnership &amp; data inquiry</Link>
            <a className="btn" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            <Link className="btn" to="/report-sample">Sample site report</Link>
          </div>
          <p className="global-fine">
            AI InfraMap aggregates public data (KEPCO, EPSIS, KOSIS, SGIS, vworld, KMA, law.go.kr, DART, OSM). Figures
            are illustrative of methodology; a real assessment is delivered per site.
          </p>
        </section>
      </main>
    </>
  )
}
