import { useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import TopBar from '../TopBar.jsx'
import CopyButton from '../ui/CopyButton.jsx'
import { useMapLang } from '../i18n/mapLang.js'
import { sidoT, sigunguT, placeT } from '../i18n/places.js'
import { BACKWARDNESS, BACKWARDNESS_META } from '../data/regionBackwardness.js'
import { POWER_BALANCE_META } from '../data/powerBalance.js'
import { checkPowerTrack } from '../calc/trackCheck.js'
import { psiaOfficial, psiaVerdict, PSIA_RULE, TABLE, AUTO_FAIL, CAPITAL, properVoltages, blockedVoltages } from '../score/psiaOfficial.js'
import { PsiaRangeBar, PsiaItems, fmtRange } from '../score/PsiaRange.jsx'

/* 전력계통영향평가 점수 계산기 — 고시 제2026-284호 배점표. 입력은 전부 URL에 담겨 그대로 공유된다(서버 저장 없음).
 * 빈칸은 '모름'으로 보고 0점이나 만점으로 채우지 않는다. */
const SIDO_LIST = Object.keys(BACKWARDNESS)

const PSIA_TITLE = '전력계통영향평가 점수 계산기 — 고시 배점표 기준 | AI InfraMap'

const num = (v) => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v))
const bool = (v) => (v === '1' ? true : v === '0' ? false : null)

export default function PsiaPage() {
  const en = useMapLang() === 'en'
  const [q, setQ] = useSearchParams()
  const g = (k) => q.get(k) ?? ''
  const set = (k, v) =>
    setQ((prev) => {
      const n = new URLSearchParams(prev)
      if (v === '' || v == null) n.delete(k)
      else n.set(k, v)
      if (k === 'sido') { n.delete('sgg'); n.delete('dens'); n.delete('fis') } // 다른 지역 값이 남지 않게
      if (k === 'sgg') { n.delete('dens'); n.delete('fis') }
      return n
    }, { replace: true })

  useEffect(() => {
    document.title = en ? 'PSIA score calculator — official scoring tables | AI InfraMap' : PSIA_TITLE
  }, [en])

  const sido = SIDO_LIST.includes(g('sido')) ? g('sido') : '전남'
  const sgg = g('sgg')
  const mw = Math.max(0, num(g('mw')) ?? 100)
  const isDC = g('use') !== 'other'
  const demandZone = g('zone') === '1'
  const capital = CAPITAL.has(sido)

  const input = useMemo(() => ({
    sido, sigungu: sgg || null, mw, isDC, demandZone,
    voltage: num(q.get('v')), density: num(q.get('dens')), fiscal: num(q.get('fis')),
    load: q.get('load') || null, overload: q.get('over') || null, reinforce: q.get('rein') || null,
    selfGenPct: num(q.get('sg')), selfGenRenewable: q.get('sgr') !== '0', xems: bool(q.get('xems')), essPct: num(q.get('ess')),
    capitalOk: bool(q.get('cap')), creditOk: bool(q.get('cr')),
    taxPt: num(q.get('tax')), valuePt: num(q.get('val')), jobPt: num(q.get('job')),
    supportPt: num(q.get('sup')), residentPt: num(q.get('res')), localPt: num(q.get('loc')), nationalPt: num(q.get('nat')) == null ? null : Math.min(10, Math.max(0, num(q.get('nat')))),
    landOffer: bool(q.get('land')), specialLaw: bool(q.get('sp')),
  }), [q, sido, sgg, mw, isDC, demandZone])

  const r = useMemo(() => psiaOfficial(input), [input])
  const v = psiaVerdict(r)
  const track = useMemo(() => checkPowerTrack(mw, { nonCapital: !capital }), [mw, capital])
  // 남은 여지가 큰 항목 — 무엇을 확인해야 결과가 갈리는지
  const levers = useMemo(() => [...r.items].filter((x) => x.max > x.min).sort((a, b) => (b.max - b.min) - (a.max - a.min)).slice(0, 4), [r])
  // 같은 조건을 다른 시도에 놓았을 때 — 시군구 값은 지역마다 달라 시도 범위로 비교
  const rows = useMemo(() => SIDO_LIST.map((s) => {
    const x = psiaOfficial({ ...input, sido: s, sigungu: null, density: null, fiscal: null })
    return { s, loc: x.location, pass: x.pass, max: x.max, room: Math.round((x.max - x.pass) * 10) / 10 }
  }).sort((a, b) => b.room - a.room), [input])

  const wide = typeof window === 'undefined' || !window.matchMedia || window.matchMedia('(min-width: 901px)').matches
  const sggs = Object.keys(BACKWARDNESS[sido]).filter((k) => k !== '_')
  const hasMetro = BACKWARDNESS[sido]._ != null
  // 지도에서 넘어온 자치구 이름도 선택지에 보이게
  const sggOptions = sgg && !sggs.includes(sgg) ? [sgg, ...sggs] : sggs
  const unknown = en ? 'Not known yet' : '아직 모름'

  // 선택·숫자 필드는 컴포넌트가 아니라 함수로 렌더 — 재렌더마다 입력 포커스를 잃지 않게
  const sel = (k, label, opts, hint) => (
    <label key={k}>
      <span className="lbl-cap">{label}</span>
      <select value={g(k)} onChange={(e) => set(k, e.target.value)}>
        <option value="">{unknown}</option>
        {opts.map(([val, txt]) => <option key={val} value={val}>{txt}</option>)}
      </select>
      {hint && <span className="psia-hint">{hint}</span>}
    </label>
  )
  const inp = (k, label, ph, hint, props = {}) => (
    <label key={k}>
      <span className="lbl-cap">{label}</span>
      <input type="number" inputMode="decimal" min="0" step="any" value={g(k)} placeholder={ph ?? unknown} onChange={(e) => set(k, e.target.value)} {...props} />
      {hint && <span className="psia-hint">{hint}</span>}
    </label>
  )
  const yn = [['1', en ? 'Yes' : '예'], ['0', en ? 'No' : '아니오']]
  const tbl = (t) => t.map((x) => [x.key, `${en ? x.labelEn : x.label} (${x.pt})`])
  const okV = properVoltages(mw)
  const noV = blockedVoltages(mw)

  return (
    <>
      <TopBar />
      <main className="page psia-page">
        <h1>{en ? 'PSIA score calculator' : '전력계통영향평가 점수 계산기'}</h1>
        <p className="sub">
          {en
            ? <>Scores a site with the official tables in force since 16 November 2026 ({PSIA_RULE.noEn}). A datacenter passes at 75 points in the capital region and 70 elsewhere. Leave a field blank if you don’t know it: the result stays a range instead of guessing.</>
            : <>2026년 11월 16일 시행된 고시({PSIA_RULE.no})의 배점표로 부지 점수를 계산합니다. 데이터센터 통과선은 수도권 75점, 비수도권 70점입니다. 모르는 칸은 비워 두세요. 임의로 채우지 않고 범위로 보여줍니다.</>}
        </p>

        <div className="psia-layout">
          <div className="psia-form">
            <section className="calc-card" style={{ marginTop: 0 }}>
              <div className="chart-title">{en ? 'Site and capacity' : '부지와 용량'}</div>
              <div className="calc-grid">
                <label>
                  <span className="lbl-cap">{en ? 'Province' : '시도'}</span>
                  <select value={sido} onChange={(e) => set('sido', e.target.value)}>
                    {SIDO_LIST.map((s) => <option key={s} value={s}>{sidoT(s, en)}</option>)}
                  </select>
                </label>
                <label>
                  <span className="lbl-cap">{en ? 'City / county' : '시군구'}</span>
                  <select value={sgg} onChange={(e) => set('sgg', e.target.value)}>
                    <option value="">{hasMetro ? (en ? 'Metropolitan district' : '자치구 (광역시 값 적용)') : unknown}</option>
                    {sggOptions.map((x) => <option key={x} value={x}>{sigunguT(x, en)}</option>)}
                  </select>
                </label>
                {inp('mw', en ? 'Contract power (MW)' : '계약전력 (MW)', '100')}
                <label>
                  <span className="lbl-cap">{en ? 'Voltage applied for' : '신청 전압'}</span>
                  <select value={g('v')} onChange={(e) => set('v', e.target.value)}>
                    <option value="">{en ? `Proper voltage (${okV.join('/')}kV)` : `적정전압 (${okV.join('·')}kV)`}</option>
                    {[22.9, 154, 345].map((x) => (
                      <option key={x} value={x} disabled={noV.includes(x)}>
                        {x}kV{noV.includes(x) ? (en ? ' — not allowed' : ' — 신청 불가') : okV.includes(x) ? '' : ' (−15)'}
                      </option>
                    ))}
                  </select>
                </label>
                {inp('dens', en ? 'Population density (people/km²)' : '인구밀도 (명/㎢)', null, en ? 'Of the city or county.' : '기초지자체 기준')}
                {inp('fis', en ? 'Fiscal self-reliance (%)' : '재정자립도 (%)', null, en ? 'From the Ministry of the Interior’s local-finance portal.' : '행안부 지방재정통합공개시스템 최신 연간값')}
              </div>
              <label className="psia-check"><input type="checkbox" checked={!isDC} onChange={(e) => set('use', e.target.checked ? 'other' : '')} />{en ? 'Not a datacenter (pass line 70 everywhere)' : '데이터센터가 아닌 업종 (통과선 전국 70점)'}</label>
              <label className="psia-check"><input type="checkbox" checked={demandZone} onChange={(e) => set('zone', e.target.checked ? '1' : '')} />{en ? 'Demand-attracting distributed-energy zone (technical part only, pass line 28)' : '수요유치형 분산에너지특화지역 (기술평가만, 통과선 28점)'}</label>
            </section>

            <section className="calc-card" style={{ marginTop: 0 }}>
              <div className="chart-title">{en ? 'KEPCO technical review (45 points)' : '한전 기술검토 (45점)'}</div>
              <p className="chart-note">{en ? 'These come from KEPCO’s reply, due within 90 days of the request.' : '한전에 기술검토를 신청하면 90일 이내에 받는 회신 값입니다.'}</p>
              <div className="calc-grid">
                {sel('load', en ? 'Highest loading in a contingency' : '상정고장 시 최대 부하율', tbl(TABLE.load))}
                {sel('over', en ? 'Overload increase' : '과부하 증가 수준', tbl(TABLE.overload))}
                {sel('rein', en ? 'Reinforcement needed' : '필요한 설비 보강', tbl(TABLE.reinforce))}
              </div>
            </section>

            <section className="calc-card" style={{ marginTop: 0 }}>
              <div className="chart-title">{en ? 'On-site energy (10 points)' : '자가 에너지 설비 (10점)'}</div>
              <div className="calc-grid">
                {inp('sg', en ? 'On-site generation (% of contract power)' : '자가발전 비율 (계약전력 대비 %)')}
                <label>
                  <span className="lbl-cap">{en ? 'Generation type' : '자가발전 종류'}</span>
                  <select value={g('sgr') || '1'} onChange={(e) => set('sgr', e.target.value === '1' ? '' : '0')}>
                    <option value="1">{en ? 'Renewable (up to 6)' : '재생에너지 (최대 6점)'}</option>
                    <option value="0">{en ? 'Other (up to 2)' : '그 외 (최대 2점)'}</option>
                  </select>
                </label>
                {sel('xems', en ? 'Specific xEMS plan' : 'xEMS 구체적 설치계획', yn)}
                {inp('ess', en ? 'ESS (% of contract power)' : 'ESS 용량 (계약전력 대비 %)')}
              </div>
            </section>

            {!demandZone && (
              <section className="calc-card" style={{ marginTop: 0 }}>
                <div className="chart-title">{en ? 'Business and region' : '사업·지역 항목'}</div>
                <div className="calc-grid">
                  {sel('cap', en ? 'Equity ≥30%, or project spend ≥70% of peers' : '자기자본 30% 이상 또는 동종업계 대비 사업비 70% 이상', yn)}
                  {sel('cr', en ? 'Credit rating BBB or better' : '신용등급 BBB 이상', yn)}
                  {sel('tax', en ? 'Local tax vs municipal revenue (20-yr avg)' : '지방세 기여 (20년 평균, 기초지자체 세수 대비)', [['5', en ? '0.1% or more (5)' : '0.1% 이상 (5)'], ['2', '0.03–0.1% (2)'], ['0', en ? 'Under 0.03% (0)' : '0.03% 미만 (0)']])}
                  {sel('val', en ? 'Value added induced' : '부가가치 유발', [['2.5', en ? '₩200bn or more (2.5)' : '2,000억 원 이상 (2.5)'], ['1.5', en ? '₩100–200bn (1.5)' : '1,000억~2,000억 원 (1.5)'], ['0', en ? 'Under ₩100bn (0)' : '1,000억 원 미만 (0)']])}
                  {sel('job', en ? 'Jobs induced' : '고용 유발', [['2.5', en ? '2,000 or more (2.5)' : '2,000명 이상 (2.5)'], ['1.5', en ? '1,000–2,000 (1.5)' : '1,000~2,000명 (1.5)'], ['0', en ? 'Under 1,000 (0)' : '1,000명 미만 (0)']])}
                  {!capital && sel('sup', en ? 'Regional support project (non-capital)' : '해당지역 지원사업 (비수도권)', [['6', en ? '₩5bn or more (6)' : '50억 원 이상 (6)'], ['3', en ? '₩3–5bn (3)' : '30억~50억 원 (3)'], ['0', en ? 'Under ₩3bn (0)' : '30억 원 미만 (0)']])}
                  {sel('res', en ? 'Resident acceptance' : '지역주민 수용성', [['2', en ? 'Active dialogue and few complaints (2)' : '소통 활발·민원 적음 모두 충족 (2)'], ['1', en ? 'One of the two (1)' : '하나만 충족 (1)'], ['0', en ? 'Neither (0)' : '모두 불충족 (0)']])}
                  {sel('loc', en ? 'Municipality’s commitment' : '기초지자체 적극성', [['2', en ? 'Committed, and hosts 345kV+ grid works (2)' : '추진 의사 적극·345kV 변전소 등 경과지 모두 충족 (2)'], ['1', en ? 'One of the two (1)' : '하나만 충족 (1)'], ['0', en ? 'Neither (0)' : '모두 불충족 (0)']])}
                  {inp('nat', en ? 'National-policy contribution (0–10)' : '국가 정책기여도 (0~10)', null, en ? 'Set by the Electricity Policy Council.' : '전력정책심의회가 정하는 점수', { max: 10 })}
                  {!capital && sel('land', en ? 'Land offered for planned grid works, agreed with the TSO' : '송변전 부지 제공 (송전사업자 협의 완료)', yn)}
                  {sel('sp', en ? 'Special-act support project' : '특별법 지원사업 대상', yn)}
                </div>
              </section>
            )}
          </div>

          <div className="psia-result">
            <div className="psia-card">
              <div className="psia-head">
                <span className="psia-title">{placeT(sido, sgg || null, en)} · {mw}MW</span>
                <span className={`psia-verdict tone-${v.tone}`}>{en ? v.labelEn : v.label}</span>
              </div>
              {r.status === 'na' ? (
                <p className="psia-na">{en ? 'Projects under 10MW are not assessed.' : '10MW 미만은 평가 대상이 아닙니다.'}</p>
              ) : (
                <>
                  <PsiaRangeBar r={r} en={en} />
                  <p className="psia-need">
                    {demandZone
                      ? (en ? <>Only the technical part is scored in this zone.</> : <>이 구역은 기술적 평가만 받습니다.</>)
                      : r.techNeeded <= 0
                        ? (en ? <>A perfect non-technical score alone would clear the pass line, as long as none of the automatic-fail conditions apply.</> : <>비기술 항목이 모두 만점이면 그것만으로 통과선을 넘습니다. 아래 자동 미통과 조건에는 걸리지 않아야 합니다.</>)
                      : en
                        ? <>Even with a perfect non-technical score, the technical part needs at least <b>{r.techNeeded}</b> of 55.</>
                        : <>비기술 항목이 모두 만점이어도 기술평가에서 최소 <b>{r.techNeeded}점</b>(55점 만점)이 필요합니다.</>}
                  </p>
                  {levers.length > 0 && (
                    <p className="psia-need">
                      {en ? 'What still moves the result most: ' : '결과를 가장 크게 바꿀 미정 항목: '}
                      {levers.map((x) => `${en ? x.labelEn : x.label} (${Math.round((x.max - x.min) * 10) / 10}${en ? '' : '점'})`).join(', ')}
                    </p>
                  )}
                  {isDC && track.exemption && (
                    <p className="psia-need">
                      {en
                        ? <>Under the draft decree (20 Nov 2026), a non-capital AI datacenter of up to {track.exemption.capMw}MW would be exempt from 10 March 2027. The decree is not final.</>
                        : <>AIDC 특별법 시행령안(2026.11.20 입법예고)대로 확정되면, 비수도권 {track.exemption.capMw}MW 이하 AI 데이터센터는 2027년 3월 10일부터 면제됩니다. 아직 확정 전입니다.</>}
                    </p>
                  )}
                  <details className="psia-detail" open={wide}>
                    <summary>{en ? 'Points by item' : '항목별 점수'}</summary>
                    <PsiaItems r={r} en={en} />
                  </details>
                </>
              )}
              <CopyButton className="btn psia-open" getText={() => window.location.href} label={en ? 'Copy link to this result' : '이 결과 링크 복사'} copiedLabel={en ? 'Copied' : '복사됨'} />
            </div>
          </div>
        </div>

        <section className="calc-card">
          <div className="chart-title">{en ? 'Conditions that fail regardless of score' : '점수와 무관하게 미통과가 되는 조건'}</div>
          <p className="chart-note">{en ? 'Articles 6(4) and 8. Only KEPCO’s technical review can confirm these.' : '고시 제6조 제4항·제8조. 한전 기술검토로만 확인됩니다.'}</p>
          <ul className="psia-fail">{AUTO_FAIL.map((x) => <li key={x.ko}>{en ? x.en : x.ko}</li>)}</ul>
        </section>

        {!demandZone && (
          <section className="calc-card">
            <div className="chart-title">{en ? `The same ${mw}MW project in each province` : `같은 조건의 ${mw}MW를 다른 시도에 놓으면`}</div>
            <p className="chart-note">
              {en
                ? 'Location points are power self-sufficiency, demand dispersion and usage density combined. They vary inside a province by city and county, so ranges are shown. Room is the highest possible score minus the pass line.'
                : '입지 점수는 전력 자립도, 전력 분산효과, 전력 이용밀도를 더한 값입니다. 같은 시도 안에서도 시군구마다 달라 범위로 표시합니다. 여지는 가능한 최고점에서 통과선을 뺀 값입니다.'}
            </p>
            <div className="psia-scroll">
              <table className="psia-table">
                <thead><tr><th>{en ? 'Province' : '시도'}</th><th className="num">{en ? 'Location points' : '입지 점수'}</th><th className="num">{en ? 'Pass line' : '통과선'}</th><th className="num">{en ? 'Highest possible' : '가능 최고점'}</th><th className="num">{en ? 'Room' : '여지'}</th></tr></thead>
                <tbody>
                  {rows.map((x) => (
                    <tr key={x.s} className={x.s === sido ? 'on' : ''}>
                      <td>{sidoT(x.s, en)}</td>
                      <td className="num">{fmtRange(x.loc.min, x.loc.max)}</td>
                      <td className="num">{x.pass}</td>
                      <td className="num">{x.max}</td>
                      <td className="num">{x.room}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section className="calc-card">
          <div className="chart-title">{en ? 'Procedure and deadlines' : '절차와 기한'}</div>
          <div className="psia-scroll">
            <table className="psia-table">
              <tbody>
                {(en ? [
                  ['KEPCO technical review', 'Fee within 20 days of applying; reply within 90 days. Valid for one year.'],
                  ['Submit the assessment report', 'At least three months before applying for the project’s permits.'],
                  ['Expert-body review', 'The ministry forwards it within 7 days; the review takes up to 40 days.'],
                  ['Result notice', 'Valid for one year, extendable once by a year if requested two months before expiry. It cannot be transferred.'],
                  ['Notices issued before 16 Nov 2026', 'Their one-year term is counted from 16 November 2026.'],
                ] : [
                  ['한전 기술검토', '신청 후 20일 이내 비용 납부, 90일 이내 회신. 유효기간 1년'],
                  ['평가서 제출', '사업 승인 등 인허가를 신청하기 3개월 전까지'],
                  ['전문기관 검토', '장관이 7일 이내 의뢰, 전문기관이 40일 이내 검토'],
                  ['결과 통보서', '유효기간 1년. 만료 2개월 전 신청하면 1년씩 한 번 연장. 양도 불가'],
                  ['시행 전에 받은 통보서·기술검토', '유효기간을 2026년 11월 16일부터 다시 셈'],
                ]).map(([a, b]) => <tr key={a}><td><b>{a}</b></td><td>{b}</td></tr>)}
              </tbody>
            </table>
          </div>
        </section>

        <section className="calc-card">
          <div className="chart-title">{en ? 'Sources and limits' : '근거와 한계'}</div>
          <ul className="psia-fail">
            <li>{en ? 'Scoring: ' : '배점: '}<a href={PSIA_RULE.url} target="_blank" rel="noreferrer">{en ? `${PSIA_RULE.nameEn} (${PSIA_RULE.noEn})` : `「${PSIA_RULE.name}」 (${PSIA_RULE.no})`}</a>{en ? ', Tables 1–16' : ' 별표 1~16'}</li>
            <li>{en ? 'Regional backwardness: ' : '지역낙후도: '}<a href={BACKWARDNESS_META.url} target="_blank" rel="noreferrer">{en ? 'KDI PIMAC index update, 24 Sep 2025' : BACKWARDNESS_META.source}</a>{en ? '. Metropolitan districts use the city-wide value.' : '. 자치구는 개별 지수가 없어 광역시 값을 적용합니다.'}</li>
            <li>{en ? 'Self-sufficiency and usage density: KEPCO 2025 statistics. We hold traded volume, while the notice uses generation, so provinces near a boundary are shown as a range.' : `전력 자립도·이용밀도: ${POWER_BALANCE_META.source}. 고시는 발전량을 쓰는데 우리가 가진 값은 전력거래량이라, 구간 경계에 있는 시도는 범위로 표시합니다.`}</li>
            <li>{en ? 'The room labels (favorable, needs work) are our own reading of the arithmetic, not an official grade. The ministry decides the outcome, and its detailed manual is still to come.' : '유리·보완 필요 같은 표시는 여지 점수를 저희가 구분한 것으로 공식 등급이 아닙니다. 판정은 기후에너지환경부가 하며, 세부 매뉴얼은 아직 나오지 않았습니다.'}</li>
          </ul>
          <p className="chart-note">
            <Link to="/roadmap?view=policy">{en ? 'Policy tracker →' : '제도 트래커 →'}</Link>{' · '}
            <Link to="/calc">{en ? 'GPU to MW calculator →' : 'GPU로 필요한 MW 계산하기 →'}</Link>{' · '}
            <Link to="/">{en ? 'Pick a site on the map →' : '지도에서 부지 고르기 →'}</Link>
          </p>
        </section>
      </main>
    </>
  )
}
