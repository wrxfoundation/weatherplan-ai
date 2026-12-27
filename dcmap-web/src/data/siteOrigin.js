// 사이트 대표 주소 — canonical·사이트맵·공유 링크의 기준. 빌드 스크립트와 화면이 함께 쓴다.
export const DEFAULT_ORIGIN = 'https://aiagentlabs.co.kr'
// 더는 열리지 않는 주소(404). 배포 환경변수에 남아 있어도 쓰지 않는다 — 모든 페이지의 canonical이 없는 주소를 가리키게 된다.
const RETIRED = new Set(['https://myeongdang-ai.vercel.app'])

export function siteOrigin(value) {
  const v = String(value || '').trim().replace(/\/+$/, '')
  return !v || RETIRED.has(v) ? DEFAULT_ORIGIN : v
}
