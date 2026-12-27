#!/usr/bin/env node
/* 태양광 자원(수평면 일사량) 수집 — NASA POWER 기후평년 API(공개·키 불필요, 자동 조회용으로 제공되는 API).
 * 실행: node scripts/fetch-solar.mjs → data/solar_ghi_v0.json
 * 격자는 원자료 해상도인 1°(약 90×110km). 더 촘촘한 값으로 보간하지 않는다. */
import { writeFile } from 'node:fs/promises'
import { SUBSTATION_POINTS } from '../src/data/substationPoints.js'

const URL_ =
  'https://power.larc.nasa.gov/api/temporal/climatology/regional?parameters=ALLSKY_SFC_SW_DWN&community=RE' +
  '&longitude-min=125&longitude-max=130&latitude-min=33&latitude-max=39&format=JSON'
const r = await fetch(URL_, { signal: AbortSignal.timeout(60000) })
if (!r.ok) throw new Error(`HTTP ${r.status}`)
const j = await r.json()
if (!j.features?.length) throw new Error('응답에 격자가 없음')

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const cells = []
for (const f of j.features) {
  const [lng, lat] = f.geometry.coordinates
  const v = f.properties.parameter.ALLSKY_SFC_SW_DWN
  if (!(v.ANN > 0)) continue // 결측(-999)은 버린다
  // 국내 육지가 있는 칸만 — 154kV+ 변전소가 하나라도 들어 있는 칸
  if (!SUBSTATION_POINTS.some(([a, b]) => Math.abs(a - lat) <= 0.5 && Math.abs(b - lng) <= 0.5)) continue
  cells.push({ lat, lng, ghi: v.ANN, monthly: MONTHS.map((m) => v[m]) })
}
if (cells.length < 10) throw new Error(`격자 ${cells.length}칸 — 저장하지 않음`)
const d = (s) => `${s.slice(0, 4)}-${s.slice(4, 6)}`
await writeFile(
  new URL('../data/solar_ghi_v0.json', import.meta.url),
  JSON.stringify({
    source: 'NASA Langley Research Center POWER Project (CERES SYN1deg)',
    url: 'https://power.larc.nasa.gov/',
    parameter: 'ALLSKY_SFC_SW_DWN', unit: 'kWh/m²/day', gridDeg: 1,
    period: [d(j.header.start), d(j.header.end)], asOf: d(j.header.end),
    cells,
  }) + '\n',
)
console.log(`✓ ${cells.length}칸 · ${d(j.header.start)}~${d(j.header.end)}`)
