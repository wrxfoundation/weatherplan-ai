// 태양광 자원 — 수평면 일사량(GHI) 장기 평균, 1° 격자. data/solar_ghi_v0.json(scripts/fetch-solar.mjs)
// 정직성: 한 칸이 약 90×110km라 시군구·부지 차이는 드러나지 않는다. 권역 비교용으로만 쓴다.
import solar from '../../data/solar_ghi_v0.json' with { type: 'json' }

export const SOLAR_META = { source: solar.source, url: solar.url, period: solar.period, asOf: solar.asOf, unit: solar.unit }
export const SOLAR_CELLS = solar.cells
export const SOLAR_MEAN = SOLAR_CELLS.reduce((a, c) => a + c.ghi, 0) / SOLAR_CELLS.length

/** 좌표가 속한 칸 — { ghi, vsMeanPct } | null(수록 범위 밖) */
export function solarAt(lat, lng) {
  const c = SOLAR_CELLS.find((x) => Math.abs(x.lat - lat) <= 0.5 && Math.abs(x.lng - lng) <= 0.5)
  return c ? { ghi: c.ghi, monthly: c.monthly, vsMeanPct: Math.round((c.ghi / SOLAR_MEAN - 1) * 1000) / 10 } : null
}

/** 지도 색 — 같은 색의 농도로만 구분한다(전국 차이가 8% 안팎이라 붉은색 같은 강한 대비는 쓰지 않는다) */
export const SOLAR_COLOR = '#fbbf24'
export const solarOpacity = (ghi) => (ghi >= 4 ? 0.4 : ghi >= 3.9 ? 0.27 : ghi >= 3.85 ? 0.17 : 0.08)
