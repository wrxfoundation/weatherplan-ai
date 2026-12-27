import { useEffect, useMemo, useState } from 'react'
import { useMapLang } from '../i18n/mapLang.js'
import { substationT } from '../i18n/places.js'
import { SUBSTATION_POINTS } from '../data/substationPoints.js'
import { loadLatestSnapshot } from '../data/headroomSnapshotIndex.js'
import { entriesOf } from '../data/headroomLogic.js'
import { substationsWithin, attachHeadroom, countNames, radiusSummary, substBase } from '../data/radiusSubstations.js'

const NAME_COUNT = countNames(SUBSTATION_POINTS)

/* 반경 내 변전소(1·3·5·10km) — 위치는 OSM, 여유는 한전ON(라이브 우선, 없으면 월별 저장본).
 * live: transHeadroomFor 응답 · onRows: 지도에 표시할 목록 전달(선택) */
export default function RadiusSubstations({ point, sido, live, onRows }) {
  const en = useMapLang() === 'en'
  const [snap, setSnap] = useState(null)
  const [radius, setRadius] = useState(5)

  useEffect(() => {
    let alive = true
    loadLatestSnapshot()
      .then((s) => alive && setSnap(s))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  const near = useMemo(() => substationsWithin(point.lat, point.lng, SUBSTATION_POINTS, 10), [point.lat, point.lng])
  const { rows, years, liveUsed } = useMemo(() => {
    const liveRows = (live?.supply?.kv154 || []).map((s) => ({ name: s.name, sido, supply: s.series }))
    const liveYears = live?.supply?.kv154?.[0]?.years
    const y = liveYears || snap?.years || []
    const names = new Set(liveRows.map((r) => r.name))
    const saved = entriesOf(snap).filter((e) => !names.has(e.name))
    // 연도 축이 다르면 섞지 않는다(라이브가 새해로 넘어간 뒤 저장본이 작년 기준인 경우)
    const sameAxis = !liveYears || !snap || liveYears[0] === snap.years?.[0]
    return {
      rows: attachHeadroom(near, sameAxis ? [...liveRows, ...saved] : liveRows, y, { sido, nameCount: NAME_COUNT }),
      years: y,
      liveUsed: liveRows.length > 0,
    }
  }, [near, live, snap, sido])

  const summary = useMemo(() => radiusSummary(rows), [rows])
  const shown = rows.filter((r) => r.km <= radius)
  const cur = summary.find((s) => s.km === radius)

  useEffect(() => {
    onRows?.({ rows: rows.filter((r) => r.km <= radius), years, radius })
  }, [rows, radius, years, onRows])

  const baseYear = years[0]
  return (
    <div className="rad-sub">
      <div className="rad-tabs" role="group" aria-label={en ? 'Radius' : '반경'}>
        {summary.map((s) => (
          <button key={s.km} type="button" className={s.km === radius ? 'on' : ''} aria-pressed={s.km === radius} onClick={() => setRadius(s.km)}>
            <b>{s.km}km</b>
            <span>{en ? s.count : `${s.count}곳`}</span>
          </button>
        ))}
      </div>
      {cur && (
        <p className="rad-sum">
          {cur.count === 0
            ? en ? `No 154kV+ substation within ${radius}km.` : `${radius}km 안에 154kV 이상 변전소가 없습니다.`
            : cur.known === 0
              ? en ? 'Headroom has not been collected for these substations.' : '이 변전소들의 여유 용량은 아직 수집되지 않았습니다.'
              : cur.nowCount === 0
                ? en ? `None of the ${cur.known} with data has 154kV headroom in ${baseYear}.` : `여유 값이 있는 ${cur.known}곳 모두 ${baseYear}년 154kV 수전 여유가 없습니다.`
                : en
                  ? <>{cur.nowCount} of {cur.known} with data have headroom in {baseYear}. Largest: <b>{substationT(substBase(cur.best.name), true)} {cur.best.nowMw.toLocaleString()}MW</b>, {cur.best.km.toFixed(1)}km away.</>
                  : <>여유 값이 있는 {cur.known}곳 중 {cur.nowCount}곳에 {baseYear}년 여유가 있습니다. 가장 큰 곳은 <b>{substBase(cur.best.name)} {cur.best.nowMw.toLocaleString()}MW</b>({cur.best.km.toFixed(1)}km)입니다.</>}
        </p>
      )}
      {shown.length > 0 && (
        <table className="rad-table">
          <thead>
            <tr>
              <th>{en ? 'Substation' : '변전소'}</th>
              <th>{en ? 'Distance' : '거리'}</th>
              <th>{baseYear ? (en ? `${baseYear}` : `${baseYear}년`) : en ? 'Now' : '올해'}</th>
              <th>{en ? 'First year' : '여유 시작'}</th>
            </tr>
          </thead>
          <tbody>
            {shown.slice(0, 12).map((r) => (
              <tr key={`${r.lat},${r.lng}`}>
                <td>
                  {r.name ? substationT(substBase(r.name), en) : en ? 'Unnamed' : '이름 미상'} <small>{r.kv}kV{r.building ? (en ? ' · under construction' : ' · 건설 중') : ''}</small>
                </td>
                <td className="num">{r.km.toFixed(1)}km</td>
                <td className="num">{r.supply ? <b className={r.nowMw > 0 ? 'pos' : 'zero'}>{r.nowMw.toLocaleString()}MW</b> : <span className="muted">{en ? 'no data' : '미수록'}</span>}</td>
                <td className="num">{r.supply ? r.firstYear ?? (en ? `none by ${years.at(-1)}` : `${years.at(-1)}년까지 없음`) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {shown.length > 12 && <p className="cell-basis">{en ? `+${shown.length - 12} more` : `외 ${shown.length - 12}곳`}</p>}
      <p className="cell-basis">
        {en
          ? <>Locations: OpenStreetMap (approximate). Headroom: KEPCO ON 154kV intake, {liveUsed ? 'live for this municipality' : `saved copy${snap?.capturedAt ? ` of ${snap.capturedAt}` : ''}`}. Final figures come only after an application to KEPCO.</>
          : <>위치는 OpenStreetMap(근사), 여유는 한전ON 154kV 수전 기준 {liveUsed ? '이 시군구 실시간 조회값' : `저장본${snap?.capturedAt ? `(${snap.capturedAt})` : ''}`}입니다. 확정 값은 한전에 전기사용을 신청해야 나옵니다.</>}
      </p>
    </div>
  )
}
