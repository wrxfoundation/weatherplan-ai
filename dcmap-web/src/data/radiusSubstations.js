/* 반경 내 변전소 조회 — 순수 함수(Node 테스트·브라우저 공용).
 * 위치: OSM 154kV 이상 변전소 좌표(근사). 여유: 한전ON 시군구 조회값(라이브 또는 월별 저장본).
 * 두 자료를 잇는 열쇠는 변전소 이름뿐이라, 같은 이름이 다른 지역에 또 있으면 잇지 않고 '미수록'으로 둔다. */
import { haversineKm } from './geo.js'
import { firstAvailYear } from './headroomLogic.js'

export const RADII_KM = [1, 3, 5, 10]

const BLOCKS = [
  ['서울', '인천', '경기'],
  ['강원'],
  ['대전', '세종', '충북', '충남'],
  ['부산', '대구', '울산', '경북', '경남'],
  ['광주', '전남', '전북'],
  ['제주'],
]
const blockOf = (sido) => BLOCKS.findIndex((b) => b.includes(sido))

/** '신포항 변전소' · '전곡2S/S(건설중)' → '신포항' · '전곡2' */
export const substBase = (name) =>
  String(name || '')
    .replace(/\(.*?\)/g, '')
    .replace(/\s+/g, '')
    .replace(/(변전소|변환소|개폐소|S\/S|S\/Y)$/i, '')

/** 한 지점에서 maxKm 안에 있는 변전소를 가까운 순으로. points: [lat, lng, kV, 이름][] */
export function substationsWithin(lat, lng, points, maxKm = 10) {
  const out = []
  for (const [sLat, sLng, kv, name] of points) {
    const km = haversineKm(lat, lng, sLat, sLng)
    if (km <= maxKm) out.push({ name, lat: sLat, lng: sLng, kv, km })
  }
  return out.sort((a, b) => a.km - b.km)
}

/**
 * 반경 목록에 154kV 수전 여유를 붙인다.
 * entries: [{ name, sido, supply:number[] }] · nameCount: 전국 좌표에서 이름이 몇 번 나오는지
 * 같은 이름이 둘 이상이면 시도까지 같아야 하고, 하나뿐이면 같은 권역이어야 한다(시도 경계의 10km 고려).
 */
export function attachHeadroom(rows, entries, years, { sido, nameCount }) {
  const by = new Map()
  for (const e of entries) {
    const b = substBase(e.name)
    if (!b || !e.supply) continue
    by.set(b, [...(by.get(b) || []), e])
  }
  return rows.map((r) => {
    const b = substBase(r.name)
    const cands = b ? by.get(b) || [] : []
    const unique = (nameCount.get(b) ?? 1) <= 1
    const ok = cands.filter((e) => (unique ? blockOf(e.sido) === blockOf(sido) : e.sido === sido))
    if (ok.length !== 1) return { ...r, supply: null, nowMw: null, maxMw: null, firstYear: null, building: false }
    const e = ok[0]
    return {
      ...r,
      supply: e.supply,
      nowMw: e.supply[0] ?? null,
      maxMw: Math.max(...e.supply),
      firstYear: firstAvailYear(e.supply, years),
      building: /건설중/.test(e.name),
    }
  })
}

export function countNames(points) {
  const m = new Map()
  for (const p of points) {
    const b = substBase(p[3])
    if (b) m.set(b, (m.get(b) || 0) + 1)
  }
  return m
}

/** 반경별 요약 — count: 변전소 수 · known: 여유 값이 있는 곳 · nowCount: 올해 여유가 있는 곳 · bestNow: 올해 여유가 가장 큰 곳 */
export function radiusSummary(rows, radii = RADII_KM) {
  return radii.map((km) => {
    const inside = rows.filter((r) => r.km <= km)
    const known = inside.filter((r) => r.supply)
    const now = known.filter((r) => r.nowMw > 0)
    const best = now.reduce((a, r) => (!a || r.nowMw > a.nowMw ? r : a), null)
    return { km, count: inside.length, known: known.length, nowCount: now.length, best }
  })
}
